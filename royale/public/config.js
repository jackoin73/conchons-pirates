// ---------- Adresse du serveur multijoueur ----------
// Quand le jeu est servi par le serveur lui-même (Render, Fly.io…), on se connecte à la même adresse.
// Sur un portail (CrazyGames, Poki…) ou GitHub Pages, le jeu doit connaître l'adresse du serveur :
// remplace SERVER_URL par celle de ton service, par ex. 'wss://cochon-royale.onrender.com/ws'.
// Si le serveur ne répond pas, le jeu passe tout seul en mode hors ligne contre des bots.
window.ROYALE_SERVER = (function () {
  const SERVER_URL = 'wss://cochon-royale.onrender.com/ws';
  const q = new URLSearchParams(location.search).get('server');
  if (q) return q;
  if (SERVER_URL) return SERVER_URL;
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    // servi par le serveur Node : même hôte
    if (!/github\.io$|claude|crazygames|poki|gamedistribution|itch/.test(location.hostname)) {
      return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
    }
  }
  return '';
})();
