'use strict';
// Labyrinthe de Maïs : le même labyrinthe des deux côtés, le premier au centre gagne.
Duo.start({
  id: 'duo-mais', icon: '🌽', title: ['Labyrinthe de Maïs', 'Corn Maze'], bg: '#4f8f2f', to: [2, 3, 5],
  how: ['Glisse dans une direction pour courir. Le premier au champignon du centre gagne !', 'Slide in a direction to run. First to the mushroom in the centre wins!'],
  // Demi-labyrinthe de NX x R cases pour chaque joueur (vu de son côté), rangée 0 contre le centre
  round(K) {
    const X = 8, R = 7 + (K.H > 760 ? 1 : 0); K.nx = X; K.R = R; K.c = Math.min(49, (K.H / 2 - 44) / R); K.x0 = 200 - X * K.c / 2; const N = X * R, open = Array.from({ length: N }, () => [0, 0, 0, 0]), D = [[1, 0], [-1, 0], [0, 1], [0, -1]], seen = new Set(), st = [K.irnd(0, N - 1)]; seen.add(st[0]);
    while (st.length) { const i = Math.random() < 0.75 ? st.length - 1 : K.irnd(0, st.length - 1), c = st[i], x = c % X, y = c / X | 0, o = K.shuffle([0, 1, 2, 3]).find(d => { const a = x + D[d][0], b = y + D[d][1]; return a >= 0 && b >= 0 && a < X && b < R && !seen.has(b * X + a); }); if (o === undefined) { st.splice(i, 1); continue; } const n = (y + D[o][1]) * X + x + D[o][0]; open[c][o] = 1; open[n][o ^ 1] = 1; seen.add(n); st.push(n); }
    K.open = open; K.gate = K.irnd(0, X - 1);
    // départ : la case la plus éloignée de la sortie
    const dist = Array(N).fill(-1), q = [K.gate]; dist[K.gate] = 0; for (const c of q) for (let d = 0; d < 4; d++) if (open[c][d]) { const n = c + D[d][0] + D[d][1] * X; if (dist[n] < 0) { dist[n] = dist[c] + 1; q.push(n); } }
    let far = 0; for (let i = (R - 2) * X; i < N; i++) if (dist[i] > dist[far]) far = i; K.dist = dist; K.D = D; K.pg = [0, 1].map(() => ({ x: far % X, y: far / X | 0, c: far, to: far, k: 0, d: -1, tr: [far] }));
  },
  dir(K, p) { const s = K.stick(p); if (!s.on || Math.hypot(s.x, s.y) < 0.25) return null; const m = p ? -1 : 1, x = s.x * m, y = s.y * m, h = x > 0 ? 0 : 1, v = y > 0 ? 2 : 3; return Math.abs(x) > Math.abs(y) ? [h, Math.abs(y) > 0.3 * Math.abs(x) ? v : -1] : [v, Math.abs(x) > 0.3 * Math.abs(y) ? h : -1]; },
  update(K, dt) {
    for (const p of [0, 1]) {
      const g = K.pg[p]; if (g.c === g.to) { const w = this.dir(K, p); if (!w) continue; if (g.c === K.gate && (w[0] === 3 || w[1] === 3)) { const l = K.loc(p, 200, K.H / 2); K.FX.emo(l.x, l.y, '🌽', 12, 340, 26); K.Snd.oink(); g.win = 1; K.point(p, { win: K.L('Miam !', 'Yum!') }); return; } const d = w.find(d => d >= 0 && K.open[g.c][d]); if (d === undefined) continue; g.to = g.c + K.D[d][0] + K.D[d][1] * K.nx; g.k = 0; }
      g.k += dt * 7.5; const a = g.c, b = g.to, k = Math.min(1, g.k), X = K.nx; g.x = K.lerp(a % X, b % X, k); g.y = K.lerp(a / X | 0, b / X | 0, k); if (k >= 1) { g.c = b; g.tr.push(b); if (g.tr.length > 40) g.tr.shift(); K.Snd.tone('triangle', 300, 260, 0.03, 0.06); }
    }
  },
  draw(K, cx) {
    const c = K.c, X = K.nx, top = K.H - 12 - K.R * c;
    for (const p of [0, 1]) K.as(p, () => {
      K.rr(cx, K.x0, top, X * c, K.R * c, 4, '#e8c890'); const g = K.pg[p]; for (const t of g.tr) K.disc(cx, K.x0 + (t % X + 0.5) * c, top + ((t / X | 0) + 0.5) * c, 4, K.COL[p] + '99');
      cx.lineCap = 'round'; for (const [w, col] of [[9, '#2f5f1a'], [4, '#ffcf3f']]) { cx.lineWidth = w; cx.strokeStyle = col; cx.setLineDash(w === 4 ? [3, 8] : []); cx.beginPath(); for (let i = 0; i < X * K.R; i++) { const x = K.x0 + i % X * c, y = top + (i / X | 0) * c, o = K.open[i]; if (!o[0]) { cx.moveTo(x + c, y); cx.lineTo(x + c, y + c); } if (!o[2]) { cx.moveTo(x, y + c); cx.lineTo(x + c, y + c); } if (i % X === 0) { cx.moveTo(x, y); cx.lineTo(x, y + c); } if (i < X && i !== K.gate) { cx.moveTo(x, y); cx.lineTo(x + c, y); } } cx.stroke(); } cx.setLineDash([]);
      const gx = K.x0 + (K.gate + 0.5) * c; cx.strokeStyle = '#ffe14a'; cx.lineWidth = 5; cx.setLineDash([6, 8]); cx.beginPath(); cx.moveTo(gx, top); cx.lineTo(200, K.H / 2 + 14); cx.stroke(); cx.setLineDash([]); K.token(cx, p, K.x0 + (g.x + 0.5) * c, top + (g.y + 0.5) * c, c * 0.33);
    });
    K.disc(cx, 200, K.H / 2, 22, '#6b4020', '#ffe14a', 4); K.emoji(cx, '🍄', 200, K.H / 2, 26);
  },
});
