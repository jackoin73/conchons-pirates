// Barman Express : maintiens un robinet pour remplir le verre, relâche pile dans la zone, le verre file au client qui l'a commandé.
'use strict';
(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
// boissons : remplissage par seconde, zone parfaite [lo, hi], couleur, pourboire de base
const D = {
  beer: { ic: '🍺', speed: 0.55, lo: 0.8, hi: 0.94, col: '#ffb82a', tip: 3, foam: true },
  wine: { ic: '🍷', speed: 0.5, lo: 0.45, hi: 0.6, col: '#9a1a3a', tip: 4 },
  cock: { ic: '🍹', speed: 0.7, lo: 0.72, hi: 0.86, col: '#ff6b9a', tip: 5 },
  shot: { ic: '🥃', speed: 1.25, lo: 0.85, hi: 0.98, col: '#c87a2a', tip: 4 },
};
const KEYS = ['beer', 'wine', 'cock', 'shot'];
const FACES = ['🐷', '🐮', '🐔', '🐸', '🐻', '🦊', '🐵', '🐺', '🦁', '🐼', '🐨', '🦉'];
const G = { seats: [], pour: null, glass: null, combo: 0, served: 0, perfects: 0, spills: 0, spawn: 1, tipsy: 0, rush: 0, msgs: [], drunk: 0 };

const A = Arcade({
  id: 'barman', key: 'bm_save', title: ['Barman', 'Express'], titleEn: ['Bartender', 'Rush'], tiers: [2000, 8000, 20000], coinDiv: 40, giftDiv: 100,
  ups: [['hearts', '❤️', 120, 3], ['patience', '⏳', 90, 5], ['slow', '🚰', 110, 4], ['tips', '💰', 130, 5]],
  hearts: () => 3 + A.lv('hearts'),
  T: {
    fr: { sub: 'Le bar est blindé ! Maintiens le robinet, relâche dans la zone verte et sers avant que ça s’énerve.', tap: 'Maintiens un robinet, relâche dans la zone verte',
      over: 'Le bar ferme !', res: ['Viré dès le 1er soir…', 'Bon barman !', 'Mixologue de génie !', 'Légende du comptoir !'], unit: ' 💰',
      U: { hearts: ['Videur sympa', 'Un cœur de plus au départ'], patience: ['Happy hour', 'Les clients attendent plus longtemps'], slow: ['Tireuse précise', 'Le verre se remplit plus lentement'], tips: ['Sourire charmeur', 'Plus de pourboires'] },
      perfect: 'PARFAIT !', ok: 'Ça ira', low: 'Radin !', spill: 'Ça déborde !', nobody: 'Personne n’a commandé ça…', angry: 'Le client se casse !',
      sign: '🍻 LE COCHON QUI TOUSSE 🍻', rush: 'TOURNÉE GÉNÉRALE !', rushSub: 'Pourboires x2', tipsy: 'Le patron trinque !', tipsySub: 'x2… mais ça tangue',
      info: () => `Servis : ${G.served} · Parfaits : ${G.perfects} · Renversés : ${G.spills}` },
    en: { sub: 'The bar is packed! Hold a tap, release in the green zone and serve before they get angry.', tap: 'Hold a tap, release in the green zone',
      over: 'Closing time!', res: ['Fired on night one…', 'Good bartender!', 'Mixology genius!', 'Bar legend!'], unit: ' 💰',
      U: { hearts: ['Friendly bouncer', 'One more heart at start'], patience: ['Happy hour', 'Customers wait longer'], slow: ['Precise tap', 'Glass fills more slowly'], tips: ['Charming smile', 'Bigger tips'] },
      perfect: 'PERFECT!', ok: 'Good enough', low: 'Cheapskate!', spill: 'Overflow!', nobody: 'Nobody ordered that…', angry: 'Customer walks out!',
      sign: '🍻 THE COUGHING PIG 🍻', rush: 'ROUND ON THE HOUSE!', rushSub: 'Tips x2', tipsy: 'The boss drinks too!', tipsySub: 'x2… but it’s wobbly',
      info: () => `Served: ${G.served} · Perfect: ${G.perfects} · Spilled: ${G.spills}` },
  },
  gauge: () => ({ v: G.tipsy > 0 ? 1 : Math.min(8, G.combo) / 8, label: G.tipsy > 0 ? '🥴 x2' : 'Combo ' + G.combo, max: G.tipsy > 0 }),
  mid: () => G.rush > 0 ? '🔔 x2' : '',
  info: () => A.T().info(),
  newRun() { Object.assign(G, { seats: [], pour: null, glass: null, combo: 0, served: 0, perfects: 0, spills: 0, spawn: 1.2, tipsy: 0, rush: 0, msgs: [], drunk: 0 }); layout(); },
  revive() { for (const s of G.seats) if (s.c) s.c.pat = s.c.max; },
  step, draw,
  idle(dt) { if (A.state === 'menu' && !G.seats.length) layout(); },
  down(x, y) { const b = btnAt(x, y); if (b) startPour(b); },
  up() { endPour(); },
  key2(c, dn, rep) { const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(c); if (i < 0) return false; if (rep) return; dn ? startPour(KEYS[i]) : endPour(); },
});

function nSeats() { return A.W > A.H ? 5 : 3; }
function layout() { const n = nSeats(); if (G.seats.length !== n) { const old = G.seats; G.seats = []; for (let i = 0; i < n; i++) G.seats.push(old[i] || { c: null, wait: rnd(0.2, 1.5) * i }); } }
// En paysage, robinets un peu plus petits pour laisser de la place au comptoir
const btnRect = i => { const W = A.W, H = A.H, w = Math.min(110, W / 4.4, W > H ? H * 0.22 : 1e9), gap = (W - w * 4) / 5; return { x: gap + i * (w + gap), y: H - w * 1.05 - 14, w, h: w * 1.05 }; };
function btnAt(x, y) { for (let i = 0; i < 4; i++) { const r = btnRect(i); if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return KEYS[i]; } return null; }
// En paysage : clients plus bas pour que les cœurs du HUD (en haut à gauche) ne cachent pas la 1re commande,
// et verre posé sous le comptoir, juste au-dessus des robinets, pour ne plus recouvrir le client du milieu.
const LAND = () => A.W > A.H;
const seatX = i => A.W * (i + 0.5) / G.seats.length, seatY = () => LAND() ? Math.max(A.H * 0.36, 112 + 86 * A.K) : A.H * 0.38;
const glassPos = () => ({ x: A.W / 2, y: btnRect(0).y - (LAND() ? 8 : Math.min(120, A.H * 0.15)) });

function startPour(k) { if (G.pour || G.glass) return; G.pour = { k, lv: 0, sp: D[k].speed * (1 - A.lv('slow') * 0.07) * (1 + Math.min(0.5, A.R.t / 240)) }; A.Snd.hiss(0.2, 0.15, 1200); }
function endPour() {
  const p = G.pour; if (!p) return; G.pour = null;
  if (D[p.k].foam) p.lv += rnd(0.02, 0.07); // la mousse monte encore un peu
  const d = D[p.k], T = A.T(), gp = glassPos();
  if (p.lv > 1) { spill(); return; }
  const q = p.lv >= d.lo && p.lv <= d.hi ? 2 : p.lv >= d.lo - 0.12 && p.lv < d.lo ? 1 : p.lv > d.hi ? 1 : 0;
  // client qui a commandé cette boisson et qui attend depuis le plus longtemps
  let best = null; for (const s of G.seats) if (s.c && !s.c.got && s.c.want === p.k && (!best || s.c.pat < best.c.pat)) best = s;
  if (!best) { msg(T.nobody, gp.x, gp.y - 60, '#fff'); G.combo = 0; A.Snd.bad(); G.glass = { k: p.k, lv: p.lv, x: gp.x, y: gp.y, tx: -80, ty: gp.y, trash: true }; return; }
  best.c.got = true;
  G.glass = { k: p.k, lv: p.lv, x: gp.x, y: gp.y, tx: seatX(G.seats.indexOf(best)), ty: seatY() + 70 * A.K, seat: best, q };
}
function spill() { const gp = glassPos(), T = A.T(); G.spills++; G.combo = 0; A.fx(gp.x, gp.y - 40, 30, D.beer.col, 260, 0.8, 4); A.Snd.hiss(0.5, 0.6, 1500); msg(T.spill, gp.x, gp.y - 70, '#ff6b6b'); A.shake = 6; }
function msg(t, x, y, col) { G.msgs.push({ t, x, y, col, life: 1.1 }); }

function serve(gl) {
  const s = gl.seat, c = s.c, T = A.T(), d = D[gl.k];
  const mult = (G.rush > 0 ? 2 : 1) * (G.tipsy > 0 ? 2 : 1) * (1 + A.lv('tips') * 0.15);
  const pat = c.pat / c.max, tip = Math.round((d.tip * [0.3, 1, 2.2][gl.q] + pat * 3 + Math.min(10, G.combo) * 0.5) * mult * 10);
  A.R.score += tip; A.R.coins += gl.q === 2 ? 2 : gl.q; G.served++;
  if (gl.q === 2) { G.perfects++; G.combo++; msg(T.perfect + ' +' + tip, gl.tx, gl.ty - 120 * A.K, '#5ad16a'); A.Snd.fanfare(); A.fx(gl.tx, gl.ty - 40, 14, '#ffd23f', 220, 0.6, 4); }
  else if (gl.q === 1) { G.combo = Math.max(0, G.combo - 1); msg(T.ok + ' +' + tip, gl.tx, gl.ty - 120 * A.K, '#ffcf3f'); A.Snd.coin(); }
  else { G.combo = 0; msg(T.low + ' +' + tip, gl.tx, gl.ty - 120 * A.K, '#ff6b6b'); A.Snd.oink(); }
  c.leave = 0.6; c.happy = gl.q; A.Snd.glug();
  if (G.combo > 0 && G.combo % 8 === 0 && G.tipsy <= 0) { G.tipsy = 9; G.drunk++; A.banner(T.tipsy, T.tipsySub); Portal.happy(); }
}

function newCustomer(s) {
  const t = A.R.t, pool = t < 15 ? ['beer', 'wine'] : t < 35 ? ['beer', 'wine', 'shot'] : KEYS;
  const max = Math.max(5.5, 14 - t / 12) * (1 + A.lv('patience') * 0.12);
  s.c = { face: FACES[Math.random() * FACES.length | 0], want: G.rush > 0 ? 'beer' : pool[Math.random() * pool.length | 0], pat: max, max, in: 0, got: false, leave: 0 };
}

function step(dt) {
  layout();
  const T = A.T();
  if (G.pour) { G.pour.lv += G.pour.sp * dt * (G.pour.lv > 0.6 && D[G.pour.k].foam ? 1.15 : 1); if (G.pour.lv > 1.08) { G.pour = null; spill(); } }
  if (G.tipsy > 0) G.tipsy -= dt;
  if (G.rush > 0) G.rush -= dt;
  if (G.rush <= 0 && Math.random() < dt / 45 && A.R.t > 20) { G.rush = 10; A.banner(T.rush, T.rushSub); A.Snd.fanfare(); for (const s of G.seats) if (s.c && !s.c.got) s.c.want = 'beer'; }
  for (const s of G.seats) {
    const c = s.c;
    if (!c) { s.wait -= dt * (G.rush > 0 ? 3 : 1); if (s.wait <= 0) newCustomer(s); continue; }
    c.in = Math.min(1, c.in + dt * 3);
    if (c.leave > 0) { c.leave -= dt; if (c.leave <= 0) { s.c = null; s.wait = rnd(0.6, 2.6) * Math.max(0.35, 1 - A.R.t / 150); } continue; }
    if (!c.got) { c.pat -= dt; if (c.pat <= 0) { c.leave = 0.6; c.happy = -1; G.combo = 0; msg(T.angry, seatX(G.seats.indexOf(s)), seatY() - 60 * A.K, '#ff6b6b'); A.R.inv = 0; A.hurt(); } }
  }
  const gl = G.glass;
  if (gl) {
    const k = Math.min(1, dt * 7); gl.x += (gl.tx - gl.x) * k; gl.y += (gl.ty - gl.y) * k;
    if (Math.hypot(gl.tx - gl.x, gl.ty - gl.y) < 8) { if (!gl.trash && gl.seat.c) serve(gl); G.glass = null; }
  }
  for (const m of G.msgs) { m.life -= dt; m.y -= 40 * dt; } G.msgs = G.msgs.filter(m => m.life > 0);
}

// ---------- Rendu ----------
function drawGlass(k, lv, x, y, s, zone) {
  const { cx } = A, d = D[k]; cx.save(); cx.translate(x, y); cx.scale(s, s); cx.lineWidth = 3; cx.strokeStyle = '#2a1610';
  // forme du verre : [demi-largeur bas, demi-largeur haut, hauteur, y du bas]
  const S = { beer: [22, 24, 70, 0], wine: [6, 26, 40, -30], cock: [2, 34, 38, -34], shot: [14, 16, 30, 0] }[k];
  const [b, tp, h, y0] = S, path = () => { cx.beginPath(); cx.moveTo(-b, y0); cx.lineTo(-tp, y0 - h); cx.lineTo(tp, y0 - h); cx.lineTo(b, y0); cx.closePath(); };
  cx.fillStyle = '#ffffff30'; path(); cx.fill();
  if (zone) { cx.save(); path(); cx.clip(); cx.fillStyle = '#5ad16a66'; cx.fillRect(-40, y0 - h * d.hi, 80, h * (d.hi - d.lo)); cx.restore(); }
  cx.save(); path(); cx.clip(); const L = Math.min(1, lv); cx.fillStyle = d.col; cx.fillRect(-40, y0 - h * L, 80, h * L + 1);
  if (d.foam && lv > 0.05) { cx.fillStyle = '#fff8e0'; cx.fillRect(-40, y0 - h * L - 2, 80, Math.min(10, h * L * 0.25)); }
  cx.restore(); path(); cx.stroke();
  if (k === 'beer') { cx.beginPath(); cx.arc(26, y0 - h * 0.5, 12, -1.4, 1.4); cx.stroke(); }
  if (k === 'wine' || k === 'cock') { cx.beginPath(); cx.moveTo(0, y0); cx.lineTo(0, 0); cx.moveTo(-14, 0); cx.lineTo(14, 0); cx.stroke(); }
  if (k === 'cock' && lv > 0.3) { cx.font = '18px serif'; cx.fillText('🍋', 16, y0 - h - 2); }
  if (zone) { cx.strokeStyle = '#5ad16a'; cx.lineWidth = 2; cx.setLineDash([4, 3]); for (const z of [d.lo, d.hi]) { cx.beginPath(); cx.moveTo(-42, y0 - h * z); cx.lineTo(42, y0 - h * z); cx.stroke(); } cx.setLineDash([]); }
  cx.restore();
}
function scene() {
  const { cx, W, H, K } = A;
  // mur et étagères
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a2a1a'); g.addColorStop(1, '#2a1610'); cx.fillStyle = g; cx.fillRect(-40, -40, W + 80, H + 80);
  cx.fillStyle = '#3a1c10'; for (let y = 100; y < H * 0.25; y += 52) { cx.fillRect(0, y, W, 8); for (let x = 14; x < W; x += 34) { cx.fillStyle = ['#3a7a3a', '#9a1a3a', '#c87a2a', '#3a5a9a'][(x / 34 + y) % 4 | 0]; cx.fillRect(x, y - 30, 12, 30); cx.fillRect(x + 3, y - 40, 6, 10); } cx.fillStyle = '#3a1c10'; }
  const sy = seatY() - 112 * K; if (sy > 118) { cx.fillStyle = '#2a1610'; cx.fillRect(W / 2 - 150 * K, sy - 22 * K, 300 * K, 32 * K); cx.font = `${19 * K}px 'Lilita One', cursive`; cx.textAlign = 'center'; cx.fillStyle = G.rush > 0 ? `hsl(${A.t * 300 % 360},90%,60%)` : '#ff6b9a'; cx.fillText(A.T().sign, W / 2, sy); }
  // clients
  for (let i = 0; i < G.seats.length; i++) {
    const s = G.seats[i], x = seatX(i), y = seatY();
    cx.fillStyle = '#6a3a1a'; cx.fillRect(x - 3, y + 30 * K, 6, 50 * K); cx.fillStyle = '#8a4a2a'; cx.beginPath(); cx.ellipse(x, y + 30 * K, 22 * K, 6 * K, 0, 0, 6.283); cx.fill();
    const c = s.c; if (!c) continue;
    const off = c.leave > 0 ? (0.6 - c.leave) * 300 * (c.happy < 0 ? -1 : 1) : (1 - c.in) * -200;
    cx.save(); cx.translate(x + off, y + Math.sin(A.t * 3 + i) * 3);
    cx.font = `${54 * K}px serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(c.face, 0, 0);
    if (c.leave > 0) { cx.font = `${26 * K}px serif`; cx.fillText(c.happy < 0 ? '🤬' : c.happy === 2 ? '😍' : c.happy === 1 ? '🙂' : '😒', 26 * K, -30 * K); }
    else if (!c.got) {
      // bulle de commande + patience
      const bx = 0, by = -62 * K, p = c.pat / c.max;
      cx.fillStyle = '#fff'; cx.strokeStyle = '#2a1610'; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(bx - 28 * K, by - 24 * K, 56 * K, 44 * K, 12 * K); cx.fill(); cx.stroke();
      cx.font = `${28 * K}px serif`; cx.fillText(D[c.want].ic, bx, by - 2 * K);
      cx.fillStyle = '#0004'; cx.fillRect(bx - 24 * K, by + 12 * K, 48 * K, 6 * K);
      cx.fillStyle = p > 0.5 ? '#5ad16a' : p > 0.25 ? '#ffcf3f' : '#e8303a'; cx.fillRect(bx - 24 * K, by + 12 * K, 48 * K * p, 6 * K);
      if (p < 0.25) { cx.font = `${20 * K}px serif`; cx.fillText('💢', 26 * K, -20 * K + Math.sin(A.t * 20) * 2); }
    }
    cx.restore();
  }
  // comptoir
  const cy = seatY() + 60 * K; cx.fillStyle = '#8a4a2a'; cx.fillRect(-40, cy, W + 80, 16 * K); cx.fillStyle = '#5a2a14'; cx.fillRect(-40, cy + 16 * K, W + 80, H);
  cx.fillStyle = '#a0603a'; cx.fillRect(-40, cy, W + 80, 4 * K);
  // barman (cochon) derrière le verre
  const gp = glassPos();
  cx.font = `${90 * K}px serif`; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.fillText('🐷', gp.x - 90 * K, gp.y + 10 * K);
  cx.font = `${30 * K}px serif`; cx.fillText(G.tipsy > 0 ? '🥴' : '🎀', gp.x - 90 * K, gp.y - 70 * K);
  // verre en cours
  if (G.pour) {
    drawGlass(G.pour.k, G.pour.lv, gp.x, gp.y, K * 1.6, true);
    cx.fillStyle = D[G.pour.k].col; cx.fillRect(gp.x - 4, gp.y - 160 * K, 8, 100 * K); // jet
  } else if (!G.glass) { cx.globalAlpha = 0.25; drawGlass('beer', 0, gp.x, gp.y, K * 1.6, false); cx.globalAlpha = 1; }
  if (G.glass) drawGlass(G.glass.k, G.glass.lv, G.glass.x, G.glass.y, K * 1.1, false);
  // robinets
  for (let i = 0; i < 4; i++) {
    const r = btnRect(i), k = KEYS[i], on = G.pour && G.pour.k === k;
    cx.fillStyle = on ? '#ffcf3f' : '#fff4dd'; cx.strokeStyle = '#2a1610'; cx.lineWidth = 4;
    cx.beginPath(); cx.roundRect(r.x, r.y + (on ? 4 : 0), r.w, r.h, 18); cx.fill(); cx.stroke();
    cx.font = `${r.w * 0.5}px serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(D[k].ic, r.x + r.w / 2, r.y + r.h * 0.45 + (on ? 4 : 0));
    cx.font = `900 ${r.w * 0.14}px Nunito`; cx.fillStyle = '#7a4a24'; cx.fillText(i + 1, r.x + r.w / 2, r.y + r.h * 0.86);
  }
  // messages
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = `${24 * K}px 'Lilita One', cursive`; cx.lineWidth = 4; cx.strokeStyle = '#2a1610';
  for (const m of G.msgs) { cx.globalAlpha = Math.min(1, m.life * 2); const hw = cx.measureText(m.t).width / 2 + 8, mx = Math.max(hw, Math.min(W - hw, m.x)); cx.strokeText(m.t, mx, m.y); cx.fillStyle = m.col; cx.fillText(m.t, mx, m.y); }
  cx.globalAlpha = 1; cx.textBaseline = 'alphabetic';
}
function draw() {
  const { cx, W, H } = A;
  const w = G.tipsy > 0 ? Math.min(1, G.tipsy) * (0.6 + G.drunk * 0.2) : 0;
  if (w > 0) { cx.translate(W / 2, H / 2); cx.rotate(Math.sin(A.t * 1.4) * 0.05 * w); cx.translate(-W / 2 + Math.sin(A.t * 2) * 10 * w, -H / 2); }
  scene();
  A.drawParts();
  A.cv.style.filter = G.rush > 0 ? 'saturate(1.4)' : '';
}
window.__barman = G;
})();
