#!/usr/bin/env node
// Génère tout ce qui dépend de la liste des jeux, à partir des fichiers <dossier>/jeu.json :
//   - commun/games.js (liste PIG_GAMES : page d'accueil + menu « Autres jeux de cochons »)
//   - le tableau des jeux du README (entre les balises JEUX:DEBUT / JEUX:FIN)
//   - la liste écrite en dur dans index.html, les balises de partage de chaque jeu et sitemap.xml (pour Google, Bing et les aperçus de liens)
//   - les copies de commun/*.js et de commun/fonts/ dans chaque jeu (comme outils/synchro.sh)
// Lancé automatiquement par GitHub (.github/workflows/liste-jeux.yml) à chaque fusion sur main.
// Une PR de jeu ne doit donc toucher QUE son dossier : jamais commun/games.js, le README racine ni outils/.
//   node outils/genere.js
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), HOME = 'https://jackoin73.github.io/conchons-pirates/';
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const wr = (f, s) => { const p = path.join(ROOT, f); if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s) { fs.writeFileSync(p, s); console.log('mis à jour : ' + f); } };

// 1. Lire les jeu.json
const games = [];
for (const d of fs.readdirSync(ROOT).sort()) {
  const f = path.join(ROOT, d, 'jeu.json');
  if (!fs.existsSync(f)) continue;
  let g; try { g = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.error(`ERREUR : ${d}/jeu.json n'est pas du JSON valide (${e.message})`); process.exit(1); }
  for (const k of ['id', 'icon', 'name', 'desc']) if (!g[k]) { console.error(`ERREUR : ${d}/jeu.json : champ « ${k} » manquant`); process.exit(1); }
  g.dossier = d; g.url = Object.assign({ web: HOME + d + '/', crazy: '', poki: '' }, g.url || {});
  games.push(g);
}
const ids = games.map(g => g.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
if (dup.length) { console.error('ERREUR : id en double : ' + dup.join(', ')); process.exit(1); }
games.sort((a, b) => (a.ordre ?? 1e9) - (b.ordre ?? 1e9) || a.name.fr.localeCompare(b.name.fr, 'fr'));

// 2. commun/games.js
const q = s => JSON.stringify(s);
const line = g => `  { id: ${q(g.id)}, icon: ${q(g.icon)}, name: { fr: ${q(g.name.fr)}, en: ${q(g.name.en)} }, desc: { fr: ${q(g.desc.fr)}, en: ${q(g.desc.en)} },\n    url: { web: ${q(g.url.web)}, crazy: ${q(g.url.crazy)}, poki: ${q(g.url.poki)} }${g.adulte ? ', adulte: true' : ''} },`;
const old = rd('commun/games.js'), tail = old.slice(old.indexOf('];'));
wr('commun/games.js', `// « Autres jeux de cochons » : promo croisée entre les jeux du studio.
// Sur un portail, on ne montre que les liens vers des jeux publiés sur CE portail (les portails interdisent les liens externes).
// FICHIER GÉNÉRÉ par outils/genere.js à partir des <dossier>/jeu.json : ne pas le modifier à la main.
// La page d'accueil du dépôt (index.html) affiche aussi cette liste.
'use strict';
const PIG_GAMES = [
${games.map(line).join('\n')}
${tail}`);

// 3. README : tableau des jeux
const rows = games.map(g => {
  const play = g.url.web.startsWith(HOME) ? `[/${g.dossier}/](${g.url.web})` : `[${g.url.web.replace(/^https?:\/\//, '').replace(/\/$/, '')}](${g.url.web})`;
  return `| ${g.icon} **${g.name.fr}** (${g.name.en}) | [\`${g.dossier}/\`](${g.dossier}/) | ${play} | ${g.genre || g.desc.fr} |`;
});
const R = rd('README.md'), A = '<!-- JEUX:DEBUT', B = '<!-- JEUX:FIN -->';
if (R.includes(A) && R.includes(B)) {
  const a = R.indexOf(A), b = R.indexOf(B);
  const head = R.slice(a, R.indexOf('\n', a) + 1);
  wr('README.md', R.slice(0, a) + head + `${games.length} jeux.\n\n| Jeu | Dossier | Jouer | Genre |\n|---|---|---|---|\n${rows.join('\n')}\n` + R.slice(b));
}

<<<<<<< HEAD
// 4. Recopier commun/*.js dans chaque jeu qui en a une copie (sauf les versions propres à un jeu, listées ici)
const GARDER = ['pirates/portal.js', 'royale/public/portal.js'];
=======
// 3 bis. Accueil, balises de partage et sitemap.
//   "adulte": true dans jeu.json (alcool, drogue) = rangé en bas de l'accueil, sans image, ni balises, ni sitemap, ni bouton de partage.
//   "pub": false = affiché normalement, mais pas envoyé aux moteurs de recherche.
const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const between = (src, a, b, mid) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) throw new Error('balises ' + a + ' introuvables'); return src.slice(0, i + a.length) + mid + src.slice(j); };
const local = g => g.url.web.startsWith(HOME), rel = g => local(g) ? g.dossier + '/' : g.url.web;
const card = g => {
  const pic = !g.adulte && fs.existsSync(path.join(ROOT, g.dossier, 'apercu.jpg'));
  return `<a class="game" href="${h(rel(g))}">${pic ? `<img src="${g.dossier}/apercu.jpg" alt="" loading="lazy" width="1200" height="630">` : ''}<span class="ic">${g.icon}</span><span class="tx"><b data-en="${h(g.name.en)}">${h(g.name.fr)}</b><small data-en="${h(g.desc.en)}">${h(g.desc.fr)}</small></span></a>`;
};
let home = rd('index.html');
home = between(home, '<!--JEUX-->', '<!--/JEUX-->', '\n' + games.filter(g => !g.adulte).map(card).join('\n') + '\n');
home = between(home, '<!--ADULTES-->', '<!--/ADULTES-->', '\n' + games.filter(g => g.adulte).map(card).join('\n') + '\n');
wr('index.html', home);
for (const g of games) {
  const f = g.dossier + '/index.html';
  if (g.adulte || !local(g) || !fs.existsSync(path.join(ROOT, f))) continue;
  // Une seule ligne, retirée des zips des portails par tools/build.sh (les portails interdisent les liens externes)
  const page = rd(f).replace(/^<!--WEB-->.*\n/m, ''), pic = fs.existsSync(path.join(ROOT, g.dossier, 'apercu.jpg'));
  const d = `${g.desc.fr}. Jeu gratuit, sans téléchargement ni inscription, sur téléphone et ordinateur.`;
  const tags = [['og:type', 'website'], ['og:site_name', 'Jackoin Studio'], ['og:title', g.name.fr], ['og:description', d], ['og:url', g.url.web]].concat(pic ? [['og:image', g.url.web + 'apercu.jpg'], ['og:image:width', '1200'], ['og:image:height', '630']] : [])
    .map(([k, v]) => `<meta property="${k}" content="${h(v)}">`).join('');
  const line = `<!--WEB-->${/name="description"/.test(page) ? '' : `<meta name="description" content="${h(d)}">`}<link rel="canonical" href="${g.url.web}">${tags}<meta name="twitter:card" content="summary_large_image">\n`;
  if (!/^<!--SDK-->/m.test(page)) { console.error(`ERREUR : ${f} : ligne <!--SDK--> manquante`); process.exit(1); }
  wr(f, page.replace(/^<!--SDK-->/m, () => line + '<!--SDK-->'));
}
wr('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [HOME, ...games.filter(g => !g.adulte && g.pub !== false && local(g)).map(g => g.url.web)].map(u => `<url><loc>${u}</loc></url>\n`).join('') + '</urlset>\n');

// 4. Recopier commun/*.js dans chaque jeu qui en a une copie
>>>>>>> origin/main
for (const f of fs.readdirSync(path.join(ROOT, 'commun')).filter(f => f.endsWith('.js'))) {
  const src = rd('commun/' + f);
  for (const d of fs.readdirSync(ROOT)) for (const t of [`${d}/${f}`, `${d}/public/${f}`]) if (d !== 'commun' && !GARDER.includes(t) && fs.existsSync(path.join(ROOT, t))) wr(t, src);
}

// 5. Polices : commun/fonts/ dans chaque jeu qui les utilise (jamais Google Fonts, qui reçoit l'IP des joueurs),
//    et le même tools/build.sh pour tous les jeux du moteur cochon-arcade.js (pour que les polices soient dans les zips)
const uses = d => fs.readdirSync(path.join(ROOT, d)).some(f => /\.(css|js|html)$/.test(f) && rd(`${d}/${f}`).includes('fonts/lilita-one.woff2'));
for (const { dossier: d } of games) {
  if (uses(d)) for (const f of fs.readdirSync(path.join(ROOT, 'commun/fonts'))) {
    const s = path.join(ROOT, 'commun/fonts', f), t = path.join(ROOT, d, 'fonts', f);
    if (!fs.existsSync(t) || !fs.readFileSync(s).equals(fs.readFileSync(t))) { fs.mkdirSync(path.dirname(t), { recursive: true }); fs.copyFileSync(s, t); console.log(`mis à jour : ${d}/fonts/${f}`); }
  }
  if (fs.existsSync(path.join(ROOT, d, 'cochon-arcade.js')) && fs.existsSync(path.join(ROOT, d, 'tools/build.sh'))) wr(`${d}/tools/build.sh`, rd('outils/modele-arcade/tools/build.sh'));
}
console.log(`OK : ${games.length} jeux`);
