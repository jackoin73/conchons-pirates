// Curling Fromage : un doigt. 1) touche pour bloquer la visée, 2) maintiens pour doser la force, lâche pour lancer,
// 3) tapote pour balayer (la meule glisse plus loin). 8 meules par partie, les meules restent sur la glace et se cognent.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const TAU = Math.PI * 2;
let G = null;
const A = Arcade.create({
  id: 'curling',
  title: { fr: ['Curling', 'Fromage'], en: ['Cheese', 'Curling'] },
  colors: { a: '#3fa9ff', b: '#ffd34f', bg: '#dff3ff' },
  revive: (A) => { G.left = 1; nextStone(A); },
  txt: {
    fr: { sub: 'Vise, lance… et balaie comme un fou !', aim: 'Touche pour viser', power: 'Maintiens pour la force, lâche pour lancer', sweep: 'Tapote pour balayer !',
      left: 'Meules', bull: 'En plein cœur !', out: 'Hors cible', info: n => `Meules en plein cœur : ${n}`, last: 'Dernière meule !' },
    en: { sub: 'Aim, throw… and sweep like crazy!', aim: 'Tap to aim', power: 'Hold for power, release to throw', sweep: 'Tap to sweep!',
      left: 'Wheels', bull: 'Bullseye!', out: 'Missed', info: n => `Bullseyes: ${n}`, last: 'Last wheel!' },
  },
  ups: [
    { k: 'broom', ic: '🧹', base: 60, max: 5, name: { fr: 'Balai turbo', en: 'Turbo broom' }, desc: { fr: 'Le balayage porte plus loin', en: 'Sweeping carries further' } },
    { k: 'steady', ic: '🎯', base: 70, max: 5, name: { fr: 'Main sûre', en: 'Steady hand' }, desc: { fr: 'La visée et la jauge bougent moins vite', en: 'Aim and gauge move slower' } },
    { k: 'extra', ic: '🧀', base: 220, max: 2, mul: 3, name: { fr: 'Meule bonus', en: 'Bonus wheel' }, desc: { fr: 'Une meule de plus par partie', en: 'One more wheel per game' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Fromager généreux', en: 'Generous cheesemaker' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🧀', col: '#ffd34f', rim: '#d0a020', name: { fr: 'Emmental', en: 'Emmental' } },
    { k: 'brie', price: 300, ic: '⚪', col: '#fff6e0', rim: '#e8d8b0', name: { fr: 'Brie', en: 'Brie' } },
    { k: 'mimo', price: 700, ic: '🟠', col: '#ff9a3f', rim: '#c86a10', name: { fr: 'Mimolette', en: 'Mimolette' } },
    { k: 'bleu', price: 1400, ic: '🔵', col: '#e8f0e0', rim: '#5a7aa0', spots: '#3a5a8a', name: { fr: 'Bleu qui pue', en: 'Stinky blue' } },
    { k: 'pizza', price: 2600, ic: '🍕', col: '#f0a040', rim: '#b86a20', spots: '#d8303a', name: { fr: 'Pizza', en: 'Pizza' } },
    { k: 'donut', price: 5000, ic: '🍩', col: '#ff8ad0', rim: '#a05a2a', hole: true, name: { fr: 'Donut', en: 'Donut' } },
  ],
  start(A) {
    G = { left: 8 + A.lv('extra'), stones: [], bulls: 0, sweepT: 0, parts: [] };
    nextStone(A);
  },
  down(A) { press(A); },
  up(A) { release(A); },
  key(A, c, d) { if (c === 'Space' || c === 'ArrowUp' || c === 'Enter') d ? press(A) : release(A); },
  update, draw,
  idle(A, dt) { if (!G) G = { menu: true, stones: [], parts: [] }; },
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.bulls : 0),
});

function geo() {
  const W = A.W, H = A.H, s = Math.min(W / 400, H / 760);
  const lw = Math.min(W * 0.86, 360 * s), hr = lw * 0.36;
  // la cible descend sous le HUD (≈ 74 px) quand l'écran est bas (paysage)
  return { s, lx: (W - lw) / 2, lw, hx: W / 2, hy: Math.max(H * 0.24, 74 + hr), hr, sy: H * 0.86, r: lw * 0.07 };
}

function nextStone(A) {
  const g = geo();
  G.cur = { x: g.hx, y: g.sy, vx: 0, vy: 0, r: g.r, rot: 0, moving: false, scored: false };
  G.phase = 'aim'; G.aim = 0; G.aimDir = 1; G.pow = 0; G.powDir = 1; G.down = false;
  A.hint(A.t().aim);
  A.mid(G.left, A.t().left);
  if (G.left === 1) A.banner(A.t().last);
}

function press(A) {
  if (!G || G.menu) return;
  G.down = true;
  if (G.phase === 'aim') { G.phase = 'power'; G.pow = 0; G.powDir = 1; A.Snd.tap(); A.hint(A.t().power); G.waitUp = true; }
  else if (G.phase === 'slide') { G.sweepT = 0.3; A.Snd.hiss(0.08, 0.15, 4000); for (let i = 0; i < 3; i++) G.parts.push({ x: G.cur.x + rnd(-20, 20), y: G.cur.y - G.cur.r * 1.6, vx: rnd(-60, 60), vy: rnd(-60, 0), l: 0.4 }); }
}
function release(A) {
  if (!G || G.menu) return;
  G.down = false;
  if (G.phase === 'power') {
    if (G.waitUp) { G.waitUp = false; G.charging = true; return; } // le premier lâcher (après la visée) ne lance pas
  }
}

// le flux : toucher = bloque la visée ; puis maintenir = jauge, lâcher = lancer
function update(A, dt) {
  const g = geo(), steady = 1 - A.lv('steady') * 0.08;
  G.sweepT = Math.max(0, G.sweepT - dt);
  for (const p of G.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
  G.parts = G.parts.filter(p => p.l > 0);
  if (G.phase === 'aim') {
    G.aim += G.aimDir * dt * 0.55 * steady; if (Math.abs(G.aim) > 0.22) { G.aim = clamp(G.aim, -0.22, 0.22); G.aimDir *= -1; }
  } else if (G.phase === 'power') {
    if (G.charging && G.down) { G.pow += G.powDir * dt * 1.1 * steady; if (G.pow > 1) { G.pow = 1; G.powDir = -1; } if (G.pow < 0) { G.pow = 0; G.powDir = 1; } }
    else if (G.charging && !G.down && G.pow > 0) throwIt(A);
    else if (!G.charging && !G.down && !G.waitUp) G.charging = true;
  }
  // physique des meules
  const all = G.stones.concat(G.cur && G.cur.moving ? [G.cur] : []);
  for (const st of all) {
    if (!st.moving) continue;
    const sp = Math.hypot(st.vx, st.vy);
    const dec = (st === G.cur && G.sweepT > 0 ? 150 * (1 - A.lv('broom') * 0.08) : 330) * g.s;
    const ns = Math.max(0, sp - dec * dt);
    if (ns <= 1) { st.vx = st.vy = 0; st.moving = false; }
    else { st.vx *= ns / sp; st.vy *= ns / sp; }
    st.x += st.vx * dt; st.y += st.vy * dt; st.rot += sp * dt * 0.02;
    // bords de la piste
    if (st.x < g.lx + st.r) { st.x = g.lx + st.r; st.vx = Math.abs(st.vx) * 0.6; }
    if (st.x > g.lx + g.lw - st.r) { st.x = g.lx + g.lw - st.r; st.vx = -Math.abs(st.vx) * 0.6; }
    if (st.y < -st.r * 3) { st.out = true; st.moving = false; }
  }
  // collisions
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j]; if (a.out || b.out) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
    if (d > 0 && d < m) {
      const nx = dx / d, ny = dy / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
      const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rv < 0) { a.vx += rv * nx * 0.95; a.vy += rv * ny * 0.95; b.vx -= rv * nx * 0.95; b.vy -= rv * ny * 0.95; a.moving = b.moving = true; A.Snd.hit(); A.FX.shake = 5; }
    }
  }
  G.stones = G.stones.filter(st => !st.out);
  if (G.phase === 'slide' && !all.some(st => st.moving)) settle(A);
}

function throwIt(A) {
  const g = geo(), D = g.sy - g.hy;
  const v = Math.sqrt(2 * 330 * g.s * D * (0.35 + 0.95 * G.pow));
  G.cur.vx = Math.sin(G.aim) * v; G.cur.vy = -Math.cos(G.aim) * v; G.cur.moving = true;
  G.phase = 'slide'; G.charging = false; A.hint(A.t().sweep); A.Snd.whoosh(); A.Snd.oink();
}

function ringPts(st) { const g = geo(); const d = Math.hypot(st.x - g.hx, st.y - g.hy); return d < g.hr * 0.22 ? 10 : d < g.hr * 0.55 ? 5 : d < g.hr ? 2 : 0; }

function settle(A) {
  const st = G.cur, T = A.t(); A.hint('');
  G.left--;
  if (!st.out) G.stones.push(st);
  const pts = st.out ? 0 : ringPts(st);
  if (pts) {
    A.run.score += pts; const c = Math.round(pts * (1 + A.lv('gold') * 0.2)); A.run.coins += c;
    A.FX.text(st.x, st.y - 30, '+' + pts, '#ff4f86', 30);
    if (pts === 10) { G.bulls++; A.banner(T.bull, '+10'); A.Snd.win(); A.FX.burst(st.x, st.y, ['#ffd34f', '#fff', '#ff4f86'], 30, 300); }
    else A.Snd.coin();
  } else { A.FX.text(st.x, Math.max(40, st.y - 30), T.out, '#fff', 24); A.Snd.lose(); }
  G.cur = null; G.phase = 'wait';
  A.after(() => {
    if (!G || A.state !== 'play') return;
    if (G.left <= 0) { G.phase = 'end'; bonusEnd(A); A.die(); } else nextStone(A);
  }, 700);
}

// bonus de fin : chaque meule restée dans la cible rapporte encore ses points.
// Après une pub pour continuer, on ne donne que ce qui s'ajoute (G.bonusGiven), sinon les meules comptent deux fois.
function bonusEnd(A) {
  const tot = G.stones.reduce((s, st) => s + ringPts(st), 0), b = Math.max(0, tot - (G.bonusGiven || 0));
  G.bonusGiven = Math.max(tot, G.bonusGiven || 0);
  if (b) { A.run.score += b; A.banner('Bonus', '+' + b); }
}

// ---------- dessin ----------
function wheel(cx, st, sk) {
  cx.save(); cx.translate(st.x, st.y); cx.rotate(st.rot);
  cx.fillStyle = '#0002'; cx.beginPath(); cx.arc(3, 5, st.r, 0, TAU); cx.fill();
  cx.fillStyle = sk.col; cx.strokeStyle = sk.rim; cx.lineWidth = st.r * 0.22; cx.beginPath(); cx.arc(0, 0, st.r * 0.89, 0, TAU); cx.fill(); cx.stroke();
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, st.r, 0, TAU); cx.stroke();
  if (sk.hole) { cx.fillStyle = '#cfeaff'; cx.beginPath(); cx.arc(0, 0, st.r * 0.3, 0, TAU); cx.fill(); cx.stroke(); }
  cx.fillStyle = sk.spots || sk.rim; for (let i = 0; i < 5; i++) { const a = i * 1.3, d = st.r * (0.3 + (i % 3) * 0.18); cx.beginPath(); cx.arc(Math.cos(a) * d, Math.sin(a) * d, st.r * 0.1, 0, TAU); cx.fill(); }
  cx.fillStyle = '#4a2a14'; cx.fillRect(-st.r * 0.15, -st.r * 0.15, st.r * 0.3, st.r * 0.3);
  cx.restore();
}

function draw(A, cx) {
  const W = A.W, H = A.H, g = geo(), s = g.s, sk = A.skin();
  // patinoire
  cx.fillStyle = '#b8d8f0'; cx.fillRect(-20, -20, W + 40, H + 40);
  cx.fillStyle = '#eef8ff'; cx.fillRect(g.lx, -20, g.lw, H + 40);
  cx.strokeStyle = '#ffffff'; cx.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = (i * 97 + 30) % H; cx.beginPath(); cx.moveTo(g.lx + (i * 53) % g.lw, y); cx.lineTo(g.lx + (i * 53) % g.lw + 40 * s, y + 10 * s); cx.stroke(); }
  cx.fillStyle = '#4a7aa0'; cx.fillRect(g.lx - 8 * s, -20, 8 * s, H + 40); cx.fillRect(g.lx + g.lw, -20, 8 * s, H + 40);
  // spectateurs sur les côtés
  for (let i = 0; i < 8; i++) { const y = H * (0.1 + i * 0.11); Arcade.emoji(cx, ['🐧', '🐻‍❄️', '🦭', '🐷'][i % 4], g.lx / 2, y + Math.sin(A.time * 4 + i) * 2, Math.min(28 * s, g.lx * 0.8)); Arcade.emoji(cx, ['🐷', '🐧', '🦭', '🐻‍❄️'][i % 4], W - g.lx / 2, y + Math.cos(A.time * 4 + i) * 2, Math.min(28 * s, g.lx * 0.8)); }
  // cible
  const rings = [[1, '#3fa9ff'], [0.75, '#fff'], [0.55, '#ff4f4f'], [0.22, '#fff']];
  for (const [k, c] of rings) { cx.fillStyle = c; cx.beginPath(); cx.arc(g.hx, g.hy, g.hr * k, 0, TAU); cx.fill(); }
  cx.fillStyle = '#ffd34f'; cx.beginPath(); cx.arc(g.hx, g.hy, g.hr * 0.08, 0, TAU); cx.fill();
  cx.strokeStyle = '#d8303a'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(g.lx, g.sy - g.r * 2); cx.lineTo(g.lx + g.lw, g.sy - g.r * 2); cx.stroke();
  if (!G || G.menu) {
    const st = { x: g.hx + Math.sin(A.time) * 60 * s, y: g.hy + g.hr * 1.6 + Math.cos(A.time * 1.3) * 40 * s, r: g.r * 1.4, rot: A.time * 2 };
    wheel(cx, st, sk); A.FX.draw(cx); return;
  }
  for (const st of G.stones) wheel(cx, st, sk);
  // visée
  if (G.cur && (G.phase === 'aim' || G.phase === 'power')) {
    const L = (g.sy - g.hy) * 0.5;
    cx.setLineDash([10, 10]); cx.strokeStyle = G.phase === 'aim' ? '#ff4f8699' : '#ff4f86'; cx.lineWidth = 4 * s;
    cx.beginPath(); cx.moveTo(G.cur.x, G.cur.y); cx.lineTo(G.cur.x + Math.sin(G.aim) * L, G.cur.y - Math.cos(G.aim) * L); cx.stroke(); cx.setLineDash([]);
  }
  if (G.cur) {
    wheel(cx, G.cur, sk);
    // le cochon balayeur
    const sw = G.sweepT > 0, bx = G.cur.x + (sw ? Math.sin(A.time * 40) * 14 * s : 0), by = G.cur.y - G.cur.r * 2.2;
    if (G.phase === 'slide') { Arcade.emoji(cx, '🧹', bx, by, 34 * s, sw ? Math.sin(A.time * 40) * 0.5 : 0); Arcade.pig(cx, G.cur.x + 34 * s, G.cur.y - G.cur.r * 1.2, 16 * s, { hat: '🧣', face: sw ? 'angry' : 'happy' }); }
    else Arcade.pig(cx, G.cur.x, G.cur.y + G.cur.r * 2, 20 * s, { hat: '🧣' });
  }
  for (const p of G.parts) { cx.globalAlpha = p.l * 2; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(p.x, p.y, 4 * s, 0, TAU); cx.fill(); } cx.globalAlpha = 1;
  // jauge de force
  if (G.phase === 'power') {
    const x = W - g.lx * 0.5 - 10 * s, h = H * 0.3, y = H * 0.55;
    cx.fillStyle = '#0005'; cx.beginPath(); cx.roundRect(x - 10 * s, y, 20 * s, h, 10 * s); cx.fill();
    cx.fillStyle = G.pow > 0.8 ? '#ff4f4f' : G.pow > 0.45 ? '#ffcf3f' : '#5ad16a'; cx.beginPath(); cx.roundRect(x - 10 * s, y + h * (1 - G.pow), 20 * s, h * G.pow, 10 * s); cx.fill();
  }
  { const ts = Math.max(s, 0.8); for (let i = 0; i < G.left; i++) Arcade.emoji(cx, sk.ic, 16 * ts + i * 20 * ts, H - 20 * ts, 16 * ts); } // taille minimale en paysage
  A.FX.draw(cx);
}
})();
