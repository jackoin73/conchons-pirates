'use strict';
// Pétanque au Cochonnet : le cochonnet est vivant et trottine entre les lancers.
// 3 boules chacun. C'est au joueur le plus loin de jouer, comme à la vraie pétanque.
Duo.start({
  id: 'duo-petanque', icon: '🐖', title: ['Pétanque au Cochonnet', 'Piglet Pétanque'], bg: '#dcb878', to: [3, 5, 9], turns: true, hud: 'edge',
  how: ['Glisse vers l’arrière et lâche pour lancer. Le plus près du cochonnet marque !', 'Drag back and let go to throw. Closest to the piglet scores!'],
  round(K) { K.j = { x: 200 + K.rnd(-90, 90), y: K.H / 2 + K.rnd(-22, 22), r: 13, vx: 0, vy: 0, tx: 0, ty: 0, m: 0.3 }; K.b = []; K.left = [3, 3]; K.aim = null; K.mv = false; K.end = 0; },
  from: (K, p) => K.loc(p, 200, K.H - 62),
  vec(t) { let x = t.sx - t.x, y = t.sy - t.y; const d = Math.hypot(x, y); if (d > 130) { x *= 130 / d; y *= 130 / d; } return { x, y, d: Math.min(130, d) }; },
  down(K, p, x, y, t) { if (!K.mv && !K.aim) K.aim = t; },
  up(K, p, x, y, t, cancel) {
    if (K.aim !== t) return; K.aim = null; const v = this.vec(t); p = K.turn; if (cancel || K.mv || v.d < 14 || (p ? v.y < 8 : v.y > -8)) return; const f = this.from(K, p), s = v.d / 130, sp = 150 + s * 560;
    K.b.push({ p, x: f.x, y: f.y, vx: v.x / v.d * sp, vy: v.y / v.d * sp, r: 17, a: 0 }); K.left[p]--; K.mv = true; K.Snd.whoosh();
  },
  drop(K) { K.aim = null; },
  dist: (K, b) => Math.hypot(b.x - K.j.x, b.y - K.j.y),
  best(K, p) { return Math.min(1e9, ...K.b.filter(b => b.p === p).map(b => this.dist(K, b))); },
  update(K, dt) {
    if (!K.mv) return; const all = [...K.b, K.j], N = 4, h = dt / N; let mv = false;
    for (let n = 0; n < N; n++) {
      for (const b of all) { const s = Math.hypot(b.vx, b.vy); if (s > 0) { const q = Math.max(0, s - 330 * h) / s; b.vx *= q; b.vy *= q; b.x += b.vx * h; b.y += b.vy * h; b.a = (b.a || 0) + s * h * 0.04; } if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > 400 - b.r) { b.x = 400 - b.r; b.vx = -Math.abs(b.vx) * 0.6; } if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.6; } if (b.y > K.H - b.r) { b.y = K.H - b.r; b.vy = -Math.abs(b.vy) * 0.6; } }
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01; if (d >= a.r + b.r) continue; const nx = dx / d, ny = dy / d, o = (a.r + b.r - d) / 2, mb = b === K.j ? K.j.m : 1, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (v < 0) { const J = -1.85 * v / (1 + 1 / mb); a.vx -= J * nx; a.vy -= J * ny; b.vx += J * nx / mb; b.vy += J * ny / mb; if (v < -30) { K.Snd.clack(); if (b === K.j) K.Snd.oink(); } } }
    }
    for (const b of all) if (b.vx || b.vy) mv = true; if (mv) return;
    K.mv = false; const A = this.best(K, 0), B = this.best(K, 1);
    if (!K.left[0] && !K.left[1]) { const w = A < B ? 0 : 1, lim = Math.max(A, B) === 1e9 ? 1e9 : w ? A : B, n = K.b.filter(b => b.p === w && this.dist(K, b) < lim).length; K.point(w, { n, ms: 2600, win: K.L(`+${n} point${n > 1 ? 's' : ''} !`, `+${n} point${n > 1 ? 's' : ''}!`), lose: K.L('Trop loin…', 'Too far…') }); return; }
    // le cochonnet trottine un peu (jamais après la dernière boule)
    const t = K.time * 7, L = K.rnd(8, 26); K.j.x = K.clamp(K.j.x + Math.cos(t) * L, 30, 370); K.j.y = K.clamp(K.j.y + Math.sin(t) * L, 170, K.H - 170); for (const b of K.b) { const dx = K.j.x - b.x, dy = K.j.y - b.y, d = Math.hypot(dx, dy) || 0.01; if (d < 30) { K.j.x = b.x + dx / d * 31; K.j.y = b.y + dy / d * 31; } }
    const a = this.best(K, 0), b = this.best(K, 1); let nx = a > b ? 0 : b > a ? 1 : 1 - K.turn; if (!K.left[nx]) nx = 1 - nx; K.turn = nx; K.say(nx, K.tx().your, 700, '#ffe14a', 32);
  },
  draw(K, cx) {
    cx.fillStyle = '#cfa862'; for (let i = 0; i < 90; i++) cx.fillRect((i * 97) % 400, (i * 173) % K.H, 4, 3); cx.strokeStyle = '#a86a32'; cx.lineWidth = 10; cx.strokeRect(0, 0, 400, K.H);
    const A = this.best(K, 0), B = this.best(K, 1); if (K.b.length) { const w = A < B ? 0 : 1; K.disc(cx, K.j.x, K.j.y, Math.min(A, B), K.COL[w] + '22', K.COL[w] + '88', 2); }
    const J = K.lerp; K.jx = K.jx === undefined || K.mv ? K.j.x : J(K.jx, K.j.x, 0.15); K.jy = K.jy === undefined || K.mv ? K.j.y : J(K.jy, K.j.y, 0.15); K.disc(cx, K.jx + 1, K.jy + 4, 13, '#0002'); K.pig(cx, K.jx, K.jy, 13, { rot: K.turn ? Math.PI : 0 });
    for (const b of K.b) { K.disc(cx, b.x + 2, b.y + 5, b.r, '#0003'); K.disc(cx, b.x, b.y, b.r, K.COL[b.p], K.INK, 3); cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.strokeStyle = '#ffffff99'; cx.lineWidth = 3; cx.beginPath(); cx.arc(0, 0, 10, 0, 4.5); cx.stroke(); cx.restore(); }
    for (const p of [0, 1]) K.as(p, () => { const me = K.turn === p && !K.mv && K.state === 'play'; for (let i = 0; i < K.left[p]; i++) K.disc(cx, me && !i ? 200 : 70 + i * 30, me && !i ? K.H - 62 : K.H - 24, me && !i ? 17 : 11, K.COL[p], K.INK, 3); if (me && !K.aim) K.txt(cx, K.L('Tire en arrière et lâche', 'Drag back and release'), 200, K.H - 100, 18, '#fff'); });
    if (K.aim) { const v = this.vec(K.aim), f = this.from(K, K.turn), s = v.d / 130; if (v.d > 14) { cx.strokeStyle = s > 0.8 ? '#ff5a5a' : s > 0.45 ? '#ffcf3f' : '#5ad16a'; cx.lineWidth = 8; cx.lineCap = 'round'; cx.setLineDash([2, 14]); cx.beginPath(); cx.moveTo(f.x, f.y); cx.lineTo(f.x + v.x * 1.5, f.y + v.y * 1.5); cx.stroke(); cx.setLineDash([]); K.as(K.turn, () => K.txt(cx, Math.round(s * 100) + ' %', 262, K.H - 62, 20)); } }
  },
});
