// Fabrique <dossier>/apercu.jpg (1200x630), l'image du menu et des liens envoyés aux copains (WhatsApp, Discord…).
// Lancer à la racine : npx http-server -p 8099   puis   node outils/apercus.js [dossier …]   (sans argument : seulement ceux qui manquent)
// Une vraie image de partie, avec le titre du jeu par-dessus.
// Certains jeux (canon, kart, gnomes…) ont une image dessinée exprès : ne pas les refaire.
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const want = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const un = async d => {
    const f = path.join(ROOT, d, 'jeu.json');
    if (!fs.existsSync(f) || (want.length ? !want.includes(d) : fs.existsSync(path.join(ROOT, d, 'apercu.jpg')))) return;
    const g = JSON.parse(fs.readFileSync(f, 'utf8'));
    const c = await b.newContext({ viewport: { width: 800, height: 420 }, deviceScaleFactor: 1.5, locale: 'fr-FR' });
    const p = await c.newPage();
    try {
      await p.goto(`http://localhost:8099/${d}/${g.page || ''}`); await p.waitForTimeout(900);
      await p.evaluate(() => { const x = document.querySelector('#playBtn, #train'); if (x) x.click(); });
      await p.waitForTimeout(700);
      for (let i = 0; i < 4; i++) { await p.mouse.move(400 + (i % 2 ? 90 : -90), 230); await p.mouse.down(); await p.waitForTimeout(140); await p.mouse.up(); await p.waitForTimeout(260); }
      await p.evaluate(t => {
        const nu = document.querySelector('canvas');   // jeu sans canvas (apéro) : on garde sa page derrière le titre
        const s = document.createElement('style');
        s.textContent = "@font-face{font-family:'Lilita One';src:url(/commun/fonts/lilita-one.woff2)}" + (nu ? `body>*:not(canvas):not(#apT){visibility:hidden!important}body>*:not(canvas):not(#apT) *{visibility:hidden!important}` : '') + `
          #apT{position:fixed;z-index:99999;left:0;right:0;bottom:0;padding:46px 26px 16px;background:linear-gradient(transparent,rgba(20,10,30,.82));font:400 62px/1 'Lilita One',cursive;color:#fff;text-shadow:0 4px 0 #a3324a;text-align:left}
          #apT small{display:block;font-size:22px;color:#ffd23f;text-shadow:none;margin-top:8px}`;
        const e = document.createElement('div'); e.id = 'apT'; e.textContent = t.n; const m = document.createElement('small'); m.textContent = t.d; e.append(m);
        document.head.append(s); document.body.append(e);
      }, { n: g.name.fr, d: g.desc.fr });
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
      await p.screenshot({ path: path.join(ROOT, d, 'apercu.jpg'), type: 'jpeg', quality: 72 });
      console.log('OK ' + d);
    } catch (e) { console.log('ÉCHEC ' + d + ' ' + e.message.split('\n')[0]); }
    await c.close();
  };
  const file = fs.readdirSync(ROOT).sort();
  await Promise.all([1, 2, 3, 4].map(async () => { while (file.length) await un(file.shift()); }));
  await b.close();
})();
