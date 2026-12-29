// Cochon Déménageur : sokoban express contre la montre. Le cochon pousse les caisses de truffes sur les flaques de boue.
// Les niveaux sont fabriqués à l'envers (on part de la solution et le cochon « tire » les caisses), donc toujours faisables.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const DIRS = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] };
const WALLS = ['🌳', '🌲', '🪨', '🌳', '🌲', '🌾'];
let G = null;

const A = Arcade.create({
  id: 'demenageur',
  title: { fr: ['Cochon', 'Déménageur'], en: ['Piggy', 'Movers'] },
  colors: { a: '#ff9a3f', b: '#7ad36a', bg: '#2a4a2a' },
  revive: (A) => { G.time = 20; A.banner('+20 s'); },
  txt: {
    fr: { sub: 'Pousse toutes les caisses sur la boue avant la fin du chrono. Attention, un cochon ne sait pas tirer !', swipe: 'Glisse le doigt ou utilise les flèches', lvl: 'Niveau',
      done: 'Livré !', fast: 'EXPRESS !', stuck: 'Caisse coincée ! Annule ↩️ ou recommence 🔄', info: l => `Niveaux réussis : ${l}` },
    en: { sub: 'Push every crate onto the mud before time runs out. Careful, pigs can\'t pull!', swipe: 'Swipe or use the arrow keys', lvl: 'Level',
      done: 'Delivered!', fast: 'EXPRESS!', stuck: 'Crate stuck! Undo ↩️ or restart 🔄', info: l => `Levels cleared: ${l}` },
  },
  ups: [
    { k: 'time', ic: '⏱️', base: 60, max: 5, name: { fr: 'Gros chrono', en: 'Big clock' }, desc: { fr: '+6 s au départ', en: '+6 s at start' } },
    { k: 'bonus', ic: '⌛', base: 80, max: 4, name: { fr: 'Sablier', en: 'Hourglass' }, desc: { fr: '+1 s par niveau réussi', en: '+1 s per level cleared' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', col: '#ffa3c0', name: { fr: 'Déménageur', en: 'Mover' } },
    { k: 'chantier', price: 300, ic: '⛑️', hat: '⛑️', col: '#ffa3c0', name: { fr: 'Chef de chantier', en: 'Foreman' } },
    { k: 'facteur', price: 700, ic: '🧢', hat: '🧢', col: '#ffb8a0', name: { fr: 'Livreur', en: 'Delivery pig' } },
    { k: 'muscle', price: 1500, ic: '💪', hat: '💪', col: '#ff8aa8', name: { fr: 'Gros bras', en: 'Muscle pig' } },
    { k: 'roi', price: 3000, ic: '👑', hat: '👑', col: '#ffd34f', name: { fr: 'Roi du carton', en: 'Box king' } },
  ],
  start(A) { G = { lvl: 0, time: 45 + A.lv('time') * 6, shown: -1 }; next(A); A.hint(A.t().swipe); G.tut = 1; },
  down(A, x, y) { G.sw = { x, y, moved: false }; },
  move(A, x, y, d) {
    const s = G.sw; if (!d || !s) return; const dx = x - s.x, dy = y - s.y;
    if (Math.hypot(dx, dy) > Math.max(26, cell() * 0.55)) { s.x = x; s.y = y; s.moved = true; step(A, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); }
  },
  up(A, x, y) { const s = G.sw; G.sw = null; if (s && !s.moved) for (const b of btns()) if (Math.hypot(x - b.x, y - b.y) < 36) b.k === 'undo' ? undo(A) : restart(A); },
  key(A, c, d) {
    if (!d) return;
    const m = { ArrowLeft: 'L', KeyA: 'L', KeyQ: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', KeyZ: 'U', ArrowDown: 'D', KeyS: 'D' }[c];
    if (m) step(A, m); else if (c === 'KeyU' || c === 'Backspace') undo(A); else if (c === 'KeyR') restart(A);
  },
  update, draw,
  idle(A, dt) { if (!G) { G = { lvl: 5, hist: [] }; Object.assign(G, gen(5)); G.dir = 1; } },
  menu(A) { G = null; },
  info: (A) => A.t().info(A.run ? A.run.score : 0),
});

// ---------- Génération à l'envers ----------
function gen(L) {
  const C = Math.min(9, 6 + (L / 5 | 0)), R = Math.min(11, 7 + (L / 3 | 0)), nb = L < 3 ? 1 : L < 8 ? 2 : L < 15 ? 3 : 4;
  let best = null;
  // on reboucle tant qu'aucun niveau valable n'a été trouvé (borné à 400 essais)
  for (let tr = 0; tr < 40 || (!best && tr < 400); tr++) {
    const wall = new Array(C * R).fill(0), dens = rnd(0.08, 0.2);
    for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (!x || !y || x === C - 1 || y === R - 1 || Math.random() < dens) wall[y * C + x] = 1;
    const free = []; wall.forEach((w, i) => !w && free.push(i)); if (free.length < nb * 3 + 6) continue;
    const tg = []; while (tg.length < nb) { const i = pick(free); if (!tg.includes(i)) tg.push(i); }
    const box = tg.slice(); let p; do p = pick(free); while (box.includes(p));
    const moved = new Set(); let pulls = 0;
    for (let k = 0; k < 120 + L * 12; k++) {
      const [dx, dy] = DIRS[pick('LRUD')], d = dy * C + dx, q = p + d;
      if (wall[q] || box.includes(q)) continue;
      const bi = box.indexOf(p - d);
      if (bi >= 0 && Math.random() < 0.75) { box[bi] = p; moved.add(bi); pulls++; }
      p = q;
    }
    if (box.some(b => tg.includes(b))) continue;
    const dist = box.reduce((s, b, i) => s + Math.abs(b % C - tg[i] % C) + Math.abs((b / C | 0) - (tg[i] / C | 0)), 0);
    const sc = dist + pulls * 0.2 + (moved.size === nb ? 5 : 0);
    if (!best || sc > best.sc) best = { C, R, wall, tg, box: box.slice(), pig: p, sc };
    if (sc > 4 + nb * 4 + L * 0.5) break;
  }
  // secours garanti : si vraiment rien n'a marché, on refait un niveau plus simple
  if (!best) return gen(Math.max(0, L - 3));
  best.start = { box: best.box.slice(), pig: best.pig };
  best.deco = best.wall.map(() => pick(WALLS));
  return best;
}

// ---------- Déroulement ----------
function next(A) {
  G.lvl++; Object.assign(G, gen(G.lvl)); G.hist = []; G.win = 0; G.lt = 0; G.anim = null; G.dir = 1;
  if (G.lvl > 1) A.banner(A.t().lvl + ' ' + G.lvl, '📦 × ' + G.box.length, 800);
}
const cell = () => G ? geo().s : 40;
function geo() {
  const top = 74, bot = A.H - 110, s = Math.floor(Math.min((A.W - 16) / G.C, (bot - top) / G.R));
  return { s, ox: (A.W - s * G.C) / 2, oy: top + (bot - top - s * G.R) / 2 };
}
const cpos = i => { const q = geo(); return [q.ox + (i % G.C + 0.5) * q.s, q.oy + ((i / G.C | 0) + 0.5) * q.s]; };
function step(A, d) {
  if (G.win) return;
  if (G.tut) { G.tut = 0; A.hint(''); }
  const [dx, dy] = DIRS[d], o = dy * G.C + dx, q = G.pig + o; if (dx) G.dir = dx;
  if (G.wall[q]) { G.bump = { dx, dy, t: 0.12 }; A.Snd.tap(); return; }
  const bi = G.box.indexOf(q);
  if (bi >= 0) {
    const r = q + o; if (G.wall[r] || G.box.includes(r)) { G.bump = { dx, dy, t: 0.12 }; A.Snd.tap(); return; }
    G.hist.push({ box: G.box.slice(), pig: G.pig });
    G.box[bi] = r; G.banim = { i: bi, from: q, t: 0 }; A.Snd.tone('triangle', 180, 120, 0.08, 0.25);
    if (G.tg.includes(r)) { const [x, y] = cpos(r); A.Snd.coin(); A.FX.burst(x, y, ['#7a4a24', '#ffe14f'], 12, 220, 0.5, 5); }
    else if (dead(r)) A.after(() => G && A.state === 'play' && dead(r) && G.box.includes(r) && A.hint(A.t().stuck), 200);
  } else { G.hist.push({ box: G.box.slice(), pig: G.pig }); A.Snd.tone('sine', 300, 260, 0.04, 0.06); }
  G.anim = { from: G.pig, t: 0 }; G.pig = q;
  if (G.box.every(b => G.tg.includes(b))) win(A);
}
// caisse coincée dans un coin (hors boue) : plus jamais déplaçable
function dead(i) {
  if (G.tg.includes(i)) return false; const w = G.wall, C = G.C;
  return (w[i - 1] || w[i + 1]) && (w[i - C] || w[i + C]);
}
function win(A) {
  const nb = G.box.length, fast = G.lt < 5 + nb * 5, g = 1 + A.lv('gold') * 0.2;
  const c = Math.round((2 + nb + (fast ? 3 : 0)) * g), bonus = 6 + nb * 2 + A.lv('bonus') + (fast ? 3 : 0);
  A.run.score++; A.run.coins += c; G.time += bonus; G.win = 1; A.hint('');
  const [x, y] = cpos(G.pig);
  setTimeout(() => { A.Snd.oink(); A.Snd.win(); A.FX.emo(x, y, '🍄', 8, 360, 1, 24); }, 150);
  A.FX.text(A.W / 2, A.H / 2 - 30, (fast ? A.t().fast : A.t().done) + ' +' + bonus + ' s', fast ? '#ffe14f' : '#fff', 30);
  A.FX.text(A.W / 2, A.H / 2 + 6, '+' + c + ' 🪙', '#ffe14f', 20);
}
function undo(A) { if (G.win || !G.hist.length) return; const h = G.hist.pop(); G.box = h.box; G.pig = h.pig; G.anim = G.banim = null; A.hint(''); A.Snd.tap(); }
function restart(A) { if (G.win || !G.hist.length) return; G.hist.push({ box: G.box.slice(), pig: G.pig }); G.box = G.start.box.slice(); G.pig = G.start.pig; G.anim = G.banim = null; A.hint(''); A.Snd.pop(); }
function btns() { const y = A.H - 56; return [{ k: 'undo', x: A.W / 2 - 70, y }, { k: 'reset', x: A.W / 2 + 70, y }]; }

function update(A, dt) {
  if (G.anim) { G.anim.t += dt / 0.09; if (G.anim.t >= 1) G.anim = null; }
  if (G.banim) { G.banim.t += dt / 0.09; if (G.banim.t >= 1) G.banim = null; }
  if (G.bump) { G.bump.t -= dt; if (G.bump.t <= 0) G.bump = null; }
  if (G.win) { G.win -= dt; if (G.win <= 0) next(A); }
  else { G.time -= dt; G.lt += dt; }
  const s = Math.max(0, Math.ceil(G.time));
  if (s !== G.shown) { G.shown = s; A.mid(s + ' s', A.t().lvl + ' ' + G.lvl); if (s <= 5 && s > 0) A.Snd.tone('square', 880, 880, 0.05, 0.08); }
  if (G.time <= 0) { G.time = 0; A.die(); }
}

// ---------- Dessin ----------
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
function crate(cx, x, y, s, on) {
  const h = s * 0.4; cx.fillStyle = on ? '#ffc84a' : '#c8884a'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = Math.max(2, s * 0.06);
  cx.fillRect(x - h, y - h, h * 2, h * 2); cx.strokeRect(x - h, y - h, h * 2, h * 2);
  cx.beginPath(); cx.moveTo(x - h, y - h); cx.lineTo(x + h, y + h); cx.moveTo(x + h, y - h); cx.lineTo(x - h, y + h); cx.stroke();
  cx.strokeRect(x - h * 0.75, y - h * 0.75, h * 1.5, h * 1.5);
  if (on) A.emoji(cx, '🍄', x, y, s * 0.42);
}
function draw(A, cx) {
  const W = A.W, H = A.H, gr = cx.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#2a4a2a'); gr.addColorStop(1, '#4a7a3a'); cx.fillStyle = gr; cx.fillRect(-20, -20, W + 40, H + 40);
  if (!G || !G.wall) return;
  const { s, ox, oy } = geo(), C = G.C;
  for (let i = 0; i < G.wall.length; i++) {
    const x = i % C, y = i / C | 0, X = ox + x * s, Y = oy + y * s;
    if (!G.wall[i]) { cx.fillStyle = (x + y) % 2 ? '#9ad36a' : '#8ac85a'; cx.fillRect(X, Y, s + 0.5, s + 0.5); }
  }
  for (const t of G.tg) { const [x, y] = cpos(t); cx.fillStyle = '#6a3a18'; cx.beginPath(); cx.ellipse(x, y, s * 0.42, s * 0.34, 0, 0, 6.283); cx.fill(); cx.strokeStyle = '#4a2a14'; cx.lineWidth = 2; cx.stroke(); }
  for (let i = 0; i < G.wall.length; i++) if (G.wall[i]) { const [x, y] = cpos(i); A.emoji(cx, G.deco[i], x, y, s * 0.9); }
  G.box.forEach((b, i) => {
    let p = cpos(b); if (G.banim && G.banim.i === i) p = mix(cpos(G.banim.from), p, clamp(G.banim.t, 0, 1));
    crate(cx, p[0], p[1], s, G.tg.includes(b));
  });
  let [px, py] = G.anim ? mix(cpos(G.anim.from), cpos(G.pig), clamp(G.anim.t, 0, 1)) : cpos(G.pig);
  if (G.bump) { const k = G.bump.t / 0.12; px += G.bump.dx * s * 0.15 * k; py += G.bump.dy * s * 0.15 * k; }
  const sk = A.skin();
  A.pig(cx, px, py - (G.anim ? Math.sin(G.anim.t * Math.PI) * s * 0.08 : 0), s * 0.36, { col: sk.col, hat: sk.hat, flip: G.dir < 0, face: G.win ? 'eat' : G.bump ? 'hurt' : G.banim ? 'angry' : 'happy', blink: (A.time % 3.1) < 0.12 });
  if (A.state === 'play' || A.state === 'pause' || A.state === 'revive') {
    for (const b of btns()) {
      cx.fillStyle = '#fff4dd'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4; cx.beginPath(); cx.arc(b.x, b.y, 30, 0, 6.283); cx.fill(); cx.stroke();
      A.emoji(cx, b.k === 'undo' ? '↩️' : '🔄', b.x, b.y, 28, 0, G.hist.length ? 1 : 0.35);
    }
    if (G.time < 6 && !G.win) { cx.fillStyle = `rgba(255,60,60,${0.12 + Math.sin(A.time * 10) * 0.08})`; cx.fillRect(0, 0, W, H); }
  }
  A.FX.draw(cx);
}
})();
