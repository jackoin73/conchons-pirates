// Retour de Soirée : un cochon bourré rentre chez lui à pied. Il titube tout seul : maintiens à gauche ou à droite pour le diriger.
'use strict';
(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
const JOKES = {
  fr: ['C’est pas ta maison !', 'C’est la boulangerie…', 'C’est le commissariat 🚓', 'C’est chez ton ex 😬', 'C’est la maison du voisin', 'Mauvaise clé…', 'C’est une cabine téléphonique', 'Ta mère t’attend… ailleurs'],
  en: ['Not your house!', 'That’s the bakery…', 'That’s the police station 🚓', 'That’s your ex’s place 😬', 'That’s the neighbour’s house', 'Wrong key…', 'That’s a phone booth', 'Mom’s waiting… elsewhere'],
};
const G = { d: 0, x: 0, th: 0, om: 0, drunk: 1, auto: 0, mult: 1, cam: 0, obs: [], gen: 300, home: 400, beers: 0, kebabs: 0, step: 0, falls: 0, safe: 0, cars: [], wob: 0, ph: Math.random() * 9 };
window.__soiree = { G: () => G, center: d => center(d), half: d => half(d) }; // pour les tests automatiques
const center = d => 70 * Math.sin(d / 420) + 38 * Math.sin(d / 170 + 1);
const half = d => Math.max(70, 105 - d / 240);
let left = false, right = false, ptr = 0, ctrl = 1;
const dir = () => (right ? 1 : 0) - (left ? 1 : 0) || ptr;

const A = Arcade({
  id: 'soiree', key: 'so_save', title: ['Retour', 'de Soirée'], titleEn: ['Drunk Way', 'Home'], tiers: [800, 2500, 6000], coinDiv: 40,
  ups: [['hearts', '❤️', 120, 3], ['stable', '🦵', 90, 5], ['magnet', '🧲', 100, 5], ['kebab', '🥙', 140, 4]],
  hearts: () => 3 + A.lv('hearts'),
  T: {
    fr: { sub: 'Il est 4 h, t’as trop bu. Rentre chez toi sans finir dans le caniveau !', tap: 'Maintiens à gauche ou à droite pour diriger ton cochon',
      over: 'Dodo sur le trottoir !', res: ['Petite nature…', 'Joli retour !', 'Fêtard confirmé !', 'Roi de la nuit !'], unit: ' pts',
      U: { hearts: ['Foie en acier', 'Un cœur de plus au départ'], stable: ['Jambes de marin', 'Tangue un peu moins'], magnet: ['Aimant', 'Attire les pièces de plus loin'], kebab: ['Kebab du coin', 'Plus de kebabs sur le chemin'] },
      beer: n => `🍺 x${n}`, auto: 'PILOTE AUTOMATIQUE !', autoSub: 'Tes jambes rentrent toutes seules, x10', kebab: 'Kebab ! Ça dessoûle', slip: 'Ça glisse !', fall: 'Boum !', road: 'Pas sur la route !',
      info: () => `${Math.floor(G.d / 10)} m parcourus · 🍺 ${G.beers} · 🥙 ${G.kebabs}`, gauge: n => n >= 5 ? 'AUTO' : `🍺 x${n}` },
    en: { sub: '4 AM, too many drinks. Walk home without ending up in the gutter!', tap: 'Hold left or right to steer your pig',
      over: 'Napping on the sidewalk!', res: ['Lightweight…', 'Nice walk home!', 'Party animal!', 'King of the night!'], unit: ' pts',
      U: { hearts: ['Iron liver', 'One more heart at start'], stable: ['Sea legs', 'Wobble a bit less'], magnet: ['Magnet', 'Pulls coins from further away'], kebab: ['Corner kebab', 'More kebabs on the way'] },
      beer: n => `🍺 x${n}`, auto: 'AUTOPILOT!', autoSub: 'Your legs walk home alone, x10', kebab: 'Kebab! Sobering up', slip: 'Slippery!', fall: 'Bam!', road: 'Not on the road!',
      info: () => `${Math.floor(G.d / 10)} m walked · 🍺 ${G.beers} · 🥙 ${G.kebabs}`, gauge: n => n >= 5 ? 'AUTO' : `🍺 x${n}` },
  },
  gauge: () => ({ v: G.auto > 0 ? 1 : (G.mult - 1) / 4, label: G.auto > 0 ? 'AUTO x10' : '🍺 x' + G.mult, max: G.auto > 0 }),
  mid: () => Math.floor(G.d / 10) + ' m',
  info: () => A.T().info(),
  newRun() {
    Object.assign(G, { d: 0, x: center(0), th: 0.05, om: 0, drunk: 1, auto: 0, mult: 1, obs: [], gen: 260, home: 400, beers: 0, kebabs: 0, step: 0, falls: 0, cars: [], ph: Math.random() * 9 });
    G.cam = G.x; left = right = false; ptr = 0; ctrl = 1; G.vx = 0;
  },
  revive() { G.safe = 2.5; G.th = 0; G.om = 0; G.vx = 0; ctrl = 1; G.x = center(G.d); G.obs = G.obs.filter(o => o.d > G.d + 250); },
  step,
  draw,
  idle(dt) { if (A.state === 'menu') { G.d += 60 * dt; G.x = center(G.d) + Math.sin(A.t * 0.8) * 20; G.th = Math.sin(A.t * 1.1) * 0.35; G.cam = center(G.d); G.step += dt * 5; } },
  // Maintenir à gauche / à droite = marcher de ce côté (le doigt peut glisser d'un côté à l'autre)
  down(x) { ptr = x < A.W / 2 ? -1 : 1; A.Snd.tone('triangle', ptr < 0 ? 300 : 360, ptr < 0 ? 240 : 300, 0.05, 0.08); },
  move(x, y, e) { if (ptr && (e.buttons || e.pointerType === 'touch')) ptr = x < A.W / 2 ? -1 : 1; },
  up() { ptr = 0; },
  key2(c, dn) {
    if (['ArrowLeft', 'KeyA', 'KeyQ'].includes(c)) left = dn; else if (['ArrowRight', 'KeyD'].includes(c)) right = dn; else return false;
  },
});

function generate() {
  const kb = 0.05 + A.lv('kebab') * 0.025;
  while (G.gen < G.d + 1400) {
    const d = G.gen, c = center(d), h = half(d), r = Math.random(), lvl = Math.min(1, G.d / 6000);
    if (r < 0.28) G.obs.push({ ty: 'lamp', x: c + (Math.random() < 0.5 ? -1 : 1) * rnd(h * 0.3, h * 0.8), d, r: 10 });
    else if (r < 0.46) G.obs.push({ ty: 'bin', x: c + rnd(-h * 0.7, h * 0.7), d, r: 15 });
    else if (r < 0.58) G.obs.push({ ty: 'cone', x: c + rnd(-h * 0.6, h * 0.6), d, r: 10 });
    else if (r < 0.68) G.obs.push({ ty: 'puddle', x: c + rnd(-h * 0.5, h * 0.5), d, r: 24 });
    else if (r < 0.68 + 0.12 * lvl + 0.04) G.obs.push({ ty: 'cat', x: c - h, d, r: 12, vx: rnd(40, 80) });
    // bonus
    const by = d + rnd(60, 110), bc = center(by) + rnd(-half(by) * 0.6, half(by) * 0.6);
    const q = Math.random();
    if (q < 0.22) G.obs.push({ ty: 'beer', x: bc, d: by, r: 16 });
    else if (q < 0.22 + kb) G.obs.push({ ty: 'kebab', x: bc, d: by, r: 16 });
    else if (q < 0.75) for (let i = 0; i < 4; i++) { const dd = by + i * 26; G.obs.push({ ty: 'coin', x: center(dd) + Math.sin(dd / 50) * half(dd) * 0.4, d: dd, r: 12 }); }
    G.gen = d + rnd(150, 230) * (1.1 - 0.35 * lvl);
  }
}

function step(dt) {
  const T = A.T();
  const spd = Math.min(230, 95 + G.d / 45);
  G.d += spd * dt; G.step += dt * spd / 18;
  A.R.score += spd * dt / 10 * (G.auto > 0 ? 10 : G.mult) * 1;
  // Déplacement : le joueur dirige directement, l'ivresse le fait dériver (vent qui change doucement) + hoquets.
  const stab = 1 - A.lv('stable') * 0.09, n = (0.6 + G.drunk * 0.32) * stab;
  const wind = n * (Math.sin(A.R.t * 0.9 + G.ph) * 0.9 + Math.sin(A.R.t * 2.1 + G.ph * 2) * 0.45 + Math.sin(A.R.t * 0.4) * 0.6);
  const c = center(G.d), h = half(G.d);
  ctrl = Math.min(1, ctrl + dt * 1.5);
  if (G.safe > 0) G.safe -= dt; // ~2,5 s d'invincibilité après « Continuer » : la route ne fait pas mal
  let target;
  if (G.auto > 0) {
    G.auto -= dt; target = (center(G.d + 60) - G.x) * 3;
    if (G.auto <= 0) { G.drunk = 1; G.mult = 1; A.R.inv = 1.2; }
  } else target = dir() * 175 * ctrl + wind * 55 * Math.min(1, 0.3 + A.R.t / 4);
  if (Math.random() < dt * (0.12 + G.drunk * 0.08) && G.auto <= 0) G.vx += rnd(-1, 1) * (60 + G.drunk * 20) * stab; // hoquet
  G.vx += (target - G.vx) * Math.min(1, dt * 7);
  G.x += G.vx * dt;
  // penché = vitesse latérale + roulis d'ivrogne (purement visuel)
  G.th += ((G.vx / 420) + Math.sin(A.R.t * 3 + G.ph) * 0.08 * G.drunk - G.th) * Math.min(1, dt * 8);
  G.cam += (center(G.d) - G.cam) * Math.min(1, dt * 2);
  if (Math.abs(G.x - c) > h + 22) {
    if (G.auto > 0 || G.safe > 0) { G.x = c + Math.sign(G.x - c) * h; if (G.safe > 0) G.vx = 0; }
    else { A.banner(T.road); A.Snd.tone('square', 440, 440, 0.25, 0.15); A.Snd.tone('square', 350, 350, 0.3, 0.15, 0.25); A.R.inv = 0; A.hurt(); G.x = c + Math.sign(G.x - c) * h * 0.4; G.vx = 0; G.th = 0; }
  } else if (Math.abs(G.x - c) > h) G.vx -= Math.sign(G.x - c) * 500 * dt; // bord du trottoir : ça repousse un peu
  if (A.state !== 'run') return;
  generate();
  // voitures sur la route (décor)
  if (Math.random() < dt * 0.5) G.cars.push({ d: G.d + 900, v: -rnd(200, 360), col: ['#e8303a', '#3fa9ff', '#ffcf3f', '#5ad16a'][Math.random() * 4 | 0] });
  for (const car of G.cars) car.d += car.v * dt; G.cars = G.cars.filter(c2 => c2.d > G.d - 600);
  // objets
  const mag = 30 + A.lv('magnet') * 22;
  for (const o of G.obs) {
    if (o.dead) continue;
    if (o.vx) { o.x += o.vx * dt; if (o.x > center(o.d) + half(o.d)) o.vx = -Math.abs(o.vx); if (o.x < center(o.d) - half(o.d)) o.vx = Math.abs(o.vx); }
    const dx = o.x - G.x, dy = o.d - G.d, dist = Math.hypot(dx, dy);
    if (o.ty === 'coin' && dist < mag && dist > 18) { o.x -= dx / dist * 400 * dt; o.d -= dy / dist * 400 * dt; }
    if (dist > o.r + 14) continue;
    const sx = A.W / 2 + (o.x - G.cam) * A.K, sy = A.H * 0.72 - (o.d - G.d) * A.K;
    if (o.ty === 'coin') { o.dead = true; A.R.coins++; A.Snd.coin(); A.fx(sx, sy, 5, '#ffd23f', 120, 0.3, 3, 0); }
    else if (o.ty === 'beer') {
      o.dead = true; G.beers++; A.Snd.glug(); A.fx(sx, sy, 12, '#ffcf3f', 200, 0.5, 4);
      if (G.auto > 0) G.auto += 1.5;
      else if (G.mult >= 5) { G.auto = 6; A.Snd.fanfare(); A.banner(T.auto, T.autoSub); Portal.happy(); }
      else { G.mult++; G.drunk = Math.min(5, G.drunk + 0.8); A.banner(T.beer(G.mult)); }
    } else if (o.ty === 'kebab') {
      o.dead = true; G.kebabs++; A.Snd.buy(); G.drunk = Math.max(0.5, G.drunk - 1.5); A.R.hearts = Math.min(A.R.hearts + 1, 3 + A.lv('hearts')); A.banner(T.kebab);
    } else if (o.ty === 'puddle') { if (!o.hit) { o.hit = true; G.vx += (Math.random() < 0.5 ? -1 : 1) * 160; ctrl = 0.3; A.Snd.hiss(0.3, 0.4, 2000); A.banner(T.slip); A.fx(sx, sy, 14, '#8ad0ff', 200, 0.5, 4); } }
    else if (G.auto > 0) { o.dead = true; A.R.score += 50; A.Snd.hit(); A.fx(sx, sy, 18, '#999', 350, 0.7, 5); A.shake = 6; }
    else if (A.R.inv <= 0) { o.dead = true; A.fx(sx, sy, 16, o.ty === 'cat' ? '#333' : '#888', 320, 0.7, 5); G.vx += Math.sign(G.x - o.x || 1) * 180; A.hurt(); if (o.ty === 'cat') A.Snd.tone('sawtooth', 900, 1400, 0.25, 0.15); }
  }
  G.obs = G.obs.filter(o => o.d > G.d - 300 && !(o.dead && o.ty !== 'puddle'));
  // « maison » tous les 400 m
  if (G.d / 10 > G.home) { A.banner('🏠 ' + JOKES[A.LANG][Math.random() * JOKES[A.LANG].length | 0]); A.R.score += 200; A.Snd.fanfare(); G.home += 400; }
}

// ---------- Rendu ----------
function world() {
  const { cx, W, H, K } = A, py = H * 0.72;
  const SX = x => W / 2 + (x - G.cam) * K, SY = d => py - (d - G.d) * K;
  cx.fillStyle = '#16182e'; cx.fillRect(-80, -80, W + 160, H + 160);
  // route, trottoir, jardins (bandes horizontales)
  for (let y = -60; y < H + 60; y += 6) {
    const d = G.d + (py - y) / K, c = center(d), h = half(d), l = SX(c - h), r = SX(c + h);
    cx.fillStyle = '#2a2c3a'; cx.fillRect(-80, y, l + 80, 7);
    cx.fillStyle = Math.floor(d / 40) % 2 ? '#8b8fa3' : '#9599ad'; cx.fillRect(l, y, r - l, 7);
    cx.fillStyle = '#5a5e70'; cx.fillRect(l - 6 * K, y, 6 * K, 7); cx.fillRect(r, y, 5 * K, 7);
    cx.fillStyle = '#1f4a2a'; cx.fillRect(r + 5 * K, y, W + 80 - r, 7);
    if (Math.floor(d / 60) % 2) { cx.fillStyle = '#e8e2a0'; cx.fillRect(l - 90 * K, y, 6 * K, 7); }
  }
  // maisons à droite
  for (let k = Math.floor((G.d - 200) / 220); k < (G.d + H / K) / 220 + 1; k++) {
    const d = k * 220 + 80, sy = SY(d), sx = SX(center(d) + half(d) + 60);
    cx.fillStyle = ['#4a3a5a', '#3a4a5a', '#5a3a3a'][((k % 3) + 3) % 3]; cx.fillRect(sx, sy - 50 * K, 120 * K, 100 * K);
    cx.fillStyle = (k * 7) % 3 ? '#ffd86a' : '#33354a'; cx.fillRect(sx + 20 * K, sy - 30 * K, 22 * K, 22 * K); cx.fillRect(sx + 70 * K, sy - 30 * K, 22 * K, 22 * K);
  }
  // voitures
  for (const car of G.cars) {
    const sy = SY(car.d), sx = SX(center(car.d) - half(car.d) - 55);
    if (sy < -80 || sy > H + 80) continue;
    cx.fillStyle = car.col; cx.beginPath(); cx.roundRect(sx - 18 * K, sy - 30 * K, 36 * K, 60 * K, 8 * K); cx.fill();
    cx.fillStyle = '#223'; cx.fillRect(sx - 14 * K, sy - 12 * K, 28 * K, 14 * K);
    cx.fillStyle = '#fff8b0'; cx.fillRect(sx - 15 * K, sy + 26 * K, 8 * K, 4 * K); cx.fillRect(sx + 7 * K, sy + 26 * K, 8 * K, 4 * K);
  }
  // objets
  const sorted = G.obs.slice().sort((a, b) => b.d - a.d);
  for (const o of sorted) {
    if (o.dead) continue; const sx = SX(o.x), sy = SY(o.d); if (sy < -120 || sy > H + 60) continue;
    cx.save(); cx.translate(sx, sy); cx.scale(K, K); cx.lineWidth = 2.5; cx.strokeStyle = '#1a1020';
    if (o.ty === 'lamp') {
      cx.fillStyle = '#ffe9a033'; cx.beginPath(); cx.arc(0, -40, 60, 0, 6.283); cx.fill();
      cx.fillStyle = '#334'; cx.fillRect(-4, -70, 8, 70); cx.strokeRect(-4, -70, 8, 70); cx.fillStyle = '#ffe9a0'; cx.beginPath(); cx.arc(0, -74, 9, 0, 6.283); cx.fill(); cx.stroke();
      cx.fillStyle = '#223'; cx.beginPath(); cx.ellipse(0, 0, 10, 5, 0, 0, 6.283); cx.fill();
    } else if (o.ty === 'bin') { cx.fillStyle = '#2e7a3a'; cx.beginPath(); cx.roundRect(-14, -30, 28, 32, 4); cx.fill(); cx.stroke(); cx.fillStyle = '#245f2e'; cx.fillRect(-16, -34, 32, 6); cx.strokeRect(-16, -34, 32, 6); }
    else if (o.ty === 'cone') { cx.fillStyle = '#ff7a2a'; cx.beginPath(); cx.moveTo(-11, 0); cx.lineTo(0, -28); cx.lineTo(11, 0); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.fillRect(-6, -14, 12, 4); }
    else if (o.ty === 'puddle') { cx.fillStyle = '#4a6a9a99'; cx.beginPath(); cx.ellipse(0, 0, 28, 14, 0, 0, 6.283); cx.fill(); cx.strokeStyle = '#8ad0ff88'; cx.beginPath(); cx.ellipse(-6, -2, 10, 4, 0, 0, 6.283); cx.stroke(); }
    else if (o.ty === 'cat') {
      const f = o.vx > 0 ? 1 : -1; cx.scale(f, 1); cx.fillStyle = '#222'; cx.beginPath(); cx.ellipse(0, -10, 14, 8, 0, 0, 6.283); cx.fill(); cx.beginPath(); cx.arc(12, -18, 7, 0, 6.283); cx.fill();
      cx.beginPath(); cx.moveTo(8, -23); cx.lineTo(10, -30); cx.lineTo(13, -24); cx.moveTo(14, -24); cx.lineTo(17, -30); cx.lineTo(18, -22); cx.fill();
      cx.strokeStyle = '#222'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-13, -10); cx.quadraticCurveTo(-24, -14 + Math.sin(A.t * 6) * 5, -20, -26); cx.stroke();
      cx.fillStyle = '#ffd23f'; cx.fillRect(13, -20, 3, 3);
    } else if (o.ty === 'beer') { cx.rotate(Math.sin(A.t * 3 + o.d) * 0.25); cx.fillStyle = '#ffb82a'; cx.beginPath(); cx.roundRect(-10, -26, 20, 28, 4); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(0, -27, 12, 6, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.arc(12, -12, 6, -1.5, 1.5); cx.stroke(); }
    else if (o.ty === 'kebab') { cx.font = '30px serif'; cx.textAlign = 'center'; cx.fillText('🥙', 0, -4); }
    else if (o.ty === 'coin') { const sq = Math.abs(Math.sin(A.t * 4 + o.d)); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(0, -10, 9 * sq + 2, 9, 0, 0, 6.283); cx.fill(); cx.stroke(); }
    cx.restore();
  }
  // cochon (vu de dos, pivote autour des pieds)
  const blink = A.R.inv > 0 && A.state === 'run' && Math.floor(A.t * 12) % 2;
  if (!blink) drawPig(SX(G.x), py, K * 1.2, G.th, G.step);
}
function drawPig(x, y, s, th, st) {
  const { cx } = A, ol = '#4a2a14';
  cx.save(); cx.translate(x, y); cx.scale(s, s);
  cx.fillStyle = '#0005'; cx.beginPath(); cx.ellipse(0, 2, 20, 6, 0, 0, 6.283); cx.fill();
  const l = Math.sin(st) * 5;
  cx.lineWidth = 2.5; cx.strokeStyle = ol; cx.fillStyle = '#e86a90';
  cx.beginPath(); cx.roundRect(-11, -12 + Math.max(0, l), 8, 13, 3); cx.fill(); cx.stroke();
  cx.beginPath(); cx.roundRect(3, -12 + Math.max(0, -l), 8, 13, 3); cx.fill(); cx.stroke();
  cx.rotate(th);
  cx.fillStyle = '#ffa3bd'; cx.beginPath(); cx.ellipse(0, -30, 17, 21, 0, 0, 6.283); cx.fill(); cx.stroke(); // corps
  cx.beginPath(); cx.moveTo(0, -18); cx.bezierCurveTo(8, -14, 8, -24, 2, -22); cx.bezierCurveTo(-4, -20, 0, -12, 6, -14); cx.stroke(); // queue
  const arm = Math.sin(A.t * 3) * 0.4;
  cx.fillStyle = '#ffa3bd'; for (const sd of [-1, 1]) { cx.save(); cx.translate(sd * 15, -38); cx.rotate(sd * (1.1 + arm * sd) - th * 0.8); cx.beginPath(); cx.roundRect(-4, 0, 8, 20, 4); cx.fill(); cx.stroke(); cx.restore(); }
  cx.fillStyle = '#ffa3bd'; cx.beginPath(); cx.arc(0, -58, 15, 0, 6.283); cx.fill(); cx.stroke(); // tête
  cx.fillStyle = '#e86a90'; for (const sd of [-1, 1]) { cx.beginPath(); cx.moveTo(sd * 6, -70); cx.lineTo(sd * 15, -80); cx.lineTo(sd * 15, -65); cx.closePath(); cx.fill(); cx.stroke(); }
  // bouteille dans la main droite
  cx.save(); cx.translate(24, -24 + arm * 6); cx.rotate(0.5 - th); cx.fillStyle = '#3a7a3a'; cx.beginPath(); cx.roundRect(-4, -14, 8, 16, 2); cx.fill(); cx.stroke(); cx.fillRect(-2, -20, 4, 7); cx.restore();
  if (G.drunk > 2 || G.auto > 0) { cx.font = '14px serif'; cx.textAlign = 'center'; cx.fillText(G.auto > 0 ? '⭐' : '💫', Math.sin(A.t * 4) * 14, -82); }
  cx.restore();
}
function draw() {
  const { cx, W, H, cv } = A;
  const I = G.auto > 0 ? 1.3 : Math.min(1.2, (G.drunk - 1) / 3.5); G.wob += (I - G.wob) * 0.04; const w = Math.max(0, G.wob);
  if (w > 0.01) { cx.translate(W / 2, H / 2); cx.rotate(Math.sin(A.t * 1.1) * 0.06 * w + G.th * 0.08); const s = 1 + 0.04 * w + Math.sin(A.t * 0.9) * 0.03 * w; cx.scale(s, s); cx.translate(-W / 2, -H / 2); }
  world();
  if (w > 0.25) { cx.save(); cx.globalAlpha = Math.min(0.35, w * 0.28); cx.translate(Math.sin(A.t * 1.7) * 16 * w, Math.cos(A.t * 1.3) * 5 * w); world(); cx.restore(); cx.globalAlpha = 1; }
  A.drawParts();
  // vignette
  cx.setTransform(A.DPR, 0, 0, A.DPR, 0, 0);
  const g = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000a'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  if (A.state === 'run') { // flèches d'aide
    cx.globalAlpha = 0.18 + Math.min(0.5, Math.abs(G.th)) * (Math.sin(A.t * 10) * 0.5 + 0.5); cx.fillStyle = '#fff'; cx.font = `${40 * A.K}px sans-serif`; cx.textAlign = 'center';
    if (G.th > 0.35) cx.fillText('◀', W * 0.12, H * 0.85); if (G.th < -0.35) cx.fillText('▶', W * 0.88, H * 0.85); cx.globalAlpha = 1;
  }
  cv.style.filter = G.auto > 0 ? `hue-rotate(${(A.t * 300) % 360}deg) saturate(1.5)` : w > 0.6 ? `blur(${(w - 0.6) * 1.5}px)` : '';
}
})();
