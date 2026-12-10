"use strict";
/* ================== ENEMY SKINS FOR NEW SECTORS ================== */
Object.assign(ESK,{
 jungle:{dr:'#6a8a3a',dk:'#2a3a18',eye:'#ffe14a',fl:'#c8ff6a',fi:'#5a7a2a',fi2:'#ffd24a',mo:'#6e7a5a',mod:'#2e3a28',mos:'#9aaa80',hv:'#4a5a3a',hvd:'#1e2a1a',hvs:'#7a8a62',meye:'#ffcc2a'},
 ocean:{dr:'#4a9ac0',dk:'#1a4a6a',eye:'#ffffff',fl:'#8ae0ff',fi:'#d8e4ee',fi2:'#3a8ac0',mo:'#c8d4e0',mod:'#4a6078',mos:'#eaf2f8',hv:'#e0a030',hvd:'#7a5010',hvs:'#ffd070',meye:'#5af0ff'},
 cyber:{dr:'#1c2c66',dk:'#080e28',eye:'#2ff6ff',fl:'#ff2fd0',fi:'#14204a',fi2:'#2ff6ff',mo:'#1c2c66',mod:'#080e28',mos:'#2ff6ff',hv:'#3a1060',hvd:'#14042a',hvs:'#ff2fd0',meye:'#ff2fd0'},
 storm:{dr:'#4a5a9a',dk:'#1a2250',eye:'#ffe14a',fl:'#9aaeff',fi:'#5a6aa8',fi2:'#ffe14a',mo:'#5a6aa8',mod:'#222a58',mos:'#a0b0f0',hv:'#3a3f80',hvd:'#141838',hvs:'#7a86d8',meye:'#ffe14a'},
 moon:{dr:'#e0e4ec',dk:'#5a6478',eye:'#ff6a3a',fl:'#c8e0ff',fi:'#eceff6',fi2:'#ff6a3a',mo:'#d0d6e2',mod:'#4a5468',mos:'#f4f6fa',hv:'#8a94a8',hvd:'#3a4254',hvs:'#c0c8d8',meye:'#ff6a3a'},
 hive:{dr:'#6a2a6a',dk:'#2a0e30',eye:'#7aff6a',fl:'#c06aff',fi:'#5a1e58',fi2:'#7aff6a',mo:'#5a3060',mod:'#240e2c',mos:'#9a5aa0',hv:'#3a6a2a',hvd:'#142a0e',hvs:'#6aaa4a',meye:'#7aff6a'}
});
function wing(c,x,y,rx,ry,rot,col,al){c.save();c.globalAlpha=al;c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.fill();c.restore();}
const NEWDR={
 jungle:(c,e,t,s)=>{const f=Math.sin(t*40)*0.35;wing(c,-9,-2,12,4,-0.5+f,'#dfffd0',.55);wing(c,9,-2,12,4,0.5-f,'#dfffd0',.55);wing(c,-8,5,9,3,-0.2-f,'#dfffd0',.45);wing(c,8,5,9,3,0.2+f,'#dfffd0',.45);
  c.beginPath();c.ellipse(0,2,6,12,0,0,TAU);c.fillStyle=s.dr;c.fill();c.stroke();poly(c,[[-5,-4],[5,-4],[4,2],[-4,2]],s.dk,false);c.beginPath();c.arc(0,-12,5,0,TAU);c.fillStyle=s.fi;c.fill();c.stroke();
  c.globalCompositeOperation='lighter';glowDot(c,-2.5,-13,3,s.eye);glowDot(c,2.5,-13,3,s.eye);},
 ocean:(c,e,t,s)=>{const f=Math.sin(t*6+e.phase)*5;poly(c,[[0,16],[-8,0],[0,-12],[8,0]],s.dr);mpoly(c,[[-6,2],[-20,-4+f],[-14,8+f*0.6],[-5,8]],s.fi2);
  poly(c,[[0,-12],[-3,-20+f*0.4],[3,-20+f*0.4]],s.dk);c.fillStyle='#fff';c.beginPath();c.arc(-3,6,2.2,0,TAU);c.arc(3,6,2.2,0,TAU);c.fill();c.fillStyle='#012';c.beginPath();c.arc(-3,6.4,1,0,TAU);c.arc(3,6.4,1,0,TAU);c.fill();c.globalCompositeOperation='lighter';glowDot(c,0,-2,6,s.fl);},
 cyber:(c,e,t,s)=>{c.rotate(t*1.3+e.phase);const q=12+Math.sin(t*5)*1.5;c.strokeStyle=s.eye;c.lineWidth=1.6;c.fillStyle='rgba(8,16,50,.9)';c.fillRect(-q,-q,q*2,q*2);c.strokeRect(-q,-q,q*2,q*2);
  c.save();c.rotate(Math.PI/4);c.strokeRect(-q*0.62,-q*0.62,q*1.24,q*1.24);c.restore();c.globalCompositeOperation='lighter';glowDot(c,0,0,9+Math.sin(t*9)*2,s.fl);
  c.strokeStyle=s.fl;c.beginPath();c.arc(0,0,q+6,t*3,t*3+2);c.stroke();},
 storm:(c,e,t,s)=>{c.globalCompositeOperation='lighter';glowDot(c,0,0,22+Math.sin(t*12)*3,s.fl);glowDot(c,0,0,11,s.eye);c.strokeStyle='#fff';c.lineWidth=1.6;
  for(let i=0;i<4;i++){const a=t*4+i*TAU/4;c.beginPath();c.moveTo(0,0);let x=0,y=0;for(let k=1;k<4;k++){x=Math.cos(a)*k*6+Math.sin(t*30+k+i)*3;y=Math.sin(a)*k*6+Math.cos(t*30+k)*3;c.lineTo(x,y);}c.stroke();}},
 moon:(c,e,t,s)=>{c.beginPath();c.arc(0,0,12,0,TAU);c.fillStyle=s.dr;c.fill();c.stroke();c.strokeStyle=s.dk;c.lineWidth=1.8;for(let i=0;i<4;i++){const a=i*TAU/4+Math.PI/4;c.beginPath();c.moveTo(Math.cos(a)*10,Math.sin(a)*10);c.lineTo(Math.cos(a)*19,Math.sin(a)*19);c.stroke();}
  c.save();c.rotate(t*2);c.strokeStyle='#cfd6e4';c.lineWidth=1.4;c.beginPath();c.arc(0,-9,8,Math.PI*1.1,Math.PI*1.9);c.stroke();c.beginPath();c.moveTo(0,-9);c.lineTo(0,-15);c.stroke();c.restore();
  c.globalCompositeOperation='lighter';glowDot(c,0,2,6+Math.sin(t*8),s.eye);},
 hive:(c,e,t,s)=>{const p=1+Math.sin(t*8+e.phase)*0.08;c.scale(p,p);for(let i=-1;i<=1;i++){c.strokeStyle=s.dk;c.lineWidth=1.6;c.beginPath();c.moveTo(-8,i*5);c.lineTo(-16,i*7+Math.sin(t*12+i)*3);c.moveTo(8,i*5);c.lineTo(16,i*7-Math.sin(t*12+i)*3);c.stroke();}
  c.lineWidth=1;c.strokeStyle='#0a0d18';c.beginPath();c.ellipse(0,0,10,14,0,0,TAU);c.fillStyle=s.dr;c.fill();c.stroke();poly(c,[[-7,12],[-3,20],[0,13]],s.dk);poly(c,[[7,12],[3,20],[0,13]],s.dk);
  c.globalCompositeOperation='lighter';glowDot(c,0,-3,6,s.eye);glowDot(c,0,5,4,s.fl);}
};
const NEWFI={
 jungle:(c,e,t,s)=>{const f=Math.sin(t*38)*0.25;wing(c,-14,-2,16,5,-0.6+f,'#e8ffd8',.5);wing(c,14,-2,16,5,0.6-f,'#e8ffd8',.5);poly(c,[[0,20],[-4,6],[-4,-12],[4,-12],[4,6]],s.fi);poly(c,[[-4,-2],[4,-2],[4,2],[-4,2]],s.fi2,false);poly(c,[[0,26],[-1.6,18],[1.6,18]],'#c9c9c9');},
 ocean:(c,e,t,s)=>{poly(c,[[0,18],[-4,6],[-4,-12],[4,-12],[4,6]],s.fi);poly(c,[[-26,2],[26,2],[26,-6],[-26,-6]],s.fi2);poly(c,[[-9,-12],[9,-12],[7,-17],[-7,-17]],s.dk);
  c.fillStyle='#bbb';c.fillRect(-22,6,5,10);c.fillRect(17,6,5,10);c.globalAlpha=.5;c.fillStyle='#eee';c.beginPath();c.ellipse(0,20,11,3.5,t*30,0,TAU);c.fill();c.globalAlpha=1;},
 cyber:(c,e,t,s)=>{c.strokeStyle=s.eye;c.lineWidth=1.6;c.fillStyle='rgba(8,16,50,.85)';c.beginPath();c.moveTo(0,22);c.lineTo(-17,-12);c.lineTo(0,-5);c.lineTo(17,-12);c.closePath();c.fill();c.stroke();
  c.beginPath();c.moveTo(0,22);c.lineTo(0,-5);c.stroke();c.globalCompositeOperation='lighter';glowDot(c,0,4,6,s.fl);glowDot(c,-12,-9,4,s.eye);glowDot(c,12,-9,4,s.eye);},
 storm:(c,e,t,s)=>{poly(c,[[0,20],[-6,4],[-24,-4],[-20,-10],[-6,-6],[-4,-14],[4,-14],[6,-6],[20,-10],[24,-4],[6,4]],s.fi);
  c.globalCompositeOperation='lighter';c.strokeStyle=s.fi2;c.lineWidth=2;c.beginPath();c.moveTo(-14,-4);c.lineTo(-8,0);c.lineTo(-12,2);c.lineTo(-4,6);c.moveTo(14,-4);c.lineTo(8,0);c.lineTo(12,2);c.lineTo(4,6);c.stroke();glowDot(c,0,6,5,s.eye);},
 moon:(c,e,t,s)=>{poly(c,[[0,20],[-6,8],[-6,-10],[6,-10],[6,8]],s.fi);mpoly(c,[[-5,4],[-22,-6],[-22,-10],[-5,-8]],s.dk);mpoly(c,[[-22,-6],[-22,-10],[-25,-8]],s.fi2,false);poly(c,[[0,14],[-3,4],[3,4]],s.fi2);
  c.globalCompositeOperation='lighter';flame(c,0,-10,4,-12,'#7ad7ff');},
 hive:(c,e,t,s)=>{const f=Math.sin(t*30)*0.2;wing(c,-12,0,14,4,-0.5+f,s.fl,.45);wing(c,12,0,14,4,0.5-f,s.fl,.45);c.beginPath();c.ellipse(0,0,6,18,0,0,TAU);c.fillStyle=s.fi;c.fill();c.stroke();
  poly(c,[[-6,16],[-14,26],[-3,18]],s.dk);poly(c,[[6,16],[14,26],[3,18]],s.dk);c.globalCompositeOperation='lighter';glowDot(c,0,10,4,s.fi2);}
};
function monoNew(c,e,t,heavy,id){
 const s=ESK[id],col=heavy?s.hv:s.mo,dk=heavy?s.hvd:s.mod,sk=heavy?s.hvs:s.mos;
 c.save();c.lineWidth=1;c.strokeStyle='#081008';c.lineJoin='round';if(heavy)c.scale(1.25,1.25);
 c.globalCompositeOperation='lighter';flame(c,-6,-16,3.5,-10,s.fl);flame(c,6,-16,3.5,-10,s.fl);c.globalCompositeOperation='source-over';
 if(id==='storm'){c.save();c.globalAlpha=.8;for(let i=0;i<5;i++){c.fillStyle=i%2?'#7a86d8':'#a0b0f0';c.beginPath();c.arc((i-2)*8,18+Math.sin(t*3+i)*2,9,0,TAU);c.fill();}c.restore();}
 else{mpoly(c,[[-3,4],[-10,4],[-12,14],[-11,22],[-3,22]],dk);mpoly(c,[[-3,20],[-12,20],[-13,25],[-3,25]],col);}
 if(id==='hive'){poly(c,[[-12,-14],[12,-14],[16,4],[0,12],[-16,4]],col);for(let i=-1;i<=1;i++)poly(c,[[i*7-2,-12],[i*7+2,-12],[i*7+1,6],[i*7-1,6]],dk,false);
  mpoly(c,[[-14,-8],[-24,-2],[-26,10],[-18,8],[-16,0]],sk);}
 else{poly(c,[[-11,-14],[11,-14],[9,1],[-9,1]],col);poly(c,[[-10,0],[10,0],[11,6],[-11,6]],sk);}
 mpoly(c,[[-11,-12],[-19,-10],[-20,0],[-12,2]],sk);
 const swing=Math.sin(t*3+e.phase)*2;mpoly(c,[[-17,0+swing],[-21,0+swing],[-22,14+swing],[-17,14+swing]],dk);
 if(id==='ocean'){c.beginPath();c.arc(0,-19,9,0,TAU);c.fillStyle='rgba(150,230,255,.55)';c.fill();c.stroke();poly(c,[[-5,-15],[5,-15],[4,-11],[-4,-11]],dk,false);c.globalCompositeOperation='lighter';glowDot(c,0,-19,5,s.meye);c.globalCompositeOperation='source-over';}
 else if(id==='cyber'){poly(c,[[-8,-24],[8,-24],[10,-14],[-10,-14]],col);c.globalCompositeOperation='lighter';c.fillStyle=s.meye;c.fillRect(-7,-21,14,3);glowDot(c,0,-19.5,8,s.meye);c.strokeStyle=s.eye;c.lineWidth=1.2;c.strokeRect(-11,-14,22,15);c.globalCompositeOperation='source-over';}
 else if(id==='moon'){c.beginPath();c.arc(0,-19,9,0,TAU);c.fillStyle='#e8eef6';c.fill();c.stroke();poly(c,[[-6,-22],[6,-22],[6,-16],[-6,-16]],'#2a3446',false);c.strokeStyle='#cfd6e4';c.beginPath();c.moveTo(0,-28);c.lineTo(0,-34);c.stroke();c.globalCompositeOperation='lighter';glowDot(c,0,-34,3,s.meye);c.globalCompositeOperation='source-over';}
 else if(id==='jungle'){poly(c,[[-8,-26],[8,-26],[10,-14],[-10,-14]],col);for(let i=-2;i<=2;i++)poly(c,[[i*4-2,-26],[i*4+2,-26],[i*4+(i||1)*3,-35],[i*4,-27]],'#3a9a3a',false);c.globalCompositeOperation='lighter';glowDot(c,-4,-20,3,s.meye);glowDot(c,4,-20,3,s.meye);c.globalCompositeOperation='source-over';}
 else if(id==='storm'){poly(c,[[-8,-24],[8,-24],[9,-14],[-9,-14]],col);c.globalCompositeOperation='lighter';glowDot(c,0,-19,7,s.meye);c.strokeStyle='#fff';c.lineWidth=1.4;c.beginPath();c.moveTo(-5,-29);c.lineTo(0,-24);c.lineTo(-2,-23);c.lineTo(5,-30);c.stroke();c.globalCompositeOperation='source-over';}
 else{poly(c,[[-8,-24],[8,-24],[9,-14],[-9,-14]],col);poly(c,[[-5,-22],[5,-22],[5,-18],[-5,-18]],dk,false);poly(c,[[-9,-16],[-14,-21],[-8,-22]],sk,false);poly(c,[[9,-16],[14,-21],[8,-22]],sk,false);c.globalCompositeOperation='lighter';glowDot(c,0,-20,5,s.meye);c.globalCompositeOperation='source-over';}
 c.fillStyle='#14181c';c.fillRect(-24,2,6,16);c.fillStyle=s.meye;c.globalAlpha=.8;c.fillRect(-23,4,4,2);c.globalAlpha=1;
 c.restore();
}
const drawDrone0=drawDrone,drawFighter0=drawFighter,drawMono0=drawMono;
function skinWrap(c,e,t,tbl,fb,pre){const id=curTheme().id,f=tbl[id];if(!f)return fb(c,e,t);c.save();c.lineWidth=1;c.strokeStyle='#0a0d18';c.lineJoin='round';if(pre)pre(c,e);f(c,e,t,ESK[id]);c.restore();}
drawDrone=function(c,e,t){skinWrap(c,e,t,NEWDR,drawDrone0);};
drawFighter=function(c,e,t){const id=curTheme().id;if(!NEWFI[id])return drawFighter0(c,e,t);
 const s=ESK[id];c.save();c.rotate(Math.atan2(e.vy,e.vx)-Math.PI/2);c.lineWidth=1;c.strokeStyle='#0a0d18';c.lineJoin='round';c.globalCompositeOperation='lighter';flame(c,0,-12,4,-14,s.fl);c.globalCompositeOperation='source-over';NEWFI[id](c,e,t,s);c.restore();};
drawMono=function(c,e,t,heavy){const id=curTheme().id;if(!NEWDR[id])return drawMono0(c,e,t,heavy);monoNew(c,e,t,heavy,id);};

/* ================== NEW ENEMY TYPES ================== */
Object.assign(ET,{
 bomber:{hp:16,r:24,score:600,speed:70,coin:[2,4]},
 kamikaze:{hp:3,r:13,score:220,speed:260,coin:[0,2]},
 lancer:{hp:9,r:17,score:500,speed:140,coin:[1,3]},
 aa:{hp:10,r:18,score:450,speed:0,coin:[1,3],ground:true,sp:4,boom:1.1},
 artillery:{hp:14,r:19,score:550,speed:0,coin:[2,4],ground:true,sp:4,boom:1.3},
 boat:{hp:22,r:24,score:700,speed:0,coin:[2,5],ground:true,sp:6,boom:1.6},
 spore:{hp:11,r:18,score:400,speed:0,coin:[1,3],ground:true,sp:3,boom:1.1},
 htank:{hp:13,r:17,score:500,speed:0,coin:[1,3],ground:true,sp:4,boom:1.2},
 sniper:{hp:9,r:16,score:500,speed:0,coin:[1,3],ground:true,sp:4,boom:1},
 mini:{hp:170,r:36,score:3500,speed:80,coin:[12,18],boom:3}
});
function updateGround(e,dt,fr){
 if(e.wx===undefined)e.wx=e.x;
 e.y+=GS*dt;const t=e.type;
 if(t==='tank'||t==='htank'||t==='boat'||t==='artillery'){
  const sp=t==='htank'?1.7:t==='boat'?0.8:t==='artillery'?0.7:1;
  e.wx+=e.vx*dt*sp;if(t==='htank')e.wx+=Math.sin(e.t*2.2+e.phase)*45*dt;
  if(e.wx<26||e.wx>W-26)e.vx*=-1;e.wx=clamp(e.wx,22,W-22);}
 e.x=projX(e.wx,e.y);
 const ta=aimAt(e.x,e.y);let da=ta-e.ang;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;e.ang+=clamp(da,-2.4*dt,2.4*dt);
 e.ft-=dt;
 if(t==='sniper'&&e.chg>0){e.chg-=dt;if(e.chg>0.3)e.aimA=ta;if(e.chg<=0){const mx=e.x+Math.cos(e.aimA)*22,my=e.y+Math.sin(e.aimA)*22;eshot(mx,my,e.aimA,560,{kind:'needle',col:'#ff2a5a',r:5});eshot(mx,my,e.aimA+0.06,520,{kind:'needle',col:'#ff6a8a',r:4});e.recoil=1;sfx('zap');}return;}
 if(e.ft<=0&&e.y>14&&e.y<H*0.82){
  const mx=e.x+Math.cos(e.ang)*20,my=e.y+Math.sin(e.ang)*20;
  switch(t){
  case 'turret':{e.ft=rand(1.4,2.0)/fr;const n=stage>=3?2:1;for(let i=0;i<n;i++)setTimeoutGame(()=>{if(e.hp>0){eshot(e.x+Math.cos(e.ang)*20,e.y+Math.sin(e.ang)*20,e.ang,200+stage*12,{kind:'needle',col:'#ffb040',r:4});e.recoil=1;}},i*0.16);break;}
  case 'tank':e.ft=rand(2,2.6)/fr;for(let i=-1;i<=1;i++)eshot(mx,my,e.ang+i*0.12,190+stage*10,{col:'#ff8a3a',r:5});e.recoil=1;break;
  case 'sam':e.ft=3.4/fr;spawnEnemy('missile',e.x,e.y,{vx:Math.cos(e.ang)*110,vy:Math.sin(e.ang)*110});e.recoil=1;break;
  case 'bunker':{e.ft=2.8/fr;const n=12+Math.min(stage,6),o=e.t;for(let i=0;i<n;i++)eshot(e.x,e.y,o+i*TAU/n,140+stage*8,{r:6,col:'#ff5a3a'});break;}
  case 'aa':{e.ft=rand(1.7,2.3)/fr;const o=e.t*2;for(let i=0;i<4;i++)eshot(e.x,e.y,o+i*TAU/4,170+stage*8,{r:5,col:'#ffe14a'});eshot(mx,my,e.ang,230+stage*10,{kind:'needle',col:'#ff8a3a',r:4});e.recoil=1;break;}
  case 'artillery':{e.ft=3.2/fr;for(let i=-2;i<=2;i++)eshot(mx,my,e.ang+i*0.24,135+stage*6,{r:7,col:'#ff9a3a'});e.recoil=1;break;}
  case 'boat':{e.ft=2.2/fr;for(const sx of[-12,12])eshot(e.x+sx,e.y,e.ang+rand(-0.05,0.05),200+stage*8,{r:5,col:'#ffd070'});if(Math.random()<0.35){for(let i=0;i<10;i++)eshot(e.x,e.y,i*TAU/10,120+stage*6,{r:5,col:'#8ae0ff'});}e.recoil=1;break;}
  case 'spore':{e.ft=2.6/fr;const n=10;for(let i=0;i<n;i++)eshot(e.x,e.y,e.t+i*TAU/n,115+stage*6,{r:6,col:'#7aff6a',wob:4,wa:30});eshot(e.x,e.y,ta,90,{r:7,col:'#ff6ad0',home:1});break;}
  case 'htank':{e.ft=1.5/fr;for(let i=0;i<3;i++)setTimeoutGame(()=>{if(e.hp>0)eshot(e.x,e.y,aimAt(e.x,e.y),260+stage*10,{kind:'needle',col:'#2ff6ff',r:4});},i*0.1);break;}
  case 'sniper':{e.ft=rand(2.6,3.4)/fr;e.chg=1.0;e.aimA=ta;break;}
  }
 }
}
function spawnGround2(th,diff){
 const pool=th.gset.filter(t=>t!=='bunker'||diff>1.4);const t=pool[Math.floor(Math.random()*pool.length)];
 const gx=th.gx||[34,W-34];
 if(t==='turret'){const two=Math.random()<0.5,x0=rand(gx[0],gx[1]);
  if(two){spawnEnemy('turret',clamp(x0-55,gx[0],gx[1]),-30,{ang:Math.PI/2});spawnEnemy('turret',clamp(x0+55,gx[0],gx[1]),-30,{ang:Math.PI/2});}else spawnEnemy('turret',x0,-30,{ang:Math.PI/2});}
 else if(t==='tank'||t==='htank'||t==='boat'||t==='artillery'){const fromL=Math.random()<.5,v=t==='htank'?rand(50,80):t==='boat'?rand(26,44):rand(30,60);
  spawnEnemy(t,fromL?24:W-24,-30,{vx:(fromL?1:-1)*v,ang:Math.PI/2});
  if(t==='tank'&&diff>3&&Math.random()<0.4)spawnEnemy('tank',fromL?W-24:24,-70,{vx:(fromL?-1:1)*v,ang:Math.PI/2});}
 else spawnEnemy(t,rand(gx[0],gx[1]),-44,{ang:Math.PI/2});
}
function spawnAir2(th,diff){
 const t=th.air[Math.floor(Math.random()*th.air.length)];
 if(t==='bomber'){const fromL=Math.random()<.5;spawnEnemy('bomber',fromL?-40:W+40,rand(70,170),{vx:(fromL?1:-1)*rand(60,90),vy:0,bt:0});}
 else if(t==='kamikaze'){const n=3+Math.min(3,Math.floor(diff/2));const x0=rand(40,W-40);for(let i=0;i<n;i++)spawnEnemy('kamikaze',x0+rand(-60,60),-30-i*34,{vy:150,lock:0});}
 else spawnEnemy('lancer',rand(60,W-60),-40,{ty:rand(70,160),chg:0});
}
function updateAir2(e,dt,fr){
 switch(e.type){
 case 'bomber':
  e.x+=e.vx*dt;e.bt+=dt;e.ft-=dt;
  if(e.ft<=0&&e.x>40&&e.x<W-40){e.ft=0.36/fr;eshot(e.x,e.y+16,Math.PI/2,140+stage*6,{r:7,col:'#ffb040'});}
  if(e.t>14||(e.vx>0&&e.x>W+60)||(e.vx<0&&e.x<-60))e.hp=0;break;
 case 'kamikaze':{
  e.lock+=dt;const a=Math.atan2(P.y-e.y,P.x-e.x);
  if(e.lock<0.9){e.vx*=0.95;e.vy=Math.max(40,e.vy*0.97);}else{const ca=Math.atan2(e.vy,e.vx);let da=a-ca;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;const na=ca+clamp(da,-2.2*dt,2.2*dt),sp=Math.min(330,Math.hypot(e.vx,e.vy)+260*dt);e.vx=Math.cos(na)*sp;e.vy=Math.sin(na)*sp;}
  e.x+=e.vx*dt;e.y+=e.vy*dt;
  if(P.alive&&(e.x-P.x)**2+(e.y-P.y)**2<(e.r+P.r+8)**2){hurtPlayer(1);explode(e.x,e.y,1,'#ff6a3a');e.hp=0;}
  if(e.t>7)e.hp=0;break;}
 case 'lancer':
  if(e.y<e.ty)e.y+=e.vy*dt;else e.x+=Math.sin(e.t*0.9+e.phase)*50*dt;
  e.x=clamp(e.x,24,W-24);
  if(e.chg>0){e.chg-=dt;if(e.chg>0.35)e.aimA=Math.atan2(P.y-e.y,P.x-e.x);
   if(e.chg<=0){sfx('zap');eshot(e.x,e.y+14,e.aimA,640,{kind:'needle',col:'#ff2a5a',r:5});eshot(e.x,e.y+14,e.aimA+0.08,600,{kind:'needle',col:'#ff7a9a',r:4});eshot(e.x,e.y+14,e.aimA-0.08,600,{kind:'needle',col:'#ff7a9a',r:4});}}
  else{e.ft-=dt;if(e.ft<=0&&e.y>=e.ty-4){e.ft=rand(2.4,3.2)/fr;e.chg=1.0;e.aimA=Math.PI/2;}}
  if(e.t>12)e.ty=H+200;break;
 }
}
/* ---------- mini bosses ---------- */
function spawnMini(){
 const th=curTheme(),e=spawnEnemy('mini',W/2,-90,{mk:th.mini||'gunship',name:th.miniName||'MINI BOSS',ty:130,wx:W/2,pat:0,patT:0});
 e.hp=e.maxHp=e.maxHp*(1+0.18*Math.max(0,stage-5));
 banner={text:'MINI BOSS',sub:'⚠ '+e.name,t:2.4,dur:2.4};sfx('warn');
}
function updateMini(e,dt,fr){
 const sp=e.hp<e.maxHp*0.5?1.35:1;e.rage=sp>1;
 if(e.y<e.ty){e.y+=70*dt;return;}
 e.t2=(e.t2||0)+dt;e.ft-=dt;
 switch(e.mk){
 case 'gunship':
  e.x=W/2+Math.sin(e.t*0.8)*(W/2-80);e.y=e.ty+Math.sin(e.t*1.7)*14;
  if(e.ft<=0){e.ft=0.95/fr/sp;const a=aimAt(e.x,e.y),n=5+(e.rage?2:0);for(let i=0;i<n;i++)eshot(e.x,e.y+22,a+(i-(n-1)/2)*0.13,240+stage*10,{kind:'needle',col:'#ffd040',r:4});}
  e.mt=(e.mt||0)-dt;if(e.mt<=0){e.mt=4.2/sp;for(const s of[-1,1])spawnEnemy('missile',e.x+s*34,e.y+10,{vx:s*70,vy:60});}break;
 case 'core':
  e.x=W/2+Math.sin(e.t*0.5)*70;e.y=e.ty+Math.sin(e.t*1.2)*10;
  if(e.ft<=0){e.ft=0.12/sp;for(let i=0;i<3;i++)eshot(e.x,e.y,e.t*1.6+i*TAU/3,150+stage*6,{col:'#ff4adf',r:5});}
  e.mt=(e.mt||0)-dt;if(e.mt<=0){e.mt=3.6/sp;for(let i=0;i<22;i++)eshot(e.x,e.y,i*TAU/22+e.t,130+stage*6,{col:'#5ae0ff',r:6});}break;
 case 'siege':
  e.x=W/2+Math.sin(e.t*0.4)*(W/2-100);e.y=e.ty+Math.sin(e.t*0.9)*8;
  if(e.ft<=0){e.ft=1.5/fr/sp;const a=aimAt(e.x,e.y);for(const o of[-0.2,0,0.2])eshot(e.x+Math.cos(a)*30,e.y+Math.sin(a)*30,a+o,200+stage*8,{col:'#ff8a3a',r:7});}
  e.mt=(e.mt||0)-dt;if(e.mt<=0){e.mt=3.4/sp;for(let i=0;i<12;i++)eshot(e.x,e.y,i*TAU/12+e.t,125+stage*5,{col:'#ffcc5a',r:6});}break;
 case 'walker':
  e.x=W/2+Math.sin(e.t*0.55)*(W/2-90);e.y=e.ty+Math.abs(Math.sin(e.t*2.2))*-12;
  e.mt=(e.mt||0)-dt;if(e.mt<=0){e.mt=1.5/sp;shake=Math.max(shake,5);sfx('boom');ringFx(e.x,e.y+30,90,'#ffffff',0.4);for(let i=0;i<14;i++)eshot(e.x,e.y+30,i*TAU/14+e.t,150+stage*6,{col:'#ff9a5a',r:6});}
  if(e.ft<=0){e.ft=0.55/sp;const a=aimAt(e.x,e.y);for(const o of[-0.06,0.06])eshot(e.x,e.y+10,a+o,260+stage*10,{kind:'needle',col:'#ffd040',r:4});}break;
 }
}
function drawMini(c,e,t){
 const s=ESK[curTheme().id]||ESK.city,fl=e.frz>0;c.save();c.lineJoin='round';c.lineWidth=1.5;c.strokeStyle='#05060c';
 if(e.rage){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.3+Math.sin(t*10)*.1;glowDot(c,0,0,80,'#ff3030');c.restore();}
 const a=s.hv,b=s.hvd,l=s.hvs;
 if(e.mk==='gunship'){
  c.save();c.rotate(t*30);c.globalAlpha=.4;c.fillStyle='#ddd';c.fillRect(-52,-3,104,6);c.rotate(Math.PI/2);c.fillRect(-52,-3,104,6);c.restore();
  mpoly(c,[[-6,-20],[-30,-6],[-34,10],[-8,14]],b);mpoly(c,[[-16,-8],[-44,4],[-40,10],[-14,4]],a);
  c.beginPath();c.ellipse(0,0,15,28,0,0,TAU);c.fillStyle=a;c.fill();c.stroke();poly(c,[[-8,-18],[8,-18],[6,-4],[-6,-4]],'#1a2030');
  poly(c,[[-4,24],[4,24],[2,40],[-2,40]],b);mpoly(c,[[-12,16],[-20,22],[-14,26]],l,false);
  c.globalCompositeOperation='lighter';glowDot(c,0,-12,7,s.meye);glowDot(c,-30,10,5,s.fl);glowDot(c,30,10,5,s.fl);
 }else if(e.mk==='core'){
  for(let i=0;i<4;i++){c.save();c.rotate(t*0.9+i*TAU/4);poly(c,[[-6,-44],[6,-44],[8,-30],[-8,-30]],b);poly(c,[[-4,-48],[4,-48],[3,-58],[-3,-58]],l);c.globalCompositeOperation='lighter';glowDot(c,0,-58,5,s.meye);c.restore();}
  c.beginPath();c.arc(0,0,30,0,TAU);c.fillStyle=b;c.fill();c.stroke();c.beginPath();c.arc(0,0,22,0,TAU);c.fillStyle=a;c.fill();c.stroke();
  c.save();c.rotate(-t*1.4);c.strokeStyle=l;c.lineWidth=3;c.beginPath();c.arc(0,0,26,0,Math.PI*1.5);c.stroke();c.restore();
  c.globalCompositeOperation='lighter';glowDot(c,0,0,18+Math.sin(t*8)*3,s.meye);glowDot(c,0,0,8,'#fff');
 }else if(e.mk==='siege'){
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(8,14,48,34,0,0,TAU);c.fill();
  c.fillStyle='#16191f';c.fillRect(-46,-30,16,66);c.fillRect(30,-30,16,66);c.fillStyle='#3a3f4a';for(let i=0;i<9;i++){const y=-28+((i*8+t*40)%66);c.fillRect(-46,y,16,2);c.fillRect(30,y,16,2);}
  poly(c,[[-32,-28],[32,-28],[38,24],[0,34],[-38,24]],a);poly(c,[[-24,-18],[24,-18],[28,14],[0,22],[-28,14]],b);
  c.save();c.translate(0,0);const aa=Math.atan2(P.y-e.y,P.x-e.x);c.rotate(aa-Math.PI/2);
  poly(c,[[-6,0],[6,0],[5,40],[-5,40]],'#1d2027');poly(c,[[-16,-2],[-10,-2],[-9,30],[-14,30]],'#1d2027');poly(c,[[10,-2],[16,-2],[14,30],[9,30]],'#1d2027');c.restore();
  c.beginPath();c.arc(0,0,16,0,TAU);c.fillStyle=l;c.fill();c.stroke();c.globalCompositeOperation='lighter';glowDot(c,0,0,9,s.meye);
 }else{ // walker
  const sw=Math.sin(t*4.4)*8;
  mpoly(c,[[-8,10],[-30,26+sw],[-26,34+sw],[-4,22]],b);mpoly(c,[[-26,30+sw],[-34,50+sw],[-20,50+sw],[-18,32+sw]],a);mpoly(c,[[-34,50+sw],[-38,56+sw],[-18,56+sw]],l);
  poly(c,[[-24,-26],[24,-26],[30,6],[0,18],[-30,6]],a);poly(c,[[-16,-20],[16,-20],[20,2],[0,10],[-20,2]],b);
  mpoly(c,[[-24,-24],[-44,-18],[-48,6],[-30,4]],l);mpoly(c,[[-44,-12],[-52,6],[-46,22],[-38,8]],b);
  poly(c,[[-10,-40],[10,-40],[12,-26],[-12,-26]],a);poly(c,[[-7,-36],[7,-36],[7,-30],[-7,-30]],'#101420',false);
  c.globalCompositeOperation='lighter';glowDot(c,0,-33,7,s.meye);glowDot(c,0,-8,10,s.fl);
 }
 c.restore();
}

/* ================== NEW ENEMY DRAWINGS ================== */
const drawGround0=drawGround;
function drawGround2(e){
 const th=curTheme(),gc=th.gcol||'#5a6378',gd=th.gdk||'#2a2f3c',rc=(e.recoil>0?e.recoil:0)*4;
 ctx.save();ctx.translate(e.x,e.y);ctx.lineWidth=1;ctx.strokeStyle='rgba(0,0,0,.6)';
 ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(6,8,e.r*1.1,e.r*0.95,0,0,TAU);ctx.fill();
 switch(e.type){
 case 'aa':
  octo(ctx,e.r,gd);octo(ctx,e.r*0.74,gc);ctx.rotate(e.ang);
  for(const[ox,oy]of[[-6,-7],[-6,7],[6,-7],[6,7]]){ctx.fillStyle='#1d2027';ctx.fillRect(ox-1,oy-2.2,18-rc,4.4);ctx.fillStyle='#4a5060';ctx.fillRect(ox+14-rc,oy-2.8,3,5.6);}
  ctx.beginPath();ctx.arc(0,0,8,0,TAU);ctx.fillStyle=gd;ctx.fill();ctx.stroke();ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,5,'#ffe14a');break;
 case 'artillery':{const o=(e.t*40)%6;ctx.save();if(e.vx<0)ctx.rotate(Math.PI);
  ctx.fillStyle='#16191f';ctx.fillRect(-20,-15,40,6);ctx.fillRect(-20,9,40,6);ctx.fillStyle='#3a3f4a';for(let i=-20+o;i<20;i+=6){ctx.fillRect(i,-15,2,6);ctx.fillRect(i,9,2,6);}
  ctx.fillStyle=gc;ctx.fillRect(-18,-9,36,18);ctx.strokeRect(-18,-9,36,18);ctx.restore();
  ctx.rotate(e.ang);ctx.fillStyle=gd;ctx.fillRect(-12,-9,16,18);ctx.strokeRect(-12,-9,16,18);for(const yy of[-6,0,6]){ctx.fillStyle='#111';ctx.fillRect(3-rc,yy-2,17,4);ctx.fillStyle='#ff9a3a';ctx.fillRect(18-rc,yy-1.4,3,2.8);}break;}
 case 'boat':{const dir=e.vx<0?-1:1;ctx.save();ctx.scale(dir,1);
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.moveTo(-30,0);ctx.lineTo(-64,-9);ctx.lineTo(-64,9);ctx.closePath();ctx.fill();
  poly(ctx,[[-30,-11],[22,-12],[36,0],[22,12],[-30,11]],gc);poly(ctx,[[-24,-7],[16,-8],[26,0],[16,8],[-24,7]],gd);poly(ctx,[[-16,-6],[2,-6],[2,6],[-16,6]],'#8a93a4');
  ctx.restore();ctx.rotate(e.ang);ctx.fillStyle='#1d2027';ctx.fillRect(2-rc,-2.5,20,5);ctx.beginPath();ctx.arc(0,0,7,0,TAU);ctx.fillStyle=gd;ctx.fill();ctx.stroke();break;}
 case 'spore':{const p=1+Math.sin(e.t*5)*0.08;ctx.scale(p,p);blob(ctx,0,0,e.r,gd);blob(ctx,-1,-1,e.r*0.78,gc);
  for(let i=0;i<5;i++){const a=i*TAU/5+e.t*0.4;ctx.fillStyle='#3a1a46';ctx.beginPath();ctx.moveTo(Math.cos(a-.2)*e.r*0.7,Math.sin(a-.2)*e.r*0.7);ctx.lineTo(Math.cos(a)*e.r*1.25,Math.sin(a)*e.r*1.25);ctx.lineTo(Math.cos(a+.2)*e.r*0.7,Math.sin(a+.2)*e.r*0.7);ctx.fill();}
  ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,e.r*0.7,'#7aff6a');glowDot(ctx,0,0,e.r*0.3,'#fff');break;}
 case 'htank':{ctx.rotate(Math.sin(e.t*2.2+e.phase)*0.15);
  poly(ctx,[[-17,-13],[17,-13],[21,0],[17,13],[-17,13],[-21,0]],gc);poly(ctx,[[-12,-9],[12,-9],[15,0],[12,9],[-12,9],[-15,0]],gd);
  ctx.globalCompositeOperation='lighter';ctx.fillStyle='#2ff6ff';ctx.fillRect(-18,-14,36,1.6);ctx.fillRect(-18,12.4,36,1.6);glowDot(ctx,-14,0,5,'#2ff6ff');glowDot(ctx,14,0,5,'#2ff6ff');ctx.globalCompositeOperation='source-over';
  ctx.rotate(e.ang-Math.sin(e.t*2.2+e.phase)*0.15);ctx.fillStyle='#1d2027';ctx.fillRect(2-rc,-2.5,19,5);ctx.beginPath();ctx.arc(0,0,7.5,0,TAU);ctx.fillStyle=gd;ctx.fill();ctx.stroke();break;}
 case 'sniper':
  ctx.fillStyle=gd;ctx.beginPath();ctx.arc(0,0,e.r,0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle=gc;ctx.beginPath();ctx.arc(0,0,e.r*0.72,0,TAU);ctx.fill();ctx.stroke();
  ctx.rotate(e.ang);ctx.fillStyle='#1d2027';ctx.fillRect(2-rc,-2,32,4);ctx.fillRect(28-rc,-3,5,6);ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,4+(e.chg>0?6:0),'#ff2a5a');
  if(e.chg>0){ctx.strokeStyle=`rgba(255,40,90,${0.3+(1-e.chg)*0.6})`;ctx.lineWidth=1+(1-e.chg)*2;ctx.beginPath();ctx.moveTo(30,0);ctx.lineTo(1400,0);ctx.stroke();}break;
 }
 ctx.restore();
 if(e.flash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;glowDot(ctx,e.x,e.y,e.r*1.3,'#fff');ctx.restore();}
 if(e.frz>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.5;glowDot(ctx,e.x,e.y,e.r*1.5,'#9fe8ff');ctx.restore();}
 if(e.hp<e.maxHp&&e.maxHp>12){ctx.fillStyle='#300';ctx.fillRect(e.x-18,e.y-e.r-10,36,3);ctx.fillStyle='#ff4a6a';ctx.fillRect(e.x-18,e.y-e.r-10,36*Math.max(0,e.hp)/e.maxHp,3);}
}
const NEWG={aa:1,artillery:1,boat:1,spore:1,htank:1,sniper:1};
drawGround=function(e){
 const k=projK(e.y);ctx.save();ctx.translate(e.x,e.y);ctx.scale(k,k);ctx.translate(-e.x,-e.y);
 if(NEWG[e.type])drawGround2(e);else drawGround0(e);ctx.restore();
};
const drawAir0=drawAir;
drawAir=function(e){
 const t=e.type;
 if(t==='bomber'||t==='kamikaze'||t==='lancer'||t==='mini'){
  const s=ESK[curTheme().id]||ESK.city;ctx.save();ctx.translate(e.x,e.y);ctx.lineWidth=1;ctx.strokeStyle='#0a0d18';ctx.lineJoin='round';
  if(t==='bomber'){ctx.rotate(e.vx>0?Math.PI/2:-Math.PI/2);ctx.scale(1.15,1.15);
   ctx.globalCompositeOperation='lighter';flame(ctx,-12,-14,4,-14,s.fl);flame(ctx,12,-14,4,-14,s.fl);ctx.globalCompositeOperation='source-over';
   poly(ctx,[[0,26],[-6,10],[-30,6],[-32,-4],[-8,-8],[-6,-20],[6,-20],[8,-8],[32,-4],[30,6],[6,10]],s.hv);poly(ctx,[[-26,2],[-8,0],[-8,-4],[-28,-2]],s.hvd,false);poly(ctx,[[26,2],[8,0],[8,-4],[28,-2]],s.hvd,false);
   poly(ctx,[[-4,16],[4,16],[3,2],[-3,2]],s.hvs);ctx.fillStyle=s.hvd;ctx.fillRect(-4,-14,8,10);ctx.globalCompositeOperation='lighter';glowDot(ctx,0,10,4,s.meye);}
  else if(t==='kamikaze'){ctx.rotate(Math.atan2(e.vy,e.vx)-Math.PI/2);const warn=e.lock>0.3&&e.lock<0.9;
   ctx.globalCompositeOperation='lighter';flame(ctx,0,-10,4,-16,'#ff8a3a');ctx.globalCompositeOperation='source-over';
   poly(ctx,[[0,16],[-9,-2],[-13,-10],[-4,-6],[0,-12],[4,-6],[13,-10],[9,-2]],s.dr);poly(ctx,[[0,12],[-4,0],[4,0]],s.dk,false);
   ctx.globalCompositeOperation='lighter';glowDot(ctx,0,4,warn?9+Math.sin(e.t*40)*3:5,warn?'#ff2a2a':s.eye);}
  else if(t==='lancer'){ctx.globalCompositeOperation='lighter';flame(ctx,0,-18,4,-18,s.fl);ctx.globalCompositeOperation='source-over';
   poly(ctx,[[0,26],[-5,8],[-16,-4],[-14,-14],[-4,-8],[-3,-18],[3,-18],[4,-8],[14,-14],[16,-4],[5,8]],s.fi);poly(ctx,[[0,28],[-2,14],[2,14]],s.dk,false);
   ctx.globalCompositeOperation='lighter';glowDot(ctx,0,18,e.chg>0?9+(1-e.chg)*6:4,'#ff2a5a');}
  else drawMini(ctx,e,e.t);
  if(e.flash>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;glowDot(ctx,0,0,e.r*1.3,'#fff');}
  ctx.restore();
  if(t==='lancer'&&e.chg>0){ctx.save();ctx.strokeStyle=`rgba(255,40,90,${0.25+(1-e.chg)*0.6})`;ctx.lineWidth=1+(1-e.chg)*2;ctx.setLineDash([8,6]);ctx.beginPath();ctx.moveTo(e.x,e.y+14);ctx.lineTo(e.x+Math.cos(e.aimA)*1400,e.y+14+Math.sin(e.aimA)*1400);ctx.stroke();ctx.restore();}
  if(t==='mini'||(t==='bomber'&&e.hp<e.maxHp)){const bw=t==='mini'?90:44,by=e.y-e.r-(t==='mini'?26:16);
   ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(e.x-bw/2-1,by-1,bw+2,t==='mini'?7:5);ctx.fillStyle=e.rage?'#ff3a4a':'#ff9a4a';ctx.fillRect(e.x-bw/2,by,bw*Math.max(0,e.hp)/e.maxHp,t==='mini'?5:3);
   if(t==='mini'){ctx.font='700 9px '+FD;ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillStyle='#ffd0a0';ctx.fillText('☠ '+e.name,e.x,by-2);}}
  return;
 }
 drawAir0(e);
};

/* ================== SIX NEW BOSSES ================== */
function bossGaia(c,b,t){const {col,dk,lt}=bossCols(b),eye=b.rage?'#ff3a2a':'#7aff6a';
 for(let i=0;i<7;i++){const x=(i-3)*22,w=Math.sin(t*2+i)*8;c.strokeStyle='#1d5a26';c.lineWidth=6;c.beginPath();c.moveTo(x,20);c.quadraticCurveTo(x+w,60,x+w*1.6,92);c.stroke();c.strokeStyle='#3aa04a';c.lineWidth=2;c.stroke();}c.lineWidth=1.5;c.strokeStyle='#05060c';
 for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);const sw=Math.sin(t*1.3+s)*4;
  poly(c,[[-34,-30],[-62,-34],[-76,-6],[-66,26+sw],[-40,20]],col);poly(c,[[-48,-26],[-62,-28],[-68,-8],[-52,-6]],lt);
  poly(c,[[-62,22+sw],[-84,34+sw],[-86,66+sw],[-60,72+sw],[-48,50+sw]],dk);poly(c,[[-62,26+sw],[-76,36+sw],[-76,58+sw],[-62,62+sw]],col);
  for(let i=0;i<3;i++)poly(c,[[-82+i*8,66+sw],[-78+i*8,66+sw],[-76+i*8,80+sw],[-80+i*8,80+sw]],lt);
  c.restore();}
 poly(c,[[-34,-44],[34,-44],[52,-8],[40,34],[0,46],[-40,34],[-52,-8]],col);poly(c,[[-24,-36],[24,-36],[38,-6],[28,24],[0,34],[-28,24],[-38,-6]],dk);
 for(let i=0;i<6;i++){c.fillStyle='rgba(60,150,60,.7)';c.beginPath();c.arc(-30+i*12,-30+((i*17)%50),5+(i%3)*2,0,TAU);c.fill();}
 c.globalCompositeOperation='lighter';glowDot(c,0,2,18+Math.sin(t*5)*3,eye);glowDot(c,0,2,8,'#fff');c.globalCompositeOperation='source-over';
 poly(c,[[-20,-66],[20,-66],[24,-44],[-24,-44]],col);poly(c,[[-14,-60],[14,-60],[14,-52],[-14,-52]],'#0a1408',false);
 for(const x of[-14,0,14]){poly(c,[[x-5,-66],[x+5,-66],[x+(x||1)*0.5,-84],[x,-68]],'#3aa04a');}
 c.globalCompositeOperation='lighter';glowDot(c,-8,-56,5,eye);glowDot(c,8,-56,5,eye);c.globalCompositeOperation='source-over';}
function bossCarrier(c,b,t){const {col,dk,lt}=bossCols(b);
 c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(-34,70);c.quadraticCurveTo(-52,110,-30,140);c.lineTo(0,100);c.lineTo(30,140);c.quadraticCurveTo(52,110,34,70);c.fill();
 poly(c,[[0,98],[-22,64],[-38,-20],[-34,-70],[34,-70],[38,-20],[22,64]],'#aab4c4');poly(c,[[0,90],[-18,60],[-32,-18],[-28,-62],[28,-62],[32,-18],[18,60]],col);
 poly(c,[[-24,-50],[24,-50],[26,20],[-26,20]],'#4a5262');c.strokeStyle='#e8e8e8';c.lineWidth=2;c.setLineDash([8,6]);c.beginPath();c.moveTo(0,-48);c.lineTo(0,18);c.stroke();c.setLineDash([]);c.lineWidth=1.5;c.strokeStyle='#05060c';
 poly(c,[[-30,-4],[-48,-2],[-50,28],[-30,30]],dk);poly(c,[[30,-4],[48,-2],[50,28],[30,30]],dk);
 for(const[x,y,sz]of[[-24,50,12],[24,50,12],[0,30,14],[-30,-40,11],[30,-40,11]]){c.fillStyle=dk;c.beginPath();c.arc(x,y,sz,0,TAU);c.fill();c.stroke();c.fillStyle=lt;c.beginPath();c.arc(x,y,sz*0.6,0,TAU);c.fill();c.fillStyle='#1d2027';c.fillRect(x-2.5,y,5,sz+14);}
 poly(c,[[-12,-30],[12,-30],[10,-6],[-10,-6]],lt);c.save();c.translate(0,-18);c.rotate(t*2);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(-9,0);c.lineTo(9,0);c.stroke();c.restore();
 c.globalCompositeOperation='lighter';glowDot(c,0,-18,6,b.rage?'#ff2a2a':'#5af0ff');for(const x of[-22,22])flame(c,x,-70,7,-24-Math.sin(t*40+x)*5,'#7ad7ff');c.globalCompositeOperation='source-over';}
function bossOvermind(c,b,t){const {col,dk,lt}=bossCols(b),ec=b.rage?'#ff3030':'#2ff6ff';
 for(let i=0;i<3;i++){c.save();c.rotate(t*(0.6+i*0.3)*(i%2?-1:1));c.strokeStyle=['#2ff6ff','#ff2fd0','#7a6aff'][i];c.lineWidth=5-i;c.globalAlpha=.85;c.beginPath();c.arc(0,0,70+i*16,0.2,Math.PI*1.5-i*0.2);c.stroke();c.restore();}
 c.globalAlpha=1;c.lineWidth=1.5;c.strokeStyle='#05060c';
 for(let i=0;i<5;i++){const a=t*1.1+i*TAU/5,x=Math.cos(a)*92,y=Math.sin(a)*52;c.save();c.translate(x,y);c.rotate(a);poly(c,[[-9,-9],[9,-9],[9,9],[-9,9]],dk);c.strokeStyle=ec;c.strokeRect(-6,-6,12,12);c.restore();c.strokeStyle='#05060c';}
 c.beginPath();c.arc(0,0,50,0,TAU);c.fillStyle=dk;c.fill();c.stroke();c.beginPath();c.arc(0,0,42,0,TAU);c.fillStyle=col;c.fill();c.stroke();
 for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8+t*0.2);poly(c,[[-5,-42],[5,-42],[7,-30],[-7,-30]],lt);c.restore();}
 const px=clamp((P?P.x-b.x:0)*0.05,-9,9),py=clamp((P?P.y-b.y:60)*0.04,-5,9);
 c.beginPath();c.arc(0,0,28,0,TAU);c.fillStyle='#0a0f26';c.fill();c.stroke();c.globalCompositeOperation='lighter';glowDot(c,px,py,24+Math.sin(t*6)*2,ec);glowDot(c,px,py,10,'#fff');c.globalCompositeOperation='source-over';
 c.fillStyle='#000';c.beginPath();c.ellipse(px,py,4,12,0,0,TAU);c.fill();}
function bossTyrant(c,b,t){const {col,dk,lt}=bossCols(b),fl=Math.sin(t*3)*6,ec=b.rage?'#ff3a2a':'#ffe14a';
 for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);
  for(let i=0;i<6;i++){const a=-0.25+i*0.2,L=70+i*6;c.save();c.rotate(a+fl*0.01);poly(c,[[-24,-6],[-24-L,-14-i*3],[-24-L-8,0],[-24-L+4,12],[-24,10]],i%2?col:dk);c.restore();}
  c.globalCompositeOperation='lighter';c.strokeStyle='#bcd0ff';c.lineWidth=2;c.beginPath();c.moveTo(-100,-8+fl);for(let k=1;k<5;k++)c.lineTo(-100+k*16,-8+fl+Math.sin(t*30+k*2+s)*7);c.stroke();glowDot(c,-104,-6+fl,9,'#9aaeff');c.globalCompositeOperation='source-over';c.lineWidth=1.5;c.strokeStyle='#05060c';
  c.restore();}
 poly(c,[[-22,-34],[22,-34],[26,0],[14,40],[0,52],[-14,40],[-26,0]],col);poly(c,[[-14,-26],[14,-26],[16,0],[8,28],[0,38],[-8,28],[-16,0]],dk);
 poly(c,[[-16,-56],[16,-56],[20,-34],[-20,-34]],lt);poly(c,[[-7,-44],[7,-44],[0,-20]],'#ffcc2a');
 for(const x of[-10,0,10])poly(c,[[x-4,-56],[x+4,-56],[x+(x||2),-76],[x,-58]],'#ffe14a');
 c.globalCompositeOperation='lighter';glowDot(c,-8,-48,5,ec);glowDot(c,8,-48,5,ec);glowDot(c,0,8,12+Math.sin(t*9)*3,'#7aa0ff');c.globalCompositeOperation='source-over';}
function bossWarden(c,b,t){const {col,dk,lt}=bossCols(b),ec=b.rage?'#ff2020':'#ff4a3a';
 for(let i=0;i<5;i++){c.strokeStyle='#3a4254';c.lineWidth=3;c.beginPath();c.moveTo((i-2)*14,30);c.quadraticCurveTo((i-2)*20+Math.sin(t*2+i)*8,60,(i-2)*24,86);c.stroke();}c.lineWidth=1.5;c.strokeStyle='#05060c';
 for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);
  poly(c,[[-34,-36],[-66,-40],[-78,-12],[-60,6],[-38,-4]],lt);poly(c,[[-48,-36],[-70,-30],[-72,-14],[-52,-12]],col);
  poly(c,[[-56,0],[-70,8],[-68,44],[-50,46]],dk);poly(c,[[-62,40],[-76,46],[-66,66],[-52,60]],lt);c.restore();}
 poly(c,[[-30,-42],[30,-42],[40,-6],[28,32],[0,42],[-28,32],[-40,-6]],lt);poly(c,[[-22,-34],[22,-34],[30,-6],[20,22],[0,30],[-20,22],[-30,-6]],col);
 poly(c,[[-14,-24],[14,-24],[16,-6],[0,4],[-16,-6]],dk);poly(c,[[-46,-52],[-30,-52],[-28,-38],[-46,-38]],dk);
 c.save();c.translate(44,-20);poly(c,[[-6,-30],[6,-30],[8,40],[-8,40]],'#2a3040');poly(c,[[-4,36],[4,36],[3,66],[-3,66]],'#9aa3b5');c.globalCompositeOperation='lighter';glowDot(c,0,66,6+Math.sin(t*12)*2,'#7ad7ff');c.restore();
 poly(c,[[-16,-66],[16,-66],[20,-42],[-20,-42]],lt);poly(c,[[-12,-58],[12,-58],[12,-50],[-12,-50]],'#1a0a0a',false);poly(c,[[0,-66],[0,-80],[4,-66]],'#cfd6e4');
 c.globalCompositeOperation='lighter';glowDot(c,0,-54,7,ec);c.fillStyle=ec;c.fillRect(-11,-56,22,3);c.globalCompositeOperation='source-over';}
function bossMatriarch(c,b,t){const {col,dk,lt}=bossCols(b),ec=b.rage?'#ff3030':'#7aff6a',pl=1+Math.sin(t*4)*0.04;
 for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);const f=Math.sin(t*25)*0.06;c.globalAlpha=.55;c.rotate(f);poly(c,[[-14,-20],[-90,-50],[-96,-10],[-70,18],[-20,6]],'#d8a0ff',false);c.strokeStyle='#8a4ab0';c.lineWidth=1;for(let i=1;i<5;i++){c.beginPath();c.moveTo(-14,-14);c.lineTo(-30-i*14,-40+i*8);c.stroke();}c.restore();}
 c.globalAlpha=1;c.lineWidth=1.5;c.strokeStyle='#05060c';
 for(let s=-1;s<=1;s+=2)for(let i=0;i<3;i++){const sw=Math.sin(t*3+i+s)*5;c.strokeStyle='#1a0a22';c.lineWidth=5;c.beginPath();c.moveTo(s*14,-10+i*16);c.lineTo(s*(48+i*8),10+i*16+sw);c.lineTo(s*(56+i*10),44+i*16+sw);c.stroke();c.lineWidth=1.5;c.strokeStyle='#05060c';}
 c.save();c.scale(pl,pl);c.beginPath();c.ellipse(0,-52,40,34,0,0,TAU);c.fillStyle=dk;c.fill();c.stroke();c.beginPath();c.ellipse(0,-52,32,26,0,0,TAU);c.fillStyle='#3a1a44';c.fill();
 for(let i=0;i<7;i++){const a=i*0.9+t*0.5,x=Math.cos(a)*16,y=-52+Math.sin(a)*12;c.globalCompositeOperation='lighter';glowDot(c,x,y,8,ec);}c.globalCompositeOperation='source-over';c.restore();
 poly(c,[[-20,-26],[20,-26],[26,6],[14,30],[-14,30],[-26,6]],col);for(let i=0;i<4;i++)poly(c,[[-18,-20+i*10],[18,-20+i*10],[18,-14+i*10],[-18,-14+i*10]],i%2?dk:lt,false);
 poly(c,[[-18,28],[18,28],[14,54],[0,64],[-14,54]],lt);
 for(const s of[-1,1]){poly(c,[[s*6,50],[s*22,64],[s*30,92],[s*18,76],[s*8,62]],'#e0d0b0');poly(c,[[s*12,56],[s*20,70],[s*14,66]],'#fff',false);}
 c.globalCompositeOperation='lighter';glowDot(c,-9,38,5,ec);glowDot(c,9,38,5,ec);c.globalCompositeOperation='source-over';}
const BOSSDRAW={city:bossTitan,orbit:bossFortress,desert:bossWorm,ice:bossKraken,lava:bossDragon,nebula:bossEmpress,jungle:bossGaia,ocean:bossCarrier,cyber:bossOvermind,storm:bossTyrant,moon:bossWarden,hive:bossMatriarch};
const BOSSMOVE={city:'MISSILE SALVO',orbit:'ORBITAL LASER',desert:'SANDSTORM',ice:'BLIZZARD',lava:'DRAGON BREATH',nebula:'VOID JUDGEMENT',jungle:'ROOT SLAM',ocean:'NAVAL BARRAGE',cyber:'DATA STORM',storm:'THUNDERFALL',moon:'RAILGUN',hive:'BROOD SWARM'};
/* strike zones (telegraphed vertical / horizontal beams) */
let strikes=[];
function addStrike(o){strikes.push(Object.assign({t:0,warn:0.9,dur:0.45,w:50,dir:'v',col:'#ff3a5a'},o));}
function strikesUpdate(dt){
 for(const s of strikes){s.t+=dt;
  if(P&&P.alive&&s.t>s.warn&&s.t<s.warn+s.dur){const hit=s.dir==='v'?Math.abs(P.x-s.x)<s.w/2+4:Math.abs(P.y-s.y)<s.w/2+4;if(hit)hurtPlayer(1);}
  if(s.t>s.warn&&!s.fired){s.fired=1;shake=Math.max(shake,6);sfx('zap');}}
 strikes=strikes.filter(s=>s.t<s.warn+s.dur);
}
function drawStrikes(){
 if(!strikes.length)return;ctx.save();ctx.globalCompositeOperation='lighter';
 for(const s of strikes){const on=s.t>s.warn,a=on?Math.max(0,1-(s.t-s.warn)/s.dur):0.25+0.3*Math.sin(s.t*30);
  const x=s.dir==='v'?s.x-s.w/2:0,y=s.dir==='v'?0:s.y-s.w/2,w=s.dir==='v'?s.w:W,h=s.dir==='v'?H:s.w;
  if(!on){ctx.fillStyle=s.col;ctx.globalAlpha=a;ctx.fillRect(s.dir==='v'?s.x-1.5:0,s.dir==='v'?0:s.y-1.5,s.dir==='v'?3:W,s.dir==='v'?H:3);}
  else{const g=s.dir==='v'?ctx.createLinearGradient(x,0,x+w,0):ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,s.col);g.addColorStop(1,'rgba(0,0,0,0)');
   ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.fillStyle='#fff';ctx.globalAlpha=a*0.9;ctx.fillRect(s.dir==='v'?s.x-s.w*0.12:0,s.dir==='v'?0:s.y-s.w*0.12,s.dir==='v'?s.w*0.24:W,s.dir==='v'?H:s.w*0.24);}}
 ctx.restore();
}
function eWall(gapX,gapW,spd,col,y0){for(let x=14;x<=W-14;x+=26){if(Math.abs(x-gapX)<gapW/2)continue;eshot(x,y0,Math.PI/2,spd,{r:7,col});}}

/* ---------- boss ---------- */
function spawnBoss(){
 const hp=380*(1+0.7*(stage-1)+0.045*(stage-1)*(stage-1));
 const th=curTheme(),loop=Math.floor((stage-1)/THEMES.length);
 boss={kind:th.id,x:W/2,y:-120,ty:170,hp,maxHp:hp,r:58,t:0,pat:0,patT:0,ft:0,ang:0,flash:0,hue:(th.hue+loop*40)%360,rage:false,name:th.boss+(loop?' MK-'+(loop+1):'')};
}
function bossMove(k){return BOSSMOVE[k]||'OVERDRIVE';}
function drawBossLaser(b){const L=b.lz;if(!L)return;const ox=b.x,oy=b.y+20;ctx.save();ctx.globalCompositeOperation='lighter';
 for(const a of L.two?[L.a,Math.PI-L.a]:[L.a]){ctx.save();ctx.translate(ox,oy);ctx.rotate(a);
  if(L.t<0.8){ctx.globalAlpha=0.45+Math.sin(L.t*40)*0.3;ctx.fillStyle='#ff3a5a';ctx.fillRect(0,-1,1400,2);}
  else{const w=14+Math.sin(gameT*50)*2,g=ctx.createLinearGradient(0,-w,0,w);g.addColorStop(0,'rgba(255,0,60,0)');g.addColorStop(.5,'#ff2a6a');g.addColorStop(1,'rgba(255,0,60,0)');ctx.fillStyle=g;ctx.fillRect(0,-w,1400,w*2);ctx.fillStyle='#fff';ctx.fillRect(0,-w*0.25,1400,w*0.5);glowDot(ctx,0,0,32,'#ff2a6a');}
  ctx.restore();}
 ctx.restore();}
function updateBoss(dt){
 const b=boss;if(b.frz>0){b.frz-=dt;return;}b.t+=dt;if(b.flash>0)b.flash-=dt;
 if(b.y<b.ty){b.y+=70*dt;return;}
 const depth=Math.max(0,stage-1),frac=b.hp/b.maxHp;
 b.x=W/2+Math.sin(b.t*(0.45+depth*0.01))*(W/2-85);b.y=b.ty+Math.sin(b.t*0.9)*20;
 b.rage=frac<(stage>=5?0.6:0.5);b.fury=frac<0.25&&stage>=3;
 const sp=(b.rage?1.35:1)*(b.fury?1.2:1)*(1+Math.min(0.5,depth*0.035)),lv=Math.min(2.2,1+depth*0.09);
 if(b.lz){const L=b.lz;L.t+=dt;const k=clamp((L.t-0.8)/(L.dur-0.8),0,1);L.a=L.a0+(L.a1-L.a0)*k;
  if(L.t>0.8&&P.alive)for(const a of L.two?[L.a,Math.PI-L.a]:[L.a]){const dx=P.x-b.x,dy=P.y-(b.y+20),al=dx*Math.cos(a)+dy*Math.sin(a),pd=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(al>0&&pd<13)hurtPlayer(1);}
  if(L.t>=L.dur)b.lz=null;}
 if(b.rail){const R=b.rail;R.t-=dt;if(R.t>0.3)R.a=aimAt(b.x,b.y+20);
  if(R.t<=0){sfx('mega');shake=Math.max(shake,8);for(let i=0;i<R.n;i++)eshot(b.x,b.y+20,R.a+(i-(R.n-1)/2)*0.08,Math.min(760,560*lv),{kind:'needle',col:'#ff6a4a',r:8});
   if(enemies.length<8)for(const s of[-1,1])spawnEnemy('kamikaze',b.x+s*50,b.y+30,{vy:120,lock:0});b.rail=null;}}
 const per=Math.max(3.4,5.5-depth*0.18),npat=5+(stage>=4?1:0)+(stage>=7?1:0);
 b.patT+=dt;if(b.patT>per){b.patT=0;b.pat=(b.pat+1)%npat;b.ft=0.6;if(b.pat===4){banner={text:bossMove(b.kind),sub:'⚠ ท่าไม้ตายบอส!',t:1.4,dur:1.4};sfx('warn');}}
 if(stage>=6){b.mT=(b.mT||6)-dt;if(b.mT<=0){b.mT=Math.max(5,11-stage*0.3);if(enemies.length<9)for(let i=0;i<2+(b.rage?1:0);i++)spawnEnemy('fighter',b.x+(i-1)*40,b.y+30,{vx:(i-1)*120,vy:240,ft:0.4});}}
 if(b.fury){b.fuT=(b.fuT||0)-dt;if(b.fuT<=0){b.fuT=2.6;const a=aimAt(b.x,b.y);for(let i=0;i<12;i++)eshot(b.x,b.y,a+i*TAU/12,150*lv,{r:6,col:'#ff3a3a'});}}
 b.ft-=dt;if(b.ft>0)return;
 switch(b.pat){
 case 0:{b.ft=0.09/sp;const n=b.rage?4:3;for(let i=0;i<n;i++)eshot(b.x,b.y-10,b.ang+i*TAU/n,150*lv,{col:'#ff4adf'});b.ang+=0.23;break;}
 case 1:{b.ft=0.75/sp;const a=aimAt(b.x,b.y),n=b.rage?9:7;for(let i=0;i<n;i++)eshot(b.x,b.y+20,a+(i-(n-1)/2)*0.13,230*lv,{kind:'needle',col:'#ffd040',r:4});break;}
 case 2:{b.ft=1.0/sp;const n=b.rage?26:20,o=Math.random()*TAU;for(let i=0;i<n;i++)eshot(b.x,b.y,o+i*TAU/n,160*lv,{r:7,col:'#5ae0ff'});break;}
 case 3:{b.ft=0.22/sp;for(const s of[-1,1]){const cx=b.x+s*68,cy=b.y+46;eshot(cx,cy,aimAt(cx,cy)+rand(-0.06,0.06),300*lv,{kind:'needle',col:'#ff8a30',r:4});}break;}
 case 4:switch(b.kind){
  case 'orbit':case 'nebula':
   if(!b.lz){const fl=Math.random()<.5,a0=Math.PI/2-1.05,a1=Math.PI/2+1.05;b.lz={t:0,dur:2.8,a0:fl?a1:a0,a1:fl?a0:a1,a:fl?a1:a0,two:b.kind==='nebula'||b.rage};sfx('charge');}
   b.ft=1.0;if(b.kind==='nebula'){const n=b.rage?8:6,o=Math.random()*TAU;for(let i=0;i<n;i++)eshot(b.x,b.y,o+i*TAU/n,110*lv,{home:1,r:7,col:'#ff4ad8'});}
   else{const n=b.rage?16:12,o=Math.random()*TAU;for(let i=0;i<n;i++)eshot(b.x,b.y,o+i*TAU/n,130*lv,{r:6,col:'#3ad8ff'});}break;
  case 'desert':b.ft=0.13/sp;for(const s of[-1,0,1])eshot(b.x+s*40,b.y+34,Math.PI/2+s*0.38,175*lv,{wob:6,wa:120,col:'#ffcc5a',r:5});break;
  case 'ice':b.ft=0.08/sp;eshot(rand(10,W-10),-10,Math.PI/2+rand(-.06,.06),rand(160,240)*lv,{kind:'shard',col:'#bff4ff',r:5});
   if(Math.random()<0.15)eshot(b.x,b.y+30,aimAt(b.x,b.y+30),240*lv,{kind:'shard',col:'#ffffff',r:6});break;
  case 'lava':{b.ft=0.05/sp;const a=aimAt(b.x,b.y+56);eshot(b.x,b.y+56,a+rand(-0.3,0.3),rand(190,290)*lv,{kind:'fire',col:'#ff7a1a',r:6});
   if(Math.random()<0.05)eshot(rand(20,W-20),-20,Math.PI/2,90,{kind:'fire',r:12,col:'#ff4a10',g:130});break;}
  case 'jungle':{b.ft=1.15/sp;b.sigN=(b.sigN||0)+1;
   if(b.sigN%2){addStrike({x:P.x,warn:0.95,dur:0.5,w:56,col:'#7aff6a'});addStrike({x:clamp(P.x+rand(-130,130),30,W-30),warn:1.05,dur:0.5,w:56,col:'#7aff6a'});if(b.rage)addStrike({x:rand(30,W-30),warn:1.1,dur:0.5,w:56,col:'#7aff6a'});}
   else eWall(clamp(P.x+rand(-90,90),60,W-60),96,140*lv,'#7aff6a',b.y+40);break;}
  case 'ocean':{b.ft=0.07/sp;const a=Math.PI/2+Math.sin(b.t*2.4)*0.8;for(const s of[-1,1])eshot(b.x+s*66,b.y+40,a,230*lv,{col:'#ffd070',r:5});
   b.mt=(b.mt||0)-0.07/sp;if(b.mt<=0){b.mt=1.6;for(let i=0;i<(b.rage?4:3);i++)spawnEnemy('missile',b.x+(i%2?50:-50),b.y+20,{vx:(i%2?1:-1)*rand(40,120),vy:rand(20,80)});}break;}
  case 'cyber':{b.ft=1.0/sp;addStrike({x:P.x,warn:0.9,dur:0.45,w:44,col:'#2ff6ff'});addStrike({x:rand(40,W-40),warn:1.0,dur:0.45,w:44,col:'#ff2fd0'});
   if(Math.random()<0.7)addStrike({dir:'h',y:clamp(P.y+rand(-60,60),90,H-60),warn:1.1,dur:0.45,w:34,col:'#2ff6ff'});
   for(let i=0;i<8;i++)eshot(b.x,b.y,b.t+i*TAU/8,120*lv,{kind:'shard',col:'#2ff6ff',r:5});break;}
  case 'storm':{b.ft=0.9/sp;const n=b.rage?5:4;for(let i=0;i<n;i++)addStrike({x:i===0?P.x:rand(30,W-30),warn:0.8+i*0.06,dur:0.4,w:46,col:'#ffe14a'});
   for(let i=0;i<10;i++)eshot(b.x,b.y,i*TAU/10+b.t,140*lv,{kind:'needle',col:'#9aaeff',r:4});break;}
  case 'moon':if(!b.rail){b.ft=2.1/sp;b.rail={t:0.95,a:aimAt(b.x,b.y+20),n:b.rage?5:3};sfx('charge');}else b.ft=0.2;break;
  case 'hive':{b.ft=1.4/sp;if(enemies.length<12)for(let i=0;i<(b.rage?4:3);i++)spawnEnemy('kamikaze',b.x+(i-1)*36,b.y+40,{vy:130,lock:0});
   for(let i=0;i<8;i++)eshot(rand(20,W-20),-10,Math.PI/2+rand(-.15,.15),rand(100,170)*lv,{r:6,col:'#7aff6a',wob:3,wa:40});break;}
  default:{b.ft=1.5/sp;for(let i=0;i<(b.rage?6:4);i++)spawnEnemy('missile',b.x+(i%2?60:-60),b.y+10,{vx:(i%2?1:-1)*rand(60,160),vy:rand(-120,-40)});
   const a=aimAt(b.x,b.y);for(let i=-3;i<=3;i++)eshot(b.x,b.y+30,a+i*0.09,260*lv,{kind:'needle',col:'#ffd040',r:4});}
  }break;
 case 5:{b.ft=1.2/sp;const gx=clamp(P.x+rand(-110,110),60,W-60);eWall(gx,Math.max(62,88-depth*2),150*lv,'#ff9acb',b.y+44);for(let i=0;i<10;i++)eshot(b.x,b.y,i*TAU/10+b.t,125*lv,{r:6,col:'#ffd0e8'});break;}
 case 6:{b.ft=0.055/sp;for(const k of[1,-1])eshot(b.x,b.y,b.t*3*k+(k>0?0:1.2),150*lv,{r:5,col:k>0?'#ff4adf':'#5ae0ff'});
  b.aT=(b.aT||0)-0.055/sp;if(b.aT<=0){b.aT=1.0;const a=aimAt(b.x,b.y);for(let i=-3;i<=3;i++)eshot(b.x,b.y+30,a+i*0.1,280*lv,{kind:'needle',col:'#ffd040',r:4});}break;}
 }
}
function drawRail(b){const R=b.rail;if(!R)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=`rgba(255,90,60,${0.3+(1-R.t)*0.6})`;ctx.lineWidth=1+(1-R.t)*3;ctx.setLineDash([12,8]);
 ctx.beginPath();ctx.moveTo(b.x,b.y+20);ctx.lineTo(b.x+Math.cos(R.a)*1500,b.y+20+Math.sin(R.a)*1500);ctx.stroke();ctx.setLineDash([]);glowDot(ctx,b.x,b.y+20,16+(1-R.t)*20,'#ff6a4a');ctx.restore();}

/* ---------- effects ---------- */
function explode(x,y,size=1,col='#ffb040'){
 const n=Math.floor(10+size*14);
 for(let i=0;i<n;i++){const a=Math.random()*TAU,s=rand(60,260)*size;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(.3,.7),max:.7,size:rand(2,4)*Math.sqrt(size),col,kind:'spark'});}
 if(size>=0.9)for(let i=0;i<3+size*3;i++){const a=Math.random()*TAU,s=rand(80,220)*Math.sqrt(size);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(.4,.8),max:.8,size:rand(3,6),col:i%2?'#ffcf6a':'#ff6a2a',kind:'debris',rot:Math.random()*6,vr:rand(-12,12)});}
 parts.push({x,y,vx:0,vy:0,life:.4,max:.4,size:20*size,col:'#fff',kind:'ring'});
 parts.push({x,y,vx:0,vy:30,life:.35,max:.35,size:28*size,col,kind:'flash'});
 shake=Math.max(shake,4*size);
}
function addText(x,y,txt,col='#fff',size=16){texts.push({x,y,txt,col,size,life:1});}
function dropItems(x,y,coinN,big){
 for(let i=0;i<coinN;i++)items.push({x:x+rand(-12,12),y:y+rand(-12,12),vx:rand(-90,90),vy:rand(-160,-40),type:'coin',val:big&&i%4===0?5:1,t:0});
 const r=Math.random()/(1+(P&&P.m&&P.m.team?P.m.team.drop:0));
 if(big){items.push({x:x-24,y,vx:-30,vy:-80,type:'P',t:0});items.push({x:x+24,y,vx:30,vy:-80,type:'H',t:0});}
 else if(r<0.07)items.push({x,y,vx:0,vy:-60,type:'P',t:0});
 else if(r<0.095)items.push({x,y,vx:0,vy:-60,type:'H',t:0});
 else if(r<0.115)items.push({x,y,vx:0,vy:-60,type:'S',t:0});
 else if(r<0.165)items.push({x,y,vx:0,vy:-60,type:randSW(),t:0});
 if(big)items.push({x,y:y-20,vx:0,vy:-100,type:randSW(),t:0});
}
function killEnemy(e){
 const d=ET[e.type];
 if(e.type==='mini'){banner={text:'MINI BOSS DOWN',sub:e.name,t:1.8,dur:1.8};dropItems(e.x,e.y,22,true);flash=Math.max(flash,0.4);shake=14;}
 combo++;comboT=1.6;
 const mul=Math.min(3,1+combo*0.05),pts=Math.round(d.score*mul*(1+(stage-1)*0.2));
 score+=pts;kills++;P.sp=Math.min(100,P.sp+(d.sp||(e.type==='heavy'?10:e.type==='zaku'?5:2))*(P.m.spMul||1));
 addText(e.x,e.y,'+'+pts,'#fff',13);
 explode(e.x,e.y,d.boom||(e.type==='heavy'?1.8:e.type==='zaku'?1.2:0.7));sfx('boom');
 if(d.ground)decals.push({x:e.wx!==undefined?e.wx:e.x,y:e.y,r:e.r*1.6});
 if(e.type==='rock'&&e.r>17)for(let i=0;i<2;i++){const rr=e.r*0.6,n=spawnEnemy('rock',e.x,e.y,{r:rr,vx:(i?1:-1)*rand(40,90),vy:e.vy*0.8+rand(-20,20),rot:0,vr:rand(-2,2),shape:e.shape});n.hp=n.maxHp=4*(1+0.4*(stage-1));}
if((e.type==='heavy'||e.type==='bunker')&&Math.random()<0.3)items.push({x:e.x+10,y:e.y,vx:20,vy:-70,type:randSW(),t:0});
 if(e.type==='bunker')items.push({x:e.x,y:e.y,vx:0,vy:-60,type:Math.random()<0.6?'P':'H',t:0});
 dropItems(e.x,e.y,Math.floor(rand(d.coin[0],d.coin[1]+1)),false);
}
function killBoss(){
 const b=boss;const pts=10000*stage;score+=pts;kills++;
 addText(b.x,b.y,'BOSS DESTROYED +'+pts,'#ffd75a',22);
 for(let i=0;i<8;i++)setTimeoutGame(()=>{explode(b.x+rand(-60,60),b.y+rand(-40,40),2,i%2?'#ff6a3c':'#ffd040');sfx('boom');},i*0.12);
 setTimeoutGame(()=>{explode(b.x,b.y,4,'#fff');sfx('bigboom');flash=0.8;},1.0);
 dropItems(b.x,b.y,25+stage*5,true);
 eb.length=0;strikes=[];boss=null;clearing=true;
 setTimeoutGame(()=>{warp=3.2;warpSwitched=false;sfx('warp');banner={text:'SECTOR CLEAR',sub:'กำลังวาร์ปไปเซกเตอร์ถัดไป...',t:2,dur:2};},2.4);
}
function hurtPlayer(dmg=1){
 if(!P.alive||P.inv>0||P.bar>0)return;
 if(P.shield>0){P.shield=0;P.inv=1;explode(P.x,P.y,1,'#5ae0ff');sfx('hit');addText(P.x,P.y-30,'SHIELD BREAK','#5ae0ff',14);return;}
 P.hp-=dmg;P.inv=1.6;shake=12;flash=0.25;sfx('hurt');combo=0;
 if(P.hp<=0){P.alive=false;deadT=2;explode(P.x,P.y,3,'#ffd040');explode(P.x,P.y,2,'#ff4a4a');sfx('bigboom');$('hud').classList.remove('show');}
}
function fullBurst(){
 if(!P||!P.alive||P.sp<100||state!=='play'||cutin)return;
 P.sp=0;P.inv=Math.max(P.inv,4);cutin={t:0,dur:1.1};sfx('cutin');
 for(const b of eb)parts.push({x:b.x,y:b.y,vx:0,vy:-40,life:.4,max:.4,size:3,col:'#ffd75a',kind:'spark'});
 eb.length=0;
}
