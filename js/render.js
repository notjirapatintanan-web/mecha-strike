"use strict";
/* ================== RENDER ================== */
function drawBullet(b){
 ctx.save();ctx.translate(b.x,b.y);
 if(b.kind==='laser'){const l=b.len||40;ctx.rotate(Math.atan2(b.vx,-b.vy));ctx.globalCompositeOperation='lighter';
  ctx.fillStyle=b.col;ctx.globalAlpha=.55;ctx.fillRect(-b.r,-l/2,b.r*2,l);ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.fillRect(-b.r*0.35,-l/2,b.r*0.7,l);}
 else if(b.kind==='plasma'){ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,b.r*2.6,b.col);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,b.r*0.55,0,TAU);ctx.fill();
  ctx.strokeStyle=b.col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,b.r*(1+Math.sin(gameT*30)*0.12),0,TAU);ctx.stroke();}
 else if(b.kind==='bomb'){ctx.fillStyle='#2a2f3c';ctx.strokeStyle=b.col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,b.r,0,TAU);ctx.fill();ctx.stroke();ctx.globalCompositeOperation='lighter';glowDot(ctx,0,-b.r,6+Math.random()*3,'#ffd060');glowDot(ctx,0,0,b.r*2,b.col);}
 else if(b.kind==='grav'){ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,b.r*2.8,b.col);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#07040f';ctx.beginPath();ctx.arc(0,0,b.r*0.8,0,TAU);ctx.fill();
  ctx.globalCompositeOperation='lighter';ctx.strokeStyle=b.col;ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,b.r*(0.9+i*0.35),gameT*6+i*2,gameT*6+i*2+2.2);ctx.stroke();}}
 else if(b.kind==='crescent'){ctx.rotate(Math.atan2(b.vy,b.vx));ctx.globalCompositeOperation='lighter';const r=b.r;
  const crs=()=>{ctx.beginPath();ctx.arc(-r*0.35,0,r,-1.05,1.05);ctx.arc(-r*0.9,0,r*0.95,0.95,-0.95,true);ctx.closePath();};
  glowDot(ctx,r*0.2,0,r*1.1,b.col);ctx.globalAlpha=.9;crs();ctx.fillStyle=b.col;ctx.fill();ctx.globalAlpha=1;crs();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}
 else if(b.kind==='missile'){ctx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);ctx.fillStyle='#ddd';ctx.fillRect(-2,-6,4,11);ctx.fillStyle=b.col;ctx.fillRect(-2,-8,4,3);
  ctx.globalCompositeOperation='lighter';flame(ctx,0,5,2.5,9,'#ffa040');}
 else if(b.kind==='fire'){ctx.globalCompositeOperation='lighter';const a=clamp(b.life/0.42,0,1);ctx.globalAlpha=a;glowDot(ctx,0,0,b.r*1.6,b.col);ctx.globalAlpha=a*0.8;glowDot(ctx,0,0,b.r*0.7,'#fff3c0');}
 else if(b.kind==='shuriken'){ctx.rotate(gameT*20);ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,b.r+6,b.col);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#e0e5ee';ctx.strokeStyle='#222';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<8;i++){const r=i%2?3:b.r+2,a=i*Math.PI/4;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.stroke();}
 else if(b.kind==='star'){ctx.globalCompositeOperation='lighter';ctx.rotate(gameT*10);ctx.fillStyle=b.col;ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?2.5:7,a=i*Math.PI/5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.fill();glowDot(ctx,0,0,10,b.col);}
 else if(b.kind==='feather'){ctx.globalCompositeOperation='lighter';ctx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);ctx.fillStyle=b.col;ctx.beginPath();ctx.ellipse(0,0,3,9,0,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-0.6,-8,1.2,16);glowDot(ctx,0,0,8,b.col);}
 else if(b.kind==='shard'){ctx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);ctx.globalCompositeOperation='lighter';ctx.fillStyle=b.col;ctx.globalAlpha=.8;ctx.beginPath();ctx.moveTo(0,-b.r*2.4);ctx.lineTo(b.r,0);ctx.lineTo(0,b.r*1.6);ctx.lineTo(-b.r,0);ctx.closePath();ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-b.r*1.6);ctx.lineTo(b.r*0.4,0);ctx.lineTo(0,b.r);ctx.lineTo(-b.r*0.4,0);ctx.fill();}
 else if(b.kind==='void'){ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,b.r*2.4,b.col);ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,b.r,0,TAU);ctx.fill();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=b.col;ctx.lineWidth=2.5;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,b.r+3+i*4,b.rot+i*2,b.rot+i*2+Math.PI*1.2);ctx.stroke();}}
 else{ctx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);ctx.globalCompositeOperation='lighter';ctx.fillStyle=b.col;ctx.globalAlpha=.6;
  ctx.beginPath();ctx.ellipse(0,0,b.r*0.9,b.r*3.2,0,0,TAU);ctx.fill();ctx.globalAlpha=.22;ctx.beginPath();ctx.ellipse(0,b.r*4,b.r*0.7,b.r*5,0,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,0,b.r*0.4,b.r*2.2,0,0,TAU);ctx.fill();}
 ctx.restore();
}
function drawEBullet(b){
 ctx.save();ctx.translate(b.x,b.y);ctx.globalCompositeOperation='lighter';
 if(b.kind==='fire'){const r=b.r*(1.3+Math.sin(gameT*20+b.x)*0.2);glowDot(ctx,0,0,r*1.8,b.col);ctx.fillStyle='#fff3c0';ctx.beginPath();ctx.arc(0,0,r*0.5,0,TAU);ctx.fill();}
 else if(b.kind==='shard'){ctx.rotate(Math.atan2(b.vy,b.vx));ctx.fillStyle=b.col;ctx.beginPath();ctx.moveTo(b.r*2.6,0);ctx.lineTo(0,b.r);ctx.lineTo(-b.r*1.6,0);ctx.lineTo(0,-b.r);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(b.r*1.6,0);ctx.lineTo(0,b.r*0.4);ctx.lineTo(-b.r,0);ctx.lineTo(0,-b.r*0.4);ctx.fill();}
 else if(b.kind==='needle'){ctx.rotate(Math.atan2(b.vy,b.vx));ctx.fillStyle=b.col;ctx.beginPath();ctx.ellipse(0,0,b.r*2.6,b.r,0,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(0,0,b.r*1.6,b.r*0.45,0,0,TAU);ctx.fill();}
 else{ctx.fillStyle=b.col;ctx.globalAlpha=.5;ctx.beginPath();ctx.arc(0,0,b.r*1.6,0,TAU);ctx.fill();ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,b.r*0.7,0,TAU);ctx.fill();}
 ctx.restore();
}
function drawItem(it){
 ctx.save();ctx.translate(it.x,it.y);
 if(it.type==='coin'){const s=Math.max(0.14,Math.abs(Math.cos(it.t*6))),r=it.val>1?12:8.5;
  ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,r*2.4,'#ffb81c');ctx.globalCompositeOperation='source-over';
  ctx.save();ctx.scale(s,1);const g=ctx.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);g.addColorStop(0,'#fff3a8');g.addColorStop(.5,'#ffc928');g.addColorStop(1,'#b86e00');
  ctx.fillStyle=g;ctx.strokeStyle='#6a3e00';ctx.lineWidth=1.6/Math.max(.45,s);ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.stroke();
  ctx.strokeStyle='rgba(255,245,190,.9)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,r*.66,0,TAU);ctx.stroke();ctx.restore();
  if(s>.55){ctx.fillStyle='#fff8d6';ctx.font='900 '+Math.round(r*.9)+'px '+FD;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',0,1);}}
 else if(SW[it.type]){const inf=SW[it.type],p=1+Math.sin(it.t*8)*0.08;ctx.scale(p,p);ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,28,inf.c);ctx.globalCompositeOperation='source-over';
  ctx.save();ctx.rotate(it.t*2);ctx.strokeStyle=inf.c;ctx.lineWidth=1.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(0,0,19,0,TAU);ctx.stroke();ctx.restore();
  ctx.fillStyle='rgba(10,10,20,.85)';ctx.strokeStyle=inf.c;ctx.lineWidth=2.5;ctx.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+Math.PI/6;ctx.lineTo(Math.cos(a)*13.5,Math.sin(a)*13.5);}ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='900 13px '+FD;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(it.type,0,1);
  ctx.font='700 8px '+FD;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(inf.n,0,26);ctx.fillStyle=inf.c;ctx.fillText(inf.n,0,26);}
 else{const c={P:'#ff9a2a',H:'#3aff7a',S:'#3ad8ff'}[it.type];const p=1+Math.sin(it.t*8)*0.08;ctx.scale(p,p);
  ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,22,c);ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='rgba(10,10,20,.8)';ctx.strokeStyle=c;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,12,0,TAU);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='900 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(it.type,0,1);}
 ctx.restore();
}
function drawWarp(){
 const k=Math.sin(clamp(1-warp/3.2,0,1)*Math.PI);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineWidth=2;
 for(let i=0;i<54;i++){const x=(i*73.13)%W,y=((i*191+gameT*2600)%(H+400))-400;ctx.strokeStyle=i%3?`rgba(160,220,255,${0.45*k})`:`rgba(255,255,255,${0.6*k})`;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+60+k*300);ctx.stroke();}
 ctx.restore();
}
function render(dt){
 const spd=state==='play'?260:120;
 ctx.setTransform(S*DPR,0,0,S*DPR,0,0);
 if(shake>0&&CFG.shake){ctx.translate(rand(-shake,shake),rand(-shake,shake));}
 drawBG(dt,spd);
 if(state!=='play'&&state!=='pause'&&state!=='over'){
  const m=buildMech(save.sel),t=performance.now()/1000,th=curTheme();
  {const g=ctx.createRadialGradient(W/2,H*0.5,60,W/2,H*0.5,H*0.75);g.addColorStop(0,'rgba(2,4,14,.35)');g.addColorStop(1,'rgba(2,4,14,.75)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
  if(!th.space){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(W/2+50,H*0.5+130,80,24,0,0,TAU);ctx.fill();}
  if(state==='menu'||state==='hangar'){ctx.save();ctx.translate(W/2,H*0.5+112);ctx.scale(1,.26);ctx.strokeStyle='rgba(120,200,255,.55)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,100,0,TAU);ctx.stroke();ctx.setLineDash([12,14]);ctx.lineDashOffset=-t*46;ctx.strokeStyle='rgba(255,215,90,.55)';ctx.beginPath();ctx.arc(0,0,124,0,TAU);ctx.stroke();ctx.restore();}
  if(NOMECH.has(state)){ctx.setTransform(1,0,0,1,0,0);return;}
  ctx.save();ctx.translate(W/2,H*0.5+Math.sin(t*1.5)*8);{const ms=3.4*Math.min(1,(m.pv||1.1)/1.05);ctx.scale(ms,ms);}drawMech(ctx,m,t,1);ctx.restore();
  ctx.setTransform(1,0,0,1,0,0);return;
 }
 if(!P)return;
 const th=curTheme(),shadows=!th.space||th.id==='orbit';
 if(warp>0)drawWarp();
 for(const e of enemies)if(ET[e.type].ground)drawGround(e);
 for(const it of items)drawItem(it);
 if(shadows){ctx.fillStyle='rgba(0,0,0,.26)';
  for(const e of enemies)if(!ET[e.type].ground){ctx.beginPath();ctx.ellipse(e.x+22,e.y+36,e.r*0.8,e.r*0.45,0,0,TAU);ctx.fill();}
  if(boss){ctx.beginPath();ctx.ellipse(boss.x+40,boss.y+74,72,24,0,0,TAU);ctx.fill();}
  if(P.alive){ctx.beginPath();ctx.ellipse(P.x+26,P.y+46,18,8,0,0,TAU);ctx.fill();}}
 for(const e of enemies)if(!ET[e.type].ground)drawAir(e);
 for(const e of enemies)if(e.frz>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;glowDot(ctx,e.x,e.y,e.r*1.5,'#9fe8ff');ctx.restore();}
 if(boss){ctx.save();ctx.translate(boss.x,boss.y);if(boss.wb)ctx.scale(1.3,1.3);drawBoss(ctx,boss,boss.t);if(boss.frz>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4;glowDot(ctx,0,0,110,'#9fe8ff');}if(boss.flash>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35;glowDot(ctx,0,0,80,'#fff');}ctx.restore();drawBossLaser(boss);drawRail(boss);}
 drawStrikes();
 if(burstFx.length){ctx.save();ctx.globalCompositeOperation='lighter';
  for(const b of burstFx){if(b.warn){ctx.fillStyle='rgba(255,60,90,'+(0.25+0.3*Math.sin(gameT*40))+')';ctx.fillRect(b.x-2,0,4,H);continue;}const a=b.t/b.max,w=b.w*(0.5+a);const g=ctx.createLinearGradient(b.x-w,0,b.x+w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,b.col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(b.x-w,0,w*2,H);ctx.fillStyle='#fff';ctx.fillRect(b.x-w*0.12,0,w*0.24,H);}
  ctx.restore();}
 for(const b of pb)drawBullet(b);
 if(P.alive&&P.mega>0){const w=16+P.power*3;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,P.mega*4);
  for(const xo of[-11,11]){const bx=P.x+xo,bot=P.y-34,g=ctx.createLinearGradient(bx-w,0,bx+w,0);
   g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,P.m.colors.beam);g.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=g;ctx.fillRect(bx-w,0,w*2,bot);ctx.fillStyle='#fff';ctx.fillRect(bx-w*0.18,0,w*0.36,bot);glowDot(ctx,bx,bot,w*1.4,P.m.colors.beam);}
  ctx.restore();}
 if(P.alive&&P.beamCharge>0){const k=1-P.beamCharge/0.5;ctx.save();ctx.globalCompositeOperation='lighter';glowDot(ctx,P.x,P.y-40,16+k*34,P.m.colors.beam);ctx.restore();}
 if(P.alive&&P.beam>0){const w=60+Math.sin(gameT*40)*6,bx=P.x,bot=P.y-40,c=P.m.colors.beam;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,P.beam*3);
  const g=ctx.createLinearGradient(bx-w,0,bx+w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.3,c);g.addColorStop(.5,'#fff');g.addColorStop(.7,c);g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(bx-w,0,w*2,bot);
  ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=2;for(let y=bot;y>-40;y-=44){const yy=y-((gameT*900)%44);ctx.beginPath();ctx.ellipse(bx,yy,w*0.55,6,0,0,TAU);ctx.stroke();}
  glowDot(ctx,bx,bot,w*1.2,c);glowDot(ctx,bx,bot,w*0.6,'#fff');ctx.restore();}
 if(P.alive){
  const isB=P.m.weapon==='bits';
  for(const f of funnels){ctx.save();ctx.translate(f.x,f.y);ctx.lineWidth=1;ctx.strokeStyle='#123';
   if(isB){ctx.rotate(Math.atan2(f.y-P.y,f.x-P.x)+Math.PI/2);poly(ctx,[[-4,-9],[4,-9],[3,9],[-3,9]],P.m.colors.main);poly(ctx,[[-1.5,-6],[1.5,-6],[1,6],[-1,6]],P.m.colors.trim,false);ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,8,'#7ad7ff');}
   else{ctx.rotate(gameT*3);poly(ctx,[[0,-8],[5,6],[-5,6]],P.m.colors.main);ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,6,'#5affff');}
   ctx.restore();}
  if(P.od>0){ctx.save();ctx.globalAlpha=0.22;for(const g2 of P.trail){ctx.save();ctx.translate(g2.x,g2.y+6);ctx.rotate(g2.t);ctx.scale(0.95,0.95);drawMech(ctx,P.m,gameT,1);ctx.restore();}ctx.restore();
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.35;glowDot(ctx,P.x,P.y-6,48+Math.sin(gameT*12)*6,'#5ae0ff');ctx.restore();}
  const thr=1+(warp>0?2.5:0)+(P.od>0?1:0);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.22;glowDot(ctx,P.x,P.y-4,44,P.m.colors.flame);ctx.restore();
  if(P.m.aura==='trans'&&P.od<=0){ctx.save();ctx.globalAlpha=.16;for(let i=1;i<=2;i++){ctx.save();ctx.translate(P.x,P.y+i*8);ctx.scale(1.05,1.05);drawMech(ctx,P.m,gameT,1);ctx.restore();}ctx.restore();}
  if(!(P.inv>0&&Math.floor(P.inv*15)%2===0&&P.inv<1.6)||P.inv<=0){
   ctx.save();ctx.translate(P.x,P.y);ctx.rotate(P.tilt);ctx.scale(1.05,1.05);drawMech(ctx,P.m,gameT,thr);ctx.restore();}
  if(P.muzzle>0){ctx.save();ctx.globalCompositeOperation='lighter';glowDot(ctx,P.x+17,P.y-35,8+Math.random()*5,P.m.colors.beam);ctx.restore();}
  if(P.shield>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(90,224,255,${0.5+Math.sin(gameT*10)*0.25})`;ctx.lineWidth=3;
   ctx.beginPath();ctx.arc(P.x,P.y-4,38,0,TAU);ctx.stroke();ctx.fillStyle='rgba(90,224,255,.08)';ctx.fill();ctx.restore();}
  ctx.save();ctx.globalCompositeOperation='lighter';glowDot(ctx,P.x,P.y-8,5,'#ff5ad0');ctx.restore();
 }
 if(P.alive&&P.sw)drawSW();
 drawAbilFx();
 drawBolts();
 if(P.alive&&P.bar>0)drawBarrier();
 for(const b of eb)drawEBullet(b);
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const p of parts){const a=p.life/p.max;ctx.globalAlpha=a;
  if(p.kind==='spark'){ctx.fillStyle=p.col;ctx.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.size);}
  else if(p.kind==='debris'){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.col;ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);ctx.restore();}
  else if(p.kind==='smoke'){ctx.fillStyle=p.col;ctx.globalAlpha=a*0.35;ctx.beginPath();ctx.arc(p.x,p.y,p.size*(2-a),0,TAU);ctx.fill();}
  else if(p.kind==='ring'){ctx.strokeStyle=p.col;ctx.lineWidth=3*a+1;ctx.beginPath();ctx.arc(p.x,p.y,p.size*(1-a)+4,0,TAU);ctx.stroke();}
  else if(p.kind==='flash'){glowDot(ctx,p.x,p.y,p.size*(0.6+a*0.6),p.col);}
  else if(p.kind==='slash'){const r=p.size*(0.85+0.15*(1-a));ctx.strokeStyle=p.col;ctx.lineWidth=10*a+2;ctx.beginPath();
   if(p.flip)ctx.arc(p.x,p.y,r,-Math.PI*0.95,-Math.PI*0.05);else ctx.arc(p.x,p.y,r,-Math.PI*0.05,-Math.PI*0.95,true);
   ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();}}
 ctx.restore();ctx.globalAlpha=1;
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const t of texts){ctx.globalAlpha=Math.min(1,t.life*2);ctx.font=`900 ${t.pop?Math.round(t.size*(1+Math.max(0,t.life-0.45)*2)):t.size}px ${FD}`;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(t.txt,t.x,t.y);ctx.fillStyle=t.col;ctx.fillText(t.txt,t.x,t.y);}
 ctx.globalAlpha=1;
 ctx.setTransform(S*DPR,0,0,S*DPR,0,0);
 if(flash>0){ctx.fillStyle=`rgba(255,255,255,${Math.min(0.7,flash)})`;ctx.fillRect(0,0,W,H);}
 if(P.alive&&P.hp===1){ctx.strokeStyle=`rgba(255,30,50,${0.35+Math.sin(gameT*8)*0.2})`;ctx.lineWidth=12;ctx.strokeRect(0,0,W,H);}
 drawHUD();
 if(cutin)drawCutin();
 ctx.setTransform(1,0,0,1,0,0);
}
function drawCutin(){
 const p=clamp(cutin.t/cutin.dur,0,1),e=1-Math.pow(1-Math.min(1,p*2.2),3),out=p>0.85?(p-0.85)/0.15:0,m=P.m;
 ctx.save();ctx.fillStyle=`rgba(0,0,12,${0.6*(1-out)})`;ctx.fillRect(0,0,W,H);
 ctx.globalAlpha=1-out;ctx.translate(0,H*0.42);
 const band=()=>{ctx.beginPath();ctx.moveTo(-20,-62);ctx.lineTo(W+20,-96);ctx.lineTo(W+20,62);ctx.lineTo(-20,96);ctx.closePath();};
 const g=ctx.createLinearGradient(0,-90,0,90);g.addColorStop(0,m.colors.body);g.addColorStop(.5,'#070b1c');g.addColorStop(1,m.colors.body);
 band();ctx.fillStyle=g;ctx.fill();
 ctx.save();band();ctx.clip();
 ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;for(let i=0;i<26;i++){const y=-80+((i*37)%160),x=((i*97+cutin.t*2600)%(W+240))-120;ctx.beginPath();ctx.moveTo(W-x,y);ctx.lineTo(W-x+70,y);ctx.stroke();}
 ctx.save();ctx.translate(W*0.3+(1-e)*W,12);ctx.scale(3.3,3.3);drawMech(ctx,m,gameT+cutin.t*3,2.5);ctx.restore();
 ctx.restore();
 ctx.strokeStyle='#ffd75a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-20,-62);ctx.lineTo(W+20,-96);ctx.moveTo(-20,96);ctx.lineTo(W+20,62);ctx.stroke();
 ctx.textAlign='right';ctx.textBaseline='middle';const unm=(ULT[m.ult]||ULT.rain).n;ctx.font='900 italic '+Math.min(38,Math.floor((W-60)/(unm.length*0.82)))+'px '+FD;ctx.shadowColor=m.colors.beam;ctx.shadowBlur=18;
 const tg=ctx.createLinearGradient(0,-20,0,10);tg.addColorStop(0,'#fff');tg.addColorStop(1,'#ffd75a');ctx.fillStyle=tg;ctx.fillText(unm,W-14-(1-e)*W*0.8,-8);
 ctx.shadowBlur=0;ctx.font='600 13px '+FT;ctx.fillStyle='#e6efff';ctx.fillText(m.name+'  ·  '+m.wpn,W-16-(1-e)*W*0.8,24);
 ctx.restore();
}
const FD='"Orbitron","Kanit",sans-serif',FT='"Kanit","Segoe UI",sans-serif';
function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);}
function glass(x,y,w,h,r=10,a=.55){rr(x,y,w,h,r);ctx.fillStyle=`rgba(8,12,28,${a})`;ctx.fill();ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=1;ctx.stroke();}
const cut=(t,n)=>t.length>n?t.slice(0,n-1)+'…':t;
function drawHUD(){
 const th=curTheme();
 ctx.save();ctx.textBaseline='alphabetic';
 const tg=ctx.createLinearGradient(0,0,0,92);tg.addColorStop(0,'rgba(0,0,0,.45)');tg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=tg;ctx.fillRect(0,0,W,92);
 // pilot card
 glass(8,8,172,50,12);
 ctx.textAlign='left';ctx.font='600 11px '+FT;ctx.fillStyle='#cfe0ff';ctx.fillText(cut(prof().callsign||'PILOT',12)+'  ·  '+P.m.name.split(' ')[0],16,24);
 const hx=16,hy=30,hw=156,hh=9,hp=clamp(P.hp/P.maxHp,0,1);
 rr(hx,hy,hw,hh,4.5);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fill();
 const cl=P.hp<=1?['#ff2a4a','#ff8a5a']:hp<0.5?['#ffb02a','#ffe15a']:['#2affb0','#3ad8ff'];
 if(hp>0){const gr=ctx.createLinearGradient(hx,0,hx+hw,0);gr.addColorStop(0,cl[0]);gr.addColorStop(1,cl[1]);rr(hx,hy,Math.max(hh,hw*hp),hh,4.5);ctx.fillStyle=gr;ctx.fill();}
 ctx.fillStyle='rgba(8,12,28,.9)';for(let i=1;i<P.maxHp;i++)ctx.fillRect(hx+hw*i/P.maxHp-1,hy,2,hh);
 ctx.font='700 8px '+FD;ctx.fillStyle='#ffb02a';ctx.fillText('PWR',16,52);
 for(let i=0;i<5;i++){ctx.fillStyle=i<P.power?'#ffb02a':'rgba(255,255,255,.15)';const x=40+i*11;ctx.beginPath();ctx.moveTo(x,45);ctx.lineTo(x+7,45);ctx.lineTo(x+10,49);ctx.lineTo(x+7,53);ctx.lineTo(x,53);ctx.lineTo(x+3,49);ctx.closePath();ctx.fill();}
 if(P.shield>0){ctx.fillStyle='#5ae0ff';ctx.fillText('SHIELD '+Math.ceil(P.shield),104,52);}
 else if(P.od>0){ctx.fillStyle='#5ae0ff';ctx.fillText('OVERDRIVE',104,52);}
 // sector
 ctx.textAlign='center';ctx.font='700 9px '+FD;ctx.fillStyle='#8fd8ff';ctx.fillText('STAGE '+stage,W/2+14,19);
 ctx.font='600 11px '+FT;ctx.fillStyle='#fff';ctx.fillText(th.icon+' '+th.name,W/2+14,33);
 if(!boss){const px=W/2-36;rr(px,39,100,4,2);ctx.fillStyle='rgba(255,255,255,.15)';ctx.fill();const f=Math.min(1,stageTime/STAGE_LEN);if(f>0){rr(px,39,Math.max(4,100*f),4,2);ctx.fillStyle='#ffd75a';ctx.fill();}}
 // score
 ctx.textAlign='right';ctx.font='900 18px '+FD;ctx.fillStyle='#fff';ctx.fillText(score.toLocaleString(),W-62,28);
 ctx.font='600 11px '+FT;ctx.fillStyle='#ffd75a';const ct=String(runCoins);ctx.fillText(ct,W-62,45);drawCoinIcon(ctx,W-62-ctx.measureText(ct).width-9,41,6.5);
 ctx.fillStyle='#8c97b4';ctx.fillText('BEST '+Math.max(save.best,score).toLocaleString()+'  ',W-62-ctx.measureText(ct).width-20,45);
 if(P.sw){const s=P.sw,inf=SW[s.type],y=H-42;glass(10,y,156,30,10,.62);ctx.textAlign='left';ctx.font='900 12px '+FD;ctx.fillStyle=inf.c;ctx.fillText('◆ '+inf.n,20,y+14);
  const nw=ctx.measureText('◆ '+inf.n).width;ctx.font='600 10px '+FT;ctx.fillStyle='#cfe0ff';ctx.fillText(inf.th,26+nw,y+14);
  rr(20,y+20,136,4,2);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();rr(20,y+20,Math.max(4,136*s.t/s.max),4,2);ctx.fillStyle=inf.c;ctx.fill();}
 // boss bar
 if(boss&&boss.wb)drawWBHud();
 else if(boss){glass(16,64,W-32,26,10,.6);ctx.font='700 9px '+FD;ctx.textAlign='left';ctx.fillStyle=boss.rage?'#ff6a7a':'#ffd0a0';ctx.fillText('☠ '+(boss.name||'BOSS'),26,76);
  ctx.textAlign='right';ctx.fillText(Math.ceil(Math.max(0,boss.hp/boss.maxHp)*100)+'%',W-26,76);
  const bw=W-52,f=Math.max(0,boss.hp/boss.maxHp);rr(26,80,bw,5,2.5);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();
  if(f>0){const g=ctx.createLinearGradient(26,0,26+bw,0);g.addColorStop(0,'#ff2a4a');g.addColorStop(1,boss.rage?'#ff2a4a':'#ffb02a');rr(26,80,Math.max(5,bw*f),5,2.5);ctx.fillStyle=g;ctx.fill();}}
 // combo
 if(combo>=5){ctx.textAlign='left';const sc=1+Math.min(0.25,comboT*0.15);ctx.save();ctx.translate(14,boss?118:86);ctx.scale(sc,sc);ctx.font='900 italic 22px '+FD;
  const cg=ctx.createLinearGradient(0,-20,0,0);cg.addColorStop(0,'#fff');cg.addColorStop(1,'#ff6ad5');ctx.fillStyle=cg;ctx.fillText(String(combo),0,0);
  const cw=ctx.measureText(String(combo)).width;ctx.font='700 9px '+FD;ctx.fillStyle='#ff9ae5';ctx.fillText('COMBO x'+Math.min(3,1+combo*0.05).toFixed(2),cw+6,0);ctx.restore();}
 // banner
 if(banner){const T=banner.dur||2.5,t=T-banner.t,e=1-Math.pow(1-Math.min(1,t*3),3),eo=Math.min(1,banner.t*3);
  ctx.save();ctx.globalAlpha=Math.max(0,eo);ctx.translate(W/2-(1-e)*W*0.6,H*0.36);ctx.transform(1,0,-0.18,1,0,0);
  const bg=ctx.createLinearGradient(-W*0.5,0,W*0.5,0);bg.addColorStop(0,'rgba(10,20,50,0)');bg.addColorStop(.2,'rgba(10,20,50,.78)');bg.addColorStop(.8,'rgba(10,20,50,.78)');bg.addColorStop(1,'rgba(10,20,50,0)');
  ctx.fillStyle=bg;ctx.fillRect(-W*0.5,-44,W,88);ctx.fillStyle='#ffd75a';ctx.fillRect(-W*0.34,-44,W*0.68,2);ctx.fillRect(-W*0.34,42,W*0.68,2);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 italic 34px '+FD;const g=ctx.createLinearGradient(0,-24,0,10);g.addColorStop(0,'#fff');g.addColorStop(1,'#ffd75a');ctx.fillStyle=g;ctx.fillText(banner.text,0,-8);
  ctx.font='600 14px '+FT;ctx.fillStyle='#cfe6ff';ctx.fillText(banner.sub,0,24);ctx.restore();}
 // warning
 if(bossWarn>0){const a=0.55+Math.sin(gameT*14)*0.45;ctx.save();ctx.globalAlpha=a;ctx.translate(0,H*0.35);
  ctx.fillStyle='rgba(255,20,40,.22)';ctx.fillRect(0,-38,W,76);ctx.fillStyle='#ff2a4a';ctx.fillRect(0,-38,W,3);ctx.fillRect(0,35,W,3);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 italic 40px '+FD;ctx.fillStyle='#ff3a4a';ctx.fillText('WARNING',W/2,-6);
  ctx.font='600 12px '+FT;ctx.fillStyle='#fff';ctx.fillText('ตรวจพบ '+th.boss+' กำลังเข้าใกล้!',W/2,22);ctx.restore();}
 ctx.restore();
 updSkills();
}
function setSk(id,p,ready,active,ult){const e=$(id);const v=Math.round(clamp(p,0,1)*100);if(e._p!==v){e._p=v;e.style.setProperty('--p',v);}
 const cls='sk'+(ult?' ult':'')+(active?' active':ready?' ready':' cool');if(e._c!==cls){e._c=cls;e.className=cls;}}
function updSkills(){if(!P)return;
 setSk('skUlt',P.sp/100,P.sp>=100,!!cutin,true);
 setSk('skBar',P.bar>0?P.bar/3.5:1-P.barCd/P.barMax,P.barCd<=0,P.bar>0);
 setSk('skOd',P.od>0?P.od/6:1-P.odCd/P.odMax,P.odCd<=0,P.od>0);
 {const ba=P.beam>0||P.beamCharge>0||!!P.dr||!!P.dash||P.snipeT>0;setSk('skBeam',ba?1:1-P.beamCd/P.beamMax,P.beamCd<=0,ba);}
}
