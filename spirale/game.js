// Cochon Spirale : fais tourner la tour, le cochon tombe par les trous ; le rouge tue, la chute libre fracasse tout.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const SEG = 12, SA = Math.PI * 2 / SEG, SP = 150, GRAV = 1500, BOUNCE = 560;
const PAL = [['#ff6b9a', '#ffd0dc', '#7a3aff'], ['#3fa9ff', '#c8e8ff', '#ff7a3f'], ['#5ad16a', '#d0f5d8', '#b05aff'], ['#ffb03f', '#ffe8c0', '#3f6aff'], ['#b05aff', '#ead8ff', '#3fd1c0']];
let G = null; window.__G = () => G;
const A = Arcade.create({
  id: 'spirale',
  title: { fr: ['Cochon', 'Spirale'], en: ['Spiral', 'Pig'] },
  colors: { a: '#7a3aff', b: '#ffd34f', bg: '#2a1a4a' },
  revive: (A) => { const p = G.plats.find(p => p.y > G.y && !p.broken); if (p) p.seg = p.seg.map(s => s === 2 ? 0 : s); G.vy = -BOUNCE; G.dead = false; G.combo = 0; A.hint(''); },
  txt: {
    fr: { sub: 'Tourne la tour, tombe par les trous, évite le rouge !', tap: 'Glisse à gauche et à droite', lvl: 'Niveau', clear: 'NIVEAU RÉUSSI !', smash: 'FRACAS !', shield: 'Bouclier !', info: l => `Niveau atteint : ${l}` },
    en: { sub: 'Spin the tower, fall through the gaps, avoid the red!', tap: 'Slide left and right', lvl: 'Level', clear: 'LEVEL CLEARED!', smash: 'SMASH!', shield: 'Shield!', info: l => `Reached level: ${l}` },
  },
  ups: [
    { k: 'shield', ic: '🛡️', base: 120, max: 3, mul: 2.6, name: { fr: 'Casque', en: 'Helmet' }, desc: { fr: 'Survit à un plateau rouge par niveau', en: 'Survive one red platform per level' } },
    { k: 'combo', ic: '💥', base: 150, max: 1, name: { fr: 'Poids lourd', en: 'Heavyweight' }, desc: { fr: 'Fracasse dès 2 étages de chute au lieu de 3', en: 'Smash after 2 floors of falling instead of 3' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', name: { fr: 'Cochon nature', en: 'Plain pig' } },
    { k: 'cap', price: 250, ic: '🧢', hat: '🧢', name: { fr: 'Casquette', en: 'Cap' } },
    { k: 'crown', price: 700, ic: '👑', hat: '👑', name: { fr: 'Couronne', en: 'Crown' } },
    { k: 'party', price: 1500, ic: '🥳', hat: '🎉', name: { fr: 'Chapeau de fête', en: 'Party hat' } },
    { k: 'boar', price: 3000, ic: '🐗', col: '#8a5a3a', dark: '#6a3a1a', name: { fr: 'Sanglier', en: 'Boar' } },
    { k: 'gold', price: 6000, ic: '🥇', hat: '🎩', col: '#ffd34f', dark: '#d0a020', name: { fr: 'Cochon en or', en: 'Golden pig' } },
  ],
  start(A) { G = { level: 1, total: 0 }; newLevel(A); A.hint(A.t().tap); setTimeout(() => A.hint(''), 2000); },
  down(A, x) { G.dx = x; },
  move(A, x, y, d) { if (d && G.dx != null) { G.rot += (x - G.dx) * 0.012; G.dx = x; } },
  up() { G.dx = null; },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.level : 1),
  fmtScore: s => String(s),
});

function newLevel(A) {
  const L = G.level, n = 12 + L * 3;
  Object.assign(G, { y: 0, vy: 0, rot: 0, camY: -200, plats: [], combo: 0, shield: A.lv('shield'), dead: false, done: false, pal: PAL[(L - 1) % PAL.length], pieces: [], squash: 0 });
  for (let i = 0; i < n; i++) {
    const seg = Array(SEG).fill(0);
    const gap = 2 + (Math.random() < 0.4 ? 1 : 0), g0 = Math.random() * SEG | 0;
    for (let j = 0; j < gap; j++) seg[(g0 + j) % SEG] = 1;
    if (i > 0) { const nr = Math.min(5, Math.floor(rnd(0, 1.5 + L * 0.5))); for (let j = 0; j < nr; j++) { const s = Math.random() * SEG | 0; if (seg[s] === 0 && s !== (g0 - 1 + SEG) % SEG) seg[s] = 2; } }
    if (i === 0) { const front = segAt(Math.PI / 2, 0); seg[front] = 0; }
    G.plats.push({ y: (i + 1) * SP, seg, broken: false, passed: false });
  }
  G.plats.push({ y: (n + 1) * SP, seg: Array(SEG).fill(3), goal: true });
  A.mid(A.t().lvl + ' ' + L, null);
}
function segAt(ang, rot) { let a = (ang - rot) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return Math.floor(a / SA) % SEG; }

function update(A, dt) {
  if (A.keys.ArrowLeft || A.keys.KeyA || A.keys.KeyQ) G.rot -= 4 * dt;
  if (A.keys.ArrowRight || A.keys.KeyD) G.rot += 4 * dt;
  for (const p of G.pieces) { p.vy += 1600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; }
  G.pieces = G.pieces.filter(p => p.y < G.camY + A.H + 200);
  if (G.squash > 0) G.squash -= dt * 4;
  if (G.dead || G.done) return;
  const R = ring(), ry = R * 0.3, br = R * 0.16;
  const y0 = G.y; G.vy = Math.min(1200, G.vy + GRAV * dt); G.y += G.vy * dt;
  for (const p of G.plats) {
    if (p.broken || p.passed) continue;
    const top = p.y - br; // la balle touche le plateau quand son bas atteint p.y
    if (y0 <= top && G.y > top && G.vy > 0) {
      const s = p.seg[segAt(Math.PI / 2, G.rot)];
      const smashN = 3 - A.lv('combo');
      if (p.goal) { G.y = top; levelUp(A); return; }
      if (s === 1) { p.passed = true; G.combo++; const pts = G.combo; A.run.score += pts; A.Snd.tone('triangle', 400 + G.combo * 80, 600 + G.combo * 80, 0.08, 0.15); if (G.combo >= 2) A.FX.text(A.W / 2 + 50, scr(G.y), '+' + pts, '#ffe14f', 22); continue; }
      if (G.combo >= smashN) { smash(A, p); continue; }
      if (s === 2) {
        if (G.shield > 0) { G.shield--; A.banner(A.t().shield); A.Snd.hit(); }
        else { G.dead = true; A.Snd.splat(); A.Snd.lose(); A.FX.shake = 12; A.FX.burst(A.W / 2, scr(G.y), ['#ff4f6a', '#ffa3c0'], 24, 300, 0.8, 6); setTimeout(() => A.die(), 600); return; }
      }
      G.y = top; G.vy = -BOUNCE; G.combo = 0; G.squash = 1; A.Snd.tone('sine', 220, 160, 0.08, 0.25);
      A.FX.burst(A.W / 2, scr(G.y) + br, G.pal[1], 5, 120, 0.4, 4);
      break;
    }
  }
  const target = G.y - A.H * 0.35; if (target > G.camY) G.camY += (target - G.camY) * Math.min(1, dt * 10);
}
function smash(A, p) {
  p.broken = true; G.combo = 0; G.vy = -BOUNCE * 0.6; A.run.score += 5; A.Snd.boom(); A.FX.shake = 10; A.banner(A.t().smash);
  const R = ring(), cy = scr(p.y);
  for (let i = 0; i < SEG; i++) { const a = i * SA + G.rot; G.pieces.push({ x: A.W / 2 + Math.cos(a) * R, y: p.y + Math.sin(a) * R * 0.3, vx: Math.cos(a) * rnd(200, 400), vy: rnd(-500, -200), r: a, vr: rnd(-8, 8), col: p.seg[i] === 2 ? '#ff3f5a' : G.pal[0] }); }
}
function levelUp(A) {
  G.done = true; const c = Math.round((10 + G.level * 4) * (1 + A.lv('gold') * 0.2)); A.run.coins += c; A.run.score += 10;
  A.banner(A.t().clear, '+' + c + ' 🪙'); A.Snd.win(); A.Portal?.happy?.(); A.FX.emo(A.W / 2, A.H * 0.5, '🎉', 8, 400, 1.2, 28);
  setTimeout(() => { if (A.state === 'play' && G) { G.level++; newLevel(A); } }, 1400);
}
const ring = () => Math.min(A.W * 0.4, A.H * 0.22, 200);
const scr = y => y - G.camY;

function drawRing(cx, p, front) {
  const R = ring(), ry = R * 0.3, cy = scr(p.y), th = R * 0.42;
  for (let i = 0; i < SEG; i++) {
    const st = p.seg[i]; if (st === 1) continue;
    const col = st === 2 ? '#ff3f5a' : st === 3 ? '#ffd34f' : G.pal[0];
    for (let q = 0; q < 3; q++) {
      const a0 = i * SA + G.rot + q * SA / 3, a1 = a0 + SA / 3 + 0.01, mid = (a0 + a1) / 2;
      if ((Math.sin(mid) > 0) !== front) continue;
      // dessus du plateau : anneau elliptique
      cx.fillStyle = col; cx.beginPath();
      cx.ellipse(A.W / 2, cy, R, ry, 0, a0, a1); cx.ellipse(A.W / 2, cy, R - th, ry - th * 0.3, 0, a1, a0, true); cx.closePath(); cx.fill();
      if (front) { // tranche visible
        cx.fillStyle = shade(col); cx.beginPath();
        cx.ellipse(A.W / 2, cy, R, ry, 0, a0, a1); cx.ellipse(A.W / 2, cy + 12, R, ry, 0, a1, a0, true); cx.closePath(); cx.fill();
      }
    }
  }
}
function shade(c) { return c === '#ff3f5a' ? '#b81f3a' : c === '#ffd34f' ? '#c09a20' : '#0004'; }

function draw(A, cx) {
  const W = A.W, H = A.H;
  const pal = G ? G.pal : PAL[Math.floor(A.time / 3) % PAL.length];
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a4a'); g.addColorStop(1, pal[2]); cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40);
  const R = ring();
  if (!G) {
    cx.fillStyle = pal[1]; cx.fillRect(W / 2 - R * 0.25, 0, R * 0.5, H);
    for (let i = 0; i < 6; i++) { cx.fillStyle = pal[0]; cx.beginPath(); cx.ellipse(W / 2, 120 + i * 140, R, R * 0.3, 0, 0, Math.PI * 2); cx.fill(); }
    return;
  }
  const vis = G.plats.filter(p => !p.broken && scr(p.y) > -60 && scr(p.y) < H + 60);
  for (const p of vis) drawRing(cx, p, false);
  // pilier
  cx.fillStyle = G.pal[1]; cx.fillRect(W / 2 - R * 0.25, 0, R * 0.5, H);
  cx.fillStyle = '#0001'; cx.fillRect(W / 2 + R * 0.1, 0, R * 0.15, H);
  for (const p of vis) drawRing(cx, p, true);
  for (const p of G.pieces) { cx.save(); cx.translate(p.x, scr(p.y)); cx.rotate(p.r); cx.fillStyle = p.col; cx.fillRect(-R * 0.2, -8, R * 0.4, 16); cx.restore(); }
  // le cochon (à l'avant de la tour)
  if (!G.dead) {
    const br = R * 0.16, by = scr(G.y) + R * 0.3 - br * 0.2, sq = Math.max(0, G.squash) * 0.25, sk = A.skin();
    if (G.combo >= 3 - A.lv('combo')) { cx.fillStyle = '#ffd34f88'; cx.beginPath(); cx.arc(W / 2, by - br * 1.5, br * 1.4, 0, 6.283); cx.fill(); }
    cx.save(); cx.translate(W / 2, by); cx.scale(1 + sq, 1 - sq); Arcade.pig(cx, 0, 0, br, { hat: sk.hat, col: sk.col, dark: sk.dark, face: G.vy > 600 ? 'eat' : 'happy' }); cx.restore();
  }
  // progression du niveau
  const goal = G.plats[G.plats.length - 1].y, pr = clamp(G.y / goal, 0, 1);
  cx.fillStyle = '#0006'; cx.fillRect(W * 0.2, 76, W * 0.6, 10); cx.fillStyle = '#ffd34f'; cx.fillRect(W * 0.2, 76, W * 0.6 * pr, 10);
  A.FX.draw(cx);
}
})();
