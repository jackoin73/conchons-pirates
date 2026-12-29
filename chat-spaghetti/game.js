// Chat Spaghetti : maintenir = le cou du chat s'allonge comme un spaghetti ; relâcher = il bascule en pont vers le toit suivant.
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'roux', icon: '🐱', name: { fr: 'Chat roux', en: 'Ginger cat' }, price: 0, c: '#f0a040', d: '#c87020', noodle: '#ffd36a' },
  { id: 'noir', icon: '🐈‍⬛', name: { fr: 'Chat noir', en: 'Black cat' }, price: 150, c: '#3a3540', d: '#1a1520', noodle: '#ffd36a' },
  { id: 'pesto', icon: '🌿', name: { fr: 'Chat au pesto', en: 'Pesto cat' }, price: 400, c: '#f0f0f0', d: '#b0b0b0', noodle: '#8fcf4a' },
  { id: 'encre', icon: '🦑', name: { fr: 'Chat à l’encre de seiche', en: 'Squid-ink cat' }, price: 900, c: '#9a8ad8', d: '#6a5aa8', noodle: '#2a2a3a' },
  { id: 'chef', icon: '👨‍🍳', name: { fr: 'Chat chef', en: 'Chef cat' }, price: 2000, c: '#f0a040', d: '#c87020', noodle: '#ffd36a', hat: '👨‍🍳' },
  { id: 'or', icon: '👑', name: { fr: 'Chat des pâtes d’or', en: 'Golden pasta cat' }, price: 5000, c: '#ffd84a', d: '#c9a020', noodle: '#ffe9a0', hat: '👑' },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const ROOF = 470, HOME_X = 100;
const G = {};

function newRoof(after) {
  const d = Math.min(1, K.score / 40), w = R(110 - 60 * d, 140 - 70 * d), gap = R(70, 180 + 60 * d);
  const r = { x0: after.x1 + gap, w, x1: after.x1 + gap + w, h: R(0, 30) };
  r.fish = Math.random() < 0.35 && gap > 100 ? after.x1 + R(40, gap - 40) : 0;
  return r;
}
G.reset = () => {
  const a = { x0: -400, x1: 100, w: 500, h: 0 };
  Object.assign(G, { roofs: [a], cur: 0, cat: 100 - 14, cy: 0, cam: 0, len: 0, ang: 0, st: 'idle', flip: false, splat: false, perfect: 0, fish: 0, fall: 0, frot: 0, cross: 0 }); // splat remis à zéro : éclaboussure à chaque partie
  G.roofs.push(newRoof(a)); G.roofs.push(newRoof(G.roofs[1]));
};
const next = () => G.roofs[G.cur + 1], here = () => G.roofs[G.cur];
G.down = () => {
  if (G.st === 'idle') { G.st = 'grow'; G.len = 4; K.snd.tone('sine', 200, 200, 0.05, 0.01); }
  else if (G.st === 'walk') { G.flip = !G.flip; K.snd.jump(); }
};
G.up = () => { if (G.st === 'grow') { G.st = 'rot'; G.ang = 0; K.snd.tone('triangle', 600, 200, 0.3, 0.15); } };
G.key = (c, d) => { if (c !== 'Space' && c !== 'ArrowUp' && c !== 'Enter') return false; d ? G.down() : G.up(); return true; };

function land() {
  const n = next(), tip = here().x1 + G.len;
  G.ok = tip >= n.x0 && tip <= n.x1;
  G.isPerfect = G.ok && Math.abs(tip - (n.x0 + n.x1) / 2) < 7;
  G.target = G.ok ? n.x1 - 14 : tip + 10;
  G.st = 'walk'; G.flip = false;
}
G.update = dt => {
  const n = next();
  if (G.st === 'grow') {
    G.len += (300 + Math.min(200, K.score * 4)) * dt;
    if (Math.random() < dt * 8) K.snd.tone('sine', 300 + G.len, 320 + G.len, 0.05, 0.05);
    if (G.len > 640) G.up();
  } else if (G.st === 'rot') {
    G.ang = Math.min(Math.PI / 2, G.ang + dt * (3 + G.ang * 8));
    if (G.ang >= Math.PI / 2) { K.snd.tone('square', 140, 90, 0.1, 0.2); K.shake(3); land(); }
  } else if (G.st === 'walk') {
    G.cat = Math.min(G.target, G.cat + 290 * dt);
    if (G.flip && G.cat > n.x0 - 8 && G.cat < n.x1) { G.st = 'fall'; G.fall = 0; K.snd.hit(); }
    if (n.fish && !n.fishGot && G.flip && Math.abs(G.cat - n.fish) < 20) { n.fishGot = true; G.fish++; K.coin(3, G.cat - G.cam, ROOF + 30); K.pop('🐟 +3', G.cat - G.cam, ROOF + 20, '#9fe0ff', 22); }
    if (G.st === 'walk' && G.cat >= G.target) {
      if (!G.ok) { G.st = 'fall'; G.fall = 0; K.snd.tone('sawtooth', 500, 80, 0.8, 0.18); }
      else {
        const p = G.isPerfect; G.perfect = p ? G.perfect + 1 : 0;
        K.add(p ? 1 + G.perfect : 1); G.cross++;
        if (p) { K.pop((K.lang === 'fr' ? 'PARFAIT ! +' : 'PERFECT! +') + (1 + G.perfect), HOME_X + 30, ROOF - 120, '#ffcf3f', 28); K.snd.win(); if (G.perfect >= 3) Portal.happy(); }
        else K.snd.pop();
        if (G.cross % 5 === 0) K.coin(1);
        G.cur++; G.len = 0; G.ang = 0; G.st = 'scroll'; G.roofs.push(newRoof(G.roofs[G.roofs.length - 1]));
      }
    }
  } else if (G.st === 'scroll') {
    const want = here().x1 - HOME_X; G.cam += (want - G.cam) * Math.min(1, dt * 10);
    if (Math.abs(want - G.cam) < 1) { G.cam = want; G.st = 'idle'; }
  } else if (G.st === 'fall') {
    G.fall += dt; G.cy += (300 + G.fall * 1400) * dt; G.frot += dt * 10;
    if (G.cy > 280 && !G.splat) { G.splat = true; K.shake(12); K.snd.boom(); K.snd.tone('sawtooth', 700, 200, 0.4, 0.15, 0.1); K.fx(G.cat - G.cam, ROOF + 250, 25, ['#ffd36a', '#d8402a', '#888'], 350, 0.9, 6); }
    if (G.fall > 0.9) K.over();
  }
};
G.deadUpdate = () => {};
G.revive = () => { G.cat = here().x1 - 14; G.cy = 0; G.len = 0; G.ang = 0; G.st = 'idle'; G.flip = false; G.splat = false; G.frot = 0; };
G.idle = dt => { G.cam += 0; };
G.hud = () => '🐟 ' + G.fish + (G.perfect > 1 ? '  🔥x' + G.perfect : '');
G.info = () => (K.lang === 'fr' ? `Toits : ${G.cross} · Poissons : ${G.fish}` : `Roofs: ${G.cross} · Fish: ${G.fish}`);
G.title = () => K.pick(K.lang === 'fr' ? ['Dans la poubelle !', 'Spaghetti trop cuit !', 'Miaou-plouf !'] : ['Into the bin!', 'Overcooked noodle!', 'Meow-splat!']);

function cat(c, x, y, s, flip, rot, noHead) {
  c.save(); c.translate(x, y); if (flip) c.scale(1, -1); if (rot) c.rotate(rot);
  K.ell(c, 0, -14, 16, 12, s.c, '#2a1a10', 3);                 // corps
  c.strokeStyle = s.c; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -14); c.quadraticCurveTo(-30, -20, -26, -40 + Math.sin(K.time * 6) * 4); c.stroke(); // queue
  if (!noHead) head(c, 8, -30, s, 0);
  c.restore();
}
function head(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = s.c; c.strokeStyle = '#2a1a10'; c.lineWidth = 2.5;
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 12, -4); c.lineTo(sx * 9, -20); c.lineTo(sx * 2, -10); c.closePath(); c.fill(); c.stroke(); }
  K.circ(c, 0, 0, 13, s.c, '#2a1a10', 2.5);
  K.circ(c, -5, -2, 4, '#fff'); K.circ(c, 5, -2, 4, '#fff'); K.circ(c, -4, -2, 2, '#111'); K.circ(c, 6, -2, 2, '#111');
  K.circ(c, 0, 4, 2, '#ff7aa0');
  c.strokeStyle = '#2a1a10'; c.lineWidth = 1; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 4, 5); c.lineTo(sx * 18, 3); c.moveTo(sx * 4, 6); c.lineTo(sx * 18, 9); c.stroke(); }
  if (s.hat) K.emoji(c, s.hat, 0, -20, 20);
  c.restore();
}
function noodle(c, x0, y0, x1, y1, s) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return;
  c.strokeStyle = '#2a1a10'; c.lineWidth = 9; c.lineCap = 'round';
  const path = () => { c.beginPath(); c.moveTo(x0, y0); const n = Math.max(2, L / 12 | 0); for (let i = 1; i <= n; i++) { const f = i / n, w = Math.sin(f * 20 + K.time * 10) * 3 * (1 - f * 0.5); c.lineTo(x0 + (x1 - x0) * f + w * (y1 - y0) / L, y0 + (y1 - y0) * f - w * (x1 - x0) / L); } };
  path(); c.stroke(); c.strokeStyle = s.noodle; c.lineWidth = 5; path(); c.stroke();
  for (let f = 0.2; f < 0.95; f += 0.3) K.circ(c, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 3, '#d8402a'); // sauce tomate
}
G.draw = c => {
  const v = K.vis, s = sk();
  const g = c.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#1a1540'); g.addColorStop(1, '#5a3a7a');
  c.fillStyle = g; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  K.circ(c, 320, 110, 40, '#fff6c8'); K.circ(c, 305, 100, 8, '#e8dca8'); K.circ(c, 330, 125, 6, '#e8dca8');
  for (let i = 0; i < 30; i++) K.circ(c, ((i * 137 - G.cam * 0.05) % 900 + 900) % 900 + v.x0, (i * 53) % 300 + v.y0 + 10, 1.5, '#fff');
  // ville lointaine
  c.fillStyle = '#2a2050'; for (let i = -2; i < 12; i++) { const x = i * 80 - (G.cam * 0.3) % 80 + v.x0, h = 120 + (Math.abs(i * 7919 + Math.floor(G.cam * 0.3 / 80) * 31) % 120); c.fillRect(x, ROOF + 60 - h, 70, h + 400); }
  // rue
  c.fillStyle = '#1a1428'; c.fillRect(v.x0, ROOF + 250, v.x1 - v.x0, v.y1);
  // toits
  for (const r of G.roofs) {
    const x = r.x0 - G.cam; if (x > v.x1 || x + r.w < v.x0) continue;
    c.fillStyle = '#6a4a6a'; c.fillRect(x, ROOF, r.w, 400); c.fillStyle = '#4a3050'; c.fillRect(x, ROOF, r.w, 12);
    c.strokeStyle = '#2a1a10'; c.lineWidth = 3; c.strokeRect(x, ROOF, r.w, 400);
    for (let wy = ROOF + 30; wy < ROOF + 260; wy += 46) for (let wx = x + 12; wx < x + r.w - 20; wx += 30) { c.fillStyle = ((wx * 7 + wy) | 0) % 3 ? '#ffd86a' : '#3a2a4a'; c.fillRect(wx, wy, 14, 20); }
    const mid = (r.x0 + r.x1) / 2 - G.cam; c.fillStyle = '#ff4f86'; c.fillRect(mid - 6, ROOF, 12, 5);
    if (r.fish && !r.fishGot) K.emoji(c, '🐟', r.fish - G.cam, ROOF + 26 + Math.sin(K.time * 4) * 3, 24);
  }
  // poubelle en bas
  if (G.st === 'fall') K.emoji(c, '🗑️', G.cat - G.cam, ROOF + 225, 50);
  // spaghetti + chat
  const bx = here().x1 - G.cam, base = { x: bx, y: ROOF };
  let catX = G.cat - G.cam;
  if (G.st === 'grow' || G.st === 'rot') {
    const tx = bx + Math.sin(G.ang) * G.len, ty = ROOF - Math.cos(G.ang) * G.len;
    cat(c, catX, ROOF, s, false, 0, true);
    noodle(c, catX + 8, ROOF - 24, tx, ty, s); head(c, tx, ty, s, G.ang);
  } else if (G.st === 'walk' || G.st === 'scroll' || (G.st === 'fall' && G.len > 0)) {
    const tip = here().x1 + G.len - G.cam;
    if (G.len > 0 && G.st !== 'scroll') { noodle(c, catX, ROOF - 2, tip, ROOF - 2, s); }
    if (G.st === 'fall') cat(c, catX, ROOF + G.cy, s, G.flip, G.frot);
    else cat(c, catX, ROOF + (G.flip ? 2 : 0), s, G.flip, 0);
  } else cat(c, catX, ROOF + G.cy, s, false, G.frot);
  if (G.st === 'idle' && K.state === 'play' && K.t < 4) K.text(c, K.lang === 'fr' ? 'Maintiens…' : 'Hold…', bx + 40, ROOF - 120, 26, '#fff');
  void base;
};
K.start({
  id: 'chat-spaghetti', key: 'lf_chatspag', title: { fr: 'Chat|Spaghetti', en: 'Spaghetti|Cat' }, colors: { bg: '#2a2350', ac: '#ff9a3a', ac2: '#ffd36a' },
  sub: { fr: 'Un chat a mangé trop de pâtes. Son cou s’étire maintenant à l’infini.', en: 'A cat ate too much pasta. Now its neck stretches forever.' },
  how: { fr: 'Maintiens pour allonger le cou, relâche pour faire un pont jusqu’au toit suivant. Pendant la traversée, touche pour passer dessous et attraper les poissons 🐟… mais remonte avant le toit !', en: 'Hold to stretch the neck, release to bridge to the next roof. While crossing, tap to swing underneath and grab fish 🐟… but flip back before the roof!' },
  hint: { fr: 'Maintiens, puis relâche !', en: 'Hold, then release!' },
  coinRate: 0.5, skins: SKINS, game: G,
});
})();
