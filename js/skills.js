"use strict";
/* ================== ULTIMATES (one per mech archetype) ================== */
const scE=()=>1+stage*0.3;
function bossFrac(f){return boss?(boss.nom||boss.maxHp)*f:0;}
function ringFx(x,y,size,col,life=0.7){parts.push({x,y,vx:0,vy:0,life,max:life,size,col,kind:'ring'});}
function burstExecute(){
 if(!P||!P.alive)return;
 const u=P.m.ult||'rain',col=P.m.colors.beam;
 flash=0.9;shake=22;sfx('burst');
 ({rain:uRain,nova:uNova,lance:uLance,storm:uStorm,meteor:uMeteor,blackhole:uBlackhole,blade:uBlade,swarm:uSwarm,orbital:uOrbital,freeze:uFreeze,phoenix:uPhoenix,judgment:uJudgment,omega:uOmega,
  celestial:c=>{uOrbital(c);setTimeoutGame(()=>{if(P&&P.alive){uLance(c);sfx('burst');}},0.7);setTimeoutGame(()=>{if(P&&P.alive)uRain(c);},1.5);},
  ragnarok:c=>{uStorm(c);setTimeoutGame(()=>{if(P&&P.alive){uJudgment(c);sfx('burst');}},0.8);setTimeoutGame(()=>{if(P&&P.alive){uNova(c);sfx('bigboom');}},1.7);},
  infinity:c=>{uFreeze(c);setTimeoutGame(()=>{if(P&&P.alive){uOmega(c);sfx('burst');}},1.0);},
  apocalypse:c=>{uMeteor(c);setTimeoutGame(()=>{if(P&&P.alive){uBlackhole(c);}},0.6);setTimeoutGame(()=>{if(P&&P.alive){uNova(c);uRain(c);sfx('bigboom');}},2.2);}
 }[u]||uRain)(col);
 addText(P.x,P.y-60,(ULT[u]||ULT.rain).n+'!!','#ffd75a',22);
}
function uRain(col){
 for(let i=0;i<12;i++)burstFx.push({x:rand(20,W-20),t:0.7+i*0.04,max:0.7+i*0.04,w:rand(18,34),col:i%2?col:'#ffffff'});
 for(const e of enemies.slice())hitE(e,45*scE());
 if(boss)hitB(bossFrac(0.1));
 for(let i=0;i<20;i++){const a=-Math.PI/2+(i-9.5)*0.16;pb.push({x:P.x,y:P.y-10,vx:Math.cos(a)*420,vy:Math.sin(a)*420,dmg:3,r:5,kind:'missile',homing:true,col,life:3,bf:0.003});}
 for(const [sz,c] of [[460,'#ffe27a'],[340,col],[220,'#ffffff']])ringFx(P.x,P.y,sz,c,0.8);
 parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.6,max:.6,size:160,col,kind:'flash'});
}
function uNova(col){
 [170,300,440].forEach((r,i)=>setTimeoutGame(()=>{if(!P)return;sfx('boom');shake=Math.max(shake,12);
  ringFx(P.x,P.y,r,i%2?'#ffffff':col,0.7);parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.5,max:.5,size:r*0.8,col,kind:'flash'});
  for(const e of enemies.slice())if((e.x-P.x)**2+(e.y-P.y)**2<(r+e.r)**2)hitE(e,34*scE());
  if(boss&&(boss.x-P.x)**2+(boss.y-P.y)**2<(r+boss.r)**2)hitB(bossFrac(0.05));
  for(let j=eb.length-1;j>=0;j--){const b=eb[j];if((b.x-P.x)**2+(b.y-P.y)**2<r*r)eb.splice(j,1);}},i*0.22));
}
function uLance(col){
 for(let w=0;w<3;w++)setTimeoutGame(()=>{if(!P)return;sfx('mega');shake=Math.max(shake,10);
  for(let i=-3;i<=3;i++){const a=i*0.11;pb.push({x:P.x,y:P.y-30,vx:Math.sin(a)*1500,vy:-Math.cos(a)*1500,dmg:18*scE(),r:16,kind:'laser',len:150,pierce:true,col,life:1.2,bf:0.011});}},w*0.3);
}
function strikeAt(x,y,col){
 bolts.push({pts:[[x+rand(-24,24),0],[x+rand(-14,14),y*0.5],[x,y]],t:.28,col});
 parts.push({x,y,vx:0,vy:0,life:.3,max:.3,size:60,col,kind:'flash'});ringFx(x,y,70,col,0.35);explode(x,y,0.7,col);
 for(const e of enemies.slice())if((e.x-x)**2+(e.y-y)**2<(52+e.r)**2)hitE(e,30*scE());
 if(boss&&(boss.x-x)**2+(boss.y-y)**2<(boss.r+30)**2)hitB(bossFrac(0.016));
}
function uStorm(col){
 const c2=col==='#ffffff'?'#bff4ff':col;
 for(let i=0;i<16;i++)setTimeoutGame(()=>{if(!P)return;sfx('zap');
  const live=enemies.filter(e=>e.hp>0&&e.y>10);let tx,ty;
  if(boss&&Math.random()<0.3){tx=boss.x+rand(-50,50);ty=boss.y+rand(-30,30);}
  else if(live.length){const t=live[Math.floor(Math.random()*live.length)];tx=t.x;ty=t.y;}
  else{tx=rand(30,W-30);ty=rand(80,H*0.6);}
  strikeAt(tx,ty,i%2?'#ffe14a':c2);},i*0.1);
}
function uMeteor(col){
 for(let i=0;i<16;i++)setTimeoutGame(()=>{if(!P)return;sfx('boom');
  pb.push({x:rand(40,W+240),y:-50,vx:-260,vy:820,dmg:16*scE(),r:14,kind:'plasma',splash:78,col:'#ff7a1a',life:2,bf:0.014});},i*0.12);
}
function uBlackhole(col){P.bh={x:W/2,y:H*0.36,t:3.3,col};sfx('charge');}
function uBlade(col){
 for(let i=0;i<8;i++)setTimeoutGame(()=>{if(!P)return;sfx('slash');const fl=i%2;
  pb.push({x:fl?W+30:-30,y:P.y-90-(i%3)*80,vx:(fl?-1:1)*900,vy:-240,dmg:20*scE(),r:58,kind:'crescent',pierce:true,col,life:1.6,bf:0.03});},i*0.14);
 for(const e of enemies.slice())if(e.y<P.y)hitE(e,10*scE());
}
function uSwarm(col){
 for(let i=0;i<36;i++)setTimeoutGame(()=>{if(!P||!P.alive)return;const a=-Math.PI/2+rand(-1.3,1.3);
  pb.push({x:P.x,y:P.y-10,vx:Math.cos(a)*380,vy:Math.sin(a)*380,dmg:5*scE(),r:4,kind:'missile',homing:true,col,life:3,bf:0.005});},i*0.035);
}
function uOrbital(col){
 const T=enemies.filter(e=>e.y>0&&e.type!=='missile').sort(()=>Math.random()-.5).slice(0,8).map(e=>({x:e.x}));
 if(boss)T.push({x:boss.x},{x:boss.x-55},{x:boss.x+55});
 if(!T.length)for(let i=0;i<6;i++)T.push({x:rand(40,W-40)});
 T.forEach((t,i)=>{const dl=0.15*i;
  setTimeoutGame(()=>{burstFx.push({x:t.x,t:0.65,max:0.65,w:20,col:'#ff3a5a',warn:true});},dl);
  setTimeoutGame(()=>{sfx('mega');burstFx.push({x:t.x,t:0.55,max:0.55,w:56,col});shake=Math.max(shake,10);
   for(const e of enemies.slice())if(Math.abs(e.x-t.x)<48+e.r)hitE(e,55*scE());
   if(boss&&Math.abs(boss.x-t.x)<boss.r*1.1)hitB(bossFrac(0.035));
   for(let j=eb.length-1;j>=0;j--)if(Math.abs(eb[j].x-t.x)<52)eb.splice(j,1);},dl+0.65);});
}
function uFreeze(col){
 for(const e of enemies)e.frz=3.2;if(boss)boss.frz=2.4;
 for(const b of eb)parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.5,max:.5,size:5,col:'#bff4ff',kind:'flash'});eb.length=0;
 ringFx(P.x,P.y,520,'#bff4ff',1);ringFx(P.x,P.y,320,'#ffffff',0.8);
 setTimeoutGame(()=>{sfx('bigboom');flash=0.5;shake=14;ringFx(W/2,H/2,600,'#ffffff',0.6);
  for(const e of enemies.slice())if(e.frz>0)hitE(e,46*scE());if(boss)hitB(bossFrac(0.09));eb.length=0;},3.0);
}
function uPhoenix(col){
 if(P.hp<P.maxHp){P.hp++;addText(P.x,P.y-80,'+1 HP','#5aff8a',16);}P.inv=Math.max(P.inv,3.2);
 for(let w=0;w<5;w++)setTimeoutGame(()=>{if(!P)return;sfx('burst');
  for(let i=-2;i<=2;i++){const a=i*0.2;pb.push({x:P.x+i*30,y:P.y-30,vx:Math.sin(a)*900,vy:-Math.cos(a)*900,dmg:12*scE(),r:30,kind:'fire',pierce:true,col:'#ff7a1a',life:1.3,bf:0.012});}},w*0.26);
}
function uJudgment(col){
 const n=16;
 for(let i=0;i<n;i++){const x=(i+0.5)*W/n;
  setTimeoutGame(()=>{burstFx.push({x,t:.5,max:.5,w:30,col:i%2?col:'#ffffff'});sfx('zap');
   for(const e of enemies.slice())if(Math.abs(e.x-x)<W/n/2+e.r)hitE(e,38*scE());
   if(boss&&Math.abs(boss.x-x)<boss.r*1.2)hitB(bossFrac(0.028));
   for(let j=eb.length-1;j>=0;j--)if(Math.abs(eb[j].x-x)<W/n)eb.splice(j,1);},i*0.09);}
}
function uOmega(col){uNova(col);setTimeoutGame(()=>{uStorm('#ffffff');},0.45);setTimeoutGame(()=>{uRain(col);flash=0.5;},1.3);}

/* ---- persistent ult state: black hole ---- */
function bhUpdate(dt){
 const h=P.bh;if(!h)return;h.t-=dt;shake=Math.max(shake,2);
 for(const e of enemies){if(ET[e.type].ground||e.type==='mini')continue;const dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy)+1;
  if(d<270){e.x+=dx/d*230*dt;e.y+=dy/d*230*dt;if(d<115)hitE(e,70*scE()*dt);}}
 for(let i=eb.length-1;i>=0;i--){const b=eb[i],dx=h.x-b.x,dy=h.y-b.y,d=Math.hypot(dx,dy)+1;
  if(d<320){b.x+=dx/d*340*dt;b.y+=dy/d*340*dt;if(d<34)eb.splice(i,1);}}
 if(boss&&Math.hypot(boss.x-h.x,boss.y-h.y)<170)hitB(bossFrac(0.05)*dt);
 if(h.t<=0){explode(h.x,h.y,3.5,'#b07aff');ringFx(h.x,h.y,400,'#ffffff',.7);flash=.6;sfx('bigboom');
  for(const e of enemies.slice())if((e.x-h.x)**2+(e.y-h.y)**2<(240+e.r)**2)hitE(e,90*scE());
  if(boss&&Math.hypot(boss.x-h.x,boss.y-h.y)<260)hitB(bossFrac(0.06));P.bh=null;}
}
function drawBH(){
 const h=P.bh;if(!h)return;const k=Math.min(1,h.t*2,(3.3-h.t)*3);
 ctx.save();ctx.translate(h.x,h.y);ctx.globalCompositeOperation='lighter';
 glowDot(ctx,0,0,130*k,h.col||'#b07aff');
 for(let i=0;i<4;i++){ctx.save();ctx.rotate(gameT*(2+i)+i*1.6);ctx.strokeStyle=i%2?'#ffffff':(h.col||'#b07aff');ctx.lineWidth=3;ctx.globalAlpha=.7*k;ctx.beginPath();ctx.ellipse(0,0,60+i*26,18+i*8,0,0,Math.PI*1.4);ctx.stroke();ctx.restore();}
 ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,34*k,0,TAU);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
 ctx.restore();
}

/* ================== SIGNATURE ABILITIES (key E) ================== */
function useAbil(){
 if(!P||!P.alive||state!=='play'||P.beamCd>0)return;
 const a=P.m.abil||'beam';
 if(a==='beam'){useBeam();return;}
 P.beamCd=P.beamMax;const col=P.m.colors.beam,inf=ABIL[a];
 addText(P.x,P.y-50,inf.n+'!',inf.c,17);
 if(a==='shock'){sfx('boom');shake=Math.max(shake,12);ringFx(P.x,P.y,280,'#ffffff',0.5);ringFx(P.x,P.y,200,inf.c,0.6);parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.4,max:.4,size:150,col:inf.c,kind:'flash'});
  const R=250;for(const e of enemies.slice()){const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)+1;if(d<R+e.r){hitE(e,28*scE());if(e.hp>0&&!ET[e.type].ground&&e.type!=='mini'){e.x+=dx/d*70;e.y+=dy/d*70;}}}
  if(boss&&Math.hypot(boss.x-P.x,boss.y-P.y)<R+boss.r)hitB(bossFrac(0.05));
  for(let j=eb.length-1;j>=0;j--){const b=eb[j];if((b.x-P.x)**2+(b.y-P.y)**2<R*R)eb.splice(j,1);}}
 else if(a==='drones'){sfx('power');P.dr={t:8,ft:0,n:5};}
 else if(a==='dash'){sfx('slash');P.dash={t:0.34,y0:P.y};P.inv=Math.max(P.inv,0.9);for(const e of enemies)e.dhit=0;if(boss)boss.dhit=0;}
 else if(a==='lock'){sfx('charge');
  const T=enemies.filter(e=>e.hp>0&&e.y>0&&e.type!=='missile').sort((a,b)=>b.maxHp-a.maxHp).slice(0,10);
  const list=[];for(let i=0;i<10;i++){if(T.length)list.push(T[i%T.length]);else if(boss)list.push(boss);}
  if(boss)for(let i=0;i<4;i++)list.push(boss);
  if(!list.length)for(let i=0;i<6;i++)list.push(null);
  list.forEach((t,i)=>setTimeoutGame(()=>{if(!P||!P.alive)return;sfx('zap');
   pb.push({x:P.x+rand(-24,24),y:P.y-20,vx:rand(-240,240),vy:-rand(140,360),dmg:8*scE(),r:5,kind:'missile',homing:true,tgt:t,col:'#ff8a4a',life:3.2,bf:0.011});},i*0.06));}
 else if(a==='snipe'){P.snipeT=0.75;sfx('charge');setTimeoutGame(()=>{if(!P||!P.alive)return;sfx('mega');shake=Math.max(shake,14);
   pb.push({x:P.x,y:P.y-30,vx:0,vy:-2800,dmg:110*scE(),r:26,kind:'laser',len:320,pierce:true,col,life:1,bf:0.13});
   for(let j=eb.length-1;j>=0;j--)if(Math.abs(eb[j].x-P.x)<34&&eb[j].y<P.y)eb.splice(j,1);
   parts.push({x:P.x,y:P.y-40,vx:0,vy:0,life:.4,max:.4,size:90,col,kind:'flash'});},0.75);}
}
function abilUpdate(dt){
 if(P.snipeT>0)P.snipeT-=dt;
 if(P.bh)bhUpdate(dt);
 if(P.dr){const d=P.dr;d.t-=dt;d.ft-=dt;
  if(d.ft<=0){d.ft=0.24;for(let i=0;i<d.n;i++){const a=gameT*2.4+i*TAU/d.n,dx=P.x+Math.cos(a)*64,dy=P.y-6+Math.sin(a)*34;
   pb.push({x:dx,y:dy,vx:Math.cos(a)*120,vy:-480,dmg:1.5*(P.m.dmgMul||1),r:4,kind:'beam',homing:true,col:'#7aff9a',life:2});}}
  if(d.t<=0)P.dr=null;}
 if(P.dash){const d=P.dash;d.t-=dt;P.inv=Math.max(P.inv,0.3);
  P.y+=(d.t>0.17?-1700:1700)*dt;if(d.t<=0){P.y=d.y0;P.dash=null;}
  parts.push({x:P.x+rand(-10,10),y:P.y+rand(0,30),vx:0,vy:60,life:.35,max:.35,size:16,col:P.m.colors.beam,kind:'flash'});
  for(const e of enemies){if(e.hp>0&&e.dhit===0&&Math.abs(e.x-P.x)<e.r+34&&Math.abs(e.y-P.y)<e.r+50){e.dhit=1;hitE(e,36*scE());ringFx(e.x,e.y,40,'#fff',.3);}}
  if(boss&&boss.dhit===0&&Math.abs(boss.x-P.x)<boss.r*1.3&&Math.abs(boss.y-P.y)<boss.r+30){boss.dhit=1;hitB(bossFrac(0.07));shake=Math.max(shake,10);}
  for(let j=eb.length-1;j>=0;j--){const b=eb[j];if(Math.abs(b.x-P.x)<40&&Math.abs(b.y-P.y)<60)eb.splice(j,1);}}
}
function drawAbilFx(){
 if(P.dr){ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<P.dr.n;i++){const a=gameT*2.4+i*TAU/P.dr.n,x=P.x+Math.cos(a)*64,y=P.y-6+Math.sin(a)*34;glowDot(ctx,x,y,12,'#7aff9a');ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,2.5,0,TAU);ctx.fill();}
  ctx.restore();}
 if(P.snipeT>0){const k=1-P.snipeT/0.75;ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(255,80,120,${0.35+k*0.5})`;ctx.lineWidth=1+k*3;ctx.setLineDash([10,8]);
  ctx.beginPath();ctx.moveTo(P.x,P.y-40);ctx.lineTo(P.x,0);ctx.stroke();ctx.setLineDash([]);glowDot(ctx,P.x,P.y-40,10+k*30,P.m.colors.beam);ctx.restore();}
 if(P.bh)drawBH();
}

function useOD(){
 if(!P||!P.alive||state!=='play'||P.odCd>0)return;
 P.od=6;P.odCd=P.odMax;sfx('od');addText(P.x,P.y-50,'OVERDRIVE!','#5ae0ff',20);
 parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.6,max:.6,size:120,col:'#5ae0ff',kind:'ring'});
}
function useBeam(){
 if(!P||!P.alive||state!=='play'||P.beamCd>0)return;
 P.beamCharge=0.5;P.beamCd=P.beamMax;sfx('charge');
}
function skillsUpdate(dt){
 if(P.muzzle>0)P.muzzle-=dt;
 if(P.barCd>0)P.barCd-=dt;if(P.bar>0)P.bar-=dt;
 swUpdate(dt);abilUpdate(dt);
 if(P.m.sub&&P.alive){P.subT-=dt;if(P.subT<=0){
  if(P.m.sub==='rocket'){P.subT=1.25;pb.push({x:P.x+18,y:P.y-46,vx:0,vy:-560,dmg:6*P.m.dmgMul,r:7,kind:'missile',col:'#ffb040',life:3});parts.push({x:P.x+18,y:P.y-30,vx:0,vy:60,life:.3,max:.3,size:5,col:'#bbb',kind:'smoke'});}
  else{P.subT=0.9;for(const sx of[-16,16])shoot(P.x+sx,P.y-50,0,1150,2.4,{r:7});parts.push({x:P.x,y:P.y-50,vx:0,vy:0,life:.15,max:.15,size:40,col:P.m.colors.beam,kind:'flash'});}}}
 if(P.odCd>0)P.odCd-=dt;
 if(P.od>0){P.od-=dt;P.trailT=(P.trailT||0)-dt;if(P.trailT<=0){P.trailT=0.05;P.trail.unshift({x:P.x,y:P.y,t:P.tilt});if(P.trail.length>4)P.trail.length=4;}}
 else if(P.trail.length)P.trail.length=0;
 if(P.beamCd>0)P.beamCd-=dt;
 if(P.beamCharge>0){P.beamCharge-=dt;
  for(let i=0;i<3;i++){const a=Math.random()*TAU,d=rand(40,80);parts.push({x:P.x+Math.cos(a)*d,y:P.y-40+Math.sin(a)*d,vx:-Math.cos(a)*d*4,vy:-Math.sin(a)*d*4,life:.25,max:.25,size:3,col:P.m.colors.beam,kind:'spark'});}
  if(P.beamCharge<=0){P.beam=2.6;sfx('mega');shake=Math.max(shake,10);}}
 if(P.beam>0){P.beam-=dt;const w=64,d=(30+P.power*6)*(1+0.25*(stage-1))*dt,bx=P.x;
  for(const e of enemies.slice())if(e.y<P.y&&Math.abs(e.x-bx)<w/2+e.r)hitE(e,d);
  if(boss&&boss.y<P.y&&Math.abs(boss.x-bx)<w/2+boss.r*1.2)hitB(d*0.5);
  for(let i=eb.length-1;i>=0;i--){const b=eb[i];if(b.y<P.y&&Math.abs(b.x-bx)<w/2+6)eb.splice(i,1);}
  shake=Math.max(shake,3);
  if(Math.random()<.6)parts.push({x:bx+rand(-w/2,w/2),y:rand(0,P.y-40),vx:rand(-140,140),vy:rand(-80,80),life:.3,max:.3,size:3,col:'#fff',kind:'spark'});}
}
