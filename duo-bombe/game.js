'use strict';
// Patate Chaude : renvoyer la bombe chez l'autre avant qu'elle explose.
Duo.start({
  id: 'duo-bombe', icon: '💣', title: ['Patate Chaude', 'Hot Potato'], bg: '#ffb45e', to: [3, 5, 7],
  how: ['Attrape la bombe et lance-la chez l’autre avant qu’elle explose !', 'Grab the bomb and fling it to the other side before it blows!'],
  round(K) { K.bs = [this.mk(K, K.starter ? -1 : 1)]; K.fuse = K.max = K.rnd(6, 13); K.age = 0; K.tk = 0; },
  mk: (K, s) => ({ x: 200, y: K.H / 2, vx: K.rnd(-90, 90), vy: s * 170, r: 27, a: 0, h: null }),
  side: (K, b) => b.y >= K.H / 2 ? 0 : 1,
  grab(K, p, t) { let best = null, bd = 68; for (const b of K.bs) if (!b.h && this.side(K, b) === p) { const d = Math.hypot(b.x - t.x, b.y - t.y); if (d < bd) { bd = d; best = b; } } if (best) { best.h = t; best.hp = p; best.ht = 0; best.tr = [[t.x, t.y, K.time]]; K.Snd.pop(); } },
  down(K, p, x, y, t) { this.grab(K, p, t); },
  move(K, p, x, y, t) { const b = K.bs.find(b => b.h === t); if (b) { b.tr.push([x, y, K.time]); if (b.tr.length > 12) b.tr.shift(); } else this.grab(K, p, t); },
  up(K, p, x, y, t) { const b = K.bs.find(b => b.h === t); if (b) this.free(K, b); },
  key(K, p, d) { if (d) for (const b of K.bs) if (this.side(K, b) === p) { b.vy = p ? 620 : -620; b.vx += K.rnd(-150, 150); K.Snd.whoosh(); } },
  free(K, b) { const o = b.tr.find(q => K.time - q[2] < 0.12) || b.tr[0], z = b.tr[b.tr.length - 1], d = Math.max(0.016, z[2] - o[2]); b.vx = (z[0] - o[0]) / d; b.vy = (z[1] - o[1]) / d; const s = Math.hypot(b.vx, b.vy); if (s > 1050) { b.vx *= 1050 / s; b.vy *= 1050 / s; } b.h = null; if (s > 120) K.Snd.whoosh(); },
  drop(K) { for (const b of K.bs) if (b.h) { b.h = null; b.vx = b.vy = 0; } },
  update(K, dt) {
    K.age += dt; K.fuse -= dt; const u = 1 - K.fuse / K.max; K.tk -= dt; if (K.tk < 0) { K.tk = K.lerp(0.55, 0.09, u); K.Snd.tick(); }
    if (K.age > 8 && K.bs.length < 2 && K.fuse > 2) { K.bs.push(this.mk(K, Math.random() < 0.5 ? 1 : -1)); K.say(2, K.L('2e bombe !', '2nd bomb!'), 800, '#fff', 34); }
    for (const b of K.bs) {
      if (b.h) { b.ht += dt; const t = b.h; b.vx = b.vy = 0; b.x = K.clamp(t.x, b.r, 400 - b.r); b.y = K.clamp(t.y, b.r, K.H - b.r); if (this.side(K, b) !== b.hp || b.ht > 0.8) this.free(K, b); } // trop longtemps en main : elle glisse
      else { b.x += b.vx * dt; b.y += b.vy * dt; const f = Math.pow(0.5, dt); b.vx *= f; b.vy *= f; if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); } if (b.x > 400 - b.r) { b.x = 400 - b.r; b.vx = -Math.abs(b.vx); } if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * 0.45; } if (b.y > K.H - b.r) { b.y = K.H - b.r; b.vy = -Math.abs(b.vy) * 0.45; } }
      b.a += b.vx * dt * 0.02; if (Math.random() < dt * 30) K.FX.burst(b.x + 16, b.y - 26, ['#ffcf3f', '#ff8a1f', '#fff'], 1, 90, 5);
    }
    if (K.fuse <= 0) { const n = [0, 0]; for (const b of K.bs) { n[this.side(K, b)]++; K.FX.burst(b.x, b.y, ['#ff8a1f', '#ffcf3f', '#444', '#c0202a'], 70, 480, 10); K.FX.emo(b.x, b.y, '🥔', 7, 380, 26); } K.boom = K.bs; K.bs = []; K.FX.shake = 20; K.Snd.boom(); K.point(n[0] === n[1] ? -1 : n[0] > n[1] ? 1 : 0, { lose: K.L('BOUM !', 'KABOOM!') }); }
  },
  draw(K, cx) {
    cx.fillStyle = '#ff9d7a'; cx.fillRect(0, 0, 400, K.H / 2); cx.fillStyle = '#8fd0ff'; cx.fillRect(0, K.H / 2, 400, K.H / 2); cx.strokeStyle = '#fff'; cx.lineWidth = 6; cx.setLineDash([16, 12]); cx.beginPath(); cx.moveTo(0, K.H / 2); cx.lineTo(400, K.H / 2); cx.stroke(); cx.setLineDash([]);
    for (const p of [0, 1]) K.as(p, () => K.pig(cx, 200, K.H - 40, 30, { col: K.SKIN[p], dark: K.DARK[p], face: K.bs.some(b => this.side(K, b) === p) ? 'eat' : 'happy' }));
    const u = K.max ? 1 - K.fuse / K.max : 0; for (const b of K.bs) { const r = b.r * (1 + u * 0.25 + Math.sin(K.time * K.lerp(6, 40, u)) * 0.06 * (0.4 + u)); K.disc(cx, b.x + 3, b.y + 7, r, '#0003'); K.disc(cx, b.x, b.y, r, u > 0.75 && Math.sin(K.time * 40) > 0 ? '#ff4a3a' : '#3a3440', '#1a141e', 4); K.pig(cx, b.x, b.y, r * 0.62, { col: '#d8a860', dark: '#a87a3a', face: 'hurt', rot: b.a }); cx.strokeStyle = '#a86a32'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(b.x + 9, b.y - r + 4); cx.lineTo(b.x + 16, b.y - r - 6); cx.stroke(); }
  },
});
