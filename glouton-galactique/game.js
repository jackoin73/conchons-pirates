// Glouton Galactique : le glouton tourne autour d'une planète. Touche pour changer d'orbite, mange les étoiles, évite les astéroïdes.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const ORB = [105, 175]; // rayons des deux orbites (unités du monde)
let W = 0, H = 0, k = 1, cxp = 0, cyp = 0, K = null;
const S = { a: 0, orb: 1, r: 175, w: 1.1, t: 0, objs: [], parts: [], score: 0, gems: 0, combo: 0, shields: 0, inv: 0, big: 0, lvl: 0, shake: 0, spawnA: 0, stars: [] };
const rnd = (a, b) => a + Math.random() * (b - a);
const SKIN = { vert: '#5ad16a', rose: '#ff6b9a', bleu: '#3fa9ff', lave: '#ff7a2a', fantome: '#e8e8ff', arcenciel: 'rainbow' };
const PLANETS = [['#5a7bd8', '#3a5ab0'], ['#ff9a3a', '#d86a1a'], ['#b05aff', '#7a2ad0'], ['#5ad1b0', '#2a9a80'], ['#ff5a7a', '#c02a4a'], ['#ffd23f', '#d0a010']];
const ang = a => ((a % 6.283) + 6.283) % 6.283;

const GAME = {
  id: 'glouton',
  text: {
    fr: { title1: 'Glouton', title2: 'Galactique', sub: 'Touche pour changer d’orbite. Mange les étoiles, évite les astéroïdes !', play: 'DÉCOLLER !',
      hint: 'Touche pour changer d’orbite', res: s => s > 250 ? 'Dévoreur de galaxies !' : s > 120 ? 'Estomac cosmique !' : s > 50 ? 'Joli festin !' : 'Indigestion d’astéroïde…',
      U: { shield: ['Bouclier', 'Encaisse un astéroïde par niveau'], mouth: ['Grande bouche', 'Avale les étoiles de plus loin'], gem: ['Mine de gemmes', 'Plus de gemmes à ramasser'], comet: ['Super comète', 'Le mode géant dure plus longtemps'] },
      Sk: { vert: 'Glouton vert', rose: 'Glouton rose', bleu: 'Glouton bleu', lave: 'Glouton de lave', fantome: 'Glouton fantôme', arcenciel: 'Glouton arc-en-ciel' },
      lvl: n => `Planète ${n} !`, bigOn: 'GLOUTON GÉANT !', info: (g, c) => `Gemmes : ${g} · Meilleur combo : x${c}`, unit: 'étoiles' },
    en: { title1: 'Galactic', title2: 'Glutton', sub: 'Tap to switch orbit. Eat the stars, dodge the asteroids!', play: 'LIFT OFF!',
      hint: 'Tap to switch orbit', res: s => s > 250 ? 'Galaxy devourer!' : s > 120 ? 'Cosmic stomach!' : s > 50 ? 'Nice feast!' : 'Asteroid indigestion…',
      U: { shield: ['Shield', 'Survives one asteroid per level'], mouth: ['Big mouth', 'Swallows stars from further away'], gem: ['Gem mine', 'More gems to collect'], comet: ['Super comet', 'Giant mode lasts longer'] },
      Sk: { vert: 'Green glutton', rose: 'Pink glutton', bleu: 'Blue glutton', lave: 'Lava glutton', fantome: 'Ghost glutton', arcenciel: 'Rainbow glutton' },
      lvl: n => `Planet ${n}!`, bigOn: 'GIANT GLUTTON!', info: (g, c) => `Gems: ${g} · Best combo: x${c}`, unit: 'stars' },
  },
  upgrades: [['shield', '🛡️', 150, 3], ['mouth', '👄', 90, 5], ['gem', '💎', 110, 5], ['comet', '☄️', 120, 5]],
  skins: [['vert', 0, '🟢'], ['rose', 150, '🩷'], ['bleu', 400, '🔵'], ['lave', 1000, '🌋'], ['fantome', 2500, '👻'], ['arcenciel', 7000, '🌈']],
  revive: true,
  fmt: s => s + ' ⭐',
  bonus: s => s * 0.6,
  gift: sv => 50 + Math.round(sv.best / 2),
  resize(w, h) { W = w; H = h; k = Math.min(w / 400, h / 480); cxp = w / 2; cyp = h / 2 + (h > w ? 20 : 10); },
  init(kit) { K = kit; for (let i = 0; i < 120; i++) S.stars.push([Math.random(), Math.random(), Math.random()]); },
  texts(T) { $('#hBest').textContent = T.best + (K.lang() === 'fr' ? ' : ' : ': ') + K.save.best; },
  start(sv) {
    Object.assign(S, { a: -Math.PI / 2, orb: 1, r: ORB[1], w: 1.15, t: 0, objs: [], parts: [], score: 0, gems: 0, combo: 0, maxCombo: 0, shields: sv.lv.shield, inv: 0, big: 0, lvl: 0, spawnA: -Math.PI / 2 + 1.2 });
    spawn(); hint(K.tx().hint); setTimeout(() => hint(''), 2200); hud();
  },
  revive() { S.inv = 2.5; S.objs = S.objs.filter(o => o.ty !== 'rock' || Math.abs(ang(o.a - S.a)) > 1.2); },
  down() { tap(); },
  key(code, d, rep) { if (d && !rep && ['Space', 'ArrowUp', 'ArrowDown', 'Enter'].includes(code)) { tap(); return true; } return false; },
  update(dt) { step(dt); hud(); },
  draw(cx, w, h, dt) { draw(cx, dt); },
};
function hint(s) { const e = $('#hint'); e.classList.toggle('hide', !s); e.textContent = s || ''; }
function hud() { $('#hScore').textContent = S.score + ' ⭐'; $('#hCoins').textContent = S.gems; $('#hMid').textContent = '🛡️'.repeat(S.shields) + (S.combo > 2 ? ' x' + S.combo : ''); }
function fx(x, y, n, col, sp = 200, life = 0.6, sz = 4) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * rnd(0.6, 1.4) }); } }
function tap() { S.orb = 1 - S.orb; K.Snd.jump(); }

// Génère des objets devant le glouton, en évitant de boucher les deux orbites au même endroit
function spawn() {
  const sv = K.save;
  while (S.spawnA < S.a + 4.2) {
    const a = S.spawnA, d = Math.min(1, S.t / 80), r = Math.random();
    if (r < 0.42 + 0.12 * d) { const o = Math.random() < 0.5 ? 0 : 1; S.objs.push({ ty: 'rock', a, orb: o, s: rnd(0.8, 1.25), rot: Math.random() * 6 }); S.objs.push({ ty: 'star', a, orb: 1 - o }); }
    else if (r < 0.62) { const o = Math.random() < 0.5 ? 0 : 1; for (let i = 0; i < 3; i++) S.objs.push({ ty: 'star', a: a + i * 0.12, orb: o }); }
    else if (r < 0.8) { for (let i = 0; i < 4; i++) S.objs.push({ ty: 'star', a: a + i * 0.12, orb: i % 2 }); }
    else S.objs.push({ ty: 'star', a, orb: Math.random() < 0.5 ? 0 : 1 });
    if (Math.random() < 0.08 + sv.lv.gem * 0.03) S.objs.push({ ty: 'gem', a: a + 0.25, orb: Math.random() < 0.5 ? 0 : 1 });
    if (Math.random() < 0.035) S.objs.push({ ty: 'comet', a: a + 0.3, orb: Math.random() < 0.5 ? 0 : 1 });
    S.spawnA += rnd(0.55, 0.85) * (1 - 0.25 * d);
  }
}

function step(dt) {
  const sv = K.save; S.t += dt;
  S.w = Math.min(2.4, 1.15 + S.t * 0.012 + S.lvl * 0.06);
  S.a += S.w * dt;
  S.r += (ORB[S.orb] - S.r) * Math.min(1, dt * 14);
  if (S.inv > 0) S.inv -= dt;
  if (S.big > 0) { S.big -= dt; if (S.big <= 0) S.inv = 1; }
  spawn();
  const px = Math.cos(S.a) * S.r, py = Math.sin(S.a) * S.r, reach = 22 + sv.lv.mouth * 5 + (S.big > 0 ? 18 : 0);
  for (const o of S.objs) {
    if (o.dead) continue;
    const ox = Math.cos(o.a) * ORB[o.orb], oy = Math.sin(o.a) * ORB[o.orb], d = Math.hypot(ox - px, oy - py);
    if (o.ty === 'rock') {
      o.rot += dt;
      if (d < 26 * o.s + (S.big > 0 ? 14 : 0)) {
        if (S.big > 0) { o.dead = true; S.score += 2; K.Snd.boom(); fx(ox, oy, 20, '#a08060', 260, 0.6, 5); S.shake = 8; continue; }
        if (S.inv > 0) continue;
        if (S.shields > 0) { S.shields--; S.inv = 1.3; o.dead = true; S.combo = 0; K.Snd.hit(); fx(ox, oy, 18, '#3fa9ff', 260, 0.6, 5); S.shake = 12; continue; }
        K.Snd.hit(); S.shake = 18; fx(px, py, 30, '#fff', 300, 0.8, 5);
        K.over(S.score, S.gems * 3, K.tx().info(S.gems, S.maxCombo)); return;
      }
    } else if (d < reach) {
      o.dead = true;
      if (o.ty === 'star') {
        S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo); S.score += 1 + Math.floor(S.combo / 10);
        K.Snd.pop(1 + Math.min(1, S.combo / 30)); fx(ox, oy, 6, '#ffd23f', 120, 0.35, 3);
        if (Math.floor(S.score / 40) > S.lvl) { S.lvl = Math.floor(S.score / 40); K.banner(K.tx().lvl(S.lvl + 1)); K.Snd.power(); }
      } else if (o.ty === 'gem') { S.gems++; K.Snd.coin(); fx(ox, oy, 8, '#5ad1ff', 150, 0.4, 4); }
      else { S.big = 3 + sv.lv.comet * 0.7; K.Snd.power(); K.banner(K.tx().bigOn); Portal.happy(); }
    } else if (o.ty === 'star' && ang(S.a - o.a) > 0.25 && ang(S.a - o.a) < 1) { o.missed = o.missed || (S.combo = 0, true); }
  }
  S.objs = S.objs.filter(o => !o.dead && S.a - o.a < 1.5);
}

// ---------- Dessin ----------
function draw(cx, dt) {
  for (const q of S.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  S.parts = S.parts.filter(q => q.life > 0);
  if (K.state !== 'play') { S.a += 0.8 * dt; S.r += (ORB[1] - S.r) * 0.1; }
  S.shake = Math.max(0, S.shake - dt * 40);
  if (S.shake) cx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  const g = cx.createRadialGradient(cxp, cyp, 0, cxp, cyp, Math.max(W, H) * 0.7); g.addColorStop(0, '#2a1a5a'); g.addColorStop(1, '#07051a'); cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40);
  for (const [x, y, z] of S.stars) { cx.globalAlpha = 0.3 + z * 0.6 * (0.6 + 0.4 * Math.sin(K.t * 2 + x * 40)); cx.fillStyle = '#fff'; cx.fillRect(x * W, y * H, 1 + z * 2, 1 + z * 2); }
  cx.globalAlpha = 1;
  cx.save(); cx.translate(cxp, cyp); cx.scale(k, k);
  // planète
  const P = PLANETS[S.lvl % PLANETS.length];
  cx.lineWidth = 4; cx.strokeStyle = '#2a1a3a'; cx.fillStyle = P[0]; cx.beginPath(); cx.arc(0, 0, 58, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = P[1]; for (let i = 0; i < 4; i++) { const a = K.t * 0.3 + i * 1.6; cx.beginPath(); cx.arc(Math.cos(a) * 30, Math.sin(a) * 22, 10 + i * 2, 0, 6.283); cx.fill(); }
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(-14, -8, 5, 0, 6.283); cx.arc(14, -8, 5, 0, 6.283); cx.fill(); cx.fillStyle = '#2a1a3a'; cx.beginPath(); cx.arc(-13, -7, 2.5, 0, 6.283); cx.arc(15, -7, 2.5, 0, 6.283); cx.fill();
  cx.beginPath(); cx.arc(0, 8, 9, 0.2, 2.9); cx.stroke();
  // orbites
  cx.setLineDash([6, 10]); cx.lineWidth = 2; cx.strokeStyle = '#ffffff33'; for (const r of ORB) { cx.beginPath(); cx.arc(0, 0, r, 0, 6.283); cx.stroke(); } cx.setLineDash([]);
  // objets
  for (const o of S.objs) {
    if (o.dead) continue; const x = Math.cos(o.a) * ORB[o.orb], y = Math.sin(o.a) * ORB[o.orb];
    cx.save(); cx.translate(x, y); cx.lineWidth = 2.5; cx.strokeStyle = '#2a1a3a';
    if (o.ty === 'star') { cx.rotate(K.t * 2 + o.a); cx.fillStyle = '#ffd23f'; cx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, a = i * Math.PI / 5; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath(); cx.fill(); cx.stroke(); }
    else if (o.ty === 'rock') { cx.rotate(o.rot); cx.scale(o.s, o.s); cx.fillStyle = '#8a7060'; cx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 20 + (i % 3) * 4; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#6a5040'; cx.beginPath(); cx.arc(-6, -4, 5, 0, 6.283); cx.arc(7, 6, 4, 0, 6.283); cx.fill(); }
    else if (o.ty === 'gem') { cx.rotate(Math.sin(K.t * 3) * 0.3); cx.fillStyle = '#5ad1ff'; cx.beginPath(); cx.moveTo(0, -12); cx.lineTo(10, -2); cx.lineTo(0, 12); cx.lineTo(-10, -2); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#fff8'; cx.beginPath(); cx.moveTo(0, -12); cx.lineTo(4, -2); cx.lineTo(-4, -2); cx.fill(); }
    else { cx.fillStyle = `hsl(${(K.t * 300) % 360},90%,60%)`; cx.beginPath(); cx.arc(0, 0, 12, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#fff6'; cx.beginPath(); cx.moveTo(-8, -8); cx.lineTo(-30, -20); cx.lineTo(-10, 2); cx.fill(); }
    cx.restore();
  }
  for (const q of S.parts) { cx.globalAlpha = Math.max(0, q.life / q.max); cx.fillStyle = q.col; cx.fillRect(q.x - q.sz, q.y - q.sz, q.sz * 2, q.sz * 2); }
  cx.globalAlpha = 1;
  // glouton
  if (!(S.inv > 0 && Math.floor(K.t * 12) % 2)) {
    const x = Math.cos(S.a) * S.r, y = Math.sin(S.a) * S.r, s = S.big > 0 ? 1.7 : 1;
    const sk = SKIN[K.save.skin] || SKIN.vert, col = sk === 'rainbow' ? `hsl(${(K.t * 200) % 360},85%,60%)` : sk;
    cx.save(); cx.translate(x, y); cx.rotate(S.a + Math.PI / 2); cx.scale(s, s);
    cx.globalAlpha = K.save.skin === 'fantome' ? 0.75 : 1;
    const m = 0.25 + Math.abs(Math.sin(K.t * 10)) * 0.5;
    cx.fillStyle = col; cx.strokeStyle = '#2a1a3a'; cx.lineWidth = 3;
    cx.beginPath(); cx.arc(0, 0, 20, m, 6.283 - m); cx.lineTo(0, 0); cx.closePath(); cx.fill(); cx.stroke();
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(4, -10, 6, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#2a1a3a'; cx.beginPath(); cx.arc(6, -10, 3, 0, 6.283); cx.fill();
    cx.fillStyle = col; cx.beginPath(); cx.moveTo(-8, -18); cx.lineTo(-4, -30); cx.lineTo(2, -19); cx.fill(); cx.stroke();
    cx.restore();
  }
  cx.restore();
}

Kit.create(GAME);
})();
