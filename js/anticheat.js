"use strict";
/* ================== ANTI-CHEAT: server run tickets (Supabase Edge Function "run") ==================
   Every online run asks the server for a ticket at the start. At the end the result is sent with the
   ticket; the server checks real elapsed time and score / stage / damage limits, and only then writes
   the ranking. Players can no longer write the ranking tables directly. */
let RUN=null;
const runOnline=()=>NET.backend==='sb'&&NET.mode==='online'&&!!NET.uid&&!!prof().callsign&&!!NET.sb;
async function runCall(body){
 const {data,error}=await NET.sb.functions.invoke('run',{body});
 if(error){let d=null;try{d=await error.context.json();}catch(e){}const er=new Error(d&&d.error||error.message||'run');er.data=d;throw er;}
 return data;
}
function runStart(mode){
 RUN=null;if(!runOnline())return;
 const r={mode,id:null};
 r.p=runCall({action:'start',mode,server:prof().cur,diff:mode==='normal'?runDiff:1}).then(d=>{r.id=d.id;return d.id;}).catch(e=>{console.warn('run start',e.message);r.err=e.message;return null;});
 RUN=r;
}
async function runSubmit(extra){
 const r=RUN;RUN=null;if(!r)return{skip:true};
 const id=await r.p;if(!id)return{err:r.err||'start'};
 try{return await runCall(Object.assign({action:'submit',id,dur:+gameT.toFixed(2),score,stage,kills},extra||{}));}
 catch(e){return{err:e.message||'net'};}
}
function runMsg(res){
 if(!res||res.skip)return NET.mode==='online'?'':'🟠 โหมดออฟไลน์ — คะแนนเก็บในเครื่องนี้เท่านั้น';
 if(res.err==='rate')return '⚠ เริ่มเกมถี่เกินไป รอบนี้ไม่ได้ส่งเข้าตารางอันดับ';
 if(res.err)return '⚠ ส่งคะแนนไม่สำเร็จ (อินเทอร์เน็ตหลุด?) รอบนี้ไม่นับอันดับ';
 if(res.ok===false)return '⚠ ระบบตรวจพบผลที่ผิดปกติ รอบนี้ไม่นับอันดับ';
 if(res.ranked===false)return '🤝 รอบ Co-op ไม่นับในตารางอันดับ';
 return '✅ เซิร์ฟเวอร์ตรวจแล้ว ส่งเข้าตารางอันดับเรียบร้อย';
}
{
 const _start=startGame;startGame=function(wb){_start(wb);
  const co=typeof COOP!=='undefined'&&COOP.on;
  if(co&&!COOP.host){RUN=null;return;}
  runStart(wb===true?'wb':co?'coop':'normal');};
 const _go=gameOver;gameOver=function(){const wasWB=wbMode;_go();
  if(wasWB)return;
  $('oNet').textContent=RUN?'⏳ กำลังส่งคะแนนให้เซิร์ฟเวอร์ตรวจ...':runMsg(null);
  if(!RUN)return;
  runSubmit().then(async res=>{$('oNet').textContent=runMsg(res);
   if(res&&res.ok){try{await sbRefresh();}catch(e){}const rk=rankOf(boardKey(prof().cur,runDiff));if(state==='over')$('oRank').textContent=rk?'#'+rk:'-';}});};
}
