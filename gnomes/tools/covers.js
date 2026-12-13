// node tools/covers.js <dossier>  (serveur local sur :8099, lancé depuis gnomes/)
const { chromium } = require('playwright');
const out = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['cover-landscape-1920x1080', 960, 540], ['cover-portrait-800x1200', 400, 600], ['cover-square-800x800', 400, 400]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'fr-FR' })).newPage();
    await p.goto('http://localhost:8099/'); await p.waitForTimeout(1500);
    await p.evaluate(() => { const g = window.__game, G = g.G; g.start(); G.revived = true;
      for (let i = 0; i < 40 * 60; i++) { if (G.state === 'lvl') { const o = g.options(); g.choose(o.find(x => x.k === 'w') || o[0]); continue; } G.P.hp = G.P.max; g.step(1 / 60); }
      for (let i = 0; i < 70; i++) { const a = Math.random() * 6.283, d = 150 + Math.random() * 260; G.E.push({ ty: i % 9 === 0 ? 'costaud' : i % 7 === 0 ? 'flamant' : 'gnome', x: G.P.x + Math.cos(a) * d, y: G.P.y + Math.sin(a) * d * 0.7, r: i % 9 === 0 ? 20 : 12, hp: 1e9, max: 1e9, spd: 0, dmg: 0, xp: 0, flash: 0, kx: 0, ky: 0, ph: Math.random() * 6, cd: {}, t: 9, slow: 0 }); }
      G.P.weap = { tondeuse: 5 }; G.bees = []; G.B = []; G.nums = []; G.parts = []; G.picks = []; });
    await p.waitForTimeout(900);
    await p.addStyleTag({ content: `#hud,#hint,#banner,#toast,.panel{display:none!important}
      #ct{position:fixed;left:0;right:0;top:5%;text-align:center;font-family:'Lilita One',cursive;font-size:${Math.round(Math.min(w, h) * 0.16)}px;line-height:.92;color:#ff6b9a;-webkit-text-stroke:${Math.round(Math.min(w, h) * 0.008)}px #4a2a14;text-shadow:0 ${Math.round(Math.min(w, h) * 0.015)}px 0 #4a2a14;transform:rotate(-4deg)}
      #ct span{display:block;color:#7ee06a;font-size:.7em}` });
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'ct'; d.innerHTML = 'Invasion<span>de Gnomes</span>'; document.body.append(d); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/${name}.png` });
  }
  await b.close();
})();
