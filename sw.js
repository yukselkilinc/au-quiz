// Offline cache. Bump VERSION whenever any file changes; bump IMAGES only when pictures change.
const VERSION='au-quiz-v9',IMAGES='au-quiz-img-4';
const ABBR='NSW VIC QLD SA WA TAS NT ACT JBT NF CX CC'.split(' ');
const CITYFLAGS=['Melbourne.webp','Brisbane.webp','Adelaide.webp','Perth.webp','Sydney.webp','Cairns.webp','Canberra.svg','Hobart.webp'];
const FLAGS='NSW VIC QLD SA WA TAS NT ACT NF CX CC'.split(' ');
const SHELL=['./','index.html','style.css','app.js','data.js','scene.js','flags/AU.svg','fonts/overpass-latin-700-normal.woff2','fonts/overpass-latin-900-normal.woff2','fonts/pacifico-latin-400-normal.woff2','manifest.webmanifest','icons/icon-180-v1.png','icons/icon-192-v1.png','icons/icon-512-v1.png'];
const SMALL=[...FLAGS.map(a=>`flags/${a}.svg`),...ABBR.map(a=>`plates/${a}.webp`),...CITYFLAGS.map(f=>`cityflags/${f}`)];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  await (await caches.open(VERSION)).addAll(SHELL.map(f=>new Request(f,{cache:'reload'})));
  const img=await caches.open(IMAGES);
  await Promise.all(SMALL.map(async f=>{if(!await img.match(f))await img.add(f)}));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('au-quiz-')&&x!==VERSION&&x!==IMAGES).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const hit=await caches.match(e.request,{ignoreSearch:true});
    if(hit)return hit;
    const res=await fetch(e.request);
    if(res.ok&&/\/(flags|plates|cityflags)\//.test(e.request.url)){const copy=res.clone();e.waitUntil(caches.open(IMAGES).then(c=>c.put(e.request,copy)))}
    return res;
  })());
});
