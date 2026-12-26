// Run offline. Mock only network adapters and playback, keep real touch targets and navigation.
const {chromium} = require('playwright-core');
const {launchApp} = require('./check_lyrics.cjs');
const assert = require('node:assert/strict');

async function setup() {
  const tracks = Array.from({length:25},(_,i)=>({
    song_name:'山海 '+i,singers:'听众',id:'demo'+i,source:'netease',album:'春天',
    cover_url:'./photos/thumbs/amber_ridges.jpg',
  }));
  const seen = window.requests = [];
  E.buildPersonalizedTop100 = async () => { seen.push('taste'); return tracks; };
  E.fetchNetEasePlaylist = async () => { seen.push('chart'); return {tracks:tracks.slice().reverse()}; };
  E.fetchNetEaseComments = async () => { seen.push('comment'); return {hot:[{id:'ne:1',user:'听众',content:'测试'}]}; };
  E.browseMobilePlaza = async (platform,cat,page,query) => {
    seen.push('plaza:'+query);
    return tracks.slice(0,2).map(t=>({platform:'netease',id:t.id,name:'歌单 '+query,cover_url:t.cover_url,track_count:2}));
  };
  E.searchKuwo = E.searchQQDirect = async () => [];
  E.unifiedSearch = async (q,mode,partial,page=1) => {
    seen.push('search:'+q);
    partial?.(tracks.slice(0,3));
    return tracks.map(t=>({...t,id:t.id+page,song_name:q+page+t.song_name}));
  };
  localStorage.setItem('attune_mob_last_queue_v1',JSON.stringify({tracks,idx:1}));
  playAt = (idx,auto) => { qIdx=idx; seen.push(auto?'play':'restore'); };
  startQueue = (list,index) => {window.played=[list.length,index];};
  await bootAttuneMobile();
}
async function checkSwipes(p) {
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});
  const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  async function slide(x,y,toX,toY=y,cancel=false) {
    await touch('touchStart',[{x,y}]);
    for (let i=1;i<=5;i++)
      await touch('touchMove',[{x:x+(toX-x)*i/5,y:y+(toY-y)*i/5}]);
    await touch(cancel?'touchCancel':'touchEnd',[]);
    await p.waitForTimeout(210);
  }
  const section = async key=>assert.equal(await p.evaluate(()=>discoverSection), key);
  const mid = async selector => {
    const rect = await p.locator(selector).first().boundingBox();
    return rect.y+rect.height/2;
  };
  const left = y=>slide(297,y,82);
  const right = y=>slide(82,y,297);
  const cover = await mid('#discoveryPicks button');
  await slide(297,cover,82,cover,true);
  await section('rec');
  assert.equal(await p.evaluate(()=>$('#discoverHomeArea').style.transform),'');
  await slide(389,cover,80);
  await right(cover);
  await section('rec');
  await left(cover);
  await section('rec');
  await p.click('[data-dsec=songs]');
  await section('songs');
  await left(await mid('#chartTabs'));
  await section('songs');
  assert.ok(await p.evaluate(()=>$('#chartTabs').scrollLeft>0),'native horizontal scroll');
  await slide(144,540,154,295);
  await section('songs');
  assert.ok(await p.evaluate(()=>$('#viewDiscover').scrollTop>0),'native vertical scroll');
  await left(400);
  await section('songs');
  await p.click('[data-dsec=plaza]');
  await section('plaza');
  await left(await mid('#mobPlazaPlatTabs'));
  assert.ok(await p.evaluate(()=>$('#mobPlazaPlatTabs').scrollLeft>0),'playlist strip');
  await p.emulateMedia({reducedMotion:'reduce'});
  await right(await mid('#mobPublicPlazaGrid button'));
  await section('plaza');
  await p.click('[data-dsec=songs]');
  await section('songs');
  await right(360);
  await section('songs');
  await p.click('[data-dsec=rec]');
  await section('rec');
  assert.ok(await p.evaluate(()=>!window.played && activeTab==='discover' && !$('#plDetailSheet').classList.contains('open')));
  await p.fill('#searchInput','保留文字');
  await left(await mid('#searchInput'));
  assert.equal(await p.inputValue('#searchInput'),'保留文字');
  await p.press('#searchInput','Enter');
  await p.waitForSelector('#searchList li');
  await left(370);
  await section('songs');
  await p.click('[data-dsec=plaza]');
  await section('plaza');
  assert.match(await p.textContent('#mobPlazaQueryText'),/保留文字/);
  await right(360);
  await section('plaza');
  await p.click('[data-dsec=songs]');
  await section('songs');
  assert.equal(await p.inputValue('#searchInput'),'保留文字');
  await p.evaluate(()=>window.__attuneHandleBack());
  await section('rec');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await cdp.detach();
  console.log('PASS tap-only Discover tabs, scrolling, no accidental swipe navigation, search and back');
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try {
    const p=await launchApp(browser,'mobile/www');
    p.setDefaultTimeout(3600);
    const click=selector=>p.click(selector);
    const visible=selector=>p.isVisible(selector);
    const back=async()=>assert.equal(await p.evaluate(()=>window.__attuneHandleBack()),true);
    const search=async q=>{await p.fill('#searchInput',q);await p.press('#searchInput','Enter');};
    const mobile=async(width,height)=>{
      await p.setViewportSize({width,height});
      await p.evaluate(setup);
      assert.deepEqual(await p.evaluate(()=>requests),['restore']);
      await click('#stbDiscover');
      await p.waitForSelector('#chartList .t-row');
      assert.equal(await p.locator('#yearChart,#sodaMoodGrid').count(),0);
      assert.equal(await visible('#dsecQuote,#dsecMoments,#chartTabs'),false);
      assert.equal(await visible('#chartTabs'),false);
      assert.deepEqual(await p.evaluate(()=>requests),['restore','taste']);
      await p.evaluate(()=>{
        const d=$('#viewDiscover');
        check(d.scrollWidth===d.clientWidth,'scrolls horizontally');
        check($('#discoveryPicks').getBoundingClientRect().top<225,'first track visible');
        const buttons=$$('#discoverSecTabs button');
        for (let i=1;i<buttons.length;i++)
          check(buttons[i-1].getBoundingClientRect().right<=buttons[i].getBoundingClientRect().left,'nav overlap');
      });
      if (width===393) await checkSwipes(p);
      await click('[data-dsec=songs]');
      await p.waitForSelector('#chartTabs');
      await p.waitForFunction(()=>document.querySelector('#chartList .t-name')?.textContent==='山海 24');
      await click('[data-dsec=plaza]');
      await p.waitForSelector('#mobPublicPlazaGrid [data-pubidx]');
      await search('夏日');
      await p.waitForSelector('#mobPlazaQuery');
      await click('[data-sscope=songs]');
      await p.waitForSelector('#searchList .t-row');
      assert.equal(await p.inputValue('#searchInput'),'夏日');
      assert.equal(await p.locator('#searchList .t-row').count(),25);
      await p.evaluate(()=>{window.firstRow=$('#searchList li');$('#mobSongMoreBtn').click()});
      await p.waitForFunction(()=>document.querySelectorAll('#searchList li').length===50);
      assert.equal(await p.evaluate(()=>firstRow===$('#searchList li')),true);
      await click('[data-sscope=playlists]');
      assert.equal(await p.textContent('#mobPlazaQueryText'),'“夏日” 的公开歌单');
      await back();
      assert.equal(await visible('#dsecPlaza'),true);
      await back();
      assert.equal(await visible('#dsecRec'),true);
      assert.equal(await p.locator('#discoverMore,#discoverMoreBtn,#dsecQuote,#dsecYears,#dsecMoments').count(),0);
      assert.equal(await p.locator('#discoveryPicks button').count(),3);
      assert.equal(await p.locator('#chartList li').count(),22);
      assert.equal(await p.locator('#chartList li .t-name').first().textContent(),'山海 3');
      assert.equal(await p.evaluate(()=>Boolean(window.AttuneYears || window.AttuneMoments)),false);
      await click('#stbMine');
      await click('#mineSearchBtn');
      await search('回到我的');
      await back();assert.equal(await visible('#viewLibrary'),true);
      await click('#mineSettingsBtn');await p.waitForSelector('#settingsOverlay');
      await back();
      await click('#stbCenterBtn');
      await p.waitForSelector('#viewPlayer');
      await click('#playerSearchBtn');
      await search('回到播放');
      await back();assert.equal(await visible('#viewPlayer'),true);
      assert.equal(await p.evaluate(()=>requests.includes('play')||!!window.played),false);
      console.log('PASS mobile discovery, single search, cover picks and Android back',width,height);
    };
    for (const [w,h] of [[320,640],[393,852],[844,390]]) {
      await mobile(w,h);await p.reload();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
