
const CACHE_VERSION = "sipzy-pwa-v1";
const APP_CACHE = `${CACHE_VERSION}-shell`;
const STATIC_CACHE = `${CACHE_VERSION}-static`;

const APP_FILES = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.webmanifest",
  "/icons/sipzy-192.png",
  "/icons/sipzy-512.png",
  "/icons/sipzy-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("sipzy-pwa-") &&
              ![APP_CACHE, STATIC_CACHE].includes(key)
          )
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Hanya menangani file dari domain SIPZY.
  if (url.origin !== self.location.origin) return;

  // Jangan menyimpan respons API ke cache.
  if (url.pathname.startsWith("/api/")) return;

  // Navigasi: coba internet terlebih dahulu.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(APP_CACHE);
            await cache.put(request, response.clone());
            await cache.put("/index.html", response.clone());
          }

          return response;
        } catch (error) {
          const cache = await caches.open(APP_CACHE);

          return (
            await cache.match(request) ||
            await cache.match("/index.html") ||
            await cache.match("/offline.html")
          );
        }
      })()
    );

    return;
  }

  // File JavaScript, CSS, gambar, dan ikon.
  const isStatic =
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.webmanifest";

  if (isStatic) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cached = await cache.match(request);

        if (cached) return cached;

        const response = await fetch(request);

        if (response.ok) {
          await cache.put(request, response.clone());
        }

        return response;
      })()
    );
  }
});
