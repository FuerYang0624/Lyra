// No external requests. Hold each fake resolution open to expose races.
const {chromium} = require('playwright-core');
const {launchApp} = require('./check_lyrics.cjs');

async function testQueue() {
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const track = i => ({track_id:String(i),identifier:String(i),source_id:'QQMusicClient',
    song_name:'Fixture '+i,singers:'Offline',duration_sec:180,needs_resolve:true});
  const net = {effectiveType:'4g',saveData:false};
  Object.defineProperty(navigator,'connection',{value:net});
  Object.defineProperties(audio, {
    paused:{get:()=>false},readyState:{get:()=>4},seeking:{get:()=>false},
  });
  const calls = [], other = [], plans = [];
  queueMetadata.schedule = (items,i) => plans.push(items.slice(i+1,i+3).map(t=>t.track_id));
  window.fetch = async (path,opts) => {
    if (path !== '/api/resolve') { if (path.includes('/stream/')) other.push(path); return Response.json({}); }
    const {track_id:id, quality} = JSON.parse(opts.body);
    return new Promise(done => calls.push({id,quality,priority:opts.priority,send:()=>done(
      Response.json({token:'hot'+id,needs_resolve:false,quality_tier:quality,requested_quality:quality})
    )}));
  };
  async function expectCall(number,id) {
    for (let i=0; i<150 && calls.length<number; ++i) await wait(20);
    const call = calls[number-1];
    check(call?.id===id && call.priority==='low' && call.quality===playQuality,
      'unexpected prefetch '+JSON.stringify(calls));
    return call;
  }
  const decoders=[];
  warmDecoder=t=>decoders.push(t.track_id);
  playQueue=Array.from({length:7},(_,i)=>track(i));
  queueIndex=0; repeatMode='off'; shuffleOn=false;
  schedulePrefetchNext(); schedulePrefetchNext();
  const first = await expectCall(1,'1');
  const second = await expectCall(2,'2');
  check(calls.length===2 && plans.length===1 && plans[0].join()==='1,2','two independent lookups plus metadata');
  const foreground = resolveStream(playQueue[1],playQuality);
  check(calls.length===2,'duplicate foreground request');
  second.send();
  const third = await expectCall(3,'3');
  check(canUseToken(playQueue[2],playQuality),'slow first provider blocked second lookup');
  first.send();
  check((await foreground).token==='hot1','foreground did not reuse prefetch');
  const fourth = await expectCall(4,'4');
  check(decoders.join()==='2,1','prebuffer only the next two items');
  const obsolete = playQueue[3];
  enqueueNext(track(8));
  await wait(250);
  check(calls.length===4,'overlapping stale and current background resolutions');
  third.send();
  const next = await expectCall(5,'8');
  check(!obsolete.token,'outdated result committed to queue');
  fourth.send(); next.send();
  const fresh = await expectCall(6,'3');
  fresh.send();
  await wait(50);
  check(playQueue[1].token==='hot8' && playQueue[4].token==='hot3' && calls.length===6 &&
    !other.length && decoders.join()==='2,1,1,8','preparation did not follow queue edits');
  shuffleOn=true;
  let selected;
  playAtIndex = i => { selected=playQueue[i]; };
  playNext();
  check(selected===playQueue[1],'play next ignored explicit selection');
  queuedNext=null; plannedShuffle=[];
  const random = Math.random;
  Math.random=()=>0.75;
  const ahead=upcomingTracks().slice();
  Math.random=()=>0;
  playNext();
  Math.random=random;
  check(selected===ahead[0] && new Set(ahead).size===4 && !ahead.includes(currentTrack()),'random queue changed');
  shuffleOn=false; queueIndex=playQueue.length-1;
  check(upcomingTracks().length===0,'end of non-repeating queue');
  repeatMode='all';
  check(upcomingTracks()[0]===playQueue[0],'repeat all did not wrap');
  const count=plans.length;
  repeatMode='one'; schedulePrefetchNext(); await wait(320);
  repeatMode='off'; queueIndex=2;
  net.saveData=true; schedulePrefetchNext(); await wait(320);
  net.saveData=false; schedulePrefetchNext(); audio.dispatchEvent(new Event('waiting')); await wait(320);
  check(plans.length===count && calls.length===6,'prefetch during buffering, metered data or single repeat');
  queueIndex=0;
  playQueue=[track(20)];
  appendQueuedTracks([track(21)]);
  appendQueuedTracks([track(22)]);
  const appended=await expectCall(7,'21');
  const last=await expectCall(8,'22');
  check(plans.at(-1).join()==='21,22','late imported songs were not scheduled');
  stopQueuePrefetch();
  appended.send(); last.send();
  await flush();
  check(!playQueue[1].token,'canceled response changed the queue');
  openCols.utility=false; playQueue=Array.from({length:500},(_,i)=>track(i)); renderQueue();
  check(queueListDirty && !$('#queueList').children.length,'rendered hidden rows');
  openCols.utility=true; utilityTab='queue'; syncDockColumnsUI(true);
  check(!queueListDirty && $('#queueList').children.length===500,'queue not rendered on demand');
}

// The only decoder input is a two-second silent PCM fixture. Exercise the
// real browser media pipeline, including event listeners after promotion.
async function decoderHandoff(page) {
  const fixture=Buffer.alloc(44+32000);
  fixture.write('RIFF');
  fixture.writeUInt32LE(fixture.length-8,4);
  fixture.write('WAVEfmt ',8);
  fixture.writeUInt32LE(16,16);
  fixture.writeUInt16LE(1,20);
  fixture.writeUInt16LE(1,22);
  fixture.writeUInt32LE(8000,24);
  fixture.writeUInt32LE(16000,28);
  fixture.writeUInt16LE(2,32);
  fixture.writeUInt16LE(16,34);
  fixture.write('data',36);
  fixture.writeUInt32LE(32000,40);
  const requests=[];
  await page.route('https://offline.invalid/api/stream/fixture*', route=>{
    requests.push(route.request().url());
    return route.fulfill({body:fixture,contentType:'audio/wav',headers:{'Cache-Control':'no-store'}});
  });
  await page.evaluate(async ()=>{
    playQuality='high'; repeatMode='off';
    playQueue=Array.from({length:4},(_,i)=>({song_name:'Silent fixture '+i, singers:'Lab',
      source_id:'Offline', identifier:String(i), track_id:String(i),token:'fixture'+i,
      _manualSource:true, duration_sec:2, ext:'wav'}));
    queueIndex=0;
    audio.volume=.37;
    audio.muted=true;
    playbackSpeed=1.25;
    const prior=audio;
    for (const track of playQueue.slice(1)) warmDecoder(track,playQuality);
    check(preparedAudio.size===2,'decoder slot limit');
    const [first,second]=[...preparedAudio.values()].map(x=>x.media);
    for(let i=0; i<200 && (first.readyState<3 || second.readyState<3);i++) await flush();
    check(first.readyState>=3 && second.readyState>=3 && first.paused && second.paused && audio===prior,'background decoder was not ready or played');
    await playAtIndex(1);
    check(audio===first && audio.volume===.37 && audio.muted && audio.playbackRate===1.25 &&
      document.getElementById('audio')===first && audio.duration===2 && $('#durTime').textContent==='0:02','decoder not promoted intact');
    await playAtIndex(2);
    check(audio===second && !first.getAttribute('src') && !preparedAudio.size && queueIndex===2,'second handoff');
    first.dispatchEvent(new Event('error'));
    check(mediaTrack===playQueue[2] && !mediaTrack._retryStream,'retired decoder changed the current state');
    audio.pause();
    warmDecoder(playQueue[3],playQuality);
    const slot=preparedAudio.get(playQueue[3]);
    slot.media.dispatchEvent(new Event('error'));
    check(!preparedAudio.size && !playQueue[3]._retryStream,'speculative failure poisoned playback');
    warmDecoder(playQueue[3],playQuality);
    playQuality='lossless';
    check(!takePreparedAudio(playQueue[3]) && !preparedAudio.size,'stale quality reused');
    playQuality='high';
    warmDecoder(playQueue[3],playQuality);
    playQueue[3].token='newEdition';
    check(!takePreparedAudio(playQueue[3]) && !preparedAudio.size,'stale source reused');
  });
  for(const i of [1,2]) if(requests.filter(url=>url.endsWith('fixture'+i)).length!==1)
    throw Error('decoder made redundant requests '+requests);
}

async function eqUpgrade(page) {
  await page.evaluate(()=>{
    localStorage.removeItem('attune_eq_presets_v2');
    localStorage.setItem('soundtrack_eq_enabled','true');
    localStorage.setItem('soundtrack_eq_gains','[-2,-1,0,2,4,5,4,2,1,0]');
  });
  await page.reload();
  await page.evaluate(()=>{
    check(!eqEnabled && !eqGains.some(Boolean),'removed EQ preset remained enabled');
    eqEnabled=true;
    eqGains=[-2,-1,0,2,4,5,4,2,1,0];
    saveEqState();
  });
  await page.reload();
  await page.evaluate(()=>{
    check(eqEnabled && eqGains[5]===5,'migration erased a later manual adjustment');
  });
}

async function minimizedPlayer(page) {
  await page.addInitScript(()=>{
    window.webkit={messageHandlers:{attune:{postMessage(){}}}};
  });
  await page.reload();
  await page.evaluate(async()=>{
    Object.defineProperty(document,'hidden',{get:()=>true});
    let paused=false;
    Object.defineProperties(audio,{paused:{get:()=>paused},readyState:{get:()=>4}});
    playQueue=[1,2].map(i=>({song_name:'Test',track_id:String(i),token:'off'+i,_manualSource:true}));
    queueIndex=0;
    mediaTrack=playQueue[0];
    const warmed=[];
    warmDecoder=t=>warmed.push(t.token);
    check(!AttuneTimeline.canPrefetch() && backgroundPlayback(),'only installed playback can warm when hidden');
    schedulePrefetchNext();
    for(let i=0;i<120 && !warmed.length;i++) await flush();
    check(warmed.join()==='off2','minimized playback lost next song');
    paused=true;
    check(!backgroundPlayback(),'paused app kept working in background');
  });
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try {
    await (await launchApp(browser,'attune/web')).evaluate(testQueue);
    await decoderHandoff(await launchApp(browser,'attune/web'));
    await eqUpgrade(await launchApp(browser,'attune/web'));
    await minimizedPlayer(await launchApp(browser,'attune/web'));
    console.log('PASS desktop queue, parallel prefetch and two native silent decoder handoffs');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
