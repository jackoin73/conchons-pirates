'use strict';
// Passe-Trappe : envoyer tous ses cochons chez l'autre par le petit trou, tous les deux en même temps.
Duo.start({
  id: 'duo-trappe', icon: '🕳️', title: ['Passe-Trappe', 'Sling Pigs'], bg: '#d9a866', to: [1, 3, 5],
  how: ['Tire un cochon en arrière et lâche : vide ton camp par le trou du milieu.', 'Pull a pig back and let go: empty your side through the middle gap.'],
  round(K) { K.q = []; for (const p of [0, 1]) for (let i = 0; i < 5; i++) { const l = K.loc(p, 60 + i * 70, K.H - 110 - (i % 2) * 34); K.q.push({ x: l.x, y: l.y, vx: 0, vy: 0, r: 18, t: null }); } K.gap = 32; },
  side: (K, b) => b.y >= K.H / 2 ? 0 : 1,
  down(K, p, x, y, t) { let best = null, bd = 48; for (const b of K.q) if (!b.t && this.side(K, b) === p) { const d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } } if (best) { best.t = t; K.Snd.pop(); } },
  aim: b => { let x = b.t.sx - b.t.x, y = b.t.sy - b.t.y; const d = Math.hypot(x, y); if (d > 95) { x *= 95 / d; y *= 95 / d; } return { x, y, d: Math.min(95, d) }; },
  up(K, p, x, y, t, c) { const b = K.q.find(b => b.t === t); if (!b) return; const a = this.aim(b); b.t = null; if (c || a.d < 10) return; b.vx = a.x * 9.5; b.vy = a.y * 9.5; K.Snd.whoosh(); },
  drop(K) { for (const b of K.q) b.t = null; },
  key(K, p, d) { if (!d) return; const o = K.q.filter(b => this.side(K, b) === p); if (!o.length) return; const b = K.pick(o), dx = 200 + K.rnd(-25, 25) - b.x, dy = K.H / 2 - b.y, D = Math.hypot(dx, dy); b.vx = dx / D * 750; b.vy = dy / D * 750; K.Snd.whoosh(); },
  update(K, dt) {
    const mid = K.H / 2, N = 4, h = dt / N, G = K.gap, posts = [[200 - G - 6, mid], [200 + G + 6, mid]];
    for (let n = 0; n < N; n++) {
      for (const b of K.q) {
        b.x += b.vx * h; b.y += b.vy * h; const f = Math.pow(0.3, h); b.vx *= f; b.vy *= f; if (Math.hypot(b.vx, b.vy) < 6) b.vx = b.vy = 0;
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.85; } if (b.x > 400 - b.r) { b.x = 400 - b.r; b.vx = -Math.abs(b.vx) * 0.85; } if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.85; } if (b.y > K.H - b.r) { b.y = K.H - b.r; b.vy = -Math.abs(b.vy) * 0.85; }
        if (Math.abs(b.x - 200) > G + 6) { const e = b.r + 6; if (Math.abs(b.y - mid) < e) { const s = b.y >= mid ? 1 : -1; b.y = mid + s * e; if (b.vy * s < 0) { b.vy *= -0.85; K.Snd.tick(); } } }
        else for (const [x, y] of posts) { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 0.01, R = b.r + 6; if (d < R) { const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny; b.x = x + nx * R; b.y = y + ny * R; if (v < 0) { b.vx -= 1.8 * v * nx; b.vy -= 1.8 * v * ny; } } }
      }
      for (let i = 0; i < K.q.length; i++) for (let j = i + 1; j < K.q.length; j++) { const a = K.q[i], b = K.q[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01; if (d < a.r + b.r) { const nx = dx / d, ny = dy / d, o = (a.r + b.r - d) / 2, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (v < 0) { const k = v * 0.95; a.vx += k * nx; a.vy += k * ny; b.vx -= k * nx; b.vy -= k * ny; if (v < -60) K.Snd.clack(); } } }
    }
    for (const b of K.q) { const s = this.side(K, b); if (b.s !== undefined && b.s !== s) { K.Snd.oink(); if (b.t) b.t = null; } b.s = s; }
    const n = [0, 0]; for (const b of K.q) if (Math.abs(b.y - mid) > b.r) n[this.side(K, b)]++; else n[0]++, n[1]++;
    K.n = n; if (!n[0] || !n[1]) K.point(!n[0] ? 0 : 1, { win: K.L('Camp vide !', 'All clear!') });
  },
  draw(K, cx) {
    const mid = K.H / 2, G = K.gap; cx.strokeStyle = '#c08a48'; cx.lineWidth = 2; for (let x = 0; x < 400; x += 50) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, K.H); cx.stroke(); } cx.lineWidth = 8; cx.strokeStyle = K.INK; cx.strokeRect(0, 0, 400, K.H);
    for (const p of [0, 1]) K.as(p, () => { cx.fillStyle = K.COL[p] + '30'; cx.fillRect(0, mid, 400, mid); }); K.rr(cx, -10, mid - 6, 204 - G, 12, 6, '#7a4a24', K.INK, 3); K.rr(cx, 206 + G, mid - 6, 204, 12, 6, '#7a4a24', K.INK, 3);
    for (const b of K.q) { const p = this.side(K, b); if (b.t) { const a = this.aim(b); cx.strokeStyle = '#fff'; cx.lineWidth = 5; cx.setLineDash([8, 7]); cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(b.x + a.x * 1.5, b.y + a.y * 1.5); cx.stroke(); cx.setLineDash([]); cx.strokeStyle = '#ff6b9a'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(b.x - a.x * 0.4, b.y - a.y * 0.4); cx.stroke(); } K.disc(cx, b.x + 2, b.y + 4, b.r, '#0003'); K.pig(cx, b.x, b.y, b.r - 1, { rot: p ? Math.PI : 0, face: b.t ? 'eat' : 'happy' }); }
  },
});
