// Balance à Cochons : calcul mental express contre la montre. Un objet mystère pèse W kilos sur le plateau de gauche ;
// il faut poser les bons cochons (chacun a son poids) pour équilibrer. Plus tard, on peut aussi en poser à gauche.
// Chaque niveau est fabriqué à partir d'une solution, il est donc toujours faisable.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const THINGS = ['🎃', '🍉', '🧀', '🥩', '🎂', '🍍', '🥥', '🛢️', '🪨', '🧱', '📦', '🎁'];
const COLS = ['#ffa3c0', '#8a5a3a', '#5ad1ff', '#ffd34f', '#7ad36a', '#b07aff', '#ff6b5a', '#f4f4f4'];
let G = null;

const A = Arcade.create({
  id: 'balance',
  title: { fr: ['Balance à', 'Cochons'], en: ['Pig', 'Scales'] },
  colors: { a: '#ffb43f', b: '#5ad1ff', bg: '#1a2a3a' },
  revive: (A) => { G.time = 20; A.banner('+20 s'); },
  txt: {
    fr: { sub: 'Pose les bons cochons sur la balance pour équilibrer le poids mystère. Vite !', tap: 'Touche un cochon pour le poser sur la balance', lvl: 'Niveau',
      done: 'Équilibré !', fast: 'CERVEAU DE COCHON !', left: 'Nouveau : touche un cochon posé à droite pour l\'envoyer à gauche !', info: l => `Niveaux réussis : ${l}` },
    en: { sub: 'Put the right pigs on the scales to balance the mystery weight. Fast!', tap: 'Tap a pig to put it on the scales', lvl: 'Level',
      done: 'Balanced!', fast: 'BIG PIG BRAIN!', left: 'New: tap a pig on the right to move it to the left!', info: l => `Levels cleared: ${l}` },
  },
  ups: [
    { k: 'time', ic: '⏱️', base: 60, max: 5, name: { fr: 'Gros chrono', en: 'Big clock' }, desc: { fr: '+6 s au départ', en: '+6 s at start' } },
    { k: 'bonus', ic: '⌛', base: 80, max: 4, name: { fr: 'Sablier', en: 'Hourglass' }, desc: { fr: '+1 s par niveau réussi', en: '+1 s per level cleared' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '⚖️', metal: '#c8a040', name: { fr: 'Balance en laiton', en: 'Brass scales' } },
    { k: 'argent', price: 400, ic: '🥈', metal: '#c8d0dc', name: { fr: 'Balance en argent', en: 'Silver scales' } },
    { k: 'bois', price: 900, ic: '🪵', metal: '#a0703a', name: { fr: 'Balance en bois', en: 'Wooden scales' } },
    { k: 'rose', price: 2000, ic: '🌸', metal: '#ff8ab8', name: { fr: 'Balance rose bonbon', en: 'Candy scales' } },
  ],
  start(A) { G = { lvl: 0, time: 45 + A.lv('time') * 6, shown: -1, tilt: 0 }; next(A); A.hint(A.t().tap); G.tut = 1; },
  down(A, x, y) { tap(A, x, y); },
  update, draw,
  idle(A, dt) { if (!G) { G = { lvl: 5, tilt: 0 }; Object.assign(G, gen(5)); } G.tilt += (clamp((sideSum(1) - G.W - sideSum(-1)) * 0.03, -0.3, 0.3) - G.tilt) * Math.min(1, dt * 4); },
  menu(A) { G = null; },
  info: (A) => A.t().info(A.run ? A.run.score : 0),
});

// ---------- Niveaux ----------
function gen(L) {
  const K = Math.min(8, 3 + (L / 2 | 0)), max = Math.min(20, 5 + L), both = L >= 4;
  for (;;) {
    const pigs = []; for (let i = 0; i < K; i++) pigs.push({ w: 1 + (Math.random() * max | 0), side: 0, col: COLS[i % COLS.length], j: rnd(0, 6) });
    // solution : chaque cochon à droite (1), à gauche (-1) ou au banc (0)
    const sol = pigs.map(() => { const r = Math.random(); return r < 0.45 ? 1 : both && r < 0.65 ? -1 : 0; });
    const W = pigs.reduce((s, p, i) => s + p.w * sol[i], 0), used = sol.filter(s => s).length;
    if (W <= 0 || used < Math.min(2, 1 + (L > 1 ? 1 : 0))) continue;
    if (L > 2 && pigs.some(p => p.w === W)) continue; // pas de réponse en un seul cochon
    return { pigs, W, sol, thing: pick(THINGS), both };
  }
}
function next(A) {
  G.lvl++; Object.assign(G, gen(G.lvl)); G.win = 0; G.lt = 0; G.bal = 0;
  if (G.lvl > 1) A.banner(A.t().lvl + ' ' + G.lvl, null, 800);
  if (G.lvl === 4) setTimeout(() => G && A.state === 'play' && A.toast(A.t().left), 900);
}
const sideSum = s => G.pigs.reduce((t, p) => t + (p.side === s ? p.w : 0), 0);
const diff = () => sideSum(1) - G.W - sideSum(-1);
function geo() {
  const W = A.W, H = A.H, cx = W / 2, py = Math.min(H * 0.2 + 40, 190), r = Math.min(26, W / 16, H / 26), arm = Math.min(W / 2 - r * 3.3, 260);
  return { cx, py, arm, r, benchY: H - Math.max(70, r * 3.2) };
}
// position de chaque cochon (sur un plateau ou sur le banc)
function places() {
  const q = geo(), out = [], c = Math.cos(G.tilt), s = Math.sin(G.tilt);
  const plate = side => { const x = q.cx + side * q.arm * c, y = q.py + 70 + side * q.arm * s; return [x, y]; };
  for (const side of [-1, 1]) {
    const on = G.pigs.filter(p => p.side === side), [px, py] = plate(side), per = 3;
    on.forEach((p, i) => { const row = i / per | 0, col = i % per, n = Math.min(per, on.length - row * per); out.push([p, px + (col - (n - 1) / 2) * q.r * 1.9, py - q.r - row * q.r * 1.7]); });
  }
  const bench = G.pigs.filter(p => !p.side), perRow = Math.max(3, Math.floor((A.W - 20) / (q.r * 2.6)));
  bench.forEach((p, i) => { const row = i / perRow | 0, n = Math.min(perRow, bench.length - row * perRow), col = i % perRow; out.push([p, q.cx + (col - (n - 1) / 2) * q.r * 2.6, q.benchY - row * q.r * 2.8]); });
  return out;
}
function tap(A, x, y) {
  if (G.win) return;
  const q = geo();
  for (const [p, px, py] of places()) {
    if (Math.hypot(x - px, y - py) > q.r * 1.25) continue;
    if (G.tut) { G.tut = 0; A.hint(''); }
    p.side = p.side === 0 ? 1 : p.side === 1 && G.both ? -1 : 0; p.j = 0.25;
    A.Snd.oink(); G.bal = 0; return;
  }
}
function win(A) {
  const k = G.pigs.length, fast = G.lt < 3 + k * 1.5, g = 1 + A.lv('gold') * 0.2;
  const c = Math.round((2 + k / 2 + (fast ? 3 : 0)) * g), bonus = 4 + k * 0.8 + A.lv('bonus') + (fast ? 3 : 0);
  A.run.score++; A.run.coins += c; G.time += bonus; G.win = 1.1; A.Snd.win(); A.FX.shake = 4;
  const q = geo(); A.FX.emo(q.cx, q.py, '✨', 8, 320, 0.9, 22);
  A.FX.text(A.W / 2, A.H * 0.5 - 30, (fast ? A.t().fast : A.t().done) + ' +' + Math.round(bonus) + ' s', fast ? '#ffe14f' : '#fff', fast ? 24 : 30);
  A.FX.text(A.W / 2, A.H * 0.5 + 6, '+' + c + ' 🪙', '#ffe14f', 20);
}

function update(A, dt) {
  const d = diff();
  G.tilt += (clamp(d * 0.03, -0.3, 0.3) - G.tilt) * Math.min(1, dt * 5);
  for (const p of G.pigs) if (p.j > 0) p.j -= dt;
  if (G.win) { G.win -= dt; if (G.win <= 0) next(A); }
  else {
    G.time -= dt; G.lt += dt;
    if (d === 0) { G.bal += dt; if (G.bal > 0.35) win(A); } else G.bal = 0;
  }
  const s = Math.max(0, Math.ceil(G.time));
  if (s !== G.shown) { G.shown = s; A.mid(s + ' s', A.t().lvl + ' ' + G.lvl); if (s <= 5 && s > 0) A.Snd.tone('square', 880, 880, 0.05, 0.08); }
  if (G.time <= 0 && !G.win) { G.time = 0; A.die(); }
}

// ---------- Dessin ----------
function label(cx, x, y, s, size, col = '#fff') {
  cx.font = `${size}px "Lilita One",cursive`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.lineWidth = Math.max(3, size / 5); cx.strokeStyle = '#4a2a14'; cx.strokeText(s, x, y); cx.fillStyle = col; cx.fillText(s, x, y);
}
function draw(A, cx) {
  const W = A.W, H = A.H, gr = cx.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#1a2a3a'); gr.addColorStop(1, '#3a5a7a'); cx.fillStyle = gr; cx.fillRect(-20, -20, W + 40, H + 40);
  if (!G || !G.pigs) return;
  const q = geo(), metal = A.skin().metal || '#c8a040', c = Math.cos(G.tilt), s = Math.sin(G.tilt);
  // banc
  cx.fillStyle = '#6a4a2a'; cx.fillRect(10, q.benchY + q.r * 0.9, W - 20, 10);
  // pied
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3; cx.fillStyle = metal;
  cx.beginPath(); cx.moveTo(q.cx - 10, q.py); cx.lineTo(q.cx + 10, q.py); cx.lineTo(q.cx + 24, q.benchY - q.r * 3.6); cx.lineTo(q.cx - 24, q.benchY - q.r * 3.6); cx.closePath(); cx.fill(); cx.stroke();
  cx.fillRect(q.cx - 50, q.benchY - q.r * 3.6, 100, 12); cx.strokeRect(q.cx - 50, q.benchY - q.r * 3.6, 100, 12);
  // fléau
  cx.save(); cx.translate(q.cx, q.py); cx.rotate(G.tilt); cx.fillRect(-q.arm - 6, -6, q.arm * 2 + 12, 12); cx.strokeRect(-q.arm - 6, -6, q.arm * 2 + 12, 12); cx.restore();
  cx.beginPath(); cx.arc(q.cx, q.py, 10, 0, 6.283); cx.fill(); cx.stroke();
  // aiguille d'équilibre
  const ok = diff() === 0; cx.strokeStyle = ok ? '#7ad36a' : '#ff6b5a'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(q.cx, q.py); cx.lineTo(q.cx + Math.sin(G.tilt) * 40, q.py - Math.cos(G.tilt) * 40); cx.stroke();
  // plateaux
  for (const side of [-1, 1]) {
    const x = q.cx + side * q.arm * c, y = q.py + side * q.arm * s, pw = q.r * 3.4;
    cx.strokeStyle = '#4a2a14'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - pw / 2, y + 70); cx.moveTo(x, y); cx.lineTo(x + pw / 2, y + 70); cx.stroke();
    cx.fillStyle = metal; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(x, y + 72, pw / 2 + 6, 9, 0, 0, 6.283); cx.fill(); cx.stroke();
    if (side === -1) { // objet mystère, poussé à gauche des cochons posés à gauche
      const n = G.pigs.filter(p => p.side === -1).length, ox = n ? x - pw * 0.55 : x;
      A.emoji(cx, G.thing, ox, y + 72 - q.r * 1.2, q.r * 2.2); label(cx, ox, y + 72 - q.r * 2.6, G.W + ' kg', Math.max(16, q.r * 0.9), '#ffe14f');
    }
  }
  // cochons
  for (const [p, x, y] of places()) {
    const j = p.j > 0 ? Math.sin(p.j * 25) * 4 : 0;
    A.pig(cx, x, y - Math.abs(j), q.r, { col: p.col, face: p.side ? (ok ? 'eat' : 'happy') : 'happy', blink: ((A.time + p.w) % 3.3) < 0.12 });
    label(cx, x, y + q.r * 0.95, String(p.w), Math.max(14, q.r * 0.8));
  }
  // totaux
  if (A.state !== 'menu') {
    const L = G.W + sideSum(-1), R = sideSum(1);
    label(cx, W * 0.22, q.py - 40, L + ' kg', 20, '#fff'); label(cx, W * 0.78, q.py - 40, R + ' kg', 20, '#fff');
    label(cx, W / 2, q.py - 40, L === R ? '=' : L > R ? '>' : '<', 26, ok ? '#7ad36a' : '#ffb0b0');
  }
  if ((A.state === 'play' || A.state === 'pause') && G.time < 6 && !G.win) { cx.fillStyle = `rgba(255,60,60,${0.12 + Math.sin(A.time * 10) * 0.08})`; cx.fillRect(0, 0, W, H); }
  A.FX.draw(cx);
}
})();
