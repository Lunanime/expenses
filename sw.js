/* Service worker: maakt de app installeerbaar en volledig offline bruikbaar.
   Bij een nieuwe versie van de app: verhoog de versie op DRIE plaatsen, telkens hetzelfde nummer:
     1. APP_VERSION in index.html
     2. VERSION hieronder
     3. "version" in version.json   (hiermee ziet de app dat er een update is)
   De gebruikersgegevens (IndexedDB / localStorage) worden nooit door deze service worker aangeraakt. */
const VERSION = '2.5.0';
const CACHE = 'onkostennota-' + VERSION;
const FILES = [
  './', './index.html', './installatie.js', './update.js', './voorschot.js', './tekenen.js', './manifest.json',
  './lib/pdf-lib.min.js', './lib/pdf.min.js', './lib/pdf.worker.min.js', './lib/fonts/GreatVibes-Regular.ttf',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png', './icons/logo-lumiere-wit.png', './icons/logo-lunanime.png'
];

self.addEventListener('install', e => {
  // cache: 'reload' → altijd vers van de server, nooit uit de HTTP-cache van de browser
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(FILES.map(f => fetch(new Request(f, { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('onkostennota-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Netwerk eerst (en in de cache bijwerken), offline terugvallen op de cache.
const networkFirst = (req, key) => fetch(req, { cache: 'no-cache' }).then(res => {
  if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key || req, copy)); }
  return res;
}).catch(() => caches.match(key || req, { ignoreSearch: true }));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Versiecontrole: nooit uit een cache
  if (url.pathname.endsWith('/version.json')) return;
  // De pagina zelf
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req, './index.html')); return; }
  // Eigen app-code: netwerk eerst, zodat pagina en scripts altijd dezelfde versie hebben
  if (/\.(js|json|css)$/.test(url.pathname) && !url.pathname.includes('/lib/')) { e.respondWith(networkFirst(req)); return; }
  // Bibliotheken, lettertype en iconen: uit de cache (veranderen zelden)
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
