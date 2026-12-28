// ---------- Langues : français / anglais ----------
const LANG = (() => {
  try { const v = localStorage.getItem('cr_lang'); if (v) return v; } catch (e) {}
  const l = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
  return l.startsWith('fr') ? 'fr' : 'en';
})();
const STR = {
  fr: {
    tagline: '16 navires. Des cochons volants. Un seul survivant.', 'Ton pseudo de pirate': 'Ton pseudo de pirate',
    privacy: 'Ton pseudo n\'est montré qu\'aux autres joueurs pendant la partie, puis oublié. Évite ton vrai nom.',
    play: '⚔️ JOUER', friends: '👥 Avec des copains', train: '🤖 Entraînement',
    friendHelp: "Crée une salle et envoie le lien, ou tape le code d'un copain.", create: '➕ Créer une salle', join: 'Rejoindre', CODE: 'CODE',
    wild: '🩸 Gore', help: 'Glisse à gauche pour naviguer, FEU tire des bordées sur les côtés, DASH pour éperonner. Ramasse les caisses pour monter de niveau. Reste hors de la tempête !',
    again: '🔁 REJOUER', bonus: '📺 Pub : +1 amélioration gratuite', invite: '🔗 Inviter', watch: '👀 Regarder', menu: '🏠 Menu',
    FEU: 'FEU', DASH: 'DASH',
    alive: 'en vie', win: '🏆 VICTOIRE !', winSub: 'Dernier cochon à flot !', sunk: '☠️ COULÉ !', rank: 'Place', of: 'sur', by: 'Coulé par',
    storm: 'la tempête', kills: 'éliminations', level: 'Niv', start: 'Départ dans', go: '⚔️ À L\'ABORDAGE !', waiting: 'En attente de copains…',
    stormMove: '🌀 La tempête se resserre !', winner: 'a gagné la manche !', next: 'Prochaine manche dans', spect: 'Tu regardes', joinNext: 'Tu joues à la prochaine manche',
    offline: 'Hors ligne · bots', connecting: 'Connexion…', online: 'joueurs en ligne', online1: 'joueur en ligne', room: 'Salle', copied: 'Lien copié !', bonusOk: '✔ Bonus pour la prochaine manche',
    startNow: '▶ Lancer maintenant', ups: { guns: 'Canons', reload: 'Recharge', speed: 'Vitesse', hull: 'Coque', range: 'Portée' }, choose: 'Choisis une amélioration !',
    sank: 'a coulé', storm2: 'la tempête a coulé',
  },
  en: {
    tagline: '16 ships. Flying pigs. One survivor.', 'Ton pseudo de pirate': 'Your pirate name',
    privacy: "Your name is only shown to other players during the match, then forgotten. Don't use your real name.",
    play: '⚔️ PLAY', friends: '👥 With friends', train: '🤖 Practice',
    friendHelp: "Create a room and share the link, or type a friend's code.", create: '➕ Create a room', join: 'Join', CODE: 'CODE',
    wild: '🩸 Gore', help: 'Drag on the left to sail, FIRE shoots broadsides from your sides, DASH to ram. Grab crates to level up. Stay out of the storm!',
    again: '🔁 PLAY AGAIN', bonus: '📺 Ad: +1 free upgrade', invite: '🔗 Invite', watch: '👀 Spectate', menu: '🏠 Menu',
    FEU: 'FIRE', DASH: 'DASH',
    alive: 'alive', win: '🏆 VICTORY!', winSub: 'Last pig afloat!', sunk: '☠️ SUNK!', rank: 'Place', of: 'of', by: 'Sunk by',
    storm: 'the storm', kills: 'kills', level: 'Lv', start: 'Starting in', go: '⚔️ ATTACK!', waiting: 'Waiting for friends…',
    stormMove: '🌀 The storm is closing in!', winner: 'won the round!', next: 'Next round in', spect: 'Spectating', joinNext: 'You play next round',
    offline: 'Offline · bots', connecting: 'Connecting…', online: 'players online', online1: 'player online', room: 'Room', copied: 'Link copied!', bonusOk: '✔ Bonus for next round',
    startNow: '▶ Start now', ups: { guns: 'Cannons', reload: 'Reload', speed: 'Speed', hull: 'Hull', range: 'Range' }, choose: 'Pick an upgrade!',
    sank: 'sank', storm2: 'the storm sank',
  },
};
function T(k) { return (STR[LANG] && STR[LANG][k]) || STR.fr[k] || k; }
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T(e.dataset.t); });
  document.querySelectorAll('[data-tp]').forEach(e => { e.placeholder = T(e.dataset.tp); });
  if (LANG === 'en') { document.title = 'Pig Royale'; const h = document.querySelector('h1'); if (h) h.innerHTML = 'PIG<br><span>ROYALE</span>'; }
}
function setLang(l) { try { localStorage.setItem('cr_lang', l); } catch (e) {} location.reload(); }
