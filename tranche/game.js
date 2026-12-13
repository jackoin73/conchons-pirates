// Tranche Charcutier : tranche ce qui vole d'un coup de doigt. Pas les porcelets, pas les bombes, et ne laisse rien tomber.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const FOOD = [
  { ch: '🍉', c: '#ff4f6a', r: 34, p: 1 }, { ch: '🍍', c: '#ffd34f', r: 30, p: 1 }, { ch: '🥥', c: '#ffffff', r: 26, p: 1 }, { ch: '🍎', c: '#ff3f3f', r: 22, p: 1 },
  { ch: '🍊', c: '#ff9a3f', r: 22, p: 1 }, { ch: '🥕', c: '#ff7a2a', r: 24, p: 1 }, { ch: '🥦', c: '#5ad16a', r: 24, p: 1 }, { ch: '🌽', c: '#ffe14f', r: 24, p: 1 },
  { ch: '🥖', c: '#e8c080', r: 28, p: 2 }, { ch: '🧀', c: '#ffd34f', r: 24, p: 2 }, { ch: '🍗', c: '#c87a3a', r: 24, p: 2 }, { ch: '🌭', c: '#e8603a', r: 26, p: 3 },
];
let G = null; window.__G = () => G;
const A = Arcade.create({
  id: 'tranche',
  title: { fr: ['Tranche', 'Charcutier'], en: ['Butcher', 'Slice'] },
  colors: { a: '#e8303a', b: '#ffd34f', bg: '#3a2a1a' },
  joystick: false,
  revive: (A) => { G.lives = 3; G.items = G.items.filter(i => i.k !== 'bomb' && i.k !== 'pig'); G.spawnT = 1.2; A.hint(''); },
  txt: {
    fr: { sub: 'Tranche tout ce qui vole… sauf les porcelets et les bombes !', tap: 'Glisse le doigt pour trancher', combo: n => `COMBO x${n} !`, pig: 'Pas les porcelets !', bomb: 'BOUM !', freeze: 'GLAÇON : ralenti !', frenzy: 'FRÉNÉSIE !',
      info: (s, c) => `Tranches : ${s} · Meilleur combo : ${c}` },
    en: { sub: 'Slice everything that flies… except piglets and bombs!', tap: 'Swipe to slice', combo: n => `COMBO x${n}!`, pig: 'Not the piglets!', bomb: 'BOOM!', freeze: 'ICE: slow motion!', frenzy: 'FRENZY!',
      info: (s, c) => `Slices: ${s} · Best combo: ${c}` },
  },
  ups: [
    { k: 'lives', ic: '❤️', base: 150, max: 2, mul: 3, name: { fr: 'Tablier épais', en: 'Thick apron' }, desc: { fr: '+1 vie', en: '+1 life' } },
    { k: 'blade', ic: '🔪', base: 70, max: 4, name: { fr: 'Grand couteau', en: 'Big knife' }, desc: { fr: 'Lame plus large', en: 'Wider blade' } },
    { k: 'ice', ic: '🧊', base: 90, max: 4, name: { fr: 'Congélateur', en: 'Freezer' }, desc: { fr: 'Plus de glaçons (ralenti)', en: 'More ice cubes (slow motion)' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Pourboire', en: 'Tips' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🔪', trail: ['#ffffff', '#c8d8ff'], name: { fr: 'Couteau de cuisine', en: 'Kitchen knife' } },
    { k: 'fire', price: 300, ic: '🔥', trail: ['#ffe14f', '#ff4f1f'], name: { fr: 'Lame de feu', en: 'Fire blade' } },
    { k: 'laser', price: 800, ic: '🟢', trail: ['#aaffaa', '#00ff6a'], name: { fr: 'Sabre laser', en: 'Laser saber' } },
    { k: 'gold', price: 1500, ic: '🥇', trail: ['#fff4a0', '#ffb000'], name: { fr: 'Couteau en or', en: 'Golden knife' } },
    { k: 'rainbow', price: 3000, ic: '🌈', trail: 'rainbow', name: { fr: 'Arc-en-ciel', en: 'Rainbow' } },
    { k: 'ghost', price: 6000, ic: '👻', trail: ['#ffffff', '#9a7aff'], name: { fr: 'Lame spectrale', en: 'Ghost blade' } },
  ],
  start(A) {
    G = { items: [], halves: [], trail: [], lives: 3 + A.lv('lives'), spawnT: 0.8, t: 0, slow: 0, frenzy: 0, slices: 0, bestCombo: 0, wave: 0 };
    A.hint(A.t().tap); setTimeout(() => A.hint(''), 2000); A.mid('❤️'.repeat(G.lives), null);
  },
  down(A, x, y) { G.trail = [{ x, y, t: G.t }]; G.combo = 0; },
  move(A, x, y, d) { if (!d) return; const l = G.trail[G.trail.length - 1]; G.trail.push({ x, y, t: G.t }); if (l) cut(A, l, { x, y }); },
  up(A) { endSwipe(A); },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.slices : 0, G ? G.bestCombo : 0),
  bonusCoins: (A) => Math.round(G.slices / 4 * (1 + A.lv('gold') * 0.2)),
  autoPause: true,
});

function spawn(A) {
  const W = A.W, H = A.H, d = Math.min(1, G.t / 90);
  const n = G.frenzy > 0 ? 3 : 1 + (Math.random() < 0.35 + d * 0.4 ? 1 : 0) + (Math.random() < d * 0.5 ? 1 : 0) + (Math.random() < d * 0.3 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const r = Math.random(); let it;
    if (G.frenzy <= 0 && r < 0.07 + d * 0.08 && G.t > 6) it = { k: 'bomb', ch: '💣', r: 26, c: '#333' };
    else if (G.frenzy <= 0 && r < 0.17 + d * 0.06 && G.t > 4) it = { k: 'pig', ch: '🐷', r: 26, c: '#ffa3c0' };
    else if (r < 0.2 + A.lv('ice') * 0.012) it = { k: 'ice', ch: '🧊', r: 24, c: '#bfe6ff' };
    else if (r < 0.215) it = { k: 'frenzy', ch: '🍯', r: 26, c: '#ffb03f' };
    else { const f = pick(FOOD); it = { k: 'food', ...f }; }
    const x = rnd(W * 0.15, W * 0.85), vy = -Math.sqrt(2 * 900 * rnd(H * 0.5, H * 0.85));
    Object.assign(it, { x, y: H + 40, vx: (W / 2 - x) * rnd(0.3, 0.9) + rnd(-60, 60), vy, rot: 0, vr: rnd(-4, 4) });
    G.items.push(it);
  }
}

function segHit(a, b, c, r) { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1; const t = clamp(((c.x - a.x) * dx + (c.y - a.y) * dy) / l, 0, 1); const x = a.x + dx * t - c.x, y = a.y + dy * t - c.y; return x * x + y * y < r * r; }

function cut(A, a, b) {
  if (Math.hypot(b.x - a.x, b.y - a.y) < 4) return;
  const extra = 6 + A.lv('blade') * 5;
  for (const it of G.items) {
    if (it.cut || !segHit(a, b, it, it.r + extra)) continue;
    it.cut = true; const ang = Math.atan2(b.y - a.y, b.x - a.x);
    if (it.k === 'bomb') { A.Snd.boom(); A.FX.shake = 18; A.FX.burst(it.x, it.y, ['#ffd34f', '#ff7a2a', '#333'], 40, 500, 1, 7); A.banner(A.t().bomb); G.lives = 0; A.mid('', null); setTimeout(() => A.die(), 700); G.over = true; return; }
    if (it.k === 'pig') { A.Snd.oink(); A.FX.emo(it.x, it.y, '💢', 3, 200, 0.8, 22); A.banner(A.t().pig); loseLife(A); continue; }
    halves(it, ang); A.Snd.splat(); A.Snd.tone('sawtooth', 900, 300, 0.06, 0.05);
    A.FX.burst(it.x, it.y, [it.c, '#ffffff'], 14, 260, 0.6, 5, 500);
    if (it.k === 'ice') { G.slow = 4; A.banner(A.t().freeze); A.Snd.up(); }
    else if (it.k === 'frenzy') { G.frenzy = 5; A.banner(A.t().frenzy); A.Snd.win(); }
    const pts = it.p || 1; A.run.score += pts; G.slices++; G.combo = (G.combo || 0) + 1;
    A.FX.text(it.x, it.y - 20, '+' + pts, '#fff', 20);
  }
}
function endSwipe(A) {
  if (G.combo >= 3) { const b = G.combo; A.run.score += b; A.run.coins += Math.floor(b / 2); A.banner(A.t().combo(b), '+' + b); A.Snd.up(); if (b >= 5) A.Portal?.happy?.(); }
  G.bestCombo = Math.max(G.bestCombo, G.combo || 0); G.combo = 0;
}
function halves(it, ang) {
  for (const s of [-1, 1]) G.halves.push({ ch: it.ch, r: it.r, x: it.x, y: it.y, vx: it.vx * 0.5 + Math.cos(ang + Math.PI / 2) * 160 * s, vy: it.vy * 0.3 + Math.sin(ang + Math.PI / 2) * 160 * s - 100, rot: it.rot, vr: s * rnd(3, 7), side: s, ang, life: 1.4 });
}
function loseLife(A) {
  G.lives--; A.FX.shake = 8; A.Snd.hit(); A.mid(G.lives > 0 ? '❤️'.repeat(G.lives) : '💔', null);
  if (G.lives <= 0 && !G.over) { G.over = true; setTimeout(() => A.die(), 500); }
}

function update(A, dt) {
  G.t += dt; if (G.over && G.lives > 0) G.over = false;
  const ts = G.slow > 0 ? 0.4 : 1; G.slow -= dt; G.frenzy -= dt;
  const d = dt * ts;
  G.spawnT -= dt;
  if (G.spawnT <= 0 && !G.over) { spawn(A); G.spawnT = G.frenzy > 0 ? 0.35 : Math.max(0.65, 1.6 - G.t / 80); }
  for (const it of G.items) { it.vy += 900 * d; it.x += it.vx * d; it.y += it.vy * d; it.rot += it.vr * d; }
  for (const it of G.items) if (!it.cut && it.vy > 0 && it.y > A.H + 50) { it.gone = true; if (it.k === 'food' && !G.over) { loseLife(A); A.FX.text(clamp(it.x, 30, A.W - 30), A.H - 40, '✖', '#ff4f6a', 32); } }
  G.items = G.items.filter(i => !i.cut && !i.gone);
  for (const h of G.halves) { h.vy += 900 * d; h.x += h.vx * d; h.y += h.vy * d; h.rot += h.vr * d; h.life -= dt; }
  G.halves = G.halves.filter(h => h.life > 0 && h.y < A.H + 80);
  G.trail = G.trail.filter(p => G.t - p.t < 0.15);
  if (!A.ptr.down && G.combo) endSwipe(A);
  A.mid((G.lives > 0 ? '❤️'.repeat(Math.min(G.lives, 5)) : '💔'), G.slow > 0 ? '🧊' : G.frenzy > 0 ? '🍯' : null);
}

function draw(A, cx) {
  const W = A.W, H = A.H;
  // planche à découper
  cx.fillStyle = '#6a4a2a'; cx.fillRect(-20, -20, W + 40, H + 40);
  cx.strokeStyle = '#5a3a1e'; cx.lineWidth = 3;
  for (let y = 0; y < H; y += 46) { cx.beginPath(); cx.moveTo(0, y + Math.sin(y) * 4); cx.bezierCurveTo(W * 0.3, y + 10, W * 0.6, y - 8, W, y + 4); cx.stroke(); }
  if (G && G.slow > 0) { cx.fillStyle = '#9ad8ff33'; cx.fillRect(0, 0, W, H); }
  if (!G) { for (let i = 0; i < 6; i++) { const t = A.time * 1.2 + i; Arcade.emoji(cx, FOOD[i * 2].ch, W * (0.15 + i * 0.14), H * 0.75 - Math.abs(Math.sin(t)) * H * 0.4, 52, t); } return; }
  for (const h of G.halves) {
    cx.save(); cx.translate(h.x, h.y); cx.rotate(h.rot); cx.globalAlpha = Math.min(1, h.life * 2);
    cx.beginPath(); cx.rect(h.side < 0 ? -h.r * 1.5 : 0, -h.r * 1.5, h.r * 1.5, h.r * 3); cx.clip();
    Arcade.emoji(cx, h.ch, 0, 0, h.r * 2.1); cx.restore();
  }
  for (const it of G.items) {
    if (it.k === 'bomb') { cx.fillStyle = '#ff4f1f55'; cx.beginPath(); cx.arc(it.x, it.y, it.r * 1.4 + Math.sin(G.t * 20) * 3, 0, 6.283); cx.fill(); }
    if (it.k === 'ice' || it.k === 'frenzy') { cx.fillStyle = it.k === 'ice' ? '#bfe6ff66' : '#ffd34f66'; cx.beginPath(); cx.arc(it.x, it.y, it.r * 1.4, 0, 6.283); cx.fill(); }
    if (it.k === 'pig') Arcade.pig(cx, it.x, it.y, it.r, { ang: it.rot * 0.3, face: 'happy' });
    else Arcade.emoji(cx, it.ch, it.x, it.y, it.r * 2.1, it.rot);
  }
  // traînée de la lame
  const tr = A.skin().trail || ['#fff', '#ccd'];
  if (G.trail.length > 1) {
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (let i = 1; i < G.trail.length; i++) {
      const a = G.trail[i - 1], b = G.trail[i], f = i / G.trail.length;
      cx.strokeStyle = tr === 'rainbow' ? `hsl(${(i * 30 + G.t * 400) % 360},90%,60%)` : tr[1]; cx.lineWidth = 4 + f * (10 + A.lv('blade') * 2);
      cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
      if (tr !== 'rainbow') { cx.strokeStyle = tr[0]; cx.lineWidth = 2 + f * 5; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
    }
  }
  A.FX.draw(cx);
}
})();
