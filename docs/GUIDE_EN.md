# Attune user guide

[Project home](../README_EN.md) · [Release notes](RELEASE.md) · [中文](GUIDE.md)

This guide covers **Attune 3.6.15**. See the [project home](../README_EN.md) for installation and the [mobile guide](../mobile/MOBILE_GUIDE.md) for Android instructions in Chinese.

## Start with your music

1. Open Downloads → Storage (已下载 → 存储位置) on your computer and select a music folder. Mount any NAS share in your operating system first.
2. Choose **仅切换目录** to use the target folder without moving files. Click **应用并执行** to apply. To bring your existing library along, select Copy to keep the originals or Move to free space after verification. Both options include accompanying `.lrc` lyrics.
3. Play a track and press <kbd>L</kbd> for the lyrics sidebar. Hover over the panel to adjust font size and timing. Press <kbd>F</kbd> to toggle full-screen playback. In the desktop client, the **词** button opens a separate floating lyrics window.

| Desktop key | Action | Phone gesture | Action |
| --- | --- | --- | --- |
| <kbd>/</kbd> | Focus search | Swipe right | Return from comments to lyrics, then to the player |
| <kbd>Space</kbd> | Play or pause | Swipe left | Open lyrics, then comments |
| <kbd>H</kbd> | Toggle favorite | Swipe up | Next track |
| <kbd>?</kbd> | Show shortcuts | Swipe down | Previous track |

Use the tabs at the bottom of the Android app to move between Discover (发现), Player (播放) and My Library (我的). Discover opens with recommendations. Tap the tabs to switch between Recommendations, Songs and Playlists. Horizontal gestures in Discover scroll filters without changing tabs. Switch between songs (歌曲) and playlists (歌单) while searching. Swipe right from comments to return to lyrics, then to the player. A further swipe stays there. Tap Discover in the bottom bar to explore. Settings are in My Library.

In Discover or My Library, tap the song title at the bottom to return to the player. The player has Previous, Play/Pause and Next controls. Swipe with one finger on the cover or an empty area, away from buttons and the seek bar. Tap the subtitles icon and grant overlay permission to display lyrics above other apps. The car layout is available under My Library → Settings → Playback and downloads (我的 → 设置 → 播放与下载).

On Android, run 我的 → 设置 → 网络与自检 → 播放自检 to test the local decoder and playback clock with a silent sample. Tap floating lyrics to edit spacing, color and sync. Locking passes taps through to the app below. Use the small lock at the edge to unlock.

## Finding settings

Click the sliders at the bottom left of the desktop window to open Preferences (偏好设置). The shortcut is <kbd>⌘</kbd> + <kbd>,</kbd> on macOS or <kbd>Ctrl</kbd> + <kbd>,</kbd> on Windows and Linux. In the macOS, Windows and Linux clients you can resize Preferences or drag its title bar to another display. Changes appear in the main window. Browsers and unsupported hosts use the floating panel. Click 看效果 to hide it and 继续调整 to return.

| Desktop tab | What you can change |
| --- | --- |
| 主题与界面 | Solid palettes, glass, app icon and typeface |
| 壁纸与图库 | Local pictures, wallpaper gallery, blur and shading |
| 背景与前景 | Separate scenes and weather for the main interface and the player |
| 桌面歌词 | Floating lyrics, text layout and position lock in supported desktop clients |
| 播放与曲库 | Automatic playback, streaming quality and downloads |
| 设备与云同步 | Handoff, backups and cloud sync |
| 音源与账号 | Music service credentials and cookies |
| 快捷键与更新 | Shortcuts, version information and update checks |

### Resume playback and find the playing track

Installed clients resume the previous track by default. First launch uses recommendations. Clearing the queue keeps playback stopped until you choose another song. To disable automatic playback, use 偏好设置 → 播放 on desktop or 我的 → 设置 → 播放与下载 on mobile. Web sessions start silently by default.

The locate button prioritizes the original playlist and falls back to the queue when the source is ambiguous. Temporary imports restore a window of up to 60 tracks.

Use **换词** in the sidebar or full-screen player to pick a lyric version. Matching is automatic by default. Press <kbd>Shift</kbd> + <kbd>L</kbd> to cycle through available versions. Hold <kbd>Shift</kbd> and click the line you hear as it starts to align the timing. Double-click to seek to that line. The app remembers your choice for each recording and keeps a separate offset for each version. Choose **自动匹配** to resume automatic selection or **重置** to reset the current offset.

On macOS, Windows and Linux, unlock the floating lyrics to drag them into a corner, onto another display or partly offscreen. Attune remembers where you release them and restores that position at launch. To bring them back into view, choose 偏好设置 → 桌面歌词 → 重置位置. Some Linux desktop environments restrict window positioning.

Choose 偏好设置 → 桌面歌词 → 行数与排布 → 三行上移 to emphasize the current line between its neighbors. Hover over the floating lyrics to change alignment and line count. Scroll to adjust type size, or hold Shift while scrolling to change line spacing. Spacing ranges from −16 to 64 pt, with a minimum based on the visible shapes of the letters. Open the sliders to adjust the previous and next lines independently for size and opacity. On Android, select 三行 to show all three lines.

Scroll over the volume slider or seek bar to change volume by 3% or skip five seconds. On macOS the quality menu shows the default output connection and its nominal sample rate separately from the file format.

### Checking for updates

Choose 偏好设置 → 快捷键与更新 → 检查更新 on desktop or 我的 → 设置 → 更新与关于 → 检查更新 on Android. Automatic checks run at startup, periodically, and when you reconnect or return to the app. You can turn off desktop checks with 自动检查 under 关于.

In the update prompt, × dismisses the reminder for now. 跳过此版本 skips just this release. A manual check can still bring it back. If a check fails, retry later or visit [Releases](https://github.com/FuerYang0624/Attune/releases/latest).

- Save your work before confirming an automatic update on macOS or Windows. The app restarts to finish installation.
- On Linux, the updater extracts a fresh copy under `~/Downloads`. Quit the old app and run `Attune` from the new folder.
- On Android, confirm the APK in the system installer. If you use the browser to access a desktop library, update the computer running Attune.

## Appearance and effects

### Solid colors or glass

Choose 偏好设置 → 主题与界面 → 简约 on desktop. The **16 solid palettes** form eight light and dark pairs. Each pair shares a small symbol. Use the light/dark button at the bottom left of the desktop app to switch within a pair.

| Light | Dark | Light | Dark |
| --- | --- | --- | --- |
| 简约白 | 简约黑 | 藕粉 | 绛夜 |
| 暖纸 | 檀棕 | 藤雾 | 堇紫 |
| 青瓷 | 松绿 | 杏黄 | 琥珀 |
| 雾蓝 | 暮靛 | 海盐 | 深湾 |

On desktop, solid mode hides wallpaper and pauses effects in the main interface. To keep the library plain and add motion just to the player, enable 简约模式下也显示播放页特效 in the player effects panel. Select 玻璃 to restore your previous wallpaper and interface effects.

Glass mode offers **20 desktop themes** including Follow System, plus **6 glass presets** with adjustable opacity, blur and highlights. On mobile, choose one of six light and dark pairs under 我的 → 设置 → 外观. Tap 待播清单 to open the queue.

### Separate effects for the app and player

![Switch between app and player effects in the separate settings window. The preview uses offline sample data.](attune-effects.png)

| View | Desktop | Phone |
| --- | --- | --- |
| Main interface | 偏好设置 → 背景与前景 → 全局界面 for search, playlists and charts | Solid themes |
| Player | 偏好设置 → 背景与前景 → 播放页 or the sparkle in the full-screen player | Switch between vinyl and cover art at the top left |

Each desktop view remembers its own scene, weather and intensity settings. Choosing 播放页 in desktop settings previews the player effects. Close settings to restore the main view, then click the cover in the bottom bar or press <kbd>F</kbd> to enter the full-screen player.

Combine **29 background scenes** with **6 foreground weather effects**. For example, select 无场景 and 窗前细雨 to see rain over your wallpaper while browsing. In the player, try 雪岭极光 with 流星过境 for shooting stars over a frozen lake. Other scenes include 千灯入夜, 蝶梦花溪, 云帆济海, 沙海驼铃 and 星穹列车. Choose 无前景 to see the scene alone.

The standalone mobile app skips scenes and weather. The record stops spinning when playback pauses, lyrics open or the app goes into the background.

### Wallpapers and icons

On desktop, open 偏好设置 → 壁纸与图库 → 打开图库 or select 本地图片 for a file on your computer. Switch to 玻璃 to see the wallpaper if you are using solid colors.

The gallery includes [18 offline photos](../attune/web/photos/catalog.json) and an [index of 78 online images](../attune/web/photos/online.json). Search in Chinese or English. Choose Wallhaven, Bing daily wallpapers, Core Builds or KDE Plasma, or switch to the separate open collection. Scroll near the end to load more or use the button. Filter by source, orientation or 4K+, save favorites and preview or download JPEG and PNG originals. Online favorites store metadata and need a connection to open the full image.

- **设为应用壁纸** changes the app background. The native macOS and Windows apps also offer **设为电脑桌面**, which asks for confirmation before changing your system wallpaper.
- **Online search** sends your query to the selected providers, which can include Wallhaven, Wikimedia Commons and Openverse. Some Chinese names are looked up on Wikidata to find the English name. Originals must measure at least 1920 × 1080 in either orientation, up to 40 megapixels and 12 MiB. The 4K+ filter requires at least 3840 × 2160.
- **Image rights** remain with their respective owners. The open collection includes images marked public domain, CC0, CC BY or CC BY-SA. Check the source record for permission before downloading, setting a personal wallpaper or sharing an image.

The name 知音 comes from the story of Boya, whose friend Ziqi heard mountains and flowing water in his music. The [江上明月 icon collection](../design/icons/README.md) includes the default 雨过天青 design and 19 alternatives. Change icons under 偏好设置 → 主题与界面 → 应用图标. The Mac app updates the Dock icon. In the Android app, 我的 → 设置 → 外观与图标 → 应用图标 updates the launcher icon too. Some launchers refresh after a short delay. In the browser the setting applies only inside the app.

## Search, discovery and handoff

Open Search on desktop. Hover over the quote card (此刻一言) and click the image icon (换画面) at the lower right to choose one of four illustrations, a wallpaper or a visual effect. Select 静景 for a still image or 动景 for motion. These choices apply only to the card and leave the app wallpaper and player effects unchanged. On desktop, drag the left edge of the lyrics or comments panel to resize it.

### Liked comments

Tap the heart beside a comment to save it. Tap again to remove it. Open 我的评论 from the desktop sidebar or 我的 → 评论 on your phone. Switch between your notes (我写的) and saved comments (赞过的). Choose 取消点赞 to remove an individual like. Likes stay on this device and are never sent to the original platform.

Each entry shows the song title, original text, author, time you liked it and original posting time when available. If you were playing the same song when you liked the comment, you can listen again from that position. For older likes stored as IDs alone, Attune can recover the text only when it encounters the same comment again. Missing timestamps stay unknown.

### Music Time Machine

音乐时光机 covers the [Hit FM annual singles survey](https://www.hitoradio.com/newweb/chart_2.php?ch_year=2004) from 1998 through 2025. Each chart year has 100 entries, for 2,800 listings in total. The catalog stores track metadata and looks for an available audio source when you press Play. New editions appear after Attune checks the chart year and all 100 ranks. Previously loaded lists remain available offline. Check for a new chart or retry at the bottom of 年榜 100.

1. Scroll over the ruler to change years or over the album covers to browse songs. 换一批 advances the cover strip while preserving playback order.
2. Open 年榜 100 to choose a chart year and search by title, artist or rank. Tap a song to start there, or use 播放全年 to play the year from the beginning.
3. Choose 原榜 for the listener vote, 综合 to space out repeated artists, or 我的偏好 to prioritize local favorites and recently played artists. The numbers always show the original chart ranks.

### Search and handoff

- The discovery view refreshes genre selections and listener comments every half hour while visible. Browsing leaves your queue intact.
- Switch between songs (歌曲) and playlists (歌单) without retyping your query. Scroll near the end to load the next page. Use the plus button to import multiple public playlist links and retry individual failures. Merged song results favor NetEase Cloud Music and QQ Music. On desktop, click the quality label on the left or the provider icon on the right. Playlist results open in 歌单馆, where you can filter by platform or category, select featured playlists, or import a public link.
- Choose balanced, familiar or exploratory recommendations under 为你推荐. Use 随身听 to fit whole tracks into 15, 30 or 45 minutes.
- Open 热榜 Top 100. The combined chart (综合) uses weighted ranks. 同榜平台 counts distinct services where a track appears. A wide window also shows album details and per-service ranks. Choose a service to see its own ranking alongside 综合排名, the overall position. A dash indicates an unavailable rank. Filter for unheard tracks (只看未听) or songs on multiple charts (多榜共识), or try 25-second previews (高潮速听 25s). Availability and quality depend on the provider and your access rights.
- Write a listening note in the comments panel. **摘词** inserts the current line. **我的评论** keeps your notes and playback timestamps separate from public comments.
- For playback handoff, open 偏好设置 → 同步 on desktop and join the same trusted Wi-Fi network on your phone. Scan the code under 我的 → 同步电脑 or enter the displayed address. You can merge favorites, playlists, history and notes. The desktop app also supports optional sync through WebDAV, a secret GitHub Gist or Supabase.

> Desktop builds allow local network access by default. The QR code contains the connection address. Use a trusted network and keep the port off the public internet. For local-only access, set the environment variable `ATTUNE_LOCAL_ONLY=1` on macOS or `HOST=127.0.0.1` on Windows and Linux before launch. Running from source defaults to local-only access.

## Troubleshooting

**Missing recommendations after installation?**

Try 重试 on the player. On Android, 我的 → 设置 → 网络与自检 uses a fixed public search to check each service individually. If every service fails, check the app’s network permissions. 播放自检 tests local decoding separately. Offline lists may come from the last successful refresh.

**Why does Hi-Res sound similar to 极高?**

1. Click the quality label on the left of the desktop player bar, or tap the label on the phone player. Compare the active file with your online preference (优先). Changing the preference leaves local files intact. 音源探测 describes a preliminary check. 播放流 describes the delivered stream and takes precedence if they differ. 当前低于所选档位 means this stream falls below your selected tier.
2. Check the format, bit depth and sample rate. A verified lossless stream qualifies for Hi-Res at **24 bits and 48 kHz** or higher. 待确认 indicates missing evidence. 约 marks an estimate. Desktop details also identify provider claims (来源标注) and transcoding (转码). When a quality switch returns the same URL or FLAC audio identifier, or no version matches, the player explains why it kept the original stream. To try another source, click the service name on the right of the desktop player bar.
3. Compare the same recording at matched loudness. On desktop, select 恢复原速 · 关闭音效与频谱联动 to return to normal speed and disable EQ, clarity processing and the live spectrum. If prompted, change tracks or sources to return to system playback. The Mac app shows the output connection and sample rate separately. Use 打开音频 MIDI 设置 to check the device settings. Bluetooth may compress audio again, so try wired headphones or a compatible USB device for comparison.

4. Select 只在当前版本内切换 to keep the same service and track ID. 本曲切换记录 shows the requested tiers, formats and outcomes until the next track or manual source change. It cannot guarantee the same master. Matching URLs or header prefixes are inconclusive. FLAC identifiers use the audio checksum declared in STREAMINFO.
5. For verified lossless audio, the Mac app can offer 匹配音源 on compatible built-in, USB and HDMI outputs. Use normal speed and leave the app mixer first. Confirming changes the system output rate for other apps as well. It stays in effect after quitting. Restore it manually in Audio MIDI Setup. Matching rates alone cannot guarantee bit-perfect output.

On desktop, HLS playback carries decoded samples in FLAC to avoid another lossy encode. This cannot recover information lost at the source. Downloads may still require conversion.

Hi-Res describes file specifications. The master, output device and listening environment also influence what you hear.

**Windows reports `No module named 'attune.server'`.**

Check the package version. If an older ZIP contains an `_internal` folder, extract the entire archive and keep that folder next to the EXE. If the error persists, the build may lack a required module. Installing Python separately cannot repair a frozen package. Download the standalone EXE from the [latest stable release](https://github.com/FuerYang0624/Attune/releases/latest).

**Windows opened a browser or skipped the shortcut.**

If the embedded window fails, Attune tries the default browser. Keep the message box open. Clicking OK stops the local server. Check whether WebView2 is available. The downloaded EXE can still run if the installation directory is read-only. See `%USERPROFILE%\.attune\desktop-startup.log` for launch and shortcut errors.

**macOS cannot open the app or verify its developer.**

The current build uses an ad hoc signature and has no Apple notarization. Check your chip architecture and download source, then review any message about Attune in System Settings → Privacy & Security. If the system reports a damaged file, download it again from the release page. For startup issues, see `~/.attune/attune_native.log`.

**The library looks empty.**

Check the selected folder under 已下载 → 存储位置 and make sure external drives and NAS shares are mounted. A missing external volume on macOS can temporarily switch the library back to its default directory. Desktop data defaults to `.attune` in your home folder, with music under `downloads`. Include any custom music folder in backups.

**The phone cannot find the computer.**

Check that Attune is running and both devices are on the same network. Try the full address and port displayed on the sync page. When running from source, add `--lan`. Guest networks may isolate devices.

For further help, [open an issue](https://github.com/FuerYang0624/Attune/issues) with your OS, app version, steps to reproduce and a short log excerpt. Remove account details, private paths, addresses, cookies and tokens first.

## Run from source

Use Python 3.10 or later. Desktop builds use Python 3.12. Download and extract the [source](https://github.com/FuerYang0624/Attune), then run the following commands in the folder containing `run.py`.

**macOS or Linux**

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python run.py
```

**Windows PowerShell**

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe run.py
```

Open [http://127.0.0.1:5050](http://127.0.0.1:5050) in your browser. If the port is in use, append `--port 5080` to the launch command. Press <kbd>Ctrl</kbd> + <kbd>C</kbd> to stop the server.

Desktop combines a [Python server](../attune/server.py) with a [web interface](../attune/web/). The [standalone mobile app](../mobile/) uses Capacitor. After editing shared player components, run `python3 scripts/sync_gallery.py` to update the mobile assets. The [build workflow](../.github/workflows/release.yml) documents packaging for each platform.

With Chrome and `playwright-core` installed, run `node scripts/check_effects.cjs` to test both layers, previews, preference migration and the off state without a network connection.

For offline checks of the timeline, lyrics after source changes and gallery pagination, run `node scripts/check_timeline.cjs`, `node scripts/check_lyrics.cjs` and `node scripts/check_gallery_ui.cjs`.
