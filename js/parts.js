"use strict";
/* ================== CUSTOM PARTS ================== */
const SLOTS=[{id:'head',name:'หัว',icon:'🪖'},{id:'wings',name:'ปีก',icon:'🪽'},{id:'arm',name:'อาวุธ',icon:'🔫'},{id:'shield',name:'โล่',icon:'🛡'},{id:'paint',name:'สีเกราะ',icon:'🎨'},{id:'aura',name:'ออร่า',icon:'✨'}];
const PAINTS={
 titan:{main:'#8e97aa',body:'#2b2f3a',trim:'#ff7a1a',fin:'#ffb02a',dark:'#262a33'},
 crimson:{main:'#e23a4a',body:'#7a0f1e',trim:'#ffd76a',fin:'#ffd76a',dark:'#3a1418',flame:'#ff8a3a'},
 royal:{main:'#f3cf63',body:'#232030',trim:'#ffffff',fin:'#fff2c0',dark:'#6a4f17',flame:'#ffe27a'},
 stealth:{main:'#2f3442',body:'#15171f',trim:'#3dff8b',fin:'#3dff8b',dark:'#0e1016',eye:'#3dff8b',flame:'#3dff8b'},
 arctic:{main:'#eaf7ff',body:'#2a8ad6',trim:'#7ae6ff',fin:'#b4f0ff',dark:'#3a5a78',flame:'#9ae8ff'},
 sakura:{main:'#fff2f6',body:'#ff7aa8',trim:'#d81b60',fin:'#ffd1e0',dark:'#6a3a4a',eye:'#ff4a9a',flame:'#ffa6c9'},
 neon:{main:'#24203a',body:'#ff2fd0',trim:'#2ff6ff',fin:'#ffe14a',dark:'#100e1a',eye:'#2ff6ff',flame:'#ff2fd0'},
};
const PARTS=[
 // head
 {id:'hd_v',slot:'head',v:'v',name:'V-FIN ACE',th:'เสาอากาศรูปตัว V',price:800,st:{sp:.05}},
 {id:'hd_horn',slot:'head',v:'horn',name:'SPARTAN HORN',th:'เขาเดี่ยวนักรบ',price:900,st:{dmg:.04}},
 {id:'hd_mono',slot:'head',v:'mono',name:'MONO-EYE',th:'ตาเดี่ยวสแกนเป้า',price:1200,st:{dmg:.05}},
 {id:'hd_blade',slot:'head',v:'blade',name:'RAZOR CREST',th:'ครีบใบมีดคู่',price:1800,st:{spd:.04,dmg:.04}},
 {id:'hd_crown',slot:'head',v:'crown',name:'EMPEROR CROWN',th:'มงกุฎจักรพรรดิ',price:3000,st:{hp:1,sp:.05}},
 {id:'hd_samurai',slot:'head',v:'samurai',name:'SHOGUN KABUTO',th:'หมวกซามูไรเขาคู่',price:4000,st:{hp:1,dmg:.06}},
 {id:'hd_ace',slot:'head',v:'ace',name:'COMMANDER ANTENNA',th:'เสาอากาศหัวหน้าหน่วย',price:5000,st:{sp:.12,cd:.06}},
 {id:'hd_unihorn',slot:'head',v:'unihorn',name:'UNITY HORN',th:'เขาเดียวเรืองแสง',price:7000,st:{dmg:.1}},
 {id:'hd_moon',slot:'head',v:'moon',name:'CRESCENT MOON',th:'พระจันทร์เสี้ยว',price:8000,st:{hp:1,sp:.1}},
 {id:'hd_visor',slot:'head',v:'visor',name:'TACTICAL VISOR',th:'ไวเซอร์ยุทธวิธี',price:3000,st:{rate:.05}},
 {id:'hd_knight',slot:'head',v:'knight',name:'KNIGHT PLUME',th:'หมวกอัศวินขนนก',price:3500,st:{hp:1}},
 {id:'hd_phoenix',slot:'head',v:'phoenix',name:'PHOENIX CREST',th:'หงอนเพลิง',price:8500,st:{dmg:.06,sp:.06}},
 {id:'hd_dragon',slot:'head',v:'dragon',name:'DRAGON HORN',th:'เขามังกร',price:9000,st:{hp:1,dmg:.07}},
 {id:'hd_demon',slot:'head',v:'demon',name:'DEMON HORN',th:'เขาปีศาจ',price:10000,st:{dmg:.12}},
 {id:'hd_star',slot:'head',v:'star',name:'STAR CROWN',th:'มงกุฎดาว',price:12000,st:{sp:.15,cd:.06}},
 // wings / backpack
 {id:'wg_fins',slot:'wings',v:'fins',name:'STANDARD FIN',th:'ครีบแบ็คแพ็คมาตรฐาน',price:600,st:{spd:.03}},
 {id:'wg_booster',slot:'wings',v:'booster',name:'SPEED BOOSTER',th:'บูสเตอร์ความเร็วสูง',price:1500,st:{spd:.1}},
 {id:'wg_binder',slot:'wings',v:'binder',name:'WING BINDER',th:'ปีกไบน์เดอร์เกราะ',price:2000,st:{spd:.05,hp:1}},
 {id:'wg_bat',slot:'wings',v:'bat',name:'NIGHT BAT',th:'ปีกค้างคาวรัตติกาล',price:3500,st:{spd:.08,dmg:.04}},
 {id:'wg_rough',slot:'wings',v:'rough',name:'BARBARIAN MACE',th:'กระบองยักษ์สะพายหลัง',price:4000,st:{hp:2,spd:-.04}},
 {id:'wg_spike',slot:'wings',v:'spike',name:'SERAPH SPIKE',th:'ปีกหนามเซราฟ',price:5000,st:{spd:.06,dmg:.06}},
 {id:'wg_gn',slot:'wings',v:'gn',name:'PARTICLE DRIVE',th:'เครื่องยนต์อนุภาคสีเขียว',price:6000,st:{rate:.08,cd:.08}},
 {id:'wg_halo',slot:'wings',v:'halo',name:'GOLD HALO',th:'วงแหวนทองคำ',price:7000,st:{hp:1,sp:.12}},
 {id:'wg_feather',slot:'wings',v:'feather',name:'ANGEL FEATHER',th:'ปีกขนนกเทวดา',price:9000,st:{spd:.08,sp:.1}},
 {id:'wg_bitshield',slot:'wings',v:'bitshield',name:'SHIELD BITS',th:'บิทโล่ลอยรอบตัว',price:9000,st:{hp:2}},
 {id:'wg_psycho',slot:'wings',v:'psycho',name:'PSYCHO FRAME',th:'โครงเรืองแสงพลังจิต',price:10000,st:{dmg:.1}},
 {id:'wg_blades',slot:'wings',v:'blades',name:'RAINBOW BLADES',th:'ปีกดาบเรนโบว์',price:11000,st:{rate:.1,spd:.06}},
 {id:'wg_dragoon',slot:'wings',v:'dragoon',name:'DRAGOON PODS',th:'พ็อดอาวุธรูปพัด',price:13000,st:{dmg:.08,cd:.1}},
 {id:'wg_butterfly',slot:'wings',v:'butterfly',name:'MOONLIGHT BUTTERFLY',th:'ปีกผีเสื้อแสงจันทร์',price:16000,st:{spd:.05,sp:.15,cd:.12}},
 {id:'wg_phoenix',slot:'wings',v:'phoenix',name:'PHOENIX FLARE',th:'ปีกเพลิงฟีนิกซ์',price:18000,st:{spd:.08,dmg:.08}},
 {id:'wg_crystal',slot:'wings',v:'crystal',name:'CRYSTAL WING',th:'ปีกผลึกน้ำแข็ง',price:19000,st:{hp:1,cd:.12}},
 {id:'wg_dragon',slot:'wings',v:'dragon',name:'DRAGON WING',th:'ปีกมังกร',price:20000,st:{hp:1,dmg:.1}},
 {id:'wg_ring',slot:'wings',v:'ring',name:'STAR RING',th:'วงแหวนดวงดาว',price:22000,st:{sp:.18,rate:.06}},
 {id:'wg_demon',slot:'wings',v:'demon',name:'ABYSS WING',th:'ปีกปีศาจห้วงลึก',price:26000,st:{dmg:.14,spd:.05}},
 {id:'wg_seraph6',slot:'wings',v:'seraph6',name:'SIX WING SERAPH',th:'หกปีกเทวทูต',price:30000,st:{hp:2,sp:.12,cd:.1}},
 // arm weapon
 {id:'ar_long',slot:'arm',v:'long',name:'LONG BEAM RIFLE',th:'ไรเฟิลซุ่มยิงลำกล้องยาว',price:2500,st:{dmg:.12}},
 {id:'ar_gatling',slot:'arm',v:'gatling',name:'BEAM GATLING',th:'แกตลิงหมุน 3 ลำกล้อง',price:3500,st:{rate:.15}},
 {id:'ar_saber',slot:'arm',v:'saber',name:'BEAM SABER',th:'ดาบบีมเรืองแสง',price:4500,st:{dmg:.08,sp:.15}},
 {id:'ar_bazooka',slot:'arm',v:'bazooka',name:'HYPER BAZOOKA',th:'บาซูก้ายิงจรวดระเบิด',price:5000,st:{sub:'rocket'}},
 {id:'ar_buster',slot:'arm',v:'buster',name:'TWIN BUSTER',th:'บัสเตอร์ไรเฟิลลำกล้องคู่',price:9000,st:{dmg:.22}},
 {id:'ar_cannon',slot:'arm',v:'cannon',name:'SHOULDER CANNON',th:'ปืนใหญ่คู่ติดไหล่',price:12000,st:{sub:'cannon'}},
 // shield
 {id:'sh_none',slot:'shield',v:'none',name:'NO SHIELD',th:'ถอดโล่ เบาตัว',price:300,st:{spd:.12,hp:-1}},
 {id:'sh_round',slot:'shield',v:'round',name:'ROUND SHIELD',th:'โล่กลมคลาสสิก',price:1000,st:{hp:1}},
 {id:'sh_spike',slot:'shield',v:'spike',name:'SPIKE SHIELD',th:'โล่หนามจู่โจม',price:5000,st:{hp:1,dmg:.06}},
 {id:'sh_tower',slot:'shield',v:'tower',name:'TOWER SHIELD',th:'โล่ใหญ่ป้อมปราการ',price:4000,st:{hp:2,spd:-.04}},
 {id:'sh_beam',slot:'shield',v:'beam',name:'BEAM SHIELD',th:'โล่พลังงานหกเหลี่ยม',price:6500,st:{hp:1,cd:.08}},
 // paint
 {id:'pt_titan',slot:'paint',v:'titan',name:'TITANIUM',th:'สีเหล็กกล้า ขอบส้ม',price:1500},
 {id:'pt_arctic',slot:'paint',v:'arctic',name:'ARCTIC BLUE',th:'ขาวฟ้าน้ำแข็ง',price:1500},
 {id:'pt_sakura',slot:'paint',v:'sakura',name:'SAKURA',th:'ขาวชมพูซากุระ',price:2000},
 {id:'pt_crimson',slot:'paint',v:'crimson',name:'CRIMSON ACE',th:'สีแดงเอซ เร็วกว่าเดิม',price:4000,st:{spd:.08}},
 {id:'pt_royal',slot:'paint',v:'royal',name:'ROYAL GOLD',th:'ทองคำราชวงศ์',price:4500,st:{hp:1}},
 {id:'pt_stealth',slot:'paint',v:'stealth',name:'SHADOW OPS',th:'ดำพรางเขียวเรือง',price:4500,st:{dmg:.04}},
 {id:'pt_neon',slot:'paint',v:'neon',name:'CYBER NEON',th:'ไซเบอร์นีออนเรืองแสง',price:6000,glow:true,st:{rate:.05}},
 // aura
 {id:'au_flame',slot:'aura',v:'flame',name:'BURNING AURA',th:'เปลวไฟลุกท่วมตัว',price:4000,st:{dmg:.05}},
 {id:'au_spark',slot:'aura',v:'spark',name:'THUNDER AURA',th:'สายฟ้าแลบรอบตัว',price:5000,st:{rate:.06}},
 {id:'au_trans',slot:'aura',v:'trans',name:'CRIMSON TRANS',th:'โหมดแดงเดือด + เงาติดตาม',price:9000,st:{spd:.08,rate:.08}},
 {id:'au_galaxy',slot:'aura',v:'galaxy',name:'GALAXY AURA',th:'ดวงดาวโคจรรอบตัว',price:12000,st:{sp:.2}},
];
const partById=id=>PARTS.find(p=>p.id===id);
const loadoutOf=mid=>(save.load&&save.load[mid])||{};
const STN={hp:'เกราะ',spd:'ความเร็ว',dmg:'พลังยิง',rate:'ยิงเร็ว',sp:'ชาร์จเบิร์สต์',cd:'คูลดาวน์สกิล'};
function bonusTxt(p){const a=[];const st=p.st||{};
 for(const k in STN){const v=st[k];if(!v)continue;a.push(STN[k]+' '+(k==='hp'?(v>0?'+':'')+v:k==='cd'?'-'+Math.round(v*100)+'%':(v>0?'+':'')+Math.round(v*100)+'%'));}
 if(st.sub)a.push(st.sub==='rocket'?'ยิงจรวดอัตโนมัติ':'ปืนใหญ่ไหล่ยิงอัตโนมัติ');
 return a.join(' · ')||'เปลี่ยนรูปลักษณ์';}
function defArm(b){return {buster:'buster',rapid:'gatling',saber:'saber',magnum:'long',laser:'long',rail:'long',starfall:'long',holy:'saber',shuriken:'saber',void:'buster',omega:'buster'}[b.weapon]||'rifle';}
function buildMech(id,lo){
 const b=getMech(id);lo=lo||loadoutOf(id);
 const m=Object.assign({},b,{colors:Object.assign({},b.colors),arm:b.arm||defArm(b),shield:'std',aura:b.aura||null,frame:b.frame||'std',sub:b.arm==='cannon'?'cannon':null,base:b});
 const st={hp:0,spd:0,dmg:0,rate:0,sp:0,cd:0};let n=0;
 for(const sl of SLOTS){const q=partById(lo[sl.id]);if(!q||q.slot!==sl.id)continue;n++;
  if(sl.id==='paint'){Object.assign(m.colors,PAINTS[q.v]);if(q.glow)m.glow=true;}else m[sl.id]=q.v;
  const qs=q.st||{};for(const k in st)if(qs[k])st[k]+=qs[k];if(qs.sub)m.sub=qs.sub;}
 const T=teamStats();m.team=T;const ua=UA[b.id]||['rain','beam'];m.ult=ua[0];m.abil=ua[1];
 m.hp=Math.max(2,b.hp+st.hp)+T.hp;m.speed=Math.round(b.speed*(1+st.spd)*(1+T.spd));m.dmgMul=(1+st.dmg)*(1+T.dmg);m.rateMul=1/((1+st.rate)*(1+T.rate));m.spMul=(1+st.sp)*(1+T.sp);m.cdMul=Math.max(.45,(1-st.cd)*(1-T.cd));m.nParts=n;
 return m;
}

/* ================== SPACE BASE (data) + TEAM STATS ================== */
const BLD={
 core:{n:'COMMAND CORE',th:'ศูนย์บัญชาการ',ico:'🛰',col:'#ffd75a',base:1500,max:5,need:0,eff:l=>`โบนัสเหรียญ +${l*4}% · ปลดล็อกอาคารอื่น`},
 reactor:{n:'REACTOR',th:'เครื่องปฏิกรณ์',ico:'⚛',col:'#3aff8a',base:900,max:8,need:1,eff:l=>`เกราะสูงสุด +${Math.floor(l/2)}`},
 armory:{n:'ARMORY',th:'คลังอาวุธ',ico:'🔫',col:'#ff6a5a',base:800,max:8,need:1,eff:l=>`พลังโจมตี +${l*4}%`},
 mine:{n:'MINING RIG',th:'เครื่องขุดเหรียญ',ico:'⛏',col:'#ffc928',base:700,max:8,need:1,eff:l=>`ผลิต ${l*50} เหรียญ/ชม. (เก็บได้สูงสุด 6 ชม.)`},
 lab:{n:'SKILL LAB',th:'ห้องวิจัยสกิล',ico:'🧪',col:'#b07aff',base:1100,max:8,need:2,eff:l=>`คูลดาวน์สกิล -${l*3}% · ชาร์จเบิร์สต์ +${l*4}%`},
 dock:{n:'THRUSTER DOCK',th:'อู่ปรับแต่งเครื่องยนต์',ico:'🚀',col:'#5ae0ff',base:1000,max:8,need:2,eff:l=>`ความเร็ว +${l*2}% · ยิงเร็ว +${l*2}%`},
 shield:{n:'SHIELD GRID',th:'โครงข่ายโล่',ico:'🛡',col:'#4ad8ff',base:1200,max:8,need:3,eff:l=>`เริ่มเกมพร้อมโล่ ${(3+l*1.5).toFixed(1)} วินาที`},
 radar:{n:'DEEP RADAR',th:'เรดาร์ลึก',ico:'📡',col:'#7aff9a',base:1000,max:8,need:3,eff:l=>`ไอเทมดรอป +${l*5}% · ดูดเหรียญไกลขึ้น +${l*8}%`},
 bay:{n:'DRONE BAY',th:'ฮังการ์โดรน',ico:'🛸',col:'#ff9a3a',base:1500,max:8,need:4,eff:l=>`เริ่มเกมพลังยิง Lv ${1+(l>=3?1:0)+(l>=6?1:0)}`}
};
const BORDER=['reactor','armory','mine','lab','core','dock','shield','radar','bay']; // 3x3 grid order (core in the middle)
function baseObj(){if(!save.base||typeof save.base!=='object')save.base={lv:{core:1},claim:Date.now()};if(!save.base.lv)save.base.lv={core:1};if(!save.base.lv.core)save.base.lv.core=1;if(!save.base.claim)save.base.claim=Date.now();return save.base;}
const bLv=id=>(baseObj().lv[id]|0);
function bMax(id){if(id==='core')return BLD.core.max;const c=bLv('core');return Math.min(BLD[id].max,2+c*2);}
function bCost(id,l){return Math.round(BLD[id].base*Math.pow(l+1,1.7));}
function baseBonus(){const L=bLv;
 return{coin:L('core')*0.04,hp:Math.floor(L('reactor')/2),dmg:L('armory')*0.04,cd:L('lab')*0.03,sp:L('lab')*0.04,spd:L('dock')*0.02,rate:L('dock')*0.02,
  shield:L('shield')?3+L('shield')*1.5:0,drop:L('radar')*0.05,mag:L('radar')*0.08,startPow:1+(L('bay')>=3?1:0)+(L('bay')>=6?1:0),mineRate:L('mine')*50};}
function teamStats(){
 const n=save.owned.length,np=save.parts.length,bb=baseBonus();
 const ro={dmg:Math.min(0.4,(n-1)*0.012),hp:Math.min(5,Math.floor(n/5)),spd:Math.min(0.1,(n-1)*0.002)};
 const pa={rate:Math.min(0.25,np*0.004),spd:Math.min(0.12,np*0.0015),sp:Math.min(0.3,np*0.003)};
 const T={dmg:ro.dmg+bb.dmg,hp:ro.hp+bb.hp,spd:ro.spd+pa.spd+bb.spd,rate:pa.rate+bb.rate,sp:pa.sp+bb.sp,cd:Math.min(0.3,bb.cd),coin:bb.coin,drop:bb.drop,mag:bb.mag,shield:bb.shield,startPow:bb.startPow,n,np,ro,pa,bb};
 T.cp=Math.round(n*100+np*35+Object.values(baseObj().lv).reduce((a,b)=>a+b*60,0)+T.dmg*400);
 return T;
}
