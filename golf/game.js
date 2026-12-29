// Golf à la Ferme : mini-golf en 9 trous. Tire en arrière pour viser, dose la force, évite la mare et les cochons qui passent.
'use strict';
(() => {
const { rnd, clamp } = Arcade;
const FH = 1.6, BR = 0.022;
// trous : y en fraction de la hauteur (multipliée par FH au chargement)
const HOLES = [
  { tee: [0.5, 0.88], hole: [0.5, 0.15], par: 2 },
  { tee: [0.5, 0.88], hole: [0.5, 0.12], par: 3, walls: [[0.22, 0.48, 0.56, 0.035]] },
  { tee: [0.2, 0.86], hole: [0.2, 0.14], par: 3, walls: [[0, 0.5, 0.66, 0.035]] },
  { tee: [0.5, 0.9], hole: [0.5, 0.1], par: 3, ponds: [[0.5, 0.5, 0.17]] },
  { tee: [0.5, 0.88], hole: [0.5, 0.14], par: 2, bumpers: [[0.3, 0.42, 0.06], [0.7, 0.42, 0.06], [0.5, 0.6, 0.07], [0.5, 0.28, 0.05]] },
  { tee: [0.5, 0.88], hole: [0.5, 0.14], par: 2, movers: [[0.5, 0.5, 0.26, 0.05, 0.34, 1.2]] },
  { tee: [0.85, 0.88], hole: [0.15, 0.12], par: 4, walls: [[0, 0.33, 0.7, 0.035], [0.3, 0.62, 0.7, 0.035]] },
  { tee: [0.5, 0.9], hole: [0.75, 0.12], par: 3, sand: [[0.15, 0.32, 0.7, 0.22]], ponds: [[0.2, 0.18, 0.1]] },
  { tee: [0.5, 0.9], hole: [0.5, 0.17], par: 4, walls: [[0.3, 0.07, 0.035, 0.22], [0.665, 0.07, 0.035, 0.22], [0.3, 0.07, 0.4, 0.03]], movers: [[0.5, 0.45, 0.3, 0.05, 0.3, 1.6]], ponds: [[0.2, 0.7, 0.08], [0.8, 0.7, 0.08]] },
];
let G = null; window.__G = () => G;
const A = Arcade.create({
  id: 'golf',
  title: { fr: ['Golf à la', 'Ferme'], en: ['Farm', 'Golf'] },
  colors: { a: '#3a9a3a', b: '#ffffff', bg: '#4a9a3a' },
  txt: {
    fr: { sub: '9 trous à la ferme : vise, dose ta force, rentre la balle !', tap: 'Tire en arrière puis lâche pour frapper', hole: 'Trou', par: 'Par', strokes: 'Coups', splash: 'Plouf ! +1 coup',
      names: { '-3': 'ALBATROS !', '-2': 'EAGLE !', '-1': 'BIRDIE !', '0': 'PAR', '1': 'Bogey', '2': 'Double bogey' }, ace: 'TROU EN UN !', lap: n => `Parcours ${n}`, info: (s, p) => `Coups : ${s} · Par : ${p}` },
    en: { sub: '9 farm holes: aim, set your power, sink the ball!', tap: 'Pull back then release to putt', hole: 'Hole', par: 'Par', strokes: 'Strokes', splash: 'Splash! +1 stroke',
      names: { '-3': 'ALBATROSS!', '-2': 'EAGLE!', '-1': 'BIRDIE!', '0': 'PAR', '1': 'Bogey', '2': 'Double bogey' }, ace: 'HOLE IN ONE!', lap: n => `Course ${n}`, info: (s, p) => `Strokes: ${s} · Par: ${p}` },
  },
  ups: [
    { k: 'aim', ic: '🎯', base: 60, max: 4, name: { fr: 'Ligne de visée', en: 'Aim line' }, desc: { fr: 'Montre la trajectoire plus loin', en: 'Shows the path further' } },
    { k: 'cup', ic: '🕳️', base: 90, max: 4, name: { fr: 'Grand trou', en: 'Big cup' }, desc: { fr: 'Le trou est 8 % plus large', en: 'The cup is 8% wider' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Sponsor', en: 'Sponsor' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '⚪', ball: null, name: { fr: 'Balle blanche', en: 'White ball' } },
    { k: 'egg', price: 250, ic: '🥚', ball: '🥚', name: { fr: 'Œuf', en: 'Egg' } },
    { k: 'tomato', price: 700, ic: '🍅', ball: '🍅', name: { fr: 'Tomate', en: 'Tomato' } },
    { k: 'donut', price: 1500, ic: '🍩', ball: '🍩', name: { fr: 'Donut', en: 'Donut' } },
    { k: 'pig', price: 3000, ic: '🐷', ball: 'pig', name: { fr: 'Porcelet roulé en boule', en: 'Rolled-up piglet' } },
    { k: 'earth', price: 6000, ic: '🌍', ball: '🌍', name: { fr: 'La Terre', en: 'Planet Earth' } },
  ],
  start(A) { G = { n: 0, lap: 1, total: 0, parTotal: 0 }; loadHole(A, 0); A.hint(A.t().tap); },
  down(A, x, y) { if (G.moving || G.sunk) return; [x, y] = toV(x, y); G.aim = { sx: x, sy: y, x, y }; A.hint(''); },
  move(A, x, y, d) { if (d && G.aim) { [x, y] = toV(x, y); G.aim.x = x; G.aim.y = y; } },
  up(A) { if (G.aim) { const v = aimVec(); G.aim = null; if (v && v.p > 0.04) putt(A, v); } },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.total : 0, G ? G.parTotal : 0),
  fmtScore: s => String(s),
});

// En paysage, le green (plus haut que large) est dessiné tourné d'un quart de tour : on travaille dans un
// repère « virtuel » portrait (vx = H - y écran, vy = x écran), sinon la balle ne fait que 4 px.
const land = () => A.W > A.H * 1.2;
function geo() {
  const W = A.W, H = A.H;
  if (land()) { const fw = Math.min(H - 82, (W - 24) / FH), fh = fw * FH, sy0 = 72 + (H - 82 - fw) / 2; return { fx: H - sy0 - fw, fy: (W - fh) / 2, fw, fh }; }
  const fw = Math.min(W - 16, (H - 110) / FH), fh = fw * FH; return { fx: (W - fw) / 2, fy: 80 + (H - 100 - fh) / 2, fw, fh };
}
const S = (x, y) => { const g = geo(); return { x: g.fx + x * g.fw, y: g.fy + y * g.fw }; };
// passage écran → repère virtuel (entrées) et repère virtuel → écran (effets)
const toV = (x, y) => land() ? [A.H - y, x] : [x, y];
const toScr = p => land() ? { x: p.y, y: A.H - p.x } : p;

function loadHole(A, n) {
  const h = HOLES[n], sp = 1 + (G.lap - 1) * 0.5;
  G.n = n; G.h = h; G.strokes = 0; G.sunk = false; G.moving = false;
  G.ball = { x: h.tee[0], y: h.tee[1] * FH, vx: 0, vy: 0 }; G.last = { x: G.ball.x, y: G.ball.y };
  G.hole = { x: h.hole[0], y: h.hole[1] * FH, r: 0.034 * (1 + A.lv('cup') * 0.08) };
  G.walls = (h.walls || []).map(([x, y, w, hh]) => ({ x, y: y * FH, w, h: hh * FH }));
  G.ponds = (h.ponds || []).map(([x, y, r]) => ({ x, y: y * FH, r }));
  G.bumpers = (h.bumpers || []).map(([x, y, r]) => ({ x, y: y * FH, r, hit: 0 }));
  G.sand = (h.sand || []).map(([x, y, w, hh]) => ({ x, y: y * FH, w, h: hh * FH }));
  G.movers = (h.movers || []).map(([x, y, w, hh, rg, s]) => ({ cx: x, x: x - w / 2, y: y * FH, w, h: hh * FH, rg, s: s * sp, ph: 0, vx: 0 }));
  A.mid(A.t().hole + ' ' + (n + 1) + '/9', A.t().par + ' ' + h.par + ' · ' + A.t().strokes + ' 0');
}
function aimVec() {
  const a = G.aim, g = geo(), dx = a.sx - a.x, dy = a.sy - a.y, d = Math.hypot(dx, dy);
  if (d < 6) return null; const p = Math.min(1, d / (g.fw * 0.45)); return { x: dx / d, y: dy / d, p };
}
function putt(A, v) {
  const sp = 0.25 + v.p * 2.35; G.ball.vx = v.x * sp; G.ball.vy = v.y * sp; G.moving = true; G.strokes++; G.last = { x: G.ball.x, y: G.ball.y };
  A.hint(''); A.Snd.tone('triangle', 500, 300, 0.06, 0.2 + v.p * 0.2);
  A.mid(A.t().hole + ' ' + (G.n + 1) + '/9', A.t().par + ' ' + G.h.par + ' · ' + A.t().strokes + ' ' + G.strokes);
}
function rectHit(b, r) {
  const nx = clamp(b.x, r.x, r.x + r.w), ny = clamp(b.y, r.y, r.y + r.h), dx = b.x - nx, dy = b.y - ny, d = Math.hypot(dx, dy);
  if (d >= BR) return false;
  if (d === 0) { b.vy = -b.vy; return true; }
  const ux = dx / d, uy = dy / d; b.x = nx + ux * BR; b.y = ny + uy * BR;
  const dot = b.vx * ux + b.vy * uy; if (dot < 0) { b.vx -= 1.8 * dot * ux; b.vy -= 1.8 * dot * uy; }
  return true;
}
function update(A, dt) {
  for (const m of G.movers) { m.ph += dt * m.s; const nx = m.cx + Math.sin(m.ph) * m.rg - m.w / 2; m.vx = (nx - m.x) / dt; m.x = nx; }
  for (const b of G.bumpers) b.hit = Math.max(0, b.hit - dt * 4);
  if (!G.moving) return;
  const b = G.ball, steps = 4, h = dt / steps;
  for (let s = 0; s < steps; s++) {
    b.x += b.vx * h; b.y += b.vy * h;
    if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > 1 - BR) { b.x = 1 - BR; b.vx = -Math.abs(b.vx) * 0.8; }
    if (b.y < BR) { b.y = BR; b.vy = Math.abs(b.vy) * 0.8; } if (b.y > FH - BR) { b.y = FH - BR; b.vy = -Math.abs(b.vy) * 0.8; }
    for (const w of G.walls) if (rectHit(b, w)) A.Snd.tap();
    for (const m of G.movers) if (rectHit(b, m)) { b.vx += m.vx * 0.6; A.Snd.oink(); }
    for (const bu of G.bumpers) { const dx = b.x - bu.x, dy = b.y - bu.y, d = Math.hypot(dx, dy); if (d < bu.r + BR) { const ux = dx / d, uy = dy / d; b.x = bu.x + ux * (bu.r + BR); b.y = bu.y + uy * (bu.r + BR); const dot = b.vx * ux + b.vy * uy; if (dot < 0) { b.vx -= 2.1 * dot * ux; b.vy -= 2.1 * dot * uy; } bu.hit = 1; A.Snd.pop(); } }
  }
  const sp = Math.hypot(b.vx, b.vy), inSand = G.sand.some(r => b.x > r.x && b.x < r.x + r.w && b.y > r.y && b.y < r.y + r.h);
  const f = inSand ? 3.5 : 0.9, lin = inSand ? 0.6 : 0.12;
  const ns = Math.max(0, sp * Math.exp(-f * dt) - lin * dt); if (sp > 0) { b.vx *= ns / sp; b.vy *= ns / sp; }
  // mare
  for (const p of G.ponds) if (Math.hypot(b.x - p.x, b.y - p.y) < p.r * 0.92) {
    const s = toScr(S(b.x, b.y)); A.FX.burst(s.x, s.y, ['#6a4a2a', '#8a6a3a'], 18, 200, 0.6, 5); A.Snd.splat(); A.banner(A.t().splash);
    G.strokes++; b.x = G.last.x; b.y = G.last.y; b.vx = b.vy = 0; G.moving = false; return;
  }
  // trou
  const dh = Math.hypot(b.x - G.hole.x, b.y - G.hole.y);
  if (dh < G.hole.r) {
    if (ns < 1.3) return sink(A);
    // trop vite : la balle saute par-dessus en déviant un peu
    b.vx += (b.x - G.hole.x) * 2; b.vy += (b.y - G.hole.y) * 2;
  } else if (dh < G.hole.r * 2.2 && ns < 0.6) { b.vx += (G.hole.x - b.x) * dt * 6; b.vy += (G.hole.y - b.y) * dt * 6; }
  if (ns < 0.02) { b.vx = b.vy = 0; G.moving = false; if (G.strokes >= G.h.par + 4) { G.strokes = G.h.par + 4; sink(A, true); } }
}
function sink(A, gaveUp) {
  G.moving = false; G.sunk = true; G.ball.vx = G.ball.vy = 0;
  const d = G.strokes - G.h.par, T = A.t();
  const pts = gaveUp ? 2 : G.strokes === 1 ? 100 : d <= -2 ? 60 : d === -1 ? 40 : d === 0 ? 25 : d === 1 ? 12 : 5;
  A.run.score += pts; G.total += G.strokes; G.parTotal += G.h.par;
  const c = Math.round(pts / 8 * (1 + A.lv('gold') * 0.2)); A.run.coins += c;
  const s = toScr(S(G.hole.x, G.hole.y));
  if (!gaveUp) { A.Snd.win(); A.FX.emo(s.x, s.y, G.strokes === 1 ? '🏆' : '⭐', G.strokes === 1 ? 8 : 4, 300, 1, 26); }
  A.banner(gaveUp ? '😬' : G.strokes === 1 ? T.ace : (T.names[String(clamp(d, -3, 2))] || '+' + d), '+' + pts + ' · +' + c + ' 🪙');
  if (G.strokes === 1) Portal.happy();
  A.after(() => {
    if (A.state !== 'play' || !G) return;
    if (G.n < 8) loadHole(A, G.n + 1);
    else A.finish();
  }, 1500);
}

function draw(A, cx) {
  const W = A.W, H = A.H, g = geo();
  cx.fillStyle = '#3a7a2a'; cx.fillRect(-20, -20, W + 40, H + 40);
  for (let i = 0; i < 20; i++) Arcade.emoji(cx, i % 4 ? '🌳' : '🌻', (i * 97) % W, (i * 173) % H, 34, 0, 0.6);
  if (land()) { cx.save(); cx.translate(0, H); cx.rotate(-Math.PI / 2); }
  // le green
  cx.fillStyle = '#6ac04f'; cx.strokeStyle = '#8a5a2a'; cx.lineWidth = 6; cx.beginPath(); cx.roundRect(g.fx - 3, g.fy - 3, g.fw + 6, g.fh + 6, 14); cx.fill(); cx.stroke();
  cx.fillStyle = '#7acb5f'; for (let i = 0; i < 8; i++) cx.fillRect(g.fx, g.fy + i * g.fh / 8, g.fw, g.fh / 16);
  if (!G) { const t = A.time % 3 / 3, p = S(0.5, FH * (0.88 - t * 0.73)); cx.fillStyle = '#222'; const h = S(0.5, 0.15 * FH); cx.beginPath(); cx.arc(h.x, h.y, g.fw * 0.034, 0, 6.283); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(p.x, p.y, g.fw * BR, 0, 6.283); cx.fill(); if (land()) cx.restore(); return; }
  const k = g.fw;
  for (const r of G.sand) { const p = S(r.x, r.y); cx.fillStyle = '#e8d08a'; cx.beginPath(); cx.roundRect(p.x, p.y, r.w * k, r.h * k, 20); cx.fill(); }
  for (const p of G.ponds) { const q = S(p.x, p.y); cx.fillStyle = '#6a4a2a'; cx.beginPath(); cx.arc(q.x, q.y, p.r * k, 0, 6.283); cx.fill(); cx.fillStyle = '#8a6a3a'; cx.beginPath(); cx.arc(q.x - p.r * k * 0.2, q.y - p.r * k * 0.2, p.r * k * 0.5, 0, 6.283); cx.fill(); Arcade.emoji(cx, '🐷', q.x + p.r * k * 0.3, q.y, p.r * k * 0.6, Math.sin(A.time * 2) * 0.2); }
  // trou et drapeau
  const h = S(G.hole.x, G.hole.y);
  cx.fillStyle = '#1a1a1a'; cx.beginPath(); cx.arc(h.x, h.y, G.hole.r * k, 0, 6.283); cx.fill();
  cx.strokeStyle = '#eee'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(h.x, h.y); cx.lineTo(h.x, h.y - k * 0.12); cx.stroke();
  cx.fillStyle = '#ff4f6a'; cx.beginPath(); cx.moveTo(h.x, h.y - k * 0.12); cx.lineTo(h.x + k * 0.06 + Math.sin(A.time * 4) * 3, h.y - k * 0.1); cx.lineTo(h.x, h.y - k * 0.08); cx.fill();
  for (const w of G.walls) { const p = S(w.x, w.y); cx.fillStyle = '#a8764a'; cx.strokeStyle = '#6a4a2a'; cx.lineWidth = 2; cx.fillRect(p.x, p.y, w.w * k, w.h * k); cx.strokeRect(p.x, p.y, w.w * k, w.h * k); }
  for (const b of G.bumpers) { const p = S(b.x, b.y), r = b.r * k * (1 + b.hit * 0.15); cx.fillStyle = '#e8c060'; cx.strokeStyle = '#a88030'; cx.lineWidth = 3; cx.beginPath(); cx.arc(p.x, p.y, r, 0, 6.283); cx.fill(); cx.stroke(); cx.strokeStyle = '#c8a040'; cx.beginPath(); cx.arc(p.x, p.y, r * 0.6, 0, 6.283); cx.stroke(); }
  for (const m of G.movers) { const p = S(m.x, m.y); for (let i = 0; i < 3; i++) Arcade.pig(cx, p.x + (i + 0.5) * m.w * k / 3, p.y + m.h * k / 2, m.h * k * 0.6, { flip: m.vx < 0 }); }
  // visée
  if (G.aim) {
    const v = aimVec();
    if (v) {
      const b = S(G.ball.x, G.ball.y), len = k * (0.15 + v.p * 0.5) * (0.6 + A.lv('aim') * 0.2);
      cx.fillStyle = '#fff'; for (let d = 10; d < len; d += 10) { cx.globalAlpha = 1 - d / len; cx.beginPath(); cx.arc(b.x + v.x * d, b.y + v.y * d, 3, 0, 6.283); cx.fill(); }
      cx.globalAlpha = 1; cx.fillStyle = '#0007'; cx.fillRect(b.x - 30, b.y + 18, 60, 7); cx.fillStyle = `hsl(${120 - v.p * 120},90%,50%)`; cx.fillRect(b.x - 30, b.y + 18, 60 * v.p, 7);
    }
  }
  // balle
  if (!G.sunk) {
    const b = S(G.ball.x, G.ball.y), r = Math.max(6, BR * k), sk = A.skin();
    cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(b.x + 2, b.y + 3, r, r * 0.7, 0, 0, 6.283); cx.fill();
    if (!sk.ball) { cx.fillStyle = '#fff'; cx.strokeStyle = '#aaa'; cx.lineWidth = 1; cx.beginPath(); cx.arc(b.x, b.y, r, 0, 6.283); cx.fill(); cx.stroke(); }
    else if (sk.ball === 'pig') Arcade.pig(cx, b.x, b.y, r * 1.1, { ang: (G.ball.x + G.ball.y) * 20 });
    else Arcade.emoji(cx, sk.ball, b.x, b.y, r * 2.4, (G.ball.x + G.ball.y) * 10);
  }
  if (land()) cx.restore();
  A.FX.draw(cx);
}
})();
