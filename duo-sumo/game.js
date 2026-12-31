'use strict';
// Sumo à Deux : manche virtuel, relâcher = charge. La plateforme rétrécit.
Duo.start({
  id: 'duo-sumo', icon: '🥋', title: ['Sumo à Deux', 'Sumo for Two'], bg: '#2f7fb8', to: [3, 5, 7],
  how: ['Glisse pour marcher, relâche pour charger ! Pousse l’autre à l’eau.', 'Slide to walk, let go to charge! Push the other into the water.'],
  round(K) { K.s = [0, 1].map(p => ({ x: 200, y: K.H / 2 + (p ? -85 : 85), vx: 0, vy: 0, dx: 0, dy: p ? 1 : -1, r: 29, cd: 0, ch: 0 })); K.R = 172; K.age = 0; },
  charge(K, p) { const s = K.s[p]; if (s.cd > 0) return; s.cd = 1; s.ch = 0.35; s.vx += s.dx * 330; s.vy += s.dy * 330; K.Snd.whoosh(); K.Snd.oink(); },
  up(K, p) { this.charge(K, p); }, key(K, p, d) { if (d) this.charge(K, p); },
  update(K, dt) {
    K.age += dt; K.R = Math.max(78, 172 - Math.max(0, K.age - 4) * 4.2); const cy = K.H / 2, [a, b] = K.s;
    for (const p of [0, 1]) { const s = K.s[p], k = K.stick(p); s.cd -= dt; s.ch -= dt; if (k.on) { const d = Math.hypot(k.x, k.y); s.dx = k.x / d; s.dy = k.y / d; s.vx += k.x * 780 * dt; s.vy += k.y * 780 * dt; } const f = Math.pow(0.07, dt); s.vx *= f; s.vy *= f; s.x += s.vx * dt; s.y += s.vy * dt; }
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, R = a.r + b.r;
    if (d < R) { const nx = dx / d, ny = dy / d, o = (R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const wa = a.ch > 0 ? 0.55 : 1.05, wb = b.ch > 0 ? 0.55 : 1.05, j = -v * 1.25; a.vx -= j * nx * wa; a.vy -= j * ny * wa; b.vx += j * nx * wb; b.vy += j * ny * wb; if (v < -90) { K.Snd.hit(); K.buzz(20); K.FX.shake = Math.min(10, -v / 50); K.FX.emo(a.x + nx * a.r, a.y + ny * a.r, '💥', 2, 120, 24); } } }
    const out = K.s.map(s => Math.hypot(s.x - 200, s.y - cy) > K.R + 6);
    if (out[0] || out[1]) { for (const p of [0, 1]) if (out[p]) { const s = K.s[p]; s.wet = 1; K.FX.burst(s.x, s.y, ['#fff', '#bfe3ff', '#7ec8f0'], 40, 330, 8); } K.Snd.splat(); K.point(out[0] && out[1] ? -1 : out[0] ? 1 : 0, { win: K.L('À l’eau !', 'Splash!'), lose: K.L('Plouf…', 'Plop…') }); }
  },
  draw(K, cx) {
    const cy = K.H / 2; cx.strokeStyle = '#ffffff30'; cx.lineWidth = 4; for (let y = 20; y < K.H; y += 50) { cx.beginPath(); for (let x = -10; x <= 410; x += 20) cx.lineTo(x, y + Math.sin(x * 0.04 + K.time * 1.5 + y) * 6); cx.stroke(); }
    K.disc(cx, 200, cy + 10, K.R, '#7a4a24'); K.disc(cx, 200, cy, K.R, '#f0d090', '#fff', 7); K.disc(cx, 200, cy, 78, null, '#d0a860', 4);
    for (const p of [0, 1]) { const s = K.s[p]; K.disc(cx, s.x + 2, s.y + 6, s.r, '#0002'); cx.strokeStyle = K.COL[p]; cx.lineWidth = 6; cx.globalAlpha = s.cd > 0 ? 0.25 : 1; cx.beginPath(); cx.arc(s.x, s.y, s.r + 6, Math.atan2(s.dy, s.dx) - 0.5, Math.atan2(s.dy, s.dx) + 0.5); cx.stroke(); cx.globalAlpha = 1; K.token(cx, p, s.x, s.y, s.wet ? s.r * 0.7 : s.r, { rot: p ? Math.PI : 0, face: s.wet ? 'hurt' : s.ch > 0 ? 'angry' : 'happy' }); }
  },
});
