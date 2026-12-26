'use strict';

/* ==========================================================================
   Attune · 知音 Mobile Controller v4.0.0
   - 3-Entry Architecture: 发现 · [Immersive Vertical-Swipe Player] · 我的
   - Full-Screen Progressive Karaoke Lyrics & Full-Screen Hot Comments
   - Dual-Scope Search (Songs + Playlist Plaza) + Outside Camera QR Scanner
   - Native UDP + 48-Thread Real-Subnet LAN Discovery + Secondary Sync Page
   ========================================================================== */

try {
  if (!localStorage.getItem('attune_mob_ls_v30')) {
    const oldKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('lyra_mob_')) oldKeys.push(k);
    }
    oldKeys.forEach(k => {
      const nk = 'attune_mob_' + k.slice(9);
      if (localStorage.getItem(nk) === null) localStorage.setItem(nk, localStorage.getItem(k));
    });
    localStorage.setItem('attune_mob_ls_v30', '1');
  }
} catch {}

let APP_VERSION = '4.0.0';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s || '')
  .replace(/\\u0026/gi, '&').replace(/\\u0027/gi, "'").replace(/&amp;/gi, '&')
  .replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const E = window.AttuneEngine || window.LyraEngine;
const Native = (window.Capacitor && window.Capacitor.Plugins && (window.Capacitor.Plugins.AttuneNative || window.Capacitor.Plugins.LyraNative)) || null;
const audioDirect = $('#audioDirect');
const activeAudio = audioDirect;
const launch = AttuneLaunch(activeAudio, () => currentStream && !mediaOperation?.commit ? curTrack() : null,
  Boolean(Native || window.Capacitor?.isNativePlatform?.()));

const ICON_PLAY_RING  = `<svg viewBox="0 0 24 24" width="22" height="22"><polygon points="8.2,5 19.8,12 8.2,19" fill="currentColor"/></svg>`;
const ICON_PAUSE_RING = `<svg viewBox="0 0 24 24" width="22" height="22"><rect x="6.5" y="5" width="3.8" height="14" rx="1.3" fill="currentColor"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.3" fill="currentColor"/></svg>`;
const ICON_PLAY_MINI  = `<svg viewBox="0 0 24 24" width="17" height="17"><polygon points="8,5 19.5,12 8,19" fill="currentColor"/></svg>`;
const ICON_PAUSE_MINI = `<svg viewBox="0 0 24 24" width="17" height="17"><rect x="6.5" y="5" width="3.8" height="14" rx="1.3" fill="currentColor"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.3" fill="currentColor"/></svg>`;
const ICON_HEART      = `<svg class="sf" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`;
const ICON_DL         = `<svg class="sf" viewBox="0 0 24 24"><path d="M12 4v11m0 0l-4.2-4.2M12 15l4.2-4.2M5 19h14"/></svg>`;
const ICON_DL_DONE    = `<svg class="sf" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>`;
const ICON_PLUS       = `<svg class="sf" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>`;
const ICON_NOTE       = `<svg class="sf" viewBox="0 0 24 24"><path d="M9 18V6l12-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
const ICON_LOCK       = `<svg class="sf" viewBox="0 0 24 24" style="width:16px;height:16px"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>`;
const ICON_UNLOCK     = `<svg class="sf" viewBox="0 0 24 24" style="width:16px;height:16px"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 017.4-2"/></svg>`;

function loadJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}
function saveJSON(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

// ---------------- Persistent Local Store & Listening Time Analytics ----------------
let store = loadJSON('attune_mob_store_v1', {
  playlists: [{ id: 'favorites', name: '我喜欢的音乐', system: true, tracks: [] }],
  history: [],
  downloads: [],
  searchHist: [],
  listenSeconds: 0,
  hourStats: {},
  artistStats: {},
});
if (!Array.isArray(store.playlists) || !store.playlists.some(p => p.id === 'favorites')) {
  store.playlists = [{ id: 'favorites', name: '我喜欢的音乐', system: true, tracks: [] }, ...(store.playlists || [])];
}
if (!Array.isArray(store.downloads)) store.downloads = [];
if (!Array.isArray(store.history)) store.history = [];
if (!Array.isArray(store.searchHist)) store.searchHist = [];
if (typeof store.listenSeconds !== 'number' || store.listenSeconds <= 0) {
  store.listenSeconds = Math.max(0, (store.history.length || 0) * 195);
}
if (!store.hourStats || typeof store.hourStats !== 'object') store.hourStats = {};
if (!store.artistStats || typeof store.artistStats !== 'object') store.artistStats = {};

function saveStore() { saveJSON('attune_mob_store_v1', store); }
function favPlaylist() { return store.playlists.find(p => p.id === 'favorites'); }
function trackKey(t) { return t ? `${t.song_name || ''}::${t.singers || ''}` : ''; }
function isFav(t) { return Boolean(t && favPlaylist().tracks.some(x => trackKey(x) === trackKey(t))); }
function isDownloaded(t) { return Boolean(t && store.downloads.some(x => trackKey(x) === trackKey(t))); }

// ---------------- Unified Version Label Sync (Eliminates Version Mismatch!) ----------------
async function syncVersionBadges() {
  if (Native && typeof Native.getAppInfo === 'function') {
    try {
      const info = await Native.getAppInfo();
      if (info && info.versionName && /^\d+\.\d+/.test(info.versionName)) {
        APP_VERSION = info.versionName;
      }
      if (info && info.localIp && $('#mobLocalIpBadge')) {
        $('#mobLocalIpBadge').textContent = `手机 IP：${info.localIp}`;
      }
    } catch {}
  }
  $$('[data-ver-text]').forEach(el => { el.textContent = `v${APP_VERSION}`; });
}

// ---------------- Toast ----------------
let toastTid = null;
function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTid);
  toastTid = setTimeout(() => el.classList.remove('show'), 2300);
}

// ---------------- App State ----------------
let activeTab = 'player'; // Default open straight into Qishui Full-Screen Player!
let discoverSection = 'rec';
let lastSongChart = 'hot';
let returnSection = 'rec';
let searchScope = 'songs';   // 'songs' | 'playlists'
let searchMode = 'all';
let searchRaw = [];
let playlistQuery = '';
let songRequest = 0;
let showPreviews = false;
let searchOrigin = '';

let mobPlayQual = localStorage.getItem('attune_mob_play_qual') || 'high';
if (!['standard', 'high', 'lossless', 'hires'].includes(mobPlayQual)) mobPlayQual = 'high';
let mobPlazaPlatform = 'all';
let mobPlazaCat = '全部精选';
let activeChart = 'taste';
let chartCache = {};
// Small metadata snapshots only. Do not persist stream URLs, local paths,
// cookies, search text or temporary access tokens in the discovery cache.
const discoveryCache = (() => {
  const key='attune_mob_discovery_v1';
  const saved=loadJSON(key, []);
  const items=new Map();
  const week=7*86400000;
  for (const item of Array.isArray(saved) ? saved : []) {
    if (item?.age > Date.now()-week && item.age <= Date.now() && Array.isArray(item.list) && item.list.length)
      items.set(item.name,item);
  }
  const fields = ('id song_name singers album duration duration_sec cover_url source sourceLabel rank is_preview ' +
    'neteaseId qqMid qqSongId kugouHash kugou320Hash kugouSqHash rid miguContentId miguCopyrightId').split(' ');
  return {
    read(name) {
      const hit = items.get(name);
      return hit && Date.now()-hit.age < week ? hit.list : null;
    },
    save(name,list) {
      if (!list.length) return;
      const whitelist = name === 'plaza' ? ['platform','rawId','id','title','sub','cover'] : fields;
      const compact = list.slice(0,100).map(row => {
        const item = {};
        for (const k of whitelist) {
          const v = row[k];
          if (typeof v === 'string' && v.length <= 768 || typeof v === 'boolean' || Number.isFinite(v))
            item[k] = v;
        }
        return item;
      });
      items.delete(name);
      items.set(name,{name,age:Date.now(),list:compact});
      while (items.size > 4) items.delete(items.keys().next().value);
      saveJSON(key,[...items.values()]);
    }
  };
})();
const staleCharts = new Set();

let activeLibTab = 'playlists'; // Default '我的' opens My Playlists directory!
let openedCustomPlId = '';
let pendingAddTrack = null;
let activePlazaData = null;

let queue = [];
let qIdx = -1;
let playReq = 0;
let shuffleOn = false;
let repeatMode = 'all';
let lrcLines = [];
let lrcActive = -1;
let lrcOffset = 0;
let lrcSize = Number(localStorage.getItem('attune_mob_lrc_size') || 22);
let lastCmtKey = '';
let lastPlayingState = null;
let mobTrackStartedAt = 0;
let sleepTimerId = null;
let sleepMinutes = 0;

PhoneTheme.bind(light => {
  if (Native?.setSystemBars) Native.setSystemBars({light}).catch(() => {});
});

// App artwork and the Android launcher share one packaged icon catalogue.
let mobIconSrc = './icon.png';
// Keep signed artwork untouched. Size-only URLs from playlists and old
// discovery snapshots are safe to resize just like unsized album artwork.
function coverVariant(raw, side) {
  const src=String(raw || '').trim().replace(/^\/\//,'https://').replace(/\{size\}/g, String(side));
  if (!/^https?:/i.test(src)) return src;
  try {
    const u=new URL(src);
    if (u.username || u.password) return '';
    if (/^p\d+\.music\.126\.net$/.test(u.hostname) && (!u.search || /^\?param=\d+y\d+$/.test(u.search))) {
      u.protocol='https:';
      u.search='?param='+side+'y'+side;
    } else if (['y.qq.com','y.gtimg.cn'].includes(u.hostname) && !u.search && /^\/music\/photo_new\/T002R\d+x\d+M000\w+\.jpg$/.test(u.pathname)) {
      u.protocol='https:';
      u.hostname='y.gtimg.cn';
      if (side<=200) u.pathname=u.pathname.replace(/T002R\d+x\d+/, 'T002R150x150');
    } else return src.replace(/^http:/i,'https:');
    return u.href;
  } catch { return ''; }
}

function coverMirror(src) {
  try {
    const u=new URL(src);
    if (/^p\d+\.music\.126\.net$/.test(u.hostname) && /^\?param=\d+y\d+$/.test(u.search)) {
      u.hostname=u.hostname==='p2.music.126.net' ? 'p1.music.126.net' : 'p2.music.126.net';
    } else if (u.hostname==='y.gtimg.cn' && !u.search && u.pathname.startsWith('/music/photo_new/')) {
      u.hostname='y.qq.com';
    } else return '';
    return u.href;
  } catch { return ''; }
}

// WebView image requests can fail independently of Capacitor's catalogue
// calls. Keep the bridge as a bounded, image-only fallback for known CDNs.
const nativeCover = (() => {
  const pending=new Map(), cache=new Map(), jobs=[];
  let running=0, bytes=0;
  function run() {
    if (running>=3 || !jobs.length) return;
    running++;
    const job=jobs.shift();
    job().finally(()=>{ running--; run(); });
  }
  async function load(url, http) {
    const u=new URL(url);
    if (u.protocol!=='https:' || u.port || u.username || u.password) return '';
    const referer = /^p\d+\.music\.126\.net$/.test(u.hostname) ? 'https://music.163.com/' :
      /^(y\.gtimg\.cn|y\.qq\.com|[py]\.qpic\.cn|qpic\.y\.qq\.com)$/.test(u.hostname) ? 'https://y.qq.com/' :
      /^img\d*\.kuwo\.cn$/.test(u.hostname) ? 'https://www.kuwo.cn/' :
      /^img(?:\d*|e|essl)\.kugou\.com$/.test(u.hostname) ? 'https://www.kugou.com/' : '';
    if (!referer) return '';
    const res=await http.request({url,method:'GET',headers:{Referer:referer,Accept:'image/*'},
      responseType:'arraybuffer',connectTimeout:2200,readTimeout:3000,disableRedirects:true});
    const data=res.data;
    if (res.status!==200 || typeof data!=='string' || data.length>512*1024) return '';
    const mime=data.startsWith('/9j/') ? 'jpeg' : data.startsWith('iVBORw0KGgo') ? 'png' :
      data.startsWith('UklGR') && data.slice(11,16)==='XRUJQ' ? 'webp' : '';
    if (!mime) return '';
    const result='data:image/'+mime+';base64,'+data;
    cache.set(url,result);
    bytes+=result.length;
    while (cache.size>60 || bytes>4*1024*1024) {
      const key=cache.keys().next().value;
      bytes-=cache.get(key).length;
      cache.delete(key);
    }
    return result;
  }
  return url=>{
    const http=window.Capacitor?.Plugins?.CapacitorHttp;
    if (!http?.request || !/^https:\/\//.test(url)) return '';
    if (cache.has(url)) return cache.get(url);
    if (pending.has(url)) return pending.get(url);
    if (pending.size>=24) return '';
    const task=new Promise(resolve=>jobs.push(async ()=>{
      try { resolve(await load(url,http)); } catch { resolve(''); }
      finally { pending.delete(url); }
    }));
    pending.set(url,task);
    run();
    return task;
  };
})();

// A stalled WebView socket may not fire an error for many seconds. Probe
// visible, undecoded thumbnails once per render, leaving lazy rows alone.
let coverCheck;
function checkVisibleArtwork() {
  if (coverCheck || !window.Capacitor?.Plugins?.CapacitorHttp?.request) return;
  coverCheck=setTimeout(()=>{
    coverCheck=null;
    if (document.hidden || navigator.onLine===false) return;
    for (const img of $$('img[data-cover]:not([data-app-icon])')) {
      if (img.complete) continue;
      const box=img.getBoundingClientRect();
      if (!box.width || box.bottom<0 || box.top>innerHeight) continue;
      const src=img.dataset.cover;
      Promise.resolve(nativeCover(src)).then(recovered=>{
        if (recovered && img.isConnected && !img.complete && img.dataset.cover===src) img.src=recovered;
      });
    }
  },1800);
}
async function fallbackToMobIcon(img) {
  const src=img.dataset.cover;
  if (!src || !img.isConnected) return;
  const current=img.getAttribute('src');
  const mirror=coverMirror(src);
  if (current===src && mirror) { img.src=mirror; return; }
  if (!current.startsWith('data:')) {
    const recovered=await nativeCover(src);
    if (!img.isConnected || img.dataset.cover!==src || img.getAttribute('src')!==current) return;
    if (recovered) { img.src=recovered; return; }
  }
  img.onerror=null;
  img.dataset.appIcon='';
  img.src=mobIconSrc;
  if (!img.dataset.retried && navigator.onLine!==false) {
    img.dataset.retried='1';
    setTimeout(()=>{
      if (img.isConnected && img.dataset.cover===src && img.hasAttribute('data-app-icon') &&
          !document.hidden && navigator.onLine!==false) setMobArtwork(img,src);
    },2400);
  }
}
function setMobArtwork(img,url) {
  const src=coverVariant(url,img.loading==='lazy'?180:640);
  if (img.dataset.cover!==src) delete img.dataset.retried;
  img.dataset.cover=src;
  img.referrerPolicy='no-referrer';
  img.onerror=src ? ()=>fallbackToMobIcon(img) : null;
  img.toggleAttribute('data-app-icon',!src);
  img.src=src || mobIconSrc;
  if (src) checkVisibleArtwork();
}
function mobCoverImage(url, lazy = false) {
  const src=coverVariant(url,lazy?180:640);
  if (src) checkVisibleArtwork();
  const fallback=src ? `data-cover="${esc(src)}" onerror="fallbackToMobIcon(this)"` : 'data-app-icon';
  return `<img src="${esc(src || mobIconSrc)}" alt="" referrerpolicy="no-referrer" decoding="async" ${fallback}${lazy?' loading="lazy" fetchpriority="low"':''}>`;
}

// Missing artwork is repaired in coalesced metadata batches. Ignore rows
// removed by a later navigation and never block list painting on the request.
const missingCovers=new Map(), coverTracks=new WeakMap();
let fetchingCovers=false;
function requestMissingCover(img,track) {
  const id=String(track?.neteaseId || '');
  if (!img || track.cover_url || !/^\d{1,15}$/.test(id)) return;
  coverTracks.set(img,track);
  if (!missingCovers.has(id)) missingCovers.set(id,new Set());
  missingCovers.get(id).add(img);
  if (!fetchingCovers) {
    fetchingCovers=true;
    setTimeout(fillMissingCovers,45);
  }
}
async function fillMissingCovers() {
  const ids=[];
  for (const [id,images] of missingCovers) {
    if ([...images].some(img=>img.isConnected)) ids.push(id);
    else missingCovers.delete(id);
    if (ids.length===24) break;
  }
  const found=ids.length && navigator.onLine!==false ? await E.neteaseCoverBatch(ids).catch(()=>null) : null;
  for (const id of ids) {
    const url=found?.get(id);
    for (const img of missingCovers.get(id)) {
      const track=coverTracks.get(img);
      if (img.isConnected && url && String(track?.neteaseId)===id) {
        track.cover_url=url;
        setMobArtwork(img,url);
        coverTracks.delete(img);
      }
    }
    missingCovers.delete(id);
  }
  if (missingCovers.size) setTimeout(fillMissingCovers,100);
  else fetchingCovers=false;
}
function retryMobileCovers() {
  if (document.hidden || navigator.onLine===false) return;
  checkVisibleArtwork();
  for (const img of $$('img[data-app-icon]')) {
    if (img.dataset.cover) setMobArtwork(img,img.dataset.cover);
    else if (coverTracks.has(img)) requestMissingCover(img,coverTracks.get(img));
  }
}
window.addEventListener('online',retryMobileCovers);
document.addEventListener('visibilitychange',retryMobileCovers);

function setupMobIcons() {
  const icons = window.ATTUNE_ICONS;
  if (!icons || !icons.length) return;
  const key = 'attune_mob_app_icon';
  const colors = icons.filter(icon => icon.tier !== 'archive');
  const archive = icons.filter(icon => icon.tier === 'archive');
  const groups = [...new Set(colors.map(icon => icon.group))];
  const option = icon => `
    <label>
      <input type="radio" name="mobIcon" value="${esc(icon.id)}">
      <img src="./icons/${esc(icon.id)}.png" loading="lazy" alt="">
      <span>${esc(icon.name)}</span>
    </label>`;
  $('#mobIconTitle').textContent = `江上明月 · ${colors.length} 款`;
  $('#mobIconColors').innerHTML = groups.map(group => `
    <fieldset>
      <legend>${esc(group)}</legend>
      <div class="mob-icon-row">${colors.filter(icon => icon.group === group).map(option).join('')}</div>
    </fieldset>`).join('');
  $('#mobIconArchive .mob-icon-row').innerHTML = archive.map(option).join('');
  $('#mobIconArchive').hidden = !archive.length;
  for (const panel of [$('#mobIconCard'), $('#mobIconArchive')]) {
    panel.ontoggle = () => {
      if (panel.open) panel.scrollIntoView({ block: 'nearest' });
    };
  }

  const status = $('#mobIconStatus'), retry = $('#mobIconRetry');
  const hasLauncher = typeof Native?.setLauncherIcon === 'function' && window.Capacitor?.getPlatform?.() !== 'ios';
  const launcherLabel = '同步到手机桌面';
  if (hasLauncher) status.textContent = launcherLabel;
  // Coalesce taps while Android is processing an update. The last choice must
  // survive a task restart even if a particular launcher refreshes slowly.
  let queuedIcon, syncing = false;
  async function updateLauncher(id) {
    if (!hasLauncher) return;
    queuedIcon = id;
    if (syncing) return;
    syncing = true;
    retry.hidden = true;
    status.textContent = '正在同步桌面图标…';
    while (queuedIcon) {
      const next = queuedIcon;
      queuedIcon = null;
      try {
        const result = await Native.setLauncherIcon({id:next});
        if (!queuedIcon) status.textContent = result?.changed ? '桌面图标已切换，可能稍后显示' : launcherLabel;
      } catch {
        if (!queuedIcon) {
          status.textContent = '应用内已更新，桌面同步失败';
          retry.hidden = false;
        }
      }
    }
    syncing = false;
  }
  function applyIcon(id, persist = false) {
    const icon = icons.find(item => item.id === id) || icons[0];
    mobIconSrc = `./icons/${icon.id}.png`;
    $$('img[data-app-icon]').forEach(img => { img.src = mobIconSrc; });
    $('link[rel="icon"]').href = mobIconSrc;
    $('link[rel="apple-touch-icon"]').href = mobIconSrc;
    $('#mobIconDesc').textContent = `${icon.name} · ${icon.desc}`;
    $('#mobIconArchiveStatus').textContent = icon.tier === 'archive' ? `已选 · ${icon.name}` : `${archive.length} 款`;
    $$('#mobIconGrid input').forEach(input => { input.checked = input.value === icon.id; });
    if (persist || (id && id !== icon.id)) localStorage.setItem(key, icon.id);
    // Apply preferences saved by older versions which had no launcher API.
    if (id) updateLauncher(icon.id);
  }
  retry.onclick = () => updateLauncher($('#mobIconGrid input:checked').value);
  $('#mobIconGrid').onchange = e => applyIcon(e.target.value, true);
  applyIcon(localStorage.getItem(key));
  $('#mobIconCard').hidden = false;
}
setupMobIcons();

// ---------------- Optional Car Driving Cockpit ----------------
let carCockpitOpen = false;
let carDeckTab = 'drive';
let carClockTimer = null;
let carDriveCache = [];

function setCarMode(open) {
  carCockpitOpen = Boolean(open);
  const cockpit = $('#carCockpit');
  if (!cockpit) return;
  cockpit.hidden = !carCockpitOpen;
  cockpit.setAttribute('aria-hidden', carCockpitOpen ? 'false' : 'true');
  if (carCockpitOpen) {
    closeSettingsOverlay();
    const updClock = () => {
      const d = new Date();
      if ($('#carClock')) $('#carClock').textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    updClock();
    if (!carClockTimer) carClockTimer = setInterval(updClock, 15000);
    syncCarDeck(carDeckTab);
    if (curTrack()) syncCarNowPlaying(curTrack());
  } else if (carClockTimer) {
    clearInterval(carClockTimer);
    carClockTimer = null;
  }
}
if ($('#mobCarModeBtn')) $('#mobCarModeBtn').onclick = () => setCarMode(true);
if ($('#carExitBtn')) $('#carExitBtn').onclick = () => setCarMode(false);

// ---------------- Horizontal Mobile Floating Desktop Lyrics ----------------
const overlayRanges = {
  Size:'fontSize', Gap:'lineSpacing', PrevScale:'prevScale', SubScale:'subScale',
  PrevOpacity:'prevOpacity', NextOpacity:'nextOpacity',
};
const savedLrc = loadJSON('attune_mob_desklrc_v1', {}) || {};
const hasNativeLyrics = typeof Native?.setDesktopLyrics === 'function';
const deskLrc = {
  enabled:false, doubleLine:true, locked:false, fontSize:19, lineSpacing:2, color:'#66D9E8',
  prevScale:savedLrc.subScale ?? 75, subScale:82, prevOpacity:72, nextOpacity:88, align:'center',
  ...savedLrc,
};
// The in-app preview uses the same 1.3em line boxes as the WebView fallback.
// Limit negative margins to the leading shared by each pair of lines.
function styleOverlayRows(box, prev, main, next) {
  box.style.textAlign = deskLrc.align;
  main.style.color = deskLrc.color;
  main.style.fontSize = deskLrc.fontSize + 'px';
  for (const row of [prev,next]) {
    const before = row===prev;
    const size = Math.max(10, Math.round(deskLrc.fontSize * (before ? deskLrc.prevScale : deskLrc.subScale) / 100));
    const gap = Math.max(deskLrc.lineSpacing, 1-Math.floor(.15*(size+deskLrc.fontSize)));
    row.style.fontSize = size+'px';
    row.style.opacity = (before ? deskLrc.prevOpacity : deskLrc.nextOpacity) / 100;
    row.style[before ? 'marginBottom' : 'marginTop'] = gap+'px';
  }
}
let deskLine1 = 'Attune · 知音';
let deskLine2 = '';

function saveDeskLrc() { saveJSON('attune_mob_desklrc_v1', deskLrc); }
function renderDeskLrcControls() {
  pushDeskLrcState.lastStyle = JSON.stringify(deskLrc);
  if ($('#mobDeskLrcToggle')) $('#mobDeskLrcToggle').textContent = deskLrc.enabled ? '关闭' : '开启';
  if ($('#mobDeskLrcState')) {
    $('#mobDeskLrcState').textContent = deskLrc.enabled
      ? (hasNativeLyrics ? '切出应用仍可看歌词' : '应用内显示，拖动可调整高度')
      : hasNativeLyrics ? '首次开启需允许悬浮窗权限' : '在应用内显示歌词';
  }
  if ($('#flDeskLrcBtn')) {
    $('#flDeskLrcBtn').classList.toggle('on', deskLrc.enabled);
    $('#flDeskLrcBtn').textContent = deskLrc.enabled ? '桌面歌词 · 开' : '桌面歌词';
  }
  if ($('#pmoreDeskLrcBtn')) $('#pmoreDeskLrcBtn').textContent = deskLrc.enabled ? '桌面歌词 · 开' : '桌面歌词 · 关';
  if ($('#npDeskLrcLockBtn')) {
    $('#npDeskLrcLockBtn').hidden = !deskLrc.enabled;
    $('#npDeskLrcLockBtn').setAttribute('aria-label', deskLrc.locked ? '解锁桌面歌词' : '锁定桌面歌词');
    $('#npDeskLrcLockBtn').innerHTML = deskLrc.locked ? ICON_LOCK : ICON_UNLOCK;
  }
  const rows = deskLrc.tripleLine ? 'triple' : deskLrc.doubleLine ? 'double' : 'single';
  $$('#mobDeskLrcMode button').forEach(b => {
    b.classList.toggle('active', b.dataset.mlrcMode === rows);
    b.setAttribute('aria-pressed', String(b.dataset.mlrcMode === rows));
  });
  const lock = $('#mobDeskLrcLock');
  if (lock.dataset.locked !== String(deskLrc.locked)) {
    lock.dataset.locked = String(deskLrc.locked);
    lock.setAttribute('aria-pressed',String(deskLrc.locked));
    lock.innerHTML = `${deskLrc.locked ? ICON_LOCK : ICON_UNLOCK}<span id="mobDeskLrcLockLbl">${deskLrc.locked ? '已锁定' : '未锁定'}</span>`;
  }
  $$('#mobDeskAlign button').forEach(b => {
    b.classList.toggle('active',b.dataset.align===deskLrc.align);
    b.setAttribute('aria-pressed',String(b.dataset.align===deskLrc.align));
  });
  for (const [key,prop] of Object.entries(overlayRanges)) {
    const input = $('#mobDeskLrc'+key);
    input.value = deskLrc[prop];
    const label = input.parentElement;
    label.hidden = label.dataset.neighbour==='prev' ? !deskLrc.tripleLine :
      label.dataset.neighbour==='next' && !deskLrc.doubleLine;
    label.querySelector('span').textContent = input.value;
  }
  $('#samplePrev').hidden = !deskLrc.tripleLine;
  $('#sampleNext').hidden = !deskLrc.doubleLine;
  styleOverlayRows($('#mobDeskSample'),$('#samplePrev'),$('#sampleMain'),$('#sampleNext'));
  $$('#mobDeskLrcColors .sw-dot').forEach(d => d.classList.toggle('active', d.dataset.col === deskLrc.color));
}

async function pushDeskLrcState() {
  const prefs = JSON.stringify(deskLrc);
  if (pushDeskLrcState.lastStyle !== prefs) {
    renderDeskLrcControls();
  }
  const l1 = deskLine1 || (curTrack() ? curTrack().song_name : 'Attune · 知音');
  const previous = lrcActive > 0 ? lrcLines[lrcActive-1]?.text || '' : '';
  const l2 = deskLrc.tripleLine ? lrcLines[lrcActive + 1]?.text || '' : deskLine2 || curTrack()?.singers || '';
  if (hasNativeLyrics) {
    $('#inAppDeskLrc').hidden = true;
    try {
      const res = await Native.setDesktopLyrics({
        visible: deskLrc.enabled, line1: l1, line2: l2, previous, lineIndex:lrcActive,
        doubleLine: deskLrc.doubleLine, tripleLine: !!deskLrc.tripleLine,
        fontSize: deskLrc.fontSize, subScale: deskLrc.subScale / 100, lineSpacing: deskLrc.lineSpacing,
        color: deskLrc.color, locked: deskLrc.locked, align:deskLrc.align,
        prevScale:deskLrc.prevScale / 100, prevOpacity:deskLrc.prevOpacity / 100,
        nextOpacity:deskLrc.nextOpacity / 100,
        offsetSeconds: lrcOffset, recordingKey: lyricRecording, revision: deskLrc.revision || 0,
      });
      if (deskLrc.enabled && res && res.needPermission) {
        deskLrc.enabled = false; saveDeskLrc(); renderDeskLrcControls();
        toast('请在系统设置中允许 Attune「显示在其他应用上层」');
        return false;
      }
      if (res && Number(res.revision) > (deskLrc.revision || 0)) {
        applyFloatingLyricsChange(res);
      } else if (deskLrc.enabled && res?.ok === false && !(res.revision < (deskLrc.revision || 0))) {
        throw new Error('overlay unavailable');
      }
    } catch {
      if (deskLrc.enabled) {
        deskLrc.enabled = false; saveDeskLrc(); renderDeskLrcControls();
        toast('悬浮歌词未打开，请检查系统悬浮窗权限');
      }
      return false;
    }
    return true;
  }
  const box = $('#inAppDeskLrc');
  box.hidden = !deskLrc.enabled;
  box.classList.toggle('locked', deskLrc.locked);
  if (deskLrc.enabled) {
    const transition = deskLrc.tripleLine && previous && $('#idl1').textContent === previous &&
      box.dataset.line === String(lrcActive - 1) && box.dataset.song === lyricRecording;
    box.dataset.line = String(lrcActive);
    box.dataset.song = lyricRecording;
    $('#idl0').hidden = !deskLrc.tripleLine;
    $('#idl0').textContent = previous;
    $('#idl1').textContent = l1;
    $('#idl2').hidden = !deskLrc.tripleLine && (!deskLrc.doubleLine || !l2);
    $('#idl2').textContent = l2;
    styleOverlayRows(box,$('#idl0'),$('#idl1'),$('#idl2'));
    if (transition && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      for (const id of ['#idl0','#idl1','#idl2']) $(id).animate?.(
        [{transform:'translateY(55%)',opacity:.38},{transform:'translateY(0)'}],
        {duration:245,easing:'cubic-bezier(.2,.8,.25,1)'});
    }
  }
}

// The web overlay is confined to this app. Save its position as a fraction
// so that rotating the phone or changing line count keeps it on screen.
if (!hasNativeLyrics) {
  const box = $('#inAppDeskLrc');
  $('#mobDeskLrcLockDesc').textContent = '锁定后可点透歌词';
  const place = fraction => {
    const y = Math.max(0, Math.min(1, fraction))*100;
    box.style.top = y+'%';
    box.style.transform = 'translateY(-'+y+'%)';
  };
  if (Number.isFinite(deskLrc.fraction)) place(deskLrc.fraction);
  let drag;
  box.addEventListener('pointerdown', e => {
    if (deskLrc.locked || !e.isPrimary || e.button !== 0) return;
    const rect = box.getBoundingClientRect();
    drag = {id:e.pointerId, y:e.clientY, top:rect.top, travel:Math.max(1,innerHeight-rect.height)};
    box.setPointerCapture(e.pointerId);
  });
  box.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    const dy = e.clientY-drag.y;
    if (!drag.moving && Math.abs(dy)<5) return;
    drag.moving = true;
    deskLrc.fraction = Math.max(0,Math.min(1,(drag.top+dy)/drag.travel));
    place(deskLrc.fraction);
  });
  box.addEventListener('pointerup', e => {
    if (e.pointerId !== drag?.id) return;
    if (drag.moving) saveDeskLrc();
    else {
      openSettingsOverlay('lyrics');
      $('#lyricAppearance').open = true;
      $('#mobDeskLrcCard').scrollIntoView({block:'start'});
    }
    drag = null;
  });
  box.addEventListener('lostpointercapture', () => { drag = null; });
}

async function toggleMobileDeskLrc() {
  if (!deskLrc.enabled && Native && typeof Native.checkOverlayPermission === 'function') {
    try {
      const perm = await Native.checkOverlayPermission();
      if (!perm || !perm.granted) {
        toast('请先在设置中开启「显示在其他应用上层」悬浮窗权限');
        await Native.requestOverlayPermission();
        return;
      }
    } catch {}
  }
  deskLrc.enabled = !deskLrc.enabled; saveDeskLrc();
  if (await pushDeskLrcState() === false) return;
  toast(deskLrc.enabled ? '已开启横排桌面悬浮歌词' : '已关闭桌面歌词');
}
function toggleMobileDeskLrcLock() {
  deskLrc.locked = !deskLrc.locked; saveDeskLrc(); pushDeskLrcState();
  toast(deskLrc.locked ? (hasNativeLyrics ? '已锁定，轻点歌词右侧屏幕边缘显示小锁' : '已锁定，在桌面歌词设置中解锁') : '轻点歌词调样式，拖动可移动');
}
if ($('#mobDeskLrcToggle')) $('#mobDeskLrcToggle').onclick = toggleMobileDeskLrc;
if ($('#flDeskLrcBtn')) $('#flDeskLrcBtn').onclick = toggleMobileDeskLrc;
if ($('#pmoreDeskLrcBtn')) $('#pmoreDeskLrcBtn').onclick = () => {
  $('#playerMoreModal').hidden = true;
  toggleMobileDeskLrc();
};
if ($('#mobDeskLrcLock')) $('#mobDeskLrcLock').onclick = toggleMobileDeskLrcLock;
if ($('#npDeskLrcLockBtn')) $('#npDeskLrcLockBtn').onclick = toggleMobileDeskLrcLock;
$$('#mobDeskLrcMode button').forEach(b => { b.onclick = () => {
  deskLrc.doubleLine = b.dataset.mlrcMode !== 'single';
  deskLrc.tripleLine = b.dataset.mlrcMode === 'triple';
  saveDeskLrc();
  pushDeskLrcState();
}; });
$$('#mobDeskAlign button').forEach(b => { b.onclick = () => {
  deskLrc.align = b.dataset.align;
  saveDeskLrc(); pushDeskLrcState();
}; });
let overlayFrame = 0;
for (const [key, prop] of Object.entries(overlayRanges)) {
  const input = $('#mobDeskLrc'+key);
  input.oninput = () => {
    deskLrc[prop] = Number(input.value);
    if (overlayFrame) return;
    overlayFrame = requestAnimationFrame(()=>{
      overlayFrame = 0;
      saveDeskLrc(); pushDeskLrcState();
    });
  };
}
$$('#mobDeskLrcColors .sw-dot').forEach(d => { d.onclick = () => { deskLrc.color = d.dataset.col; saveDeskLrc(); pushDeskLrcState(); }; });
renderDeskLrcControls();

// ---------------- Navigation & Android back ----------------
function switchTab(tab) {
  if (!['discover', 'player', 'library'].includes(tab)) tab = 'player';
  if (tab !== 'player' && listenPage) showListenPage(0);
  activeTab = tab;
  if (tab==='player' && !activeAudio.paused) startMobKaraokeLoop();
  document.body.setAttribute('data-active-tab', tab);
  $$('.tab-view').forEach(v => v.classList.remove('active'));
  const map = { discover: '#viewDiscover', player: '#viewPlayer', library: '#viewLibrary' };
  if ($(map[tab])) $(map[tab]).classList.add('active');
  $('#stbDiscover').classList.toggle('active', tab === 'discover');
  $('#stbMine').classList.toggle('active', tab === 'library');
  syncMobilePlayLabel();
  for (const id of ['stbDiscover', 'stbCenterBtn', 'stbMine']) {
    const btn = $('#' + id);
    if ((btn.dataset.tab || 'player') === tab) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  }
  if (tab === 'library') {
    updateMineHeroStats();
    renderLibrary();
  }
  if (tab === 'discover') {
    if (!$('#dsecRec').hidden && !$('#discoverHomeArea').hidden) showChart();
    renderSearchHistory();
  }
  if (tab === 'player' && startupMissing) scheduleCatalogueRecovery();
}

$('#stbPrev').onclick = () => animateSwipeTransition('prev', () => playPrev(true));
$('#stbNext').onclick = () => animateSwipeTransition('next', () => playNext(false));
$('#stbDiscover').onclick = () => {
  searchOrigin = '';
  if (activeTab === 'discover') {
    clearSearch(false);
    selectDiscoverSection('rec');
  } else switchTab('discover');
};
$('#stbMine').onclick = () => { searchOrigin = ''; switchTab('library'); };
$('#stbCenterBtn').onclick = () => {
  if (activeTab === 'player') togglePlayPause();
  else switchTab('player');
};

function jumpToQuickSearch(fromPlayer = false) {
  searchOrigin = fromPlayer ? 'player' : 'library';
  if (discoverSection !== 'rec' && discoverSection !== 'songs') {
    clearSearch(false);
    selectDiscoverSection('rec');
  }
  switchTab('discover');
  $('#viewDiscover').scrollTop = 0;
  // Keep focus in the original tap so WebView opens its keyboard reliably.
  $('#searchInput').focus({preventScroll:true});
  $('#searchInput').select();
}
$('#playerSearchBtn').onclick = () => jumpToQuickSearch(true);
$('#mineSearchBtn').onclick = () => jumpToQuickSearch(false);

// The index and each of its detail pages share one toolbar. Native Back and
// the header button always unwind the same level, including in the sync flow.
const settings = $('#settingsOverlay');
const settingsIndex = $('#settingsIndex');
const settingsBody = settings.querySelector('.spg-body');
const settingsBack = $('#settingsBackBtn');
let settingsPage = '', settingsScroll = 0, settingsFocus;

function showSettingsPage(page = '') {
  const previous = settingsPage;
  const current = settingsIndex.querySelector('[data-pref="' + page + '"]');
  const heading = $('#settingsTitle');
  if (page && !current) return;
  if (!previous && page) settingsScroll = settingsBody.scrollTop;
  settingsPage = page;
  settingsIndex.hidden = !!page;
  for (const section of settings.querySelectorAll('[data-settings-page]')) {
    section.hidden = section.dataset.settingsPage !== page;
  }
  settingsBack.setAttribute('aria-label', page ? '返回设置' : '返回');
  heading.textContent = current?.getAttribute('aria-label') || '设置';
  if (page === 'network' || previous === 'network') $('.net-test').open = page === 'network';
  if (!page) {
    $('#prefQuality').textContent = MOB_PQ_LABELS[mobPlayQual] + ' · ' + playSpeed + '×';
    $('#prefTheme').textContent = $('.phone-swatches [aria-pressed=true]')?.textContent || '';
    $('#prefLyricsState').textContent = deskLrc.enabled ? (deskLrc.locked ? '已锁定' : '已开启') : '已关闭';
    $('#prefNetworkHint').textContent = Native?.audioPrefixStatus ? '待播预读' : '连接检测';
  }
  settingsBody.scrollTop = page ? 0 : settingsScroll;
  const returnTo = !page && previous && settingsIndex.querySelector('[data-pref="' + previous + '"]');
  (returnTo || heading).focus({preventScroll:true});
  if (page !== previous && !quietMotion.matches) {
    settingsBody.animate?.([{transform:'translateX('+(page?14:-14)+'px)',opacity:.72}, {transform:'none',opacity:1}],
      {duration:155,easing:'cubic-bezier(.22,.75,.24,1)'});
  }
}
function openSettingsOverlay(page = '') {
  if (settings.hidden) {
    settingsFocus = document.activeElement;
    settingsScroll = 0;
    settingsBody.scrollTop = 0;
    settings.hidden = false;
  }
  showSettingsPage(page);
  syncVersionBadges();
}
function closeSettingsOverlay() {
  settings.hidden = true;
  $('.net-test').open = false;
  settingsPage = '';
  settingsFocus?.focus({preventScroll:true});
  settingsFocus = null;
}
function backFromSettings() {
  if (settingsPage) showSettingsPage();
  else closeSettingsOverlay();
}
function openSyncSubPage() {
  settings.inert = true;
  $('#syncSubOverlay').hidden = false;
  $('#syncSubOverlay .spg-body').scrollTop = 0;
  $('#syncSubOverlay h2').focus({preventScroll:true});
  syncVersionBadges();
}
function closeSyncSubPage() {
  $('#syncSubOverlay').hidden = true;
  settings.inert = false;
  $('#openSyncSubPageBtn').focus({preventScroll:true});
}

$('#mineSettingsBtn').onclick = () => openSettingsOverlay();
for (const button of settingsIndex.querySelectorAll('[data-pref]')) {
  button.onclick = () => showSettingsPage(button.dataset.pref);
}
settingsBack.onclick = backFromSettings;
$('#openSyncSubPageBtn').onclick = openSyncSubPage;
$('#syncSubBackBtn').onclick = closeSyncSubPage;

// A single page index keeps swipes, keyboard, tabs and Android back in sync.
const listenViews = [$('#playerSwipeStage'), $('#fullLyricsOverlay'), $('#fullCommentsOverlay')];
const listenPanes = [$('#spStageCard'), $('#npLrcScroll'), $('#npCmtList')];
const quietMotion = matchMedia('(prefers-reduced-motion: reduce)');
let listenPage = 0;
let pageMotion, slide;

// Only the upper of two neighboring pages moves. The page underneath stays
// in place, so its native scroll position and the playback clock survive.
function clearSlide() {
  if (!slide) return;
  const {layer,motion}=slide;
  slide=null;
  motion?.cancel();
  layer.style.removeProperty('transform');
  for (const view of listenViews.slice(1)) {
    view.classList.remove('paging');
    view.inert=false;
  }
}
function previewSlide(from,to,dx) {
  if (slide?.to!==to) {
    clearSlide();
    const layer=listenViews[Math.max(from,to)];
    slide={from,to,layer,track:curTrack()};
    for (const i of [from,to]) {
      if (!i) continue;
      listenViews[i].classList.add('paging');
      listenViews[i].inert=i!==from;
    }
    if (to===1) scrollActiveLyric(true);
    if (to===2) refreshCommentPage();
  }
  const distance=Math.min(innerWidth,Math.abs(dx));
  slide.x=to>from ? innerWidth-distance : distance;
  slide.layer.style.transform='translate3d('+slide.x+'px,0,0)';
}
function settleSlide(commit) {
  const {layer,x,from,to}=slide;
  if (commit) showListenPage(to,true);
  const end=(commit ? to>from : from>to) ? 0 : innerWidth;
  if (!layer.animate || quietMotion.matches || Math.abs(end-x)<1) return clearSlide();
  for (const view of listenViews.slice(1)) view.inert=view.hidden;
  const animation=slide.motion=layer.animate(
    [{transform:'translate3d('+x+'px,0,0)'},{transform:'translate3d('+end+'px,0,0)'}],
    {duration:115+Math.abs(end-x)/innerWidth*95,easing:'cubic-bezier(.2,.78,.26,1)',fill:'both'});
  animation.onfinish=()=>{ if (slide?.motion===animation) clearSlide(); };
}
function showListenPage(index,sliding=false) {
  if (index === listenPage || !listenViews[index]) return;
  if (!sliding) clearSlide();
  const direction = Math.sign(index-listenPage);
  const previous = listenViews[listenPage];
  const returnFocus = previous.contains(document.activeElement);
  listenPage = index;
  const [stage, lyrics, comments] = listenViews;
  lyrics.hidden = index !== 1;
  comments.hidden = index !== 2;
  stage.inert = $('#tabbar').inert = index !== 0;
  $('#flToolsStrip').hidden = true;
  // Reuse the decoded image in the same place on both pages. No second
  // artwork request when opening comments over a slow connection.
  if (index) $(index===1 ? '.fl-song-chip' : '.fc-top').prepend($('#flCoverImg'));
  if (index === 1) {
    lyricScrollPausedUntil = 0;
    if (lrcActive < 0) $('#npLrcScroll').scrollTop = 0;
    scrollActiveLyric(true);
  }
  if (index === 2 && (!sliding || slide.track!==curTrack())) refreshCommentPage();
  if (index !== 2 && !activeAudio.paused) startMobKaraokeLoop();
  const next = listenViews[index];
  next.inert=false;
  if (returnFocus) next.querySelector('[aria-current=page]').focus({preventScroll:true});
  pageMotion?.cancel();
  if (!sliding && !quietMotion.matches && next.animate) {
    const pane = listenPanes[index];
    pageMotion = pane.animate([
      {transform:`translate3d(${direction*42}px,0,0)`,opacity:.78},
      {transform:'translate3d(0,0,0)',opacity:1}
    ], {duration:180,easing:'cubic-bezier(.18,.8,.28,1)'});
  }
}
for (const [idx, view] of listenViews.entries()) {
  const nav = view.querySelector('.listen-pages');
  ['播放','歌词','评论'].forEach((label, i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.dataset.listen=String(i);
    button.setAttribute('aria-controls',listenViews[i].id);
    if (i===idx) button.setAttribute('aria-current','page');
    button.onclick=()=>showListenPage(i);
    nav.append(button);
  });
}
function openFullLyrics() { showListenPage(1); }
function closeFullLyrics() { showListenPage(0); }
function openFullComments() { showListenPage(2); }
function closeFullComments() { showListenPage(0); }
function refreshCommentPage() {
  const cur = curTrack();
  $('#fcSongTitle').textContent = cur ? cur.song_name : '歌曲评论';
  if (cur) loadComments(cur, false);
  else renderMobComments(null);
}

$('#npLiveLrc').onclick = openFullLyrics;
$('#npArtBox').onclick = openFullLyrics;
for (const el of [$('#npArtBox'), $('#npLiveLrc'), $('#openAnalyticsCard')]) {
  el.addEventListener('keydown', event => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      el.click();
    }
  });
}
$('#flCloseBtn').onclick = closeFullLyrics;
$('#flToolsBtn').onclick = () => { $('#flToolsStrip').hidden = !$('#flToolsStrip').hidden; };
$('#flPlayBtn').onclick = togglePlayPause;
$('#flSwitchSrcBtn').onclick = () => openMobSwitchSourceModal();
$('#flOpenCmtBtn').onclick = openFullComments;
$('#flFavBtn').onclick = () => toggleFavorite(curTrack());
$('#flDlBtn').onclick = () => downloadMobileTrack(curTrack(), $('#flDlBtn'));

$('#fcCloseBtn').onclick = openFullLyrics;

let lastBackPressAt = 0;
window.__attuneHandleBack = window.__lyraHandleBack = function () {
  if ($('#releasePrompt')?.hasAttribute('open')) { mobileUpdates.close(); return true; }
  if (!$('#qrScanOverlay').hidden) { closeQrScanner(); return true; }
  if (carCockpitOpen) { setCarMode(false); return true; }
  if (!$('#importPlModal').hidden) { closeLinkImport(); return true; }
  const modals = ['#analyticsModal', '#playerMoreModal', '#mobAltSrcModal', '#mobPlayQualModal', '#mobDlQualModal', '#mobCoffeeModal', '#newPlModal', '#addToPlModal'];
  for (const m of modals) {
    if ($(m) && !$(m).hidden) { $(m).hidden = true; return true; }
  }
  if ($('#plDetailSheet').classList.contains('open')) { closePlDetailSheet(); return true; }
  if ($('#queueSheet').classList.contains('open')) { closeQueueSheet(); return true; }
  if (!$('#syncSubOverlay').hidden) { closeSyncSubPage(); return true; }
  if (!settings.hidden) { backFromSettings(); return true; }
  if (!$('#fullCommentsOverlay').hidden) { openFullLyrics(); return true; }
  if (!$('#fullLyricsOverlay').hidden) { closeFullLyrics(); return true; }
  if (activeTab === 'discover') {
    if (playlistQuery || !$('#searchResultsArea').hidden || searchOrigin) {
      leaveSearch(); return true;
    }
    if ($('#searchInput').value || document.activeElement === $('#searchInput')) {
      $('#searchInput').value = '';
      $('#searchClearBtn').hidden = true;
      $('#searchInput').blur();
      renderSearchHistory();
      return true;
    }
    if (discoverSection !== 'rec') { selectDiscoverSection('rec'); return true; }
  }
  if (activeTab === 'library' && openedCustomPlId) {
    openedCustomPlId = ''; renderLibrary(); return true;
  }
  if (activeTab === 'library' && activeLibTab !== 'playlists') {
    switchLibTab('playlists'); return true;
  }
  if (activeTab !== 'player') {
    switchTab('player'); return true;
  }
  const now = Date.now();
  if (now - lastBackPressAt < 2200) {
    lastBackPressAt = 0;
    if (Native && typeof Native.moveToBackground === 'function') {
      Native.moveToBackground().catch(() => {});
      return true;
    }
    return false;
  }
  lastBackPressAt = now;
  toast('再按一次退至后台继续播放');
  return true;
};

// ---------------- High-Speed Direct Native Download & Visual Progress ----------------
let mobDlQuality = localStorage.getItem('attune_mob_dl_qual') || 'high';
let mobDlAskQuality = localStorage.getItem('attune_mob_dl_ask') !== 'false';
let pendingMobDl = null;
const MOB_QUAL_LBL = { standard: '标准', high: '极高', lossless: '无损', hires: 'Hi-Res' };

function syncMobDlQualUI() {
  $$('#mobDlQualSeg [data-mdlq]').forEach(b => b.classList.toggle('active', b.dataset.mdlq === mobDlQuality));
}
syncMobDlQualUI();
$$('#mobDlQualSeg [data-mdlq]').forEach(b => {
  b.onclick = () => {
    mobDlQuality = b.dataset.mdlq || 'high';
    localStorage.setItem('attune_mob_dl_qual', mobDlQuality);
    syncMobDlQualUI();
    toast(`默认下载音质：${MOB_QUAL_LBL[mobDlQuality]}`);
  };
});

if (Native && typeof Native.addListener === 'function') {
  Native.addListener('trackDownloadProgress', (ev) => {
    if (!ev) return;
    const pct = Number(ev.percent) || 0;
    const spd = Number(ev.speedKbps) || 0;
    const pill = $('#mobLiveDlPill');
    const txt = $('#mobLiveDlTxt');
    if (pill && txt) {
      if (pct > 0 && pct < 100) {
        pill.hidden = false;
        const spdStr = spd >= 1024 ? `${(spd / 1024).toFixed(1)} MB/s` : (spd > 0 ? `${spd} KB/s` : '');
        txt.textContent = `下载中 ${pct}%${spdStr ? ' · ' + spdStr : ''}`;
      } else if (pct >= 100) {
        pill.hidden = true;
      }
    }
  });
}

function cleanMobSourceBadge(t) {
  if (!t) return '';
  if (t._resolvedSource) return t._resolvedSource;
  const raw = String(t.sourceLabel || t.source || '').trim();
  if (/qq/i.test(raw)) return 'QQ音乐';
  if (/网易|netease/i.test(raw)) return '网易云';
  if (/酷狗|kugou/i.test(raw)) return '酷狗';
  if (/酷我|kuwo/i.test(raw)) return '酷我';
  if (/汽水|soda|douyin/i.test(raw)) return '汽水';
  if (/咪咕|migu/i.test(raw)) return '咪咕';
  if (/deezer/i.test(raw)) return '全球';
  return '';
}

let mobDlPickSeq = 0;
let mobSelectedDlQual = mobDlQuality;
let mobSelectedDlIdx = -1;
let mobLoadedDlAlts = [];

function renderMobDlSelectionUI() {
  $$('[data-pick-dlq]').forEach(b => {
    const q = b.dataset.pickDlq;
    b.classList.toggle('active', q === mobSelectedDlQual);
    b.setAttribute('aria-pressed', String(q === mobSelectedDlQual));
  });
  $$('#mobDlSourcesList .mob-dl-src-item').forEach((el, i) => {
    el.classList.toggle('selected', i === mobSelectedDlIdx);
    el.setAttribute('aria-pressed', String(i === mobSelectedDlIdx));
  });
  const sumEl = $('#mobDlSelSummary');
  if (sumEl) {
    const qTxt = MOB_QUAL_LBL[mobSelectedDlQual] || '极高';
    const picked = (mobSelectedDlIdx >= 0 && mobLoadedDlAlts[mobSelectedDlIdx]) ? mobLoadedDlAlts[mobSelectedDlIdx] : null;
    if (picked) {
      const plat = cleanMobSourceBadge(picked) || picked.sourceLabel || '优选源';
      sumEl.textContent = `已选：${plat} · ${qTxt}（${picked.versionTag || '正式原版'}）`;
    } else {
      sumEl.textContent = `已选：${qTxt} · 自动优选正式原版`;
    }
  }
}

async function loadMobDlSources(t, seq) {
  const listEl = $('#mobDlSourcesList');
  const cntEl = $('#mobDlSrcCnt');
  if (!listEl || typeof E.findTrackAlternatives !== 'function') return;
  mobLoadedDlAlts = [];
  mobSelectedDlIdx = -1;
  if (cntEl) cntEl.textContent = '检索中…';
  listEl.innerHTML = `<div class="muted-sm" style="text-align:center;padding:12px"><span class="spin"></span>正在匹配可选版本…</div>`;
  renderMobDlSelectionUI();
  try {
    const alts = await E.findTrackAlternatives(t);
    if (seq !== mobDlPickSeq) return;
    mobLoadedDlAlts = alts || [];
    if (!mobLoadedDlAlts.length) {
      if (cntEl) cntEl.textContent = '自动优选';
      listEl.innerHTML = `<div class="muted-sm" style="text-align:center;padding:10px">点击下方「立即下载」将按所选音质直接下载</div>`;
      renderMobDlSelectionUI();
      return;
    }
    if (cntEl) cntEl.textContent = `${mobLoadedDlAlts.length} 个音源`;
    listEl.innerHTML = '';
    mobLoadedDlAlts.forEach((alt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mob-dl-src-item' + (idx === mobSelectedDlIdx ? ' selected' : '');
      const plat = cleanMobSourceBadge(alt) || alt.sourceLabel || alt.source;
      const subParts = [alt.album && alt.album !== '单曲' ? alt.album : '', alt.duration && alt.duration !== '—' ? alt.duration : '', alt.versionTag || '正式原版'].filter(Boolean);
      btn.innerHTML = `
        <span class="mob-src-radio"></span>
        <div class="mob-src-main">
          <div class="mob-src-title">${esc(alt.song_name)} — ${esc(alt.singers)}</div>
          <div class="mob-src-sub">${esc(subParts.join(' · '))}</div>
        </div>
        <div class="mob-src-tags">
          <span class="mob-src-pill plat">${sourceEmblem(plat, false)}${esc(plat)}</span>
        </div>`;
      btn.onclick = () => {
        mobSelectedDlIdx = idx === mobSelectedDlIdx ? -1 : idx;
        renderMobDlSelectionUI();
      };
      listEl.appendChild(btn);
    });
    renderMobDlSelectionUI();
  } catch {
    if (seq === mobDlPickSeq) {
      if (cntEl) cntEl.textContent = '直接下载';
      listEl.innerHTML = `<div class="muted-sm" style="text-align:center;padding:10px">点击右下角「立即下载」即可下载</div>`;
    }
  }
}

function downloadMobileTrack(t, btnEl = null) {
  if (!t) { toast('请先选择一首歌曲'); return; }
  const already = isDownloaded(t);
  if (!mobDlAskQuality && !already) {
    executeMobileDownload(t, btnEl, mobDlQuality, false);
    return;
  }
  pendingMobDl = { track: t, btnEl };
  mobSelectedDlQual = mobDlQuality;
  $('#mobDlQualTitle').textContent = already ? `替换版本 ·《${t.song_name}》` : `下载《${t.song_name}》`;
  if ($('#mobDlConfirmBtn')) $('#mobDlConfirmBtn').textContent = already ? '确认替换' : '立即下载';
  if ($('#mobDlRememberChk')) $('#mobDlRememberChk').checked = false;
  $('#mobDlQualModal').hidden = false;
  renderMobDlSelectionUI();
  loadMobDlSources(t, ++mobDlPickSeq);
}

const closeMobDlModal = () => { $('#mobDlQualModal').hidden = true; pendingMobDl = null; };
if ($('#mobDlQualCancelBtn')) $('#mobDlQualCancelBtn').onclick = closeMobDlModal;
if ($('#mobDlCancelBtn2')) $('#mobDlCancelBtn2').onclick = closeMobDlModal;
$$('[data-pick-dlq]').forEach(btn => {
  btn.onclick = () => {
    mobSelectedDlQual = btn.dataset.pickDlq || 'high';
    renderMobDlSelectionUI();
  };
});
if ($('#mobDlConfirmBtn')) {
  $('#mobDlConfirmBtn').onclick = () => {
    const q = mobSelectedDlQual || mobDlQuality;
    if ($('#mobDlRememberChk') && $('#mobDlRememberChk').checked) {
      mobDlQuality = q; mobDlAskQuality = false;
      localStorage.setItem('attune_mob_dl_qual', mobDlQuality);
      localStorage.setItem('attune_mob_dl_ask', 'false');
      syncMobDlQualUI();
    }
    const target = pendingMobDl;
    const pickedAlt = (mobSelectedDlIdx >= 0 && mobLoadedDlAlts[mobSelectedDlIdx]) ? mobLoadedDlAlts[mobSelectedDlIdx] : null;
    closeMobDlModal();
    if (pickedAlt) executeMobileDownload(pickedAlt, target ? target.btnEl : null, q, true);
    else if (target && target.track) executeMobileDownload(target.track, target.btnEl, q, false);
  };
}

async function executeMobileDownload(t, btnEl = null, quality = mobDlQuality, exactSource = false) {
  if (!t) return;
  const pill = $('#mobLiveDlPill');
  const txt = $('#mobLiveDlTxt');
  if (pill && txt) { pill.hidden = false; txt.textContent = `正在下载《${t.song_name}》…`; }
  try {
    const stream = await E.resolvePlayable(t, { preferMp3: quality !== 'lossless' && quality !== 'hires', quality, exactSource, download: true });
    if (!matchesQuality(stream, quality)) {
      if (!confirm('未确认达到' + MOB_QUAL_LBL[quality] + '。当前音源为' + qualityDescription(stream) + '，仍然下载吗？')) return;
    }
    let localUri = '', measured = stream;
    const ext = stream.ext || 'mp3';
    const safeTitle = `${t.song_name} - ${String(t.singers || '').replace(/\s*\/\s*/g, '、')}`.replace(/[\\/:*?"<>|]/g, ' ').trim();
    const filename = `${safeTitle}.${ext}`;
    let savedPath = `Downloads/Attune/${filename}`;
    if (Native && typeof Native.downloadTrack === 'function') {
      const res = await Native.downloadTrack({ url: stream.url, filename, title: t.song_name });
      if (!res || !res.ok) throw new Error((res && res.error) || '直连下载失败');
      if (res.path) savedPath = res.path;
      localUri = res.localUri || '';
      // Classify the bytes actually saved. A link can return a different
      // response to the download request than to the earlier range probe.
      measured = E.describeStream({ext, probe:res.probe || {}}, t.duration_sec);
      toast(`已下载《${t.song_name}》${res.sizeMb ? ` (${res.sizeMb} MB)` : ''}`);
    } else {
      const a = document.createElement('a');
      a.href = stream.url; a.download = filename; a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      toast(`已调起下载《${t.song_name}》`);
    }
    const {codec, quality: actual, bitDepth, sampleRate, channels, bitrate, estimated, verifiedLossless} = measured;
    const downloadSpec = {codec, quality:actual, bitDepth, sampleRate, channels, bitrate, estimated, verifiedLossless};
    store.downloads = [
      { ...t, _resolvedSource: stream.sourceLabel || cleanMobSourceBadge(t), _alts: undefined, savedPath, localUri, downloadSpec, savedAt: Date.now() },
      ...store.downloads.filter(x => trackKey(x) !== trackKey(t)),
    ].slice(0, 300);
    saveStore(); syncDlUI(); updateMineHeroStats();
    if (activeTab === 'library' && activeLibTab === 'downloads') renderLibrary();
  } catch (err) {
    toast(`下载失败：${err.message || '请稍后重试'}`);
  } finally {
    if (pill) pill.hidden = true;
  }
}

function syncDlUI() {
  const cur = curTrack();
  const curDone = isDownloaded(cur);
  if ($('#npDlBtn')) {
    $('#npDlBtn').classList.toggle('done', curDone);
    $('#npDlIcon').innerHTML = curDone ? ICON_DL_DONE : ICON_DL;
    $('#npDlLabel').textContent = curDone ? '替换下载版本' : '下载歌曲';
  }
  if ($('#flDlBtn')) {
    $('#flDlBtn').classList.toggle('done', curDone);
    $('#flDlBtn').innerHTML = curDone ? ICON_DL_DONE : ICON_DL;
  }
  const downloaded=new Set(store.downloads.map(trackKey));
  $$('.t-row').forEach(row => {
    const done = downloaded.has(row.dataset.tk);
    const btn = row.querySelector('.dl');
    if (btn && btn.classList.contains('done')!==done) { btn.classList.toggle('done', done); btn.innerHTML = done ? ICON_DL_DONE : ICON_DL; }
  });
}

// ---------------- Clean Track Row Renderer ----------------
// A skeleton reserves the same space as the first few rows. Keep the
// last good content instead whenever we are updating a cached result.
function loadingRows(ul, label) {
  const status = document.createElement('li');
  status.className = 'loading-rows';
  status.setAttribute('role','status');
  status.setAttribute('aria-label',label);
  for (let i=0;i<5;i++) status.append(document.createElement('i'));
  ul.replaceChildren(status);
}

function retryRows(ul, message, retry) {
  const note = document.createElement('li');
  note.className = 'empty-box list-error';
  note.textContent = navigator.onLine===false ? '网络已断开，联网后可重新加载' : message;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '重新加载';
  button.onclick = retry;
  note.append(button);
  ul.replaceChildren(note);
}

// Materialize a small first screen even for a 500-song import. The sentinel
// moves with the list, and repeated renders cannot append rows from old lists.
const trackObservers = new WeakMap();
function stopTrackList(ul) {
  trackObservers.get(ul)?.disconnect();
  trackObservers.delete(ul);
}
function showTrackList(ul,tracks,play) {
  stopTrackList(ul);
  const downloaded = new Set(store.downloads.map(trackKey));
  const end = document.createElement('li');
  end.className = 'list-tail';
  end.setAttribute('aria-hidden','true');
  const limit = tracks.length>60 && window.IntersectionObserver ? 32 : tracks.length;
  let index=0;
  function append() {
    const frag = document.createDocumentFragment();
    const until = Math.min(index+limit,tracks.length);
    while (index<until) {
      const i=index++;
      frag.appendChild(createRow(tracks[i],{downloaded,onPlay:()=>play(i)}));
    }
    end.before(frag);
    if (index===tracks.length) {
      end.remove();
      stopTrackList(ul);
    }
  }
  ul.replaceChildren(end);
  ul.scrollTop = 0;
  append();
  if (index<tracks.length) {
    const observer = new IntersectionObserver(entries=>{
      if (trackObservers.get(ul)!==observer || !entries.some(e=>e.isIntersecting)) return;
      observer.unobserve(end);
      append();
      if (end.isConnected) observer.observe(end);
    },{root:ul.id==='plDetailList' ? ul : null,rootMargin:'720px 0px'});
    trackObservers.set(ul,observer);
    observer.observe(end);
  }
}

function createRow(t, opts = {}) {
  const li = document.createElement('li');
  li.className = 't-row' + (curTrack() && trackKey(curTrack()) === trackKey(t) ? ' playing' : '');
  li.dataset.tk = trackKey(t);
  const done = opts.downloaded?.has(li.dataset.tk) ?? isDownloaded(t);
  const covHtml = t.cover_url || t.neteaseId ? mobCoverImage(t.cover_url,true) : ICON_NOTE;
  const srcBadge = cleanMobSourceBadge(t);
  const subParts = [t.singers, t.album && t.album !== '单曲' ? t.album : '', t.duration && t.duration !== '—' ? t.duration : ''].filter(Boolean);
  li.innerHTML = `
    ${opts.rank ? `<span class="track-rank${opts.rank <= 3 ? ' podium' : ''}" aria-label="第 ${opts.rank} 名">${String(opts.rank).padStart(2, '0')}</span>` : ''}
    <div class="t-cov">${covHtml}</div>
    <div class="t-main">
      <div class="t-name">${esc(t.song_name)}</div>
      <div class="t-sub">
        ${t.localUri ? '<span class="t-tag ll">本地</span>' : ''}
        ${srcBadge ? `<span class="t-tag">${esc(srcBadge)}</span>` : ''}
        ${esc(subParts.join(' · '))}
      </div>
    </div>
    <div class="t-acts">
      <button type="button" class="t-ibtn dl ${done ? 'done' : ''}" aria-label="下载">${done ? ICON_DL_DONE : ICON_DL}</button>
      <button type="button" class="t-ibtn addpl" aria-label="收藏到歌单">${ICON_PLUS}</button>
    </div>`;
  if (!t.cover_url) requestMissingCover(li.querySelector('.t-cov img'),t);
  li.onclick = () => opts.onPlay && opts.onPlay();
  const dlBtn = li.querySelector('.dl');
  dlBtn.onclick = (e) => { e.stopPropagation(); downloadMobileTrack(t, dlBtn); };
  li.querySelector('.addpl').onclick = (e) => { e.stopPropagation(); openAddToPlModal(t); };
  return li;
}

function syncFavUI() {
  const cur = curTrack();
  const liked = isFav(cur);
  if ($('#npFavBtn')) $('#npFavBtn').classList.toggle('on', liked);
  if ($('#flFavBtn')) $('#flFavBtn').classList.toggle('on', liked);
  if ($('#carFavBtn')) $('#carFavBtn').classList.toggle('on', liked);
}

function toggleFavorite(t) {
  if (!t) return;
  const fp = favPlaylist();
  const k = trackKey(t);
  const idx = fp.tracks.findIndex(x => trackKey(x) === k);
  if (idx >= 0) {
    fp.tracks.splice(idx, 1);
    toast(`已取消喜欢《${t.song_name}》`);
  } else {
    fp.tracks.unshift({ ...t, _alts: undefined });
    toast(`已加入「我喜欢的音乐」`);
  }
  saveStore(); syncFavUI(); updateMineHeroStats();
  if (activeTab === 'library') renderLibrary();
}

// ---------------- ENTRY 1: 发现 (Recommendations, Song charts, Playlists, More) ----------------
// Discovery keeps just three sections. Search uses the same song and playlist tabs.
function selectDiscoverSection(section, force = false) {
  discoverSection = section;
  const playlists = section === 'plaza';
  setSearchScope(playlists ? 'playlists' : 'songs');
  $$('#viewDiscover [data-dsec]').forEach(btn => {
    const selected = btn.dataset.dsec === section;
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-pressed', String(selected));
  });
  $('#dsecRec').hidden = section !== 'rec' && section !== 'songs';
  $('#dsecPlaza').hidden = !playlists;
  $('#viewDiscover').scrollTop = 0;
  renderSearchHistory();
  if (activeTab === 'discover' && !$('#discoverHomeArea').hidden && !$('#dsecRec').hidden) showChart();
  if (playlists && (force || !mobPlazaItems.length)) loadMobilePublicPlaza();
}
$$('#viewDiscover [data-dsec]').forEach(btn => {
  btn.onclick = () => {
    const { dsec, sscope } = btn.dataset;
    if (sscope && $('#searchInput').value.trim()) {
      setSearchScope(sscope);
      runSearch();
      return;
    }
    if (playlistQuery || !$('#searchResultsArea').hidden || $('#searchInput').value) clearSearch(false);
    searchOrigin = '';
    selectDiscoverSection(dsec);
  };
});

// Loading a car deck or a playback mode must not switch the visible song chart.
const pendingCharts = new Map();
let renderedChart;
function showChart() {
  const songs = discoverSection === 'songs';
  activeChart = songs ? lastSongChart : 'taste';
  $('#chartTabs').hidden = !songs;
  $('#discoverListTitle').textContent = songs ? '网易云榜单' : '每日精选';
  $('#chartRefreshBtn').textContent = songs ? '刷新' : '换一批';
  syncFilter('#chartTabs', 'chart', activeChart);
  return loadChart(activeChart);
}
function loadChart(key, force = false) {
  const name = key || 'taste';
  const visible = () => activeTab === 'discover' && activeChart === name &&
    !$('#dsecRec').hidden && !$('#discoverHomeArea').hidden;
  const ul = $('#chartList');
  const status = (text='') => {
    if (!visible()) return;
    $('#chartStatus').hidden = !text;
    $('#chartStatus').textContent = text;
  };
  if (!chartCache[name]?.length) {
    const snapshot = discoveryCache.read(name);
    if (snapshot) {
      chartCache[name]=snapshot;
      staleCharts.add(name);
    }
  }
  if (visible() && renderedChart !== chartCache[name] && chartCache[name]?.length)
    renderChartTracks(chartCache[name]);
  status(staleCharts.has(name) ? '上次加载的歌曲 · 正在更新' : '');
  if (pendingCharts.has(name)) {
    if (visible()) pendingCharts.get(name).loading();
    return !force && chartCache[name]?.length ? Promise.resolve(chartCache[name]) : pendingCharts.get(name).promise;
  }
  if (!force && !staleCharts.has(name) && chartCache[name]?.length) {
    return Promise.resolve(chartCache[name]);
  }
  function loading() {
    if (!visible()) return;
    if (renderedChart?.length && renderedChart === chartCache[name]) return;
    renderedChart = null;
    $('#discoveryPicks').hidden = true;
    $('#discoverPlayAllBtn').disabled = true;
    loadingRows(ul,'正在加载歌曲');
  }
  loading();
  const promise = Promise.resolve().then(async () => {
    const chart = E.NETEASE_CHARTS?.[name];
    const tracks = name === 'taste' || !chart
      ? await E.buildPersonalizedTop100(favPlaylist().tracks, store.history)
      : (await E.fetchNetEasePlaylist(chart.id, 100, true)).tracks;
    if (!tracks?.length) throw Error('empty chart');
    staleCharts.delete(name);
    status();
    discoveryCache.save(name,tracks);
    chartCache[name] = tracks;
    if (visible()) renderChartTracks(chartCache[name]);
    return chartCache[name];
  }).catch(() => {
    staleCharts.add(name);
    if (visible()) {
      if (chartCache[name]?.length) {
        status('暂时无法更新 · 正在显示上次加载的歌曲');
        if (renderedChart !== chartCache[name]) renderChartTracks(chartCache[name]);
      } else {
        status();
        retryRows(ul,'暂时连不上曲库，可到「我的 → 设置」检查网络',()=>loadChart(name,true));
      }
    }
    return chartCache[name] || [];
  }).finally(() => pendingCharts.delete(name));
  pendingCharts.set(name, { promise, loading });
  return !force && chartCache[name]?.length ? Promise.resolve(chartCache[name]) : promise;
}

function renderChartTracks(list) {
  const ul = $('#chartList');
  renderedChart = list;
  const picks = $('#discoveryPicks');
  // Give the first three songs their own covers. Keep the real order and
  // playback indices, even when selecting from the list below the covers.
  const lead = activeChart === 'taste' && list?.length >= 6 ? 3 : 0;
  const play = idx => { startQueue(list, idx, true); switchTab('player'); };
  picks.hidden = !lead;
  picks.replaceChildren();
  for (let i=0; i<lead; i++) {
    const t=list[i], btn=document.createElement('button');
    btn.type='button';
    btn.setAttribute('aria-label', '播放 ' + t.song_name + ' · ' + t.singers);
    btn.innerHTML=`<span>${mobCoverImage(t.cover_url)}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.8v12.4l10-6.2z" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/></svg>
      </span><strong>${esc(t.song_name)}</strong><small>${esc(t.singers || '')}</small>`;
    btn.onclick=()=>play(i);
    picks.append(btn);
    if (!t.cover_url) requestMissingCover(btn.querySelector('img'),t);
  }
  $('#discoverPlayAllBtn').disabled = !list?.length;
  ul.replaceChildren();
  if (!list || !list.length) {
    ul.innerHTML = `<li class="empty-box">暂无曲目，请刷新重试</li>`;
    return;
  }
  const rows = document.createDocumentFragment();
  const downloaded=new Set(store.downloads.map(trackKey));
  for (let idx=lead;idx<Math.min(list.length,100);idx++) {
    const t=list[idx];
    rows.appendChild(createRow(t, { downloaded, rank: activeChart === 'taste' ? 0 : (Number(t.rank) || idx + 1), onPlay: () => play(idx) }));
  }
  ul.appendChild(rows);
}

$$('#chartTabs [data-chart]').forEach(b => { b.onclick = () => { lastSongChart = b.dataset.chart; showChart(); }; });
if ($('#chartRefreshBtn')) $('#chartRefreshBtn').onclick = () => loadChart(activeChart, true);
if ($('#discoverPlayAllBtn')) {
  $('#discoverPlayAllBtn').onclick = () => {
    const list = chartCache[activeChart] || [];
    if (list.length) { startQueue(list, 0, true); switchTab('player'); }
  };
}

// One public playlist view for browsing, keyword searches and pagination.
let mobPlazaPage = 0;
let mobPlazaItems = [];
let playlistRequest = 0;
let detailRequest = 0;
const playlistLabels = { netease: '网易云', qq: 'QQ音乐', kugou: '酷狗', kuwo: '酷我', migu: '咪咕', deezer: 'Deezer' };
const categories = Object.keys(E.PLAYLIST_CATEGORIES || { '全部精选': [], '华语': [], '粤语': [], '深夜治愈': [] });
$('#mobPlazaCatChips').innerHTML = categories.map(category =>
  `<button type="button" class="h-pill" data-mcat="${esc(category)}">${esc(category === '全部精选' ? '全部' : category)}</button>`
).join('');
function syncFilter(group, key, selected) {
  const wrap = $(group);
  wrap.querySelectorAll('button').forEach(button => {
    const active = button.dataset[key] === selected;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
    if (active && wrap.clientWidth && !wrap.classList.contains('expanded')) {
      const left = button.getBoundingClientRect().left - wrap.getBoundingClientRect().left;
      if (left < 0 || left + button.offsetWidth > wrap.clientWidth) {
        wrap.scrollLeft += left + (button.offsetWidth - wrap.clientWidth) / 2;
      }
    }
  });
}
function expandCategories(open) {
  $('#mobPlazaCatChips').classList.toggle('expanded', open);
  const btn = $('#mobCatExpandBtn');
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? '收起分类' : '展开全部分类');
  syncFilter('#mobPlazaCatChips', 'mcat', mobPlazaCat);
}
$('#mobCatExpandBtn').onclick = () => expandCategories(!$('#mobPlazaCatChips').classList.contains('expanded'));
$$('#mobPlazaCatChips [data-mcat]').forEach(button => {
  button.onclick = () => { mobPlazaCat = button.dataset.mcat; expandCategories(false); loadMobilePublicPlaza(); };
});
$$('#mobPlazaPlatTabs [data-mpplat]').forEach(button => {
  button.onclick = () => { mobPlazaPlatform = button.dataset.mpplat; loadMobilePublicPlaza(); };
});

function renderPublicPlaylist(p, index) {
  const label = playlistLabels[p.platform] || p.tag || '公开歌单';
  return `
    <button type="button" class="pl-plaza-card" data-pubidx="${index}">
      <span class="pl-cov-wrap">
        ${mobCoverImage(p.cover || './radios/chinese_classic.jpg',true)}
        <span class="pl-plat-tag">${esc(label)}</span>
      </span>
      <span class="pl-plaza-body"><strong>${esc(p.title)}</strong><small>${esc(p.sub || '')}</small></span>
    </button>`;
}
async function loadMobilePublicPlaza(append = false) {
  const grid = $('#mobPublicPlazaGrid');
  const moreBtn = $('#mobPlazaMoreBtn');
  if (append && moreBtn.disabled) return;
  const request = ++playlistRequest;
  const page = append ? mobPlazaPage + 1 : 1;
  const front = !append && mobPlazaPlatform === 'all' && mobPlazaCat === '全部精选' && !playlistQuery;
  const previous = front && discoveryCache.read('plaza');
  syncFilter('#mobPlazaPlatTabs', 'mpplat', mobPlazaPlatform);
  syncFilter('#mobPlazaCatChips', 'mcat', mobPlazaCat);
  $('#mobPlazaQuery').hidden = !playlistQuery;
  $('#mobPlazaQueryText').textContent = playlistQuery ? `“${playlistQuery}” 的公开歌单` : '';
  if (!append) {
    mobPlazaPage = 0;
    mobPlazaItems = previous || [];
    grid.innerHTML = previous ? previous.map(renderPublicPlaylist).join('') :
      '<div class="empty-box"><span class="spin"></span>正在查找公开歌单…</div>';
  }
  delete moreBtn.dataset.retry;
  moreBtn.hidden = !append;
  moreBtn.disabled = true;
  moreBtn.textContent = '加载中…';
  try {
    const input = await E.browseMobilePlaza(mobPlazaPlatform, mobPlazaCat, page, playlistQuery);
    if (request !== playlistRequest) return;
    if (previous && !input?.length) throw Error('empty response');
    if (!append) mobPlazaItems = [];
    const identity = item => item.platform + ':' + item.id;
    const seen = new Set(mobPlazaItems.map(identity));
    const fresh = (input || []).filter(item => {
      if (!item?.id || seen.has(identity(item))) return false;
      seen.add(identity(item));
      return true;
    });
    mobPlazaPage = page;
    mobPlazaItems.push(...fresh);
    if (front) discoveryCache.save('plaza',mobPlazaItems);
    if (!append) grid.replaceChildren();
    if (!mobPlazaItems.length) {
      grid.innerHTML = '<div class="empty-box">暂无相关公开歌单，试试其他关键词、平台或分类。</div>';
    } else {
      const first = mobPlazaItems.length - fresh.length;
      grid.insertAdjacentHTML('beforeend', fresh.map((item, i) => renderPublicPlaylist(item, first + i)).join(''));
    }
    moreBtn.hidden = !fresh.length;
    moreBtn.textContent = '加载更多歌单';
  } catch {
    if (request !== playlistRequest) return;
    if (previous) toast('暂时无法更新，仍显示上次的歌单');
    else if (!append) grid.innerHTML = '<div class="empty-box">暂时无法加载歌单，请检查网络后重试。</div>';
    moreBtn.hidden = false;
    moreBtn.dataset.retry = 'true';
    moreBtn.textContent = '重新加载';
  } finally {
    if (request === playlistRequest) moreBtn.disabled = false;
  }
}
AttuneSearchFlow.bindMore($('#viewDiscover'), $('#mobPlazaMoreBtn'));
$('#mobPlazaMoreBtn').onclick = () => loadMobilePublicPlaza(Boolean(mobPlazaItems.length && mobPlazaPage));
$('#mobPublicPlazaGrid').onclick = event => {
  const card = event.target.closest('[data-pubidx]');
  if (card) openPublicPlaylist(mobPlazaItems[Number(card.dataset.pubidx)]);
};

const publicPlaylistCache = new Map();
async function publicTracks(meta) {
  const key = [meta.platform, meta.id].join(':');
  if (publicPlaylistCache.has(key)) return publicPlaylistCache.get(key);
  const id = meta.rawId || String(meta.id).split(':').pop();
  const providers = {
    qq: () => E.fetchQQPlaylist(id),
    netease: () => E.fetchNetEasePlaylist(id, 500),
    migu: () => E.fetchMiguPlaylist(id),
    deezer: () => E.fetchDeezerPlaylist(id),
    kugou: () => E.importAnyPlaylist('https://www.kugou.com/yy/special/single/' + encodeURIComponent(id) + '.html'),
    kuwo: () => E.importAnyPlaylist('https://www.kuwo.cn/playlist_detail/' + encodeURIComponent(id)),
  };
  const result = await providers[meta.platform]();
  const tracks = result.tracks || [];
  if (tracks.length) {
    if (publicPlaylistCache.size >= 12) publicPlaylistCache.delete(publicPlaylistCache.keys().next().value);
    publicPlaylistCache.set(key, tracks);
  }
  return tracks;
}
async function openPublicPlaylist(meta) {
  if (!meta) return;
  const request = ++detailRequest;
  activePlazaData = null;
  $('#plDetailTitle').textContent = meta.title;
  $('#plDetailSaveBtn').disabled = $('#plDetailPlayAllBtn').disabled = true;
  const cover = $('#plDetailCover');
  setMobArtwork(cover,meta.cover);
  $('#plDetailSub').textContent = playlistLabels[meta.platform] || '公开歌单';
  stopTrackList($('#plDetailList'));
  loadingRows($('#plDetailList'),'正在加载歌单');
  $('#plDetailSheet').classList.add('open');
  $('#plDetailSheet').setAttribute('aria-hidden', 'false');
  try {
    const tracks = await publicTracks(meta);
    if (request !== detailRequest) return;
    activePlazaData = { name: meta.title, tracks };
    if (!meta.cover || cover.hasAttribute('data-app-icon')) setMobArtwork(cover,tracks.find(t=>t.cover_url)?.cover_url);
    $('#plDetailSaveBtn').disabled = $('#plDetailPlayAllBtn').disabled = !tracks.length;
    $('#plDetailSub').textContent = `${playlistLabels[meta.platform] || '公开歌单'} · ${tracks.length} 首`;
    const ul = $('#plDetailList');
    ul.innerHTML = '';
    if (!tracks.length) return retryRows(ul,'暂未获取到歌单曲目',()=>openPublicPlaylist(meta));
    showTrackList(ul, tracks, idx=>{startQueue(tracks,idx,true);closePlDetailSheet();switchTab('player');});
  } catch {
    if (request === detailRequest) retryRows($('#plDetailList'),'暂时无法打开歌单',()=>openPublicPlaylist(meta));
  }
}

function closePlDetailSheet() {
  stopTrackList($('#plDetailList'));
  ++detailRequest;
  $('#plDetailSheet').classList.remove('open');
  $('#plDetailSheet').setAttribute('aria-hidden', 'true');
}
$('#plDetailCloseBtn').onclick = closePlDetailSheet;
$('#plDetailBackdrop').onclick = closePlDetailSheet;
$('#plDetailPlayAllBtn').onclick = () => {
  if (activePlazaData && activePlazaData.tracks.length) {
    startQueue(activePlazaData.tracks, 0, true);
    closePlDetailSheet();
    switchTab('player');
  }
};
$('#plDetailSaveBtn').onclick = () => {
  if (!activePlazaData || !activePlazaData.tracks.length) return;
  const id = 'pl_imp_' + Date.now();
  store.playlists.push({ id, name: activePlazaData.name, kind: 'imported', system: false, tracks: activePlazaData.tracks.map(t => ({ ...t, _alts: undefined })) });
  saveStore(); updateMineHeroStats();
  $('#plDetailSaveBtn').disabled = true;
  toast(`已收藏「${activePlazaData.name}」到我的歌单`);
};

// Song results are inline. Playlist results share the public catalogue and all its filters.
function clearSearch(refresh = true) {
  $('#mobSongMoreBtn').hidden = true;
  const hadQuery = Boolean(playlistQuery);
  const hadResults = hadQuery || !$('#searchResultsArea').hidden;
  ++songRequest;
  ++playlistRequest;
  playlistQuery = '';
  $('#searchInput').value = '';
  $('#searchClearBtn').hidden = true;
  $('#discoverHomeArea').hidden = false;
  $('#searchResultsArea').hidden = true;
  $('#mobPlazaQuery').hidden = true;
  if (hadQuery) mobPlazaItems = [];
  if (refresh && hadResults) selectDiscoverSection(returnSection, hadQuery);
  else renderSearchHistory();
}

function renderSearchHistory() {
  const wrap = $('#searchHistWrap');
  const box = $('#searchHistChips');
  if (!wrap || !box) return;
  if (!store.searchHist.length || playlistQuery || $('#discoverHomeArea').hidden || $('#searchForm').hidden || document.activeElement !== $('#searchInput')) { wrap.hidden = true; return; }
  wrap.hidden = false;
  box.innerHTML = store.searchHist.map(q => `<button type="button" class="hist-chip">${esc(q)}</button>`).join('');
  box.querySelectorAll('.hist-chip').forEach(b => {
    b.onclick = () => {
      $('#searchInput').value = b.textContent;
      $('#searchClearBtn').hidden = false;
      runSearch();
    };
  });
}
if ($('#clearHistBtn')) $('#clearHistBtn').onclick = () => { store.searchHist = []; saveStore(); renderSearchHistory(); };

$('#searchInput').addEventListener('focus', renderSearchHistory);
$('#searchInput').addEventListener('blur', () => {
  setTimeout(() => {
    if (!$('#searchHistWrap').contains(document.activeElement)) renderSearchHistory();
  }, 150);
});
$('#searchInput').addEventListener('input', () => {
  const value = $('#searchInput').value;
  $('#searchClearBtn').hidden = !value;
  if (!value && (playlistQuery || !$('#searchResultsArea').hidden)) clearSearch();
});
$('#searchClearBtn').onclick = () => { clearSearch(); $('#searchInput').focus(); };
function leaveSearch() {
  const target = searchOrigin;
  searchOrigin = '';
  $('#searchInput').blur();
  if (target) {
    clearSearch(false);
    switchTab(target);
    selectDiscoverSection('rec');
  } else clearSearch();
}
$('#searchBackExploreBtn').onclick = $('#mobPlazaQueryBack').onclick = leaveSearch;
function setSearchScope(scope) {
  searchScope = scope === 'playlists' ? 'playlists' : 'songs';
  const field = $('#searchInput');
  field.placeholder = searchScope === 'songs' ? '搜索歌曲或歌手' : '搜索公开歌单';
  field.setAttribute('aria-label', searchScope === 'songs' ? '搜索歌曲或歌手' : '搜索公开歌单');
}
$$('#searchSourceTabs [data-src]').forEach(p => {
  p.onclick = () => {
    searchMode = p.dataset.src || 'all';
    syncFilter('#searchSourceTabs', 'src', searchMode);
    if ($('#searchInput').value.trim()) runSongSearch($('#searchInput').value.trim());
  };
});

function getVisibleSearch() { return showPreviews ? searchRaw : searchRaw.filter(t => !t.is_preview); }

function renderSearchList(append = false) {
  const pvCount = searchRaw.filter(t => t.is_preview).length;
  const pvBtn = $('#togglePreviewBtn');
  if (pvCount > 0) {
    pvBtn.hidden = false;
    pvBtn.textContent = showPreviews ? `隐藏 ${pvCount} 首片段` : `已折叠 ${pvCount} 首彩铃`;
  } else { pvBtn.hidden = true; }
  const list = getVisibleSearch();
  $('#searchCountTag').textContent = `共 ${list.length} 首`;
  $('#searchPlayAllBtn').disabled = !list.length;
  const ul = $('#searchList');
  if (!append || !ul.firstElementChild?.classList.contains('t-row')) ul.replaceChildren();
  if (!list.length) { ul.innerHTML = `<li class="empty-box">未找到匹配歌曲，可切换上方「歌单」试试</li>`; return; }
  const rows = document.createDocumentFragment();
  const downloaded = new Set(store.downloads.map(trackKey));
  for (let idx = ul.childElementCount; idx < list.length; idx++) {
    rows.appendChild(createRow(list[idx], {downloaded,
      onPlay: () => { startQueue(getVisibleSearch(), idx, true); switchTab('player'); },
    }));
  }
  ul.appendChild(rows);
}
$('#togglePreviewBtn').onclick = () => { showPreviews = !showPreviews; renderSearchList(); };
$('#searchPlayAllBtn').onclick = () => {
  const list = getVisibleSearch();
  if (list.length) { startQueue(list, 0, true); switchTab('player'); }
};

function searchLibrary(query, onlySoda = false) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  const items = new Map();
  const add = t => {
    if (!t.song_name || (onlySoda && t.source !== 'soda_import')) return;
    const text = [t.song_name, t.singers, t.album].join(' ').toLowerCase();
    if (tokens.every(token => text.includes(token)) && !items.has(trackKey(t))) items.set(trackKey(t), t);
  };
  for (const t of store.downloads) add(t);
  for (const list of store.playlists) for (const t of list.tracks || []) add(t);
  for (const t of store.history) add(t);
  return [...items.values()];
}

const mobileSongMore = $('#mobSongMoreBtn');
let mobileSongPage = 0, mobileSongKeyword = '';
AttuneSearchFlow.bindMore($('#viewDiscover'), mobileSongMore);
mobileSongMore.onclick = async () => {
  if (mobileSongMore.disabled || mobileSongMore.hidden || !mobileSongKeyword) return;
  const request = songRequest;
  delete mobileSongMore.dataset.retry;
  mobileSongMore.disabled = true;
  mobileSongMore.textContent = '正在加载…';
  try {
    const page = mobileSongPage + 1;
    const batch = await E.unifiedSearch(mobileSongKeyword, searchMode, null, page);
    if (request !== songRequest) return;
    const known = new Set(searchRaw.map(trackKey));
    const fresh = batch.filter(t=>{
      const key = trackKey(t);
      if (known.has(key)) return false;
      known.add(key);
      return true;
    });
    mobileSongPage = page;
    searchRaw.push(...fresh);
    if (fresh.length) renderSearchList(true);
    mobileSongMore.hidden = !fresh.length || page >= 30;
    mobileSongMore.textContent = '加载更多歌曲';
  } catch {
    if (request !== songRequest) return;
    mobileSongMore.dataset.retry = 'true';
    mobileSongMore.textContent = '重试加载更多';
  } finally {
    if (request === songRequest) mobileSongMore.disabled = false;
  }
};

async function runSongSearch(q) {
  mobileSongPage = 1;
  mobileSongKeyword = q;
  mobileSongMore.hidden = true;
  mobileSongMore.disabled = false;
  mobileSongMore.textContent = '加载更多歌曲';
  delete mobileSongMore.dataset.retry;
  const request = ++songRequest;
  const mode = searchMode;
  searchRaw = [];
  showPreviews = false;
  $('#searchCountTag').textContent = '';
  $('#searchPlayAllBtn').disabled = true;
  $('#togglePreviewBtn').hidden = true;
  const library = mode === 'all' || mode === 'soda' ? searchLibrary(q, mode === 'soda') : [];
  const display = (results, loading) => {
    if (request !== songRequest) return;
    const seen = new Set();
    searchRaw = [...library, ...results].filter(t => {
      const key = trackKey(t);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (loading && !searchRaw.length) return;
    showPreviews = searchRaw.length > 0 && !searchRaw.some(t => !t.is_preview);
    renderSearchList();
    if (loading) $('#searchCountTag').textContent += ' · 继续搜索中';
    if (mode === 'soda') {
      $('#searchCountTag').textContent = '已导入的汽水歌单 · ' + searchRaw.length + ' 首';
      if (!searchRaw.length) $('#searchList').innerHTML = '<li class="empty-box">暂无匹配。可在「我的」导入汽水歌单后查找。</li>';
    }
  };
  if (mode === 'soda' || (navigator.onLine===false && library.length)) { display([], false); return; }
  loadingRows($('#searchList'),'正在搜索歌曲');
  display([], true);
  let pendingFrame = 0;
  try {
    const rows = await E.unifiedSearch(q, mode, partial => {
      cancelAnimationFrame(pendingFrame);
      pendingFrame = requestAnimationFrame(() => display(partial, true));
    });
    cancelAnimationFrame(pendingFrame);
    display(rows, false);
    if (request === songRequest) mobileSongMore.hidden = !rows.length;
  } catch {
    cancelAnimationFrame(pendingFrame);
    if (request !== songRequest) return;
    if (library.length) display([], false);
    else retryRows($('#searchList'),'暂时无法取得搜索结果',()=>runSongSearch(q));
  }
}

function runSearch() {
  const q = $('#searchInput').value.trim();
  if (!q) { clearSearch(); return; }
  $('#searchInput').blur();
  if (AttuneSearchFlow.playlistLinks(q).length) {
    openLinkImport(q);
    return;
  }
  $('#searchClearBtn').hidden = false;
  $('#viewDiscover').scrollTop = 0;
  store.searchHist = [q, ...store.searchHist.filter(x => x !== q)].slice(0, 12);
  saveStore();
  const playlists = searchScope === 'playlists';
  if (!playlistQuery && $('#searchResultsArea').hidden) returnSection = discoverSection;
  $('#discoverHomeArea').hidden = !playlists;
  $('#searchResultsArea').hidden = playlists;
  if (playlists) {
    ++songRequest;
    playlistQuery = q;
    mobPlazaCat = '全部精选';
    expandCategories(false);
    selectDiscoverSection('plaza', true);
  } else {
    ++playlistRequest;
    playlistQuery = '';
    mobPlazaItems = [];
    selectDiscoverSection('songs');
    runSongSearch(q);
  }
  renderSearchHistory();
}
$('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); runSearch(); });

// ---------------- ENTRY 3: 我的 (Duration Analytics + Playlists Directory + Library) ----------------
function updateMineHeroStats() {
  const totalSec = Math.max(0, Math.floor(store.listenSeconds || 0));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if ($('#mineListenHours')) $('#mineListenHours').textContent = String(hrs);
  if ($('#mineListenMins')) $('#mineListenMins').textContent = String(mins);
  const favCnt = favPlaylist().tracks.length;
  const customCnt = store.playlists.filter(p => !p.system).length;
  const dlCnt = store.downloads.length;
  if ($('#mineSummaryStats')) {
    $('#mineSummaryStats').textContent = `${favCnt} 首收藏 · ${customCnt + 1} 个歌单 · ${dlCnt} 首下载`;
  }
  const mosaic = $('#mineMosaic');
  if (mosaic) {
    const covers = [...favPlaylist().tracks, ...store.history]
      .map(t => t && t.cover_url).filter(Boolean);
    const uniq = [...new Set(covers)].slice(0, 8);
    while (uniq.length < 8) uniq.push(`./radios/${['chinese_classic', 'cantonese', 'night_chill', 'global_pop'][uniq.length % 4]}.jpg`);
    mosaic.innerHTML = uniq.map(u => mobCoverImage(u, true)).join('');
  }
}

function openListeningAnalytics() {
  const totalSec = Math.max(0, Math.floor(store.listenSeconds || 0));
  const hrs = (totalSec / 3600).toFixed(1);
  const artistMap = { ...(store.artistStats || {}) };
  for (const t of [...favPlaylist().tracks, ...store.history]) {
    const a = String((t && t.singers) || '').split(/[\/、,&]/)[0].trim();
    if (a && a !== '未知艺人') artistMap[a] = (artistMap[a] || 0) + 1;
  }
  const topArtists = Object.entries(artistMap).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxA = Math.max(1, ...(topArtists.map(x => x[1])));

  const periods = [
    { key: '清晨 (05-09)', sum: [5,6,7,8].reduce((s, h) => s + (store.hourStats[h] || 0), 0) },
    { key: '白昼 (09-17)', sum: [9,10,11,12,13,14,15,16].reduce((s, h) => s + (store.hourStats[h] || 0), 0) },
    { key: '傍晚 (17-21)', sum: [17,18,19,20].reduce((s, h) => s + (store.hourStats[h] || 0), 0) },
    { key: '深夜 (21-05)', sum: [21,22,23,0,1,2,3,4].reduce((s, h) => s + (store.hourStats[h] || 0), 0) },
  ];
  const maxP = Math.max(1, ...periods.map(p => p.sum));

  $('#analyticsBody').innerHTML = `
    <div class="ana-stats">
      <div class="ana-stat"><b>${hrs}h</b><span>累计聆听</span></div>
      <div class="ana-stat"><b>${favPlaylist().tracks.length}</b><span>红心收藏</span></div>
      <div class="ana-stat"><b>${store.history.length}</b><span>最近听过</span></div>
    </div>
    <div>
      <strong style="font-size:13.5px">偏爱歌手排行</strong>
      ${topArtists.length ? topArtists.map(([name, cnt]) => `
        <div class="ana-bar-row">
          <span class="ana-bar-lbl">${esc(name)}</span>
          <div class="ana-bar-trk"><i style="width:${Math.round(cnt / maxA * 100)}%"></i></div>
          <span class="muted-sm">${cnt}</span>
        </div>`).join('') : '<div class="muted-sm" style="margin-top:6px">多听几首歌后这里将自动生成你的歌手画像</div>'}
    </div>
    <div>
      <strong style="font-size:13.5px">听歌活跃时段</strong>
      ${periods.map(p => `
        <div class="ana-bar-row">
          <span class="ana-bar-lbl">${esc(p.key)}</span>
          <div class="ana-bar-trk"><i style="width:${Math.max(6, Math.round(p.sum / maxP * 100))}%"></i></div>
        </div>`).join('')}
    </div>`;
  $('#analyticsModal').hidden = false;
}
$('#openAnalyticsCard').onclick = openListeningAnalytics;
$('#analyticsCloseBtn').onclick = () => { $('#analyticsModal').hidden = true; };
$('#analyticsBg').onclick = () => { $('#analyticsModal').hidden = true; };

function switchLibTab(tab) {
  activeLibTab = tab || 'playlists';
  openedCustomPlId = '';
  $$('#libTabs [data-lib]').forEach(b => b.classList.toggle('active', b.dataset.lib === activeLibTab));
  renderLibrary();
}
$$('#libTabs [data-lib]').forEach(b => { b.onclick = () => switchLibTab(b.dataset.lib); });

function renderLibrary() {
  $$('#libTabs [data-lib]').forEach(b => b.classList.toggle('active', b.dataset.lib === activeLibTab));
  const plView = $('#libPlaylistsView');
  const trView = $('#libTracksView');
  const ul = $('#libTrackList');
  stopTrackList(ul);
  const jBox = $('#commentLibrary');
  const clearBtn = $('#libClearHistBtn');
  if (clearBtn) clearBtn.hidden = true;
  jBox.hidden = activeLibTab !== 'journal';
  $('#libHeaderCard').hidden = !jBox.hidden;
  if (jBox.hidden) CommentLibrary.hide();
  if (ul) ul.hidden = false;

  if (activeLibTab === 'playlists' && !openedCustomPlId) {
    plView.hidden = false;
    trView.hidden = true;
    const customPls = store.playlists.filter(p => !p.system);
    const fav = favPlaylist();
    if ($('#minePlCountLbl')) $('#minePlCountLbl').textContent = `我的歌单 (${customPls.length + 1})`;
    const box = $('#myPlaylistsList');
    const favCov = (fav.tracks[0] && fav.tracks[0].cover_url) || './radios/chinese_classic.jpg';

    let html = `
      <div class="soda-pl-row" data-open-pl="favorites">
        <div class="spr-cov">
          ${mobCoverImage(favCov)}
          <span class="spr-heart-badge"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg></span>
        </div>
        <div class="spr-info">
          <strong>我喜欢的音乐</strong>
          <small>收藏 · ${fav.tracks.length} 首</small>
        </div>
      </div>`;

    customPls.forEach(p => {
      const cov = p.tracks && p.tracks[0] && p.tracks[0].cover_url;
      const kindLbl = p.kind === 'imported' || String(p.id).startsWith('pl_imp_') ? '导入歌单' : '自建歌单';
      html += `
        <div class="soda-pl-row" data-open-pl="${esc(p.id)}">
          <div class="spr-cov">${mobCoverImage(cov)}</div>
          <div class="spr-info">
            <strong>${esc(p.name)}</strong>
            <small>${kindLbl} · ${(p.tracks || []).length} 首</small>
          </div>
          <button type="button" class="spr-del" data-del-pl="${esc(p.id)}">删除</button>
        </div>`;
    });

    const histCov = (store.history[0] && store.history[0].cover_url) || './radios/night_chill.jpg';
    html += `
      <div class="soda-pl-row" data-jump-lib="history">
        <div class="spr-cov">${mobCoverImage(histCov)}</div>
        <div class="spr-info">
          <strong>最近播放记录</strong>
          <small>历史 · ${store.history.length} 首</small>
        </div>
      </div>`;

    box.innerHTML = html;
    box.querySelectorAll('[data-open-pl]').forEach(row => {
      row.onclick = (e) => {
        if (e.target.closest('[data-del-pl]')) return;
        const pid = row.dataset.openPl;
        if (pid === 'favorites') switchLibTab('favorites');
        else { openedCustomPlId = pid; renderLibrary(); }
      };
    });
    box.querySelectorAll('[data-del-pl]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const pl = store.playlists.find(x => x.id === btn.dataset.delPl);
        if (!pl) return;
        store.playlists = store.playlists.filter(x => x.id !== pl.id);
        saveStore(); updateMineHeroStats(); renderLibrary();
        toast(`已删除歌单「${pl.name}」`);
      };
    });
    const histJump = box.querySelector('[data-jump-lib="history"]');
    if (histJump) histJump.onclick = () => switchLibTab('history');
    return;
  }

  plView.hidden = true;
  trView.hidden = false;

  if (activeLibTab === 'journal') {
    ul.hidden = true;
    CommentLibrary.show();
    return;
  }

  $('#libPlayAllBtn').hidden = false;
  let tracks = [];
  if (activeLibTab === 'playlists' && openedCustomPlId) {
    const pl = store.playlists.find(x => x.id === openedCustomPlId);
    if (!pl) { openedCustomPlId = ''; renderLibrary(); return; }
    $('#libBackToPlsBtn').hidden = false;
    $('#libActiveTitle').textContent = pl.name;
    tracks = pl.tracks || [];
  } else if (activeLibTab === 'favorites') {
    $('#libBackToPlsBtn').hidden = true;
    $('#libActiveTitle').textContent = '我喜欢的音乐';
    tracks = favPlaylist().tracks || [];
  } else if (activeLibTab === 'downloads') {
    $('#libBackToPlsBtn').hidden = true;
    $('#libActiveTitle').textContent = '已下载到本地';
    tracks = store.downloads || [];
  } else if (activeLibTab === 'history') {
    $('#libBackToPlsBtn').hidden = true;
    $('#libActiveTitle').textContent = '最近播放';
    tracks = store.history || [];
    if (clearBtn) clearBtn.hidden = tracks.length === 0;
  }

  $('#libPlayAllBtn').disabled = !tracks.length;
  $('#libActiveMeta').textContent = `${tracks.length} 首曲目`;
  ul.innerHTML = '';
  if (!tracks.length) {
    ul.innerHTML = `<li class="empty-box">当前列表还没有歌曲</li>`;
    $('#libPlayAllBtn').onclick = () => toast('列表暂无歌曲');
    return;
  }
  showTrackList(ul,tracks,idx=>{startQueue(tracks,idx,true);switchTab('player');});
  $('#libPlayAllBtn').onclick = () => { startQueue(tracks, 0, true); switchTab('player'); };
}

$('#libBackToPlsBtn').onclick = () => { openedCustomPlId = ''; renderLibrary(); };
if ($('#libClearHistBtn')) {
  $('#libClearHistBtn').onclick = () => {
    store.history = []; saveStore(); renderLibrary(); toast('已清空播放历史');
  };
}

// Create & Import Playlist Modals
function openNewPlModal(keep = false) {
  $('#newPlSelector').hidden = Boolean(pendingAddTrack);
  if (!keep) $('#newPlInput').value = '';
  $('#newPlModal').hidden = false;
  $('#newPlInput').focus();
}
$('#newPlBtn').onclick = () => {
  pendingAddTrack = null;
  $('#importPlInput').value = '';
  openNewPlModal();
};
$('#newPlCancelBtn').onclick = () => { $('#newPlModal').hidden = true; };
$('#newPlBg').onclick = () => { $('#newPlModal').hidden = true; };
$('#newPlForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#newPlInput').value.trim();
  if (!name) return;
  const id = 'pl_' + Date.now();
  store.playlists.push({ id, name, kind: 'created', system: false, tracks: pendingAddTrack ? [{ ...pendingAddTrack, _alts: undefined }] : [] });
  pendingAddTrack = null;
  saveStore(); updateMineHeroStats();
  $('#newPlModal').hidden = true;
  if (activeTab === 'library') renderLibrary();
  toast(`已创建歌单「${name}」`);
});

let mobileImport = null;
function openLinkImport(text='') {
  $('#newPlModal').hidden = true;
  $('#importPlModal').hidden = false;
  $('#importPlInput').value = text;
  $('#importPlInput').focus();
}
function closeLinkImport() {
  mobileImport?.abort();
  mobileImport = null;
  $('#importPlModal').hidden = true;
  $('#importPlBtn').disabled = $('#importPlInput').disabled = false;
  $('#importPlBtn').textContent = '立即导入';
}
$('#openImportModalBtn').onclick = () => {
  pendingAddTrack = null;
  $('#newPlInput').value = '';
  openLinkImport();
};
$('#linkFromNewTab').onclick = () => openLinkImport($('#importPlInput').value);
$('#createNewTab').onclick = () => $('#newPlInput').focus();
$('#selectLinkTab').onclick = () => $('#importPlInput').focus();
$('#createFromLinkTab').onclick = () => {
  closeLinkImport();
  openNewPlModal(true);
};
$('#newPlInput').onpaste = event => {
  const text = event.clipboardData?.getData('text') || '';
  if (pendingAddTrack || !AttuneSearchFlow.playlistLinks(text).length) return;
  event.preventDefault();
  openLinkImport(text);
};
$('#importPlCancelBtn').onclick = $('#importPlBg').onclick = closeLinkImport;
$('#importPlForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const raw = $('#importPlInput').value.trim();
  if (!raw || mobileImport) { if (!raw) toast('请粘贴歌单分享链接'); return; }
  const links = AttuneSearchFlow.playlistLinks(raw);
  const ctrl = mobileImport = new AbortController();
  $('#importPlBtn').disabled = $('#importPlInput').disabled = true;
  try {
    const result = await AttuneSearchFlow.importMany(links.length ? links : [raw],
      link=>E.importAnyPlaylist(link),
      res=>{
        const id = 'pl_imp_' + Date.now() + '_' + store.playlists.length;
        store.playlists.push({id, name:res.name || '导入歌单', kind:'imported', system:false, tracks:res.tracks});
        saveStore();
        updateMineHeroStats();
        if (activeTab==='library') renderLibrary();
        return id;
      },
      (i,n)=>{ $('#importPlBtn').textContent='正在读取 '+i+' / '+n; }, ctrl.signal);
    if (ctrl.signal.aborted) return;
    if (result.failed.length) {
      $('#importPlInput').value = result.failed.join('\n');
      toast(result.saved.length ? '已保存 '+result.saved.length+' 张，保留未成功的链接供重试' : result.message || '读取失败，请确认歌单公开可见');
      return;
    }
    $('#importPlInput').value = '';
    closeLinkImport();
    activeLibTab = 'playlists';
    openedCustomPlId = result.saved.length === 1 ? result.saved[0] : null;
    switchTab('library');
    toast('已导入 '+result.saved.length+' 张歌单');
  } finally {
    if (mobileImport === ctrl) {
      mobileImport = null;
      $('#importPlBtn').disabled = $('#importPlInput').disabled = false;
      $('#importPlBtn').textContent = '立即导入';
    }
  }
});

function openAddToPlModal(t) {
  if (!t) return;
  pendingAddTrack = t;
  $('#addToPlTitle').textContent = `收藏《${t.song_name}》`;
  const box = $('#addToPlList');
  box.innerHTML = store.playlists.map(p => `
    <button type="button" class="pick-pl-item" data-pick-pl="${esc(p.id)}">
      <span>${esc(p.name)}</span>
      <small class="muted-sm">${(p.tracks || []).length} 首</small>
    </button>`).join('');
  box.querySelectorAll('[data-pick-pl]').forEach(btn => {
    btn.onclick = () => {
      const pl = store.playlists.find(x => x.id === btn.dataset.pickPl);
      if (pl && pendingAddTrack) {
        if (!pl.tracks.some(x => trackKey(x) === trackKey(pendingAddTrack))) {
          pl.tracks.unshift({ ...pendingAddTrack, _alts: undefined });
          saveStore(); syncFavUI(); updateMineHeroStats();
          toast(`已收藏至「${pl.name}」`);
        } else {
          toast(`已在「${pl.name}」中`);
        }
      }
      pendingAddTrack = null;
      $('#addToPlModal').hidden = true;
    };
  });
  $('#addToPlModal').hidden = false;
}
$('#addToPlCloseBtn').onclick = () => { pendingAddTrack = null; $('#addToPlModal').hidden = true; };
$('#addToPlBg').onclick = () => { pendingAddTrack = null; $('#addToPlModal').hidden = true; };
$('#addToPlNewBtn').onclick = () => { $('#addToPlModal').hidden = true; openNewPlModal(); };

// ---------------- Playback Engine, Vertical Swipe & Quality/Source Switching ----------------
let playSpeed = Number(localStorage.getItem('attune_mob_spd') || 1) || 1;
function applySpeed(s) {
  playSpeed = s; audioDirect.playbackRate = s;
  localStorage.setItem('attune_mob_spd', String(s));
  $$('#speedBtns button').forEach(b => {
    const active = Number(b.dataset.spd) === s;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}
$$('#speedBtns button').forEach(b => { b.onclick = () => { applySpeed(Number(b.dataset.spd)); syncMobPlayQualUI(); toast(`播放倍速：${b.dataset.spd}x`); }; });
applySpeed(playSpeed);

const MOB_PQ_LABELS = { standard: '标准', high: '极高', lossless: '无损', hires: 'Hi-Res', unknown: '待确认' };
let currentStream = null;
let pendingRecording = null;
let lastQualityChange = '';
let deferredPlaybackStart = null;
let mediaOperation = null;
let selectedSource = null;
let stallTimer = 0, recoveredOnce = false;
function clearStallWatch() {
  clearTimeout(stallTimer);
  stallTimer = 0;
}

function qualityDescription(stream) {
  if (!stream) return '尚未加载音频';
  const parts = [stream.codec?.toUpperCase() || MOB_PQ_LABELS[stream.quality] || '待确认'];
  if (stream.bitDepth) parts.push(stream.bitDepth + ' bit');
  if (stream.sampleRate) parts.push(stream.sampleRate / 1000 + ' kHz');
  if (stream.channels) parts.push(stream.channels === 2 ? '双声道' : stream.channels === 1 ? '单声道' : stream.channels + ' 声道');
  if (stream.bitrate) parts.push((stream.estimated ? '约 ' : '标称 ') + stream.bitrate + ' kbps');
  return parts.join(' · ');
}

function syncMobPlayQualUI() {
  const live = currentStream;
  AttuneComparison.visible(Boolean(live && !live.local));
  const label = live ? MOB_PQ_LABELS[live.quality] || '待确认' : '音质';
  for (const btn of [$('#npPlayQualBtn'), $('#carQualBtn')]) {
    btn.dataset.quality = live?.quality || '';
    btn.classList.toggle('is-hires', live?.verifiedLossless === true);
    btn.textContent = label;
    btn.title = qualityDescription(live);
    btn.setAttribute('aria-label', '播放音质，' + btn.title);
  }
  $('#mobLiveQuality').textContent = live ? qualityDescription(live) : '播放后显示实际音频信息';
  const detail = live?.local ? '本地文件' : live?.observed ? '播放流' : '音源探测';
  const actual = live ? [live.sourceLabel, detail, label, playSpeed + '×'].filter(Boolean).join(' · ') + '。' : '';
  const lower = live && !matchesQuality(live, mobPlayQual) &&
    (!live.quality || live.quality === 'unknown' || Object.keys(MOB_PQ_LABELS).indexOf(live.quality) < Object.keys(MOB_PQ_LABELS).indexOf(mobPlayQual));
  $('#mobQualityHint').textContent = actual + '在线优先' + MOB_PQ_LABELS[mobPlayQual] +
    (lower ? live.quality === 'unknown' ? '，当前规格未确认' : '，当前低于所选档位' : '') +
    (lastQualityChange ? '。' + lastQualityChange : '');
  $$('#mobPlayQualSeg [data-mpq], #mobPlayQualModal [data-pick-pq]').forEach(button => {
    const active = (button.dataset.mpq || button.dataset.pickPq) === mobPlayQual;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function matchesQuality(stream, tier) {
  return stream.quality === tier || (tier === 'lossless' && stream.quality === 'hires');
}

function beginMediaOperation() {
  clearStallWatch();
  mediaOperation?.abort();
  mediaOperation = new AbortController();
  $('#npPlayBtn').classList.add('loading');
  $('#stbCenterBtn').setAttribute('aria-busy', 'true');
  return mediaOperation;
}

function endMediaOperation(job) {
  job?.settled?.();
  if (mediaOperation !== job) return;
  mediaOperation = null;
  $('#npPlayBtn').classList.remove('loading');
  $('#stbCenterBtn').removeAttribute('aria-busy');
}

// A successful metadata event does not guarantee that playback will start.
// Some WebViews leave the play promise pending indefinitely after a disconnect.
function playWithDeadline(job) {
  return new Promise((resolve, reject) => {
    const finish = (error) => {
      clearTimeout(timer);
      job?.signal.removeEventListener('abort', fail);
      audioDirect.removeEventListener('error', fail);
      if (error) reject(error); else resolve();
    };
    const fail = () => finish(new Error('播放超时或中断'));
    const timer = setTimeout(fail, 8000);
    if (job?.signal.aborted) return fail();
    audioDirect.addEventListener('error', fail, {once:true});
    job?.signal.addEventListener('abort', fail, {once:true});
    try { Promise.resolve(audioDirect.play()).then(() => finish(), finish); }
    catch (error) { finish(error); }
  });
}

// The Android bridge already inspected these bytes. A slow reply should not
// postpone decoder startup on a normal skip. Quality swaps and upgrades must
// still await the actual format before replacing an existing stream.
async function observePlaybackFormat(url, stream, job) {
  let timer;
  try {
    const probe = await Promise.race([
      Native.audioRouteFormat({url}),
      new Promise(resolve => { timer=setTimeout(()=>resolve(null), 180); }),
    ]);
    if (probe?.contentType && !job.signal.aborted && mediaOperation===job) {
      Object.assign(stream, E.describeStream({ext:stream.ext, probe}, audioDirect.duration),
        {observed:true,prefixBytes:Number(probe.prefixBytes)||0});
    }
  } catch { /* Older native builds expose only the initial probe. */ }
  finally { clearTimeout(timer); }
}

// Prefer an opaque same-origin stream on Android. Route setup is optional
// on the web or during app upgrades; never buffer a whole track as base64.
async function openPlaybackStream(stream, position, job, startBeforeFormat = false) {
  const direct = stream.effectiveUrl || stream.url;
  if (!stream.local && /^https?:\/\//i.test(direct) && Native?.openAudioRoute) {
    let timeout;
    try {
      const route = await Promise.race([
        Native.openAudioRoute({url:direct, ticket:stream.prefixId}),
        new Promise(resolve => { timeout=setTimeout(()=>resolve(null), 1200); }),
      ]);
      if (job.signal.aborted) throw new DOMException('已取消','AbortError');
      if (route?.url) {
        await loadMediaSource(route.url,position,job,audioDirect,stream);
        if (Native.audioRouteFormat && !job.signal.aborted) {
          const format = observePlaybackFormat(route.url,stream,job);
          if (startBeforeFormat) job.format = format;
          else await format;
        }
        return;
      }
    } catch (e) {
      // A stalled CDN should not cost two consecutive decoder timeouts for
      // the same URL. Immediate bridge/HTTP failures still get direct playback.
      if (job.signal.aborted || e.code === 'PREVIEW' || e.code === 'LOAD_TIMEOUT') throw e;
    } finally { clearTimeout(timeout); }
  }
  if (job.signal.aborted) throw new DOMException('已取消','AbortError');
  return loadMediaSource(direct,position,job,audioDirect,stream);
}

function loadMediaSource(url, position, job, element = audioDirect, stream = null) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timer);
      element.removeEventListener('loadedmetadata', ready);
      element.removeEventListener('error', failed);
      job.signal.removeEventListener('abort', failed);
    };
    const failed = () => {
      cleanup();
      if (job.signal.aborted) return reject(new DOMException('已取消','AbortError'));
      const code = element.error?.code;
      const message = code===3 ? '解码失败' : code===4 ? '音频地址或格式不可用' : code===2 ? '网络连接中断' : '音频加载超时';
      reject(Object.assign(new Error(message),{code:code || 'LOAD_TIMEOUT'}));
    };
    const ready = () => {
      cleanup();
      const duration = element.duration;
      if (element === audioDirect && !stream?.local && E.truncatedAudio(curTrack(),duration,stream?.recording)) {
        reject(Object.assign(new Error('音源仅返回片段'),{code:'PREVIEW'}));
        return;
      }
      if (position > 0 && position < duration - .5) {
        try { element.currentTime = position; } catch {}
      }
      resolve();
    };
    const timer = setTimeout(failed, 5500);
    job.signal.addEventListener('abort', failed, { once: true });
    element.addEventListener('error', failed);
    element.addEventListener('loadedmetadata', ready);
    element.src = url;
    element.playbackRate = element === audioDirect ? playSpeed : 1;
    element.load();
  });
}

async function switchStream(alt = null) {
  const cur = curTrack();
  if (!cur) return;
  // Resolutions can supersede one another. Once the audio element itself is
  // being swapped, finish the seek (or rollback) before taking a new snapshot.
  if (mediaOperation?.commit) {
    await mediaOperation.commit;
    if (curTrack() !== cur) return;
  }
  const job = beginMediaOperation();
  const previous = currentStream;
  const locked = !alt && AttuneComparison.locked;
  const candidate = alt || (locked ? previous?.recording : selectedSource);
  const tier = mobPlayQual;
  const active = () => !job.signal.aborted && cur === curTrack();
  const report = (message, candidate) => {
    if (!alt) AttuneComparison.note(tier,candidate,'未切换 · ' + message);
    lastQualityChange = message; toast(message);
  };
  const format = stream => [stream?.codec,stream?.bitDepth,stream?.sampleRate,stream?.channels].join('/');
  const samePcm = stream => Boolean(previous?.pcmTag && stream.pcmTag && previous.pcmTag === stream.pcmTag &&
    ['codec','sampleRate','bitDepth','channels','frames'].every(key=>previous[key] === stream[key]));
  const matches = stream => locked ? stream.quality === tier : matchesQuality(stream,tier);
  let replaced = false, position = 0, resume = false;
  try {
    if (locked && !candidate?.id) {report('无法确认当前版本，保留原音频'); return;}
    const stream = await E.resolvePlayable(candidate || cur, { quality: tier, matchTier: !alt, exactSource: Boolean(candidate), signal: job.signal });
    if (!active()) return;
    const comparable = previous?.pcmTag && stream.pcmTag;
    const sameFormat = previous && ['codec','sampleRate','bitDepth','channels','frames','quality'].every(k=>previous[k] === stream[k]);
    const sameId = stream.recording?.id && previous?.recording?.id ? stream.recording.id === previous.recording.id : null;
    if (locked && !sameId) {
      report('无法确认是同一曲目，保留原音频',stream);
      return;
    }
    if (samePcm(stream)) {
      report('FLAC 音频标识相同，已保留原音频',stream);
      return;
    }
    const comparablePrefix = previous?.prefixTag && stream.prefixTag;
    if (!comparable && sameFormat && (!comparablePrefix || previous.prefixTag===stream.prefixTag) &&
        (stream.effectiveUrl || stream.url) === (previous.effectiveUrl || previous.url)) {
      report('播放地址未变，内容未确认，保留原音频',stream);
      return;
    }
    if (!alt && previous && !matches(stream)) {
      report('未匹配到' + MOB_PQ_LABELS[tier] + '，已保留原音频',stream);
      return;
    }
    // Sample the position after resolving so the old stream can keep playing.
    position = audioDirect.currentTime || retryPosition;
    resume = !audioDirect.paused || Boolean(alt && (!previous || !$('#playbackNotice').hidden));
    replaced = true;
    job.commit = new Promise(resolve => { job.settled = resolve; });
    await openPlaybackStream(stream, position, job);
    if (!active()) return;
    if (!alt && previous && !matches(stream)) {
      throw new Error('播放流已降级');
    }
    if (resume) await playWithDeadline(job);
    if (!active()) return;
    currentStream = stream;
    lastQualityChange = previous && stream.quality !== previous.quality ?
      '本次切换 · ' + (MOB_PQ_LABELS[previous.quality] || '待确认') + ' → ' + (MOB_PQ_LABELS[stream.quality] || '待确认') : '';
    if (!alt && previous) {
      const relation = AttuneComparison.relation(format(previous),format(stream),previous.observed && stream.observed,sameId,{
        same_audio:samePcm(stream), different_audio:previous.pcmTag && stream.pcmTag && !samePcm(stream),
        same_prefix:previous.prefixTag && previous.prefixTag===stream.prefixTag,
      });
      AttuneComparison.note(tier,stream,relation);
      lastQualityChange = relation;
    } else if (alt) {
      AttuneComparison.reset();
      AttuneComparison.note(stream.quality,stream,stream.observed ? '实播 · 手动换源' : '探测 · 手动换源');
    }
    recoveredOnce = false;
    if (alt) selectedSource = alt;
    cur._resolvedSource = stream.sourceLabel;
    updateNowPlayingUI(cur);
    followPlayingRecording();
    reportPlayback();
    toast(stream.sourceLabel + ' · ' + qualityDescription(stream));
  } catch {
    if (!active()) return;
    if (previous && replaced) {
      try {
        await openPlaybackStream(previous, position, job);
        if (resume && active()) await playWithDeadline(job);
      } catch {
        if (!active()) return;
        currentStream = null;
        audioDirect.removeAttribute('src');
        audioDirect.load();
      }
    } else if (replaced) {
      audioDirect.removeAttribute('src');
      audioDirect.load();
    }
    if (active()) report(currentStream ? (locked ? '当前版本未能取得所选档位，已保留原音频' : '切换失败，已保留原音频') : '音源暂不可用，请换源');
  } finally {
    if (active()) {
      syncMobPlayQualUI();
      if (replaced && previous && currentStream === previous) syncLyrics(activeAudio.currentTime || 0, true);
    }
    endMediaOperation(job);
    if (active()) scheduleNextAudio();
  }
}

function setMobPlayQual(tier) {
  if (!['standard', 'high', 'lossless', 'hires'].includes(tier)) return;
  if (tier !== mobPlayQual) { discardNextAudio(); scheduleNextAudio(); }
  mobPlayQual = tier;
  localStorage.setItem('attune_mob_play_qual', tier);
  syncMobPlayQualUI();
  $('#mobPlayQualModal').hidden = true;
  if (currentStream?.local && (curTrack()?.localUri || matchesQuality(currentStream,tier))) {
    toast('本地文件保持原音质，偏好对在线播放生效'); return;
  }
  if (currentStream?.quality === tier && !mediaOperation) {
    toast('当前已是' + MOB_PQ_LABELS[tier] + ' · ' + qualityDescription(currentStream)); return;
  }
  if (currentStream) { toast('正在查找' + MOB_PQ_LABELS[tier] + '版本…'); return switchStream(); }
  if (mediaOperation) return playAt(qIdx, true, retryPosition);
  toast('在线播放将优先使用' + MOB_PQ_LABELS[tier]);
}

syncMobPlayQualUI();
$('#npPlayQualBtn').onclick = () => { $('#mobPlayQualModal').hidden = false; };
$('#mobPlayQualBg').onclick = () => { $('#mobPlayQualModal').hidden = true; };
$('#mobPlayQualCancelBtn').onclick = () => { $('#mobPlayQualModal').hidden = true; };
$$('#mobPlayQualModal [data-pick-pq]').forEach(b => { b.onclick = () => setMobPlayQual(b.dataset.pickPq); });
$$('#mobPlayQualSeg [data-mpq]').forEach(b => { b.onclick = () => setMobPlayQual(b.dataset.mpq); });

// Audio Source Switcher
let mobAltSrcSeq = 0;
async function openMobSwitchSourceModal() {
  reconnectSong = null;
  const cur = curTrack();
  if (!cur) { toast('请先播放一首歌曲'); return; }
  if ($('#playerMoreModal')) $('#playerMoreModal').hidden = true;
  const modal = $('#mobAltSrcModal');
  const listEl = $('#mobAltSrcList');
  if ($('#mobAltSrcTitle')) $('#mobAltSrcTitle').textContent = `切换音源 · ${cur.song_name}`;
  listEl.innerHTML = `<div class="muted-sm" style="text-align:center;padding:14px"><span class="spin"></span>正在匹配其他平台版本…</div>`;
  modal.hidden = false;
  const seq = ++mobAltSrcSeq;
  try {
    const alts = await E.findTrackAlternatives(cur);
    if (seq !== mobAltSrcSeq || curTrack() !== cur || modal.hidden) return;
    if (!alts || !alts.length) {
      listEl.innerHTML = `<div class="muted-sm" style="text-align:center;padding:14px">暂无其他可用平台音源</div>`;
      return;
    }
    listEl.innerHTML = '';
    const curSrc = cur._resolvedSource || cleanMobSourceBadge(cur);
    alts.forEach(alt => {
      const plat = cleanMobSourceBadge(alt) || alt.sourceLabel || alt.source;
      const isCur = Boolean(curSrc && plat === curSrc && alt.versionTag === '正式原版');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mob-dl-src-item' + (isCur ? ' selected' : '');
      const subParts = [alt.album && alt.album !== '单曲' ? alt.album : '', alt.duration && alt.duration !== '—' ? alt.duration : '', alt.versionTag || '正式原版'].filter(Boolean);
      btn.innerHTML = `
        <span class="mob-src-radio"></span>
        <div class="mob-src-main">
          <div class="mob-src-title">${esc(alt.song_name)} — ${esc(alt.singers)}</div>
          <div class="mob-src-sub">${esc(subParts.join(' · '))}</div>
        </div>
        <div class="mob-src-tags">
          <span class="mob-src-pill plat">${sourceEmblem(plat, false)}${esc(plat)}</span>
        </div>`;
      btn.onclick = () => switchMobileAudioSource(alt);
      listEl.appendChild(btn);
    });
  } catch {
    if (seq === mobAltSrcSeq) listEl.innerHTML = `<div class="muted-sm" style="text-align:center;padding:14px">音源检索超时</div>`;
  }
}

async function switchMobileAudioSource(alt) {
  const cur = curTrack();
  if (!cur || !alt) return;
  $('#mobAltSrcModal').hidden = true;
  const plat = cleanMobSourceBadge(alt) || alt.sourceLabel || '新音源';
  toast('正在切换至' + plat + '…');
  return switchStream(alt);
}
$('#npSwitchSrcBtn').onclick = openMobSwitchSourceModal;
if ($('#pmoreSwitchSrcBtn')) $('#pmoreSwitchSrcBtn').onclick = openMobSwitchSourceModal;
if ($('#carSwitchSrcBtn')) $('#carSwitchSrcBtn').onclick = openMobSwitchSourceModal;
$('#mobAltSrcBg').onclick = () => { $('#mobAltSrcModal').hidden = true; };
$('#mobAltSrcCloseBtn').onclick = () => { $('#mobAltSrcModal').hidden = true; };

function curTrack() { return (qIdx >= 0 && qIdx < queue.length) ? queue[qIdx] : null; }

// A single plan drives the Next button, metadata and byte cache. Commit the
// whole shuffle window so sliding it never throws away the remaining draws.
// Keep five prepared recordings across consecutive skips. The native reader
// also retains five prefixes, but opens at most three network reads at once.
const AUDIO_WINDOW = 5;
const ADDRESS_CONCURRENCY = 3;
let upcomingDraw = null;
function drawUpcoming(committed = []) {
  const indices = committed.slice();
  while (indices.length < Math.min(AUDIO_WINDOW, queue.length-1)) {
    const blocked = [qIdx,...indices].sort((a,b)=>a-b);
    let n = Math.floor(Math.random() * (queue.length - blocked.length));
    for (const i of blocked) if (n>=i) n++;
    indices.push(n);
  }
  return {list:queue, index:qIdx, size:queue.length, indices};
}
function upcomingQueueIndex(manual = false) {
  if (queue.length < 2 || qIdx < 0 || (!manual && repeatMode === 'one')) return -1;
  if (shuffleOn) {
    if (upcomingDraw?.list !== queue || upcomingDraw.index !== qIdx || upcomingDraw.size !== queue.length)
      upcomingDraw = drawUpcoming();
    return upcomingDraw.indices[0];
  }
  if (!manual && repeatMode === 'off' && qIdx + 1 === queue.length) return -1;
  return (qIdx + 1) % queue.length;
}

let nextAddresses = [], nextAudioTimer = 0, refreshedAddressFor = -1, prefixSequence = 0;
const NEXT_AUDIO_TTL = 150000;
function upcomingTracks() {
  const next = upcomingQueueIndex();
  if (next<0 || !queue[next]) return [];
  if (shuffleOn) return upcomingDraw.indices.map(i=>queue[i]);
  const tracks = [];
  for (let i=next; tracks.length<AUDIO_WINDOW; i++) {
    if (i===queue.length && repeatMode!=='all') break;
    const index=i%queue.length;
    if (index===qIdx) break;
    tracks.push(queue[index]);
  }
  return tracks;
}

// Tapping another row rebuilds the queue with fresh objects. Reuse a ticket
// only if the actual recording (including the provider's IDs) survived.
function sameQueueRecording(a,b) {
  return a===b || !!(a && b && trackKey(a)===trackKey(b) &&
    (a.id || a.qqMid || a.neteaseId || a.kugouHash || a.rid || a.miguContentId || a.qqSongId) &&
    ['source','id','qqMid','qqSongId','neteaseId','kugouHash','kugou320Hash','kugouSqHash',
     'rid','miguContentId','miguCopyrightId','duration_sec','duration','is_preview','localUri']
      .every(k=>a[k]===b[k]));
}
function preparedRecording(track) {
  return nextAddresses.find(slot=>freshAddress(slot) && sameQueueRecording(slot.track,track))
    ?.stream?.recording || track;
}
async function requestPrefix(slot, url) {
  const ticket = Date.now().toString(36) + '-' + (++prefixSequence);
  const signal=slot.controller.signal;
  const cancel=()=>Native.discardAudioPrefix?.({ticket}).catch(()=>{});
  signal.addEventListener('abort',cancel,{once:true});
  slot.dropPrefix=()=>{ signal.removeEventListener('abort',cancel); cancel(); };
  slot.ticket.prefixId=ticket;
  const status=await Native.warmAudioPrefix({url,ticket});
  if (signal.aborted || slot.ticket.prefixId!==ticket) return;
  // Very short lifetimes expire natively. Skip stale tickets on handoff,
  // but don't continuously refresh them during a long recording.
  if (status?.bytes && status.ttlMs>=0) slot.expires=Date.now()+status.ttlMs;
  return status;
}
function warmPrefix(slot) {
  if (slot.stream) {
    // A format fallback or cross-platform winner needs its own bytes. This
    // also runs on resume if validation completed during a seek or pause.
    const url=slot.stream.effectiveUrl || slot.stream.url;
    if ((!slot.ticket.prefixId || (url!==slot.ticket.prefixUrl && url!==slot.prefix.url)) && /^https?:\/\//i.test(url)) {
      slot.dropPrefix?.();
      slot.expires=0;
      slot.ticket.prefixUrl=url;
      requestPrefix(slot,url).catch(()=>{});
      slot.stream.prefixId=slot.ticket.prefixId;
    }
    return;
  }
  const url = slot.ticket.prefixUrl;
  if (!url || slot.ticket.prefixId || !Native?.warmAudioPrefix || !Native.openAudioRoute) return;
  // The bridge resolves on the first usable chunk, not on completion of the
  // whole speculative read. On older clients the result has no byte count.
  requestPrefix(slot,url).then(status=>{
    if (!status || !nextAddresses.includes(slot) || slot.controller.signal.aborted) return;
    slot.prefix=status;
    validatePrepared(slot);
  }).catch(()=>{});
}
function validatePrepared(slot) {
  if (!slot.prefix || slot.resolution || !canWarmAudio()) return;
  // Run the ordinary version, preview and format checks before a skip. Its
  // native probe reads the prepared header locally. A skip during validation
  // joins the same promise, and a failed background lookup never skips music.
  const {track,tier,ticket,controller:{signal}}=slot;
  slot.resolution=E.resolvePlayable(track,{quality:tier,signal,ticket}).then(stream=>{
    if (signal.aborted || !stream?.url) return null;
    slot.stream={...stream,prepared:true,prefixId:ticket.prefixId};
    if (nextAddresses.includes(slot) && canWarmAudio()) {
      warmPrefix(slot);
      // A queue row can be an import. Bind both caches to the resolved ID.
      if (stream.recording && (mobileLyricKey(track)!==mobileLyricKey(stream.recording) ||
          mobileCommentKey(track)!==mobileCommentKey(stream.recording))) warmMobileQueue();
    }
    return slot.stream;
  }).catch(error=>{
    slot.failed=true;
    slot.error=error;
    return null;
  });
}
function discardNextAudio() {
  clearTimeout(nextAudioTimer);
  nextAudioTimer = 0;
  nextAddresses.forEach(slot=>slot.controller.abort());
  nextAddresses = [];
}
// On Android the player can continue with the screen off. The page's normal
// artwork policy is visibility-based and must not evict this audio window.
let waitingForPlay = null, warmupDeferred = false;
function canWarmQueue() {
  if (!document.hidden) return AttuneTimeline.canPrefetch();
  const net=navigator.connection;
  return !!Native?.warmAudioPrefix && !activeAudio.paused && navigator.onLine!==false &&
    !net?.saveData && !['slow-2g','2g'].includes(net?.effectiveType) &&
    !matchMedia('(prefers-reduced-data: reduce)').matches;
}
function canWarmAudio() {
  if (mediaOperation || stallTimer || !canWarmQueue()) return false;
  if (!currentStream) return waitingForPlay && waitingForPlay===curTrack() && Native?.warmAudioPrefix;
  return !activeAudio.paused && !activeAudio.ended && activeAudio.readyState >= 3;
}
function scheduleNextAudio() {
  if (nextAudioTimer || (!currentStream && !waitingForPlay)) return;
  nextAudioTimer = setTimeout(prepareNextAddress,20);
}
function freshAddress(slot, horizon=0, scheduling=false) {
  const expires=scheduling && slot.expires-slot.started<30000 ? Infinity : slot.expires;
  return slot.tier===mobPlayQual &&
    Date.now()+horizon<Math.min(slot.started+NEXT_AUDIO_TTL,expires || Infinity);
}
function audioPlan() {
  const next=upcomingTracks();
  return waitingForPlay ? [waitingForPlay,...next.slice(0,AUDIO_WINDOW-1)] : next;
}
function prepareNextAddress() {
  nextAudioTimer = 0;
  warmupDeferred = !canWarmAudio();
  if (warmupDeferred) return;
  const planned = audioPlan();
  nextAddresses = nextAddresses.filter(slot=>{
    if (planned.includes(slot.track) && freshAddress(slot,0,true)) return true;
    slot.controller.abort();
    return false;
  });
  for (const slot of nextAddresses) if (slot.settled && !slot.failed) {
    warmPrefix(slot);
    validatePrepared(slot);
  }
  // Slow providers must not consume all foreground HTTP connections.
  // Completing a lookup (or handing it to the resolver) wakes this pump.
  if (nextAddresses.filter(slot=>!slot.settled).length >= ADDRESS_CONCURRENCY) return;
  for (const track of planned) {
    if (track.localUri || track.is_preview || nextAddresses.some(slot=>sameQueueRecording(track,slot.track)) ||
        store.downloads.some(d=>d.localUri && d.id && d.id===track.id && d.source===track.source)) continue;
    const slot = {track,tier:mobPlayQual,started:Date.now(),controller:new AbortController()};
    nextAddresses.push(slot);
    prepareSlot(slot);
    // Stagger outstanding lookups. A quick reply advances the queue early.
    if (nextAddresses.length<planned.length) nextAudioTimer = setTimeout(prepareNextAddress,70);
    break;
  }
}
async function prepareSlot(slot) {
  const {track,tier,controller:{signal}} = slot;
  try {
    slot.ticket = E.prepareAddress(track,tier,signal);
    if (slot.ticket && Native?.warmAudioPrefix && Native.openAudioRoute) {
      // Join the still-pending lookup. A slow primary must not defer the
      // search for another recording until its entire socket budget expires.
      const hedge = setTimeout(()=>{
        if (signal.aborted || !nextAddresses.includes(slot) || !canWarmAudio()) return;
        // Share only the promise. The address task mutates its ticket on
        // completion and must not replace our new prefix URL after a win.
        slot.ticket={...slot.ticket};
        slot.prefix={bytes:0};
        slot.settled=true;
        validatePrepared(slot);
        scheduleNextAudio();
      },650);
      try { await slot.ticket.result; } finally { clearTimeout(hedge); }
      // The resolver owns this slot now. A late primary may not overwrite
      // the selected alternative, even if it returns a valid address.
      if (slot.resolution) return;
    } else await slot.ticket?.result;
    if (!slot.ticket?.prefixUrl && nextAddresses.includes(slot) && canWarmAudio()) {
      const previous = slot.ticket;
      slot.ticket = null;
      slot.ticket = await E.prepareAlternateAddress(track,tier,signal,previous);
      await slot.ticket?.result;
    }
  } catch { /* A failed warmup never marks the recording unplayable. */ }
  slot.settled = true;
  slot.failed = !slot.ticket?.prefixUrl;
  if (!nextAddresses.includes(slot)) return;
  if (slot.failed && Native?.warmAudioPrefix && Native.openAudioRoute) {
    // The cheap first candidate can miss a viable encoding. Give the normal
    // resolver time to find it before the user reaches this queue entry.
    slot.ticket={};
    slot.prefix={bytes:0};
    slot.failed=false;
  }
  clearTimeout(nextAudioTimer);
  prepareNextAddress();
}
function takeNextAudio(track, signal) {
  let ticket;
  const planned = upcomingTracks();
  nextAddresses = nextAddresses.filter(slot=>{
    const original=slot.track;
    if (!slot.failed && freshAddress(slot)) {
      if (!ticket && sameQueueRecording(original,track) && slot.ticket) {
        ticket={...slot.ticket,release:()=>slot.controller.abort()};
        if (slot.resolution) ticket.join=async()=>{
          const stream=await slot.resolution;
          // An already-failed slot is discarded by the outer guard. A failure
          // *after* joining must not burn a second full resolver deadline.
          if (slot.error) throw slot.error;
          return stream;
        };
        signal.addEventListener('abort',ticket.release,{once:true});
        return false;
      }
      const retained=planned.find(t=>sameQueueRecording(t,original));
      if (retained) { slot.track=retained; return true; }
    }
    slot.controller.abort();
    return false;
  });
  return ticket;
}
function resetUpcoming() {
  upcomingDraw = null;
  discardNextAudio();
  scheduleNextAudio();
  if (currentStream && !activeAudio.paused) warmMobileQueue();
}
function refreshWarmup() {
  if (!canWarmAudio()) {
    stopMetadataWarmup();
    if (navigator.onLine===false || navigator.connection?.saveData ||
        matchMedia('(prefers-reduced-data: reduce)').matches) discardNextAudio();
    else warmupDeferred=true;
    return;
  }
  scheduleNextAudio();
  warmMobileQueue();
}
document.addEventListener('visibilitychange', refreshWarmup);
window.addEventListener('offline', refreshWarmup);
window.addEventListener('online', refreshWarmup);
navigator.connection?.addEventListener?.('change',refreshWarmup);
window.matchMedia('(prefers-reduced-data: reduce)').addEventListener?.('change',refreshWarmup);

function persistQueueSnapshot() {
  if (!queue.length) return;
  const start = Math.max(0, qIdx - 15);
  saveJSON('attune_mob_last_queue_v1', {
    idx: Math.max(0, qIdx - start),
    tracks: queue.slice(start, start + 50).map(t => ({ ...t, _alts: undefined })),
  });
}

function startQueue(list, idx = 0, autoPlay = true, position = 0) {
  queue = (list || []).map(t => ({ ...E.mobileRecording(t) }));
  playAt(idx, autoPlay, position);
}

function localStream(track) {
  const uri = track.localUri;
  if (!uri || !window.Capacitor?.convertFileSrc) return null;
  // Only accept native Download/Attune records. Do not route arbitrary file
  // paths received in a playlist or through device sync through the bridge.
  const saved = store.downloads.find(d => d.localUri === uri && trackKey(track) === trackKey(d));
  if (!saved) return null;
  if (!/^content:\/\/media\/[^/]+\/downloads\/\d+$/.test(uri) &&
      !/^file:\/\/\/storage\/[^/]+\/(?:\d+\/)?(?:Download\/Attune|Android\/data\/io\.github\.fueryang0624\.attune\/files\/Download)\/[^/]+$/.test(uri)) return null;
  const spec = {...saved.downloadSpec};
  if (!spec.verifiedLossless && ['hires', 'lossless'].includes(spec.quality)) spec.quality = 'unknown';
  return { ...spec, url: window.Capacitor.convertFileSrc(uri), sourceLabel: '本地', local: true };
}

// An implicit download match can be an older MP3. For premium preferences
// give the same recording a short upgrade window, always retaining local
// playback offline, on timeout, or when no better original is available.
async function upgradeCachedAudio(track, local, signal) {
  const tier = mobPlayQual;
  if (navigator.onLine === false || !['lossless','hires'].includes(tier) || matchesQuality(local,tier)) return local;
  const search = new AbortController();
  const cancel = () => search.abort();
  signal.addEventListener('abort', cancel, {once:true});
  const timer = setTimeout(cancel, 2800);
  try {
    const found = await Promise.race([
      E.resolvePlayable(track,{quality:tier, signal:search.signal}),
      new Promise(resolve => search.signal.addEventListener('abort',()=>resolve(null),{once:true})),
    ]);
    if (found?.verifiedLossless && (found.quality === tier || !local.verifiedLossless)) return found;
  } catch { /* Keep the downloaded version available. */ }
  finally {
    clearTimeout(timer);
    signal.removeEventListener('abort',cancel);
    cancel();
  }
  return local;
}

async function playAt(idx, autoPlay = true, position = 0, failedStream = null) {
  if (idx < 0 || idx >= queue.length) return;
  const pendingDraw = shuffleOn && upcomingDraw?.list===queue && upcomingDraw.index===qIdx &&
    upcomingDraw.size===queue.length && upcomingDraw.indices[0]===idx ? upcomingDraw.indices.slice(1) : null;
  upcomingDraw = null;
  clearTimeout(nextAudioTimer);
  nextAudioTimer = 0;
  waitingForPlay = reconnectSong = null;
  warmupDeferred = false;
  if (!autoPlay) discardNextAudio();
  deferredPlaybackStart = null;
  stopMetadataWarmup();
  clearStallWatch();
  recoveredOnce = Boolean(failedStream);
  mediaOperation?.abort();
  endMediaOperation(mediaOperation);
  qIdx = idx;
  if (pendingDraw) upcomingDraw = drawUpcoming(pendingDraw);
  AttuneComparison.reset();
  $('#mobAltSrcModal').hidden = true;
  currentStream = selectedSource = null;
  lastQualityChange = '';
  mobTrackStartedAt = Date.now();
  const reqId = ++playReq;
  const t = queue[idx];
  pendingRecording=autoPlay && !failedStream ? preparedRecording(t) : null;
  delete t._resolvedSource;
  reportPlayback('', position);
  $('#npDurTime').textContent = E.fmtSec(t.duration_sec || 0);
  if ($('#carDurTime')) $('#carDurTime').textContent = $('#npDurTime').textContent;
  endScrub();
  showMobileProgress(retryPosition, t.duration_sec);
  persistQueueSnapshot();
  audioDirect.pause();
  audioDirect.removeAttribute('src');
  audioDirect.load();
  updateNowPlayingUI(t);
  syncMobPlayQualUI();
  syncRowHighlight();
  if ($('#queueSheet').classList.contains('open')) renderQueueList();
  loadLyrics(pendingRecording || t, reqId);

  if (!autoPlay) {
    syncPlayButtons(false);
    if (Native?.warmAudioPrefix) {
      waitingForPlay = t;
      scheduleNextAudio();
      warmMobileQueue();
    }
    return;
  }
  const job = beginMediaOperation();
  const active = () => reqId === playReq && !job.signal.aborted;
  let stream = null, ticket = null;
  try {
    // A recording previously downloaded to this device remains playable
    // without a connection. Never promote an arbitrary URI from a shared list.
    const saved = !t.localUri && !failedStream && store.downloads.find(d => d.localUri &&
      (d.id && d.id===t.id && d.source===t.source) &&
      d.song_name === t.song_name && d.singers === t.singers);
    const local = localStream(saved || t);
    if (!local && navigator.onLine === false) throw Object.assign(new Error('网络未连接'),{code:'NETWORK'});
    ticket = !failedStream && nextAddresses.length ? takeNextAudio(t,job.signal) : null;
    if (!active()) return;
    if (!local && ticket?.join) stream = await ticket.join();
    if (!active()) return;
    if (!stream) stream = local && saved ? await upgradeCachedAudio(t,local,job.signal) : local || await E.resolvePlayable(t, {
      quality: mobPlayQual, signal: job.signal, ticket,
      // Allow renewal of an expired prepared link and NetEase's second URL,
      // but never retry the same recording after a confirmed short response.
      excludeIds: failedStream?.recording?.id && (failedStream.clipped ||
        !failedStream.prepared && failedStream.recording.source !== 'netease_direct')
        ? [failedStream.recording.id] : [],
      excludeUrls: [failedStream?.url, failedStream?.effectiveUrl].filter(Boolean),
    });
    if (!active()) return;
    try {
      await openPlaybackStream(stream, position, job, !local);
      if (local && stream !== local && !stream.verifiedLossless) throw new Error('播放流已降级');
    } catch (err) {
      if (!active() || !local || stream === local) throw err;
      stream = local;
      await openPlaybackStream(local,position,job);
    }
    if (!active()) return;
    currentStream = stream;
    if (!t.cover_url && stream.cover) t.cover_url = stream.cover;
    t._resolvedSource = stream.sourceLabel || '在线';
    await Promise.all([playWithDeadline(job),job.format]);
    if (!active()) return;
    if (!stream.local) AttuneComparison.note(mobPlayQual,stream,stream.observed ? '实播 · 首次加载' : '探测 · 播放流待确认');
  } catch (error) {
    if (!active() || error.name === 'AbortError') return;
    if (error.name === 'NotAllowedError' && stream && stream === currentStream) {
      // The WebView needs a user gesture. Keep the prepared media and defer
      // accounting until play() actually succeeds for this queue selection.
      deferredPlaybackStart = {request:reqId, track:t, recovering:!!failedStream && position > 0};
      syncPlayButtons(false);
      toast('音频已就绪，请点播放');
      return;
    }
    if (stream && (!stream.local || !t.localUri) && !failedStream) {
      const clipped = error.code === 'PREVIEW';
      toast(clipped ? '当前来源只有片段，正在查找同一首歌' : '音频未就绪，正在重试同一首歌');
      return playAt(idx, true, position, {...stream,clipped});
    }
    currentStream = null;
    audioDirect.removeAttribute('src');
    audioDirect.load();
    syncMobPlayQualUI();
    const offline = navigator.onLine === false;
    const reason = t.localUri ? '无法读取本地文件' : offline ? '已离线，联网后将重试本曲' :
      error.code === 'PREVIEW' || failedStream?.clipped ? '仅找到片段，已停在本曲' :
      error.code === 'RESTRICTED' ? '平台限制访问，可尝试其他来源' :
      error.code === 'NETWORK' ? '音源' + (error.reason || '连接失败') :
      error.code === 'BAD_AUDIO' ? '音源返回的内容无法播放' :
      error.code === 'NO_MATCH' ? '暂未匹配到可播的同版录音' :
      /^(播放超时|音频加载|音频地址|解码失败|网络连接|音源仅返回)/.test(error.message) ? error.message :
      '本曲加载失败，请重试';
    if (!t.localUri && (offline || error.code==='NETWORK' || error.code==='LOAD_TIMEOUT'))
      reconnectSong = {request:reqId,track:t,position,until:Date.now()+60000};
    reportPlayback(reason, position);
    syncPlayButtons(false);
    return;
  } finally {
    if (reqId===playReq) pendingRecording=null;
    ticket?.release();
    endMediaOperation(job);
  }
  finishPlaybackStart(reqId, t, stream, !!failedStream && position > 0);
}

function finishPlaybackStart(request, t, stream, recovering) {
  if (request !== playReq || t !== curTrack() || !stream || stream !== currentStream) return;
  deferredPlaybackStart = null;
  // A storage or metadata error must never cause a second play or clear src.
  reportPlayback();
  syncMobPlayQualUI();
  updateNowPlayingUI(t);
  followPlayingRecording();
  store.history = [{ ...t, played_at:Math.floor(Date.now()/1000), _alts: undefined }, ...store.history.filter(x => trackKey(x) !== trackKey(t))].slice(0, 200);
  const primArtist = String(t.singers || '').split(/[\/、,&]/)[0].trim();
  if (primArtist && !recovering) store.artistStats[primArtist] = (store.artistStats[primArtist] || 0) + 1;
  scheduleListeningSave();
  updateMediaSession(t);
  scheduleNextAudio();
  warmMobileQueue();
}

// The store includes every playlist. Keep its serialization off the first
// audible frame and coalesce quick skips, flushing when Android backgrounds us.
let listeningSavePending = false;
function flushListeningSave() {
  if (!listeningSavePending) return;
  listeningSavePending = false;
  saveStore();
}
function scheduleListeningSave() {
  if (listeningSavePending) return;
  listeningSavePending = true;
  if (document.hidden) flushListeningSave();
  else if (window.requestIdleCallback) window.requestIdleCallback(flushListeningSave,{timeout:1200});
  else setTimeout(flushListeningSave,200);
}
window.addEventListener('pagehide',flushListeningSave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushListeningSave();});

// Keep the selected track's position through a quiet launch, cancellation or
// resolution retry. A new selection resets it, as does successful playback.
let retryPosition = 0, reconnectSong = null;
function retryOnConnection() {
  const pending = reconnectSong;
  if (!pending || navigator.onLine===false) return;
  setTimeout(()=>{
    if (pending!==reconnectSong || navigator.onLine===false) return;
    reconnectSong = null;
    if (pending.request!==playReq || pending.track!==curTrack() || document.hidden ||
        currentStream || mediaOperation || pending.until<Date.now()) return;
    playAt(qIdx,true,pending.position);
  },250);
}
window.addEventListener('online',retryOnConnection);
navigator.connection?.addEventListener?.('change',retryOnConnection);
function mobilePlaybackTime() {
  return !currentStream && retryPosition > 0 ? retryPosition : activeAudio.currentTime || 0;
}
function reportPlayback(reason='', position=0) {
  retryPosition = Number.isFinite(position) ? Math.max(0, position) : 0;
  const box = $('#playbackNotice');
  if (!box) return;
  box.hidden = !reason;
  $('#playbackSource').hidden = !curTrack();
  $('#playbackReason').textContent = reason;
}
$('#playbackRetry')?.addEventListener('click', () => {
  if (curTrack()) playAt(qIdx,true,retryPosition);
  else if (startupMissing) fillFirstQueue(true);
});
$('#playbackSource')?.addEventListener('click', openMobSwitchSourceModal);

// Exercise the actual Android interception and WebView decoder without
// changing the queue, audio focus, playback speed or system volume.
if (Native?.openAudioRoute && $('#playbackTestCard')) {
  $('#playbackTestCard').hidden = false;
  $('#playbackTest').onclick = async function () {
    if (this.disabled) return;
    this.disabled = true;
    const result = $('#playbackTestResult');
    result.textContent = '正在检测…';
    const job = new AbortController();
    const test = new Audio();
    test.muted = true;
    test.preload = 'auto';
    let timeout, poll;
    async function verify() {
      const route = await Native.openAudioRoute({diagnostic:true});
      if (job.signal.aborted) return;
      await loadMediaSource(route.url, .25, job, test);
      if (job.signal.aborted || Math.abs(test.duration-2) > .05 || !Number.isFinite(test.duration)) throw new Error();
      await test.play();
      if (job.signal.aborted) return;
      await new Promise((resolve, reject) => {
        poll = setInterval(() => {
          if (test.error) reject(new Error());
          else if (test.currentTime >= .7 && test.readyState >= 2) resolve();
        }, 80);
      });
    }
    try {
      await Promise.race([verify(), new Promise((_, reject) => { timeout = setTimeout(reject, 9000); })]);
      result.textContent = '播放自检通过';
    } catch {
      result.textContent = '播放自检失败';
    } finally {
      job.abort();
      clearInterval(poll);
      clearTimeout(timeout);
      test.pause();
      test.removeAttribute('src');
      test.load();
      this.disabled = false;
    }
  };
}

function notifyNativePlayback(t, playing) {
  if (!Native || typeof Native.updatePlayback !== 'function') return;
  const tr = t || curTrack();
  Native.updatePlayback({ title: tr ? tr.song_name : 'Attune · 知音', artist: tr ? tr.singers : '', playing: Boolean(playing) }).catch(() => {});
}

let displayedCover;
function updateNowPlayingUI(t) {
  if (!t) return;
  if (!$('#fullCommentsOverlay').hidden) refreshCommentPage();
  const srcTxt = t._resolvedSource || cleanMobSourceBadge(t) || '音源';
  $('#npTitle').textContent = t.song_name || '未在播放';
  $('#npArtist').disabled = false;
  $('#npArtist').textContent = t.singers || '—';
  $('#npSwitchSrcLbl').textContent = srcTxt;
  $('#npSourceEmblem').innerHTML = sourceEmblem(srcTxt);
  $('#npSwitchSrcBtn').setAttribute('aria-label', srcTxt + '，切换音源');

  if ($('#flSongTitle')) $('#flSongTitle').textContent = t.song_name || '';
  if ($('#flSongArtist')) $('#flSongArtist').textContent = `${t.singers || ''}${srcTxt ? ' · ' + srcTxt : ''}`;
  // A quality/source refresh should not restart the record at twelve o'clock.
  const art = mobCoverImage(t.cover_url);
  if (displayedCover !== art || (t.cover_url && $('#npArtBox img[data-app-icon]'))) {
    setMobArtwork($('#flCoverImg'),t.cover_url);
    $('#npArtBox').innerHTML = art;
    $('#mpCov').innerHTML = art;
    displayedCover = art;
  }
  $('#mpTitle').textContent = t.song_name || '音乐';
  syncMobilePlayLabel();
  $('#npQueueBtn').setAttribute('aria-label', queue.length ? '待播清单，' + queue.length + ' 首' : '待播清单');
  syncCarNowPlaying(t);
  syncFavUI();
  syncDlUI();
}

function syncCarNowPlaying(t) {
  if (!t) return;
  const srcTxt = t._resolvedSource || cleanMobSourceBadge(t);
  if ($('#carTitle')) $('#carTitle').textContent = t.song_name || 'Attune';
  if ($('#carArtist')) $('#carArtist').textContent = `${t.singers || ''}${srcTxt ? ' · ' + srcTxt : ''}`;
  if ($('#carSwitchSrcBtn')) $('#carSwitchSrcBtn').textContent = srcTxt ? `音源:${srcTxt}` : '换源';
  if ($('#carCover')) $('#carCover').innerHTML = mobCoverImage(t.cover_url);
  if ($('#carBg')) $('#carBg').style.backgroundImage = t.cover_url ? `url("${t.cover_url}")` : '';
}

function syncRowHighlight() {
  const cur = curTrack(), ck = cur ? trackKey(cur) : '';
  $$('.t-row').forEach(r => r.classList.toggle('playing', Boolean(ck && r.dataset.tk === ck)));
  $$('#carTrackList .car-trow').forEach(r => r.classList.toggle('playing', Boolean(ck && r.dataset.tk === ck)));
}

function syncMobilePlayLabel() {
  const action = activeTab === 'player' ? (lastPlayingState ? '暂停' : '播放') : '返回播放页';
  $('#stbCenterBtn').setAttribute('aria-label', [action, curTrack()?.song_name].filter(Boolean).join(' · '));
}

function syncPlayButtons(playing) {
  const p = Boolean(playing);
  if (lastPlayingState !== p) {
    lastPlayingState = p;
    recordDeck.classList.toggle('is-playing', p);
    syncMobilePlayLabel();
    $('#npPlayBtn').innerHTML = p ? ICON_PAUSE_RING : ICON_PLAY_RING;
    if ($('#flPlayBtn')) $('#flPlayBtn').innerHTML = p ? ICON_PAUSE_MINI : ICON_PLAY_MINI;
    if ($('#mpCov')) $('#mpCov').classList.toggle('spinning', p);
    if ($('#carPlayBtn')) {
      $('#carPlayBtn').innerHTML = p
        ? `<svg viewBox="0 0 24 24" width="34" height="34"><rect x="6" y="4.5" width="4.4" height="15" rx="1.5" fill="currentColor"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.5" fill="currentColor"/></svg>`
        : `<svg viewBox="0 0 24 24" width="34" height="34"><polygon points="7.5,4.5 20,12 7.5,19.5" fill="currentColor"/></svg>`;
    }
    notifyNativePlayback(curTrack(), p);
  }
  if (p) startMobKaraokeLoop();
}

function togglePlayPause() {
  const cur = curTrack();
  if (!cur) {
    const list = chartCache[activeChart] || chartCache.taste || chartCache.hot || [];
    if (list.length) startQueue(list, 0, true);
    else switchTab('discover');
    return;
  }
  if (mediaOperation && !mediaOperation.commit && (!currentStream || activeAudio.readyState < 2)) {
    mediaOperation.abort();
    endMediaOperation(mediaOperation);
    currentStream = null;
    activeAudio.removeAttribute('src');
    activeAudio.load();
    syncMobPlayQualUI();
    toast('已取消加载');
    return;
  }
  if (!activeAudio.src || activeAudio.error) {
    playAt(qIdx, true, activeAudio.error ? activeAudio.currentTime || retryPosition : retryPosition);
    return;
  }
  if (activeAudio.paused) {
    const request = playReq, stream = currentStream;
    const pending = deferredPlaybackStart;
    playWithDeadline().then(() => {
      if (pending && pending === deferredPlaybackStart && pending.request === request && pending.track === cur) {
        finishPlaybackStart(request, cur, stream, pending.recovering);
      }
    }, err => {
      if (request === playReq && curTrack() === cur && currentStream === stream && err.name !== 'AbortError') {
        if (err.name === 'NotAllowedError') return toast('请点播放继续，不用重新加载');
        recoverInterruptedTrack();
      }
    });
  } else activeAudio.pause();
}

function animateSwipeTransition(dir, cb) {
  const card = $('#spStageCard');
  if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { cb(); return; }
  cb(); // start resolving immediately, inside the user activation
  if (card.animate) {
    pageMotion?.cancel();
    pageMotion=card.animate([{transform:`translateY(${dir==='next'?16:-16}px)`,opacity:.65},{transform:'none',opacity:1}],
      {duration:195,easing:'cubic-bezier(.2,.7,.24,1)'});
  }
}

function playNext(isAuto = false) {
  if (!queue.length) return;
  if (isAuto && repeatMode === 'one') { activeAudio.currentTime = 0; activeAudio.play().catch(() => {}); return; }
  const next = upcomingQueueIndex(!isAuto);
  if (next >= 0) playAt(next,true);
  else if (queue.length===1 && (!isAuto || repeatMode==='all')) playAt(0,true);
}

function playPrev(forcePrevious = false) {
  if (!queue.length) return;
  if (!forcePrevious && activeAudio.currentTime > 5) { activeAudio.currentTime = 0; return; }
  playAt((qIdx - 1 + queue.length) % queue.length, true);
}

function updateMediaSession(t) {
  if (!('mediaSession' in navigator) || !t) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.song_name, artist: t.singers, album: t.album || 'Attune',
      artwork: t.cover_url ? [{ src: t.cover_url, sizes: '512x512', type: 'image/jpeg' }] : [],
    });
    navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
    navigator.mediaSession.setActionHandler('pause', () => { reconnectSong = null; activeAudio.pause(); });
    navigator.mediaSession.setActionHandler('previoustrack', () => playPrev());
    navigator.mediaSession.setActionHandler('nexttrack', () => playNext(false));
  } catch {}
}

// Keep the player, lyrics and comments together, bounded at both ends.
// Vertical swipes on the artwork change tracks. Text keeps native scrolling.
function bindListenSwipe(view,index) {
  const body = listenPanes[index] || view;
  const queuePanel = index===3;
  let drag, frame = 0, skipClick = false;
  function follow() {
    frame=0;
    if (!drag) return;
    if (!queuePanel && drag.axis==='x' && listenViews[drag.to]) {
      body.style.removeProperty('transform');
      body.classList.remove('following-drag');
      previewSlide(index,drag.to,drag.dx);
      return;
    }
    clearSlide();
    body.classList.add('following-drag');
    const x=drag.axis==='x'? Math.tanh(drag.dx/120)*(queuePanel && drag.dx<0?70:12) : 0;
    const y=drag.axis==='y'? Math.tanh(drag.dy/125)*32 : 0;
    body.style.transform='translate3d('+x+'px,'+y+'px,0)';
  }
  function reset() {
    if (frame) cancelAnimationFrame(frame);
    frame=0;
    if (drag?.axis) {
      body.style.removeProperty('transform');
      body.classList.remove('following-drag');
    }
    drag=null;
  }
  function cancel() {
    if (!drag) return;
    reset();
    clearSlide();
  }
  view.addEventListener('pointerdown',e=>{
    cancel();
    skipClick=false;
    if (!e.isPrimary || e.button!==0 || activeTab!=='player' || (!queuePanel && index!==listenPage) ||
        e.clientX<20 || e.clientX>innerWidth-20 || window.getSelection()?.isCollapsed===false ||
        e.target.closest('button,input,textarea,select,a,.sp-seek-wrap,.fl-tools-strip,.np-cmt-plats,form')) return;
    clearSlide();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,stamp:e.timeStamp};
  });
  view.addEventListener('pointermove',e=>{
    if (!drag || e.pointerId!==drag.id) return;
    if ((!queuePanel && index!==listenPage) || activeTab!=='player') return cancel();
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.axis) {
      if (Math.max(Math.abs(dx),Math.abs(dy))<9) return;
      if (Math.abs(dx)>1.28*Math.abs(dy)) drag.axis='x';
      else if (Math.abs(dy)>1.3*Math.abs(dx)) drag.axis='y';
      else return;
      if (drag.axis==='y' && index!==0) return reset();
      if (e.isTrusted) view.setPointerCapture?.(e.pointerId);
      skipClick=true;
      pageMotion?.cancel();
    }
    drag.dx=dx; drag.dy=dy;
    drag.to=index+(dx<0?1:-1);
    if (!quietMotion.matches && !frame) frame=requestAnimationFrame(follow);
  });
  view.addEventListener('pointerup',e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const {x,y,axis,stamp}=drag;
    reset();
    if (!axis || activeTab!=='player' || (!queuePanel && index!==listenPage)) return clearSlide();
    const dx=e.clientX-x, dy=e.clientY-y, ax=Math.abs(dx), ay=Math.abs(dy);
    const threshold=e.timeStamp-stamp<180 ? 30 : Math.min(78,innerWidth*.19);
    if (axis==='x') {
      const target=index+(dx<0?1:-1);
      const commit=ax>=threshold && ax>ay*1.25;
      if (queuePanel) { if (commit && dx<0) closeQueueSheet(); }
      else if (slide) settleSlide(commit && slide.to===target);
      else if (commit && listenViews[target]) showListenPage(target);
    } else if (index===0 && ay>=50 && ay>ax*1.3 && queue.length) {
      if (dy<0) animateSwipeTransition('next',()=>playNext(false));
      else animateSwipeTransition('prev',()=>playPrev(true));
    }
  });
  view.addEventListener('click',e=>{
    if (skipClick && e.detail) { e.preventDefault();e.stopPropagation(); }
    skipClick=false;
  },true);
  view.addEventListener('pointercancel',cancel);
  view.addEventListener('lostpointercapture',e=>{ if (e.target===view && e.pointerId===drag?.id) cancel(); });
  window.addEventListener('blur',cancel);
}
listenViews.forEach(bindListenSwipe);
bindListenSwipe($('#queueSheet .queue-panel'),3);

// Player Action Buttons
$('#npFavBtn').onclick = () => toggleFavorite(curTrack());
$('#npAddPlBtn').onclick = () => {
  $('#playerMoreModal').hidden = true;
  openAddToPlModal(curTrack());
};
$('#npDlBtn').onclick = () => {
  $('#playerMoreModal').hidden = true;
  downloadMobileTrack(curTrack(), $('#npDlBtn'));
};
$('#npArtist').onclick = () => {
  const cur = curTrack();
  const ar = cur ? String(cur.singers || '').split(/[\/、,&]/)[0].trim() : '';
  if (!ar || ar === '—') return;
  $('#searchInput').value = ar;
  $('#searchClearBtn').hidden = false;
  searchOrigin = 'player';
  switchTab('discover');
  setSearchScope('songs');
  runSearch();
};

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && (!settings.hidden || listenPage || $('#queueSheet').classList.contains('open'))) {
    event.preventDefault();
    window.__attuneHandleBack();
  }
});

// Only the artwork spins. Keep highlights fixed in screen space, and let
// the compositor hold its angle during pauses and background playback.
const recordDeck = $('#recordDeck');
const artButton = $('#playerArtBtn');
function displayPlayerArt(mode) {
  const vinyl = mode !== 'cover';
  recordDeck.dataset.art = vinyl ? 'vinyl' : 'cover';
  artButton.dataset.art = recordDeck.dataset.art;
  artButton.title = vinyl ? '切换为静态封面' : '切换为黑胶唱片';
  artButton.setAttribute('aria-label', artButton.title);
  artButton.hidden = false;
}
displayPlayerArt(localStorage.getItem('attune_mob_player_art'));
artButton.onclick = () => {
  displayPlayerArt(recordDeck.dataset.art === 'vinyl' ? 'cover' : 'vinyl');
  localStorage.setItem('attune_mob_player_art', recordDeck.dataset.art);
};
function syncRecordVisibility() {
  recordDeck.classList.toggle('page-hidden', document.hidden);
}
document.addEventListener('visibilitychange', syncRecordVisibility);
syncRecordVisibility();

// More Options Sheet (Shuffle, Repeat, Sleep Timer, Copy)
$('#plMoreMenuBtn').onclick = () => {
  const cur = curTrack();
  if ($('#pmoreSongTitle')) $('#pmoreSongTitle').textContent = cur ? cur.song_name : '更多操作';
  $('#playerMoreModal').hidden = false;
};
$('#playerMoreCloseBtn').onclick = () => { $('#playerMoreModal').hidden = true; };
$('#playerMoreBg').onclick = () => { $('#playerMoreModal').hidden = true; };

$('#npShuffleBtn').onclick = () => {
  shuffleOn = !shuffleOn;
  resetUpcoming();
  $('#npShuffleBtn').textContent = shuffleOn ? '随机播放：开' : '随机播放：关';
  if ($('#carShuffleBtn')) $('#carShuffleBtn').classList.toggle('on', shuffleOn);
  toast(shuffleOn ? '已开启随机播放' : '已关闭随机播放');
};
$('#npRepeatBtn').onclick = () => {
  const order = ['all', 'one', 'off'];
  repeatMode = order[(order.indexOf(repeatMode) + 1) % order.length];
  resetUpcoming();
  const txt = { all: '列表循环', one: '单曲循环', off: '顺序播放' }[repeatMode];
  $('#npRepeatBtn').textContent = `循环：${txt}`;
  toast(`循环模式：${txt}`);
};
$('#pmoreSleepBtn').onclick = () => {
  const steps = [0, 15, 30, 60];
  sleepMinutes = steps[(steps.indexOf(sleepMinutes) + 1) % steps.length];
  clearTimeout(sleepTimerId);
  if (sleepMinutes > 0) {
    $('#pmoreSleepBtn').textContent = `睡眠定时：${sleepMinutes} 分钟`;
    sleepTimerId = setTimeout(() => {
      activeAudio.pause();
      sleepMinutes = 0;
      $('#pmoreSleepBtn').textContent = '睡眠定时：关闭';
    }, sleepMinutes * 60000);
    toast(`已开启 ${sleepMinutes} 分钟睡眠定时`);
  } else {
    $('#pmoreSleepBtn').textContent = '睡眠定时：关闭';
    toast('已关闭睡眠定时');
  }
};
$('#pmoreCopySongBtn').onclick = () => {
  const cur = curTrack();
  if (!cur) return;
  navigator.clipboard?.writeText(`${cur.song_name} - ${cur.singers}`).then(() => toast('已复制歌名与歌手')).catch(() => {});
  $('#playerMoreModal').hidden = true;
};

// Audio Events, Listening Duration Meter & Seek Bar
let seeking = false;
let lastDurationTickAt = 0;
function recoverInterruptedTrack(clipped = false) {
  if (!curTrack() || !currentStream || mediaOperation) return;
  clearStallWatch();
  const position = activeAudio.currentTime || 0;
  if (recoveredOnce || currentStream.local || selectedSource) {
    activeAudio.pause();
    syncPlayButtons(false);
    reportPlayback('播放中断，已保留进度', position);
    toast('播放中断，已停在当前曲目，请重试或切换音源');
    return;
  }
  toast('播放中断，正在从原位置继续');
  return playAt(qIdx, true, position, clipped ? {...currentStream,clipped:true} : currentStream);
}
function watchBuffering() {
  if (stallTimer || mediaOperation || !currentStream || activeAudio.paused || activeAudio.ended) return;
  stopMetadataWarmup();
  // A transient stall (including a seek) is not a queue change. Retain
  // prepared bytes and restart scheduling once the decoder catches up.
  warmupDeferred=true;
  const stream = currentStream, position = activeAudio.currentTime;
  stallTimer = setTimeout(() => {
    stallTimer = 0;
    if (currentStream !== stream || mediaOperation || activeAudio.paused || activeAudio.ended || seeking) return;
    if (Math.abs(activeAudio.currentTime - position) < .1) recoverInterruptedTrack();
    else refreshWarmup();
  }, 8000);
}
audioDirect.addEventListener('waiting', watchBuffering);
audioDirect.addEventListener('stalled', watchBuffering);
audioDirect.addEventListener('error', () => {
  if (audioDirect.error && !mediaOperation && currentStream && !audioDirect.ended &&
      (!audioDirect.paused || lastPlayingState)) recoverInterruptedTrack();
});
audioDirect.addEventListener('play', () => { lastDurationTickAt = Date.now(); syncPlayButtons(true); });
audioDirect.addEventListener('playing', () => {
  if (audioDirect.paused) return;
  if (currentStream) reportPlayback();
  clearStallWatch(); lastDurationTickAt = Date.now(); syncPlayButtons(true);
  scheduleNextAudio();
});
audioDirect.addEventListener('pause', () => { clearStallWatch(); lastDurationTickAt = 0; syncPlayButtons(false); });
audioDirect.addEventListener('ended', () => {
  // Discard queued events from an old src and short/error responses; neither
  // indicates that the listener has finished the newly selected song.
  if (!currentStream || mediaOperation?.commit || !audioDirect.ended) return;
  clearStallWatch();
  lastDurationTickAt = 0;
  syncPlayButtons(false);
  const end = audioDirect.currentTime || 0;
  const clipped = !currentStream.local && E.truncatedAudio(curTrack(),end,currentStream.recording);
  if (end + 2 < audioDirect.duration || clipped || audioDirect.error) {
    recoverInterruptedTrack(clipped);
    return;
  }
  playNext(true);
});
audioDirect.addEventListener('seeked', () => {
  if (currentStream && !mediaOperation?.commit) syncLyrics(activeAudio.currentTime || 0, true);
});
audioDirect.addEventListener('durationchange', () => {
  if (currentStream && !mediaOperation?.commit && audioDirect.readyState >= 1)
    followPlayingRecording();
});
audioDirect.addEventListener('loadedmetadata', () => {
  const d = audioDirect.duration;
  $('#npDurTime').textContent = E.fmtSec(d);
  if ($('#carDurTime')) $('#carDurTime').textContent = E.fmtSec(d);

});
audioDirect.addEventListener('timeupdate', () => {
  // Some WebViews start the clock before they can buffer ahead and do
  // not send another 'playing' event. Resume both lanes exactly once.
  if (warmupDeferred && !nextAudioTimer && canWarmAudio()) {
    warmupDeferred = false;
    scheduleNextAudio();
    warmMobileQueue();
  }
  // Reserve a few seconds for decoder startup, accounting for slow playback.
  // A loop or a burst of timeupdate events must not repeatedly renew URLs.
  const remaining = audioDirect.duration - audioDirect.currentTime;
  const nearingEnd = remaining>0 && remaining<=25;
  if (nextAddresses.length && !nextAudioTimer && (nearingEnd ? refreshedAddressFor!==playReq :
      nextAddresses.some(slot=>!freshAddress(slot,4000,true))) && canWarmAudio()) {
    const horizon = 4000 + (nearingEnd ? 1000 * remaining / playSpeed : 0);
    if (nextAddresses.some(slot=>!freshAddress(slot,horizon,!nearingEnd))) {
      if (nearingEnd) refreshedAddressFor = playReq;
      nextAddresses = nextAddresses.filter(slot=>{
        if (freshAddress(slot,horizon,!nearingEnd)) return true;
        slot.controller.abort();
        return false;
      });
      scheduleNextAudio();
    }
  }
  if (!audioDirect.paused && lastDurationTickAt > 0) {
    const now = Date.now();
    const delta = (now - lastDurationTickAt) / 1000;
    if (delta >= 1 && delta < 15) {
      store.listenSeconds = (store.listenSeconds || 0) + delta;
      const hr = new Date().getHours();
      store.hourStats[hr] = (store.hourStats[hr] || 0) + delta;
      lastDurationTickAt = now;
      if (Math.floor(store.listenSeconds) % 15 === 0) scheduleListeningSave();
    } else if (delta >= 15) {
      lastDurationTickAt = now;
    }
  }
  if (lastPlayingState !== !audioDirect.paused) syncPlayButtons(!audioDirect.paused);
  const c = mobilePlaybackTime();
  if (!seeking) showMobileProgress(c, audioDirect.duration || curTrack()?.duration_sec);
  if (!mediaOperation?.commit) syncLyrics(c);
});

function showMobileProgress(c, duration) {
  const value = duration > 0 ? Math.min(1000, Math.round(c / duration * 1000)) : 0;
  $('#npCurTime').textContent = c > .5 ? E.fmtSec(c) : '0:00';
  setSeekValue(value);
  if ($('#carCurTime')) $('#carCurTime').textContent = $('#npCurTime').textContent;
  if ($('#carSeek')) $('#carSeek').value = value;
}

function setSeekValue(value) {
  const range = $('#npSeek');
  range.value = value;
  const progress = `${Number(range.value) / 10}%`;
  range.style.setProperty('--progress', progress);
  $('#stbMusicPill').style.setProperty('--progress', progress);
  range.setAttribute('aria-valuetext', `${$('#npCurTime').textContent} / ${$('#npDurTime').textContent}`);
}
function endScrub() {
  seeking = false;
  $('.sp-seek-wrap').classList.remove('scrubbing');
}
function cancelScrub() {
  if (!seeking) return;
  endScrub();
  showMobileProgress(mobilePlaybackTime(), activeAudio.duration || curTrack()?.duration_sec);
}
$('#npSeek').addEventListener('pointercancel', cancelScrub);
$('#npSeek').addEventListener('blur', cancelScrub);
$('#npSeek').addEventListener('input', () => {
  seeking = true;
  $('.sp-seek-wrap').classList.add('scrubbing');
  if (isFinite(activeAudio.duration)) {
    const targetTime = Number($('#npSeek').value) / 1000 * activeAudio.duration;
    $('#npCurTime').textContent = targetTime > .5 ? E.fmtSec(targetTime) : '0:00';
  }
  setSeekValue($('#npSeek').value);
});
$('#npSeek').addEventListener('change', () => {
  if (isFinite(activeAudio.duration)) {
    activeAudio.currentTime = (Number($('#npSeek').value) / 1000) * activeAudio.duration;
  } else {
    cancelScrub();
    return;
  }
  endScrub();
});

// Queue Drawer
let queueObserver;
function openQueueSheet() {
  const drawer=$('#queueSheet');
  renderQueueList();
  drawer.inert=false;
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden','false');
  const list=$('#queueList'), current=list.children[qIdx];
  if (current) list.scrollTop=Math.max(0,current.offsetTop-list.offsetTop-current.offsetHeight);
}
function closeQueueSheet() {
  queueObserver?.disconnect();
  const drawer=$('#queueSheet');
  drawer.inert=true;
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
}
function renderQueueList() {
  if ($('#queueTitle')) $('#queueTitle').textContent = `待播清单 (${queue.length})`;
  $('#npQueueBtn').setAttribute('aria-label', queue.length ? '待播清单，' + queue.length + ' 首' : '待播清单');
  queueObserver?.disconnect();
  queueObserver=null;
  const ul = $('#queueList');
  if (!ul) return;
  ul.innerHTML = '';
  if (!queue.length) { ul.innerHTML = `<li class="empty-box">当前待播清单为空</li>`; return; }
  const rows=document.createDocumentFragment();
  const downloaded=new Set(store.downloads.map(trackKey));
  const row=i=>createRow(queue[i],{downloaded,onPlay:()=>{closeQueueSheet();playAt(i,true);}});
  // Long playlists keep a stable scrollbar. Only populate rows near the
  // current recording and incoming viewport, never decode all covers at once.
  if (queue.length>64 && window.IntersectionObserver) {
    queueObserver=new IntersectionObserver((entries,observer)=>{
      if (observer!==queueObserver || !$('#queueSheet').classList.contains('open')) return;
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.replaceWith(row(Number(target.dataset.queueSlot)));
      }
    },{root:ul,rootMargin:'490px 0px'});
  }
  for (let i=0;i<queue.length;i++) {
    if (!queueObserver || Math.abs(i-qIdx)<=18) rows.appendChild(row(i));
    else {
      const slot=document.createElement('li');
      slot.dataset.queueSlot=String(i);
      slot.setAttribute('aria-hidden','true');
      rows.appendChild(slot);
      queueObserver.observe(slot);
    }
  }
  ul.appendChild(rows);
}
$('#npQueueBtn').onclick = openQueueSheet;
$('#queueCloseBtn').onclick = closeQueueSheet;
$('#queueBackdrop').onclick = closeQueueSheet;
function showEmptyQueue() {
  updateNowPlayingUI({song_name:'待播清单为空', singers:'去「发现」选择歌曲'});
  $('#npArtist').disabled = true;
  $('#mpTitle').textContent = '音乐';
  $('#npDurTime').textContent = '0:00';
  if ($('#carDurTime')) $('#carDurTime').textContent = '0:00';
  showMobileProgress(0, 0);
  clearMobileLyrics();
  syncRowHighlight();
  syncPlayButtons(false);
  syncMobPlayQualUI();
}
$('#queueClearBtn').onclick = () => {
  upcomingDraw = null;
  waitingForPlay = null;
  discardNextAudio();
  stopMetadataWarmup();
  deferredPlaybackStart = null;
  ++commentRequest;
  mobCmtData = null;
  lastCmtKey = '';
  ++playReq;
  waitingForPlay = reconnectSong = null;
  mediaOperation?.abort();
  endMediaOperation(mediaOperation);
  queue = []; qIdx = -1; currentStream = selectedSource = pendingRecording = null;
  reportPlayback();
  endScrub();
  activeAudio.pause();
  activeAudio.removeAttribute('src');
  activeAudio.load();
  // A missing snapshot is a first launch or an upgrade. Explicitly clearing
  // the queue must not make launch repopulate it from history or a chart.
  saveJSON('attune_mob_last_queue_v1', {cleared:true, tracks:[], idx:0});
  launch.clear();
  showEmptyQueue();
  renderQueueList();
  toast('已清空待播队列');
};

// Car Cockpit Deck
async function syncCarDeck(deck) {
  carDeckTab = deck || 'drive';
  $$('#carDeckTabs [data-cdeck]').forEach(b => b.classList.toggle('active', b.dataset.cdeck === carDeckTab));
  const ul = $('#carTrackList');
  if (!ul) return;
  let tracks = [];
  if (carDeckTab === 'fav') tracks = favPlaylist().tracks || [];
  else if (carDeckTab === 'queue') tracks = queue || [];
  else if (carDeckTab === 'hot' || carDeckTab === 'taste') tracks = await loadChart(carDeckTab, false);
  else {
    if (!carDriveCache.length) {
      const [drive] = await E.browseMobilePlaza('all', '驾车兜风', 1).catch(() => []);
      carDriveCache = drive ? await publicTracks(drive).catch(() => []) : [];
    }
    tracks = carDriveCache;
  }
  const ck = curTrack() ? trackKey(curTrack()) : '';
  ul.innerHTML = tracks.map((t, i) => `
    <li class="car-trow${ck && trackKey(t) === ck ? ' playing' : ''}" data-cidx="${i}" data-tk="${esc(trackKey(t))}">
      ${mobCoverImage(t.cover_url)}
      <div class="car-trow-meta"><strong>${esc(t.song_name)}</strong><small>${esc(t.singers)}</small></div>
    </li>`).join('');
  ul.querySelectorAll('.car-trow').forEach(li => {
    li.onclick = () => {
      const idx = Number(li.dataset.cidx);
      if (carDeckTab === 'queue') playAt(idx, true); else startQueue(tracks, idx, true);
    };
  });
}
$$('#carDeckTabs [data-cdeck]').forEach(b => { b.onclick = () => syncCarDeck(b.dataset.cdeck); });
if ($('#carPlayBtn')) $('#carPlayBtn').onclick = togglePlayPause;
if ($('#carPrevBtn')) $('#carPrevBtn').onclick = playPrev;
if ($('#carNextBtn')) $('#carNextBtn').onclick = () => playNext(false);
if ($('#carFavBtn')) $('#carFavBtn').onclick = () => toggleFavorite(curTrack());
if ($('#carShuffleBtn')) $('#carShuffleBtn').onclick = () => $('#npShuffleBtn').click();
if ($('#carQualBtn')) $('#carQualBtn').onclick = () => { $('#mobPlayQualModal').hidden = false; };
if ($('#carDeskLrcBtn')) $('#carDeskLrcBtn').onclick = toggleMobileDeskLrc;
if ($('#carSeek')) {
  $('#carSeek').addEventListener('input', () => { seeking = true; });
  $('#carSeek').addEventListener('change', () => { if (isFinite(activeAudio.duration)) activeAudio.currentTime = (Number($('#carSeek').value) / 1000) * activeAudio.duration; seeking = false; });
}

// ---------------- Progressive Karaoke Lyrics (2-Line Stage + Full-Screen Overlay) ----------------
function applyLrcSize() {
  lrcSize = Math.min(30, Math.max(15, lrcSize));
  document.documentElement.style.setProperty('--lrc-size', `${lrcSize}px`);
  localStorage.setItem('attune_mob_lrc_size', String(lrcSize));
}
applyLrcSize();
$('#lrcSizeDown').onclick = () => { lrcSize -= 2; applyLrcSize(); };
$('#lrcSizeUp').onclick = () => { lrcSize += 2; applyLrcSize(); };
function setMobileLyricOffset(delta) {
  saveRecordingOffset(lrcOffset + delta);
  if (deskLrc.enabled && !lrcLines.length) pushDeskLrcState();
  syncLyrics(mobilePlaybackTime(), true);
  toast(`歌词时间轴 ${lrcOffset >= 0 ? '+' : ''}${lrcOffset}s`);
}
$('#lrcOffsetMin').onclick = () => setMobileLyricOffset(-0.5);
$('#lrcOffsetPls').onclick = () => setMobileLyricOffset(0.5);
if ($('#lrcReloadBtn')) $('#lrcReloadBtn').onclick = () => { if (curTrack()) { followPlayingRecording(true); toast('正在重新匹配歌词…'); } };

let lyricRequest = 0, lyricRecording = '', lyricDuration = 0;
const lyricOffsets = new Map(loadJSON('attune_mob_recording_offsets', []));
function saveRecordingOffset(seconds) {
  if (!Number.isFinite(seconds)) return;
  lrcOffset = Math.max(-10, Math.min(10, Math.round(seconds*2)/2));
  if (!lyricRecording) return;
  lyricOffsets.delete(lyricRecording);
  if (lrcOffset) lyricOffsets.set(lyricRecording,lrcOffset);
  if (lyricOffsets.size > 250) lyricOffsets.delete(lyricOffsets.keys().next().value);
  saveJSON('attune_mob_recording_offsets',Array.from(lyricOffsets));
}
function applyFloatingLyricsChange(ev) {
  if (!ev || !Number.isSafeInteger(ev.revision) || ev.revision <= (deskLrc.revision || 0)) return;
  if (ev.visible && ev.locked && !deskLrc.locked) toast('已锁定，轻点歌词右侧屏幕边缘显示小锁');
  Object.assign(deskLrc, {revision:ev.revision, enabled:!!ev.visible, locked:!!ev.locked,
    doubleLine:!!ev.doubleLine, tripleLine:!!ev.tripleLine, color:ev.color, fontSize:ev.fontSize,
    lineSpacing:ev.lineSpacing, subScale:Math.round(ev.subScale*100)});
  for (const key of ['prevScale','prevOpacity','nextOpacity']) {
    if (Number.isFinite(ev[key])) deskLrc[key] = Math.round(ev[key]*100);
  }
  if (['left','center','right'].includes(ev.align)) deskLrc.align = ev.align;
  if (ev.recordingKey === lyricRecording) saveRecordingOffset(ev.offsetSeconds);
  saveDeskLrc();
  renderDeskLrcControls();
  if (deskLrc.enabled && lrcLines.length) syncLyrics(mobilePlaybackTime(), true);
  else pushDeskLrcState();
}
if (Native && typeof Native.addListener === 'function') {
  Promise.resolve(Native.addListener('desktopLyricsChanged', applyFloatingLyricsChange)).catch(()=>{});
}
function lyricRecordingKey(track) {
  if (track.localUri) return 'local:' + track.localUri;
  if (track.source === 'qq' && track.qqMid) return 'qq:' + track.qqMid;
  if (track.source?.startsWith('netease') && track.neteaseId) return 'netease:' + track.neteaseId;
  // Playback rebuilds these IDs from the winning provider. Imported rows
  // can use another identifier (e.g. Migu's copyright ID) for the same song.
  const source=track.source==='migu_import' ? 'migu' : track.source;
  const exact=source==='migu' ? track.miguContentId : source==='kugou' ? track.kugouHash :
    source==='kuwo' ? track.rid : null;
  return JSON.stringify([source,exact ? source+':'+exact : track.id,track.song_name,track.singers]);
}

const mobileLyrics = AttuneTimeline.memo(32,900000,data=>!!data?.lrc);
// A short-lived metadata cache can expire before the queue reaches the song.
const usableComments = data => data?.ok!==false && !!(data?.hot?.length || data?.latest?.length);
const mobileComments = AttuneTimeline.memo(18,15*60000,usableComments);
let metadataTimer, lyricTimer, commentTimer, commentRequest = 0;
function mobileLyricKey(track,force=false) {
  const id=lyricRecordingKey(track), seconds=Math.round(Number(track.duration_sec)||0);
  const key=JSON.stringify([id,seconds]);
  if (force || mobileLyrics.get(key)) return key;
  // Playlist and decoder durations may round to adjacent seconds. Never
  // carry a text search over to a different duration or a different edition.
  if (seconds>20 && /^(qq|netease):/.test(id)) {
    for (const d of [seconds-1,seconds+1,0]) {
      const other=JSON.stringify([id,d]);
      const cached=mobileLyrics.peek(other);
      if (cached?.sc===300 && (d || E.parseLRC(cached.lrc).at(-1)?.t<=seconds+6)) return other;
    }
  }
  return key;
}
function requestMobileLyrics(track,force=false) {
  const key = mobileLyricKey(track,force);
  return mobileLyrics.read(key,()=>E.fetchNetEaseLyrics({...track}),force);
}
function mobileCommentKey(track) {
  return JSON.stringify([lyricRecordingKey(track),trackKey(track)]);
}
// Serve an in-progress prefetch to the comments screen without starting a
// second pair of searches. Only completed responses enter the longer cache.
const pendingComments = new Map();
function requestMobileComments(track,force=false,low=false,onPartial) {
  const key = mobileCommentKey(track);
  const task = mobileComments.read(key,()=>{
    const state = {background:low};
    pendingComments.set(key,state);
    const publish = preview => {
      if (pendingComments.get(key)!==state) return;
      state.preview=preview;
      state.receive?.(preview);
    };
    return Promise.resolve().then(()=>
      (E.fetchAllComments || E.fetchNetEaseComments)({...track},{background:low,onPartial:publish})
    ).finally(()=>{ if (pendingComments.get(key)===state) pendingComments.delete(key); });
  },force);
  const state=pendingComments.get(key);
  if (state && onPartial) {
    state.receive=onPartial;
    if (state.preview) onPartial(state.preview);
  }
  return task;
}
const mobileMetadata = AttuneTimeline.prefetcher({
  mobile:true,
  ready:()=>!mediaOperation && !stallTimer && (activeAudio.paused || activeAudio.readyState>=3),
  lyrics:t=>requestMobileLyrics(t),
  comments:t=>requestMobileComments(t,false,true),
});
const warmingLyrics=new Set();
function stopMetadataWarmup() {
  clearTimeout(metadataTimer);
  clearTimeout(lyricTimer);
  clearTimeout(commentTimer);
  mobileMetadata.cancel();
}
function warmMobileQueue() {
  stopMetadataWarmup();
  const list=queue, index=qIdx, request=playReq;
  const quiet=waitingForPlay && waitingForPlay===list[index];
  const current=()=>list===queue && index===qIdx && request===playReq &&
    (quiet || !activeAudio.paused) && canWarmQueue();
  const ready=()=>current() && !mediaOperation && !stallTimer && (quiet || activeAudio.readyState>=3);
  metadataTimer = setTimeout(()=>{
    if (!ready()) return;
    const t=currentStream?.recording || selectedSource || preparedRecording(list[index]);
    if (!t) return;
    const next=quiet ? audioPlan().slice(1) : upcomingTracks();
    const valid=()=>{
      if (!current() || repeatMode==='one') return false;
      const planned=upcomingTracks();
      return next.every((track,i)=>planned[i]===track);
    };
    const lyrics=next.map(preparedRecording);
    function advanceLyrics() {
      if (!ready() || !valid()) return;
      while (lyrics.length && mobileLyrics.get(mobileLyricKey(lyrics[0]))) lyrics.shift();
      if (lyrics.length && warmingLyrics.size<3) {
        const task=requestMobileLyrics(lyrics.shift());
        warmingLyrics.add(task);
        task.catch(()=>{}).finally(()=>warmingLyrics.delete(task));
      }
      if (lyrics.length) lyricTimer=setTimeout(advanceLyrics,50);
    }
    if (next.length) advanceLyrics();
    // Only speculative comments are delayed. Opening the panel immediately
    // starts or joins its request, even when a lyric service has stalled.
    const pending=[t,...next.map(preparedRecording)];
    function advance() {
      if (!ready()) return;
      while (pending.length && mobileComments.get(mobileCommentKey(pending[0]))) pending.shift();
      if (!pending.length || (pending[0]!==t && !valid())) return;
      if (pendingComments.size<2) requestMobileComments(pending.shift(),false,true).catch(()=>{});
      if (pending.length) commentTimer=setTimeout(advance,100);
    }
    commentTimer=setTimeout(advance,300);
    if (next.length) metadataTimer=setTimeout(()=>{
      if (ready() && valid()) mobileMetadata.schedule([list[index],...next],0,{current:valid,artworkOnly:true});
    },500);
  },45);
}
audioDirect.addEventListener('playing',warmMobileQueue);

function followPlayingRecording(refresh = false) {
  const track = currentStream?.recording || selectedSource || curTrack();
  if (!track) return;
  const d = activeAudio.duration;
  const seconds = Number.isFinite(d) && d > 20 ? d : Number(track.duration_sec) || 0;
  if (refresh || lyricRecordingKey(track) !== lyricRecording || Math.abs(seconds - lyricDuration) > 1.5) {
    loadLyrics({...track, duration_sec:seconds}, playReq,refresh);
  } else syncLyrics(mobilePlaybackTime(), true);
}

function setMobileLyricLines(main, sub, state='ready') {
  // The external overlay needs the title during intros. On the main player
  // it is already visible, so only show a lyric preview when available.
  $('#npLiveLrc').dataset.state = state;
  $('#npLrc1').textContent = state==='ready' ? main : '';
  $('#npLrc2').textContent = state==='ready' ? sub : state==='intro' ? lrcLines[0]?.text || '' : '';
  if ($('#carLrc1')) $('#carLrc1').textContent = main;
  if ($('#carLrc2')) $('#carLrc2').textContent = sub;
  deskLine1 = main; deskLine2 = sub;
  if (deskLrc.enabled) pushDeskLrcState();
}

function clearMobileLyrics() {
  ++lyricRequest;
  lrcLines = []; lrcActive = -1;
  lyricScrollPausedUntil = 0;
  $('#npLrcScroll').scrollTop = 0;
  $('#npLrcScroll').replaceChildren();
  setMobileLyricLines(curTrack()?.song_name || '', curTrack()?.singers || '', 'waiting');
}

async function loadLyrics(track, reqId, force=false) {
  if (reqId !== playReq) return;
  const key = lyricRecordingKey(track);
  if (key !== lyricRecording) lrcOffset = lyricOffsets.get(key) || 0;
  lyricRecording = key;
  lyricDuration = Number(track.duration_sec) || 0;
  clearMobileLyrics();
  const request = lyricRequest;
  $('#npLrc1').style.setProperty('--k-pct', '100%');
  const cached=!force && mobileLyrics.peek(mobileLyricKey(track));
  if (!cached) $('#npLrcScroll').innerHTML = `<div class="empty-box"><span class="spin"></span>正在匹配同步歌词…</div>`;
  // Yield to playAt so setting up audio is ahead of building the lyric list.
  const res = await (cached || requestMobileLyrics(track,force).catch(() => ({ lrc: '', tlyric: '' })));
  if (reqId !== playReq || request !== lyricRequest) return;
  lrcLines = E.parseLRC(res.lrc, res.tlyric);
  const box = $('#npLrcScroll');
  if (!lrcLines.length) {
    box.innerHTML = `<div class="empty-box">纯音乐或暂未收录同步歌词</div>`;
    $('#npLiveLrc').dataset.state = 'empty';
    $('#npLrc2').textContent = '暂无同步歌词';
    return;
  }
  // One DOM update and one listener, even for long bilingual transcripts.
  box.innerHTML = lrcLines.map((line,i) =>
    `<div class="np-lrc-line" data-i="${i}"><span class="ml-txt">${esc(line.text)}</span>` +
    (line.sub ? `<span class="sub">${esc(line.sub)}</span>` : '') + '</div>'
  ).join('');
  if (!activeAudio.paused) startMobKaraokeLoop();
  syncLyrics(mobilePlaybackTime(), true);
}

let lastLyricTap;
$('#npLrcScroll').addEventListener('click', event => {
  const row = event.target.closest('.np-lrc-line');
  const line = row && lrcLines[Number(row.dataset.i)];
  if (!line) return;
  const time = performance.now();
  if (lastLyricTap?.row !== row || time - lastLyricTap.time >= 380) {
    lastLyricTap = {row,time};
    return;
  }
  lastLyricTap = null;
  if (Number.isFinite(activeAudio.duration)) {
    activeAudio.currentTime = Math.max(0, line.t - lrcOffset);
    toast('已跳至该句歌词');
  }
});

let mobKaraokeRaf = 0;
function updateMobKaraokeSweep(c) {
  if (lrcActive < 0 || !lrcLines[lrcActive]) return;
  const curL = lrcLines[lrcActive], nextL = lrcLines[lrcActive + 1];
  const dur = Math.max(0.6, Math.min(10, (nextL && nextL.t > curL.t ? nextL.t : curL.t + 4.5) - curL.t));
  const pct = activeAudio.paused ? '100%' : Math.max(0, Math.min(100, ((c + lrcOffset - curL.t) / dur) * 100)).toFixed(1) + '%';
  if (activeTab === 'player' && !listenPage) $('#npLrc1').style.setProperty('--k-pct', pct);
  if (!$('#fullLyricsOverlay').hidden) {
    const act = $('#npLrcScroll').children[lrcActive];
    if (act) act.style.setProperty('--k-pct', pct);
  }
}

function startMobKaraokeLoop() {
  if (mobKaraokeRaf) return;
  const tick = () => {
    if (activeAudio.paused || !lrcLines.length || listenPage===2 || activeTab!=='player') { mobKaraokeRaf = 0; return; }
    if (!document.hidden && !mediaOperation?.commit) {
      const now = activeAudio.currentTime || 0;
      syncLyrics(now);
      updateMobKaraokeSweep(now);
    }
    mobKaraokeRaf = requestAnimationFrame(tick);
  };
  mobKaraokeRaf = requestAnimationFrame(tick);
}

function syncLyrics(sec, instant = false) {
  if (!lrcLines.length) return;
  const t = sec + lrcOffset;
  const idx = attuneLyricIndex(lrcLines, t, lrcActive);
  if (idx === lrcActive && !instant) return;
  lrcActive = idx;
  const line = idx >= 0 ? lrcLines[idx] : null;
  const next = idx >= 0 && lrcLines[idx + 1] ? lrcLines[idx + 1] : null;
  if (line) {
    setMobileLyricLines(line.text, line.sub || next?.text || '');
  } else {
    setMobileLyricLines(curTrack()?.song_name || '前奏', curTrack()?.singers || '', 'intro');
    $('#npLrc1').style.setProperty('--k-pct', '100%');
    $('#npLrcScroll').scrollTop = 0;
  }
  scrollActiveLyric(instant);
}

// A vertical scroll pauses following. A horizontal page gesture must never
// leave the lyrics parked on an old line, even during a long instrumental.
let lyricScrollPausedUntil = 0;
let resumeLyricTimer, lyricTouch;
function pauseLyricFollow() {
  lyricScrollPausedUntil = Date.now() + 3500;
  clearTimeout(resumeLyricTimer);
  resumeLyricTimer = setTimeout(()=>{
    if (lyricScrollPausedUntil && listenPage===1 && !activeAudio.paused && !lyricTouch) {
      lyricScrollPausedUntil = 0;
      scrollActiveLyric(false);
    }
  },3500);
}
$('#npLrcScroll').addEventListener('wheel',pauseLyricFollow,{passive:true});
$('#npLrcScroll').addEventListener('touchstart',e=>{
  const touch=e.touches[0];
  lyricTouch = touch && {x:touch.clientX,y:touch.clientY};
},{passive:true});
$('#npLrcScroll').addEventListener('touchmove',e=>{
  const touch=e.touches[0];
  if (!lyricTouch || !touch) return;
  if (Math.abs(touch.clientY-lyricTouch.y)>Math.max(8,Math.abs(touch.clientX-lyricTouch.x))) {
    lyricScrollPausedUntil=Infinity;
    lyricTouch.vertical=true;
  }
},{passive:true});
for (const type of ['touchend','touchcancel']) {
  $('#npLrcScroll').addEventListener(type,()=>{
    if (lyricTouch?.vertical || lyricScrollPausedUntil) pauseLyricFollow();
    lyricTouch=null;
  },{passive:true});
}
function scrollActiveLyric(instant) {
  const box = $('#npLrcScroll');
  if (!box || ($('#fullLyricsOverlay').hidden && slide?.to!==1)) {
    updateMobKaraokeSweep(activeAudio.currentTime || 0);
    return;
  }
  box.querySelectorAll('.np-lrc-line.active').forEach(n => { n.classList.remove('active'); n.style.removeProperty('--k-pct'); });
  if (lrcActive < 0) return;
  const node = box.children[lrcActive];
  if (node) {
    node.classList.add('active');
    if (instant || Date.now() > lyricScrollPausedUntil) {
      const br = box.getBoundingClientRect(), nr = node.getBoundingClientRect();
      const top = Math.max(0, box.scrollTop + (nr.top - br.top) - box.clientHeight * 0.36 + nr.height / 2);
      box.scrollTo({ top, behavior: instant || quietMotion.matches ? 'auto' : 'smooth' });
    }
  }
  updateMobKaraokeSweep(activeAudio.currentTime || 0);
}

// ---------------- Full-Screen Hot Comments & Independent "我的评论" Journal ----------------
let mobCmtData = null;
let mobCmtPlat = 'all';
const legacyLikes = loadJSON('attune_mob_cmt_likes', []);
let mobCmtLikes = new Set(Array.isArray(legacyLikes) ? legacyLikes : []);
const savedJournal = loadJSON('attune_mob_my_journal_v1', []);
let mobMyJournal = Array.isArray(savedJournal) ? savedJournal.filter(note=>note?.content) : [];

AttuneLikes.configure({
  savedMessage:'已存到「我的 → 评论 → 赞过的」',
  notify:toast,
  cover:track=>track.cover_url || '',
  position:track=>curTrack() && currentStream && trackKey(track)===trackKey(curTrack()) ? audioDirect.currentTime : -1,
  play(track,position) {
    const i=queue.findIndex(t=>trackKey(t)===trackKey(track));
    if (i>=0) playAt(i,true,position);
    else startQueue([track],0,true,position);
    switchTab('player');
  }
});
function syncWrittenComments() {
  $('#mobCmtTabMine').textContent = mobMyJournal.length ? '我的评论 '+mobMyJournal.length : '我的评论';
  CommentLibrary.refresh();
}
function saveMobMyJournal() {
  try {
    localStorage.setItem('attune_mob_my_journal_v1', JSON.stringify(mobMyJournal));
  } catch { toast('本机存储不可用，评论改动仅在本次使用中生效'); }
  syncWrittenComments();
}
function removeMobileNote(item) {
  const index = mobMyJournal.indexOf(item);
  if (index < 0) throw Error('Missing comment');
  const next = mobMyJournal.slice();
  next.splice(index,1);
  // Commit the deletion only after storage accepts the replacement array.
  localStorage.setItem('attune_mob_my_journal_v1', JSON.stringify(next));
  mobMyJournal = next;
  syncWrittenComments();
  if (mobCmtPlat === 'mine') renderMobComments(curTrack());
  toast('已删除这条评论');
}
function replayMobileNote(item, position = Math.max(0, CommentLibrary.notePosition(item))) {
  const snap = item.trackSnapshot || {id:'mine:'+item.id, song_name:item.song_name, singers:item.singers, cover_url:item.cover_url || ''};
  const index = queue.findIndex(t => trackKey(t)===trackKey(snap));
  if (index >= 0) playAt(index, true, position);
  else startQueue([snap], 0, true, position);
  closeFullComments();
  switchTab('player');
}
CommentLibrary.configure({
  written:()=>mobMyJournal,
  count:()=>mobMyJournal.length,
  play:replayMobileNote,
  remove:removeMobileNote,
});
syncWrittenComments();

function mobPeriodLabel(d) {
  const h = d.getHours();
  if (h < 5) return '深夜'; if (h < 9) return '清晨'; if (h < 12) return '上午';
  if (h < 17) return '午后'; if (h < 20) return '傍晚'; return '夜晚';
}
function mobFmtDateTime(d, withSec = false) {
  const p = (n) => String(n).padStart(2, '0');
  const base = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  return withSec ? `${base}:${p(d.getSeconds())}` : base;
}

function renderJournalIntoBox(box) {
  if (!mobMyJournal.length) {
    box.innerHTML = '<div class="empty-box">还没有听歌随笔<br>在评论页写下想法，之后可以从那一刻回听。</div>';
    return;
  }
  const curK = curTrack() ? trackKey(curTrack()) : '';
  box.innerHTML = mobMyJournal.map((c, idx) => {
    const ck = `${c.song_name || ''}::${c.singers || ''}`;
    const isNow = Boolean(curK && curK === ck);
    return `
      <article class="m-cmt is-mine" data-mjournal="${idx}" style="margin-bottom:8px">
        <div class="m-mine-song">
          ${mobCoverImage(c.cover_url, true)}
          <div class="m-mine-song-txt">
            <strong>《${esc(c.song_name)}》</strong>
            <small>${esc(c.singers || '未知艺人')}</small>
          </div>
          <span class="m-mine-jump">${isNow ? '正在播放' : '播放此曲'}</span>
          <button type="button" class="m-cmt-del" data-mdel="${esc(c.id)}">删除</button>
        </div>
        <div class="m-cmt-body">${esc(c.content)}</div>
        <div class="m-mine-foot">
          <div>评论时间：${esc(c.timeStr || '')}</div>
          <div>听歌时刻：${esc(c.listenSummary || '')}</div>
        </div>
      </article>`;
  }).join('');
  box.querySelectorAll('[data-mjournal]').forEach(card => {
    card.onclick = (e) => {
      if (e.target.closest('[data-mdel]')) return;
      const item = mobMyJournal[Number(card.dataset.mjournal)];
      if (!item) return;
      replayMobileNote(item);
      toast(`已跳转播放《${item.song_name}》`);
    };
  });
  box.querySelectorAll('[data-mdel]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const note = mobMyJournal.find(item => String(item.id) === btn.dataset.mdel);
      try { removeMobileNote(note); }
      catch { toast('未能删除这条评论，请重试'); }
    };
  });
}

function commentCount(data) {
  return Math.max(Number(data?.total)||0, (data?.hot?.length||0)+(data?.latest?.length||0));
}
function commentTotal(data) {
  const count=commentCount(data);
  // This Chinese count only needs digit grouping. Cold Intl initialisation
  // can cost a whole frame on a phone as the comment panel slides in.
  const label=String(count).replace(/\B(?=(\d{3})+(?!\d))/g,',');
  return (Number(data.total)===count?'共 ':'已加载 ') + label + ' 条';
}
let commentPager;
function renderMobComments(track, keepRows = false) {
  commentPager?.disconnect();
  commentPager=null;
  const box = $('#npCmtList');
  if (!box) return;
  $$('#npCmtPlats [data-mcplat]').forEach(b => {
    const selected = b.dataset.mcplat === mobCmtPlat;
    b.classList.toggle('active', selected);
    b.setAttribute('aria-pressed', String(selected));
  });
  if (mobCmtPlat === 'mine') {
    $('#npCmtMeta').textContent = `我的评论手札 · 共 ${mobMyJournal.length} 条`;
    renderJournalIntoBox(box);
    return;
  }
  if (!track) {
    $('#npCmtMeta').textContent='';
    box.innerHTML = '<div class="empty-box">播放任意歌曲即可查看全网热评</div>';
    return;
  }
  const data = mobCmtData;
  if (!data) {
    $('#npCmtMeta').textContent = '正在加载评论…';
    box.innerHTML = '<div class="empty-box"><span class="spin"></span></div>';
    return;
  }
  let hot = [], latest = [];
  if (mobCmtPlat === 'all') {
    hot = data.hot || []; latest = data.latest || [];
    $('#npCmtMeta').textContent = '全网热评 · ' + commentTotal(data);
  } else {
    const bucket = (data.by_platform && data.by_platform[mobCmtPlat]) || {};
    hot = bucket.hot || []; latest = bucket.latest || [];
    $('#npCmtMeta').textContent = (bucket.platform_label || playlistLabels[mobCmtPlat] || mobCmtPlat) + ' · ' + commentTotal(bucket);
  }
  const renderCard = (c, showPlat) => {
    const cid = String(c.id || `${c.user}:${(c.content || '').slice(0, 12)}`);
    const liked = mobCmtLikes.has(cid);
    const cnt = Number(c.liked || 0) + (liked ? 1 : 0);
    const cntTxt = cnt >= 10000 ? `${(cnt / 10000).toFixed(1)}万` : String(cnt);
    return `
      <article class="m-cmt">
        <div class="m-cmt-top">
          <span class="m-cmt-av-txt" aria-hidden="true">${esc(Array.from(c.user || '听')[0])}${c.avatar ? `<img src="${esc(c.avatar)}" alt="" loading="lazy" decoding="async" fetchpriority="low" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>
          <span class="m-cmt-user">${esc(c.user)}</span>
          ${showPlat ? `<span class="m-cmt-plat">${esc(c.platform_label || '热评')}</span>` : ''}
          <button type="button" class="m-cmt-like-btn review-heart${liked ? ' liked' : ''}" data-mlike="${esc(cid)}" data-mbase="${Number(c.liked_count ?? c.liked ?? 0)}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 5a5.6 5.6 0 0 0-8 0 5.6 5.6 0 0 0-8 8l8 8 8-8a5.6 5.6 0 0 0 0-8Z"/></svg><span>${cntTxt}</span></button>
        </div>
        <div class="m-cmt-body">${esc(c.content)}</div>
        ${c.replied ? `<div class="m-cmt-reply">@${esc(c.replied.user)}：${esc(c.replied.content)}</div>` : ''}
      </article>`;
  };
  const comments=[...hot,...latest];
  if (data.pending) $('#npCmtMeta').textContent += ' · 正在补齐';
  if (!comments.length) {
    const msg=data.pending ? '正在获取该平台的评论…' : data.ok===false ?
      '暂未取得评论，可点右上角刷新重试' : '暂未匹配到网友热评，可在下方写下感悟记入「我的评论」';
    box.innerHTML=`<div class="empty-box">${msg}</div>`;
    return;
  }
  // Paint a screenful now. Build further rows just ahead of scrolling, not
  // during the incoming swipe. Bind likes off the live scroll container.
  if (!keepRows) {
    box.replaceChildren();
    box.scrollTop=0;
  }
  let offset=box.childElementCount;
  const batchSize=window.IntersectionObserver ? 8 : comments.length;
  function appendBatch() {
    const rows=comments.slice(offset,offset+batchSize);
    const batch=document.createElement('div');
    batch.innerHTML=rows.map(c=>renderCard(c,mobCmtPlat==='all')).join('');
    batch.querySelectorAll('[data-mlike]').forEach((btn,index) => {
      const base=Number(btn.dataset.mbase || 0);
      AttuneLikes.bind(btn,track,rows[index],liked=>{
        btn.querySelector('i')?.remove();
        btn.title=liked?'取消本机点赞':'仅在本机点赞';
        btn.classList.toggle('liked',liked);
        btn.setAttribute('aria-pressed',String(liked));
        btn.setAttribute('aria-label',liked?'取消本机点赞':'赞这条评论并存到本机');
        const nv=base+Number(liked);
        btn.querySelector('span').textContent=nv>=10000?(nv/10000).toFixed(1)+'万':String(nv);
      },mobCmtLikes.has(btn.dataset.mlike));
    });
    offset+=rows.length;
    box.append(...batch.children);
  }
  if (!offset || !window.IntersectionObserver) appendBatch();
  if (offset<comments.length) {
    commentPager=new IntersectionObserver((entries,pager)=>{
      if (pager!==commentPager || !entries.some(e=>e.isIntersecting)) return;
      pager.disconnect();
      appendBatch();
      if (offset<comments.length) pager.observe(box.lastElementChild);
      else commentPager=null;
    },{root:box,rootMargin:'0px 0px 420px'});
    commentPager.observe(box.lastElementChild);
  }
}

$$('#npCmtPlats [data-mcplat]').forEach(btn => {
  btn.onclick = () => {
    const next = btn.dataset.mcplat || 'all';
    mobCmtPlat = (next === 'mine' && mobCmtPlat === 'mine') ? 'all' : next;
    renderMobComments(curTrack());
  };
});

$('#npCmtComposerForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const inp = $('#npCmtComposerInput');
  const txt = (inp && inp.value || '').trim();
  const t = curTrack();
  if (!t) { toast('请先播放歌曲再写评论'); return; }
  if (!txt) return;
  inp.value = '';
  const nowD = new Date();
  const startD = mobTrackStartedAt > 0 ? new Date(mobTrackStartedAt) : nowD;
  const posSec = isFinite(audioDirect.currentTime) ? Math.floor(audioDirect.currentTime) : 0;
  const posTxt = posSec > 0 ? `（听到 ${E.fmtSec(posSec)} 时写下）` : '';
  const item = {
    id: `mine:${Date.now()}`,
    song_name: t.song_name,
    singers: t.singers || '',
    cover_url: t.cover_url || '',
    content: txt,
    timeStr: mobFmtDateTime(nowD, true),
    listenSummary: `${mobFmtDateTime(startD, false).slice(0, 10)} ${mobPeriodLabel(startD)} ${mobFmtDateTime(startD, false).slice(11)}${posTxt}`,
    ts: Date.now(), listen_pos_sec: posSec,
    trackSnapshot: { ...t, _alts: undefined },
  };
  mobMyJournal = [item, ...mobMyJournal].slice(0, 300);
  saveMobMyJournal();
  if (mobCmtPlat === 'mine') renderMobComments(t);
  toast('已存入「我的评论」（已记录听歌时刻）');
});

let displayedComments;
async function loadComments(track, force = false) {
  if (!track || track!==curTrack()) return;
  const recording = currentStream?.recording || selectedSource || pendingRecording || track;
  const key = mobileCommentKey(recording), request = ++commentRequest;
  const current = () => request===commentRequest && track===curTrack() &&
    key===mobileCommentKey(currentStream?.recording || selectedSource || pendingRecording || track);
  const same=key===lastCmtKey;
  lastCmtKey=key;
  const cached=!force && mobileComments.peek(key);
  if (cached) {
    // Keep scroll and selection when returning from lyrics, even if responses
    // were deliberately merged in reading order rather than popularity.
    if (same && displayedComments===cached && mobCmtPlat!=='mine') return;
    mobCmtData=displayedComments=cached;
    renderMobComments(track);
    return;
  }
  const inflight=!force && pendingComments.get(key);
  if (!same || force || !inflight) {
    mobCmtData=displayedComments=null;
    if (!inflight?.preview && mobCmtPlat!=='mine') renderMobComments(track);
  }
  function accept(res) {
    if (!current() || res===mobCmtData) return;
    const previous=mobCmtData;
    mobCmtData=displayedComments=res;
    if (mobCmtPlat==='mine') return;
    // Retain the rows already being read when another provider completes.
    const keep=previous?.pending && $('#npCmtList').scrollTop>8;
    if (keep && mobCmtPlat==='all') {
      const prior=[...(previous.hot||[]),...(previous.latest||[])];
      const seen=new Set(prior.map(c=>c.id));
      mobCmtData={...res,hot:[...prior,...(res.hot||[]).filter(c=>!seen.has(c.id))],
        latest:(res.latest||[]).filter(c=>!seen.has(c.id))};
    }
    const sameBucket=previous?.pending && previous.by_platform?.[mobCmtPlat] &&
      previous.by_platform[mobCmtPlat]===res.by_platform?.[mobCmtPlat];
    renderMobComments(track,keep && (mobCmtPlat==='all' || sameBucket));
  }
  const read=()=>requestMobileComments(recording,force,false,accept).catch(()=>null);
  let result=await read();
  // Background requests have a tighter deadline. If the listener joined a
  // failed one, retry once with the foreground budget. Never retry stale work.
  if (inflight?.background && !usableComments(result) && current()) result=await read();
  accept(result || {ok:false,hot:[],latest:[],total:0});
}
$('#npCmtReload').onclick = () => {
  if (mobCmtPlat === 'mine') { renderMobComments(curTrack()); return; }
  if (curTrack()) loadComments(curTrack(), true);
};

// ---------------- Outside Camera QR Scanner ("扫一扫") + Native LAN Radar ----------------
let qrStream = null;

function buildLocalSyncPayload() {
  return {
    playlists: store.playlists || [],
    history: store.history || [],
    user_comments: mobMyJournal || [],
  };
}

function applyMergedSync(merged, label) {
  // Preserve additions made while waiting for the desktop or web service.
  merged = E.mergeSyncData(buildLocalSyncPayload(), merged);
  store.playlists = merged.playlists || store.playlists;
  store.history = merged.history || store.history;
  if (Array.isArray(merged.user_comments)) {
    mobMyJournal = merged.user_comments;
    saveMobMyJournal();
  }
  saveStore(); syncFavUI(); updateMineHeroStats();
  if (activeTab === 'library') renderLibrary();
  const msg = `${label}成功！已合并 ${store.playlists.length} 个歌单、${favPlaylist().tracks.length} 首收藏、${mobMyJournal.length} 条我的评论。`;
  if ($('#syncNote')) $('#syncNote').textContent = msg;
  toast(`${label}成功`);
}

async function connectAndSyncLanHost(rawTarget, label = '局域网电脑同步') {
  try {
    toast('正在与电脑双向合并歌单与收藏…');
    const res = await E.syncWithLan({ lanUrl: rawTarget, localPayload: buildLocalSyncPayload() });
    if (res.baseUrl) {
      if ($('#lanUrlInp')) $('#lanUrlInp').value = res.baseUrl;
      localStorage.setItem('attune_mob_lan_url', res.baseUrl);
    }
    applyMergedSync(res.merged, label);
    return true;
  } catch (err) {
    if ($('#syncNote')) $('#syncNote').textContent = err.message || '连接电脑失败，请确认手机与电脑在同一 Wi-Fi';
    toast(err.message || '连接电脑失败');
    return false;
  }
}

function renderDiscoveredHostsInto(container, hosts, onPicked) {
  if (!container) return;
  if (!hosts || !hosts.length) {
    container.hidden = true;
    container.innerHTML = '';
    return;
  }
  container.hidden = false;
  container.innerHTML = hosts.map((h, i) => `
    <button type="button" class="lan-host-item" data-lhost="${i}">
      <div>
        <strong>${esc(h.hostname || 'Attune 电脑端')}</strong>
        <small>${esc(h.baseUrl)}${h.shortCode ? ` · 短码 ${esc(h.shortCode)}` : ''}</small>
      </div>
      <em>一键同步 ›</em>
    </button>`).join('');
  container.querySelectorAll('[data-lhost]').forEach(btn => {
    btn.onclick = () => {
      const h = hosts[Number(btn.dataset.lhost)];
      if (h && onPicked) onPicked(h);
    };
  });
}

async function runLanRadarScan(showToastOnMiss = true, scannerSession) {
  const hint = ($('#lanUrlInp') && $('#lanUrlInp').value.trim()) || localStorage.getItem('attune_mob_lan_url') || '';
  const res = await E.discoverLanDesktops(hint);
  if (scannerSession!==undefined && scannerSession!==qrSession) return [];
  if (res && res.localIp && $('#mobLocalIpBadge')) {
    $('#mobLocalIpBadge').textContent = `手机 Wi-Fi：${res.localIp}`;
  }
  const hosts = (res && res.hosts) || [];
  renderDiscoveredHostsInto($('#discoveredLanHosts'), hosts, async (h) => {
    await connectAndSyncLanHost(h.baseUrl, `与 ${h.hostname || '电脑'} 同步`);
  });
  if (scannerSession!==undefined) renderDiscoveredHostsInto($('#qrRadarHits'), hosts, async (h) => {
    closeQrScanner();
    await connectAndSyncLanHost(h.baseUrl, `与 ${h.hostname || '电脑'} 同步`);
  });
  if (!hosts.length && showToastOnMiss) {
    toast('暂未发现同 Wi-Fi 电脑，请确认电脑端已打开且在同一局域网');
  }
  return hosts;
}

// BarcodeDetector is optional in Android WebView. Load the bundled decoder
// only when needed. Neither the camera stream nor album images leave the device.
let qrDecoderPromise;
let qrSession = 0;
function loadQrDecoder() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  if (!qrDecoderPromise) {
    qrDecoderPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = './vendor/jsQR.min.js';
      script.onload = () => resolve(window.jsQR);
      script.onerror = () => { qrDecoderPromise = null; reject(new Error('无法加载识码组件')); };
      document.head.appendChild(script);
    });
  }
  return qrDecoderPromise;
}

function createQrReader() {
  let detector = null;
  try {
    if (typeof window.BarcodeDetector === 'function') {
      detector = new window.BarcodeDetector({ formats: ['qr_code'] });
    }
  } catch { /* Use the bundled decoder on WebViews without the QR format. */ }
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  let frames = 0;
  return async source => {
    const video = source instanceof HTMLVideoElement;
    if (detector) {
      try {
        const [first] = await detector.detect(source);
        if (first?.rawValue) return first.rawValue;
        if (video && ++frames % 4 !== 0) return '';
      } catch { detector = null; }
    }
    const width = video ? source.videoWidth : source.width;
    const height = video ? source.videoHeight : source.height;
    if (!width || !height || !context) return '';
    const decode = await loadQrDecoder();
    // Bound CPU and memory use on older phones. Keep the full frame for off-centre codes.
    const scale = Math.min(1, (video ? 720 : 1920) / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale)), h = Math.max(1, Math.round(height * scale));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    context.drawImage(source, 0, 0, w, h);
    const image = context.getImageData(0, 0, w, h);
    return decode(image.data, w, h, { inversionAttempts: video ? 'dontInvert' : 'attemptBoth' })?.data || '';
  };
}

// A generic web QR must never be used as a destination for library data.
// LAN sync accepts private IPv4, shared address space (e.g. Tailscale), and mDNS.
function desktopQrUrl(value) {
  try {
    let raw = String(value || '').trim();
    if (raw.startsWith('{')) {
      const json = JSON.parse(raw);
      raw = json.lan_url || json.baseUrl || json.url;
    }
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return '';
    const [a, b] = url.hostname.split('.').map(Number);
    const privateIP = /^\d+(?:\.\d+){3}$/.test(url.hostname) && (
      a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
    return privateIP || /^[a-z0-9.-]+\.local$/i.test(url.hostname) ? url.origin : '';
  } catch { return ''; }
}

let qrCameraId=0, qrFrameTimer, qrWatchdog;
function qrState(state,title,tip,retry='') {
  $('#qrScanOverlay').dataset.state=state;
  $('#qrPlaceholder').hidden=state==='live';
  $('#qrPreview').hidden=state!=='live';
  $('#qrStatusTitle').textContent=title;
  $('#qrStatusTip').textContent=tip;
  $('#qrRetryBtn').hidden=!retry;
  $('#qrRetryBtn').textContent=retry;
}
function stopQrCamera() {
  ++qrCameraId;
  clearTimeout(qrWatchdog);
  clearTimeout(qrFrameTimer);
  qrStream?.getTracks().forEach(track=>track.stop());
  qrStream=null;
  const video=$('#qrVideo');
  video.pause();
  video.srcObject=null;
  const preview=$('#qrPreview');
  preview.hidden=true;
  preview.width=preview.height=1;
}
function pauseQrCamera() {
  stopQrCamera();
  qrState('paused','相机已暂停','可继续扫码，或直接从相册选取二维码','继续扫码');
}
async function startQrCamera() {
  stopQrCamera();
  const camera=qrCameraId;
  const active=()=>camera===qrCameraId && !$('#qrScanOverlay').hidden;
  const fail=(title,tip)=>{
    if (!active()) return;
    stopQrCamera();
    qrState('error',title,tip,'重新开启');
  };
  if (!navigator.mediaDevices?.getUserMedia) {
    fail('相机不可用','请从相册选取二维码，或通过同一 Wi-Fi 发现电脑');
    return;
  }
  qrState('opening','正在开启相机','请在电脑端打开「多端同步」二维码');
  // Do not block the album, LAN or close actions waiting for permission.
  // Capacitor's WebChromeClient requests CAMERA from this video-only call.
  qrWatchdog=setTimeout(()=>{
    if (active()) qrState('waiting','等待相机授权','请允许知音使用相机，也可以从相册识码','重新开启');
  },6500);
  try {
    const stream=await navigator.mediaDevices.getUserMedia({
      video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false,
    });
    if (!active()) { stream.getTracks().forEach(track=>track.stop()); return; }
    qrStream=stream;
    if (document.hidden) { pauseQrCamera(); return; }
    const video=$('#qrVideo'), preview=$('#qrPreview');
    const context=preview.getContext('2d',{alpha:false});
    if (!context || !stream.getVideoTracks().length) throw new Error('camera');
    clearTimeout(qrWatchdog);
    qrWatchdog=setTimeout(()=>fail('相机没有画面','请关闭其他使用相机的应用后重试'),5500);
    stream.getVideoTracks()[0].addEventListener('ended',()=>fail('相机已断开','请检查相机权限或重新开启'),{once:true});
    video.muted=true;
    video.srcObject=stream;
    await video.play();
    if (!active()) return;
    const read=createQrReader();
    let lastTime=-1, lastFrame=performance.now(), nextRead=0, decoding=false;
    const liveHint='将电脑端「多端同步」二维码放入框内';
    const decode=async()=>{
      decoding=true;
      try {
        const data=await read(video);
        if (!active()) return;
        const target=desktopQrUrl(data);
        if (target) {
          closeQrScanner();
          await connectAndSyncLanHost(target,'扫码连接电脑同步');
        } else if (data) $('#qrStatusTip').textContent='请扫描知音电脑端的同步二维码';
      } catch {
        if (active()) $('#qrStatusTip').textContent='暂时无法识码，请从相册选图或发现电脑';
      } finally { decoding=false; }
    };
    // A hidden video feeds only actual frame pixels to the viewfinder. Do
    // not expose the WebView's native poster while play() or permission waits.
    function frame() {
      if (!active()) return;
      const now=performance.now();
      if (document.hidden) { pauseQrCamera(); return; }
      if (now-lastFrame>5000) { fail('相机没有画面','请关闭其他使用相机的应用后重试'); return; }
      const w=video.videoWidth,h=video.videoHeight;
      if (video.readyState>=2 && w && h && video.currentTime!==lastTime) {
        const scale=Math.min(1,960/Math.max(w,h));
        const width=Math.round(w*scale),height=Math.round(h*scale);
        if (preview.width!==width || preview.height!==height) { preview.width=width; preview.height=height; }
        try { context.drawImage(video,0,0,width,height); }
        catch { fail('无法显示相机画面','请重新开启相机或从相册选取二维码'); return; }
        if (lastTime<0) {
          clearTimeout(qrWatchdog);
          qrState('live','',liveHint);
        }
        lastTime=video.currentTime;
        lastFrame=now;
        if (!decoding && now>=nextRead) { nextRead=now+310; decode(); }
      }
      qrFrameTimer=setTimeout(frame,42);
    }
    frame();
  } catch (error) {
    if (error.name==='NotAllowedError' || error.name==='SecurityError')
      fail('未获得相机权限','请在系统设置中允许知音使用相机，或从相册识码');
    else if (error.name==='NotFoundError') fail('未找到相机','请从相册选取二维码，或通过同一 Wi-Fi 发现电脑');
    else fail('相机暂不可用','请关闭其他使用相机的应用，或从相册选取二维码');
  }
}

async function findQrComputers() {
  const session=qrSession,btn=$('#qrRadarBtn'),note=$('#qrRadarNote');
  btn.disabled=true;
  btn.querySelector('span').textContent='正在发现';
  note.textContent='正在查找同一 Wi-Fi 下的电脑';
  try {
    const hosts=await runLanRadarScan(false,session);
    if (session!==qrSession) return;
    note.textContent=hosts.length ? '点选上方电脑，合并歌单与收藏' : '未发现电脑，请确认两端连接同一 Wi-Fi';
  } catch {
    if (session===qrSession) note.textContent='暂时无法发现电脑，请检查 Wi-Fi 或输入短码';
  } finally {
    if (session===qrSession) {
      btn.disabled=false;
      btn.querySelector('span').textContent='重新发现';
    }
  }
}
function openQrScanner() {
  ++qrSession;
  $('#qrScanOverlay').hidden=false;
  $('#qrRadarHits').replaceChildren();
  $('#qrRadarHits').hidden=true;
  findQrComputers();
  return startQrCamera();
}
function closeQrScanner() {
  ++qrSession;
  stopQrCamera();
  $('#qrScanOverlay').hidden=true;
}
window.addEventListener('pagehide',closeQrScanner);
document.addEventListener('visibilitychange',()=>{
  if (document.hidden && qrStream) pauseQrCamera();
});
$('#mineQuickSyncBtn').onclick=openQrScanner;
$('#syncSubScanBtn').onclick=openQrScanner;
$('#qrCloseBtn').onclick=closeQrScanner;
$('#qrRetryBtn').onclick=startQrCamera;
$('#qrGoSyncPageBtn').onclick=()=>{
  closeQrScanner();
  openSettingsOverlay();
  openSyncSubPage();
  $('#lanUrlInp').focus();
  $('#lanUrlInp').select();
};
$('#qrRadarBtn').onclick=findQrComputers;
$('#qrPickImgBtn').onclick=()=>{
  pauseQrCamera();
  $('#qrImageInput').click();
};
$('#qrImageInput').addEventListener('change',async e=>{
  const file=e.target.files?.[0];
  e.target.value='';
  if (!file || $('#qrScanOverlay').hidden) return;
  stopQrCamera();
  const camera=qrCameraId;
  qrState('photo','正在识别图片','图片仅在本机识别');
  const objectUrl=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=objectUrl;
    await image.decode();
    if (camera!==qrCameraId) return;
    const target=desktopQrUrl(await createQrReader()(image));
    if (camera!==qrCameraId) return;
    if (!target) {
      qrState('error','未找到同步二维码','请选取完整的电脑端「多端同步」二维码图片','继续扫码');
      return;
    }
    closeQrScanner();
    await connectAndSyncLanHost(target,'相册扫码同步');
  } catch {
    if (camera===qrCameraId) qrState('error','无法读取图片','请换一张清晰的二维码截图，或通过同一 Wi-Fi 发现电脑','继续扫码');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
});

// Secondary Sync Sub-Page Forms (LAN / WebDAV / GitHub Gist / JSON Backup)
$('#lanUrlInp').value = localStorage.getItem('attune_mob_lan_url') || '';
$('#davUrlInp').value = localStorage.getItem('attune_mob_dav_url') || '';
$('#davUserInp').value = localStorage.getItem('attune_mob_dav_user') || '';
$('#davPassInp').value = localStorage.getItem('attune_mob_dav_pass') || '';
$('#gistTokenInp').value = localStorage.getItem('attune_mob_gist_token') || '';
$('#gistIdInp').value = localStorage.getItem('attune_mob_gist_id') || '';

$('#autoScanLanBtn').onclick = async () => {
  const btn = $('#autoScanLanBtn');
  btn.disabled = true;
  $('#syncNote').textContent = '正在通过 UDP 广播与全子网雷达搜索同一 Wi-Fi 下的电脑…';
  try {
    const hosts = await runLanRadarScan(false);
    if (hosts.length >= 1) {
      await connectAndSyncLanHost(hosts[0].baseUrl, `自动发现 ${hosts[0].hostname || '电脑'} 同步`);
    } else {
      $('#syncNote').textContent = '未扫到电脑：请确认电脑端 Attune 已打开，且手机与电脑连在同一个 Wi-Fi（未开启访客网络隔离），也可输入电脑快连短码。';
      toast('未发现电脑，请确认同 Wi-Fi 且电脑端已打开');
    }
  } finally {
    btn.disabled = false;
  }
};

$('#syncLanForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const raw = $('#lanUrlInp').value.trim();
  if (!raw) { toast('请输入电脑短码或自动搜索'); return; }
  $('#syncLanBtn').disabled = true;
  await connectAndSyncLanHost(raw, '局域网直连同步');
  $('#syncLanBtn').disabled = false;
});

$('#handoffPullBtn').onclick = async () => {
  let raw = $('#lanUrlInp').value.trim() || localStorage.getItem('attune_mob_lan_url') || '';
  if (!raw) {
    const hosts = await runLanRadarScan(false);
    if (hosts[0]) raw = hosts[0].baseUrl;
  }
  if (!raw) { toast('请先自动搜索电脑或输入短码'); return; }
  try {
    const res = await E.handoffPullFromDesktop(raw);
    localStorage.setItem('attune_mob_lan_url', res.baseUrl);
    $('#lanUrlInp').value = res.baseUrl;
    const ho = res.handoff;
    const tr = {
      ...ho.track,
      id: ho.track.id || ho.track.track_id || `${ho.track.song_name}::${ho.track.singers}`,
      song_name: ho.track.song_name || ho.track.title,
      singers: ho.track.singers || ho.track.artist || '',
      cover_url: ho.track.cover_url || ho.track.cover || '',
    };
    startQueue([tr], 0, true, Number(ho.position_sec) || 0);
    closeSyncSubPage(); closeSettingsOverlay(); switchTab('player');
    toast(`已接力电脑播放《${tr.song_name}》`);
  } catch (err) {
    toast(err.message || '接力失败');
  }
};

$('#handoffPushBtn').onclick = async () => {
  let raw = $('#lanUrlInp').value.trim() || localStorage.getItem('attune_mob_lan_url') || '';
  if (!raw) {
    const hosts = await runLanRadarScan(false);
    if (hosts[0]) raw = hosts[0].baseUrl;
  }
  if (!raw) { toast('请先自动搜索电脑或输入短码'); return; }
  const cur = curTrack();
  if (!cur || !cur.song_name) { toast('手机当前没有正在播放的曲目'); return; }
  try {
    const pos = isFinite(audioDirect.currentTime) ? audioDirect.currentTime : 0;
    const res = await E.handoffPushToDesktop({ lanUrl: raw, track: cur, positionSec: pos });
    localStorage.setItem('attune_mob_lan_url', res.baseUrl);
    $('#lanUrlInp').value = res.baseUrl;
    toast(`已推送《${cur.song_name}》到电脑续播`);
  } catch (err) {
    toast(err.message || '推送失败');
  }
};

$$('#syncModeTabs [data-smode]').forEach(btn => {
  btn.onclick = () => {
    const m = btn.dataset.smode;
    $$('#syncModeTabs [data-smode]').forEach(x => x.classList.toggle('active', x === btn));
    $('#syncDavForm').hidden = m !== 'webdav';
    $('#syncForm').hidden = m !== 'gist';
  };
});

$('#syncDavForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const url = $('#davUrlInp').value.trim(), username = $('#davUserInp').value.trim(), password = $('#davPassInp').value.trim();
  if (!url || !username || !password) { toast('请填写完整 WebDAV 信息'); return; }
  localStorage.setItem('attune_mob_dav_url', url);
  localStorage.setItem('attune_mob_dav_user', username);
  localStorage.setItem('attune_mob_dav_pass', password);
  $('#syncDavBtn').disabled = true;
  try {
    const res = await E.syncWithWebDav({ url, username, password, localPayload: buildLocalSyncPayload() });
    applyMergedSync(res.merged, 'WebDAV 同步');
  } catch (err) {
    toast(err.message || 'WebDAV 同步失败');
  } finally { $('#syncDavBtn').disabled = false; }
});

$('#syncForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const token = $('#gistTokenInp').value.trim(), gistId = $('#gistIdInp').value.trim();
  if (!token) { toast('请填写 GitHub Token'); return; }
  localStorage.setItem('attune_mob_gist_token', token);
  $('#syncNowBtn').disabled = true;
  try {
    const res = await E.syncWithGist({ token, gistId, localPayload: buildLocalSyncPayload() });
    if (res.gistId) { $('#gistIdInp').value = res.gistId; localStorage.setItem('attune_mob_gist_id', res.gistId); }
    applyMergedSync(res.merged, 'GitHub 同步');
  } catch {
    toast('GitHub 同步失败');
  } finally { $('#syncNowBtn').disabled = false; }
});

$('#mobExportJsonBtn').onclick = () => {
  const payload = JSON.stringify({ updated_at: Date.now(), playlists: store.playlists, history: store.history, user_comments: mobMyJournal }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'attune-backup.json';
  document.body.appendChild(a); a.click(); a.remove();
  toast('已导出歌单备份 attune-backup.json');
};
$('#mobImportJsonBtn').onclick = () => $('#mobImportJsonInp').click();
$('#mobImportJsonInp').addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0]; e.target.value = '';
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const parsed = JSON.parse(String(r.result || '{}'));
      const merged = E.mergeSyncData(buildLocalSyncPayload(), parsed);
      applyMergedSync(merged, 'JSON 备份恢复');
    } catch { toast('备份文件格式有误'); }
  };
  r.readAsText(file);
});

// Coffee Modal & In-App APK Auto-Updater
if ($('#mobCoffeeBtn')) $('#mobCoffeeBtn').onclick = () => { $('#mobCoffeeModal details.support-invite').open = false; $('#mobCoffeeModal').hidden = false; };
if ($('#mobCoffeeCloseBtn')) $('#mobCoffeeCloseBtn').onclick = () => { $('#mobCoffeeModal').hidden = true; };
if ($('#mobCoffeeBg')) $('#mobCoffeeBg').onclick = () => { $('#mobCoffeeModal').hidden = true; };

let latestUpdateUrl = '', latestUpdateUrls = [], latestUpdateVer = '', apkUpdating = false;
function openExternal(url) {
  if (!url) return;
  if (Native && typeof Native.openExternalUrl === 'function') Native.openExternalUrl({ url }).catch(() => window.open(url, '_blank'));
  else window.open(url, '_blank');
}

if (Native && typeof Native.addListener === 'function') {
  Native.addListener('apkDownloadProgress', (ev) => {
    if (!apkUpdating) return;
    const pct = Number(ev && ev.percent) || 0;
    const dlMb = ev && ev.downloadedMb ? `${ev.downloadedMb}` : '';
    const totMb = ev && ev.totalMb ? `/${ev.totalMb} MB` : (dlMb ? ' MB' : '');
    const stage = (ev && ev.stage) || 'downloading';
    if ($('#mobUpdateProgWrap')) $('#mobUpdateProgWrap').hidden = false;
    if ($('#mobUpdateProgFill')) $('#mobUpdateProgFill').style.width = `${Math.max(3, Math.min(100, pct))}%`;
    const label = stage === 'connecting'
      ? `正在连接下载节点 ${((ev && ev.mirrorIndex) || 0) + 1}…`
      : (stage === 'ready' ? '下载完成，正在调起系统安装器…' : `正在下载新版本 ${pct}%${dlMb ? `（${dlMb}${totMb}）` : ''}`);
    if ($('#mobUpdateProgText')) $('#mobUpdateProgText').textContent = label;
    if ($('#mobUpdateDesc')) $('#mobUpdateDesc').textContent = label;
    if ($('#mobUpdateStatus')) $('#mobUpdateStatus').textContent = label;
    if ($('#mobUpdateGoBtn')) $('#mobUpdateGoBtn').textContent = pct >= 100 ? '安装中' : `${pct}%`;
    if ($('#mobInstallUpdateBtn')) $('#mobInstallUpdateBtn').textContent = pct >= 100 ? '安装中' : `${pct}%`;
  });
}

async function startAndroidInAppUpdate() {
  if (apkUpdating) return;
  const urls = latestUpdateUrls.length ? latestUpdateUrls : (latestUpdateUrl ? [latestUpdateUrl] : []);
  if (!urls.length) { toast('未获取到更新地址'); return; }
  const isAndroidNative = /android/i.test(navigator.userAgent || '') && Native && typeof Native.installApkUpdate === 'function';
  if (!isAndroidNative) { openExternal(urls[0]); return; }
  apkUpdating = true;
  const requestedVersion = latestUpdateVer;
  let failure = '';
  $('#mobUpdateGoBtn').onclick = startAndroidInAppUpdate;
  $('#mobUpdateBanner').hidden=false;
  $('#mobUpdateTitle').textContent='正在更新至 v'+latestUpdateVer;
  $('#mobUpdateDesc').textContent='正在准备安装包…';
  if ($('#mobUpdateGoBtn')) { $('#mobUpdateGoBtn').disabled = true; $('#mobUpdateGoBtn').textContent = '下载中…'; }
  if ($('#mobInstallUpdateBtn')) { $('#mobInstallUpdateBtn').disabled = true; $('#mobInstallUpdateBtn').textContent = '下载中…'; }
  if ($('#mobUpdateProgWrap')) $('#mobUpdateProgWrap').hidden = false;
  toast('开始应用内下载新版安装包…');
  try {
    const res = await Native.installApkUpdate({ urls, version: requestedVersion });
    if (res && res.ok) {
      $('#mobUpdateStatus').textContent='已调起系统安装器';
      toast('已调起系统安装器');
    } else if (res && res.needInstallPermission) {
      const msg = '请开启「允许安装未知应用」后返回再点一次「立即安装」';
      if ($('#mobUpdateStatus')) $('#mobUpdateStatus').textContent = msg;
      toast(msg);
    } else {
      failure = String(res?.error || '安装包下载失败，请稍后重试').slice(0, 80);
    }
  } catch {
    failure = '暂时无法更新，请稍后重试';
  } finally {
    apkUpdating = false;
    $('#mobUpdateBanner').hidden=!failure;
    $('#mobUpdateProgWrap').hidden=true;
    if ($('#mobUpdateGoBtn')) { $('#mobUpdateGoBtn').disabled = false; $('#mobUpdateGoBtn').textContent = '立即更新'; }
    if ($('#mobInstallUpdateBtn')) { $('#mobInstallUpdateBtn').disabled = false; $('#mobInstallUpdateBtn').textContent = failure ? '重试' : '立即安装'; }
    if (failure) {
      $('#mobUpdateTitle').textContent='未能更新至 v'+requestedVersion;
      $('#mobUpdateDesc').textContent=failure;
      $('#mobUpdateStatus').textContent=failure;
      $('#mobUpdateGoBtn').textContent='官方发布页';
      $('#mobUpdateGoBtn').onclick=()=>{
        $('#mobUpdateBanner').hidden=true;
        openExternal(AttuneUpdates.release(requestedVersion));
      };
    }
  }
}

const mobileUpdates=AttuneUpdates.create({
  scope:'mobile', busy:()=>apkUpdating, notify:toast,
  async probe() {
    await syncVersionBadges();
    const info=await E.checkAppUpdate(APP_VERSION);
    if (!info?.ok || (info.hasUpdate && !/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(info.latestVersion))) return null;
    const current=APP_VERSION, version=info.latestVersion;
    if (!info.hasUpdate || version!==latestUpdateVer) $('#mobUpdateBanner').hidden=true;
    const status=$('#mobUpdateStatus'), button=$('#mobInstallUpdateBtn');
    button.hidden=!info.hasUpdate;
    if (!info.hasUpdate) {
      latestUpdateVer=latestUpdateUrl='';
      latestUpdateUrls=[];
      status.textContent='当前已是最新版本 v'+current;
      return {current};
    }
    const android=/android/i.test(navigator.userAgent) && typeof Native?.installApkUpdate==='function';
    latestUpdateVer=version;
    const release=AttuneUpdates.release(version);
    latestUpdateUrl=android ? release.replace('/tag/','/download/')+'/Attune-Android.apk' : release;
    latestUpdateUrls=[latestUpdateUrl];
    status.textContent='发现新版本 v'+version+' · 当前 v'+current;
    button.textContent=android ? '安装 v'+version : '查看新版';
    return {
      current,version,notes:info.notes,
      hint:android ? '下载后将打开系统安装器，由你确认安装。' :
        '前往官方发布页查看更新说明。iOS 需使用已签名的应用安装。',
      install:startAndroidInAppUpdate,
    };
  },
});
async function checkMobileUpdates(manual=false) {
  const btn=$('#mobCheckUpdateBtn');
  if (manual) { btn.disabled=true; btn.textContent='检查中…'; }
  try { await mobileUpdates.check(manual); }
  finally { if (manual) { btn.disabled=false; btn.textContent='检查更新'; } }
}
mobileUpdates.start();
$('#mobCheckUpdateBtn').onclick = () => checkMobileUpdates(true);
$('#mobUpdateGoBtn').onclick = () => startAndroidInAppUpdate();
if ($('#mobInstallUpdateBtn')) $('#mobInstallUpdateBtn').onclick = () => startAndroidInAppUpdate();
$('#mobUpdateDismissBtn').onclick = () => { $('#mobUpdateBanner').hidden = true; };

// Read actual resident bytes on demand. The presence of an address or a
// pending bridge call is not evidence that the decoder can use a prefix.
let warmSnapshot=0;
async function inspectQueueWarmth() {
  const card=$('#queueWarmCheck'), output=$('#queueWarmResult');
  const request=++warmSnapshot;
  if (!Native?.audioPrefixStatus || !card.closest('details').open || document.hidden) return;
  card.hidden=false;
  const planned=audioPlan(), play=playReq;
  if (!planned.length) {
    output.textContent=repeatMode==='one' ? '单曲循环中' : '暂无待播歌曲';
    return;
  }
  output.textContent='正在读取本机缓存…';
  let timer;
  const entries=await Promise.race([
    Promise.all(planned.map(async track=>{
      const slot=nextAddresses.find(s=>freshAddress(s) && sameQueueRecording(track,s.track));
      const ticket=slot?.ticket?.prefixId;
      const url=slot?.stream?.effectiveUrl || slot?.stream?.url || slot?.ticket?.prefixUrl;
      if (!ticket || !url) return 0;
      const state=await Native.audioPrefixStatus({ticket,url});
      if (!Number.isFinite(state?.bytes)) throw new Error('Unavailable');
      return slot.ticket.prefixId===ticket && nextAddresses.includes(slot) ? state.bytes : 0;
    })).catch(()=>null),
    new Promise(resolve=>{timer=setTimeout(()=>resolve(null),750);}),
  ]);
  clearTimeout(timer);
  if (request!==warmSnapshot) return;
  const current=audioPlan();
  if (play!==playReq || current.length!==planned.length || current.some((t,i)=>t!==planned[i])) {
    output.textContent='待播清单已变化，请刷新';
    return;
  }
  const tracks=planned.map(preparedRecording);
  const lyrics=tracks.filter(t=>mobileLyrics.peek(mobileLyricKey(t))).length;
  const comments=tracks.filter(t=>mobileComments.peek(mobileCommentKey(t))).length;
  const total=tracks.length;
  const bytes=entries?.reduce((sum,n)=>sum+n,0);
  const size=bytes>=1048576 ? (bytes/1048576).toFixed(1)+' MiB' : Math.round(bytes/1024)+' KiB';
  const audio=entries ? '音频 '+entries.filter(n=>n>0).length+'/'+total+' · '+size : '音频预读暂不可查';
  output.textContent=audio+'\n歌词 '+lyrics+'/'+total+' · 评论 '+comments+'/'+total;
}
$('#queueWarmCheck').closest('details').addEventListener('toggle',inspectQueueWarmth);
$('#refreshWarmCheck').onclick=inspectQueueWarmth;
$('#testNetwork').onclick = async () => {
  const button = $('#testNetwork'), result = $('#connectionResult');
  if (button.disabled) return;
  button.disabled = true;
  result.textContent = '正在检查平台连接…';
  try {
    const [rows,network] = await Promise.all([
      E.checkConnectivity(),
      Native?.networkStatus ? Promise.race([Native.networkStatus().catch(()=>null),
        new Promise(resolve=>setTimeout(()=>resolve(null),1200))]) : null,
    ]);
    result.replaceChildren();
    inspectQueueWarmth();
    if (network?.transport) {
      const summary=document.createElement('small');
      summary.textContent = [network.transport,network.vpn ? '已检测到 VPN' : '未检测到 VPN',
        network.validated ? '系统已验证联网' : '系统尚未确认联网'].join(' · ');
      result.append(summary);
    }
    if (currentStream?.observed && !currentStream.local) {
      const row=document.createElement('div'), value=document.createElement('strong');
      value.textContent=currentStream.prefixBytes ? '命中预读 · '+Math.round(currentStream.prefixBytes/1024)+' KiB' : '常规加载';
      row.append('当前音频',value);
      result.append(row);
    }
    for (const {label, ok, ms, reason, fallback} of rows) {
      const row = document.createElement('div'), value = document.createElement('strong');
      value.textContent = ok ? (fallback ? '备用 · ' : '') + Math.round(ms) + ' ms' : reason || '暂不可用';
      row.append(label, value);
      result.append(row);
    }
    const note = document.createElement('small');
    note.textContent = rows.some(r=>r.ok) ? '耗时包含备用接口重试。具体歌曲能否播放仍取决于授权和音频服务器。' :
      '请检查系统是否允许知音使用无线局域网或移动数据，再切换网络复测。';
    result.append(note);
  } catch {
    result.textContent='检测未完成，请重新检测。';
  } finally {
    button.disabled=false;
    button.textContent='重新检测';
  }
};
let reconnectTimer;
function scheduleCatalogueRecovery() {
  clearTimeout(reconnectTimer);
  if (document.hidden || navigator.onLine === false) return;
  reconnectTimer = setTimeout(async () => {
    if (document.hidden || navigator.onLine === false) return;
    if (activeTab === 'player' && !playReq && !queue.length) {
      // A permission prompt or a network handover can finish before the
      // original request fails. Don't reuse that failing request as a retry.
      const loading = pendingCharts.get('taste');
      if (loading) await loading.promise;
      if (!document.hidden && activeTab === 'player' && startupMissing && navigator.onLine !== false)
        fillFirstQueue(false);
      return;
    }
    if (activeTab!=='discover' || $('#discoverHomeArea').hidden) return;
    if (discoverSection === 'plaza') {
      if (!playlistQuery && $('#mobPlazaMoreBtn').dataset.retry && !mobPlazaPage) loadMobilePublicPlaza();
    } else if (staleCharts.has(activeChart)) showChart();
  }, 450);
}
window.addEventListener('online', scheduleCatalogueRecovery);
document.addEventListener('visibilitychange', scheduleCatalogueRecovery);
navigator.connection?.addEventListener?.('change', scheduleCatalogueRecovery);
// Some system dialogs return focus without changing the WebView's visibility.
window.addEventListener('focus', () => {
  if (activeTab === 'player' && !playReq && !queue.length) scheduleCatalogueRecovery();
});
// On a new installation the network may become available only after the
// first prompt. A delayed recovery may populate the cover but must never
// start sound unexpectedly or overwrite an explicit selection/cleared queue.
let startupMissing=false;
async function fillFirstQueue(autoPlay) {
  if (playReq || queue.length) return;
  startupMissing=false;
  reportPlayback();
  $('#npTitle').textContent='正在加载推荐…';
  const saved = store.history?.length ? store.history : store.downloads;
  const rec = saved?.length ? saved : await loadChart('taste');
  if (playReq || queue.length) return;
  if (rec?.length) {
    queue = rec.map(t => ({ ...t }));
    playAt(0,autoPlay,launch.position(queue[0]));
  } else {
    startupMissing=true;
    $('#npTitle').textContent='暂时没有连上曲库';
    $('#npArtist').textContent='可在「我的 → 设置」检查网络';
    $('#npArtist').disabled=true;
    reportPlayback('推荐加载失败');
  }
}
async function bootAttuneMobile() {
  syncVersionBadges();
  switchTab('player');
  updateMineHeroStats();

  // Restore last listening session onto the Center Player immediately, or preload Daily Taste!
  const savedQ = loadJSON('attune_mob_last_queue_v1', null);
  if (savedQ?.cleared && !savedQ.tracks?.length) {
    showEmptyQueue();
  } else if (savedQ && Array.isArray(savedQ.tracks) && savedQ.tracks.length > 0) {
    queue = savedQ.tracks.map(E.mobileRecording);
    const idx = Math.min(queue.length - 1, Math.max(0, Number(savedQ.idx) || 0));
    playAt(idx, launch.enabled(), launch.position(queue[idx]));
  } else {
    await fillFirstQueue(launch.enabled());
    if (startupMissing && navigator.onLine !== false) {
      setTimeout(() => {
        if (!document.hidden && navigator.onLine !== false && activeTab==='player' && startupMissing) fillFirstQueue(false);
      }, 1600);
    }
  }

  if (deskLrc.enabled) pushDeskLrcState();

}

bootAttuneMobile();
