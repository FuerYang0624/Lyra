// Offline desktop lyrics. All timestamps and text are fixtures.
const { chromium } = require('playwright-core');
const { launchApp } = require('./check_lyrics.cjs');

async function checkDesktopSync() {
  const song = {song_name:'Timelines', singers:'Test', token:'expired', duration_sec:180,
    identifier:'fixture-1', track_id:'queue', source_id:'FixtureClient'};
  playQueue = [song]; queueIndex = 0; mediaTrack = song;
  let seconds = 18;
  Object.defineProperties(audio,{
    currentTime:{get:()=>seconds,set:v=>{seconds=v;}},
    duration:{get:()=>180},
  });
  const first = {lyric:stub('A'),source:'Timeline A'};
  const second = {lyric:stub('B'),source:'Timeline B'};
  const third = {lyric:stub('C'),source:'Timeline C'};
  const calls=[];
  let response={...first,alternatives:[first,second]};
  window.fetch=async url=>{
    if (!url.startsWith('/api/lyric/')) return Response.json({});
    calls.push(url);
    if (url.startsWith('/api/lyric/expired?')) return Response.json({expired:true});
    if (response instanceof Error) throw response;
    return Response.json(response);
  };
  await loadLyrics(song);
  check(calls.length===2 && calls[1].includes('/lookup?') && calls[1].includes('identifier=fixture-1'),
    'expired session falls back to recording identity');
  song.token='new';
  const side = $('#lrcToolsPop'), player=$('#immLyricPop');
  const expect = (label,index,offset,manual) => {
    check(lyricSourceLabel==='Timeline '+label && lyricManual===manual,'selected timeline '+label);
    check(lyricActive===index && lyricOffset===offset,'active line and offset '+label);
    check(side.querySelector('select').value===player.querySelector('select').value,'consistent selection');
    check(side.querySelector('.ltp-meta').textContent===player.querySelector('.ltp-meta').textContent,'consistent status');
    for (const item of ['#npMiniLyric', '#lyricsScroll .lr.active', '#immersiveLyricsScroll .lr.active']) {
      check($(item)?.textContent===label+['-start','-mid','-end'][index],'synchronized '+item+' '+label);
    }
  };
  expect('A',0,0,false);
  openCols.lyrics=true; syncDockColumnsUI(true);
  $('#lrcToolsBtn').click();
  check(!side.hidden && side.querySelector('select').options.length===3,'select automatic or one of two versions');
  side.querySelector('.ltp-alt-btn').click();
  expect('B',0,0,true);
  $('#immLyricSyncBtn').click();
  check(side.hidden && !player.hidden,'player owns the open popover');
  player.querySelector('[data-offset="0.5"]').click();
  expect('B',0,.5,true);
  $('#immersiveLyricsScroll [data-i="1"]').dispatchEvent(new MouseEvent('click',{shiftKey:true,bubbles:true}));
  expect('B',1,2,true);
  check(seconds===18,'sync a line without seeking');
  check(calls.length===2,'manual controls do not trigger network requests');
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'L',shiftKey:true}));
  expect('A',0,0,true);
  side.querySelector('.ltp-alt-btn').click();
  expect('B',1,2,true);
  // Candidate order and the queue token may change. Remember by recording
  // and normalized content, independent of the position in the returned list.
  response={...third,alternatives:[third,first,second]};
  clearLyrics();
  await loadLyrics(song,true);
  expect('B',1,2,true);
  response=new Error('offline');
  player.querySelector('[data-rematch]').click();
  expect('B',1,2,true);
  await flush(); expect('B',1,2,true);
  check(side.querySelector('.ltp-meta').textContent.includes('已保留'),'failed refresh keeps working lyrics');
  const select=player.querySelector('select');
  select.value='';select.dispatchEvent(new Event('change'));
  expect('C',0,0,false);
  check(!savedLyricVersion(song),'automatic clears saved preference');
  song.identifier='fixture-2'; response={};
  await loadLyrics(song);
  check(!lyricLines.length && !$('#npMiniLyric').textContent,'other edition starts clean');
  response=first;
  window.dispatchEvent(new Event('online'));
  await flush(); expect('A',0,0,false);
  song.identifier='fixture-3'; response={};
  await loadLyrics(song);
  const before = calls.length;
  response=second;
  await new Promise(resolve=>setTimeout(resolve,1700));
  expect('B',0,0,false);
  check(calls.length===before+1 && calls.at(-1).includes('refresh=1'),'automatic transient recovery');
  song.identifier='fixture-4'; response=first;
  await loadLyrics(song);
  expect('A',0,0,false);
  response={...second,lyric:second.lyric+'\n[02:45]B-outro'};
  await new Promise(resolve=>setTimeout(resolve,1700));
  expect('B',0,0,false);
  seconds=21;
  audio.dispatchEvent(new Event('timeupdate'));
  expect('B',1,0,false);
  check(side.querySelector('select').options.length===3,'short cached version preserved as alternative');
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try {
    const page=await launchApp(browser,'attune/web');
    await page.evaluate(checkDesktopSync);
    console.log('PASS desktop lyric recovery, shared controls, per-version offsets and remembered selection');
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
