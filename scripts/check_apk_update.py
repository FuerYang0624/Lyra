"""Offline Android update check. Fake the platform package parser and HTTP layer only."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess

ROOT = Path(__file__).resolve().parents[1]
PKG = "io.github.fueryang0624.attune"
STUBS = {
    "android.os.Build": """
        public static class VERSION { public static int SDK_INT; }
        public static class VERSION_CODES { public static final int P=28; }
    """,
    "android.content.pm.Signature": "",
    "android.content.pm.SigningInfo": """
        public Signature[] signers;
        public Signature[] getApkContentsSigners(){return signers;}
    """,
    "android.content.pm.PackageInfo": """
        public String packageName, versionName;
        public int versionCode;
        public long getLongVersionCode(){return versionCode;}
        public Signature[] signatures;
        public SigningInfo signingInfo=new SigningInfo();
    """,
    "android.content.pm.PackageManager": """
        public static final int GET_SIGNING_CERTIFICATES=1, GET_SIGNATURES=2;
        public PackageInfo active, candidate;
        public PackageInfo getPackageInfo(String name, int flags){
            assert flags==(android.os.Build.VERSION.SDK_INT>=28?1:2);
            return active;
        }
        public PackageInfo getPackageArchiveInfo(String file, int flags){
            assert file.endsWith(".apk");
            assert flags==(android.os.Build.VERSION.SDK_INT>=28?1:2);
            return candidate;
        }
    """,
    "android.content.Context": """
        public android.content.pm.PackageManager pm=new android.content.pm.PackageManager();
        public java.io.File getCacheDir(){return new java.io.File(".");}
        public String getPackageName(){return pm.active.packageName;}
        public android.content.pm.PackageManager getPackageManager(){return pm;}
    """,
    PKG + ".AttuneAudioClient": """
        static long contentLength(java.net.HttpURLConnection c){return c.getContentLength();}
    """,
}

TEST = """
import android.content.*;
import android.content.pm.*;
import android.os.Build;
import java.io.*;
import java.net.*;

class UpdateTest {
    static final String ID="io.github.fueryang0624.attune";
    static Signature key=new Signature();
    static int requests, ready;
    static ApkUpdater.Progress progress=(p,d,t,i,s)->{if(s.equals("ready")){assert i==2 || i==0;ready++;}};
    static PackageInfo info(Signature signer) {
        PackageInfo p=new PackageInfo();
        p.packageName=ID;
        p.versionName="4.0.0";
        p.versionCode=40000;
        if(Build.VERSION.SDK_INT>=28) p.signingInfo.signers=new Signature[]{signer};
        else p.signatures=new Signature[]{signer};
        return p;
    }
    static class Route extends HttpURLConnection {
        Route(URL u){super(u); requests++;}
        public void connect(){}
        public void disconnect(){}
        public boolean usingProxy(){return false;}
        public int getResponseCode(){return url.getHost().equals("github.com")?302:200;}
        public String getHeaderField(String name){return "http://github.com/downgrade";}
        public int getContentLength(){return 1048576;}
        public InputStream getInputStream(){
            byte[] data=new byte[url.getHost().equals("gh-proxy.com")?1024:1048576];
            data[0]=80;data[1]=75;data[2]=3;data[3]=4;
            return new ByteArrayInputStream(data);
        }
    }
    public static void main(String[] args) throws Exception {
        URL.setURLStreamHandlerFactory(protocol -> new URLStreamHandler(){
            protected URLConnection openConnection(URL url) {
                assert ApkUpdater.trusted(url);
                return new Route(url);
            }
        });
        for(String v:new String[]{"4.0.0/../../","4.0.0-beta","4.00.0","4.100.0","v4.0.0","latest",""}) {
            try {ApkUpdater.sources(v);throw new AssertionError(v);} catch(IOException expected){}
        }
        assert ApkUpdater.sources("4.0.0")[0].equals("https://github.com/FuerYang0624/Attune/releases/download/v4.0.0/Attune-Android.apk");
        assert ApkUpdater.trusted(new URL("https://release-assets.githubusercontent.com/x"));
        for(String host:new String[]{"http://github.com","https://github.com:123","https://x@github.com","https://github.com.evil.test"}) {
            assert !ApkUpdater.trusted(new URL(host));
        }
        for(int sdk:new int[]{22,28,34}){
            Build.VERSION.SDK_INT=sdk;
            Context ctx=new Context();
            PackageInfo installed=ctx.pm.active=info(key);
            installed.versionCode=30615;
            PackageInfo pkg=ctx.pm.candidate=info(key);
            assert ApkUpdater.matches(installed,pkg,"4.0.0");
            assert !ApkUpdater.matches(installed,info(new Signature()),"4.0.0");
            assert !ApkUpdater.matches(installed,info(null),"4.0.0");
            assert !ApkUpdater.matches(pkg,pkg,"4.0.0");
            pkg.packageName=ID+".trial";
            assert !ApkUpdater.matches(installed,pkg,"4.0.0");
            pkg.packageName=ID;
            pkg.versionName="4.0.1";
            assert !ApkUpdater.matches(installed,pkg,"4.0.0");
            pkg.versionName="4.0.0";pkg.versionCode=40001;
            assert !ApkUpdater.matches(installed,pkg,"4.0.0");
            pkg.versionCode=40000;
            requests=ready=0;
            installed.packageName=ID+".trial";
            try {ApkUpdater.fetch(ctx,"4.0.0",progress);throw new AssertionError();} catch(IOException expected){}
            assert requests==0;
            installed.packageName=ID;
            File file=ApkUpdater.fetch(ctx,"4.0.0",progress);
            assert requests==3 && ready==1 && file.length()==1048576;
            assert file.equals(ApkUpdater.fetch(ctx,"4.0.0",progress)) && requests==3 && ready==2;
            ctx.pm.candidate=info(new Signature());
            try {ApkUpdater.fetch(ctx,"4.0.0",progress);throw new AssertionError();} catch(IOException expected){}
            assert !file.exists() && ready==2 && requests==6;
            assert ctx.getCacheDir().list((dir,name)->name.endsWith(".apk")).length==0;
        }
        System.out.println("PASS APK update routes, signer/version gates, cache and fallback for API 22/28/34");
    }
}
"""

with TemporaryDirectory() as tmp:
    root = Path(tmp)
    for path, body in STUBS.items():
        package, name = path.rsplit(".", 1)
        (root / (name + ".java")).write_text(f"package {package}; public class {name} {{ {body} }}")
    (root / "UpdateTest.java").write_text(f"package {PKG};" + TEST)
    subprocess.run(["javac", "-encoding", "UTF-8", "-d", root, *root.glob("*.java"),
                    ROOT / "mobile/android_native/ApkUpdater.java"], check=True)
    subprocess.run(["java", "-ea", "-cp", root, PKG + ".UpdateTest"], cwd=root, timeout=15, check=True)
