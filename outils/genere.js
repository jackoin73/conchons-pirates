#!/usr/bin/env node
// Écrit tout ce qui dépend de la liste des jeux, à partir des fiches <dossier>/jeu.json :
//   - les cartes du menu (index.html, entre les balises JEUX)
//   - le tableau des jeux du README (entre les balises JEUX:DEBUT / JEUX:FIN)
//   - l'aperçu du lien de chaque jeu quand on l'envoie à un copain (ligne <!--WEB--> de son index.html)
// Lancé automatiquement par GitHub (.github/workflows/liste-jeux.yml) à chaque fusion sur main.
//   node outils/genere.js
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), HOME = 'https://jackoin73.github.io/conchons-pirates/';
const CATS = [['deux', '👫 À deux sur un téléphone', '👫 Two on one phone'], ['action', '⚔️ Action', '⚔️ Action'], ['adresse', '🎯 Adresse', '🎯 Skill'], ['reflexion', '🧠 Réflexion', '🧠 Puzzle'], ['sport', '🏆 Sport', '🏆 Sport'], ['soiree', '🍻 Soirée (adultes)', '🍻 Party (adults)']];
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), ex = f => fs.existsSync(path.join(ROOT, f));
const wr = (f, s) => { if (!ex(f) || rd(f) !== s) { fs.writeFileSync(path.join(ROOT, f), s); console.log('mis à jour : ' + f); } };
const stop = m => { console.error('ERREUR : ' + m); process.exit(1); };
const h = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const between = (src, a, b, mid) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) stop(`balises ${a} introuvables`); return src.slice(0, i + a.length) + mid + src.slice(j); };

// 1. Lire les fiches
const games = [], ids = new Set();
for (const d of fs.readdirSync(ROOT).sort()) {
  if (!ex(d + '/jeu.json')) continue;
  let g; try { g = JSON.parse(rd(d + '/jeu.json')); } catch (e) { stop(`${d}/jeu.json n'est pas du JSON valide (${e.message})`); }
  for (const k of ['id', 'icon', 'name', 'desc', 'cat']) if (!g[k]) stop(`${d}/jeu.json : champ « ${k} » manquant`);
  if (!CATS.some(c => c[0] === g.cat)) stop(`${d}/jeu.json : « cat » doit être ${CATS.map(c => c[0]).join(', ')}`);
  if (ids.has(g.id)) stop('id en double : ' + g.id); ids.add(g.id);
  g.dossier = d; g.chemin = d + '/' + (g.page || ''); g.image = ex(d + '/apercu.jpg');
  if (!ex(g.chemin + 'index.html')) stop(`${g.chemin}index.html manquant`);
  games.push(g);
}
games.sort((a, b) => (a.ordre ?? 1e9) - (b.ordre ?? 1e9) || a.name.fr.localeCompare(b.name.fr, 'fr'));

// 2. Menu des jeux
const card = g => {
  const r = g.record ? ` data-r="${h([g.record.cle, g.record.champ === undefined ? 'best' : g.record.champ, g.record.unite || ''].join('|'))}"` : '';
  return `<a class="game" href="${g.chemin}" data-d="${g.dossier}" data-m="${h([g.name.fr, g.name.en, g.genre || ''].join(' '))}"${g.copains ? ' data-copains="1"' : ''}${r}>${g.image ? `<img src="${g.dossier}/apercu.jpg" alt="" loading="lazy" width="1200" height="630">` : ''}` +
    `<span class="tx"><b><span aria-hidden="true">${g.icon}</span> <span data-en="${h(g.name.en)}">${h(g.name.fr)}</span></b><small data-en="${h(g.desc.en)}">${h(g.desc.fr)}</small><span class="rec" hidden></span></span></a>`;
};
wr('index.html', between(rd('index.html'), '<!--JEUX-->', '<!--/JEUX-->', '\n' + CATS.filter(c => games.some(g => g.cat === c[0])).map(([c, fr, en]) =>
  `<section data-c="${c}"><h2 data-en="${en}">${fr}</h2><div class="list">\n${games.filter(g => g.cat === c).map(card).join('\n')}\n</div></section>\n`).join('')));

// 3. Tableau du README
const rows = games.map(g => `| ${g.icon} **${g.name.fr}** (${g.name.en}) | [\`${g.dossier}/\`](${g.dossier}/) | [Jouer](${HOME}${g.chemin}) | ${g.genre || g.desc.fr} |`);
const R = rd('README.md'), a = R.indexOf('<!-- JEUX:DEBUT'), b = R.indexOf('<!-- JEUX:FIN -->');
if (a < 0 || b < 0) stop('balises JEUX introuvables dans README.md');
wr('README.md', R.slice(0, R.indexOf('\n', a) + 1) + `${games.length} jeux.\n\n| Jeu | Dossier | Lien | Genre |\n|---|---|---|---|\n${rows.join('\n')}\n` + R.slice(b));

// 4. Aperçu du lien de chaque jeu (WhatsApp, Discord…)
for (const g of games) {
  const f = g.chemin + 'index.html', page = rd(f).replace(/^<!--WEB-->.*\n/m, '');
  const tags = [['og:type', 'website'], ['og:title', g.name.fr], ['og:description', g.desc.fr], ['og:url', HOME + g.chemin]];
  if (g.image) tags.push(['og:image', HOME + g.dossier + '/apercu.jpg'], ['og:image:width', '1200'], ['og:image:height', '630']);
  wr(f, page.replace('</head>', () => `<!--WEB-->${tags.map(([k, v]) => `<meta property="${k}" content="${h(v)}">`).join('')}<meta name="twitter:card" content="summary_large_image">\n</head>`));
}
console.log(`OK : ${games.length} jeux`);
