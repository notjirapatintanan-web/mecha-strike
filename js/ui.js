"use strict";
/* ================== SCREENS ================== */
function showScreen(id){
 for(const s of document.querySelectorAll('.screen'))s.classList.toggle('show',s.id===id);
 updateBadge();
 refreshCoins();$('toast').classList.remove('show');
 $('menuCP').textContent=teamStats().cp.toLocaleString();
 $('bestTxt').textContent=save.best.toLocaleString();
 const m=getMech(save.sel);$('menuMech').textContent='หุ่นที่ใช้: '+m.name+' — '+m.wpn;
}
function gameOver(){
 if(wbMode){wbFinish();return;}
 state='over';
 const bonus=Math.floor(score/150),clrX=(typeof CLEAR_X2!=='undefined'&&stage>CLEAR_X2)?2:1,dfc=(typeof DIFFS!=='undefined'&&DIFFS[runDiff])?DIFFS[runDiff].coin:1,earned=Math.round((runCoins+bonus)*(1+(P&&P.m&&P.m.team?P.m.team.coin:0))*dfc)*clrX;
 save.coins+=earned;save.maxStage=Math.max(save.maxStage||1,stage);const nb=score>save.best;if(nb)save.best=score;persist();
 $('oScore').textContent=score.toLocaleString();$('oBest').style.display=nb?'block':'none';
 $('oStage').textContent=stage;$('oKills').textContent=kills;$('oCoins').textContent='+'+runCoins;$('oBonus').textContent='+'+bonus;{const o=$('oDiff');if(o){const df=DIFFS[runDiff]||DIFFS[1];o.style.display=dfc===1?'none':'';o.innerHTML=`ระดับ <b style="color:${df.col}">${df.n}</b> เหรียญ <b>×${df.coin}</b>`;}}{const x=$('oX2');if(x){const left=(typeof CLEAR_X2!=='undefined'?CLEAR_X2:10)+1-stage;x.className='row x2'+(clrX>1?' on':'');x.innerHTML=clrX>1?'🎉 ผ่าน '+CLEAR_X2+' ด่าน เหรียญ <b>×2</b> <b>+'+(earned/2).toLocaleString()+'</b>':'ผ่านอีก <b>'+left+'</b> ด่าน รับเหรียญ ×2 ตอนจบ';}}$('oTotal').textContent=save.coins.toLocaleString();
 const rk=submitScore();
 $('oSrv').textContent=srvName(prof().cur);$('oRank').textContent=rk?'#'+rk:'-';
 $('hud').classList.remove('show');showScreen('over');
}
function openMap(){state='map';showScreen('map');renderMap();sfx('click');}
function drawPreview(g,th,w,h){
 if(th.space){g.fillStyle='#03040c';g.fillRect(0,0,w,h);
  for(let i=0;i<3;i++){const x=rand(0,w),y=rand(0,h),r=rand(40,90),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`hsla(${th.hue+i*30},80%,50%,.45)`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}
  g.fillStyle='#fff';for(let i=0;i<60;i++)g.fillRect(rand(0,w),rand(0,h),rand(.5,1.8),rand(.5,1.8));}
 if(th.gen){const rf=0.6,c=document.createElement('canvas');c.width=Math.ceil(W*rf);c.height=Math.ceil(CHK*rf);const gg=c.getContext('2d');gg.scale(rf,rf);
  let sd=7+th.id.length*31;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};th.gen(gg,W,CHK,r);
  g.drawImage(c,0,c.height*0.25,c.width,c.width*h/w,0,0,w,h);}
 if(th.rocks){for(let i=0;i<5;i++){const x=rand(10,w-10),y=rand(10,h-10),r=rand(6,16);g.fillStyle='#5a4a42';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+r*0.3,y+r*0.2,r*0.3,0,TAU);g.fill();}}
}
function renderMap(){
 const L=$('mapList');L.textContent='';const ms=save.maxStage||1;
 THEMES.forEach((th,i)=>{const open=ms>=i+1;const d=el('div','sector'+(open?' open':''));
  const cvs=document.createElement('canvas');cvs.width=240;cvs.height=160;drawPreview(cvs.getContext('2d'),th,240,160);d.appendChild(cvs);
  const info=el('div','si');info.appendChild(el('small','','SECTOR '+(i+1)+'  '+th.icon));info.appendChild(el('b','',th.name));info.appendChild(el('span','',th.th));
  info.appendChild(el('em','','ศัตรู: '+th.enemies));info.appendChild(el('em','','บอส: '+th.boss));info.appendChild(el('i','',open?'✔ ไปถึงแล้ว':'🔒 ยังไม่เคยไปถึง'));
  d.appendChild(info);L.appendChild(d);});
}
function statBar(lbl,v){return `<div class="stat"><span>${lbl}</span><i><b style="width:${Math.round(clamp(v,0,1)*100)}%"></b></i></div>`;}
let hangarTab='mech',partSlot='head',tryOn=null,pvMech=null;
function syncHangarTab(){$('tabMech').classList.toggle('on',hangarTab==='mech');$('tabParts').classList.toggle('on',hangarTab==='parts');$('tabStats').classList.toggle('on',hangarTab==='stats');
 $('list').style.display=hangarTab==='mech'?'':'none';$('partsView').classList.toggle('show',hangarTab==='parts');$('statsView').classList.toggle('show',hangarTab==='stats');
 if(hangarTab==='parts')buildParts();if(hangarTab==='stats')buildStats();}
function previewLo(){const lo=Object.assign({},loadoutOf(save.sel));if(tryOn){if(tryOn.id)lo[tryOn.slot]=tryOn.id;else delete lo[tryOn.slot];}return lo;}
function srow(lbl,f,val,d,inv){const dd=d?`<u class="${(d>0)!==!!inv?'':'neg'}">${d>0?'+':''}${d}</u> `:'';return `<div class="srow"><span>${lbl}</span><i><b style="width:${Math.round(clamp(f,0,1)*100)}%"></b></i><em>${dd}${val}</em></div>`;}
function updPreviewStats(){
 const a=buildMech(save.sel),b=buildMech(save.sel,previewLo());pvMech=b;
 const pc=v=>Math.round(v*100);
 $('pvStats').innerHTML=srow('เกราะ',b.hp/11,b.hp,b.hp-a.hp)+srow('ความเร็ว',(b.speed-240)/220,b.speed,b.speed-a.speed)
  +srow('พลังยิง',(b.dmgMul-0.9)/0.6,pc(b.dmgMul)+'%',pc(b.dmgMul)-pc(a.dmgMul))+srow('ยิงเร็ว',(1/b.rateMul-0.9)/0.5,pc(1/b.rateMul)+'%',pc(1/b.rateMul)-pc(1/a.rateMul))
  +srow('ชาร์จเบิร์สต์',(b.spMul-0.9)/0.6,pc(b.spMul)+'%',pc(b.spMul)-pc(a.spMul))+srow('คูลดาวน์',(1.1-b.cdMul)/0.6,pc(b.cdMul)+'%',pc(b.cdMul)-pc(a.cdMul),true)
  +(b.sub?`<div class="srow" style="color:#ffd75a">⚙ ${b.sub==='rocket'?'จรวดอัตโนมัติ':'ปืนใหญ่ไหล่อัตโนมัติ'}</div>`:'');
}
function equipPart(mid,slot,id){const lo=save.load[mid]=save.load[mid]||{};if(id)lo[slot]=id;else delete lo[slot];tryOn=null;persist();buildParts();}
function buyPart(mid,p){if(save.coins<p.price||save.parts.includes(p.id))return;const tb=tsig();save.coins-=p.price;save.parts.push(p.id);sfx('buy');equipPart(mid,p.slot,p.id);
 refreshCoins();teamToast(tb,'ซื้อ '+p.name+' สำเร็จ!');}
function buildParts(){
 const m=getMech(save.sel),lo=loadoutOf(m.id);$('pvName').textContent=m.name;
 const SB=$('slotBar');SB.textContent='';
 for(const sl of SLOTS){const b=el('button','slot'+(sl.id===partSlot?' on':'')+(lo[sl.id]?' eq':''));b.appendChild(el('span','',sl.icon));b.appendChild(el('small','',sl.name));
  b.onclick=()=>{partSlot=sl.id;tryOn=null;sfx('click');$('partList').scrollTop=0;buildParts();};SB.appendChild(b);}
 const L=$('partList'),keep=L.scrollTop;L.textContent='';
 const list=[{id:'',slot:partSlot,name:'STOCK',th:'ชิ้นส่วนเดิมของหุ่น',price:0}].concat(PARTS.filter(q=>q.slot===partSlot));
 for(const q of list){
  const owned=!q.id||save.parts.includes(q.id),eq=(lo[partSlot]||'')===q.id,trying=!!tryOn&&tryOn.id===q.id;
  const d=el('div','card pcard'+(eq?' sel':'')+(trying?' try':''));
  const cvs=document.createElement('canvas');cvs.width=200;cvs.height=200;d.appendChild(cvs);
  d.appendChild(el('div','nm',q.name));d.appendChild(el('div','th',q.th));d.appendChild(el('div','bn',q.id?bonusTxt(q):'ไม่มีโบนัส'));
  const b=el('button','btn small '+(eq?'ghost':owned?'':'gold'));
  if(eq){b.textContent='✔ ใส่อยู่';b.disabled=true;}
  else if(owned){b.textContent='ใส่';b.onclick=e=>{e.stopPropagation();sfx('click');equipPart(m.id,partSlot,q.id);};}
  else{priceBtn(b,q.price);b.onclick=e=>{e.stopPropagation();buyPart(m.id,q);};}
  d.appendChild(b);
  d.onclick=()=>{tryOn=(eq||trying)?null:{slot:partSlot,id:q.id};sfx('click');buildParts();};
  L.appendChild(d);
  const lo2=Object.assign({},lo);if(q.id)lo2[partSlot]=q.id;else delete lo2[partSlot];
  const c=cvs.getContext('2d');c.setTransform(2,0,0,2,0,0);
  const rg=c.createRadialGradient(50,50,4,50,50,50);rg.addColorStop(0,'rgba(80,120,255,.3)');rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.fillRect(0,0,100,100);
  const sc=(m.pv||1.45)*0.8;c.translate(50,55);c.scale(sc,sc);drawMech(c,buildMech(m.id,lo2),1.3,0.6);
 }
 L.scrollTop=keep;
 updPreviewStats();
}
function drawPartsPreview(){
 if(state!=='hangar'||hangarTab!=='parts'||!pvMech)return;
 const cvs=$('pvCv'),c=cvs.getContext('2d'),t=performance.now()/1000;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cvs.width,cvs.height);c.setTransform(2,0,0,2,0,0);
 c.save();c.translate(80,128);c.scale(1,.32);c.strokeStyle='rgba(120,200,255,.55)';c.lineWidth=2;c.beginPath();c.arc(0,0,48,0,TAU);c.stroke();
 c.setLineDash([6,8]);c.lineDashOffset=-t*30;c.strokeStyle='rgba(120,200,255,.35)';c.beginPath();c.arc(0,0,58,0,TAU);c.stroke();c.restore();
 const sc=(pvMech.pv||1.45)*1.12;c.translate(80,78+Math.sin(t*1.6)*3);c.scale(sc,sc);drawMech(c,pvMech,t,1);
}
function buildHangar(){
 syncHangarTab();
 const L=$('list');L.innerHTML='';
 MECHS.forEach(m=>{
  const owned=save.owned.includes(m.id),sel=save.sel===m.id;
  const d=document.createElement('div');d.className='card'+(sel?' sel':'')+(m.limited?' ltd':'');
  const bm=owned?buildMech(m.id):m;
  d.innerHTML=`${m.limited?'<div class="ltdTag">★ PATCH LIMITED</div>':''}<canvas width="240" height="240"></canvas><div class="nm">${m.name}</div><div class="th">${m.th}</div><div class="wp">⚡ ${m.wpn}</div>${bm.nParts?`<div class="ptag">🔧 ใส่ชิ้นส่วน ${bm.nParts} ชิ้น</div>`:''}
   ${statBar('เกราะ',m.hp/12)}${statBar('ความเร็ว',(m.speed-250)/180)}${statBar('พลังยิง',m.power/5)}`;
  const b=document.createElement('button');b.className='btn small '+(sel?'ghost':owned?'':'gold');
  if(sel){b.textContent='✔ ใช้งานอยู่';b.disabled=true;b.style.filter='none';}
  else if(owned){b.textContent='เลือกใช้';b.onclick=()=>{save.sel=m.id;persist();sfx('click');buildHangar();showScreen('hangar');};}
  else{priceBtn(b,m.price);
   b.onclick=()=>buyMech(m);}
  d.appendChild(b);L.appendChild(d);
  const c=d.querySelector('canvas').getContext('2d');c.setTransform(2,0,0,2,0,0);
  const rg=c.createRadialGradient(60,60,5,60,60,60);rg.addColorStop(0,'rgba(80,120,255,.35)');rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.fillRect(0,0,120,120);
  const sc=m.pv||1.45;c.translate(60,66+(sc<1.3?4:0));c.scale(sc,sc);
  if(!owned)c.globalAlpha=.55;drawMech(c,owned?buildMech(m.id):m,1.3,0.6);
 });
}

/* ================== PHASE 3: coin UI, team stats tab, space base, world boss ================== */
const coinHTML=n=>`<svg class="ci"><use href="#ico-coin"/></svg>${Number(n).toLocaleString()}`;
let coinShown=null,coinAnimT=0;
function refreshCoins(){
 const els=document.querySelectorAll('.coinTxt'),target=save.coins;
 if(coinShown===null||coinShown===target){coinShown=target;els.forEach(e=>e.textContent=target.toLocaleString());return;}
 const from=coinShown,t0=performance.now();cancelAnimationFrame(coinAnimT);
 const step=now=>{const k=Math.min(1,(now-t0)/450);coinShown=Math.round(from+(target-from)*(1-Math.pow(1-k,3)));
  els.forEach(e=>e.textContent=coinShown.toLocaleString());if(k<1)coinAnimT=requestAnimationFrame(step);else coinShown=target;};
 document.querySelectorAll('.coinbar').forEach(b=>{b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');});
 coinAnimT=requestAnimationFrame(step);
}
function drawCoinIcon(c,x,y,r){
 const g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'#fff3a8');g.addColorStop(.5,'#ffc928');g.addColorStop(1,'#b86e00');
 c.fillStyle=g;c.strokeStyle='#7a4a00';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke();
 c.strokeStyle='rgba(255,245,180,.85)';c.beginPath();c.arc(x,y,r*.68,0,TAU);c.stroke();
}
function priceBtn(b,price){
 const lack=price-save.coins;b.className+=' buy';
 b.innerHTML=`<span>ซื้อ</span><span class="pr">${coinHTML(price)}</span>`+(lack>0?`<small class="lack">ขาดอีก ${lack.toLocaleString()}</small>`:'');
 b.disabled=lack>0;
}
function toast(html){const t=$('toast');t.innerHTML=html;t.classList.remove('show');void t.offsetWidth;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2800);}
const tsig=()=>{const T=teamStats();return{cp:T.cp,dmg:T.dmg,hp:T.hp,spd:T.spd,rate:T.rate};};
function teamToast(b,what){
 const a=tsig(),bits=[];
 if(a.dmg>b.dmg+1e-6)bits.push('โจมตี +'+((a.dmg-b.dmg)*100).toFixed(1)+'%');
 if(a.hp>b.hp)bits.push('เกราะ +'+(a.hp-b.hp));
 if(a.spd>b.spd+1e-6)bits.push('ความเร็ว +'+((a.spd-b.spd)*100).toFixed(1)+'%');
 if(a.rate>b.rate+1e-6)bits.push('ยิงเร็ว +'+((a.rate-b.rate)*100).toFixed(1)+'%');
 toast(`<b>${what}</b><br>⚡ TEAM POWER +${a.cp-b.cp}`+(bits.length?'<br>ทุกหุ่นได้: '+bits.join(' · '):''));
}
function buyMech(m){
 if(save.coins<m.price||save.owned.includes(m.id))return;const tb=tsig();
 save.coins-=m.price;save.owned.push(m.id);save.sel=m.id;persist();sfx('buy');
 teamToast(tb,'ซื้อ '+m.name+' สำเร็จ!');refreshCoins();buildHangar();showScreen('hangar');
}

/* ---------- team stats tab ---------- */
const pc1=v=>(v*100).toFixed(1).replace(/\.0$/,'')+'%';
function buildStats(){
 const T=teamStats(),V=$('statsView'),B=T.bb;
 const rows=[['⚔','พลังโจมตี','+'+pc1(T.dmg),T.dmg/0.6],['❤','เกราะ','+'+T.hp,T.hp/8],['🚀','ความเร็ว','+'+pc1(T.spd),T.spd/0.3],['🔥','ยิงเร็ว','+'+pc1(T.rate),T.rate/0.4],
  ['✨','ชาร์จเบิร์สต์','+'+pc1(T.sp),T.sp/0.6],['⏱','ลดคูลดาวน์','-'+pc1(T.cd),T.cd/0.3],['🪙','โบนัสเหรียญ','+'+pc1(T.coin),T.coin/0.2],['🎁','ไอเทมดรอป','+'+pc1(T.drop),T.drop/0.4]];
 let h=`<div class="card cpBig"><svg class="ci" style="width:40px;height:40px"><use href="#ico-coin"/></svg><div style="flex:1"><small>TEAM POWER</small><span class="n">${T.cp.toLocaleString()}</span></div><div style="text-align:right;font-size:11px;color:#9fb3e0">หุ่น ${T.n}/${MECHS.length}<br>ชิ้นส่วน ${T.np}/${PARTS.length}</div></div>`;
 h+=`<div class="card" style="padding:8px 12px"><div style="font-size:11px;color:#8fd8ff;letter-spacing:1px;margin-bottom:2px">โบนัสรวมที่ใช้กับหุ่นทุกตัว</div>`;
 for(const [ic,l,v,f] of rows)h+=`<div class="tstat"><span>${ic}</span><span class="l">${l}</span><i><b style="width:${Math.round(clamp(f,0,1)*100)}%"></b></i><em>${v}</em></div>`;
 h+=`</div><div class="card src"><b>🤖 จากหุ่นที่มี</b> (${T.n}/${MECHS.length}): โจมตี +${pc1(T.ro.dmg)} · เกราะ +${T.ro.hp} · ความเร็ว +${pc1(T.ro.spd)}<br>
  <b>🔧 จากชิ้นส่วน</b> (${T.np}/${PARTS.length}): ยิงเร็ว +${pc1(T.pa.rate)} · ความเร็ว +${pc1(T.pa.spd)} · ชาร์จ +${pc1(T.pa.sp)}<br>
  <b>🛰 จากฐานทัพ</b>: โจมตี +${pc1(B.dmg)} · เกราะ +${B.hp} · เหรียญ +${pc1(B.coin)} · ดรอป +${pc1(B.drop)}${B.shield?` · โล่เริ่มเกม ${B.shield.toFixed(1)}s`:''}<br>
  ${T.lvs?`<b>⬆ จากเลเวลหุ่น</b> (รวม +${T.lvs.sum} เลเวล): โจมตีทุกตัว +${pc1(T.lvs.dmg)}<br>`:''}<span style="color:#7affb0">ซื้อหุ่นใหม่ อัปเลเวลหุ่น ซื้อชิ้นส่วน หรืออัปเกรดฐานทัพ → ทุกหุ่นแข็งแกร่งขึ้นทันที</span></div>`;
 h+=`<button class="btn small" id="stBase" style="width:100%;margin:0 0 8px">🛰 ไปอัปเกรดฐานทัพ</button>`;
 h+=`<div class="card" style="padding:4px 0"><div style="font-size:11px;color:#8fd8ff;letter-spacing:1px;padding:6px 10px">สเตตัสจริงของหุ่นทุกตัวที่มี (รวมโบนัสแล้ว)</div>`;
 for(const id of save.owned){const m=getMech(id),b=buildMech(id);
  h+=`<div class="mrow"><span class="sw" style="background:${m.colors.main}"></span><b>${m.name}${save.sel===id?' ✔':''} <small style="color:#ffd75a">Lv${typeof mechLv==='function'?mechLv(id):1}</small></b><em>❤${b.hp} · ⚔${Math.round(b.dmgMul*100)}% · 🔥${Math.round(100/b.rateMul)}% · 🚀${Math.round(b.speed)}</em></div>`;}
 V.innerHTML=h+'</div>';
 $('stBase').onclick=()=>{sfx('click');openBase();};
}

/* ---------- space base ---------- */
let baseSel='mine',baseTick=0;
function minePending(){const r=baseBonus().mineRate;if(!r)return 0;return Math.floor(Math.min(Math.max(0,Date.now()-baseObj().claim),6*3600e3)/3600e3*r);}
function claimMine(){const n=minePending();if(n<1)return;save.coins+=n;baseObj().claim=Date.now();persist();sfx('coin');toast(`<b>เก็บเหรียญจากเครื่องขุด</b><br>${coinHTML(n)}`);refreshCoins();renderBase();}
function updMineBtn(){const n=minePending(),b=$('mineBtn');b.innerHTML='⛏ เก็บ '+coinHTML(n);b.disabled=n<1;}
function baseUp(id){
 const L=bLv(id),c=bCost(id,L);if(L>=bMax(id)||save.coins<c)return;const tb=tsig();
 save.coins-=c;baseObj().lv[id]=L+1;persist();sfx('buy');teamToast(tb,BLD[id].n+' → Lv '+(L+1));refreshCoins();renderBase();
}
function renderBase(){
 $('baseCP').textContent=teamStats().cp.toLocaleString();
 const PL=$('bPlat');PL.textContent='';
 for(const id of BORDER){
  const L=bLv(id),d=BLD[id],locked=id!=='core'&&bLv('core')<d.need;
  const p=el('div','plot'+(baseSel===id?' sel':'')+(locked?' lock':''));p.style.setProperty('--h',(L?14+L*5:0)+'px');p.style.setProperty('--c',d.col);
  p.innerHTML=L?`<div class="bld"><span class="ic">${d.ico}</span><b class="lv">${L}</b></div>`:`<div class="pad"><span class="ic" style="position:static;transform:none">${locked?'🔒':'＋'}</span></div>`;
  p.onclick=()=>{baseSel=id;sfx('click');renderBase();};PL.appendChild(p);
 }
 const id=baseSel,d=BLD[id],L=bLv(id),mx=bMax(id),locked=id!=='core'&&bLv('core')<d.need,I=$('bInfo');
 I.innerHTML=`<div class="bi-h"><span>${d.ico}</span><div><b>${d.n}</b><small>${d.th}</small></div><em>Lv ${L}/${d.max}</em></div>
  <div class="bi-e">ตอนนี้: ${L?d.eff(L):'ยังไม่ได้สร้าง'}</div>${L<d.max&&!locked?`<div class="bi-n">ถัดไป: ${d.eff(L+1)}</div>`:''}`;
 const b=el('button','btn small');
 if(locked){b.className='btn small ghost';b.textContent='🔒 ต้องการ COMMAND CORE Lv '+d.need;b.disabled=true;}
 else if(L>=d.max){b.className='btn small ghost';b.textContent='✔ MAX LEVEL';b.disabled=true;}
 else if(L>=mx){b.className='btn small ghost';b.textContent='🔒 อัปเกรด COMMAND CORE ก่อน';b.disabled=true;}
 else{b.className='btn small gold';priceBtn(b,bCost(id,L));b.querySelector('span').textContent=L?'อัปเกรด':'สร้าง';b.onclick=()=>baseUp(id);}
 I.appendChild(b);updMineBtn();
}
function openBase(){state='base';showScreen('base');renderBase();sfx('click');}

/* ---------- world boss ---------- */
const WB_TIME=75,WB_STAGE=8,WB_MUL=20,WB_TRIES=5,WB_EPOCH=Date.UTC(2026,0,5),WEEK=7*864e5;
const wbSeason=()=>Math.floor((Date.now()-WB_EPOCH)/WEEK);
const wbIdx=()=>((wbSeason()%THEMES.length)+THEMES.length)%THEMES.length;
const dayNo=()=>Math.floor(Date.now()/864e5);
function wbData(){
 const s=wbSeason();let w=save.wb;
 if(!w||w.season!==s)w=save.wb={season:s,best:0,total:0,tries:0,day:dayNo(),dayTries:0};
 if(w.day!==dayNo()){w.day=dayNo();w.dayTries=0;}
 return w;
}
let wbResult=null;
function fmtLeft(ms){const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return (d?d+' วัน ':'')+h+' ชม. '+m+' นาที';}
function openWB(){state='wb';wbResult=null;showScreen('wb');renderWB();wbFetch();sfx('click');}
async function wbFetch(){
 if(NET.backend!=='sb'||!NET.sb)return;const s=wbSeason();
 try{
  const {data,error}=await NET.sb.from('world_boss').select('user_id,best,total,tries,profiles(callsign,mech)').eq('season',s).order('best',{ascending:false}).limit(300);
  if(error)throw error;
  NET.wb={season:s,rows:data||[]};
  const me=NET.uid&&(data||[]).find(r=>r.user_id===NET.uid);
  if(me){const w=wbData();w.best=Math.max(w.best,num(me.best));w.total=Math.max(w.total,num(me.total));w.tries=Math.max(w.tries,num(me.tries));persist();}
  if(state==='wb')renderWB();
 }catch(e){console.warn(e);}
}
function wbPush(){
 if(!RUN)return;
 runSubmit({dmg:Math.round(wbRaw*WB_MUL)}).then(res=>{if(wbResult)wbResult.net=runMsg(res);if(state==='wb')renderWB();wbFetch();});
}
function renderWB(){
 const th=THEMES[wbIdx()],w=wbData(),online=NET.backend==='sb'&&NET.mode==='online';
 $('wbSeason').textContent='SEASON '+(wbSeason()+1)+' · '+th.icon+' '+th.name;
 $('wbName').textContent='OMEGA '+th.boss;
 $('wbLeft').textContent='⏳ เหลือเวลา '+fmtLeft(WB_EPOCH+(wbSeason()+1)*WEEK-Date.now())+' · เปลี่ยนบอสทุกสัปดาห์';
 $('wbBest').textContent=w.best.toLocaleString();$('wbTotal').textContent=w.total.toLocaleString();$('wbTries').textContent=Math.max(0,WB_TRIES-w.dayTries)+'/'+WB_TRIES;
 const rows=(NET.wb&&NET.wb.season===wbSeason()?NET.wb.rows:[]).slice();
 const sum=rows.reduce((a,r)=>a+num(r.total),0),meId=NET.uid;
 $('wbComm').innerHTML=online?`🌍 ดาเมจรวมทุกคนสัปดาห์นี้: <b>${sum.toLocaleString()}</b> · นักบิน ${rows.length} คน`:`🔌 ออฟไลน์/ยังไม่ล็อกอิน: อันดับเก็บเฉพาะในเครื่องนี้ (ล็อกอินเพื่อแข่งกับเพื่อน)`;
 const R=$('wbRes');
 if(wbResult){R.style.display='block';R.innerHTML=`<small style="color:#9fb3e0;letter-spacing:2px">RESULT</small><div class="big">${wbResult.dmg.toLocaleString()}</div>${wbResult.newBest?'<div class="newbest">★ NEW PERSONAL BEST ★</div>':''}<div style="font-size:13px;color:#cfd8ee">${wbResult.coins?'รางวัล '+coinHTML(wbResult.coins):'ครบโควตาเหรียญวันนี้แล้ว (คะแนนยังนับ)'}</div>${wbResult.net?'<div class="omis" style="color:#8fd8ff">'+wbResult.net+'</div>':''}`;}
 else R.style.display='none';
 if(!online&&w.best>0)rows.push({user_id:'local',best:w.best,total:w.total,profiles:{callsign:prof().callsign||'YOU'}});
 rows.sort((a,b)=>num(b.best)-num(a.best));
 const L=$('wbRank');L.textContent='';L.appendChild(el('div','',''));
 const hd=el('div','',' 🏆 อันดับสัปดาห์นี้');hd.style.cssText='font-size:11px;color:#8fd8ff;letter-spacing:1px;padding:4px 8px';L.appendChild(hd);
 if(!rows.length){const e=el('div','','ยังไม่มีใครโจมตี — เป็นคนแรกเลย!');e.style.cssText='padding:12px;color:#8c97b4;font-size:13px;text-align:center';L.appendChild(e);}
 rows.slice(0,10).forEach((r,i)=>{const me=r.user_id===meId||r.user_id==='local';const d=el('div','wrow'+(me?' me':''));
  d.appendChild(el('span','rk',i+1+''));d.appendChild(el('b','',cleanName((r.profiles||{}).callsign)||'PILOT'));d.appendChild(el('em','',num(r.best).toLocaleString()));L.appendChild(d);});
 const mi=rows.findIndex(r=>r.user_id===meId);
 if(mi>=10){const r=rows[mi],d=el('div','wrow me');d.appendChild(el('span','rk',mi+1+''));d.appendChild(el('b','',cleanName((r.profiles||{}).callsign)||'YOU'));d.appendChild(el('em','',num(r.best).toLocaleString()));L.appendChild(d);}
}
function drawWBPreview(){
 if(state!=='wb')return;
 const c=$('wbCv').getContext('2d'),t=performance.now()/1000,th=THEMES[wbIdx()];
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,720,400);c.setTransform(2,0,0,2,0,0);
 const g=c.createRadialGradient(180,110,10,180,110,150);g.addColorStop(0,`hsla(${th.hue||0},90%,50%,.4)`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,360,200);
 c.save();c.translate(180,112);c.scale(1,.28);c.translate(0,230);c.strokeStyle='rgba(255,90,110,.55)';c.lineWidth=3;c.beginPath();c.arc(0,0,120,0,TAU);c.stroke();c.restore();
 c.save();c.translate(180,100+Math.sin(t*1.4)*4);c.scale(0.78,0.78);
 const b={kind:th.id,x:0,y:0,t,hue:th.hue||0,rage:true,fury:false,flash:0,r:58,hp:1,maxHp:1,pat:0,patT:0,ang:t,lz:null,name:th.boss};
 try{drawBoss(c,b,t);}catch(e){}
 c.restore();
}
function startWB(){startGame(true);}
function wbFinish(){
 const dmg=Math.round(wbRaw*WB_MUL),w=wbData(),first=w.dayTries<WB_TRIES;
 const coins=first?Math.min(3000,Math.floor(dmg/25)):0,nb=dmg>w.best;
 w.best=Math.max(w.best,dmg);w.total+=dmg;w.tries++;w.dayTries++;save.coins+=coins;persist();
 wbMode=false;boss=null;eb.length=0;enemies.length=0;strikes=[];
 wbResult={dmg,coins,newBest:nb};$('hud').classList.remove('show');
 state='wb';showScreen('wb');renderWB();wbPush();
}
function drawWBHud(){
 const dmg=Math.round(wbRaw*WB_MUL),left=Math.max(0,WB_TIME-wbT);
 glass(16,58,W-32,44,12,.66);
 ctx.textAlign='left';ctx.font='700 9px '+FD;ctx.fillStyle='#ff8aa0';ctx.fillText('☠ '+boss.name,26,72);
 ctx.textAlign='right';ctx.fillStyle=left<10?'#ff5a6a':'#8fd8ff';ctx.fillText(left.toFixed(1)+'s',W-26,72);
 ctx.textAlign='left';ctx.font='900 21px '+FD;ctx.fillStyle='#fff';ctx.fillText(dmg.toLocaleString(),26,94);
 const bw=W-52,f=clamp(left/WB_TIME,0,1);rr(26,97,bw,3,1.5);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();
 if(f>0){const g=ctx.createLinearGradient(26,0,26+bw,0);g.addColorStop(0,'#ff2a4a');g.addColorStop(1,'#ffb02a');rr(26,97,Math.max(3,bw*f),3,1.5);ctx.fillStyle=g;ctx.fill();}
}
