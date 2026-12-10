"use strict";
/* ================== PROGRESSION ==================
   1) Mech levels Lv1-30 (coins) — stats per mech, team bonus, aura every 10 levels
   2) 7-day login rewards
   3) Difficulty EASY / NORMAL / HARD / NIGHTMARE (enemy HP, fire rate, bullet speed, spawn rate, coins)
   4) Share result card (image)
*/

/* ---------------- 1) MECH LEVELS ---------------- */
const MLV_MAX=30;
const LV_TIER=[{lv:10,c:'#5ae0ff',n:'BLUE'},{lv:20,c:'#c06aff',n:'VIOLET'},{lv:30,c:'#ffd75a',n:'GOLD'}];
function mechLv(id){const v=save.mlv&&save.mlv[id];return v>=1?Math.min(MLV_MAX,v|0):1;}
function lvCost(id,lv){const m=getMech(id);return Math.round((100+Math.sqrt(m.price||0)*1.2)*Math.pow(lv,1.35)/10)*10;}
function lvGain(lv){const k=lv-1;return{dmg:0.02*k,rate:0.006*k,spd:0.003*k,sp:0.01*k,hp:Math.floor(lv/10)};}
function lvTier(lv){let t=null;for(const x of LV_TIER)if(lv>=x.lv)t=x;return t;}

const _pgBuild=buildMech;
buildMech=function(id,lo){
 const m=_pgBuild(id,lo);if(!save.owned.includes(id))return m;
 const lv=mechLv(id),g=lvGain(lv);m.lv=lv;
 if(lv>1){m.dmgMul*=1+g.dmg;m.rateMul/=1+g.rate;m.speed=Math.round(m.speed*(1+g.spd));m.spMul*=1+g.sp;m.hp+=g.hp;}
 return m;
};
const _pgTeam=teamStats;
teamStats=function(){
 const T=_pgTeam();let sum=0;for(const id of save.owned)sum+=mechLv(id)-1;
 const dmg=Math.min(0.1,sum*0.001);T.dmg+=dmg;T.lvs={sum,dmg};T.cp+=sum*50+Math.round(dmg*400);
 return T;
};
function levelUp(id){
 const lv=mechLv(id);if(lv>=MLV_MAX||!save.owned.includes(id))return;
 const c=lvCost(id,lv);if(save.coins<c)return;
 const tb=tsig();save.coins-=c;save.mlv=save.mlv||{};save.mlv[id]=lv+1;persist();sfx('buy');
 const nl=lv+1,t=lvTier(nl);
 if(t&&t.lv===nl){sfx('warp');toast(`<b>${getMech(id).name} → Lv ${nl}!</b><br><span style="color:${t.c}">✦ ปลดล็อกออร่า ${t.n} ✦</span>${nl%10===0?'<br>เกราะ +1':''}`);}
 else teamToast(tb,getMech(id).name+' → Lv '+nl);
 refreshCoins();buildHangar();
}
const _pgHangar=buildHangar;
buildHangar=function(){
 _pgHangar();
 const cards=$('list').children;
 MECHS.forEach((m,i)=>{const d=cards[i];if(!d||!save.owned.includes(m.id))return;
  const lv=mechLv(m.id),t=lvTier(lv),max=lv>=MLV_MAX;
  const row=el('div','lvrow');
  row.innerHTML=`<b style="${t?'color:'+t.c+';text-shadow:0 0 8px '+t.c:''}">Lv ${lv}</b><i><u style="width:${Math.round(lv/MLV_MAX*100)}%;${t?'background:'+t.c:''}"></u></i>`;
  const nm=d.querySelector('.nm');nm.after(row);
  const b=el('button','btn small lvbtn'+(max?' ghost':''));
  if(max){b.textContent='★ MAX Lv';b.disabled=true;}
  else{const c=lvCost(m.id,lv);b.innerHTML=`⬆ Lv ${lv+1} <span class="pr">${coinHTML(c)}</span>`;if(save.coins<c){b.disabled=true;b.title='เหรียญไม่พอ';}
   b.onclick=ev=>{ev.stopPropagation();levelUp(m.id);};}
  d.appendChild(b);
 });
};
/* aura drawn behind the mech from Lv10 / 20 / 30 */
const _pgDraw=drawMech;
drawMech=function(c,m,t,thr){
 const lv=m&&m.lv|0;
 if(lv>=10){const tier=lvTier(lv);
  c.save();c.globalCompositeOperation='lighter';
  const pul=1+Math.sin(t*3)*0.06;glowDot(c,0,4,46*pul,tier.c);
  c.globalAlpha=.75;c.strokeStyle=tier.c;c.lineWidth=1.4;
  c.save();c.rotate(t*0.8);c.beginPath();for(let i=0;i<=6;i++){const a=i*TAU/6;c.lineTo(Math.cos(a)*34,Math.sin(a)*34);}c.stroke();c.restore();
  if(lv>=20){c.save();c.rotate(-t*1.2);c.setLineDash([4,6]);c.beginPath();c.arc(0,4,42,0,TAU);c.stroke();c.restore();}
  if(lv>=30){for(let i=0;i<6;i++){const a=t*1.6+i*TAU/6;glowDot(c,Math.cos(a)*40,4+Math.sin(a)*40,5,'#fff2b0');}}
  c.restore();}
 return _pgDraw.apply(this,arguments);
};

/* ---------------- 2) DAILY LOGIN ---------------- */
const LOGIN_R=[300,500,800,1200,1800,2500,5000];
const localDay=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function loginNext(){const L=save.login,td=localDay();if(!L||!(L.d>0))return 1;if(L.d>=td)return null;if(L.d===td-1)return (L.s%7)+1;return 1;}
function rarePart(){const pool=PARTS.filter(p=>!save.parts.includes(p.id)&&p.price>0).sort((a,b)=>b.price-a.price).slice(0,25);return pool.length?pool[Math.floor(Math.random()*pool.length)]:null;}
let dailyShown=false;
function openDaily(){
 let M=$('dailyM');if(!M){M=el('div','modal');M.id='dailyM';$('toast').parentNode.appendChild(M);}
 const nx=loginNext(),cur=nx||((save.login&&save.login.s)|0),claimed=nx===null;
 let h=`<div class="mbox"><h3>🎁 รางวัลเข้าเกมรายวัน</h3><p>เข้าเกมติดต่อกันทุกวัน ยิ่งนานยิ่งได้เยอะ · ขาด 1 วันเริ่มนับใหม่</p><div class="days">`;
 LOGIN_R.forEach((r,i)=>{const n=i+1,done=claimed?n<=cur:n<cur,today=!claimed&&n===cur;
  h+=`<div class="day${done?' done':''}${today?' today':''}${n===7?' big':''}"><small>วันที่ ${n}</small><svg class="ci"><use href="#ico-coin"/></svg><b>${r.toLocaleString()}</b>${n===7?'<em>+ ชิ้นส่วนหายาก</em>':''}${done?'<i>✔</i>':''}</div>`;});
 h+=`</div><button class="btn gold" id="dailyGo"${claimed?' disabled':''}>${claimed?'รับแล้ววันนี้ · กลับมาพรุ่งนี้':'รับรางวัลวันที่ '+cur}</button><button class="btn ghost small" id="dailyX">ปิด</button></div>`;
 M.innerHTML=h;M.classList.add('show');
 $('dailyX').onclick=()=>{M.classList.remove('show');sfx('click');};
 $('dailyGo').onclick=claimDaily;
}
function claimDaily(){
 const n=loginNext();if(n===null)return;
 const coins=LOGIN_R[n-1];let extra='';
 save.coins+=coins;save.login={d:localDay(),s:n};
 if(n===7){const p=rarePart();if(p){save.parts.push(p.id);extra=`<br>🔧 ได้ชิ้นส่วน <b>${p.name}</b>`;}else{save.coins+=5000;extra='<br>มีชิ้นส่วนครบแล้ว → รับเหรียญเพิ่ม '+coinHTML(5000);}}
 persist();sfx('buy');sfx('coin');refreshCoins();updGift();
 toast(`<b>รางวัลวันที่ ${n}</b><br>${coinHTML(coins)}${extra}`);
 openDaily();setTimeout(()=>{const M=$('dailyM');if(M)M.classList.remove('show');},1400);
}
function updGift(){const b=$('giftBtn');if(b)b.classList.toggle('ready',loginNext()!==null);}
const _pgShow=showScreen;
showScreen=function(id){
 _pgShow(id);
 if(id==='menu'){updGift();renderDiffSel();
  if(!dailyShown&&NET.mode!=='connecting'&&loginNext()!==null){dailyShown=true;setTimeout(()=>{if(state==='menu')openDaily();},500);}}
};

/* ---------------- 3) DIFFICULTY ---------------- */
function renderDiffSel(){
 const D=$('diffSel');if(!D)return;D.textContent='';const cur=selDiff();
 for(const df of DIFFS){const b=el('button','dpill'+(df.id===cur?' on':''),df.n);b.style.setProperty('--dc',df.col);
  b.onclick=()=>{save.diff=df.id;persist();sfx('click');renderDiffSel();};D.appendChild(b);}
 const df=DIFFS[cur],tip=['ศัตรูอึดน้อยลง ยิงช้าลง · เกราะ +1','สมดุลมาตรฐาน','ศัตรูถึกขึ้น ยิงเร็ว มาเยอะขึ้น','ศัตรูโหดสุด · เกราะ -1'][cur];
 $('diffTip').innerHTML=`<span style="color:${df.col}">${df.th}</span> · ${tip} · เหรียญ <b>×${df.coin}</b>`;
}
const DF=()=>DIFFS[runDiff]||DIFFS[1];
const _pgStart=startGame;
startGame=function(wb){
 const co=typeof COOP!=='undefined'&&COOP.on;
 runDiff=(wb===true||co)?1:selDiff();
 const r=_pgStart.apply(this,arguments);
 const d=DF();if(d.php&&P){P.maxHp=Math.max(2,P.maxHp+d.php);P.hp=Math.min(P.maxHp,Math.max(P.hp,P.hp+d.php));}
 return r;
};
const _pgSpawnE=spawnEnemy;
spawnEnemy=function(type,x,y,o){const e=_pgSpawnE.apply(this,arguments);const k=DF().hp;if(k!==1&&e){e.hp*=k;e.maxHp*=k;}return e;};
const _pgSpawnB=spawnBoss;
spawnBoss=function(){const r=_pgSpawnB.apply(this,arguments);const k=DF().hp;if(k!==1&&boss&&!boss.wb){boss.hp*=k;boss.maxHp*=k;}return r;};
const _pgShot=eshot;
eshot=function(x,y,a,spd,o){return _pgShot(x,y,a,spd*DF().bs,o);};
const _pgUpdE=updateEnemy;
updateEnemy=function(e,dt){const f=DF().fire;if(f!==1&&e.ft!==undefined)e.ft-=dt*(f-1);return _pgUpdE(e,dt);};
const _pgUpdB=updateBoss;
updateBoss=function(dt){const f=DF().fire;if(f!==1&&boss&&!boss.wb&&boss.ft!==undefined&&boss.y>=boss.ty)boss.ft-=dt*(f-1);return _pgUpdB(dt);};
const _pgSpawnL=spawnLogic;
spawnLogic=function(dt){_pgSpawnL(dt);const s=DF().spawn;if(s!==1&&!boss&&!clearing&&!(bossWarn>0))spawnT-=dt*(s-1);};

/* ---------------- 4) SHARE RESULT ---------------- */
let lastRun=null;
const _pgOver=gameOver;
gameOver=function(){
 const wasWB=wbMode;
 lastRun=wasWB?null:{score,stage,kills,mech:P&&P.m?P.m:buildMech(save.sel),diff:runDiff,best:score>=save.best&&score>0,name:prof().callsign||'PILOT',th:curTheme(),coop:typeof COOP!=='undefined'&&(COOP.on||COOP.over)};
 _pgOver();
 const b=$('shareBtn');if(b)b.style.display=lastRun?'':'none';
};
function rrPath(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function makeShareCard(){
 const R=lastRun,W0=1080,H0=1350,cv=document.createElement('canvas');cv.width=W0;cv.height=H0;const g=cv.getContext('2d');
 // background: the sector the run ended in
 try{drawPreview(g,R.th,W0,H0);}catch(e){g.fillStyle='#050816';g.fillRect(0,0,W0,H0);}
 let gr=g.createLinearGradient(0,0,0,H0);gr.addColorStop(0,'rgba(3,5,16,.55)');gr.addColorStop(.45,'rgba(3,5,16,.25)');gr.addColorStop(1,'rgba(3,5,16,.92)');g.fillStyle=gr;g.fillRect(0,0,W0,H0);
 const df=DIFFS[R.diff]||DIFFS[1];
 // title
 g.textAlign='center';g.textBaseline='alphabetic';
 g.font='900 92px '+FD;g.shadowColor='#4aa8ff';g.shadowBlur=30;g.fillStyle='#fff';g.fillText('MECHA STRIKE',W0/2,140);
 g.shadowBlur=0;g.font='700 34px '+FD;g.fillStyle='#8fd8ff';g.fillText('G A L A X Y   F O R C E',W0/2,192);
 // mech
 g.save();g.translate(W0/2,560);
 const rg=g.createRadialGradient(0,0,20,0,0,330);rg.addColorStop(0,df.col+'66');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(-340,-340,680,680);
 g.save();g.scale(1,.3);g.strokeStyle=df.col;g.globalAlpha=.6;g.lineWidth=6;g.beginPath();g.arc(0,860,230,0,TAU);g.stroke();g.restore();
 g.scale(6.2,6.2);try{drawMech(g,R.mech,1.3,0.8);}catch(e){}
 g.restore();
 // panel
 const py=830;g.fillStyle='rgba(8,12,28,.78)';rrPath(g,70,py,W0-140,450,36);g.fill();g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=3;g.stroke();
 g.font='700 40px '+FT;g.fillStyle='#cfe0ff';g.fillText('นักบิน '+R.name+'  ·  '+(R.mech.name||''),W0/2,py+70);
 g.font='900 140px '+FD;g.fillStyle='#ffd75a';g.shadowColor='#ffb020';g.shadowBlur=24;g.fillText(R.score.toLocaleString(),W0/2,py+215);g.shadowBlur=0;
 if(R.best){g.font='900 34px '+FD;g.fillStyle='#ff7ad9';g.fillText('★ NEW RECORD ★',W0/2,py+262);}
 const cols=[['STAGE',String(R.stage)],['KILLS',R.kills.toLocaleString()],['MODE',df.n]];
 cols.forEach(([k,v],i)=>{const x=W0/2+(i-1)*300;g.font='700 30px '+FD;g.fillStyle='#8c97b4';g.fillText(k,x,py+330);
  g.font='900 56px '+FD;g.fillStyle=i===2?df.col:'#fff';g.fillText(v,x,py+395);});
 g.font='600 30px '+FT;g.fillStyle='#9fb3e0';const url=location.host?location.host+location.pathname.replace(/index\.html$/,''):'MECHA STRIKE';
 g.fillText((R.th&&R.th.icon?R.th.icon+' '+R.th.name+'  ·  ':'')+new Date().toLocaleDateString('th-TH'),W0/2,H0-80);
 g.font='700 32px '+FD;g.fillStyle='#5ae0ff';g.fillText(url,W0/2,H0-34);
 return cv;
}
async function shareResult(){
 if(!lastRun)return;sfx('click');
 let M=$('shareM');if(!M){M=el('div','modal');M.id='shareM';$('toast').parentNode.appendChild(M);}
 M.innerHTML='<div class="mbox"><h3>📤 แชร์ผลการเล่น</h3><p>กำลังสร้างรูป...</p></div>';M.classList.add('show');
 const cv=makeShareCard();
 const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
 const url=URL.createObjectURL(blob),file=new File([blob],'mecha-strike-'+lastRun.score+'.png',{type:'image/png'});
 const canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}));
 M.innerHTML=`<div class="mbox"><h3>📤 แชร์ผลการเล่น</h3><img class="shareImg" alt="ผลการเล่น"><div class="btnrow">${canShare?'<button class="btn gold half" id="shareGo">📤 แชร์</button>':''}<a class="btn half" id="shareSave" download="${file.name}">💾 บันทึกรูป</a></div><button class="btn ghost small" id="shareX">ปิด</button></div>`;
 M.querySelector('.shareImg').src=url;$('shareSave').href=url;
 $('shareX').onclick=()=>{M.classList.remove('show');URL.revokeObjectURL(url);};
 if(canShare)$('shareGo').onclick=async()=>{try{await navigator.share({files:[file],title:'MECHA STRIKE',text:`ฉันทำได้ ${lastRun.score.toLocaleString()} คะแนน ถึงด่าน ${lastRun.stage} (${DIFFS[lastRun.diff].n}) มาแข่งกัน! ${location.href}`});}catch(e){}};
}

/* ---------------- cloud sync of levels + login streak (inside saves.parts json) ---------------- */
const _pgPay=partsPayload;
partsPayload=function(){const o=_pgPay();o.mlv=Object.assign({},save.mlv||{});o.login=save.login?{d:save.login.d|0,s:save.login.s|0}:null;return o;};
const _pgMerge=mergeParts;
mergeParts=function(d){
 _pgMerge(d);if(!d||typeof d!=='object')return;
 if(d.mlv&&typeof d.mlv==='object'){save.mlv=save.mlv||{};for(const id in d.mlv){if(!MECHS.some(m=>m.id===id))continue;const v=Math.min(MLV_MAX,Math.max(1,d.mlv[id]|0));if(v>(save.mlv[id]|0))save.mlv[id]=v;}}
 const L=d.login;if(L&&typeof L==='object'&&(L.d|0)>0&&(L.d|0)<=localDay()+1){const s=Math.min(7,Math.max(1,L.s|0)),c=save.login;
  if(!c||(L.d|0)>c.d||((L.d|0)===c.d&&s>c.s))save.login={d:L.d|0,s};}
};

tap('giftBtn',()=>{sfx('click');openDaily();});
tap('shareBtn',()=>{shareResult();});
