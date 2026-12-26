// Simulated native WebView. All media and metadata are recorded test doubles.
const {chromium} = require('playwright-core');
const {launchApp} = require('./check_lyrics.cjs');
function bridge() {
  const log=window.log={warm:[],routes:[],probes:[],discard:[],lookups:[],resolutions:[],lyrics:[],comments:[],checks:[]};
  window.Capacitor={Plugins:{
    AttuneNative:{
      async warmAudioPrefix(call) {
        log.warm.push(call);
        return {url:call.url,bytes:32768,ttlMs:149000};
      },
      async discardAudioPrefix({ticket}) { log.discard.push(ticket); },
      async audioPrefixStatus(call) {
        log.checks.push(call);
        if(log.discard.includes(call.ticket) || !log.warm.some(c=>c.ticket===call.ticket && c.url===call.url))
          throw Error('Wrong ticket');
        return {bytes:call.url.endsWith('/song3.mp3') ? 0 : 1048576};
      },
      async probeAudioUrl(call) {
        log.probes.push(call);
        const clip=call.url.endsWith('/song1.mp3');
        return {ok:true,finalUrl:call.url,codec:'mp3',bitrateKbps:320,totalBytes:clip?1200000:8000000};
      },
      async openAudioRoute(call) { log.routes.push(call); return {url:'mock:track'}; },
      async audioRouteFormat() {
        if (log.deferFormat) await new Promise(resolve=>{log.reportFormat=resolve;});
        return {contentType:'audio/mpeg',codec:'mp3',bitrateKbps:320,prefixBytes:32768};
      }
    },
    CapacitorHttp:{async request({url}){
      const id=new URL(url).searchParams.get('mid');
      if(!id) return {status:404,data:{}};
      log.lookups.push(id);
      return {status:200,data:{data:{url:'https://offline.invalid/'+id+'.mp3'}}};
    }},
  }};
}
async function verify() {
  const wait = async until => {
    for(let i=0;i<250;i++){ if(until())return; await flush(); }
    throw Error('not ready: '+JSON.stringify(log));
  };
  let src='',paused=true,hidden=false;
  const a=audioDirect;
  Object.defineProperties(a,{
    src:{get:()=>src,set:v=>{src=v;}},paused:{get:()=>paused},duration:{value:200},
    readyState:{get:()=>src?4:0},ended:{value:false},
  });
  Object.defineProperty(document,'hidden',{get:()=>hidden,configurable:true});
  Object.defineProperty(navigator,'connection',{value:{effectiveType:'4g'},configurable:true});
  a.removeAttribute=n=>{if(n==='src')src='';};
  a.load=()=>{if(src)queueMicrotask(()=>a.dispatchEvent(new Event('loadedmetadata')));};
  a.pause=()=>{paused=true;};
  a.play=async()=>{
    paused=false;
    a.dispatchEvent(new Event('playing'));
    // The native format report is deliberately withheld until play() starts.
    // A sequential implementation would time out and lose the measured data.
    log.reportFormat?.();
    delete log.reportFormat;
  };
  E.fetchNetEaseLyrics=async t=>{
    const key=lyricRecordingKey(t);
    log.lyrics.push(key);
    return {sc:300,lrc:stub(key)};
  };
  E.fetchAllComments=async t=>{
    const key=lyricRecordingKey(t);
    log.comments.push(key);
    return {ok:true,hot:[{id:key,user:'Lab',content:key}],latest:[]};
  };
  const resolve=E.resolvePlayable;
  let release, failPending;
  E.resolvePlayable=async(t,opts)=>{
    log.resolutions.push(t.id);
    if (t.qqMid==='song2') await new Promise(done=>release=done);
    if (t.qqMid==='song5') await new Promise((done,fail)=>failPending=fail);
    return resolve(t,opts);
  };
  const rows=Array.from({length:7},(_,i)=>({song_name:'Fixture '+i,singers:'Lab',id:'qq:song'+i,
    source:'qq',qqMid:'song'+i,duration_sec:200}));
  rows[1].neteaseId='10001';
  mobPlayQual='high';
  repeatMode='off';
  startQueue(rows);
  await wait(()=>nextAddresses.length===5 && nextAddresses[0].stream && nextAddresses[2].stream && nextAddresses[3].stream &&
    log.comments.includes('netease:10001') && log.comments.includes('qq:song5'));
  const fallback=nextAddresses[0].stream;
  check(log.routes.length===1 && store.history.length===1,'warming never starts a background play');
  check(fallback.recording.neteaseId==='10001' && log.warm.some(c=>c.url===fallback.url && c.ticket===fallback.prefixId),
    'native prefix follows the actual selected recording after clip rejection');
  check(mobileLyrics.peek(mobileLyricKey(fallback.recording)) && mobileComments.peek(mobileCommentKey(fallback.recording)),
    'lyrics and comments rebound to the winner');
  const old=nextAddresses.slice(),discard=log.discard.length,probes=log.probes.length;
  openSettingsOverlay();
  $('#settingsIndex [data-pref="network"]').click();
  await wait(()=>$('#queueWarmResult').textContent.includes('音频 4/5 · 4.0 MiB'));
  check($('#queueWarmResult').textContent.includes('歌词 5/5 · 评论 5/5'),'count actual native bytes and ready metadata');
  check(log.probes.length===probes && log.checks.length===5,'local snapshot never hits the network');
  closeSettingsOverlay();
  hidden=true; document.dispatchEvent(new Event('visibilitychange'));
  await inspectQueueWarmth();
  check(log.checks.length===5,'no background diagnostics');
  a.dispatchEvent(new Event('waiting'));
  a.dispatchEvent(new Event('playing'));
  await new Promise(done=>setTimeout(done,100));
  check(log.discard.length===discard && old.every(s=>nextAddresses.includes(s)),'screen lock and transient decoder stalls retain existing work');
  log.deferFormat=true;
  startQueue(rows,1);
  await wait(()=>qIdx===1 && !mediaOperation);
  check(log.routes.at(-1).ticket===fallback.prefixId && currentStream.prefixBytes===32768,
    'tap from cloned queue starts before waiting for the measured format');
  check(log.probes.length===probes && log.resolutions.filter(id=>id===rows[1].id).length===1,'validated song needs no foreground probe or re-resolution');
  openFullComments();
  check($('#npCmtList').textContent.includes('netease:10001') && lyricRecording==='netease:10001','warm comments and lyrics visible on skip');
  check(log.comments.filter(key=>key==='netease:10001').length===1 && log.lyrics.filter(key=>key==='netease:10001').length===1,
    'skip retained the resolved metadata');
  await wait(()=>log.warm.some(c=>c.url.endsWith('/song6.mp3')));
  check(old.slice(1).every(s=>nextAddresses.includes(s)),'remaining window survived queue cloning and lock screen');
  const inFlight=playAt(2,true);
  release();
  await inFlight;
  check(currentStream.recording.qqMid==='song2' && log.resolutions.filter(id=>id===rows[2].id).length===1,
    'skip joins pending validation without a second request');
  await playAt(3,true);
  check(log.routes.at(-1).ticket===old[2].ticket.prefixId && !paused && store.history.length===4,
    'third immediate skip hands off the original ticket');
  await wait(()=>nextAddresses.length===3 && nextAddresses[2].stream && failPending);
  const last=nextAddresses[2].ticket.prefixId;
  nextAddresses[0].expires=Date.now()-1;
  await playAt(4,true);
  check(log.resolutions.filter(id=>id===rows[4].id).length===2 && !log.routes.at(-1).ticket,
    'expired native prefix never hands off a stale verified link');
  const failed=playAt(5,true);
  failPending(Object.assign(new Error('timeout'),{code:'NETWORK'}));
  await failed;
  check(!mediaOperation && !currentStream && log.resolutions.filter(id=>id===rows[5].id).length===1,
    'one deadline when joined validation fails');
  await playAt(6,true);
  check(log.routes.at(-1).ticket===last && !paused,'one failed item must not flush the next prepared track');
  discardNextAudio(); stopMetadataWarmup();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try{
    const page=await launchApp(browser,'mobile/www');
    await page.addInitScript(bridge);
    await page.reload();
    await page.evaluate(verify);
    console.log('PASS five-slot prefix reuse, fallback metadata, lock screen, cloned rows and rapid skips');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
