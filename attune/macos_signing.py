"""Attune macOS build and updater policy. No private keys in the app or repository."""
import ctypes
import hashlib
import os
from pathlib import Path
import plistlib
import re
import subprocess
import sys
import tempfile

import requests

APP_ID = 'io.github.fueryang0624.attune'
BACKEND = Path('Contents/Resources/backend/attune-backend')
HOST = Path('Contents/MacOS/Attune')
PIN = Path.home() / 'Library/Application Support/Attune/Signing/local.sha1'
KEYCHAIN = Path.home() / 'Library/Keychains/login.keychain-db'
DMG = 'Attune-macOS-arm64.dmg'
REPO = 'FuerYang0624/Attune'


class DigestUnavailable(ValueError):
    """No digest was supplied. A conflicting release is a separate hard error."""


def release_digest(version, filename=DMG):
    """Never take a signing decision from a mirror, the UI or a manifest."""
    if not re.fullmatch(r'[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}', version):
        raise ValueError('更新版本号无效')
    if filename not in (DMG, 'Attune-Windows-x64.zip', 'Attune-Linux-x86_64.tar.gz'):
        raise ValueError('无效的更新包名称')
    tag = f'v{version}'
    response = requests.get(f'https://api.github.com/repos/{REPO}/releases/tags/{tag}',
                            headers={'Accept': 'application/vnd.github+json'},
                            allow_redirects=False, timeout=(3, 5))
    if response.status_code != 200:
        raise DigestUnavailable('无法从 GitHub 核对更新包，请稍后重试')
    data = response.json()
    if data.get('tag_name') != tag or data.get('draft') or data.get('prerelease'):
        raise ValueError('未找到对应的正式版本')
    assets = [a for a in data.get('assets', []) if a.get('name') == filename]
    url = f'https://github.com/{REPO}/releases/download/{tag}/{filename}'
    if (len(assets) != 1 or assets[0].get('state') != 'uploaded'
            or assets[0].get('browser_download_url') != url):
        raise ValueError('GitHub 发布文件与更新版本不符')
    digest = assets[0].get('digest') or ''
    if not digest:
        raise DigestUnavailable('GitHub 未提供有效的文件摘要')
    if not re.fullmatch(r'sha256:[0-9a-f]{64}', digest):
        raise ValueError('GitHub 未提供有效的文件摘要')
    return digest[7:]


def verify_download(path, digest):
    actual = hashlib.sha256()
    with open(path, 'rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            actual.update(block)
    if actual.hexdigest() != digest:
        raise ValueError('安装包与 GitHub 官方发布不符，已取消安装')


def local_identity():
    # SHA-1 here is the certificate selector used by codesign, not a download hash.
    if PIN.is_symlink():
        raise ValueError('本机签名配置无效')
    if not PIN.exists():
        return None
    pin = PIN.read_text(encoding='ascii').strip()
    if not re.fullmatch('[0-9A-F]{40}', pin) or not KEYCHAIN.is_file():
        raise ValueError('请检查 Attune 签名配置和登录钥匙串')
    return pin


def _codesign(*args):
    result = subprocess.run(['/usr/bin/codesign', *map(str, args)], capture_output=True,
                            text=True, timeout=120)
    if result.returncode:
        raise ValueError('签名或身份校验失败，已停止安装。' + result.stderr.strip()[-200:])
    return result.stderr + result.stdout


def _parts(app):
    return ((app / BACKEND, APP_ID + '.backend'), (app, APP_ID))


def check_layout(app, version=None):
    if app.is_symlink() or not app.is_dir():
        raise ValueError('无效的 Attune.app')
    for path in [BACKEND, HOST, Path('Contents/Info.plist')]:
        full = app / path
        if not full.is_file() or full.resolve() != app.resolve() / path:
            raise ValueError('Attune 程序路径无效')
    info = plistlib.loads((app / 'Contents/Info.plist').read_bytes())
    if (info.get('CFBundleIdentifier') != APP_ID or info.get('CFBundleExecutable') != 'Attune'
            or (version and info.get('CFBundleShortVersionString') != version)):
        raise ValueError('应用标识或版本号不符合预期')


def verify(app, pin=None):
    for binary, identifier in _parts(app):
        options = ['--verify', '--deep', '--strict']
        if pin:
            options += ['-R', f'=identifier "{identifier}" and certificate leaf = H"{pin}"']
        _codesign(*options, binary)


def sign(app, pin):
    """Sign the two independently running processes, inside out, with fixed IDs."""
    check_layout(app)
    options = ['--keychain', KEYCHAIN] if pin else []
    for binary, identifier in _parts(app):
        _codesign('--force', '--sign', pin or '-', '--timestamp=none', *options,
                  '--identifier', identifier, binary)
    verify(app, pin)


def requirement(binary):
    output = _codesign('--display', '-r-', binary)
    if re.search(r'^# designated => cdhash ', output, re.M):
        return None  # Legacy ad hoc, tied to this build.
    match = re.search(r'^designated => (.+)$', output, re.M)
    if not match:
        raise ValueError('无法确认原应用签名身份')
    return match[1]


def check_continuity(old, new):
    """Never replace a signed installation with an unrelated or ad hoc build."""
    check_layout(old)
    verify(old)
    for (source, _), (destination, _) in zip(_parts(old), _parts(new)):
        previous = requirement(source)
        if previous:
            _codesign('--verify', '--strict', '-R', '=' + previous, destination)
            following = requirement(destination)
            if not following:
                raise ValueError('拒绝覆盖已签名的应用')
            _codesign('--verify', '--strict', '-R', '=' + following, source)


def prepare_update(stage, target, version):
    """Only called for an official, digest-verified, read-only mounted release."""
    check_layout(stage, version)
    verify(stage)
    pin = local_identity()
    if pin:
        # Only this Mac's existing opt-in installation may use its key.
        check_layout(target)
        verify(target, pin)
        if requirement(stage) is None:
            if any(link.is_symlink() and not link.resolve().is_relative_to(stage.resolve())
                   for link in stage.rglob('*')):
                raise ValueError('更新包包含外部链接')
            sign(stage, pin)
        else:
            verify(stage, pin)
    if target.exists():
        check_continuity(target, stage)


def replace_app(stage, target):
    """Swap on the same filesystem. The caller owns the private staging directory."""
    if target.is_symlink() or stage.is_symlink():
        raise ValueError('应用不能是符号链接')
    if not target.exists():
        os.rename(stage, target)
        return
    swap = ctypes.CDLL(None, use_errno=True).renamex_np
    swap.argtypes = [ctypes.c_char_p, ctypes.c_char_p, ctypes.c_uint]
    if swap(os.fsencode(stage), os.fsencode(target), 2):  # RENAME_SWAP
        err = ctypes.get_errno()
        raise OSError(err, os.strerror(err))


def build(app, target=None):
    pin = None if os.environ.get('CI') else local_identity()
    sign(app, pin)
    print('Attune signature:', 'persistent local keychain identity' if pin else 'ad hoc')
    if target:
        target.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=target.parent, prefix='.attune-build-') as tmp:
            stage = Path(tmp) / 'Attune.app'
            subprocess.run(['/usr/bin/ditto', app, stage], check=True)
            verify(stage, pin)
            if target.exists():
                check_continuity(target, stage)
            replace_app(stage, target)


if __name__ == '__main__':
    build(*map(Path, sys.argv[1:]))
