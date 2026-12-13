// Banane Cosmique : une banane court dans un tunnel spatial. Toucher = inverser la gravité (sol ↔ plafond).
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'banane', icon: '🍌', name: { fr: 'Banane', en: 'Banana' }, price: 0, c: '#ffe14a', d: '#c9a400' },
  { id: 'verte', icon: '🟢', name: { fr: 'Banane pas mûre', en: 'Unripe banana' }, price: 150, c: '#a8e05a', d: '#6a9a2a' },
  { id: 'tigre', icon: '🐯', name: { fr: 'Banane tigrée', en: 'Spotty banana' }, price: 400, c: '#ffd04a', d: '#7a4a10', spots: true },
  { id: 'concombre', icon: '🥒', name: { fr: 'Concombre imposteur', en: 'Impostor cucumber' }, price: 900, c: '#3aa04a', d: '#1a6a2a', spots: true },
  { id: 'saucisse', icon: '🌭', name: { fr: 'Saucisse de l’espace', en: 'Space sausage' }, price: 2000, c: '#d86a4a', d: '#8a3a2a' },
  { id: 'or', icon: '✨', name: { fr: 'Banane en or', en: 'Golden banana' }, price: 5000, c: '#ffe680', d: '#d4a020', shine: true },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const TOP = 170, BOT = 560, PX = 110, HW = 14, HH = 24, SPK = 28;
const G = {};

G.reset = () => {
  Object.assign(G, { x: 0, y: BOT - HH, vy: 0, g: 1, ground: true, speed: 280, feats: [], items: [], genX: 700, flips: 0, inv: 0, rot: 0, trail: [], dead: false, stars: [] });
  for (let i = 0; i < 60; i++) G.stars.push({ x: R(-300, 800), y: R(-200, 900), z: R(0.1, 0.6) });
};
const solid = (side, x) => !G.feats.some(f => f.ty === 'hole' && f.side === side && x > f.x0 + 6 && x < f.x1 - 6);
function gen() {
  while (G.genX < G.x + 900) {
    const d = Math.min(1, G.x / 20000), x = G.genX, side = Math.random() < 0.5 ? 'f' : 'c', r = Math.random();
    let w;
    if (r < 0.35) { w = R(50, 110 + 80 * d); G.feats.push({ ty: 'spike', side, x0: x, x1: x + w }); }
    else if (r < 0.6) { w = R(90, 150 + 60 * d); G.feats.push({ ty: 'hole', side, x0: x, x1: x + w }); }
    else if (r < 0.78) { // pics des deux côtés en quinconce
      w = 70; G.feats.push({ ty: 'spike', side, x0: x, x1: x + 70 });
      const gap = G.speed * 0.62 + 90 + (1 - d) * 60; G.feats.push({ ty: 'spike', side: side === 'f' ? 'c' : 'f', x0: x + gap, x1: x + gap + 70 }); w = gap + 70;
    } else { // singe de l'espace qui flotte au milieu
      w = 60; G.feats.push({ ty: 'monkey', x0: x, x1: x + 50, y: (TOP + BOT) / 2, amp: R(40, 120) * d + 20, ph: R(0, 6), sp: R(1, 2.5) });
    }
    // pièces en arc : du côté opposé aux pics
    const cy = side === 'f' ? TOP + 30 : BOT - 30;
    if (Math.random() < 0.6) for (let i = 0; i < 4; i++) G.items.push({ ty: 'coin', x: x + i * 30, y: cy });
    if (Math.random() < 0.06) G.items.push({ ty: 'shield', x: x + w + 100, y: (TOP + BOT) / 2 });
    G.genX = x + w + Math.max(G.speed * 0.62 + 50, R(200, 330) * (1.1 - 0.35 * d));
  }
}
function flip() {
  if (!G.ground || G.dead) return;
  G.g = -G.g; G.ground = false; G.vy = 0; G.flips++;
  K.snd.tone('sine', G.g > 0 ? 900 : 400, G.g > 0 ? 400 : 900, 0.15, 0.15);
}
function die() {
  if (G.inv > 0 || G.dead) return;
  if (G.shield) { G.shield = false; G.inv = 1.2; K.snd.pop(); K.shake(6); K.banner(K.lang === 'fr' ? 'Bouclier cassé !' : 'Shield broken!'); return; }
  G.dead = true; K.snd.hit(); K.shake(14); K.fx(PX, G.y, 30, [sk().c, '#fff', '#fff6c8'], 400, 1, 6, 0); K.over();
}
G.update = dt => {
  G.speed = Math.min(620, 280 + G.x / 80); G.x += G.speed * dt; K.score = G.x / 10;
  if (G.inv > 0) G.inv -= dt;
  gen();
  const wasG = G.ground;
  G.vy += 2700 * G.g * dt; G.y += G.vy * dt; G.ground = false;
  const wx = G.x + PX;
  if (G.g > 0 && G.y + HH >= BOT && G.y + HH < BOT + 30 && solid('f', wx)) { G.y = BOT - HH; G.vy = 0; G.ground = true; }
  if (G.g < 0 && G.y - HH <= TOP && G.y - HH > TOP - 30 && solid('c', wx)) { G.y = TOP + HH; G.vy = 0; G.ground = true; }
  if (G.ground && !wasG) { K.snd.tone('triangle', 200, 120, 0.06, 0.12); K.fx(PX, G.g > 0 ? BOT : TOP, 6, '#a8a0d0', 120, 0.3, 3, 0); }
  if (G.y > 800 || G.y < -100) { G.shield = false; G.inv = 0; die(); return; }
  G.rot += dt * (G.ground ? 0 : 6) * G.g;
  if (G.ground) G.rot = G.g > 0 ? 0 : Math.PI;
  for (const f of G.feats) {
    if (f.ty === 'spike') {
      if (wx + HW > f.x0 + 4 && wx - HW < f.x1 - 4) {
        if (f.side === 'f' && G.y + HH > BOT - SPK + 6) die();
        if (f.side === 'c' && G.y - HH < TOP + SPK - 6) die();
      }
    } else if (f.ty === 'monkey') {
      const my = f.y + Math.sin(K.t * f.sp + f.ph) * f.amp;
      if (!f.dead && Math.abs(wx - (f.x0 + 25)) < 34 && Math.abs(G.y - my) < 40) { if (G.inv > 0) { f.dead = true; K.add(20, PX, G.y - 40); } else die(); }
    }
  }
  for (const it of G.items) {
    if (it.dead) continue;
    if (Math.abs(it.x - wx) < 26 && Math.abs(it.y - G.y) < 34) {
      it.dead = true;
      if (it.ty === 'coin') K.coin(1, PX, it.y);
      else { G.shield = true; K.snd.win(); K.banner(K.lang === 'fr' ? '🛡️ Bouclier !' : '🛡️ Shield!'); }
    }
  }
  G.trail.push({ x: G.x + PX, y: G.y }); if (G.trail.length > 14) G.trail.shift();
  G.feats = G.feats.filter(f => f.x1 > G.x - 200); G.items = G.items.filter(i => i.x > G.x - 100 && !i.dead);
};
G.deadUpdate = dt => { G.rot += dt * 10; };
G.revive = () => { G.dead = false; G.inv = 2.5; G.g = 1; G.vy = 0; G.y = BOT - HH; G.ground = true; G.feats = G.feats.filter(f => f.x1 < G.x + PX - 60 || f.x0 > G.x + PX + 500); G.feats.push({ ty: 'safe', side: 'f', x0: G.x, x1: G.x + 600 }); G.feats = G.feats.filter(f => !(f.ty === 'hole' && f.x0 < G.x + 700)); };
G.down = () => flip();
G.key = (c, d) => { if (!d) return true; if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyZ', 'KeyS'].includes(c)) { flip(); return true; } return false; };
G.idle = dt => { G.x += 120 * dt; gen(); G.feats = G.feats.filter(f => f.x1 > G.x - 200); };
G.hud = () => (G.shield ? '🛡️ ' : '') + '🔄 ' + G.flips;
G.info = () => (K.lang === 'fr' ? `Inversions de gravité : ${G.flips}` : `Gravity flips: ${G.flips}`);
G.title = () => K.pick(K.lang === 'fr' ? ['Banane écrasée !', 'Perdue dans l’espace !', 'Smoothie cosmique !'] : ['Squashed banana!', 'Lost in space!', 'Cosmic smoothie!']);

function banana(c, x, y, rot, s) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.moveTo(-6, -24); c.quadraticCurveTo(22, -6, 4, 24); c.quadraticCurveTo(-2, 26, -6, 22); c.quadraticCurveTo(6, -2, -12, -20); c.closePath();
  c.fillStyle = s.c; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a2010'; c.stroke();
  if (s.spots) for (const [a, b] of [[2, -8], [8, 4], [2, 14]]) K.circ(c, a, b, 2.5, s.d);
  if (s.shine) { c.globalAlpha = 0.5 + 0.5 * Math.sin(K.time * 8); K.circ(c, 6, -6, 3, '#fff'); c.globalAlpha = 1; }
  K.rr(c, -9, -28, 6, 6, 2); c.fillStyle = '#5a3a10'; c.fill();
  K.circ(c, 4, -6, 5, '#fff', '#3a2010', 1.5); K.circ(c, 5, -6, 2.2, '#111'); K.circ(c, 10, -2, 4, '#fff', '#3a2010', 1.5); K.circ(c, 11, -2, 2, '#111');
  c.beginPath(); c.arc(5, 6, 5, 0.3, 2.6); c.strokeStyle = '#3a2010'; c.lineWidth = 2; c.stroke();
  K.circ(c, 2, -2, 22, '#bfe8ff22', '#bfe8ff88', 2); // casque d'astronaute
  c.restore();
}
G.draw = c => {
  const v = K.vis, s = sk();
  c.fillStyle = '#120a2a'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  for (const st of G.stars) { const x = ((st.x - G.x * st.z) % 1100 + 1100) % 1100 + v.x0 - 100; K.circ(c, x, st.y, st.z * 3, '#fff'); }
  K.circ(c, 330 - (G.x * 0.02) % 600, 90, 34, '#ff8a5a'); K.ell(c, 330 - (G.x * 0.02) % 600, 90, 56, 10, null, '#ffc89a', 3, -0.3);
  // sol et plafond (avec trous)
  const segs = side => { const holes = G.feats.filter(f => f.ty === 'hole' && f.side === side).sort((a, b) => a.x0 - b.x0); const out = []; let x = G.x - 300; for (const h of holes) { if (h.x0 > x) out.push([x, h.x0]); x = Math.max(x, h.x1); } out.push([x, G.x + 2000]); return out; };
  for (const side of ['f', 'c']) for (const [a, b] of segs(side)) {
    const x0 = a - G.x, x1 = b - G.x; if (x1 < v.x0 || x0 > v.x1) continue;
    const y = side === 'f' ? BOT : v.y0, h = side === 'f' ? v.y1 - BOT : TOP - v.y0;
    c.fillStyle = '#4a3a8a'; c.fillRect(x0, y, x1 - x0, h); c.fillStyle = '#7a6ad8'; c.fillRect(x0, side === 'f' ? BOT : TOP - 8, x1 - x0, 8);
    c.strokeStyle = '#1a1040'; c.lineWidth = 3; c.strokeRect(x0, y, x1 - x0, h);
    for (let bx = Math.ceil(a / 60) * 60; bx < b; bx += 60) { const px = bx - G.x; K.circ(c, px, side === 'f' ? BOT + 30 : TOP - 30, 4, (Math.floor(bx / 60 + K.time * 3) % 3) ? '#2a1a5a' : '#6affd8'); }
  }
  for (const f of G.feats) {
    if (f.ty === 'spike') {
      c.fillStyle = '#ff5a7a'; c.strokeStyle = '#3a0a1a'; c.lineWidth = 2.5;
      for (let x = f.x0; x < f.x1 - 10; x += 22) { const px = x - G.x; c.beginPath(); if (f.side === 'f') { c.moveTo(px, BOT); c.lineTo(px + 11, BOT - SPK); c.lineTo(px + 22, BOT); } else { c.moveTo(px, TOP); c.lineTo(px + 11, TOP + SPK); c.lineTo(px + 22, TOP); } c.closePath(); c.fill(); c.stroke(); }
    } else if (f.ty === 'monkey' && !f.dead) {
      const my = f.y + Math.sin(K.t * f.sp + f.ph) * f.amp, px = f.x0 + 25 - G.x;
      K.circ(c, px, my, 30, '#bfe8ff33', '#bfe8ffaa', 2); K.emoji(c, '🐒', px, my, 38, Math.sin(K.time * 3 + f.ph) * 0.4);
    }
  }
  for (const it of G.items) { const px = it.x - G.x; if (it.ty === 'coin') { K.circ(c, px, it.y, 10, '#ffd23f', '#3a2010', 2.5); } else K.emoji(c, '🛡️', px, it.y + Math.sin(K.time * 4) * 6, 32); }
  // traînée
  G.trail.forEach((p, i) => { c.globalAlpha = i / G.trail.length * 0.5; K.circ(c, p.x - G.x, p.y, 4 + i * 0.6, s.c); });
  c.globalAlpha = 1;
  if (!(G.inv > 0 && Math.floor(K.time * 12) % 2)) { if (G.shield) K.circ(c, PX, G.y, 32, '#6affd833', '#6affd8', 3); banana(c, PX, G.y, G.rot, s); }
};
K.start({
  id: 'banane', key: 'lf_banane', title: { fr: 'Banane|Cosmique', en: 'Cosmic|Banana' }, colors: { bg: '#120a2a', ac: '#ffe14a', ac2: '#6affd8' },
  sub: { fr: 'Une banane astronaute. Aucune autre explication.', en: 'An astronaut banana. No further explanation.' },
  how: { fr: 'Touche pour inverser la gravité : sol ↔ plafond. Évite les pics, les trous dans le vide et les singes de l’espace 🐒. Le bouclier 🛡️ encaisse un choc.', en: 'Tap to flip gravity: floor ↔ ceiling. Dodge spikes, holes into the void and space monkeys 🐒. The shield 🛡️ takes one hit.' },
  hint: { fr: 'Touche pour inverser la gravité !', en: 'Tap to flip gravity!' },
  fmt: v => Math.floor(v) + ' m', coinRate: 0.05, skins: SKINS, game: G,
});
})();
