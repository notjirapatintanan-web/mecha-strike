"use strict";
/* ================== LOOP ================== */
let last=performance.now();
function loop(now){
 const rdt=Math.min(0.05,(now-last)/1000);last=now;
 let dt=rdt;
 if(cutin&&state==='play'){cutin.t+=rdt;dt=rdt*0.08;if(cutin.t>=cutin.dur){cutin=null;burstExecute();}}
 if(state==='play'){if(hitStop>0){hitStop-=rdt;dt=0;}else update(dt);}
 if(state==='pause'||state==='over')dt=state==='over'?dt*0.3:0;
 render(dt);
 drawPartsPreview();drawWBPreview();bgmUpdate();
 if(state==='base'&&now-baseTick>1000){baseTick=now;updMineBtn();}
 requestAnimationFrame(loop);
}
addEventListener('resize',resize);
resize();
if(prof().callsign)showScreen('menu');else openLogin(false);
requestAnimationFrame(loop);
netInit();
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});
