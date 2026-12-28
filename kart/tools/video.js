// node tools/video.js <dossier> [url]  (serveur local sur :8099 lancé à la racine du dépôt, ffmpeg installé)
// Vidéos de présentation : 18 s, sans son, image par image (l'horloge du jeu est avancée à la main).
// Rien ne sort sur Internet : seules les requêtes vers localhost passent. Pour garder les polices du jeu,
// FONTS=<fichier.css> donne une feuille de style locale (polices en data:) servie à la place de Google Fonts.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const out = process.argv[2], URL0 = process.argv[3] || 'http://localhost:8099/kart/', FPS = 30, SECS = 18;
const FONTS = process.env.FONTS ? fs.readFileSync(process.env.FONTS, 'utf8') : null;
const CUTS = [0, 6, 12]; // secondes où commence chaque scène
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h, z] of [['video-landscape-1920x1080', 1280, 720, 1.5], ['video-portrait-1080x1620', 540, 810, 2]]) {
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
      Object.assign(g.save.lv, { engine: 1, tires: 0, turbo: 5, luck: 3 });
      const key = (t, code) => dispatchEvent(new KeyboardEvent(t, { code }));
      const held = { ArrowLeft: false, ArrowRight: false };
      const hold = (code, on) => { if (held[code] !== on) { held[code] = on; key(on ? 'keydown' : 'keyup', code); } };
      let dir = 0, had = false, picks = [];
      // pilote tout seul : vise un point devant sur la piste, tient les virages pour déraper, lance ses bonus
      window.__play = () => {
        const G = g.G, me = G.me, TR = g.TR; if (G.state !== 'race' || G.cd > 0) return;
        const q = TR.S[(me.si + 14 + Math.round(me.v / 40)) % TR.N];
        let d = Math.atan2(q.y - me.y, q.x - me.x) - me.a; d = Math.atan2(Math.sin(d), Math.cos(d));
        if (dir && d * dir < (me.drift && me.dc < 0.62 ? -0.4 : 0)) dir = 0; // garde le dérapage jusqu'au turbo
        if (!dir && Math.abs(d) > 0.22) dir = Math.sign(d);
        hold('ArrowLeft', dir < 0); hold('ArrowRight', dir > 0);
        if (me.item && !had && picks.length) me.item = picks.shift(); // un bonus différent à chaque caisse
        had = !!me.item;
        if (me.item && me.roll <= 0 && me.spin <= 0 && G.karts.some(k => k !== me && Math.hypot(k.x - me.x, k.y - me.y) < 330)) { key('keydown', 'Space'); had = !!me.item; }
      };
      // trois circuits, pris en pleine course
      window.__scene = n => {
        const [track, seed, skip, items] = [[0, 39, 60, ['sausage', 'fart']], [1, 52, 60, ['giant', 'sausage']], [3, 286, 300, ['fart', 'giant']]][n];
        hold('ArrowLeft', false); hold('ArrowRight', false); dir = 0; had = false; picks = items;
        window.__seed(seed); g.race(track); g.G.cd = 0.05; window.__skip(skip);
      };
      window.__log = () => { const G = g.G, m = G.me; return JSON.stringify({ pl: G.place, v: m.v | 0, dr: m.drift, it: m.item, spin: +m.spin.toFixed(1), fall: m.fall, giant: +m.giant.toFixed(1), near: G.karts.filter(k => k !== m && Math.hypot(k.x - m.x, k.y - m.y) < 400).length, got: G.got }); };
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
