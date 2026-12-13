// Saucisse.io : une saucisse affamée dans l'arène. Mange pour grandir, fais foncer les autres dans ton corps, ne fonce dans personne.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const ARENA = 1400, STEP = 5, NB = 9;
const NAMES = ['Knacki Ballon', 'Merguez Fury', 'Chipo', 'Morteau', 'Cervelas', 'Andouillette', 'Francfort', 'Chorizo', 'Boudin', 'Diot', 'Toulouse'];
const BOTCOL = [['#e8603a', '#b8401a'], ['#c8324a', '#8a1a2a'], ['#d89a6a', '#a8704a'], ['#8a5a3a', '#5a3a1a'], ['#ffb0a0', '#d88070'], ['#f0d0a0', '#c8a070']];
let G = null; window.__G = () => G;
const A = Arcade.create({
  id: 'saucisse',
  title: { fr: ['Saucisse', '.io'], en: ['Sausage', '.io'] },
  colors: { a: '#e8603a', b: '#ffd34f', bg: '#2a3a2a' },
  joystick: true,
  revive: (A) => { const me = G.snakes[0]; const L = Math.max(30, me.len * 0.7 | 0); spawn(me, L); A.hint(''); },
  txt: {
    fr: { sub: 'Mange la moutarde, grandis, et fais foncer les autres dans ton corps !', tap: 'Glisse pour diriger · Maintiens 2 doigts ou Espace pour foncer', you: 'TOI', ate: n => `Tu as eu ${n} !`, died: n => `Tu as foncé dans ${n} !`, wall: 'Sortie de grill !', len: 'longueur', rank: 'Rang',
      info: (l, k) => `Longueur max : ${l} · Saucisses mangées : ${k}` },
    en: { sub: 'Eat the mustard, grow, and make the others crash into you!', tap: 'Drag to steer · Hold 2 fingers or Space to boost', you: 'YOU', ate: n => `You got ${n}!`, died: n => `You crashed into ${n}!`, wall: 'Off the grill!', len: 'length', rank: 'Rank',
      info: (l, k) => `Max length: ${l} · Sausages eaten: ${k}` },
  },
  ups: [
    { k: 'len', ic: '📏', base: 60, max: 5, name: { fr: 'Grande saucisse', en: 'Long sausage' }, desc: { fr: 'Commence plus long', en: 'Start longer' } },
    { k: 'speed', ic: '💨', base: 80, max: 5, name: { fr: 'Graisse', en: 'Grease' }, desc: { fr: '+5 % de vitesse', en: '+5% speed' } },
    { k: 'magnet', ic: '🧲', base: 90, max: 4, name: { fr: 'Gros appétit', en: 'Big appetite' }, desc: { fr: 'Attire la nourriture de plus loin', en: 'Pulls food from further away' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🌭', col: '#ff9a8a', dk: '#d06a5a', name: { fr: 'Knacki', en: 'Wiener' } },
    { k: 'merguez', price: 300, ic: '🌶️', col: '#c8324a', dk: '#8a1a2a', name: { fr: 'Merguez', en: 'Merguez' } },
    { k: 'morteau', price: 800, ic: '🪵', col: '#8a5a3a', dk: '#5a3a1a', name: { fr: 'Morteau fumée', en: 'Smoked sausage' } },
    { k: 'hotdog', price: 1500, ic: '🌭', col: '#e8603a', dk: '#f0c070', bun: true, name: { fr: 'Hot-dog', en: 'Hot dog' } },
    { k: 'veggie', price: 3000, ic: '🥦', col: '#6ac04f', dk: '#3a8a2a', name: { fr: 'Saucisse végétale', en: 'Veggie sausage' } },
    { k: 'rainbow', price: 6000, ic: '🌈', col: 'rainbow', dk: '#fff', name: { fr: 'Saucisse arc-en-ciel', en: 'Rainbow sausage' } },
  ],
  start(A) {
    G = { snakes: [], food: [], kills: 0, maxLen: 0, t: 0 };
    const sk = A.skin();
    const me = { me: true, name: A.t().you, col: sk.col, dk: sk.dk, bun: sk.bun, sp: 150 * (1 + A.lv('speed') * 0.05) };
    G.snakes.push(me); spawn(me, 30 + A.lv('len') * 12);
    const names = [...NAMES].sort(() => Math.random() - 0.5);
    for (let i = 0; i < NB; i++) { const c = pick(BOTCOL); const b = { name: names[i], col: c[0], dk: c[1], sp: rnd(135, 155) }; G.snakes.push(b); spawn(b, rnd(25, 90) | 0); }
    for (let i = 0; i < 380; i++) G.food.push(food());
    A.hint(A.t().tap); setTimeout(() => A.hint(''), 3000);
  },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.maxLen : 0, G ? G.kills : 0),
  bonusCoins: (A) => Math.round((G.maxLen / 6 + G.kills * 8) * (1 + A.lv('gold') * 0.2)),
});

function food(x, y, v) {
  if (x == null) { const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * (ARENA - 30); x = Math.cos(a) * r; y = Math.sin(a) * r; }
  return { x, y, v: v || (Math.random() < 0.08 ? 4 : 1), c: pick(['#ffd34f', '#ffe14f', '#f0b020', '#8ad06a', '#ff9a3f']), ph: rnd(0, 6) };
}
function spawn(s, len) {
  let x, y, ok, n = 0;
  do { const a = rnd(0, 6.283), r = rnd(0, ARENA * 0.8); x = Math.cos(a) * r; y = Math.sin(a) * r; ok = G.snakes.every(o => o === s || !o.pts || o.pts.every((q, i) => i % 4 || Math.hypot(q.x - x, q.y - y) > 220)); } while (!ok && ++n < 40);
  const a = Math.atan2(-y, -x);
  s.pts = []; for (let i = 0; i < len; i++) s.pts.push({ x: x - Math.cos(a) * i * STEP, y: y - Math.sin(a) * i * STEP });
  Object.assign(s, { a, len, dead: 0, inv: s.me ? 3 : 0, grow: 0, acc: 0, boost: false, think: 0, want: a });
}
const width = s => 7 + Math.min(16, Math.sqrt(s.len) * 0.9);

function update(A, dt) {
  G.t += dt;
  const me = G.snakes[0];
  for (const s of G.snakes) {
    if (s.dead) { if (!s.me) { s.dead -= dt; if (s.dead <= 0) spawn(s, rnd(20, 60) | 0); } continue; }
    const h = s.pts[0];
    if (s.me) {
      const d = A.dir(); if (d.on) s.want = Math.atan2(d.y, d.x);
      s.boost = (A.keys.Space || A.multi) && s.len > 25;
    } else botThink(s, dt);
    let da = s.want - s.a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
    s.a += clamp(da, -4.2 * dt, 4.2 * dt);
    const sp = s.sp * (s.boost ? 1.9 : 1);
    s.acc += sp * dt;
    while (s.acc >= STEP) {
      s.acc -= STEP;
      const nh = { x: s.pts[0].x + Math.cos(s.a) * STEP, y: s.pts[0].y + Math.sin(s.a) * STEP };
      s.pts.unshift(nh);
      if (s.grow > 0) { s.grow--; s.len++; } else s.pts.pop();
      if (s.boost) { s.bt = (s.bt || 0) + 1; if (s.bt % 6 === 0) { const t = s.pts.pop(); s.len--; G.food.push(food(t.x, t.y, 1)); } }
      while (s.pts.length > s.len) s.pts.pop();
    }
    // bord du grill
    if (Math.hypot(s.pts[0].x, s.pts[0].y) > ARENA) { die(s, null); continue; }
    // nourriture
    const er = width(s) + 10 + (s.me ? A.lv('magnet') * 14 : 0);
    for (const f of G.food) {
      if (f.eaten) continue;
      const dx = f.x - s.pts[0].x, dy = f.y - s.pts[0].y, d2 = dx * dx + dy * dy;
      if (s.me && d2 < er * er * 4 && d2 > er * er * 0.3) { const d = Math.sqrt(d2); f.x -= dx / d * 200 * dt; f.y -= dy / d * 200 * dt; }
      if (d2 < er * er) { f.eaten = true; s.grow += f.v; if (s.me) { A.run.coins += f.v >= 4 ? 1 : 0; if (Math.random() < 0.3) A.Snd.tone('sine', 700, 900, 0.04, 0.05); } }
    }
  }
  // collisions tête contre corps
  for (const s of G.snakes) {
    if (s.dead) continue;
    if (s.inv > 0) { s.inv -= dt; continue; }
    const h = s.pts[0], w = width(s) * 0.6;
    for (const o of G.snakes) {
      if (o === s || o.dead) continue;
      const ow = width(o) * 0.8;
      if (Math.abs(o.pts[0].x - h.x) > o.len * STEP + 60 && Math.abs(o.pts[0].y - h.y) > o.len * STEP + 60) continue;
      for (let i = 0; i < o.pts.length; i += 2) { const p = o.pts[i]; const dx = p.x - h.x, dy = p.y - h.y; if (dx * dx + dy * dy < (w + ow) * (w + ow)) { die(s, o); break; } }
      if (s.dead) break;
    }
  }
  G.food = G.food.filter(f => !f.eaten);
  while (G.food.length < 380) G.food.push(food());
  if (!me.dead) { G.maxLen = Math.max(G.maxLen, me.len); A.run.score = me.len; }
  const rank = 1 + G.snakes.filter(s => !s.me && !s.dead && s.len > me.len).length;
  A.mid('#' + rank, A.t().rank);
}

function die(s, by) {
  if (s.dead) return;
  for (let i = 0; i < s.pts.length; i += 2) G.food.push(food(s.pts[i].x + rnd(-6, 6), s.pts[i].y + rnd(-6, 6), 2));
  const sc = toS(s.pts[0].x, s.pts[0].y); A.FX.burst(sc.x, sc.y, [s.col === 'rainbow' ? '#ff6b9a' : s.col, '#ffd34f'], 20, 260, 0.7, 6);
  if (s.me) { s.dead = 1; A.Snd.lose(); A.FX.shake = 12; A.banner(by ? A.t().died(by.name) : A.t().wall); setTimeout(() => A.die(), 700); return; }
  s.dead = 3;
  if (by && by.me) { G.kills++; A.run.coins += 5; A.Snd.boom(); A.banner(A.t().ate(s.name), '+5 🪙'); }
  else A.Snd.splat();
}

function botThink(s, dt) {
  s.think -= dt; const h = s.pts[0];
  // éviter les corps devant et le bord
  const ax = h.x + Math.cos(s.a) * 60, ay = h.y + Math.sin(s.a) * 60;
  let danger = Math.hypot(ax, ay) > ARENA - 40;
  if (!danger) for (const o of G.snakes) { if (o === s || o.dead) continue; for (let i = 0; i < o.pts.length; i += 4) { const p = o.pts[i]; if (Math.abs(p.x - ax) < 30 && Math.abs(p.y - ay) < 30) { danger = true; break; } } if (danger) break; }
  if (danger) { s.want = s.a + (s.turn || 1) * 1.6; s.think = 0.3; s.boost = false; return; }
  if (s.think > 0) return;
  s.think = rnd(0.25, 0.6); s.turn = Math.random() < 0.5 ? -1 : 1;
  // chasse : couper la route du joueur s'il est plus petit
  const me = G.snakes[0];
  if (!me.dead && s.len > me.len * 1.1 && Math.hypot(me.pts[0].x - h.x, me.pts[0].y - h.y) < 300 && G.t > 20 && Math.random() < 0.3) {
    const tx = me.pts[0].x + Math.cos(me.a) * 90, ty = me.pts[0].y + Math.sin(me.a) * 90; s.want = Math.atan2(ty - h.y, tx - h.x); s.boost = s.len > 40 && Math.random() < 0.4; return;
  }
  s.boost = false;
  let best = null, bd = 1e9;
  for (const f of G.food) { const d = Math.hypot(f.x - h.x, f.y - h.y) / f.v; if (d < bd) { bd = d; best = f; } }
  if (best) s.want = Math.atan2(best.y - h.y, best.x - h.x) + rnd(-0.3, 0.3);
}

// deux doigts = foncer
addEventListener('touchstart', e => { if (G) A.multi = e.touches.length >= 2; }, { passive: true });
addEventListener('touchend', e => { if (G) A.multi = e.touches.length >= 2; }, { passive: true });

let cam = { x: 0, y: 0, k: 1 };
function toS(x, y) { return { x: (x - cam.x) * cam.k + A.W / 2, y: (y - cam.y) * cam.k + A.H / 2 }; }

function drawSnake(cx, s, t) {
  if (s.inv > 0 && Math.floor(t * 8) % 2) cx.globalAlpha = 0.5;
  const w = width(s) * cam.k;
  const n = s.pts.length, rainbow = s.col === 'rainbow';
  if (s.bun) { cx.fillStyle = '#f0c070'; for (let i = n - 1; i >= 0; i -= 3) { const p = toS(s.pts[i].x, s.pts[i].y); cx.beginPath(); cx.arc(p.x, p.y, w * 1.35, 0, 6.283); cx.fill(); } }
  cx.strokeStyle = '#4a2a14';
  for (let i = n - 1; i >= 0; i -= 2) {
    const p = toS(s.pts[i].x, s.pts[i].y);
    if (p.x < -40 || p.y < -40 || p.x > A.W + 40 || p.y > A.H + 40) continue;
    cx.fillStyle = rainbow ? `hsl(${(i * 6 + t * 200) % 360},85%,62%)` : (i % 8 < 4 ? s.col : s.dk);
    cx.beginPath(); cx.arc(p.x, p.y, w, 0, 6.283); cx.fill();
  }
  // tête : petit cochon dessus, c'est la saucisse du cochon
  const h = toS(s.pts[0].x, s.pts[0].y);
  cx.fillStyle = rainbow ? '#ff6b9a' : s.col; cx.lineWidth = 2; cx.beginPath(); cx.arc(h.x, h.y, w * 1.15, 0, 6.283); cx.fill(); cx.stroke();
  for (const sd of [-1, 1]) {
    const ex = h.x + Math.cos(s.a + sd * 0.6) * w * 0.6, ey = h.y + Math.sin(s.a + sd * 0.6) * w * 0.6;
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(ex, ey, w * 0.38, 0, 6.283); cx.fill();
    cx.fillStyle = '#2a1a10'; cx.beginPath(); cx.arc(ex + Math.cos(s.a) * w * 0.15, ey + Math.sin(s.a) * w * 0.15, w * 0.2, 0, 6.283); cx.fill();
  }
  cx.font = `${Math.max(11, 12 * cam.k + 3)}px Nunito,sans-serif`; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.strokeStyle = '#000a'; cx.lineWidth = 3;
  cx.strokeText(s.name, h.x, h.y - w * 2.2); cx.fillText(s.name, h.x, h.y - w * 2.2);
  cx.globalAlpha = 1;
}

function draw(A, cx) {
  const W = A.W, H = A.H;
  cx.fillStyle = '#1a2a1a'; cx.fillRect(-20, -20, W + 40, H + 40);
  if (!G) { cam = { x: Math.cos(A.time * 0.2) * 300, y: Math.sin(A.time * 0.2) * 300, k: 0.7 }; }
  else { const me = G.snakes[0]; const tk = clamp(Math.min(W, H) / (520 + me.len * 2.2), 0.35, 1.1); cam.k += (tk - cam.k) * 0.05; if (!me.dead) { cam.x = me.pts[0].x; cam.y = me.pts[0].y; } }
  // grill
  const c = toS(0, 0);
  cx.fillStyle = '#3a2a22'; cx.beginPath(); cx.arc(c.x, c.y, ARENA * cam.k, 0, 6.283); cx.fill();
  cx.save(); cx.beginPath(); cx.arc(c.x, c.y, ARENA * cam.k, 0, 6.283); cx.clip();
  cx.strokeStyle = '#2a1a14'; cx.lineWidth = Math.max(2, 10 * cam.k);
  const gs = 80 * cam.k, ox = ((c.x % gs) + gs) % gs;
  for (let x = ox; x < W; x += gs) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); }
  cx.restore();
  cx.strokeStyle = '#ff7a3f'; cx.lineWidth = 6; cx.beginPath(); cx.arc(c.x, c.y, ARENA * cam.k, 0, 6.283); cx.stroke();
  if (!G) { for (let i = 0; i < 4; i++) { const t = A.time + i * 1.6; Arcade.emoji(cx, '🌭', W / 2 + Math.cos(t * 0.7) * W * 0.3, H / 2 + Math.sin(t) * H * 0.3, 44, t); } return; }
  // nourriture
  for (const f of G.food) { const p = toS(f.x, f.y); if (p.x < -10 || p.y < -10 || p.x > W + 10 || p.y > H + 10) continue; cx.fillStyle = f.c; cx.beginPath(); cx.arc(p.x, p.y, (f.v >= 4 ? 9 : f.v >= 2 ? 7 : 5) * cam.k + Math.sin(G.t * 4 + f.ph), 0, 6.283); cx.fill(); }
  for (let i = G.snakes.length - 1; i >= 0; i--) if (!G.snakes[i].dead) drawSnake(cx, G.snakes[i], G.t);
  // classement
  const top = G.snakes.filter(s => !s.dead).sort((a, b) => b.len - a.len).slice(0, 5);
  cx.textAlign = 'right'; cx.font = '13px Nunito,sans-serif';
  top.forEach((s, i) => { cx.fillStyle = s.me ? '#ffd34faa' : '#0007'; cx.fillRect(W - 150, 70 + i * 20, 142, 18); cx.fillStyle = '#fff'; cx.fillText(`${i + 1}. ${s.name} ${s.len}`, W - 12, 80 + i * 20); });
  A.FX.draw(cx);
}
})();
