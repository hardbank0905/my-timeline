// オフラインでも開けるように、アプリ本体だけをキャッシュする
const CACHE = "mytl-beta-v75";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "../icons/icon-192.png", "../icons/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("mytl-beta-") && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // YouTube や X は素通し
  /* 自分の場所（このsw.jsのあるフォルダ）の直下だけを受け持つ。/beta/ や /compare/ のページはそのまま通す */
  const home = new URL("./", self.location).pathname;
  if (req.mode === "navigate" && url.pathname !== home && url.pathname !== home + "index.html") return;
  if (req.mode === "navigate") {
    // 共有で ?url=… 付きで開かれても同じ index.html を返す。新しい版があれば取りにいく
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); return r; }).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
