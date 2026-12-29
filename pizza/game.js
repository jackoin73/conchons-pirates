// Pizza Kamikaze : tire en arrière, relâche, la pizza vole dans la fenêtre du client. Façon fronde.
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'margherita', icon: '🍕', name: { fr: 'Margherita', en: 'Margherita' }, price: 0, top: ['#d8402a', '#fff', '#5ab04a'] },
  { id: 'pepperoni', icon: '🔴', name: { fr: 'Pepperoni', en: 'Pepperoni' }, price: 150, top: ['#b8302a', '#b8302a', '#ffcf3f'] },
  { id: 'ananas', icon: '🍍', name: { fr: 'Ananas (scandale)', en: 'Pineapple (scandal)' }, price: 400, top: ['#ffd84a', '#ff8aa0', '#ffd84a'] },
  { id: 'schtroumpf', icon: '🫐', name: { fr: 'Pizza aux myrtilles', en: 'Blueberry pizza' }, price: 900, top: ['#3a4ad8', '#8a5ae8', '#fff'] },
  { id: 'donut', icon: '🍩', name: { fr: 'Pizza-donut', en: 'Donut pizza' }, price: 2000, top: ['#ff7ac8', '#5affd8', '#ffcf3f'], hole: true },
  { id: 'or', icon: '✨', name: { fr: 'Pizza à la feuille d’or', en: 'Gold-leaf pizza' }, price: 5000, top: ['#ffd84a', '#fff6a0', '#ffb800'], gold: true },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const CLIENTS = ['👵', '👽', '🤡', '🧛', '🦖', '🧟', '🎅', '🐶', '🤠', '🧜', '👻', '🦍'];
const COLS = [85, 200, 315], ROWS = [120, 215, 310, 405], WW = 74, WH = 62;
const SX = 200, SY = 600, MAXP = 140;
const G = {};

G.reset = () => {
  G.wins = []; for (const y of ROWS) for (const x of COLS) G.wins.push({ x, y, who: null, pat: 0, max: 0, open: 0, mad: 0, happy: 0 });
  Object.assign(G, { pizzas: [], drag: null, lives: 3, combo: 0, best: 0, done: 0, spawnT: 0.6, gulls: [], gullT: 8, ready: 1 });
};
function spawn() {
  const free = G.wins.filter(w => !w.who && w.happy <= 0 && w.mad <= 0); if (!free.length) return;
  const w = K.pick(free), d = Math.min(1, K.t / 120);
  if (K.t > 15 && Math.random() < 0.18 + d * 0.1) { w.who = '😾'; w.cat = true; w.max = w.pat = R(3, 5); }
  else { w.who = K.pick(CLIENTS); w.cat = false; w.max = w.pat = R(7, 10) - d * 3.5; }
  w.open = 0; K.snd.tone('triangle', 700, 900, 0.08, 0.1);
}
function launch(dx, dy) {
  const p = Math.min(MAXP, Math.hypot(dx, dy)); if (p < 15) return;
  const k = p / Math.hypot(dx, dy);
  G.pizzas.push({ x: SX, y: SY, vx: -dx * k * 7.4, vy: -dy * k * 7.4, rot: 0 });
  G.ready = 0; K.snd.tone('sawtooth', 300, 800, 0.15, 0.12);
}
G.down = (x, y) => { if (G.ready >= 1) G.drag = { x, y }; };
G.move = () => {};
G.up = (x, y) => { if (!G.drag) return; launch(x - G.drag.x, y - G.drag.y); G.drag = null; };
G.key = () => false;
function lose(w) {
  G.lives--; G.combo = 0; K.shake(10); K.snd.hit();
  if (w) { w.mad = 1.2; K.pop(K.lang === 'fr' ? 'Trop tard !' : 'Too late!', w.x, w.y - 40, '#ff5a3a', 22); G.pizzas.push({ x: w.x, y: w.y, vx: R(-80, 80), vy: 100, rot: 0, shoe: true }); }
  if (G.lives <= 0) K.over();
}
G.update = dt => {
  G.ready = Math.min(1, G.ready + dt * 2.8);
  G.spawnT -= dt; if (G.spawnT <= 0) { spawn(); G.spawnT = Math.max(0.6, 2.2 - K.t / 50) * R(0.7, 1.2); }
  G.gullT -= dt; if (G.gullT <= 0 && K.t > 10) { const l = Math.random() < 0.5; G.gulls.push({ x: l ? -40 : 440, y: R(150, 450), vx: (l ? 1 : -1) * R(90, 150) }); G.gullT = R(5, 10); }
  for (const w of G.wins) {
    if (w.happy > 0) w.happy -= dt; if (w.mad > 0) { w.mad -= dt; if (w.mad <= 0) w.who = null; }
    if (w.who && w.mad <= 0) { w.open = Math.min(1, w.open + dt * 5); w.pat -= dt; if (w.pat <= 0) { if (w.cat) w.who = null; else lose(w); if (K.state !== 'play') return; } }
  }
  for (const gl of G.gulls) { gl.x += gl.vx * dt; gl.y += Math.sin(K.t * 4 + gl.vx) * 30 * dt; }
  G.gulls = G.gulls.filter(g => g.x > -60 && g.x < 460);
  for (const p of G.pizzas) {
    p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 12;
    if (p.shoe) { if (p.y > 760) p.dead = true; continue; }
    if (p.x < 0 || p.x > 400) { p.vx = -p.vx * 0.6; p.x = K.clamp(p.x, 0, 400); }
    for (const gl of G.gulls) if (!gl.got && Math.hypot(gl.x - p.x, gl.y - p.y) < 30) { gl.got = true; p.dead = true; K.snd.tone('square', 1200, 800, 0.2, 0.12); K.pop(K.lang === 'fr' ? 'Volée !' : 'Stolen!', p.x, p.y - 30, '#fff', 22); G.combo = 0; }
    if (p.dead) continue; // pizza volée : on passe à la suivante (break figeait toutes les autres)
    for (const w of G.wins) {
      if (!w.who || w.mad > 0 || w.open < 0.6) continue;
      if (Math.abs(p.x - w.x) < WW / 2 - 4 && Math.abs(p.y - w.y) < WH / 2 - 4) {
        p.dead = true;
        if (w.cat) { w.mad = 1; K.snd.tone('sawtooth', 900, 300, 0.3, 0.2); K.pop(K.lang === 'fr' ? 'Le chat déteste ça !' : 'The cat hates it!', w.x, w.y - 40, '#ff5a3a', 20); lose(null); }
        else {
          G.combo++; G.done++; G.best = Math.max(G.best, G.combo);
          const fast = w.pat / w.max, pts = Math.round((10 + 20 * fast) * Math.min(5, G.combo));
          K.add(pts, w.x, w.y - 40); K.snd.win(); w.who = null; w.happy = 0.8; K.fx(w.x, w.y, 14, sk().top, 200, 0.6, 5);
          if (fast > 0.6) K.coin(2, w.x, w.y); else K.coin(1);
          if (G.combo >= 3) K.pop('x' + Math.min(5, G.combo), w.x + 30, w.y - 60, '#ffcf3f', 24);
          if (G.combo === 10) { K.banner(K.lang === 'fr' ? 'LIVREUR DE LÉGENDE !' : 'LEGENDARY COURIER!'); Portal.happy(); }
        }
        break;
      }
    }
    if (p.y > 760) { p.dead = true; G.combo = 0; K.snd.tone('triangle', 300, 120, 0.25, 0.12); }
  }
  G.pizzas = G.pizzas.filter(p => !p.dead);
};
G.revive = () => { G.lives = 2; for (const w of G.wins) { if (w.who) w.pat = w.max; } };
G.idle = () => {};
G.hud = () => '❤️'.repeat(Math.max(0, G.lives)) + (G.combo > 1 ? '  x' + Math.min(5, G.combo) : '');
G.info = () => (K.lang === 'fr' ? `Pizzas livrées : ${G.done} · Meilleure série : ${G.best}` : `Pizzas delivered: ${G.done} · Best streak: ${G.best}`);
G.title = () => K.pick(K.lang === 'fr' ? ['Viré !', 'Pizza froide !', 'Clients furieux !'] : ['Fired!', 'Cold pizza!', 'Angry customers!']);

function pizza(c, x, y, rot, s, r = 16) {
  c.save(); c.translate(x, y); c.rotate(rot);
  K.circ(c, 0, 0, r, '#e8b060', '#3a2010', 2.5); K.circ(c, 0, 0, r * 0.8, '#ffcf5a');
  for (let i = 0; i < 5; i++) { const a = i * 1.26; K.circ(c, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.16, s.top[i % 3]); }
  if (s.hole) K.circ(c, 0, 0, r * 0.25, '#ff9a5a');
  if (s.gold) { c.globalAlpha = 0.4 + 0.4 * Math.sin(K.time * 8); K.circ(c, -r * 0.3, -r * 0.3, 3, '#fff'); c.globalAlpha = 1; }
  c.restore();
}
G.draw = c => {
  const v = K.vis, s = sk();
  const g = c.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#ffb07a'); g.addColorStop(1, '#ffe0a0'); c.fillStyle = g; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  // immeubles voisins
  c.fillStyle = '#d89a7a'; c.fillRect(v.x0, 140, 30 - v.x0, 600); c.fillRect(370, 180, v.x1 - 370, 600);
  // immeuble principal
  c.fillStyle = '#c8604a'; c.fillRect(25, 60, 350, 470); c.strokeStyle = '#3a2010'; c.lineWidth = 4; c.strokeRect(25, 60, 350, 470);
  c.fillStyle = '#8a3a2a'; c.fillRect(15, 50, 370, 16);
  K.text(c, 'PIZZA ?', 200, 37, 22, '#ffcf3f');
  for (const w of G.wins) {
    const x = w.x - WW / 2, y = w.y - WH / 2;
    c.fillStyle = '#3a2a4a'; c.fillRect(x, y, WW, WH);
    if (w.who) {
      const bob = Math.sin(K.time * 6 + w.x) * 2;
      K.emoji(c, w.mad > 0 ? '😡' : w.who, w.x, w.y + 6 + bob - (1 - w.open) * 40, 40);
      if (w.mad <= 0) { // patience
        const f = Math.max(0, w.pat / w.max);
        c.fillStyle = '#3a2010'; c.fillRect(x + 6, y - 12, WW - 12, 8); c.fillStyle = w.cat ? '#aaa' : f > 0.5 ? '#5ad16a' : f > 0.25 ? '#ffcf3f' : '#ff4a3a'; c.fillRect(x + 7, y - 11, (WW - 14) * f, 6);
        if (!w.cat) K.emoji(c, '🍕', x + WW - 6, y + 8, 16); else K.emoji(c, '🚫', x + WW - 6, y + 8, 16);
      }
    } else if (w.happy > 0) K.emoji(c, '😋', w.x, w.y + 6, 40 * w.happy);
    // volets
    const sh = w.who ? 1 - w.open : 1;
    c.fillStyle = '#5a9a6a'; c.fillRect(x, y, WW / 2 * sh, WH); c.fillRect(x + WW - WW / 2 * sh, y, WW / 2 * sh, WH);
    c.strokeStyle = '#3a2010'; c.lineWidth = 3; c.strokeRect(x, y, WW, WH);
    c.fillStyle = '#8a3a2a'; c.fillRect(x - 6, y + WH, WW + 12, 7);
  }
  for (const gl of G.gulls) K.emoji(c, gl.got ? '😋' : '🕊️', gl.x, gl.y, 34, 0);
  // rue
  c.fillStyle = '#6a6a7a'; c.fillRect(v.x0, 530, v.x1 - v.x0, v.y1); c.fillStyle = '#fff'; for (let x = v.x0; x < v.x1; x += 60) c.fillRect(x, 640, 30, 5);
  // le livreur (cochon en scooter)
  c.fillStyle = '#e84a3a'; K.rr(c, SX - 60, SY + 30, 120, 34, 14); c.fill(); c.lineWidth = 3; c.strokeStyle = '#3a2010'; c.stroke();
  K.circ(c, SX - 40, SY + 70, 16, '#333', '#111', 3); K.circ(c, SX + 40, SY + 70, 16, '#333', '#111', 3);
  K.pig(c, SX, SY + 10, 26, { hat: '🧢', crazy: G.combo >= 5 });
  c.strokeStyle = '#3a2010'; c.lineWidth = 5; c.beginPath(); c.moveTo(SX - 30, SY - 10); c.lineTo(SX - 30, SY - 40); c.moveTo(SX + 30, SY - 10); c.lineTo(SX + 30, SY - 40); c.stroke();
  // trajectoire
  if (G.drag && K.ptr.down) {
    const dx = K.ptr.x - G.drag.x, dy = K.ptr.y - G.drag.y, m = Math.hypot(dx, dy) || 1, p = Math.min(MAXP, m), k = p / m;
    let x = SX, y = SY, vx = -dx * k * 7.4, vy = -dy * k * 7.4;
    c.fillStyle = '#fff';
    for (let i = 0; i < 20; i++) { for (let j = 0; j < 3; j++) { vy += 900 * 0.016; x += vx * 0.016; y += vy * 0.016; } c.globalAlpha = 1 - i / 20; c.beginPath(); c.arc(x, y, 4, 0, 6.283); c.fill(); }
    c.globalAlpha = 1;
    c.strokeStyle = '#3a2010'; c.lineWidth = 5; c.beginPath(); c.moveTo(SX - 30, SY - 10); c.lineTo(SX + dx * k * 0.6, SY + dy * k * 0.6); c.lineTo(SX + 30, SY - 10); c.stroke();
    pizza(c, SX + dx * k * 0.6, SY + dy * k * 0.6, 0, s);
  }
  if (!G.drag && G.ready >= 1) pizza(c, SX, SY - 34, 0, s);
  for (const p of G.pizzas) { if (p.shoe) K.emoji(c, '👞', p.x, p.y, 30, p.rot); else pizza(c, p.x, p.y, p.rot, s); }
};
K.start({
  id: 'pizza', key: 'lf_pizza', title: { fr: 'Pizza|Kamikaze', en: 'Kamikaze|Pizza' }, colors: { bg: '#ff9a5a', ac: '#e84a3a', ac2: '#ffcf3f' },
  sub: { fr: 'Livraison en 2 secondes. Par la fenêtre.', en: 'Delivery in 2 seconds. Through the window.' },
  how: { fr: 'Tire en arrière et relâche pour lancer la pizza dans la fenêtre des clients avant qu’ils perdent patience. Ne vise pas le chat 😾 et méfie-toi des mouettes ! 3 clients fâchés = viré.', en: 'Pull back and release to throw the pizza into customers’ windows before they lose patience. Don’t hit the cat 😾 and watch out for seagulls! 3 angry customers = fired.' },
  hint: { fr: 'Tire en arrière, puis lâche !', en: 'Pull back, then let go!' },
  coinRate: 0.02, skins: SKINS, game: G,
});
})();
