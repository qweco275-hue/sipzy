const CACHE_VERSION = "sipzy-pwa-v3";
const APP_CACHE = `${CACHE_VERSION}-shell`;
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const APP_FILES = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.webmanifest",
  "/images/sipzy-192.png",
  "/images/sipzy-512.png",
  "/images/sipzy-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    await Promise.all(APP_FILES.map(async (file) => {
      try { await cache.add(file); } catch (error) { console.warn("PWA cache skipped:", file, error); }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("sipzy-pwa-") && ![APP_CACHE, STATIC_CACHE].includes(key)).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(APP_CACHE);
          await cache.put("/index.html", response.clone());
        }
        return response;
      } catch {
        const cache = await caches.open(APP_CACHE);
        return (await cache.match(request)) || (await cache.match("/index.html")) || (await cache.match("/offline.html"));
      }
    })());
    return;
  }

  const isStatic = url.pathname.startsWith("/assets/") || url.pathname.startsWith("/images/") || url.pathname === "/manifest.webmanifest";
  if (isStatic) {
    event.respondWith((async () => {
      const cache = await caches.open(STATIC_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch {
        return new Response("Aset tidak tersedia saat offline.", { status: 503, statusText: "Offline" });
      }
    })());
  }
});
