"use strict";
/* ================== CO-OP 2 PLAYERS (Supabase Realtime broadcast) ==================
   The host runs the whole game and sends a snapshot ~10x per second. The guest flies its own mech
   locally (no input lag), checks its own hits, and sends position + skill presses ~15x per second.
   The host simulates the guest's mech (P2) so its bullets and skills hit the real enemies. */
const COOP={code:null,ch:null,host:false,on:false,me:null,peer:null,peers:{},p2:null,ally:null,lastIn:0,lastSnap:0,seq:0,
 sent:new WeakMap(),ids:new WeakMap(),nid:1,fx:[],press:[],picks:[],gmap:{},imap:{},rev:0,prevSnap:0,status:'',left:false,started:false,over:false};
const COOP_SNAP=0.1,COOP_IN=1/15,REVIVE=8;
const myId=()=>NET.uid||(COOP.me||(COOP.me='g'+Math.random().toString(36).slice(2,10)));
const coopReady=()=>!!(NET.sb&&NET.sb.channel);
function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<6;i++)s+=A[Math.floor(Math.random()*A.length)];return s;}
/* ---------- lobby ---------- */
function openCoop(){state='coop';showScreen('coop');renderCoop();sfx('click');}
function coopLeave(){
 if(COOP.ch){try{COOP.ch.send({type:'broadcast',event:'m',payload:{t:'bye'}});}catch(e){}try{NET.sb.removeChannel(COOP.ch);}catch(e){}}
 Object.assign(COOP,{code:null,ch:null,host:false,on:false,peer:null,peers:{},p2:null,ally:null,status:'',started:false});
}
function coopSubscribe(code,host){
 coopLeave();
 COOP.code=code;COOP.host=host;COOP.status=host?'รอเพื่อนเข้าห้อง...':'กำลังเชื่อมต่อห้อง...';
 const ch=NET.sb.channel('coop-'+code,{config:{broadcast:{self:false,ack:false},presence:{key:myId()}}});
 ch.on('presence',{event:'sync'},()=>{
  const st=ch.presenceState(),list=[];for(const k in st){const m=st[k][0];if(m)list.push(Object.assign({id:k},m));}
  list.sort((a,b)=>a.at-b.at);COOP.peers={};for(const p of list)COOP.peers[p.id]=p;
  const others=list.filter(p=>p.id!==myId());
  if(!host&&!list.some(p=>p.host)){COOP.status='ไม่พบห้องนี้ หรือเจ้าของห้องออกไปแล้ว';}
  const mine=list.findIndex(p=>p.id===myId());
  if(mine>=2){COOP.status='ห้องนี้เต็มแล้ว (เล่นได้ 2 คน)';coopLeave();COOP.status='ห้องนี้เต็มแล้ว (เล่นได้ 2 คน)';renderCoop();return;}
  const prev=COOP.peer;COOP.peer=others.find(p=>host?!p.host:p.host)||null;
  if(COOP.peer&&!prev){sfx('power');COOP.status=host?'เพื่อนเข้าห้องแล้ว! กดเริ่มได้เลย':'เข้าห้องแล้ว รอหัวหน้าห้องกดเริ่ม';}
  if(!COOP.peer&&prev){COOP.status=host?'เพื่อนออกจากห้องแล้ว':'หัวหน้าห้องออกไปแล้ว';if(COOP.on)coopPeerLost();}
  if(state==='coop')renderCoop();
 });
 ch.on('broadcast',{event:'m'},({payload})=>coopMsg(payload));
 ch.subscribe(st=>{
  if(st==='SUBSCRIBED'){ch.track({n:prof().callsign||'PILOT',look:myLook(),host,at:Date.now()});if(!host)COOP.status='เข้าห้องแล้ว รอหัวหน้าห้องกดเริ่ม';renderCoop();}
  else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){COOP.status='เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้ง';renderCoop();}
 });
 COOP.ch=ch;renderCoop();return true;
}
async function coopCreate(){if(!coopReady()){toast('⚠ ต้องออนไลน์ถึงจะเล่น Co-op ได้');return false;}return coopSubscribe(newCode(),true);}
function coopJoin(code){code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==6){toast('รหัสห้องต้องมี 6 ตัว');return false;}if(!coopReady()){toast('⚠ ต้องออนไลน์ถึงจะเล่น Co-op ได้');return false;}return coopSubscribe(code,false);}
const coopSend=o=>{if(COOP.ch)COOP.ch.send({type:'broadcast',event:'m',payload:o});};
function renderCoop(){
 const B=$('coopBox');if(!B)return;B.textContent='';
 if(!coopReady()){B.appendChild(el('div','empty','ต้องเชื่อมต่ออินเทอร์เน็ตถึงจะเล่น Co-op ได้'));return;}
 if(!COOP.code){
  B.appendChild(el('div','hint','บินช่วยกัน 2 คน · ศัตรูแข็งขึ้น เหรียญเยอะขึ้น · ตายแล้วฟื้นได้ถ้าเพื่อนยังอยู่'));
  const c=el('button','btn gold','➕ สร้างห้องใหม่');c.addEventListener('click',()=>coopCreate());B.appendChild(c);
  B.appendChild(el('div','shead','หรือใส่รหัสห้องจากเพื่อน'));
  const sb=el('div','sbox');const inp=el('input');inp.placeholder='รหัส 6 ตัว';inp.maxLength=6;inp.style.textTransform='uppercase';inp.id='coopIn';
  const j=el('button','btn','เข้าห้อง');j.addEventListener('click',()=>coopJoin(inp.value));inp.addEventListener('keydown',e=>{if(e.key==='Enter')coopJoin(inp.value);});
  sb.appendChild(inp);sb.appendChild(j);B.appendChild(sb);
  if(COOP.status)B.appendChild(el('div','cstat',COOP.status));
  if(runOnline()&&SOC.fr.length){const on=SOC.fr.filter(id=>SOC.online.has(id));
   B.appendChild(el('div','shead','เพื่อนที่ออนไลน์ ('+on.length+')'));
   for(const id of on){const p=SOC.prof[id]||{};B.appendChild(frow(p,'ออนไลน์อยู่',[['🤝 ชวน','gold',()=>inviteFriend(id,p)]],true));}}
  return;}
 B.appendChild(el('div','hint','รหัสห้อง'));B.appendChild(el('div','code',COOP.code));
 const cp=el('button','btn small ghost','📋 คัดลอกรหัส');cp.addEventListener('click',()=>{try{navigator.clipboard.writeText(COOP.code);toast('คัดลอกรหัส '+COOP.code+' แล้ว');}catch(e){}});B.appendChild(cp);
 const lb=el('div','lobby');
 const meP={n:prof().callsign||'PILOT',look:myLook()},hostP=COOP.host?meP:COOP.peer,guestP=COOP.host?COOP.peer:meP;
 for(const [p,lab] of [[hostP,'👑 HOST'],[guestP,'GUEST']]){const s=el('div','lslot'+(p?' full':''));
  if(p){s.appendChild(thumb(p.look,96));s.appendChild(el('b','',cleanName(p.n)||'PILOT'));s.appendChild(el('small','',lab+' · '+getMech(safeLook(p.look).m).name.split(' ').slice(1).join(' ')));}
  else s.appendChild(el('span','','รอผู้เล่น...'));lb.appendChild(s);}
 B.appendChild(lb);B.appendChild(el('div','cstat',COOP.status));
 if(COOP.host){const go=el('button','btn gold','▶ เริ่มเกม Co-op');go.disabled=!COOP.peer;go.addEventListener('click',()=>coopStartHost());B.appendChild(go);}
 if(runOnline()&&COOP.host&&!COOP.peer){const on=SOC.fr.filter(id=>SOC.online.has(id));if(on.length){B.appendChild(el('div','shead','ชวนเพื่อนที่ออนไลน์'));
  for(const id of on){const p=SOC.prof[id]||{};B.appendChild(frow(p,'ออนไลน์อยู่',[['🤝 ชวน','gold',()=>{if(sendInvite(id,COOP.code))toast('📨 ส่งคำชวนแล้ว');}]],true));}}}
 const lv=el('button','btn small red','ออกจากห้อง');lv.style.marginTop='10px';lv.addEventListener('click',()=>{coopLeave();renderCoop();sfx('click');});B.appendChild(lv);
}
/* ---------- start ---------- */
function makePlayer(m,x){return{x,y:H-130,r:6,hp:m.hp,maxHp:m.hp,power:m.team.startPow,fireT:0,inv:2.5,shield:m.team.shield,sp:0,m,alive:true,mT:0,tilt:0,od:0,odCd:0,beam:0,beamCd:0,beamCharge:0,trail:[],muzzle:0,subT:1,
 odMax:16*m.cdMul,beamMax:(ABIL[m.abil]||ABIL.beam).cd*m.cdMul,sw:null,opt:null,bar:0,barCd:0,barMax:24*m.cdMul};}
function coopStartHost(){
 if(!COOP.peer)return;coopSend({t:'go'});coopBegin();
}
function coopBegin(){
 COOP.on=true;COOP.over=false;COOP.rev=0;COOP.fx=[];COOP.press=[];COOP.picks=[];COOP.gmap={};COOP.imap={};COOP.sent=new WeakMap();COOP.ids=new WeakMap();COOP.lastSnap=0;COOP.lastIn=0;COOP.seq=0;
 startGame();coopRun=true;
 const pl=COOP.peer||{},L=safeLook(pl.look);
 if(COOP.host){P.x=W/2-60;const m2=buildMech(L.m,L.lo);COOP.p2=makePlayer(m2,W/2+60);COOP.p2.name=cleanName(pl.n)||'P2';COOP.ally=COOP.p2;
  for(const e of enemies)e.hp=e.maxHp=(e.maxHp||e.hp)*1.4;}
 else{P.x=W/2+60;enemies=[];eb=[];pb=[];items=[];COOP.ally={x:W/2-60,y:H-130,tilt:0,alive:true,inv:0,beam:0,shield:0,od:0,hp:1,maxHp:1,m:buildMech(L.m,L.lo),name:cleanName(pl.n)||'P1'};}
 banner={text:'CO-OP MISSION',sub:'🤝 '+(prof().callsign||'PILOT')+' + '+(cleanName(pl.n)||'PILOT'),t:3,dur:3};
}
function coopPeerLost(){
 if(!COOP.on)return;
 if(COOP.host){COOP.p2=null;COOP.ally=null;toast('เพื่อนหลุดจากเกม — เล่นต่อคนเดียวได้');}
 else{toast('หัวหน้าห้องหลุด — จบเกม');coopFinishGuest(null);}
}
/* ---------- messages ---------- */
function coopMsg(m){
 if(!m||typeof m!=='object')return;
 if(m.t==='go'&&!COOP.host){if(state==='play'||state==='pause')return;coopBegin();return;}
 if(m.t==='bye'){return;}
 if(!COOP.on)return;
 if(COOP.host){if(m.t==='in')coopInput(m);return;}
 if(m.t==='s')coopApplySnap(m);
 else if(m.t==='over')coopFinishGuest(m);
}
/* host: guest input */
function coopInput(m){const p=COOP.p2;if(!p)return;
 if(typeof m.x==='number'&&typeof m.y==='number'){p.tx=clamp(m.x,22,W-22);p.ty=clamp(m.y,60,H-40);}
 p.alive=!!m.a;p.hp=clamp(+m.hp||0,0,p.maxHp);p.inv=Math.max(p.inv,0);p.guestInv=+m.inv||0;p.bar=+m.bar||0;
 if(Array.isArray(m.k))for(const k of m.k.slice(0,6))COOP.press.push(k);
 if(Array.isArray(m.pk))for(const id of m.pk.slice(0,20))COOP.picks.push(id);
}
/* host: simulate P2 for one frame */
function coopHostStep(dt){
 const p2=COOP.p2,P1=P;
 // revive / game over rules
 if(P1&&!P1.alive&&p2&&p2.alive&&!COOP.over){COOP.rev+=dt;deadT=Math.max(deadT,0.5);if(COOP.rev>=REVIVE){COOP.rev=0;P1.alive=true;P1.hp=Math.ceil(P1.maxHp/2);P1.inv=3;$('hud').classList.add('show');addText(P1.x,P1.y-40,'REVIVE!','#7affb0',20);sfx('power');}}
 else if(P1&&P1.alive)COOP.rev=0;
 if(!p2)return;
 if(p2.tx!==undefined){const ox=p2.x;p2.x+=(p2.tx-p2.x)*Math.min(1,dt*14);p2.y+=(p2.ty-p2.y)*Math.min(1,dt*14);p2.tilt+=(clamp((p2.x-ox)/(dt*p2.m.speed+0.001),-1,1)*0.18-p2.tilt)*Math.min(1,dt*10);}
 for(const id of COOP.picks.splice(0)){const it=COOP.imap[id];const i=it?items.indexOf(it):-1;if(i>=0){items.splice(i,1);if(p2.alive){P=p2;try{collect(it);}finally{P=P1;}}}}
 if(!p2.alive)return;
 P=p2;
 try{
  if(p2.shield>0)p2.shield-=dt;if(p2.inv>0)p2.inv-=dt;
  for(const k of COOP.press.splice(0)){if(k==='q')useOD();else if(k==='e')useAbil();else if(k==='r')useBar();else if(k==='x'&&!cutin){fullBurst();if(cutin)COOP.burst2=true;}}
  p2.fireT-=dt;let g=0;while(p2.fireT<=0&&g++<3)fireWeapon();
  specials(dt);skillsUpdate(dt);
 }finally{P=P1;}
}
/* host: build + send a snapshot */
const R1=v=>Math.round(v*10)/10;
const SKIP=new Set(['hitSet','tgt','parent','_tx','_ty','_vx','_vy','_st']);
function objDelta(o,full){
 const last=COOP.sent.get(o)||{},out={};let n=0;
 for(const k in o){if(SKIP.has(k))continue;let v=o[k];const t=typeof v;
  if(t==='number')v=Number.isFinite(v)?R1(v):0;else if(t==='object'&&v!==null){try{v=JSON.stringify(v);if(v.length>600)continue;}catch(e){continue;}v='§'+v;}else if(t==='function'||t==='undefined')continue;
  if(full||last[k]!==v){out[k]=v;last[k]=v;n++;}}
 COOP.sent.set(o,last);return n?out:null;
}
const idOf=o=>{let i=COOP.ids.get(o);if(!i){i=COOP.nid++;COOP.ids.set(o,i);}return i;};
function coopSnap(){
 const pal=[],pi={};const P_=v=>{v=String(v);if(pi[v]===undefined){pi[v]=pal.length;pal.push(v);}return pi[v];};
 const E=[];for(const e of enemies){if(e.hp<=0)continue;const id=idOf(e),isNew=!COOP.sent.has(e),d=objDelta(e,isNew);E.push(d?[id,d]:[id]);}
 let B=null;if(boss){const isNew=!COOP.sent.has(boss);B=[idOf(boss),objDelta(boss,isNew)||{}];}
 const EB=[];const ebs=eb.length>260?eb.slice(-260):eb;
 for(const b of ebs)EB.push([R1(b.x),R1(b.y),R1(b.vx),R1(b.vy),R1(b.r),P_(b.col||'#ff4a6a'),(b.g?R1(b.g):0),b.wob?1:0]);
 const PB=[];const pbs=pb.length>160?pb.slice(-160):pb;
 for(const b of pbs)PB.push([R1(b.x),R1(b.y),R1(b.vx),R1(b.vy),R1(b.r),P_(b.col||'#fff'),P_(b.kind||'beam'),R1(b.len||0),R1(b.rot||0)]);
 const IT=items.map(it=>{const id=idOf(it);COOP.imap[id]=it;return[id,it.type,R1(it.x),R1(it.y),it.val||1];});
 const p1=P;
 const s={t:'s',n:++COOP.seq,sc:score,st:stage,k:kills,rc:runCoins,cm:coinMul.t>0?[coinMul.m,R1(coinMul.t)]:0,cb:combo,sT:R1(stageTime),w:R1(warp),fl:R1(flash),sh:R1(shake),bw:R1(bossWarn),gt:R1(gameT),
  bn:banner?{text:banner.text,sub:banner.sub,t:R1(banner.t),dur:banner.dur}:null,cut:cutin?{t:R1(cutin.t),dur:cutin.dur}:null,
  p1:[R1(p1.x),R1(p1.y),R1(p1.tilt),p1.alive?1:0,R1(Math.max(0,p1.inv)),R1(p1.beam),R1(p1.od),R1(Math.max(0,p1.shield)),p1.hp,p1.maxHp,R1(p1.bar||0)],
  p2s:COOP.p2?[COOP.p2.power,R1(COOP.p2.sp),COOP.p2.sw?COOP.p2.sw.type:'',COOP.p2.sw?R1(COOP.p2.sw.t):0,COOP.p2.sw?COOP.p2.sw.max:0]:null,
  pal,e:E,b:B,eb:EB,pb:PB,it:IT,fx:COOP.fx.splice(0,60),
  str:strikes.length?JSON.parse(JSON.stringify(strikes)):null,bfx:burstFx.length?JSON.parse(JSON.stringify(burstFx)):null,bo:bolts.length?JSON.parse(JSON.stringify(bolts)):null,rv:R1(COOP.rev)};
 coopSend(s);
}
/* ---------- guest side ---------- */
function coopApplySnap(s){
 if(s.n<=COOP.seq)return;COOP.seq=s.n;const now=performance.now(),gap=COOP.prevSnap?Math.min(0.3,(now-COOP.prevSnap)/1000):COOP_SNAP;COOP.prevSnap=now;
 score=s.sc;stage=s.st;kills=s.k;runCoins=s.rc;coinMul=s.cm?{m:s.cm[0],t:s.cm[1]}:{m:1,t:0};combo=s.cb;stageTime=s.sT;warp=s.w;bossWarn=s.bw;
 if(s.fl>flash)flash=s.fl;if(s.sh>shake)shake=s.sh;
 banner=s.bn;
 if(s.cut){if(!cutin)cutin={t:s.cut.t,dur:s.cut.dur};}else if(cutin&&!s.cut)cutin=null;
 const pal=s.pal||[];
 // enemies (delta)
 const seen=new Set(),list=[];
 for(const row of s.e){const id=row[0],d=row[1];let e=COOP.gmap[id];
  if(!e){if(!d)continue;e=COOP.gmap[id]={};}
  if(d)applyDelta(e,d,!e._st);e._st=1;seen.add(id);list.push(e);}
 for(const id in COOP.gmap)if(!seen.has(+id)&&!(s.b&&s.b[0]===+id))delete COOP.gmap[id];
 for(const e of list){if(e._ptx!==undefined&&gap>0){e._vx=(e._tx-e._ptx)/gap;e._vy=(e._ty-e._pty)/gap;}e._ptx=e._tx;e._pty=e._ty;}
 enemies=list;
 if(s.b){let b=COOP.gmap[s.b[0]];if(!b){b=COOP.gmap[s.b[0]]={};}applyDelta(b,s.b[1],!b._st);b._st=1;boss=b;}else boss=null;
 eb=s.eb.map(a=>({x:a[0],y:a[1],vx:a[2],vy:a[3],r:a[4],col:pal[a[5]],g:a[6]||0,gz:0}));
 pb=s.pb.map(a=>({x:a[0],y:a[1],vx:a[2],vy:a[3],r:a[4],col:pal[a[5]],kind:pal[a[6]],len:a[7]||undefined,rot:a[8]||0,life:1,dmg:0}));
 const old={};for(const it of items)if(it.cid)old[it.cid]=it;
 items=s.it.filter(a=>!COOP.picked||!COOP.picked.has(a[0])).map(a=>{const o=old[a[0]];if(o){o.tx=a[2];o.ty=a[3];return o;}return{cid:a[0],type:a[1],x:a[2],y:a[3],tx:a[2],ty:a[3],val:a[4],vx:0,vy:0,t:1};});
 strikes=s.str||[];burstFx=s.bfx||[];bolts=s.bo||[];
 const a=COOP.ally,p=s.p1;if(a){a.tx=p[0];a.ty=p[1];a.tilt=p[2];a.alive=!!p[3];a.inv=p[4];a.beam=p[5];a.od=p[6];a.shield=p[7];a.hp=p[8];a.maxHp=p[9];a.bar=p[10];if(a.x===undefined){a.x=p[0];a.y=p[1];}}
 if(s.p2s&&P){P.power=s.p2s[0];P.sp=s.p2s[1];if(s.p2s[2]){if(!P.sw||P.sw.type!==s.p2s[2])P.sw={type:s.p2s[2],t:s.p2s[3],max:s.p2s[4],cd:0};else P.sw.t=s.p2s[3];}else P.sw=null;}
 for(const f of s.fx||[])coopFx(f);
}
function applyDelta(o,d,first){
 for(const k in d){let v=d[k];if(typeof v==='string'&&v[0]==='§'){try{v=JSON.parse(v.slice(1));}catch(e){continue;}}
  if((k==='x'||k==='y')&&!first){o[k==='x'?'_tx':'_ty']=v;continue;}
  o[k]=v;if(k==='x')o._tx=v;if(k==='y')o._ty=v;}
}
function coopFx(f){
 const k=f[0];
 if(k==='x')explode(f[1],f[2],f[3],f[4]);
 else if(k==='s'){if(!thr('cf'+f[1],60))sfx(f[1]);}
 else if(k==='t')texts.push({x:f[1],y:f[2],txt:f[3],col:f[4],size:f[5],life:1});
 else if(k==='r')ringFx(f[1],f[2],f[3],f[4],f[5]);
}
function guestUpdate(dt){
 gameT+=dt;
 if(banner){banner.t-=dt;if(banner.t<=0)banner=null;}
 if(flash>0)flash-=dt;if(shake>0)shake=Math.max(0,shake-dt*30);
 for(const bo of bolts)bo.t-=dt;
 // own mech (same feel as solo)
 if(P.alive){const spd=P.m.speed;let dx=0,dy=0;
  if(keys.ArrowLeft||keys.KeyA)dx-=1;if(keys.ArrowRight||keys.KeyD)dx+=1;if(keys.ArrowUp||keys.KeyW)dy-=1;if(keys.ArrowDown||keys.KeyS)dy+=1;
  const ox=P.x;if(dx||dy){const l=Math.hypot(dx,dy);P.x+=dx/l*spd*dt;P.y+=dy/l*spd*dt;}
  if(ptr.on){const ddx=ptr.px-P.x,ddy=ptr.py-P.y,d=Math.hypot(ddx,ddy),mx=spd*2.6*dt;if(d>mx){P.x+=ddx/d*mx;P.y+=ddy/d*mx;}else{P.x=ptr.px;P.y=ptr.py;}}
  P.x=clamp(P.x,22,W-22);P.y=clamp(P.y,60,H-40);P.tilt+=(clamp((P.x-ox)/(dt*spd+0.001),-1,1)*0.18-P.tilt)*Math.min(1,dt*10);
  if(P.inv>0)P.inv-=dt;if(P.shield>0)P.shield-=dt;
  try{skillsUpdate(dt);}catch(e){}
 }else{
  const a=COOP.ally;if(a&&a.alive){COOP.rev+=dt;if(COOP.rev>=REVIVE){COOP.rev=0;P.alive=true;P.hp=Math.ceil(P.maxHp/2);P.inv=3;$('hud').classList.add('show');addText(P.x,P.y-40,'REVIVE!','#7affb0',20);sfx('power');}}
 }
 // world (smoothed / extrapolated between snapshots)
 const k=Math.min(1,dt*12);
 for(const e of enemies){if(e._tx!==undefined){e._tx+=(e._vx||0)*dt;e._ty+=(e._vy||0)*dt;e.x+=(e._tx-e.x)*k;e.y+=(e._ty-e.y)*k;}if(e.flash>0)e.flash-=dt;e.t=(e.t||0)+dt;}
 if(boss){if(boss._tx!==undefined){boss.x+=(boss._tx-boss.x)*k;boss.y+=(boss._ty-boss.y)*k;}boss.t=(boss.t||0)+dt;if(boss.flash>0)boss.flash-=dt;}
 const a=COOP.ally;if(a&&a.tx!==undefined){a.x+=(a.tx-a.x)*k;a.y+=(a.ty-a.y)*k;}
 for(const b of pb){b.x+=b.vx*dt;b.y+=b.vy*dt;}
 for(let i=eb.length-1;i>=0;i--){const b=eb[i];if(b.g)b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(P.alive){
   if(P.bar>0&&(b.x-P.x)**2+(b.y-P.y)**2<52*52){eb.splice(i,1);parts.push({x:b.x,y:b.y,vx:0,vy:0,life:.15,max:.15,size:10,col:'#7affb0',kind:'flash'});continue;}
   const rr=b.r*0.7+P.r;if((b.x-P.x)**2+(b.y-P.y)**2<rr*rr){eb.splice(i,1);hurtPlayer(1);continue;}
   if(P.shield>0&&(b.x-P.x)**2+(b.y-P.y)**2<38*38){eb.splice(i,1);}}}
 if(P.alive)for(const e of enemies){if(ET[e.type]&&!ET[e.type].ground&&(e.x-P.x)**2+(e.y-P.y)**2<((e.r||12)+P.r+4)**2){hurtPlayer(1);break;}}
 // items: local magnet + pick request
 for(let i=items.length-1;i>=0;i--){const it=items[i];if(it.tx!==undefined){it.x+=(it.tx-it.x)*k;it.y+=(it.ty-it.y)*k;}
  if(P.alive){const dx=P.x-it.x,dy=P.y-it.y,d=Math.hypot(dx,dy),mag=(it.type==='coin'?130:70);if(d<mag){it.x+=dx/d*500*dt;it.y+=dy/d*500*dt;it.tx=it.x;it.ty=it.y;}
   if(d<26){items.splice(i,1);(COOP.picked||(COOP.picked=new Set())).add(it.cid);COOP.picks.push(it.cid);
    if(it.type==='coin')sfx('coin');else{sfx('power');if(it.type==='H'&&P.hp<P.maxHp){P.hp++;addText(P.x,P.y-40,'REPAIR +1','#5aff8a',16);}else if(it.type==='S'){P.shield=9;addText(P.x,P.y-40,'I-FIELD SHIELD','#5ae0ff',16);}else if(it.type==='P')addText(P.x,P.y-40,'POWER UP!','#ffd75a',16);else if(SW[it.type])addText(P.x,P.y-46,SW[it.type].n+'!','#fff',18);}}}}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.94;p.vy*=0.94;if(p.vr)p.rot+=p.vr*dt;}
 for(let i=texts.length-1;i>=0;i--){const t=texts[i];t.life-=dt;t.y-=40*dt;if(t.life<=0)texts.splice(i,1);}
 // send input
 COOP.lastIn+=dt;if(COOP.lastIn>=COOP_IN){COOP.lastIn=0;
  coopSend({t:'in',x:R1(P.x),y:R1(P.y),a:P.alive?1:0,hp:P.hp,inv:R1(Math.max(0,P.inv)),bar:R1(P.bar||0),k:COOP.press.splice(0),pk:COOP.picks.splice(0)});}
}
function coopFinishGuest(m){
 if(!COOP.on)return;
 if(m){score=m.sc;stage=m.st;kills=m.k;runCoins=m.rc;}
 COOP.on=false;COOP.over=true;P.alive=false;$('hud').classList.remove('show');
 gameOver();
 $('oNet').textContent='🤝 รอบ Co-op ไม่นับในตารางอันดับ';
}
/* ---------- drawing the partner ---------- */
function drawAlly(){
 const a=COOP.ally;if(!a||!a.m)return;
 if(!a.alive){ctx.save();ctx.globalAlpha=.6;ctx.textAlign='center';ctx.font='700 11px '+FT;ctx.fillStyle='#ff9aaa';ctx.fillText('💀 '+a.name,a.x,a.y);ctx.restore();return;}
 if(a.beam>0){const w=60,bx=a.x,bot=a.y-40,c=a.m.colors.beam;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,a.beam*3)*0.85;
  const g=ctx.createLinearGradient(bx-w,0,bx+w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(bx-w,0,w*2,bot);ctx.restore();}
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.2;glowDot(ctx,a.x,a.y-4,40,a.m.colors.flame);ctx.restore();
 if(!(a.inv>0&&Math.floor(gameT*15)%2===0)){ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.tilt||0);ctx.scale(1.05,1.05);drawMech(ctx,a.m,gameT,1);ctx.restore();}
 if(a.shield>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(90,224,255,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(a.x,a.y-4,38,0,TAU);ctx.stroke();ctx.restore();}
 if(a.bar>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(122,255,176,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(a.x,a.y-4,50,0,TAU);ctx.stroke();ctx.restore();}
 ctx.save();ctx.textAlign='center';ctx.font='700 10px '+FT;ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(a.name,a.x,a.y+46);ctx.fillStyle='#8fd8ff';ctx.fillText(a.name,a.x,a.y+46);ctx.restore();
}
function drawCoopHUD(){
 const a=COOP.ally;if(!a)return;
 const x=8,y=H-92;glass(x,y,118,30,9,.55);ctx.save();ctx.textAlign='left';ctx.font='600 10px '+FT;ctx.fillStyle='#8fd8ff';ctx.fillText('🤝 '+cut(a.name||'ALLY',10),x+8,y+12);
 const hp=a.alive?clamp(a.hp/(a.maxHp||1),0,1):0;rr(x+8,y+17,102,6,3);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();if(hp>0){rr(x+8,y+17,Math.max(6,102*hp),6,3);ctx.fillStyle='#3ad8ff';ctx.fill();}
 if(!a.alive){ctx.fillStyle='#ff9aaa';ctx.font='700 9px '+FD;ctx.fillText('DOWN',x+80,y+12);}
 ctx.restore();
 if(P&&!P.alive&&a.alive){ctx.save();ctx.textAlign='center';ctx.font='900 20px '+FD;ctx.fillStyle='#7affb0';ctx.fillText('REVIVE IN '+Math.ceil(REVIVE-COOP.rev),W/2,H/2);ctx.restore();}
}
/* ---------- wraps ---------- */
{
 const isGuest=()=>COOP.on&&!COOP.host;
 const _up=update;update=function(dt){
  if(isGuest()){guestUpdate(dt);feelUpdate(dt);return;}
  _up(dt);
  if(COOP.on&&COOP.host&&state==='play'){coopHostStep(dt);COOP.lastSnap+=dt;if(COOP.lastSnap>=COOP_SNAP){COOP.lastSnap=0;coopSnap();}}
 };
 const _ds=drawStrikes;drawStrikes=function(){_ds();if(COOP.on)drawAlly();};
 const _dh=drawHUD;drawHUD=function(){_dh();if(COOP.on)drawCoopHUD();};
 // enemies split their aim between both pilots
 const _ue=updateEnemy;updateEnemy=function(e,dt){const p2=COOP.p2;if(COOP.on&&COOP.host&&p2&&p2.alive){if(e._tg===undefined)e._tg=Math.random()<0.5?1:2;if(e._tg===2||!P.alive){const P1=P;P=p2;try{return _ue(e,dt);}finally{P=P1;}}}return _ue(e,dt);};
 const _ub=updateBoss;updateBoss=function(dt){const p2=COOP.p2;if(COOP.on&&COOP.host&&p2&&p2.alive&&(Math.floor(gameT/3)%2===1||!P.alive)){const P1=P;P=p2;try{return _ub(dt);}finally{P=P1;}}return _ub(dt);};
 // host records effects for the guest
 const _ex=explode;explode=function(x,y,s,c){_ex(x,y,s,c);if(COOP.on&&COOP.host)COOP.fx.push(['x',R1(x),R1(y),R1(s||1),c||'#ffb040']);};
 const _at=addText;addText=function(x,y,t,c,s){_at(x,y,t,c,s);if(COOP.on&&COOP.host)COOP.fx.push(['t',R1(x),R1(y),String(t).slice(0,40),c||'#fff',s||16]);};
 const _sf=sfx;sfx=function(n){_sf(n);if(COOP.on&&COOP.host&&n!=='shot'&&n!=='click')COOP.fx.push(['s',n]);};
 const _rf=ringFx;ringFx=function(x,y,s,c,l){_rf(x,y,s,c,l);if(COOP.on&&COOP.host)COOP.fx.push(['r',R1(x),R1(y),R1(s),c,l||0.7]);};
 // P2's FULL BURST runs with P2 as the pilot
 const _be=burstExecute;burstExecute=function(){if(isGuest())return;if(COOP.burst2&&COOP.p2){COOP.burst2=false;const P1=P;P=COOP.p2;try{return _be();}finally{P=P1;}}return _be();};
 // guest: skill presses go to the host (and play locally for feel)
 const _od=useOD;useOD=function(){const c=P&&P.odCd;_od();if(isGuest()&&P&&P.odCd>0&&!(c>0))COOP.press.push('q');};
 const _ab=useAbil;useAbil=function(){const c=P&&P.beamCd;_ab();if(isGuest()&&P&&P.beamCd>0&&!(c>0))COOP.press.push('e');};
 const _br=useBar;useBar=function(){const c=P&&P.barCd;_br();if(isGuest()&&P&&P.barCd>0&&!(c>0))COOP.press.push('r');};
 const _fb=fullBurst;fullBurst=function(){if(isGuest()){if(P&&P.alive&&P.sp>=100&&!cutin){P.sp=0;P.inv=Math.max(P.inv,4);COOP.press.push('x');sfx('cutin');}return;}_fb();};
 // guest never resolves kills/drops itself
 for(const n of ['killEnemy','killBoss','hitE','hitB','dropItems','spawnBoss','spawnMini']){const f=window[n];window[n]=function(){if(isGuest())return;return f.apply(this,arguments);};}
 // co-op is harder: enemies and bosses get more HP
 const _se=spawnEnemy;spawnEnemy=function(){const e=_se.apply(this,arguments);if(COOP.on&&COOP.host&&e&&e.hp){e.hp*=1.4;if(e.maxHp)e.maxHp*=1.4;}return e;};
 const _sb2=spawnBoss;spawnBoss=function(){_sb2();if(COOP.on&&COOP.host&&boss&&!boss.wb){boss.hp*=1.5;boss.maxHp=(boss.maxHp||boss.hp)*1.5;}};
 // co-op cannot be paused (the other pilot keeps playing)
 const _pg=pauseGame;pauseGame=function(){if(COOP.on){showScreen('pause');ptr.on=false;return;}_pg();};
 const _rg=resumeGame;resumeGame=function(){if(COOP.on&&state==='play'){showScreen(null);return;}_rg();};
 // host: game over for both only when both pilots are down
 const _go=gameOver;gameOver=function(){
  if(COOP.on&&COOP.host){
   if(P&&!P.alive&&COOP.p2&&COOP.p2.alive&&!COOP.quit){deadT=1;return;}
   coopSend({t:'over',sc:score,st:stage,k:kills,rc:runCoins});COOP.on=false;COOP.over=true;
  }
  COOP.quit=false;_go();
 };
}
/* quitting from the pause menu during co-op ends it for this player */
{
 const q=$('quitBtn'),nq=q.cloneNode(true);q.parentNode.replaceChild(nq,q);
 nq.addEventListener('click',e=>{e.stopPropagation();initAudio();
  if(COOP.on&&!COOP.host){coopSend({t:'in',x:P.x,y:P.y,a:0,hp:0,k:[],pk:[]});coopFinishGuest(null);return;}
  if(COOP.on&&COOP.host)COOP.quit=true;
  $('hud').classList.remove('show');P.alive=false;gameOver();});
 const r=$('restartBtn'),nr=r.cloneNode(true);r.parentNode.replaceChild(nr,r);
 nr.addEventListener('click',e=>{e.stopPropagation();initAudio();if(COOP.code){openCoop();return;}startGame();});
}
tap('coopBtn',()=>openCoop());
tap('coopBack',()=>{sfx('click');state='menu';showScreen('menu');});
