// Boulangerie Ninja : glisse le doigt pour trancher les viennoiseries lancées en l'air. Pas les chaussettes puantes, pas le chat !
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'blanc', icon: '⚪', name: { fr: 'Lame classique', en: 'Classic blade' }, price: 0, c: '#ffffff' },
  { id: 'farine', icon: '🌾', name: { fr: 'Nuage de farine', en: 'Flour cloud' }, price: 150, c: '#f4e8c8', flour: true },
  { id: 'feu', icon: '🔥', name: { fr: 'Lame de four', en: 'Oven blade' }, price: 500, c: '#ff8a2a' },
  { id: 'choco', icon: '🍫', name: { fr: 'Trace de chocolat', en: 'Chocolate trail' }, price: 1200, c: '#7a4a2a' },
  { id: 'arc', icon: '🌈', name: { fr: 'Lame arc-en-ciel', en: 'Rainbow blade' }, price: 2500, c: null },
  { id: 'or', icon: '👑', name: { fr: 'Rouleau d’or', en: 'Golden rolling pin' }, price: 6000, c: '#ffd84a', gold: true },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const FOOD = [['🥖', 24, 10], ['🥐', 22, 10], ['🍞', 24, 10], ['🥨', 20, 15], ['🧀', 22, 15], ['🍩', 20, 15], ['🥯', 20, 15], ['🧁', 20, 20], ['🍰', 22, 20]];
const G = {};

G.reset = () => { Object.assign(G, { items: [], halves: [], trail: [], lives: 3, sliced: 0, best: 0, wave: 1.2, frenzy: 0, splats: [], combo: 0, comboT: 0 }); };
function throwOne(kind) {
  const x = R(60, 340), tx = R(120, 280), h = R(420, 560), vy = -Math.sqrt(2 * 900 * h), t = -vy / 900;
  let e, r, pts, bad = false, cat = false, gold = false;
  if (kind === 'sock') { e = '🧦'; r = 22; pts = 0; bad = true; }
  else if (kind === 'cat') { e = '🐈'; r = 24; pts = 0; cat = true; }
  else if (kind === 'gold') { e = '🥖'; r = 26; pts = 50; gold = true; }
  else { const f = K.pick(FOOD); e = f[0]; r = f[1]; pts = f[2]; }
  G.items.push({ e, r, pts, bad, cat, gold, x, y: 730, vx: (tx - x) / t / 2, vy, rot: 0, vr: R(-4, 4) });
}
function wave() {
  const d = Math.min(1, K.t / 120), n = 1 + Math.floor(Math.random() * (2 + d * 4));
  for (let i = 0; i < n; i++) setTimeout(() => { if (K.state === 'play') throwOne('food'); }, i * R(80, 260));
  if (K.t > 8 && Math.random() < 0.3 + d * 0.3) setTimeout(() => { if (K.state === 'play') throwOne('sock'); }, R(0, 400));
  if (K.t > 25 && Math.random() < 0.08) setTimeout(() => { if (K.state === 'play') throwOne('cat'); }, R(0, 400));
  if (K.t > 15 && Math.random() < 0.05) throwOne('gold');
  K.snd.tone('sine', 200, 400, 0.12, 0.06);
}
function segHit(ax, ay, bx, by, cx, cy, r) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = K.clamp(((cx - ax) * dx + (cy - ay) * dy) / l2, 0, 1);
  return Math.hypot(ax + t * dx - cx, ay + t * dy - cy) < r;
}
function slice(it, ax, ay, bx, by) {
  it.dead = true; const ang = Math.atan2(by - ay, bx - ax), nx = -Math.sin(ang), ny = Math.cos(ang);
  for (const s of [-1, 1]) G.halves.push({ e: it.e, r: it.r, x: it.x, y: it.y, vx: it.vx + nx * s * 120, vy: it.vy + ny * s * 120 - 100, rot: it.rot, vr: s * 6, side: s, ang, life: 1.5 });
  if (it.bad) {
    G.lives--; K.shake(14); K.snd.boom(); K.fx(it.x, it.y, 30, ['#8ae05a', '#5ab03a', '#c8ff8a'], 350, 1, 8, 100);
    K.pop(K.lang === 'fr' ? 'BEURK !' : 'YUCK!', it.x, it.y - 40, '#8ae05a', 32); G.combo = 0;
    if (G.lives <= 0) K.over();
    return;
  }
  if (it.cat) { G.lives = 0; K.snd.tone('sawtooth', 1000, 300, 0.5, 0.25); K.pop(K.lang === 'fr' ? 'PAS LE CHAT !' : 'NOT THE CAT!', it.x, it.y - 40, '#ff5a3a', 30); K.over(); return; }
  G.sliced++; G.combo++; G.comboT = 0.25;
  K.add(it.pts, it.x, it.y - 30); K.snd.tone('triangle', 900 + G.combo * 80, 500, 0.08, 0.15); K.snd.hiss(0.08, 0.2, 4000, 0, 'highpass');
  K.fx(it.x, it.y, 10, ['#f4d8a8', '#c8862a', '#fff'], 220, 0.6, 4);
  G.splats.push({ x: it.x, y: it.y, life: 2 });
  if (Math.random() < 0.12) K.coin(1, it.x, it.y);
  if (it.gold) { G.frenzy = 5; K.banner(K.lang === 'fr' ? 'FRÉNÉSIE DU BOULANGER !' : 'BAKER FRENZY!'); Portal.happy(); K.snd.win(); }
}
G.down = (x, y) => { G.trail = [{ x, y, t: K.time }]; };
G.move = (x, y) => {
  if (!K.ptr.down) return;
  const last = G.trail[G.trail.length - 1]; G.trail.push({ x, y, t: K.time });
  if (!last || Math.hypot(x - last.x, y - last.y) < 2) return;
  for (const it of G.items) if (!it.dead && segHit(last.x, last.y, x, y, it.x, it.y, it.r + 4)) slice(it, last.x, last.y, x, y);
  if (Math.hypot(x - last.x, y - last.y) > 12 && Math.random() < 0.3) K.snd.hiss(0.05, 0.05, 3000, 0, 'highpass');
};
G.up = () => {};
G.key = () => false;
G.update = dt => {
  G.wave -= dt;
  if (G.frenzy > 0) { G.frenzy -= dt; if (Math.random() < dt * 9) throwOne('food'); }
  else if (G.wave <= 0) { wave(); G.wave = Math.max(0.9, 2.2 - K.t / 70); }
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) { if (G.combo >= 3) { const b = G.combo * 10; K.add(b); K.banner('COMBO x' + G.combo, '+' + b); K.coin(G.combo - 2); } G.best = Math.max(G.best, G.combo); G.combo = 0; } }
  for (const it of G.items) {
    it.vy += 900 * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
    if (!it.dead && it.vy > 0 && it.y > 760) {
      it.dead = true;
      if (!it.bad && !it.cat && G.frenzy <= 0) { G.lives--; K.snd.tone('triangle', 400, 150, 0.3, 0.2); K.pop(K.lang === 'fr' ? 'Raté !' : 'Missed!', K.clamp(it.x, 40, 360), 660, '#ff5a3a', 24); K.shake(5); if (G.lives <= 0) { K.over(); return; } }
    }
  }
  G.items = G.items.filter(i => !i.dead);
  for (const h of G.halves) { h.vy += 900 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; h.life -= dt; }
  G.halves = G.halves.filter(h => h.life > 0 && h.y < 800);
  for (const s of G.splats) s.life -= dt; G.splats = G.splats.filter(s => s.life > 0);
  G.trail = G.trail.filter(p => K.time - p.t < 0.15);
};
G.revive = () => { G.lives = 2; G.items = G.items.filter(i => !i.bad && !i.cat); };
G.idle = () => {};
G.hud = () => '🥐'.repeat(Math.max(0, G.lives)) + (G.frenzy > 0 ? '  🔥' : '');
G.info = () => (K.lang === 'fr' ? `Viennoiseries tranchées : ${G.sliced} · Meilleur combo : ${G.best}` : `Pastries sliced: ${G.sliced} · Best combo: ${G.best}`);
G.title = () => K.pick(K.lang === 'fr' ? ['Boulangerie fermée !', 'Le pain est rassis !', 'Plus de farine !'] : ['Bakery closed!', 'Stale bread!', 'Out of flour!']);

G.draw = c => {
  const v = K.vis, s = sk();
  c.fillStyle = '#f4d8a8'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  // carrelage et étagères de boulangerie (indice ramené dans 0..3 : x est négatif à gauche en paysage)
  for (let y = 0; y < 760; y += 40) for (let x = Math.floor(v.x0 / 40) * 40; x < v.x1; x += 40) if (((x + y) / 40) % 2 === 0) { c.fillStyle = '#ecd09a'; c.fillRect(x, y, 40, 40); }
  c.fillStyle = '#a86a3a'; for (const y of [140, 300]) { c.fillRect(v.x0, y, v.x1 - v.x0, 10); for (let x = v.x0 + 20; x < v.x1; x += 55) K.emoji(c, ['🥖', '🍞', '🥐', '🥨'][((x / 55 | 0) % 4 + 4) % 4], x, y - 16, 26); }
  K.text(c, K.lang === 'fr' ? 'BOULANGERIE' : 'BAKERY', 200, 60, 34, '#ff8a3a');
  c.fillStyle = '#c8862a'; c.fillRect(v.x0, 690, v.x1 - v.x0, v.y1); K.emoji(c, '🧑‍🍳', 200, 680, 60);
  if (G.frenzy > 0) { c.globalAlpha = 0.25 + 0.15 * Math.sin(K.time * 10); c.fillStyle = '#ffcf3f'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); c.globalAlpha = 1; }
  for (const sp of G.splats) { c.globalAlpha = sp.life / 4; K.circ(c, sp.x, sp.y, 18, '#fff8e8'); } c.globalAlpha = 1;
  for (const it of G.items) {
    if (it.gold) { K.circ(c, it.x, it.y, it.r + 8 + Math.sin(K.time * 12) * 3, '#ffd84a88'); }
    if (it.bad) for (let i = 0; i < 3; i++) K.text(c, '~', it.x - 10 + i * 10, it.y - it.r - 8 - ((K.time * 30 + i * 10) % 20), 16, '#8ae05a');
    K.emoji(c, it.e, it.x, it.y, it.r * 2.2, it.rot);
  }
  for (const h of G.halves) {
    c.save(); c.translate(h.x, h.y); c.rotate(h.rot); c.beginPath();
    c.rect(-h.r * 1.4, h.side < 0 ? -h.r * 1.4 : 0, h.r * 2.8, h.r * 1.4); c.clip();
    c.globalAlpha = Math.min(1, h.life * 2); K.emoji(c, h.e, 0, 0, h.r * 2.2); c.restore(); c.globalAlpha = 1;
  }
  // trace du doigt
  if (G.trail.length > 1) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 1; i < G.trail.length; i++) {
      const a = G.trail[i - 1], b = G.trail[i], f = i / G.trail.length;
      c.strokeStyle = s.c || `hsl(${(K.time * 400 + i * 30) % 360},90%,60%)`; c.lineWidth = 2 + f * 9; c.globalAlpha = f;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    c.globalAlpha = 1;
    if (s.flour && Math.random() < 0.5) { const p = G.trail[G.trail.length - 1]; K.fx(p.x, p.y, 2, '#fff', 60, 0.5, 4, 50); }
    if (s.gold) { const p = G.trail[G.trail.length - 1]; K.emoji(c, '🪵', p.x, p.y, 22, K.time * 10); }
  }
};
K.start({
  id: 'boulangerie', key: 'lf_boulangerie', title: { fr: 'Boulangerie|Ninja', en: 'Bakery|Ninja' }, colors: { bg: '#f4d8a8', ac: '#ff8a3a', ac2: '#ffe680' },
  sub: { fr: 'Le pain se coupe en plein vol. C’est la tradition.', en: 'Bread must be sliced mid-air. It’s tradition.' },
  how: { fr: 'Glisse le doigt pour trancher les baguettes, croissants et gâteaux lancés en l’air. Ne laisse rien tomber, ne tranche pas les chaussettes puantes 🧦 et JAMAIS le chat 🐈. La baguette dorée = frénésie !', en: 'Swipe to slice the baguettes, croissants and cakes flying up. Don’t let anything drop, don’t slice the smelly socks 🧦 and NEVER the cat 🐈. Golden baguette = frenzy!' },
  hint: { fr: 'Glisse pour trancher !', en: 'Swipe to slice!' },
  coinRate: 0.02, skins: SKINS, game: G,
});
})();
