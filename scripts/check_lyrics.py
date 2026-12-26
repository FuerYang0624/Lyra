"""Offline regression tests for recording identity, version ranking and late results."""
import os
import sys
import tempfile
import time
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))


def offline(event, args):
    if event in ('socket.connect', 'socket.getaddrinfo', 'socket.sendto'):
        raise AssertionError('No network allowed')


def lines(name):
    return '\n'.join(f'[00:{n:02d}]{name}-{n}' for n in range(10, 60, 5))


def check():
    from attune import server as app
    def by_id(sid):
        if sid == '12':
            time.sleep(.32)
        return [(185, lines(sid), 'exact')]

    def lookup(sid, title='Test', duration=125):
        return app._resolve_best_lyric(title, 'Alpha', duration,
                                      source_id='NeteaseMusicClient', identifier=sid)
    with patch.multiple(app, _fetch_netease_by_id=by_id,
                        _fetch_qq_synced_lyrics=lambda *_: [(218, lines('other'), 'guess')],
                        _fetch_netease_synced_lyrics=lambda *_: [],
                        _fetch_kugou_synced_lyrics=lambda *_: [],
                        _fetch_lrclib_synced_lyrics=lambda *_: [],
                        _save_disk_lyric_cache=lambda: None):
        a, b = lookup('11'), lookup('12')
        assert a['lyric'] == lines('11') and b['lyric'] == lines('12')
        assert len(b['alternatives']) == 2 and b['source'] == 'exact'
        assert lookup('11') is a and lookup('11', duration=127) is not a
        assert lookup('11', title='Test (Live)') is not a
        assert lookup('11', duration=35)['source'] == ''
        assert app._extract_lyric_queries('Test (Live)', 'Alpha') == ('Test (Live)', 'Alpha')
        score = app._score_lyric_candidate
        assert score('Test', 'Alpha', 125, 'Test (Live)', 'Alpha', 125) < 0
        assert score('Test (Live)', 'Alpha', 125, 'Test', 'Alpha', 125) < 0
        assert score('Test', 'Beta', 125, 'Test', 'Alpha', 125) < 0
        assert score('Test', 'Alpha', 163, 'Test', 'Alpha', 125) < 0
        assert score('Test', 'Alpha', 125, 'Test', 'Alpha', 125) > 0
        print('PASS: distinct recordings, slow exact ID, runtime, artist and version')

        full = lines('full') + '\n[02:50]fixture'
        def slower_match(*_):
            time.sleep(.32)
            return [(202, full, 'full')]
        with patch.object(app, '_fetch_qq_synced_lyrics', slower_match):
            result = lookup('13', duration=180)
            assert [t['source'] for t in result['alternatives']] == ['full', 'exact']
            # A manual search includes the slower options even after a fast
            # exact ID result with a plausible timeline.
            with patch.object(app, '_fetch_netease_by_id',
                              lambda _: [(192, full.replace('full', 'direct'), 'exact')]):
                refreshed = app._resolve_best_lyric('Test', 'Alpha', 180, force_online=True,
                                                     source_id='NeteaseMusicClient', identifier='14')
                assert [t['source'] for t in refreshed['alternatives']] == ['exact', 'full']
        assert app._lrc_stats('[offset:500]\n[01:00.0]fixture') == (1, 59.5)
        assert app.app.test_client().get('/api/lyric/expired-fixture').get_json()['expired']
        print('PASS: clipped ID fallback, manual search, LRC offsets and expired session')


if __name__ == '__main__':
    sys.addaudithook(offline)
    with tempfile.TemporaryDirectory() as tmp:
        os.environ.update(ATTUNE_DATA_DIR=tmp, ATTUNE_DOWNLOAD_DIR=str(Path(tmp) / 'downloads'))
        check()
