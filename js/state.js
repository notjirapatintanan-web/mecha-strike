"use strict";
/* ================== GAME STATE ================== */
let state='menu',P=null,pb=[],eb=[],enemies=[],parts=[],items=[],texts=[],funnels=[];
let clearing=false,score=0,runCoins=0,kills=0,stage=1,stageTime=0,spawnT=0,boss=null,bossWarn=0,shake=0,combo=0,comboT=0,banner=null,flash=0,deadT=0,gameT=0;
const STAGE_LEN=55;
let gameTimers=[];
let miniDone=false,warp=0,warpSwitched=false,cutin=null,burstFx=[];
const keys={};
let ptr={on:false,id:null,sx:0,sy:0,px:0,py:0};

function toGame(cx,cy){const r=cv.getBoundingClientRect();return [(cx-r.left)/r.width*W,(cy-r.top)/r.height*H];}

function setSkillBtns(m){const a=ABIL[m.abil]||ABIL.beam,u=ULT[m.ult]||ULT.rain;
 $('skBeam').innerHTML='<span class="ring"></span><b>'+a.ico+'</b><small>'+a.n+'</small><i>E</i>';
 $('skBeam').style.setProperty('--c',a.c);
 $('skUlt').innerHTML='<span class="ring"></span><b>'+u.s+'</b><i>SPACE</i>';}
function startGame(wb){
 initAudio();wbMode=false;
 const m=buildMech(save.sel);
 P={x:W/2,y:H-130,r:6,hp:m.hp,maxHp:m.hp,power:m.team.startPow,fireT:0,inv:2.5,shield:m.team.shield,sp:0,m,alive:true,mT:0,tilt:0,od:0,odCd:0,beam:0,beamCd:0,beamCharge:0,trail:[],muzzle:0,subT:1,odMax:16*m.cdMul,beamMax:(ABIL[m.abil]||ABIL.beam).cd*m.cdMul,sw:null,opt:null,bar:0,barCd:0,barMax:24*m.cdMul};
 pb=[];eb=[];enemies=[];parts=[];items=[];texts=[];funnels=[];bolts=[];
 clearing=false;gameTimers=[];score=0;runCoins=0;kills=0;stage=1;stageTime=0;spawnT=1.5;boss=null;bossWarn=0;shake=0;combo=0;comboT=0;flash=0;deadT=0;gameT=0;
 warp=0;cutin=null;burstFx=[];bgTheme=null;miniDone=false;strikes=[];pillars=[];
 banner={text:'STAGE 1',sub:THEMES[0].icon+' '+THEMES[0].name+' · '+THEMES[0].th,t:3,dur:3};
 setSkillBtns(m);
 showScreen(null);$('hud').classList.add('show');
 state='play';
 if(wb===true){wbMode=true;wbRaw=0;wbT=0;stage=WB_STAGE;bgTheme=null;stageTime=0;const th=curTheme();spawnBoss();
  boss.wb=true;boss.hp=boss.maxHp=1e9;boss.nom=3000;boss.r=76;boss.ty=185;boss.name='WORLD BOSS · '+th.boss;P.inv=3.5;
  banner={text:'WORLD BOSS',sub:th.icon+' '+th.boss+' · ทำดาเมจให้มากที่สุดใน '+WB_TIME+' วินาที',t:3.2,dur:3.2};}
}

/* ---------- player weapons ---------- */
function shoot(x,y,a,spd,dmg,o={}){dmg*=P.m.dmgMul||1;if(P.od>0)dmg*=1.35;pb.push(Object.assign({x,y,vx:Math.sin(a)*spd,vy:-Math.cos(a)*spd,dmg,r:5,kind:'beam',col:P.m.colors.beam,life:2},o));}
function fireWeapon(){
 const m=P.m,pw=P.power,x=P.x,y=P.y-26;let rate=0.12;
 switch(m.weapon){
 case 'helix':{
  rate=0.075;const A=300+pw*22;
  for(let i=0;i<2;i++)shoot(x,y,0,900,0.8+pw*0.06,{wave:true,ph:i*Math.PI,wa:A,r:5,col:i?'#7aff9a':'#c8ffd8'});
  if(pw>=3)for(let i=0;i<2;i++)shoot(x,y,0,900,0.7,{wave:true,ph:i*Math.PI+Math.PI/2,wa:A*0.5,r:4,col:'#ffffff'});
  if(pw>=5)shoot(x,y,0,1000,1.3,{r:7});break;}
 case 'cluster':{
  rate=0.5;const n=pw>=4?3:pw>=2?2:1;
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)*0.14;shoot(x,y,a,620,2.2,{kind:'bomb',r:8,col:'#ffb040',burst:{t:0.4,n:6+pw}});}
  break;}
 case 'burst3':{
  rate=0.5;
  for(let i=0;i<3;i++)setTimeoutGame(()=>{if(!P||!P.alive)return;const xx=P.x,yy=P.y-26;
   shoot(xx-7,yy,0,1150,1.3);shoot(xx+7,yy,0,1150,1.3);if(pw>=3)shoot(xx,yy-4,0,1150,1.3);
   if(pw>=5){shoot(xx-14,yy+4,-0.1,1100,1);shoot(xx+14,yy+4,0.1,1100,1);}},i*0.07);
  break;}
 case 'ricochet':{
  rate=0.11;const n=pw>=4?3:2;
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)*0.32+rand(-0.05,0.05);shoot(x,y,a,950,1,{bounce:3,col:'#c79bff'});}
  if(pw>=2)shoot(x,y-4,0,1000,1);break;}
 case 'xlaser':{
  rate=0.09;
  for(const a of[-0.22,0.22])shoot(x+a*40,y,a,1300,0.7+pw*0.1,{kind:'laser',r:3+pw*0.8,pierce:true,len:40});
  shoot(x,y-10,0,1300,0.8+pw*0.1,{kind:'laser',r:4+pw,pierce:true,len:44});
  if(pw>=4)for(const a of[-0.45,0.45])shoot(x,y,a,1200,0.5,{kind:'laser',r:3,pierce:true,len:30});break;}
 case 'sonic':{
  rate=0.34;const n=1+(pw>=3?1:0)+(pw>=5?1:0);
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)*0.3;shoot(x,y,a,640,3+pw*0.7,{kind:'crescent',r:22+pw*3,pierce:true,col:m.colors.beam});}
  break;}
 case 'prism':{
  rate=0.07;const k=Math.sin(gameT*3.2)*0.34,cols=['#ff4a6a','#ffe14a','#4aff8a','#4ad8ff','#c79bff'],n=3+Math.min(2,Math.floor(pw/2));
  for(let i=0;i<n;i++){const a=k+(i-(n-1)/2)*0.1;shoot(x,y,a,1000,0.85,{col:cols[(i+Math.floor(gameT*10))%5],r:4});}
  shoot(x,y,0,1000,0.9,{r:5});break;}
 case 'drill':{
  rate=0.1;shoot(x,y,rand(-0.015,0.015),1500,1.7+pw*0.25,{kind:'laser',r:3.5,pierce:true,len:60,col:'#8aff3d'});
  if(pw>=3){shoot(x-12,y+6,-0.04,1400,1.2,{kind:'laser',r:3,pierce:true,len:50,col:'#8aff3d'});shoot(x+12,y+6,0.04,1400,1.2,{kind:'laser',r:3,pierce:true,len:50,col:'#8aff3d'});}
  break;}
 case 'plasma':{
  rate=0.2;const n=1+(pw>=3?1:0)+(pw>=5?2:0);
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)*0.16;shoot(x,y,a,720,3+pw*0.5,{kind:'plasma',r:11,splash:50,col:m.colors.beam});}
  if(m.id==='ne42'||m.base&&m.base.id==='ne42'){shoot(x,y-6,0,1300,1.2,{kind:'laser',r:5,pierce:true,len:44,col:'#aaffff'});}
  break;}
 case 'gravity':{
  rate=0.7;shoot(x,y,0,320,0.5,{kind:'grav',r:18,pierce:true,life:1.6,col:'#b07aff'});
  if(pw>=3){shoot(x,y,-0.35,300,0.4,{kind:'grav',r:14,pierce:true,life:1.4,col:'#b07aff'});shoot(x,y,0.35,300,0.4,{kind:'grav',r:14,pierce:true,life:1.4,col:'#b07aff'});}
  if(pw>=2){shoot(x-8,y,0,1000,0.9);shoot(x+8,y,0,1000,0.9);}
  break;}
 case 'trident':{
  rate=0.1;for(const a of[-0.2,0,0.2])shoot(x,y,a,1250,0.8+pw*0.1,{kind:'laser',r:3.5+pw*0.5,pierce:true,len:38,col:m.colors.beam});
  if(pw>=3)for(const a of[-0.4,0.4])shoot(x,y,a,1150,0.6,{kind:'laser',r:3,pierce:true,len:30,col:m.colors.beam});break;}
 case 'twin':
  rate=0.11;shoot(x-6,y,0,950,1);shoot(x+6,y,0,950,1);
  if(pw>=2)shoot(x,y-6,0,950,1);
  if(pw>=3){shoot(x-10,y+4,-0.13,900,0.9);shoot(x+10,y+4,0.13,900,0.9);}
  if(pw>=4){shoot(x-14,y+8,-0.28,850,0.9);shoot(x+14,y+8,0.28,850,0.9);}
  if(pw>=5){shoot(x-3,y,0,1000,1.2,{r:7});shoot(x+3,y,0,1000,1.2,{r:7});}
  break;
 case 'spread':{
  rate=0.15;const n=3+(pw-1)*2,sp=0.11+pw*0.015;
  for(let i=0;i<n;i++)shoot(x,y,(i-(n-1)/2)*sp,850,1.05);break;}
 case 'rapid':
  rate=0.055;P.alt=!P.alt;shoot(x+(P.alt?-5:5),y,rand(-0.03,0.03),1100,0.8);
  if(pw>=2&&P.alt)shoot(x,y-4,0,1100,0.8);
  if(pw>=3){shoot(x-14,y+6,-0.08,1000,0.6);shoot(x+14,y+6,0.08,1000,0.6);}
  if(pw>=4&&!P.alt){shoot(x-18,y+8,-0.2,1000,0.6);shoot(x+18,y+8,0.2,1000,0.6);}
  if(pw>=5)rate=0.045;break;
 case 'laser':{
  rate=0.08;const w=4+pw*1.6;
  shoot(x,y-10,0,1300,0.75+pw*0.12,{kind:'laser',r:w,pierce:true,len:44});
  if(pw>=3){shoot(x-18,y,-0.05,1200,0.5,{kind:'laser',r:3,pierce:true,len:30});shoot(x+18,y,0.05,1200,0.5,{kind:'laser',r:3,pierce:true,len:30});}
  if(pw>=5){shoot(x-28,y+6,-0.12,1200,0.5,{kind:'laser',r:3,pierce:true,len:30});shoot(x+28,y+6,0.12,1200,0.5,{kind:'laser',r:3,pierce:true,len:30});}
  break;}
 case 'buster':
  rate=0.12;shoot(x-8,y,0,950,1);shoot(x+8,y,0,950,1);
  if(pw>=3){shoot(x-14,y+6,-0.15,900,0.8);shoot(x+14,y+6,0.15,900,0.8);}break;
 case 'rainbow':{
  rate=0.16;const cols=['#ff4a6a','#ffb02a','#fff04a','#4aff8a','#4ad8ff','#a96bff','#ff6ad5'];
  const n=2+pw;const tg=enemies.filter(e=>e.y>0&&e.y<P.y).sort((a,b)=>((a.x-x)**2+(a.y-y)**2)-((b.x-x)**2+(b.y-y)**2)).slice(0,n);
  if(boss&&boss.y>0)tg.unshift(boss);
  for(let i=0;i<n;i++){const t=tg.length?tg[i%tg.length]:null;const a=t?Math.atan2(t.x-x,-(t.y-y)):(i-(n-1)/2)*0.12;
   shoot(x+(i-(n-1)/2)*5,y,a,1050,0.9,{col:cols[i%7]});}
  break;}
 case 'magnum':
  rate=0.3;shoot(x+17,y-8,0,1150,4+pw,{r:10,pierce:true});
  if(pw>=2){shoot(x-10,y,-0.04,950,0.8);shoot(x-4,y,0.04,950,0.8);}
  if(pw>=4){shoot(x-18,y+6,-0.2,900,0.8);shoot(x+18,y+6,0.2,900,0.8);}break;
 case 'saber':
  rate=0.13;shoot(x-6,y,0,1000,0.7,{r:4});shoot(x+6,y,0,1000,0.7,{r:4});if(pw>=3)shoot(x,y-4,0,1000,0.7,{r:4});break;
 case 'shotgun':{
  rate=0.26;const n=6+pw*2;for(let i=0;i<n;i++)shoot(x,y,(i-(n-1)/2)*(0.07+0.01*pw)+rand(-0.03,0.03),rand(700,950),1.15,{life:0.55});break;}
 case 'bits':
  rate=0.12;shoot(x-6,y,0,950,1);shoot(x+6,y,0,950,1);if(pw>=3)shoot(x,y-6,0,950,1);break;
 case 'butterfly':
  rate=0.11;shoot(x-6,y,0,1000,1.1);shoot(x+6,y,0,1000,1.1);if(pw>=2)shoot(x,y-6,0,1000,1.1);
  if(pw>=4){shoot(x-12,y+4,-0.14,950,0.9);shoot(x+12,y+4,0.14,950,0.9);}break;
 case 'funnel':
  rate=0.13;shoot(x-6,y,0,950,1);shoot(x+6,y,0,950,1);if(pw>=3)shoot(x,y-6,0,950,1.2,{r:7});break;
 case 'homing':
  rate=0.12;shoot(x-5,y,0,1000,1);shoot(x+5,y,0,1000,1);if(pw>=4){shoot(x-12,y+4,-0.12,950,0.8);shoot(x+12,y+4,0.12,950,0.8);}
  P.mT-=rate;if(P.mT<=0){P.mT=0.5;const n=1+Math.min(pw,4);
   for(let i=0;i<n;i++){const a=(i-(n-1)/2)*0.6;pb.push({x,y:y+16,vx:Math.sin(a)*380,vy:-260,dmg:2.2,r:5,kind:'missile',homing:true,col:m.colors.trim,life:2.5});}}
  break;
 case 'chain':
  rate=0.12;shoot(x-6,y,0,950,0.9,{col:'#bff4ff'});shoot(x+6,y,0,950,0.9,{col:'#bff4ff'});
  P.chT=(P.chT||0)-rate;if(P.chT<=0){P.chT=Math.max(0.3,0.55-pw*0.04);chainHit(x,y-10,2+pw,(2+pw*0.5)*(m.dmgMul||1)*(P.od>0?1.35:1),'#bff4ff');sfx('zap');}break;
 case 'flame':{rate=0.045;const n=1+Math.min(2,Math.floor(pw/2));for(let i=0;i<n;i++)shoot(x+rand(-4,4),y,rand(-0.22,0.22),rand(520,680),0.42+pw*0.06,{kind:'fire',r:6,pierce:true,life:0.42});break;}
 case 'wave':{rate=0.13;const n=pw>=3?4:2;for(let i=0;i<n;i++)shoot(x+(i%2?6:-6),y,0,800,0.9+pw*0.08,{wave:true,ph:[0,Math.PI,Math.PI/2,Math.PI*1.5][i],wa:i>1?380:260,r:6,pierce:true});break;}
 case 'rail':
  rate=0.12;shoot(x-6,y,0,1000,0.8);shoot(x+6,y,0,1000,0.8);
  P.rlT=(P.rlT||0)-rate;if(P.rlT<=0){P.rlT=0.62;shoot(x+17,y-20,0,2000,5+pw*1.3,{kind:'laser',r:5,len:130,pierce:true});parts.push({x:x+17,y:y-30,vx:0,vy:0,life:.2,max:.2,size:50,col:m.colors.beam,kind:'flash'});shake=Math.max(shake,3);sfx('mega');}break;
 case 'nova':{rate=0.17;const n=3+pw;for(let i=0;i<n;i++)shoot(x,y,(i-(n-1)/2)*0.13,900,0.95,{kind:'shard',r:5});
  P.nvT=(P.nvT||0)-rate;if(P.nvT<=0){P.nvT=1.3;for(let i=0;i<14;i++)shoot(x,y+10,(i-6.5)*0.21,700,1.2,{kind:'shard',r:6});parts.push({x,y,vx:0,vy:0,life:.4,max:.4,size:70,col:m.colors.beam,kind:'ring'});}break;}
 case 'shuriken':{rate=0.17;const n=pw>=3?3:2;for(let i=0;i<n;i++)shoot(x+(i-(n-1)/2)*10,y,(i-(n-1)/2)*0.1,720,1.25+pw*0.1,{kind:'shuriken',r:8,pierce:true,life:1.4});break;}
 case 'starfall':
  rate=0.11;shoot(x-6,y,0,950,0.9);shoot(x+6,y,0,950,0.9);
  P.stT=(P.stT||0)-rate;if(P.stT<=0){P.stT=Math.max(0.18,0.32-pw*0.025);for(const sd of[-1,1])pb.push({x:x+sd*22,y:y+6,vx:sd*rand(120,260),vy:-rand(150,300),dmg:1.6*(m.dmgMul||1),r:5,kind:'star',homing:true,col:m.colors.fin,life:2.4});}break;
 case 'holy':{rate=0.09;shoot(x,y-10,0,1300,0.7+pw*0.1,{kind:'laser',r:3+pw,pierce:true,len:44});
  shoot(x-16,y,-0.04,1250,0.5,{kind:'laser',r:3,pierce:true,len:34});shoot(x+16,y,0.04,1250,0.5,{kind:'laser',r:3,pierce:true,len:34});
  P.hoT=(P.hoT||0)-rate;if(P.hoT<=0){P.hoT=0.55;for(let i=0;i<4;i++){const a=(i-1.5)*0.7;pb.push({x:x+(i-1.5)*14,y:y+10,vx:Math.sin(a)*300,vy:-200,dmg:1.8*(m.dmgMul||1),r:5,kind:'feather',homing:true,col:m.colors.fin,life:2.4});}}break;}
 case 'void':
  rate=0.13;shoot(x-6,y,0,950,1,{col:'#ff3a6a'});shoot(x+6,y,0,950,1,{col:'#ff3a6a'});if(pw>=3)shoot(x,y-6,0,950,1,{col:'#ff3a6a'});
  P.vdT=(P.vdT||0)-rate;if(P.vdT<=0){P.vdT=1.2;shoot(x,y-20,0,240,1.6+pw*0.3,{kind:'void',r:15,pierce:true,life:3,col:'#ff2a5a'});}break;
 case 'omega':{rate=0.085;shoot(x,y-10,0,1300,0.8+pw*0.1,{kind:'laser',r:4+pw,pierce:true,len:44,col:'#ffffff'});
  for(let i=0;i<2;i++)shoot(x+(i?8:-8),y,0,820,0.7,{wave:true,ph:i*Math.PI,wa:240,r:5,pierce:true,col:['#ff6ad5','#5affff'][i]});
  P.omT=(P.omT||0)-rate;if(P.omT<=0){P.omT=0.5;for(const sd of[-1,1])pb.push({x:x+sd*18,y:y+10,vx:sd*220,vy:-220,dmg:2*(m.dmgMul||1),r:5,kind:'star',homing:true,col:'#ffd760',life:2.4});}
  P.om2=(P.om2||0)-rate;if(P.om2<=0){P.om2=1.4;chainHit(x,y-10,4,4*(m.dmgMul||1),'#ffffff');sfx('zap');}break;}
 }
 if(m.weapon!=='homing'&&pw>=4){P.mT-=rate;if(P.mT<=0){P.mT=0.9;for(const s of[-1,1])pb.push({x:x+s*16,y:y+20,vx:s*200,vy:-200,dmg:2,r:5,kind:'missile',homing:true,col:'#ffb040',life:2.5});}}
 P.fireT+=rate*(P.od>0?0.5:1)*(P.m.rateMul||1);P.muzzle=0.05;sfx('shot');
}
function bombBurst(b){
 explode(b.x,b.y,0.7,b.col);sfx('boom');
 const n=b.burst.n;for(let i=0;i<n;i++){const a=i*TAU/n+rand(-.1,.1);pb.push({x:b.x,y:b.y,vx:Math.cos(a)*560,vy:Math.sin(a)*560,dmg:b.dmg*0.42,r:5,kind:'beam',col:b.col,life:0.7});}
}
function splashB(b){
 explode(b.x,b.y,0.9,b.col);
 for(const e of enemies.slice()){if(e.hp<=0)continue;if((e.x-b.x)**2+(e.y-b.y)**2<(b.splash+e.r)**2)hitE(e,b.dmg*0.6);}
 if(boss&&(boss.x-b.x)**2+(boss.y-b.y)**2<(b.splash+boss.r)**2)hitB(b.bf!==undefined?bossFrac(b.bf)*0.5:b.dmg*0.4);
}
const SW={L:{n:'LASER',th:'เลเซอร์ทะลวง',c:'#ff4adf'},M:{n:'MISSILE',th:'มิสไซล์ถล่ม',c:'#ffb040'},W:{n:'WAVE',th:'คลื่นบีมทะลวง',c:'#5affc8'},T:{n:'THUNDER',th:'สายฟ้าลูกโซ่',c:'#ffe14a'},O:{n:'OPTION',th:'โดรนคู่หู',c:'#5ad8ff'},B:{n:'BOMB',th:'ระเบิดล้างจอ',c:'#ff4a4a'}};
const randSW=()=>'LLMMWWTTOOB'[Math.floor(Math.random()*11)];
let bolts=[];
function chainHit(x,y,n,dmg,col='#bff4ff',range=250){const pts=[[x,y]],hit=new Set();let cx=x,cy=y;
 for(let i=0;i<n;i++){let best=null,bd=(i?175:range)**2;
  for(const e of enemies){if(e.hp<=0||hit.has(e)||e.y<-10)continue;const d=(e.x-cx)**2+(e.y-cy)**2;if(d<bd){bd=d;best=e;}}
  if(boss&&!hit.has(boss)&&boss.y>0){const d=(boss.x-cx)**2+(boss.y-cy)**2;if(d<bd){bd=d;best=boss;}}
  if(!best)break;hit.add(best);pts.push([best.x,best.y]);cx=best.x;cy=best.y;
  if(best===boss)hitB(dmg*0.7);else hitE(best,dmg);
  parts.push({x:cx,y:cy,vx:0,vy:0,life:.2,max:.2,size:22,col,kind:'flash'});}
 if(pts.length>1)bolts.push({pts,t:.18,col});return pts.length-1;}
function bombExecute(){flash=0.8;shake=18;sfx('bigboom');
 for(const b of eb)parts.push({x:b.x,y:b.y,vx:0,vy:-40,life:.4,max:.4,size:3,col:'#ff8a4a',kind:'spark'});eb.length=0;
 for(const e of enemies.slice())hitE(e,30*(1+stage*0.3));if(boss)hitB(boss.maxHp*0.05);
 for(const [sz,c] of[[520,'#ff4a4a'],[380,'#ffb040'],[240,'#ffffff']])parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.9,max:.9,size:sz,col:c,kind:'ring'});
 addText(P.x,P.y-50,'MEGA BOMB!!','#ff6a4a',24);}
function swUpdate(dt){const s=P.sw;if(!s||!P.alive)return;s.t-=dt;if(s.t<=0){P.sw=null;P.opt=null;return;}
 s.cd-=dt;const dm=(P.m.dmgMul||1)*(P.od>0?1.35:1)*(1+0.2*(stage-1));
 if(s.type==='L'){const d=24*dm*dt;for(const e of enemies.slice())if(e.y<P.y&&Math.abs(e.x-P.x)<6+e.r)hitE(e,d);if(boss&&boss.y<P.y&&Math.abs(boss.x-P.x)<6+boss.r*1.2)hitB(d*0.6);
  for(let i=eb.length-1;i>=0;i--){const b=eb[i];if(b.y<P.y&&Math.abs(b.x-P.x)<8)eb.splice(i,1);}}
 else if(s.type==='M'&&s.cd<=0){s.cd=0.28;for(const sx of[-1,1])pb.push({x:P.x+sx*14,y:P.y,vx:sx*rand(150,300),vy:-rand(100,220),dmg:2.4*dm,r:5,kind:'missile',homing:true,col:'#ffb040',life:2.6});}
 else if(s.type==='W'&&s.cd<=0){s.cd=0.15;for(let i=0;i<2;i++)shoot(P.x,P.y-30,0,760,1.2,{wave:true,ph:i*Math.PI,wa:340,r:7,pierce:true,col:'#5affc8'});}
 else if(s.type==='T'&&s.cd<=0){s.cd=0.42;chainHit(P.x,P.y-30,5,5*dm,'#ffe14a');sfx('zap');}
 else if(s.type==='O'){if(!P.opt)P.opt=[{x:P.x,y:P.y},{x:P.x,y:P.y}];
  P.opt.forEach((o,i)=>{const tx=P.x+(i?36:-36),ty=P.y+12+Math.sin(gameT*4+i*3)*4;o.x+=(tx-o.x)*Math.min(1,dt*10);o.y+=(ty-o.y)*Math.min(1,dt*10);});
  if(s.cd<=0){s.cd=0.16;for(const o of P.opt)shoot(o.x,o.y-8,0,1000,0.9,{col:'#5ad8ff'});}}
}
function useBar(){if(!P||!P.alive||state!=='play'||P.barCd>0)return;P.bar=3.5;P.barCd=P.barMax;sfx('barrier');addText(P.x,P.y-50,'REFLECT BARRIER!','#7affb0',18);}
function drawSW(){const s=P.sw;ctx.save();ctx.globalCompositeOperation='lighter';
 if(s.type==='L'){const w=8+Math.sin(gameT*50)*2,bot=P.y-36,g=ctx.createLinearGradient(P.x-w,0,P.x+w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'#ff4adf');g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(P.x-w,0,w*2,bot);ctx.fillStyle='#fff';ctx.fillRect(P.x-1.5,0,3,bot);glowDot(ctx,P.x,bot,16,'#ff4adf');}
 if(s.type==='O'&&P.opt)for(const o of P.opt){glowDot(ctx,o.x,o.y,14,'#5ad8ff');ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(o.x,o.y,4,0,TAU);ctx.fill();ctx.strokeStyle='rgba(90,216,255,.85)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(o.x,o.y,9,gameT*6,gameT*6+4);ctx.stroke();}
 ctx.restore();}
function drawBolts(){if(!bolts.length)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';
 for(const bo of bolts){ctx.globalAlpha=Math.min(1,bo.t/0.12);for(const [lw,col] of[[5,bo.col],[1.6,'#ffffff']]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(bo.pts[0][0],bo.pts[0][1]);
  for(let i=1;i<bo.pts.length;i++){const [x0,y0]=bo.pts[i-1],[x1,y1]=bo.pts[i];for(let k=1;k<=4;k++){const f=k/4,j=k<4?8:0;ctx.lineTo(x0+(x1-x0)*f+rand(-j,j),y0+(y1-y0)*f+rand(-j,j));}}ctx.stroke();}}
 ctx.restore();}
function drawBarrier(){const a=Math.min(1,P.bar*2);ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(P.x,P.y-4);ctx.rotate(gameT*1.5);
 ctx.beginPath();for(let i=0;i<6;i++){const q=i*TAU/6;ctx.lineTo(Math.cos(q)*50,Math.sin(q)*50);}ctx.closePath();
 ctx.globalAlpha=0.16*a;ctx.fillStyle='#7affb0';ctx.fill();ctx.globalAlpha=(0.7+Math.sin(gameT*14)*0.2)*a;ctx.strokeStyle='#7affb0';ctx.lineWidth=2.5;ctx.stroke();
 ctx.globalAlpha=0.35*a;ctx.lineWidth=1;for(let i=0;i<3;i++){ctx.beginPath();const q=i*TAU/6;ctx.moveTo(Math.cos(q)*50,Math.sin(q)*50);ctx.lineTo(-Math.cos(q)*50,-Math.sin(q)*50);ctx.stroke();}
 ctx.restore();}
function hitE(e,d){if(e.hp<=0)return;e.hp-=d;e.flash=.08;if(e.hp<=0)killEnemy(e);}
function hitB(d){if(!boss)return;if(boss.wb){wbRaw+=d;boss.flash=.06;return;}boss.hp-=d;boss.flash=.06;if(boss.hp<=0)killBoss();}
function specials(dt){
 const m=P.m,pw=P.power;
 if(m.weapon==='buster'){
  P.megaT=(P.megaT===undefined?1.5:P.megaT)-dt;
  if(P.megaT<=0){P.megaT=Math.max(1.6,3.4-pw*0.3);P.mega=0.75;sfx('mega');shake=Math.max(shake,4);}
  if(P.mega>0){P.mega-=dt;const w=16+pw*3,d=(14+pw*4)*dt;
   for(const xo of[-11,11]){const bx=P.x+xo;
    for(const e of enemies)if(e.y<P.y&&Math.abs(e.x-bx)<w/2+e.r)hitE(e,d);
    if(boss&&boss.y<P.y&&Math.abs(boss.x-bx)<w/2+boss.r*1.2)hitB(d*0.6);
    for(let i=eb.length-1;i>=0;i--){const b=eb[i];if(b.y<P.y&&Math.abs(b.x-bx)<w/2)eb.splice(i,1);}}}
 }
 if(m.weapon==='saber'){
  P.slashT=(P.slashT||0)-dt;
  if(P.slashT<=0){P.slashT=Math.max(0.28,0.5-pw*0.04);const R=78+pw*8,d=2.4+pw*0.6,cy=P.y-10;P.flip=!P.flip;
   parts.push({x:P.x,y:cy,vx:0,vy:0,life:.22,max:.22,size:R,col:m.colors.beam,kind:'slash',flip:P.flip});
   for(const e of enemies){const dx=e.x-P.x,dy=e.y-cy;if(dy<20&&dx*dx+dy*dy<(R+e.r)**2)hitE(e,d);}
   if(boss){const dx=(boss.x-P.x)/1.25,dy=boss.y-cy;if(dx*dx+dy*dy<(R+boss.r)**2)hitB(d);}
   for(let i=eb.length-1;i>=0;i--){const b=eb[i],dx=b.x-P.x,dy=b.y-cy;if(dy<20&&dx*dx+dy*dy<R*R)eb.splice(i,1);}
   sfx('slash');}
 }
 if(m.weapon==='butterfly'){
  P.auraT=(P.auraT||0)-dt;
  if(P.auraT<=0){P.auraT=Math.max(0.9,1.6-pw*0.12);const R=100+pw*10,d=4+pw*1.5;
   parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.5,max:.5,size:R,col:'#ffe9a6',kind:'ring'});parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.45,max:.45,size:R*0.8,col:'#9be8ff',kind:'ring'});
   for(const e of enemies)if((e.x-P.x)**2+(e.y-P.y)**2<(R+e.r)**2)hitE(e,d);
   if(boss&&(boss.x-P.x)**2+(boss.y-P.y)**2<(R+boss.r)**2)hitB(d);
   for(let i=eb.length-1;i>=0;i--){const b=eb[i];if((b.x-P.x)**2+(b.y-P.y)**2<R*R)eb.splice(i,1);}}
 }
}
function nearestTarget(x,y){
 let best=null,bd=1e9;
 for(const e of enemies){if(e.y<-10)continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;best=e;}}
 if(boss&&boss.y>0){const d=(boss.x-x)**2+(boss.y-y)**2;if(d<bd)best=boss;}
 return best;
}

/* ---------- enemies ---------- */
const ET={
 drone:{hp:2,r:14,score:100,speed:150,coin:[0,1]},
 fighter:{hp:3,r:15,score:150,speed:330,coin:[0,2]},
 zaku:{hp:9,r:20,score:350,speed:170,coin:[1,3]},
 heavy:{hp:26,r:28,score:900,speed:90,coin:[3,6]},
 turret:{hp:7,r:16,score:250,speed:0,coin:[1,2],ground:true,sp:3,boom:1},
 tank:{hp:12,r:17,score:400,speed:0,coin:[1,3],ground:true,sp:4,boom:1.2},
 sam:{hp:9,r:16,score:350,speed:0,coin:[1,2],ground:true,sp:3,boom:1},
 bunker:{hp:45,r:30,score:1200,speed:0,coin:[4,7],ground:true,sp:12,boom:2.2},
 missile:{hp:1,r:8,score:60,speed:0,coin:[0,0],sp:1,boom:0.5},
 rock:{hp:10,r:20,score:150,speed:0,coin:[0,1],sp:2,boom:0.9},
};
function spawnEnemy(type,x,y,o={}){
 const d=ET[type],sc=1+0.4*(stage-1);
 const e=Object.assign({type,x,y,bx:x,hp:d.hp*sc,maxHp:d.hp*sc,r:d.r,t:0,ft:rand(0.8,2.2),vx:0,vy:d.speed,flash:0,phase:Math.random()*6,amp:50},o);
 enemies.push(e);return e;
}
function eshot(x,y,a,spd,o={}){if(eb.length>700)return;eb.push(Object.assign({x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,r:5,col:'#ff4a8a',kind:'orb'},o));}
const aimAt=(x,y)=>Math.atan2(P.y-y,P.x-x);
function spawnLogic(dt){
 if(boss||bossWarn>0||clearing)return;
 stageTime+=dt;
 if(!miniDone&&stageTime>STAGE_LEN*0.5){miniDone=true;spawnMini();}
 if(stageTime>STAGE_LEN&&enemies.length<3){bossWarn=3;sfx('warn');return;}
 if(stageTime>STAGE_LEN)return;
 spawnT-=dt;if(spawnT>0)return;
 const diff=stage+stageTime/30;
 spawnT=Math.max(0.4,1.5-diff*0.13)*rand(0.75,1.25);
 const th=curTheme();
 if(th.ground&&Math.random()<0.4){spawnGround2(th,diff);return;}
 if(th.air&&diff>1.3&&Math.random()<0.24){spawnAir2(th,diff);return;}
 if(th.rocks&&Math.random()<0.4){const n=1+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const rr=rand(14,30);const e=spawnEnemy('rock',rand(24,W-24),-40-i*60,{r:rr,vx:rand(-30,30),vy:rand(70,150),rot:0,vr:rand(-1.2,1.2),shape:Array.from({length:10},()=>rand(0.72,1.1))});e.hp=e.maxHp=e.hp*rr/20;}return;}
 const r=Math.random();
 if(r<0.32){
  const n=4+Math.min(5,stage),amp=rand(30,80),x0=rand(30+amp,W-30-amp);
  for(let i=0;i<n;i++)spawnEnemy('drone',x0,-30-i*36,{phase:i*0.45,amp});
 }else if(r<0.52){
  const fromL=Math.random()<.5,n=2+Math.min(3,stage);
  for(let i=0;i<n;i++)spawnEnemy('fighter',fromL?-30-i*30:W+30+i*30,rand(-40,80)-i*20,{vx:(fromL?1:-1)*rand(150,220),vy:rand(200,280),ft:rand(0.3,0.9)});
 }else if(r<0.85||diff<1.6){
  const n=diff>2.5&&Math.random()<.5?2:1;
  for(let i=0;i<n;i++)spawnEnemy('zaku',rand(50,W-50),-40-i*50,{ty:rand(90,H*0.42)});
 }else{
  spawnEnemy('heavy',rand(70,W-70),-50,{ty:rand(100,220)});
 }
}
function spawnGround(th,diff){
 const pool=th.gset.filter(t=>t!=='bunker'||diff>1.4);const t=pool[Math.floor(Math.random()*pool.length)];
 const gx=th.gx||[34,W-34];
 if(t==='turret'){const two=Math.random()<0.5,x0=rand(gx[0],gx[1]);
  if(two){spawnEnemy('turret',clamp(x0-55,gx[0],gx[1]),-30,{ang:Math.PI/2});spawnEnemy('turret',clamp(x0+55,gx[0],gx[1]),-30,{ang:Math.PI/2});}
  else spawnEnemy('turret',x0,-30,{ang:Math.PI/2});}
 else if(t==='tank'){const fromL=Math.random()<.5;spawnEnemy('tank',fromL?24:W-24,-30,{vx:(fromL?1:-1)*rand(30,60),ang:Math.PI/2});}
 else spawnEnemy(t,rand(gx[0],gx[1]),-44,{ang:Math.PI/2});
}
function updateEnemy(e,dt){
 if(e.frz>0){e.frz-=dt;return;}
 e.t+=dt;if(e.flash>0)e.flash-=dt;
 const fr=1+stage*0.12;
 if(e.recoil>0)e.recoil-=dt*5;
 if(ET[e.type].ground){updateGround(e,dt,fr);return;}
 if(e.type==='mini'){updateMini(e,dt,fr);return;}
 if(e.type==='bomber'||e.type==='kamikaze'||e.type==='lancer'){updateAir2(e,dt,fr);return;}
 switch(e.type){
 case 'turret':case 'tank':case 'sam':case 'bunker':{
  e.y+=GS*dt;
  if(e.type==='tank'){e.x+=e.vx*dt;if(e.x<24||e.x>W-24)e.vx*=-1;}
  const ta=aimAt(e.x,e.y);let da=ta-e.ang;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;e.ang+=clamp(da,-2.4*dt,2.4*dt);
  e.ft-=dt;
  if(e.ft<=0&&e.y>14&&e.y<H*0.82){
   const mx=e.x+Math.cos(e.ang)*20,my=e.y+Math.sin(e.ang)*20;
   if(e.type==='turret'){e.ft=rand(1.4,2.0)/fr;const n=stage>=3?2:1;for(let i=0;i<n;i++)setTimeoutGame(()=>{if(e.hp>0){eshot(e.x+Math.cos(e.ang)*20,e.y+Math.sin(e.ang)*20,e.ang,200+stage*12,{kind:'needle',col:'#ffb040',r:4});e.recoil=1;}},i*0.16);}
   else if(e.type==='tank'){e.ft=rand(2,2.6)/fr;for(let i=-1;i<=1;i++)eshot(mx,my,e.ang+i*0.12,190+stage*10,{col:'#ff8a3a',r:5});e.recoil=1;}
   else if(e.type==='sam'){e.ft=3.4/fr;spawnEnemy('missile',e.x,e.y,{vx:Math.cos(e.ang)*110,vy:Math.sin(e.ang)*110});e.recoil=1;}
   else{e.ft=2.8/fr;const n=12+Math.min(stage,6),o=e.t;for(let i=0;i<n;i++)eshot(e.x,e.y,o+i*TAU/n,140+stage*8,{r:6,col:'#ff5a3a'});}
  }
  break;}
 case 'missile':{
  const a=Math.atan2(P.y-e.y,P.x-e.x),ca=Math.atan2(e.vy,e.vx);let da=a-ca;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;
  const turn=e.t<2.4?2.3*dt:0,na=ca+clamp(da,-turn,turn),sp=Math.min(270,Math.hypot(e.vx,e.vy)+dt*120);
  e.vx=Math.cos(na)*sp;e.vy=Math.sin(na)*sp;e.x+=e.vx*dt;e.y+=e.vy*dt;
  if(Math.random()<.7)parts.push({x:e.x,y:e.y,vx:0,vy:0,life:.35,max:.35,size:3,col:'#999',kind:'smoke'});
  if(e.t>6)e.hp=0;break;}
 case 'rock':e.x+=e.vx*dt;e.y+=e.vy*dt;e.rot+=e.vr*dt;break;
 case 'drone':
  e.y+=e.vy*dt;e.x=e.bx+Math.sin(e.t*2.4+e.phase)*e.amp;
  e.ft-=dt;if(e.ft<=0){e.ft=rand(2.2,4)/fr;if(stage>=2&&e.y<H*0.6)eshot(e.x,e.y,aimAt(e.x,e.y),170+stage*10);}break;
 case 'fighter':
  e.x+=e.vx*dt;e.y+=e.vy*dt;e.ft-=dt;if(e.ft<=0&&!e.shot){e.shot=1;eshot(e.x,e.y,aimAt(e.x,e.y),250+stage*10,{col:'#ffa040'});}break;
 case 'zaku':
  if(e.t>9)e.ty=H+200;
  if(e.y<e.ty)e.y+=Math.min(e.vy,(e.ty-e.y)*3+40)*dt;else e.x+=Math.sin(e.t*1.1+e.phase)*70*dt;
  e.x=clamp(e.x,24,W-24);
  e.ft-=dt;if(e.ft<=0&&e.y>20&&e.y<H*0.7){e.ft=rand(1.4,2.2)/fr;const a=aimAt(e.x+20,e.y);const n=stage>=3?3:2;
   for(let i=0;i<n;i++)setTimeoutGame(()=>{if(e.hp>0)eshot(e.x+20,e.y+24,a+(i-(n-1)/2)*0.08,210+stage*12,{kind:'needle',col:'#ffd040',r:4});},i*0.12);}
  break;
 case 'heavy':
  if(e.t>13)e.ty=H+200;
  if(e.y<e.ty)e.y+=e.vy*dt;else e.x+=Math.sin(e.t*0.7+e.phase)*40*dt;
  e.ft-=dt;if(e.ft<=0&&e.y>20&&e.y<H*0.7){e.ft=2.6/fr;const n=7+Math.min(stage*2,10),base=Math.PI/2;
   for(let i=0;i<n;i++)eshot(e.x,e.y+10,base+(i-(n-1)/2)*0.16,150+stage*8,{r:6,col:'#c46bff'});}
  break;
 }
}
function setTimeoutGame(fn,d){gameTimers.push({fn,t:d});}
/* ground / air enemy base drawing (moved from render.js; enemies.js wraps these) */
function octo(c,r,col){c.beginPath();for(let i=0;i<8;i++){const a=i*TAU/8+TAU/16;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fillStyle=col;c.fill();c.stroke();}
function drawGround(e){
 const th=curTheme(),gc=th.gcol||'#5a6378',gd=th.gdk||'#2a2f3c',rc=(e.recoil>0?e.recoil:0)*4;
 ctx.save();ctx.translate(e.x,e.y);ctx.lineWidth=1;ctx.strokeStyle='rgba(0,0,0,.6)';
 ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(5,6,e.r*1.08,e.r,0,0,TAU);ctx.fill();
 switch(e.type){
 case 'turret':
  octo(ctx,e.r,gd);octo(ctx,e.r*0.78,gc);
  ctx.rotate(e.ang);ctx.fillStyle='#1d2027';ctx.fillRect(4-rc,-5.5,21,4);ctx.fillRect(4-rc,1.5,21,4);
  ctx.beginPath();ctx.arc(0,0,e.r*0.52,0,TAU);ctx.fillStyle=gd;ctx.fill();ctx.stroke();
  ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,5+Math.sin(e.t*8)*1.5,'#ff3a3a');break;
 case 'tank':{const o=(e.t*40)%6;ctx.save();if(e.vx<0)ctx.rotate(Math.PI);
  ctx.fillStyle='#16191f';ctx.fillRect(-17,-15,34,7);ctx.fillRect(-17,8,34,7);
  ctx.fillStyle='#3a3f4a';for(let i=-17+o;i<17;i+=6){ctx.fillRect(i,-15,2,7);ctx.fillRect(i,8,2,7);}
  ctx.fillStyle=gc;ctx.fillRect(-15,-9,30,18);ctx.strokeRect(-15,-9,30,18);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(-15,-9,30,3);ctx.restore();
  ctx.rotate(e.ang);ctx.fillStyle='#1d2027';ctx.fillRect(3-rc,-2.5,20,5);
  ctx.beginPath();ctx.arc(0,0,8,0,TAU);ctx.fillStyle=gd;ctx.fill();ctx.stroke();break;}
 case 'sam':
  ctx.fillStyle=gd;ctx.fillRect(-16,-16,32,32);ctx.strokeRect(-16,-16,32,32);
  ctx.fillStyle='#e0b020';ctx.fillRect(-16,-16,6,6);ctx.fillRect(10,-16,6,6);ctx.fillRect(-16,10,6,6);ctx.fillRect(10,10,6,6);
  ctx.rotate(e.ang);ctx.fillStyle=gc;ctx.fillRect(-9,-11,20,22);ctx.strokeRect(-9,-11,20,22);
  for(const yy of[-6,0,6]){ctx.fillStyle='#111';ctx.beginPath();ctx.arc(8-rc,yy,2.6,0,TAU);ctx.fill();ctx.fillStyle='#ff3a3a';ctx.beginPath();ctx.arc(8-rc,yy,1.2,0,TAU);ctx.fill();}
  if(e.ft<0.7){ctx.globalCompositeOperation='lighter';glowDot(ctx,-4,0,9,'#ff3a3a');}break;
 case 'bunker':
  ctx.beginPath();ctx.arc(0,0,e.r,0,TAU);ctx.fillStyle=gd;ctx.fill();ctx.stroke();
  for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*TAU/8+e.t*0.2);ctx.fillStyle=gc;ctx.fillRect(e.r*0.55,-6,e.r*0.4,12);ctx.strokeRect(e.r*0.55,-6,e.r*0.4,12);ctx.restore();}
  {const g=ctx.createRadialGradient(-6,-6,2,0,0,e.r*0.6);g.addColorStop(0,'#8a93a8');g.addColorStop(1,gd);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,e.r*0.6,0,TAU);ctx.fill();ctx.stroke();}
  ctx.globalCompositeOperation='lighter';glowDot(ctx,0,0,10+Math.sin(e.t*6)*3,'#ff4a2a');break;
 }
 ctx.restore();
 if(e.flash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;glowDot(ctx,e.x,e.y,e.r*1.3,'#fff');ctx.restore();}
 if(e.type==='bunker'&&e.hp<e.maxHp){ctx.fillStyle='#300';ctx.fillRect(e.x-24,e.y-40,48,4);ctx.fillStyle='#ff4a6a';ctx.fillRect(e.x-24,e.y-40,48*e.hp/e.maxHp,4);}
}
function drawAir(e){
 ctx.save();ctx.translate(e.x,e.y);
 if(e.type==='drone')drawDrone(ctx,e,e.t);
 else if(e.type==='fighter')drawFighter(ctx,e,e.t);
 else if(e.type==='missile'){ctx.rotate(Math.atan2(e.vy,e.vx));ctx.globalCompositeOperation='lighter';flame(ctx,-8,0,3,-14,'#ffa040');ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#d8dce4';ctx.fillRect(-8,-2.6,14,5.2);ctx.fillStyle='#ff3a3a';ctx.beginPath();ctx.moveTo(6,-2.6);ctx.lineTo(11,0);ctx.lineTo(6,2.6);ctx.fill();ctx.fillStyle='#666';ctx.fillRect(-8,-5,3,10);}
 else if(e.type==='rock'){ctx.rotate(e.rot);ctx.beginPath();e.shape.forEach((k,i)=>{const a=i/e.shape.length*TAU;ctx.lineTo(Math.cos(a)*e.r*k,Math.sin(a)*e.r*k);});ctx.closePath();
  const g=ctx.createRadialGradient(-e.r*0.3,-e.r*0.3,2,0,0,e.r);g.addColorStop(0,'#8a7a70');g.addColorStop(1,'#3a302c');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#221a16';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(e.r*0.25,e.r*0.1,e.r*0.22,0,TAU);ctx.arc(-e.r*0.3,e.r*0.35,e.r*0.14,0,TAU);ctx.fill();}
 else drawMono(ctx,e,e.t,e.type==='heavy');
 if(e.flash>0){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;glowDot(ctx,0,0,e.r*1.3,'#fff');}
 ctx.restore();
 if(e.type==='heavy'&&e.hp<e.maxHp){ctx.fillStyle='#300';ctx.fillRect(e.x-22,e.y-44,44,4);ctx.fillStyle='#ff4a6a';ctx.fillRect(e.x-22,e.y-44,44*e.hp/e.maxHp,4);}
}
