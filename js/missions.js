"use strict";
/* ================== MISSIONS: daily missions, achievements, tutorial, first-time tips ================== */
if(!save.st||typeof save.st!=='object')save.st={};
if(!save.ach||typeof save.ach!=='object')save.ach={};
let RS={};const resetRS=()=>{RS={kills:0,ground:0,mini:0,boss:0,graze:0,skills:0,burst:0,coins:0,nohit:0,hitB:0};};resetRS();
const MAXK=new Set(['stage','score']);
/* ---------- daily ---------- */
const DPOOL=[
 {k:'kills',g:[80,150,250],r:[300,500,800],t:n=>`ทำลายศัตรู ${n} ตัว`,i:'💥'},
 {k:'ground',g:[20,40],r:[350,600],t:n=>`ทำลายรถถัง/ป้อมภาคพื้น ${n} เป้า`,i:'🛡'},
 {k:'boss',g:[1,2,3],r:[500,900,1300],t:n=>`ชนะบอส ${n} ตัว`,i:'👹'},
 {k:'mini',g:[2,4],r:[400,700],t:n=>`ทำลาย Mini Boss ${n} ตัว`,i:'⚔'},
 {k:'graze',g:[60,150],r:[350,650],t:n=>`บินเฉียดกระสุน (GRAZE) ${n} ครั้ง`,i:'✨'},
 {k:'skills',g:[10,20],r:[300,550],t:n=>`ใช้สกิล ⚡☄🛡 รวม ${n} ครั้ง`,i:'⚡'},
 {k:'burst',g:[2,4],r:[350,650],t:n=>`ใช้ FULL BURST ${n} ครั้ง`,i:'🌟'},
 {k:'stage',g:[3,4,5],r:[400,700,1100],t:n=>`ไปถึงด่าน ${n} ในรอบเดียว`,i:'🗺'},
 {k:'score',g:[30000,80000],r:[400,800],t:n=>`ทำคะแนน ${n.toLocaleString()} ในรอบเดียว`,i:'🏆'},
 {k:'coins',g:[200,500],r:[300,600],t:n=>`เก็บเหรียญในด่าน ${n} เหรียญ`,i:'🪙'},
 {k:'runs',g:[3,5],r:[250,450],t:n=>`ออกรบ ${n} รอบ`,i:'🚀'},
 {k:'wb',g:[1],r:[400],t:()=>`ตี World Boss 1 ครั้ง`,i:'👹'},
 {k:'coop',g:[1],r:[600],t:()=>`เล่น Co-op กับเพื่อน 1 รอบ`,i:'🤝'},
];
const DBONUS=1500;
function dayKey(d=new Date()){return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();}
function dailyList(){
 const dk=dayKey();let sd=dk*9301+49297;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
 const pool=DPOOL.slice(),out=[];
 while(out.length<3){const i=Math.floor(rnd()*pool.length),m=pool.splice(i,1)[0];const lv=Math.floor(rnd()*m.g.length);out.push({k:m.k,goal:m.g[lv],rw:m.r[lv],txt:m.t(m.g[lv]),i:m.i});}
 return out;
}
function dm(){const dk=dayKey();if(!save.dm||save.dm.d!==dk)save.dm={d:dk,p:{},c:[],b:0};return save.dm;}
/* ---------- achievements ---------- */
const sumLv=()=>{try{const B=baseObj();let s=0;for(const k in B.lv)s+=B.lv[k]|0;return s;}catch(e){return 0;}};
const ACH=[
 {id:'kills',n:'นักล่า',i:'💥',d:'ทำลายศัตรูรวม',g:[100,1000,5000,20000],r:[300,1500,5000,15000]},
 {id:'ground',n:'ทลายป้อม',i:'🛡',d:'ทำลายเป้าภาคพื้นรวม',g:[50,500,2000],r:[400,2000,6000]},
 {id:'boss',n:'ผู้ปราบบอส',i:'👹',d:'ชนะบอสรวม',g:[1,10,50,150],r:[500,2500,8000,20000]},
 {id:'mini',n:'นักล่ามินิบอส',i:'⚔',d:'ทำลาย Mini Boss รวม',g:[5,50,200],r:[500,3000,9000]},
 {id:'stage',n:'นักสำรวจจักรวาล',i:'🗺',d:'ด่านไกลสุดที่ไปถึง',g:[3,6,12,18],r:[500,2500,10000,25000]},
 {id:'score',n:'นักบินระดับเอซ',i:'🏆',d:'คะแนนสูงสุดในรอบเดียว',g:[50000,200000,1000000,3000000],r:[500,2500,10000,25000]},
 {id:'graze',n:'เฉียดตาย',i:'✨',d:'GRAZE รวม',g:[200,2000,10000],r:[400,2500,8000]},
 {id:'burst',n:'ฟูลเบิร์สต์',i:'🌟',d:'ใช้ FULL BURST รวม',g:[10,100,500],r:[400,2500,8000]},
 {id:'skills',n:'ผู้ใช้สกิล',i:'⚡',d:'ใช้สกิลรวม',g:[50,500,2000],r:[300,2000,6000]},
 {id:'coins',n:'นักสะสม',i:'🪙',d:'เก็บเหรียญในด่านรวม',g:[1000,10000,100000],r:[300,2500,12000]},
 {id:'nohit',n:'ไร้รอยขีดข่วน',i:'💎',d:'ชนะบอสโดยไม่โดนยิงเลย',g:[1,10,30],r:[1000,6000,18000]},
 {id:'runs',n:'ทหารผ่านศึก',i:'🎖',d:'ออกรบรวม',g:[10,100,500],r:[300,2500,8000]},
 {id:'wb',n:'ผู้ท้าชิง World Boss',i:'👹',d:'ตี World Boss รวม',g:[1,20,100],r:[400,3000,10000]},
 {id:'coop',n:'คู่หูไร้เทียมทาน',i:'🤝',d:'เล่น Co-op รวม',g:[1,10,50],r:[800,4000,12000]},
 {id:'friends',n:'มิตรภาพ',i:'👫',d:'จำนวนเพื่อน',g:[1,5,15],r:[500,2000,6000],v:()=>save.st.friends|0},
 {id:'mechs',n:'โรงเก็บหุ่น',i:'🤖',d:'จำนวนหุ่นที่มี',g:[3,10,25,50],r:[500,3000,12000,40000],v:()=>save.owned.length},
 {id:'parts',n:'ช่างแต่งหุ่น',i:'🔧',d:'จำนวนชิ้นส่วนที่มี',g:[5,20,50],r:[500,3000,10000],v:()=>(save.parts||[]).length},
 {id:'base',n:'ผู้บัญชาการฐาน',i:'🛰',d:'เลเวลอาคารรวมในฐานทัพ',g:[5,20,50],r:[500,3000,10000],v:sumLv},
];
const achVal=a=>a.v?a.v():(save.st[a.id]|0);
function achClaimable(a){const t=save.ach[a.id]|0;return t<a.g.length&&achVal(a)>=a.g[t];}
function anyClaim(){const d=dm(),L=dailyList();if(L.some((m,i)=>!d.c.includes(i)&&(d.p[m.k]|0)>=m.goal))return true;if(!d.b&&d.c.length===3)return true;return ACH.some(achClaimable);}
/* ---------- tracking ---------- */
let coopRun=false;
function track(k,n=1){
 if(!P||!(state==='play'||state==='pause'))return;
 if(wbMode&&k!=='wb'&&k!=='skills'&&k!=='burst'&&k!=='graze')return;
 RS[k]=(RS[k]||0)+n;
 if(MAXK.has(k)){save.st[k]=Math.max(save.st[k]|0,n);}else save.st[k]=(save.st[k]|0)+n;
 const d=dm();if(MAXK.has(k))d.p[k]=Math.max(d.p[k]|0,n);else d.p[k]=(d.p[k]|0)+n;
}
function trackAlways(k,n=1){const d=dm();if(MAXK.has(k)){save.st[k]=Math.max(save.st[k]|0,n);d.p[k]=Math.max(d.p[k]|0,n);}else{save.st[k]=(save.st[k]|0)+n;d.p[k]=(d.p[k]|0)+n;}}
/* ---------- screen ---------- */
let misTab='daily';
function openMissions(){state='missions';showScreen('missions');renderMissions();sfx('click');}
function fmtLeftDay(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);const ms=m-n,h=Math.floor(ms/36e5),mi=Math.floor(ms%36e5/6e4);return h+' ชม. '+mi+' นาที';}
function misRow(icon,title,sub,cur,goal,reward,state2,onClaim){
 const r=el('div','mrow'+(state2==='claim'?' ready':state2==='done'?' done':''));
 r.appendChild(el('div','mi',icon));
 const mid=el('div','mm');mid.appendChild(el('b','',title));if(sub)mid.appendChild(el('small','',sub));
 const bar=el('div','mbar');const fill=el('i');fill.style.width=Math.round(clamp(cur/goal,0,1)*100)+'%';bar.appendChild(fill);mid.appendChild(bar);
 mid.appendChild(el('small','mp',Math.min(cur,goal).toLocaleString()+' / '+goal.toLocaleString()));r.appendChild(mid);
 const b=el('button','btn small mclaim'+(state2==='claim'?' gold':''));
 if(state2==='done'){b.textContent='✔ รับแล้ว';b.disabled=true;}
 else{b.innerHTML=coinHTML(reward);b.disabled=state2!=='claim';if(state2==='claim')b.addEventListener('click',e=>{e.stopPropagation();onClaim();});}
 r.appendChild(b);return r;
}
function payout(n,why){save.coins+=n;persist();sfx('buy');toast(`🎉 ${why}<br>ได้รับ ${coinHTML(n)}`);refreshCoins();renderMissions();}
function renderMissions(){
 $('tabDaily').classList.toggle('on',misTab==='daily');$('tabAch').classList.toggle('on',misTab==='ach');
 const L=$('misList');L.textContent='';
 if(misTab==='daily'){
  const d=dm(),list=dailyList();
  L.appendChild(el('div','mhead','📅 ภารกิจวันนี้ · รีเซ็ตใน '+fmtLeftDay()));
  list.forEach((m,i)=>{const cur=d.p[m.k]|0,st=d.c.includes(i)?'done':cur>=m.goal?'claim':'go';
   L.appendChild(misRow(m.i,m.txt,'',cur,m.goal,m.rw,st,()=>{if(d.c.includes(i))return;d.c.push(i);payout(m.rw,'ภารกิจสำเร็จ: '+m.txt);}));});
  const st=d.b?'done':d.c.length===3?'claim':'go';
  L.appendChild(misRow('🎁','โบนัสทำครบทั้ง 3 ภารกิจ','รับเพิ่มอีกก้อนใหญ่!',d.c.length,3,DBONUS,st,()=>{if(d.b)return;d.b=1;payout(DBONUS,'โบนัสภารกิจรายวันครบ 3 รายการ');}));
 }else{
  const sorted=ACH.slice().sort((a,b)=>(achClaimable(b)?1:0)-(achClaimable(a)?1:0));
  for(const a of sorted){const t=save.ach[a.id]|0,maxed=t>=a.g.length,goal=a.g[Math.min(t,a.g.length-1)],v=achVal(a);
   const stars='★'.repeat(t)+'☆'.repeat(a.g.length-t);
   L.appendChild(misRow(a.i,a.n+'  '+stars,a.d,v,goal,maxed?0:a.r[t],maxed?'done':v>=goal?'claim':'go',()=>{if(!achClaimable(a))return;const rw=a.r[save.ach[a.id]|0];save.ach[a.id]=(save.ach[a.id]|0)+1;payout(rw,'ปลดล็อกความสำเร็จ: '+a.n);}));}
 }
}
tap('misBtn',()=>openMissions());
tap('misBack',()=>{sfx('click');state='menu';showScreen('menu');});
tap('tabDaily',()=>{misTab='daily';sfx('click');renderMissions();});
tap('tabAch',()=>{misTab='ach';sfx('click');renderMissions();});
/* ---------- tutorial ---------- */
let TUT=null;
const TSTEPS=[
 {t:'บังคับหุ่น',d:()=>'ลากนิ้วบนจอ หรือกดลูกศร / WASD เพื่อบินไปมา',chk:s=>s.mv>260},
 {t:'โจมตีศัตรู',d:()=>CFG.auto?'หุ่นยิงอัตโนมัติ — ทำลายศัตรูให้ได้ 5 ตัว':'แตะจอค้าง หรือกด J ค้างเพื่อยิง — ทำลายศัตรู 5 ตัว',chk:s=>RS.kills-s.k0>=5},
 {t:'เก็บไอเทม',d:()=>'P = พลังยิง · H = ซ่อมเกราะ · S = โล่ · ตัวอักษรสีอื่น = อาวุธพิเศษ · 🪙 เหรียญใช้ซื้อหุ่น',time:6,go:()=>{items.push({x:P.x,y:P.y-170,vx:0,vy:-30,type:'P',t:0});}},
 {t:'⚡ OVERDRIVE',d:()=>'กดปุ่ม ⚡ ขวาล่าง (หรือ Q) ยิงเร็วขึ้น 2 เท่า',hi:'skOd',go:()=>{P.odCd=0;},chk:()=>P.od>0},
 {t:'☄ สกิลประจำหุ่น',d:()=>'กดปุ่ม ☄ (หรือ E) — หุ่นแต่ละตัวมีสกิลไม่เหมือนกัน',hi:'skBeam',go:()=>{P.beamCd=0;},chk:()=>P.beamCd>0},
 {t:'🛡 BARRIER',d:()=>'กดปุ่ม 🛡 (หรือ R) กันกระสุนและสะท้อนกลับไปหาศัตรู',hi:'skBar',go:()=>{P.barCd=0;},chk:()=>P.bar>0},
 {t:'FULL BURST',d:()=>'เกจเต็มแล้ว! กดปุ่ม FULL BURST (หรือ Space) ปล่อยท่าไม้ตาย',hi:'skUlt',go:()=>{P.sp=100;},chk:()=>!!cutin||RS.burst>0},
 {t:'GRAZE เฉียดกระสุน',d:()=>'บินเฉียดกระสุนศัตรูแบบไม่โดน ได้แต้มและชาร์จเกจเร็วขึ้น — คนเก่งชอบเสี่ยง!',time:6},
 {t:'พร้อมรบแล้ว!',d:()=>'ทำภารกิจรายวันรับเหรียญ · ซื้อหุ่นและชิ้นส่วน · ชวนเพื่อนเล่น Co-op',time:4},
];
function tutStart(){TUT={i:-1,mv:0,lx:P.x,ly:P.y,k0:0,t:0};$('tut').classList.add('show');tutNext();}
function tutNext(){
 if(!TUT)return;document.querySelectorAll('.tutHi').forEach(e=>e.classList.remove('tutHi'));
 TUT.i++;TUT.t=0;TUT.k0=RS.kills;
 if(TUT.i>=TSTEPS.length){tutEnd(true);return;}
 const s=TSTEPS[TUT.i];if(s.go)s.go();if(s.hi)$(s.hi).classList.add('tutHi');
 $('tutN').textContent='สอนเล่น '+(TUT.i+1)+' / '+TSTEPS.length;$('tutT').textContent=s.t;$('tutD').textContent=s.d();$('tutP').style.width='0%';
 if(TUT.i>0)sfx('power');
}
function tutEnd(done){
 document.querySelectorAll('.tutHi').forEach(e=>e.classList.remove('tutHi'));
 $('tut').classList.remove('show');TUT=null;CFG.tut=true;saveCfg();
 if(done){save.coins+=500;persist();toast('🎓 จบการสอนเล่น!<br>ของขวัญนักบินใหม่ '+coinHTML(500));}
}
function tutUpdate(dt){
 if(!TUT||!P)return;const s=TSTEPS[TUT.i];if(!s)return;
 TUT.mv+=Math.hypot(P.x-TUT.lx,P.y-TUT.ly);TUT.lx=P.x;TUT.ly=P.y;TUT.t+=dt;
 stageTime=Math.min(stageTime,8);
 let p=s.time?TUT.t/s.time:0;
 if(s.chk){p=s.chk===TSTEPS[0].chk?TUT.mv/260:s.chk===TSTEPS[1].chk?(RS.kills-TUT.k0)/5:0;if(TUT.t>0.6&&s.chk(TUT))p=1;}
 $('tutP').style.width=Math.round(clamp(p,0,1)*100)+'%';
 if(p>=1&&TUT.t>0.6)tutNext();
}
tap('tutSkip',()=>{tutEnd(false);sfx('click');});
/* ---------- first-time tips ---------- */
const TIPS={
 hangar:'🛠 <b>ร้านค้า</b> — ซื้อหุ่นใหม่ แต่งชิ้นส่วน และดู <b>สเตตัสรวม</b>: ทุกอย่างที่ซื้อช่วยให้หุ่นทุกตัวเก่งขึ้น',
 base:'🛰 <b>ฐานทัพ</b> — สร้างอาคารเพื่อโบนัสถาวร เครื่องขุดผลิตเหรียญให้ทุกชั่วโมง',
 wb:'👹 <b>World Boss</b> — แข่งกันทำดาเมจใน 75 วินาที ได้เหรียญวันละ 5 ครั้ง',
 missions:'🎯 <b>ภารกิจ</b> — ภารกิจใหม่ทุกวัน ทำครบ 3 รายการรับโบนัสก้อนใหญ่',
 social:'👥 <b>เพื่อน & กิลด์</b> — เพิ่มเพื่อนด้วยชื่อนักบิน หรือรวมกลุ่มเป็นกิลด์',
 coop:'🤝 <b>Co-op</b> — สร้างห้องแล้วส่งรหัสให้เพื่อน บินช่วยกันได้ 2 คน',
 boss:'👹 <b>บอสมาแล้ว!</b> หลบกระสุน ใช้ ☄ และเก็บ FULL BURST ไว้ตอนนี้',
 mini:'⚔ <b>Mini Boss</b> — ทนกว่าศัตรูทั่วไป ทำลายแล้วได้ไอเทมเพียบ',
 it_P:'<b>P</b> = เพิ่มพลังยิง (สูงสุด 5 ขั้น)',it_H:'<b>H</b> = ซ่อมเกราะ +1',it_S:'<b>S</b> = โล่กันกระสุน 9 วินาที',
};
function tip(id,html){if(CFG.tips[id])return;const h=html||TIPS[id];if(!h)return;CFG.tips[id]=1;saveCfg();setTimeout(()=>toast(h),300);}
/* ---------- wraps ---------- */
{
 const _start=startGame;startGame=function(wb){resetRS();coopRun=false;_start(wb);if(wb!==true&&!CFG.tut&&!(typeof COOP!=='undefined'&&COOP.on))tutStart();};
 const _ke=killEnemy;killEnemy=function(e){_ke(e);track('kills');if(ET[e.type]&&ET[e.type].ground)track('ground');if(e.type==='mini')track('mini');};
 const _kb=killBoss;killBoss=function(){const wb=boss&&boss.wb;_kb();if(!wb){track('boss');if(!RS.hitB)track('nohit');}};
 const _sb=spawnBoss;spawnBoss=function(){_sb();RS.hitB=0;if(!wbMode)tip('boss');};
 const _sm=spawnMini;spawnMini=function(){_sm();tip('mini');};
 const _hp=hurtPlayer;hurtPlayer=function(d){if(TUT)return;const h=P.hp,s=P.shield;_hp(d);if(P.hp<h||P.shield<s)RS.hitB=(RS.hitB||0)+1;};
 const _col=collect;collect=function(it){_col(it);if(it.type==='coin')track('coins',it.val);else if(TIPS['it_'+it.type])tip('it_'+it.type);else if(SW[it.type])tip('it_'+it.type,`<b style="color:${SW[it.type].c}">${it.type} · ${SW[it.type].n}</b> — ${SW[it.type].th}`);};
 const _od=useOD;useOD=function(){const c=P&&P.odCd;_od();if(P&&P.odCd>0&&!(c>0))track('skills');};
 const _ab=useAbil;useAbil=function(){const c=P&&P.beamCd;_ab();if(P&&P.beamCd>0&&!(c>0))track('skills');};
 const _bar=useBar;useBar=function(){const c=P&&P.barCd;_bar();if(P&&P.barCd>0&&!(c>0))track('skills');};
 const _fb=fullBurst;fullBurst=function(){const had=!!cutin;_fb();if(!had&&cutin)track('burst');};
 const _go=gameOver;gameOver=function(){
  if(TUT)tutEnd(false);
  if(!wbMode){trackAlways('runs');trackAlways('stage',stage);trackAlways('score',score);if(coopRun)trackAlways('coop');}
  else trackAlways('wb');
  _go();
  if(!wbMode&&$('oGraze')){$('oGraze').textContent=graze;
   const d=dm(),L=dailyList(),ready=L.filter((m,i)=>!d.c.includes(i)&&(d.p[m.k]|0)>=m.goal).length+ACH.filter(achClaimable).length;
   $('oMis').innerHTML=ready?`🎯 มีรางวัลภารกิจรอรับ <b>${ready}</b> รายการ — กดที่เมนูภารกิจ`:'';}
 };
 const _us=update;update=function(dt){_us(dt);if(TUT)tutUpdate(dt);};
 const _ss=showScreen;showScreen=function(id){_ss(id);if(id==='menu')$('misBtn').classList.toggle('dot',anyClaim());if(TIPS[id])tip(id);if(id!==null&&id!=='pause'&&TUT&&state!=='pause'&&state!=='play')tutEnd(false);};
}
