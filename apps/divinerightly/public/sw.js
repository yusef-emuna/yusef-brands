/* DivineRightly Static Offline-First Service Worker ($0/mo, zero tracking) */
const CACHE_VERSION = "divinerightly-v1-phase-c";
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const DATA_CACHE = `${CACHE_VERSION}-data`;

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon.svg",
  "./data/manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "reload" }))
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== SHELL_CACHE && k !== DATA_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Strictly same-origin only: never intercept or cache third-party audio CDNs or external APIs
  if (url.origin !== self.location.origin) return;

  const pathname = url.pathname;

  // 1. HTML navigation requests: Network-First with cached app shell fallback for offline launches
  if (req.mode === "navigate" || req.destination === "document") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.status === 200) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put("./index.html", copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match("./index.html").then((cached) => cached || caches.match("./"))
        )
    );
    return;
  }

  // 2. Static Vite hashed assets (/assets/*), fonts, icons, and lazy JSON corpus chunks (/data/*):
  // Cache-First for instant offline reading, populating on first fetch (never caches HTML fallbacks for JSON)
  const isStaticAsset =
    pathname.includes("/assets/") ||
    pathname.includes("/icons/") ||
    pathname.includes("/data/") ||
    pathname.endsWith(".webmanifest") ||
    pathname.endsWith(".woff2");

  if (isStaticAsset) {
    const targetCache = pathname.includes("/data/") ? DATA_CACHE : SHELL_CACHE;
    event.respondWith(
      caches.open(targetCache).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.ok && res.status === 200) {
              const ct = (res.headers.get("content-type") || "").toLowerCase();
              const isExpectedJson = pathname.endsWith(".json") || pathname.endsWith(".webmanifest");
              if (!isExpectedJson || !ct.includes("text/html")) {
                cache.put(req, res.clone()).catch(() => {});
              }
            }
            return res;
          });
        })
      )
    );
  }
});
