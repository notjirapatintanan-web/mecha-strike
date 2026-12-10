"use strict";
/* ================== UPDATE ================== */
function update(dt){
 gameT+=dt;
 if(wbMode&&boss&&boss.wb&&boss.y>=boss.ty-2&&P.alive){wbT+=dt;boss.hp=boss.maxHp*(1-0.9*Math.min(1,wbT/WB_TIME));
  if(wbT>=WB_TIME){P.alive=false;deadT=0.9;$('hud').classList.remove('show');banner={text:'TIME UP',sub:'',t:1.2,dur:1.2};}}
 for(let i=gameTimers.length-1;i>=0;i--){const g=gameTimers[i];g.t-=dt;if(g.t<=0){gameTimers.splice(i,1);g.fn();}}
 if(banner){banner.t-=dt;if(banner.t<=0)banner=null;}
 for(const bo of bolts)bo.t-=dt;if(bolts.length)bolts=bolts.filter(bo=>bo.t>0);
 for(const b of burstFx)b.t-=dt;if(burstFx.length)burstFx=burstFx.filter(b=>b.t>0);
 if(warp>0){warp-=dt;
  if(!warpSwitched&&warp<1.3){warpSwitched=true;stage++;flash=0.9;eb.length=0;strikes=[];miniDone=false;}
  if(warp<=0){warp=0;clearing=false;stageTime=0;spawnT=2;miniDone=false;const th=curTheme();banner={text:'STAGE '+stage,sub:th.icon+' '+th.name+' · '+th.th,t:3,dur:3};if(P.alive)P.hp=Math.min(P.maxHp,P.hp+1);}}
 if(flash>0)flash-=dt;if(shake>0)shake=Math.max(0,shake-dt*30);
 if(comboT>0){comboT-=dt;if(comboT<=0)combo=0;}

 // player
 if(P.alive){
  const m=P.m,spd=m.speed;let dx=0,dy=0;
  if(keys.ArrowLeft||keys.KeyA)dx-=1;if(keys.ArrowRight||keys.KeyD)dx+=1;
  if(keys.ArrowUp||keys.KeyW)dy-=1;if(keys.ArrowDown||keys.KeyS)dy+=1;
  const ox=P.x;
  if(dx||dy){const l=Math.hypot(dx,dy);P.x+=dx/l*spd*dt;P.y+=dy/l*spd*dt;}
  if(ptr.on){const tx=ptr.px,ty=ptr.py,ddx=tx-P.x,ddy=ty-P.y,d=Math.hypot(ddx,ddy),mx=spd*2.6*dt;
   if(d>mx){P.x+=ddx/d*mx;P.y+=ddy/d*mx;}else{P.x=tx;P.y=ty;}}
  P.x=clamp(P.x,22,W-22);P.y=clamp(P.y,60,H-40);
  P.tilt+=(clamp((P.x-ox)/(dt*spd+0.001),-1,1)*0.18-P.tilt)*Math.min(1,dt*10);
  if(P.inv>0)P.inv-=dt;if(P.shield>0)P.shield-=dt;
  P.fireT-=dt;if(CFG.auto||ptr.on||keys.KeyJ||keys.KeyZ){let guard=0;while(P.fireT<=0&&guard++<3)fireWeapon();}else if(P.fireT<0)P.fireT=0;
  specials(dt);
  skillsUpdate(dt);
  // funnels / shield bits
  if(m.weapon==='funnel'||m.weapon==='bits'){
   const isB=m.weapon==='bits';
   const n=isB?Math.min(3+Math.floor(P.power/2),6):Math.min(2+Math.floor(P.power/2),4);
   while(funnels.length<n)funnels.push({x:P.x,y:P.y,ft:0});
   funnels.length=n;
   funnels.forEach((f,i)=>{const a=gameT*(isB?3:2.2)+i*TAU/n,tx=P.x+Math.cos(a)*(isB?34:42),ty=P.y-(isB?8:6)+Math.sin(a)*(isB?30:22);
    f.x+=(tx-f.x)*Math.min(1,dt*8);f.y+=(ty-f.y)*Math.min(1,dt*8);f.ft-=dt;
    if(f.ft<=0){f.ft=isB?0.35:0.28;const tg=nearestTarget(f.x,f.y);const ang=tg?Math.atan2(tg.x-f.x,-(tg.y-f.y)):0;
     pb.push({x:f.x,y:f.y,vx:Math.sin(ang)*900,vy:-Math.cos(ang)*900,dmg:0.8,r:4,kind:'beam',col:isB?'#7ad7ff':'#5affff',life:1.5});}
    if(isB)for(let j=eb.length-1;j>=0;j--){const b=eb[j];if((b.x-f.x)**2+(b.y-f.y)**2<(12+b.r)**2){eb.splice(j,1);parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.15,max:.15,size:6,col:'#7ad7ff',kind:'flash'});}}});
  }
 }else{
  deadT-=dt;if(deadT<=0){gameOver();return;}
 }

 // bullets
 for(let i=pb.length-1;i>=0;i--){const b=pb[i];
  if(b.homing){const tg=(b.tgt&&b.tgt.hp>0)?b.tgt:nearestTarget(b.x,b.y);if(tg){const a=Math.atan2(tg.y-b.y,tg.x-b.x),sp=Math.hypot(b.vx,b.vy)+dt*600;
    const ca=Math.atan2(b.vy,b.vx);let da=a-ca;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;const na=ca+clamp(da,-6*dt,6*dt);
    b.vx=Math.cos(na)*Math.min(sp,700);b.vy=Math.sin(na)*Math.min(sp,700);}
   if(Math.random()<.6)parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.25,max:.25,size:3,col:'#aaa',kind:'smoke'});}
  if(b.wave){b.t=(b.t||0)+dt;b.vx=Math.cos(b.t*12+(b.ph||0))*(b.wa||260);}
  if(b.kind==='fire'){b.r+=dt*20;b.vx*=0.97;b.vy*=0.97;}
  if(b.kind==='void'){b.rot=(b.rot||0)+dt*6;b.hs=(b.hs||0)+dt;if(b.hs>0.25){b.hs=0;b.hitSet=null;}
   for(let j=eb.length-1;j>=0;j--){const q=eb[j];if((q.x-b.x)**2+(q.y-b.y)**2<42*42){eb.splice(j,1);parts.push({x:q.x,y:q.y,vx:(b.x-q.x)*4,vy:(b.y-q.y)*4,life:.2,max:.2,size:3,col:'#ff3a6a',kind:'spark'});}}}
  if(b.bounce>0&&((b.x<8&&b.vx<0)||(b.x>W-8&&b.vx>0))){b.vx*=-1;b.bounce--;parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.15,max:.15,size:8,col:b.col,kind:'flash'});}
  if(b.kind==='grav'){b.hs=(b.hs||0)+dt;if(b.hs>0.2){b.hs=0;b.hitSet=null;}
   for(const e of enemies){if(ET[e.type].ground||e.type==='mini')continue;const dx=b.x-e.x,dy=b.y-e.y,d2=dx*dx+dy*dy;if(d2<150*150&&d2>1){const d=Math.sqrt(d2);e.x+=dx/d*170*dt;e.y+=dy/d*170*dt;}}
   for(const q of eb){const dx=b.x-q.x,dy=b.y-q.y,d2=dx*dx+dy*dy;if(d2<140*140&&d2>1){const d=Math.sqrt(d2);q.x+=dx/d*220*dt;q.y+=dy/d*220*dt;if(d2<500)q.y=9999;}}}
  if(b.burst){b.burst.t-=dt;if(b.burst.t<=0){bombBurst(b);pb.splice(i,1);continue;}}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  if(b.y<-60||b.y>H+30||b.x<-30||b.x>W+30||b.life<=0){pb.splice(i,1);continue;}
  let hit=false;
  for(const e of enemies){if(e.hp<=0)continue;if(b.hitSet&&b.hitSet.has(e))continue;
   const rr=e.r+b.r,dy2=b.kind==='laser'?Math.max(0,Math.abs(b.y-e.y)-(b.len||0)/2):b.y-e.y;
   if((b.x-e.x)**2+dy2*dy2<rr*rr){{const dd=critDmg(b);e.hp-=dd;dmgPop(e.x,e.y-e.r*0.6,dd);}e.flash=.08;hit=true;
    if(b.pierce){(b.hitSet||(b.hitSet=new Set())).add(e);}
    parts.push({x:b.x,y:b.y,vx:rand(-40,40),vy:rand(-40,40),life:.15,max:.15,size:6,col:b.col,kind:'flash'});
    if(e.hp<=0)killEnemy(e);if(!b.pierce)break;}}
  if(boss&&!(b.hitSet&&b.hitSet.has(boss))){const dx=(b.x-boss.x)/1.25,dy=b.y-boss.y;const rr=boss.r+b.r;
   if(dx*dx+dy*dy<rr*rr&&boss.y>0){{const dd=(b.bf!==undefined?bossFrac(b.bf):critDmg(b));if(boss.wb)wbRaw+=dd;else boss.hp-=dd;dmgPop(b.x,b.y-10,dd);}boss.flash=.06;hit=true;score+=2;
    if(b.pierce)(b.hitSet||(b.hitSet=new Set())).add(boss);
    parts.push({x:b.x,y:b.y,vx:rand(-60,60),vy:rand(-60,60),life:.15,max:.15,size:7,col:b.col,kind:'flash'});
    if(boss.hp<=0){killBoss();}}}
  if(hit&&b.splash)splashB(b);
  if(hit&&!b.pierce){pb.splice(i,1);}
 }
 enemies=enemies.filter(e=>e.hp>0&&e.y<H+80&&e.x>-120&&e.x<W+120);
 for(const e of enemies){updateEnemy(e,dt);
  if(P.alive&&!ET[e.type].ground&&(e.x-P.x)**2+(e.y-P.y)**2<(e.r+P.r+4)**2){hurtPlayer(1);if(P.inv>0){e.hp-=10;e.flash=.1;if(e.hp<=0)killEnemy(e);}}}
 if(bossWarn>0){bossWarn-=dt;if(bossWarn<=0)spawnBoss();}
 if(boss)updateBoss(dt);
 strikesUpdate(dt);
 spawnLogic(dt);

 for(let i=eb.length-1;i>=0;i--){const b=eb[i];b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.wob){b.tt=(b.tt||0)+dt;b.x+=Math.cos(b.tt*b.wob)*b.wa*dt;}
  if(b.home){b.tt=(b.tt||0)+dt;if(b.tt<2.4&&P.alive){const a=Math.atan2(P.y-b.y,P.x-b.x),sp=Math.hypot(b.vx,b.vy),ca=Math.atan2(b.vy,b.vx);let da=a-ca;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;const na=ca+clamp(da,-1.7*dt,1.7*dt);b.vx=Math.cos(na)*sp;b.vy=Math.sin(na)*sp;}}
  if(b.g)b.vy+=b.g*dt;
  if(P.alive&&P.bar>0&&(b.x-P.x)**2+(b.y-P.y)**2<52*52){eb.splice(i,1);const sp=Math.max(520,Math.hypot(b.vx,b.vy)*1.8),a=Math.atan2(b.y-P.y,b.x-P.x);
   pb.push({x:b.x,y:b.y,vx:Math.cos(a)*sp*0.35,vy:-sp,dmg:1.6*(P.m.dmgMul||1),r:5,kind:'beam',col:'#7affb0',life:2});parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.15,max:.15,size:10,col:'#7affb0',kind:'flash'});continue;}
  if(b.y<-30||b.y>H+30||b.x<-30||b.x>W+30){eb.splice(i,1);continue;}
  if(P.alive){const rr=b.r*0.7+P.r;
   if((b.x-P.x)**2+(b.y-P.y)**2<rr*rr){eb.splice(i,1);hurtPlayer(1);continue;}
   if(P.shield>0&&(b.x-P.x)**2+(b.y-P.y)**2<38*38){eb.splice(i,1);parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.2,max:.2,size:6,col:'#5ae0ff',kind:'flash'});}
  }}

 // items
 for(let i=items.length-1;i>=0;i--){const it=items[i];it.t+=dt;
  if(it.t>0.5)it.vy+=(it.type==='coin'?40:20)*dt*4;it.vy=Math.min(it.vy,it.type==='coin'?180:110);it.vx*=0.96;
  if(P.alive){const dx=P.x-it.x,dy=P.y-it.y,d=Math.hypot(dx,dy);
   const mag=(it.type==='coin'?130:70)*(1+(P.m.team?P.m.team.mag:0));
   if(d<mag&&it.t>0.3){it.x+=dx/d*500*dt;it.y+=dy/d*500*dt;}
   if(d<26){items.splice(i,1);collect(it);continue;}}
  it.x+=it.vx*dt;it.y+=it.vy*dt;it.x=clamp(it.x,8,W-8);
  if(it.y>H+20)items.splice(i,1);}

 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.94;p.vy*=0.94;if(p.vr)p.rot+=p.vr*dt;}
 for(let i=texts.length-1;i>=0;i--){const t=texts[i];t.life-=dt;t.y-=40*dt;if(t.life<=0)texts.splice(i,1);}
}
function collect(it){
 switch(it.type){
 case 'coin':runCoins+=it.val;score+=10*it.val;sfx('coin');break;
 case 'P':if(P.power<5){P.power++;addText(P.x,P.y-40,'POWER UP! Lv'+P.power,'#ffd75a',16);}else{score+=2000;addText(P.x,P.y-40,'MAX +2000','#ffd75a',16);}sfx('power');break;
 case 'H':if(P.hp<P.maxHp){P.hp++;addText(P.x,P.y-40,'REPAIR +1','#5aff8a',16);}else{score+=1000;addText(P.x,P.y-40,'+1000','#5aff8a',16);}sfx('power');break;
 case 'S':P.shield=9;addText(P.x,P.y-40,'I-FIELD SHIELD','#5ae0ff',16);sfx('power');break;
 default:if(SW[it.type]){if(it.type==='B')bombExecute();else{P.sw={type:it.type,t:10,max:10,cd:0};P.opt=null;addText(P.x,P.y-46,SW[it.type].n+'!','#fff',18);parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.5,max:.5,size:70,col:SW[it.type].c,kind:'ring'});}sfx('power');}
 }
}
