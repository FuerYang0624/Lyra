package io.github.fueryang0624.attune;

import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import com.getcapacitor.Bridge;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Delayed;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

/** Loopback only. Deterministic non-musical bytes expose gaps and duplicated boundaries. */
public class AudioPrefixTest {
    static final AttuneAudioClient client = new AttuneAudioClient(new Bridge());
    static final AudioPrefixCache cache = client.prefixes;
    static final int limit = AudioPrefixCache.LIMIT;
    static final byte[] bytes = new byte[limit*2+247];
    static final List<String> requests = new CopyOnWriteArrayList<>();
    static final CountDownLatch resume = new CountDownLatch(1);
    static final CountDownLatch slowStarted = new CountDownLatch(1), releaseSlow = new CountDownLatch(1);
    static final CountDownLatch allStarted = new CountDownLatch(3), releaseAll = new CountDownLatch(1);
    static String base;

    static ScheduledThreadPoolExecutor worker() throws Exception {
        // Check cleanup without adding test accessors to the production bridge.
        var field = AudioPrefixCache.class.getDeclaredField("worker");
        field.setAccessible(true);
        return (ScheduledThreadPoolExecutor) field.get(cache);
    }

    static void idle(int expiries) throws Exception {
        var executor = worker();
        var field = AudioPrefixCache.class.getDeclaredField("slots");
        field.setAccessible(true);
        var slots = (java.util.Map<?,?>)field.get(cache);
        for (int i=0; i<300; i++) {
            synchronized (cache) {
                // Immediately after submit(), a queued fetch and a future
                // expiration occupy exactly the same number of queue slots.
                // Only count timers with positive delays as expirations.
                if (slots.size()==expiries && executor.getActiveCount()==0 &&
                        executor.getQueue().size()==expiries && executor.getQueue().stream()
                        .allMatch(job -> ((Delayed) job).getDelay(TimeUnit.NANOSECONDS)>0)) return;
            }
            Thread.sleep(10);
        }
        throw new AssertionError("Unexpected active or pending prefetch tasks: "+executor);
    }

    static void checkParallel() throws Exception {
        cache.warm("slow",base+"slow");
        assert slowStarted.await(1,TimeUnit.SECONDS);
        cache.warm("slow",base+"slow");
        cache.warm("fast",base+"fast");
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (System.nanoTime()<deadline) {
            var p = cache.find("fast",base+"fast",false);
            if (p!=null && p.size==limit) break;
            Thread.sleep(10);
        }
        // The first response hasn't even sent headers. Drain the second song's
        // prefix while it is still blocked, without making another request.
        var next = cache.find("fast",base+"fast",true);
        assert next!=null && next.size==limit : "second song waited for first";
        assert Arrays.equals(next.open(0,limit-1).readAllBytes(),Arrays.copyOf(bytes,limit));
        assert requests.size()==2;
        assert cache.find("slow",base+"slow",true)==null;
        cache.warm("slow",base+"replacement");
        releaseSlow.countDown();
        idle(1);
        assert cache.find("slow",base+"slow",false)==null;
        assert cache.find("slow",base+"replacement",true).size==limit;
        idle(0);

        cache.warm("short",base+"short");
        await("short",limit);
        idle(0); // Server max-age is one second, not the default 150 seconds.
        assert cache.find("short",base+"short",false)==null;
        requests.clear();
    }

    static void checkShutdown() throws Exception {
        List<Integer> ready = new CopyOnWriteArrayList<>();
        cache.warm("holdA",base+"holdA",p -> ready.add(p==null ? 0 : p.size));
        cache.warm("holdB",base+"holdB");
        cache.warm("holdC",base+"holdC");
        assert allStarted.await(2,TimeUnit.SECONDS);
        int count = requests.size();
        for (int i=0;i<25;i++) cache.warm("queued"+i,base+"queued"+i);
        assert worker().getLargestPoolSize()==3;
        assert worker().getQueue().size()==5 : "expected only the five pending queue entries";
        assert ready.equals(List.of(0)) : "release bridge call on cancellation";
        cache.close();
        cache.close();
        cache.warm("closed",base+"closed");
        releaseAll.countDown();
        assert worker().awaitTermination(4,TimeUnit.SECONDS);
        idle(0);
        assert requests.size()==count : "cancelled requests reached the network";
        assert cache.find("holdA",base+"holdA",false)==null;
    }

    static void await(String key, int length) throws Exception {
        for (int i=0; i<500; i++) {
            AudioPrefixCache.Prefix p = cache.find(key,base+key,false);
            if (p!=null && p.size==length) return;
            Thread.sleep(10);
        }
        throw new AssertionError("Missing prefix " + key + " " + requests);
    }

    static WebResourceResponse get(String route, String range) {
        return client.shouldInterceptRequest(null,new WebResourceRequest(route,range));
    }

    public static void main(String[] args) throws Exception {
        for (int i=0; i<bytes.length; i++) bytes[i]=(byte)(i*17 + i/131);
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        base = "http://127.0.0.1:" + server.getAddress().getPort() + "/";
        var handlers = Executors.newFixedThreadPool(4);
        server.setExecutor(handlers);
        server.createContext("/", exchange -> {
            String path = exchange.getRequestURI().getPath().substring(1);
            String header = exchange.getRequestHeaders().getFirst("Range");
            requests.add(path+":"+header);
            try {
                if (path.equals("slow") || path.startsWith("hold")) {
                    boolean first = path.equals("slow");
                    (first ? slowStarted : allStarted).countDown();
                    try {
                        if (!(first ? releaseSlow : releaseAll).await(6,TimeUnit.SECONDS)) return;
                    } catch (InterruptedException e) { return; }
                }
                if (path.equals("redirect")) {
                    exchange.getResponseHeaders().set("Location","/actual");
                    exchange.sendResponseHeaders(302,-1);
                    return;
                }
                String[] pair = header.substring(6).split("-",-1);
                int start = Integer.parseInt(pair[0]);
                int end = pair[1].isEmpty()?bytes.length-1:Integer.parseInt(pair[1]);
                if (path.equals("strict") && end-start>=262144) { exchange.sendResponseHeaders(416,-1); return; }
                if (path.endsWith("capped")) end=Math.min(end,start+98301);
                int count = end-start+1;
                var h = exchange.getResponseHeaders();
                h.set("Content-Range","bytes "+start+"-"+end+"/"+bytes.length);
                h.set("Content-Type","audio/mpeg");
                if (!path.startsWith("weak")) h.set("ETag",path.equals("changed") && start>0 ? "\"other\"" : "\"fixture\"");
                if (path.equals("private")) h.set("Cache-Control","private, no-store");
                if (path.equals("short")) h.set("Cache-Control","max-age=1");
                if (path.equals("stale")) h.set("Cache-Control","max-age=0");
                if (path.equals("bad")) h.set("Content-Range","bytes 42-55/"+bytes.length);
                if (path.equals("html")) h.set("Content-Type","text/html");
                if (path.equals("ignored")) { exchange.sendResponseHeaders(200,-1); return; }
                if (path.equals("small")) {
                    h.remove("Content-Range");
                    exchange.sendResponseHeaders(200,89022);
                    exchange.getResponseBody().write(bytes,0,89022);
                    return;
                }
                if (start==limit && path.equals("actual") &&
                        !"\"fixture\"".equals(exchange.getRequestHeaders().getFirst("If-Range"))) {
                    exchange.sendResponseHeaders(412,-1); return;
                }
                exchange.sendResponseHeaders(206,count);
                var out=exchange.getResponseBody();
                if (path.equals("partial") && start==0) {
                    out.write(bytes,0,65536); out.flush();
                    try { resume.await(3,TimeUnit.SECONDS); } catch (InterruptedException ignored) {}
                    return;
                }
                if (path.equals("weakChanged") && start>0) {
                    out.write(111^bytes[start++]); count--;
                }
                out.write(bytes,start,count);
            } finally { exchange.close(); }
        });
        server.start();
        try {
            checkParallel();
            cache.warm("redirect",base+"redirect");
            cache.warm("second",base+"second");
            await("redirect",limit); await("second",limit);
            assert requests.size()==3;
            assert cache.find("second",base+"other",true)==null;
            assert cache.find("second",base+"second",false)!=null;
            String route = client.register(base+"actual",false,"redirect");
            assert cache.find("redirect",base+"redirect",false)==null;
            WebResourceResponse small=get(route,"bytes=100-240");
            assert small.status==206 && small.headers.get("Content-Range").equals("bytes 100-240/"+bytes.length);
            assert Arrays.equals(small.data.readAllBytes(),Arrays.copyOfRange(bytes,100,241));
            WebResourceResponse full=get(route,"bytes=0-");
            assert full.status==206 && full.headers.get("Content-Length").equals(""+bytes.length);
            try (InputStream in=full.data) {
                assert Arrays.equals(in.readNBytes(limit),Arrays.copyOf(bytes,limit));
                assert requests.size()==3 : "foreground waited for network";
                assert Arrays.equals(in.readAllBytes(), Arrays.copyOfRange(bytes,limit,bytes.length));
            }
            assert requests.size()==4 && requests.get(3).equals("actual:bytes="+limit+"-"+(bytes.length-1));
            var unbounded=get(route,null);
            assert unbounded.status==200 && !unbounded.headers.containsKey("Content-Range");
            unbounded.data.close();
            assert requests.size()==4 : "close should not open the remainder";
            assert get(route,"bytes="+(limit+1)+"-"+(limit+11)).data.readAllBytes().length==11;
            assert requests.size()==5;
            cache.discard("second");
            for (String key : List.of("private","ignored","bad","html","stale")) {
                int count = requests.size();
                cache.warm(key,base+key);
                idle(0);
                assert requests.size()==count+1 : key+" count "+requests;
                assert cache.find(key,base+key,false)==null : key;
            }
            for (String key : List.of("weak","weakChanged","changed")) {
                cache.warm(key,base+key);
                await(key,limit);
                route=client.register(base+key,false,key);
                try (var in=get(route,"bytes="+(limit-56)+"-"+(limit+93)).data) {
                    assert Arrays.equals(in.readAllBytes(),Arrays.copyOfRange(bytes,limit-56,limit+94));
                    assert key.equals("weak") : "accepted changed file";
                } catch (IOException expected) { assert !key.equals("weak"); }
            }
            List<Integer> ready = new CopyOnWriteArrayList<>();
            cache.warm("partial",base+"partial",p -> ready.add(p.size));
            await("partial",65536);
            assert ready.equals(List.of(32768)) : "notify exactly once on earliest valid bytes";
            route=client.register(base+"partial",false,"partial");
            assert get(route,"bytes=0-1023").data.readAllBytes().length==1024;
            resume.countDown();
            cache.warm("small",base+"small",p -> ready.add(p.size));
            cache.warm("capped",base+"capped");
            await("small",89022); await("capped",98302);
            idle(2);
            assert ready.equals(List.of(32768,89022)) : "whole response notified before completion";
            route=client.register(base+"small",false,"small");
            assert Arrays.equals(get(route,null).data.readAllBytes(),Arrays.copyOf(bytes,89022));
            route=client.register(base+"capped",false,"capped");
            assert Arrays.equals(get(route,"bytes=98280-98332").data.readAllBytes(),Arrays.copyOfRange(bytes,98280,98333));
            assert Arrays.equals(get(route,"bytes=98280-311111").data.readAllBytes(),Arrays.copyOfRange(bytes,98280,311112));
            cache.warm("weakcapped",base+"weakcapped");
            await("weakcapped",98302);
            route=client.register(base+"weakcapped",false,"weakcapped");
            assert Arrays.equals(get(route,"bytes=98280-311111").data.readAllBytes(),Arrays.copyOfRange(bytes,98280,311112));
            cache.warm("strict",base+"strict");
            await("strict",262144);
            route=client.register(base+"strict",false,"strict");
            assert Arrays.equals(get(route,"bytes=200000-800000").data.readAllBytes(),Arrays.copyOfRange(bytes,200000,800001));
            // A sixth distinct request may evict only the oldest ticket.
            // Five consecutive decoders should start without another HTTP hit.
            var firstWindow=List.of("a","b","c","d","e");
            for (String key : firstWindow) cache.warm(key,base+key);
            for (String key : firstWindow) await(key,limit);
            idle(5);
            cache.warm("f",base+"f");
            await("f",limit);
            idle(5);
            assert cache.find("a",base+"a",false)==null;
            int count = requests.size();
            for (String key : List.of("b","c","d","e","f")) {
                assert cache.find(key,base+key,false).size==limit;
                route=client.register(base+key,false,key);
                try (var in=get(route,"bytes=0-").data) {
                    assert Arrays.equals(in.readNBytes(65536), Arrays.copyOf(bytes,65536));
                }
                assert requests.size()==count : "queued skip "+key+" made requests "+requests.subList(count,requests.size());
                assert cache.find(key,base+key,false)==null;
            }
            idle(0);
            checkShutdown();
            System.out.println("PASS five consecutive cached skips, parallel prefixes, slow first connection, cancellation, expiry, shutdown, partial hit, exact Range/If-Range, seeks, redirects and changed data");
        } finally {
            resume.countDown(); releaseSlow.countDown(); releaseAll.countDown();
            cache.close(); server.stop(0); handlers.shutdownNow();
        }
    }
}
