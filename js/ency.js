"use strict";
/* ================== GUNDAM ENCYCLOPEDIA (data-driven: data/mobile_suits.json) ================== */
const MSDB={units:[],byId:{},loaded:false,loading:false,err:'',meta:null};
const RAR=['N','R','SR','SSR','UR','LR'],RCOL={N:'#9aa3b8',R:'#5ae08a',SR:'#4ab4ff',SSR:'#b07aff',UR:'#ffb02a',LR:'#ff4a8a'};
let encyQ='',encyTl='',encyR='',encySel=null;
async function loadMSDB(){
 if(MSDB.loaded||MSDB.loading)return;MSDB.loading=true;MSDB.err='';renderEncy();
 const files=['data/mobile_suits.json','data/mobile_suits_extra.json'];
 try{
  for(const f of files){
   let r;try{r=await fetch(f,{cache:'no-cache'});}catch(e){if(f===files[0])throw e;continue;}
   if(!r.ok){if(f===files[0])throw new Error('HTTP '+r.status);continue;}
   const d=await r.json();if(f===files[0])MSDB.meta=d;
   for(const u of (d.units||[]))if(u&&u.id&&u.canon&&u.game&&!MSDB.byId[u.id]){MSDB.byId[u.id]=u;MSDB.units.push(u);}
  }
  MSDB.loaded=true;
 }catch(e){console.warn(e);MSDB.err=location.protocol==='file:'?'เปิดจากไฟล์ในเครื่องโหลดฐานข้อมูลไม่ได้ — เปิดผ่านเว็บไซต์ของเกม':'โหลดฐานข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง';}
 MSDB.loading=false;
 const sel=$('encyTl');if(sel&&sel.options.length<=1){const tls=[...new Set(MSDB.units.map(u=>u.canon.timeline))].sort();for(const t of tls){const o=document.createElement('option');o.value=t;o.textContent=t;sel.appendChild(o);}}
 renderEncy();
}
function msArt(u){const a=u.game.art||{},b=MECHS[0];return Object.assign({},b,{id:'ms_'+u.id,frame:a.frame||'std',head:a.head||'v',wings:a.wings||'fins',colors:Object.assign({},b.colors,a.colors||{}),aura:a.aura||null,arm:'rifle',shield:'std',glow:false});}
function drawArt(cvs,u,size){const c=cvs.getContext('2d'),S2=cvs.width/size;c.setTransform(S2,0,0,S2,0,0);c.clearRect(0,0,size,size);
 const rc=RCOL[u.game.rarity]||'#5ae0ff',g=c.createRadialGradient(size/2,size/2,4,size/2,size/2,size/2);g.addColorStop(0,rc+'55');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,size,size);
 c.translate(size/2,size*0.54);const k=size/82;c.scale(k,k);try{drawMech(c,msArt(u),1.3,0.6);}catch(e){}}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const safeUrl=u=>/^https:\/\/[\w.-]+\//.test(u||'')?u:'';
function encyMatch(u){const c=u.canon,q=encyQ.trim().toLowerCase();
 if(encyTl&&c.timeline!==encyTl)return false;if(encyR&&u.game.rarity!==encyR)return false;if(!q)return true;
 return [c.name,c.modelNumber,c.animeSeries,c.timeline,(c.pilots||[]).join(' '),c.faction,u.game.rarity,String(c.year)].join(' ').toLowerCase().includes(q);}
let encyIO=null;
function renderEncy(){
 const L=$('encyList');if(!L)return;L.textContent='';
 if(MSDB.loading){L.appendChild(el('div','encyMsg','กำลังโหลดฐานข้อมูล Mobile Suit...'));return;}
 if(MSDB.err){L.appendChild(el('div','encyMsg',MSDB.err));return;}
 const list=MSDB.units.filter(encyMatch);$('encyCount').textContent=list.length+' / '+MSDB.units.length+' ยูนิต';
 if(!list.length){L.appendChild(el('div','encyMsg','ไม่พบหุ่นที่ค้นหา'));return;}
 if(encyIO)encyIO.disconnect();
 encyIO='IntersectionObserver' in window?new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const cv=e.target;encyIO.unobserve(cv);drawArt(cv,MSDB.byId[cv.dataset.id],100);}},{root:L,rootMargin:'200px'}):null;
 for(const u of list){const c=u.canon,d=el('div','card ecard');d.style.setProperty('--rc',RCOL[u.game.rarity]);
  const cv=document.createElement('canvas');cv.width=200;cv.height=200;cv.dataset.id=u.id;d.appendChild(cv);
  d.appendChild(el('span','rb',u.game.rarity));d.appendChild(el('div','nm',c.name));d.appendChild(el('div','md',c.modelNumber));d.appendChild(el('div','sr',c.animeSeries+' ('+c.year+')'));
  d.onclick=()=>{sfx('click');openMS(u.id);};L.appendChild(d);
  if(encyIO)encyIO.observe(cv);else drawArt(cv,u,100);}
}
function statRow(lbl,v,max,col){return `<div class="estat"><span>${lbl}</span><i><b style="width:${Math.round(clamp(v/max,0,1)*100)}%;background:${col}"></b></i><em>${v.toLocaleString()}</em></div>`;}
function openMS(id){
 const u=MSDB.byId[id];if(!u)return;encySel=id;const c=u.canon,g=u.game,s=g.stats,ev=u.evolution||{},D=$('encyDet');
 const line=MSDB.units.filter(x=>x.evolution&&x.evolution.line===ev.line).sort((a,b)=>(a.evolution.stage||0)-(b.evolution.stage||0));
 const VK={base:'รุ่นปกติ',upgrade:'รุ่นอัปเกรด',special:'รุ่นพิเศษ'};
 let h=`<button class="btn ghost small" id="encyClose" style="position:sticky;top:0;float:right;z-index:2">✕</button>
  <div class="edHead"><canvas id="edCv" width="320" height="320"></canvas><div><span class="rb big" style="--rc:${RCOL[g.rarity]}">${esc(g.rarity)}</span>
  <h3>${esc(c.name)}</h3><div class="md">${esc(c.modelNumber)} · ${esc(VK[ev.variant]||'')}</div></div></div>
  <div class="card edSec"><div class="edT">📘 ข้อมูลต้นฉบับ <small>(จาก Gundam Wiki)</small></div><table class="edTab">
  <tr><th>Unique ID</th><td>${esc(u.id)}</td></tr><tr><th>Model Number</th><td>${esc(c.modelNumber)}</td></tr><tr><th>Timeline</th><td>${esc(c.timeline)}</td></tr>
  <tr><th>Anime Series</th><td>${esc(c.animeSeries)} (${esc(c.year)})</td></tr><tr><th>Pilot</th><td>${esc((c.pilots||[]).join(', ')||'-')}</td></tr>
  <tr><th>Faction</th><td>${esc(c.faction)}</td></tr><tr><th>Unit Type</th><td>${esc([c.unitType,c.production,c.usage].filter(Boolean).join(' · '))}</td></tr>
  ${c.manufacturer?`<tr><th>Manufacturer</th><td>${esc(c.manufacturer)}</td></tr>`:''}${c.mechanicalDesigner?`<tr><th>Mech Designer</th><td>${esc(c.mechanicalDesigner)}</td></tr>`:''}
  <tr><th>Armaments</th><td>${(c.armaments||[]).map(esc).join('<br>')||'-'}</td></tr></table>
  <div class="edLinks">${safeUrl(c.sourceUrl)?`<a href="${esc(safeUrl(c.sourceUrl))}" target="_blank" rel="noopener noreferrer">🔗 แหล่งข้อมูล (Source URL)</a>`:''}
  ${c.referenceImage&&safeUrl(c.referenceImage.url)?`<a href="${esc(safeUrl(c.referenceImage.url))}" target="_blank" rel="noopener noreferrer">🖼 ภาพอ้างอิงต้นฉบับ</a>`:''}</div>
  <div class="edNote">ภาพอ้างอิงคือภาพหลักจากหน้าของ ${esc(c.wikiTitle||c.name)} เอง เปิดดูเพื่อศึกษาเท่านั้น ไม่ได้นำมาใช้ในเกม · ภาพการ์ดในเกมเป็นงานวาดต้นฉบับของ MECHA STRIKE</div></div>
  <div class="card edSec"><div class="edT">🎮 ข้อมูลเกม <small>(ค่าที่ออกแบบเพื่อสมดุลเกม ไม่ใช่ข้อมูลต้นฉบับ)</small></div>
  ${statRow('⚔ Attack',s.attack,400,'#ff6a5a')}${statRow('🛡 Defense',s.defense,400,'#5ae0ff')}${statRow('❤ HP',s.hp,3800,'#3aff8a')}${statRow('🚀 Speed',s.speed,400,'#ffd75a')}${statRow('⚡ Energy',s.energy,400,'#b07aff')}
  <div class="edSub">อาวุธ (Weapon List)</div>${(g.weapons||[]).map(w=>`<div class="wrow"><b>${esc(w.name)}</b><em>${esc(w.type)} · ${esc(w.power)}${w.energy?' · EN '+esc(w.energy):''}</em></div>`).join('')}
  <div class="edSub">สกิลพิเศษ (Special Skills)</div>${(g.specialSkills||[]).map(k=>`<div class="sk2"><b>${esc(k.name)}</b> <small>${esc(k.th||'')}</small><div>${esc(k.desc||'')}</div></div>`).join('')}
  <div class="edSub">ท่าไม้ตาย (Ultimate Skill)</div><div class="sk2 ult2"><b>${esc(g.ultimate&&g.ultimate.name)}</b> <small>พลัง ${esc(g.ultimate&&g.ultimate.power)} · EN ${esc(g.ultimate&&g.ultimate.energyCost)}</small></div></div>
  <div class="card edSec"><div class="edT">🧬 Evolution / Upgrade Tree</div><div class="evo">`;
 line.forEach((x,i)=>{h+=(i?'<span class="arr">➜</span>':'')+`<button class="evn${x.id===id?' on':''}" data-id="${esc(x.id)}" style="--rc:${RCOL[x.game.rarity]}"><canvas width="120" height="120" data-id="${esc(x.id)}"></canvas><b>${esc(x.canon.modelNumber)}</b><small>${esc(VK[x.evolution.variant]||'')} · ${esc(x.game.rarity)}</small></button>`;});
 h+='</div></div>';
 D.innerHTML=h;D.classList.add('show');D.scrollTop=0;
 drawArt($('edCv'),u,160);
 D.querySelectorAll('.evn canvas').forEach(cv=>drawArt(cv,MSDB.byId[cv.dataset.id],60));
 D.querySelectorAll('.evn').forEach(b=>b.onclick=()=>{sfx('click');openMS(b.dataset.id);});
 $('encyClose').onclick=()=>{sfx('click');D.classList.remove('show');encySel=null;};
}
function openEncy(){state='ency';showScreen('ency');sfx('click');if(!MSDB.loaded)loadMSDB();else renderEncy();}
