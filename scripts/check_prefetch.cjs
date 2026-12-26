// Metadata-only tests. The local harness blocks the network, uses fake
// responses, and never attaches a stream to either media element.
const {chromium} = require('playwright-core');
const {launchApp} = require('./check_lyrics.cjs');

async function verify(mobile) {
  const connection = {saveData:false, effectiveType:'4g'};
  Object.defineProperty(navigator,'connection',{value:connection});
  const audioEl = mobile ? audioDirect : audio;
  let buffering = false, playback = 0;
  Object.defineProperties(audioEl,{
    paused:{get:()=>false}, readyState:{get:()=>buffering ? 2 : 4},
  });
  audioEl.play = () => { playback++; return Promise.resolve(); };
  const tracks = Array.from({length:7}, (_,i)=>({
    song_name:'Fixture', singers:'Tests', duration_sec:181,
    source:'qq', source_id:'QQMusicClient', qqMid:String(i), identifier:String(i),
    track_id:'chart-'+i, token:'slot'+i, _manualSource:true,
    cover_url:'https://offline.invalid/'+i+'.jpg',
  }));
  let active = 0, peak = 0;
  const requests = [], streams = [];
  const delay = ms => new Promise(done=>setTimeout(done,ms));
  const waitFor = async condition => {
    for (let i=0;i<180;i++) { if (condition()) return; await delay(12); }
    throw Error('Timed out: '+requests.join(','));
  };
  async function read(type,id) {
    peak = Math.max(++active,peak);
    requests.push(type+id);
    await delay(5);
    active--;
    return type==='L' ? {lyric:stub(id),lrc:stub(id)} : {ok:true,total:7,hot:[{id,content:'Test'}]};
  }
  const original = window.Image;
  window.Image = class extends original {
    async decode() {
      const match = this.src.match(/(?:slot|\/)(\d+)(?:\.jpg)?$/);
      if (match) await read('A',match[1]);
    }
  };
  window.fetch = async (input,opts) => {
    const url = new URL(input,location.href);
    if (url.pathname==='/api/resolve') {
      const {track} = JSON.parse(opts.body);
      streams.push(track.identifier);
      return Response.json({...track,needs_resolve:false});
    }
    if (/^\/api\/(?:stream|download)/.test(url.pathname)) streams.push('unexpected');
    if (url.pathname.startsWith('/api/lyric/')) return Response.json(await read('L',url.searchParams.get('identifier') || url.pathname.split('slot').pop()));
    if (url.pathname==='/api/comments') return Response.json(await read('C',url.searchParams.get('identifier')));
    return Response.json({});
  };
  if (mobile) {
    E.fetchNetEaseLyrics = t=>read('L',t.qqMid);
    E.fetchAllComments = t=>read('C',t.qqMid);
    E.resolvePlayable = () => { streams.push('unexpected'); };
    queue=tracks; qIdx=3; repeatMode='off';
  } else {
    playQueue=tracks; queueIndex=3; repeatMode='all';
    // Test metadata independently of the native decoder handoff.
    warmDecoder=()=>{};
    tracks[4].needs_resolve=true;
  }
  const schedule = mobile ? warmMobileQueue : schedulePrefetchNext;
  const warmer = mobile ? mobileMetadata : queueMetadata;
  const comments = mobile ? requestMobileComments : requestComments;
  const lyrics = t=>mobile ? requestMobileLyrics(t) : requestLyrics(t,t.duration_sec);
  const sorted = values=>[...values].sort().join(',');
  schedule(); schedule(); // repeated 'playing' must not duplicate work
  const targets=(mobile ? [4,5] : [0,1,2,4,5,6]).flatMap(i=>['L'+i,'C'+i,'A'+i]);
  if (mobile) targets.push('C3','L6','C6');
  const base=targets.length;
  await waitFor(()=>requests.length>=base && !active);
  check(sorted(requests)===sorted(targets), 'selected queue metadata only');
  check(requests.slice(0,2).join()==='L4,L5','both queued lyrics precede artwork and background reviews');
  check(requests.filter(s=>s.startsWith('C')).slice(0,2).join() === (mobile?'C3,C4':'C4,C5'),'comment priority');
  check(peak<=2,'short metadata requests overlap at most one artwork fetch');
  check(!playback && sorted(streams)===(mobile?'':'4'), 'no autoplay/download or extra stream lookups');
  const warmed=tracks[4];
  await Promise.all([lyrics(warmed),comments(warmed)]);
  check(requests.length===base,'current view reuses prefetch');
  await lyrics({...warmed,duration_sec:195});
  check(requests.length===base+1,'different duration rechecks lyric');
  const other={...warmed,qqMid:'9',identifier:'9',token:'slot9'};
  await Promise.all([lyrics(other),comments(other)]);
  check(sorted(requests.slice(-2))==='C9,L9','source changes isolate both caches');
  await comments(other,true);
  check(requests.length===base+4,'manual refresh bypass');
  const plan = ()=>warmer.schedule(tracks,3,{chart:true});
  connection.saveData=true; plan();
  connection.saveData=false; connection.type='cellular';
  for (const effectiveType of ['3g','4g']) {
    connection.effectiveType=effectiveType;
    check(AttuneTimeline.canPrefetch(),'usable mobile network allows prefetch');
  }
  connection.type='wifi'; connection.effectiveType='2g'; plan();
  connection.effectiveType='4g'; buffering=true; plan();
  await delay(35);
  check(requests.length===base+4,'do not prefetch during buffering, 2g or data saver');
  buffering=false; plan();
  const rest=mobile?['A3','L3','A2','C2','L2','A1','C1','L1']:['A3','C3','L3'];
  await waitFor(()=>requests.length>=base+4+rest.length && !active);
  check(sorted(requests.slice(base+4))===sorted(rest),'timeline reuses queued items');
  check(!playback && sorted(streams)===(mobile?'':'4'),'timeline stays silent');

  if (!mobile) {
    const local={...tracks[0], is_local:true, local_path:'local/song.flac', identifier:'local', track_id:'local:fixture'};
    const beforeLocal=requests.filter(r=>r.startsWith('L')).length;
    warmer.schedule([tracks[3],local],0);
    await waitFor(()=>requests.includes('Clocal') && !active);
    check(requests.filter(r=>r.startsWith('L')).length===beforeLocal,'no volume lyric reads for unplayed neighbours');
  }

  const store=AttuneTimeline.memo(2,30,Boolean);
  let release;
  const stale = store.read('slot',()=>new Promise(resolve=>{release=resolve;}));
  check(store.read('slot',()=>null)===stale,'deduplicate pending requests');
  await store.read('slot',()=>42,true);
  release(9); await stale;
  check(await store.get('slot')===42 && store.peek('slot')===42,'stale result cannot replace refresh');
  await delay(45);
  check(!store.peek('slot') && !store.get('slot'),'expire metadata');
  let valid=true;
  const before=requests.length;
  warmer.schedule(tracks,0,{chart:true,current:()=>valid});
  valid=false;
  await delay(80);
  check(requests.length-before<=(mobile?1:2),'stale chart tasks dropped');

  if (mobile) {
    // Exercise the real scrolling handlers with a completely synthetic chart.
    const deck=document.querySelector('#yearDeck');
    document.body.appendChild(deck);
    window.AttuneYears={2004:Array.from({length:100},(_,i)=>['Track '+i,'Tests'])};
    E.searchQQDirect=E.searchKuwo=async()=>[];
    const warm=[];
    AttuneTimeline.mount({mobile:true,play:()=>playback++,
      prefetch:(list,index,options)=>warm.push([index,options.chart])});
    document.querySelector('#yearOpen').click();
    const rows=document.querySelector('#chartRows');
    rows.scrollTop=450;
    await delay(80);
    rows.scrollTop=1650;
    await waitFor(()=>warm.length);
    check(warm.length===1 && warm[0][0]>15 && warm[0][1] && !playback,'settled annual chart scroll');
  }
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try {
    for (const mobile of [false,true]) {
      const page=await launchApp(browser,mobile?'mobile/www':'attune/web');
      if (mobile) {
        const fixture=require('node:fs').readFileSync(require('node:path').join(__dirname,'fixtures/compact-timeline.html'),'utf8');
        await page.addStyleTag({path:require('node:path').join(__dirname,'../attune/web/timeline.css')});
        await page.evaluate(markup=>{
          check(!document.querySelector('#yearDeck'),'annual browsing removed from phone');
          const tpl=document.createElement('template');
          tpl.innerHTML=markup;
          document.body.append(tpl.content.querySelector('#yearDeck'));
        },fixture);
      }
      await page.evaluate(verify,mobile);
      await page.close();
      console.log('PASS',mobile?'mobile':'desktop','metadata queue, source isolation, throttling and silent timeline');
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
