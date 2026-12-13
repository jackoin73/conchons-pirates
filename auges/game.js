// Cochons Affamés : puzzle « relier les paires » contre la montre. Chaque cochon doit tracer un chemin de boue jusqu'à
// son auge de la même couleur, sans croiser les autres. Les niveaux sont fabriqués à partir d'un chemin qui couvre
// toute la grille, découpé en morceaux : il y a toujours une solution qui remplit tout (« PARFAIT »).
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const COLS = [
  { c: '#ff6b9a', hat: '' }, { c: '#3fb6ff', hat: '🧢' }, { c: '#ffd34f', hat: '👑' }, { c: '#7ad36a', hat: '🌵' },
  { c: '#b07aff', hat: '🎀' }, { c: '#ff8a3f', hat: '🎃' }, { c: '#e8e8f0', hat: '❄️' }, { c: '#8a5a3a', hat: '🎩' },
  { c: '#3ad6c0', hat: '🐚' }, { c: '#ff4a4a', hat: '🍒' },
];
let G = null;

const A = Arcade.create({
  id: 'auges',
  title: { fr: ['Cochons', 'Affamés'], en: ['Hungry', 'Pigs'] },
  colors: { a: '#ff8a3f', b: '#ffe14f', bg: '#3a2a1a' },
  revive: (A) => { G.time = 20; A.banner('+20 s'); },
  txt: {
    fr: { sub: 'Trace un chemin de chaque cochon à son auge de la même couleur. Les chemins ne doivent pas se croiser !', tap: 'Glisse depuis un cochon jusqu\'à son auge', lvl: 'Niveau',
      done: 'Miam !', perfect: 'PARFAIT !', fill: 'Remplis toute la grille pour un bonus', info: l => `Niveaux réussis : ${l}` },
    en: { sub: 'Draw a path from each pig to its matching trough. Paths can\'t cross!', tap: 'Drag from a pig to its trough', lvl: 'Level',
      done: 'Yum!', perfect: 'PERFECT!', fill: 'Fill the whole grid for a bonus', info: l => `Levels cleared: ${l}` },
  },
  ups: [
    { k: 'time', ic: '⏱️', base: 60, max: 5, name: { fr: 'Gros chrono', en: 'Big clock' }, desc: { fr: '+6 s au départ', en: '+6 s at start' } },
    { k: 'bonus', ic: '⌛', base: 80, max: 4, name: { fr: 'Sablier', en: 'Hourglass' }, desc: { fr: '+1 s par niveau réussi', en: '+1 s per level cleared' } },
    { k: 'hint', ic: '💡', base: 100, max: 3, mul: 3, name: { fr: 'Flair de truffe', en: 'Truffle nose' }, desc: { fr: 'Un indice de plus par partie', en: 'One more hint per game' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🟫', mud: 1, name: { fr: 'Chemins de boue', en: 'Mud trails' } },
    { k: 'choco', price: 400, ic: '🍫', mud: 0.6, name: { fr: 'Chemins en chocolat', en: 'Chocolate trails' } },
    { k: 'arcenciel', price: 1200, ic: '🌈', rainbow: 1, name: { fr: 'Chemins arc-en-ciel', en: 'Rainbow trails' } },
    { k: 'neon', price: 2500, ic: '💡', glow: 1, name: { fr: 'Chemins néon', en: 'Neon trails' } },
  ],
  start(A) { G = { lvl: 0, time: 45 + A.lv('time') * 6, hints: 1 + A.lv('hint'), shown: -1 }; next(A); A.hint(A.t().tap); G.tut = 1; },
  down(A, x, y) {
    for (const b of btns()) if (Math.hypot(x - b.x, y - b.y) < 36) { b.k === 'hint' ? useHint(A) : clearAll(A); return; }
    const c = cellAt(x, y); if (c >= 0) begin(A, c);
  },
  move(A, x, y, d) { if (d && G.cur >= 0) dragTo(A, x, y); },
  up(A) { G.cur = -1; check(A); },
  update, draw,
  idle(A, dt) { if (!G) { G = { lvl: 4, cur: -1, hints: 0 }; Object.assign(G, gen(4)); G.paths = G.sol.map(p => p.slice()); owners(); } },
  menu(A) { G = null; },
  info: (A) => A.t().info(A.run ? A.run.score : 0),
});

// ---------- Génération : chemin hamiltonien mélangé (« backbite »), puis découpé ----------
function nb(N, i) { const x = i % N, y = i / N | 0, o = []; if (x) o.push(i - 1); if (x < N - 1) o.push(i + 1); if (y) o.push(i - N); if (y < N - 1) o.push(i + N); return o; }
function gen(L) {
  const N = Math.min(8, 5 + (L / 4 | 0)), K = Math.min(COLS.length, Math.max(3, N - 2 + (L % 3 === 0 ? 1 : 0)));
  for (;;) {
    let P = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) P.push(y * N + (y % 2 ? N - 1 - x : x));
    for (let it = 0; it < N * N * 30; it++) {
      if (Math.random() < 0.5) P.reverse();
      const e = P[P.length - 1], n = pick(nb(N, e)), i = P.indexOf(n);
      if (i === P.length - 2) continue;
      P = P.slice(0, i + 1).concat(P.slice(i + 1).reverse());
    }
    // découpe en K morceaux d'au moins 3 cases
    const cuts = new Set(); let tr = 0;
    while (cuts.size < K - 1 && tr++ < 500) { const c = 3 + (Math.random() * (N * N - 5) | 0); if ([...cuts].every(o => Math.abs(o - c) >= 3) && N * N - c >= 3) cuts.add(c); }
    if (cuts.size < K - 1) continue;
    const cs = [0, ...[...cuts].sort((a, b) => a - b), N * N], sol = [];
    for (let k = 0; k < K; k++) sol.push(P.slice(cs[k], cs[k + 1]));
    // refuse les morceaux « évidents » (2 bouts voisins)
    if (sol.some(s => nb(N, s[0]).includes(s[s.length - 1]))) continue;
    const ord = sol.map((_, i) => i).sort(() => Math.random() - 0.5), cols = ord.slice(0, K);
    const endp = new Array(N * N).fill(-1); sol.forEach((s, k) => { endp[s[0]] = k; endp[s[s.length - 1]] = k; });
    return { N, K, sol, endp, col: cols.map(i => COLS[(i + L) % COLS.length]) };
  }
}

// ---------- Déroulement ----------
function next(A) {
  G.lvl++; Object.assign(G, gen(G.lvl)); G.paths = []; for (let k = 0; k < G.K; k++) G.paths.push([]);
  G.cur = -1; G.win = 0; G.lt = 0; owners();
  if (G.lvl > 1) A.banner(A.t().lvl + ' ' + G.lvl, null, 800);
  if (G.lvl === 2) setTimeout(() => G && G.lvl === 2 && A.state === 'play' && A.toast(A.t().fill), 900);
}
function geo() { const top = 80, bot = A.H - 112, s = Math.floor(Math.min((A.W - 20) / G.N, (bot - top) / G.N)); return { s, ox: (A.W - s * G.N) / 2, oy: top + (bot - top - s * G.N) / 2 }; }
const cpos = i => { const q = geo(); return [q.ox + (i % G.N + 0.5) * q.s, q.oy + ((i / G.N | 0) + 0.5) * q.s]; };
function cellAt(x, y) { const { s, ox, oy } = geo(), cx = Math.floor((x - ox) / s), cy = Math.floor((y - oy) / s); return cx < 0 || cy < 0 || cx >= G.N || cy >= G.N ? -1 : cy * G.N + cx; }
function owners() { G.own = new Array(G.N * G.N).fill(-1); G.paths.forEach((p, k) => p.forEach(c => G.own[c] = k)); }
const complete = k => { const p = G.paths[k]; return p.length > 1 && G.endp[p[p.length - 1]] === k && p[p.length - 1] !== p[0]; };
function begin(A, c) {
  if (G.win) return;
  if (G.endp[c] >= 0) { const k = G.endp[c]; G.paths[k] = [c]; G.cur = k; A.Snd.oink(); }
  else if (G.own[c] >= 0) { const k = G.own[c], p = G.paths[k]; p.length = p.indexOf(c) + 1; G.cur = k; A.Snd.tap(); }
  else return;
  if (G.tut) { G.tut = 0; A.hint(''); }
  G.hintK = -1; owners();
}
function dragTo(A, x, y) {
  const t = cellAt(x, y); if (t < 0) return;
  // avance case par case vers la case visée (doigt rapide)
  for (let guard = 0; guard < 20; guard++) {
    const p = G.paths[G.cur], l = p[p.length - 1]; if (l === t) return;
    const lx = l % G.N, ly = l / G.N | 0, tx = t % G.N, ty = t / G.N | 0;
    const c = Math.abs(tx - lx) >= Math.abs(ty - ly) ? l + Math.sign(tx - lx) : l + Math.sign(ty - ly) * G.N;
    if (!extend(A, c)) return;
  }
}
function extend(A, c) {
  const k = G.cur, p = G.paths[k];
  if (p.length > 1 && c === p[p.length - 2]) { p.pop(); owners(); return true; }
  if (complete(k)) return false;
  const i = p.indexOf(c); if (i >= 0) { p.length = i + 1; owners(); return true; }
  if (G.endp[c] >= 0 && G.endp[c] !== k) return false;
  if (G.endp[c] === k && c === p[0]) return false;
  const o = G.own[c]; if (o >= 0 && o !== k) { const q = G.paths[o]; q.length = q.indexOf(c); A.Snd.splat(); }
  p.push(c); owners();
  A.Snd.tone('sine', 300 + p.length * 25, 340 + p.length * 25, 0.05, 0.08);
  if (complete(k)) { const [x, y] = cpos(c); A.Snd.coin(); A.FX.burst(x, y, [G.col[k].c, '#fff'], 10, 200, 0.5, 4); A.FX.text(x, y - 24, A.t().done, '#fff', 18); check(A); return false; }
  return true;
}
function check(A) {
  if (G.win || !G.paths.every((_, k) => complete(k))) return;
  const perfect = G.own.every(o => o >= 0), g = 1 + A.lv('gold') * 0.2;
  const c = Math.round((2 + G.K / 2 + (perfect ? 3 : 0)) * g), bonus = 5 + G.K * 0.8 + A.lv('bonus') + (perfect ? 3 : 0);
  A.run.score++; A.run.coins += c; G.time += bonus; G.win = 1.1; G.cur = -1; A.hint('');
  A.Snd.win(); A.FX.shake = 5;
  for (let k = 0; k < G.K; k++) { const [x, y] = cpos(G.paths[k][G.paths[k].length - 1]); A.FX.emo(x, y, '🌽', 3, 250, 0.9, 20); }
  A.FX.text(A.W / 2, A.H / 2 - 30, (perfect ? A.t().perfect : A.t().done) + ' +' + Math.round(bonus) + ' s', perfect ? '#ffe14f' : '#fff', 30);
  A.FX.text(A.W / 2, A.H / 2 + 6, '+' + c + ' 🪙', '#ffe14f', 20);
}
function useHint(A) {
  if (G.win) return; if (G.hints <= 0) { A.Snd.tap(); return; }
  const k = G.paths.findIndex((_, i) => !complete(i) || G.paths[i].join() !== G.sol[i].join() && G.paths[i].join() !== G.sol[i].slice().reverse().join());
  if (k < 0) return;
  // pose le chemin de la solution pour cette couleur et coupe ce qui le gêne
  G.hints--; const s = G.sol[k];
  for (let j = 0; j < G.K; j++) if (j !== k) { const q = G.paths[j], b = q.findIndex(c => s.includes(c)); if (b >= 0) q.length = b; }
  G.paths[k] = s.slice(); owners(); A.Snd.up();
  const [x, y] = cpos(s[s.length - 1]); A.FX.emo(x, y, '💡', 4, 200, 0.8, 18); check(A);
}
function clearAll(A) { if (G.win) return; G.paths = G.paths.map(() => []); owners(); A.Snd.pop(); }
function btns() { const y = A.H - 56; return [{ k: 'hint', x: A.W / 2 - 70, y }, { k: 'reset', x: A.W / 2 + 70, y }]; }

function update(A, dt) {
  if (G.win) { G.win -= dt; if (G.win <= 0) next(A); }
  else { G.time -= dt; G.lt += dt; }
  const s = Math.max(0, Math.ceil(G.time));
  if (s !== G.shown) { G.shown = s; A.mid(s + ' s', A.t().lvl + ' ' + G.lvl); if (s <= 5 && s > 0) A.Snd.tone('square', 880, 880, 0.05, 0.08); }
  if (G.time <= 0) { G.time = 0; A.die(); }
}

// ---------- Dessin ----------
function trough(cx, x, y, r, col) {
  cx.fillStyle = '#8a5a2a'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = Math.max(2, r * 0.12);
  cx.beginPath(); cx.moveTo(x - r, y - r * 0.4); cx.lineTo(x + r, y - r * 0.4); cx.lineTo(x + r * 0.7, y + r * 0.6); cx.lineTo(x - r * 0.7, y + r * 0.6); cx.closePath(); cx.fill(); cx.stroke();
  cx.fillStyle = col; cx.beginPath(); cx.ellipse(x, y - r * 0.4, r * 0.85, r * 0.25, 0, 0, 6.283); cx.fill(); cx.stroke();
  A.emoji(cx, '🌽', x + r * 0.3, y - r * 0.55, r * 0.6);
}
function draw(A, cx) {
  const W = A.W, H = A.H, gr = cx.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#5a8a3a'); gr.addColorStop(1, '#3a6a2a'); cx.fillStyle = gr; cx.fillRect(-20, -20, W + 40, H + 40);
  if (!G || !G.endp) return;
  const { s, ox, oy } = geo(), N = G.N, sk = A.skin();
  cx.fillStyle = '#4a2a14'; cx.beginPath(); cx.roundRect ? cx.roundRect(ox - 7, oy - 7, s * N + 14, s * N + 14, 14) : cx.rect(ox - 7, oy - 7, s * N + 14, s * N + 14); cx.fill();
  for (let i = 0; i < N * N; i++) {
    const x = i % N, y = i / N | 0, o = G.own[i];
    cx.fillStyle = (x + y) % 2 ? '#a8d878' : '#9ccc6c'; cx.fillRect(ox + x * s, oy + y * s, s + 0.5, s + 0.5);
    if (o >= 0) { cx.globalAlpha = 0.22; cx.fillStyle = G.col[o].c; cx.fillRect(ox + x * s, oy + y * s, s + 0.5, s + 0.5); cx.globalAlpha = 1; }
  }
  // chemins
  cx.lineCap = 'round'; cx.lineJoin = 'round';
  G.paths.forEach((p, k) => {
    if (p.length < 2) return; const col = G.col[k].c;
    const line = (w, c) => { cx.strokeStyle = c; cx.lineWidth = w; cx.beginPath(); p.forEach((c2, j) => { const [x, y] = cpos(c2); j ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.stroke(); };
    if (sk.glow) { cx.shadowColor = col; cx.shadowBlur = 14; }
    line(s * 0.42, '#4a2a14');
    line(s * 0.32, sk.rainbow ? `hsl(${(A.time * 120 + k * 40) % 360},90%,60%)` : sk.mud ? mixc(col, '#6a3a18', sk.mud * 0.45) : col);
    cx.shadowBlur = 0;
    if (complete(k)) { cx.setLineDash([2, s * 0.3]); line(s * 0.08, '#ffffffaa'); cx.setLineDash([]); }
  });
  // bouts : cochon au début (ou le premier posé), auge à l'autre bout
  for (let i = 0; i < N * N; i++) {
    const k = G.endp[i]; if (k < 0) continue; const [x, y] = cpos(i), p = G.paths[k];
    const isTrough = G.sol[k][0] !== i;
    const pulse = G.hintK === k ? 1 + Math.sin(A.time * 10) * 0.1 : 1;
    if (isTrough) trough(cx, x, y, s * 0.34 * pulse, G.col[k].c);
    else A.pig(cx, x, y, s * 0.32 * pulse, { col: G.col[k].c, hat: G.col[k].hat, face: complete(k) ? 'eat' : G.cur === k ? 'angry' : 'happy', blink: ((A.time + k) % 3.3) < 0.12 });
  }
  if (A.state === 'play' || A.state === 'pause' || A.state === 'revive') {
    for (const b of btns()) {
      cx.fillStyle = '#fff4dd'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4; cx.beginPath(); cx.arc(b.x, b.y, 30, 0, 6.283); cx.fill(); cx.stroke();
      A.emoji(cx, b.k === 'hint' ? '💡' : '🧽', b.x, b.y, 28, 0, b.k === 'hint' && G.hints <= 0 ? 0.35 : 1);
      if (b.k === 'hint') { cx.fillStyle = '#ff6b9a'; cx.beginPath(); cx.arc(b.x + 22, b.y - 22, 12, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '15px "Lilita One",cursive'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(G.hints, b.x + 22, b.y - 21); }
    }
    if (G.time < 6 && !G.win) { cx.fillStyle = `rgba(255,60,60,${0.12 + Math.sin(A.time * 10) * 0.08})`; cx.fillRect(0, 0, W, H); }
  }
  A.FX.draw(cx);
}
function mixc(a, b, k) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
})();
