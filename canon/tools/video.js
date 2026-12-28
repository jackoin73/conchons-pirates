// node tools/video.js <dossier>  (serveur local sur :8099, ffmpeg installé)
// Vidéos de présentation : 18 s, sans son, image par image (l'horloge du jeu est avancée à la main).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const out = process.argv[2], FPS = 30, SECS = 18;
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['video-landscape-1920x1080', 960, 540], ['video-portrait-1080x1620', 540, 810]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'en-US' })).newPage();
    await p.addInitScript(() => {
      let cb = null, now = 0;
      performance.now = () => now;
      window.requestAnimationFrame = f => { cb = f; return 1; };
      window.__tick = ms => { now += ms; const f = cb; cb = null; if (f) f(now); };
    });
    await p.goto('http://localhost:8099/'); await p.waitForTimeout(800);
    await p.addStyleTag({ content: '#hint,#superBtn,#toast,.panel{display:none!important}' });
    await p.evaluate(() => {
      const g = window.__game;
      Object.assign(g.save.lv, { cannon: 3, aero: 3, bounce: 4, rocket: 3, luck: 5 });
      g.save.hat = 'pirate'; g.save.marks = 0; g.save.coins = 0; g.save.runs = 0;
      const key = (t, code) => dispatchEvent(new KeyboardEvent(t, { code }));
      // joue tout seul : vise à ~45°, tire à pleine puissance, fusée quand le cochon retombe
      window.__play = () => {
        const G = g.G;
        if (G.state === 'result' || G.state === 'menu') g.startAim();
        else if (G.state === 'aim' && Math.abs(G.ang - 0.75) < 0.05) key('keydown', 'Space');
        else if (G.state === 'power' && G.pow > 0.93) key('keydown', 'Space');
        else if (G.state === 'fly') { const want = G.pig.vy < 0 && G.pig.y < 500 && G.pig.x > 1500; if (want !== G.hold) key(want ? 'keydown' : 'keyup', 'Space'); }
      };
      g.startAim();
    });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `${out}/${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < FPS * SECS; i++) {
      await p.evaluate(ms => { window.__play(); window.__tick(ms / 2); window.__tick(ms / 2); }, 1000 / FPS);
      const img = await p.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log('OK :', name);
  }
  await b.close();
})();
