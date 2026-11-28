// Model and hashed build files never change under the same name: serve them from the device first.
// Everything else is network first, so a new deploy shows up immediately.
const CACHE = 'autolab-v5';
const MODELS = 'autolab-models'; // kept across app updates; rename a model file to replace it
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== MODELS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const isModel = url.pathname.startsWith('/models/');
  const fromNetwork = () => fetch(request).then(response => {
    if (response.ok && !response.redirected) { const copy = response.clone(); event.waitUntil(caches.open(isModel ? MODELS : CACHE).then(c => c.put(request, copy))); }
    return response;
  });
  if (isModel || url.pathname.startsWith('/assets/')) {
    event.respondWith(caches.match(request).then(hit => hit || fromNetwork()));
  } else {
    event.respondWith(fromNetwork().catch(() => caches.match(request).then(hit => hit || caches.match('/index.html'))));
  }
});
