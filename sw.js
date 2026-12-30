"use strict";
/* Service worker for website-security-scanner PWA. Cache the app
   shell only so the installed PWA opens offline; cross-origin requests
   (api.hackertarget.com scan calls) are network-only, so scan results
   are never cached or stale. Cache name and ?v= queries bump together. */
var CACHE = "website-security-scanner-v20261230a";
var SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/style.css?v=20261230a",
  "./assets/app.js?v=20261230a",
  "./assets/favicon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/apple-touch-icon.png"
];
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); })
      .then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key.indexOf("website-security-scanner-") === 0 && key !== CACHE
          ? caches.delete(key) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function () {
        return cached || caches.match("./index.html");
      });
      return request.mode === "navigate" ? network : (cached || network);
    })
  );
});
