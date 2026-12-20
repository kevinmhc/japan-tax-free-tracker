// Cache only complete static releases. Never cache receipt links, queries or uploads.
const scope = self.registration.scope;
const prefix = "jtf-shell:" + scope + ":";
const version = prefix + "9-quick-company";
const assets = ["index.html","styles.css?v=9","companion.css?v=9","app.js?v=9",
  "companion.js?v=9","i18n.js?v=9","operators-data.js?v=9","jsqr.js?v=9",
  "manifest.webmanifest","apple-touch-icon.png","favicon.ico","favicon.png","icon-192.png","icon-512.png"]
  .map(path => new URL(path,scope).href);
self.addEventListener("install",event=>event.waitUntil(
  caches.open(version).then(cache=>cache.addAll(assets.map(url=>new Request(url,{cache:"reload"}))))
));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith(prefix)&&name!==version) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET") return;
  const url=event.request.url===scope?assets[0]:event.request.url;
  if(assets.includes(url)) event.respondWith(caches.open(version).then(async cache=>
    (await cache.match(url))||fetch(event.request)));
});
