// Fabrique les fichiers à envoyer aux boutiques autres que CrazyGames et Poki.
//   node outils/boutiques.js itch [dossier]                    pack à vendre + démo jouable sur la page itch.io
//   node outils/boutiques.js licence <jeu> [dossier]         version sans pub, sans lien ni nom de site, pour un acheteur de licence
//   node outils/boutiques.js gm <jeu> <gameId> [dossier]       un jeu pour GameMonetize (gameId = donné par leur site)
//   node outils/boutiques.js gamepix <jeu> [dossier]         un jeu pour GamePix (aucun numéro à demander avant)
// Les jeux ne sont pas modifiés : tout est fait dans une copie temporaire.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
// Réservés à CrazyGames (bonus de 50 % si exclusifs 2 mois) : canon, pirates, kart. Serveur : royale.
// Alcool ou drogue, à ne pas mêler à un pack tout public : les autres.
const HORS_PACK = ['canon', 'pirates', 'kart', 'royale', 'trip', 'apero', 'barman', 'descente', 'pong', 'soiree', 'rhum-runner'];
const DEMO = ['abysses', 'gnomes', 'mamie', 'boue', 'bulles', 'saucisse'];

const fiche = d => ({ ...JSON.parse(fs.readFileSync(path.join(ROOT, d, 'jeu.json'), 'utf8')), dir: d });
const tous = () => fs.readdirSync(ROOT).filter(d => fs.existsSync(path.join(ROOT, d, 'jeu.json'))).map(fiche)
  .sort((a, b) => (a.ordre || 1e9) - (b.ordre || 1e9) || a.dir.localeCompare(b.dir));

function copie(dir, dest, adaptateur, tete) {
  fs.cpSync(path.join(ROOT, dir), dest, { recursive: true, filter: s => !['tools', 'README.md', 'jeu.json', 'apercu.jpg'].includes(path.relative(path.join(ROOT, dir), s)) });
  fs.copyFileSync(path.join(__dirname, 'boutiques', adaptateur), path.join(dest, 'boutique.js'));
  const f = path.join(dest, 'index.html'); let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/<(?:meta|link)[^>]*(?:apercu\.jpg|github\.io)[^>]*>\n?/g, '');   // aperçu de partage : seulement pour notre site
  const n = h.replace('<!--SDK-->', () => tete).replace('<script src="portal.js"></script>', '<script src="portal.js"></script>\n<script src="boutique.js"></script>');
  if (!n.includes('boutique.js') || h.indexOf('<!--SDK-->') < 0) throw new Error(dir + ' : index.html inattendu');
  fs.writeFileSync(f, n);
}
// Menu « Autres jeux » : seulement des liens internes au pack, ou rien du tout
function liens(dest, jeux) {
  const f = path.join(dest, 'games.js'); let s = fs.readFileSync(f, 'utf8');
  const L = jeux.map(j => ({ id: j.id, icon: j.icon, name: j.name, desc: j.desc, url: { web: j.dir ? '../' + j.dir + '/index.html' : '../index.html' } }));
  const n = s.replace(/const PIG_GAMES = \[[\s\S]*?\n\];/, () => 'const PIG_GAMES = ' + JSON.stringify(L) + ';').replace("a.target = '_blank';", '')
    .replace(/\n\/\/ Bouton « Défier un ami »[\s\S]*$/, '\n');   // partage : réservé au site de Jackoin
  if (n === s || n.includes('jackoin73.github.io')) throw new Error(dest + ' : games.js inattendu');
  fs.writeFileSync(f, n);
}
// Sans pub, les boutons ne doivent plus parler de pub
function sansPub(dest) {
  for (const f of fs.readdirSync(dest).filter(f => /\.(js|html)$/.test(f) && f !== 'portal.js')) {
    const p = path.join(dest, f); let s = fs.readFileSync(p, 'utf8');
    s = s.replace(/📺/g, '🎁').replace(/Regarde une pub pour /g, 'Appuie pour ').replace(/Regarde une pub : /g, 'Bonus : ')
      .replace(/Watch an ad to /g, 'Tap to ').replace(/Watch an ad: /g, 'Bonus: ').replace(/Pub = 1 gratuit/g, '1 gratuit').replace(/Ad = 1 free/g, '1 free');
    fs.writeFileSync(p, s);
  }
}
function zip(dossier, sortie) {
  fs.rmSync(sortie, { force: true });
  execFileSync('zip', ['-q', '-9', '-r', sortie, '.'], { cwd: dossier });
  console.log('OK : ' + sortie + ' (' + Math.round(fs.statSync(sortie).size / 1024) + ' Ko)');
}
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'boutique-'));

const [cible, ...args] = process.argv.slice(2);
if (cible === 'itch') {
  const out = path.resolve(args[0] || path.join(ROOT, 'dist/itch')); fs.mkdirSync(out, { recursive: true });
  const jeux = tous().filter(j => !HORS_PACK.includes(j.dir));
  for (const [nom, titre, liste] of [
    ['jackoin-pig-pack', 'Jackoin Pig Pack', jeux],
    ['jackoin-pig-pack-demo', 'Jackoin Pig Pack: free demo', jeux.filter(j => DEMO.includes(j.dir))],
  ]) {
    const T = tmp();
    const accueil = { id: '_accueil', icon: '🏠', name: { fr: 'Tous les jeux', en: 'All games' }, desc: { fr: 'Retour à la liste', en: 'Back to the list' } };
    for (const j of liste) { const d = path.join(T, j.dir); copie(j.dir, d, 'itch.js', ''); sansPub(d); liens(d, [accueil, ...liste]); }
    fs.cpSync(path.join(ROOT, 'commun/fonts'), path.join(T, 'fonts'), { recursive: true });
    const min = liste.map(({ dir, icon, name, desc }) => ({ dir, icon, name, desc }));
    fs.writeFileSync(path.join(T, 'index.html'), fs.readFileSync(path.join(__dirname, 'boutiques/accueil.html'), 'utf8')
      .replace(/__TITRE__/g, () => titre).replace('__JEUX__', () => JSON.stringify(min)));
    if (nom === 'jackoin-pig-pack') fs.writeFileSync(path.join(T, 'READ-ME.txt'), 'JACKOIN PIG PACK\r\n\r\n1. Unzip the whole folder.\r\n2. Open index.html in Chrome, Edge or Firefox.\r\n\r\nNo installation, no internet connection, no ads.\r\nProgress is saved in your browser.\r\n\r\n1. Dezippe tout le dossier.\r\n2. Ouvre index.html dans Chrome, Edge ou Firefox.\r\n\r\nJackoin Studio\r\n');
    console.log(liste.length + ' jeux'); zip(T, path.join(out, nom + '.zip')); fs.rmSync(T, { recursive: true });
  }
} else if (cible === 'licence') {
  const [jeu, sortie] = args;
  if (!jeu) { console.error('usage : node outils/boutiques.js licence <jeu> [dossier]'); process.exit(1); }
  const out = path.resolve(sortie || path.join(ROOT, 'dist/licence')); fs.mkdirSync(out, { recursive: true });
  const T = tmp(); copie(jeu, T, 'itch.js', ''); sansPub(T); liens(T, []);
  zip(T, path.join(out, jeu + '.zip')); fs.rmSync(T, { recursive: true });
} else if (cible === 'gm') {
  const [jeu, id, sortie] = args;
  if (!jeu || !/^[a-z0-9]{16,64}$/i.test(id || '')) { console.error('usage : node outils/boutiques.js gm <jeu> <gameId> [dossier]'); process.exit(1); }
  const out = path.resolve(sortie || path.join(ROOT, 'dist/gamemonetize')); fs.mkdirSync(out, { recursive: true });
  const T = tmp();
  copie(jeu, T, 'gamemonetize.js', '<script>window.GM_GAME_ID=' + JSON.stringify(id) + ';</script>'); liens(T, []);
  zip(T, path.join(out, jeu + '-gamemonetize.zip')); fs.rmSync(T, { recursive: true });
} else if (cible === 'gamepix') {
  const [jeu, sortie] = args;
  if (!jeu) { console.error('usage : node outils/boutiques.js gamepix <jeu> [dossier]'); process.exit(1); }
  const out = path.resolve(sortie || path.join(ROOT, 'dist/gamepix')); fs.mkdirSync(out, { recursive: true });
  const T = tmp();
  copie(jeu, T, 'gamepix.js', "<script>window.GamePixConfig={lifecycle:'manual'};</script>\n<script src=\"https://integration.gamepix.com/sdk/v3/gamepix.sdk.js\"></script>"); liens(T, []);
  zip(T, path.join(out, jeu + '-gamepix.zip')); fs.rmSync(T, { recursive: true });
} else { console.error('usage : node outils/boutiques.js itch|licence|gm|gamepix …'); process.exit(1); }
