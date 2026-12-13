// Gardien Cochon : un doigt. Touche l'endroit du but où va le tir, le gardien plonge.
// Ballons, pastèques, poulets… à arrêter. Les bombes, surtout pas ! Trois buts encaissés = fin.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const TAU = Math.PI * 2;
const SHOTS = [
  { k: 'ball', ch: '⚽', from: 0, pts: 1 },
  { k: 'melon', ch: '🍉', from: 3, pts: 2 },
  { k: 'chick', ch: '🐔', from: 6, pts: 3 },
  { k: 'bomb', ch: '💣', from: 8, pts: 2 },
  { k: 'egg', ch: '🥚', from: 12, pts: 3 },
  { k: 'cheese', ch: '🧀', from: 16, pts: 4 },
];
const SHOOTERS = ['🐮', '🐺', '🦊', '🐻', '🐸', '🦆', '🐐', '🦍'];
let G = null;
const A = Arcade.create({
  id: 'gardien',
  title: { fr: ['Gardien', 'Cochon'], en: ['Pig', 'Keeper'] },
  colors: { a: '#5ad16a', b: '#ffe14f', bg: '#3a8a3a' },
  revive: (A) => { G.lives = 1; nextShot(A, 1); },
  txt: {
    fr: { sub: 'Arrête tout… sauf les bombes !', tap: 'Touche le but là où part le tir', save: ['Arrêt !', 'Parade !', 'Le mur !', 'Incroyable !'], goal: 'BUT…', bomb: 'BOUM !', dodge: 'Bien esquivé !',
      info: n => `Arrêts : ${n}`, warn: 'Une bombe ! Ne la touche pas' },
    en: { sub: 'Stop everything… except the bombs!', tap: 'Tap the goal where the shot is going', save: ['Save!', 'Great save!', 'The wall!', 'Unreal!'], goal: 'GOAL…', bomb: 'BOOM!', dodge: 'Nice dodge!',
      info: n => `Saves: ${n}`, warn: 'A bomb! Don\'t touch it' },
  },
  ups: [
    { k: 'gloves', ic: '🧤', base: 60, max: 5, name: { fr: 'Gros gants', en: 'Big gloves' }, desc: { fr: 'Arrête de plus loin', en: 'Wider reach' } },
    { k: 'speed', ic: '⚡', base: 70, max: 5, name: { fr: 'Détente', en: 'Spring legs' }, desc: { fr: 'Plonge plus vite', en: 'Dive faster' } },
    { k: 'post', ic: '🥅', base: 200, max: 2, mul: 3, name: { fr: 'Poteau chanceux', en: 'Lucky post' }, desc: { fr: 'Un but de plus autorisé', en: 'One more goal allowed' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Prime de match', en: 'Match bonus' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, hat: '', ic: '🐷', col: '#ffa3c0', shirt: '#ffcf3f', name: { fr: 'Gardien', en: 'Keeper' } },
    { k: 'cap', price: 250, hat: '🧢', col: '#ffa3c0', shirt: '#3fa9ff', name: { fr: 'Casquette', en: 'Cap' } },
    { k: 'viking', price: 600, hat: '🪖', col: '#ffb8a0', shirt: '#8a5a2a', name: { fr: 'Casque', en: 'Helmet' } },
    { k: 'king', price: 1200, hat: '👑', col: '#ffd0a0', shirt: '#b05aff', name: { fr: 'Roi des cages', en: 'King of the net' } },
    { k: 'robot', price: 2500, hat: '🤖', col: '#c8d8e8', shirt: '#5a6a7a', name: { fr: 'Robot-gardien', en: 'Robo-keeper' } },
    { k: 'octo', price: 5000, hat: '🐙', col: '#ff8ad0', shirt: '#ff4f86', name: { fr: 'Pieuvre', en: 'Octopus' } },
  ],
  start(A) {
    G = { n: 0, saves: 0, combo: 0, lives: 3 + A.lv('post'), kx: 0.5, ky: 0.75, tx: 0.5, ty: 0.75, shot: null, wait: 0.8, bits: [], flash: 0 };
    A.hint(A.t().tap); nextShot(A, 0.8);
  },
  down(A, x, y) { aim(A, x, y); },
  move(A, x, y, d) { if (d) aim(A, x, y); },
  key(A, c, d) {
    if (!d || !G) return;
    const m = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, -0.4], ArrowDown: [0, 0.4] }[c];
    if (m) { G.tx = clamp(G.tx + m[0], 0.05, 0.95); G.ty = clamp(G.ty + m[1], 0.1, 0.9); }
  },
  update, draw,
  idle(A, dt) { if (!G) G = { menu: true, kx: 0.5, ky: 0.7, bits: [] }; G.kx = 0.5 + Math.sin(A.time * 2) * 0.3; },
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.saves : 0),
});

function geo() {
  const W = A.W, H = A.H, s = Math.min(W / 400, H / 760);
  const gw = Math.min(W * 0.9, 520 * s), gx = (W - gw) / 2, gy = H * 0.19, gh = gw * 0.55;
  return { s, gx, gy, gw, gh, sx: W / 2, sy: H * 0.84 };
}
// coordonnées relatives au but (0..1) -> écran
const gp = (u, v) => { const g = geo(); return [g.gx + u * g.gw, g.gy + v * g.gh]; };

function aim(A, x, y) {
  if (!G || G.menu) return;
  const g = geo();
  G.tx = clamp((x - g.gx) / g.gw, 0.04, 0.96);
  G.ty = clamp((y - g.gy) / g.gh, 0.1, 0.9);
  if (!G.hinted) { G.hinted = true; A.hint(''); }
}

function nextShot(A, wait) { G.shot = null; G.wait = wait; G.tx = 0.5; G.ty = 0.75; }

function launch(A) {
  G.n++;
  const pool = SHOTS.filter(s => G.n >= s.from || (s.k === 'ball'));
  const t = G.n > 3 && Math.random() < 0.55 ? pick(pool) : SHOTS[0];
  const dur = Math.max(0.42, 1.05 - G.n * 0.022) * (t.k === 'egg' ? 1.25 : 1);
  G.shot = { t, p: 0, dur, run: 0.55, u: rnd(0.06, 0.94), v: rnd(0.15, 0.85), curve: G.n > 5 ? rnd(-0.25, 0.25) : 0, who: pick(SHOOTERS), spin: 0 };
  if (t.k === 'bomb' && !G.bombSeen) { G.bombSeen = true; A.banner(A.t().warn, '💣', 1600); G.shot.run = 1.4; }
}

function update(A, dt) {
  const g = geo();
  for (const b of G.bits) { b.vy += 1200 * g.s * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt; }
  G.bits = G.bits.filter(b => b.l > 0);
  G.flash = Math.max(0, G.flash - dt);
  // le gardien plonge vers la cible
  const sp = (2.6 + A.lv('speed') * 0.3) * dt;
  const dx = G.tx - G.kx, dy = G.ty - G.ky, d = Math.hypot(dx, dy * 0.42);
  if (d > 0.001) { const m = Math.min(1, sp / d); G.kx += dx * m; G.ky += dy * m; }
  if (!G.shot) { G.wait -= dt; if (G.wait <= 0) launch(A); return; }
  const S = G.shot;
  if (S.run > 0) { S.run -= dt; return; }
  S.p += dt / S.dur; S.spin += dt * 12;
  if (S.p >= 1) resolve(A);
}

function ballPos(S) {
  const g = geo(), p = Math.min(1, S.p);
  const [ex, ey] = gp(S.u, S.v);
  let x = g.sx + (ex - g.sx) * p + Math.sin(p * Math.PI) * S.curve * g.gw;
  if (S.t.k === 'chick') x += Math.sin(p * 18) * 30 * g.s * (1 - p);
  const ease = S.t.k === 'egg' ? p * p : p;
  const y = g.sy + (ey - g.sy) * ease - Math.sin(p * Math.PI) * 60 * g.s;
  return [x, y, 1.15 - 0.55 * p];
}

function resolve(A) {
  const S = G.shot, T = A.t(), g = geo();
  const reach = 0.16 * (1 + A.lv('gloves') * 0.1);
  const dist = Math.hypot(S.u - G.kx, (S.v - G.ky) * 0.42);
  const [x, y] = gp(S.u, S.v);
  const touched = dist < reach;
  if (S.t.k === 'bomb') {
    if (touched) { lose(A, T.bomb); boom(x, y, ['#ff8a2a', '#ffe14f', '#333'], 40); A.Snd.boom(); A.FX.emo(x, y, '💥', 5, 350, 0.9, 30); }
    else { A.run.score += 1; A.Snd.pop(); A.FX.text(x, y, T.dodge, '#ffe14f'); boom(x, y, ['#ff8a2a', '#ffe14f'], 16); A.Snd.boom(); }
    nextShot(A, 0.5); return;
  }
  if (touched) {
    G.saves++; G.combo++;
    const pts = S.t.pts * (1 + Math.min(4, G.combo / 5 | 0));
    A.run.score += pts;
    const c = Math.round((1 + pts / 2) * (1 + A.lv('gold') * 0.2)); A.run.coins += c;
    A.Snd.hit(); A.Snd.coin(); A.FX.shake = 6;
    if (S.t.k === 'melon') { boom(x, y, ['#d8303a', '#ff5a6a', '#2f8a3b', '#111'], 30); A.Snd.splat(); }
    else if (S.t.k === 'chick') A.FX.emo(x, y, '🪶', 8, 300, 1, 18);
    else if (S.t.k === 'egg') { boom(x, y, ['#fff', '#ffd34f'], 20); A.Snd.splat(); }
    else boom(x, y, ['#fff', '#ddd'], 10);
    A.FX.text(x, y - 30 * g.s, '+' + pts, '#fff', 28);
    if (G.combo % 5 === 0) A.banner(pick(T.save), 'Combo ' + G.combo);
    else A.FX.text(x, y + 10 * g.s, pick(T.save), '#ffe14f');
    if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
  } else { lose(A, T.goal); A.Snd.splat(); }
  nextShot(A, Math.max(0.35, 0.8 - G.n * 0.01));
}

function lose(A, txt) {
  G.lives--; G.combo = 0; G.flash = 0.4; A.FX.shake = 14; A.Snd.lose();
  if (navigator.vibrate) try { navigator.vibrate(150); } catch (e) {}
  A.banner(txt, '❤️ ' + Math.max(0, G.lives));
  if (G.lives <= 0) setTimeout(() => A.die(), 500);
}

function boom(x, y, cols, n) { const g = geo(); for (let i = 0; i < n; i++) G.bits.push({ x, y, vx: rnd(-320, 320) * g.s, vy: rnd(-420, 60) * g.s, l: rnd(0.4, 0.9), c: pick(cols), r: rnd(2, 6) * g.s }); }

// ---------- dessin ----------
function keeper(cx, x, y, r, tilt, sk, face) {
  cx.save(); cx.translate(x, y); cx.rotate(tilt);
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = Math.max(1.5, r * 0.09);
  cx.fillStyle = sk.col || '#ffa3c0';
  for (const s of [-1, 1]) { cx.beginPath(); cx.roundRect(s * r * 1.3 - r * 0.2, -r * 0.9, r * 0.4, r * 1.3, r * 0.15); cx.fill(); cx.stroke(); Arcade.emoji(cx, '🧤', s * r * 1.3, -r * 1.05, r * 0.75); }
  cx.fillStyle = sk.shirt || '#ffcf3f'; cx.beginPath(); cx.roundRect(-r * 0.85, -r * 0.2, r * 1.7, r * 1.5, r * 0.4); cx.fill(); cx.stroke();
  cx.fillStyle = '#fff'; cx.font = `900 ${r * 0.7}px Nunito,sans-serif`; cx.textAlign = 'center'; cx.fillText('1', 0, r * 0.85);
  Arcade.pig(cx, 0, -r * 0.6, r * 0.75, { col: sk.col, hat: sk.hat, face });
  cx.restore();
}

function draw(A, cx) {
  const W = A.W, H = A.H, g = geo(), s = g.s;
  // ciel, tribunes, pelouse
  cx.fillStyle = '#2a3a6a'; cx.fillRect(-20, -20, W + 40, g.gy + g.gh * 0.2);
  for (let i = 0; i < 26; i++) { const x = (i % 13) * W / 12, y = g.gy * 0.35 + (i / 13 | 0) * 28 * s + Math.sin(A.time * 5 + i) * 2; Arcade.emoji(cx, ['🐷', '🐮', '🐔', '🐑'][i % 4], x, y, 22 * s); }
  const lw = cx.createLinearGradient(0, g.gy, 0, H); lw.addColorStop(0, '#3a9a3a'); lw.addColorStop(1, '#2a7a2a'); cx.fillStyle = lw; cx.fillRect(-20, g.gy + g.gh * 0.2, W + 40, H);
  cx.fillStyle = '#ffffff10'; for (let i = 0; i < 8; i++) if (i % 2) cx.fillRect(-20, g.gy + g.gh + i * 50 * s, W + 40, 50 * s);
  cx.strokeStyle = '#ffffffcc'; cx.lineWidth = 3 * s;
  cx.beginPath(); cx.moveTo(-20, g.gy + g.gh); cx.lineTo(W + 20, g.gy + g.gh); cx.stroke();
  cx.strokeRect(g.gx - g.gw * 0.1, g.gy + g.gh, g.gw * 1.2, H * 0.12);
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(g.sx, g.sy, 5 * s, 0, TAU); cx.fill();
  // le but (filet)
  cx.fillStyle = '#ffffff22'; cx.fillRect(g.gx, g.gy, g.gw, g.gh);
  cx.strokeStyle = '#ffffff55'; cx.lineWidth = 1;
  for (let i = 1; i < 14; i++) { cx.beginPath(); cx.moveTo(g.gx + i * g.gw / 14, g.gy); cx.lineTo(g.gx + i * g.gw / 14, g.gy + g.gh); cx.stroke(); }
  for (let i = 1; i < 6; i++) { cx.beginPath(); cx.moveTo(g.gx, g.gy + i * g.gh / 6); cx.lineTo(g.gx + g.gw, g.gy + i * g.gh / 6); cx.stroke(); }
  cx.strokeStyle = '#fff'; cx.lineWidth = 7 * s; cx.lineJoin = 'round';
  cx.beginPath(); cx.moveTo(g.gx, g.gy + g.gh); cx.lineTo(g.gx, g.gy); cx.lineTo(g.gx + g.gw, g.gy); cx.lineTo(g.gx + g.gw, g.gy + g.gh); cx.stroke();
  if (!G) { A.FX.draw(cx); return; }
  const sk = A.skin(), r = g.gh * 0.15;
  // cible visée
  if (!G.menu) { const [tx, ty] = gp(G.tx, G.ty); cx.strokeStyle = '#ffe14f88'; cx.lineWidth = 3; cx.setLineDash([6, 6]); cx.beginPath(); cx.arc(tx, ty, g.gw * 0.16 * (1 + A.lv('gloves') * 0.1) * 0.6, 0, TAU); cx.stroke(); cx.setLineDash([]); }
  // gardien
  const [kx, ky] = gp(G.kx, G.ky);
  const tilt = G.menu ? Math.sin(A.time * 2) * 0.4 : (G.kx - 0.5) * 1.6;
  keeper(cx, kx, ky + r * 0.3, r, tilt, sk, G.flash > 0 ? 'hurt' : G.shot && G.shot.run <= 0 ? 'angry' : 'happy');
  // tireur et tir
  const S = G.shot;
  if (S) {
    const runX = g.sx - 40 * s * (S.run > 0 ? Math.min(1, S.run * 2) + 0.3 : 0.3), bob = S.run > 0 ? Math.abs(Math.sin(A.time * 14)) * 6 * s : 0;
    Arcade.emoji(cx, S.who, runX - 30 * s, g.sy + 10 * s - bob, 64 * s);
    const [bx, by, sc] = S.run > 0 ? [g.sx, g.sy, 1.15] : ballPos(S);
    cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(bx, by + 22 * s * sc, 16 * s * sc, 5 * s * sc, 0, 0, TAU); cx.fill();
    Arcade.emoji(cx, S.t.ch, bx, by, 40 * s * sc, S.t.k === 'chick' ? Math.sin(A.time * 20) * 0.3 : S.spin);
    if (S.t.k === 'bomb') { cx.fillStyle = A.time % 0.2 < 0.1 ? '#ffe14f' : '#ff4f4f'; cx.beginPath(); cx.arc(bx + 12 * s * sc, by - 16 * s * sc, 4 * s, 0, TAU); cx.fill(); }
  } else Arcade.emoji(cx, '⚽', g.sx, g.sy, 40 * s * 1.15);
  for (const b of G.bits) { cx.globalAlpha = clamp(b.l * 2, 0, 1); cx.fillStyle = b.c; cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, TAU); cx.fill(); } cx.globalAlpha = 1;
  if (G.flash > 0) { cx.fillStyle = `rgba(255,60,60,${G.flash * 0.6})`; cx.fillRect(-20, -20, W + 40, H + 40); }
  if (!G.menu) {
    for (let i = 0; i < G.lives; i++) Arcade.emoji(cx, '❤️', W - 22 * s - i * 26 * s, H - 24 * s, 20 * s);
    if (G.combo >= 3) { cx.fillStyle = '#ffe14f'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4; cx.font = `${24 * s}px 'Lilita One',cursive`; cx.textAlign = 'left'; cx.strokeText('Combo ' + G.combo, 12, H - 18 * s); cx.fillText('Combo ' + G.combo, 12, H - 18 * s); }
  }
  A.FX.draw(cx);
}
})();
