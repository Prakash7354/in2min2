// in2min2's service worker. It does one small job: if the phone has no signal
// when the host opens the app, show a calm "You're offline" page instead of the
// browser's error. It never stores pages, replies or photos, so there is
// nothing to go stale. Registered for /new only (lib/pwa.ts). If this file
// changes, change CACHE too.
const CACHE = "in2min2-shell-v5";
const ICON = "/pwa/icon-192-rose.png";

const OFFLINE = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>You're offline · in2min2</title>
<style>
html,body{margin:0;height:100%;background:#fbf7ee;color:#1b1a2e;font:18px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{min-height:100%;display:grid;place-content:center;justify-items:center;gap:14px;padding:28px;text-align:center}
img{width:96px;height:96px;border-radius:22px}
h1{margin:6px 0 0;font-size:26px;color:#14213d}
p{margin:0;max-width:30ch;color:#4e4a5e}
button{margin-top:8px;min-height:52px;padding:0 28px;border:0;border-radius:999px;background:linear-gradient(180deg,#e0be68,#c9a24b);color:#1b1a2e;font:inherit;font-weight:700}
</style></head><body><main>
<img src="${ICON}" alt="" width="96" height="96">
<h1>You're offline</h1>
<p>No signal right now. Your events are safe in your account, and any draft is kept on this phone.</p>
<button onclick="location.reload()">Try again</button>
</main></body></html>`;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.add(ICON)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).catch(() => new Response(OFFLINE, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } })));
  } else if (new URL(r.url).pathname === ICON) {
    e.respondWith(caches.match(ICON).then((hit) => hit || fetch(r)));
  }
});
