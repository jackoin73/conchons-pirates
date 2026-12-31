'use strict';
// Tir à la Corde : tapoter vite, mais s'arrêter net quand le loup ouvre l'œil.
Duo.start({
  id: 'duo-corde', icon: '🪢', title: ['Tir à la Corde', 'Tug of Pig'], bg: '#8fcf5a', to: [2, 3, 5],
  how: ['Tapote le plus vite possible… mais arrête-toi quand le loup se réveille !', 'Tap as fast as you can… but stop when the wolf wakes up!'],
  round(K) { K.pos = 0; K.show = 0; K.st = 'dort'; K.tm = K.rnd(2, 4); K.age = 0; K.pull = [0, 0]; K.fall = [0, 0]; },
  tap(K, p) {
    const s = p ? -1 : 1; if (K.fall[p] > 0) return;
    if (K.st === 'loup') { K.fall[p] = 0.9; K.pos -= s * 16; K.Snd.bad(); K.buzz(80); K.FX.text(p, 200, p ? K.H * 0.25 : K.H * 0.75, K.L('Le loup t’a vu !', 'The wolf saw you!'), '#ff5a5a', 28); return; }
    K.pos += s * (3.4 + K.age * 0.12); K.pull[p] = 0.12; K.Snd.tone('triangle', 200 + Math.abs(K.pos) * 3, 160, 0.05, 0.15); const l = K.loc(p, 200 + K.rnd(-20, 20), K.H - 50); K.FX.burst(l.x, l.y, ['#8a5a30', '#6b4020'], 3, 150, 6);
  },
  down(K, p) { this.tap(K, p); }, key(K, p, d) { if (d) this.tap(K, p); },
  update(K, dt) {
    K.age += dt; K.tm -= dt; K.show = K.lerp(K.show, K.pos, Math.min(1, dt * 14)); for (const p of [0, 1]) { K.pull[p] -= dt; K.fall[p] -= dt; }
    if (K.tm <= 0) { if (K.st === 'dort') { K.st = 'bouge'; K.tm = K.rnd(0.45, 0.8); K.Snd.tone('sawtooth', 120, 160, 0.4, 0.15); } else if (K.st === 'bouge') { K.st = 'loup'; K.tm = K.rnd(1, 1.9); K.Snd.beep(true); K.say(2, 'STOP !', 700, '#ff5a5a', 50); } else { K.st = 'dort'; K.tm = K.rnd(1.6, 4); K.say(2, K.L('Tire !', 'Pull!'), 500, '#ffe14a', 40); } }
    if (Math.abs(K.pos) >= 100) { K.Snd.splat(); const w = K.pos > 0 ? 0 : 1; K.FX.burst(200, K.H / 2, ['#6b4020', '#8a5a30', '#4a2a14'], 70, 380, 10); K.point(w, { win: K.L('Dans la boue !', 'Into the mud!'), lose: K.L('Splotch…', 'Splotch…') }); }
  },
  idle(K, dt) { K.show = K.lerp(K.show, K.pos * 1.15, Math.min(1, dt * 6)); },
  draw(K, cx) {
    const m = K.H / 2, off = K.show * (K.H / 2 - 150) / 100, B = 95; cx.fillStyle = '#7fc04a'; for (let y = 0; y < K.H; y += 70) cx.fillRect(0, y, 400, 35);
    cx.fillStyle = '#6b4020'; cx.beginPath(); cx.ellipse(200, m, 150, 58, 0, 0, 6.3); cx.fill(); cx.fillStyle = '#8a5a30'; cx.beginPath(); cx.ellipse(200, m, 125, 42, 0, 0, 6.3); cx.fill();
    const y0 = m + B + 40 + off, y1 = m - B - 40 + off; cx.strokeStyle = K.INK; cx.lineWidth = 12; cx.beginPath(); cx.moveTo(200, y1); cx.lineTo(200, y0); cx.stroke(); cx.strokeStyle = '#e8c89a'; cx.lineWidth = 7; cx.stroke(); K.rr(cx, 184, m + off - 9, 32, 18, 4, '#ff5a5a', K.INK, 3);
    for (const p of [0, 1]) { const y = p ? y1 : y0, s = p ? -1 : 1, d = K.pull[p] > 0 ? 7 * s : 0; for (let i = 0; i < 2; i++) K.token(cx, p, 200, y + s * i * 46 + d, 30, { rot: (p ? Math.PI : 0) + (K.fall[p] > 0 ? 1.2 : 0), face: K.fall[p] > 0 ? 'hurt' : K.pull[p] > 0 ? 'eat' : 'angry' }); }
    const e = K.st === 'loup' ? '🐺' : '💤'; for (const p of [0, 1]) K.as(p, () => { const x = 70, y = m + 60; K.disc(cx, x, y, 36, K.st === 'loup' ? '#ff5a5a' : K.st === 'bouge' ? '#ffcf3f' : '#5ad16a', K.INK, 4); K.emoji(cx, '🐺', x, y, K.st === 'loup' ? 50 : 40, K.st === 'bouge' ? Math.sin(K.time * 40) * 0.15 : 0, K.st === 'dort' ? 0.75 : 1); if (e === '💤') K.emoji(cx, '💤', x + 24, y - 24, 22); });
  },
});
