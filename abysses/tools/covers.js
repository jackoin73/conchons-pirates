// node tools/covers.js <dossier>  (serveur local sur :8098 qui sert ce dossier)
const { chromium } = require('playwright');
const out = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['cover-landscape-1920x1080', 960, 540], ['cover-portrait-800x1200', 400, 600], ['cover-square-800x800', 400, 400]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
    await p.goto('http://localhost:8098/'); await p.waitForTimeout(800);
    await p.evaluate(() => {
      const g = window.__game; g.save.disc = 9; g.start(); g.G.bodies = []; g.G.state = 'cover';
      const add = (k, x, y) => g.addBody({ kind: 'c', tier: k }, x, y);
      add(9, 120, 520); add(8, 270, 540); add(6, 300, 420); add(5, 60, 380); add(7, 190, 380); add(4, 330, 320); add(3, 40, 300); add(2, 250, 300); add(1, 130, 280); add(0, 320, 250); add(2, 90, 250);
    });
    await p.waitForTimeout(2500);
    await p.addStyleTag({ content: `#hud,#powers,#hint,#banner,#toast,.panel{display:none!important}
      #ct{position:fixed;left:0;right:0;top:4%;text-align:center;font-family:'Lilita One',cursive;font-size:${Math.round(Math.min(w, h) * 0.16)}px;line-height:.92;color:#3fd1ff;-webkit-text-stroke:${Math.round(Math.min(w, h) * 0.008)}px #4a2a14;text-shadow:0 ${Math.round(Math.min(w, h) * 0.015)}px 0 #4a2a14;transform:rotate(-4deg)}
      #ct span{display:block;color:#ffcf3f;font-size:.62em}` });
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'ct'; d.innerHTML = 'Fusion<span>des Abysses</span>'; document.body.append(d); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/${name}.png` });
  }
  await b.close();
})();
