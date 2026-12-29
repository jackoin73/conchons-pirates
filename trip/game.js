// Trip de Cochon : un cochon flotte dans un tunnel psychédélique. Glisse le doigt pour attraper les champignons (le trip monte)
// et éviter les monstres du bad trip. Plus le trip monte, plus l'écran délire (couleurs, vagues, miroir, contrôles inversés).
'use strict';
(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
const BAD = ['👁️', '🕰️', '👹', '🦑', '🤡', '🕷️', '👽', '🌵'];
const G = { x: 0.5, y: 0.75, tx: 0.5, ty: 0.75, trip: 0, nirvana: 0, inv: 0, invWarn: 0, nextInv: 12, objs: [], spawn: 0, shrooms: 0, bads: 0, waters: 0, z: 0, maxTrip: 0 };
let held = false, keys = { l: 0, r: 0, u: 0, d: 0 };

const A = Arcade({
  id: 'trip', key: 'tp_save', title: ['Trip', 'de Cochon'], titleEn: ['Pig', 'Trip'], tiers: [1500, 5000, 15000], coinDiv: 50,
  ups: [['hearts', '❤️', 120, 3], ['calm', '🧘', 100, 5], ['magnet', '🧲', 100, 5], ['water', '💧', 120, 4]],
  hearts: () => 3 + A.lv('hearts'),
  T: {
    fr: { sub: 'Le cochon a mangé les mauvais champignons. Plane le plus longtemps possible sans faire de bad trip !', tap: 'Glisse le doigt pour bouger le cochon',
      over: 'Redescente brutale !', res: ['Petit joueur…', 'Joli voyage !', 'Explorateur cosmique !', 'Chaman suprême !'], unit: ' pts',
      U: { hearts: ['Esprit solide', 'Un cœur de plus au départ'], calm: ['Respiration zen', 'Contrôles inversés plus courts'], magnet: ['Aura magnétique', 'Attire champignons et pièces'], water: ['Gourde', 'Plus de bouteilles d’eau'] },
      tripUp: n => `🍄 Trip x${n}`, nirvana: 'NIRVANA !', nirvanaSub: 'Invincible, x10', bad: 'Bad trip !', water: 'Un peu d’eau, ça calme', inv: 'CONTRÔLES INVERSÉS !', invEnd: 'Retour à la normale',
      info: () => `🍄 ${G.shrooms} · Trip max x${G.maxTrip} · Monstres évités : ${G.bads}` },
    en: { sub: 'The pig ate the wrong mushrooms. Stay high as long as you can without a bad trip!', tap: 'Drag your finger to move the pig',
      over: 'Hard comedown!', res: ['Lightweight…', 'Nice trip!', 'Cosmic explorer!', 'Supreme shaman!'], unit: ' pts',
      U: { hearts: ['Strong mind', 'One more heart at start'], calm: ['Zen breathing', 'Shorter reversed controls'], magnet: ['Magnetic aura', 'Pulls mushrooms and coins'], water: ['Water bottle', 'More water bottles'] },
      tripUp: n => `🍄 Trip x${n}`, nirvana: 'NIRVANA!', nirvanaSub: 'Invincible, x10', bad: 'Bad trip!', water: 'Some water, chill', inv: 'REVERSED CONTROLS!', invEnd: 'Back to normal',
      info: () => `🍄 ${G.shrooms} · Max trip x${G.maxTrip} · Monsters dodged: ${G.bads}` },
  },
  gauge: () => ({ v: G.nirvana > 0 ? 1 : G.trip / 5, label: G.nirvana > 0 ? '🌈 x10' : '🍄 x' + (1 + G.trip), max: G.nirvana > 0 }),
  mid: () => G.inv > 0 ? '🔄 ' + Math.ceil(G.inv) : '',
  info: () => A.T().info(),
  newRun() { Object.assign(G, { x: 0.5, y: 0.75, tx: 0.5, ty: 0.75, trip: 0, nirvana: 0, inv: 0, invWarn: 0, nextInv: 14, objs: [], spawn: 0.5, shrooms: 0, bads: 0, waters: 0, maxTrip: 0 }); held = false; },
  revive() { G.objs = G.objs.filter(o => o.ty !== 'bad'); endInv(); },
  step, draw,
  idle(dt) { G.z += dt * 0.6; G.x = 0.5 + Math.sin(A.t * 0.7) * 0.2; G.y = 0.7 + Math.sin(A.t * 1.1) * 0.05; G.trip = 2; },
  down(x, y) { held = true; aim(x, y); },
  move(x, y) { if (held) aim(x, y); },
  up() { held = false; },
  key2(c, dn, rep) {
    const m = { ArrowLeft: 'l', KeyA: 'l', KeyQ: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', KeyZ: 'u', ArrowDown: 'd', KeyS: 'd' }[c];
    if (!m) return false; keys[m] = dn ? 1 : 0;
  },
});
// Fin des contrôles inversés (naturelle, eau ou « Continuer ») : on re-inverse la cible
// pour qu'elle corresponde de nouveau au doigt, sinon le cochon saute d'un coup.
function endInv() { if (G.inv > 0) { G.inv = 0; G.tx = 1 - G.tx; } }
function aim(x, y) { let fx = x / A.W, fy = y / A.H; if (G.inv > 0) fx = 1 - fx; G.tx = Math.max(0.06, Math.min(0.94, fx)); G.ty = Math.max(0.3, Math.min(0.9, fy - 0.08)); }

function spawn() {
  const lvl = Math.min(1, A.R.t / 120), r = Math.random(), x = rnd(0.08, 0.92);
  const sp = 0.22 + lvl * 0.22 + G.trip * 0.02;
  if (r < 0.42 + lvl * 0.15) G.objs.push({ ty: 'bad', ic: BAD[Math.random() * BAD.length | 0], x, y: -0.08, vy: sp * rnd(0.9, 1.3), vx: rnd(-0.08, 0.08) * (1 + lvl), r: 0.05, ph: Math.random() * 6 });
  else if (r < 0.7) G.objs.push({ ty: 'shroom', x, y: -0.08, vy: sp, vx: 0, r: 0.045, ph: Math.random() * 6 });
  else if (r < 0.75 + A.lv('water') * 0.02) G.objs.push({ ty: 'water', x, y: -0.08, vy: sp, vx: 0, r: 0.045, ph: 0 });
  else for (let i = 0; i < 4; i++) G.objs.push({ ty: 'coin', x: x + Math.sin(i) * 0.05, y: -0.08 - i * 0.07, vy: sp, vx: 0, r: 0.035, ph: i });
  G.spawn = rnd(0.45, 0.8) * (1.15 - lvl * 0.55);
}

function step(dt) {
  const T = A.T();
  G.z += dt * (0.6 + G.trip * 0.25);
  // déplacement du cochon (doigt ou clavier), avec une petite inertie « planante »
  if (keys.l || keys.r || keys.u || keys.d) { const s = G.inv > 0 ? -1 : 1; G.tx = Math.max(0.06, Math.min(0.94, G.tx + (keys.r - keys.l) * s * dt * 0.9)); G.ty = Math.max(0.3, Math.min(0.9, G.ty + (keys.d - keys.u) * dt * 0.9)); }
  const ease = Math.min(1, dt * (9 - G.trip * 0.8));
  G.x += (G.tx - G.x) * ease; G.y += (G.ty - G.y) * ease;
  const mult = G.nirvana > 0 ? 10 : 1 + G.trip;
  A.R.score += dt * 10 * mult;
  if (G.nirvana > 0) { G.nirvana -= dt; if (G.nirvana <= 0) { G.trip = 1; A.R.inv = 1.2; } }
  // contrôles inversés à partir du trip x3
  if (G.inv > 0) { G.inv -= dt; if (G.inv <= 0) { A.banner(T.invEnd); G.inv = 0; G.tx = 1 - G.tx; } }
  else if (G.trip >= 2 && G.nirvana <= 0) {
    G.nextInv -= dt;
    if (G.nextInv <= 0) { G.inv = Math.max(2, 5 - A.lv('calm') * 0.6); G.nextInv = rnd(10, 18); G.tx = 1 - G.tx; A.banner(T.inv, '🔄'); A.Snd.bad(); }
  }
  G.spawn -= dt; if (G.spawn <= 0) spawn();
  const K = A.K, mag = (50 + A.lv('magnet') * 25) * K;
  for (const o of G.objs) {
    o.y += o.vy * dt; o.x += o.vx * dt + Math.sin(A.t * 2 + o.ph) * 0.02 * dt * (1 + G.trip);
    if (o.x < 0.04 || o.x > 0.96) o.vx = -o.vx;
    const dx = (o.x - G.x) * A.W, dy = (o.y - G.y) * A.H, d = Math.hypot(dx, dy);
    if (o.ty !== 'bad' && d < mag && d > 8) { o.x -= dx / d * dt * 300 / A.W; o.y -= dy / d * dt * 300 / A.H; }
    if (o.ty === 'bad' && !o.passed && o.y > G.y + 0.08) { o.passed = true; G.bads++; }
    if (d > (o.ty === 'bad' ? 36 : 42) * K) continue;
    const sx = o.x * A.W, sy = o.y * A.H;
    if (o.ty === 'coin') { o.dead = true; A.R.coins++; A.Snd.coin(); A.fx(sx, sy, 5, '#ffd23f', 120, 0.3, 3, 0); }
    else if (o.ty === 'shroom') {
      o.dead = true; G.shrooms++; A.Snd.tone('sine', 300, 1200, 0.3, 0.2); A.fx(sx, sy, 16, `hsl(${Math.random() * 360},90%,60%)`, 260, 0.7, 4, 0);
      if (G.nirvana > 0) G.nirvana += 1;
      else if (G.trip >= 4) { G.nirvana = 6; G.trip = 5; A.Snd.fanfare(); A.banner(T.nirvana, T.nirvanaSub); Portal.happy(); }
      else { G.trip++; A.banner(T.tripUp(1 + G.trip)); }
      G.maxTrip = Math.max(G.maxTrip, G.nirvana > 0 ? 10 : 1 + G.trip);
    } else if (o.ty === 'water') { o.dead = true; G.waters++; A.Snd.glug(); G.trip = Math.max(0, G.trip - 1); endInv(); A.R.hearts = Math.min(A.R.hearts + 1, 3 + A.lv('hearts')); A.banner(T.water); }
    else if (o.ty === 'bad') {
      if (G.nirvana > 0) { o.dead = true; A.R.score += 50; A.Snd.hit(); A.fx(sx, sy, 20, '#fff', 320, 0.6, 5); }
      else if (A.R.inv <= 0) { o.dead = true; A.fx(sx, sy, 22, '#e8303a', 320, 0.7, 5); G.trip = Math.max(0, G.trip - 2); A.banner(T.bad, o.ic); A.hurt(); }
    }
  }
  G.objs = G.objs.filter(o => !o.dead && o.y < 1.15);
}

// ---------- Rendu ----------
function tunnel() {
  const { cx, W, H } = A, cxp = W / 2 + Math.sin(G.z * 0.7) * W * 0.08 * G.trip / 5, cyp = H * 0.35 + Math.cos(G.z * 0.5) * H * 0.05;
  const hue = (G.z * 40) % 360, R = Math.hypot(W, H);
  cx.fillStyle = `hsl(${hue},60%,12%)`; cx.fillRect(-60, -60, W + 120, H + 120);
  const n = 14;
  for (let i = n; i > 0; i--) {
    const f = ((i - (G.z * 1.5) % 1) / n), r = Math.pow(f, 2.2) * R;
    cx.fillStyle = `hsl(${(hue + i * 25 + G.trip * 30) % 360},${50 + G.trip * 8}%,${18 + (i % 2) * 10 + G.trip * 3}%)`;
    cx.beginPath();
    const pts = 6 + Math.floor(G.trip);
    for (let k = 0; k <= 48; k++) { const a = k / 48 * 6.283, w = 1 + 0.06 * Math.sin(a * pts + G.z * 3 + i) * (0.4 + G.trip * 0.25); const px = cxp + Math.cos(a) * r * w, py = cyp + Math.sin(a) * r * w * 0.8; k ? cx.lineTo(px, py) : cx.moveTo(px, py); }
    cx.fill();
  }
  // étoiles qui filent
  cx.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) { const a = i * 2.39, f = ((i * 0.137 + G.z * 0.6) % 1), r = f * f * R * 0.7; cx.globalAlpha = f; cx.fillRect(cxp + Math.cos(a) * r, cyp + Math.sin(a) * r * 0.8, 2 + f * 3, 2 + f * 3); }
  cx.globalAlpha = 1;
}
function drawPig(x, y, s) {
  const { cx } = A, ol = '#2a0a3a';
  cx.save(); cx.translate(x, y); cx.scale(s, s); cx.rotate(Math.sin(A.t * 1.5) * 0.2);
  cx.lineWidth = 3; cx.strokeStyle = ol;
  if (G.nirvana > 0) { cx.fillStyle = `hsla(${A.t * 300 % 360},100%,70%,.5)`; cx.beginPath(); cx.arc(0, 0, 40 + Math.sin(A.t * 8) * 4, 0, 6.283); cx.fill(); }
  // pattes qui flottent
  cx.fillStyle = '#e86a90'; for (const [px, py] of [[-14, 16], [-4, 20], [8, 20], [16, 14]]) { cx.beginPath(); cx.roundRect(px - 3, py - 4 + Math.sin(A.t * 4 + px) * 3, 7, 10, 3); cx.fill(); cx.stroke(); }
  cx.fillStyle = '#ffa3bd'; cx.beginPath(); cx.ellipse(0, 0, 24, 20, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#e86a90'; for (const sd of [-1, 1]) { cx.beginPath(); cx.moveTo(sd * 8, -16); cx.lineTo(sd * 18, -28); cx.lineTo(sd * 20, -12); cx.closePath(); cx.fill(); cx.stroke(); }
  cx.beginPath(); cx.ellipse(0, 6, 9, 6, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = ol; cx.beginPath(); cx.arc(-3, 6, 1.6, 0, 6.283); cx.arc(3, 6, 1.6, 0, 6.283); cx.fill();
  // yeux en spirale
  for (const sd of [-1, 1]) {
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(sd * 9, -5, 6.5, 0, 6.283); cx.fill(); cx.stroke();
    cx.strokeStyle = G.trip > 0 ? `hsl(${(A.t * 200 + sd * 90) % 360},90%,45%)` : ol; cx.lineWidth = 1.6; cx.beginPath();
    for (let k = 0; k < 24; k++) { const a = k * 0.6 + A.t * 6 * sd, r = k * 0.22; const px = sd * 9 + Math.cos(a) * r, py = -5 + Math.sin(a) * r; k ? cx.lineTo(px, py) : cx.moveTo(px, py); }
    cx.stroke(); cx.strokeStyle = ol; cx.lineWidth = 3;
  }
  cx.beginPath(); cx.arc(0, 11, 5, 0.2, 2.9); cx.stroke();
  cx.restore();
}
function scene() {
  const { cx, W, H, K } = A;
  tunnel();
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (const o of G.objs) {
    const sx = o.x * W, sy = o.y * H, s = K;
    cx.save(); cx.translate(sx, sy);
    if (o.ty === 'bad') { cx.rotate(Math.sin(A.t * 3 + o.ph) * 0.4); const p = 1 + Math.sin(A.t * 6 + o.ph) * 0.08; cx.scale(p, p); cx.shadowColor = '#f00'; cx.shadowBlur = 16; cx.font = `${44 * s}px serif`; cx.fillText(o.ic, 0, 0); }
    else if (o.ty === 'shroom') { cx.rotate(Math.sin(A.t * 4 + o.ph) * 0.3); cx.shadowColor = `hsl(${A.t * 200 % 360},100%,60%)`; cx.shadowBlur = 20; cx.font = `${38 * s}px serif`; cx.fillText('🍄', 0, 0); }
    else if (o.ty === 'water') { cx.font = `${34 * s}px serif`; cx.fillText('💧', 0, 0); }
    else { const sq = Math.abs(Math.sin(A.t * 4 + o.ph)); cx.fillStyle = '#ffd23f'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(0, 0, 10 * s * sq + 2, 10 * s, 0, 0, 6.283); cx.fill(); cx.stroke(); }
    cx.restore();
  }
  cx.textBaseline = 'alphabetic';
  const blink = A.R.inv > 0 && A.state === 'run' && Math.floor(A.t * 12) % 2;
  if (!blink) drawPig(G.x * W, G.y * H, K * 1.3);
}
function draw() {
  const { cx, W, H } = A, tr = G.nirvana > 0 ? 5 : G.trip;
  // vagues : l'image ondule de plus en plus
  if (tr > 0) { cx.translate(W / 2, H / 2); cx.rotate(Math.sin(A.t * 0.8) * 0.02 * tr); const s = 1 + Math.sin(A.t * 1.3) * 0.015 * tr; cx.scale(s, 1 / s); cx.translate(-W / 2, -H / 2); }
  scene();
  if (tr >= 3) { // miroir kaléidoscope
    cx.save(); cx.globalAlpha = 0.12 + (tr - 3) * 0.07; cx.translate(W, 0); cx.scale(-1, 1); scene(); cx.restore(); cx.globalAlpha = 1;
  }
  A.drawParts();
  if (G.inv > 0 && A.state === 'run') { cx.setTransform(A.DPR, 0, 0, A.DPR, 0, 0); cx.strokeStyle = `rgba(255,60,90,${0.5 + Math.sin(A.t * 10) * 0.3})`; cx.lineWidth = 10; cx.strokeRect(5, 5, W - 10, H - 10); }
  A.cv.style.filter = tr > 0 ? `hue-rotate(${(A.t * (20 + tr * 40)) % 360}deg) saturate(${1 + tr * 0.2})` : '';
}
window.__trip = G;
})();
