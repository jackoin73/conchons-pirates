// ---------- Adresse du serveur multijoueur ----------
// Quand le jeu est servi par le serveur lui-même (Render, Fly.io…), on se connecte à la même adresse.
// Sur un portail (CrazyGames, Poki…) ou GitHub Pages, le jeu doit connaître l'adresse du serveur :
// remplace SERVER_URL par celle de ton service, par ex. 'wss://cochon-royale.onrender.com/ws'.
// ?server=ws://… dans l'adresse de la page : seulement en local (tests), pour qu'un lien piégé
// ne puisse pas envoyer les pseudos vers un autre serveur.
// Si le serveur ne répond pas, le jeu passe tout seul en mode hors ligne contre des bots.
window.ROYALE_SERVER = (function () {
  const SERVER_URL = 'wss://cochon-royale.onrender.com/ws';
  const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  const q = local && new URLSearchParams(location.search).get('server');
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
