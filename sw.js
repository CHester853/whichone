// Bump the version on every deploy that changes any file below, or phones keep the old copy.
const CACHE = 'whichone-v3';

const FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './compare.js',
  './format.js',
  './price.html',
  './price.js',
  './price-page.js',
  './settings.js',
  './manifest.webmanifest',
  './fonts/AtkinsonHyperlegible-Regular.woff2',
  './fonts/AtkinsonHyperlegible-Bold.woff2',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('whichone-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache first, network as fallback.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
