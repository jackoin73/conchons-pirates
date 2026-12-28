// node tools/video.js <dossier>  (zip CrazyGames décompressé et servi sur :8099, ffmpeg installé)
// Vidéos de présentation : 18 s, sans son, image par image (l'horloge du jeu est avancée à la main).
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const out = process.argv[2], FPS = 30, SECS = 18;
async function film(b, name, w, h) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'en-US' });
  await ctx.route('**/crazygames-sdk-v3.js', r => r.fulfill({ contentType: 'application/javascript', body: '' }));
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    localStorage.setItem('cp_sound', 'false'); localStorage.setItem('cp_music', 'false');
    let cb = null, now = 0;
    performance.now = () => now;
    window.requestAnimationFrame = f => { cb = f; return 1; };
    window.__tick = ms => { now += ms; const f = cb; cb = null; if (f) f(now); };
  });
  await p.goto('http://localhost:8099/'); await p.waitForTimeout(500);
  await p.addStyleTag({ content: '.overlay, #toast, #announce, #pauseBtn { display: none !important; } body { cursor: none; }' });
  await p.evaluate(() => {
    profile.name = ''; profile.tutoDone = true; startGame(); drawMinimap = () => {}; drawOffscreenArrows = () => {};
    const g = window.__game, close = s => dist2(s.x, s.y, g.player.x, g.player.y);
    let n = 0, lastTp = -999;
    // joue tout seul : se met de flanc, tire, boit une potion, lance le méga-cochon ; les ennemis restent proches
    window.__play = () => {
      const P = g.player, t = n++ / 30;
      if (g.state !== 'play') { const c = document.querySelector('#upgrade .card, #cards button, #cards .card'); if (c) c.click(); return; }
      P.hp = Math.max(P.hp, P.maxHp * 0.7); ZOOM = Math.min(W, H) / 330;
      const en = g.ships.filter(s => s.team === 1 && !s.dead).sort((a, b) => close(a) - close(b));
      if (!en.length) { input.jx = Math.cos(t * 0.3); input.jy = Math.sin(t * 0.3); input.fire = false; }
      else {
        if (close(en[0]) > 330 * 330 && t - lastTp > 2) { lastTp = t; en.slice(0, 2).forEach((s, i) => { const a = P.a + 1.2 + i * 2.6; s.x = P.x + Math.cos(a) * 250; s.y = P.y + Math.sin(a) * 210; }); }
        const e = en[0], a = Math.atan2(e.y - P.y, e.x - P.x), d = Math.sqrt(close(e)), off = d > 260 ? 0.6 : 1.4;
        input.jx = Math.cos(a + off); input.jy = Math.sin(a + off); input.fire = d < 520;
      }
      if (n === 240) drinkRum();
      if (n === 420) { g.rage = 1; launchMega(); }
    };
  });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', `${out}/${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < FPS * SECS; i++) {
    await p.evaluate(ms => { window.__play(); window.__tick(ms / 2); window.__tick(ms / 2); }, 1000 / FPS);
    const img = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('OK :', name);
}
(async () => {
  const b = await chromium.launch();
  await Promise.all([film(b, 'video-landscape-1920x1080', 960, 540), film(b, 'video-portrait-1080x1620', 540, 810)]);
  await b.close();
})();
