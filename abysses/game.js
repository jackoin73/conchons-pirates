// Fusion des Abysses : on lâche des cochons des mers dans l'aquarium, deux pareils fusionnent en un plus gros… jusqu'au Kraken-cochon.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
const TW = 360, TH = 620, LINE = 110, DROPY = 52; // aquarium en unités du monde
let S = 1, OX = 0, OY = 0, LAND = false; // échelle et origine de l'aquarium à l'écran
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  LAND = W > H * 1.2;
  // Portrait : HUD en haut, pouvoirs + chaîne d'évolution en bas.
  // Paysage : l'aquarium prend toute la hauteur (le HUD reste dans les coins),
  // la chaîne d'évolution passe en colonne à gauche et les pouvoirs en colonne à droite.
  const top = LAND ? 8 : 66, bottom = LAND ? 8 : 84 + 34;
  S = Math.min((W - (LAND ? 260 : 16)) / TW, (H - top - bottom) / TH);
  OX = (W - TW * S) / 2; OY = top + (H - top - bottom - TH * S) / 2;
  document.body.classList.toggle('land', LAND);
  // L'aide « Glisse et lâche » se place dans la zone libre à gauche en paysage
  const h = $('#hint');
  if (h) { h.style.left = LAND ? Math.max(60, (OX - 50) / 2) + 'px' : ''; h.style.bottom = LAND ? '42%' : ''; h.style.maxWidth = LAND ? Math.max(110, OX - 70) + 'px' : ''; }
}
addEventListener('resize', resize); resize();

// ---------- Créatures ----------
// rayon, couleur, couleur sombre, points
const TIERS = [
  { r: 15, c: '#ff9eb5', d: '#d0607a' },  // crevette
  { r: 20, c: '#ffcf3f', d: '#c8901a' },  // poisson
  { r: 26, c: '#c79bff', d: '#8a5ad0' },  // méduse
  { r: 32, c: '#ff6040', d: '#b8301a' },  // crabe
  { r: 39, c: '#ff7ac8', d: '#c0408a' },  // poulpe
  { r: 47, c: '#5ad16a', d: '#2f8a3b' },  // tortue
  { r: 56, c: '#ffb347', d: '#c87a10' },  // poisson-lune
  { r: 66, c: '#8fb0cc', d: '#4f708c' },  // requin
  { r: 78, c: '#3f7fe0', d: '#1f4a9a' },  // baleine
  { r: 92, c: '#9a3be8', d: '#5a1aa0' },  // kraken
];
const MAXT = TIERS.length - 1;
const ptsFor = k => (k + 1) * (k + 2) * 5; // points d'une fusion qui crée le palier k

// ---------- Textes ----------
const TXT = {
  fr: {
    title: ['Fusion', 'des Abysses'],
    sub: 'Deux pareils fusionnent. Atteins le Kraken-cochon !', play: 'PLONGER !', shop: '🧰 Bazar', themes: '🎨 Aquariums',
    stats: (b, g, k) => `Record : ${b} pts · Parties : ${g} · Krakens : ${k}`, best: 'Record', tap: 'Glisse puis lâche !',
    shopT: 'Bazar des abysses', themeT: 'Aquariums', back: 'Retour', go: 'Plonger !', use: 'Choisir', used: 'Choisi',
    names: ['Crevette-cochon', 'Poisson-cochon', 'Méduse-cochon', 'Crabe-cochon', 'Poulpe-cochon', 'Tortue-cochon', 'Poisson-lune-cochon', 'Requin-cochon', 'Baleine-cochon', 'Kraken-cochon'],
    P: { bomb: ['Mine-cochon', 'Explose et pulvérise les petites créatures autour'], shake: ['Raz-de-marée', 'Secoue tout l’aquarium pour débloquer'], pearl: ['Perle magique', 'Fait monter d’un cran la créature qu’elle touche'] },
    Th: { abysse: 'Abysses', lagon: 'Lagon', epave: 'Épave', volcan: 'Volcan sous-marin', cosmos: 'Océan cosmique', or: 'Trésor doré' },
    owned: n => `En stock : ${n}`, combo: n => `COMBO x${n}`, newC: 'NOUVELLE CRÉATURE !', kraken: 'KRAKEN-COCHON !', free: 'LIBÉRÉ DES ABYSSES !',
    danger: 'Ça déborde !', over: 'Ça déborde !', res: ['Petit plongeur', 'Bon pêcheur', 'Maître des abysses', 'Dieu des océans'],
    rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les perles', x2done: 'Perles doublées !', again: 'Rejouer', home: 'Menu',
    info: (t, m) => `Plus grosse créature : ${t} · Meilleur combo : x${m}`,
    gift: g => `🎁 Cadeau du jour : ${g} 🦪`, giftAd: '📺 Doubler le cadeau', noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
    reviveT: 'Le Kraken a faim…', reviveTx: 'Regarde une pub : il avale tout le haut de l’aquarium et tu continues.', reviveAd: '📺 Continuer', reviveNo: 'Non merci',
    pause: 'Pause', resume: 'Reprendre', quit: 'Abandonner la partie', more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons',
    adPw: '📺 Pub = 1 gratuit', armed: { bomb: 'Mine prête : lâche-la !', pearl: 'Perle prête : lâche-la !' }, gotPw: 'Pouvoir offert !', firstBonus: b => `+${b} 🦪 découverte`,
  },
  en: {
    title: ['Abyss', 'Merge'],
    sub: 'Two alike merge. Reach the Kraken-pig!', play: 'DIVE!', shop: '🧰 Shop', themes: '🎨 Tanks',
    stats: (b, g, k) => `Best: ${b} pts · Games: ${g} · Krakens: ${k}`, best: 'Best', tap: 'Slide and release!',
    shopT: 'Abyss shop', themeT: 'Tanks', back: 'Back', go: 'Dive!', use: 'Use', used: 'In use',
    names: ['Shrimp-pig', 'Fish-pig', 'Jelly-pig', 'Crab-pig', 'Octo-pig', 'Turtle-pig', 'Puffer-pig', 'Shark-pig', 'Whale-pig', 'Kraken-pig'],
    P: { bomb: ['Pig mine', 'Blows up the small creatures around it'], shake: ['Tidal wave', 'Shakes the whole tank to unjam it'], pearl: ['Magic pearl', 'Levels up the creature it touches'] },
    Th: { abysse: 'Abyss', lagon: 'Lagoon', epave: 'Shipwreck', volcan: 'Undersea volcano', cosmos: 'Cosmic ocean', or: 'Golden treasure' },
    owned: n => `In stock: ${n}`, combo: n => `COMBO x${n}`, newC: 'NEW CREATURE!', kraken: 'KRAKEN-PIG!', free: 'RELEASED FROM THE ABYSS!',
    danger: 'Overflowing!', over: 'Overflow!', res: ['Little diver', 'Good fisher', 'Master of the abyss', 'God of the oceans'],
    rec: 'NEW RECORD!', x2: '📺 Double pearls', x2done: 'Pearls doubled!', again: 'Play again', home: 'Menu',
    info: (t, m) => `Biggest creature: ${t} · Best combo: x${m}`,
    gift: g => `🎁 Daily gift: ${g} 🦪`, giftAd: '📺 Double the gift', noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
    reviveT: 'The Kraken is hungry…', reviveTx: 'Watch an ad: it swallows the top of the tank and you keep going.', reviveAd: '📺 Continue', reviveNo: 'No thanks',
    pause: 'Paused', resume: 'Resume', quit: 'Quit this game', more: '🐷 More pig games', moreT: 'Pig games',
    adPw: '📺 Ad = 1 free', armed: { bomb: 'Mine ready: drop it!', pearl: 'Pearl ready: drop it!' }, gotPw: 'Free power!', firstBonus: b => `+${b} 🦪 discovery`,
  },
};
let LANG = 'fr';
const t = () => TXT[LANG];

const POWERS = [['bomb', '💣', 60], ['shake', '🌊', 40], ['pearl', '🦪', 120]];
const THEMES = [
  { id: 'abysse', price: 0, bg: ['#0f3a6a', '#050d24'], sand: '#2a3a5a', deco: 'rocks' },
  { id: 'lagon', price: 300, bg: ['#3fd1e8', '#0d6a8a'], sand: '#f0d9a0', deco: 'coral' },
  { id: 'epave', price: 800, bg: ['#2f6a5a', '#0a1f1a'], sand: '#5a4a30', deco: 'wreck' },
  { id: 'volcan', price: 1800, bg: ['#5a1a1a', '#120404'], sand: '#2a1a14', deco: 'lava' },
  { id: 'cosmos', price: 3500, bg: ['#3a1a6a', '#08021a'], sand: '#2a1a4a', deco: 'stars' },
  { id: 'or', price: 7000, bg: ['#c8901a', '#3a2004'], sand: '#ffcf3f', deco: 'gold' },
];
const theme = () => THEMES.find(x => x.id === save.theme) || THEMES[0];

let save = { pearls: 0, best: 0, games: 0, krakens: 0, disc: 0, pw: { bomb: 1, shake: 1, pearl: 1 }, themes: ['abysse'], theme: 'abysse', gift: '', snd: true, lang: '', tuto: false };
function load() { try { const s = JSON.parse(Portal.get('fa_save') || 'null'); if (s) { save = Object.assign(save, s); save.pw = Object.assign({ bomb: 0, shake: 0, pearl: 0 }, s.pw); } } catch (e) {} }
function store() { Portal.set('fa_save', JSON.stringify(save)); }

// ---------- Son ----------
const Snd = {
  ac: null, master: null,
  init() {
    if (this.ac) { if (this.ac.state === 'suspended' && !Portal.busy) this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = save.snd ? 0.5 : 0; this.master.connect(this.ac.destination);
      const n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noise = b;
    } catch (e) { this.ac = null; }
  },
  setOn(on) { if (this.master) this.master.gain.value = on ? 0.5 : 0; },
  tone(type, f0, f1, dur, vol = 0.3, delay = 0) {
    if (!this.ac) return;
    const a = this.ac, o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + dur + 0.02);
  },
  hiss(dur, vol, freq) {
    if (!this.ac) return;
    const a = this.ac, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime;
    s.buffer = this.noise; f.type = 'lowpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t0); s.stop(t0 + dur);
  },
  drop() { this.tone('sine', 500, 260, 0.12, 0.18); },
  merge(k, combo) { const f = 900 / (1 + k * 0.22) * (1 + Math.min(6, combo - 1) * 0.12); this.tone('sine', f * 0.6, f * 1.5, 0.12, 0.3); this.tone('triangle', f, f * 2, 0.1, 0.15, 0.05); },
  oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.14); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.11, 0.13); },
  boom(big) { this.hiss(big ? 1.4 : 0.6, 0.9, big ? 700 : 1400); this.tone('sawtooth', big ? 120 : 200, 40, big ? 1 : 0.4, 0.35); },
  wave() { this.hiss(1.2, 0.6, 600); },
  fanfare() { [392, 494, 587, 784, 988, 1175].forEach((f, i) => this.tone('square', f, f * 1.01, 0.14, 0.12, i * 0.07)); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
  alarm() { this.tone('square', 880, 660, 0.12, 0.08); },
};
Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };

// ---------- Jeu ----------
const GR = 1500;
const rnd = (a, b) => a + Math.random() * (b - a);
const G = { state: 'menu', t: 0, bodies: [], parts: [], pops: [], score: 0, combo: 0, comboT: 0, maxCombo: 1, maxTier: 0, drops: 0,
  aim: TW / 2, cur: null, next: null, cd: 0, danger: 0, shake: 0, wave: 0, revived: false, armed: null, krakens: 0, bubbles: [], id: 0 };

function pickTier() {
  // les gros paliers de départ arrivent quand on a déjà progressé
  const top = Math.min(4, Math.max(2, G.maxTier - 1));
  const w = [30, 28, 22, 13, 7].slice(0, top + 1); let s = w.reduce((a, b) => a + b, 0), r = Math.random() * s;
  for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return 0;
}
function pickNext() { return G.drops > 12 && Math.random() < 0.035 ? { kind: 'pearl' } : { kind: 'c', tier: pickTier() }; }
const radiusOf = it => it.kind === 'pearl' ? 15 : it.kind === 'bomb' ? 18 : TIERS[it.tier].r;

function newGame() {
  Object.assign(G, { t: 0, bodies: [], parts: [], pops: [], score: 0, combo: 0, comboT: 0, maxCombo: 1, maxTier: 0, drops: 0, aim: TW / 2, cd: 0, danger: 0, shake: 0, wave: 0, revived: false, armed: null, krakens: 0 });
  G.cur = { kind: 'c', tier: 0 }; G.next = { kind: 'c', tier: 1 };
}

function addBody(it, x, y, vx = 0, vy = 0) {
  const b = { id: ++G.id, kind: it.kind, tier: it.kind === 'c' ? it.tier : -1, x, y, vx, vy, r: radiusOf(it), a: rnd(-0.3, 0.3), age: 0, pop: 0.35, blink: rnd(1, 4), dead: false };
  G.bodies.push(b); return b;
}

function drop() {
  if (G.state !== 'play' || G.cd > 0) return;
  const it = G.armed ? { kind: G.armed } : G.cur;
  const r = radiusOf(it), x = Math.max(r, Math.min(TW - r, G.aim));
  addBody(it, x, DROPY, 0, 60);
  if (G.armed) { G.armed = null; powersUI(); }
  else { G.cur = G.next; G.next = pickNext(); G.drops++; }
  G.cd = 0.45; Snd.drop(); hint('');
}

function fx(x, y, n, col, sp = 300, life = 0.8, sz = 4, g = 0.3) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * rnd(0.6, 1.4), g }); } }
function bubbles(x, y, n) { for (let i = 0; i < n; i++) G.parts.push({ x: x + rnd(-20, 20), y: y + rnd(-10, 10), vx: rnd(-30, 30), vy: rnd(-160, -60), life: rnd(0.6, 1.4), max: 1.4, col: 'bub', sz: rnd(2, 6), g: -0.2 }); }
function popText(x, y, txt, col = '#fff', big = 1) { G.pops.push({ x: Math.max(45, Math.min(TW - 45, x)), y: Math.max(LINE, y), txt, col, life: 1, big }); }
function banner(txt, sub) {
  const b = $('#banner'); b.textContent = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.add('hide'), 1500);
}
function shockwave(x, y, power, radius) {
  for (const o of G.bodies) {
    if (o.dead) continue; const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) || 1;
    if (d < radius) { const f = power * (1 - d / radius) * (30 / o.r); o.vx += dx / d * f; o.vy += dy / d * f - f * 0.3; }
  }
}

function addScore(pts, x, y) {
  const m = 1 + Math.min(8, G.combo - 1) * 0.5, p = Math.round(pts * m);
  G.score += p; popText(x, y, '+' + p, G.combo > 1 ? '#ffcf3f' : '#fff', G.combo > 2 ? 1.3 : 1); return p;
}
function bumpCombo() {
  G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 0.75;
  if (G.combo > G.maxCombo) G.maxCombo = G.combo;
}

function merge(a, b) {
  a.dead = b.dead = true;
  const k = a.tier + 1, ma = a.r * a.r, mb = b.r * b.r;
  const x = (a.x * ma + b.x * mb) / (ma + mb), y = (a.y * ma + b.y * mb) / (ma + mb);
  bumpCombo();
  if (a.tier === MAXT) { krakenFree(x, y); return; }
  const n = addBody({ kind: 'c', tier: k }, x, y, (a.vx + b.vx) / 2, Math.min(a.vy, b.vy) - 120);
  n.pop = 0; n.age = 0.3;
  // pas de débordement par les côtés
  n.x = Math.max(n.r, Math.min(TW - n.r, n.x));
  addScore(ptsFor(k), x, y - n.r);
  fx(x, y, 10 + k * 3, TIERS[a.tier].c, 220 + k * 30, 0.7, 4 + k * 0.6);
  fx(x, y, 6, '#fff', 180, 0.4, 3); bubbles(x, y, 4 + k);
  shockwave(x, y, 120 + k * 25, n.r * 2.2);
  G.shake = Math.max(G.shake, 2 + k * 1.2);
  Snd.merge(k, G.combo); if (k >= 4 && Math.random() < 0.6) Snd.oink();
  if (G.combo >= 3) { $('#hCombo').textContent = t().combo(G.combo); }
  if (k > G.maxTier) G.maxTier = k;
  if (k > save.disc) {
    save.disc = k; const bonus = k * 25; save.pearls += bonus; store();
    banner(t().newC, t().names[k] + ' · ' + t().firstBonus(bonus)); Snd.fanfare(); Portal.happy();
  } else if (k === MAXT) { banner(t().kraken); Snd.fanfare(); }
}
function krakenFree(x, y) {
  G.krakens++; save.krakens++;
  addScore(5000, x, y);
  banner(t().free, '+5000'); Snd.boom(true); Snd.fanfare(); Portal.happy();
  fx(x, y, 120, '#9a3be8', 700, 1.4, 8); fx(x, y, 60, '#1a0a2a', 500, 1.6, 10); fx(x, y, 40, '#ffcf3f', 600, 1, 4); bubbles(x, y, 40);
  shockwave(x, y, 900, 400); G.shake = 30;
}
function explode(b) {
  b.dead = true; Snd.boom(false); G.shake = 14;
  let n = 0;
  for (const o of G.bodies) {
    if (o.dead || o === b || o.kind !== 'c') continue;
    if (Math.hypot(o.x - b.x, o.y - b.y) < 95 + o.r * 0.3 && o.tier <= 5) {
      o.dead = true; n++;
      fx(o.x, o.y, 14, TIERS[o.tier].c, 380, 0.9, 5); fx(o.x, o.y, 8, '#c8102e', 300, 1, 4, 1);
      G.score += ptsFor(o.tier);
    }
  }
  fx(b.x, b.y, 40, '#ffcf3f', 450, 0.7, 5); fx(b.x, b.y, 30, '#333', 300, 1.2, 8, -0.1); bubbles(b.x, b.y, 20);
  shockwave(b.x, b.y, 500, 200);
  if (n) popText(b.x, b.y - 30, 'BOOM x' + n, '#ffcf3f', 1.4);
}
function pearlHit(p, o) {
  p.dead = true;
  if (o.tier === MAXT) { o.dead = true; bumpCombo(); krakenFree(o.x, o.y); return; }
  o.tier++; o.r = TIERS[o.tier].r; o.pop = 0.1; o.vy -= 100;
  bumpCombo(); addScore(ptsFor(o.tier), o.x, o.y - o.r);
  fx(o.x, o.y, 30, '#fff', 300, 0.8, 4); fx(o.x, o.y, 20, '#ff9eb5', 250, 0.8, 3);
  Snd.merge(o.tier, G.combo); Snd.fanfare();
  if (o.tier > G.maxTier) G.maxTier = o.tier;
  if (o.tier > save.disc) { save.disc = o.tier; store(); banner(t().newC, t().names[o.tier]); }
}
function doShake() {
  G.wave = 1.2; G.shake = 16; Snd.wave();
  for (const o of G.bodies) { o.vx += rnd(-260, 260); o.vy -= rnd(250, 500) * (30 / o.r) ** 0.5; }
  for (let i = 0; i < 30; i++) bubbles(rnd(0, TW), TH - 10, 1);
}

// ---------- Physique ----------
function physics(h) {
  const B = G.bodies;
  for (const b of B) {
    b.vy += GR * h; b.vx *= 0.9995; b.vy *= 0.9995;
    b.x += b.vx * h; b.y += b.vy * h; b.a += b.vx * h / b.r;
  }
  const merges = [];
  for (let it = 0; it < 3; it++) {
    for (let i = 0; i < B.length; i++) {
      const a = B[i]; if (a.dead) continue;
      for (let j = i + 1; j < B.length; j++) {
        const b = B[j]; if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr) continue;
        // contacts spéciaux
        if (a.kind === 'bomb' || b.kind === 'bomb') { explode(a.kind === 'bomb' ? a : b); continue; }
        if (a.kind === 'pearl' && b.kind === 'c') { pearlHit(a, b); continue; }
        if (b.kind === 'pearl' && a.kind === 'c') { pearlHit(b, a); continue; }
        if (G.state === 'play' && a.kind === 'c' && b.kind === 'c' && a.tier === b.tier && !a.m && !b.m) { a.m = b.m = true; merges.push([a, b]); continue; }
        const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d, ov = rr - d;
        const ma = a.r * a.r, mb = b.r * b.r, ia = mb / (ma + mb), ib = ma / (ma + mb);
        a.x -= nx * ov * ia; a.y -= ny * ov * ia; b.x += nx * ov * ib; b.y += ny * ov * ib;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rv < 0) {
          const j = -1.15 * rv; a.vx -= j * nx * ia; a.vy -= j * ny * ia; b.vx += j * nx * ib; b.vy += j * ny * ib;
          // frottement tangentiel
          const tx = -ny, ty = nx, tv = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty, f = tv * 0.04;
          a.vx += tx * f * ia; a.vy += ty * f * ia; b.vx -= tx * f * ib; b.vy -= ty * f * ib;
        }
      }
    }
    for (const b of B) {
      if (b.x < b.r) { b.x = b.r; if (b.vx < 0) b.vx = -b.vx * 0.2; }
      if (b.x > TW - b.r) { b.x = TW - b.r; if (b.vx > 0) b.vx = -b.vx * 0.2; }
      if (b.y > TH - b.r) {
        b.y = TH - b.r; if (b.vy > 0) b.vy = -b.vy * 0.15; b.vx *= 0.985;
        if (b.kind === 'bomb' && b.age > 0.02) explode(b);
      }
    }
  }
  for (const [a, b] of merges) { a.m = b.m = false; if (!a.dead && !b.dead) merge(a, b); }
  if (B.some(b => b.dead)) G.bodies = B.filter(b => !b.dead);
}

function step(dt) {
  G.t += dt;
  for (const b of G.bubbles) { b.y -= b.v * dt; b.x += Math.sin(G.t * 2 + b.p) * 8 * dt; if (b.y < -10) { b.y = H + 10; b.x = Math.random() * W; } }
  if (G.state === 'play' || G.state === 'menu' || G.state === 'cover') {
    const SUB = 6; for (let i = 0; i < SUB; i++) physics(dt / SUB);
    for (const b of G.bodies) { b.age += dt; b.pop = Math.min(1, b.pop + dt * 4); b.blink -= dt; if (b.blink < -0.12) b.blink = rnd(2, 5); }
  }
  if (G.state === 'play') {
    G.cd = Math.max(0, G.cd - dt);
    if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) { G.combo = 0; $('#hCombo').classList.add('hide'); } else $('#hCombo').classList.toggle('hide', G.combo < 3); }
    // débordement : une créature posée qui dépasse la ligne pendant 3 s
    const over = G.bodies.some(b => b.kind === 'c' && b.age > 1.2 && b.y - b.r < LINE && Math.abs(b.vy) < 250);
    if (over) { const before = Math.floor(G.danger * 4); G.danger += dt; if (Math.floor(G.danger * 4) !== before) Snd.alarm(); if (G.danger > 3) gameOver(); }
    else G.danger = Math.max(0, G.danger - dt * 2);
  }
  G.shake = Math.max(0, G.shake - dt * 40); G.wave = Math.max(0, G.wave - dt);
  for (const p of G.parts) { p.vy += GR * p.g * dt; p.vx *= 0.98; p.vy *= 0.98; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  G.parts = G.parts.filter(p => p.life > 0); if (G.parts.length > 600) G.parts.splice(0, G.parts.length - 600);
  for (const p of G.pops) { p.y -= 50 * dt; p.life -= dt; }
  G.pops = G.pops.filter(p => p.life > 0);
}

// ---------- Dessin ----------
function snout(r) {
  cx.fillStyle = '#ffb3c6'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = Math.max(1.5, r * 0.06);
  cx.beginPath(); cx.ellipse(0, r * 0.22, r * 0.3, r * 0.21, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#8a3050';
  cx.beginPath(); cx.ellipse(-r * 0.1, r * 0.22, r * 0.05, r * 0.08, 0, 0, 6.283); cx.ellipse(r * 0.1, r * 0.22, r * 0.05, r * 0.08, 0, 0, 6.283); cx.fill();
}
function eyes(r, blink, angry, glow) {
  for (const s of [-1, 1]) {
    const ex = s * r * 0.3, ey = -r * 0.12, er = r * 0.17;
    if (blink < 0) { cx.strokeStyle = '#4a2a14'; cx.lineWidth = Math.max(1.5, r * 0.05); cx.beginPath(); cx.moveTo(ex - er, ey); cx.lineTo(ex + er, ey); cx.stroke(); continue; }
    cx.fillStyle = glow ? '#ffe14a' : '#fff'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = Math.max(1.2, r * 0.04);
    cx.beginPath(); cx.arc(ex, ey, er, 0, 6.283); cx.fill(); cx.stroke();
    cx.fillStyle = glow ? '#c8102e' : '#1a1a2a'; cx.beginPath(); cx.arc(ex + s * er * 0.15, ey + er * 0.2, er * 0.5, 0, 6.283); cx.fill();
    cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(ex + s * er * 0.05, ey, er * 0.18, 0, 6.283); cx.fill();
    if (angry) { cx.strokeStyle = '#4a2a14'; cx.lineWidth = r * 0.07; cx.beginPath(); cx.moveTo(ex - s * er * 1.1, ey - er * 1.5); cx.lineTo(ex + s * er * 0.8, ey - er * 0.9); cx.stroke(); }
  }
}
function ears(r, col, dark) {
  cx.fillStyle = col; cx.strokeStyle = dark; cx.lineWidth = Math.max(1.5, r * 0.05);
  for (const s of [-1, 1]) { cx.beginPath(); cx.moveTo(s * r * 0.25, -r * 0.88); cx.lineTo(s * r * 0.72, -r * 1.12); cx.lineTo(s * r * 0.7, -r * 0.55); cx.closePath(); cx.fill(); cx.stroke(); }
}
function drawCreature(k, r, a, blink, tt) {
  const T = TIERS[k], c = T.c, d = T.d;
  cx.save(); cx.rotate(a); cx.lineJoin = 'round';
  const lw = Math.max(1.5, r * 0.06);
  // extras derrière le corps
  cx.fillStyle = c; cx.strokeStyle = d; cx.lineWidth = lw;
  if (k === 0) { cx.strokeStyle = d; cx.lineWidth = lw; for (const s of [-1, 1]) { cx.beginPath(); cx.moveTo(s * r * 0.2, -r * 0.8); cx.quadraticCurveTo(s * r * 0.9, -r * 1.8, s * r * 1.3, -r * 1.2 + Math.sin(tt * 4 + s) * r * 0.2); cx.stroke(); } }
  if (k === 1) { cx.beginPath(); cx.moveTo(r * 0.8, 0); cx.lineTo(r * 1.35, -r * 0.5 + Math.sin(tt * 6) * r * 0.1); cx.lineTo(r * 1.35, r * 0.5 + Math.sin(tt * 6) * r * 0.1); cx.closePath(); cx.fill(); cx.stroke(); }
  if (k === 2) { cx.lineWidth = lw * 1.4; for (let i = -2; i <= 2; i++) { cx.beginPath(); cx.moveTo(i * r * 0.3, r * 0.6); cx.quadraticCurveTo(i * r * 0.3 + Math.sin(tt * 3 + i) * r * 0.3, r * 1.1, i * r * 0.35, r * 1.35); cx.stroke(); } }
  if (k === 3) { for (const s of [-1, 1]) { cx.beginPath(); cx.arc(s * r * 1.0, -r * 0.2, r * 0.32, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = d; cx.beginPath(); cx.moveTo(s * r * 1.0, -r * 0.2); cx.arc(s * r * 1.0, -r * 0.2, r * 0.32, s > 0 ? -0.5 : 2.64, s > 0 ? 0.5 : 3.64); cx.fill(); cx.fillStyle = c; } }
  if (k === 4 || k === 9) {
    const n = k === 9 ? 8 : 6, L = k === 9 ? 1.6 : 1.3;
    cx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const an = Math.PI * (0.15 + 0.7 * i / (n - 1)), w = Math.sin(tt * 3 + i) * 0.25;
      cx.strokeStyle = d; cx.lineWidth = r * 0.26; cx.beginPath(); cx.moveTo(Math.cos(an) * r * 0.6, Math.sin(an) * r * 0.6);
      cx.quadraticCurveTo(Math.cos(an + w) * r * 1.2, Math.sin(an + w) * r * 1.2, Math.cos(an - w) * r * L, Math.sin(an - w) * r * L); cx.stroke();
      cx.strokeStyle = c; cx.lineWidth = r * 0.17; cx.stroke();
    }
  }
  if (k === 6) { cx.fillStyle = '#fff4dd'; cx.strokeStyle = d; for (let i = 0; i < 14; i++) { const an = i / 14 * 6.283; cx.beginPath(); cx.moveTo(Math.cos(an - 0.12) * r * 0.95, Math.sin(an - 0.12) * r * 0.95); cx.lineTo(Math.cos(an) * r * 1.22, Math.sin(an) * r * 1.22); cx.lineTo(Math.cos(an + 0.12) * r * 0.95, Math.sin(an + 0.12) * r * 0.95); cx.fill(); cx.stroke(); } }
  if (k === 7) { cx.fillStyle = c; cx.beginPath(); cx.moveTo(-r * 0.3, -r * 0.85); cx.lineTo(r * 0.15, -r * 1.45); cx.lineTo(r * 0.35, -r * 0.8); cx.fill(); cx.stroke(); }
  if (k === 8) { cx.strokeStyle = '#bfe8ff'; cx.lineWidth = lw * 1.5; cx.lineCap = 'round'; for (const s of [-1, 0, 1]) { cx.beginPath(); cx.moveTo(0, -r * 0.95); cx.quadraticCurveTo(s * r * 0.3, -r * 1.3, s * r * 0.45, -r * (1.25 + 0.08 * Math.sin(tt * 5 + s))); cx.stroke(); } }
  // corps
  const g = cx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  g.addColorStop(0, '#fff8'); g.addColorStop(0.25, c); g.addColorStop(1, d);
  cx.fillStyle = g; cx.strokeStyle = '#4a2a14'; cx.lineWidth = lw;
  if (k === 2) cx.globalAlpha = 0.92;
  cx.beginPath(); cx.arc(0, 0, r, 0, 6.283); cx.fill(); cx.stroke(); cx.globalAlpha = 1;
  // motifs
  if (k === 0) { cx.strokeStyle = d; cx.lineWidth = lw; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.arc(0, r * 0.2, r * (0.55 + i * 0.15), 0.3, 2.84); cx.stroke(); } }
  if (k === 5) { cx.strokeStyle = d; cx.lineWidth = lw * 1.2; for (let i = 0; i < 6; i++) { const an = i / 6 * 6.283 + 0.5; cx.beginPath(); for (let j = 0; j < 6; j++) { const b = an + 0, q = j / 6 * 6.283; const px = Math.cos(an) * r * 0.62 + Math.cos(q) * r * 0.22, py = Math.sin(an) * r * 0.62 + Math.sin(q) * r * 0.22; j ? cx.lineTo(px, py) : cx.moveTo(px, py); } cx.closePath(); cx.stroke(); } }
  if (k === 7) { cx.fillStyle = '#f0f4f8'; cx.beginPath(); cx.arc(0, r * 0.15, r * 0.72, 0.15, 2.99); cx.fill(); }
  if (k === 8) { cx.strokeStyle = '#bfe0ff'; cx.lineWidth = lw; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.moveTo(-r * 0.5 + i * r * 0.05, r * (0.5 + i * 0.1)); cx.lineTo(r * 0.5 - i * r * 0.05, r * (0.5 + i * 0.1)); cx.stroke(); } }
  if (k === 9) { cx.fillStyle = '#ffcf3f'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = lw; cx.beginPath(); cx.moveTo(-r * 0.45, -r * 0.78); for (let i = 0; i <= 4; i++) { cx.lineTo(-r * 0.45 + i * r * 0.225, -r * (i % 2 ? 0.95 : 1.25)); } cx.lineTo(r * 0.45, -r * 0.78); cx.closePath(); cx.fill(); cx.stroke(); }
  if (k !== 3 && k !== 0) ears(r, c, '#4a2a14');
  if (k === 3) { for (const s of [-1, 1]) { cx.strokeStyle = '#4a2a14'; cx.lineWidth = lw; cx.beginPath(); cx.moveTo(s * r * 0.3, -r * 0.7); cx.lineTo(s * r * 0.35, -r * 1.05); cx.stroke(); } }
  eyes(r, blink, k === 7 || k === 9, k === 9);
  snout(r);
  if (k === 7) { cx.fillStyle = '#fff'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = lw * 0.7; cx.beginPath(); cx.moveTo(-r * 0.45, r * 0.5); for (let i = 0; i <= 8; i++) cx.lineTo(-r * 0.45 + i * r * 0.1125, r * (i % 2 ? 0.66 : 0.5)); cx.lineTo(r * 0.45, r * 0.5); cx.fill(); cx.stroke(); }
  else { cx.strokeStyle = '#4a2a14'; cx.lineWidth = lw; cx.beginPath(); cx.arc(0, r * 0.45, r * 0.18, 0.4, 2.74); cx.stroke(); }
  cx.restore();
}
function drawPearl(r, tt) {
  const g = cx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
  g.addColorStop(0, '#fff'); g.addColorStop(0.6, `hsl(${tt * 120 % 360},80%,85%)`); g.addColorStop(1, '#b8a8d8');
  cx.fillStyle = g; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, r, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const an = tt * 2 + i * 1.57; cx.fillRect(Math.cos(an) * r * 1.4 - 1.5, Math.sin(an) * r * 1.4 - 1.5, 3, 3); }
}
function drawBomb(r, tt) {
  cx.fillStyle = '#2a2a3a'; cx.strokeStyle = '#000'; cx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283; cx.fillRect(Math.cos(an) * r * 1.05 - 3, Math.sin(an) * r * 1.05 - 3, 6, 6); }
  cx.beginPath(); cx.arc(0, 0, r, 0, 6.283); cx.fill(); cx.stroke();
  snout(r * 0.9);
  cx.fillStyle = Math.sin(tt * 20) > 0 ? '#ff3030' : '#ffcf3f'; cx.beginPath(); cx.arc(0, -r * 0.45, r * 0.16, 0, 6.283); cx.fill();
}
function drawItem(it, r, a, blink) {
  if (it.kind === 'pearl') drawPearl(r, G.t); else if (it.kind === 'bomb') drawBomb(r, G.t); else drawCreature(it.tier, r, a, blink, G.t);
}

function background() {
  const th = theme(), g = cx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, th.bg[0]); g.addColorStop(1, th.bg[1]); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  // rayons de lumière
  cx.save(); cx.globalAlpha = 0.07; cx.fillStyle = '#fff';
  for (let i = 0; i < 5; i++) { const x = W * (i / 4) + Math.sin(G.t * 0.3 + i) * 40; cx.beginPath(); cx.moveTo(x - 30, 0); cx.lineTo(x + 30, 0); cx.lineTo(x + 140, H); cx.lineTo(x + 40, H); cx.fill(); }
  cx.restore();
  if (th.deco === 'stars') { cx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const x = (i * 97.3) % W, y = (i * 53.7) % H; cx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(G.t + i)); cx.fillRect(x, y, 2, 2); } cx.globalAlpha = 1; }
  // bulles d'ambiance
  cx.strokeStyle = '#ffffff55'; cx.lineWidth = 1.5;
  for (const b of G.bubbles) { cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 6.283); cx.stroke(); }
}
function tankDeco() {
  const th = theme();
  cx.fillStyle = th.sand; cx.beginPath(); cx.moveTo(0, TH); for (let x = 0; x <= TW; x += 20) cx.lineTo(x, TH - 14 - Math.sin(x * 0.05) * 6); cx.lineTo(TW, TH); cx.fill();
  cx.globalAlpha = 0.5;
  if (th.deco === 'rocks' || th.deco === 'stars') { cx.fillStyle = '#1a2440'; cx.beginPath(); cx.ellipse(50, TH - 20, 50, 34, 0, 3.14, 6.283); cx.ellipse(300, TH - 16, 40, 24, 0, 3.14, 6.283); cx.fill(); }
  if (th.deco === 'coral') { cx.strokeStyle = '#ff6b9a'; cx.lineWidth = 7; cx.lineCap = 'round'; for (const x of [40, 90, 290]) { cx.beginPath(); cx.moveTo(x, TH - 10); cx.lineTo(x, TH - 70); cx.moveTo(x, TH - 40); cx.lineTo(x - 18, TH - 62); cx.moveTo(x, TH - 50); cx.lineTo(x + 16, TH - 80); cx.stroke(); } }
  if (th.deco === 'wreck') { cx.fillStyle = '#3a2a14'; cx.beginPath(); cx.moveTo(180, TH - 10); cx.lineTo(330, TH - 10); cx.lineTo(350, TH - 70); cx.lineTo(200, TH - 50); cx.fill(); cx.fillRect(250, TH - 170, 6, 120); }
  if (th.deco === 'lava') { for (let i = 0; i < 3; i++) { const x = 60 + i * 120; cx.fillStyle = '#ff5a1a'; cx.beginPath(); cx.arc(x, TH - 12, 14 + Math.sin(G.t * 3 + i) * 4, 3.14, 6.283); cx.fill(); } }
  if (th.deco === 'gold') { cx.fillStyle = '#ffe14a'; for (let i = 0; i < 12; i++) { cx.beginPath(); cx.ellipse(30 + i * 27, TH - 14 - (i % 3) * 5, 10, 5, 0, 0, 6.283); cx.fill(); } }
  cx.globalAlpha = 1;
}

function render() {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  background();
  const sh = G.shake, wx = G.wave > 0 ? Math.sin(G.t * 30) * 8 * G.wave : 0;
  cx.save(); cx.translate(OX + rnd(-sh, sh) * 0.5 + wx, OY + rnd(-sh, sh) * 0.5); cx.scale(S, S);
  // verre de l'aquarium
  cx.fillStyle = '#ffffff10'; cx.strokeStyle = '#bfe8ff'; cx.lineWidth = 4;
  cx.beginPath(); cx.moveTo(-6, LINE - 60); cx.lineTo(-6, TH + 6); cx.lineTo(TW + 6, TH + 6); cx.lineTo(TW + 6, LINE - 60); cx.fill(); cx.stroke();
  tankDeco();
  // ligne de danger
  const dz = G.danger > 0;
  cx.setLineDash([12, 10]); cx.strokeStyle = dz && Math.sin(G.t * 20) > 0 ? '#ff3040' : '#ffffff55'; cx.lineWidth = dz ? 4 : 2;
  cx.beginPath(); cx.moveTo(0, LINE); cx.lineTo(TW, LINE); cx.stroke(); cx.setLineDash([]);
  // viseur + créature à lâcher
  if (G.state === 'play') {
    const it = G.armed ? { kind: G.armed } : G.cur, r = radiusOf(it), x = Math.max(r, Math.min(TW - r, G.aim));
    cx.strokeStyle = '#ffffff40'; cx.lineWidth = 2; cx.setLineDash([4, 8]); cx.beginPath(); cx.moveTo(x, DROPY); cx.lineTo(x, TH); cx.stroke(); cx.setLineDash([]);
    if (G.cd <= 0) { cx.save(); cx.translate(x, DROPY); drawItem(it, r, Math.sin(G.t * 2) * 0.15, 1); cx.restore(); }
    // prochaine
    cx.save(); cx.translate(TW - 22, 22); cx.fillStyle = '#ffffff22'; cx.beginPath(); cx.arc(0, 0, 21, 0, 6.283); cx.fill();
    const nr = Math.min(16, radiusOf(G.next)); drawItem(G.next, nr, 0, 1); cx.restore();
  }
  for (const b of G.bodies) {
    const p = b.pop < 1 ? 0.6 + 0.4 * (1 - Math.pow(1 - b.pop, 3)) * (1 + Math.sin(b.pop * Math.PI) * 0.25) : 1;
    cx.save(); cx.translate(b.x, b.y); drawItem(b, b.r * p, b.a, b.blink); cx.restore();
  }
  for (const p of G.parts) {
    cx.globalAlpha = Math.max(0, p.life / p.max);
    if (p.col === 'bub') { cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(p.x, p.y, p.sz, 0, 6.283); cx.stroke(); }
    else { cx.fillStyle = p.col; cx.beginPath(); cx.arc(p.x, p.y, p.sz, 0, 6.283); cx.fill(); }
  }
  cx.globalAlpha = 1;
  cx.textAlign = 'center'; cx.font = '400 24px "Lilita One", sans-serif'; cx.lineWidth = 4; cx.strokeStyle = '#4a2a14';
  for (const p of G.pops) { cx.globalAlpha = Math.min(1, p.life * 2); cx.font = `400 ${24 * p.big}px "Lilita One", sans-serif`; cx.strokeText(p.txt, p.x, p.y); cx.fillStyle = p.col; cx.fillText(p.txt, p.x, p.y); }
  cx.globalAlpha = 1;
  if (dz && G.state === 'play') { cx.fillStyle = '#ff3040'; cx.font = '400 30px "Lilita One", sans-serif'; cx.strokeText(t().danger + ' ' + Math.ceil(3 - G.danger), TW / 2, LINE - 12); cx.fillText(t().danger + ' ' + Math.ceil(3 - G.danger), TW / 2, LINE - 12); }
  cx.restore();
  // chaîne d'évolution sous l'aquarium
  if (G.state !== 'menu') {
    // en paysage : colonne verticale à gauche de l'aquarium, du plus petit (en bas) au plus gros (en haut)
    const n = TIERS.length, sp = LAND ? Math.min(34, (TH * S) / (n - 1)) : Math.min(34, (W - 20) / n);
    const y = OY + TH * S + 20, x0 = W / 2 - sp * (n - 1) / 2, lx = OX - 26, ly0 = OY + TH * S / 2 + sp * (n - 1) / 2;
    for (let k = 0; k < n; k++) {
      const x = LAND ? lx : x0 + k * sp, yy = LAND ? ly0 - k * sp : y, r = sp * 0.36;
      cx.save(); cx.translate(x, yy);
      if (k <= Math.max(save.disc, G.maxTier)) { cx.globalAlpha = k === G.maxTier ? 1 : 0.85; drawCreature(k, r, 0, 1, G.t); }
      else { cx.fillStyle = '#ffffff22'; cx.beginPath(); cx.arc(0, 0, r, 0, 6.283); cx.fill(); cx.fillStyle = '#fff8'; cx.font = `400 ${r * 1.3}px "Lilita One", sans-serif`; cx.textAlign = 'center'; cx.fillText('?', 0, r * 0.45); }
      cx.restore();
    }
  }
}

let last = 0;
function loop(now) {
  const dt = Math.min(1 / 30, (now - last) / 1000 || 0); last = now;
  if (G.state !== 'pause' && G.state !== 'revive') step(dt);
  render(); if (G.state === 'play') hudUpdate();
  requestAnimationFrame(loop);
}
for (let i = 0; i < 25; i++) G.bubbles.push({ x: Math.random() * 1000, y: Math.random() * 1000, r: rnd(2, 6), v: rnd(15, 45), p: Math.random() * 6 });

function menuTank() {
  // l'aquarium du menu se remplit de créatures qui tombent
  G.bodies = [];
  for (let i = 0; i < 14; i++) addBody({ kind: 'c', tier: Math.floor(Math.random() * Math.min(10, 1 + Math.max(save.disc, 3))) }, rnd(40, TW - 40), -i * 80);
}

// ---------- Interface ----------
let hudScore = -1, hudPearls = -1;
function hudUpdate() {
  if (G.score !== hudScore) { hudScore = G.score; $('#hScore').textContent = G.score; }
  if (save.pearls !== hudPearls) { hudPearls = save.pearls; $('#hPearls').textContent = save.pearls; }
}
const PANELS = ['#menu', '#shop', '#revive', '#result', '#more', '#pause'];
const show = id => { for (const s of PANELS) $(s).classList.toggle('hide', s !== id); const play = !id; $('#hud').classList.toggle('hide', !play); $('#powers').classList.toggle('hide', !play); };
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const giftAmt = () => 50 + Math.min(300, Math.round(save.best / 200));
function hint(s) { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); }

function powersUI() {
  for (const [k, , , id] of [['bomb', 0, 0, '#pBomb'], ['shake', 0, 0, '#pShake'], ['pearl', 0, 0, '#pPearl']]) {
    const b = $(id), n = save.pw[k], q = b.querySelector('b');
    q.textContent = n > 0 ? n : '📺'; q.className = n > 0 ? '' : 'ad'; b.classList.toggle('on', G.armed === k);
  }
}
function texts() {
  const T = t(); document.documentElement.lang = LANG; document.title = T.title.join(' ');
  { const h = $('#menu h1'); h.textContent = T.title[0]; const sp = document.createElement('span'); sp.textContent = T.title[1]; h.append(sp); }
  $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play; $('#shopBtn').textContent = T.shop; $('#themeBtn').textContent = T.themes;
  $('#mStats').textContent = T.stats(save.best, save.games, save.krakens); $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
  $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go; $('#rShop').textContent = T.shop; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home;
  $('#adTxt').textContent = T.demo; $('#hBest').textContent = T.best + (LANG === 'fr' ? ' : ' : ': ') + save.best; $('#hPearls').textContent = save.pearls;
  $('#vTitle').textContent = T.reviveT; $('#vTxt').textContent = T.reviveTx; $('#vAd').textContent = T.reviveAd; $('#vNo').textContent = T.reviveNo;
  $('#pTitle').textContent = T.pause; $('#pResume').textContent = T.resume; $('#pQuit').textContent = T.quit;
  $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
  $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), 'abysses', Portal.kind, LANG));
  const g = save.gift !== today(); $('#giftBtn').classList.toggle('hide', !g && !$('#giftBtn').dataset.g); $('#giftBtn').textContent = g ? T.gift(giftAmt()) : T.giftAd;
  powersUI();
}

let shopTab = 'pw', shopFrom = '#menu';
function openShop(tab, from) { shopTab = tab; shopFrom = from; renderShop(); show('#shop'); }
function renderShop() {
  const T = t(); $('#shopTitle').textContent = shopTab === 'pw' ? T.shopT : T.themeT; $('#sPearls').textContent = save.pearls;
  const L = $('#shopList'); L.innerHTML = '';
  const mk = (ic, name, desc, btn, cls, on, extra) => {
    const d = document.createElement('div'); d.className = 'item' + (extra || '');
    let i; if (typeof ic === 'string') { i = document.createElement('span'); i.className = 'ic'; i.textContent = ic; } else i = ic;
    const tx = document.createElement('div'); tx.className = 'tx'; const b = document.createElement('b'); b.textContent = name; const s = document.createElement('small'); s.textContent = desc; tx.append(b, s);
    const bt = document.createElement('button'); bt.textContent = btn; if (cls) bt.className = cls; bt.onclick = on;
    d.append(i, tx, bt); L.append(d);
  };
  if (shopTab === 'pw') {
    for (const [k, ic, c] of POWERS) {
      mk(ic, T.P[k][0], T.P[k][1] + ' · ' + T.owned(save.pw[k]), '🦪 ' + c, save.pearls < c ? 'cant' : '', () => {
        if (save.pearls < c) return; save.pearls -= c; save.pw[k]++; Snd.init(); Snd.buy(); store(); renderShop(); texts();
      });
    }
  } else {
    for (const th of THEMES) {
      const own = save.themes.includes(th.id), on = save.theme === th.id;
      const sw = document.createElement('span'); sw.className = 'swatch'; sw.style.background = `linear-gradient(${th.bg[0]},${th.bg[1]})`;
      mk(sw, T.Th[th.id], own ? '' : '🦪 ' + th.price, on ? T.used : own ? T.use : '🦪 ' + th.price, !own && save.pearls < th.price ? 'cant' : '', () => {
        if (!own) { if (save.pearls < th.price) return; save.pearls -= th.price; save.themes.push(th.id); Snd.init(); Snd.buy(); }
        save.theme = th.id; store(); renderShop(); texts();
      }, (on ? ' eq' : '') + (own ? '' : ' locked'));
    }
  }
}

let gamesSinceAd = 0;
function start() {
  if (Portal.busy) return; // jamais de partie derrière une pub
  Snd.init(); newGame(); G.state = 'play'; show(null); texts(); hudScore = -1; hudUpdate();
  if (!save.tuto) hint(t().tap);
  Portal.gameplayStart();
}
function relaunch() { if (Portal.busy) return; gamesSinceAd++; if (gamesSinceAd >= 3) { gamesSinceAd = 0; Portal.midgame(start); } else start(); }

let lastEarn = 0;
function gameOver() {
  if (G.state !== 'play') return;
  Snd.boom(false);
  if (!G.revived && G.score > 200) { G.state = 'revive'; Portal.gameplayStop(); show('#revive'); $('#vAd').disabled = false; return; }
  finish();
}
function finish() {
  G.state = 'result'; Portal.gameplayStop(); hint(''); $('#banner').classList.add('hide'); $('#hCombo').classList.add('hide'); G.armed = null;
  const sc = G.score, earned = Math.floor(sc / 50) + G.krakens * 100;
  lastEarn = earned; save.pearls += earned; save.games++; save.tuto = true;
  const rec = sc > save.best; if (rec) { save.best = sc; Portal.happy(); }
  store();
  const T = t();
  $('#rTitle').textContent = T.res[G.maxTier >= 9 ? 3 : G.maxTier >= 7 ? 2 : G.maxTier >= 5 ? 1 : 0];
  $('#rScore').textContent = sc + ' pts'; $('#rPearls').textContent = earned;
  $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !rec);
  $('#rInfo').textContent = T.info(T.names[G.maxTier], G.maxCombo);
  $('#x2Btn').disabled = earned < 5; $('#x2Btn').textContent = T.x2;
  texts(); show('#result');
}
function revive() {
  // le Kraken avale tout ce qui dépasse en haut
  G.revived = true; G.danger = 0;
  for (const b of G.bodies) if (b.y - b.r < LINE + 140) { b.dead = true; fx(b.x, b.y, 12, b.kind === 'c' ? TIERS[b.tier].c : '#fff', 300, 0.8, 5); }
  G.bodies = G.bodies.filter(b => !b.dead); bubbles(TW / 2, LINE, 30); Snd.boom(true); G.shake = 14;
  G.state = 'play'; show(null); Portal.gameplayStart();
}

// ---------- Commandes ----------
function toWorld(e) { return (e.clientX - OX) / S; }
let holding = false;
cv.addEventListener('pointerdown', e => { Snd.init(); if (G.state !== 'play') return; holding = true; G.aim = toWorld(e); });
addEventListener('pointermove', e => { if (G.state === 'play' && (holding || e.pointerType === 'mouse')) G.aim = toWorld(e); });
addEventListener('pointerup', e => { if (holding && G.state === 'play') { G.aim = toWorld(e); drop(); } holding = false; });
addEventListener('pointercancel', () => { holding = false; });
const keys = {};
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space', 'Enter', 'ArrowDown', 'KeyS'].includes(e.code)) { if (!e.repeat) { if (G.state === 'result') relaunch(); else if (G.state === 'play') drop(); } e.preventDefault(); }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (G.state === 'play') pause(); else if (G.state === 'pause' && !$('#pause').classList.contains('hide')) resumeGame(); }
});
addEventListener('keyup', e => { keys[e.code] = false; });
setInterval(() => { if (G.state !== 'play') return; const d = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA || keys.KeyQ ? 1 : 0); if (d) G.aim = Math.max(0, Math.min(TW, G.aim + d * 6)); }, 16);
addEventListener('contextmenu', e => e.preventDefault());
function pause() { if (G.state !== 'play') return; G.state = 'pause'; holding = false; for (const k in keys) keys[k] = false; Portal.gameplayStop(); show('#pause'); }
function resumeGame() { G.state = 'play'; show(null); Portal.gameplayStart(); }
// Onglet caché ou iframe du portail qui perd le focus : portal.js coupe le son et appelle Portal.onHide → pause
Portal.onHide = pause;

function usePower(k) {
  if (G.state !== 'play') return;
  if (G.armed === k) { G.armed = null; save.pw[k]++; store(); powersUI(); hint(''); return; } // annuler : on rend la charge
  const fire = () => {
    if (k === 'shake') doShake();
    else { if (G.armed) save.pw[G.armed]++; G.armed = k; hint(t().armed[k]); }
    store(); powersUI();
  };
  if (save.pw[k] > 0) { save.pw[k]--; fire(); return; }
  G.state = 'pause'; Portal.gameplayStop();
  Portal.rewarded(ok => {
    G.state = 'play'; Portal.gameplayStart();
    if (ok) { toast(t().gotPw); fire(); } else toast(t().noad);
  });
}
$('#pBomb').onclick = () => usePower('bomb');
$('#pShake').onclick = () => usePower('shake');
$('#pPearl').onclick = () => usePower('pearl');
$('#pauseBtn').onclick = pause;
$('#pResume').onclick = resumeGame;
$('#pQuit').onclick = () => { G.state = 'play'; finish(); };

$('#playBtn').onclick = start;
$('#shopBtn').onclick = () => openShop('pw', '#menu');
$('#themeBtn').onclick = () => openShop('th', '#menu');
$('#rShop').onclick = () => openShop('pw', '#result');
$('#shopBack').onclick = () => { texts(); show(shopFrom); };
$('#shopGo').onclick = relaunch;
$('#rAgain').onclick = relaunch;
$('#rHome').onclick = () => { G.state = 'menu'; menuTank(); texts(); show('#menu'); };
$('#moreBtn').onclick = () => show('#more');
$('#moreBack').onclick = () => show('#menu');
$('#langBtn').onclick = () => { LANG = LANG === 'fr' ? 'en' : 'fr'; save.lang = LANG; store(); texts(); };
$('#sndBtn').onclick = () => { save.snd = !save.snd; Snd.init(); Snd.setOn(save.snd); store(); texts(); };
$('#vAd').onclick = () => {
  $('#vAd').disabled = true;
  Portal.rewarded(ok => {
    if (ok && G.state === 'revive') revive();
    else { $('#vAd').disabled = false; toast(t().noad); }
  });
};
$('#vNo').onclick = () => { if (!Portal.busy && G.state === 'revive') { G.state = 'play'; finish(); } };
$('#x2Btn').onclick = () => {
  const b = $('#x2Btn'); b.disabled = true;
  Portal.rewarded(ok => {
    if (ok) { save.pearls += lastEarn; store(); $('#rPearls').textContent = lastEarn * 2; b.textContent = t().x2done; Snd.buy(); texts(); }
    else { b.disabled = false; toast(t().noad); }
  });
};
$('#giftBtn').onclick = () => {
  const b = $('#giftBtn');
  if (save.gift !== today()) {
    const g = giftAmt(); save.gift = today(); save.pearls += g; store(); Snd.init(); Snd.buy(); b.dataset.g = g; texts(); toast('+' + g + ' 🦪'); return;
  }
  if (!b.dataset.g) return;
  b.disabled = true;
  Portal.rewarded(ok => { b.disabled = false; if (ok) { const g = +b.dataset.g; save.pearls += g; b.dataset.g = ''; store(); toast('+' + g + ' 🦪'); } else toast(t().noad); texts(); });
};

(async () => {
  await Portal.init(); load();
  LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  menuTank(); texts(); Portal.loaded(); requestAnimationFrame(loop);
})();

window.__game = { G, get save() { return save; }, start, drop, finish, texts, addBody, TIERS, usePower };
})();
