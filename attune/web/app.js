'use strict';

/* ------------------------------------------------------------------ */
/* SF Symbols-style inline SVG icon library (zero emojis!)             */
/* ------------------------------------------------------------------ */
const SVG = {
  play:       `<svg class="sf-fill" viewBox="0 0 24 24" width="14" height="14"><polygon points="6,4 20,12 6,20"/></svg>`,
  playLg:     `<svg class="sf-fill" viewBox="0 0 24 24" width="16" height="16"><polygon points="6,4 20,12 6,20"/></svg>`,
  playMain:   `<svg viewBox="0 0 24 24" width="18" height="18"><polygon points="7.5,4.5 20,12 7.5,19.5" fill="currentColor"/></svg>`,
  pauseMain:  `<svg viewBox="0 0 24 24" width="18" height="18"><rect x="6" y="4.5" width="4.2" height="15" rx="1.4" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.4" fill="currentColor"/></svg>`,
  miniWin:    `<svg class="sf" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><rect x="11" y="11" width="7" height="6" rx="1.2" fill="currentColor" stroke="none"/></svg>`,
  splitPane:  `<svg class="sf" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 12h18M7 8h6M7 16h9"/></svg>`,
  heart:      `<svg class="sf" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`,
  heartFill:  `<svg class="sf" viewBox="0 0 24 24" style="fill:currentColor"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`,
  more:       `<svg class="sf" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>`,
  queueNext:  `<svg class="sf" viewBox="0 0 24 24"><path d="M4 6h16M4 12h10M4 18h6M16 14v6M13 17h6"/></svg>`,
  plus:       `<svg class="sf" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>`,
  swap:       `<svg class="sf" viewBox="0 0 24 24"><path d="M21 7H7m0 0l4-4M7 7l4 4M3 17h14m0 0l-4-4m4 4l-4 4"/></svg>`,
  download:   `<svg class="sf" viewBox="0 0 24 24"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/></svg>`,
  check:      `<svg class="sf" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>`,
  finder:     `<svg class="sf" viewBox="0 0 24 24"><path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/></svg>`,
  trash:      `<svg class="sf" viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2m-9 0l1 14h8l1-14"/></svg>`,
  search:     `<svg class="sf" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
  list:       `<svg class="sf" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg>`,
  moon:       `<svg class="sf" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
  note:       `<svg class="sf" viewBox="0 0 24 24"><path d="M9 18V6l12-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  x:          `<svg class="sf" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  disc:       `<svg class="sf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.8"/></svg>`,
  headphones: `<svg class="sf" viewBox="0 0 24 24"><path d="M3 18v-6a9 9 0 0118 0v6"/><path d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"/></svg>`,
  radio:      `<svg class="sf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><path d="M8.5 15.5a5 5 0 010-7m7 0a5 5 0 010 7M5.5 18.5a9.2 9.2 0 010-13m13 0a9.2 9.2 0 010 13"/></svg>`,
  bolt:       `<svg class="sf" viewBox="0 0 24 24"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10"/></svg>`,
  globe:      `<svg class="sf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/></svg>`,
  volHigh:    `<polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" stroke="none"/><path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"/>`,
  volLow:     `<polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" stroke="none"/><path d="M15.54 8.46a5 5 0 010 7.07"/>`,
  volMute:    `<polygon points="11,5 6,9 2,9 2,15 6,15 11,19" fill="currentColor" stroke="none"/><path d="M22 9l-6 6M16 9l6 6"/>`,
  deskLrc:    `<svg class="sf" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 11h10M9 15h6"/></svg>`,
  lock:       `<svg class="sf" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>`,
  resetPos:   `<svg class="sf" viewBox="0 0 24 24"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
  dislike:    `<svg class="sf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>`,
  comment:    `<svg class="sf" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>`,
  mic:        `<svg class="sf" viewBox="0 0 24 24"><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8"/></svg>`,
  sliders:    `<svg class="sf" viewBox="0 0 24 24"><path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6m2-6h6m2 8h6"/></svg>`,
  clock:      `<svg class="sf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
};

/* ------------------------------------------------------------------ */
/* Seamless One-Time Storage Migration (lyra_* -> attune_*)            */
/* ------------------------------------------------------------------ */
try {
  if (!localStorage.getItem('attune_ls_migrated_v30')) {
    const legacyKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('lyra_')) legacyKeys.push(k);
    }
    legacyKeys.forEach(k => {
      const nk = 'attune_' + k.slice(5);
      if (localStorage.getItem(nk) === null) localStorage.setItem(nk, localStorage.getItem(k));
    });
    localStorage.setItem('attune_ls_migrated_v30', '1');
  }
} catch {}

/* ------------------------------------------------------------------ */
/* Native macOS App (Attune.app) WKWebView Bridge                      */
/* ------------------------------------------------------------------ */
const NATIVE_HANDLER = (window.webkit && window.webkit.messageHandlers && (window.webkit.messageHandlers.attune || window.webkit.messageHandlers.lyra)) || null;
const IS_NATIVE_MAC = Boolean(NATIVE_HANDLER);
let hasDesktopLyrics = IS_NATIVE_MAC;
let lyricsMessages = Promise.resolve();
if (IS_NATIVE_MAC) document.documentElement.classList.add('is-native-mac');
else {
  for (const k of document.querySelectorAll('.sc-row kbd')) {
    if (k.textContent.includes('⌘⇧')) k.closest('.sc-row').hidden = true;
  }
  document.querySelector('[data-ptab="desktopLyrics"]').hidden = true;
}
if ('serviceWorker' in navigator && !IS_NATIVE_MAC) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

let desktopLyricsState = {
  visible: false, locked: false, layout: 'h_double', lineSpacing: 2, subScale: 62,
  prevScale: 62, prevOpacity: 75, nextOpacity: 88,
  fontFamily: 'system', fontWeight: 'bold', alignment: 'center', strokeLevel: 'medium',
  color: 'cover', karaoke: true, autoFade: true, fontSize: 28, opacity: 100,
};
let iconCatalog = [];
const DEFAULT_APP_ICON = 'attune_moon_ru';
let currentAppIcon = localStorage.getItem('attune_app_icon') || DEFAULT_APP_ICON;
let currentUiFont = localStorage.getItem('attune_ui_font') || 'system';
let hasCustomWallpaper = false;
let wpBlur = Number(localStorage.getItem('attune_wp_blur') ?? 0);
let wpDim = Number(localStorage.getItem('attune_wp_dim') ?? 25);
let isMiniPlayerMode = false;
let lastNativeLyricKey = '';
let downloadedTrackKeys = new Set();
let lyricRequestId = 0;
let lyricIsTimed = true;
let lyricSourceLabel = '';
let lastCommentsTrackKey = '';
let currentSyncProvider = 'gist';
let showPreviewTracks = false;
let mergedDuplicateCount = 0;

function postNative(payload) {
  try {
    if (NATIVE_HANDLER) NATIVE_HANDLER.postMessage(payload);
    else if (hasDesktopLyrics && (/DesktopLyrics/.test(payload.type) || ['lyric','coverColor'].includes(payload.type))) {
      // pywebview executes calls on separate threads. Preserve gesture / seek order.
      lyricsMessages = lyricsMessages.then(() => window.pywebview.api.attune_lyrics(payload)).catch(() => {
        if (hasDesktopLyrics) toast('桌面歌词窗口连接失败，请重新打开客户端');
        hasDesktopLyrics = false;
        document.documentElement.classList.remove('has-qt-lyrics');
        document.querySelector('[data-ptab="desktopLyrics"]').hidden = true;
        syncDockColumnsUI(true);
      });
    }
  } catch {}
}

// WebKit does not implement Electron's drag regions. Publish only the empty
// title bar, leaving the navigation buttons in the web view.
if (IS_NATIVE_MAC) {
  const bar = document.getElementById('stageNavBar');
  const left = bar.querySelector('.stage-nav-btns');
  const sidebar = document.querySelector('.sidebar');
  let scheduled=false;
  const update = () => {
    if (scheduled) return;
    scheduled=true;
    requestAnimationFrame(() => {
      scheduled=false;
      const r=bar.getBoundingClientRect(), x=left.getBoundingClientRect().right+2;
      const end=r.right-2;
      const test=document.elementFromPoint((x+end)/2,Math.min(29,r.bottom-3));
      postNative({type:'titlebar',width:innerWidth,sidebar:sidebar.getBoundingClientRect().right,
        start:x,end,depth:bar.contains(test)?r.bottom:0});
    });
  };
  const size = new ResizeObserver(update);
  [bar, left, sidebar].forEach(el=>size.observe(el));
  const observe = new MutationObserver(update);
  observe.observe(document.body,{attributes:true,attributeFilter:['class']});
  document.querySelectorAll('dialog,.modal-backdrop,[role=dialog]').forEach(el=>{
    observe.observe(el,{attributes:true,attributeFilter:['hidden','open','class']});
  });
  window.addEventListener('resize',update);
  update();
}

function connectDesktopLyrics() {
  if (hasDesktopLyrics || !window.pywebview?.api?.attune_lyrics) return;
  hasDesktopLyrics = true;
  document.documentElement.classList.add('has-qt-lyrics');
  document.querySelector('[data-ptab="desktopLyrics"]').hidden = false;
  postNative({type:'initDesktopLyrics'});
}
window.addEventListener('pywebviewready', connectDesktopLyrics);
window.addEventListener('load', connectDesktopLyrics);

function pushNativeLyric(force = false) {
  if (!hasDesktopLyrics) return;
  const cur = currentTrack();
  const playing = Boolean(cur && !audio.paused);
  let main = cur ? stripSiteWm(cur.song_name) : 'Attune · 知音';
  let sub = cur ? stripSiteWm(cur.singers) : '选择一首歌开始播放';
  const previous = cur && lyricActive > 0 ? lyricLines[lyricActive - 1]?.text || '' : '';
  const next = cur ? lyricLines[lyricActive + 1]?.text || '' : '';
  let lineStart = null;
  let lineEnd = null;
  const nowAdjusted = getRealPlaybackTime() + lyricOffset;

  if (cur && lyricLines.length && lyricActive >= 0 && lyricLines[lyricActive]) {
    const line = lyricLines[lyricActive];
    main = line.text || cur.song_name;
    const nextLine = lyricLines[lyricActive + 1];
    sub = line.sub || (nextLine && nextLine.text ? nextLine.text : `${cur.song_name} · ${cur.singers}`);
    if (line.t != null) {
      lineStart = line.t;
      const rawEnd = (nextLine && nextLine.t != null && nextLine.t > line.t + 0.25)
        ? nextLine.t
        : (isFinite(audio.duration) && audio.duration > line.t + 0.5 ? Math.min(audio.duration, line.t + 5.5) : line.t + 4.5);
      lineEnd = Math.min(lineStart + 12.0, Math.max(lineStart + 0.8, rawEnd));
    }
  }
  const key = `${previous}\n${main}\n${sub}\n${next}\n${playing ? 1 : 0}\n${lineStart}`;
  if (!force && key === lastNativeLyricKey) return;
  lastNativeLyricKey = key;
  const payload = {
    type: 'lyric',
    main, sub, previous, next,
    title: cur ? cur.song_name : '',
    artist: cur ? cur.singers : '',
    album: cur ? (cur.album || '') : '',
    coverUrl: cur ? coverSrcFor(cur) : '',
    duration: isFinite(audio.duration) ? audio.duration : 0,
    currentTime: nowAdjusted,
    playing,
    rate: playbackSpeed || 1.0,
  };
  if (lineStart != null && lineEnd != null) {
    payload.lineStart = lineStart;
    payload.lineEnd = lineEnd;
  }
  postNative(payload);
}

function syncDesktopLyricsUI() {
  const st = desktopLyricsState;
  const btn = $('#desktopLyricsBtn');
  if (btn) {
    btn.classList.toggle('on', st.visible);
    btn.setAttribute('aria-pressed', String(st.visible));
    btn.title = !hasDesktopLyrics ? '显示分栏歌词' : st.visible
      ? (st.locked ? '桌面歌词：已锁定穿透（鼠标移到歌词上方点小锁解锁）' : '无框桌面歌词：已开启')
      : '开启无框悬浮桌面歌词';
    btn.setAttribute('aria-label', btn.title);
  }
  if ($('#prefToggleDesktopLyricsBtn')) $('#prefToggleDesktopLyricsBtn').textContent = st.visible ? '隐藏桌面歌词' : '显示桌面歌词';
  if ($('#prefLockDesktopLyricsBtn')) $('#prefLockDesktopLyricsBtn').textContent = st.locked ? '解锁移动' : '锁定穿透';
  if ($('#prefToggleKaraokeBtn')) $('#prefToggleKaraokeBtn').textContent = st.karaoke ? '卡拉OK：开' : '卡拉OK：关';
  if ($('#prefAutoFadeBtn')) $('#prefAutoFadeBtn').textContent = st.autoFade ? '暂停淡出：开' : '暂停淡出：关';
  if ($('#prefLrcFontFamSel')) $('#prefLrcFontFamSel').value = st.fontFamily;
  if ($('#prefLrcWeightSel')) $('#prefLrcWeightSel').value = st.fontWeight;
  if ($('#prefLrcSizeRange')) { $('#prefLrcSizeRange').value = st.fontSize; $('#prefLrcSizeVal').textContent = String(st.fontSize); }
  if ($('#prefLrcOpRange')) { $('#prefLrcOpRange').value = st.opacity; $('#prefLrcOpVal').textContent = String(st.opacity); }
  if ($('#prefLrcSpacingRange')) { $('#prefLrcSpacingRange').value = st.lineSpacing ?? 2; $('#prefLrcSpacingVal').textContent = String(st.lineSpacing ?? 2); }
  if ($('#prefLrcSubScaleRange')) { $('#prefLrcSubScaleRange').value = st.subScale ?? 62; $('#prefLrcSubScaleVal').textContent = String(st.subScale ?? 62); }
  for (const el of $$('[data-lrc-neighbor]')) {
    el.value = st[el.dataset.lrcNeighbor];
    document.getElementById(el.id + 'Val').textContent = el.value;
  }
  $$('[data-lrc-layout]').forEach(b => b.classList.toggle('active', b.dataset.lrcLayout === st.layout));
  $$('[data-lrc-align]').forEach(b => b.classList.toggle('active', b.dataset.lrcAlign === st.alignment));
  $$('[data-lrc-stroke]').forEach(b => b.classList.toggle('active', b.dataset.lrcStroke === st.strokeLevel));
  $$('.lrc-swatch').forEach(el => el.classList.toggle('active', el.dataset.lrcColor === st.color));
}

function appIconSrc() {
  return `/static/assets/icons/${encodeURIComponent(currentAppIcon)}.png`;
}

function useAppIcon(img) {
  img.onerror = null;
  img.src = appIconSrc();
}

// Browsing a colour should never change the saved icon or the native Dock.
function previewAppIcon(icon) {
  $('#iconPreviewState').textContent = icon.id === currentAppIcon ? '当前图标' : '图标预览';
  $('#iconPreviewName').textContent = icon.name;
  $('#iconPreviewDesc').textContent = icon.desc;
  $$('.icon-preview img').forEach(img => { img.src = icon.preview; });
}

function applyAppIconUI(iconId, syncNative = false) {
  const icon = iconCatalog.find(ic => ic.id === iconId)
    || iconCatalog.find(ic => ic.id === DEFAULT_APP_ICON) || iconCatalog[0];
  if (!icon) return;
  currentAppIcon = icon.id;
  localStorage.setItem('attune_app_icon', currentAppIcon);
  // Update missing artwork too, leaving real album covers untouched.
  $$('#selectedIconImg, #brandIconImg, #coffeeBrandIcon, img[class$="-cov"][src^="/static/assets/icons/"]').forEach(useAppIcon);
  $('#dynamicFavicon').href = appIconSrc();
  $('#selectedIconText').textContent = `${icon.name} · ${icon.desc}`;
  previewAppIcon(icon);
  $$('.icon-pick-card').forEach(card => {
    const active = card.dataset.iconId === currentAppIcon;
    card.setAttribute('aria-pressed', String(active));
    if (active) {
      const group = card.closest('details[data-tier]');
      if (group) group.open = true;
    }
  });
  if (syncNative) postNative({ type: 'setAppIcon', iconId: currentAppIcon });
}

function renderIconPicker() {
  const wrap = $('#iconPickerGrid');
  if (!wrap || !iconCatalog.length) return;
  const titles = { landscape: '山水版', melody: '知音版', luxe: '豪华版', archive: '往期图标', classic: '经典版' };
  const restorePreview = () => previewAppIcon(iconCatalog.find(ic => ic.id === currentAppIcon));
  wrap.replaceChildren();
  for (const tier of new Set(iconCatalog.map(ic => ic.tier))) {
    const icons = iconCatalog.filter(ic => ic.tier === tier);
    const title = icons[0].group || titles[tier] || tier;
    const legacy = tier === 'archive' || tier === 'classic';
    const section = document.createElement(legacy ? 'details' : 'section');
    section.dataset.tier = tier;
    const head = document.createElement(legacy ? 'summary' : 'h4');
    head.textContent = legacy ? `${title} · ${icons.length} 款` : title;
    const grid = document.createElement('div');
    grid.className = 'icon-picker-grid';
    icons.forEach(ic => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'icon-pick-card';
      btn.dataset.iconId = ic.id;
      btn.setAttribute('aria-description', ic.desc);
      btn.innerHTML = `<img src="${esc(ic.preview)}" alt="" loading="lazy"><strong>${esc(ic.name)}</strong>`;
      btn.onmouseenter = btn.onfocus = () => previewAppIcon(ic);
      btn.onmouseleave = btn.onblur = restorePreview;
      btn.onclick = () => {
        applyAppIconUI(ic.id, true);
        toast(`已切换应用图标 · ${ic.name}`);
      };
      grid.appendChild(btn);
    });
    section.append(head, grid);
    wrap.appendChild(section);
  }
  // Four columns at every size. Focus previews, Enter and Space apply.
  wrap.onkeydown = e => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[e.key];
    if (!step || !e.target.matches('.icon-pick-card')) return;
    e.preventDefault();
    const cards = $$('.icon-pick-card').filter(card => card.getClientRects().length);
    cards[cards.indexOf(e.target) + step]?.focus();
  };
  $('#appIconSettings').hidden = false;
  applyAppIconUI(currentAppIcon);
}

window.__attuneNativeAction = window.__lyraNativeAction = (action, payload = {}) => {
  if (action === 'togglePlay') {
    $('#playBtn').click();
  } else if (action === 'play') {
    if (!currentTrack() || !audio.getAttribute('src')) $('#playBtn').click();
    else if (audio.paused) { if (audioCtx?.state === 'suspended') audioCtx.resume(); audio.play().catch(() => {}); }
  } else if (action === 'pause') {
    if (!audio.paused) audio.pause();
  } else if (action === 'seekTo' && typeof payload.time === 'number' && isFinite(audio.duration)) {
    audio.currentTime = Math.max(0, Math.min(audio.duration, payload.time));
    pushNativeLyric(true);
  } else if (action === 'prev') {
    $('#prevBtn').click();
  } else if (action === 'next') {
    $('#nextBtn').click();
  } else if (action === 'lrcMinus') {
    adjustLyricOffset(-0.5);
  } else if (action === 'lrcPlus') {
    adjustLyricOffset(0.5);
  } else if (action === 'miniMode') {
    isMiniPlayerMode = Boolean(payload.active);
    document.documentElement.classList.toggle('is-mini-player', isMiniPlayerMode);
  } else if (action === 'rateMatchResult') {
    toast(payload.ok ? '已确认系统输出为 ' + payload.rate / 1000 + ' kHz' : '未确认采样率变更，请检查「音频 MIDI 设置」');
    postNative({type:'playbackOutput'});
  } else if (action === 'audioSetupUnavailable') {
    toast('请在「应用程序 → 实用工具」中打开音频 MIDI 设置');
  } else if (action === 'playbackOutput') {
    if ($('#playQualPop').hidden) return;
    deviceOutput = Number.isFinite(payload.rate) && payload.rate > 0 ? payload : null;
    syncPlayQualityUI();
    placeQualityPanel();
  } else if (action === 'desktopLyricsState') {
    Object.assign(desktopLyricsState, payload);
    if (payload.appIcon && payload.appIcon !== currentAppIcon) applyAppIconUI(payload.appIcon, false);
    syncDesktopLyricsUI();
    if (desktopLyricsState.visible) pushNativeLyric(true);
  } else if (action === 'openPrefs') {
    openPreferences('appearance');
  } else if (action === 'openDesktopLyricsPrefs') {
    openPreferences('desktopLyrics');
  } else if (action === 'checkUpdate') {
    checkForUpdates(true);
  } else if (action === 'focusSearch') {
    switchView('search');
    $('#searchInput').focus();
    $('#searchInput').select();
  }
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
let audio = $('#audio');
const audioListeners = [];
function listenAudio(event, fn) {
  audioListeners.push([event, fn]);
  audio.addEventListener(event, fn);
}
const esc = (s) => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MONTHS_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const SOURCE_PRESETS = {
  cn_fast:     ['NeteaseMusicClient', 'QQMusicClient', 'SodaMusicClient', 'KugouMusicClient'],
  cn_lossless: ['QQMusicClient', 'NeteaseMusicClient', 'KuwoMusicClient', 'MiguMusicClient', 'GDStudioMusicClient', 'TuneHubMusicClient'],
  global:      ['YouTubeMusicClient', 'QobuzMusicClient', 'JamendoMusicClient', 'SoundCloudMusicClient'],
  audio:       ['XimalayaMusicClient', 'QingtingMusicClient', 'LizhiMusicClient', 'LRTSMusicClient'],
  reset:       ['NeteaseMusicClient', 'QQMusicClient', 'SodaMusicClient', 'KugouMusicClient', 'KuwoMusicClient'],
};

const EQ_BANDS = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const EQ_LABELS = ['32', '64', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];
const EQ_PRESETS = [
  { id: 'flat',      label: '原声平直', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { id: 'bass',      label: '重低音',   gains: [6, 5, 4, 2, 0, 0, 1, 2, 2, 1] },
  { id: 'vinyl',     label: '黑胶温暖', gains: [3, 4, 2, 1, 0, -1, -1, -2, -3, -4] },
  { id: 'pop',       label: '流行现场', gains: [2, 1, 0, 1, 3, 3, 2, 2, 3, 2] },
  { id: 'classical', label: '古典厅堂', gains: [4, 3, 2, 1, -1, -1, 0, 2, 3, 4] },
  { id: 'night',     label: '深夜护耳', gains: [1, 2, 1, 0, 0, -1, -2, -3, -4, -5] },
];

/* ------------------------------------------------------------------ */
/* application state                                                   */
/* ------------------------------------------------------------------ */
let allSources = [];
let sourceMap = new Map();
let categories = [];
let selectedSources = new Set();
let activeSourceCat = 'all';

let activeView = 'search';
let activePlaylistId = null;
let currentPlaylistDetail = null;

let playlists = [];
let favoriteIds = new Set();

let dailyData = null;
let dailySeed = 0;
let chartsData = null;
let chartsRendered = false;
let chartsCheckedAt = 0;
let chartCategory = 'all';
let chartRequestId = 0;
let chartPlatformFilter = 'all';
let historyTracks = [];
let localTracks = [];
let plazaLoaded = false;
let plazaPlatform = 'all';
let plazaCategory = '全部';
let plazaFeatured = false;
let searchScope = 'song';
let plazaKeyword = '';
let playQuality = localStorage.getItem('attune_play_quality') || 'high';
if (!['standard', 'high', 'lossless', 'hires'].includes(playQuality)) playQuality = 'high';
let uiPolarity = localStorage.getItem('attune_ui_polarity') || 'auto';
if (!['auto', 'light', 'dark'].includes(uiPolarity)) uiPolarity = 'auto';
let builtinWallpapers = [];
let activeBuiltinWp = localStorage.getItem('attune_builtin_wp') || '';
let immZoom = Number(localStorage.getItem('attune_imm_zoom') || 100);
let lyricFetchedDuration = 0;
let lyricRecording = '';
let lyricLookupController = null;

let searchResults = [];
let searchFilterMode = 'all';
let searchKbdIndex = -1;
let suggestItems = [];
let suggestActiveIdx = -1;
let suggestTimer = null;
let suggestionSequence = 0;
let playlistViewMode = localStorage.getItem('musebox_pl_view') || 'list';
let tasteProfile = { onboarded: false, preferred_artists: [], preferred_styles: [] };
let playTrackStartedAt = 0;
let playTrackCompleteSent = false;
let activeSearchId = 0;
let searchES = null;
let searchHistory = [];

let importTab = 'plaza';
let importResults = [];
let importPlaylistMeta = null;
let activeImportId = 0;
let importAbortCtrl = null;

// Independent Play Queue & Apple-style Shuffle + Repeat controls
let playQueue = [];
let queueIndex = -1;
let queueContextId = null;
let queueOrigin = null;
// A queue can contain songs inserted from different lists. Keep their original
// identities apart from the mutable audio metadata and out of network requests.
const queueOrigins = new WeakMap();
let locateRequest = 0, playlistRequest = 0;
let shuffleOn = localStorage.getItem('soundtrack_shuffle') === 'true';
let repeatMode = localStorage.getItem('soundtrack_repeat') || 'all'; // 'all' | 'one' | 'off'
if (!['all', 'one', 'off'].includes(repeatMode)) repeatMode = 'all';
let shuffleHistory = [];
let plannedShuffle = [];
let queuedNext = null;
let playRequestId = 0;
let consecutiveErrors = 0;
let lastVolume = 0.78;
let prefetchTimer = null;
let prefetchGeneration = 0;
const QUEUE_LOOKAHEAD = 4;
const DECODE_AHEAD = 2;
const preparedAudio = new Map();
let pendingWarmups = [], activeWarmups = 0;
let queueListDirty = false;
const resolvingStreams = new Map();
let switchRequestId = 0, altRequestId = 0, failedRequestId = -1;
let pendingSwitch = null, mediaTrack = null;
let isRoamMode = false;

// Theme, Vinyl & Lyrics customization (Authentic Native macOS Themes)
let currentTheme = localStorage.getItem('musebox_theme_v2') || 'system';
let vinylStyle = localStorage.getItem('soundtrack_vinyl_style') || 'vinyl';
let immFontSize = Number(localStorage.getItem('soundtrack_imm_font') || 22);
let lyricOffset = 0;

// EQ & Playback Speed
let eqEnabled = localStorage.getItem('soundtrack_eq_enabled') === 'true';
let liveSpectrum = localStorage.getItem('attune_live_spectrum') === '1';
let eqGains = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
try {
  const savedEq = JSON.parse(localStorage.getItem('soundtrack_eq_gains') || 'null');
  if (Array.isArray(savedEq) && savedEq.length === 10) eqGains = savedEq.map(g => Math.max(-12, Math.min(12, Number(g) || 0)));
  // Older versions stored only gains, without preset IDs. Migrate exactly
  // the retired curve once, so later manual adjustments always survive.
  if (!localStorage.getItem('attune_eq_presets_v2')) {
    if (eqGains.join() === '-2,-1,0,2,4,5,4,2,1,0') {
      eqGains.fill(0);
      eqEnabled = false;
      saveEqState();
    }
    localStorage.setItem('attune_eq_presets_v2','1');
  }
} catch {}
let playbackSpeed = Number(localStorage.getItem('soundtrack_speed') || 1) || 1;
let eqFilters = [];
let audioCtx = null, srcNode = null, eqTrim = null, filtering = false;
let spectrumTap = null;
const playbackEvidence = new WeakMap();
const comparison = window.AttuneComparison;
let firstDelivery = null;
function sameRecording(a, b) {
  if (!a?.source_id || !b?.source_id || !a.identifier || !b.identifier) return null;
  return a.source_id === b.source_id && String(a.identifier) === String(b.identifier);
}
function signalFormat(t) {
  return [t.ext, t.sample_rate, t.bit_depth, t.channels].join('/');
}
const switchReports = new WeakMap();

// Sleep Timer
let sleepMode = null;
let sleepEndAt = 0;
let sleepInterval = null;

// Independent Multi-Column Right Panels (Lyrics, Comments, Utility Queue/Downloads)
let openCols = { lyrics: false, comments: false, utility: false };
let utilityTab = 'queue';
let dockOpen = false;
let dockTab = 'lyrics';
const activeLiveDls = new Map();
let unreadDownloadIssue = false;
let pendingAddTracks = [];
let pendingDefaultPlName = '';

/* ------------------------------------------------------------------ */
/* initialization (Single-Round-Trip /api/bootstrap + Session Memory)  */
/* ------------------------------------------------------------------ */
const installedDesktop = IS_NATIVE_MAC ||
  (location.hostname === '127.0.0.1' && new URLSearchParams(location.search).get('desktop') === '1');
const launch = AttuneLaunch(audio,
  () => !pendingSwitch && mediaTrack === currentTrack() ? mediaTrack : null, installedDesktop);
function saveSessionState() {
  try {
    const start = Math.max(0, queueIndex - 15);
    const saved = playQueue.slice(start, start + 60);
    const trimmed = saved.map(t => {
      const copy = { ...t };
      delete copy.token; // Tokens expire on server restart; resolve seamlessly on resume
      return copy;
    });
    const idx = queueIndex >= start && queueIndex-start < trimmed.length ? queueIndex-start : -1;
    const groups = new Map();
    const origins = saved.map(t => {
      const ref = queueOrigins.get(t);
      if (!ref) return null;
      const { view, playlistId, trackId, dlKey, chartCategory, chartPlatform, importSnapshot: snap } = ref;
      if (!snap) return { view, playlistId, trackId, dlKey, chartCategory, chartPlatform };
      if (!groups.has(snap)) groups.set(snap, groups.size);
      return { view, trackId, dlKey, group: groups.get(snap), name: snap.plName };
    });
    localStorage.setItem('musebox_session_v1', JSON.stringify({ queue: trimmed, index: idx, origins }));
  } catch {}
}

function restoreSessionState() {
  try {
    const raw = JSON.parse(localStorage.getItem('musebox_session_v1') || 'null');
    if (!raw || !Array.isArray(raw.queue) || !raw.queue.length) return;
    playQueue = raw.queue;
    queueContextId = null;
    queueOrigin = null;
    // Persist only the queue window, never a second copy of an imported list.
    const groups = new Map();
    playQueue.forEach((track, i) => {
      const ref = raw.origins?.[i] || (track._playlist_id && {
        view:'playlist', playlistId:track._playlist_id, trackId:track.track_id, dlKey:trackDlKey(track),
      });
      if (!ref || !['playlist','import','local','history','charts','discover','search'].includes(ref.view)) return;
      if (ref.view === 'import' && Number.isInteger(ref.group)) {
        if (!groups.has(ref.group)) groups.set(ref.group, { plName: ref.name, tracks: [] });
        ref.importSnapshot = groups.get(ref.group);
        ref.importSnapshot.tracks.push({ ...track });
        ref.trackId = track.track_id;
        ref.dlKey = trackDlKey(track);
      }
      queueOrigins.set(track, ref);
    });
    queueIndex = (typeof raw.index === 'number' && raw.index >= 0 && raw.index < playQueue.length) ? raw.index : 0;
    const cur = currentTrack();
    if (cur && launch.enabled()) {
      playAtIndex(queueIndex,launch.position(cur));
    } else if (cur) {
      updateNowPlayingUI(cur);
      renderQueue();
      syncRowHighlights();
      const rc = $('#resumeChipBtn');
      if (rc) {
        $('#resumeChipLabel').textContent = `继续收听：${cur.song_name}`;
        rc.hidden = false;
      }
    }
  } catch {}
}

function syncNetworkStatus() {
  const b = $('#offlineBanner');
  if (b) b.hidden = navigator.onLine !== false;
}
window.addEventListener('online', () => { syncNetworkStatus(); toast('网络已恢复'); });
window.addEventListener('offline', () => { syncNetworkStatus(); toast('当前网络已断开，可继续收听离线已下载曲库'); });
$('#offlineGoLocalBtn').onclick = () => switchView('local');
$('#resumeChipBtn').onclick = () => {
  $('#resumeChipBtn').hidden = true;
  if (currentTrack()) playAtIndex(queueIndex,launch.position(currentTrack()));
};

async function init() {
  applyTheme(currentTheme, false);
  applyUiFont(currentUiFont, false);
  applyGlassTuning(false);
  applyWallpaperTuning();
  applyVinylStyle();
  applyImmFont();
  syncTransportModes();
  syncDesktopLyricsUI();
  updateDateCard();
  updateGreeting();
  initSearchHistory();
  initEqUI();
  audio.playbackRate = playbackSpeed;
  syncEqBtnState();

  const savedLimit = localStorage.getItem('soundtrack_search_limit');
  if (savedLimit && $('#searchLimit')) $('#searchLimit').value = savedLimit;

  // Restore immediately, before waiting for unrelated homepage metadata.
  restoreSessionState();
  const initialRequest = playRequestId;
  const startDaily = !currentTrack() && launch.enabled() && localStorage.getItem('attune_queue_cleared') !== '1';
  const startFirstPick = () => {
    if (startDaily && launch.enabled() && !currentTrack() && playRequestId === initialRequest &&
        dailyData?.tracks?.length) startQueueFromList(dailyData.tracks,0,'daily:launch');
  };
  try {
    const bootMode = activeRecMode;
    const boot = await fetch(bootMode === 'balanced' ? '/api/bootstrap' :
      '/api/bootstrap?mode=' + encodeURIComponent(bootMode)).then(r => r.json());
    allSources = boot.sources || [];
    categories = boot.categories || [];
    sourceMap = new Map(allSources.map(s => [s.id, s]));

    try {
      const saved = JSON.parse(localStorage.getItem('soundtrack_sources_v2') || 'null');
      const initial = Array.isArray(saved) && saved.length ? saved : SOURCE_PRESETS.reset;
      initial.filter(id => sourceMap.has(id)).forEach(id => selectedSources.add(id));
    } catch {}
    if (!selectedSources.size) allSources.filter(s => s.default).forEach(s => selectedSources.add(s.id));
    if (!selectedSources.size && allSources.length) selectedSources.add(allSources[0].id);

    renderQuickChips();
    populateImportSources();

    playlists = boot.playlists || [];
    favoriteIds = new Set(boot.favorite_ids || []);
    renderSidebarPlaylists();
    syncAllFavButtons();

    if (boot.icons) { iconCatalog = boot.icons; renderIconPicker(); }
    if (Array.isArray(boot.wallpapers)) {
      // Keep previously selected artwork available when upgrading.
      builtinWallpapers = boot.wallpapers;
      renderBuiltinWallpapers();
    }
    if (Array.isArray(boot.local_keys)) {
      downloadedTrackKeys = new Set(boot.local_keys.filter(Boolean));
    }
    applyPolarity(uiPolarity, false);
    if (builtinWallpapers.some(w => w.id === activeBuiltinWp)) applyBuiltinWallpaper(activeBuiltinWp, false);
    else applyWallpaperUI(Boolean(boot.has_wallpaper), false);
    if (boot.taste) tasteProfile = boot.taste;
    if (boot.stats) renderStatsData(boot.stats);
    if (!dailyData && !dailyRequest) {
      if (boot.daily && bootMode === activeRecMode) {
        renderDailyData(boot.daily,0);
        if (boot.charts?.refresh_pending || boot.daily.catalog_pending) {
          // The local shell is ready. Fill in the slower network data once,
          // without replacing an edited feed or restarting a restored queue.
          const provisional = dailyData;
          if (!provisional.tracks.length) {
            $('#dailyResults').innerHTML = '<li class="loading-row">正在更新推荐…</li>';
          }
          setTimeout(() => {
            if (dailyData !== provisional || dailyRequest || activeRecMode !== bootMode) return;
            if (activeView === 'discover' && provisional.tracks.length) return;
            loadDaily(0).then(startFirstPick);
          }, 450);
        }
      } else loadDaily(0).then(startFirstPick);
    }
    if (boot.charts) {
      if (!chartRequestId) chartsData = boot.charts;
      const topList = boot.charts.top100 || boot.charts.top50 || [];
      renderHotSearchChipsFromCharts(topList);
      renderHomeTrendingFromCharts(topList);
      if (boot.charts.refresh_pending) loadHotSearchChips(true);
    } else loadHotSearchChips();
    syncPlayQualityUI();
    syncNetworkStatus();
  } catch {
    const [srcList, catList] = await Promise.all([
      fetch('/api/sources').then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]);
    allSources = srcList;
    categories = catList;
    sourceMap = new Map(allSources.map(s => [s.id, s]));
    if (!selectedSources.size) allSources.filter(s => s.default).forEach(s => selectedSources.add(s.id));
    renderQuickChips();
    populateImportSources();
    await refreshPlaylists();
    loadStats();
    loadDaily(0, false).then(startFirstPick);
    loadHotSearchChips();
  }

  startFirstPick();

  // Default landing page starts cleanly on Search ("开始是搜索，然后就是推荐，然后就是歌单馆")
  switchView('search');
  if ($('#searchInput')) setTimeout(() => {
    if (document.activeElement===document.body && activeView==='search' &&
        !document.querySelector('dialog[open],.modal-backdrop:not([hidden])')) $('#searchInput').focus();
  },120);

  postNative({ type: 'ready', theme: nativeThemeName() });

}

/* ------------------------------------------------------------------ */
/* Built-in All-Platform Automatic & Manual Update Checker             */
/* ------------------------------------------------------------------ */
let lastUpdateInfo = null;
let updatePollTimer = null;

if ($('#prefAutoUpdateChk')) {
  $('#prefAutoUpdateChk').checked = localStorage.getItem('attune_auto_update_check') !== '0';
  $('#prefAutoUpdateChk').onchange = () => {
    const on = $('#prefAutoUpdateChk').checked;
    localStorage.setItem('attune_auto_update_check', on ? '1' : '0');
    if (on) checkForUpdates(false);
    else desktopUpdates.close();
    toast(on ? '已开启自动更新提醒' : '已关闭自动提醒，仍可手动检查');
  };
}

async function startDesktopAutoUpdate() {
  if (!lastUpdateInfo?.has_update || !lastUpdateInfo.can_auto_install || updatePollTimer ||
      $('#updateAutoInstallBtn').disabled) return;
  desktopUpdates.close();
  const autoBtn = $('#updateAutoInstallBtn');
  const aboutBtn = $('#aboutAutoUpdateBtn');
  const coffeeAutoBtn = $('#coffeeAutoUpdateBtn');
  [autoBtn, aboutBtn, coffeeAutoBtn].forEach(b => { if (b) { b.disabled = true; b.textContent = '更新中…'; } });
  $('#updateBanner').hidden = false;
  $('#updateBannerText').textContent = `正在启动自动更新至 Attune v${lastUpdateInfo.latest_version}…`;
  try {
    const res = await fetch('/api/update/install', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ version: lastUpdateInfo.latest_version, urls: lastUpdateInfo.download_urls || [] }),
    }).then(r => r.json());
    if (!res.ok) {
      $('#updateBannerText').textContent = res.message || '自动更新不可用，请点击手动下载';
      toast($('#updateBannerText').textContent);
      [autoBtn, aboutBtn, coffeeAutoBtn].forEach(b => { if (b) { b.disabled = false; b.textContent = '一键自动更新'; } });
      return;
    }
    if (updatePollTimer) clearInterval(updatePollTimer);
    updatePollTimer = setInterval(async () => {
      try {
        const st = await fetch('/api/update/status').then(r => r.json());
        const job = st.job || {};
        const txt = job.message || `更新进度 ${job.progress || 0}%`;
        if ($('#updateBannerText')) $('#updateBannerText').textContent = txt;
        if ($('#updateStatusText')) $('#updateStatusText').textContent = txt;
        if (job.state === 'restarting') {
          clearInterval(updatePollTimer);
          updatePollTimer = null;
          toast(txt || `Attune v${job.version || lastUpdateInfo.latest_version} 安装完成，正在自动重启…`);
        } else if (job.state === 'ready') {
          clearInterval(updatePollTimer);
          updatePollTimer = null;
          toast(txt);
          [autoBtn, aboutBtn, coffeeAutoBtn].forEach(b => { if (b) { b.disabled = false; b.textContent = '重新下载'; } });
        } else if (job.state === 'error') {
          clearInterval(updatePollTimer);
          updatePollTimer = null;
          toast(txt);
          [autoBtn, aboutBtn, coffeeAutoBtn].forEach(b => { if (b) { b.disabled = false; b.textContent = '重试自动更新'; } });
        }
      } catch {
        clearInterval(updatePollTimer);
        updatePollTimer = null;
        $('#updateBannerText').textContent = '更新进度暂不可用，可稍后重试';
        [autoBtn, aboutBtn, coffeeAutoBtn].forEach(b=>{ if (b) { b.disabled=false; b.textContent='重试更新'; } });
      }
    }, 750);
  } catch {
    $('#updateBannerText').textContent = '启动自动更新失败，请点击手动下载';
    toast($('#updateBannerText').textContent);
    [autoBtn, aboutBtn, coffeeAutoBtn].forEach(b => { if (b) { b.disabled = false; b.textContent = '一键自动更新'; } });
  }
}

const desktopUpdates = AttuneUpdates.create({
  scope:'desktop',
  enabled:()=>localStorage.getItem('attune_auto_update_check')!=='0',
  busy:()=>!!updatePollTimer || !!$('#updateAutoInstallBtn')?.disabled,
  notify:toast,
  async probe() {
    const ctrl=new AbortController();
    const timeout=setTimeout(()=>ctrl.abort(),15000);
    let d;
    try {
      d=await fetch('/api/check-update',{cache:'no-store',signal:ctrl.signal}).then(r=>r.json());
    } finally { clearTimeout(timeout); }
    if (!d?.ok || (d.has_update && !/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(d.latest_version))) return null;
    lastUpdateInfo=d;
    const version=d.latest_version, current=d.current_version;
    const supported=d.has_update && d.can_auto_install;
    for (const button of [$('#updateAutoInstallBtn'),$('#aboutAutoUpdateBtn'),$('#coffeeAutoUpdateBtn')]) {
      if (button) button.hidden=!supported;
    }
    const status=$('#updateStatusText');
    $('#updateBanner').hidden=true;
    if (!d.has_update) {
      if (status) status.textContent='当前已是最新版本 v'+current;
      return {current};
    }
    if (status) status.textContent='发现新版本 v'+version+' · 当前 v'+current;
    const link=$('#updateDownloadLink');
    link.href=d.download_url || AttuneUpdates.release(version);
    link.textContent='手动下载';
    return {
      version,current,notes:d.notes,
      hint:!supported ? '查看官方发布页。网页版由运行知音的电脑更新。' :
        d.platform==='linux' ? '新版会下载并解压到下载文件夹，完成后请从新目录启动。' :
        '更新完成后应用会重启，请先保存正在编辑的内容。',
      install:supported ? startDesktopAutoUpdate :
        ()=>window.open(AttuneUpdates.release(version),'_blank','noopener,noreferrer'),
    };
  },
});
function checkForUpdates(manual=false) { return desktopUpdates.check(manual); }
desktopUpdates.start();
if ($('#updateAutoInstallBtn')) $('#updateAutoInstallBtn').onclick = startDesktopAutoUpdate;
if ($('#coffeeAutoUpdateBtn')) $('#coffeeAutoUpdateBtn').onclick = startDesktopAutoUpdate;
if ($('#aboutAutoUpdateBtn')) $('#aboutAutoUpdateBtn').onclick = startDesktopAutoUpdate;
if ($('#checkUpdateBtn')) $('#checkUpdateBtn').onclick = () => checkForUpdates(true);
if ($('#coffeeCheckUpdateBtn')) $('#coffeeCheckUpdateBtn').onclick = () => checkForUpdates(true);
if ($('#updateDismissBtn')) $('#updateDismissBtn').onclick = () => { $('#updateBanner').hidden=true; };

function localDateKey() {
  const date = new Date();
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n => String(n).padStart(2,'0')).join('-');
}

function updateDateCard() {
  const now = new Date();
  $('#dailyMonth').textContent = MONTHS_EN[now.getMonth()];
  $('#dailyDay').textContent = String(now.getDate()).padStart(2, '0');
}

function updateGreeting() {
  const h = new Date().getHours();
  let g = '现在就听';
  if (h < 5) g = '夜深了，静静听歌';
  else if (h < 11) g = '早上好';
  else if (h < 14) g = '午安，现在就听';
  else if (h < 18) g = '下午好';
  else g = '晚上好';
  $('#greetTitle').textContent = g;
}

function saveSelectedSources() {
  localStorage.setItem('soundtrack_sources_v2', JSON.stringify([...selectedSources]));
}

/* ------------------------------------------------------------------ */
/* Appearance and music effects */
/* ------------------------------------------------------------------ */
const THEME_NAMES = {
  jade_tide: '天青玉瓷', silk_dawn: '杏花微雨', lagoon: '碧潭月色', iris: '暮紫星尘',
  system: '跟随系统', light: '云端瓷白', dark: '深空石墨', paper: '暖纸书房',
  cosmos: '宇宙微光', quantum: '琴键全息',
  mist_blue: '蔚蓝棱镜', sakura_glass: '霓虹樱梦', mint_dew: '翡翠晶波', lavender_frost: '幻紫星河',
  cyber_neon: '赛博脉冲', starlight_gold: '曜金星穹',
  aurora: '极光星幕', sunset: '熔岩暮光', kyoto: '秘境青岚', vinyl_noir: '暗夜黑胶',
};
const DARK_THEMES = new Set(['lagoon', 'iris', 'dark', 'cosmos', 'quantum', 'cyber_neon', 'starlight_gold', 'aurora', 'sunset', 'kyoto', 'vinyl_noir']);
const LIGHT_THEMES = new Set(['jade_tide', 'silk_dawn', 'light', 'paper', 'mist_blue', 'sakura_glass', 'mint_dew', 'lavender_frost']);
let lastLightTheme = localStorage.getItem('attune_last_light_theme') || 'light';
let lastDarkTheme = localStorage.getItem('attune_last_dark_theme') || 'dark';
if (!LIGHT_THEMES.has(lastLightTheme)) lastLightTheme = 'light';
if (!DARK_THEMES.has(lastDarkTheme)) lastDarkTheme = 'dark';

// Render only visible thumbnails. One cached still per effect serves both menus.
const fxThumbs = new Map();
function paintFxThumb(canvas) {
  const id = canvas.dataset.preview;
  if (!fxThumbs.has(id)) {
    if (!window.AttuneFX?.paintPreview?.(canvas, id)) return;
    const still = document.createElement('canvas');
    still.width = canvas.width;
    still.height = canvas.height;
    still.getContext('2d').drawImage(canvas, 0, 0);
    fxThumbs.set(id, still);
  } else {
    canvas.getContext('2d').drawImage(fxThumbs.get(id), 0, 0);
  }
}
const fxObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    fxObserver.unobserve(target);
    paintFxThumb(target);
  }
}, { rootMargin: '70px' }) : null;

function buildFxGallery(immersive) {
  const grid = $(immersive ? '#immFxGrid' : '#fxModeGrid');
  const filters = $(immersive ? '#immFxFilters' : '#fxFilters');
  if (!grid || !window.AttuneFX || filters.childElementCount) return;
  const modes = window.AttuneFX.MODES;
  const groups = [['all', '全部'], ['sci', '科幻'], ['stage', '舞台'], ['ambient', '氛围']];
  const setGroup = (group) => {
    filters.querySelectorAll('[data-group]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.group === group)));
    Array.from(grid.children).forEach(b => { b.hidden = group !== 'all' && group !== b.dataset.group; });
    grid.scrollTop = 0;
  };
  for (const [group, name] of groups) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.group = group;
    b.textContent = name;
    b.onclick = () => setGroup(group);
    filters.appendChild(b);
  }
  const panel = grid.parentElement;
  const weatherGrid = panel.querySelector('.weather-grid');
  const fx = window.AttuneFX;
  const addChoice = (m, front) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset[front ? 'weather' : immersive ? 'immFx' : 'fxMode'] = m.id;
    b.title = m.desc;
    if (m.id === 'off') {
      b.className = 'fx-disable';
      b.textContent = '无场景';
      filters.appendChild(b);
    } else {
      b.className = 'fx-preview';
      if (!front) b.dataset.group = m.stage ? 'stage' : m.scifi ? 'sci' : 'ambient';
      b.innerHTML = '<canvas width="340" height="136" aria-hidden="true"></canvas><strong></strong><i aria-hidden="true">' + SVG.check + '</i>';
      b.querySelector('strong').textContent = m.name;
      const canvas = b.querySelector('canvas');
      canvas.dataset.preview = m.id;
      (front ? weatherGrid : grid).appendChild(b);
      if (fxObserver) fxObserver.observe(canvas);
      else paintFxThumb(canvas);
    }
    b.onclick = () => {
      if (front) fx.setWeather(m.id);
      else fx.setMode(m.id);
      syncFxUI();
    };
  };
  modes.forEach(m => addChoice(m, false));
  fx.WEATHER.filter(m => m.id !== 'off').forEach(m => addChoice(m, true));
  panel.querySelector('[data-weather="off"]').onclick = () => {
    fx.setWeather('off');
    syncFxUI();
  };
  panel.querySelectorAll('[data-weather-level]').forEach(b => {
    b.onclick = () => { fx.setWeatherIntensity(b.dataset.weatherLevel); syncFxUI(); };
  });
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'fx-clear';
  clear.textContent = '全部关闭';
  clear.onclick = () => { fx.setMode('off'); fx.setWeather('off'); syncFxUI(); };
  filters.appendChild(clear);
  setGroup('all');
}

function syncFxUI() {
  const fx = window.AttuneFX;
  if (!fx) return;
  const fm = fx.getMode(), fw = fx.getWeather();
  if (audioCtx || (liveSpectrum && fm !== 'off' && !audio.paused)) prepareAudioOutput();
  const enabled = fm !== 'off' || fw !== 'off';
  const item = fx.MODES.find(m => m.id === fm);
  const front = fx.WEATHER.find(m => m.id === fw);
  $$('[data-fx-mode], [data-imm-fx], [data-fx-int], [data-imm-fxint], [data-weather], [data-weather-level]').forEach(b => {
    const d = b.dataset;
    const active = (d.fxMode || d.immFx) === fm || (d.fxInt || d.immFxint) === fx.getIntensity() ||
      d.weather === fw || d.weatherLevel === fx.getWeatherIntensity();
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
    if (d.weatherLevel) b.disabled = fw === 'off';
    if (d.fxInt || d.immFxint) b.disabled = fm === 'off';
  });
  $$('.fx-clear').forEach(b => { b.disabled = !enabled; });
  $$('[data-weather-name]').forEach(el => { el.textContent = fw === 'off' ? '' : front.name; });
  $('#fxLabel').textContent = '背景场景' + (fm === 'off' ? '' : ' · ' + item.name);
  $('#fxDescription').textContent = fm === 'off' ? '可单独使用，也可叠加上方的前景天气。' : item.desc;
  $('#immFxLabel').textContent = fm === 'off' ? '' : item.name;
  const player = fx.getScope() === 'player';
  $('#immFxPickerBtn').classList.toggle('on', enabled && fx.canShow());
  $('#ppEffects').dataset.scope = fx.getScope();
  $('#fxScopeHint').textContent = player
    ? '正在预览播放页。关闭设置后恢复主界面，点底部封面进入播放页。'
    : '用于搜索、歌单和榜单等页面。播放页和一言卡片单独设置。';
  $$('[data-fx-scope]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.fxScope === fx.getScope())));
  $$('[data-solid-player]').forEach(input => { input.checked = fx.getSolidPlayer(); });
}

function nativeThemeName() {
  return AttuneSurface.flat ? 'solid_' + AttuneSurface.tone : currentTheme;
}

const systemDarkScheme = matchMedia('(prefers-color-scheme: dark)');
function syncSurfaceTheme() {
  const root = document.documentElement;
  root.dataset.theme = AttuneSurface.tone || currentTheme;
  const tone = AttuneSurface.tone || uiPolarity;
  // Resolve only for display. Wallpaper CSS otherwise assumes a dark surface
  // for "system", and persisting this value would disable future OS changes.
  if (tone !== 'auto') root.dataset.polarity = tone;
  else if (currentTheme === 'system') root.dataset.polarity = systemDarkScheme.matches ? 'dark' : 'light';
  else delete root.dataset.polarity;
}
systemDarkScheme.addEventListener('change', () => {
  if (!AttuneSurface.flat && currentTheme === 'system' && uiPolarity === 'auto') syncSurfaceTheme();
});
function glassIsDark() {
  if (uiPolarity !== 'auto') return uiPolarity === 'dark';
  return currentTheme === 'system' ? systemDarkScheme.matches : DARK_THEMES.has(currentTheme);
}
AttuneSurface.bind(() => {
  syncSurfaceTheme();
  syncFxUI();
  postNative({ type: 'theme', theme: nativeThemeName() });
}, glassIsDark);
syncSurfaceTheme();

function applyTheme(id, notify = true) {
  currentTheme = THEME_NAMES[id] ? id : 'system';
  if (LIGHT_THEMES.has(currentTheme)) {
    lastLightTheme = currentTheme;
    localStorage.setItem('attune_last_light_theme', lastLightTheme);
  } else if (DARK_THEMES.has(currentTheme)) {
    lastDarkTheme = currentTheme;
    localStorage.setItem('attune_last_dark_theme', lastDarkTheme);
  }
  syncSurfaceTheme();
  localStorage.setItem('musebox_theme_v2', currentTheme);
  $$('[data-set-theme]').forEach(c => {
    const selected = c.dataset.setTheme === currentTheme;
    c.classList.toggle('active', selected);
    c.setAttribute('aria-pressed', String(selected));
  });

  // Theme changes preserve the user's explicit light/dark and effects choices.
  const hasWp = document.documentElement.classList.contains('has-wallpaper');
  postNative({ type: 'theme', theme: nativeThemeName() });
  if (notify) {
    toast(hasWp
      ? `已将「${THEME_NAMES[currentTheme]}」配色与质感融合至当前壁纸`
      : `已切换主题：${THEME_NAMES[currentTheme]}`);
  }
}

function applyPolarity(pol, notify = false) {
  uiPolarity = ['auto', 'light', 'dark'].includes(pol) ? pol : 'auto';
  localStorage.setItem('attune_ui_polarity', uiPolarity);
  syncSurfaceTheme();
  $$('#polarityTabs [data-polarity]').forEach(b => b.classList.toggle('active', b.dataset.polarity === uiPolarity));
  if (notify) {
    const names = { auto: '跟随主题默认', light: '亮色护眼模式', dark: '暗色深邃模式' };
    toast(`阅读模式已切换：${names[uiPolarity]}`);
  }
}
$$('#polarityTabs [data-polarity]').forEach(b => { b.onclick = () => applyPolarity(b.dataset.polarity, true); });

/* Apple macOS Tahoe Liquid Glass Studio (User-Adjustable Translucency, Blur & Specular Highlight) */
const GLASS_PRESETS = {
  veil: { opacity: 30, blur: 18, sheen: 22, sat: 138, label: '轻纱' },
  prism: { opacity: 48, blur: 36, sheen: 96, sat: 235, label: '棱镜' },
  opaque: { opacity: 88, blur: 46, sheen: 12, sat: 115, label: '静读' },
  tahoe:   { opacity: 58, blur: 32, sheen: 62, sat: 215, label: 'Apple 液态玻璃' },
  crystal: { opacity: 38, blur: 24, sheen: 82, sat: 230, label: '通透晶玻' },
  frosted: { opacity: 78, blur: 40, sheen: 32, sat: 175, label: '柔雾磨砂' },
};
let glassPreset = localStorage.getItem('attune_glass_preset') || 'tahoe';
let glassOpacity = Number(localStorage.getItem('attune_glass_opacity') || 58);
let glassBlur = Number(localStorage.getItem('attune_glass_blur') || 32);
let glassSheen = Number(localStorage.getItem('attune_glass_sheen') || 62);

function applyGlassTuning(notify = false) {
  glassOpacity = Math.max(20, Math.min(88, Number(glassOpacity) || 58));
  glassBlur = Math.max(10, Math.min(48, Number(glassBlur) || 32));
  glassSheen = Math.max(0, Math.min(100, Number.isFinite(+glassSheen) ? +glassSheen : 62));
  const sat = GLASS_PRESETS[glassPreset]?.sat ?? Math.round(155 + glassSheen * .75);
  document.documentElement.dataset.glass = glassPreset;
  const r = document.documentElement.style;
  r.setProperty('--glass-alpha', (glassOpacity / 100).toFixed(2));
  r.setProperty('--glass-blur', `${glassBlur}px`);
  r.setProperty('--glass-sheen', (glassSheen / 100).toFixed(2));
  r.setProperty('--glass-sat', `${sat}%`);
  if ($('#glassOpacityRange')) { $('#glassOpacityRange').value = glassOpacity; $('#glassOpacityVal').textContent = `${glassOpacity}%`; }
  if ($('#glassBlurRange')) { $('#glassBlurRange').value = glassBlur; $('#glassBlurVal').textContent = `${glassBlur}px`; }
  if ($('#glassSheenRange')) { $('#glassSheenRange').value = glassSheen; $('#glassSheenVal').textContent = `${glassSheen}%`; }
  $$('#glassPresetTabs [data-gpreset]').forEach(b => {
    const chosen = b.dataset.gpreset === glassPreset;
    b.classList.toggle('active', chosen);
    b.setAttribute('aria-pressed',String(chosen));
  });
  if (notify && GLASS_PRESETS[glassPreset]) {
    toast(`已切换玻璃质感：${GLASS_PRESETS[glassPreset].label}`);
  }
}
$$('#glassPresetTabs [data-gpreset]').forEach(btn => {
  btn.onclick = () => {
    const p = GLASS_PRESETS[btn.dataset.gpreset];
    if (!p) return;
    glassPreset = btn.dataset.gpreset;
    glassOpacity = p.opacity;
    glassBlur = p.blur;
    glassSheen = p.sheen;
    localStorage.setItem('attune_glass_preset', glassPreset);
    localStorage.setItem('attune_glass_opacity', String(glassOpacity));
    localStorage.setItem('attune_glass_blur', String(glassBlur));
    localStorage.setItem('attune_glass_sheen', String(glassSheen));
    applyGlassTuning(true);
  };
});
if ($('#glassOpacityRange')) {
  $('#glassOpacityRange').oninput = () => {
    glassPreset = 'custom';
    glassOpacity = Number($('#glassOpacityRange').value);
    localStorage.setItem('attune_glass_preset', glassPreset);
    localStorage.setItem('attune_glass_opacity', String(glassOpacity));
    applyGlassTuning(false);
  };
}
if ($('#glassBlurRange')) {
  $('#glassBlurRange').oninput = () => {
    glassPreset = 'custom';
    glassBlur = Number($('#glassBlurRange').value);
    localStorage.setItem('attune_glass_preset', glassPreset);
    localStorage.setItem('attune_glass_blur', String(glassBlur));
    applyGlassTuning(false);
  };
}
if ($('#glassSheenRange')) {
  $('#glassSheenRange').oninput = () => {
    glassPreset = 'custom';
    glassSheen = Number($('#glassSheenRange').value);
    localStorage.setItem('attune_glass_preset', glassPreset);
    localStorage.setItem('attune_glass_sheen', String(glassSheen));
    applyGlassTuning(false);
  };
}

function applyBuiltinWallpaper(wpId, notify = false) {
  activeBuiltinWp = wpId || '';
  localStorage.setItem('attune_builtin_wp', activeBuiltinWp);
  const el = $('#appWallpaper');
  const item = builtinWallpapers.find(w => w.id === activeBuiltinWp);
  if (item && el) {
    el.style.backgroundImage = `url("${item.url}")`;
    document.documentElement.classList.add('has-wallpaper');
    if ($('#wallpaperClearBtn')) $('#wallpaperClearBtn').hidden = false;
    if ($('#wallpaperTuneRow')) $('#wallpaperTuneRow').hidden = false;
    if ($('#wallpaperStatusText')) $('#wallpaperStatusText').textContent = `${item.name} · ${item.cat}`;
    $$('.wp-thumb-card').forEach(c => c.classList.toggle('active', c.dataset.wpid === activeBuiltinWp));
    if (notify) toast(`已启用壁纸：${item.name}`);
  } else if (!wpId) {
    $$('.wp-thumb-card').forEach(c => c.classList.remove('active'));
    applyWallpaperUI(false, false);
  }
}

function renderBuiltinWallpapers() {
  const grid = $('#builtinWallpaperGrid');
  if (!grid || !builtinWallpapers.length) return;
  grid.replaceChildren();
  builtinWallpapers.filter(w => !w.legacy).slice(0, 4).forEach(w => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wp-thumb-card' + (activeBuiltinWp === w.id ? ' active' : '');
    btn.dataset.wpid = w.id;
    btn.title = '应用 ' + w.name;
    btn.innerHTML = `<img src="${esc(w.url.replace('/photos/', '/photos/thumbs/'))}" alt="" loading="lazy"><span class="wp-thumb-label">${esc(w.name)}</span>`;
    btn.onclick = () => { applyBuiltinWallpaper(w.id, true); applyWallpaperTuning(); };
    grid.appendChild(btn);
  });
}

$('#wpGalleryBtn').onclick = () => window.AttuneGallery.open();
window.attuneApplyPhoto = async (blob, meta) => {
  if (meta.builtin && builtinWallpapers.some(w => w.id === meta.id)) {
    applyBuiltinWallpaper(meta.id);
  } else {
    const data = new FormData();
    data.append('file', blob, blob.type==='image/png' ? 'wallpaper.png' : 'wallpaper.jpg');
    const result = await fetch('/api/theme/wallpaper', { method: 'POST', body: data }).then(r => r.json());
    if (!result.ok) throw Error(result.error || '无法保存壁纸');
    applyWallpaperUI(true, true);
    $('#wallpaperStatusText').textContent = meta.title;
  }
  applyWallpaperTuning();
};
$('#quickThemeBtn').onclick = () => {
  if (AttuneSurface.flat) {
    AttuneSurface.swapTone();
    return;
  }
  const effectiveDark = glassIsDark();
  if (document.documentElement.classList.contains('has-wallpaper')) {
    applyPolarity(effectiveDark ? 'light' : 'dark', true);
    return;
  }
  applyPolarity('auto', false);
  const target = effectiveDark ? (lastLightTheme || 'light') : (lastDarkTheme || 'dark');
  applyTheme(target, true);
};
$$('[data-theme-filter]').forEach(btn => {
  btn.onclick = () => {
    const filter = btn.dataset.themeFilter;
    $$('[data-theme-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    $$('#themeCards [data-set-theme]').forEach(card => {
      const type = LIGHT_THEMES.has(card.dataset.setTheme) ? 'light' : 'dark';
      card.hidden = filter !== 'all' && (card.dataset.setTheme==='system' || type!==filter);
    });
  };
});
$$('[data-set-theme]').forEach(btn => { btn.onclick = () => applyTheme(btn.dataset.setTheme, true); });

if (window.AttuneFX) {
  window.AttuneFX.init($('#fxCanvas'));
  buildFxGallery(false);
  $$('[data-solid-player]').forEach(input => {
    input.onchange = () => { window.AttuneFX.setSolidPlayer(input.checked); syncFxUI(); };
  });
  $$('[data-fx-scope]').forEach(b => {
    b.onclick = () => {
      window.AttuneFX.setScope(b.dataset.fxScope);
      syncFxUI();
    };
  });
  syncFxUI();
  $$('[data-fx-int]').forEach(btn => {
    btn.onclick = () => {
      window.AttuneFX.setIntensity(btn.dataset.fxInt);
      syncFxUI();
    };
  });
}

function applyUiFont(font, notify = false) {
  currentUiFont = ['system', 'serif', 'rounded', 'kaiti', 'sans_clean', 'editorial'].includes(font) ? font : 'system';
  document.documentElement.setAttribute('data-font', currentUiFont);
  localStorage.setItem('attune_ui_font', currentUiFont);
  $$('[data-ui-font]').forEach(b => b.classList.toggle('active', b.dataset.uiFont === currentUiFont));
  if (notify) {
    const names = {
      system: '苹果默认', serif: '典雅宋体', rounded: '温润圆体',
      kaiti: '文艺楷体', sans_clean: '极简黑体', editorial: '诗刊衬线',
    };
    toast(`全局字体已切换：${names[currentUiFont]}`);
  }
}
$$('[data-ui-font]').forEach(btn => { btn.onclick = () => applyUiFont(btn.dataset.uiFont, true); });

function applyWallpaperTuning() {
  const b = Math.min(24, Math.max(0, Number(wpBlur) || 0));
  const d = Math.min(82, Math.max(15, Number(wpDim) || 25));
  document.documentElement.style.setProperty('--wp-blur', `${b}px`);
  document.documentElement.style.setProperty('--wp-dim', String((d / 100).toFixed(2)));
  if ($('#wpBlurRange')) { $('#wpBlurRange').value = b; $('#wpBlurVal').textContent = String(b); }
  if ($('#wpDimRange')) { $('#wpDimRange').value = d; $('#wpDimVal').textContent = String(d); }
}

function applyWallpaperUI(active, bust = true) {
  hasCustomWallpaper = Boolean(active);
  const el = $('#appWallpaper');
  if (hasCustomWallpaper) {
    activeBuiltinWp = '';
    localStorage.removeItem('attune_builtin_wp');
    $$('.wp-thumb-card').forEach(c => c.classList.remove('active'));
    const ts = bust ? `?t=${Date.now()}` : '';
    if (el) el.style.backgroundImage = `url("/api/theme/wallpaper${ts}")`;
    document.documentElement.classList.add('has-wallpaper');
    if ($('#wallpaperClearBtn')) $('#wallpaperClearBtn').hidden = false;
    if ($('#wallpaperTuneRow')) $('#wallpaperTuneRow').hidden = false;
    if ($('#wallpaperStatusText')) $('#wallpaperStatusText').textContent = '已应用图片，可调整模糊与遮罩';
  } else {
    activeBuiltinWp = '';
    localStorage.removeItem('attune_builtin_wp');
    $$('.wp-thumb-card').forEach(c => c.classList.remove('active'));
    if (el) el.style.backgroundImage = '';
    document.documentElement.classList.remove('has-wallpaper');
    if ($('#wallpaperClearBtn')) $('#wallpaperClearBtn').hidden = true;
    if ($('#wallpaperTuneRow')) $('#wallpaperTuneRow').hidden = true;
    if ($('#wallpaperStatusText')) $('#wallpaperStatusText').textContent = '内置风景、在线找图与收藏';
  }
}

$('#wallpaperUploadBtn').onclick = () => $('#wallpaperFileInput').click();
$('#wallpaperFileInput').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  toast('正在应用自定义壁纸…');
  try {
    const res = await fetch('/api/theme/wallpaper', { method: 'POST', body: fd }).then(r => r.json());
    if (!res.ok) { toast(res.error || '壁纸上传失败'); return; }
    applyWallpaperUI(true, true);
    applyWallpaperTuning();
    toast('已设为自定义背景壁纸');
  } catch {
    toast('壁纸上传失败，请重试');
  }
});
$('#wallpaperClearBtn').onclick = async () => {
  await fetch('/api/theme/wallpaper', { method: 'DELETE' }).catch(() => {});
  applyWallpaperUI(false, false);
  toast('已清除自定义背景壁纸');
};
$('#wpBlurRange').oninput = () => {
  wpBlur = Number($('#wpBlurRange').value);
  localStorage.setItem('attune_wp_blur', String(wpBlur));
  applyWallpaperTuning();
};
$('#wpDimRange').oninput = () => {
  wpDim = Number($('#wpDimRange').value);
  localStorage.setItem('attune_wp_dim', String(wpDim));
  applyWallpaperTuning();
};

function updateAmbientFromImage(img) {
  try {
    const c = document.createElement('canvas');
    c.width = 12; c.height = 12;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 12, 12);
    const data = ctx.getImageData(0, 0, 12, 12).data;
    const samples = [];
    let r = 0, g = 0, b = 0, wSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const dr = data[i], dg = data[i + 1], db = data[i + 2];
      const maxC = Math.max(dr, dg, db), minC = Math.min(dr, dg, db);
      const lum = dr * 0.299 + dg * 0.587 + db * 0.114;
      if (lum < 24 || lum > 236) continue;
      const satWeight = 0.45 + ((maxC - minC) / 255) * 2.0;
      r += dr * satWeight; g += dg * satWeight; b += db * satWeight; wSum += satWeight;
      samples.push([dr, dg, db, satWeight]);
    }
    if (wSum <= 0) return;
    r = Math.round(r / wSum); g = Math.round(g / wSum); b = Math.round(b / wSum);

    // Extract harmonious secondary cover color for dual-tone depth wash
    let r2 = 0, g2 = 0, b2 = 0, w2 = 0;
    for (const [dr, dg, db, sw] of samples) {
      const dist = Math.abs(dr - r) + Math.abs(dg - g) + Math.abs(db - b);
      if (dist >= 70) {
        const w = sw * (dist / 160);
        r2 += dr * w; g2 += dg * w; b2 += db * w; w2 += w;
      }
    }
    if (w2 > 0) {
      r2 = Math.round(r2 / w2); g2 = Math.round(g2 / w2); b2 = Math.round(b2 / w2);
    } else {
      r2 = Math.min(255, Math.round(r * 0.78 + 38));
      g2 = Math.min(255, Math.round(g * 0.84 + 28));
      b2 = Math.min(255, Math.round(b * 1.08 + 20));
    }

    document.documentElement.style.setProperty('--cover-rgb', `${r},${g},${b}`);
    document.documentElement.style.setProperty('--cover-rgb2', `${r2},${g2},${b2}`);
    postNative({ type: 'coverColor', r, g, b });
  } catch {}
}

/* ------------------------------------------------------------------ */
/* Per-Tab Scoped Back / Forward Navigation History Stack              */
/* (< / > stays strictly inside the current sidebar section!)          */
/* ------------------------------------------------------------------ */
const VIEW_LABELS = {
  search: '搜索', discover: '为你推荐', charts: '热榜 Top 100',
  import: '歌单馆', history: '最近播放', comments:'我的评论', local: '已下载', playlist: '歌单',
};
const tabStacks = {
  search:   { items: [{ view: 'search', kind: 'home', query: '', label: '搜索灵感主页' }], idx: 0 },
  discover: { items: [{ view: 'discover', kind: 'root', label: '为你推荐' }], idx: 0 },
  charts:   { items: [{ view: 'charts', kind: 'cat', category: 'all', platform: 'all', label: '全网热榜 Top 100' }], idx: 0 },
  import:   { items: [{ view: 'import', kind: 'plaza', subTab: 'plaza', label: '歌单馆' }], idx: 0 },
  comments: { items: [{ view: 'comments', kind: 'root', label: '我的评论' }], idx: 0 },
  history:  { items: [{ view: 'history', kind: 'root', label: '最近播放' }], idx: 0 },
  local:    { items: [{ view: 'local', kind: 'root', label: '已下载' }], idx: 0 },
  playlist: { items: [], idx: -1 },
};
let _suppressNavPush = false;

function getActiveTabStack() {
  const key = tabStacks[activeView] ? activeView : 'search';
  return tabStacks[key];
}

function formatNavEntryLabel(entry) {
  if (!entry) return VIEW_LABELS[activeView] || '现在就听';
  if (entry.label) return entry.label;
  if (entry.view === 'search') return entry.query ? `搜索「${entry.query}」` : '搜索灵感主页';
  if (entry.view === 'charts') {
    const cat = (DEFAULT_CHART_CATS.find(c => c.id === entry.category) || {}).label || '全网热榜 Top 100';
    return entry.platform && entry.platform !== 'all' ? `${cat} · ${entry.platform}` : cat;
  }
  if (entry.view === 'import') {
    if (entry.kind === 'url') return entry.title ? `歌单 · ${entry.title}` : '外部歌单';
    return entry.subTab === 'link' ? '歌单链接导入' : '歌单馆';
  }
  if (entry.view === 'playlist' && entry.playlistId) {
    const pl = playlists.find(p => p.id === entry.playlistId);
    return pl ? `歌单 · ${pl.name}` : '歌单详情';
  }
  return VIEW_LABELS[entry.view] || '现在就听';
}

function navEntryEquals(a, b) {
  if (!a || !b) return false;
  if (a.view !== b.view || (a.kind || '') !== (b.kind || '')) return false;
  if (a.view === 'search') return (a.query || '') === (b.query || '');
  if (a.view === 'charts') return (a.category || 'all') === (b.category || 'all') && (a.platform || 'all') === (b.platform || 'all');
  if (a.view === 'import') {
    return (a.subTab || '') === (b.subTab || '')
      && (a.url || '') === (b.url || '')
      && (a.query || '') === (b.query || '')
      && (a.platform || 'all') === (b.platform || 'all')
      && (a.category || '全部') === (b.category || '全部')
      && Boolean(a.featured) === Boolean(b.featured);
  }
  if (a.view === 'playlist') return (a.playlistId || '') === (b.playlistId || '');
  return true;
}

function syncNavHistoryUI() {
  const st = getActiveTabStack();
  if ($('#navBackBtn')) $('#navBackBtn').disabled = !st || st.idx <= 0;
  if ($('#navFwdBtn')) $('#navFwdBtn').disabled = !st || st.idx < 0 || st.idx >= st.items.length - 1;
  const crumb = $('#stageNavCrumb');
  if (!crumb) return;
  if (!st || st.idx < 0) {
    crumb.textContent = VIEW_LABELS[activeView] || 'Attune';
    return;
  }
  const cur = st.items[st.idx];
  const prev = st.idx > 0 ? st.items[st.idx - 1] : null;
  crumb.textContent = prev
    ? `${formatNavEntryLabel(prev)}  ›  ${formatNavEntryLabel(cur)}`
    : formatNavEntryLabel(cur);
}

function pushTabEntry(tabKey, entry) {
  if (_suppressNavPush) return;
  const st = tabStacks[tabKey];
  if (!st) return;
  const normalized = { ...entry, view: tabKey };
  // Guarantee search stack index 0 is ALWAYS the initial Search Inspiration Hub!
  if (tabKey === 'search' && (!st.items.length || st.items[0].query)) {
    st.items.unshift({ view: 'search', kind: 'home', query: '', label: '搜索灵感主页' });
    st.idx = Math.max(0, st.idx + 1);
  }
  const cur = st.items[st.idx];
  if (navEntryEquals(cur, normalized)) {
    if (tabKey === activeView) syncNavHistoryUI();
    return;
  }
  if (st.idx < st.items.length - 1) st.items = st.items.slice(0, st.idx + 1);
  st.items.push(normalized);
  if (st.items.length > 30) {
    if (tabKey === 'search' || tabKey === 'import' || tabKey === 'charts') {
      // Keep the home/root entry anchored at index 0!
      st.items.splice(1, 1);
    } else {
      st.items.shift();
    }
  }
  st.idx = st.items.length - 1;
  if (tabKey === activeView) syncNavHistoryUI();
}

function pushNavEntry(entry) {
  if (!entry || !entry.view) return;
  pushTabEntry(entry.view, entry);
}

function resetSearchHome(pushHistory = false) {
  stopSongPager();
  $('#searchResultsWrap').scrollTop = 0;
  if (searchES) { searchES.close(); searchES = null; }
  activeSearchId += 1;
  searchResults = [];
  mergedDuplicateCount = 0;
  showPreviewTracks = false;
  searchKbdIndex = -1;
  if ($('#searchInput')) $('#searchInput').value = '';
  $('#searchLinkDetectBar').hidden = true;
  if ($('#searchClearBtn')) $('#searchClearBtn').hidden = true;
  if ($('#searchToolbar')) $('#searchToolbar').hidden = true;
  if ($('#searchTopMatch')) $('#searchTopMatch').hidden = true;
  if ($('#resultsHead')) $('#resultsHead').hidden = true;
  if ($('#searchEmptyNotice')) $('#searchEmptyNotice').hidden = true;
  if ($('#results')) $('#results').innerHTML = '';
  if ($('#searchStatus')) $('#searchStatus').textContent = '';
  if ($('#placeholder')) $('#placeholder').hidden = false;
  hideSearchSuggest();
  if (pushHistory) {
    const st = tabStacks.search;
    if (st.idx > 0 && !st.items[st.idx]?.query) {
      // already at home
    } else if (st.items.length && !st.items[0].query && st.idx === 1) {
      st.idx = 0;
    } else {
      pushTabEntry('search', { kind: 'home', query: '', label: '搜索灵感主页' });
    }
  }
  if (activeView === 'search') syncNavHistoryUI();
}

function restoreTabEntry(entry) {
  if (!entry) return;
  _suppressNavPush = true;
  try {
    if (entry.view === 'search') {
      if (entry.query) {
        setSearchScope('song');
        if ($('#searchInput')) $('#searchInput').value = entry.query;
        if ($('#searchClearBtn')) $('#searchClearBtn').hidden = false;
        runSearch(true);
      } else {
        resetSearchHome(false);
      }
    } else if (entry.view === 'charts') {
      const targetCat = entry.category || 'all';
      const targetPlat = entry.platform || 'all';
      if (chartCategory !== targetCat || !chartsRendered) {
        chartPlatformFilter = targetPlat;
        loadCharts(false, targetCat, true);
      } else {
        chartPlatformFilter = targetPlat;
        renderChartPlatformPills();
        renderChartsList();
      }
    } else if (entry.view === 'import') {
      if (entry.kind === 'url' && entry.url) {
        if ($('#importUrlInput')) $('#importUrlInput').value = entry.url;
        if ($('#importSourceSelect')) $('#importSourceSelect').value = entry.source || 'auto';
        if ($('#importBackPlazaBtn')) $('#importBackPlazaBtn').hidden = false;
        runImportPlaylist(entry.url, entry.source || 'auto', true);
      } else if (entry.subTab === 'link') {
        setImportSubTab('link', true);
      } else {
        showPlaylistLibrary(entry);
      }
    } else if (entry.view === 'playlist' && entry.playlistId) {
      openPlaylist(entry.playlistId);
    }
  } finally {
    _suppressNavPush = false;
    syncNavHistoryUI();
  }
}

function navigateBack() {
  const st = getActiveTabStack();
  if (!st || st.idx <= 0) return;
  st.idx -= 1;
  restoreTabEntry(st.items[st.idx]);
}

function navigateForward() {
  const st = getActiveTabStack();
  if (!st || st.idx < 0 || st.idx >= st.items.length - 1) return;
  st.idx += 1;
  restoreTabEntry(st.items[st.idx]);
}

if ($('#navBackBtn')) $('#navBackBtn').onclick = navigateBack;
if ($('#navFwdBtn')) $('#navFwdBtn').onclick = navigateForward;

function switchView(view, playlistId = null) {
  ++locateRequest;
  closeAllMenus();
  exitBatchMode();
  activeView = view;
  activePlaylistId = playlistId;
  $$('.view').forEach(v => v.classList.remove('active'));
  const map = {
    discover: '#viewDiscover',
    charts:   '#viewCharts',
    search:   '#viewSearch',
    import:   '#viewImport',
    history:  '#viewHistory',
    comments: '#viewComments',
    local:    '#viewLocal',
    playlist: '#viewPlaylist',
  };
  if (map[view]) $(map[view]).classList.add('active');

  $$('.nav-item').forEach(el => el.classList.remove('active'));
  if ($('#cmdSearchTrigger')) $('#cmdSearchTrigger').classList.toggle('active', view === 'search');
  if (view === 'playlist' && playlistId) {
    const el = $(`.nav-item[data-pid="${CSS.escape(String(playlistId))}"]`);
    if (el) el.classList.add('active');
    pushTabEntry('playlist', { kind: 'pl', playlistId });
  } else {
    const navEl = $(`.nav-item[data-view="${view}"]`);
    if (navEl) navEl.classList.add('active');
  }
  syncNavHistoryUI();

  if (view === 'charts') {
    const outdated = Date.now() - chartsCheckedAt > 45 * 60_000 ||
      new Date(chartsCheckedAt).toDateString() !== new Date().toDateString();
    if ((!chartsRendered || outdated) && !$('#chartsRefreshBtn').disabled) loadCharts(false, chartCategory, true);
  }
  if (view === 'comments') {
    CommentLibrary.show();
    refreshWrittenComments();
  } else CommentLibrary.hide();
  if (view === 'history') loadHistory();
  if (view === 'local') loadLocalLibrary();
  if (view === 'discover') {
    loadStats();
    updateGreeting();
    updateDateCard();
    if (dailyData?.date && dailyData.date !== localDateKey() && !dailyRequest) loadDaily(0);
  }
  if (view === 'import' && importTab === 'plaza') {
    if (!plazaLoaded) browsePlazaPlaylists();
  }
  try { localStorage.setItem('musebox_last_view', JSON.stringify({ view, playlistId })); } catch {}
}

if ($('#navSearch')) $('#navSearch').onclick = () => {
  if (activeView === 'search' && $('#placeholder')?.hidden) {
    resetSearchHome(true);
  } else {
    switchView('search');
  }
  $('#searchInput')?.focus();
};
if ($('#searchBackHomeBtn')) $('#searchBackHomeBtn').onclick = () => resetSearchHome(true);
$('#navDiscover').onclick = () => switchView('discover');
$('#navCharts').onclick = () => switchView('charts');
$('#navImport').onclick = () => switchView('import');
$('#navHistory').onclick = () => switchView('history');
$('#navLocal').onclick = () => switchView('local');
$('#dailyGoChartsBtn').onclick = () => switchView('charts');
if ($('#cmdSearchTrigger')) $('#cmdSearchTrigger').onclick = () => { switchView('search'); $('#searchInput').focus(); $('#searchInput').select(); };
if ($('#mobNavSearch')) $('#mobNavSearch').onclick = () => { switchView('search'); $('#searchInput').focus(); };
if ($('#mobNavPrefs')) $('#mobNavPrefs').onclick = () => openPreferences('appearance');

/* ------------------------------------------------------------------ */
/* A non-modal inspector. Folding it keeps the selected scope and scroll offset. */
function setPrefsPreview(preview) {
  const panel = $('#prefsModal');
  if (window.AttuneSettings?.open) {
    if (preview) window.AttuneSettings.peek(); else window.AttuneSettings.show();
    panel.hidden = !preview;
  }
  panel.classList.toggle('is-preview',preview);
  $('#prefsWindow').inert = preview;
  $('#prefsResume').hidden = !preview;
  $('#prefsBtn').setAttribute('aria-expanded', String(!preview && (!panel.hidden || !!window.AttuneSettings?.open)));
  if (!panel.hidden) (preview ? $('#prefsResume') : $('#prefsPeek')).focus({preventScroll:true});
}

(() => {
  const panel = $('#prefsModal'), bar = $('#prefsHandle');
  let drag;
  const finish = e => {
    if (!drag || (e?.pointerId != null && e.pointerId !== drag.id)) return;
    drag = null;
    panel.classList.remove('is-moving');
  };
  bar.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary || e.target.closest('button')) return;
    const rect = panel.getBoundingClientRect();
    drag = {id:e.pointerId, x:e.clientX-rect.left, y:e.clientY-rect.top};
    bar.setPointerCapture(e.pointerId);
    panel.classList.add('is-moving');
    e.preventDefault();
  };
  bar.onpointermove = e => {
    if (!drag || e.pointerId !== drag.id) return;
    // Clamp in CSS so a window resize cannot leave the title bar off screen.
    panel.style.setProperty('--prefs-x', Math.round(e.clientX-drag.x)+'px');
    panel.style.setProperty('--prefs-y', Math.round(e.clientY-drag.y)+'px');
  };
  bar.onpointerup = bar.onpointercancel = bar.onlostpointercapture = finish;
  window.addEventListener('blur',finish);
  bar.ondblclick = e => {
    if (e.target.closest('button')) return;
    panel.style.removeProperty('--prefs-x');
    panel.style.removeProperty('--prefs-y');
  };
  $('#prefsPeek').onclick = () => setPrefsPreview(true);
  $('#prefsResume').onclick = () => setPrefsPreview(false);
})();

function openPreferences(tab = 'appearance') {
  closeAllMenus();
  if (window.AttuneSettings?.open) {
    setPrefsPreview(false);
    if (tab !== 'appearance') switchPrefsTab(tab);
    return;
  }
  if (window.AttuneSettings?.show()) {
    $('#prefsModal').hidden = true;
    $('#prefsBtn').setAttribute('aria-expanded','true');
    switchPrefsTab(tab);
    return;
  }
  // The web fallback shares the player surface. A native panel can leave it visible.
  if (!$('#immersiveOverlay').hidden) closeImmersive();
  $('#prefsModal').hidden = false;
  setPrefsPreview(false);
  switchPrefsTab(tab);
  $('#prefsModal .prefs-tab.active')?.focus({preventScroll:true});
}

function restoreActiveFxScope() {
  const active = $('#immersiveOverlay').hidden ? 'app' : 'player';
  if (window.AttuneFX && window.AttuneFX.getScope() !== active) {
    window.AttuneFX.setScope(active);
    syncFxUI();
  }
}

function closePreferences() {
  window.AttuneSettings?.close();
  const restoreFocus = $('#prefsModal').contains(document.activeElement);
  $('#prefsModal').hidden = true;
  setPrefsPreview(false);
  window.AttuneSettings?.cookies(false);
  $$('#prefsWindow input[type=password]').forEach(input => { input.value = ''; });
  restoreActiveFxScope();
  syncSidebarQuickActives();
  if (restoreFocus) $('#prefsBtn').focus({preventScroll:true});
}

function switchPrefsTab(tab) {
  const map = {
    appearance: '#ppAppearance', wallpaper:'#ppWallpaper', effects: '#ppEffects',
    desktopLyrics: '#ppDesktopLyrics', sync: '#ppSync', data: '#ppData',
    cookies: '#ppCookies', about: '#ppAbout',
  };
  if (!Object.hasOwn(map,tab)) return;
  $$('.prefs-tab').forEach(b => {
    const current = b.dataset.ptab === tab;
    b.classList.toggle('active', current);
    b.setAttribute('aria-pressed', String(current));
    b.setAttribute('aria-controls', map[b.dataset.ptab].slice(1));
    if (current) $('#prefsHeading').textContent = b.title;
  });
  if (tab !== 'effects') restoreActiveFxScope();
  $$('.prefs-pane').forEach(p => p.classList.remove('active'));
  $(map[tab]).classList.add('active');
  $('#prefsModal .modal-body').scrollTop = 0;
  if (!window.AttuneSettings?.open) window.AttuneSettings?.cookies(tab === 'cookies');
  if (tab === 'sync') loadSyncPanel();
}

$('#prefsBtn').onclick = () => {
  if ($('#prefsModal').hidden) openPreferences('appearance');
  else if (!$('#prefsResume').hidden) setPrefsPreview(false);
  else closePreferences();
};
$('#prefsModalClose').onclick = closePreferences;
$('#coffeeBtn').onclick = () => { closeAllMenus(); $('#coffeeModal details.support-invite').open = false; $('#coffeeModal').hidden = false; };
$('#coffeeModalClose').onclick = () => { $('#coffeeModal').hidden = true; };
$('#coffeeModal').addEventListener('click', (e) => { if (e.target.id === 'coffeeModal') $('#coffeeModal').hidden = true; });
// Toggleable sidebar coffee button (synced across Appearance, About & Coffee Modal!)
function applyCoffeeVisibility(show) {
  const vis = show !== false;
  if ($('#coffeeBtn')) $('#coffeeBtn').hidden = !vis;
  if ($('#prefShowCoffeeChk')) $('#prefShowCoffeeChk').checked = vis;
  if ($('#aboutShowCoffeeChk')) $('#aboutShowCoffeeChk').checked = vis;
  if ($('#coffeeModalToggleBtn')) {
    $('#coffeeModalToggleBtn').textContent = vis ? '隐藏左下角咖啡图标' : '在左下角显示咖啡图标';
  }
  localStorage.setItem('attune_show_coffee', vis ? '1' : '0');
}
applyCoffeeVisibility(localStorage.getItem('attune_show_coffee') !== '0');
if ($('#prefShowCoffeeChk')) {
  $('#prefShowCoffeeChk').onchange = () => {
    const on = $('#prefShowCoffeeChk').checked;
    applyCoffeeVisibility(on);
    toast(on ? '已显示左下角咖啡打赏按钮' : '已隐藏左下角咖啡按钮（可在「设置 → 关于与赞助」随时恢复）');
  };
}
if ($('#aboutShowCoffeeChk')) {
  $('#aboutShowCoffeeChk').onchange = () => {
    const on = $('#aboutShowCoffeeChk').checked;
    applyCoffeeVisibility(on);
    toast(on ? '已显示左下角咖啡打赏按钮' : '已隐藏左下角咖啡按钮');
  };
}
if ($('#coffeeModalToggleBtn')) {
  $('#coffeeModalToggleBtn').onclick = () => {
    const next = localStorage.getItem('attune_show_coffee') === '0';
    applyCoffeeVisibility(next);
    toast(next ? '已在左下角显示咖啡打赏图标' : '已隐藏左下角咖啡图标（随时可在设置与赞助中恢复）');
  };
}
$$('.prefs-tab').forEach(b => { b.onclick = () => switchPrefsTab(b.dataset.ptab); });
$$('[data-set-vinyl]').forEach(b => {
  b.onclick = () => {
    vinylStyle = b.dataset.setVinyl;
    localStorage.setItem('soundtrack_vinyl_style', vinylStyle);
    applyVinylStyle();
  };
});
$('#searchLimit').onchange = () => {
  localStorage.setItem('soundtrack_search_limit', $('#searchLimit').value);
};
$('#prefsOpenFinderBtn').onclick = () => revealInFinder('');

function toggleDesktopLyricsAction() {
  if (hasDesktopLyrics) {
    postNative({ type: 'toggleDesktopLyrics' });
  } else {
    toggleDockCol('lyrics');
  }
}
$('#desktopLyricsBtn').onclick = toggleDesktopLyricsAction;
$('#prefToggleDesktopLyricsBtn').onclick = toggleDesktopLyricsAction;
$('#prefLockDesktopLyricsBtn').onclick = () => {
  if (hasDesktopLyrics) postNative({ type: 'toggleDesktopLyricsLock' });
  else toast('请在 知音桌面客户端中使用桌面歌词锁定');
};
$('#prefResetDesktopLyricsBtn').onclick = () => {
  if (hasDesktopLyrics) { postNative({ type: 'resetDesktopLyricsPos' }); toast('已重置桌面歌词位置'); }
  else toast('请在 知音桌面客户端中使用桌面歌词');
};
$$('[data-lrc-layout]').forEach(btn => {
  btn.onclick = () => { if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsLayout', layout: btn.dataset.lrcLayout }); };
});
$$('[data-lrc-align]').forEach(btn => {
  btn.onclick = () => { if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsAlignment', alignment: btn.dataset.lrcAlign }); };
});
$$('[data-lrc-stroke]').forEach(btn => {
  btn.onclick = () => { if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsStroke', strokeLevel: btn.dataset.lrcStroke }); };
});
$('#prefLrcFontFamSel').onchange = () => {
  if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsFontFamily', fontFamily: $('#prefLrcFontFamSel').value });
};
$('#prefLrcWeightSel').onchange = () => {
  if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsFontWeight', fontWeight: $('#prefLrcWeightSel').value });
};
$$('.lrc-swatch').forEach(btn => {
  btn.onclick = () => { if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsColor', color: btn.dataset.lrcColor }); };
});
$('#prefLrcSizeRange').oninput = () => {
  const v = Number($('#prefLrcSizeRange').value) || 28;
  $('#prefLrcSizeVal').textContent = String(v);
  if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsFontSize', fontSize: v });
};
$('#prefLrcOpRange').oninput = () => {
  const v = Number($('#prefLrcOpRange').value) || 100;
  $('#prefLrcOpVal').textContent = String(v);
  if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsOpacity', opacity: v });
};
$('#prefLrcSpacingRange').oninput = () => {
  const v = Number($('#prefLrcSpacingRange').value);
  $('#prefLrcSpacingVal').textContent = String(v);
  if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsLineSpacing', lineSpacing: v });
};
$('#prefLrcSubScaleRange').oninput = () => {
  const v = Number($('#prefLrcSubScaleRange').value) || 62;
  $('#prefLrcSubScaleVal').textContent = String(v);
  if (hasDesktopLyrics) postNative({ type: 'setDesktopLyricsSubScale', subScale: v });
};
$('#prefToggleKaraokeBtn').onclick = () => {
  if (hasDesktopLyrics) postNative({ type: 'toggleDesktopLyricsKaraoke' });
};
$('#prefAutoFadeBtn').onclick = () => {
  if (hasDesktopLyrics) postNative({ type: 'toggleDesktopLyricsAutoFade' });
};
for (const el of $$('[data-lrc-neighbor]')) {
  el.oninput = () => {
    document.getElementById(el.id + 'Val').textContent = el.value;
    postNative({ type:'setDesktopLyricsNeighbor', key:el.dataset.lrcNeighbor, value:el.valueAsNumber });
  };
}
for (const el of $$('#ppDesktopLyrics input[type=range]')) {
  let amount = 0, when = 0;
  el.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey || !e.deltaY || el.disabled) return;
    e.preventDefault();
    if (amount * e.deltaY < 0 || e.timeStamp - when > 200) amount = 0;
    when = e.timeStamp;
    amount += e.deltaMode ? Math.sign(e.deltaY) * 28 : e.deltaY;
    if (Math.abs(amount) < 24) return;
    const old = el.value;
    if (amount < 0) el.stepUp(); else el.stepDown();
    amount = 0;
    if (el.value !== old) el.dispatchEvent(new Event('input', {bubbles:true}));
  }, {passive:false});
}
$('#miniExpandBtn').onclick = () => {
  if (IS_NATIVE_MAC) postNative({ type: 'toggleMiniMode' });
};
$('#toggleSponsorBtn').onclick = () => {
  const p = $('#sponsorPanel');
  p.hidden = !p.hidden;
  if (!p.hidden) p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

/* ------------------------------------------------------------------ */
/* Tri-Engine Cloud Sync & LAN Mobile Connect                          */
/* ------------------------------------------------------------------ */
function selectSyncProviderTab(prov) {
  currentSyncProvider = ['gist', 'webdav', 'supabase'].includes(prov) ? prov : 'gist';
  $$('#syncProviderTabs .seg-tab').forEach(b => b.classList.toggle('active', b.dataset.sprov === currentSyncProvider));
  $('#syncPaneGist').hidden = currentSyncProvider !== 'gist';
  $('#syncPaneWebdav').hidden = currentSyncProvider !== 'webdav';
  $('#syncPaneSupabase').hidden = currentSyncProvider !== 'supabase';
}
$$('#syncProviderTabs .seg-tab').forEach(b => { b.onclick = () => selectSyncProviderTab(b.dataset.sprov); });

let cachedLanUrl = '';
let autoCloudSyncEnabled = false;
let autoCloudSyncTimer = null;

function renderLanPairing(lan) {
  const box = $('#lanQrBox');
  const info = $('#lanConnectInfo');
  const offline = lan.lan_enabled === false;
  const valid = lan.lan_url && lan.lan_ip && !/^(127\.|0\.0\.0\.0$|::1$)/.test(lan.lan_ip);
  cachedLanUrl = !offline && valid ? lan.lan_url : '';
  $('#copyLanUrlBtn').disabled = !cachedLanUrl;
  $('#lanUrlChip').textContent = cachedLanUrl || '暂不可用';
  $('#lanShortCode').textContent = cachedLanUrl ? lan.short_code || lan.lan_ip : '—';
  box.replaceChildren();
  if (!cachedLanUrl) {
    box.textContent = '未连接';
    info.textContent = offline
      ? '当前仅限本机访问。使用桌面客户端或以 --lan 启动服务后重新连接。'
      : '未获取到局域网地址，请检查网络后刷新。';
    return;
  }
  try {
    const code = window.qrcode(0, 'M');
    code.addData(cachedLanUrl, 'Byte');
    code.make();
    // The locally bundled encoder adds a four-module quiet zone.
    box.innerHTML = code.createSvgTag({ cellSize: 4, scalable: true });
    info.textContent = '两台设备连接同一网络后，在手机「我的」中打开扫一扫。也可使用自动发现或输入下方地址。';
  } catch {
    box.textContent = '请手动连接';
    info.textContent = '二维码生成失败，请在手机上输入下方地址，或使用自动发现。';
  }
}

function scheduleAutoCloudSync() {
  if (!autoCloudSyncEnabled) return;
  clearTimeout(autoCloudSyncTimer);
  autoCloudSyncTimer = setTimeout(async () => {
    try {
      await fetch('/api/sync/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction: 'merge' }),
      });
    } catch {}
  }, 4200);
}

async function loadSyncPanel() {
  try {
    const [cfg, lan] = await Promise.all([
      fetch('/api/sync/config').then(r => r.json()),
      fetch('/api/sync/lan').then(r => r.json()),
    ]);
    selectSyncProviderTab(cfg.provider || 'gist');
    autoCloudSyncEnabled = Boolean(cfg.auto_sync);
    if ($('#syncAutoChk')) $('#syncAutoChk').checked = autoCloudSyncEnabled;
    $('#syncGistId').value = cfg.gist_id || '';
    $('#syncGistToken').value = '';
    $('#syncGistToken').placeholder = cfg.gist_configured ? '已安全保存 Token（留空保持不变）' : 'ghp_xxxxxxxx...（需勾选 gist 权限）';
    $('#syncWebdavUrl').value = cfg.webdav_url || 'https://dav.jianguoyun.com/dav/Attune/attune-sync.json';
    $('#syncWebdavUser').value = cfg.webdav_user || '';
    $('#syncWebdavPass').value = '';
    $('#syncWebdavPass').placeholder = cfg.webdav_configured ? '已保存应用密码（留空保持不变）' : '应用授权码';
    $('#syncSupaUrl').value = cfg.supabase_url || '';
    $('#syncSupaEmail').value = cfg.supabase_email || '';
    $('#syncSupaKey').value = '';
    $('#syncSupaKey').placeholder = cfg.supabase_configured ? '已保存 Anon Key（留空不变）' : 'eyJhbGci...';
    if (cfg.last_sync_at) {
      const dt = new Date(cfg.last_sync_at * 1000).toLocaleString();
      $('#syncStatusLine').textContent = `${cfg.last_sync_status || '上次同步'} · ${dt}`;
    }
    renderLanPairing(lan);
  } catch {
    renderLanPairing({});
  }
}

async function saveSyncConfig() {
  autoCloudSyncEnabled = Boolean($('#syncAutoChk') && $('#syncAutoChk').checked);
  const payload = {
    provider: currentSyncProvider,
    auto_sync: autoCloudSyncEnabled,
    gist_token: $('#syncGistToken').value.trim(),
    gist_id: $('#syncGistId').value.trim(),
    webdav_url: $('#syncWebdavUrl').value.trim(),
    webdav_user: $('#syncWebdavUser').value.trim(),
    webdav_pass: $('#syncWebdavPass').value.trim(),
    supabase_url: $('#syncSupaUrl').value.trim(),
    supabase_anon_key: $('#syncSupaKey').value.trim(),
    supabase_email: $('#syncSupaEmail').value.trim(),
  };
  await fetch('/api/sync/config', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

$('#syncSaveCfgBtn').onclick = async () => {
  await saveSyncConfig();
  await loadSyncPanel();
  toast('多端同步配置已保存');
};
if ($('#syncAutoChk')) {
  $('#syncAutoChk').onchange = () => { saveSyncConfig().catch(() => {}); };
}
if ($('#refreshLanBtn')) {
  $('#refreshLanBtn').onclick = async () => {
    try {
      renderLanPairing(await fetch('/api/sync/lan').then(r => r.json()));
      if (cachedLanUrl) toast('已刷新局域网地址');
    } catch {
      renderLanPairing({});
    }
  };
}
$('#syncSupaLoginBtn').onclick = async () => {
  await saveSyncConfig();
  const res = await fetch('/api/sync/supabase/auth', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: $('#syncSupaEmail').value.trim(), password: $('#syncSupaPass').value }),
  }).then(r => r.json());
  if (res.error) toast(res.error);
  else toast(`已登录同步账号：${res.email}`);
};
async function executeCloudSync(direction) {
  await saveSyncConfig();
  toast('正在双向无损合并歌单、喜欢、历史、我的评论与品味画像…');
  const res = await fetch('/api/sync/run', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ direction }),
  }).then(r => r.json());
  if (res.error) { toast(res.error); return; }
  await refreshPlaylists();
  loadStats();
  if (activeView === 'comments' || (openCols.comments && activeCommentPlatform === 'mine')) refreshWrittenComments();
  await loadSyncPanel();
  toast(`同步完成：${res.playlists} 个歌单、${res.history} 条记录、${res.user_comments || 0} 条我的评论`);
}
$('#syncRunMergeBtn').onclick = () => executeCloudSync('merge');
$('#syncRunPullBtn').onclick = () => executeCloudSync('pull');
$('#copyLanUrlBtn').onclick = () => {
  if (!cachedLanUrl) return;
  if (!navigator.clipboard?.writeText) { toast(cachedLanUrl); return; }
  navigator.clipboard.writeText(cachedLanUrl).then(() => toast(`已复制局域网地址：${cachedLanUrl}`)).catch(() => toast(cachedLanUrl));
};

// Live Continuity Handoff Heartbeat (Phone <-> Mac Instant Song & Timestamp Handoff)
setInterval(async () => {
  try {
    const cur = currentTrack();
    if (cur && cur.song_name && !audio.paused) {
      fetch('/api/sync/handoff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'desktop',
          track: {
            track_id: cur.track_id,
            song_name: cur.song_name,
            singers: cur.singers,
            album: cur.album || '',
            cover_url: cur.cover_url || '',
            source_id: cur.source_id || '',
            identifier: cur.identifier || '',
            duration: cur.duration || '',
          },
          position_sec: isFinite(audio.currentTime) ? audio.currentTime : 0,
          playing: !audio.paused,
        }),
      }).catch(() => {});
    }
    const poll = await fetch('/api/sync/handoff?consume_desktop=1').then(r => r.json());
    const cmd = poll && poll.pending_to_desktop;
    if (cmd && cmd.track && (cmd.track.song_name || cmd.track.title)) {
      const tr = normalizeTrackMeta({
        ...cmd.track,
        song_name: cmd.track.song_name || cmd.track.title,
        singers: cmd.track.singers || cmd.track.artist || '',
      });
      const seekSec = Number(cmd.position_sec || 0);
      isRoamMode = false;
      startQueueFromList([tr], 0, 'mobile_handoff');
      if (seekSec > 2) {
        const owner = playRequestId;
        const onLoaded = () => {
          if (owner !== playRequestId) return;
          if (isFinite(audio.duration) && seekSec < audio.duration - 1) {
            try { audio.currentTime = seekSec; } catch {}
          }
        };
        audio.addEventListener('loadedmetadata', onLoaded, { once: true });
      }
      toast(`已接力手机端播放：《${stripSiteWm(tr.song_name)}》`);
    }
  } catch {}
}, 4000);

/* ------------------------------------------------------------------ */
/* macOS Frosted Context Menu & Player More Menu                       */
/* ------------------------------------------------------------------ */
function closeAllMenus() {
  $('#ctxMenu').hidden = true;
  $('#playerMoreMenu').hidden = true;
  $('#playerMoreBtn').setAttribute('aria-expanded', 'false');
  if ($('#immMoreMenu')) $('#immMoreMenu').hidden = true;
  if ($('#immTuningPop')) $('#immTuningPop').hidden = true;
  if ($('#immLyricPop')) $('#immLyricPop').hidden = true;
  if ($('#immFxPop')) $('#immFxPop').hidden = true;
  if ($('#playQualPop')) $('#playQualPop').hidden = true;
  $('#npPlayQualBtn').setAttribute('aria-expanded', 'false');
  if ($('#lrcToolsPop')) $('#lrcToolsPop').hidden = true;
  for (const btn of $$('.lyric-tools-btn')) btn.setAttribute('aria-expanded', 'false');
}

function positionMenu(menuEl, x, y) {
  menuEl.hidden = false;
  menuEl.style.left = '0px';
  menuEl.style.top = '0px';
  const rect = menuEl.getBoundingClientRect();
  const left = Math.min(window.innerWidth - rect.width - 12, Math.max(12, x));
  const top = Math.min(window.innerHeight - rect.height - 12, Math.max(12, y));
  menuEl.style.left = `${left}px`;
  menuEl.style.top = `${top}px`;
}

function buildMenuHTML(items) {
  return items.map((it, idx) => {
    if (it.sep) return '<div class="ctx-sep"></div>';
    return `<button type="button" class="ctx-item ${it.danger ? 'danger' : ''}" data-midx="${idx}">
      ${it.icon || ''}<span>${esc(it.label)}</span>${it.hint || it.liveHint ? `<span class="ctx-hint"${it.liveHint ? ' data-live-hint' : ''}>${esc(it.hint || '')}</span>` : ''}
    </button>`;
  }).join('');
}

function openTrackMenu(track, x, y, opts = {}) {
  closeAllMenus();
  const isFav = favoriteIds.has(track.track_id);
  const primaryArtist = (track.singers || '').split('/')[0].split(',')[0].trim();
  const items = [
    { icon: SVG.play,      label: '立即播放', action: () => opts.onPlay && opts.onPlay() },
    { icon: SVG.queueNext, label: '下一首播放', action: () => enqueueNext(track) },
    { sep: true },
  ];
  if (!track.is_local) {
    items.push(
      { icon: isFav ? SVG.heartFill : SVG.heart, label: isFav ? '取消喜欢' : '喜欢', action: () => toggleFavorite(track) },
      { icon: SVG.plus, label: '添加到歌单…', action: () => openAddToPlaylistModal([track], `收藏《${track.song_name}》`) },
    );
  }
  items.push(
    { icon: SVG.comment, label: '查看 / 下载全网热评', action: () => { setDock(true, 'comments'); loadCommentsForTrack(track); } },
    { icon: SVG.swap, label: '切换音源 / 无损版本', action: () => openAlternativesModal(track) },
  );
  if (primaryArtist && primaryArtist !== '未知艺人' && primaryArtist !== '本地音乐') {
    items.push({ icon: SVG.search, label: `搜索艺人「${primaryArtist}」`, action: () => quickSearchKeyword(primaryArtist) });
  }
  items.push({ sep: true });
  if (track.is_local) {
    items.push(
      { icon: SVG.download, label: '重新下载 / 替换音质版本…', action: () => requestSingleDownload(track, null, { x, y }) },
      { icon: SVG.finder, label: '在访达中显示', action: () => revealInFinder(track.local_path) },
      { icon: SVG.trash, label: '删除本地文件', danger: true, action: () => deleteLocalTrack(track, opts.rowEl) },
    );
  } else {
    items.push({ icon: SVG.download, label: '下载到本地（可选音质）', action: () => requestSingleDownload(track, null, { x, y }) });
  }
  if (opts.onRemove) {
    items.push({ icon: SVG.trash, label: '移出歌单', danger: true, action: () => opts.onRemove() });
  } else if (!track.is_local) {
    items.push({ icon: SVG.dislike, label: '不感兴趣（减少类似推荐）', action: () => markNotInterested(track, opts.rowEl) });
  }

  const menu = $('#ctxMenu');
  menu.innerHTML = buildMenuHTML(items);
  menu.querySelectorAll('.ctx-item').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const it = items[Number(btn.dataset.midx)];
      closeAllMenus();
      it && it.action && it.action();
    };
  });
  positionMenu(menu, x, y);
}

function openPlayerMoreMenu(anchorEl) {
  const menu = $('#playerMoreMenu');
  if (!menu.hidden) { closeAllMenus(); return; }
  closeAllMenus();
  const cur = currentTrack();
  const eqHint = [wantsEq() ? 'EQ' : '', playbackSpeed !== 1 ? `${playbackSpeed}×` : ''].filter(Boolean).join(' · ');
  const sleepHint = sleepMode === 'track' ? '播完本首' : (sleepMode === 'time' ? `${Math.max(1, Math.ceil((sleepEndAt - Date.now()) / 60000))}m` : '关闭');
  const items = [];
  if (cur) {
    items.push({ icon: SVG.swap, label: '切换音源 / 无损版本', action: () => openAlternativesModal(cur) });
    if (!cur.is_local) {
      items.push({ icon: SVG.plus, label: '添加到歌单…', action: () => openAddToPlaylistModal([cur], `收藏《${cur.song_name}》`) });
    }
    items.push(
      { icon: SVG.download, label: cur.is_local ? '重新下载 / 替换本地音质…' : '下载当前歌曲（可选音质）', action: () => requestSingleDownload(cur, $('#npDlBtn')) },
      { sep: true },
    );
  }
  if (hasDesktopLyrics) {
    if (IS_NATIVE_MAC) items.push({ icon: SVG.miniWin,  label: isMiniPlayerMode ? '恢复完整主窗口' : '切换悬浮迷你播放器', hint: '⌘⇧M', action: () => postNative({ type: 'toggleMiniMode' }) });
    items.push(
      { icon: SVG.deskLrc,  label: desktopLyricsState.visible ? '隐藏无框桌面歌词' : '显示无框桌面歌词', hint: desktopLyricsState.visible ? '开' : '关', action: () => postNative({ type: 'toggleDesktopLyrics' }) },
      { icon: SVG.lock,     label: desktopLyricsState.locked ? '解锁桌面歌词' : '锁定桌面歌词（穿透）', action: () => postNative({ type: 'toggleDesktopLyricsLock' }) },
      { icon: SVG.resetPos, label: '桌面歌词高级设置…', action: () => openPreferences('desktopLyrics') },
      { sep: true },
    );
  }
  items.push(
    { icon: SVG.splitPane, label: openCols.lyrics ? '隐藏侧栏歌词' : '展开侧栏歌词', action: () => toggleDockCol('lyrics') },
    { icon: SVG.comment,   label: openCols.comments ? '隐藏热评栏' : '展开热评栏', action: () => toggleDockCol('comments') },
    { icon: SVG.sliders,   label: '均衡器与倍速设置', hint: eqHint, action: () => { $('#eqModal').hidden = false; } },
    { icon: SVG.disc,      label: '切换背景场景', hint: window.AttuneFX ? (window.AttuneFX.MODES.find(m => m.id === window.AttuneFX.getMode())?.name || '关') : '', action: () => cyclePoeticFx() },
    { icon: SVG.download,  label: '下载管理列表', liveHint: true, hint: downloadHint(), action: showDownloadList },
    { icon: SVG.moon,      label: '睡眠定时关闭', hint: sleepHint, action: () => { $('#sleepModal').hidden = false; } },
    { sep: true },
    { icon: SVG.sliders,   label: '偏好设置与外观…', action: () => openPreferences('appearance') },
    { icon: SVG.resetPos,  label: '检查并自动更新软件…', action: () => checkForUpdates(true) },
  );

  menu.innerHTML = buildMenuHTML(items);
  menu.querySelectorAll('.ctx-item').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const it = items[Number(btn.dataset.midx)];
      closeAllMenus();
      it && it.action && it.action();
    };
  });
  // Anchor to the whole bar. Measuring the scaled pop animation clips tall menus.
  const barTop = $('#player').getBoundingClientRect().top;
  menu.style.bottom = `${window.innerHeight - barTop + 12}px`;
  menu.style.maxHeight = `${Math.max(0, barTop - 24)}px`;
  menu.style.right = `${Math.max(12, window.innerWidth - anchorEl.getBoundingClientRect().right)}px`;
  menu.hidden = false;
  menu.scrollTop = 0;
  anchorEl.setAttribute('aria-expanded', 'true');
  markDownloadsRead();
}

$('#playerMoreBtn').onclick = (e) => { e.stopPropagation(); openPlayerMoreMenu(e.currentTarget); };
document.addEventListener('click', (e) => {
  if (!e.target.closest('.ctx-menu') && !e.target.closest('.a-more') && !e.target.closest('#playerMoreBtn') && !e.target.closest('#immMoreBtn')) {
    closeAllMenus();
  }
});
window.addEventListener('resize', closeAllMenus);

/* ------------------------------------------------------------------ */
/* Stats, private FM and personal recommendations                      */
/* ------------------------------------------------------------------ */
function renderStatsData(st) {
  if (!st) return;
  $('#navLocalCount').textContent = st.local_scan_pending ? '—' : String(st.local_count || 0);
  if (typeof st.my_comments_count === 'number') {
    syncMyCommentsCountUI(st.my_comments_count);
  }
  listeningArtists = (st.top_artists || []).map(a => a.name).filter(Boolean);
  renderListeningArtists();
}

async function loadStats() {
  try {
    const st = await fetch('/api/stats').then(r => r.json());
    renderStatsData(st);
  } catch {}
}

async function startRoamFM() {
  const btn = $('#roamFmBtn');
  const request = playRequestId;
  btn.disabled = true;
  toast('正在为你开启私人漫游…');
  try {
    const data = await fetch('/api/roam').then(r => r.json());
    if (playRequestId !== request) return;
    const tracks = data.tracks || [];
    if (!tracks.length) { toast('漫游加载失败，请重试'); return; }
    isRoamMode = true;
    startQueueFromList(tracks, 0, 'roam');
    setDock(true, 'queue');
    toast(`已开启私人漫游（${tracks.length} 首连续发现）`);
  } catch {
    toast('开启私人漫游失败');
  } finally {
    btn.disabled = false;
  }
}

let extendingRoamQueue = null;
async function appendMoreRoamTracks() {
  const queue = playQueue;
  if (extendingRoamQueue === queue) return;
  extendingRoamQueue = queue;
  try {
    const skip = playQueue.slice(-30).map(t => t.track_id).join(',');
    const data = await fetch(`/api/roam?skip=${encodeURIComponent(skip)}`).then(r => r.json());
    if (playQueue !== queue || !isRoamMode) return;
    const extra = (data.tracks || []).filter(t => !playQueue.some(q => q.track_id === t.track_id));
    if (extra.length) appendQueuedTracks(extra);
  } catch {} finally {
    if (extendingRoamQueue === queue) extendingRoamQueue = null;
  }
}

$('#roamFmBtn').onclick = startRoamFM;

/* ------------------------------------------------------------------ */
/* Taste Signals, Cold-Start Customizer & Listening Report             */
/* ------------------------------------------------------------------ */
function sendTasteSignal(kind, track, extra = {}) {
  if (!track || !track.song_name) return;
  fetch('/api/taste/signal', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      kind,
      song_name: track.song_name,
      singers: track.singers || '',
      album: track.album || '',
      duration_sec: extra.durationSec || (isFinite(audio.duration) ? audio.duration : 210),
      lossless: Boolean(track.lossless),
    }),
  }).catch(() => {});
}

async function markNotInterested(track, rowEl = null) {
  if (!track) return;
  sendTasteSignal('dislike', track);
  if (rowEl && rowEl.parentNode) rowEl.remove();
  if (dailyData && Array.isArray(dailyData.tracks)) {
    const keep = t => t !== track && (!track.track_id || t.track_id !== track.track_id);
    const tracks = dailyData.tracks.filter(keep);
    const rediscover = rediscoverTracks.filter(keep);
    if (tracks.length !== dailyData.tracks.length || rediscover.length !== rediscoverTracks.length) {
      const featured = dailyData.tracks[dailyFeatureIndex];
      renderDailyData({...dailyData,tracks,rediscover},dailySeed);
      if (tracks.includes(featured)) renderDailyShowcase(tracks.indexOf(featured));
    }
  }
  toast(`已标记「不感兴趣」：《${track.song_name}》，后续将减少类似推荐`);
}

const PRESET_TASTE_ARTISTS = ['周杰伦', '陈奕迅', '林俊杰', '邓紫棋', '周深', '五月天', '孙燕姿', '许嵩', '毛不易', '王菲', '陶喆', '方大同', '李荣浩', '赵雷', 'Taylor Swift', 'Coldplay', 'YOASOBI'];
const PRESET_TASTE_STYLES = ['华语流行', '民谣治愈', '粤语经典', '欧美流行', '纯音乐专注', '摇滚独立', '日韩ACG', '爵士蓝调'];
let editingArtists = new Set();
let editingStyles = new Set();

function openTasteModal() {
  editingArtists = new Set(tasteProfile.preferred_artists || []);
  editingStyles = new Set(tasteProfile.preferred_styles || []);
  renderTastePicker();
  $('#tasteModal').hidden = false;
}

function renderTastePicker() {
  const allAr = [...new Set([...PRESET_TASTE_ARTISTS, ...editingArtists])];
  const aWrap = $('#tasteArtistPicks');
  aWrap.innerHTML = '';
  allAr.forEach(name => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'taste-pick-btn' + (editingArtists.has(name) ? ' on' : '');
    b.textContent = name;
    b.onclick = () => {
      if (editingArtists.has(name)) editingArtists.delete(name); else editingArtists.add(name);
      renderTastePicker();
    };
    aWrap.appendChild(b);
  });
  const sWrap = $('#tasteStylePicks');
  sWrap.innerHTML = '';
  PRESET_TASTE_STYLES.forEach(st => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'taste-pick-btn' + (editingStyles.has(st) ? ' on' : '');
    b.textContent = st;
    b.onclick = () => {
      if (editingStyles.has(st)) editingStyles.delete(st); else editingStyles.add(st);
      renderTastePicker();
    };
    sWrap.appendChild(b);
  });
  $('#tasteSelInfo').textContent = `已选 ${editingArtists.size} 位歌手 · ${editingStyles.size} 种风格`;
}

$('#openTasteBtn').onclick = openTasteModal;
$('#tasteModalClose').onclick = () => { $('#tasteModal').hidden = true; };
$('#tasteModal').addEventListener('click', (e) => { if (e.target.id === 'tasteModal') $('#tasteModal').hidden = true; });
$('#tasteCustomArtistForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = $('#tasteCustomArtistInput').value.trim();
  if (!v) return;
  editingArtists.add(v);
  $('#tasteCustomArtistInput').value = '';
  renderTastePicker();
});
$('#tasteSaveBtn').onclick = async () => {
  const res = await fetch('/api/taste/profile', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ preferred_artists: [...editingArtists], preferred_styles: [...editingStyles], onboarded: true }),
  }).then(r => r.json());
  if (res.ok) {
    tasteProfile = res;
    $('#tasteModal').hidden = true;
    if (await loadDaily(dailySeed + 1)) toast('已更新品味偏好并刷新今日推荐');
  }
};

async function openReportModal() {
  $('#reportModal').hidden = false;
  $('#reportBody').innerHTML = `<div class="loading-row"><span class="spin"></span> 正在整理你的听歌报告…</div>`;
  try {
    const rep = await fetch('/api/report').then(r => r.json());
    $('#reportSub').textContent = `${rep.month} 月度与累计听歌概览 · 数据仅保存在本机`;
    const maxAr = Math.max(1, ...(rep.top_artists || []).map(x => x.count));
    const maxHr = Math.max(1, ...(rep.hour_buckets || []).map(x => x.count));
    const arHtml = (rep.top_artists || []).length
      ? rep.top_artists.map(a => `
          <div class="rep-bar-row">
            <span class="rep-bar-label">${esc(a.name)}</span>
            <div class="rep-bar-track"><div class="rep-bar-fill" style="width:${Math.round(a.count / maxAr * 100)}%"></div></div>
            <span class="rep-bar-val">${a.count} 次</span>
          </div>`).join('')
      : '<div style="font-size:12px;color:var(--muted)">多听几首歌后，这里会生成你的年度常听歌手榜</div>';
    const hrHtml = (rep.hour_buckets || []).map(h => `
      <div class="rep-bar-row">
        <span class="rep-bar-label">${esc(h.label)}</span>
        <div class="rep-bar-track"><div class="rep-bar-fill" style="width:${Math.round(h.count / maxHr * 100)}%"></div></div>
        <span class="rep-bar-val">${h.count}</span>
      </div>`).join('');
    const songsHtml = (rep.top_songs || []).length
      ? rep.top_songs.map((s, i) => `
          <div class="sc-row">
            <span><b>${i + 1}.</b> ${esc(s.song_name)} <small style="color:var(--muted)">— ${esc(s.singers)}</small></span>
            <span style="font-family:var(--font-m);font-size:11px;color:var(--muted)">${s.count} 次</span>
          </div>`).join('')
      : '<div style="font-size:12px;color:var(--muted)">暂无单曲循环统计</div>';
    $('#reportBody').innerHTML = `
      <div class="report-grid">
        <div class="rep-stat"><b>${rep.month_plays}</b><span>本月播放</span></div>
        <div class="rep-stat"><b>${rep.total_minutes}m</b><span>累计聆听</span></div>
        <div class="rep-stat"><b>${rep.favorites_count}</b><span>收藏喜欢</span></div>
        <div class="rep-stat"><b>${rep.lossless_ratio}%</b><span>无损占比</span></div>
      </div>
      <div class="rep-section"><h4>常听歌手排行</h4>${arHtml}</div>
      <div class="rep-section"><h4>听歌时段分布（高峰：${esc(rep.peak_period)}）</h4>${hrHtml}</div>
      <div class="rep-section"><h4>单曲最常播放</h4>${songsHtml}</div>`;
  } catch {
    $('#reportBody').innerHTML = `<div class="loading-row">加载听歌报告失败，请稍后重试</div>`;
  }
}
function syncSidebarQuickActives() {
  const syncOpen = Boolean((window.AttuneSettings?.open || !$('#prefsModal').hidden) && $('#ppSync') && $('#ppSync').classList.contains('active'));
  if ($('#footSyncBtn')) $('#footSyncBtn').classList.toggle('active', syncOpen);
  if ($('#navQuickSync')) $('#navQuickSync').classList.toggle('active', syncOpen);
}

$('#openReportBtn').onclick = () => { openReportModal(); syncSidebarQuickActives(); };
$('#reportModalClose').onclick = () => { $('#reportModal').hidden = true; syncSidebarQuickActives(); };
$('#reportModal').addEventListener('click', (e) => { if (e.target.id === 'reportModal') { $('#reportModal').hidden = true; syncSidebarQuickActives(); } });
if ($('#footSyncBtn')) {
  $('#footSyncBtn').onclick = () => {
    const isSyncOpen = !$('#prefsModal').hidden && $('#ppSync') && $('#ppSync').classList.contains('active');
    if (isSyncOpen) {
      closePreferences();
      return;
    }
    openPreferences('sync');
    syncSidebarQuickActives();
  };
}
if ($('#prefsModalClose')) {
  $('#prefsModalClose').addEventListener('click', () => setTimeout(syncSidebarQuickActives, 10));
}
if ($('#prefsModal')) {
  $('#prefsModal').addEventListener('click', () => setTimeout(syncSidebarQuickActives, 10));
}

const recommendationModes = ['balanced', 'familiar', 'explore'];
let activeRecMode = localStorage.getItem('attune_rec_mode');
if (!recommendationModes.includes(activeRecMode)) activeRecMode = 'balanced';
let dailyRequest = null;
let dailyFeatureIndex = 0;
let rediscoverTracks = [];
let listeningArtists = [];
let shortMixMinutes = Number(localStorage.getItem('attune_mix_minutes'));
if (![15,30,45].includes(shortMixMinutes)) shortMixMinutes = 15;

function syncRecModeTabsUI() {
  $$('#recModeTabs [data-recmode]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.recmode === activeRecMode));
  });
}
syncRecModeTabsUI();
$$('#recModeTabs [data-recmode]').forEach(btn => {
  btn.onclick = () => {
    if (activeRecMode === btn.dataset.recmode) return;
    activeRecMode = btn.dataset.recmode;
    localStorage.setItem('attune_rec_mode', activeRecMode);
    loadDaily(dailySeed);
  };
});

function renderListeningArtists() {
  const summary = dailyData?.taste_summary || {};
  const familiar = [...new Set([...listeningArtists, ...(summary.top_artists || [])])].slice(0,3);
  const similar = (summary.neighbor_artists || []).filter(a => !familiar.includes(a)).slice(0,3);
  const suggested = familiar.length || similar.length ? [] :
    [...new Set((dailyData?.tracks || []).map(t => t.singers?.split('/')[0].trim()).filter(Boolean))].slice(0,4);
  for (const [id, names] of [['#tastePills',familiar],['#tasteNeighbors',similar],['#tasteFallback',suggested]]) {
    const wrap = $(id);
    wrap.parentElement.hidden = !names.length;
    wrap.replaceChildren(...names.map(name => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = name;
      btn.title = `搜索 ${name}`;
      btn.onclick = () => quickSearchKeyword(name);
      return btn;
    }));
  }
  $('#roamSub').textContent = familiar.length
    ? `从${familiar.slice(0,2).join('、')}的曲风出发`
    : '边听边发现，自动接续下一首';
}

function playDailyFrom(index) {
  const list = dailyData?.tracks;
  if (!list?.[index]) return;
  isRoamMode = false;
  startQueueFromList(list,index,`daily:${dailyData.date}:${dailySeed}:${dailyData.mode}`);
}

function renderDailyShowcase(index) {
  const list = dailyData?.tracks || [];
  $('#dailyShowcase').hidden = !list.length;
  if (!list.length) return;
  dailyFeatureIndex = (index + list.length) % list.length;
  const song = list[dailyFeatureIndex];
  const title = stripSiteWm(song.song_name);
  const singers = stripSiteWm(song.singers);
  const primary = singers.split(/[\/,、]/)[0].trim();
  const headline = $('#dailyHeadline');
  headline.title = headline.textContent = title;
  const sub = $('#dailySub');
  sub.textContent = singers;
  sub.disabled = !primary || primary === '未知艺人';
  sub.title = sub.disabled ? '' : `搜索 ${primary}`;
  sub.onclick = () => quickSearchKeyword(primary);
  $('#dailyBadge').textContent = cleanRankLabel(song.recommend_reason).replace(/([\u3400-\u9fff]) +(?=[\u3400-\u9fff])/g,'$1') || '今日推荐';
  $('#dailyStep').textContent = String(dailyFeatureIndex + 1).padStart(2,'0') + ' / ' + String(list.length).padStart(2,'0');
  $('#dailyStepper').hidden = list.length < 2;
  const sleeve = $('#featureSleeve');
  sleeve.setAttribute('aria-label',`从《${title}》开始播放`);
  // The three sleeves share URLs with the list; no additional lookups for offscreen tracks.
  const layers = list.slice(0,3).map((_,i) => {
    const tr = list[(dailyFeatureIndex + i) % list.length];
    const src = coverSrcFor(tr);
    return `<span class="sleeve-art" style="background:${coverGradFor(tr.song_name)}">
      ${SVG.note}${src ? `<img loading="lazy" decoding="async" src="${esc(src)}" alt="" onerror="this.remove()">` : ''}
    </span>`;
  });
  sleeve.innerHTML = layers.join('') + '<span class="feature-record"></span>';
}
$('#dailyPrevBtn').onclick = () => renderDailyShowcase(dailyFeatureIndex - 1);
$('#dailyNextBtn').onclick = () => renderDailyShowcase(dailyFeatureIndex + 1);
$('#dailyStartBtn').onclick = $('#featureSleeve').onclick = () => playDailyFrom(dailyFeatureIndex);
$('#dailyPlayAllBtn').onclick = () => playDailyFrom(0);
$('#dailySaveBtn').onclick = () => {
  const list = dailyData?.tracks || [];
  if (list.length) openAddToPlaylistModal(list, `保存今日推荐 ${list.length} 首`, `每日推荐 ${dailyData.date || ''}`);
};

// Keep the recommendation order. Only complete tracks with known lengths are eligible.
// Snapshot each path before considering the next song so a song cannot be used twice.
function buildShortMix(tracks, minutes) {
  const limit = minutes * 60;
  const paths = Array(limit + 1);
  paths[0] = {track:null};
  const seen = new Set();
  for (const t of tracks) {
    const sec = Math.round(t.duration_sec > 0 ? t.duration_sec : parseDurSecs(t.duration));
    const key = t.norm_key || mergeKeyFor(t);
    if (!Number.isFinite(sec) || sec < 62 || sec > limit || t.is_preview || seen.has(key)) continue;
    seen.add(key);
    for (let sum = limit; sum >= sec; --sum) {
      if (!paths[sum] && paths[sum - sec]) paths[sum] = {track:t,previous:paths[sum - sec]};
    }
    if (paths[limit]) break;
  }
  let total = limit;
  while (!paths[total]) --total;
  const mix = [];
  for (let p = paths[total]; p.track; p = p.previous) mix.push(p.track);
  return {mix:mix.reverse(), total};
}

function renderShortMix() {
  const tracks = dailyData?.tracks || [];
  const options = $$('#mixMinutes button');
  let {mix,total} = buildShortMix(tracks, shortMixMinutes);
  let selected = shortMixMinutes;
  if (!mix.length) {
    for (const option of options) {
      selected = Number(option.dataset.minutes);
      ({mix,total} = buildShortMix(tracks,selected));
      if (mix.length) break;
    }
  }
  $('#shortMix').hidden = !mix.length;
  if (!mix.length) return;
  options.forEach(option => {
    const minutes = Number(option.dataset.minutes);
    option.setAttribute('aria-pressed',String(minutes === selected));
    option.disabled = !tracks.some(t => !t.is_preview && t.duration_sec >= 62 && t.duration_sec <= minutes * 60);
  });
  $('#mixTimeLabel').textContent = selected;
  $('#mixLength').textContent = `${mix.length} 首 · ${cleanDur(total)}`;
  $('#mixArtists').textContent = mix.map(t => stripSiteWm(t.song_name)).join('、');
  const button = $('#playShortMix');
  button.title = `播放 ${selected} 分钟以内的完整歌曲\n${mix.map(t => t.song_name).join('、')}`;
  button.setAttribute('aria-label',`播放随身听，${mix.length} 首，共 ${cleanDur(total)}`);
  button.onclick = () => {
    isRoamMode = false;
    startQueueFromList(mix,0,`daily:mix:${selected}`);
  };
}
$$('#mixMinutes button').forEach(button => {
  button.onclick = () => {
    shortMixMinutes = Number(button.dataset.minutes);
    localStorage.setItem('attune_mix_minutes',String(shortMixMinutes));
    renderShortMix();
  };
});

function renderRediscover() {
  const list = $('#rediscoverList');
  $('#rediscoverCard').hidden = !rediscoverTracks.length;
  list.innerHTML = rediscoverTracks.map((tr,i) => `
    <button type="button" class="redisc-row" data-rd-idx="${i}">
      <img class="redisc-cov" src="${esc(coverSrcFor(tr) || appIconSrc())}" alt="" loading="lazy" onerror="useAppIcon(this)">
      <span class="redisc-txt">
        <span class="redisc-name">${esc(stripSiteWm(tr.song_name))}</span>
        <span class="redisc-sub">${esc(stripSiteWm(tr.singers))}</span>
      </span>
      <span class="redisc-tag">${esc(tr.rediscover_tag || '曲库')}</span>
    </button>`).join('');
  list.querySelectorAll('[data-rd-idx]').forEach(button => {
    button.onclick = () => {
      isRoamMode = false;
      startQueueFromList(rediscoverTracks,Number(button.dataset.rdIdx),'rediscover');
    };
  });
}
$('#rediscoverPlayAllBtn').onclick = () => $('#rediscoverList button')?.click();

function renderDailyData(data, seed = 0) {
  dailySeed = seed;
  const tracks = (data.tracks || []).map(normalizeTrackMeta);
  dailyData = {...data,tracks,mode:data.mode || activeRecMode};
  const known = new Set(tracks.map(mergeKeyFor));
  rediscoverTracks = (data.rediscover || []).filter(t => !known.has(mergeKeyFor(t))).map(normalizeTrackMeta);
  updateDateCard();
  updateGreeting();
  $('#dailyCountHint').textContent = `${tracks.length} 首`;
  $('#dailyPlayAllBtn').disabled = $('#dailySaveBtn').disabled = !tracks.length;
  renderDailyShowcase(0);
  renderListeningArtists();
  renderShortMix();
  renderRediscover();
  const ul = $('#dailyResults');
  if (!tracks.length) {
    ul.innerHTML = '<li class="loading-row">暂时没有推荐歌曲，请换一批或调整品味定制</li>';
    return;
  }
  ul.replaceChildren(...tracks.map((t,idx) => createTrackRow(t,{
    mode:'daily',
    onPlay:() => playDailyFrom(idx),
  })));
}

async function loadDaily(seed = 0, refresh = false) {
  dailyRequest?.abort();
  const request = dailyRequest = new AbortController();
  const mode = activeRecMode;
  syncRecModeTabsUI();
  $('#dailyResults').setAttribute('aria-busy','true');
  $('#dailyShuffleBtn').disabled = true;
  try {
    const response = await fetch(`/api/daily?seed=${seed}&mode=${encodeURIComponent(mode)}&refresh=${refresh ? 1 : 0}`,{signal:request.signal});
    if (!response.ok) throw Error();
    const data = await response.json();
    if (request !== dailyRequest) return;
    if (!Array.isArray(data.tracks) || (!data.tracks.length && dailyData?.tracks?.length)) throw Error();
    renderDailyData(data,seed);
    return true;
  } catch {
    if (request !== dailyRequest) return;
    if (dailyData?.tracks?.length) {
      activeRecMode = dailyData.mode;
      localStorage.setItem('attune_rec_mode',activeRecMode);
      syncRecModeTabsUI();
      toast('未获取到新的推荐，已保留原歌单');
    } else {
      $('#dailyResults').innerHTML = '<li class="loading-row">加载推荐失败，请点「换一批」重试</li>';
    }
  } finally {
    if (request === dailyRequest) {
      $('#dailyShuffleBtn').disabled = false;
      $('#dailyResults').removeAttribute('aria-busy');
      dailyRequest = null;
    }
  }
}
$('#dailyShuffleBtn').onclick = () => loadDaily(dailySeed + 1);

/* ------------------------------------------------------------------ */
/* Cross-Platform Hot Charts Top 100 & 11-Style Recommendations        */
/* ------------------------------------------------------------------ */
const DEFAULT_CHART_CATS = [
  { id: 'all', label: '综合热榜 Top 100' },
  { id: 'personalized', label: '猜你喜欢' },
  { id: 'new', label: '华语新歌' },
  { id: 'classic', label: '经典老歌' },
  { id: 'soar', label: '抖音 · 飙升' },
  { id: 'cantonese', label: '粤语金曲' },
  { id: 'western', label: '欧美流行' },
  { id: 'jpkr', label: '日韩 · ACG' },
  { id: 'rap', label: '说唱 · 电音' },
  { id: 'folk', label: '民谣 · 独立' },
  { id: 'healing', label: '治愈 · 纯音乐' },
];

function getChartListData() {
  return (chartsData && (chartsData.top100 || chartsData.top50)) || [];
}

// Mouse wheels can browse narrow chart rails. Let the outer page scroll
// when the rail reaches its edge, and leave horizontal trackpad input native.
for (const rail of $$('#chartCatPills, #chartPlatformPills, .charts-actions, #chartsSpotlightStrip')) {
  rail.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    const before = rail.scrollLeft;
    rail.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? rail.clientWidth : 1);
    if (rail.scrollLeft !== before) e.preventDefault();
  }, {passive:false});
}

function keepChartTabVisible(wrap) {
  const active = wrap.querySelector('.active');
  if (active && (active.offsetLeft < wrap.scrollLeft || active.offsetLeft + active.offsetWidth > wrap.scrollLeft + wrap.clientWidth)) {
    wrap.scrollLeft = active.offsetLeft - (wrap.clientWidth - active.offsetWidth) / 2;
  }
}

function renderChartCatPills() {
  const wrap = $('#chartCatPills');
  if (!wrap) return;
  const cats = (chartsData && Array.isArray(chartsData.categories) && chartsData.categories.length)
    ? chartsData.categories : DEFAULT_CHART_CATS;
  wrap.innerHTML = '';
  cats.forEach(c => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'c-cat-pill' + (chartCategory === c.id ? ' active' : '');
    btn.setAttribute('aria-pressed', String(chartCategory === c.id));
    btn.textContent = c.label;
    btn.onclick = () => {
      if (chartCategory === c.id) {
        if (chartsRendered && chartPlatformFilter !== 'all') {
          chartPlatformFilter = 'all';
          rememberChartSelection();
          renderChartPlatformPills();
          renderChartsList();
        }
        return;
      }
      loadCharts(false, c.id);
    };
    wrap.appendChild(btn);
  });
  keepChartTabVisible(wrap);
}

function renderChartsView() {
  if (!chartsData) return;
  chartsRendered = true;
  chartsCheckedAt = Date.now();
  const list = getChartListData();
  renderChartCatPills();
  renderChartPlatformPills();
  renderChartsList();
  if (chartCategory === 'all') {
    renderHotSearchChipsFromCharts(list);
    renderHomeTrendingFromCharts(list);
  }
}

async function loadCharts(refresh = false, category = chartCategory, fromNav = false) {
  const requestId = ++chartRequestId;
  chartCategory = category || 'all';
  if (!fromNav && !refresh) {
    chartPlatformFilter = 'all';
    rememberChartSelection();
  }
  chartsRendered = false;
  if (batchCtx?.view === 'charts') exitBatchMode();
  $('#chartsSpotlightStrip').hidden = true;
  $('#chartPlatformPills').hidden = true;
  $('#chartsSub').textContent = '正在同步榜单…';
  $('#chartsHeading').textContent = DEFAULT_CHART_CATS.find(c => c.id === chartCategory)?.label || '热榜';
  syncChartActions(0);
  renderChartCatPills();
  $('#chartsHead').hidden = true;
  $('#chartsResults').innerHTML = `<li class="loading-row"><span class="spin"></span> 正在加载「${esc((DEFAULT_CHART_CATS.find(c => c.id === chartCategory) || {}).label || '全网热榜 Top 100')}」…</li>`;
  $('#chartsRefreshBtn').disabled = true;
  try {
    const response = await fetch(`/api/charts?refresh=${refresh ? 1 : 0}&category=${encodeURIComponent(chartCategory)}&platforms=1`);
    if (!response.ok) throw Error('chart request failed');
    const data = await response.json();
    if (requestId !== chartRequestId) return;
    if (!Array.isArray(data.top100 || data.top50)) throw Error('invalid chart');
    chartsData = data;
    renderChartsView();
    if (refresh) {
      const failed = data.refresh_failed || !getChartListData().length;
      toast(failed ? '刷新失败，请稍后重试' : chartPlatformFilter !== 'all' && !sourceChartRows(chartPlatformFilter).length
        ? '该平台暂时无法更新' : `${$('#chartsHeading').textContent} 已刷新`);
    }
  } catch {
    if (requestId !== chartRequestId) return;
    if (chartsData && (chartsData.category || 'all') === chartCategory && getChartListData().length) {
      chartsData = {...chartsData, refresh_failed:true};
      renderChartsView();
      toast('刷新失败，已保留上次的榜单');
    } else {
      $('#chartsSub').textContent = '暂时无法同步';
      $('#chartsResults').innerHTML = '<li class="loading-row">热榜加载失败，请点击刷新重试</li>';
    }
  } finally {
    if (requestId === chartRequestId) $('#chartsRefreshBtn').disabled = false;
  }
}

const chartPlatforms = {
  netease: '网易云', qq: 'QQ 音乐', kugou: '酷狗', kuwo: '酷我',
  migu: '咪咕', soda: '汽水', apple: 'Apple Music',
};
function chartPlatformOrder(base) {
  const index = Object.keys(chartPlatforms).indexOf(base);
  return index < 0 ? 99 : index;
}

function chartMark(base) {
  const name = chartPlatforms[base];
  return name ? sourceEmblem(name) : '';
}

function chartSourceLabel(id) {
  const stat = chartsData?.platform_stats?.find(s => s.id === id);
  return chartPlatforms[id] || stat?.label || chartPlatforms[id.split('_')[0]] || id;
}

function sourceChartRows(id) {
  const native = chartsData?.platform_lists;
  if (native) return Array.isArray(native[id]) ? native[id] : [];
  // A cache created before independent charts existed can be shown offline.
  // Only keep positions from the exact board, never the composite ranking.
  return getChartListData().flatMap(t => {
    const match = t.platforms?.find(p => (p.id || p.base) === id);
    return match?.rank > 0 ? [{...t, aggregate_rank:t.rank, rank:Number(match.rank)}] : [];
  }).sort((a,b) => a.rank - b.rank);
}

function rememberChartSelection() {
  const cat = DEFAULT_CHART_CATS.find(c => c.id === chartCategory)?.label || '热榜';
  pushTabEntry('charts', {
    kind:'cat', category:chartCategory, platform:chartPlatformFilter,
    label:chartPlatformFilter === 'all' ? cat : `${cat} · ${chartSourceLabel(chartPlatformFilter)}`,
  });
}

function renderChartPlatformPills() {
  const wrap = $('#chartPlatformPills');
  const previousScroll = wrap.scrollLeft;
  wrap.innerHTML = '';
  const pills = [{id:'all', label:'综合', count:getChartListData().length}];
  const ids = new Set((chartsData?.platform_stats || []).map(s => s.id));
  if (chartPlatformFilter !== 'all') ids.add(chartPlatformFilter);
  if (chartCategory !== 'personalized') {
    for (const id of ids) {
      if (chartCategory === 'all' && id.includes('_')) continue;
      const base = id.split('_')[0];
      const count = sourceChartRows(id).length;
      if (count || chartPlatformFilter === id) pills.push({id, base, label:chartSourceLabel(id), count});
    }
  }
  pills.sort((a,b) => (a.base ? chartPlatformOrder(a.base) : -1) - (b.base ? chartPlatformOrder(b.base) : -1));
  wrap.hidden = pills.length <= 1;
  for (const p of pills) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'p-pill' + (chartPlatformFilter === p.id ? ' active' : '');
    btn.dataset.chartSource = p.id;
    btn.setAttribute('aria-pressed', String(chartPlatformFilter === p.id));
    btn.innerHTML = `${chartMark(p.base)}${esc(p.label)} <span class="p-cnt">${p.count}</span>`;
    btn.onclick = event => {
      if (chartPlatformFilter === p.id) return;
      chartPlatformFilter = p.id;
      rememberChartSelection();
      renderChartPlatformPills();
      if (!event.detail) wrap.querySelector('.active')?.focus({preventScroll:true});
      renderChartsList();
    };
    wrap.appendChild(btn);
  }
  wrap.scrollLeft = previousScroll;
  keepChartTabVisible(wrap);
}

function syncChartActions(count) {
  for (const id of ['chartsPlayAllBtn', 'chartsSaveBtn', 'chartsSelectBtn']) $('#'+id).disabled = !count;
  for (const id of ['chartsUnheardBtn', 'chartsConsensusBtn']) $('#'+id).disabled = !chartsRendered;
}

let chartOnlyUnheard = false;
let chartOnlyConsensus = false;
let chorusSamplerOn = false;
let chorusSamplerSkipCurrent = false;
let chorusWindowStartSec = 0;

function syncChartFeatureBtnsUI() {
  if ($('#chartsChorusBtn')) $('#chartsChorusBtn').classList.toggle('active', chorusSamplerOn);
  if ($('#chartsUnheardBtn')) $('#chartsUnheardBtn').classList.toggle('active', chartOnlyUnheard);
  if ($('#chartsConsensusBtn')) $('#chartsConsensusBtn').classList.toggle('active', chartOnlyConsensus);
  if ($('#chorusPreviewBanner')) $('#chorusPreviewBanner').hidden = !chorusSamplerOn;
}

function renderChartsSpotlight(allTracks) {
  const strip = $('#chartsSpotlightStrip');
  if (!strip) return;
  if (!Array.isArray(allTracks) || allTracks.length < 4) {
    strip.hidden = true;
    return;
  }
  // 1. Multi-platform consensus king
  const consensusKing = [...allTracks].sort((a, b) => (b.platform_count || 1) - (a.platform_count || 1) || (a.rank || 99) - (b.rank || 99))[0];
  // 2. Fastest soaring dark horse
  const darkHorse = allTracks.find(t => t !== consensusKing && (t.soaring || (t.platforms || []).some(p => p.soaring)))
    || allTracks.find(t => t !== consensusKing) || allTracks[1];
  // 3. Highest affinity match with user's downloaded/favorited/history artists!
  const myArtists = new Set();
  [...(localTracks || []), ...(historyTracks || []).slice(0, 35)].forEach(t => {
    const p = (t.singers || '').split('/')[0].split(',')[0].trim();
    if (p && p !== '未知艺人' && p !== '本地音乐') myArtists.add(p.toLowerCase());
  });
  (tasteProfile?.preferred_artists || []).forEach(a => myArtists.add(String(a).trim().toLowerCase()));
  const tasteHit = allTracks.find(t => t !== consensusKing && t !== darkHorse && myArtists.has((t.singers || '').split('/')[0].trim().toLowerCase()))
    || allTracks.find(t => t !== consensusKing && t !== darkHorse) || allTracks[2];

  const cards = chartPlatformFilter !== 'all'
    ? allTracks.slice(0,3).map(tr => ({tr, tag:`${chartSourceLabel(chartPlatformFilter)} · 第 ${tr.rank} 名`}))
    : [
    { tag: consensusKing.platform_count > 1 ? `${consensusKing.platform_count} 个平台上榜` : '榜单焦点', tr: consensusKing },
    { tag: darkHorse.soaring || darkHorse.platforms?.some(p => p.soaring) ? '人气飙升' : '热门曲目', tr: darkHorse },
    { tag: myArtists.has((tasteHit.singers || '').split('/')[0].trim().toLowerCase()) ? '熟悉的歌手' : '发现新歌', tr: tasteHit },
  ].filter(c => c.tr);

  strip.hidden = false;
  strip.innerHTML = cards.map((c, idx) => {
    const cov = coverSrcFor(c.tr) || appIconSrc();
    return `
      <button type="button" class="chart-spot-card" data-spot-idx="${idx}" title="点击立即播放《${esc(c.tr.song_name)}》">
        <img class="chart-spot-cov" src="${esc(cov)}" alt="" loading="lazy" onerror="useAppIcon(this)">
        <div class="chart-spot-meta">
          <div class="chart-spot-tag">${esc(c.tag)}</div>
          <div class="chart-spot-title">${esc(stripSiteWm(c.tr.song_name))}</div>
          <div class="chart-spot-artist">${esc(stripSiteWm(c.tr.singers))}</div>
        </div>
      </button>`;
  }).join('');
  strip.querySelectorAll('[data-spot-idx]').forEach(btn => {
    btn.onclick = () => {
      const target = cards[Number(btn.dataset.spotIdx)].tr;
      const fullList = getFilteredChartTracks();
      const hitIdx = fullList.findIndex(x => x.track_id === target.track_id);
      isRoamMode = false;
      if (hitIdx >= 0) startQueueFromList(fullList, hitIdx, `charts:${chartCategory}:${chartPlatformFilter}`);
      else startQueueFromList([target, ...fullList], 0, `charts:${chartCategory}:${chartPlatformFilter}`);
    };
  });
}

function getFilteredChartTracks() {
  if (!chartsRendered) return [];
  let list = chartPlatformFilter === 'all' ? getChartListData() : sourceChartRows(chartPlatformFilter);
  if (chartOnlyConsensus) {
    const minPlats = chartCategory === 'all' ? 3 : 2;
    list = list.filter(t => (t.platform_count || 1) >= minPlats);
  }
  if (chartOnlyUnheard) {
    const heardKeys = new Set([
      ...downloadedTrackKeys,
      ...(historyTracks || []).map(h => trackDlKey(h)).filter(Boolean),
    ]);
    list = list.filter(t => !heardKeys.has(trackDlKey(t)));
  }
  return list;
}

function renderChartsList() {
  if (batchCtx?.view === 'charts') exitBatchMode();
  syncChartFeatureBtnsUI();
  const list = getFilteredChartTracks();
  syncChartActions(list.length);
  const native = chartPlatformFilter !== 'all';
  const category = chartsData.category_label || '综合热榜 Top 100';
  const unfiltered = native ? sourceChartRows(chartPlatformFilter) : getChartListData();
  const missing = native && !unfiltered.length;
  const rawName = chartSourceLabel(chartPlatformFilter);
  $('#chartsHeading').textContent = native ? rawName + (chartCategory === 'all' ? ' · 热歌榜' : '') : category;
  const desc = native ? (!chartsData.platform_lists ? '旧缓存 · 仅含入选综合榜的曲目' : '按平台原榜名次排列')
    : (chartsData.category_desc || '按各平台上榜名次与共识加权排序');
  $('#chartsSub').textContent = [missing ? '该平台暂时没有返回榜单' : desc, `${list.length} 首`,
    chartsData.refresh_failed && '上次缓存', chartsData.updated_str].filter(Boolean).join(' · ');
  $('#chartsConsensusBtn').title = `仅展示同时登上至少 ${chartCategory === 'all' ? 3 : 2} 个平台的曲目`;
  renderChartsSpotlight(list);
  $('#chartsResultsWrap').scrollTop = 0;
  $('#chartsHead').hidden = !list.length;
  // Keep platform positions and the coverage scale stable while filtering.
  const boardColumns = renderChartColumns(unfiltered, native);
  const ul = $('#chartsResults');
  ul.innerHTML = '';
  if (!list.length) {
    ul.innerHTML = missing || !getChartListData().length
      ? '<li class="loading-row">暂时无法获取此榜单，请刷新重试或切换榜单</li>'
      : '<li class="loading-row">当前筛选条件下暂无曲目，可取消「只看未听」或「多榜共识」查看全部</li>';
    return;
  }
  list.forEach((t, idx) => {
    ul.appendChild(createTrackRow(t, {
      mode: 'chart', boardColumns,
      onPlay: () => { isRoamMode = false; startQueueFromList(list, idx, `charts:${chartCategory}:${chartPlatformFilter}`); },
    }));
  });
}

if ($('#chartsUnheardBtn')) {
  $('#chartsUnheardBtn').onclick = () => {
    chartOnlyUnheard = !chartOnlyUnheard;
    renderChartsList();
    toast(chartOnlyUnheard ? '已隐藏听过与已下载曲目，只看新鲜好歌' : '已恢复显示全部上榜曲目');
  };
}
if ($('#chartsConsensusBtn')) {
  $('#chartsConsensusBtn').onclick = () => {
    chartOnlyConsensus = !chartOnlyConsensus;
    renderChartsList();
    toast(chartOnlyConsensus ? '已筛选多平台同时上榜的共识热歌' : '已显示全部榜单曲目');
  };
}
if ($('#chartsChorusBtn')) {
  $('#chartsChorusBtn').onclick = () => {
    chorusSamplerOn = !chorusSamplerOn;
    chorusSamplerSkipCurrent = false;
    syncChartFeatureBtnsUI();
    if (chorusSamplerOn) {
      const list = getFilteredChartTracks();
      if ((!currentTrack() || audio.paused) && list.length) {
        isRoamMode = false;
        startQueueFromList(list, 0, `charts:${chartCategory}:${chartPlatformFilter}`);
      } else if (isFinite(audio.duration) && audio.duration > 70) {
        chorusWindowStartSec = Math.max(38, Math.min(82, Math.round(audio.duration * 0.34)));
        try { audio.currentTime = chorusWindowStartSec; } catch {}
      }
      toast('已开启 25 秒副歌高潮速听：遇到喜欢的点「留听整首」或红心即可');
    } else {
      toast('已退出高潮速听，恢复完整播放');
    }
  };
}
if ($('#chorusKeepFullBtn')) {
  $('#chorusKeepFullBtn').onclick = () => {
    chorusSamplerSkipCurrent = true;
    if ($('#chorusPreviewText') && currentTrack()) {
      $('#chorusPreviewText').textContent = `已留听《${stripSiteWm(currentTrack().song_name)}》完整全曲（下一首继续高潮速听）`;
    }
    toast('本首将完整播放到底');
  };
}
if ($('#chorusStopModeBtn')) {
  $('#chorusStopModeBtn').onclick = () => {
    chorusSamplerOn = false;
    syncChartFeatureBtnsUI();
    toast('已退出高潮速听模式');
  };
}
listenAudio('loadedmetadata', () => {
  if (pendingSwitch || mediaTrack !== currentTrack()) return;
  chorusSamplerSkipCurrent = false;
  if (chorusSamplerOn && isFinite(audio.duration) && audio.duration > 72) {
    chorusWindowStartSec = Math.max(38, Math.min(85, Math.round(audio.duration * 0.34)));
    try { audio.currentTime = chorusWindowStartSec; } catch {}
  } else {
    chorusWindowStartSec = 0;
  }
});
listenAudio('timeupdate', () => {
  if (!chorusSamplerOn || chorusSamplerSkipCurrent || audio.paused || !isFinite(audio.duration)) return;
  const startAt = chorusWindowStartSec || Math.max(38, Math.round(audio.duration * 0.34));
  const elapsed = audio.currentTime - startAt;
  const rem = Math.max(0, Math.ceil(25 - elapsed));
  if ($('#chorusPreviewText') && currentTrack()) {
    $('#chorusPreviewText').textContent = `正在副歌高潮速听《${stripSiteWm(currentTrack().song_name)}》· ${rem}s 后自动试听下一首`;
  }
  if (elapsed >= 25) {
    chorusWindowStartSec = 0;
    playNext(true);
  }
});

$('#chartsPlayAllBtn').onclick = () => {
  const list = getFilteredChartTracks();
  if (list.length) { isRoamMode = false; startQueueFromList(list, 0, `charts:${chartCategory}:${chartPlatformFilter}`); }
};
$('#chartsSaveBtn').onclick = () => {
  const list = getFilteredChartTracks();
  if (list.length) openAddToPlaylistModal(list, `保存榜单 (${list.length} 首)`, `${$('#chartsHeading').textContent} (${chartsData?.date || ''})`);
};
$('#chartsRefreshBtn').onclick = () => loadCharts(true, chartCategory);

/* ------------------------------------------------------------------ */
/* Search, History & 57-Source Picker                                  */
/* ------------------------------------------------------------------ */
function initSearchHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem('soundtrack_search_hist') || '[]');
    if (Array.isArray(raw)) searchHistory = raw.slice(0, 12);
  } catch {}
  renderSearchHistory();
}

function addSearchHistory(kw) {
  kw = kw.trim();
  if (!kw) return;
  searchHistory = [kw, ...searchHistory.filter(x => x !== kw)].slice(0, 12);
  localStorage.setItem('soundtrack_search_hist', JSON.stringify(searchHistory));
  renderSearchHistory();
}

function renderSearchHistory() {
  const blk = $('#searchHistoryBlock');
  const wrap = $('#searchHistoryChips');
  blk.hidden = searchHistory.length === 0;
  wrap.innerHTML = '';
  searchHistory.forEach(kw => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tag-pill'; b.textContent = kw;
    b.onclick = () => submitSearch({query:kw});
    wrap.appendChild(b);
  });
}

$('#clearSearchHistBtn').onclick = () => {
  searchHistory = [];
  localStorage.removeItem('soundtrack_search_hist');
  renderSearchHistory();
};

async function loadHotSearchChips(force = false) {
  try {
    const data = (!force && chartCategory === 'all' && chartsData) || await fetch('/api/charts').then(r => r.json());
    if (!chartRequestId) chartsData = data;
    const list = data.top100 || data.top50 || [];
    renderHotSearchChipsFromCharts(list);
    renderHomeTrendingFromCharts(list);
  } catch { renderHotSearchChipsFromCharts([]); renderHomeTrendingFromCharts([]); }
}

function renderHotSearchChipsFromCharts(top50) {
  const wrap = $('#hotSearchChips');
  if (!wrap) return;
  const words = [];
  const seen = new Set();
  const push = (w) => {
    const clean = (w || '').trim();
    if (!clean || seen.has(clean) || words.length >= 12) return;
    seen.add(clean); words.push(clean);
  };
  top50.slice(0, 12).forEach(t => { push(t.song_name); push((t.singers || '').split('/')[0].trim()); });
  if (!words.length) ['周杰伦', '陈奕迅', '林俊杰', '孙燕姿', '周深', '晴天'].forEach(push);
  wrap.innerHTML = '';
  words.forEach(w => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tag-pill'; b.textContent = w;
    b.onclick = () => submitSearch({query:w});
    wrap.appendChild(b);
  });
}

function quickSearchKeyword(kw) {
  setSearchScope('song');
  const q = String(kw || '').trim();
  if ($('#searchInput')) {
    $('#searchInput').value = q;
    $('#searchClearBtn').hidden = !q;
  }
  switchView('search');
  runSearch();
}

function setSearchScope(scope) {
  searchScope = scope === 'playlist' ? 'playlist' : 'song';
  const playlistsOnly = searchScope === 'playlist';
  $$('#searchScope button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.scope === searchScope)));
  const input = $('#searchInput');
  input.placeholder = playlistsOnly ? '搜索公开歌单、风格或场景' : '搜索歌曲、歌手或歌词';
  input.setAttribute('aria-label', playlistsOnly ? '搜索歌单' : '搜索歌曲');
  $('#allSourcesBtn').hidden = playlistsOnly;
  $('#searchStatus').hidden = playlistsOnly;
  hideSearchSuggest();
}

$$('#searchScope button').forEach(btn => {
  btn.onclick = () => {
    const query = $('#searchInput').value.trim();
    // Switching scopes keeps the previous song list and scroll position intact.
    if (btn.dataset.scope === 'playlist' && query) {
      submitSearch({query, type:'playlist'});
      return;
    }
    if (btn.dataset.scope === 'song' && searchScope === 'playlist' && query) {
      setSearchScope('song');
      submitSearch({query});
      return;
    }
    setSearchScope(btn.dataset.scope);
    $('#searchInput').focus();
  };
});
if (!/Mac|iPhone|iPad/.test(navigator.platform || '')) {
  $('#navSearch .nav-kbd').textContent = 'Ctrl K';
  $('#navSearch').title = '快速搜索 (Ctrl+K)';
  $('#prefsBtn').title = '偏好设置 (Ctrl+,)';
  $('#navBackBtn').title = '返回上一页 (Ctrl+[)';
  $('#navFwdBtn').title = '前进下一页 (Ctrl+])';
  $$('.sc-row kbd').forEach(k=>{ k.textContent=k.textContent.replaceAll('⌘','Ctrl+'); });
}

function submitSearch(item) {
  const q = (item?.query || $('#searchInput').value).trim();
  if (_EXT_PL_RE.test(q)) {
    hideSearchSuggest();
    openPlaylistCreator(q);
    return;
  }
  $('#searchInput').value = q;
  $('#searchClearBtn').hidden = !q;
  hideSearchSuggest();
  if (searchScope === 'playlist' || item?.type === 'playlist') {
    // Populate the target before switching tabs, so a cold start requests only the search results.
    if (q) addSearchHistory(q);
    setSearchScope('song');
    showPlaylistLibrary({query: q});
    switchView('import');
    return;
  }
  runSearch();
}

function hideSearchSuggest() {
  suggestionSequence++;
  clearTimeout(suggestTimer);
  const pop = $('#searchSuggestPop');
  if (pop) pop.hidden = true;
  suggestItems = [];
  suggestActiveIdx = -1;
}

function renderSearchSuggest(items) {
  const pop = $('#searchSuggestPop');
  if (!pop) return;
  suggestItems = items || [];
  suggestActiveIdx = -1;
  if (!suggestItems.length) { pop.hidden = true; return; }
  const badgeMap = { artist: '歌手', song: '歌曲', album: '专辑', playlist: '歌单', keyword: '联想' };
  pop.innerHTML = suggestItems.map((it, idx) => `
    <button type="button" class="sug-item" data-sidx="${idx}">
      <span class="sug-badge">${badgeMap[it.type] || '推荐'}</span>
      <span class="sug-title">${esc(it.title)}</span>
      <span class="sug-sub">${esc(it.subtitle || '')}</span>
    </button>`).join('');
  pop.querySelectorAll('.sug-item').forEach(btn => {
    btn.onpointerdown = e => e.preventDefault();
    btn.onclick = () => {
      const item = suggestItems[Number(btn.dataset.sidx)];
      if (item) submitSearch(item);
    };
  });
  pop.hidden = false;
}

$('#searchInput').addEventListener('input', () => {
  const val = $('#searchInput').value.trim();
  $('#searchClearBtn').hidden = !val;
  hideSearchSuggest();
  if (!val || /^https?:\/\//i.test(val) || _EXT_PL_RE.test(val)) return;
  const playlists = {type: 'playlist', title: val, subtitle: '在歌单馆搜索', query: val};
  if (searchScope === 'playlist') { renderSearchSuggest([playlists]); return; }
  const requestId = suggestionSequence;
  suggestTimer = setTimeout(async () => {
    try {
      const data = await fetch(`/api/search/suggest?q=${encodeURIComponent(val)}`).then(r => r.json());
      if (requestId === suggestionSequence && document.activeElement === $('#searchInput') && searchScope === 'song' && $('#searchInput').value.trim() === val) {
        renderSearchSuggest([...(data.items || []).slice(0, 7), playlists]);
      }
    } catch {}
  }, 210);
});

$('#searchInput').addEventListener('keydown', (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  const pop = $('#searchSuggestPop');
  if (pop && !pop.hidden && suggestItems.length) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      suggestActiveIdx = (suggestActiveIdx + 1) % suggestItems.length;
      pop.querySelectorAll('.sug-item').forEach((n, i) => n.classList.toggle('active', i === suggestActiveIdx));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      suggestActiveIdx = (suggestActiveIdx - 1 + suggestItems.length) % suggestItems.length;
      pop.querySelectorAll('.sug-item').forEach((n, i) => n.classList.toggle('active', i === suggestActiveIdx));
      return;
    }
    if (e.key === 'Enter' && suggestActiveIdx >= 0 && suggestItems[suggestActiveIdx]) {
      e.preventDefault();
      submitSearch(suggestItems[suggestActiveIdx]);
      return;
    }
    if (e.key === 'Escape') { hideSearchSuggest(); return; }
  }
});
$('#searchInput').addEventListener('blur', () => setTimeout(() => {
  if (document.activeElement !== $('#searchInput')) hideSearchSuggest();
}, 140));

$('#searchClearBtn').onclick = () => {
  resetSearchHome(true);
  $('#searchInput')?.focus();
};

function renderQuickChips() {
  const lbl = $('#allSourcesLabel');
  if (!lbl) return;
  const chosenNames = [...selectedSources].map(id => sourceMap.get(id)?.short).filter(Boolean);
  if (chosenNames.length > 0 && chosenNames.length <= 2) {
    lbl.textContent = `音源：${chosenNames.join(' · ')}`;
  } else {
    lbl.textContent = `音源 (${selectedSources.size}/${allSources.length})`;
  }
}

function openSourcesModal() {
  $('#sourcesModal').hidden = false;
  $('#sourcesModalSub').textContent = `已接入 musicdl 全部 ${allSources.length} 个音乐源（含 24 个歌单平台），建议同时勾选 2–5 个以保证响应速度`;
  renderSourceCatTabs();
  renderSourceGrid();
  $('#sourceFilterInput').value = '';
  $('#sourceFilterInput').focus();
}

function renderSourceCatTabs() {
  const wrap = $('#sourceCatTabs');
  wrap.innerHTML = '';
  const tabs = [{ id: 'all', label: `全部 (${allSources.length})` }].concat(
    categories.map(c => ({ id: c.id, label: `${c.label} (${allSources.filter(s => s.cat === c.id).length})` }))
  );
  tabs.forEach(t => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-tab' + (activeSourceCat === t.id ? ' active' : '');
    btn.textContent = t.label;
    btn.onclick = () => { activeSourceCat = t.id; renderSourceCatTabs(); renderSourceGrid(); };
    wrap.appendChild(btn);
  });
}

function renderSourceGrid() {
  const q = ($('#sourceFilterInput').value || '').trim().toLowerCase();
  const grid = $('#sourceGrid');
  grid.innerHTML = '';
  const list = allSources.filter(s => {
    if (activeSourceCat !== 'all' && s.cat !== activeSourceCat) return false;
    if (q && !`${s.label} ${s.short} ${s.id}`.toLowerCase().includes(q)) return false;
    return true;
  });
  list.forEach(s => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'src-card' + (selectedSources.has(s.id) ? ' on' : '');
    card.innerHTML = `
      <span class="dot"></span>
      <span class="src-name" title="${esc(s.label)}">${esc(s.label)}</span>
      ${s.supports_playlist ? '<span class="pl-pill">歌单</span>' : ''}`;
    card.onclick = () => {
      if (selectedSources.has(s.id)) {
        if (selectedSources.size === 1) { toast('至少保留一个音乐源'); return; }
        selectedSources.delete(s.id);
      } else {
        selectedSources.add(s.id);
      }
      saveSelectedSources();
      card.classList.toggle('on', selectedSources.has(s.id));
      $('#sourcesSelectedInfo').textContent = `已选 ${selectedSources.size} / ${allSources.length} 个音源`;
      renderQuickChips();
    };
    grid.appendChild(card);
  });
  $('#sourcesSelectedInfo').textContent = `已选 ${selectedSources.size} / ${allSources.length} 个音源`;
}

$('#allSourcesBtn').onclick = openSourcesModal;
$('#sourcesModalClose').onclick = () => { $('#sourcesModal').hidden = true; };
$('#sourcesModalDone').onclick = () => { $('#sourcesModal').hidden = true; };
$('#sourcesModal').addEventListener('click', (e) => { if (e.target.id === 'sourcesModal') $('#sourcesModal').hidden = true; });
$('#sourceFilterInput').addEventListener('input', renderSourceGrid);
$$('[data-preset]').forEach(btn => {
  btn.onclick = () => {
    const list = (SOURCE_PRESETS[btn.dataset.preset] || []).filter(id => sourceMap.has(id));
    if (!list.length) return;
    selectedSources = new Set(list);
    saveSelectedSources();
    renderSourceGrid();
    renderQuickChips();
    toast(`已切换音源预设：${btn.textContent}`);
  };
});

$('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); submitSearch(); });

// Smart External Playlist Link Detection inside Search Box + Unified Inspiration Hub Tabs
const _EXT_PL_RE = /https?:\/\/[^\s]*(music\.163\.com|163cn\.tv|y\.qq\.com|qishui\.douyin\.com|music\.douyin\.com|kugou\.com|kuwo\.cn|music\.migu\.cn|music\.apple\.com|spotify\.com|deezer\.com)/i;
if ($('#searchInput')) {
  $('#searchInput').addEventListener('input', () => {
    const val = $('#searchInput').value.trim();
    if ($('#searchLinkDetectBar')) {
      $('#searchLinkDetectBar').hidden = !_EXT_PL_RE.test(val);
    }
  });
}
if ($('#searchLinkImportNowBtn')) {
  $('#searchLinkImportNowBtn').onclick = () => {
    const raw = $('#searchInput').value.trim();
    if (!raw) return;
    if ($('#searchLinkDetectBar')) $('#searchLinkDetectBar').hidden = true;
    if ($('#itabLink')) $('#itabLink').click();
    switchView('import');
    if ($('#importUrlInput')) $('#importUrlInput').value = raw;
    if ($('#importForm')) $('#importForm').requestSubmit();
  };
}
const COVER_GRADS = [
  'linear-gradient(135deg,#5E5CE6 0%,#8E8CF8 100%)',
  'linear-gradient(135deg,#3B82F6 0%,#6366F1 100%)',
  'linear-gradient(135deg,#6D28D9 0%,#A78BFA 100%)',
  'linear-gradient(135deg,#0EA5E9 0%,#6366F1 100%)',
  'linear-gradient(135deg,#475569 0%,#64748B 100%)',
  'linear-gradient(135deg,#4F46E5 0%,#9333EA 100%)',
];
function coverGradFor(seed) {
  let h = 0;
  const s = String(seed || 'Attune');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return COVER_GRADS[h % COVER_GRADS.length];
}
function cleanAlbum(raw) {
  const s = String(raw || '').trim();
  if (!s || ['null', 'none', 'nil', 'n/a', 'undefined', '-', '—', '未知专辑'].includes(s.toLowerCase())) return '单曲';
  return s;
}
function parseDurSecs(raw) {
  if (typeof raw === 'number' && isFinite(raw) && raw > 0) return Math.round(raw);
  const s = String(raw || '').trim();
  if (!s || s.toLowerCase() === 'null' || s === '—' || s === '-') return 0;
  const parts = s.split(':').map(x => Number(x));
  if (parts.some(x => Number.isNaN(x))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts.length === 1 ? parts[0] : 0;
}
function cleanDur(raw, secHint = 0) {
  const sec = secHint > 0 ? Math.round(secHint) : parseDurSecs(raw);
  if (sec > 0) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const r = sec % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    return `${m}:${String(r).padStart(2, '0')}`;
  }
  const s = String(raw || '').trim();
  if (!s || s === '0:00' || s === '00:00' || s === '00:00:00' || s.toLowerCase() === 'null') return '—';
  return s.replace(/^00:0?/, '');
}
function normalizeTrackMeta(t) {
  if (!t || typeof t !== 'object') return t;
  t.album = cleanAlbum(t.album);
  const sec = t.duration_sec > 0 ? t.duration_sec : parseDurSecs(t.duration);
  t.duration_sec = sec;
  t.duration = cleanDur(t.duration, sec);
  const titleL = String(t.song_name || '').toLowerCase();
  t.is_preview = Boolean(t.is_preview || (sec > 0 && sec < 62) || /(彩铃|铃声|片段|高潮版|30秒|试听版)/.test(titleL));
  return t;
}
function mergeKeyFor(t) {
  const norm = (x) => String(x || '').toLowerCase()
    .replace(/[\(\[（【].*?[\)\]）】]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '');
  const title = norm(t.song_name);
  const artist = norm(String(t.singers || '').split(/[\/,&、]/)[0]);
  return `${title}::${artist}`;
}

// Keep all sources selectable, but prefer full versions in the primary catalogues.
function compareSearchSources(a, b) {
  const rank = { NeteaseMusicClient: 0, QQMusicClient: 1, SodaMusicClient: 2, KugouMusicClient: 3 };
  return Number(Boolean(a.is_preview)) - Number(Boolean(b.is_preview))
    || (rank[a.source_id] ?? 4) - (rank[b.source_id] ?? 4)
    || Number(Boolean(b.lossless)) - Number(Boolean(a.lossless))
    || Number(Boolean(b.cover_url)) - Number(Boolean(a.cover_url));
}

function renderSearchTopMatch() {
  const box = $('#searchTopMatch');
  if (!box) return;
  const visible = getFilteredSearchResults();
  if (!visible.length) { box.hidden = true; return; }
  const top = visible[0];
  const primaryArtist = (top.singers || '').split('/')[0].split(',')[0].trim();
  const csrc = coverSrcFor(top);
  const srcList = (top._merged_sources || [top]).map(x => x.source_label || x.source).filter(Boolean);
  const srcSummary = srcList.length > 1 ? `${srcList[0]} 等 ${srcList.length} 源` : (srcList[0] || '');
  box.innerHTML = `
    <div class="tm-cover" style="${csrc ? '' : `background:${coverGradFor(top.song_name)};color:#fff`}">${csrc ? `<img src="${csrc}">` : SVG.note}</div>
    <div class="tm-info">
      <div class="tm-eyebrow">最佳匹配${verifiedLossless(top) ? ' · 无损音质' : ''}</div>
      <div class="tm-title">${esc(top.song_name)}</div>
      <div class="tm-sub">${esc(top.singers)}${top.album && top.album !== '单曲' ? ' · ' + esc(top.album) : ''}${srcSummary ? ' · ' + esc(srcSummary) : ''}</div>
    </div>
    <div class="tm-actions">
      <button type="button" class="btn-accent" id="tmPlayBtn">${SVG.play}<span>立即播放</span></button>
      ${primaryArtist && primaryArtist !== '未知艺人' ? `<button type="button" class="btn-subtle" id="tmArtistBtn">看歌手全部</button>` : ''}
    </div>`;
  box.hidden = false;
  box.querySelector('#tmPlayBtn').onclick = () => {
    const idx = visible.indexOf(top);
    isRoamMode = false;
    startQueueFromList(visible, Math.max(0, idx), `search:${activeSearchId}`);
  };
  const aBtn = box.querySelector('#tmArtistBtn');
  if (aBtn) aBtn.onclick = () => quickSearchKeyword(primaryArtist);
}

let activeSearchTerm = '';
function searchMatchQuality(track) {
  const clean = value => String(value || '').toLowerCase().replace(/\s+/g, '');
  const song = clean(track.song_name);
  const artist = clean(track.singers);
  if ([song, artist, song + artist, artist + song].includes(activeSearchTerm)) return 0;
  if (song.includes(activeSearchTerm) || artist.includes(activeSearchTerm)) return 1;
  return 2;
}

function getFilteredSearchResults() {
  let list = searchResults;
  if (!showPreviewTracks) list = list.filter(t => !t.is_preview);
  if (searchFilterMode === 'lossless') {
    list = list.flatMap(t => {
      if (t.lossless) return [t];
      const variant = t._merged_sources?.find(m => m.lossless && (showPreviewTracks || !m.is_preview));
      return variant ? [{ ...variant, _merged_sources: t._merged_sources }] : [];
    });
  }
  return [...list].sort((a, b) =>
    (a._resultPage || 0) - (b._resultPage || 0) ||
    searchMatchQuality(a) - searchMatchQuality(b) || compareSearchSources(a, b)
  );
}

function updateSearchToolbarSummary() {
  const previewCount = searchResults.filter(t => t.is_preview).length;
  const pvBtn = $('#togglePreviewFilterBtn');
  if (pvBtn) {
    if (previewCount > 0) {
      pvBtn.hidden = false;
      pvBtn.textContent = showPreviewTracks ? `隐藏 ${previewCount} 个彩铃片段` : `已折叠 ${previewCount} 个彩铃片段`;
    } else {
      pvBtn.hidden = true;
    }
  }
  const visible = getFilteredSearchResults();
  const parts = [];
  if (searchFilterMode === 'lossless') parts.push(`无损 ${visible.length} 首`);
  else parts.push(`共 ${visible.length} 首`);
  if (mergedDuplicateCount > 0) parts.push(`已合并 ${mergedDuplicateCount} 条重复`);
  $('#searchToolbarMeta').textContent = parts.join(' · ');
}

function rerenderSearchResults() {
  const list = getFilteredSearchResults();
  const ul = $('#results');
  ul.innerHTML = '';
  searchKbdIndex = -1;
  list.forEach((t, idx) => {
    ul.appendChild(createTrackRow(t, {
      onPlay: () => { isRoamMode = false; startQueueFromList(list, idx, `search:${activeSearchId}`); },
    }));
  });
  renderSearchTopMatch();
  updateSearchToolbarSummary();
}

$$('#searchFilterTabs .seg-tab').forEach(btn => {
  btn.onclick = () => {
    searchFilterMode = btn.dataset.sfilter;
    $$('#searchFilterTabs .seg-tab').forEach(b => b.classList.toggle('active', b === btn));
    rerenderSearchResults();
  };
});
$('#togglePreviewFilterBtn').onclick = () => {
  showPreviewTracks = !showPreviewTracks;
  rerenderSearchResults();
};

let songPager = null;
function stopSongPager() {
  songPager?.controller?.abort();
  songPager = null;
  $('#searchMoreBtn').hidden = true;
}

function offerSongPages(query, sources, index) {
  const btn = $('#searchMoreBtn');
  const supported = sources.filter(src => /^(Netease|QQ|Kugou|Kuwo|Migu)MusicClient$/.test(src));
  if (!supported.length) return;
  songPager = {query, sources:supported.join(','), index, page:0};
  btn.disabled = btn.hidden = false;
  btn.textContent = '加载更多歌曲';
  delete btn.dataset.retry;
}

$('#searchMoreBtn').onclick = async () => {
  const pager = songPager;
  const btn = $('#searchMoreBtn');
  if (!pager || btn.disabled) return;
  const controller = pager.controller = new AbortController();
  btn.disabled = true;
  btn.textContent = '正在加载…';
  delete btn.dataset.retry;
  try {
    // The first catalogue page also contains matches from the initial stream.
    // Skip an overlapping batch without requiring an extra scroll.
    let added = 0;
    for (let attempt = 0; attempt < 2 && !added; attempt++) {
      const page = pager.page + 1;
      const params = new URLSearchParams({q:pager.query, sources:pager.sources, page});
      const response = await fetch('/api/search/page?' + params, {signal:controller.signal});
      if (!response.ok) throw Error('音源暂不可用');
      const batch = await response.json();
      if (pager !== songPager) return;
      pager.page = page;
      for (const raw of batch.tracks || []) {
        const track = normalizeTrackMeta(raw);
        const key = mergeKeyFor(track);
        if (key.startsWith('::')) continue;
        const existing = pager.index.get(key);
        if (existing) {
          const variants = existing._merged_sources;
          if (!variants.some(v=>v.track_id === track.track_id)) {
            variants.push(track);
            variants.sort(compareSearchSources);
            mergedDuplicateCount++;
          }
          continue;
        }
        track._resultPage = page;
        track._merged_sources = [{...track}];
        pager.index.set(key, track);
        searchResults.push(track);
        added++;
      }
      btn.hidden = !batch.has_more;
      if (btn.hidden) break;
    }
    if (added) rerenderSearchResults();
    else updateSearchToolbarSummary();
    btn.textContent = '加载更多歌曲';
    if (!added && btn.hidden) toast('已显示全部匹配歌曲');
  } catch (err) {
    if (pager !== songPager || controller.signal.aborted) return;
    btn.textContent = '重试加载更多';
    btn.dataset.retry = 'true';
  } finally {
    if (pager === songPager) btn.disabled = false;
  }
};
// One finite spring per gesture. Trackpad momentum may continue for seconds,
// but must never keep the list translated or fight a real scroll.
function bindScrollEdges() {
  const motion = matchMedia('(min-width:721px) and (prefers-reduced-motion:no-preference)');
  const areas = '.results-wrap,.listen-page,.plaza-grid-wrap,.lc-scroll,.ag-scroll,#chartRows,.comments-scroll,.modal-body';
  let target, frame, timer, direction, lastEvent = 0;
  function reset() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    target?.style.removeProperty('transform');
    target = null;
  }
  function clearGesture() { reset(); lastEvent = direction = 0; }
  function spring(box, delta, now) {
    const sign = Math.sign(delta);
    const continuing = direction === sign && now-lastEvent < 115;
    lastEvent = now;
    if (continuing && (!target || target === box)) return;
    reset();
    target = box;
    direction = sign;
    const peak = -sign * Math.min(12, 4 + Math.sqrt(Math.abs(delta)) * .65);
    function paint(time) {
      const t = Math.max(0, (time - now) / 60);
      if (t > 6.8 || !motion.matches || !box.isConnected) return reset();
      const y = peak * t * Math.exp(1-t);
      box.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
      frame = requestAnimationFrame(paint);
    }
    frame = requestAnimationFrame(paint);
    timer = setTimeout(reset,470);
  }
  document.addEventListener('wheel', e => {
    if (!motion.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey ||
        Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
        e.target.closest('.era-dial,#homeEraList,select,textarea,input,[role="listbox"],.suggest-pop,.moment-choices')) return;
    let box = e.target.closest(areas);
    if (!box && e.target.closest('#viewSearch.active')) box = $('#searchResultsWrap');
    if (!box || !box.clientHeight || box.closest('[hidden]')) return;
    // A nested list may pass its wheel motion to the containing page.
    for (let node = box; node; node = node.parentElement?.closest(areas)) {
      const available = node.scrollHeight - node.clientHeight;
      if (available > 1 && (e.deltaY < 0 ? node.scrollTop > .5 : node.scrollTop < available-.5)) {
        clearGesture();
        return;
      }
      box = node;
    }
    const delta = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? box.clientHeight : 1);
    if (Math.abs(delta) >= 1) spring(box,delta,performance.now());
  },{passive:true});
  document.addEventListener('pointerdown', clearGesture, {passive:true,capture:true});
  document.addEventListener('visibilitychange', clearGesture);
  window.addEventListener('blur', clearGesture);
  window.addEventListener('resize', clearGesture);
}
bindScrollEdges();

AttuneSearchFlow.bindMore($('#searchResultsWrap'), $('#searchMoreBtn'));

function runSearch(fromNav = false) {
  const q = $('#searchInput').value.trim();
  if (!q) { resetSearchHome(false); return; }
  if (!fromNav) {
    pushTabEntry('search', { kind: 'query', query: q, label: `搜索「${q}」` });
  }
  hideSearchSuggest();
  stopSongPager();
  $('#searchResultsWrap').scrollTop = 0;
  activeSearchTerm = q.toLowerCase().replace(/\s+/g, '');
  addSearchHistory(q);
  if (searchES) { searchES.close(); searchES = null; }

  activeSearchId += 1;
  const mySearchId = activeSearchId;
  searchResults = [];
  mergedDuplicateCount = 0;
  showPreviewTracks = false;
  searchKbdIndex = -1;
  searchFilterMode = 'all';
  $$('#searchFilterTabs .seg-tab').forEach(b => b.classList.toggle('active', b.dataset.sfilter === 'all'));

  $('#results').innerHTML = '';
  $('#searchTopMatch').hidden = true;
  $('#placeholder').hidden = true;
  $('#resultsHead').hidden = false;
  $('#searchToolbar').hidden = true;

  const srcs = [...selectedSources];
  const limit = $('#searchLimit')?.value || '12';
  const mergeMap = new Map();
  let rawCount = 0;
  let finished = false;
  let renderScheduled = false;
  const scheduleRender = () => {
    if (renderScheduled) return;
    renderScheduled = true;
    requestAnimationFrame(() => {
      renderScheduled = false;
      if (mySearchId === activeSearchId) rerenderSearchResults();
    });
  };

  setStatus('#searchStatus', true, `正在检索 ${srcs.length} 个音源…`);

  const url = `/api/search?q=${encodeURIComponent(q)}&sources=${encodeURIComponent(srcs.join(','))}&limit=${limit}`;
  const es = new EventSource(url);
  searchES = es;

  es.addEventListener('result', (ev) => {
    if (mySearchId !== activeSearchId) return;
    const t = normalizeTrackMeta(JSON.parse(ev.data));
    rawCount++;
    const key = mergeKeyFor(t);
    const existing = key && !key.startsWith('::') ? mergeMap.get(key) : null;
    if (existing) {
      mergedDuplicateCount++;
      const variants = existing._merged_sources;
      const idx = variants.findIndex(v => v.source_id === t.source_id && v.ext === t.ext);
      if (idx < 0) variants.push(t);
      else if (compareSearchSources(t, variants[idx]) < 0) variants[idx] = t;
      variants.sort(compareSearchSources);
      // Replace the entire metadata record. A token must never retain a different provider's ID.
      const preferred = { ...variants[0], _merged_sources: variants };
      searchResults[searchResults.indexOf(existing)] = preferred;
      mergeMap.set(key, preferred);
    } else {
      t._merged_sources = [{ ...t }];
      if (key && !key.startsWith('::')) mergeMap.set(key, t);
      searchResults.push(t);
    }

    $('#searchToolbar').hidden = false;
    scheduleRender();

    if (queueContextId === `search:${mySearchId}` && !t.is_preview && !playQueue.some(item =>
      (item.track_id && item.track_id === t.track_id) || (item.token && item.token === t.token) ||
      (!key.startsWith('::') && mergeKeyFor(item) === key))) {
      appendQueuedTracks([t]);
    }
  });

  es.addEventListener('done', () => {
    if (mySearchId !== activeSearchId) return;
    finished = true;
    es.close(); searchES = null;
    setStatus('#searchStatus', false, '');
    if (rawCount === 0) {
      $('#resultsHead').hidden = true;
      $('#searchToolbar').hidden = true;
      $('#placeholder').hidden = false;
      if ($('#searchEmptyNotice')) $('#searchEmptyNotice').hidden = false;
    } else {
      if ($('#searchEmptyNotice')) $('#searchEmptyNotice').hidden = true;
      // If all results happened to be short previews, auto-expand so user never sees an empty list
      if (!searchResults.some(t => !t.is_preview)) showPreviewTracks = true;
      offerSongPages(q, srcs, mergeMap);
      rerenderSearchResults();
    }
  });

  es.onerror = () => {
    if (finished || mySearchId !== activeSearchId) return;
    es.close(); searchES = null;
    setStatus('#searchStatus', false, '');
    if (rawCount === 0) {
      $('#resultsHead').hidden = true;
      $('#placeholder').hidden = false;
      toast('搜索连接中断，请重试');
    } else {
      offerSongPages(q, srcs, mergeMap);
      rerenderSearchResults();
    }
  };
}

$('#searchPlayAllBtn').onclick = () => {
  const list = getFilteredSearchResults();
  if (list.length) { isRoamMode = false; startQueueFromList(list, 0, `search:${activeSearchId}`); }
};
$('#searchSaveAllBtn').onclick = () => {
  const list = getFilteredSearchResults();
  const kw = $('#searchInput').value.trim();
  if (list.length) openAddToPlaylistModal(list, `保存 ${list.length} 首搜索结果`, kw ? `搜索：${kw}` : '');
};

function setStatus(selector, busy, text) {
  const el = $(selector);
  el.innerHTML = (busy ? '<span class="spin"></span>' : '') + esc(text || '');
}

/* ------------------------------------------------------------------ */
/* Playlist Plaza & Fast External Playlist Import                      */
/* ------------------------------------------------------------------ */
function populateImportSources() {
  const sel = $('#importSourceSelect');
  sel.innerHTML = '<option value="auto">自动识别</option>';
  allSources.filter(s => s.supports_playlist).forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.id; opt.textContent = s.label;
    sel.appendChild(opt);
  });
}

let plazaPage = 0;
let plazaRequest = 0;
const plazaShownIds = new Set();

function setImportSubTab(tab, fromNav = false) {
  importTab = tab;
  $$('.seg-tab[data-itab]').forEach(b => {
    b.classList.toggle('active', b.dataset.itab === tab);
    b.setAttribute('aria-pressed', String(b.dataset.itab === tab));
  });
  const library = tab === 'plaza';
  $('#importLinkBox').hidden = library;
  $('#importPlazaBox').hidden = !library;
  $('#plazaGridWrap').hidden = !library;
  $('#importResultsWrap').hidden = library;
  $('#importToolbar').hidden = library || !importResults.length;
  if (library) {
    if (importAbortCtrl) {
      importAbortCtrl.abort();
      importAbortCtrl = null;
      activeImportId++;
    }
    $('#importBackPlazaBtn').hidden = true;
    setStatus('#importStatus', false, '');
    if (!plazaLoaded) browsePlazaPlaylists();
    if (!fromNav) rememberPlaza();
  } else if (!fromNav) {
    pushTabEntry('import', { kind: 'plaza', subTab: 'link', label: '歌单链接导入' });
  }
}

function rememberPlaza() {
  pushTabEntry('import', {
    kind: plazaKeyword ? 'plaza_search' : 'plaza', subTab: 'plaza', query: plazaKeyword,
    platform: plazaPlatform, category: plazaCategory, featured: plazaFeatured,
    label: plazaKeyword ? `歌单搜索 · ${plazaKeyword}` : '歌单馆',
  });
}

function showPlaylistLibrary({query = '', platform = 'all', category = '全部', featured = false} = {}) {
  plazaKeyword = query.trim();
  plazaPlatform = platform;
  plazaCategory = category;
  plazaFeatured = featured;
  $('#plazaSearchInput').value = plazaKeyword;
  plazaLoaded = false;
  setImportSubTab('plaza');
}

function syncPlazaSearchUI() {
  $('#plazaSearchClearBtn').hidden = !($('#plazaSearchInput').value.trim() || plazaKeyword);
  $('#plazaClearSearchBtn').hidden = !plazaKeyword;
  const mark = (btn, selected) => {
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-pressed', String(selected));
  };
  $$('#plazaPlatformTabs [data-pplat]').forEach(btn => mark(btn, btn.dataset.pplat === plazaPlatform));
  $$('#plazaTags [data-pq]').forEach(btn => mark(btn, btn.dataset.pq === plazaCategory));
  mark($('#plazaFeaturedBtn'), plazaFeatured);
  const extra = $('#plazaMoreCategories');
  extra.value = [...extra.options].some(o => o.value === plazaCategory) ? plazaCategory : '';
  extra.classList.toggle('active', Boolean(extra.value));
}

function applyPlazaFilters() {
  rememberPlaza();
  browsePlazaPlaylists();
}

function clearPlazaSearch() {
  $('#plazaSearchInput').value = '';
  if (!plazaKeyword) { syncPlazaSearchUI(); return; }
  plazaKeyword = '';
  applyPlazaFilters();
}

$('#itabLink').onclick = () => setImportSubTab('link');
$('#itabPlaza').onclick = () => setImportSubTab('plaza');
$('#searchSongsFromPlaza').onclick = () => {
  const query = $('#plazaSearchInput').value.trim();
  switchView('search');
  setSearchScope('song');
  $('#searchInput').value = query;
  $('#searchClearBtn').hidden = !query;
  if (!query) {
    resetSearchHome(true);
    $('#searchInput').focus();
  } else if (query !== songPager?.query || !searchResults.length) runSearch();
};
$('#searchPlaylistsInPlaza').onclick = () => {
  if ($('#plazaSearchInput').value.trim()) $('#plazaSearchForm').requestSubmit();
  else $('#plazaSearchInput').focus();
};
$('#plazaSearchInput').addEventListener('input', syncPlazaSearchUI);
$('#plazaSearchInput').addEventListener('keydown', e => {
  if (e.key === 'Escape' && !e.isComposing && (e.currentTarget.value || plazaKeyword)) {
    e.preventDefault();
    e.stopPropagation();
    clearPlazaSearch();
  }
});
$('#plazaSearchClearBtn').onclick = clearPlazaSearch;
$('#plazaClearSearchBtn').onclick = clearPlazaSearch;
$('#plazaRefreshBtn').onclick = () => browsePlazaPlaylists(false, true);
$('#plazaSearchForm').addEventListener('submit', e => {
  e.preventDefault();
  const value = $('#plazaSearchInput').value.trim();
  if (_EXT_PL_RE.test(value)) { openPlaylistCreator(value); return; }
  plazaKeyword = value;
  applyPlazaFilters();
});
$$('#plazaPlatformTabs [data-pplat]').forEach(btn => {
  btn.onclick = () => { plazaPlatform = btn.dataset.pplat; applyPlazaFilters(); };
});
$$('#plazaTags [data-pq]').forEach(btn => {
  btn.onclick = () => { plazaCategory = btn.dataset.pq; applyPlazaFilters(); };
});
$('#plazaMoreCategories').onchange = e => {
  plazaCategory = e.currentTarget.value || '全部';
  applyPlazaFilters();
};
$('#plazaFeaturedBtn').onclick = () => { plazaFeatured = !plazaFeatured; applyPlazaFilters(); };

function renderPlazaCards(list, grid, append = false) {
  if (!append) {
    grid.innerHTML = '';
    plazaShownIds.clear();
  }
  let added = 0;
  list.forEach(pl => {
    const uid = pl.url || pl.id || pl.name;
    if (uid && plazaShownIds.has(uid)) return;
    if (uid) plazaShownIds.add(uid);
    added++;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'plaza-card';
    const csrc = coverSrcFor({cover_url: pl.cover_url});
    const playStr = pl.play_count >= 10000 ? `${(pl.play_count / 10000).toFixed(1)}万` : (pl.play_count ? String(pl.play_count) : '');
    const countStr = pl.track_count ? `${pl.track_count}首` : '';
    const badgeTxt = [countStr, playStr].filter(Boolean).join(' · ');
    const platCls = `plat-${esc(pl.platform || 'other')}`;
    card.innerHTML = `
      <div class="plaza-cover">
        <span class="plaza-cover-fallback" aria-hidden="true">${SVG.disc}</span>
        ${csrc ? `<img src="${esc(csrc)}" alt="" loading="lazy" onerror="this.hidden=true">` : ''}
        <span class="plaza-plat-badge ${platCls}">${esc(pl.source_label || '歌单')}</span>
        ${badgeTxt ? `<span class="plaza-count">${esc(badgeTxt)}</span>` : ''}
        <span class="plaza-play-ov">${SVG.playLg}</span>
      </div>
      <div class="plaza-info">
        <div class="plaza-title">${esc(pl.name)}</div>
        <div class="plaza-creator">${esc(pl.creator || pl.source_label || '公开歌单')}</div>
      </div>`;
    card.onclick = () => {
      $('#importUrlInput').value = pl.url;
      if ($('#importSourceSelect')) $('#importSourceSelect').value = pl.source || 'auto';
      $('#plazaGridWrap').hidden = true;
      $('#importResultsWrap').hidden = false;
      $('#importBackPlazaBtn').hidden = false;
      pushTabEntry('import', { kind: 'url', subTab: 'plaza', url: pl.url, source: pl.source || 'auto', title: pl.name, label: `歌单 · ${pl.name}` });
      runImportPlaylist(pl.url, pl.source || 'auto', true);
    };
    grid.appendChild(card);
  });
  return added;
}

async function browsePlazaPlaylists(append = false, refresh = false) {
  if (append && ($('#plazaLoadMoreBtn').disabled || $('#plazaLoadMoreWrap').hidden)) return;
  delete $('#plazaLoadMoreBtn').dataset.retry;
  const requestId = ++plazaRequest;
  const page = append ? plazaPage + 1 : 1;
  plazaLoaded = true;
  syncPlazaSearchUI();
  const grid = $('#plazaGrid');
  const wrap = $('#plazaLoadMoreWrap');
  const more = $('#plazaLoadMoreBtn');
  const hint = $('#plazaPublicHint');
  const title = $('#plazaPublicTitle');
  const platform = $('#plazaPlatformTabs .active')?.textContent;
  const context = [
    plazaPlatform !== 'all' ? platform : '', plazaCategory === '全部' ? '' : plazaCategory,
    plazaFeatured ? '精选' : '',
  ].filter(Boolean);
  const scope = context.length ? context.join(' · ') : '公开歌单';
  if (append) {
    more.disabled = true;
    more.textContent = '正在加载…';
  } else {
    if (importAbortCtrl) { importAbortCtrl.abort(); importAbortCtrl = null; activeImportId++; }
    setStatus('#importStatus', false, '');
    $('#plazaGridWrap').hidden = false;
    $('#plazaGridWrap').scrollTop = 0;
    $('#importResultsWrap').hidden = true;
    $('#importToolbar').hidden = true;
    title.textContent = plazaKeyword ? `“${plazaKeyword}” 的歌单` : scope;
    title.title = title.textContent;
    hint.textContent = '';
    grid.innerHTML = '<div class="loading-row"><span class="spin"></span> 正在加载公开歌单…</div>';
    wrap.hidden = true;
  }
  try {
    const params = new URLSearchParams({
      platform: plazaPlatform, category: plazaCategory, q: plazaKeyword,
      featured: plazaFeatured ? '1' : '0', refresh: refresh ? '1' : '0',
      limit: '36', page: String(page),
    });
    const response = await fetch(`/api/plaza/browse?${params}`);
    if (requestId !== plazaRequest) return;
    const data = await response.json();
    if (requestId !== plazaRequest) return;
    if (!response.ok || data.ok === false) throw new Error('加载失败');
    const added = renderPlazaCards(data.playlists || [], grid, append);
    plazaPage = page;
    if (!append && !added) {
      grid.innerHTML = '<div class="loading-row">没有找到匹配的歌单，试试其他分类或关键词</div>';
    }
    hint.textContent = `${plazaKeyword && context.length ? scope + ' · ' : ''}${plazaShownIds.size} 张`;
    more.disabled = false;
    more.textContent = '加载更多歌单';
    wrap.hidden = !(data.has_more && added);
  } catch {
    if (requestId !== plazaRequest) return;
    if (!append) {
      plazaLoaded = false;
      grid.innerHTML = '<div class="loading-row">歌单加载失败，请点击刷新重试</div>';
    } else {
      more.disabled = false;
      more.dataset.retry = 'true';
      more.textContent = '重试加载更多';
    }
  }
}

$('#plazaLoadMoreBtn').onclick = () => browsePlazaPlaylists(true);
AttuneSearchFlow.bindMore($('#plazaGridWrap'), $('#plazaLoadMoreBtn'));

$('#importBackPlazaBtn').onclick = () => { $('#importBackPlazaBtn').hidden = true; setImportSubTab('plaza'); };
$('#importForm').addEventListener('submit', (e) => {
  e.preventDefault();
  $('#importBackPlazaBtn').hidden = true;
  runImportPlaylist($('#importUrlInput').value.trim(), $('#importSourceSelect').value || 'auto');
});
$('#importCancelBtn').onclick = () => {
  if (importAbortCtrl) { importAbortCtrl.abort(); importAbortCtrl = null; }
  $('#importBtn').disabled = false;
  $('#importCancelBtn').hidden = true;
  setStatus('#importStatus', false, '已取消解析');
};

function runImportPlaylist(rawInput, src = 'auto', fromNav = false) {
  if (!rawInput) { toast('请先粘贴歌单链接或分享文案'); return; }
  if (!fromNav) {
    pushTabEntry('import', { kind: 'url', subTab: importTab, url: rawInput, source: src, title: '外部歌单', label: '外部歌单导入' });
  }
  if (importAbortCtrl) { importAbortCtrl.abort(); importAbortCtrl = null; }

  activeImportId += 1;
  const myImportId = activeImportId;
  importResults = [];
  importPlaylistMeta = null;

  $('#plazaGridWrap').hidden = true;
  $('#importResultsWrap').hidden = false;
  $('#importResults').innerHTML = '';
  $('#importPlaceholder').hidden = true;
  $('#importHead').hidden = false;
  $('#importToolbar').hidden = true;
  $('#importBtn').disabled = true;
  $('#importCancelBtn').hidden = false;
  setStatus('#importStatus', true, '正在极速读取歌单曲目…');

  const ctrl = new AbortController();
  importAbortCtrl = ctrl;
  const url = `/api/playlist/parse?url=${encodeURIComponent(rawInput)}&source=${encodeURIComponent(src)}`;

  fetch(url, { headers: { Accept: 'text/event-stream' }, signal: ctrl.signal }).then(async resp => {
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({ error: '解析失败' }));
      throw new Error(err.error || '解析失败');
    }
    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    let count = 0;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (myImportId !== activeImportId) break;
      buf += decoder.decode(value, { stream: true });
      const chunks = buf.split('\n\n');
      buf = chunks.pop();
      for (const block of chunks) {
        let ev = 'message', dataStr = '';
        for (const line of block.split('\n')) {
          if (line.startsWith('event:')) ev = line.slice(6).trim();
          else if (line.startsWith('data:')) dataStr += line.slice(5).trim();
        }
        if (!dataStr) continue;
        const data = JSON.parse(dataStr);
        if (ev === 'start') {
          setStatus('#importStatus', true, `正在连接 ${data.label || '目标平台'}…`);
        } else if (ev === 'playlist_meta') {
          importPlaylistMeta = data;
          $('#importPlName').textContent = data.name;
          $('#importToolbar').hidden = false;
        } else if (ev === 'progress') {
          setStatus('#importStatus', true, `正在从 ${data.label} 逐首解析（已用时 ${data.elapsed}s）…`);
        } else if (ev === 'result') {
          importResults.push(data);
          const idx = importResults.length - 1;
          $('#importResults').appendChild(createTrackRow(data, {
            onPlay: () => { isRoamMode = false; startQueueFromList(importResults, idx, `import:${myImportId}`); },
          }));
          count++;
          $('#importToolbar').hidden = false;
          $('#importToolbarMeta').textContent = `${count} 首`;
          if (queueContextId === `import:${myImportId}`) {
            queueOrigin?.importSnapshot?.tracks.push({ ...data });
            appendQueuedTracks([data]);
          }
        } else if (ev === 'done') {
          const titleTip = data.name ? `《${data.name}》` : '';
          setStatus('#importStatus', false, `${data.label} ${titleTip} · 共 ${data.count} 首`);
          if (data.count === 0) {
            $('#importHead').hidden = true;
            $('#importPlaceholder').hidden = false;
            toast('未解析到曲目（如是私密歌单请先设为公开或配置 Cookie）');
          } else {
            toast(`已导入 ${titleTip} 共 ${data.count} 首歌曲`);
          }
        } else if (ev === 'parse_error') {
          throw new Error(data.message || '歌单解析失败');
        }
      }
    }
  }).catch(err => {
    if (err.name === 'AbortError' || myImportId !== activeImportId) return;
    setStatus('#importStatus', false, '');
    $('#importHead').hidden = importResults.length === 0;
    $('#importPlaceholder').hidden = importResults.length > 0;
    toast(err.message || '歌单解析失败');
  }).finally(() => {
    if (importAbortCtrl && importAbortCtrl !== ctrl) return;
    if (importAbortCtrl === ctrl) importAbortCtrl = null;
    $('#importBtn').disabled = false;
    $('#importCancelBtn').hidden = true;
  });
}

$('#importPlayAllBtn').onclick = () => {
  if (importResults.length) { isRoamMode = false; startQueueFromList(importResults, 0, `import:${activeImportId}`); }
};
$('#importSaveBtn').onclick = () => {
  if (!importResults.length) return;
  openAddToPlaylistModal(importResults, `保存 ${importResults.length} 首曲目到歌单`, importPlaylistMeta?.name || '');
};

/* ------------------------------------------------------------------ */
/* History & Local Offline Downloaded Library                          */
/* ------------------------------------------------------------------ */
async function loadHistory() {
  try {
    const data = await fetch('/api/history').then(r => r.json());
    historyTracks = data.tracks || [];
    $('#historyMeta').textContent = `${historyTracks.length} 首播放记录`;
    const ul = $('#historyResults');
    ul.innerHTML = '';
    $('#historyHead').hidden = historyTracks.length === 0;
    $('#historyPlaceholder').hidden = historyTracks.length > 0;
    historyTracks.forEach((t, idx) => {
      ul.appendChild(createTrackRow(t, {
        onPlay: () => { isRoamMode = false; startQueueFromList(historyTracks, idx, 'history'); },
      }));
    });
  } catch {}
}

function recordHistory(track) {
  if (!track || !track.track_id || track.is_local) return;
  fetch('/api/history', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: track.token || null, track_id: track.track_id, track }),
  }).catch(() => {});
}

$('#historyPlayAllBtn').onclick = () => {
  if (historyTracks.length) { isRoamMode = false; startQueueFromList(historyTracks, 0, 'history'); }
  else toast('暂无播放记录');
};
$('#historyClearBtn').onclick = async () => {
  if (!historyTracks.length) return;
  if (!confirm('确定清空最近播放记录吗？')) return;
  await fetch('/api/history', { method: 'DELETE' });
  await loadHistory();
  toast('已清空播放记录');
};

async function loadLocalLibrary() {
  try {
    const data = await fetch('/api/downloads/local').then(r => r.json());
    localTracks = data.tracks || [];
    if (Array.isArray(data.local_keys)) {
      downloadedTrackKeys = new Set(data.local_keys.filter(Boolean));
    } else {
      downloadedTrackKeys = new Set(localTracks.map(t => t.dl_key || trackDlKey(t)).filter(Boolean));
    }
    syncNowPlayingDlBtn();
    const dupCnt = Number(data.duplicate_count || 0);
    const sizeMb = Number(data.total_size_mb || 0);
    const sizeStr = sizeMb >= 1024 ? `${(sizeMb / 1024).toFixed(2)} GB` : `${Math.round(sizeMb)} MB`;
    $('#navLocalCount').textContent = String(localTracks.length);
    const rawDir = String(data.dir || '~/.attune/downloads');
    const shortDir = data.nas_unmounted
      ? `NAS 未挂载 (${data.unmounted_volume || '临时回退默认目录'})`
      : (data.is_custom_dir ? rawDir.replace(/^\/Users\/[^/]+/, '~') : '本机默认目录');
    const metaParts = [`${localTracks.length} 首`, sizeStr, shortDir];
    if (dupCnt > 0) metaParts.push(`${dupCnt} 首重复`);
    $('#localMeta').textContent = metaParts.join(' · ');
    if ($('#prefsCurrentDlDir')) {
      $('#prefsCurrentDlDir').textContent = `当前目录：${rawDir}（${localTracks.length} 首 · ${sizeStr}）`;
    }
    if ($('#localDedupBtn')) {
      $('#localDedupBtn').textContent = dupCnt > 0 ? `查重清理 (${dupCnt})` : '查重清理';
    }
    const ul = $('#localResults');
    ul.innerHTML = '';
    $('#localHead').hidden = localTracks.length === 0;
    $('#localPlaceholder').hidden = localTracks.length > 0;
    localTracks.forEach((t, idx) => {
      ul.appendChild(createTrackRow(t, {
        mode: 'local',
        onPlay: () => { isRoamMode = false; startQueueFromList(localTracks, idx, 'local'); },
      }));
    });
  } catch {}
}

/* Custom Download Directory & NAS Library Migration Controller */
let currentStorageInfo = null;

window.__attuneOnPickedFolder = (pickedPath) => {
  if (pickedPath && $('#storageTargetInput')) {
    $('#storageTargetInput').value = pickedPath;
    $$('#storageCandChips .storage-cand-chip').forEach(c => c.classList.toggle('active', c.dataset.path === pickedPath));
  }
};

async function openStorageDirModal() {
  const modal = $('#storageDirModal');
  if (!modal) return;
  if ($('#storageMigProgBox')) $('#storageMigProgBox').hidden = true;
  modal.hidden = false;
  try {
    const info = await fetch('/api/downloads/dir').then(r => r.json());
    currentStorageInfo = info;
    if ($('#storageCurPathTxt')) $('#storageCurPathTxt').textContent = info.dir || info.default_dir;
    if ($('#storageDiskInfoTxt')) {
      const sz = info.total_size_mb >= 1024 ? `${(info.total_size_mb / 1024).toFixed(2)} GB` : `${Math.round(info.total_size_mb || 0)} MB`;
      $('#storageDiskInfoTxt').textContent = info.volume_deferred
        ? '仅在使用曲库时访问此宗卷'
        : `${info.track_count || 0} 首 (${sz}) · 磁盘可用 ${info.free_gb || 0} GB`;
    }
    if ($('#storageTargetInput')) $('#storageTargetInput').value = info.configured_dir || info.dir || '';
    const warn = $('#storageNasWarn');
    if (warn) {
      if (info.nas_unmounted) {
        warn.hidden = false;
        warn.textContent = `提示：你之前配置的存储卷 ${info.unmounted_volume || info.configured_dir} 当前未挂载，已在访达挂载 NAS 后点击「重新扫描」即可恢复读取。`;
      } else {
        warn.hidden = true;
      }
    }
    const chipsBox = $('#storageCandChips');
    if (chipsBox) {
      chipsBox.innerHTML = (info.candidates || []).map(c => `
        <button type="button" class="storage-cand-chip${c.kind === 'nas' ? ' is-nas' : ''}${c.path === (info.configured_dir || info.dir) ? ' active' : ''}" data-path="${esc(c.path)}">
          <span>${esc(c.label)}</span>
        </button>`).join('');
      chipsBox.querySelectorAll('.storage-cand-chip').forEach(btn => {
        btn.onclick = () => {
          $('#storageTargetInput').value = btn.dataset.path;
          chipsBox.querySelectorAll('.storage-cand-chip').forEach(x => x.classList.toggle('active', x === btn));
        };
      });
    }
  } catch {
    toast('读取存储目录信息失败');
  }
}

if ($('#localDirBadge')) $('#localDirBadge').onclick = openStorageDirModal;
if ($('#localStorageCfgBtn')) $('#localStorageCfgBtn').onclick = openStorageDirModal;
if ($('#prefsChangeDirBtn')) $('#prefsChangeDirBtn').onclick = openStorageDirModal;
if ($('#storageModalClose')) $('#storageModalClose').onclick = () => { $('#storageDirModal').hidden = true; };
if ($('#storageCancelBtn')) $('#storageCancelBtn').onclick = () => { $('#storageDirModal').hidden = true; };
if ($('#storageDirModal')) {
  $('#storageDirModal').addEventListener('click', (e) => { if (e.target.id === 'storageDirModal') $('#storageDirModal').hidden = true; });
}
$$('#storageMigModes .storage-mig-opt').forEach(lbl => {
  lbl.onclick = () => {
    $$('#storageMigModes .storage-mig-opt').forEach(x => x.classList.remove('active'));
    lbl.classList.add('active');
    const r = lbl.querySelector('input[type="radio"]');
    if (r) r.checked = true;
  };
});
if ($('#storageBrowseBtn')) {
  $('#storageBrowseBtn').onclick = async () => {
    const curDir = ($('#storageTargetInput') && $('#storageTargetInput').value.trim()) || (currentStorageInfo && currentStorageInfo.dir) || '';
    if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.attune) {
      postNative({ type: 'pickDownloadFolder', currentDir: currentStorageInfo?.volume_deferred ? '' : curDir });
      return;
    }
    try {
      const res = await fetch('/api/downloads/dir/pick', { method: 'POST' }).then(r => r.json());
      if (res && res.ok && res.dir) {
        window.__attuneOnPickedFolder(res.dir);
      } else if (res && res.error) {
        toast(res.error);
      }
    } catch {
      toast('请在输入框中直接填入目标目录或 NAS 路径');
    }
  };
}
if ($('#storageResetDefaultBtn')) {
  $('#storageResetDefaultBtn').onclick = () => {
    if (currentStorageInfo && currentStorageInfo.default_dir && $('#storageTargetInput')) {
      $('#storageTargetInput').value = currentStorageInfo.default_dir;
      toast('已填入默认目录，点击「应用并执行」即可生效或迁回');
    }
  };
}
if ($('#storageApplyBtn')) {
  $('#storageApplyBtn').onclick = async () => {
    const targetDir = ($('#storageTargetInput') && $('#storageTargetInput').value || '').trim();
    if (!targetDir) { toast('请先选择或填写目标存储目录'); return; }
    const checkedRadio = document.querySelector('input[name="storageMigMode"]:checked');
    const migrateMode = checkedRadio ? checkedRadio.value : 'move';
    const btn = $('#storageApplyBtn');
    const progBox = $('#storageMigProgBox');
    const progTxt = $('#storageMigProgTxt');
    const progPct = $('#storageMigProgPct');
    const progFill = $('#storageMigProgFill');
    btn.disabled = true;
    const origTxt = btn.textContent;
    btn.textContent = migrateMode === 'none' ? '正在切换目录…' : '正在迁移并校验曲库…';
    let migPoll = null;
    if (migrateMode !== 'none' && progBox) {
      progBox.hidden = false;
      if (progTxt) progTxt.textContent = '正在扫描曲库并准备迁移…';
      if (progPct) progPct.textContent = '0%';
      if (progFill) progFill.style.width = '4%';
      migPoll = setInterval(async () => {
        try {
          const p = await fetch('/api/downloads/migrate-progress').then(r => r.json());
          if (p && p.total > 0) {
            const pct = Math.max(4, Math.min(100, Number(p.percent || 0)));
            if (progFill) progFill.style.width = `${pct}%`;
            if (progPct) progPct.textContent = `${pct}%`;
            if (progTxt) progTxt.textContent = `已搬移 ${p.done}/${p.total} 个文件（${p.mb || 0} MB）${p.current ? ' · ' + p.current : ''}`;
          }
        } catch {}
      }, 240);
    }
    try {
      const res = await fetch('/api/downloads/dir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dir: targetDir, migrate_mode: migrateMode }),
      }).then(r => r.json());
      if (!res || !res.ok) {
        toast((res && res.error) || '切换存储目录失败');
        return;
      }
      if (progFill) progFill.style.width = '100%';
      if (progPct) progPct.textContent = '100%';
      $('#storageDirModal').hidden = true;
      await loadLocalLibrary();
      loadStats();
      const migTip = res.migrated_count > 0
        ? `已安全${migrateMode === 'copy' ? '复制' : '迁移'} ${res.migrated_count} 个文件（${res.migrated_mb} MB）`
        : `共识别 ${res.track_count} 首离线曲目`;
      toast(`存储位置已更新为 ${res.dir} · ${migTip}`);
    } catch {
      toast('存储目录迁移请求失败，请检查 NAS 连接或磁盘权限');
    } finally {
      if (migPoll) clearInterval(migPoll);
      if (progBox) progBox.hidden = true;
      btn.disabled = false;
      btn.textContent = origTxt;
    }
  };
}

async function runLocalDeduplicate() {
  const btn = $('#localDedupBtn');
  if (btn) btn.disabled = true;
  try {
    const res = await fetch('/api/downloads/deduplicate', { method: 'POST' }).then(r => r.json());
    if (!res.ok) { toast(res.error || '查重失败'); return; }
    if (res.removed_count > 0) {
      toast(`已清理 ${res.removed_count} 首重复音频，释放 ${res.freed_mb} MB（自动保留最高音质版）`);
      await loadLocalLibrary();
      loadStats();
    } else {
      toast('本地曲库非常整洁，没有发现重复下载的歌曲');
    }
  } catch {
    toast('查重清理失败');
  } finally {
    if (btn) btn.disabled = false;
  }
}
if ($('#localDedupBtn')) $('#localDedupBtn').onclick = runLocalDeduplicate;

async function deleteLocalTrack(track, rowEl = null) {
  if (!track || !track.local_path) return;
  if (!confirm(`确定要从本机删除《${track.song_name}》的本地音频文件吗？此操作不可撤销。`)) return;
  try {
    const res = await fetch('/api/downloads/file', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ local_path: track.local_path }),
    }).then(r => r.json());
    if (!res.ok) { toast(res.error || '删除失败'); return; }
    if (rowEl && rowEl.parentNode) rowEl.remove();
    localTracks = localTracks.filter(x => x.local_path !== track.local_path);
    $('#navLocalCount').textContent = String(res.count ?? localTracks.length);
    $('#localMeta').textContent = `${localTracks.length} 首离线音频 · 无需联网秒播`;
    $('#localHead').hidden = localTracks.length === 0;
    $('#localPlaceholder').hidden = localTracks.length > 0;
    downloadedTrackKeys.delete(trackDlKey(track));
    syncNowPlayingDlBtn();
    toast(`已删除本地文件《${track.song_name}》`);
  } catch {
    toast('删除本地文件失败');
  }
}

async function revealInFinder(localPath = '') {
  try {
    const res = await fetch('/api/downloads/reveal', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ local_path: localPath }),
    }).then(r => r.json());
    if (res.error) toast(res.error);
    else toast('已在访达中打开');
  } catch {
    toast('打开访达失败');
  }
}

$('#localPlayAllBtn').onclick = () => {
  if (localTracks.length) { isRoamMode = false; startQueueFromList(localTracks, 0, 'local'); }
  else toast('本地曲库为空');
};
$('#localRefreshBtn').onclick = () => { loadLocalLibrary(); toast('已重新扫描本地目录'); };
$('#localOpenFolderBtn').onclick = () => revealInFinder('');
$('#dlOpenFinderBtn').onclick = () => revealInFinder('');

/* ------------------------------------------------------------------ */
/* Local Playlists, Mosaic Cover, Filtering, Batch DL & Backup         */
/* ------------------------------------------------------------------ */
async function refreshPlaylists() {
  const data = await fetch('/api/playlists').then(r => r.json());
  playlists = data.playlists || [];
  favoriteIds = new Set(data.favorite_ids || []);
  renderSidebarPlaylists();
  syncAllFavButtons();
}

function renderSidebarPlaylists() {
  const wrap = $('#playlistNavList');
  wrap.innerHTML = '';
  playlists.forEach(pl => {
    const btn = document.createElement('button');
    btn.className = 'nav-item' + (activeView === 'playlist' && activePlaylistId === pl.id ? ' active' : '');
    btn.dataset.pid = pl.id;
    const ico = pl.system ? SVG.heartFill : SVG.list;
    btn.innerHTML = `${ico}<span class="nav-title">${esc(pl.name)}</span><span class="nav-count">${Number(pl.count ?? pl.tracks?.length) || 0}</span>`;
    btn.onclick = () => openPlaylist(pl.id);
    wrap.appendChild(btn);
  });
}

async function openPlaylist(pid) {
  const request = ++playlistRequest;
  switchView('playlist', pid);
  const pl = await fetch(`/api/playlists/${encodeURIComponent(pid)}`).then(r => r.json());
  if (request !== playlistRequest || activeView !== 'playlist' || activePlaylistId !== pid) return;
  if (pl.error) { toast(pl.error); return; }
  renderPlaylistDetail(pl);
}

function renderPlaylistDetail(pl) {
  currentPlaylistDetail = pl;

  const heroIcon = $('#plHeroIcon');
  const covers = (pl.covers || []).filter(Boolean);
  if (covers.length >= 4) {
    heroIcon.innerHTML = `<div class="pl-mosaic">${covers.slice(0, 4).map(u => `<img src="/api/cover-url?u=${encodeURIComponent(u)}" loading="lazy">`).join('')}</div>`;
  } else if (covers.length >= 1) {
    heroIcon.innerHTML = `<img src="/api/cover-url?u=${encodeURIComponent(covers[0])}" style="width:100%;height:100%;object-fit:cover">`;
  } else {
    heroIcon.innerHTML = pl.system
      ? `<svg class="sf" viewBox="0 0 24 24" width="38" height="38" style="fill:#fff;stroke:#fff"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>`
      : `<svg class="sf" viewBox="0 0 24 24" width="38" height="38"><path d="M9 18V6l12-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
  }

  $('#plHeroTag').textContent = pl.system ? '默认收藏' : '我的歌单';
  $('#plHeroTitle').textContent = pl.name;
  $('#plHeroMeta').textContent = `${pl.count} 首歌曲`;
  $('#plRenameBtn').hidden = pl.system;
  $('#plDeleteBtn').hidden = pl.system;
  $('#plFilterInput').value = '';

  const tracks = (pl.tracks || []).map(t => ({ ...t, _playlist_id: pl.id }));
  currentPlaylistDetail._tracks = tracks;
  renderPlaylistRows(tracks);
}

function syncPlaylistViewToggle() {
  $('#plViewListBtn').classList.toggle('active', playlistViewMode === 'list');
  $('#plViewGridBtn').classList.toggle('active', playlistViewMode === 'grid');
}
$('#plViewListBtn').onclick = () => {
  playlistViewMode = 'list';
  localStorage.setItem('musebox_pl_view', 'list');
  syncPlaylistViewToggle();
  if (currentPlaylistDetail) renderPlaylistRows(currentPlaylistDetail._filtered || currentPlaylistDetail._tracks || []);
};
$('#plViewGridBtn').onclick = () => {
  playlistViewMode = 'grid';
  localStorage.setItem('musebox_pl_view', 'grid');
  syncPlaylistViewToggle();
  if (currentPlaylistDetail) renderPlaylistRows(currentPlaylistDetail._filtered || currentPlaylistDetail._tracks || []);
};

function renderPlaylistRows(tracks) {
  const pid = currentPlaylistDetail?.id;
  if (currentPlaylistDetail) currentPlaylistDetail._filtered = tracks;
  syncPlaylistViewToggle();
  const listEl = $('#plResults');
  const gridEl = $('#plGrid');
  listEl.innerHTML = '';
  gridEl.innerHTML = '';
  $('#plPlaceholder').hidden = tracks.length > 0;
  if (!tracks.length) {
    $('#plHead').hidden = true;
    listEl.hidden = true;
    gridEl.hidden = true;
    return;
  }
  const isGrid = playlistViewMode === 'grid';
  $('#plHead').hidden = isGrid;
  listEl.hidden = isGrid;
  gridEl.hidden = !isGrid;

  if (isGrid) {
    const cur = currentTrack();
    tracks.forEach((t, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'cg-card' + (cur && cur.track_id === t.track_id ? ' playing' : '');
      card.dataset.tid = t.track_id || '';
      card.dataset.dlkey = trackDlKey(t);
      const csrc = coverSrcFor(t);
      card.innerHTML = `
        <div class="cg-art">
          ${csrc ? `<img src="${csrc}" loading="lazy">` : SVG.note}
          <span class="cg-play">${SVG.playLg}</span>
        </div>
        <div class="cg-title">${esc(t.song_name)}</div>
        <div class="cg-artist">${esc(t.singers)}</div>`;
      card.onclick = () => { isRoamMode = false; startQueueFromList(tracks, idx, `playlist:${pid}`); };
      card.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        openTrackMenu(t, e.clientX, e.clientY, {
          onPlay: () => { isRoamMode = false; startQueueFromList(tracks, idx, `playlist:${pid}`); },
          onRemove: async () => {
            await fetch(`/api/playlists/${encodeURIComponent(pid)}/tracks/${encodeURIComponent(t.track_id)}`, { method: 'DELETE' });
            toast('已移出歌单');
            await refreshPlaylists();
            await openPlaylist(pid);
          },
        });
      });
      gridEl.appendChild(card);
    });
    return;
  }

  tracks.forEach((t, idx) => {
    listEl.appendChild(createTrackRow(t, {
      playlistId: pid,
      onPlay: () => { isRoamMode = false; startQueueFromList(tracks, idx, `playlist:${pid}`); },
      onRemove: async () => {
        await fetch(`/api/playlists/${encodeURIComponent(pid)}/tracks/${encodeURIComponent(t.track_id)}`, { method: 'DELETE' });
        toast('已移出歌单');
        await refreshPlaylists();
        await openPlaylist(pid);
      },
    }));
  });
}

$('#plFilterInput').addEventListener('input', () => {
  const all = currentPlaylistDetail?._tracks || [];
  const q = $('#plFilterInput').value.trim().toLowerCase();
  if (!q) { renderPlaylistRows(all); return; }
  renderPlaylistRows(all.filter(t => `${t.song_name} ${t.singers} ${t.album || ''}`.toLowerCase().includes(q)));
});

$('#plPlayAllBtn').onclick = () => {
  const ts = currentPlaylistDetail?._tracks || [];
  if (!ts.length) { toast('歌单还是空的'); return; }
  isRoamMode = false;
  startQueueFromList(ts, 0, `playlist:${currentPlaylistDetail.id}`);
};

$('#plShuffleBtn').onclick = () => {
  const ts = currentPlaylistDetail?._tracks || [];
  if (!ts.length) { toast('歌单还是空的'); return; }
  isRoamMode = false;
  shuffleOn = true;
  localStorage.setItem('soundtrack_shuffle', 'true');
  syncTransportModes();
  startQueueFromList(ts, Math.floor(Math.random() * ts.length), `playlist:${currentPlaylistDetail.id}`);
};

$('#plBatchDlBtn').onclick = async () => {
  const ts = currentPlaylistDetail?._tracks || [];
  if (!ts.length) { toast('歌单为空'); return; }
  await queueSmartBatchDownloads(ts, currentPlaylistDetail?.name || '歌单');
};

/* ------------------------------------------------------------------ */
/* Universal Multi-Select Batch Mode + Smart Throttled Deduplicated DL */
/* ------------------------------------------------------------------ */
let batchCtx = null;

function enterBatchMode(cfg) {
  if (batchCtx && batchCtx.view === cfg.view) { exitBatchMode(); return; }
  exitBatchMode();
  if (!cfg.tracks || !cfg.tracks.length) { toast('当前列表为空'); return; }
  batchCtx = { ...cfg, selectedIdx: new Set(), lastIdx: -1 };
  if (cfg.listEl) cfg.listEl.classList.add('batch-active');
  if (cfg.headEl) cfg.headEl.classList.add('batch-active');
  if (cfg.btnEl) cfg.btnEl.classList.add('active');
  $('#batchActionBar').hidden = false;
  $('#batchDlBtn').hidden = Boolean(cfg.isLocal);
  if ($('#batchQualitySel')) {
    $('#batchQualitySel').hidden = Boolean(cfg.isLocal);
    $('#batchQualitySel').value = defaultDlQuality;
  }
  $('#batchSelUndlBtn').hidden = Boolean(cfg.isLocal);
  $('#batchAddPlBtn').hidden = Boolean(cfg.isLocal);
  const rmBtn = $('#batchRemoveBtn');
  if (cfg.isLocal) { rmBtn.hidden = false; rmBtn.textContent = '批量删除本地文件'; }
  else if (cfg.playlistId) { rmBtn.hidden = false; rmBtn.textContent = '移出歌单'; }
  else { rmBtn.hidden = true; }
  syncBatchBarUI();
}

function exitBatchMode() {
  if (!batchCtx) return;
  if (batchCtx.listEl) {
    batchCtx.listEl.classList.remove('batch-active');
    batchCtx.listEl.querySelectorAll('.row.selected').forEach(r => r.classList.remove('selected'));
  }
  if (batchCtx.headEl) batchCtx.headEl.classList.remove('batch-active');
  if (batchCtx.btnEl) batchCtx.btnEl.classList.remove('active');
  batchCtx = null;
  if ($('#batchActionBar')) $('#batchActionBar').hidden = true;
}

function syncBatchBarUI() {
  if (!batchCtx) return;
  const rows = [...batchCtx.listEl.querySelectorAll('.row')];
  rows.forEach((r, idx) => r.classList.toggle('selected', batchCtx.selectedIdx.has(idx)));
  const selTracks = [...batchCtx.selectedIdx].map(i => batchCtx.tracks[i]).filter(Boolean);
  const alreadyCnt = batchCtx.isLocal ? 0 : selTracks.filter(t => isTrackDownloaded(t)).length;
  $('#batchSelCount').textContent = `已选 ${selTracks.length} / ${batchCtx.tracks.length} 首`;
  $('#batchSelHint').textContent = alreadyCnt > 0 ? `（含 ${alreadyCnt} 首本地已下载，下载时自动跳过）` : '';
  $('#batchDlBtn').disabled = selTracks.length === 0;
  $('#batchAddPlBtn').disabled = selTracks.length === 0;
  $('#batchRemoveBtn').disabled = selTracks.length === 0;
}

function toggleBatchRowIdx(idx, shiftKey = false) {
  if (!batchCtx || idx < 0 || idx >= batchCtx.tracks.length) return;
  if (shiftKey && batchCtx.lastIdx >= 0) {
    const [a, b] = idx >= batchCtx.lastIdx ? [batchCtx.lastIdx, idx] : [idx, batchCtx.lastIdx];
    const shouldAdd = !batchCtx.selectedIdx.has(idx);
    for (let i = a; i <= b; i++) {
      if (shouldAdd) batchCtx.selectedIdx.add(i); else batchCtx.selectedIdx.delete(i);
    }
  } else {
    if (batchCtx.selectedIdx.has(idx)) batchCtx.selectedIdx.delete(idx);
    else batchCtx.selectedIdx.add(idx);
  }
  batchCtx.lastIdx = idx;
  syncBatchBarUI();
}

$('#batchSelAllBtn').onclick = () => {
  if (!batchCtx) return;
  if (batchCtx.selectedIdx.size === batchCtx.tracks.length) batchCtx.selectedIdx.clear();
  else batchCtx.tracks.forEach((_, i) => batchCtx.selectedIdx.add(i));
  syncBatchBarUI();
};
$('#batchSelUndlBtn').onclick = () => {
  if (!batchCtx) return;
  batchCtx.selectedIdx.clear();
  batchCtx.tracks.forEach((t, i) => { if (!isTrackDownloaded(t)) batchCtx.selectedIdx.add(i); });
  syncBatchBarUI();
  toast(batchCtx.selectedIdx.size ? `已勾选 ${batchCtx.selectedIdx.size} 首尚未下载的曲目` : '当前列表所有曲目均已在本地曲库中');
};
$('#batchSelInvBtn').onclick = () => {
  if (!batchCtx) return;
  batchCtx.tracks.forEach((_, i) => {
    if (batchCtx.selectedIdx.has(i)) batchCtx.selectedIdx.delete(i);
    else batchCtx.selectedIdx.add(i);
  });
  syncBatchBarUI();
};
$('#batchDoneBtn').onclick = exitBatchMode;

$('#batchDlBtn').onclick = async () => {
  if (!batchCtx) return;
  const sel = [...batchCtx.selectedIdx].sort((a, b) => a - b).map(i => batchCtx.tracks[i]).filter(Boolean);
  if (!sel.length) return;
  const q = ($('#batchQualitySel') && $('#batchQualitySel').value) || defaultDlQuality;
  exitBatchMode();
  await queueSmartBatchDownloads(sel, '所选曲目', q);
};
$('#batchAddPlBtn').onclick = () => {
  if (!batchCtx) return;
  const sel = [...batchCtx.selectedIdx].sort((a, b) => a - b).map(i => batchCtx.tracks[i]).filter(Boolean);
  if (!sel.length) return;
  openAddToPlaylistModal(sel, `收藏所选 ${sel.length} 首曲目`);
  exitBatchMode();
};
$('#batchRemoveBtn').onclick = async () => {
  if (!batchCtx) return;
  const sel = [...batchCtx.selectedIdx].sort((a, b) => a - b).map(i => batchCtx.tracks[i]).filter(Boolean);
  if (!sel.length) return;
  if (batchCtx.isLocal) {
    if (!confirm(`确定永久删除所选的 ${sel.length} 个本地音频文件吗？此操作不可撤销。`)) return;
    const paths = sel.map(t => t.local_path).filter(Boolean);
    const res = await fetch('/api/downloads/batch-delete', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ local_paths: paths }),
    }).then(r => r.json()).catch(() => ({ ok: false }));
    exitBatchMode();
    if (res.ok) { toast(`已批量删除 ${res.removed} 个本地文件`); await loadLocalLibrary(); loadStats(); }
    else toast(res.error || '批量删除失败');
    return;
  }
  if (batchCtx.playlistId) {
    const pid = batchCtx.playlistId;
    if (!confirm(`确定将所选的 ${sel.length} 首歌曲移出当前歌单吗？`)) return;
    for (const t of sel) {
      await fetch(`/api/playlists/${encodeURIComponent(pid)}/tracks/${encodeURIComponent(t.track_id)}`, { method: 'DELETE' }).catch(() => {});
    }
    exitBatchMode();
    await refreshPlaylists();
    await openPlaylist(pid);
    toast(`已移出 ${sel.length} 首歌曲`);
  }
};

if ($('#plSelectBtn')) $('#plSelectBtn').onclick = () => {
  if (playlistViewMode === 'grid') { $('#plViewListBtn').click(); }
  const ts = currentPlaylistDetail?._filtered || currentPlaylistDetail?._tracks || [];
  enterBatchMode({ view: 'playlist', listEl: $('#plResults'), headEl: $('#plHead'), tracks: ts, playlistId: currentPlaylistDetail?.id, btnEl: $('#plSelectBtn') });
};
if ($('#chartsSelectBtn')) $('#chartsSelectBtn').onclick = () => {
  const ts = getFilteredChartTracks();
  enterBatchMode({ view: 'charts', listEl: $('#chartsResults'), headEl: $('#chartsHead'), tracks: ts, btnEl: $('#chartsSelectBtn') });
};
if ($('#searchSelectBtn')) $('#searchSelectBtn').onclick = () => {
  const ts = getFilteredSearchResults();
  enterBatchMode({ view: 'search', listEl: $('#results'), headEl: $('#resultsHead'), tracks: ts, btnEl: $('#searchSelectBtn') });
};
if ($('#importSelectBtn')) $('#importSelectBtn').onclick = () => {
  enterBatchMode({ view: 'import', listEl: $('#importResults'), headEl: $('#importHead'), tracks: importResults, btnEl: $('#importSelectBtn') });
};
if ($('#historySelectBtn')) $('#historySelectBtn').onclick = () => {
  enterBatchMode({ view: 'history', listEl: $('#historyResults'), headEl: $('#historyHead'), tracks: historyTracks, btnEl: $('#historySelectBtn') });
};
if ($('#localSelectBtn')) $('#localSelectBtn').onclick = () => {
  enterBatchMode({ view: 'local', listEl: $('#localResults'), headEl: $('#localHead'), tracks: localTracks, isLocal: true, btnEl: $('#localSelectBtn') });
};

let batchDlQueue = [];
let batchDlActive = 0;
async function pumpBatchDlQueue() {
  while (batchDlActive < 2 && batchDlQueue.length > 0) {
    const job = batchDlQueue.shift();
    if (!job || !job.track || isTrackDownloaded(job.track)) continue;
    batchDlActive++;
    startDownload(job.track, null, true, job.quality || defaultDlQuality).finally(() => {
      batchDlActive = Math.max(0, batchDlActive - 1);
      setTimeout(pumpBatchDlQueue, 320);
    });
  }
}

async function queueSmartBatchDownloads(tracks, label = '曲目', quality = defaultDlQuality) {
  const seenBatch = new Set();
  const pending = [];
  let skippedExisting = 0;
  let skippedInListDup = 0;
  for (const t of tracks) {
    if (!t || t.is_local) { skippedExisting++; continue; }
    const k = trackDlKey(t);
    if (k && downloadedTrackKeys.has(k)) { skippedExisting++; continue; }
    if (k && seenBatch.has(k)) { skippedInListDup++; continue; }
    if (k) seenBatch.add(k);
    pending.push({ track: t, quality });
  }
  if (!pending.length) {
    toast(`${label}全部 ${tracks.length} 首均已在本地曲库，自动跳过重复下载`);
    return;
  }
  setDock(true, 'downloads');
  const qLbl = DL_QUALITY_LABELS[quality] || '高品质';
  const skipTotal = skippedExisting + skippedInListDup;
  toast(skipTotal > 0
    ? `已查重跳过 ${skipTotal} 首，正按「${qLbl}」批量下载其余 ${pending.length} 首`
    : `已按「${qLbl}」加入批量下载队列（共 ${pending.length} 首）`);
  batchDlQueue.push(...pending);
  pumpBatchDlQueue();
}

const playlistCreator = $('#playlistCreator');
let playlistOperation = null;
function choosePlaylistAction(links) {
  $('#pcName').hidden = links;
  $('#pcLinks').hidden = $('#pcPreview').hidden = !links;
  $('#pcNew').setAttribute('aria-pressed', String(!links));
  $('#pcImport').setAttribute('aria-pressed', String(links));
  $('#pcSubmit').textContent = links ? '导入歌单' : '创建歌单';
  $('#pcNotice').textContent = '';
  $(links ? '#pcText' : '#pcName').focus();
}
function openPlaylistCreator(text='') {
  $('#pcForm').reset();
  $('#pcText').value = text;
  playlistCreator.showModal();
  choosePlaylistAction(Boolean(text));
}
$('#newPlaylistBtn').onclick = () => openPlaylistCreator();
$('#pcNew').onclick = () => choosePlaylistAction(false);
$('#pcImport').onclick = () => choosePlaylistAction(true);
$('#pcClose').onclick = () => playlistCreator.close();
playlistCreator.addEventListener('close', () => {
  playlistOperation?.abort();
  playlistOperation = null;
  setCreatorBusy(false);
});
$('#pcName').addEventListener('paste', event=>{
  const value = event.clipboardData?.getData('text') || '';
  if (!_EXT_PL_RE.test(value)) return;
  event.preventDefault();
  $('#pcText').value = value;
  choosePlaylistAction(true);
});
$('#pcPreview').onclick = () => {
  const links = AttuneSearchFlow.playlistLinks($('#pcText').value);
  if (links.length !== 1 || !AttuneSearchFlow.isShareLink(links[0])) {
    $('#pcNotice').textContent = '请粘贴一条音乐平台的公开歌单链接预览';
    return;
  }
  playlistCreator.close();
  setImportSubTab('link');
  switchView('import');
  $('#importUrlInput').value = links[0];
  $('#importSourceSelect').value = 'auto';
  $('#importForm').requestSubmit();
};

function setCreatorBusy(busy) {
  for (const el of $$('#pcForm :is(button,textarea,input):not(#pcClose)')) el.disabled = busy;
}
async function storeNewPlaylist({name, tracks=[]}) {
  const response = await fetch('/api/playlists', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({name, ...buildSavePayload(tracks)}),
  });
  const playlist = await response.json();
  if (!response.ok || !playlist.id) throw Error(playlist.error || '创建失败，请重试');
  return playlist;
}
async function readSharedPlaylist(url, signal) {
  const response = await fetch('/api/playlist/parse?' + new URLSearchParams({url, source:'auto'}), {signal});
  if (!response.ok) throw Error('无法识别分享链接，请确认歌单已公开');
  const tracks = [];
  let name = '', complete = false;
  for (const frame of (await response.text()).split(/\r?\n\r?\n/)) {
    const type = /^event: (.+)$/m.exec(frame)?.[1];
    const raw = /^data: (.+)$/m.exec(frame)?.[1];
    if (!raw) continue;
    const payload = JSON.parse(raw);
    if (type === 'parse_error') throw Error(payload.message || '无法读取歌单');
    if (type === 'playlist_meta') name = payload.name;
    if (type === 'result') tracks.push(payload);
    if (type === 'done') {
      complete = payload.count === tracks.length;
      name ||= payload.name || (payload.label || '导入')+'歌单';
    }
  }
  if (!complete) throw Error('读取中断，请重试');
  return {name, tracks};
}

$('#pcForm').onsubmit = async event => {
  event.preventDefault();
  if (playlistOperation) return;
  const importing = !$('#pcLinks').hidden;
  const name = $('#pcName').value.trim();
  const links = AttuneSearchFlow.playlistLinks($('#pcText').value);
  const notice = $('#pcNotice');
  if (importing ? !links.length : !name) {
    notice.textContent = importing ? '请粘贴公开歌单的分享链接' : '请输入歌单名称';
    return;
  }
  const ctrl = playlistOperation = new AbortController();
  setCreatorBusy(true);
  try {
    const result = importing ? await AttuneSearchFlow.importMany(links, readSharedPlaylist, storeNewPlaylist,
      (i,n)=>{notice.textContent='正在读取歌单  '+i+' / '+n;}, ctrl.signal) : {saved:[await storeNewPlaylist({name})], failed:[]};
    if (result.saved.length) await refreshPlaylists();
    if (ctrl.signal.aborted) return;
    if (result.failed.length) {
      $('#pcText').value = result.failed.join('\n');
      notice.textContent = result.saved.length ? '已保存 '+result.saved.length+' 张歌单，保留了未成功的链接供重试。' : result.message;
      return;
    }
    playlistCreator.close();
    const first = result.saved[0];
    if (first) openPlaylist(first.id);
    toast(importing ? '已导入 '+result.saved.length+' 张歌单' : '已创建歌单「'+first.name+'」');
  } catch (error) {
    if (!ctrl.signal.aborted) notice.textContent = error.message || '无法保存，请重试';
  } finally {
    if (playlistOperation === ctrl) { playlistOperation = null; setCreatorBusy(false); }
  }
};

$('#plRenameBtn').onclick = async () => {
  if (!currentPlaylistDetail || currentPlaylistDetail.system) return;
  const name = prompt('输入新的歌单名称：', currentPlaylistDetail.name);
  if (!name || !name.trim()) return;
  const res = await fetch(`/api/playlists/${encodeURIComponent(currentPlaylistDetail.id)}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: name.trim() }),
  }).then(r => r.json());
  if (res.error) { toast(res.error); return; }
  await refreshPlaylists();
  await openPlaylist(currentPlaylistDetail.id);
  toast('歌单已重命名');
};

$('#plDeleteBtn').onclick = async () => {
  if (!currentPlaylistDetail || currentPlaylistDetail.system) return;
  if (!confirm(`确定删除歌单「${currentPlaylistDetail.name}」吗？`)) return;
  await fetch(`/api/playlists/${encodeURIComponent(currentPlaylistDetail.id)}`, { method: 'DELETE' });
  await refreshPlaylists();
  switchView('discover');
  toast('已删除歌单');
};

$('#exportBackupBtn').onclick = () => { window.location.href = '/api/playlists/export'; toast('正在导出歌单备份 JSON'); };
$('#importBackupBtn').onclick = () => $('#backupFileInput').click();
$('#backupFileInput').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    const json = JSON.parse(await file.text());
    const res = await fetch('/api/playlists/import-json', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(json),
    }).then(r => r.json());
    if (res.error) { toast(res.error); return; }
    await refreshPlaylists();
    toast(`已恢复 ${res.imported_playlists} 个歌单、${res.imported_tracks} 首曲目`);
  } catch {
    toast('无效的备份 JSON 文件');
  }
});

async function toggleFavorite(track) {
  if (!track || track.is_local) return;
  const res = await fetch('/api/favorites/toggle', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: track.token || null, track_id: track.track_id, track }),
  }).then(r => r.json());
  if (res.error) { toast(res.error); return; }
  favoriteIds = new Set(res.favorite_ids || []);
  syncAllFavButtons();
  await refreshPlaylists();
  if (activeView === 'playlist' && activePlaylistId === 'favorites') await openPlaylist('favorites');
  toast(res.favorited ? `已喜欢《${track.song_name}》` : `已取消喜欢《${track.song_name}》`);
}

function syncAllFavButtons() {
  $$('.a-fav[data-tid]').forEach(btn => {
    btn.classList.toggle('on', favoriteIds.has(btn.dataset.tid));
  });
  const cur = currentTrack();
  $('#npFavBtn').classList.toggle('on', Boolean(cur && favoriteIds.has(cur.track_id)));
}

function buildSavePayload(tracksArr) {
  return {
    tokens: tracksArr.map(t => t.token).filter(Boolean),
    track_ids: tracksArr.filter(t => !t.token).map(t => t.track_id).filter(Boolean),
    tracks: tracksArr.filter(t => !t.token),
  };
}

function openAddToPlaylistModal(tracksArr, title = '添加到歌单', defaultNewName = '') {
  pendingAddTracks = tracksArr.filter(t => t && !t.is_local);
  pendingDefaultPlName = defaultNewName || '';
  if (!pendingAddTracks.length) return;
  $('#addToPlTitle').textContent = title;
  const list = $('#plPickList');
  list.innerHTML = '';
  playlists.forEach(pl => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pl-pick-item';
    btn.innerHTML = `<span style="display:flex;align-items:center;gap:8px">${pl.system ? SVG.heartFill : SVG.list}${esc(pl.name)}</span><span>${pl.count} 首</span>`;
    btn.onclick = async () => {
      const res = await fetch(`/api/playlists/${encodeURIComponent(pl.id)}/tracks`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildSavePayload(pendingAddTracks)),
      }).then(r => r.json());
      if (res.error) { toast(res.error); return; }
      $('#addToPlModal').hidden = true;
      await refreshPlaylists();
      if (activeView === 'playlist' && activePlaylistId === pl.id) await openPlaylist(pl.id);
      toast(res.added ? `已添加 ${res.added} 首到「${pl.name}」` : `曲目已在「${pl.name}」中`);
    };
    list.appendChild(btn);
  });
  $('#quickCreatePlInput').value = pendingDefaultPlName;
  $('#addToPlModal').hidden = false;
}

$('#addToPlClose').onclick = () => { $('#addToPlModal').hidden = true; };
$('#addToPlModal').addEventListener('click', (e) => { if (e.target.id === 'addToPlModal') $('#addToPlModal').hidden = true; });
$('#quickCreatePlForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('#quickCreatePlInput').value.trim();
  if (!name) return;
  const res = await fetch('/api/playlists', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, ...buildSavePayload(pendingAddTracks) }),
  }).then(r => r.json());
  if (res.error) { toast(res.error); return; }
  $('#addToPlModal').hidden = true;
  await refreshPlaylists();
  toast(`已创建歌单「${res.name}」（${res.count} 首）`);
});

/* ------------------------------------------------------------------ */
/* Calm, Breathable Apple Music Song Row Renderer                      */
/* ------------------------------------------------------------------ */
function coverSrcFor(t) {
  if (!t) return '';
  let u = String(t.cover_url || '');
  if (u.startsWith('/api/') || u.startsWith('/static/')) return u;
  if (u) {
    if (t.token) return `/api/cover/${t.token}`;
    if (u.includes('music.126.net')) {
      try {
        const cover = new URL(u);
        cover.searchParams.set('param','500y500');
        u = cover.href;
      } catch {}
    }
    return `/api/cover-url?u=${encodeURIComponent(u)}`;
  }
  if (t.song_name) {
    return `/api/cover/lookup?song=${encodeURIComponent(t.song_name)}&artist=${encodeURIComponent(t.singers || '')}`;
  }
  return '';
}

function renderPlayingSource(track) {
  const name = cleanPlatformShort(track);
  const label = !track ? '音源' : !name || name === '智能优选' ? '换源' : name;
  const source = $('#npSourceSwitchBtn');
  $('#npSourceSwitchLbl').textContent = label;
  $('#npSourceEmblem').innerHTML = sourceEmblem(label);
  source.title = name ? `当前音源 · ${name}，点击切换版本` : '切换音源或版本';
  source.setAttribute('aria-label',source.title);
  source.disabled = !track;
  return name;
}


function cleanPlatformShort(t) {
  if (!t) return '';
  if (t.is_local) return '本地';
  const byId = {
    QQMusicClient: 'QQ音乐',
    NeteaseMusicClient: '网易云',
    KugouMusicClient: '酷狗',
    KuwoMusicClient: '酷我',
    SodaMusicClient: '汽水',
    BodianMusicClient: '波点',
    MiguMusicClient: '咪咕',
    QianqianMusicClient: '千千',
    DeezerMusicClient: 'Deezer',
    AudiusMusicClient: 'Audius',
  }[t.source_id];
  if (byId && (!String(t.track_id || '').startsWith('chart:') || t.token)) return byId;
  const raw = String(t.source || t.source_label || '').replace(/MusicClient$/i, '').trim();
  if (!raw || /平台热榜|#\d+|今日漫游/.test(raw)) return t.token ? (byId || '多源优选') : '智能优选';
  return raw.split('·')[0].trim();
}

// Clean stored labels from older versions without changing track names or IDs.
function cleanRankLabel(label) {
  return String(label || '').replace(/#\s*(\d+)/g, '第$1名').trim();
}

function reasonBadge(reason) {
  const text = cleanRankLabel(reason);
  if (!text) return '';
  const [icon, caption] =
    /榜|热门/.test(text) ? [SVG.bolt, text.replace(/(\d+)\s*榜共识热歌.*/, '$1 个平台上榜')] :
    /随笔/.test(text) ? [SVG.comment, '写过随笔'] :
    /收藏|偏爱/.test(text) ? [SVG.heart, text.replace(/^因为你收藏了\s*/, '收藏 · ').replace(/^因为你偏爱\s*/, '偏爱 · ')] :
    /曲库|歌单/.test(text) ? [SVG.list, text.replace(/^源自你(本地曲库|自建歌单)中的\s*/, '$1 · ')] :
    /同属|风格|契合/.test(text) ? [SVG.radio, text.includes('同属') ? text.split('同属').pop() : text.replace('契合你偏好的', '')] :
    [SVG.headphones, text.replace(/^因为你常听\s*/, '常听 · ')];
  return `<span class="reason-pill" title="${esc(text)}">${icon}<span>${esc(caption)}</span></span>`;
}

// One lane per service, in the same order on every row. New / rising
// lists never overwrite a service's main position. Playlist suggestions
// have no chart rank and are identified separately.
function chartBoards(track) {
  const boards = new Map();
  for (const p of track.platforms || []) {
    const id = p.base || String(p.id || '').split('_')[0];
    if (!id || p.id === 'pl' || !Number.isInteger(+p.rank) || p.rank < 1) continue;
    const prev = boards.get(id);
    if (!prev || (p.id === id && prev.id !== id) ||
        ((p.id === id) === (prev.id === id) && +p.rank < +prev.rank)) boards.set(id, p);
  }
  return boards;
}

function renderChartColumns(list, native) {
  const wrap = $('#chartsResultsWrap');
  const head = $('#chartsHead .chart-boards');
  const personal = chartCategory === 'personalized';
  wrap.classList.toggle('chart-personal', personal);
  $('#chartsHead .chart-stat').textContent = native ? '综合排名' : '同榜平台';
  if (personal) {
    head.textContent = '推荐理由';
    return [];
  }
  const selected = chartPlatformFilter.split('_')[0];
  const sources = new Set();
  for (const t of list) {
    for (const id of chartBoards(t).keys()) if (id !== selected) sources.add(id);
  }
  const columns = [...sources].sort((a,b) => chartPlatformOrder(a) - chartPlatformOrder(b));
  const shortName = {netease:'网易云', qq:'QQ', apple:'Apple'};
  const labels = columns.map(id => {
    const name = chartPlatforms[id] || id;
    return `<span title="${esc(name)} 榜单名次">${chartMark(id)}<span>${esc(shortName[id] || name)}</span></span>`;
  });
  const compact = native ? '其他榜单' : '平台名次';
  head.innerHTML = `<span class="board-grid">${labels.join('') || compact}</span><span class="board-brief">${compact}</span>`;
  return columns;
}

function chartBadgeCell(track, columns) {
  if (chartCategory === 'personalized') {
    return `<div class="chart-boards reason-cell">${reasonBadge(track.recommend_reason) || '—'}</div>`;
  }
  const boards = chartBoards(track);
  const native = chartPlatformFilter !== 'all';
  const playlist = track.platforms?.find(p => p.id === 'pl');
  const positions = (track.platforms || []).filter(p => p.id !== 'pl' && p.rank > 0);
  const tip = positions.map(p => `${p.label || chartPlatforms[p.base] || ''} 第${p.rank}名`).join(' · ')
    || (playlist ? '来自歌单 · ' + playlist.label : '暂无榜单名次');
  const count = boards.size;
  const aggregate = Number(track.aggregate_rank);
  const stat = native ? (aggregate > 0 ? aggregate : '—') : count || '—';
  const meter = !native && count ? `<i aria-hidden="true" style="--share:${100*count/Math.max(count,columns.length)}%"></i>` : '';
  const compact = native && aggregate > 0 ? [`综合 ${aggregate}`] : [];
  const ranks = columns.map(id => {
    const p = boards.get(id);
    if (!p) return '<span class="board-missing">—</span>';
    const name = p.label || chartPlatforms[id] || id;
    const sub = p.id && p.id !== id ? name.replace(/^(网易云|QQ|酷狗|酷我|咪咕|汽水)/, '') : '';
    compact.push(`${sub ? name : chartPlatforms[id] || name} ${p.rank}`);
    return `<span class="board-rank" title="${esc(name)} 第 ${Number(p.rank)} 名"><b${p.rank <= 3 ? ' class="board-top"' : ''}>${Number(p.rank)}</b>${sub ? '<small>'+esc(sub)+'</small>' : ''}</span>`;
  });
  const fallback = playlist ? '歌单精选' : '—';
  const brief = compact.slice(0,3).join(' · ') || fallback;
  return `<div class="chart-stat" title="${esc(tip)}">${stat}${meter}</div>
    <div class="chart-boards" title="${esc(tip)}" aria-label="${esc(tip)}">
      <span class="board-grid">${playlist && !count ? fallback : ranks.join('') || fallback}</span>
      <span class="board-brief">${esc(brief)}</span>
    </div>`;
}

function createTrackRow(t, opts = {}) {
  const mode = opts.mode || 'default';
  const li = document.createElement('li');
  li.className = 'row' + (mode === 'chart' ? ' chart-cols' : '');
  li.dataset.tid = t.track_id;
  const cur = currentTrack();
  if (cur && cur.track_id === t.track_id) li.classList.add('playing');

  const csrc = coverSrcFor(t);
  const grad = coverGradFor(`${t.song_name}${t.singers}`);
  const cover = csrc
    ? `<img src="${csrc}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span class="ph" style="display:none;--ph-grad:${grad}">${SVG.note}</span>`
    : `<span class="ph" style="--ph-grad:${grad}">${SVG.note}</span>`;
  const isFav = favoriteIds.has(t.track_id);
  const primaryArtist = (t.singers || '').split('/')[0].split(',')[0].trim();
  const durDisp = cleanDur(t.duration, t.duration_sec);
  const albumDisp = cleanAlbum(t.album);
  const mergedSrcs = (t._merged_sources || []).map(x => x.source_label || x.source).filter(Boolean);
  const srcHoverTip = mergedSrcs.length > 1
    ? `可用音源：${[...new Set(mergedSrcs)].join(' / ')}`
    : `来源：${t.source_label || t.source || '全网音源'}`;
  li.title = cleanRankLabel(srcHoverTip);

  const chkHtml = `<span class="row-chk" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></span>`;
  const isDlAlready = mode !== 'local' && isTrackDownloaded(t);
  li.dataset.dlkey = trackDlKey(t);

  const coverHtml = `
    ${chkHtml}
    <div class="r-cover" title="单击播放 · 双击进入全屏沉浸播放">
      ${cover}
      <span class="cov-play">${SVG.play}</span>
      <span class="eq"><i></i><i></i><i></i></span>
    </div>`;

  const cleanTitleDisp = stripSiteWm(t.song_name);
  const cleanSingerDisp = stripSiteWm(t.singers);
  const titleHtml = `
    <div class="r-title">
      <div class="name">${esc(cleanTitleDisp)}</div>
      <button type="button" class="artist-link" title="搜索 ${esc(primaryArtist)}">${esc(cleanSingerDisp)}</button>
    </div>`;

  const dlIcon = isDlAlready ? SVG.check : SVG.download;
  const dlTitle = isDlAlready ? '已下载到本地曲库' : '下载到本地';
  const actionsHtml = mode === 'local'
    ? `<div class="r-act">
         <button class="row-icon-btn a-del-local" title="删除本地文件">${SVG.trash}</button>
         <button class="row-icon-btn a-more" title="更多操作">${SVG.more}</button>
       </div>`
    : (mode === 'daily'
      ? `<div class="r-act">
           <button class="row-icon-btn a-fav ${isFav ? 'on' : ''}" data-tid="${esc(t.track_id)}" title="喜欢">${SVG.heart}</button>
           <button class="row-icon-btn a-dl ${isDlAlready ? 'done' : ''}" title="${dlTitle}">${dlIcon}</button>
           <button class="row-icon-btn a-dislike" title="不感兴趣（减少类似推荐）">${SVG.dislike}</button>
           <button class="row-icon-btn a-more" title="更多操作（右键也可打开）">${SVG.more}</button>
         </div>`
      : `<div class="r-act">
           <button class="row-icon-btn a-fav ${isFav ? 'on' : ''}" data-tid="${esc(t.track_id)}" title="喜欢">${SVG.heart}</button>
           <button class="row-icon-btn a-dl ${isDlAlready ? 'done' : ''}" title="${dlTitle}">${dlIcon}</button>
           <button class="row-icon-btn a-more" title="更多操作（右键也可打开）">${SVG.more}</button>
         </div>`);

  if (mode === 'chart') {
    const album = albumDisp === '单曲' && !t.album ? '—' : albumDisp;
    const rankCls = t.rank === 1 ? 'top1' : (t.rank === 2 ? 'top2' : (t.rank === 3 ? 'top3' : ''));
    li.innerHTML = `
      <div class="r-rank ${rankCls}">${esc(t.rank)}</div>
      ${coverHtml}
      ${titleHtml}
      <div class="chart-album" title="${esc(album)}">${esc(album)}</div>
      ${chartBadgeCell(t, opts.boardColumns)}
      <div class="r-dur">${esc(durDisp)}</div>
      ${actionsHtml}`;
  } else if (mode === 'daily') {
    const reasonTxt = cleanRankLabel(t.recommend_reason);
    const cleanMeta = albumDisp && albumDisp !== '单曲' ? albumDisp : (cleanRankLabel(t.source_label) || '精选单曲');
    const platShort = cleanPlatformShort(t);
    li.innerHTML = `
      ${coverHtml}
      ${titleHtml}
      <div class="r-album reason-cell" title="${esc(reasonTxt || cleanMeta)}">${reasonBadge(reasonTxt) || esc(cleanMeta)}</div>
      <div class="r-dur">${esc(durDisp)}</div>
      <div class="r-src">
        ${platShort ? `<span class="tag src-plat">${esc(platShort.replace(/音乐$/, ''))}</span>` : ''}
        ${verifiedLossless(t) ? `<span class="tag lossless" title="${esc(srcHoverTip)}">无损</span>` : ''}
      </div>
      ${actionsHtml}`;
  } else {
    const platShort = cleanPlatformShort(t);
    const platChip = (platShort && mode !== 'local')
      ? `<span class="tag src-plat">${esc(platShort.replace(/音乐$/, ''))}</span>`
      : '';
    const srcCell = mode === 'local'
      ? `<span class="tag ${verifiedLossless(t) ? 'lossless' : ''}">${esc((t.ext || '').toUpperCase())}</span>${t.source && t.source !== '本地' ? `<span class="tag src-plat">${esc(t.source)}</span>` : ''}`
      : `${platChip}${isDlAlready ? `<span class="tag downloaded" title="已在本地曲库">已下载</span>` : (verifiedLossless(t) ? `<span class="tag lossless" title="${esc(srcHoverTip)}">无损</span>` : '')}`;
    li.innerHTML = `
      ${coverHtml}
      ${titleHtml}
      <div class="r-album" title="${esc(albumDisp)}">${esc(albumDisp)}</div>
      <div class="r-dur">${esc(durDisp)}</div>
      <div class="r-src" title="${esc(srcHoverTip)}">${srcCell}</div>
      ${actionsHtml}`;
  }

  const rCoverEl = li.querySelector('.r-cover');
  rCoverEl.onclick = (e) => {
    e.stopPropagation();
    if (batchCtx && li.parentElement === batchCtx.listEl) {
      const idx = [...batchCtx.listEl.children].indexOf(li);
      toggleBatchRowIdx(idx, e.shiftKey);
      return;
    }
    if (e.detail >= 2) return;
    opts.onPlay && opts.onPlay();
  };
  rCoverEl.ondblclick = (e) => {
    e.stopPropagation();
    if (batchCtx && li.parentElement === batchCtx.listEl) return;
    const cur = currentTrack();
    if (!cur || cur.track_id !== t.track_id) {
      opts.onPlay && opts.onPlay();
    }
    openImmersive();
  };
  li.addEventListener('click', (e) => {
    if (!batchCtx || li.parentElement !== batchCtx.listEl) return;
    if (e.target.closest('button')) return;
    const idx = [...batchCtx.listEl.children].indexOf(li);
    toggleBatchRowIdx(idx, e.shiftKey);
  });
  const nameEl = li.querySelector('.r-title .name');
  if (nameEl) {
    nameEl.title = '单击立即播放';
    nameEl.onclick = (e) => {
      if (batchCtx && li.parentElement === batchCtx.listEl) return;
      e.stopPropagation();
      if (e.detail >= 2) return;
      opts.onPlay && opts.onPlay();
    };
  }
  li.querySelector('.artist-link').onclick = (e) => {
    e.stopPropagation();
    if (primaryArtist && primaryArtist !== '未知艺人' && primaryArtist !== '本地音乐') quickSearchKeyword(primaryArtist);
  };
  const favBtn = li.querySelector('.a-fav');
  if (favBtn) favBtn.onclick = (e) => { e.stopPropagation(); toggleFavorite(t); };
  const dlBtn = li.querySelector('.a-dl');
  if (dlBtn) dlBtn.onclick = (e) => { e.stopPropagation(); requestSingleDownload(t, dlBtn); };
  const disBtn = li.querySelector('.a-dislike');
  if (disBtn) disBtn.onclick = (e) => { e.stopPropagation(); markNotInterested(t, li); };
  const delLocalBtn = li.querySelector('.a-del-local');
  if (delLocalBtn) delLocalBtn.onclick = (e) => { e.stopPropagation(); deleteLocalTrack(t, li); };

  const menuOpts = { ...opts, rowEl: li };
  li.querySelector('.a-more').onclick = (e) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    openTrackMenu(t, r.right - 206, r.bottom + 6, menuOpts);
  };
  li.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    openTrackMenu(t, e.clientX, e.clientY, menuOpts);
  });
  li.ondblclick = () => {
    if (batchCtx && li.parentElement === batchCtx.listEl) return;
    const cur = currentTrack();
    if (cur && cur.track_id === t.track_id && (Date.now() - playTrackStartedAt < 750)) return;
    opts.onPlay && opts.onPlay();
  };
  return li;
}

/* ------------------------------------------------------------------ */
/* Independent Multi-Column Right Panels (Lyrics + Comments + Utility) */
/* Both Lyrics & Comments can stay open side-by-side simultaneously!   */
/* ------------------------------------------------------------------ */
// Keep the selected panel in view when the center reaches its minimum width.
function revealSelectedDock() {
  if (document.body.classList.contains('dock-resizing')) return;
  const dock = $('#sideDock');
  if (innerWidth <= 720 || !dock || dock.scrollWidth <= dock.clientWidth) return;
  const col = ['queue','downloads'].includes(dockTab) ? 'utility' : dockTab;
  const node = dock.querySelector('.open[data-col="' + col + '"]') || dock.querySelector('.open');
  if (!node) return;
  const area = dock.getBoundingClientRect(), r = node.getBoundingClientRect();
  if (r.left < area.left) dock.scrollLeft += r.left - area.left;
  else if (r.right > area.right-10) dock.scrollLeft += r.right - area.right + 10;
}
let revealDockFrame = 0;
function scheduleDockReveal() {
  if (revealDockFrame || document.body.classList.contains('dock-resizing')) return;
  revealDockFrame = requestAnimationFrame(() => {
    revealDockFrame = 0;
    revealSelectedDock();
  });
}
const dockBounds = new ResizeObserver(scheduleDockReveal);
dockBounds.observe($('#sideDock'));
const compactDock = matchMedia('(max-width:720px)');
let wideDock = null;
compactDock.addEventListener('change', () => {
  if (compactDock.matches) wideDock = {...openCols};
  else if (wideDock) { openCols = wideDock; wideDock = null; }
  if (dockOpen) syncDockColumnsUI(true);
});
function syncDockColumnsUI(layoutOnly = false) {
  if (!layoutOnly) wideDock = null;
  if (window.innerWidth <= 720 && Object.values(openCols).filter(Boolean).length > 1) {
    const selected = ['queue','downloads'].includes(dockTab) ? 'utility' : dockTab;
    const keep = openCols[selected] ? selected : Object.keys(openCols).find(k => openCols[k]);
    Object.keys(openCols).forEach(k => { openCols[k] = k === keep; });
  }
  const openCount = Number(openCols.lyrics) + Number(openCols.comments) + Number(openCols.utility);
  const isSingleLyrics = openCols.lyrics && !openCols.comments && !openCols.utility;
  dockOpen = openCount > 0;

  const wrap = $('#sideDock');
  if (wrap) {
    wrap.classList.toggle('has-open', openCount > 0);
    wrap.classList.toggle('single-lyrics', isSingleLyrics);
    wrap.classList.toggle('multi-open', openCount === 2);
    wrap.classList.toggle('triple-open', openCount >= 3);
  }
  $('#workspace').classList.toggle('dock-open', dockOpen);
  document.body.classList.toggle('dock-open', dockOpen);

  if ($('#lyricsCol')) $('#lyricsCol').classList.toggle('open', openCols.lyrics);
  if ($('#commentsCol')) $('#commentsCol').classList.toggle('open', openCols.comments);
  if ($('#utilityCol')) $('#utilityCol').classList.toggle('open', openCols.utility);

  $$('#utilityCol .dock-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === utilityTab));
  if ($('#paneQueue')) $('#paneQueue').classList.toggle('active', utilityTab === 'queue');
  if ($('#paneDownloads')) $('#paneDownloads').classList.toggle('active', utilityTab === 'downloads');
  if (openCols.utility && utilityTab === 'downloads') markDownloadsRead();
  if (openCols.utility && utilityTab === 'queue' && queueListDirty) renderQueue();

  if (openCount > 1) scheduleDockReveal();
  $('#dockSplitToggle').classList.toggle('on', openCols.lyrics);
  if (!hasDesktopLyrics) {
    const btn = $('#desktopLyricsBtn');
    btn.classList.toggle('on', openCols.lyrics);
    btn.setAttribute('aria-pressed', String(openCols.lyrics));
    btn.title = openCols.lyrics ? '收起分栏歌词' : '显示分栏歌词';
    btn.setAttribute('aria-label', btn.title);
  }
  if ($('#commentsToggle')) $('#commentsToggle').classList.toggle('on', openCols.comments);
  $('#queueToggle').classList.toggle('on', openCols.utility && utilityTab === 'queue');

  if (layoutOnly) return;
  if (openCols.lyrics) {
    setTimeout(() => syncLyricScroll(true), 60);
    if (!audio.paused) startKaraokeSweepLoop();
  }
  if (openCols.comments) {
    if (activeCommentPlatform === 'mine') loadAllMyCommentsJournal();
    else if (currentTrack()) loadCommentsForTrack(currentTrack());
  }
}

/* ---------- Draggable Left Sidebar & Right Lyrics/Comments Resizers ---------- */
(function initSplitResizers() {
  const root = document.documentElement.style;
  // One-time v2.3.1 migration: reset oversized v2.3.0 wide single-lyrics width to sleek default!
  if (!localStorage.getItem('attune_dock_w_v231')) {
    const oldW = Number(localStorage.getItem('attune_dock_single_w') || 0);
    if (oldW > 420) localStorage.removeItem('attune_dock_single_w');
    localStorage.setItem('attune_dock_w_v231', '1');
  }
  const wrap = $('#sideDock');
  // A single width per arrangement, independent of the current window size.
  // Scope dock variables to the dock so a drag never invalidates the whole app.
  const width = {
    sidebar: [root, '--sidebar-w', 'attune_sidebar_w', 176,320],
    solo: [wrap.style,'--dock-single-w','attune_dock_single_w',220,520],
    other: [wrap.style,'--dock-col-w','attune_dock_col_w',220,480],
    pair: [wrap.style,'--dock-multi-w','attune_dock_multi_w',220,400],
    triple: [wrap.style,'--dock-triple-w','attune_dock_triple_w',220,320],
  };
  for (const [style,property,key,min,max] of Object.values(width)) {
    const saved=Number(localStorage.getItem(key));
    if (saved>=min && saved<=max) style.setProperty(property,saved+'px');
  }

  // Read geometry only once per gesture, preserving the exact point where the
  // divider was grabbed. CSS handles passive resizes without losing preferences.
  function measure(left) {
    const cols = wrap.querySelectorAll('.dock-col.open');
    const count = left ? 1 : cols.length;
    if (!count || compactDock.matches) return null;
    const spec = left ? width.sidebar : count===3 ? width.triple : count===2 ? width.pair :
      openCols.lyrics ? width.solo : width.other;
    const [style,property,key,min,limit] = spec;
    const initial = (left ? $('.sidebar') : cols[0]).getBoundingClientRect().width;
    let max=limit;
    if (!left) {
      const cs=getComputedStyle(wrap);
      const available=parseFloat(cs.maxWidth)-parseFloat(cs.paddingRight)-(count-1)*parseFloat(cs.columnGap);
      if (Number.isFinite(available)) max=Math.min(limit,Math.floor(available/count));
    }
    if (max<=min) return null;
    let value=Math.round(initial);
    return {
      min,max,initial,count,
      apply(target) {
        const next=Math.max(min,Math.min(max,Math.round(target)));
        if (next===value) return;
        value=next;
        style.setProperty(property,value+'px');
      },
      save() {
        if (value===Math.round(initial)) return;
        try { localStorage.setItem(key,String(value)); } catch {}
      }
    };
  }
  let finishDrag;
  function bind(handle,left) {
    if (!handle) return;
    handle.tabIndex=0;
    handle.setAttribute('role','separator');
    handle.setAttribute('aria-orientation','vertical');
    handle.setAttribute('aria-label',handle.title);
    handle.addEventListener('keydown',event=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault(); event.stopPropagation();
      if (finishDrag) return;
      const size=measure(left);
      if (!size) return;
      const change=(event.key==='ArrowRight'?1:-1)*(left?1:-1)*(event.shiftKey?32:8);
      size.apply(event.key==='Home'?size.min:event.key==='End'?size.max:size.initial+change);
      size.save();
      scheduleDockReveal();
    });
    handle.addEventListener('pointerdown',event=>{
      if (finishDrag || !event.isPrimary || event.button!==0) return;
      const size=measure(left);
      if (!size) return;
      event.preventDefault();
      const id=event.pointerId, start=event.clientX;
      let target=size.initial, frame=0;
      function flush() { frame=0; size.apply(target); }
      function move(e) {
        if (e.pointerId!==id) return;
        target=size.initial+(e.clientX-start)*(left?1:-1)/size.count;
        if (!frame) frame=requestAnimationFrame(flush);
      }
      function finish(e) {
        if (e?.pointerId!=null && e.pointerId!==id) return;
        if (e?.type==='pointerup') move(e);
        if (frame) { cancelAnimationFrame(frame); flush(); }
        handle.removeEventListener('pointermove',move);
        handle.removeEventListener('pointerup',finish);
        handle.removeEventListener('pointercancel',finish);
        handle.removeEventListener('lostpointercapture',finish);
        window.removeEventListener('blur',finish);
        window.removeEventListener('resize',finish);
        if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
        handle.classList.remove('dragging');
        document.body.classList.remove('dock-resizing');
        finishDrag=null;
        size.save();
        scheduleDockReveal();
        if (openCols.lyrics && lyricActive>=0) requestAnimationFrame(()=>syncLyricScroll(true));
      }
      handle.setPointerCapture(id);
      finishDrag=finish;
      handle.classList.add('dragging');
      document.body.classList.add('dock-resizing');
      handle.addEventListener('pointermove',move);
      handle.addEventListener('pointerup',finish);
      handle.addEventListener('pointercancel',finish);
      handle.addEventListener('lostpointercapture',finish);
      window.addEventListener('blur',finish);
      window.addEventListener('resize',finish);
    });
  }
  bind($('#sidebarResizer'),true);
  bind($('#dockResizer'),false);
})();

// Right-Side Lyrics Panel Resizable Font Size (A- / A+)
let sideLrcFontSize = Number(localStorage.getItem('attune_side_lrc_size') || 14.5);
function applySideLrcFontSize(notify = false) {
  sideLrcFontSize = Math.max(12, Math.min(22, Math.round(sideLrcFontSize * 2) / 2));
  document.documentElement.style.setProperty('--side-lrc-size', `${sideLrcFontSize}px`);
  localStorage.setItem('attune_side_lrc_size', String(sideLrcFontSize));
  if (notify) toast(`侧栏歌词字号：${sideLrcFontSize}px`);
}
applySideLrcFontSize(false);
if ($('#sideLrcFontDown')) $('#sideLrcFontDown').onclick = () => { sideLrcFontSize -= 1; applySideLrcFontSize(true); };
if ($('#sideLrcFontUp')) $('#sideLrcFontUp').onclick = () => { sideLrcFontSize += 1; applySideLrcFontSize(true); };

function setDock(open, tab = null) {
  if (!open) {
    if (!tab) {
      openCols = { lyrics: false, comments: false, utility: false };
    } else if (tab === 'lyrics') {
      openCols.lyrics = false;
    } else if (tab === 'comments') {
      openCols.comments = false;
    } else if (tab === 'queue' || tab === 'downloads' || tab === 'utility') {
      openCols.utility = false;
    }
    syncDockColumnsUI();
    return;
  }

  const target = tab || 'lyrics';
  if (target === 'both') {
    openCols.lyrics = true;
    openCols.comments = true;
    dockTab = 'lyrics';
  } else if (target === 'lyrics') {
    openCols.lyrics = true;
    dockTab = 'lyrics';
  } else if (target === 'comments') {
    openCols.comments = true;
    dockTab = 'comments';
  } else if (target === 'queue' || target === 'downloads') {
    openCols.utility = true;
    utilityTab = target;
    dockTab = target;
    // On narrow windows (<1260px), keep main stage comfortable when opening queue alongside 2 open panels
    if (window.innerWidth < 1260 && openCols.lyrics && openCols.comments) {
      openCols.comments = false;
    }
  }
  syncDockColumnsUI();
}

function toggleDockCol(col) {
  if (col === 'lyrics') {
    openCols.lyrics = !openCols.lyrics;
    if (openCols.lyrics) dockTab = 'lyrics';
  } else if (col === 'comments') {
    openCols.comments = !openCols.comments;
    if (openCols.comments) dockTab = 'comments';
  } else if (col === 'queue' || col === 'downloads') {
    if (openCols.utility && utilityTab === col) {
      openCols.utility = false;
    } else {
      openCols.utility = true;
      utilityTab = col;
      dockTab = col;
      if (window.innerWidth < 1260 && openCols.lyrics && openCols.comments) {
        openCols.comments = false;
      }
    }
  }
  syncDockColumnsUI();
}

function toggleDockTab(tab) {
  toggleDockCol(tab === 'both' ? 'lyrics' : tab);
}

$$('#utilityCol .dock-tab').forEach(btn => {
  btn.onclick = () => { utilityTab = btn.dataset.tab; openCols.utility = true; syncDockColumnsUI(); };
});
if ($('#lyricsColClose')) $('#lyricsColClose').onclick = () => setDock(false, 'lyrics');
if ($('#commentsColClose')) $('#commentsColClose').onclick = () => setDock(false, 'comments');
if ($('#dockCloseBtn')) $('#dockCloseBtn').onclick = () => setDock(false, 'utility');
$('#dockSplitToggle').onclick = () => toggleDockCol('lyrics');
if ($('#commentsToggle')) {
  $('#commentsToggle').onclick = () => {
    // Daily default: opening Hot Comments from bottom bar always shows online netizens' comments!
    if (!openCols.comments) activeCommentPlatform = 'all';
    toggleDockCol('comments');
  };
}
$('#navMyComments').onclick = () => switchView('comments');
$('#queueToggle').onclick = () => toggleDockCol('queue');

let activeCommentsTrack = null;
let activeCommentsData = null;
let activeCommentPlatform = 'all';
let likedCommentIds = new Set();
let myCommentsJournalItems = [];
let myCommentsTotalCount = 0;
let mineScopeFilter = 'all';
let mineSearchKeyword = '';

function syncMyCommentsCountUI(cnt) {
  myCommentsTotalCount = Math.max(0, Number(cnt) || 0);
  updateCommentLibraryCount();
  CommentLibrary.refresh();
  if ($('#cmtTabMine')) {
    $('#cmtTabMine').textContent = myCommentsTotalCount > 0 ? `我的评论 ${myCommentsTotalCount}` : '我的评论';
  }
}

function fmtLikeNum(n) {
  const num = Number(n || 0);
  return num >= 10000 ? `${(num / 10000).toFixed(1)}万` : String(num);
}

function updateCommentPlatformTabs() {
  const isMine = activeCommentPlatform === 'mine';
  if ($('#commentsColTitle')) {
    $('#commentsColTitle').textContent = isMine ? '我的评论 · 听歌随笔' : '热评';
  }
  if ($('#mineFilterBar')) {
    $('#mineFilterBar').hidden = !isMine;
  }
  const plats = (activeCommentsData && activeCommentsData.platforms) || [];
  const byId = Object.fromEntries(plats.map(p => [p.id, p]));
  $$('#cmtPlatTabs [data-cplat]').forEach(btn => {
    const pid = btn.dataset.cplat;
    btn.classList.toggle('active', pid === activeCommentPlatform);
    if (pid === 'all') {
      btn.textContent = '全网热评';
    } else if (pid === 'mine') {
      btn.textContent = myCommentsTotalCount > 0 ? `我的评论 ${myCommentsTotalCount}` : '我的评论';
    } else if (byId[pid]) {
      const cnt = Number(byId[pid].hot_count || 0);
      btn.textContent = cnt > 0 ? `${byId[pid].label.replace(/音乐$/, '')} ${cnt}` : byId[pid].label.replace(/音乐$/, '');
    }
  });
}

function jumpAndPlayMyCommentSong(item, position = Math.max(0, CommentLibrary.notePosition(item))) {
  if (!item || !item.song_name) return;
  const targetKey = trackDlKey({ song_name: item.song_name, singers: item.singers });
  // 1. If already in current playQueue, jump straight to that index!
  const qHit = playQueue.findIndex(t => (targetKey && trackDlKey(t) === targetKey) || (item.track_id && t.track_id === item.track_id));
  if (qHit >= 0) {
    consecutiveErrors = 0;
    playAtIndex(qHit, position);
    toast(`正在重温《${stripSiteWm(item.song_name)}》`);
    return;
  }
  // 2. Use enriched playable_track snapshot from backend (auto-prefers offline local file or exact platform ID!)
  const rawTr = item.playable_track || {
    track_id: item.track_id || `mycmt:${item.id}`,
    song_name: item.song_name,
    singers: item.singers || '',
    album: item.album || '',
    cover_url: item.cover_url || '',
    source_id: item.source_id || '',
    identifier: item.identifier || '',
    local_path: item.local_path || '',
    is_local: Boolean(item.is_local && item.local_path),
    duration: item.duration || '',
    duration_sec: Number(item.duration_sec || 0),
  };
  isRoamMode = false;
  startQueueFromList([normalizeTrackMeta(rawTr)], 0, 'my_comments', position);
  toast(`已跳转播放《${stripSiteWm(item.song_name)}》`);
}

function renderMyCommentsJournal() {
  const box = $('#commentsList');
  if (!box) return;
  updateCommentPlatformTabs();
  const cur = currentTrack();
  const curKey = cur ? trackDlKey(cur) : '';
  let visible = myCommentsJournalItems;
  if (mineScopeFilter === 'current' && curKey) {
    visible = visible.filter(c => trackDlKey({ song_name: c.song_name, singers: c.singers }) === curKey);
  }
  if (mineSearchKeyword) {
    const kw = mineSearchKeyword.toLowerCase();
    visible = visible.filter(c =>
      `${c.song_name || ''} ${c.singers || ''} ${c.content || ''} ${c.time_str || ''}`.toLowerCase().includes(kw)
    );
  }
  $('#commentsMeta').textContent = mineScopeFilter === 'current' && cur
    ? `《${stripSiteWm(cur.song_name)}》随笔 · ${visible.length} 条`
    : `听歌随笔时光轴 · 共 ${myCommentsJournalItems.length} 条（点击卡片即刻回听）`;

  if (!visible.length) {
    box.innerHTML = myCommentsJournalItems.length
      ? `<div class="dl-empty">当前筛选下暂无随笔，可切换「全部随笔」查看全部记录。</div>`
      : `<div class="dl-empty">还没有写下过个人听歌随笔。<br>听歌时在下方写下感悟（或点「摘词」引用当前歌词），将自动记录评论时间与听歌时刻，点击即可随时回到那首歌。</div>`;
    return;
  }

  box.innerHTML = visible.map((c) => {
    const origIdx = myCommentsJournalItems.indexOf(c);
    const cid = String(c.id || '');
    const cKey = trackDlKey({ song_name: c.song_name, singers: c.singers });
    const isNowPlaying = Boolean(curKey && cKey && curKey === cKey);
    const cov = coverSrcFor(c.playable_track || c) || appIconSrc();
    const commentTime = c.time_str || '';
    const listenSummary = c.listen_summary || (c.listen_started_str ? `${c.listen_started_str} 听歌时记录` : commentTime);
    return `
      <article class="comment-card is-mine mine-journal-card" data-mine-idx="${origIdx}" data-cid="${esc(cid)}" title="点击跳转到《${esc(c.song_name)}》并立即播放">
        <div class="mine-song-bar">
          <img class="mine-song-cov" src="${esc(cov)}" alt="" loading="lazy" onerror="useAppIcon(this)">
          <div class="mine-song-txt">
            <div class="mine-song-title">《${esc(stripSiteWm(c.song_name))}》</div>
            <div class="mine-song-artist">${esc(stripSiteWm(c.singers || '未知艺人'))}${c.album && c.album !== '单曲' ? ' · ' + esc(c.album) : ''}</div>
          </div>
          <span class="mine-jump-pill${isNowPlaying ? ' is-playing' : ''}">
            ${isNowPlaying ? '正在播放' : '回听此曲'}
          </span>
          <button type="button" class="cmt-del-btn" data-del-cid="${esc(cid)}" title="删除这条随笔">
            <svg class="sf" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="cmt-body">${esc(c.content)}</div>
        <div class="mine-time-foot">
          <div class="mine-time-row">
            <svg class="sf" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>
            <span>评论时间：${esc(commentTime)}</span>
          </div>
          <div class="mine-time-row">
            <svg class="sf" viewBox="0 0 24 24"><path d="M9 18V6l12-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
            <span>听歌时刻：${esc(listenSummary)}</span>
          </div>
        </div>
      </article>`;
  }).join('');

  box.querySelectorAll('.mine-journal-card').forEach(card => {
    card.onclick = (e) => {
      if (e.target.closest('[data-del-cid]')) return;
      const item = myCommentsJournalItems[Number(card.dataset.mineIdx)];
      if (item) jumpAndPlayMyCommentSong(item);
    };
  });
  box.querySelectorAll('[data-del-cid]').forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const note = myCommentsJournalItems.find(item => String(item.id) === btn.dataset.delCid);
      if (!note || btn.disabled) return;
      btn.disabled = true;
      try { await removeWrittenComment(note); }
      catch { toast('未能删除这条评论，请重试'); }
      finally { btn.disabled = false; }
    };
  });
}

let writtenRequest = 0;
function updateCommentLibraryCount() {
  $('#navMyCommentsCount').textContent = String(myCommentsTotalCount + AttuneLikes.size);
}
document.addEventListener('attune-likes-changed',updateCommentLibraryCount);

async function removeWrittenComment(note) {
  if (!note.id) throw Error('Missing comment id');
  const response = await fetch('/api/comments/user/'+encodeURIComponent(note.id), {method:'DELETE'});
  const result = await response.json();
  if (!response.ok || !result.ok) throw Error('Delete failed');
  ++writtenRequest;
  desktopComments.clear();
  myCommentsJournalItems = myCommentsJournalItems.filter(c => c.id !== note.id);
  if (activeCommentsData) {
    activeCommentsData.user_comments = (activeCommentsData.user_comments || []).filter(c => c.id !== note.id);
  }
  syncMyCommentsCountUI(result.total_mine_count ?? myCommentsJournalItems.length);
  if (activeCommentPlatform === 'mine') renderMyCommentsJournal();
  CommentLibrary.writtenStatus();
  toast('已删除这条评论');
}

async function refreshWrittenComments() {
  const request = ++writtenRequest;
  if (!myCommentsJournalItems.length) {
    CommentLibrary.writtenStatus('正在读取评论…');
    if (activeCommentPlatform === 'mine') $('#commentsList').textContent='正在读取评论…';
  }
  try {
    const response = await fetch('/api/comments/user/all', {cache:'no-store'});
    const data = await response.json();
    if (request !== writtenRequest) return;
    if (!response.ok || !data.ok || !Array.isArray(data.items)) throw Error('Read failed');
    myCommentsJournalItems = data.items.filter(note => note?.content);
    syncMyCommentsCountUI(myCommentsJournalItems.length);
    CommentLibrary.writtenStatus();
  } catch {
    if (request !== writtenRequest) return;
    CommentLibrary.writtenStatus('评论暂时无法刷新', refreshWrittenComments);
    if (activeCommentPlatform === 'mine' && !myCommentsJournalItems.length) {
      $('#commentsList').textContent='评论暂时无法读取，请刷新重试。';
      return;
    }
  }
  if (activeCommentPlatform === 'mine') renderMyCommentsJournal();
}

function loadAllMyCommentsJournal() {
  activeCommentPlatform = 'mine';
  updateCommentPlatformTabs();
  return refreshWrittenComments();
}
CommentLibrary.configure({
  written:()=>myCommentsJournalItems,
  count:()=>myCommentsTotalCount,
  play:jumpAndPlayMyCommentSong,
  remove:removeWrittenComment,
});

AttuneLikes.configure({
  notify:toast,
  cover:coverSrcFor,
  position:track=>currentTrack() && mediaTrack===currentTrack() &&
    trackDlKey(track)===trackDlKey(currentTrack()) ? audio.currentTime : -1,
  play(track,position) {
    const index=playQueue.findIndex(t=>track.track_id ? t.track_id===track.track_id :
      t.song_name===track.song_name && t.singers===track.singers);
    if (index!==-1) {
      consecutiveErrors=0;
      playAtIndex(index,position);
    } else {
      isRoamMode=false;
      startQueueFromList([normalizeTrackMeta({...track,needs_resolve:!track.is_local})],0,'liked_comments',position);
    }
  }
});
$('.review-archive-link').onclick = () => { switchView('comments'); CommentLibrary.show('liked'); };

function renderActiveComments() {
  const box = $('#commentsList');
  if (!box) return;
  if (activeCommentPlatform === 'mine') {
    renderMyCommentsJournal();
    return;
  }
  const data = activeCommentsData;
  updateCommentPlatformTabs();
  if (!data) {
    box.innerHTML = `<div class="dl-empty">播放任意歌曲即可查看全网网友热评，或点击右上「我的评论」回看你的听歌记录</div>`;
    return;
  }
  // Strict Daily Separation: online tabs ('all' / 'netease' / 'qq' / 'kugou') ONLY display online netizens' comments!
  let hot = [];
  let latest = [];
  if (activeCommentPlatform === 'all') {
    hot = data.hot_comments || [];
    latest = data.latest_comments || [];
    $('#commentsMeta').textContent = `${data.platform || '全网热评'} · 共 ${(data.total || 0).toLocaleString()} 条`;
  } else {
    const bucket = (data.by_platform && data.by_platform[activeCommentPlatform]) || {};
    hot = bucket.hot_comments || [];
    latest = bucket.latest_comments || [];
    const lbl = bucket.platform_label || activeCommentPlatform;
    $('#commentsMeta').textContent = `${lbl} · 共 ${(bucket.total || 0).toLocaleString()} 条`;
  }

  const renderCard = (c, showPlatformBadge) => {
    const cid = String(c.id || '');
    const isLiked = likedCommentIds.has(cid);
    const displayLikes = Number(c.liked_count || 0) + (isLiked ? 1 : 0);
    const platId = c.platform_id || 'netease';
    const platLabel = c.platform_label || '热评';
    const badgeHtml = showPlatformBadge
      ? `<span class="cmt-plat-badge plat-${esc(platId)}">${esc(platLabel)}</span>`
      : '';
    return `
      <article class="comment-card" data-cid="${esc(cid)}">
        <div class="cmt-head">
          ${c.avatar ? `<img class="cmt-avatar" src="/api/cover-url?u=${encodeURIComponent(c.avatar)}" loading="lazy">` : `<div class="cmt-avatar">${esc((c.user || '听').slice(0, 1))}</div>`}
          <div class="cmt-user-meta">
            <div class="cmt-user-row">
              <div class="cmt-user">${esc(c.user)}</div>
              ${badgeHtml}
            </div>
            <div class="cmt-time">${esc(c.time_str || '')}${c.location ? ' · ' + esc(c.location) : ''}</div>
          </div>
          <button type="button" class="cmt-like-btn${isLiked ? ' liked' : ''}" data-like-cid="${esc(cid)}" data-base-likes="${Number(c.liked_count || 0)}" title="${isLiked ? '取消赞' : '赞这条评论'}">
            ${SVG.heart}<span>${fmtLikeNum(displayLikes)}</span>
          </button>
        </div>
        <div class="cmt-body">${esc(c.content)}</div>
        ${c.replied ? `<div class="cmt-reply">@${esc(c.replied.user)}：${esc(c.replied.content)}</div>` : ''}
      </article>`;
  };

  let html = '';
  if (hot.length) {
    const title = activeCommentPlatform === 'all' ? `全网高赞热评 (${hot.length})` : `平台精选热评 (${hot.length})`;
    html += `<div class="cmt-section-label"><span>${title}</span></div>` + hot.map(c => renderCard(c, activeCommentPlatform === 'all')).join('');
  }
  if (latest.length) {
    html += `<div class="cmt-section-label" style="margin-top:6px"><span>最新评论 (${latest.length})</span></div>` + latest.map(c => renderCard(c, activeCommentPlatform === 'all')).join('');
  }
  if (!html) {
    html = `<div class="dl-empty">${esc(activeCommentPlatform === 'all' ? (data.message || '暂未匹配到该曲目网友热评') : '该平台暂未匹配到评论，可切换「全网热评」查看其他平台')}</div>`;
  }
  box.innerHTML = html;

  const comments=[...hot,...latest];
  box.querySelectorAll('[data-like-cid]').forEach((btn,index) => {
    const review=comments[index], base=Number(btn.dataset.baseLikes||0);
    AttuneLikes.bind(btn,activeCommentsTrack || currentTrack(),review,liked=>{
      btn.classList.toggle('liked',liked);
      btn.setAttribute('aria-pressed',String(liked));
      btn.title=liked?'取消本机点赞':'赞这条评论并存到本机';
      btn.setAttribute('aria-label',btn.title);
      btn.querySelector('span').textContent=fmtLikeNum(base+Number(liked));
    },Boolean(btn.dataset.likeCid && likedCommentIds.has(btn.dataset.likeCid)));
  });
}

$$('#cmtPlatTabs [data-cplat]').forEach(btn => {
  btn.onclick = () => {
    const targetPlat = btn.dataset.cplat || 'all';
    // Clicking "我的评论" tab a second time toggles smoothly back to online Hot Comments!
    if (targetPlat === 'mine' && activeCommentPlatform === 'mine') {
      activeCommentPlatform = 'all';
      if (!activeCommentsData && currentTrack()) loadCommentsForTrack(currentTrack(), true);
      else renderActiveComments();
      return;
    }
    activeCommentPlatform = targetPlat;
    if (targetPlat === 'mine') {
      loadAllMyCommentsJournal();
    } else {
      if (!activeCommentsData && currentTrack()) loadCommentsForTrack(currentTrack(), true);
      else renderActiveComments();
    }
  };
});
$$('#mineScopeTabs [data-mscope]').forEach(btn => {
  btn.onclick = () => {
    mineScopeFilter = btn.dataset.mscope || 'all';
    $$('#mineScopeTabs [data-mscope]').forEach(b => b.classList.toggle('active', b === btn));
    renderMyCommentsJournal();
  };
});
if ($('#mineSearchInput')) {
  $('#mineSearchInput').addEventListener('input', () => {
    mineSearchKeyword = $('#mineSearchInput').value.trim();
    renderMyCommentsJournal();
  });
}
if ($('#cmtQuoteLyricBtn')) {
  $('#cmtQuoteLyricBtn').onclick = () => {
    const inp = $('#cmtComposerInput');
    if (!inp) return;
    const curLrcEl = document.querySelector('#lyricsScroll .lrc-line.active .lrc-main')
      || document.querySelector('#lyricsScroll .lrc-line.active');
    const lineTxt = (curLrcEl && curLrcEl.textContent || $('#npMiniLyric')?.textContent || '').trim();
    if (!lineTxt) {
      toast('当前暂无正在滚动的歌词句，可直接输入听歌感悟');
      inp.focus();
      return;
    }
    const quoteStr = `「${lineTxt}」 `;
    if (!inp.value.includes(quoteStr.trim())) {
      inp.value = quoteStr + inp.value;
    }
    inp.focus();
  };
}

async function submitPersonalListeningComment(t, txt) {
  const startedSec = playTrackStartedAt > 0 ? Math.floor(playTrackStartedAt / 1000) : Math.floor(Date.now() / 1000);
  const posSec = (currentTrack() && currentTrack().song_name === t.song_name && isFinite(audio.currentTime)) ? Math.floor(audio.currentTime) : 0;
  const res = await fetch('/api/comments/user', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      song_name: t.song_name,
      singers: t.singers || '',
      album: t.album || '',
      cover_url: t.cover_url || '',
      source_id: t.source_id || '',
      identifier: t.identifier || '',
      track_id: t.track_id || '',
      local_path: t.local_path || '',
      is_local: Boolean(t.is_local),
      duration: t.duration || '',
      duration_sec: Number(t.duration_sec || 0),
      listen_pos_sec: posSec,
      listen_started_ts: startedSec,
      content: txt,
    }),
  }).then(r => r.json());
  if (res && res.ok && res.comment) {
    desktopComments.clear();
    ++writtenRequest;
    CommentLibrary.writtenStatus();
    myCommentsJournalItems = [res.comment, ...myCommentsJournalItems.filter(x => x.id !== res.comment.id)];
    if (typeof res.total_mine_count === 'number') syncMyCommentsCountUI(res.total_mine_count);
    else syncMyCommentsCountUI(myCommentsJournalItems.length);
    if (activeCommentsData && activeCommentsTrack && activeCommentsTrack.song_name === t.song_name) {
      activeCommentsData.user_comments = res.user_comments || activeCommentsData.user_comments;
    }
    if (activeCommentPlatform === 'mine') renderMyCommentsJournal();
    else updateCommentPlatformTabs();
    scheduleAutoCloudSync();
  }
  return res;
}

if ($('#cmtComposerForm')) {
  $('#cmtComposerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = $('#cmtComposerInput');
    const txt = (inp && inp.value || '').trim();
    const t = currentTrack() || activeCommentsTrack;
    if (!t || !t.song_name) { toast('请先播放一首歌曲再写评论'); return; }
    if (!txt) return;
    inp.value = '';
    try {
      const res = await submitPersonalListeningComment(t, txt);
      if (res && res.ok) {
        toast('已记入「我的评论」（评论时间与听歌时刻已归档，点击「我的评论」可随时回听）');
      }
    } catch {
      toast('保存评论失败，请重试');
    }
  });
}

const desktopComments = AttuneTimeline.memo(24, 180000, data => data && data.ok !== false);
let commentsRequest = 0;
function commentKey(track) {
  return JSON.stringify([recordingKey(track), track.song_name, track.singers]);
}
async function fetchMetadata(url, low, controller = new AbortController()) {
  const timer = setTimeout(()=>controller.abort(), low ? 9500 : 20000);
  try {
    const r = await fetch(url,{signal:controller.signal,cache:'no-store',priority:low?'low':'auto'});
    if (!r.ok) throw new Error('Metadata unavailable');
    return await r.json();
  } finally { clearTimeout(timer); }
}
const partialReviews = new Map();
function requestComments(track, force=false, low=false, onPartial) {
  const key=commentKey(track);
  const task=desktopComments.read(key, async () => {
    const qs = new URLSearchParams({
      song:track.song_name || '', artist:track.singers || '',
      source_id:track.source_id || '', identifier:track.identifier || '',
    });
    const state={};
    partialReviews.set(key,state);
    try {
      const first=await fetchMetadata('/api/comments?'+qs+'&quick=1'+(force?'&refresh=1':''),low);
      if (!first.pending || partialReviews.get(key)!==state) return first;
      state.data=first;
      state.receive?.(first);
      return await fetchMetadata('/api/comments?'+qs,low).catch(()=>({...first,pending:false}));
    } finally {
      if (partialReviews.get(key)===state) partialReviews.delete(key);
    }
  },force);
  const state=partialReviews.get(key);
  if (state && onPartial) {
    state.receive=onPartial;
    if (state.data) onPartial(state.data);
  }
  return task;
}

let playingCommentsTimer;
listenAudio('playing',()=>{
  clearTimeout(playingCommentsTimer);
  const item=currentTrack();
  if (!item || !AttuneTimeline.canPrefetch()) return;
  playingCommentsTimer=setTimeout(()=>{
    if (item===currentTrack() && !audio.paused && audio.readyState>=3 && AttuneTimeline.canPrefetch())
      requestComments(item,false,true).catch(()=>{});
  },450);
});

async function loadCommentsForTrack(track, force = false) {
  if (!track || !track.song_name) return;
  activeCommentsTrack = track;
  const key = commentKey(track), request = ++commentsRequest;
  const stayOnMine = activeCommentPlatform === 'mine';
  if (stayOnMine) renderMyCommentsJournal();
  if (!force && key === lastCommentsTrackKey && activeCommentsData && !activeCommentsData.pending && desktopComments.get(key)) {
    if (!stayOnMine) renderActiveComments();
    return;
  }
  lastCommentsTrackKey = key;
  activeCommentsData = null;
  if (!stayOnMine) {
    activeCommentPlatform = 'all';
    $('#commentsMeta').textContent = `全网热评 · ${track.song_name}`;
    $('#commentsList').innerHTML = `<div class="loading-row"><span class="spin"></span> 正在并发聚合网易云 / QQ音乐 / 酷狗热评…</div>`;
  }
  function accept(data) {
    if (request !== commentsRequest || key !== commentKey(track)) return;
    const box=$('#commentsList'), top=box.scrollTop;
    const reading=activeCommentsData?.pending && top>8;
    const anchor=reading && [...box.querySelectorAll('[data-cid]')].find(c=>c.getBoundingClientRect().bottom>box.getBoundingClientRect().top);
    const y=anchor && anchor.getBoundingClientRect().top;
    activeCommentsData = data;
    if (typeof data.total_mine_count === 'number') syncMyCommentsCountUI(data.total_mine_count);
    likedCommentIds = new Set(data.liked_ids || []);
    if (activeCommentPlatform === 'mine') renderMyCommentsJournal();
    else {
      renderActiveComments();
      if (data.pending) $('#commentsMeta').textContent += ' · 正在补齐';
      if (anchor) {
        const now=[...box.querySelectorAll('[data-cid]')].find(c=>c.dataset.cid===anchor.dataset.cid);
        if (now) box.scrollTop+=now.getBoundingClientRect().top-y;
      }
    }
  }
  try {
    accept(await requestComments(track,force,false,accept));
  } catch {
    if (request === commentsRequest && activeCommentPlatform !== 'mine') $('#commentsList').innerHTML = `<div class="dl-empty">加载热评失败，请稍后重试</div>`;
  }
}

function downloadCommentsArchive(fmt = 'md') {
  const t = activeCommentsTrack || currentTrack();
  if (!t || !t.song_name) { toast('请先选择一首歌曲'); return; }
  const qs = new URLSearchParams({
    song: t.song_name || '', artist: t.singers || '',
    source_id: t.source_id || '', identifier: t.identifier || '', format: fmt,
  });
  window.location.href = `/api/comments/export?${qs.toString()}`;
  toast(`正在保存《${t.song_name}》热评 (.${fmt})，同时已备份至 ~/.attune/downloads/comments`);
}
function openCommentsExportMenu(anchorEl) {
  closeAllMenus();
  const items = [
    { icon: SVG.download, label: '保存为 Markdown (.md)', action: () => downloadCommentsArchive('md') },
    { icon: SVG.download, label: '保存为纯文本 (.txt)', action: () => downloadCommentsArchive('txt') },
    { sep: true },
    {
      icon: SVG.comment, label: '复制当前精选热评', action: () => {
        const lines = [...$$('#commentsList .comment-card')].slice(0, 10).map(card => {
          const u = card.querySelector('.cmt-user')?.textContent || '';
          const b = card.querySelector('.cmt-body')?.textContent || '';
          return `${u}：${b}`;
        });
        if (!lines.length) { toast('暂无可复制的热评'); return; }
        navigator.clipboard?.writeText(lines.join('\n\n')).then(() => toast('已复制精选热评到剪贴板')).catch(() => toast('复制失败'));
      },
    },
  ];
  const menu = $('#ctxMenu');
  menu.innerHTML = buildMenuHTML(items);
  menu.querySelectorAll('.ctx-item').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const it = items[Number(btn.dataset.midx)];
      closeAllMenus();
      it && it.action && it.action();
    };
  });
  const r = anchorEl.getBoundingClientRect();
  positionMenu(menu, r.right - 205, r.bottom + 6);
}
if ($('#commentsExportMenuBtn')) $('#commentsExportMenuBtn').onclick = (e) => { e.stopPropagation(); openCommentsExportMenu(e.currentTarget); };
if ($('#commentsReloadBtn')) {
  $('#commentsReloadBtn').onclick = () => {
    if (activeCommentPlatform === 'mine') {
      toast('正在刷新我的评论与听歌时刻记录…');
      loadAllMyCommentsJournal();
      return;
    }
    const t = activeCommentsTrack || currentTrack();
    if (!t) { toast('请先播放一首歌曲'); return; }
    toast('正在重新聚合全网高赞热评…');
    loadCommentsForTrack(t, true);
  };
}

function applyVinylStyle() {
  $('#vinylStage').dataset.style = vinylStyle;
  $$('[data-set-vinyl]').forEach(b => b.classList.toggle('active', b.dataset.setVinyl === vinylStyle));
}
function applyImmFont() {
  immFontSize = Math.max(16, Math.min(32, immFontSize));
  document.documentElement.style.setProperty('--imm-font', `${immFontSize}px`);
  localStorage.setItem('soundtrack_imm_font', String(immFontSize));
}
function adjustLyricOffset(delta) {
  const track = currentTrack();
  if (!track || !lyricLines.length || !lyricIsTimed) return;
  lyricOffset = Math.round((lyricOffset + delta) * 10) / 10;
  saveLyricOffset(track, lyricOffset);
  syncLyricTools();
  syncLyric(getRealPlaybackTime(), true);
  pushNativeLyric(true);
  toast(lyricOffset ? `歌词已${lyricOffset > 0 ? '提前' : '延后'} ${Math.abs(lyricOffset).toFixed(1)} 秒` : '歌词偏移已重置');
}

let immIdleTimer = null;
let immHudVisible = true;
let immPlayerVisible = true;

function setImmersiveHud(showTop, showPlayer) {
  immHudVisible = showTop;
  immPlayerVisible = showPlayer;
  $('#immersiveOverlay').classList.toggle('hud-hidden', !showTop);
  document.body.classList.toggle('immersive-player-hidden', !showPlayer);
}

function scheduleImmersiveAutoHide() {
  clearTimeout(immIdleTimer);
  if ($('#immersiveOverlay').hidden) return;
  immIdleTimer = setTimeout(() => {
    if (!$('#immMoreMenu').hidden || !$('#immTuningPop').hidden
        || ($('#immLyricPop') && !$('#immLyricPop').hidden)
        || ($('#immFxPop') && !$('#immFxPop').hidden)
        || $('#player').matches(':hover') || $('#immersiveTopbar').matches(':hover') || $('#immersiveTopbar').querySelector(':focus-visible')) return;
    setImmersiveHud(false, false);
  }, 2100);
}

if ($('#immFxPickerBtn')) {
  $('#immFxPickerBtn').onclick = (e) => {
    e.stopPropagation();
    const pop = $('#immFxPop');
    if (!pop) return;
    const wasOpen = !pop.hidden;
    closeAllMenus();
    if (!wasOpen) {
      buildFxGallery(true);
      syncFxUI();
      pop.hidden = false;
    }
  };
}
if ($('#immFxPop')) $('#immFxPop').addEventListener('click', (e) => e.stopPropagation());
$$('#immFxIntTabs [data-imm-fxint]').forEach(btn => {
  btn.onclick = () => {
    if (!window.AttuneFX) return;
    window.AttuneFX.setIntensity(btn.dataset.immFxint);
    syncFxUI();
  };
});

/* ---------------- Advanced Immersion Layout Tuning ---------------- */
let immScale = Number(localStorage.getItem('attune_imm_scale') || 100);
let immLineGap = Number(localStorage.getItem('attune_imm_gap') || 12);
let immActScale = Number(localStorage.getItem('attune_imm_act_scale') || 118);
let immAlign = localStorage.getItem('attune_imm_align') || 'left';

function applyImmTuning() {
  immScale = Math.max(75, Math.min(130, immScale));
  immZoom = Math.max(75, Math.min(135, immZoom));
  immFontSize = Math.max(16, Math.min(36, immFontSize));
  immLineGap = Math.max(4, Math.min(28, immLineGap));
  immActScale = Math.max(100, Math.min(135, immActScale));
  const r = document.documentElement.style;
  r.setProperty('--imm-zoom', (immZoom / 100).toFixed(2));
  r.setProperty('--imm-scale', (immScale / 100).toFixed(2));
  r.setProperty('--imm-font', `${immFontSize}px`);
  r.setProperty('--imm-line-gap', `${immLineGap}px`);
  r.setProperty('--imm-active-scale', (immActScale / 100).toFixed(2));
  r.setProperty('--imm-align', immAlign);
  localStorage.setItem('attune_imm_zoom', String(immZoom));
  localStorage.setItem('attune_imm_scale', String(immScale));
  localStorage.setItem('soundtrack_imm_font', String(immFontSize));
  localStorage.setItem('attune_imm_gap', String(immLineGap));
  localStorage.setItem('attune_imm_act_scale', String(immActScale));
  localStorage.setItem('attune_imm_align', immAlign);
  if ($('#immZoomRange')) { $('#immZoomRange').value = immZoom; $('#immZoomVal').textContent = `${immZoom}%`; }
  if ($('#immScaleRange')) { $('#immScaleRange').value = immScale; $('#immScaleVal').textContent = `${immScale}%`; }
  if ($('#immFontRange')) { $('#immFontRange').value = immFontSize; $('#immFontVal').textContent = `${immFontSize}px`; }
  if ($('#immGapRange')) { $('#immGapRange').value = immLineGap; $('#immGapVal').textContent = `${immLineGap}px`; }
  if ($('#immActScaleRange')) { $('#immActScaleRange').value = immActScale; $('#immActScaleVal').textContent = `${(immActScale / 100).toFixed(2)}x`; }
  $$('#immAlignTabs [data-imm-align]').forEach(b => b.classList.toggle('active', b.dataset.immAlign === immAlign));
  $$('#immStyleTabs [data-imm-style]').forEach(b => b.classList.toggle('active', b.dataset.immStyle === vinylStyle));
  if ($('#immTuneBubblesChk')) $('#immTuneBubblesChk').checked = immBubblesOn;
}

if ($('#immTuneBtn')) {
  $('#immTuneBtn').onclick = (e) => {
    e.stopPropagation();
    const pop = $('#immTuningPop');
    const wasOpen = !pop.hidden;
    closeAllMenus();
    if (!wasOpen) { applyImmTuning(); pop.hidden = false; }
  };
}
if ($('#immTuningPop')) $('#immTuningPop').addEventListener('click', (e) => e.stopPropagation());
if ($('#immZoomRange')) $('#immZoomRange').oninput = () => { immZoom = Number($('#immZoomRange').value); applyImmTuning(); };
if ($('#immScaleRange')) $('#immScaleRange').oninput = () => { immScale = Number($('#immScaleRange').value); applyImmTuning(); };
if ($('#immFontRange')) $('#immFontRange').oninput = () => { immFontSize = Number($('#immFontRange').value); applyImmTuning(); };
if ($('#immGapRange')) $('#immGapRange').oninput = () => { immLineGap = Number($('#immGapRange').value); applyImmTuning(); };
if ($('#immActScaleRange')) $('#immActScaleRange').oninput = () => { immActScale = Number($('#immActScaleRange').value); applyImmTuning(); };
$$('#immAlignTabs [data-imm-align]').forEach(b => { b.onclick = () => { immAlign = b.dataset.immAlign; applyImmTuning(); }; });
$$('#immStyleTabs [data-imm-style]').forEach(b => { b.onclick = () => { vinylStyle = b.dataset.immStyle; localStorage.setItem('soundtrack_vinyl_style', vinylStyle); applyVinylStyle(); applyImmTuning(); }; });
if ($('#immTuneBubblesChk')) $('#immTuneBubblesChk').onchange = () => { if ($('#immTuneBubblesChk').checked !== immBubblesOn) toggleImmBubbles(); };
if ($('#immTuneResetBtn')) {
  $('#immTuneResetBtn').onclick = () => {
    immZoom = 100; immScale = 100; immFontSize = 22; immLineGap = 12; immActScale = 118; immAlign = 'left';
    applyImmTuning(); toast('沉浸排版已恢复默认');
  };
}

/* ---------------- Silky Slow-Drift Floating Hot-Comment Bubbles ---------------- */
let immBubblesOn = localStorage.getItem('attune_imm_bubbles') !== 'false';
let immBubbleSpeed = localStorage.getItem('attune_imm_bubble_speed') || 'calm';
if (!['slow', 'calm', 'normal'].includes(immBubbleSpeed)) immBubbleSpeed = 'calm';
let immBubblePool = [];
let immBubbleCursor = 0;
let immBubbleTimer = null;
let immBubbleTrackKey = '';
let immBubbleHovered = false;
let fakeLikedBubbles = new Set();
try { fakeLikedBubbles = new Set(JSON.parse(localStorage.getItem('attune_fake_likes') || '[]')); } catch {}
let userLocalBubbles = {};
try { userLocalBubbles = JSON.parse(localStorage.getItem('attune_user_bubbles') || '{}') || {}; } catch {}

function applyImmBubblesState() {
  const ov = $('#immersiveOverlay');
  if (ov) ov.setAttribute('data-bubbles', immBubblesOn ? 'on' : 'off');
  const btn = $('#immBubblesBtn');
  if (btn) {
    btn.classList.toggle('on', immBubblesOn);
    btn.title = immBubblesOn ? '关闭高赞热评浮现气泡（歌词将居中右移）' : '开启高赞热评浮现气泡';
  }
  if ($('#immTuneBubblesChk')) $('#immTuneBubblesChk').checked = immBubblesOn;
  $$('#immBubbleSpeedTabs [data-bspeed]').forEach(b => b.classList.toggle('active', b.dataset.bspeed === immBubbleSpeed));
}
applyImmBubblesState();
applyImmTuning();

$$('#immBubbleSpeedTabs [data-bspeed]').forEach(b => {
  b.onclick = () => {
    immBubbleSpeed = b.dataset.bspeed || 'calm';
    localStorage.setItem('attune_imm_bubble_speed', immBubbleSpeed);
    applyImmBubblesState();
    const labels = { slow: '慢读（约 11 秒/条）', calm: '舒缓（约 8 秒/条）', normal: '标准（约 5.5 秒/条）' };
    toast(`热评浮现速度：${labels[immBubbleSpeed] || '舒缓'}`);
    if (immBubblesOn && !$('#immersiveOverlay').hidden) scheduleNextImmBubble(2200);
  };
});

function stopImmBubbleCycle() {
  if (immBubbleTimer) { clearTimeout(immBubbleTimer); immBubbleTimer = null; }
}

function computeBubbleDwellMs(item) {
  const baseMap = { slow: 10500, calm: 7500, normal: 5200 };
  const base = baseMap[immBubbleSpeed] || 7500;
  const len = String((item && item.content) || '').length;
  // Dynamically add reading time for longer comments so nothing ever flashes past unreadable!
  return Math.min(16500, base + Math.min(5000, Math.round(len * 85)));
}

function bubbleIdFor(c) {
  return `${c.user || ''}::${String(c.content || '').slice(0, 28)}`;
}

function createImmBubbleSlot(c, isSelf = false) {
  const bid = bubbleIdFor(c);
  const isLiked = fakeLikedBubbles.has(bid);
  const baseLikes = Number(c.liked_count || 0) + (isLiked ? 1 : 0);
  const fmtLikes = (n) => n >= 10000 ? `${(n / 10000).toFixed(1)}万` : String(n);
  const av = c.avatar ? `<img src="/api/cover-url?u=${encodeURIComponent(c.avatar)}" alt="" loading="lazy">` : '';
  const slot = document.createElement('div');
  slot.className = 'imm-bubble-slot entering';
  const el = document.createElement('div');
  el.className = 'imm-bubble' + (isSelf ? ' self-bubble' : '');
  el.innerHTML = `
    <div class="imm-b-text" title="轻点点赞热评">${esc(c.content)}</div>
    <div class="imm-b-meta">
      <span class="imm-b-user">${av}<span>${esc(c.user || '此刻听歌')}</span></span>
      <button type="button" class="imm-b-like-btn ${isLiked ? 'liked' : ''}" title="点个赞">
        ${SVG.heart}<span class="like-num">${fmtLikes(baseLikes)}</span>
      </button>
    </div>`;
  const likeBtn = el.querySelector('.imm-b-like-btn');
  const triggerBubbleLike = (ev) => {
    ev.stopPropagation();
    const nowLiked = !fakeLikedBubbles.has(bid);
    if (nowLiked) fakeLikedBubbles.add(bid); else fakeLikedBubbles.delete(bid);
    try { localStorage.setItem('attune_fake_likes', JSON.stringify([...fakeLikedBubbles].slice(-200))); } catch {}
    likeBtn.classList.toggle('liked', nowLiked);
    likeBtn.querySelector('.like-num').textContent = fmtLikes(Number(c.liked_count || 0) + (nowLiked ? 1 : 0));
    // Tactile jiggle + heart pulse right in place (NEVER exits fullscreen!)
    el.classList.remove('jiggle-like');
    void el.offsetWidth;
    el.classList.add('jiggle-like');
    if (nowLiked) {
      const sp = document.createElement('span');
      sp.className = 'imm-like-spark';
      sp.textContent = '+1';
      likeBtn.appendChild(sp);
      setTimeout(() => sp.remove(), 750);
      const hb = document.createElement('span');
      hb.className = 'imm-heart-burst';
      hb.innerHTML = SVG.heartFill;
      el.appendChild(hb);
      setTimeout(() => hb.remove(), 760);
    }
  };
  el.onclick = triggerBubbleLike;
  likeBtn.onclick = triggerBubbleLike;
  slot.appendChild(el);
  return slot;
}

function pushPrevImmBubble() {
  const track = $('#immBubblesTrack');
  const ov = $('#immersiveOverlay');
  if (!track || !ov || !immBubblesOn || !immBubblePool.length) return null;
  const n = immBubblePool.length;
  immBubbleCursor = ((immBubbleCursor - 4) % n + n) % n;
  const item = immBubblePool[immBubbleCursor];
  immBubbleCursor = (immBubbleCursor + 3) % n;
  if (!item) return null;
  const existing = [...track.querySelectorAll('.imm-bubble-slot:not(.leaving)')];
  if (existing.length >= 3) {
    const last = existing[existing.length - 1];
    const h = last.getBoundingClientRect().height;
    last.style.height = `${h}px`;
    void last.offsetHeight;
    last.classList.add('leaving');
    setTimeout(() => last.remove(), 940);
  }
  const slot = createImmBubbleSlot(item, false);
  track.insertBefore(slot, track.firstChild);
  requestAnimationFrame(() => requestAnimationFrame(() => slot.classList.remove('entering')));
  return item;
}

function pushOneImmBubble(customComment = null, isSelf = false) {
  const track = $('#immBubblesTrack');
  const ov = $('#immersiveOverlay');
  if (!track || !ov || !immBubblesOn) return null;
  const item = customComment || (immBubblePool.length ? immBubblePool[immBubbleCursor++ % immBubblePool.length] : null);
  if (!item) return null;
  ov.setAttribute('data-bubbles-empty', 'false');

  // Zero-jump silky collapse of oldest bubble before removal!
  const existing = [...track.querySelectorAll('.imm-bubble-slot:not(.leaving)')];
  if (existing.length >= 3) {
    const oldest = existing[0];
    const h = oldest.getBoundingClientRect().height;
    oldest.style.height = `${h}px`;
    void oldest.offsetHeight;
    oldest.classList.add('leaving');
    setTimeout(() => oldest.remove(), 980);
  }

  const slot = createImmBubbleSlot(item, isSelf);
  track.appendChild(slot);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => slot.classList.remove('entering'));
  });
  return item;
}

function scheduleNextImmBubble(delayMs) {
  stopImmBubbleCycle();
  if (!immBubblePool.length || immBubblePool.length <= 1) return;
  const expectedKey = immBubbleTrackKey;
  immBubbleTimer = setTimeout(() => {
    if (immBubbleTrackKey !== expectedKey || $('#immersiveOverlay').hidden || !immBubblesOn) return;
    if (immBubbleHovered) {
      scheduleNextImmBubble(1600);
      return;
    }
    const pushed = pushOneImmBubble();
    scheduleNextImmBubble(computeBubbleDwellMs(pushed));
  }, delayMs);
}

if ($('#immQuickCmtForm')) {
  $('#immQuickCmtForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = $('#immQuickCmtInput');
    const txt = (inp && inp.value || '').trim();
    if (!txt) return;
    const cur = currentTrack();
    if (!cur || !cur.song_name) { toast('请先播放一首歌曲再写评论'); return; }
    inp.value = '';
    try {
      await submitPersonalListeningComment(cur, txt);
      toast('已归入「我的评论」手札（评论时间与听歌时刻已记录）');
    } catch {
      toast('保存评论失败，请重试');
    }
  });
  $('#immQuickCmtForm').addEventListener('click', (e) => e.stopPropagation());
}

async function refreshImmBubblesForTrack(track) {
  stopImmBubbleCycle();
  const ov = $('#immersiveOverlay');
  const box = $('#immBubblesTrack');
  if (box) box.innerHTML = '';
  if (!track || !track.song_name || !immBubblesOn || !ov || ov.hidden) {
    if (ov && !immBubblesOn) ov.setAttribute('data-bubbles-empty', 'false');
    return;
  }
  const key = commentKey(track);
  immBubbleTrackKey = key;
  ov.setAttribute('data-bubbles-empty', 'true');
  const data = await requestComments(track).catch(()=>({}));
  if (immBubbleTrackKey !== key || key !== commentKey(track) || !immBubblesOn || ov.hidden) return;
  const hot = [...(data.hot_comments || []), ...(data.latest_comments || [])]
    .filter(c => c && c.content && String(c.content).trim().length >= 4)
    .sort((a, b) => (b.liked_count || 0) - (a.liked_count || 0))
    .slice(0, 24);
  // Strict Daily Separation: Immersive floating bubbles show ONLY online netizens' hot comments!
  immBubblePool = [...(hot || [])];
  immBubbleCursor = 0;
  if (!immBubblePool.length) {
    ov.setAttribute('data-bubbles-empty', 'true');
    return;
  }
  ov.setAttribute('data-bubbles-empty', 'false');
  const first = pushOneImmBubble(null, false);
  if (immBubblePool.length > 1) {
    scheduleNextImmBubble(Math.min(5200, Math.round(computeBubbleDwellMs(first) * 0.55)));
  }
}

if ($('#immBubblesStage')) {
  $('#immBubblesStage').addEventListener('mouseenter', () => { immBubbleHovered = true; });
  $('#immBubblesStage').addEventListener('mouseleave', () => {
    immBubbleHovered = false;
    if (immBubblesOn && !$('#immersiveOverlay').hidden && immBubblePool.length > 1 && !immBubbleTimer) {
      scheduleNextImmBubble(2600);
    }
  });
  let bubbleWheelCool = 0;
  $('#immBubblesStage').addEventListener('wheel', (e) => {
    if (!immBubblesOn || immBubblePool.length <= 1) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && Math.abs(e.deltaY) > 12) {
      e.preventDefault();
      e.stopPropagation();
      const now = Date.now();
      if (now - bubbleWheelCool < 360) return;
      bubbleWheelCool = now;
      stopImmBubbleCycle();
      if (e.deltaY > 0) pushOneImmBubble();
      else pushPrevImmBubble();
      scheduleNextImmBubble(computeBubbleDwellMs(null));
    }
  }, { passive: false });
}

function toggleImmBubbles() {
  immBubblesOn = !immBubblesOn;
  localStorage.setItem('attune_imm_bubbles', String(immBubblesOn));
  applyImmBubblesState();
  if (immBubblesOn) {
    refreshImmBubblesForTrack(currentTrack());
    toast('已开启高赞热评浮现气泡');
  } else {
    stopImmBubbleCycle();
    toast('已关闭热评气泡，歌词已自动居中舒展');
  }
}
if ($('#immBubblesBtn')) $('#immBubblesBtn').onclick = (e) => { e.stopPropagation(); toggleImmBubbles(); };

function triggerImmSwipeVisual(dir) {
  const leftEl = $('.immersive-left');
  if (!leftEl) return;
  const cls = dir === 'next' ? 'swipe-next' : 'swipe-prev';
  leftEl.classList.remove('swipe-next', 'swipe-prev');
  void leftEl.offsetWidth;
  leftEl.classList.add(cls);
}

// Trackpad horizontal swipe & Touch swipe in Immersive Mode to switch Prev / Next track!
let immWheelCool = 0;
$('#immersiveOverlay').addEventListener('wheel', (e) => {
  if ($('#immersiveOverlay').hidden) return;
  if (Math.abs(e.deltaX) > 38 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.6) {
    const now = Date.now();
    if (now - immWheelCool < 750) return;
    immWheelCool = now;
    e.preventDefault();
    consecutiveErrors = 0;
    if (e.deltaX > 0) { triggerImmSwipeVisual('next'); playNext(false); }
    else { triggerImmSwipeVisual('prev'); playPrev(); }
  }
}, { passive: false });

// Touch layout for phones using the desktop server over LAN.
function setPhoneStage(page) {
  const stage = $('#immersiveOverlay');
  stage.dataset.page = page;
  $$('[data-stage-page]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.stagePage === page)));
  $$('[data-stage-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.stageMode === activeRecMode)));
  if (page === 'lyrics') requestAnimationFrame(() => syncLyricScroll(true));
}
$$('[data-stage-page]').forEach(b => { b.onclick = () => setPhoneStage(b.dataset.stagePage); });
$$('[data-stage-mode]').forEach(b => {
  b.onclick = () => {
    closeImmersive();
    $('#recModeTabs [data-recmode="' + b.dataset.stageMode + '"]').click();
    switchView('discover');
  };
});
let immTouch = null;
$('#immersiveOverlay').addEventListener('touchstart', e => {
  immTouch = null;
  if (e.touches.length !== 1 || e.target.closest('button, input, select, form, .imm-tuning-pop, .ctx-menu, .imm-bubbles-track')) return;
  const p = e.touches[0];
  immTouch = {x:p.clientX, y:p.clientY, time:performance.now(), id:p.identifier};
}, {passive:true});
$('#immersiveOverlay').addEventListener('touchcancel', () => { immTouch = null; });
$('#immersiveOverlay').addEventListener('touchend', e => {
  const start = immTouch, end = e.changedTouches[0];
  immTouch = null;
  if (!start || !end || end.identifier !== start.id || performance.now() - start.time > 900) return;
  const dx = end.clientX - start.x, dy = end.clientY - start.y;
  const horizontal = Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4;
  let next;
  if (window.innerWidth <= 720) {
    const page = $('#immersiveOverlay').dataset.page;
    if (horizontal) {
      if (page === 'art') setPhoneStage(dx < 0 ? 'lyrics' : 'modes');
      else if ((page === 'lyrics') === (dx > 0)) setPhoneStage('art');
      return;
    }
    if (page !== 'art' || Math.abs(dy) < 64 || Math.abs(dy) < Math.abs(dx) * 1.45) return;
    next = dy < 0;
  } else {
    if (!horizontal) return;
    next = dx < 0;
  }
  consecutiveErrors = 0;
  triggerImmSwipeVisual(next ? 'next' : 'prev');
  if (next) playNext(false);
  else playPrev();
}, {passive:true});

function openImmersive() {
  if (!currentTrack()) { toast('请先播放一首歌曲'); return; }
  if (!$('#prefsModal').hidden) closePreferences();
  const ov = $('#immersiveOverlay');
  setPhoneStage('art');
  const fx = $('#fxCanvas');
  if (fx && ov && fx.parentElement !== ov) {
    ov.insertBefore(fx, $('#immersiveTopbar'));
  }
  ov.hidden = false;
  document.body.classList.add('immersive-active');
  if (window.AttuneFX) {
    window.AttuneFX.setScope('player');
    syncFxUI();
  }
  applyImmBubblesState();
  applyImmTuning();
  setImmersiveHud(false, false);
  syncLyricScroll(true);
  refreshImmBubblesForTrack(currentTrack());
}

function closeImmersive() {
  clearTimeout(immIdleTimer);
  stopImmBubbleCycle();
  const ov = $('#immersiveOverlay');
  const fx = $('#fxCanvas');
  const wp = $('#appWallpaper');
  if (fx && wp && fx.parentElement === ov) {
    wp.insertAdjacentElement('afterend', fx);
  }
  ov.hidden = true;
  document.body.classList.remove('immersive-active', 'immersive-player-hidden');
  if (window.AttuneFX) {
    window.AttuneFX.setScope('app');
    syncFxUI();
  }
  closeAllMenus();
}

$('#immersiveBtn').onclick = openImmersive;
// Bottom player bar cover: SINGLE-CLICK opens Full-Screen Immersive Player!
// Side dock cover & song list covers: DOUBLE-CLICK opens Full-Screen Immersive Player!
$('#npCover').onclick = () => {
  if (isMiniPlayerMode) { postNative({ type: 'toggleMiniMode' }); return; }
  if (!$('#immersiveOverlay').hidden) { closeImmersive(); return; }
  openImmersive();
};
if ($('#dockNowCover')) {
  $('#dockNowCover').title = '双击进入全屏沉浸播放 (F)';
  $('#dockNowCover').ondblclick = () => openImmersive();
}
$('#immersiveCollapseBtn').onclick = closeImmersive;
$('#immersiveTopbar').addEventListener('focusin', () => setImmersiveHud(true, immPlayerVisible));
$('#immersiveTopbar').addEventListener('focusout', scheduleImmersiveAutoHide);

document.addEventListener('mousemove', (e) => {
  if ($('#immersiveOverlay').hidden) return;
  const nearTop = e.clientY <= 115 || !!$('#immersiveTopbar').querySelector(':focus-visible');
  const nearBottom = e.clientY >= window.innerHeight - 130;
  setImmersiveHud(nearTop, nearBottom);
  scheduleImmersiveAutoHide();
});

// Require TRIPLE-CLICK on blank area to exit Full-Screen Immersive Player (zero accidental exits!)
let immBlankTapCount = 0;
let immBlankTapTimer = null;
$('#immersiveOverlay').addEventListener('click', (e) => {
  if (e.target.closest('button, input, form, .lr, .ctx-menu, .imm-tuning-pop, .vinyl-stage, .imm-bubble')) return;
  if (!$('#immTuningPop').hidden || ($('#immLyricPop') && !$('#immLyricPop').hidden) || ($('#immFxPop') && !$('#immFxPop').hidden)) {
    closeAllMenus();
    return;
  }
  immBlankTapCount += 1;
  clearTimeout(immBlankTapTimer);
  if (immBlankTapCount >= 3) {
    immBlankTapCount = 0;
    closeImmersive();
    return;
  }
  immBlankTapTimer = setTimeout(() => {
    if (immBlankTapCount === 1) {
      const anyVisible = immHudVisible || immPlayerVisible;
      setImmersiveHud(!anyVisible, !anyVisible);
      if (!anyVisible) scheduleImmersiveAutoHide();
    }
    immBlankTapCount = 0;
  }, 420);
});

function cyclePoeticFx() {
  if (!window.AttuneFX) return;
  const modes = window.AttuneFX.MODES;
  const curIdx = modes.findIndex(m => m.id === window.AttuneFX.getMode());
  const next = modes[(curIdx + 1) % modes.length];
  window.AttuneFX.setMode(next.id);
  syncFxUI();
  toast(next.id === 'off' ? '已关闭背景场景' : `背景场景 · ${next.name}`);
}

$('#vinylStage').onclick = (e) => {
  e.stopPropagation();
  $('#playBtn').click();
};

$('#immMoreBtn').onclick = (e) => {
  e.stopPropagation();
  const menu = $('#immMoreMenu');
  if (!menu.hidden) { menu.hidden = true; return; }
  closeAllMenus();
  const cur = currentTrack();
  const items = [
    { icon: SVG.disc,    label: vinylStyle === 'vinyl' ? '切换为大专辑封面' : '切换为旋转黑胶唱片', action: () => { vinylStyle = vinylStyle === 'vinyl' ? 'cover' : 'vinyl'; localStorage.setItem('soundtrack_vinyl_style', vinylStyle); applyVinylStyle(); } },
    { icon: SVG.sliders, label: '高清壁纸', action: () => window.AttuneGallery.open() },
    { sep: true },
    { icon: SVG.comment, label: '查看 / 下载歌曲热评', action: () => { closeImmersive(); setDock(true, 'comments'); if (cur) loadCommentsForTrack(cur); } },
    { icon: SVG.swap,    label: '切换音源 / 无损版本', action: () => openAlternativesModal() },
    { icon: SVG.sliders, label: '均衡器与倍速设置', action: () => { $('#eqModal').hidden = false; } },
    { icon: SVG.sliders, label: '偏好设置与外观…', action: () => openPreferences('appearance') },
  ];
  menu.innerHTML = buildMenuHTML(items);
  menu.querySelectorAll('.ctx-item').forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const it = items[Number(btn.dataset.midx)];
      closeAllMenus();
      it && it.action && it.action();
    };
  });
  const r = e.currentTarget.getBoundingClientRect();
  menu.hidden = false;
  const mRect = menu.getBoundingClientRect();
  positionMenu(menu, r.right - mRect.width, r.bottom + 8);
};

/* ------------------------------------------------------------------ */
/* 10-Band Web Audio Equalizer & Playback Speed                        */
/* ------------------------------------------------------------------ */
function initEqUI() {
  const presetsWrap = $('#eqPresets');
  presetsWrap.innerHTML = '';
  EQ_PRESETS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'eq-preset-btn'; b.dataset.preset = p.id; b.textContent = p.label;
    b.onclick = () => {
      eqGains = p.gains.slice(); eqEnabled = true; $('#eqEnableChk').checked = true;
      applyEqToFilters(); syncEqSlidersUI(); saveEqState();
      toast(`已应用音效：${p.label}`);
    };
    presetsWrap.appendChild(b);
  });

  const slidersWrap = $('#eqSliders');
  slidersWrap.innerHTML = '';
  EQ_BANDS.forEach((_, i) => {
    const col = document.createElement('div');
    col.className = 'eq-band';
    col.innerHTML = `
      <span class="eq-db" id="eqDb${i}">0</span>
      <input type="range" class="eq-range" id="eqRange${i}" min="-12" max="12" step="1" value="${eqGains[i]}">
      <span class="eq-freq">${EQ_LABELS[i]}</span>`;
    col.querySelector('input').addEventListener('input', (e) => {
      eqGains[i] = Number(e.target.value);
      eqEnabled = true;
      $('#eqEnableChk').checked = true;
      applyEqToFilters(); syncEqSlidersUI(); saveEqState();
    });
    slidersWrap.appendChild(col);
  });

  $('#eqEnableChk').checked = eqEnabled;
  $('#eqEnableChk').onchange = () => { eqEnabled = $('#eqEnableChk').checked; applyEqToFilters(); saveEqState(); syncEqBtnState(); };
  $$('.speed-btn').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.speed) === playbackSpeed);
    btn.onclick = () => {
      playbackSpeed = Number(btn.dataset.speed);
      audio.playbackRate = playbackSpeed;
      localStorage.setItem('soundtrack_speed', String(playbackSpeed));
      syncPlayQualityUI();
      $$('.speed-btn').forEach(b => b.classList.toggle('active', b === btn));
      syncEqBtnState();
      pushNativeLyric(true);
      toast(`播放倍速：${playbackSpeed}x`);
    };
  });
  syncEqSlidersUI();
}

function syncEqSlidersUI() {
  EQ_BANDS.forEach((_, i) => {
    const v = eqGains[i] || 0;
    const inp = $(`#eqRange${i}`), lbl = $(`#eqDb${i}`);
    if (inp) inp.value = v;
    if (lbl) lbl.textContent = v > 0 ? `+${v}` : String(v);
  });
  $$('.eq-preset-btn').forEach(btn => {
    const p = EQ_PRESETS.find(x => x.id === btn.dataset.preset);
    btn.classList.toggle('active', Boolean(p && p.gains.every((g, idx) => g === eqGains[idx])));
  });
  syncEqBtnState();
}

function syncEqBtnState() {
  updateMoreDot();
}
function saveEqState() {
  localStorage.setItem('soundtrack_eq_enabled', String(eqEnabled));
  localStorage.setItem('soundtrack_eq_gains', JSON.stringify(eqGains));
}
function applyEqToFilters() {
  if (!srcNode) {
    if (mediaTrack) prepareAudioOutput();
    return;
  }
  refreshEqPath();
  syncSpectrumTap();
  syncPlayQualityUI();
}

function getRealPlaybackTime() {
  if (pendingSwitch) return pendingSwitch.resumeAt;
  if (mediaTrack !== currentTrack()) return 0;
  return audio.currentTime || 0;
}

$('#eqModalClose').onclick = () => { $('#eqModal').hidden = true; };
$('#eqModalDone').onclick = () => { $('#eqModal').hidden = true; };
$('#eqModal').addEventListener('click', (e) => { if (e.target.id === 'eqModal') $('#eqModal').hidden = true; });
$('#eqResetBtn').onclick = () => {
  eqGains = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  applyEqToFilters(); syncEqSlidersUI(); saveEqState();
  toast('均衡器已重置为原声平直');
};

/* ------------------------------------------------------------------ */
/* Alternate Source Switcher                                           */
/* ------------------------------------------------------------------ */
async function openAlternativesModal(targetTrack = null) {
  const target = targetTrack || currentTrack();
  if (!target) { toast('请先选择一首歌曲'); return; }
  const isCurrent = currentTrack() && currentTrack().track_id === target.track_id;
  const modalRequest = ++altRequestId;
  const originalTrack = currentTrack();

  $('#altModalTitle').textContent = `切换音源 · ${target.song_name}`;
  $('#altModalSub').textContent = `艺人：${target.singers} · 正在跨平台搜寻可用无损与高清版本…`;
  $('#altModalList').innerHTML = `<div class="loading-row"><span class="spin"></span> 检索中…</div>`;
  $('#altModal').hidden = false;

  try {
    const data = await fetch('/api/alternatives', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        song_name: target.song_name,
        singers: target.singers,
        duration_sec: target.duration_sec || 0,
        duration: target.duration || '',
        track_id: target.track_id,
      }),
    }).then(r => r.json());
    if (modalRequest !== altRequestId) return;
    const alts = data.alternatives || [];
    const mergedPre = (target._merged_sources || []).filter(m => m && m.token && !alts.some(a => a.source_id === m.source_id && a.ext === m.ext));
    const alternate = t => Number(!!t.version_tag && t.version_tag !== '正式原版');
    const combinedAlts = [...mergedPre, ...alts].sort((a, b) => alternate(a) - alternate(b) || compareSearchSources(a, b));
    const wrap = $('#altModalList');
    wrap.innerHTML = '';
    if (!combinedAlts.length) {
      wrap.innerHTML = '<div class="loading-row">暂未找到其他可用版本</div>';
      return;
    }
    $('#altModalSub').textContent = `优先显示网易云、QQ、汽水和酷狗的正式版本，共 ${combinedAlts.length} 个可播版本`;
    combinedAlts.forEach(alt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'alt-item';
      const vtag = alt.version_tag && alt.version_tag !== '正式原版'
        ? `<span class="alt-tag">${esc(alt.version_tag)}</span>`
        : '';
      btn.innerHTML = `
        <div class="alt-main">
          <div class="alt-title">${esc(alt.song_name)} — ${esc(alt.singers)}</div>
          <div class="alt-meta">${esc(cleanAlbum(alt.album))} · ${esc(cleanDur(alt.duration, alt.duration_sec))}</div>
        </div>
        <div class="alt-badges">
          ${vtag}
          <span class="alt-tag ${verifiedLossless(alt) ? 'lossless' : ''}">${esc(streamDescription(alt))}</span>
          ${alt.file_size ? `<span class="alt-tag">${esc(alt.file_size)}</span>` : ''}
          <span class="alt-tag">${sourceEmblem(alt.source_label || alt.source, false)}${esc(alt.source_label || alt.source)}</span>
        </div>`;
      btn.onclick = () => {
        $('#altModal').hidden = true;
        if (isCurrent) {
          if (originalTrack !== currentTrack()) { toast('播放曲目已变化，请重新选择音源'); return; }
          ++switchRequestId;
          switchStream(originalTrack, { ...alt, _manualSource: true });
        } else {
          startQueueFromList([{ ...alt, _manualSource: true }], 0, null, 0, target);
        }
      };
      wrap.appendChild(btn);
    });
  } catch {
    if (modalRequest !== altRequestId) return;
    $('#altModalList').innerHTML = '<div class="loading-row">检索备用音源失败，请重试</div>';
  }
}

$('#altModalClose').onclick = () => { $('#altModal').hidden = true; };
$('#altModal').addEventListener('click', (e) => { if (e.target.id === 'altModal') $('#altModal').hidden = true; });

/* ------------------------------------------------------------------ */
/* Independent Play Queue & Separate Shuffle / Repeat Controls         */
/* ------------------------------------------------------------------ */
function currentTrack() {
  if (queueIndex < 0 || queueIndex >= playQueue.length) return null;
  return playQueue[queueIndex];
}

function captureImportSnapshot(contextId) {
  if (activeView !== 'import' || $('#importResultsWrap')?.hidden || !importResults.length) return null;
  return {
    tracks: importResults.map(x => ({ ...x })),
    plName: $('#importPlName')?.textContent || (importPlaylistMeta && importPlaylistMeta.name) || '歌单详情',
    contextId: contextId || 'import',
  };
}

function queueSource(contextId, source) {
  const context = String(contextId || '');
  const playlistId = context.startsWith('playlist:') ? context.slice(9) : source?._playlist_id;
  if (playlistId) return { view: 'playlist', playlistId };
  if (context.startsWith('import:') || (!context && importResults.includes(source))) {
    const snapshot = captureImportSnapshot(contextId || `import:${activeImportId}`);
    if (snapshot) return { view: 'import', importSnapshot: snapshot };
  }
  const kind = context.split(':')[0];
  const view = ['search', 'charts', 'history', 'local'].includes(kind) ? kind :
    ['daily', 'rediscover', 'radio', 'roam'].includes(kind) ? 'discover' :
    ['playlist', 'import'].includes(activeView) ? null : activeView;
  return view === 'charts' ? { view, chartCategory, chartPlatform: chartPlatformFilter } : { view };
}

function queuedTrack(track, origin, source = track) {
  const copy = { ...track };
  queueOrigins.set(copy, { ...origin, trackId: source.track_id || '', dlKey: trackDlKey(source) });
  return copy;
}

function startQueueFromList(list, index, contextId = null, position = 0, originalTrack = null) {
  queueContextId = contextId;
  queueOrigin = queueSource(contextId, originalTrack || list[index]);
  playQueue = list.map(t => queuedTrack(t, queueOrigin, originalTrack || t));
  shuffleHistory = [];
  plannedShuffle = [];
  queuedNext = null;
  consecutiveErrors = 0;
  playAtIndex(index,position);
}

// Search and import can still be streaming results after playback starts.
// Replan only when a newly arrived item can fill an upcoming slot.
function appendQueuedTracks(tracks) {
  const needsAhead = shuffleOn ? playQueue.length <= QUEUE_LOOKAHEAD : playQueue.length - queueIndex <= QUEUE_LOOKAHEAD;
  playQueue.push(...tracks.map(t => queuedTrack(t, queueOrigin)));
  if (needsAhead && !audio.paused) schedulePrefetchNext();
  renderQueue();
}

// Match the original recording before considering the normalized title/artist.
// A position in a filtered, shuffled or reordered list is not a stable identity.
function locateTrackIndex(tracks, id, key) {
  const exact = id ? tracks.findIndex(t => t.track_id === id) : -1;
  if (exact >= 0 || !key || key.endsWith('::')) return exact;
  const index = tracks.findIndex(t => trackDlKey(t) === key);
  return index >= 0 && !tracks.some((t, i) => i !== index && trackDlKey(t) === key) ? index : -1;
}

async function locatePlaylist(id, key, playlistId, valid) {
  async function read(pid) {
    const res = await fetch(`/api/playlists/${encodeURIComponent(pid)}`);
    if (res.status === 404) return null;
    const pl = await res.json();
    if (!pl || pl.error || pl.id !== pid || !Array.isArray(pl.tracks)) return null;
    const index = locateTrackIndex(pl.tracks, id, key);
    return index < 0 ? null : { pl, index };
  }
  if (playlistId) {
    const hit = await read(playlistId);
    if (hit || !valid()) return hit;
  }

  // The sidebar only carries counts. For a moved track or a legacy session
  // without a list ID, check the local library once and never guess among ties.
  const { playlists: library } = await fetch('/api/playlists/export').then(r => r.json());
  if (!valid() || !Array.isArray(library)) return null;
  const candidates = library.filter(p => p?.id && p.id !== playlistId && Array.isArray(p.tracks));
  const exact = id ? candidates.filter(p => p.tracks.some(t => t.track_id === id)) : [];
  const matches = exact.length ? exact : candidates.filter(p => key && p.tracks.some(t => trackDlKey(t) === key));
  return matches.length === 1 ? read(matches[0].id) : null;
}

async function locateCurrentPlayingInMain() {
  const cur = currentTrack();
  if (!cur) { toast('当前没有正在播放的歌曲'); return; }
  if (!$('#immersiveOverlay').hidden) closeImmersive();
  const orig = queueOrigins.get(cur);
  const id = orig?.trackId || cur.track_id;
  const key = orig?.dlKey || trackDlKey(cur);
  const playlistId = orig?.playlistId || cur._playlist_id;
  let request = ++locateRequest;
  const valid = () => request === locateRequest && currentTrack() === cur;
  function navigate(view, pid) {
    switchView(view, pid);
    request = locateRequest;
  }
  function showQueue(message = '当前列表中未找到这首歌') {
    if (!valid()) return;
    setDock(true, 'queue');
    $('#queueList .q-item.playing')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast(message + '，已定位到待播队列');
  }
  function highlight(row) {
    if (!valid()) return;
    if (!row || row.closest('[hidden]')) { showQueue(); return; }
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    row.classList.remove('locate-pulse');
    void row.offsetWidth;
    row.classList.add('locate-pulse', 'playing');
    setTimeout(() => row.classList.remove('locate-pulse'), 1600);
  }

  // A copy of this song in History or a different open playlist must never
  // intercept a request to return to the list that actually started playback.
  if (playlistId || (!orig && !cur.is_local)) {
    try {
      const hit = await locatePlaylist(id, key, playlistId, valid);
      if (!valid()) return;
      if (!hit) { showQueue(playlistId ? '原歌单已删除或曲目已移出' : '未能确认原歌单'); return; }
      ++playlistRequest;
      navigate('playlist', hit.pl.id);
      renderPlaylistDetail(hit.pl);
      const grid = playlistViewMode === 'grid';
      highlight($(grid ? '#plGrid' : '#plResults').children[hit.index]);
    } catch {
      showQueue('暂时无法读取歌单');
    }
    return;
  }
  const snap = orig?.importSnapshot;
  if (snap?.tracks?.length) {
    const index = locateTrackIndex(snap.tracks, id, key);
    if (index < 0) { showQueue(); return; }
    const live = snap.contextId === `import:${activeImportId}`;
    if (!live && importAbortCtrl) $('#importCancelBtn').click();
    navigate('import');
    $('#plazaGridWrap').hidden = true;
    $('#importResultsWrap').hidden = false;
    $('#importPlaceholder').hidden = true;
    $('#importHead').hidden = false;
    $('#importToolbar').hidden = false;
    $('#importBackPlazaBtn').hidden = false;
    $('#importPlName').textContent = snap.plName;
    $('#importToolbarMeta').textContent = `${snap.tracks.length} 首` + (snap.contextId ? '' : ' · 已恢复的队列片段');
    if (!live) {
      const context = `import:${++activeImportId}`;
      importPlaylistMeta = { name: snap.plName };
      importResults = snap.tracks.map(x => ({ ...x }));
      const ul = $('#importResults');
      ul.replaceChildren();
      importResults.forEach((tr, i) => ul.appendChild(createTrackRow(tr, {
        onPlay: () => { isRoamMode = false; startQueueFromList(importResults, i, context); },
      })));
    }
    highlight($('#importResults').children[index]);
    return;
  }

  function visibleRow() {
    const root = $('.view.active');
    if (!root) return null;
    const row = id && root.querySelector(`.row[data-tid="${CSS.escape(id)}"]`);
    if (row && !row.closest('[hidden]')) return row;
    if (!key || key.endsWith('::')) return null;
    const rows = [...root.querySelectorAll(`.row[data-dlkey="${CSS.escape(key)}"]`)].filter(r => !r.closest('[hidden]'));
    return rows.length === 1 ? rows[0] : null;
  }
  const view = cur.is_local ? 'local' : orig?.view;
  if (!view || view === 'import' || view === 'playlist') { showQueue(); return; }
  if (view !== activeView || !visibleRow()) navigate(view);
  if (view === 'charts' && orig?.chartCategory) {
    const platform = orig.chartPlatform || 'all';
    if (chartCategory !== orig.chartCategory || chartPlatformFilter !== platform || !chartsRendered) {
      chartPlatformFilter = platform;
      if (chartCategory !== orig.chartCategory || !chartsRendered) await loadCharts(false, orig.chartCategory, true);
      else { renderChartPlatformPills(); renderChartsList(); }
      if (!valid()) return;
      rememberChartSelection();
    }
  }
  for (let i = 0; i < 10 && valid(); i++) {
    const row = visibleRow();
    if (row) { highlight(row); return; }
    await new Promise(resolve => setTimeout(resolve, 120));
  }
  showQueue();
}
if ($('#locatePlayingBtn')) $('#locatePlayingBtn').onclick = locateCurrentPlayingInMain;

function enqueueNext(track) {
  if (!playQueue.length || queueIndex < 0) {
    startQueueFromList([track], 0, null);
    toast(`开始播放《${track.song_name}》`);
    return;
  }
  const existingIdx = playQueue.findIndex(t => track.track_id ? t.track_id === track.track_id :
    recordingKey(t) === recordingKey(track));
  if (existingIdx === queueIndex) { toast(`正在播放《${track.song_name}》`); return; }
  if (existingIdx > -1) {
    playQueue.splice(existingIdx, 1);
    if (existingIdx < queueIndex) queueIndex--;
  }
  queuedNext = queuedTrack(track, queueSource(null, track));
  playQueue.splice(queueIndex + 1, 0, queuedNext);
  plannedShuffle = [];
  schedulePrefetchNext();
  renderQueue();
  saveSessionState();
  toast(`已设为下一首播放：《${track.song_name}》`);
}

function syncTransportModes() {
  $('#shuffleBtn').classList.toggle('active', shuffleOn);
  $('#shuffleBtn').setAttribute('aria-pressed', String(shuffleOn));
  $('#shuffleBtn').title = shuffleOn ? '随机播放：已开启' : '随机播放：已关闭';

  const repBtn = $('#repeatBtn');
  repBtn.classList.toggle('active', repeatMode !== 'off');
  $('#repeatOneTag').hidden = repeatMode !== 'one';
  const repLabels = { all: '列表循环', one: '单曲循环', off: '顺序播放' };
  repBtn.title = `循环模式：${repLabels[repeatMode]}`;
  repBtn.setAttribute('aria-label', repBtn.title);
  renderQueue();
}

$('#shuffleBtn').onclick = () => {
  shuffleOn = !shuffleOn;
  plannedShuffle = [];
  localStorage.setItem('soundtrack_shuffle', String(shuffleOn));
  syncTransportModes();
  schedulePrefetchNext();
  toast(shuffleOn ? '已开启随机播放' : '已关闭随机播放');
};

$('#repeatBtn').onclick = () => {
  const order = ['all', 'one', 'off'];
  repeatMode = order[(order.indexOf(repeatMode) + 1) % order.length];
  localStorage.setItem('soundtrack_repeat', repeatMode);
  syncTransportModes();
  schedulePrefetchNext();
  const labels = { all: '列表循环', one: '单曲循环', off: '顺序播放（播完停止）' };
  toast(`循环模式：${labels[repeatMode]}`);
};

function renderQueue() {
  const repLabels = { all: '列表循环', one: '单曲循环', off: '顺序播放' };
  const modeStr = `${isRoamMode ? '私人漫游 · ' : ''}${shuffleOn ? '随机 · ' : ''}${repLabels[repeatMode]}`;
  $('#queueModeSummary').textContent = `${modeStr} · ${playQueue.length} 首`;
  $('#tabQueueCount').textContent = String(playQueue.length);
  const badge = $('#queueBadge');
  badge.textContent = String(playQueue.length);
  badge.hidden = playQueue.length === 0;

  const list = $('#queueList');
  // A large playlist can change twice while resolving a single song.
  // Don't build hundreds of hidden rows before the media element can start.
  if (playQueue.length > 80 && !(openCols.utility && utilityTab === 'queue')) {
    if (!queueListDirty) list.replaceChildren();
    queueListDirty = true;
    return;
  }
  queueListDirty = false;
  const rows = document.createDocumentFragment();
  if (!playQueue.length) {
    list.innerHTML = '<li class="dl-empty">待播队列为空</li>';
    return;
  }
  playQueue.forEach((t, i) => {
    const li = document.createElement('li');
    li.className = 'q-item' + (i === queueIndex ? ' playing' : '');
    li.innerHTML = `
      <span class="q-idx">${i === queueIndex ? '▸' : i + 1}</span>
      <div class="q-meta">
        <div class="q-name">${esc(t.song_name)}</div>
        <div class="q-artist">${esc(t.singers)} · ${esc(t.source)}</div>
      </div>
      <button class="q-rm" title="移除">${SVG.x}</button>`;
    li.onclick = () => { consecutiveErrors = 0; playAtIndex(i); };
    li.querySelector('.q-rm').onclick = (e) => {
      e.stopPropagation();
      if (playQueue.length === 1) { $('#clearQueueBtn').click(); return; }
      if (queuedNext === t) queuedNext = null;
      playQueue.splice(i, 1);
      plannedShuffle = plannedShuffle.filter(item => item !== t);
      if (i < queueIndex) queueIndex--;
      else if (i === queueIndex) playAtIndex(Math.min(queueIndex, playQueue.length - 1));
      schedulePrefetchNext();
      renderQueue();
      saveSessionState();
    };
    rows.appendChild(li);
  });
  list.replaceChildren(rows);
}

$('#clearQueueBtn').onclick = () => {
  launch.clear();
  try { localStorage.setItem('attune_queue_cleared','1'); } catch {}
  cancelStreamChange();
  prunePreparedAudio([]);
  playQueue = []; queueIndex = -1; queueContextId = null; queueOrigin = null; isRoamMode = false;
  plannedShuffle = [];
  queuedNext = null;
  audio.pause(); audio.removeAttribute('src');
  $('#player').dataset.empty = 'true';
  renderPlayingSource(null);
  syncPlayQualityUI();
  $('#npQuality').hidden = true;
  $('#npTitle').textContent = '未在播放';
  $('#npArtist').textContent = '选择一首歌开始';
  $('#npMiniLyric').textContent = '';
  $('#npCover').innerHTML = '<div class="np-cover-fallback">' + SVG.note + '</div>';
  $('#dockNow').hidden = true;
  $('#curTime').textContent = $('#durTime').textContent = '0:00';
  $('#seekFill').style.width = $('#seekKnob').style.left = '0%';
  renderQueue(); syncRowHighlights();
  saveSessionState();
  pushNativeLyric(true);
  toast('已清空待播队列');
};

// Draw in advance and consume the very same choices on Next. Sampling
// without replacement also works for short lists and fixed random seeds.
function upcomingTracks() {
  const n = playQueue.length;
  if (n < 2 || !currentTrack()) return [];
  if (!shuffleOn) {
    return Array.from({length:Math.min(QUEUE_LOOKAHEAD,n-1)}, (_,slot) => {
      const index = queueIndex + slot + 1;
      return playQueue[repeatMode === 'all' ? index%n : index];
    })
      .filter(Boolean);
  }
  if (queuedNext && playQueue[queueIndex + 1] === queuedNext) plannedShuffle[0] = queuedNext;
  while (plannedShuffle.length < Math.min(QUEUE_LOOKAHEAD,n-1)) {
    const excluded = [queueIndex, ...plannedShuffle.map(t => playQueue.indexOf(t))].sort((a,b)=>a-b);
    let i = Math.floor(Math.random() * (n-excluded.length));
    for (const skip of excluded) if (i >= skip) i++;
    plannedShuffle.push(playQueue[i]);
  }
  return plannedShuffle;
}

function playNext(isAuto = false) {
  if (isAuto && sleepMode === 'track') {
    clearSleepTimer(); audio.pause();
    toast('已播完当前曲目并按定时暂停');
    return;
  }
  if (!playQueue.length) return;
  if (isAuto && repeatMode === 'one') {
    audio.currentTime = 0;
    audio.play().catch(() => {});
    return;
  }
  if (playQueue.length === 1) {
    if (isAuto && repeatMode === 'off') { toast('待播队列已播完'); return; }
    if (!audio.getAttribute('src')) { playAtIndex(0); return; }
    audio.currentTime = 0;
    audio.play().catch(() => {});
    if (!isAuto) toast('当前队列仅 1 首曲目');
    return;
  }

  let nextIdx;
  if (shuffleOn) {
    if (queueIndex >= 0) shuffleHistory.push(queueIndex);
    if (shuffleHistory.length > 80) shuffleHistory.shift();
    nextIdx = queueIndex < 0 ? 0 : playQueue.indexOf(upcomingTracks()[0]);
  } else if (repeatMode === 'off' && isAuto) {
    if (queueIndex + 1 >= playQueue.length) { toast('待播队列已播完'); return; }
    nextIdx = queueIndex + 1;
  } else {
    nextIdx = (queueIndex + 1) % playQueue.length;
  }
  if (isRoamMode && nextIdx >= playQueue.length - 3) appendMoreRoamTracks();
  playAtIndex(nextIdx);
}

function playPrev() {
  if (!playQueue.length) return;
  if (playQueue.length === 1 && !audio.getAttribute('src')) { playAtIndex(0); return; }
  if (audio.currentTime > 4 && playQueue.length === 1) { audio.currentTime = 0; return; }
  if (shuffleOn && shuffleHistory.length) {
    const prevIdx = shuffleHistory.pop();
    if (prevIdx >= 0 && prevIdx < playQueue.length) { playAtIndex(prevIdx); return; }
  }
  playAtIndex((queueIndex - 1 + playQueue.length) % playQueue.length);
}

const prefetchedLyrics = AttuneTimeline.memo(40, 900000, data => !!data?.lyric);
function requestLyrics(track, seconds, {token=track.token, force=false, controller, low=false}={}) {
  const key = lyricCacheKey(track,seconds);
  return prefetchedLyrics.read(key, async () => {
    const params = {refresh:force?'1':'0', duration:String(Math.round(seconds))};
    const lookup = '/api/lyric/lookup?'+new URLSearchParams({
      song:track.song_name || '', artist:track.singers || '',
      source_id:track.source_id || '', identifier:track.identifier || '',
      local_path:track.local_path || '', ...params,
    });
    controller?.signal.addEventListener('abort',()=>prefetchedLyrics.delete(key),{once:true});
    // A saved queue can outlive the server token. Identify the recording
    // independently, even if audio re-resolution returns the very same ID.
    if (token && !track.is_local && !track.needs_resolve) {
      const url = '/api/lyric/'+encodeURIComponent(token)+'?'+new URLSearchParams(params);
      const data = await fetchMetadata(url,low,controller);
      if (!data.expired || controller?.signal.aborted) return data;
    }
    return fetchMetadata(lookup,low,controller);
  },force);
}
// A minimized native player can still be actively playing with desktop
// lyrics on screen. A background browser or LAN tab stays idle as before.
function backgroundPlayback() {
  return installedDesktop && !!mediaTrack && mediaTrack === currentTrack() && !audio.paused;
}
const queueMetadata = AttuneTimeline.prefetcher({
  mobile:false, artwork:coverSrcFor,
  backgroundPlayback,
  ready:()=>!pendingSwitch && !audio.seeking &&
    (audio.paused ? !resolvingStreams.size : audio.readyState>=3),
  // Reading a neighbouring song's .lrc may prompt for access to a mounted share.
  lyrics:t=>t.is_local || t.local_path ? undefined
    : requestLyrics(t, Number(t.duration_sec)||parseDurSecs(t.duration)||0, {low:true}),
  comments:t=>requestComments(t,false,true),
});

// Preload only the existing same-origin player URL. The native media
// element controls buffering and HTTP cache policy. No blob is copied,
// concatenated, saved to disk by the app, or played speculatively.
function releasePrepared(track, keep = false) {
  const slot = preparedAudio.get(track);
  if (!slot) return;
  preparedAudio.delete(track);
  clearTimeout(slot.timer);
  slot.media.removeEventListener('error', slot.drop);
  if (keep) return slot.media;
  slot.media.removeAttribute('src');
  slot.media.load();
}

function prunePreparedAudio(upcoming) {
  for (const [track, slot] of preparedAudio) {
    if (!upcoming.includes(track) || track.token !== slot.token || playQuality !== slot.tier)
      releasePrepared(track);
  }
}

function warmDecoder(track, tier) {
  // Local files may be on removable drives. HLS invokes a separate decoder.
  // An active EQ or spectrum tap must stay bound to its Web Audio source.
  if (track.is_local || track.local_path || track.is_preview || track._retryStream ||
      String(track.protocol).toUpperCase() === 'HLS' || track.quality_basis === 'transcoded' ||
      !track.token || !canUseToken(track,tier) ||
      wantsEq() || wantsSpectrum() || preparedAudio.has(track) || preparedAudio.size >= DECODE_AHEAD) return;
  const media = document.createElement('audio');
  const slot = {media, token:track.token, tier, started:performance.now()};
  slot.drop = () => { if (preparedAudio.get(track) === slot) releasePrepared(track); };
  preparedAudio.set(track,slot);
  slot.timer = setTimeout(slot.drop, 15 * 60000);
  media.addEventListener('error', slot.drop);
  media.preload = 'auto';
  media.crossOrigin = audio.crossOrigin;
  media.src = '/api/stream/' + encodeURIComponent(slot.token);
}

function takePreparedAudio(track) {
  const slot = preparedAudio.get(track);
  if (!slot) return;
  const {media, tier, token} = slot;
  // Promote a fresh connection on a rapid skip, but never inherit an old
  // stalled request that has not even delivered metadata.
  const starting = media.networkState === HTMLMediaElement.NETWORK_LOADING &&
    performance.now()-slot.started < 3000;
  const ready = tier === playQuality && token === track.token && !audioCtx && !wantsEq() && !wantsSpectrum() &&
    !chorusSamplerOn && !media.error && (media.readyState >= 1 || starting) && !media.seeking &&
    !(track.duration_sec >= 90 && media.duration > 0 && media.duration <= 61);
  return releasePrepared(track, ready);
}

function stopQueuePrefetch(event) {
  prefetchGeneration++;
  clearTimeout(prefetchTimer);
  pendingWarmups = [];
  queueMetadata.cancel();
  if (event?.type === 'offline' || event?.type === 'pagehide') prunePreparedAudio([]);
  else if (event?.type === 'waiting' || event?.type === 'seeking') {
    for (const [track, slot] of preparedAudio)
      if (slot.media.readyState < 3) releasePrepared(track);
  }
}

function pumpWarmups() {
  // Two independent lookups keep a slow provider from holding up the second
  // skip. The foreground can adopt a pending resolve but never queues here.
  while (activeWarmups < 2 && pendingWarmups.length) {
    const load = pendingWarmups.shift();
    activeWarmups++;
    load().catch(()=>{}).finally(()=>{ activeWarmups--; pumpWarmups(); });
  }
}

function schedulePrefetchNext() {
  stopQueuePrefetch();
  if (playQueue.length < 2 || repeatMode === 'one' || !AttuneTimeline.canPrefetch(backgroundPlayback())) {
    prunePreparedAudio([]);
    return;
  }
  if (audio.paused) return;
  const list = playQueue, idx = queueIndex, generation = prefetchGeneration, tier = playQuality;
  const valid = () => generation === prefetchGeneration && list === playQueue &&
    idx === queueIndex && tier === playQuality && repeatMode !== 'one' &&
    !pendingSwitch && !audio.paused && !audio.seeking && audio.readyState >= 3 && AttuneTimeline.canPrefetch(backgroundPlayback());
  prefetchTimer = setTimeout(() => {
    if (!valid()) return;
    const ahead = upcomingTracks().slice();
    prunePreparedAudio(ahead.slice(0,DECODE_AHEAD));
    const options = {current:valid, depth:QUEUE_LOOKAHEAD};
    if (shuffleOn) queueMetadata.schedule([currentTrack(), ...ahead],0,options);
    else queueMetadata.schedule(list,idx,{...options,loop:repeatMode==='all'});

    ahead.forEach((track, slot) => {
      if (track.is_local || track.local_path || track.is_preview || track._retryStream) return;
      if (canUseToken(track,tier)) {
        if (slot < DECODE_AHEAD) warmDecoder(track,tier);
        return;
      }
      pendingWarmups.push(async () => {
        if (!valid()) return;
        const token = track.token;
        const result = await resolveStream(track,tier,false,false,true);
        if (!valid() || track.token !== token || upcomingTracks()[slot] !== track) return;
        Object.assign(track,result);
        if (slot < DECODE_AHEAD) warmDecoder(track,tier);
      });
    });
    pumpWarmups();
  }, 120);
}

/* ------------------------------------------------------------------ */
/* Web Audio Graph (10-Band EQ) & MediaSession                         */
/* ------------------------------------------------------------------ */
function wantsEq() {
  return eqEnabled && eqGains.some(g => g !== 0);
}

function wantsSpectrum() {
  return liveSpectrum && !AttuneSurface.flat && (window.AttuneFX?.getMode() || 'off') !== 'off';
}

function syncSpectrumTap() {
  if (wantsSpectrum() && !spectrumTap) {
    spectrumTap = audioCtx.createAnalyser();
    spectrumTap.fftSize = 512;
    spectrumTap.smoothingTimeConstant = 0.56;
    srcNode.connect(spectrumTap);
  } else if (!wantsSpectrum() && spectrumTap) {
    srcNode.disconnect(spectrumTap);
    spectrumTap = null;
  }
  window.__attuneAnalyser = window.__lyraAnalyser = spectrumTap;
}

// Web Audio permanently binds its media element. Retire it only at a source
// boundary, never restart or seek the playing song to bypass a mixer.
function releaseIdleAudioGraph() {
  if (!audioCtx || wantsEq() || wantsSpectrum()) return;
  replacePlaybackElement(document.createElement('audio'));
  audioCtx.close().catch(() => {});
  window.__attuneAnalyser = window.__lyraAnalyser = spectrumTap = null;
  audioCtx = srcNode = eqTrim = null;
  eqFilters = [];
  filtering = false;
}

function replacePlaybackElement(next) {
  const old = audio;
  next.id = old.id;
  if (next.crossOrigin !== old.crossOrigin) next.crossOrigin = old.crossOrigin;
  next.volume = old.volume;
  next.muted = old.muted;
  next.playbackRate = playbackSpeed;
  for (const [event, fn] of audioListeners) {
    old.removeEventListener(event, fn);
    next.addEventListener(event, fn);
  }
  launch.useMedia(next);
  old.replaceWith(next);
  audio = next;
  old.removeAttribute('src');
  old.load();
}

// Adjacent bands can add up to considerably more than the highest slider.
// Reserve headroom based on the combined curve, only on EQ changes. No
// compressor, treble boost, fake upsampling or attenuation for flat playback.
function eqHeadroom(ctx, filters) {
  const freq = new Float32Array(384), mag = new Float32Array(384);
  const phase = new Float32Array(384), product = new Float32Array(384).fill(1);
  for (let i = 0; i < freq.length; i++) {
    freq[i] = 10 * Math.pow(ctx.sampleRate / 20, i / (freq.length - 1));
  }
  freq[0] = 0;
  for (const filter of filters) {
    filter.getFrequencyResponse(freq, mag, phase);
    for (let i = 0; i < mag.length; i++) if (Number.isFinite(mag[i])) product[i] *= mag[i];
  }
  const peak = Math.max(...product);
  return peak > 1.001 ? 0.97 / peak : 1;
}

function refreshEqPath() {
  const active = wantsEq();
  if (active) {
    eqFilters.forEach((f, i) => { f.gain.value = eqGains[i]; });
    eqTrim.gain.value = eqHeadroom(audioCtx, eqFilters);
  }
  if (active === filtering) return;
  // The analyser is a tap, never part of the output chain.
  srcNode.disconnect(filtering ? eqTrim : audioCtx.destination);
  srcNode.connect(active ? eqTrim : audioCtx.destination);
  filtering = active;
}

function prepareAudioOutput() {
  // Leave the native media pipeline alone unless a live visualizer or EQ
  // needs audio samples. A source bound to a context cannot be unbound.
  if (!audioCtx && !wantsEq() && !wantsSpectrum()) return;
  try {
    ensureAudioGraph();
    syncSpectrumTap();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    syncPlayQualityUI();
  } catch { /* Keep native playback on engines without Web Audio. */ }
}

function ensureAudioGraph() {
  if (audioCtx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  try { srcNode = ctx.createMediaElementSource(audio); }
  catch (error) { ctx.close().catch(() => {}); throw error; }
  audioCtx = ctx;
  srcNode.connect(audioCtx.destination);
  eqTrim = audioCtx.createGain();
  eqFilters = EQ_BANDS.map((freq, idx) => {
    const f = audioCtx.createBiquadFilter();
    f.type = idx === 0 ? 'lowshelf' : (idx === EQ_BANDS.length - 1 ? 'highshelf' : 'peaking');
    f.frequency.value = freq;
    f.Q.value = 1.4;
    f.gain.value = eqEnabled ? (eqGains[idx] || 0) : 0;
    return f;
  });
  let eqOut = eqTrim;
  eqFilters.forEach(f => { eqOut.connect(f); eqOut = f; });
  eqOut.connect(audioCtx.destination);
  refreshEqPath();

}

const PLAY_QUAL_LABELS = { standard: '标准', high: '极高', lossless: '无损', hires: 'Hi-Res' };
function qualityReport(track, message) {
  switchReports.set(track, message);
  syncPlayQualityUI();
  toast(message);
}

function verifiedLossless(t) {
  return t?.verified_lossless === true && t.lossless && ['local','header'].includes(t.quality_basis)
    && t.sample_rate >= 8000 && t.bit_depth >= 4;
}

function streamDescription(track) {
  if (!track) return '';
  const info = [String(track.ext || '').toUpperCase()];
  if (track.bit_depth) info.push(track.bit_depth + ' bit');
  if (track.sample_rate) info.push((track.sample_rate / 1000) + ' kHz');
  if (track.channels) info.push(track.channels === 2 ? '双声道' : track.channels === 1 ? '单声道' : track.channels + ' 声道');
  if (track.bitrate_kbps) info.push((track.bitrate_estimated || track.quality_basis === 'estimate' ? '约 ' : '') + track.bitrate_kbps + ' kbps');
  if (track.quality_basis === 'transcoded') return 'HLS · FLAC 转码传输，原始音质未知';
  if (track.quality_basis === 'declared') info.push('来源标注');
  return info.filter(Boolean).join(' · ') || '格式待确认';
}

let deviceOutput = null;
function outputAdvice(device, sourceRate) {
  if (audioCtx && sourceRate > audioCtx.sampleRate) {
    return '混音采样率低于音源。关闭均衡器和频谱联动后，切歌或切换音源可退出应用混音。';
  }
  if (device?.route === '蓝牙') {
    return '蓝牙传输可能再次压缩。试听无损时，建议用有线耳机或 USB 音频设备。';
  }
  if (device && sourceRate > device.rate && device.rates?.length) {
    const supported = device.rates.some(([low,high]) => low <= sourceRate && high >= sourceRate);
    return supported
      ? '设备支持音源的 ' + sourceRate/1000 + ' kHz，可在「格式」中手动选择。'
      : '设备未列出音源的采样率。可换用支持 ' + sourceRate/1000 + ' kHz 的输出设备。';
  }
  return '规格来自音源，耳机和系统输出可能不同。';
}
function placeQualityPanel() {
  const pop = $('#playQualPop');
  const rect = $('#npPlayQualBtn').getBoundingClientRect();
  pop.style.left = `${Math.max(12, Math.min(innerWidth - pop.offsetWidth - 12, rect.left + rect.width/2 - pop.offsetWidth/2))}px`;
  pop.style.top = `${Math.max(12, rect.top - pop.offsetHeight - 12)}px`;
}

function syncPlayQualityUI() {
  const btn = $('#npPlayQualBtn'), cur = currentTrack();
  const actual = cur && (cur.is_local || cur.token) ? inferAltTier(cur) : '';
  comparison.visible(Boolean(cur?.token && !cur.is_local && cur.quality_basis !== 'transcoded'));
  const actualLabel = PLAY_QUAL_LABELS[actual] || (actual ? '待确认' : '');
  const preference = PLAY_QUAL_LABELS[playQuality];
  const details = actual ? streamDescription(cur) : '';
  const evidence = cur?.is_local ? '本地原文件' : cur?.token && playbackEvidence.get(cur) === cur.token ? '播放流' : '音源探测';
  const headline = actual ? (cur.quality_basis === 'transcoded' ? '分段流' : evidence) + ' · ' + actualLabel : '在线播放音质';
  const lower = actual && !cur.is_local && actual !== 'unknown' &&
    Object.keys(PLAY_QUAL_LABELS).indexOf(actual) < Object.keys(PLAY_QUAL_LABELS).indexOf(playQuality);
  const footer = cur?.is_local ? '在线偏好仅用于网络歌曲' :
    '优先 ' + preference + (lower ? '，当前低于所选档位' : actual === 'unknown' ? '，当前规格未确认' : '');
  const output = !actual ? '' : audioCtx?.sampleRate
    ? (cur.sample_rate > audioCtx.sampleRate ? '下采样混音至 ' : '混音 ') + (audioCtx.sampleRate / 1000) + ' kHz'
    : '系统播放';
  const panelOpen = !$('#playQualPop').hidden;
  if (panelOpen) {
    $('#qualityOutputNote').textContent = cur?.quality_basis === 'transcoded'
      ? '此分段流需解码后传输，FLAC 仅代表传输格式，不能证明原始音源无损。'
      : outputAdvice(deviceOutput, cur?.sample_rate);
    $('#audioSetupBtn').hidden = !IS_NATIVE_MAC;
    const rate = cur?.sample_rate;
    const matchBtn = $('#matchRateBtn');
    matchBtn.hidden = !(IS_NATIVE_MAC && deviceOutput?.id && verifiedLossless(cur) && !audioCtx &&
      playbackSpeed === 1 && ['USB','内建','HDMI'].includes(deviceOutput.route) &&
      rate !== deviceOutput.rate && [44100,48000,88200,96000,176400,192000,352800,384000].includes(rate) &&
      deviceOutput.rates?.some(([lo,hi]) => lo <= rate && rate <= hi));
    if (!matchBtn.hidden) matchBtn.textContent = '匹配音源 · 系统输出改为 ' + rate / 1000 + ' kHz…';
  }
  const hardware = deviceOutput && panelOpen
    ? ['系统输出',deviceOutput.route,deviceOutput.rate/1000+' kHz',
        cur?.sample_rate > deviceOutput.rate ? '低于音源采样率' : ''].filter(Boolean).join(' · ')
    : '';
  const effects = [filtering ? 'EQ 已开启' : '无均衡处理', playbackSpeed + '×'].join(' · ');
  const bypass = audioCtx && !wantsEq() && !wantsSpectrum() ? '切换音源或歌曲后恢复系统播放' : '';
  if (btn) {
    btn.textContent = actualLabel || '音质';
    btn.dataset.quality = actual;
    btn.classList.toggle('is-hires', Boolean(actual && verifiedLossless(cur)));
    btn.title = [headline, details, [output, effects].filter(Boolean).join(' · '), footer].filter(Boolean).join('\n');
    btn.setAttribute('aria-label', btn.title);
  }
  const heading = $('#playQualPop .pqp-head strong'), sub = $('#playQualPop .pqp-head small');
  if (heading) heading.textContent = headline;
  if (sub) sub.textContent = [details, [output, effects].filter(Boolean).join(' · '), bypass, hardware, footer, switchReports.get(cur)].filter(Boolean).join('\n');
  $('#playOriginalBtn').hidden = !wantsEq() && playbackSpeed === 1 && !liveSpectrum;
  $('#liveSpectrum').checked = liveSpectrum;
  $$('#playQualPop [data-pq]').forEach(el => el.classList.toggle('active', el.dataset.pq === playQuality));
  $$('#prefPlayQualityTabs [data-pref-pq]').forEach(el => el.classList.toggle('active', el.dataset.prefPq === playQuality));
}

function canUseToken(track, tier) {
  if (track.is_local) return true;
  if (!track.token || track.needs_resolve || (track._resolvedAt && Date.now() - track._resolvedAt > 30 * 60000)) return false;
  return track._manualSource || inferAltTier(track) === tier || (tier === 'lossless' && inferAltTier(track) === 'hires') ||
    (track.requested_quality === tier && Date.now() - track._resolvedAt < 15 * 60000);
}

function resolveStream(track, tier, force = false, exact = false, low = false) {
  const key = JSON.stringify([track.track_id, recordingKey(track), track.token, tier, force, exact]);
  if (resolvingStreams.has(key)) return resolvingStreams.get(key);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  const task = fetch('/api/resolve', {
    priority: low ? 'low' : 'high',
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
    body: JSON.stringify({ track_id: track.track_id, playlist_id: track._playlist_id || null, track, quality: tier, force_quality: force, exact_source: exact }),
  }).then(r => r.json()).then(result => {
    if (!result?.token) throw new Error(result?.error || '无法解析音源');
    return { ...result, _resolvedAt: Date.now(), _manualSource: false };
  }).finally(() => { clearTimeout(timeout); resolvingStreams.delete(key); });
  resolvingStreams.set(key, task);
  return task;
}

function cancelStreamChange() {
  ++playRequestId;
  ++switchRequestId;
  stopQueuePrefetch();
  clearTimeout(pendingSwitch?.timer);
  pendingSwitch?.settle();
  pendingSwitch = null;
  mediaTrack = null;
  clearLyrics();
}

function switchStream(track, newStream, requestedTier = '', locked = comparison.locked) {
  // Commit the new token and badge only after the media element accepts it.
  firstDelivery = null;
  const old = pendingSwitch;
  if (old) { clearTimeout(old.timer); old.settle(); }
  const current = mediaTrack === track;
  const resumeAt = old?.resumeAt ?? (current ? audio.currentTime || 0 : 0);
  const playing = old?.playing ?? (!current || !audio.paused);
  ++playRequestId;
  mediaTrack = track;
  let settle;
  const committed = new Promise(resolve => { settle = resolve; });
  pendingSwitch = {
    track, newStream, requestedTier, locked, committed, settle, resumeAt, playing, prev: old?.prev || (current && audio.getAttribute('src')),
    timer: setTimeout(() => finishStreamChange(false), 12000),
  };
  releaseIdleAudioGraph();
  audio.src = '/api/stream/' + encodeURIComponent(newStream.token);
  audio.playbackRate = playbackSpeed;
  audio.load();
}

function finishStreamChange(ok, reason='') {
  const change = pendingSwitch;
  if (!change) return;
  pendingSwitch = null;
  clearTimeout(change.timer);
  const { track, newStream, resumeAt, playing, prev } = change;
  if (track !== currentTrack()) { change.settle(); return; }
  // A rollback is part of the same transaction. A second selection must not
  // seek within the failed source or compare against its transient token.
  if (ok || !prev || change.restoring) change.settle();
  if (!ok) {
    if (!prev || change.restoring) {
      handlePlaybackFailure(track, '音频格式不受支持或链接已失效');
      return;
    }
    if (change.requestedTier) comparison.note(change.requestedTier, change.observed ? newStream : null,
      reason || '加载失败，恢复原音频');
    qualityReport(track, reason || '新音源加载失败，恢复原音频');
    pendingSwitch = { ...change, restoring: true, timer: setTimeout(() => finishStreamChange(false), 12000) };
    audio.src = prev;
    audio.load();
    return;
  }
  if (!change.restoring) {
    const before = PLAY_QUAL_LABELS[inferAltTier(track)] || '待确认';
    const keepId = track.track_id;
    const sameId = sameRecording(track, newStream);
    const difference = comparison.relation(signalFormat(track),signalFormat(newStream),change.observed && playbackEvidence.get(track) === track.token,sameId,change.proof);
    Object.assign(track, newStream, { track_id: keepId, is_local: false, local_path: '' });
    if (change.observed) playbackEvidence.set(track, newStream.token);
    const after = PLAY_QUAL_LABELS[inferAltTier(track)] || '待确认';
    if (change.requestedTier) {
      comparison.note(change.requestedTier, newStream, difference);
      switchReports.set(track, before + ' → ' + after + ' · ' + difference);
    } else {
      comparison.reset();
      firstDelivery = {track, token:track.token, tier:inferAltTier(track)};
      if (before !== after) switchReports.set(track, '本次切换 · ' + before + ' → ' + after);
      else switchReports.delete(track);
    }
    alignLyricsToMedia(track, audio.duration);
    updateNowPlayingUI(track);
    updateMediaSession(track);
    renderQueue();
    saveSessionState();
    toast('当前音源 · ' + (track.source || '') + ' · ' + streamDescription(track));
    schedulePrefetchNext();
  }
  audio.playbackRate = playbackSpeed;
  if (resumeAt > 0 && (!isFinite(audio.duration) || resumeAt < audio.duration)) {
    try { audio.currentTime = resumeAt; } catch {}
  }
  syncLyric(getRealPlaybackTime(), true);
  pushNativeLyric(true);
  if (playing) audio.play().catch(err => {
    if (err.name === 'NotAllowedError') toast('请点击播放继续');
  });
}

async function setPlayQuality(tier, reloadCurrent = true) {
  if (!PLAY_QUAL_LABELS[tier]) return;
  playQuality = tier;
  localStorage.setItem('attune_play_quality', tier);
  syncPlayQualityUI();
  closeAllMenus();
  const cur = currentTrack(), request = ++switchRequestId;
  const locked = comparison.locked;
  if (!reloadCurrent || !cur || cur.is_local) {
    if (cur) schedulePrefetchNext();
    toast((cur?.is_local ? '本地文件保持原音质。' : '') + '在线偏好已设为' + PLAY_QUAL_LABELS[tier]);
    return;
  }
  if (mediaTrack !== cur) {
    if (!$('#resumeChipBtn')?.hidden) { toast('下次播放优先使用' + PLAY_QUAL_LABELS[tier]); return; }
    return playAtIndex(queueIndex, launch.position(cur));
  }
  if (pendingSwitch) {
    await pendingSwitch.committed;
    if (request !== switchRequestId || cur !== currentTrack()) return;
  }
  if (inferAltTier(cur) === tier) {
    toast('当前已是' + PLAY_QUAL_LABELS[tier] + ' · ' + streamDescription(cur));
    return;
  }
  toast('正在查找' + PLAY_QUAL_LABELS[tier] + '版本…');
  try {
    const res = await resolveStream(cur, tier, true, locked);
    if (request !== switchRequestId || cur !== currentTrack()) return;
    let problem = '';
    if (res.same_audio) problem = 'FLAC 音频标识相同';
    else if (res.token === cur.token || (res.same_stream && !res.different_audio)) problem = '播放地址未变，内容未确认';
    else if (locked && sameRecording(cur,res) !== true) problem = '无法确认是当前平台的同一曲目';
    else if (inferAltTier(res) !== tier && !(tier === 'lossless' && inferAltTier(res) === 'hires' && !locked)) {
      problem = res.same_prefix ? '文件头相同，未匹配到所选规格' : '未匹配到' + PLAY_QUAL_LABELS[tier];
    }
    if (problem) {
      comparison.note(tier, res, '未切换 · ' + problem);
      qualityReport(cur, problem + '，已保留原音频');
    } else {
      switchStream(cur, res, tier, locked);
    }
  } catch {
    if (request === switchRequestId && cur === currentTrack()) {
      const message = locked ? '当前版本未能取得所选档位' : '切换失败';
      comparison.note(tier, null, message);
      qualityReport(cur, message + '，已保留原音频');
    }
  }
}

if (IS_NATIVE_MAC) {
  $('#matchRateBtn').onclick = () => {
    if (!deviceOutput || $('#matchRateBtn').hidden) return;
    postNative({type:'matchPlaybackRate', id:deviceOutput.id, from:deviceOutput.rate, to:currentTrack()?.sample_rate});
  };
  $('#audioSetupBtn').onclick = () => postNative({type:'openAudioSetup'});
  const refreshOutput = () => {
    if (!$('#playQualPop').hidden) postNative({type:'playbackOutput'});
  };
  window.addEventListener('focus', refreshOutput);
  navigator.mediaDevices?.addEventListener?.('devicechange', refreshOutput);
}
if ($('#npPlayQualBtn')) {
  $('#npPlayQualBtn').onclick = (e) => {
    e.stopPropagation();
    const pop = $('#playQualPop');
    if (!pop) return;
    const wasOpen = !pop.hidden;
    closeAllMenus();
    if (!wasOpen) {
      deviceOutput = null;
      pop.hidden = false;
      syncPlayQualityUI();
      $('#npPlayQualBtn').setAttribute('aria-expanded','true');
      placeQualityPanel();
      if (IS_NATIVE_MAC) postNative({type:'playbackOutput'});
    }
  };
}
if ($('#playQualPop')) $('#playQualPop').addEventListener('click', (e) => e.stopPropagation());
$('#qualityCompare details').addEventListener('toggle', () => {
  if (!$('#playQualPop').hidden) placeQualityPanel();
});
$('#liveSpectrum').onchange = event => {
  liveSpectrum = event.target.checked;
  localStorage.setItem('attune_live_spectrum', liveSpectrum ? '1' : '0');
  if (audioCtx || mediaTrack) prepareAudioOutput();
  syncPlayQualityUI();
  placeQualityPanel();
};
$('#playOriginalBtn').onclick = () => {
  liveSpectrum = false;
  localStorage.setItem('attune_live_spectrum', '0');
  eqEnabled = false;
  $('#eqEnableChk').checked = false;
  playbackSpeed = 1;
  audio.playbackRate = 1;
  localStorage.setItem('soundtrack_speed', '1');
  $$('.speed-btn').forEach(b => b.classList.toggle('active', Number(b.dataset.speed) === 1));
  applyEqToFilters();
  saveEqState();
  syncEqBtnState();
  syncPlayQualityUI();
  pushNativeLyric(true);
  placeQualityPanel();
  toast('已恢复原速，均衡器设置已保留');
};
$$('#playQualPop [data-pq]').forEach(btn => {
  btn.onclick = () => setPlayQuality(btn.dataset.pq, true);
});
$$('#prefPlayQualityTabs [data-pref-pq]').forEach(btn => {
  btn.onclick = () => setPlayQuality(btn.dataset.prefPq, true);
});

async function ensureLiveToken(track, request) {
  const tier = playQuality;
  if (canUseToken(track, tier)) return false;
  try {
    const result = await resolveStream(track, tier, Boolean(track._retryStream));
    if (request !== playRequestId || track !== currentTrack()) return false;
    Object.assign(track, result);
    delete track._retryStream;
    return true;
  } catch (err) {
    if (!track.token || track.needs_resolve) throw err;
    return false;
  }
}

async function playAtIndex(idx,position = 0) {
  if (idx < 0 || idx >= playQueue.length) return;
  try { localStorage.removeItem('attune_queue_cleared'); } catch {}
  // Record negative quick-skip signal if user skipped previous track early (2s–18s)
  const prevTrack = currentTrack();
  if (prevTrack && playTrackStartedAt > 0 && !playTrackCompleteSent && !audio.paused) {
    const playedSec = (Date.now() - playTrackStartedAt) / 1000;
    if (playedSec >= 2 && playedSec <= 18 && (!isFinite(audio.duration) || audio.currentTime < audio.duration * 0.25)) {
      sendTasteSignal('skip', prevTrack);
    }
  }
  playTrackStartedAt = Date.now();
  playTrackCompleteSent = false;
  const rc = $('#resumeChipBtn');
  if (rc) rc.hidden = true;

  plannedShuffle = shuffleOn && plannedShuffle[0] === playQueue[idx] ? plannedShuffle.slice(1) : [];
  queuedNext = null;
  queueIndex = idx;
  lyricOffset = 0;
  cancelStreamChange();
  if (!audio.paused) audio.pause();
  releaseIdleAudioGraph();
  const myReq = playRequestId;
  const track = playQueue[idx];
  comparison.reset();
  firstDelivery = null;
  switchReports.delete(track);
  playbackEvidence.delete(track);

  updateNowPlayingUI(track);
  syncRowHighlights();
  renderQueue();
  saveSessionState();

  // Show already warmed chart text while resolving. Once the actual recording
  // is known, the source and duration checks below replace provisional text.
  const warmed = prefetchedLyrics.get(lyricCacheKey(track, Number(track.duration_sec)||parseDurSecs(track.duration)||0));
  if (warmed || track.is_local || track.identifier || canUseToken(track, playQuality)) loadLyrics(track);

  try {
    const changed = await ensureLiveToken(track, myReq);
    if (myReq !== playRequestId || track !== currentTrack()) return;
    if (lyricRecording !== recordingKey(track)) loadLyrics(track);
    if (changed) { updateNowPlayingUI(track); renderQueue(); }
    if (!track.is_local && !track._manualSource && inferAltTier(track) !== playQuality &&
        !(playQuality === 'lossless' && inferAltTier(track) === 'hires')) {
      toast('未匹配到' + PLAY_QUAL_LABELS[playQuality] + ' · 当前音源 ' + streamDescription(track));
    }
  } catch (err) {
    if (myReq !== playRequestId) return;
    handlePlaybackFailure(track, err.message);
    return;
  }

  if (!track.is_local && track.token) firstDelivery = {track,token:track.token,tier:playQuality};
  prepareAudioOutput();

  mediaTrack = track;
  const prepared = position <= 0 && takePreparedAudio(track);
  if (prepared) {
    replacePlaybackElement(prepared);
    // Metadata may have been delivered before the transfer. Reconcile
    // duration, the actual stream format and lyrics without setting src again.
    if (audio.readyState >= 1) playbackMetadataReady();
  } else {
    releasePrepared(track);
    audio.src = track.is_local
      ? `/api/downloads/stream/${encodeURIComponent(track.local_path)}`
      : `/api/stream/${encodeURIComponent(track.token)}`;
  }
  audio.playbackRate = playbackSpeed;

  updateMediaSession(track);
  if (position>0) {
    audio.addEventListener('loadedmetadata',()=>{
      if (myReq!==playRequestId || mediaTrack!==track || track!==currentTrack()) return;
      if (Number.isFinite(audio.duration) && position<audio.duration-1) audio.currentTime=position;
    },{once:true});
  }

  audio.play().then(() => {
    if (myReq !== playRequestId) return;
    syncPlayIcon(true);
    recordHistory(track);
    schedulePrefetchNext();
  }).catch((err) => {
    if (myReq !== playRequestId) return;
    if (err?.name === 'AbortError') return;
    if (err?.name === 'NotAllowedError') {
      syncPlayIcon(false);
      toast('当前窗口需要点一下播放，歌曲已准备好');
      return;
    }
    handlePlaybackFailure(track, '音频流加载失败');
  });
}

function handlePlaybackFailure(track, reason) {
  if (failedRequestId === playRequestId || track !== currentTrack()) return;
  failedRequestId = playRequestId;
  // Errors and truncated responses are not a natural end. Leave the queue on
  // this item; the next play gesture must resolve a fresh link, not replay a
  // broken token from the warm cache.
  if (!track.is_local) {
    track.needs_resolve = true;
    track._retryStream = true;
  }
  mediaTrack = null;
  audio.pause();
  syncPlayIcon(false);
  toast(`《${track.song_name}》${reason || '播放中断'}，请点播放重试或切换音源`);
}

if ($('#npSourceSwitchBtn')) {
  $('#npSourceSwitchBtn').onclick = (e) => {
    e.stopPropagation();
    const cur = currentTrack();
    if (!cur) { toast('请先播放一首歌曲'); return; }
    closeAllMenus();
    openAlternativesModal(cur);
  };
}

function updateStreamBadges(t) {
  const qTag = $('#npQuality');
  syncPlayQualityUI();
  const tierVal = inferAltTier(t);
  qTag.dataset.quality = tierVal;
  qTag.hidden = !verifiedLossless(t);
  qTag.textContent = tierVal === 'hires' ? 'Hi-Res' : '无损';
  qTag.title = streamDescription(t);

  const badges = [];
  if (t.token || t.is_local) {
    const tagClass = verifiedLossless(t) ? (tierVal === 'hires' ? 'tier-hires' : 'lossless') : 'tier-hq';
    badges.push(`<span class="${tagClass}">${esc(streamDescription(t))}</span>`);
  }
  const cleanSrc = t.is_local
    ? '本地曲库'
    : (sourceMap.get(t.source_id)?.short || String(t.source || '').replace(/Client$/i, '').trim() || '');
  if (cleanSrc && !/#\d+/.test(cleanSrc)) {
    badges.push(`<span>${esc(cleanSrc)}</span>`);
  } else if (t.source_label && !/#\d+/.test(t.source_label)) {
    badges.push(`<span>${esc(t.source_label.split('·')[0].trim())}</span>`);
  }
  $('#immersiveBadges').innerHTML = badges.join('');
}

async function observedFormat(token, previous = '') {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 600);
  try {
    const query = previous ? '?compare=' + encodeURIComponent(previous) : '';
    const response = await fetch('/api/stream/' + encodeURIComponent(token) + '/quality' + query, {signal:controller.signal});
    return await response.json();
  } catch {
    return null;
  } finally { clearTimeout(timeout); }
}

async function readPlaybackFormat(cur, retry = true) {
  if (!cur?.token || cur.is_local || cur.quality_basis === 'transcoded') return;
  const token = cur.token;
  try {
    const measured = await observedFormat(token);
    if (currentTrack() !== cur || cur.token !== token || pendingSwitch) return;
    if (!measured?.quality_tier && retry) {
      setTimeout(() => {
        if (mediaTrack === cur && cur.token === token && !pendingSwitch)
          readPlaybackFormat(cur, false);
      }, 400);
      return;
    }
    if (firstDelivery?.track === cur && firstDelivery.token === token) {
      comparison.note(firstDelivery.tier, measured?.quality_tier ? {...cur,...measured} : cur,
        measured?.quality_tier ? '实播 · 首次加载' : '探测 · 播放流待确认');
      firstDelivery = null;
    }
    if (!measured?.quality_tier) return;
    const changed = cur.quality_tier && measured.quality_tier !== cur.quality_tier;
    Object.assign(cur, measured);
    playbackEvidence.set(cur, token);
    if (changed) switchReports.set(cur, '音源探测与播放流不同，以播放流为准');
    updateStreamBadges(cur);
    if (changed) toast('音频流实际格式 · ' + streamDescription(cur));
  } catch { /* Existing source details remain available if this optional check fails. */ }
}

function updateNowPlayingUI(t) {
  $('#player').dataset.empty = 'false';
  const cleanNm = stripSiteWm(t.song_name);
  const cleanSg = stripSiteWm(t.singers);
  $('#npTitle').textContent = cleanNm;
  $('#npArtist').textContent = cleanSg;
  $('#npMiniLyric').textContent = '';

  const activePlat = renderPlayingSource(t);
  updateStreamBadges(t);
  $('#dockNow').hidden = false;
  $('#dockNowTitle').textContent = cleanNm;
  $('#dockNowArtist').textContent = activePlat ? `${cleanSg} · ${activePlat}` : cleanSg;

  $('#immersiveTitle').textContent = cleanNm;
  $('#immersiveArtist').textContent = cleanSg;
  const csrc = coverSrcFor(t);
  const fallback = `<div class="np-cover-fallback">${SVG.note}</div>`;
  const targets = [$('#npCover'), $('#dockNowCover'), $('#immersiveCover'), $('#vinylLabel')];
  targets.forEach(el => { el.innerHTML = fallback; });
  $('#immersiveBg').style.backgroundImage = '';
  if (csrc) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (t !== currentTrack()) return;
      targets.forEach(el => { el.innerHTML = ''; el.appendChild(img.cloneNode()); });
      $('#immersiveBg').style.backgroundImage = `url("${csrc}")`;
      updateAmbientFromImage(img);
    };
    img.src = csrc;
  }
  syncAllFavButtons();
  syncNowPlayingDlBtn();
  pushNativeLyric(true);
  if (openCols.comments) loadCommentsForTrack(t);
  if (!$('#immersiveOverlay').hidden && immBubblesOn) refreshImmBubblesForTrack(t);
}

function updateMediaSession(t) {
  if (!('mediaSession' in navigator)) return;
  try {
    const csrc = coverSrcFor(t);
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.song_name,
      artist: t.singers,
      album: t.album || t.source_label || 'Attune',
      artwork: csrc ? [{ src: new URL(csrc, location.origin).href, sizes: '512x512', type: 'image/jpeg' }] : [],
    });
    navigator.mediaSession.setActionHandler('play', () => audio.play());
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('previoustrack', () => { consecutiveErrors = 0; playPrev(); });
    navigator.mediaSession.setActionHandler('nexttrack', () => { consecutiveErrors = 0; playNext(false); });
    navigator.mediaSession.setActionHandler('seekto', (d) => {
      if (d.seekTime != null && isFinite(audio.duration)) audio.currentTime = d.seekTime;
    });
  } catch {}
}

function syncRowHighlights() {
  const cur = currentTrack();
  $$('.row.playing, #plGrid .cg-card.playing').forEach(r => r.classList.remove('playing'));
  if (!cur) return;
  const id = queueOrigins.get(cur)?.trackId || cur.track_id;
  if (id) $$(`:is(.row,.cg-card)[data-tid="${CSS.escape(id)}"]`).forEach(r => r.classList.add('playing'));
}

$('#playBtn').onclick = () => {
  if (!currentTrack()) {
    if (playQueue.length) playAtIndex(0);
    else if ((dailyData?.tracks || []).length) startQueueFromList(dailyData.tracks, 0, `daily:${dailyData.date}:${dailySeed}`);
    else if (searchResults.length) startQueueFromList(searchResults, 0, `search:${activeSearchId}`);
    return;
  }
  if (mediaTrack !== currentTrack() || !audio.getAttribute('src') || audio.error) {
    playAtIndex(queueIndex, launch.position(currentTrack()));
    return;
  }
  if (audio.paused) {
    if (audioCtx?.state === 'suspended') audioCtx.resume();
    audio.play().catch(() => {});
  } else {
    audio.pause();
  }
};
$('#prevBtn').onclick = () => { consecutiveErrors = 0; playPrev(); };
$('#nextBtn').onclick = () => { consecutiveErrors = 0; playNext(false); };
$('#npFavBtn').onclick = () => { const cur = currentTrack(); if (cur) toggleFavorite(cur); };
function stripSiteWm(v) {
  return String(v || '')
    .replace(/\\u0026/gi, '&')
    .replace(/\\u0027/gi, "'")
    .replace(/\\u003d/gi, '=')
    .replace(/&amp;/gi, '&')
    .replace(/\s*[\[\(【（]\s*(?:music\.migu\.cn|migu\.cn|migu\s*music|kuwo\.cn|kugou\.com|music\.163\.com|y\.qq\.com)\s*[\]\)】）]\s*/ig, '')
    .trim();
}
function trackDlKey(t) {
  if (!t) return '';
  if (t.dl_key) return String(t.dl_key);
  const s = stripSiteWm(t.song_name).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const aFirst = stripSiteWm(t.singers).toLowerCase().split(/[/,&、，]+/)[0] || '';
  const a = aFirst.replace(/[^\p{L}\p{N}]+/gu, '');
  return s ? `${s}::${a}` : '';
}
function isTrackDownloaded(t) {
  if (!t) return false;
  if (t.is_local) return true;
  const k = trackDlKey(t);
  return Boolean(k && downloadedTrackKeys.has(k));
}
function markRowDownloadedInDOM(dk) {
  if (!dk) return;
  $$(`.row[data-dlkey="${CSS.escape(dk)}"]`).forEach(row => {
    const srcEl = row.querySelector('.r-src');
    if (srcEl && !srcEl.querySelector('.tag.downloaded')) {
      srcEl.innerHTML = `<span class="tag downloaded" title="已在本地曲库">已下载</span>`;
    }
    const dlBtn = row.querySelector('.a-dl');
    if (dlBtn) {
      dlBtn.classList.remove('busy');
      dlBtn.classList.add('done');
      dlBtn.innerHTML = SVG.check;
      dlBtn.title = '已下载到本地曲库';
    }
  });
}
function syncNowPlayingDlBtn() {
  const btn = $('#npDlBtn');
  if (!btn) return;
  const cur = currentTrack();
  const done = isTrackDownloaded(cur);
  btn.classList.toggle('done', done);
  btn.innerHTML = done
    ? '<svg class="sf" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>'
    : '<svg class="sf" viewBox="0 0 24 24"><path d="M12 4v11m0 0l-4.2-4.2M12 15l4.2-4.2M5 19h14"/></svg>';
  btn.title = done ? '已下载到本地曲库（点击可重新下载）' : '下载当前歌曲到本地';
}
if ($('#npDlBtn')) {
  $('#npDlBtn').onclick = (e) => {
    e.stopPropagation();
    const cur = currentTrack();
    if (!cur) return;
    requestSingleDownload(cur, $('#npDlBtn'));
  };
}
$('#npArtist').onclick = () => {
  const cur = currentTrack();
  if (!cur) return;
  const primary = (cur.singers || '').split('/')[0].split(',')[0].trim();
  if (primary && primary !== '未知艺人' && primary !== '本地音乐') quickSearchKeyword(primary);
};

listenAudio('playing', () => {
  consecutiveErrors = 0;
  // A scene can be selected while paused, before the first analyser exists.
  if (!srcNode) prepareAudioOutput();
  syncPlayIcon(true);
  schedulePrefetchNext();
});
document.addEventListener('visibilitychange', schedulePrefetchNext);
window.addEventListener('online', schedulePrefetchNext);
window.addEventListener('offline', stopQueuePrefetch);
window.addEventListener('pagehide', stopQueuePrefetch);
listenAudio('waiting', stopQueuePrefetch);
listenAudio('seeking', stopQueuePrefetch);
listenAudio('play', () => { syncPlayIcon(true); });
listenAudio('pause', () => { stopQueuePrefetch(); syncPlayIcon(false); });
listenAudio('seeked', () => {
  if (!mediaTrack || mediaTrack !== currentTrack() || pendingSwitch) return;
  schedulePrefetchNext();
  syncLyric(getRealPlaybackTime(), true);
  pushNativeLyric(true);
});
listenAudio('ended', () => {
  if (!audio.ended || pendingSwitch || !mediaTrack || mediaTrack !== currentTrack()) return;
  if (audio.currentTime + 2 < audio.duration) return handlePlaybackFailure(mediaTrack, '音频提前中断');
  syncPlayIcon(false);
  playNext(true);
});
listenAudio('error', () => {
  const cur = currentTrack();
  if (!cur || mediaTrack !== cur || !audio.getAttribute('src')) return;
  if (pendingSwitch) return finishStreamChange(false);
  handlePlaybackFailure(cur, cur.ext === 'ape' ? '此设备无法解码 APE，请选择其他格式' : '音频流加载失败');
});

let lastPlayIconState = null;
function syncPlayIcon(playing) {
  const isPlaying = Boolean(playing);
  if (lastPlayIconState !== isPlaying) {
    lastPlayIconState = isPlaying;
    const btn = $('#playBtn');
    if (btn) {
      btn.innerHTML = isPlaying ? SVG.pauseMain : SVG.playMain;
      btn.classList.toggle('is-playing', isPlaying);
      btn.setAttribute('aria-label', isPlaying ? '暂停' : '播放');
    }
  }
  $('#vinylStage').classList.toggle('spinning', isPlaying);
  pushNativeLyric(true);
}

/* time, seek hover tooltip & volume */
listenAudio('loadedmetadata', playbackMetadataReady);
async function playbackMetadataReady() {
  const d = audio.duration;
  if (mediaTrack !== currentTrack()) return;
  let checked = false;
  if (pendingSwitch) {
    if (!pendingSwitch.track.is_preview && pendingSwitch.track.duration_sec >= 90 && d > 0 && d <= 61) return finishStreamChange(false);
    const change = pendingSwitch;
    if (!change.restoring && change.prev && change.requestedTier) {
      const measured = await observedFormat(change.newStream.token,change.track.token);
      if (pendingSwitch !== change) return;
      if (measured?.quality_tier) {
        checked = true;
        const actual = inferAltTier(measured);
        change.observed = true;
        change.proof = measured;
        const {same_audio, different_audio, same_prefix, ...fields} = measured;
        Object.assign(change.newStream, fields);
        if (same_audio) return finishStreamChange(false,'实际 FLAC 音频标识相同，恢复原音频');
        if (actual !== change.requestedTier && !(actual === 'hires' && change.requestedTier === 'lossless' && !change.locked)) {
          return finishStreamChange(false, '实际返回 ' + streamDescription(measured) + '，恢复原音频');
        }
      }
    }
    finishStreamChange(true);
  }
  $('#durTime').textContent = fmt(d);
  // Guard against preview and voice-error clips returned for a full track.
  const cur = currentTrack();
  if (cur && !cur.is_local && !cur.is_preview && (cur.duration_sec || 0) >= 90 && isFinite(d) && d > 0 && d <= 61) {
    audio.pause();
    handlePlaybackFailure(cur, '音源只返回了短片段');
    return;
  }
  if (!checked) readPlaybackFormat(cur);
  if (cur) alignLyricsToMedia(cur, d);
}
listenAudio('durationchange', () => {
  if (!pendingSwitch && mediaTrack && mediaTrack === currentTrack() && audio.readyState >= 1)
    alignLyricsToMedia(mediaTrack, audio.duration);
});
listenAudio('timeupdate', () => {
  if (!mediaTrack || mediaTrack !== currentTrack() || pendingSwitch) return;
  if (lastPlayIconState !== !audio.paused) syncPlayIcon(!audio.paused);
  const d = audio.duration || 0;
  const c = getRealPlaybackTime();
  $('#curTime').textContent = fmt(c);
  const p = d ? Math.min(100, (c / d) * 100) : 0;
  $('#seekFill').style.width = p + '%';
  $('#seekKnob').style.left = p + '%';
  if (Number.isFinite(d) && seekTrack.getAttribute('aria-valuetext') !== fmt(c) + ' / ' + fmt(d)) {
    seekTrack.setAttribute('aria-valuemax', Math.floor(d));
    seekTrack.setAttribute('aria-valuenow', Math.max(0, Math.min(Math.floor(c), Math.floor(d))));
    seekTrack.setAttribute('aria-valuetext', fmt(c) + ' / ' + fmt(d));
  }
  syncLyric(c);
  if (!playTrackCompleteSent && d > 25 && (c / d >= 0.72 || c >= 90)) {
    playTrackCompleteSent = true;
    const cur = currentTrack();
    if (cur) sendTasteSignal('complete', cur, { durationSec: d });
  }
});
function fmt(s) {
  if (!isFinite(s) || s < 0) return '0:00';
  s = Math.floor(s);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const seekTrack = $('#seekTrack'), seekTip = $('#seekTip');
seekTrack.addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowDown','ArrowUp','ArrowRight','Home','End'].includes(e.key)) return;
  e.preventDefault();
  e.stopPropagation();
  const d = audio.duration;
  if (pendingSwitch || !Number.isFinite(d) || d <= 0) return;
  const delta = ['ArrowLeft','ArrowDown'].includes(e.key) ? -5 : 5;
  audio.currentTime = e.key === 'Home' ? 0 : e.key === 'End' ? d : Math.min(d, Math.max(0, audio.currentTime + delta));
});
seekTrack.addEventListener('mousemove', (e) => {
  if (!audio.duration || !isFinite(audio.duration)) { seekTip.classList.remove('show'); return; }
  const rect = seekTrack.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  seekTip.textContent = fmt(ratio * audio.duration);
  seekTip.style.left = `${ratio * 100}%`;
  seekTip.classList.add('show');
});
seekTrack.addEventListener('mouseleave', () => seekTip.classList.remove('show'));

dragControl(seekTrack, (ratio) => { if (audio.duration) audio.currentTime = ratio * audio.duration; });
const volFill = $('#volFill');
function setVolume(ratio) {
  const r = Math.min(1, Math.max(0, ratio));
  audio.volume = r;
  if (r > 0) lastVolume = r;
  $('#volTrack').setAttribute('aria-valuenow', Math.round(r * 100));
  $('#volTrack').setAttribute('aria-valuetext', Math.round(r * 100) + '%');
  $('#volMuteBtn').title = r ? '静音 (M)' : '取消静音 (M)';
  $('#volMuteBtn').setAttribute('aria-pressed', String(!r));
  volFill.style.width = (r * 100) + '%';
  $('#volIcon').innerHTML = r === 0 ? SVG.volMute : (r < 0.45 ? SVG.volLow : SVG.volHigh);
}
const lastAudible = Number(localStorage.getItem('attune_audible_level'));
if (lastAudible > 0 && lastAudible <= 1) lastVolume = lastAudible;
const rememberedVolume = Number(localStorage.getItem('attune_output_level') ?? lastVolume);
setVolume(Number.isFinite(rememberedVolume) ? rememberedVolume : lastVolume);
let saveVolumeTimer;
function saveVolume() {
  try {
    localStorage.setItem('attune_output_level', String(audio.volume));
    localStorage.setItem('attune_audible_level', String(lastVolume));
  } catch {}
}
window.addEventListener('pagehide', saveVolume);
listenAudio('volumechange', () => {
  clearTimeout(saveVolumeTimer);
  saveVolumeTimer = setTimeout(saveVolume,180);
});
$('#volTrack').addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const steps = {ArrowUp:5, ArrowRight:5, ArrowLeft:-5, ArrowDown:-5, Home:-100, End:100};
  if (!Object.hasOwn(steps,e.key)) return;
  e.preventDefault(); e.stopPropagation();
  setVolume((Math.round(audio.volume * 100) + steps[e.key]) / 100);
});
// Accumulate fine trackpad deltas, with a small cap per event so inertial
// tails and a wheel with accelerated line settings cannot jump to full volume.
function bindPlayerWheel(element, apply) {
  let pending = 0, last = 0;
  element.addEventListener('wheel', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    event.stopPropagation();
    const now = performance.now();
    if (now - last > 170 || pending * event.deltaY < 0) pending = 0;
    last = now;
    pending += event.deltaMode ? Math.sign(event.deltaY)*50 : event.deltaY;
    if (Math.abs(pending) < 40) return;
    const step = -Math.sign(pending);
    pending = 0;
    apply(step);
  }, {passive:false});
}
const volumeControl = $('#player .vol');
let volumeHintTimer;
bindPlayerWheel(volumeControl, step => {
  setVolume((Math.round(audio.volume*100) + step*3)/100);
  volumeControl.dataset.level = $('#volTrack').getAttribute('aria-valuetext');
  clearTimeout(volumeHintTimer);
  volumeHintTimer = setTimeout(()=>delete volumeControl.dataset.level,850);
});
bindPlayerWheel(seekTrack, step => {
  const end = audio.duration;
  if (pendingSwitch || !Number.isFinite(end) || end <= 0) return;
  audio.currentTime = Math.max(0, Math.min(end, audio.currentTime + 5*step));
});
dragControl($('#volTrack'), setVolume);
$('#volMuteBtn').onclick = () => {
  if (audio.volume > 0) { lastVolume = audio.volume; setVolume(0); }
  else setVolume(lastVolume || 0.75);
};

function dragControl(track, onSet) {
  const handle = (e) => {
    const rect = track.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    onSet(Math.min(1, Math.max(0, x / rect.width)));
  };
  let dragging = false;
  const down = (e) => { dragging = true; handle(e); e.preventDefault(); };
  track.addEventListener('mousedown', down);
  track.addEventListener('touchstart', down, { passive: false });
  window.addEventListener('mousemove', (e) => dragging && handle(e));
  window.addEventListener('touchmove', (e) => dragging && handle(e), { passive: false });
  window.addEventListener('mouseup', () => dragging = false);
  window.addEventListener('touchend', () => dragging = false);
}

/* ------------------------------------------------------------------ */
/* Sleep Timer                                                         */
/* ------------------------------------------------------------------ */
function updateMoreDot() {
  // Persistent playback settings have their own status labels in the menu.
  $('#moreActiveDot').hidden = !unreadDownloadIssue;
  $('#playerMoreBtn').title = ['更多播放选项', unreadDownloadIssue && '下载异常，点击查看',
    sleepMode && '定时已开启', wantsEq() && '均衡器已开启', playbackSpeed !== 1 && `${playbackSpeed}×`].filter(Boolean).join(' · ');
}

function syncSleepQuickUI(shortTxt = '') {
  const btn = $('#sleepQuickBtn');
  const tag = $('#sleepMiniTag');
  if (btn) btn.classList.toggle('on', Boolean(sleepMode));
  if (tag) {
    tag.textContent = shortTxt;
    tag.hidden = !shortTxt;
  }
  if ($('#sbSleepPill')) {
    $('#sbSleepPill').hidden = !shortTxt;
    if ($('#sbSleepPillTxt')) $('#sbSleepPillTxt').textContent = shortTxt ? `睡眠定时 · ${shortTxt}` : '';
  }
  syncSidebarLiveContainer();
}

function syncSidebarLiveContainer() {
  const box = $('#sidebarLiveStatus');
  if (!box) return;
  const anyVisible = ($('#sbSleepPill') && !$('#sbSleepPill').hidden);
  box.hidden = !anyVisible;
}
if ($('#sbSleepPill')) {
  $('#sbSleepPill').onclick = () => { closeAllMenus(); $('#sleepModal').hidden = false; };
}

function clearSleepTimer() {
  sleepMode = null; sleepEndAt = 0;
  if (sleepInterval) { clearInterval(sleepInterval); sleepInterval = null; }
  $('#sleepStatusText').textContent = '当前未开启定时';
  syncSleepQuickUI('');
  updateMoreDot();
}

function setSleepTimer(val) {
  clearSleepTimer();
  if (val === '0') { toast('已关闭睡眠定时'); return; }
  if (val === 'track') {
    sleepMode = 'track';
    $('#sleepStatusText').textContent = '播完当前曲目后自动暂停';
    syncSleepQuickUI('1首');
    updateMoreDot();
    toast('已设为播完当前曲目后暂停');
    return;
  }
  const mins = Number(val);
  if (mins > 0) {
    sleepMode = 'time';
    sleepEndAt = Date.now() + mins * 60 * 1000;
    const tick = () => {
      const remMs = sleepEndAt - Date.now();
      if (remMs <= 0) { clearSleepTimer(); audio.pause(); toast('睡眠定时已到，已暂停播放'); return; }
      const remMin = Math.ceil(remMs / 60000);
      $('#sleepStatusText').textContent = `将在约 ${remMin} 分钟后暂停播放`;
      syncSleepQuickUI(`${remMin}m`);
    };
    tick();
    sleepInterval = setInterval(tick, 10000);
    updateMoreDot();
    toast(`已开启 ${mins} 分钟睡眠定时`);
  }
}

if ($('#sleepQuickBtn')) $('#sleepQuickBtn').onclick = () => { closeAllMenus(); $('#sleepModal').hidden = false; };
$('#sleepModalClose').onclick = () => { $('#sleepModal').hidden = true; };
$('#sleepModal').addEventListener('click', (e) => { if (e.target.id === 'sleepModal') $('#sleepModal').hidden = true; });
$$('[data-sleep]').forEach(btn => { btn.onclick = () => { setSleepTimer(btn.dataset.sleep); $('#sleepModal').hidden = true; }; });

/* ------------------------------------------------------------------ */
/* Precision Multi-Source Synced Lyrics & Guaranteed Smooth Scroll     */
/* ------------------------------------------------------------------ */
let lyricLines = [];
let lyricActive = -1;
let lyricAlts = [];
let lyricAltIdx = 0;
let lyricManual = false;
let lyricRetryTimer = 0;
let lyricStatus = '';

// Both buttons drive the same selection, offset and native overlay. Store a
// short content fingerprint, never response order or the text itself.
function lyricVersionId(lrc) {
  let hash = 2166136261;
  for (let i = 0; i < lrc.length; i++) hash = Math.imul(hash ^ lrc.charCodeAt(i), 16777619);
  return lrc.length + '-' + (hash >>> 0).toString(36);
}

function savedLyricVersion(track, next) {
  const key = recordingKey(track);
  if (!key) return '';
  try {
    const map = JSON.parse(localStorage.getItem('attune_lrc_versions') || '{}');
    if (next === undefined) return map[key] || '';
    delete map[key];
    if (next) map[key] = next;
    const keys = Object.keys(map);
    if (keys.length > 200) delete map[keys[0]];
    localStorage.setItem('attune_lrc_versions', JSON.stringify(map));
  } catch {}
  return '';
}

const lyricTools = $$('.lyric-tools-btn').map(button => {
  const pop = document.getElementById(button.getAttribute('aria-controls'));
  pop.append($('#lyricTools').content.cloneNode(true));
  button.setAttribute('aria-expanded', 'false');
  button.onclick = e => {
    e.stopPropagation();
    const open = pop.hidden;
    closeAllMenus();
    if (open) {
      syncLyricTools();
      pop.hidden = false;
      button.setAttribute('aria-expanded', 'true');
    }
  };
  pop.addEventListener('click', e => e.stopPropagation());
  const retry = pop.querySelector('[data-rematch]');
  const select = pop.querySelector('select');
  const cycle = pop.querySelector('.ltp-alt-btn');
  const offsets = pop.querySelectorAll('[data-offset]');
  retry.onclick = () => loadLyrics(currentTrack(), true);
  select.onchange = () => chooseLyricVersion(select.value);
  cycle.onclick = cycleLyricVersion;
  for (const btn of offsets) btn.onclick = () => adjustLyricOffset(Number(btn.dataset.offset) || -lyricOffset);
  return {retry, select, cycle, offsets, status:pop.querySelector('.ltp-meta')};
});

function syncLyricTools() {
  const ready = !!lyricLines.length;
  const current = lyricAlts[lyricAltIdx];
  const offset = lyricOffset ? (lyricOffset > 0 ? '提前 ' : '延后 ') + Math.abs(lyricOffset).toFixed(1) + ' 秒' : '无偏移';
  for (const {retry,select,cycle,offsets,status} of lyricTools) {
    retry.disabled = !currentTrack() || !!lyricLookupController;
    status.textContent = lyricStatus || (ready
      ? lyricSourceLabel + ' · ' + (lyricIsTimed ? offset : '按进度滚动')
      : (currentTrack() ? '暂未找到歌词' : '请先选择歌曲'));
    select.replaceChildren(new Option('自动匹配', ''));
    lyricAlts.forEach((item,i) => select.add(new Option(`${i+1} · ${item.source}`,item.id)));
    select.value = lyricManual && current ? current.id : '';
    select.hidden = !ready;
    cycle.hidden = lyricAlts.length < 2;
    for (const btn of offsets) btn.disabled = !ready || !lyricIsTimed;
  }
}

function chooseLyricVersion(id) {
  const track = currentTrack();
  if (!track || recordingKey(track) !== lyricRecording) return;
  const index = id ? lyricAlts.findIndex(item => item.id === id) : 0;
  if (!lyricAlts[index]) return;
  savedLyricVersion(track,id);
  lyricManual = !!id;
  lyricAltIdx = index;
  lyricStatus = '';
  const item = lyricAlts[index];
  renderLyricCandidate(item.lyric,item.source);
  toast((lyricManual ? '已为本曲记住 · ' : '自动匹配 · ') + item.source);
}

function cycleLyricVersion() {
  if (lyricAlts.length >= 2) chooseLyricVersion(lyricAlts[(lyricAltIdx+1)%lyricAlts.length].id);
  else if (currentTrack() && !lyricLookupController) loadLyrics(currentTrack(),true);
}

function recordingKey(track) {
  if (!track) return '';
  if (track.is_local) return 'file:' + (track.local_path || track.track_id);
  const id = String(track.identifier || '');
  if (track.source_id && id && !id.includes('::')) return track.source_id + ':' + id;
  return JSON.stringify([track.source_id, track.token, track.track_id, track.song_name, track.singers]);
}

function lyricCacheKey(track, seconds) {
  return JSON.stringify([recordingKey(track), Math.round(seconds)]);
}

function alignLyricsToMedia(track, seconds) {
  const known = Number.isFinite(seconds) && seconds > 20;
  if (lyricRecording !== recordingKey(track) ||
      (known && Math.abs(lyricFetchedDuration - seconds) > 1.5)) {
    loadLyrics(track, false, known ? seconds : 0);
  }
}

function clearLyrics(loading = false) {
  clearTimeout(lyricRetryTimer);
  lyricRequestId++;
  lyricLookupController?.abort();
  lyricLookupController = null;
  lyricRecording = '';
  lyricLines = []; lyricActive = -1; lyricIsTimed = true; lyricSourceLabel = '';
  lyricAlts = []; lyricAltIdx = 0;
  lyricManual = false;
  lyricStatus = loading ? '正在匹配同步歌词…' : '';
  for (const s of [$('#lyricsScroll'), $('#immersiveLyricsScroll')]) {
    s.innerHTML = loading ? '<div class="empty">正在匹配同步歌词…</div>' : '';
    s.scrollTop = 0;
  }
  $('#npMiniLyric').textContent = '';
  syncLyricTools();
}

function lyricOffsetKey(track) {
  const key = recordingKey(track);
  const version = lyricRecording === key && lyricAlts[lyricAltIdx];
  return version ? key + '/' + version.id : key;
}

function loadSavedLyricOffset(track) {
  if (!track) return 0;
  try {
    const map = JSON.parse(localStorage.getItem('attune_lrc_offsets') || '{}');
    const v = Number(map[lyricOffsetKey(track)] ?? map[recordingKey(track)]);
    return isFinite(v) ? v : 0;
  } catch { return 0; }
}
function saveLyricOffset(track, off) {
  if (!track) return;
  try {
    const map = JSON.parse(localStorage.getItem('attune_lrc_offsets') || '{}');
    const key = lyricOffsetKey(track);
    delete map[recordingKey(track)]; // migrate pre-version adjustments
    if (Math.abs(off) < 0.05) delete map[key];
    else map[key] = off;
    const keys = Object.keys(map);
    if (keys.length > 200) delete map[keys[0]];
    localStorage.setItem('attune_lrc_offsets', JSON.stringify(map));
  } catch {}
}

function renderLyricCandidate(lrcText, srcLabel) {
  const targets = [$('#lyricsScroll'), $('#immersiveLyricsScroll')];
  const parsed = parseLRC(lrcText || '');
  lyricLines = parsed.lines;
  lyricIsTimed = parsed.timed;
  lyricSourceLabel = srcLabel || (parsed.timed ? '同步歌词' : '纯文本歌词');

  lyricOffset = loadSavedLyricOffset(currentTrack());
  syncLyricTools();
  targets.forEach(scroll => {
    scroll.innerHTML = '';
    lyricLines.forEach((l, i) => {
      const d = document.createElement('div');
      d.className = 'lr' + (l.t == null ? ' plain' : '');
      d.dataset.i = i;
      d.innerHTML = `<span class="lr-txt">${esc(l.text)}</span>` + (l.sub ? `<span class="lr-sub">${esc(l.sub)}</span>` : '');
      if (l.t != null) {
        d.title = 'Shift + 单击对齐正在唱的一句 · 双击跳到此句';
        d.onclick = ev => {
          if (!ev.shiftKey || pendingSwitch || mediaTrack !== currentTrack()) return;
          ev.stopPropagation();
          adjustLyricOffset(l.t - getRealPlaybackTime() - lyricOffset);
        };
        d.ondblclick = (ev) => {
          ev.stopPropagation();
          if (!ev.shiftKey && isFinite(audio.duration)) audio.currentTime = Math.max(0, l.t - lyricOffset);
        };
      }
      scroll.appendChild(d);
    });
  });
  syncLyric(getRealPlaybackTime(), true);
  if (!audio.paused) startKaraokeSweepLoop();
  pushNativeLyric(true);
}

async function loadLyrics(trackOrToken, forceRefresh = false, exactDurOverride = 0) {
  const track = (typeof trackOrToken === 'object' && trackOrToken) ? trackOrToken : currentTrack();
  if (!track || track !== currentTrack()) return;
  // Keep a working timeline visible during a duration correction or rematch.
  const keep = lyricRecording === recordingKey(track) && !!lyricLines.length;
  if (keep) {
    clearTimeout(lyricRetryTimer);
    lyricRequestId++;
    lyricLookupController?.abort();
    lyricStatus = '正在重新匹配…';
  } else {
    clearLyrics(true);
    lyricRecording = recordingKey(track);
    lyricOffset = loadSavedLyricOffset(track);
    pushNativeLyric(true);
  }
  const reqId = lyricRequestId;
  const valid = () => reqId === lyricRequestId && track === currentTrack() && lyricRecording === recordingKey(track);
  const token = typeof trackOrToken === 'string' ? trackOrToken : track.token;
  const durVal = exactDurOverride > 20
    ? exactDurOverride
    : ((isFinite(audio.duration) && audio.duration > 20 && mediaTrack === track && !pendingSwitch) ? audio.duration : (Number(track.duration_sec) || parseDurSecs(track.duration) || 0));
  lyricFetchedDuration = durVal;
  const controller = lyricLookupController = new AbortController();
  syncLyricTools();
  let retry = false;
  try {
    const data = token || track.song_name
      ? await requestLyrics(track,durVal,{token,force:forceRefresh,controller}) : {};
    if (!valid()) return;
    const candidates = new Map();
    const add = item => {
      const lyric = typeof item?.lyric === 'string' ? item.lyric.trim() : '';
      if (!lyric || !lyric.replace(/\[[^\]]*\]/g,'').trim()) return;
      const id = lyricVersionId(lyric);
      if (!candidates.has(id)) candidates.set(id, {id, lyric, source:item.source || '同步歌词'});
    };
    // Preserve a working synced result if the only new response is plain text.
    if (keep && lyricIsTimed && data?.lyric && data.timed === false) add(lyricAlts[lyricAltIdx]);
    add(data);
    if (Array.isArray(data.alternatives)) data.alternatives.forEach(add);
    if (!candidates.size) {
      lyricStatus = keep ? '未找到更合适的版本，已保留当前歌词' : '暂未找到歌词';
      retry = !keep && !forceRefresh && !!track.song_name;
      return;
    }
    // Preserve the previous selection while a forced, wider search runs.
    if (keep && forceRefresh) lyricAlts.forEach(add);
    const preferred = savedLyricVersion(track);
    lyricAlts = [...candidates.values()];
    lyricAltIdx = lyricAlts.findIndex(item => item.id === preferred);
    lyricManual = lyricAltIdx >= 0;
    if (!lyricManual) lyricAltIdx = 0;
    // A fast lookup or a local sidecar can omit a previously chosen version.
    retry = !!preferred && !lyricManual && !forceRefresh;
    lyricStatus = '';
    const item = lyricAlts[lyricAltIdx];
    renderLyricCandidate(item.lyric,item.source);
    // A warm cache can contain a short preview from a transient provider
    // response. Search once in the background without interrupting playback
    // or overriding local sidecars and manually selected timelines.
    if (!forceRefresh && !track.is_local && !lyricManual &&
        (!lyricIsTimed || (durVal > 60 && lyricLines.at(-1)?.t < durVal * .4))) retry = true;
  } catch {
    if (!valid()) return;
    lyricStatus = keep ? '重新匹配失败，已保留当前歌词' : '歌词加载失败';
    retry = !keep && !forceRefresh;
  } finally {
    if (controller === lyricLookupController) {
      lyricLookupController = null;
      syncLyricTools();
      if (!lyricLines.length) {
        for (const s of [$('#lyricsScroll'), $('#immersiveLyricsScroll')]) {
          const empty = document.createElement('div');
          empty.className = 'empty';
          empty.textContent = lyricStatus + ' · ';
          const btn = document.createElement('button');
          btn.className = 'link-btn';
          btn.textContent = '重新匹配';
          btn.onclick = () => loadLyrics(currentTrack(),true);
          empty.append(btn);
          s.replaceChildren(empty);
        }
      }
      if (retry) lyricRetryTimer = setTimeout(() => {
        if (valid() && !lyricManual && navigator.onLine !== false) loadLyrics(track,true);
      }, 1500);
    }
  }
}

window.addEventListener('online', () => {
  const track = currentTrack();
  if (track && mediaTrack === track && !pendingSwitch && !lyricLookupController && !lyricLines.length)
    loadLyrics(track, true);
});

function parseLRC(text) {
  if (!text || !text.trim()) return { lines: [], timed: false };
  const WATERMARK = /^(@migu\s*music@|migu\s*music|qq音乐|酷我音乐|酷狗音乐|网易云音乐)$/i;
  const timed = [], plain = [];
  const embeddedOffsetSec = Number(text.match(/^\s*\[offset:\s*([+-]?\d+)\s*\]/im)?.[1] || 0) / 1000;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const times = [...line.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
    const content = line.replace(/\[[^\]]*\]/g, '').trim();
    if (!content || WATERMARK.test(content)) continue;
    if (times.length) {
      for (const m of times) {
        const ms = m[3] ? Number('0.' + m[3]) : 0;
        const sec = Math.max(0, Number(m[1]) * 60 + Number(m[2]) + ms - embeddedOffsetSec);
        timed.push({ t: sec, text: content });
      }
    } else if (!/^\[(ti|ar|al|by|offset):/i.test(line)) {
      plain.push({ t: null, text: content, sub: '' });
    }
  }
  if (!timed.length) return { lines: plain, timed: false };
  timed.sort((a, b) => a.t - b.t);
  const merged = [];
  for (const item of timed) {
    const prev = merged[merged.length - 1];
    if (prev && Math.abs(prev.t - item.t) <= 0.14 && !prev.sub && prev.text !== item.text) prev.sub = item.text;
    else merged.push({ t: item.t, text: item.text, sub: '' });
  }
  return { lines: merged, timed: true };
}

function syncLyric(c, forceScroll = false) {
  if (!lyricLines.length) return;
  let idx = -1;
  if (lyricIsTimed && lyricLines[0].t != null) {
    idx = attuneLyricIndex(lyricLines, c + lyricOffset, lyricActive);
  } else if (isFinite(audio.duration) && audio.duration > 10) {
    // Graceful proportional scrolling when a rare track only has untimed plain-text lyrics
    const ratio = Math.min(0.999, Math.max(0, c / audio.duration));
    idx = Math.floor(ratio * lyricLines.length);
  }
  if (idx === lyricActive && !forceScroll) return;
  lyricActive = idx;
  $('#npMiniLyric').textContent = idx >= 0 ? lyricLines[idx].text : '';
  syncLyricScroll(forceScroll);
  pushNativeLyric(false);
}

function updateSubtleKaraokeSweep(c) {
  if (!lyricIsTimed || lyricActive < 0 || !lyricLines[lyricActive]) return;
  const curL = lyricLines[lyricActive];
  const nextL = lyricLines[lyricActive + 1];
  const startT = curL.t;
  const endT = nextL && nextL.t > startT ? nextL.t : (startT + 4.5);
  const dur = Math.max(0.6, Math.min(10, endT - startT));
  const pct = Math.max(0, Math.min(100, ((c + lyricOffset - startT) / dur) * 100));
  const val = pct.toFixed(1) + '%';
  const sideAct = openCols.lyrics && $('#lyricsScroll').querySelector('.lr.active');
  if (sideAct) sideAct.style.setProperty('--k-pct', val);
  const immAct = !$('#immersiveOverlay').hidden && $('#immersiveLyricsScroll').querySelector('.lr.active');
  if (immAct) immAct.style.setProperty('--k-pct', val);
}

let karaokeRafId = 0;
function startKaraokeSweepLoop() {
  if (karaokeRafId) return;
  const tick = () => {
    if (audio.paused || !lyricLines.length) { karaokeRafId = 0; return; }
    if (!document.hidden && !pendingSwitch && mediaTrack === currentTrack()) {
      const t = getRealPlaybackTime();
      syncLyric(t);
      if (openCols.lyrics || !$('#immersiveOverlay').hidden) updateSubtleKaraokeSweep(t);
    }
    karaokeRafId = requestAnimationFrame(tick);
  };
  karaokeRafId = requestAnimationFrame(tick);
}
listenAudio('play', startKaraokeSweepLoop);
listenAudio('playing', startKaraokeSweepLoop);

function syncLyricScroll(instant) {
  const idx = lyricActive;
  const targets = [
    { el: $('#lyricsScroll'), visible: openCols.lyrics },
    { el: $('#immersiveLyricsScroll'), visible: !$('#immersiveOverlay').hidden },
  ];
  targets.forEach(({ el, visible }) => {
    if (!el) return;
    el.querySelectorAll('.lr.active').forEach(n => { n.classList.remove('active'); n.style.removeProperty('--k-pct'); });
    if (idx < 0) {
      if (visible) el.scrollTop = 0;
      return;
    }
    const node = el.querySelector(`.lr[data-i="${idx}"]`);
    if (node) {
      node.classList.add('active');
      if (visible) {
        const elRect = el.getBoundingClientRect();
        const nodeRect = node.getBoundingClientRect();
        const delta = (nodeRect.top - elRect.top) - (el.clientHeight * 0.42) + (nodeRect.height / 2);
        const top = Math.max(0, el.scrollTop + delta);
        el.scrollTo({ top, behavior: instant ? 'auto' : 'smooth' });
      }
    }
  });
  updateSubtleKaraokeSweep(audio.currentTime || 0);
}

/* ------------------------------------------------------------------ */
/* Downloads & Two-Step Select-Then-Confirm Multi-Source Quality Picker */
/* ------------------------------------------------------------------ */
const DL_QUALITY_LABELS = { standard: '标准', high: '极高', lossless: '无损格式', hires: 'Hi-Res' };
const DL_TIER_ORDER = ['standard', 'high', 'lossless', 'hires'];
let defaultDlQuality = localStorage.getItem('attune_dl_quality') || 'high';
if (!DL_QUALITY_LABELS[defaultDlQuality]) defaultDlQuality = 'high';
let dlAskSingleQuality = localStorage.getItem('attune_dl_ask_single') !== 'false';
let pendingSingleDl = null; // { track, btn, replaceExisting }
let dlPickerReqId = 0;
let dlSelectedTier = defaultDlQuality;
let dlLoadedAlts = [];
let dlAvailableTiers = [];
let dlSelectedAltIdx = -1;

function syncDlQualityPrefsUI() {
  $$('#prefDlQualityTabs [data-pref-dlq]').forEach(b => b.classList.toggle('active', b.dataset.prefDlq === defaultDlQuality));
  if ($('#prefDlAskSingleChk')) $('#prefDlAskSingleChk').checked = dlAskSingleQuality;
  if ($('#batchQualitySel')) $('#batchQualitySel').value = defaultDlQuality;
}
syncDlQualityPrefsUI();
$$('#prefDlQualityTabs [data-pref-dlq]').forEach(b => {
  b.onclick = () => {
    defaultDlQuality = b.dataset.prefDlq;
    localStorage.setItem('attune_dl_quality', defaultDlQuality);
    syncDlQualityPrefsUI();
    toast(`默认下载音质已设为：${DL_QUALITY_LABELS[defaultDlQuality]}`);
  };
});
if ($('#prefDlAskSingleChk')) {
  $('#prefDlAskSingleChk').onchange = () => {
    dlAskSingleQuality = $('#prefDlAskSingleChk').checked;
    localStorage.setItem('attune_dl_ask_single', String(dlAskSingleQuality));
  };
}

function inferAltTier(alt) {
  if (!alt) return 'unknown';
  if (verifiedLossless(alt)) return alt.bit_depth >= 24 && alt.sample_rate >= 48000 ? 'hires' : 'lossless';
  if (alt.quality_basis === 'declared') return 'unknown';
  return ['standard','high'].includes(alt.quality_tier) ? alt.quality_tier : 'unknown';
}

function pickBestAltIndexForTier(alts, tier) {
  if (!alts || !alts.length) return -1;
  const isStudio = (a) => !a.version_tag || a.version_tag === '正式原版';
  // 1. Exact tier match among Official Studio Releases
  let idx = alts.findIndex(a => isStudio(a) && inferAltTier(a) === tier);
  if (idx >= 0) return idx;
  // 2. If user clicked 'lossless' and a platform offers 'hires' FLAC (24-bit lossless!), match it
  if (tier === 'lossless') {
    idx = alts.findIndex(a => isStudio(a) && inferAltTier(a) === 'hires');
    if (idx >= 0) return idx;
  }
  if (tier === 'hires') {
    idx = alts.findIndex(a => isStudio(a) && inferAltTier(a) === 'lossless');
    if (idx >= 0) return idx;
  }
  // 3. Exact tier match including Live
  idx = alts.findIndex(a => inferAltTier(a) === tier);
  if (idx >= 0) return idx;
  // 4. Highest available Official Studio Release
  const wantRank = DL_TIER_ORDER.indexOf(tier);
  let bestIdx = 0, bestDist = 99;
  alts.forEach((a, i) => {
    const r = DL_TIER_ORDER.indexOf(inferAltTier(a));
    const dist = Math.abs(r - wantRank) + (isStudio(a) ? 0 : 4);
    if (dist < bestDist) { bestDist = dist; bestIdx = i; }
  });
  return bestIdx;
}

function syncDlPickerSelectionUI() {
  $$('.dlq-opt').forEach(btn => {
    const q = btn.dataset.dlq;
    btn.classList.toggle('active', q === dlSelectedTier);
    const hasExact = dlAvailableTiers.includes(q) || (q === 'lossless' && dlAvailableTiers.includes('hires'));
    btn.classList.toggle('has-tier', dlLoadedAlts.length > 0 && hasExact);
    btn.classList.toggle('unavailable', dlLoadedAlts.length > 0 && !hasExact);
    const em = btn.querySelector('.dlq-avail');
    if (em) {
      em.textContent = !dlLoadedAlts.length ? '' : (hasExact ? '有源' : '无此档');
    }
  });

  $$('#dlqSourcesList .dlq-src-item').forEach(el => {
    el.classList.toggle('selected', Number(el.dataset.altIdx) === dlSelectedAltIdx);
  });

  const sumEl = $('#dlqSelSummary');
  const cfmBtn = $('#dlqConfirmBtn');
  const isReplace = Boolean(pendingSingleDl && pendingSingleDl.replaceExisting);
  if (dlSelectedAltIdx >= 0 && dlLoadedAlts[dlSelectedAltIdx]) {
    const alt = dlLoadedAlts[dlSelectedAltIdx];
    const altTier = inferAltTier(alt);
    const tierLbl = alt.quality_label || DL_QUALITY_LABELS[altTier] || '待确认';
    const platLbl = alt.source_label || alt.source || '官方音源';
    const vLbl = alt.version_tag || '正式原版';
    const szStr = alt.file_size ? ` · ${alt.file_size}` : '';
    const fallbackNote = (altTier !== dlSelectedTier && !(dlSelectedTier === 'lossless' && altTier === 'hires'))
      ? `（与偏好档位不同）`
      : '';
    if (sumEl) sumEl.textContent = `已选：${platLbl} · ${vLbl} · ${tierLbl}${szStr}${fallbackNote}`;
    if (cfmBtn) cfmBtn.textContent = `${isReplace ? '替换版本' : '立即下载'} · ${platLbl.replace(/音乐$/, '')} ${(alt.ext || 'mp3').toUpperCase()}`;
  } else {
    if (sumEl) sumEl.textContent = `已选：优先匹配正式原版 · ${DL_QUALITY_LABELS[dlSelectedTier] || '极高 320k'}`;
    if (cfmBtn) cfmBtn.textContent = isReplace ? '替换本地版本' : `立即下载 (${DL_QUALITY_LABELS[dlSelectedTier] || '极高'})`;
  }
}

function renderDlPickerList() {
  const listEl = $('#dlqSourcesList');
  const cntEl = $('#dlqSrcCount');
  if (!listEl) return;
  if (!dlLoadedAlts.length) {
    if (cntEl) cntEl.textContent = '智能匹配';
    listEl.innerHTML = `<div class="dlq-loading">未检索到多平台明细，点击右下角「立即下载」将自动匹配最佳音源</div>`;
    syncDlPickerSelectionUI();
    return;
  }
  if (cntEl) cntEl.textContent = `${dlLoadedAlts.length} 个正式/可选音源`;
  listEl.innerHTML = '';

  // Order rows so candidates matching active quality tier appear right at the top while keeping all platforms selectable!
  const orderedIndices = dlLoadedAlts.map((_, i) => i).sort((ia, ib) => {
    const a = dlLoadedAlts[ia], b = dlLoadedAlts[ib];
    const ta = inferAltTier(a), tb = inferAltTier(b);
    const matchA = ta === dlSelectedTier || (dlSelectedTier === 'lossless' && ta === 'hires');
    const matchB = tb === dlSelectedTier || (dlSelectedTier === 'lossless' && tb === 'hires');
    if (matchA !== matchB) return matchA ? -1 : 1;
    return ia - ib;
  });

  orderedIndices.forEach(idx => {
    const alt = dlLoadedAlts[idx];
    const tier = inferAltTier(alt);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dlq-src-item' + (idx === dlSelectedAltIdx ? ' selected' : '');
    btn.dataset.altIdx = String(idx);
    btn.title = '单击选中此音源版本 · 双击直接开始下载';
    const isStudio = !alt.version_tag || alt.version_tag === '正式原版';
    const vtagHtml = isStudio
      ? `<span class="dlq-pill studio">正式原版</span>`
      : `<span class="dlq-pill">${esc(alt.version_tag)}</span>`;
    const qualCls = tier === 'hires' ? 'hires' : (verifiedLossless(alt) ? 'll' : '');
    const qualTxt = esc(streamDescription(alt));
    btn.innerHTML = `
      <span class="dlq-radio" aria-hidden="true"></span>
      <div class="dlq-src-main">
        <div class="dlq-src-title">${esc(alt.song_name)} · ${esc(alt.singers)}</div>
        <div class="dlq-src-sub">${esc(cleanAlbum(alt.album))} · ${esc(cleanDur(alt.duration, alt.duration_sec))}${alt.file_size ? ' · ' + esc(alt.file_size) : ''}</div>
      </div>
      <div class="dlq-src-badges">
        ${vtagHtml}
        <span class="dlq-pill ${qualCls}">${esc(qualTxt)}</span>
        <span class="dlq-pill plat">${sourceEmblem(alt.source_label || alt.source, false)}${esc(alt.source_label || alt.source)}</span>
      </div>`;
    btn.onclick = () => {
      dlSelectedAltIdx = idx;
      dlSelectedTier = tier;
      syncDlPickerSelectionUI();
    };
    btn.ondblclick = () => {
      dlSelectedAltIdx = idx;
      dlSelectedTier = tier;
      confirmSingleDownloadSelection();
    };
    listEl.appendChild(btn);
  });
  syncDlPickerSelectionUI();
  const selEl = listEl.querySelector('.dlq-src-item.selected');
  if (selEl) selEl.scrollIntoView({ block: 'nearest' });
}

async function loadDownloadSourcePicker(track, reqId) {
  const listEl = $('#dlqSourcesList');
  const cntEl = $('#dlqSrcCount');
  if (!listEl) return;
  dlLoadedAlts = [];
  dlAvailableTiers = [];
  dlSelectedAltIdx = -1;
  listEl.innerHTML = `<div class="dlq-loading"><span class="spin"></span> 正在并发探测 QQ / 网易云 / 酷狗 / 酷我 / 汽水正式原版…</div>`;
  if (cntEl) cntEl.textContent = '检索中…';
  syncDlPickerSelectionUI();
  try {
    const data = await fetch('/api/alternatives', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        song_name: track.song_name,
        singers: track.singers,
        duration_sec: track.duration_sec || 0,
        duration: track.duration || '',
        track_id: track.track_id,
      }),
    }).then(r => r.json());
    if (reqId !== dlPickerReqId) return;
    dlLoadedAlts = data.alternatives || [];
    dlAvailableTiers = Array.isArray(data.available_tiers) && data.available_tiers.length
      ? data.available_tiers
      : [...new Set(dlLoadedAlts.map(inferAltTier))];
    dlSelectedAltIdx = pickBestAltIndexForTier(dlLoadedAlts, dlSelectedTier);
    renderDlPickerList();
  } catch {
    if (reqId !== dlPickerReqId) return;
    if (cntEl) cntEl.textContent = '检索超时';
    listEl.innerHTML = `<div class="dlq-loading">检索超时，点击右下角「立即下载」将按所选音质直接下载</div>`;
    syncDlPickerSelectionUI();
  }
}

function closeDlQualityModal() {
  if ($('#dlQualityBackdrop')) $('#dlQualityBackdrop').hidden = true;
  pendingSingleDl = null;
}

function confirmSingleDownloadSelection() {
  const target = pendingSingleDl;
  const remember = $('#dlqSkipNextChk') && $('#dlqSkipNextChk').checked;
  if (remember) {
    defaultDlQuality = dlSelectedTier;
    dlAskSingleQuality = false;
    localStorage.setItem('attune_dl_quality', defaultDlQuality);
    localStorage.setItem('attune_dl_ask_single', 'false');
    syncDlQualityPrefsUI();
  }
  closeDlQualityModal();
  if (!target || !target.track) return;
  if (dlSelectedAltIdx >= 0 && dlLoadedAlts[dlSelectedAltIdx]) {
    const chosenAlt = dlLoadedAlts[dlSelectedAltIdx];
    const chosenTier = inferAltTier(chosenAlt);
    startDownload(chosenAlt, target.btn, false, chosenTier, {
      exactSource: true,
      forceReplace: Boolean(target.replaceExisting),
    });
  } else {
    startDownload(target.track, target.btn, false, dlSelectedTier, {
      forceReplace: Boolean(target.replaceExisting),
    });
  }
}

function requestSingleDownload(track, anchorBtn = null, pt = null) {
  if (!track) return;
  const already = Boolean(track.is_local || isTrackDownloaded(track));
  const dlTargetTrack = track.is_local
    ? {
        song_name: track.song_name,
        singers: track.singers,
        album: track.album || '',
        duration: track.duration || '',
        duration_sec: track.duration_sec || 0,
        track_id: `redl:${trackDlKey(track) || Date.now()}`,
        is_local: false,
      }
    : track;
  if (!dlAskSingleQuality && !already) {
    startDownload(dlTargetTrack, anchorBtn, false, defaultDlQuality);
    return;
  }
  closeAllMenus();
  pendingSingleDl = { track: dlTargetTrack, btn: anchorBtn, replaceExisting: already };
  dlSelectedTier = defaultDlQuality;
  dlLoadedAlts = [];
  dlAvailableTiers = [];
  dlSelectedAltIdx = -1;
  const pop = $('#dlQualityPop');
  $('#dlqTrackTitle').textContent = already
    ? `替换本地版本 ·《${stripSiteWm(track.song_name)}》`
    : `下载《${stripSiteWm(track.song_name)}》`;
  if ($('#dlqConfirmBtn')) $('#dlqConfirmBtn').textContent = already ? '确认替换' : '立即下载';
  if ($('#dlqSkipNextChk')) $('#dlqSkipNextChk').checked = false;
  syncDlPickerSelectionUI();
  if (pop) {
    pop.style.left = '';
    pop.style.top = '';
    pop.hidden = false;
  }
  if ($('#dlQualityBackdrop')) $('#dlQualityBackdrop').hidden = false;
  loadDownloadSourcePicker(track, ++dlPickerReqId);
}

if ($('#dlQualityPop')) $('#dlQualityPop').addEventListener('click', (e) => e.stopPropagation());
if ($('#dlQualityBackdrop')) {
  $('#dlQualityBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'dlQualityBackdrop') {
      const pop = $('#dlQualityPop');
      if (pop) {
        pop.classList.remove('shake-lock');
        void pop.offsetWidth;
        pop.classList.add('shake-lock');
      }
    }
  });
}
if ($('#dlqCloseBtn')) $('#dlqCloseBtn').onclick = closeDlQualityModal;
if ($('#dlqCancelBtn')) $('#dlqCancelBtn').onclick = closeDlQualityModal;
if ($('#dlqConfirmBtn')) $('#dlqConfirmBtn').onclick = () => confirmSingleDownloadSelection();
$$('.dlq-opt').forEach(btn => {
  btn.onclick = () => {
    dlSelectedTier = btn.dataset.dlq || defaultDlQuality;
    if (dlLoadedAlts.length) {
      dlSelectedAltIdx = pickBestAltIndexForTier(dlLoadedAlts, dlSelectedTier);
      renderDlPickerList();
    } else {
      syncDlPickerSelectionUI();
    }
  };
});

/* Floating Live Visual Download Progress Capsule State */
let liveDlHideDismissed = false;
let liveDlDoneTimer = null;

function showDownloadList() {
  if (!$('#immersiveOverlay').hidden) closeImmersive();
  setDock(true, 'downloads');
}

function markDownloadsRead() {
  unreadDownloadIssue = false;
  updateMoreDot();
}

function downloadHint(issue = unreadDownloadIssue) {
  if (issue) return '有异常';
  return activeLiveDls.size ? `${activeLiveDls.size} 项进行中` : '';
}

function syncDownloadStatus(issue = false) {
  const count = activeLiveDls.size;
  const visible = openCols.utility && utilityTab === 'downloads' && $('#immersiveOverlay').hidden;
  if (issue && !visible && $('#playerMoreMenu').hidden) unreadDownloadIssue = true;
  const hint = $('#playerMoreMenu [data-live-hint]');
  if (hint) hint.textContent = downloadHint(issue || unreadDownloadIssue);
  $('#tabDlCount').hidden = count === 0;
  $('#tabDlCount').textContent = count ? String(count) : '';
  $('#dlSummary').textContent = count ? `${count} 项进行中` : '下载任务';
  $('#dlClearBtn').hidden = !$('#dlList .dl-item:is(.done,.error)');
  updateMoreDot();
}

$('#dlClearBtn').onclick = () => {
  // Only remove finished rows from this session. Files and the local index stay intact.
  $$('#dlList .dl-item:is(.done,.error)').forEach(row => row.remove());
  if (!$('#dlList .dl-item')) {
    $('#dlList').innerHTML = '<li class="dl-empty">暂无下载任务</li>';
    $('#liveDlCapsule').hidden = true;
    clearTimeout(liveDlDoneTimer);
  }
  unreadDownloadIssue = false;
  syncDownloadStatus();
  toast('已清理结束的任务记录，下载文件已保留');
};

function renderLiveDlCapsule(finishedTitle = '', isError = false, errMsg = '') {
  const cap = $('#liveDlCapsule');
  if (!cap) return;
  const ring = $('#liveDlRingFg');
  const pctEl = $('#liveDlPctTxt');
  const titleEl = $('#liveDlTitleTxt');
  const tagEl = $('#liveDlQueueTag');
  const barEl = $('#liveDlBarFill');
  const metaEl = $('#liveDlMetaTxt');
  const CIRC = 94.25;

  if (activeLiveDls.size > 0) {
    clearTimeout(liveDlDoneTimer);
    cap.classList.remove('is-done');
    if (!liveDlHideDismissed) cap.hidden = false;
    const entries = [...activeLiveDls.values()];
    const cur = entries[entries.length - 1];
    const pct = Math.max(2, Math.min(99, Math.round(cur.pct || 0)));
    if (ring) ring.style.strokeDashoffset = (CIRC * (1 - pct / 100)).toFixed(2);
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    if (titleEl) titleEl.textContent = `正在下载《${cur.title}》`;
    if (tagEl) {
      tagEl.hidden = activeLiveDls.size <= 1;
      if (activeLiveDls.size > 1) tagEl.textContent = `队列 ${activeLiveDls.size} 首`;
    }
    const sizePart = cur.total > 0 ? `${mb(cur.done)} / ${mb(cur.total)}` : (cur.done > 0 ? mb(cur.done) : '正在连接音源…');
    const spdPart = cur.speed > 0 ? ` · ${mb(cur.speed)}/s` : '';
    if (metaEl) metaEl.textContent = `${cur.meta ? cur.meta + ' · ' : ''}${sizePart}${spdPart}`;
    return;
  }

  if (finishedTitle) {
    cap.classList.toggle('is-done', !isError);
    if (!liveDlHideDismissed) cap.hidden = false;
    const pct = isError ? 0 : 100;
    if (ring) ring.style.strokeDashoffset = (CIRC * (1 - pct / 100)).toFixed(2);
    if (pctEl) pctEl.textContent = isError ? '!' : '100%';
    if (barEl) barEl.style.width = isError ? '0%' : '100%';
    if (tagEl) tagEl.hidden = true;
    if (titleEl) titleEl.textContent = isError ? `下载异常：《${finishedTitle}》` : `下载完成：《${finishedTitle}》`;
    if (metaEl) metaEl.textContent = isError ? (errMsg || '音源连接异常') : '已写入本地 / NAS 离线曲库';
    clearTimeout(liveDlDoneTimer);
    liveDlDoneTimer = setTimeout(() => {
      if (activeLiveDls.size === 0) cap.hidden = true;
    }, 3200);
  } else {
    cap.hidden = true;
  }
}

if ($('#liveDlOpenListBtn')) $('#liveDlOpenListBtn').onclick = showDownloadList;
if ($('#liveDlHideBtn')) {
  $('#liveDlHideBtn').onclick = () => {
    markDownloadsRead();
    liveDlHideDismissed = true;
    if ($('#liveDlCapsule')) $('#liveDlCapsule').hidden = true;
  };
}

async function startDownload(t, btn, silent = false, quality = defaultDlQuality, opts = {}) {
  if (!t || t.is_local) return;
  const exactSource = Boolean(opts && opts.exactSource);
  const forceReplace = Boolean(opts && opts.forceReplace);
  const dk = trackDlKey(t);
  if (!forceReplace && dk && downloadedTrackKeys.has(dk)) {
    if (!silent) toast(`《${stripSiteWm(t.song_name)}》已在本地曲库，再次点击下载图标可换源/升级无损`);
    return;
  }
  if (btn) btn.classList.add('busy');
  let res;
  try {
    res = await fetch('/api/download', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: t.token || null,
        track_id: t.track_id,
        track: t,
        quality,
        exact_source: exactSource,
        force: forceReplace,
      }),
    }).then(r => r.json());
  } catch {
    res = null;
  }
  if (res?.skipped || res?.already_exists) {
    if (btn) btn.classList.remove('busy');
    if (res.already_exists) {
      const k = res.dl_key || dk;
      if (k) { downloadedTrackKeys.add(k); markRowDownloadedInDOM(k); }
      syncNowPlayingDlBtn();
    }
    if (!silent) toast(res.message || (res.already_exists ? '已在本地曲库中，已跳过' : '该歌曲正在下载中'));
    return;
  }
  if (activeLiveDls.size === 0) liveDlHideDismissed = false;
  const srcLabel = res?.source || cleanPlatformShort(t) || '';
  const qualLabel = res?.quality_label || DL_QUALITY_LABELS[res?.quality] || '';
  const item = addDlItem(t, srcLabel, qualLabel);
  if (!res?.download_id || res.error) {
    if (btn) btn.classList.remove('busy');
    reportDownloadIssue(item, t.song_name || '音频', res?.error || '下载启动失败，请重试');
    return;
  }
  const metaLabel = [srcLabel, qualLabel].filter(Boolean).join(' · ');
  await new Promise(resolve => trackDownload(res.download_id, item, btn, t, resolve, metaLabel));
}

function addDlItem(t, srcName = '', qualLabel = '') {
  const list = $('#dlList');
  const empty = list.querySelector('.dl-empty'); if (empty) empty.remove();
  const li = document.createElement('li');
  li.className = 'dl-item';
  const metaBadge = [srcName, qualLabel].filter(Boolean).join(' · ');
  li.innerHTML = `
    <div class="dl-name">${esc(t.song_name)} · ${esc(t.singers)}</div>
    ${metaBadge ? `<div style="font-size:10.5px;color:var(--muted);margin-top:2px">${esc(metaBadge)}</div>` : ''}
    <div class="dl-bar"><i></i></div>
    <div class="dl-stat"><span class="prog">准备中…</span><span class="s"></span></div>`;
  list.prepend(li);
  return li;
}

function reportDownloadIssue(item, title, message, interrupted = false) {
  item.classList.add('error');
  item.querySelector('.prog').textContent = interrupted ? '进度中断' : '失败';
  item.querySelector('.s').textContent = message;
  syncDownloadStatus(true);
  renderLiveDlCapsule(title, true, message);
}

function trackDownload(id, item, btn, trackObj = null, onFinish = null, metaLabel = '') {
  let settled = false;
  const songTitle = stripSiteWm((trackObj && trackObj.song_name) || '音频');
  activeLiveDls.set(id, { title: songTitle, meta: metaLabel, done: 0, total: 0, speed: 0, pct: 4 });
  syncDownloadStatus();
  renderLiveDlCapsule();
  let es;
  const finish = (message = '', interrupted = false) => {
    if (settled) return;
    settled = true;
    es?.close();
    activeLiveDls.delete(id);
    if (btn) btn.classList.remove('busy');
    if (message) reportDownloadIssue(item, songTitle, message, interrupted);
    else {
      syncDownloadStatus();
      renderLiveDlCapsule(songTitle);
    }
    onFinish?.();
  };
  const lostProgress = () => finish('请在下载目录确认文件状态', true);
  try {
    es = new EventSource(`/api/download/${id}/progress`);
  } catch { lostProgress(); return; }
  es.onerror = lostProgress;
  es.addEventListener('progress', (ev) => {
    if (settled) return;
    let d;
    try { d = JSON.parse(ev.data); } catch { lostProgress(); return; }
    if (!['starting', 'downloading', 'done', 'error'].includes(d?.status)) { lostProgress(); return; }
    if (d.status === 'error') { finish(d.message || '下载失败，请重试'); return; }
    const bar = item.querySelector('.dl-bar i');
    const prog = item.querySelector('.prog');
    const s = item.querySelector('.s');
    const total = d.total || 0, done = d.downloaded || 0;
    const pct = total ? Math.min(100, done / total * 100) : 16;
    bar.style.width = pct + '%';
    prog.textContent = mb(done) + (total ? ' / ' + mb(total) : '');
    if (d.status === 'downloading' && d.speed) s.textContent = mb(d.speed) + '/s';
    if (activeLiveDls.has(id)) {
      activeLiveDls.set(id, { title: songTitle, meta: metaLabel, done, total, speed: d.speed || 0, pct });
      renderLiveDlCapsule();
    }
    if (d.status === 'done') {
      item.classList.add('done'); bar.style.width = '100%';
      prog.textContent = mb(d.total || done); s.textContent = '完成';
      const a = document.createElement('a');
      a.className = 'dl-save'; a.href = `/api/file/${id}`; a.textContent = '浏览器另存';
      a.setAttribute('download', '');
      item.appendChild(a);
      finish();
      if (trackObj) {
        const dk = trackDlKey(trackObj);
        if (dk) { downloadedTrackKeys.add(dk); markRowDownloadedInDOM(dk); }
        syncNowPlayingDlBtn();
      }
      loadStats();
      if (activeView === 'local') loadLocalLibrary();
    }
  });
}
function mb(b) { return (b / 1048576).toFixed(1) + 'MB'; }

/* ------------------------------------------------------------------ */
/* Toast & Mac Keyboard Shortcuts                                      */
/* ------------------------------------------------------------------ */
let toastTimer = null;
function toast(msg) {
  window.AttuneSettings?.notify(msg);
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

document.addEventListener('keydown', (e) => {
  if (playlistCreator.open || window.AttuneGallery?.isOpen() || e.isComposing) return;
  if ((e.ctrlKey || e.metaKey) && e.key === ',') {
    e.preventDefault();
    if (window.AttuneSettings?.open || $('#prefsModal').hidden) openPreferences('appearance'); else closePreferences();
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key === '[') { e.preventDefault(); navigateBack(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key === ']') { e.preventDefault(); navigateForward(); return; }
  if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'f')) {
    e.preventDefault();
    switchView('search');
    $('#searchInput').focus();
    $('#searchInput').select();
    return;
  }
  if (e.code === 'Escape') {
    const lyricToolsOpen = !$('#lrcToolsPop').hidden || !$('#immLyricPop').hidden;
    closeAllMenus();
    if (lyricToolsOpen) return;
    hideSearchSuggest();
    if ($('#dlQualityBackdrop') && !$('#dlQualityBackdrop').hidden) { closeDlQualityModal(); return; }
    const modals = ['#storageDirModal', '#coffeeModal', '#prefsModal', '#eqModal', '#altModal', '#sourcesModal', '#addToPlModal', '#sleepModal', '#reportModal', '#tasteModal'];
    for (const sel of modals) {
      if ($(sel) && !$(sel).hidden) {
        if (sel === '#prefsModal') closePreferences();
        else { $(sel).hidden = true; syncSidebarQuickActives(); }
        return;
      }
    }
    if (!$('#immersiveOverlay').hidden) { closeImmersive(); return; }
  }
  if (e.defaultPrevented || e.target.isContentEditable) return;
  if ((e.code === 'Space' || e.key === 'Enter') && e.target.closest?.('button,a,summary')) return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.closest?.('#appIconSettings, [role=slider], dialog[open], .modal-backdrop')) return;

  // Keyboard navigation across Search Results (↑ / ↓ + Enter to play)
  if (activeView === 'search' && searchResults.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter') && !e.altKey) {
    const rows = $$('#results .row');
    if (rows.length && (e.key === 'ArrowDown' || (e.key === 'ArrowUp' && searchKbdIndex >= 0))) {
      e.preventDefault();
      rows.forEach(r => r.classList.remove('kbd-focus'));
      searchKbdIndex = e.key === 'ArrowDown'
        ? (searchKbdIndex + 1) % rows.length
        : (searchKbdIndex - 1 + rows.length) % rows.length;
      rows[searchKbdIndex].classList.add('kbd-focus');
      rows[searchKbdIndex].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key === 'Enter' && searchKbdIndex >= 0 && rows[searchKbdIndex]) {
      e.preventDefault();
      rows[searchKbdIndex].ondblclick && rows[searchKbdIndex].ondblclick();
      return;
    }
  }

  if (e.key === '/') { e.preventDefault(); switchView('search'); $('#searchInput').focus(); return; }
  if (e.key === '?') { e.preventDefault(); openPreferences('about'); return; }
  if (e.code === 'Space') { e.preventDefault(); $('#playBtn').click(); }
  else if (e.code === 'ArrowRight' && (e.altKey || !$('#immersiveOverlay').hidden)) { e.preventDefault(); consecutiveErrors = 0; triggerImmSwipeVisual('next'); playNext(false); }
  else if (e.code === 'ArrowLeft' && (e.altKey || !$('#immersiveOverlay').hidden)) { e.preventDefault(); consecutiveErrors = 0; triggerImmSwipeVisual('prev'); playPrev(); }
  else if (e.code === 'ArrowUp') { e.preventDefault(); setVolume(audio.volume + 0.08); toast(`音量 ${Math.round(audio.volume * 100)}%`); }
  else if (e.code === 'ArrowDown') { e.preventDefault(); setVolume(audio.volume - 0.08); toast(`音量 ${Math.round(audio.volume * 100)}%`); }
  else if (e.key.toLowerCase() === 'm') { $('#volMuteBtn').click(); }
  else if (e.key.toLowerCase() === 'h') { const cur = currentTrack(); if (cur) toggleFavorite(cur); }
  else if (e.key.toLowerCase() === 'l' && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    if (!e.repeat) cycleLyricVersion();
  }
  else if (e.key.toLowerCase() === 'l') { toggleDockCol('lyrics'); }
  else if (e.key.toLowerCase() === 'f') {
    if ($('#immersiveOverlay').hidden) openImmersive();
    else closeImmersive();
  }
});

/* ------------------------------------------------------------------ */
/* Attune 知音 · Search Landing Inspiration Hub                        */
/* (Quote, annual charts, rotating genres and listener comments) */
/* ------------------------------------------------------------------ */
let currentQuoteData = null;
let quoteLastHourKey = '';
let activeHomeComment = null;

function renderAttuneQuote(q) {
  if (!q) return;
  currentQuoteData = q;
  if ($('#aqZh')) $('#aqZh').textContent = q.zh || '';
  if ($('#aqEn')) $('#aqEn').textContent = q.en || '';
  if ($('#aqCatPill')) $('#aqCatPill').textContent = q.cat || '此刻一言';
  if ($('#aqHourTag')) $('#aqHourTag').textContent = q.hour_label || '每小时更新';
  const citeParts = [q.author, q.source].filter(Boolean);
  if ($('#aqCite')) $('#aqCite').textContent = citeParts.length ? `—— ${citeParts.join(' · ')}` : '';
}

async function fetchAttuneQuote(refresh = false) {
  const btn = $('#aqRefreshBtn');
  if (btn && refresh) btn.disabled = true;
  try {
    const q = await fetch(`/api/quote${refresh ? '?refresh=1' : ''}`).then(r => r.json());
    if (q && q.ok) renderAttuneQuote(q);
  } catch {}
  if (btn) btn.disabled = false;
}

if ($('#aqRefreshBtn')) $('#aqRefreshBtn').onclick = () => fetchAttuneQuote(true);
if ($('#aqCopyBtn')) {
  $('#aqCopyBtn').onclick = () => {
    if (!currentQuoteData) return navigator.clipboard?.writeText(['#aqZh','#aqEn','#aqCite'].map(id => $(id).textContent).join('\n')).then(() => toast('已复制')).catch(() => toast('复制失败'));
    const text = `${currentQuoteData.zh}\n${currentQuoteData.en}\n—— ${[currentQuoteData.author, currentQuoteData.source].filter(Boolean).join(' · ')}`;
    navigator.clipboard?.writeText(text).then(() => toast('已复制中英双语名句与出处')).catch(() => toast('复制失败'));
  };
}
if ($('#aqMoodPlayBtn')) {
  $('#aqMoodPlayBtn').onclick = () => {
    const q = (currentQuoteData && currentQuoteData.mood) || '高山流水 纯音乐';
    quickSearchKeyword(q);
  };
}

// Auto-update quote on the hour while app is open!
setInterval(() => {
  const hk = `${new Date().getFullYear()}-${new Date().getMonth()}-${new Date().getDate()}-${new Date().getHours()}`;
  if (quoteLastHourKey && quoteLastHourKey !== hk) {
    quoteLastHourKey = hk;
    fetchAttuneQuote(false);
  }
}, 60 * 1000);

// Keep the home feed separate from the user's chart selection and active queue.
const homeGenres = ['all','new','cantonese','western','folk','rap','classic','jpkr','healing','soar'];
let homeTrendTracks = [], generalTracks = [], genreIndex = 0, trendSerial = 0;
let lastHomeSlot = -1, commentRequest;
function paintTrending(list, label) {
  const box = $('#homeTrendList');
  const previous = new Set(homeTrendTracks.map(t => t.song_name));
  const artists = new Set(), titles = new Set();
  const ordered = list.filter(t => t.song_name && !previous.has(t.song_name)).concat(list);
  const batch = [];
  for (const repeat of [false,true]) {
    for (const t of ordered) {
      if (batch.length===6) break;
      if (!t.song_name || titles.has(t.song_name) || (!repeat && artists.has(t.singers))) continue;
      artists.add(t.singers); titles.add(t.song_name); batch.push(t);
    }
  }
  homeTrendTracks = batch;
  $('#homeGenre').textContent = label;
  $('#homeTrendPlayAllBtn').disabled = !batch.length;
  if (!batch.length) {
    box.innerHTML = '<button class="btn-subtle" type="button">暂无榜单，重新加载</button>';
    box.firstElementChild.onclick = () => loadHotSearchChips(true);
    return;
  }
  box.replaceChildren(...batch.map((tr,i) => {
    const b = document.createElement('button');
    b.type='button'; b.className='hm-item';
    b.innerHTML = `<span class="hm-art"><img class="hm-cov" alt="" loading="lazy"><span class="hm-play">${SVG.play}</span></span>
      <span class="hm-meta"><strong>${esc(stripSiteWm(tr.song_name))}</strong><small>${esc(stripSiteWm(tr.singers))}</small></span>`;
    const img = b.querySelector('img');
    img.onerror = () => useAppIcon(img);
    img.src=coverSrcFor(tr) || appIconSrc();
    b.onclick = () => { isRoamMode=false; startQueueFromList(batch,i,'home_trend'); };
    return b;
  }));
}
function renderHomeTrendingFromCharts(list) {
  generalTracks = list || [];
  if (!homeTrendTracks.length || genreIndex===0) paintTrending(generalTracks, '综合');
}
async function changeGenre(index) {
  const id = ++trendSerial;
  const category = homeGenres[index];
  genreIndex = index;
  const refresh = $('#homeTrendRefresh');
  refresh.setAttribute('aria-busy','true');
  const controller = new AbortController(), cancel = setTimeout(() => controller.abort(), 12000);
  try {
    let pool = generalTracks;
    if (category!=='all' || !pool.length) {
      const data = await fetch('/api/charts?category='+category,{signal:controller.signal}).then(r=>r.json());
      pool = data.top100 || data.top50 || [];
    }
    if (id!==trendSerial) return;
    if (!pool.length) throw Error('No chart available');
    const genre = DEFAULT_CHART_CATS.find(c=>c.id===category);
    const start = Math.floor(Math.random()*Math.max(1,Math.min(pool.length-5,24)));
    paintTrending(pool.slice(start).concat(pool.slice(0,start)), category==='all'?'综合':genre.label);
  } catch {
    if (id!==trendSerial) return;
    if (generalTracks.length) {
      const split = Math.floor(Math.random()*generalTracks.length);
      paintTrending(generalTracks.slice(split).concat(generalTracks.slice(0,split)), '综合');
    } else if (!homeTrendTracks.length) paintTrending([], '');
  } finally {
    clearTimeout(cancel);
    if (id===trendSerial) refresh.removeAttribute('aria-busy');
  }
}
$('#homeTrendRefresh').onclick = () => changeGenre((genreIndex+1)%homeGenres.length);
$('#homeTrendPlayAllBtn').onclick = () => {
  if (homeTrendTracks.length) { isRoamMode = false; startQueueFromList(homeTrendTracks, 0, 'home_trend'); }
};
function renderHomeComment(c) {
  activeHomeComment=c;
  $('#homeCmtFoot').hidden=false;
  const block=$('#homeCmtText');
  block.textContent=c.content;
  block.scrollTop=0;
  block.classList.toggle('hc-long',c.content.length>72);
  $('#homeCmtSong').textContent=c.song_name;
  $('#homeCmtArtist').textContent=c.singers;
  $('#homeCmtUser').textContent=c.user || '知音乐迷';
  renderReviewLike($('#homeCmtLike'), c, c, toast);
  const img = $('#homeCmtCover');
  img.onerror=()=>{img.hidden=true};
  img.hidden=false;
  img.src=coverSrcFor(c);
  $('#homeCommentCard').classList.add('has-comment');
}
async function loadHomeComment(refresh=false, automatic=false) {
  if (commentRequest) return;
  const btn = $('#homeCmtNextBtn');
  const ctrl = commentRequest = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(),14000);
  btn.disabled=true;
  try {
    const args=new URLSearchParams({only:'comment'});
    if (refresh) args.set('refresh_cmt','1');
    if (activeHomeComment) args.set('previous',activeHomeComment.song_name);
    const data=await fetch('/api/home-fun?'+args,{signal:ctrl.signal}).then(r=>r.json());
    if (!data.hot_comment?.content) throw Error('empty');
    renderHomeComment(data.hot_comment);
  } catch {
    if (!activeHomeComment) $('#homeCmtText').textContent = '暂无热评，点右上角重新加载';
    else if (!automatic) toast('热评暂时没有更新');
  } finally {
    clearTimeout(timer);
    commentRequest=null;
    btn.disabled=false;
  }
}
$('#homeCmtNextBtn').onclick = () => loadHomeComment(true);
$('#homeCmtPlayBtn').onclick = () => {
  if (!activeHomeComment) return;
  const {song_name,singers,cover_url}=activeHomeComment;
  isRoamMode=false;
  startQueueFromList([{song_name,singers,cover_url,needs_resolve:true}],0,'home_comment');
};
function refreshHomeFeed() {
  if (document.hidden || !$('#placeholder').getClientRects().length) return;
  const slot = Math.floor(Date.now()/1800000);
  if (slot===lastHomeSlot) return;
  const first = lastHomeSlot===-1;
  lastHomeSlot=slot;
  loadHomeComment(!first,true);
  if (!first) changeGenre((genreIndex+1)%homeGenres.length);
  else if (slot%homeGenres.length) changeGenre(slot%homeGenres.length);
}
function initAttuneHomeFun() {
  quoteLastHourKey = `${new Date().getFullYear()}-${new Date().getMonth()}-${new Date().getDate()}-${new Date().getHours()}`;
  window.AttuneTimeline.mount({mobile:false,artwork:coverSrcFor,prefetch:queueMetadata.schedule,play(list,i,year) {
    isRoamMode=false;
    startQueueFromList(list,i,'home_era:'+year);
  }});
  fetchAttuneQuote(false);
  new IntersectionObserver(entries => { if (entries[0].isIntersecting) refreshHomeFeed(); }).observe($('#placeholder'));
  document.addEventListener('visibilitychange',refreshHomeFeed);
  setInterval(refreshHomeFeed,30000);
}

init();
initAttuneHomeFun();
