"""Install Attune's native bridge and launcher entries in a synced Capacitor project."""
import json
from pathlib import Path
import re
import shutil
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parent
ANDROID = "http://schemas.android.com/apk/res/android"
ET.register_namespace("android", ANDROID)
A = "{" + ANDROID + "}"
NAME = A + "name"
PREFIX = ".Launcher."
PERMISSIONS = (
    "CAMERA", "ACCESS_WIFI_STATE", "ACCESS_NETWORK_STATE", "SYSTEM_ALERT_WINDOW",
    "FOREGROUND_SERVICE", "FOREGROUND_SERVICE_MEDIA_PLAYBACK", "POST_NOTIFICATIONS",
    "WAKE_LOCK", "REQUEST_INSTALL_PACKAGES",
)


def icon_ids():
    source = (ROOT / "www/icons/catalog.js").read_text(encoding="utf-8")
    _, binding, data = source.partition("window.ATTUNE_ICONS =")
    if not binding:
        raise ValueError("Missing mobile icon catalogue")
    icons = [item["id"] for item in json.loads(data.strip().rstrip(";"))]
    if not icons or len(icons) != len(set(icons)) or not all(re.fullmatch(r"[a-z][a-z0-9_]*", x) for x in icons):
        raise ValueError("Invalid or duplicate Android icon name")
    return icons


def prepare(main):
    package = json.loads((ROOT / "capacitor.config.json").read_text(encoding="utf-8"))["appId"]
    manifest = main / "AndroidManifest.xml"
    tree = ET.parse(manifest)
    root = tree.getroot()
    app = root.find("application")
    activity = next(node for node in app.findall("activity") if node.get(NAME) in (".MainActivity", package + ".MainActivity"))
    for name in PERMISSIONS:
        value = "android.permission." + name
        if not any(n.get(NAME) == value for n in root.findall("uses-permission")):
            root.insert(0, ET.Element("uses-permission", {NAME: value}))
    if root.find("supports-screens") is None:
        root.insert(0, ET.Element("supports-screens", {A + key: "true" for key in (
            "smallScreens", "normalScreens", "largeScreens", "xlargeScreens", "anyDensity")}))
    app.set(A + "usesCleartextTraffic", "true")
    app.set(A + "resizeableActivity", "true")
    activity.attrib.setdefault(A + "screenOrientation", "unspecified")
    if not any(node.get(NAME) == ".AttuneBackgroundService" for node in app.findall("service")):
        ET.SubElement(app, "service", {NAME: ".AttuneBackgroundService", A + "exported": "false",
                                       A + "foregroundServiceType": "mediaPlayback"})

    # A launcher alias must follow its target. Keep the actual Activity enabled
    # for notification taps, direct starts and the running audio service.
    for item in activity.findall("intent-filter"):
        if any(n.get(NAME) == "android.intent.category.LAUNCHER" for n in item.findall("category")):
            activity.remove(item)
    for alias in app.findall("activity-alias"):
        if alias.get(NAME, "").startswith(PREFIX):
            app.remove(alias)
    icons = icon_ids()
    assets = main / "res/mipmap-xxxhdpi"
    assets.mkdir(parents=True, exist_ok=True)
    app.set(A + "icon", "@mipmap/" + icons[0])
    app.set(A + "roundIcon", "@mipmap/" + icons[0])
    for icon in icons:
        shutil.copyfile(ROOT / "www/icons" / (icon + ".png"), assets / (icon + ".png"))
        alias = ET.SubElement(app, "activity-alias", {
            NAME: PREFIX + icon, A + "targetActivity": activity.get(NAME),
            A + "exported": "true", A + "enabled": "true" if icon == icons[0] else "false",
            A + "icon": "@mipmap/" + icon, A + "roundIcon": "@mipmap/" + icon,
            A + "label": app.get(A + "label", "@string/app_name"),
        })
        intent = ET.SubElement(alias, "intent-filter")
        ET.SubElement(intent, "action", {NAME: "android.intent.action.MAIN"})
        ET.SubElement(intent, "category", {NAME: "android.intent.category.LAUNCHER"})
    ET.indent(tree)
    tree.write(manifest, encoding="utf-8", xml_declaration=True)

    paths = main / "res/xml/file_paths.xml"
    paths.parent.mkdir(parents=True, exist_ok=True)
    files = ET.parse(paths) if paths.exists() else ET.ElementTree(ET.Element("paths"))
    if not any(node.get("name") == "attune_updates" for node in files.getroot()):
        ET.SubElement(files.getroot(), "external-files-path", name="attune_updates", path=".")
    ET.indent(files)
    files.write(paths, encoding="utf-8", xml_declaration=True)

    bridge = main / "java" / package.replace(".", "/")
    bridge.mkdir(parents=True, exist_ok=True)
    for source in (ROOT / "android_native").glob("*.java"):
        shutil.copyfile(source, bridge / source.name)


if __name__ == "__main__":
    prepare(ROOT / "android/app/src/main")
