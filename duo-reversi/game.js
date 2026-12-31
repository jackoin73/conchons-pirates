'use strict';
// Cochons Retournés : reversi 6 x 6, parties courtes.
Duo.start({
  id: 'duo-reversi', icon: '🔄', title: ['Cochons Retournés', 'Flipped Pigs'], bg: '#3f7f5a', turns: true, hud: 'edge',
  how: ['Encadre les cochons de l’autre pour les retourner. Le plus de cochons à la fin gagne.', 'Trap the other’s pigs between yours to flip them. Most pigs at the end wins.'],
  round(K) { K.c = 62; K.x0 = 200 - 186; K.y0 = K.H / 2 - 186; K.g = Array(36).fill(-1); K.g[14] = K.g[21] = 1; K.g[15] = K.g[20] = 0; K.z = Array(36).fill(0); K.ok = this.moves(K, K.turn); K.last = -1; this.cnt(K); },
  cnt(K) { K.score = [0, 1].map(p => K.g.filter(v => v === p).length); },
  flips(K, i, p) { if (K.g[i] >= 0) return []; const X = i % 6, Y = i / 6 | 0, r = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const l = []; let x = X + a, y = Y + b; while (x >= 0 && y >= 0 && x < 6 && y < 6 && K.g[y * 6 + x] === 1 - p) { l.push(y * 6 + x); x += a; y += b; } if (l.length && x >= 0 && y >= 0 && x < 6 && y < 6 && K.g[y * 6 + x] === p) r.push(...l); } return r; },
  moves(K, p) { return K.g.map((_, i) => i).filter(i => this.flips(K, i, p).length); },
  down(K, p, x, y) {
    const X = Math.floor((x - K.x0) / K.c), Y = Math.floor((y - K.y0) / K.c); if (X < 0 || Y < 0 || X > 5 || Y > 5) return; const i = Y * 6 + X; if (!K.ok.includes(i)) { K.Snd.bad(); return; } p = K.turn;
    const f = this.flips(K, i, p); K.g[i] = p; K.last = i; K.z[i] = 1; f.forEach(j => { K.g[j] = p; K.z[j] = 1 + Math.hypot(j % 6 - X, (j / 6 | 0) - Y) * 0.25; }); K.Snd.pop(); if (f.length > 3) K.Snd.oink(); K.FX.text(p, x, y, '+' + (f.length + 1), '#ffe14a', 26); this.cnt(K);
    K.turn = 1 - p; K.ok = this.moves(K, 1 - p); if (!K.ok.length) { K.ok = this.moves(K, p); K.turn = p; if (!K.ok.length) K.win(K.score[0] === K.score[1] ? -1 : K.score[0] > K.score[1] ? 0 : 1); else { K.say(1 - p, K.L('Aucun coup, tu passes', 'No move, you skip'), 1300, '#ddd', 24); K.say(p, K.L('Rejoue !', 'Play again!'), 1300, '#ffe14a', 34); } }
  },
  update(K, dt) { K.z = K.z.map(z => Math.max(0, z - dt * 3.5)); }, idle(K, dt) { this.update(K, dt); },
  draw(K, cx) {
    const c = K.c; K.rr(cx, K.x0 - 7, K.y0 - 7, 386, 386, 14, '#2a5a3c', K.INK, 5);
    for (let i = 0; i < 36; i++) { const x = K.x0 + (i % 6 + 0.5) * c, y = K.y0 + ((i / 6 | 0) + 0.5) * c, v = K.g[i], z = K.z[i]; K.rr(cx, x - 29, y - 29, 58, 58, 8, i === K.last ? '#a8d86a' : (i + (i / 6 | 0)) % 2 ? '#6fb05a' : '#7fc06a'); if (v >= 0) { const k = z > 0 && z < 1 ? Math.abs(1 - 2 * z) : 1, w = z >= 0.5 && i !== K.last ? 1 - v : v; cx.save(); cx.translate(x, y); cx.scale(Math.max(0.08, k), 1); K.token(cx, w, 0, 3, 21, { rot: w ? Math.PI : 0 }); cx.restore(); } else if (K.ok.includes(i) && K.state === 'play') K.disc(cx, x, y, 10 + Math.sin(K.time * 5) * 1.5, K.COL[K.turn] + 'cc', '#fff', 2); }
    for (const p of [0, 1]) K.as(p, () => K.txt(cx, K.turn === p ? K.L('À toi !', 'Your turn!') : '…', 200, K.H - 28, 28, K.turn === p ? '#ffe14a' : '#a8d8b8'));
  },
});
