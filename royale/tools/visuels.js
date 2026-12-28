// node tools/visuels.js <dossier du zip CrazyGames décompressé> <dossier de sortie>  (Playwright et ffmpeg installés)
// Fait les 3 couvertures (le titre pour seul texte) et les 2 vidéos (18 s, sans son) de Pig Royale.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const [, , SRC, OUT] = process.argv;
const PORT = 8097, FPS = 30, SECS = 18;
const srv = http.createServer((q, r) => fs.readFile(path.join(SRC, q.url === '/' ? 'index.html' : path.basename(q.url)), (e, d) => {
  r.writeHead(e ? 404 : 200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(q.url)] || (q.url === '/' ? 'text/html' : 'application/octet-stream') }); r.end(d);
})).listen(PORT);

async function open(b, w, h, dsf) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, locale: 'en-US' });
  await ctx.route(u => u.hostname !== 'localhost', r => r.fulfill({ body: '' }));
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('ERREUR page :', e.message));
  await p.addInitScript(() => localStorage.setItem('cr_sound', 'false'));
  await p.clock.install(); await p.goto(`http://localhost:${PORT}/`);
  // partie d'entraînement dans la page, avec accès à la salle pour mettre en scène
  await p.evaluate(() => {
    const R = Royale.Room; Royale.Room = class extends R { constructor(o) { super(o); window.__room = this; } };
    $('name').value = 'You'; startGame({ offline: true });
  });
  return p;
}

async function cover(b, name, w, h) {
  const p = await open(b, w, h, 1);
  await p.clock.runFor(1000);
  await p.evaluate(() => {
    const u = Math.min(W, H); scale = u / 330;
    const S = [[0, 0.06, -0.5, '#e74c3c', 9], [0.62, 0.16, 2.7, '#3498db', 3], [-0.6, 0.28, 0.5, '#f1c40f', 3], [0.3, 0.62, 3.6, '#2ecc71', 3], [-0.66, -0.24, 0.8, '#9b59b6', 3]];
    const P = [[0.2, -0.1, 11], [0.3, 0.02, 13], [0.17, 0.27, 12], [-0.2, 0.2, 12], [-0.28, 0.0, 13], [-0.13, -0.14, 11]];
    const hw = W / 2 / scale, hh = H / 2 / scale, m = Math.min(hw, hh) * 2;
    G.you = -1; G.fx = [];
    const draw = () => {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); drawSea({ x: 40, y: 20 }, 0);
      ctx.translate(W / 2, H / 2 + H * 0.05); ctx.scale(scale, scale);
      const rect = ctx.fillRect, st = ctx.strokeText, ft = ctx.fillText;
      S.forEach((s, i) => {
        G.roster.set(900 + i, { name: '', color: s[3] });
        // ni nom ni barre de vie sur l'image
        ctx.strokeText = () => {}; ctx.fillText = function (t, x, y) { if (t === '🐷') ft.call(ctx, t, x, y); };
        ctx.fillRect = function (x, y, a, c) { if (a > 40 || c === 5) return; rect.call(ctx, x, y, a, c); };
        const k = i ? 1 : 1.35;
        ctx.save(); ctx.translate(s[0] * hw, s[1] * hh); ctx.scale(k, k);
        drawShip({ id: 900 + i, x: 0, y: 0, a: s[2], fl: 1, hp: 0, mhp: 100, lvl: s[4] }, false); ctx.restore();
        ctx.fillRect = rect; ctx.strokeText = st; ctx.fillText = ft;
      });
      P.forEach(([x, y, r], i) => {
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x * m, y * m + 20, r, r * .5, 0, 0, TAU); ctx.fill();
        for (let j = 1; j < 4; j++) { ctx.fillStyle = `rgba(255,255,255,${0.3 - j * 0.08})`; ctx.beginPath(); ctx.arc(x * m * (1 - j * 0.12), y * m * (1 - j * 0.12), r * (1 - j * 0.15), 0, TAU); ctx.fill(); }
        drawPig(x * m, y * m, r, (i - 2.5) * 0.25);
      });
      // la tempête violette dans les coins
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const R = Math.hypot(W, H) / 2 * 0.86;
      ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H / 2, R, 0, TAU, true); ctx.fillStyle = 'rgba(70,10,90,.5)'; ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(200,120,255,.9)'; ctx.lineWidth = u * 0.01; ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, TAU); ctx.stroke();
    };
    // le jeu continue de redessiner son canvas : on fige notre image par-dessus
    disconnect(); draw(); const im = new Image(); im.id = 'im'; im.src = cv.toDataURL(); document.body.append(im); return im.decode();
  });
  const u = Math.min(w, h);
  await p.addStyleTag({ content: `#hud, .overlay { display: none !important; }
    #im { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 50; }
    #t { z-index: 51; position: fixed; left: 0; right: 0; top: 3.5%; text-align: center; font: 900 ${u * 0.17}px/0.95 "Arial Black", "Trebuchet MS", sans-serif; color: #ff9eb5;
      -webkit-text-stroke: ${u * 0.012}px #1a1a1a; text-shadow: 0 ${u * 0.012}px 0 #1a1a1a; transform: rotate(-3deg); } #t span { display: block; color: #ffd23f; }` });
  await p.evaluate(() => { const d = document.createElement('div'); d.id = 't'; d.innerHTML = 'PIG<span>ROYALE</span>'; document.body.append(d); });
  await p.screenshot({ path: `${OUT}/${name}.png` });
  console.log('OK :', name);
}

async function film(b, name, w, h, dsf) {
  const p = await open(b, w, h, dsf);
  await p.clock.runFor(4500);
  await p.addStyleTag({ content: '#over, #net { display: none !important; }' });
  await p.evaluate(() => {
    let n = 0, tp = 0;
    // joue tout seul : se met de flanc, tire, améliore son bateau ; les ennemis restent proches et la tempête arrive vite
    window.__play = () => {
      const r = window.__room, P = r.ships.get(G.you), t = n++ / 30;
      if (!P || !P.alive || r.phase !== 'play') return;
      P.hp = Math.max(P.hp, r.maxHp(P) * 0.55);
      if (n % 45 === 0) r.giveXp(P, 60);
      if (n % 40 === 20) upgrade(['guns', 'reload', 'guns', 'speed', 'guns', 'range', 'hull'][Math.floor(n / 40) % 7]);
      if (n === 200) { r.storm.step = 1; r.storm.t = 12; r.storm.fromR = 800; r.storm.r = 800; r.storm.fromX = r.storm.x = P.x + 250; r.storm.fromY = r.storm.y = P.y; r.storm.toX = P.x; r.storm.toY = P.y; }
      const d = s => Math.hypot(s.x - P.x, s.y - P.y);
      const en = [...r.ships.values()].filter(s => s !== P && s.alive).sort((a, b) => d(a) - d(b));
      if (!en.length) return;
      if (en.length > 2 && (d(en[1]) > 420) && t - tp > 1.5) { tp = t; en.slice(0, 3).forEach((s, i) => { if (d(s) > 300) { const a = P.a + 0.9 + i * 2.1; s.x = P.x + Math.cos(a) * 330; s.y = P.y + Math.sin(a) * 330; } }); }
      for (const s of en.slice(0, 3)) if (s.hp > 45 && n % 30 === 0 && en.length > 3) s.hp -= 8; else if (en.length < 3) s.hp = Math.max(s.hp, 70); // combats plus rapides pour la vidéo
      const e = en[0], a = Math.atan2(e.y - P.y, e.x - P.x), a2 = a + (d(e) > 240 ? 0.5 : 1.35);
      touchStick = { id: -1, x: 0, y: 0, dx: Math.cos(a2), dy: Math.sin(a2) };
      holdFire = d(e) < 480 ? 1 : 0; holdDash = n % 170 > 160 ? 1 : 0;
    };
  });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `${OUT}/${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < FPS * SECS; i++) {
    await p.evaluate(() => window.__play());
    await p.clock.runFor(i % 3 ? 33 : 34);
    const img = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('OK :', name);
}

(async () => {
  const b = await chromium.launch();
  await Promise.all([
    cover(b, 'cover-landscape-1920x1080', 1920, 1080), cover(b, 'cover-portrait-800x1200', 800, 1200), cover(b, 'cover-square-800x800', 800, 800),
    ...(process.env.SANS_VIDEO ? [] : [film(b, 'video-landscape-1920x1080', 960, 540, 2), film(b, 'video-portrait-1080x1620', 480, 720, 2.25)]),
  ]);
  await b.close(); srv.close();
})();
