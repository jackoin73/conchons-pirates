// node tools/video.js <dossier> [url]  (serveur local sur :8099 lancé à la racine du dépôt, ffmpeg installé)
// Vidéos de présentation : 18 s, sans son, image par image (l'horloge du jeu est avancée à la main).
// Rien ne sort sur Internet : seules les requêtes vers localhost passent. Pour garder les polices du jeu,
// FONTS=<fichier.css> donne une feuille de style locale (polices en data:) servie à la place de Google Fonts.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const out = process.argv[2], URL0 = process.argv[3] || 'http://localhost:8099/burgers/', FPS = 30, SECS = 18;
const FONTS = process.env.FONTS ? fs.readFileSync(process.env.FONTS, 'utf8') : null;
const CUTS = [0, 6, 12]; // secondes où commence chaque scène
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h, z] of [['video-landscape-1920x1080', 960, 540, 2], ['video-portrait-1080x1620', 540, 810, 2]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: z, locale: 'en-US' });
    await ctx.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return r.continue();
      if (FONTS && u.hostname === 'fonts.googleapis.com') return r.fulfill({ contentType: 'text/css', body: FONTS });
      return r.abort();
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => { console.error('ERREUR page :', e.message); process.exitCode = 1; });
    await p.addInitScript(() => {
      // horloge, minuteries, animations CSS et hasard sous contrôle : la vidéo est la même à chaque rendu
      let cb = null, now = 0, id = 0, seed = 7; const timers = new Map(), anims = new WeakMap();
      performance.now = () => now;
      window.requestAnimationFrame = f => { cb = f; return 1; };
      window.setTimeout = (f, ms = 0) => { timers.set(++id, { f, at: now + ms }); return id; };
      window.clearTimeout = i => { timers.delete(i); };
      Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
      window.__seed = s => { seed = s; };
      window.__tick = ms => {
        now += ms;
        for (const [i, q] of timers) if (q.at <= now) { timers.delete(i); q.f(); }
        const f = cb; cb = null; if (f) f(now);
      };
      window.__anim = ms => { for (const a of document.getAnimations()) { const v = (anims.get(a) || 0) + ms; anims.set(a, v); a.pause(); a.currentTime = v; } };
    });
    await p.goto(URL0); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
    await p.addStyleTag({ content: '#hint,#toast,.panel{display:none!important}' });
    await p.evaluate(() => {
      const g = window.__game;
      Object.assign(g.save.lv, { wide: 2, slow: 0, glue: 4, tip: 0 }); g.save.best = 60; g.save.runs = 9;
      const key = (t, code) => dispatchEvent(new KeyboardEvent(t, { code }));
      let nb = 0, prev = null;
      // empile tout seul : lâcher parfait la plupart du temps, un peu à côté tous les 5 pour montrer la tranche
      window.__play = () => {
        const G = g.G, c = G.cur; if (G.state !== 'run' || !c) return;
        const top = G.stack[G.stack.length - 1], dx = c.x - top.x, off = nb % 5 === 3 ? -c.dir * 26 : 0, e = (dx - off) * c.dir;
        if (c.in >= 1 && e > -4 && e < 12) { nb++; key('keydown', 'Space'); }
      };
      // monte vite (sans filmer) jusqu'à n étages
      const climb = n => { const G = g.G; while (G.n < n) { G.cur.x = G.stack[G.stack.length - 1].x + (G.n % 6 === 4 ? 9 : 0); key('keydown', 'Space'); } for (let i = 0; i < 90; i++) window.__tick(1000 / 60); G.txt = []; };
      // cuisine, nuages et avions, puis espace et lune
      window.__scene = n => {
        const [seed, from, ord] = [[1, 9, { c: 7, k: 'p', n: 13, r: 90 }], [5, 36, { c: 6, k: 'h', n: 44, r: 110 }], [14, 91, { c: 4, k: 'h', n: 97, r: 210 }]][n];
        window.__seed(seed); g.save.ord = ord; nb = 0; g.start(); climb(from);
      };
      window.__log = () => { const G = g.G; return JSON.stringify({ st: G.state, n: G.n, combo: G.combo, w: G.stack[G.stack.length - 1].w | 0, zone: G.zone }); };
      window.__skip = n => { for (let i = 0; i < n; i++) { window.__play(); window.__tick(1000 / 60); } };
    });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `${out}/${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < FPS * SECS; i++) {
      const k = CUTS.indexOf(i / FPS); if (k >= 0) await p.evaluate(n => window.__scene(n), k);
      await p.evaluate(ms => { for (let j = 0; j < 2; j++) { window.__play(); window.__tick(ms / 2); } window.__anim(ms); }, 1000 / FPS);
      if (process.env.LOG && i % 30 === 0) console.log(name, i / FPS, await p.evaluate(() => window.__log()));
      const img = await p.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log('OK :', name); await ctx.close();
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
