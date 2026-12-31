'use strict';
// Hockey Groin : palet en forme de groin, un maillet par joueur, 2e palet si la manche dure.
Duo.start({
  id: 'duo-hockey', icon: '🏒', title: ['Hockey Groin', 'Snout Hockey'], bg: '#e9f6ff', to: [3, 5, 7],
  how: ['Glisse ton doigt pour pousser le groin dans le but d’en face.', 'Slide your finger to knock the snout into the opposite goal.'],
  round(K) {
    K.mal = [0, 1].map(p => { const l = K.loc(p, 200, K.H - 110); return { x: l.x, y: l.y, vx: 0, vy: 0, r: 34 }; });
    K.pucks = [this.puck(K, K.starter ? -1 : 1)]; K.age = 0;
  },
  puck(K, s) { return { x: 200, y: K.H / 2 + s * 40, vx: 0, vy: 0, r: 20, a: 0, st: 0, free: 0, px: 0, py: 0 }; },
  update(K, dt) {
    const H = K.H, G = 78; K.age += dt;
    if (K.age > 14 && K.pucks.length < 2) { K.pucks.push(this.puck(K, 0)); K.pucks[1].vx = K.rnd(-120, 120); K.say(2, K.L('2e groin !', '2nd snout!'), 900, '#ffe14a', 34); K.Snd.oink(); }
    // groin pincé contre un bord ou entre deux maillets : il s'échappe vers le milieu
    for (const q of K.pucks) { q.free -= dt; if (Math.hypot(q.x - q.px, q.y - q.py) > 16 || !K.mal.some(m => Math.hypot(m.x - q.x, m.y - q.y) < m.r + q.r + 3)) { q.px = q.x; q.py = q.y; q.st = 0; } else if ((q.st += dt) > 0.9) { q.st = 0; q.free = 0.35; const a = Math.atan2(H / 2 - q.y, 200 - q.x) + K.rnd(-0.6, 0.6); q.vx = Math.cos(a) * 420; q.vy = Math.sin(a) * 420; K.Snd.oink(); } }
    const N = 4, h = dt / N;
    for (let i = 0; i < N; i++) {
      for (const p of [0, 1]) {
        const m = K.mal[p], t = K.touch(p), k = K.axis(p); let tx = m.x, ty = m.y;
        if (k.on) { tx += k.x * 600 * h; ty += k.y * 600 * h; } else if (t && t.on) { tx = t.x; ty = t.y + (p ? 26 : -26); }
        tx = K.clamp(tx, m.r, 400 - m.r); ty = p ? K.clamp(ty, m.r, H / 2 - m.r) : K.clamp(ty, H / 2 + m.r, H - m.r);
        let dx = tx - m.x, dy = ty - m.y; const d = Math.hypot(dx, dy), mx = 1500 * h; if (d > mx) { dx *= mx / d; dy *= mx / d; }
        m.x += dx; m.y += dy; m.vx = K.lerp(m.vx, dx / h, 0.35); m.vy = K.lerp(m.vy, dy / h, 0.35);
      }
      for (const q of K.pucks) {
        q.x += q.vx * h; q.y += q.vy * h; q.a += q.vx * h * 0.02; const f = Math.pow(0.72, h); q.vx *= f; q.vy *= f;
        if (!(q.free > 0)) for (const m of K.mal) {
          const dx = q.x - m.x, dy = q.y - m.y, d = Math.hypot(dx, dy) || 0.01, R = q.r + m.r; if (d >= R) continue;
          const nx = dx / d, ny = dy / d; q.x = m.x + nx * R; q.y = m.y + ny * R; const v = (q.vx - m.vx) * nx + (q.vy - m.vy) * ny;
          if (v < 0) { q.vx -= 1.75 * v * nx; q.vy -= 1.75 * v * ny; if (v < -80) { K.Snd.clack(); K.FX.burst(q.x - nx * q.r, q.y - ny * q.r, ['#fff', '#bfe3ff'], 6, 160, 4); } }
        }
        const s = Math.hypot(q.vx, q.vy); if (s > 950) { q.vx *= 950 / s; q.vy *= 950 / s; }
        if (q.x < q.r) { q.x = q.r; q.vx = Math.abs(q.vx) * 0.9; K.Snd.tick(); } if (q.x > 400 - q.r) { q.x = 400 - q.r; q.vx = -Math.abs(q.vx) * 0.9; K.Snd.tick(); }
        // coins arrondis : le groin ne reste jamais coincé
        const kx = q.x < 80 ? 80 : q.x > 320 ? 320 : 0, ky = q.y < 80 ? 80 : q.y > H - 80 ? H - 80 : 0; if (kx && ky) { const dx = q.x - kx, dy = q.y - ky, d = Math.hypot(dx, dy); if (d > 60) { const nx = dx / d, ny = dy / d, v = q.vx * nx + q.vy * ny; q.x = kx + nx * 60; q.y = ky + ny * 60; if (v > 0) { q.vx -= 1.9 * v * nx; q.vy -= 1.9 * v * ny; } } }
        const goal = Math.abs(q.x - 200) < G - 6;
        if (!goal) { if (q.y < q.r) { q.y = q.r; q.vy = Math.abs(q.vy) * 0.9; } if (q.y > H - q.r) { q.y = H - q.r; q.vy = -Math.abs(q.vy) * 0.9; } }
        else if (q.y < -4 || q.y > H + 4) { const w = q.y < 0 ? 0 : 1; K.FX.shake = 10; K.FX.emo(q.x, K.clamp(q.y, 20, H - 20), '🐽', 10, 380, 26); K.Snd.oink(); K.point(w, { win: K.L('BUT !', 'GOAL!') }); return; }
      }
      if (K.pucks[1]) { const [a, b] = K.pucks, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01; if (d < a.r + b.r) { const nx = dx / d, ny = dy / d, o = (a.r + b.r - d) / 2, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (v < 0) { a.vx += v * nx; a.vy += v * ny; b.vx -= v * nx; b.vy -= v * ny; } } }
    }
  },
  draw(K, cx) {
    const H = K.H; cx.strokeStyle = '#ff5a5a'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(0, H / 2); cx.lineTo(400, H / 2); cx.stroke(); K.disc(cx, 200, H / 2, 62, null, '#3fa9ff', 4);
    cx.fillStyle = '#9fc4dc'; for (const [x, y] of [[0, 0], [400, 0], [0, H], [400, H]]) { const X = x ? 320 : 80, Y = y ? H - 80 : 80, a = Math.atan2(y - Y, x - X); cx.beginPath(); cx.moveTo(x, y); cx.arc(X, Y, 80, a - Math.PI / 4, a + Math.PI / 4); cx.closePath(); cx.fill(); }
    for (const p of [0, 1]) K.as(p, () => { K.disc(cx, 200, H, 92, K.COL[p] + '22', K.COL[p], 4); K.rr(cx, 122, H - 9, 156, 14, 5, K.INK); cx.fillStyle = K.COL[p]; cx.fillRect(0, H - 6, 122, 6); cx.fillRect(278, H - 6, 122, 6); });
    for (const p of [0, 1]) { const m = K.mal[p]; K.disc(cx, m.x + 2, m.y + 5, m.r, '#0002'); K.disc(cx, m.x, m.y, m.r, K.COL[p], K.INK, 4); K.pig(cx, m.x, m.y, 20, { rot: p ? Math.PI : 0, col: K.SKIN[p], dark: K.DARK[p] }); }
    for (const q of K.pucks) { K.disc(cx, q.x + 2, q.y + 4, q.r, '#0003'); K.disc(cx, q.x, q.y, q.r, '#ff8ab0', K.INK, 4); cx.save(); cx.translate(q.x, q.y); cx.rotate(q.a); for (const s of [-1, 1]) { cx.fillStyle = K.INK; cx.beginPath(); cx.ellipse(s * 7, 0, 4, 7, 0, 0, 6.3); cx.fill(); } cx.restore(); }
  },
});
