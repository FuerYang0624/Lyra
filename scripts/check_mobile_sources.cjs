// Deterministic desktop sync and resolver latency tests. No online media.
const {chromium}=require('playwright-core');
const {launchApp}=require('./check_lyrics.cjs');
async function run(){
  const test={song_name:'Fixture',singers:'Example',duration:'3:16'};
  const sync=(source,id,rest={})=>({...test,source_id:source,identifier:id,track_id:source+':'+id,...rest});
  const qq=sync('QQMusicClient','AA0001245',{source:'QQ'});
  const ne=sync('NeteaseMusicClient','9898');
  const kg=sync('KugouMusicClient','a'.repeat(32),{kugou_variants:{FileHash:'a'.repeat(32),HQFileHash:'b'.repeat(32),SQFileHash:'c'.repeat(32)}});
  const mobile=E.mergeSyncData({},{playlists:[{id:'t',tracks:[qq]}]}).playlists[0].tracks[0];
  check(mobile.qqMid==='AA0001245' && mobile.source==='qq' && qq.qqMid===undefined,'normalize a synced copy');
  check(E.mobileRecording({track_id:ne.track_id}).neteaseId==='9898','saved queue without identifier');
  check(E.mobileRecording(sync('QQMusicClient','213')).qqSongId==='213','numeric id, not a mid');
  check(E.mobileRecording(sync('KuwoMusicClient','MUSIC_97')).rid==='97','numeric Kuwo id');
  check(E.mobileRecording(kg).kugou320Hash==='b'.repeat(32) && E.mobileRecording(kg).kugouSqHash==='c'.repeat(32),'Kugou variants');
  check(!E.mobileRecording(sync('QQMusicClient','fixture::example')).qqMid,'no title as id');
  check(!E.mobileRecording({...qq,source:'netease_direct',neteaseId:'13'}).qqMid,'explicit alternative takes precedence');
  let scenario='warm', n=0, p=0, searches=0;
  let unlock;
  const stalled=new Promise(resolve=>{unlock=resolve;});
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  window.Capacitor={Plugins:{
    AttuneNative:{async probeAudioUrl({url}){
      p++;
      return {ok:true,finalUrl:url,codec:'mp3',totalBytes:7840000,bitrateKbps:320};
    }},
    CapacitorHttp:{async request({url}){
      if(url.includes('song/link?mid=AA0001245')){
        n++;
        if(scenario==='warm') return {status:200,data:{data:{url:'https://offline.invalid/qq'}}};
        return stalled;
      }
      if (url.includes('client_search_cp')) {
        searches++;
        return {status:200,data:{data:{song:{list:[{songmid:'AA0001245',songname:'Fixture',singer:[{name:'Example'}],interval:196}]}}}};
      }
      if(url.includes('/api/search/get/web')){
        await pause(80);
        return {status:200,data:{result:{songs:[
          {id:11,name:'Fixture (Live)',artists:[{name:'Example'}],duration:196000},
          {id:12,name:'Fixture',artists:[{name:'Example'}],duration:160000},
          {id:13,name:'Fixture',artists:[{name:'Studio'}],duration:196000},
          {id:9898,name:'Fixture',artists:[{name:'Example'}],duration:196000},
        ]}}};
      }
      if(url.includes('getSongInfo') || url.includes('search/song')) return stalled;
      return {status:404,data:{}};
    }}
  }};
  const t=E.prepareAddress(qq,'high',new AbortController().signal);
  await t.result;
  const resolved=await E.resolvePlayable(qq,{quality:'high',ticket:t});
  check(resolved.prepared && resolved.recording.qqMid===qq.identifier && n===1 && p===1 && searches===0,'direct id reuse');
  scenario='slow';
  const item={...test,source:'text_import'};
  const fast=await Promise.race([E.resolvePlayable(item),pause(1100).then(()=>null)]);
  unlock({status:404,data:{}});
  check(fast?.recording.neteaseId==='9898' && searches===1 && n===2,'a stalled first candidate must not block a late matching provider');
  check(p===2,'rejected mismatched artist, live and cut recordings before probing');
  window.Capacitor.Plugins.CapacitorHttp.request=async({url})=>url.includes('client_search_cp')
    ? {status:200,data:{data:{song:{list:[null,{}, {songmid:'id-only'}]}}}}
    : {status:200,data:{data:{song:{itemlist:[{mid:'valid',name:'Fixture',singer:'Example'}]}}}};
  const suggestions=await E.searchQQDirect('Fixture',10,1,true);
  check(suggestions.length===1 && suggestions[0].qqMid==='valid','ignore placeholders instead of suppressing healthy backup');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{const page=await launchApp(b,'mobile/www');await page.evaluate(run);console.log('PASS desktop provider IDs, prefetch reuse, stalled match recovery and edition checks');}
  finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
