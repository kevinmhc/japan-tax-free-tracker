// Cache only complete static releases. Never cache receipt links, queries or uploads.
const scope = self.registration.scope;
const prefix = "jtf-shell:" + scope + ":";
const version = prefix + "10-workflow-ui";
const assets = ["./","styles.css?v=10","companion.css?v=10","app.js?v=10",
  "receipt-parser.js?v=10","workflow-engine.js?v=10","companion.js?v=10","i18n.js?v=10","operators-data.js?v=10","jsqr.js?v=10",
  "manifest.webmanifest","apple-touch-icon.png","favicon.ico","favicon.png","icon-192.png","icon-512.png"]
  .map(path => new URL(path,scope).href);
const stagingAsset = new URL("staging-uat.js", scope).href;
const indexUrl = new URL("index.html", scope).href;
async function cleanResponse(response) {
  if (response && response.redirected) {
    return new Response(await response.clone().arrayBuffer(), {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers
    });
  }
  return response;
}
async function cacheAsset(cache, url) {
  const res = await fetch(new Request(url, {cache: "reload"}));
  if (!res.ok) throw new Error("Precache failed");
  await cache.put(url, await cleanResponse(res));
}
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache = await caches.open(version);
  for (const url of assets) await cacheAsset(cache, url);
  try { await cacheAsset(cache, stagingAsset); } catch (_) {}
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const name of await caches.keys()) if(name.startsWith(prefix)&&name!==version) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET") return;
  const parsed=new URL(event.request.url);
  parsed.hash="";
  const url=(parsed.href===scope || parsed.href===indexUrl)?assets[0]:parsed.href;
  if(assets.includes(url) || url===stagingAsset) event.respondWith(caches.open(version).then(async cache=>
    cleanResponse((await cache.match(url)) || await fetch(event.request))));
});
