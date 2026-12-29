// Pas Touche au Gâteau : des mains surgissent pour voler le gâteau. Tape-les ! Mais jamais la main de mamie.
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'anniv', icon: '🎂', name: { fr: 'Gâteau d’anniversaire', en: 'Birthday cake' }, price: 0, c: '#ffb0d0', top: '#fff4f8', fruit: '🍓' },
  { id: 'choco', icon: '🍫', name: { fr: 'Forêt-noire', en: 'Black Forest' }, price: 150, c: '#7a4a2a', top: '#5a3018', fruit: '🍒' },
  { id: 'citron', icon: '🍋', name: { fr: 'Tarte au citron', en: 'Lemon tart' }, price: 400, c: '#ffe680', top: '#fff8c8', fruit: '🍋' },
  { id: 'pizza', icon: '🍕', name: { fr: 'Gâteau-pizza (beurk)', en: 'Pizza cake (yuck)' }, price: 900, c: '#e8b060', top: '#d8402a', fruit: '🧀' },
  { id: 'arc', icon: '🌈', name: { fr: 'Gâteau licorne', en: 'Unicorn cake' }, price: 2000, c: null, top: '#ffffff', fruit: '🦄' },
  { id: 'or', icon: '👑', name: { fr: 'Pièce montée en or', en: 'Golden tiered cake' }, price: 5000, c: '#ffd84a', top: '#fff4c0', fruit: '💎' },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const CX = 200, CY = 370, CR = 78, SLICES = 8;
// types de mains : emoji, vitesse (s pour atteindre), pv, manche, points, rôle
const TYPES = {
  hand: { e: ['🤚', '🤚🏻', '🤚🏽', '🤚🏿'], t: 2.2, hp: 1, sleeve: ['#3a8ad8', '#5ab04a', '#e85a4a', '#8a5ad8'], pts: 10 },
  paw: { e: ['🐾'], t: 1.3, hp: 1, sleeve: ['#e8a040'], pts: 20 },
  fork: { e: ['🍴'], t: 2.6, hp: 2, sleeve: ['#5a5a6a'], pts: 25 },
  mamie: { e: ['🤚🏻'], t: 2.4, hp: 1, sleeve: ['#ff9ac8'], pts: 0, mamie: true },
  tongue: { e: ['👅'], t: 1.8, hp: 1, sleeve: ['#ff6a8a'], pts: 15, dog: true },
};
const G = {};

G.reset = () => { Object.assign(G, { hands: [], slices: SLICES, spawnT: 1, slaps: 0, combo: 0, comboT: 0, best: 0, marks: [], miss: [] }); };
function spawn() {
  const d = Math.min(1, K.t / 100), r = Math.random();
  let ty = 'hand';
  if (K.t > 10 && r < 0.15 + d * 0.1) ty = 'mamie'; else if (K.t > 6 && r < 0.3 + d * 0.1) ty = 'paw'; else if (K.t > 18 && r < 0.42) ty = 'fork'; else if (K.t > 28 && r < 0.5) ty = 'tongue';
  const T = TYPES[ty], a = R(0, Math.PI * 2), far = 420;
  const sx = K.clamp(CX + Math.cos(a) * far, -20, 420), sy = K.clamp(CY + Math.sin(a) * far, 60, 760);
  const i = Math.random() * T.e.length | 0;
  G.hands.push({ ty, ...T, e: T.e[i], sleeve: T.sleeve[i % T.sleeve.length], sx, sy, p: 0, speed: 1 / (T.t * (1.1 - d * 0.45)), back: 0, hpLeft: T.hp, wob: R(0, 6) });
}
const tip = h => { const ex = CX + (h.sx - CX) / Math.hypot(h.sx - CX, h.sy - CY) * (CR + 10), ey = CY + (h.sy - CY) / Math.hypot(h.sx - CX, h.sy - CY) * (CR + 10); const f = h.back > 0 ? Math.max(0, h.p - h.back * 3) : h.p; return { x: h.sx + (ex - h.sx) * f, y: h.sy + (ey - h.sy) * f, f }; };
function lose(txt, x, y) {
  G.slices--; K.shake(10); G.combo = 0; K.snd.tone('sawtooth', 300, 120, 0.35, 0.2);
  K.pop(txt, x, y, '#ff5a3a', 26); K.fx(CX, CY, 14, [sk().c || '#ff9ad8', '#fff'], 200, 0.7, 6);
  if (G.slices <= 0) K.over();
}
G.down = (x, y) => {
  let best = null, bd = 46;
  for (const h of G.hands) { if (h.back > 0 || h.gone) continue; const t = tip(h), d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; best = h; } }
  if (!best) { G.miss.push({ x, y, life: 0.3 }); K.snd.hiss(0.06, 0.15, 1500); return; }
  const t = tip(best);
  K.snd.hiss(0.1, 0.9, 3000, 0, 'highpass'); K.snd.tone('square', 220, 90, 0.08, 0.3); K.shake(4);
  G.marks.push({ x: t.x, y: t.y, life: 0.5 });
  if (best.mamie) { best.back = 0.01; K.banner(K.lang === 'fr' ? 'MAMIE ?!' : 'GRANDMA?!', K.lang === 'fr' ? 'On ne tape pas mamie !' : 'Never slap Grandma!'); lose(K.lang === 'fr' ? 'Aïe !' : 'Ouch!', t.x, t.y - 30); return; }
  best.hpLeft--;
  if (best.hpLeft > 0) { best.p = Math.max(0, best.p - 0.25); K.pop('!', t.x, t.y - 30, '#fff', 30); return; }
  best.back = 0.01; G.slaps++; G.combo++; G.comboT = 1.2; G.best = Math.max(G.best, G.combo);
  const m = Math.min(5, 1 + Math.floor(G.combo / 5)); K.add(best.pts * m, t.x, t.y - 30);
  if (best.dog) K.snd.tone('square', 700, 500, 0.15, 0.15);
  if (G.combo % 10 === 0) { K.coin(2, t.x, t.y); K.banner(G.combo + (K.lang === 'fr' ? ' CLAQUES !' : ' SLAPS!')); if (G.combo >= 20) Portal.happy(); }
  else if (Math.random() < 0.1) K.coin(1, t.x, t.y);
};
G.key = () => false;
G.update = dt => {
  G.spawnT -= dt;
  if (G.spawnT <= 0) { spawn(); if (K.t > 40 && Math.random() < 0.3) spawn(); G.spawnT = Math.max(0.35, 1.3 - K.t / 60) * R(0.7, 1.3); }
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  for (const h of G.hands) {
    if (h.back > 0) { h.back += dt; if (h.back > 0.5) h.gone = true; continue; }
    h.p += h.speed * dt;
    if (h.p >= 1) {
      h.gone = true;
      if (h.mamie) { K.add(30); K.pop(K.lang === 'fr' ? 'Merci mamie ♥' : 'Thanks Grandma ♥', CX, CY - 100, '#ff9ac8', 22); K.snd.win(); }
      else { const t = tip(h); lose(K.lang === 'fr' ? 'Volé !' : 'Stolen!', t.x, t.y - 30); if (K.state !== 'play') return; }
    }
  }
  G.hands = G.hands.filter(h => !h.gone);
  for (const m of G.marks) m.life -= dt; G.marks = G.marks.filter(m => m.life > 0);
  for (const m of G.miss) m.life -= dt; G.miss = G.miss.filter(m => m.life > 0);
};
G.revive = () => { G.slices = 3; G.hands = []; G.spawnT = 1.5; };
G.idle = () => {};
G.hud = () => '🍰 ' + Math.max(0, G.slices) + '/' + SLICES + (G.combo >= 5 ? '  x' + Math.min(5, 1 + Math.floor(G.combo / 5)) : '');
G.info = () => (K.lang === 'fr' ? `Claques : ${G.slaps} · Meilleur combo : ${G.best}` : `Slaps: ${G.slaps} · Best combo: ${G.best}`);
G.title = () => K.pick(K.lang === 'fr' ? ['Plus de gâteau !', 'Ils ont tout mangé !', 'Joyeux non-anniversaire !'] : ['No cake left!', 'They ate it all!', 'Happy un-birthday!']);

G.draw = c => {
  const v = K.vis, s = sk();
  c.fillStyle = '#c8a8e8'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  // nappe à carreaux
  for (let y = Math.floor(v.y0 / 50) * 50; y < v.y1; y += 50) for (let x = Math.floor(v.x0 / 50) * 50; x < v.x1; x += 50) if (((x + y) / 50) % 2 === 0) { c.fillStyle = '#e88aa8'; c.fillRect(x, y, 50, 50); } else { c.fillStyle = '#fff0f4'; c.fillRect(x, y, 50, 50); }
  K.circ(c, CX, CY + 8, CR + 26, '#00000022'); K.circ(c, CX, CY, CR + 24, '#ffffff', '#c8c8d8', 3);  // assiette
  // le gâteau, avec les parts restantes
  const col = s.c || `hsl(${(K.time * 60) % 360},80%,75%)`;
  for (let i = 0; i < SLICES; i++) {
    if (i >= G.slices) continue;
    const a0 = -Math.PI / 2 + i * Math.PI * 2 / SLICES, a1 = a0 + Math.PI * 2 / SLICES;
    c.beginPath(); c.moveTo(CX, CY); c.arc(CX, CY, CR, a0, a1); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a2010'; c.stroke();
    c.beginPath(); c.moveTo(CX, CY); c.arc(CX, CY, CR * 0.82, a0 + 0.05, a1 - 0.05); c.closePath(); c.fillStyle = s.top; c.fill();
    const am = (a0 + a1) / 2; K.emoji(c, s.fruit, CX + Math.cos(am) * CR * 0.55, CY + Math.sin(am) * CR * 0.55, 20);
  }
  if (G.slices > 0) { K.emoji(c, '🕯️', CX, CY - 20, 34); K.circ(c, CX, CY - 46 + Math.sin(K.time * 20) * 2, 5, '#ffcf3f'); }
  // les mains
  for (const h of G.hands) {
    const t = tip(h);
    c.strokeStyle = '#3a2010'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(h.sx, h.sy); c.lineTo(t.x, t.y); c.stroke();
    c.strokeStyle = h.sleeve; c.lineWidth = 20; c.stroke();
    if (h.mamie) { for (let k = 0.2; k < 0.9; k += 0.25) K.circ(c, h.sx + (t.x - h.sx) * k, h.sy + (t.y - h.sy) * k, 4, '#fff'); K.emoji(c, '👵', h.sx + (t.x - h.sx) * 0.15, h.sy + (t.y - h.sy) * 0.15, 30); }
    const ang = Math.atan2(t.y - h.sy, t.x - h.sx) + Math.PI / 2;
    K.emoji(c, h.e, t.x, t.y, h.ty === 'fork' ? 40 : 44, ang + Math.sin(K.time * 8 + h.wob) * 0.1);
    if (h.mamie) K.emoji(c, '💍', t.x + 10, t.y + 6, 14);
    if (h.ty === 'fork' && h.hpLeft > 1) K.text(c, '×2', t.x + 22, t.y - 20, 16, '#fff');
    if (h.ty === 'tongue') K.emoji(c, '🐶', h.sx + (t.x - h.sx) * 0.15, h.sy + (t.y - h.sy) * 0.15, 36);
  }
  for (const m of G.marks) { c.globalAlpha = m.life * 2; K.text(c, K.lang === 'fr' ? 'PAF !' : 'SLAP!', m.x, m.y - 10, 30, '#ffcf3f'); K.circ(c, m.x, m.y, 36 * (1.3 - m.life), null, '#fff', 4); } c.globalAlpha = 1;
  for (const m of G.miss) { c.globalAlpha = m.life * 3; K.circ(c, m.x, m.y, 16, null, '#ffffffaa', 3); } c.globalAlpha = 1;
};
K.start({
  id: 'gateau', key: 'lf_gateau', title: { fr: 'Pas Touche|au Gâteau', en: 'Hands Off|the Cake' }, colors: { bg: '#c8a8e8', ac: '#ff6aa8', ac2: '#ffe680' },
  sub: { fr: 'C’est TON anniversaire. Personne ne touche au gâteau.', en: 'It’s YOUR birthday. Nobody touches the cake.' },
  how: { fr: 'Tape les mains qui viennent voler le gâteau. Les pattes de chat 🐾 sont rapides, les fourchettes 🍴 demandent 2 claques. Mais ne tape JAMAIS la main de mamie 👵 : elle, elle a le droit !', en: 'Slap the hands trying to steal the cake. Cat paws 🐾 are fast, forks 🍴 need 2 slaps. But NEVER slap Grandma’s hand 👵: she’s allowed!' },
  hint: { fr: 'Tape les mains voleuses !', en: 'Slap the thieving hands!' },
  coinRate: 0.03, skins: SKINS, game: G,
});
})();
