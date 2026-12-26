"""Exercise real AppKit panels with a synthetic pointer and disposable preferences."""
from pathlib import Path
import subprocess
import sys
import tempfile
import uuid

ROOT = Path(__file__).resolve().parents[1]
PROBE = r'''
@MainActor private var testPoint = NSPoint.zero
private let suite = CommandLine.arguments[1]
private let prefs = UserDefaults(suiteName: suite)!

@MainActor private func verify(_ ok: Bool, _ info: String) {
    if !ok {
        print("FAIL", info)
        exit(1)
    }
}

extension DesktopLyricsPanel {
    fileprivate func dragForTest(to origin: NSPoint, release: Bool = true) {
        let event = NSEvent.mouseEvent(with: .leftMouseDown, location: .zero,
            modifierFlags: [], timestamp: 0, windowNumber: windowNumber,
            context: nil, eventNumber: 1, clickCount: 1, pressure: 1)!
        let previous = frame.origin
        testPoint = NSPoint(x: frame.midX, y: frame.midY)
        mouseDown(with: event)
        testPoint.x += origin.x - previous.x
        testPoint.y += origin.y - previous.y
        mouseDragged(with: event)
        if release { mouseUp(with: event) }
    }

    fileprivate func verifyShow() {
        let before = frame
        // Show a transparent, non-interactive window. Never post pointer
        // events, activate Attune or touch the user's application defaults.
        lyricOpacity = 0
        setLocked(true)
        setVisibleState(true)
        verify(frame == before, "show changed \(before) to \(frame)")
        setVisibleState(false)
        setLocked(false)
    }
}

MainActor.assumeIsolated {
    _ = NSApplication.shared
    NSApp.setActivationPolicy(.prohibited)
    let mode = CommandLine.arguments[2]
    if mode == "clean" {
        prefs.removePersistentDomain(forName: suite)
        exit(0)
    }
    let main = NSScreen.screens.first!.frame
    let corner = NSPoint(x: main.minX - 301, y: main.minY - 47)
    if mode == "read" {
        let panel = DesktopLyricsPanel()
        verify(panel.layoutMode == "h_triple" && panel.frame.origin == corner,
               "relaunch did not preserve corner: \(panel.frame)")
        panel.verifyShow()
        print("PASS independent relaunch at", panel.frame.origin)
        exit(0)
    }

    let fakeScreen = NSRect(x: -1600, y: -200, width: 1600, height: 900)
    let target = NSRect(x: 1700, y: 140, width: 1200, height: 800)
    let old = NSRect(x: -400, y: 625, width: 800, height: 150)
    let saved = LyricPlacement(panel: old, display: fakeScreen, displayID: nil)
    let moved = saved.restored(on: target, size: old.size)
    verify(moved.midX == target.maxX && moved.midY == target.maxY, "monitor moved or resized")

    prefs.set(true, forKey: PrefKey.lyricsHasPos)
    prefs.set(corner.x, forKey: PrefKey.lyricsOriginX)
    prefs.set(corner.y, forKey: PrefKey.lyricsOriginY)
    verify(DesktopLyricsPanel().frame.origin == corner, "old bottom position was raised")

    for display in NSScreen.screens {
        let screen = display.frame
        for style in ["h_single", "h_double", "h_triple", "v_single", "v_double"] {
            prefs.removeObject(forKey: PrefKey.lyricsPlacement)
            prefs.set(false, forKey: PrefKey.lyricsHasPos)
            prefs.set(style, forKey: PrefKey.lyricsLayout)
            let panel = DesktopLyricsPanel()
            panel.dragForTest(to: NSPoint(x: screen.minX + 36, y: screen.minY + 44))
            let w = panel.frame.width, h = panel.frame.height
            for whereTo in [
                NSPoint(x: screen.minX - w + 1, y: screen.minY - h + 1),
                NSPoint(x: screen.minX - floor(w / 2) + 3, y: screen.minY - floor(h / 2) + 3),
                NSPoint(x: screen.maxX - floor(w / 2) - 4, y: screen.maxY - floor(h / 2) - 4),
                NSPoint(x: screen.midX - floor(w / 2), y: screen.maxY - h + 1),
                NSPoint(x: screen.minX, y: screen.minY)
            ] {
                panel.dragForTest(to: whereTo)
                verify(panel.frame.origin == whereTo, "release \(style) \(whereTo) -> \(panel.frame)")
                panel.verifyShow()
                verify(DesktopLyricsPanel().frame == panel.frame, "restore \(style) \(panel.frame)")
            }
            panel.setLineSpacing(-5)
            panel.setFontSize(33)
            verify(DesktopLyricsPanel().frame == panel.frame, "style change lost on relaunch")
        }
    }
    print("PASS five layouts, corners, menu bar, hide/show and resize across", NSScreen.screens.count, "screens")

    prefs.set("h_triple", forKey: PrefKey.lyricsLayout)
    let absent = LyricPlacement(panel: old, display: fakeScreen, displayID: "disconnected")
    let data = try! JSONEncoder().encode(absent)
    prefs.set(data, forKey: PrefKey.lyricsPlacement)
    let panel = DesktopLyricsPanel()
    verify(NSScreen.lyricScreen(for: panel.frame) != nil, "missing monitor fallback")
    panel.setFontSize(28)
    panel.verifyShow()
    verify(prefs.data(forKey: PrefKey.lyricsPlacement) == data, "temporary fallback persisted")
    panel.resetPosition(animated: false)
    verify(prefs.data(forKey: PrefKey.lyricsPlacement) != data, "explicit reset failed")
    panel.dragForTest(to: NSPoint(x: main.minX + 20, y: main.maxY - 18), release: false)
    panel.setVisibleState(false)
    verify(DesktopLyricsPanel().frame == panel.frame, "hide interrupted an unsaved drag")
    panel.dragForTest(to: corner, release: false)
    panel.finishDrag()
    verify(panel.frame.origin == corner, "pending drag lost")
    print("PASS disconnected monitor, reset and interrupted drag")
}
'''

if __name__ == "__main__":
    if sys.platform != "darwin":
        print("SKIP macOS only")
        sys.exit(0)
    original = (ROOT / "desktop/macos/Attune.swift").read_text()
    prefix = original.split("// MARK: - App Entry Point")[0]
    source = prefix.replace("UserDefaults.standard", "prefs").replace("NSEvent.mouseLocation", "testPoint")
    with tempfile.TemporaryDirectory() as temp:
        src, executable = Path(temp) / "main.swift", Path(temp) / "position"
        src.write_text(source + PROBE)
        subprocess.run(["swiftc", src, "-o", executable], check=True)
        suite = "org.attune.position.test." + uuid.uuid4().hex
        try:
            for mode in ("write", "read"):
                subprocess.run([executable, suite, mode], check=True, timeout=45)
        finally:
            subprocess.run([executable, suite, "clean"], check=True, timeout=10)
