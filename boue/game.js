// Boue.io : trace des boucles dans la boue pour agrandir ton territoire ; coupe la trace des autres, protège la tienne.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const N = 48, C = 20; // cases, taille d'une case (unités du monde)
const BOTS = [
  { name: { fr: 'Groin-Groin', en: 'Oinky Doink' }, col: '#8a5a3a', terr: '#c9a27a' },
  { name: { fr: 'Truffe', en: 'Sir Snoutsalot' }, col: '#b05aff', terr: '#d6b0ff' },
  { name: { fr: 'Gros Lard', en: 'Big Bacon' }, col: '#3fa9ff', terr: '#a8d8ff' },
  { name: { fr: 'Miss Jambon', en: 'Miss Piggy Bank' }, col: '#ffcf3f', terr: '#ffe8a0' },
];
let G = null; window.__G = () => G;
const A = Arcade.create({
  id: 'boue',
  title: { fr: ['Boue', '.io'], en: ['Mud', '.io'] },
  colors: { a: '#8a5a3a', b: '#ff9ab8', bg: '#6aa84f' },
  joystick: true,
  revive: (A) => { const p = G.ents[0]; clearTrail(1); respawn(p, true); A.hint(''); },
  txt: {
    fr: { sub: 'Sors de ta boue, fais une boucle, rentre : tout ce qui est entouré est à toi !', tap: 'Glisse pour diriger le cochon', time: 'Temps', you: 'TOI',
      kill: n => `Tu as coupé ${n} !`, killed: n => `${n} t'a coupé !`, own: 'Tu as marché sur ta trace !', info: (p, k) => `Territoire : ${p} % · Cochons coupés : ${k}`, win: 'ROI DE LA BOUE !' },
    en: { sub: 'Leave your mud, draw a loop, come back: everything inside is yours!', tap: 'Drag to steer the pig', time: 'Time', you: 'YOU',
      kill: n => `You cut ${n}!`, killed: n => `${n} cut you!`, own: 'You crossed your own trail!', info: (p, k) => `Territory: ${p}% · Pigs cut: ${k}`, win: 'KING OF THE MUD!' },
  },
  ups: [
    { k: 'speed', ic: '👟', base: 80, max: 5, name: { fr: 'Sabots rapides', en: 'Fast hooves' }, desc: { fr: '+6 % de vitesse', en: '+6% speed' } },
    { k: 'start', ic: '🟫', base: 100, max: 3, mul: 2.5, name: { fr: 'Grande flaque', en: 'Big puddle' }, desc: { fr: 'Territoire de départ plus grand', en: 'Bigger starting territory' } },
    { k: 'time', ic: '⏳', base: 70, max: 5, name: { fr: 'Sablier', en: 'Hourglass' }, desc: { fr: '+15 s par partie', en: '+15 s per game' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', col: '#ffa3c0', terr: '#ffc8d8', name: { fr: 'Rose bonbon', en: 'Candy pink' } },
    { k: 'cowboy', price: 300, ic: '🤠', hat: '🤠', col: '#ffa3c0', terr: '#ffd0a0', name: { fr: 'Cow-boy', en: 'Cowboy' } },
    { k: 'king', price: 800, ic: '👑', hat: '👑', col: '#ffd34f', terr: '#fff0a0', name: { fr: 'Roi de la boue', en: 'Mud king' } },
    { k: 'army', price: 1500, ic: '🪖', hat: '🪖', col: '#7a9a5a', terr: '#b8d0a0', name: { fr: 'Commando', en: 'Commando' } },
    { k: 'party', price: 3000, ic: '🥳', hat: '🎉', col: '#ff6bd0', terr: '#ffb0f0', name: { fr: 'Fêtard', en: 'Party pig' } },
    { k: 'alien', price: 6000, ic: '👽', hat: '👽', col: '#5ad16a', terr: '#b0f0b0', name: { fr: 'Cochon martien', en: 'Martian pig' } },
  ],
  start(A) {
    G = { own: new Int8Array(N * N), trail: new Int8Array(N * N), ents: [], time: 120 + A.lv('time') * 15, kills: 0, best: 0, msgT: 0 };
    const sk = A.skin();
    G.ents.push({ id: 1, me: true, name: A.t().you, col: sk.col, terr: sk.terr, hat: sk.hat, sp: 120 * (1 + A.lv('speed') * 0.06) });
    BOTS.forEach((b, i) => G.ents.push({ id: i + 2, name: b.name[A.LANG] || b.name.fr, col: b.col, terr: b.terr, sp: rnd(105, 120) }));
    respawn(G.ents[0]); G.ents.slice(1).forEach(e => respawn(e));
    A.hint(A.t().tap); setTimeout(() => A.hint(''), 2500);
  },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? pct(1).toFixed(1) : 0, G ? G.kills : 0),
  bonusCoins: (A) => Math.round((pct(1) * 1.5 + G.kills * 8) * (1 + A.lv('gold') * 0.2)),
  fmtScore: s => s + ' %',
});

const idx = (cx, cy) => cy * N + cx;
const pct = id => { let n = 0; for (let i = 0; i < N * N; i++) if (G.own[i] === id) n++; return n / (N * N) * 100; };

function respawn(e, keep) {
  const R = e.me ? 2 + A.lv('start') : 2;
  let cx, cy, tries = 0;
  if (keep) { // revenir sur son territoire
    const cells = []; for (let i = 0; i < N * N; i++) if (G.own[i] === e.id) cells.push(i);
    if (cells.length) { const c = pick(cells); cx = c % N; cy = c / N | 0; }
  }
  if (cx == null) {
    do { cx = 4 + (Math.random() * (N - 8) | 0); cy = 4 + (Math.random() * (N - 8) | 0); tries++; }
    while (tries < 80 && (!free(cx, cy, R + 2) || (!e.me && G.ents[0].x != null && Math.hypot((cx + 0.5) * C - G.ents[0].x, (cy + 0.5) * C - G.ents[0].y) < C * 14)));
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) G.own[idx(cx + x, cy + y)] = e.id;
  }
  Object.assign(e, { x: (cx + 0.5) * C, y: (cy + 0.5) * C, a: e.me ? 0 : rnd(0, 6.28), dead: 0, out: false, cell: idx(cx, cy), path: [], plan: null, trailN: 0, last: [] });
}
function free(cx, cy, r) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const X = cx + x, Y = cy + y; if (X < 0 || Y < 0 || X >= N || Y >= N || G.own[idx(X, Y)]) return false; } return true; }
function clearTrail(id) { for (let i = 0; i < N * N; i++) if (G.trail[i] === id) G.trail[i] = 0; }

function capture(e) {
  const id = e.id;
  for (let i = 0; i < N * N; i++) if (G.trail[i] === id) { G.trail[i] = 0; G.own[i] = id; }
  // remplissage depuis les bords : ce qui n'est pas atteint est entouré
  const seen = new Uint8Array(N * N), q = [];
  for (let i = 0; i < N; i++) for (const c of [idx(i, 0), idx(i, N - 1), idx(0, i), idx(N - 1, i)]) if (!seen[c] && G.own[c] !== id) { seen[c] = 1; q.push(c); }
  while (q.length) { const c = q.pop(), x = c % N, y = c / N | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const k = idx(X, Y); if (!seen[k] && G.own[k] !== id) { seen[k] = 1; q.push(k); } } }
  let gained = 0;
  for (let i = 0; i < N * N; i++) if (!seen[i] && G.own[i] !== id) { G.own[i] = id; gained++; if (G.trail[i] && G.trail[i] !== id) { const v = G.ents.find(o => o.id === G.trail[i]); if (v) kill(v, e); } }
  if (e.me) { const p = pct(1); A.run.score = Math.floor(p); A.Snd.up(); A.FX.text(A.W / 2, A.H / 2 - 60, '+' + (gained + e.trailN) + ' 🟫', '#fff', 26);  if (p >= 50 && !G.won) { G.won = true; A.banner(A.t().win); Portal.happy(); } }
  e.trailN = 0;
}

function kill(v, by) {
  if (v.dead) return;
  clearTrail(v.id);
  burst(v);
  if (v.me) { A.Snd.lose(); A.FX.shake = 14; A.banner(by && !by.me ? A.t().killed(by.name) : A.t().own); v.dead = 1; A.after(() => A.die(), 700); return; }
  for (let i = 0; i < N * N; i++) if (G.own[i] === v.id) G.own[i] = 0;
  v.dead = 2.5;
  if (by && by.me) { G.kills++; A.run.coins += 10; A.Snd.boom(); A.banner(A.t().kill(v.name), '+10 🪙'); }
}
function burst(e) { const s = camera(); A.FX.burst((e.x - s.x) * s.k + A.W / 2, (e.y - s.y) * s.k + A.H / 2, [e.col, '#6a4a2a', '#fff'], 24, 300, 0.9, 6); }

function botThink(e) {
  const cx = e.x / C | 0, cy = e.y / C | 0, home = G.own[idx(cx, cy)] === e.id;
  if (!e.plan || e.plan.i >= e.plan.pts.length) {
    if (home || !e.out) {
      // nouvelle boucle : sortir, tourner deux fois, revenir
      const L = 3 + (Math.random() * 6 | 0), L2 = 3 + (Math.random() * 6 | 0), side = Math.random() < 0.5 ? 1 : -1;
      const a = Math.round(rnd(0, 4)) * Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a), px = -dy * side, py = dx * side;
      const p1 = { x: e.x + dx * L * C, y: e.y + dy * L * C }, p2 = { x: p1.x + px * L2 * C, y: p1.y + py * L2 * C }, p3 = { x: p2.x - dx * L * C, y: p2.y - dy * L * C };
      e.plan = { pts: [p1, p2, p3], i: 0 };
    } else e.plan = { pts: [homePt(e)], i: 0 };
  }
  // danger : le joueur est proche de ma trace → rentrer
  const me = G.ents[0];
  if (e.out && !me.dead && Math.hypot(me.x - e.x, me.y - e.y) < C * 6 && e.plan.home !== true) e.plan = { pts: [homePt(e)], i: 0, home: true };
  // attaque : la trace du joueur est proche
  if (!e.out && me.out && A.run.t > 10 && Math.random() < 0.006) { const t = nearestTrail(e, 1); if (t != null) e.plan = { pts: [{ x: (t % N + 0.5) * C, y: ((t / N | 0) + 0.5) * C }], i: 0 }; }
  const p = e.plan.pts[e.plan.i]; p.x = clamp(p.x, C, (N - 1) * C); p.y = clamp(p.y, C, (N - 1) * C);
  if (Math.hypot(p.x - e.x, p.y - e.y) < C * 0.6) e.plan.i++;
  return Math.atan2(p.y - e.y, p.x - e.x);
}
function homePt(e) { let best = null, bd = 1e9; for (let i = 0; i < N * N; i += 1) if (G.own[i] === e.id) { const x = (i % N + 0.5) * C, y = ((i / N | 0) + 0.5) * C, d = Math.hypot(x - e.x, y - e.y); if (d < bd) { bd = d; best = { x, y }; } } return best || { x: e.x, y: e.y }; }
function nearestTrail(e, id) { let best = null, bd = C * 10; for (let i = 0; i < N * N; i++) if (G.trail[i] === id) { const d = Math.hypot((i % N + 0.5) * C - e.x, ((i / N | 0) + 0.5) * C - e.y); if (d < bd) { bd = d; best = i; } } return best; }

function update(A, dt) {
  G.time -= dt; A.mid(Math.max(0, Math.ceil(G.time)), A.t().time); if (G.ents[0].out === false) A.run.score = Math.floor(pct(1));
  if (G.time <= 0) { A.run.score = Math.floor(pct(1)); A.finish(); return; }
  for (const e of G.ents) {
    if (e.dead) { if (!e.me) { e.dead -= dt; if (e.dead <= 0) respawn(e); } continue; }
    let want;
    if (e.me) { const d = A.dir(); want = d.on ? Math.atan2(d.y, d.x) : e.a; }
    else want = botThink(e);
    let da = want - e.a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
    e.a += clamp(da, -7 * dt, 7 * dt);
    e.x = clamp(e.x + Math.cos(e.a) * e.sp * dt, 1, N * C - 1); e.y = clamp(e.y + Math.sin(e.a) * e.sp * dt, 1, N * C - 1);
    const c = idx(e.x / C | 0, e.y / C | 0);
    if (c === e.cell) continue;
    e.cell = c; const recent = e.last.includes(c); e.last.push(c); if (e.last.length > 5) e.last.shift();
    const tr = G.trail[c];
    if (tr && tr !== e.id) { const v = G.ents.find(o => o.id === tr); if (v) kill(v, e); }
    if (tr === e.id && !recent && e.trailN > 2) { kill(e, null); continue; }
    if (G.own[c] === e.id) { if (e.out) { e.out = false; capture(e); if (!e.me) e.plan = null; } }
    else { e.out = true; G.trail[c] = e.id; e.trailN++; }
  }
}

function camera() { const me = G.ents[0], k = Math.min(A.W, A.H) / (C * 15); return { x: me.x, y: me.y, k }; }

function draw(A, cx) {
  const W = A.W, H = A.H;
  cx.fillStyle = '#5a8a3f'; cx.fillRect(-20, -20, W + 40, H + 40);
  if (!G) { // menu : petites flaques qui bougent
    for (let i = 0; i < 9; i++) { cx.fillStyle = ['#ffc8d8', '#c9a27a', '#d6b0ff', '#a8d8ff'][i % 4]; const x = (i * 137 % 100) / 100 * W, y = (i * 61 % 100) / 100 * H; cx.beginPath(); cx.arc(x, y, 50 + Math.sin(A.time + i) * 10, 0, 6.283); cx.fill(); Arcade.pig(cx, x, y, 18, { col: ['#ffa3c0', '#8a5a3a', '#b05aff', '#3fa9ff'][i % 4] }); }
    return;
  }
  const s = camera(), k = s.k, ox = W / 2 - s.x * k, oy = H / 2 - s.y * k, cs = C * k;
  // fond de la carte
  cx.fillStyle = '#7ab85a'; cx.fillRect(ox, oy, N * cs, N * cs);
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4; cx.strokeRect(ox, oy, N * cs, N * cs);
  const x0 = Math.max(0, Math.floor(-ox / cs)), y0 = Math.max(0, Math.floor(-oy / cs)), x1 = Math.min(N, Math.ceil((W - ox) / cs)), y1 = Math.min(N, Math.ceil((H - oy) / cs));
  const byId = {}; for (const e of G.ents) byId[e.id] = e;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = idx(x, y), o = G.own[i], t = G.trail[i];
    if (o) { cx.fillStyle = byId[o].terr; cx.fillRect(ox + x * cs, oy + y * cs, cs + 0.6, cs + 0.6); }
    if (t) { cx.fillStyle = byId[t].col; cx.globalAlpha = 0.9; cx.fillRect(ox + x * cs + cs * 0.15, oy + y * cs + cs * 0.15, cs * 0.7, cs * 0.7); cx.globalAlpha = 1; }
  }
  // cochons
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (const e of G.ents) {
    if (e.dead) continue;
    const X = ox + e.x * k, Y = oy + e.y * k;
    if (X < -60 || Y < -60 || X > W + 60 || Y > H + 60) continue;
    cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(X, Y + cs * 0.5, cs * 0.6, cs * 0.25, 0, 0, 6.283); cx.fill();
    Arcade.pig(cx, X, Y, cs * 0.6, { col: e.col, hat: e.hat, face: e.out ? 'angry' : 'happy', flip: Math.cos(e.a) < 0 });
    cx.font = `${Math.max(11, cs * 0.45)}px Nunito,sans-serif`; cx.fillStyle = '#fff'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3;
    cx.strokeText(e.name, X, Y - cs * 1.25); cx.fillText(e.name, X, Y - cs * 1.25);
  }
  // classement
  const rank = G.ents.map(e => ({ n: e.name, p: pct(e.id), col: e.col })).sort((a, b) => b.p - a.p);
  cx.textAlign = 'right'; cx.font = '13px Nunito,sans-serif';
  rank.forEach((r, i) => { cx.fillStyle = '#0006'; cx.fillRect(W - 128, 70 + i * 20, 120, 18); cx.fillStyle = r.col; cx.fillRect(W - 128, 70 + i * 20, 5, 18); cx.fillStyle = '#fff'; cx.fillText(`${r.n} ${r.p.toFixed(1)}%`, W - 12, 80 + i * 20); });
  A.FX.draw(cx);
}
})();
