'use strict';
// Les Enclos (points et carrés) : poser une barrière chacun son tour, fermer un enclos capture le cochon et fait rejouer.
Duo.start({
  id: 'duo-enclos', icon: '🚧', title: ['Les Enclos', 'Pig Pens'], bg: '#8fcf5a', turns: true, hud: 'edge',
  how: ['Pose une barrière chacun ton tour. Ferme un enclos : le cochon est à toi et tu rejoues !', 'Take turns placing fences. Close a pen: the pig is yours and you play again!'],
  // 3 x 5 enclos dont 2 dorés qui valent double : 17 points, jamais d'égalité
  round(K) { K.nx = 3; K.ny = 5; K.c = Math.min(112, (K.H - 150) / 5); K.x0 = 200 - 1.5 * K.c; K.y0 = K.H / 2 - 2.5 * K.c; K.e = {}; K.box = Array.from({ length: 15 }, () => ({ o: -1, v: 1 })); const s = K.shuffle([...Array(15).keys()]); K.box[s[0]].v = K.box[s[1]].v = 2; K.last = null; K.hov = null; },
  near(K, x, y) {
    let b = null, bd = K.c * 0.5; const c = K.c; const t = (k, mx, my) => { const d = Math.hypot(x - mx, y - my); if (d < bd && K.e[k] === undefined) { bd = d; b = k; } };
    for (let j = 0; j <= K.ny; j++) for (let i = 0; i < K.nx; i++) t(`h${i},${j}`, K.x0 + (i + 0.5) * c, K.y0 + j * c); for (let j = 0; j < K.ny; j++) for (let i = 0; i <= K.nx; i++) t(`v${i},${j}`, K.x0 + i * c, K.y0 + (j + 0.5) * c); return b;
  },
  down(K, p, x, y) { K.hov = this.near(K, x, y); }, move(K, p, x, y) { K.hov = this.near(K, x, y); },
  up(K, p, x, y, t, cancel) {
    const k = this.near(K, x, y); K.hov = null; if (cancel || !k || t.p !== K.turn) return; p = K.turn; K.e[k] = p; K.last = k; K.Snd.clack(); let got = 0;
    K.box.forEach((b, n) => { if (b.o >= 0) return; const i = n % 3, j = n / 3 | 0; if ([`h${i},${j}`, `h${i},${j + 1}`, `v${i},${j}`, `v${i + 1},${j}`].every(q => K.e[q] !== undefined)) { b.o = p; got += b.v; const X = K.x0 + (i + 0.5) * K.c, Y = K.y0 + (j + 0.5) * K.c; K.FX.burst(X, Y, [K.COL[p], '#fff', '#ffcf3f'], 18, 220, 7); K.FX.text(p, X, Y, '+' + b.v, '#ffe14a', 30); } });
    if (got) { K.score[p] += got; K.Snd.oink(); K.Snd.coin(); if (K.box.every(b => b.o >= 0)) K.win(K.score[0] > K.score[1] ? 0 : 1); } else K.turn = 1 - p;
  },
  draw(K, cx) {
    const c = K.c; cx.fillStyle = '#7fc04a'; for (let y = 0; y < K.H; y += 60) cx.fillRect(0, y, 400, 30);
    K.box.forEach((b, n) => { const x = K.x0 + n % 3 * c, y = K.y0 + (n / 3 | 0) * c; K.rr(cx, x + 5, y + 5, c - 10, c - 10, 10, b.o < 0 ? '#d8b070' : K.COL[b.o] + 'cc'); if (b.v > 1) K.disc(cx, x + c / 2, y + c / 2, c * 0.36, '#ffe14a88'); K.pig(cx, x + c / 2, y + c / 2, c * 0.23, { rot: (b.o < 0 ? K.turn : b.o) ? Math.PI : 0, col: b.o < 0 ? (b.v > 1 ? '#ffd84a' : '#ffa3c0') : K.SKIN[b.o], dark: b.o < 0 ? (b.v > 1 ? '#d8a010' : '#e07a9a') : K.DARK[b.o], face: b.o < 0 ? 'happy' : 'eat', hat: b.v > 1 ? '👑' : null }); });
    const L = (k, col, w) => { const [i, j] = k.slice(1).split(',').map(Number), h = k[0] === 'h', x = K.x0 + i * c, y = K.y0 + j * c; cx.lineCap = 'round'; cx.strokeStyle = K.INK; cx.lineWidth = w + 5; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + (h ? c : 0), y + (h ? 0 : c)); if (w > 5) cx.stroke(); cx.strokeStyle = col; cx.lineWidth = w; cx.stroke(); };
    for (let j = 0; j <= 5; j++) for (let i = 0; i < 3; i++) if (K.e[`h${i},${j}`] === undefined) L(`h${i},${j}`, '#ffffff55', 4); for (let j = 0; j < 5; j++) for (let i = 0; i <= 3; i++) if (K.e[`v${i},${j}`] === undefined) L(`v${i},${j}`, '#ffffff55', 4);
    for (const k in K.e) L(k, k === K.last ? '#ffe14a' : K.COL[K.e[k]], 9); if (K.hov) L(K.hov, K.COL[K.turn] + 'aa', 9); for (let j = 0; j <= 5; j++) for (let i = 0; i <= 3; i++) K.disc(cx, K.x0 + i * c, K.y0 + j * c, 9, '#a86a32', K.INK, 3);
    for (const p of [0, 1]) K.as(p, () => K.txt(cx, K.turn === p ? K.L('À toi !', 'Your turn!') : '…', 200, K.H - 26, 26, K.turn === p ? '#fff' : '#4a7a2a'));
  },
});
