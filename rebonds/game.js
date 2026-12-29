// Cochons Rebonds : vise, lâche une rafale de cochons qui rebondissent et casse les blocs avant qu'ils n'arrivent en bas.
'use strict';
(() => {
const { rnd, clamp } = Arcade;
const COLS = 7, ROWS = 10;
let G = null;
const A = Arcade.create({
  id: 'rebonds',
  title: { fr: ['Cochons', 'Rebonds'], en: ['Bouncy', 'Pigs'] },
  colors: { a: '#ff6b9a', b: '#5ad1ff', bg: '#1a2240' },
  revive: (A) => { G.blocks = G.blocks.filter(b => b.r < ROWS - 4); G.items = G.items.filter(b => b.r < ROWS - 4); G.phase = 'aim'; A.hint(''); },
  txt: {
    fr: { sub: 'Vise, lâche la rafale de cochons, casse tout !', tap: 'Glisse pour viser, lâche pour tirer', fast: 'Maintiens pour accélérer', turn: 'Tour', balls: 'cochons',
      info: (s) => `Tour atteint : ${s}`, bomb: 'BOUM !', combo: 'Combo', perfect: '✨ PARFAIT ✨' },
    en: { sub: 'Aim, release the pig barrage, smash everything!', tap: 'Drag to aim, release to shoot', fast: 'Hold to speed up', turn: 'Turn', balls: 'pigs',
      info: (s) => `Reached turn: ${s}`, bomb: 'BOOM!', combo: 'Combo', perfect: '✨ PERFECT ✨' },
  },
  ups: [
    { k: 'balls', ic: '🐷', base: 80, max: 5, name: { fr: 'Portée de porcelets', en: 'Piglet litter' }, desc: { fr: '+1 cochon au départ', en: '+1 pig at start' } },
    { k: 'aim', ic: '🎯', base: 60, max: 4, name: { fr: 'Viseur', en: 'Scope' }, desc: { fr: 'Ligne de visée plus longue', en: 'Longer aiming line' } },
    { k: 'bomb', ic: '💣', base: 120, max: 4, name: { fr: 'Dynamite', en: 'Dynamite' }, desc: { fr: 'Plus de bombes dans les blocs', en: 'More bombs among the blocks' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', col: '#ffa3c0', name: { fr: 'Porcelet rose', en: 'Pink piglet' } },
    { k: 'boar', price: 300, ic: '🐗', col: '#8a5a3a', name: { fr: 'Marcassin', en: 'Boarlet' } },
    { k: 'gold', price: 800, ic: '🥇', col: '#ffd34f', name: { fr: 'Cochon en or', en: 'Golden pig' } },
    { k: 'zombie', price: 1500, ic: '🧟', col: '#8ad06a', name: { fr: 'Cochon zombie', en: 'Zombie pig' } },
    { k: 'rainbow', price: 3000, ic: '🌈', col: 'rainbow', name: { fr: 'Cochon arc-en-ciel', en: 'Rainbow pig' } },
    { k: 'ghost', price: 6000, ic: '👻', col: '#e8f0ff', name: { fr: 'Cochon fantôme', en: 'Ghost pig' } },
  ],
  start(A) {
    G = { turn: 0, n: 1 + A.lv('balls'), blocks: [], items: [], balls: [], phase: 'aim', lx: 0.5, nextLx: null, aim: null, shot: 0, queue: 0, qt: 0, combo: 0, fast: 1, ft: 0 };
    newRow(A); newRow(A); A.mid(G.n, A.t().balls);
    A.hint(A.t().tap);
  },
  down(A, x, y) { if (G.phase === 'aim') setAim(A, x, y); },
  move(A, x, y, d) { if (d && G.phase === 'aim') setAim(A, x, y); },
  up(A, x, y) { if (G.phase === 'aim' && G.aim) fire(A); G.aim = null; },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.turn : 0),
  bonusCoins: (A) => Math.floor(G.turn / 3),
  fmtScore: s => String(s),
});

function geo() {
  const W = A.W, H = A.H, top = 70, bot = 70;
  const cs = Math.floor(Math.min((W - 16) / COLS, (H - top - bot) / (ROWS + 0.5)));
  const fw = cs * COLS, fx = (W - fw) / 2, fy = top, fh = cs * ROWS + cs * 0.5;
  return { cs, fx, fy, fw, fh, by: fy + fh, br: Math.max(5, cs * 0.17) };
}

function newRow(A) {
  G.turn++; A.run.score = G.turn;
  for (const b of G.blocks) b.r++;
  for (const it of G.items) it.r++;
  const cols = [...Array(COLS).keys()].sort(() => Math.random() - 0.5);
  const nb = clamp(2 + (Math.random() * 3 | 0) + (G.turn > 15 ? 1 : 0), 2, COLS - 1);
  for (let i = 0; i < nb; i++) {
    const c = cols[i], dbl = Math.random() < 0.25 && G.turn > 4;
    const bomb = Math.random() < 0.03 + A.lv('bomb') * 0.025;
    G.blocks.push({ r: 0, c, hp: bomb ? 1 : G.turn * (dbl ? 2 : 1), max: G.turn * (dbl ? 2 : 1), bomb, hit: 0 });
  }
  G.items.push({ r: 0, c: cols[nb], ty: 'ball' });
  if (nb + 1 < COLS && Math.random() < 0.55) G.items.push({ r: 0, c: cols[nb + 1], ty: 'coin' });
  // perdu si un bloc touche le bas
  if (G.blocks.some(b => b.r >= ROWS - 1)) { G.phase = 'dead'; A.Snd.lose(); A.FX.shake = 14; A.after(() => A.die(), 500); }
  G.items = G.items.filter(it => it.r < ROWS - 1);
}

function setAim(A, x, y) {
  const g = geo(), sx = g.fx + G.lx * g.fw, sy = g.by;
  let dx = x - sx, dy = y - sy;
  if (dy > -10) { G.aim = null; return; }
  const a = Math.atan2(dy, dx), lim = 0.14;
  const ac = clamp(a, -Math.PI + lim, -lim);
  G.aim = { x: Math.cos(ac), y: Math.sin(ac) };
}

function fire(A) {
  G.phase = 'fly'; G.queue = G.n; G.qt = 0; G.shot = { ...G.aim }; G.nextLx = null; G.combo = 0; G.ft = 0; G.back = 0;
  A.hint(''); A.Snd.whoosh();
}

function blockRect(g, b) { return { x: g.fx + b.c * g.cs + 2, y: g.fy + b.r * g.cs + 2, w: g.cs - 4, h: g.cs - 4 }; }

function hitBlock(A, b, g) {
  b.hp--; b.hit = 0.1; A.Snd.tone('square', 300 + Math.min(900, G.combo * 12), 200, 0.04, 0.06); G.combo++;
  if (b.hp <= 0 || b.bomb) {
    b.dead = true; const r = blockRect(g, b);
    A.FX.burst(r.x + r.w / 2, r.y + r.h / 2, [colFor(b), '#fff'], 12, 250, 0.6, 5);
    A.run.coins += 0; A.Snd.pop();
    if (b.bomb) {
      A.Snd.boom(); A.FX.shake = 10; A.FX.emo(r.x + r.w / 2, r.y + r.h / 2, '💥', 4, 200, 0.7, 30); A.banner(A.t().bomb);
      for (const o of G.blocks) if (!o.dead && o !== b && Math.abs(o.r - b.r) <= 1 && Math.abs(o.c - b.c) <= 1) { o.hp = Math.max(0, o.hp - Math.ceil(o.max * 0.6 + 2)); if (o.hp <= 0) { o.dead = true; const q = blockRect(g, o); A.FX.burst(q.x + q.w / 2, q.y + q.h / 2, colFor(o), 10, 250); } }
    }
  }
}

function colFor(b) {
  if (b.bomb) return '#3a3a3a';
  const t = clamp(b.hp / Math.max(1, G.turn * 1.5), 0, 1);
  const cs = ['#5ad16a', '#ffd34f', '#ff9a3f', '#ff4f6a', '#b05aff'];
  return cs[Math.min(4, t * 5 | 0)];
}

function update(A, dt) {
  const g = geo();
  for (const b of G.blocks) if (b.hit > 0) b.hit -= dt;
  if (G.phase !== 'fly') return;
  G.ft += dt;
  const speedUp = A.ptr.down || A.keys.Space ? 3 : 1;
  if (G.ft > 2.5 && G.ft < 2.6 && speedUp === 1) A.hint(A.t().fast);
  const sdt = dt * speedUp, sp = g.cs * 14;
  // tirs en rafale
  G.qt -= sdt;
  while (G.queue > 0 && G.qt <= 0) { G.balls.push({ x: g.fx + G.lx * g.fw, y: g.by - g.br, vx: G.shot.x * sp, vy: G.shot.y * sp, t: 0 }); G.queue--; G.qt += 0.07; }
  const steps = Math.ceil(sdt * sp / (g.br * 0.8));
  const h = sdt / steps;
  for (let s = 0; s < steps; s++) {
    for (const b of G.balls) {
      if (b.home) continue;
      b.t += h;
      b.x += b.vx * h; b.y += b.vy * h;
      if (b.x < g.fx + g.br) { b.x = g.fx + g.br; b.vx = Math.abs(b.vx); }
      if (b.x > g.fx + g.fw - g.br) { b.x = g.fx + g.fw - g.br; b.vx = -Math.abs(b.vx); }
      if (b.y < g.fy + g.br) { b.y = g.fy + g.br; b.vy = Math.abs(b.vy); }
      // évite les trajectoires presque horizontales infinies
      if (Math.abs(b.vy) < sp * 0.08) b.vy = (b.vy < 0 ? -1 : 1) * sp * 0.08;
      if (b.y >= g.by - g.br && b.vy > 0) {
        b.home = true; b.y = g.by - g.br; G.back++;
        if (G.nextLx == null) G.nextLx = clamp((b.x - g.fx) / g.fw, 0.03, 0.97);
        continue;
      }
      for (const bl of G.blocks) {
        if (bl.dead) continue;
        const r = blockRect(g, bl);
        const nx = clamp(b.x, r.x, r.x + r.w), ny = clamp(b.y, r.y, r.y + r.h);
        const dx = b.x - nx, dy = b.y - ny;
        if (dx * dx + dy * dy < g.br * g.br) {
          // côté touché : on regarde la plus petite pénétration
          const pl = b.x + g.br - r.x, pr = r.x + r.w - (b.x - g.br), pt = b.y + g.br - r.y, pb = r.y + r.h - (b.y - g.br);
          const m = Math.min(pl, pr, pt, pb);
          if (m === pl) { b.vx = -Math.abs(b.vx); b.x = r.x - g.br; } else if (m === pr) { b.vx = Math.abs(b.vx); b.x = r.x + r.w + g.br; }
          else if (m === pt) { b.vy = -Math.abs(b.vy); b.y = r.y - g.br; } else { b.vy = Math.abs(b.vy); b.y = r.y + r.h + g.br; }
          hitBlock(A, bl, g);
          break;
        }
      }
      for (const it of G.items) {
        if (it.got) continue;
        const ix = g.fx + (it.c + 0.5) * g.cs, iy = g.fy + (it.r + 0.5) * g.cs;
        if (Math.hypot(b.x - ix, b.y - iy) < g.cs * 0.3 + g.br) {
          it.got = true;
          if (it.ty === 'ball') { G.n++; A.Snd.coin(); A.FX.text(ix, iy, '+1 🐷', '#ffa3c0'); A.mid(G.n, A.t().balls); }
          else { const c = Math.round(2 * (1 + A.lv('gold') * 0.2)); A.run.coins += c; A.Snd.coin(); A.FX.text(ix, iy, '+' + c + ' 🪙', '#ffe14f'); }
        }
      }
    }
  }
  G.blocks = G.blocks.filter(b => !b.dead); G.items = G.items.filter(i => !i.got);
  if (G.queue === 0 && G.balls.length && G.balls.every(b => b.home)) {
    G.balls = []; G.lx = G.nextLx ?? G.lx; A.hint('');
    if (G.combo >= 25) { A.banner(A.t().combo + ' x' + G.combo); Portal.happy(); }
    if (!G.blocks.length) { A.run.coins += 5; A.banner(A.t().perfect); A.Snd.win(); }
    newRow(A);
    if (G.phase === 'fly') G.phase = 'aim';
  }
}

function drawBall(cx, x, y, r, col, t) {
  if (col === 'rainbow') col = `hsl(${(t * 300 + x) % 360},90%,65%)`;
  cx.fillStyle = col; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 1.5;
  cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#4a2a14'; cx.beginPath(); cx.arc(x - r * 0.25, y + r * 0.2, r * 0.13, 0, 6.283); cx.arc(x + r * 0.25, y + r * 0.2, r * 0.13, 0, 6.283); cx.fill();
}

function draw(A, cx) {
  const W = A.W, H = A.H, g = geo();
  cx.fillStyle = '#1a2240'; cx.fillRect(-20, -20, W + 40, H + 40);
  cx.fillStyle = '#232d55'; cx.fillRect(g.fx, g.fy, g.fw, g.fh);
  cx.strokeStyle = '#ffffff10'; cx.lineWidth = 1;
  for (let i = 1; i < COLS; i++) { cx.beginPath(); cx.moveTo(g.fx + i * g.cs, g.fy); cx.lineTo(g.fx + i * g.cs, g.by); cx.stroke(); }
  // ligne de danger
  cx.fillStyle = '#ff4f6a33'; cx.fillRect(g.fx, g.fy + (ROWS - 1) * g.cs, g.fw, g.cs * 1.5);
  if (!G) { // menu : petits blocs décoratifs
    for (let i = 0; i < 14; i++) { const c = i % COLS, r = (i / COLS | 0) * 2 + 1; cx.fillStyle = ['#5ad16a', '#ffd34f', '#ff9a3f', '#ff4f6a'][i % 4]; cx.fillRect(g.fx + c * g.cs + 2, g.fy + r * g.cs + 2 + Math.sin(A.time * 2 + i) * 3, g.cs - 4, g.cs - 4); }
    return;
  }
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (const b of G.blocks) {
    const r = blockRect(g, b), s = b.hit > 0 ? 3 : 0;
    cx.fillStyle = colFor(b); cx.beginPath(); cx.roundRect(r.x - s, r.y - s, r.w + s * 2, r.h + s * 2, 6); cx.fill();
    cx.strokeStyle = '#0005'; cx.lineWidth = 2; cx.stroke();
    if (b.bomb) Arcade.emoji(cx, '💣', r.x + r.w / 2, r.y + r.h / 2, r.w * 0.7);
    else { cx.fillStyle = '#2a1a10'; cx.font = `${Math.floor(g.cs * (b.hp > 99 ? 0.32 : 0.4))}px "Lilita One",cursive`; cx.fillText(b.hp, r.x + r.w / 2, r.y + r.h / 2 + 1); }
  }
  for (const it of G.items) {
    const ix = g.fx + (it.c + 0.5) * g.cs, iy = g.fy + (it.r + 0.5) * g.cs, p = 1 + Math.sin(A.time * 5) * 0.08;
    if (it.ty === 'ball') { cx.strokeStyle = '#ffa3c0'; cx.lineWidth = 3; cx.beginPath(); cx.arc(ix, iy, g.cs * 0.28 * p, 0, 6.283); cx.stroke(); drawBall(cx, ix, iy, g.br, '#ffa3c0', A.time); }
    else Arcade.emoji(cx, '🪙', ix, iy, g.cs * 0.45 * p);
  }
  const col = A.skin().col || '#ffa3c0';
  for (const b of G.balls) if (!b.home || true) drawBall(cx, b.x, b.y, g.br, col, A.time);
  // lanceur
  const sx = g.fx + G.lx * g.fw;
  if (G.phase === 'aim') {
    Arcade.pig(cx, sx, g.by + g.cs * 0.55, g.cs * 0.38, { face: 'happy', col: col === 'rainbow' ? '#ffa3c0' : col });
    cx.fillStyle = '#fff'; cx.font = `${Math.floor(g.cs * 0.32)}px "Lilita One",cursive`; cx.fillText('x' + G.n, sx + g.cs * 0.75, g.by + g.cs * 0.55);
    if (G.aim) {
      // ligne de visée avec un rebond
      const len = g.fh * (0.55 + A.lv('aim') * 0.15);
      let x = sx, y = g.by - g.br, vx = G.aim.x, vy = G.aim.y, d = 0; cx.fillStyle = '#fff';
      while (d < len) { x += vx * 6; y += vy * 6; d += 6; if (x < g.fx + g.br || x > g.fx + g.fw - g.br) vx = -vx; if (y < g.fy + g.br) vy = -vy; if (d % 18 < 6) { cx.globalAlpha = 1 - d / len; cx.beginPath(); cx.arc(x, y, 3, 0, 6.283); cx.fill(); } }
      cx.globalAlpha = 1;
    }
  } else if (G.nextLx != null) drawBall(cx, g.fx + G.nextLx * g.fw, g.by - g.br, g.br, col, A.time);
  A.FX.draw(cx);
}
})();
