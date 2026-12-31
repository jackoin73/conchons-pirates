'use strict';
// Duel de Pirates : chacun son bateau, boulets-cochons ailés, tonneaux de rhum qui soûlent l'adversaire.
Duo.start({
  id: 'duo-pirates', icon: '🏴‍☠️', title: ['Duel de Pirates', 'Pirate Duel'], bg: '#1f8fc4', to: [2, 3, 5],
  how: ['Glisse pour naviguer, touche pour tirer un cochon. Le rhum 🍺 soûle ton rival !', 'Slide to sail, tap to fire a pig. Rum 🍺 gets your rival drunk!'],
  round(K) { K.ship = [0, 1].map(p => ({ x: 200, vx: 0, hp: 5, cd: 0, drunk: 0, tri: 0, hit: 0 })); K.balls = []; K.crates = []; K.spawn = 0.5; K.w = 0; },
  y: (K, p) => p ? 74 : K.H - 74,
  fire(K, p) {
    const s = K.ship[p]; if (s.cd > 0) return; s.cd = 0.42; const d = p ? 1 : -1, y = this.y(K, p) + d * 34;
    for (const a of s.tri > 0 ? [-0.22, 0, 0.22] : [0]) K.balls.push({ p, x: s.x, y, vx: Math.sin(a) * 430 + s.vx * 0.25, vy: d * Math.cos(a) * 430, a: 0 });
    K.FX.burst(s.x, y, ['#fff', '#ccc', '#ffcf3f'], 8, 170, 6); K.Snd.hiss(0.2, 0.4, 900); K.Snd.oink();
  },
  down(K, p) { this.fire(K, p); }, key(K, p, d) { if (d) this.fire(K, p); },
  update(K, dt) {
    K.w += dt; const mid = K.H / 2;
    for (const p of [0, 1]) {
      const s = K.ship[p], t = K.touch(p), k = K.axis(p); s.cd -= dt; s.drunk -= dt; s.tri -= dt; s.hit -= dt; let tx = s.x; if (k.on) tx += k.x * 80; else if (t && t.on) { tx = t.x; if (s.cd < -0.45) this.fire(K, p); }
      if (s.drunk > 0) tx += Math.sin(K.w * 3.1 + p) * 95; const v = K.clamp((tx - s.x) * 9, -380, 380); s.vx = K.lerp(s.vx, v, Math.min(1, dt * 12)); s.x = K.clamp(s.x + s.vx * dt, 44, 356);
      if (s.drunk > 0 && Math.random() < dt * 8) K.FX.emo(s.x, this.y(K, p), '🫧', 1, 90, 18);
    }
    K.spawn -= dt; if (K.spawn <= 0 && K.crates.length < 5) { K.spawn = K.rnd(1.2, 2.4); const l = Math.random() < 0.5; K.crates.push({ x: l ? -30 : 430, y: mid + K.rnd(-75, 75), vx: (l ? 1 : -1) * K.rnd(45, 95), k: K.pick(['📦', '📦', '📦', '🍺', '🍺', '💣', '❤️']), a: K.rnd(0, 6) }); }
    for (const c of K.crates) { c.x += c.vx * dt; c.a += dt; if (c.x < -50 || c.x > 450) c.dead = 1; }
    for (const b of K.balls) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 14; if (b.x < 8 || b.x > 392) b.vx *= -1; if (b.y < -20 || b.y > K.H + 20) { b.dead = 1; continue; }
      for (const c of K.crates) if (!c.dead && Math.hypot(c.x - b.x, c.y - b.y) < 30) { c.dead = b.dead = 1; K.FX.burst(c.x, c.y, ['#a86a32', '#7a4a24', '#d99a58'], 16, 240, 8); K.Snd.hit(); this.bonus(K, b.p, c); }
      const q = 1 - b.p, s = K.ship[q], y = this.y(K, q);
      if (!b.dead && Math.abs(b.x - s.x) < 40 && Math.abs(b.y - y) < 24) {
        b.dead = 1; s.hp--; s.hit = 0.3; K.FX.shake = 9; K.buzz(40); K.Snd.boom(); K.FX.burst(b.x, b.y, ['#c0202a', '#e8303a', '#a86a32', '#7a4a24'], 34, 340, 8); K.FX.emo(b.x, b.y, K.pick(['🥓', '🍖', '🐽']), 3, 260, 22);
        if (s.hp <= 0) { K.FX.shake = 18; K.FX.burst(s.x, y, ['#a86a32', '#7a4a24', '#c0202a', '#ffcf3f', '#ff8a1f'], 90, 480, 11); K.FX.emo(s.x, y, '🥓', 8, 420, 26); s.dead = 1; K.point(b.p, { win: K.L('Coulé !', 'Sunk!'), lose: K.L('Glou glou…', 'Glug glug…') }); return; }
      }
    }
    K.balls = K.balls.filter(b => !b.dead); K.crates = K.crates.filter(c => !c.dead);
  },
  bonus(K, p, c) {
    const s = K.ship[p], o = K.ship[1 - p], T = (q, t) => K.FX.text(q, 200, this.y(K, q) + (q ? 70 : -70), t, '#ffe14a', 24);
    if (c.k === '🍺') { o.drunk = 5; T(1 - p, K.L('Hips ! Bourré !', 'Hic! Drunk!')); T(p, K.L('Rival bourré !', 'Rival drunk!')); K.Snd.tone('sine', 300, 500, 0.4, 0.2); }
    if (c.k === '💣') { s.tri = 5; T(p, K.L('Triple tir !', 'Triple shot!')); } if (c.k === '❤️') { s.hp = Math.min(5, s.hp + 1); T(p, '+1 ❤️'); }
  },
  idle(K, dt) { K.w += dt; for (const b of K.balls) { b.x += b.vx * dt; b.y += b.vy * dt; } },
  draw(K, cx) {
    const drunk = K.ship.some(s => s.drunk > 0); cx.save(); if (drunk) { cx.translate(200, K.H / 2); cx.rotate(Math.sin(K.w * 2) * 0.035); cx.scale(1.04 + Math.sin(K.w * 2.7) * 0.02, 1.04); cx.translate(-200, -K.H / 2); }
    cx.strokeStyle = '#ffffff33'; cx.lineWidth = 4; for (let y = 20; y < K.H; y += 46) { cx.beginPath(); for (let x = -10; x <= 410; x += 20) cx.lineTo(x, y + Math.sin(x * 0.04 + K.w * 1.6 + y) * 7); cx.stroke(); }
    for (const c of K.crates) { K.disc(cx, c.x, c.y + 4, 24, '#ffffff44'); K.emoji(cx, c.k, c.x, c.y, 38, Math.sin(c.a * 2) * 0.2); }
    for (const p of [0, 1]) {
      const s = K.ship[p], x = p ? 400 - s.x : s.x; if (s.dead) continue;
      K.as(p, () => {
        const y = K.H - 74; cx.save(); cx.translate(x, y); cx.rotate(s.vx * (p ? -1 : 1) * 0.0006 + Math.sin(K.w * 2 + p) * 0.04 + (s.drunk > 0 ? Math.sin(K.w * 7) * 0.2 : 0));
        cx.beginPath(); cx.moveTo(-42, -6); cx.quadraticCurveTo(-34, 28, 0, 28); cx.quadraticCurveTo(34, 28, 42, -6); cx.closePath(); cx.fillStyle = s.hit > 0 ? '#fff' : '#a86a32'; cx.fill(); cx.lineWidth = 4; cx.strokeStyle = K.INK; cx.stroke(); cx.fillStyle = '#7a4a24'; cx.fillRect(-36, 4, 72, 4);
        K.rr(cx, -6, -42, 12, 34, 4, '#333', K.INK, 3); K.pig(cx, -22, -14, 13, { col: K.SKIN[p], dark: K.DARK[p], face: s.hit > 0 ? 'hurt' : 'angry' }); K.rr(cx, 13, -36, 24, 24, 3, K.COL[p], K.INK, 3); K.emoji(cx, '☠️', 25, -24, 15); cx.restore();
        for (let i = 0; i < 5; i++) K.emoji(cx, '❤️', 28 + i * 22, K.H - 20, 18, 0, i < s.hp ? 1 : 0.2); if (s.tri > 0) K.emoji(cx, '💣', 150, K.H - 20, 20);
      });
    }
    for (const b of K.balls) { const f = Math.sin(b.a * 2) * 6; for (const s of [-1, 1]) { cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(b.x + s * 14, b.y + f * 0.4, 9, 5, s * 0.5, 0, 6.3); cx.fill(); } K.pig(cx, b.x, b.y, 11, { rot: b.p ? Math.PI : 0, face: 'hurt' }); }
    cx.restore();
  },
});
