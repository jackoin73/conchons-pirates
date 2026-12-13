// Armée de Cochons : course de foule. Choisis les bonnes portes, écrase les loups, renverse le Boucher Géant au bout de la route.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const ROAD = 3, CAMB = 6.5, CAMH = 4.2, LEN = 240;
let G = null; window.__G = () => G;
const A = Arcade.create({
  id: 'armee',
  title: { fr: ['Armée de', 'Cochons'], en: ['Pig', 'Army'] },
  colors: { a: '#ff6b9a', b: '#7ad0ff', bg: '#9ad8ff' },
  revive: (A) => { startLevel(A, 15); A.hint(''); },
  txt: {
    fr: { sub: 'Choisis les bonnes portes, grossis ton armée, renverse le Boucher !', tap: 'Glisse à gauche et à droite', lvl: 'Niveau', boss: 'LE BOUCHER GÉANT', win: 'BOUCHER RENVERSÉ !', pigs: 'cochons', info: l => `Niveaux gagnés : ${l}` },
    en: { sub: 'Pick the right gates, grow your army, topple the Butcher!', tap: 'Slide left and right', lvl: 'Level', boss: 'THE GIANT BUTCHER', win: 'BUTCHER TOPPLED!', pigs: 'pigs', info: l => `Levels won: ${l}` },
  },
  ups: [
    { k: 'start', ic: '🐷', base: 60, max: 6, name: { fr: 'Recrues', en: 'Recruits' }, desc: { fr: '+3 cochons au départ', en: '+3 pigs at start' } },
    { k: 'power', ic: '💪', base: 90, max: 5, name: { fr: 'Muscles', en: 'Muscles' }, desc: { fr: '+20 % de dégâts sur le Boucher', en: '+20% damage to the Butcher' } },
    { k: 'armor', ic: '🛡️', base: 120, max: 4, name: { fr: 'Armure', en: 'Armor' }, desc: { fr: 'Les loups font 10 % de pertes en moins', en: 'Wolves cause 10% fewer losses' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Butin', en: 'Loot' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', name: { fr: 'Fantassins', en: 'Infantry' } },
    { k: 'helmet', price: 300, ic: '🪖', hat: '🪖', name: { fr: 'Soldats', en: 'Soldiers' } },
    { k: 'viking', price: 800, ic: '⚔️', hat: '⛑️', name: { fr: 'Pompiers', en: 'Firefighters' } },
    { k: 'crown', price: 1500, ic: '👑', hat: '👑', name: { fr: 'Rois', en: 'Kings' } },
    { k: 'party', price: 3000, ic: '🎉', hat: '🥳', name: { fr: 'Fêtards', en: 'Party pigs' } },
    { k: 'gold', price: 6000, ic: '🥇', hat: '🎩', col: '#ffd34f', name: { fr: 'Gentlemen dorés', en: 'Golden gentlemen' } },
  ],
  start(A) { G = { level: 1, won: 0 }; startLevel(A, 3 + A.lv('start') * 3); A.hint(A.t().tap); setTimeout(() => A.hint(''), 2200); },
  down(A, x) { G.drag = { sx: x, lx: G.x }; },
  move(A, x, y, d) { if (d && G.drag) G.x = clamp(G.drag.lx + (x - G.drag.sx) / scaleAt(CAMB), -ROAD + 0.4, ROAD - 0.4); },
  up() { G.drag = null; },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.won : 0),
  fmtScore: s => String(s),
});

function startLevel(A, n) {
  Object.assign(G, { n, x: 0, z: 0, events: [], fight: null, boss: { z: LEN, hp: 0, max: 0 }, phase: 'run', t: 0, drag: null, sp: 9 });
  const L = G.level;
  for (let z = 28; z < LEN - 25; z += rnd(20, 28)) {
    const r = Math.random();
    if (r < 0.58) G.events.push({ ty: 'gate', z, ops: gatePair(L, z) });
    else if (r < 0.85) G.events.push({ ty: 'wolf', z, x: rnd(-1.5, 1.5), m: Math.round(rnd(4, 10) + L * 3 + z / 25) });
    else G.events.push({ ty: 'saw', z, x0: rnd(-1.5, 1.5), w: 1.1, ph: rnd(0, 6) });
  }
  G.boss.max = G.boss.hp = Math.round(25 + L * 22);
  A.mid(G.n, A.t().lvl + ' ' + L);
}
function gatePair(L, z) {
  const good = () => Math.random() < 0.35 ? { op: 'x', v: pick([2, 2, 3]) } : { op: '+', v: Math.round(rnd(5, 12) + L * 2 + z / 20) };
  const bad = () => Math.random() < 0.3 ? { op: '÷', v: 2 } : { op: '-', v: Math.round(rnd(4, 10) + L * 2) };
  const a = good(), b = Math.random() < 0.3 ? good() : bad();
  return Math.random() < 0.5 ? [a, b] : [b, a];
}
const apply = (n, g) => g.op === '+' ? n + g.v : g.op === '-' ? n - g.v : g.op === 'x' ? n * g.v : Math.floor(n / g.v);
const goodOp = g => g.op === '+' || g.op === 'x';

// projection : x latéral, z devant la caméra
function camZ() { return G.z - CAMB; }
function scaleAt(dz) { return Math.min(A.W, A.H * 0.75) * 0.95 / dz; }
function proj(x, y, z) { const dz = Math.max(0.3, z - camZ()), k = scaleAt(dz), hz = A.H * 0.3; return { x: A.W / 2 + x * k, y: hz + (CAMH - y) * k, k }; }

// sprite du cochon en cache
let pigSpr = null, pigKey = '';
function pigSprite() {
  const sk = A.skin(), key = sk.k || 'base';
  if (pigSpr && pigKey === key) return pigSpr;
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
  Arcade.pig(g, 48, 56, 30, { hat: sk.hat, col: sk.col }); pigSpr = c; pigKey = key; return c;
}
function offs(i) { const r = 0.2 * Math.sqrt(i), a = i * 2.39996; return { dx: r * Math.cos(a), dz: r * Math.sin(a) * 0.7 }; }

function update(A, dt) {
  G.t += dt;
  if (A.keys.ArrowLeft || A.keys.KeyA || A.keys.KeyQ) G.x = clamp(G.x - 6 * dt, -ROAD + 0.4, ROAD - 0.4);
  if (A.keys.ArrowRight || A.keys.KeyD) G.x = clamp(G.x + 6 * dt, -ROAD + 0.4, ROAD - 0.4);
  if (G.phase === 'fight') {
    const f = G.fight; f.t -= dt;
    while (f.t <= 0 && f.e.m > 0 && G.n > 0) {
      f.t += 0.035; f.e.m--; if (Math.random() > A.lv('armor') * 0.1) G.n--; A.Snd.tone('square', rnd(200, 400), 100, 0.04, 0.06);
      const p = proj(f.e.x, 0.5, f.e.z); A.FX.burst(p.x + rnd(-30, 30), p.y, ['#ff4f6a', '#ffa3c0', '#888'], 3, 160, 0.4, 4);
    }
    A.mid(G.n, A.t().pigs);
    if (G.n <= 0) return lose(A);
    if (f.e.m <= 0) { f.e.done = true; G.phase = 'run'; A.Snd.pop(); }
    return;
  }
  if (G.phase === 'boss') {
    const b = G.boss; G.bt = (G.bt || 0) - dt;
    while (G.bt <= 0 && b.hp > 0 && G.n > 0) {
      G.bt += 0.04; G.n--; b.hp -= 1 + A.lv('power') * 0.2; A.Snd.tone('triangle', rnd(150, 300), 80, 0.05, 0.08); A.FX.shake = 3;
      const p = proj(rnd(-1, 1), 2, b.z - 1); A.FX.burst(p.x, p.y, ['#fff', '#ffd34f'], 3, 200, 0.4, 4);
    }
    A.mid(G.n, A.t().pigs);
    if (b.hp <= 0) return win(A);
    if (G.n <= 0) return lose(A);
    return;
  }
  if (G.phase !== 'run') return;
  const z0 = G.z; G.z += G.sp * dt;
  for (const e of G.events) {
    if (e.done) continue;
    if (e.ty === 'gate' && z0 < e.z && G.z >= e.z) {
      e.done = true; const g = e.ops[G.x < 0 ? 0 : 1], before = G.n;
      G.n = Math.max(0, apply(G.n, g)); e.pick = G.x < 0 ? 0 : 1;
      const p = proj(G.x, 1.5, e.z);
      A.FX.text(p.x, p.y - 40, (g.op === 'x' ? '×' : g.op) + g.v, goodOp(g) ? '#7aff9a' : '#ff6b6b', 34);
      goodOp(g) ? A.Snd.up() : A.Snd.lose();
      if (G.n <= 0) return lose(A);
    }
    if (e.ty === 'wolf' && G.z >= e.z - 1.2) { G.phase = 'fight'; G.fight = { e, t: 0 }; A.Snd.hit(); return; }
    if (e.ty === 'saw' && z0 < e.z && G.z >= e.z) {
      e.done = true; const sx = e.x0 + Math.sin(G.t * 2 + e.ph) * 1.3; let k = 0;
      for (let i = 0; i < Math.min(G.n, 300); i++) { const o = offs(i); if (Math.abs(clamp(G.x + o.dx, -ROAD, ROAD) - sx) < e.w / 2) k++; }
      if (G.n > 300) k = Math.round(k * G.n / 300);
      if (k) { G.n -= k; A.Snd.splat(); A.FX.shake = 8; const p = proj(sx, 0.3, e.z); A.FX.burst(p.x, p.y, ['#ff4f6a', '#ffa3c0'], 20, 300, 0.7, 5); A.FX.text(p.x, p.y - 40, '-' + k, '#ff6b6b', 30); }
      if (G.n <= 0) return lose(A);
    }
  }
  if (G.z >= G.boss.z - 3) { G.phase = 'boss'; A.banner(A.t().boss); A.Snd.boom(); }
  A.mid(G.n, A.t().lvl + ' ' + G.level);
}
function win(A) {
  G.phase = 'win'; G.won++; A.run.score = G.won;
  const c = Math.round((G.n + 10 + G.level * 5) * (1 + A.lv('gold') * 0.2)); A.run.coins += c;
  A.banner(A.t().win, '+' + c + ' 🪙'); A.Snd.win(); A.Portal?.happy?.();
  const p = proj(0, 3, G.boss.z); A.FX.emo(p.x, p.y, '🥩', 10, 400, 1.2, 26); A.FX.emo(p.x, p.y, '🎉', 6, 300, 1.2, 26);
  setTimeout(() => { if (A.state === 'play' && G) { G.level++; startLevel(A, 3 + A.lv('start') * 3); } }, 1800);
}
function lose(A) { G.phase = 'dead'; G.n = 0; A.FX.shake = 12; A.Snd.lose(); setTimeout(() => A.die(), 700); }

function draw(A, cx) {
  const W = A.W, H = A.H, hz = H * 0.3;
  // ciel et herbe
  const sky = cx.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#5ab0ff'); sky.addColorStop(1, '#bfe6ff'); cx.fillStyle = sky; cx.fillRect(-20, -20, W + 40, hz + 20);
  cx.fillStyle = '#6ac04f'; cx.fillRect(-20, hz, W + 40, H - hz + 20);
  for (let i = 0; i < 5; i++) { cx.fillStyle = '#7acb5f'; cx.beginPath(); cx.ellipse(((i * 211 + 40) % W), hz, 120, 30, 0, Math.PI, 0); cx.fill(); }
  if (!G) G = { z: A.time * 6, x: 0, n: 30, events: [], boss: { z: 9999 }, phase: 'menu', t: A.time, fake: true };
  // route
  const far = proj(0, 0, G.z + 160), near = proj(0, 0, camZ() + 1);
  const pl = (x, z) => proj(x, 0, z);
  const a = pl(-ROAD, camZ() + 0.8), b = pl(ROAD, camZ() + 0.8), c = pl(ROAD, G.z + 160), d = pl(-ROAD, G.z + 160);
  cx.fillStyle = '#d8b88a'; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.lineTo(c.x, c.y); cx.lineTo(d.x, d.y); cx.fill();
  cx.strokeStyle = '#a8865a'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(d.x, d.y); cx.moveTo(b.x, b.y); cx.lineTo(c.x, c.y); cx.stroke();
  for (let z = Math.ceil(camZ() / 4) * 4; z < G.z + 160; z += 4) { if (z < camZ() + 1) continue; const p = pl(0, z), q = pl(0, z + 1.5); cx.strokeStyle = '#fff8'; cx.lineWidth = Math.max(1, p.k * 0.12); cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); }
  // objets, du plus loin au plus près
  const items = G.events.filter(e => !e.done).filter(e => e.z > camZ() + 1 && e.z < G.z + 160).sort((p, q) => q.z - p.z);
  const drawCrowd = () => {
    const spr = pigSprite(), n = Math.min(G.n, 160);
    const list = []; for (let i = 0; i < n; i++) { const o = offs(i); list.push({ x: clamp(G.x + o.dx, -ROAD + 0.15, ROAD - 0.15), z: G.z + o.dz, i }); }
    list.sort((p, q) => q.z - p.z);
    for (const p of list) { const bob = Math.abs(Math.sin(G.t * 12 + p.i)) * 0.12; const s = proj(p.x, 0.32 + bob, p.z), sz = s.k * 0.55; cx.drawImage(spr, s.x - sz / 2, s.y - sz / 2, sz, sz); }
    if (G.phase !== 'menu' && G.n > 0) { const s = proj(G.x, 1.6, G.z); badge(cx, s.x, s.y - 20, G.n, '#ff6b9a'); }
  };
  if (!G.fake && G.boss.z < G.z + 160) drawBoss(cx);
  let crowdDone = false;
  for (const e of items) {
    if (!crowdDone && e.z < G.z) { drawCrowd(); crowdDone = true; }
    if (e.ty === 'gate') drawGate(cx, e);
    else if (e.ty === 'wolf') drawWolves(cx, e);
    else drawSaw(cx, e);
  }
  if (!crowdDone) drawCrowd();
  if (G.fake) G = null;
  A.FX.draw(cx);
}
function badge(cx, x, y, n, col) {
  cx.font = '22px "Lilita One",cursive'; const w = cx.measureText(String(n)).width + 18;
  cx.fillStyle = col; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(x - w / 2, y - 15, w, 30, 10); cx.fill(); cx.stroke();
  cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(n, x, y + 1);
}
function drawGate(cx, e) {
  for (let s = 0; s < 2; s++) {
    const g = e.ops[s], x0 = s ? 0.08 : -ROAD, x1 = s ? ROAD : -0.08;
    const p0 = proj(x0, 2.3, e.z), p1 = proj(x1, 0, e.z);
    if (e.done && e.pick === s) continue;
    cx.globalAlpha = e.done ? 0.3 : 0.75; cx.fillStyle = goodOp(g) ? '#3fa9ff' : '#ff4f6a'; cx.fillRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y); cx.globalAlpha = 1;
    cx.strokeStyle = '#fff'; cx.lineWidth = Math.max(2, p0.k * 0.08); cx.strokeRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
    cx.font = `${Math.max(10, p0.k * 0.9)}px "Lilita One",cursive`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#fff';
    cx.fillText((g.op === 'x' ? '×' : g.op) + g.v, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2);
  }
}
function drawWolves(cx, e) {
  const n = Math.min(e.m, 60);
  for (let i = n - 1; i >= 0; i--) { const o = offs(i), s = proj(clamp(e.x + o.dx, -ROAD + 0.2, ROAD - 0.2), 0.35, e.z - o.dz); Arcade.emoji(cx, '🐺', s.x, s.y, s.k * 0.6, 0, 1, true); }
  const s = proj(e.x, 1.7, e.z); badge(cx, s.x, s.y - 10, e.m, '#6a6a7a');
}
function drawSaw(cx, e) {
  const sx = e.x0 + Math.sin(G.t * 2 + e.ph) * 1.3, s = proj(sx, 0.55, e.z);
  cx.save(); cx.translate(s.x, s.y); cx.rotate(G.t * 15); cx.fillStyle = '#c8ccd6'; cx.strokeStyle = '#4a4a5a'; cx.lineWidth = 2;
  const r = s.k * e.w / 2; cx.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, rr = i % 2 ? r : r * 0.78; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } cx.closePath(); cx.fill(); cx.stroke();
  cx.fillStyle = '#ff4f6a'; cx.beginPath(); cx.arc(0, 0, r * 0.2, 0, 6.283); cx.fill(); cx.restore();
}
function drawBoss(cx) {
  const b = G.boss, s = proj(0, 2.2, b.z + 1), sz = s.k * 4.2;
  const p0 = proj(-ROAD - 1, 4.5, b.z + 2), p1 = proj(ROAD + 1, 0, b.z + 2);
  cx.fillStyle = '#a0a8b8'; cx.fillRect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
  cx.fillStyle = '#8a92a2'; for (let i = 0; i < 6; i++) cx.fillRect(p0.x + i * (p1.x - p0.x) / 6, p0.y - s.k * 0.6, (p1.x - p0.x) / 12, s.k * 0.6);
  Arcade.emoji(cx, '🧑‍🍳', s.x, s.y + (b.hp <= 0 ? sz * 0.3 : 0), sz, b.hp <= 0 ? 1.4 : Math.sin(G.t * 3) * 0.05);
  Arcade.emoji(cx, '🔪', s.x + sz * 0.45, s.y - sz * 0.1, sz * 0.4, Math.sin(G.t * 6) * 0.6);
  if (b.max) { const w = sz * 1.2, y = s.y - sz * 0.75; cx.fillStyle = '#0008'; cx.fillRect(s.x - w / 2, y, w, 10); cx.fillStyle = '#ff4f6a'; cx.fillRect(s.x - w / 2, y, w * Math.max(0, b.hp) / b.max, 10); }
}
})();
