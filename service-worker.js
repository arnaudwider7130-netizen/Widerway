// Test de mise à jour automatique WiderWay
const CACHE_NAME = "widerway-v3";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./image/icon-192.png",
  "./image/icon-512.png"
];

const OPTIONAL_ASSETS = [
  "./image/logo-widerway.png",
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

// INSTALLATION
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Les fichiers essentiels sont prioritaires.
    await cache.addAll(CORE_ASSETS);

    // Les images sont mises en cache individuellement.
    await Promise.allSettled(
      OPTIONAL_ASSETS.map(async asset => {
        try {
          const response = await fetch(asset);
          if (response.ok) {
            await cache.put(asset, response);
          }
        } catch (error) {
          console.warn("Image non mise en cache :", asset);
        }
      })
    );

    await self.skipWaiting();
  })());
});

// ACTIVATION
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key =>
          key.startsWith("widerway-") &&
          key !== CACHE_NAME
        )
        .map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

// CHARGEMENT DES PAGES ET RESSOURCES
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);

      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }

      return response;
    } catch (error) {
      const cached = await caches.match(event.request);

      if (cached) return cached;

      if (event.request.mode === "navigate") {
        return await caches.match("./index.html");
      }

      return new Response("Ressource indisponible hors ligne.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
