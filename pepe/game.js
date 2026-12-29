// Pépé Trampoline : glisse le trampoline sous les papis et mamies qui tombent. Au centre = rebond parfait. N'en laisse tomber aucun !
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'bleu', icon: '🔵', name: { fr: 'Trampoline bleu', en: 'Blue trampoline' }, price: 0, c: '#3a8ad8', mat: '#2a2a3a' },
  { id: 'rose', icon: '🩷', name: { fr: 'Trampoline rose', en: 'Pink trampoline' }, price: 150, c: '#ff6aa8', mat: '#3a1a2a' },
  { id: 'matelas', icon: '🛏️', name: { fr: 'Vieux matelas', en: 'Old mattress' }, price: 400, c: '#e8e0c8', mat: '#c8b890', stripes: true },
  { id: 'gelee', icon: '🟩', name: { fr: 'Gelée géante', en: 'Giant jelly' }, price: 1000, c: '#5ad86a', mat: '#8af09a', jelly: true },
  { id: 'or', icon: '🏆', name: { fr: 'Trampoline en or', en: 'Golden trampoline' }, price: 4000, c: '#ffd84a', mat: '#c9a020' },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const OLD = ['👴', '👵', '🧓', '👴🏽', '👵🏿', '🧓🏻'];
const TY = 610, TW = 120, GR = 1400;
const G = {};

function addOld(x) { G.olds.push({ x: x ?? R(60, 340), y: -40, vx: R(-40, 40), vy: 0, rot: 0, vr: R(-3, 3), e: K.pick(OLD), r: 22, wait: 0 }); }
G.reset = () => {
  Object.assign(G, { tx: 200, olds: [], items: [], bounces: 0, perfect: 0, streak: 0, lives: 3, nextAt: 10, squash: 0, itemT: 3, splats: [] });
  keys = {}; // sinon une touche restée enfoncée fait glisser le trampoline au début de la partie suivante
  addOld(200);
};
G.down = x => { G.tx = K.clamp(x, TW / 2, 400 - TW / 2); };
G.move = x => { if (K.ptr.down) G.tx = K.clamp(x, TW / 2, 400 - TW / 2); };
let keys = {};
addEventListener('blur', () => { keys = {}; }); // perte de focus : on relâche tout
G.key = (c, d) => { if (c === 'ArrowLeft' || c === 'KeyA' || c === 'KeyQ') keys.l = d; else if (c === 'ArrowRight' || c === 'KeyD') keys.r = d; else return false; return true; };
G.update = dt => {
  if (keys.l) G.tx -= 520 * dt; if (keys.r) G.tx += 520 * dt; G.tx = K.clamp(G.tx, TW / 2, 400 - TW / 2);
  G.squash = Math.max(0, G.squash - dt * 5);
  G.itemT -= dt; if (G.itemT <= 0) { G.items.push({ x: R(40, 360), y: R(120, 380), e: Math.random() < 0.8 ? '🦷' : '⏸️', t: 7 }); G.itemT = R(2, 4); }
  for (const it of G.items) it.t -= dt;
  const slow = G.slow > 0 ? 0.45 : 1; if (G.slow > 0) G.slow -= dt;
  for (const o of G.olds) {
    const d = dt * slow;
    o.vy += GR * d; o.x += o.vx * d; o.y += o.vy * d; o.rot += o.vr * d;
    if (o.x < 20) { o.x = 20; o.vx = Math.abs(o.vx); } if (o.x > 380) { o.x = 380; o.vx = -Math.abs(o.vx); }
    if (o.vy > 0 && o.y + o.r >= TY && o.y + o.r < TY + 40) {
      const off = (o.x - G.tx) / (TW / 2);
      if (Math.abs(off) <= 1.08) {
        const perfect = Math.abs(off) < 0.2;
        o.y = TY - o.r; o.vy = -(perfect ? 1180 : 1020 - Math.abs(off) * 120); o.vx = off * 230 + R(-20, 20); o.vr = off * 8 + R(-2, 2);
        G.bounces++; G.squash = 1; G.streak = perfect ? G.streak + 1 : 0;
        const pts = (perfect ? 3 : 1) * G.olds.length; K.add(pts);
        if (perfect) { G.perfect++; K.pop((K.lang === 'fr' ? 'PARFAIT +' : 'PERFECT +') + pts, o.x, o.y - 40, '#ffcf3f', 22); K.snd.tone('square', 600, 1200, 0.12, 0.12); if (G.streak % 5 === 0) K.coin(2); }
        else K.snd.tone('sine', 220, 500, 0.15, 0.2);
        K.snd.tone('triangle', 900 + Math.random() * 200, 700, 0.1, 0.06, 0.05); // « youpi »
        if (G.bounces >= G.nextAt && G.olds.length < 5) { addOld(); G.nextAt += 12 + G.olds.length * 4; K.banner(K.lang === 'fr' ? 'Encore un papi !' : 'Another granddad!', K.lang === 'fr' ? 'Il y en a ' + G.olds.length : G.olds.length + ' now'); }
      }
    }
    if (o.y > TY + 60 && !o.dead) {
      o.dead = true; G.lives--; K.shake(14); K.snd.hit(); K.snd.tone('sawtooth', 400, 90, 0.5, 0.2);
      G.splats.push({ x: o.x, t: 2 }); K.fx(o.x, TY + 60, 20, ['#fff', '#c8c8c8', '#8a6a4a'], 300, 0.8, 6);
      K.pop(K.lang === 'fr' ? 'Aïe mon dos !' : 'Ouch, my back!', o.x, TY, '#ff5a3a', 22);
      if (G.lives <= 0) { K.over(); return; }
      setTimeout(() => { if (K.state === 'play' && G.olds.filter(o => !o.dead).length === 0) addOld(); }, 600);
    }
    for (const it of G.items) if (it.t > 0 && Math.hypot(it.x - o.x, it.y - o.y) < 34) {
      it.t = 0; if (it.e === '🦷') { K.coin(1, it.x, it.y); K.add(5, it.x, it.y); } else { G.slow = 3; K.banner(K.lang === 'fr' ? 'Ralenti !' : 'Slow-mo!'); K.snd.win(); }
    }
  }
  G.olds = G.olds.filter(o => !o.dead); G.items = G.items.filter(i => i.t > 0);
  for (const s of G.splats) s.t -= dt; G.splats = G.splats.filter(s => s.t > 0);
  if (G.olds.length === 0 && K.state === 'play' && !G.pending) { G.pending = true; setTimeout(() => { G.pending = false; if (K.state === 'play' && !G.olds.length) addOld(); }, 700); }
};
G.revive = () => { G.lives = 2; G.olds = []; addOld(200); };
G.idle = dt => { G.tx = 200 + Math.sin(K.time) * 60; };
G.hud = () => '🩹'.repeat(Math.max(0, G.lives)) + '  👴×' + G.olds.length;
G.info = () => (K.lang === 'fr' ? `Rebonds : ${G.bounces} · Parfaits : ${G.perfect}` : `Bounces: ${G.bounces} · Perfect: ${G.perfect}`);
G.title = () => K.pick(K.lang === 'fr' ? ['Maison de retraite fermée !', 'Le col du fémur !', 'Mamie est fâchée !'] : ['Retirement home closed!', 'Broken hip!', 'Grandma is mad!']);

G.draw = c => {
  const v = K.vis, s = sk();
  const g = c.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, G.slow > 0 ? '#c8a8ff' : '#7ad0ff'); g.addColorStop(1, '#d8f4ff'); c.fillStyle = g; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  for (let i = 0; i < 5; i++) { const x = ((i * 130 + K.time * 12) % 700) + v.x0 - 100; K.ell(c, x, 80 + i * 60, 50, 18, '#ffffffaa'); }
  // maison de retraite au fond
  c.fillStyle = '#e8c8a0'; c.fillRect(v.x0, 380, v.x1 - v.x0, 300); c.fillStyle = '#c8604a'; c.fillRect(v.x0, 370, v.x1 - v.x0, 18);
  for (let x = v.x0 + 20; x < v.x1; x += 70) { c.fillStyle = '#8ad0ff'; c.fillRect(x, 410, 36, 40); c.strokeStyle = '#3a2010'; c.lineWidth = 2; c.strokeRect(x, 410, 36, 40); }
  K.text(c, K.lang === 'fr' ? 'LES JOYEUX DENTIERS' : 'HAPPY DENTURES', 200, 395, 16, '#fff');
  c.fillStyle = '#7ac04a'; c.fillRect(v.x0, 640, v.x1 - v.x0, v.y1);
  for (const sp of G.splats) { c.globalAlpha = Math.min(1, sp.t); K.emoji(c, '🦴', sp.x, 650, 30); } c.globalAlpha = 1;
  for (const it of G.items) { c.globalAlpha = Math.min(1, it.t); K.emoji(c, it.e, it.x, it.y + Math.sin(K.time * 4 + it.x) * 5, 30); } c.globalAlpha = 1;
  // trampoline
  const x0 = G.tx - TW / 2, sq = G.squash * 14;
  c.strokeStyle = '#3a2010'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 + 10, TY + 6); c.lineTo(x0, 645); c.moveTo(x0 + TW - 10, TY + 6); c.lineTo(x0 + TW, 645); c.stroke();
  c.beginPath(); c.moveTo(x0, TY); c.quadraticCurveTo(G.tx, TY + sq * 2, x0 + TW, TY); c.lineWidth = 8; c.strokeStyle = s.mat; c.stroke();
  if (s.stripes) { c.lineWidth = 2; c.strokeStyle = '#3a8ad8'; c.stroke(); }
  K.rr(c, x0 - 6, TY - 5, 14, 12, 5); c.fillStyle = s.c; c.fill(); K.rr(c, x0 + TW - 8, TY - 5, 14, 12, 5); c.fill();
  c.fillStyle = '#ff4f86'; c.fillRect(G.tx - TW * 0.1, TY + 4 + sq, TW * 0.2, 4);
  if (s.jelly) { c.globalAlpha = 0.4; K.ell(c, G.tx, TY + 6, TW / 2, 10 + sq, s.c); c.globalAlpha = 1; }
  // grands-parents
  for (const o of G.olds) {
    const by = Math.max(0, TY - o.y); if (o.vy > 0 && by < 260) { c.globalAlpha = 0.25; K.ell(c, o.x, 642, 20 * (1 - by / 300), 5, '#000'); c.globalAlpha = 1; }
    K.emoji(c, o.e, o.x, o.y, o.r * 2.2, o.rot);
    if (o.vy < -500) K.emoji(c, '🦷', o.x + 20, o.y - 20, 14, o.rot * 2);
    if (o.y < -10) { K.text(c, '▼', o.x, 20, 22, '#ff4f86'); }
  }
};
K.start({
  id: 'pepe', key: 'lf_pepe', title: { fr: 'Pépé|Trampoline', en: 'Grandpa|Trampoline' }, colors: { bg: '#7ad0ff', ac: '#3a8ad8', ac2: '#ffcf3f' },
  sub: { fr: 'La maison de retraite a acheté un trampoline. Mauvaise idée.', en: 'The retirement home bought a trampoline. Bad idea.' },
  how: { fr: 'Glisse le doigt pour placer le trampoline sous les papis et mamies. Au centre = PARFAIT, ça monte plus haut. D’autres grands-parents arrivent : n’en laisse tomber aucun ! Le ⏸️ ralentit tout.', en: 'Slide your finger to put the trampoline under the grandparents. Center = PERFECT, higher bounce. More grandparents join: don’t drop any! ⏸️ slows everything down.' },
  hint: { fr: 'Glisse pour rattraper Pépé !', en: 'Slide to catch Grandpa!' },
  coinRate: 0.04, skins: SKINS, game: G,
});
})();
