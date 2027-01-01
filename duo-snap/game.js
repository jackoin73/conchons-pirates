'use strict';
// Cartes Jumelles : deux paquets se retournent, taper le premier quand les deux cartes sont pareilles.
Duo.start({
  id: 'duo-snap', icon: '🃏', title: ['Cartes Jumelles', 'Twin Cards'], bg: '#2f8a5a', to: [3, 5, 7],
  how: ['Tape vite quand les deux cartes sont identiques. Si tu te trompes, l’autre marque !', 'Tap fast when both cards match. Tap wrong and the other scores!'],
  round(K) { const S = K.pick([['🐷', '🐗', '🐽', '🐖'], ['🐶', '🐺', '🦊', '🐻'], ['🍎', '🍅', '🍓', '🍒'], ['😀', '😃', '😄', '😁'], ['🐔', '🐤', '🐣', '🐥']]); K.set = S; K.c = [null, null]; K.i = 0; K.n = 0; K.tm = 0.5; K.z = [0, 0]; K.need = K.irnd(2, 7); K.used = false; },
  twin: K => K.c[0] && K.c[0] === K.c[1],
  tap(K, p) { if (!K.c[1] && !K.c[0]) return; const ok = this.twin(K), w = ok ? p : 1 - p; K.FX.text(p, 200, p ? K.H * 0.28 : K.H * 0.72, ok ? K.L('Jumelles !', 'Twins!') : K.L('Pas pareil !', 'Not the same!'), ok ? '#ffe14a' : '#ff8a7a', 30); if (ok) { K.FX.burst(200, K.H / 2, ['#ffcf3f', '#fff', K.COL[p]], 40, 360, 8); K.Snd.coin(); } else K.Snd.bad(); K.point(w, { ms: 1800 }); },
  down(K, p) { this.tap(K, p); }, key(K, p, d) { if (d) this.tap(K, p); },
  update(K, dt) {
    K.z = K.z.map(z => Math.max(0, z - dt * 6)); K.tm -= dt; if (K.tm > 0) return; const o = K.c[1 - K.i], old = K.c[K.i]; K.n++; let k;
    if (o && K.n > K.need) { k = o; K.need = K.n + K.irnd(3, 7); } else do k = K.pick(K.set); while (k === o || k === old);
    if (k === old) { K.i ^= 1; K.tm = 0.05; return; } K.c[K.i] = k; K.z[K.i] = 1; K.i ^= 1; K.Snd.tap(); K.tm = Math.max(0.5, 1 - K.n * 0.025); if (this.twin(K)) K.tm = Math.max(0.9, K.tm);
  },
  draw(K, cx) {
    const m = K.H / 2; cx.strokeStyle = '#ffffff22'; cx.lineWidth = 3; for (let i = 0; i < 8; i++) K.disc(cx, 200, m, 60 + i * 50, null, '#ffffff14', 3);
    for (const i of [0, 1]) { const x = i ? 290 : 110, s = 1 + K.z[i] * 0.15; cx.save(); cx.translate(x, m); cx.scale(s * Math.max(0.1, 1 - K.z[i]), s); K.rr(cx, -66, -98, 132, 196, 16, '#fff', K.INK, 5); if (K.c[i]) { K.emoji(cx, K.c[i], 0, 46, 66); K.emoji(cx, K.c[i], 0, -46, 66, Math.PI); } else { K.rr(cx, -54, -86, 108, 172, 10, '#ff6b9a'); K.pig(cx, 0, 0, 34); } cx.restore(); }
    for (const p of [0, 1]) K.as(p, () => { K.disc(cx, 200, K.H - 70, 54, K.COL[p], K.INK, 5); K.pig(cx, 200, K.H - 70, 30, { col: K.SKIN[p], dark: K.DARK[p] }); });
  },
});
