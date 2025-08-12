self.addEventListener('install', event => {
  // Activate service worker immediately
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});