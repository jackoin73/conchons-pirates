// node tools/covers.js <dossier>  (serveur local sur :8099 lancé à la racine du dépôt : npx http-server -p 8099)
const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['cover-landscape-1920x1080', 960, 540], ['cover-portrait-800x1200', 400, 600], ['cover-square-800x800', 400, 400]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
    await p.goto('http://localhost:8099/mamie/'); await p.waitForTimeout(800);
    await p.evaluate(() => { const g = window.__game; g.start(); g.G.shield = 0; g.G.d = 8500; });
    await p.waitForTimeout(1200);
    await p.evaluate(() => { const G = window.__game.G; G.obs = []; G.items = []; G.turbo = 3; G.x = -40;
      G.obs.push({ ty: 'car', x: 100, y: G.d + 260, w: 48, h: 84, vy: 0, c: '#3fa9ff' }, { ty: 'bus', x: -120, y: G.d + 420, w: 64, h: 170, vy: 0, c: '#ffcf3f' },
        { ty: 'car', x: 60, y: G.d + 60, w: 48, h: 84, vy: 0, c: '#e8303a', dead: true, fly: { vx: 0, vy: 0, vr: 0, r: 0.7 } });
      for (let i = 0; i < 5; i++) G.items.push({ ty: 'candy', x: -40, y: G.d + 120 + i * 40 });
      G.items.push({ ty: 'prune', x: 30, y: G.d + 340 });
      G.state = 'cover'; });
    await p.addStyleTag({ content: `#hud,#hud2,#combo,#hint,#banner,#toast,.panel{display:none!important}
      #ct{position:fixed;left:0;right:0;top:5%;text-align:center;font-family:'Lilita One',cursive;font-size:${Math.round(Math.min(w, h) * 0.2)}px;line-height:.92;color:#b05aff;-webkit-text-stroke:${Math.round(Math.min(w, h) * 0.008)}px #4a2a14;text-shadow:0 ${Math.round(Math.min(w, h) * 0.015)}px 0 #4a2a14;transform:rotate(-4deg)}
      #ct span{display:block;color:#ffcf3f}` });
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'ct'; d.innerHTML = 'Mamie<span>Turbo</span>'; document.body.append(d); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/${name}.png` });
  }
  await b.close();
})();
