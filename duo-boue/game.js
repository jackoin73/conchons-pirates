'use strict';
// Traces de Boue : chaque cochon laisse une trace. Toucher à gauche ou à droite pour tourner. Toucher une trace = perdu.
Duo.start({
  id: 'duo-boue', icon: '🐾', title: ['Traces de Boue', 'Mud Trails'], bg: '#8fcf5a', to: [3, 5, 7],
  how: ['Appuie à gauche ou à droite pour tourner. Ne touche aucune trace de boue !', 'Press left or right to turn. Never touch a mud trail!'],
  round(K) {
    K.c = 4; K.gw = 100; K.gh = Math.ceil(K.H / 4); K.g = new Uint8Array(K.gw * K.gh); K.gt = new Float32Array(K.gw * K.gh); K.age = 0;
    K.s = [0, 1].map(p => ({ x: p ? 130 : 270, y: p ? 110 : K.H - 110, a: p ? Math.PI / 2 : -Math.PI / 2, turn: 0, hole: K.rnd(1.5, 3), pts: [[]] })); K.berry = null; K.nb = 3;
  },
  update(K, dt) {
    K.age += dt; const sp = 92 + Math.min(70, K.age * 3), dead = [false, false];
    for (const p of [0, 1]) {
      const s = K.s[p], t = K.touch(p), k = K.axis(p); let q = 0; if (k.on) q = Math.sign(k.x) * (p ? -1 : 1); else if (t && t.on) q = K.loc(p, t.x, t.y).x < 200 ? -1 : 1;
      s.a += q * 2.9 * dt; const v = sp * (s.fast > 0 ? 1.6 : 1); s.fast -= dt; s.x += Math.cos(s.a) * v * dt; s.y += Math.sin(s.a) * v * dt; s.hole -= dt; const gap = s.hole < 0; if (s.hole < -0.32) { s.hole = K.rnd(1.8, 3.4); s.pts.push([]); }
      if (!gap) {
        const l = s.pts[s.pts.length - 1], z = l[l.length - 1]; if (!z || Math.hypot(z[0] - s.x, z[1] - s.y) > 3) l.push([s.x, s.y]);
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = (s.x / 4 | 0) + i, Y = (s.y / 4 | 0) + j; if (X >= 0 && Y >= 0 && X < K.gw && Y < K.gh) { const n = Y * K.gw + X; if (!K.g[n]) { K.g[n] = p + 1; K.gt[n] = K.age; } } }
      }
      for (const da of [-0.7, 0, 0.7]) { const x = s.x + Math.cos(s.a + da) * 8, y = s.y + Math.sin(s.a + da) * 8; if (x < 0 || y < 0 || x >= 400 || y >= K.H) { dead[p] = true; break; } const n = (y / 4 | 0) * K.gw + (x / 4 | 0); if (K.g[n] && !(K.g[n] === p + 1 && K.age - K.gt[n] < 0.35)) dead[p] = true; }
      if (K.berry && Math.hypot(K.berry.x - s.x, K.berry.y - s.y) < 24) { K.berry = null; K.nb = 4; K.g.fill(0); for (const z of K.s) z.pts = [[]]; K.FX.emo(s.x, s.y, '🧽', 8); K.Snd.whoosh(); K.say(2, K.L('Grand nettoyage !', 'All clean!'), 700, '#fff', 26); }
    }
    const [a, b] = K.s; if (Math.hypot(a.x - b.x, a.y - b.y) < 15) dead[0] = dead[1] = true;
    K.nb -= dt; if (!K.berry && K.nb < 0) K.berry = { x: K.rnd(60, 340), y: K.H / 2 + K.rnd(-60, 60) };
    if (dead[0] || dead[1]) { for (const p of [0, 1]) if (dead[p]) { K.s[p].dead = 1; K.FX.burst(K.s[p].x, K.s[p].y, ['#6b4020', '#8a5a30', K.COL[p]], 40, 320, 8); } K.FX.shake = 8; K.Snd.splat(); K.Snd.oink(); K.point(dead[0] && dead[1] ? -1 : dead[0] ? 1 : 0, { lose: K.L('Embourbé…', 'Stuck in the mud…') }); }
  },
  draw(K, cx) {
    cx.fillStyle = '#86c652'; for (let y = 0; y < K.H; y += 80) for (let x = (y / 80 % 2) * 80; x < 400; x += 160) cx.fillRect(x, y, 80, 80); cx.lineWidth = 5; cx.strokeStyle = K.INK; cx.strokeRect(2, 2, 396, K.H - 4);
    if (K.berry) { K.disc(cx, K.berry.x, K.berry.y, 20 + Math.sin(K.time * 5) * 3, '#ffffff66'); K.emoji(cx, '🧽', K.berry.x, K.berry.y, 28); }
    cx.lineCap = cx.lineJoin = 'round'; for (const [w, c] of [[12, 0], [6, 1]]) for (const p of [0, 1]) { cx.lineWidth = w; cx.strokeStyle = c ? K.COL[p] : '#5a3418'; for (const l of K.s[p].pts) { if (!l.length) continue; cx.beginPath(); cx.moveTo(l[0][0], l[0][1]); for (const q of l) cx.lineTo(q[0], q[1]); cx.stroke(); } }
    for (const p of [0, 1]) { const s = K.s[p]; K.token(cx, p, s.x, s.y, 12, { rot: s.a + Math.PI / 2, face: s.dead ? 'hurt' : 'happy' }); if (K.age < 0.1) K.as(p, () => { K.txt(cx, '⟲', 90, K.H - 40, 46, '#fff'); K.txt(cx, '⟳', 310, K.H - 40, 46, '#fff'); }); }
  },
});
