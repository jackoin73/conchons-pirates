// Haltéro Cochon : un doigt. 1) tapote vite pour soulever la barre au-dessus de la tête,
// 2) garde-la en équilibre 3 secondes en appuyant du côté où elle penche.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const TAU = Math.PI * 2;
const LOADS = [
  { ch: '🍩', kg: 20, name: { fr: 'Donuts', en: 'Donuts' } },
  { ch: '🍉', kg: 40, name: { fr: 'Pastèques', en: 'Watermelons' } },
  { ch: '🎳', kg: 60, name: { fr: 'Boules de bowling', en: 'Bowling balls' } },
  { ch: '🐑', kg: 90, name: { fr: 'Moutons', en: 'Sheep' } },
  { ch: '🛢️', kg: 130, name: { fr: 'Tonneaux', en: 'Barrels' } },
  { ch: '🐄', kg: 180, name: { fr: 'Vaches', en: 'Cows' } },
  { ch: '🚗', kg: 250, name: { fr: 'Voitures', en: 'Cars' } },
  { ch: '🐘', kg: 350, name: { fr: 'Éléphants', en: 'Elephants' } },
  { ch: '🏠', kg: 500, name: { fr: 'Maisons', en: 'Houses' } },
  { ch: '🌍', kg: 999, name: { fr: 'Planètes', en: 'Planets' } },
];
let G = null;
const A = Arcade.create({
  id: 'halteres',
  title: { fr: ['Haltéro', 'Cochon'], en: ['Weightlifting', 'Pig'] },
  colors: { a: '#ff4f86', b: '#ffe14f', bg: '#2a2a4a' },
  revive: (A) => { G.lives = 1; newLift(A, false); },
  txt: {
    fr: { sub: 'Soulève des pastèques, des vaches… et la Terre !', tap: 'Tapote vite pour soulever !', bal: 'Équilibre ! Appuie du côté qui penche', good: 'Levée validée !', fail: 'Écrasé…', slow: 'Trop lent…',
      info: n => `Levées réussies : ${n}` },
    en: { sub: 'Lift watermelons, cows… and the Earth!', tap: 'Tap fast to lift!', bal: 'Balance! Press the side that tips', good: 'Good lift!', fail: 'Squashed…', slow: 'Too slow…',
      info: n => `Good lifts: ${n}` },
  },
  ups: [
    { k: 'str', ic: '💪', base: 60, max: 5, name: { fr: 'Biceps', en: 'Biceps' }, desc: { fr: 'Chaque tape soulève plus', en: 'Each tap lifts more' } },
    { k: 'core', ic: '🧘', base: 70, max: 5, name: { fr: 'Gainage', en: 'Core' }, desc: { fr: 'La barre penche moins vite', en: 'The bar tips slower' } },
    { k: 'chalk', ic: '🤍', base: 220, max: 2, mul: 3, name: { fr: 'Magnésie', en: 'Chalk' }, desc: { fr: 'Un échec de plus autorisé', en: 'One more failure allowed' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Sponsor protéiné', en: 'Protein sponsor' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', col: '#ffa3c0', suit: '#3fa9ff', hat: '', name: { fr: 'Justaucorps', en: 'Singlet' } },
    { k: 'band', price: 300, ic: '🎽', col: '#ffa3c0', suit: '#ff4f4f', hat: '🎀', name: { fr: 'Bandeau', en: 'Headband' } },
    { k: 'mous', price: 700, ic: '🥸', col: '#ffb8a0', suit: '#222', hat: '🥸', name: { fr: 'Moustachu', en: 'Mustache' } },
    { k: 'viking', price: 1400, ic: '🪖', col: '#ffd0a0', suit: '#8a5a2a', hat: '🪖', name: { fr: 'Viking', en: 'Viking' } },
    { k: 'gold', price: 2800, ic: '🏆', col: '#ffd34f', suit: '#ffcf3f', hat: '👑', name: { fr: 'Cochon en or', en: 'Golden pig' } },
    { k: 'alien', price: 5000, ic: '👽', col: '#8aff9a', suit: '#b05aff', hat: '👽', name: { fr: 'Culturiste martien', en: 'Martian bodybuilder' } },
  ],
  start(A) {
    G = { lvl: 0, lifts: 0, lives: 2 + A.lv('chalk'), parts: [], total: 0 };
    newLift(A, true);
  },
  down(A) { press(A); },
  key(A, c, d) {
    if (!G) return;
    if (d && (c === 'Space' || c === 'ArrowUp' || c === 'Enter')) press(A);
    if (c === 'ArrowLeft') G.kl = d; if (c === 'ArrowRight') G.kr = d;
  },
  update, draw,
  idle(A, dt) { if (!G) G = { menu: true, parts: [] }; },
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.lifts : 0),
  fmtScore: s => Arcade.fmt(s) + ' kg',
});

function load() { const i = G.lvl - 1; const L = LOADS[Math.min(i, LOADS.length - 1)]; const loop = Math.max(0, i - LOADS.length + 1); return { ...L, kg: L.kg + loop * 250, k: Math.min(i, 14) + loop * 2 }; }

function newLift(A, next) {
  if (next) G.lvl++;
  G.L = load(); G.phase = 'lift'; G.h = 0; G.tilt = 0; G.tv = 0; G.hold = 0; G.time = 0; G.crush = 0; G.fly = null;
  A.banner(G.L.kg + ' kg', A.nm(G.L.name));
  A.mid(G.L.kg, 'kg · ' + A.nm(G.L.name));
  A.hint(A.t().tap);
}

function press(A) {
  if (!G || G.menu || G.phase !== 'lift') return;
  G.h += 0.075 * (1 + A.lv('str') * 0.08) / (1 + G.L.k * 0.07);
  A.Snd.tone('square', 160 + G.h * 300, 200 + G.h * 300, 0.05, 0.07);
  if (Math.random() < 0.3) A.FX.emo(A.W / 2 + rnd(-30, 30), A.H * 0.45, '💦', 1, 120, 0.5, 14);
}

function side() {
  // -1 = gauche, 1 = droite, 0 = rien
  if (G.kl) return -1; if (G.kr) return 1;
  if (!A.ptr.down) return 0;
  return A.ptr.x < A.W / 2 ? -1 : 1;
}

function update(A, dt) {
  for (const p of G.parts) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
  G.parts = G.parts.filter(p => p.l > 0);
  const T = A.t();
  if (G.phase === 'lift') {
    G.time += dt;
    G.h = Math.max(0, G.h - (0.16 + G.L.k * 0.02) * dt);
    if (G.h >= 1) { G.h = 1; G.phase = 'hold'; G.hold = 0; G.tv = rnd(-0.2, 0.2); A.hint(T.bal); A.Snd.up(); }
    else if (G.time > 7) fail(A, T.slow);
  } else if (G.phase === 'hold') {
    const inst = (0.5 + G.L.k * 0.09) * (1 - A.lv('core') * 0.07);
    G.tv += (G.tilt * 2.2 * inst + rnd(-1, 1) * inst * 1.4) * dt;
    // appuyer du côté qui penche le relève
    const sd = side(); if (sd) G.tv -= sd * 2.4 * dt * (Math.sign(G.tilt) === sd ? 1.3 : 0.8);
    G.tv *= 1 - 1.2 * dt;
    G.tilt += G.tv * dt;
    G.hold += dt;
    if (Math.abs(G.tilt) > 0.55) fail(A, T.fail);
    else if (G.hold >= 3) success(A);
  } else if (G.phase === 'end') {
    G.t -= dt; if (G.fly) { G.fly.vy += 1400 * dt; G.fly.y += G.fly.vy * dt; G.fly.x += G.fly.vx * dt; G.fly.r += G.fly.vr * dt; }
    if (G.crush > 0) G.crush = Math.min(1, G.crush + dt * 6);
    if (G.t <= 0) { if (G.ok) newLift(A, true); else if (G.lives <= 0) { G.phase = 'dead'; A.die(); } else newLift(A, false); }
  }
}

function success(A) {
  G.phase = 'end'; G.ok = true; G.t = 1.4; G.lifts++; A.hint('');
  A.run.score += G.L.kg; const c = Math.round((3 + G.lvl * 2) * (1 + A.lv('gold') * 0.2)); A.run.coins += c;
  A.Snd.win(); A.FX.shake = 6; A.banner(A.t().good, '+' + G.L.kg + ' kg · +' + c + ' 🪙');
  A.FX.burst(A.W / 2, A.H * 0.3, ['#ffe14f', '#ff4f86', '#3fa9ff', '#fff'], 40, 400, 1.1, 5);
  if (G.lvl % 5 === 0) A.Portal?.happy?.();
}

function fail(A, txt) {
  G.phase = 'end'; G.ok = false; G.t = 1.6; G.lives--; A.hint('');
  A.Snd.boom(); A.Snd.lose(); A.FX.shake = 18; A.banner(txt, G.lives > 0 ? '❤️ ' + G.lives : '');
  if (navigator.vibrate) try { navigator.vibrate(200); } catch (e) {}
  if (txt === A.t().fail) { G.crush = 0.01; G.fly = { x: 0, y: 0, vx: Math.sign(G.tilt) * 200, vy: -200, r: G.tilt, vr: Math.sign(G.tilt) * 3 }; }
  const { gy, s } = geo();
  for (let i = 0; i < 26; i++) G.parts.push({ x: A.W / 2 + rnd(-80, 80), y: gy, vx: rnd(-300, 300), vy: rnd(-500, -100), l: rnd(0.5, 1), c: pick(['#c8a070', '#fff', '#8a5a2a']), r: rnd(2, 6) * s });
}

// ---------- dessin ----------
function geo() { const W = A.W, H = A.H, s = Math.min(W / 400, H / 760); return { s, gy: H * 0.72, cx0: W / 2 }; }

function lifter(cx, x, gy, r, sk, h, face, crush) {
  // corps : plus la barre est haute, plus les bras sont tendus
  const sq = crush ? 1 - crush * 0.6 : 1;
  cx.save(); cx.translate(x, gy); cx.scale(1 + (1 - sq) * 0.6, sq);
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = Math.max(2, r * 0.08);
  cx.fillStyle = '#e07a9a';
  for (const s of [-1, 1]) { cx.beginPath(); cx.roundRect(s * r * 0.45 - r * 0.15, -r * 0.9, r * 0.3, r * 0.9, r * 0.1); cx.fill(); cx.stroke(); }
  cx.fillStyle = sk.suit; cx.beginPath(); cx.roundRect(-r * 0.7, -r * 2.1, r * 1.4, r * 1.35, r * 0.4); cx.fill(); cx.stroke();
  cx.fillStyle = sk.col; cx.beginPath(); cx.ellipse(0, -r * 1.9, r * 0.75, r * 0.45, 0, 0, TAU); cx.fill(); cx.stroke();
  Arcade.pig(cx, 0, -r * 2.55, r * 0.6, { col: sk.col, hat: sk.hat, face });
  cx.restore();
}

function draw(A, cx) {
  const W = A.W, H = A.H, { s, gy, cx0 } = geo();
  // salle de sport
  const bg = cx.createLinearGradient(0, 0, 0, gy); bg.addColorStop(0, '#2a2a4a'); bg.addColorStop(1, '#4a3a6a'); cx.fillStyle = bg; cx.fillRect(-20, -20, W + 40, H + 40);
  for (let i = 0; i < 5; i++) { cx.fillStyle = '#ffffff10'; cx.beginPath(); cx.moveTo(W * (0.1 + i * 0.2), 0); cx.lineTo(W * (0.05 + i * 0.2), gy); cx.lineTo(W * (0.15 + i * 0.2), gy); cx.fill(); }
  for (let i = 0; i < 12; i++) { const x = (i + 0.5) * W / 12; Arcade.emoji(cx, ['🐷', '🐮', '🐔', '🐸', '🦆', '🐑'][i % 6], x, gy - 150 * s + (i % 2) * 18 * s + Math.sin(A.time * 5 + i) * (G && G.phase === 'end' && G.ok ? 8 : 1.5), 24 * s); }
  cx.fillStyle = '#6a4a2a'; cx.fillRect(-20, gy, W + 40, H);
  cx.fillStyle = '#8a6a4a'; cx.fillRect(cx0 - 130 * s, gy, 260 * s, 14 * s);
  const sk = A.skin(), r = 40 * s;
  if (!G || G.menu) {
    const h = (Math.sin(A.time * 2) + 1) / 2;
    lifter(cx, cx0, gy, r, sk, h, 'angry', 0);
    bar(cx, cx0, gy - r * 1.9 - h * r * 1.5, 0, LOADS[1].ch, s);
    A.FX.draw(cx); return;
  }
  const face = G.phase === 'end' ? (G.ok ? 'happy' : 'hurt') : G.phase === 'hold' ? 'angry' : G.h > 0.5 ? 'angry' : 'happy';
  lifter(cx, cx0, gy, r, sk, G.h, face, G.crush);
  // la barre : du sol (h=0) à bout de bras (h=1)
  let by = gy - 16 * s - G.h * (r * 3.6);
  let bx = cx0, ba = G.tilt;
  if (G.fly) { bx += G.fly.x; by = Math.min(gy - 16 * s, by + G.fly.y); ba = G.fly.r; }
  bar(cx, bx, by, ba, G.L.ch, s * (1 + Math.min(G.lvl, 10) * 0.04));
  // bras
  if (!G.fly) { cx.strokeStyle = sk.col; cx.lineWidth = 12 * s; cx.lineCap = 'round'; for (const sd of [-1, 1]) { cx.beginPath(); cx.moveTo(cx0 + sd * r * 0.6, gy - r * 1.95 * (G.crush ? 1 - G.crush * 0.6 : 1)); cx.lineTo(bx + sd * 34 * s * Math.cos(ba), by + sd * 34 * s * Math.sin(ba)); cx.stroke(); } }
  for (const p of G.parts) { cx.globalAlpha = clamp(p.l * 2, 0, 1); cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, TAU); cx.fill(); } cx.globalAlpha = 1;
  // jauges
  if (G.phase === 'lift') {
    const x = W - 34 * s, h = H * 0.35, y = H * 0.25;
    cx.fillStyle = '#0006'; cx.beginPath(); cx.roundRect(x - 10 * s, y, 20 * s, h, 10 * s); cx.fill();
    cx.fillStyle = '#5ad16a'; cx.beginPath(); cx.roundRect(x - 10 * s, y + h * (1 - G.h), 20 * s, h * G.h, 10 * s); cx.fill();
    cx.fillStyle = '#fff'; cx.font = `900 ${14 * s}px Nunito,sans-serif`; cx.textAlign = 'center'; cx.fillText(Math.max(0, 7 - G.time).toFixed(1) + ' s', x, y - 10 * s);
  } else if (G.phase === 'hold') {
    const w = W * 0.7, x = (W - w) / 2, y = H * 0.86;
    cx.fillStyle = '#0006'; cx.beginPath(); cx.roundRect(x, y, w, 18 * s, 9 * s); cx.fill();
    cx.fillStyle = '#ff4f4f55'; cx.fillRect(x, y, w * 0.12, 18 * s); cx.fillRect(x + w * 0.88, y, w * 0.12, 18 * s);
    const px = x + w / 2 + (G.tilt / 0.55) * w / 2; cx.fillStyle = Math.abs(G.tilt) > 0.35 ? '#ff4f4f' : '#ffe14f'; cx.beginPath(); cx.arc(px, y + 9 * s, 12 * s, 0, TAU); cx.fill();
    cx.strokeStyle = '#fff'; cx.lineWidth = 6 * s; cx.beginPath(); cx.arc(W / 2, H * 0.14, 26 * s, -Math.PI / 2, -Math.PI / 2 + (G.hold / 3) * TAU); cx.stroke();
    cx.fillStyle = '#fff'; cx.font = `900 ${16 * s}px Nunito,sans-serif`; cx.textAlign = 'center'; cx.fillText(Math.max(0, 3 - G.hold).toFixed(1), W / 2, H * 0.14 + 6 * s);
    const sd = side(); if (sd) Arcade.emoji(cx, sd < 0 ? '👈' : '👉', W / 2 + sd * W * 0.32, H * 0.5, 40 * s);
  }
  for (let i = 0; i < G.lives; i++) Arcade.emoji(cx, '❤️', W - 22 * s - i * 26 * s, H - 24 * s, 20 * s);
  A.FX.draw(cx);
}

function bar(cx, x, y, a, ch, s) {
  cx.save(); cx.translate(x, y); cx.rotate(a);
  const L = 120 * s;
  cx.fillStyle = '#c8c8d8'; cx.strokeStyle = '#4a4a5a'; cx.lineWidth = 2; cx.beginPath(); cx.roundRect(-L, -4 * s, L * 2, 8 * s, 4 * s); cx.fill(); cx.stroke();
  for (const sd of [-1, 1]) { cx.fillStyle = '#333'; cx.fillRect(sd * L * 0.78 - 5 * s, -24 * s, 10 * s, 48 * s); Arcade.emoji(cx, ch, sd * L * 0.95, -8 * s, 54 * s); }
  cx.restore();
}
})();
