"""
Attune (知音) — Backend Audio, Discovery, Comments & Cloud Sync Server
======================================================================
An independent, modular music workspace server built by Fuer Yang,
powered upstream by `musicdl` (PolyForm Noncommercial 1.0.0) for multi-platform search & extraction.
"""
import os
import re
import sys
import time
import uuid
import json
import queue
import random
import shlex
import shutil
import socket
import hashlib
import inspect
import threading
import subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed, wait, FIRST_COMPLETED
from urllib.parse import urlparse, quote
import requests
from tinytag import TinyTag
from flask import Flask, request, Response, jsonify, send_from_directory, stream_with_context

from musicdl import musicdl
from musicdl.modules import MusicClientBuilder
from musicdl.modules.sources.base import BaseMusicClient

from attune import audio_quality as aq
from attune.annual import chart_response
from attune.photo_search import gallery as photo_search
from attune import APP_NAME, APP_ZH_NAME, APP_TAGLINE, __version__
from attune.quotes import get_hourly_quote, get_quiz_batch
from attune.discovery import (
    ChartAggregator,
    TasteStore,
    RadioCoverCache,
    build_daily_picks,
    qq_catalogue,
    fast_fetch_playlist,
    search_public_playlists,
    suggest_search_terms,
    extract_url_from_text,
    make_norm_key,
    MOOD_RADIOS,
    CHART_CATEGORIES,
    PLAZA_PLATFORMS,
    PLAZA_CATEGORIES,
    get_category_charts,
    browse_plaza_playlists,
)
from attune.comments import CommentsService, format_comments_export
from attune.sync import SyncManager, detect_lan_ip


# ---------------------------------------------------------------------------
# configuration & persistent user data directory (~/.attune, auto-migrated from ~/.lyra)
# ---------------------------------------------------------------------------
HERE = os.path.dirname(os.path.abspath(__file__))
_FROZEN_BASE = getattr(sys, '_MEIPASS', None)
REPO_ROOT = _FROZEN_BASE if _FROZEN_BASE else os.path.abspath(os.path.join(HERE, '..'))
STATIC_DIR = os.path.join(_FROZEN_BASE, 'attune', 'web') if _FROZEN_BASE else os.path.join(HERE, 'web')
_DEFAULT_DATA_DIR = os.path.expanduser('~/.attune')
DATA_DIR = os.path.expanduser(os.environ.get('ATTUNE_DATA_DIR') or os.environ.get('LYRA_DATA_DIR') or '~/.attune')
_LEGACY_DATA_DIR = os.path.expanduser('~/.lyra')
if DATA_DIR == _DEFAULT_DATA_DIR and not os.path.exists(DATA_DIR) and os.path.isdir(_LEGACY_DATA_DIR):
    try:
        shutil.copytree(_LEGACY_DATA_DIR, DATA_DIR)
    except Exception:
        pass
DEFAULT_DOWNLOAD_DIR = os.path.expanduser(os.environ.get('ATTUNE_DOWNLOAD_DIR') or os.environ.get('LYRA_DOWNLOAD_DIR') or os.path.join(DATA_DIR, 'downloads'))
DOWNLOAD_DIR = DEFAULT_DOWNLOAD_DIR
PLAYLISTS_FILE = os.path.join(DATA_DIR, 'playlists.json')
SETTINGS_FILE = os.path.join(DATA_DIR, 'settings.json')
CHARTS_CACHE_FILE = os.path.join(DATA_DIR, 'charts_cache.json')
RADIO_COVERS_FILE = os.path.join(DATA_DIR, 'radio_covers.json')
HISTORY_FILE = os.path.join(DATA_DIR, 'history.json')
TASTE_FILE = os.path.join(DATA_DIR, 'taste.json')
SYNC_FILE = os.path.join(DATA_DIR, 'sync.json')
COVER_CACHE_DIR = os.path.join(DATA_DIR, 'covers')

# Use the same ordered collection as the native icon exporter and mobile picker.
with open(os.path.join(STATIC_DIR, 'assets', 'icons', 'catalog.json'), encoding='utf-8') as _icons:
    ICON_CATALOG = [dict(ic, preview=f"/static/assets/icons/{ic['id']}.png") for ic in json.load(_icons)]

_PREVIOUS_WALLPAPER_CATALOG = [
    {'id': 'ink_mountains',  'name': '水墨远山',     'cat': '东方山水', 'url': '/static/assets/wallpapers/ink_mountains.jpg'},
    {'id': 'misty_lake',     'name': '烟雨江南',     'cat': '东方山水', 'url': '/static/assets/wallpapers/misty_lake.jpg'},
    {'id': 'bamboo_mist',    'name': '翠竹清风',     'cat': '东方山水', 'url': '/static/assets/wallpapers/bamboo_mist.jpg'},
    {'id': 'sunset_boat',    'name': '孤舟晚照',     'cat': '东方山水', 'url': '/static/assets/wallpapers/sunset_boat.jpg'},
    {'id': 'cloud_sea',      'name': '云海峰岚',     'cat': '东方山水', 'url': '/static/assets/wallpapers/cloud_sea.jpg'},
    {'id': 'autumn_maple',   'name': '霜林红枫',     'cat': '东方山水', 'url': '/static/assets/wallpapers/autumn_maple.jpg'},
    {'id': 'space_nebula',   'name': '深空星云',     'cat': '宇宙科幻', 'url': '/static/assets/wallpapers/space_nebula.jpg'},
    {'id': 'aurora_sky',     'name': '冰岛极光',     'cat': '宇宙科幻', 'url': '/static/assets/wallpapers/aurora_sky.jpg'},
    {'id': 'cyber_city',     'name': '赛博雨夜',     'cat': '宇宙科幻', 'url': '/static/assets/wallpapers/cyber_city.jpg'},
    {'id': 'moon_clouds',    'name': '满月星幕',     'cat': '宇宙科幻', 'url': '/static/assets/wallpapers/moon_clouds.jpg'},
    {'id': 'milky_way',      'name': '银河星野',     'cat': '宇宙科幻', 'url': '/static/assets/wallpapers/milky_way.jpg'},
    {'id': 'neon_tokyo',     'name': '霓虹夜都',     'cat': '宇宙科幻', 'url': '/static/assets/wallpapers/neon_tokyo.jpg'},
    {'id': 'alpine_sunset',  'name': '雪山金晖',     'cat': '自然风景', 'url': '/static/assets/wallpapers/alpine_sunset.jpg'},
    {'id': 'ocean_calm',     'name': '深海蔚蓝',     'cat': '自然风景', 'url': '/static/assets/wallpapers/ocean_calm.jpg'},
    {'id': 'misty_forest',   'name': '松林晨雾',     'cat': '自然风景', 'url': '/static/assets/wallpapers/misty_forest.jpg'},
    {'id': 'sakura_spring',  'name': '樱吹春晴',     'cat': '自然风景', 'url': '/static/assets/wallpapers/sakura_spring.jpg'},
    {'id': 'lavender_field', 'name': '紫海薰衣草',   'cat': '自然风景', 'url': '/static/assets/wallpapers/lavender_field.jpg'},
    {'id': 'snow_cabin',     'name': '冬夜雪屋',     'cat': '自然风景', 'url': '/static/assets/wallpapers/snow_cabin.jpg'},
    {'id': 'cute_cat',       'name': '暖光橘猫',     'cat': '萌宠治愈', 'url': '/static/assets/wallpapers/cute_cat.jpg'},
    {'id': 'cute_shiba',     'name': '元气柴犬',     'cat': '萌宠治愈', 'url': '/static/assets/wallpapers/cute_shiba.jpg'},
    {'id': 'fluffy_kitten',  'name': '软萌布偶',     'cat': '萌宠治愈', 'url': '/static/assets/wallpapers/fluffy_kitten.jpg'},
    {'id': 'forest_deer',    'name': '林间小鹿',     'cat': '萌宠治愈', 'url': '/static/assets/wallpapers/forest_deer.jpg'},
    {'id': 'golden_puppy',   'name': '阳光金毛',     'cat': '萌宠治愈', 'url': '/static/assets/wallpapers/golden_puppy.jpg'},
    {'id': 'red_panda',      'name': '软萌小熊猫',   'cat': '萌宠治愈', 'url': '/static/assets/wallpapers/red_panda.jpg'},
    {'id': 'music_portrait', 'name': '耳机光影',     'cat': '光影极简', 'url': '/static/assets/wallpapers/music_portrait.jpg'},
    {'id': 'retro_film',     'name': '胶片日落',     'cat': '光影极简', 'url': '/static/assets/wallpapers/retro_film.jpg'},
    {'id': 'rainy_window',   'name': '霓虹雨窗',     'cat': '光影极简', 'url': '/static/assets/wallpapers/rainy_window.jpg'},
    {'id': 'minimal_arch',   'name': '极简光影',     'cat': '光影极简', 'url': '/static/assets/wallpapers/minimal_arch.jpg'},
    {'id': 'vinyl_warm',     'name': '暖灯黑胶',     'cat': '光影极简', 'url': '/static/assets/wallpapers/vinyl_warm.jpg'},
    {'id': 'coastal_road',   'name': '滨海日落公路', 'cat': '光影极简', 'url': '/static/assets/wallpapers/coastal_road.jpg'},
]

# Keep older IDs available for saved preferences without mixing them into the new gallery.
with open(os.path.join(STATIC_DIR, 'photos', 'catalog.json'), encoding='utf-8') as _photos:
    WALLPAPER_CATALOG = [
        dict(id=p['id'], name=p['title'], cat=p['category'], url=f"/static/photos/{p['id']}.jpg")
        for p in json.load(_photos)
    ]
WALLPAPER_CATALOG.extend(dict(p, legacy=True) for p in _PREVIOUS_WALLPAPER_CATALOG)

LYRICS_CACHE_FILE = os.path.join(DATA_DIR, 'lyrics_cache.json')
USER_COMMENTS_FILE = os.path.join(DATA_DIR, 'user_comments.json')
COMMENT_LIKES_FILE = os.path.join(DATA_DIR, 'comment_likes.json')

WALLPAPER_FILE = os.path.join(DATA_DIR, 'wallpaper.img')
WALLPAPER_META_FILE = os.path.join(DATA_DIR, 'wallpaper.json')


def _mac_volume_path(path):
    """Classify by name only. Even stat/realpath can ask macOS for volume access."""
    if sys.platform != 'darwin' or not path:
        return False
    path = '/' + os.path.abspath(os.path.expanduser(path)).strip('/').casefold() + '/'
    return path.startswith(('/volumes/', '/system/volumes/data/volumes/', '/network/'))


if not _mac_volume_path(DOWNLOAD_DIR):
    os.makedirs(DOWNLOAD_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(COVER_CACHE_DIR, exist_ok=True)

DEFAULT_SEARCH_SIZE = 10
PER_SOURCE_TIMEOUT = 8
RESOLVED_TTL_SEC = 5400  # 90 minutes in-memory live token cache
RESULT_EXT_TO_MIME = {
    'mp3': 'audio/mpeg', 'flac': 'audio/flac', 'wav': 'audio/wav',
    'm4a': 'audio/mp4', 'mp4': 'audio/mp4', 'aac': 'audio/aac',
    'ape': 'audio/x-ape', 'ogg': 'audio/ogg', 'opus': 'audio/opus',
    'webm': 'audio/webm',
}


# ---------------------------------------------------------------------------
# source catalog: dynamically covers ALL registered musicdl clients (57+)
# ---------------------------------------------------------------------------
CATEGORY_META = [
    {'id': 'cn_main',   'label': '国内主流'},
    {'id': 'cn_free',   'label': '免费聚合 / 无损站'},
    {'id': 'global',    'label': '海外 / 开源曲库'},
    {'id': 'audio',     'label': '有声书 / 电台'},
]

SOURCE_METADATA = {
    # 国内主流（前五个默认开启）
    'NeteaseMusicClient':     {'label': '网易云音乐', 'short': '网易云',   'cat': 'cn_main', 'featured': True,  'default': True},
    'QQMusicClient':          {'label': 'QQ音乐',     'short': 'QQ',       'cat': 'cn_main', 'featured': True,  'default': True},
    'SodaMusicClient':        {'label': '汽水音乐',   'short': '汽水',     'cat': 'cn_main', 'featured': True,  'default': True},
    'KugouMusicClient':       {'label': '酷狗音乐',   'short': '酷狗',     'cat': 'cn_main', 'featured': True,  'default': True},
    'KuwoMusicClient':        {'label': '酷我音乐',   'short': '酷我',     'cat': 'cn_main', 'featured': True,  'default': True},
    'MiguMusicClient':        {'label': '咪咕音乐',   'short': '咪咕',     'cat': 'cn_main', 'featured': True,  'default': False},
    'QianqianMusicClient':    {'label': '千千静听',   'short': '千千',     'cat': 'cn_main', 'featured': True,  'default': False},
    'BodianMusicClient':      {'label': '波点音乐',   'short': '波点',     'cat': 'cn_main', 'featured': True,  'default': False},
    'BilibiliMusicClient':    {'label': '哔哩哔哩',   'short': 'B站',      'cat': 'cn_main', 'featured': False, 'default': False},
    'FiveSingMusicClient':    {'label': '5SING原创',  'short': '5SING',    'cat': 'cn_main', 'featured': False, 'default': False},
    'StreetVoiceMusicClient': {'label': '街声',       'short': '街声',     'cat': 'cn_main', 'featured': False, 'default': False},
    'JooxMusicClient':        {'label': 'JOOX',       'short': 'JOOX',     'cat': 'cn_main', 'featured': False, 'default': False},
    'MOOVMusicClient':        {'label': 'MOOV',       'short': 'MOOV',     'cat': 'cn_main', 'featured': False, 'default': False},

    # 免费聚合 / 无损站
    'GDStudioMusicClient':    {'label': 'GD音乐台',   'short': 'GD音乐',   'cat': 'cn_free', 'featured': False, 'default': False},
    'TuneHubMusicClient':     {'label': 'TuneHub',    'short': 'TuneHub',  'cat': 'cn_free', 'featured': False, 'default': False},
    'JBSouMusicClient':       {'label': 'JB搜',       'short': 'JB搜',     'cat': 'cn_free', 'featured': False, 'default': False},
    'MyFreeMP3MusicClient':   {'label': 'MyFreeMP3',  'short': 'FreeMP3',  'cat': 'cn_free', 'featured': False, 'default': False},
    'FangpiMusicClient':      {'label': '放屁音乐网', 'short': '放屁网',   'cat': 'cn_free', 'featured': False, 'default': False},
    'GequbaoMusicClient':     {'label': '歌曲宝',     'short': '歌曲宝',   'cat': 'cn_free', 'featured': False, 'default': False},
    'GequhaiMusicClient':     {'label': '歌曲海',     'short': '歌曲海',   'cat': 'cn_free', 'featured': False, 'default': False},
    'GequkeMusicClient':      {'label': '歌曲客',     'short': '歌曲客',   'cat': 'cn_free', 'featured': False, 'default': False},
    'MituMusicClient':        {'label': '米兔音乐',   'short': '米兔',     'cat': 'cn_free', 'featured': False, 'default': False},
    'YinyuedaoMusicClient':   {'label': '音乐岛',     'short': '音乐岛',   'cat': 'cn_free', 'featured': False, 'default': False},
    'YinyuekuMusicClient':    {'label': '音乐库',     'short': '音乐库',   'cat': 'cn_free', 'featured': False, 'default': False},
    'BuguyyMusicClient':      {'label': '布谷音乐',   'short': '布谷',     'cat': 'cn_free', 'featured': False, 'default': False},
    'FiveSongMusicClient':    {'label': '5Song',      'short': '5Song',    'cat': 'cn_free', 'featured': False, 'default': False},
    'HTQYYMusicClient':       {'label': '好听轻音乐', 'short': '轻音乐',   'cat': 'cn_free', 'featured': False, 'default': False},
    'HeishanMusicClient':     {'label': '黑山音乐',   'short': '黑山',     'cat': 'cn_free', 'featured': False, 'default': False},
    'KKWSMusicClient':        {'label': 'KKWS',       'short': 'KKWS',     'cat': 'cn_free', 'featured': False, 'default': False},
    'LeedodoMusicClient':     {'label': 'Leedodo',    'short': 'Leedodo',  'cat': 'cn_free', 'featured': False, 'default': False},
    'MGMP3MusicClient':       {'label': 'MGMP3',      'short': 'MGMP3',    'cat': 'cn_free', 'featured': False, 'default': False},
    'SgogoMusicClient':       {'label': 'Sgogo',      'short': 'Sgogo',    'cat': 'cn_free', 'featured': False, 'default': False},
    'TwoT58MusicClient':      {'label': '2T58音乐',   'short': '2T58',     'cat': 'cn_free', 'featured': False, 'default': False},
    'XMFWAVMusicClient':      {'label': 'XMF无损',    'short': 'XMF无损',  'cat': 'cn_free', 'featured': False, 'default': False},
    'XiagebaMusicClient':     {'label': '下歌吧',     'short': '下歌吧',   'cat': 'cn_free', 'featured': False, 'default': False},
    'XiaoBaiMusicClient':     {'label': '小白音乐',   'short': '小白',     'cat': 'cn_free', 'featured': False, 'default': False},

    # 海外 / 开源曲库
    'YouTubeMusicClient':     {'label': 'YouTube Music', 'short': 'YouTube',    'cat': 'global', 'featured': False, 'default': False},
    'SpotifyMusicClient':     {'label': 'Spotify',       'short': 'Spotify',    'cat': 'global', 'featured': False, 'default': False},
    'AppleMusicClient':       {'label': 'Apple Music',   'short': 'Apple',      'cat': 'global', 'featured': False, 'default': False},
    'QobuzMusicClient':       {'label': 'Qobuz',         'short': 'Qobuz',      'cat': 'global', 'featured': False, 'default': False},
    'TIDALMusicClient':       {'label': 'TIDAL',         'short': 'TIDAL',      'cat': 'global', 'featured': False, 'default': False},
    'DeezerMusicClient':      {'label': 'Deezer',        'short': 'Deezer',     'cat': 'global', 'featured': False, 'default': False},
    'SoundCloudMusicClient':  {'label': 'SoundCloud',    'short': 'SoundCloud', 'cat': 'global', 'featured': False, 'default': False},
    'ITunesMusicClient':      {'label': 'iTunes',        'short': 'iTunes',     'cat': 'global', 'featured': False, 'default': False},
    'JamendoMusicClient':     {'label': 'Jamendo',       'short': 'Jamendo',    'cat': 'global', 'featured': False, 'default': False},
    'AudiusMusicClient':      {'label': 'Audius',        'short': 'Audius',     'cat': 'global', 'featured': False, 'default': False},
    'SunoMusicClient':        {'label': 'Suno AI',       'short': 'Suno',       'cat': 'global', 'featured': False, 'default': False},
    'JioSaavnMusicClient':    {'label': 'JioSaavn',      'short': 'JioSaavn',   'cat': 'global', 'featured': False, 'default': False},
    'FMAMusicClient':         {'label': 'FMA',           'short': 'FMA',        'cat': 'global', 'featured': False, 'default': False},
    'CCMixterMusicClient':    {'label': 'ccMixter',      'short': 'ccMixter',   'cat': 'global', 'featured': False, 'default': False},
    'MP3JuiceMusicClient':    {'label': 'MP3Juice',      'short': 'MP3Juice',   'cat': 'global', 'featured': False, 'default': False},
    'OpenGameArtMusicClient': {'label': 'OpenGameArt',   'short': 'OGA',        'cat': 'global', 'featured': False, 'default': False},
    'WikimediaCommonsMusicClient': {'label': '维基共享', 'short': 'Wiki',       'cat': 'global', 'featured': False, 'default': False},

    # 有声书 / 电台
    'XimalayaMusicClient':    {'label': '喜马拉雅',   'short': '喜马拉雅', 'cat': 'audio',  'featured': False, 'default': False},
    'QingtingMusicClient':    {'label': '蜻蜓FM',     'short': '蜻蜓FM',   'cat': 'audio',  'featured': False, 'default': False},
    'LizhiMusicClient':       {'label': '荔枝FM',     'short': '荔枝FM',   'cat': 'audio',  'featured': False, 'default': False},
    'LRTSMusicClient':        {'label': '懒人听书',   'short': '懒人听书', 'cat': 'audio',  'featured': False, 'default': False},
}

PLAYLIST_URL_PATTERNS = [
    (r'music\.163\.com|163cn\.tv',                     'NeteaseMusicClient'),
    (r'y\.qq\.com|c\.y\.qq\.com|c6\.y\.qq\.com',       'QQMusicClient'),
    (r'h5app\.kuwo\.cn.*bodian|bodian',                'BodianMusicClient'),
    (r'kuwo\.cn',                                      'KuwoMusicClient'),
    (r'5sing\.kugou\.com',                             'FiveSingMusicClient'),
    (r'kugou\.com',                                    'KugouMusicClient'),
    (r'music\.migu\.cn|migu\.cn',                      'MiguMusicClient'),
    (r'qishui\.douyin\.com|music\.douyin\.com|qishui', 'SodaMusicClient'),
    (r'music\.91q\.com|taihe\.com',                    'QianqianMusicClient'),
    (r'music\.apple\.com',                             'AppleMusicClient'),
    (r'open\.spotify\.com|spotify\.com',               'SpotifyMusicClient'),
    (r'open\.qobuz\.com|qobuz\.com',                   'QobuzMusicClient'),
    (r'tidal\.com',                                    'TIDALMusicClient'),
    (r'deezer\.com',                                   'DeezerMusicClient'),
    (r'soundcloud\.com',                               'SoundCloudMusicClient'),
    (r'jamendo\.com',                                  'JamendoMusicClient'),
    (r'joox\.com',                                     'JooxMusicClient'),
    (r'streetvoice\.cn|streetvoice\.com',              'StreetVoiceMusicClient'),
    (r'audius\.co',                                    'AudiusMusicClient'),
    (r'suno\.com',                                     'SunoMusicClient'),
    (r'moov\.hk',                                      'MOOVMusicClient'),
    (r'jiosaavn\.com',                                 'JioSaavnMusicClient'),
    (r'freemusicarchive\.org',                         'FMAMusicClient'),
    (r'ccmixter\.org',                                 'CCMixterMusicClient'),
]


def _build_source_catalog():
    registered = MusicClientBuilder.REGISTERED_MODULES
    catalog = {}
    ordered = []

    def add_entry(sid):
        cls = registered[sid]
        meta = SOURCE_METADATA.get(sid)
        clean_name = sid.replace('MusicClient', '')
        has_playlist = cls.parseplaylist is not BaseMusicClient.parseplaylist
        info = {
            'id': sid,
            'label': meta['label'] if meta else clean_name,
            'short': meta['short'] if meta else clean_name,
            'cat': meta['cat'] if meta else 'global',
            'featured': bool(meta.get('featured', False)) if meta else False,
            'default': bool(meta.get('default', False)) if meta else False,
            'supports_playlist': has_playlist,
        }
        catalog[sid] = info
        ordered.append(sid)

    for sid in SOURCE_METADATA:
        if sid in registered:
            add_entry(sid)
    for sid in sorted(registered):
        if sid not in catalog:
            add_entry(sid)
    return catalog, ordered


SUPPORTED_SOURCES, SOURCE_ORDER = _build_source_catalog()


def detect_playlist_source(url: str):
    u = extract_url_from_text(url)
    for pat, sid in PLAYLIST_URL_PATTERNS:
        if re.search(pat, u, re.I) and sid in SUPPORTED_SOURCES:
            return sid
    return None


# ---------------------------------------------------------------------------
# settings (optional per-source cookies)
# ---------------------------------------------------------------------------
class SettingsStore:
    def __init__(self, path):
        self._path = path
        self._lock = threading.Lock()
        self._data = self._load()

    def _load(self):
        if os.path.exists(self._path):
            try:
                with open(self._path, 'r', encoding='utf-8') as f:
                    d = json.load(f)
                    if isinstance(d, dict):
                        d.setdefault('cookies', {})
                        d.setdefault('download_dir', '')
                        return d
            except Exception:
                pass
        return {'cookies': {}, 'download_dir': ''}

    def _save(self):
        tmp = self._path + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump(self._data, f, ensure_ascii=False, indent=2)
        os.replace(tmp, self._path)

    def get_configured_download_dir(self) -> str:
        with self._lock:
            raw = str(self._data.get('download_dir') or '').strip()
        return os.path.expanduser(raw) if raw else ''

    def set_download_dir(self, new_dir: str):
        clean = os.path.expanduser(str(new_dir or '').strip())
        if clean and os.path.realpath(clean) == os.path.realpath(DEFAULT_DOWNLOAD_DIR):
            clean = ''
        with self._lock:
            self._data['download_dir'] = clean
            self._save()
        return clean or DEFAULT_DOWNLOAD_DIR

    def get_cookies(self):
        with self._lock:
            return dict(self._data.get('cookies', {}))

    def get_cookie_for(self, source):
        with self._lock:
            return (self._data.get('cookies', {}).get(source) or '').strip()

    def set_cookies(self, mapping: dict):
        with self._lock:
            clean = {}
            for k, v in (mapping or {}).items():
                if k in SUPPORTED_SOURCES and isinstance(v, str) and v.strip():
                    clean[k] = v.strip()
            self._data['cookies'] = clean
            self._save()


SETTINGS = SettingsStore(SETTINGS_FILE)


def _check_macos_volume_mounted(target_path: str) -> tuple:
    """Guard against creating fake directories under /Volumes/<UnmountedNAS> on macOS."""
    norm = os.path.abspath(os.path.expanduser(target_path))
    if sys.platform == 'darwin' and norm.startswith('/Volumes/'):
        parts = norm.split('/')
        # parts: ['', 'Volumes', '<ShareName>', ...]
        if len(parts) >= 3 and parts[2]:
            mount_root = f'/Volumes/{parts[2]}'
            if not os.path.isdir(mount_root):
                return False, mount_root
    return True, ''


def get_active_download_dir(ensure_exists: bool = False) -> str:
    """Return active download directory; safely falls back to DEFAULT_DOWNLOAD_DIR if NAS volume is currently unmounted."""
    cfg = SETTINGS.get_configured_download_dir()
    if cfg:
        mounted, _ = _check_macos_volume_mounted(cfg)
        if not mounted:
            if ensure_exists:
                os.makedirs(DEFAULT_DOWNLOAD_DIR, exist_ok=True)
            return DEFAULT_DOWNLOAD_DIR
        if ensure_exists:
            try:
                os.makedirs(cfg, exist_ok=True)
            except Exception:
                os.makedirs(DEFAULT_DOWNLOAD_DIR, exist_ok=True)
                return DEFAULT_DOWNLOAD_DIR
        return cfg
    if ensure_exists:
        os.makedirs(DEFAULT_DOWNLOAD_DIR, exist_ok=True)
    return DEFAULT_DOWNLOAD_DIR


# ---------------------------------------------------------------------------
# lazy per-source musicdl client manager
# ---------------------------------------------------------------------------
class ClientManager:
    def __init__(self):
        self._lock = threading.Lock()
        self._clients = {}
        self._build_locks = {}

    def _lock_for(self, source):
        with self._lock:
            return self._build_locks.setdefault(source, threading.Lock())

    def reset(self, source=None):
        with self._lock:
            if source:
                self._clients.pop(source, None)
            else:
                self._clients.clear()

    def client(self, source, search_size=None):
        if source not in SUPPORTED_SOURCES:
            raise ValueError(f'Unsupported source: {source}')
        with self._lock_for(source):
            c = self._clients.get(source)
            if c is None:
                cfg = {
                    'search_size_per_source': search_size or DEFAULT_SEARCH_SIZE,
                    'disable_print': True,
                }
                ck = SETTINGS.get_cookie_for(source)
                if ck:
                    cfg['default_search_cookies'] = ck
                    cfg['default_download_cookies'] = ck
                    cfg['default_parse_cookies'] = ck
                mc = musicdl.MusicClient(
                    music_sources=[source],
                    init_music_clients_cfg={source: cfg},
                )
                c = mc.music_clients[source]
                self._clients[source] = c
            elif search_size:
                try:
                    c.search_size_per_source = int(search_size)
                except Exception:
                    pass
            return c


MANAGER = ClientManager()
CHARTS = ChartAggregator(CHARTS_CACHE_FILE)


# ---------------------------------------------------------------------------
# metadata cache (for lazy tracks from charts, daily picks, fast playlists)
# ---------------------------------------------------------------------------
class MetaTrackCache:
    def __init__(self, max_items=4000):
        self._lock = threading.Lock()
        self._map = {}
        self._order = []
        self._max = max_items

    def put_many(self, tracks):
        with self._lock:
            for t in (tracks or []):
                tid = t.get('track_id')
                if not tid:
                    continue
                if tid not in self._map:
                    self._order.append(tid)
                self._map[tid] = dict(t)
            while len(self._order) > self._max:
                old = self._order.pop(0)
                self._map.pop(old, None)

    def get(self, track_id):
        with self._lock:
            rec = self._map.get(track_id)
            return dict(rec) if rec else None


META_CACHE = MetaTrackCache()
TASTE = TasteStore(TASTE_FILE)
COMMENTS = CommentsService()
SYNC = SyncManager(SYNC_FILE)
RADIO_COVERS = RadioCoverCache(RADIO_COVERS_FILE)


# ---------------------------------------------------------------------------
# track registry: holds resolved playable tracks in memory with TTL lookup
# ---------------------------------------------------------------------------
def _unescape_meta(s):
    if not s:
        return ''
    if '\\u' in s or '&amp;' in s:
        s = (
            s.replace('\\u0026', '&')
             .replace('\\u0027', "'")
             .replace('\\u003d', '=')
             .replace('\\u003c', '<')
             .replace('\\u003e', '>')
             .replace('&amp;', '&')
        )
    return s


def _safe_str(v):
    return '' if v is None else _unescape_meta(str(v))


def _normalize_headers(h):
    if not isinstance(h, dict):
        return {}
    return {str(k): str(v) for k, v in h.items() if v is not None}


def _normalize_cookies(c):
    if isinstance(c, dict):
        return {str(k): str(v) for k, v in c.items() if v is not None}
    return {}


def _is_playable_song_info(song_info):
    if song_info is None:
        return False
    raw_bytes = getattr(song_info, 'downloaded_contents', None)
    if isinstance(raw_bytes, (bytes, bytearray)) and len(raw_bytes) > 0:
        return True
    url = getattr(song_info, 'download_url', None)
    if isinstance(url, str) and url.startswith('http'):
        return True
    return False


def _clean_album_name(v):
    s = _safe_str(v).strip()
    if s.lower() in ('', 'null', 'none', 'nil', 'n/a', 'unknown', '未知', '未知专辑', '无'):
        return ''
    return s


def _clean_duration_and_secs(raw):
    s = _safe_str(raw).strip()
    if not s or s.lower() in ('null', 'none', 'n/a', '--:--', '-'):
        return '', 0
    parts = [p.strip() for p in s.split(':')]
    try:
        nums = [int(float(p)) for p in parts]
        if len(nums) == 3:
            total = nums[0] * 3600 + nums[1] * 60 + nums[2]
        elif len(nums) == 2:
            total = nums[0] * 60 + nums[1]
        elif len(nums) == 1:
            total = nums[0]
        else:
            return s, 0
        if total <= 0:
            return '', 0
        h, rem = divmod(total, 3600)
        m, sec = divmod(rem, 60)
        fmt = f'{h}:{m:02d}:{sec:02d}' if h > 0 else f'{m}:{sec:02d}'
        return fmt, total
    except Exception:
        return s, 0


def _serialize_track(song_info, source, token, track_id=None):
    ext = _safe_str(getattr(song_info, 'ext', '')).lower().lstrip('.') or 'mp3'
    src_id = _safe_str(getattr(song_info, 'source', '')) or source
    meta = SUPPORTED_SOURCES.get(src_id, SUPPORTED_SOURCES.get(source, {}))
    identifier = _safe_str(getattr(song_info, 'identifier', ''))
    song_name = _safe_str(getattr(song_info, 'song_name', '')) or '未知曲目'
    singers = _safe_str(getattr(song_info, 'singers', '')) or '未知艺人'
    if singers.strip().lower() in ('null', 'none', 'n/a'):
        singers = '未知艺人'
    album = _clean_album_name(getattr(song_info, 'album', ''))
    dur_fmt, dur_sec = _clean_duration_and_secs(getattr(song_info, 'duration', ''))
    low_name = song_name.lower()
    is_preview = (0 < dur_sec < 62) or any(w in low_name for w in ('彩铃', '铃声', '高潮版', '片段'))
    protocol = (_safe_str(getattr(song_info, 'protocol', '')) or 'HTTP').upper()
    bitrate = _safe_str(getattr(song_info, 'bitrate', ''))
    tid = track_id or (f"{src_id}:{identifier}" if identifier else f"{src_id}:{song_name}:{singers}")
    return {
        'token': token,
        'track_id': tid,
        'identifier': identifier,
        'source_id': src_id,
        'source': meta.get('short', src_id),
        'source_label': meta.get('label', src_id),
        'song_name': song_name,
        'singers': singers,
        'album': album,
        'ext': ext,
        'file_size': _safe_str(getattr(song_info, 'file_size', '')),
        'duration': dur_fmt,
        'duration_sec': dur_sec,
        'is_preview': is_preview,
        'bitrate': bitrate,
        'cover_url': _safe_str(getattr(song_info, 'cover_url', '')),
        'has_lyric': bool(_safe_str(getattr(song_info, 'lyric', '')).strip()),
        'lossless': ext in {'flac', 'wav', 'ape', 'alac'},
        'protocol': protocol,
        'needs_resolve': False,
    }


class TrackRegistry:
    def __init__(self):
        self._lock = threading.Lock()
        self._tracks = {}
        self._by_tid = {}  # track_id -> (token, ts)

    def add_song_info(self, song_info, source, override_track_id=None, fallback_meta=None):
        token = uuid.uuid4().hex[:16]
        client = MANAGER.client(source)
        headers = _normalize_headers(getattr(client, 'default_download_headers', None))
        headers.update(_normalize_headers(getattr(song_info, 'default_download_headers', None)))
        cookies = _normalize_cookies(getattr(client, 'default_download_cookies', None))
        cookies.update(_normalize_cookies(getattr(song_info, 'default_download_cookies', None)))
        payload = _serialize_track(song_info, source, token, track_id=override_track_id)
        if fallback_meta:
            if not payload['cover_url'] and fallback_meta.get('cover_url'):
                payload['cover_url'] = fallback_meta['cover_url']
            if not payload['album'] and fallback_meta.get('album'):
                payload['album'] = fallback_meta['album']
        entry = {
            'token': token,
            'source': payload['source_id'],
            'payload': payload,
            'download_url': _safe_str(getattr(song_info, 'download_url', '')),
            'downloaded_contents': getattr(song_info, 'downloaded_contents', None),
            'protocol': payload['protocol'],
            'ext': payload['ext'],
            'file_size_bytes': int(getattr(song_info, 'file_size_bytes', 0) or 0),
            'lyric': _safe_str(getattr(song_info, 'lyric', '')),
            'cover_url': payload['cover_url'],
            'headers': headers,
            'cookies': cookies,
            'created_at': time.time(),
        }
        payload['file_size_bytes'] = entry['file_size_bytes']
        raw = entry.get('downloaded_contents')
        prefix = raw if isinstance(raw, (bytes, bytearray)) else None
        payload.update(aq.for_record(payload, entry['download_url'], prefix))
        entry['pcm_id'] = aq.pcm_identity(entry['download_url'], prefix)
        entry['prefix_id'] = aq.prefix_identity(entry['download_url'], entry['file_size_bytes'], prefix)
        entry['ext'] = payload['ext']
        with self._lock:
            self._tracks[token] = entry
            self._by_tid[payload['track_id']] = (token, entry['created_at'])
        return token, payload

    def add_persisted(self, record, cache_id=None):
        token = uuid.uuid4().hex[:16]
        payload = dict(record)
        payload.update(aq.for_record(record))
        payload['token'] = token
        payload['needs_resolve'] = False
        for k in ('download_url', 'headers', 'cookies', 'lyric'):
            payload.pop(k, None)
        entry = {
            'token': token,
            'source': record.get('source_id', ''),
            'payload': payload,
            'download_url': record.get('download_url', ''),
            'pcm_id': aq.pcm_identity(record.get('download_url')),
            'prefix_id': aq.prefix_identity(record.get('download_url'), record.get('file_size_bytes')),
            'downloaded_contents': None,
            'protocol': (record.get('protocol') or 'HTTP').upper(),
            'ext': payload['ext'] or 'mp3',
            'file_size_bytes': int(record.get('file_size_bytes', 0) or 0),
            'lyric': record.get('lyric', ''),
            'cover_url': record.get('cover_url', ''),
            'headers': _normalize_headers(record.get('headers')),
            'cookies': _normalize_cookies(record.get('cookies')),
            'created_at': time.time(),
        }
        with self._lock:
            self._tracks[token] = entry
            # Only cache in _by_tid if this entry has a genuine playable URL or audio bytes!
            has_playable = bool(
                (entry['download_url'] and str(entry['download_url']).startswith('http'))
                or entry.get('downloaded_contents')
            )
            if payload.get('track_id') and has_playable:
                self._by_tid[cache_id or payload['track_id']] = (token, entry['created_at'])
        return token, payload

    def observe_stream(self, token, prefix, total):
        # Update source metadata from the very response delivered to the decoder.
        # The client can read this without making an additional request upstream.
        with self._lock:
            entry = self._tracks.get(token)
            if not entry:
                return
            payload = dict(entry['payload'])
            if total:
                payload['file_size_bytes'] = entry['file_size_bytes'] = total
            # A WebKit range sniff can be only a handful of bytes. Wait for
            # STREAMINFO / the APE descriptor before replacing a valid probe.
            metrics = aq.for_record(dict(payload, file_size_bytes=total), prefix=prefix)
            if len(prefix) < 128 and not metrics['lossless'] and not aq.inspect_header(prefix).get('bitrate_kbps'):
                return
            # A CDN may substitute a different stream under the same URL.
            # The actual response must win on the next cache lookup as well.
            aq.remember_probe(entry.get('download_url'), prefix)
            entry.update(payload=dict(payload, **metrics), ext=metrics['ext'], stream_metrics=metrics,
                         pcm_id=aq.pcm_identity(None, prefix), prefix_id=aq.prefix_identity(None, total, prefix))

    def find_cached_by_tid(self, track_id):
        with self._lock:
            pair = self._by_tid.get(track_id)
            if not pair:
                return None, None
            tok, ts = pair
            if (time.time() - ts) > RESOLVED_TTL_SEC:
                return None, None
            entry = self._tracks.get(tok)
            if not entry:
                return None, None
            has_playable = bool(
                (entry.get('download_url') and str(entry.get('download_url')).startswith('http'))
                or entry.get('downloaded_contents')
            )
            if not has_playable:
                return None, None
            # Different tokens can refer to a URL whose content has changed.
            # A newer observation must invalidate stale siblings in other tiers.
            if not entry.get('downloaded_contents'):
                fresh = aq.for_record(entry['payload'], entry['download_url'])
                old = entry['payload']
                pcm = aq.pcm_identity(entry['download_url'])
                prefix = aq.prefix_identity(entry['download_url'], entry['file_size_bytes'])
                if ((pcm and entry.get('pcm_id') and pcm != entry['pcm_id']) or
                        (prefix and entry.get('prefix_id') and prefix != entry['prefix_id']) or
                        (fresh['quality_basis'] == 'header' and
                         any(fresh.get(k) != old.get(k) for k in ('ext','sample_rate','bit_depth','channels','quality_tier','bitrate_kbps')))):
                    return None, None
            return tok, dict(entry['payload'])

    def to_persisted(self, token):
        entry = self.get(token)
        if not entry:
            return None
        rec = dict(entry['payload'])
        rec.pop('token', None)
        rec['download_url'] = entry.get('download_url', '')
        rec['file_size_bytes'] = entry.get('file_size_bytes', 0)
        rec['lyric'] = entry.get('lyric', '')
        rec['headers'] = entry.get('headers', {})
        rec['cookies'] = entry.get('cookies', {})
        return rec

    def get(self, token):
        with self._lock:
            return self._tracks.get(token)


REGISTRY = TrackRegistry()


# ---------------------------------------------------------------------------
# persistent local playlists & listening history stores
# ---------------------------------------------------------------------------
class PlaylistStore:
    FAV_ID = 'favorites'

    def __init__(self, path):
        self._path = path
        self._lock = threading.Lock()
        self._data = self._load()

    def _default_data(self):
        return {
            'playlists': [
                {
                    'id': self.FAV_ID,
                    'name': '我喜欢的音乐',
                    'system': True,
                    'created_at': int(time.time()),
                    'tracks': [],
                }
            ]
        }

    def _load(self):
        if os.path.exists(self._path):
            try:
                with open(self._path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                if isinstance(data, dict) and isinstance(data.get('playlists'), list):
                    if not any(p.get('id') == self.FAV_ID for p in data['playlists']):
                        data['playlists'].insert(0, self._default_data()['playlists'][0])
                    return data
            except Exception:
                pass
        data = self._default_data()
        self._save_unlocked(data)
        return data

    def _save_unlocked(self, data=None):
        tmp = self._path + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump(data if data is not None else self._data, f, ensure_ascii=False, indent=2)
        os.replace(tmp, self._path)

    def _public_track(self, rec):
        t = dict(rec)
        for k in ('download_url', 'headers', 'cookies', 'lyric'):
            t.pop(k, None)
        t['has_lyric'] = bool((rec.get('lyric') or '').strip()) or bool(rec.get('has_lyric'))
        return t

    def list_playlists(self, include_tracks=False):
        with self._lock:
            out = []
            for p in self._data['playlists']:
                item = {
                    'id': p['id'],
                    'name': p['name'],
                    'system': bool(p.get('system', False)),
                    'created_at': p.get('created_at', 0),
                    'count': len(p.get('tracks', [])),
                }
                if include_tracks:
                    item['tracks'] = [self._public_track(r) for r in p.get('tracks', [])]
                out.append(item)
            return out

    def get_playlist(self, pid):
        with self._lock:
            for p in self._data['playlists']:
                if p['id'] == pid:
                    return {
                        'id': p['id'],
                        'name': p['name'],
                        'system': bool(p.get('system', False)),
                        'created_at': p.get('created_at', 0),
                        'count': len(p.get('tracks', [])),
                        'covers': [r.get('cover_url') for r in p.get('tracks', []) if r.get('cover_url')][:4],
                        'tracks': [self._public_track(r) for r in p.get('tracks', [])],
                    }
        return None

    def export_all(self):
        with self._lock:
            return json.loads(json.dumps(self._data, ensure_ascii=False))

    def replace_all(self, playlists_list):
        if not isinstance(playlists_list, list):
            return
        with self._lock:
            pls = list(playlists_list)
            if not any(p.get('id') == self.FAV_ID for p in pls):
                pls.insert(0, self._default_data()['playlists'][0])
            self._data = {'playlists': pls}
            self._save_unlocked()

    def import_backup(self, payload):
        pls = payload.get('playlists') if isinstance(payload, dict) else None
        if not isinstance(pls, list):
            raise ValueError('无效的歌单备份文件格式')
        imported_playlists = 0
        imported_tracks = 0
        with self._lock:
            by_id = {p['id']: p for p in self._data['playlists']}
            by_name = {p['name']: p for p in self._data['playlists']}
            for src_pl in pls:
                if not isinstance(src_pl, dict):
                    continue
                name = (src_pl.get('name') or '').strip()
                tracks = [t for t in (src_pl.get('tracks') or []) if isinstance(t, dict) and t.get('track_id') and t.get('song_name')]
                if not name:
                    continue
                target = by_id.get(self.FAV_ID) if src_pl.get('id') == self.FAV_ID else by_name.get(name)
                if target is None:
                    new_pl = {
                        'id': 'pl_' + uuid.uuid4().hex[:10],
                        'name': name[:60],
                        'system': False,
                        'created_at': int(time.time()),
                        'tracks': [],
                    }
                    self._data['playlists'].append(new_pl)
                    by_name[new_pl['name']] = new_pl
                    target = new_pl
                    imported_playlists += 1
                existing = {r.get('track_id') for r in target['tracks']}
                for r in tracks:
                    if r['track_id'] not in existing:
                        target['tracks'].append(r)
                        existing.add(r['track_id'])
                        imported_tracks += 1
            self._save_unlocked()
        return imported_playlists, imported_tracks

    def get_favorite_ids(self):
        with self._lock:
            for p in self._data['playlists']:
                if p['id'] == self.FAV_ID:
                    return [r.get('track_id') for r in p.get('tracks', []) if r.get('track_id')]
        return []

    def get_favorite_tracks(self):
        with self._lock:
            for p in self._data['playlists']:
                if p['id'] == self.FAV_ID:
                    return [dict(r) for r in p.get('tracks', [])]
        return []

    def find_track_record(self, track_id, pid=None):
        with self._lock:
            for p in self._data['playlists']:
                if pid and p['id'] != pid:
                    continue
                for r in p.get('tracks', []):
                    if r.get('track_id') == track_id:
                        return dict(r)
        return None

    def update_track_record(self, track_id, updates: dict):
        with self._lock:
            changed = False
            for p in self._data['playlists']:
                for r in p.get('tracks', []):
                    if r.get('track_id') == track_id:
                        r.update(updates)
                        changed = True
            if changed:
                self._save_unlocked()

    def create_playlist(self, name, tracks=None):
        name = (name or '').strip()
        if not name:
            raise ValueError('歌单名称不能为空')
        pid = 'pl_' + uuid.uuid4().hex[:10]
        deduped = []
        seen = set()
        for r in (tracks or []):
            tid = r.get('track_id')
            if tid and tid not in seen:
                seen.add(tid)
                deduped.append(r)
        pl = {
            'id': pid,
            'name': name[:60],
            'system': False,
            'created_at': int(time.time()),
            'tracks': deduped,
        }
        with self._lock:
            self._data['playlists'].append(pl)
            self._save_unlocked()
        return self.get_playlist(pid)

    def rename_playlist(self, pid, name):
        name = (name or '').strip()
        if not name:
            raise ValueError('歌单名称不能为空')
        with self._lock:
            for p in self._data['playlists']:
                if p['id'] == pid:
                    if p.get('system'):
                        raise ValueError('系统歌单不能重命名')
                    p['name'] = name[:60]
                    self._save_unlocked()
                    return True
        return False

    def delete_playlist(self, pid):
        with self._lock:
            for i, p in enumerate(self._data['playlists']):
                if p['id'] == pid:
                    if p.get('system'):
                        raise ValueError('系统歌单不能删除')
                    self._data['playlists'].pop(i)
                    self._save_unlocked()
                    return True
        return False

    def add_tracks(self, pid, records):
        added = 0
        with self._lock:
            for p in self._data['playlists']:
                if p['id'] == pid:
                    existing = {r.get('track_id') for r in p['tracks']}
                    for rec in records:
                        tid = rec.get('track_id')
                        if not tid or tid in existing:
                            continue
                        p['tracks'].append(rec)
                        existing.add(tid)
                        added += 1
                    if added:
                        self._save_unlocked()
                    return added, len(p['tracks'])
        return None, 0

    def remove_track(self, pid, track_id):
        with self._lock:
            for p in self._data['playlists']:
                if p['id'] == pid:
                    before = len(p['tracks'])
                    p['tracks'] = [r for r in p['tracks'] if r.get('track_id') != track_id]
                    if len(p['tracks']) != before:
                        self._save_unlocked()
                        return True, len(p['tracks'])
                    return False, len(p['tracks'])
        return None, 0

    def toggle_favorite(self, record=None, track_id=None):
        tid = track_id or (record.get('track_id') if record else None)
        if not tid:
            raise ValueError('缺少曲目信息')
        with self._lock:
            fav = next((p for p in self._data['playlists'] if p['id'] == self.FAV_ID), None)
            if fav is None:
                return False, 0
            idx = next((i for i, r in enumerate(fav['tracks']) if r.get('track_id') == tid), -1)
            if idx >= 0:
                fav['tracks'].pop(idx)
                self._save_unlocked()
                return False, len(fav['tracks'])
            if record is None:
                raise ValueError('曲目已过期，无法收藏')
            fav['tracks'].insert(0, record)
            self._save_unlocked()
            return True, len(fav['tracks'])


class HistoryStore:
    def __init__(self, path, max_items=100):
        self._path = path
        self._max = max_items
        self._lock = threading.Lock()
        self._items = self._load()

    def _load(self):
        if os.path.exists(self._path):
            try:
                with open(self._path, 'r', encoding='utf-8') as f:
                    d = json.load(f)
                if isinstance(d, list):
                    return d
            except Exception:
                pass
        return []

    def _save_unlocked(self):
        tmp = self._path + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump(self._items, f, ensure_ascii=False, indent=2)
        os.replace(tmp, self._path)

    def list(self):
        with self._lock:
            out = []
            for r in self._items:
                t = dict(r)
                for k in ('download_url', 'headers', 'cookies', 'lyric'):
                    t.pop(k, None)
                out.append(t)
            return out

    def find(self, track_id):
        with self._lock:
            for r in self._items:
                if r.get('track_id') == track_id:
                    return dict(r)
        return None

    def record(self, rec):
        tid = rec.get('track_id')
        if not tid:
            return
        entry = dict(rec)
        entry['played_at'] = int(time.time())
        with self._lock:
            self._items = [x for x in self._items if x.get('track_id') != tid]
            self._items.insert(0, entry)
            self._items = self._items[:self._max]
            self._save_unlocked()

    def clear(self):
        with self._lock:
            self._items = []
            self._save_unlocked()

    def replace_all(self, items):
        if not isinstance(items, list):
            return
        with self._lock:
            self._items = list(items)[:self._max]
            self._save_unlocked()


PLAYLISTS = PlaylistStore(PLAYLISTS_FILE)
HISTORY = HistoryStore(HISTORY_FILE)


# ---------------------------------------------------------------------------
# musicdl streaming search & smart concurrent multi-source resolver
# ---------------------------------------------------------------------------
class _NullProgress:
    def add_task(self, *a, **k): return 0
    def update(self, *a, **k): pass
    def advance(self, *a, **k): pass
    def __getattr__(self, _): return lambda *a, **k: None


def _safe_search(client, keyword, url, bucket, progress):
    try:
        kwargs = {
            'keyword': keyword,
            'search_url': url,
            'request_overrides': {},
            'song_infos': bucket,
            'progress': progress,
        }
        fn = inspect.unwrap(client._search)
        if 'progress_id' in inspect.signature(fn).parameters:
            kwargs['progress_id'] = 0
        client._search(**kwargs)
    except Exception as err:
        app.logger.warning('search failed for %s: %s', getattr(client, 'source', '?'), err)


def _flatten_song_infos(items):
    out = []
    for item in items:
        if _is_playable_song_info(item):
            out.append(item)
        eps = getattr(item, 'episodes', None)
        if isinstance(eps, list):
            for ep in eps:
                if _is_playable_song_info(ep):
                    out.append(ep)
    return out


def _drain(buckets, cursors, source, seen, lock, emit):
    emitted = 0
    for i, bucket in enumerate(buckets):
        while cursors[i] < len(bucket):
            raw_info = bucket[cursors[i]]
            cursors[i] += 1
            for song_info in _flatten_song_infos([raw_info]):
                try:
                    ident = f"{source}:{getattr(song_info, 'identifier', None)}:{getattr(song_info, 'song_name', '')}"
                    with lock:
                        if ident in seen:
                            continue
                        seen.add(ident)
                    _, payload = REGISTRY.add_song_info(song_info, source)
                    emit('result', payload)
                    emitted += 1
                except Exception:
                    continue
    return emitted


_KUWO_EXPIRED_VOICE_RIDS = {'399760698'}
_MIGU_KEY = b'Jk8qzuePiJ1qE3mDYhLQ3T73DtDoAhLP'
_MIGU_HDRS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Origin': 'https://h5.nf.migu.cn',
    'Referer': 'https://h5.nf.migu.cn/',
    'ua': 'Android_migu',
    'version': '6.8.8',
    'channel': '014021I',
    'subchannel': '014021I',
}


# Outer jobs must not occupy worker slots used by their own child jobs.
_LOOKUP_POOL = ThreadPoolExecutor(max_workers=10, thread_name_prefix='attune-lookup')
_DIRECT_POOL = ThreadPoolExecutor(max_workers=5, thread_name_prefix='attune-id')
_PROBE_POOL = ThreadPoolExecutor(max_workers=10, thread_name_prefix='attune-probe')
_RESOLVE_POOL = ThreadPoolExecutor(max_workers=28, thread_name_prefix='attune-res')
_ALT_POOL = ThreadPoolExecutor(max_workers=20, thread_name_prefix='attune-alt')

_PLATFORM_WEIGHTS = {
    'QQMusicClient':      36,
    'NeteaseMusicClient': 40,
    'KugouMusicClient':   26,
    'SodaMusicClient':    30,
    'KuwoMusicClient':    14,
    'BodianMusicClient':  12,
    'MiguMusicClient':    -12,
}

_LIVE_VERSION_RE = re.compile(
    r'(live|现场|演唱会|音乐节|声生不息|天赐的声音|我是歌手|歌手\s*20\d\d|跨年|晚会|综艺|合唱版|unplugged|巡回|巡演)',
    re.I,
)
_NON_STUDIO_ALT_RE = re.compile(
    r'(原唱|致敬|模仿|试听|伴唱|清唱|教学|变速|倍速|重制|改编|dj|remix|串烧|加速|降调|0\.8x|1\.2x|慢摇|弹唱|吉他版|钢琴版|纯音乐|伴奏|翻唱|cover|饭制|铃声|彩铃|片段|高潮版|电音|舞曲|女声版|男声版|烟嗓|童声|口哨|八音盒|小提琴|唢呐|古筝|笛子|二胡|戏腔|剪辑)',
    re.I,
)
_QQ_STREAM_MID_RE = re.compile(
    r'/(?:C400|C600|M500|M800|F000|A000|RS01|AI00|Q000|Q001|O600|O800)([0-9A-Za-z]{12,16})\.',
)
_QUALITY_TIER_LABELS = {
    'standard': '标准',
    'high':     '高品质',
    'lossless': '无损格式',
    'hires':    'Hi-Res',
    'unknown':  '待确认',
}

_ARTIST_ALIAS_GROUPS = (
    ('周杰伦', 'jaychou', 'jay'),
    ('林俊杰', 'jjlin', 'jj'),
    ('陈奕迅', 'easonchan', 'eason'),
    ('陶喆', 'davidtao'),
    ('孙燕姿', 'stefaniesun'),
    ('邓紫棋', 'gem', 'gem邓紫棋', '邓紫棋gem'),
    ('方大同', 'khalilfong'),
    ('五月天', 'mayday'),
    ('王菲', 'fayewong'),
    ('王力宏', 'leehomwang', 'wangleehom'),
    ('张学友', 'jackycheung'),
    ('张国荣', 'lesliecheung'),
    ('蔡依林', 'jolintsai'),
    ('莫文蔚', 'karenmok'),
    ('王嘉尔', 'jacksonwang'),
    ('沙一汀', '沙一汀el'),
    ('弹壳', '弹壳danko', 'danko'),
    ('颜人中', 'enzoyan'),
    ('告五人', 'accusefive'),
    ('草东没有派对', 'nopartyforcaodong'),
    ('周深', 'charliezhou'),
    ('薛之谦', 'jokerxue'),
    ('张杰', 'jasonzhang'),
    ('华晨宇', 'huachenyu'),
    ('李荣浩', 'lironghao'),
    ('伍佰', 'wubai', '伍佰chinablue'),
    ('beyond', '黄家驹'),
    ('买辣椒也用券', '冯沁苑'),
    ('单依纯', 'shanyichun'),
    ('苏打绿', 'sodagreen', '鱼丁糸'),
    ('田馥甄', 'hebe', 'hebetien'),
)
_ARTIST_ALIAS_MAP = {}
for _grp_idx, _grp in enumerate(_ARTIST_ALIAS_GROUPS):
    for _al in _grp:
        _ARTIST_ALIAS_MAP[re.sub(r'[^\w\u4e00-\u9fff]+', '', _al.lower())] = f'g{_grp_idx}'


def _split_artist_tokens(raw_artist):
    s = _unescape_meta(str(raw_artist or ''))
    s = _to_simplified_zh(s) if '_to_simplified_zh' in globals() else s
    if not s or s.strip() in ('未知艺人', '本地音乐', '群星', 'Various Artists'):
        return []
    parts = re.split(r'[/,&、，·;；]|\b(?:feat|ft)\.?\b', s, flags=re.I)
    tokens = []
    for p in parts:
        clean = re.sub(r'[\(\[（【][^)\]）】]*[\)\]）】]', '', p).strip()
        tok = re.sub(r'[^\w\u4e00-\u9fff]+', '', clean.lower())
        if not tok:
            tok = re.sub(r'[^\w\u4e00-\u9fff]+', '', p.lower())
        if tok:
            tokens.append(tok)
    return tokens


def _artists_compatible(cand_artist, target_artist):
    t_toks = _split_artist_tokens(target_artist)
    c_toks = _split_artist_tokens(cand_artist)
    if not t_toks or not c_toks:
        return True
    t_groups = {_ARTIST_ALIAS_MAP.get(t, t) for t in t_toks}
    c_groups = {_ARTIST_ALIAS_MAP.get(c, c) for c in c_toks}
    if t_groups & c_groups:
        return True
    for t in t_toks:
        for c in c_toks:
            if t == c:
                return True
            if len(t) >= 2 and len(c) >= 2 and (t in c or c in t):
                return True
    return False


def _fmt_bytes(n):
    try:
        b = int(n or 0)
    except Exception:
        return ''
    if b <= 0:
        return ''
    return f'{b / 1048576:.2f} MB'


def _parse_dur_sec(val):
    if isinstance(val, (int, float)):
        return int(round(val)) if val > 0 else 0
    s = str(val or '').strip()
    if not s:
        return 0
    if s.isdigit():
        return int(s)
    parts = s.split(':')
    try:
        if len(parts) == 2:
            return int(parts[0]) * 60 + int(parts[1])
        if len(parts) == 3:
            return int(parts[0]) * 3600 + int(parts[1]) * 60 + int(parts[2])
    except Exception:
        pass
    return 0


def _media_start(chunks):
    """Keep the initial chunks for replay. A transport boundary may split a format header."""
    head = bytearray()
    for chunk in chunks:
        head.extend(chunk)
        # A fixed prefix makes the identifier independent of TCP boundaries.
        if len(head) >= 4096:
            break
    return bytes(head)


def _non_audio_response(headers, prefix=b''):
    mime = (headers.get('Content-Type') or '').partition(';')[0].strip().lower()
    if mime.startswith(('text/', 'image/')) or mime.endswith(('json', 'xml', 'html')):
        return True
    # Some services return a 200 application/octet-stream error document.
    return prefix.lstrip().removeprefix(b'\xef\xbb\xbf').lstrip().startswith((b'<', b'{', b'['))


def _probe_audio_info(url, headers=None, min_bytes=420000, timeout=3.2):
    '''Verify a candidate audio stream is a genuine full track; returns (ok, total_bytes).'''
    if not url or not str(url).startswith('http'):
        return False, 0
    if '923755598.mp3' in url or 'bitrate$48' in url:
        return False, 0
    try:
        hdrs = {'User-Agent': 'Mozilla/5.0', **(headers or {}), 'Range': 'bytes=0-4095', 'Accept-Encoding': 'identity'}
        # Some upstreams ignore Range. Never download a full track just to probe it.
        with requests.get(url, headers=hdrs, timeout=timeout, allow_redirects=True, stream=True) as r:
            if r.status_code not in (200, 206):
                return False, 0
            if _non_audio_response(r.headers):
                return False, 0
            cr = r.headers.get('Content-Range', '').partition('/')[2]
            total = int(cr) if cr.isdigit() else int(r.headers.get('Content-Length') or 0) if r.status_code == 200 else 0
            if 0 < total < min_bytes:
                return False, total
            prefix = _media_start(r.iter_content(chunk_size=4096))[:4096]
            if len(prefix) < 4 or _non_audio_response(r.headers, prefix):
                return False, total
            aq.remember_probe(url, prefix)
            return True, total
    except Exception:
        return False, 0


def _probe_audio_bytes(url, headers=None, min_bytes=420000):
    ok, _ = _probe_audio_info(url, headers=headers, min_bytes=min_bytes)
    return ok


def _studio_version_score(
    cand_title,
    cand_artist,
    cand_album,
    cand_dur,
    target_title,
    target_artist,
    target_dur=0,
    src_id='',
    orig_source='',
    lossless=False,
    quality_tier='high',
    size_bytes=0,
):
    '''Rank candidate tracks so Official Studio Releases on QQ/NetEase/Kugou/Kuwo/Qishui ALWAYS beat Live/DJ/Cover & Migu,
    and HARD-REJECT wrong songs, homonym strangers, and cover impostors.'''
    raw_ct = _unescape_meta(str(cand_title or ''))
    raw_ca = _unescape_meta(str(cand_artist or ''))
    raw_alb = _unescape_meta(str(cand_album or ''))
    raw_tt = _unescape_meta(str(target_title or ''))
    raw_ta = _unescape_meta(str(target_artist or ''))

    has_target_artist = bool(raw_ta and raw_ta.strip() not in ('未知艺人', '本地音乐', ''))
    primary_ta = re.split(r'[/,&、，]', raw_ta)[0].strip() if has_target_artist else ''
    nt = _norm_lyric_token(_to_simplified_zh(raw_tt) if '_to_simplified_zh' in globals() else raw_tt)
    ct = _norm_lyric_token(_to_simplified_zh(raw_ct) if '_to_simplified_zh' in globals() else raw_ct)
    nt_bare = _norm_lyric_token(re.sub(r'[\(\[（【][^)\]）】]*[\)\]）】]', '', _to_simplified_zh(raw_tt) if '_to_simplified_zh' in globals() else raw_tt))
    ct_bare = _norm_lyric_token(re.sub(r'[\(\[（【][^)\]）】]*[\)\]）】]', '', _to_simplified_zh(raw_ct) if '_to_simplified_zh' in globals() else raw_ct))

    na = _norm_lyric_token(_to_simplified_zh(primary_ta) if '_to_simplified_zh' in globals() else primary_ta)
    artist_ok = _artists_compatible(raw_ca, raw_ta) if has_target_artist else True

    sc = 0
    if nt and ct:
        if ct == nt:
            sc += 85
        elif nt_bare and ct_bare and ct_bare == nt_bare:
            sc += 74
        elif nt_bare and ct_bare and len(nt_bare) >= 2 and (
            (nt_bare in ct_bare and len(ct_bare) <= len(nt_bare) + 8)
            or (len(ct_bare) >= 2 and ct_bare in nt_bare and len(nt_bare) <= len(ct_bare) + 6)
        ):
            sc += 38
        else:
            sc -= 220

    if has_target_artist:
        if raw_ca and raw_ca.strip() not in ('未知艺人', ''):
            if artist_ok:
                sc += 75
            else:
                sc -= 240  # Hard-reject wrong artist / cover uploader!
        else:
            sc -= 90

    # Classic cover upload trap: "太阳之子周杰伦" by "Jcc", or "晴天 (原唱 周杰伦)" by cover singer
    if na and na in ct_bare and not artist_ok:
        sc -= 260
    if '原唱' in raw_ct and '原唱' not in raw_tt:
        sc -= 240

    # Official Studio Release vs Live / DJ / Remix / Cover
    target_wants_live = bool(_LIVE_VERSION_RE.search(raw_tt))
    target_wants_alt = bool(_NON_STUDIO_ALT_RE.search(raw_tt))
    cand_is_live = bool(_LIVE_VERSION_RE.search(raw_ct) or _LIVE_VERSION_RE.search(raw_alb))
    cand_is_alt = bool(_NON_STUDIO_ALT_RE.search(raw_ct) or _NON_STUDIO_ALT_RE.search(raw_alb))
    if cand_is_alt and not target_wants_alt:
        sc -= 160
    elif cand_is_live and not target_wants_live:
        sc -= 68
    else:
        sc += 28
        if raw_alb and raw_alb not in ('单曲', 'NULL', 'null', '—'):
            sc += 6

    # Duration alignment (critical for matching exact album edition!)
    cdur = _parse_dur_sec(cand_dur)
    tdur = _parse_dur_sec(target_dur)
    if 0 < cdur < 48 and (tdur == 0 or tdur >= 60):
        sc -= 140  # ringtone / 30s VIP preview
    elif tdur > 30 and cdur > 30:
        diff = abs(cdur - tdur)
        if diff <= 6:
            sc += 28
        elif diff <= 15:
            sc += 12
        elif diff > 28:
            sc -= 55

    # Prefer NetEase, QQ, Soda and Kugou among equivalent editions.
    sc += _PLATFORM_WEIGHTS.get(src_id, 4)
    if src_id and src_id == orig_source and src_id != 'MiguMusicClient':
        sc += 10

    # Quality tier preference
    if quality_tier == 'hires':
        sc += 16 if lossless else -4
    elif quality_tier == 'lossless':
        sc += 20 if lossless else -4
    elif quality_tier == 'standard':
        sc += 6 if not lossless else 0
    else:
        sc += 12 if (not lossless) else 6
    if 0 < int(size_bytes or 0) < 900_000:
        sc -= 65

    return sc


def _race_musicdl_parsers(client, search_result, parser_names, quality='high', timeout=3.8, min_bytes=420000):
    '''Concurrently race selected musicdl parser methods with request_overrides={} (never pass timeout inside overrides!).'''
    want_lossless = quality in ('lossless', 'hires')
    avail = [(name, getattr(client, name, None)) for name in parser_names]
    avail = [(n, fn) for n, fn in avail if callable(fn)]
    if not avail:
        return None

    def _run_one(name, fn):
        try:
            si = fn(search_result, {})
            if not si:
                return None
            url = str(getattr(si, 'download_url', '') or '').strip()
            if not url.startswith('http'):
                return None
            ext = str(getattr(si, 'ext', '') or '').lower().lstrip('.')
            if ext in ('', 'null', 'none'):
                ext = 'flac' if '.flac' in url.lower() else ('m4a' if '.m4a' in url.lower() else 'mp3')
            hdrs = getattr(si, 'default_download_headers', None) or getattr(client, 'default_headers', None) or {'User-Agent': 'Mozilla/5.0'}
            ok, total_b = _probe_audio_info(url, headers=hdrs, min_bytes=min_bytes, timeout=2.8)
            if not ok:
                return None
            ext, is_ll, tier = aq.stream_fields(url, ext)
            return {
                'url': url,
                'ext': ext,
                'lossless': is_ll,
                'size_bytes': total_b,
                'file_size': _fmt_bytes(total_b),
                'headers': dict(hdrs),
                'quality_tier': tier,
                'parser': name,
            }
        except Exception:
            return None

    futs = [_PROBE_POOL.submit(_run_one, n, fn) for n, fn in avail]
    best = None
    try:
        for fut in as_completed(futs, timeout=timeout):
            try:
                res = fut.result()
            except Exception:
                continue
            if not res:
                continue
            if best is None or aq.preference(res, quality) > aq.preference(best, quality):
                best = res
            if best['quality_tier'] == quality:
                break
    except Exception:
        pass
    for f in futs:
        if not f.done():
            f.cancel()
    return best


def _direct_qq_vkeys_url(mid, quality='high', song_id='', strict_tier=False):
    '''Sub-second (~0.35s) QQ Music official CDN URL (C400/M800/F000/RS01/Q000) with exact songmid verification!'''
    ident = str(mid or song_id or '').strip()
    if not ident:
        return None
    is_num_id = ident.isdigit()
    if strict_tier:
        q_order = (14, 11) if quality == 'hires' else ((10,) if quality == 'lossless' else ((4,) if quality == 'standard' else (8, 9)))
    else:
        q_order = (14, 11, 10, 8) if quality == 'hires' else ((10, 14, 8) if quality == 'lossless' else ((4, 8) if quality == 'standard' else (8, 9, 4, 10)))
    hdrs = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36', 'Referer': 'https://y.qq.com/'}
    best = None
    for index, q in enumerate(q_order):
        # Try the second encoding for the same ID when the first URL has
        # silently downgraded. Do not wait on the whole ladder for playback.
        if best and index >= 2:
            break
        try:
            q_params = {'id': ident, 'quality': q} if is_num_id else {'mid': ident, 'quality': q}
            r = requests.get(
                'https://api.vkeys.cn/music/tencent/song/link',
                params=q_params,
                headers={'User-Agent': hdrs['User-Agent']},
                timeout=1.2 if best else 3.2,
                verify=False,
            )
            if r.status_code != 200:
                continue
            d = (r.json() or {}).get('data') or {}
            url = str(d.get('url') or '').strip()
            if not url.startswith('http'):
                continue
            ok, total_b = _probe_audio_info(url, headers=hdrs, min_bytes=350000, timeout=2.5)
            if not ok:
                continue
            low_u = url.lower()
            ext = next((fmt for fmt in ('flac','ape','m4a','ogg') if '.' + fmt in low_u), 'mp3')
            ext, is_ll, tier = aq.stream_fields(url, ext)
            if strict_tier and tier != quality:
                continue
            candidate = {
                'url': url,
                'ext': ext,
                'lossless': is_ll,
                'size_bytes': total_b,
                'file_size': _fmt_bytes(total_b),
                'headers': hdrs,
                'quality_tier': tier,
                'quality_label': _QUALITY_TIER_LABELS.get(tier, '待确认'),
            }
            if tier == quality or quality == 'standard' or (quality == 'high' and tier == 'unknown'):
                return candidate
            if not best or aq.preference(candidate, quality) > aq.preference(best, quality):
                best = candidate
        except Exception:
            continue
    return best


def _direct_qq_turbo_records(keyword, limit=4, quality='high', target_song='', target_artist='', target_dur=0, *, catalog_page=0):
    """Use the official catalogue for search. Resolve playback separately."""
    out = []
    hdrs = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36', 'Referer': 'https://y.qq.com/'}
    try:
        def _search_qq_vkeys():
            r2 = requests.get(
                'https://api.vkeys.cn/v2/music/tencent',
                params={'word': keyword, 'page': catalog_page or 1, 'num': limit if catalog_page else max(8, limit * 2)},
                headers={'User-Agent': hdrs['User-Agent']},
                timeout=2.6,
            )
            res_list = []
            if r2.status_code == 200:
                for v in ((r2.json() or {}).get('data') or []):
                    if isinstance(v, dict) and v.get('mid'):
                        res_list.append({
                            'songmid': v.get('mid'),
                            'songid': v.get('id'),
                            'songname': v.get('song') or '',
                            'singer': [{'name': x.strip()} for x in re.split(r'[/、,]', str(v.get('singer') or '')) if x.strip()],
                            'albumname': v.get('album') or '',
                            'albummid': '',
                            'cover': v.get('cover') or '',
                            'interval': _parse_dur_sec(v.get('time') or 0),
                        })
            return res_list

        if catalog_page:
            items = qq_catalogue(keyword, limit, catalog_page)
        else:
            items = []
            jobs = [_RESOLVE_POOL.submit(qq_catalogue, keyword, max(10, limit * 2 + 4)),
                    _RESOLVE_POOL.submit(_search_qq_vkeys)]
            try:
                for job in as_completed(jobs, timeout=2.8):
                    if not job.exception() and job.result():
                        items = job.result()
                        break
            except TimeoutError:
                pass
        if not items:
            return out

        strict_target = bool(target_song)
        t_song = target_song or keyword
        t_art = target_artist or ''
        ranked = []
        seen_mids = set()
        for it in items:
            mid = str(it.get('songmid') or it.get('mid') or '').strip()
            sname = _safe_str(it.get('songname') or it.get('title') or it.get('name'))
            if not mid or not sname or mid in seen_mids:
                continue
            seen_mids.add(mid)
            sart = ' / '.join(_safe_str(s.get('name')) for s in (it.get('singer') or []) if isinstance(s, dict) and s.get('name')) or '未知艺人'
            alb = it.get('album') if isinstance(it.get('album'), dict) else {}
            salb = _clean_album_name(it.get('albumname') or alb.get('name') or alb.get('title') or '')
            alb_mid = str(it.get('albummid') or alb.get('mid') or '')
            dur = int(it.get('interval') or 0)
            if 0 < dur < 38 and (target_dur == 0 or target_dur >= 60):
                continue
            pre_sc = _studio_version_score(sname, sart, salb, dur, t_song, t_art, target_dur, 'QQMusicClient', quality_tier=quality)
            if strict_target and pre_sc < 45:
                continue
            ranked.append((pre_sc, it, mid, sname, sart, salb, alb_mid, dur))
        ranked.sort(key=lambda x: -x[0])
        if not ranked:
            return out

        if catalog_page:
            return [_catalog_entry('QQMusicClient', mid, title, artist, album, dur,
                                   it.get('cover') or (f'https://y.qq.com/music/photo_new/T002R500x500M000{aid}.jpg' if aid else ''),
                                   qq_song_id=str(it.get('songid') or it.get('id') or ''))
                    for _, it, mid, title, artist, album, aid, dur in ranked[:limit]]

        def _resolve_item(tup):
            _, it, mid, sname, sart, salb, alb_mid, dur = tup
            parsed = _direct_qq_vkeys_url(mid, quality=quality, song_id=str(it.get('songid') or it.get('id') or ''))
            if not parsed:
                return None
            cover = it.get('cover') or (f'https://y.qq.com/music/photo_new/T002R500x500M000{alb_mid}.jpg' if alb_mid else '')
            return {
                'track_id': f'QQMusicClient:{mid}',
                'identifier': mid,
                'qq_song_id': str(it.get('songid') or it.get('id') or ''),
                'song_name': sname,
                'singers': sart,
                'album': salb,
                'duration_sec': dur,
                'duration': f'{dur//60}:{dur%60:02d}' if dur > 0 else '—',
                'source': 'QQ',
                'source_id': 'QQMusicClient',
                'source_label': 'QQ音乐',
                'ext': parsed['ext'],
                'lossless': parsed['lossless'],
                'file_size': parsed['file_size'],
                'file_size_bytes': parsed['size_bytes'],
                'quality_tier': parsed['quality_tier'],
                'quality_label': parsed.get('quality_label') or _QUALITY_TIER_LABELS.get(parsed['quality_tier'], '待确认'),
                'cover_url': cover,
                'download_url': parsed['url'],
                'headers': parsed['headers'],
                'cookies': {},
                'lyric': '',
            }

        cand_slice = ranked[: min(len(ranked), max(2, limit))]
        futs = [_RESOLVE_POOL.submit(_resolve_item, tup) for tup in cand_slice]
        try:
            for fut in as_completed(futs, timeout=3.8):
                try:
                    rec = fut.result()
                except Exception:
                    continue
                if rec:
                    out.append(rec)
                    if len(out) >= limit:
                        break
        except Exception:
            pass
    except Exception:
        pass
    return out


def _direct_netease_gdstudio_url(sid, quality='high'):
    '''Sub-second (~0.4s) NetEase audio URL lookup via GDStudio mirror (supports 128k/320k/FLAC/Hi-Res!).'''
    br_order = {'hires': (999, 740, 320), 'lossless': (740, 999, 320),
                'standard': (128, 320), 'high': (320, 740, 128)}[quality]
    best = None
    for br in br_order:
        if best and br <= 320:
            break
        try:
            r = requests.get(
                'https://music-api.gdstudio.xyz/api.php',
                params={'types': 'url', 'source': 'netease', 'id': str(sid), 'br': br},
                headers={'User-Agent': 'Mozilla/5.0'},
                timeout=1.2 if best else 3.2,
                verify=False,
            )
            if r.status_code != 200:
                continue
            jd = r.json() or {}
            url = str(jd.get('url') or '').strip()
            if not url.startswith('http'):
                continue
            ok, total_b = _probe_audio_info(url, headers={'User-Agent': 'Mozilla/5.0', 'Referer': 'https://music.163.com/'}, min_bytes=350000, timeout=2.5)
            if not ok:
                continue
            ext, is_ll, tier = aq.stream_fields(url, 'flac' if '.flac' in url.lower() else 'mp3', jd.get('br'))
            candidate = {
                'url': url,
                'ext': ext,
                'lossless': is_ll,
                'size_bytes': total_b,
                'file_size': _fmt_bytes(total_b),
                'headers': {'User-Agent': 'Mozilla/5.0', 'Referer': 'https://music.163.com/'},
                'quality_tier': tier,
            }
            if tier == quality or quality in ('standard', 'high'):
                return candidate
            if not best or aq.preference(candidate, quality) > aq.preference(best, quality):
                best = candidate
        except Exception:
            continue
    return best


def _direct_netease_id_url(sid, song_obj=None, quality='high', strict_tier=False):
    '''Fast NetEase stream resolver by exact numeric song ID across 4 quality tiers!'''
    sid = str(sid or '').strip()
    if not sid or not sid.isdigit():
        return None
    hdrs = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36', 'Referer': 'https://music.163.com/'}
    want_ll = quality in ('lossless', 'hires')

    # Fast path for standard / high: check direct NetEase outer MP3 CDN (~0.25s, ~6-11 MB) first so playback starts instantaneously!
    if not want_ll:
        outer = f'https://music.163.com/song/media/outer/url?id={sid}.mp3'
        ok, total_b = _probe_audio_info(outer, headers=hdrs, min_bytes=350000, timeout=2.2)
        if ok:
            ext, is_ll, tier = aq.stream_fields(outer, 'mp3')
            if tier == quality:
                return {
                    'url': outer, 'ext': 'mp3', 'lossless': False,
                    'size_bytes': total_b, 'file_size': _fmt_bytes(total_b),
                    'headers': hdrs, 'quality_tier': tier,
                    'quality_label': _QUALITY_TIER_LABELS.get(tier, '待确认'),
                }

    s_dict = dict(song_obj) if isinstance(song_obj, dict) else {'id': int(sid)}
    s_dict.setdefault('id', int(sid) if sid.isdigit() else sid)
    cli = MANAGER.client('NeteaseMusicClient', search_size=4)
    ne_parsers = (
        ('_parsewithbileizhenapi', '_parsewithjfjtapi', '_parsewithbyfunsapi', '_parsewithxcvtsapi')
        if want_ll
        else ('_parsewithbyfunsapi', '_parsewithxcvtsapi', '_parsewithjfjtapi', '_parsewithbileizhenapi')
    )
    f_gd = _RESOLVE_POOL.submit(_direct_netease_gdstudio_url, sid, quality)
    f_md = _RESOLVE_POOL.submit(_race_musicdl_parsers, cli, s_dict, ne_parsers, quality, 3.2, 350000)
    parsed = None
    try:
        for f in as_completed([f_gd, f_md], timeout=3.5):
            try:
                res = f.result()
            except Exception:
                continue
            if not res:
                continue
            if strict_tier and res.get('quality_tier') != quality:
                continue
            if parsed is None or aq.preference(res, quality) > aq.preference(parsed, quality):
                parsed = res
            if parsed['quality_tier'] == quality:
                break
    except Exception:
        pass
    if parsed:
        parsed['quality_label'] = _QUALITY_TIER_LABELS.get(parsed.get('quality_tier'), '待确认')
        return parsed
    return None


def _direct_netease_turbo_records(keyword, limit=4, quality='high', target_song='', target_artist='', target_dur=0, *, catalog_page=0):
    '''Ultra-fast (~0.5–1.2s) NetEase Cloud search + exact-ID multi-tier stream resolver (Studio-Original-First!).'''
    out = []
    hdrs = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36', 'Referer': 'https://music.163.com/'}
    try:
        r = requests.post(
            'https://music.163.com/api/cloudsearch/pc',
            data={'s': keyword, 'type': 1, 'limit': str(limit if catalog_page else max(8, limit * 2 + 4)),
                  'offset': (catalog_page - 1) * limit if catalog_page else 0},
            headers=hdrs,
            timeout=(1.5, 2.6) if catalog_page else 3.8,
        )
        if r.status_code != 200:
            return out
        songs = ((r.json() or {}).get('result') or {}).get('songs') or []
        if not songs:
            return out

        strict_target = bool(target_song)
        t_song = target_song or keyword
        t_art = target_artist or ''
        ranked = []
        for s in songs:
            sid = str(s.get('id') or '').strip()
            sname = _safe_str(s.get('name'))
            if not sid or not sname:
                continue
            sart = ' / '.join(_safe_str(a.get('name')) for a in (s.get('ar') or s.get('artists') or []) if a.get('name')) or '未知艺人'
            al = s.get('al') or s.get('album') or {}
            salb = _clean_album_name(al.get('name') or '')
            dur = int(round((s.get('dt') or s.get('duration') or 0) / 1000.0))
            if 0 < dur < 38 and (target_dur == 0 or target_dur >= 60):
                continue
            pre_sc = _studio_version_score(sname, sart, salb, dur, t_song, t_art, target_dur, 'NeteaseMusicClient', quality_tier=quality)
            if strict_target and pre_sc < 45:
                continue
            ranked.append((pre_sc, s, sid, sname, sart, salb, dur, al))
        ranked.sort(key=lambda x: -x[0])
        if not ranked:
            return out

        if catalog_page:
            return [_catalog_entry('NeteaseMusicClient', sid, title, artist, album, dur, al.get('picUrl'))
                    for _, _, sid, title, artist, album, dur, al in ranked[:limit]]

        def _resolve_song(tup):
            _, s, sid, sname, sart, salb, dur, al = tup
            parsed = _direct_netease_id_url(sid, song_obj=s, quality=quality)
            if not parsed:
                return None
            cover = str(al.get('picUrl') or '')
            if cover and 'param=' not in cover:
                cover = cover + '?param=500y500'
            return {
                'track_id': f'NeteaseMusicClient:{sid}',
                'identifier': sid,
                'song_name': sname,
                'singers': sart,
                'album': salb,
                'duration_sec': dur,
                'duration': f'{dur//60}:{dur%60:02d}' if dur > 0 else '—',
                'source': '网易云',
                'source_id': 'NeteaseMusicClient',
                'source_label': '网易云音乐',
                'ext': parsed['ext'],
                'lossless': parsed['lossless'],
                'file_size': parsed['file_size'],
                'file_size_bytes': parsed['size_bytes'],
                'quality_tier': parsed['quality_tier'],
                'quality_label': parsed.get('quality_label') or _QUALITY_TIER_LABELS.get(parsed['quality_tier'], '待确认'),
                'cover_url': cover,
                'download_url': parsed['url'],
                'headers': parsed['headers'],
                'cookies': {},
                'lyric': '',
            }

        cand_slice = ranked[: min(len(ranked), max(2, limit))]
        futs = [_RESOLVE_POOL.submit(_resolve_song, tup) for tup in cand_slice]
        try:
            for fut in as_completed(futs, timeout=4.2):
                try:
                    rec = fut.result()
                except Exception:
                    continue
                if rec:
                    out.append(rec)
                    if len(out) >= limit:
                        break
        except Exception:
            pass
    except Exception:
        pass
    return out


def _direct_kugou_hash_url(it_or_hash, quality='high'):
    '''Sub-second (~0.25s) direct Kugou stream resolver via official m.kugou.com playInfo!'''
    hashes = []
    if isinstance(it_or_hash, dict):
        keys = ('SQFileHash', 'HQFileHash', 'FileHash', 'hash') if quality in ('lossless', 'hires') else (
            ('FileHash', 'hash', 'HQFileHash') if quality == 'standard' else ('HQFileHash', 'FileHash', 'hash', 'SQFileHash')
        )
        for k in keys:
            v = str(it_or_hash.get(k) or '').strip()
            if v and v != '00000000000000000000000000000000' and v not in hashes:
                hashes.append(v)
    else:
        v = str(it_or_hash or '').strip()
        if v:
            hashes.append(v)
    hdrs = {'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15', 'Referer': 'https://m.kugou.com/'}
    for fh in hashes:
        try:
            r = requests.get(
                'https://m.kugou.com/app/i/getSongInfo.php',
                params={'cmd': 'playInfo', 'hash': fh},
                headers=hdrs,
                timeout=3.0,
                verify=False,
            )
            if r.status_code != 200:
                continue
            jd = r.json() or {}
            u = str(jd.get('url') or '').strip()
            if not u.startswith('http'):
                bk = jd.get('backup_url')
                if isinstance(bk, list) and bk:
                    u = str(bk[0] or '').strip()
            if not u.startswith('http'):
                continue
            ok, total_b = _probe_audio_info(u, headers=hdrs, min_bytes=350000, timeout=2.4)
            if not ok:
                continue
            if total_b <= 0:
                total_b = int(jd.get('fileSize') or 0)
            ext = str(jd.get('extName') or '').lower().lstrip('.') or ('flac' if '.flac' in u.lower() else 'mp3')
            br = int(jd.get('bitRate') or 0)
            ext, is_ll, tier = aq.stream_fields(u, ext, br)
            return {
                'url': u,
                'ext': ext,
                'lossless': is_ll,
                'size_bytes': total_b,
                'file_size': _fmt_bytes(total_b),
                'headers': hdrs,
                'quality_tier': tier,
                'quality_label': _QUALITY_TIER_LABELS.get(tier, '待确认'),
                'hash': fh,
                'cover': str(jd.get('album_img') or jd.get('imgUrl') or '').replace('{size}', '400'),
            }
        except Exception:
            continue
    return None


def _direct_kugou_turbo_records(keyword, limit=3, quality='high', target_song='', target_artist='', target_dur=0, *, catalog_page=0):
    '''Fast (~0.45s) Kugou Music official search + direct m.kugou.com stream resolver!'''
    out = []
    try:
        lists = []
        try:
            r = requests.get(
                'https://mobiles.kugou.com/api/v3/search/song',
                params={'format': 'json', 'keyword': keyword, 'page': catalog_page or 1, 'pagesize': limit if catalog_page else max(10, limit * 3), 'showtype': 1},
                headers={'User-Agent': 'Mozilla/5.0'},
                timeout=3.0,
            )
            if r.status_code == 200:
                for x in (((r.json() or {}).get('data') or {}).get('info') or []):
                    lists.append({
                        'SongName': x.get('songname') or x.get('songname_original') or '',
                        'SingerName': x.get('singername') or '',
                        'AlbumName': x.get('album_name') or '',
                        'Duration': x.get('duration') or 0,
                        'FileHash': x.get('hash') or '',
                        'Image': x.get('imgurl') or x.get('album_sizable_cover') or '',
                        'HQFileHash': x.get('320hash') or '',
                        'SQFileHash': x.get('sqhash') or '',
                    })
        except Exception:
            pass

        if not lists and not catalog_page:
            cli = MANAGER.client('KugouMusicClient', search_size=max(6, limit + 3))
            urls = cli._constructsearchurls(keyword=keyword, rule={}, request_overrides={})
            if urls:
                r = requests.get(urls[0], headers=cli.default_search_headers, timeout=3.2, verify=False)
                if r.status_code == 200:
                    lists = ((r.json() or {}).get('data') or {}).get('lists') or []
        if not lists:
            return out

        strict_target = bool(target_song)
        t_song = target_song or keyword
        t_art = target_artist or ''
        ranked = []
        for it in lists[: max(8, limit * 3)]:
            sname = _safe_str(it.get('SongName') or it.get('OriSongName'))
            sart = _safe_str(it.get('SingerName') or '').replace('、', ' / ') or '未知艺人'
            salb = _clean_album_name(it.get('AlbumName') or '')
            dur = int(it.get('Duration') or 0)
            if not sname or (0 < dur < 38 and (target_dur == 0 or target_dur >= 60)):
                continue
            pre_sc = _studio_version_score(sname, sart, salb, dur, t_song, t_art, target_dur, 'KugouMusicClient', quality_tier=quality)
            if strict_target and pre_sc < 45:
                continue
            ranked.append((pre_sc, it, sname, sart, salb, dur))
        ranked.sort(key=lambda x: -x[0])
        if not ranked:
            return out

        def variants(it):
            return {key: it[key] for key in ('FileHash','HQFileHash','SQFileHash') if it.get(key)}

        if catalog_page:
            return [_catalog_entry('KugouMusicClient', it['FileHash'], title, artist, album, dur,
                                   str(it.get('Image') or '').replace('{size}', '400'), kugou_variants=variants(it))
                    for _, it, title, artist, album, dur in ranked[:limit] if it.get('FileHash')]

        def _resolve_kg(tup):
            _, it, sname, sart, salb, dur = tup
            parsed = _direct_kugou_hash_url(it, quality=quality)
            if not parsed:
                return None
            # The recording's base hash is stable across SQ and HQ; the
            # selected encoding hash is not a separate track identity.
            hsh = str(it.get('FileHash') or parsed.get('hash') or it.get('HQFileHash') or '')
            cover = parsed.get('cover') or str(it.get('Image') or '').replace('{size}', '400')
            return {
                'track_id': f'KugouMusicClient:{hsh or make_norm_key(sname, sart)}',
                'identifier': hsh,
                'kugou_variants': variants(it),
                'song_name': sname,
                'singers': sart,
                'album': salb,
                'duration_sec': dur,
                'duration': f'{dur//60}:{dur%60:02d}' if dur > 0 else '—',
                'source': '酷狗',
                'source_id': 'KugouMusicClient',
                'source_label': '酷狗音乐',
                'ext': parsed['ext'],
                'lossless': parsed['lossless'],
                'file_size': parsed['file_size'],
                'file_size_bytes': parsed['size_bytes'],
                'quality_tier': parsed['quality_tier'],
                'quality_label': parsed.get('quality_label') or _QUALITY_TIER_LABELS.get(parsed['quality_tier'], '待确认'),
                'cover_url': cover,
                'download_url': parsed['url'],
                'headers': parsed['headers'],
                'cookies': {},
                'lyric': '',
            }

        futs = [_RESOLVE_POOL.submit(_resolve_kg, tup) for tup in ranked[: min(len(ranked), max(3, limit + 1))]]
        try:
            for fut in as_completed(futs, timeout=3.6):
                try:
                    rec = fut.result()
                except Exception:
                    continue
                if rec:
                    out.append(rec)
                    if len(out) >= limit:
                        break
        except Exception:
            pass
    except Exception:
        pass
    return out


def _direct_soda_track_url(track_id):
    '''Direct Qishui (汽水音乐) SSR share-track audio extractor (~0.4s for Qishui playlist tracks!).'''
    tid = str(track_id or '').strip()
    if not tid or not tid.isdigit():
        return None
    hdrs = {'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'}
    try:
        r = requests.get(
            'https://music.douyin.com/qishui/share/track',
            params={'track_id': tid},
            headers=hdrs,
            timeout=3.2,
            verify=False,
        )
        if r.status_code != 200:
            return None
        html = r.text or ''
        urls = re.findall(r'https?:\\?/\\?/[^"\'\s<>]+(?:douyinvod|qishui|bytevcloudcdn|tos-cn)[^"\'\s<>]+', html)
        for raw_u in urls:
            u = raw_u.encode('utf-8').decode('unicode_escape') if '\\u' in raw_u else raw_u.replace('\\/', '/')
            if any(x in u.lower() for x in ('.jpg', '.jpeg', '.png', '.webp', 'avatar', 'cover')):
                continue
            ok, total_b = _probe_audio_info(u, headers=hdrs, min_bytes=350000, timeout=2.5)
            if ok:
                low_u = u.lower()
                ext = 'flac' if '.flac' in low_u else ('m4a' if ('.m4a' in low_u or '.mp4' in low_u) else 'mp3')
                ext, is_ll, tier = aq.stream_fields(u, ext)
                return {
                    'url': u, 'ext': ext, 'lossless': is_ll,
                    'size_bytes': total_b, 'file_size': _fmt_bytes(total_b),
                    'headers': hdrs, 'quality_tier': tier,
                    'quality_label': _QUALITY_TIER_LABELS.get(tier, '待确认'),
                }
    except Exception:
        pass
    return None


def _direct_soda_turbo_records(keyword, limit=2):
    '''Fast Soda (汽水音乐) bounded search wrapper.'''
    out = []
    try:
        cli = MANAGER.client('SodaMusicClient', search_size=max(3, limit + 1))
        urls = cli._constructsearchurls(keyword=keyword, rule={}, request_overrides={})
        if not urls:
            return out
        bucket = []
        t = threading.Thread(target=_safe_search, args=(cli, keyword, urls[0], bucket, _NullProgress()), daemon=True)
        t.start()
        t.join(timeout=2.2)
        for si in _flatten_song_infos(bucket)[:limit]:
            url = str(getattr(si, 'download_url', '') or '').strip()
            if not url.startswith('http'):
                continue
            sname = _safe_str(getattr(si, 'song_name', ''))
            sart = _safe_str(getattr(si, 'singers', '')) or '未知艺人'
            dur = _parse_dur_sec(getattr(si, 'duration', ''))
            ext = str(getattr(si, 'ext', 'mp3') or 'mp3').lower().lstrip('.')
            size_b = int(getattr(si, 'file_size_bytes', 0) or 0)
            out.append({
                'track_id': f"SodaMusicClient:{getattr(si, 'identifier', '') or make_norm_key(sname, sart)}",
                'identifier': str(getattr(si, 'identifier', '') or ''),
                'song_name': sname,
                'singers': sart,
                'album': _clean_album_name(getattr(si, 'album', '')),
                'duration_sec': dur,
                'duration': f'{dur//60}:{dur%60:02d}' if dur > 0 else _safe_str(getattr(si, 'duration', '—')),
                'source': '汽水',
                'source_id': 'SodaMusicClient',
                'source_label': '汽水音乐',
                'ext': ext,
                'lossless': ext in ('flac', 'wav', 'ape'),
                'file_size': _fmt_bytes(size_b) or _safe_str(getattr(si, 'file_size', '')),
                'file_size_bytes': size_b,
                'quality_tier': 'lossless' if ext in ('flac', 'wav') else 'high',
                'cover_url': str(getattr(si, 'cover_url', '') or ''),
                'download_url': url,
                'headers': dict(getattr(si, 'default_download_headers', None) or {'User-Agent': 'Mozilla/5.0'}),
                'cookies': {},
                'lyric': _safe_str(getattr(si, 'lyric', '')),
            })
    except Exception:
        pass
    return out


def _direct_migu_search_records(keyword, limit=10, *, catalog_page=0):
    '''Fast (~1.0s) direct Migu search + official H5 listen-url resolver (full studio MP3/FLAC, zero VIP voice traps!).'''
    out = []
    try:
        r = requests.get(
            'https://c.musicapp.migu.cn/v1.0/content/search_all.do',
            params={'text': keyword, 'pageNo': catalog_page or 1, 'pageSize': limit if catalog_page else max(8, limit + 4), 'isCopyright': 1, 'sort': 1, 'searchSwitch': '{"song":1}'},
            headers=_MIGU_HDRS,
            timeout=(1.5, 2.6) if catalog_page else 5,
        )
        if r.status_code != 200:
            return out
        raw_items = ((r.json().get('songResultData') or {}).get('result') or [])[: limit + 4]
        if not raw_items:
            return out

        if catalog_page:
            for item in raw_items[:limit]:
                cid = item.get('copyrightId')
                if not cid or not item.get('name'):
                    continue
                artist = ' / '.join(a['name'] for a in item.get('singers') or [] if a.get('name'))
                album = (item.get('albums') or [{}])[0].get('name')
                cover = (item.get('imgItems') or [{}])[-1].get('img')
                out.append(_catalog_entry('MiguMusicClient', str(cid), item['name'], artist, album, 0, cover))
            return out

        def _build(it):
            cid = str(it.get('copyrightId') or '').strip()
            content_id = str(it.get('contentId') or '').strip()
            sname = _safe_str(it.get('name'))
            if not cid or not content_id or not sname:
                return None
            fmts = (it.get('rateFormats') or []) + (it.get('newRateFormats') or [])
            # Prefer HQ (320k MP3) or PQ (128k MP3) for instant smooth streaming, SQ (FLAC) if present
            want_order = [('SQ', 'E', 'flac'), ('HQ', '2', 'mp3'), ('PQ', '2', 'mp3')]
            chosen = []
            avail_map = {str(f.get('formatType') or ''): str(f.get('resourceType') or '2') for f in fmts if isinstance(f, dict)}
            for ft, def_rt, ext in want_order:
                if ft in avail_map:
                    chosen.append((ft, avail_map[ft] or def_rt, ext))
            if not chosen:
                chosen = [('PQ', '2', 'mp3')]

            stream_url, ext = '', 'mp3'
            for ft, rt, ex_name in chosen:
                try:
                    lr = requests.get(
                        'https://c.musicapp.migu.cn/strategy/listen-url/h5/v2.4',
                        params={'contentId': content_id, 'copyrightId': cid, 'resourceType': rt, 'netType': '01', 'toneFlag': ft, 'scene': ''},
                        headers={**_MIGU_HDRS, 'birth': 'h5page'},
                        timeout=4,
                    )
                    raw_b = lr.content
                    if raw_b.startswith(b'\xab\xcd\x01') and len(raw_b) > 4:
                        seed = raw_b[3]
                        plain = bytes((b + seed - _MIGU_KEY[i % len(_MIGU_KEY)]) & 0xFF for i, b in enumerate(raw_b[4:]))
                        jd = json.loads(plain.decode('utf-8', errors='ignore'))
                    else:
                        jd = lr.json()
                    u = str(((jd.get('data') or {}).get('url')) or '').strip()
                    if u.startswith('http') and _probe_audio_bytes(u, min_bytes=350000):
                        stream_url, ext = u, ex_name
                        break
                except Exception:
                    continue
            if not stream_url:
                return None
            singers = ' / '.join(a.get('name', '') for a in (it.get('singers') or []) if a.get('name')) or '未知艺人'
            albums = it.get('albums') or []
            album = albums[0].get('name', '') if albums and isinstance(albums[0], dict) else ''
            imgs = it.get('imgItems') or []
            cover = imgs[-1].get('img', '') if imgs and isinstance(imgs[-1], dict) else ''
            return {
                'track_id': f'MiguMusicClient:{cid}',
                'identifier': cid,
                'song_name': sname,
                'singers': singers,
                'album': _clean_album_name(album),
                'duration_sec': 0,
                'duration': '—',
                'source': '咪咕',
                'source_id': 'MiguMusicClient',
                'source_label': '咪咕音乐',
                'ext': ext,
                'lossless': ext == 'flac',
                'file_size': '',
                'cover_url': cover,
                'download_url': stream_url,
                'headers': {'User-Agent': _MIGU_HDRS['User-Agent']},
                'cookies': {},
                'lyric': '',
            }

        with ThreadPoolExecutor(max_workers=6) as ex:
            for rec in ex.map(_build, raw_items):
                if rec:
                    out.append(rec)
                    if len(out) >= limit:
                        break
    except Exception:
        pass
    return out


def _direct_migu_resolve_for_quality(song_name, singers, quality='high', *, exact_id=''):
    '''Resolve a specific quality ('standard' 128k, 'high' 320k, 'lossless' FLAC, 'hires' 24-bit) via Migu Direct.'''
    q = f"{_strip_source_watermark(song_name)} {_strip_source_watermark(singers).split('/')[0].strip()}".strip()
    if not q:
        return None
    want_map = {
        'standard': [('PQ', '2', 'mp3'), ('HQ', '2', 'mp3')],
        'high':     [('HQ', '2', 'mp3'), ('PQ', '2', 'mp3'), ('SQ', 'E', 'flac')],
        'lossless': [('SQ', 'E', 'flac'), ('HQ', '2', 'mp3'), ('PQ', '2', 'mp3')],
        'hires':    [('ZQ', 'E', 'flac'), ('SQ', 'E', 'flac'), ('HQ', '2', 'mp3'), ('PQ', '2', 'mp3')],
    }
    want_order = want_map.get(quality, want_map['high'])
    try:
        r = requests.get(
            'https://c.musicapp.migu.cn/v1.0/content/search_all.do',
            params={'text': q, 'pageNo': 1, 'pageSize': 4, 'isCopyright': 1, 'sort': 1, 'searchSwitch': '{"song":1}'},
            headers=_MIGU_HDRS, timeout=5,
        )
        items = ((r.json().get('songResultData') or {}).get('result') or []) if r.status_code == 200 else []
        want_art = _norm_lyric_token(re.split(r'[/,&、，]', _strip_source_watermark(singers or ''))[0])
        want_tit = _norm_lyric_token(_strip_source_watermark(song_name or ''))
        for it in items[:4]:
            if exact_id and str(it.get('copyrightId') or '').strip() != exact_id:
                continue
            cand_tit = _norm_lyric_token(it.get('name') or '')
            cand_art = _norm_lyric_token(' '.join(str(s.get('name') or '') for s in (it.get('singers') or []) if isinstance(s, dict)))
            # Reject obvious mismatched covers (e.g., uploader "小海" covering "安和桥-宋冬野")!
            if want_art and cand_art and want_art not in cand_art and cand_art not in want_art:
                continue
            if want_tit and cand_tit and want_tit not in cand_tit and cand_tit not in want_tit:
                continue
            cid = str(it.get('copyrightId') or '').strip()
            content_id = str(it.get('contentId') or '').strip()
            if not cid or not content_id:
                continue
            fmts = (it.get('rateFormats') or []) + (it.get('newRateFormats') or [])
            avail = {str(f.get('formatType') or ''): str(f.get('resourceType') or '2') for f in fmts if isinstance(f, dict)}
            for ft, def_rt, ext in want_order:
                rt = avail.get(ft) or def_rt
                if ft not in avail and ft in ('SQ', 'ZQ'):
                    continue
                try:
                    lr = requests.get(
                        'https://c.musicapp.migu.cn/strategy/listen-url/h5/v2.4',
                        params={'contentId': content_id, 'copyrightId': cid, 'resourceType': rt, 'netType': '01', 'toneFlag': ft, 'scene': ''},
                        headers={**_MIGU_HDRS, 'birth': 'h5page'}, timeout=4,
                    )
                    raw_b = lr.content
                    if raw_b.startswith(b'\xab\xcd\x01') and len(raw_b) > 4:
                        seed = raw_b[3]
                        plain = bytes((b + seed - _MIGU_KEY[i % len(_MIGU_KEY)]) & 0xFF for i, b in enumerate(raw_b[4:]))
                        jd = json.loads(plain.decode('utf-8', errors='ignore'))
                    else:
                        jd = lr.json()
                    u = str(((jd.get('data') or {}).get('url')) or '').strip()
                    ok, size = _probe_audio_info(u, min_bytes=300000)
                    if ok:
                        codec, lossless, tier = aq.stream_fields(u, ext)
                        return {'url': u, 'ext': codec, 'headers': {'User-Agent': _MIGU_HDRS['User-Agent']},
                                'identifier': cid, 'quality_tier': tier, 'lossless': lossless,
                                'size_bytes': size, 'file_size': _fmt_bytes(size)}
                except Exception:
                    continue
    except Exception:
        pass
    return None


def _direct_kuwo_resolve_info(rid, dur_sec=0, quality='high', strict_tier=False):
    '''Ultra-fast (~0.23s) Kuwo / Bodian Car-HiFi signed stream resolver across 4 quality tiers!
    Hard-rejects 98KB / rid=399760698 / bitrate<=64 "登录已过期" voice traps!'''
    rid = str(rid or '').replace('MUSIC_', '').strip()
    if not rid or not rid.isdigit() or rid in _KUWO_EXPIRED_VOICE_RIDS:
        return None
    min_bytes = 420000 if (not dur_sec or dur_sec >= 55) else 160000
    if strict_tier:
        br_order = ('2000kflac',) if quality in ('lossless', 'hires') else (('128kmp3',) if quality == 'standard' else ('320kmp3',))
    else:
        br_order = ('2000kflac', '320kmp3') if quality in ('lossless', 'hires') else (('128kmp3', '320kmp3') if quality == 'standard' else ('320kmp3', '128kmp3', '2000kflac'))
    hdrs = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
    for br in br_order:
        try:
            r = requests.get(
                'https://nmobi.kuwo.cn/mobi.s',
                params={
                    'f': 'web',
                    'source': 'kwplayercar_ar_6.0.0.9_B_jiakong_vh.apk',
                    'type': 'convert_url_with_sign',
                    'rid': rid,
                    'br': br,
                    'user': random.randint(10000, 4294967295),
                    'loginUid': random.randint(10000, 4294967295),
                },
                headers=hdrs,
                timeout=3.0,
                verify=False,
            )
            if r.status_code != 200 or not r.text.strip().startswith('{'):
                continue
            d = (r.json() or {}).get('data') or {}
            u = str(d.get('url') or '').strip()
            act_br = int(d.get('bitrate') or 0)
            fmt = str(d.get('format') or '').lower().lstrip('.')
            if not u.startswith('http') or (0 < act_br <= 64) or fmt == 'aac':
                continue
            ok, total_b = _probe_audio_info(u, headers=hdrs, min_bytes=min_bytes, timeout=2.4)
            if not ok:
                continue
            ext = 'flac' if fmt == 'flac' or '.flac' in u.lower() else 'mp3'
            ext, is_ll, tier = aq.stream_fields(u, ext, act_br)
            if strict_tier and tier != quality:
                continue
            return {
                'url': u,
                'ext': ext,
                'lossless': is_ll,
                'size_bytes': total_b,
                'file_size': _fmt_bytes(total_b),
                'headers': hdrs,
                'quality_tier': tier,
                'quality_label': _QUALITY_TIER_LABELS.get(tier, '待确认'),
            }
        except Exception:
            continue

    if strict_tier:
        return None
    # Legacy Kuwo encrypted fallback
    try:
        from musicdl.modules.sources.kuwo import KuwoMusicClientUtils
    except Exception:
        KuwoMusicClientUtils = None
    fmt_order = ('flac', '320kmp3', 'mp3') if quality in ('lossless', 'hires') else (('128kmp3', 'mp3') if quality == 'standard' else ('320kmp3', 'mp3', 'flac'))
    if KuwoMusicClientUtils:
        for fmt in fmt_order:
            try:
                q = f'user=0&corp=kuwo&source=kwplayer_ar_5.1.0.0_B_jiakong_vh.apk&p2p=1&type=convert_url2&sig=0&format={fmt}&rid={rid}'
                enc = KuwoMusicClientUtils.encryptquery(q)
                sr = requests.get('http://mobi.kuwo.cn/mobi.s', params={'f': 'kuwo', 'q': enc}, headers={'User-Agent': 'okhttp/3.10.0'}, timeout=3.5)
                txt = sr.text or ''
                rm = re.search(r'rid=(\d+)', txt)
                bm = re.search(r'bitrate=(\d+)', txt)
                if (rm and rm.group(1) != rid) or (bm and int(bm.group(1)) <= 64):
                    continue
                m = re.search(r'url=(https?://[^\s\r\n]+)', txt)
                if m:
                    u = m.group(1).strip()
                    ok, total_b = _probe_audio_info(u, {'User-Agent': 'okhttp/3.10.0'}, min_bytes=min_bytes, timeout=2.5)
                    if ok:
                        ext = 'flac' if ('flac' in fmt or '.flac' in u.lower()) else 'mp3'
                        ext, is_ll, tier = aq.stream_fields(u, ext)
                        return {
                            'url': u, 'ext': ext, 'lossless': is_ll,
                            'size_bytes': total_b, 'file_size': _fmt_bytes(total_b),
                            'headers': {'User-Agent': 'okhttp/3.10.0'},
                            'quality_tier': tier, 'quality_label': _QUALITY_TIER_LABELS.get(tier, '待确认'),
                        }
            except Exception:
                continue
    return None


def _direct_kuwo_resolve_url(rid, dur_sec=0, quality='high'):
    info = _direct_kuwo_resolve_info(rid, dur_sec=dur_sec, quality=quality)
    if info:
        return info['url'], info['ext']
    return '', 'mp3'


def _direct_kuwo_search_records(keyword, limit=8, quality='high', target_song='', target_artist='', target_dur=0, *, catalog_page=0):
    '''Fast (~0.45s) Kuwo + Bodian parallel search with strict studio title/artist pre-filtering & 4-tier FLAC/Hi-Res support!'''
    out = []
    try:
        def _pull_kw():
            got = []
            try:
                r = requests.get(
                    'https://www.kuwo.cn/search/searchMusicBykeyWord',
                    params=dict(vipver=1, client='kt', ft='music', cluster=0, strategy=2012, all=keyword,
                                encoding='utf8', rformat='json', mobi=1, issubtitle=1, show_copyright_off=1,
                                pn=catalog_page - 1 if catalog_page else 0, rn=limit if catalog_page else max(10, limit+6)),
                    headers={'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'},
                    timeout=2.8,
                )
                if r.status_code == 200:
                    try:
                        data = r.json()
                    except Exception:
                        data = json.loads(r.text.replace("'", '"'))
                    for it in (data.get('abslist') or []):
                        rid = str(it.get('MUSICRID') or it.get('DC_TARGETID') or '').replace('MUSIC_', '').strip()
                        sname = _safe_str(it.get('SONGNAME') or it.get('NAME')).replace('&nbsp;', ' ').strip()
                        sart = _safe_str(it.get('ARTIST')).replace('&nbsp;', ' ').replace('&', ' / ').strip()
                        salbum = _safe_str(it.get('ALBUM')).replace('&nbsp;', ' ').strip()
                        dur = int(float(it.get('DURATION') or 0))
                        pic = str(it.get('web_albumpic_short') or it.get('hts_MVPIC') or '')
                        cover = pic if pic.startswith('http') else (f"https://img4.kuwo.cn/star/albumcover/{pic.replace('120/', '500/', 1)}" if pic else '')
                        if rid and sname:
                            got.append((rid, sname, sart, salbum, dur, cover))
            except Exception:
                pass
            return got

        def _pull_bd():
            got = []
            try:
                bd = MANAGER.client('BodianMusicClient', search_size=max(6, limit + 2))
                b_urls = bd._constructsearchurls(keyword=keyword, rule={}, request_overrides={})
                if b_urls:
                    br = requests.get(b_urls[0], headers=bd.default_search_headers, timeout=2.8, verify=False)
                    if br.status_code == 200:
                        for it in (((br.json() or {}).get('data') or {}).get('resultList') or []):
                            rid = str(it.get('id') or '').strip()
                            sname = _safe_str(it.get('songName') or it.get('name'))
                            sart = _safe_str(it.get('artist') or '').replace('&', ' / ')
                            salbum = _safe_str(it.get('album') or '')
                            dur = int(float(it.get('duration') or 0))
                            cover = str(it.get('albumPic') or it.get('pic') or '')
                            if rid and sname:
                                got.append((rid, sname, sart, salbum, dur, cover))
            except Exception:
                pass
            return got

        if catalog_page:
            return [_catalog_entry('KuwoMusicClient', rid, title, artist, album, dur, cover)
                    for rid, title, artist, album, dur, cover in _pull_kw()[:limit]]

        f_kw = _RESOLVE_POOL.submit(_pull_kw)
        f_bd = _RESOLVE_POOL.submit(_pull_bd)
        norm_cands = []
        for f in (f_bd, f_kw):
            try:
                norm_cands.extend(f.result(timeout=3.0) or [])
            except Exception:
                pass

        if not norm_cands:
            return out

        strict_target = bool(target_song)
        t_song = target_song or keyword
        t_art = target_artist or ''
        ranked = []
        seen_rids = set()
        for rid, sname, sart, salbum, dur, cover in norm_cands:
            if rid in seen_rids or (0 < dur < 38 and (target_dur == 0 or target_dur >= 60)):
                continue
            seen_rids.add(rid)
            pre_sc = _studio_version_score(sname, sart, salbum, dur, t_song, t_art, target_dur, 'KuwoMusicClient', quality_tier=quality)
            if strict_target and pre_sc < 45:
                continue
            ranked.append((pre_sc, rid, sname, sart, salbum, dur, cover))
        ranked.sort(key=lambda x: -x[0])
        if not ranked:
            return out

        def _build(tup):
            _, rid, sname, sart, salbum, dur, cover = tup
            info = _direct_kuwo_resolve_info(rid, dur_sec=dur, quality=quality)
            if not info:
                return None
            return {
                'track_id': f'KuwoMusicClient:{rid}',
                'identifier': rid,
                'song_name': sname,
                'singers': sart or '未知艺人',
                'album': _clean_album_name(salbum),
                'duration_sec': dur,
                'duration': f'{dur//60}:{dur%60:02d}' if dur > 0 else '—',
                'source': '酷我',
                'source_id': 'KuwoMusicClient',
                'source_label': '酷我音乐',
                'ext': info['ext'],
                'lossless': info['lossless'],
                'file_size': info['file_size'],
                'file_size_bytes': info['size_bytes'],
                'quality_tier': info['quality_tier'],
                'quality_label': info['quality_label'],
                'cover_url': cover,
                'download_url': info['url'],
                'headers': info['headers'],
                'cookies': {},
                'lyric': '',
            }

        cand_slice = ranked[: min(len(ranked), max(3, limit + 2))]
        futs = [_RESOLVE_POOL.submit(_build, tup) for tup in cand_slice]
        try:
            for fut in as_completed(futs, timeout=3.8):
                try:
                    rec = fut.result()
                except Exception:
                    continue
                if rec:
                    out.append(rec)
                    if len(out) >= limit:
                        break
        except Exception:
            pass
    except Exception:
        pass
    return out


def _direct_netease_search_records(keyword, limit=8):
    '''Ultra-fast (~0.4s) direct NetEase Cloud search verifying real playable audio URLs.'''
    out = []
    hdrs = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36', 'Referer': 'https://music.163.com/'}
    try:
        r = requests.get(
            'https://music.163.com/api/cloudsearch/pc',
            params={'s': keyword, 'type': 1, 'limit': str(max(6, limit + 4))},
            headers=hdrs,
            timeout=5,
        )
        if r.status_code != 200:
            return out
        songs = (r.json().get('result') or {}).get('songs') or []
        if not songs:
            return out

        def _probe(s):
            sid = str(s.get('id') or '').strip()
            sname = _safe_str(s.get('name'))
            if not sid or not sname:
                return None
            # Quick range probe on outer/url to verify it's real audio (skips VIP 404 HTML!)
            outer = f'https://music.163.com/song/media/outer/url?id={sid}.mp3'
            try:
                pr = requests.get(outer, headers={**hdrs, 'Range': 'bytes=0-15'}, timeout=4, allow_redirects=True)
                ct = (pr.headers.get('Content-Type') or '').lower()
                if pr.status_code not in (200, 206) or ('audio' not in ct and 'octet-stream' not in ct):
                    return None
                final_url = pr.url
            except Exception:
                return None
            sart = ' / '.join(a.get('name', '') for a in (s.get('ar') or s.get('artists') or []) if a.get('name'))
            al = s.get('al') or s.get('album') or {}
            cover = str(al.get('picUrl') or '')
            if cover and 'param=' not in cover:
                cover = cover + '?param=500y500'
            dur = int(round((s.get('dt') or s.get('duration') or 0) / 1000.0))
            return {
                'track_id': f'NeteaseMusicClient:{sid}',
                'identifier': sid,
                'song_name': sname,
                'singers': sart or '未知艺人',
                'album': _clean_album_name(al.get('name') or ''),
                'duration_sec': dur,
                'duration': f'{dur//60}:{dur%60:02d}' if dur > 0 else '—',
                'source': '网易云',
                'source_id': 'NeteaseMusicClient',
                'source_label': '网易云音乐',
                'ext': 'mp3',
                'lossless': False,
                'file_size': '',
                'cover_url': cover,
                'download_url': final_url,
                'headers': hdrs,
                'cookies': {},
                'lyric': '',
            }

        with ThreadPoolExecutor(max_workers=6) as ex:
            for rec in ex.map(_probe, songs[: limit + 4]):
                if rec:
                    out.append(rec)
                    if len(out) >= limit:
                        break
    except Exception:
        pass
    return out


def search_stream(keyword, sources, search_size=DEFAULT_SEARCH_SIZE):
    out = queue.Queue()
    seen_identifiers = set()
    seen_lock = threading.Lock()
    active = {'n': 0}

    def emit(event, data):
        out.put(f'event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n')

    def run_source(source):
        try:
            # Show catalogue results immediately. The same resolver as later
            # pages runs only on selection, at the user's actual quality.
            provider = _CATALOG_PROVIDERS.get(source)
            if provider:
                recs = provider(keyword, limit=search_size, catalog_page=1)
                if recs:
                    META_CACHE.put_many(recs)
                    for rec in recs:
                        emit('result', rec)
                    emit('source_done', {'source': source, 'count': len(recs), 'timed_out': False})
                    return

            client = MANAGER.client(source, search_size=search_size)
            progress = _NullProgress()
            try:
                search_urls = client._constructsearchurls(keyword=keyword, rule={}, request_overrides={})
            except Exception as err:
                emit('source_error', {'source': source, 'label': SUPPORTED_SOURCES[source]['label'], 'message': str(err)})
                return
            if not search_urls:
                emit('source_done', {'source': source, 'count': 0, 'timed_out': False})
                return
            buckets = [[] for _ in search_urls]
            threads = []
            for i, url in enumerate(search_urls):
                t = threading.Thread(
                    target=_safe_search,
                    args=(client, keyword, url, buckets[i], progress),
                    daemon=True,
                )
                t.start()
                threads.append(t)

            cursors = [0] * len(buckets)
            count = 0
            while True:
                drained = _drain(buckets, cursors, source, seen_identifiers, seen_lock, emit)
                count += drained
                alive = any(t.is_alive() for t in threads)
                if not alive or time.monotonic() > deadline:
                    break
                time.sleep(0.12)
            count += _drain(buckets, cursors, source, seen_identifiers, seen_lock, emit)
            timed_out = any(t.is_alive() for t in threads)
            emit('source_done', {'source': source, 'count': count, 'timed_out': timed_out})
        except Exception as err:
            emit('source_error', {'source': source, 'label': SUPPORTED_SOURCES.get(source, {}).get('label', source), 'message': str(err)})
        finally:
            with seen_lock:
                active['n'] -= 1
                if active['n'] == 0:
                    out.put(None)

    valid = list(dict.fromkeys(s for s in sources if s in SUPPORTED_SOURCES))
    if not valid:
        yield 'event: done\ndata: {"count": 0}\n\n'
        return

    deadline = time.monotonic() + PER_SOURCE_TIMEOUT
    active['n'] = len(valid)
    for source in valid:
        emit('source_start', {'source': source, 'label': SUPPORTED_SOURCES[source]['label']})
        threading.Thread(target=run_source, args=(source,), daemon=True).start()

    total = 0
    while True:
        try:
            msg = out.get(timeout=max(0, deadline - time.monotonic()))
        except queue.Empty:
            break
        if msg is None:
            break
        if msg.startswith('event: result'):
            total += 1
        yield msg

    # Respect the user's source selection, even when all selected sources
    # are offline. Do not retry the same four catalogues serially.
    yield f'event: done\ndata: {{"count": {total}}}\n\n'


def _url_looks_alive(url, headers, cookies):
    if not url or not url.startswith('http'):
        return False
    try:
        h = dict(headers or {})
        h['Range'] = 'bytes=0-1'
        with requests.get(url, headers=h, cookies=cookies or {}, stream=True, timeout=(1.2, 1.8)) as r:
            return r.status_code in (200, 206)
    except Exception:
        return False


def _score_candidate(song_info, target_title, target_artist, target_ident, orig_source, src, target_dur=0, quality_tier='high'):
    cand_title = _safe_str(getattr(song_info, 'song_name', ''))
    cand_artist = _safe_str(getattr(song_info, 'singers', ''))
    cand_album = _safe_str(getattr(song_info, 'album', ''))
    cand_ident = _safe_str(getattr(song_info, 'identifier', ''))
    cand_dur = _parse_dur_sec(getattr(song_info, 'duration', ''))
    ext = _safe_str(getattr(song_info, 'ext', '')).lower().lstrip('.')
    size_bytes = int(getattr(song_info, 'file_size_bytes', 0) or 0)
    sc = _studio_version_score(
        cand_title, cand_artist, cand_album, cand_dur,
        target_title, target_artist, target_dur=target_dur,
        src_id=src, orig_source=orig_source,
        lossless=(ext in ('flac', 'wav', 'ape')),
        quality_tier=quality_tier, size_bytes=size_bytes,
    )
    if src == orig_source and target_ident and cand_ident == target_ident and src != 'MiguMusicClient':
        sc += 65
    return sc


def _find_any_record(track_id, pid=None):
    return (
        PLAYLISTS.find_track_record(track_id, pid=pid)
        or PLAYLISTS.find_track_record(track_id)
        or META_CACHE.get(track_id)
        or HISTORY.find(track_id)
    )


_RESOLVE_LOCKS = {}
_RESOLVE_LOCKS_GUARD = threading.Lock()


def _lock_for_tid(tid):
    with _RESOLVE_LOCKS_GUARD:
        return _RESOLVE_LOCKS.setdefault(tid, threading.Lock())


def smart_resolve_track(record, quality='high', force_quality=False, exact_source=False):
    """Resolve a stable track identity with a private, per-quality cache key."""
    q_tier = quality if quality in ('standard', 'high', 'lossless', 'hires') else 'high'
    tid = re.sub(r'(?:@@(?:standard|high|lossless|hires))+$', '', record.get('track_id') or '')
    cache_tid = f'{tid}@@{q_tier}' if tid else ''
    if exact_source:
        # A merged row keeps its original track_id when playback moves to
        # another service. Never reuse a cross-service fallback for a lock.
        cache_tid = (tid, str(record.get('source_id')), str(record.get('identifier')), q_tier) if tid else ''
    target_dur = _parse_dur_sec(record.get('duration_sec') or record.get('duration') or 0)

    def full_length(candidate):
        # The catalog may describe a full track while STREAMINFO describes a
        # preview or different edit. File size alone cannot identify previews.
        actual = candidate.get('stream_duration') or 0
        return not (target_dur > 30 and actual and abs(target_dur - actual) > 12)

    if cache_tid and not force_quality:
        cached_tok, cached_payload = REGISTRY.find_cached_by_tid(cache_tid)
        if cached_tok and cached_payload and cached_payload.get('quality_tier') == q_tier and full_length(cached_payload):
            return cached_tok, cached_payload

    with _lock_for_tid(cache_tid or uuid.uuid4().hex):
        if cache_tid and not force_quality:
            cached_tok, cached_payload = REGISTRY.find_cached_by_tid(cache_tid)
            if cached_tok and cached_payload and cached_payload.get('quality_tier') == q_tier and full_length(cached_payload):
                return cached_tok, cached_payload

        # Reuse only when the recorded format actually matches this request.
        if (not force_quality and not exact_source and record.get('download_url')
                and (stored := aq.for_record(record))['quality_tier'] == q_tier and full_length(stored)
                and _url_looks_alive(record.get('download_url'), record.get('headers'), record.get('cookies'))):
            return REGISTRY.add_persisted(dict(record, track_id=tid), cache_id=cache_tid)

        song_name = _unescape_meta((record.get('song_name') or '').strip())
        singers = _unescape_meta((record.get('singers') or '').strip())
        if not song_name:
            return None, None
        orig_source = record.get('source_id') or ''
        ident = str(record.get('identifier') or '').strip()
        if '::' in ident:
            ident = ''
        primary_artist = re.split(r'[/,&、，]', singers)[0].strip() if singers and singers not in ('未知艺人', '本地音乐') else ''
        keyword = f'{song_name} {primary_artist}'.strip() if primary_artist else song_name
        want_ll = q_tier in ('lossless', 'hires')

        def exact_match():
            d_parsed = None
            d_src_short, d_src_lbl = record.get('source') or '', record.get('source_label') or ''
            if orig_source == 'QQMusicClient':
                d_parsed = _direct_qq_vkeys_url(ident, quality=q_tier, song_id=str(record.get('qq_song_id') or ''))
                d_src_short, d_src_lbl = 'QQ', 'QQ音乐'
            elif orig_source == 'NeteaseMusicClient' and ident.isdigit():
                d_parsed = _direct_netease_id_url(ident, quality=q_tier)
                d_src_short, d_src_lbl = '网易云', '网易云音乐'
            elif orig_source == 'KuwoMusicClient' and ident.isdigit():
                d_parsed = _direct_kuwo_resolve_info(ident, dur_sec=target_dur, quality=q_tier)
                d_src_short, d_src_lbl = '酷我', '酷我音乐'
            elif orig_source == 'KugouMusicClient':
                d_parsed = _direct_kugou_hash_url(record.get('kugou_variants') or ident, quality=q_tier)
                d_src_short, d_src_lbl = '酷狗', '酷狗音乐'
            elif orig_source == 'MiguMusicClient':
                d_parsed = _direct_migu_resolve_for_quality(song_name, singers, quality=q_tier, exact_id=ident)
                d_src_short, d_src_lbl = '咪咕', '咪咕音乐'
            elif orig_source == 'SodaMusicClient' and ident.isdigit():
                d_parsed = _direct_soda_track_url(ident)
                d_src_short, d_src_lbl = '汽水', '汽水音乐'

            if d_parsed and d_parsed.get('url'):
                direct_cand = {
                    'track_id': tid or f'{orig_source}:{ident}',
                    'identifier': ident,
                    'song_name': song_name,
                    'singers': singers or '未知艺人',
                    'album': _clean_album_name(record.get('album') or ''),
                    'duration_sec': target_dur,
                    'duration': f'{target_dur//60}:{target_dur%60:02d}' if target_dur > 0 else (record.get('duration') or '—'),
                    'source': d_src_short,
                    'source_id': orig_source,
                    'source_label': d_src_lbl,
                    'ext': d_parsed['ext'],
                    'lossless': d_parsed['lossless'],
                    'file_size': d_parsed['file_size'],
                    'file_size_bytes': d_parsed['size_bytes'],
                    'quality_tier': d_parsed['quality_tier'],
                    'quality_label': d_parsed.get('quality_label') or _QUALITY_TIER_LABELS.get(d_parsed['quality_tier'], '待确认'),
                    'cover_url': record.get('cover_url') or d_parsed.get('cover') or '',
                    'download_url': d_parsed['url'],
                    'headers': d_parsed['headers'],
                    'cookies': {},
                    'lyric': record.get('lyric') or '',
                }
                if orig_source == 'KugouMusicClient' and record.get('kugou_variants'):
                    direct_cand['kugou_variants'] = record['kugou_variants']
                direct_cand.update(aq.for_record(direct_cand))
                return [(1000, direct_cand)] if full_length(direct_cand) else []
            return []

        direct_job = None
        best = None
        if ident and orig_source in ('QQMusicClient', 'NeteaseMusicClient', 'KuwoMusicClient', 'KugouMusicClient', 'SodaMusicClient', 'MiguMusicClient'):
            direct_job = _DIRECT_POOL.submit(exact_match)
            try:
                found = direct_job.result(timeout=8.5 if exact_source else (1.6 if want_ll else 0.95))
                if found:
                    best = found[0]
                    if exact_source or best[1]['quality_tier'] == q_tier:
                        return REGISTRY.add_persisted(best[1], cache_id=cache_tid)
            except Exception:
                pass
        if exact_source:
            # No exact result. Do not allow a title-only fallback to replace it.
            return None, None

        def _score_rec(rec):
            # A better container must not turn a studio track into a live,
            # instrumental or sped-up version. Manual alternatives are separate.
            candidate_duration = _parse_dur_sec(rec.get('duration_sec') or rec.get('duration') or 0)
            if _lyric_versions(rec.get('song_name')) != _lyric_versions(song_name):
                return -999
            if target_dur > 30 and candidate_duration and abs(candidate_duration - target_dur) > 12:
                return -999
            return _studio_version_score(
                rec.get('song_name', ''),
                rec.get('singers', ''),
                rec.get('album', ''),
                rec.get('duration_sec') or rec.get('duration') or 0,
                song_name,
                singers,
                target_dur=target_dur,
                src_id=rec.get('source_id', ''),
                orig_source=orig_source,
                lossless=bool(rec.get('lossless')),
                quality_tier=q_tier,
                size_bytes=int(rec.get('file_size_bytes') or 0),
            )

        def query_qq():
            recs = _direct_qq_turbo_records(keyword, limit=3, quality=q_tier, target_song=song_name, target_artist=singers, target_dur=target_dur)
            return [(sc, r) for r in recs if (sc := _score_rec(r)) >= 75]

        def query_netease():
            recs = _direct_netease_turbo_records(keyword, limit=3, quality=q_tier, target_song=song_name, target_artist=singers, target_dur=target_dur)
            return [(sc, r) for r in recs if (sc := _score_rec(r)) >= 75]

        def query_kuwo():
            recs = _direct_kuwo_search_records(keyword, limit=3, quality=q_tier, target_song=song_name, target_artist=singers, target_dur=target_dur)
            return [(sc, r) for r in recs if (sc := _score_rec(r)) >= 75]

        def query_kugou():
            recs = _direct_kugou_turbo_records(keyword, limit=2, quality=q_tier, target_song=song_name, target_artist=singers, target_dur=target_dur)
            return [(sc, r) for r in recs if (sc := _score_rec(r)) >= 75]

        def query_soda():
            recs = _direct_soda_turbo_records(keyword, limit=2)
            return [(sc, r) for r in recs if (sc := _score_rec(r)) >= 75]

        def rank(item):
            return aq.preference(item[1], q_tier), item[0]

        # Stagger the exact-ID attempt, then allow other sources to finish in parallel.
        pending = {_LOOKUP_POOL.submit(job) for job in (query_netease, query_qq, query_soda, query_kugou, query_kuwo)}
        if direct_job:
            pending.add(direct_job)
        deadline = time.monotonic() + (4.6 if want_ll else 3.7)
        while pending and time.monotonic() < deadline:
            done, pending = wait(pending, timeout=max(0, deadline - time.monotonic()), return_when=FIRST_COMPLETED)
            for future in done:
                try:
                    for score, candidate in future.result():
                        candidate = dict(candidate, **aq.for_record(candidate))
                        if full_length(candidate) and (best is None or rank((score, candidate)) > rank(best)):
                            best = score, candidate
                except Exception:
                    continue
            if best and best[0] >= 175 and best[1]['quality_tier'] == q_tier:
                if best[0] == 1000 or best[1].get('source_id') == 'NeteaseMusicClient':
                    break
                # A short preference window prevents a slow provider from blocking playback.
                deadline = min(deadline, time.monotonic() + 0.18)
        for future in pending:
            future.cancel()

        # Stage 2: Backup Migu ONLY if Stage 0 & Stage 1 found nothing!
        if best is None:
            try:
                mq = _DIRECT_POOL.submit(_direct_migu_resolve_for_quality, song_name, singers, quality=q_tier).result(timeout=2)
                if mq and mq.get('url'):
                    mrec = {
                        'track_id': f"MiguMusicClient:{mq['identifier']}",
                        'identifier': mq['identifier'],
                        'song_name': song_name,
                        'singers': singers or '未知艺人',
                        'album': record.get('album') or '',
                        'duration_sec': target_dur,
                        'duration': record.get('duration') or '—',
                        'source': '咪咕',
                        'source_id': 'MiguMusicClient',
                        'source_label': '咪咕音乐',
                        'ext': mq.get('ext') or 'mp3',
                        'lossless': mq['lossless'],
                        'file_size': mq['file_size'],
                        'file_size_bytes': mq['size_bytes'],
                        'quality_tier': mq['quality_tier'],
                        'cover_url': record.get('cover_url') or '',
                        'download_url': mq['url'],
                        'headers': mq.get('headers') or {},
                        'cookies': {},
                        'lyric': '',
                    }
                    msc = _score_rec(mrec)
                    if msc >= 55 and full_length(aq.for_record(mrec)):
                        best = (msc, mrec)
            except Exception:
                pass

        if best is not None:
            _, chosen_obj = best
            merged = dict(chosen_obj)
            merged['track_id'] = tid or merged.get('track_id')
            if not merged.get('cover_url') and record.get('cover_url'):
                merged['cover_url'] = record['cover_url']
            if not merged.get('album') and record.get('album'):
                merged['album'] = record['album']
            if not merged.get('duration_sec') and target_dur:
                merged['duration_sec'] = target_dur
                merged['duration'] = record.get('duration') or f'{target_dur//60}:{target_dur%60:02d}'
            token, payload = REGISTRY.add_persisted(merged, cache_id=cache_tid)
            entry = REGISTRY.get(token)
            if tid and q_tier == payload['quality_tier'] == 'high' and (not force_quality) and entry and entry.get('download_url') and merged.get('source_id') == orig_source and merged.get('identifier') == ident:
                PLAYLISTS.update_track_record(tid, {
                    'download_url': entry['download_url'],
                    'headers': entry['headers'],
                    'cookies': entry['cookies'],
                    'lyric': entry['lyric'] or record.get('lyric', ''),
                    'cover_url': entry['cover_url'] or record.get('cover_url', ''),
                    'ext': entry['ext'],
                    'file_size': entry['payload'].get('file_size', ''),
                    'protocol': entry['protocol'],
                    'source_id': merged.get('source_id', ''),
                    'source': merged.get('source', ''),
                    'source_label': merged.get('source_label', ''),
                })
            return token, payload

        # NEVER poison cache with empty download_url!
        return None, None


# ---------------------------------------------------------------------------
# downloads: chunked HTTP / cached bytes / HLS via ffmpeg
# ---------------------------------------------------------------------------
DOWNLOADS = {}
DL_LOCK = threading.Lock()


def _safe_name(name):
    s = re.sub(r'\s*/\s*', '、', str(name or 'track'))
    s = re.sub(r'[\\/:*?"<>|]+', ' ', s)
    s = re.sub(r'\s+', ' ', s).strip().strip('.')
    return s[:120] or 'track'


def _set_dl(download_id, **fields):
    with DL_LOCK:
        rec = DOWNLOADS.setdefault(download_id, {})
        rec.update(fields)
        rec['updated'] = time.time()


def _get_dl(download_id):
    with DL_LOCK:
        return dict(DOWNLOADS.get(download_id, {}))


_ACTIVE_DL_KEYS = set()


def _remove_existing_for_key(dl_key, keep_path=''):
    if not dl_key:
        return
    keep_real = os.path.realpath(keep_path) if keep_path else ''
    active_root = os.path.realpath(get_active_download_dir())
    for item in _scan_local_downloads():
        if item.get('dl_key') == dl_key:
            lp = item.get('local_path') or ''
            full_lp = os.path.realpath(os.path.join(active_root, lp)) if lp else ''
            if full_lp and full_lp.startswith(active_root + os.sep) and full_lp != keep_real and os.path.isfile(full_lp):
                try:
                    os.remove(full_lp)
                except Exception:
                    pass


def run_download(download_id, token, quality='high', exact_source=False, replace_existing=False):
    entry = REGISTRY.get(token)
    if not entry:
        _set_dl(download_id, status='error', message='曲目已过期，请重新搜索')
        return
    payload = entry['payload']
    source = entry['source']
    clean_song = _strip_source_watermark(payload.get('song_name'))
    clean_singers = _strip_source_watermark(payload.get('singers'))
    dl_key = _dl_dedup_key(clean_song, clean_singers)
    ext = (entry.get('ext') or 'mp3').lstrip('.')
    raw_bytes = entry.get('downloaded_contents')
    url = entry.get('download_url') or ''
    req_headers = dict(entry.get('headers') or {})
    protocol = (entry.get('protocol') or 'HTTP').upper()

    # The API selects a token once, so the download matches its reported format.
    active_dl_dir = get_active_download_dir(ensure_exists=True)
    sub = os.path.join(active_dl_dir, SUPPORTED_SOURCES.get(source, {}).get('short', source))
    os.makedirs(sub, exist_ok=True)
    if protocol == 'HLS':
        ext = 'mp3'
    fname = f"{_safe_name(clean_song)} - {_safe_name(clean_singers)}.{ext}"
    path = os.path.join(sub, fname)

    try:
        if isinstance(raw_bytes, (bytes, bytearray)) and len(raw_bytes) > 0:
            total = len(raw_bytes)
            _set_dl(download_id, status='downloading', total=total, downloaded=0, name=fname, path=path)
            with open(path, 'wb') as fp:
                fp.write(raw_bytes)
            if replace_existing and dl_key:
                _remove_existing_for_key(dl_key, keep_path=path)
            _set_dl(download_id, status='done', downloaded=total, total=total, speed=0, name=fname, path=path)
            return

        if not url.startswith('http'):
            _set_dl(download_id, status='error', message='该曲目没有可用的下载地址')
            return

        if protocol == 'HLS':
            ffmpeg = shutil.which('ffmpeg')
            if not ffmpeg:
                _set_dl(download_id, status='error', message='未找到 ffmpeg，无法下载 HLS 流')
                return
            _set_dl(download_id, status='downloading', total=0, downloaded=0, name=fname, path=path)
            hdrs = ''.join(f'{k}: {v}\r\n' for k, v in entry['headers'].items())
            cmd = [ffmpeg, '-y', '-loglevel', 'error']
            if hdrs:
                cmd += ['-headers', hdrs]
            cmd += ['-i', url, '-vn', '-c:a', 'libmp3lame', '-b:a', '320k', path]
            subprocess.run(cmd, check=True, timeout=180)
            if replace_existing and dl_key:
                _remove_existing_for_key(dl_key, keep_path=path)
            size = os.path.getsize(path)
            _set_dl(download_id, status='done', downloaded=size, total=size, speed=0, name=fname, path=path)
            return

        with requests.get(url, headers=req_headers, cookies=entry['cookies'],
                          stream=True, timeout=(10, 30), verify=False) as resp:
            resp.raise_for_status()
            total = int(float(resp.headers.get('Content-Length', 0) or 0))
            if total <= 0:
                total = int(entry.get('file_size_bytes', 0) or 0)
            _set_dl(download_id, status='downloading', total=total, downloaded=0, name=fname, path=path)
            done = 0
            last = time.time()
            last_bytes = 0
            tmp = path + '.part'
            with open(tmp, 'wb') as fp:
                for chunk in resp.iter_content(chunk_size=256 * 1024):
                    if not chunk:
                        continue
                    fp.write(chunk)
                    done += len(chunk)
                    now = time.time()
                    if now - last >= 0.25:
                        speed = (done - last_bytes) / (now - last)
                        _set_dl(download_id, downloaded=done, total=total, speed=speed)
                        last, last_bytes = now, done
            os.replace(tmp, path)
            if replace_existing and dl_key:
                _remove_existing_for_key(dl_key, keep_path=path)
            _set_dl(download_id, status='done', downloaded=done, total=total or done, speed=0, name=fname, path=path)
    except Exception as err:
        _set_dl(download_id, status='error', message=str(err))
    finally:
        if dl_key:
            with DL_LOCK:
                _ACTIVE_DL_KEYS.discard(dl_key)


# ---------------------------------------------------------------------------
# Flask app + routes
# ---------------------------------------------------------------------------
app = Flask(__name__, static_folder=None)
app.register_blueprint(photo_search)


@app.after_request
def _add_cors_headers(resp):
    if request.path.startswith('/api/'):
        resp.headers.setdefault('Access-Control-Allow-Origin', '*')
        resp.headers.setdefault('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
        resp.headers.setdefault('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    return resp
requests.packages.urllib3.disable_warnings()

ACCESS_KEY = (os.environ.get('MUSICDL_ACCESS_KEY') or '').strip()


@app.before_request
def _optional_access_gate():
    if not ACCESS_KEY:
        return None
    if request.path in ('/api/health', '/favicon.ico', '/auth'):
        return None
    provided = request.cookies.get('soundtrack_key') or request.args.get('key') or request.headers.get('X-Access-Key')
    if provided == ACCESS_KEY:
        return None
    if request.path.startswith('/api/'):
        return jsonify({'error': '需要访问口令'}), 401
    return Response(
        '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>声轨 · 访问验证</title><style>body{margin:0;height:100vh;display:grid;place-items:center;background:#12101a;color:#efeaf9;font-family:-apple-system,sans-serif}'
        'form{background:#191624;border:1px solid rgba(255,255,255,.12);padding:28px;border-radius:16px;width:min(340px,90vw);display:flex;flex-direction:column;gap:12px}'
        'input{padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:#12101a;color:#fff;font-size:14px}'
        'button{padding:10px;border-radius:10px;border:none;background:linear-gradient(100deg,#FFB46B,#FF6B9D);color:#1a1020;font-weight:600;cursor:pointer}</style></head>'
        '<body><form method="POST" action="/auth"><h3 style="margin:0">🎵 声轨私人音乐空间</h3>'
        '<input type="password" name="key" placeholder="输入访问口令" autofocus required><button type="submit">进入听歌</button></form></body></html>',
        status=401, mimetype='text/html'
    )


@app.route('/auth', methods=['POST'])
def auth_login():
    key = (request.form.get('key') or '').strip()
    if ACCESS_KEY and key == ACCESS_KEY:
        resp = Response('', status=302, headers={'Location': '/'})
        resp.set_cookie('soundtrack_key', key, max_age=30 * 86400, httponly=True, samesite='Lax')
        return resp
    return Response('口令错误，请返回重试', status=403, mimetype='text/plain; charset=utf-8')


@app.route('/favicon.ico')
def favicon():
    return send_from_directory(STATIC_DIR, ICON_CATALOG[0]['preview'].removeprefix('/static/'), max_age=86400)


@app.route('/')
def index():
    return send_from_directory(STATIC_DIR, 'index.html')


@app.route('/manifest.json')
def pwa_manifest():
    return send_from_directory(STATIC_DIR, 'manifest.json', mimetype='application/manifest+json')


@app.route('/sw.js')
def pwa_sw():
    return send_from_directory(STATIC_DIR, 'sw.js', mimetype='application/javascript')


@app.route('/static/<path:fname>')
def static_files(fname):
    return send_from_directory(STATIC_DIR, fname)


@app.route('/api/icons')
def api_icons():
    return jsonify(ICON_CATALOG)


def _parse_ver_tuple(v):
    nums = re.findall(r'\d+', str(v or ''))
    return tuple(int(x) for x in (nums[:3] + ['0', '0', '0'])[:3])


@app.route('/api/check-update')
def api_check_update():
    cur = __version__
    plat = sys.platform
    fname = 'Attune-macOS-arm64.dmg' if plat == 'darwin' else ('Attune-Windows-x64.zip' if plat.startswith('win') else 'Attune-Linux-x86_64.tar.gz')
    # Main can be ahead of binary releases while the platform builds run.
    # Treat mirrors as a fallback, and use their notes for matching tags only.
    candidates = []
    published = []
    incomplete = set()
    summaries = {}

    def _from_gh_redirect():
        try:
            r = requests.get(
                'https://github.com/FuerYang0624/Attune/releases/latest',
                headers={'User-Agent': 'Mozilla/5.0'},
                allow_redirects=False,
                timeout=4.5,
            )
            loc = r.headers.get('Location', '')
            m = re.search(r'/tag/v?([0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5})/?$', loc)
            if m:
                v = m.group(1)
                return (_parse_ver_tuple(v), v, '')
        except Exception:
            pass
        return None

    def _from_manifest(url):
        try:
            r = requests.get(url, headers={'User-Agent': f'Attune-App/{cur}', 'Cache-Control': 'no-cache'}, timeout=4.5)
            if r.status_code == 200:
                vj = r.json()
                v = str(vj.get('version') or '').lstrip('vV').strip()
                if re.fullmatch(r'[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}', v):
                    if vj.get('draft') or vj.get('prerelease'):
                        return None
                    return (_parse_ver_tuple(v), v, str(vj.get('notes') or '')[:420])
        except Exception:
            pass
        return None

    def _from_gh_api():
        try:
            r = requests.get(
                'https://api.github.com/repos/FuerYang0624/Attune/releases/latest',
                headers={'Accept': 'application/vnd.github+json', 'User-Agent': f'Attune-App/{cur}'},
                timeout=4.5,
            )
            if r.status_code == 200:
                d = r.json()
                v = str(d.get('tag_name') or '').lstrip('vV').strip()
                if re.fullmatch(r'[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}', v) and not d.get('prerelease') and not d.get('draft'):
                    assets = d.get('assets')
                    if isinstance(assets, list) and not any(
                        a.get('name') == fname and a.get('state', 'uploaded') == 'uploaded'
                        for a in assets if isinstance(a, dict)
                    ):
                        return (_parse_ver_tuple(v), v, None)
                    return (_parse_ver_tuple(v), v, str(d.get('body') or '')[:420])
        except Exception:
            pass
        return None

    ts = int(time.time())
    probes = [
        _from_gh_redirect,
        lambda: _from_manifest(f'https://raw.githubusercontent.com/FuerYang0624/Attune/main/version.json?t={ts}'),
        _from_gh_api,
        lambda: _from_manifest(f'https://gh-proxy.com/https://raw.githubusercontent.com/FuerYang0624/Attune/main/version.json?t={ts}'),
        lambda: _from_manifest(f'https://cdn.jsdelivr.net/gh/FuerYang0624/Attune@main/version.json?t={ts}'),
    ]
    with ThreadPoolExecutor(max_workers=len(probes)) as pool:
        tasks = {pool.submit(fn): fn for fn in probes}
        for future in as_completed(tasks):
            try:
                result = future.result()
            except Exception:
                continue
            if not result:
                continue
            if tasks[future] in (_from_gh_redirect, _from_gh_api):
                published.append(result[0])
                if result[2] is None:
                    incomplete.add(result[0])
                    continue
            elif result[2]:
                # Use the short localized blurb for a matching version. Release
                # bodies contain Markdown tables and installation instructions.
                summaries[result[0]] = result[2]
            candidates.append(result)

    if published:
        newest = max(published)
        candidates = [c for c in candidates if c[0] == newest and c[0] not in incomplete]
        if newest in incomplete:
            return jsonify({'ok': False, 'current_version': cur, 'has_update': False,
                            'message': '当前平台的安装包尚未发布，请稍后再试'})
    if not candidates:
        return jsonify({'ok': False, 'current_version': cur, 'has_update': False, 'message': '检查更新超时，请稍后再试'})

    candidates.sort(key=lambda x: (x[0], 1 if x[2] else 0), reverse=True)
    best_t, latest, notes = candidates[0]
    notes = summaries.get(best_t, notes)
    direct_gh = f'https://github.com/FuerYang0624/Attune/releases/download/v{latest}/{fname}'
    # Do not propagate arbitrary links provided by a third-party manifest.
    release_url = f'https://github.com/FuerYang0624/Attune/releases/tag/v{latest}'
    dl_url = direct_gh
    has_update = best_t > _parse_ver_tuple(cur)
    cand_urls = []
    for u in (
        dl_url if dl_url and dl_url != release_url else '',
        f'https://gh-proxy.com/{direct_gh}',
        f'https://ghfast.top/{direct_gh}',
        direct_gh,
    ):
        if u and u not in cand_urls:
            cand_urls.append(u)
    return jsonify({
        'ok': True,
        'current_version': cur,
        'latest_version': latest,
        'has_update': has_update,
        'can_auto_install': request.remote_addr in ('127.0.0.1', '::1', '::ffff:127.0.0.1')
                            and (plat == 'darwin' or plat.startswith('win') or plat.startswith('linux')),
        'platform': plat,
        'release_url': release_url,
        # Manual downloads launch directly. Installed and older clients still expect a ZIP.
        'download_url': direct_gh[:-4] + '.exe' if plat.startswith('win') and best_t >= (3, 6, 0) else dl_url,
        'download_urls': [direct_gh] if plat.startswith('win') else cand_urls,
        'notes': notes,
    })


_UPDATE_LOCK = threading.Lock()
_UPDATE_JOB = {
    'state': 'idle',
    'progress': 0,
    'version': '',
    'message': '',
}


def _set_update_job(state, progress=0, message='', version=None):
    with _UPDATE_LOCK:
        _UPDATE_JOB['state'] = state
        _UPDATE_JOB['progress'] = int(max(0, min(100, progress)))
        _UPDATE_JOB['message'] = message
        if version is not None:
            _UPDATE_JOB['version'] = version


def _detect_macos_app_target():
    user_app = os.path.expanduser('~/Applications/Attune.app')
    sys_app = '/Applications/Attune.app'
    if getattr(sys, 'frozen', False):
        suffix = '/Contents/Resources/backend/attune-backend'
        path = os.path.abspath(sys.executable)
        for target in (user_app, sys_app):
            if path == target + suffix and os.access(os.path.dirname(target), os.W_OK):
                return target
        raise ValueError('请从有写入权限的应用程序目录启动 Attune 后更新')
    if os.path.isdir(user_app):
        return user_app
    if os.path.isdir(sys_app) and os.access('/Applications', os.W_OK):
        return sys_app
    return user_app


def _install_macos_release(urls, version):
    import tempfile
    from pathlib import Path
    from attune import macos_signing as signing

    target = Path(_detect_macos_app_target())
    target.parent.mkdir(parents=True, exist_ok=True)
    _set_update_job('downloading', 3, f'正在核对 Attune v{version} 的官方发布信息…', version)
    digest = signing.release_digest(version)
    with tempfile.TemporaryDirectory(prefix='attune-dmg-') as download:
        dmg = Path(download) / signing.DMG
        ok, error = _download_update_archive(urls, dmg, version, mac_digest=digest)
        if not ok:
            raise ValueError(f'自动下载失败（{error}）')
        _set_update_job('installing', 83, '正在比对 GitHub 安装包摘要…')
        signing.verify_download(dmg, digest)
        mount = Path(download) / 'mounted'
        mount.mkdir()
        subprocess.run(['/usr/bin/hdiutil', 'attach', dmg, '-nobrowse', '-readonly',
                        '-mountpoint', mount], capture_output=True, check=True, timeout=45)
        try:
            source = mount / 'Attune.app'
            signing.check_layout(source, version)
            _set_update_job('installing', 89, '正在检查新版程序和签名…')
            with tempfile.TemporaryDirectory(dir=target.parent, prefix='.attune-update-') as folder:
                stage = Path(folder) / 'Attune.app'
                subprocess.run(['/usr/bin/ditto', source, stage], capture_output=True,
                               check=True, timeout=90)
                signing.prepare_update(stage, target, version)
                _set_update_job('installing', 97, '正在安装已验证的新版…')
                signing.replace_app(stage, target)
        finally:
            subprocess.run(['/usr/bin/hdiutil', 'detach', mount, '-quiet', '-force'],
                           capture_output=True, timeout=30)
    return str(target)


def _run_macos_self_update(urls, version):
    try:
        target_app = _install_macos_release(urls, version)
        _set_update_job('restarting', 100, f'Attune v{version} 安装完成，正在自动重启…')
        # Relaunch updated Attune.app after allowing the UI poll to observe "restarting"
        relaunch_cmd = (
            f'sleep 1.2; pkill -x Attune 2>/dev/null || true; '
            f'pkill -x Lyra 2>/dev/null || true; '
            f'pkill -x attune-backend 2>/dev/null || true; sleep 0.7; '
            f'open -n {shlex.quote(target_app)}'
        )
        subprocess.Popen(
            ['/bin/bash', '-c', relaunch_cmd],
            start_new_session=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    except Exception as e:
        _set_update_job('error', 0, f'更新过程出错：{str(e)[:90]}')


def _update_stream(url, probe=False):
    """Only follow HTTPS redirects to GitHub release storage or the same mirror."""
    from urllib.parse import urljoin
    allowed = {'release-assets.githubusercontent.com', 'objects.githubusercontent.com',
               'github-releases.githubusercontent.com'}
    origin = urlparse(url).netloc
    if origin in ('gh-proxy.com', 'ghfast.top'):
        allowed.add(origin)
    headers = {'User-Agent': 'Attune-Updater/4', 'Accept-Encoding': 'identity'}
    if probe:
        headers['Range'] = 'bytes=0-32767'
    for _ in range(4):
        response = requests.get(url, headers=headers, stream=True, allow_redirects=False,
                                timeout=(1.5, 2) if probe else (5, 12))
        if response.status_code not in (301, 302, 303, 307, 308):
            return response
        with response:
            target = urljoin(url, response.headers.get('Location', ''))
            parsed = urlparse(target)
            if parsed.scheme != 'https' or parsed.netloc not in allowed:
                raise ValueError('已拦截非发布站点的跳转')
            url = target
    raise ValueError('更新地址重定向次数过多')


def _probe_update_route(url):
    try:
        with _update_stream(url, probe=True) as response:
            if response.status_code not in (200, 206):
                return False
            if response.status_code == 206 and not response.headers.get('Content-Range', '').startswith('bytes 0-'):
                return False
            if 'text/' in response.headers.get('Content-Type', '').lower():
                return False
            # A range-ignoring endpoint must not turn this into three full downloads.
            block = next(response.iter_content(chunk_size=32768), b'')
            return len(block) == 32768 and not block.lstrip().startswith(b'<')
    except (requests.RequestException, OSError, ValueError):
        return False


def _prioritize_update_route(routes):
    from concurrent.futures import TimeoutError as ProbeTimeout
    pool = ThreadPoolExecutor(max_workers=len(routes), thread_name_prefix='update-probe')
    try:
        futures = {pool.submit(_probe_update_route, url): url for url in routes}
        for done in as_completed(futures, timeout=2.5):
            if done.result():
                routes.insert(0, routes.pop(routes.index(futures[done])))
                break
    except ProbeTimeout:
        pass
    finally:
        pool.shutdown(wait=False, cancel_futures=True)


def _download_update_archive(urls, dest_path, version, *, mac_digest=None):
    """Derive routes locally. Mirror bytes are never accepted without the exact GitHub digest."""
    from attune import macos_signing as signing
    from pathlib import Path

    if (not re.fullmatch(r'[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}', version)
            or _parse_ver_tuple(version) <= _parse_ver_tuple(__version__)):
        return False, '无效的更新版本'
    filename = (signing.DMG if sys.platform == 'darwin' else
                'Attune-Windows-x64.zip' if sys.platform.startswith('win') else 'Attune-Linux-x86_64.tar.gz')
    direct = f'https://github.com/{signing.REPO}/releases/download/v{version}/{filename}'
    routes = [direct, f'https://gh-proxy.com/{direct}', f'https://ghfast.top/{direct}']
    if not urls or any(url not in routes for url in urls):
        return False, '无效的更新包地址'
    try:
        digest = (mac_digest if filename == signing.DMG and mac_digest is not None
                  else signing.release_digest(version, filename))
        if not digest or not re.fullmatch('[0-9a-f]{64}', digest):
            return False, '无法核对更新包摘要'
    except (requests.RequestException, signing.DigestUnavailable):
        if filename == signing.DMG:
            return False, '无法从 GitHub 核对 Mac 安装包摘要'
        # Without a trusted hash Windows/Linux keep their official-only download path.
        digest = None
        routes = [direct]
    except ValueError as exc:
        return False, str(exc)
    if digest:
        _set_update_job('downloading', 4, '正在测试下载线路…')
        _prioritize_update_route(routes)
    partial = Path(str(dest_path) + '.part')
    last_err = '下载通道不可达'
    for idx, url in enumerate(routes, 1):
        try:
            _set_update_job('downloading', 5, f'正在下载 Attune v{version}（线路 {idx}/{len(routes)}）…')
            with _update_stream(url) as response:
                if response.status_code != 200:
                    last_err = f'HTTP {response.status_code}'
                    continue
                total = int(response.headers.get('Content-Length') or 0)
                if 'text/' in response.headers.get('Content-Type', '').lower() or not 0 <= total <= 2**31:
                    raise ValueError('更新线路返回了无效内容')
                got = 0
                checksum = hashlib.sha256()
                with partial.open('wb') as output:
                    for chunk in response.iter_content(chunk_size=131072):
                        if not chunk:
                            continue
                        if got + len(chunk) > 2**31 or (not got and chunk.lstrip().startswith(b'<')):
                            raise ValueError('更新线路返回了无效内容')
                        output.write(chunk)
                        checksum.update(chunk)
                        got += len(chunk)
                        if total > 0:
                            pct = 5 + min(75, int((got / total) * 75))
                            _set_update_job('downloading', pct,
                                f'正在下载 v{version} · {got / 1048576:.1f} / {total / 1048576:.1f} MB')
                if got < 80000 or (total and total != got):
                    raise ValueError('安装包大小异常')
                if digest and checksum.hexdigest() != digest:
                    raise ValueError('更新包与 GitHub 官方摘要不符')
                os.replace(partial, dest_path)
                return True, ''
        except requests.RequestException:
            last_err = '下载连接超时或中断'
        except ValueError as exc:
            last_err = str(exc)[:80]
        except OSError:
            return False, '无法写入更新包，请检查磁盘空间及权限'
        finally:
            partial.unlink(missing_ok=True)
    return False, last_err


def _stage_windows_exe(zip_path, directory):
    """Only the single executable in the Windows release belongs in the install folder."""
    import zipfile
    target = os.path.join(directory, 'Attune.exe')
    with zipfile.ZipFile(zip_path) as archive:
        if archive.namelist() != ['Attune.exe']:
            raise ValueError('Windows 更新包应仅包含 Attune.exe')
        with archive.open('Attune.exe') as src, open(target, 'xb') as dst:
            if src.read(2) != b'MZ':
                raise ValueError('Windows 更新包格式错误')
            dst.write(b'MZ')
            shutil.copyfileobj(src, dst)
    return target


def _run_windows_self_update(urls, version):
    import tempfile
    frozen = getattr(sys, 'frozen', False)
    target = os.path.abspath(sys.executable)
    stage = None
    try:
        # Replace on the same volume. Paths (including Chinese names) are never shell code.
        parent = os.path.dirname(target) if frozen else os.path.expanduser('~/Downloads')
        os.makedirs(parent, exist_ok=True)
        stage = tempfile.mkdtemp(prefix='Attune-Update-', dir=parent)
        archive = os.path.join(stage, 'update.zip')
        _set_update_job('downloading', 3, f'正在下载 Windows 版 v{version}…', version)
        ok, err = _download_update_archive(urls, archive, version)
        if not ok:
            _set_update_job('error', 0, f'自动下载失败（{err}），可手动下载 EXE')
            return
        _set_update_job('installing', 85, '正在检查并解压新版应用…')
        exe = _stage_windows_exe(archive, stage)
        os.remove(archive)
        if not frozen:
            os.startfile(stage)
            _set_update_job('restarting', 100, f'已打开 v{version} 的下载目录，请运行 Attune.exe')
            stage = None
            return

        # A one-file PyInstaller parent may keep the EXE locked after Python exits.
        # Retry the atomic swap instead of relying on a fixed delay. Never copy over
        # an entire Downloads folder or assume the running binary is named Attune.exe.
        script = """
$ErrorActionPreference = 'Stop'
$next = $env:ATTUNE_STAGED_EXE
$dest = $env:ATTUNE_RUNNING_EXE
for ($i=0; $i -lt 100; $i++) {
    Start-Sleep -Milliseconds 300
    try {
        [IO.File]::Replace($next, $dest, ($next + '.bak'))
        break
    } catch [IO.IOException] {} catch [UnauthorizedAccessException] {}
}
if (Test-Path -LiteralPath $next) {
    Start-Process explorer.exe -ArgumentList ('/select,"' + $next + '"')
} else {
    Start-Process -FilePath $dest
    [IO.File]::Delete($next + '.bak')
    [IO.Directory]::Delete([IO.Path]::GetDirectoryName($next), $false)
}
"""
        powershell = os.path.join(os.environ['SystemRoot'], 'System32', 'WindowsPowerShell',
                                  'v1.0', 'powershell.exe')
        env = {**os.environ, 'ATTUNE_STAGED_EXE': exe, 'ATTUNE_RUNNING_EXE': target,
               'PYINSTALLER_RESET_ENVIRONMENT': '1'}
        subprocess.Popen([powershell, '-NoProfile', '-NonInteractive', '-Command', script],
                         env=env, creationflags=0x08000000)
        stage = None  # the replacement process owns this directory now
        _set_update_job('restarting', 100, f'Attune v{version} 已准备就绪，正在重启…')
        threading.Timer(1.3, lambda: os._exit(0)).start()
    except Exception as e:
        _set_update_job('error', 0, f'Windows 自动更新出错：{str(e)[:90]}')
    finally:
        if stage:
            shutil.rmtree(stage, ignore_errors=True)


def _run_linux_self_update(urls, version):
    import tempfile, tarfile
    try:
        _set_update_job('downloading', 3, f'正在连接高速镜像下载 Linux 版 v{version}…', version)
        downloads = os.path.expanduser('~/Downloads')
        os.makedirs(downloads, exist_ok=True)
        # Unpack privately on the destination filesystem and keep all prior downloads.
        with tempfile.TemporaryDirectory(prefix='.attune-linux-', dir=downloads) as stage:
            archive = os.path.join(stage, 'update.tar.gz')
            ok, err = _download_update_archive(urls, archive, version)
            if not ok:
                _set_update_job('error', 0, f'自动下载失败（{err}），可点击右侧链接手动下载')
                return
            _set_update_job('installing', 85, '下载完成，正在解压新版安装包…')
            if not hasattr(tarfile, 'data_filter'):
                raise RuntimeError('当前运行环境不支持安全解压，请手动下载')
            root = os.path.join(stage, 'payload')
            os.mkdir(root)
            with tarfile.open(archive, 'r:gz') as tf:
                tf.extractall(root, filter='data')
            # build_linux.sh ships dist/Attune/ with an executable called Attune.
            src = os.path.join(root, 'Attune')
            exe = os.path.join(src, 'Attune')
            if (os.listdir(root) != ['Attune'] or os.path.islink(src) or os.path.islink(exe)
                    or not os.path.isfile(exe) or not os.access(exe, os.X_OK)):
                raise ValueError('Linux 安装包缺少启动程序')
            base = dl_dest = os.path.join(downloads, f'Attune-v{version}-Linux')
            suffix = 1
            while os.path.lexists(dl_dest):
                dl_dest = f'{base} ({suffix})'
                suffix += 1
            os.rename(src, dl_dest)
        try:
            subprocess.Popen(['xdg-open', dl_dest], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception:
            pass
        _set_update_job('ready', 100, f'已解压至 ~/Downloads/{os.path.basename(dl_dest)}，请从新目录启动 Attune')
    except Exception as e:
        _set_update_job('error', 0, f'Linux 自动更新出错：{str(e)[:90]}')


@app.route('/api/update/install', methods=['POST'])
def api_install_update():
    if request.remote_addr not in ('127.0.0.1', '::1', '::ffff:127.0.0.1'):
        return jsonify({'ok': False, 'message': '请在运行知音的电脑上更新'}), 403
    plat = sys.platform
    if not (plat == 'darwin' or plat.startswith('win') or plat.startswith('linux')):
        return jsonify({'ok': False, 'message': '当前系统请使用浏览器下载安装包覆盖安装'})
    with _UPDATE_LOCK:
        if _UPDATE_JOB['state'] in ('downloading', 'installing', 'restarting'):
            return jsonify({'ok': True, 'job': dict(_UPDATE_JOB)})
    body = request.get_json(silent=True) or {}
    if not isinstance(body, dict):
        return jsonify({'ok': False, 'message': '请先检查更新'}), 400
    version = str(body.get('version') or '').lstrip('vV').strip()
    if not re.fullmatch(r'[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}', version):
        return jsonify({'ok': False, 'message': '请先检查更新以获取有效版本号'}), 400
    if _parse_ver_tuple(version) <= _parse_ver_tuple(__version__):
        return jsonify({'ok': False, 'message': '没有更新的版本'}), 400
    urls = body.get('urls') or []
    fname = 'Attune-macOS-arm64.dmg' if plat == 'darwin' else ('Attune-Windows-x64.zip' if plat.startswith('win') else 'Attune-Linux-x86_64.tar.gz')
    direct = f'https://github.com/FuerYang0624/Attune/releases/download/v{version}/{fname}'
    # Windows callers may only submit the official ZIP. The backend controls verified mirrors.
    allowed = [direct] if plat.startswith('win') else [direct, f'https://gh-proxy.com/{direct}', f'https://ghfast.top/{direct}']
    safe_urls = [u for u in urls if u in allowed] if isinstance(urls, list) and urls else allowed
    if not safe_urls:
        return jsonify({'ok': False, 'message': '无效的更新包地址'})
    _set_update_job('downloading', 1, f'准备自动更新至 v{version}…', version)
    worker = _run_macos_self_update if plat == 'darwin' else (_run_windows_self_update if plat.startswith('win') else _run_linux_self_update)
    threading.Thread(target=worker, args=(safe_urls, version), daemon=True).start()
    return jsonify({'ok': True, 'job': dict(_UPDATE_JOB)})


@app.route('/api/update/status')
def api_update_status():
    with _UPDATE_LOCK:
        return jsonify({'ok': True, 'job': dict(_UPDATE_JOB)})


@app.route('/api/theme/wallpaper', methods=['GET', 'POST', 'DELETE'])
def api_theme_wallpaper():
    if request.method == 'DELETE':
        for p in (WALLPAPER_FILE, WALLPAPER_META_FILE):
            if os.path.exists(p):
                try:
                    os.remove(p)
                except Exception:
                    pass
        return jsonify({'ok': True, 'has_wallpaper': False})
    if request.method == 'POST':
        f = request.files.get('file')
        if not f:
            return jsonify({'error': '未选择图片文件'}), 400
        raw = f.read(14 * 1024 * 1024)
        if not raw or len(raw) > 12 * 1024 * 1024:
            return jsonify({'error': '图片体积不能超过 12 MB'}), 400
        ctype = f.mimetype or 'image/jpeg'
        if not ctype.startswith('image/'):
            return jsonify({'error': '仅支持图片文件'}), 400
        with open(WALLPAPER_FILE, 'wb') as fp:
            fp.write(raw)
        with open(WALLPAPER_META_FILE, 'w', encoding='utf-8') as fp:
            json.dump({'mime': ctype, 'updated_at': int(time.time())}, fp)
        return jsonify({'ok': True, 'has_wallpaper': True, 'url': f'/api/theme/wallpaper?t={int(time.time())}'})
    if not os.path.exists(WALLPAPER_FILE):
        return '', 404
    mime = 'image/jpeg'
    if os.path.exists(WALLPAPER_META_FILE):
        try:
            mime = json.load(open(WALLPAPER_META_FILE, 'r', encoding='utf-8')).get('mime', mime)
        except Exception:
            pass
    with open(WALLPAPER_FILE, 'rb') as fp:
        data = fp.read()
    return Response(data, status=200, headers={'Content-Type': mime, 'Cache-Control': 'no-cache'})


@app.route('/api/sources')
def api_sources():
    return jsonify([SUPPORTED_SOURCES[sid] for sid in SOURCE_ORDER])


@app.route('/api/categories')
def api_categories():
    return jsonify(CATEGORY_META)


@app.route('/api/settings/cookies', methods=['GET', 'POST'])
def api_cookies():
    if request.method == 'GET':
        return jsonify({'cookies': SETTINGS.get_cookies()})
    data = request.get_json(force=True, silent=True) or {}
    SETTINGS.set_cookies(data.get('cookies') or {})
    MANAGER.reset()
    return jsonify({'ok': True, 'configured': list(SETTINGS.get_cookies().keys())})


# ---------------------------------------------------------------------------
# discovery: Cross-Platform Hot Top 50, Daily 10 Picks, Mood Radios, Public Playlists
# ---------------------------------------------------------------------------
@app.route('/api/health')
def api_health():
    return jsonify({
        'ok': True,
        'name': APP_NAME,
        'zh_name': APP_ZH_NAME,
        'tagline': APP_TAGLINE,
        'version': __version__,
        'sources': len(SUPPORTED_SOURCES),
    })


_BLINDBOX_MOODS = {
    'random':   {'label': '随缘盲盒', 'whisper': '高山流水，这一刻刚好与你共振。', 'queries': ['晴天 周杰伦', '富士山下 陈奕迅', '我怀念的 孙燕姿', '平凡之路 朴树', '大鱼 周深', 'City of Stars', '夜空中最亮的星 逃跑计划', '成都 赵雷', 'Last Dance 伍佰', '红豆 方大同', '起风了 买辣椒也用券', 'River Flows in You Yiruma', 'Blinding Lights The Weeknd', '消愁 毛不易', '海阔天空 Beyond']},
    'midnight': {'label': '深夜微醺', 'whisper': '城市静下来之后，这首歌专门留给清醒的耳朵。', 'queries': ['消愁 毛不易', '红豆 方大同', '克卜勒 孙燕姿', '安和桥 宋冬野', '好久不见 陈奕迅', '慢慢喜欢你 莫文蔚', '奇妙能力歌 陈粒', '像我这样的人 毛不易', '借 毛不易', '我记得 赵雷']},
    'rain':     {'label': '雨天发呆', 'whisper': '听见窗外雨声了吗？旋律刚巧落在心跳的缝隙里。', 'queries': ['青花瓷 周杰伦', '雨的印记 Yiruma', '清明雨上 许嵩', '听见下雨的声音 魏如昀', '阴天 莫文蔚', '安静 周杰伦', '断桥残雪 许嵩', '烟花易冷 周杰伦']},
    'focus':    {'label': '纯音冥想', 'whisper': '零歌词打扰，用纯粹的声波托起你的专注心流。', 'queries': ['River Flows in You Yiruma', 'Summer 久石让', 'Time Hans Zimmer', 'Clair de Lune Debussy', 'Merry Christmas Mr Lawrence 坂本龙一', '夜的钢琴曲五 石进', 'Flower Dance DJ Okawari', 'Experience Ludovico Einaudi']},
    'canto':    {'label': '港乐怀旧', 'whisper': '维港晚风吹过几十年，好旋律从未老去。', 'queries': ['海阔天空 Beyond', '光辉岁月 Beyond', '富士山下 陈奕迅', '浮夸 陈奕迅', '千千阙歌 陈慧娴', '风继续吹 张国荣', '喜帖街 谢安琪', '月半小夜曲 李克勤', '少女的祈祷 杨千嬅']},
    'energy':   {'label': '热血充电', 'whisper': '踩下油门，把今天的疲惫甩在鼓点后面。', 'queries': ['Believer Imagine Dragons', 'Blinding Lights The Weeknd', '孤勇者 陈奕迅', '倔强 五月天', '红日 李克勤', 'Hall of Fame The Script', 'Viva La Vida Coldplay', '蓝莲花 许巍', '夜に駆ける YOASOBI']},
}

_HOME_CMT_SONGS = [
    ('晴天', '周杰伦'), ('海阔天空', 'Beyond'), ('富士山下', '陈奕迅'),
    ('平凡之路', '朴树'), ('我怀念的', '孙燕姿'), ('成都', '赵雷'),
    ('消愁', '毛不易'), ('夜空中最亮的星', '逃跑计划'), ('大鱼', '周深'),
    ('七里香', '周杰伦'), ('后来', '刘若英'), ('红豆', '方大同'),
    ('演员', '薛之谦'), ('光辉岁月', 'Beyond'), ('小幸运', '田馥甄'),
]
_HOME_CMT_CACHE = {'ts': 0, 'items': []}


def _pick_home_hot_comment(force_new=False, previous=''):
    now = time.time()
    if (not force_new) and _HOME_CMT_CACHE['items'] and (now - _HOME_CMT_CACHE['ts'] < 1800):
        return random.choice(_HOME_CMT_CACHE['items'])
    recent = {p['song_name'] for p in _HOME_CMT_CACHE['items'][-5:]}
    recent.add(previous)
    song, artist = random.choice([t for t in _HOME_CMT_SONGS if t[0] not in recent] or _HOME_CMT_SONGS)
    try:
        res = COMMENTS.fetch_comments(song, artist)
        hots = [c for c in (res.get('hot_comments') or []) if c.get('content') and 10 <= len(c['content']) <= 140]
        if hots:
            pick = random.choice(hots[:6])
            item = {
                'song_name': song, 'singers': artist,
                'id': pick.get('id') or '',
                'platform_id': pick.get('platform_id') or '',
                'platform_label': pick.get('platform_label') or '',
                'time_str': pick.get('time_str') or '',
                'user': pick.get('user') or '乐迷',
                'avatar': pick.get('avatar') or '',
                'content': pick.get('content') or '',
                'liked_count': int(pick.get('liked_count') or 0),
                'cover_url': f'/api/cover/lookup?song={quote(song)}&artist={quote(artist)}',
            }
            _HOME_CMT_CACHE['ts'] = now
            _HOME_CMT_CACHE['items'] = (list(_HOME_CMT_CACHE['items']) + [item])[-16:]
            return item
    except Exception:
        pass
    # Do not present a fabricated comment or like count when offline.
    items = [item for item in _HOME_CMT_CACHE['items'] if item['song_name'] != previous]
    return random.choice(items) if items else None


@app.get('/api/annual-chart/<int:year>')
def api_annual_chart(year):
    payload, status = chart_response(year)
    return jsonify(payload), status


@app.route('/api/quote')
def api_quote():
    refresh = request.args.get('refresh') in ('1', 'true', 'yes')
    try:
        seed = int(request.args.get('seed') or 0)
    except Exception:
        seed = 0
    return jsonify({'ok': True, **get_hourly_quote(refresh=refresh, seed_offset=seed)})


@app.route('/api/home-fun')
def api_home_fun():
    refresh_cmt = request.args.get('refresh_cmt') in ('1', 'true', 'yes')
    only = request.args.get('only')
    if only == 'cards':
        return jsonify(ok=True, quote=get_hourly_quote(refresh=False), quiz=get_quiz_batch(12))
    if only == 'comment':
        return jsonify(ok=True, hot_comment=_pick_home_hot_comment(
            force_new=refresh_cmt, previous=request.args.get('previous', '')[:160]))
    return jsonify({
        'ok': True,
        'quote': get_hourly_quote(refresh=False),
        'quiz': get_quiz_batch(12),
        'hot_comment': _pick_home_hot_comment(force_new=refresh_cmt),
        'blindbox_moods': [{'id': k, 'label': v['label']} for k, v in _BLINDBOX_MOODS.items()],
    })


@app.route('/api/discovery/blindbox')
def api_discovery_blindbox():
    mood = (request.args.get('mood') or 'random').strip().lower()
    cfg = _BLINDBOX_MOODS.get(mood, _BLINDBOX_MOODS['random'])
    q = random.choice(cfg['queries'])
    parts = [p.strip() for p in re.split(r'\s+', q) if p.strip()]
    t_song = parts[0] if parts else q
    t_art = parts[-1] if len(parts) >= 2 else ''
    track = None
    try:
        recs = _direct_qq_turbo_records(q, limit=1, quality='high', target_song=t_song, target_artist=t_art)
        if not recs:
            recs = _direct_netease_turbo_records(q, limit=1, quality='high', target_song=t_song, target_artist=t_art)
        if not recs:
            recs = _direct_kuwo_search_records(q, limit=1, quality='high', target_song=t_song, target_artist=t_art)
        if recs:
            _, track = REGISTRY.add_persisted(recs[0])
    except Exception:
        pass
    if not track:
        charts = CHARTS.get_charts(force_refresh=False)
        pool = (charts.get('top100') or charts.get('top50') or [])
        if pool:
            track = dict(random.choice(pool[:40]))
    if track:
        META_CACHE.put_many([track])
    return jsonify({
        'ok': bool(track),
        'mood': mood,
        'mood_label': cfg['label'],
        'whisper': cfg['whisper'],
        'track': track,
    })


@app.route('/api/bootstrap')
def api_bootstrap():
    '''Single fast round-trip returning everything needed for instant first paint.'''
    charts_data = CHARTS.get_charts(force_refresh=False, wait_timeout=0.16)
    META_CACHE.put_many(charts_data.get('top50') or [])
    META_CACHE.put_many(charts_data.get('extra_pool') or [])
    favs = PLAYLISTS.get_favorite_tracks()
    hist = HISTORY.list()
    taste_snap = TASTE.snapshot()
    local_items = _background_downloads()
    picks = build_daily_picks(
        charts_data, favorite_tracks=favs, history_tracks=hist,
        seed_offset=0, taste_profile=taste_snap, target_count=24, catalog_timeout=0.07,
        mode=request.args.get('mode', 'balanced'),
        playlist_tracks=_collect_all_user_playlist_tracks(),
        local_tracks=local_items, commented_tracks=USER_COMMENTS.list_all(),
    )
    META_CACHE.put_many(picks.get('tracks') or [])
    META_CACHE.put_many(picks.get('rediscover') or [])
    picks['rediscover'] = [PLAYLISTS._public_track(t) for t in picks.get('rediscover', [])]
    picks['updated_str'] = charts_data.get('updated_str', '')
    picks['active_platforms'] = charts_data.get('active_platforms', 0)

    pls = PLAYLISTS.list_playlists(include_tracks=False)
    artist_counts = {}
    for t in favs:
        a = (t.get('singers') or '').split('/')[0].split(',')[0].strip()
        if a and a != '未知艺人':
            artist_counts[a] = artist_counts.get(a, 0) + 2
    for t in hist[:60]:
        a = (t.get('singers') or '').split('/')[0].split(',')[0].strip()
        if a and a != '未知艺人':
            artist_counts[a] = artist_counts.get(a, 0) + 1
    top_artists = [{'name': k, 'score': v} for k, v in sorted(artist_counts.items(), key=lambda kv: -kv[1])[:6]]

    try:
        from . import vocal_ai
        ai_vocal_caps = vocal_ai.runtime_capabilities()
    except Exception:
        ai_vocal_caps = {'available': False}
    local_key_counts = {}
    for it in local_items:
        k = it.get('dl_key') or ''
        if k:
            local_key_counts[k] = local_key_counts.get(k, 0) + 1
    dup_extra = sum(c - 1 for c in local_key_counts.values() if c > 1)
    return jsonify({
        'sources': [SUPPORTED_SOURCES[sid] for sid in SOURCE_ORDER],
        'categories': CATEGORY_META,
        'playlists': pls,
        'favorite_ids': PLAYLISTS.get_favorite_ids(),
        'radios': RADIO_COVERS.get_radios(),
        'icons': ICON_CATALOG,
        'wallpapers': WALLPAPER_CATALOG,
        'has_wallpaper': os.path.exists(WALLPAPER_FILE),
        'ai_vocal': ai_vocal_caps,
        'local_keys': list(local_key_counts.keys()),
        'local_duplicate_count': dup_extra,
        'taste': {
            'onboarded': taste_snap['onboarded'],
            'preferred_artists': taste_snap['preferred_artists'],
            'preferred_styles': taste_snap['preferred_styles'],
        },
        'stats': {
            'favorites_count': len(favs),
            'playlists_count': len(pls),
            'history_count': len(hist),
            'local_count': len(local_items),
            'local_scan_pending': _volume_scan_pending(),
            'my_comments_count': USER_COMMENTS.total_count(),
            'sources_count': len(SUPPORTED_SOURCES),
            'top_artists': top_artists,
        },
        'daily': picks,
        'charts': {
            'refresh_pending': bool(charts_data.get('refresh_pending')),
            'date': charts_data.get('date'),
            'updated_at': charts_data.get('updated_at'),
            'updated_str': charts_data.get('updated_str'),
            'platform_stats': charts_data.get('platform_stats', []),
            'active_platforms': charts_data.get('active_platforms', 0),
            'total_candidates': charts_data.get('total_candidates', 0),
            'top100': charts_data.get('top100') or charts_data.get('top50', []),
            'top50': charts_data.get('top50', []),
            'categories': CHART_CATEGORIES,
        },
        'plaza_meta': {
            'platforms': PLAZA_PLATFORMS,
            'categories': PLAZA_CATEGORIES,
        },
    })


@app.route('/api/stats')
def api_stats():
    pls = PLAYLISTS.list_playlists(include_tracks=False)
    favs = PLAYLISTS.get_favorite_tracks()
    hist = HISTORY.list()
    artist_counts = {}
    for t in favs:
        a = (t.get('singers') or '').split('/')[0].split(',')[0].strip()
        if a and a != '未知艺人':
            artist_counts[a] = artist_counts.get(a, 0) + 2
    for t in hist[:60]:
        a = (t.get('singers') or '').split('/')[0].split(',')[0].strip()
        if a and a != '未知艺人':
            artist_counts[a] = artist_counts.get(a, 0) + 1
    top_artists = [
        {'name': k, 'score': v}
        for k, v in sorted(artist_counts.items(), key=lambda kv: -kv[1])[:6]
    ]
    local_count = len(_background_downloads())
    return jsonify({
        'favorites_count': len(favs),
        'playlists_count': len(pls),
        'history_count': len(hist),
        'local_count': local_count,
        'local_scan_pending': _volume_scan_pending(),
        'my_comments_count': USER_COMMENTS.total_count(),
        'sources_count': len(SUPPORTED_SOURCES),
        'top_artists': top_artists,
    })


_ROAM_DAILY_CACHE = {'date': '', 'slot': -1, 'fresh_tracks': []}
_ROAM_LOCK = threading.Lock()


def _refresh_roam_daily_pool(top_artists):
    '''Daily & time-slot fresh discovery pool for Private Roam FM (never stagnant!).'''
    today = time.strftime('%Y-%m-%d')
    slot = int(time.time() // (6 * 3600))
    with _ROAM_LOCK:
        if _ROAM_DAILY_CACHE['date'] == today and _ROAM_DAILY_CACHE['slot'] == slot and _ROAM_DAILY_CACHE['fresh_tracks']:
            return list(_ROAM_DAILY_CACHE['fresh_tracks'])
    hr = time.localtime().tm_hour
    mood_q = (
        '清晨 轻快 华语' if 5 <= hr < 11 else
        ('午后 慵懒 R&B 民谣' if 11 <= hr < 17 else
         ('傍晚 城市 通勤 流行' if 17 <= hr < 22 else '深夜 治愈 轻柔 助眠'))
    )
    queries = list(top_artists[:3]) + [mood_q, '宝藏单曲 精选']
    fresh = []
    seen = set()

    def _pull(q):
        out = []
        try:
            r = requests.post(
                'https://music.163.com/api/cloudsearch/pc',
                data={'s': q, 'type': 1, 'limit': 12, 'offset': int(slot % 3) * 6},
                headers={'User-Agent': 'Mozilla/5.0', 'Referer': 'https://music.163.com/'},
                timeout=4, verify=False,
            )
            for s in ((r.json().get('result') or {}).get('songs') or []):
                name = (s.get('name') or '').strip()
                if not name:
                    continue
                singers = ' / '.join(a.get('name', '') for a in (s.get('ar') or []) if a.get('name')) or '未知艺人'
                al = s.get('al') or {}
                dur_s = round((s.get('dt') or 0) / 1000.0)
                if dur_s and dur_s < 65:
                    continue
                m, sec = divmod(int(dur_s), 60)
                out.append({
                    'norm_key': make_norm_key(name, singers),
                    'track_id': f'NeteaseMusicClient:{s.get("id") or make_norm_key(name, singers)}',
                    'identifier': str(s.get('id') or ''),
                    'source_id': 'NeteaseMusicClient',
                    'source': '日更漫游',
                    'source_label': f'今日漫游 · {q}',
                    'song_name': name,
                    'singers': singers,
                    'album': al.get('name') or '',
                    'duration': f'{m:02d}:{sec:02d}' if dur_s else '',
                    'duration_sec': dur_s,
                    'cover_url': al.get('picUrl') or '',
                    'ext': '', 'file_size': '', 'lossless': False, 'needs_resolve': True,
                    'recommend_reason': f'每日换新 · {q}',
                })
        except Exception:
            pass
        return out

    with ThreadPoolExecutor(max_workers=4) as ex:
        for batch in ex.map(_pull, queries):
            for it in batch:
                nk = it['norm_key']
                if nk not in seen:
                    seen.add(nk)
                    fresh.append(it)
    if fresh:
        with _ROAM_LOCK:
            _ROAM_DAILY_CACHE.update({'date': today, 'slot': slot, 'fresh_tracks': fresh})
    return fresh


@app.route('/api/roam')
def api_roam():
    '''Private Roam FM: daily-refreshed personalized discovery queue mixing live artist recs, mood & Top 100.'''
    import random
    skip_raw = (request.args.get('skip') or '').strip()
    skip_ids = {s for s in skip_raw.split(',') if s}
    charts_data = CHARTS.get_charts(force_refresh=False)
    taste_snap = TASTE.snapshot()
    disliked_keys = set(taste_snap.get('disliked_keys') or [])
    favs = PLAYLISTS.get_favorite_tracks()
    hist = HISTORY.list()
    recent_keys = {make_norm_key(t.get('song_name', ''), t.get('singers', '')) for t in hist[:15]}

    # Weighted favorite & recently-listened artists for daily live freshness
    artist_scores = {}
    for a in (taste_snap.get('preferred_artists') or []):
        if a:
            artist_scores[a] = artist_scores.get(a, 0) + 4
    for t in favs:
        a = (t.get('singers') or '').split('/')[0].split(',')[0].strip()
        if a and a != '未知艺人':
            artist_scores[a] = artist_scores.get(a, 0) + 3
    for t in hist[:35]:
        a = (t.get('singers') or '').split('/')[0].split(',')[0].strip()
        if a and a != '未知艺人':
            artist_scores[a] = artist_scores.get(a, 0) + 1
    top_artists = [k for k, _ in sorted(artist_scores.items(), key=lambda kv: -kv[1])[:6]]
    taste_artists_low = {k.lower() for k in artist_scores}

    daily_fresh = _refresh_roam_daily_pool(top_artists)
    chart_pool = list(charts_data.get('top100') or charts_data.get('top50') or []) + list(charts_data.get('extra_pool') or [])

    rng = random.Random()
    rng.shuffle(daily_fresh)
    rng.shuffle(chart_pool)

    fresh_picks, liked_matches, soaring_picks, other_picks = [], [], [], []
    for item in daily_fresh:
        nk = item.get('norm_key') or make_norm_key(item.get('song_name', ''), item.get('singers', ''))
        if nk in disliked_keys or nk in recent_keys or item.get('track_id') in skip_ids:
            continue
        fresh_picks.append(dict(item))

    for item in chart_pool:
        nk = item.get('norm_key') or make_norm_key(item.get('song_name', ''), item.get('singers', ''))
        if nk in disliked_keys or item.get('track_id') in skip_ids:
            continue
        a = (item.get('singers') or '').split('/')[0].split(',')[0].strip().lower()
        copy_item = dict(item)
        if a and a in taste_artists_low:
            copy_item['recommend_reason'] = f'漫游匹配 · {item["singers"].split("/")[0].strip()}'
            liked_matches.append(copy_item)
        elif item.get('soaring'):
            copy_item['recommend_reason'] = '漫游发现 · 飙升新歌'
            soaring_picks.append(copy_item)
        else:
            copy_item['recommend_reason'] = f'漫游精选 · 综合 #{item.get("rank", "?")}'
            other_picks.append(copy_item)

    result = []
    seen_nk = set()
    for bucket, quota in ((fresh_picks, 10), (liked_matches, 6), (soaring_picks, 4), (other_picks, 8)):
        for it in bucket:
            if len(result) >= 24:
                break
            nk = it.get('norm_key') or make_norm_key(it.get('song_name', ''), it.get('singers', ''))
            if nk in seen_nk:
                continue
            seen_nk.add(nk)
            result.append(it)
            quota -= 1
            if quota <= 0:
                break
    rng.shuffle(result)
    META_CACHE.put_many(result)
    return jsonify({'tracks': result[:24], 'count': len(result[:24]), 'updated_date': time.strftime('%Y-%m-%d')})


@app.route('/api/alternatives', methods=['POST'])
def api_alternatives():
    '''Find multi-platform, multi-quality playable versions (QQ / NetEase / Kugou / Kuwo / Qishui, Migu backup),
    strictly prioritizing Official Studio Releases and probing real 4-tier availability (128k / 320k / FLAC / Hi-Res).'''
    data = request.get_json(force=True, silent=True) or {}
    song_name = _unescape_meta((data.get('song_name') or '').strip())
    singers = _unescape_meta((data.get('singers') or '').strip())
    target_dur = _parse_dur_sec(data.get('duration_sec') or data.get('duration') or 0)
    req_tid = str(data.get('track_id') or '').strip()
    if not song_name:
        return jsonify({'error': '缺少歌曲名称'}), 400
    primary_artist = re.split(r'[/,&、，]', singers)[0].strip() if singers and singers not in ('未知艺人', '本地音乐') else ''
    keyword = f'{song_name} {primary_artist}'.strip() if primary_artist else song_name

    def _expand_qq_tiers():
        base = _direct_qq_turbo_records(keyword, limit=2, quality='lossless', target_song=song_name, target_artist=singers, target_dur=target_dur)
        if not base and req_tid.startswith('QQMusicClient:'):
            mid0 = req_tid.split(':', 1)[1].split('@@')[0].strip()
            if mid0 and '::' not in mid0:
                p0 = _direct_qq_vkeys_url(mid0, quality='lossless')
                if p0:
                    base = [{
                        'track_id': f'QQMusicClient:{mid0}', 'identifier': mid0,
                        'song_name': song_name, 'singers': singers or '未知艺人', 'album': '',
                        'duration_sec': target_dur, 'duration': f'{target_dur//60}:{target_dur%60:02d}' if target_dur > 0 else '—',
                        'source': 'QQ', 'source_id': 'QQMusicClient', 'source_label': 'QQ音乐',
                        'ext': p0['ext'], 'lossless': p0['lossless'], 'file_size': p0['file_size'],
                        'file_size_bytes': p0['size_bytes'], 'quality_tier': p0['quality_tier'],
                        'quality_label': p0['quality_label'], 'cover_url': '', 'download_url': p0['url'],
                        'headers': p0['headers'], 'cookies': {}, 'lyric': '',
                    }]
        if not base:
            return []
        top = base[0]
        mid = str(top.get('identifier') or '').strip()
        out_recs = list(base)
        if mid:
            have_tiers = {top.get('quality_tier')}
            tier_futs = {
                t: _RESOLVE_POOL.submit(_direct_qq_vkeys_url, mid, t, str(top.get('qq_song_id') or ''), True)
                for t in ('hires', 'lossless', 'high', 'standard') if t not in have_tiers
            }
            for t, tf in tier_futs.items():
                try:
                    tp = tf.result(timeout=2.8)
                except Exception:
                    tp = None
                if tp and tp.get('url'):
                    clone = dict(top)
                    clone.update({
                        'track_id': f'QQMusicClient:{mid}',
                        'ext': tp['ext'],
                        'lossless': tp['lossless'],
                        'file_size': tp['file_size'],
                        'file_size_bytes': tp['size_bytes'],
                        'quality_tier': tp['quality_tier'],
                        'quality_label': tp['quality_label'],
                        'download_url': tp['url'],
                    })
                    out_recs.append(clone)
        return out_recs

    def _expand_ne_tiers():
        base = _direct_netease_turbo_records(keyword, limit=2, quality='lossless', target_song=song_name, target_artist=singers, target_dur=target_dur)
        if not base:
            return []
        top = base[0]
        sid = str(top.get('identifier') or '').strip()
        out_recs = list(base)
        if sid and sid.isdigit():
            have_tiers = {top.get('quality_tier')}
            for t in ('hires', 'high', 'standard'):
                if t in have_tiers:
                    continue
                tp = _direct_netease_id_url(sid, quality=t, strict_tier=True)
                if tp and tp.get('url'):
                    clone = dict(top)
                    clone.update({
                        'track_id': f'NeteaseMusicClient:{sid}',
                        'ext': tp['ext'],
                        'lossless': tp['lossless'],
                        'file_size': tp['file_size'],
                        'file_size_bytes': tp['size_bytes'],
                        'quality_tier': tp['quality_tier'],
                        'quality_label': tp['quality_label'],
                        'download_url': tp['url'],
                    })
                    out_recs.append(clone)
        return out_recs

    def _expand_kw_tiers():
        base = _direct_kuwo_search_records(keyword, limit=2, quality='lossless', target_song=song_name, target_artist=singers, target_dur=target_dur)
        if not base:
            return []
        top = base[0]
        rid = str(top.get('identifier') or '').strip()
        out_recs = list(base)
        if rid and rid.isdigit():
            have_tiers = {top.get('quality_tier')}
            tier_futs = {
                t: _RESOLVE_POOL.submit(_direct_kuwo_resolve_info, rid, int(top.get('duration_sec') or 0), t, True)
                for t in ('high', 'standard') if t not in have_tiers
            }
            for t, tf in tier_futs.items():
                try:
                    tp = tf.result(timeout=2.6)
                except Exception:
                    tp = None
                if tp and tp.get('url'):
                    clone = dict(top)
                    clone.update({
                        'track_id': f'KuwoMusicClient:{rid}',
                        'ext': tp['ext'],
                        'lossless': tp['lossless'],
                        'file_size': tp['file_size'],
                        'file_size_bytes': tp['size_bytes'],
                        'quality_tier': tp['quality_tier'],
                        'quality_label': tp['quality_label'],
                        'download_url': tp['url'],
                    })
                    out_recs.append(clone)
        return out_recs

    def _run_kg():
        return _direct_kugou_turbo_records(keyword, limit=2, quality='lossless', target_song=song_name, target_artist=singers, target_dur=target_dur)

    def _run_soda():
        if req_tid.startswith('SodaMusicClient:'):
            stid = req_tid.split(':', 1)[1].split('@@')[0].strip()
            sp = _direct_soda_track_url(stid)
            if sp:
                return [{
                    'track_id': f'SodaMusicClient:{stid}', 'identifier': stid,
                    'song_name': song_name, 'singers': singers or '未知艺人', 'album': '',
                    'duration_sec': target_dur, 'duration': f'{target_dur//60}:{target_dur%60:02d}' if target_dur > 0 else '—',
                    'source': '汽水', 'source_id': 'SodaMusicClient', 'source_label': '汽水音乐',
                    'ext': sp['ext'], 'lossless': sp['lossless'], 'file_size': sp['file_size'],
                    'file_size_bytes': sp['size_bytes'], 'quality_tier': sp['quality_tier'],
                    'quality_label': sp['quality_label'], 'cover_url': '', 'download_url': sp['url'],
                    'headers': sp['headers'], 'cookies': {}, 'lyric': '',
                }]
        return _direct_soda_turbo_records(keyword, limit=2)

    futs = [
        _ALT_POOL.submit(_expand_qq_tiers),
        _ALT_POOL.submit(_expand_ne_tiers),
        _ALT_POOL.submit(_run_kg),
        _ALT_POOL.submit(_expand_kw_tiers),
        _ALT_POOL.submit(_run_soda),
    ]
    raw_items = []
    try:
        for fut in as_completed(futs, timeout=4.8):
            try:
                recs = fut.result() or []
                raw_items.extend(recs)
            except Exception:
                pass
    except Exception:
        for f in futs:
            if f.done():
                try:
                    raw_items.extend(f.result() or [])
                except Exception:
                    pass
    for f in futs:
        if not f.done():
            f.cancel()

    # Only query Migu as a last-resort supplement if mainstream platforms returned < 2 options!
    if len(raw_items) < 2:
        try:
            raw_items.extend(_direct_migu_search_records(keyword, limit=2) or [])
        except Exception:
            pass

    items = []
    seen = set()
    tier_rank = {'hires': 4, 'lossless': 3, 'high': 2, 'standard': 1}
    for rec in raw_items:
        src_id = rec.get('source_id') or ''
        sname = rec.get('song_name') or ''
        sart = rec.get('singers') or ''
        ext = (rec.get('ext') or 'mp3').lower()
        sz_b = int(rec.get('file_size_bytes') or 0)
        rec.update(aq.for_record(rec))
        q_tier = rec['quality_tier']
        dedup_k = f"{src_id}::{_norm_lyric_token(sname)}::{_norm_lyric_token(sart)}::{q_tier}::{sz_b // 524288}"
        if dedup_k in seen:
            continue
        seen.add(dedup_k)
        sc = _studio_version_score(
            sname, sart, rec.get('album', ''),
            rec.get('duration_sec') or rec.get('duration') or 0,
            song_name, singers, target_dur=target_dur,
            src_id=src_id, lossless=bool(rec.get('lossless')),
            quality_tier=q_tier, size_bytes=sz_b,
        )
        raw_t = f"{sname} {rec.get('album', '')}"
        is_live = bool(_LIVE_VERSION_RE.search(raw_t) and not _LIVE_VERSION_RE.search(song_name))
        # Hard-drop wrong artists, wrong songs, and fake cover uploads! Allow real-artist Live editions at the bottom.
        min_gate = 10 if is_live else 72
        if sc < min_gate:
            continue
        _, payload = REGISTRY.add_persisted(rec)
        payload['file_size_bytes'] = sz_b
        payload['_score'] = sc
        if _NON_STUDIO_ALT_RE.search(raw_t) and not _NON_STUDIO_ALT_RE.search(song_name):
            payload['version_tag'] = '改编/DJ'
        elif is_live:
            payload['version_tag'] = 'Live'
        else:
            payload['version_tag'] = '正式原版'
        items.append(payload)

    items.sort(key=lambda x: (
        0 if x.get('version_tag') == '正式原版' else 1,
        -_PLATFORM_WEIGHTS.get(x.get('source_id'), 0),
        -x.get('_score', 0),
        -tier_rank.get(x.get('quality_tier') or 'high', 2),
    ))
    avail_tiers = []
    for t_key in ('standard', 'high', 'lossless', 'hires'):
        if any(it.get('quality_tier') == t_key and it.get('version_tag') == '正式原版' for it in items) or any(it.get('quality_tier') == t_key for it in items):
            avail_tiers.append(t_key)
    for it in items:
        it.pop('_score', None)
    return jsonify({
        'alternatives': items[:20],
        'available_tiers': avail_tiers,
        'count': len(items[:20]),
    })


_ACCOMP_RE = re.compile(r'(伴奏|纯伴奏|和声伴奏|消音|instrumental|karaoke|off\s*vocal|\binst\.?\b|ktv版|ktv|无声版)', re.I)


def _strip_accomp_title(s):
    s = re.sub(r'[\(\[（【][^)\]）】]*[\)\]）】]', '', str(s or ''))
    s = re.sub(r'[-–—·\s]*(原版伴奏|官方伴奏|纯伴奏|和声伴奏|降调伴奏|升调伴奏|ktv版伴奏|ktv伴奏|伴奏版|伴奏|消音|instrumental|karaoke|off\s*vocal|inst\.?)\s*$', '', s, flags=re.I)
    return _norm_lyric_token(s)


def _accomp_title_matches(sname, nt):
    base_ct = _strip_accomp_title(sname)
    if not nt:
        return True
    if base_ct == nt:
        return True
    if nt in base_ct and len(base_ct) <= len(nt) + 6:
        return True
    return False


def _direct_netease_accomp_search(kw, nt, na, target_dur):
    out = []
    recs = _direct_netease_search_records(kw, limit=8)
    for rec in recs:
        sname = rec.get('song_name') or ''
        salbum = rec.get('album') or ''
        sart = rec.get('singers') or ''
        if not (_ACCOMP_RE.search(sname) or _ACCOMP_RE.search(salbum)):
            continue
        if not _accomp_title_matches(sname, nt):
            continue
        dur = float(rec.get('duration_sec') or 0)
        sc = 65
        if '原版伴奏' in sname or '官方伴奏' in sname or '纯伴奏' in sname or 'ktv' in sname.lower():
            sc += 26
        if na:
            if na in _norm_lyric_token(sart) or na in _norm_lyric_token(sname):
                sc += 65
            else:
                sc -= 15
        if target_dur > 25 and dur > 25:
            diff = abs(dur - target_dur)
            if diff <= 6:
                sc += 42
            elif diff <= 15:
                sc += 20
            elif diff > 35:
                sc -= 35
        rec['track_id'] = f"accomp:ne:{rec.get('identifier')}"
        rec['source_label'] = '网易云伴奏'
        _, payload = REGISTRY.add_persisted(rec)
        payload['_score'] = sc
        out.append(payload)
    return out


def _direct_kuwo_accomp_search(kw, clean_song, nt, na, target_dur):
    out = []
    try:
        r = requests.get(
            'http://search.kuwo.cn/r.s',
            params={'all': kw, 'ft': 'music', 'rformat': 'json', 'encoding': 'utf8', 'rn': '12', 'pn': '0'},
            headers={'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'},
            timeout=5,
        )
        if r.status_code != 200:
            return out
        try:
            data = r.json()
        except Exception:
            data = json.loads(r.text.replace("'", '"'))
        for it in (data.get('abslist') or [])[:12]:
            rid = str(it.get('MUSICRID') or it.get('DC_TARGETID') or '').replace('MUSIC_', '')
            sname = _safe_str(it.get('SONGNAME') or it.get('NAME')).replace('&nbsp;', ' ').strip()
            salbum = _safe_str(it.get('ALBUM')).replace('&nbsp;', ' ').strip()
            sart = _safe_str(it.get('ARTIST')).replace('&nbsp;', ' ').replace('&', ' / ').strip()
            if not rid or not (_ACCOMP_RE.search(sname) or _ACCOMP_RE.search(salbum)):
                continue
            if not _accomp_title_matches(sname, nt):
                continue
            dur = float(it.get('DURATION') or 0)
            sc = 60
            if '原版伴奏' in sname or '官方伴奏' in sname or 'ktv' in sname.lower() or '纯伴奏' in sname:
                sc += 25
            if na:
                if na in _norm_lyric_token(sart) or na in _norm_lyric_token(sname):
                    sc += 60
                else:
                    sc -= 18
            if target_dur > 25 and dur > 25:
                diff = abs(dur - target_dur)
                if diff <= 6:
                    sc += 38
                elif diff <= 15:
                    sc += 18
                elif diff > 35:
                    sc -= 35
            stream_url, ext = _direct_kuwo_resolve_url(rid)
            if not stream_url:
                continue
            pic = str(it.get('web_albumpic_short') or '')
            cover = pic if pic.startswith('http') else (f"https://img4.kuwo.cn/star/albumcover/{pic.replace('120/', '500/', 1)}" if pic else '')
            rec = {
                'track_id': f'accomp:kuwo:{rid}',
                'song_name': sname,
                'singers': sart or '未知艺人',
                'album': _clean_album_name(salbum),
                'duration_sec': int(dur),
                'duration': f'{int(dur)//60}:{int(dur)%60:02d}' if dur > 0 else '—',
                'source': '酷我',
                'source_id': 'KuwoMusicClient',
                'source_label': '酷我伴奏',
                'ext': ext,
                'lossless': ext == 'flac',
                'file_size': '',
                'cover_url': cover,
                'download_url': stream_url,
                'headers': {'User-Agent': 'okhttp/3.10.0'},
                'cookies': {},
                'lyric': '',
            }
            _, payload = REGISTRY.add_persisted(rec)
            payload['_score'] = sc
            out.append(payload)
            if len(out) >= 4:
                break
    except Exception:
        pass
    return out


@app.route('/api/accompaniment', methods=['POST'])
def api_accompaniment():
    '''Search for genuine studio accompaniment / instrumental tracks across NetEase, Kuwo, Migu.'''
    data = request.get_json(force=True, silent=True) or {}
    song_name = (data.get('song_name') or '').strip()
    singers = (data.get('singers') or '').strip()
    target_dur = float(data.get('duration_sec') or 0)
    if not song_name:
        return jsonify({'ok': False, 'error': '缺少歌曲名称'}), 400

    clean_song = re.sub(r'[\(\[（【][^)\]）】]*[\)\]）】]', '', song_name).strip() or song_name
    primary_artist = re.split(r'[/,&、，]', singers)[0].strip() if singers and singers != '未知艺人' else ''
    queries = [f'{clean_song} {primary_artist} 伴奏'.strip(), f'{clean_song} 伴奏']
    nt = _norm_lyric_token(clean_song)
    na = _norm_lyric_token(primary_artist)

    def query_migu(kw):
        out = []
        if 'MiguMusicClient' not in SUPPORTED_SOURCES:
            return out
        try:
            client = MANAGER.client('MiguMusicClient', search_size=6)
            urls = client._constructsearchurls(keyword=kw, rule={}, request_overrides={})
            if not urls:
                return out
            bucket = []
            _safe_search(client, kw, urls[0], bucket, _NullProgress())
            for si in _flatten_song_infos(bucket)[:6]:
                sname = _safe_str(getattr(si, 'song_name', ''))
                salbum = _safe_str(getattr(si, 'album', ''))
                sart = _safe_str(getattr(si, 'singers', ''))
                if not (_ACCOMP_RE.search(sname) or _ACCOMP_RE.search(salbum)):
                    continue
                if not _accomp_title_matches(sname, nt):
                    continue
                _, payload = REGISTRY.add_song_info(si, 'MiguMusicClient')
                sc = 50
                if '原版伴奏' in sname or '官方伴奏' in sname or 'ktv' in sname.lower() or '纯伴奏' in sname:
                    sc += 24
                if na:
                    if na in _norm_lyric_token(sart) or na in _norm_lyric_token(sname):
                        sc += 55
                    else:
                        sc -= 20
                dur = float(payload.get('duration_sec') or 0)
                if target_dur > 25 and dur > 25:
                    diff = abs(dur - target_dur)
                    if diff <= 6:
                        sc += 38
                    elif diff <= 14:
                        sc += 18
                    elif diff > 30:
                        sc -= 35
                payload['_score'] = sc
                out.append(payload)
        except Exception:
            pass
        return out

    items = []
    seen = set()
    pool = ThreadPoolExecutor(max_workers=5)
    try:
        futs = [
            pool.submit(_direct_netease_accomp_search, queries[0], nt, na, target_dur),
            pool.submit(_direct_netease_accomp_search, queries[1], nt, na, target_dur),
            pool.submit(_direct_kuwo_accomp_search, queries[0], clean_song, nt, na, target_dur),
            pool.submit(_direct_kuwo_accomp_search, queries[1], clean_song, nt, na, target_dur),
            pool.submit(query_migu, queries[0]),
        ]
        for fut in as_completed(futs, timeout=7):
            try:
                for it in fut.result():
                    key = f"{it.get('source_id')}::{it.get('song_name')}::{it.get('singers')}::{it.get('duration_sec')}"
                    if key not in seen:
                        seen.add(key)
                        items.append(it)
            except Exception:
                pass
    except Exception:
        pass
    finally:
        pool.shutdown(wait=False, cancel_futures=True)

    items.sort(key=lambda x: (-x.get('_score', 0), not x.get('lossless', False)))
    for it in items:
        it.pop('_score', None)
    return jsonify({'ok': bool(items), 'tracks': items[:8], 'count': len(items[:8])})


@app.route('/api/ai-vocal/capabilities')
def api_ai_vocal_capabilities():
    try:
        from . import vocal_ai
        return jsonify({'ok': True, **vocal_ai.runtime_capabilities()})
    except Exception:
        return jsonify({'ok': True, 'available': False})


@app.route('/api/ai-vocal/separate', methods=['POST'])
def api_ai_vocal_separate():
    '''Start or return cached local AI neural vocal/accompaniment separation (UVR-MDX-Net).'''
    try:
        from . import vocal_ai
    except Exception:
        return jsonify({'ok': False, 'error': '当前精简版本未内置本地 AI 人声分离模型'}), 501
    data = request.get_json(force=True, silent=True) or {}
    token = (data.get('token') or '').strip()
    local_rel = (data.get('local_relpath') or '').strip()
    audio_url = (data.get('audio_url') or '').strip()
    song_name = (data.get('song_name') or '').strip()
    singers = (data.get('singers') or '').strip()
    track_id = (data.get('track_id') or '').strip()

    input_source = ''
    headers = None
    id_seed = ''

    if local_rel:
        root_real = os.path.realpath(get_active_download_dir())
        full = os.path.realpath(os.path.join(root_real, local_rel))
        if full.startswith(root_real + os.sep) and os.path.isfile(full):
            input_source = full
            id_seed = f'local::{local_rel}::{os.path.getsize(full)}'
    elif token:
        entry = REGISTRY.get(token)
        if not entry:
            return jsonify({'ok': False, 'error': '当前音轨链接已过期，请重新点击播放后再分离'}), 404
        raw_bytes = entry.get('downloaded_contents')
        if isinstance(raw_bytes, (bytes, bytearray)) and len(raw_bytes) > 4096:
            ext = (entry.get('ext') or 'mp3').lstrip('.').lower()
            seed_str = track_id or f'{song_name}::{singers}::{len(raw_bytes)}'
            stem_key_tmp = vocal_ai.make_stem_key(seed_str)
            tmp_file = vocal_ai.stems_dir() / f'_src_{stem_key_tmp}.{ext}'
            if not tmp_file.is_file():
                tmp_file.write_bytes(bytes(raw_bytes))
            input_source = str(tmp_file)
            id_seed = seed_str
        else:
            url = entry.get('download_url') or ''
            if not url.startswith('http'):
                return jsonify({'ok': False, 'error': '无法获取有效音频流地址'}), 400
            input_source = url
            headers = dict(entry.get('headers') or {})
            id_seed = track_id or f'{song_name}::{singers}::{entry.get("source_id") or ""}' or url
    elif audio_url.startswith('http://') or audio_url.startswith('https://'):
        input_source = audio_url
        id_seed = track_id or f'{song_name}::{singers}' or audio_url
    else:
        return jsonify({'ok': False, 'error': '缺少可分离的音频来源'}), 400

    try:
        start_sec = max(0.0, float(data.get('start_sec') or 0.0))
    except Exception:
        start_sec = 0.0
    stem_key = vocal_ai.make_stem_key(id_seed or input_source)
    job = vocal_ai.start_separation_job(
        stem_key=stem_key,
        input_source=input_source,
        headers=headers,
        title=f'{song_name} - {singers}'.strip(' -'),
        start_sec=start_sec,
    )
    return jsonify({'ok': job.get('status') != 'error', **job})


@app.route('/api/ai-vocal/status/<job_id>')
def api_ai_vocal_status(job_id):
    try:
        from . import vocal_ai
    except Exception:
        return jsonify({'ok': False, 'status': 'not_found'}), 404
    safe_id = re.sub(r'[^a-zA-Z0-9_-]', '', job_id or '')
    if not safe_id:
        return jsonify({'ok': False, 'status': 'not_found'}), 404
    st = vocal_ai.get_job_status(safe_id)
    return jsonify({'ok': st.get('status') not in ('error', 'not_found'), **st})


@app.route('/api/ai-vocal/stem/<stem_key>/<kind>')
def api_ai_vocal_stem(stem_key, kind):
    try:
        from . import vocal_ai
    except Exception:
        return 'not found', 404
    safe_key = re.sub(r'[^a-zA-Z0-9_-]', '', stem_key or '')
    if not safe_key or kind not in ('accomp', 'vocal', 'preview_accomp', 'preview_vocal'):
        return 'not found', 404
    stem_file = vocal_ai.stems_dir() / safe_key / f'{kind}.mp3'
    if not stem_file.is_file():
        return 'stem not ready', 404
    full = str(stem_file)
    total = os.path.getsize(full)
    range_header = request.headers.get('Range')
    if range_header and range_header.startswith('bytes='):
        parts = range_header[6:].split(',')[0].split('-')
        start = int(parts[0]) if parts[0] else 0
        end = int(parts[1]) if len(parts) > 1 and parts[1] else total - 1
        start = max(0, min(start, total - 1))
        end = max(start, min(end, total - 1))
        length = end - start + 1

        def gen():
            with open(full, 'rb') as fp:
                fp.seek(start)
                left = length
                while left > 0:
                    buf = fp.read(min(64 * 1024, left))
                    if not buf:
                        break
                    left -= len(buf)
                    yield buf

        return Response(gen(), status=206, headers={
            'Content-Type': 'audio/mpeg',
            'Accept-Ranges': 'bytes',
            'Content-Range': f'bytes {start}-{end}/{total}',
            'Content-Length': str(length),
            'Cache-Control': 'public, max-age=86400',
        })
    return send_file(full, mimetype='audio/mpeg', conditional=True)


@app.route('/api/playlists/export')
def api_playlists_export():
    data = PLAYLISTS.export_all()
    data['exported_at'] = int(time.time())
    body = json.dumps(data, ensure_ascii=False, indent=2)
    return Response(body, mimetype='application/json', headers={
        'Content-Disposition': 'attachment; filename="soundtrack-playlists-backup.json"'
    })


@app.route('/api/playlists/import-json', methods=['POST'])
def api_playlists_import_json():
    data = request.get_json(force=True, silent=True) or {}
    try:
        n_pl, n_tr = PLAYLISTS.import_backup(data)
        return jsonify({'ok': True, 'imported_playlists': n_pl, 'imported_tracks': n_tr})
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


_WM_RE = re.compile(r'\s*[\[\(【（]\s*(?:music\.migu\.cn|migu\.cn|migu\s*music|kuwo\.cn|kugou\.com|music\.163\.com|y\.qq\.com)\s*[\]\)】）]\s*', re.IGNORECASE)


def _strip_source_watermark(val):
    return _WM_RE.sub('', _unescape_meta(str(val or ''))).strip()


def _dl_dedup_key(song_name, singers):
    s = _strip_source_watermark(song_name).lower()
    a = _strip_source_watermark(singers).lower()
    a_first = re.split(r'[/,&、，]+', a)[0].strip() if a else ''
    s_norm = re.sub(r'[^\w\u4e00-\u9fff]+', '', s)
    a_norm = re.sub(r'[^\w\u4e00-\u9fff]+', '', a_first)
    if not s_norm:
        return ''
    return f'{s_norm}::{a_norm}'


def _find_existing_download(song_name, singers):
    target_key = _dl_dedup_key(song_name, singers)
    if not target_key:
        return None
    for item in _scan_local_downloads():
        if item.get('dl_key') == target_key and item.get('size_bytes', 0) >= 50000:
            return item
    return None


_GARBAGE_ID3_TITLE_RE = re.compile(
    r'^(?:track|audio\s*track|audiotrack|unknown(?:\s*title|\s*track)?|untitled|noname|no\s*title|music|song|未知(?:曲目|歌曲|标题)?|无标题|曲目|音轨)[\s_\-\.#]*\d*$|^\d{1,3}$',
    re.IGNORECASE,
)
_GARBAGE_ID3_ARTIST_RE = re.compile(
    r'^(?:unknown(?:\s*artist)?|various(?:\s*artists)?|va|track\s*\d*|artist|未知(?:歌手|艺人|艺术家)?|群星)$',
    re.IGNORECASE,
)


# Only a foreground library operation may populate this process-local snapshot.
# Keep the root and its rows together so an old directory never supplies a new one.
_volume_index = ('', ())


def _volume_scan_pending():
    path = SETTINGS.get_configured_download_dir() or DEFAULT_DOWNLOAD_DIR
    return _mac_volume_path(path) and _volume_index[0] != path


def _background_downloads():
    path = SETTINGS.get_configured_download_dir() or DEFAULT_DOWNLOAD_DIR
    if not _mac_volume_path(path):
        return _scan_local_downloads()
    root, rows = _volume_index
    return [dict(row) for row in rows] if root == path else []


def _scan_local_downloads():
    global _volume_index
    AUDIO_EXTS = {'.mp3', '.flac', '.wav', '.m4a', '.aac', '.ogg', '.opus', '.ape'}
    SKIP_DIRS = {'@eadir', '#recycle', '$recycle.bin', 'system volume information', 'comments'}
    active_dir = get_active_download_dir()
    root_real = os.path.realpath(active_dir)
    items = []
    if not os.path.isdir(root_real):
        _volume_index = ('', ())
        return items
    for dirpath, dirnames, filenames in os.walk(root_real):
        dirnames[:] = [
            d for d in dirnames
            if not d.startswith('.') and not d.startswith('._') and d.lower() not in SKIP_DIRS
        ]
        for fn in filenames:
            if fn.startswith('.') or fn.startswith('._'):
                continue
            ext = os.path.splitext(fn)[1].lower()
            if ext not in AUDIO_EXTS:
                continue
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root_real).replace(os.sep, '/')
            try:
                st = os.stat(full)
                size_bytes = int(st.st_size)
                if size_bytes < 16384:
                    continue
                size_mb = f'{size_bytes / 1048576:.2f} MB'
                mtime = int(st.st_mtime)
            except Exception:
                continue
            stem = os.path.splitext(fn)[0]
            parts = stem.split(' - ', 1)
            fn_song = parts[0].strip() if len(parts) == 2 else stem
            fn_singers = parts[1].strip().replace(' _ ', ' / ').replace('、', ' / ') if len(parts) == 2 else ''
            song_name = fn_song
            singers = fn_singers or '本地音乐'
            album = ''
            dur_str = ''
            dur_sec = 0
            tag = None
            prefix = None
            try:
                # TinyTag may reject old downloads saved under a misleading suffix.
                with open(full, 'rb') as fp:
                    prefix = aq.local_prefix(fp)
                    fp.seek(0)
                    tag = TinyTag.get(file_obj=fp)
                t_title = str(tag.title or '').strip()
                if t_title and not _GARBAGE_ID3_TITLE_RE.match(t_title):
                    song_name = t_title
                t_artist = str(tag.artist or '').strip()
                if t_artist and (not _GARBAGE_ID3_ARTIST_RE.match(t_artist) or not fn_singers):
                    singers = t_artist
                if tag.album:
                    t_alb = str(tag.album).strip()
                    if t_alb and not _GARBAGE_ID3_TITLE_RE.match(t_alb):
                        album = t_alb
                if tag.duration:
                    dur_sec = int(round(tag.duration))
                    m, s = divmod(int(tag.duration), 60)
                    dur_str = f'{m:02d}:{s:02d}'
            except Exception:
                pass
            song_name = _strip_source_watermark(song_name) or fn_song or stem
            singers = _strip_source_watermark(singers) or fn_singers or '本地音乐'
            album = _strip_source_watermark(album)
            folder = rel.split('/')[0] if '/' in rel else '本地'
            clean_ext = ext.lstrip('.')
            items.append({
                'track_id': f'local:{rel}',
                'local_path': rel,
                'source_id': 'LocalLibrary',
                'source': folder,
                'source_label': f'本地离线 · {folder}',
                'song_name': song_name,
                'singers': singers,
                'album': album,
                'duration': dur_str,
                'duration_sec': dur_sec,
                'file_size': size_mb,
                'size_bytes': size_bytes,
                'ext': clean_ext,
                'file_size_bytes': size_bytes,
                **aq.profile(clean_ext, bitrate=getattr(tag, 'bitrate', 0),
                             sample_rate=getattr(tag, 'samplerate', 0), bit_depth=getattr(tag, 'bitdepth', 0),
                             size=size_bytes, duration=dur_sec, local=True, prefix=prefix),
                'cover_url': f'/api/cover/lookup?song={quote(song_name)}&artist={quote(singers)}',
                'dl_key': _dl_dedup_key(song_name, singers),
                'has_lyric': False,
                'is_local': True,
                'mtime': mtime,
            })
    items.sort(key=lambda x: -x['mtime'])
    if _mac_volume_path(active_dir):
        _volume_index = (active_dir, tuple(dict(item) for item in items))
    else:
        _volume_index = ('', ())
    return items


@app.route('/api/downloads/local')
def api_downloads_local():
    tracks = _scan_local_downloads()
    counts = {}
    total_bytes = 0
    for t in tracks:
        total_bytes += int(t.get('size_bytes') or 0)
        k = t.get('dl_key') or ''
        if k:
            counts[k] = counts.get(k, 0) + 1
    dup_count = sum(c - 1 for c in counts.values() if c > 1)
    cfg_dir = SETTINGS.get_configured_download_dir()
    active_dir = get_active_download_dir()
    mounted, unmounted_vol = _check_macos_volume_mounted(cfg_dir) if cfg_dir else (True, '')
    return jsonify({
        'tracks': tracks,
        'count': len(tracks),
        'total_size_mb': round(total_bytes / 1048576, 2),
        'duplicate_count': dup_count,
        'local_keys': list(counts.keys()),
        'dir': active_dir,
        'configured_dir': cfg_dir or DEFAULT_DOWNLOAD_DIR,
        'default_dir': DEFAULT_DOWNLOAD_DIR,
        'is_custom_dir': bool(cfg_dir),
        'nas_unmounted': not mounted,
        'unmounted_volume': unmounted_vol,
    })


def _detect_storage_candidates() -> list:
    """Detect convenient local music directories plus mounted external drives & SMB/NFS NAS volumes."""
    cands = [
        {'label': 'Attune 默认目录', 'path': DEFAULT_DOWNLOAD_DIR, 'kind': 'default'},
        {'label': '系统音乐文件夹', 'path': os.path.expanduser('~/Music/Attune'), 'kind': 'music'},
    ]
    if sys.platform == 'darwin':
        skip_prefixes = ('Macintosh HD', 'Preboot', 'Recovery', 'VM', 'Update', 'com.apple.', 'Time Machine')
        try:
            # List mount names from the local parent only. Do not stat each share.
            for name in sorted(os.listdir('/Volumes')):
                if name.startswith(('.',) + skip_prefixes):
                    continue
                vpath = os.path.join('/Volumes', name)
                cands.append({
                    'label': f'外接磁盘 / NAS：{name}',
                    'path': os.path.join(vpath, 'AttuneMusic'),
                    'volume_root': vpath,
                    'kind': 'nas',
                })
        except OSError:
            pass
    return cands


def _get_disk_usage_info(path_str: str) -> dict:
    probe = path_str
    while probe and not os.path.exists(probe):
        parent = os.path.dirname(probe)
        if parent == probe:
            break
        probe = parent
    try:
        u = shutil.disk_usage(probe or DEFAULT_DOWNLOAD_DIR)
        return {
            'free_gb': round(u.free / (1024 ** 3), 1),
            'total_gb': round(u.total / (1024 ** 3), 1),
        }
    except Exception:
        return {'free_gb': 0.0, 'total_gb': 0.0}


_MIGRATE_LOCK = threading.Lock()
_MIGRATE_PROGRESS = {
    'active': False,
    'done': 0,
    'total': 0,
    'bytes': 0,
    'current': '',
}


@app.route('/api/downloads/migrate-progress')
def api_downloads_migrate_progress():
    with _MIGRATE_LOCK:
        snap = dict(_MIGRATE_PROGRESS)
    pct = round(snap['done'] / snap['total'] * 100) if snap['total'] > 0 else 0
    return jsonify({**snap, 'percent': min(100, pct), 'mb': round(snap['bytes'] / 1048576, 1)})


def _migrate_download_library(src_dir: str, dst_dir: str, mode: str = 'move') -> dict:
    """Byte-verified, xattr-free (zero AppleDouble '._*') cross-volume / NAS migration with live progress."""
    if mode not in ('move', 'copy'):
        return {'migrated': 0, 'skipped': 0, 'bytes': 0, 'errors': []}
    src_real = os.path.realpath(src_dir)
    dst_real = os.path.realpath(dst_dir)
    if src_real == dst_real or not os.path.isdir(src_real):
        return {'migrated': 0, 'skipped': 0, 'bytes': 0, 'errors': []}

    ALLOWED_EXTS = {'.mp3', '.flac', '.wav', '.m4a', '.aac', '.ogg', '.opus', '.ape', '.lrc', '.md', '.txt'}
    SKIP_DIRS = {'@eadir', '#recycle', '$recycle.bin', 'system volume information'}
    file_jobs = []
    for dirpath, dirnames, filenames in os.walk(src_real):
        dirnames[:] = [d for d in dirnames if not d.startswith('.') and not d.startswith('._') and d.lower() not in SKIP_DIRS]
        dp_real = os.path.realpath(dirpath)
        if dp_real == dst_real or dp_real.startswith(dst_real + os.sep):
            continue
        for fn in filenames:
            if fn.startswith('.') or fn.startswith('._'):
                continue
            ext = os.path.splitext(fn)[1].lower()
            if ext not in ALLOWED_EXTS:
                continue
            s_full = os.path.join(dirpath, fn)
            rel = os.path.relpath(s_full, src_real)
            file_jobs.append((s_full, os.path.join(dst_real, rel), fn))

    with _MIGRATE_LOCK:
        _MIGRATE_PROGRESS.update({'active': True, 'done': 0, 'total': len(file_jobs), 'bytes': 0, 'current': ''})

    migrated = 0
    skipped = 0
    moved_bytes = 0
    errors = []

    try:
        for idx, (s_full, d_full, fn) in enumerate(file_jobs, 1):
            with _MIGRATE_LOCK:
                _MIGRATE_PROGRESS['current'] = fn
            try:
                os.makedirs(os.path.dirname(d_full), exist_ok=True)
                s_size = os.path.getsize(s_full)
                if os.path.isfile(d_full) and os.path.getsize(d_full) >= s_size:
                    if mode == 'move':
                        try:
                            os.remove(s_full)
                        except Exception:
                            pass
                    skipped += 1
                else:
                    tmp_dst = d_full + '.part'
                    # Pure content copy without macOS xattr so SMB/exFAT NAS never spawns '._*' ghost files!
                    shutil.copyfile(s_full, tmp_dst)
                    if os.path.getsize(tmp_dst) != s_size:
                        try:
                            os.remove(tmp_dst)
                        except Exception:
                            pass
                        raise IOError(f'字节校验不一致：{fn}')
                    os.replace(tmp_dst, d_full)
                    if mode == 'move':
                        os.remove(s_full)
                    migrated += 1
                    moved_bytes += s_size
            except Exception as exc:
                errors.append(f'{fn}: {exc}')
            with _MIGRATE_LOCK:
                _MIGRATE_PROGRESS['done'] = idx
                _MIGRATE_PROGRESS['bytes'] = moved_bytes
    finally:
        with _MIGRATE_LOCK:
            _MIGRATE_PROGRESS['active'] = False
            _MIGRATE_PROGRESS['current'] = ''

    if mode == 'move':
        for dirpath, dirnames, filenames in os.walk(src_real, topdown=False):
            if os.path.realpath(dirpath) == src_real:
                continue
            try:
                rem = [x for x in os.listdir(dirpath) if x not in ('.DS_Store',) and not x.startswith('._')]
                if not rem:
                    shutil.rmtree(dirpath, ignore_errors=True)
            except Exception:
                pass

    return {'migrated': migrated, 'skipped': skipped, 'bytes': moved_bytes, 'errors': errors[:8]}


@app.route('/api/downloads/dir', methods=['GET', 'POST'])
def api_downloads_dir():
    if request.method == 'GET':
        cfg_dir = SETTINGS.get_configured_download_dir()
        active_dir = cfg_dir or DEFAULT_DOWNLOAD_DIR
        deferred = _mac_volume_path(active_dir)
        tracks = _background_downloads()
        total_bytes = sum(int(t.get('size_bytes') or 0) for t in tracks)
        usage = {'free_gb': None, 'total_gb': None} if deferred else _get_disk_usage_info(active_dir)
        return jsonify({
            'ok': True,
            'dir': active_dir,
            'configured_dir': cfg_dir or DEFAULT_DOWNLOAD_DIR,
            'default_dir': DEFAULT_DOWNLOAD_DIR,
            'is_custom': bool(cfg_dir),
            'volume_deferred': deferred,
            'nas_unmounted': None if deferred else False,
            'unmounted_volume': '',
            'track_count': len(tracks),
            'total_size_mb': round(total_bytes / 1048576, 2),
            'free_gb': usage['free_gb'],
            'total_gb': usage['total_gb'],
            'candidates': _detect_storage_candidates(),
        })

    data = request.get_json(force=True, silent=True) or {}
    raw_target = str(data.get('dir') or '').strip()
    migrate_mode = str(data.get('migrate_mode') or 'move').strip().lower()
    if migrate_mode not in ('move', 'copy', 'none'):
        migrate_mode = 'none'
    if not raw_target:
        return jsonify({'ok': False, 'error': '请输入或选择有效的目标文件夹路径'}), 400

    target_dir = os.path.abspath(os.path.expanduser(raw_target))
    mounted, unmounted_vol = _check_macos_volume_mounted(target_dir)
    if not mounted:
        return jsonify({
            'ok': False,
            'error': f'未检测到已挂载的存储卷 {unmounted_vol}，请先在访达中连接你的 NAS 或插入外接硬盘后再试',
        }), 400

    try:
        os.makedirs(target_dir, exist_ok=True)
        probe_file = os.path.join(target_dir, f'.attune_write_test_{uuid.uuid4().hex[:6]}')
        with open(probe_file, 'w', encoding='utf-8') as fp:
            fp.write('ok')
        os.remove(probe_file)
    except Exception as err:
        return jsonify({'ok': False, 'error': f'目标目录不可写（请检查文件夹或 NAS 读写权限）：{err}'}), 400

    mig_stats = {'migrated': 0, 'skipped': 0, 'bytes': 0, 'errors': []}
    if migrate_mode in ('move', 'copy'):
        mig_stats = _migrate_download_library(get_active_download_dir(), target_dir, mode=migrate_mode)

    saved_dir = SETTINGS.set_download_dir(target_dir)
    after_tracks = _scan_local_downloads()
    usage = _get_disk_usage_info(saved_dir)
    return jsonify({
        'ok': True,
        'dir': saved_dir,
        'is_custom': os.path.realpath(saved_dir) != os.path.realpath(DEFAULT_DOWNLOAD_DIR),
        'migrate_mode': migrate_mode,
        'migrated_count': mig_stats['migrated'],
        'skipped_count': mig_stats['skipped'],
        'migrated_mb': round(mig_stats['bytes'] / 1048576, 2),
        'errors': mig_stats['errors'],
        'track_count': len(after_tracks),
        'free_gb': usage['free_gb'],
    })


@app.route('/api/downloads/dir/pick', methods=['POST'])
def api_downloads_dir_pick():
    """Fallback native OS folder chooser when invoked outside WKWebView native bridge."""
    if sys.platform == 'darwin':
        try:
            script = 'POSIX path of (choose folder with prompt "选择 Attune 知音下载与曲库目录（支持本地目录、移动硬盘与已挂载的 NAS 文件夹）：")'
            res = subprocess.run(['osascript', '-e', script], capture_output=True, text=True, timeout=120)
            if res.returncode == 0 and res.stdout.strip():
                return jsonify({'ok': True, 'dir': res.stdout.strip().rstrip('/') or '/'})
            return jsonify({'ok': False, 'cancelled': True})
        except Exception as err:
            return jsonify({'ok': False, 'error': str(err)}), 500
    return jsonify({'ok': False, 'error': '请在输入框中填入目标文件夹路径'}), 400


@app.route('/api/downloads/stream/<path:relpath>')
def api_downloads_stream(relpath):
    root_real = os.path.realpath(get_active_download_dir())
    full = os.path.realpath(os.path.join(root_real, relpath))
    if not full.startswith(root_real + os.sep) or not os.path.isfile(full):
        return 'not found', 404
    ext = os.path.splitext(full)[1].lower().lstrip('.')
    with open(full, 'rb') as fp:
        ext = aq.inspect_header(aq.local_prefix(fp)).get('ext', ext)
    mime = RESULT_EXT_TO_MIME.get(ext, 'application/octet-stream')
    # Werkzeug handles suffix ranges, unsatisfiable offsets and If-Range.
    return send_from_directory(os.path.dirname(full), os.path.basename(full), mimetype=mime, conditional=True)


@app.route('/api/downloads/reveal', methods=['POST'])
def api_downloads_reveal():
    '''Reveal a downloaded file or the downloads folder in macOS Finder.'''
    data = request.get_json(force=True, silent=True) or {}
    rel = (data.get('local_path') or '').strip()
    root_real = os.path.realpath(get_active_download_dir(ensure_exists=True))
    target = os.path.realpath(os.path.join(root_real, rel)) if rel else root_real
    if not (target == root_real or target.startswith(root_real + os.sep)) or not os.path.exists(target):
        return jsonify({'error': '文件不存在'}), 404
    try:
        if os.path.isfile(target):
            subprocess.Popen(['open', '-R', target])
        else:
            subprocess.Popen(['open', target])
        return jsonify({'ok': True})
    except Exception as err:
        return jsonify({'error': str(err)}), 500


@app.route('/api/downloads/file', methods=['DELETE', 'POST'])
def api_downloads_delete():
    '''Safely delete a locally downloaded song file (and matching .lrc sidecar) inside DOWNLOAD_DIR.'''
    data = request.get_json(force=True, silent=True) or {}
    rel = (data.get('local_path') or '').strip()
    if not rel:
        return jsonify({'ok': False, 'error': '缺少文件路径'}), 400
    root_real = os.path.realpath(get_active_download_dir())
    target = os.path.realpath(os.path.join(root_real, rel))
    if not target.startswith(root_real + os.sep) or not os.path.isfile(target):
        return jsonify({'ok': False, 'error': '本地文件不存在'}), 404
    try:
        os.remove(target)
        # Also remove matching sidecar .lrc if present
        lrc_side = os.path.splitext(target)[0] + '.lrc'
        if os.path.isfile(lrc_side) and os.path.realpath(lrc_side).startswith(root_real + os.sep):
            try:
                os.remove(lrc_side)
            except Exception:
                pass
        parent = os.path.dirname(target)
        if parent != root_real and os.path.isdir(parent) and not os.listdir(parent):
            try:
                os.rmdir(parent)
            except Exception:
                pass
        tracks = _scan_local_downloads()
        return jsonify({'ok': True, 'count': len(tracks)})
    except Exception as err:
        return jsonify({'ok': False, 'error': str(err)}), 500


@app.route('/api/downloads/batch-delete', methods=['POST'])
def api_downloads_batch_delete():
    '''Safely delete multiple local downloaded audio files inside DOWNLOAD_DIR.'''
    data = request.get_json(force=True, silent=True) or {}
    rels = data.get('local_paths') or []
    if not isinstance(rels, list) or not rels:
        return jsonify({'ok': False, 'error': '未选择要删除的文件'}), 400
    root_real = os.path.realpath(get_active_download_dir())
    removed = 0
    for rel in rels:
        r = str(rel or '').strip()
        if not r:
            continue
        target = os.path.realpath(os.path.join(root_real, r))
        if not target.startswith(root_real + os.sep) or not os.path.isfile(target):
            continue
        try:
            os.remove(target)
            removed += 1
            lrc_side = os.path.splitext(target)[0] + '.lrc'
            if os.path.isfile(lrc_side) and os.path.realpath(lrc_side).startswith(root_real + os.sep):
                try:
                    os.remove(lrc_side)
                except Exception:
                    pass
            parent = os.path.dirname(target)
            if parent != root_real and os.path.isdir(parent) and not os.listdir(parent):
                try:
                    os.rmdir(parent)
                except Exception:
                    pass
        except Exception:
            pass
    tracks = _scan_local_downloads()
    return jsonify({'ok': True, 'removed': removed, 'count': len(tracks)})


@app.route('/api/downloads/deduplicate', methods=['POST'])
def api_downloads_deduplicate():
    '''Scan DOWNLOAD_DIR, group duplicates by normalized (song, artist), keep highest quality/largest file.'''
    items = _scan_local_downloads()
    groups = {}
    for it in items:
        k = it.get('dl_key') or ''
        if not k:
            continue
        groups.setdefault(k, []).append(it)

    root_real = os.path.realpath(get_active_download_dir())
    removed_files = []
    freed_bytes = 0
    for k, grp in groups.items():
        if len(grp) <= 1:
            continue
        # Keep highest quality: lossless first, then larger file size, then newer mtime
        grp.sort(key=lambda x: (1 if x.get('lossless') else 0, x.get('size_bytes', 0), x.get('mtime', 0)), reverse=True)
        for dup in grp[1:]:
            rel = dup.get('local_path') or ''
            target = os.path.realpath(os.path.join(root_real, rel))
            if target.startswith(root_real + os.sep) and os.path.isfile(target):
                try:
                    sz = dup.get('size_bytes', 0)
                    os.remove(target)
                    freed_bytes += sz
                    removed_files.append(f"{dup.get('song_name')} - {dup.get('singers')} ({dup.get('ext', '').upper()})")
                    lrc_side = os.path.splitext(target)[0] + '.lrc'
                    if os.path.isfile(lrc_side) and os.path.realpath(lrc_side).startswith(root_real + os.sep):
                        try:
                            os.remove(lrc_side)
                        except Exception:
                            pass
                except Exception:
                    pass
    after = _scan_local_downloads()
    return jsonify({
        'ok': True,
        'removed_count': len(removed_files),
        'freed_mb': round(freed_bytes / 1048576, 2),
        'count': len(after),
        'removed_files': removed_files[:30],
    })


def _collect_all_user_playlist_tracks() -> list:
    # One snapshot of public metadata. Favorites are already weighted separately.
    return [
        track
        for playlist in PLAYLISTS.list_playlists(include_tracks=True)
        if not playlist.get('system') and playlist.get('id') != PLAYLISTS.FAV_ID
        for track in playlist['tracks']
    ]


@app.route('/api/charts')
def api_charts():
    refresh = request.args.get('refresh') in ('1', 'true', 'yes')
    category = (request.args.get('category') or 'all').strip().lower()
    include_lists = request.args.get('platforms') == '1'
    # Only the chart page needs the individual source lists. Hot searches,
    # home cards and boot requests keep the smaller composite response.
    get_charts = CHARTS.with_platform_lists if include_lists and category == 'all' else CHARTS.get_charts
    data = get_charts(force_refresh=refresh and category in ('all', 'personalized'))

    def source_fields(result):
        if not include_lists:
            return {}
        lists = result.get('platform_lists')
        if lists:
            for rows in lists.values():
                META_CACHE.put_many(rows)
        return {'platform_lists': lists, 'refresh_failed': bool(result.get('refresh_failed'))}

    META_CACHE.put_many(data.get('top100') or data.get('top50') or [])
    META_CACHE.put_many(data.get('extra_pool') or [])
    if category != 'all':
        cat_res = get_category_charts(
            category,
            charts_data=data,
            favorite_tracks=PLAYLISTS.get_favorite_tracks(),
            history_tracks=HISTORY.list(),
            taste_profile=TASTE.snapshot(),
            force_refresh=refresh,
            playlist_tracks=_collect_all_user_playlist_tracks() if category == 'personalized' else None,
            local_tracks=_background_downloads() if category == 'personalized' else None,
            commented_tracks=USER_COMMENTS.list_all() if category == 'personalized' else None,
        )
        META_CACHE.put_many(cat_res.get('tracks') or [])
        return jsonify({
            'date': data.get('date'),
            'updated_at': data.get('updated_at'),
            'updated_str': cat_res.get('updated_str') or data.get('updated_str'),
            **source_fields(cat_res),
            'platform_stats': cat_res.get('platform_stats', []),
            'active_platforms': data.get('active_platforms', 0),
            'total_candidates': len(cat_res.get('tracks') or []),
            'category': cat_res['category'],
            'category_label': cat_res['category_label'],
            'category_desc': cat_res['category_desc'],
            'categories': CHART_CATEGORIES,
            'top100': cat_res['tracks'],
            'top50': cat_res['tracks'][:50],
        })
    top100 = data.get('top100') or data.get('top50', [])
    return jsonify({
        'date': data.get('date'),
        'updated_at': data.get('updated_at'),
        'updated_str': data.get('updated_str'),
        **source_fields(data),
        'platform_stats': data.get('platform_stats', []),
        'active_platforms': data.get('active_platforms', 0),
        'total_candidates': data.get('total_candidates', 0),
        'category': 'all',
        'category_label': '综合热榜 Top 100',
        'category_desc': '全网 6 大平台热歌、新歌、飙升与怀旧交叉加权排名前 100 首',
        'categories': CHART_CATEGORIES,
        'top100': top100,
        'top50': top100[:50],
    })


@app.route('/api/daily')
def api_daily():
    refresh = request.args.get('refresh') in ('1', 'true', 'yes')
    mode = (request.args.get('mode') or 'balanced').strip().lower()
    try:
        seed = int(request.args.get('seed', 0))
    except Exception:
        seed = 0
    charts_data = CHARTS.get_charts(force_refresh=refresh)
    META_CACHE.put_many(charts_data.get('top50') or [])
    META_CACHE.put_many(charts_data.get('extra_pool') or [])
    picks = build_daily_picks(
        charts_data,
        favorite_tracks=PLAYLISTS.get_favorite_tracks(),
        history_tracks=HISTORY.list(),
        seed_offset=seed,
        taste_profile=TASTE.snapshot(),
        target_count=24,
        playlist_tracks=_collect_all_user_playlist_tracks(),
        local_tracks=_background_downloads(),
        commented_tracks=USER_COMMENTS.list_all(),
        mode=mode,
    )
    META_CACHE.put_many(picks.get('tracks') or [])
    META_CACHE.put_many(picks.get('rediscover') or [])
    picks['rediscover'] = [PLAYLISTS._public_track(t) for t in picks.get('rediscover', [])]
    picks['updated_str'] = charts_data.get('updated_str', '')
    picks['active_platforms'] = charts_data.get('active_platforms', 0)
    return jsonify(picks)


@app.route('/api/taste/profile', methods=['GET', 'POST'])
def api_taste_profile():
    if request.method == 'GET':
        snap = TASTE.snapshot()
        return jsonify({
            'onboarded': snap['onboarded'],
            'preferred_artists': snap['preferred_artists'],
            'preferred_styles': snap['preferred_styles'],
            'disliked_count': len(snap['disliked_keys']),
        })
    data = request.get_json(force=True, silent=True) or {}
    saved = TASTE.set_profile(
        preferred_artists=data.get('preferred_artists'),
        preferred_styles=data.get('preferred_styles'),
        onboarded=data.get('onboarded', True),
    )
    return jsonify({'ok': True, **saved})


@app.route('/api/taste/signal', methods=['POST'])
def api_taste_signal():
    data = request.get_json(force=True, silent=True) or {}
    kind = (data.get('kind') or '').strip()
    if kind not in ('complete', 'skip', 'repeat', 'dislike', 'undo_dislike'):
        return jsonify({'error': 'invalid signal'}), 400
    res = TASTE.record_signal(
        kind=kind,
        song_name=str(data.get('song_name') or ''),
        singers=str(data.get('singers') or ''),
        album=str(data.get('album') or ''),
        duration_sec=float(data.get('duration_sec') or 0),
        lossless=bool(data.get('lossless')),
    )
    return jsonify(res)


@app.route('/api/search/suggest')
def api_search_suggest():
    q = (request.args.get('q') or '').strip()
    if not q:
        return jsonify({'query': '', 'expanded': '', 'items': []})
    charts = CHARTS.get_charts(force_refresh=False, wait_timeout=0)
    local_pool = PLAYLISTS.get_favorite_tracks()[:40] + HISTORY.list()[:40]
    return jsonify(suggest_search_terms(q, local_tracks=local_pool, chart_tracks=(charts.get('top50') or [])))


@app.route('/api/report')
def api_report():
    '''Monthly & All-Time Listening Report.'''
    from datetime import datetime
    snap = TASTE.snapshot()
    events = snap.get('play_events') or []
    hist = HISTORY.list()
    favs = PLAYLISTS.get_favorite_tracks()
    local_dl = _background_downloads()
    cur_month = datetime.now().strftime('%Y-%m')

    # Merge completed events with history fallback so the report is rich even on day 1
    artist_counts = {}
    song_counts = {}
    song_meta = {}
    hour_buckets = {'清晨 (5-11)': 0, '午后 (11-17)': 0, '傍晚 (17-22)': 0, '深夜 (22-5)': 0}
    total_sec = 0
    lossless_plays = 0

    source_items = events if events else [
        {
            'song_name': t.get('song_name', ''),
            'singers': t.get('singers', ''),
            'album': t.get('album', ''),
            'hour': datetime.fromtimestamp(t.get('played_at', time.time())).hour,
            'duration_sec': 225,
            'lossless': bool(t.get('lossless')),
            'month': datetime.fromtimestamp(t.get('played_at', time.time())).strftime('%Y-%m'),
        }
        for t in hist
    ]

    month_count = 0
    for ev in source_items:
        if ev.get('month') == cur_month:
            month_count += 1
        a = (ev.get('singers') or '').split('/')[0].split(',')[0].strip()
        if a and a != '未知艺人':
            artist_counts[a] = artist_counts.get(a, 0) + 1
        s_key = f"{ev.get('song_name', '')}::{a}"
        if ev.get('song_name'):
            song_counts[s_key] = song_counts.get(s_key, 0) + 1
            song_meta[s_key] = {'song_name': ev.get('song_name', ''), 'singers': ev.get('singers', '')}
        h = int(ev.get('hour', 12))
        if 5 <= h < 11:
            hour_buckets['清晨 (5-11)'] += 1
        elif 11 <= h < 17:
            hour_buckets['午后 (11-17)'] += 1
        elif 17 <= h < 22:
            hour_buckets['傍晚 (17-22)'] += 1
        else:
            hour_buckets['深夜 (22-5)'] += 1
        total_sec += int(ev.get('duration_sec') or 210)
        if ev.get('lossless'):
            lossless_plays += 1

    # Add favorite weight if few plays yet
    if len(artist_counts) < 3:
        for t in favs:
            a = (t.get('singers') or '').split('/')[0].split(',')[0].strip()
            if a and a != '未知艺人':
                artist_counts[a] = artist_counts.get(a, 0) + 1

    top_artists = [
        {'name': k, 'count': v}
        for k, v in sorted(artist_counts.items(), key=lambda kv: -kv[1])[:6]
    ]
    top_songs = [
        {**song_meta[k], 'count': v}
        for k, v in sorted(song_counts.items(), key=lambda kv: -kv[1])[:6]
    ]
    peak_period = max(hour_buckets.items(), key=lambda kv: kv[1])[0] if any(hour_buckets.values()) else '随时随心'

    return jsonify({
        'month': cur_month,
        'total_plays': len(source_items),
        'month_plays': month_count,
        'total_minutes': round(total_sec / 60),
        'favorites_count': len(favs),
        'local_count': len(local_dl),
        'lossless_ratio': round(lossless_plays / max(1, len(source_items)) * 100),
        'peak_period': peak_period,
        'hour_buckets': [{'label': k, 'count': v} for k, v in hour_buckets.items()],
        'top_artists': top_artists,
        'top_songs': top_songs,
        'preferred_styles': snap.get('preferred_styles') or [],
    })


@app.route('/api/radios')
def api_radios():
    return jsonify(RADIO_COVERS.get_radios())


# ---------------------------------------------------------------------------
# song comments (Multi-Platform NetEase/QQ/Kugou + Personal Saved Notes & Likes)
# ---------------------------------------------------------------------------
def _cn_hour_period(hour: int) -> str:
    if 0 <= hour < 5:
        return '深夜'
    if 5 <= hour < 9:
        return '清晨'
    if 9 <= hour < 12:
        return '上午'
    if 12 <= hour < 17:
        return '午后'
    if 17 <= hour < 20:
        return '傍晚'
    return '夜晚'


def _fmt_pos_mmss(sec) -> str:
    try:
        s = max(0, int(round(float(sec or 0))))
    except Exception:
        return ''
    if s <= 0:
        return ''
    return f'{s // 60:02d}:{s % 60:02d}'


class UserCommentsStore:
    def __init__(self, comments_path, likes_path):
        self._cpath = comments_path
        self._lpath = likes_path
        self._lock = threading.Lock()
        self._comments = self._load_json(comments_path, {})
        likes_raw = self._load_json(likes_path, {})
        self._likes = set(likes_raw.get('liked_ids') or []) if isinstance(likes_raw, dict) else set()

    @staticmethod
    def _load_json(path, default):
        try:
            if os.path.isfile(path):
                with open(path, 'r', encoding='utf-8') as fp:
                    return json.load(fp)
        except Exception:
            pass
        return default

    @staticmethod
    def _save_json(path, data):
        tmp = f'{path}.tmp'
        with open(tmp, 'w', encoding='utf-8') as fp:
            json.dump(data, fp, ensure_ascii=False, indent=2)
        os.replace(tmp, path)

    @staticmethod
    def _key(song_name, singers):
        return make_norm_key(_unescape_meta(song_name), _unescape_meta(singers))

    def total_count(self) -> int:
        with self._lock:
            return sum(len(v) for v in self._comments.values() if isinstance(v, list))

    def get_for_song(self, song_name, singers):
        k = self._key(song_name, singers)
        with self._lock:
            return [dict(c) for c in (self._comments.get(k) or [])]

    def list_all(self):
        with self._lock:
            out = []
            for bucket in self._comments.values():
                if isinstance(bucket, list):
                    for c in bucket:
                        if isinstance(c, dict):
                            out.append(dict(c))
        out.sort(key=lambda x: int(x.get('ts') or 0), reverse=True)
        return out

    def add_comment(self, song_name, singers, content, user_name='我', meta=None):
        text = str(content or '').strip()
        if not text:
            return None
        meta = meta if isinstance(meta, dict) else {}
        k = self._key(song_name, singers)
        now_sec = time.time()
        now_ms = int(now_sec * 1000)
        lt = time.localtime(now_sec)
        period = _cn_hour_period(lt.tm_hour)
        try:
            started_ts = float(meta.get('listen_started_ts') or 0)
        except Exception:
            started_ts = 0.0
        if started_ts <= 1_000_000_000 or started_ts > now_sec + 60:
            started_ts = now_sec
        slt = time.localtime(started_ts)
        listen_started_str = f"{time.strftime('%Y-%m-%d', slt)} {_cn_hour_period(slt.tm_hour)} {time.strftime('%H:%M', slt)}"
        listen_pos_str = _fmt_pos_mmss(meta.get('listen_pos_sec'))

        item = {
            'id': f'mine:{uuid.uuid4().hex[:12]}',
            'song_name': _unescape_meta(song_name),
            'singers': _unescape_meta(singers),
            'album': _clean_album_name(meta.get('album') or ''),
            'cover_url': str(meta.get('cover_url') or ''),
            'source_id': str(meta.get('source_id') or ''),
            'identifier': str(meta.get('identifier') or ''),
            'track_id': str(meta.get('track_id') or ''),
            'local_path': str(meta.get('local_path') or ''),
            'is_local': bool(meta.get('is_local')),
            'duration': str(meta.get('duration') or ''),
            'duration_sec': float(meta.get('duration_sec') or 0),
            'user': (str(user_name or '我').strip() or '我')[:24],
            'avatar': '',
            'content': text[:600],
            'liked_count': 1,
            'time_str': time.strftime('%Y-%m-%d %H:%M:%S', lt),
            'period_label': period,
            'listen_started_ts': int(started_ts),
            'listen_started_str': listen_started_str,
            'listen_pos_str': listen_pos_str,
            'ts': now_ms,
            'location': f'{period}听歌记录',
            'replied': None,
            'platform_id': 'mine',
            'platform_label': '我的评论',
            'is_mine': True,
        }
        with self._lock:
            bucket = self._comments.setdefault(k, [])
            bucket.insert(0, item)
            self._comments[k] = bucket[:100]
            self._save_json(self._cpath, self._comments)
        return dict(item)

    def delete_comment(self, cid):
        cid = str(cid or '').strip()
        if not cid:
            return False
        changed = False
        with self._lock:
            for k, bucket in list(self._comments.items()):
                nb = [c for c in bucket if c.get('id') != cid]
                if len(nb) != len(bucket):
                    changed = True
                    if nb:
                        self._comments[k] = nb
                    else:
                        self._comments.pop(k, None)
            if changed:
                self._save_json(self._cpath, self._comments)
        return changed

    def get_liked_ids(self):
        with self._lock:
            return sorted(self._likes)

    def toggle_like(self, cid):
        cid = str(cid or '').strip()
        if not cid:
            return False
        with self._lock:
            if cid in self._likes:
                self._likes.remove(cid)
                liked = False
            else:
                self._likes.add(cid)
                liked = True
            self._save_json(self._lpath, {'liked_ids': sorted(self._likes)})
            return liked

    def merge_remote_comments(self, remote_items: list) -> int:
        """Non-destructively merge remote 'My Comments' entries from Phone or Cloud Sync."""
        if not isinstance(remote_items, list) or not remote_items:
            return 0
        added = 0
        with self._lock:
            existing_ids = set()
            existing_sigs = set()
            for bucket in self._comments.values():
                if isinstance(bucket, list):
                    for c in bucket:
                        if isinstance(c, dict):
                            if c.get('id'):
                                existing_ids.add(str(c['id']))
                            existing_sigs.add(f"{c.get('song_name','')}::{c.get('ts',0)}::{str(c.get('content',''))[:40]}")
            for raw in remote_items:
                if not isinstance(raw, dict):
                    continue
                content = str(raw.get('content') or '').strip()
                sname = _unescape_meta(raw.get('song_name') or raw.get('title') or '')
                singers = _unescape_meta(raw.get('singers') or raw.get('artist') or '')
                if not content or not sname:
                    continue
                cid = str(raw.get('id') or f"mine:{uuid.uuid4().hex[:12]}")
                ts = int(raw.get('ts') or int(time.time() * 1000))
                sig = f"{sname}::{ts}::{content[:40]}"
                if cid in existing_ids or sig in existing_sigs:
                    continue
                item = dict(raw)
                item['id'] = cid
                item['song_name'] = sname
                item['singers'] = singers
                item['content'] = content[:600]
                item['ts'] = ts
                item['is_mine'] = True
                item['platform_id'] = 'mine'
                item['platform_label'] = '我的评论'
                if not item.get('time_str'):
                    item['time_str'] = time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(ts / 1000.0 if ts > 10_000_000_000 else ts))
                k = self._key(sname, singers)
                bucket = self._comments.setdefault(k, [])
                bucket.append(item)
                bucket.sort(key=lambda x: int(x.get('ts') or 0), reverse=True)
                self._comments[k] = bucket[:100]
                existing_ids.add(cid)
                existing_sigs.add(sig)
                added += 1
            if added > 0:
                self._save_json(self._cpath, self._comments)
        return added


USER_COMMENTS = UserCommentsStore(USER_COMMENTS_FILE, COMMENT_LIKES_FILE)


def _enrich_user_comments(items):
    if not items:
        return []
    hist_by_key = {}
    for h in HISTORY.list():
        hk = make_norm_key(h.get('song_name', ''), h.get('singers', ''))
        if hk and hk not in hist_by_key:
            hist_by_key[hk] = h
    local_by_key = {}
    for loc in _background_downloads():
        lk = make_norm_key(loc.get('song_name', ''), loc.get('singers', ''))
        if lk and lk not in local_by_key:
            local_by_key[lk] = loc
    play_counts = {}
    try:
        for ev in (TASTE.snapshot().get('play_events') or []):
            ek = make_norm_key(ev.get('song_name', ''), ev.get('singers', ''))
            if ek:
                play_counts[ek] = play_counts.get(ek, 0) + 1
    except Exception:
        pass

    enriched = []
    for raw in items:
        c = dict(raw)
        sname = _unescape_meta(c.get('song_name') or '')
        sart = _unescape_meta(c.get('singers') or '')
        nk = make_norm_key(sname, sart)
        h_rec = hist_by_key.get(nk)
        loc_rec = local_by_key.get(nk)

        # Build listening timestamp & frequency context
        listen_started = str(c.get('listen_started_str') or '').strip()
        if not listen_started:
            ts_val = int(c.get('ts') or 0)
            if ts_val > 0:
                lt = time.localtime(ts_val / 1000.0)
                listen_started = f"{time.strftime('%Y-%m-%d', lt)} {_cn_hour_period(lt.tm_hour)} {time.strftime('%H:%M', lt)}"
            else:
                listen_started = str(c.get('time_str') or '')
        pos_str = str(c.get('listen_pos_str') or '').strip()
        cnt = play_counts.get(nk, 0)
        if h_rec and cnt == 0:
            cnt = 1
        last_played_str = ''
        last_played_ts = 0.0
        if h_rec and h_rec.get('played_at'):
            try:
                last_played_ts = float(h_rec['played_at'])
                plt = time.localtime(last_played_ts)
                last_played_str = f"{time.strftime('%Y-%m-%d', plt)} {_cn_hour_period(plt.tm_hour)} {time.strftime('%H:%M', plt)}"
            except Exception:
                pass

        ref_ts = float(c.get('listen_started_ts') or (int(c.get('ts') or 0) / 1000.0) or 0)
        parts = [f'{listen_started} 听歌时记录']
        if pos_str:
            parts[0] = f'{listen_started}（听到 {pos_str} 时写下）'
        if cnt > 1:
            parts.append(f'累计收听 {cnt} 次')
        if last_played_str and last_played_str[:16] != listen_started[:16]:
            verb = '最近重温' if (ref_ts > 0 and last_played_ts > ref_ts + 90) else '上次收听'
            parts.append(f'{verb} {last_played_str}')
        c['listen_summary'] = ' · '.join(parts)

        # Build ready-to-play track object for 1-click jump & play!
        if loc_rec:
            playable = dict(loc_rec)
        elif h_rec:
            playable = dict(h_rec)
        else:
            cov = str(c.get('cover_url') or '') or f'/api/cover/lookup?song={quote(sname)}&artist={quote(sart)}'
            playable = {
                'track_id': str(c.get('track_id') or f"{c.get('source_id') or 'mycmt'}:{c.get('identifier') or c.get('id')}"),
                'song_name': sname,
                'singers': sart,
                'album': str(c.get('album') or ''),
                'cover_url': cov,
                'source_id': str(c.get('source_id') or ''),
                'identifier': str(c.get('identifier') or ''),
                'duration': str(c.get('duration') or ''),
                'duration_sec': float(c.get('duration_sec') or 0),
                'is_local': False,
            }
        if not c.get('cover_url'):
            c['cover_url'] = playable.get('cover_url') or f'/api/cover/lookup?song={quote(sname)}&artist={quote(sart)}'
        c['playable_track'] = playable
        enriched.append(c)
    return enriched


@app.route('/api/comments')
def api_comments():
    song = (request.args.get('song') or '').strip()
    artist = (request.args.get('artist') or '').strip()
    source_id = (request.args.get('source_id') or '').strip()
    identifier = (request.args.get('identifier') or '').strip()
    if not song:
        return jsonify({'ok': False, 'message': '缺少歌曲名称'}), 400
    base = dict(COMMENTS.fetch_comments(song, artist, source_id=source_id, identifier=identifier,
                                       quick=request.args.get('quick') == '1',
                                       refresh=request.args.get('refresh') == '1'))
    base['user_comments'] = _enrich_user_comments(USER_COMMENTS.get_for_song(song, artist))
    base['total_mine_count'] = USER_COMMENTS.total_count()
    # Only the desktop can import its historic, machine-local comment IDs.
    base['liked_ids'] = USER_COMMENTS.get_liked_ids() if request.remote_addr in (
        '127.0.0.1', '::1', '::ffff:127.0.0.1') else []
    return jsonify(base)


@app.route('/api/comments/user/all')
def api_comments_user_all():
    items = _enrich_user_comments(USER_COMMENTS.list_all())
    return jsonify({'ok': True, 'count': len(items), 'items': items})


@app.route('/api/comments/user', methods=['POST'])
def api_comments_user_add():
    data = request.get_json(force=True, silent=True) or {}
    song = (data.get('song_name') or data.get('song') or '').strip()
    artist = (data.get('singers') or data.get('artist') or '').strip()
    content = (data.get('content') or '').strip()
    user_name = (data.get('user') or '我').strip()
    if not song or not content:
        return jsonify({'ok': False, 'error': '评论内容不能为空'}), 400
    item = USER_COMMENTS.add_comment(song, artist, content, user_name=user_name, meta=data)
    enriched_one = (_enrich_user_comments([item]) or [item])[0]
    return jsonify({
        'ok': True,
        'comment': enriched_one,
        'total_mine_count': USER_COMMENTS.total_count(),
        'user_comments': _enrich_user_comments(USER_COMMENTS.get_for_song(song, artist)),
    })


@app.route('/api/comments/user/<cid>', methods=['DELETE'])
def api_comments_user_delete(cid):
    removed = USER_COMMENTS.delete_comment(cid)
    return jsonify({'ok': removed, 'total_mine_count': USER_COMMENTS.total_count()})


@app.route('/api/comments/like', methods=['POST'])
def api_comments_like():
    if request.remote_addr not in ('127.0.0.1', '::1', '::ffff:127.0.0.1'):
        return jsonify({'ok': False, 'error': '请在当前设备本地点赞'}), 403
    data = request.get_json(force=True, silent=True) or {}
    cid = (data.get('comment_id') or data.get('id') or '').strip()
    if not cid:
        return jsonify({'ok': False, 'error': '缺少评论 ID'}), 400
    liked = USER_COMMENTS.toggle_like(cid)
    return jsonify({'ok': True, 'comment_id': cid, 'liked': liked, 'liked_ids': USER_COMMENTS.get_liked_ids()})


@app.route('/api/comments/export')
def api_comments_export():
    song = (request.args.get('song') or '').strip()
    artist = (request.args.get('artist') or '').strip()
    source_id = (request.args.get('source_id') or '').strip()
    identifier = (request.args.get('identifier') or '').strip()
    fmt = 'txt' if request.args.get('format') == 'txt' else 'md'
    if not song:
        return 'Missing song name', 400
    data = dict(COMMENTS.fetch_comments(song, artist, source_id=source_id, identifier=identifier))
    mine = USER_COMMENTS.get_for_song(song, artist)
    if mine:
        data['hot_comments'] = mine + list(data.get('hot_comments') or [])
    content = format_comments_export(data, fmt=fmt)
    safe_song = re.sub(r'[\\/:*?"<>|]+', '_', f'{song} - {artist}'.strip(' -'))[:80] or 'comments'
    fname = f'{safe_song} - 热评.{fmt}'
    # Also save a local copy into active downloads/comments/ so users can open in Finder!
    cdir = os.path.join(get_active_download_dir(ensure_exists=True), 'comments')
    os.makedirs(cdir, exist_ok=True)
    try:
        with open(os.path.join(cdir, fname), 'w', encoding='utf-8') as fp:
            fp.write(content)
    except Exception:
        pass
    mime = 'text/markdown; charset=utf-8' if fmt == 'md' else 'text/plain; charset=utf-8'
    return Response(content, mimetype=mime, headers={
        'Content-Disposition': f"attachment; filename*=UTF-8''{quote(fname)}"
    })


# ---------------------------------------------------------------------------
# tri-engine cross-device cloud sync & LAN mobile connect
# ---------------------------------------------------------------------------
@app.route('/api/sync/config', methods=['GET', 'POST'])
def api_sync_config():
    if request.method == 'GET':
        return jsonify(SYNC.get_public_config())
    data = request.get_json(force=True, silent=True) or {}
    return jsonify(SYNC.update_config(data))


@app.route('/api/sync/supabase/auth', methods=['POST'])
def api_sync_supabase_auth():
    data = request.get_json(force=True, silent=True) or {}
    email = (data.get('email') or '').strip()
    password = (data.get('password') or '').strip()
    mode = 'signup' if data.get('mode') == 'signup' else 'signin'
    if not email or not password:
        return jsonify({'error': '请输入邮箱和密码'}), 400
    try:
        res = SYNC.supabase_auth(email, password, mode=mode)
        return jsonify(res)
    except Exception as err:
        return jsonify({'error': str(err)}), 400


_HANDOFF_LOCK = threading.Lock()
_HANDOFF_STATE = {
    'desktop_now_playing': None,   # Updated by Desktop player
    'pending_to_desktop': None,    # Pushed by Mobile -> picked up by Desktop!
}


@app.route('/api/sync/run', methods=['POST'])
def api_sync_run():
    data = request.get_json(force=True, silent=True) or {}
    direction = data.get('direction') if data.get('direction') in ('merge', 'push', 'pull') else 'merge'
    local_bundle = {
        'playlists': PLAYLISTS.export_all().get('playlists') or [],
        'history': HISTORY.list(),
        'user_comments': USER_COMMENTS.list_all(),
        'taste': TASTE.snapshot(),
    }
    try:
        merged, summary = SYNC.run_sync(local_bundle, direction=direction)
        if direction in ('merge', 'pull'):
            if merged.get('playlists'):
                PLAYLISTS.replace_all(merged['playlists'])
            if merged.get('history') is not None:
                HISTORY.replace_all(merged['history'])
            if merged.get('user_comments'):
                USER_COMMENTS.merge_remote_comments(merged['user_comments'])
            if merged.get('taste'):
                TASTE.replace_all(merged['taste'])
        return jsonify(summary)
    except Exception as err:
        return jsonify({'error': str(err)}), 400


@app.route('/api/sync/lan')
def api_sync_lan():
    port = int(os.environ.get('PORT', 5050))
    host = os.environ.get('HOST', '127.0.0.1')
    ip = detect_lan_ip()
    parts = ip.split('.')
    short_code = f'{parts[2]}.{parts[3]}' if (len(parts) == 4 and ip.startswith('192.168.')) else ip
    with _HANDOFF_LOCK:
        np = _HANDOFF_STATE.get('desktop_now_playing')
    return jsonify({
        'ok': True,
        'app': 'Attune',
        'version': __version__,
        'lan_enabled': host in ('0.0.0.0', '::', ip) and not host.startswith('127.'),
        'lan_ip': ip,
        'port': port,
        'short_code': short_code,
        'lan_url': f'http://{ip}:{port}',
        'local_url': f'http://127.0.0.1:{port}',
        'now_playing': np,
    })


@app.route('/api/sync/handoff', methods=['GET', 'POST'])
def api_sync_handoff():
    """Apple Continuity-style real-time song & timestamp handoff between Phone and Mac/PC."""
    if request.method == 'GET':
        consume = request.args.get('consume_desktop') == '1'
        with _HANDOFF_LOCK:
            np = _HANDOFF_STATE.get('desktop_now_playing')
            pending = _HANDOFF_STATE.get('pending_to_desktop')
            if consume and pending is not None:
                _HANDOFF_STATE['pending_to_desktop'] = None
        return jsonify({'ok': True, 'desktop_now_playing': np, 'pending_to_desktop': pending})

    data = request.get_json(force=True, silent=True) or {}
    role = (data.get('from') or 'desktop').strip().lower()
    track = data.get('track')
    pos_sec = float(data.get('position_sec') or 0)
    playing = bool(data.get('playing', True))
    if not isinstance(track, dict) or not (track.get('song_name') or track.get('title')):
        return jsonify({'ok': False, 'error': '没有正在播放的曲目'}), 400
    snap = {
        'track': track,
        'position_sec': round(max(0.0, pos_sec), 1),
        'playing': playing,
        'updated_at': int(time.time()),
    }
    with _HANDOFF_LOCK:
        if role == 'mobile':
            _HANDOFF_STATE['pending_to_desktop'] = snap
        else:
            _HANDOFF_STATE['desktop_now_playing'] = snap
    return jsonify({'ok': True, 'handoff': snap})


@app.route('/api/sync/lan-merge', methods=['POST'])
def api_sync_lan_merge():
    '''Direct zero-account LAN bidirectional merge between Phone and Mac/PC Attune (Playlists + Favorites + History + My Comments + Taste + Handoff).'''
    data = request.get_json(force=True, silent=True)
    if (not isinstance(data, dict)
            or any(not isinstance(data.get(k, []), list) for k in ('playlists', 'history', 'user_comments'))
            or not isinstance(data.get('taste', {}), dict)):
        return jsonify({'ok': False, 'error': '同步内容格式有误'}), 400
    remote_pls = data.get('playlists') or []
    remote_hist = data.get('history') or []
    remote_cmts = data.get('user_comments') or []
    remote_taste = data.get('taste') or {}

    from attune.sync import merge_sync_bundles
    local_bundle = {
        'playlists': PLAYLISTS.export_all().get('playlists') or [],
        'history': HISTORY.list(),
        'user_comments': USER_COMMENTS.list_all(),
        'taste': TASTE.snapshot(),
    }
    merged = merge_sync_bundles(local_bundle, {
        'playlists': remote_pls,
        'history': remote_hist,
        'user_comments': remote_cmts,
        'taste': remote_taste,
    })

    if merged.get('playlists'):
        PLAYLISTS.replace_all(merged['playlists'])
    if merged.get('history') is not None:
        HISTORY.replace_all(merged['history'])
    if remote_cmts:
        USER_COMMENTS.merge_remote_comments(remote_cmts)
    if remote_taste and merged.get('taste'):
        TASTE.replace_all(merged['taste'])

    with _HANDOFF_LOCK:
        np = _HANDOFF_STATE.get('desktop_now_playing')

    return jsonify({
        'ok': True,
        'playlists': merged.get('playlists') or [],
        'history': (merged.get('history') or [])[:200],
        'user_comments': _enrich_user_comments(USER_COMMENTS.list_all())[:200],
        'taste': TASTE.snapshot(),
        'now_playing': np,
    })


@app.route('/api/radios/<radio_id>')
def api_radio_tracks(radio_id):
    radio = next((r for r in MOOD_RADIOS if r['id'] == radio_id), None)
    if not radio:
        return jsonify({'error': '未找到该电台'}), 404
    try:
        pls = search_public_playlists(radio['query'], limit=5)
        tracks = []
        seen = set()
        for pl in pls[:2]:
            res, _, _ = fast_fetch_playlist(pl['url'], 'NeteaseMusicClient', detect_playlist_source)
            if not res:
                continue
            for t in (res.get('tracks') or [])[:25]:
                nk = make_norm_key(t['song_name'], t['singers'])
                if nk in seen:
                    continue
                seen.add(nk)
                tracks.append(t)
                if len(tracks) >= 30:
                    break
            if len(tracks) >= 24:
                break
        META_CACHE.put_many(tracks)
        return jsonify({'radio': radio, 'tracks': tracks, 'count': len(tracks)})
    except Exception as err:
        return jsonify({'error': str(err)}), 500


@app.route('/api/playlists/public')
def api_public_playlists():
    q = (request.args.get('q') or '').strip() or '华语精选'
    try:
        items = search_public_playlists(q, limit=18)
        return jsonify({'query': q, 'playlists': items})
    except Exception as err:
        return jsonify({'error': str(err), 'playlists': []}), 500


@app.route('/api/plaza/meta')
def api_plaza_meta():
    return jsonify({
        'ok': True,
        'platforms': PLAZA_PLATFORMS,
        'categories': PLAZA_CATEGORIES,
    })


@app.route('/api/plaza/browse')
def api_plaza_browse():
    platform = (request.args.get('platform') or 'all').strip().lower()
    category = (request.args.get('category') or '全部').strip() or '全部'
    q = (request.args.get('q') or '').strip()
    try:
        limit = max(8, min(60, int(request.args.get('limit') or 36)))
    except Exception:
        limit = 36
    try:
        page = max(1, min(15, int(request.args.get('page') or 1)))
    except Exception:
        page = 1
    try:
        items = browse_plaza_playlists(
            platform=platform, category=category, keyword=q, limit=limit, page=page,
            featured=request.args.get('featured') == '1', refresh=request.args.get('refresh') == '1',
        )
        return jsonify({
            'ok': True,
            'platform': platform,
            'category': category,
            'query': q,
            'page': page,
            'has_more': page < 15 and len(items) >= min(12, limit // 2),
            'count': len(items),
            'playlists': items,
        })
    except Exception as err:
        return jsonify({'ok': False, 'error': str(err), 'playlists': []}), 500


# ---------------------------------------------------------------------------
# search & external playlist parse (FAST metadata first, fallback musicdl)
# ---------------------------------------------------------------------------
# All supported search pages can use metadata without probing audio URLs.
_CATALOG_PROVIDERS = {
    'NeteaseMusicClient': _direct_netease_turbo_records,
    'QQMusicClient': _direct_qq_turbo_records,
    'KugouMusicClient': _direct_kugou_turbo_records,
    'KuwoMusicClient': _direct_kuwo_search_records,
    'MiguMusicClient': _direct_migu_search_records,
}
_CATALOG_POOL = ThreadPoolExecutor(max_workers=8, thread_name_prefix='attune-catalog')


def _catalog_entry(source, ident, title, artist, album, dur, cover, **extras):
    meta = SUPPORTED_SOURCES[source]
    return {
        'track_id': f'{source}:{ident}', 'identifier': str(ident),
        'source_id': source, 'source': meta['short'], 'source_label': meta['label'],
        'song_name': _safe_str(title), 'singers': _safe_str(artist) or '未知艺人',
        'album': _clean_album_name(album or ''), 'cover_url': _safe_str(cover),
        'duration_sec': dur, 'duration': f'{dur//60}:{dur%60:02d}' if dur else '—',
        'ext': '', 'file_size': '', 'lossless': False, 'needs_resolve': True, **extras,
    }


@app.get('/api/search/page')
def api_search_page():
    keyword = (request.args.get('q') or '').strip()
    page = request.args.get('page', type=int)
    if not keyword or page is None or not 1 <= page <= 30:
        return jsonify(error='搜索词或页码无效'), 400
    sources = set((request.args.get('sources') or '').split(','))
    limit = 18
    jobs = [_CATALOG_POOL.submit(fn, keyword, limit=limit, catalog_page=page)
            for src, fn in _CATALOG_PROVIDERS.items() if src in sources]
    if not jobs:
        return jsonify(tracks=[], has_more=False)
    finished, pending = wait(jobs, timeout=6)
    for task in pending:
        task.cancel()
    batches = [task.result() for task in jobs if task in finished and not task.exception()]
    if not any(batches) and (pending or len(batches) < len(jobs)):
        return jsonify(error='音源暂时无法响应'), 503
    tracks = [t for batch in batches for t in batch]
    META_CACHE.put_many(tracks)
    return jsonify(tracks=tracks, has_more=page < 30 and any(len(batch) >= limit // 2 for batch in batches))


@app.route('/api/search')
def api_search():
    keyword = (request.args.get('q') or '').strip()
    raw_sources = (request.args.get('sources') or '').strip()
    try:
        limit = max(3, min(30, int(request.args.get('limit', DEFAULT_SEARCH_SIZE))))
    except Exception:
        limit = DEFAULT_SEARCH_SIZE
    sources = [s for s in raw_sources.split(',') if s in SUPPORTED_SOURCES]
    if not sources:
        sources = [s for s in SOURCE_ORDER if SUPPORTED_SOURCES[s]['default']]
    if not keyword:
        return jsonify({'error': '请输入搜索关键词'}), 400

    @stream_with_context
    def generate():
        yield 'retry: 10000\n\n'
        for msg in search_stream(keyword, sources, search_size=limit):
            yield msg

    return Response(generate(), mimetype='text/event-stream',
                    headers={'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})


@app.route('/api/playlist/parse')
def api_playlist_parse():
    raw_url = (request.args.get('url') or '').strip()
    source_hint = (request.args.get('source') or 'auto').strip()
    extracted = extract_url_from_text(raw_url)
    if not extracted or not extracted.startswith('http'):
        return jsonify({'error': '未在输入内容中找到有效的歌单链接（请粘贴包含 https:// 的链接或 App 分享文案）'}), 400

    @stream_with_context
    def generate():
        yield 'retry: 10000\n\n'
        yield f'event: start\ndata: {json.dumps({"label": "识别平台中"}, ensure_ascii=False)}\n\n'

        # 1. Fast metadata path (< 1.5s for 100+ songs on Soda/NetEase/QQ/Kuwo/Migu/Kugou!)
        fast_res, final_url, detected_source = fast_fetch_playlist(
            extracted, source_hint=source_hint, detect_fn=detect_playlist_source
        )
        if fast_res and fast_res.get('tracks'):
            tracks = fast_res['tracks']
            META_CACHE.put_many(tracks)
            yield f'event: playlist_meta\ndata: {json.dumps({"name": fast_res["playlist_name"], "cover_url": fast_res.get("cover_url", ""), "source": fast_res["source"], "label": fast_res["source_label"], "total": len(tracks), "fast": True}, ensure_ascii=False)}\n\n'
            for t in tracks:
                yield f'event: result\ndata: {json.dumps(t, ensure_ascii=False)}\n\n'
            yield f'event: done\ndata: {json.dumps({"count": len(tracks), "source": fast_res["source"], "label": fast_res["source_label"], "name": fast_res["playlist_name"], "fast": True}, ensure_ascii=False)}\n\n'
            return

        # 2. Fallback to musicdl native parseplaylist for remaining 18 platforms
        source = detected_source or (source_hint if source_hint != 'auto' else None)
        if not source or source not in SUPPORTED_SOURCES:
            yield f'event: parse_error\ndata: {json.dumps({"message": "未能识别该链接所属平台，请手动在下拉框中选择对应音乐源"}, ensure_ascii=False)}\n\n'
            return
        if not SUPPORTED_SOURCES[source]['supports_playlist']:
            yield f'event: parse_error\ndata: {json.dumps({"message": SUPPORTED_SOURCES[source]["label"] + " 暂不支持歌单解析"}, ensure_ascii=False)}\n\n'
            return

        meta = SUPPORTED_SOURCES[source]
        yield f'event: start\ndata: {json.dumps({"source": source, "label": meta["label"]}, ensure_ascii=False)}\n\n'
        result_box = {'songs': None, 'error': None}
        done_ev = threading.Event()

        def worker():
            try:
                client = MANAGER.client(source)
                result_box['songs'] = client.parseplaylist(playlist_url=final_url) or []
            except Exception as err:
                result_box['error'] = str(err)
            finally:
                done_ev.set()

        t0 = time.time()
        threading.Thread(target=worker, daemon=True).start()
        while not done_ev.wait(timeout=2.0):
            elapsed = int(time.time() - t0)
            yield f'event: progress\ndata: {json.dumps({"label": meta["label"], "elapsed": elapsed}, ensure_ascii=False)}\n\n'

        if result_box['error']:
            yield f'event: parse_error\ndata: {json.dumps({"message": result_box["error"]}, ensure_ascii=False)}\n\n'
            return

        playable = _flatten_song_infos(result_box['songs'] or [])
        seen = set()
        count = 0
        for si in playable:
            ident = f"{source}:{getattr(si, 'identifier', '')}:{getattr(si, 'song_name', '')}"
            if ident in seen:
                continue
            seen.add(ident)
            _, payload = REGISTRY.add_song_info(si, source)
            yield f'event: result\ndata: {json.dumps(payload, ensure_ascii=False)}\n\n'
            count += 1
        yield f'event: done\ndata: {json.dumps({"count": count, "source": source, "label": meta["label"]}, ensure_ascii=False)}\n\n'

    return Response(generate(), mimetype='text/event-stream',
                    headers={'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})


# ---------------------------------------------------------------------------
# local playlists, favorites & history API
# ---------------------------------------------------------------------------
def _collect_records_from_body(data):
    records = []
    for tok in (data.get('tokens') or ([] if not data.get('token') else [data.get('token')])):
        rec = REGISTRY.to_persisted(tok)
        if rec:
            records.append(rec)
    for tid in (data.get('track_ids') or ([] if not data.get('track_id') else [data.get('track_id')])):
        rec = _find_any_record(tid)
        if rec:
            records.append(rec)
    # Also accept direct lightweight track objects from frontend if cache rolled over
    for raw_t in (data.get('tracks') or []):
        if isinstance(raw_t, dict) and raw_t.get('track_id') and raw_t.get('song_name'):
            records.append(raw_t)
    return records


@app.route('/api/playlists', methods=['GET', 'POST'])
def api_playlists():
    if request.method == 'GET':
        return jsonify({
            'playlists': PLAYLISTS.list_playlists(include_tracks=False),
            'favorite_ids': PLAYLISTS.get_favorite_ids(),
        })
    data = request.get_json(force=True, silent=True) or {}
    name = (data.get('name') or '').strip()
    records = _collect_records_from_body(data)
    try:
        pl = PLAYLISTS.create_playlist(name, tracks=records)
        return jsonify(pl), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@app.route('/api/playlists/<pid>', methods=['GET', 'PATCH', 'DELETE'])
def api_playlist_detail(pid):
    if request.method == 'GET':
        pl = PLAYLISTS.get_playlist(pid)
        if not pl:
            return jsonify({'error': '歌单不存在'}), 404
        return jsonify(pl)
    if request.method == 'PATCH':
        data = request.get_json(force=True, silent=True) or {}
        try:
            ok = PLAYLISTS.rename_playlist(pid, data.get('name'))
            if not ok:
                return jsonify({'error': '歌单不存在'}), 404
            return jsonify({'ok': True})
        except ValueError as e:
            return jsonify({'error': str(e)}), 400
    try:
        ok = PLAYLISTS.delete_playlist(pid)
        if not ok:
            return jsonify({'error': '歌单不存在'}), 404
        return jsonify({'ok': True})
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@app.route('/api/playlists/<pid>/tracks', methods=['POST'])
def api_playlist_add_tracks(pid):
    data = request.get_json(force=True, silent=True) or {}
    records = _collect_records_from_body(data)
    if not records:
        return jsonify({'error': '曲目已过期或不存在，请重新搜索'}), 404
    added, total = PLAYLISTS.add_tracks(pid, records)
    if added is None:
        return jsonify({'error': '歌单不存在'}), 404
    return jsonify({'added': added, 'count': total})


@app.route('/api/playlists/<pid>/tracks/<path:track_id>', methods=['DELETE'])
def api_playlist_remove_track(pid, track_id):
    removed, total = PLAYLISTS.remove_track(pid, track_id)
    if removed is None:
        return jsonify({'error': '歌单不存在'}), 404
    return jsonify({'removed': removed, 'count': total})


@app.route('/api/favorites/toggle', methods=['POST'])
def api_favorites_toggle():
    data = request.get_json(force=True, silent=True) or {}
    token = data.get('token')
    track_id = data.get('track_id')
    record = REGISTRY.to_persisted(token) if token else None
    if record is None and track_id:
        record = _find_any_record(track_id)
    if record is None and isinstance(data.get('track'), dict):
        record = data['track']
    try:
        favorited, count = PLAYLISTS.toggle_favorite(record=record, track_id=track_id)
        return jsonify({
            'favorited': favorited,
            'count': count,
            'favorite_ids': PLAYLISTS.get_favorite_ids(),
        })
    except ValueError as e:
        return jsonify({'error': str(e)}), 400


@app.route('/api/history', methods=['GET', 'POST', 'DELETE'])
def api_history():
    if request.method == 'GET':
        items = HISTORY.list()
        META_CACHE.put_many(items)
        return jsonify({'tracks': items, 'count': len(items)})
    if request.method == 'DELETE':
        HISTORY.clear()
        return jsonify({'ok': True})
    data = request.get_json(force=True, silent=True) or {}
    token = data.get('token')
    track_id = data.get('track_id')
    rec = REGISTRY.to_persisted(token) if token else None
    if rec is None and track_id:
        rec = _find_any_record(track_id)
    if rec is None and isinstance(data.get('track'), dict):
        rec = data['track']
    if rec:
        HISTORY.record(rec)
    return jsonify({'ok': True})


def _compare_streams(previous, current):
    """Return evidence, never the private identifier or provider URL."""
    first, second = previous.get('pcm_id'), current.get('pcm_id')
    return {
        'same_audio': bool(first and second and first == second),
        'different_audio': bool(first and second and first != second),
        'same_prefix': bool(previous.get('prefix_id') and previous['prefix_id'] == current.get('prefix_id')),
    }


@app.route('/api/resolve', methods=['POST'])
def api_resolve():
    data = request.get_json(force=True, silent=True) or {}
    track_id = data.get('track_id')
    pid = data.get('playlist_id')
    quality = str(data.get('quality') or 'high').strip().lower()
    exact_source = bool(data.get('exact_source'))
    force_quality = bool(data.get('force_quality') or data.get('force_refresh'))
    previous = data.get('track') if isinstance(data.get('track'), dict) else {}
    record = REGISTRY.to_persisted(previous.get('token')) if previous.get('token') else None
    if record and record.get('track_id') != track_id:
        # A manually selected alternative retains the original queue identity.
        if previous.get('_manualSource') and previous.get('track_id') == track_id:
            record['track_id'] = track_id
        else:
            record = None
    previous_url = (record or {}).get('download_url')
    prior = dict(REGISTRY.get(previous['token']) or {}) if record else {}
    if not record and exact_source and previous.get('source_id') and previous.get('identifier'):
        # The caller holds the actual playing ID. A saved playlist row may
        # still point at a different original source after manual selection.
        record = previous
    record = record or (_find_any_record(track_id, pid=pid) if track_id else None)
    if not record and isinstance(data.get('track'), dict):
        record = data['track']
        META_CACHE.put_many([record])
    if not record:
        return jsonify({'error': '未找到该曲目记录'}), 404
    tok, payload = smart_resolve_track(record, quality=quality, force_quality=force_quality, exact_source=exact_source)
    if not tok or not payload:
        return jsonify({'error': '当前曲目暂无法解析播放链接，请换源或重试'}), 503
    entry = REGISTRY.get(tok) or {}
    evidence = _compare_streams(prior, entry)
    # A stable URL may serve a new format. Conversely two different CDN URLs
    # can carry identical FLAC samples. Never return the private ID to clients.
    changed = evidence['different_audio'] or (
        not evidence['same_audio'] and (
            (prior.get('prefix_id') and entry.get('prefix_id') and not evidence['same_prefix'])
            or any(record.get(k) and payload.get(k) and record[k] != payload[k]
                   for k in ('ext', 'sample_rate', 'bit_depth', 'channels', 'quality_tier', 'bitrate_kbps'))))
    return jsonify(dict(payload, **evidence, requested_quality=quality,
                        same_stream=bool(previous_url and previous_url == entry.get('download_url') and not changed)))


# ---------------------------------------------------------------------------
# media proxies: audio stream (HTTP Range / bytes / HLS), cover, lyric
# ---------------------------------------------------------------------------
@app.route('/api/stream/<token>/quality')
def api_stream_quality(token):
    entry = dict(REGISTRY.get(token) or {})
    metrics = dict(entry.get('stream_metrics') or {})
    compare = request.args.get('compare')
    if compare and metrics:
        prior = dict(REGISTRY.get(compare) or {})
        metrics.update(_compare_streams(prior if prior.get('stream_metrics') else {}, entry))
    return jsonify(metrics), 200, {'Cache-Control': 'no-store'}


@app.route('/api/stream/<token>')
def api_stream(token):
    entry = REGISTRY.get(token)
    if not entry:
        return 'expired', 404

    ext = (entry.get('ext') or 'mp3').lstrip('.').lower()
    mime = RESULT_EXT_TO_MIME.get(ext, 'application/octet-stream')
    range_header = request.headers.get('Range')

    raw_bytes = entry.get('downloaded_contents')
    if isinstance(raw_bytes, (bytes, bytearray)) and len(raw_bytes) > 0:
        total = len(raw_bytes)
        if not entry.get('stream_metrics'):
            REGISTRY.observe_stream(token, raw_bytes[:4096], total)
        mime = RESULT_EXT_TO_MIME.get(entry['ext'], mime)
        response = Response(bytes(raw_bytes), mimetype=mime, headers={
            'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache',
        })
        return response.make_conditional(request, accept_ranges=True, complete_length=total)

    url = entry.get('download_url') or ''
    if not url.startswith('http'):
        return 'no audio url', 404

    if (entry.get('protocol') or 'HTTP').upper() == 'HLS':
        ffmpeg = shutil.which('ffmpeg')
        if not ffmpeg:
            return 'ffmpeg missing for HLS', 502
        hdrs = ''.join(f'{k}: {v}\r\n' for k, v in entry['headers'].items())
        cmd = [ffmpeg, '-nostdin', '-loglevel', 'error', '-rw_timeout', '8000000']
        if hdrs:
            cmd += ['-headers', hdrs]
        # Decode HLS once, then transport the samples to the browser using
        # FLAC. Keep the source sample rate and channels; do not compound a
        # lossy source with a second MP3 encode or advertise it as lossless.
        cmd += ['-i', url, '-map', '0:a:0', '-map_metadata', '-1', '-c:a', 'flac',
                '-sample_fmt', 's32', '-compression_level', '2', '-f', 'flac', 'pipe:1']
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)

        def stop_hls():
            proc.stdout.close()
            if proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(timeout=2)
                except subprocess.TimeoutExpired:
                    proc.kill()
                    proc.wait()

        header = proc.stdout.read(42)
        if len(header) != 42 or not header.startswith(b'fLaC'):
            stop_hls()
            return 'HLS audio unavailable', 502

        def generate_hls():
            try:
                yield header
                while True:
                    chunk = proc.stdout.read1(32 * 1024)
                    if not chunk:
                        break
                    yield chunk
            finally:
                stop_hls()

        response = Response(stream_with_context(generate_hls()), status=200, headers={
            'Content-Type': 'audio/flac',
            'Cache-Control': 'no-store',
        })
        response.call_on_close(stop_hls)
        return response

    upstream_headers = dict(entry['headers'])
    upstream_headers['Accept-Encoding'] = 'identity'
    if range_header:
        upstream_headers['Range'] = range_header

    try:
        up = requests.get(url, headers=upstream_headers, cookies=entry['cookies'],
                          stream=True, timeout=(5, 18), verify=False)
        if up.status_code not in (200, 206) or _non_audio_response(up.headers):
            up.close()
            return f'upstream status {up.status_code}', 502
    except Exception as err:
        return f'upstream error: {err}', 502

    # Resolve the decoder MIME from the same response as the audio bytes.
    # A stale FLAC type on a substituted MP3 can fail before playback starts.
    chunks = iter(up.iter_content(chunk_size=16 * 1024))
    head = b''
    cr = up.headers.get('Content-Range', '')
    if up.status_code == 200 or cr.lower().startswith('bytes 0-'):
        try:
            head = _media_start(chunks)
        except requests.RequestException:
            up.close()
            return 'audio stream unavailable', 502
        if not head or _non_audio_response(up.headers, head):
            up.close()
            return 'invalid audio stream', 502
        total = cr.partition('/')[2] if cr else up.headers.get('Content-Length', '')
        REGISTRY.observe_stream(token, head[:4096], int(total) if total.isdigit() else 0)
        ext = aq.inspect_header(head).get('ext') or ext
    resp_headers = {
        'Content-Type': RESULT_EXT_TO_MIME.get(ext, up.headers.get('Content-Type', 'audio/mpeg')),
        'Accept-Ranges': 'bytes',
        # Native media elements can buffer a queued response without granting
        # the HTTP cache permission to persist the provider's private media.
        'Cache-Control': 'no-store' if 'no-store' in up.headers.get('Cache-Control', '').lower() else 'private, no-cache',
    }
    for h in ('Content-Length', 'Content-Range'):
        if h in up.headers:
            resp_headers[h] = up.headers[h]

    def generate():
        try:
            if head:
                yield head
            yield from chunks
        finally:
            up.close()

    return Response(stream_with_context(generate()), status=up.status_code, headers=resp_headers)


_COVER_SESSION = requests.Session()
_COVER_CACHE = {}
_COVER_LOCK = threading.Lock()
_COVER_PENDING = {}
_COVER_LIMIT = 2_500_000


def _image_type(data):
    if data.startswith(b'\xff\xd8\xff'):
        return 'image/jpeg'
    if data.startswith(b'\x89PNG\r\n\x1a\n'):
        return 'image/png'
    if data.startswith((b'GIF87a', b'GIF89a')):
        return 'image/gif'
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return 'image/webp'
    if data[4:12] in (b'ftypavif', b'ftypavis'):
        return 'image/avif'
    return ''


def _load_cover(url, ua):
    key = hashlib.md5(url.encode('utf-8')).hexdigest()
    disk_path = os.path.join(COVER_CACHE_DIR, f'{key}.img')
    try:
        with open(disk_path, 'rb') as fp:
            data = fp.read(_COVER_LIMIT + 1)
        ctype = _image_type(data)
        if ctype and len(data) <= _COVER_LIMIT:
            return data, ctype
    except OSError:
        pass
    # A proxy's HTML error page must never become a permanent cached image.
    with _COVER_SESSION.get(url, headers={'User-Agent': ua}, timeout=(1.5, 2.4), stream=True) as up:
        up.raise_for_status()
        if up.status_code != 200:
            raise ValueError('Incomplete cover image')
        body = bytearray()
        for chunk in up.iter_content(65536):
            if len(body) + len(chunk) > _COVER_LIMIT:
                raise ValueError('Oversized cover image')
            body.extend(chunk)
        data = bytes(body)
    ctype = _image_type(data)
    if not ctype:
        raise ValueError('Invalid cover image')
    tmp = disk_path + '.tmp'
    try:
        with open(tmp, 'wb') as fp:
            fp.write(data)
        os.replace(tmp, disk_path)
    except OSError:
        pass
    return data, ctype


def _fetch_cover_cached(url, ua='Mozilla/5.0'):
    with _COVER_LOCK:
        hit = _COVER_CACHE.get(url)
        if hit is not None:
            return hit
        pending = _COVER_PENDING.get(url)
        if not pending:
            _COVER_PENDING[url] = threading.Event()
    if pending:
        pending.wait(4.2)
        with _COVER_LOCK:
            if url in _COVER_CACHE:
                return _COVER_CACHE[url]
        raise ValueError('Cover unavailable')
    try:
        image = _load_cover(url, ua)
        with _COVER_LOCK:
            _COVER_CACHE[url] = image
            # Bound the resident cache by bytes too, even with full-resolution art.
            size = sum(len(data) for data, _ in _COVER_CACHE.values())
            while len(_COVER_CACHE) > 320 or size > 48 * 1024 * 1024:
                size -= len(_COVER_CACHE.pop(next(iter(_COVER_CACHE)))[0])
        return image
    finally:
        with _COVER_LOCK:
            _COVER_PENDING.pop(url).set()


@app.route('/api/cover/<token>')
def api_cover(token):
    entry = REGISTRY.get(token)
    if not entry:
        return '', 404
    url = entry.get('cover_url') or ''
    if not url.startswith('http'):
        return '', 404
    try:
        body, ctype = _fetch_cover_cached(url, entry['headers'].get('User-Agent', 'Mozilla/5.0'))
        return Response(body, status=200,
                        headers={'Content-Type': ctype, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff'})
    except Exception:
        return '', 502


@app.route('/api/cover-url')
def api_cover_url():
    url = (request.args.get('u') or '').strip()
    parsed = urlparse(url)
    if parsed.scheme not in ('http', 'https'):
        return '', 400
    try:
        body, ctype = _fetch_cover_cached(url, 'Mozilla/5.0')
        return Response(body, status=200,
                        headers={'Content-Type': ctype, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff'})
    except Exception:
        return '', 502


_COVER_LOOKUP_CACHE = {}


def _cover_by_title(song, artist):
    """Look up album artwork only. Reject a mismatched performer or alternate recording."""
    def norm(value):
        return re.sub(r'[\W_]+', '', str(value or '').casefold())
    first = re.split(r'[/+&、]', artist)[0].strip()
    if first in ('未知艺人', '本地音乐'):
        first = ''
    query = (song + ' ' + first).strip()
    def matched(title, performer):
        return norm(song) == norm(title) and (not first or norm(first) in norm(performer))
    try:
        res = requests.get('https://www.kuwo.cn/search/searchMusicBykeyWord',
            params=dict(vipver=1, client='kt', ft='music', cluster=0, strategy=2012,
                        encoding='utf8', rformat='json', mobi=1, issubtitle=1,
                        show_copyright_off=1, pn=0, rn=7, all=query), timeout=2.5)
        for row in res.json().get('abslist', []):
            path = row.get('web_albumpic_short') or ''
            if matched(row.get('SONGNAME'), row.get('ARTIST')) and re.fullmatch(r'120/[\w/\-]+\.jpg', path):
                return 'https://img4.kuwo.cn/star/albumcover/300/' + path[4:]
    except (requests.RequestException, ValueError, AttributeError, TypeError):
        pass
    try:
        res = requests.get('https://music.163.com/api/cloudsearch/pc',
            params={'s': query, 'type': 1, 'limit': 6},
            headers={'User-Agent': 'Mozilla/5.0', 'Referer': 'https://music.163.com/'}, timeout=3)
        for row in (res.json().get('result') or {}).get('songs') or []:
            performers = ' '.join(a.get('name','') for a in row.get('ar') or row.get('artists') or [])
            url = str((row.get('al') or row.get('album') or {}).get('picUrl') or '')
            if matched(row.get('name'), performers) and re.match(r'^https?://[a-z0-9.-]+\.music\.126\.net/',url):
                return url.replace('http:', 'https:').split('?')[0] + '?param=300y300'
    except (requests.RequestException, ValueError, AttributeError, TypeError):
        pass
    return ''


@app.route('/api/cover/lookup')
def api_cover_lookup():
    '''Auto-resolve and cache crisp 500x500 album art for local offline songs & coverless tracks.'''
    song = (request.args.get('song') or '').strip()
    artist = (request.args.get('artist') or '').strip()
    if not song:
        return '', 404
    key = f'{song}::{artist}'
    img_url = _COVER_LOOKUP_CACHE.get(key)
    if not img_url:
        img_url = _cover_by_title(song, artist)
        if img_url:
            with _COVER_LOCK:
                if len(_COVER_LOOKUP_CACHE) >= 1024:
                    _COVER_LOOKUP_CACHE.pop(next(iter(_COVER_LOOKUP_CACHE)))
                _COVER_LOOKUP_CACHE[key] = img_url
    if not img_url:
        return '', 404
    try:
        body, ctype = _fetch_cover_cached(img_url, 'Mozilla/5.0')
        return Response(body, status=200,
                        headers={'Content-Type': ctype, 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff'})
    except Exception:
        with _COVER_LOCK:
            if _COVER_LOOKUP_CACHE.get(key) == img_url:
                _COVER_LOOKUP_CACHE.pop(key, None)
        return '', 404


# ---------------------------------------------------------------------------
# Music time machine
# ---------------------------------------------------------------------------
_HOME_ERAS = {
    '00s': {'label': '00年代华语巅峰', 'queries': ['晴天 周杰伦', '江南 林俊杰', '遇见 孙燕姿', '十年 陈奕迅', '夜曲 周杰伦', '稻香 周杰伦', '七里香 周杰伦', '曹操 林俊杰', '倔强 五月天', '素颜 许嵩']},
    '90s': {'label': '90年代港台金曲', 'queries': ['海阔天空 Beyond', '千千阙歌 陈慧娴', '光辉岁月 Beyond', '红日 李克勤', '吻别 张学友', '红豆 王菲', '月半小夜曲 李克勤', '容易受伤的女人 王菲', '朋友 周华健', '梦醒时分 陈淑桦']},
    '10s': {'label': '10年代青春记忆', 'queries': ['演员 薛之谦', '消愁 毛不易', '起风了 买辣椒也用券', '平凡之路 朴树', '泡沫 邓紫棋', '成都 赵雷', '南山南 马頔', '体面 于文文', '追光者 岑宁儿', '光年之外 邓紫棋']},
    'ost': {'label': '影视动漫神曲',   'queries': ['一生所爱 卢冠廷', '青花瓷 周杰伦', '凉凉 张碧晨', '大鱼 周深', '红颜旧 刘涛', 'My Heart Will Go On', 'See You Again Wiz Khalifa', 'Lemon 米津玄师', '打上花火', '天空之城 久石让']},
    'global': {'label': '欧美流行经典', 'queries': ['Hotel California Eagles', 'Shape of You Ed Sheeran', 'Blinding Lights The Weeknd', 'Yesterday Once More', 'Someone Like You Adele', 'Counting Stars OneRepublic', 'Faded Alan Walker', 'Viva La Vida Coldplay', 'Sugar Maroon 5', 'Lemon Tree']},
    'pure': {'label': '纯音乐心流',    'queries': ['River Flows In You Yiruma', 'Summer 久石让', 'Clair de Lune Debussy', '城南花已开 三亩地', '卡农 钢琴', '高山流水 古琴', '菊次郎的夏天 久石让', 'Kiss The Rain Yiruma', '所念皆星河', '风居住的街道']},
}
_ERA_CACHE = {}


@app.route('/api/home-era')
def api_home_era():
    era = (request.args.get('era') or '00s').strip()
    if era not in _HOME_ERAS:
        era = '00s'
    refresh = request.args.get('refresh') == '1'
    meta = _HOME_ERAS[era]
    now = time.time()
    cached = _ERA_CACHE.get(era)
    if not refresh and cached and (now - cached['ts'] < 1800) and cached.get('tracks'):
        return jsonify({'ok': True, 'era': era, 'label': meta['label'], 'tracks': cached['tracks']})
    pool = list(meta['queries'])
    if refresh:
        random.shuffle(pool)
    chosen = pool[:6]
    tracks = []

    def _one(q):
        try:
            res = _fast_quick_track(q)
            return res
        except Exception:
            return None

    with ThreadPoolExecutor(max_workers=6) as ex:
        for t in ex.map(_one, chosen):
            if t:
                tracks.append(t)
    if tracks:
        META_CACHE.put_many(tracks)
        _ERA_CACHE[era] = {'ts': now, 'tracks': tracks}
    return jsonify({'ok': bool(tracks), 'era': era, 'label': meta['label'], 'tracks': tracks})


def _fast_quick_track(query):
    """Ultra-fast multi-platform single track metadata resolver (QQ Music Primary + NetEase POST + Kuwo Fallback)."""
    # 1. Primary: QQ Music Desktop Search (fast, zero -460 rate-limit, clean studio originals & HD covers!)
    try:
        payload = {
            'req_1': {
                'module': 'music.search.SearchCgiService',
                'method': 'DoSearchForQQMusicDesktop',
                'param': {'query': query, 'page_num': 1, 'num_per_page': 3, 'search_type': 0},
            }
        }
        r = requests.post(
            'https://u.y.qq.com/cgi-bin/musicu.fcg',
            json=payload,
            headers={'User-Agent': 'Mozilla/5.0', 'Referer': 'https://y.qq.com/'},
            timeout=2.8, verify=False,
        )
        songs = (((r.json().get('req_1') or {}).get('data') or {}).get('body') or {}).get('song', {}).get('list') or []
        if songs:
            s = songs[0]
            mid = str(s.get('mid') or s.get('id') or '')
            name = (s.get('title') or s.get('name') or query).strip()
            artists = ' / '.join(a.get('name', '') for a in (s.get('singer') or []) if a.get('name')) or '未知艺人'
            alb_obj = s.get('album') or {}
            alb = alb_obj.get('title') or alb_obj.get('name') or '单曲'
            alb_mid = alb_obj.get('mid') or ''
            pic = f'https://y.qq.com/music/photo_new/T002R300x300M000{alb_mid}.jpg' if alb_mid else ''
            dur = int(s.get('interval') or 0)
            return {
                'track_id': f'QQMusicClient:{mid}',
                'source_id': 'QQMusicClient',
                'source': 'QQMusicClient',
                'source_label': 'QQ音乐',
                'identifier': mid,
                'song_name': name,
                'singers': artists,
                'album': alb,
                'cover_url': pic,
                'duration_sec': dur,
                'duration': f'{dur // 60}:{dur % 60:02d}' if dur > 0 else '—',
                'lossless': True,
            }
    except Exception:
        pass

    # 2. Secondary: NetEase CloudSearch POST API
    try:
        r = requests.post(
            'https://music.163.com/api/cloudsearch/pc',
            data={'s': query, 'type': 1, 'offset': 0, 'limit': 2},
            headers={'User-Agent': 'Mozilla/5.0', 'Referer': 'https://music.163.com/'},
            timeout=2.8, verify=False,
        )
        songs = ((r.json().get('result') or {}).get('songs') or []) if r.status_code == 200 else []
        if songs:
            s = songs[0]
            sid = str(s.get('id') or '')
            name = (s.get('name') or query).strip()
            artists = ' / '.join(a.get('name', '') for a in (s.get('ar') or s.get('artists') or []) if a.get('name')) or '未知艺人'
            al = s.get('al') or s.get('album') or {}
            alb = al.get('name') or '单曲'
            pic = al.get('picUrl') or ''
            dur = int((s.get('dt') or s.get('duration') or 0) / 1000)
            return {
                'track_id': f'NeteaseMusicClient:{sid}',
                'source_id': 'NeteaseMusicClient',
                'source': 'NeteaseMusicClient',
                'source_label': '网易云音乐',
                'identifier': sid,
                'song_name': name,
                'singers': artists,
                'album': alb,
                'cover_url': pic,
                'duration_sec': dur,
                'duration': f'{dur // 60}:{dur % 60:02d}' if dur > 0 else '—',
                'lossless': True,
            }
    except Exception:
        pass
    return None


_LYRIC_CACHE = {}
_LYRIC_CACHE_LOCK = threading.Lock()
_LRC_TIME_RE = re.compile(r'\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]')
_LRC_WATERMARK_RE = re.compile(r'^\s*(@migu\s*music@|migu\s*music|qq音乐|酷我音乐|酷狗音乐|网易云音乐)\s*$', re.I)


def _load_disk_lyric_cache():
    if os.path.exists(LYRICS_CACHE_FILE):
        try:
            with open(LYRICS_CACHE_FILE, 'r', encoding='utf-8') as fp:
                d = json.load(fp)
                if isinstance(d, dict):
                    return d
        except Exception:
            pass
    return {}


def _save_disk_lyric_cache():
    try:
        with _LYRIC_CACHE_LOCK:
            snap = dict(list(_LYRIC_CACHE.items())[-320:])
        tmp = LYRICS_CACHE_FILE + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as fp:
            json.dump(snap, fp, ensure_ascii=False)
        os.replace(tmp, LYRICS_CACHE_FILE)
    except Exception:
        pass


_LYRIC_CACHE.update(_load_disk_lyric_cache())


def _norm_lyric_token(s):
    s = re.sub(r'[\(\[（【][^)\]）】]*[\)\]）】]', '', str(s or '').lower())
    return re.sub(r'[^\w\u4e00-\u9fff]+', '', s)


def _clean_lyric_text(raw):
    if not raw:
        return ''
    out = []
    for ln in str(raw).replace('\r\n', '\n').replace('\r', '\n').split('\n'):
        stripped = ln.strip()
        if not stripped:
            continue
        body = re.sub(r'\[[^\]]*\]', '', stripped).strip()
        if _LRC_WATERMARK_RE.match(body) or _LRC_WATERMARK_RE.match(stripped):
            continue
        out.append(stripped)
    return '\n'.join(out)


def _lrc_stats(text):
    """Return (timed_line_count, max_time_sec) for an LRC string."""
    if not text:
        return 0, 0.0
    timed = 0
    max_t = 0.0
    offset = re.search(r'^\s*\[offset:\s*([+-]?\d+)\s*\]', text, re.I | re.M)
    shift = float(offset.group(1)) / 1000 if offset else 0
    for ln in str(text).splitlines():
        times = _LRC_TIME_RE.findall(ln)
        if not times:
            continue
        body = re.sub(r'\[[^\]]*\]', '', ln).strip()
        if not body or _LRC_WATERMARK_RE.match(body):
            continue
        timed += len(times)
        for m_str, s_str, ms_str in times:
            t = int(m_str) * 60 + int(s_str) + (float('0.' + ms_str) if ms_str else 0.0)
            max_t = max(max_t, t - shift)
    return timed, max_t


def _merge_bilingual_lrc(lrc_text, tlyric_text):
    lrc_text = _clean_lyric_text(lrc_text)
    tlyric_text = _clean_lyric_text(tlyric_text)
    if not tlyric_text:
        return lrc_text
    if _lrc_stats(tlyric_text)[0] < 3:
        return lrc_text
    return lrc_text + '\n' + tlyric_text


def _score_lyric_candidate(cand_title, cand_artist, cand_dur_sec, target_song, target_artist, target_dur_sec):
    score = 0
    nt = _norm_lyric_token(_to_simplified_zh(target_song))
    ct = _norm_lyric_token(_to_simplified_zh(cand_title))
    na = _norm_lyric_token(_to_simplified_zh(re.split(r'[/,&、，]', str(target_artist or ''))[0]))
    ca = _norm_lyric_token(_to_simplified_zh(cand_artist))

    if not nt or not ct:
        return -999
    if nt and ct:
        if ct == nt:
            score += 60
        elif nt in ct or ct in nt:
            score += 28
        else:
            return -999

    if na and ca:
        if na == ca or na in ca or ca in na:
            score += 45
        else:
            return -999

    # A similar duration is not evidence of a match for a different recording.
    if _lyric_versions(target_song) != _lyric_versions(cand_title):
        return -999

    # Strict duration locking — the #1 factor for accurate lyric alignment!
    if target_dur_sec and target_dur_sec > 25 and cand_dur_sec and cand_dur_sec > 25:
        diff = abs(float(cand_dur_sec) - float(target_dur_sec))
        if diff <= 1.8:
            score += 75
        elif diff <= 3.5:
            score += 52
        elif diff <= 6.5:
            score += 24
        elif diff <= 12.0:
            score += 2
        else:
            return -999
    return score


def _timeline_alignment_bonus(lrc_text, target_dur_sec):
    cnt, max_t = _lrc_stats(lrc_text)
    if cnt < 5:
        return -100
    bonus = min(14, cnt // 5)
    if target_dur_sec and target_dur_sec > 30:
        if max_t > target_dur_sec + 10.0:
            bonus -= 48  # Lyric timeline runs past song end — wrong longer/live version!
        elif max_t < target_dur_sec * 0.45:
            bonus -= 40  # Truncated or short clip lyric!
        elif target_dur_sec * 0.68 <= max_t <= target_dur_sec + 2.0:
            bonus += 18
    return bonus


def _fetch_netease_by_id(sid):
    if not sid or not str(sid).isdigit():
        return []
    try:
        lr = requests.get(
            'https://music.163.com/api/song/lyric',
            params={'id': str(sid), 'lv': 1, 'tv': 1},
            headers={'User-Agent': 'Mozilla/5.0', 'Referer': 'https://music.163.com/'},
            timeout=3.5, verify=False,
        )
        if lr.status_code != 200:
            return []
        data = lr.json()
        merged = _merge_bilingual_lrc((data.get('lrc') or {}).get('lyric') or '', (data.get('tlyric') or {}).get('lyric') or '')
        if _lrc_stats(merged)[0] >= 5:
            return [(185, merged, '网易云原曲精确轴')]
    except Exception:
        pass
    return []


def _fetch_kuwo_by_id(rid):
    rid = str(rid or '').replace('MUSIC_', '').strip()
    if not rid or not rid.isdigit():
        return []
    try:
        r = requests.get(
            'http://m.kuwo.cn/newh5/singles/songinfoandlrc',
            params={'musicId': rid},
            headers={'User-Agent': 'Mozilla/5.0'},
            timeout=3.5, verify=False,
        )
        if r.status_code != 200:
            return []
        lst = ((r.json().get('data') or {}).get('lrclist')) or []
        lines = []
        for it in lst:
            txt = str(it.get('lineLyric') or '').strip()
            try:
                sec = float(it.get('time') or 0)
            except Exception:
                continue
            if not txt:
                continue
            m = int(sec // 60)
            s = sec - m * 60
            lines.append(f'[{m:02d}:{s:05.2f}]{txt}')
        merged = _clean_lyric_text('\n'.join(lines))
        if _lrc_stats(merged)[0] >= 5:
            return [(180, merged, '酷我原曲精确轴')]
    except Exception:
        pass
    return []


def _fetch_qq_by_mid(mid):
    '''Instant (~0.12s) exact songmid lyric fetch for QQ Music tracks — 100% edition-locked!'''
    mid = str(mid or '').strip()
    if not mid or mid.isdigit() or '::' in mid:
        return []
    try:
        lr = requests.get(
            'https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg',
            params={'songmid': mid, 'format': 'json', 'nobase64': 1},
            headers={'User-Agent': 'Mozilla/5.0', 'Referer': 'https://y.qq.com/'},
            timeout=2.8, verify=False,
        )
        if lr.status_code != 200:
            return []
        jd = lr.json() or {}
        merged = _merge_bilingual_lrc(_clean_lyric_text(jd.get('lyric') or ''), _clean_lyric_text(jd.get('trans') or ''))
        if _lrc_stats(merged)[0] >= 5:
            return [(192, merged, 'QQ原曲精确轴')]
    except Exception:
        pass
    return []


def _fetch_kugou_by_hash(fhash):
    '''Instant (~0.15s) exact FileHash lyric fetch for Kugou tracks!'''
    import base64
    fh = str(fhash or '').strip()
    if not fh or len(fh) < 16 or '::' in fh:
        return []
    try:
        r = requests.get(
            'http://lyrics.kugou.com/search',
            params={'ver': 1, 'man': 'yes', 'client': 'pc', 'hash': fh},
            headers={'User-Agent': 'Mozilla/5.0'},
            timeout=2.6,
        )
        cands = (r.json().get('candidates') or [])[:1] if r.status_code == 200 else []
        for c in cands:
            cid, akey = c.get('id'), c.get('accesskey')
            if not cid or not akey:
                continue
            dl = requests.get(
                'http://lyrics.kugou.com/download',
                params={'ver': 1, 'client': 'pc', 'id': cid, 'accesskey': akey, 'fmt': 'lrc', 'charset': 'utf8'},
                headers={'User-Agent': 'Mozilla/5.0'},
                timeout=2.6,
            )
            b64 = (dl.json() or {}).get('content') if dl.status_code == 200 else ''
            if b64:
                cleaned = _clean_lyric_text(base64.b64decode(b64).decode('utf-8', errors='ignore'))
                if _lrc_stats(cleaned)[0] >= 5:
                    return [(188, cleaned, '酷狗原曲精确轴')]
    except Exception:
        pass
    return []


def _fetch_qq_synced_lyrics(song_name, singers, duration_sec=0):
    hdrs = {'User-Agent': 'Mozilla/5.0', 'Referer': 'https://y.qq.com/'}
    main_artist = str(singers or '').split('/')[0].split(',')[0].split('、')[0].strip()
    q = f'{song_name} {main_artist}'.strip() if (main_artist and main_artist != '未知艺人') else song_name
    out = []
    try:
        r = requests.get(
            'https://c.y.qq.com/soso/fcgi-bin/client_search_cp',
            params={'w': q, 'p': 1, 'n': 10, 'format': 'json'},
            headers=hdrs, timeout=3.8, verify=False,
        )
        if r.status_code != 200:
            return out
        songs = (((r.json().get('data') or {}).get('song') or {}).get('list')) or []
        scored = []
        for s in songs:
            mid = str(s.get('songmid') or '').strip()
            if not mid:
                continue
            ar = ' / '.join(a.get('name', '') for a in (s.get('singer') or []) if a.get('name'))
            dur = float(s.get('interval') or 0)
            sc = _score_lyric_candidate(s.get('songname', ''), ar, dur, song_name, singers, duration_sec)
            scored.append((sc, mid, dur))
        scored.sort(key=lambda x: -x[0])
        for sc, mid, dur in scored[:2]:
            if sc < 20:
                break
            lr = requests.get(
                'https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg',
                params={'songmid': mid, 'format': 'json', 'nobase64': 1},
                headers=hdrs, timeout=3.5, verify=False,
            )
            if lr.status_code != 200:
                continue
            jd = lr.json()
            lrc = _clean_lyric_text(jd.get('lyric') or '')
            trans = _clean_lyric_text(jd.get('trans') or '')
            merged = _merge_bilingual_lrc(lrc, trans)
            if _lrc_stats(merged)[0] >= 5:
                tag = f'QQ同步歌词 ({int(dur//60)}:{int(dur%60):02d})' if dur > 20 else 'QQ同步歌词'
                out.append((sc + _timeline_alignment_bonus(merged, duration_sec) + 8, merged, tag))
    except Exception:
        pass
    return out


def _fetch_netease_synced_lyrics(song_name, singers, duration_sec=0):
    hdrs = {'User-Agent': 'Mozilla/5.0', 'Referer': 'https://music.163.com/'}
    main_artist = str(singers or '').split('/')[0].split(',')[0].split('、')[0].strip()
    q = f'{song_name} {main_artist}'.strip() if (main_artist and main_artist != '未知艺人') else song_name
    out = []
    try:
        r = requests.post(
            'https://music.163.com/api/cloudsearch/pc',
            data={'s': q, 'type': 1, 'limit': 12, 'offset': 0},
            headers=hdrs, timeout=3.8, verify=False,
        )
        songs = ((r.json().get('result') or {}).get('songs')) or []
        scored = []
        for s in songs:
            sid = str(s.get('id') or '')
            if not sid:
                continue
            ar = ' / '.join(a.get('name', '') for a in (s.get('ar') or []) if a.get('name'))
            dur = (s.get('dt') or 0) / 1000.0
            sc = _score_lyric_candidate(s.get('name', ''), ar, dur, song_name, singers, duration_sec)
            scored.append((sc, sid, dur))
        scored.sort(key=lambda x: -x[0])
        for sc, sid, dur in scored[:2]:
            if sc < 20:
                break
            lr = requests.get(
                'https://music.163.com/api/song/lyric',
                params={'id': sid, 'lv': 1, 'tv': 1},
                headers=hdrs, timeout=3.5, verify=False,
            )
            if lr.status_code != 200:
                continue
            data = lr.json()
            merged = _merge_bilingual_lrc((data.get('lrc') or {}).get('lyric') or '', (data.get('tlyric') or {}).get('lyric') or '')
            if _lrc_stats(merged)[0] >= 5:
                tag = f'网易云同步 ({int(dur//60)}:{int(dur%60):02d})' if dur > 20 else '网易云同步歌词'
                out.append((sc + _timeline_alignment_bonus(merged, duration_sec) + 6, merged, tag))
    except Exception:
        pass
    return out


def _fetch_lrclib_synced_lyrics(song_name, singers, duration_sec=0):
    main_artist = str(singers or '').split('/')[0].split(',')[0].split('、')[0].strip()
    out = []
    try:
        params = {'track_name': song_name}
        if main_artist and main_artist != '未知艺人':
            params['artist_name'] = main_artist
        r = requests.get(
            'https://lrclib.net/api/search',
            params=params,
            headers={'User-Agent': f'Attune/{__version__} (https://github.com/FuerYang0624/Attune)'},
            timeout=3.8, verify=False,
        )
        if r.status_code != 200:
            return out
        arr = r.json()
        if not isinstance(arr, list):
            return out
        scored = []
        for it in arr[:8]:
            synced = _clean_lyric_text(it.get('syncedLyrics') or '')
            if _lrc_stats(synced)[0] < 5:
                continue
            dur = float(it.get('duration') or 0)
            sc = _score_lyric_candidate(it.get('trackName', ''), it.get('artistName', ''), dur, song_name, singers, duration_sec)
            sc += _timeline_alignment_bonus(synced, duration_sec)
            scored.append((sc, synced, dur))
        scored.sort(key=lambda x: -x[0])
        if scored and scored[0][0] >= 25:
            sc, synced, dur = scored[0]
            tag = f'LRCLIB ({int(dur//60)}:{int(dur%60):02d})' if dur > 20 else 'LRCLIB 同步歌词'
            out.append((sc, synced, tag))
    except Exception:
        pass
    return out


_T2S_TRAD = (
    '妳愛說聽夢風雲歲月經過為這個來時間還沒點誰讓對錯覺得總會開關門裡邊遠近無盡處聲音歌詞燈淚離別記憶擁抱溫柔快樂寂寞傷心'
    '回憶從前永遠願望曾經承諾飛翔飄落閃爍選擇改變離開等待遇見發現世界生命靈魂心跳呼吸眼神微笑孤單溫暖燦爛迷茫執著遺憾錯過'
    '緣分青春年華故鄉遠方陽光星辰月亮黑夜黎明黃昏微風細雨落葉飛雪花開春天秋天冬天萬里千山江河大海藍天白雲紅塵人間煙火故事'
    '終究還是能夠應該什麼時候怎麼樣這樣那樣真的可以不要只是因為所以如果但是雖然然而可是已經正在將要繼續堅持放棄忘記記得思念'
    '牽掛守候陪伴相遇相愛相見相擁相依深情溫存癡心真心傷痛眼淚笑顏臉龐肩膀雙手手指腳步背影身影輪廓氣息味道溫度熱度光陰歲數'
    '瞬間片刻永遠長久短暫消逝流逝飄散散落殘留痕跡印記風景畫卷詩篇旋律節奏音符琴弦鋼琴吉他鼓聲歌聲掌聲歡呼寂靜安靜沉睡甦醒'
    '睜開雙眼閉上眼睛望著看著聽著想著念著唱著寫著走著跑著飛著笑著哭著活著愛著恨著等著盼著找著追著問著答著說著聊著夢著醒著'
    '獨自一人兩個人彼此互相一起共同所有一切全部任何每個幾個多少幾許紛紛漫漫輕輕悄悄默默緩緩漸漸慢慢深深遠遠緊緊靜靜淡淡'
    '美麗漂亮可愛動人迷人溫順純真善良勇敢堅強倔強驕傲脆弱敏感細膩複雜簡單輕鬆自由自在無奈無助無所謂不願不敢不能不懂不想'
    '無法無天無論無數無窮無邊無限無聲無息無影無蹤不知不覺不言不語不離不棄不後悔不回頭不放手不停留不變換不褪色不斷線'
    '關於終於屬於幾乎似乎甚至特別非常格外十分相當極度如此這般原來其實竟然居然果然確實的確當然必須需要值得願意喜歡討厭'
    '討好委屈感動驚喜驚訝慶幸幸運幸福美滿圓滿完美完整徹底完全乾脆乾乾淨淨簡簡單單平平凡凡安安穩穩順順利利開開心心'
    '長大成熟衰老消瘦疲憊倦怠煩惱憂愁悲傷難過失落沮喪焦慮恐懼害怕緊張慌張猶豫徘徊掙扎折磨煎熬忍耐承受承擔負擔責任'
    '夢想理想信念信仰目標方向道路路途旅途旅程起點終點車站機場碼頭港口橋樑街道巷口轉角路口燈火霓虹櫥窗玻璃窗台屋頂天花板'
    '房間客廳臥室書桌椅子床頭枕頭被窩衣領袖口口袋書頁信紙日記照片相框舊物紀念品禮物戒指項鍊手錶鑰匙雨傘外套圍巾鞋子'
    '號場體會頭臉髮鬚齒頸胸腰背腳跡躍跳轉彎迴繞環節聯繫連結結構建築橋樓閣廟宇庭園廣場公園樹林森林草原沙漠山谷山峰懸崖'
    '湖泊溪流瀑布浪花海灘沙灘島嶼船隻帆船燈塔星河銀河宇宙太空軌道光芒光輝光彩光線光影陰影黑暗漆黑明亮耀眼刺眼昏暗朦朧'
    '霧氣雲霧霞光晚霞朝霞彩虹閃電雷聲暴雨陣雨小雨毛毛雨雪花冰霜寒風暖風春風秋風晚風海風山風空氣氣溫氣候季節時光光景'
    '經歷體驗感受體味回味品嚐嘗盡歷經飽經滄桑變化變遷流轉輪迴重逢重聚重來重新重複重疊交錯交織融合匯聚聚集分散分離'
    '結束終結開始開啟打開關閉鎖上解開釋放束縛綑綁逃離逃避躲藏隱藏掩飾偽裝真實虛假誠實謊言欺騙背叛原諒寬恕理解體諒包容'
    '感謝感激感恩報答回報付出奉獻犧牲珍惜珍重珍藏寶貴珍貴昂貴廉價普通特別獨特唯一單純純粹潔白純潔清澈透明清晰模糊'
    '親愛寶貝朋友夥伴知己知音戀人愛人情人伴侶家人父母母親父親孩子少年少女青年男人女人老人眾人世人路人過客陌生人'
    '電話手機訊號訊息消息簡訊郵件網路螢幕鍵盤耳機音響唱片黑膠磁帶電台頻道節目電影戲劇舞台劇本角色主角配角觀眾聽眾'
    '咖啡奶茶酒杯紅酒啤酒微醺醉意清醒昏沉迷醉沉醉陶醉沉浸投入專注認真努力奮鬥拼搏爭取贏得勝利成功失敗挫折困難挑戰'
    '問題答案理由藉口原因結果後果意義價值標準原則底線規矩規則秩序混亂瘋狂理智冷靜衝動熱情冷漠冷淡疏離親近貼近靠近'
    '擁擠空曠寬廣狹窄高大矮小強壯虛弱健康生病傷口癒合結痂疤痕痛苦折騰鬧鐘時間錶盤指針滴答響起響徹迴盪飄蕩瀰漫'
    '壓抑釋懷豁達從容淡定坦然自然偶然必然突然驟然猛然悄然依然依舊照舊仍然還是依賴依靠信任懷疑猜測推測想像幻想'
    '誇張樸實華麗優雅精緻粗糙細緻仔細馬虎隨便隨意隨性隨緣緣起緣滅聚散離合陰晴圓缺花謝花飛春去秋來物是人非時過境遷'
    '與其寧願不如與為於與從嚮往飛奔馳騁奔跑漫步散步駐足停留回眸凝望遙望仰望俯瞰注視盯著瞧見窺見聽見聞見觸碰撫摸'
    '繪畫描繪塗鴉色彩顏色鮮豔柔和素雅沉穩絢麗繽紛璀璨奪目耀眼微弱黯淡灰暗蒼白慘白漆黑湛藍蔚藍翠綠嫩綠金黃橙紅緋紅'
)
_T2S_SIMP = (
    '你爱说听梦风云岁月经过为这个来时间还没点谁让对错觉得总会开关门里边远近无尽处声音歌词灯泪离别记忆拥抱温柔快乐寂寞伤心'
    '回忆从前永远愿望曾经承诺飞翔飘落闪烁选择改变离开等待遇见发现世界生命灵魂心跳呼吸眼神微笑孤单温暖灿烂迷茫执着遗憾错过'
    '缘分青春年华故乡远方阳光星辰月亮黑夜黎明黄昏微风细雨落叶飞雪花开春天秋天冬天万里千山江河大海蓝天白云红尘人间烟火故事'
    '终究还是能够应该什么时候怎么样这样那样真的可以不要只是因为所以如果但是虽然然而可是已经正在将要继续坚持放弃忘记记得思念'
    '牵挂守候陪伴相遇相爱相见相拥相依深情温存痴心真心伤痛眼泪笑颜脸庞肩膀双手手指脚步背影身影轮廓气息味道温度热度光阴岁数'
    '瞬间片刻永远长久短暂消逝流逝飘散散落残留痕迹印记风景画卷诗篇旋律节奏音符琴弦钢琴吉他鼓声歌声掌声欢呼寂静安静沉睡苏醒'
    '睁开双眼闭上眼睛望着看着听着想着念着唱着写着走着跑着飞着笑着哭着活着爱着恨着等着盼着找着追着问着答着说着聊着梦着醒着'
    '独自一人两个人彼此互相一起共同所有一切全部任何每个几个多少几许纷纷漫漫轻轻悄悄默默缓缓渐渐慢慢深深远远紧紧静静淡淡'
    '美丽漂亮可爱动人迷人温顺纯真善良勇敢坚强倔强骄傲脆弱敏感细腻复杂简单轻松自由自在无奈无助无所谓不愿不敢不能不懂不想'
    '无法无天无论无数无穷无边无限无声无息无影无踪不知不觉不言不语不离不弃不后悔不回头不放手不停留不变换不褪色不断线'
    '关于终于属于几乎似乎甚至特别非常格外十分相当极度如此这般原来其实竟然居然果然确实的确当然必须需要值得愿意喜欢讨厌'
    '讨好委屈感动惊喜惊讶庆幸幸运幸福美满圆满完美完整彻底完全干脆干干净净简简单单平平凡凡安安稳稳顺顺利利开开心心'
    '长大成熟衰老消瘦疲惫倦怠烦恼忧愁悲伤难过失落沮丧焦虑恐惧害怕紧张慌张犹豫徘徊挣扎折磨煎熬忍耐承受承担负担责任'
    '梦想理想信念信仰目标方向道路路途旅途旅程起点终点车站机场码头港口桥梁街道巷口转角路口灯火霓虹橱窗玻璃窗台屋顶天花板'
    '房间客厅卧室书桌椅子床头枕头被窝衣领袖口口袋书页信纸日记照片相框旧物纪念品礼物戒指项链手表钥匙雨伞外套围巾鞋子'
    '号场体会头脸发须齿颈胸腰背脚迹跃跳转弯回绕环节联系连结结构建筑桥楼阁庙宇庭园广场公园树林森林草原沙漠山谷山峰悬崖'
    '湖泊溪流瀑布浪花海滩沙滩岛屿船只帆船灯塔星河银河宇宙太空轨道光芒光辉光彩光线光影阴影黑暗漆黑明亮耀眼刺眼昏暗朦胧'
    '雾气云雾霞光晚霞朝霞彩虹闪电雷声暴雨阵雨小雨毛毛雨雪花冰霜寒风暖风春风秋风晚风海风山风空气气温气候季节时光光景'
    '经历体验感受体味回味品尝尝尽历经饱经沧桑变化变迁流转轮回重逢重聚重来重新重复重叠交错交织融合汇聚聚集分散分离'
    '结束终结开始开启打开关闭锁上解开释放束缚捆绑逃离逃避躲藏隐藏掩饰伪装真实虚假诚实谎言欺骗背叛原谅宽恕理解体谅包容'
    '感谢感激感恩报答回报付出奉献牺牲珍惜珍重珍藏宝贵珍贵昂贵廉价普通特别独特唯一单纯纯粹洁白纯洁清澈透明清晰模糊'
    '亲爱宝贝朋友伙伴知己知音恋人爱人情人伴侣家人父母母亲父亲孩子少年少女青年男人女人老人众人世人路人过客陌生人'
    '电话手机信号讯息消息简讯邮件网络屏幕键盘耳机音响唱片黑胶磁带电台频道节目电影戏剧舞台剧本角色主角配角观众听众'
    '咖啡奶茶酒杯红酒啤酒微醺醉意清醒昏沉迷醉沉醉陶醉沉浸投入专注认真努力奋斗拼搏争取赢得胜利成功失败挫折困难挑战'
    '问题答案理由借口原因结果后果意义价值标准原则底线规矩规则秩序混乱疯狂理智冷静冲动热情冷漠冷淡疏离亲近贴近靠近'
    '拥挤空旷宽广狭窄高大矮小强壮虚弱健康生病伤口愈合结痂疤痕痛苦折腾闹钟时间表盘指针滴答响起响彻回荡飘荡弥漫'
    '压抑释怀豁达从容淡定坦然自然偶然必然突然骤然猛然悄然依然依旧照旧仍然还是依赖依靠信任怀疑猜测推测想像幻想'
    '夸张朴实华丽优雅精致粗糙细致仔细马虎随便随意随性随缘缘起缘灭聚散离合阴晴圆缺花谢花飞春去秋来物是人非时过境迁'
    '与其宁愿不如与为于与从向往飞奔驰骋奔跑漫步散步驻足停留回眸凝望遥望仰望俯瞰注视盯着瞧见窥见听见闻见触碰抚摸'
    '绘画描绘涂鸦色彩颜色鲜艳柔和素雅沉稳绚丽缤纷璀璨夺目耀眼微弱黯淡灰暗苍白惨白漆黑湛蓝蔚蓝翠绿嫩绿金黄橙红绯红'
)
_T2S_TABLE = str.maketrans(dict(zip(_T2S_TRAD, _T2S_SIMP)))
_TRAD_CHARS_SET = {t for t, s in zip(_T2S_TRAD, _T2S_SIMP) if t != s}


def _to_simplified_zh(text):
    return text.translate(_T2S_TABLE) if text else text


def _trad_penalty(text):
    if not text:
        return 0
    hits = sum(1 for ch in text[:600] if ch in _TRAD_CHARS_SET)
    return 0 if hits <= 2 else min(10, hits // 2)


def _fetch_kugou_synced_lyrics(song_name, singers, duration_sec=0):
    """Lightning-fast Kugou synced LRC search & download (great Simplified Chinese coverage!)."""
    import base64
    out = []
    if not song_name:
        return out
    try:
        kw = f'{song_name} {singers.split("/")[0].split(",")[0]}'.strip() if singers else song_name
        params = {'ver': 1, 'man': 'yes', 'client': 'pc', 'keyword': kw}
        if duration_sec and duration_sec > 20:
            params['duration'] = int(duration_sec * 1000)
        r = requests.get('http://lyrics.kugou.com/search', params=params, headers={'User-Agent': 'Mozilla/5.0'}, timeout=3.2)
        cands = (r.json().get('candidates') or [])[:3] if r.status_code == 200 else []
        for c in cands:
            cid, akey = c.get('id'), c.get('accesskey')
            if not cid or not akey:
                continue
            cand_dur = (c.get('duration') or 0) / 1000.0
            sc = _score_lyric_candidate(c.get('song', ''), c.get('singer', ''), cand_dur, song_name, singers, duration_sec)
            if sc < 10:
                continue
            dl = requests.get(
                'http://lyrics.kugou.com/download',
                params={'ver': 1, 'client': 'pc', 'id': cid, 'accesskey': akey, 'fmt': 'lrc', 'charset': 'utf8'},
                headers={'User-Agent': 'Mozilla/5.0'},
                timeout=3.0,
            )
            if dl.status_code != 200:
                continue
            b64 = (dl.json() or {}).get('content') or ''
            if not b64:
                continue
            lrc_raw = base64.b64decode(b64).decode('utf-8', errors='ignore')
            cleaned = _clean_lyric_text(lrc_raw)
            cnt, _ = _lrc_stats(cleaned)
            if cnt >= 4:
                bonus = _timeline_alignment_bonus(cleaned, duration_sec)
                out.append((sc + 14 + bonus - _trad_penalty(cleaned), _to_simplified_zh(cleaned), '酷狗同步歌词'))
                if len(out) >= 2:
                    break
    except Exception:
        pass
    return out


_LYRIC_EDITIONS = (
    r'(?<![a-z])live(?![a-z])|现场|演唱会', r'(?<![a-z])dj(?![a-z])|remix|混音',
    r'伴奏|纯音乐|instrumental|karaoke', r'翻唱|(?<![a-z])cover(?![a-z])',
    r'铃声|片段|剪辑', r'加速|sped up', r'慢速|降速|slowed', r'合唱版', r'钢琴版', r'吉他版',
)


def _lyric_versions(title):
    title = _to_simplified_zh(str(title or '')).lower()
    return tuple(i for i, pattern in enumerate(_LYRIC_EDITIONS) if re.search(pattern, title))


def _extract_lyric_queries(song_name, singers):
    """Preserve the performing artist and version when cleaning platform titles."""
    s = _strip_source_watermark(song_name or '').strip()
    a = _strip_source_watermark(singers or '').strip()
    # Extract "(原唱 xxx)" or "（原唱：xxx）" if present
    orig_m = re.search(r'[\(\（\[]\s*原唱[:：\s]*([^)\）\]]+)[\)\）\]]', s)
    extracted_artist = orig_m.group(1).strip() if orig_m else ''
    s_clean = re.sub(r'[\(\（\[【][^)\）\]】]*(?:原唱|插曲|主题曲|片尾曲)[^)\）\]】]*[\)\）\]】]', '', s, flags=re.I).strip()
    s_clean = re.sub(r'[-—–]\s*《[^》]+》.*$', '', s_clean).strip()
    # Split "Song-Artist" / "Song - Artist" (e.g. "安和桥-宋冬野" -> title="安和桥", artist="宋冬野")
    if '-' in s_clean or '—' in s_clean:
        parts = [p.strip() for p in re.split(r'\s*[-—–]\s*', s_clean, maxsplit=1) if p.strip()]
        if (len(parts) == 2 and not _lyric_versions(parts[1])
                and (not a or any(_norm_lyric_token(p) in _norm_lyric_token(a) for p in parts))):
            if not extracted_artist:
                # If singers already matches part[0], then format is "Artist - Song", else "Song - Artist"
                if a and _norm_lyric_token(parts[0]) in _norm_lyric_token(a):
                    s_clean = parts[1]
                    extracted_artist = parts[0]
                else:
                    s_clean = parts[0]
                    extracted_artist = parts[1]
            else:
                s_clean = parts[0]
    eff_title = s_clean or s
    eff_artist = a if a and a not in ('未知艺人', '本地音乐') else extracted_artist
    return eff_title, eff_artist


_LYRIC_POOL = ThreadPoolExecutor(max_workers=12, thread_name_prefix='attune-lrc')


def _resolve_best_lyric(song_name, singers, duration_sec=0, raw_lyric='', force_online=False, source_id='', identifier=''):
    clean_song, clean_artist = _extract_lyric_queries(song_name, singers)
    duration_sec = duration_sec if duration_sec and 0 < duration_sec < 86400 else 0
    # A queue item can play several cuts with the same title and similar runtime.
    identity = [clean_song.casefold(), clean_artist.casefold(), round(duration_sec), source_id, identifier]
    cache_key = 's4:' + hashlib.sha256(json.dumps(identity).encode()).hexdigest()
    if not force_online:
        with _LYRIC_CACHE_LOCK:
            cached = _LYRIC_CACHE.get(cache_key)
            if cached and cached.get('lyric'):
                return cached

    cleaned_raw = _clean_lyric_text(raw_lyric)
    raw_cnt, raw_max_t = _lrc_stats(cleaned_raw)
    candidates = []

    if raw_cnt >= 6:
        raw_bonus = _timeline_alignment_bonus(cleaned_raw, duration_sec)
        if raw_bonus > 0:
            candidates.append((135 + raw_bonus - _trad_penalty(cleaned_raw), _to_simplified_zh(cleaned_raw), '原曲时间轴'))

    def _run_race(q_title, q_artist, include_id=False, timeout_s=3.4):
        tasks = []
        if include_id:
            if source_id == 'QQMusicClient' and identifier:
                tasks.append(lambda: _fetch_qq_by_mid(identifier))
            elif source_id == 'NeteaseMusicClient' and identifier:
                tasks.append(lambda: _fetch_netease_by_id(identifier))
            elif source_id == 'KuwoMusicClient' and identifier:
                tasks.append(lambda: _fetch_kuwo_by_id(identifier))
            elif source_id == 'KugouMusicClient' and identifier:
                tasks.append(lambda: _fetch_kugou_by_hash(identifier))
        direct = tasks[0] if tasks else None
        tasks.append(lambda: _fetch_qq_synced_lyrics(q_title, q_artist, duration_sec))
        tasks.append(lambda: _fetch_netease_synced_lyrics(q_title, q_artist, duration_sec))
        tasks.append(lambda: _fetch_kugou_synced_lyrics(q_title, q_artist, duration_sec))
        if q_artist:
            tasks.append(lambda: _fetch_lrclib_synced_lyrics(q_title, q_artist, duration_sec))
        got = []
        jobs = {_LYRIC_POOL.submit(fn): fn for fn in tasks}
        pending = set(jobs)
        deadline = time.monotonic() + timeout_s
        early_hit = False
        while pending:
            rem = deadline - time.monotonic()
            if rem <= 0:
                break
            done, pending = wait(pending, timeout=rem, return_when=FIRST_COMPLETED)
            if not done:
                break
            for fut in done:
                try:
                    for sc, lrc, src_label in (fut.result() or []):
                        count, last_time = _lrc_stats(lrc)
                        if not count or (duration_sec > 25 and last_time > duration_sec + 6):
                            continue
                        # A matching platform ID outranks keyword hits, even if
                        # a different service happens to answer faster.
                        exact = jobs[fut] is direct
                        adj = (300 if exact else sc) - _trad_penalty(lrc)
                        simp = _to_simplified_zh(lrc)
                        got.append((adj, simp, src_label))
                        # A provider may give us only the first verse for a
                        # perfectly valid track ID. Wait for a full timeline.
                        if (not force_online and not early_hit and adj >= 82 and count >= 6
                                and (duration_sec <= 60 or last_time >= duration_sec * .4)):
                            early_hit = True
                except Exception:
                    continue
            if early_hit and not any(jobs[f] is direct for f in pending):
                deadline = min(deadline, time.monotonic() + 0.2)
        for fut in pending:
            fut.cancel()
        return got

    # Pass 1: Turbo concurrent race with early-exit on first high-confidence Simplified synced match
    if clean_song:
        candidates.extend(_run_race(clean_song, clean_artist, include_id=True, timeout_s=3.4))

    if candidates:
        candidates.sort(key=lambda x: -x[0])
        # Do not guess at long instrumental outros. Only displace a very
        # short timeline when an otherwise strong, full-length match exists.
        if duration_sec > 60 and _lrc_stats(candidates[0][1])[1] < duration_sec * .4:
            for i, (score, text, _) in enumerate(candidates[1:], 1):
                count, end = _lrc_stats(text)
                if score >= 110 and count >= 6 and end >= duration_sec * .65:
                    candidates.insert(0, candidates.pop(i))
                    break
        alternatives = []
        seen_sigs = set()
        for sc, lrc, src_label in candidates:
            sig = re.sub(r'\s+', '', lrc)
            if sig in seen_sigs:
                continue
            seen_sigs.add(sig)
            alternatives.append({'lyric': lrc, 'source': src_label})
            if len(alternatives) >= 5:
                break
        best = alternatives[0]
        res = {'lyric': best['lyric'], 'timed': True, 'source': best['source'], 'alternatives': alternatives}
        with _LYRIC_CACHE_LOCK:
            if len(_LYRIC_CACHE) > 360:
                _LYRIC_CACHE.pop(next(iter(_LYRIC_CACHE)))
            _LYRIC_CACHE[cache_key] = res
        threading.Thread(target=_save_disk_lyric_cache, daemon=True).start()
        return res

    res = {
        'lyric': _to_simplified_zh(cleaned_raw),
        'timed': raw_cnt >= 2,
        'source': '原曲歌词' if raw_cnt >= 2 else ('纯文本歌词' if cleaned_raw else ''),
    }
    return res


@app.route('/api/lyric/<token>')
def api_lyric(token):
    entry = REGISTRY.get(token)
    if not entry:
        return jsonify({'lyric': '', 'timed': False, 'source': '', 'expired': True})
    p = entry.get('payload') or {}
    force = request.args.get('refresh') == '1'
    try:
        req_dur = float(request.args.get('duration') or 0)
    except Exception:
        req_dur = 0.0
    dur = req_dur if req_dur > 20 else float(p.get('duration_sec') or 0)
    res = _resolve_best_lyric(
        song_name=str(p.get('song_name') or ''),
        singers=str(p.get('singers') or ''),
        duration_sec=dur,
        raw_lyric=entry.setdefault('provided_lyric', entry.get('lyric', '')) or '',
        force_online=force,
        source_id=str(p.get('source_id') or ''),
        identifier=str(p.get('identifier') or ''),
    )
    if res.get('timed') and res.get('lyric'):
        entry['lyric'] = res['lyric']
    return jsonify(res)


@app.route('/api/lyric/lookup')
def api_lyric_lookup():
    song = (request.args.get('song') or '').strip()
    artist = (request.args.get('artist') or '').strip()
    source_id = (request.args.get('source_id') or '').strip()
    identifier = (request.args.get('identifier') or '').strip()
    local_rel = (request.args.get('local_path') or '').strip()
    try:
        dur = float(request.args.get('duration') or 0)
    except Exception:
        dur = 0.0
    force = request.args.get('refresh') == '1'
    if not force and local_rel:
        try:
            root_real = os.path.realpath(get_active_download_dir())
            audio_full = os.path.realpath(os.path.join(root_real, local_rel))
            lrc_side = os.path.splitext(audio_full)[0] + '.lrc'
            if lrc_side.startswith(root_real + os.sep) and os.path.isfile(lrc_side):
                with open(lrc_side, 'r', encoding='utf-8', errors='ignore') as fp:
                    txt = fp.read().strip()
                if txt and len(txt) > 30:
                    return jsonify({'ok': True, 'lyric': txt, 'timed': '[' in txt, 'source': '本地离线歌词', 'matched_by': '本地 .lrc'})
        except Exception:
            pass
    if not song:
        return jsonify({'lyric': '', 'timed': False, 'source': ''})
    return jsonify(_resolve_best_lyric(song, artist, dur, '', force_online=force, source_id=source_id, identifier=identifier))


# ---------------------------------------------------------------------------
# downloads API
# ---------------------------------------------------------------------------
@app.route('/api/download', methods=['POST'])
def api_download():
    data = request.get_json(force=True, silent=True) or {}
    token = data.get('token')
    track_id = data.get('track_id')
    force = bool(data.get('force'))
    exact_source = bool(data.get('exact_source'))
    quality = str(data.get('quality') or 'high').lower()
    req_track = data.get('track') if isinstance(data.get('track'), dict) else None

    # Pre-check deduplication BEFORE expensive resolution so duplicates are skipped in <5ms!
    cand = req_track or (REGISTRY.get(token)['payload'] if (token and REGISTRY.get(token)) else None) or (_find_any_record(track_id) if track_id else None)
    dl_key = _dl_dedup_key(cand.get('song_name', ''), cand.get('singers', '')) if cand else ''
    if dl_key:
        with DL_LOCK:
            if dl_key in _ACTIVE_DL_KEYS:
                return jsonify({'skipped': True, 'already_exists': False, 'message': '该歌曲正在下载中，请稍候'})
    if not force and cand:
        existing = _find_existing_download(cand.get('song_name', ''), cand.get('singers', ''))
        if existing:
            return jsonify({
                'skipped': True,
                'already_exists': True,
                'dl_key': existing.get('dl_key', ''),
                'existing_path': existing.get('local_path', ''),
                'name': f"{existing.get('song_name', '')} - {existing.get('singers', '')}",
            })

    entry = REGISTRY.get(token) if token else None
    if not exact_source and (not entry or entry['payload'].get('quality_tier') != quality):
        record = (entry.get('payload') if entry else None) or (_find_any_record(track_id) if track_id else None) or req_track
        if record:
            resolved, _ = smart_resolve_track(record, quality=quality)
            if resolved:
                token = resolved
                entry = REGISTRY.get(token)
    if not entry:
        return jsonify({'error': '曲目已过期或无法解析，请重试'}), 404
    p = entry.get('payload') or {}
    if force and not exact_source and p.get('quality_tier') != quality:
        return jsonify({'error': '未找到所选档位，已保留本地文件'}), 409
    dl_key = dl_key or _dl_dedup_key(p.get('song_name', ''), p.get('singers', ''))
    if not force:
        existing = _find_existing_download(p.get('song_name', ''), p.get('singers', ''))
        if existing:
            return jsonify({
                'skipped': True,
                'already_exists': True,
                'dl_key': existing.get('dl_key', ''),
                'existing_path': existing.get('local_path', ''),
                'name': f"{existing.get('song_name', '')} - {existing.get('singers', '')}",
            })
    if dl_key:
        with DL_LOCK:
            _ACTIVE_DL_KEYS.add(dl_key)
    download_id = uuid.uuid4().hex[:16]
    _set_dl(download_id, status='starting', downloaded=0, total=0,
            name=_strip_source_watermark(p.get('song_name', '')))
    threading.Thread(
        target=run_download,
        args=(download_id, token, quality, exact_source, force),
        daemon=True,
    ).start()
    if entry.get('protocol') == 'HLS':
        p = {'quality_tier': 'high', 'quality_label': 'MP3 转码 320 kbps', 'source': p.get('source')}
    return jsonify({'download_id': download_id, 'quality': p.get('quality_tier', 'unknown'),
                    'requested_quality': quality, 'quality_label': p.get('quality_label', '待确认'),
                    'source': p.get('source_label') or p.get('source') or ''})


@app.route('/api/download/<download_id>/progress')
def api_download_progress(download_id):
    @stream_with_context
    def generate():
        yield 'retry: 10000\n\n'
        while True:
            rec = _get_dl(download_id)
            if not rec:
                yield 'event: error\ndata: {"message":"unknown download"}\n\n'
                return
            yield f'event: progress\ndata: {json.dumps(rec, ensure_ascii=False)}\n\n'
            if rec.get('status') in ('done', 'error'):
                return
            time.sleep(0.3)

    return Response(generate(), mimetype='text/event-stream',
                    headers={'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no'})


@app.route('/api/file/<download_id>')
def api_file(download_id):
    rec = _get_dl(download_id)
    if not rec or rec.get('status') != 'done' or not rec.get('path'):
        return 'not ready', 404
    path = rec['path']
    return send_from_directory(os.path.dirname(path), os.path.basename(path), as_attachment=True)


def _prewarm_fast_sources():
    # The six radio images ship in the application. Fetching public playlists
    # for them at every launch competes with loading the actual chart.
    CHARTS.get_charts(force_refresh=False, wait_timeout=0)
    for src in ('QQMusicClient', 'NeteaseMusicClient', 'KuwoMusicClient'):
        try:
            MANAGER.client(src)
        except Exception:
            pass


def _start_lan_udp_beacon(http_port: int):
    """Zero-config UDP LAN discovery responder (port 50505) so Android/iOS phones find this Mac/PC in <50ms across any Wi-Fi subnet."""
    def _worker():
        sock = None
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
            except Exception:
                pass
            sock.bind(('0.0.0.0', 50505))
            host_label = socket.gethostname().split('.')[0] or 'Attune-Desktop'
            while True:
                try:
                    data, addr = sock.recvfrom(1024)
                    msg = data.decode('utf-8', errors='ignore').strip()
                    if not msg.startswith('ATTUNE_DISCOVER'):
                        continue
                    local_ip = ''
                    try:
                        probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
                        probe.connect((addr[0], 9))
                        local_ip = probe.getsockname()[0]
                        probe.close()
                    except Exception:
                        pass
                    if not local_ip or local_ip.startswith('127.'):
                        try:
                            local_ip = detect_lan_ip()
                        except Exception:
                            pass
                    payload = json.dumps({
                        'app': 'Attune',
                        'version': __version__,
                        'hostname': host_label,
                        'ip': local_ip,
                        'port': http_port,
                        'lan_url': f'http://{local_ip}:{http_port}' if local_ip else '',
                    }, ensure_ascii=False).encode('utf-8')
                    sock.sendto(payload, addr)
                except Exception:
                    time.sleep(0.2)
        except Exception:
            pass
        finally:
            if sock:
                try:
                    sock.close()
                except Exception:
                    pass

    threading.Thread(target=_worker, daemon=True).start()


def run_server(host=None, port=None):
    threading.Thread(target=_prewarm_fast_sources, daemon=True).start()
    h = host or os.environ.get('HOST', '127.0.0.1')
    p = int(port or os.environ.get('PORT', 5050))
    if h != '127.0.0.1':
        _start_lan_udp_beacon(p)
    print(f'\n  ✦  {APP_NAME} ({APP_ZH_NAME}) v{__version__} running at  http://{h}:{p}  ({len(SUPPORTED_SOURCES)} sources loaded)\n')
    app.run(host=h, port=p, threaded=True, debug=False)


if __name__ == '__main__':
    run_server()
