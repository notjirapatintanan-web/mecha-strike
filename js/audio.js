"use strict";
/* ================== AUDIO (dark cinematic engine) ================== */
let AC=null,noiseBuf=null,lastShotSnd=0,MB=null;const sndT={};
function makeImpulse(sec,decay){const r=AC.sampleRate,len=Math.floor(r*sec),b=AC.createBuffer(2,len,r);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay);}return b;}
function distCurve(k){const n=2048,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(1+k)*x/(1+k*Math.abs(x));}return c;}
function initAudio(){
 if(!AC){try{
  AC=new(window.AudioContext||window.webkitAudioContext)();
  noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=7;comp.attack.value=0.003;comp.release.value=0.22;
  const master=AC.createGain();master.gain.value=save.muted?0:0.95;comp.connect(master);master.connect(AC.destination);
  const sfxV=AC.createGain();sfxV.gain.value=CFG.sfx;sfxV.connect(comp);const sfxB=AC.createGain();sfxB.connect(sfxV);
  const rev=AC.createConvolver();rev.buffer=makeImpulse(3.2,2.4);const revLP=AC.createBiquadFilter();revLP.type='lowpass';revLP.frequency.value=2400;
  const revG=AC.createGain();revG.gain.value=0.6;rev.connect(revLP);revLP.connect(revG);revG.connect(comp);const sfxR=AC.createGain();sfxR.gain.value=CFG.sfx;sfxR.connect(rev);
  const dist=AC.createWaveShaper();dist.curve=distCurve(22);dist.oversample='2x';const distG=AC.createGain();distG.gain.value=0.55;dist.connect(distG);distG.connect(sfxB);
  const duck=AC.createGain();duck.connect(comp);
  const musV=AC.createGain();musV.gain.value=CFG.mus;musV.connect(duck);
  const mus=AC.createGain();mus.gain.value=0;mus.connect(musV);
  const musRev=AC.createGain();musRev.gain.value=0.5;musV.connect(musRev);musRev.connect(rev);
  const mdist=AC.createWaveShaper();mdist.curve=distCurve(14);const mdG=AC.createGain();mdG.gain.value=0.5;mdist.connect(mdG);mdG.connect(mus);
  MB={comp,master,sfx:sfxB,rev,dist,duck,mus,mdist,sfxV,sfxR,musV};
 }catch(e){AC=null;}}
 if(AC&&AC.state==='suspended')AC.resume();
}
function applyVol(){if(!MB)return;const n=AC.currentTime;MB.sfxV.gain.setTargetAtTime(CFG.sfx,n,0.05);MB.sfxR.gain.setTargetAtTime(CFG.sfx,n,0.05);MB.musV.gain.setTargetAtTime(CFG.mus,n,0.05);}
function applyMute(){if(!MB)return;MB.master.gain.setTargetAtTime(save.muted?0:0.95,AC.currentTime,0.05);}
/* one voice: oscillator or noise -> optional filter -> envelope -> bus (+reverb send) */
function V(o){
 const t=(o.at||AC.currentTime)+(o.delay||0),dur=o.dur,g=AC.createGain();let src;
 if(o.noise){src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;src.playbackRate.value=o.rate||1;}
 else{src=AC.createOscillator();src.type=o.type||'sine';src.frequency.setValueAtTime(o.f0,t);
  if(o.f1&&o.f1!==o.f0)src.frequency.exponentialRampToValueAtTime(Math.max(15,o.f1),t+(o.glide||dur));if(o.det)src.detune.value=o.det;}
 let node=src;
 if(o.filt){const F=o.filt,f=AC.createBiquadFilter();f.type=F.type||'lowpass';f.Q.value=F.q||0.8;f.frequency.setValueAtTime(F.f0,t);
  if(F.f1)f.frequency.exponentialRampToValueAtTime(Math.max(20,F.f1),t+(F.t||dur));node.connect(f);node=f;}
 node.connect(g);const atk=o.atk||0.004,v=Math.max(0.0002,o.vol);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+atk);
 if(o.hold)g.gain.setValueAtTime(v,t+atk+o.hold);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 let out=g;if(o.pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=o.pan;g.connect(p);out=p;}
 if(o.mus)out.connect(o.dist?MB.mdist:MB.mus);
 else{out.connect(o.dist?MB.dist:MB.sfx);if(o.rev){const s=AC.createGain();s.gain.value=o.rev;out.connect(s);s.connect(MB.sfxR);}}
 if(o.noise)src.start(t,Math.random()*1.5);else src.start(t);src.stop(t+dur+0.05);
}
function duck(to,rec){if(!MB)return;const n=AC.currentTime,g=MB.duck.gain;g.cancelScheduledValues(n);g.setTargetAtTime(to,n,0.02);g.setTargetAtTime(1,n+0.15,rec/3);}
function thr(n,ms){const now=performance.now();if(now-(sndT[n]||0)<ms)return true;sndT[n]=now;return false;}
function crackle(n,from,to,vol){for(let i=0;i<n;i++)V({noise:1,dur:rand(0.02,0.06),vol:vol*rand(0.5,1),delay:rand(from,to),filt:{type:'bandpass',f0:rand(1500,5000),q:3},pan:rand(-0.6,0.6),rev:0.3});}
function impact(k,delay=0){ // cinematic hit: sub drop + dirty blast + reverb tail
 V({type:'sine',f0:90*k,f1:24,dur:1.9,vol:0.95,glide:1.3,delay});
 V({type:'sawtooth',f0:55*k,f1:28,dur:1.3,vol:0.3,filt:{f0:500,f1:60},dist:1,delay});
 V({noise:1,dur:2.2,vol:0.65,filt:{f0:4500,f1:60,t:1.9},dist:1,rev:0.9,delay});
 V({noise:1,dur:3,vol:0.35,filt:{f0:260,f1:40},rev:0.6,delay:delay+0.05});
}
function darkChord(delay,dur,vol){ // ominous choir-ish stack (A phrygian)
 for(const [f,d] of [[110,-9],[110,9],[130.8,-6],[164.8,7],[220,-4],[233.1,5]])
  V({type:'sawtooth',f0:f,dur,vol,det:d,atk:0.12,filt:{f0:500,f1:1500,t:dur*0.5,q:1.5},rev:0.95,delay,pan:d>0?0.35:-0.35});
}
function sfx(n){
 if(!AC||!MB||save.muted)return;
 const k=rand(0.88,1.12);
 try{switch(n){
 case 'shot':{const now=performance.now();if(now-lastShotSnd<75)return;lastShotSnd=now;
  V({type:'square',f0:460*k,f1:130,dur:0.07,vol:0.03,filt:{f0:1800,f1:300}});V({noise:1,dur:0.035,vol:0.025,filt:{type:'highpass',f0:3500}});break;}
 case 'hit':if(thr(n,40))return;V({type:'triangle',f0:380*k,f1:120,dur:0.07,vol:0.07});V({noise:1,dur:0.05,vol:0.05,filt:{type:'bandpass',f0:2600,q:2.5}});break;
 case 'boom':if(thr(n,38))return;
  V({type:'sine',f0:120*k,f1:30,dur:0.55,vol:0.6,glide:0.4});
  V({noise:1,dur:0.6,vol:0.42,filt:{f0:2800*k,f1:80},dist:1,rev:0.4,pan:rand(-0.3,0.3)});
  V({type:'sawtooth',f0:70*k,f1:30,dur:0.3,vol:0.12,filt:{f0:300},dist:1});
  crackle(3,0.04,0.3,0.07);break;
 case 'bigboom':if(thr(n,120))return;
  impact(k);V({noise:1,dur:1.2,vol:0.45,filt:{f0:2000,f1:70},dist:1,rev:0.7,delay:0.14});
  crackle(10,0.15,1.4,0.1);duck(0.25,1.8);break;
 case 'hurt':
  V({type:'sine',f0:170,f1:38,dur:0.45,vol:0.7});V({noise:1,dur:0.3,vol:0.35,filt:{type:'bandpass',f0:900,q:1.2},dist:1});
  V({type:'square',f0:95,f1:45,dur:0.3,vol:0.15,dist:1});V({type:'sine',f0:2400,f1:2300,dur:0.5,vol:0.02,rev:0.5});duck(0.45,0.8);break;
 case 'coin':if(thr(n,45))return;V({type:'triangle',f0:1318,dur:0.07,vol:0.05});V({type:'triangle',f0:1976,dur:0.14,vol:0.04,delay:0.05,rev:0.25});break;
 case 'power':[220,262,330,440,523].forEach((f,i)=>{V({type:'sawtooth',f0:f,dur:0.22,vol:0.05,delay:i*0.055,filt:{f0:2200,f1:600},rev:0.45});});
  V({type:'sine',f0:60,f1:110,dur:0.4,vol:0.3});break;
 case 'burst': // FULL BURST impact (after cut-in)
  if(thr(n,180))return;impact(1);darkChord(0.02,2.6,0.05);V({noise:1,dur:2.4,vol:0.12,filt:{type:'highpass',f0:6000},rev:0.9,atk:0.02});
  V({type:'sine',f0:1760,f1:440,dur:1.4,vol:0.04,rev:0.9});duck(0.15,2.4);break;
 case 'cutin': // 1.1 s riser into the ultimate
  for(const [f,d] of [[55,-12],[55,12],[82.4,-8],[110,8]])V({type:'sawtooth',f0:f,f1:f*4,glide:1.1,dur:1.15,vol:0.09,det:d,atk:0.85,filt:{f0:180,f1:5000,t:1.1,q:4},dist:1,rev:0.5,pan:d>0?0.4:-0.4});
  V({noise:1,dur:1.12,vol:0.4,atk:1.0,filt:{type:'highpass',f0:700,f1:3000},rev:0.6});
  V({type:'sine',f0:55,f1:40,dur:0.35,vol:0.7});V({type:'sine',f0:55,f1:40,dur:0.35,vol:0.6,delay:0.5});
  V({type:'square',f0:880,f1:1760,dur:0.25,vol:0.04,delay:0.02,rev:0.6});duck(0.2,1.6);break;
 case 'warn': // boss / mini-boss: cinematic BRAAAM + alarm
  for(let r=0;r<2;r++){for(const [f,d] of [[41.2,-10],[41.2,10],[61.7,0],[82.4,-6],[98,6]])
    V({type:'sawtooth',f0:f,dur:1.5,vol:0.1,det:d,atk:0.05,hold:0.6,filt:{f0:180,f1:1400,t:0.5,q:2},dist:1,rev:0.8,delay:r*1.15});
   V({type:'sine',f0:48,f1:38,dur:1.4,vol:0.6,delay:r*1.15});}
  for(let i=0;i<4;i++)V({type:'square',f0:i%2?311:370,dur:0.22,vol:0.05,filt:{f0:1500},delay:2.35+i*0.25,rev:0.4});
  duck(0.3,2.5);break;
 case 'buy':[330,415,494,659].forEach((f,i)=>V({type:'triangle',f0:f,dur:0.25,vol:0.06,delay:i*0.07,rev:0.5}));V({type:'sine',f0:80,f1:120,dur:0.3,vol:0.25});break;
 case 'mega':if(thr(n,220))return;
  for(const d of[-14,0,14])V({type:'sawtooth',f0:55,dur:1.4,vol:0.12,det:d,atk:0.03,filt:{f0:220,f1:2600,t:0.25,q:3},dist:1,rev:0.5});
  V({type:'sine',f0:70,f1:38,dur:1.2,vol:0.6});V({noise:1,dur:1.3,vol:0.16,filt:{type:'highpass',f0:3000},rev:0.6});
  V({noise:1,dur:0.5,vol:0.35,filt:{f0:3000,f1:100},dist:1});duck(0.45,1.2);break;
 case 'slash':if(thr(n,60))return;V({noise:1,dur:0.22,vol:0.45,filt:{type:'bandpass',f0:900,f1:7000,q:3},rev:0.35,pan:rand(-0.5,0.5)});V({type:'triangle',f0:1100,f1:220,dur:0.14,vol:0.05});break;
 case 'od':
  for(const f of[110,165,220])V({type:'sawtooth',f0:f,f1:f*2,glide:0.35,dur:0.7,vol:0.07,filt:{f0:400,f1:4000,t:0.35},dist:1,rev:0.5});
  V({noise:1,dur:0.4,vol:0.25,atk:0.3,filt:{type:'highpass',f0:1500}});impact(1.2,0.35);break;
 case 'charge':V({type:'sawtooth',f0:70,f1:900,dur:0.95,vol:0.1,atk:0.5,filt:{f0:250,f1:4500,q:5},dist:1,rev:0.5});V({type:'sine',f0:40,f1:95,dur:0.95,vol:0.4,atk:0.7});
  V({type:'sine',f0:1200,f1:3200,dur:0.9,vol:0.025,atk:0.6,rev:0.6});break;
 case 'warp':V({noise:1,dur:2,vol:0.4,atk:1.2,filt:{f0:250,f1:7000,t:1.6,q:2},rev:0.6});V({type:'sawtooth',f0:40,f1:900,dur:1.9,vol:0.08,atk:1,filt:{f0:300,f1:3000},rev:0.5});
  impact(1,1.7);break;
 case 'zap':if(thr(n,50))return;V({noise:1,dur:0.16,vol:0.22,filt:{type:'highpass',f0:2500}});V({type:'square',f0:1300*k,f1:90,dur:0.16,vol:0.06,dist:1});crackle(3,0.01,0.12,0.08);break;
 case 'barrier':V({type:'sine',f0:140,f1:620,dur:0.7,vol:0.3,rev:0.7});V({type:'triangle',f0:310,f1:1250,dur:0.55,vol:0.08,rev:0.7});
  V({noise:1,dur:0.8,vol:0.07,atk:0.1,filt:{type:'bandpass',f0:6000,q:4},rev:0.9});break;
 case 'click':V({type:'sine',f0:620,f1:380,dur:0.06,vol:0.07});V({noise:1,dur:0.02,vol:0.03,filt:{type:'highpass',f0:4000}});break;
 }}catch(e){}
}
/* ---------- dark adaptive soundtrack (procedural) ---------- */
const MUS={next:0,step:0,tv:-1,bpm:116};
const mtof=m=>440*Math.pow(2,(m-69)/12);
const MROOT=[33,31,29,34,28,32,30,35,33,27,31,29],MPROG=[0,-4,-2,1];
function bgmUpdate(){
 if(!AC||!MB||AC.state!=='running')return;
 const mode=state==='play'?(boss||bossWarn>0?'boss':'act'):state==='pause'?'pause':'amb';
 const tv=mode==='pause'?0.08:mode==='amb'?0.3:mode==='boss'?0.3:0.26;
 if(MUS.tv!==tv){MUS.tv=tv;MB.mus.gain.setTargetAtTime(tv,AC.currentTime,0.8);}
 const spb=60/MUS.bpm/4;
 if(MUS.next<AC.currentTime)MUS.next=AC.currentTime+0.06;
 while(MUS.next<AC.currentTime+0.2){mStep(MUS.step,MUS.next,mode,spb);MUS.next+=spb;MUS.step=(MUS.step+1)%64;}
}
function mStep(s,t,mode,spb){
 const ti=Math.max(0,THEMES.indexOf(curTheme())),root=MROOT[ti%MROOT.length],bar=Math.floor(s/16)%4,i=s%16,b=root+MPROG[bar];
 const at=t,M={mus:1,at};
 if(i===0){ // dark pad every bar
  for(const [n,d] of [[b+12,-8],[b+15,8],[b+19,-5],[b+24,5]])V(Object.assign({type:'sawtooth',f0:mtof(n),dur:spb*17,vol:mode==='amb'||mode==='pause'?0.035:0.022,det:d,atk:spb*6,filt:{f0:380,f1:900,t:spb*8,q:1}},M));}
 if(mode==='amb'||mode==='pause'){
  if((i===0||i===3)&&bar%2===0)V(Object.assign({type:'sine',f0:mtof(b),f1:mtof(b)*0.7,dur:0.5,vol:0.4},M));
  if(i===8&&Math.random()<0.45){const n=b+36+[0,3,7,10,12][Math.floor(Math.random()*5)];V(Object.assign({type:'sine',f0:mtof(n),dur:2.2,vol:0.04,atk:0.01},M));}
  return;}
 const boss=mode==='boss';
 // kick
 if(i%4===0||(boss&&(i===10||i===14)))V(Object.assign({type:'sine',f0:160,f1:42,glide:0.12,dur:0.3,vol:0.7},M));
 // snare
 if(i===4||i===12||(boss&&bar===3&&i>=13)){V(Object.assign({noise:1,dur:0.18,vol:0.22,filt:{type:'bandpass',f0:1900,q:0.9}},M));V(Object.assign({type:'triangle',f0:220,f1:130,dur:0.09,vol:0.12},M));}
 // hats
 if(boss||i%2===0)V(Object.assign({noise:1,dur:i%4===2?0.09:0.03,vol:i%4===2?0.05:0.03,filt:{type:'highpass',f0:7500}},M));
 // bass
 const pat=boss?[1,1,0,1,1,0,1,1,1,1,0,1,1,0,1,1]:[1,0,1,1,1,0,1,0,1,0,1,1,1,0,1,1];
 if(pat[i]){const n=b+(i===14||(boss&&i===7)?12:0);V(Object.assign({type:'sawtooth',f0:mtof(n),dur:spb*0.95,vol:boss?0.15:0.13,filt:{f0:boss?900:600,f1:180,q:6},dist:boss?1:0},M));}
 // lead arp (bars 2-3) / boss dissonant stabs
 if(boss){if(i===0&&bar===0)for(const [n,d] of [[b-12,-10],[b-12,10],[b-5,0],[b,-6]])V(Object.assign({type:'sawtooth',f0:mtof(n+12),dur:spb*14,vol:0.07,det:d,atk:0.04,hold:spb*6,filt:{f0:200,f1:1600,t:spb*4,q:2},dist:1},M));
  if(i%8===6)V(Object.assign({type:'square',f0:mtof(b+25),dur:spb*1.6,vol:0.03,filt:{f0:2200}},M));}
 else if(bar>=2&&i%2===0){const arp=[0,3,7,12,15,12,7,3];V(Object.assign({type:'square',f0:mtof(b+24+arp[(i/2)%8]),dur:spb*1.5,vol:0.022,filt:{f0:1600,f1:500}},M));}
}
