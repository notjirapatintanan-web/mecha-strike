"use strict";
/* ================== SETTINGS (device-local) ================== */
const GAME_VER='v6.0';
let setFrom='menu',deferredInstall=null;
function openSettings(from){
 setFrom=from||'menu';if(setFrom!=='pause')state='settings';
 showScreen('settings');renderSettings();sfx('click');
}
function renderSettings(){
 document.querySelectorAll('#setQ button').forEach(b=>b.classList.toggle('on',+b.dataset.v===CFG.q));
 $('setDmg').checked=CFG.dmg;$('setShake').checked=CFG.shake;$('setAuto').checked=CFG.auto;$('setVib').checked=CFG.vib;$('setMute').checked=!!save.muted;
 $('setMus').value=Math.round(CFG.mus*100);$('setMusV').textContent=Math.round(CFG.mus*100);
 $('setSfx').value=Math.round(CFG.sfx*100);$('setSfxV').textContent=Math.round(CFG.sfx*100);
 $('setSens').value=Math.round(CFG.sens*100);$('setSensV').textContent=Math.round(CFG.sens*100)+'%';
 $('setAutoH').textContent=CFG.auto?'หุ่นยิงเองตลอดเวลา':'ยิงเมื่อแตะจอค้างไว้ หรือกด J / Z ค้าง';
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 $('installBtn').style.display=(deferredInstall&&!standalone)?'':'none';
 $('installHint').textContent=standalone?'✅ กำลังเล่นแบบแอปอยู่':deferredInstall?'ติดตั้งแล้วเปิดเต็มจอเหมือนแอปจริง ไม่มีแถบเบราว์เซอร์':
  ios?'iPhone/iPad: กดปุ่มแชร์ (□↑) ใน Safari แล้วเลือก "เพิ่มไปยังหน้าจอโฮม"':'Android/คอม: เปิดเมนูของเบราว์เซอร์ แล้วเลือก "ติดตั้งแอป" หรือ "เพิ่มลงหน้าจอหลัก"';
 $('verTxt').textContent='MECHA STRIKE '+GAME_VER+(navigator.serviceWorker&&navigator.serviceWorker.controller?' · พร้อมเล่นออฟไลน์':'');
}
function setCfg(k,v){CFG[k]=v;saveCfg();if(k==='q')resize();if(k==='mus'||k==='sfx'){initAudio();applyVol();}renderSettings();}
document.querySelectorAll('#setQ button').forEach(b=>b.addEventListener('click',()=>{setCfg('q',+b.dataset.v);sfx('click');}));
$('setDmg').addEventListener('change',e=>setCfg('dmg',e.target.checked));
$('setShake').addEventListener('change',e=>setCfg('shake',e.target.checked));
$('setAuto').addEventListener('change',e=>setCfg('auto',e.target.checked));
$('setVib').addEventListener('change',e=>{setCfg('vib',e.target.checked);if(e.target.checked)buzz(40);});
$('setMute').addEventListener('change',e=>{save.muted=e.target.checked;persist();initAudio();applyMute();renderSettings();});
$('setMus').addEventListener('input',e=>setCfg('mus',e.target.value/100));
$('setSfx').addEventListener('input',e=>setCfg('sfx',e.target.value/100));
$('setSfx').addEventListener('change',()=>sfx('coin'));
$('setSens').addEventListener('input',e=>setCfg('sens',e.target.value/100));
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;if(state==='settings')renderSettings();});
addEventListener('appinstalled',()=>{deferredInstall=null;toast('📲 ติดตั้งแอปเรียบร้อย!');});
tap('installBtn',async()=>{if(!deferredInstall)return;deferredInstall.prompt();try{await deferredInstall.userChoice;}catch(e){}deferredInstall=null;renderSettings();});
tap('setBtn',()=>openSettings('menu'));
tap('pauseSetBtn',()=>openSettings('pause'));
tap('setBack',()=>{sfx('click');if(setFrom==='pause'){showScreen('pause');}else{state='menu';showScreen('menu');}});
tap('tutBtn',()=>{CFG.tut=false;saveCfg();toast('🎓 กด START แล้วจะเริ่มสอนเล่นใหม่');sfx('click');});
