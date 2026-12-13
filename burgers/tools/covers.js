// node tools/covers.js <dossier>  (serveur local sur :8099 lancé à la racine du dépôt)
const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['cover-landscape-1920x1080', 960, 540], ['cover-portrait-800x1200', 400, 600], ['cover-square-800x800', 400, 400]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
    await p.goto('http://localhost:8099/burgers/'); await p.waitForTimeout(800);
    await p.evaluate(async () => {
      const g = window.__game; g.start();
      const seq = ['steak', 'cheese', 'salad', 'tomato', 'fish', 'bacon', 'sock', 'onion', 'pig', 'steak', 'donut', 'cheese', 'pickle', 'tire', 'salad', 'gold', 'steak', 'banana'];
      for (const ty of seq) { const G = g.G; G.cur.ty = ty; G.cur.h = { steak: 18, cheese: 7, salad: 10, tomato: 10, fish: 18, bacon: 8, sock: 14, onion: 8, pig: 22, donut: 20, pickle: 8, tire: 20, gold: 22, banana: 14 }[ty];
        G.cur.x = G.stack.at(-1).x + (Math.random() - 0.5) * 6; G.cur.in = 1; g.drop(); }
      const G = g.G; G.txt = []; G.parts = []; G.cur.ty = 'steak'; G.cur.x = G.stack.at(-1).x + 60; G.cur.in = 1;
      G.cam = G.camT = Math.max(0, G.stack.at(-1).y - (innerHeight * 0.45) / 1.2);
    });
    await p.waitForTimeout(500);
    await p.addStyleTag({ content: `#hud,#order,#hint,#banner,#toast,.panel{display:none!important}
      #ct{position:fixed;left:0;right:0;top:5%;text-align:center;font-family:'Lilita One',cursive;font-size:${Math.round(Math.min(w, h) * 0.15)}px;line-height:.92;color:#ffcf3f;-webkit-text-stroke:${Math.round(Math.min(w, h) * 0.008)}px #4a2a14;text-shadow:0 ${Math.round(Math.min(w, h) * 0.015)}px 0 #4a2a14;transform:rotate(-4deg)}
      #ct span{display:block;color:#e8503a;font-size:1.05em}` });
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'ct'; d.innerHTML = 'Tour de<span>Burgers</span>'; document.body.append(d); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/${name}.png` });
  }
  await b.close();
})();
