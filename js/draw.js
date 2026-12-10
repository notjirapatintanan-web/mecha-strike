"use strict";
/* ================== DRAW HELPERS ================== */
function poly(c,p,fill,stroke=true){c.beginPath();c.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]);c.closePath();c.fillStyle=fill;c.fill();if(stroke)c.stroke();}
function mpoly(c,p,fill,stroke=true){poly(c,p,fill,stroke);poly(c,p.map(q=>[-q[0],q[1]]),fill,stroke);}
function flame(c,x,y,w,len,col){
 const g=c.createLinearGradient(x,y,x,y+len);
 g.addColorStop(0,'#fff');g.addColorStop(.3,col);g.addColorStop(1,'rgba(0,0,0,0)');
 c.fillStyle=g;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y+len*1.4,x+w,y);c.closePath();c.fill();
}
function glowDot(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,'rgba(0,0,0,0)');
 c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}

/* ---------- PLAYER MECH (original designs) ---------- */
function drawWings(c,m,t){
 const k=m.colors;
 switch(m.wings){
 case 'fins':
  mpoly(c,[[-10,-17],[-24,-34],[-21,-35],[-9,-21]],k.dark);
  mpoly(c,[[-21,-35],[-24,-34],[-25,-38],[-22,-39]],k.trim);break;
 case 'binder':
  mpoly(c,[[-14,-19],[-34,-12],[-38,10],[-31,13],[-17,-6]],k.body);
  mpoly(c,[[-33,-9],[-36,9],[-33,10],[-30,-8]],k.trim);
  mpoly(c,[[-17,-18],[-27,-30],[-24,-31],[-14,-21]],k.main);break;
 case 'booster':
  mpoly(c,[[-12,-18],[-26,-26],[-30,-6],[-22,2],[-14,-8]],k.body);
  mpoly(c,[[-26,-26],[-29,-34],[-24,-30]],k.fin);break;
 case 'spike':{ // big spiky white binders with gold edges (inspired by the reference picture)
  const f=Math.sin(t*2)*1.5;
  for(let s=-1;s<=1;s+=2){
   c.save();c.scale(s,1);
   poly(c,[[-12,-16],[-40,-42+f],[-34,-30],[-56,-34+f],[-38,-18],[-58,-10+f],[-36,-6],[-48,14+f],[-26,2],[-14,-4]],k.main);
   poly(c,[[-40,-42+f],[-36,-34],[-33,-31]],k.trim);
   poly(c,[[-56,-34+f],[-46,-28],[-44,-25]],k.trim);
   poly(c,[[-58,-10+f],[-47,-10],[-46,-7]],k.trim);
   poly(c,[[-48,14+f],[-40,6],[-37,6]],k.trim);
   c.strokeStyle=k.trim;c.lineWidth=1.2;c.beginPath();c.moveTo(-16,-12);c.lineTo(-36,-24);c.moveTo(-17,-7);c.lineTo(-38,-8);c.stroke();
   c.strokeStyle='rgba(10,15,30,.85)';c.lineWidth=1;
   poly(c,[[-14,-14],[-22,-30],[-18,-30],[-11,-18]],k.dark);
   c.restore();
  }break;}
 case 'halo':
  for(let i=0;i<6;i++){
   const a=-Math.PI*0.95+i*(Math.PI*0.9/5)+Math.sin(t*1.5+i)*.04;
   c.save();c.rotate(a+Math.PI/2);c.translate(0,-30);
   poly(c,[[-4,-14],[4,-14],[3,10],[0,14],[-3,10]],k.main);poly(c,[[-1.5,-10],[1.5,-10],[1,6],[-1,6]],k.body,false);
   c.restore();
  }break;
 case 'feather':{const f=Math.sin(t*2)*0.04;
  for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);
   for(let L=1;L>=0;L--)for(let i=0;i<5;i++){const a=-0.35-i*0.3-L*0.14+f,len=(L?30:38)+i*3;
    c.save();c.translate(-12,-14);c.rotate(a);
    poly(c,[[0,0],[-5,-8],[-5,-len],[0,-len-8],[4,-len+2],[3,-6]],L?'#cfd6e3':k.main);
    poly(c,[[-4,-len+5],[0,-len-6],[3,-len+3],[0,-len+8]],k.body,false);
    c.restore();}
   c.restore();}break;}
 case 'blades':
  for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);
   for(let i=0;i<5;i++){const a=-0.55-i*0.28+Math.sin(t*2+i)*0.03;c.save();c.translate(-11,-12);c.rotate(a);
    poly(c,[[-3,0],[3,0],[4,-34],[0,-42],[-4,-34]],k.body);poly(c,[[-1,-4],[1,-4],[1.5,-32],[0,-36],[-1.5,-32]],k.main,false);
    c.globalCompositeOperation='lighter';glowDot(c,0,-40,5,['#ff4a6a','#ffb02a','#4aff8a','#4ad8ff','#c06bff'][i]);c.globalCompositeOperation='source-over';
    c.restore();}
   c.restore();}break;
 case 'psycho':
  mpoly(c,[[-7,-19],[-12,-35],[-9,-36],[-5,-20]],k.dark);break;
 case 'gn':
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){const py=(t*45+i*11)%60;c.globalAlpha=1-py/60;glowDot(c,Math.sin(i*3+t*2)*9,py,3,'#7affb0');}
  c.restore();
  mpoly(c,[[-12,-16],[-28,-21],[-31,-12],[-14,-8]],k.body);
  poly(c,[[-7,-20],[7,-20],[4,-5],[-4,-5]],k.dark);
  c.save();c.globalCompositeOperation='lighter';glowDot(c,0,-9,11+Math.sin(t*8)*2,'#5affb0');c.restore();break;
 case 'rough':
  c.save();c.rotate(-0.55);poly(c,[[-2,-44],[2,-44],[2,22],[-2,22]],'#5a606e');poly(c,[[-8,-58],[8,-58],[10,-46],[0,-40],[-10,-46]],'#353a46');c.restore();
  mpoly(c,[[-9,-18],[-20,-30],[-17,-32],[-7,-21]],k.dark);break;
 case 'bitshield':
  for(let i=0;i<6;i++){const a=-Math.PI/2+(i-2.5)*0.45+Math.sin(t*2)*0.03;c.save();c.translate(Math.cos(a)*24,-8+Math.sin(a)*19);c.rotate(a+Math.PI/2);
   poly(c,[[-3.2,-10],[3.2,-10],[2.6,10],[-2.6,10]],k.main);poly(c,[[-1.2,-7],[1.2,-7],[1,7],[-1,7]],k.trim,false);c.restore();}break;
 case 'butterfly':{const f=Math.sin(t*3)*3;c.save();c.globalCompositeOperation='lighter';
  for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);
   const g=c.createLinearGradient(-10,-40,-60,20);g.addColorStop(0,'rgba(255,240,180,.65)');g.addColorStop(.5,'rgba(150,220,255,.4)');g.addColorStop(1,'rgba(255,120,220,.08)');
   c.fillStyle=g;c.beginPath();c.moveTo(-10,-14);c.bezierCurveTo(-40,-62+f,-78,-30+f,-58,-6);c.bezierCurveTo(-72,12,-50,36+f,-12,0);c.closePath();c.fill();
   c.strokeStyle='rgba(255,250,220,.55)';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-10,-10);c.lineTo(-58+i*3,-40+i*20+f);c.stroke();}
   c.restore();}
  c.restore();
  mpoly(c,[[-8,-19],[-16,-24],[-18,-6],[-10,-4]],k.body);break;}
 case 'dragoon':
  for(let s2=-1;s2<=1;s2+=2){c.save();c.scale(s2,1);
   for(let i=3;i>=0;i--){const a=-0.28-i*0.33+Math.sin(t*1.6+i)*0.03,L=30+i*3;c.save();c.translate(-10,-14);c.rotate(a);
    poly(c,[[-3.6,0],[3.6,0],[2.6,-L],[0,-L-7],[-2.6,-L]],k.main);poly(c,[[-2.6,-L],[0,-L-7],[2.6,-L],[0,-L+3]],k.trim);
    poly(c,[[-1.2,-5],[1.2,-5],[1,-L+4],[-1,-L+4]],k.body,false);
    c.globalCompositeOperation='lighter';glowDot(c,0,4,4,k.flame);c.globalCompositeOperation='source-over';c.restore();}
   c.restore();}
  break;
 case 'thruster':
  mpoly(c,[[-12,-30],[-22,-34],[-26,-28],[-24,10],[-16,10],[-11,-6]],k.main);
  mpoly(c,[[-16,-27],[-23,-30],[-24,-24],[-17,-22]],k.trim);mpoly(c,[[-17,4],[-23,4],[-23,10],[-17,10]],k.dark);
  mpoly(c,[[-24,-8],[-36,-2],[-38,12],[-24,6]],k.body);mpoly(c,[[-36,-2],[-38,12],[-40,4]],k.fin);
  c.save();c.globalCompositeOperation='lighter';for(const s2 of[-1,1])flame(c,s2*20,10,4,16+Math.sin(t*40)*4,k.flame);c.restore();break;
 case 'phoenix':{const f=Math.sin(t*3)*0.06;
  for(let s2=-1;s2<=1;s2+=2){c.save();c.scale(s2,1);
   for(let i=5;i>=0;i--){const a=-0.2-i*0.26+f*(1+i*0.2),L=24+i*5;c.save();c.translate(-11,-14);c.rotate(a);
    poly(c,[[0,0],[-4,-6],[-4,-L],[0,-L-9],[4,-L+1],[3,-5]],i%2?k.trim:k.fin);poly(c,[[-1.2,-4],[1.2,-4],[1,-L+2],[-1,-L+2]],k.body,false);
    c.globalCompositeOperation='lighter';flame(c,0,-L-4,3.2,-(10+Math.sin(t*18+i)*4),'#ff8a2a');c.globalCompositeOperation='source-over';c.restore();}
   c.restore();}break;}
 case 'dragon':{const f=Math.sin(t*2.2)*2,tips=[[-30,-42],[-58,-46],[-60,-20],[-54,2]];
  for(let s2=-1;s2<=1;s2+=2){c.save();c.scale(s2,1);
   poly(c,[[-12,-16],[-30,-42+f],[-58,-46+f],[-50,-32+f],[-60,-20+f],[-48,-14+f],[-54,2+f],[-36,-2],[-14,-4]],k.body);
   c.strokeStyle=k.main;c.lineWidth=2.4;c.beginPath();for(const [x,y] of tips){c.moveTo(-14,-14);c.lineTo(x,y+f);}c.stroke();c.strokeStyle='rgba(10,15,30,.85)';c.lineWidth=1;
   for(const [x,y] of tips)poly(c,[[x,y+f-5],[x-4,y+f+2],[x+3,y+f+2]],k.fin);
   c.restore();}break;}
 case 'crystal':
  for(let s2=-1;s2<=1;s2+=2){c.save();c.scale(s2,1);
   for(let i=0;i<5;i++){const a=-0.35-i*0.33+Math.sin(t*1.5+i)*0.03,L=22+[6,16,10,20,8][i];c.save();c.translate(-11,-12);c.rotate(a);
    poly(c,[[0,0],[-5.5,-L*0.4],[0,-L],[5.5,-L*0.4]],'rgba(170,225,255,.92)');poly(c,[[0,0],[0,-L],[5.5,-L*0.4]],'rgba(110,180,255,.95)',false);
    c.globalCompositeOperation='lighter';glowDot(c,0,-L*0.6,4,k.eye);c.globalCompositeOperation='source-over';c.restore();}
   c.restore();}break;
 case 'ring':
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=k.trim;c.lineWidth=2.5;c.globalAlpha=.85;c.beginPath();c.arc(0,-14,36,0,TAU);c.stroke();
  c.lineWidth=1;c.globalAlpha=.5;c.beginPath();c.arc(0,-14,42,0,TAU);c.stroke();c.globalAlpha=1;
  for(let i=0;i<8;i++){const a=t*0.8+i*TAU/8;glowDot(c,Math.cos(a)*36,-14+Math.sin(a)*36,4+(i%2)*2,i%2?k.fin:k.trim);}c.restore();
  mpoly(c,[[-12,-18],[-24,-24],[-26,-14],[-14,-8]],k.body);mpoly(c,[[-24,-24],[-26,-14],[-28,-22]],k.fin);break;
 case 'seraph6':{const f=Math.sin(t*2)*0.05;
  for(let s2=-1;s2<=1;s2+=2){c.save();c.scale(s2,1);
   for(let q=2;q>=0;q--){const a=-0.1-q*0.62+f*(q+1),L=44-q*5;c.save();c.translate(-10,-14);c.rotate(a);
    poly(c,[[0,2],[-7,-8],[-7,-L],[0,-L-12],[7,-L+3],[5,-4]],k.main);poly(c,[[-7,-L],[0,-L-12],[2,-L-3]],k.fin);
    c.strokeStyle=k.trim;c.beginPath();for(let j=1;j<4;j++){c.moveTo(-6,-L*j/4);c.lineTo(4,-L*j/4-6);}c.stroke();c.strokeStyle='rgba(10,15,30,.85)';
    c.restore();}
   c.restore();}break;}
 case 'demon':{const f=Math.sin(t*2.6)*2;
  for(let s2=-1;s2<=1;s2+=2){c.save();c.scale(s2,1);
   poly(c,[[-12,-18],[-26,-46+f],[-34,-52+f],[-31,-40],[-60,-36+f],[-50,-26],[-64,-10+f],[-50,-8],[-56,10+f],[-38,2],[-16,-4]],k.dark);
   poly(c,[[-17,-14],[-29,-38+f],[-50,-29+f],[-55,-11+f],[-47,3+f],[-21,-6]],k.body);
   for(const [x,y] of[[-34,-52],[-60,-36],[-64,-10],[-56,10]])poly(c,[[x,y+f],[x+5,y+f+4],[x+2,y+f+7]],k.trim);
   c.globalCompositeOperation='lighter';c.strokeStyle=k.trim;c.globalAlpha=.75;c.beginPath();c.moveTo(-20,-10);c.lineTo(-40,-26+f);c.lineTo(-52,-12+f);c.moveTo(-26,-30+f);c.lineTo(-38,-40+f);c.stroke();
   c.globalAlpha=1;c.globalCompositeOperation='source-over';c.strokeStyle='rgba(10,15,30,.85)';
   c.restore();}break;}
 case 'genesis':
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<12;i++){c.save();c.translate(0,-14);c.rotate(t*0.6+i*TAU/12);c.globalAlpha=.8;
   poly(c,[[-2.6,-30],[2.6,-30],[1.6,-56],[0,-62],[-1.6,-56]],`hsl(${(i*30+t*80)%360},100%,70%)`,false);c.restore();}
  c.globalAlpha=.55;c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.arc(0,-14,30,0,TAU);c.stroke();c.restore();
  mpoly(c,[[-12,-18],[-30,-30],[-34,-8],[-16,-6]],k.fin);mpoly(c,[[-30,-30],[-34,-8],[-37,-24]],k.trim);break;
 case 'drum':
  c.save();c.strokeStyle=k.dark;c.lineWidth=4;c.beginPath();c.arc(0,-12,38,Math.PI*0.92,Math.PI*2.08);c.stroke();c.restore();
  for(let i=0;i<7;i++){const a=Math.PI+(i+0.5)*Math.PI/7,x=Math.cos(a)*38,y=-12+Math.sin(a)*38;
   c.beginPath();c.arc(x,y,6.5,0,TAU);c.fillStyle=k.body;c.fill();c.stroke();c.beginPath();c.arc(x,y,3.6,0,TAU);c.fillStyle=k.trim;c.fill();
   if(Math.sin(t*9+i*2)>0.9){c.save();c.globalCompositeOperation='lighter';glowDot(c,x,y,11,k.eye);c.restore();}}
  break;
 case 'kunai':{const w2=Math.sin(t*6)*4;
  c.save();c.fillStyle=k.trim;c.beginPath();c.moveTo(-4,-22);c.bezierCurveTo(-14,-18,-22+w2,-4,-34+w2,4);c.lineTo(-30+w2,9);c.bezierCurveTo(-20,0,-12,-12,-2,-18);c.closePath();c.fill();c.stroke();c.restore();
  for(let s2=-1;s2<=1;s2+=2){c.save();c.scale(s2,1);
   for(let i=0;i<3;i++){c.save();c.translate(-10,-14);c.rotate(-0.45-i*0.36);poly(c,[[-2.2,0],[2.2,0],[3,-30],[0,-39],[-3,-30]],'#cfd5e0');poly(c,[[0,-4],[3,-30],[0,-39]],k.trim,false);c.restore();}
   c.restore();}break;}
 case 'tide':{const f=Math.sin(t*3)*3;
  for(let s2=-1;s2<=1;s2+=2){c.save();c.scale(s2,1);
   c.beginPath();c.moveTo(-12,-16);c.quadraticCurveTo(-42,-44+f,-52,-12+f);c.quadraticCurveTo(-38,-14,-32,8+f);c.quadraticCurveTo(-24,-4,-14,-4);c.closePath();c.fillStyle=k.body;c.fill();c.stroke();
   c.beginPath();c.moveTo(-14,-14);c.quadraticCurveTo(-38,-36+f,-46,-14+f);c.quadraticCurveTo(-30,-14,-18,-8);c.closePath();c.fillStyle=k.trim;c.globalAlpha=.7;c.fill();c.globalAlpha=1;
   c.restore();}break;}
 case 'bat':
  mpoly(c,[[-12,-18],[-30,-36],[-46,-30],[-40,-20],[-50,-10],[-40,-4],[-44,10],[-30,0],[-16,-4]],k.dark);
  mpoly(c,[[-30,-36],[-46,-30],[-40,-26]],k.body);
  mpoly(c,[[-50,-10],[-40,-8],[-42,-6]],k.trim);break;
 }
}
function drawHead(c,m,t){
 const k=m.colors;
 if(m.head==='crown'){
  mpoly(c,[[-1,-28],[-16,-40],[-14,-41.5],[-2,-30.5]],k.fin);
  mpoly(c,[[-2,-29],[-9,-45],[-7,-45.5],[0,-31]],k.fin);
  poly(c,[[-1.5,-30],[1.5,-30],[0,-47]],k.fin);
 }else if(m.head==='v'){
  mpoly(c,[[-1,-28],[-15,-39],[-13,-40.5],[-2,-30.5]],k.fin);
 }else if(m.head==='horn'){
  poly(c,[[-2,-29],[2,-29],[0,-46]],k.fin);
 }else if(m.head==='blade'){
  mpoly(c,[[-1,-28],[-19,-35],[-17,-37],[-2,-30.5]],k.fin);
  mpoly(c,[[-2,-27],[-12,-30],[-11,-31.5],[-2,-29]],k.fin);
 }else if(m.head==='unihorn'){
  poly(c,[[-2.4,-29],[2.4,-29],[0,-54]],k.main);
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=k.trim;c.lineWidth=1.3;c.beginPath();c.moveTo(0,-30);c.lineTo(0,-49);c.stroke();c.restore();
 }else if(m.head==='moon'){
  c.beginPath();c.arc(0,-22,15,Math.PI*1.1,Math.PI*1.9);c.arc(0,-19,12,Math.PI*1.86,Math.PI*1.14,true);c.closePath();c.fillStyle=k.main;c.fill();c.stroke();
 }else if(m.head==='phoenix'){
  mpoly(c,[[-1,-28],[-9,-36],[-17,-50],[-12,-38],[-3,-30.5]],k.fin);
  poly(c,[[-2,-30],[2,-30],[0,-50]],k.trim);
  c.save();c.globalCompositeOperation='lighter';flame(c,0,-46,2.5,-(9+Math.sin(t*20)*3),'#ff8a2a');c.restore();
 }else if(m.head==='visor'){
  poly(c,[[4.5,-28],[6.5,-28],[10,-41]],k.fin);mpoly(c,[[-6.8,-26],[-9.5,-27],[-9.5,-20],[-7,-20]],k.dark);
 }else if(m.head==='knight'){
  poly(c,[[-1.8,-29],[1.8,-29],[3.2,-44],[0,-51],[-3.2,-44]],k.trim);mpoly(c,[[-6.8,-27],[-10.5,-26],[-10.5,-18],[-7,-19]],k.main);
 }else if(m.head==='dragon'){
  mpoly(c,[[-4,-28],[-10,-31],[-19,-45],[-14,-34],[-6,-29]],k.fin);mpoly(c,[[-7,-20],[-12,-17],[-7,-17.5]],k.trim);poly(c,[[-2,-30],[2,-30],[0,-38]],k.fin);
 }else if(m.head==='star'){
  c.beginPath();for(let i=0;i<10;i++){const r=i%2?5:14,a=-Math.PI/2+i*Math.PI/5+t*0.5;c.lineTo(Math.cos(a)*r,-38+Math.sin(a)*r);}c.closePath();c.fillStyle=k.fin;c.fill();c.stroke();
  c.save();c.globalCompositeOperation='lighter';glowDot(c,0,-38,7,k.eye);c.restore();
 }else if(m.head==='demon'){
  mpoly(c,[[-5,-27],[-12,-28.5],[-20,-36],[-23,-50],[-16,-39],[-8,-31]],k.dark);mpoly(c,[[-23,-50],[-20,-43],[-18,-45]],k.trim);
 }else if(m.head==='samurai'){
  mpoly(c,[[-1,-29],[-9,-32],[-19,-45],[-22,-45],[-17,-39],[-8,-29.5]],k.fin);
  mpoly(c,[[-19,-45],[-22,-45],[-21,-42.5]],k.trim);
  poly(c,[[-2.5,-30],[2.5,-30],[1.5,-36],[0,-38],[-1.5,-36]],k.trim);
  mpoly(c,[[-6.5,-27],[-11,-26],[-11.5,-19],[-7.5,-19.5]],k.dark);
 }else if(m.head==='ace'){
  mpoly(c,[[-1,-28],[-21,-45],[-19,-46.5],[-2,-30.5]],k.fin);
  mpoly(c,[[-1,-27.5],[-11,-33],[-10,-34.3],[-1,-29.3]],k.trim);
  poly(c,[[-2,-30],[2,-30],[0,-37]],k.fin);
  mpoly(c,[[-6.8,-25],[-10,-27],[-9,-21],[-7,-21]],k.main);
 }else if(m.head==='mono'){
  mpoly(c,[[-2,-28],[-12,-44],[-9,-44],[0,-30]],k.main);
  mpoly(c,[[-9,-44],[-12,-44],[-10,-40]],k.trim);
  poly(c,[[-2,-30],[2,-30],[0,-40]],k.trim);
 }
 poly(c,[[-6.5,-29],[6.5,-29],[7.5,-22],[5,-17.5],[0,-16.5],[-5,-17.5],[-7.5,-22]],k.main);
 poly(c,[[-4.5,-25],[4.5,-25],[4,-19],[0,-17.8],[-4,-19]],'#cfd6e2');
 c.save();c.globalCompositeOperation='lighter';
 const eg=0.7+Math.sin(t*6)*0.3;c.globalAlpha=eg;
 if(m.head==='mono'){poly(c,[[-5,-25.5],[5,-25.5],[5,-23],[-5,-23]],'#111',false);c.globalAlpha=1;glowDot(c,Math.sin(t*2)*3,-24.2,4.5,k.eye);}
 else if(m.head==='visor'||m.head==='knight'){c.globalAlpha=1;c.fillStyle=k.eye;c.fillRect(-4.8,-25,9.6,1.5);glowDot(c,Math.sin(t*3)*3.5,-24.2,4,k.eye);}
 else{mpoly(c,[[-1,-25.5],[-5.5,-26.5],[-5,-23.5],[-1,-23.3]],k.eye,false);glowDot(c,-3,-24.5,4,k.eye);glowDot(c,3,-24.5,4,k.eye);}
 c.restore();
 poly(c,[[-1.6,-19.5],[1.6,-19.5],[1,-17.3],[-1,-17.3]],k.trim);
 poly(c,[[-1.8,-30.5],[1.8,-30.5],[1.8,-27],[-1.8,-27]],k.trim);
}
function frameScale(m){return {heavy:[1.2,1.15],slim:[.88,.92],knight:[1.04,1.08]}[m.frame]||[1,1];}
function drawCannons(c,m){const k=m.colors;
 mpoly(c,[[-12.5,-19],[-19,-19],[-19.5,-52],[-12,-52]],'#3b4250');
 mpoly(c,[[-11.5,-52],[-20,-52],[-20,-47.5],[-11.5,-47.5]],k.trim);
 mpoly(c,[[-11.5,-31],[-20,-31],[-20,-25],[-11.5,-25]],k.body);}
function drawShield(c,m,t,sx){const k=m.colors;c.save();c.translate(-(sx-1)*22,0);
 switch(m.shield){
 case 'none':break;
 case 'round':
  c.beginPath();c.arc(-26,1,11.5,0,TAU);c.fillStyle=k.trim;c.fill();c.stroke();
  c.beginPath();c.arc(-26,1,8.3,0,TAU);c.fillStyle=k.main;c.fill();c.stroke();
  poly(c,[[-26,-5],[-23,1],[-26,7],[-29,1]],k.fin);break;
 case 'tower':
  poly(c,[[-35,-18],[-19,-20],[-18,16],[-26.5,27],[-36,16]],k.trim);
  poly(c,[[-32,-15],[-21.5,-16.5],[-21,13],[-26.5,21],[-33,13]],k.main);
  poly(c,[[-27.5,-10],[-25.5,-10],[-25.5,12],[-27.5,12]],k.fin,false);poly(c,[[-31,-2],[-22,-2],[-22,0],[-31,0]],k.fin,false);break;
 case 'spike':
  poly(c,[[-31,-9],[-38,-13],[-32,-4]],k.fin);poly(c,[[-31,2],[-39,3],[-31,8]],k.fin);poly(c,[[-25,19],[-28,27],[-22.5,20]],k.fin);
  poly(c,[[-31,-9],[-20,-11],[-19,10],[-25,19],[-31,10]],k.dark);
  poly(c,[[-28.5,-6],[-22.5,-7.5],[-22,7],[-25,13],[-28.5,6]],k.trim);
  poly(c,[[-26.5,-3],[-24,-3],[-24,6],[-26.5,6]],k.dark,false);break;
 case 'beam':{
  poly(c,[[-23,-5],[-19,-5],[-19,5],[-23,5]],k.dark);
  c.save();c.globalCompositeOperation='lighter';c.beginPath();
  for(let i=0;i<6;i++){const a=i*TAU/6,r=13+Math.sin(t*6)*0.6;c.lineTo(-30+Math.cos(a)*r,Math.sin(a)*r*1.15);}c.closePath();
  c.globalAlpha=.3;c.fillStyle=k.flame;c.fill();c.globalAlpha=.9;c.strokeStyle=k.flame;c.lineWidth=1.3;c.stroke();
  c.globalAlpha=.35;c.lineWidth=.6;c.beginPath();c.moveTo(-43,0);c.lineTo(-17,0);c.moveTo(-36.5,-13);c.lineTo(-23.5,13);c.moveTo(-36.5,13);c.lineTo(-23.5,-13);c.stroke();
  c.restore();break;}
 default:
  poly(c,[[-31,-9],[-20,-11],[-19,10],[-25,19],[-31,10]],k.trim);
  poly(c,[[-28,-6],[-22.5,-7],[-22,7],[-25,12],[-28,6]],k.main);
  poly(c,[[-26,-2],[-24,-2],[-24,6],[-26,6]],k.fin,false);
 }
 c.restore();}
function drawArm(c,m,t,sx){const k=m.colors;c.save();c.translate((sx-1)*18,0);
 switch(m.arm){
 case 'long':
  poly(c,[[16.6,-54],[19,-54],[19,5],[16.6,5]],'#3b4250');poly(c,[[14.5,-8],[21.5,-8],[21.5,3],[14.5,3]],'#2b303c');
  poly(c,[[19,-25],[23.5,-25],[23.5,-15],[19,-15]],'#2b303c');poly(c,[[16,-54],[19.6,-54],[19.6,-50],[16,-50]],k.trim,false);
  c.save();c.globalCompositeOperation='lighter';glowDot(c,21.2,-25,2.6,k.eye);c.restore();break;
 case 'gatling':
  for(let i=0;i<3;i++)poly(c,[[14.4+i*2.6,-47],[16.4+i*2.6,-47],[16.4+i*2.6,-30],[14.4+i*2.6,-30]],i===Math.floor(t*20)%3?'#7a8394':'#4a5262');
  poly(c,[[13.5,-31],[22.5,-31],[22.5,4],[13.5,4]],'#2b303c');poly(c,[[13.5,-31],[22.5,-31],[22.5,-27.5],[13.5,-27.5]],k.trim,false);
  c.beginPath();c.arc(24.5,-8,5,0,TAU);c.fillStyle='#3b4250';c.fill();c.stroke();break;
 case 'bazooka':
  poly(c,[[13,-46],[22.5,-46],[22.5,12],[13,12]],'#56604a');poly(c,[[12,-49],[23.5,-49],[23.5,-43],[12,-43]],'#2b303c');
  poly(c,[[12,8],[23.5,8],[23.5,14],[12,14]],'#2b303c');poly(c,[[13,-22],[22.5,-22],[22.5,-18.5],[13,-18.5]],k.trim,false);
  poly(c,[[22.5,-30],[26,-30],[26,-22],[22.5,-22]],'#2b303c');poly(c,[[15,0],[19,0],[19,6],[15,6]],'#2b303c');break;
 case 'saber':{
  poly(c,[[16.5,-8],[19.5,-8],[19.5,5],[16.5,5]],'#9aa3b5');poly(c,[[16,-9],[20,-9],[20,-6.5],[16,-6.5]],k.trim);
  const L=40+Math.sin(t*30)*1.5;c.save();c.globalCompositeOperation='lighter';
  poly(c,[[15.6,-9],[20.4,-9],[19.8,-9-L],[18,-13-L],[16.2,-9-L]],k.beam,false);
  poly(c,[[17.2,-9],[18.8,-9],[18.6,-9-L],[18,-11-L],[17.4,-9-L]],'#ffffff',false);
  glowDot(c,18,-9,6,k.beam);c.restore();break;}
 case 'buster':
  poly(c,[[12.8,-50],[17.6,-50],[17.6,6],[12.8,6]],'#3b4250');poly(c,[[18.4,-46],[23.2,-46],[23.2,6],[18.4,6]],'#3b4250');
  poly(c,[[11.5,-16],[24.5,-16],[24.5,4],[11.5,4]],k.main);poly(c,[[11.5,-16],[24.5,-16],[24.5,-12],[11.5,-12]],k.trim);
  c.save();c.globalCompositeOperation='lighter';glowDot(c,15.2,-50,3.5,k.beam);glowDot(c,20.8,-46,3.5,k.beam);c.restore();break;
 default:
  poly(c,[[16,-36],[19.5,-36],[19.5,5],[16,5]],'#3b4250');
  poly(c,[[14.5,-8],[21.5,-8],[21.5,2],[14.5,2]],'#2b303c');
  poly(c,[[15.5,-30],[20.5,-30],[20.5,-27],[15.5,-27]],k.trim,false);
 }
 c.restore();}
function drawMechBody(c,m,t){
 const k=m.colors,[lx,sx]=frameScale(m);
 c.lineJoin='round';c.lineWidth=1;c.strokeStyle='rgba(10,15,30,.85)';
 drawWings(c,m,t);
 if(m.arm==='cannon')drawCannons(c,m);
 mpoly(c,[[-8,-19],[-15,-21],[-16,-2],[-10,-2]],k.dark);
 // legs
 c.save();c.scale(lx,1);
 mpoly(c,[[-3,4],[-11,4],[-13.5,12],[-12,21],[-4,21],[-3,12]],k.main);
 mpoly(c,[[-4,10.5],[-12.5,10.5],[-13,14],[-4,14.5]],k.body);
 mpoly(c,[[-5,16],[-11,16],[-11,18],[-5,18]],k.trim,false);
 mpoly(c,[[-3,20],[-13,20],[-14.5,25.5],[-3,25.5]],k.trim);
 if(m.frame==='slim')mpoly(c,[[-12,10],[-17,8],[-12.5,14]],k.trim);
 if(m.frame==='heavy'){mpoly(c,[[-12.5,5],[-16,7],[-16,17],[-12.5,18]],k.dark);mpoly(c,[[-14,8],[-16,8.5],[-16,11],[-14,11]],k.trim,false);}
 c.restore();
 // waist
 poly(c,[[-9.5,-1],[9.5,-1],[10.5,5],[3,6],[0,9.5],[-3,6],[-10.5,5]],k.main);
 poly(c,[[-2.5,-1],[2.5,-1],[2.5,6],[0,8],[-2.5,6]],k.trim);
 poly(c,[[-7,-7],[7,-7],[8,-1],[-8,-1]],k.dark);
 if(m.frame==='knight'){mpoly(c,[[-5.5,5],[-11,4],[-13.5,15],[-7,13.5]],k.main);mpoly(c,[[-11,4],[-13.5,15],[-12.2,15.3],[-10,5]],k.trim);}
 // chest
 poly(c,[[-12,-18],[12,-18],[10.5,-6],[0,-4],[-10.5,-6]],k.body);
 c.strokeStyle=k.trim;c.lineWidth=1.3;c.beginPath();c.moveTo(-11,-17);c.lineTo(-9.5,-7);c.lineTo(0,-5);c.lineTo(9.5,-7);c.lineTo(11,-17);c.stroke();
 c.strokeStyle='rgba(10,15,30,.85)';c.lineWidth=1;
 mpoly(c,[[-3,-15],[-9,-15],[-8.5,-10],[-3,-10]],k.fin);
 c.beginPath();for(let i=0;i<3;i++){c.moveTo(-8.5,-13.8+i*1.5);c.lineTo(-3.5,-13.8+i*1.5);c.moveTo(8.5,-13.8+i*1.5);c.lineTo(3.5,-13.8+i*1.5);}c.stroke();
 poly(c,[[-6,-20],[6,-20],[7,-17],[-7,-17]],k.main);
 c.save();c.globalCompositeOperation='lighter';glowDot(c,0,-11,3.2+Math.sin(t*4)*0.6,k.eye);c.restore();
 // shoulders + arms
 c.save();c.scale(sx,1);
 mpoly(c,[[-14,-8],[-21,-8],[-21.5,4],[-14,4]],k.main);
 mpoly(c,[[-14,-1],[-21.5,-1],[-21.5,4],[-14,4]],k.body);
 mpoly(c,[[-15,4],[-20.5,4],[-20,8.5],[-15.5,8.5]],k.dark);
 mpoly(c,[[-11,-21],[-22.5,-20],[-25,-12],[-21.5,-7.5],[-12,-8.5]],k.main);
 mpoly(c,[[-14,-21],[-21.5,-20.5],[-22.5,-17],[-14,-17.5]],k.trim);
 if(m.frame==='heavy'){mpoly(c,[[-12,-24],[-26,-24],[-29,-15],[-25,-10],[-12,-12]],k.main);mpoly(c,[[-14,-24],[-25.5,-24],[-27,-20],[-14,-20]],k.trim);mpoly(c,[[-19,-17],[-26,-17],[-26,-14],[-19,-14]],k.dark,false);}
 if(m.frame==='knight'){mpoly(c,[[-11,-22],[-26,-25],[-31,-14],[-27,-5],[-21,-8],[-13,-10]],k.main);mpoly(c,[[-26,-25],[-31,-14],[-29,-13],[-25,-21.5]],k.trim);mpoly(c,[[-19,-24],[-22,-33],[-24.5,-24.5]],k.fin);}
 if(m.frame==='slim')mpoly(c,[[-19,-20.5],[-29,-29],[-24,-15]],k.fin);
 c.restore();
 drawShield(c,m,t,sx);
 drawArm(c,m,t,sx);
 if(m.glow){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=k.trim;c.globalAlpha=0.6+Math.sin(t*5)*0.3;c.lineWidth=1.6;c.beginPath();
  for(const l of [[-11,-16,-9,-7],[11,-16,9,-7],[-9,-6,0,-4],[9,-6,0,-4],[-7,5,-8,20],[7,5,8,20],[-17,-6,-18,3],[17,-6,18,3],[0,-4,0,7],[-20,-18,-14,-18],[20,-18,14,-18]]){c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);}
  c.stroke();c.lineWidth=4.5;c.globalAlpha*=0.35;c.stroke();c.restore();}
 drawHead(c,m,t);
}
function drawAura(c,m,t,front){
 const a=m.aura;if(!a)return;c.save();c.globalCompositeOperation='lighter';
 if(a==='flame'&&!front){for(let i=0;i<9;i++){const x=(i-4)*8+Math.sin(t*7+i)*2,y=22-Math.abs(i-4)*7,len=-(22+Math.sin(t*13+i*1.7)*7+(4-Math.abs(i-4))*4);
  c.globalAlpha=.75;flame(c,x,y,5,len,i%2?'#ff5a1a':'#ffb02a');}c.globalAlpha=.35;glowDot(c,0,-4,50,'#ff6a1a');}
 if(a==='trans'&&!front){c.globalAlpha=.45+Math.sin(t*8)*.1;glowDot(c,0,-6,56,'#ff2a4a');}
 if(a==='galaxy'){c.globalAlpha=.9;for(let i=0;i<12;i++){const an=t*1.4+i*TAU/12,z=Math.sin(an);if((z>0)!==!!front)continue;
  glowDot(c,Math.cos(an)*44,-4+z*14,2.5+(i%3),['#c06bff','#5ae0ff','#ffffff'][i%3]);}
  if(!front){c.globalAlpha=.25;glowDot(c,0,-4,52,'#7a4aff');}}
 if(a==='spark'&&front){c.strokeStyle='#9af0ff';c.lineWidth=1.4;c.globalAlpha=.9;
  for(let j=0;j<3;j++){if(Math.random()<.35)continue;let an=Math.random()*TAU,r=16;c.beginPath();c.moveTo(Math.cos(an)*r,Math.sin(an)*r-4);
   for(let q=0;q<5;q++){r+=5;an+=(Math.random()-.5)*.8;c.lineTo(Math.cos(an)*r,Math.sin(an)*r-4);}c.stroke();}
  c.globalAlpha=.3;glowDot(c,0,-4,40,'#5ad8ff');}
 c.restore();
}
const mechBufs={};
function getBuf(sz){let b=mechBufs[sz];if(!b){const ks=Object.keys(mechBufs);if(ks.length>5)delete mechBufs[ks[0]];b=document.createElement('canvas');b.width=b.height=sz;mechBufs[sz]=b;}return b;}
function drawMech(c,m,t,thr=1){
 const k=m.colors;
 c.save();
 drawAura(c,m,t,false);
 c.globalCompositeOperation='lighter';
 const fl=9+Math.sin(t*50)*3+thr*8;
 flame(c,-7.5,24,4,fl,k.flame);flame(c,7.5,24,4,fl,k.flame);
 flame(c,-13,-3,3.5,fl*.8,k.flame);flame(c,13,-3,3.5,fl*.8,k.flame);
 c.globalCompositeOperation='source-over';
 // body is painted into an offscreen buffer so it can be lit and outlined as one piece
 const tr=c.getTransform(),px=Math.max(0.5,Math.hypot(tr.a,tr.b)),E=92;
 const sz=Math.min(1024,Math.ceil(E*2*px/16)*16),buf=getBuf(sz),g=buf.getContext('2d'),u=sz/(E*2);
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,sz,sz);
 g.setTransform(u,0,0,u,E*u,E*u);
 drawMechBody(g,m,t);
 g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';
 if(m.aura==='trans'){g.fillStyle=`rgba(255,30,70,${0.28+Math.sin(t*8)*0.08})`;g.fillRect(0,0,sz,sz);}
 const lg=g.createLinearGradient(sz*0.32,sz*0.22,sz*0.66,sz*0.78);
 lg.addColorStop(0,'rgba(255,255,255,.30)');lg.addColorStop(.45,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(0,0,40,.42)');
 g.fillStyle=lg;g.fillRect(0,0,sz,sz);
 const sw=(t*0.5%3)/3;if(sw<0.4){const x0=sz*(sw/0.4*1.6-0.3);const sg=g.createLinearGradient(x0,0,x0+sz*0.25,sz*0.25);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.22)');sg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sg;g.fillRect(0,0,sz,sz);}
 g.globalCompositeOperation='source-over';
 if(px<4.5){c.shadowColor='rgba(0,0,10,.9)';c.shadowBlur=Math.max(2,px*2.4);}
 c.drawImage(buf,-E,-E,E*2,E*2);
 c.shadowBlur=0;c.shadowColor='transparent';
 drawAura(c,m,t,true);
 c.restore();
}

/* ---------- ENEMIES ---------- */
const ESK={
 city:{dr:'#5d6680',dk:'#2c3246',eye:'#ff3b4e',fl:'#ff8a3c',fi:'#7a3446',fi2:'#ff5a6a',mo:'#4f8a4f',mod:'#2c4f2e',mos:'#79b46a',hv:'#6d4a9e',hvd:'#3a2558',hvs:'#8b6bc4',meye:'#ff2a7a'},
 orbit:{dr:'#c9d2e4',dk:'#4a5670',eye:'#3ad8ff',fl:'#7ad7ff',fi:'#d8dee8',fi2:'#3ad8ff',mo:'#b8c2d4',mod:'#5a6680',mos:'#e8eef8',hv:'#5a7aa8',hvd:'#2c3c5a',hvs:'#8ab0e0',meye:'#3ad8ff'},
 desert:{dr:'#b08a5a',dk:'#5a4228',eye:'#ffcc2a',fl:'#ffb050',fi:'#a8743a',fi2:'#ffd27a',mo:'#c09a62',mod:'#6a4e2c',mos:'#e0c08a',hv:'#8a5a2a',hvd:'#4a2e14',hvs:'#c48a4a',meye:'#ff9a2a'},
 ice:{dr:'#a8d8f0',dk:'#3a6a8a',eye:'#ffffff',fl:'#9ae8ff',fi:'#7ab8e0',fi2:'#e0f8ff',mo:'#8ac4e4',mod:'#2e5a7a',mos:'#d8f2ff',hv:'#4a8ab8',hvd:'#1e4466',hvs:'#9ad4f4',meye:'#5af0ff'},
 lava:{dr:'#4a3430',dk:'#1a1210',eye:'#ffb020',fl:'#ff6a1a',fi:'#3a2420',fi2:'#ff5a10',mo:'#4a3430',mod:'#1e1412',mos:'#6a4a40',hv:'#5a2a1e',hvd:'#2a120c',hvs:'#8a3a22',meye:'#ff6a10'},
 nebula:{dr:'#6a3a9a',dk:'#2a1446',eye:'#ff4ad8',fl:'#c06bff',fi:'#4a2a7a',fi2:'#ff6ad5',mo:'#5a3a8a',mod:'#2a1a4a',mos:'#9a6ad4',hv:'#7a2a8a',hvd:'#3a0e46',hvs:'#c45ae0',meye:'#5affd8'},
};
const eskin=()=>ESK[curTheme().id]||ESK.city;
function drawDrone(c,e,t){
 const s=eskin(),id=curTheme().id;
 c.save();c.lineWidth=1;c.strokeStyle='#0a0d18';
 switch(id){
 case 'orbit':
  c.rotate(t*1.5+e.phase);c.beginPath();c.arc(0,0,16,0,TAU);c.fillStyle=s.dk;c.fill();c.stroke();
  for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4);poly(c,[[-3,-15],[3,-15],[2,-23],[-2,-23]],s.dr);c.restore();}
  c.beginPath();c.arc(0,0,10,0,TAU);c.fillStyle=s.dr;c.fill();c.stroke();
  c.globalCompositeOperation='lighter';glowDot(c,0,0,8+Math.sin(t*10)*2,s.eye);break;
 case 'desert':
  c.rotate(Math.sin(t*3+e.phase)*.1);c.strokeStyle='#2a1a08';c.lineWidth=1.6;
  for(let i=-1;i<=1;i++){const w=Math.sin(t*14+i)*2;c.beginPath();c.moveTo(-8,i*6);c.lineTo(-17,i*7+4+w);c.moveTo(8,i*6);c.lineTo(17,i*7+4-w);c.stroke();}
  c.lineWidth=1;c.strokeStyle='#0a0d18';
  c.beginPath();c.ellipse(0,0,11,14,0,0,TAU);c.fillStyle=s.dr;c.fill();c.stroke();c.beginPath();c.moveTo(0,-14);c.lineTo(0,10);c.stroke();
  poly(c,[[-6,10],[6,10],[4,17],[-4,17]],s.dk);poly(c,[[-4,16],[-8,25],[-1,17]],s.fi2);poly(c,[[4,16],[8,25],[1,17]],s.fi2);
  c.globalCompositeOperation='lighter';glowDot(c,-3,14,4,s.eye);glowDot(c,3,14,4,s.eye);break;
 case 'ice':
  c.rotate(t*2+e.phase);poly(c,[[0,-18],[11,0],[0,18],[-11,0]],s.dr);poly(c,[[0,-18],[11,0],[0,0]],'#eefaff',false);poly(c,[[0,18],[-11,0],[0,0]],s.dk,false);
  poly(c,[[-11,0],[-18,-3],[-18,3]],'#eefaff');poly(c,[[11,0],[18,-3],[18,3]],'#eefaff');
  c.globalCompositeOperation='lighter';glowDot(c,0,0,9+Math.sin(t*8)*2,s.eye);break;
 case 'lava':
  c.rotate(t*1.2+e.phase);
  for(let i=0;i<8;i++){const a=i*TAU/8;poly(c,[[Math.cos(a-.28)*11,Math.sin(a-.28)*11],[Math.cos(a)*20,Math.sin(a)*20],[Math.cos(a+.28)*11,Math.sin(a+.28)*11]],s.dk);}
  c.beginPath();c.arc(0,0,12,0,TAU);c.fillStyle=s.dr;c.fill();c.stroke();
  c.globalCompositeOperation='lighter';c.strokeStyle=s.fl;c.lineWidth=1.6;c.beginPath();c.moveTo(-8,-3);c.lineTo(-2,1);c.lineTo(3,-6);c.moveTo(-4,7);c.lineTo(2,3);c.lineTo(8,6);c.stroke();
  glowDot(c,0,0,9+Math.sin(t*9)*3,s.eye);break;
 case 'nebula':
  c.save();c.strokeStyle=s.fi2;c.lineWidth=2;c.globalAlpha=.8;for(let i=0;i<5;i++){const x=(i-2)*5;c.beginPath();c.moveTo(x,4);c.quadraticCurveTo(x+Math.sin(t*5+i)*6,14,x+Math.sin(t*4+i)*4,25);c.stroke();}c.restore();
  c.beginPath();c.arc(0,-2,14,Math.PI,0);c.lineTo(14,4);c.quadraticCurveTo(0,11,-14,4);c.closePath();c.fillStyle=s.dr;c.fill();c.stroke();
  c.beginPath();c.ellipse(0,-2,7,6,0,0,TAU);c.fillStyle='#fff';c.fill();
  c.globalCompositeOperation='lighter';glowDot(c,Math.sin(t*2+e.phase)*2,-2,7,s.eye);break;
 default:{
  c.rotate(Math.sin(t*3+e.phase)*.15);
  poly(c,[[0,14],[-16,-4],[-9,-10],[9,-10],[16,-4]],s.dr);poly(c,[[0,8],[-8,-3],[8,-3]],s.dk);
  poly(c,[[-8,-13],[8,-13],[8,-10],[-8,-10]],'#1a1e2a');
  const on=Math.floor(t*6)%2;c.globalCompositeOperation='lighter';glowDot(c,0,1,8+Math.sin(t*10)*2,s.eye);
  glowDot(c,-5,-11.5,5,on?'#ff2a3a':'#2a6aff');glowDot(c,5,-11.5,5,on?'#2a6aff':'#ff2a3a');
  flame(c,-9,-10,3,-8,s.fl);flame(c,9,-10,3,-8,s.fl);}
 }
 c.restore();
}
function drawFighter(c,e,t){
 const s=eskin(),id=curTheme().id;
 c.save();c.rotate(Math.atan2(e.vy,e.vx)-Math.PI/2);c.lineWidth=1;c.strokeStyle='#0a0d18';
 c.globalCompositeOperation='lighter';flame(c,0,-12,4,-14,s.fl);c.globalCompositeOperation='source-over';
 switch(id){
 case 'orbit':
  poly(c,[[0,20],[-4,6],[-5,-12],[5,-12],[4,6]],s.fi);mpoly(c,[[-4,2],[-20,8],[-22,-2],[-5,-8]],s.dk);mpoly(c,[[-20,8],[-22,-2],[-24,12]],s.fi2,false);
  poly(c,[[0,14],[-2,4],[2,4]],s.fi2);c.globalCompositeOperation='lighter';glowDot(c,-21,10,3,s.eye);glowDot(c,21,10,3,s.eye);break;
 case 'desert':
  poly(c,[[0,16],[-5,8],[-24,2],[-26,-6],[-6,-6],[-4,-14],[4,-14],[6,-6],[26,-6],[24,2],[5,8]],s.fi);mpoly(c,[[-14,-4],[-14,6],[-10,4],[-10,-4]],s.dk);poly(c,[[0,12],[-2,4],[2,4]],s.fi2);break;
 case 'ice':
  poly(c,[[0,22],[-16,-10],[-6,-6],[0,-14],[6,-6],[16,-10]],s.fi);poly(c,[[0,22],[0,-14],[6,-6],[16,-10]],'#e0f8ff',false);c.globalCompositeOperation='lighter';glowDot(c,0,4,5,s.eye);break;
 case 'lava':
  poly(c,[[0,18],[-6,6],[-22,8],[-18,-2],[-24,-10],[-8,-6],[-4,-14],[4,-14],[8,-6],[24,-10],[18,-2],[22,8],[6,6]],s.fi);
  c.globalCompositeOperation='lighter';c.strokeStyle=s.fi2;c.lineWidth=1.5;c.beginPath();c.moveTo(-18,0);c.lineTo(-6,2);c.moveTo(18,0);c.lineTo(6,2);c.stroke();glowDot(c,0,8,5,s.eye);break;
 case 'nebula':
  c.beginPath();c.moveTo(0,18);c.quadraticCurveTo(-26,10,-24,-8);c.quadraticCurveTo(-10,-2,0,-14);c.quadraticCurveTo(10,-2,24,-8);c.quadraticCurveTo(26,10,0,18);c.fillStyle=s.fi;c.fill();c.stroke();
  c.globalCompositeOperation='lighter';glowDot(c,-6,6,4,s.fi2);glowDot(c,6,6,4,s.fi2);glowDot(c,0,10,5,s.eye);break;
 default:
  poly(c,[[0,18],[-6,4],[-18,-6],[-17,-11],[-6,-8],[-4,-13],[4,-13],[6,-8],[17,-11],[18,-6],[6,4]],s.fi);
  poly(c,[[0,14],[-3,4],[3,4]],s.fi2);mpoly(c,[[-12,-6],[-17,-9],[-17,-6]],'#ffb000',false);
 }
 c.restore();
}
function drawMono(c,e,t,heavy){
 const s=eskin(),id=curTheme().id;
 const col=heavy?s.hv:s.mo,dk=heavy?s.hvd:s.mod,sk=heavy?s.hvs:s.mos,spk=id==='ice'?'#dff6ff':id==='lava'?'#ff8a3a':'#c9c9c9';
 c.save();c.lineWidth=1;c.strokeStyle='#081008';c.lineJoin='round';
 if(heavy)c.scale(1.25,1.25);
 if(id==='desert')poly(c,[[-13,-16],[13,-16],[21,26],[0,21],[-21,26]],'#7a5a34');
 if(id==='nebula'){c.save();c.strokeStyle=s.fi2;c.lineWidth=2;c.globalAlpha=.7;for(let i=0;i<4;i++){const x=(i-1.5)*6;c.beginPath();c.moveTo(x,20);c.quadraticCurveTo(x+Math.sin(t*4+i)*6,30,x+Math.sin(t*3+i)*5,38);c.stroke();}c.restore();}
 c.globalCompositeOperation='lighter';flame(c,-6,-16,3.5,-10,s.fl);flame(c,6,-16,3.5,-10,s.fl);c.globalCompositeOperation='source-over';
 mpoly(c,[[-3,4],[-10,4],[-12,14],[-11,22],[-3,22]],dk);
 mpoly(c,[[-3,20],[-12,20],[-13,25],[-3,25]],col);
 if(heavy)poly(c,[[-14,2],[14,2],[18,14],[-18,14]],sk); else poly(c,[[-10,0],[10,0],[11,6],[-11,6]],sk);
 poly(c,[[-11,-14],[11,-14],[9,1],[-9,1]],col);
 c.strokeStyle='#cbb';c.beginPath();c.moveTo(-6,-6);c.quadraticCurveTo(-10,-1,-4,2);c.moveTo(6,-6);c.quadraticCurveTo(10,-1,4,2);c.stroke();c.strokeStyle='#081008';
 c.beginPath();c.arc(-17,-12,7,0,TAU);c.fillStyle=col;c.fill();c.stroke();
 for(let i=0;i<4;i++){const a=-2.6+i*0.6;poly(c,[[-17+Math.cos(a-0.25)*6,-12+Math.sin(a-0.25)*6],[-17+Math.cos(a)*12,-12+Math.sin(a)*12],[-17+Math.cos(a+0.25)*6,-12+Math.sin(a+0.25)*6]],spk);}
 poly(c,[[11,-18],[24,-16],[25,-6],[12,-6]],sk);
 mpoly(c,[[-12,-6],[-20,-6],[-20,6],[-13,6]],col);
 poly(c,[[18,2],[22,2],[22,26],[18,26]],'#3a3a3a');
 c.beginPath();c.ellipse(0,-20,8,7.5,0,0,TAU);c.fillStyle=col;c.fill();c.stroke();
 poly(c,[[-7,-21.5],[7,-21.5],[7,-18],[-7,-18]],'#111',false);
 c.strokeStyle='#666';c.beginPath();c.moveTo(-5,-15);c.quadraticCurveTo(-11,-12,-9,-8);c.moveTo(5,-15);c.quadraticCurveTo(11,-12,9,-8);c.stroke();c.strokeStyle='#081008';
 if(id==='orbit')poly(c,[[-1.5,-27],[1.5,-27],[1,-37],[-1,-37]],'#d8dee8');
 if(id==='lava')mpoly(c,[[-5,-25],[-12,-35],[-7,-24]],'#d8c8a8');
 if(id==='nebula')mpoly(c,[[-6,-24],[-15,-33],[-8,-19]],sk);
 if(id==='ice')mpoly(c,[[-4,-26],[-9,-37],[-1,-27]],'#dff6ff');
 if(heavy&&id!=='lava'&&id!=='ice')poly(c,[[-1,-28],[1,-28],[0,-35]],spk);
 c.globalCompositeOperation='lighter';
 if(id==='lava'){c.strokeStyle=s.fl;c.lineWidth=1.3;c.beginPath();c.moveTo(-7,-12);c.lineTo(-2,-6);c.lineTo(-5,0);c.moveTo(7,-12);c.lineTo(3,-5);c.stroke();}
 if(id==='orbit')glowDot(c,0,-37,3,s.meye);
 const ex=Math.sin(t*2.5+(e.phase||0))*4.5;glowDot(c,ex,-19.7,6,s.meye);
 c.restore();
}
/* ---------- BOSSES (one per sector) ---------- */
function bossCols(b){const h=b.hue||0;return{col:`hsl(${h},45%,38%)`,dk:`hsl(${h},45%,17%)`,lt:`hsl(${h},40%,60%)`};}
function bossTitan(c,b,t){const {col,dk,lt}=bossCols(b),eye=b.rage?'#ff2020':'#ff3a3a';
 c.globalCompositeOperation='lighter';for(const x of[-30,-10,10,30])flame(c,x,-44,6,-24-Math.sin(t*40+x)*5,'#ff7a3c');c.globalCompositeOperation='source-over';
 for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);
  poly(c,[[-30,-46],[-40,-46],[-40,-76],[-30,-76]],'#3b4250');poly(c,[[-29,-78],[-41,-78],[-41,-72],[-29,-72]],lt);
  poly(c,[[-30,-38],[-64,-40],[-74,-18],[-66,0],[-40,-6]],col);poly(c,[[-48,-40],[-64,-40],[-70,-26],[-52,-26]],lt);
  poly(c,[[-60,-40],[-66,-58],[-56,-42]],'#c9c9c9');poly(c,[[-70,-26],[-86,-30],[-72,-18]],'#c9c9c9');
  const sw=Math.sin(t*1.4+s)*3;
  poly(c,[[-50,-4],[-66,-2],[-68,30+sw],[-52,30+sw]],dk);poly(c,[[-53,28+sw],[-67,28+sw],[-67,40+sw],[-53,40+sw]],col);
  for(let i=0;i<3;i++)poly(c,[[-65+i*4.3,40+sw],[-62+i*4.3,40+sw],[-62+i*4.3,64+sw],[-65+i*4.3,64+sw]],i===Math.floor(t*20)%3?'#7a8394':'#4a5262');
  c.globalCompositeOperation='lighter';glowDot(c,-60,66+sw,6+Math.sin(t*12)*2,'#ffb040');c.globalCompositeOperation='source-over';
  c.restore();}
 poly(c,[[-36,-42],[36,-42],[48,-10],[34,30],[-34,30],[-48,-10]],col);
 poly(c,[[-26,-36],[26,-36],[34,-12],[24,12],[-24,12],[-34,-12]],dk);
 poly(c,[[-34,30],[34,30],[28,48],[10,54],[-10,54],[-28,48]],lt);
 for(let i=-2;i<=2;i++)poly(c,[[i*11-3,34],[i*11+3,34],[i*11+2,48],[i*11-2,48]],'#222',false);
 c.beginPath();c.arc(0,-8,13,0,TAU);c.fillStyle='#090a10';c.fill();c.stroke();
 c.save();c.globalCompositeOperation='lighter';glowDot(c,0,-8,15+Math.sin(t*6)*3,b.rage?'#ff3020':'#ffb030');c.restore();
 poly(c,[[-12,-58],[12,-58],[15,-44],[0,-38],[-15,-44]],col);
 mpoly(c,[[-6,-58],[-22,-76],[-18,-78],[-3,-60]],'#ffcc33');
 poly(c,[[-10,-53],[10,-53],[10,-47],[-10,-47]],'#090a10');
 c.save();c.globalCompositeOperation='lighter';glowDot(c,Math.sin(t*2)*6,-50,7,eye);c.restore();}
function bossFortress(c,b,t){const {col,dk,lt}=bossCols(b);
 c.save();c.rotate(t*0.5);
 c.lineWidth=10;c.strokeStyle=dk;c.beginPath();c.arc(0,0,66,0,TAU);c.stroke();
 c.lineWidth=2;c.strokeStyle=lt;c.beginPath();c.arc(0,0,72,0,TAU);c.stroke();c.lineWidth=1.5;c.strokeStyle='#05060c';
 for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8);c.translate(0,-66);poly(c,[[-7,-6],[7,-6],[9,6],[-9,6]],col);poly(c,[[-2,-15],[2,-15],[2,-5],[-2,-5]],'#3b4250');
  c.globalCompositeOperation='lighter';glowDot(c,0,1,4,i%2?'#3ad8ff':'#ff3a5a');c.restore();}
 c.restore();
 c.save();c.rotate(-t*0.3);for(let i=0;i<6;i++){c.save();c.rotate(i*TAU/6);poly(c,[[-8,-40],[8,-40],[0,-60]],lt);c.restore();}c.restore();
 c.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+TAU/12;c.lineTo(Math.cos(a)*46,Math.sin(a)*46);}c.closePath();c.fillStyle=col;c.fill();c.stroke();
 c.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+TAU/12;c.lineTo(Math.cos(a)*34,Math.sin(a)*34);}c.closePath();c.fillStyle=dk;c.fill();c.stroke();
 const a=P?Math.atan2(P.y-b.y,P.x-b.x):Math.PI/2;
 c.beginPath();c.arc(0,0,22,0,TAU);c.fillStyle='#e8ecf4';c.fill();c.stroke();
 c.beginPath();c.arc(Math.cos(a)*9,Math.sin(a)*9,11,0,TAU);c.fillStyle='#090a10';c.fill();
 c.save();c.globalCompositeOperation='lighter';glowDot(c,Math.cos(a)*9,Math.sin(a)*9,12+Math.sin(t*8)*2,b.rage?'#ff2020':'#3ad8ff');
 if(b.lz)glowDot(c,0,20,30+Math.sin(t*30)*6,'#ff2a6a');c.restore();}
function bossWorm(c,b,t){const {col,dk,lt}=bossCols(b);
 for(let i=4;i>=1;i--){const y=-28-i*18,x=Math.sin(t*2-i*0.7)*4*i,r=40-i*5;c.beginPath();c.ellipse(x,y,r,r*0.6,0,0,TAU);c.fillStyle=i%2?col:dk;c.fill();c.stroke();
  for(const k of[-1,1])poly(c,[[x+k*r*0.7,y-4],[x+k*(r+11),y-11],[x+k*r*0.8,y+4]],'#e0c890');}
 const op=0.25+Math.sin(t*3)*0.15+(b.pat===4?0.25:0);
 for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);c.translate(-30,20);c.rotate(-op);
  poly(c,[[0,-8],[-14,-4],[-22,20],[-12,48],[-4,40],[-8,18],[4,6]],lt);poly(c,[[-12,48],[-6,62],[-4,40]],'#f0e0c0');c.restore();}
 c.beginPath();c.ellipse(0,4,46,40,0,0,TAU);c.fillStyle=col;c.fill();c.stroke();
 c.beginPath();c.ellipse(0,-12,40,22,0,Math.PI,0);c.closePath();c.fillStyle=dk;c.fill();c.stroke();
 for(let i=-2;i<=2;i++)poly(c,[[i*14-4,-30],[i*14+4,-30],[i*14,-42]],'#e0c890');
 c.beginPath();c.arc(0,14,22,0,TAU);c.fillStyle='#160806';c.fill();c.stroke();
 c.save();c.globalCompositeOperation='lighter';glowDot(c,0,14,18+Math.sin(t*7)*3,b.rage?'#ff3010':'#ff8a20');c.restore();
 for(let i=0;i<12;i++){const a=i*TAU/12+t*0.5;poly(c,[[Math.cos(a-.18)*22,14+Math.sin(a-.18)*22],[Math.cos(a)*12,14+Math.sin(a)*12],[Math.cos(a+.18)*22,14+Math.sin(a+.18)*22]],'#f0e6d0');}
 c.save();c.globalCompositeOperation='lighter';for(const [x,y] of[[-26,-8],[26,-8],[-15,-17],[15,-17]])glowDot(c,x,y,6,'#ff2a2a');c.restore();}
function bossKraken(c,b,t){const {col,dk,lt}=bossCols(b),ec=b.rage?'#ff3a3a':'#5af0ff';
 c.lineCap='round';
 for(let i=0;i<8;i++){const x0=(i-3.5)*11,sw=Math.sin(t*2.4+i)*16,len=70+(i%3)*12,tx=x0*1.9+sw*0.6,ty=10+len;
  c.strokeStyle=dk;c.lineWidth=12-Math.abs(i-3.5);c.beginPath();c.moveTo(x0,10);c.bezierCurveTo(x0+sw,30,x0*1.6-sw,50,tx,ty);c.stroke();
  c.strokeStyle=lt;c.lineWidth=3;c.stroke();poly(c,[[tx,ty+11],[tx-5,ty],[tx,ty-6],[tx+5,ty]],'#dff6ff');}
 c.lineCap='butt';c.lineWidth=1.5;c.strokeStyle='#05060c';
 c.beginPath();c.moveTo(0,-80);c.bezierCurveTo(40,-62,50,-10,40,18);c.quadraticCurveTo(0,30,-40,18);c.bezierCurveTo(-50,-10,-40,-62,0,-80);c.closePath();c.fillStyle=col;c.fill();c.stroke();
 c.beginPath();c.moveTo(0,-70);c.bezierCurveTo(24,-56,30,-20,22,6);c.lineTo(-22,6);c.bezierCurveTo(-30,-20,-24,-56,0,-70);c.fillStyle=dk;c.fill();
 for(const [x,y,z] of[[-18,-44,11],[14,-52,13],[0,-64,10],[22,-26,9],[-24,-20,9]])poly(c,[[x,y-z],[x+z*0.4,y],[x,y+z*0.4],[x-z*0.4,y]],'#e6f8ff');
 for(const s of[-1,1]){c.beginPath();c.ellipse(s*20,4,11,8,0,0,TAU);c.fillStyle='#e8f6ff';c.fill();c.stroke();c.beginPath();c.ellipse(s*20,4,3,7,0,0,TAU);c.fillStyle='#090a10';c.fill();}
 c.save();c.globalCompositeOperation='lighter';glowDot(c,-20,4,11,ec);glowDot(c,20,4,11,ec);c.restore();}
function bossDragon(c,b,t){const {col,dk,lt}=bossCols(b),f=Math.sin(t*2)*4;
 for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);
  poly(c,[[-20,-20],[-50,-62+f],[-92,-58+f],[-80,-36+f],[-98,-18+f],[-76,-10+f],[-86,10+f],[-52,0],[-24,8]],dk);
  c.strokeStyle=lt;c.lineWidth=3;c.beginPath();for(const [x,y] of[[-50,-62],[-92,-58],[-98,-18],[-86,10]]){c.moveTo(-22,-12);c.lineTo(x,y+f);}c.stroke();c.lineWidth=1.5;c.strokeStyle='#05060c';
  c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,110,20,.75)';c.lineWidth=1.4;c.beginPath();c.moveTo(-40,-30);c.lineTo(-60,-34);c.lineTo(-70,-20);c.moveTo(-50,-8);c.lineTo(-66,0);c.stroke();
  c.restore();}
 poly(c,[[-30,-40],[30,-40],[40,-6],[22,26],[-22,26],[-40,-6]],col);
 for(let i=0;i<4;i++)poly(c,[[-14,-32+i*12],[14,-32+i*12],[10,-24+i*12],[-10,-24+i*12]],lt);
 const jaw=b.pat===4?8+Math.sin(t*20)*2:2;
 poly(c,[[-14,44+jaw],[14,44+jaw],[8,64+jaw],[-8,64+jaw]],dk);
 poly(c,[[-24,14],[24,14],[18,44],[8,56],[-8,56],[-18,44]],col);
 c.save();c.globalCompositeOperation='lighter';glowDot(c,0,56+jaw/2,10+jaw*1.6,b.rage?'#ff2010':'#ff7a10');c.restore();
 mpoly(c,[[-14,14],[-26,-6],[-42,-22],[-30,0],[-20,16]],'#d8c8a8');mpoly(c,[[-20,28],[-36,26],[-22,34]],'#d8c8a8');
 c.save();c.globalCompositeOperation='lighter';for(const s of[-1,1]){c.fillStyle='#ffd040';c.beginPath();c.moveTo(s*7,27);c.lineTo(s*18,22);c.lineTo(s*16,31);c.closePath();c.fill();glowDot(c,s*13,27,7,'#ff7a10');}
 c.strokeStyle='rgba(255,100,20,.85)';c.lineWidth=1.5;c.beginPath();c.moveTo(-20,-30);c.lineTo(-8,-14);c.lineTo(-14,4);c.moveTo(20,-28);c.lineTo(10,-10);c.lineTo(16,6);c.stroke();c.restore();}
function bossEmpress(c,b,t){const {col,dk,lt}=bossCols(b),ec=b.rage?'#ff2020':'#ff4ad8';
 c.save();c.rotate(t*0.4);for(let i=0;i<10;i++){c.save();c.rotate(i*TAU/10);poly(c,[[-4,-46],[4,-46],[2,-82],[0,-92],[-2,-82]],i%2?lt:'#e8d0ff');c.restore();}c.restore();
 c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(200,120,255,.6)';c.lineWidth=3;c.beginPath();c.arc(0,-6,50,0,TAU);c.stroke();c.restore();
 poly(c,[[-22,0],[22,0],[46,56],[30,50],[22,72],[8,58],[0,80],[-8,58],[-22,72],[-30,50],[-46,56]],dk);
 poly(c,[[-14,0],[14,0],[26,40],[0,50],[-26,40]],col);
 for(let s=-1;s<=1;s+=2){c.save();c.scale(s,1);poly(c,[[-16,-14],[-34,-8],[-46,14],[-40,18],[-28,2],[-14,-2]],col);c.restore();
  c.save();c.globalCompositeOperation='lighter';glowDot(c,s*44,18,9+Math.sin(t*6+s)*3,ec);c.restore();}
 poly(c,[[-16,-30],[16,-30],[14,2],[-14,2]],col);poly(c,[[-8,-24],[8,-24],[6,-6],[-6,-6]],lt);
 c.save();c.globalCompositeOperation='lighter';glowDot(c,0,-14,8,'#5affd8');c.restore();
 c.beginPath();c.ellipse(0,-42,13,15,0,0,TAU);c.fillStyle='#e8e0f4';c.fill();c.stroke();
 for(let i=-2;i<=2;i++)poly(c,[[i*6-3,-54],[i*6+3,-54],[i*6,-68-(2-Math.abs(i))*6]],'#c06bff');
 c.save();c.globalCompositeOperation='lighter';glowDot(c,-5,-43,5,ec);glowDot(c,5,-43,5,ec);glowDot(c,0,-50,4,ec);
 if(b.lz)glowDot(c,0,20,30+Math.sin(t*30)*6,'#ff2a6a');c.restore();}
function drawBoss(c,b,t){
 c.save();c.scale(1.15,1.15);c.lineWidth=1.5;c.strokeStyle='#05060c';c.lineJoin='round';
 if(b.rage){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.3+Math.sin(t*10)*.12;glowDot(c,0,0,115,'#ff2020');c.restore();}
 (BOSSDRAW[b.kind]||bossTitan)(c,b,t);
 c.restore();
}
