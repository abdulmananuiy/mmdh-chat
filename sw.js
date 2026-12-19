/* MMDH Chat Service Worker — cache-first shell (foran load) + background update */
const CACHE = "mmdh-chat-v3.9.0";
const SHELL = ["./", "./index.html", "./manifest.json", "./favicon.png",
  "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png",
  "./firebase/firebase-app-compat.js", "./firebase/firebase-auth-compat.js",
  "./firebase/firebase-database-compat.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("version.json")) return; // hamesha fresh
  const isPage = e.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("index.html");
  e.respondWith(caches.match(isPage ? "./index.html" : e.request).then(hit => {
    const net = fetch(e.request).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(isPage ? "./index.html" : e.request, copy));
      }
      return res;
    }).catch(() => hit);
    return hit || net;   // cache pehle (foran), naya version background mein
  }));
});
