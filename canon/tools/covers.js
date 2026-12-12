// node tools/covers.js <dossier>  (serveur local sur :8099)
const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h, s] of [['cover-landscape-1920x1080', 960, 540, 2], ['cover-portrait-800x1200', 400, 600, 2], ['cover-square-800x800', 400, 400, 2]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: s })).newPage();
    await p.goto('http://localhost:8099/'); await p.waitForTimeout(800);
    await p.evaluate(([w, h]) => {
      const g = window.__game, G = g.G; g.save.hat = 'pirate'; g.save.marks = 0; g.startAim();
      G.state = 'frozen'; G.ang = 0.75;
      const z = Math.min(w, h) / 330, land = w > h;
      const px = 400, py = (h * 0.38 - 70) / z;
      Object.assign(G.pig, { x: px, y: py, rot: 0.35, vx: 2000, vy: 500, rolling: false });
      G.objs = [{ ty: 'tramp', x: px + 160, y: 0, w: 80 }, { ty: 'tnt', x: px + 330, y: 0, w: 46 }, { ty: 'balloon', x: px + (land ? 420 : 180), y: py * 0.75, ph: 0 }, { ty: 'bird', x: px + (land ? 600 : 250), y: py * 0.45, ph: 1 },
        ...[0, 1, 2, 3, 4].map(i => ({ ty: 'coin', x: px + 80 + i * 34, y: py - 25 - i * 12 }))];
      G.parts = []; for (let i = 0; i < 40; i++) G.parts.push({ x: px - 30 - i * 7, y: py - 12 - i * 2.2 + Math.random() * 10 - 5, vx: 0, vy: 0, life: 9, max: 9, col: i % 2 ? '#ffb020' : '#ff5a20', sz: 6 - i * 0.1, g: 0 });
      G.camLock = { x: px - (land ? 0.04 : 0.02) * w / z, y: 0, z };
      G.cam.x = px; G.parts.forEach(q => q.life = 99);
    }, [w, h]);
    await p.waitForTimeout(200);
    await p.evaluate(() => { window.__game.G.parts.forEach(q => q.max = 99); });
    await p.addStyleTag({ content: `#hud,#hint,#banner,#superBtn,#toast,.panel{display:none!important}
      #ct{position:fixed;left:0;right:0;top:4%;text-align:center;font-family:'Lilita One',cursive;font-size:${Math.round(Math.min(w, h) * 0.17)}px;line-height:.92;color:#ff6b9a;-webkit-text-stroke:${Math.round(Math.min(w, h) * 0.008)}px #4a2a14;text-shadow:0 ${Math.round(Math.min(w, h) * 0.015)}px 0 #4a2a14;transform:rotate(-4deg)}
      #ct span{display:block;color:#ffcf3f}` });
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'ct'; d.innerHTML = 'Cochon<span>Canon</span>'; document.body.append(d); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/${name}.png` });
  }
  await b.close();
})();
