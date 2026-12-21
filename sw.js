const CACHE = "firstyear-v10";
const FONTS = "firstyear-fonts-v1";
const SHELL = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png", "./apple-touch-icon.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== FONTS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function putInCache(name, req, res) {
  const copy = res.clone();
  caches.open(name).then((c) => c.put(req, copy));
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Google Fonts: cache-first so the app looks the same offline.
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => putInCache(FONTS, req, res)))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // The page itself: network-first, so a new version shows on the next open; cached copy when offline.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => (res.ok ? putInCache(CACHE, "./index.html", res) : res))
        .catch(() => caches.match("./index.html").then((hit) => hit || caches.match("./")))
    );
    return;
  }

  // Everything else (icons, manifest): stale-while-revalidate.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const fetched = fetch(req)
        .then((res) => (res && res.ok ? putInCache(CACHE, req, res) : res))
        .catch(() => cached);
      return cached || fetched;
    })
  );
});
