// node tools/covers.js <dossier>  (serveur local sur :8099, lancé à la racine du dépôt)
const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['cover-landscape-1920x1080', 960, 540], ['cover-portrait-800x1200', 400, 600], ['cover-square-800x800', 400, 400]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
    await p.goto('http://localhost:8099/ninja-poulet/'); await p.waitForTimeout(800);
    await p.evaluate(() => { const g = window.__game; g.start(); });
    await p.waitForTimeout(300);
    await p.evaluate(() => { const G = window.__game.G, c = G.ck;
      G.rocket = 0; Object.assign(c, { x: 150, y: 2400, vx: 640, vy: 200, wall: false, dash: true }); G.cam = 2400; G.maxY = 2400; G.zone = 1; G.horde = 1900;
      G.segs = [{ ty: 'spike', side: 1, y0: 2420, y1: 2600 }]; G.saws = [{ x: 180, y: 2200, amp: 0, sp: 0, ph: 0, rot: 0.3 }];
      G.foxes = [{ x: 22, side: 0, y0: 2560, y: 2560, amp: 0, sp: 0, ph: 0, ninja: true, cd: 99 }, { x: 338, side: 1, y0: 2330, y: 2330, amp: 0, sp: 0, ph: 1, ninja: false, cd: 99 }];
      G.stars = [{ x: 220, y: 2565, vx: 0, rot: 0.4 }]; G.items = []; for (let i = 0; i < 6; i++) G.items.push({ ty: 'grain', x: 40 + i * 22, y: 2330 + i * 14 });
      G.items.push({ ty: 'egg', x: 250, y: 2470 }); G.state = 'cover'; });
    await p.addStyleTag({ content: `#hud,#combo,#hint,#banner,#toast,.panel{display:none!important}
      #ct{position:fixed;left:0;right:0;top:4%;text-align:center;font-family:'Lilita One',cursive;font-size:${Math.round(Math.min(w, h) * 0.17)}px;line-height:.92;color:#fff;-webkit-text-stroke:${Math.round(Math.min(w, h) * 0.008)}px #4a2a14;text-shadow:0 ${Math.round(Math.min(w, h) * 0.015)}px 0 #4a2a14;transform:rotate(-4deg)}
      #ct span{display:block;color:#e8303a}` });
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'ct'; d.innerHTML = 'Ninja<span>Poulet</span>'; document.body.append(d); });
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/${name}.png` });
  }
  await b.close();
})();
