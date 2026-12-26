// Replay the Android bridge contract in an isolated WebView stand-in. No external requests.
const {chromium} = require('playwright-core');
const {launchApp} = require('./check_lyrics.cjs');

async function resolveFixture() {
  const row = {song_name:'Example',singers:'Lab',duration_sec:210,source:'soda_import'};
  const signal = new AbortController().signal;
  let fail = '', addresses = 0, numeric=false;
  window.Capacitor={Plugins:{
    AttuneNative:{async probeAudioUrl({url}) {
      return fail==='invalid' ? {ok:false,status:200} :
        {ok:true,codec:'mp3',bitrateKbps:320,totalBytes:8400000,finalUrl:url};
    }},
    CapacitorHttp:{async request({url}){
      if (url.includes('song/link?id=987&')) numeric=true;
      if (url.includes('search/get/web')) return {status:200,data:{result:{songs:[
        ['Example (Live)','Lab',210],['Example','Other',210],['Example','Lab',140],['Example','Lab',211],
      ].map(([name,artist,s],i)=>({id:i+1,name,artists:[{name:artist}],duration:1000*s}))}}};
      if (url.includes('types=url')) {
        addresses++;
        return {status:200,data:{url:'https://offline.invalid/selected'}};
      }
      if (fail==='dns') throw Error('unknownhost');
      if (fail==='denied') return {status:403};
      if (fail==='empty') return {status:200,data:{}};
      return {status:200,data:{data:{url:'https://offline.invalid/q'}}};
    }},
  }};
  const ticket=await E.prepareAlternateAddress(row,'high',signal);
  await ticket.result;
  check(ticket.id==='netease_direct:4' && ticket.prefixUrl,'only same edition with compatible artist and duration');
  const result=await E.resolvePlayable(row,{ticket});
  check(result.prepared && result.recording.neteaseId==='4' && addresses===1,'reuse alternate for ID-less imports');
  const numbered = await E.resolvePlayable({...row,source:'qq',qqSongId:'987'},{exactSource:true});
  check(numeric && numbered.recording.qqSongId==='987' && !numbered.recording.qqMid,'preserve QQ numeric IDs without inventing a mid');
  for (const [cause,code] of [['dns','NETWORK'],['denied','RESTRICTED'],['empty','NO_MATCH'],['invalid','BAD_AUDIO']]) {
    fail=cause;
    const error=await E.resolvePlayable({...row,source:'qq',qqMid:'123'},{ticket,exactSource:true}).catch(e=>e);
    check(error.code===code,'failed to classify '+cause);
    check(addresses===1,'an explicit source must not use a different prepared provider');
  }
}

function bridge(){
  const events=window.events={warm:[],lookups:[]};
  window.Capacitor={Plugins:{
    AttuneNative:{
      async warmAudioPrefix({url}) { events.warm.push(url.split('/').pop()); },
      async discardAudioPrefix() {},
      async openAudioRoute() { return {url:'mock:route'}; },
      async probeAudioUrl(){return {ok:true,codec:'mp3',bitrateKbps:320,totalBytes:8000000};},
    },
    CapacitorHttp:{async request({url}){
      if (events.slow && url.includes('/api/search/get/web'))
        return {status:200,data:{result:{songs:[{id:812,name:'Test 1',artists:[{name:'Lab'}],duration:200000}]}}};
      const id=new URL(url).searchParams.get('mid');
      if (!id) return {status:404};
      events.lookups.push(id);
      if (id==='1') await new Promise(done=>events.unblock=done);
      return {status:200,data:{data:{url:'https://offline.invalid/'+id}}};
    }},
  }};
}

async function recovery(){
  let src='',paused=true,online=true;
  Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>online});
  const a=audioDirect;
  Object.defineProperties(a,{
    src:{get:()=>src,set:v=>{src=v;}},paused:{get:()=>paused},duration:{value:200},
    readyState:{get:()=>src?4:0},ended:{value:false},
  });
  a.removeAttribute=n=>{if(n==='src')src='';};
  a.load=()=>{if(src)queueMicrotask(()=>a.dispatchEvent(new Event('loadedmetadata')));};
  a.pause=()=>{paused=true;};
  a.play=async()=>{paused=false;a.dispatchEvent(new Event('playing'));};
  E.fetchNetEaseLyrics=async()=>({lrc:''});
  E.fetchAllComments=async()=>({comments:[]});
  const tick=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  queue=Array.from({length:5},(_,i)=>({song_name:'Test '+i,singers:'Lab',id:'qq:'+i,qqMid:String(i),source:'qq',duration_sec:200}));
  mobPlayQual='high';
  await playAt(0,false);
  await tick(300);
  check(paused && events.warm.join()==='0,2,3,4' && !store.history.length,'quiet launch primes the selected song and four successors without starting playback');
  await playAt(0,true);
  await tick(725);
  check(events.lookups.join()==='0,1,2,3,4' && events.warm.join()==='0,2,3,4','the remaining three prepare first when the next address stalls');
  events.unblock();
  await tick(60);
  check(events.warm.join()==='0,2,3,4,1','slow first track eventually ready');
  online=false;
  window.dispatchEvent(new Event('offline'));
  await playAt(3,true);
  check(paused && $('#playbackReason').textContent.includes('离线') && events.lookups.length===5,'no network wait while offline');
  online=true;
  window.dispatchEvent(new Event('online'));
  window.dispatchEvent(new Event('online'));
  await tick(360);
  check(!paused && qIdx===3 && $('#playbackNotice').hidden && events.lookups.filter(i=>i==='3').length===2,'one reconnect, no skip');
  online=false;
  const previous=events.lookups.filter(i=>i==='4').length;
  await playAt(4,true);
  online=true;
  window.dispatchEvent(new Event('online'));
  await playAt(0,false);
  await tick(390);
  check(paused && qIdx===0 && !currentStream && events.lookups.filter(i=>i==='4').length===previous+1 &&
    nextAddresses.some(s=>s.track.qqMid==='4'),'one speculative lookup only, stale reconnect must not take over');
  discardNextAudio();
  // The address service remains blocked even while another matching
  // catalogue can supply the same recording. No foreground tap required.
  events.slow=true;
  const start=events.lookups.length;
  await playAt(0,true);
  await tick(1550);
  const first=nextAddresses.find(s=>s.track.qqMid==='1');
  check(first?.stream?.recording?.neteaseId==='812' && first.ticket.prefixId,
    'backup validated and cached before primary timeout');
  const prefix=first.ticket.prefixId;
  events.unblock();
  await tick(80);
  prepareNextAddress();
  check(first.ticket.prefixId===prefix && first.ticket.prefixUrl===(first.stream.effectiveUrl || first.stream.url) &&
    events.lookups.slice(start).filter(id=>id==='1').length===1,
    'late primary cannot replace a working prefix or cause a second lookup');
  await playAt(1,true);
  check(currentStream?.prefixId===prefix,'next playback uses the backup prepared while the primary was blocked');
  discardNextAudio();
  const rows=Array.from({length:500},(_,i)=>({song_name:'Track '+i,singers:'Demo',id:'t'+i}));
  const list=$('#plDetailList');
  $('#plDetailSheet').classList.add('open');
  showTrackList(list,rows,()=>{});
  check(list.querySelectorAll('.t-row').length===32,'large playlist renders incrementally');
  await tick(300);
  for (let i=0;i<25 && list.querySelector('.list-tail');i++){
    list.scrollTop=list.scrollHeight;
    await tick(60);
  }
  check(list.querySelectorAll('.t-row').length===500,'can scroll to last song');
  showTrackList(list,queue,()=>{});
  await tick(100);
  check(list.children.length===5,'no stale page after replacing playlist');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try {
    const page=await launchApp(browser,'mobile/www');
    await page.setViewportSize({width:360,height:740});
    await page.evaluate(resolveFixture);
    await page.addInitScript(bridge);
    await page.reload();
    await page.evaluate(recovery);
    console.log('PASS imported recordings, failure reasons, quiet launch, concurrent warmup, reconnect and 500-row list');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
