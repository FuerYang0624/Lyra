<div align="center">
  <img src="desktop/macos/icons/attune_moon_ru.png" width="76" height="76" alt="知音图标">
  <h1>Attune · 知音</h1>
  <p>一款可以播放本地音乐、导入多个平台歌单的免费播放器。没有广告，不用注册。</p>
  <p><a href="https://github.com/FuerYang0624/Attune/releases/latest">最新正式版</a> · <a href="docs/GUIDE.md">使用手册</a> · <a href="mobile/MOBILE_GUIDE.md">手机端</a> · <a href="https://github.com/FuerYang0624/Attune/issues">反馈问题</a> · <a href="README_EN.md">English</a></p>
</div>

## 安装与升级

| 设备 | 下载 4.0.0 | GitHub 慢时 | 安装 |
| --- | --- | --- | --- |
| Mac · Apple 芯片，macOS 15 起 | [DMG](https://github.com/FuerYang0624/Attune/releases/download/v4.0.0/Attune-macOS-arm64.dmg) | [备用下载](https://gh-proxy.com/https://github.com/FuerYang0624/Attune/releases/download/v4.0.0/Attune-macOS-arm64.dmg) | 打开后把 Attune 拖进「应用程序」 |
| Windows 10 / 11 · x64 | [EXE](https://github.com/FuerYang0624/Attune/releases/download/v4.0.0/Attune-Windows-x64.exe) | [备用下载](https://gh-proxy.com/https://github.com/FuerYang0624/Attune/releases/download/v4.0.0/Attune-Windows-x64.exe) | 双击运行，手动安装只需 EXE |
| Android | [APK](https://github.com/FuerYang0624/Attune/releases/download/v4.0.0/Attune-Android.apk) | [备用下载](https://gh-proxy.com/https://github.com/FuerYang0624/Attune/releases/download/v4.0.0/Attune-Android.apk) | 在手机上打开，可覆盖安装旧正式版 |
| Linux · x86_64 | [tar.gz](https://github.com/FuerYang0624/Attune/releases/download/v4.0.0/Attune-Linux-x86_64.tar.gz) | [备用下载](https://gh-proxy.com/https://github.com/FuerYang0624/Attune/releases/download/v4.0.0/Attune-Linux-x86_64.tar.gz) | 解压后运行 `./Attune/Attune` |

备用下载由第三方 gh-proxy.com 转发。安装前请与 [GitHub 正式版](https://github.com/FuerYang0624/Attune/releases/tag/v4.0.0) 上同名文件的 SHA-256 核对。iPhone 和 iPad 可用 [Safari 连接电脑端](mobile/MOBILE_GUIDE.md)。

<details>
<summary><strong>Mac 第一次打开提示“无法验证开发者”怎么办？</strong></summary>

这个版本尚未经过 Apple 公证。确认下载来源后，在终端运行以下两行，尝试打开知音并进入「隐私与安全性」。

```bash
open "/Applications/Attune.app"
open "x-apple.systempreferences:com.apple.preference.security"
```

在「安全性」下找到 Attune，点「仍要打开」。如果系统提示含有恶意软件，或者文件校验不一致，请停止安装。[Apple 说明](https://support.apple.com/zh-cn/102445)

</details>

## 为什么叫知音

「知音」取自伯牙和钟子期的故事。伯牙弹琴时，先想到高山，又想到流水。没等他开口，钟子期就从琴声里听出来了。

图标里，音符的上半截画成了山，下面两笔是水，右上角是月亮。画的时候想到苏轼[《前赤壁赋》](https://zh.wikisource.org/zh-hans/前赤壁賦)里的这几句。

> 惟江上之清风，与山间之明月，耳得之而为声，目遇之而成色。

## 平时怎么用

我的音乐有一部分放在硬盘里，歌单又分在几个平台。做这个播放器，最初就是想在电脑上打开一个软件，能把这些歌放在一起听。

- **整理歌单**　选一个本地或 NAS 音乐目录。手里的公开歌单，复制链接就能批量导入。导入的是曲目列表，能否播放取决于来源和账号权限。
- **找歌和选版本**　一次搜索可以看多个平台的结果。对照专辑、歌手和时长选录音室版或现场版，播放时能看实际拿到的音频规格。
- **看歌词、写评论**　桌面歌词能拖到屏幕边缘，重开后还在原位。随笔可以记到某一秒，自己写的和赞过的都在「我的评论」里。
- **手机接着听**　电脑和手机连同一个 Wi-Fi，扫码同步歌单、收藏和播放记录。手机播放页左滑看歌词，再滑看评论，右滑逐页返回。

[4.0 更新内容](docs/RELEASE.md) · [常见问题](docs/GUIDE.md#常见问题) · [从源码运行](docs/GUIDE.md#从源码运行)

## 使用与权利声明

知音是独立播放器，不提供在线曲库。音乐、歌词、封面和评论等权利归各自权利人。请只使用有权访问的内容，遵守来源平台的条款，勿绕过付费或地区限制。

项目代码采用 [MIT 许可](LICENSE)。检索组件 [musicdl](attune/web/vendor/musicdl.LICENSE.txt) 另有非商业许可。详见[使用范围、隐私和侵权反馈](docs/NOTICE.md)及[第三方声明](THIRD_PARTY_NOTICES.md)。
