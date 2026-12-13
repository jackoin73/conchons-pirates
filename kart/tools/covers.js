// node tools/covers.js <dossier>  (serveur local sur :8098 lancé depuis kart/)
const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['cover-landscape-1920x1080', 960, 540], ['cover-portrait-800x1200', 400, 600], ['cover-square-800x800', 400, 400]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
    await p.goto('http://localhost:8098/'); await p.waitForTimeout(800);
    await p.evaluate(() => { const g = window.__game; g.race(1); g.G.auto = true; g.G.cd = 0.01; });
    await p.waitForTimeout(4200);
    await p.evaluate(() => { const G = window.__game.G, me = G.me; me.drift = 1; me.dc = 2.5; me.boost = 1;
      const o = G.karts[0]; o.x = me.x + Math.cos(me.a) * 120; o.y = me.y + Math.sin(me.a) * 120; o.spin = 1.2;
      G.proj.push({ x: me.x + Math.cos(me.a) * 60, y: me.y + Math.sin(me.a) * 60, a: me.a, v: 0, target: null, own: me, life: 9 });
      G.state = 'cover'; });
    await p.addStyleTag({ content: `#hud,#hud2,#hint,#banner,#toast,#count,#itemBtn,.steer,.panel{display:none!important}
      #ct{position:fixed;left:0;right:0;top:5%;text-align:center;font-family:'Lilita One',cursive;font-size:${Math.round(Math.min(w, h) * 0.2)}px;line-height:.92;color:#ff6b9a;-webkit-text-stroke:${Math.round(Math.min(w, h) * 0.008)}px #4a2a14;text-shadow:0 ${Math.round(Math.min(w, h) * 0.015)}px 0 #4a2a14;transform:rotate(-4deg)}
      #ct span{display:block;color:#5ad16a;font-size:.8em}` });
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'ct'; d.innerHTML = 'Cochon<span>Kart</span>'; document.body.append(d); });
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/${name}.png` });
  }
  await b.close();
})();
