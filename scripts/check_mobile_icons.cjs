// Offline migration and launcher bridge checks on the real phone settings page.
const {chromium}=require('playwright-core');
const {launchApp}=require('./check_lyrics.cjs');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try {
    const p=await launchApp(browser,'mobile/www');
    await p.setViewportSize({width:360,height:740});
    const icons=await p.evaluate(()=>window.ATTUNE_ICONS.map(x=>x.id));
    const pick=id=>p.evaluate(id=>document.querySelector('#mobIconGrid input[value="'+id+'"]').click(),id);
    const chosen=()=>p.evaluate(()=>document.querySelector('#mobIconGrid input:checked').value);
    assert.equal(await chosen(),icons[0]);
    await pick(icons[1]);
    assert.match(await p.textContent('#mobIconStatus'),/仅在应用内/);
    await p.addInitScript(()=>{
      window.calls=[];
      window.Capacitor={getPlatform:()=>'android',Plugins:{AttuneNative:{
        setLauncherIcon({id}){
          calls.push(id);
          if(window.stalled) return new Promise(r=>{window.release=r});
          if(window.denied) return Promise.reject(Error('OS unavailable'));
          return Promise.resolve({changed:true});
        },
      }}};
    });
    await p.reload();
    assert.equal(await chosen(),icons[1]);
    assert.deepEqual(await p.evaluate(()=>calls),[icons[1]],'upgrade syncs the existing app icon');
    await p.evaluate(()=>{window.stalled=true});
    await pick(icons[2]); await pick(icons[3]); await pick(icons[4]);
    assert.equal(await chosen(),icons[4]);
    await p.evaluate(()=>{window.stalled=false;release({changed:true})});
    assert.deepEqual(await p.evaluate(()=>calls),[icons[1],icons[2],icons[4]],'last tap wins');
    assert.match(await p.textContent('#mobIconStatus'),/已切换/);
    await p.evaluate(()=>{window.denied=true});
    await pick(icons[0]);
    assert.match(await p.textContent('#mobIconStatus'),/同步失败/);
    await p.evaluate(()=>{window.denied=false; $('#mobIconRetry').click()});
    assert.deepEqual(await p.evaluate(()=>calls.slice(-2)),[icons[0],icons[0]]);
    assert.equal(await p.evaluate(()=>$('#mobIconRetry').hidden),true);
    await p.evaluate(()=>localStorage.setItem('attune_mob_app_icon','unknown'));
    await p.reload();
    assert.deepEqual(await p.evaluate(()=>calls),[icons[0]],'bad IDs never reach native');
    assert.equal(await chosen(),icons[0]);
    for (const id of icons) {
      await pick(id);
      assert.equal(await chosen(),id);
      const state=await p.evaluate(()=>[calls.at(-1),localStorage.getItem('attune_mob_app_icon'),
        $('.mine-avatar').getAttribute('src'),$('link[rel=icon]').getAttribute('href')]);
      assert.deepEqual(state,[id,id,'./icons/'+id+'.png','./icons/'+id+'.png']);
    }
    console.log('PASS',icons.length,'launcher icons, web fallback, migration, failed sync, retry, invalid ID and rapid picks');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
