// Mémoire de Groins : jeu de paires contre la montre. On retourne deux cartes ; deux cochons pareils s'en vont.
// Pièges au fil des niveaux : la carte boue (-3 s), et le cochon farceur qui échange deux cartes cachées après une erreur.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
// chaque cochon : couleur + accessoire (reconnaissable même sans les couleurs)
const PIGS = [
  ['#ffa3c0', '🎩'], ['#ffa3c0', '👑'], ['#ffa3c0', '🧢'], ['#ffa3c0', '🎀'], ['#8a5a3a', '🎩'], ['#8a5a3a', '🤠'],
  ['#5ad1ff', '🧢'], ['#5ad1ff', '❄️'], ['#ffd34f', '👑'], ['#ffd34f', '🌻'], ['#7ad36a', '🌵'], ['#7ad36a', '🍀'],
  ['#b07aff', '🎀'], ['#b07aff', '🔮'], ['#ff6b5a', '🍒'], ['#ff6b5a', '🎃'], ['#f4f4f4', '🎓'], ['#3a3a4a', '🕶️'],
];
let G = null;

const A = Arcade.create({
  id: 'groins',
  title: { fr: ['Mémoire', 'de Groins'], en: ['Snout', 'Memory'] },
  colors: { a: '#ff6b9a', b: '#5ad1ff', bg: '#2a1a3a' },
  revive: (A) => { G.time = 20; A.banner('+20 s'); },
  txt: {
    fr: { sub: 'Retourne les cartes et retrouve les paires de cochons avant la fin du chrono. Méfie-toi du cochon farceur !', tap: 'Touche deux cartes', lvl: 'Niveau',
      done: 'Bravo !', fast: 'MÉMOIRE D\'ÉLÉPHANT !', mud: 'Boue ! -3 s', prank: 'Le farceur a échangé 2 cartes !', combo: n => `Combo x${n}`, info: l => `Niveaux réussis : ${l}` },
    en: { sub: 'Flip the cards and match the pig pairs before time runs out. Watch out for the prankster pig!', tap: 'Tap two cards', lvl: 'Level',
      done: 'Well done!', fast: 'ELEPHANT MEMORY!', mud: 'Mud! -3 s', prank: 'The prankster swapped 2 cards!', combo: n => `Combo x${n}`, info: l => `Levels cleared: ${l}` },
  },
  ups: [
    { k: 'time', ic: '⏱️', base: 60, max: 5, name: { fr: 'Gros chrono', en: 'Big clock' }, desc: { fr: '+6 s au départ', en: '+6 s at start' } },
    { k: 'peek', ic: '👀', base: 90, max: 4, name: { fr: 'Coup d\'œil', en: 'Sneak peek' }, desc: { fr: 'Les cartes restent visibles plus longtemps au début', en: 'Cards stay visible longer at start' } },
    { k: 'bonus', ic: '⌛', base: 80, max: 4, name: { fr: 'Sablier', en: 'Hourglass' }, desc: { fr: '+1 s par niveau réussi', en: '+1 s per level cleared' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Tirelire', en: 'Piggy bank' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🟪', back: ['#b07aff', '#7a4ad0'], name: { fr: 'Dos violet', en: 'Purple back' } },
    { k: 'ferme', price: 300, ic: '🌾', back: ['#7ad36a', '#3a8a3a'], name: { fr: 'Dos de la ferme', en: 'Farm back' } },
    { k: 'or', price: 900, ic: '🟨', back: ['#ffd34f', '#d0a020'], name: { fr: 'Dos en or', en: 'Golden back' } },
    { k: 'nuit', price: 2000, ic: '🌙', back: ['#2a3a6a', '#0a1030'], name: { fr: 'Dos de minuit', en: 'Midnight back' } },
  ],
  start(A) { G = { lvl: 0, time: 40 + A.lv('time') * 6, shown: -1, combo: 0 }; next(A); A.hint(A.t().tap); G.tut = 1; },
  down(A, x, y) { tap(A, x, y); },
  update, draw,
  idle(A, dt) { if (!G) { G = { lvl: 3, combo: 0, open: [] }; Object.assign(G, build(3)); G.cards.forEach((c, i) => c.up = (i * 7) % 3 === 0 ? 1 : 0); } },
  menu(A) { G = null; },
  info: (A) => A.t().info(A.run ? A.run.score : 0),
});

// ---------- Niveaux ----------
function pairsFor(L) { return Math.min(12, 3 + L); }
function build(L) {
  const n = pairsFor(L), mud = L >= 3 ? 1 + (L >= 8 ? 1 : 0) : 0, tot = n * 2 + mud;
  const cols = tot <= 6 ? 3 : tot <= 12 ? 4 : 5, rows = Math.ceil(tot / cols);
  const ids = PIGS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, n), cards = [];
  for (const id of ids) cards.push({ id }, { id });
  for (let i = 0; i < mud; i++) cards.push({ id: -1 });
  for (let i = cards.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [cards[i], cards[j]] = [cards[j], cards[i]]; }
  cards.forEach(c => Object.assign(c, { up: 0, gone: false, flip: 0, wob: 0 }));
  return { cards, cols, rows, prank: L >= 5 };
}
function next(A) {
  G.lvl++; Object.assign(G, build(G.lvl)); G.open = []; G.win = 0; G.lt = 0; G.lock = 0; G.swap = null; G.seen = new Set();
  G.peek = Math.max(0.6, 2.2 - G.lvl * 0.12) + A.lv('peek') * 0.4; G.cards.forEach(c => c.up = 1);
  if (G.lvl > 1) A.banner(A.t().lvl + ' ' + G.lvl, null, 800);
}
// nombre de colonnes choisi selon le format de l'écran : celui qui donne les plus grandes cartes
function geo() {
  const top = 80, bot = A.H - 30, gap = 8, tot = G.cards.length;
  const fit = (cols) => { const rows = Math.ceil(tot / cols); return Math.min(96, (A.W - 20 - gap * (cols - 1)) / cols, ((bot - top - gap * (rows - 1)) / rows) / 1.25); };
  let cols = 3; for (let c = 2; c <= Math.min(tot, 10); c++) if (fit(c) > fit(cols) + 0.5) cols = c;
  const rows = Math.ceil(tot / cols), w = fit(cols);
  const h = w * 1.25, ox = (A.W - (w * cols + gap * (cols - 1))) / 2, oy = top + (bot - top - (h * rows + gap * (rows - 1))) / 2;
  return { w, h, gap, ox, oy, cols };
}
function cardPos(i) { const q = geo(), c = i % q.cols, r = i / q.cols | 0; return [q.ox + c * (q.w + q.gap) + q.w / 2, q.oy + r * (q.h + q.gap) + q.h / 2]; }
function tap(A, x, y) {
  if (G.win || G.peek > 0 || G.lock > 0) return;
  const q = geo();
  for (let i = 0; i < G.cards.length; i++) {
    const c = G.cards[i], [cx, cy] = cardPos(i);
    if (c.gone || c.up || Math.abs(x - cx) > q.w / 2 || Math.abs(y - cy) > q.h / 2) continue;
    if (G.tut) { G.tut = 0; A.hint(''); }
    c.up = 1; A.Snd.tap();
    if (c.id < 0) { // carte boue
      c.gone = true; G.time -= 3; A.Snd.splat(); A.FX.shake = 8; A.FX.burst(cx, cy, ['#6a3a18', '#8a5428'], 20, 300, 0.7, 6); A.FX.text(cx, cy - 30, A.t().mud, '#ffb0b0', 22);
      return;
    }
    G.open.push(i);
    if (G.open.length === 2) resolve(A);
    return;
  }
}
function resolve(A) {
  const [a, b] = G.open, ca = G.cards[a], cb = G.cards[b];
  if (ca.id === cb.id) {
    G.combo++; const g = 1 + A.lv('gold') * 0.2, coins = Math.round((1 + Math.min(4, G.combo - 1)) * g);
    A.run.coins += coins; G.open = []; A.Snd.oink(); A.Snd.coin();
    G.lock = 0.35;
    A.after(() => { if (!G || A.state !== 'play') return; ca.gone = cb.gone = true; for (const i of [a, b]) { const [x, y] = cardPos(i); A.FX.burst(x, y, [PIGS[ca.id][0], '#fff', '#ffe14f'], 12, 260, 0.6, 5); } check(A); }, 350);
    const [x, y] = cardPos(b); A.FX.text(x, y - 30, (G.combo > 1 ? A.t().combo(G.combo) + ' ' : '') + '+' + coins + ' 🪙', '#ffe14f', 18);
  } else {
    G.combo = 0; G.lock = 0.75; ca.wob = cb.wob = 0.3; A.Snd.tone('sawtooth', 220, 150, 0.15, 0.12);
    A.after(() => { if (!G || A.state !== 'play') return; ca.up = cb.up = 0; G.open = []; if (G.prank && Math.random() < 0.5) prank(A); }, 750);
  }
  G.seen.add(a); G.seen.add(b);
}
// le cochon farceur échange deux cartes cachées (dont au moins une déjà vue, sinon ça ne change rien)
function prank(A) {
  const hid = G.cards.map((c, i) => i).filter(i => !G.cards[i].gone && !G.cards[i].up), seen = hid.filter(i => G.seen.has(i));
  if (hid.length < 3 || !seen.length) return;
  const a = pick(seen); let b; do b = pick(hid); while (b === a);
  [G.cards[a], G.cards[b]] = [G.cards[b], G.cards[a]]; G.swap = { a, b, t: 0 }; G.lock = 0.6;
  A.Snd.whoosh(); A.toast(A.t().prank);
}
function check(A) {
  if (G.win || !G.cards.every(c => c.gone || c.id < 0)) return;
  const n = pairsFor(G.lvl), fast = G.lt < n * 3.2, g = 1 + A.lv('gold') * 0.2;
  const c = Math.round((2 + n / 2 + (fast ? 3 : 0)) * g), bonus = 4 + n * 0.8 + A.lv('bonus') + (fast ? 3 : 0);
  A.run.score++; A.run.coins += c; G.time += bonus; G.win = 1.1; A.Snd.win(); A.FX.shake = 5;
  A.FX.emo(A.W / 2, A.H / 2, '🐷', 10, 420, 1.1, 28);
  A.FX.text(A.W / 2, A.H / 2 - 30, (fast ? A.t().fast : A.t().done) + ' +' + Math.round(bonus) + ' s', fast ? '#ffe14f' : '#fff', fast ? 24 : 30);
  A.FX.text(A.W / 2, A.H / 2 + 6, '+' + c + ' 🪙', '#ffe14f', 20);
}

function update(A, dt) {
  for (const c of G.cards) { c.flip += ((c.up ? 1 : 0) - c.flip) * Math.min(1, dt * 14); if (c.wob > 0) c.wob -= dt; }
  if (G.swap) { G.swap.t += dt / 0.6; if (G.swap.t >= 1) G.swap = null; }
  if (G.lock > 0) G.lock -= dt;
  if (G.peek > 0) { G.peek -= dt; if (G.peek <= 0) { G.cards.forEach(c => c.up = 0); A.Snd.whoosh(); } }
  else if (G.win) { G.win -= dt; if (G.win <= 0) next(A); }
  else { G.time -= dt; G.lt += dt; }
  const s = Math.max(0, Math.ceil(G.time));
  if (s !== G.shown) { G.shown = s; A.mid(s + ' s', A.t().lvl + ' ' + G.lvl); if (s <= 5 && s > 0) A.Snd.tone('square', 880, 880, 0.05, 0.08); }
  if (G.time <= 0 && !G.win) { G.time = 0; A.die(); }
}

// ---------- Dessin ----------
function rr(cx, x, y, w, h, r) { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h); }
function draw(A, cx) {
  const W = A.W, H = A.H, gr = cx.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#2a1a3a'); gr.addColorStop(1, '#4a2a5a'); cx.fillStyle = gr; cx.fillRect(-20, -20, W + 40, H + 40);
  if (!G || !G.cards) return;
  const q = geo(), back = A.skin().back || ['#b07aff', '#7a4ad0'];
  G.cards.forEach((c, i) => {
    if (c.gone) return;
    let [x, y] = cardPos(i);
    if (G.swap && (i === G.swap.a || i === G.swap.b)) { // glisse depuis l'autre place
      const o = cardPos(i === G.swap.a ? G.swap.b : G.swap.a), k = G.swap.t, e = k * k * (3 - 2 * k);
      x = o[0] + (x - o[0]) * e; y = o[1] + (y - o[1]) * e - Math.sin(k * Math.PI) * 40;
    }
    if (c.wob > 0) x += Math.sin(c.wob * 60) * 4;
    const sx = Math.abs(Math.cos(c.flip * Math.PI)), face = c.flip > 0.5;
    cx.save(); cx.translate(x, y); cx.scale(Math.max(0.04, sx), 1);
    cx.fillStyle = '#00000044'; rr(cx, -q.w / 2 + 3, -q.h / 2 + 5, q.w, q.h, 12); cx.fill();
    cx.lineWidth = 3; cx.strokeStyle = '#4a2a14';
    if (face) {
      cx.fillStyle = G.open.includes(i) ? '#fff8c0' : '#fff4dd'; rr(cx, -q.w / 2, -q.h / 2, q.w, q.h, 12); cx.fill(); cx.stroke();
      if (c.id < 0) A.emoji(cx, '💩', 0, 0, q.w * 0.6);
      else A.pig(cx, 0, q.h * 0.08, q.w * 0.3, { col: PIGS[c.id][0], hat: PIGS[c.id][1], face: G.open.length === 2 && G.open.includes(i) && G.cards[G.open[0]].id !== G.cards[G.open[1]].id ? 'hurt' : 'happy' });
    } else {
      const g2 = cx.createLinearGradient(0, -q.h / 2, 0, q.h / 2); g2.addColorStop(0, back[0]); g2.addColorStop(1, back[1]);
      cx.fillStyle = g2; rr(cx, -q.w / 2, -q.h / 2, q.w, q.h, 12); cx.fill(); cx.stroke();
      cx.strokeStyle = '#ffffff66'; cx.lineWidth = 2; rr(cx, -q.w / 2 + 6, -q.h / 2 + 6, q.w - 12, q.h - 12, 8); cx.stroke();
      cx.fillStyle = '#ffffff55'; cx.beginPath(); cx.ellipse(0, 0, q.w * 0.22, q.w * 0.16, 0, 0, 6.283); cx.fill();
      cx.fillStyle = '#00000044'; cx.beginPath(); cx.ellipse(-q.w * 0.07, 0, q.w * 0.04, q.w * 0.06, 0, 0, 6.283); cx.ellipse(q.w * 0.07, 0, q.w * 0.04, q.w * 0.06, 0, 0, 6.283); cx.fill();
    }
    cx.restore();
  });
  if (G.peek > 0 && A.state === 'play') {
    cx.fillStyle = '#ffffffcc'; cx.fillRect(q.ox, 72, (W - 2 * q.ox) * clamp(G.peek / 3, 0, 1), 5);
  }
  if ((A.state === 'play' || A.state === 'pause') && G.time < 6 && !G.win) { cx.fillStyle = `rgba(255,60,60,${0.12 + Math.sin(A.time * 10) * 0.08})`; cx.fillRect(0, 0, W, H); }
  A.FX.draw(cx);
}
})();
