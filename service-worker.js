const CACHE_NAME = "emergency-help-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./guest-home.html",
  "./details.html",
  "./about.html",
  "./terms.html",
  "./favorites.html",
  "./profile.html",
  "./login.html",
  "./reg.html",
  "./script.js",
  "./login.js",
  "./style.css",
  "./manifest.json",
  "./logo.png",
  "./logo-dark.png",
  "./emergency.png",
  "./police.png",
  "./fire-service.png",
  "./ambulance.png",
  "./consumer.png",
  "./elac.png",
  "./brac.png",
  "./Bangladesh-Railway.png",
  "./heart.png",
  "./coin.png",
  "./icon-facebook.png",
  "./icon-twitter.png",
  "./icon-linkedin.png",
  "./icon-youtube.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET") return;

  if (url.origin !== self.location.origin) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request).catch(() => cached))
    );
    return;
  }

  if (url.pathname.endsWith(".php")) {
    event.respondWith(fetch(request).catch(() => new Response(
      JSON.stringify({ status: "offline", message: "This database feature needs internet/server connection." }),
      { headers: { "Content-Type": "application/json" } }
    )));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match("./guest-home.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      const networkFetch = fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
