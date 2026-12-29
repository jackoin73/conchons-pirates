// Fourchette Folle : lance des fourchettes dans le saucisson qui tourne, sans toucher celles déjà plantées.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const TARGETS = [
  { k: 'sauc', col: '#b8324a', rim: '#7a1a2a', dots: '#f4d0c0' }, // saucisson
  { k: 'jambon', col: '#ff9db0', rim: '#d0607a', dots: '#fff0f0' },
  { k: 'fromage', col: '#ffd34f', rim: '#d0a020', dots: '#f0b020', holes: true },
  { k: 'pizza', col: '#f0a040', rim: '#b86a20', dots: '#d8303a' },
  { k: 'gateau', col: '#7a4a2a', rim: '#4a2a14', dots: '#ff6b9a' },
];
const BOSSES = [
  { name: { fr: 'Roi Camembert', en: 'Camembert King' }, ch: '🧀' },
  { name: { fr: 'Pastèque Furieuse', en: 'Furious Melon' }, ch: '🍉' },
  { name: { fr: 'Donut Démoniaque', en: 'Demon Donut' }, ch: '🍩' },
  { name: { fr: 'Gâteau Maudit', en: 'Cursed Cake' }, ch: '🎂' },
  { name: { fr: 'Pizza Cosmique', en: 'Cosmic Pizza' }, ch: '🍕' },
];
let G = null;
const A = Arcade.create({
  id: 'fourchette',
  title: { fr: ['Fourchette', 'Folle'], en: ['Crazy', 'Fork'] },
  colors: { a: '#ff7a3f', b: '#ffe14f', bg: '#2a1a3a' },
  revive: (A) => { G.fail = null; G.cur = newFork(); A.hint(''); },
  txt: {
    fr: { sub: 'Plante toutes tes fourchettes… sans toucher les autres !', tap: 'Touche pour lancer', stage: 'Étape', boss: 'BOSS', clear: 'Bien planté !', lives: 'Vies',
      info: (s) => `Étape atteinte : ${s}` },
    en: { sub: 'Stick every fork… without hitting the others!', tap: 'Tap to throw', stage: 'Stage', boss: 'BOSS', clear: 'Nailed it!', lives: 'Lives',
      info: (s) => `Reached stage: ${s}` },
  },
  ups: [
    { k: 'slow', ic: '🐢', base: 60, max: 5, name: { fr: 'Ralentisseur', en: 'Slowdown' }, desc: { fr: 'La cible tourne 6 % moins vite', en: 'Target spins 6% slower' } },
    { k: 'apple', ic: '🍎', base: 50, max: 5, name: { fr: 'Verger', en: 'Orchard' }, desc: { fr: 'Plus de pommes à piquer', en: 'More apples to hit' } },
    { k: 'shield', ic: '🛡️', base: 200, max: 2, mul: 3, name: { fr: 'Fourchette en titane', en: 'Titanium fork' }, desc: { fr: 'Une vie de plus par partie', en: 'One extra life per game' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Pourboire', en: 'Tip jar' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🍴', col: '#d8dde6', hand: '#8a5a2a', tines: 4, name: { fr: 'Fourchette', en: 'Fork' } },
    { k: 'trident', price: 300, ic: '🔱', col: '#ffd34f', hand: '#b88a10', tines: 3, name: { fr: 'Trident doré', en: 'Golden trident' } },
    { k: 'baguette', price: 600, ic: '🥢', col: '#c89a5a', hand: '#7a4a24', tines: 0, name: { fr: 'Baguette chinoise', en: 'Chopstick' } },
    { k: 'brosse', price: 1200, ic: '🪥', col: '#5ad1ff', hand: '#ff6b9a', tines: -1, name: { fr: 'Brosse à dents', en: 'Toothbrush' } },
    { k: 'arcenciel', price: 2500, ic: '🌈', col: 'rainbow', hand: '#b05aff', tines: 4, name: { fr: 'Fourchette arc-en-ciel', en: 'Rainbow fork' } },
    { k: 'lard', price: 5000, ic: '🥓', col: '#ff8a8a', hand: '#b8324a', tines: 2, name: { fr: 'Fourchette en lard', en: 'Bacon fork' } },
  ],
  start(A) {
    G = { stage: 0, lives: 1 + A.lv('shield'), cur: null, flying: [], stuck: [], apples: [], rot: 0, spd: 0, ang: 0, left: 0, fail: null, clearT: 0, debris: [], boss: null, wob: 0 };
    nextStage(A);
    A.hint(A.t().tap); setTimeout(() => A.hint(''), 1800);
  },
  down(A) { throwFork(A); },
  key(A, c, d) { if (d && (c === 'Space' || c === 'ArrowUp' || c === 'Enter')) throwFork(A); },
  update, draw,
  idle(A, dt) { if (!G) { G = { stage: 0, rot: 0, ang: 0, stuck: [], apples: [], flying: [], debris: [], fail: null, cur: null, left: 0 }; for (let i = 0; i < 6; i++) G.stuck.push(i * 1.05); } G.ang += dt * 1.2; },
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.stage : 0),
  fmtScore: s => String(s),
});

function geo() { const W = A.W, H = A.H; const R = Math.min(W * 0.3, H * 0.19); return { cx: W / 2, cy: H * 0.34, R, fy: H * 0.84 }; }
const newFork = () => ({ y: 0, vy: 0, ready: 0 });
function pattern(st) {
  // fonctions de vitesse selon l'étape (rad/s)
  const k = 1 - A.lv('slow') * 0.06, b = (1.6 + Math.min(st, 30) * 0.06) * k;
  const p = st % 5;
  if (p === 1) return t => b;
  if (p === 2) return t => -b * (0.8 + 0.6 * Math.sin(t * 1.3));
  if (p === 3) return t => b * (Math.sin(t * 0.9) > 0 ? 1.2 : -1);
  if (p === 4) return t => b * (1 + Math.sin(t * 2.5)) * 1.1;
  return t => b * 1.4 * Math.sign(Math.sin(t * 0.7) + 0.2) * (0.6 + Math.abs(Math.sin(t * 2)));
}
function nextStage(A) {
  G.stage++;
  const s = G.stage, boss = s % 5 === 0;
  G.boss = boss ? BOSSES[(s / 5 - 1) % BOSSES.length] : null;
  G.tg = TARGETS[(s - 1) % TARGETS.length];
  G.left = boss ? 9 + Math.min(4, s / 10 | 0) : 5 + Math.min(4, s / 3 | 0);
  G.stuck = []; G.apples = []; G.flying = []; G.ang = rnd(0, 6.28); G.time = 0;
  const pre = boss ? 2 + (s / 10 | 0) : Math.min(5, Math.max(0, (s - 2) / 2 | 0));
  for (let i = 0; i < pre; i++) G.stuck.push(i * 6.283 / pre + rnd(-0.3, 0.3));
  const na = (Math.random() < 0.5 + A.lv('apple') * 0.1 ? 1 : 0) + (Math.random() < A.lv('apple') * 0.12 ? 1 : 0) + (boss ? 1 : 0);
  for (let i = 0; i < na; i++) { let a, ok, n = 0; do { a = rnd(0, 6.283); ok = G.stuck.every(f => angd(a, f) > 0.4) && G.apples.every(f => angd(a, f) > 0.5); } while (!ok && ++n < 30); if (ok) G.apples.push(a); }
  G.spd = pattern(s); G.cur = newFork(); G.clearT = 0;
  A.mid(G.left, A.t().stage + ' ' + s);
  if (boss) { A.banner(A.t().boss, A.nm(G.boss.name)); A.Snd.boom(); } else if (s > 1) A.banner(A.t().stage + ' ' + s);
}
const angd = (a, b) => { let d = (a - b) % 6.283; if (d < 0) d += 6.283; return Math.min(d, 6.283 - d); };

function throwFork(A) {
  if (!G || G.fail || G.clearT > 0 || !G.cur || G.cur.ready > 0 || G.left <= 0) return;
  G.flying.push({ y: geo().fy, vy: -2600 }); G.left--; G.cur = newFork(); G.cur.ready = 0.09;
  A.Snd.whoosh(); A.mid(G.left, A.t().stage + ' ' + G.stage);
}

function update(A, dt) {
  const { cx, cy, R, fy } = geo();
  G.time += dt; if (G.cur) G.cur.ready -= dt;
  if (G.clearT > 0) { G.clearT -= dt; for (const d of G.debris) { d.vy += 1400 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.r += d.vr * dt; } if (G.clearT <= 0) { G.debris = []; nextStage(A); } return; }
  if (G.fail) { const f = G.fail; f.vy += 2200 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; f.t -= dt; if (f.t <= 0) { G.fail = null; if (G.lives > 0) { G.cur = newFork(); A.hint(''); A.mid(G.left, A.t().stage + ' ' + G.stage); } else A.die(); } return; }
  G.ang += G.spd(G.time) * dt;
  for (const f of G.flying) {
    f.y += f.vy * dt;
    if (f.y <= cy + R + 4) {
      f.done = true;
      const a = Math.PI / 2 - G.ang; // angle dans le repère de la cible
      if (G.stuck.some(s => angd(s, a) < 0.16)) {
        // raté : la fourchette rebondit
        G.lives--; G.left++; /* la fourchette ratée est rendue, sinon plus rien à lancer après une relance */ G.fail = { x: cx, y: cy + R + 20, vx: rnd(-300, 300), vy: -200, r: Math.PI, vr: rnd(-20, 20), t: 0.9 };
        G.flying = []; A.Snd.hit(); A.FX.shake = 12; A.FX.burst(cx, cy + R, ['#fff', '#d8dde6'], 14, 300);
        if (navigator.vibrate) try { navigator.vibrate(120); } catch (e) {}
        A.hint(G.lives > 0 ? '💔 ' + A.t().lives + ' : ' + G.lives : '');
        return;
      }
      G.stuck.push(a); A.run.score += 1 + (G.boss ? 1 : 0);
      A.Snd.tone('triangle', 260, 120, 0.08, 0.3); G.wob = 0.12;
      A.FX.burst(cx, cy + R, [G.tg.col, G.tg.dots], 8, 200, 0.5, 4);
      for (let i = G.apples.length - 1; i >= 0; i--) if (angd(G.apples[i], a) < 0.3) {
        G.apples.splice(i, 1); const c = Math.round(3 * (1 + A.lv('gold') * 0.2)); A.run.coins += c; A.Snd.coin();
        A.FX.emo(cx, cy + R + 10, '🍎', 3, 250, 0.9, 20); A.FX.text(cx + 40, cy + R, '+' + c + ' 🪙', '#ffe14f');
      }
      if (G.left <= 0 && G.flying.filter(x => !x.done).length === 0) clearStage(A);
    }
  }
  G.flying = G.flying.filter(f => !f.done);
  if (G.wob > 0) G.wob -= dt;
}

function clearStage(A) {
  const { cx, cy, R } = geo();
  const s = G.stage, bonus = Math.round((G.boss ? 25 : 5 + s) * (1 + A.lv('gold') * 0.2));
  A.run.coins += bonus; A.run.score += G.boss ? 20 : 5;
  G.clearT = 1.1; A.Snd.boom(); A.Snd.win(); A.FX.shake = 14;
  if (G.boss) Portal.happy();
  A.banner(A.t().clear, '+' + bonus + ' 🪙');
  G.debris = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; G.debris.push({ x: cx, y: cy, vx: Math.cos(a) * rnd(200, 420), vy: Math.sin(a) * rnd(200, 420) - 300, r: a, vr: rnd(-6, 6), a0: a }); }
  for (const f of G.stuck) G.debris.push({ fork: true, x: cx + Math.cos(f + G.ang) * R, y: cy + Math.sin(f + G.ang) * R, vx: Math.cos(f + G.ang) * 500, vy: Math.sin(f + G.ang) * 500 - 200, r: f + G.ang, vr: rnd(-10, 10) });
  A.FX.burst(cx, cy, [G.tg.col, G.tg.dots, '#fff'], 40, 500, 1, 6);
  if (G.boss) A.FX.emo(cx, cy, G.boss.ch, 8, 400, 1.2, 30);
}

function fork(cx, x, y, ang, sk, L) {
  cx.save(); cx.translate(x, y); cx.rotate(ang);
  // dessinée pointe vers le haut (-y), longueur L
  const w = L * 0.07;
  let col = sk.col; if (col === 'rainbow') { col = cx.createLinearGradient(0, -L, 0, 0); ['#ff4f4f', '#ffcf3f', '#5ad16a', '#3fa9ff', '#b05aff'].forEach((c, i) => col.addColorStop(i / 4, c)); }
  cx.fillStyle = sk.hand; cx.strokeStyle = '#2a1a10'; cx.lineWidth = 2;
  cx.beginPath(); cx.roundRect(-w * 1.3, -L * 0.45, w * 2.6, L * 0.45, w); cx.fill(); cx.stroke();
  cx.fillStyle = col;
  cx.beginPath(); cx.roundRect(-w * 0.6, -L * 0.75, w * 1.2, L * 0.32, 2); cx.fill(); cx.stroke();
  if (sk.tines > 0) {
    const n = sk.tines, hw = w * (n > 2 ? 1.8 : 1.2);
    cx.beginPath(); cx.roundRect(-hw, -L * 0.8, hw * 2, L * 0.08, 3); cx.fill(); cx.stroke();
    for (let i = 0; i < n; i++) { const tx = -hw + (i + 0.5) * hw * 2 / n; cx.beginPath(); cx.moveTo(tx - w * 0.3, -L * 0.78); cx.lineTo(tx - w * 0.2, -L); cx.lineTo(tx + w * 0.2, -L); cx.lineTo(tx + w * 0.3, -L * 0.78); cx.fill(); cx.stroke(); }
  } else if (sk.tines === 0) { cx.beginPath(); cx.moveTo(-w * 0.6, -L * 0.75); cx.lineTo(-w * 0.3, -L); cx.lineTo(w * 0.3, -L); cx.lineTo(w * 0.6, -L * 0.75); cx.fill(); cx.stroke(); }
  else { cx.beginPath(); cx.roundRect(-w * 0.8, -L, w * 1.6, L * 0.3, 2); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) cx.fillRect(-w * 1.3, -L + i * L * 0.055 + 2, w * 0.6, L * 0.035); }
  cx.restore();
}

function target(cx, x, y, R, ang, tg, boss) {
  cx.save(); cx.translate(x, y); cx.rotate(ang);
  cx.fillStyle = tg.rim; cx.beginPath(); cx.arc(0, 0, R, 0, 6.283); cx.fill();
  cx.fillStyle = tg.col; cx.beginPath(); cx.arc(0, 0, R * 0.9, 0, 6.283); cx.fill();
  cx.fillStyle = tg.dots;
  for (let i = 0; i < 14; i++) { const a = i * 2.4, d = R * (0.2 + (i * 37 % 10) / 14); cx.beginPath(); cx.arc(Math.cos(a) * d, Math.sin(a) * d, R * (tg.holes ? 0.09 : 0.06), 0, 6.283); cx.fill(); }
  cx.strokeStyle = '#2a1a10'; cx.lineWidth = 4; cx.beginPath(); cx.arc(0, 0, R, 0, 6.283); cx.stroke();
  if (boss) { Arcade.emoji(cx, boss.ch, 0, 0, R * 1.1); }
  cx.restore();
}

function draw(A, cx) {
  const W = A.W, H = A.H, { cx: X, cy: Y, R, fy } = geo();
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a3a'); g.addColorStop(1, '#5a2a4a'); cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40);
  // rayons
  cx.save(); cx.translate(X, Y); cx.rotate(A.time * 0.1); cx.fillStyle = '#ffffff08';
  for (let i = 0; i < 12; i++) { cx.rotate(Math.PI / 6); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(H, -H * 0.15); cx.lineTo(H, H * 0.15); cx.fill(); }
  cx.restore();
  if (!G) return;
  const sk = A.skin(), L = R * 0.9, tg = G.tg || TARGETS[0];
  const wob = G.wob > 0 ? -G.wob * 40 : 0;
  if (G.clearT > 0) {
    for (const d of G.debris) {
      if (d.fork) fork(cx, d.x, d.y, d.r + Math.PI / 2, sk, L);
      else { cx.save(); cx.translate(d.x, d.y); cx.rotate(d.r); cx.fillStyle = tg.col; cx.strokeStyle = '#2a1a10'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, R * 0.9, -0.4, 0.4); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); }
    }
  } else {
    // fourchettes plantées
    for (const f of G.stuck) { const a = f + G.ang; fork(cx, X + Math.cos(a) * (R + L * 0.62), Y + wob + Math.sin(a) * (R + L * 0.62), a - Math.PI / 2, sk, L); }
    target(cx, X, Y + wob, R, G.ang, tg, G.boss);
    for (const p of G.apples) { const a = p + G.ang; Arcade.emoji(cx, '🍎', X + Math.cos(a) * (R + 14), Y + wob + Math.sin(a) * (R + 14), 30, a + Math.PI / 2); }
  }
  for (const f of G.flying) fork(cx, X, f.y, 0, sk, L);
  if (G.fail) fork(cx, G.fail.x, G.fail.y, G.fail.r, sk, L);
  // le cochon chef et la fourchette prête
  if (A.state !== 'menu') {
    if (G.cur && !G.fail && G.left > 0 && G.clearT <= 0) fork(cx, X, fy + (G.cur.ready > 0 ? 40 : 0), 0, sk, L);
    Arcade.pig(cx, X + R * 0.9, fy + L * 0.25, Math.min(40, R * 0.35), { hat: '🎩', face: G.fail ? 'hurt' : 'happy' });
    // fourchettes restantes
    for (let i = 0; i < G.left; i++) { cx.fillStyle = '#fff'; cx.globalAlpha = 0.85; cx.fillRect(14, H - 30 - i * 16, 26, 6); } cx.globalAlpha = 1;
    // vies
    cx.font = '20px sans-serif'; cx.textAlign = 'left'; for (let i = 0; i < G.lives; i++) Arcade.emoji(cx, '❤️', W - 24 - i * 26, H - 28, 20);
  }
  A.FX.draw(cx);
}
})();
