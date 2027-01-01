'use strict';
// Guerre de Peinture : toucher une case adverse la prend. On joue partout sur l'écran.
// Une case touchée change toujours de camp : pas besoin de savoir quel doigt a touché.
Duo.start({
  id: 'duo-peinture', icon: '🎨', title: ['Guerre de Peinture', 'Paint War'], bg: '#fff4dd', to: [2, 3, 5],
  how: ['Touche les cases de l’autre couleur, partout, pour les voler. 15 secondes !', 'Tap the other colour’s tiles anywhere to steal them. 15 seconds!'],
  round(K) { K.nx = 5; K.ny = 8; const a = K.shuffle(Array.from({ length: 40 }, (_, i) => i % 2)); K.g = a.map(c => ({ c, z: 0, b: 0 })); K.tm = 15; K.nb = 2.5; K.cw = 400 / 5; K.ch = (K.H - 52) / 8; },
  top: (K, r) => r * K.ch + (r > 3 ? 52 : 0), // une bande libre au milieu pour la pause et les scores
  flip(K, i, to) { const g = K.g[i]; if (g.c === to) return; g.c = to; g.z = 1; const x = (i % 5 + 0.5) * K.cw, y = this.top(K, i / 5 | 0) + K.ch / 2; K.FX.burst(x, y, K.COL[to], 7, 200, 7); },
  hit(K, i) { const g = K.g[i], to = 1 - g.c; this.flip(K, i, to); if (g.b) { g.b = 0; const X = i % 5, Y = i / 5 | 0; for (let y = Y - 1; y <= Y + 1; y++) for (let x = X - 1; x <= X + 1; x++) if (x >= 0 && y >= 0 && x < 5 && y < 8) this.flip(K, y * 5 + x, to); K.Snd.boom(); K.FX.shake = 6; } else K.Snd.splat(); },
  down(K, p, x, y) { const m = K.H / 2; if (Math.abs(y - m) < 26) return; this.hit(K, K.clamp((y > m ? y - 52 : y) / K.ch | 0, 0, 7) * 5 + K.clamp(x / K.cw | 0, 0, 4)); },
  key(K, p, d) { if (d) { const o = K.g.map((g, i) => i).filter(i => K.g[i].c !== p); if (o.length) this.hit(K, K.pick(o)); } },
  update(K, dt) {
    const o = Math.ceil(K.tm); K.tm -= dt; if (Math.ceil(K.tm) !== o && K.tm < 5 && K.tm > 0) K.Snd.beep(false); for (const g of K.g) g.z = Math.max(0, g.z - dt * 4);
    K.nb -= dt; if (K.nb < 0) { K.nb = K.rnd(2, 3.5); K.pick(K.g).b = 1; K.Snd.pop(); }
    if (K.tm <= 0) { const n = K.g.filter(g => g.c === 0).length; for (const p of [0, 1]) K.FX.text(p, 200, p ? K.H * 0.38 : K.H * 0.62, `${p ? 40 - n : n} / 40`, '#fff', 34); K.point(n === 20 ? -1 : n > 20 ? 0 : 1, { ms: 2200 }); }
  },
  idle(K, dt) { for (const g of K.g) g.z = Math.max(0, g.z - dt * 4); },
  draw(K, cx) {
    K.g.forEach((g, i) => { const x = i % 5 * K.cw, y = this.top(K, i / 5 | 0), e = 3 + g.z * 8; K.rr(cx, x + e, y + e, K.cw - e * 2, K.ch - e * 2, 14, K.COL[g.c], K.DARK[g.c], 4); K.pig(cx, x + K.cw / 2, y + K.ch / 2, 17, { col: K.SKIN[g.c], dark: K.DARK[g.c], rot: g.c ? Math.PI : 0, face: g.z > 0 ? 'eat' : 'happy' }); if (g.b) K.emoji(cx, '💣', x + K.cw / 2, y + K.ch / 2, 40 + Math.sin(K.time * 10) * 4); });
    const n = K.g.filter(g => g.c === 0).length; K.rr(cx, 60, K.H / 2 - 9, 280, 18, 8, K.COL[1], K.INK, 3); K.rr(cx, 60, K.H / 2 - 9, 280 * n / 40, 16, 8, K.COL[0]); for (const p of [0, 1]) K.as(p, () => K.txt(cx, Math.max(0, Math.ceil(K.tm)), 310, K.H / 2, 24, K.tm < 5 ? '#ffe14a' : '#fff'));
  },
});
