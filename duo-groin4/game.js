'use strict';
// Groin 4 : puissance 4 couché. Les cochons glissent vers le côté, donc aucun joueur n'a le jeu à l'envers.
Duo.start({
  id: 'duo-groin4', icon: '🟡', title: ['Groin 4', 'Snout Four'], bg: '#7a5ac8', to: [1, 3, 5], turns: true, hud: 'edge',
  how: ['Choisis une rangée : ton cochon glisse jusqu’au mur. Alignes-en 4 pour gagner.', 'Pick a row: your pig slides to the wall. Line up 4 to win.'],
  round(K) { K.g = Array.from({ length: 7 }, () => []); K.c = 54; K.x0 = 38; K.y0 = K.H / 2 - 7 * 27; K.an = null; K.line = null; K.hov = -1; },
  row(K, y) { const r = Math.floor((y - K.y0) / K.c); return r >= 0 && r < 7 ? r : -1; },
  down(K, p, x, y) { K.hov = this.row(K, y); }, move(K, p, x, y) { K.hov = this.row(K, y); },
  up(K, p, x, y, t, cancel) {
    const r = this.row(K, y); K.hov = -1; if (cancel || r < 0 || K.an || t.p !== K.turn) return; if (K.g[r].length >= 6) { K.Snd.bad(); return; }
    K.g[r].push(K.turn); K.an = { r, i: K.g[r].length - 1, x: 430, v: 0 }; K.Snd.whoosh();
  },
  win(K, r, i) { const p = K.g[r][i]; for (const [a, b] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const l = [[r, i]]; for (const s of [1, -1]) for (let k = 1; k < 4; k++) { const R = r + a * k * s, I = i + b * k * s; if (!K.g[R] || I < 0 || K.g[R][I] !== p) break; l.push([R, I]); } if (l.length >= 4) return l; } return null; },
  update(K, dt) {
    const a = K.an; if (!a) return; const tx = K.x0 + (a.i + 0.5) * K.c; a.v += 2600 * dt; a.x -= a.v * dt; if (a.x > tx) return; if (a.v > 200 && !a.b) { a.x = tx; a.b = 1; a.v = -a.v * 0.22; K.Snd.clack(); return; } a.x = tx; K.an = null; const p = K.g[a.r][a.i]; K.line = this.win(K, a.r, a.i);
    if (K.line) { for (const [r, i] of K.line) K.FX.burst(K.x0 + (i + 0.5) * K.c, K.y0 + (r + 0.5) * K.c, ['#ffcf3f', '#fff', K.COL[p]], 14, 260, 7); K.Snd.oink(); K.point(p, { ms: 2600, win: K.L('4 alignés !', '4 in a row!') }); } else if (K.g.every(r => r.length >= 6)) K.point(-1); else K.turn = 1 - p;
  },
  draw(K, cx) {
    const c = K.c; if (K.hov >= 0 && !K.an) { K.rr(cx, 4, K.y0 + K.hov * c + 2, 392, c - 4, 12, K.COL[K.turn] + 'aa'); }
    K.rr(cx, K.x0 - 12, K.y0 - 12, c * 6 + 24, c * 7 + 24, 18, '#4a34a0', K.INK, 5);
    for (let r = 0; r < 7; r++) for (let i = 0; i < 6; i++) { const x = K.x0 + (i + 0.5) * c, y = K.y0 + (r + 0.5) * c; K.disc(cx, x, y, 23, K.hov === r ? '#8a74e0' : '#33227a'); const v = K.g[r][i]; if (v !== undefined && !(K.an && K.an.r === r && K.an.i === i)) { if (K.line && K.line.some(l => l[0] === r && l[1] === i)) K.disc(cx, x, y, 27 + Math.sin(K.time * 12) * 2, '#ffe14a'); K.token(cx, v, x, y, 19, { rot: v ? Math.PI : 0 }); } }
    if (K.an) K.token(cx, K.g[K.an.r][K.an.i], K.an.x, K.y0 + (K.an.r + 0.5) * c, 19, { rot: K.turn ? Math.PI : 0 });
    for (const p of [0, 1]) K.as(p, () => K.txt(cx, K.turn === p ? K.L('À toi : choisis une rangée', 'Your turn: pick a row') : K.L('L’autre réfléchit…', 'The other is thinking…'), 200, K.H - 26, 20, K.turn === p ? '#ffe14a' : '#cbbdf5', 0, 1, 260));
  },
});
