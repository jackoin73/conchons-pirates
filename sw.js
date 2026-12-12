// Ancien service worker de Cochons Pirates, quand le jeu était à la racine du dépôt.
// Le jeu est maintenant dans pirates/ : celui-ci efface l'ancien cache puis se désinstalle,
// pour que les téléphones qui avaient le jeu reçoivent la nouvelle page d'accueil.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('cochons-pirates-')).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll({ type: 'window' }))
    .then(cs => cs.forEach(c => c.navigate(c.url))));
});
