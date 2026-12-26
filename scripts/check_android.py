#!/usr/bin/env python3
"""Check the mobile web bundle and, in release CI, the signed APK and its UI."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import time
import xml.etree.ElementTree as ET
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
WWW = ROOT / "mobile/www"
DESKTOP_ONLY = ("space.js", "voyage.js", "weather.js", "fx.js", "moments.js", "moments.css",
                "gallery.css", "gallery.js", "surfaces.js", "surfaces.css", "photos.js", "photo_keywords.js",
                "photos", "wallpapers")
APP_ID = json.loads((ROOT / "mobile/capacitor.config.json").read_text())["appId"]


def check_web():
    manifest = json.loads((ROOT / "version.json").read_text(encoding="utf-8"))
    version = json.loads((ROOT / "mobile/package.json").read_text(encoding="utf-8"))["version"]
    if manifest["version"] != version or manifest["tag"] != "v" + version:
        raise ValueError("Inconsistent release versions")
    expected = "https://github.com/FuerYang0624/Attune/releases/download/v" + version + "/Attune-Android.apk"
    if manifest["apk_urls"][0] != expected:
        raise ValueError("Unexpected Android update URL")
    html = (WWW / "index.html").read_text(encoding="utf-8")
    assets = re.findall(r'(?:src|href)="\./([^"?]+)', html)
    for name in set(assets) | {"vendor/jsQR.min.js", "assets/vinyl.svg", "phone-theme.js", "phone-theme.css"}:
        if not (WWW / name).stat().st_size:
            raise ValueError(f"Empty mobile asset: {name}")
    for module in ("quality-compare.js", "quality-compare.css", "source-icons.js", "launch.js", "like-store.js", "liked-comments.js", "liked-comments.css", "years.js", "timeline.js", "timeline.css", "search-flow.js", "updates.js", "update.css", "review-like.js", "review-like.css", "support.css"):
        if (WWW / module).read_bytes() != (ROOT / "attune/web" / module).read_bytes():
            raise ValueError(f"Outdated {module}, run python3 scripts/sync_gallery.py")
    for name in DESKTOP_ONLY:
        if name in assets or (WWW / name).exists():
            raise ValueError(f"Desktop-only renderer in phone bundle: {name}")
    if 'id="playerArtBtn"' not in html or 'id="recordDeck"' not in html:
        raise ValueError("Missing mobile player artwork switch")
    for dep in ("phone-theme", "source-icons", "engine", "timeline", "search-flow", "icons/catalog", "updates", "launch", "review-like"):
        if assets.index(f"{dep}.js") >= assets.index("app.js"):
            raise ValueError(f"Load {dep}.js before app.js")
    for path in sorted(WWW.rglob("*.js")):
        subprocess.run(["node", "--check", str(path)], check=True)
    print("Mobile resources, script syntax and boot order OK")


def check_apk(apk):
    with ZipFile(apk) as bundle:
        if bundle.testzip() or not bundle.read("AndroidManifest.xml") or not bundle.read("classes.dex"):
            raise ValueError("Corrupt Android package")
        config = json.loads(bundle.read("assets/capacitor.config.json"))
        if config["appId"] != APP_ID or config.get("server", {}).get("url"):
            raise ValueError("APK must use the bundled Attune frontend")
        for name in DESKTOP_ONLY:
            if any(item == "assets/public/" + name or item.startswith("assets/public/" + name + "/") for item in bundle.namelist()):
                raise ValueError(f"Stale desktop renderer in APK: {name}")
        for path in WWW.rglob("*"):
            if path.is_file() and not path.name.startswith("."):
                asset = "assets/public/" + path.relative_to(WWW).as_posix()
                if bundle.read(asset) != path.read_bytes():
                    raise ValueError(f"APK payload differs from this build: {asset}")
    print("APK contains the current mobile UI, phone themes, artwork switch and icons")


def adb(*args):
    # Never install on a physically connected phone.
    return subprocess.check_output(["adb", "-e", *args], text=True, timeout=60).strip()


def wait_for_control(name, *, suffix=False, overlay=False):
    # Reading the WebView accessibility tree catches a blank page or failed
    # JS boot even when Android reports the main Activity as successfully opened.
    deadline = time.monotonic() + 50
    while time.monotonic() < deadline:
        path = "/sdcard/attune-ui.xml"
        try:
            if not adb("shell", "pidof", APP_ID):
                raise RuntimeError("Android app stopped after launch")
            adb("shell", "rm", "-f", path)
            adb("shell", "uiautomator", "dump", *(["--windows"] if overlay else []), path)
            tree = ET.fromstring(adb("exec-out", "cat", path))
        except (subprocess.CalledProcessError, subprocess.TimeoutExpired, ET.ParseError):
            # During SplashScreen -> WebView transitions the root node may be null.
            time.sleep(1)
            continue
        # A failed emulator may disconnect before the shell trap can read
        # the UI. Retain the last valid tree from the disposable offline AVD.
        if os.environ.get("RUNNER_TEMP") and tree.find(".//node") is not None:
            ET.ElementTree(tree).write(Path(os.environ["RUNNER_TEMP"]) / "last-visible-ui.xml", encoding="utf-8")
        for node in tree.iter("node"):
            labels = (node.get("text", "").strip(), node.get("content-desc", "").strip())
            if node.get("package") == APP_ID and any(value.endswith(name) if suffix else value == name for value in labels):
                bounds = [int(x) for x in re.findall(r"-?\d+", node.get("bounds", ""))]
                if len(bounds) == 4 and bounds[2] > bounds[0] and bounds[3] > bounds[1]:
                    return bounds
        time.sleep(1)
    raise RuntimeError(f"Mobile UI did not show {name}")


def tap(name, **options):
    left, top, right, bottom = wait_for_control(name, **options)
    adb("shell", "input", "tap", str((left + right) // 2), str((top + bottom) // 2))


def launch_from_home():
    # Launcher aliases advertise LAUNCHER, not DEFAULT. Query them like a
    # launcher does and start the enabled component, not an implicit intent.
    intent = ("-a", "android.intent.action.MAIN", "-c", "android.intent.category.LAUNCHER")
    try:
        entries = adb("shell", "cmd", "package", "query-activities", "--components",
                      *intent, "-p", APP_ID).splitlines()
        if len(entries) != 1 or not re.fullmatch(
            rf"{re.escape(APP_ID)}/(?:{re.escape(APP_ID)})?\.Launcher\.[a-z0-9_]+", entries[0]
        ):
            raise RuntimeError(f"Expected one enabled Attune launcher icon, got {entries!r}")
        print("Launching home screen icon", entries[0])
        status = adb("shell", "am", "start", "-W", "-S", *intent, "-n", entries[0])
    except subprocess.CalledProcessError as exc:
        raise RuntimeError(f"Launcher check failed: {exc.output}") from exc
    if "Status: ok" not in status:
        raise RuntimeError(status)


def check_boot(apk):
    if not any(adb("shell", "getprop", prop) == "1" for prop in ("ro.boot.qemu", "ro.kernel.qemu")):
        raise RuntimeError("Expected a disposable emulator")
    adb("install", "-r", str(apk))
    adb("shell", "appops", "set", APP_ID, "SYSTEM_ALERT_WINDOW", "allow")
    launch_from_home()
    # The control acquires its accessible name after the player has booted.
    tap("切换为静态封面")
    tap("切换为黑胶唱片")
    wait_for_control("切换为静态封面")
    tap("发现")
    wait_for_control("每日精选")
    print("Installed APK, cold launch and navigation to Discover OK")
    tap("我的")
    tap("设置")
    tap("网络与自检")
    tap("播放自检")
    wait_for_control("播放自检通过")
    print("Native offline WAV route, decoder and playback clock OK")
    tap("返回设置")
    tap("桌面歌词")
    tap("开启")
    tap("拖动调整位置，点击设置", suffix=True, overlay=True)
    tap("锁定", overlay=True)
    # Do not poll the accessibility tree for the short-lived icon. Its
    # 1.4 s reveal can expire before uiautomator finishes dumping windows.
    edge = "显示桌面歌词解锁按钮"
    tap(edge, overlay=True)
    time.sleep(1.8)
    left, top, right, bottom = wait_for_control(edge, overlay=True)
    x, y = (left + right) // 2, (top + bottom) // 2
    adb("shell", f"input tap {x} {y}; sleep 0.2; input tap {x} {y}")
    tap("关闭桌面歌词", overlay=True)
    wait_for_control("开启")
    print("Floating lyric controls, lock, auto-hide, edge reveal, unlock and close OK")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", nargs="?", type=Path)
    parser.add_argument("--emulator", action="store_true", help="install on a disposable CI emulator")
    args = parser.parse_args()
    if args.emulator and not args.apk:
        parser.error("--emulator requires an APK")
    check_web()
    if args.apk:
        check_apk(args.apk)
        if args.emulator:
            check_boot(args.apk)
