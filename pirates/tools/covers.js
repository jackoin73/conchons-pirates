const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h] of [['cover-landscape-1920x1080', 1920, 1080], ['cover-portrait-800x1200', 800, 1200], ['cover-square-800x800', 800, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'en-US' });
    await ctx.route('**/crazygames-sdk-v3.js', r => r.fulfill({ contentType: 'application/javascript', body: '' }));
    const p = await ctx.newPage();
    await p.goto('http://localhost:8099/'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('cp_sound', 'false'); localStorage.setItem('cp_wild', 'false'); localStorage.setItem('cp_music', 'false'); }); await p.reload(); await p.waitForTimeout(500);
    await p.evaluate(() => { profile.name = ''; profile.tutoDone = true; startGame(); drawMinimap = () => {}; drawOffscreenArrows = () => {}; });
    await p.waitForTimeout(2500);
    await p.evaluate(() => {
      const g = window.__game, P = g.player;
      P.hp = P.maxHp = 99999; P.a = -0.5;
      ZOOM = Math.min(W, H) / 330;
      const hw = W / 2 / ZOOM, hh = H / 2 / ZOOM;
      const pos = [[0.62 * hw, 0.05 * hh, 2.6], [-0.65 * hw, 0.4 * hh, -0.3], [0.35 * hw, 0.7 * hh, 3.5], [-0.5 * hw, -0.25 * hh, 0.9]];
      g.ships.filter(s => s.team === 1).forEach((s, i) => { const q = pos[i % pos.length]; s.x = P.x + q[0]; s.y = P.y + q[1]; s.a = q[2]; });
      input.fire = true;
    });
    await p.evaluate(() => { const g = window.__game; for (const s of g.ships) if (s.team === 1) { s.T = Object.assign({}, s.T, { speed: 0 }); s.hp = s.maxHp = 99999; } });
    await p.waitForTimeout(2300);
    // une bordée de cochons bien visible, et aucun texte autre que le titre (règle de CrazyGames)
    await p.evaluate(() => {
      input.fire = false; const g = window.__game, P = g.player;
      g.state = 'pause'; g.texts = []; g.swimmers = []; g.bombs = [];
      const src = g.pigs[0]; if (!src) throw new Error('aucun cochon en vol');
      const u = Math.min(W, H) / ZOOM;
      g.pigs = [[0.26, -0.10, 34], [0.34, 0.08, 46], [0.22, 0.22, 40], [-0.24, 0.10, 44], [-0.32, -0.06, 36], [-0.2, 0.27, 50]].map(([x, y, z], i) =>
        Object.assign({}, src, { x: P.x + x * u, y: P.y + y * u, z, vx: (x > 0 ? 1 : -1) * 300, vy: 60, wing: i, r: src.r }));
    });
    await p.addStyleTag({ content: `#hud, .overlay, #toast, #announce, #pause { display: none !important; }
      #coverTitle { position: fixed; left: 0; right: 0; top: 4%; text-align: center; font-family: "Arial Black", "Trebuchet MS", sans-serif; font-weight: 900;
        font-size: ${Math.round(Math.min(w, h) * 0.16)}px; line-height: 0.95; color: #ffd166; -webkit-text-stroke: ${Math.round(Math.min(w, h) * 0.012)}px #1a1a1a;
        text-shadow: 0 ${Math.round(Math.min(w, h) * 0.012)}px 0 #1a1a1a; transform: rotate(-3deg); }
      #coverTitle span { display: block; color: #ff6b9a; }` });
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'coverTitle'; d.innerHTML = 'PIRATE<span>PIGS</span>'; document.body.appendChild(d); });
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}/${name}.png` });
    await ctx.close();
  }
  await b.close();
})();
