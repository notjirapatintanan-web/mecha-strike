/* MECHA STRIKE service worker: network-first for the game files (so updates show at once),
   cache fallback when offline. Requests to other hosts (Supabase, fonts) are not touched. */
const CACHE='mecha-strike-v8';
const CORE=['./','index.html','css/style.css','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
 'js/vendor/supabase.js','js/core.js','js/mechs.js','js/parts.js','js/draw.js','js/audio.js','js/stages.js','js/state.js',
 'js/enemies.js','js/skills.js','js/update.js','js/render.js','js/ui.js','js/ency.js','js/input.js','js/online.js',
 'js/settings.js','js/feel.js','js/missions.js','js/rewards.js','js/progress.js','js/anticheat.js','js/social.js','js/coop.js','js/main.js','data/mobile_suits.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>null)))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==self.location.origin)return;
 e.respondWith((async()=>{
  const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),4000);
  try{const res=await fetch(r,{signal:ctl.signal});clearTimeout(to);
   if(res&&res.ok){const c=await caches.open(CACHE);c.put(r,res.clone());}return res;}
  catch(err){clearTimeout(to);const hit=await caches.match(r,{ignoreSearch:true});if(hit)return hit;
   if(r.mode==='navigate'){const idx=await caches.match('index.html');if(idx)return idx;}throw err;}
 })());
});
