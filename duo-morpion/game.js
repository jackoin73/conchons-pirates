'use strict';
// Morpion Fuyard : 3 cochons maximum chacun. Au 4e, le plus ancien s'enfuit. Jamais de match nul.
Duo.start({
  id: 'duo-morpion', icon: '❌', title: ['Morpion Fuyard', 'Runaway Tic-Tac-Toe'], bg: '#ffcf7a', to: [2, 3, 5], turns: true, hud: 'edge',
  how: ['Aligne 3 cochons. Mais tu n’en as que 3 : au 4e, le plus ancien s’enfuit !', 'Line up 3 pigs. You only get 3: place a 4th and the oldest runs away!'],
  round(K) { K.g = Array(9).fill(-1); K.o = [[], []]; K.c = 118; K.x0 = 200 - 177; K.y0 = K.H / 2 - 177; K.z = Array(9).fill(0); K.line = null; },
  down(K, p, x, y) {
    const X = Math.floor((x - K.x0) / K.c), Y = Math.floor((y - K.y0) / K.c); if (X < 0 || Y < 0 || X > 2 || Y > 2) return; const i = Y * 3 + X; if (K.g[i] >= 0) { K.Snd.bad(); return; }
    p = K.turn; if (K.o[p].length === 3) { const q = K.o[p].shift(); K.g[q] = -1; K.FX.emo(K.x0 + (q % 3 + 0.5) * K.c, K.y0 + ((q / 3 | 0) + 0.5) * K.c, '💨', 5, 200, 26); K.Snd.whoosh(); } K.g[i] = p; K.o[p].push(i); K.z[i] = 1; K.Snd.pop();
    const L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]].find(l => l.every(k => K.g[k] === p)); if (L) { K.line = L; K.Snd.oink(); for (const k of L) K.FX.burst(K.x0 + (k % 3 + 0.5) * K.c, K.y0 + ((k / 3 | 0) + 0.5) * K.c, ['#ffcf3f', '#fff', K.COL[p]], 14, 260, 7); K.point(p, { win: K.L('Aligné !', 'Three in a row!'), ms: 2200 }); } else K.turn = 1 - p;
  },
  update(K, dt) { K.z = K.z.map(z => Math.max(0, z - dt * 5)); }, idle(K, dt) { this.update(K, dt); },
  draw(K, cx) {
    K.rr(cx, K.x0 - 8, K.y0 - 8, 370, 370, 20, '#a86a32', K.INK, 5);
    for (let i = 0; i < 9; i++) { const x = K.x0 + (i % 3 + 0.5) * K.c, y = K.y0 + ((i / 3 | 0) + 0.5) * K.c, v = K.g[i]; K.rr(cx, x - 54, y - 54, 108, 108, 16, K.line && K.line.includes(i) ? '#ffe14a' : '#fff4dd'); if (v < 0) continue; const old = K.o[v].length === 3 && K.o[v][0] === i && K.turn === v && !K.line; cx.save(); if (old) cx.globalAlpha = 0.45 + Math.sin(K.time * 8) * 0.2; K.token(cx, v, x, y + (old ? Math.sin(K.time * 20) * 2 : 0), 38 * (1 - K.z[i] * 0.6), { rot: v ? Math.PI : 0, face: old ? 'eat' : 'happy' }); cx.restore(); }
    for (const p of [0, 1]) K.as(p, () => { const me = K.turn === p; K.txt(cx, me ? K.L('À toi !', 'Your turn!') : '…', 200, K.H - 30, 28, me ? '#fff' : '#a86a32'); if (me && K.o[p].length === 3) K.txt(cx, K.L('Ton cochon pâle va s’enfuir', 'Your pale pig will run away'), 200, K.H - 66, 17, '#fff'); });
  },
});
