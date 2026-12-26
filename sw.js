/* Offline support. Built by build_public.py: the version changes whenever a file does. */
const V = 'grocery-planner-3af368b0382a';
const FILES = ["./", "apple-touch-icon.png", "favicon-32.png", "fonts/AtkinsonHyperlegible-400-latin-ext.woff2", "fonts/AtkinsonHyperlegible-400-latin.woff2", "fonts/AtkinsonHyperlegible-700-latin-ext.woff2", "fonts/AtkinsonHyperlegible-700-latin.woff2", "fonts/BricolageGrotesque-600-latin-ext.woff2", "fonts/BricolageGrotesque-600-latin.woff2", "html5-qrcode.min.js", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(
  caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
/* other pages on this address may keep their own caches: only ever remove this app's old ones */
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('grocery-planner-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (e.request.mode === 'navigate') {
    /* newest page when there is a good signal; the saved one after 3 seconds or with no signal */
    e.respondWith((async () => {
      const saved = await caches.match('./', {cacheName: V});
      const net = fetch(e.request, {cache: 'no-cache'});
      if (!saved) return net;
      const late = new Promise(ok => setTimeout(() => ok(saved), 3000));
      return Promise.race([net.then(r => r.ok ? r : saved, () => saved), late]);
    })());
  } else e.respondWith(caches.match(e.request, {cacheName: V, ignoreSearch: true}).then(r => r || fetch(e.request)));
});
