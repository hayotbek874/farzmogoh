// Har yangi nashrda versiyani yangilang. Eski oynalar yopilguncha avvalgi nusxa ishlaydi.
const prefix = 'farmogoh:' + self.registration.scope + ':';
const version = prefix + '3';
const paths = [
  'index.html','kassa.html','manifest.webmanifest',
  'assets/mark.svg','assets/Manrope.ttf','assets/scan.svg','assets/bottles.svg',
  'assets/app-192.png','assets/app-512.png',
  ...['tera','sitra','ibu','para','nuro','ferv','ibuk','klar','lora'].map(id=>'assets/'+id+'.svg'),
  ...['icons.js','catalog.js','check.js','app.js','styles.css','mobile.css','mobile.js','labels.js','scanner.js'].map(name=>'src/'+name),
  ...['tesseract.min.js','worker.min.js','tesseract-core-lstm.js','tesseract-core-lstm.wasm',
      'eng.traineddata','rus.traineddata'].map(name=>'assets/ocr/'+name)
];
const absolute = name => new URL(name,self.registration.scope).href;
const resources = new Set(paths.map(absolute));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll(paths.map(p=>new Request(absolute(p),{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith(prefix) && k!==version).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if (event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  url.hash=url.search='';
  const key=url.href===self.registration.scope ? absolute('index.html') : url.href;
  if (!resources.has(key)) return;
  event.respondWith(caches.open(version).then(async cache=>(await cache.match(key)) || fetch(event.request)));
});
