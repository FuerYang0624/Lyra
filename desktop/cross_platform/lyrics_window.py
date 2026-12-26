"""Transparent desktop lyrics for Win32 and Linux. The player owns the clock."""

import math
import threading
import time
from functools import partial

from PySide6.QtCore import QPoint, QRect, QRectF, QSettings, QSize, Qt, QTimer, Signal
from PySide6.QtSvg import QSvgRenderer
from PySide6.QtGui import QIcon, QPixmap, QColor, QCursor, QFont, QLinearGradient, QPainter, QPainterPath, QPen
from PySide6.QtWidgets import (QApplication, QFrame, QHBoxLayout, QLabel, QMenu,
                               QSlider, QToolButton, QWidget, QWidgetAction)

# Keep these keys in sync with desktopLyricsState. All ratios are percentages.
RANGES = {
    "fontSize": ("主句字号", 18, 44, 28), "lineSpacing": ("行列间距", -16, 64, 2),
    "prevScale": ("上句字号", 50, 100, 62), "prevOpacity": ("上句不透明度", 10, 100, 75),
    "subScale": ("下句字号", 50, 100, 62), "nextOpacity": ("下句不透明度", 10, 100, 88),
    "opacity": ("整体不透明度", 40, 100, 100)
}
COLORS = {
    "cover": ("#87c4ff", "#52eded"), "ice": ("#b2eeff", "#38bdf8"),
    "gold": ("#ffebae", "#ffb542"), "mint": ("#b5ffef", "#34d399"),
    "emerald": ("#c1ffaa", "#42ea89"), "sakura": ("#ffc4e1", "#fa7498"),
    "violet": ("#ecd9ff", "#ac95ff"), "pure": ("#ffffff", "#e8eaef")
}
MODES = {"h_single": "单行", "h_double": "双行", "h_triple": "三行上移", "v_single": "竖向单列", "v_double": "竖向双列"}
ALIGN = {"left": "居左", "center": "居中", "right": "居右"}
OPTIONS = {
    "layout": ("h_double", MODES), "alignment": ("center", ALIGN),
    "fontFamily": ("system", ("system", "serif", "kaiti", "rounded")),
    "fontWeight": ("bold", ("bold", "medium", "regular")),
    "strokeLevel": ("medium", ("soft", "medium", "strong")),
    "color": ("cover", COLORS),
}
FLAGS = {"visible": True, "locked": False, "autoFade": True, "karaoke": True}
PLACEMENT_KEYS = ("origin", "originSize", "originScreen", "originScreenOffset", "originLayout")
WINDOW = (Qt.Tool | Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint |
          Qt.WindowDoesNotAcceptFocus | Qt.NoDropShadowWindowHint)
STYLE = """
QFrame#bar, QMenu {background:rgba(26,30,39,236);border:1px solid #505662;border-radius:15px;color:white}
QToolButton {color:#fafafa;border:none;border-radius:9px;padding:3px;font-weight:600}
QToolButton:hover,QMenu::item:selected {background:rgba(170,192,225,50)}
QMenu {padding:6px} QMenu::item{padding:6px 16px} QLabel{color:#fafafa}
QToolButton#unlock {background:#252932;border-radius:13px}
"""


# Small native button glyphs. Avoid depending on platform symbol fonts, particularly
# on minimal Linux installations where media and lock symbols can be missing.
GLYPHS = {
    "prev": '<path fill="#fff" d="M18 5 9 12l9 7zM6 5v14"/>',
    "next": '<path fill="#fff" d="m6 5 9 7-9 7zM18 5v14"/>',
    "play": '<path fill="#fff" d="M7 4v16l12-8Z"/>',
    "pause": '<path stroke-width="4" d="M8 6v12m8-12v12"/>',
    "close": '<path d="M6 6l12 12M6 18 18 6"/>',
    "lock": '<rect x="4.5" y="10" width="15" height="11" rx="3"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
    "unlock": '<rect x="4" y="10" width="14" height="11" rx="3"/><path d="M11 10V7a4 4 0 1 1 8 0m-8 8v2"/>',
    "quick": '<path d="M4 7h4m5 0h7M4 17h8m5 0h3"/><circle cx="10.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
    "settings": '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M6 6l1 1m10 10 1 1M6 18l1-1M17 7l1-1"/>',
    "karaoke": '<path d="M3 10v4M7.5 6v12M12 3v18M16.5 8v8M21 10v4"/>',
    "left": '<path d="M4 5h16M4 12h10M4 19h14"/>',
    "center": '<path d="M4 5h16M7 12h10M5 19h14"/>',
    "right": '<path d="M4 5h16M10 12h10M6 19h14"/>',
    "color": '<circle cx="12" cy="12" r="7" fill="#fff"/>',
}


def glyph(button, name, color="#f5f6fb"):
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" '
           'stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
           + GLYPHS[name] + '</svg>').replace("#fff", color)
    bitmap = QPixmap(40, 40)
    bitmap.fill(Qt.transparent)
    painter = QPainter(bitmap)
    QSvgRenderer(svg.encode()).render(painter)
    painter.end()
    button.setIcon(QIcon(bitmap))
    button.setText("")


class WheelSlider(QSlider):
    def wheelEvent(self, event):
        self.setValue(self.value() + (1 if event.angleDelta().y() > 0 else -1))
        event.accept()


def screen_for_rect(rect, screens):
    """Use the largest visible piece, including edges outside the work area."""
    best, area = None, 0
    for screen in screens:
        part = screen.geometry().intersected(rect)
        if part.width() * part.height() > area:
            area = part.width() * part.height()
            best = screen
    return best


def saved_placement(settings, screens):
    # Older installations store only the absolute top-left point. Keep that
    # coordinate as the fallback if a monitor is renamed or no longer present.
    origin = settings.value("origin")
    if not isinstance(origin, QPoint):
        return None, None, None
    size = settings.value("originSize")
    if not isinstance(size, QSize) or size.isEmpty():
        size = None
    name = settings.value("originScreen")
    offset = settings.value("originScreenOffset")
    matches = [screen for screen in screens if name and screen.name() == name]
    if len(matches) == 1 and isinstance(offset, QPoint):
        return matches[0].geometry().topLeft() + offset, size, matches[0]
    return origin, size, screen_for_rect(QRect(origin, size or QSize(800, 140)), screens)


class Lyrics(QWidget):
    received = Signal(object)

    def __init__(self, send, settings):
        super().__init__(None, WINDOW)
        self.send, self.settings = send, settings
        self.s = {key: settings.value(key, default, type=bool) for key, default in FLAGS.items()}
        for key, (default, values) in OPTIONS.items():
            value = settings.value(key, default)
            self.s[key] = value if value in values else default
        for key, (_, low, high, default) in RANGES.items():
            self.s[key] = max(low, min(high, settings.value(key, default, type=int)))
        self.data = dict(main="Attune · 知音", sub="选择一首歌开始播放")
        self.cover = COLORS["cover"]
        self.drag = self.menu = None
        self.wheel = self.anchor = self.roll = 0
        self.has_played = self.hover = self.faded = False
        self.old_line = ""
        self.paths = {}
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.setAttribute(Qt.WA_ShowWithoutActivating)
        self.setStyleSheet(STYLE)
        self.toolbar()
        self.unlock = QToolButton(None)
        self.unlock.setWindowFlags(WINDOW)
        self.unlock.setAttribute(Qt.WA_TranslucentBackground)
        self.unlock.setAttribute(Qt.WA_ShowWithoutActivating)
        self.unlock.setObjectName("unlock")
        self.unlock.setStyleSheet(STYLE)
        self.unlock.setFixedSize(28, 28)
        glyph(self.unlock, "lock")
        self.unlock.setToolTip("解锁悬浮歌词")
        self.unlock.clicked.connect(lambda: self.set_option("locked", False))
        self.lyric_rects = []
        self.locked_cursor = None
        self.unlock_deadline = 0
        self.unlock_check = QTimer(self, interval=90)
        self.unlock_check.timeout.connect(self.watch_lock)
        self.timer = QTimer(self, interval=33)
        self.timer.timeout.connect(self.tick)
        self.pause = QTimer(self, singleShot=True, interval=3000)
        self.pause.timeout.connect(self.fade)
        self.received.connect(self.receive)
        # Qt migrates a tool window when a display disconnects. Let the
        # desktop settle, then reapply the user's placement, never Qt's move.
        self.display_timer = QTimer(self, interval=120, singleShot=True)
        self.display_timer.timeout.connect(self.place)
        app = QApplication.instance()
        app.screenAdded.connect(self.watch_screen)
        app.screenRemoved.connect(self.displays_changed)
        app.primaryScreenChanged.connect(self.displays_changed)
        for screen in app.screens():
            screen.geometryChanged.connect(self.displays_changed)
        self.refresh()

    def toolbar(self):
        self.bar = QFrame(self)
        self.bar.setObjectName("bar")
        layout = QHBoxLayout(self.bar)
        layout.setContentsMargins(7, 3, 7, 3)
        layout.setSpacing(3)
        self.compact = []

        def button(text, title, callback, essential=False):
            btn = QToolButton(self.bar)
            btn.setFixedSize(26, 26)
            if text in GLYPHS:
                glyph(btn, text)
            else:
                btn.setText(text)
            btn.setToolTip(title)
            btn.setAccessibleName(title)
            btn.clicked.connect(lambda _=False: callback())
            if not essential:
                self.compact.append(btn)
            layout.addWidget(btn)
            return btn

        button("prev", "上一首", lambda: self.send("prev"))
        self.play = button("play", "播放 / 暂停", lambda: self.send("togglePlay"), True)
        button("next", "下一首", lambda: self.send("next"))
        self.count = button("2", "行数与排布", lambda: self.choose("layout", MODES), True)
        self.align = button("center", "对齐方式", lambda: self.choose("alignment", ALIGN))
        self.tint = button("color", "切换配色", self.cycle_color)
        button("A−", "缩小字号", lambda: self.adjust("fontSize", -2))
        button("A+", "放大字号", lambda: self.adjust("fontSize", 2))
        button("quick", "快速调节 · Shift + 滚轮调节间距", self.quick, True)
        self.karaoke = button("karaoke", "逐字扫色", lambda: self.set_option("karaoke", not self.s["karaoke"]))
        button("settings", "更多歌词设置", lambda: self.send("openDesktopLyricsPrefs"))
        button("unlock", "锁定穿透", lambda: self.set_option("locked", True), True)
        button("close", "隐藏桌面歌词", lambda: self.set_option("visible", False), True)
        self.bar.hide()

    def choose(self, key, choices):
        menu = QMenu(self)
        for value, label in choices.items():
            a = menu.addAction(label)
            a.setCheckable(True)
            a.setChecked(value == self.s[key])
            a.triggered.connect(lambda _, v=value: self.set_option(key, v))
        self.popup(menu)

    def quick(self):
        menu = QMenu(self)
        for key, (name, low, high, _) in RANGES.items():
            row = QWidget(menu)
            box = QHBoxLayout(row)
            box.setContentsMargins(9, 5, 9, 5)
            title = QLabel(name)
            title.setFixedWidth(94)
            box.addWidget(title)
            slider = WheelSlider(Qt.Horizontal)
            slider.setRange(low, high)
            slider.setValue(self.s[key])
            slider.setFixedWidth(150)
            slider.setAccessibleName(name)
            unit = " pt" if key in ("fontSize", "lineSpacing") else "%"
            reading = QLabel(str(self.s[key]) + unit)
            reading.setFixedWidth(48)
            slider.valueChanged.connect(lambda v, t=reading, u=unit: t.setText(str(v)+u))
            slider.valueChanged.connect(partial(self.set_option, key))
            box.addWidget(slider)
            box.addWidget(reading)
            action = QWidgetAction(menu)
            action.setDefaultWidget(row)
            menu.addAction(action)
        self.popup(menu)

    def popup(self, menu):
        self.menu = menu
        menu.exec(QCursor.pos())
        self.menu = None
        menu.deleteLater()
        self.update_bar()

    def cycle_color(self):
        keys = list(COLORS)
        self.set_option("color", keys[(keys.index(self.s["color"]) + 1) % len(keys)])

    def adjust(self, key, step):
        self.set_option(key, self.s[key] + step)

    def set_option(self, key, value):
        if key in RANGES and type(value) in (float, int):
            _, low, high, _ = RANGES[key]
            value = min(high, max(low, round(value)))
        elif key in OPTIONS and isinstance(value, str) and value in OPTIONS[key][1]:
            pass
        elif key not in FLAGS or type(value) is not bool:
            return
        self.s[key] = value
        self.settings.setValue(key, value)
        self.faded = False
        self.refresh()
        self.send("desktopLyricsState", self.s.copy())

    def refresh(self):
        s = self.s
        self.paths.clear()
        if bool(self.windowFlags() & Qt.WindowTransparentForInput) != s["locked"]:
            self.setWindowFlag(Qt.WindowTransparentForInput, s["locked"])
            self.hover = False
        self.unlock.hide()
        self.locked_cursor = QCursor.pos()
        self.unlock_deadline = 0
        if s["locked"] and s["visible"]:
            self.unlock_check.start()
        else:
            self.unlock_check.stop()
        self.count.setText({"h_single":"1", "h_double":"2", "h_triple":"3",
                            "v_single":"竖1", "v_double":"竖2"}[s["layout"]])
        glyph(self.align, s["alignment"])
        glyph(self.tint, "color", self.colors()[0])
        glyph(self.karaoke, "karaoke", self.colors()[0] if s["karaoke"] else "#888888")
        vertical = s["layout"].startswith("v_")
        for b in self.compact:
            b.setVisible(not vertical)
        self.bar.adjustSize()
        self.place()
        self.setVisible(s["visible"] and not self.faded)
        self.update_bar()
        self.tick()

    def watch_screen(self, screen):
        screen.geometryChanged.connect(self.displays_changed)
        self.displays_changed()

    def displays_changed(self, *_):
        self.display_timer.start()

    def place(self):
        screens = QApplication.screens()
        if not screens or self.drag is not None:
            return
        origin, old_size, screen = saved_placement(self.settings, screens)
        screen = screen or QApplication.primaryScreen() or screens[0]
        g = screen.geometry()
        s = self.s
        size = s["fontSize"]
        scale = max(s["prevScale"], s["subScale"]) / 100
        leading = max(-2, s["lineSpacing"])
        h = math.ceil(size * 1.5 + 64)
        if s["layout"] == "h_triple":
            h += 2 * math.ceil(size * scale * 1.5 + leading + 5)
        elif s["layout"] == "h_double":
            h += math.ceil(size * scale * 1.5 + leading + 5)
        width = min(1100, max(800, round(g.width() * .68))) if s["layout"] == "h_triple" else 800
        if s["layout"].startswith("v_"):
            width, h = max(180, size * 3 + leading + 12), 540
        # Changing monitor width must not shift a three-line panel on the
        # first refresh or relaunch after a drop across two screens.
        width = min(width, g.width())
        if old_size and s["layout"] == "h_triple" and self.settings.value("originLayout") == s["layout"]:
            width = old_size.width()
        self.resize(width, min(h, g.height()))
        self.bar.move((self.width() - self.bar.width()) // 2, 5)
        if old_size is not None:
            # Recompute from the drag anchor, avoiding cumulative rounding
            # after repeated horizontal/vertical layout switches.
            origin += QPoint((old_size.width() - self.width()) // 2, 0)
        if origin is None or not screen_for_rect(QRect(origin, self.size()), screens):
            # Only an entirely unreachable window needs temporary recovery.
            # Leave its saved coordinates intact for display reconnection.
            work = screen.availableGeometry()
            origin = QPoint(work.left() + (work.width() - self.width()) // 2,
                            max(work.top(), work.bottom() - self.height() - 114))
        self.move(origin)

    def save_placement(self):
        screen = screen_for_rect(self.geometry(), QApplication.screens())
        self.settings.setValue("origin", self.pos())
        self.settings.setValue("originSize", self.size())
        self.settings.setValue("originLayout", self.s["layout"])
        if screen and screen.name():
            self.settings.setValue("originScreen", screen.name())
            self.settings.setValue("originScreenOffset", self.pos() - screen.geometry().topLeft())
        else:
            self.settings.remove("originScreen")
            self.settings.remove("originScreenOffset")
        self.settings.sync()

    def receive(self, msg):
        if msg is None:
            self.settings.sync()
            QApplication.quit()
            return
        kind = msg.get("type", "")
        if kind == "initDesktopLyrics":
            self.send("desktopLyricsState", self.s.copy())
        elif kind == "lyric":
            now = time.monotonic()
            d = self.data
            continuous = (msg.get("playing") and d.get("playing") and self.s["layout"] == "h_triple"
                          and msg.get("main") == d.get("next") and msg.get("previous") == d.get("main")
                          and msg.get("lineStart", 0) > d.get("lineStart", 0)
                          and abs(msg.get("currentTime", 0) - self.clock()) < .55)
            if continuous:
                self.roll, self.old_line = now, d.get("previous", "")
            elif not msg.get("playing") or msg.get("main") != d.get("main"):
                self.roll = 0
            self.data, self.anchor = msg, now
            glyph(self.play, "pause" if msg["playing"] else "play")
            if msg["playing"]:
                self.pause.stop()
                self.has_played = True
                if self.s["visible"] and self.faded:
                    self.faded = False
                    self.show()
            elif self.s["autoFade"] and not self.pause.isActive():
                self.pause.start()
            self.tick()
        elif kind == "coverColor":
            color = QColor(*[int(msg[k]) for k in "rgb"])
            self.cover = (QColor.fromHsv(color.hue(), 90, 255).name(), QColor.fromHsv(color.hue(), 150, 255).name())
            glyph(self.tint, "color", self.colors()[0])
            self.update()
        elif kind == "resetDesktopLyricsPos":
            self.drag = None
            for key in PLACEMENT_KEYS:
                self.settings.remove(key)
            self.settings.sync()
            self.place()
        elif kind.startswith("toggleDesktopLyrics"):
            key = {"":"visible", "Lock":"locked", "Karaoke":"karaoke", "AutoFade":"autoFade"}.get(kind.removeprefix("toggleDesktopLyrics"))
            if key:
                self.set_option(key, not self.s[key])
        elif kind == "setDesktopLyricsNeighbor":
            if msg.get("key") in ("prevScale", "prevOpacity", "nextOpacity"):
                self.set_option(msg["key"], msg.get("value"))
        elif kind.startswith("setDesktopLyrics"):
            for key in (*RANGES, *OPTIONS):
                if key in msg:
                    self.set_option(key, msg[key])
                    break

    def update_bar(self):
        self.bar.setVisible(not self.s["locked"] and (self.hover or self.menu is not None))
        self.update()

    def enterEvent(self, event):
        self.hover = True
        self.update_bar()

    def leaveEvent(self, event):
        self.hover = False
        self.update_bar()
        if not self.data.get("playing"):
            self.pause.start()

    def watch_lock(self):
        self.reveal_lock(QCursor.pos(), time.monotonic())

    def reveal_lock(self, pos, now):
        local = self.mapFromGlobal(pos)
        moved = self.locked_cursor != pos
        self.locked_cursor = pos
        if not self.isVisible() or not self.s["locked"]:
            self.unlock.hide()
            return
        over_button = self.unlock.isVisible() and self.unlock.geometry().adjusted(-3, -3, 3, 3).contains(pos)
        if over_button or (moved and any(r.contains(local) for r in self.lyric_rects)):
            self.unlock_deadline = now + 1.05
            # Only the unlock affordance needs to stay on the hovered screen.
            screen = QApplication.screenAt(pos) or self.screen()
            g = screen.availableGeometry()
            self.unlock.move(max(g.left(), min(g.right() - self.unlock.width() + 1,
                                               self.x() + self.width()//2 - 14)),
                             max(g.top(), min(g.bottom() - self.unlock.height() + 1, self.y()+5)))
            self.unlock.show()
        elif now >= self.unlock_deadline or not self.rect().contains(local):
            self.unlock.hide()

    def mousePressEvent(self, event):
        if event.button() == Qt.LeftButton and not self.s["locked"]:
            self.drag = (event.globalPosition().toPoint(), self.pos())

    def mouseMoveEvent(self, event):
        if self.drag is not None:
            pointer, origin = self.drag
            self.move(origin + (event.globalPosition().toPoint() - pointer))

    def mouseReleaseEvent(self, event):
        if self.drag is not None and event.button() == Qt.LeftButton:
            _, origin = self.drag
            self.drag = None
            if self.pos() != origin:
                self.save_placement()

    def wheelEvent(self, event):
        if self.s["locked"] or event.phase() == Qt.ScrollMomentum:
            return
        delta = event.angleDelta().y() or event.angleDelta().x()
        if event.phase() == Qt.ScrollBegin or self.wheel * delta < 0:
            self.wheel = 0
        self.wheel += delta
        if abs(self.wheel) >= 120:
            self.adjust("lineSpacing" if event.modifiers() & Qt.ShiftModifier else "fontSize", 1 if self.wheel > 0 else -1)
            self.wheel = 0

    def fade(self):
        if self.has_played and self.s["autoFade"] and not self.data.get("playing") and not self.hover and not self.menu:
            self.faded = True
            self.hide()
            self.unlock.hide()

    def clock(self):
        return self.data.get("currentTime", 0) + (time.monotonic() - self.anchor) * self.data.get("rate", 1)

    def progress(self):
        d = self.data
        if not self.s["karaoke"] or d.get("lineEnd", 0) <= d.get("lineStart", 0):
            return 1
        now = self.clock() if d["playing"] else d["currentTime"]
        return max(0, min(1, (now - d["lineStart"]) / (d["lineEnd"] - d["lineStart"])))

    def tick(self):
        if self.isVisible() and self.data.get("playing") and (self.progress() < 1 or time.monotonic() - self.roll < .32):
            if not self.timer.isActive():
                self.timer.start()
        else:
            self.timer.stop()
        self.update()

    def colors(self):
        return self.cover if self.s["color"] == "cover" else COLORS[self.s["color"]]

    def path(self, text, vertical):
        key = (text, vertical)
        if key not in self.paths:
            if len(self.paths) > 12:
                self.paths.clear()
            family = {"serif":"SimSun", "rounded":"Arial Rounded MT Bold", "kaiti":"KaiTi"}.get(self.s["fontFamily"])
            font = QFont(family) if family else QApplication.font()
            font.setPixelSize(self.s["fontSize"])
            font.setWeight({"regular":QFont.Normal, "medium":QFont.DemiBold, "bold":QFont.Bold}[self.s["fontWeight"]])
            path = QPainterPath()
            if vertical:
                for i, ch in enumerate(text):
                    path.addText(0, i * self.s["fontSize"] * 1.22, font, ch)
            else:
                path.addText(0, 0, font, text)
            self.paths[key] = (path, path.boundingRect())
        return self.paths[key]

    def paintEvent(self, event):
        s, d = self.s, self.data
        p = QPainter(self)
        p.setRenderHint(QPainter.Antialiasing)
        p.setPen(Qt.NoPen)
        # Alpha 1 gives Windows a drag target over transparent space when unlocked.
        p.setBrush(QColor(22, 25, 34, 75 if self.bar.isVisible() else 1))
        p.drawRoundedRect(self.rect(), 15, 15)
        area = QRectF(self.rect()).adjusted(16, 43, -16, -7)
        p.setClipRect(area)
        vertical = s["layout"].startswith("v_")
        outline = s["fontSize"] * {"soft":.035, "medium":.06, "strong":.09}[s["strokeLevel"]]
        cadence = s["fontSize"] * 1.4 + 4
        mid = area.center().x() if vertical else area.center().y()

        def row(text, scale=1):
            path, rect = self.path(text or "", vertical)
            fit = area.height() / max(1, rect.height()) if vertical else area.width() / max(1, rect.width())
            k = min(fit, scale)
            extent = rect.width() if vertical else rect.height()
            return path, rect, k, (extent + outline) * k / 2

        def gap(a, b):
            return max(a[3] + b[3] + 2, cadence * (a[2] + b[2]) / 2 + s["lineSpacing"])

        self.lyric_rects.clear()

        def draw(r, center, alpha, role):
            path, rect, k, _ = r
            p.save()
            p.setOpacity(s["opacity"] * alpha / 100)
            if vertical:
                p.translate(center - k * rect.center().x(), area.center().y() - k * rect.center().y())
            else:
                x = {"left":area.left() - k * rect.left(), "right":area.right() - k * rect.right(),
                     "center":area.center().x() - k * rect.center().x()}[s["alignment"]]
                p.translate(x, center - k * rect.center().y())
            p.scale(k, k)
            if alpha > .005 and not path.isEmpty():
                self.lyric_rects.append(p.transform().mapRect(rect).adjusted(-4, -4, 4, 4))
            p.strokePath(path, QPen(QColor(0, 0, 0, 215), outline, Qt.SolidLine, Qt.RoundCap, Qt.RoundJoin))
            p.fillPath(path, QColor("#fbfbff"))
            if role <= 0:
                progress = self.progress() if role == 0 else 1
                grad = QLinearGradient(rect.topLeft(), rect.bottomLeft() if vertical else rect.topRight())
                c, c2 = self.colors()
                grad.setColorAt(0, QColor(c))
                grad.setColorAt(1, QColor(c2))
                clip = QRectF(rect)
                if vertical:
                    clip.setHeight(clip.height() * progress)
                else:
                    clip.setWidth(clip.width() * progress)
                p.setClipRect(clip, Qt.IntersectClip)
                p.fillPath(path, grad)
            p.restore()

        main = row(d["main"])
        a, b = s["prevScale"] / 100, s["subScale"] / 100
        op, on = s["prevOpacity"] / 100, s["nextOpacity"] / 100
        if s["layout"] == "h_triple":
            u = min(1, (time.monotonic() - self.roll) / .32)
            u = u*u*(3 - 2*u)
            before = row(d.get("previous"), 1 - (1-a)*u)
            current = row(d["main"], b+(1-b)*u)
            following = row(d.get("next"), b)
            above, below = mid - gap(before, current)*u, mid + gap(before, current)*(1-u)
            if u < 1:
                out = row(self.old_line, a)
                draw(out, above-gap(out,before), (1-u)*op, -1)
            draw(before, above, 1-(1-op)*u, -1)
            draw(current, below, on+(1-on)*u, 0)
            draw(following, below+gap(current,following), on*u, 1)
        elif s["layout"].endswith("double") and d.get("sub"):
            sub = row(d["sub"], b)
            distance = gap(main, sub) * (-1 if vertical else 1)
            draw(main, mid - distance/2, 1, 0)
            draw(sub, mid + distance/2, on, 1)
        else:
            draw(main, mid, 1, 0)
        p.end()


def run(pipe):
    app = QApplication([])
    app.setQuitOnLastWindowClosed(False)
    panel = Lyrics(lambda action, state=None: pipe.send((action, state or {})), QSettings("Attune", "DesktopLyrics"))

    def listen():
        try:
            while True:
                msg = pipe.recv()
                if msg is None:
                    break
                panel.received.emit(msg)
        except (OSError, EOFError):
            pass
        finally:
            panel.received.emit(None)

    threading.Thread(target=listen, daemon=True).start()
    app.exec()


def smoke_test(root):
    """Exercise actual Qt paint, IPC messages and lock flags with a disposable profile."""
    app = QApplication.instance() or QApplication([])
    settings = QSettings(str(root / "lyrics.ini"), QSettings.IniFormat)
    settings.clear()
    events = []
    p = Lyrics(lambda *msg: events.append(msg), settings)
    p.receive(dict(type="initDesktopLyrics"))
    p.receive(dict(type="lyric", main="Attune", previous="A", next="C", sub="B",
                   currentTime=2, lineStart=0, lineEnd=4, playing=False))
    p.receive(dict(type="setDesktopLyricsNeighbor", key="prevScale", value=75))
    p.receive(dict(type="setDesktopLyricsNeighbor", key="prevOpacity", value=40))
    p.receive(dict(type="setDesktopLyricsNeighbor", key="nextOpacity", value=93))
    p.receive(dict(type="setDesktopLyricsSubScale", subScale=87))
    for gap in (0, 64, -16):
        p.receive(dict(type="setDesktopLyricsLineSpacing", lineSpacing=gap))
        for mode in MODES:
            p.receive(dict(type="setDesktopLyricsLayout", layout=mode))
            app.processEvents()
            image = p.grab().toImage()
            assert not image.isNull() and events[-1][1]["lineSpacing"] == gap
            assert p.bar.width() <= p.width()
    p.receive(dict(type="toggleDesktopLyricsLock"))
    assert p.windowFlags() & Qt.WindowTransparentForInput
    app.processEvents()
    p.grab()
    p.reveal_lock(p.mapToGlobal(QPoint(2, 2)), 0)
    assert not p.unlock.isVisible()
    point = p.mapToGlobal(p.lyric_rects[0].center().toPoint())
    p.reveal_lock(point, 1)
    assert p.unlock.isVisible()
    p.reveal_lock(point, 2.3)
    assert not p.unlock.isVisible()
    p.receive(dict(type="toggleDesktopLyricsLock"))
    assert not (p.windowFlags() & Qt.WindowTransparentForInput)
    p.receive(dict(type="toggleDesktopLyrics"))
    p.close()
    q = Lyrics(lambda *msg: None, settings)
    assert (not q.isVisible() and q.s["prevScale"] == 75 and q.s["prevOpacity"] == 40
            and q.s["nextOpacity"] == 93 and q.s["subScale"] == 87 and q.s["lineSpacing"] == -16)
    q.close()
    settings.sync()
