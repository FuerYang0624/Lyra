// Offline release lifecycle. No GitHub calls, downloads, real installer or user storage.
const { chromium }=require('playwright-core');
const { launchApp }=require('./check_lyrics.cjs');

async function run(browser,platform) {
  const mobile=['android','ios'].includes(platform);
  const page=await launchApp(browser,mobile?'mobile/www':'attune/web');
  if (mobile) await page.setViewportSize({width:350,height:641});
  await page.clock.install();
  await page.addInitScript(platform=>{
    if (platform==='android') {
      Object.defineProperty(navigator,'userAgent',{value:'Android 15'});
      window.Capacitor={Plugins:{AttuneNative:{installApkUpdate: async args=>{
        window.installs.push(args); return {ok:true};
      }}}};
    }
  },platform);
  await page.reload();
  await page.evaluate(async ({mobile,platform})=>{
    window.count=0; window.installs=[]; window.version='8.1.1';
    window.open=url=>installs.push(url);
    window.runCheck=mobile ? checkMobileUpdates : checkForUpdates;
    const notes='Fixture <img src=x>';
    if (mobile) {
      window.fetch=async url=> url.includes('/version.json')
        ? Response.json({version:'8.1.1'})
        : url.includes('api.github.com')
        ? Response.json({tag_name:'v8.2.0',prerelease:true})
        : new Response('<a href="/FuerYang0624/Attune/releases/tag/v8.3.0-beta">beta</a>');
      const result=await E.checkAppUpdate('8.1.0');
      check(result.hasUpdate && result.latestVersion==='8.1.1','ignore prereleases');
      const assets = [{ name:'Attune-Android.apk', browser_download_url:'https://github.com/FuerYang0624/Attune/releases/download/v8.2.0/Attune-Android.apk' }];
      window.fetch=async url=>url.includes('/version.json') ? Response.json({version:'8.3.0'}) :
        url.includes('api.github.com') ? Response.json({tag_name:'v8.2.0',assets}) : new Response('');
      check((await E.checkAppUpdate('8.1.0')).latestVersion==='8.2.0','manifest ahead of stable release');
      window.fetch=async url=>url.includes('/version.json') ? Response.json({version:'8.2.0',notes:'简短版本说明'}) :
        url.includes('api.github.com') ? Response.json({tag_name:'v8.2.0',assets,body:'## Details'}) : new Response('');
      check((await E.checkAppUpdate('8.1.0')).notes==='简短版本说明','prefer matching summary');
      assets.length = 0;
      if(platform==='android') check(!(await E.checkAppUpdate('8.1.0')).hasUpdate,'APK still building');
      E.checkAppUpdate=async()=>{
        ++count;
        return {ok:!!version,hasUpdate:version!=='none',latestVersion:version,notes};
      };
    }
    else window.fetch=async (url,opts)=>{
      if (url==='/api/check-update') {
        ++count;
        return Response.json({ok:!!version,has_update:version!=='none',
          current_version:'8.1.0',latest_version:version,notes,can_auto_install:platform!=='web',platform});
      }
      if (url==='/api/update/install') installs.push(JSON.parse(opts.body));
      if (url==='/api/update/status') return Response.json({ok:true,job:{state:'ready',progress:100}});
      return Response.json({ok:true});
    };
  },{mobile,platform});
  await page.clock.fastForward(3500);
  await page.evaluate(async mobile=>{
    const dialog=()=>document.getElementById('releasePrompt');
    const shown=()=>dialog()?.open;
    const click=key=>dialog().querySelector('[data-'+key+']').click();
    check(shown() && count===1,'startup');
    check(dialog().textContent.includes('Fixture <img src=x>') && !dialog().querySelector('img'),'plain-text notes');
    const box=dialog().getBoundingClientRect();
    check(box.width>200 && box.x>=0 && box.right<=innerWidth && box.y>=0,'visible prompt');
    click('skip');
    check(!shown() && !installs.length,'skip only');
    await runCheck();
    check(!shown(),'persisted skip');
    await runCheck(true);
    check(shown(),'manual bypass');
    if (mobile) {
      check(window.__attuneHandleBack() && !shown(),'back closes only prompt');
    } else click('later');
    version='8.1.2';
    const before=count;
    window.dispatchEvent(new Event('online'));
    await runCheck();
    check(count===before+1 && shown() && dialog().textContent.includes(version),'online, newer version and dedupe');
    click('later');
    await runCheck();
    check(!shown(),'no duplicate');
    version='none'; await runCheck(); check(!shown(),'no update');
    version=''; await runCheck(); check(!shown(),'offline failure');
    version='8.1.3';
    document.dispatchEvent(new Event('resume'));
    await runCheck();
    check(shown(),'foreground');
    click('later');
    if (!mobile) {
      localStorage.setItem('attune_auto_update_check','0');
      version='8.1.4'; await runCheck();
      check(!shown(),'auto opt out');
      localStorage.removeItem('attune_auto_update_check');
    }
    version='8.1.5';
  },mobile);
  await page.clock.fastForward(4*3600*1000);
  await page.evaluate(platform=>{
    const dialog=document.getElementById('releasePrompt');
    check(dialog.open && dialog.textContent.includes('8.1.5') && !installs.length,'periodic');
    dialog.querySelector('[data-install]').click();
    check(installs.length===1 && !dialog.open,'install only on click');
    if (platform==='ios'||platform==='web') check(installs[0].endsWith('/releases/tag/v8.1.5'),'release guidance');
    else check(installs[0].version==='8.1.5','chosen version');
    if (platform==='android') check(installs[0].urls[0].endsWith('/v8.1.5/Attune-Android.apk'),'official Android package');
  },platform);
  if (platform==='android') await page.evaluate(async ()=>{
    const banner=$('#mobUpdateBanner'), button=$('#mobUpdateGoBtn');
    const install=Native.installApkUpdate;
    Native.installApkUpdate=async()=>({ok:false,error:'安装包签名或版本校验失败'});
    await startAndroidInAppUpdate();
    check(installs.length===1 && !banner.hidden && !button.disabled,'no automatic redirect on rejected APK');
    check($('#mobUpdateDesc').textContent.includes('签名') && $('#mobInstallUpdateBtn').textContent==='重试','validation and retry');
    button.click();
    check(installs.length===2 && installs[1]==='https://github.com/FuerYang0624/Attune/releases/tag/v8.1.5','manual official release link');
    Native.installApkUpdate=async()=>{throw new Error('offline')};
    await startAndroidInAppUpdate();
    check(installs.length===2 && !banner.hidden,'no automatic redirect on native failure');
    Native.installApkUpdate=async()=>({ok:false,needInstallPermission:true});
    await startAndroidInAppUpdate();
    check(installs.length===2 && banner.hidden && $('#mobUpdateStatus').textContent.includes('允许安装'),'permission retry');
    Native.installApkUpdate=install;
    await startAndroidInAppUpdate();
    check(installs.length===3 && banner.hidden && !apkUpdating,'retry succeeds');
  });
  if (platform==='linux') {
    await page.clock.fastForward(1000);
    await page.evaluate(()=>{
      check(!updatePollTimer && !$('#updateAutoInstallBtn').disabled,'Linux finish releases lock');
    });
  }
  console.log('PASS updates',platform);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
  try { for (const platform of ['android','ios','web','darwin','win32','linux']) await run(browser,platform); }
  finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
