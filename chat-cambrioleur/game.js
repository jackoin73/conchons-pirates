// Chat Cambrioleur : touche pour sauter d'un mur à l'autre et grimper l'immeuble le plus haut possible.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const CW = 360, L = 34, R = CW - 34; // largeur de la cage, position du chat sur chaque mur
let W = 0, H = 0, k = 1, ox = 0, K = null;
const S = { y: 0, side: 0, jt: 1, from: 0, to: 0, speed: 260, t: 0, obs: [], items: [], parts: [], genY: 500, fish: 0, shields: 0, inv: 0, milk: 0, shake: 0 };
const rnd = (a, b) => a + Math.random() * (b - a);
const SKIN = { gris: ['#8a8a9a', '#6a6a7a'], roux: ['#f0902a', '#c8641a'], noir: ['#2a2a32', '#15151a'], siamois: ['#f0e0c8', '#6a4a3a'], tigre: ['#d8d8d8', '#4a4a5a'], dore: ['#ffd23f', '#e8a010'] };

const GAME = {
  id: 'chat',
  text: {
    fr: { title1: 'Chat', title2: 'Cambrioleur', sub: 'Touche pour sauter de mur en mur. Grimpe le plus haut possible et vole tous les poissons !', play: 'GRIMPER !',
      hint: 'Touche pour sauter de l’autre côté', res: s => s > 2500 ? 'Roi des toits !' : s > 1200 ? 'Monte-en-l’air de génie !' : s > 400 ? 'Joli cambriolage !' : 'Pris la patte dans le sac…',
      U: { lives: ['Neuf vies', 'Encaisse un choc par niveau'], magnet: ['Aimant à poissons', 'Attire les poissons de plus loin'], milk: ['Bol de lait', 'Le super-lait dure plus longtemps'], agile: ['Coussinets agiles', 'Sauts plus rapides'] },
      Sk: { gris: 'Chat de gouttière', roux: 'Matou roux', noir: 'Chat noir', siamois: 'Siamois', tigre: 'Tigré', dore: 'Chat en or' },
      milkOn: 'SUPER LAIT !', info: c => `Poissons volés : ${c}` },
    en: { title1: 'Cat', title2: 'Burglar', sub: 'Tap to jump from wall to wall. Climb as high as you can and steal every fish!', play: 'CLIMB!',
      hint: 'Tap to jump to the other side', res: s => s > 2500 ? 'King of the rooftops!' : s > 1200 ? 'Master cat burglar!' : s > 400 ? 'Nice heist!' : 'Caught red-pawed…',
      U: { lives: ['Nine lives', 'Survives one hit per level'], magnet: ['Fish magnet', 'Pulls fish from further away'], milk: ['Bowl of milk', 'Super milk lasts longer'], agile: ['Agile paws', 'Faster jumps'] },
      Sk: { gris: 'Alley cat', roux: 'Ginger tom', noir: 'Black cat', siamois: 'Siamese', tigre: 'Tabby', dore: 'Golden cat' },
      milkOn: 'SUPER MILK!', info: c => `Fish stolen: ${c}` },
  },
  upgrades: [['lives', '❤️', 150, 3], ['magnet', '🧲', 90, 5], ['milk', '🥛', 110, 5], ['agile', '🐾', 130, 3]],
  skins: [['gris', 0, '🐈'], ['roux', 150, '🧡'], ['noir', 400, '🖤'], ['siamois', 1000, '💎'], ['tigre', 2500, '🐯'], ['dore', 7000, '👑']],
  revive: true,
  fmt: s => s + ' m',
  bonus: s => s / 12,
  gift: sv => 50 + Math.round(sv.best / 8),
  resize(w, h) { W = w; H = h; k = Math.min(w / 400, h / 700); ox = (w - CW * k) / 2; },
  init(kit) { K = kit; },
  texts(T) { $('#hBest').textContent = T.best + (K.lang() === 'fr' ? ' : ' : ': ') + K.save.best + ' m'; },
  start(sv) {
    Object.assign(S, { y: 0, side: 0, jt: 1, from: 0, to: 0, speed: 260, t: 0, obs: [], items: [], parts: [], genY: 450, fish: 0, shields: sv.lv.lives, inv: 0, milk: 0 });
    hint(K.tx().hint); setTimeout(() => hint(''), 2200); hud();
  },
  revive() { S.inv = 2.5; S.obs = S.obs.filter(o => o.y > S.y + 500 || o.y + (o.h || 0) < S.y - 200); },
  down() { tap(); },
  key(code, d, rep) { if (d && !rep && ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'KeyA', 'KeyD', 'KeyQ'].includes(code)) { tap(); return true; } return false; },
  menu() {},
  update(dt) { step(dt); hud(); },
  draw(cx, w, h, dt) { draw(cx, dt); },
};
function hint(s) { const e = $('#hint'); e.classList.toggle('hide', !s); e.textContent = s || ''; }
function hud() { $('#hScore').textContent = Math.floor(S.y / 10) + ' m'; $('#hCoins').textContent = S.fish; $('#hMid').textContent = '❤️'.repeat(S.shields) + (S.milk > 0 ? ' 🥛' : ''); }
function fx(x, y, n, col, sp = 200, life = 0.6, sz = 4, g = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * rnd(0.6, 1.4), g }); } }

const jumpDur = () => 0.3 - K.save.lv.agile * 0.035;
function tap() {
  if (S.jt >= 1) { S.from = S.side; S.to = 1 - S.side; S.jt = 0; K.Snd.jump(); fx(catX(), S.y, 5, '#ccc', 120, 0.3, 3); }
  else { const f = S.from; S.from = S.to; S.to = f; S.jt = 1 - S.jt; K.Snd.jump(); }
}
const ease = t => t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
function catX() { const a = S.from ? R : L, b = S.to ? R : L; return S.jt >= 1 ? (S.side ? R : L) : a + (b - a) * ease(S.jt); }

function gen() {
  while (S.genY < S.y + H / k + 300) {
    const y = S.genY, d = Math.min(1, S.t / 70), side = Math.random() < 0.5 ? 0 : 1, r = Math.random();
    const ty = r < 0.35 ? 'ac' : r < 0.6 ? 'pot' : r < 0.8 ? 'spikes' : 'dog';
    const h = ty === 'spikes' ? rnd(90, 170 + 60 * d) : ty === 'dog' ? 90 : ty === 'ac' ? 70 : 60;
    S.obs.push({ ty, side, y, h });
    // poissons de l'autre côté ou en arc
    if (Math.random() < 0.55) for (let i = 0; i < 4; i++) S.items.push({ ty: 'fish', x: side ? L : R, y: y + i * 34 });
    else for (let i = 0; i < 5; i++) S.items.push({ ty: 'fish', x: L + (R - L) * (i + 0.5) / 5, y: y + 60 + Math.sin((i + 0.5) / 5 * Math.PI) * 50 });
    if (Math.random() < 0.18 + 0.15 * d) S.obs.push({ ty: 'bird', y: y + rnd(120, 200), x: Math.random() < 0.5 ? -40 : CW + 40, vx: 0, h: 0 });
    if (Math.random() < 0.05) S.items.push({ ty: 'milk', x: CW / 2, y: y + 140 });
    S.genY = y + rnd(170, 260) * (S.speed / 260) ** 0.6 * (1.1 - 0.25 * d);
  }
}

function step(dt) {
  const sv = K.save; S.t += dt;
  S.speed = Math.min(600, 260 + S.t * 4.5) * (S.milk > 0 ? 1.6 : 1);
  S.y += S.speed * dt;
  if (S.jt < 1) { S.jt += dt / jumpDur(); if (S.jt >= 1) { S.jt = 1; S.side = S.to; fx(catX(), S.y, 4, '#ccc', 80, 0.3, 3); } }
  if (S.inv > 0) S.inv -= dt;
  if (S.milk > 0) { S.milk -= dt; if (S.milk <= 0) S.inv = 1; }
  gen();
  const x = catX(), onWall = S.jt >= 1 || S.jt < 0.12 || S.jt > 0.88, wallSide = S.jt >= 1 ? S.side : S.jt < 0.5 ? S.from : S.to;
  for (const o of S.obs) {
    if (o.dead) continue;
    let hit = false;
    if (o.ty === 'bird') {
      if (!o.vx && o.y < S.y + 400) o.vx = o.x < 0 ? 170 : -170;
      o.x += o.vx * dt; hit = Math.hypot(o.x - x, o.y - S.y) < 34;
    } else hit = onWall && o.side === wallSide && S.y + 22 > o.y && S.y - 22 < o.y + o.h;
    if (!hit) continue;
    if (S.milk > 0) { o.dead = true; K.Snd.boom(); fx(o.side ? R : o.ty === 'bird' ? o.x : L, S.y, 20, '#fff', 300, 0.6, 5); S.shake = 8; continue; }
    if (S.inv > 0) continue;
    if (S.shields > 0) { S.shields--; S.inv = 1.3; o.dead = true; K.Snd.hit(); S.shake = 12; fx(x, S.y, 18, '#ff6b9a', 260, 0.6, 5); continue; }
    K.Snd.hit(); S.shake = 18; fx(x, S.y, 30, SKIN[sv.skin][0], 300, 0.8, 5);
    K.over(Math.floor(S.y / 10), S.fish, K.tx().info(S.fish)); return;
  }
  const mag = 36 + sv.lv.magnet * 26;
  for (const it of S.items) {
    if (it.dead) continue;
    const dx = it.x - x, dy = it.y - S.y, d = Math.hypot(dx, dy);
    if (it.ty === 'fish' && d < mag && d > 18) { it.x -= dx / d * 700 * dt; it.y -= dy / d * 700 * dt; }
    if (d < 30) {
      it.dead = true;
      if (it.ty === 'fish') { S.fish++; K.Snd.coin(); fx(it.x, it.y, 4, '#8ad0ff', 100, 0.3, 3); }
      else { S.milk = 2.5 + sv.lv.milk * 0.6; K.Snd.power(); K.banner(K.tx().milkOn); Portal.happy(); }
    }
  }
  S.obs = S.obs.filter(o => o.y + (o.h || 40) > S.y - H / k); S.items = S.items.filter(i => !i.dead && i.y > S.y - H / k);
}

// ---------- Dessin ----------
const camY = () => S.y, SX = x => ox + x * k, SY = y => H * 0.72 - (y - camY()) * k;
function draw(cx, dt) {
  for (const q of S.parts) { q.life -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  S.parts = S.parts.filter(q => q.life > 0);
  if (K.state === 'menu' || K.state === 'result') S.y += 40 * dt; // défilement décoratif seulement (pas pendant « Deuxième chance » ni la pub)
  S.shake = Math.max(0, S.shake - dt * 40);
  if (S.shake) cx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  // ciel nocturne
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0f2a'); g.addColorStop(1, '#2a2f5a'); cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40);
  cx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) cx.fillRect((i * 97) % W, ((i * 53 + S.y * 0.05) % H), 2, 2);
  cx.fillStyle = '#fff6c8'; cx.beginPath(); cx.arc(W * 0.85, H * 0.15, 30, 0, 6.283); cx.fill();
  // immeubles lointains
  for (let i = 0; i < 8; i++) { const bw = 90, bx = (i * 130 - 40) % (W + 100) - 40, bh = H * (0.5 + (i % 3) * 0.15); cx.fillStyle = '#1a1f3e'; cx.fillRect(bx, H - bh + (S.y * 0.08) % 40, bw, bh + 60); cx.fillStyle = '#ffcf3f55'; for (let r = 0; r < 12; r++) for (let c = 0; c < 3; c++) if ((i * 7 + r * 3 + c) % 4 === 0) cx.fillRect(bx + 12 + c * 26, H - bh + 20 + r * 40 + (S.y * 0.08) % 40, 12, 16); }
  // cage d'immeuble : mur du fond
  cx.fillStyle = '#3a3f6a'; cx.fillRect(SX(0), -20, CW * k, H + 40);
  const wy0 = Math.floor((S.y - H / k) / 90) * 90;
  for (let y = wy0; y < S.y + H / k; y += 90) for (const c of [90, 220]) { const lit = ((y / 90 | 0) * 3 + c) % 5 === 0; cx.fillStyle = lit ? '#ffd76a' : '#262a4a'; cx.fillRect(SX(c), SY(y + 60), 50 * k, 50 * k); }
  // murs en briques
  for (const side of [0, 1]) {
    const x0 = side ? SX(CW) : 0, w = side ? W - SX(CW) : SX(0);
    cx.fillStyle = '#8a3a2a'; cx.fillRect(x0, -20, w, H + 40);
    cx.fillStyle = '#6a2a1e'; for (let y = Math.floor((S.y - H / k) / 30) * 30; y < S.y + H / k; y += 30) cx.fillRect(x0, SY(y), w, 3 * k);
    cx.fillStyle = '#4a2a14'; cx.fillRect(side ? SX(CW) - 4 * k : SX(0), -20, 4 * k, H + 40);
  }
  // obstacles
  for (const o of S.obs) {
    if (o.dead) continue;
    cx.save(); cx.lineWidth = 3; cx.strokeStyle = '#4a2a14';
    if (o.ty === 'bird') { cx.translate(SX(o.x), SY(o.y)); cx.scale(k * (o.vx < 0 ? 1 : -1), k); const f = Math.sin(K.t * 16) * 8; cx.fillStyle = '#9aa0b0'; cx.beginPath(); cx.ellipse(0, 0, 18, 12, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(0, -4); cx.lineTo(8, -20 + f); cx.lineTo(12, -3); cx.fill(); cx.stroke(); cx.fillStyle = '#ffb020'; cx.beginPath(); cx.moveTo(-17, 0); cx.lineTo(-26, 3); cx.lineTo(-17, 5); cx.fill(); cx.fillStyle = '#222'; cx.beginPath(); cx.arc(-9, -3, 2, 0, 6.283); cx.fill(); cx.restore(); continue; }
    const wx = o.side ? CW : 0, dir = o.side ? -1 : 1;
    cx.translate(SX(wx), SY(o.y)); cx.scale(k * dir, k);
    if (o.ty === 'ac') { cx.fillStyle = '#d0d8e0'; cx.beginPath(); cx.rect(0, -o.h, 62, o.h); cx.fill(); cx.stroke(); cx.strokeStyle = '#8a9aa8'; for (let i = 1; i < 5; i++) { cx.beginPath(); cx.moveTo(8, -i * 13); cx.lineTo(54, -i * 13); cx.stroke(); } cx.fillStyle = '#8ad0ff'; cx.beginPath(); cx.arc(46, 6 + (K.t * 60 % 30), 3, 0, 6.283); cx.fill(); }
    else if (o.ty === 'pot') { cx.fillStyle = '#6b4220'; cx.fillRect(0, -6, 70, 8); cx.strokeRect(0, -6, 70, 8); cx.fillStyle = '#d8643a'; cx.beginPath(); cx.moveTo(14, -6); cx.lineTo(56, -6); cx.lineTo(50, -40); cx.lineTo(20, -40); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#5ad16a'; cx.beginPath(); cx.arc(28, -48, 10, 0, 6.283); cx.arc(42, -52, 12, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#ff6b9a'; cx.beginPath(); cx.arc(36, -58, 6, 0, 6.283); cx.fill(); }
    else if (o.ty === 'spikes') { cx.fillStyle = '#c0c8d0'; for (let y = 0; y < o.h; y += 20) { cx.beginPath(); cx.moveTo(0, -y); cx.lineTo(34, -y - 10); cx.lineTo(0, -y - 20); cx.closePath(); cx.fill(); cx.stroke(); } }
    else if (o.ty === 'dog') { cx.fillStyle = '#ffd76a'; cx.beginPath(); cx.rect(0, -o.h, 70, o.h); cx.fill(); cx.stroke(); cx.fillStyle = '#a0703a'; cx.beginPath(); cx.ellipse(40, -40, 20, 18, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.ellipse(26, -52, 7, 13, 0.4, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#222'; cx.beginPath(); cx.arc(46, -45, 3, 0, 6.283); cx.arc(56, -36, 4, 0, 6.283); cx.fill(); if (Math.sin(K.t * 8) > 0) { cx.fillStyle = '#fff'; cx.font = '900 16px Nunito'; cx.scale(dir, 1); cx.fillText(K.lang() === 'fr' ? 'WOUF' : 'WOOF', dir > 0 ? 66 : -110, -70); } }
    cx.restore();
  }
  for (const it of S.items) {
    if (it.dead) continue; const X = SX(it.x), Y = SY(it.y); if (Y < -40 || Y > H + 40) continue;
    cx.save(); cx.translate(X, Y); cx.scale(k, k); cx.lineWidth = 2.5; cx.strokeStyle = '#4a2a14';
    if (it.ty === 'fish') { cx.rotate(Math.sin(K.t * 5 + it.y) * 0.3); cx.fillStyle = '#8ad0ff'; cx.beginPath(); cx.ellipse(0, 0, 14, 8, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(12, 0); cx.lineTo(22, -8); cx.lineTo(22, 8); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#222'; cx.beginPath(); cx.arc(-7, -2, 2, 0, 6.283); cx.fill(); }
    else { cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(0, 6, 20, 10, 0, 0, 3.14); cx.lineTo(-20, 6); cx.fill(); cx.stroke(); cx.fillStyle = '#f8f8ff'; cx.beginPath(); cx.ellipse(0, 4, 20, 6, 0, 0, 6.283); cx.fill(); cx.stroke(); }
    cx.restore();
  }
  for (const q of S.parts) { cx.globalAlpha = Math.max(0, q.life / q.max); cx.fillStyle = q.col; cx.fillRect(SX(q.x) - q.sz * k, SY(q.y) - q.sz * k, q.sz * 2 * k, q.sz * 2 * k); }
  cx.globalAlpha = 1;
  if (!(S.inv > 0 && Math.floor(K.t * 12) % 2)) cat(cx, SX(catX()), SY(S.y), k);
}

function cat(cx, X, Y, s) {
  const c = SKIN[K.save.skin] || SKIN.gris, ol = '#4a2a14';
  const flying = S.jt < 1, face = flying ? (S.to ? 1 : -1) : (S.side ? -1 : 1);
  cx.save(); cx.translate(X, Y); cx.scale(s * face, s); cx.lineWidth = 2.5; cx.strokeStyle = ol;
  if (S.milk > 0) { cx.fillStyle = `hsla(${(K.t * 400) % 360},90%,70%,.45)`; cx.beginPath(); cx.arc(0, 0, 42, 0, 6.283); cx.fill(); }
  if (flying) cx.rotate(Math.sin(S.jt * Math.PI) * 0.6);
  // queue
  cx.strokeStyle = c[1]; cx.lineWidth = 7; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(-4, 16); cx.quadraticCurveTo(-22, 30 + Math.sin(K.t * 6) * 6, -10, 40); cx.stroke(); cx.lineWidth = 2.5; cx.strokeStyle = ol;
  // corps (accroché au mur : pattes vers le mur)
  cx.fillStyle = c[0]; cx.beginPath(); cx.ellipse(2, 4, 14, 20, 0, 0, 6.283); cx.fill(); cx.stroke();
  if (K.save.skin === 'tigre') { cx.strokeStyle = c[1]; for (const yy of [-4, 6, 16]) { cx.beginPath(); cx.moveTo(-10, yy); cx.lineTo(12, yy - 3); cx.stroke(); } cx.strokeStyle = ol; }
  // pattes
  cx.fillStyle = c[0]; const p = flying ? 4 : Math.sin(K.t * 18) * 4;
  for (const [yy, o] of [[-8, p], [16, -p]]) { cx.beginPath(); cx.ellipse(-14, yy + o, 6, 5, 0, 0, 6.283); cx.fill(); cx.stroke(); }
  // tête
  cx.fillStyle = c[0]; cx.beginPath(); cx.arc(6, -20, 14, 0, 6.283); cx.fill(); cx.stroke();
  cx.beginPath(); cx.moveTo(-4, -30); cx.lineTo(-6, -44); cx.lineTo(4, -34); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(10, -33); cx.lineTo(16, -45); cx.lineTo(19, -29); cx.fill(); cx.stroke();
  if (K.save.skin === 'siamois') { cx.fillStyle = c[1]; cx.beginPath(); cx.arc(12, -16, 7, 0, 6.283); cx.fill(); }
  // masque de cambrioleur
  cx.fillStyle = '#111'; cx.beginPath(); cx.roundRect(-6, -26, 26, 9, 4); cx.fill();
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(3, -22, 3, 0, 6.283); cx.arc(14, -22, 3, 0, 6.283); cx.fill();
  cx.fillStyle = '#ff9fb0'; cx.beginPath(); cx.arc(18, -15, 2.5, 0, 6.283); cx.fill();
  cx.beginPath(); cx.moveTo(18, -13); cx.lineTo(16, -10); cx.moveTo(18, -13); cx.lineTo(21, -10); cx.stroke();
  // sac du butin
  cx.fillStyle = '#c8b090'; cx.beginPath(); cx.arc(-10, -6, 10, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#4a2a14'; cx.font = '900 10px Nunito'; cx.textAlign = 'center'; cx.fillText('$', -10, -2);
  cx.restore();
}

Kit.create(GAME);
})();
