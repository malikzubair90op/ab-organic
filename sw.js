const CACHE_NAME = "ab-organic-v2.1";

const PRECACHE_ASSETS = [
  "./",
  "./new.js",
  "./index.html",
  "./Monthly.html",
  "./new-entry.html",
  "./record.html",
  "./take.html",
  "./record.css",
  "./sync.js",
  "./record.js",
  "./sw-register.js",
  "./manifest.json",
  "./icon/edit.svg",
  "./icon/delet.svg",
  "./icon/record.png",
  "./icon/wheat.png",
  "./icon/main.png",
  "./icon/cul.png",
  "./icon/home.svg",
  "./icon/wallet.png",
  "./icon/row-per.png",
  "./icon/new.png",
  "./icon/total-en.png",
  "./icon/month.png",
  "./icon/search.svg",
  "./icon/calendar.svg",
  "./icon/lev.png",
  "./icon/hero.png",
  "./icon/wazan.png",
  "./icon/take.png",
  "./icon/icon-192.png"
];

self.addEventListener("install",(ins)=> {
  ins.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE_ASSETS);
    self.skipWaiting();
  
  })());  
  
});


self.addEventListener("activate", (act) => {
  act.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(
      keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key)));
    await self.clients.claim();
        
  } )());
});

self.addEventListener("fetch",(req)=> {
  req.respondWith((async () =>{
    const cache = await caches.match(req.request);
    
  if (cache) return cache;
  return fetch(req.request);
  })())
});

