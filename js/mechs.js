"use strict";
/* ================== MECH DATA ================== */
// colors: main / body(chest) / trim / fin / eye / dark / flame / beam
const MECHS=[
 {id:'ax01',frame:'std',name:'AX-01 STRIKER',th:'สไตรเกอร์ (รุ่นเริ่มต้น)',price:0,hp:5,speed:320,power:2,weapon:'twin',wpn:'บีมไรเฟิลคู่',head:'v',wings:'fins',
  colors:{main:'#eef2f8',body:'#2457d6',trim:'#d8262f',fin:'#ffd21f',eye:'#3dff8b',dark:'#4a5468',flame:'#4cc3ff',beam:'#ff6ad5'}},
 {id:'zx07',frame:'std',name:'ZX-07 STORMBIRD',th:'สตอร์มเบิร์ด',price:500,hp:5,speed:340,power:3,weapon:'spread',wpn:'บีมกระจาย 5 ทาง',head:'v',wings:'binder',
  colors:{main:'#f2f4fa',body:'#1d2c6b',trim:'#e0402a',fin:'#ffcf3a',eye:'#5affc8',dark:'#3a3f55',flame:'#7ad7ff',beam:'#7affea'}},
 {id:'cr09',frame:'slim',name:'CR-09 CRIMSON FANG',th:'คริมสัน แฟง',price:1200,hp:4,speed:420,power:3,weapon:'rapid',wpn:'แมชชีนกันความเร็วสูง',head:'horn',wings:'booster',
  colors:{main:'#e0354a',body:'#8a1022',trim:'#ffb0b8',fin:'#ffd700',eye:'#ff3df0',dark:'#3a1418',flame:'#ff9a3c',beam:'#ffde4a'}},
 {id:'sx00',frame:'knight',name:'SX-00 WHITE SERAPH',th:'ไวท์เซราฟ (ปีกหนาม)',price:2500,hp:6,speed:350,power:4,weapon:'laser',wpn:'เมก้าลำแสงทะลวง',head:'mono',wings:'spike',pv:1.0,
  colors:{main:'#f5f6f8',body:'#15161c',trim:'#d4a52a',fin:'#e8bd45',eye:'#ff4a6a',dark:'#2b2d36',flame:'#ffd36a',beam:'#ffe27a'}},
 {id:'gx99',frame:'knight',name:'GX-99 GOLD EMPEROR',th:'โกลด์เอ็มเพอเรอร์',price:4500,hp:7,speed:330,power:4,weapon:'funnel',wpn:'ฟันเนลบีมอัตโนมัติ',head:'crown',wings:'halo',pv:1.1,
  colors:{main:'#f0c75a',body:'#1b1b22',trim:'#fff1c2',fin:'#fffbe0',eye:'#5affff',dark:'#5a4317',flame:'#ffe27a',beam:'#ffd24a'}},
 {id:'dx13',frame:'slim',name:'DX-13 NIGHT REAPER',th:'ไนท์รีปเปอร์',price:8000,hp:6,speed:390,power:5,weapon:'homing',wpn:'มิสไซล์ติดตาม + บีม',head:'blade',wings:'bat',pv:1.1,
  colors:{main:'#2a2d3a',body:'#5b1f9a',trim:'#b04dff',fin:'#d7b2ff',eye:'#ff3d6a',dark:'#14151c',flame:'#c06bff',beam:'#c58bff'}},

 // ---- new stock (original designs inspired by fan-favourite mech archetypes) ----
 {id:'ex07',frame:'slim',name:'EX-07 BLADE SEVEN',th:'เบลดเซเว่น (นักดาบ)',price:9000,hp:6,speed:400,power:4,weapon:'saber',wpn:'ดาบบีมฟันรอบตัว + ปืนเล็ก',head:'v',wings:'gn',
  colors:{main:'#f2f4fa',body:'#1e5bd8',trim:'#d8262f',fin:'#ffd21f',eye:'#5affb0',dark:'#3a4256',flame:'#7affb0',beam:'#7affb0'}},
 {id:'wz00',frame:'std',name:'WZ-00 ANGEL ZERO',th:'แองเจิลซีโร่ (ปีกขนนก)',price:11000,hp:6,speed:360,power:5,weapon:'buster',wpn:'บัสเตอร์ไรเฟิลคู่ ลำแสงยักษ์',head:'v',wings:'feather',pv:1.0,
  colors:{main:'#f4f6fb',body:'#2a4fd0',trim:'#d8262f',fin:'#ffd21f',eye:'#3dff8b',dark:'#465066',flame:'#7ad7ff',beam:'#ffd36a'}},
 {id:'bb08',frame:'heavy',name:'BB-08 BARBARIC WOLF',th:'บาร์บาริกวูล์ฟ (สายถึก)',price:13000,hp:9,speed:300,power:4,weapon:'shotgun',wpn:'ลูกซองระยะประชิด',head:'v',wings:'rough',
  colors:{main:'#e8e8ea',body:'#2b3a8a',trim:'#d8262f',fin:'#ffcf3a',eye:'#ff3a3a',dark:'#3d404a',flame:'#ffb06a',beam:'#ffd36a'}},
 {id:'ae12',frame:'std',name:'AE-12 AERIS',th:'แอริส (บิทโล่)',price:16000,hp:7,speed:360,power:4,weapon:'bits',wpn:'บิทโล่บินบล็อกกระสุน',head:'v',wings:'bitshield',
  colors:{main:'#f5f6fa',body:'#2c62e0',trim:'#3b9bff',fin:'#ffd21f',eye:'#5ae0ff',dark:'#3a4256',flame:'#5ae0ff',beam:'#7ad7ff'}},
 {id:'fr10',frame:'slim',name:'FR-10 LIBERTAS',th:'ลิเบอร์ทัส (ปีกเรนโบว์)',price:20000,hp:7,speed:380,power:5,weapon:'rainbow',wpn:'ฟูลเบิร์สต์ ล็อกหลายเป้า',head:'v',wings:'blades',pv:1.05,
  colors:{main:'#f2f4fa',body:'#1d3fa8',trim:'#c8202c',fin:'#ffd21f',eye:'#3dff8b',dark:'#3a4256',flame:'#7ad7ff',beam:'#ffffff'}},
 {id:'ux01',frame:'knight',name:'UX-01 UNITY HORN',th:'ยูนิตี้ฮอร์น (เขาเดียว)',price:25000,hp:7,speed:370,power:5,weapon:'magnum',wpn:'แม็กนั่มไรเฟิลทะลวงหนัก',head:'unihorn',wings:'psycho',glow:true,
  colors:{main:'#f7f7f9',body:'#e3e6ee',trim:'#ff2a3a',fin:'#f7f7f9',eye:'#ff4a4a',dark:'#4a4f5c',flame:'#ff7a8a',beam:'#ff6a8a'}},
 {id:'qa01',frame:'knight',name:'QA-01 LUNAR WHITE',th:'ลูนาร์ไวท์ (ปีกผีเสื้อแสง)',price:32000,hp:8,speed:360,power:5,weapon:'butterfly',wpn:'ปีกแสงจันทร์ กวาดรอบตัว',head:'moon',wings:'butterfly',pv:1.0,
  colors:{main:'#f6f2ea',body:'#e2dccd',trim:'#d8262f',fin:'#f6f2ea',eye:'#ffd76a',dark:'#5a5446',flame:'#ffe9a6',beam:'#fff0b0'}},

 // ---- elite stock ----
 {id:'rj20',frame:'knight',name:'RJ-20 RAIJIN',th:'ไรจิน เทพสายฟ้า',price:38000,hp:8,speed:360,power:5,weapon:'chain',wpn:'สายฟ้าลูกโซ่ฟาดหลายเป้า',head:'samurai',wings:'drum',aura:'spark',pv:1.0,
  colors:{main:'#2a2c38',body:'#f2c230',trim:'#ffe14a',fin:'#ffe14a',eye:'#7ae6ff',dark:'#14151c',flame:'#7ae6ff',beam:'#bff4ff'}},
 {id:'ph21',frame:'slim',name:'PH-21 PHOENIX',th:'ฟีนิกซ์ ปีกเพลิง',price:45000,hp:7,speed:400,power:5,weapon:'flame',wpn:'เปลวเพลิงพ่นทะลวง',head:'phoenix',wings:'phoenix',aura:'flame',pv:1.0,
  colors:{main:'#fff3e6',body:'#e0301e',trim:'#ff8a1a',fin:'#ffd23a',eye:'#ffd23a',dark:'#5a1a10',flame:'#ff8a2a',beam:'#ffb040'}},
 {id:'tb22',frame:'std',name:'TB-22 TIDEBREAKER',th:'ไทด์เบรกเกอร์ คลื่นทะเล',price:52000,hp:8,speed:370,power:5,weapon:'wave',wpn:'คลื่นบีมพลิ้วทะลวง',head:'ace',wings:'tide',pv:1.0,
  colors:{main:'#eafcff',body:'#0a7aa8',trim:'#18e0d0',fin:'#9af8ff',eye:'#5affe0',dark:'#123a4e',flame:'#5affe0',beam:'#5affe0'}},
 {id:'rs23',frame:'heavy',name:'RS-23 RAILSTORM',th:'เรลสตอร์ม สไนเปอร์หนัก',price:60000,hp:9,speed:330,power:5,weapon:'rail',wpn:'เรลกันทะลวงทั้งจอ',head:'visor',wings:'thruster',pv:1.15,
  colors:{main:'#6a7080',body:'#ff7a1a',trim:'#ffb02a',fin:'#ffd27a',eye:'#ff4a2a',dark:'#22252e',flame:'#ffb02a',beam:'#ffd27a'}},
 {id:'dk24',frame:'knight',name:'DK-24 DRAGOON KAISER',th:'ดรากูนไคเซอร์ จักรพรรดิมังกร',price:70000,hp:9,speed:360,power:5,weapon:'flame',wpn:'ลมหายใจมังกรเขียว',head:'dragon',wings:'dragon',pv:.9,
  colors:{main:'#1e5a3a',body:'#0e1e16',trim:'#e8b830',fin:'#ffd760',eye:'#ff4a2a',dark:'#0a140e',flame:'#7aff5a',beam:'#9aff5a'}},
 {id:'cs25',frame:'knight',name:'CS-25 CRYSTAL SAINT',th:'คริสตัลเซนต์ นักบุญผลึก',price:80000,hp:8,speed:370,power:5,weapon:'nova',wpn:'ผลึกกระจาย + วงแหวนโนวา',head:'crown',wings:'crystal',glow:true,pv:1.0,
  colors:{main:'#f2fbff',body:'#6ab8ff',trim:'#3a7aff',fin:'#c8ecff',eye:'#9af0ff',dark:'#2a3e66',flame:'#9ae8ff',beam:'#c8f4ff'}},
 {id:'sn26',frame:'slim',name:'SN-26 SHINOBI ZERO',th:'ชิโนบิซีโร่ นินจาเงา',price:90000,hp:7,speed:450,power:5,weapon:'shuriken',wpn:'ดาวกระจายหมุนทะลวง',head:'visor',wings:'kunai',pv:1.15,
  colors:{main:'#1c1e26',body:'#2a2d3a',trim:'#e0202e',fin:'#ff4a5a',eye:'#ff2a3a',dark:'#0c0d12',flame:'#ff4a5a',beam:'#ff6a7a'}},
 {id:'ga27',frame:'std',name:'GA-27 GALAXY ARCH',th:'กาแล็กซี่อาร์ค',price:105000,hp:8,speed:380,power:5,weapon:'starfall',wpn:'ฝนดาวตกติดตามเป้า',head:'star',wings:'ring',aura:'galaxy',glow:true,pv:1.0,
  colors:{main:'#2a3070',body:'#4a3aa8',trim:'#9ad0ff',fin:'#ffe27a',eye:'#ffe27a',dark:'#0c1030',flame:'#9a7aff',beam:'#c0b0ff'}},
 {id:'tx28',frame:'heavy',name:'TX-28 TITAN EXA',th:'ไททันเอกซ่า ป้อมเคลื่อนที่',price:120000,hp:12,speed:310,power:5,weapon:'buster',wpn:'บัสเตอร์คู่ + ปืนใหญ่ไหล่',head:'knight',wings:'thruster',arm:'cannon',pv:1.05,
  colors:{main:'#c8a860',body:'#33363f',trim:'#ff5a2a',fin:'#ffd760',eye:'#5affd8',dark:'#1e2026',flame:'#ffb050',beam:'#ffd36a'}},
 {id:'sx29',frame:'knight',name:'SX-29 SERAPH-X',th:'เซราฟเอ็กซ์ หกปีกศักดิ์สิทธิ์',price:140000,hp:9,speed:380,power:5,weapon:'holy',wpn:'ลำแสงศักดิ์สิทธิ์ + ขนนกติดตาม',head:'ace',wings:'seraph6',glow:true,pv:.88,
  colors:{main:'#ffffff',body:'#f0e2b0',trim:'#e8b830',fin:'#ffd760',eye:'#7ad7ff',dark:'#6a5a30',flame:'#fff0b0',beam:'#fff6c8'}},
 {id:'ak30',frame:'knight',name:'AK-30 ABYSS KING',th:'อบิสคิง ราชันย์ห้วงลึก',price:170000,hp:10,speed:370,power:5,weapon:'void',wpn:'หลุมดำดูดกระสุน',head:'demon',wings:'demon',aura:'trans',glow:true,pv:.88,
  colors:{main:'#1e1824',body:'#4a0a1e',trim:'#ff1a3a',fin:'#ff4a5a',eye:'#ff1a3a',dark:'#08060c',flame:'#ff1a3a',beam:'#ff3a6a'}},
 {id:'om00',frame:'knight',name:'OM-00 OMEGA GENESIS',th:'โอเมก้าเจเนซิส ร่างสุดท้าย',price:220000,hp:11,speed:400,power:5,weapon:'omega',wpn:'เลเซอร์+คลื่น+ดาวตก+สายฟ้า',head:'star',wings:'genesis',aura:'galaxy',glow:true,pv:.88,
  colors:{main:'#ffffff',body:'#1a1a2e',trim:'#ffd760',fin:'#ffffff',eye:'#5affff',dark:'#3a3a52',flame:'#c0f0ff',beam:'#ffffff'}},
];
/* ================== NEW MECHS (second wave) ================== */
MECHS.push(
 {id:'gl31',frame:'slim',name:'GL-31 GALE RUNNER',th:'เกลรันเนอร์ นักวิ่งสายลม',price:4000,hp:4,speed:450,power:2,weapon:'helix',wpn:'บีมเกลียวคู่',head:'v',wings:'blades',
  colors:{main:'#e8fff2',body:'#1b8f5a',trim:'#ffffff',fin:'#b6ff5a',eye:'#ff5a5a',dark:'#1c3a2c',flame:'#5affb0',beam:'#7aff9a'}},
 {id:'ig32',frame:'heavy',name:'IG-32 IRON GOLEM',th:'ไอรอนโกเล็ม เกราะเหล็กกล้า',price:7500,hp:8,speed:280,power:3,weapon:'cluster',wpn:'ระเบิดลูกปราย',head:'mono',wings:'rough',
  colors:{main:'#9aa3b2',body:'#3b4252',trim:'#ffb02a',fin:'#ff8a1a',eye:'#ffcc2a',dark:'#20242e',flame:'#ffa040',beam:'#ffb040'}},
 {id:'bz33',frame:'slim',name:'BZ-33 BLITZ HAWK',th:'บลิทซ์ฮอว์ก เหยี่ยวสายฟ้า',price:11000,hp:4,speed:440,power:3,weapon:'burst3',wpn:'ยิงชุด 3 จังหวะ',head:'ace',wings:'feather',
  colors:{main:'#fff7d0',body:'#c27d00',trim:'#2a3a8a',fin:'#ffe14a',eye:'#5affff',dark:'#4a3a10',flame:'#ffe27a',beam:'#ffe14a'}},
 {id:'ml34',frame:'slim',name:'ML-34 MIRAGE LYNX',th:'มิราจลิงซ์ แมวป่าภาพลวง',price:14500,hp:4,speed:430,power:3,weapon:'ricochet',wpn:'กระสุนสะท้อนขอบจอ',head:'moon',wings:'psycho',
  colors:{main:'#d9d0ff',body:'#4b2a9a',trim:'#ff8ae0',fin:'#c7a8ff',eye:'#ff8ae0',dark:'#241448',flame:'#c79bff',beam:'#c79bff'}},
 {id:'zr35',frame:'std',name:'ZR-35 ZEPHYR LUMINA',th:'เซเฟอร์ ลูมินา เทพีแห่งแสง',price:24000,hp:5,speed:360,power:4,weapon:'xlaser',wpn:'เลเซอร์ไขว้ X',head:'crown',wings:'halo',
  colors:{main:'#ffffff',body:'#3a7ad8',trim:'#ffd75a',fin:'#bfe6ff',eye:'#5affff',dark:'#2a3a66',flame:'#8fe6ff',beam:'#8fe6ff'},aura:'glow'},
 {id:'ck36',frame:'heavy',name:'CK-36 CRIMSON KRAKEN',th:'คริมสัน คราเคน ปีศาจทะเลเลือด',price:33000,hp:8,speed:300,power:4,weapon:'sonic',wpn:'คลื่นเสียงจันทร์เสี้ยว',head:'horn',wings:'tide',
  colors:{main:'#c7364a',body:'#4a0f2a',trim:'#ffcc70',fin:'#ff7a5a',eye:'#ffe14a',dark:'#2a0a18',flame:'#ff8a5a',beam:'#ff6a4a'}},
 {id:'ro37',frame:'knight',name:'RO-37 ROSE VALKYRIE',th:'โรส วัลคีรี เทพธิดาดอกกุหลาบ',price:48000,hp:5,speed:380,power:4,weapon:'prism',wpn:'บีมปริซึมกวาดสายรุ้ง',head:'blade',wings:'gn',
  colors:{main:'#fff0f5',body:'#c2185b',trim:'#ffd1e8',fin:'#ff7ab8',eye:'#ff3d9a',dark:'#5a1a38',flame:'#ff9ad0',beam:'#ff6ac0'},aura:'spark'},
 {id:'vp38',frame:'slim',name:'VP-38 VIPER FANG',th:'ไวเปอร์ แฟง เขี้ยวพิษ',price:58000,hp:4,speed:470,power:4,weapon:'drill',wpn:'สว่านเลเซอร์เจาะเกราะ',head:'unihorn',wings:'dragoon',
  colors:{main:'#2a2f45',body:'#0f1220',trim:'#7aff3d',fin:'#3dff8b',eye:'#7aff3d',dark:'#0a0d18',flame:'#7aff3d',beam:'#8aff3d'}},
 {id:'hz39',frame:'heavy',name:'HZ-39 HAZARD TITAN',th:'ฮาซาร์ด ไททัน ยักษ์เหลืองดำ',price:76000,hp:9,speed:290,power:5,weapon:'plasma',wpn:'ลูกพลาสม่าระเบิด',head:'mono',wings:'spike',
  colors:{main:'#ffd21f',body:'#2b2b2b',trim:'#111111',fin:'#ff3a1f',eye:'#ff3a1f',dark:'#151515',flame:'#ffa21f',beam:'#ffd21f'}},
 {id:'sg40',frame:'knight',name:'SG-40 SINGULARITY',th:'ซิงกูลาริตี้ จุดกำเนิดหลุมดำ',price:97000,hp:6,speed:370,power:5,weapon:'gravity',wpn:'ลูกแรงโน้มถ่วงดูดศัตรู',head:'moon',wings:'bitshield',
  colors:{main:'#1b1230',body:'#5a1fb0',trim:'#c79bff',fin:'#8a4bff',eye:'#ffffff',dark:'#0a0618',flame:'#b07aff',beam:'#b07aff'},aura:'glow'},
 {id:'ap41',frame:'knight',name:'AP-41 APOLLO SOLARIS',th:'อพอลโล โซลาริส สุริยเทพ',price:130000,hp:6,speed:380,power:5,weapon:'trident',wpn:'เลเซอร์ตรีศูล',head:'visor',wings:'bat',
  colors:{main:'#fff4cf',body:'#ff9a1f',trim:'#ffffff',fin:'#ffe27a',eye:'#ffffff',dark:'#6a3a00',flame:'#ffcc4a',beam:'#ffd24a'},aura:'flame'},
 {id:'ne42',frame:'knight',name:'NE-42 NEO GENESIS ARK',th:'นีโอ เจเนซิส อาร์ค หุ่นสุดยอดแห่งกาแล็กซี่',price:300000,hp:8,speed:400,power:5,weapon:'plasma',wpn:'พลาสม่าสามทาง + เลเซอร์',head:'star',wings:'genesis',arm:'cannon',
  colors:{main:'#f6fbff',body:'#0f1c3d',trim:'#5affff',fin:'#ffd75a',eye:'#5affff',dark:'#1a2a55',flame:'#5affff',beam:'#aaffff'},aura:'galaxy'}
);

/* ================== ULT + ABILITY per mech ================== */
const ULT={
 rain:{n:'BEAM RAIN',s:'BEAM<br>RAIN',th:'ฝนลำแสงถล่มทั้งจอ'},
 nova:{n:'SUPERNOVA',s:'SUPER<br>NOVA',th:'ระเบิดซูเปอร์โนวา 3 ชั้น'},
 lance:{n:'GALAXY LANCE',s:'GALAXY<br>LANCE',th:'ลำแสงหอกยักษ์ 3 ระลอก'},
 storm:{n:'THUNDER STORM',s:'THUNDER<br>STORM',th:'พายุฟ้าผ่าใส่ทุกเป้าหมาย'},
 meteor:{n:'METEOR SHOWER',s:'METEOR<br>SHOWER',th:'อุกกาบาตถล่มระเบิดวงกว้าง'},
 blackhole:{n:'EVENT HORIZON',s:'EVENT<br>HORIZON',th:'หลุมดำดูดและบดขยี้'},
 blade:{n:'DIMENSION SLASH',s:'DIMENSION<br>SLASH',th:'คลื่นดาบข้ามมิติ'},
 swarm:{n:'MICRO BARRAGE',s:'MICRO<br>BARRAGE',th:'มิสไซล์จิ๋ว 36 ลูก'},
 orbital:{n:'ORBITAL STRIKE',s:'ORBITAL<br>STRIKE',th:'ยิงเลเซอร์จากวงโคจรทุกเป้า'},
 freeze:{n:'ABSOLUTE ZERO',s:'ABSOLUTE<br>ZERO',th:'หยุดเวลา แช่แข็งแล้วแตกสลาย'},
 phoenix:{n:'PHOENIX RISING',s:'PHOENIX<br>RISING',th:'ฟีนิกซ์เพลิง ฟื้นเกราะ +1'},
 judgment:{n:"HEAVEN'S JUDGMENT",s:'HEAVEN\'S<br>JUDGMENT',th:'แสงสวรรค์กวาดจากซ้ายไปขวา'},
 omega:{n:'OMEGA GENESIS',s:'OMEGA<br>GENESIS',th:'รวมพลังสามท่าไม้ตาย'}
};
const ABIL={
 beam:{n:'MEGA BEAM',ico:'☄',c:'#ff6ad5',cd:22,th:'ชาร์จแล้วยิงลำแสงยักษ์'},
 shock:{n:'SHOCKWAVE',ico:'◎',c:'#5ae0ff',cd:15,th:'คลื่นกระแทกผลักศัตรูและลบกระสุน'},
 drones:{n:'DRONES',ico:'✦',c:'#7aff9a',cd:24,th:'โดรนโจมตี 5 ตัว 8 วินาที'},
 dash:{n:'BLADE DASH',ico:'⚔',c:'#ffd75a',cd:14,th:'พุ่งทะลวงไปข้างหน้าอมตะชั่วคราว'},
 lock:{n:'LOCK-ON',ico:'⌖',c:'#ff8a4a',cd:20,th:'ล็อกเป้าสูงสุด 10 จุดแล้วยิงมิสไซล์'},
 snipe:{n:'SNIPE',ico:'➶',c:'#b07aff',cd:18,th:'ชาร์จแล้วยิงกระสุนเจาะทะลวงหนัก'}
};
const UA={ // mech id -> [ult, ability]
 ax01:['rain','beam'],zx07:['swarm','shock'],cr09:['blade','dash'],sx00:['judgment','beam'],gx99:['orbital','drones'],dx13:['freeze','snipe'],
 ex07:['blade','lock'],wz00:['lance','beam'],bb08:['nova','shock'],ae12:['swarm','drones'],fr10:['orbital','lock'],ux01:['lance','snipe'],qa01:['judgment','shock'],
 rj20:['storm','dash'],ph21:['phoenix','shock'],tb22:['freeze','drones'],rs23:['lance','lock'],dk24:['meteor','lock'],cs25:['nova','drones'],sn26:['blade','dash'],
 ga27:['meteor','snipe'],tx28:['nova','beam'],sx29:['judgment','drones'],ak30:['blackhole','snipe'],om00:['omega','beam'],
 gl31:['storm','dash'],ig32:['nova','lock'],bz33:['swarm','lock'],ml34:['blade','snipe'],zr35:['orbital','beam'],ck36:['freeze','shock'],
 ro37:['phoenix','drones'],vp38:['storm','lock'],hz39:['meteor','shock'],sg40:['blackhole','drones'],ap41:['judgment','dash'],ne42:['omega','snipe']
};

MECHS.push(
 {id:'tg43',frame:'slim',name:'TG-43 TIGER GALE',th:'ไทเกอร์เกล พยัคฆ์พายุ',price:9500,hp:5,speed:430,power:3,weapon:'chain',wpn:'สายฟ้าลูกโซ่',head:'blade',wings:'kunai',
  colors:{main:'#fff4e0',body:'#ff8a1a',trim:'#1a1a22',fin:'#ffd21f',eye:'#5affea',dark:'#3a2410',flame:'#ffb04a',beam:'#ffd04a'}},
 {id:'aq44',frame:'heavy',name:'AQ-44 AQUA LEVIATHAN',th:'อควา เลวีอาธาน อสูรทะเลลึก',price:18000,hp:8,speed:300,power:3,weapon:'wave',wpn:'คลื่นบีมทะลวง',head:'dragon',wings:'tide',
  colors:{main:'#e0f6ff',body:'#0a6ab0',trim:'#5affea',fin:'#7ad7ff',eye:'#ffef6a',dark:'#06243a',flame:'#5ae0ff',beam:'#5affea'}},
 {id:'kn45',frame:'knight',name:'KN-45 KNIGHT AEGIS',th:'ไนท์อีจิส อัศวินโล่ทองคำ',price:27000,hp:7,speed:340,power:4,weapon:'saber',wpn:'ดาบบีมคู่ + โล่',head:'knight',wings:'halo',
  colors:{main:'#f6f8ff',body:'#3a4a8a',trim:'#ffd75a',fin:'#ffe58a',eye:'#5ae0ff',dark:'#1a2040',flame:'#a8d8ff',beam:'#ffe08a'}},
 {id:'vx46',frame:'std',name:'VX-46 VORTEX',th:'วอร์เท็กซ์ นักล่าหัวจรวด',price:36000,hp:6,speed:400,power:4,weapon:'homing',wpn:'มิสไซล์ติดตามรัว',head:'ace',wings:'thruster',
  colors:{main:'#eaf0f8',body:'#2a3a4a',trim:'#ff4a6a',fin:'#ff9a3a',eye:'#7affb0',dark:'#141c24',flame:'#ff7a3a',beam:'#ff8a4a'}},
 {id:'em47',frame:'knight',name:'EM-47 EMBER MONARCH',th:'เอมเบอร์โมนาร์ค ราชันเพลิง',price:44000,hp:7,speed:370,power:5,weapon:'flame',wpn:'เพลิงราชันทะลวง',head:'phoenix',wings:'phoenix',aura:'flame',
  colors:{main:'#fff0e0',body:'#c8201a',trim:'#ffd75a',fin:'#ff9a2a',eye:'#ffef6a',dark:'#3a0a08',flame:'#ff7a1a',beam:'#ff9a3a'}},
 {id:'cy48',frame:'slim',name:'CY-48 CYBER RONIN',th:'ไซเบอร์โรนิน ซามูไรนีออน',price:55000,hp:5,speed:470,power:4,weapon:'shuriken',wpn:'ดาวกระจายนีออน',head:'samurai',wings:'blades',aura:'spark',
  colors:{main:'#1a1d2a',body:'#2ff6ff',trim:'#ff2fd0',fin:'#ff2fd0',eye:'#2ff6ff',dark:'#0a0b12',flame:'#2ff6ff',beam:'#ff4ae0'}},
 {id:'gm49',frame:'heavy',name:'GM-49 GAIA MAMMOTH',th:'ไกอาแมมมอธ ป้อมปราการเดินได้',price:68000,hp:10,speed:280,power:5,weapon:'buster',wpn:'บัสเตอร์แคนนอนยักษ์',head:'mono',wings:'rough',arm:'cannon',
  colors:{main:'#c8b48a',body:'#5a4a2a',trim:'#ff7a2a',fin:'#e8d0a0',eye:'#ff4a3a',dark:'#2a2010',flame:'#ffb04a',beam:'#ffb04a'}},
 {id:'st50',frame:'knight',name:'ST-50 STARLIGHT SIREN',th:'สตาร์ไลท์ไซเรน เทพธิดาแห่งดวงดาว',price:88000,hp:6,speed:410,power:5,weapon:'rainbow',wpn:'บีมสายรุ้งดาวตก',head:'star',wings:'butterfly',aura:'glow',
  colors:{main:'#fff4fe',body:'#b07aff',trim:'#5ae0ff',fin:'#ffd0f8',eye:'#ff6ad5',dark:'#2c1a4a',flame:'#e0a8ff',beam:'#ff9aea'}},
 {id:'nx51',frame:'slim',name:'NX-51 NOX PHANTOM',th:'น็อกซ์แฟนทอม ภูตรัตติกาล',price:115000,hp:6,speed:450,power:5,weapon:'void',wpn:'กระสุนสุญญตา',head:'demon',wings:'bat',aura:'trans',
  colors:{main:'#20212c',body:'#5a1aa8',trim:'#ff2a5a',fin:'#8a4aff',eye:'#ff2a5a',dark:'#08080e',flame:'#b04aff',beam:'#c04aff'}},
 {id:'au52',frame:'knight',name:'AU-52 AURORA PALADIN',th:'ออโรร่าพาลาดิน ผู้พิทักษ์แสงเหนือ',price:160000,hp:8,speed:390,power:5,weapon:'holy',wpn:'ดาบศักดิ์สิทธิ์ + ขนนกติดตาม',head:'crown',wings:'seraph6',aura:'glow',
  colors:{main:'#ffffff',body:'#2ad8a8',trim:'#ffd75a',fin:'#a8ffe8',eye:'#5affea',dark:'#0e3a32',flame:'#7affd8',beam:'#9affe8'}},
 // ---- PATCH LIMITED: strongest special editions ----
 {id:'zx53',limited:true,frame:'knight',name:'ZX-53 ZENITH ZERO-X',th:'เซนิธ ซีโร่-เอ็กซ์ จุดสูงสุดแห่งท้องฟ้า',price:400000,hp:9,speed:420,power:5,weapon:'xlaser',wpn:'เลเซอร์ไขว้ + ปืนใหญ่ไหล่',head:'v',wings:'feather',aura:'galaxy',arm:'cannon',glow:true,
  colors:{main:'#ffffff',body:'#1e6ad6',trim:'#ffd75a',fin:'#ffffff',eye:'#5affea',dark:'#1a2a5a',flame:'#a8e8ff',beam:'#7ad7ff'}},
 {id:'rg54',limited:true,frame:'knight',name:'RG-54 RAGNAROK ASURA',th:'แร็กนาร็อก อสูร เทพสงครามวันสิ้นโลก',price:550000,hp:10,speed:400,power:5,weapon:'trident',wpn:'ตรีศูลเพลิงอสูร',head:'demon',wings:'demon',aura:'flame',glow:true,
  colors:{main:'#2a1a1a',body:'#d4141e',trim:'#ffd75a',fin:'#ff5a1a',eye:'#ffef6a',dark:'#120606',flame:'#ff5a1a',beam:'#ff3a1a'}},
 {id:'cs55',limited:true,frame:'knight',name:'CS-55 CHRONO SERAPH',th:'โครโนเซราฟ ผู้หยุดกาลเวลา',price:750000,hp:10,speed:430,power:5,weapon:'prism',wpn:'ปริซึมกาลเวลาแตกแสง',head:'unihorn',wings:'seraph6',aura:'galaxy',glow:true,
  colors:{main:'#f8fbff',body:'#7ad7ff',trim:'#ffd75a',fin:'#e8f6ff',eye:'#ff6ad5',dark:'#22305a',flame:'#bff4ff',beam:'#bff4ff'}},
 {id:'ap56',limited:true,frame:'knight',name:'AP-56 APOCALYPSE DRAGON',th:'อะพอคาลิปส์ดราก้อน จักรพรรดิมังกรวันโลกาวินาศ',price:999999,hp:11,speed:440,power:5,weapon:'plasma',wpn:'พลาสม่ามังกร + ปืนใหญ่ไหล่',head:'dragon',wings:'dragon',aura:'trans',arm:'cannon',glow:true,
  colors:{main:'#1a1420',body:'#ffb81c',trim:'#ff2a3a',fin:'#ffd75a',eye:'#ff2a3a',dark:'#0a0608',flame:'#ffb81c',beam:'#ffcf4a'}}
);
Object.assign(ULT,{
 celestial:{n:'CELESTIAL ARRAY',s:'CELESTIAL<br>ARRAY',th:'เลเซอร์วงโคจร → หอกแสง → ฝนลำแสง'},
 ragnarok:{n:'RAGNAROK',s:'RAGNA<br>ROK',th:'ฟ้าผ่า → แสงสวรรค์ → ซูเปอร์โนวา'},
 infinity:{n:'INFINITY ZERO',s:'INFINITY<br>ZERO',th:'หยุดเวลาทั้งจอ แล้วปลดพลังโอเมก้า'},
 apocalypse:{n:'APOCALYPSE',s:'APOCA<br>LYPSE',th:'อุกกาบาต + หลุมดำ + ซูเปอร์โนวา'}
});
Object.assign(UA,{tg43:['storm','snipe'],aq44:['freeze','lock'],kn45:['judgment','lock'],vx46:['swarm','dash'],em47:['phoenix','snipe'],
 cy48:['blade','beam'],gm49:['meteor','drones'],st50:['orbital','shock'],nx51:['blackhole','dash'],au52:['lance','drones'],
 zx53:['celestial','beam'],rg54:['ragnarok','shock'],cs55:['infinity','drones'],ap56:['apocalypse','snipe']});
MECHS.sort((a,b)=>a.price-b.price);
const getMech=id=>MECHS.find(m=>m.id===id)||MECHS[0];
