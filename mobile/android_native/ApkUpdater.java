package io.github.fueryang0624.attune;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;

import java.io.DataInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.TimeUnit;

/** Fetch only Attune releases. The WebView can select a version, never a download host. */
final class ApkUpdater {
    private static final long MIB = 1048576L;
    private static final long MAX_SIZE = 512 * MIB;
    private static final String APP_ID = "io.github.fueryang0624.attune";

    interface Progress {
        void emit(int percent, double downloadedMb, double totalMb, int index, String stage);
    }

    // Same encoding used by release.yml. Reject noncanonical and ambiguous version codes.
    static long versionCode(String version) {
        if (version == null || !version.matches("(?:0|[1-9][0-9]{0,4})(?:\\.(?:0|[1-9][0-9]?)){2}")) {
            return -1;
        }
        String[] parts = version.split("\\.");
        return Long.parseLong(parts[0]) * 10000L + Integer.parseInt(parts[1]) * 100L + Integer.parseInt(parts[2]);
    }

    static String[] sources(String version) throws IOException {
        if (versionCode(version) < 0) throw new IOException("无效的版本号");
        String github = "https://github.com/FuerYang0624/Attune/releases/download/v" + version + "/Attune-Android.apk";
        return new String[]{github, "https://gh-proxy.com/" + github, "https://ghfast.top/" + github};
    }

    static boolean trusted(URL url) {
        if (!"https".equalsIgnoreCase(url.getProtocol()) || url.getUserInfo() != null
                || (url.getPort() != -1 && url.getPort() != 443)) return false;
        String host = url.getHost();
        return "github.com".equalsIgnoreCase(host) || "release-assets.githubusercontent.com".equalsIgnoreCase(host)
                || "objects.githubusercontent.com".equalsIgnoreCase(host)
                || "github-releases.githubusercontent.com".equalsIgnoreCase(host)
                || "gh-proxy.com".equalsIgnoreCase(host) || "ghfast.top".equalsIgnoreCase(host);
    }

    @SuppressWarnings("deprecation")
    private static long code(PackageInfo info) {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? info.getLongVersionCode() : info.versionCode;
    }

    @SuppressWarnings("deprecation")
    private static Signature[] signers(PackageInfo info) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) return info.signatures;
        return info.signingInfo == null ? null : info.signingInfo.getApkContentsSigners();
    }

    static boolean matches(PackageInfo installed, PackageInfo archive, String version) {
        long expected = versionCode(version);
        if (archive == null || installed == null || expected < 0 || expected <= code(installed)
                || !APP_ID.equals(installed.packageName) || !APP_ID.equals(archive.packageName)
                || !version.equals(archive.versionName) || code(archive) != expected) return false;
        Signature[] original = signers(installed), candidate = signers(archive);
        // Release builds have a single signer. Ignore historical (rotated) keys.
        return original != null && candidate != null && original.length == 1 && candidate.length == 1
                && original[0] != null && original[0].equals(candidate[0]);
    }

    private static boolean valid(File file, PackageManager pm, int flags, PackageInfo installed, String version) {
        if (!file.isFile() || file.length() < MIB || file.length() > MAX_SIZE) return false;
        try {
            return matches(installed, pm.getPackageArchiveInfo(file.getAbsolutePath(), flags), version);
        } catch (RuntimeException malformed) {
            return false;
        }
    }

    // Serialize writes even if the WebView reloads while a download is in progress.
    @SuppressWarnings("deprecation")
    static synchronized File fetch(Context ctx, String version, Progress progress) throws Exception {
        String[] candidates = sources(version);
        PackageManager pm = ctx.getPackageManager();
        int flags = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo installed = pm.getPackageInfo(ctx.getPackageName(), flags);
        if (!APP_ID.equals(installed.packageName) || versionCode(version) <= code(installed)) {
            throw new IOException("目标版本必须高于当前版本");
        }

        // Private storage also prevents another app replacing the verified file on legacy Android.
        File apk = new File(ctx.getCacheDir(), "Attune-Update-" + version + ".apk");
        int idx = 0;
        if (!valid(apk, pm, flags, installed, version)) {
            if (apk.exists() && !apk.delete()) throw new IOException("无法清理失效的安装包");
            File tmp = File.createTempFile("attune-update-", ".part.apk", ctx.getCacheDir());
            boolean rejected = false;
            try {
                for (; idx < candidates.length; idx++) {
                    progress.emit(1, 0, 0, idx, "connecting");
                    try {
                        download(new URL(candidates[idx]), tmp, idx, idx == candidates.length - 1, progress);
                    } catch (IOException unavailable) {
                        continue;
                    }
                    if (!valid(tmp, pm, flags, installed, version)) {
                        rejected = true;
                        continue;
                    }
                    if (!tmp.renameTo(apk)) throw new IOException("无法保存安装包");
                    break;
                }
                if (idx == candidates.length) {
                    throw new IOException(rejected ? "安装包签名或版本校验失败" : "下载线路均不可用，请稍后重试");
                }
            } finally {
                if (tmp.exists()) tmp.delete();
            }
        }
        double size = apk.length() / (double) MIB;
        progress.emit(100, size, size, idx, "ready");
        return apk;
    }

    private static void download(URL url, File target, int idx, boolean last, Progress progress) throws IOException {
        long started = System.nanoTime();
        for (int hop = 0; hop < 6; hop++) {
            if (!trusted(url)) throw new IOException("下载节点不受信任");
            if (TimeUnit.NANOSECONDS.toSeconds(System.nanoTime() - started) >= (last ? 20 : 6)) break;
            HttpURLConnection c = (HttpURLConnection) url.openConnection();
            try {
                c.setConnectTimeout(last ? 8000 : 3500);
                c.setReadTimeout(last ? 12000 : 4500);
                c.setInstanceFollowRedirects(false);
                c.setRequestProperty("Accept-Encoding", "identity");
                c.setRequestProperty("User-Agent", "Attune-Android");
                int status = c.getResponseCode();
                if (status == 301 || status == 302 || status == 303 || status == 307 || status == 308) {
                    String loc = c.getHeaderField("Location");
                    if (loc == null || loc.isEmpty()) break;
                    url = new URL(url, loc);
                    continue;
                }
                if (status != 200) throw new IOException("HTTP " + status);
                long length = AttuneAudioClient.contentLength(c);
                if (length > MAX_SIZE || (length >= 0 && length < MIB)) throw new IOException("安装包大小异常");
                try (DataInputStream in = new DataInputStream(c.getInputStream());
                     FileOutputStream out = new FileOutputStream(target)) {
                    byte[] buf = new byte[65536];
                    in.readFully(buf, 0, 4);
                    if (buf[0] != 0x50 || buf[1] != 0x4b || buf[2] != 3 || buf[3] != 4) {
                        throw new IOException("非 APK 响应");
                    }
                    out.write(buf, 0, 4);
                    long got = 4;
                    int lastPct = 0, n;
                    while ((n = in.read(buf)) != -1) {
                        got += n;
                        if (got > MAX_SIZE || (length >= 0 && got > length)) throw new IOException("安装包过大");
                        long seconds = TimeUnit.NANOSECONDS.toSeconds(System.nanoTime() - started);
                        if ((!last && seconds >= 5 && got < 256 * 1024) || seconds > (last ? 600 : 180)) {
                            throw new IOException("下载线路过慢");
                        }
                        out.write(buf, 0, n);
                        int pct = (int) (length > 0 ? Math.min(99, got * 100 / length) : Math.min(95, 5 + got / 131072));
                        if (pct - lastPct >= 2) {
                            lastPct = pct;
                            progress.emit(pct, got / (double) MIB, Math.max(0, length) / (double) MIB, idx, "downloading");
                        }
                    }
                    if (got < MIB || (length >= 0 && got != length)) throw new IOException("下载文件不完整");
                }
                return;
            } finally {
                c.disconnect();
            }
        }
        throw new IOException("下载重定向失败");
    }
}
