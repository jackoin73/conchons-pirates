// Bulles à Cochons : vise, tire une bulle, groupe 3 bulles de même couleur pour les éclater. Le plafond descend si tu rates trop.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const COLS = 10, MAXR = 13;
const COLORS = ['#ff6b9a', '#3fa9ff', '#5ad16a', '#ffd34f', '#b05aff', '#ff7a3f'];
let G = null; window.__G = () => G;
const A = Arcade.create({
  id: 'bulles',
  title: { fr: ['Bulles à', 'Cochons'], en: ['Piggy', 'Bubbles'] },
  colors: { a: '#3fa9ff', b: '#ff9ab8', bg: '#1a3a5a' },
  revive: (A) => { for (let r = MAXR - 4; r < MAXR + 2; r++) G.grid[r] = []; G.phase = 'aim'; A.hint(''); },
  txt: {
    fr: { sub: 'Groupe 3 bulles pareilles pour les éclater !', tap: 'Glisse pour viser, lâche pour tirer · touche le cochon pour échanger', clear: 'TABLEAU NETTOYÉ !', lvl: 'Tableau', drop: n => `${n} bulles tombent !`, info: (l, s) => `Tableaux nettoyés : ${l}` },
    en: { sub: 'Match 3 bubbles of the same color to pop them!', tap: 'Drag to aim, release to shoot · tap the pig to swap', clear: 'BOARD CLEARED!', lvl: 'Board', drop: n => `${n} bubbles drop!`, info: (l, s) => `Boards cleared: ${l}` },
  },
  ups: [
    { k: 'aim', ic: '🎯', base: 60, max: 4, name: { fr: 'Viseur', en: 'Scope' }, desc: { fr: 'Ligne de visée plus longue', en: 'Longer aiming line' } },
    { k: 'bomb', ic: '💣', base: 100, max: 4, name: { fr: 'Bulle bombe', en: 'Bomb bubble' }, desc: { fr: 'Des bulles bombes plus souvent', en: 'Bomb bubbles more often' } },
    { k: 'rainbow', ic: '🌈', base: 100, max: 4, name: { fr: 'Bulle arc-en-ciel', en: 'Rainbow bubble' }, desc: { fr: 'Va avec toutes les couleurs, plus souvent', en: 'Matches any color, more often' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', name: { fr: 'Cochon du bain', en: 'Bath pig' }, hat: '🛁' },
    { k: 'duck', price: 300, ic: '🦆', hat: '🦆', name: { fr: 'Canard sur la tête', en: 'Duck hat' } },
    { k: 'crown', price: 800, ic: '👑', hat: '👑', name: { fr: 'Roi des bulles', en: 'Bubble king' } },
    { k: 'diver', price: 1500, ic: '🤿', hat: '🤿', name: { fr: 'Plongeur', en: 'Diver' } },
    { k: 'party', price: 3000, ic: '🥳', hat: '🎉', name: { fr: 'Fêtard', en: 'Party pig' } },
    { k: 'gold', price: 6000, ic: '🥇', hat: '🎩', col: '#ffd34f', name: { fr: 'Cochon en or', en: 'Golden pig' } },
  ],
  start(A) { G = { level: 0, cleared: 0 }; nextBoard(A); A.hint(A.t().tap); setTimeout(() => A.hint(''), 3000); },
  down(A, x, y) { const g = geo(); if (Math.hypot(x - g.sx, y - g.sy) < g.r * 2.2 && G.phase === 'aim') { swap(A); G.aim = null; G.noShoot = true; return; } G.noShoot = false; aim(x, y); },
  move(A, x, y, d) { if (d && !G.noShoot) aim(x, y); },
  up(A) { if (G.aim && G.phase === 'aim' && !G.noShoot) shoot(A); G.aim = null; },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.cleared : 0),
  bonusCoins: (A) => Math.round(G.cleared * 10 * (1 + A.lv('gold') * 0.2)),
});

function geo() {
  const W = A.W, H = A.H, top = 76;
  // la taille des bulles dépend aussi de la hauteur : à l'horizontale, la ligne de défaite doit rester au-dessus du tireur
  const r = Math.min(Math.min(W - 12, 460) / (COLS * 2), (H - top) / (MAXR * Math.sqrt(3) + 7));
  const bw = r * COLS * 2, left = (W - bw) / 2, rh = r * Math.sqrt(3);
  return { r, left, top, rh, bw, sx: W / 2, sy: H - Math.max(70, r * 4), floor: top + r + MAXR * rh };
}
const ncols = row => ((row + G.shift) % 2) ? COLS - 1 : COLS;
function cellPos(row, c) { const g = geo(); return { x: g.left + g.r + c * 2 * g.r + (((row + G.shift) % 2) ? g.r : 0), y: g.top + g.r + row * g.rh }; }
function nbrs(row, c) {
  const s = (row + G.shift) % 2;
  const d = s ? [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]] : [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]];
  return d.map(([dr, dc]) => [row + dr, c + dc]).filter(([r, cc]) => r >= 0 && cc >= 0 && cc < ncols(r));
}
const get = (r, c) => G.grid[r] && G.grid[r][c];

function palette() { return COLORS.slice(0, Math.min(COLORS.length, 3 + Math.min(3, Math.floor(G.level / 2)))); }
function randBubble(A, fromGrid) {
  const r = Math.random();
  if (r < 0.02 + A.lv('bomb') * 0.015) return { k: 'bomb' };
  if (r < 0.04 + A.lv('bomb') * 0.015 + A.lv('rainbow') * 0.015) return { k: 'rainbow' };
  // on tire plutôt une couleur encore présente
  const present = new Set(); G.grid.forEach(row => row && row.forEach(b => b && b.c != null && present.add(b.c)));
  const pal = present.size ? [...present] : palette();
  return { c: pick(pal) };
}
function nextBoard(A) {
  G.level++; G.shift = 0; G.grid = []; G.miss = 0; G.phase = 'aim'; G.flying = null; G.falling = [];
  const rows = Math.min(8, 4 + Math.floor(G.level / 2)), pal = palette();
  for (let r = 0; r < rows; r++) { G.grid[r] = []; for (let c = 0; c < ncols(r); c++) G.grid[r][c] = { c: Math.random() < 0.55 && c > 0 && G.grid[r][c - 1] ? G.grid[r][c - 1].c : pick(pal) }; }
  G.cur = randBubble(A); G.next = randBubble(A);
  G.limit = Math.max(4, 8 - G.level);
  A.mid(A.t().lvl + ' ' + G.level, '🔻 ' + (G.limit - G.miss));
}
function swap(A) { const t = G.cur; G.cur = G.next; G.next = t; A.Snd.tap(); }
function aim(x, y) { const g = geo(); const dx = x - g.sx, dy = y - g.sy; if (dy > -20) { G.aim = null; return; } const a = clamp(Math.atan2(dy, dx), -Math.PI + 0.12, -0.12); G.aim = { x: Math.cos(a), y: Math.sin(a) }; }
function shoot(A) {
  const g = geo(), sp = g.r * 42;
  G.flying = { ...G.cur, x: g.sx, y: g.sy, vx: G.aim.x * sp, vy: G.aim.y * sp };
  G.cur = G.next; G.next = randBubble(A); G.phase = 'fly'; A.Snd.whoosh();
}

function snap(A, b) {
  const g = geo();
  let best = null, bd = 1e9;
  const r0 = Math.max(0, Math.round((b.y - g.top - g.r) / g.rh) - 1);
  for (let r = r0; r <= r0 + 2; r++) for (let c = 0; c < ncols(r); c++) {
    if (get(r, c)) continue;
    if (r > 0 && !nbrs(r, c).some(([a, d]) => get(a, d))) continue;
    const p = cellPos(r, c), d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < bd) { bd = d; best = [r, c]; }
  }
  if (!best) best = [0, clamp(Math.round((b.x - g.left - g.r) / (2 * g.r)), 0, COLS - 1)];
  const [r, c] = best; (G.grid[r] = G.grid[r] || [])[c] = { c: b.c, k: b.k };
  resolve(A, r, c);
}

function group(r, c, test) {
  const seen = new Set([r + ',' + c]), q = [[r, c]], out = [];
  while (q.length) { const [a, b] = q.pop(); out.push([a, b]); for (const [x, y] of nbrs(a, b)) { const k = x + ',' + y; if (!seen.has(k) && get(x, y) && test(get(x, y))) { seen.add(k); q.push([x, y]); } } }
  return out;
}
function pop(A, cells, pts) {
  for (const [r, c] of cells) { const b = get(r, c); if (!b) continue; const p = cellPos(r, c); A.FX.burst(p.x, p.y, b.c || '#fff', 8, 200, 0.5, 5, 300); G.grid[r][c] = null; A.run.score += pts; }
}
function resolve(A, r, c) {
  const b = get(r, c); let popped = 0;
  if (b.k === 'bomb') {
    const cells = [[r, c], ...nbrs(r, c)]; nbrs(r, c).forEach(([x, y]) => cells.push(...nbrs(x, y)));
    pop(A, cells.filter(([x, y]) => get(x, y)), 10); popped = cells.length; A.Snd.boom(); A.FX.shake = 10;
  } else {
    let col = b.c;
    if (b.k === 'rainbow') { const ns = nbrs(r, c).map(([x, y]) => get(x, y)).filter(n => n && n.c != null); col = ns.length ? ns[0].c : null; b.c = col; }
    if (col != null) {
      const grp = group(r, c, n => n.c === col || n.k === 'rainbow');
      if (grp.length >= 3) { pop(A, grp, 10); popped = grp.length; A.Snd.pop(); A.Snd.tone('sine', 500 + grp.length * 60, 900, 0.1, 0.12); }
    }
  }
  if (popped) {
    // ce qui n'est plus accroché au plafond tombe
    const att = new Set();
    for (let c2 = 0; c2 < ncols(0); c2++) if (get(0, c2)) group(0, c2, () => true).forEach(([x, y]) => att.add(x + ',' + y));
    const fall = [];
    G.grid.forEach((row, ri) => row && row.forEach((bb, ci) => { if (bb && !att.has(ri + ',' + ci)) fall.push([ri, ci]); }));
    if (fall.length) {
      for (const [x, y] of fall) { const p = cellPos(x, y), bb = get(x, y); G.falling.push({ ...p, vy: rnd(-100, 50), vx: rnd(-60, 60), b: bb }); G.grid[x][y] = null; A.run.score += 20; }
      A.run.coins += Math.floor(fall.length / 2); A.banner(A.t().drop(fall.length)); A.Snd.coin();
    }
  } else {
    G.miss++;
    if (G.miss >= G.limit) { G.miss = 0; addRow(A); }
  }
  A.mid(A.t().lvl + ' ' + G.level, '🔻 ' + (G.limit - G.miss));
  // tableau vide ?
  if (!G.grid.some(row => row && row.some(x => x))) {
    G.cleared++; const c = Math.round((10 + G.level * 3) * (1 + A.lv('gold') * 0.2)); A.run.coins += c; A.run.score += 100;
    A.banner(A.t().clear, '+' + c + ' 🪙'); A.Snd.win(); Portal.happy(); G.phase = 'clear';
    A.after(() => { if (A.state === 'play' && G) nextBoard(A); }, 1300); return;
  }
  if (G.grid.some((row, ri) => ri >= MAXR && row && row.some(x => x))) { G.phase = 'dead'; A.Snd.lose(); A.FX.shake = 12; A.after(() => A.die(), 600); return; }
  G.phase = 'aim';
}
function addRow(A) {
  G.shift = (G.shift + 1) % 2; // la nouvelle rangée du haut prend l'autre décalage
  const pal = [...new Set(G.grid.flat().filter(b => b && b.c != null).map(b => b.c))];
  const row = []; for (let c = 0; c < (G.shift % 2 ? COLS - 1 : COLS); c++) row[c] = { c: pick(pal.length ? pal : palette()) };
  G.grid.unshift(row); A.Snd.hit(); A.FX.shake = 6;
}

function update(A, dt) {
  for (const f of G.falling) { f.vy += 1400 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
  G.falling = G.falling.filter(f => f.y < A.H + 40);
  const b = G.flying; if (!b || G.phase !== 'fly') return;
  const g = geo(), steps = 6, h = dt / steps;
  for (let s = 0; s < steps; s++) {
    b.x += b.vx * h; b.y += b.vy * h;
    if (b.x < g.left + g.r) { b.x = g.left + g.r; b.vx = Math.abs(b.vx); A.Snd.tap(); }
    if (b.x > g.left + g.bw - g.r) { b.x = g.left + g.bw - g.r; b.vx = -Math.abs(b.vx); A.Snd.tap(); }
    let hit = b.y < g.top + g.r;
    if (!hit) outer: for (let r = 0; r < G.grid.length; r++) { const row = G.grid[r]; if (!row) continue; for (let c = 0; c < row.length; c++) if (row[c]) { const p = cellPos(r, c); if (Math.hypot(p.x - b.x, p.y - b.y) < g.r * 1.75) { hit = true; break outer; } } }
    if (hit) { G.flying = null; snap(A, b); return; }
  }
}

function bubble(cx, x, y, r, b, t) {
  let col = b.k === 'bomb' ? '#3a3a4a' : b.k === 'rainbow' ? `hsl(${(t * 200) % 360},85%,60%)` : b.c;
  const gr = cx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, col); gr.addColorStop(1, col);
  cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, r * 0.95, 0, 6.283); cx.fill();
  cx.strokeStyle = '#0003'; cx.lineWidth = 1.5; cx.stroke();
  if (b.k === 'bomb') { Arcade.emoji(cx, '💣', x, y, r * 1.2); return; }
  // petit groin
  cx.fillStyle = '#0002'; cx.beginPath(); cx.ellipse(x, y + r * 0.2, r * 0.38, r * 0.26, 0, 0, 6.283); cx.fill();
  cx.fillStyle = '#0005'; cx.beginPath(); cx.arc(x - r * 0.13, y + r * 0.2, r * 0.07, 0, 6.283); cx.arc(x + r * 0.13, y + r * 0.2, r * 0.07, 0, 6.283); cx.fill();
}

function draw(A, cx) {
  const W = A.W, H = A.H;
  const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a3a5a'); bg.addColorStop(1, '#3a7ab0'); cx.fillStyle = bg; cx.fillRect(-20, -20, W + 40, H + 40);
  if (!G) { for (let i = 0; i < 14; i++) bubble(cx, (i * 71 % 100) / 100 * W, (H + 40) - ((A.time * 40 + i * 90) % (H + 80)), 18 + (i % 3) * 6, { c: COLORS[i % 6] }, A.time); return; }
  const g = geo();
  cx.fillStyle = '#ffffff10'; cx.fillRect(g.left, g.top, g.bw, g.floor - g.top);
  cx.strokeStyle = '#ff4f6a88'; cx.setLineDash([6, 6]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(g.left, g.floor); cx.lineTo(g.left + g.bw, g.floor); cx.stroke(); cx.setLineDash([]);
  G.grid.forEach((row, r) => row && row.forEach((b, c) => { if (b) { const p = cellPos(r, c); bubble(cx, p.x, p.y, g.r, b, A.time); } }));
  for (const f of G.falling) bubble(cx, f.x, f.y, g.r, f.b, A.time);
  // visée
  if (G.aim && G.phase === 'aim') {
    let x = g.sx, y = g.sy, vx = G.aim.x, vy = G.aim.y, d = 0; const len = (g.floor - g.top) * (0.6 + A.lv('aim') * 0.2);
    cx.fillStyle = '#fff';
    while (d < len && y > g.top) { x += vx * 6; y += vy * 6; d += 6; if (x < g.left + g.r || x > g.left + g.bw - g.r) vx = -vx; if (d % 18 < 6) { cx.globalAlpha = 1 - d / len; cx.beginPath(); cx.arc(x, y, 3, 0, 6.283); cx.fill(); } }
    cx.globalAlpha = 1;
  }
  if (G.flying) bubble(cx, G.flying.x, G.flying.y, g.r, G.flying, A.time);
  // le cochon lanceur
  const sk = A.skin();
  Arcade.pig(cx, g.sx, g.sy + g.r * 2.4, g.r * 1.3, { hat: sk.hat, col: sk.col, face: G.phase === 'dead' ? 'hurt' : 'happy' });
  if (G.phase !== 'fly' || true) bubble(cx, g.sx, g.sy, g.r, G.cur, A.time);
  bubble(cx, g.sx + g.r * 3.2, g.sy + g.r * 2, g.r * 0.7, G.next, A.time);
  A.FX.draw(cx);
}
})();
