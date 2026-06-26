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

  // Bypass caching for API endpoints, video streams, or external scripts
  if (
    url.pathname.startsWith('/api/') || 
    url.pathname.includes('/hls/') || 
    url.pathname.includes('/video/') || 
    url.hostname.includes('workers.dev') ||
    url.hostname.includes('cloudflare') ||
    e.request.destination === 'video' ||
    e.request.destination === 'audio' ||
    url.hostname.includes('razorpay.com') ||
    url.hostname.includes('effectivecpmnetwork.com')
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
          url.origin === self.location.origin &&
          !url.pathname.startsWith('/src/') // skip caching hot reload modules in dev mode
        ) {
          const cacheCopy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, cacheCopy);
          });
        }
        return networkResponse;
      }).catch(async () => {
        // Fallback to index.html for client-side routing when offline
        if (e.request.mode === 'navigate') {
          const cachedIndex = await caches.match('/index.html');
          if (cachedIndex) return cachedIndex;
        }
        // Always return a valid Response object to prevent "Failed to convert value to 'Response'" error
        return new Response('Network error or offline', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: new Headers({ 'Content-Type': 'text/plain' })
        });
      });
    })
  );
});
