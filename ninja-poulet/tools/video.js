// node tools/video.js <dossier> [url]  (serveur local sur :8099 lancé à la racine du dépôt, ffmpeg installé)
// Vidéos de présentation : 18 s, sans son, image par image (l'horloge du jeu est avancée à la main).
// Rien ne sort sur Internet : seules les requêtes vers localhost passent. Pour garder les polices du jeu,
// FONTS=<fichier.css> donne une feuille de style locale (polices en data:) servie à la place de Google Fonts.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const out = process.argv[2], URL0 = process.argv[3] || 'http://localhost:8099/ninja-poulet/', FPS = 30, SECS = 18;
const FONTS = process.env.FONTS ? fs.readFileSync(process.env.FONTS, 'utf8') : null;
const CUTS = [0, 10]; // secondes où commence chaque scène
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
      Object.assign(g.save.lv, { shield: 2, start: 0, magnet: 2, fury: 1, egg: 5 }); g.save.best = 800; g.save.runs = 9;
      const key = (t, code) => dispatchEvent(new KeyboardEvent(t, { code }));
      const PW = 360, R = 17, DT = 1 / 60;
      // simule un saut (départ dans w s, coup de pied après k s) ; renvoie une note, -1e9 si danger
      const rate = (w, k) => {
        const G = g.G, c = G.ck, side = c.side, gone = new Set(); let x = c.x, y = c.y - 80 * w, vx = side ? -640 : 640, vy = G.fury > 0 ? 820 : 700, dash = false, score = -w * 60, t = w;
        if (c.wallT + w < 0.19) score += 25;
        const at = tt => { for (const s of G.segs) if (s.ty === 'spike' && s.side === side && c.y - 90 * tt > s.y0 - 14 && c.y - 90 * tt < s.y1 + 14) return true; return false; };
        if (at(w)) return -1e9;
        for (let i = 0; i < 60; i++) {
          t += DT; if (k >= 0 && !dash && t - w >= k) { dash = true; vx = Math.sign(vx) * 1500; vy = Math.max(vy, 120); }
          vy -= 1600 * DT; x += vx * DT; y += vy * DT;
          for (const f of G.foxes) { if (f.dead || gone.has(f)) continue; const fy = f.y0 + Math.sin((G.t + t) * f.sp + f.ph) * f.amp, fx = f.side ? PW - 22 : 22, d = Math.hypot(fx - x, fy - y);
            if (d < R + 26) { if (dash && d < R + 18) { score += 80; gone.add(f); } else if (!dash) return -1e9; } }
          for (const s of G.stars) if (!s.dead && !dash && Math.hypot(s.x + s.vx * t - x, s.y - y) < R + 16) return -1e9;
          for (const s of G.saws) if (!s.dead && Math.hypot(PW / 2 + Math.sin((G.t + t) * s.sp + s.ph) * s.amp - x, s.y - y) < R + 30) return -1e9;
          for (const it of G.items) if (!it.dead && !gone.has(it) && Math.hypot(it.x - x, it.y - y) < (it.ty === 'egg' ? R + 12 : 60)) { gone.add(it); score += it.ty === 'egg' ? 120 : 6; }
          if (x <= R || x >= PW - R) break;
        }
        const ls = x <= R ? 0 : 1;
        for (const s of G.segs) if (s.side === ls && y > s.y0 - 20 && y < s.y1 + 20) { if (s.ty === 'spike') return -1e9; score -= 20; }
        for (const f of G.foxes) if (!f.dead && !gone.has(f) && f.side === ls && Math.abs(f.y - y) < 60) return -1e9;
        return score + (y - c.y) * 0.4;
      };
      let kick = -1, air = 0, wasWall = true;
      // grimpe tout seul : à chaque mur, compare les sauts possibles et prend le meilleur
      window.__play = () => {
        const G = g.G, c = G.ck; if (G.state !== 'run' || G.rocket > 0) return;
        if (!c.wall) { air = wasWall ? 0 : air + DT; wasWall = false; if (kick >= 0 && air >= kick - DT / 2 && !c.dashUsed) { key('keydown', 'Space'); kick = -1; } return; }
        wasWall = true; if (c.wallT < 0.05) return;
        let best = -1e9, bw = 0, bk = -1;
        for (const w of [0, 0.05, 0.1, 0.2, 0.3, 0.45]) for (const k of [-1, 0.05, 0.12, 0.2, 0.28, 0.36]) { const s = rate(w, k); if (s > best) { best = s; bw = w; bk = k; } }
        if (best > -1e8 ? bw === 0 : G.fury > 0 && c.wallT > 0.1) { kick = bk; key('keydown', 'Space'); }
      };
      // départ dans le dojo, puis la nuit étoilée
      window.__scene = n => {
        const [seed, from] = [[8, 450], [42, 5600]][n];
        window.__seed(seed); kick = -1; wasWall = true; g.start();
        for (let i = 0; i < 9000 && g.G.maxY < from; i++) { g.G.shield = 5; window.__skip(1); } // montée non filmée
        const G = g.G; G.shield = 2; G.warn = 0; G.horde = Math.min(G.horde, G.ck.y - 600);
      };
      window.__log = () => { const G = g.G; return JSON.stringify({ st: G.state, m: G.maxY / 10 | 0, combo: G.combo, kills: G.kills, fury: +G.fury.toFixed(1), rocket: G.rocket > 0, sh: G.shield, zone: G.zone, by: G.deathBy }); };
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
