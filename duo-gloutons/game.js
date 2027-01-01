'use strict';
// Langues Gloutonnes : la langue part vers l'endroit touché et ramène ce qu'elle attrape.
Duo.start({
  id: 'duo-gloutons', icon: '👅', title: ['Langues Gloutonnes', 'Greedy Tongues'], bg: '#7fd0a0', to: [10, 15, 25],
  how: ['Touche pour lancer ta langue. Attrape les friandises, évite les piments 🌶️ !', 'Tap to shoot your tongue. Grab the treats, dodge the peppers 🌶️!'],
  VAL: { '🍎': 1, '🌽': 1, '🍓': 1, '🍩': 2, '🍰': 2, '⭐': 4, '🌶️': -2 },
  round(K) { K.f = []; K.g = [0, 1].map(p => { const l = K.loc(p, 200, K.H - 46); return { x: l.x, y: l.y, a: p ? Math.PI / 2 : -Math.PI / 2, len: 0, st: 0, got: null, hot: 0, eat: 0 }; }); K.sp = 0; for (let i = 0; i < 6; i++) this.spawn(K, true); },
  spawn(K, any) { const r = Math.random(), k = r < 0.2 ? '🌶️' : r < 0.26 ? '⭐' : r < 0.45 ? K.pick(['🍩', '🍰']) : K.pick(['🍎', '🌽', '🍓']), l = Math.random() < 0.5, v = K.rnd(40, 90) * (k === '⭐' ? 1.9 : 1); K.f.push({ k, x: any ? K.rnd(40, 360) : l ? -25 : 425, y: K.H / 2 + K.rnd(-105, 105), vx: l ? v : -v, w: K.rnd(0, 6) }); },
  shoot(K, p, x, y) { const g = K.g[p]; if (g.st || g.hot > 0) return; let a = Math.atan2(y - g.y, x - g.x); const b = p ? Math.PI / 2 : -Math.PI / 2; a = b + K.clamp(Math.atan2(Math.sin(a - b), Math.cos(a - b)), -1.25, 1.25); g.a = a; g.st = 1; g.len = 0; g.got = null; K.Snd.whoosh(); },
  down(K, p, x, y) { this.shoot(K, p, x, y); }, key(K, p, d) { if (d) { const f = K.pick(K.f.filter(f => f.k !== '🌶️').concat({ x: 200, y: K.H / 2 })); this.shoot(K, p, f.x, f.y); } },
  update(K, dt) {
    K.sp -= dt; if (K.sp < 0 && K.f.length < 9) { K.sp = K.rnd(0.35, 0.9); this.spawn(K); } for (const f of K.f) { f.x += f.vx * dt; f.w += dt * 3; f.dy = Math.sin(f.w) * 8; } K.f = K.f.filter(f => !f.dead && f.x > -40 && f.x < 440);
    for (const p of [0, 1]) {
      const g = K.g[p]; g.hot -= dt; g.eat -= dt; if (!g.st) continue; const mx = K.H * 0.62; g.len += (g.st === 1 ? 1050 : -900) * dt; const tx = g.x + Math.cos(g.a) * g.len, ty = g.y + Math.sin(g.a) * g.len;
      if (g.st === 1) { for (const f of K.f) if (!f.dead && Math.hypot(f.x - tx, f.y + f.dy - ty) < 26) { f.dead = 1; g.got = f; g.st = 2; K.Snd.pop(); break; } if (g.len > mx || tx < 0 || tx > 400) g.st = 2; }
      if (g.st === 2 && g.len <= 20) { g.st = 0; g.len = 0; const f = g.got; g.got = null; if (f) { const v = this.VAL[f.k]; g.eat = 0.3; K.FX.text(p, g.x, g.y + (p ? 60 : -60), (v > 0 ? '+' : '') + v, v > 0 ? '#ffe14a' : '#ff5a5a', 30); if (v < 0) { g.hot = 1.2; K.Snd.bad(); K.buzz(80); K.FX.emo(g.x, g.y, '🔥', 6, 200, 24); } else { K.Snd.coin(); if (v > 3) K.Snd.oink(); } K.add(p, v); if (K.state !== 'play') return; } }
    }
  },
  draw(K, cx) {
    cx.fillStyle = '#6fc090'; cx.fillRect(0, K.H / 2 - 135, 400, 270); cx.strokeStyle = '#ffffff55'; cx.lineWidth = 4; cx.strokeRect(-9, K.H / 2 - 135, 418, 270);
    for (const p of [0, 1]) { const g = K.g[p]; K.disc(cx, g.x, g.y, 58, '#0001'); K.token(cx, p, g.x, g.y, 42, { rot: p ? Math.PI : 0, face: g.hot > 0 ? 'hurt' : g.st || g.eat > 0 ? 'eat' : 'happy', col: g.hot > 0 ? '#ff3a2a' : K.SKIN[p] }); }
    for (const f of K.f) K.emoji(cx, f.k, f.x, f.y + (f.dy || 0), f.k === '⭐' ? 40 : 34, Math.sin(f.w) * 0.2);
    for (const p of [0, 1]) { const g = K.g[p]; if (!g.st) continue; const s = p ? -1 : 1, x0 = g.x, y0 = g.y + s * 22, x = g.x + Math.cos(g.a) * g.len, y = g.y + Math.sin(g.a) * g.len; cx.lineCap = 'round'; cx.strokeStyle = K.INK; cx.lineWidth = 17; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x, y); cx.stroke(); cx.strokeStyle = '#ff5a86'; cx.lineWidth = 11; cx.stroke(); K.disc(cx, x, y, 13, '#ff5a86', K.INK, 3); if (g.got) K.emoji(cx, g.got.k, x, y, 34); }
  },
});
