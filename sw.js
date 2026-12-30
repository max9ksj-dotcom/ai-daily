// 인터넷이 되면 늘 새 파일을 받고, 안 되면 마지막으로 받은 것을 보여 줍니다.
const CACHE = "daily-v7", DOTS = "daily-dots";   // DOTS: 도트 그림. 최근 40장만 둡니다.
const SHELL = ["./", "style.css", "app.js", "ask.js", "data/news.js", "data/terms.js", "manifest.webmanifest", "icons/icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // 같은 주소(github.io)를 쓰는 다른 사이트의 캐시는 건드리지 않습니다.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("daily-") && k !== CACHE && k !== DOTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

let slowUntil = 0;   // 한 번 느렸으면 잠시 동안은 기다리지 않고 저장본을 씁니다.
async function fresh(req, key) {
  const c = await caches.open(CACHE), saved = await c.match(key);
  if (saved && !navigator.onLine) return saved;
  const net = fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
  if (!saved) return net;
  net.catch(() => {});
  if (Date.now() < slowUntil) return saved;
  const first = await Promise.race([net.catch(() => null), new Promise(done => setTimeout(done, 2500))]);
  if (!first) slowUntil = Date.now() + 15000;
  return first || saved;
}
async function dot(req, key, event) {   // 저장본을 바로 보여 주고, 뒤에서 새것으로 바꿔 둡니다.
  const c = await caches.open(DOTS), saved = await c.match(key);
  const net = fetch(req, { cache: "no-cache" }).then(async r => {
    if (r.ok) { await c.put(key, r.clone()); const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - 40))) await c.delete(k); }
    return r;
  });
  if (!saved) return net;
  event.waitUntil(net.catch(() => {}));
  return saved;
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
  if (u.origin === location.origin && /\/dots\/.+\.png$/.test(u.pathname)) e.respondWith(dot(e.request, u.pathname, e));
  else if (u.origin === location.origin) e.respondWith(fresh(e.request.mode === "navigate" ? new Request("./") : e.request, e.request.mode === "navigate" ? "./" : u.pathname));
  else if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") e.respondWith(font(e.request));
});
