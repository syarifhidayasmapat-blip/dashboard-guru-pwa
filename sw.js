const CACHE_NAME = 'dashboard-guru-v14';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon.png'
];

// Install Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Caching App Shell');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.map(key => {
        if (key !== CACHE_NAME) {
          console.log('Menghapus cache lama:', key);
          return caches.delete(key);
        }
      }));
    })
  );
});

// Fetch events (Network first, fallback to Cache)
self.addEventListener('fetch', (event) => {
  // Hanya proses GET request untuk http/https (bukan extension dll)
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    fetch(event.request).then(response => {
      // Simpan clone response ke cache jika sukses
      let responseClone = response.clone();
      caches.open(CACHE_NAME).then(cache => {
        cache.put(event.request, responseClone);
      });
      return response;
    }).catch(() => {
      // Jika offline, ambil dari cache
      return caches.match(event.request).then(response => {
        if (response) {
          return response;
        }
        // Fallback jika tidak ada di cache (bisa diarahkah ke offline.html jika ada)
      });
    })
  );
});
