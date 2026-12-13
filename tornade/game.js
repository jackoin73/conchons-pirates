// Tornade à Vaches : on dirige une tornade qui aspire la ferme. Plus elle mange, plus elle grossit, plus elle mange gros.
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'grise', icon: '🌪️', name: { fr: 'Tornade classique', en: 'Classic tornado' }, price: 0, c: [150, 160, 175] },
  { id: 'rose', icon: '🐷', name: { fr: 'Tornade à cochons', en: 'Pig tornado' }, price: 200, c: [255, 150, 190] },
  { id: 'feu', icon: '🔥', name: { fr: 'Tornade de feu', en: 'Fire tornado' }, price: 600, c: [255, 120, 40] },
  { id: 'slime', icon: '🟢', name: { fr: 'Tornade de morve', en: 'Snot tornado' }, price: 1200, c: [120, 220, 80] },
  { id: 'nuit', icon: '🌌', name: { fr: 'Tornade cosmique', en: 'Cosmic tornado' }, price: 2500, c: [90, 70, 200] },
  { id: 'arc', icon: '🌈', name: { fr: 'Tornade arc-en-ciel', en: 'Rainbow tornado' }, price: 6000, c: null },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
// [emoji, rayon, points, nombre, fuit ?]
const KINDS = [
  ['🐔', 9, 5, 70, 1], ['🐖', 12, 10, 40, 1], ['🐑', 12, 10, 45, 1], ['👨‍🌾', 11, 15, 25, 1], ['🐄', 16, 25, 45, 1], ['🌳', 18, 15, 40, 0],
  ['🚗', 20, 35, 18, 0], ['🚜', 23, 45, 16, 0], ['🏚️', 30, 70, 12, 0], ['🏠', 36, 100, 10, 0], ['🌾', 26, 40, 14, 0],
  ['⛪', 48, 200, 5, 0], ['🏭', 56, 300, 3, 0], ['🏰', 70, 600, 2, 0], ['🛸', 40, 500, 1, 0],
];
const WS = 1600, TIME = 80;
const MOO = { '🐄': 1, '🐖': 2, '🐑': 3, '🐔': 4, '👨‍🌾': 5 };
const G = {};
let joy = null, keys = {};

function spawn(k) {
  for (let tries = 0; tries < 20; tries++) {
    const x = R(60, WS - 60), y = R(60, WS - 60);
    if (Math.hypot(x - WS / 2, y - WS / 2) < 120 + k[1] * 2) continue;
    G.objs.push({ e: k[0], r: k[1], pts: k[2], flee: k[4], x, y, vx: 0, vy: 0, ph: R(0, 6) }); return;
  }
}
G.reset = () => {
  Object.assign(G, { x: WS / 2, y: WS / 2, r: 22, objs: [], sucked: [], time: TIME, eaten: 0, cows: 0, z: 1, rot: 0, combo: 0, comboT: 0, bump: 0 });
  for (const k of KINDS) for (let i = 0; i < k[3]; i++) spawn(k);
  for (let i = 0; i < 5; i++) G.objs.push({ e: '⏱️', r: 12, pts: 0, clock: 1, x: R(100, WS - 100), y: R(100, WS - 100), vx: 0, vy: 0, ph: 0 });
  joy = null; keys = {};
};
function moo(e) {
  const s = K.snd, m = MOO[e];
  if (m === 1) { s.tone('sawtooth', 160, 110, 0.45, 0.18); }
  else if (m === 2) s.oink();
  else if (m === 3) { s.tone('sawtooth', 420, 380, 0.3, 0.12); s.tone('sawtooth', 400, 360, 0.2, 0.1, 0.1); }
  else if (m === 4) s.tone('square', 900, 600, 0.12, 0.1);
  else if (m === 5) s.tone('triangle', 500, 900, 0.25, 0.15);
  else s.pop();
}
G.update = dt => {
  G.time -= dt; G.rot += dt * 9;
  if (G.time <= 0) { G.time = 0; K.snd.win(); K.finish(); return; }
  // déplacement
  let dx = 0, dy = 0;
  if (joy && K.ptr.down) { dx = (K.ptr.x - joy.x) / 50; dy = (K.ptr.y - joy.y) / 50; }
  if (keys.l) dx -= 1; if (keys.r) dx += 1; if (keys.u) dy -= 1; if (keys.d) dy += 1;
  const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
  const sp = 170 + G.r * 0.9;
  G.x = K.clamp(G.x + dx * sp * dt, 20, WS - 20); G.y = K.clamp(G.y + dy * sp * dt, 20, WS - 20);
  if (G.comboT > 0) G.comboT -= dt; else G.combo = 0;
  if (G.bump > 0) G.bump -= dt;
  // objets
  for (const o of G.objs) {
    const ox = o.x - G.x, oy = o.y - G.y, d = Math.hypot(ox, oy) || 1;
    if (o.flee && d < G.r * 3 + 60) { o.vx += ox / d * 200 * dt; o.vy += oy / d * 200 * dt; }
    o.vx *= 0.92; o.vy *= 0.92; o.x = K.clamp(o.x + o.vx * dt, 15, WS - 15); o.y = K.clamp(o.y + o.vy * dt, 15, WS - 15);
    if (o.r < G.r * 0.85) {
      if (d < G.r * 2.2) { o.x -= ox / d * (160 + G.r * 3) * dt; o.y -= oy / d * (160 + G.r * 3) * dt; } // aspiration
      if (d < G.r * 0.9 + o.r * 0.5) {
        o.dead = true; G.sucked.push({ e: o.e, r: o.r, a: Math.atan2(oy, ox), d, h: 0, t: 0 });
        if (o.clock) { G.time += 6; K.banner('+6 s ⏱️'); K.snd.win(); continue; }
        G.combo++; G.comboT = 1.2; const pts = o.pts * Math.min(5, 1 + Math.floor(G.combo / 5));
        K.add(pts); G.eaten++; if (o.e === '🐄') G.cows++;
        G.r = Math.sqrt(G.r * G.r + o.r * o.r * 0.22); moo(o.e);
        if (o.r > 25) { K.shake(Math.min(14, o.r / 4)); K.fx(o.x, o.y, 16, ['#8a6a4a', '#c8a070', '#5a9a2a'], 250, 0.7, 6, 0); }
        if (o.pts >= 25 && Math.random() < 0.5) K.coin(1);
        if (G.combo === 10 || G.combo === 25 || G.combo === 50) { K.banner('COMBO x' + G.combo); Portal.happy(); }
      }
    } else if (d < G.r * 0.7 + o.r * 0.7 && G.bump <= 0) { // trop gros : on rebondit
      G.x -= ox / d * 30; G.y -= oy / d * 30; G.bump = 0.4; K.shake(5); K.snd.hit();
      K.pop(K.lang === 'fr' ? 'Trop gros !' : 'Too big!', o.x, o.y - o.r, '#ff6a5a', 22);
    }
  }
  G.objs = G.objs.filter(o => !o.dead);
  // les petites bêtes reviennent, pour ne jamais être à court
  if (Math.random() < dt * 2) spawn(K.pick(KINDS.slice(0, 6)));
  for (const s of G.sucked) { s.t += dt; s.a += dt * 8; s.d = Math.max(0, s.d - dt * 60); s.h += dt * (120 + G.r * 2); }
  G.sucked = G.sucked.filter(s => s.t < 1.4);
  G.z = K.clamp(60 / (G.r + 38), 0.32, 1);
};
G.idle = dt => { G.rot += dt * 9; G.x = WS / 2 + Math.sin(K.time * 0.6) * 60; G.y = WS / 2 + Math.cos(K.time * 0.5) * 60; };
G.down = (x, y) => { joy = { x, y }; };
G.up = () => { joy = null; };
G.key = (c, d) => {
  const m = { ArrowLeft: 'l', KeyA: 'l', KeyQ: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', KeyZ: 'u', ArrowDown: 'd', KeyS: 'd' }[c];
  if (!m) return false; keys[m] = d; return true;
};
G.hud = () => '⏱️ ' + Math.ceil(G.time) + '  🐄 ' + G.cows;
G.info = () => (K.lang === 'fr' ? `${G.eaten} choses aspirées, dont ${G.cows} vaches` : `${G.eaten} things sucked up, ${G.cows} cows`);
G.title = () => G.r > 70 ? (K.lang === 'fr' ? 'Apocalypse bovine !' : 'Bovine apocalypse!') : (K.lang === 'fr' ? 'Fin de la tempête !' : 'Storm’s over!');

function col(a, k = 1) {
  const s = sk(); if (!s.c) return `hsla(${(a * 60 + K.time * 200) % 360},85%,${60 * k}%,0.75)`;
  return `rgba(${s.c[0] * k | 0},${s.c[1] * k | 0},${s.c[2] * k | 0},0.72)`;
}
G.draw = c => {
  const v = K.vis, cxw = (v.x0 + v.x1) / 2, cyw = (v.y0 + v.y1) / 2 + 60, z = G.z;
  c.fillStyle = '#7cc04a'; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  c.save(); c.translate(cxw, cyw); c.scale(z, z); c.translate(-G.x, -G.y);
  // champs
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { if ((i * 3 + j * 5) % 4) continue; c.fillStyle = (i + j) % 2 ? '#a6d45a' : '#d8c060'; c.fillRect(i * 200 + 10, j * 200 + 10, 180, 180); }
  c.strokeStyle = '#8a5a2a'; c.lineWidth = 6; c.strokeRect(0, 0, WS, WS);
  c.strokeStyle = '#c8a87055'; c.lineWidth = 14; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(i * 400, 0); c.lineTo(i * 400, WS); c.stroke(); c.beginPath(); c.moveTo(0, i * 400); c.lineTo(WS, i * 400); c.stroke(); }
  // objets (triés par y)
  const minX = G.x - (cxw - v.x0) / z - 80, maxX = G.x + (v.x1 - cxw) / z + 80, minY = G.y - (cyw - v.y0) / z - 80, maxY = G.y + (v.y1 - cyw) / z + 80;
  const vis = G.objs.filter(o => o.x > minX && o.x < maxX && o.y > minY && o.y < maxY).sort((a, b) => a.y - b.y);
  for (const o of vis) {
    const near = Math.hypot(o.x - G.x, o.y - G.y) < G.r * 2.2 && o.r < G.r * 0.85;
    const wob = near ? Math.sin(K.time * 30 + o.ph) * 0.3 : (o.flee ? Math.sin(K.time * 6 + o.ph) * 0.08 : 0);
    K.ell(c, o.x, o.y + o.r * 0.8, o.r * 0.9, o.r * 0.3, '#00000022');
    K.emoji(c, o.e, o.x, o.y, o.r * 2.2, wob);
  }
  // tornade
  const s = sk(), r = G.r, H = r * 3.2;
  K.ell(c, G.x, G.y + 4, r * 1.1, r * 0.4, '#00000033');
  for (let i = 0; i < 14; i++) {
    const f = i / 13, w = r * (0.35 + f * 1.15), y = G.y - f * H, ox = Math.sin(G.rot * 0.7 + f * 4) * r * 0.25 * f;
    K.ell(c, G.x + ox, y, w, w * 0.32, col(f, 0.85 + 0.15 * Math.sin(G.rot + i)));
  }
  for (const sObj of G.sucked) {
    const f = Math.min(1, sObj.h / H), w = r * (0.35 + f * 1.15) * 0.9;
    c.globalAlpha = Math.max(0, 1 - sObj.t / 1.4);
    K.emoji(c, sObj.e, G.x + Math.cos(sObj.a) * w, G.y - sObj.h + Math.sin(sObj.a) * w * 0.3, Math.max(8, sObj.r * 2.2 * (1 - sObj.t / 2)), sObj.a);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 10; i++) { const a = G.rot * 1.3 + i * 0.63, f = (i / 10 + K.time * 0.2) % 1; K.circ(c, G.x + Math.cos(a) * r * (0.4 + f), G.y - f * H + Math.sin(a) * r * 0.3, 3, '#6a5a4a'); }
  c.restore();
  // joystick
  if (joy && K.ptr.down && K.state === 'play') { K.circ(c, joy.x, joy.y, 40, '#ffffff33', '#ffffff88', 3); const jx = K.clamp(K.ptr.x - joy.x, -50, 50), jy = K.clamp(K.ptr.y - joy.y, -50, 50); K.circ(c, joy.x + jx, joy.y + jy, 18, '#ffffffaa'); }
  if (G.combo >= 5 && K.state === 'play') K.text(c, 'COMBO x' + Math.min(5, 1 + Math.floor(G.combo / 5)), 200, 110, 26, '#ffcf3f');
  if (K.state === 'play' && G.time < 10) K.text(c, Math.ceil(G.time), 200, 170, 60, '#ff5a3a');
};
K.start({
  id: 'tornade', key: 'lf_tornade', title: { fr: 'Tornade|à Vaches', en: 'Cow|Tornado' }, colors: { bg: '#7cc04a', ac: '#8a8aa0', ac2: '#ffcf3f' },
  sub: { fr: 'Tu es une tornade. La ferme ne le sait pas encore.', en: 'You are a tornado. The farm doesn’t know yet.' },
  how: { fr: 'Glisse le doigt pour bouger. Aspire ce qui est plus petit que toi pour grossir, puis avale les maisons, l’église… et le château ! 80 secondes. Les chronos ⏱️ donnent du temps.', en: 'Drag to move. Suck up anything smaller than you to grow, then swallow houses, the church… and the castle! 80 seconds. Stopwatches ⏱️ add time.' },
  hint: { fr: 'Glisse pour aspirer la ferme !', en: 'Drag to suck up the farm!' },
  reviveTxt: { fr: '', en: '' }, revive: false, coinRate: 0.02, skins: SKINS, game: G,
});
})();
