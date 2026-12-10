"use strict";
/* ================== INPUT ================== */
addEventListener('keydown',e=>{
 if(e.target&&e.target.tagName==='INPUT'){if(e.key==='Enter'){if(state==='login'){if($('authBox').style.display!=='none')sbAuth('in');else doLogin();}else if(state==='servers')joinRoom();}return;}
 keys[e.code]=true;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(state==='play'&&(e.code==='Space'||e.code==='KeyX'))fullBurst();
 if(state==='play'&&e.code==='KeyQ')useOD();
 if(state==='play'&&e.code==='KeyE')useAbil();
 if(state==='play'&&e.code==='KeyR')useBar();
 if(e.code==='KeyP'||e.code==='Escape'){if(state==='play'&&P.alive)pauseGame();else if(state==='pause')resumeGame();}
 if(e.code==='Enter'){if(state==='menu'||state==='over')startGame();}
});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(state==='play'&&P&&P.alive)pauseGame();});
cv.addEventListener('pointerdown',e=>{
 if(state!=='play'||!P||!P.alive)return;e.preventDefault();initAudio();
 const [x,y]=toGame(e.clientX,e.clientY);ptr={on:true,id:e.pointerId,sx:x,sy:y,ox:P.x,oy:P.y,px:P.x,py:P.y};
 try{cv.setPointerCapture(e.pointerId)}catch(_){}
});
cv.addEventListener('pointermove',e=>{
 if(!ptr.on||e.pointerId!==ptr.id)return;e.preventDefault();
 const [x,y]=toGame(e.clientX,e.clientY);ptr.px=ptr.ox+(x-ptr.sx)*1.25;ptr.py=ptr.oy+(y-ptr.sy)*1.25;
});
const endPtr=e=>{if(e.pointerId===ptr.id)ptr.on=false;};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
document.addEventListener('touchmove',e=>{if(!e.target.closest('#list,.panel,#partList,#partsView,#statsView,#base,#wb,#encyList,#encyDet,.evo'))e.preventDefault();},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());

function pauseGame(){state='pause';ptr.on=false;showScreen('pause');}
function resumeGame(){state='play';showScreen(null);last=performance.now();}
const tap=(id,fn)=>$(id).addEventListener('click',e=>{e.stopPropagation();initAudio();fn();});
tap('playBtn',()=>startGame());
tap('restartBtn',()=>startGame());
tap('tabMech',()=>{hangarTab='mech';sfx('click');buildHangar();});
tap('tabParts',()=>{hangarTab='parts';tryOn=null;sfx('click');buildHangar();});
tap('tabStats',()=>{hangarTab='stats';sfx('click');buildHangar();});
tap('baseBtn',()=>openBase());tap('baseBack',()=>{sfx('click');state='menu';showScreen('menu');});tap('mineBtn',()=>claimMine());
tap('wbBtn',()=>openWB());tap('encyBtn',()=>openEncy());tap('encyBack',()=>{sfx('click');$('encyDet').classList.remove('show');state='menu';showScreen('menu');});
{const R=$('encyR');for(const r of ['',...RAR]){const b=document.createElement('button');b.textContent=r||'ALL';b.style.setProperty('--rc',r?RCOL[r]:'#cfd8ee');if(!r)b.classList.add('on');
  b.onclick=()=>{encyR=r;R.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));sfx('click');renderEncy();};R.appendChild(b);}}
$('encyQ').addEventListener('input',()=>{encyQ=$('encyQ').value;clearTimeout(renderEncy.t);renderEncy.t=setTimeout(renderEncy,150);});
$('encyTl').addEventListener('change',()=>{encyTl=$('encyTl').value;renderEncy();});tap('wbBack',()=>{sfx('click');state='menu';showScreen('menu');});tap('wbGo',()=>startWB());
tap('hangarBtn',()=>{sfx('click');state='hangar';buildHangar();showScreen('hangar');});
tap('overHangarBtn',()=>{sfx('click');state='hangar';buildHangar();showScreen('hangar');});
tap('backBtn',()=>{sfx('click');state='menu';showScreen('menu');});
tap('menuBtn',()=>{sfx('click');state='menu';showScreen('menu');});
tap('resumeBtn',resumeGame);
tap('quitBtn',()=>{$('hud').classList.remove('show');P.alive=false;gameOver();});
tap('pauseBtn',()=>{if(state==='play'&&P.alive)pauseGame();});
for(const [id,fn] of [['skBar',()=>useBar()],['skUlt',()=>fullBurst()],['skOd',()=>useOD()],['skBeam',()=>useAbil()]])$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();fn();});
tap('mapBtn',()=>openMap());
tap('mapBack',()=>{state='menu';showScreen('menu');});
tap('rankBtn',()=>openRank());
tap('overRankBtn',()=>openRank());
tap('srvBtn',()=>openServers());
tap('badge',()=>openLogin(true));
tap('loginBtn',()=>doLogin());
tap('signInBtn',()=>sbAuth('in'));
tap('signUpBtn',()=>sbAuth('up'));
tap('guestBtn',()=>{state='menu';showScreen('menu');});
tap('logoutBtn',()=>sbLogout());
tap('loginBack',()=>{state='menu';showScreen('menu');});
tap('rankBack',()=>{state=rankFrom;showScreen(rankFrom);});
tap('srvBack',()=>{state='menu';showScreen('menu');});
tap('joinBtn',()=>joinRoom());
tap('createBtn',()=>createRoom());
document.addEventListener('pointerdown',()=>initAudio(),{passive:true});
document.addEventListener('keydown',()=>initAudio());
tap('muteBtn',()=>{save.muted=!save.muted;persist();initAudio();applyMute();showScreen('menu');});
