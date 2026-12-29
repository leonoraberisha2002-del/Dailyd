importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

/* Daily Bloom: ruan një kopje të aplikacionit që të hapet edhe pa internet.
   Me internet merr gjithmonë versionin e ri; pa internet përdor kopjen e ruajtur. */
const DB_CACHE = "daily-bloom-v2";
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(DB_CACHE).then(c => Promise.all(["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png"].map(u => c.add(u).catch(() => {})))).catch(() => {}));
});
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim().then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k.startsWith("daily-bloom-") && k !== DB_CACHE).map(k => caches.delete(k)))).catch(() => {})); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res && res.ok) { const cp = res.clone(); caches.open(DB_CACHE).then(c => c.put(r, cp)).catch(() => {}); }
    return res;
  }).catch(() => caches.match(r, {ignoreSearch:true}).then(m => m || (r.mode === "navigate" ? caches.match("index.html") : undefined))));
});
