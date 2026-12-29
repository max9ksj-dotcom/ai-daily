// 인터넷이 되면 늘 새 파일을 받고, 안 되면 마지막으로 받은 것을 보여 줍니다.
const CACHE = "daily-v2";
const SHELL = ["./", "style.css", "app.js", "data/news.js", "data/terms.js", "manifest.webmanifest", "icons/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // 같은 주소(github.io)를 쓰는 다른 사이트의 캐시는 건드리지 않습니다.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("daily-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function fresh(req, key) {
  const c = await caches.open(CACHE);
  const net = fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
  net.catch(() => {});
  const late = new Promise(done => setTimeout(done, 5000));   // 느리면 5초 뒤 저장본으로
  const first = await Promise.race([net.catch(() => null), late]);
  return first || (await c.match(key)) || net;
}
async function font(req) {
  const c = await caches.open(CACHE), hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) c.put(req, r.clone());
  return r;
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.origin === location.origin) e.respondWith(fresh(e.request.mode === "navigate" ? new Request("./") : e.request, e.request.mode === "navigate" ? "./" : u.pathname));
  else if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") e.respondWith(font(e.request));
});
