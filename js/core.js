"use strict";
/* ================== SETUP ================== */
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const stageEl=document.getElementById('stage');
let W=450,H=800,S=1,DPR=1;
const TAU=Math.PI*2;
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const $=id=>document.getElementById(id);
/* device settings (not synced to the cloud) */
const CKEY='mechaStrikeGF_cfg_v1';
const LOWEND=(navigator.hardwareConcurrency||8)<=4;
let CFG={q:LOWEND?1:2,mus:0.8,sfx:1,vib:true,auto:true,dmg:true,shake:true,sens:1.25,tut:false,tips:{}};
try{const c=JSON.parse(localStorage.getItem(CKEY));if(c&&typeof c==='object')CFG=Object.assign(CFG,c);}catch(e){}
function saveCfg(){try{localStorage.setItem(CKEY,JSON.stringify(CFG))}catch(e){}}
function buzz(p){if(CFG.vib&&navigator.vibrate){try{navigator.vibrate(p)}catch(e){}}}
let hitStop=0;
const NOMECH=new Set(['base','wb','ency','missions','social','coop','settings']);

function resize(){
 const iw=window.innerWidth,ih=window.innerHeight;
 W=450;H=clamp(450*ih/iw,720,980);
 S=Math.min(iw/W,ih/H);
 DPR=Math.min([1,1.5,2][CFG.q]||2,window.devicePixelRatio||1);
 const cw=Math.floor(W*S),ch=Math.floor(H*S);
 cv.style.width=cw+'px';cv.style.height=ch+'px';
 stageEl.style.width=cw+'px';stageEl.style.height=ch+'px';
 cv.width=Math.floor(cw*DPR);cv.height=Math.floor(ch*DPR);
 makeStars();
 RF=Math.min(1.5,S*DPR);chunkCache={};bgTheme=null;
}

/* ================== SAVE ================== */
const SKEY='mechaStrikeGF_save_v1';
let save={coins:0,owned:['ax01'],sel:'ax01',best:0,muted:false};
try{const s=JSON.parse(localStorage.getItem(SKEY));if(s&&s.owned)save=Object.assign(save,s);}catch(e){}
if(!Array.isArray(save.parts))save.parts=[];if(!save.load||typeof save.load!=='object')save.load={};
function persist(){try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(e){}if(typeof pushCloud==='function')pushCloud();}
