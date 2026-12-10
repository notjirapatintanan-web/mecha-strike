"use strict";
/* ================== BACKGROUND ================== */
let stars=[],nebula=null,planet=null,bgY=0;
function makeStars(){
 stars=[];for(let i=0;i<140;i++){const l=i%3;stars.push({x:Math.random()*W,y:Math.random()*H,l,s:l===0?0.8:l===1?1.4:2.2});}
 nebula=document.createElement('canvas');nebula.width=W;nebula.height=H*2;const n=nebula.getContext('2d');
 for(let i=0;i<9;i++){const x=Math.random()*W,y=Math.random()*H*2,r=rand(120,260);const hue=[220,260,300,190][i%4];
  const g=n.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`hsla(${hue},80%,45%,.22)`);g.addColorStop(1,'rgba(0,0,0,0)');n.fillStyle=g;n.fillRect(0,0,W,H*2);}
 // seamless: copy top half to bottom
 n.drawImage(nebula,0,0,W,H,0,H,W,H);
}
function newPlanet(){const hue=rand(0,360);planet={x:rand(40,W-40),y:-200,r:rand(50,110),hue,ring:Math.random()<.5};}

/* ================== SECTOR THEMES ================== */
const GS=95; // ground scroll speed (px/s)
const THEMES=[
 {id:'city',name:'NEO BANGKOK',th:'มหานครยามค่ำคืน',icon:'🌃',base:'#0d1220',gen:genCity,ground:true,gset:['turret','turret','tank','sam'],boss:'TITAN GUARD',hue:210,fx:'city',gcol:'#55617d',gdk:'#262d3d',enemies:'ป้อมปืนบนตึก · รถถัง · ฐานมิสไซล์'},
 {id:'orbit',name:'ORBITAL GATE',th:'สถานีอวกาศวงโคจร',icon:'🛰',space:true,gen:genStation,ground:true,gset:['turret','turret','sam'],gx:[W*0.5-52,W*0.5+52],boss:'STAR FORTRESS',hue:190,gcol:'#5d6884',gdk:'#2c3242',enemies:'ป้อมปืนบนสถานี · ฐานมิสไซล์'},
 {id:'desert',name:'RED DUNE',th:'ดาวทะเลทรายแดง',icon:'🏜',base:'#9a4026',gen:genDesert,ground:true,gset:['turret','tank','tank','bunker'],boss:'SAND LEVIATHAN',hue:25,fx:'dust',gcol:'#9a7650',gdk:'#4a3524',enemies:'รถถังทะเลทราย · ป้อมปืน · บังเกอร์'},
 {id:'ice',name:'CRYO-7',th:'ดาวน้ำแข็ง',icon:'❄',base:'#a7d2ea',gen:genIce,ground:true,gset:['turret','sam','tank'],boss:'CRYO KRAKEN',hue:195,fx:'snow',gcol:'#5f7f98',gdk:'#2e4256',enemies:'ป้อมปืน · ฐานมิสไซล์ · รถถังหิมะ'},
 {id:'lava',name:'INFERNO',th:'ดาวลาวาเดือด',icon:'🌋',base:'#1a100d',gen:genLava,ground:true,gset:['turret','bunker','sam','tank'],boss:'MAGMA DRAGOON',hue:5,fx:'ember',gcol:'#6a4a40',gdk:'#2a1c18',enemies:'บังเกอร์ · ป้อมปืน · ฐานมิสไซล์'},
 {id:'nebula',name:'NEBULA ABYSS',th:'ห้วงอวกาศลึก',icon:'🌌',space:true,rocks:true,boss:'VOID EMPRESS',hue:285,enemies:'ฝนอุกกาบาต · ฝูงหุ่นศัตรู'},
];
/* ================== SIX NEW SECTORS: terrain painters ================== */
function ptree(g,x,y,rad,r){
 g.fillStyle='rgba(0,20,0,.4)';g.beginPath();g.ellipse(x+rad*0.45,y+rad*0.6,rad,rad*0.8,0,0,TAU);g.fill();
 const cols=['#1c5226','#27733a','#349045','#4cb057'];
 for(let i=0;i<4;i++){g.fillStyle=cols[i];g.beginPath();g.arc(x-i*rad*0.07,y-i*rad*0.09,rad*(1-i*0.17),0,TAU);g.fill();}
 for(let i=0;i<5;i++){const a=r()*TAU,d=r()*rad*0.5;g.fillStyle='rgba(190,255,160,.2)';g.beginPath();g.arc(x-rad*0.15+Math.cos(a)*d,y-rad*0.2+Math.sin(a)*d,rad*0.16,0,TAU);g.fill();}
}
function genJungle(g,w,h,r){
 const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#17431f');gr.addColorStop(1,'#0e2f19');g.fillStyle=gr;g.fillRect(0,0,w,h);
 speckle(g,w,h,r,700,['rgba(120,200,90,.16)','rgba(0,20,0,.3)']);
 for(let i=0;i<10;i++)blob(g,r()*w,r()*h,26+r()*40,'rgba(22,76,30,.55)');
 const rp=wavePath(w*(0.28+r()*0.44),h,18+r()*28,1+Math.floor(r()*2));
 g.strokeStyle='#082428';g.lineWidth=60;pline(g,rp);g.strokeStyle='#1b6468';g.lineWidth=48;pline(g,rp);g.strokeStyle='#2f9c9c';g.lineWidth=32;pline(g,rp);
 g.strokeStyle='rgba(210,255,255,.35)';g.lineWidth=2;for(const dx of[-9,10]){g.save();g.translate(dx,0);pline(g,rp);g.restore();}
 // temple ruin
 const rx=w*(r()<.5?0.22:0.76),ry=100+r()*(h-300);
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(rx-52,ry-44,112,112);
 for(let i=0;i<5;i++){const s=104-i*19,x=rx-s/2,y=ry-s/2;g.fillStyle=['#6d7468','#7e8578','#8f9686','#a1a897','#b4baa7'][i];g.fillRect(x,y,s,s);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x,y,s,2);g.fillRect(x,y,2,s);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x,y+s-2,s,2);g.fillRect(x+s-2,y,2,s);}
 g.save();g.globalCompositeOperation='lighter';glowDot(g,rx,ry,16,'#3affc8');g.restore();
 g.fillStyle='rgba(30,90,40,.55)';for(let i=0;i<6;i++){g.beginPath();g.arc(rx-48+r()*96,ry-48+r()*96,4+r()*7,0,TAU);g.fill();}
 for(let i=0;i<5;i++){const bx=r()*w,by=r()*h,bs=8+r()*12;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(bx+3,by+4,bs,bs);g.fillStyle='#808775';g.fillRect(bx,by,bs,bs);g.fillStyle='rgba(60,130,60,.6)';g.fillRect(bx,by,bs,3);}
 for(let i=0;i<26;i++){const side=r()<0.5;ptree(g,side?r()*w*0.3:w*0.7+r()*w*0.3,r()*h,16+r()*26,r);}
 for(let i=0;i<8;i++)ptree(g,r()*w,r()*h,12+r()*16,r);
}
function island(g,x,y,rad,r){
 const sh=g.createRadialGradient(x,y,rad*0.5,x,y,rad*1.9);sh.addColorStop(0,'rgba(90,240,225,.65)');sh.addColorStop(.55,'rgba(40,170,200,.35)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.beginPath();g.arc(x,y,rad*1.9,0,TAU);g.fill();
 blob(g,x+4,y+6,rad*1.02,'rgba(0,40,60,.4)');blob(g,x,y,rad,'#e8d6a0');blob(g,x-2,y-2,rad*0.8,'#4f9a4c');blob(g,x-3,y-4,rad*0.55,'#2f7a38');
 for(let i=0;i<Math.floor(rad/9);i++){const a=r()*TAU,d=r()*rad*0.5,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;g.strokeStyle='#1d5a26';g.lineWidth=2;for(let k=0;k<6;k++){g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(k*1.05)*8,py+Math.sin(k*1.05)*8);g.stroke();}g.fillStyle='#6b4a22';g.beginPath();g.arc(px,py,1.5,0,TAU);g.fill();}
}
function genOcean(g,w,h,r){
 const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#0a3b6b');gr.addColorStop(.5,'#0e5a8e');gr.addColorStop(1,'#0a3f72');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<46;i++){const y=r()*h,x=r()*w,len=60+r()*140;g.strokeStyle=r()<0.5?'rgba(170,230,255,.13)':'rgba(255,255,255,.07)';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+len*0.3,y-5,x+len*0.6,y+5,x+len,y);g.stroke();}
 for(let i=0;i<3;i++)island(g,r()*w,60+r()*(h-120),24+r()*34,r);
 // oil rig
 if(r()<0.8){const px=w*(0.2+r()*0.6),py=90+r()*(h-220);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(px-34,py-30,84,76);g.fillStyle='#59616f';g.fillRect(px-42,py-42,84,84);g.fillStyle='#7a8494';g.fillRect(px-38,py-38,76,76);g.strokeStyle='#e0b020';g.lineWidth=3;g.strokeRect(px-38,py-38,76,76);
  g.fillStyle='#2f3642';g.beginPath();g.arc(px-10,py-8,18,0,TAU);g.fill();g.strokeStyle='#e0e8f0';g.lineWidth=2;g.stroke();g.fillStyle='#e0e8f0';g.font='bold 18px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',px-10,py-7);
  g.fillStyle='#d94a2a';g.fillRect(px+10,py-30,22,16);g.fillStyle='#3a414e';g.fillRect(px+14,py+4,18,26);g.save();g.globalCompositeOperation='lighter';glowDot(g,px+34,py-36,6,'#ff3a3a');g.restore();}
 for(let i=0;i<4;i++){const x=r()*w,y=r()*h;g.strokeStyle='rgba(255,255,255,.32)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-14,y+40,x-30,y+90);g.moveTo(x,y);g.quadraticCurveTo(x+14,y+40,x+30,y+90);g.stroke();}
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<60;i++){g.fillStyle='rgba(180,240,255,.35)';g.fillRect(r()*w,r()*h,2+r()*3,1);}g.restore();
}
function genCyber(g,w,h,r){
 g.fillStyle='#050816';g.fillRect(0,0,w,h);
 const gr=g.createRadialGradient(w/2,h/2,40,w/2,h/2,w*0.9);gr.addColorStop(0,'rgba(20,40,110,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.lineWidth=1;for(let x=0;x<=w;x+=32){g.strokeStyle=x%128===0?'rgba(255,60,220,.3)':'rgba(40,220,255,.12)';g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
 for(let y=0;y<=h;y+=32){g.strokeStyle=y%128===0?'rgba(255,60,220,.3)':'rgba(40,220,255,.12)';g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<16;i++){let x=Math.floor(r()*14)*32,y=Math.floor(r()*16)*32;const c=r()<0.5?'#2ff6ff':'#ff2fd0';g.strokeStyle=c;g.lineWidth=2;g.globalAlpha=.8;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){if(k%2)y+=(r()<.5?-1:1)*32*(1+Math.floor(r()*3));else x+=(r()<.5?-1:1)*32*(1+Math.floor(r()*3));g.lineTo(x,y);}g.stroke();glowDot(g,x,y,7,c);}
 g.restore();
 for(let i=0;i<7;i++){const x=Math.floor(r()*12)*32+8,y=Math.floor(r()*14)*32+8,bw=48+Math.floor(r()*3)*32,bh=32+Math.floor(r()*3)*32;
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x+6,y+8,bw,bh);g.fillStyle='#0f1636';g.fillRect(x,y,bw,bh);g.strokeStyle='#2ff6ff';g.lineWidth=1.5;g.strokeRect(x+.5,y+.5,bw,bh);
  g.save();g.globalCompositeOperation='lighter';for(let yy=y+6;yy<y+bh-4;yy+=6)for(let xx=x+5;xx<x+bw-3;xx+=8)if(r()<0.5){g.fillStyle=r()<0.7?'#2ff6ff':'#ff2fd0';g.globalAlpha=.5+r()*.5;g.fillRect(xx,yy,4,2);}g.restore();}
 g.save();g.globalCompositeOperation='lighter';for(let i=0;i<2;i++){const x=r()*w,y=r()*h,rr=40+r()*50;g.strokeStyle='rgba(120,200,255,.5)';g.lineWidth=2;g.beginPath();g.arc(x,y,rr,0,TAU);g.stroke();g.setLineDash([6,6]);g.beginPath();g.arc(x,y,rr*0.7,0,TAU);g.stroke();g.setLineDash([]);}g.restore();
}
function genStorm(g,w,h,r){
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1b2142');gr.addColorStop(1,'#2a2f58');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let layer=0;layer<3;layer++)for(let i=0;i<16;i++){const x=r()*w,y=r()*h,rad=34+r()*60;
  for(const[ox,oy] of [[0,0],[0,-h],[0,h]]){const yy=y+oy;if(yy<-rad||yy>h+rad)continue;
   const cg=g.createRadialGradient(x-rad*0.2,yy-rad*0.3,rad*0.1,x,yy,rad);const tones=[['#555b86','#2c3158'],['#69709c','#3a4068'],['#7f86b2','#4a5078']][layer];
   cg.addColorStop(0,tones[0]);cg.addColorStop(1,'rgba(40,46,84,0)');g.globalAlpha=0.55+layer*0.1;g.fillStyle=cg;g.beginPath();g.arc(x,yy,rad,0,TAU);g.fill();g.globalAlpha=1;}}
 g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(160,190,255,.35)';g.lineWidth=2;for(let i=0;i<3;i++){let x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(r()-.5)*50;y+=20+r()*30;g.lineTo(x,y);}g.stroke();}g.restore();
}
function genMoon(g,w,h,r){
 const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#98a1b1');gr.addColorStop(1,'#6b7384');g.fillStyle=gr;g.fillRect(0,0,w,h);
 speckle(g,w,h,r,900,['rgba(255,255,255,.12)','rgba(20,24,34,.22)']);
 for(let i=0;i<4;i++)blob(g,r()*w,r()*h,40+r()*60,'rgba(70,78,94,.35)');
 for(let i=0;i<16;i++){const x=r()*w,y=r()*h,rad=6+r()*28;crater(g,x,y,rad,'rgba(40,46,60,.55)','rgba(255,255,255,.35)');g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(x-rad*0.3,y-rad*0.3,rad*0.35,rad*0.2,0,0,TAU);g.fill();}
 for(let i=0;i<2;i++){const x=r()*w,y=r()*h;g.strokeStyle='rgba(40,46,60,.4)';g.lineWidth=2;for(const o of[-3,3]){g.beginPath();g.moveTo(x+o,y);g.bezierCurveTo(x+o+30,y+60,x+o-30,y+120,x+o+10,y+200);g.stroke();}}
 // base: landing pad, solar field, domes
 const px=w*(r()<.5?0.25:0.72),py=100+r()*(h-260);
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(px+6,py+8,46,0,TAU);g.fill();g.fillStyle='#454d5c';g.beginPath();g.arc(px,py,46,0,TAU);g.fill();g.strokeStyle='#e8d34a';g.lineWidth=3;g.stroke();g.fillStyle='#e8d34a';g.font='bold 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',px,py+2);
 const sx=r()*(w-120),sy=r()*(h-70);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(sx+5,sy+6,120,56);g.fillStyle='#1a2f66';g.fillRect(sx,sy,120,56);g.strokeStyle='#5a86e0';g.lineWidth=1;for(let k=0;k<=120;k+=12){g.beginPath();g.moveTo(sx+k,sy);g.lineTo(sx+k,sy+56);g.stroke();}for(let k=0;k<=56;k+=14){g.beginPath();g.moveTo(sx,sy+k);g.lineTo(sx+120,sy+k);g.stroke();}
 for(let i=0;i<2;i++){const dx=r()*w,dy=r()*h,dr=22+r()*14;g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.arc(dx+6,dy+8,dr,0,TAU);g.fill();const dg=g.createRadialGradient(dx-dr*0.3,dy-dr*0.3,2,dx,dy,dr);dg.addColorStop(0,'#e8f4ff');dg.addColorStop(.5,'#8ab4d8');dg.addColorStop(1,'#2e4a6a');g.fillStyle=dg;g.beginPath();g.arc(dx,dy,dr,0,TAU);g.fill();g.strokeStyle='#cfe0f0';g.lineWidth=2;g.stroke();}
}
function genHive(g,w,h,r){
 const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#27092f');gr.addColorStop(1,'#1b0a26');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<16;i++)blob(g,r()*w,r()*h,24+r()*50,r()<0.5?'rgba(76,20,70,.55)':'rgba(48,18,66,.55)');
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<9;i++){let x=r()*w,y=r()*h;g.strokeStyle='rgba(255,60,130,.5)';g.lineWidth=3+r()*3;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){const nx=x+(r()-.5)*120,ny=y+(r()-.5)*120;g.quadraticCurveTo(x+(r()-.5)*70,y+(r()-.5)*70,nx,ny);x=nx;y=ny;}g.stroke();g.strokeStyle='rgba(255,170,200,.3)';g.lineWidth=1;g.stroke();}
 g.restore();
 for(let i=0;i<5;i++){const x=r()*w,y=r()*h,rr=18+r()*30;blob(g,x,y,rr*1.15,'rgba(30,230,110,.18)');blob(g,x,y,rr,'#1a8a46');g.save();g.globalCompositeOperation='lighter';glowDot(g,x,y,rr*0.9,'#4aff8a');g.restore();}
 for(let i=0;i<9;i++){const x=r()*w,y=r()*h,rr=7+r()*14;g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.arc(x+4,y+5,rr,0,TAU);g.fill();const eg=g.createRadialGradient(x-rr*0.3,y-rr*0.3,1,x,y,rr);eg.addColorStop(0,'#fff6c0');eg.addColorStop(.5,'#d8c25a');eg.addColorStop(1,'#6a4a2a');g.fillStyle=eg;g.beginPath();g.arc(x,y,rr,0,TAU);g.fill();}
 for(let i=0;i<10;i++){const x=r()*w,y=r()*h;g.fillStyle='#3a1a46';g.beginPath();g.moveTo(x,y);g.lineTo(x+5,y-22-r()*18);g.lineTo(x+10,y);g.fill();}
}
const NEWTH=[
 {id:'jungle',name:'AMAZON-9',th:'ดาวป่าดงดิบโบราณ',icon:'🌴',base:'#0f2a14',gen:genJungle,ground:true,gset:['turret','aa','tank','tank','sniper'],boss:'GAIA COLOSSUS',hue:130,fx:'leaf',gcol:'#58704a',gdk:'#1c2e1c',haze:'rgba(120,200,130,',pil:'tree',mini:'walker',miniName:'MOSS BEHEMOTH',air:['bomber','kamikaze'],enemies:'ป้อมปืนต่อต้านอากาศ · รถถัง · สไนเปอร์ · ฝูงแมลงยักษ์'},
 {id:'ocean',name:'AZURE SEA',th:'ดาวมหาสมุทรสีคราม',icon:'🌊',base:'#0a3b6b',gen:genOcean,ground:true,gset:['boat','boat','turret','sam','aa'],boss:'LEVIATHAN CARRIER',hue:205,fx:'foam',gcol:'#7b8798',gdk:'#2f3946',haze:'rgba(120,200,255,',pil:'rig',mini:'siege',miniName:'IRONCLAD',air:['bomber','lancer'],enemies:'เรือรบ · ป้อมลอยน้ำ · ฐานมิสไซล์ · ป้อมต่อต้านอากาศ'},
 {id:'cyber',name:'NEON GRID',th:'ไซเบอร์สเปซ',icon:'💠',base:'#050816',gen:genCyber,ground:true,gset:['htank','turret','sniper','aa'],boss:'OVERMIND CORE',hue:290,fx:'glitch',gcol:'#2b3f7a',gdk:'#0f1636',haze:'rgba(60,200,255,',pil:'box',mini:'core',miniName:'FIREWALL NODE',air:['kamikaze','lancer'],enemies:'รถถังโฮเวอร์ · ป้อมไซเบอร์ · สไนเปอร์เลเซอร์ · ฝูงโดรนฆ่าตัวตาย'},
 {id:'storm',name:'THUNDER SKY',th:'ท้องฟ้าพายุฟ้าคะนอง',icon:'⛈',base:'#1b2142',gen:genStorm,ground:false,boss:'STORM TYRANT',hue:230,fx:'storm',haze:'rgba(150,170,255,',mini:'gunship',miniName:'THUNDER WYVERN',air:['bomber','kamikaze','lancer'],enemies:'ฝูงบินพายุ · เครื่องบินทิ้งระเบิด · สไนเปอร์ลอยฟ้า'},
 {id:'moon',name:'LUNA BASE',th:'ฐานทัพบนดวงจันทร์',icon:'🌕',base:'#7a8294',gen:genMoon,ground:true,gset:['artillery','htank','turret','sam','sniper'],boss:'LUNAR WARDEN',hue:215,fx:'moondust',gcol:'#7c8698',gdk:'#323a4c',haze:'rgba(190,210,255,',pil:'dome',mini:'siege',miniName:'LUNAR CRAWLER',air:['lancer','bomber'],enemies:'รถปืนใหญ่ · รถถังโฮเวอร์ · สไนเปอร์ · ป้อมปืน'},
 {id:'hive',name:'HIVE NEST',th:'รังเอเลี่ยนมีชีวิต',icon:'🪱',base:'#1b0a26',gen:genHive,ground:true,gset:['spore','spore','turret','bunker'],boss:'HIVE MATRIARCH',hue:320,fx:'spore',gcol:'#6a2f66',gdk:'#2a1230',haze:'rgba(180,60,200,',pil:'stalk',mini:'walker',miniName:'HIVE STALKER',air:['kamikaze','bomber'],enemies:'ฝักสปอร์ · ป้อมไบโอ · บังเกอร์ · ฝูงแมลงพิฆาต'}
];
THEMES.push(...NEWTH);
Object.assign(THEMES.find(t=>t.id==='city'),{haze:'rgba(255,170,120,',mini:'gunship',miniName:'POLICE GUNSHIP',air:['bomber','kamikaze'],gset:['turret','turret','tank','sam','aa','artillery']});
Object.assign(THEMES.find(t=>t.id==='orbit'),{haze:'rgba(120,180,255,',mini:'core',miniName:'SENTRY CORE',air:['lancer','kamikaze'],gset:['turret','turret','sam','aa','sniper']});
Object.assign(THEMES.find(t=>t.id==='desert'),{haze:'rgba(255,180,110,',mini:'siege',miniName:'DUNE CRUSHER',air:['bomber','kamikaze'],gset:['turret','tank','tank','bunker','artillery','sniper']});
Object.assign(THEMES.find(t=>t.id==='ice'),{haze:'rgba(200,235,255,',mini:'walker',miniName:'FROST STRIDER',air:['lancer','bomber'],gset:['turret','sam','tank','aa','htank']});
Object.assign(THEMES.find(t=>t.id==='lava'),{haze:'rgba(255,100,40,',mini:'core',miniName:'EMBER CORE',air:['kamikaze','bomber'],gset:['turret','bunker','sam','tank','artillery']});
Object.assign(THEMES.find(t=>t.id==='nebula'),{haze:'rgba(170,90,255,',mini:'gunship',miniName:'VOID RAIDER',air:['lancer','kamikaze','bomber']});
function curTheme(){
 if(wbMode)return THEMES[wbIdx()];
 if(state==='play'||state==='pause'||state==='over')return THEMES[(stage-1)%THEMES.length];
 return THEMES[Math.floor(performance.now()/9000)%THEMES.length];
}
/* --- procedural ground painters (top-down, chunk 512px tall, seamless top/bottom) --- */
function shade(g,x,y,w,h,col,sh=6){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x+sh*0.6,y+sh,w,h);g.fillStyle=col;g.fillRect(x,y,w,h);}
function speckle(g,w,h,r,n,cols){for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}}
function blob(g,x,y,rad,col){g.fillStyle=col;g.beginPath();const n=10;for(let i=0;i<=n;i++){const a=i/n*TAU,rr=rad*(0.8+0.2*Math.sin(i*2.7+rad));const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;i?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();g.fill();}
function crater(g,x,y,rad,dk,lt){g.fillStyle=dk;g.beginPath();g.ellipse(x,y,rad,rad*0.8,0,0,TAU);g.fill();g.strokeStyle=lt;g.lineWidth=2;g.beginPath();g.ellipse(x,y,rad,rad*0.8,0,Math.PI*0.1,Math.PI*0.9);g.stroke();}
function pline(g,p){g.beginPath();g.moveTo(p[0][0],p[0][1]);for(const q of p)g.lineTo(q[0],q[1]);g.stroke();}
function wavePath(x0,h,A,k){const p=[];for(let y=0;y<=h;y+=8)p.push([x0+Math.sin(y/h*TAU*k)*A,y]);return p;}
function hazard(g,x,y,w,h){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#e0b020';g.fillRect(x,y,w,h);g.fillStyle='#1a1a1a';for(let i=-h;i<w;i+=10){g.beginPath();g.moveTo(x+i,y+h);g.lineTo(x+i+5,y+h);g.lineTo(x+i+5+h,y);g.lineTo(x+i+h,y);g.fill();}g.restore();}
function building(g,x,y,w,h,r){
 const pal=['#2b3452','#333b58','#3b3656','#25324c','#41395c','#2e4058'];const c=pal[Math.floor(r()*pal.length)],tall=r();
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x+3+tall*6,y+4+tall*9,w,h);
 g.fillStyle=c;g.fillRect(x,y,w,h);
 g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x,y,w,2);g.fillRect(x,y,2,h);
 g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.strokeRect(x+3.5,y+3.5,w-7,h-7);
 if(r()<0.07&&w>28&&h>28){const cx=x+w/2,cy=y+h/2,rr=Math.min(w,h)/2-5;g.strokeStyle='#e0b840';g.lineWidth=1.5;g.beginPath();g.arc(cx,cy,rr,0,TAU);g.stroke();g.fillStyle='#e0b840';g.font='bold '+Math.floor(rr)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',cx,cy+1);}
 else{const n=Math.floor(r()*4);for(let i=0;i<n;i++){const bw=4+r()*8,bh=4+r()*8;g.fillStyle='#5a6380';g.fillRect(x+4+r()*Math.max(1,w-bw-8),y+4+r()*Math.max(1,h-bh-8),bw,bh);}}
 g.save();g.globalCompositeOperation='lighter';const wc=r()<0.5?'#ffd77a':'#7ad7ff';
 for(let i=x+4;i<x+w-3;i+=5)if(r()<0.45){g.fillStyle=wc;g.globalAlpha=0.5+r()*0.5;g.fillRect(i,y+h-3,2,2);}
 for(let j=y+4;j<y+h-3;j+=5)if(r()<0.45){g.fillStyle=wc;g.globalAlpha=0.5+r()*0.5;g.fillRect(x+w-3,j,2,2);}
 if(r()<0.3){const nc=r()<0.5?'#ff3df0':'#3df0ff';g.globalAlpha=0.9;g.fillStyle=nc;g.fillRect(x+2,y+2,w-4,1.5);glowDot(g,x+w/2,y+2,Math.min(18,w/2),nc);}
 g.restore();
}
function park(g,x,y,w,h,r){g.fillStyle='#13331f';g.fillRect(x,y,w,h);for(let i=0;i<w*h/200;i++){const tx=x+6+r()*(w-12),ty=y+6+r()*(h-12),tr=3+r()*4;g.fillStyle='#1d4a2c';g.beginPath();g.arc(tx,ty,tr,0,TAU);g.fill();g.fillStyle='#2b6a3c';g.beginPath();g.arc(tx-1,ty-1,tr*0.5,0,TAU);g.fill();}}
function genCity(g,w,h,r){
 g.fillStyle='#0e1322';g.fillRect(0,0,w,h);
 const roads=[[70,26],[w/2,58],[w-70,26]],cy=Math.round(h*(0.3+r()*0.4));
 const xs=[[6,57],[83,w/2-29],[w/2+29,w-83],[w-57,w-6]],ys=[[6,cy-17],[cy+17,h-6]];
 for(const[x0,x1]of xs)for(const[y0,y1]of ys){
  g.fillStyle='#171c2b';g.fillRect(x0,y0,x1-x0,y1-y0);
  if(r()<0.12){park(g,x0+3,y0+3,x1-x0-6,y1-y0-6,r);continue;}
  let y=y0+4;while(y<y1-22){const bh=Math.min(y1-4-y,24+r()*70);if(bh<18)break;
   let x=x0+4;while(x<x1-14){const bw=Math.min(x1-4-x,18+r()*60);if(bw<12)break;building(g,x,y,bw-4,bh-4,r);x+=bw;}
   y+=bh;}
 }
 g.fillStyle='#1c2233';g.fillRect(0,cy-15,w,30);
 for(const[x,wd]of roads){g.fillStyle='#1c2233';g.fillRect(x-wd/2,0,wd,h);g.fillStyle='#2c344a';g.fillRect(x-wd/2,0,1.5,h);g.fillRect(x+wd/2-1.5,0,1.5,h);}
 g.fillStyle='#e0b840';for(let y=0;y<h;y+=32)if(Math.abs(y+12-cy)>26)g.fillRect(w/2-1.5,y+4,3,16);
 g.fillStyle='rgba(220,225,235,.5)';for(const[x,wd]of roads)for(let i=0;i<wd-3;i+=7){g.fillRect(x-wd/2+i+2,cy-25,4,8);g.fillRect(x-wd/2+i+2,cy+17,4,8);}
 g.save();g.globalCompositeOperation='lighter';for(const[x,wd]of roads)for(let y=16;y<h;y+=64){glowDot(g,x-wd/2-3,y,7,'#ffcf7a');glowDot(g,x+wd/2+3,y+32,7,'#ffcf7a');}g.restore();
}
function genStation(g,w,h,r){
 const sx=w/2;
 for(let i=0;i<4;i++){const side=r()<0.5?-1:1,mh=50+r()*90,my=20+r()*(h-mh-40),mw=50+r()*70,mx=side<0?sx-70-mw-14:sx+84;
  g.fillStyle='#3a4256';g.fillRect(side<0?sx-84:sx+70,my+mh/2-6,14,12);
  shade(g,mx,my,mw,mh,'#333b4e',8);g.strokeStyle='#4d576e';g.lineWidth=1;g.strokeRect(mx+3,my+3,mw-6,mh-6);
  if(r()<0.5)hazard(g,mx,my,mw,7);
  if(r()<0.65){const aw=58,ax=side<0?mx-aw-8:mx+mw+8;if(ax>2&&ax+aw<w-2){g.fillStyle='#666';g.fillRect(side<0?ax+aw:ax-8,my+mh/2-2,8,4);g.fillStyle='#16306a';g.fillRect(ax,my+6,aw,mh-12);g.strokeStyle='#4a78d0';g.lineWidth=.6;
   for(let k=ax;k<=ax+aw;k+=8){g.beginPath();g.moveTo(k,my+6);g.lineTo(k,my+mh-6);g.stroke();}for(let k=my+6;k<=my+mh-6;k+=8){g.beginPath();g.moveTo(ax,k);g.lineTo(ax+aw,k);g.stroke();}}}
  g.save();g.globalCompositeOperation='lighter';glowDot(g,mx+6,my+6,6,r()<.5?'#ff3a3a':'#3aff8a');g.restore();
 }
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(sx-62,0,140,h);
 g.fillStyle='#2b3245';g.fillRect(sx-70,0,140,h);g.fillStyle='#394259';g.fillRect(sx-66,0,132,h);g.fillStyle='#232a3a';g.fillRect(sx-16,0,32,h);
 g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(80,200,255,.6)';g.fillRect(sx-1.5,0,3,h);g.restore();
 g.strokeStyle='#22283a';g.lineWidth=1.5;for(let y=0;y<h;y+=64){g.beginPath();g.moveTo(sx-66,y);g.lineTo(sx+66,y);g.stroke();}
 g.fillStyle='#55607a';for(let y=8;y<h;y+=16){g.fillRect(sx-62,y,2,2);g.fillRect(sx+60,y,2,2);}
 for(let y=32;y<h;y+=128){hazard(g,sx-66,y,48,6);hazard(g,sx+18,y+64,48,6);}
 g.save();g.globalCompositeOperation='lighter';for(let y=32;y<h;y+=64){glowDot(g,sx-40,y,5,'#ffb040');glowDot(g,sx+40,y,5,'#ffb040');}g.restore();
}
function genDesert(g,w,h,r){
 const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#b0502c');gr.addColorStop(1,'#93391f');g.fillStyle=gr;g.fillRect(0,0,w,h);
 speckle(g,w,h,r,900,['rgba(255,200,150,.12)','rgba(60,15,5,.15)']);
 for(let i=0;i<7;i++){const y=30+r()*(h-60),x=r()*w,len=120+r()*200,amp=10+r()*16;g.strokeStyle='rgba(70,20,8,.28)';g.lineWidth=6;g.beginPath();g.moveTo(x-len/2,y);g.quadraticCurveTo(x,y-amp*2,x+len/2,y);g.stroke();g.strokeStyle='rgba(255,190,140,.18)';g.lineWidth=3;g.beginPath();g.moveTo(x-len/2,y-5);g.quadraticCurveTo(x,y-amp*2-5,x+len/2,y-5);g.stroke();}
 const cp=wavePath(w*0.22,h,10+r()*22,1+Math.floor(r()*2));g.strokeStyle='#5a1e0e';g.lineWidth=44;pline(g,cp);g.strokeStyle='#3a0f05';g.lineWidth=26;pline(g,cp);g.strokeStyle='rgba(255,170,120,.2)';g.lineWidth=2;g.save();g.translate(-22,0);pline(g,cp);g.restore();
 for(let i=0;i<2;i++){const mx=w*0.45+r()*w*0.45,my=70+r()*(h-180),mr=30+r()*30;blob(g,mx+10,my+14,mr,'rgba(40,10,4,.5)');blob(g,mx,my,mr,'#c0663a');blob(g,mx-3,my-3,mr*0.75,'#cf7848');}
 for(let i=0;i<5;i++)crater(g,r()*w,30+r()*(h-60),6+r()*16,'rgba(60,15,5,.5)','rgba(255,190,140,.25)');
 for(let i=0;i<14;i++){const x=r()*w,y=10+r()*(h-20),q=3+r()*6;g.fillStyle='rgba(40,10,4,.45)';g.beginPath();g.ellipse(x+q*0.6,y+q*0.6,q,q*0.7,0,0,TAU);g.fill();g.fillStyle='#7a3a22';g.beginPath();g.ellipse(x,y,q,q*0.7,0,0,TAU);g.fill();}
}
function crystal(g,x,y,q,a){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(20,60,100,.25)';g.beginPath();g.moveTo(4,-q+5);g.lineTo(q*0.5+4,-q*0.2+5);g.lineTo(4,q*0.6+5);g.lineTo(-q*0.5+4,-q*0.2+5);g.fill();
 g.fillStyle='#effaff';g.beginPath();g.moveTo(0,-q);g.lineTo(q*0.5,-q*0.2);g.lineTo(0,q*0.6);g.closePath();g.fill();g.fillStyle='#8fd0f0';g.beginPath();g.moveTo(0,-q);g.lineTo(-q*0.5,-q*0.2);g.lineTo(0,q*0.6);g.closePath();g.fill();g.restore();}
function genIce(g,w,h,r){
 const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#c9e7f7');gr.addColorStop(1,'#93c4e2');g.fillStyle=gr;g.fillRect(0,0,w,h);
 speckle(g,w,h,r,600,['rgba(255,255,255,.5)','rgba(60,110,160,.12)']);
 for(let i=0;i<3;i++){const x=r()*w,y=70+r()*(h-140),rx=40+r()*50,ry=25+r()*35;g.fillStyle='rgba(40,110,170,.35)';g.beginPath();g.ellipse(x,y,rx,ry,r()*3,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.stroke();}
 const cp=wavePath(w*0.72,h,10+r()*20,1+Math.floor(r()*2));g.strokeStyle='#5a9cc8';g.lineWidth=34;pline(g,cp);g.strokeStyle='#1b4a72';g.lineWidth=18;pline(g,cp);
 g.strokeStyle='rgba(40,90,140,.45)';g.lineWidth=1;for(let i=0;i<10;i++){let x=r()*w,y=20+r()*(h-40);g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(r()-0.5)*40;y=clamp(y+(r()-0.5)*40,4,h-4);g.lineTo(x,y);}g.stroke();}
 for(let i=0;i<6;i++){const cx=r()*w,cy=40+r()*(h-80);for(let k=0;k<4;k++)crystal(g,cx+(r()-0.5)*26,cy+(r()-0.5)*26,6+r()*10,(r()-0.5)*1.2);}
}
function genLava(g,w,h,r){
 g.fillStyle='#1d1310';g.fillRect(0,0,w,h);speckle(g,w,h,r,800,['rgba(255,120,60,.06)','rgba(0,0,0,.35)']);
 for(let i=0;i<10;i++)blob(g,r()*w,40+r()*(h-80),20+r()*36,'rgba(62,42,36,.65)');
 g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,90,20,.55)';g.lineWidth=1.5;
 for(let i=0;i<12;i++){let x=r()*w,y=20+r()*(h-40);g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=(r()-0.5)*50;y=clamp(y+(r()-0.5)*50,4,h-4);g.lineTo(x,y);}g.stroke();}
 const lp=wavePath(w*0.62,h,14+r()*20,1+Math.floor(r()*2));
 g.strokeStyle='rgba(255,60,0,.35)';g.lineWidth=64;pline(g,lp);g.strokeStyle='#ff4a0a';g.lineWidth=30;pline(g,lp);g.strokeStyle='#ffb21a';g.lineWidth=12;pline(g,lp);g.strokeStyle='#fff0a0';g.lineWidth=3;pline(g,lp);
 for(let i=0;i<3;i++)glowDot(g,r()*w,50+r()*(h-100),20+r()*16,'#ff5a10');
 g.restore();
 for(let i=0;i<4;i++){const x=r()*w,y=60+r()*(h-120),cr=14+r()*14;blob(g,x+5,y+6,cr,'rgba(0,0,0,.5)');blob(g,x,y,cr,'#3a2620');g.save();g.globalCompositeOperation='lighter';glowDot(g,x,y,cr*0.55,'#ff6a1a');g.restore();}
}
/* --- chunk cache (only the current sector is kept, to save memory) --- */
const CHK=512;
let chunkCache={},chunks=[],bgTheme=null,RF=1,decals=[],cars=[],fxP=[],clouds=[],cloudImg=null;
function makeChunk(th,rf){
 const c=document.createElement('canvas');c.width=Math.ceil(W*rf);c.height=Math.ceil(CHK*rf);const g=c.getContext('2d');g.scale(rf,rf);
 let sd=Math.floor(Math.random()*2e9)+1;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
 th.gen(g,W,CHK,r);return c;
}
function themeChunk(th){
 const list=chunkCache[th.id]||(chunkCache={},chunkCache[th.id]=[]);
 if(list.length<3){const c=makeChunk(th,RF);list.push(c);return c;}
 return list[Math.floor(Math.random()*list.length)];
}
function resetChunks(){
 chunks=[];decals=[];cars=[];fxP=[];clouds=[];
 if(!bgTheme||!bgTheme.gen)return;
 for(let y=H-CHK;y>-CHK;y-=CHK)chunks.push({c:themeChunk(bgTheme),y});
 chunks.sort((a,b)=>a.y-b.y);
}
function makeCloud(){const c=document.createElement('canvas');c.width=260;c.height=160;const g=c.getContext('2d');
 for(let i=0;i<14;i++){const x=40+Math.random()*180,y=40+Math.random()*80,r=26+Math.random()*34;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
 return c;}
function spaceLayer(dt,speed){
 ctx.fillStyle='#02030a';ctx.fillRect(0,0,W,H);
 bgY=(bgY+dt*speed*0.15)%H;
 ctx.drawImage(nebula,0,bgY-H,W,H*2);
 if(!planet)newPlanet();
 planet.y+=dt*speed*0.08;
 {const p=planet,g=ctx.createRadialGradient(p.x-p.r*.4,p.y-p.r*.4,p.r*.1,p.x,p.y,p.r);
  g.addColorStop(0,`hsl(${p.hue},50%,55%)`);g.addColorStop(1,`hsl(${p.hue},60%,8%)`);
  ctx.globalAlpha=.75;ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill();
  if(p.ring){ctx.strokeStyle=`hsla(${p.hue+40},60%,70%,.5)`;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*1.7,p.r*.35,-.3,0,TAU);ctx.stroke();}
  ctx.globalAlpha=1;if(p.y-p.r*2>H)planet=null;}
 for(const s of stars){
  s.y+=dt*speed*(0.25+s.l*0.45);if(s.y>H){s.y-=H;s.x=Math.random()*W;}
  ctx.fillStyle=s.l===2?'#fff':s.l===1?'#bcd':'#68a';
  if(s.l===2&&speed>200){ctx.fillRect(s.x,s.y,s.s*0.7,s.s*4);}else ctx.fillRect(s.x,s.y,s.s,s.s);
 }
}
let pillars=[];
/* ================== 2.5D: perspective ground, tall structures, haze, weather ================== */
const PK=0.15;
const projK=y=>1+PK*clamp(y/H,0,1);
const projX=(wx,y)=>W/2+(wx-W/2)*projK(y);
function hx(c){return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];}
function mixC(a,b,t){const A=hx(a),B=hx(b);return`rgb(${Math.round(A[0]+(B[0]-A[0])*t)},${Math.round(A[1]+(B[1]-A[1])*t)},${Math.round(A[2]+(B[2]-A[2])*t)})`;}
function drawChunkP(img,y){
 const rf=img.height/CHK,SL=4;
 const a=Math.max(0,Math.floor(-y/SL)),b=Math.min(CHK/SL,Math.ceil((H-y)/SL));
 for(let i=a;i<b;i++){const dy=y+i*SL,dw=W*projK(dy+SL/2);ctx.drawImage(img,0,i*SL*rf,img.width,SL*rf,W/2-dw/2,dy,dw,SL+1);}
}
const PIL={
 city:{k:'box',c:['#5a6690','#2f3858','#151a2c'],glow:'#ffd77a'},cyber:{k:'box',c:['#3a56a8','#18235a','#080c24'],glow:'#2ff6ff'},orbit:{k:'box',c:['#9aa4bc','#566078','#2a3044'],glow:'#7ad7ff'},
 jungle:{k:'tree'},desert:{k:'spire',c:['#d07a46','#a05a30','#60301a']},ice:{k:'spire',c:['#f4fcff','#a8d6ee','#5f90b0']},lava:{k:'spire',c:['#6a463a','#3a2620','#1a0e0a'],glow:'#ff6a1a'},
 ocean:{k:'box',c:['#8a95a8','#4f596b','#262d3a'],glow:'#ff4a3a'},moon:{k:'dome'},hive:{k:'stalk'}
};
function pillarUpdate(th,gs,dt){
 const def=PIL[th.id];if(!def||!th.gen){pillars.length=0;return;}
 if(state!=='play'&&state!=='pause'&&state!=='over'&&pillars.length>5)return;
 if(pillars.length<9&&Math.random()<dt*1.5){const side=Math.random()<.5?-1:1;pillars.push({x:side<0?rand(-4,44):rand(W-44,W+4),y:-100,w:rand(24,44),h:rand(0.6,1.5),sd:Math.random()});}
 for(const p of pillars)p.y+=gs*1.18;
 pillars=pillars.filter(p=>p.y<H+120);
}
function drawPillars(th){
 const def=PIL[th.id];if(!def||!th.gen)return;
 for(const p of pillars){const y=p.y,k=projK(y),x=projX(p.x,y),dw=p.w*k,hh=p.h*34,ox=(x-W/2)*0.14*p.h,oy=-hh*0.4;
  if(def.k==='box'){
   ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.moveTo(x-dw/2,y-dw*0.6);ctx.lineTo(x+dw/2,y-dw*0.6);ctx.lineTo(x+dw/2+hh*0.55,y+dw*0.6+hh*0.7);ctx.lineTo(x-dw/2+hh*0.55,y+dw*0.6+hh*0.7);ctx.fill();
   const n=12;for(let i=0;i<=n;i++){const t=i/n;ctx.fillStyle=mixC(def.c[2],def.c[1],t);ctx.fillRect(x-dw/2+ox*t,y-dw*0.6+oy*t,dw,dw*1.2);
    if(def.glow&&i%3===1){ctx.fillStyle=def.glow;ctx.globalAlpha=.55;ctx.fillRect(x-dw/2+ox*t+2,y-dw*0.6+oy*t+dw*1.2-2,dw-4,1.6);ctx.globalAlpha=1;}}
   ctx.fillStyle=def.c[0];ctx.fillRect(x-dw/2+ox,y-dw*0.6+oy,dw,dw*1.2);ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(x-dw/2+ox,y-dw*0.6+oy,dw,2);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(x-dw*0.25+ox,y-dw*0.2+oy,dw*0.5,dw*0.4);
   if(def.glow){ctx.save();ctx.globalCompositeOperation='lighter';glowDot(ctx,x+ox+dw*0.3,y-dw*0.4+oy,5,def.glow);ctx.restore();}
  }else if(def.k==='tree'){
   ctx.fillStyle='rgba(0,20,0,.4)';ctx.beginPath();ctx.ellipse(x+dw*0.5,y+dw*0.7,dw*0.95,dw*0.75,0,0,TAU);ctx.fill();
   ctx.fillStyle='#4a331c';ctx.beginPath();ctx.arc(x+ox*0.2,y+oy*0.2,dw*0.14,0,TAU);ctx.fill();
   const cs=['#1c5226','#27733a','#349045','#4cb057','#66cc6a'];for(let i=0;i<5;i++){const t=(i+1)/5;ctx.fillStyle=cs[i];ctx.beginPath();ctx.arc(x+ox*t,y+oy*t,dw*0.95*(1-i*0.14),0,TAU);ctx.fill();}
  }else if(def.k==='spire'){
   const ax=x+ox*1.2,ay=y-hh*1.15;ctx.fillStyle='rgba(0,0,0,.33)';ctx.beginPath();ctx.moveTo(x-dw*0.7,y);ctx.lineTo(x+dw*0.7,y);ctx.lineTo(x+hh*0.9+dw*0.2,y+hh*0.8);ctx.fill();
   ctx.fillStyle=def.c[1];ctx.beginPath();ctx.moveTo(x-dw*0.7,y);ctx.lineTo(ax,ay);ctx.lineTo(x+dw*0.1,y+dw*0.5);ctx.closePath();ctx.fill();
   ctx.fillStyle=def.c[2];ctx.beginPath();ctx.moveTo(x+dw*0.7,y);ctx.lineTo(ax,ay);ctx.lineTo(x+dw*0.1,y+dw*0.5);ctx.closePath();ctx.fill();
   ctx.fillStyle=def.c[0];ctx.beginPath();ctx.moveTo(x-dw*0.35,y-hh*0.55);ctx.lineTo(ax,ay);ctx.lineTo(x+dw*0.05,y-hh*0.3);ctx.closePath();ctx.fill();
   if(def.glow){ctx.save();ctx.globalCompositeOperation='lighter';glowDot(ctx,ax,ay,dw*0.6,def.glow);ctx.restore();}
  }else if(def.k==='dome'){
   ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x+dw*0.5,y+dw*0.6,dw*0.9,dw*0.7,0,0,TAU);ctx.fill();
   ctx.fillStyle='#454d5c';ctx.beginPath();ctx.arc(x,y,dw*0.8,0,TAU);ctx.fill();
   const g=ctx.createRadialGradient(x+ox*0.5-dw*0.2,y+oy*0.5-dw*0.2,2,x+ox*0.5,y+oy*0.5,dw*0.8);g.addColorStop(0,'#f2fbff');g.addColorStop(.55,'#8ab4d8');g.addColorStop(1,'#2e4a6a');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x+ox*0.5,y+oy*0.5,dw*0.72,0,TAU);ctx.fill();
   ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.5;ctx.stroke();
  }else if(def.k==='stalk'){
   ctx.fillStyle='rgba(10,0,16,.4)';ctx.beginPath();ctx.ellipse(x+dw*0.4,y+dw*0.7,dw*0.8,dw*0.6,0,0,TAU);ctx.fill();
   for(let i=0;i<4;i++){const t=(i+1)/4;ctx.fillStyle=['#3a1448','#52205e','#6e2c78','#8a3c92'][i];ctx.beginPath();ctx.arc(x+ox*t,y+oy*t,dw*0.7*(1-i*0.13),0,TAU);ctx.fill();}
   ctx.save();ctx.globalCompositeOperation='lighter';glowDot(ctx,x+ox,y+oy,dw*0.7,'#4aff8a');ctx.restore();}
 }
}
let fxS={lt:3,flash:0,bolt:null,gl:0,scan:null};
function spawnFx(f){
 if(f==='dust')fxP.push({x:rand(-40,W),y:rand(-20,H),vx:rand(60,120),vy:GS*1.6,l:rand(1,2.5),s:rand(1,2.5),c:'rgba(255,210,160,.35)'});
 else if(f==='snow')fxP.push({x:rand(0,W),y:-10,vx:rand(-20,20),vy:GS*1.8+rand(0,60),l:9,s:rand(1,2.6),c:'rgba(255,255,255,.85)'});
 else if(f==='ember')fxP.push({x:rand(0,W),y:rand(0,H),vx:rand(-15,15),vy:rand(-90,-30),l:rand(1,2.2),s:rand(1,2.4),c:'#ff8a3a',glow:1});
 else if(f==='leaf')fxP.push({x:rand(0,W),y:-10,vx:rand(-30,30),vy:GS*1.4+rand(0,50),l:9,s:rand(3,5),c:Math.random()<.7?'#4cb057':'#d9a03a',leaf:1,rot:rand(0,6)});
 else if(f==='firefly')fxP.push({x:rand(0,W),y:rand(0,H),vx:rand(-14,14),vy:rand(-10,10),l:rand(1.5,3),s:rand(2,3.2),c:'#d8ff6a',glow:1});
 else if(f==='rain')fxP.push({x:rand(-60,W+60),y:-20,vx:-150,vy:900,l:1.2,s:1,c:'rgba(180,200,255,.5)',line:1});
 else if(f==='spore')fxP.push({x:rand(0,W),y:H+10,vx:rand(-20,20),vy:rand(-60,-25),l:rand(2,5),s:rand(1.6,3),c:Math.random()<.5?'#4aff8a':'#ff6ad0',glow:1});
 else if(f==='foam')fxP.push({x:rand(0,W),y:-10,vx:rand(-10,10),vy:GS*1.7,l:6,s:rand(1,2.4),c:'rgba(255,255,255,.55)'});
 else if(f==='moondust')fxP.push({x:rand(0,W),y:-10,vx:rand(-10,10),vy:GS*1.5,l:7,s:rand(0.8,1.8),c:'rgba(255,255,255,.4)'});
}
function themeFx(th,dt){
 if(th.fx==='city'){
  if(cars.length<10&&Math.random()<dt*3){const down=Math.random()<.5;cars.push({x:W/2+(down?-14:14)+rand(-3,3),y:down?-20:H+20,v:down?GS+rand(90,160):GS-rand(150,220),down});}
  for(const c of cars)c.y+=c.v*dt;cars=cars.filter(c=>c.y>-40&&c.y<H+40);
  for(const c of cars){ctx.fillStyle='#202638';ctx.fillRect(c.x-4,c.y-7,8,14);ctx.globalCompositeOperation='lighter';
   if(c.down){glowDot(ctx,c.x-2.5,c.y+8,5,'#fff6c0');glowDot(ctx,c.x+2.5,c.y+8,5,'#fff6c0');}else{glowDot(ctx,c.x-2.5,c.y+7,4,'#ff3030');glowDot(ctx,c.x+2.5,c.y+7,4,'#ff3030');}
   ctx.globalCompositeOperation='source-over';}
 }
 const f=th.fx,rate={dust:22,snow:45,ember:20,leaf:11,spore:26,foam:24,moondust:14}[f]||0;
 if(dt>0){let n=rate*dt;while(n>0){if(Math.random()<n)spawnFx(f);n-=1;}
  if(f==='leaf'){n=4*dt;while(n>0){if(Math.random()<n)spawnFx('firefly');n-=1;}}
  if(f==='storm'){n=120*dt;while(n>0){if(Math.random()<n)spawnFx('rain');n-=1;}}}
 for(const p of fxP){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.leaf){p.rot+=dt*3;p.x+=Math.sin(p.rot*1.5)*30*dt;}}
 fxP=fxP.filter(p=>p.l>0&&p.y<H+30&&p.y>-40);
 for(const p of fxP){ctx.globalAlpha=Math.min(1,p.l);
  if(p.glow){ctx.globalCompositeOperation='lighter';glowDot(ctx,p.x,p.y,p.s*3,p.c);ctx.globalCompositeOperation='source-over';}
  else if(p.line){ctx.strokeStyle=p.c;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.vx*0.03,p.y+p.vy*0.03);ctx.stroke();}
  else if(p.leaf){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.c;ctx.beginPath();ctx.ellipse(0,0,p.s,p.s*0.5,0,0,TAU);ctx.fill();ctx.restore();}
  else{ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.s,p.s);}}
 ctx.globalAlpha=1;
 const cl={city:.12,ice:.32,jungle:.2,foam:.26,storm:.38}[f];
 if(cl){
  if(!cloudImg)cloudImg=makeCloud();
  if(clouds.length<(f==='storm'?5:3)&&Math.random()<dt*(f==='storm'?1.2:0.6))clouds.push({x:rand(-120,W-60),y:-170,s:rand(0.9,1.7)});
  for(const c of clouds)c.y+=GS*2.4*dt;clouds=clouds.filter(c=>c.y<H+40);
  if(f!=='storm'&&f!=='city'){ctx.globalAlpha=0.16;ctx.fillStyle='#000';for(const c of clouds){ctx.save();ctx.translate(c.x+60,c.y+90);ctx.scale(1,0.55);ctx.beginPath();ctx.arc(0,0,70*c.s,0,TAU);ctx.fill();ctx.restore();}}
  ctx.globalAlpha=cl;for(const c of clouds)ctx.drawImage(cloudImg,c.x,c.y,260*c.s,160*c.s);ctx.globalAlpha=1;
 }
 if(f==='storm'&&dt>=0){fxS.lt-=dt;if(fxS.lt<=0){fxS.lt=rand(2.2,5.5);fxS.flash=0.55;const x=rand(60,W-60),pts=[[x,0]];let y=0,xx=x;while(y<H*rand(0.45,0.8)){y+=rand(30,60);xx+=rand(-30,30);pts.push([xx,y]);}fxS.bolt={pts,t:0.28};}
  if(fxS.flash>0){fxS.flash-=dt*1.6;ctx.fillStyle=`rgba(200,215,255,${Math.max(0,fxS.flash)*0.5})`;ctx.fillRect(0,0,W,H);}
  if(fxS.bolt){fxS.bolt.t-=dt;if(fxS.bolt.t<=0)fxS.bolt=null;else{ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';
   for(const[lw,col]of[[9,'rgba(120,150,255,.45)'],[3,'#ffffff']]){ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();fxS.bolt.pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();}ctx.restore();}}}
 if(f==='glitch'){
  if(!fxS.scan){const c=document.createElement('canvas');c.width=4;c.height=4;const g=c.getContext('2d');g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,0,4,1);fxS.scan=ctx.createPattern(c,'repeat');}
  ctx.fillStyle=fxS.scan;ctx.fillRect(0,0,W,H);
  fxS.gl-=dt;if(fxS.gl<=0){fxS.gl=rand(0.15,0.5);fxS.glb=[];for(let i=0;i<3;i++)fxS.glb.push({y:rand(0,H),h:rand(2,10),c:Math.random()<.5?'rgba(47,246,255,.12)':'rgba(255,47,208,.12)'});}
  if(fxS.glb)for(const b of fxS.glb){ctx.fillStyle=b.c;ctx.fillRect(0,b.y,W,b.h);}
 }
 if(th.fx==='ember'){const a=0.10+Math.sin(performance.now()/500)*0.04;const g=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.75);g.addColorStop(0,'rgba(255,80,0,0)');g.addColorStop(1,`rgba(255,80,0,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
}

function drawBG(dt,speed){
 const th=curTheme();
 if(th!==bgTheme){bgTheme=th;resetChunks();}
 const wk=warp>0?1+Math.sin(clamp(1-warp/3.2,0,1)*Math.PI)*6:1;
 if(th.space)spaceLayer(dt*wk,speed);else{ctx.fillStyle=th.base;ctx.fillRect(0,0,W,H);}
 if(th.gen){
  const gs=GS*(state==='play'?1:0.6)*wk*dt;
  for(const c of chunks)c.y+=gs;
  while(chunks.length&&chunks[0].y>-2)chunks.unshift({c:themeChunk(th),y:chunks[0].y-CHK});
  while(chunks.length&&chunks[chunks.length-1].y>H)chunks.pop();
  for(const c of chunks)drawChunkP(c.c,Math.round(c.y));
  for(const d of decals){d.y+=gs;const dxp=projX(d.x,d.y);const g=ctx.createRadialGradient(dxp,d.y,0,dxp,d.y,d.r);g.addColorStop(0,'rgba(10,6,4,.75)');g.addColorStop(.6,'rgba(20,10,6,.45)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(dxp,d.y,d.r,0,TAU);ctx.fill();}
  decals=decals.filter(d=>d.y<H+40);
  pillarUpdate(th,gs,dt);drawPillars(th);
  if(th.haze){const hg=ctx.createLinearGradient(0,0,0,H*0.45);hg.addColorStop(0,th.haze+'.42)');hg.addColorStop(1,th.haze+'0)');ctx.fillStyle=hg;ctx.fillRect(0,0,W,H*0.45);}
  {const vg=ctx.createLinearGradient(0,0,W,0);vg.addColorStop(0,'rgba(0,0,12,.28)');vg.addColorStop(.16,'rgba(0,0,12,0)');vg.addColorStop(.84,'rgba(0,0,12,0)');vg.addColorStop(1,'rgba(0,0,12,.28)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);}
 }
 themeFx(th,dt*wk);
 if(!th.space){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,10,.35)');g.addColorStop(.25,'rgba(0,0,10,0)');g.addColorStop(.8,'rgba(0,0,10,0)');g.addColorStop(1,'rgba(0,0,10,.3)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
}
