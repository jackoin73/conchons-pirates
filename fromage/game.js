// Fromage Fou : une meule de fromage dévale la montagne sur 3 couloirs. Toucher gauche/droite = changer de couloir.
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'comte', icon: '🧀', name: { fr: 'Meule de comté', en: 'Comté wheel' }, price: 0, c: '#ffd84a', d: '#d8a820', rind: '#c8862a' },
  { id: 'emmental', icon: '🕳️', name: { fr: 'Emmental à trous', en: 'Holey Swiss' }, price: 150, c: '#fff0a0', d: '#e8d060', rind: '#d8b850', holes: true },
  { id: 'edam', icon: '🔴', name: { fr: 'Boule d’édam', en: 'Edam ball' }, price: 400, c: '#ffcf5a', d: '#e8a820', rind: '#d8302a' },
  { id: 'bleu', icon: '💙', name: { fr: 'Bleu qui pue', en: 'Stinky blue' }, price: 900, c: '#f0f0e0', d: '#5a7ad8', rind: '#a8a890', stink: true },
  { id: 'raclette', icon: '🔥', name: { fr: 'Raclette fondante', en: 'Melting raclette' }, price: 2000, c: '#ffc83a', d: '#ff8a2a', rind: '#a86a2a', drip: true },
  { id: 'or', icon: '👑', name: { fr: 'Fromage des dieux', en: 'Cheese of the gods' }, price: 5000, c: '#ffe680', d: '#ffb800', rind: '#c9a020', shine: true },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const LANES = [110, 200, 290], CY = 560;
// obstacles : emoji, taille, effet ('hit' fait perdre un morceau, 'crush' = bonus, 'eat' = souris, 'grow' = morceau, 'ramp', 'coin')
const THINGS = [
  { e: '🪨', s: 44, fx: 'hit', w: 10 }, { e: '🌲', s: 54, fx: 'hit', w: 8 }, { e: '🐄', s: 52, fx: 'hit', w: 6, walk: 1 },
  { e: '🚶', s: 40, fx: 'crush', w: 9, pts: 15 }, { e: '🧘', s: 40, fx: 'crush', w: 4, pts: 25 }, { e: '⛷️', s: 44, fx: 'crush', w: 4, pts: 30, walk: 1 },
  { e: '🐭', s: 34, fx: 'eat', w: 5 }, { e: '🧀', s: 34, fx: 'grow', w: 3 }, { e: 'RAMP', s: 60, fx: 'ramp', w: 3 },
];
const G = {};
function pickThing() { const tot = THINGS.reduce((a, t) => a + t.w, 0); let r = Math.random() * tot; for (const t of THINGS) { r -= t.w; if (r <= 0) return t; } return THINGS[0]; }

G.reset = () => {
  Object.assign(G, { lane: 1, x: LANES[1], size: 3, inv: 0, air: 0, dist: 0, speed: 330, things: [], genY: -100, crushed: 0, roll: 0, flat: [], drips: [], stripe: 0 });
};
function gen() {
  const d = Math.min(1, G.dist / 25000);
  while (G.genY > -800) {
    const n = Math.random() < 0.25 + d * 0.35 ? 2 : 1, used = new Set();
    for (let i = 0; i < n; i++) {
      let l; do { l = Math.random() * 3 | 0; } while (used.has(l)); used.add(l);
      const t = pickThing();
      G.things.push({ ...t, lane: l, x: LANES[l], y: G.genY, vx: t.walk ? (Math.random() < 0.5 ? -1 : 1) * R(30, 60) : 0 });
    }
    if (Math.random() < 0.4) { const l = [0, 1, 2].find(l => !used.has(l)); if (l !== undefined) for (let k = 0; k < 4; k++) G.things.push({ e: 'COIN', s: 20, fx: 'coin', lane: l, x: LANES[l], y: G.genY - k * 40, vx: 0 }); }
    G.genY -= R(190, 280) * (1.1 - d * 0.3);
  }
}
function move(dir) { const l = K.clamp(G.lane + dir, 0, 2); if (l !== G.lane) { G.lane = l; K.snd.tone('triangle', 300, 420, 0.07, 0.1); } }
G.down = (x, y) => { G.sx = x; G.sy = y; G.moved = false; };
G.move = x => { if (!K.ptr.down || G.moved || G.sx === undefined) return; if (Math.abs(x - G.sx) > 35) { move(x > G.sx ? 1 : -1); G.moved = true; } };
G.up = x => { if (!G.moved && G.sx !== undefined) move(x < 200 ? -1 : 1); G.sx = undefined; };
G.key = (c, d) => { if (!d) return true; if (c === 'ArrowLeft' || c === 'KeyA' || c === 'KeyQ') move(-1); else if (c === 'ArrowRight' || c === 'KeyD') move(1); else return false; return true; };
const rad = () => 16 + G.size * 6;
function chunk() {
  if (G.inv > 0 || G.air > 0) return;
  G.size--; G.inv = 1.2; K.shake(12); K.snd.hit(); K.fx(G.x, CY, 18, [sk().c, sk().rind], 300, 0.8, 7);
  if (G.size <= 0) { K.over(); }
}
G.update = dt => {
  G.speed = Math.min(720, 330 + G.dist / 70);
  const dy = G.speed * dt; G.dist += dy; K.score = G.dist / 10; G.roll += dy; G.stripe = (G.stripe + dy) % 80;
  G.x += (LANES[G.lane] - G.x) * Math.min(1, dt * 14);
  if (G.inv > 0) G.inv -= dt; if (G.air > 0) G.air -= dt;
  for (const t of G.things) t.y += dy;
  G.genY += dy; gen();
  for (const t of G.things) {
    if (t.done) continue;
    if (t.vx) { t.x += t.vx * dt; if (t.x < 70 || t.x > 330) t.vx = -t.vx; }
    if (Math.abs(t.y - CY) < 30 && Math.abs(t.x - G.x) < 40) {
      if (t.fx === 'coin') { t.done = true; K.coin(1, t.x, t.y); continue; }
      if (G.air > 0 && t.fx !== 'grow') continue;
      t.done = true;
      if (t.fx === 'hit') { chunk(); t.done = false; t.y += 0; t.hit = true; }
      else if (t.fx === 'crush') { G.crushed++; K.add(t.pts * (G.size), t.x, t.y - 30); G.flat.push({ x: t.x, y: t.y, e: t.e }); K.snd.tone('square', 300, 60, 0.2, 0.2); K.snd.pop(); K.shake(4); if (G.crushed % 10 === 0) { K.banner(K.lang === 'fr' ? G.crushed + ' TOURISTES APLATIS !' : G.crushed + ' TOURISTS FLATTENED!'); Portal.happy(); } }
      else if (t.fx === 'eat') { K.pop(K.lang === 'fr' ? 'Grignoté !' : 'Nibbled!', t.x, t.y - 30, '#ff5a3a', 22); chunk(); }
      else if (t.fx === 'grow') { if (G.size < 4) { G.size++; K.snd.win(); K.pop(K.lang === 'fr' ? 'Miam !' : 'Yum!', t.x, t.y - 30, '#ffcf3f', 24); } else { K.coin(3, t.x, t.y); } }
      else if (t.fx === 'ramp') { G.air = 0.9; K.snd.jump(); K.add(10, t.x, t.y - 30); }
    }
  }
  for (const f of G.flat) f.y += dy;
  G.things = G.things.filter(t => t.y < 820 && !(t.done && !t.hit)); G.flat = G.flat.filter(f => f.y < 820);
  if (sk().drip && Math.random() < dt * 10) G.drips.push({ x: G.x + R(-10, 10), y: CY + 20 });
  for (const dr of G.drips) dr.y += dy; G.drips = G.drips.filter(d => d.y < 820);
};
G.revive = () => { G.size = 3; G.inv = 2.5; G.things = G.things.filter(t => t.y < CY - 400 || t.y > CY + 60); };
G.idle = dt => { const dy = 140 * dt; G.stripe = (G.stripe + dy) % 80; G.roll += dy; };
G.hud = () => '🧀'.repeat(Math.max(0, G.size)) + '  🚶 ' + G.crushed;
G.info = () => (K.lang === 'fr' ? `Touristes aplatis : ${G.crushed}` : `Tourists flattened: ${G.crushed}`);
G.title = () => K.pick(K.lang === 'fr' ? ['Fromage râpé !', 'Plus que des miettes !', 'Fondue ratée !'] : ['Grated cheese!', 'Just crumbs left!', 'Fondue fail!']);

function wheel(c, x, y, s) {
  const r = rad(), air = G.air > 0 ? Math.sin((0.9 - G.air) / 0.9 * Math.PI) : 0, sc = 1 + air * 0.5;
  c.save(); c.translate(x, y - air * 40); c.scale(sc, sc);
  K.ell(c, 0, r + 8 + air * 30, r * 0.9, 8, '#00000033');
  K.rr(c, -r * 0.75, -r, r * 1.5, r * 2, r * 0.6); c.fillStyle = s.rind; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a2010'; c.stroke();
  K.rr(c, -r * 0.55, -r * 0.92, r * 1.1, r * 1.84, r * 0.5); c.fillStyle = s.c; c.fill();
  c.save(); c.beginPath(); c.rect(-r * 0.55, -r * 0.92, r * 1.1, r * 1.84); c.clip();
  for (let k = -2; k < 3; k++) { const yy = ((G.roll * 0.6) % (r * 0.9)) + k * r * 0.9 - r * 0.45; c.fillStyle = s.d; c.fillRect(-r * 0.55, yy, r * 1.1, 3); if (s.holes) K.circ(c, (k % 2) * r * 0.25, yy + r * 0.3, 4, '#e8d060'); }
  c.restore();
  K.circ(c, -6, -r * 0.4, 5, '#fff', '#3a2010', 1.5); K.circ(c, 6, -r * 0.4, 5, '#fff', '#3a2010', 1.5); K.circ(c, -6, -r * 0.4, 2, '#111'); K.circ(c, 6, -r * 0.4, 2, '#111');
  c.beginPath(); c.arc(0, -r * 0.1, 6, 0.2, Math.PI - 0.2); c.strokeStyle = '#3a2010'; c.lineWidth = 2; c.stroke();
  if (s.shine) { c.globalAlpha = 0.5 + 0.5 * Math.sin(K.time * 8); K.circ(c, r * 0.3, -r * 0.6, 4, '#fff'); c.globalAlpha = 1; }
  c.restore();
  if (s.stink) for (let i = 0; i < 3; i++) { const t = (K.time + i * 0.4) % 1.2; c.globalAlpha = 1 - t / 1.2; K.text(c, '~', x - 14 + i * 14, y - r - 10 - t * 40, 20, '#8ad85a'); } c.globalAlpha = 1;
}
G.draw = c => {
  const v = K.vis, s = sk();
  c.fillStyle = '#f4faff'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  c.fillStyle = '#8ad06a'; c.fillRect(50, v.y0, 300, v.y1 - v.y0);
  c.fillStyle = '#7ac05a'; for (let y = -80 + G.stripe; y < v.y1; y += 80) c.fillRect(50, y, 300, 40);
  c.strokeStyle = '#ffffff88'; c.lineWidth = 3; c.setLineDash([24, 24]); c.lineDashOffset = -G.stripe;
  for (const x of [155, 245]) { c.beginPath(); c.moveTo(x, v.y0); c.lineTo(x, v.y1); c.stroke(); } c.setLineDash([]);
  for (let y = -120 + (G.stripe * 1.5) % 120; y < v.y1; y += 120) { K.emoji(c, '🌲', 25, y, 36); K.emoji(c, '🌲', 375, y + 60, 36); K.emoji(c, '⛄', v.x0 + 30, y + 30, 24); }
  for (const dr of G.drips) K.circ(c, dr.x, dr.y, 4, s.d);
  for (const f of G.flat) { c.save(); c.translate(f.x, f.y); c.scale(1.6, 0.25); K.emoji(c, f.e, 0, 0, 40); c.restore(); }
  for (const t of G.things) {
    if (t.done && !t.hit) continue;
    if (t.fx === 'coin') K.circ(c, t.x, t.y, 10, '#ffd23f', '#3a2010', 2.5);
    else if (t.fx === 'ramp') { c.fillStyle = '#a86a3a'; c.beginPath(); c.moveTo(t.x - 34, t.y + 24); c.lineTo(t.x + 34, t.y + 24); c.lineTo(t.x + 26, t.y - 24); c.lineTo(t.x - 26, t.y - 24); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a2010'; c.stroke(); K.text(c, '▲', t.x, t.y, 22, '#ffcf3f'); }
    else K.emoji(c, t.e, t.x, t.y, t.s, t.vx ? Math.sin(K.time * 8) * 0.15 : 0);
  }
  if (!(G.inv > 0 && Math.floor(K.time * 12) % 2)) wheel(c, G.x, CY, s);
};
K.start({
  id: 'fromage', key: 'lf_fromage', title: { fr: 'Fromage|Fou', en: 'Crazy|Cheese' }, colors: { bg: '#e8f4ff', ac: '#ffb800', ac2: '#ffe680' },
  sub: { fr: 'Une meule de 80 kg s’est échappée de la fromagerie.', en: 'A 180-pound cheese wheel escaped from the dairy.' },
  how: { fr: 'Touche à gauche ou à droite (ou glisse) pour changer de couloir. Écrase les touristes 🚶, évite les rochers, les sapins et les vaches. Les souris 🐭 te grignotent, les morceaux 🧀 te font regrossir. Les tremplins font sauter !', en: 'Tap left or right (or swipe) to switch lanes. Flatten tourists 🚶, dodge rocks, trees and cows. Mice 🐭 nibble you, cheese bits 🧀 make you grow back. Ramps make you jump!' },
  hint: { fr: 'Touche à gauche / à droite !', en: 'Tap left / right!' },
  fmt: v => Math.floor(v) + ' m', coinRate: 0.05, skins: SKINS, game: G,
});
})();
