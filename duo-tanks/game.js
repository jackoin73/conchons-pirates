'use strict';
// Tracteurs de Combat : un seul doigt. Le tracteur tourne tout seul ; toucher = tirer, maintenir = avancer.
Duo.start({
  id: 'duo-tanks', icon: '🚜', title: ['Tracteurs de Combat', 'Battle Tractors'], bg: '#b98a4e', to: [3, 5, 7],
  how: ['Ton tracteur tourne tout seul. Touche pour tirer, reste appuyé pour avancer.', 'Your tractor spins on its own. Tap to shoot, hold to drive.'],
  round(K) {
    const H = K.H; K.t = [0, 1].map(p => ({ x: p ? 60 : 340, y: p ? 70 : H - 70, a: p ? Math.PI / 2 : -Math.PI / 2, d: 1, on: false, cd: 0, r: 17 })); K.b = []; K.walls = []; K.age = 0;
    // murs symétriques : personne n'est avantagé
    const add = (x, y, w, h) => { K.walls.push({ x, y, w, h }); if (Math.abs(x + w / 2 - 200) > 1 || Math.abs(y + h / 2 - H / 2) > 1) K.walls.push({ x: 400 - x - w, y: H - y - h, w, h }); };
    const f = K.irnd(0, 3); if (f === 0) { add(150, H / 2 - 14, 100, 28); add(70, H * 0.68, 26, 100); add(230, H * 0.72, 110, 26); }
    if (f === 1) { add(0, H / 2 - 14, 110, 28); add(170, H * 0.6, 26, 110); add(260, H * 0.78, 90, 26); } if (f === 2) { add(187, H / 2 - 70, 26, 140); add(50, H * 0.7, 120, 26); add(300, H * 0.6, 26, 80); }
    if (f === 3) { add(80, H * 0.6, 26, 26); add(187, H * 0.6, 26, 26); add(294, H * 0.6, 26, 26); add(130, H * 0.75, 26, 26); add(240, H * 0.75, 26, 26); add(187, H / 2 - 13, 26, 26); }
  },
  press(K, p) { const t = K.t[p]; t.on = true; if (t.cd <= 0 && K.b.filter(b => b.p === p).length < 4) { t.cd = 0.45; K.b.push({ p, x: t.x + Math.cos(t.a) * 24, y: t.y + Math.sin(t.a) * 24, vx: Math.cos(t.a) * 270, vy: Math.sin(t.a) * 270, n: 0, t: 0 }); K.Snd.hiss(0.15, 0.4, 1500); K.FX.burst(t.x + Math.cos(t.a) * 24, t.y + Math.sin(t.a) * 24, '#fff', 5, 120, 4); } },
  rel(K, p) { const t = K.t[p]; if (t.on) { t.on = false; t.d *= -1; } },
  down(K, p) { this.press(K, p); }, up(K, p) { if (!K.touch(p)) this.rel(K, p); }, key(K, p, d) { d ? this.press(K, p) : this.rel(K, p); }, drop(K) { for (const t of K.t) t.on = false; },
  hits: (w, x, y, r) => { const cx = Math.max(w.x, Math.min(x, w.x + w.w)), cy = Math.max(w.y, Math.min(y, w.y + w.h)), dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); return d < r ? { dx, dy, d, cx, cy } : null; },
  update(K, dt) {
    K.age += dt; const sp = 125 + Math.min(60, K.age * 2);
    for (const t of K.t) {
      t.cd -= dt; if (t.on) { t.x += Math.cos(t.a) * sp * dt; t.y += Math.sin(t.a) * sp * dt; } else t.a += t.d * 2.7 * dt;
      t.x = K.clamp(t.x, t.r, 400 - t.r); t.y = K.clamp(t.y, t.r, K.H - t.r);
      for (const w of K.walls) { const h = this.hits(w, t.x, t.y, t.r); if (h) { if (h.d > 0.01) { t.x = h.cx + h.dx / h.d * t.r; t.y = h.cy + h.dy / h.d * t.r; } else t.y += t.y > K.H / 2 ? 3 : -3; } }
    }
    const [a, b] = K.t, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < 34) { const o = (34 - d) / 2; a.x -= dx / d * o; a.y -= dy / d * o; b.x += dx / d * o; b.y += dy / d * o; }
    const dead = [false, false];
    for (let i = 0; i < 3; i++) for (const s of K.b) {
      if (s.dead) continue; const h = dt / 3; s.t += h; const bo = () => { s.n++; if (s.n > 3) s.dead = 1; else K.Snd.tick(); };
      s.x += s.vx * h; if (s.x < 6 || s.x > 394) { s.x = K.clamp(s.x, 6, 394); s.vx *= -1; bo(); } else if (K.walls.some(w => this.hits(w, s.x, s.y, 6))) { s.x -= s.vx * h; s.vx *= -1; bo(); }
      s.y += s.vy * h; if (s.y < 6 || s.y > K.H - 6) { s.y = K.clamp(s.y, 6, K.H - 6); s.vy *= -1; bo(); } else if (K.walls.some(w => this.hits(w, s.x, s.y, 6))) { s.y -= s.vy * h; s.vy *= -1; bo(); }
      for (const p of [0, 1]) if (!s.dead && (p !== s.p || s.n > 0) && Math.hypot(K.t[p].x - s.x, K.t[p].y - s.y) < 22) { s.dead = 1; dead[p] = true; }
    }
    K.b = K.b.filter(s => !s.dead);
    if (dead[0] || dead[1]) { for (const p of [0, 1]) if (dead[p]) { const t = K.t[p]; t.dead = 1; K.FX.burst(t.x, t.y, ['#ff8a1f', '#ffcf3f', '#c0202a', '#444'], 60, 420, 9); K.FX.emo(t.x, t.y, '🥓', 5, 320, 24); } K.FX.shake = 14; K.Snd.boom(); K.point(dead[0] && dead[1] ? -1 : dead[0] ? 1 : 0, { win: K.L('Boum !', 'Boom!'), lose: K.L('Tracteur en panne…', 'Tractor down…') }); }
  },
  draw(K, cx) {
    cx.fillStyle = '#a87a40'; for (let y = 0; y < K.H; y += 40) cx.fillRect(0, y, 400, 18);
    for (const w of K.walls) { K.rr(cx, w.x, w.y + 5, w.w, w.h, 6, '#0003'); K.rr(cx, w.x, w.y, w.w, w.h, 6, '#e8c84a', K.INK, 3); cx.strokeStyle = '#b8962a'; cx.lineWidth = 2; for (let x = w.x + 8; x < w.x + w.w - 3; x += 9) { cx.beginPath(); cx.moveTo(x, w.y + 4); cx.lineTo(x, w.y + w.h - 4); cx.stroke(); } }
    for (const p of [0, 1]) {
      const t = K.t[p]; if (t.dead) continue; cx.save(); cx.translate(t.x, t.y); cx.rotate(t.a); cx.strokeStyle = K.COL[p] + '88'; cx.lineWidth = 3; cx.setLineDash([5, 7]); cx.beginPath(); cx.moveTo(26, 0); cx.lineTo(90, 0); cx.stroke(); cx.setLineDash([]);
      for (const s of [-1, 1]) { K.rr(cx, -18, s * 16 - 5, 20, 10, 4, '#333'); K.rr(cx, 6, s * 13 - 4, 12, 8, 3, '#333'); } K.rr(cx, -17, -12, 34, 24, 6, K.COL[p], K.INK, 3); K.rr(cx, 8, -4, 19, 8, 3, '#555', K.INK, 2); K.pig(cx, -4, 0, 10, { rot: Math.PI / 2, col: K.SKIN[p], dark: K.DARK[p], face: 'angry' }); cx.restore();
    }
    for (const s of K.b) { K.disc(cx, s.x, s.y, 7, s.p ? '#ff5a5a' : '#3fa9ff', '#fff', 2); }
  },
});
