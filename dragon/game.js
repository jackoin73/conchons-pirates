// Dragon Enrhumé : maintenir = le dragon inspire (ah… ah…), relâcher = ATCHOUM de feu là où on vise. Trop inspirer = éternuement incontrôlé.
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'vert', icon: '🐉', name: { fr: 'Dragon vert', en: 'Green dragon' }, price: 0, c: '#5ac85a', d: '#2a8a3a', fire: ['#ffcf3f', '#ff7a2a', '#ff3a2a'] },
  { id: 'rouge', icon: '🔴', name: { fr: 'Dragon rouge', en: 'Red dragon' }, price: 200, c: '#e85a4a', d: '#a02a2a', fire: ['#ffcf3f', '#ff7a2a', '#ff3a2a'] },
  { id: 'morve', icon: '🤧', name: { fr: 'Dragon très enrhumé', en: 'Very sick dragon' }, price: 500, c: '#9ad86a', d: '#5a9a3a', fire: ['#c8ff5a', '#8ae03a', '#5ab02a'] },
  { id: 'glace', icon: '🧊', name: { fr: 'Dragon de glace', en: 'Ice dragon' }, price: 1200, c: '#8ad8ff', d: '#3a8ac8', fire: ['#ffffff', '#8ae8ff', '#3ab8ff'] },
  { id: 'violet', icon: '💜', name: { fr: 'Dragon disco', en: 'Disco dragon' }, price: 2500, c: '#b07ae8', d: '#7a3ab0', fire: ['#ff5ad8', '#ffcf3f', '#5affd8'] },
  { id: 'or', icon: '👑', name: { fr: 'Dragon royal', en: 'Royal dragon' }, price: 6000, c: '#ffd84a', d: '#c9a020', fire: ['#ffffff', '#ffcf3f', '#ff7a2a'], hat: '👑' },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
// ennemis : emoji, vitesse, pv, points, taille, armure (charge min)
const FOES = [
  { e: '🤴', sp: 40, hp: 1, pts: 10, r: 18 }, { e: '🧙', sp: 34, hp: 1, pts: 15, r: 18, zig: 1 }, { e: '🏇', sp: 75, hp: 1, pts: 20, r: 20 },
  { e: '💂', sp: 30, hp: 1, pts: 30, r: 20, armor: 0.55 }, { e: '🦅', sp: 90, hp: 1, pts: 25, r: 16, zig: 1 }, { e: '🧌', sp: 22, hp: 3, pts: 80, r: 30 },
];
const MX = 200, MY = 585, LINE = 545;
const G = {};

G.reset = () => {
  Object.assign(G, { foes: [], balls: [], booms: [], charge: 0, charging: false, aim: { x: 200, y: 300 }, lives: 3, wave: 0, spawnT: 1, kills: 0, mega: 0, dizzy: 0, head: 0, best: 0, items: [], drips: [] });
};
function spawn() {
  const d = Math.min(1, K.t / 150), pool = FOES.slice(0, 2 + Math.min(4, Math.floor(K.t / 18)));
  const f = K.pick(pool);
  G.foes.push({ ...f, x: R(40, 360), y: -30, hp: f.hp, ph: R(0, 6), sp: f.sp * (1 + d * 0.8), hit: 0 });
  if (Math.random() < 0.06) G.items.push({ x: R(60, 340), y: -20, e: '🌶️' });
}
function release(x, y) {
  if (!G.charging) return;
  G.charging = false;
  const c = G.charge, wild = c >= 1.5;
  let tx = x, ty = Math.min(y, LINE - 10);
  if (wild) { tx = R(0, 400); ty = R(0, 520); G.dizzy = 0.8; K.banner(K.lang === 'fr' ? 'ATCHOUM RATÉ !' : 'WILD SNEEZE!'); }
  const mega = G.mega > 0; if (mega) G.mega--;
  const p = Math.min(1, c);
  G.balls.push({ x: MX, y: MY - 30, tx, ty, r: (30 + p * 70) * (mega ? 1.8 : 1), power: mega ? 2 : p, t: 0 });
  K.snd.hiss(0.3, 0.6, 2500, 0, 'highpass'); K.snd.tone('sawtooth', 600, 150, 0.25, 0.25);
  K.banner((K.lang === 'fr' ? 'ATCHOUM ' : 'ACHOO') + (p > 0.8 ? '!!!' : '!')); K.shake(4 + p * 8); G.head = 1;
  for (let i = 0; i < 8; i++) G.drips.push({ x: MX + R(-10, 10), y: MY - 20, vx: R(-120, 120), vy: R(-300, -100), life: 1 }); // morve
  G.charge = 0;
}
function boom(b) {
  const s = sk(); K.snd.boom(); K.shake(6 + b.r / 12);
  K.fx(b.tx, b.ty, 20 + b.r / 3, s.fire, b.r * 4, 0.7, 7, 200);
  G.booms.push({ x: b.tx, y: b.ty, r: b.r, t: 0 });
  let n = 0;
  for (const f of G.foes) {
    if (f.dead) continue;
    if (Math.hypot(f.x - b.tx, f.y - b.ty) < b.r + f.r) {
      if (f.armor && b.power < f.armor) { f.hit = 0.3; K.pop(K.lang === 'fr' ? 'Trop faible !' : 'Too weak!', f.x, f.y - 30, '#aaa', 18); K.snd.tone('square', 1200, 1100, 0.06, 0.1); continue; }
      f.hp -= b.power >= 1.5 ? 3 : 1; f.hit = 0.3;
      if (f.hp <= 0) { f.dead = true; n++; G.kills++; K.add(f.pts * n, f.x, f.y); K.fx(f.x, f.y, 12, ['#3a2010', '#888', '#ff7a2a'], 250, 0.7, 5, 400); if (Math.random() < 0.25) K.coin(1); }
    }
  }
  for (const it of G.items) if (!it.dead && Math.hypot(it.x - b.tx, it.y - b.ty) < b.r + 16) { it.dead = true; G.mega = 3; K.snd.win(); K.banner('🌶️ MEGA ATCHOUM x3'); }
  if (n >= 3) { K.pop('COMBO x' + n + ' !', b.tx, b.ty - 40, '#ffcf3f', 30); Portal.happy(); K.coin(n); }
  G.best = Math.max(G.best, n);
}
G.update = dt => {
  if (G.dizzy > 0) G.dizzy -= dt;
  if (G.charging) {
    G.charge += dt / 1.1;
    if (Math.random() < dt * 6) K.snd.tone('sine', 180 + G.charge * 300, 200 + G.charge * 320, 0.12, 0.06);
    if (G.charge > 1.8) release(G.aim.x, G.aim.y);
  }
  G.head = Math.max(0, G.head - dt * 4);
  G.spawnT -= dt; if (G.spawnT <= 0) { spawn(); G.spawnT = Math.max(0.45, 1.6 - K.t / 70) * R(0.6, 1.3); }
  for (const f of G.foes) {
    if (f.dead) continue;
    f.y += f.sp * dt; if (f.zig) f.x = K.clamp(f.x + Math.sin(K.t * 3 + f.ph) * 80 * dt, 20, 380);
    if (f.hit > 0) f.hit -= dt;
    if (f.y > LINE) {
      f.dead = true; G.lives--; K.shake(12); K.snd.hit(); K.fx(f.x, LINE + 20, 20, ['#c8553a', '#888'], 300, 0.8, 6);
      K.pop(K.lang === 'fr' ? 'Le village !' : 'The village!', f.x, LINE - 30, '#ff5a3a', 22);
      if (G.lives <= 0) { K.over(); return; }
    }
  }
  for (const it of G.items) it.y += 70 * dt;
  for (const b of G.balls) {
    b.t += dt; const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy), st = 950 * dt;
    if (d <= st) { b.done = true; boom(b); } else { b.x += dx / d * st; b.y += dy / d * st; K.fx(b.x, b.y, 2, sk().fire, 60, 0.3, 5, 0); }
  }
  for (const bm of G.booms) bm.t += dt;
  for (const dr of G.drips) { dr.life -= dt; dr.vy += 900 * dt; dr.x += dr.vx * dt; dr.y += dr.vy * dt; }
  G.foes = G.foes.filter(f => !f.dead); G.balls = G.balls.filter(b => !b.done); G.booms = G.booms.filter(b => b.t < 0.4);
  G.items = G.items.filter(i => !i.dead && i.y < LINE); G.drips = G.drips.filter(d => d.life > 0);
};
G.revive = () => { G.lives = 2; G.foes = []; G.charging = false; G.charge = 0; G.spawnT = 2; };
G.down = (x, y) => { if (G.dizzy > 0) return; G.charging = true; G.charge = 0; G.aim = { x, y }; };
G.move = (x, y) => { G.aim = { x, y }; };
G.up = (x, y) => release(x, y);
G.key = () => false;
G.idle = dt => { G.head = Math.max(0, G.head - dt * 4); };
G.hud = () => '🏠'.repeat(Math.max(0, G.lives)) + (G.mega ? ' 🌶️' + G.mega : '');
G.info = () => (K.lang === 'fr' ? `Ennemis grillés : ${G.kills} · Meilleur combo : ${G.best}` : `Foes roasted: ${G.kills} · Best combo: ${G.best}`);
G.title = () => K.pick(K.lang === 'fr' ? ['Le village est tombé !', 'Mouchoir, vite !', 'Rhume fatal !'] : ['The village fell!', 'Tissue, quick!', 'Fatal cold!']);

function dragon(c, s) {
  const ch = Math.min(1.5, G.charge), tilt = G.charging ? -ch * 0.35 : G.head * 0.4;
  const dz = G.dizzy > 0 ? Math.sin(K.time * 20) * 0.2 : 0;
  c.save(); c.translate(MX, MY + 40);
  K.ell(c, 0, 50, 90, 40, s.d, '#2a1a10', 3);                     // corps
  for (const sx of [-1, 1]) { c.save(); c.scale(sx, 1); c.beginPath(); c.moveTo(40, 20); c.lineTo(130, -30 + Math.sin(K.time * 3) * 8); c.lineTo(110, 30); c.lineTo(80, 40); c.closePath(); c.fillStyle = s.d; c.fill(); c.lineWidth = 3; c.strokeStyle = '#2a1a10'; c.stroke(); c.restore(); } // ailes
  c.rotate(tilt + dz); c.translate(0, -40);
  K.ell(c, 0, 0, 52 + ch * 6, 44 + ch * 4, s.c, '#2a1a10', 3);    // tête (gonfle en inspirant)
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 28, -34); c.lineTo(sx * 40, -64); c.lineTo(sx * 14, -40); c.closePath(); c.fillStyle = '#fff4dd'; c.fill(); c.strokeStyle = '#2a1a10'; c.lineWidth = 2.5; c.stroke(); }
  const ey = -14, sq = G.charging ? 0.3 + (1 - Math.min(1, ch)) * 0.7 : (G.dizzy > 0 ? 1 : 1);
  for (const sx of [-1, 1]) { K.ell(c, sx * 20, ey, 11, 11 * sq, '#fff', '#2a1a10', 2); if (G.dizzy > 0) K.text(c, '@', sx * 20, ey, 16, '#3a2010'); else K.circ(c, sx * 20, ey + 2 * sq, 4 * sq, '#111'); }
  K.ell(c, 0, 18, 30, 16, s.d, '#2a1a10', 2.5);                    // museau
  const nr = 5 + ch * 7; K.ell(c, -10, 14, nr * 0.7, nr, '#2a1a10'); K.ell(c, 10, 14, nr * 0.7, nr, '#2a1a10'); // narines
  K.circ(c, 0, 38 + ch * 3, 5 + ch * 4, '#9ae86a', '#5a9a3a', 1.5); // goutte au nez
  if (s.hat) K.emoji(c, s.hat, 0, -56, 30);
  c.restore();
}
G.draw = c => {
  const v = K.vis, s = sk();
  const g = c.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#5a8ad0'); g.addColorStop(0.7, '#a8d0f0'); c.fillStyle = g; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  // collines et chemin
  K.ell(c, 80, 260, 260, 120, '#8ac060'); K.ell(c, 360, 300, 260, 130, '#7ab050'); c.fillStyle = '#7ab050'; c.fillRect(v.x0, 300, v.x1 - v.x0, v.y1);
  K.emoji(c, '🏰', 200, 70, 70);
  // village
  c.fillStyle = '#5a8a3a'; c.fillRect(v.x0, LINE, v.x1 - v.x0, v.y1);
  [40, 360, 100].forEach((x, i) => K.emoji(c, i < G.lives ? '🏠' : '🔥', x, LINE + 20, 40));
  c.strokeStyle = '#ff5a3a55'; c.setLineDash([10, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(v.x0, LINE); c.lineTo(v.x1, LINE); c.stroke(); c.setLineDash([]);
  for (const it of G.items) K.emoji(c, it.e, it.x, it.y, 30, Math.sin(K.time * 5) * 0.3);
  for (const f of G.foes) {
    if (f.hit > 0) { c.globalAlpha = 0.5; }
    K.emoji(c, f.e, f.x, f.y, f.r * 2, Math.sin(K.time * 8 + f.ph) * 0.12); c.globalAlpha = 1;
    if (f.armor) K.emoji(c, '🛡️', f.x + 12, f.y + 6, 16);
    if (f.hp > 1) K.text(c, '♥'.repeat(f.hp), f.x, f.y - f.r - 8, 12, '#ff5a7a');
  }
  for (const bm of G.booms) { const k = bm.t / 0.4; c.globalAlpha = 1 - k; K.circ(c, bm.x, bm.y, bm.r * (0.6 + k * 0.6), s.fire[1]); K.circ(c, bm.x, bm.y, bm.r * (0.3 + k * 0.4), s.fire[0]); } c.globalAlpha = 1;
  for (const b of G.balls) K.circ(c, b.x, b.y, 12 + b.r / 8, s.fire[1], s.fire[2], 3);
  for (const dr of G.drips) { c.globalAlpha = dr.life; K.circ(c, dr.x, dr.y, 5, '#9ae86a'); } c.globalAlpha = 1;
  // viseur et jauge
  if (G.charging && K.state === 'play') {
    const p = Math.min(1, G.charge), r = 30 + p * 70;
    c.strokeStyle = G.charge > 1.2 ? '#ff3a2a' : '#fff'; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.arc(G.aim.x, Math.min(G.aim.y, LINE - 10), r * (G.mega ? 1.8 : 1), 0, 6.283); c.stroke(); c.setLineDash([]);
    K.text(c, G.charge > 1.2 ? (K.lang === 'fr' ? 'LÂCHE !!' : 'LET GO!!') : 'AH… '.repeat(1 + Math.floor(p * 2)) , 200, 470, 26, G.charge > 1.2 ? '#ff5a3a' : '#fff');
  }
  dragon(c, s);
};
K.start({
  id: 'dragon', key: 'lf_dragon', title: { fr: 'Dragon|Enrhumé', en: 'Sneezy|Dragon' }, colors: { bg: '#5a8ad0', ac: '#5ac85a', ac2: '#ffcf3f' },
  sub: { fr: 'Il n’a pas de mouchoir, mais il a du feu.', en: 'No tissues. Plenty of fire.' },
  how: { fr: 'Maintiens pour inspirer (ah… ah…), relâche pour un ATCHOUM de feu là où tu vises. Plus tu inspires, plus ça explose, mais trop longtemps et ça part n’importe où ! Les gardes 🛡️ demandent un gros éternuement. Le piment 🌶️ = 3 méga-atchoums.', en: 'Hold to inhale (ah… ah…), release for a fiery ACHOO where you aim. The longer you inhale, the bigger the blast, but too long and it goes anywhere! Guards 🛡️ need a big sneeze. Chili 🌶️ = 3 mega-achoos.' },
  hint: { fr: 'Maintiens sur la cible… puis lâche !', en: 'Hold on the target… then let go!' },
  coinRate: 0.03, skins: SKINS, game: G,
});
})();
