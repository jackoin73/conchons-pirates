'use strict';
// Cochons du Far West : attendre la cible, dégainer le premier. Les leurres font perdre.
Duo.start({
  id: 'duo-western', icon: '🤠', title: ['Cochons du Far West', 'Wild West Pigs'], bg: '#f0b870', to: [3, 5, 7],
  how: ['Attends la cible 🎯 et touche le premier. Trop tôt ou sur un leurre : perdu !', 'Wait for the target 🎯 and tap first. Too early or on a decoy: you lose!'],
  round(K) { K.sig = 0; K.show = null; K.res = [null, null]; K.q = []; const n = K.irnd(0, 3); for (let i = 0; i < n; i++) K.q.push(K.pick(['🥕', '🌵', '🐔', '🧀', '⭐', '🍩', '🥏'])); K.q.push('🎯'); K.tm = K.rnd(1, 2.6); },
  shot(K, p) {
    const w = K.show === '🎯' ? p : 1 - p; if (K.show === '🎯') { const ms = Math.max(1, Math.round((performance.now() - K.at))); K.FX.text(p, 200, p ? K.H * 0.32 : K.H * 0.68, ms + ' ms', '#ffe14a', 30); } else K.FX.text(p, 200, p ? K.H * 0.32 : K.H * 0.68, K.show ? K.L('C’était un leurre !', 'That was a decoy!') : K.L('Trop tôt !', 'Too early!'), '#ff5a5a', 28);
    K.dead = 1 - w; const l = K.loc(1 - w, 200, K.H - 110); K.Snd.boom(); K.FX.shake = 10; K.FX.burst(l.x, l.y, ['#ff4a3a', '#c0202a', '#ff8a5a'], 50, 360, 9); K.FX.emo(l.x, l.y, '🍅', 6, 300, 26); K.point(w, { win: K.L('Pan !', 'Bang!'), lose: K.L('Tomate en pleine face…', 'Tomato to the face…'), ms: 1900 });
  },
  down(K, p) { this.shot(K, p); }, key(K, p, d) { if (d) this.shot(K, p); },
  update(K, dt) { K.dead = -1; K.tm -= dt; if (K.tm > 0) return; if (K.show && K.show !== '🎯') { K.show = null; K.tm = K.rnd(0.5, 1.7); return; } if (K.show) return; K.show = K.q.shift(); K.at = performance.now(); if (K.show === '🎯') { K.Snd.beep(true); K.buzz(30); } else { K.tm = K.rnd(0.45, 0.8); K.Snd.pop(); } },
  hat(cx, x, y, K) { cx.fillStyle = '#8a5428'; cx.strokeStyle = K.INK; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(x - 30, y); cx.quadraticCurveTo(x - 28, y - 40, x - 12, y - 38); cx.quadraticCurveTo(x, y - 28, x + 12, y - 38); cx.quadraticCurveTo(x + 28, y - 40, x + 30, y); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#c0202a'; cx.fillRect(x - 28, y - 10, 56, 8); cx.fillStyle = '#8a5428'; cx.beginPath(); cx.moveTo(x - 62, y - 8); cx.quadraticCurveTo(x, y + 14, x + 62, y - 8); cx.quadraticCurveTo(x + 40, y + 16, x, y + 14); cx.quadraticCurveTo(x - 40, y + 16, x - 62, y - 8); cx.closePath(); cx.fill(); cx.stroke(); },
  draw(K, cx) {
    const m = K.H / 2; cx.fillStyle = '#e0a058'; cx.fillRect(0, m - 80, 400, 160); for (const [x, y] of [[50, 150], [345, 210], [350, K.H - 150], [55, K.H - 210]]) K.emoji(cx, '🌵', x, y, 46, y < m ? Math.PI : 0);
    K.disc(cx, 200, m, 70, K.show === '🎯' ? '#fff' : '#c8843a', K.INK, 6); if (K.show) for (const p of [0, 1]) K.as(p, () => K.emoji(cx, K.show, 200, m + 30, 46)); else K.txt(cx, '…', 200, m - 8, 60, '#fff');
    for (const p of [0, 1]) K.as(p, () => { const d = K.dead === p; K.disc(cx, 200, K.H - 62, 50, '#0002'); K.pig(cx, 200, K.H - 110, 52, { col: K.SKIN[p], dark: K.DARK[p], face: d ? 'hurt' : 'angry', rot: d ? 0.9 : 0 }); if (!d) this.hat(cx, 200, K.H - 152, K); if (!d) K.emoji(cx, '🍅', 268, K.H - 96, 30); });
  },
});
