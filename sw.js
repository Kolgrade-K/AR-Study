// Offline support. Only this app's own files are ever fetched or cached.
const CACHE = "emirati-arabic-v38";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2", "./fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2", "./fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2", "./fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2", "./fonts/ibm-plex-sans-arabic-latin-400-normal.woff2", "./fonts/ibm-plex-sans-arabic-latin-500-normal.woff2", "./fonts/ibm-plex-sans-arabic-latin-600-normal.woff2", "./fonts/ibm-plex-sans-arabic-latin-700-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {   // the page: fresh when online so updates arrive, cached copy when offline
    e.respondWith(fetch(req).then(r => {
        if (r.ok && !r.redirected) { const c = r.clone(); caches.open(CACHE).then(x => x.put("./index.html", c)); return r; }
        if (r.redirected) return r;                                   // a login page: let it show
        return caches.match("./index.html").then(hit => hit || r);    // site gone (404) or error: keep using the saved app
      })
      .catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
