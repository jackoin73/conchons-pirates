#!/usr/bin/env node
// Génère tout ce qui dépend de la liste des jeux, à partir des fichiers <dossier>/jeu.json :
//   - commun/games.js (liste PIG_GAMES : page d'accueil + menu « Autres jeux de cochons »)
//   - le tableau des jeux du README (entre les balises JEUX:DEBUT / JEUX:FIN)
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
const line = g => `  { id: ${q(g.id)}, icon: ${q(g.icon)}, name: { fr: ${q(g.name.fr)}, en: ${q(g.name.en)} }, desc: { fr: ${q(g.desc.fr)}, en: ${q(g.desc.en)} },\n    url: { web: ${q(g.url.web)}, crazy: ${q(g.url.crazy)}, poki: ${q(g.url.poki)} } },`;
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

// 4. Recopier commun/*.js dans chaque jeu qui en a une copie (sauf les versions propres à un jeu, listées ici)
const GARDER = ['pirates/portal.js', 'royale/public/portal.js'];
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
