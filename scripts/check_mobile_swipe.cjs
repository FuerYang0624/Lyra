// Chromium touch delivery, default scrolling and Android back. No media/network.
const {chromium}=require('playwright-core');
const {launchApp}=require('./check_lyrics.cjs');
const assert=require('node:assert/strict');
async function setup(){
  const tracks=Array.from({length:250},(_,i)=>({song_name:'曲目 '+i,singers:'测试',id:String(i)}));
  E.buildPersonalizedTop100=async()=>[];
  E.fetchAllComments=async()=>({hot:tracks.slice(0,30).map(t=>({id:'c'+t.id,content:'测试评论 '+t.id,user:'听众',liked:3}))});
  queue=tracks; qIdx=156; updateNowPlayingUI(curTrack());
  $('#npDeskLrcLockBtn').hidden=false;
  window.selections=[];
  playAt=index=>selections.push(index);
  $('#npLrcScroll').innerHTML='<div class="np-lrc-line">测试</div>'.repeat(80);
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try {
    const p=await launchApp(browser,'mobile/www');
    p.setDefaultTimeout(3000);
    const cdp=await p.context().newCDPSession(p);
    await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});
    await p.evaluate(setup);
    const slide=async(x,y,u,v)=>{
      const emit=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      await emit('touchStart',[{x,y}]);
      for(let i=1;i<=5;i++) await emit('touchMove',[{x:x+(u-x)*i/5,y:y+(v-y)*i/5}]);
      await emit('touchEnd',[]);
      await p.waitForTimeout(260);
    };
    for(const width of [320,360,375,390,420,480]) {
      await p.setViewportSize({width,height:720});
      await p.evaluate(()=>{
        const buttons=$$('.sp-topbar button').filter(b=>b.offsetWidth);
        check(buttons.length===6,'cover, pages, lock and search');
        check(!document.getElementById('plOpenCommentsBtn') && !document.querySelector('.sp-actions-row'),'one comment entry and no extra toolbar');
        check($('#npLiveLrc').getBoundingClientRect().bottom<=$('#npTitle').getBoundingClientRect().top,'title clear of lyrics');
        check($('#npTitle').getBoundingClientRect().right<=$('#npFavBtn').getBoundingClientRect().left && $('#plMoreMenuBtn').getBoundingClientRect().right<=innerWidth,'title and shortcuts fit');
        let edge=0;
        for (const b of buttons) {
          const r=b.getBoundingClientRect();
          check(edge<=r.left+.1 && r.right<=innerWidth+.1,'top overlap '+innerWidth+' '+b.id);
          check(b.scrollWidth<=b.clientWidth+1,'wrapped label');
          edge=r.right;
        }
      });
    }
    for(const [width,height] of [[320,568],[360,640],[393,852],[430,932],[844,390]]) {
      await p.setViewportSize({width,height});
      await p.evaluate(()=>{
        const bounds=id=>$(id).getBoundingClientRect();
        const original=bounds('#npTitle').top;
        setMobileLyricLines('当前行'.repeat(30),'翻译或下一行'.repeat(30));
        check(bounds('#npLrc1').bottom<bounds('#npLrc2').top,'two distinct lines');
        check(bounds('#npLrc2').bottom+12<bounds('#npTitle').top,'separate lyric pair and controls');
        check(bounds('#npLrc1').left>=0 && bounds('#npLrc2').right<=innerWidth,'clip long lyric preview');
        check(Math.abs(bounds('#npTitle').top-original)<1,'stable player during intro');
        if(innerHeight>innerWidth) check(bounds('#npArtBox').bottom<bounds('#npLrc1').top,'artwork remains separate');
        else check(bounds('#npArtBox').right<bounds('#npLrc1').left,'landscape divides artwork and preview');
      });
    }
    await p.setViewportSize({width:360,height:742});
    await p.click('#plMoreMenuBtn');
    assert.ok(await p.isVisible('#npDlBtn') && await p.isVisible('#pmoreDeskLrcBtn'));
    await p.click('#npAddPlBtn');
    assert.ok(!await p.isVisible('#playerMoreModal') && await p.isVisible('#addToPlModal'));
    await p.evaluate(()=>window.__attuneHandleBack());
    const page=async n=>assert.equal(await p.evaluate(()=>listenPage),n);
    const left=()=>slide(270,274,80,274);
    const right=()=>slide(80,274,270,274);
    // The system can steal a gesture at either screen edge. A pending
    // animation frame must not reapply its transform after that cancellation.
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:260,y:275}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:138,y:275}]});
    await p.waitForFunction(()=>$('#fullLyricsOverlay').classList.contains('paging'));
    await p.evaluate(()=>{
      const overlay=$('#fullLyricsOverlay');
      const x=overlay.getBoundingClientRect().x;
      check(x>0 && x<innerWidth-30 && overlay.inert,'adjacent lyrics preview follows drag without intercepting taps');
    });
    await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    await p.waitForTimeout(50);
    await page(0);
    await p.evaluate(()=>{
      const body=$('#spStageCard');
      check(!body.style.transform && !body.classList.contains('following-drag'),'cancelled drag reset');
      check(!document.querySelector('.paging') && !$('#fullLyricsOverlay').style.transform,'cancelled preview removed');
      check(!document.querySelector('#clarityPanel') && !window.AttuneClarity,'no processing switch');
    });
    await slide(8,274,195,274);
    assert.equal(await p.evaluate(()=>activeTab),'player','system edge gesture not captured');
    await left();await page(1);
    await slide(185,330,165,331);await page(1);
    assert.ok(await p.evaluate(()=>!lyricScrollPausedUntil),'horizontal movement preserves the lyric clock');
    await slide(150,420,150,245);await page(1);
    assert.ok(await p.evaluate(()=>$('#npLrcScroll').scrollTop>0));
    await left();await page(2);
    await left();await page(2);
    assert.ok(await p.isVisible('#fullCommentsOverlay #flCoverImg'));
    assert.match(await p.textContent('#npCmtMeta'),/30 条/);
    await slide(150,465,150,215);await page(2);
    assert.ok(await p.evaluate(()=>$('#npCmtList').scrollTop>0));
    await right();await page(1);
    assert.ok(await p.isVisible('#fullLyricsOverlay #flCoverImg'));
    await right();await page(0);
    await right();await page(0);
    await p.evaluate(()=>{
      check(activeTab==='player' && !$('#queueSheet').classList.contains('open'),'right edge of player never opens Discover');
      check(!$('#modeSelectModal') && !$('#playerModeBtn'),'no old listening mode');
      $('#npQueueBtn').click();
    });
    await p.waitForSelector('#queueSheet.open .playing');
    await p.evaluate(()=>{
      const list=$('#queueList'), r=list.querySelector('.playing').getBoundingClientRect();
      check(r.top>=list.getBoundingClientRect().top && r.bottom<=list.getBoundingClientRect().bottom,'current song in view');
      check(list.querySelectorAll('.t-row').length<70,'bounded initial queue rows');
      list.scrollTop=list.scrollHeight;
    });
    await p.waitForFunction(()=>document.querySelector('#queueList li:last-child .t-name')?.textContent==='曲目 249');
    await p.evaluate(()=>{
      window.__attuneHandleBack();
    });
    await p.click('#playerSwipeStage [data-listen="2"]');await page(2);
    await p.evaluate(()=>window.__attuneHandleBack());await page(1);
    await p.evaluate(()=>window.__attuneHandleBack());await page(0);
    await slide(90,205,202,320);await page(0);
    assert.deepEqual(await p.evaluate(()=>selections),[]);
    await slide(166,285,168,108);
    assert.deepEqual(await p.evaluate(()=>selections),[157]);
    await p.emulateMedia({reducedMotion:'reduce'});
    await left();await page(1);
    await p.click('#fullLyricsOverlay [data-listen="0"]');await page(0);
    // Match Android acceptance labels and guarantee the first tap at each
    // level works without a preparatory scroll, even on a short display.
    await p.setViewportSize({width:320,height:568});
    const tap=async name=>{
      const btn=p.getByRole('button',{name,exact:true});
      const r=await btn.boundingBox();
      assert.ok(r && r.y>=0 && r.y+r.height<=568,name+' visible before tapping');
      await btn.click();
    };
    await tap('我的');
    await tap('设置');
    await tap('网络与自检');
    await p.evaluate(()=>{ $('#playbackTestCard').hidden=false; });
    await tap('播放自检');
    await tap('返回设置');
    await tap('桌面歌词');
    assert.ok(await p.isVisible('#mobDeskLrcToggle'));
    await p.evaluate(()=>window.__attuneHandleBack());
    await tap('播放与下载');
    await p.click('[data-spd="1.25"]');
    await p.evaluate(()=>window.__attuneHandleBack());
    assert.match(await p.textContent('#prefQuality'),/1.25×/);
    await tap('多端同步');
    await p.evaluate(()=>window.__attuneHandleBack());
    await tap('外观与图标');
    await p.evaluate(()=>window.__attuneHandleBack());
    await tap('更新与关于');
    await p.evaluate(()=>{window.__attuneHandleBack();window.__attuneHandleBack()});
    assert.ok(!await p.isVisible('#settingsOverlay') && await p.isVisible('#viewLibrary'));
    console.log('PASS mobile follow, bounded playback paging, queue focus, vertical scrolling, back, motion and header fit at six widths');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
