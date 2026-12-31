'use strict';
// Compte les Cochons : la ferme traverse l'écran, puis chacun choisit le bon nombre le plus vite possible.
Duo.start({
  id: 'duo-compte', icon: '🔢', title: ['Compte les Cochons', 'Count the Pigs'], bg: '#9bd66a', to: [3, 5, 7],
  how: ['Compte l’animal demandé pendant qu’ils courent, puis choisis vite le bon nombre.', 'Count the right animal as they run, then quickly pick the number.'],
  round(K) {
    const lvl = Math.min(6, K.score[0] + K.score[1]), all = K.shuffle(['🐷', '🐑', '🐔', '🐮', '🐸']); K.ask = all[0]; K.n = K.irnd(3, 7 + lvl); K.ph = 0; K.tm = 5 + lvl * 0.25; K.out = [false, false]; K.pick2 = [null, null]; K.a = [];
    const mk = k => { const d = Math.random() < 0.5 ? 1 : -1, del = K.rnd(0, K.tm - 3.1), v = K.rnd(170, 230 + lvl * 12); K.a.push({ k, d, x: d > 0 ? -30 - del * v : 430 + del * v, v, y: K.H / 2 + K.rnd(-120, 120), w: K.rnd(0, 6) }); };
    for (let i = 0; i < K.n; i++) mk(K.ask); for (let i = K.irnd(4, 7 + lvl); i > 0; i--) mk(K.pick(all.slice(1, 4))); K.a.sort((a, b) => a.y - b.y);
    const s = K.irnd(0, 3); K.opt = [0, 1, 2, 3].map(i => Math.max(1, K.n - s) + i); if (!K.opt.includes(K.n)) K.opt = [1, 2, 3, 4]; K.bw = 88;
  },
  choose(K, p, i) {
    if (K.ph !== 1 || K.out[p]) return; const n = K.opt[i]; K.pick2[p] = i;
    if (n === K.n) { K.Snd.coin(); K.ph = 2; K.point(p, { win: K.L(`Oui, ${K.n} !`, `Yes, ${K.n}!`), lose: K.L(`C’était ${K.n}`, `It was ${K.n}`), ms: 2000 }); }
    else { K.out[p] = true; K.Snd.bad(); K.buzz(60); if (K.out[1 - p]) { K.ph = 2; K.point(-1, { win: K.L(`Raté, c’était ${K.n}`, `Nope, it was ${K.n}`), ms: 2200 }); } }
  },
  down(K, p, x, y) { const l = K.loc(p, x, y); if (l.y > K.H - 130) this.choose(K, p, K.clamp((l.x - 20) / 90 | 0, 0, 3)); },
  update(K, dt) { if (K.ph === 0) { K.tm -= dt; for (const a of K.a) { a.x += a.d * a.v * dt; a.w += dt * 12; } if (K.tm <= 0 && K.a.every(a => a.d > 0 ? a.x > 420 : a.x < -20)) { K.ph = 1; K.wait = 10; K.Snd.beep(true); K.say(2, K.L('Combien ?', 'How many?'), 800, '#ffe14a', 42); } } else if (K.ph === 1) { K.wait -= dt; if (K.wait <= 0) K.point(-1, { win: K.L(`Trop lent ! C’était ${K.n}`, `Too slow! It was ${K.n}`), ms: 2000 }); } },
  draw(K, cx) {
    const m = K.H / 2; cx.fillStyle = '#d8a860'; cx.fillRect(0, m - 145, 400, 290); cx.strokeStyle = '#fff8'; cx.lineWidth = 4; cx.strokeRect(-9, m - 145, 418, 290);
    if (K.ph === 0) for (const a of K.a) { K.disc(cx, a.x, a.y + 15, 14, '#0002'); K.emoji(cx, a.k, a.x, a.y - Math.abs(Math.sin(a.w)) * 8, 36); }
    else if (K.ph === 2 || K.state === 'point') { for (let i = 0; i < K.n; i++) K.emoji(cx, K.ask, 200 + (i % 5 - Math.min(4, K.n - 1) / 2) * 56, m - (Math.ceil(K.n / 5) - 1) * 26 + (i / 5 | 0) * 52, 38); }
    for (const p of [0, 1]) K.as(p, () => { K.rr(cx, 100, K.H - 172, 200, 38, 12, '#fff', K.INK, 3); K.emoji(cx, K.ask, 226, K.H - 153, 30); K.txt(cx, K.L('Compte', 'Count'), 160, K.H - 153, 20, '#ffcf3f'); for (let i = 0; i < 4; i++) { const w = K.pick2[p] === i; K.rr(cx, 22 + i * 90, K.H - 122, 86, 104, 16, K.ph === 0 ? '#ffffff55' : w ? K.opt[i] === K.n ? '#5ad16a' : '#c0202a' : K.COL[p], K.INK, 4); if (K.ph) K.txt(cx, K.opt[i], 65 + i * 90, K.H - 70, 44, '#fff', 0, K.out[p] && !w ? 0.35 : 1); } });
  },
  hud: 'mid',
});
