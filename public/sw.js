const CACHE_NAME = 'terastream-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

// Install Service Worker
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate Service Worker
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Interception
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Bypass caching for any external origins (ad networks, external APIs, CDN, etc.)
  if (url.origin !== self.location.origin) {
    return; // network only
  }

  // Bypass caching for local API endpoints or video streams
  if (
    url.pathname.startsWith('/api/') || 
    url.pathname.includes('/hls/') || 
    url.pathname.includes('/video/')
  ) {
    return; // network only
  }

  // Cache-first for static assets, network-first for pages
  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(e.request).then((networkResponse) => {
        // Only cache valid GET requests for local domain
        if (
          e.request.method === 'GET' && 
          networkResponse.status === 200 &&
          !url.pathname.startsWith('/src/') // skip caching hot reload modules in dev mode
        ) {
          const cacheCopy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, cacheCopy);
          });
        }
        return networkResponse;
      }).catch((err) => {
        // Fallback to index.html for client-side routing when offline
        if (e.request.mode === 'navigate') {
          return caches.match('/index.html');
        }
        // Rethrow the fetch error so it is treated as a standard network error instead of a TypeError crash
        throw err;
      });
    })
  );
});
