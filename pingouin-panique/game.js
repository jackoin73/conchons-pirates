// Pingouin Panique : glisse le doigt pour déplacer le pingouin, esquive les glaçons, attrape les poissons.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const FW = 420, FH = 760, FLOOR = 110; // terrain (unités du monde), hauteur du sol
let W = 0, H = 0, k = 1, ox = 0, oy = 0, K = null;
const S = { x: FW / 2, tx: FW / 2, dir: 0, vx: 0, t: 0, objs: [], parts: [], score: 0, fish: 0, hearts: 3, inv: 0, umb: 0, spawnT: 0, shake: 0, combo: 0, flakes: [] };
const rnd = (a, b) => a + Math.random() * (b - a);
const SKIN = { classique: ['#1a1a2a', null], empereur: ['#1a1a2a', '#ffcf3f'], rose: ['#d8508a', null], glace: ['#3a7ac8', '#bfe6ff'], ninja: ['#1a1a2a', 'ninja'], or: ['#c89a10', '#ffd23f'] };

const GAME = {
  id: 'pingouin',
  text: {
    fr: { title1: 'Pingouin', title2: 'Panique', sub: 'Glisse le doigt pour bouger. Attrape les poissons, esquive les glaçons !', play: 'GLISSER !',
      hint: 'Glisse le doigt à gauche et à droite', res: s => s > 400 ? 'Empereur de la banquise !' : s > 200 ? 'Pingouin ninja !' : s > 80 ? 'Bien nourri !' : 'Aïe, le glaçon…',
      U: { hearts: ['Plumes épaisses', 'Un cœur de plus'], magnet: ['Aimant à poissons', 'Attire les poissons'], umb: ['Parapluie', 'Le parapluie dure plus longtemps'], speed: ['Patins', 'Le pingouin glisse plus vite'] },
      Sk: { classique: 'Pingouin classique', empereur: 'Manchot empereur', rose: 'Pingouin rose', glace: 'Pingouin des glaces', ninja: 'Pingouin ninja', or: 'Pingouin en or' },
      umbOn: 'PARAPLUIE !', info: (f, c) => `Poissons : ${f} · Meilleure série : ${c}` },
    en: { title1: 'Penguin', title2: 'Panic', sub: 'Slide your finger to move. Catch the fish, dodge the icicles!', play: 'SLIDE!',
      hint: 'Slide your finger left and right', res: s => s > 400 ? 'Emperor of the ice!' : s > 200 ? 'Ninja penguin!' : s > 80 ? 'Well fed!' : 'Ouch, that icicle…',
      U: { hearts: ['Thick feathers', 'One more heart'], magnet: ['Fish magnet', 'Pulls fish towards you'], umb: ['Umbrella', 'Umbrella lasts longer'], speed: ['Skates', 'The penguin slides faster'] },
      Sk: { classique: 'Classic penguin', empereur: 'Emperor penguin', rose: 'Pink penguin', glace: 'Ice penguin', ninja: 'Ninja penguin', or: 'Golden penguin' },
      umbOn: 'UMBRELLA!', info: (f, c) => `Fish: ${f} · Best streak: ${c}` },
  },
  upgrades: [['hearts', '❤️', 140, 3], ['magnet', '🧲', 90, 5], ['umb', '☂️', 110, 5], ['speed', '⛸️', 120, 3]],
  skins: [['classique', 0, '🐧'], ['empereur', 150, '👑'], ['rose', 400, '🩷'], ['glace', 1000, '🧊'], ['ninja', 2500, '🥷'], ['or', 7000, '✨']],
  revive: true,
  fmt: s => s + ' pts',
  bonus: s => s / 6,
  gift: sv => 50 + Math.round(sv.best / 4),
  resize(w, h) { W = w; H = h; k = Math.min(w / FW, h / FH); ox = (w - FW * k) / 2; oy = (h - FH * k) / 2; },
  init(kit) { K = kit; for (let i = 0; i < 60; i++) S.flakes.push([Math.random(), Math.random(), rnd(0.3, 1)]); },
  texts(T) { $('#hBest').textContent = T.best + (K.lang() === 'fr' ? ' : ' : ': ') + K.save.best; },
  start(sv) {
    Object.assign(S, { x: FW / 2, tx: FW / 2, dir: 0, t: 0, objs: [], parts: [], score: 0, fish: 0, hearts: 3 + sv.lv.hearts, inv: 0, umb: 0, spawnT: 1, combo: 0, maxCombo: 0 });
    hint(K.tx().hint); setTimeout(() => hint(''), 2400); hud();
  },
  revive() { S.hearts = 1; S.inv = 2.5; S.objs = S.objs.filter(o => o.ty === 'fish' || o.ty === 'gold'); },
  down(x) { S.tx = (x - ox) / k; S.dir = 0; },
  move(x, y, pressed) { if (pressed) { S.tx = (x - ox) / k; S.dir = 0; } },
  key(code, d) {
    if (['ArrowLeft', 'KeyA', 'KeyQ'].includes(code)) { S.dir = d ? -1 : (S.dir === -1 ? 0 : S.dir); return true; }
    if (['ArrowRight', 'KeyD'].includes(code)) { S.dir = d ? 1 : (S.dir === 1 ? 0 : S.dir); return true; }
    return false;
  },
  blur() { S.dir = 0; },
  update(dt) { step(dt); hud(); },
  draw(cx, w, h, dt) { draw(cx, dt); },
};
function hint(s) { const e = $('#hint'); e.classList.toggle('hide', !s); e.textContent = s || ''; }
function hud() { $('#hScore').textContent = S.score; $('#hCoins').textContent = S.fish; $('#hMid').textContent = '❤️'.repeat(Math.max(0, S.hearts)) + (S.umb > 0 ? ' ☂️' : ''); }
function fx(x, y, n, col, sp = 200, life = 0.6, sz = 4, g = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * rnd(0.6, 1.4), g }); } }

function spawn() {
  const sv = K.save, d = Math.min(1, S.t / 90), r = Math.random(), x = rnd(30, FW - 30);
  const vy = 260 + 260 * d + rnd(0, 80);
  if (r < 0.42 + 0.1 * d) S.objs.push({ ty: 'ice', x, y: FH + 40, vy, warn: 0.55 - 0.2 * d });
  else if (r < 0.52 + 0.08 * d) S.objs.push({ ty: 'ball', x, y: FH + 40, vy: vy * 0.8, vx: rnd(-90, 90), r: 26 });
  else if (r < 0.92) S.objs.push({ ty: 'fish', x, y: FH + 30, vy: vy * 0.75 });
  else if (r < 0.97) S.objs.push({ ty: 'gold', x, y: FH + 30, vy: vy * 0.9 });
  else S.objs.push({ ty: 'umb', x, y: FH + 30, vy: 220 });
  // pluie de glaçons groupés
  if (d > 0.3 && Math.random() < 0.12) { const gx = rnd(60, FW - 60); for (let i = -1; i <= 1; i++) S.objs.push({ ty: 'ice', x: gx + i * 46, y: FH + 40 + Math.abs(i) * 60, vy, warn: 0.6 }); }
  S.spawnT = Math.max(0.24, 0.75 - S.t * 0.006) * rnd(0.7, 1.2);
}

function step(dt) {
  const sv = K.save; S.t += dt;
  if (S.dir) S.tx = S.x + S.dir * 200;
  const maxV = 520 + sv.lv.speed * 90, want = Math.max(28, Math.min(FW - 28, S.tx)) - S.x;
  S.vx = Math.max(-maxV, Math.min(maxV, want * 14)); S.x += S.vx * dt;
  if (S.inv > 0) S.inv -= dt; if (S.umb > 0) S.umb -= dt;
  S.spawnT -= dt; if (S.spawnT <= 0) spawn();
  const py = FLOOR + 30, mag = 30 + sv.lv.magnet * 22;
  for (const o of S.objs) {
    if (o.dead) continue;
    if (o.warn > 0 && o.y > FH) { o.warn -= dt; continue; }
    o.y -= o.vy * dt; if (o.vx) { o.x += o.vx * dt; if (o.x < 26 || o.x > FW - 26) o.vx *= -1; }
    if ((o.ty === 'fish' || o.ty === 'gold') && Math.abs(o.x - S.x) < mag && o.y < py + 160) o.x += (S.x - o.x) * Math.min(1, dt * 6);
    const hit = Math.abs(o.x - S.x) < (o.ty === 'ball' ? 44 : 30) && o.y < py + 40 && o.y > py - 40;
    if (hit) {
      o.dead = true;
      if (o.ty === 'fish' || o.ty === 'gold') {
        const v = o.ty === 'gold' ? 5 : 1; S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo); S.fish += v; S.score += v * (1 + Math.floor(S.combo / 10));
        K.Snd.coin(); fx(o.x, o.y, 6, o.ty === 'gold' ? '#ffd23f' : '#8ad0ff', 140, 0.4, 3);
      } else if (o.ty === 'umb') { S.umb = 4 + sv.lv.umb * 0.8; K.Snd.power(); K.banner(K.tx().umbOn); }
      else {
        if (S.umb > 0) { K.Snd.pop(); fx(o.x, o.y, 14, '#dff4ff', 220, 0.5, 4); S.score += 2; continue; }
        if (S.inv > 0) continue;
        S.hearts--; S.combo = 0; S.inv = 1.3; S.shake = 14; K.Snd.hit(); fx(S.x, py, 20, '#dff4ff', 260, 0.6, 5);
        if (S.hearts <= 0) { K.over(S.score, S.fish, K.tx().info(S.fish, S.maxCombo)); return; }
      }
    } else if (o.y < FLOOR) {
      o.dead = true;
      if (o.ty === 'ice' || o.ty === 'ball') { fx(o.x, FLOOR, 10, '#dff4ff', 180, 0.5, 4, 400); S.shake = Math.max(S.shake, 3); }
      else if (o.ty === 'fish') S.combo = 0;
    }
  }
  S.objs = S.objs.filter(o => !o.dead);
  S.score += 0; // le score vient des poissons
}

// ---------- Dessin ----------
const X = x => ox + x * k, Y = y => oy + (FH - y) * k;
function draw(cx, dt) {
  for (const q of S.parts) { q.life -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  S.parts = S.parts.filter(q => q.life > 0);
  if (K.state !== 'play') { S.x = FW / 2 + Math.sin(K.t) * 100; S.vx = Math.cos(K.t) * 100; }
  S.shake = Math.max(0, S.shake - dt * 40);
  if (S.shake) cx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7ec8f0'); g.addColorStop(1, '#e8f6ff'); cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40);
  // aurore et montagnes
  cx.fillStyle = '#5ad1b044'; cx.beginPath(); cx.moveTo(0, H * 0.2); for (let x = 0; x <= W; x += 20) cx.lineTo(x, H * 0.2 + Math.sin(x / 80 + K.t) * 20); cx.lineTo(W, H * 0.3); cx.lineTo(0, H * 0.32); cx.fill();
  cx.fillStyle = '#c8e4f4'; cx.beginPath(); cx.moveTo(-20, Y(FLOOR)); for (let i = 0; i <= 8; i++) cx.lineTo(i * W / 8, Y(FLOOR) - (i % 2 ? 160 : 70) * k); cx.lineTo(W + 20, Y(FLOOR)); cx.fill();
  cx.fillStyle = '#fff'; cx.beginPath(); for (let i = 1; i <= 8; i += 2) { cx.moveTo(i * W / 8, Y(FLOOR) - 160 * k); cx.lineTo(i * W / 8 - 30 * k, Y(FLOOR) - 110 * k); cx.lineTo(i * W / 8 + 30 * k, Y(FLOOR) - 110 * k); } cx.fill();
  // mer et banquise
  cx.fillStyle = '#2a7ab8'; cx.fillRect(-20, Y(FLOOR - 30), W + 40, H);
  cx.fillStyle = '#f4fbff'; cx.strokeStyle = '#9ac8e8'; cx.lineWidth = 4; cx.beginPath(); cx.roundRect(X(-10), Y(FLOOR), (FW + 20) * k, 46 * k, 14 * k); cx.fill(); cx.stroke();
  // flocons
  cx.fillStyle = '#fff'; for (const f of S.flakes) { f[1] = (f[1] + dt * 0.05 * f[2]) % 1; cx.globalAlpha = f[2]; cx.fillRect(f[0] * W + Math.sin(K.t + f[0] * 9) * 10, f[1] * H, 3 * f[2], 3 * f[2]); } cx.globalAlpha = 1;
  // objets
  for (const o of S.objs) {
    if (o.warn > 0 && o.y > FH) { cx.fillStyle = '#e8303a'; cx.globalAlpha = 0.5 + 0.5 * Math.sin(K.t * 20); cx.beginPath(); cx.moveTo(X(o.x) - 12 * k, Y(FH) + 6); cx.lineTo(X(o.x) + 12 * k, Y(FH) + 6); cx.lineTo(X(o.x), Y(FH) + 24 * k); cx.fill(); cx.globalAlpha = 1; cx.fillStyle = '#0002'; cx.beginPath(); cx.ellipse(X(o.x), Y(FLOOR) + 6 * k, 18 * k, 5 * k, 0, 0, 6.283); cx.fill(); continue; }
    cx.save(); cx.translate(X(o.x), Y(o.y)); cx.scale(k, k); cx.lineWidth = 2.5; cx.strokeStyle = '#2a4a6a';
    if (o.ty === 'ice') { cx.fillStyle = '#bfe8ff'; cx.beginPath(); cx.moveTo(-14, -24); cx.lineTo(14, -24); cx.lineTo(0, 30); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(-6, -20); cx.lineTo(0, -20); cx.lineTo(-2, 6); cx.fill(); }
    else if (o.ty === 'ball') { cx.rotate(K.t * 3); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, 0, o.r, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#d8ecf8'; cx.beginPath(); cx.arc(-8, 6, 7, 0, 6.283); cx.arc(9, -6, 5, 0, 6.283); cx.fill(); }
    else if (o.ty === 'umb') { cx.rotate(Math.sin(K.t * 4) * 0.3); cx.fillStyle = '#ff6b9a'; cx.beginPath(); cx.arc(0, 0, 22, 3.14, 6.283); cx.closePath(); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, 22); cx.arc(4, 22, 4, 3.14, 0, true); cx.stroke(); }
    else { const gold = o.ty === 'gold'; cx.rotate(Math.PI / 2 + Math.sin(K.t * 8 + o.x) * 0.3); cx.fillStyle = gold ? '#ffd23f' : '#ff9a5a'; cx.beginPath(); cx.ellipse(0, 0, 16, 9, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(14, 0); cx.lineTo(25, -9); cx.lineTo(25, 9); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#222'; cx.beginPath(); cx.arc(-8, -2, 2.2, 0, 6.283); cx.fill(); }
    cx.restore();
  }
  for (const q of S.parts) { cx.globalAlpha = Math.max(0, q.life / q.max); cx.fillStyle = q.col; cx.fillRect(X(q.x) - q.sz * k, Y(q.y) - q.sz * k, q.sz * 2 * k, q.sz * 2 * k); }
  cx.globalAlpha = 1;
  if (!(S.inv > 0 && Math.floor(K.t * 12) % 2)) penguin(cx, X(S.x), Y(FLOOR), k);
}

function penguin(cx, px, py, s) {
  const sk = SKIN[K.save.skin] || SKIN.classique, ol = '#1a1a2a';
  cx.save(); cx.translate(px, py); cx.scale(s, s); cx.rotate(S.vx / 3000); cx.lineWidth = 2.5; cx.strokeStyle = ol;
  if (S.umb > 0) { cx.fillStyle = '#ff6b9a'; cx.beginPath(); cx.arc(0, -78, 46, 3.14, 6.283); cx.closePath(); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(0, -78); cx.lineTo(0, -40); cx.stroke(); }
  const wob = Math.sin(K.t * 16) * Math.min(1, Math.abs(S.vx) / 200) * 0.15;
  cx.rotate(wob);
  cx.fillStyle = '#ffb020'; cx.beginPath(); cx.ellipse(-10, -2, 10, 5, 0, 0, 6.283); cx.ellipse(10, -2, 10, 5, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = sk[0]; cx.beginPath(); cx.ellipse(0, -32, 24, 30, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(0, -28, 16, 22, 0, 0, 6.283); cx.fill();
  if (sk[1] && sk[1] !== 'ninja') { cx.fillStyle = sk[1]; cx.beginPath(); cx.ellipse(0, -46, 12, 5, 0, 0, 6.283); cx.fill(); }
  cx.fillStyle = sk[0]; cx.beginPath(); cx.ellipse(-24, -30, 6, 16, 0.3 + Math.sin(K.t * 10) * 0.2, 0, 6.283); cx.ellipse(24, -30, 6, 16, -0.3 - Math.sin(K.t * 10) * 0.2, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = sk[0]; cx.beginPath(); cx.arc(0, -64, 17, 0, 6.283); cx.fill(); cx.stroke();
  if (sk[1] === 'ninja') { cx.fillStyle = '#e8303a'; cx.fillRect(-17, -70, 34, 7); cx.beginPath(); cx.moveTo(16, -68); cx.lineTo(28, -74 + Math.sin(K.t * 12) * 3); cx.lineTo(28, -62); cx.fill(); }
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(-6, -66, 5, 0, 6.283); cx.arc(6, -66, 5, 0, 6.283); cx.fill();
  cx.fillStyle = ol; const look = Math.max(-2, Math.min(2, S.vx / 150)); cx.beginPath(); cx.arc(-6 + look, -66, 2.4, 0, 6.283); cx.arc(6 + look, -66, 2.4, 0, 6.283); cx.fill();
  cx.fillStyle = '#ffb020'; cx.beginPath(); cx.moveTo(-6, -60); cx.lineTo(6, -60); cx.lineTo(0, -52); cx.closePath(); cx.fill(); cx.stroke();
  cx.fillStyle = '#ff9fb055'; cx.beginPath(); cx.arc(-12, -58, 4, 0, 6.283); cx.arc(12, -58, 4, 0, 6.283); cx.fill();
  cx.restore();
}

Kit.create(GAME);
})();
