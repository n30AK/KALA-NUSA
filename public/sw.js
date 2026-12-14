const CACHE_NAME = 'kala-nusa-offline-v4'
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/app-icon.svg',
  '/assets/nusantara-animasi-panoramic.jpg',
  '/assets/nusantara-animasi-purnama.jpg',
  '/assets/gerbang.jpg',
  '/assets/observatorium.jpg',
  '/assets/perpustakaan.jpg',
  '/assets/pusat-kendali.jpg',
  '/assets/ai-companion.jpg',
  '/sumber/kalender-2027.pdf',
]

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('kala-nusa-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone()
      void caches.open(CACHE_NAME).then(cache => cache.put('/', copy))
      return response
    }).catch(async () => (await caches.match(request)) || (await caches.match('/')) || Response.error()))
    return
  }

  const isAppAsset = url.pathname.startsWith('/assets/') || url.pathname.endsWith('.js') || url.pathname.endsWith('.css') || url.pathname === '/manifest.webmanifest' || url.pathname === '/app-icon.svg' || url.pathname.endsWith('.pdf')
  if (!isAppAsset) return

  event.respondWith(caches.match(request).then(async cached => {
    if (cached) return cached
    const response = await fetch(request)
    if (response.ok) {
      const copy = response.clone()
      void caches.open(CACHE_NAME).then(cache => cache.put(request, copy))
    }
    return response
  }))
})
