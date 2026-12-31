'use strict';
// Trouve l'Intrus : la même grille des deux côtés, un seul emoji différent.
Duo.start({
  id: 'duo-intrus', icon: '🔍', title: ['Trouve l’Intrus', 'Odd One Out'], bg: '#6a5acd', to: [3, 5, 7],
  how: ['Un seul dessin est différent dans ta grille. Touche-le avant l’autre !', 'Just one picture in your grid is different. Tap it first!'],
  PAIRS: [['🐷', '🐽'], ['😀', '😃'], ['🐑', '🐐'], ['🐥', '🐤'], ['🙂', '🙃'], ['🍅', '🍎'], ['🍊', '🍑'], ['🐻', '🐶'], ['😐', '😑'], ['🌝', '🌞'], ['🐺', '🦝'], ['🦆', '🦢'], ['😺', '😸'], ['🕐', '🕑'], ['🐄', '🐂'], ['🐭', '🐹'], ['😮', '😯'], ['🌲', '🎄'], ['🧐', '🤓'], ['🥐', '🥖']],
  round(K) { const n = Math.min(7, 4 + ((K.score[0] + K.score[1]) / 2 | 0)); K.n = n; let q; do q = K.pick(this.PAIRS); while (q === K.last); K.last = q; K.pr = Math.random() < 0.5 ? q : [q[1], q[0]]; K.odd = K.irnd(0, n * n - 1); K.sz = Math.min(330, K.H / 2 - 36); K.fz = [0, 0]; K.bad = [-1, -1]; K.ok = -1; K.age = 0; },
  down(K, p, x, y) {
    if (K.fz[p] > 0) return; const l = K.loc(p, x, y), c = K.sz / K.n, x0 = 200 - K.sz / 2, y0 = K.H - 14 - K.sz, X = Math.floor((l.x - x0) / c), Y = Math.floor((l.y - y0) / c); if (X < 0 || Y < 0 || X >= K.n || Y >= K.n) return; const i = Y * K.n + X;
    if (i === K.odd) { K.ok = p; K.Snd.coin(); K.FX.burst(x, y, ['#ffcf3f', '#fff'], 30, 300, 7); K.point(p, { win: K.L('Trouvé !', 'Found it!'), ms: 1900 }); } else { K.fz[p] = 1.5; K.bad[p] = i; K.Snd.bad(); K.buzz(60); }
  },
  update(K, dt) { K.age += dt; for (const p of [0, 1]) { K.fz[p] -= dt; if (K.fz[p] <= 0) K.bad[p] = -1; } },
  draw(K, cx) {
    const c = K.sz / K.n; for (const p of [0, 1]) K.as(p, () => {
      const x0 = 200 - K.sz / 2, y0 = K.H - 14 - K.sz; K.rr(cx, x0 - 6, y0 - 6, K.sz + 12, K.sz + 12, 16, '#fff4dd', K.COL[p], 6); if (K.state === 'count') return;
      for (let i = 0; i < K.n * K.n; i++) { const x = x0 + (i % K.n + 0.5) * c, y = y0 + ((i / K.n | 0) + 0.5) * c, o = i === K.odd; if (o && K.state === 'point') K.disc(cx, x, y, c * 0.5, '#5ad16a'); if (i === K.bad[p]) K.disc(cx, x, y, c * 0.5, '#ff5a5a'); K.emoji(cx, K.pr[o ? 1 : 0], x, y, c * 0.68); }
      if (K.fz[p] > 0 && K.state === 'play') { K.rr(cx, x0 - 6, y0 - 6, K.sz + 12, K.sz + 12, 16, '#2a1a4a88'); K.txt(cx, K.L('Gelé !', 'Frozen!'), 200, y0 + K.sz / 2, 40, '#bfe3ff'); }
    });
  },
});
