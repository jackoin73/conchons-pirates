// Défense de la Porcherie : place des tours autour du chemin, vague après vague, pour protéger les cochons.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const PATH = [[0.18, -0.06], [0.18, 0.22], [0.82, 0.22], [0.82, 0.46], [0.18, 0.46], [0.18, 0.7], [0.8, 0.7], [0.8, 0.98]];
const PADS = [[0.38, 0.11], [0.62, 0.11], [0.07, 0.34], [0.5, 0.34], [0.93, 0.34], [0.36, 0.58], [0.64, 0.58], [0.07, 0.84], [0.5, 0.82], [0.93, 0.6], [0.64, 0.92], [0.34, 0.92]];
const TOWERS = {
  corn: { ic: '🌽', name: { fr: 'Lance-maïs', en: 'Corn shooter' }, desc: { fr: 'Tire vite sur un ennemi', en: 'Fast single-target shots' }, cost: 50, rng: 0.24, rate: 0.45, dmg: 6, col: '#ffd34f' },
  mud: { ic: '💩', name: { fr: 'Catapulte à boue', en: 'Mud catapult' }, desc: { fr: 'Éclabousse une zone', en: 'Splashes an area' }, cost: 80, rng: 0.3, rate: 1.4, dmg: 12, splash: 0.08, col: '#8a5a3a' },
  ice: { ic: '🧊', name: { fr: 'Glacière', en: 'Ice box' }, desc: { fr: 'Ralentit tout autour', en: 'Slows everything nearby' }, cost: 60, rng: 0.18, rate: 0.6, dmg: 2, slow: 0.5, col: '#9ad8ff' },
  bee: { ic: '🐝', name: { fr: 'Ruche', en: 'Beehive' }, desc: { fr: 'Abeilles très rapides, faibles', en: 'Very fast, weak bees' }, cost: 110, rng: 0.22, rate: 0.12, dmg: 2.2, col: '#ffb03f' },
};
const FOES = {
  wolf: { ch: '🐺', hp: 20, sp: 0.22, gold: 6, r: 0.035 },
  fox: { ch: '🦊', hp: 12, sp: 0.36, gold: 5, r: 0.03 },
  bear: { ch: '🐻', hp: 70, sp: 0.14, gold: 14, r: 0.045 },
  boss: { ch: '🧑‍🍳', hp: 380, sp: 0.11, gold: 60, r: 0.06 },
};
let G = null; window.__G = () => G;
const A = Arcade.create({
  id: 'porcherie',
  title: { fr: ['Défense de la', 'Porcherie'], en: ['Pigsty', 'Defense'] },
  colors: { a: '#5ab04a', b: '#ffd34f', bg: '#5aa83f' },
  revive: (A) => { G.lives = 10; G.foes = []; G.queue = []; G.lost = false; A.hint(''); },
  txt: {
    fr: { build: 'Construire une tour', sub: 'Place des tours, protège les cochons de la porcherie !', tap: 'Touche un rond pour construire une tour', wave: 'Vague', next: 'Prochaine vague…', boss: 'LE BOUCHER ARRIVE !', up: 'Améliorer', sell: 'Vendre', cancel: 'Annuler', poor: 'Pas assez de glands !',
      lvl: 'niveau', info: w => `Vagues tenues : ${w}` },
    en: { build: 'Build a tower', sub: 'Build towers, protect the pigs in the pigsty!', tap: 'Tap a circle to build a tower', wave: 'Wave', next: 'Next wave…', boss: 'THE BUTCHER IS COMING!', up: 'Upgrade', sell: 'Sell', cancel: 'Cancel', poor: 'Not enough acorns!',
      lvl: 'level', info: w => `Waves held: ${w}` },
  },
  ups: [
    { k: 'acorn', ic: '🌰', base: 60, max: 5, name: { fr: 'Réserve de glands', en: 'Acorn stash' }, desc: { fr: '+30 glands au départ', en: '+30 acorns at start' } },
    { k: 'barn', ic: '🏚️', base: 70, max: 5, name: { fr: 'Porcherie solide', en: 'Sturdy pigsty' }, desc: { fr: '+4 cochons à protéger', en: '+4 pigs to protect' } },
    { k: 'dmg', ic: '💪', base: 100, max: 5, name: { fr: 'Munitions bio', en: 'Organic ammo' }, desc: { fr: '+10 % de dégâts des tours', en: '+10% tower damage' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', name: { fr: 'Fermier', en: 'Farmer' }, hat: '👒' },
    { k: 'army', price: 300, ic: '🪖', hat: '🪖', name: { fr: 'Sergent', en: 'Sergeant' } },
    { k: 'crown', price: 800, ic: '👑', hat: '👑', name: { fr: 'Roi de la ferme', en: 'Farm king' } },
    { k: 'wizard', price: 1500, ic: '🧙', hat: '🧙', name: { fr: 'Sorcier', en: 'Wizard' } },
    { k: 'cowboy', price: 3000, ic: '🤠', hat: '🤠', name: { fr: 'Shérif', en: 'Sheriff' } },
    { k: 'gold', price: 6000, ic: '🥇', hat: '🎩', col: '#ffd34f', name: { fr: 'Baron doré', en: 'Golden baron' } },
  ],
  start(A) {
    G = { acorns: 120 + A.lv('acorn') * 30, lives: 15 + A.lv('barn') * 4, wave: 0, held: 0, foes: [], shots: [], towers: PADS.map(() => null), queue: [], qt: 0, waveT: 4, t: 0 };
    A.hint(A.t().tap); setTimeout(() => A.hint(''), 3000);
  },
  down(A, x, y) { tapPad(A, x, y); },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.held : 0),
  bonusCoins: (A) => Math.round(G.held * 4 * (1 + A.lv('gold') * 0.2)),
  fmtScore: s => String(s),
});

function geo() {
  const W = A.W, H = A.H, top = 72, bot = 14;
  const fh = H - top - bot, fw = Math.min(W - 8, fh * (W > H ? 1.4 : 0.72)), fx = (W - fw) / 2;
  return { fx, fy: top, fw, fh, s: Math.min(fw, fh) };
}
const P = (nx, ny) => { const g = geo(); return { x: g.fx + nx * g.fw, y: g.fy + ny * g.fh }; };
// longueurs du chemin en coordonnées écran
function pathPts() { return PATH.map(([x, y]) => P(x, y)); }
function posAt(d) {
  const pts = pathPts(); let acc = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b.x - a.x, b.y - a.y); if (acc + l >= d) { const t = (d - acc) / l; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, end: false }; } acc += l; }
  const l = pts[pts.length - 1]; return { x: l.x, y: l.y, end: true };
}
function pathLen() { const pts = pathPts(); let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return s; }

function startWave(A) {
  G.wave++; const w = G.wave, n = 6 + w * 2, hpk = 1 + (w - 1) * 0.28 + Math.max(0, w - 10) * 0.15;
  const list = [];
  for (let i = 0; i < n; i++) { const r = Math.random(); list.push(w > 2 && r < 0.25 ? 'fox' : w > 4 && r < 0.38 ? 'bear' : 'wolf'); }
  if (w % 5 === 0) { list.push('boss'); A.banner(A.t().boss); A.Snd.boom(); } else A.banner(A.t().wave + ' ' + w);
  G.queue = list.map(k => ({ k, hpk })); G.qt = 0;
}
function spawnFoe(q) { const f = FOES[q.k]; G.foes.push({ k: q.k, ch: f.ch, hp: f.hp * q.hpk, max: f.hp * q.hpk, sp: f.sp, d: 0, slow: 0, gold: f.gold, r: f.r }); }

function tapPad(A, x, y) {
  const g = geo();
  const i = PADS.findIndex(([px, py]) => { const p = P(px, py); return Math.hypot(p.x - x, p.y - y) < g.s * 0.07; });
  if (i < 0) return;
  A.Snd.tap();
  const t = G.towers[i], T = A.t();
  if (!t) {
    setTimeout(() => { const c = document.querySelector('#cTitle'); if (c) c.textContent = A.t().build; });
    A.choose(Object.entries(TOWERS).map(([k, d]) => ({ ic: d.ic, name: `${A.nm(d.name)} · 🌰 ${d.cost}`, desc: A.nm(d.desc), k })).concat([{ ic: '↩️', name: T.cancel, k: null }]), o => {
      if (!o.k) return; const d = TOWERS[o.k];
      if (G.acorns < d.cost) { A.toast(T.poor); return; }
      G.acorns -= d.cost; G.towers[i] = { k: o.k, lv: 1, cd: 0, spent: d.cost }; A.Snd.buy();
    });
  } else {
    const d = TOWERS[t.k], uc = Math.round(d.cost * (0.8 + t.lv * 0.6));
    const opts = [];
    if (t.lv < 3) opts.push({ ic: '⬆️', name: `${T.up} (${T.lvl} ${t.lv + 1}) · 🌰 ${uc}`, desc: A.nm(d.name), k: 'up' });
    opts.push({ ic: '💰', name: `${T.sell} · +🌰 ${Math.round(t.spent * 0.6)}`, desc: '', k: 'sell' }, { ic: '↩️', name: T.cancel, k: null });
    setTimeout(() => { const c = document.querySelector('#cTitle'); if (c) c.textContent = A.nm(d.name); });
    A.choose(opts, o => {
      if (o.k === 'up') { if (G.acorns < uc) { A.toast(T.poor); return; } G.acorns -= uc; t.lv++; t.spent += uc; A.Snd.up(); }
      else if (o.k === 'sell') { G.acorns += Math.round(t.spent * 0.6); G.towers[i] = null; A.Snd.coin(); }
    });
  }
}

function update(A, dt) {
  G.t += dt; const g = geo(), L = pathLen();
  // vagues
  if (!G.queue.length && !G.foes.length) {
    if (G.wave > G.held) { G.held = G.wave; A.run.score = G.held; G.acorns += 20 + G.wave * 3; if (G.wave % 5 === 0) A.Portal?.happy?.(); }
    G.waveT -= dt; A.hint(G.waveT < 3 && G.wave ? A.t().next : '');
    if (G.waveT <= 0) { G.waveT = 5; A.hint(''); startWave(A); }
  }
  G.qt -= dt;
  if (G.queue.length && G.qt <= 0) { spawnFoe(G.queue.shift()); G.qt = Math.max(0.35, 0.9 - G.wave * 0.03); }
  // ennemis
  for (const f of G.foes) {
    const sp = f.sp * g.s * (f.slow > 0 ? 0.5 : 1); f.slow -= dt; f.d += sp * dt;
    if (f.d >= L) { f.dead = true; G.lives -= f.k === 'boss' ? 5 : 1; A.Snd.oink(); A.FX.shake = 6; const p = posAt(L); A.FX.emo(p.x, p.y, '🐷', 2, 250, 0.9, 22); }
  }
  // tours
  const dm = 1 + A.lv('dmg') * 0.1;
  G.towers.forEach((t, i) => {
    if (!t) return; const d = TOWERS[t.k], p = P(...PADS[i]), rng = d.rng * g.s * (1 + (t.lv - 1) * 0.12);
    t.cd -= dt; if (t.cd > 0) return;
    const inR = G.foes.filter(f => !f.dead && (() => { const q = posAt(f.d); return Math.hypot(q.x - p.x, q.y - p.y) < rng; })());
    if (!inR.length) return;
    t.cd = d.rate / (1 + (t.lv - 1) * 0.25);
    const dmg = d.dmg * dm * (1 + (t.lv - 1) * 0.6);
    if (t.k === 'ice') { for (const f of inR) { f.slow = 1.2; hurt(A, f, dmg); } t.flash = 0.2; A.Snd.tone('sine', 1200, 900, 0.05, 0.03); return; }
    const tgt = inR.reduce((a, b) => (b.d > a.d ? b : a));
    G.shots.push({ x: p.x, y: p.y, tgt, dmg, k: t.k, sp: t.k === 'mud' ? g.s * 0.9 : g.s * 2.2, splash: d.splash ? d.splash * g.s : 0, col: d.col });
    if (t.k !== 'bee') A.Snd.tone('square', t.k === 'mud' ? 180 : 600, 300, 0.04, 0.04);
  });
  // projectiles
  for (const s of G.shots) {
    if (s.tgt.dead && !s.tx) { s.tx = posAt(s.tgt.d).x; s.ty = posAt(s.tgt.d).y; }
    const q = s.tx != null ? { x: s.tx, y: s.ty } : posAt(s.tgt.d), dx = q.x - s.x, dy = q.y - s.y, d = Math.hypot(dx, dy);
    if (d < s.sp * dt + 4) {
      s.done = true;
      if (s.splash) { A.FX.burst(q.x, q.y, ['#8a5a3a', '#6a4a2a'], 10, 150, 0.4, 5, 300); A.Snd.splat(); for (const f of G.foes) { if (f.dead) continue; const p = posAt(f.d); if (Math.hypot(p.x - q.x, p.y - q.y) < s.splash) hurt(A, f, s.dmg); } }
      else if (!s.tgt.dead) hurt(A, s.tgt, s.dmg);
    } else { s.x += dx / d * s.sp * dt; s.y += dy / d * s.sp * dt; }
  }
  G.shots = G.shots.filter(s => !s.done);
  G.foes = G.foes.filter(f => !f.dead);
  A.mid('🌰 ' + G.acorns, '🐷 ' + Math.max(0, G.lives) + ' · ' + A.t().wave + ' ' + G.wave);
  if (G.lives <= 0 && !G.lost) { G.lost = true; A.Snd.lose(); setTimeout(() => A.die(), 500); }
}
function hurt(A, f, dmg) {
  if (f.dead) return; f.hp -= dmg; f.hit = 0.1;
  if (f.hp <= 0) { f.dead = true; G.acorns += f.gold; const p = posAt(f.d); A.FX.text(p.x, p.y - 14, '+' + f.gold + '🌰', '#ffe14f', 16); A.FX.burst(p.x, p.y, ['#fff', '#aaa'], 8, 140, 0.4, 4, 200); if (f.k === 'boss') { A.run.coins += 10; A.Snd.win(); } }
}

function draw(A, cx) {
  const W = A.W, H = A.H, g = geo();
  cx.fillStyle = '#4a9a3a'; cx.fillRect(-20, -20, W + 40, H + 40);
  cx.fillStyle = '#5aa83f'; cx.fillRect(g.fx, g.fy, g.fw, g.fh);
  for (let i = 0; i < 30; i++) Arcade.emoji(cx, i % 3 ? '🌿' : '🌼', g.fx + ((i * 137) % 100) / 100 * g.fw, g.fy + ((i * 61) % 100) / 100 * g.fh, g.s * 0.04, 0, 0.5);
  // chemin
  const pts = pathPts(); cx.lineCap = 'round'; cx.lineJoin = 'round';
  cx.strokeStyle = '#a8865a'; cx.lineWidth = g.s * 0.1; cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y)); cx.stroke();
  cx.strokeStyle = '#c8a87a'; cx.lineWidth = g.s * 0.075; cx.stroke();
  // porcherie
  const end = pts[pts.length - 1]; Arcade.emoji(cx, '🏚️', end.x, end.y - g.s * 0.03, g.s * 0.12);
  if (!G) { for (let i = 0; i < 4; i++) { const p = posAt((A.time * 50 + i * 120) % pathLen()); Arcade.emoji(cx, '🐺', p.x, p.y, g.s * 0.07); } return; }
  // emplacements et tours
  G.towers.forEach((t, i) => {
    const p = P(...PADS[i]), R = g.s * 0.055;
    if (!t) { cx.fillStyle = '#ffffff55'; cx.strokeStyle = '#ffffffaa'; cx.lineWidth = 2; cx.setLineDash([4, 4]); cx.beginPath(); cx.arc(p.x, p.y, R, 0, 6.283); cx.fill(); cx.stroke(); cx.setLineDash([]); cx.fillStyle = '#fff'; cx.font = `${R}px Nunito,sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('+', p.x, p.y + 1); return; }
    const d = TOWERS[t.k];
    if (t.k === 'ice' && t.flash > 0) { t.flash -= 1 / 60; cx.fillStyle = '#9ad8ff44'; cx.beginPath(); cx.arc(p.x, p.y, d.rng * g.s * (1 + (t.lv - 1) * 0.12), 0, 6.283); cx.fill(); }
    cx.fillStyle = '#7a5a3a'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3; cx.beginPath(); cx.arc(p.x, p.y, R, 0, 6.283); cx.fill(); cx.stroke();
    Arcade.emoji(cx, d.ic, p.x, p.y - 2, R * 1.4);
    for (let k = 0; k < t.lv; k++) { cx.fillStyle = '#ffd34f'; cx.beginPath(); cx.arc(p.x - R * 0.5 + k * R * 0.5, p.y + R * 0.95, R * 0.17, 0, 6.283); cx.fill(); }
  });
  // ennemis
  for (const f of G.foes) {
    const p = posAt(f.d), sz = f.r * g.s * 2.2;
    Arcade.emoji(cx, f.ch, p.x, p.y + Math.sin(G.t * 12 + f.d) * 2, sz, 0, 1, true);
    if (f.slow > 0) Arcade.emoji(cx, '❄️', p.x + sz * 0.4, p.y - sz * 0.4, sz * 0.4);
    cx.fillStyle = '#0008'; cx.fillRect(p.x - sz * 0.45, p.y - sz * 0.7, sz * 0.9, 4); cx.fillStyle = '#5ad16a'; cx.fillRect(p.x - sz * 0.45, p.y - sz * 0.7, sz * 0.9 * clamp(f.hp / f.max, 0, 1), 4);
  }
  for (const s of G.shots) { if (s.k === 'bee') Arcade.emoji(cx, '🐝', s.x, s.y, g.s * 0.035); else { cx.fillStyle = s.col; cx.beginPath(); cx.arc(s.x, s.y, s.splash ? g.s * 0.018 : g.s * 0.011, 0, 6.283); cx.fill(); } }
  // le fermier
  const sk = A.skin(); Arcade.pig(cx, end.x - g.s * 0.12, end.y - g.s * 0.02, g.s * 0.04, { hat: sk.hat, col: sk.col, face: G.lives < 5 ? 'hurt' : 'happy' });
  A.FX.draw(cx);
}
})();
