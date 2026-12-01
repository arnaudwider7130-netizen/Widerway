const CACHE_NAME = "widerway-v2";

const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",

  "./image/logo-widerway.png",
  "./image/icon-192.png",
  "./image/icon-512.png",

  "./image/mpci-banner(1).png",
  "./image/ujkz- banner.png",
  "./image/unb-banner.png",
  "./image/unz-banner.jpg",
  "./image/uvbf-banner.jpg",
  "./image/ulbo-banner.jpg",
  "./image/udoc-banner.jpg",
  "./image/uyat-banner.jpg",
  "./image/uts-banner.jpg"
];

// Installation
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(ASSETS)
    )
  );

  self.skipWaiting();
});

// Activation
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// Navigation et ressources
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok && new URL(event.request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache =>
            cache.put(event.request, copy)
          );
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
