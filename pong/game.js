// Pong des Cochons : glisse le doigt vers le haut pour lancer la balle dans les gobelets au bout de la table.
// Chaque gobelet marqué se boit… et la visée tremble de plus en plus. Les gobelets bougent et le vent souffle dans les manches suivantes.
'use strict';
(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
const ROWS = [[0.76, 4], [0.7, 3], [0.64, 2], [0.58, 1]];
const CR = 0.062, SP = 0.135;
const G = { rack: 0, cups: [], balls: 0, ball: null, drag: null, aim: null, combo: 0, sunk: 0, thrown: 0, drunk: 0, wind: 0, msg: null, kx: 0, kp: 0, charging: false };

const A = Arcade({
  id: 'pong', key: 'po_save', title: ['Pong', 'des Cochons'], titleEn: ['Pig', 'Pong'], tiers: [3000, 10000, 25000], coinDiv: 80,
  ups: [['hearts', '❤️', 120, 3], ['balls', '🏓', 110, 5], ['steady', '🎯', 100, 5], ['big', '🥤', 140, 3]],
  hearts: () => 3 + A.lv('hearts'),
  T: {
    fr: { sub: 'Glisse le doigt vers le haut pour lancer la balle dans les gobelets. Chaque gobelet marqué… se boit !', tap: 'Glisse vers le haut pour lancer',
      over: 'Plus de balles !', res: ['Main gauche ?', 'Bon lancer !', 'Sniper du ping-pong !', 'Légende du beer-pong !'], unit: ' pts',
      U: { hearts: ['Joker', 'Une manche ratée de plus permise'], balls: ['Poche pleine', '+1 balle par manche'], steady: ['Main sûre', 'La visée tremble moins'], big: ['Gros gobelets', 'Gobelets plus larges'] },
      hit: 'DANS LE MILLE !', combo: n => `Combo x${n} !`, bounce: 'REBOND !', miss: ['Raté !', 'À côté…', 'Même pas proche'], rack: n => `Manche ${n}`, clear: 'Table nettoyée !', lost: 'Manche perdue',
      wind: 'Du vent !', info: () => `Gobelets : ${G.sunk} · Précision : ${G.thrown ? Math.round(G.sunk / G.thrown * 100) : 0} %` },
    en: { sub: 'Swipe up to throw the ball into the cups. Every cup you sink… you drink!', tap: 'Swipe up to throw',
      over: 'Out of balls!', res: ['Wrong hand?', 'Nice throw!', 'Ping-pong sniper!', 'Beer-pong legend!'], unit: ' pts',
      U: { hearts: ['Joker', 'One more failed round allowed'], balls: ['Full pocket', '+1 ball per round'], steady: ['Steady hand', 'Less aim wobble'], big: ['Big cups', 'Wider cups'] },
      hit: 'BULLSEYE!', combo: n => `Combo x${n}!`, bounce: 'BOUNCE!', miss: ['Miss!', 'Off target…', 'Not even close'], rack: n => `Round ${n}`, clear: 'Table cleared!', lost: 'Round lost',
      wind: 'Windy!', info: () => `Cups: ${G.sunk} · Accuracy: ${G.thrown ? Math.round(G.sunk / G.thrown * 100) : 0}%` },
  },
  gauge: () => ({ v: Math.min(1, G.drunk / 10), label: '🍺 ' + G.drunk, max: G.drunk >= 10 }),
  mid: () => '🏓 ' + G.balls,
  info: () => A.T().info(),
  newRun() { Object.assign(G, { rack: 0, combo: 0, sunk: 0, thrown: 0, drunk: 0 }); newRack(); },
  revive() { newRack(true); },
  step, draw,
  idle() { if (!G.cups.length) { G.rack = 0; newRack(); } },
  down(x, y) { if (!G.ball) G.drag = { x0: x, y0: y, x, y, t: performance.now() }; },
  move(x, y) { if (G.drag) { G.drag.x = x; G.drag.y = y; } },
  cancel() { G.drag = null; G.charging = false; }, // geste interrompu : pas de lancer
  up(x, y) { if (G.drag) { G.drag.x = x; G.drag.y = y; throwBall(G.drag); G.drag = null; } },
  key2(c, dn) {
    if (c === 'ArrowLeft' || c === 'ArrowRight') { if (dn) G.kx = Math.max(-1, Math.min(1, G.kx + (c === 'ArrowLeft' ? -0.08 : 0.08))); return; }
    if (c !== 'Space') return false;
    if (dn && !G.charging && !G.ball) { G.charging = true; G.kp = 0; }
    else if (!dn && G.charging) { G.charging = false; throwBall({ x0: 0, y0: 0, x: G.kx * A.W / 2.2, y: -G.kp * A.H }); }
  },
});
function newRack(retry) {
  if (!retry) G.rack++;
  G.drunk = (G.rack - 1) * 0.5; // l'ivresse repart à chaque manche (sinon la manche 1 devenait impossible à finir)
  const r = A.lv('big') * 0.008;
  G.cups = []; for (const [z, n] of ROWS) for (let i = 0; i < n; i++) G.cups.push({ x0: (i - (n - 1) / 2) * SP, x: 0, z, r: CR + r, dead: false });
  G.balls = Math.max(7, 15 - G.rack) + A.lv('balls'); G.ball = null;
  G.wind = G.rack >= 5 ? rnd(-1, 1) * Math.min(0.25, (G.rack - 4) * 0.06) : 0;
  A.banner(A.T().rack(G.rack), G.wind ? A.T().wind + (G.wind < 0 ? ' ⬅️' : ' ➡️') : '');
}
// Où tombe la balle pour un geste donné (sans tremblement)
function landing(d) {
  const dx = (d.x - d.x0) / A.W, dy = (d.y0 - d.y) / A.H;
  return { x: dx * 2.2, z: 0.2 + dy * 1.45, ok: dy > 0.06 };
}
function throwBall(d) {
  const L = landing(d); if (!L.ok || G.balls <= 0) return;
  const wob = (0.004 + G.drunk * 0.002) * (1 - A.lv('steady') * 0.12);
  const tx = L.x + rnd(-1, 1) * wob * 4 + Math.sin(A.t * 2.3) * wob * 2, tz = L.z + rnd(-1, 1) * wob * 2;
  G.ball = { t: 0, x0: 0, z0: 0.02, tx, tz, h: 0.35 + Math.max(0, tz - 0.6) * 0.3, phase: 1 };
  G.balls--; G.thrown++; A.Snd.tone('triangle', 500, 700, 0.06, 0.12);
}
const cupX = c => c.x0 + c.x;
function sink(c, bounce) {
  const T = A.T(); c.dead = true; G.combo++; G.sunk++; G.drunk++;
  const pts = 100 * G.combo * (bounce ? 2 : 1); A.R.score += pts; A.R.coins += 1 + (bounce ? 1 : 0);
  A.Snd.glug(); A.Snd.coin(); const p = proj(cupX(c), 0.12, c.z); A.fx(p.x, p.y, 18, '#ffb82a', 240, 0.7, 4);
  A.banner(bounce ? T.bounce : G.combo > 1 ? T.combo(G.combo) : T.hit, '+' + pts);
  if (G.cups.every(q => q.dead)) { A.R.score += 500 * G.rack + G.balls * 80; A.Snd.fanfare(); Portal.happy(); setTimeout(() => { if (A.state === 'run') { A.banner(A.T().clear); newRack(); } }, 900); }
}
function step(dt) {
  const T = A.T();
  if (G.charging) G.kp = Math.min(0.75, G.kp + dt * 0.5);
  const mv = G.rack >= 3 ? Math.min(0.16, (G.rack - 2) * 0.05) : 0;
  for (const c of G.cups) c.x = Math.sin(A.R.t * (0.7 + G.rack * 0.05)) * mv;
  const b = G.ball; if (!b) { if (G.balls <= 0 && !G.cups.every(q => q.dead)) { A.banner(T.lost); A.R.inv = 0; A.hurt(); if (A.state === 'run') newRack(true); } return; }
  b.t += dt / (0.55 + b.tz * 0.35);
  if (b.t >= 1) {
    const bx = b.tx + G.wind * (b.tz - b.z0), bz = b.tz;
    const c = G.cups.find(q => !q.dead && Math.hypot(cupX(q) - bx, (q.z - bz) * 1.6) < q.r);
    if (c) { sink(c, b.phase === 2); G.ball = null; return; }
    if (b.phase === 1 && bz > 0.3 && bz < 0.84 && Math.abs(bx) < 0.75) { // rebond sur la table
      A.Snd.tone('square', 900, 800, 0.03, 0.1);
      G.ball = { t: 0, x0: bx, z0: bz, tx: bx + (bx - b.x0) * 0.25, tz: bz + 0.12 + (bz - b.z0) * 0.08, h: 0.12, phase: 2 }; return;
    }
    G.combo = 0; A.banner(T.miss[Math.random() * 3 | 0]); A.Snd.tone('triangle', 300, 200, 0.15, 0.1); G.ball = null;
  }
}
// ---------- Rendu ----------
const SC = () => Math.min(A.W, A.H * 0.75) * 1.8;
function proj(x, y, z) { const { W, H } = A, p = 1 / (1 + 1.6 * (z + 0.15)), s = SC(); return { x: W / 2 + x * p * s, y: H * 0.08 + H * 0.95 * p - y * p * s, p }; }
function draw() {
  const { cx, W, H, K } = A;
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1a4a'); g.addColorStop(1, '#0a1220'); cx.fillStyle = g; cx.fillRect(-40, -40, W + 80, H + 80);
  for (let i = 0; i < 8; i++) { cx.fillStyle = `hsla(${i * 45 + A.t * 40},90%,60%,.15)`; cx.beginPath(); cx.arc(W * (i + 0.5) / 8, H * 0.1 + Math.sin(A.t + i) * 20, 60, 0, 6.283); cx.fill(); }
  // table
  const c0 = proj(-0.75, 0, 0), c1 = proj(0.75, 0, 0), c2 = proj(0.75, 0, 0.85), c3 = proj(-0.75, 0, 0.85);
  cx.fillStyle = '#1f6a3a'; cx.beginPath(); cx.moveTo(c0.x, c0.y); cx.lineTo(c1.x, c1.y); cx.lineTo(c2.x, c2.y); cx.lineTo(c3.x, c3.y); cx.fill();
  cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.stroke(); const m0 = proj(0, 0, 0), m1 = proj(0, 0, 0.85); cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(m0.x, m0.y); cx.lineTo(m1.x, m1.y); cx.stroke();
  // adversaire cochon derrière la table
  const op = proj(0, 0.16, 0.95); cx.font = `${60 * op.p * SC() / 300}px serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(G.drunk > 6 ? '🥴' : '🐷', op.x, op.y);
  // visée
  if (G.drag && A.state === 'run') { const L = landing(G.drag); if (L.ok) { const p = proj(L.x, 0, L.z); cx.strokeStyle = '#ffcf3faa'; cx.lineWidth = 3; cx.setLineDash([6, 6]); cx.beginPath(); cx.moveTo(W / 2, H * 0.9); cx.quadraticCurveTo((W / 2 + p.x) / 2, p.y - 120 * K, p.x, p.y); cx.stroke(); cx.setLineDash([]); cx.beginPath(); cx.ellipse(p.x, p.y, 0.06 * p.p * SC(), 0.02 * p.p * SC(), 0, 0, 6.283); cx.stroke(); } }
  if (G.charging) { const L = landing({ x0: 0, y0: 0, x: G.kx * W / 2.2, y: -G.kp * H }); const p = proj(L.x, 0, L.z); cx.strokeStyle = '#ffcf3f'; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(p.x, p.y, 20 * p.p * 2, 9 * p.p * 2, 0, 0, 6.283); cx.stroke(); }
  // gobelets (du fond vers l'avant)
  const cups = G.cups.slice().sort((a, b) => b.z - a.z), bl = G.ball;
  const ballDraw = () => { if (!bl) return; const t = Math.min(1, bl.t), x = bl.x0 + (bl.tx + G.wind * (bl.tz - bl.z0) - bl.x0) * t, z = bl.z0 + (bl.tz - bl.z0) * t, y = 0.04 + 4 * bl.h * t * (1 - t), p = proj(x, y, z), sh = proj(x, 0, z);
    cx.fillStyle = '#0005'; cx.beginPath(); cx.ellipse(sh.x, sh.y, 0.02 * p.p * SC(), 0.008 * p.p * SC(), 0, 0, 6.283); cx.fill();
    cx.fillStyle = '#fff'; cx.strokeStyle = '#999'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(p.x, p.y, 0.022 * p.p * SC(), 0, 6.283); cx.fill(); cx.stroke(); };
  let drawn = false;
  for (const c of cups) {
    if (bl && !drawn && Math.min(1, bl.t) * (bl.tz - bl.z0) + bl.z0 > c.z) { ballDraw(); drawn = true; }
    if (c.dead) continue;
    const top = proj(cupX(c), 0.12, c.z), bot = proj(cupX(c), 0, c.z), rw = c.r * top.p * SC();
    cx.fillStyle = '#e8303a'; cx.strokeStyle = '#7a1010'; cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(top.x - rw, top.y); cx.lineTo(bot.x - rw * 0.75, bot.y); cx.lineTo(bot.x + rw * 0.75, bot.y); cx.lineTo(top.x + rw, top.y); cx.closePath(); cx.fill(); cx.stroke();
    cx.fillStyle = '#ffb82a'; cx.beginPath(); cx.ellipse(top.x, top.y, rw, rw * 0.35, 0, 0, 6.283); cx.fill(); cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.stroke();
  }
  if (!drawn) ballDraw();
  // vent
  if (G.wind && A.state === 'run') { cx.font = `900 ${18 * K}px Nunito`; cx.fillStyle = '#fff'; cx.fillText((G.wind < 0 ? '⬅️ ' : '') + '💨 ' + Math.round(Math.abs(G.wind) * 100) + (G.wind > 0 ? ' ➡️' : ''), W / 2, H * 0.17); }
  // tremblement de visée (ivresse)
  if (G.drunk > 2) { A.cv.style.filter = `blur(${Math.min(1.5, (G.drunk - 2) * 0.12)}px)`; } else A.cv.style.filter = '';
  cx.textBaseline = 'alphabetic';
  A.drawParts();
}
window.__pong = G;
})();
