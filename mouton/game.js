// Mouton Bowling : glisse le doigt vers le haut pour lancer un mouton roulé en boule sur les quilles. 10 lancers.
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'blanc', icon: '🐑', name: { fr: 'Mouton blanc', en: 'White sheep' }, price: 0, wool: '#ffffff', face: '#3a3a3a' },
  { id: 'noir', icon: '🐏', name: { fr: 'Mouton noir', en: 'Black sheep' }, price: 150, wool: '#4a4a52', face: '#1a1a1a' },
  { id: 'rose', icon: '🩷', name: { fr: 'Mouton barbe à papa', en: 'Cotton-candy sheep' }, price: 400, wool: '#ffb0d8', face: '#7a3a5a' },
  { id: 'tondu', icon: '✂️', name: { fr: 'Mouton tondu', en: 'Shaved sheep' }, price: 900, wool: '#ffd0c0', face: '#c88070', shaved: true },
  { id: 'arc', icon: '🌈', name: { fr: 'Mouton arc-en-ciel', en: 'Rainbow sheep' }, price: 2000, wool: null, face: '#3a3a3a' },
  { id: 'or', icon: '🏆', name: { fr: 'Toison d’or', en: 'Golden fleece' }, price: 5000, wool: '#ffd84a', face: '#8a6a10' },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const L0 = 105, L1 = 295, TOP = 40, SY = 610, SR = 20, FRAMES = 10;
const G = {};

function setPins() {
  G.pins = []; const big = G.frame >= 6 && Math.random() < 0.5, r = big ? 13 : 10, dx = big ? 30 : 26, dy = big ? 27 : 24;
  for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) G.pins.push({ x: 200 + (i - row / 2) * dx + R(-1.5, 1.5), y: 170 - row * dy + R(-1.5, 1.5), vx: 0, vy: 0, r, down: false, x0: 0, y0: 0, rot: 0, out: false });
  for (const p of G.pins) { p.x0 = p.x; p.y0 = p.y; }
  G.obs = []; G.wind = G.frame >= 1 ? (Math.random() < 0.5 ? -1 : 1) * R(0.4, 1) * (160 + G.frame * 40) : 0;
  if (G.frame >= 2) G.obs.push({ ty: 'mud', x: R(140, 260), y: R(330, 450), r: 34 });
  if (G.frame >= 3 && Math.random() < 0.75) G.obs.push({ ty: 'cow', x: 130, y: R(260, 380), r: 26, vx: R(50, 90) * (Math.random() < 0.5 ? 1 : -1) });
  if (G.frame >= 6) G.obs.push({ ty: 'vac', x: 200, y: R(230, 300), r: 22, vx: 120 });
}
function newThrow() { G.sheep = { x: 200, y: SY, vx: 0, vy: 0, rot: 0, gone: false, gutter: false, moving: false }; G.st = 'aim'; G.endT = 0; G.trail = []; G.bleat = false; }
G.reset = () => { Object.assign(G, { frame: 0, strikes: 0, total: 0, last: '', hist: [] }); setPins(); newThrow(); G.drag = null; };
G.down = (x, y) => { if (G.st !== 'aim') return; G.drag = { pts: [{ x, y, t: K.time }] }; G.sheep.x = K.clamp(x, L0 + SR, L1 - SR); };
G.move = (x, y) => { if (!G.drag || G.st !== 'aim') return; G.drag.pts.push({ x, y, t: K.time }); if (G.drag.pts.length > 12) G.drag.pts.shift(); if (y > SY - 80) G.sheep.x = K.clamp(x, L0 + SR, L1 - SR); };
G.up = (x, y) => {
  if (!G.drag || G.st !== 'aim') return;
  const pts = G.drag.pts; pts.push({ x, y, t: K.time }); G.drag = null;
  const a = pts.find(p => K.time - p.t < 0.15) || pts[0], b = pts[pts.length - 1], dt = Math.max(0.03, b.t - a.t);
  let vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
  if (vy > -150) { K.toast(K.lang === 'fr' ? 'Glisse vers le haut, plus vite !' : 'Swipe up, faster!'); return; }
  const sp = Math.hypot(vx, vy), m = K.clamp(sp, 380, 1150) / sp; vx *= m; vy *= m;
  Object.assign(G.sheep, { vx: vx * 0.9 + R(-22, 22), vy, moving: true }); G.st = 'roll';
  K.snd.tone('sawtooth', 420, 380, 0.3, 0.12); K.snd.tone('sawtooth', 400, 360, 0.25, 0.1, 0.12); // bêêê
};
G.key = (c, d) => { // clavier : flèches pour placer, Espace pour lancer tout droit
  if (!d || G.st !== 'aim') return c === 'Space' || c.startsWith('Arrow');
  if (c === 'ArrowLeft') G.sheep.x = Math.max(L0 + SR, G.sheep.x - 12); else if (c === 'ArrowRight') G.sheep.x = Math.min(L1 - SR, G.sheep.x + 12);
  else if (c === 'Space' || c === 'ArrowUp') { Object.assign(G.sheep, { vx: R(-30, 30), vy: -900, moving: true }); G.st = 'roll'; K.snd.tone('sawtooth', 420, 380, 0.3, 0.12); }
  else return false; return true;
};
function collide(a, b, ma, mb) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), rr = (a.r || SR) + (b.r || SR);
  if (d >= rr || d === 0) return false;
  const nx = dx / d, ny = dy / d, ov = rr - d;
  a.x -= nx * ov * mb / (ma + mb); a.y -= ny * ov * mb / (ma + mb); b.x += nx * ov * ma / (ma + mb); b.y += ny * ov * ma / (ma + mb);
  const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv > 0) return true;
  const j = -(1.85) * rv / (1 / ma + 1 / mb);
  a.vx -= j * nx / ma; a.vy -= j * ny / ma; b.vx += j * nx / mb; b.vy += j * ny / mb;
  return true;
}
function step(dt) {
  const s = G.sheep;
  for (const o of G.obs) if (o.vx) { o.x += o.vx * dt; if (o.x < L0 + o.r || o.x > L1 - o.r) o.vx = -o.vx; }
  if (s.moving && !s.gone) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vy * dt / SR;
    let fr = 0.35; for (const o of G.obs) if (o.ty === 'mud' && Math.hypot(o.x - s.x, o.y - s.y) < o.r + 6) fr = 2.4;
    s.vx *= 1 - fr * dt; s.vy *= 1 - fr * dt; if (!s.gutter) s.vx += G.wind * dt;
    if (!s.gutter && (s.x < L0 + 4 || s.x > L1 - 4)) { s.gutter = true; s.x = s.x < 200 ? L0 - 16 : L1 + 16; s.vx = 0; K.snd.tone('triangle', 300, 120, 0.4, 0.15); K.pop(K.lang === 'fr' ? 'Rigole !' : 'Gutter!', s.x < 200 ? 110 : 290, s.y, '#ff5a3a', 24); }
    if (s.y < TOP || s.y > 720) s.gone = true;
    if (!s.gutter) {
      for (const o of G.obs) if (o.ty !== 'mud') { const so = { x: s.x, y: s.y, vx: s.vx, vy: s.vy, r: SR }, oo = { x: o.x, y: o.y, vx: 0, vy: 0, r: o.r }; if (collide(so, oo, 1, 6)) { Object.assign(s, { x: so.x, y: so.y, vx: so.vx, vy: so.vy }); if (!o.hitT || K.time - o.hitT > 0.3) { o.hitT = K.time; K.snd.tone('sawtooth', o.ty === 'cow' ? 150 : 800, o.ty === 'cow' ? 100 : 600, 0.4, 0.15); K.shake(5); } } }
      for (const p of G.pins) if (!p.out && collide(s, p, 3, 1)) { if (!G.bleat) { G.bleat = true; K.snd.tone('sawtooth', 600, 500, 0.35, 0.12); } K.snd.tone('square', R(700, 1000), 400, 0.05, 0.08); }
    }
    if (Math.hypot(s.vx, s.vy) < 25) s.moving = false;
  }
  for (const p of G.pins) {
    if (p.out) continue;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt;
    if (!p.down && (Math.hypot(p.x - p.x0, p.y - p.y0) > 5 || Math.hypot(p.vx, p.vy) > 40)) { p.down = true; p.rot = R(-1.6, 1.6); }
    if (p.x < L0 || p.x > L1 || p.y < TOP - 20) { p.out = true; p.down = true; }
  }
  for (let i = 0; i < G.pins.length; i++) for (let j = i + 1; j < G.pins.length; j++) { const a = G.pins[i], b = G.pins[j]; if (!a.out && !b.out && collide(a, b, 1, 1)) { a.down = a.down || Math.hypot(a.vx, a.vy) > 30; b.down = b.down || Math.hypot(b.vx, b.vy) > 30; if (a.down) a.rot = a.rot || 1.2; if (b.down) b.rot = b.rot || -1.2; } }
}
function endThrow() {
  const n = G.pins.filter(p => p.down).length, strike = n === 10;
  let pts = n * 10 * (1 + Math.floor(G.frame / 4)); if (strike) { pts *= 2; G.strikes++; }
  K.add(pts); G.hist.push(strike ? 'X' : n);
  if (strike) { K.banner('STRIKE !', K.lang === 'fr' ? 'Bêêêêê !' : 'Baaaaa!'); K.snd.win(); K.coin(3); Portal.happy(); K.fx(200, 120, 40, ['#fff', '#ffcf3f', '#ff6aa8'], 380, 1, 6); }
  else if (n >= 7) { K.banner(n + (K.lang === 'fr' ? ' quilles !' : ' pins!')); K.coin(1); }
  else if (n === 0) K.banner(K.lang === 'fr' ? 'Mouton perdu…' : 'Lost sheep…');
  else K.pop(n + (K.lang === 'fr' ? ' quilles' : ' pins'), 200, 260, '#fff', 30);
  G.st = 'show'; G.showT = 1.4;
}
G.update = dt => {
  if (G.st === 'roll') {
    for (let i = 0; i < 4; i++) step(dt / 4);
    G.trail.push({ x: G.sheep.x, y: G.sheep.y }); if (G.trail.length > 10) G.trail.shift();
    const allSlow = G.pins.every(p => p.out || Math.hypot(p.vx, p.vy) < 8);
    if ((G.sheep.gone || !G.sheep.moving) && allSlow) G.endT += dt; else G.endT = 0;
    if (G.endT > 0.35 || (G.st === 'roll' && (G.trail.t = (G.trail.t || 0) + dt) > 7)) endThrow();
  } else if (G.st === 'show') {
    for (const o of G.obs) if (o.vx) { o.x += o.vx * dt; if (o.x < L0 + o.r || o.x > L1 - o.r) o.vx = -o.vx; }
    G.showT -= dt;
    if (G.showT <= 0) { G.frame++; if (G.frame >= FRAMES) { K.finish(); return; } setPins(); newThrow(); if (G.frame === 2) K.banner(K.lang === 'fr' ? 'Attention, de la boue !' : 'Watch out, mud!'); if (G.frame === 3) K.banner(K.lang === 'fr' ? 'Une vache sur la piste !' : 'A cow on the lane!'); if (G.frame === 6) K.banner(K.lang === 'fr' ? 'Aspirateur fou !' : 'Crazy vacuum!'); }
  } else for (const o of G.obs) if (o.vx) { o.x += o.vx * dt; if (o.x < L0 + o.r || o.x > L1 - o.r) o.vx = -o.vx; }
};
G.idle = () => {};
G.hud = () => (K.lang === 'fr' ? 'Lancer ' : 'Throw ') + Math.min(FRAMES, G.frame + 1) + '/' + FRAMES + '  ✖️' + G.strikes;
G.info = () => (K.lang === 'fr' ? `Strikes : ${G.strikes} · ` : `Strikes: ${G.strikes} · `) + G.hist.join(' ');
G.title = () => G.strikes >= 5 ? (K.lang === 'fr' ? 'Berger légendaire !' : 'Legendary shepherd!') : (K.lang === 'fr' ? 'Fin de la partie !' : 'Game over!');

function pin(c, p) {
  c.save(); c.translate(p.x, p.y); c.rotate(p.down ? p.rot : 0); if (p.down) c.scale(1, 1.6);
  const r = p.r; K.ell(c, 0, 0, r, r, '#fff', '#3a2010', 2.5); K.ell(c, 0, -r * 0.2, r * 0.75, r * 0.18, '#e8402a');
  if (!p.down) { K.circ(c, -r * 0.35, r * 0.2, 2, '#111'); K.circ(c, r * 0.35, r * 0.2, 2, '#111'); } else K.text(c, 'x x', 0, r * 0.2, 8, '#3a2010');
  c.restore();
}
function sheep(c, s, sh) {
  c.save(); c.translate(s.x, s.y); c.rotate(s.moving ? s.rot : 0);
  const wool = sh.wool || `hsl(${(K.time * 200) % 360},80%,75%)`;
  if (!sh.shaved) for (let i = 0; i < 9; i++) { const a = i * 0.7; K.circ(c, Math.cos(a) * SR * 0.75, Math.sin(a) * SR * 0.75, SR * 0.45, wool, '#3a2010', 2); }
  K.circ(c, 0, 0, SR * 0.85, wool);
  K.ell(c, 0, s.moving ? 0 : -4, SR * 0.45, SR * 0.55, sh.face);
  K.circ(c, -5, -6, 3.5, '#fff'); K.circ(c, 5, -6, 3.5, '#fff'); K.circ(c, -5, -6, 1.6, '#111'); K.circ(c, 5, -6, 1.6, '#111');
  c.restore();
}
G.draw = c => {
  const v = K.vis, s = sk();
  c.fillStyle = '#3a2a4a'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  c.fillStyle = '#5a8a3a'; c.fillRect(L0 - 40, v.y0, L1 - L0 + 80, v.y1 - v.y0);  // pré
  c.fillStyle = '#4a7a2a'; c.fillRect(L0 - 32, v.y0, 26, v.y1 - v.y0); c.fillRect(L1 + 6, v.y0, 26, v.y1 - v.y0);          // rigoles
  const g = c.createLinearGradient(L0, 0, L1, 0); g.addColorStop(0, '#e8c890'); g.addColorStop(0.5, '#f4dca8'); g.addColorStop(1, '#e8c890');
  c.fillStyle = g; c.fillRect(L0, v.y0, L1 - L0, v.y1 - v.y0);
  c.strokeStyle = '#c8a87055'; c.lineWidth = 2; for (let x = L0 + 19; x < L1; x += 19) { c.beginPath(); c.moveTo(x, v.y0); c.lineTo(x, v.y1); c.stroke(); }
  for (let i = 0; i < 5; i++) { const x = 136 + i * 32; c.fillStyle = '#c84a2a'; c.beginPath(); c.moveTo(x, 470); c.lineTo(x - 7, 484); c.lineTo(x + 7, 484); c.fill(); }
  c.fillStyle = '#c84a2a'; c.fillRect(L0, SY + 30, L1 - L0, 4);
  for (let x = v.x0 - 20; x < v.x1; x += 70) if (x < L0 - 50 || x > L1 + 40) { K.emoji(c, '🌼', x + 20, 300 + (x * 7) % 200, 20); K.emoji(c, '🐑', x + 30, 560 + (x * 3) % 80, 30, Math.sin(K.time * 2 + x) * 0.1); }
  K.emoji(c, '🧑‍🌾', v.x1 - 40, 150, 44);
  for (const o of G.obs) {
    if (o.ty === 'mud') K.ell(c, o.x, o.y, o.r + 10, o.r * 0.7, '#7a5a3a', '#5a3a1a', 2);
    else K.emoji(c, o.ty === 'cow' ? '🐄' : '🤖', o.x, o.y, o.r * 2.3, o.vx > 0 ? 0.08 : -0.08);
  }
  for (const p of G.pins) if (!p.out) pin(c, p);
  G.trail?.forEach((p, i) => { c.globalAlpha = i / 20; K.circ(c, p.x, p.y, SR * 0.8, '#fff'); }); c.globalAlpha = 1;
  if (!G.sheep.gone) sheep(c, G.sheep, s);
  if (G.st === 'aim' && K.state === 'play') {
    c.globalAlpha = 0.5 + 0.3 * Math.sin(K.time * 5); K.text(c, '↑', G.sheep.x, SY - 50 - (K.time * 30) % 30, 40, '#fff'); c.globalAlpha = 1;
    if (G.drag && G.drag.pts.length > 1) { const p = G.drag.pts[G.drag.pts.length - 1]; c.strokeStyle = '#ffffffaa'; c.lineWidth = 4; c.beginPath(); c.moveTo(G.drag.pts[0].x, G.drag.pts[0].y); c.lineTo(p.x, p.y); c.stroke(); }
  }
  if (G.wind && G.st !== 'show') { // vent : flèche et nuage
    const w = G.wind, n = Math.min(4, Math.ceil(Math.abs(w) / 120)); K.emoji(c, '🌬️', w > 0 ? 70 : 330, 560, 30);
    K.text(c, (w > 0 ? '→' : '←').repeat(n), 200, 520, 26, '#bfe8ff');
    for (let i = 0; i < 6; i++) { const x = ((K.time * w * 1.5 + i * 70) % 400 + 400) % 400; c.globalAlpha = 0.35; c.fillStyle = '#fff'; c.fillRect(x, 230 + i * 50, 24, 2); } c.globalAlpha = 1;
  }
  // tableau des lancers
  for (let i = 0; i < FRAMES; i++) { const x = 30 + i * 34, y = 668; K.rr(c, x - 15, y - 14, 30, 28, 6); c.fillStyle = i === G.frame ? '#ffcf3f' : '#fff4dd'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#3a2010'; c.stroke(); if (G.hist[i] !== undefined) K.text(c, String(G.hist[i]), x, y, 16, G.hist[i] === 'X' ? '#ff4f86' : '#fff'); }
};
K.start({
  id: 'mouton', key: 'lf_mouton', title: { fr: 'Mouton|Bowling', en: 'Sheep|Bowling' }, colors: { bg: '#3a2a4a', ac: '#ff6aa8', ac2: '#ffffff' },
  sub: { fr: 'Le mouton est d’accord. Enfin, on pense.', en: 'The sheep agreed. We think.' },
  how: { fr: 'Pose le doigt sur la piste et glisse vite vers le haut pour lancer le mouton (la direction compte !). 10 lancers, renverse un max de quilles. Le vent 🌬️ dévie le mouton : vise en conséquence ! Attention à la boue, à la vache et à l’aspirateur fou.', en: 'Put your finger on the lane and swipe up fast to roll the sheep (direction matters!). 10 throws, knock down as many pins as you can. Wind 🌬️ pushes the sheep: aim accordingly! Watch out for mud, the cow and the crazy vacuum.' },
  hint: { fr: 'Glisse vers le haut !', en: 'Swipe up!' },
  revive: false, coinRate: 0.01, skins: SKINS, game: G,
});
})();
