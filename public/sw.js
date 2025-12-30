// Minimal service worker for PWA
const CACHE_NAME = "vana-workout-v2" // Bump version to force cache clear
const urlsToCache = [
  "/manifest.json",
]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache)
    })
  )
})

self.addEventListener("fetch", (event) => {
  // Don't cache redirects or API requests
  if (event.request.url.includes("/api/") || event.request.redirect === "follow") {
    return fetch(event.request)
  }

  event.respondWith(
    caches.match(event.request).then((response) => {
      // Always fetch fresh content for navigation requests
      if (event.request.mode === "navigate") {
        return fetch(event.request).catch(() => response)
      }
      return response || fetch(event.request)
    })
  )
})

