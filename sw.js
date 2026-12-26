const SHELL="koen-shell-2026-12-26-v1.216.1";
const FILES=["./","index.html","app.js","audio/index.js","audio/index-en.js","audio/index-bn.js","audio/index-hi.js","audio/index-lo.js","audio/index-mn.js","audio/index-my.js","audio/index-ne.js","audio/index-uz.js","audio/index-vi.js","audio/index-zh.js","manifest.webmanifest","icon.svg","data/K2.json","data/K1.json","data/K6.json","data/K7.json","data/LS.json","data/TP.json","data/K4.json","data/K5.json","data/K3.json","data/JB.json","data/KR.json","data/HP.json"];
/* v1.30.7: the app registers sw.js?lang=<code>, so the lessons of the student's own language are kept for offline use too, not only the English ones.
   v1.180.1 (RYU 2026-12-18): push(...list) — push(list) added ONE bad address and no language file was ever kept at install */
const LG=new URL(location).searchParams.get("lang");if(["bn","hi","lo","mn","my","ne","uz","vi","zh"].includes(LG))FILES.push(...["K2","K1","K6","K7","LS","TP","K4","K5","K3","JB","KR","HP"].map(a=>"data/"+LG+"/"+a+".json"));
/* v1.37.4 (RYU 2026-11-30): the intro sample's meaning clips (audio/sample/<lang>.mp3, 8 files, ~40 KB) are kept at install, so the sample works offline in every language */
const SAMPLES=["bn","en","hi","lo","mn","my","ne","uz","vi","zh"];
/* v1.38.3 (RYU 2026-11-30, as SpeakWorld v1.3.8): Cloudflare answers index.html with a redirect to ./, so the copy saved at install was a
   "redirected" response, and a browser refuses to open a page from one ("연결할 수 없습니다" when the app was opened offline or on a very slow
   network right after it was installed). Saved and served copies are now plain ones. */
const clean=r=>r&&r.redirected?r.blob().then(b=>new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})):r;
self.addEventListener("install",e=>{e.waitUntil(caches.open(SHELL).then(c=>Promise.all(FILES.map(f=>fetch(new Request(f,{cache:"reload"})).then(clean).then(r=>{if(r.ok)return c.put(f,r)}).catch(()=>{}))
  .concat(SAMPLES.map(l=>fetch("audio/sample/"+l+".mp3",{cache:"reload"}).then(r=>r.ok?r.arrayBuffer().then(b=>aput(l,b)):0).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("koen-shell-")&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* Audio clips are kept in IndexedDB ("koen-audio" / store "c", key = clip name), not CacheStorage: with thousands of entries iPhone is slow to open CacheStorage (lesson from the Lao app). */
let _db;const ADB=()=>_db||(_db=new Promise((res,rej)=>{const r=indexedDB.open("koen-audio",1);r.onupgradeneeded=()=>r.result.createObjectStore("c");r.onsuccess=()=>res(r.result);r.onerror=()=>{_db=null;rej(r.error)}}));
const aget=k=>ADB().then(db=>new Promise(res=>{const q=db.transaction("c").objectStore("c").get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})).catch(()=>null);
const aput=(k,v)=>ADB().then(db=>new Promise(res=>{const tx=db.transaction("c","readwrite");tx.objectStore("c").put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)})).catch(()=>false);
const mp3=b=>new Response(b,{headers:{"Content-Type":"audio/mpeg","Content-Length":String(b.byteLength)}});
/* v1.33.28 (RYU 2026-11-29, as SpeakWorld v0.11.2): pictures, Google fonts and files whose address carries the version (app.js?v=…) are shown
   from the phone at once; pictures and fonts are fetched again quietly behind, so a changed one shows on the next visit.
   The page itself and the lesson data stay network first (below), so updates still show right away. */
const swr=(e,cn)=>{const c=caches.open(cn),m=c.then(x=>x.match(e.request)).catch(()=>null);
  const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==="opaque")){const cl=r.clone();return c.then(x=>x.put(e.request,cl)).catch(()=>{}).then(()=>r)}return r});
  e.respondWith(m.then(h=>h||net));e.waitUntil(net.catch(()=>{}))};
/* app files: network first so updates show right away; when offline, answer from the cache */
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){swr(e,"koen-font");return}
  if(u.origin!==location.origin)return;
  if(/\.(png|jpe?g|webp|svg|gif|ico|woff2)$/i.test(u.pathname)&&!u.pathname.includes("/audio/")){swr(e,"koen-img");return}
  if(/[?&]v=/.test(u.search)&&!e.request.mode.startsWith("nav")){e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(caches.open(SHELL).then(c=>c.put(e.request,cl)).catch(()=>{}))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||Response.error()))));return}
  if(u.pathname.includes("/book/"))return;   /* 교재 PDF (v1.214.0): big files, straight from the network, never kept in the shell cache */
  if(u.pathname.includes("/audio/p/"))return;   /* lesson packs: the app keeps them in IndexedDB itself (v0.5) */
  if(u.pathname.includes("/audio/")&&u.pathname.endsWith(".mp3")){const k=u.pathname.split("/").pop().slice(0,-4);
    e.respondWith(aget(k).then(b=>b?mp3(b):fetch(e.request.url).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(cl.arrayBuffer().then(b=>aput(k,b)).catch(()=>{}))}return r})));return}
  /* v1.31.30 (RYU 2026-11-28: the app sometimes froze on "Loading…"): a slow network no longer holds the page; after 5 s the saved copy
     is used, and a script or data file is never answered with the page itself (that stopped app.js from running) */
  const nav=e.request.mode==="navigate",key=nav?"index.html":e.request;
  const saved=()=>caches.match(key,{ignoreSearch:true}).then(m=>m||(nav?caches.match("index.html",{ignoreSearch:true}):null)).then(clean);
  const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const cl=r.clone();e.waitUntil(caches.open(SHELL).then(c=>c.put(key,cl)).catch(()=>{}))}return r});
  e.respondWith(new Promise(res=>{let done=false;const give=r=>{if(!done&&r){done=true;res(r)}};
    net.then(give,()=>saved().then(m=>{if(m)give(m);else if(!done){done=true;res(Response.error())}}));
    setTimeout(()=>{if(!done)saved().then(give)},5000)}))});
