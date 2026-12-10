"use strict";
/* ================== SOCIAL: online presence, friends, guilds ================== */
const SOC={lobby:null,online:new Set(),fr:[],inc:[],out:[],prof:{},best:{},guild:null,myRole:null,members:[],guilds:[],tab:'fr',lookSig:'',busy:false,gRank:null};
const GUILD_COST=3000,GUILD_MAX=30;
const gLevel=c=>Math.min(10,Math.floor(Math.sqrt(Math.max(0,c)/2000)));
const gNext=lv=>2000*(lv+1)*(lv+1);
const gPct=lv=>lv*2;
function safeLook(l){
 if(!l||typeof l!=='object')return{m:'ax01',lo:{}};
 const m=MECHS.some(x=>x.id===l.m)?l.m:'ax01',lo={};
 if(l.lo&&typeof l.lo==='object')for(const sl of SLOTS){const q=partById(l.lo[sl.id]);if(q&&q.slot===sl.id)lo[sl.id]=q.id;}
 const o={m,lo};
 const lv=l.lv|0;if(lv>=1&&lv<=30)o.lv=lv;
 if(l.st&&typeof l.st==='object'){const n=(v,a,b)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):null;},s=l.st;
  const st={hp:n(s.hp,2,20),spd:n(s.spd,150,700),dmg:n(s.dmg,0.5,4),rate:n(s.rate,0.3,1.5),sp:n(s.sp,0.5,4),cd:n(s.cd,0.3,1.2),pow:n(s.pow,1,5),sh:n(s.sh,0,20)};
  if(Object.values(st).every(v=>v!==null))o.st=st;}
 return o;
}
/* the mech as its owner has it: level and final stats come from the owner's own device */
function lookMech(L){
 const m=buildMech(L.m,L.lo);if(L.lv)m.lv=L.lv;
 const s=L.st;if(s){m.hp=Math.round(s.hp);m.speed=Math.round(s.spd);m.dmgMul=s.dmg;m.rateMul=s.rate;m.spMul=s.sp;m.cdMul=s.cd;
  m.team=Object.assign({},m.team,{startPow:Math.round(s.pow),shield:s.sh});}
 return m;
}
function thumb(look,size=104){
 const cvs=document.createElement('canvas');cvs.width=cvs.height=size;const c=cvs.getContext('2d'),L=safeLook(look);
 c.translate(size/2,size*0.54);const k=size/82;c.scale(k,k);try{drawMech(c,lookMech(L),1.3,0.6);}catch(e){}
 return cvs;
}
const myLook=()=>{const b=buildMech(save.sel),r=v=>Math.round(v*1000)/1000;
 return{m:save.sel,lo:Object.assign({},loadoutOf(save.sel)),lv:b.lv||1,
  st:{hp:b.hp,spd:b.speed,dmg:r(b.dmgMul),rate:r(b.rateMul),sp:r(b.spMul),cd:r(b.cdMul),pow:b.team.startPow,sh:r(b.team.shield||0)}};};
/* ---------- presence + invites (Supabase Realtime) ---------- */
function lobbyJoin(){
 if(SOC.lobby||!runOnline())return;
 const ch=NET.sb.channel('lobby',{config:{presence:{key:NET.uid},broadcast:{self:false}}});
 ch.on('presence',{event:'sync'},()=>{SOC.online=new Set(Object.keys(ch.presenceState()));if(state==='social'&&SOC.tab==='fr')renderSocial();if(state==='coop')renderCoop();});
 ch.on('broadcast',{event:'invite'},({payload})=>{if(payload&&payload.to===NET.uid)showInvite(payload);});
 ch.subscribe(st=>{if(st==='SUBSCRIBED')ch.track({n:prof().callsign,t:Date.now()});});
 SOC.lobby=ch;
}
function sendInvite(uid,code){if(!SOC.lobby)return false;SOC.lobby.send({type:'broadcast',event:'invite',payload:{to:uid,from:NET.uid,name:prof().callsign,code}});return true;}
function showInvite(p){
 const code=String(p.code||'').toUpperCase();if(!/^[A-Z0-9]{6}$/.test(code))return;
 let bar=$('inviteBar');if(!bar){bar=el('div','');bar.id='inviteBar';$('stage').appendChild(bar);}
 bar.textContent='';bar.appendChild(el('div','',`🤝 ${cleanName(p.name)||'เพื่อน'} ชวนคุณเล่น Co-op`));
 const row=el('div','ivb');const ok=el('button','btn small gold','เข้าร่วม');const no=el('button','btn small ghost','ไม่ใช่ตอนนี้');
 ok.addEventListener('click',()=>{bar.classList.remove('show');if(state==='play'||state==='pause'){toast('จบรอบนี้ก่อน แล้วค่อยเข้าห้อง '+code);return;}openCoop();coopJoin(code);});
 no.addEventListener('click',()=>bar.classList.remove('show'));row.appendChild(ok);row.appendChild(no);bar.appendChild(row);
 bar.classList.add('show');sfx('power');setTimeout(()=>bar.classList.remove('show'),20000);
}
/* keep my public look (mech + parts) and power up to date for friends */
function pushLook(){
 if(!runOnline())return;const look=myLook(),power=teamStats().cp|0,sig=JSON.stringify(look)+power;
 if(sig===SOC.lookSig)return;SOC.lookSig=sig;
 NET.sb.from('profiles').update({look,power}).eq('id',NET.uid).then(r=>{if(r.error)console.warn(r.error);});
}
setInterval(()=>{if(runOnline()){lobbyJoin();if(state==='menu')pushLook();}},3000);
/* ---------- data ---------- */
async function loadFriends(){
 const sb=NET.sb,me=NET.uid;
 const {data,error}=await sb.from('friendships').select('requester,addressee,status');if(error)throw error;
 SOC.fr=[];SOC.inc=[];SOC.out=[];const ids=new Set();
 for(const r of data||[]){const other=r.requester===me?r.addressee:r.requester;ids.add(other);
  if(r.status==='accepted')SOC.fr.push(other);else if(r.addressee===me)SOC.inc.push(other);else SOC.out.push(other);}
 save.st.friends=SOC.fr.length;
 if(ids.size){const L=[...ids];
  const [p,s]=await Promise.all([sb.from('profiles').select('id,callsign,mech,look,power').in('id',L),sb.from('scores').select('user_id,best').in('user_id',L)]);
  for(const x of p.data||[])SOC.prof[x.id]=x;
  for(const x of s.data||[])SOC.best[x.user_id]=Math.max(SOC.best[x.user_id]||0,+x.best||0);}
}
async function loadGuild(){
 const sb=NET.sb;
 const {data:mine}=await sb.from('guild_members').select('guild_id,role').eq('user_id',NET.uid).maybeSingle();
 SOC.guild=null;SOC.members=[];SOC.myRole=null;
 if(mine){SOC.myRole=mine.role;
  const [g,m]=await Promise.all([sb.from('guilds').select('*').eq('id',mine.guild_id).maybeSingle(),sb.from('guild_members').select('user_id,role,contrib,joined_at').eq('guild_id',mine.guild_id)]);
  SOC.guild=g.data||null;SOC.members=m.data||[];
  const ids=SOC.members.map(x=>x.user_id);if(ids.length){const p=await sb.from('profiles').select('id,callsign,mech,look,power').in('id',ids);for(const x of p.data||[])SOC.prof[x.id]=x;}}
 else{const [g,m]=await Promise.all([sb.from('guilds').select('id,name,tag,motto').order('created_at',{ascending:false}).limit(60),sb.from('guild_members').select('guild_id,contrib').limit(3000)]);
  const cnt={},tot={};for(const x of m.data||[]){cnt[x.guild_id]=(cnt[x.guild_id]||0)+1;tot[x.guild_id]=(tot[x.guild_id]||0)+(+x.contrib||0);}
  SOC.guilds=(g.data||[]).map(x=>Object.assign(x,{n:cnt[x.id]||0,lv:gLevel(tot[x.id]||0)})).sort((a,b)=>b.lv-a.lv||b.n-a.n);}
 guildBonusPct=SOC.guild?gPct(gLevel(SOC.members.reduce((a,x)=>a+(+x.contrib||0),0))):0;
}
async function loadGuildRank(){
 const sb=NET.sb,season=wbSeason();
 const [g,m,w]=await Promise.all([sb.from('guilds').select('id,name,tag').limit(500),sb.from('guild_members').select('guild_id,user_id,contrib').limit(5000),sb.from('world_boss').select('user_id,best').eq('season',season).limit(2000)]);
 const wb={};for(const x of w.data||[])wb[x.user_id]=+x.best||0;
 const G={};for(const x of g.data||[])G[x.id]={name:x.name,tag:x.tag,dmg:0,n:0,c:0};
 for(const x of m.data||[]){const t=G[x.guild_id];if(!t)continue;t.n++;t.c+=+x.contrib||0;t.dmg+=wb[x.user_id]||0;}
 SOC.gRank=Object.entries(G).map(([id,t])=>Object.assign({id,lv:gLevel(t.c)},t)).sort((a,b)=>b.dmg-a.dmg||b.lv-a.lv).slice(0,50);
}
let guildBonusPct=0;
async function socRefresh(){
 if(!runOnline()){renderSocial();return;}
 SOC.busy=true;renderSocial();
 try{if(SOC.tab==='fr')await loadFriends();else if(SOC.tab==='gd')await loadGuild();else await loadGuildRank();SOC.err='';}
 catch(e){console.warn(e);SOC.err='โหลดข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง';}
 SOC.busy=false;renderSocial();
}
/* ---------- actions ---------- */
async function act(fn,okMsg){try{const r=await fn();if(r&&r.error)throw r.error;if(okMsg)toast(okMsg);sfx('click');}catch(e){console.warn(e);toast('⚠ '+(e&&e.code==='23505'?'ซ้ำกับที่มีอยู่แล้ว':'ทำรายการไม่สำเร็จ'));}socRefresh();}
async function searchPilot(q){
 q=cleanName(q);const box=$('frRes');if(!box)return;box.textContent='';
 if(q.length<2){box.appendChild(el('div','empty','พิมพ์ชื่อนักบินอย่างน้อย 2 ตัวอักษร'));return;}
 const {data,error}=await NET.sb.from('profiles').select('id,callsign,mech,look,power').ilike('callsign',q.replace(/[%_]/g,'')+'%').limit(10);
 if(error){box.appendChild(el('div','empty','ค้นหาไม่สำเร็จ'));return;}
 const known=new Set([...SOC.fr,...SOC.inc,...SOC.out,NET.uid]);
 const list=(data||[]).filter(x=>!known.has(x.id));
 if(!list.length){box.appendChild(el('div','empty','ไม่พบนักบินชื่อนี้ (หรือเป็นเพื่อนกันแล้ว)'));return;}
 for(const p of list)box.appendChild(frow(p,`⚡ ${(+p.power||0).toLocaleString()}`,[['+ เพิ่มเพื่อน','',()=>act(()=>NET.sb.from('friendships').insert({requester:NET.uid,addressee:p.id}),'📨 ส่งคำขอเป็นเพื่อนถึง '+cleanName(p.callsign)+' แล้ว')]]));
}
function frow(p,sub,btns,online){
 const r=el('div','frow');r.appendChild(thumb(p&&p.look||{m:p&&p.mech}));
 const m=el('div','fm');const b=el('b');if(online!==undefined){b.appendChild(el('i',online?'on-dot':'off-dot'));}b.appendChild(document.createTextNode(cleanName(p&&p.callsign)||'PILOT'));m.appendChild(b);
 m.appendChild(el('small','',sub));r.appendChild(m);
 const bb=el('div','fb');for(const [t,c,f] of btns){const x=el('button','btn small '+c,t);x.addEventListener('click',e=>{e.stopPropagation();f();});bb.appendChild(x);}
 r.appendChild(bb);return r;
}
function renderSocial(){
 for(const [id,t] of [['tabFr','fr'],['tabGd','gd'],['tabGr','gr']])$(id).classList.toggle('on',SOC.tab===t);
 const L=$('socList');L.textContent='';
 if(!runOnline()){L.appendChild(el('div','empty','ต้องล็อกอินและตั้งชื่อนักบินก่อน ถึงจะใช้ระบบเพื่อนและกิลด์ได้'));const b=el('button','btn small','🔐 เข้าสู่ระบบ');b.addEventListener('click',()=>openLogin(true));L.appendChild(b);return;}
 if(SOC.err)L.appendChild(el('div','empty',SOC.err));
 if(SOC.busy&&!L.childElementCount)L.appendChild(el('div','empty','กำลังโหลด...'));
 if(SOC.tab==='fr')renderFriends(L);else if(SOC.tab==='gd')renderGuild(L);else renderGRank(L);
}
function renderFriends(L){
 const sb=el('div','sbox');const inp=el('input');inp.id='frQ';inp.placeholder='ค้นหาชื่อนักบิน...';inp.maxLength=14;
 const go=el('button','btn','ค้นหา');go.addEventListener('click',()=>searchPilot(inp.value));inp.addEventListener('keydown',e=>{if(e.key==='Enter')searchPilot(inp.value);});
 sb.appendChild(inp);sb.appendChild(go);L.appendChild(sb);const res=el('div');res.id='frRes';L.appendChild(res);
 if(SOC.inc.length){L.appendChild(el('div','shead','📨 คำขอเป็นเพื่อน ('+SOC.inc.length+')'));
  for(const id of SOC.inc){const p=SOC.prof[id]||{};L.appendChild(frow(p,'อยากเป็นเพื่อนกับคุณ',[['ยอมรับ','gold',()=>act(()=>NET.sb.from('friendships').update({status:'accepted'}).eq('requester',id).eq('addressee',NET.uid),'🤝 เป็นเพื่อนกับ '+cleanName(p.callsign)+' แล้ว!')],['✕','ghost',()=>act(()=>NET.sb.from('friendships').delete().eq('requester',id).eq('addressee',NET.uid))]]));}}
 L.appendChild(el('div','shead','👫 เพื่อน ('+SOC.fr.length+') · ออนไลน์ '+SOC.fr.filter(id=>SOC.online.has(id)).length));
 if(!SOC.fr.length)L.appendChild(el('div','empty','ยังไม่มีเพื่อน — ค้นหาชื่อนักบินด้านบนเพื่อเพิ่มเพื่อน'));
 const fr=SOC.fr.slice().sort((a,b)=>(SOC.online.has(b)?1:0)-(SOC.online.has(a)?1:0));
 for(const id of fr){const p=SOC.prof[id]||{},on=SOC.online.has(id),L2=safeLook(p.look||{m:p.mech});
  const btns=[];if(on)btns.push(['🤝 ชวน','gold',()=>inviteFriend(id,p)]);
  btns.push(['ลบ','ghost',()=>{if(confirm('ลบ '+cleanName(p.callsign)+' ออกจากเพื่อน?'))act(()=>NET.sb.from('friendships').delete().or(`and(requester.eq.${NET.uid},addressee.eq.${id}),and(requester.eq.${id},addressee.eq.${NET.uid})`));}]);
  L.appendChild(frow(p,`${getMech(L2.m).name.split(' ').slice(1).join(' ')} · ⚡${(+p.power||0).toLocaleString()} · 🏆${(SOC.best[id]||0).toLocaleString()}`,btns,on));}
 if(SOC.out.length){L.appendChild(el('div','shead','⏳ รอตอบรับ'));
  for(const id of SOC.out){const p=SOC.prof[id]||{};L.appendChild(frow(p,'ส่งคำขอแล้ว',[['ยกเลิก','ghost',()=>act(()=>NET.sb.from('friendships').delete().eq('requester',NET.uid).eq('addressee',id))]]));}}
}
function inviteFriend(id,p){
 openCoop();
 const send=()=>{if(sendInvite(id,COOP.code))toast('📨 ส่งคำชวนถึง '+cleanName(p.callsign)+' แล้ว รอเพื่อนเข้าห้อง...');};
 if(COOP.on&&COOP.host)send();else coopCreate().then(ok=>{if(ok)send();});
}
function renderGuild(L){
 if(SOC.busy&&!SOC.guild&&!SOC.guilds.length)return;
 if(SOC.guild){const g=SOC.guild,tot=SOC.members.reduce((a,x)=>a+(+x.contrib||0),0),lv=gLevel(tot),me=SOC.members.find(x=>x.user_id===NET.uid);
  const c=el('div','gcard');c.appendChild(el('div','gtag','['+g.tag+']  GUILD LV.'+lv));c.appendChild(el('h3','',g.name));if(g.motto)c.appendChild(el('div','sub2',g.motto));
  const lvr=el('div','glv');lvr.appendChild(el('span','','LV.'+lv));const bar=el('div','mbar');const f=el('i');const nx=lv>=10?tot:gNext(lv),pv=lv?gNext(lv-1):0;
  f.style.width=(lv>=10?100:Math.round(clamp((tot-pv)/(nx-pv),0,1)*100))+'%';bar.appendChild(f);lvr.appendChild(bar);lvr.appendChild(el('span','',lv>=10?'MAX':tot.toLocaleString()+' / '+nx.toLocaleString()));c.appendChild(lvr);
  c.appendChild(el('div','gperk','🎁 โบนัสกิลด์: เหรียญจากการรบ +'+gPct(lv)+'% สำหรับสมาชิกทุกคน'));
  const dr=el('div','btnrow');for(const amt of [500,2000,10000]){const b=el('button','btn small','บริจาค '+amt.toLocaleString());b.disabled=save.coins<amt;
   b.addEventListener('click',()=>{if(save.coins<amt)return;const nv=(+me.contrib||0)+amt;save.coins-=amt;persist();refreshCoins();act(()=>NET.sb.from('guild_members').update({contrib:Math.min(1e8,nv)}).eq('user_id',NET.uid),'🛡 บริจาคให้กิลด์ '+amt.toLocaleString()+' เหรียญ ขอบคุณ!');});dr.appendChild(b);}
  c.appendChild(dr);L.appendChild(c);
  L.appendChild(el('div','shead','สมาชิก '+SOC.members.length+' / '+GUILD_MAX));
  for(const m of SOC.members.slice().sort((a,b)=>(+b.contrib||0)-(+a.contrib||0))){const p=SOC.prof[m.user_id]||{};const btns=[];
   if(SOC.myRole==='leader'&&m.user_id!==NET.uid)btns.push(['เตะ','ghost',()=>{if(confirm('เชิญ '+cleanName(p.callsign)+' ออกจากกิลด์?'))act(()=>NET.sb.from('guild_members').delete().eq('user_id',m.user_id));}]);
   L.appendChild(frow(p,(m.role==='leader'?'👑 หัวหน้า · ':'')+'บริจาค '+(+m.contrib||0).toLocaleString(),btns,SOC.online.has(m.user_id)));}
  const out=el('button','btn small red',SOC.myRole==='leader'?'ยุบกิลด์':'ออกจากกิลด์');out.style.marginTop='8px';
  out.addEventListener('click',()=>{if(SOC.myRole==='leader'){if(confirm('ยุบกิลด์ '+g.name+'? สมาชิกทุกคนจะออกจากกิลด์'))act(()=>NET.sb.from('guilds').delete().eq('id',g.id),'ยุบกิลด์แล้ว');}
   else if(confirm('ออกจากกิลด์ '+g.name+'?'))act(()=>NET.sb.from('guild_members').delete().eq('user_id',NET.uid),'ออกจากกิลด์แล้ว');});
  L.appendChild(out);return;}
 const f=el('div','gcard');f.appendChild(el('h3','','🛡 สร้างกิลด์ของคุณ'));
 const n=el('input');n.placeholder='ชื่อกิลด์ (3-16 ตัว)';n.maxLength=16;const t=el('input');t.placeholder='ตัวย่อ 2-4 ตัว เช่น MSK';t.maxLength=4;
 const mo=el('input');mo.placeholder='คำขวัญ (ไม่บังคับ)';mo.maxLength=60;
 for(const i of [n,t,mo]){const w=el('div','sbox');w.appendChild(i);f.appendChild(w);}
 const cb=el('button','btn gold','สร้างกิลด์ · ');cb.innerHTML+=coinHTML(GUILD_COST);cb.disabled=save.coins<GUILD_COST;
 cb.addEventListener('click',async()=>{const name=cleanName(n.value),tag=String(t.value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(name.length<3){toast('ชื่อกิลด์ต้องยาว 3 ตัวขึ้นไป');return;}if(tag.length<2){toast('ตัวย่อต้องเป็นตัวอังกฤษ/ตัวเลข 2-4 ตัว');return;}if(save.coins<GUILD_COST)return;
  const r=await NET.sb.from('guilds').insert({name,tag,motto:cleanMotto(mo.value),owner:NET.uid}).select('id').single();
  if(r.error){toast(r.error.code==='23505'?'⚠ ชื่อกิลด์นี้มีคนใช้แล้ว (หรือคุณเป็นหัวหน้ากิลด์อื่นอยู่)':'⚠ สร้างกิลด์ไม่สำเร็จ');return;}
  save.coins-=GUILD_COST;persist();refreshCoins();
  await act(()=>NET.sb.from('guild_members').insert({user_id:NET.uid,guild_id:r.data.id,role:'leader'}),'🛡 ก่อตั้งกิลด์ '+name+' สำเร็จ!');});
 f.appendChild(cb);L.appendChild(f);
 L.appendChild(el('div','shead','กิลด์ที่เปิดรับสมาชิก'));
 if(!SOC.guilds.length)L.appendChild(el('div','empty','ยังไม่มีกิลด์ — สร้างกิลด์แรกเลย!'));
 for(const g of SOC.guilds){const r=el('div','frow');const ic=el('div','mi','🛡');ic.style.fontSize='28px';r.appendChild(ic);
  const m=el('div','fm');m.appendChild(el('b','','['+g.tag+'] '+g.name));m.appendChild(el('small','','LV.'+g.lv+' · สมาชิก '+g.n+'/'+GUILD_MAX+(g.motto?' · '+g.motto:'')));r.appendChild(m);
  const bb=el('div','fb');const j=el('button','btn small gold','เข้าร่วม');j.disabled=g.n>=GUILD_MAX;j.addEventListener('click',()=>act(()=>NET.sb.from('guild_members').insert({user_id:NET.uid,guild_id:g.id,role:'member'}),'🛡 เข้าร่วมกิลด์ '+g.name+' แล้ว!'));bb.appendChild(j);r.appendChild(bb);L.appendChild(r);}
}
const cleanMotto=v=>String(v||'').replace(/[<>&"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,60);
function renderGRank(L){
 L.appendChild(el('div','mhead','👹 อันดับกิลด์ประจำสัปดาห์ — รวมดาเมจ World Boss สูงสุดของสมาชิกทุกคน'));
 if(!SOC.gRank){return;}
 if(!SOC.gRank.length){L.appendChild(el('div','empty','ยังไม่มีกิลด์'));return;}
 SOC.gRank.forEach((g,i)=>{const r=el('div','frow'+(SOC.guild&&SOC.guild.id===g.id?' me':''));const k=el('div','mi',i<3?['🥇','🥈','🥉'][i]:'#'+(i+1));k.style.fontSize=i<3?'26px':'14px';r.appendChild(k);
  const m=el('div','fm');m.appendChild(el('b','','['+g.tag+'] '+g.name));m.appendChild(el('small','','LV.'+g.lv+' · สมาชิก '+g.n));r.appendChild(m);
  r.appendChild(el('b','gdmg',g.dmg.toLocaleString()));L.appendChild(r);});
}
function openSocial(){state='social';showScreen('social');SOC.err='';socRefresh();sfx('click');}
tap('socBtn',()=>openSocial());
tap('socBack',()=>{sfx('click');state='menu';showScreen('menu');});
tap('tabFr',()=>{SOC.tab='fr';socRefresh();});tap('tabGd',()=>{SOC.tab='gd';socRefresh();});tap('tabGr',()=>{SOC.tab='gr';socRefresh();});
/* guild coin bonus at the end of a normal run */
{
 const _go=gameOver;gameOver=function(){const was=wbMode,c0=save.coins;_go();
  if(!was&&guildBonusPct>0){const earned=save.coins-c0,bonus=Math.floor(earned*guildBonusPct/100);if(bonus>0){save.coins+=bonus;persist();$('oTotal').textContent=save.coins.toLocaleString();
   $('oMis').innerHTML=(($('oMis').innerHTML||'')+`<br>🛡 โบนัสกิลด์ +${guildBonusPct}% = `+coinHTML(bonus)).replace(/^<br>/,'');}}};
}
/* load my guild once online so the coin bonus applies even before opening the guild tab */
setTimeout(function g(){if(runOnline())loadGuild().catch(()=>{});else setTimeout(g,4000);},2500);
