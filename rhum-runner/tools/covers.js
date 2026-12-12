// node tools/covers.js <dossier>  (serveur local sur :8098)
const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['cover-landscape-1920x1080', 960, 540], ['cover-portrait-800x1200', 400, 600], ['cover-square-800x800', 400, 400]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
    await p.goto('http://localhost:8098/'); await p.waitForTimeout(800);
    await p.evaluate(() => { const g = window.__game; g.start(); g.G.hearts = 99; });
    await p.waitForTimeout(1800);
    await p.evaluate(() => { const g = window.__game, G = g.G; G.drunk = 2; G.wob = 0.5; G.obs = []; G.items = []; G.gaps = [];
      G.obs.push({ ty: 'barrel', x: G.x + 260, w: 40, h: 46 }, { ty: 'gull', x: G.x + 520, y: 110, w: 44, h: 26, vx: 0, ph: 0 });
      for (let i = 0; i < 6; i++) G.items.push({ ty: 'coin', x: G.x + 60 + i * 34, y: 150 + Math.sin(i / 5 * Math.PI) * 50 });
      G.items.push({ ty: 'rum', x: G.x + 330, y: 150 });
      G.pig.y = 120; G.pig.vy = 0; G.pig.ground = false; G.state = 'cover'; });
    await p.addStyleTag({ content: `#hud,#hud2,#hint,#banner,#toast,.panel{display:none!important}
      #ct{position:fixed;left:0;right:0;top:5%;text-align:center;font-family:'Lilita One',cursive;font-size:${Math.round(Math.min(w, h) * 0.17)}px;line-height:.92;color:#ff6b9a;-webkit-text-stroke:${Math.round(Math.min(w, h) * 0.008)}px #4a2a14;text-shadow:0 ${Math.round(Math.min(w, h) * 0.015)}px 0 #4a2a14;transform:rotate(-4deg)}
      #ct span{display:block;color:#ffcf3f;font-size:.62em}` });
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'ct'; d.innerHTML = 'Cochon<span>Rhum Runner</span>'; document.body.append(d); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/${name}.png` });
  }
  await b.close();
})();
