// Prout Express : un cochon qui vole en pétant. Maintenir = prout = ça monte. Les haricots rechargent le gaz.
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'rose', icon: '🐷', name: { fr: 'Cochon rose', en: 'Pink pig' }, price: 0, col: '#ffa8c0', dark: '#e06a90' },
  { id: 'casque', icon: '⛑️', name: { fr: 'Pilote prudent', en: 'Careful pilot' }, price: 150, col: '#ffa8c0', dark: '#e06a90', hat: '⛑️' },
  { id: 'zombie', icon: '🧟', name: { fr: 'Cochon zombie', en: 'Zombie pig' }, price: 400, col: '#9fd18a', dark: '#5f9a4a' },
  { id: 'licorne', icon: '🦄', name: { fr: 'Licorne à lard', en: 'Bacon unicorn' }, price: 900, col: '#e8c8ff', dark: '#b07ad8', hat: '🦄', rainbow: true },
  { id: 'roi', icon: '👑', name: { fr: 'Roi du gaz', en: 'Gas king' }, price: 2000, col: '#ffa8c0', dark: '#e06a90', hat: '👑' },
  { id: 'or', icon: '🥇', name: { fr: 'Cochon en or', en: 'Golden pig' }, price: 5000, col: '#ffd84a', dark: '#c9a020', hat: '🎩', rainbow: true },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const GY = 640, PX = 110, PR = 22;
const G = {}; window.__prout = G; // pour les tests automatiques
let hold = false, keyHold = false, nextFart = 0, cause = 'gas';

G.reset = () => {
  Object.assign(G, { y: 330, vy: 0, gas: 1, dist: 0, speed: 210, obs: [], items: [], birds: [], clouds: [], genX: 520, turbo: 0, inv: 0, beans: 0, rot: 0, bgx: 0, dead: false });
  hold = keyHold = false; cause = 'gas';
};
function gen() {
  while (G.genX < G.dist + Math.max(700, K.vis.x1 + 150)) {
    const d = Math.min(1, G.dist / 9000), gapH = 280 - 110 * d, gy = R(120 + gapH / 2, GY - 60 - gapH / 2), x = G.genX;
    G.obs.push({ x, w: 60, gy, gh: gapH });
    // dans le trou : haricots ou pièces
    if (Math.random() < 0.55) G.items.push({ ty: 'bean', x: x + 30, y: gy });
    else for (let i = 0; i < 4; i++) G.items.push({ ty: 'coin', x: x + 120 + i * 30, y: gy + Math.sin(i) * 30 });
    if (Math.random() < 0.08) G.items.push({ ty: 'chili', x: x + 150, y: R(150, 500) });
    const nx = x + R(250, 330) - d * 40;
    // oiseau : au milieu entre deux tuyaux (jamais dans un tuyau), il bat des ailes sur place
    if (d > 0.1 && Math.random() < 0.35 + d * 0.3) G.birds.push({ x: (x + 60 + nx) / 2, y: (() => { let y; do y = R(170, 490); while (Math.abs(y - gy) < 90); return y; })(), ph: R(0, 6), amp: R(15, 45) });
    G.genX = nx;
  }
}
const sx = x => x - G.dist + PX; // monde → écran
function hit(why) {
  if (G.turbo > 0 || G.inv > 0 || G.dead) return;
  cause = why;
  G.dead = true; K.snd.hit(); K.snd.oink(); K.shake(14);
  K.fx(PX, G.y, 30, ['#ffa8c0', '#fff', '#e06a90'], 420, 0.9, 6);
  K.over();
}
G.update = dt => {
  const s = sk();
  G.speed = Math.min(430, 210 + G.dist / 60);
  const sp = G.speed * (G.turbo > 0 ? 1.7 : 1);
  G.dist += sp * dt; G.bgx += sp * dt * 0.3;
  K.score = G.dist / 10;
  if (G.turbo > 0) { G.turbo -= dt; if (G.turbo <= 0) G.inv = 1; } if (G.inv > 0) G.inv -= dt;
  const on = (hold || keyHold) && (G.gas > 0 || G.turbo > 0);
  G.vy += 1150 * dt;
  if (on) {
    G.vy -= 2500 * dt; if (G.turbo <= 0) G.gas = Math.max(0, G.gas - dt * 0.2);
    if (K.time > nextFart) { nextFart = K.time + R(0.16, 0.3); K.snd.fart(R(0.15, 0.3)); }
    for (let i = 0; i < 2; i++) G.clouds.push({ x: PX - 8 + R(-6, 6), y: G.y + PR, vx: -sp * 0.6 + R(-40, 40), vy: R(60, 160), r: R(6, 12), life: 0.8, rb: s.rainbow || G.turbo > 0 });
  }
  G.vy = K.clamp(G.vy, -520, 620); G.y += G.vy * dt; G.rot = G.vy / 2000;
  if (G.y < 40) { G.y = 40; G.vy = Math.max(0, G.vy); }
  if (G.y > GY - PR) { if (G.turbo > 0 || G.inv > 0) { G.y = GY - PR; G.vy = -300; } else { G.y = GY - PR; hit(G.gas <= 0.02 ? 'gas' : 'ground'); return; } }
  for (const c of G.clouds) { c.life -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 18; }
  G.clouds = G.clouds.filter(c => c.life > 0);
  gen();
  // collisions
  for (const o of G.obs) {
    const x = sx(o.x);
    if (x + o.w > PX - PR + 8 && x < PX + PR - 8 && (G.y - PR + 8 < o.gy - o.gh / 2 || G.y + PR - 8 > o.gy + o.gh / 2)) {
      if (G.turbo > 0 && !o.broken) { o.broken = true; K.add(50, PX, G.y - 40); K.fx(x + 30, G.y, 25, ['#fff', '#c87a4a'], 400, 0.8, 6); K.snd.boom(); K.shake(8); }
      else if (!o.broken) hit('wall');
    }
  }
  for (const b of G.birds) {
    const by = b.y + Math.sin(K.t * 3 + b.ph) * b.amp;
    if (!b.dead && Math.hypot(sx(b.x) - PX, by - G.y) < PR + 10) {
      if (G.turbo > 0) { b.dead = true; K.add(30, PX, G.y - 40); K.fx(sx(b.x), by, 20, ['#888', '#fff', '#555'], 300, 0.8, 5); K.snd.pop(); } else hit('bird');
    }
  }
  for (const it of G.items) {
    if (it.dead) continue;
    if (Math.hypot(sx(it.x) - PX, it.y - G.y) < PR + 16) {
      it.dead = true;
      if (it.ty === 'coin') K.coin(1, PX, G.y);
      else if (it.ty === 'bean') { G.gas = Math.min(1, G.gas + 0.4); G.beans++; K.snd.pop(); K.pop('+GAZ', PX, G.y - 40, '#9be15d', 22); }
      else if (it.ty === 'chili') { G.turbo = 3.5; K.snd.boom(); K.banner(K.lang === 'fr' ? '🌶️ TURBO PROUT !' : '🌶️ TURBO FART!', K.lang === 'fr' ? 'Invincible !' : 'Invincible!'); Portal.happy(); }
    }
  }
  const gone = K.vis.x0 - 120; G.obs = G.obs.filter(o => sx(o.x) > gone); G.items = G.items.filter(i => sx(i.x) > gone && !i.dead); G.birds = G.birds.filter(b => sx(b.x) > gone);
};
G.deadUpdate = dt => { G.vy += 1200 * dt; G.y = Math.min(GY - PR, G.y + G.vy * dt); G.rot += dt * 8; };
G.revive = () => { G.dead = false; G.inv = 2.5; G.gas = 1; G.y = 300; G.vy = -200; G.obs = G.obs.filter(o => sx(o.x) > PX + 300); G.birds = G.birds.filter(b => sx(b.x) > PX + 300); };
G.down = () => { hold = true; };
G.up = () => { hold = false; };
G.key = (c, d) => { if (c === 'Space' || c === 'ArrowUp' || c === 'KeyW' || c === 'KeyZ') { keyHold = d; return true; } return false; };
G.hud = () => '⛽ ' + Math.round(G.gas * 100) + '%';
G.info = () => (K.lang === 'fr' ? 'Haricots mangés : ' : 'Beans eaten: ') + G.beans;
const TITLES = { gas: ['Panne de gaz !', 'Out of gas!'], ground: ['Atterrissage raté !', 'Bad landing!'], wall: ['Prout fatal !', 'Fatal fart!'], bird: ['Pigeon kamikaze !', 'Kamikaze pigeon!'] };
G.title = () => (TITLES[cause] || TITLES.gas)[K.lang === 'fr' ? 0 : 1];
G.idle = dt => { G.dist += 80 * dt; G.bgx += 24 * dt; G.y = 320 + Math.sin(K.time * 2) * 30; gen(); G.obs = G.obs.filter(o => sx(o.x) > K.vis.x0 - 120); G.items = G.items.filter(i => sx(i.x) > K.vis.x0 - 120); G.birds = G.birds.filter(b => sx(b.x) > K.vis.x0 - 120); };

function drawRoll(c, x, y) { // rouleau de papier toilette
  K.rr(c, x, y, 60, 34, 8); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a2010'; c.stroke();
  K.ell(c, x + 30, y + 17, 9, 9, '#d8c8b0', '#3a2010', 2);
}
G.draw = c => {
  const v = K.vis;
  // ciel
  const g = c.createLinearGradient(0, v.y0, 0, GY); g.addColorStop(0, G.turbo > 0 ? '#ff9a5a' : '#6fc3ff'); g.addColorStop(1, '#d4f0ff');
  c.fillStyle = g; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  // nuages de fond
  for (let i = 0; i < 8; i++) { const x = ((i * 190 - G.bgx) % 1520 + 1520) % 1520 + v.x0 - 200, y = 90 + (i * 73) % 300; K.ell(c, x, y, 60, 22, '#ffffffbb'); K.ell(c, x + 30, y - 12, 40, 20, '#ffffffbb'); }
  // sol
  c.fillStyle = '#7bc043'; c.fillRect(v.x0, GY, v.x1 - v.x0, v.y1 - GY); c.fillStyle = '#5a9a2a'; c.fillRect(v.x0, GY, v.x1 - v.x0, 10);
  for (let x = -((G.dist * 1) % 40) + v.x0 - 40; x < v.x1; x += 40) { c.fillStyle = '#6aae36'; c.fillRect(x, GY + 18, 20, 6); }
  // obstacles : saucisses en haut, papier toilette en bas
  for (const o of G.obs) {
    const x = sx(o.x); if (o.broken) continue;
    const top = o.gy - o.gh / 2, bot = o.gy + o.gh / 2;
    for (let y = top - 34; y > v.y0 - 40; y -= 34) { K.rr(c, x + 6, y, 48, 32, 15); c.fillStyle = '#c8553a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a2010'; c.stroke(); K.circ(c, x + 30, y + 2, 4, '#3a2010'); }
    for (let y = bot; y < GY; y += 34) drawRoll(c, x, y);
  }
  for (const b of G.birds) { if (b.dead) continue; const by = b.y + Math.sin(K.t * 3 + b.ph) * b.amp; K.emoji(c, '🐦', sx(b.x), by, 34, Math.sin(K.time * 10) * 0.2); }
  for (const it of G.items) {
    const x = sx(it.x), y = it.y + Math.sin(K.time * 4 + it.x) * 4;
    if (it.ty === 'coin') { K.circ(c, x, y, 10, '#ffd23f', '#3a2010', 2.5); } else K.emoji(c, it.ty === 'bean' ? '🫘' : '🌶️', x, y, 30);
  }
  // nuages de prout
  for (const cl of G.clouds) { c.globalAlpha = Math.max(0, cl.life); K.circ(c, cl.x, cl.y, cl.r, cl.rb ? `hsl(${(cl.x * 3 + K.time * 300) % 360},90%,65%)` : '#9be15d'); }
  c.globalAlpha = 1;
  // cochon
  const s = sk(); if (!(G.inv > 0 && Math.floor(K.time * 12) % 2)) {
    if (G.turbo > 0) K.circ(c, PX, G.y, PR + 10 + Math.sin(K.time * 30) * 3, '#ff6a2a55');
    K.pig(c, PX, G.y, PR, { col: s.col, dark: s.dark, hat: s.hat, rot: G.rot, crazy: hold || keyHold, look: [1, G.vy / 600] });
  }
  // jauge sur le cochon
  c.fillStyle = '#3a2010'; c.fillRect(PX - 24, G.y + PR + 8, 48, 7); c.fillStyle = G.gas > 0.25 ? '#9be15d' : '#ff5a3a'; c.fillRect(PX - 23, G.y + PR + 9, 46 * G.gas, 5);
};
K.start({
  id: 'prout', key: 'lf_prout', title: { fr: 'Prout|Express', en: 'Fart|Express' }, colors: { bg: '#8fd3ff', ac: '#7bc043', ac2: '#ffcf3f' },
  sub: { fr: 'Le seul cochon qui vole à la force de ses fesses.', en: 'The only pig that flies by the power of its butt.' },
  how: { fr: 'Maintiens l’écran pour péter et monter. Mange des haricots 🫘 pour recharger ton gaz. Le piment 🌶️ = turbo invincible !', en: 'Hold the screen to fart and go up. Eat beans 🫘 to refill your gas. Chili 🌶️ = invincible turbo!' },
  hint: { fr: 'Maintiens pour péter !', en: 'Hold to fart!' },
  fmt: v => Math.floor(v) + ' m', coinRate: 0.08, skins: SKINS, game: G,
});
})();
