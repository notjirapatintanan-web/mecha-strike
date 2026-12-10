"use strict";
/* ================== COMBAT FEEL: crits, damage numbers, hit-stop, armor break, graze ================== */
let lastCrit=false,graze=0,grazeFx=0,bossFxT=0,lastGrazeSnd=0;
const CRIT=0.08;
function critDmg(b){lastCrit=Math.random()<(P&&P.od>0?CRIT+0.07:CRIT);return lastCrit?b.dmg*2:b.dmg;}
function dmgPop(x,y,d){
 if(!CFG.dmg||!(d>0))return;
 if(!lastCrit&&texts.length>45)return;
 const v=Math.max(1,Math.round(d*10));
 texts.push(lastCrit?{x:x+rand(-8,8),y,txt:v+'!',col:'#ffd75a',size:18,life:0.7,pop:1}:{x:x+rand(-12,12),y,txt:''+v,col:'#e8f2ff',size:11,life:0.42});
}
function grazeSnd(){if(!AC||!MB||save.muted)return;const n=performance.now();if(n-lastGrazeSnd<70)return;lastGrazeSnd=n;
 V({type:'triangle',f0:1900,f1:2900,dur:0.06,vol:0.07,pan:clamp((P.x-W/2)/W,-.6,.6)});}
function grazePass(){
 if(!P||!P.alive||P.inv>0||P.bar>0)return;
 for(const b of eb){if(b.gz)continue;const dx=b.x-P.x,dy=b.y-P.y,rr=P.r+b.r+24;
  if(dx*dx+dy*dy<rr*rr){b.gz=1;graze++;grazeFx=0.3;score+=5*stage;P.sp=Math.min(100,P.sp+0.6*(P.m.spMul||1));
   parts.push({x:b.x,y:b.y,vx:dx*4,vy:dy*4,life:.25,max:.25,size:3,col:'#9ff6ff',kind:'spark'});
   grazeSnd();if(typeof track==='function')track('graze');}}
}
function armorBreak(){
 const b=boss,col=(b.col||'#8a96b0');
 for(let i=0;i<7;i++){const a=rand(0,TAU),s=rand(120,280);parts.push({x:b.x+rand(-50,50),y:b.y+rand(-30,30),vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,life:rand(.9,1.4),max:1.4,size:rand(7,12),col:i%2?col:'#5a6278',kind:'debris',rot:rand(0,6),vr:rand(-9,9)});}
 explode(b.x+rand(-40,40),b.y+rand(-20,30),1.8,'#ffb040');sfx('boom');
 shake=Math.max(shake,12);hitStop=Math.max(hitStop,0.07);buzz(45);
 addText(b.x,b.y-60,'ARMOR BREAK!','#ff9a4a',20);
}
function feelUpdate(dt){
 if(grazeFx>0)grazeFx-=dt;
 grazePass();
 if(boss&&!boss.wb&&boss.maxHp){
  const f=boss.hp/boss.maxHp,th=[0.75,0.5,0.25];boss._ab=boss._ab||0;
  if(boss._ab<3&&f<th[boss._ab]){boss._ab++;armorBreak();}
  if(f<0.5){bossFxT-=dt;if(bossFxT<=0){bossFxT=f<0.25?0.06:0.12;
   parts.push({x:boss.x+rand(-55,55),y:boss.y+rand(-30,30),vx:rand(-20,20),vy:rand(-60,-20),life:.8,max:.8,size:rand(5,9),col:'#3a3a44',kind:'smoke'});
   if(f<0.25&&Math.random()<.5)parts.push({x:boss.x+rand(-50,50),y:boss.y+rand(-25,25),vx:rand(-90,90),vy:rand(-90,30),life:.3,max:.3,size:3,col:'#ffcf6a',kind:'spark'});}}
 }
 const cap=[220,600,1400][CFG.q];if(parts.length>cap)parts.splice(0,parts.length-cap);
}
function drawFeelHUD(){
 if(!P||graze<=0)return;
 ctx.save();ctx.textAlign='right';ctx.font='700 9px "Orbitron","Kanit",sans-serif';
 ctx.fillStyle=grazeFx>0?'#ffffff':'#9ff6ff';ctx.globalAlpha=grazeFx>0?1:0.85;
 ctx.fillText('GRAZE '+graze,W-62,58);ctx.restore();
}
/* wrap game functions */
{
 const _update=update;update=function(dt){_update(dt);if(state==='play'&&P)feelUpdate(dt);};
 const _drawHUD=drawHUD;drawHUD=function(){_drawHUD();drawFeelHUD();};
 const _start=startGame;startGame=function(wb){graze=0;grazeFx=0;hitStop=0;_start(wb);};
 const _ke=killEnemy;killEnemy=function(e){_ke(e);if(e.type==='mini'){hitStop=Math.max(hitStop,0.12);buzz([40,30,60]);}else if(e.type==='heavy'||e.type==='bunker'||e.maxHp>12)hitStop=Math.max(hitStop,0.035);};
 const _kb=killBoss;killBoss=function(){_kb();hitStop=Math.max(hitStop,0.25);buzz([90,40,180]);};
 const _hp=hurtPlayer;hurtPlayer=function(d){const h=P?P.hp:0,s=P?P.shield:0;_hp(d);if(P&&(P.hp<h)){hitStop=Math.max(hitStop,0.07);buzz(P.hp<=0?[120,50,200]:70);}else if(P&&s>0&&P.shield<=0)buzz(35);};
 const _fb=fullBurst;fullBurst=function(){const had=!!cutin;_fb();if(!had&&cutin)buzz([30,40,30,40,120]);};
}
