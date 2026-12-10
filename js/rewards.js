"use strict";
/* ================== COIN REWARDS ==================
   - Coin multiplier items X2 / X5 (10 s)
   - Golden treasure drone, twice per stage
   - Sector clear coin bonus
   - Coins x2 at the end of a run after clearing CLEAR_X2 sectors (see gameOver in ui.js)
*/
const CMUL_TIME=10, CLEAR_X2=10;
const CMUL={X2:{m:2,c:'#ffd75a'},X5:{m:5,c:'#ff7ad9'}};
let coinMul={m:1,t:0}, goldDone={st:0,n:0};

function coinMulOn(){return coinMul.t>0?coinMul.m:1;}
function addCoinMul(m){
 if(coinMul.t>0&&coinMul.m>m){coinMul.t=Math.min(CMUL_TIME,coinMul.t+3);return;}
 coinMul.m=m;coinMul.t=CMUL_TIME;
}
function sectorBonus(st){return 40+st*30;}

/* ---------- reset per run ---------- */
const _rwStart=startGame;
startGame=function(wb){coinMul={m:1,t:0};goldDone={st:0,n:0};return _rwStart.apply(this,arguments);};

/* ---------- drops ---------- */
const _rwDrop=dropItems;
dropItems=function(x,y,coinN,big){
 _rwDrop(x,y,coinN,big);
 if(big)return;
 const r=Math.random();
 if(r<0.004)items.push({x,y,vx:0,vy:-60,type:'X5',t:0});
 else if(r<0.024)items.push({x,y,vx:0,vy:-60,type:'X2',t:0});
};
const _rwKill=killEnemy;
killEnemy=function(e){
 _rwKill(e);
 if(e.type==='mini')items.push({x:e.x,y:e.y-30,vx:0,vy:-110,type:'X2',t:0});
 if(e.type==='gold'){
  const n=14+Math.min(stage,20)*2;
  for(let i=0;i<n;i++)items.push({x:e.x+rand(-14,14),y:e.y+rand(-14,14),vx:rand(-130,130),vy:rand(-200,-50),type:'coin',val:i%3===0?5:1,t:0});
  items.push({x:e.x,y:e.y-24,vx:0,vy:-120,type:Math.random()<0.35?'X5':'X2',t:0});
  banner={text:'TREASURE!',sub:'โดรนสมบัติ · เหรียญกระจาย!',t:1.6,dur:1.6};
  explode(e.x,e.y,1.6,'#ffd040');sfx('power');
 }
};
const _rwBoss=killBoss;
killBoss=function(){
 const b=boss;_rwBoss();
 if(wbMode||!b)return;
 items.push({x:b.x,y:b.y-30,vx:0,vy:-120,type:'X5',t:0});
 const bn=sectorBonus(stage);runCoins+=bn;
 setTimeoutGame(()=>{addText(W/2,H*0.42,'SECTOR BONUS +'+bn+' 🪙','#ffd75a',22);sfx('coin');},1.4);
 if(stage===CLEAR_X2)setTimeoutGame(()=>{banner={text:'COIN ×2 UNLOCKED',sub:'ผ่าน '+CLEAR_X2+' ด่านแล้ว! จบเกมรับเหรียญ ×2',t:3,dur:3};sfx('warp');},3.2);
};

/* ---------- pickup ---------- */
const _rwCol=collect;
collect=function(it){
 _rwCol(it);
 if(it.type==='coin'){
  const m=coinMulOn();
  if(m>1){const ex=it.val*(m-1);runCoins+=ex;if(typeof track==='function')track('coins',ex);}
 }else if(CMUL[it.type]){
  const m=CMUL[it.type].m;addCoinMul(m);
  addText(P.x,P.y-46,'COIN ×'+m+'!  '+CMUL_TIME+'s',CMUL[it.type].c,20);
  parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.6,max:.6,size:90,col:CMUL[it.type].c,kind:'ring'});
  sfx('power');sfx('coin');
 }
};

/* ---------- golden treasure drone ---------- */
ET.gold={hp:22,r:20,score:1500,speed:0,coin:[0,0],boom:1.4};
const _rwSpawn=spawnLogic;
spawnLogic=function(dt){
 _rwSpawn(dt);
 if(wbMode||boss||bossWarn>0||clearing)return;
 if(goldDone.st!==stage)goldDone={st:stage,n:0};
 const at=[0.22,0.72];
 if(goldDone.n<at.length&&stageTime>STAGE_LEN*at[goldDone.n]){
  goldDone.n++;const fromL=Math.random()<0.5;
  spawnEnemy('gold',fromL?-30:W+30,rand(70,140),{vx:fromL?1:-1,by:0,life:0});
  addText(W/2,90,'★ TREASURE DRONE ★','#ffd75a',16);
 }
};
const _rwUpd=updateEnemy;
updateEnemy=function(e,dt){
 if(e.type!=='gold')return _rwUpd(e,dt);
 if(e.frz>0){e.frz-=dt;return;}
 e.t+=dt;if(e.flash>0)e.flash-=dt;
 if(!e.by)e.by=e.y;
 if(e.t<8){e.x+=e.vx*120*dt;if(e.x<30&&e.vx<0||e.x>W-30&&e.vx>0)e.vx*=-1;e.y=e.by+Math.sin(e.t*3)*28;}
 else{e.y-=220*dt;e.x+=e.vx*60*dt;if(e.y<-60)e.hp=0;}
 if(Math.random()<dt*14)parts.push({x:e.x+rand(-10,10),y:e.y+rand(-6,10),vx:rand(-20,20),vy:rand(30,80),life:.5,max:.5,size:rand(2,4),col:'#ffd75a',kind:'spark'});
};
const _rwAir=drawAir;
drawAir=function(e){
 if(e.type!=='gold')return _rwAir(e);
 const t=e.t||0;ctx.save();ctx.translate(e.x,e.y);
 ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,44+Math.sin(t*8)*6,'#ffb81c');ctx.globalCompositeOperation='source-over';
 ctx.save();ctx.rotate(t*2.5);ctx.strokeStyle='rgba(255,230,120,.8)';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(0,0,27,0,TAU);ctx.stroke();ctx.restore();
 // wings
 ctx.lineWidth=1.2;ctx.strokeStyle='#5a3600';const wf=Math.sin(t*30)*0.25;
 for(const s of [-1,1]){ctx.save();ctx.scale(s,1);ctx.rotate(wf);poly(ctx,[[8,-4],[30,-14],[34,-6],[26,4],[10,6]],'#ffe9a0');poly(ctx,[[10,-1],[26,-8],[28,-3],[12,3]],'#ffc928',false);ctx.restore();}
 // body = big coin
 const g=ctx.createRadialGradient(-5,-6,2,0,0,16);g.addColorStop(0,'#fff6c0');g.addColorStop(.5,'#ffc928');g.addColorStop(1,'#a65e00');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,15,0,TAU);ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(255,248,200,.9)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,10.5,0,TAU);ctx.stroke();
 ctx.fillStyle='#7a4400';ctx.font='900 14px '+FD;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('$',0,1);
 if(e.t>8&&Math.sin(t*20)>0){ctx.fillStyle='#fff';ctx.font='700 9px '+FD;ctx.fillText('ESCAPING!',0,-30);}
 ctx.restore();
 if(e.flash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;glowDot(ctx,e.x,e.y,e.r*1.4,'#fff');ctx.restore();}
 if(e.hp<e.maxHp){ctx.fillStyle='#300';ctx.fillRect(e.x-18,e.y-e.r-12,36,3);ctx.fillStyle='#ffd75a';ctx.fillRect(e.x-18,e.y-e.r-12,36*Math.max(0,e.hp)/e.maxHp,3);}
};

/* ---------- item drawing ---------- */
const _rwItem=drawItem;
drawItem=function(it){
 const inf=CMUL[it.type];if(!inf)return _rwItem(it);
 ctx.save();ctx.translate(it.x,it.y);const p=1+Math.sin(it.t*9)*0.1;ctx.scale(p,p);
 ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,34,inf.c);ctx.globalCompositeOperation='source-over';
 ctx.save();ctx.rotate(-it.t*3);ctx.strokeStyle=inf.c;ctx.lineWidth=2;ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(0,0,21,0,TAU);ctx.stroke();ctx.restore();
 const g=ctx.createRadialGradient(-4,-5,2,0,0,16);g.addColorStop(0,'#fff6c0');g.addColorStop(.55,inf.c);g.addColorStop(1,'#5a2a00');
 ctx.fillStyle=g;ctx.strokeStyle='#3a1a00';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,15,0,TAU);ctx.fill();ctx.stroke();
 ctx.font='900 13px '+FD;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(40,10,0,.9)';ctx.strokeText('×'+inf.m,0,1);ctx.fillStyle='#fff';ctx.fillText('×'+inf.m,0,1);
 ctx.font='700 8px '+FD;ctx.strokeText('COIN',0,27);ctx.fillStyle=inf.c;ctx.fillText('COIN',0,27);
 ctx.restore();
};

/* ---------- multiplier timer (HUD) ---------- */
function drawCoinMulHud(){
 if(coinMul.t<=0||state!=='play')return;
 const inf=coinMul.m>=5?CMUL.X5:CMUL.X2,w=118,h=30,x=W-w-10,y=60;
 glass(x,y,w,h,10,.65);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+Math.sin(gameT*10)*.15;glowDot(ctx,x+18,y+15,22,inf.c);ctx.restore();
 drawCoinIcon(ctx,x+18,y+15,8);
 ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font='900 14px '+FD;ctx.fillStyle=inf.c;ctx.fillText('×'+coinMul.m,x+32,y+16);
 ctx.font='600 10px '+FT;ctx.fillStyle='#fff';ctx.fillText(Math.ceil(coinMul.t)+'s',x+64,y+16);
 rr(x+32,y+21,w-42,4,2);ctx.fillStyle='rgba(255,255,255,.15)';ctx.fill();rr(x+32,y+21,Math.max(4,(w-42)*coinMul.t/CMUL_TIME),4,2);ctx.fillStyle=inf.c;ctx.fill();
}

/* ---------- hooks into the frame loop and HUD ---------- */
const _rwUpdate=update;
update=function(dt){_rwUpdate(dt);if(coinMul.t>0)coinMul.t=Math.max(0,coinMul.t-dt);};
const _rwHud=drawHUD;
drawHUD=function(){_rwHud.apply(this,arguments);ctx.save();drawCoinMulHud();ctx.restore();};
