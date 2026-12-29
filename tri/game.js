// Tri de Cochons : puzzle de tri contre la montre. Chaque enclos contient 4 cochons ; on déplace le cochon du dessus
// sur un enclos vide ou sur un cochon de même couleur. Objectif : un enclos par couleur. Niveaux vérifiés par un solveur.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const CAP = 4;
// couleur + accessoire (pour distinguer les cochons même sans voir les couleurs)
const PIGS = [
  { col: '#ffa3c0', hat: '' }, { col: '#8a5a3a', hat: '🎩' }, { col: '#5ad1ff', hat: '🧢' }, { col: '#ffd34f', hat: '👑' },
  { col: '#7ad36a', hat: '🌵' }, { col: '#b07aff', hat: '🎀' }, { col: '#ff6b5a', hat: '🍒' }, { col: '#f4f4f4', hat: '❄️' },
  { col: '#3a3a4a', hat: '🕶️' },
];
let G = null;

const A = Arcade.create({
  id: 'tri',
  title: { fr: ['Tri de', 'Cochons'], en: ['Pig', 'Sort'] },
  colors: { a: '#ff6b9a', b: '#7ad36a', bg: '#3a2a1a' },
  revive: (A) => { G.time = 20; A.banner('+20 s'); },
  txt: {
    fr: { sub: 'Range les cochons : un enclos par couleur ! Touche un enclos puis un autre pour déplacer le cochon du dessus.', tap: 'Touche un enclos, puis un autre', lvl: 'Niveau',
      done: 'Rangé !', fast: 'ÉCLAIR !', stuck: 'Bloqué ? Annule ↩️ ou recommence 🔄', info: l => `Niveaux réussis : ${l}`, full: 'Enclos complet !' },
    en: { sub: 'Sort the pigs: one pen per color! Tap a pen, then another, to move the top pig.', tap: 'Tap a pen, then another', lvl: 'Level',
      done: 'Sorted!', fast: 'LIGHTNING!', stuck: 'Stuck? Undo ↩️ or restart 🔄', info: l => `Levels cleared: ${l}`, full: 'Pen complete!' },
  },
  ups: [
    { k: 'time', ic: '⏱️', base: 60, max: 5, name: { fr: 'Gros chrono', en: 'Big clock' }, desc: { fr: '+6 s au départ', en: '+6 s at start' } },
    { k: 'bonus', ic: '⌛', base: 80, max: 4, name: { fr: 'Sablier', en: 'Hourglass' }, desc: { fr: '+1 s par niveau réussi', en: '+1 s per level cleared' } },
    { k: 'pen', ic: '🏚️', base: 300, max: 1, name: { fr: 'Enclos en rab', en: 'Spare pen' }, desc: { fr: 'Un enclos vide de plus dans les grands niveaux', en: 'One more empty pen in big levels' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🌾', bg: ['#7cc76a', '#4a8a3a'], wood: '#a0703a', name: { fr: 'La ferme', en: 'The farm' } },
    { k: 'plage', price: 300, ic: '🏖️', bg: ['#ffe0a0', '#e8b860'], wood: '#5ab6d8', name: { fr: 'La plage', en: 'The beach' } },
    { k: 'neige', price: 700, ic: '🏔️', bg: ['#e8f6ff', '#a8d4f0'], wood: '#6a7a9a', name: { fr: 'La montagne', en: 'The mountain' } },
    { k: 'disco', price: 1500, ic: '🪩', bg: ['#4a1a6a', '#1a0a3a'], wood: '#ff6bd6', name: { fr: 'La boîte de nuit', en: 'The disco' } },
    { k: 'lune', price: 3000, ic: '🌙', bg: ['#1a2a4a', '#05050f'], wood: '#9aa0b0', name: { fr: 'La lune', en: 'The moon' } },
  ],
  start(A) {
    G = { lvl: 0, time: 40 + A.lv('time') * 6, shown: -1 };
    next(A); A.hint(A.t().tap); G.tut = 1;
  },
  down(A, x, y) { tap(A, x, y); },
  key(A, c, d) {
    if (!d) return; const n = /^Digit(\d)$/.exec(c);
    if (n) { const i = (+n[1] + 9) % 10; if (i < G.tubes.length) pickTube(A, i); }
    else if (c === 'KeyU' || c === 'Backspace') undo(A); else if (c === 'KeyR') restart(A);
  },
  update, draw,
  idle(A, dt) { if (!G) { G = { lvl: 4 }; Object.assign(G, { tubes: gen(4).map(t => t.slice()), sel: -1, fly: [], done: new Set(), hist: [] }); } },
  menu(A) { G = null; },
  info: (A) => A.t().info(A.run ? A.run.score : 0),
});

// ---------- Logique ----------
const top = t => t[t.length - 1];
function runLen(t) { let n = 0; const c = top(t); for (let i = t.length - 1; i >= 0 && t[i] === c; i--) n++; return n; }
function canMove(T, a, b) { const s = T[a], d = T[b]; return a !== b && s.length && d.length < CAP && (!d.length || top(d) === top(s)); }
function doMove(T, a, b) { const n = Math.min(runLen(T[a]), CAP - T[b].length); for (let i = 0; i < n; i++) T[b].push(T[a].pop()); return n; }
const solved = T => T.every(t => !t.length || (t.length === CAP && runLen(t) === CAP));
const key = T => T.map(t => t.join('')).sort().join('|');
// solveur en profondeur (limité) : vérifie qu'un niveau a une solution
function solvable(T0) {
  const seen = new Set(); let budget = 40000;
  const dfs = T => {
    if (solved(T)) return true; if (--budget < 0) return false;
    const k = key(T); if (seen.has(k)) return false; seen.add(k);
    for (let a = 0; a < T.length; a++) for (let b = 0; b < T.length; b++) {
      if (!canMove(T, a, b)) continue;
      if (runLen(T[a]) === T[a].length && !T[b].length) continue; // déplacer une pile pure vers un vide ne sert à rien
      const U = T.map(t => t.slice()); doMove(U, a, b); if (dfs(U)) return true;
    }
    return false;
  };
  return dfs(T0.map(t => t.slice()));
}
function colorsFor(L) { return Math.min(9, 3 + (L / 2 | 0)); }
function gen(L) {
  const n = colorsFor(L), empty = 2 + (n >= 7 && A.lv('pen') ? 1 : 0);
  for (let tr = 0; tr < 60; tr++) {
    const bag = []; for (let c = 0; c < n; c++) for (let i = 0; i < CAP; i++) bag.push(c);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
    const T = []; for (let c = 0; c < n; c++) T.push(bag.slice(c * CAP, c * CAP + CAP));
    for (let e = 0; e < empty; e++) T.push([]);
    if (T.some(t => t.length && runLen(t) >= 3)) continue; // pas de pile presque faite au départ
    if (solvable(T)) return T;
  }
  const T = []; for (let c = 0; c < n; c++) T.push([c, c, c, (c + 1) % n]); for (let e = 0; e < empty; e++) T.push([]); return T;
}

// ---------- Déroulement ----------
function next(A) {
  G.lvl++; G.tubes = gen(G.lvl); G.start = G.tubes.map(t => t.slice()); G.hist = []; G.sel = -1; G.fly = []; G.win = 0; G.lt = 0; G.done = new Set();
  if (G.lvl > 1) A.banner(A.t().lvl + ' ' + G.lvl, null, 800);
}
function layout() {
  // paysage : une seule rangée, boutons sur les côtés (sinon les cochons deviennent minuscules)
  const land = isLand(), side = land ? 84 : 0, UW = A.W - side * 2;
  const n = G.tubes.length, rows = !land && n > 5 ? 2 : 1, cols = Math.ceil(n / rows);
  const top0 = land ? 70 : 96, bot = land ? A.H - 26 : A.H - 110, rowH = (bot - top0) / rows;
  const w = Math.min(84, (UW - 20) / cols - 10, rowH / (CAP + 1.6) / 0.9);
  const sl = w * 0.9, h = sl * CAP + w * 0.35;
  const out = [];
  for (let i = 0; i < n; i++) {
    const r = rows === 2 ? (i < cols ? 0 : 1) : 0, c = r ? i - cols : i, inRow = r ? n - cols : Math.min(n, cols);
    const g2 = (UW - inRow * w) / (inRow + 1);
    const x = side + g2 + c * (w + g2), y = top0 + r * rowH + (rowH - h) / 2 + sl * 0.8;
    out.push({ x, y, w, h, sl });
  }
  return out;
}
const slotPos = (L, i, k) => [L[i].x + L[i].w / 2, L[i].y + L[i].h - L[i].w * 0.18 - (k + 0.5) * L[i].sl];
function tap(A, x, y) {
  for (const b of btns()) if (Math.hypot(x - b.x, y - b.y) < 36) { b.k === 'undo' ? undo(A) : restart(A); return; }
  const L = layout();
  for (let i = 0; i < L.length; i++) { const t = L[i]; if (x > t.x - 8 && x < t.x + t.w + 8 && y > t.y - t.sl * 1.6 && y < t.y + t.h + 10) { pickTube(A, i); return; } }
  G.sel = -1;
}
function pickTube(A, i) {
  if (G.win) return;
  if (G.tut) { G.tut = 0; A.hint(''); }
  const T = G.tubes;
  if (G.sel < 0) { if (T[i].length && !G.done.has(i)) { G.sel = i; A.Snd.tap(); } return; }
  if (G.sel === i) { G.sel = -1; return; }
  const a = G.sel;
  if (!canMove(T, a, i)) { if (T[i].length && !G.done.has(i)) { G.sel = i; A.Snd.tap(); } else { G.shake = { i: a, t: 0.25 }; A.Snd.tone('sawtooth', 200, 120, 0.12, 0.15); G.sel = -1; } return; }
  G.hist.push(T.map(t => t.slice()));
  const L = layout(), c = top(T[a]), from = T[a].length, n = doMove(T, a, i);
  for (let k = 0; k < n; k++) G.fly.push({ c, a: slotPos(L, a, from - 1 - k), b: slotPos(L, i, T[i].length - n + k), to: i, t: -k * 0.04, d: 0.2 });
  G.sel = -1; A.Snd.pop();
  if (T[i].length === CAP && runLen(T[i]) === CAP) {
    G.done.add(i); const [px, py] = slotPos(L, i, CAP - 1);
    setTimeout(() => { A.Snd.oink(); A.FX.burst(px, py, [PIGS[c].col, '#fff', '#ffe14f'], 18, 300, 0.7, 5); A.FX.text(px, py - 30, A.t().full, '#ffe14f', 18); }, 220);
  }
  if (solved(T)) win(A);
  else if (!anyMove(T)) setTimeout(() => G && G.tubes === T && A.state === 'play' && A.hint(A.t().stuck), 400);
}
function anyMove(T) { for (let a = 0; a < T.length; a++) for (let b = 0; b < T.length; b++) if (canMove(T, a, b) && !(runLen(T[a]) === T[a].length && !T[b].length)) return true; return false; }
function win(A) {
  const fast = G.lt < 4 + colorsFor(G.lvl) * 1.6, g = 1 + A.lv('gold') * 0.2;
  const c = Math.round((2 + colorsFor(G.lvl) / 2 + (fast ? 3 : 0)) * g), bonus = 5 + colorsFor(G.lvl) * 0.5 + A.lv('bonus') + (fast ? 3 : 0);
  A.run.score++; A.run.coins += c; G.time += bonus; G.win = 1; A.hint('');
  setTimeout(() => { A.Snd.win(); A.FX.shake = 6; A.FX.emo(A.W / 2, A.H / 2, '🐷', 10, 420, 1.1, 28); }, 250);
  A.FX.text(A.W / 2, A.H / 2 - 30, (fast ? A.t().fast : A.t().done) + ' +' + Math.round(bonus) + ' s', fast ? '#ffe14f' : '#fff', 30);
  A.FX.text(A.W / 2, A.H / 2 + 6, '+' + c + ' 🪙', '#ffe14f', 20);
}
function undo(A) { if (G.win || !G.hist.length) return; G.tubes = G.hist.pop(); G.fly = []; G.sel = -1; recount(); A.hint(''); A.Snd.tap(); }
function restart(A) { if (G.win || !G.hist.length) return; G.hist.push(G.tubes.map(t => t.slice())); G.tubes = G.start.map(t => t.slice()); G.fly = []; G.sel = -1; recount(); A.hint(''); A.Snd.pop(); }
function recount() { G.done = new Set(); G.tubes.forEach((t, i) => { if (t.length === CAP && runLen(t) === CAP) G.done.add(i); }); }
const isLand = () => A.W > A.H * 1.2;
function btns() {
  if (isLand()) { const y = A.H / 2 + 30; return [{ k: 'undo', x: 46, y }, { k: 'reset', x: A.W - 46, y }]; }
  const y = A.H - 56; return [{ k: 'undo', x: A.W / 2 - 70, y }, { k: 'reset', x: A.W / 2 + 70, y }];
}

function update(A, dt) {
  for (const f of G.fly) f.t += dt; G.fly = G.fly.filter(f => f.t < f.d);
  if (G.shake) { G.shake.t -= dt; if (G.shake.t <= 0) G.shake = null; }
  if (G.win) { G.win -= dt; if (G.win <= 0) next(A); }
  else { G.time -= dt; G.lt += dt; }
  const s = Math.max(0, Math.ceil(G.time));
  if (s !== G.shown) { G.shown = s; A.mid(s + ' s', A.t().lvl + ' ' + G.lvl); if (s <= 5 && s > 0) A.Snd.tone('square', 880, 880, 0.05, 0.08); }
  if (G.time <= 0) { G.time = 0; A.die(); }
}

// ---------- Dessin ----------
function drawPig(cx, c, x, y, r, o = {}) { const p = PIGS[c]; A.pig(cx, x, y, r, Object.assign({ col: p.col, hat: p.hat, dark: shade(p.col) }, o)); }
function shade(h) { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, (v * 0.78) | 0); return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0'); }
function draw(A, cx) {
  const W = A.W, H = A.H, sk = A.skin(), bg = sk.bg || ['#7cc76a', '#4a8a3a'], gr = cx.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); cx.fillStyle = gr; cx.fillRect(-20, -20, W + 40, H + 40);
  if (!G || !G.tubes) return;
  const L = layout(), T = G.tubes, hide = new Map();
  for (const f of G.fly) hide.set(f.to, (hide.get(f.to) || 0) + 1);
  for (let i = 0; i < T.length; i++) {
    const t = L[i], sx = G.shake && G.shake.i === i ? Math.sin(G.shake.t * 60) * 6 : 0, x = t.x + sx, done = G.done.has(i);
    // enclos : sol + barrières
    cx.fillStyle = done ? '#ffe14f55' : '#00000022'; cx.beginPath(); cx.roundRect ? cx.roundRect(x - 4, t.y, t.w + 8, t.h, 12) : cx.rect(x - 4, t.y, t.w + 8, t.h); cx.fill();
    cx.fillStyle = '#6a3a18'; cx.fillRect(x - 4, t.y + t.h - t.w * 0.18, t.w + 8, t.w * 0.18);
    cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3; cx.fillStyle = sk.wood || '#a0703a';
    for (const px of [x - 6, x + t.w - 2]) { cx.fillRect(px, t.y, 8, t.h); cx.strokeRect(px, t.y, 8, t.h); }
    for (const py of [t.y + t.h * 0.3, t.y + t.h * 0.7]) { cx.globalAlpha = 0.55; cx.fillRect(x - 4, py, t.w + 8, 6); cx.globalAlpha = 1; }
    if (G.sel === i) { cx.strokeStyle = '#ffe14f'; cx.lineWidth = 4; cx.strokeRect(x - 9, t.y - 4, t.w + 18, t.h + 8); }
    const nVis = T[i].length - (hide.get(i) || 0), selN = G.sel === i ? runLen(T[i]) : 0;
    for (let k = 0; k < nVis; k++) {
      let [px, py] = slotPos(L, i, k); px += sx;
      const lift = k >= T[i].length - selN ? t.sl * 0.9 + Math.sin(A.time * 10) * 3 : 0;
      drawPig(cx, T[i][k], px, py - lift, t.sl * 0.4, { face: done ? 'eat' : lift ? 'angry' : 'happy', blink: ((A.time + i * 0.7 + k * 1.3) % 3.4) < 0.12 });
    }
    if (A.state === 'play' && G.tubes.length <= 10) { cx.font = '13px Nunito,sans-serif'; cx.fillStyle = '#0006'; cx.textAlign = 'center'; cx.fillText((i + 1) % 10, x + t.w / 2, t.y + t.h + 14); }
  }
  for (const f of G.fly) {
    const k = clamp(f.t / f.d, 0, 1); if (k <= 0) continue;
    const x = f.a[0] + (f.b[0] - f.a[0]) * k, y = f.a[1] + (f.b[1] - f.a[1]) * k - Math.sin(k * Math.PI) * 60;
    drawPig(cx, f.c, x, y, L[0].sl * 0.4, { face: 'eat', ang: (k - 0.5) * 1.2 });
  }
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
