// One timeline for the native wrappers, LAN player and standalone phone.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // The chart and the active queue share these in-memory stores. Only exact
  // recordings can share lyrics; a forced refresh supersedes pending work.
  function memo(limit, ttl, usable) {
    const entries = new Map();
    function get(key) {
      const hit = entries.get(key);
      if (hit?.until > Date.now()) return hit.task;
      entries.delete(key);
    }
    function read(key, load, force = false) {
      const previous = !force && get(key);
      if (previous) return previous;
      const entry = {until:Date.now()+30000};
      const forget = () => { if (entries.get(key)===entry) entries.delete(key); };
      entry.task = Promise.resolve(load()).then(value => {
        if (usable(value)) {
          entry.until = Date.now()+ttl;
          entry.value = value;
        }
        else forget();
        return value;
      }, error => { forget(); throw error; });
      entries.delete(key);
      entries.set(key,entry);
      if (entries.size>limit) entries.delete(entries.keys().next().value);
      return entry.task;
    }
    // A completed hit can be painted in the current frame without flashing
    // an intermediate loading state. In-flight work still uses read/get.
    function peek(key) { return get(key) && entries.get(key).value; }
    return {read,get,peek,delete:key=>entries.delete(key),clear:()=>entries.clear()};
  }
  function canPrefetch(background=false) {
    const net = navigator.connection;
    return (!document.hidden || background===true) && navigator.onLine !== false && !net?.saveData &&
      !['slow-2g','2g'].includes(net?.effectiveType) &&
      !matchMedia('(prefers-reduced-data: reduce)').matches;
  }
  const cache = memo(128, 1800000, Boolean);
  const clean = s => String(s || '').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  function phoneArtwork(track, current) {
    const key = track.song_name + ' ' + String(track.singers || '').split(/[/+&、]/)[0].trim();
    return cache.read(key, () => findArtwork(track,key,current));
  }
  async function findArtwork(track, key, current) {
    const E = window.AttuneEngine;
    const artist = clean(track.singers);
    const title = clean(track.song_name);
    for (const lookup of [E.searchQQDirect, E.searchKuwo]) {
      if (current && !current()) return '';
      if (!lookup) continue;
      const rows = await lookup(key, 6).catch(() => []);
      const match = rows.find(t => {
        const singer = clean(t.singers);
        return singer && artist && t.cover_url && clean(t.song_name) === title &&
          (singer.includes(artist) || artist.includes(singer));
      });
      if (match) {
        const url = match.cover_url.replace(/^http:/, 'https:');
        return url;
      }
    }
    return '';
  }
  function coverOnly(url,mobile) {
    if (!url || /\.(?:m4a|mp3|flac|ape|ogg|opus|wav|aac|m3u8)(?:[?#]|$)/i.test(url)) return false;
    return mobile ? /^https?:\/\//i.test(url) : /^\/(?:api\/cover(?:\/|-url\?)|static\/)/.test(url);
  }

  // No player methods, stream URLs or audio elements enter this work queue.
  // Active work keeps its slot when the user skips so rapid skips cannot
  // multiply the number of background requests.
  function prefetcher({mobile, artwork, lyrics, comments, ready, backgroundPlayback}) {
    const covers = memo(64, 900000, Boolean);
    async function sleeve(track, current) {
      const url = mobile ? track.cover_url || await phoneArtwork(track) : artwork(track);
      if (!url || !current() || !canPrefetch() || !ready()) return;
      if (!coverOnly(url,mobile)) return;
      await covers.read(url, async () => {
        const image = new Image();
        image.decoding = 'async';
        if (!mobile) image.crossOrigin = 'anonymous';
        image.fetchPriority = 'low';
        image.referrerPolicy = 'no-referrer';
        const timeout = setTimeout(() => image.removeAttribute('src'), 7000);
        try {
          image.src = url;
          await image.decode();
          return true;
        } finally { clearTimeout(timeout); }
      });
      if (mobile && current() && !track.cover_url) track.cover_url = url;
    }
    const lanes = {queue:[], chart:[]};
    let active = 0;
    function pump() {
      while (active < (mobile ? 1 : 2)) {
        const job = lanes.queue.shift() || lanes.chart.shift();
        if (!job) break;
        if (!canPrefetch(!job.chart && backgroundPlayback?.()) || !ready() || !job.current()) continue;
        active++;
        Promise.resolve().then(()=>{ if (job.current()) return job.load(job.track,job.current); })
          .catch(()=>{}).finally(()=>{ active--; pump(); });
      }
    }
    function schedule(list, index, {chart=false, loop=false, current=()=>true, artworkOnly=false, depth=2}={}) {
      const lane = chart ? 'chart' : 'queue';
      const pending = lanes[lane] = [];
      if (!canPrefetch(!chart && backgroundPlayback?.()) || !list[index]) return;
      const seen = new Set();
      const offsets = chart ? [0,1,-1,2,-2] : [...Array.from({length:depth},(_,i)=>i+1),-1,-2];
      const targets = [];
      for (const delta of offsets) {
        const n = loop ? (index+delta+list.length)%list.length : index+delta;
        const track = list[n];
        if (!track?.song_name || seen.has(track) || (!chart && n===index)) continue;
        seen.add(track);
        targets.push({track,chart,current:()=>lanes[lane]===pending && list[n]===track && current()});
      }
      if (chart || artworkOnly) {
        for (const target of targets) {
          for (const load of (chart ? [sleeve,lyrics,comments] : [sleeve])) pending.push({...target,load});
        }
      } else {
        // Start the next two timelines together. Keep speculative reviews
        // and artwork behind the text the player will need on a quick skip.
        for (let i=0; i<targets.length; i+=2) {
          const pair = targets.slice(i,i+2);
          for (const load of [lyrics,comments,sleeve])
            for (const target of pair) pending.push({...target,load});
        }
      }
      pump();
    }
    // The dial receives schedule from both wrappers. Speculative artwork has
    // lower priority than the playing track and any pending queue metadata.
    schedule.idle = () => !active && ready();
    return {schedule, cancel:()=>{ lanes.queue=[]; lanes.chart=[]; }};
  }

  // Mix separates repeat artists while retaining the chart as the strongest signal.
  // Personal sorting uses only local favourites and listening history.
  const artistKey = label => clean(String(label).split(/\s+(?:feat\.?|ft\.?|x|with|&)\s+|[、/+，,]/i)[0]);
  function buildProfile(favorites, history) {
    const artists = new Map(), songs = new Map();
    function add(t, points) {
      const key = artistKey(t?.singers);
      if (!key) return;
      artists.set(key, Math.min(32, (artists.get(key)||0)+points));
      songs.set(clean(t.song_name)+'/'+key, points*3);
    }
    history.slice(0,120).forEach(t => add(t,5));
    favorites.forEach(t => add(t,16));
    return {artists, songs};
  }
  async function readProfile(mobile) {
    if (mobile) {
      const data = JSON.parse(localStorage.getItem('attune_mob_store_v1') || '{}');
      return buildProfile(data.playlists?.find(p=>p.id==='favorites')?.tracks || [], data.history || []);
    }
    const read = path => fetch(path).then(r=>r.json()).then(data=>data.tracks || []).catch(()=>[]);
    return buildProfile(...await Promise.all([read('/api/playlists/favorites'),read('/api/history')]));
  }

  function ordered(rows, order, profile) {
    if (order === 'rank') return rows;
    const frequency = new Map();
    const scored = rows.map(t => {
      const artist = artistKey(t.singers);
      const repeats = frequency.get(artist)||0;
      frequency.set(artist,repeats+1);
      const affinity = order === 'taste' && profile ?
        (profile.artists.get(artist)||0) + (profile.songs.get(clean(t.song_name)+'/'+artist)||0) * 2 : 0;
      return {track:t,score:t.chartRank + repeats*13 - affinity};
    });
    return scored.sort((a,b)=>a.score-b.score).map(item=>item.track);
  }

  // Retarget one animation per strip. Keep fractional positions between frames
  // so that small trackpad deltas survive browsers rounding scrollLeft.
  function glide(node) {
    let frame=0, previous, position, goal, snapAt, snap, origin, limit;
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame=0;
      node.removeAttribute('data-gliding');
    }
    function tick(now) {
      if (snapAt && now>=snapAt) {
        const distance=goal-origin;
        // A single short wheel notch should advance one sleeve, not bounce back.
        if (Math.abs(distance)>=snap*.24 && Math.abs(distance)<snap*.5)
          goal=origin+Math.sign(distance)*snap;
        goal = Math.max(0,Math.min(limit, goal>limit-snap/2 ? limit : Math.round(goal/snap)*snap));
        snapAt=0;
      }
      const dt = Math.max(0,now-previous);
      previous=now;
      position += (goal-position) * (1-Math.exp(-dt/57));
      if (reduced.matches || (!snapAt && Math.abs(position-goal)<.6)) {
        node.scrollLeft=goal;
        stop();
      } else {
        node.scrollLeft=position;
        frame=requestAnimationFrame(tick);
      }
    }
    function to(x, instant=false, spacing=0) {
      limit=Math.max(0,node.scrollWidth-node.clientWidth);
      goal=Math.max(0,Math.min(x,limit));
      if (instant || reduced.matches || !limit) {
        stop();
        node.scrollLeft=goal;
        return;
      }
      const now=performance.now();
      if (spacing && (!frame || !snapAt)) origin=frame ? position : node.scrollLeft;
      snap=spacing;
      snapAt=snap ? now+76 : 0;
      if (frame) return;
      position=node.scrollLeft;
      if (position===goal && !snap) return;
      previous=now;
      node.setAttribute('data-gliding','');
      frame=requestAnimationFrame(tick);
    }
    // Touch hands control back to native momentum / scroll snap immediately.
    node.addEventListener('touchstart',stop,{passive:true});
    return {to,stop,get target(){return frame ? goal : node.scrollLeft;}};
  }

  // Chart dates follow Hit FM in Taipei, even while the listener is travelling.
  const chartYear = () => new Date(Date.now()+8*3600000).getUTCFullYear();
  const annualKey = 'attune_hitfm_v1_';
  const annualPage = 'https://www.hitoradio.com/newweb/chart_2.php?ch_year=';
  function readAnnual(key) {
    try { return JSON.parse(localStorage.getItem(annualKey+key)); } catch { return null; }
  }
  function writeAnnual(key,value) {
    try { localStorage.setItem(annualKey+key,JSON.stringify(value)); } catch { /* session only */ }
  }

  async function fetchAnnual(year,mobile) {
    if (!mobile) {
      const controller = new AbortController();
      const timer = setTimeout(()=>controller.abort(),15000);
      try {
        const response = await fetch('/api/annual-chart/'+year,{cache:'no-store',signal:controller.signal});
        if (!response.ok) throw Error('Chart request failed');
        const result = await response.json();
        if (result.year !== year || !['pending','published'].includes(result.state)) throw Error('Unconfirmed year');
        return result.state === 'pending' ? null : result.songs;
      } finally { clearTimeout(timer); }
    }
    // The standalone phone has no local server. Parse inert markup only; never
    // attach any remote nodes, scripts, links or images to the document.
    const http = window.Capacitor?.Plugins?.CapacitorHttp;
    const songs = [];
    for (const page of [0,1]) {
      const url = annualPage+year+(page ? '&pageNum_rsList=1' : '');
      const res = await http.request({url,method:'GET',responseType:'text',connectTimeout:3000,
        readTimeout:4500,disableRedirects:true});
      if (res.status!==200 || typeof res.data!=='string' || res.data.length>524288) throw Error('Chart unavailable');
      const template = document.createElement('template');
      template.innerHTML = res.data;
      const options = [...template.content.querySelectorAll('select[name="ch_year"] option')];
      const selected = options.filter(o=>o.hasAttribute('selected'));
      const rows = template.content.querySelectorAll('table.top100 tr');
      if (!page && options.length && !options.some(o=>o.value===String(year)) && !rows.length) return null;
      if (selected.length!==1 || selected[0].value!==String(year) || rows.length!==50) throw Error('Incomplete chart');
      for (const row of rows) {
        const cells = [...row.cells].map(td=>td.textContent.trim().replace(/\s+/g,' '));
        if (cells.length!==4 || cells[0]!==String(songs.length+1)) throw Error('Invalid chart rank');
        songs.push([cells[1],cells[3]]);
      }
    }
    return songs;
  }

  function acceptChart(catalog,year,songs) {
    if (!Array.isArray(songs) || songs.length!==100 || !songs.every(pair=>
      Array.isArray(pair) && pair.length===2 && pair.every(s=>typeof s==='string' && s.trim() && s.length<=300))
      || new Set(songs.map(pair=>JSON.stringify(pair))).size!==100) return false;
    // A redirected or stale page must not silently duplicate a previous chart.
    if (Object.values(catalog).some(old=>old.every(([title,artist,original,credit],i)=>
      [title,original].includes(songs[i][0]) && [artist,credit].includes(songs[i][1])))) return false;
    catalog[year]=songs;
    return true;
  }

  function mount({mobile, play, artwork, prefetch}) {
    const $ = id => document.getElementById(id);
    const catalog = window.AttuneYears;
    for (let year=Number(Object.keys(catalog).at(-1))+1;year<=chartYear();year++) {
      if (!acceptChart(catalog,year,readAnnual(year))) break;
    }
    const years = Object.keys(catalog);
    const rail = $(mobile ? 'yearRail' : 'homeEraTabs');
    const list = $(mobile ? 'yearTracks' : 'homeEraList');
    const dialMotion=glide(rail), trackMotion=glide(list);
    const refresh = $(mobile ? 'refreshYears' : 'homeEraRefreshBtn');
    const key = mobile ? 'attune_mob_year' : 'attune_chart_year';
    const saved = localStorage.getItem(key);
    let index = years.indexOf(years.includes(saved) ? saved : '2004');
    let tracks = [], generation = 0, timer, active = 0;
    const sort = $('yearOrder');
    const orderKey = key + '_order';
    const savedOrder = localStorage.getItem(orderKey);
    sort.value = ['rank','taste','mix'].includes(savedOrder) ? savedOrder : 'mix';
    let profile, request = 0;
    const popup = document.createElement('dialog');
    popup.id = 'yearChart';
    popup.setAttribute('aria-labelledby','chartHeading');
    popup.innerHTML = `
      <header>
        <div><h2 id="chartHeading">年度百首单曲</h2><span>Hit FM · 听众票选</span></div>
        <label class="year-order"><select id="chartYear" aria-label="上榜年份"></select></label>
        <button type="button" id="chartClose" aria-label="关闭年榜"><svg class="sf" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </header>
      <div class="chart-order" role="group" aria-label="排序方式">
        <button type="button" data-mode="rank">原榜</button>
        <button type="button" data-mode="mix">综合</button>
        <button type="button" data-mode="taste">我的偏好</button>
        <button type="button" id="chartPlay"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3v18l15-9Z"/></svg>播放全年</button>
      </div>
      <div class="chart-find">
        <svg class="sf" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
        <input id="chartQuery" type="search" aria-label="搜索年榜" placeholder="搜歌名、歌手或名次" autocomplete="off">
        <small id="chartCount" aria-live="polite"></small>
      </div>
      <div id="chartRows" role="group" aria-label="点击歌曲，从此处播放"></div>
      <footer><div><span id="chartReason"></span>
        <button type="button" id="chartUpdate" aria-live="polite">检查最新年榜</button>
      </div><a id="chartSource" target="_blank" rel="noopener noreferrer">榜单来源 ↗</a></footer>`;
    document.body.appendChild(popup);
    const query = $('chartQuery'), rows = $('chartRows');
    const modes = [...popup.querySelectorAll('[data-mode]')];
    years.forEach(y => $('chartYear').appendChild(new Option(y+' 年',y)));
    const waiting = new Set();
    const cards = new WeakMap();
    // Keep a small number of decoded sleeves, not entire years. Moving a
    // detached Image into the new strip also works with no-store cover URLs.
    const decoded = new Map();
    const artKey = t => JSON.stringify([t.song_name,t.singers]);
    function cached(track) {
      const key=artKey(track), hit=decoded.get(key);
      if (hit && hit.expires>Date.now()) return hit;
      if (hit) decoded.delete(key);
    }
    function remember(track, image, url) {
      const key=artKey(track);
      decoded.delete(key);
      decoded.set(key,{image,url,expires:Date.now()+900000});
      if (decoded.size>(mobile ? 18 : 36)) decoded.delete(decoded.keys().next().value);
    }
    function reuse(track,node) {
      const hit=cached(track);
      if (!hit) return false;
      track.cover_url=hit.url;
      if (hit.image.isConnected) return false;
      node.append(hit.image);
      return true;
    }
    async function decode(url,task) {
      const img = new Image();
      img.decoding='async';
      img.alt='';
      img.referrerPolicy='no-referrer';
      img.fetchPriority='low';
      if (task) task.image=img;
      const timeout=setTimeout(()=>img.removeAttribute('src'),task ? 6500 : 12500);
      try {
        img.src=url;
        await img.decode();
        return img;
      } finally { clearTimeout(timeout); }
    }
    function yearTracks(y) {
      return ordered(catalog[y].map(([song_name,singers],i) => {
        const common = {song_name,singers,chartRank:i+1};
        return mobile ? {...common,id:'hitfm-'+y+'-'+(i+1), source:'hitfm'} :
          {...common,track_id:'hitfm:chart:'+y+':'+(i+1), needs_resolve:true};
      }),sort.value,profile);
    }

    let ahead, aheadTimer, idleHandle, inFlight, directionHint=1;
    const canWarm=()=>canPrefetch() && (visible || popup.open);
    const free=()=>!active && !timer && !waiting.size && !checking && !swiping &&
      !rail.hasAttribute('data-gliding') && !list.hasAttribute('data-gliding') &&
      (!prefetch?.idle || prefetch.idle());
    function wake(delay=780) {
      clearTimeout(aheadTimer);
      if (idleHandle) window.cancelIdleCallback?.(idleHandle);
      idleHandle=0;
      if (!canWarm() || (inFlight && inFlight.generation!==generation)) {
        inFlight?.image?.removeAttribute('src');
      }
      if (!canWarm() || inFlight || ahead?.length===0) return;
      aheadTimer=setTimeout(()=>{
        if (window.requestIdleCallback) idleHandle=requestIdleCallback(warmNext);
        else warmNext();
      },delay);
    }
    function warmNext() {
      idleHandle=0;
      if (!canWarm() || inFlight) return;
      if (!free()) { wake(1200); return; }
      if (!ahead) {
        const neighbours=[index+directionHint,index-directionHint].filter(i=>years[i]).map(i=>yearTracks(years[i]));
        const size=Math.min(mobile ? 3 : 5,Math.ceil(list.clientWidth/(cardStep()||1)));
        ahead=[];
        for (let i=0;i<size;i++) for (const year of neighbours) ahead.push(year[i]);
      }
      while (ahead.length && cached(ahead[0])) ahead.shift();
      if (!ahead.length) return;
      const track=ahead.shift();
      const task=inFlight={generation,key:artKey(track)};
      const valid=()=>task.generation===generation && canWarm() && free();
      task.done=(async()=>{
        const url=mobile ? await phoneArtwork(track,valid) : artwork(track);
        if (!valid() || !coverOnly(url,mobile)) return;
        const img=await decode(url,task);
        if (valid()) remember(track,img,url);
      })().catch(()=>{}).finally(()=>{
        inFlight=null;
        wake(task.generation===generation ? 320 : 780);
      });
    }
    const resume=()=>wake();
    document.addEventListener('visibilitychange',resume);
    window.addEventListener('online',resume);
    window.addEventListener('offline',resume);
    navigator.connection?.addEventListener?.('change',resume);
    list.addEventListener('scroll',resume,{passive:true});
    rail.addEventListener('scroll',resume,{passive:true});
    let dwell, interest=0;
    function leave() { clearTimeout(dwell); interest++; }
    function hover(btn, i) {
      if (!prefetch) return;
      leave();
      const year = generation, intent = interest;
      const current = () => year===generation && intent===interest && btn.isConnected && !!btn.getClientRects().length;
      dwell = setTimeout(() => {
        if (current()) prefetch(tracks,i,{chart:true,current});
      }, 750);
    }
    // Never resolve audio to populate a sleeve. Limit concurrent lookups, and
    // let a quick wheel gesture settle before asking for the selected year.
    async function load(node) {
      const track = cards.get(node);
      const gen = generation;
      active++;
      try {
        // A year change may coincide with the phone's first provider lookup.
        // Let it settle so an interrupted lookup can still fall back normally.
        if (inFlight?.key===artKey(track)) {
          await inFlight.done;
          if (gen!==generation || !node.isConnected || reuse(track,node)) return;
        }
        const url = track.cover_url || (mobile ? await phoneArtwork(track) : artwork(track));
        if (!url || gen !== generation || !node.isConnected) return;
        const img=await decode(url);
        if (gen !== generation || !node.isConnected) return;
        node.append(img);
        track.cover_url = url;
        remember(track,img,url);
      } catch { /* Keep a readable typographic sleeve when the album is unavailable. */ }
      finally { active--; pump(); }
    }
    function pump() {
      while (!timer && active < 3 && waiting.size) {
        const node = waiting.values().next().value;
        waiting.delete(node);
        observer.unobserve(node);
        if (node.isConnected && !node.querySelector("img")) load(node);
      }
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target.isConnected) waiting.add(entry.target);
        else waiting.delete(entry.target);
      }
      pump();
    }, {rootMargin:canPrefetch() ? '135px 340px' : '0px'});
    function trackButton(track, i, full) {
      const btn = document.createElement('button');
      btn.className = full ? 'chart-row' : 'year-track';
      btn.type = 'button';
      btn.title = '第 '+track.chartRank+' 名 · 播放《'+track.song_name+'》 · '+track.singers;
      btn.setAttribute('aria-label',btn.title);
      btn.innerHTML = '<span class="year-art" aria-hidden="true"><i></i></span><strong></strong><small></small><b aria-hidden="true"></b>';
      const art = btn.firstElementChild;
      const code = [...track.song_name].reduce((sum,ch) => sum+ch.codePointAt(0),0);
      art.style.setProperty('--ink-hue',code%360);
      art.firstElementChild.textContent = [...track.song_name.trim()].slice(0,2).join('');
      btn.children[1].textContent = track.song_name;
      btn.children[2].textContent = track.singers;
      btn.children[3].textContent = String(track.chartRank).padStart(2,'0');
      cards.set(art,track);
      if (!reuse(track,art)) observer.observe(art);
      btn.onpointerenter = e => { if (e.pointerType==='mouse') hover(btn,i); };
      btn.onpointerleave = e => { if (e.pointerType==='mouse') leave(); };
      btn.onfocus = () => hover(btn,i);
      btn.onblur = leave;
      btn.dataset.index = i;
      btn.onclick = () => {
        leave();
        if (full) popup.close();
        play(tracks,i,years[index]);
      };
      return btn;
    }

    function showRows() {
      const term = query.value.trim();
      const search = clean(term);
      const number = /^(?:第\s*)?\d{1,3}\s*名?$/.test(term) ? Number(term.replace(/\D/g,'')) : 0;
      const items = [];
      for (const node of rows.querySelectorAll('.year-art')) {
        observer.unobserve(node);
        waiting.delete(node);
      }
      const source = catalog[years[index]];
      tracks.forEach((t,i) => {
        const entry = source[t.chartRank-1];
        const textMatch = search ? entry.some(field => clean(field).includes(search))
          || clean(entry[0]+entry[1]).includes(search) : entry.some(field=>field.includes(term));
        if (!term || number===t.chartRank || textMatch) {
          items.push(trackButton(t,i,true));
        }
      });
      rows.replaceChildren(...items);
      if (!items.length) {
        const empty = document.createElement('p');
        empty.textContent = '这一年没有匹配的歌曲，试试别的年份或歌手';
        rows.append(empty);
      }
      rows.scrollTop = 0;
      $('chartCount').textContent = items.length+' 首';
    }

    function updateChart() {
      const y = years[index];
      $('chartYear').value = y;
      $('chartSource').href = annualPage+y;
      modes.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.mode===sort.value)));
      const reason = {
        rank:'按原榜名次排列，年份为上榜年。',
        mix:'按原榜名次错开重复歌手，数字为原名次。',
        taste:profile?.artists.size ? '优先收藏和常听歌手，数字为原名次。' : '暂无偏好记录，先按综合排序。',
      }[sort.value];
      $('chartReason').textContent = reason;
      sort.title = reason;
      if (popup.open) showRows();
    }
    rows.addEventListener('scroll',()=>{
      if (!prefetch || !popup.open || !rows.clientHeight) return;
      // Filtered rows retain their real position in the full playback queue.
      const r = rows.getBoundingClientRect();
      const btn = document.elementFromPoint(r.x+r.width/2, r.y+r.height/2)?.closest('.chart-row');
      if (btn && rows.contains(btn)) hover(btn,Number(btn.dataset.index));
    },{passive:true});
    function render(direction=0) {
      const y = years[index];
      generation++;
      ahead=null;
      directionHint=direction || 1;
      wake();
      observer.disconnect();
      waiting.clear();
      clearTimeout(timer);
      timer = setTimeout(() => { timer = null; pump(); }, 185);
      tracks = yearTracks(y);
      list.replaceChildren(...tracks.map((track,i)=>trackButton(track,i,false)));
      trackMotion.to(0,true);
      if (!reduced.matches && direction && !popup.open) {
        list.getAnimations().forEach(animation=>animation.cancel());
        if (!mobile) {
          const year = $('eraYear');
          year.getAnimations().forEach(animation=>animation.cancel());
          year.animate([{transform:'translateY('+direction*6+'px)',opacity:.38},{transform:'none',opacity:1}],
            {duration:290,easing:'ease-out'});
        }
        list.animate([{opacity:.7,transform:'translateX('+direction*8+'px)'},{opacity:1,transform:'translateX(0)'}],
          {duration:220,easing:'cubic-bezier(.22,.66,.26,1)'});
      }
      $('eraCount').textContent = tracks.length;
      if (mobile) $('yearCredit').textContent = 'Hit FM · '+y;
      else {
        $('eraYear').textContent = y;
        $('eraPrev').disabled = index===0;
        $('eraNext').disabled = index===years.length-1;
      }
      updateChart();
      edges();
    }
    async function setOrder(mode) {
      const token = ++request;
      sort.value = mode;
      localStorage.setItem(orderKey,mode);
      if (mode==='taste') {
        profile = await readProfile(mobile).catch(()=>null);
        if (token!==request) return;
      }
      render(1);
    }
    sort.onchange = () => setOrder(sort.value);
    modes.forEach(btn=>btn.onclick=()=>setOrder(btn.dataset.mode));
    function openChart() {
      query.value='';
      popup.showModal();
      wake();
      updateChart();
      checkAnnual();
      if (!mobile) query.focus();
    }
    $('yearOpen').onclick = openChart;
    if (!mobile) $('eraYear').onclick = openChart;
    query.oninput = showRows;
    query.onkeydown = e => {
      if (e.key==='Enter' && !e.isComposing) {
        e.preventDefault();
        rows.querySelector('button')?.click();
      }
    };
    $('chartClose').onclick = () => popup.close();
    $('chartPlay').onclick = () => {popup.close();play(tracks,0,years[index]);};
    $('chartYear').onchange = e => select(years.indexOf(e.target.value));
    popup.addEventListener('keydown',e=>e.stopPropagation());
    popup.addEventListener('click',e=>{
      if (e.target!==popup) return;
      const r=popup.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) popup.close();
    });
    popup.addEventListener('close',()=>{
      wake();
      for (const node of rows.querySelectorAll('.year-art')) {
        observer.unobserve(node);
        waiting.delete(node);
      }
      rows.replaceChildren();
    });
    function yearButton(y,i) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = y;
      b.tabIndex = -1;
      b.setAttribute('aria-pressed','false');
      b.setAttribute('aria-label',y+' 年');
      if (Number(y)%5===0) b.classList.add('year-major');
      b.onclick = () => select(i);
      rail.appendChild(b);
      return b;
    }
    const buttons = years.map(yearButton);
    const update = $('chartUpdate');
    let checking = false, visible = false;
    function status(text) {
      update.textContent = text;
      $('yearOpen').title = text;
    }
    async function checkAnnual(force=false) {
      if (checking || document.hidden || !(visible || popup.open)) return;
      const now = chartYear();
      const latest = () => Number(years.at(-1));
      if (latest()>=now) return status('查看最新年榜 · '+latest());
      const cached = readAnnual('check');
      if (!force && cached?.year===latest()+1 && cached.calendar===now &&
          Date.now()>=cached.time && Date.now()-cached.time<cached.ttl) return status(cached.message);
      if (navigator.onLine===false) return status('离线 · 年榜已收录至 '+latest());
      checking = update.disabled = true;
      status('正在检查年榜…');
      const wait = (message,ttl) => {
        status(message);
        writeAnnual('check',{year:latest()+1,calendar:now,time:Date.now(),ttl,message});
      };
      try {
        // On a long-offline install, fill missed years in order. Append only:
        // a background update never changes selection, search results or playback.
        while (latest()<now) {
          const year = latest()+1;
          const songs = await fetchAnnual(year,mobile);
          if (songs===null) return wait(year+' 年榜尚未发布 · 检查更新',6*3600000);
          if (!acceptChart(catalog,year,songs)) throw Error('Invalid chart');
          writeAnnual(year,songs);
          const y = String(year);
          years.push(y);
          buttons.push(yearButton(y,years.length-1));
          $('chartYear').appendChild(new Option(y+' 年',y));
          if (!mobile) $('eraNext').disabled=false;
        }
        status('查看最新年榜 · '+latest());
      } catch {
        wait('年榜已收录至 '+latest()+' · 重试更新',15*60000);
      } finally {
        checking = update.disabled = false;
      }
    }
    update.onclick = () => {
      if (Number(years.at(-1))<chartYear()) return checkAnnual(true);
      query.value='';
      if (index===years.length-1) showRows();
      else select(years.length-1);
    };
    new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      wake();
      if (visible) setTimeout(()=>checkAnnual(),1200);
    }).observe(rail);
    document.addEventListener('visibilitychange',()=>checkAnnual());
    window.addEventListener('online',()=>checkAnnual(true));
    setInterval(()=>checkAnnual(),15*60000);
    // A native horizontal swipe settles on a year. Vertical gestures scroll the page.
    let swiping=false, touching=false, startLeft, settle;
    rail.addEventListener('touchstart',()=>{
      touching=swiping=true;
      startLeft=rail.scrollLeft;
      clearTimeout(settle);
    },{passive:true});
    function endSwipe() {
      if (!swiping || touching) return;
      swiping=false;
      clearTimeout(settle);
      // A vertical page swipe or a tap must not change the year.
      if (Math.abs(rail.scrollLeft-startLeft)<2) return;
      const centre = rail.scrollLeft+rail.clientWidth/2;
      const distance = b=>Math.abs(b.offsetLeft+b.offsetWidth/2-centre);
      select(buttons.reduce((best,b,i)=>distance(b)<distance(buttons[best])?i:best,0));
    }
    function settleSwipe() {
      if (!swiping || touching) return;
      clearTimeout(settle);
      // Fallback for WebViews that do not yet dispatch scrollend.
      settle = setTimeout(endSwipe,105);
    }
    rail.addEventListener('touchend',()=>{touching=false;settleSwipe();},{passive:true});
    rail.addEventListener('touchcancel',()=>{touching=swiping=false;clearTimeout(settle);},{passive:true});
    rail.addEventListener('scroll',settleSwipe,{passive:true});
    rail.addEventListener('scrollend',endSwipe,{passive:true});
    function center(smooth) {
      swiping=false;
      clearTimeout(settle);
      const b = buttons[index];
      if (rail.clientWidth) dialMotion.to(b.offsetLeft+(b.offsetWidth-rail.clientWidth)/2,!smooth);
    }
    function select(i, keyboard=false, initial=false) {
      const n = Math.min(years.length-1, Math.max(0,i));
      if (!initial && n===index) { center(true); return; }
      const direction = initial ? 0 : Math.sign(n-index);
      index = n;
      buttons.forEach((b,j) => {
        b.setAttribute('aria-pressed',String(index===j));
        b.tabIndex = index===j ? 0 : -1;
      });
      if (!initial) localStorage.setItem(key,years[index]);
      if (keyboard) buttons[index].focus({preventScroll:true});
      center(!initial);
      render(direction);
    }
    rail.onkeydown = e => {
      const i = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:years.length-1}[e.key];
      if (i==null) return;
      e.preventDefault(); e.stopPropagation(); select(i,true);
    };
    function edges() {
      list.classList.toggle('has-before',list.scrollLeft>2);
      list.classList.toggle('has-after',list.scrollLeft+list.clientWidth<list.scrollWidth-2);
    }
    let spacing=0;
    function cardStep() {
      if (spacing) return spacing;
      const [first,second]=list.children;
      if (!second) return list.clientWidth;
      spacing=second.getBoundingClientRect().left-first.getBoundingClientRect().left;
      return spacing;
    }
    list.addEventListener('scroll',() => {
      edges();
      if (!prefetch || !list.clientWidth) return;
      const step = cardStep();
      if (!step) return;
      const i = Math.floor((list.scrollLeft+list.clientWidth/2)/step);
      if (list.children[i]) hover(list.children[i],i);
    },{passive:true});
    list.onkeydown = e => {
      const i = Number(e.target.dataset.index);
      if (!Number.isInteger(i)) return;
      const end=list.children.length-1;
      const step=cardStep();
      const count=Math.max(1,Math.floor(list.clientWidth/step));
      const next = {ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:end,PageDown:i+count,PageUp:i-count}[e.key];
      if (next==null) return;
      e.preventDefault(); e.stopPropagation();
      const n=Math.min(end,Math.max(0,next));
      list.children[n].focus({preventScroll:true});
      const left=trackMotion.target;
      if (n*step<left || (n+1)*step>left+list.clientWidth)
        trackMotion.to((n-Math.floor(count/2))*step);
    };
    const dial = mobile ? rail : rail.parentElement;
    const distance = e => (Math.abs(e.deltaX)>Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
      (e.deltaMode===1 ? 28 : e.deltaMode===2 ? 280 : 1);
    let sum = 0, last = 0, stepped = 0, lastDelta = 0;
    dial.addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey || !distance(e)) return;
      e.preventDefault(); e.stopPropagation();
      const delta = distance(e), now = performance.now();
      const fresh=now-last>160 || lastDelta*delta<0;
      if (fresh) sum=stepped=0;
      lastDelta=delta;
      sum+=delta;
      // One wheel notch per year. Filter the small inertial tail of a trackpad
      // so that we never rebuild all 100 sleeves for every touchpad event.
      if (Math.abs(sum)>=(!stepped || now-last>85 ? 28 : 62) &&
          (!stepped || now-stepped>=90 || (now-last>42 && Math.abs(delta)>=80))) {
        select(index + Math.sign(sum)); sum=0; stepped=now;
      }
      last=now;
    },{passive:false});
    list.addEventListener('wheel',e => {
      if (e.ctrlKey || e.metaKey || !distance(e) || list.scrollWidth<=list.clientWidth) return;
      e.preventDefault(); e.stopPropagation();
      trackMotion.to(trackMotion.target+distance(e),false,cardStep());
    },{passive:false});
    if (mobile) $('yearDeck').hidden = false;
    else {
      $('eraPrev').onclick = () => select(index-1);
      $('eraNext').onclick = () => select(index+1);
    }
    refresh.onclick = () => {
      // Move by one visible batch. Preserve the canonical queue order and rank.
      const step=cardStep();
      if (!step) return;
      const left=trackMotion.target;
      const next=(Math.round(left/step)+Math.max(1,Math.floor(list.clientWidth/step)))*step;
      trackMotion.to(left+list.clientWidth>=list.scrollWidth-2 ? 0 : next);
    };
    $(mobile ? 'playYear' : 'eraPlayAll').onclick = () => play(tracks,0,years[index]);
    new ResizeObserver(() => {
      // Use an odd count of complete year labels so both ends of the dial
      // remain legible as the window or side panels resize.
      if (!mobile && rail.clientWidth) {
        const width = rail.clientWidth - 20;
        const slots = Math.max(3,Math.min(27,2*Math.floor(width/138)+1));
        rail.style.setProperty('--dial-year',width/slots+'px');
        rail.style.setProperty('--dial-edge',(rail.clientWidth-width/slots)/2+'px');
      }
      spacing=0;
      trackMotion.stop();
      center(false);
      edges();
    }).observe(rail);
    select(index,false,true);
    if (sort.value==='taste') setOrder('taste');
  }
  window.AttuneTimeline = {mount,memo,canPrefetch,prefetcher};
})();
