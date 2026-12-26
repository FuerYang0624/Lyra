package io.github.fueryang0624.attune;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.SequenceInputStream;
import java.net.HttpURLConnection;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.concurrent.Future;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** WebView-local sliding window. Never keep media on disk or send bytes across the JS bridge. */
final class AudioPrefixCache {
    static final int LIMIT = 3 * 1024 * 1024;
    private static final int SMALL_RANGE = 256 * 1024;
    private static final int MIN = 32 * 1024;
    // Retain a deeper queue for consecutive skips without competing with
    // foreground playback on more sockets. Cancelled pending reads are purged.
    private static final int WINDOW = 5;
    private static final Pattern RANGE = Pattern.compile("bytes (\\d+)-(\\d+)/(\\d+)", Pattern.CASE_INSENSITIVE);
    private static final Pattern AGE = Pattern.compile("max-age\\s*=\\s*\"?(\\d+)");
    private final LinkedHashMap<String, Slot> slots = new LinkedHashMap<>();
    private final ScheduledThreadPoolExecutor worker = new ScheduledThreadPoolExecutor(3, r -> {
        Thread thread = new Thread(r, "Attune-Prefetch");
        thread.setDaemon(true);
        return thread;
    });

    AudioPrefixCache() {
        worker.setRemoveOnCancelPolicy(true);
    }

    interface Ready { void accept(Prefix prefix); }

    private static final class Slot {
        final String source;
        Ready onReady;
        Future<?> task, expiry;
        volatile boolean cancelled;
        volatile Prefix ready;
        Slot(String url, Ready callback) { source = url; onReady = callback; }
        void notifyOnce() {
            Ready callback = onReady;
            onReady = null;
            if (callback != null) callback.accept(cancelled ? null : ready);
        }
    }

    void warm(String id, String url) { warm(id, url, null); }

    synchronized void warm(String id, String url, Ready callback) {
        if (worker.isShutdown() || id.isEmpty() || url.isEmpty()) {
            if (callback != null) callback.accept(null);
            return;
        }
        Slot old = slots.get(id);
        if (old != null) {
            if (url.equals(old.source) && (old.ready == null || old.ready.fresh())) {
                if (callback != null) callback.accept(old.ready);
                return;
            }
            discard(id);
        }
        if (slots.size() >= WINDOW) discard(slots.keySet().iterator().next());
        Slot slot = new Slot(url, callback);
        slots.put(id, slot);
        slot.task = worker.submit(() -> {
            try { fetch(slot); }
            finally { finish(id, slot); }
        });
    }

    // A slow first CDN cannot occupy the second song's lane. Keep an expiry
    // only for usable bytes, respecting shorter lifetimes returned by the CDN.
    private synchronized void finish(String id, Slot slot) {
        if (slots.get(id) != slot) return;
        slot.notifyOnce();
        long remaining = slot.ready == null ? 0 : slot.ready.until - System.nanoTime();
        if (remaining <= 0) {
            slots.remove(id);
            return;
        }
        slot.expiry = worker.schedule(() -> {
            synchronized (AudioPrefixCache.this) {
                // An already-running timeout must never evict a newer ticket.
                if (slots.get(id) == slot) slots.remove(id);
            }
        }, remaining, TimeUnit.NANOSECONDS);
    }

    synchronized void discard(String id) {
        Slot slot = slots.remove(id);
        if (slot != null) {
            slot.cancelled = true;
            slot.notifyOnce();
            slot.task.cancel(true);
            if (slot.expiry != null) slot.expiry.cancel(false);
        }
    }

    synchronized void close() {
        while (!slots.isEmpty()) discard(slots.keySet().iterator().next());
        worker.shutdownNow();
    }

    // Both the queue ticket and the actual URL must match. The decoder can
    // start from the bytes already received even if the worker is still busy.
    synchronized Prefix find(String id, String url, boolean take) {
        Slot slot = slots.get(id);
        if (slot == null) return null;
        Prefix p = slot.ready;
        if (!url.equals(slot.source) && (p == null || !url.equals(p.url))) return null;
        // If foreground playback won the race, it will open its own stream.
        // Cancel the unused request even when no complete chunk arrived.
        if (take || (p != null && !p.fresh())) discard(id);
        return p != null && p.fresh() ? p : null;
    }

    private static long lifetime(HttpURLConnection c) {
        String policy = String.valueOf(c.getHeaderField("Cache-Control")).toLowerCase(Locale.ROOT);
        if (policy.contains("no-store") || policy.contains("no-cache") ||
                "no-cache".equalsIgnoreCase(c.getHeaderField("Pragma"))) return 0;
        Matcher age = AGE.matcher(policy);
        if (age.find()) return 1000 * Math.min(150L, Long.parseLong(age.group(1)) - c.getHeaderFieldInt("Age",0));
        long expires = c.getExpiration();
        return expires > 0 ? Math.min(150000L, expires - System.currentTimeMillis()) : 150000L;
    }

    private static long checkRange(HttpURLConnection c, long start, long end) throws IOException {
        String encoding = c.getContentEncoding();
        long length = AttuneAudioClient.contentLength(c);
        Matcher range = RANGE.matcher(String.valueOf(c.getHeaderField("Content-Range")));
        if (c.getResponseCode() != 206 || (encoding != null && !"identity".equalsIgnoreCase(encoding))
                || AttuneAudioClient.documentType(c.getContentType()) || !range.matches()
                || Long.parseLong(range.group(1)) != start || Long.parseLong(range.group(2)) != end
                || (length >= 0 && length != end-start+1))
            throw new IOException("Incompatible media range");
        return Long.parseLong(range.group(3));
    }

    // Accept a shorter valid interval as well. Some CDNs cap each range, and
    // many short recordings fit entirely within the requested first interval.
    // Never synthesize a resumable range from a large ordinary 200 response.
    private static final class InitialRange {
        final long total;
        final int length;
        InitialRange(long total, int length) { this.total = total; this.length = length; }
    }

    private static InitialRange initialRange(HttpURLConnection c) throws IOException {
        if (c.getResponseCode() == 200) {
            String encoding = c.getContentEncoding();
            long length = AttuneAudioClient.contentLength(c);
            if (length < 4096 || length > LIMIT || AttuneAudioClient.documentType(c.getContentType())
                    || (encoding != null && !"identity".equalsIgnoreCase(encoding))) return null;
            return new InitialRange(length, (int)length);
        }
        Matcher range = RANGE.matcher(String.valueOf(c.getHeaderField("Content-Range")));
        if (!range.matches()) return null;
        long end = Long.parseLong(range.group(2));
        if (end < 4095 || end >= LIMIT) return null;
        long total = checkRange(c, 0, end);
        return total > end ? new InitialRange(total, (int)end + 1) : null;
    }

    private void fetch(Slot slot) {
        HttpURLConnection c = null;
        try {
            if (slot.cancelled) return;
            long started = System.nanoTime();
            c = AttuneAudioClient.connect(slot.source, "bytes=0-" + (LIMIT-1), true, null, true);
            if (slot.cancelled) return;
            // Some servers reject a large first range instead of clamping it.
            // Retry the range once at a smaller size, never on access errors.
            boolean smallRange = c.getResponseCode() == 416;
            if (smallRange) {
                c.disconnect();
                c = AttuneAudioClient.connect(slot.source, "bytes=0-" + (SMALL_RANGE-1), true, null, true);
                if (slot.cancelled) return;
            }
            InitialRange range = initialRange(c);
            long ttl = lifetime(c);
            if (ttl <= 0 || range == null || slot.cancelled ||
                    (smallRange && range.length>SMALL_RANGE)) return;
            boolean completeOnly = c.getResponseCode() == 200;
            int target = range.length;
            long until = started + TimeUnit.MILLISECONDS.toNanos(ttl);
            long stop = Math.min(until, started + TimeUnit.SECONDS.toNanos(9));
            if (System.nanoTime() >= stop) return;
            String tag = c.getHeaderField("ETag");
            boolean strong = tag != null && tag.startsWith("\"");
            String validator = strong ? tag : c.getHeaderField("Last-Modified");
            byte[] bytes = new byte[target];
            try (InputStream in = c.getInputStream()) {
                int used = 0;
                while (!slot.cancelled && used < target && System.nanoTime() < stop) {
                    int n = in.read(bytes, used, Math.min(MIN - used % MIN, target-used));
                    if (n <= 0 || slot.cancelled || System.nanoTime() >= stop) break;
                    used += n;
                    if (used < target && (completeOnly || used % MIN != 0)) continue;
                    if (slot.ready == null && AttuneAudioClient.documentBody(bytes, used)) return;
                    // Only publish an immutable prefix of the append-only array.
                    slot.ready = new Prefix(bytes, used, range.total, c.getURL().toString(), c.getContentType(),
                            strong ? "ETag" : "Last-Modified", validator, until, smallRange);
                    // The JS resolver can validate the actual format and pick
                    // the right recording while the remaining bytes arrive.
                    if (used == MIN || used == target) {
                        synchronized (this) { slot.notifyOnce(); }
                    }
                }
            }
        } catch (IOException | RuntimeException ignored) {
            // A speculative failure must never skip a track or poison the normal resolver.
        } finally {
            if (c != null) c.disconnect();
        }
    }

    static final class Prefix {
        final byte[] bytes;
        final int size;
        final long total, until;
        final boolean smallRange;
        final String url, type, validatorName, validator;
        Prefix(byte[] data, int size, long total, String url, String type, String name, String validator, long until,
               boolean smallRange) {
            bytes = data;
            this.size = size;
            this.total = total;
            this.url = url;
            this.type = type == null ? "" : type;
            validatorName = name;
            this.validator = validator;
            this.until = until;
            this.smallRange = smallRange;
        }
        boolean fresh() { return System.nanoTime() < until; }

        InputStream open(long start, long end) {
            InputStream head = new ByteArrayInputStream(bytes, (int)start, (int)(Math.min(end+1,size)-start));
            if (end < size) return head;
            // Opening the tail is lazy: decoder probes and cancelled skips never wait for a CDN.
            return new SequenceInputStream(head, new Tail(this,end));
        }
    }

    private static final class Tail extends InputStream {
        private final Prefix prefix;
        private final long end;
        private final byte[] overlap;
        private long next, segmentEnd;
        private HttpURLConnection connection;
        private InputStream in;
        private boolean closed;
        Tail(Prefix prefix, long end) {
            this.prefix = prefix;
            this.end = end;
            next = prefix.size;
            overlap = new byte[prefix.validator == null ? 4096 : 0];
            System.arraycopy(prefix.bytes, prefix.size-overlap.length, overlap, 0, overlap.length);
        }

        private InputStream stream() throws IOException {
            if (closed) throw new IOException("Closed media stream");
            if (in != null) return in;
            try {
                long start = next - overlap.length;
                long requested = prefix.smallRange ? Math.min(end, start+SMALL_RANGE-1) : end;
                connection = AttuneAudioClient.connect(prefix.url, "bytes=" + start + "-" + requested,
                        false, prefix.validator, true);
                Matcher range = RANGE.matcher(String.valueOf(connection.getHeaderField("Content-Range")));
                if (!range.matches()) throw new IOException("Missing media range");
                segmentEnd = Long.parseLong(range.group(2));
                if (segmentEnd > requested || segmentEnd < next || (segmentEnd < end && segmentEnd-next+1 < 4096) ||
                        checkRange(connection, start, segmentEnd) != prefix.total || (prefix.validator != null &&
                        !prefix.validator.equals(connection.getHeaderField(prefix.validatorName))))
                    throw new IOException("Media changed");
                in = connection.getInputStream();
                // For endpoints without a validator, compare an overlap before joining.
                if (overlap.length > 0) {
                    byte[] received = new byte[overlap.length];
                    for (int i = 0; i < overlap.length;) {
                        int n = in.read(received, i, overlap.length-i);
                        if (n <= 0) throw new IOException("Short media overlap");
                        for (int j=i; j<i+n; j++) if (overlap[j] != received[j])
                            throw new IOException("Media overlap changed");
                        i += n;
                    }
                }
                return in;
            } catch (IOException | RuntimeException e) {
                close();
                throw new IOException("Unable to resume media", e);
            }
        }
        @Override public int read() throws IOException {
            byte[] one = new byte[1];
            return read(one,0,1) < 0 ? -1 : one[0]&255;
        }
        @Override public int read(byte[] b, int off, int len) throws IOException {
            if (len==0) return 0;
            if (next>end) return -1;
            InputStream current = stream();
            int n = current.read(b, off, (int)Math.min(len, segmentEnd-next+1));
            if (n<=0) throw new IOException("Short media range");
            next+=n;
            // Retain only the bytes needed to validate the next capped range.
            long unread = segmentEnd + 1 - next;
            if (segmentEnd < end && unread < overlap.length) {
                int used = overlap.length - (int)unread;
                int copied = Math.min(n,used);
                System.arraycopy(b,off+n-copied,overlap,used-copied,copied);
            }
            if (next>segmentEnd && next<=end) releaseSegment();
            return n;
        }
        private void releaseSegment() throws IOException {
            try { if (in != null) in.close(); }
            finally {
                if (connection != null) connection.disconnect();
                in = null;
                connection = null;
            }
        }
        @Override public void close() throws IOException {
            closed = true;
            releaseSegment();
        }
    }
}
