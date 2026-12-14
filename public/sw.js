const CACHE_NAME = 'kala-nusa-offline-v7'
const APP_BASE = new URL('./', self.registration.scope).pathname
const appUrl = path => new URL(path.replace(/^\/+/, ''), self.registration.scope)
const appPath = path => appUrl(path).pathname
const APP_ROOT = appUrl('').href
const CORE_ASSETS = [
  '',
  'index.html',
  'manifest.webmanifest',
  'app-icon.svg',
  'assets/nusantara-panorama.jpg',
  'assets/nusantara-panorama-night.jpg',
  'assets/gerbang.jpg',
  'assets/observatorium.jpg',
  'assets/perpustakaan.jpg',
  'assets/pusat-kendali.jpg',
  'assets/ai-companion.jpg',
  'sumber/kalender-2027.pdf',
].map(path => appUrl(path).href)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('kala-nusa-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(APP_BASE)) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request, { cache: 'no-store' }).then(response => {
      const copy = response.clone()
      void caches.open(CACHE_NAME).then(cache => cache.put(APP_ROOT, copy))
      return response
    }).catch(async () => (await caches.match(request)) || (await caches.match(APP_ROOT)) || Response.error()))
    return
  }

  const relativePath = url.pathname.slice(APP_BASE.length)
  const isAppAsset = relativePath.startsWith('assets/') || relativePath.endsWith('.js') || relativePath.endsWith('.css') || relativePath === 'manifest.webmanifest' || relativePath === 'app-icon.svg' || relativePath.endsWith('.pdf')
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
