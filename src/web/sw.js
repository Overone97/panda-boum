// Le jeu marche sans réseau après la première visite. Page : réseau d'abord, pour recevoir les mises à jour.
// Les autres jeux du studio partagent ce domaine : on ne touche qu'aux caches « panda-boum- ».
const CACHE = 'panda-boum-@@VERSION@@';
const MUS = 'panda-mus-1';
const PATE = 'panda-pate-1';
const CORE = ['./', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './vendor/supabase.js'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('panda-boum-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || /(online-config|version)\.json$/.test(url.pathname) || url.pathname.includes('/film/')) return;
  if (e.request.mode === 'navigate') {
    // Une seule copie de la page, sans les paramètres de connexion ou d'invitation
    const home = url.pathname.replace(/index\.html$/, '') === new URL('./', location).pathname;
    e.respondWith(fetch(e.request).then((r) => { if (r.ok && home) { const c = r.clone(); caches.open(CACHE).then((x) => x.put('./', c)); } return r; }).catch(() => caches.match(home ? './' : e.request).then((r) => r || Response.error())));
    return;
  }
  // Une musique déjà entendue reste sur l'appareil, même après une mise à jour du jeu
  if (url.pathname.includes('/mus/')) {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok) { const c = n.clone(); caches.open(MUS).then((x) => x.put(e.request, c)); } return n; })));
    return;
  }
  // Images en pâte : gardées sur l'appareil. Leur adresse change avec le dessin, l'ancienne version est alors effacée
  if (url.pathname.includes('/pate/')) {
    e.respondWith(caches.open(PATE).then((x) => x.match(e.request).then((r) => r || fetch(e.request).then((n) => {
      if (n.ok) { const c = n.clone(); x.keys().then((ks) => Promise.all(ks.filter((k) => new URL(k.url).pathname === url.pathname).map((k) => x.delete(k)))).then(() => x.put(e.request, c)); }
      return n;
    }))));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
