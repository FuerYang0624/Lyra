"""Offline updater tests. No installers or network connections."""
import hashlib
import os
from pathlib import Path
import sys
import tempfile
from threading import Barrier
from types import SimpleNamespace
from unittest.mock import patch

import requests

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
VERSION = '87.0.1'
PACKAGE = b'PK' + b'0' * 90000
DIGEST = hashlib.sha256(PACKAGE).hexdigest()


def offline(event, _):
    if event in ('socket.connect', 'socket.getaddrinfo', 'socket.sendto'):
        raise AssertionError('Unexpected network access')


def reply(body=PACKAGE, status=200, **headers):
    response = requests.Response()
    response.status_code = status
    response.headers.update(headers)
    response._content = body
    response._content_consumed = True
    return response


def check(folder):
    from attune import server
    dest = Path(folder) / 'archive'
    for platform, filename in [('win32', 'Attune-Windows-x64.zip'), ('linux', 'Attune-Linux-x86_64.tar.gz'),
                               ('darwin', 'Attune-macOS-arm64.dmg')]:
        direct = f'https://github.com/FuerYang0624/Attune/releases/download/v{VERSION}/{filename}'
        fast = f'https://ghfast.top/{direct}'
        other = f'https://gh-proxy.com/{direct}'
        asset = dict(name=filename, state='uploaded', digest='sha256:' + DIGEST, browser_download_url=direct)
        downloads = []
        probes = []
        together = Barrier(3, timeout=2)
        mode = 'bad-mirror'

        def request(url, **options):
            assert not options['allow_redirects']
            if url.startswith('https://api.github.com/'):
                assert url.endswith('/releases/tags/v' + VERSION)
                if mode in ('no-digest', 'bad-redirect'):
                    raise requests.Timeout()
                return SimpleNamespace(status_code=200, json=lambda: dict(tag_name='v' + VERSION, assets=[asset]))
            if 'Range' in options['headers']:
                probes.append(url)
                together.wait()
                return reply(status=200 if url == fast else 503)
            downloads.append(url)
            if mode == 'bad-redirect':
                return reply(status=302, Location='http://untrusted.invalid/file')
            if mode == 'bad-mirror' and url == direct:
                raise requests.Timeout()
            if mode == 'all-corrupt' or url == fast:
                return reply(PACKAGE[:-1] + b'1')
            return reply()

        with patch.object(server, 'sys', SimpleNamespace(platform=platform)), patch.object(requests, 'get', side_effect=request):
            def fetch():
                return server._download_update_archive([direct], dest, VERSION)[0]
            assert fetch() and dest.read_bytes() == PACKAGE
            assert downloads == [fast, direct, other], downloads
            dest.unlink()
            mode = 'all-corrupt'
            downloads.clear()
            assert not fetch() and len(downloads) == 3
            assert not dest.exists() and not Path(str(dest) + '.part').exists()
            mode = 'no-digest'
            downloads.clear()
            probes.clear()
            if platform == 'darwin':
                assert not fetch() and not downloads and not probes
            else:
                assert fetch() and downloads == [direct] and not probes
                dest.unlink()
            mode = 'bad-redirect'
            assert not fetch() and not dest.exists()
            assert not server._download_update_archive(['https://untrusted.invalid'], dest, VERSION)[0]
            assert not server._download_update_archive([direct], dest, '0.0.1')[0]
    print('PASS: trusted platform digests, fastest route, corrupt mirrors, timeout, direct-only fallback, blocked redirects')


if __name__ == '__main__':
    sys.addaudithook(offline)
    with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, HOME=tmp, ATTUNE_DATA_DIR=tmp, ATTUNE_DOWNLOAD_DIR=tmp):
        check(tmp)
