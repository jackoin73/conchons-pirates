// Plongeon Cochon : un doigt. Toucher = sauter, maintenir = groupé (tourne vite), lâcher = ouvert (tourne lentement).
// Il faut entrer dans l'eau tête la première. Un plat coûte une vie. Les juges notent chaque plongeon.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const TAU = Math.PI * 2;
let G = null;
const A = Arcade.create({
  id: 'plongeon',
  title: { fr: ['Plongeon', 'Cochon'], en: ['Pig', 'Dive'] },
  colors: { a: '#3fa9ff', b: '#ffe14f', bg: '#7ec8f0' },
  revive: (A) => { G.lives = 1; resetDive(A); },
  txt: {
    fr: { sub: 'Saltos, vrilles… et surtout pas de plat !', tap: 'Touche pour sauter · maintiens pour tourner · lâche pour t\'ouvrir', goal: n => `Objectif : ${halfName(n, 'fr')}`,
      perfect: 'PARFAIT !', good: 'Pas mal !', feet: 'Chandelle', flat: 'PLAF !', exact: 'Objectif réussi ×2', dive: 'Plongeon', lives: 'Plats restants',
      info: d => `Plongeons réussis : ${d}` },
    en: { sub: 'Flips, twists… and no belly flops!', tap: 'Tap to jump · hold to spin · release to open', goal: n => `Goal: ${halfName(n, 'en')}`,
      perfect: 'PERFECT!', good: 'Not bad!', feet: 'Pencil dive', flat: 'SPLAT!', exact: 'Goal hit ×2', dive: 'Dive', lives: 'Flops left',
      info: d => `Clean dives: ${d}` },
  },
  ups: [
    { k: 'spring', ic: '🪵', base: 60, max: 5, name: { fr: 'Tremplin', en: 'Springboard' }, desc: { fr: 'Plus de temps en l\'air', en: 'More airtime' } },
    { k: 'zen', ic: '🧘', base: 70, max: 5, name: { fr: 'Zen', en: 'Zen' }, desc: { fr: 'Tourne un peu moins vite, plus facile à doser', en: 'Spin a bit slower, easier to control' } },
    { k: 'belly', ic: '🛟', base: 200, max: 2, mul: 3, name: { fr: 'Ventre en caoutchouc', en: 'Rubber belly' }, desc: { fr: 'Un plat de plus autorisé', en: 'One more belly flop allowed' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Sponsor', en: 'Sponsor' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, hat: '', ic: '🐷', col: '#ffa3c0', name: { fr: 'Cochon nu', en: 'Naked pig' } },
    { k: 'goggles', price: 250, hat: '🥽', col: '#ffa3c0', name: { fr: 'Lunettes de piscine', en: 'Swim goggles' } },
    { k: 'duck', price: 500, hat: '🦆', col: '#ffb8a0', name: { fr: 'Canard de bain', en: 'Rubber duck' } },
    { k: 'crown', price: 1200, hat: '👑', col: '#ffd0a0', name: { fr: 'Roi du bassin', en: 'Pool king' } },
    { k: 'sunburn', price: 2500, hat: '🧢', col: '#ff6b6b', name: { fr: 'Coup de soleil', en: 'Sunburnt' } },
    { k: 'alien', price: 5000, hat: '👽', col: '#8aff9a', name: { fr: 'Cochon martien', en: 'Martian pig' } },
  ],
  start(A) {
    G = { dive: 0, clean: 0, combo: 1, lives: 3 + A.lv('belly'), splash: [], judges: null };
    resetDive(A);
    A.hint(A.t().tap);
  },
  down(A) { if (G && G.phase === 'ready') jump(A); },
  key(A, c, d) { if (d && (c === 'Space' || c === 'ArrowUp' || c === 'Enter') && G && G.phase === 'ready') jump(A); if (c === 'Space' || c === 'ArrowUp' || c === 'Enter') G && (G.key = d); },
  update, draw,
  idle(A, dt) { if (!G) G = { dive: 0, menu: true, th: 0, splash: [] }; G.th += dt * 3; },
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.clean : 0),
});

function halfName(n, l) {
  const full = n >> 1, half = n & 1;
  if (l === 'fr') return (full ? full + (half ? ' saltos et demi' : full > 1 ? ' saltos' : ' salto') : half ? 'demi-salto' : 'chandelle');
  return (full ? full + (half ? '.5 flips' : full > 1 ? ' flips' : ' flip') : half ? 'half flip' : 'pencil');
}

function geo() {
  const W = A.W, H = A.H, s = Math.min(W / 400, H / 760);
  return { s, tx: W * 0.08, bx: W * 0.36, by: H * 0.2, wy: H * 0.8, r: 26 * s, landX: W * 0.62 };
}

function resetDive(A) {
  const { bx, by, r } = geo();
  G.dive++; G.phase = 'ready'; G.th = 0; G.w = 0; G.x = bx - r * 1.2; G.y = by - r * 1.6; G.t = 0; G.key = false;
  const d = G.dive;
  // plus on monte, plus on reste en l'air (et plus il faut tourner)
  G.k = Math.min(2.1, 1 + (d - 1) * 0.08) * (1 + A.lv('spring') * 0.04);
  const maxHalf = Math.max(1, Math.floor(spinRate(A) * 1.1 * G.k / Math.PI * 0.85));
  G.goal = d === 1 ? 1 : Math.floor(rnd(Math.max(1, maxHalf - 2), maxHalf + 1));
  if (G.goal % 2 === 0 && Math.random() < 0.7) G.goal = G.goal + 1 <= maxHalf ? G.goal + 1 : G.goal - 1 || 1; // tête la première : nombre impair de demi-tours
  A.mid(G.goal & 1 ? '🙃' : '🦶', A.t().goal(G.goal));
}

function jump(A) {
  const { s, by, wy, landX, r } = geo();
  const g = 1700 * s / (G.k * G.k), apex = 70 * s;
  G.g = g; G.vy = -Math.sqrt(2 * g * apex);
  const tUp = -G.vy / g, tDown = Math.sqrt(2 * (wy - G.y + apex) / g);
  G.vx = (landX - G.x) / (tUp + tDown);
  G.phase = 'air'; G.th = 0; A.Snd.whoosh(); A.Snd.oink(); A.hint('');
}

function spinRate(A) { return (9.5 + Math.min(G.dive, 20) * 0.15) * (1 - A.lv('zen') * 0.05); }
function holding() { return A.ptr.down || G.key; }

function update(A, dt) {
  const { s, wy, r, landX } = geo();
  G.t += dt;
  for (const p of G.splash) { p.vy += 1500 * s * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
  G.splash = G.splash.filter(p => p.l > 0 && p.y < wy + 10);
  if (G.phase === 'air') {
    const want = holding() ? spinRate(A) : 1.6;
    G.w += (want - G.w) * Math.min(1, dt * 14);
    G.th += G.w * dt;
    G.vy += G.g * dt; G.x += G.vx * dt; G.y += G.vy * dt;
    if (G.y >= wy) enter(A);
  } else if (G.phase === 'splash') {
    G.y += (G.ok ? 260 : 40) * s * dt; G.wait -= dt;
    if (G.wait <= 0) {
      if (G.lives <= 0) { G.phase = 'dead'; A.die(); return; }
      resetDive(A);
    }
  }
}

function enter(A) {
  const { wy, s } = geo();
  const a = ((G.th % TAU) + TAU) % TAU;
  const dHead = Math.abs(a - Math.PI), dFeet = Math.min(a, TAU - a);
  const half = Math.round(G.th / Math.PI);
  let q, pts = 0, txt, col;
  if (dHead < 0.38) { q = 'perfect'; pts = 15; }
  else if (dHead < 0.75) { q = 'good'; pts = 6; }
  else if (dFeet < 0.4) { q = 'feet'; pts = 3; }
  else q = 'flat';
  G.phase = 'splash'; G.y = wy; G.ok = q !== 'flat'; G.wait = 1.5;
  const T = A.t();
  if (q === 'flat') {
    G.lives--; G.combo = 1; A.Snd.splat(); A.Snd.hit(); A.FX.shake = 16;
    if (navigator.vibrate) try { navigator.vibrate(150); } catch (e) {}
    splash(G.x, wy, 60, 1.6); A.FX.emo(G.x, wy - 20, '💥', 4, 300, 0.8, 26);
    A.banner(T.flat, '💔 ' + T.lives + ' : ' + G.lives);
    G.judges = { t: 2, n: [0, Math.random() < 0.5 ? 0 : 1, 0], q };
    return;
  }
  const exact = half === G.goal;
  let score = (pts + half * 5) * G.combo * (exact ? 2 : 1);
  A.run.score += score; G.clean++;
  const c = Math.round((2 + score / 6) * (1 + A.lv('gold') * 0.2)); A.run.coins += c;
  if (q === 'perfect') G.combo = Math.min(5, G.combo + 1); else if (q === 'feet') G.combo = 1;
  splash(G.x, wy, q === 'perfect' ? 14 : 30, q === 'perfect' ? 0.7 : 1.1);
  A.Snd.splat(); if (q === 'perfect') A.Snd.win(); else A.Snd.coin();
  A.FX.text(G.x, wy - 60 * s, '+' + score, '#fff', 34); A.FX.text(G.x + 50 * s, wy - 20 * s, '+' + c + ' 🪙', '#ffe14f');
  A.banner(T[q], (exact ? T.exact + ' · ' : '') + (G.combo > 1 ? 'Combo ×' + G.combo : halfName(half, A.LANG)));
  const base = q === 'perfect' ? 9 : q === 'good' ? 7 : 5;
  G.judges = { t: 2, n: [0, 1, 2].map(() => clamp(Math.round(base + rnd(-1.5, 1.2) + (exact ? 1 : 0)), 1, 10)), q };
  if (exact && q === 'perfect') { G.judges.n = [10, 10, 10]; A.FX.emo(G.x, wy - 40, '⭐', 6, 320, 1, 22); }
}

function splash(x, y, n, k) {
  const { s } = geo();
  for (let i = 0; i < n; i++) G.splash.push({ x: x + rnd(-10, 10) * s, y, vx: rnd(-220, 220) * s * k, vy: -rnd(300, 900) * s * k, l: rnd(0.6, 1.2), r: rnd(3, 7) * s });
}

// ---------- dessin ----------
function diver(cx, x, y, r, th, tuck, sk, face) {
  cx.save(); cx.translate(x, y); cx.rotate(th);
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = Math.max(1.5, r * 0.09); cx.fillStyle = sk.col || '#ffa3c0';
  if (tuck) {
    cx.beginPath(); cx.arc(0, r * 0.35, r * 0.95, 0, TAU); cx.fill(); cx.stroke();
    cx.fillStyle = '#e07a9a'; for (const sx of [-0.45, 0.45]) { cx.beginPath(); cx.ellipse(r * sx, r * 0.9, r * 0.22, r * 0.3, 0, 0, TAU); cx.fill(); cx.stroke(); }
    Arcade.pig(cx, 0, -r * 0.55, r * 0.75, { col: sk.col, hat: sk.hat, face });
  } else {
    // pattes (bas) et bras (au-dessus de la tête quand ouvert)
    cx.fillStyle = '#e07a9a';
    for (const sx of [-0.3, 0.3]) { cx.beginPath(); cx.roundRect(r * sx - r * 0.15, r * 0.9, r * 0.3, r * 0.85, r * 0.12); cx.fill(); cx.stroke(); }
    for (const sx of [-0.35, 0.35]) { cx.beginPath(); cx.roundRect(r * sx - r * 0.12, -r * 1.9, r * 0.24, r * 1.1, r * 0.1); cx.fill(); cx.stroke(); }
    cx.fillStyle = sk.col || '#ffa3c0'; cx.beginPath(); cx.ellipse(0, r * 0.45, r * 0.7, r * 0.75, 0, 0, TAU); cx.fill(); cx.stroke();
    cx.fillStyle = '#3fa9ff'; cx.beginPath(); cx.ellipse(0, r * 0.85, r * 0.55, r * 0.25, 0, 0, Math.PI); cx.fill();
    Arcade.pig(cx, 0, -r * 0.5, r * 0.72, { col: sk.col, hat: sk.hat, face });
  }
  cx.restore();
}

function draw(A, cx) {
  const W = A.W, H = A.H, { s, tx, bx, by, wy, r, landX } = geo();
  const g = cx.createLinearGradient(0, 0, 0, wy); g.addColorStop(0, '#5ab8f0'); g.addColorStop(1, '#c8ecff'); cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40);
  // nuages et soleil
  Arcade.emoji(cx, '☀️', W * 0.85, H * 0.08, 50 * s);
  cx.fillStyle = '#ffffffcc'; for (let i = 0; i < 3; i++) { const x = ((A.time * 12 * (i + 1) + i * 180) % (W + 200)) - 100, y = H * (0.1 + i * 0.12); cx.beginPath(); cx.ellipse(x, y, 50 * s, 16 * s, 0, 0, TAU); cx.ellipse(x + 30 * s, y - 8 * s, 34 * s, 14 * s, 0, 0, TAU); cx.fill(); }
  // gradins et public
  cx.fillStyle = '#d8b088'; cx.fillRect(W * 0.55, wy - 130 * s, W * 0.45, 130 * s);
  for (let i = 0; i < 9; i++) { const x = W * 0.58 + (i % 5) * W * 0.09, y = wy - 105 * s + (i / 5 | 0) * 48 * s + Math.sin(A.time * 6 + i) * (G && G.phase === 'splash' && G.ok ? 6 : 1.5) * s; Arcade.pig(cx, x, y, 13 * s, { face: G && G.phase === 'splash' && !G.ok ? 'hurt' : 'happy', col: ['#ffa3c0', '#ffc0a0', '#f0b0d0'][i % 3] }); }
  // tour et plongeoir
  cx.fillStyle = '#c8c8d0'; cx.strokeStyle = '#4a4a5a'; cx.lineWidth = 3;
  cx.beginPath(); cx.rect(tx, by, 46 * s, wy - by); cx.fill(); cx.stroke();
  for (let y = by + 30 * s; y < wy; y += 30 * s) { cx.beginPath(); cx.moveTo(tx, y); cx.lineTo(tx + 46 * s, y); cx.stroke(); }
  cx.fillStyle = '#3fa9ff'; cx.beginPath(); cx.roundRect(tx, by - 10 * s, bx - tx, 12 * s, 4 * s); cx.fill(); cx.stroke();
  if (G && G.dive) { cx.fillStyle = '#fff'; cx.font = `900 ${14 * s}px Nunito,sans-serif`; cx.textAlign = 'center'; cx.fillText((10 + G.dive * 2) + ' m', tx + 23 * s, by + 22 * s); }
  // piscine
  const wg = cx.createLinearGradient(0, wy, 0, H); wg.addColorStop(0, '#2fb8e8'); wg.addColorStop(1, '#1060a8'); cx.fillStyle = wg; cx.fillRect(-20, wy, W + 40, H);
  cx.strokeStyle = '#ffffff88'; cx.lineWidth = 3 * s; cx.beginPath();
  for (let x = -20; x <= W + 20; x += 10) cx.lineTo(x, wy + Math.sin(x * 0.04 + A.time * 3) * 3 * s); cx.stroke();
  cx.strokeStyle = '#ffffff22'; for (let i = 1; i < 4; i++) { cx.beginPath(); cx.moveTo(0, wy + i * 40 * s); cx.lineTo(W, wy + i * 40 * s); cx.stroke(); }
  if (!G) { A.FX.draw(cx); return; }
  const sk = A.skin();
  if (G.menu) { diver(cx, W * 0.55, H * 0.45 + Math.sin(G.th) * 20, 40 * s, G.th * 0.8, true, sk, 'happy'); return; }
  // le cochon
  if (G.phase === 'ready') {
    const b = Math.abs(Math.sin(A.time * 5)) * 8 * s;
    diver(cx, G.x, G.y - b, r, 0, false, sk, 'happy');
  } else if (G.phase === 'air') diver(cx, G.x, G.y, r, G.th, holding() && G.w > 4, sk, holding() ? 'angry' : 'happy');
  else if (G.phase === 'splash') {
    cx.save(); cx.beginPath(); cx.rect(-20, -20, W + 40, wy + 20); cx.clip();
    if (!G.ok) diver(cx, G.x, G.y - r * 0.3, r, Math.PI / 2, false, { col: '#ff5050', hat: sk.hat }, 'hurt');
    cx.restore();
    if (G.ok) { cx.save(); cx.beginPath(); cx.rect(-20, wy, W + 40, H); cx.clip(); cx.globalAlpha = 0.5; diver(cx, G.x, G.y + r, r, Math.PI, false, sk, 'happy'); cx.restore(); }
  }
  // éclaboussures
  cx.fillStyle = '#e8f8ff'; for (const p of G.splash) { cx.globalAlpha = clamp(p.l, 0, 1); cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, TAU); cx.fill(); } cx.globalAlpha = 1;
  // repère d'entrée idéale : petite flèche sur l'eau
  if (G.phase !== 'splash') { cx.fillStyle = '#ffffff66'; cx.beginPath(); cx.moveTo(landX, wy - 6 * s); cx.lineTo(landX - 10 * s, wy - 22 * s); cx.lineTo(landX + 10 * s, wy - 22 * s); cx.fill(); }
  // juges
  if (G.judges && G.phase === 'splash') {
    for (let i = 0; i < 3; i++) {
      const x = W * 0.1 + i * 54 * s + 40 * s, y = H - 70 * s;
      Arcade.pig(cx, x, y, 16 * s, { hat: '🎩', face: G.judges.q === 'flat' ? 'angry' : 'happy' });
      cx.fillStyle = '#fff'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 2; cx.beginPath(); cx.roundRect(x - 18 * s, y - 62 * s, 36 * s, 30 * s, 4); cx.fill(); cx.stroke();
      cx.fillStyle = G.judges.n[i] >= 8 ? '#2f8a3b' : G.judges.n[i] <= 2 ? '#d8303a' : '#2a1a10'; cx.font = `900 ${20 * s}px Nunito,sans-serif`; cx.textAlign = 'center'; cx.fillText(G.judges.n[i], x, y - 40 * s);
    }
  }
  // vies (plats restants) et combo
  for (let i = 0; i < G.lives; i++) Arcade.emoji(cx, '🛟', W - 24 * s - i * 30 * s, H - 28 * s, 24 * s);
  if (G.combo > 1) { cx.fillStyle = '#ffe14f'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4; cx.font = `${26 * s}px 'Lilita One',cursive`; cx.textAlign = 'right'; cx.strokeText('×' + G.combo, W - 14, H - 56 * s); cx.fillText('×' + G.combo, W - 14, H - 56 * s); }
  A.FX.draw(cx);
}
})();
