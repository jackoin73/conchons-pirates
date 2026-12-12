const { chromium } = require('playwright');
const [,, out, vw, vh, ow, oh, name] = process.argv;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
  const ctx = await b.newContext({ viewport: { width: +vw, height: +vh }, locale: 'en-US', recordVideo: { dir: '/tmp/t/vid', size: { width: +ow, height: +oh } } });
  await ctx.route('**/crazygames-sdk-v3.js', r => r.fulfill({ contentType: 'application/javascript', body: '' }));
  const p = await ctx.newPage();
  await p.goto('http://localhost:8099/'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('cp_sound', 'false'); localStorage.setItem('cp_wild', 'false'); }); await p.reload(); await p.waitForTimeout(300);
  await p.addStyleTag({ content: `.overlay, #toast { display: none !important; } body.intro #announce { visibility: hidden; } #pauseBtn { visibility: hidden; }
    #coverTitle { position: fixed; left: 0; right: 0; top: 4%; text-align: center; font-family: "Arial Black", sans-serif; font-weight: 900; z-index: 50;
      font-size: ${Math.round(Math.min(vw, vh) * 0.16)}px; line-height: 0.95; color: #ffd166; -webkit-text-stroke: ${Math.round(Math.min(vw, vh) * 0.012)}px #1a1a1a;
      text-shadow: 0 ${Math.round(Math.min(vw, vh) * 0.012)}px 0 #1a1a1a; transform: rotate(-3deg); transition: opacity .4s; }
    #coverTitle span { display: block; color: #ff6b9a; } body { cursor: none; }` });
  const t0 = Date.now();
  await p.evaluate(() => {
    document.body.classList.add('intro'); profile.name = ''; profile.tutoDone = true; startGame(); drawMinimap = () => {}; drawOffscreenArrows = () => {};
    const g = window.__game;
    ZOOM = Math.min(W, H) / 330;
    const d = document.createElement('div'); d.id = 'coverTitle'; d.innerHTML = 'PIRATE<span>PIGS</span>'; document.body.appendChild(d);
    window.__frames = 0; const cnt = () => { window.__frames++; requestAnimationFrame(cnt); }; requestAnimationFrame(cnt);
    setInterval(() => {
      const P = g.player; if (!P) return;
      P.hp = Math.max(P.hp, P.maxHp * 0.7);
      ZOOM = Math.min(W, H) / 330;
      const en = g.ships.filter(s => s.team === 1 && !s.dead);
      if (!en.length) { input.jx = Math.cos(g.t * 0.3); input.jy = Math.sin(g.t * 0.3); return; }
      en.sort((a, b) => dist2(a.x, a.y, P.x, P.y) - dist2(b.x, b.y, P.x, P.y));
      const e = en[0], a = Math.atan2(e.y - P.y, e.x - P.x), dd = Math.sqrt(dist2(e.x, e.y, P.x, P.y));
      const off = dd > 320 ? 0.6 : 1.4; // se met de flanc pour tirer
      input.jx = Math.cos(a + off); input.jy = Math.sin(a + off);
      input.fire = dd < 520;
    }, 100);
    // ennemis proches dès le début
    let lastTp = 0;
    setInterval(() => {
      const P = g.player; if (!P) return;
      const en = g.ships.filter(s => s.team === 1 && !s.dead);
      if (!en.length || performance.now() - lastTp < 2500) return;
      en.sort((a, b) => dist2(a.x, a.y, P.x, P.y) - dist2(b.x, b.y, P.x, P.y));
      if (dist2(en[0].x, en[0].y, P.x, P.y) > 480 * 480) { lastTp = performance.now(); en.slice(0, 2).forEach((s, i) => { const a = P.a + 1.2 + i * 2.6; s.x = P.x + Math.cos(a) * 360; s.y = P.y + Math.sin(a) * 300; }); }
    }, 200);
  });
  await p.waitForTimeout(1600);
  await p.evaluate(() => { document.getElementById('coverTitle').style.opacity = 0; setTimeout(() => document.body.classList.remove('intro'), 600); });
  await p.waitForTimeout(7000);
  await p.evaluate(() => drinkRum());
  await p.waitForTimeout(6000);
  await p.evaluate(() => { window.__game.rage = 1; launchMega(); });
  await p.waitForTimeout(4400);
  console.log('fps', await p.evaluate(() => window.__frames) / ((Date.now() - t0) / 1000));
  const v = p.video(); await ctx.close(); const path = await v.path();
  require('fs').renameSync(path, `/tmp/t/vid/${name}.webm`);
  await b.close();
})();
