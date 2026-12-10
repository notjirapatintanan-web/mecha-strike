"use strict";
/* ================== ONLINE: LOGIN / SERVERS / RANKING ================== */
const OFFICIAL=[
 {id:'s1',name:'S1 · BANGKOK THUNDER',d:'ลีกหลัก · ทุกคนเริ่มที่นี่'},
 {id:'s2',name:'S2 · GALAXY FRONTIER',d:'ลีกสำหรับมือโปร'},
 {id:'s3',name:'S3 · NEBULA ZERO',d:'ลีกสายชิล'},
];
const SB_URL='https://eqgsddenhzbmthcrtugj.supabase.co',SB_KEY='sb_publishable_N40FOA5dHmUbo3CyoMfm2w_tkfwGAwr';
const NET={mode:'connecting',backend:'',db:null,user:null,sb:null,uid:null,email:'',players:[],defName:'',err:''};
if(!save.profile)save.profile={callsign:'',servers:['s1'],cur:'s1',best:{},stage:{},mech:'ax01'};
if(!Array.isArray(save.localBoard))save.localBoard=[];
const prof=()=>save.profile;
let wbMode=false,wbRaw=0,wbT=0;
let lastRunT=0,rankFrom='menu',rankTab=null,rankDiff=1;
const srvName=id=>{const o=OFFICIAL.find(s=>s.id===id);return o?o.name:'ห้องเพื่อน '+id;};
const cleanName=v=>String(v||'').replace(/[<>&"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
const num=v=>{v=Number(v);return isFinite(v)&&v>0?Math.min(Math.floor(v),999999999):0;};
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}

const wq={};
// one write at a time per key; the latest pending task wins
function queueTask(key,fn){
 if(NET.mode!=='online')return;
 const q=wq[key]||(wq[key]={busy:false,pending:false,fn:null});q.fn=fn;
 if(q.busy){q.pending=true;return;}
 q.busy=true;
 const run=()=>{Promise.resolve().then(()=>q.fn()).then(()=>{if(NET.err.startsWith('บันทึก')){NET.err='';updateBadge();}})
  .catch(e=>{NET.err=NET.backend==='sb'?'บันทึกออนไลน์ไม่สำเร็จ':'บันทึกออนไลน์ไม่สำเร็จ (สิทธิ์อาจเป็นแค่ผู้ชม)';console.warn(e);updateBadge();})
  .finally(()=>{if(q.pending){q.pending=false;run();}else q.busy=false;});};
 run();
}
function queueWrite(path,getData){queueTask(path,()=>NET.db.doc(path).set(getData()));}
const chk=r=>{if(r&&r.error)throw r.error;return r;};
const nowIso=()=>new Date().toISOString();
function partsPayload(){const B=baseObj();return{owned:save.parts.slice(0,120),load:JSON.parse(JSON.stringify(save.load)),base:{lv:Object.assign({},B.lv),claim:B.claim},prog:{st:save.st||{},ach:save.ach||{},dm:save.dm||null}};}
function mergeProg(g){if(!g||typeof g!=='object')return;save.st=save.st||{};save.ach=save.ach||{};
 if(g.st&&typeof g.st==='object')for(const k in g.st){const v=Math.min(1e12,Math.max(0,+g.st[k]||0));if(/^[a-z]{2,10}$/.test(k)&&v>(save.st[k]||0))save.st[k]=v;}
 if(g.ach&&typeof g.ach==='object')for(const k in g.ach){const v=Math.min(10,g.ach[k]|0);if(/^[a-z]{2,10}$/.test(k)&&v>(save.ach[k]|0))save.ach[k]=v;}
 const d=g.dm;if(d&&typeof d==='object'&&(d.d|0)>0){const cur=save.dm;if(!cur||cur.d<d.d)save.dm={d:d.d|0,p:Object.assign({},d.p),c:Array.isArray(d.c)?d.c.filter(i=>i>=0&&i<3).slice(0,3):[],b:d.b?1:0};
  else if(cur.d===d.d){for(const k in d.p)cur.p[k]=Math.max(cur.p[k]|0,d.p[k]|0);if(Array.isArray(d.c))cur.c=[...new Set([...cur.c,...d.c.filter(i=>i>=0&&i<3)])];if(d.b)cur.b=1;}}}
function mergeParts(d){if(!d||typeof d!=='object')return;mergeProg(d.prog);
 if(d.base&&typeof d.base==='object'&&d.base.lv&&typeof d.base.lv==='object'){const B=baseObj();for(const id in BLD){const v=Math.min(BLD[id].max,d.base.lv[id]|0);if(v>(B.lv[id]|0))B.lv[id]=v;}const cl=+d.base.claim||0;if(cl>B.claim&&cl<=Date.now()+60000)B.claim=cl;}
 if(Array.isArray(d.owned))save.parts=[...new Set([...save.parts,...d.owned.filter(id=>partById(id))])];
 if(d.load&&typeof d.load==='object')for(const mid in d.load){if(!MECHS.some(m=>m.id===mid)||save.load[mid])continue;const lo=d.load[mid],o={};
  if(lo&&typeof lo==='object')for(const sl of SLOTS){const q=partById(lo[sl.id]);if(q&&q.slot===sl.id&&save.parts.includes(q.id))o[sl.id]=q.id;}save.load[mid]=o;}}
function pushCloud(){
 if(NET.mode!=='online')return;
 if(NET.backend==='sb'){queueTask('save',()=>NET.sb.from('saves').upsert({user_id:NET.uid,coins:save.coins|0,owned:save.owned.slice(),sel:save.sel,best:save.best|0,servers:prof().servers.slice(0,20),cur:prof().cur,parts:partsPayload(),updated_at:nowIso()}).then(chk));return;}
 queueWrite('data/users/'+NET.uid+'/save',()=>({coins:save.coins|0,owned:save.owned.slice(),sel:save.sel,best:save.best|0,parts:partsPayload(),t:Date.now()}));
}
function profilePayload(){const p=prof();return{uid:NET.uid,callsign:p.callsign,servers:p.servers.slice(0,20),cur:p.cur,best:Object.assign({},p.best),stage:Object.assign({},p.stage),mech:p.mech,t:Date.now()};}
function saveProfile(){
 persist();if(NET.mode!=='online'||!prof().callsign)return;
 if(NET.backend==='sb'){queueTask('profile',async()=>{const p=prof(),sb=NET.sb,t=nowIso();
   chk(await sb.from('profiles').upsert({id:NET.uid,callsign:p.callsign,mech:String(p.mech||'ax01').slice(0,12),updated_at:t}));
   const rows=p.servers.filter(x=>/^[A-Za-z0-9-]{2,8}$/.test(x)).map(x=>({server:x}));
   /* scores are written only by the server-side run check (js/anticheat.js); here we just drop rows for servers we left */
   chk(await sb.from('scores').delete().eq('user_id',NET.uid).not('server','in','('+rows.map(r=>r.server).join(',')+')'));
   sbRefresh();});return;}
 queueWrite('players/'+NET.uid,profilePayload);
}

function goOffline(reason){
 if(NET.mode==='online')return;
 NET.mode='offline';NET.err=reason||'';
 updateBadge();if(state==='login')openLogin(false);
}
/* ---------- Supabase backend (when hosted on the open web) ---------- */
async function sbInit(){
 NET.backend='sb';
 try{
  const sb=window.supabase.createClient(SB_URL,SB_KEY,{realtime:{params:{eventsPerSecond:40}}});NET.sb=sb;
  sb.auth.onAuthStateChange((ev,session)=>{
   if(ev==='SIGNED_IN'&&session&&session.user&&NET.uid!==session.user.id)setTimeout(()=>sbAfterLogin(session.user),0);
  });
  const {data}=await sb.auth.getSession();
  sbRefresh();
  if(data&&data.session&&data.session.user){await sbAfterLogin(data.session.user);}
  else{NET.mode='auth';updateBadge();if(state==='login'||state==='menu')openLogin(false);}
  setInterval(()=>{if(state==='rank'||state==='servers')sbRefresh();},15000);
 }catch(e){console.warn(e);goOffline('เชื่อมต่อไม่ได้');}
}
async function sbAfterLogin(u){
 NET.uid=u.id;NET.email=String(u.email||'');
 try{
  const sb=NET.sb;
  const [sv,pf,sc]=await Promise.all([
   sb.from('saves').select('*').eq('user_id',u.id).maybeSingle(),
   sb.from('profiles').select('*').eq('id',u.id).maybeSingle(),
   sb.from('scores').select('*').eq('user_id',u.id)]);
  chk(sv);chk(pf);chk(sc);
  if(save.owner&&save.owner!==u.id)resetLocal();
  save.owner=u.id;
  const p=prof();
  if(sv.data){const d=sv.data;save.coins=Math.max(save.coins,num(d.coins));save.best=Math.max(save.best,num(d.best));
   if(Array.isArray(d.owned))save.owned=[...new Set([...save.owned,...d.owned.filter(id=>MECHS.some(m=>m.id===id))])];
   if(d.sel&&save.owned.includes(d.sel))save.sel=d.sel;
   mergeParts(d.parts);
   if(Array.isArray(d.servers))p.servers=[...new Set([...p.servers,...d.servers.map(String)])].slice(0,20);
   if(d.cur)p.cur=String(d.cur);}
  p.callsign=pf.data?cleanName(pf.data.callsign):'';
  for(const r of (sc.data||[])){const sv0=String(r.server),k=boardKey(sv0,r.diff===undefined?1:+r.diff);if(!p.servers.includes(sv0))p.servers.push(sv0);const v=num(r.best);if(v>(p.best[k]||0)){p.best[k]=v;p.stage[k]=num(r.stage);}}
  NET.mode='online';NET.err='';
  persist();if(p.callsign)saveProfile();
  updateBadge();sbRefresh();
  if(state==='login'){if(p.callsign){state='menu';showScreen('menu');}else openLogin(false);}
 }catch(e){console.warn(e);NET.err='โหลดข้อมูลบัญชีไม่ได้';NET.mode='auth';NET.uid=null;updateBadge();if(state==='login')openLogin(false);}
}
async function sbRefresh(){
 if(!NET.sb)return;
 const {data,error}=await NET.sb.from('scores').select('user_id,server,diff,best,stage,profiles(callsign,mech)').order('best',{ascending:false}).limit(2000);
 if(error){console.warn(error);NET.err='โหลดอันดับไม่ได้';return;}
 const map={};
 for(const r of data||[]){const id=String(r.user_id);const pr=r.profiles||{};
  const u=map[id]||(map[id]={uid:id,callsign:cleanName(pr.callsign)||'PILOT',servers:[],best:{},stage:{},mech:String(pr.mech||'')});
  const sv0=String(r.server),k=boardKey(sv0,r.diff===undefined?1:+r.diff);if(!u.servers.includes(sv0))u.servers.push(sv0);u.best[k]=num(r.best);u.stage[k]=num(r.stage);}
 NET.players=Object.values(map);
 if(state==='rank')renderRank();if(state==='servers')renderServers();
}
function resetLocal(){
 const muted=save.muted;
 save={coins:0,owned:['ax01'],sel:'ax01',best:0,muted,parts:[],load:{},base:null,wb:null,profile:{callsign:'',servers:['s1'],cur:'s1',best:{},stage:{},mech:'ax01'},localBoard:[],st:{},ach:{},dm:null};
}
async function sbAuth(kind){
 if(!NET.sb){$('authErr').textContent='ยังเชื่อมต่อเซิร์ฟเวอร์ไม่ได้';return;}
 const email=$('emailIn').value.trim(),pw=$('passIn').value,E=$('authErr');E.style.color='#ff6a7a';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){E.textContent='กรอกอีเมลให้ถูกต้อง';return;}
 if(pw.length<6){E.textContent='รหัสผ่านต้องมีอย่างน้อย 6 ตัว';return;}
 $('signInBtn').disabled=$('signUpBtn').disabled=true;E.style.color='#8fd8ff';E.textContent='กำลังดำเนินการ...';
 try{
  const res=kind==='up'
   ?await NET.sb.auth.signUp({email,password:pw,options:{emailRedirectTo:location.origin+location.pathname}})
   :await NET.sb.auth.signInWithPassword({email,password:pw});
  if(res.error){E.style.color='#ff6a7a';const m=String(res.error.message||'');
   E.textContent=/invalid login/i.test(m)?'อีเมลหรือรหัสผ่านไม่ถูกต้อง':/not confirmed/i.test(m)?'ยังไม่ได้ยืนยันอีเมล — เปิดอีเมลแล้วกดลิงก์ยืนยันก่อน':/already registered/i.test(m)?'อีเมลนี้สมัครไว้แล้ว กด "เข้าสู่ระบบ" ได้เลย':/rate limit/i.test(m)?'ส่งอีเมลบ่อยเกินไป รอสักครู่แล้วลองใหม่':'ไม่สำเร็จ: '+m;}
  else if(kind==='up'&&!res.data.session){E.style.color='#8fd8ff';E.textContent='สมัครสำเร็จ! เปิดอีเมลแล้วกดลิงก์ยืนยัน จากนั้นกลับมากด "เข้าสู่ระบบ"';}
  else{E.textContent='';$('passIn').value='';await sbAfterLogin(res.data.user);}
 }catch(e){E.style.color='#ff6a7a';E.textContent='เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง';}
 $('signInBtn').disabled=$('signUpBtn').disabled=false;
}
async function sbLogout(){
 try{await NET.sb.auth.signOut();}catch(e){}
 NET.uid=null;NET.email='';NET.mode='auth';resetLocal();persist();
 openLogin(false);
}
async function netInit(){
 if(!(window.claude&&typeof window.claude.use==='function')&&window.supabase&&typeof window.supabase.createClient==='function'){sbInit();return;}
 NET.backend='claude';
 const timer=setTimeout(()=>{if(NET.mode==='connecting')goOffline('เชื่อมต่อไม่ได้');},12000);
 try{
  if(!window.claude||typeof window.claude.use!=='function'){clearTimeout(timer);goOffline('เปิดจากไฟล์ในเครื่อง');return;}
  const db=await window.claude.use('db');const user=await window.claude.use('user');
  if(!db||!user){clearTimeout(timer);goOffline('ยังไม่ได้ลงชื่อเข้าใช้ Claude');return;}
  NET.db=db;NET.user=user;NET.uid=await user.id();
  try{const me=await user.me();NET.defName=cleanName(me&&me.name);}catch(e){}
  // cloud save (coins / mechs follow your account)
  const cs=await db.doc('data/users/'+NET.uid+'/save').get();
  if(cs.exists){const d=cs.data()||{};save.coins=Math.max(save.coins,num(d.coins));save.best=Math.max(save.best,num(d.best));
   if(Array.isArray(d.owned))save.owned=[...new Set([...save.owned,...d.owned.filter(id=>MECHS.some(m=>m.id===id))])];
   if(d.sel&&save.owned.includes(d.sel))save.sel=d.sel;mergeParts(d.parts);}
  const ps=await db.doc('players/'+NET.uid).get();
  if(ps.exists){const d=ps.data()||{},p=prof();
   if(!p.callsign&&d.callsign)p.callsign=cleanName(d.callsign);
   if(Array.isArray(d.servers))p.servers=[...new Set([...p.servers,...d.servers.map(String)])].slice(0,20);
   if(d.cur&&!ps.metadata?.fromCache)p.cur=String(d.cur);
   for(const k in (d.best||{})){const v=num(d.best[k]);if(v>(p.best[k]||0)){p.best[k]=v;p.stage[k]=num(d.stage&&d.stage[k]);}}}
  clearTimeout(timer);NET.mode='online';
  db.collection('players').onSnapshot(snap=>{
   NET.players=snap.docs.map(x=>{const d=x.data()||{};return{uid:String(d.uid||x.id||''),callsign:cleanName(d.callsign)||'PILOT',servers:Array.isArray(d.servers)?d.servers.map(String):[],best:d.best||{},stage:d.stage||{},mech:String(d.mech||'')};});
   if(state==='rank')renderRank();if(state==='servers')renderServers();
  },err=>{NET.err='โหลดอันดับไม่ได้';console.warn(err);updateBadge();});
  persist();if(prof().callsign)saveProfile();
  updateBadge();
  if(state==='login')openLogin(false);
  if(state==='over'){const rk=rankOf(boardKey(prof().cur,runDiff));$('oRank').textContent=rk?'#'+rk:'-';}
 }catch(e){console.warn(e);clearTimeout(timer);goOffline('เชื่อมต่อไม่ได้');}
}
function updateBadge(){
 const b=$('badgeTxt');if(!b)return;const p=prof();
 if(NET.mode==='auth'){$('netDot').className='';b.textContent='👤 ยังไม่ล็อกอิน (แตะเพื่อเข้าสู่ระบบ)  ·  🌐 '+srvName(p.cur);return;}
 const dot=$('netDot');dot.className=NET.mode==='online'?'on':NET.mode==='offline'?'off':'';
 b.textContent=(p.callsign?'👤 '+p.callsign:'👤 ยังไม่ล็อกอิน')+'  ·  🌐 '+srvName(p.cur)+(NET.mode==='offline'?'  (ออฟไลน์)':NET.mode==='connecting'?'  (กำลังเชื่อมต่อ)':'');
}
function netLine(){
 if(NET.mode==='online'&&NET.backend==='sb')return '🟢 ออนไลน์ · '+NET.email+(NET.err?' · ⚠ '+NET.err:'');
 if(NET.mode==='auth')return '🔵 เชื่อมต่อเซิร์ฟเวอร์แล้ว · เข้าสู่ระบบเพื่อลงอันดับ'+(NET.err?' · ⚠ '+NET.err:'');
 if(NET.mode==='online')return '🟢 ออนไลน์ · ล็อกอินด้วยบัญชี Claude'+(NET.defName?' ('+NET.defName+')':'')+(NET.err?' · ⚠ '+NET.err:'');
 if(NET.mode==='offline')return '🟠 โหมดออฟไลน์'+(NET.err?' ('+NET.err+')':'')+' · อันดับเก็บในเครื่องนี้เท่านั้น';
 return '⏳ กำลังเชื่อมต่อเซิร์ฟเวอร์...';
}
function openLogin(canBack){
 state='login';showScreen('login');
 $('netTxt').textContent=netLine();
 const needAuth=NET.backend==='sb'&&NET.mode!=='online'&&NET.mode!=='offline';
 $('authBox').style.display=needAuth?'flex':'none';$('nameBox').style.display=needAuth?'none':'flex';
 $('logoutBtn').style.display=(NET.backend==='sb'&&NET.mode==='online')?'':'none';
 if(needAuth){$('loginBack').style.display='none';if(NET.mode==='connecting')$('authErr').textContent='';return;}
 const inp=$('nameIn');if(!inp.value)inp.value=prof().callsign||NET.defName||'';
 $('loginBack').style.display=(canBack&&prof().callsign)?'':'none';
 $('loginBtn').textContent=prof().callsign?'💾 บันทึกชื่อ':'🔐 เข้าสู่ระบบ';
 $('loginErr').textContent='';
}
async function doLogin(){
 const n=cleanName($('nameIn').value);
 if(n.length<2){$('loginErr').textContent='ชื่อต้องยาว 2–14 ตัวอักษร';return;}
 const taken=NET.players.some(p=>p.uid!==NET.uid&&p.callsign.toLowerCase()===n.toLowerCase());
 if(taken){$('loginErr').textContent='ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่น';return;}
 if(NET.backend==='sb'&&NET.mode==='online'){
  $('loginBtn').disabled=true;
  const {error}=await NET.sb.from('profiles').upsert({id:NET.uid,callsign:n,mech:save.sel,updated_at:nowIso()});
  $('loginBtn').disabled=false;
  if(error){$('loginErr').textContent=error.code==='23505'?'ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่น':'บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง';return;}
 }
 prof().callsign=n;saveProfile();sfx('buy');
 state='menu';showScreen('menu');
}
function boardRows(srv,dIn){
 const p=prof();let rows=[];const d=dIn===undefined?keyDiff(srv):dIn,base=keySrv(srv);
 const all=base==='*',key=all?'*':boardKey(base,d);
 const val=(best)=>all?Math.max(0,...Object.entries(best||{}).filter(([k])=>keyDiff(k)===d).map(([,v])=>num(v))):num((best||{})[key]);
 const stg=(st)=>all?0:num((st||{})[key]);srv=key;
 if(NET.mode==='online'||NET.backend==='sb'){
  for(const q of NET.players){if(q.uid===NET.uid&&NET.mode==='online')continue;if(!all&&!q.servers.includes(base))continue;const v=val(q.best);if(v>0)rows.push({name:q.callsign,score:v,mech:q.mech,stage:stg(q.stage),me:false});}
  const mv=NET.mode==='online'?val(p.best):0;if(mv>0)rows.push({name:p.callsign||'PILOT',score:mv,mech:p.mech,stage:stg(p.stage),me:true});
 }else{
  rows=save.localBoard.filter(r=>(all?keyDiff(r.srv)===d:r.srv===key)).map(r=>({name:cleanName(r.name)||'PILOT',score:num(r.score),mech:r.mech,stage:num(r.stage),me:r.t===lastRunT}));
 }
 rows.sort((a,b)=>b.score-a.score);return rows;
}
function rankOf(srv){const i=boardRows(srv).findIndex(r=>r.me);return i>=0?i+1:null;}
function submitScore(){
 const p=prof(),srv=boardKey(p.cur,runDiff);lastRunT=Date.now();
 if(score>(p.best[srv]||0)){p.best[srv]=score;p.stage[srv]=stage;}
 p.mech=save.sel;
 if(NET.mode!=='online'){save.localBoard.push({name:p.callsign||'PILOT',srv,score,mech:save.sel,stage,t:lastRunT});save.localBoard.sort((a,b)=>b.score-a.score);save.localBoard=save.localBoard.slice(0,80);}
 saveProfile();
 return rankOf(srv);
}
function openRank(){if(NET.backend==='sb')sbRefresh();rankFrom=(state==='over')?'over':'menu';rankTab=prof().cur;rankDiff=rankFrom==='over'?runDiff:selDiff();state='rank';showScreen('rank');renderRank();sfx('click');}
function renderRank(){
 const p=prof();$('rankNet').textContent=netLine();
 const T=$('rankTabs');T.textContent='';
 const tabs=[...p.servers.map(id=>({id,label:OFFICIAL.some(o=>o.id===id)?id.toUpperCase():'👥 '+id})),{id:'*',label:'🌍 รวมทุกเซิร์ฟ'}];
 for(const t of tabs){const b=el('button','tab'+(t.id===rankTab?' on':''),t.label);b.onclick=()=>{rankTab=t.id;renderRank();};T.appendChild(b);}
 const D=el('div','dtabs');for(const df of DIFFS){const b=el('button','dtab'+(df.id===rankDiff?' on':''),df.n);b.style.setProperty('--dc',df.col);b.onclick=()=>{rankDiff=df.id;renderRank();sfx('click');};D.appendChild(b);}T.appendChild(D);
 const L=$('rankList');L.textContent='';
 L.appendChild(el('div','hint',(rankTab==='*'?'คะแนนสูงสุดของนักบินแต่ละคนจากทุกเซิร์ฟเวอร์':srvName(rankTab))+' · ระดับ '+DIFFS[rankDiff].n));
 const rows=boardRows(rankTab,rankDiff);
 if(!rows.length){L.appendChild(el('div','empty','ยังไม่มีคะแนนในเซิร์ฟเวอร์นี้ — ลงสนามเป็นคนแรกเลย!'));return;}
 const top=rows.slice(0,50),mi=rows.findIndex(r=>r.me);
 const row=(r,i)=>{const d=el('div','rk'+(r.me?' me':''));d.appendChild(el('div','n',i===0?'🥇':i===1?'🥈':i===2?'🥉':String(i+1)));
  const nm=el('div','nm',r.name+(r.me?' (คุณ)':''));const mm=MECHS.find(m=>m.id===r.mech);nm.appendChild(el('small','',(mm?mm.name:'—')+(r.stage?' · ด่าน '+r.stage:'')));d.appendChild(nm);
  d.appendChild(el('div','sc',r.score.toLocaleString()));return d;};
 top.forEach((r,i)=>L.appendChild(row(r,i)));
 if(mi>=50){L.appendChild(el('div','hint','· · ·'));L.appendChild(row(rows[mi],mi));}
}
function openServers(){if(NET.backend==='sb')sbRefresh();state='servers';showScreen('servers');renderServers();sfx('click');}
function countIn(id){return (NET.mode==='online'||NET.backend==='sb')?NET.players.filter(q=>q.servers.includes(id)).length:null;}
function renderServers(){
 const p=prof();$('srvNet').textContent=netLine();$('srvErr').textContent='';
 const L=$('srvList');L.textContent='';
 const list=[...OFFICIAL.map(o=>({id:o.id,name:o.name,d:o.d,off:true})),...p.servers.filter(id=>!OFFICIAL.some(o=>o.id===id)).map(id=>({id,name:'👥 ห้องเพื่อน '+id,d:'รหัสห้อง: '+id+' · ส่งรหัสนี้ให้เพื่อนเพื่อเข้าร่วม',off:false}))];
 for(const s of list){
  const b=el('div','srv'+(s.id===p.cur?' on':''));b.setAttribute('role','button');
  b.appendChild(el('div','dot'));const sp=el('span');sp.appendChild(el('b','',s.name));
  const c=countIn(s.id);sp.appendChild(el('small','',s.d+(c!==null?' · นักบิน '+c+' คน':'')));b.appendChild(sp);
  if(s.id===p.cur)b.appendChild(el('small','','✔ อยู่ที่นี่'));
  if(!s.off){const x=el('button','x','ออก');x.onclick=ev=>{ev.stopPropagation();p.servers=p.servers.filter(i=>i!==s.id);if(p.cur===s.id)p.cur='s1';saveProfile();renderServers();};b.appendChild(x);}
  b.onclick=()=>selectServer(s.id);L.appendChild(b);
 }
}
function selectServer(id){const p=prof();if(!p.servers.includes(id))p.servers.push(id);p.cur=id;saveProfile();sfx('click');renderServers();updateBadge();}
function joinRoom(){
 const code=String($('codeIn').value||'').toUpperCase().replace(/[^A-Z0-9-]/g,'');
 if(code.length<3){$('srvErr').textContent='ใส่รหัสห้อง 3–8 ตัว (A-Z, 0-9)';return;}
 if(prof().servers.length>=20){$('srvErr').textContent='เข้าร่วมได้สูงสุด 20 ห้อง';return;}
 $('codeIn').value='';selectServer(code.slice(0,8));
}
function createRoom(){
 const ch='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='F';for(let i=0;i<5;i++)c+=ch[Math.floor(Math.random()*ch.length)];
 $('codeIn').value=c;joinRoom();$('srvErr').style.color='#8fd8ff';$('srvErr').textContent='สร้างห้อง '+c+' แล้ว! ส่งรหัสนี้ให้เพื่อนได้เลย';
 setTimeout(()=>{$('srvErr').style.color='#ff6a7a';},4000);
}
