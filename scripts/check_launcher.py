"""Offline Android manifest, resources and alias state transition checks."""
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "mobile"))
from prepare_android import A, NAME, PREFIX, icon_ids, prepare

# Model the state overrides and disabled manifest entries from PackageManager.
STUBS = {
    "android.content.ComponentName": "public record ComponentName(String pkg,String name) {}",
    "android.annotation.TargetApi": "public @interface TargetApi { int value(); }",
    "android.os.Build": "public class Build { public static class VERSION { public static int SDK_INT; }}",
    "android.content.Context": """
        public class Context {
            public String getPackageName(){return "demo";}
            public final android.content.pm.PackageManager pm=new android.content.pm.PackageManager();
            public android.content.pm.PackageManager getPackageManager(){return pm;}
        }
    """,
    "android.content.pm.ActivityInfo": """
        public class ActivityInfo {
            public String name, targetActivity;
            public boolean enabled;
            public ActivityInfo(String id, boolean on){
                name="demo.Launcher."+id; targetActivity="demo.MainActivity"; enabled=on;
            }
        }
    """,
    "android.content.pm.PackageManager": """
        import android.content.ComponentName;
        import java.util.*;
        public class PackageManager {
            public static final int GET_ACTIVITIES=1, MATCH_DISABLED_COMPONENTS=2,
                COMPONENT_ENABLED_STATE_ENABLED=1, COMPONENT_ENABLED_STATE_DISABLED=2,
                COMPONENT_ENABLED_STATE_DEFAULT=0, DONT_KILL_APP=1;
            public static class NameNotFoundException extends Exception {}
            public record ComponentEnabledSetting(ComponentName c,int state,int flags){}
            public ActivityInfo[] activities;
            public final Map<String,Integer> overrides=new HashMap<>();
            public int batches=0, calls=0;
            public PackageManager getPackageInfo(String name,int flags){assert flags==3;return this;}
            public int getComponentEnabledSetting(ComponentName c){return overrides.getOrDefault(c.name(),0);}
            public long active(){
                return Arrays.stream(activities).filter(a->overrides.getOrDefault(a.name,a.enabled?1:2)==1).count();
            }
            public void setComponentEnabledSetting(ComponentName c,int state,int flags){
                assert flags==DONT_KILL_APP && c.name().startsWith("demo.Launcher.");
                overrides.put(c.name(),state); calls++;
                assert active()>0 : "No way to re-open the app";
            }
            public void setComponentEnabledSettings(List<ComponentEnabledSetting> list){
                batches++;
                for (var row : list) setComponentEnabledSetting(row.c(),row.state(),row.flags());
            }
        }
    """,
}

TEST = """
package io.github.fueryang0624.attune;
import android.content.Context;
import android.content.pm.ActivityInfo;
import android.os.Build;
public class AliasTest {
    public static void main(String[] icons) throws Exception {
        for (int api : new int[]{24,32,33,35}) {
            Context context=new Context();
            var pm=context.pm;
            Build.VERSION.SDK_INT=api;
            pm.activities=new ActivityInfo[icons.length];
            for (int i=0;i<icons.length;i++) pm.activities[i]=new ActivityInfo(icons[i],i==0);
            assert !LauncherIcons.apply(context,icons[0]);
            for (int i=1;i<=icons.length;i++) {
                String id=icons[i%icons.length];
                assert LauncherIcons.apply(context,id) && pm.active()==1;
                assert pm.overrides.get("demo.Launcher."+id)==1;
                assert !LauncherIcons.apply(context,id);
                assert pm.batches==(api>=33 ? i : 0);
            }
            try { LauncherIcons.apply(context,"unknown"); throw new AssertionError(); }
            catch(IllegalArgumentException expected) { assert pm.calls==2*icons.length; }
            pm.overrides.put(pm.activities[1].name,1);
            assert LauncherIcons.apply(context,icons[0]) && pm.active()==1;
        }
    }
}
"""

with TemporaryDirectory() as folder:
    main = Path(folder)
    manifest = main / "AndroidManifest.xml"
    manifest.write_text('''<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application>
        <activity android:name=".MainActivity">
        <intent-filter><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
        <intent-filter><action android:name="custom.open"/></intent-filter>
        </activity></application></manifest>''')
    prepare(main)
    first = manifest.read_bytes()
    prepare(main)
    assert first == manifest.read_bytes()
    app = ET.parse(manifest).find("application")
    main_activity = app.find("activity")
    assert main_activity.find("intent-filter/action").get(NAME) == "custom.open"
    categories = app.findall(".//category")
    icons = icon_ids()
    aliases = app.findall("activity-alias")
    assert len(categories) == len(aliases) == len(icons)
    for index, (icon, item) in enumerate(zip(icons, aliases)):
        assert item.get(NAME) == PREFIX + icon
        assert item.get(A + "targetActivity") == main_activity.get(NAME)
        assert item.get(A + "enabled") == str(index == 0).lower()
        assert item.get(A + "icon") == item.get(A + "roundIcon") == "@mipmap/" + icon
        assert item.find("intent-filter/action").get(NAME) == "android.intent.action.MAIN"
        assert item.find("intent-filter/category").get(NAME) == "android.intent.category.LAUNCHER"
        assert (main / "res/mipmap-xxxhdpi" / (icon + ".png")).read_bytes() == (ROOT / "mobile/www/icons" / (icon + ".png")).read_bytes()
    for name, body in STUBS.items():
        package, cls = name.rsplit(".", 1)
        (main / (cls + ".java")).write_text(f"package {package}; {body}")
    (main / "AliasTest.java").write_text(TEST)
    subprocess.run(["javac", "-encoding", "UTF-8", "-d", main, *main.glob("*.java"),
                    *main.glob("java/**/LauncherIcons.java")], check=True)
    subprocess.run(["java", "-ea", "-cp", main, "io.github.fueryang0624.attune.AliasTest", *icons], check=True)
    print(f"PASS {len(icons)} Android launcher entries and native API 24/32/33/35 state transitions (stubbed OS)")
