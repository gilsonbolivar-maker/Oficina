/* Service worker: deixa a anamnese abrir sem internet. */
'use strict';
const VERSAO = '1.0.0';   // precisa casar com a VERSAO do app.js
const CACHE = 'anamnese-ana-' + VERSAO;
const ARQUIVOS = ['.', 'index.html', 'app.js', 'manifest.webmanifest',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png'];
self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys()
    .then(n => Promise.all(n.filter(x => x.startsWith('anamnese-ana-') && x !== CACHE).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET') return;
  ev.respondWith(caches.match(ev.request).then(r => r || fetch(ev.request).then(resp => {
    if (resp.ok && new URL(ev.request.url).origin === location.origin) {
      const copia = resp.clone(); caches.open(CACHE).then(c => c.put(ev.request, copia));
    }
    return resp;
  }).catch(() => caches.match('index.html'))));
});
