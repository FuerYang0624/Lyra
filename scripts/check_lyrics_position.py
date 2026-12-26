"""Exercise Qt overlay placement with disposable QSettings and no physical display."""

import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from unittest.mock import patch

os.environ["QT_QPA_PLATFORM"] = "offscreen"
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "desktop/cross_platform"))

from PySide6.QtCore import QEvent, QPoint, QPointF, QRect, QSettings, Qt
from PySide6.QtGui import QMouseEvent
from PySide6.QtWidgets import QApplication

from lyrics_window import Lyrics, PLACEMENT_KEYS


def drag(panel, target):
    point = QPoint(440, 82)
    press, release = panel.pos() + point, target + point
    for kind, pos, button, buttons in (
        (QEvent.MouseButtonPress, press, Qt.LeftButton, Qt.LeftButton),
        (QEvent.MouseMove, release, Qt.NoButton, Qt.LeftButton),
        (QEvent.MouseButtonRelease, release, Qt.LeftButton, Qt.NoButton),
    ):
        QApplication.sendEvent(panel, QMouseEvent(
            kind, QPointF(pos - panel.pos()), QPointF(pos), button, buttons, Qt.NoModifier))
    assert panel.pos() == target, (panel.pos(), target)


class Monitor:
    def __init__(self, label, x, width=1280):
        self.label = label
        self.x = x
        self.width = width

    def name(self):
        return self.label

    def geometry(self):
        return QRect(self.x, 0, self.width, 800)

    def availableGeometry(self):
        return self.geometry().adjusted(0, 30, 0, -40)


def run(profile, restart=False):
    app = QApplication([])
    settings = QSettings(str(profile), QSettings.IniFormat)
    half = QPoint(-400, -70)
    if not restart:
        # A pre-upgrade installation has only this one key.
        settings.setValue("origin", QPoint(-150, 0))
    panel = Lyrics(lambda *_: None, settings)
    app.processEvents()
    if restart:
        assert panel.pos() == half
        assert panel.s["locked"]
        panel.close()
        return
    assert panel.pos() == QPoint(-150, 0)
    for target in (QPoint(400, 730), QPoint(-799, 799), half):
        drag(panel, target)
        assert settings.value("origin") == target
        panel.refresh()
        assert panel.pos() == target
    panel.set_option("layout", "v_single")
    assert panel.x() + panel.width() // 2 == 0
    panel.set_option("layout", "h_double")
    for kind in ("toggleDesktopLyrics", "toggleDesktopLyrics", "toggleDesktopLyricsLock"):
        panel.receive({"type": kind})
        app.processEvents()
        assert panel.pos() == half
    settings.sync()
    subprocess.run([sys.executable, __file__, str(profile)], check=True, timeout=20)
    panel.set_option("locked", False)

    primary, external = Monitor("internal", 0), Monitor("external", -1920, 1920)
    screens = [primary, external]
    with patch.object(QApplication, "screens", return_value=screens), \
            patch.object(QApplication, "primaryScreen", return_value=primary):
        panel.set_option("layout", "h_triple")
        before = panel.size()
        drag(panel, QPoint(-2170, -15))
        panel.refresh()
        assert panel.pos() == QPoint(-2170, -15) and panel.size() == before
        screens.remove(external)
        panel.place()
        assert primary.geometry().contains(panel.geometry())
        # A click or lock change on the temporary fallback cannot erase the
        # original monitor or offset. Reconnect on the opposite side.
        drag(panel, panel.pos())
        panel.set_option("opacity", 70)
        assert settings.value("origin") == QPoint(-2170, -15)
        external.x = 1280
        screens.append(external)
        panel.place()
        assert panel.pos() == QPoint(1030, -15)
        panel.receive({"type": "resetDesktopLyricsPos"})
        assert not any(settings.contains(k) for k in PLACEMENT_KEYS)
        assert primary.geometry().contains(panel.geometry())
    panel.close()
    print("PASS partial corners, legacy migration, restart, resize, lock, monitor recovery and reset")


if __name__ == "__main__":
    if len(sys.argv) == 2:
        run(Path(sys.argv[1]), restart=True)
    else:
        with TemporaryDirectory() as folder:
            run(Path(folder) / "lyrics.ini")
