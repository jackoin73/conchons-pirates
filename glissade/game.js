// Cochon sur Glace : puzzle de glissade contre la montre. Le cochon glisse jusqu'au prochain obstacle,
// il faut l'amener dans la flaque de boue. Chaque niveau est généré et vérifié par un solveur (BFS).
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const DIRS = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] };
const ROCKS = ['🪨', '⛄', '🌲', '🪨', '🧊'];
let G = null;

const A = Arcade.create({
  id: 'glissade',
  title: { fr: ['Cochon', 'sur Glace'], en: ['Pig', 'on Ice'] },
  colors: { a: '#3fb6ff', b: '#ffe14f', bg: '#1b3a5a' },
  revive: (A) => { G.time = 20; G.dead = null; A.banner('+20 s'); },
  txt: {
    fr: { sub: 'Le cochon glisse jusqu\'au prochain obstacle. Amène-le dans la boue avant la fin du chrono !', swipe: 'Glisse le doigt ou utilise les flèches', lvl: 'Niveau',
      perfect: 'PARFAIT !', ok: 'Dans la boue !', par: n => `Coups : ${n}`, best: 'Record', splash: 'Plouf ! -3 s', hintNone: 'Plus d\'indices', info: l => `Niveaux réussis : ${l}` },
    en: { sub: 'The pig slides until it hits something. Get it into the mud before time runs out!', swipe: 'Swipe or use the arrow keys', lvl: 'Level',
      perfect: 'PERFECT!', ok: 'Into the mud!', par: n => `Moves: ${n}`, best: 'Best', splash: 'Splash! -3 s', hintNone: 'No hints left', info: l => `Levels cleared: ${l}` },
  },
  ups: [
    { k: 'time', ic: '⏱️', base: 60, max: 5, name: { fr: 'Gros chrono', en: 'Big clock' }, desc: { fr: '+6 s au départ', en: '+6 s at start' } },
    { k: 'bonus', ic: '⌛', base: 80, max: 4, name: { fr: 'Sablier', en: 'Hourglass' }, desc: { fr: '+0,75 s par niveau réussi', en: '+0.75 s per level cleared' } },
    { k: 'hint', ic: '💡', base: 100, max: 3, mul: 3, name: { fr: 'Flair de truffe', en: 'Truffle nose' }, desc: { fr: 'Un indice de plus par partie', en: 'One more hint per game' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', col: '#ffa3c0', name: { fr: 'Cochon rose', en: 'Pink pig' } },
    { k: 'bonnet', price: 250, ic: '🧢', hat: '🧢', col: '#ffa3c0', name: { fr: 'Casquette', en: 'Cap' } },
    { k: 'cowboy', price: 500, ic: '🤠', hat: '🤠', col: '#f0b48a', name: { fr: 'Cow-cochon', en: 'Cow-pig' } },
    { k: 'gentle', price: 1000, ic: '🎩', hat: '🎩', col: '#ffc0d4', name: { fr: 'Gentleman', en: 'Gentleman' } },
    { k: 'yeti', price: 2000, ic: '❄️', hat: '❄️', col: '#e8f6ff', name: { fr: 'Cochon yéti', en: 'Yeti pig' } },
    { k: 'roi', price: 4000, ic: '👑', hat: '👑', col: '#ffd34f', name: { fr: 'Roi de la patinoire', en: 'Rink king' } },
  ],
  start(A) {
    G = { lvl: 0, time: 45 + A.lv('time') * 6, hints: 1 + A.lv('hint'), anim: null, dead: null, win: 0, queue: null, hintDir: null, shown: -1, snow: G?.snow || [] };
    next(A); A.hint(A.t().swipe); G.tut = 1;
  },
  down(A, x, y) { G.sw = { x, y, done: false }; },
  move(A, x, y, d) { const s = G.sw; if (!d || !s || s.done) return; const dx = x - s.x, dy = y - s.y; if (Math.hypot(dx, dy) > 28) { s.done = true; push(A, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); } },
  up(A, x, y) { const s = G.sw; G.sw = null; if (s && !s.done) tap(A, x, y); },
  key(A, c, d) {
    if (!d) return;
    const m = { ArrowLeft: 'L', KeyA: 'L', KeyQ: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', KeyZ: 'U', ArrowDown: 'D', KeyS: 'D' }[c];
    if (m) push(A, m); else if (c === 'KeyR') restart(A); else if (c === 'KeyH') useHint(A);
  },
  update, draw,
  idle(A, dt) { if (!G) { G = { lvl: 3, snow: [] }; Object.assign(G, gen(3)); G.px = G.sx; G.py = G.sy; } snowUpd(dt); },
  menu(A) { G = null; },
  info: (A) => A.t().info(A.run ? A.run.score : 0),
});

// ---------- Logique de grille ----------
const at = (g, x, y) => (x < 0 || y < 0 || x >= g.C || y >= g.R) ? 1 : g.cells[y * g.C + x];
// glisse depuis (x,y) ; s'arrête avant un rocher, dans la boue ou tombe dans un trou
function slide(g, x, y, d, gx, gy) {
  const [dx, dy] = DIRS[d]; let n = 0;
  for (;;) {
    const v = at(g, x + dx, y + dy); if (v === 1) break;
    x += dx; y += dy; n++;
    if (v === 2) return { x, y, n, dead: true };
    if (x === gx && y === gy) break;
  }
  return { x, y, n, dead: false };
}
// plus court chemin (en coups) et premier coup à jouer
function solve(g, sx, sy, gx, gy) {
  if (sx === gx && sy === gy) return { par: 0 };
  const seen = new Map([[sy * g.C + sx, null]]), q = [[sx, sy, 0, null]];
  for (let i = 0; i < q.length; i++) {
    const [x, y, k, first] = q[i];
    for (const d of 'LRUD') {
      const r = slide(g, x, y, d, gx, gy); if (r.dead || r.n === 0) continue;
      const id = r.y * g.C + r.x; if (seen.has(id)) continue; seen.set(id, 1);
      const f = first || d;
      if (r.x === gx && r.y === gy) return { par: k + 1, first: f };
      q.push([r.x, r.y, k + 1, f]);
    }
  }
  return null;
}
function gen(L) {
  const C = Math.min(8, 5 + (L / 4 | 0)), R = Math.min(10, 7 + (L / 3 | 0));
  const tmin = Math.min(8, 2 + (L / 2 | 0)), tmax = tmin + 2 + (L > 10 ? 2 : 0);
  let best = null;
  for (let tr = 0; tr < 400; tr++) {
    const g = { C, R, cells: new Array(C * R).fill(0) }, dens = rnd(0.12, 0.24), hole = L >= 5 ? Math.min(0.09, 0.03 + L * 0.003) : 0;
    for (let i = 0; i < g.cells.length; i++) { const r = Math.random(); g.cells[i] = r < dens ? 1 : r < dens + hole ? 2 : 0; }
    const free = []; g.cells.forEach((v, i) => v === 0 && free.push(i)); if (free.length < 6) continue;
    const s = pick(free), sx = s % C, sy = s / C | 0;
    for (let k = 0; k < 20; k++) {
      const gi = pick(free); if (gi === s) continue;
      const gx = gi % C, gy = gi / C | 0, sol = solve(g, sx, sy, gx, gy); if (!sol) continue;
      const lv = Object.assign(g, { sx, sy, gx, gy, par: sol.par });
      if (sol.par >= tmin && sol.par <= tmax) return lv;
      if (!best || sol.par > best.par) best = Object.assign({}, lv, { cells: g.cells.slice() });
    }
  }
  return best;
}

// ---------- Déroulement ----------
function geo() {
  const top = 74, bot = A.H - 118, s = Math.floor(Math.min((A.W - 24) / G.C, (bot - top) / G.R));
  return { s, ox: (A.W - s * G.C) / 2, oy: top + (bot - top - s * G.R) / 2 };
}
const cpos = (x, y) => { const q = geo(); return [q.ox + (x + 0.5) * q.s, q.oy + (y + 0.5) * q.s]; };
function next(A) {
  G.lvl++; Object.assign(G, gen(G.lvl)); G.px = G.sx; G.py = G.sy; G.moves = 0; G.anim = null; G.hintDir = null; G.win = 0;
  G.deco = G.cells.map(() => pick(ROCKS));
  if (G.lvl > 1) A.banner(A.t().lvl + ' ' + G.lvl, A.t().par(G.par), 900);
}
function push(A, d) { if (G.win || G.dead) return; if (G.anim) { G.queue = d; return; } go(A, d); }
function go(A, d) {
  const r = slide(G, G.px, G.py, d, G.gx, G.gy);
  if (r.n === 0) { bump(A, d, 0); return; }
  if (G.tut) { G.tut = 0; A.hint(''); }
  G.moves++; G.hintDir = null; A.Snd.whoosh();
  G.anim = { fx: G.px, fy: G.py, tx: r.x, ty: r.y, t: 0, dur: Math.max(0.09, r.n * 0.06), d, r };
}
function bump(A, d, n) { const [dx, dy] = DIRS[d]; G.bump = { dx, dy, t: 0.15 }; A.Snd.tap(); if (n) A.FX.shake = 4; }
function arrive(A) {
  const a = G.anim; G.anim = null; G.px = a.tx; G.py = a.ty; const [x, y] = cpos(G.px, G.py), q = geo();
  if (a.r.dead) { G.dead = { t: 0.6 }; A.Snd.splat(); A.FX.burst(x, y, ['#3fb6ff', '#bfe6fb', '#fff'], 20, 260, 0.6, 5); return; }
  if (G.px === G.gx && G.py === G.gy) { win(A, x, y); return; }
  bump(A, a.d, 1); A.FX.burst(x + DIRS[a.d][0] * q.s * 0.4, y + DIRS[a.d][1] * q.s * 0.4, ['#fff', '#dff4ff'], 8, 160, 0.4, 4);
  if (G.queue) { const d = G.queue; G.queue = null; go(A, d); }
}
function win(A, x, y) {
  const perfect = G.moves <= G.par, g = 1 + A.lv('gold') * 0.2;
  const c = Math.round((2 + (perfect ? 3 : 0) + (G.lvl / 5 | 0)) * g), bonus = 5 + A.lv('bonus') * 0.75 + (perfect ? 3 : 0);
  A.run.score++; A.run.coins += c; G.time += bonus; G.win = 0.8; G.queue = null;
  A.Snd.oink(); A.Snd.coin(); A.FX.burst(x, y, ['#7a4a24', '#5a3414', '#a0703a'], 26, 380, 0.8, 6); A.FX.emo(x, y, perfect ? '⭐' : '💩', perfect ? 5 : 2, 280, 0.9, 22);
  A.FX.text(x, y - 40, (perfect ? A.t().perfect + ' ' : '') + '+' + bonus.toFixed(perfect ? 0 : 1).replace('.0', '') + ' s', perfect ? '#ffe14f' : '#fff', perfect ? 28 : 22);
  A.FX.text(x, y - 10, '+' + c + ' 🪙', '#ffe14f', 18);
}
function restart(A) { if (G.anim || G.win || G.dead) return; if (G.px === G.sx && G.py === G.sy) return; G.px = G.sx; G.py = G.sy; G.moves = 0; G.hintDir = null; A.Snd.pop(); }
function useHint(A) {
  if (G.anim || G.win || G.dead) return;
  if (G.hints <= 0) { A.toast(A.t().hintNone); A.Snd.tap(); return; }
  const s = solve(G, G.px, G.py, G.gx, G.gy); if (!s || !s.first) { restart(A); return; }
  G.hints--; G.hintDir = s.first; A.Snd.up();
}
function btns() { const y = A.H - 58; return [{ k: 'hint', x: A.W / 2 - 110, y }, { k: 'reset', x: A.W / 2 + 110, y }]; }
function tap(A, x, y) { for (const b of btns()) if (Math.hypot(x - b.x, y - b.y) < 38) { b.k === 'hint' ? useHint(A) : restart(A); return; } }

function update(A, dt) {
  snowUpd(dt);
  if (G.bump) { G.bump.t -= dt; if (G.bump.t <= 0) G.bump = null; }
  if (G.win) { G.win -= dt; if (G.win <= 0) next(A); }
  else if (G.dead) { G.dead.t -= dt; if (G.dead.t <= 0) { G.dead = null; G.px = G.sx; G.py = G.sy; G.moves = 0; G.time -= 3; A.FX.text(A.W / 2, A.H / 2, A.t().splash, '#bfe6fb', 26); } }
  else if (G.anim) {
    const a = G.anim; a.t += dt; if (Math.random() < 0.6) { const p = pigPos(); A.FX.burst(p[0], p[1] + geo().s * 0.3, ['#fff', '#e8f6ff'], 1, 60, 0.35, 3, 0); }
    if (a.t >= a.dur) arrive(A);
  }
  if (!G.win) G.time -= dt;
  const s = Math.max(0, Math.ceil(G.time));
  if (s !== G.shown) { G.shown = s; A.mid(s + ' s', A.t().lvl + ' ' + G.lvl); if (s <= 5 && s > 0) A.Snd.tone('square', 880, 880, 0.05, 0.08); }
  if (G.time <= 0) { G.time = 0; A.die(); }
}
function pigPos() {
  const a = G.anim; if (!a) return cpos(G.px, G.py);
  const k = clamp(a.t / a.dur, 0, 1), e = k * k * (3 - 2 * k) * 0.3 + k * 0.7;
  return cpos(a.fx + (a.tx - a.fx) * e, a.fy + (a.ty - a.fy) * e);
}

// ---------- Dessin ----------
function snowUpd(dt) {
  const S = G.snow; while (S.length < 40) S.push({ x: Math.random(), y: Math.random(), v: rnd(0.03, 0.08), r: rnd(1, 3) });
  for (const f of S) { f.y += f.v * dt; f.x += Math.sin(A.time + f.y * 9) * 0.0006; if (f.y > 1) { f.y = 0; f.x = Math.random(); } }
}
function rr(cx, x, y, w, h, r) { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); }
function draw(A, cx) {
  const W = A.W, H = A.H, gr = cx.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#1b3a5a'); gr.addColorStop(1, '#3a7aa8'); cx.fillStyle = gr; cx.fillRect(-20, -20, W + 40, H + 40);
  cx.fillStyle = '#ffffffaa'; for (const f of G?.snow || []) { cx.beginPath(); cx.arc(f.x * W, f.y * H, f.r, 0, 6.283); cx.fill(); }
  if (!G || !G.cells) return;
  const { s, ox, oy } = geo();
  // plateau
  cx.fillStyle = '#4a2a14'; rr(cx, ox - 8, oy - 8, s * G.C + 16, s * G.R + 16, 18); cx.fill();
  for (let y = 0; y < G.R; y++) for (let x = 0; x < G.C; x++) {
    const v = G.cells[y * G.C + x], X = ox + x * s, Y = oy + y * s;
    cx.fillStyle = (x + y) % 2 ? '#cdeeff' : '#bde5fb'; cx.fillRect(X, Y, s + 0.5, s + 0.5);
    cx.strokeStyle = '#ffffff99'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(X + s * 0.2, Y + s * 0.3); cx.lineTo(X + s * 0.4, Y + s * 0.15); cx.stroke();
    if (v === 2) { cx.fillStyle = '#0d3a66'; cx.beginPath(); cx.ellipse(X + s / 2, Y + s / 2, s * 0.42, s * 0.36, 0, 0, 6.283); cx.fill(); cx.strokeStyle = '#7fd0ff'; cx.lineWidth = 3; cx.stroke();
      cx.strokeStyle = '#3fb6ff88'; cx.lineWidth = 2; cx.beginPath(); cx.arc(X + s / 2, Y + s / 2, s * (0.12 + (A.time * 0.15 % 0.2)), 0, 6.283); cx.stroke(); }
  }
  // boue
  const [gx, gy] = cpos(G.gx, G.gy);
  cx.fillStyle = '#6a3a18'; cx.beginPath(); cx.ellipse(gx, gy, s * 0.44, s * 0.36, 0, 0, 6.283); cx.fill(); cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3; cx.stroke();
  cx.fillStyle = '#8a5428'; for (let i = 0; i < 3; i++) { const b = (A.time * 0.7 + i / 3) % 1; cx.globalAlpha = 1 - b; cx.beginPath(); cx.arc(gx + (i - 1) * s * 0.18, gy - b * s * 0.1, s * 0.05 + b * s * 0.06, 0, 6.283); cx.fill(); }
  cx.globalAlpha = 1;
  // rochers
  for (let y = 0; y < G.R; y++) for (let x = 0; x < G.C; x++) if (G.cells[y * G.C + x] === 1) { const [X, Y] = cpos(x, y); A.emoji(cx, G.deco ? G.deco[y * G.C + x] : '🪨', X, Y, s * 0.82); }
  // départ
  const [sx, sy] = cpos(G.sx, G.sy); cx.strokeStyle = '#ffffffcc'; cx.setLineDash([5, 5]); cx.lineWidth = 2; cx.beginPath(); cx.arc(sx, sy, s * 0.38, 0, 6.283); cx.stroke(); cx.setLineDash([]);
  // cochon
  let [px, py] = pigPos(); const sk = A.skin(); let r = s * 0.36, ang = 0, face = 'happy';
  if (G.anim) { ang = Math.sin(A.time * 30) * 0.15; face = 'eat'; }
  if (G.bump) { const k = G.bump.t / 0.15; px += G.bump.dx * s * 0.12 * k; py += G.bump.dy * s * 0.12 * k; face = 'hurt'; }
  if (G.dead) { r *= Math.max(0.05, G.dead.t / 0.6); ang = A.time * 12; face = 'hurt'; }
  if (G.win) { r *= 1 + Math.sin((0.8 - G.win) * 12) * 0.12; py += s * 0.08; }
  // aussi en pause et sur l'écran « continuer », sinon le cochon disparaît
  if (['play', 'menu', 'pause', 'revive'].includes(A.state)) A.pig(cx, px, py, r, { col: sk.col, hat: sk.hat, ang, face, blink: (A.time % 3.2) < 0.12 });
  // indice
  if (G.hintDir) {
    const [dx, dy] = DIRS[G.hintDir], k = (Math.sin(A.time * 8) + 1) * 0.5;
    cx.save(); cx.translate(px + dx * s * (0.7 + k * 0.15), py + dy * s * (0.7 + k * 0.15)); cx.rotate(Math.atan2(dy, dx));
    cx.fillStyle = '#ffe14f'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(s * 0.3, 0); cx.lineTo(-s * 0.1, -s * 0.25); cx.lineTo(-s * 0.1, s * 0.25); cx.closePath(); cx.fill(); cx.stroke(); cx.restore();
  }
  if (A.state === 'play' || A.state === 'pause' || A.state === 'revive') {
    // boutons et coups
    for (const b of btns()) {
      cx.fillStyle = '#fff4dd'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4; cx.beginPath(); cx.arc(b.x, b.y, 32, 0, 6.283); cx.fill(); cx.stroke();
      A.emoji(cx, b.k === 'hint' ? '💡' : '🔄', b.x, b.y, 30, 0, b.k === 'hint' && G.hints <= 0 ? 0.35 : 1);
      if (b.k === 'hint') { cx.fillStyle = '#ff6b9a'; cx.beginPath(); cx.arc(b.x + 24, b.y - 22, 13, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '16px "Lilita One",cursive'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(G.hints, b.x + 24, b.y - 21); }
    }
    cx.font = '20px "Lilita One",cursive'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 4; cx.strokeStyle = '#4a2a14';
    const tx = `${G.moves} / ${G.par} ⭐`; cx.strokeText(tx, W / 2, H - 58); cx.fillStyle = G.moves > G.par ? '#ffb0b0' : '#fff'; cx.fillText(tx, W / 2, H - 58);
    if (G.time < 6 && !G.win) { cx.fillStyle = `rgba(255,60,60,${0.12 + Math.sin(A.time * 10) * 0.08})`; cx.fillRect(0, 0, W, H); }
  }
  A.FX.draw(cx);
}
})();
