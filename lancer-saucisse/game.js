// Lancer de Saucisse : un doigt. Tapote pour courir, maintiens pour viser (l'angle monte), lâche pour lancer.
// Trois essais, on additionne les distances. Dépasser la ligne = essai mordu.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const TAU = Math.PI * 2, LINE = 30, GRAV = 9.8;
const ITEMS = { base: '🌭', baguette: '🥖', fish: '🐟', bone: '🍗', carrot: '🥕', pig: '🐖' };
let G = null;
const A = Arcade.create({
  id: 'lancer-saucisse',
  title: { fr: ['Lancer de', 'Saucisse'], en: ['Sausage', 'Throw'] },
  colors: { a: '#ff7a3f', b: '#ffe14f', bg: '#8ad0f0' },
  revive: (A) => { G.left = 1; newTry(A); },
  txt: {
    fr: { sub: 'Le javelot, mais avec une saucisse.', tap: 'Tapote vite pour courir !', hold: 'Maintiens pour viser, lâche pour lancer', foul: 'MORDU !', tries: 'Essais', wind: 'Vent',
      dist: m => m.toFixed(1) + ' m', info: (b) => `Meilleur lancer : ${b.toFixed(1)} m`, last: 'Dernier essai !' },
    en: { sub: 'Like javelin, but with a sausage.', tap: 'Tap fast to run!', hold: 'Hold to aim, release to throw', foul: 'FOUL!', tries: 'Tries', wind: 'Wind',
      dist: m => m.toFixed(1) + ' m', info: (b) => `Best throw: ${b.toFixed(1)} m`, last: 'Last try!' },
  },
  ups: [
    { k: 'legs', ic: '👟', base: 60, max: 5, name: { fr: 'Baskets', en: 'Sneakers' }, desc: { fr: 'Court plus vite', en: 'Run faster' } },
    { k: 'arm', ic: '💪', base: 70, max: 5, name: { fr: 'Gros bras', en: 'Big arms' }, desc: { fr: 'Lance plus fort', en: 'Throw harder' } },
    { k: 'try', ic: '🎯', base: 250, max: 2, mul: 3, name: { fr: 'Essai bonus', en: 'Bonus try' }, desc: { fr: 'Un essai de plus par partie', en: 'One more try per game' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Sponsor charcutier', en: 'Butcher sponsor' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🌭', name: { fr: 'Saucisse', en: 'Sausage' } },
    { k: 'baguette', price: 300, ic: '🥖', name: { fr: 'Baguette', en: 'Baguette' } },
    { k: 'fish', price: 700, ic: '🐟', name: { fr: 'Poisson', en: 'Fish' } },
    { k: 'bone', price: 1400, ic: '🍗', name: { fr: 'Pilon', en: 'Drumstick' } },
    { k: 'carrot', price: 2600, ic: '🥕', name: { fr: 'Carotte', en: 'Carrot' } },
    { k: 'pig', price: 5000, ic: '🐖', name: { fr: 'Un autre cochon', en: 'Another pig' } },
  ],
  start(A) {
    G = { left: 3 + A.lv('try'), best: 0, total: 0, throws: [], parts: [] };
    newTry(A);
  },
  down(A) { press(A); },
  up(A) { release(A); },
  key(A, c, d) { if (c === 'Space' || c === 'ArrowUp' || c === 'Enter') d ? press(A) : release(A); },
  update, draw,
  idle(A, dt) { if (!G) G = { menu: true, parts: [] }; },
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.best : 0),
  fmtScore: s => s + ' m',
});

function newTry(A) {
  Object.assign(G, { phase: 'run', x: 0, v: 0, ang: 0, angDir: 1, hold: 0, down: false, sx: 0, sy: 0, svx: 0, svy: 0, rot: 0, land: 0, wait: 0, cam: 0,
    wind: G.throws.length ? Math.round(rnd(-3, 3) * 10) / 10 : 0 });
  A.hint(A.t().tap);
  A.mid(G.left, A.t().tries + (G.wind ? ` · ${A.t().wind} ${G.wind > 0 ? '→' : '←'} ${Math.abs(G.wind)}` : ''));
  if (G.left === 1) A.banner(A.t().last);
}

const vmax = () => 10 + A.lv('legs') * 0.7;
function press(A) {
  if (!G || G.menu) return;
  G.down = true; G.hold = 0;
  if (G.phase === 'run') { G.v = Math.min(vmax(), G.v + 1.05); A.Snd.tap(); if (G.x > 2) A.hint(A.t().hold); }
}
function release(A) {
  if (!G || G.menu) return;
  G.down = false;
  if (G.phase === 'aim') throwIt(A);
}

function throwIt(A) {
  const sp = (G.v * 2.25 + 3) * (1 + A.lv('arm') * 0.05);
  G.phase = 'fly'; G.sx = G.x; G.sy = 1.6; G.svx = Math.cos(G.ang) * sp; G.svy = Math.sin(G.ang) * sp; G.rot = -G.ang;
  A.Snd.whoosh(); A.Snd.oink(); A.hint('');
}

function update(A, dt) {
  for (const p of G.parts) { p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
  G.parts = G.parts.filter(p => p.l > 0 && p.y > -1);
  if (G.phase === 'run' || G.phase === 'aim') {
    if (G.down && G.phase === 'run') { G.hold += dt; if (G.hold > 0.16 && G.x > 1) { G.phase = 'aim'; G.ang = 0.1; G.angDir = 1; } }
    if (G.phase === 'aim') { G.ang += G.angDir * dt * 1.7; if (G.ang > 1.35) { G.ang = 1.35; G.angDir = -1; } if (G.ang < 0.05) { G.ang = 0.05; G.angDir = 1; } G.v *= 1 - 0.6 * dt; }
    else G.v *= 1 - 0.55 * dt;
    G.x += G.v * dt;
    if (G.x > LINE) foul(A);
    G.cam += (G.x - 6 - G.cam) * Math.min(1, dt * 6);
  } else if (G.phase === 'fly') {
    G.svx += G.wind * 0.12 * dt; G.svy -= GRAV * dt;
    G.sx += G.svx * dt; G.sy += G.svy * dt; G.rot = -Math.atan2(G.svy, G.svx);
    if (Math.random() < dt * 30) G.parts.push({ x: G.sx, y: G.sy, vx: 0, vy: 0, l: 0.4, c: '#ffffffaa', r: 3 });
    G.cam += (G.sx - 12 - G.cam) * Math.min(1, dt * 5);
    if (G.sy <= 0) land(A);
  } else if (G.phase === 'done' || G.phase === 'foul') {
    G.wait -= dt;
    if (G.wait <= 0) {
      G.left--;
      if (G.left <= 0) { G.phase = 'end'; finishGame(A); } else newTry(A);
    }
  }
}

function foul(A) {
  G.phase = 'foul'; G.wait = 1.4; G.x = LINE; G.v = 0; G.throws.push(0);
  A.Snd.lose(); A.FX.shake = 8; A.banner(A.t().foul, '0 m'); A.hint('');
}

function land(A) {
  G.sy = 0; G.phase = 'done'; G.wait = 1.6;
  const d = Math.max(0, G.sx - LINE);
  G.land = G.sx; G.throws.push(d);
  if (G.sx < LINE) { A.banner(A.t().foul, '0 m'); A.Snd.lose(); return; }
  G.best = Math.max(G.best, d); G.total += d;
  A.run.score = Math.round(G.total);
  const c = Math.round(d / 4 * (1 + A.lv('gold') * 0.2)); A.run.coins += c;
  for (let i = 0; i < 20; i++) G.parts.push({ x: G.sx, y: 0.1, vx: rnd(-4, 4), vy: rnd(2, 7), l: rnd(0.5, 1), c: pick(['#8a5a2a', '#5a3a1a', '#6aba4a']), r: rnd(2, 5) });
  A.Snd.splat(); A.FX.shake = 6;
  A.banner(A.t().dist(d), '+' + c + ' 🪙');
  if (d >= 60) { A.Snd.win(); A.FX.emo(A.W / 2, A.H / 2, '🎉', 8, 300, 1, 24); } else A.Snd.coin();
}

function finishGame(A) { A.die(); }

// ---------- dessin ----------
function draw(A, cx) {
  const W = A.W, H = A.H, s = Math.min(W / 400, H / 760);
  // échelle des textes et jauges : jamais minuscule (paysage où H est petit)
  const ts = Math.max(s, 0.85);
  const ppm = Math.max(14, Math.min(W, H * 0.8) / 24), gy = H * 0.68;
  const cam = G && !G.menu ? G.cam : (A.time * 3) % 40;
  const X = m => (m - cam) * ppm + W * 0.12, Y = m => gy - m * ppm;
  const sky = cx.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#5ab0e8'); sky.addColorStop(1, '#cdeeff'); cx.fillStyle = sky; cx.fillRect(-20, -20, W + 40, H + 40);
  // collines (parallaxe)
  cx.fillStyle = '#9ad08a'; cx.beginPath(); cx.moveTo(-20, gy);
  for (let x = -20; x <= W + 20; x += 20) cx.lineTo(x, gy - 50 * s - Math.sin((x + cam * ppm * 0.3) * 0.01) * 30 * s); cx.lineTo(W + 20, gy); cx.fill();
  // tribunes
  for (let i = -2; i < W / (38 * s) + 2; i++) {
    const wx = i * 38 * s - ((cam * ppm * 0.6) % (38 * s));
    const k = Math.floor(cam * ppm * 0.6 / (38 * s));
    Arcade.emoji(cx, ['🐷', '🐮', '🐔', '🐑', '🦆'][((i + k) % 5 + 5) % 5], wx, gy - 30 * s + Math.sin(A.time * 6 + i) * (G && G.phase === 'fly' ? 4 : 1), 26 * s);
  }
  // piste et pelouse
  cx.fillStyle = '#d0603a'; cx.fillRect(-20, gy, Math.max(0, X(LINE) + 20), H);
  cx.fillStyle = '#5ab04a'; cx.fillRect(Math.max(-20, X(LINE)), gy, W + 40, H);
  cx.fillStyle = '#ffffff22'; for (let m = Math.floor(cam / 5) * 5; X(m) < W; m += 5) if (m > LINE && (m / 5) % 2) cx.fillRect(X(m), gy, 5 * ppm, H);
  // ligne de lancer et marques de distance
  cx.fillStyle = '#fff'; cx.fillRect(X(LINE) - 3, gy, 6, H - gy);
  cx.font = `900 ${14 * ts}px Nunito,sans-serif`; cx.textAlign = 'center';
  for (let m = Math.ceil((cam - 5) / 10) * 10; X(m) < W + 40; m += 10) if (m > LINE) { cx.fillStyle = '#ffffffaa'; cx.fillRect(X(m) - 1, gy, 2, 16 * s); cx.fillText((m - LINE) + ' m', X(m), gy + 16 * s + 16 * ts); }
  // record personnel
  if (G && G.best > 0) { const bx = X(LINE + G.best); cx.fillStyle = '#ffe14f'; cx.fillRect(bx - 2, gy - 50 * s, 4, 50 * s); Arcade.emoji(cx, '🚩', bx + 8 * s, gy - 56 * s, 22 * s); }
  if (!G || G.menu) {
    const t = A.time;
    Arcade.pig(cx, W * 0.3, gy - 40 * s, 32 * s, { hat: '🧢' });
    Arcade.emoji(cx, ITEMS[A.skin().k] || '🌭', W * 0.6 + Math.sin(t) * 40, gy - 160 * s - Math.abs(Math.sin(t * 1.5)) * 80 * s, 50 * s, t * 4);
    A.FX.draw(cx); return;
  }
  const item = ITEMS[A.skin().k] || '🌭';
  // le cochon (coureur)
  const px = G.phase === 'fly' || G.phase === 'done' || G.phase === 'end' ? Math.min(G.x, LINE) : G.x;
  const bob = G.phase === 'run' || G.phase === 'aim' ? Math.abs(Math.sin(A.time * (6 + G.v))) * 6 * s * Math.min(1, G.v / 3) : 0;
  const r = 24 * s;
  cx.save(); cx.translate(X(px), gy - r * 1.4 - bob);
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = 2; cx.fillStyle = '#e07a9a';
  const leg = Math.sin(A.time * (8 + G.v * 1.5)) * Math.min(1, G.v / 3) * 0.7;
  for (const sg of [-1, 1]) { cx.save(); cx.translate(sg * r * 0.25, r * 0.7); cx.rotate(leg * sg); cx.beginPath(); cx.roundRect(-r * 0.13, 0, r * 0.26, r * 0.75, r * 0.1); cx.fill(); cx.stroke(); cx.restore(); }
  cx.fillStyle = '#3fa9ff'; cx.beginPath(); cx.ellipse(0, r * 0.4, r * 0.62, r * 0.6, 0, 0, TAU); cx.fill(); cx.stroke();
  Arcade.pig(cx, r * 0.1, -r * 0.45, r * 0.72, { face: G.phase === 'foul' ? 'hurt' : G.phase === 'aim' ? 'angry' : 'happy', flip: false, hat: '🧢' });
  cx.restore();
  // saucisse tenue / en vol
  if (G.phase === 'run' || G.phase === 'aim' || G.phase === 'foul') {
    const a = G.phase === 'aim' ? G.ang : 0.4;
    Arcade.emoji(cx, item, X(px) + r * 0.7, gy - r * 2.3 - bob, 34 * s, -a);
    if (G.phase === 'aim') {
      // flèche d'angle
      const ox = X(px) + r * 0.7, oy = gy - r * 2.3, L = 80 * s;
      cx.strokeStyle = '#ffe14f'; cx.lineWidth = 5 * s; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(ox, oy); cx.lineTo(ox + Math.cos(G.ang) * L, oy - Math.sin(G.ang) * L); cx.stroke();
      cx.strokeStyle = '#ffffff66'; cx.lineWidth = 2; cx.beginPath(); cx.arc(ox, oy, L * 0.6, -0.8, -0.6); cx.stroke(); // zone idéale (~40°)
    }
  } else if (G.phase === 'fly' || G.phase === 'done' || G.phase === 'end') {
    Arcade.emoji(cx, item, X(G.sx), Y(G.sy) - 8 * s, 40 * s, G.rot);
    if (G.phase === 'fly') { cx.fillStyle = '#fff'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4; cx.font = `${30 * ts}px 'Lilita One',cursive`; cx.textAlign = 'center'; const t = Math.max(0, G.sx - LINE).toFixed(1) + ' m'; cx.strokeText(t, W / 2, H * 0.3); cx.fillText(t, W / 2, H * 0.3); }
  }
  for (const p of G.parts) { cx.globalAlpha = clamp(p.l * 2, 0, 1); cx.fillStyle = p.c; cx.beginPath(); cx.arc(X(p.x), Y(p.y), p.r * s, 0, TAU); cx.fill(); } cx.globalAlpha = 1;
  // jauge de vitesse
  if (G.phase === 'run' || G.phase === 'aim') {
    const w = W * 0.5, x0 = W * 0.25, y0 = H * 0.86, f = G.v / vmax();
    cx.fillStyle = '#0005'; cx.beginPath(); cx.roundRect(x0, y0, w, 18 * ts, 9 * ts); cx.fill();
    cx.fillStyle = f > 0.85 ? '#ff4f4f' : f > 0.6 ? '#ffcf3f' : '#5ad16a'; cx.beginPath(); cx.roundRect(x0, y0, w * f, 18 * ts, 9 * ts); cx.fill();
    cx.fillStyle = '#fff'; cx.font = `900 ${13 * ts}px Nunito,sans-serif`; cx.textAlign = 'center'; cx.fillText((LINE - G.x).toFixed(0) + ' m → 🚫', W / 2, y0 - 6 * ts);
  }
  // tableau des essais
  cx.textAlign = 'left'; cx.font = `900 ${15 * ts}px Nunito,sans-serif`;
  G.throws.forEach((d, i) => { cx.fillStyle = d > 0 ? '#fff' : '#ff8a8a'; cx.fillText(`${i + 1}. ${d > 0 ? d.toFixed(1) + ' m' : '✗'}`, 12, H - 20 * ts - (G.throws.length - 1 - i) * 20 * ts); });
  A.FX.draw(cx);
}
})();
