// Cochon Kart : courses de karts vues de dessus contre 5 cochons, 3 tours, dérapages turbo et bonus absurdes.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, K = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; K = Math.max(0.5, Math.min(1.2, Math.min(W, H) / (W > H ? 640 : 520)));
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
}
addEventListener('resize', resize); resize();

// ---------- Textes ----------
const TXT = {
  fr: {
    title: 'Cochon Kart', titleHtml: 'Cochon<span>Kart</span>', paused: '⏸ Pause · touche pour reprendre',
    sub: 'Tiens un virage pour déraper, lâche pour le turbo !', play: 'COURIR !', up: '🔧 Améliorer', karts: '🛒 Karts',
    stats: (c, w) => `Trophées : ${c} · Victoires : ${w}`, tracks: 'Circuits', back: 'Retour', go: 'Courir !', max: 'MAX', wear: 'Choisir', worn: 'Choisi',
    lap: 'Tour', last: 'DERNIER TOUR !', place: ['1er', '2e', '3e', '4e', '5e', '6e'], res: ['VICTOIRE !', 'Bien joué !', 'Sur le podium !', 'Pas mal…', 'Aïe…', 'Lanterne rouge !'],
    hint: 'Touche à gauche / à droite pour tourner', hint2: 'Tiens le virage = dérapage, lâche = TURBO', go1: 'GO !', rocket: 'DÉPART CANON !',
    x2: '📺 Doubler les pièces', x2done: 'Pièces doublées !', again: 'Rejouer', next: 'Circuit suivant ▶', home: 'Menu', upT: 'Améliorations', kartT: 'Karts',
    gift: g => `🎁 Cadeau du jour : ${g} 🪙`, giftAd: '📺 Doubler le cadeau', noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
    locked: 'Monte sur le podium du circuit d’avant', unlock: n => `Nouveau circuit : ${n} !`, rec: 'NOUVEAU TROPHÉE !',
    bonus: '📺 Partir avec un Cochon géant', bonusOn: '🐷 Cochon géant prêt !', more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons',
    turbo: ['', 'Turbo !', 'SUPER TURBO !', 'ULTRA TURBO !'],
    It: { poo: 'Bouse !', sausage: 'Saucisse guidée !', rum: 'Rhum turbo !', fart: 'PET ATOMIQUE !', giant: 'COCHON GÉANT !' },
    hitBy: { poo: 'Glissade !', sausage: 'Saucissé !', fart: 'Asphyxié !', giant: 'Écrasé !', bump: '' },
    T: ['La Ferme', 'La Plage', 'Le Port Pirate', 'Le Volcan', 'La Grosse Cuite'],
    Td: ['Boue et bottes de foin', 'Sable et parasols', 'Pontons au-dessus de l’eau', 'Ne tombe pas dans la lave', 'Le circuit tangue…'],
    U: { engine: ['Moteur', 'Vitesse maximale'], tires: ['Pneus', 'Tourne mieux, moins freiné hors piste'], turbo: ['Turbo', 'Dérapages plus forts'], luck: ['Groin porte-bonheur', 'Meilleurs bonus'] },
    Kn: { kart: 'Kart rose', tub: 'Baignoire', caddie: 'Caddie', barrel: 'Tonneau', tractor: 'Tracteur', rocket: 'Fusée', gold: 'Kart en or' },
    bots: ['Jambonneau', 'Saucisson', 'Truffe', 'Lardon', 'Rillette'], you: 'Toi',
  },
  en: {
    title: 'Pig Kart', titleHtml: 'Pig<span>Kart</span>', paused: '⏸ Paused · tap to resume',
    sub: 'Hold a turn to drift, let go for a turbo!', play: 'RACE!', up: '🔧 Upgrades', karts: '🛒 Karts',
    stats: (c, w) => `Trophies: ${c} · Wins: ${w}`, tracks: 'Tracks', back: 'Back', go: 'Race!', max: 'MAX', wear: 'Pick', worn: 'Picked',
    lap: 'Lap', last: 'FINAL LAP!', place: ['1st', '2nd', '3rd', '4th', '5th', '6th'], res: ['VICTORY!', 'Well done!', 'On the podium!', 'Not bad…', 'Ouch…', 'Dead last!'],
    hint: 'Tap left / right to steer', hint2: 'Hold a turn = drift, let go = TURBO', go1: 'GO!', rocket: 'ROCKET START!',
    x2: '📺 Double coins', x2done: 'Coins doubled!', again: 'Play again', next: 'Next track ▶', home: 'Menu', upT: 'Upgrades', kartT: 'Karts',
    gift: g => `🎁 Daily gift: ${g} 🪙`, giftAd: '📺 Double the gift', noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
    locked: 'Finish on the podium of the previous track', unlock: n => `New track: ${n}!`, rec: 'NEW TROPHY!',
    bonus: '📺 Start with a Giant Pig', bonusOn: '🐷 Giant Pig ready!', more: '🐷 More pig games', moreT: 'Pig games',
    turbo: ['', 'Turbo!', 'SUPER TURBO!', 'ULTRA TURBO!'],
    It: { poo: 'Cow pie!', sausage: 'Homing sausage!', rum: 'Rum turbo!', fart: 'ATOMIC FART!', giant: 'GIANT PIG!' },
    hitBy: { poo: 'Slipped!', sausage: 'Sausaged!', fart: 'Gassed!', giant: 'Squashed!', bump: '' },
    T: ['The Farm', 'The Beach', 'Pirate Harbour', 'The Volcano', 'The Big Hangover'],
    Td: ['Mud and hay bales', 'Sand and umbrellas', 'Docks over the water', 'Don’t fall in the lava', 'The track is wobbling…'],
    U: { engine: ['Engine', 'Top speed'], tires: ['Tyres', 'Better turning, less off-road slowdown'], turbo: ['Turbo', 'Stronger drift boosts'], luck: ['Lucky snout', 'Better items'] },
    Kn: { kart: 'Pink kart', tub: 'Bathtub', caddie: 'Shopping cart', barrel: 'Barrel', tractor: 'Tractor', rocket: 'Rocket', gold: 'Golden kart' },
    bots: ['Hamhock', 'Salami', 'Truffle', 'Bacon', 'Rillette'], you: 'You',
  },
};
let LANG = 'fr';
const t = () => TXT[LANG];

const UPS = [['engine', '🔥', 120, 5], ['tires', '🛞', 100, 5], ['turbo', '💨', 140, 5], ['luck', '🍀', 160, 5]];
const cost = (k, lv) => { const b = UPS.find(u => u[0] === k)[2]; return Math.round(b * Math.pow(2.1, lv) / 5) * 5; };
const maxLv = k => UPS.find(u => u[0] === k)[3];
const KARTS = [['kart', 0, '🏎️'], ['tub', 300, '🛁'], ['caddie', 800, '🛒'], ['barrel', 1600, '🛢️'], ['tractor', 3000, '🚜'], ['rocket', 6000, '🚀'], ['gold', 12000, '✨']];
const ITEMS = { poo: '💩', sausage: '🌭', rum: '🍾', fart: '💨', giant: '🐷' };
const LAPS = 3, HW = 100;

let save = { coins: 0, wins: 0, races: 0, lv: { engine: 0, tires: 0, turbo: 0, luck: 0 }, karts: ['kart'], kart: 'kart', best: [], track: 0, gift: '', snd: true, lang: '' };
function load() { try { const s = JSON.parse(Portal.get('ck_save') || 'null'); if (s) { save = Object.assign(save, s); save.lv = Object.assign({ engine: 0, tires: 0, turbo: 0, luck: 0 }, s.lv); } } catch (e) {} }
function store() { Portal.set('ck_save', JSON.stringify(save)); }
const unlocked = i => i === 0 || (save.best[i - 1] || 9) <= 3;

// ---------- Circuits ----------
// Points de contrôle (spline fermée), thème, et règle hors piste (deadly = on tombe)
const TRACKS = [
  { pts: [[0, 0], [800, -100], [1400, 0], [1650, 420], [1300, 820], [900, 650], [580, 920], [100, 820], [-220, 400]],
    ground: '#6cc04a', road: '#c8a070', edge: ['#fff', '#e8303a'], deco: ['tree', 'hay', 'flower', 'pigpen'], mud: 4, deadly: false },
  { pts: [[0, 0], [600, -220], [1200, -100], [1520, 300], [1180, 540], [800, 420], [650, 800], [1000, 950], [1450, 1050], [1300, 1400], [600, 1450], [0, 1120], [-320, 600]],
    ground: '#f2d79a', road: '#8a8f99', edge: ['#fff', '#3fa9ff'], deco: ['palm', 'umbrella', 'crab', 'castle'], mud: 3, deadly: false },
  { pts: [[0, 0], [520, 0], [900, -320], [1420, -220], [1540, 260], [1000, 300], [900, 620], [1500, 900], [850, 1260], [300, 960], [420, 520], [-120, 420]],
    ground: '#2a7ab0', road: '#b07a42', edge: ['#7a4a24', '#5a3a1e'], deco: ['buoy', 'boat', 'fin', 'buoy'], mud: 0, deadly: true, planks: true },
  { pts: [[0, 0], [700, -150], [1320, 100], [1220, 620], [720, 520], [520, 820], [920, 1120], [1520, 1000], [1720, 1520], [1000, 1720], [200, 1520], [-220, 900]],
    ground: '#ff5a1a', road: '#4a4048', edge: ['#222', '#ffcf3f'], deco: ['rock', 'bubble', 'rock', 'skull'], mud: 0, deadly: true, lava: true },
  { pts: [[0, 0], [420, -320], [820, 0], [1220, -320], [1640, 0], [1720, 520], [1300, 820], [900, 600], [500, 900], [100, 720], [-220, 320]],
    ground: '#8a4ac8', road: '#3a2a5a', edge: ['#ff4fd8', '#ffcf3f'], deco: ['bottle', 'star', 'bottle', 'flower'], mud: 3, deadly: false, sway: true },
];
let TR = null; // circuit en cours : { S: échantillons [{x,y,tx,ty}], L, path, deco, mud, boxes, coins }
function buildTrack(i) {
  const def = TRACKS[i], P = def.pts, n = P.length, dense = [];
  for (let k = 0; k < n; k++) {
    const p0 = P[(k - 1 + n) % n], p1 = P[k], p2 = P[(k + 1) % n], p3 = P[(k + 2) % n];
    for (let j = 0; j < 40; j++) {
      const u = j / 40, u2 = u * u, u3 = u2 * u;
      dense.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]);
    }
  }
  // rééchantillonnage tous les 10 unités
  const S = []; let acc = 0, step = 10;
  S.push({ x: dense[0][0], y: dense[0][1] });
  for (let k = 1; k <= dense.length; k++) {
    let a = dense[k - 1], b = dense[k % dense.length], seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (acc + seg >= step) { const r = (step - acc) / seg; const nx = a[0] + (b[0] - a[0]) * r, ny = a[1] + (b[1] - a[1]) * r; S.push({ x: nx, y: ny }); a = [nx, ny]; seg = Math.hypot(b[0] - a[0], b[1] - a[1]); acc = 0; }
    acc += seg;
  }
  if (Math.hypot(S[S.length - 1].x - S[0].x, S[S.length - 1].y - S[0].y) < 5) S.pop();
  let N = S.length;
  // la ligne de départ va sur la partie la plus droite du circuit (on ne sort pas de la piste dès le départ)
  const dir = k => Math.atan2(S[(k + 1) % N].y - S[k].y, S[(k + 1) % N].x - S[k].x);
  let bestK = 0, bestC = 1e9;
  for (let k = 0; k < N; k++) { let c = 0; for (let o = -25; o < 45; o++) { const a = (k + o + N) % N; c += Math.abs(angDiff(dir(a), dir((a + 1) % N))); } if (c < bestC) { bestC = c; bestK = k; } }
  S.push(...S.splice(0, bestK));
  for (let k = 0; k < N; k++) { const a = S[(k - 1 + N) % N], b = S[(k + 1) % N], l = Math.hypot(b.x - a.x, b.y - a.y); S[k].tx = (b.x - a.x) / l; S[k].ty = (b.y - a.y) / l; }
  const path = new Path2D(); S.forEach((p, k) => k ? path.lineTo(p.x, p.y) : path.moveTo(p.x, p.y)); path.closePath();
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9; for (const p of S) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
  const T = { i, def, S, N, L: N * 10, path, box: [minX, minY, maxX, maxY] };
  // déco hors piste (graine fixe pour que le circuit soit toujours le même)
  let seed = 1234 + i * 99; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  T.deco = [];
  for (let k = 0; k < 600 && T.deco.length < 140; k++) {
    const x = minX - 500 + R() * (maxX - minX + 1000), y = minY - 500 + R() * (maxY - minY + 1000);
    if (nearest(T, x, y).dist > HW + 70) T.deco.push({ x, y, ty: def.deco[(R() * def.deco.length) | 0], r: 0.7 + R() * 0.7, ph: R() * 6 });
  }
  T.at = (s, d) => { const k = ((Math.round(s / 10) % N) + N) % N, p = S[k]; return { x: p.x - p.ty * d, y: p.y + p.tx * d, a: Math.atan2(p.ty, p.tx) }; };
  T.mud = []; for (let k = 0; k < def.mud; k++) { const p = T.at(T.L * (0.15 + 0.7 * (k + 0.5) / def.mud), (R() - 0.5) * HW * 1.1); T.mud.push({ x: p.x, y: p.y, r: 38 + R() * 18 }); }
  T.boxes = []; for (const f of [0.2, 0.5, 0.78]) for (const d of [-0.6, -0.2, 0.2, 0.6]) { const p = T.at(T.L * f, d * HW); T.boxes.push({ x: p.x, y: p.y, cd: 0 }); }
  T.coinDefs = []; for (const f of [0.1, 0.35, 0.64, 0.9]) { const side = (R() - 0.5) * 1.2; for (let k = 0; k < 7; k++) { const p = T.at(T.L * f + k * 34, (side + Math.sin(k / 6 * Math.PI) * 0.3 * Math.sign(side || 1)) * HW); T.coinDefs.push({ x: p.x, y: p.y }); } }
  return T;
}
// point de la ligne centrale le plus proche ; hint = index de départ pour une recherche locale
function nearest(T, x, y, hint) {
  const S = T.S, N = S.length; let best = 1e18, bi = 0;
  if (hint == null) { for (let k = 0; k < N; k++) { const d = (S[k].x - x) ** 2 + (S[k].y - y) ** 2; if (d < best) { best = d; bi = k; } } }
  else { for (let o = -18; o <= 18; o++) { const k = (hint + o + N) % N, d = (S[k].x - x) ** 2 + (S[k].y - y) ** 2; if (d < best) { best = d; bi = k; } } }
  const p = S[bi], lat = (x - p.x) * -p.ty + (y - p.y) * p.tx;
  return { i: bi, dist: Math.sqrt(best), lat };
}

// ---------- Son ----------
const Snd = {
  ac: null, master: null, eng: null,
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
  engine(on) {
    if (!this.ac) return;
    if (on && !this.eng) {
      const o = this.ac.createOscillator(), f = this.ac.createBiquadFilter(), g = this.ac.createGain();
      o.type = 'sawtooth'; o.frequency.value = 60; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0.05;
      o.connect(f); f.connect(g); g.connect(this.master); o.start(); this.eng = { o, g };
    } else if (!on && this.eng) { try { this.eng.o.stop(); } catch (e) {} this.eng = null; }
  },
  rev(v) { if (this.eng) this.eng.o.frequency.value = 50 + v * 0.22; },
  beep(hi) { this.tone('square', hi ? 880 : 440, hi ? 880 : 440, hi ? 0.5 : 0.2, 0.15); },
  coin() { this.tone('square', 990, 1320, 0.06, 0.08); this.tone('square', 1320, 1760, 0.08, 0.06, 0.05); },
  box() { [660, 880, 1100].forEach((f, i) => this.tone('triangle', f, f, 0.07, 0.12, i * 0.05)); },
  boost() { this.hiss(0.5, 0.4, 3000); this.tone('sawtooth', 200, 700, 0.35, 0.12); },
  hit() { this.hiss(0.4, 0.6, 900); this.tone('sawtooth', 300, 80, 0.3, 0.2); },
  fart() { this.tone('sawtooth', 90, 40, 0.8, 0.35); this.hiss(0.9, 0.5, 400); },
  splash() { this.hiss(0.8, 0.8, 2500); },
  oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.16); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.13, 0.13); },
  drift() { this.hiss(0.15, 0.12, 5000); },
  lap() { [523, 659, 784].forEach((f, i) => this.tone('square', f, f, 0.1, 0.12, i * 0.08)); },
  win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone('square', f, f * 1.01, 0.14, 0.13, i * 0.1)); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
};
Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };

// ---------- Course ----------
const BOT_COL = ['#3fa9ff', '#5ad16a', '#ffcf3f', '#b05aff', '#ff9a2a'];
const BOT_SKIN = ['kart', 'barrel', 'tractor', 'tub', 'caddie'];
const G = { state: 'menu', t: 0, cd: 0, karts: [], me: null, traps: [], proj: [], parts: [], coins: [], fin: 0, camA: 0, camX: 0, camY: 0, shake: 0, wob: 0, place: 6, bonus: false, rocketOk: false, endT: 0, lapShown: 1 };
const rnd = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return d; };

function mkKart(slot, bot) {
  const row = Math.floor(slot / 2), side = slot % 2 ? 1 : -1;
  const p = TR.at(-60 - row * 70 - (slot % 2) * 25, side * 40);
  return { x: p.x, y: p.y, a: p.a, v: 0, bot, si: nearest(TR, p.x, p.y).i, p: -60 - row * 70 - (slot % 2) * 25, lap: 1, done: false, finT: 0,
    steer: 0, hold: 0, drift: 0, dc: 0, boost: 0, spin: 0, vis: 0, giant: 0, rum: 0, fall: 0, mud: 0, inv: 0, item: null, roll: 0, useT: 0,
    lane: rnd(-0.45, 0.45), laneT: 0, skill: 0, col: '#ff6b9a', skin: save.kart, name: '' };
}
function newRace(ti) {
  TR = buildTrack(ti); save.track = ti;
  G.karts = []; G.traps = []; G.proj = []; G.parts = []; G.fin = 0; G.t = 0; G.cd = 3.6; G.endT = 0; G.lapShown = 1; G.rocketOk = false;
  const names = t().bots;
  for (let s = 0; s < 6; s++) {
    const me = s === 5, k = mkKart(s, !me);
    if (me) { k.name = t().you; G.me = k; if (G.bonus) { k.item = 'giant'; G.bonus = false; } }
    else { k.col = BOT_COL[s]; k.skin = BOT_SKIN[s]; k.name = names[s]; k.skill = (4 - s) * 0.015 + ti * 0.035 + rnd(-0.01, 0.01); }
    G.karts.push(k);
  }
  G.coins = TR.coinDefs.map(c => ({ x: c.x, y: c.y, dead: false }));
  G.camA = G.me.a; G.camX = G.me.x; G.camY = G.me.y;
}
const stats = k => k.bot
  ? { vmax: 440 * (0.9 + k.skill), turn: 2.7, off: 0.55, tb: 1, luck: 0 }
  : { vmax: 440 * (1 + 0.045 * save.lv.engine), turn: 2.55 * (1 + 0.05 * save.lv.tires), off: 0.5 + 0.07 * save.lv.tires, tb: 1 + 0.15 * save.lv.turbo, luck: save.lv.luck };

function fx(x, y, n, col, sp = 200, life = 0.6, sz = 4, kind) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * rnd(0.6, 1.4), kind }); } }
function banner(txt, sub) {
  const b = $('#banner'); b.textContent = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.add('hide'), 1300);
}
const rankOf = k => G.karts.filter(o => o !== k && (o.done && (!k.done || o.finT < k.finT) || !o.done && !k.done && o.p > k.p)).length + 1;

function spinOut(k, why) {
  if (k.giant > 0 || k.spin > 0 || k.inv > 0 || k.fall > 0) return false;
  k.spin = why === 'sausage' ? 1.3 : 1.0; k.drift = 0; k.dc = 0; k.boost = 0;
  fx(k.x, k.y, 14, why === 'poo' ? '#6b4a1a' : '#fff', 220, 0.6, 5);
  if (k === G.me) { Snd.hit(); Snd.oink(); G.shake = 12; if (t().hitBy[why]) banner(t().hitBy[why]); }
  return true;
}
function rollItem(k) {
  const r = rankOf(k), luck = stats(k).luck, pool = [];
  const add = (it, w) => { for (let i = 0; i < w; i++) pool.push(it); };
  if (r <= 2) { add('poo', 5); add('fart', 3); add('sausage', 2); add('rum', 1 + luck); }
  else if (r <= 4) { add('poo', 2); add('fart', 2); add('sausage', 4); add('rum', 3 + luck); add('giant', luck > 2 ? 1 : 0); }
  else { add('sausage', 4); add('rum', 4 + luck); add('giant', 2 + luck); add('fart', 1); }
  return pool[(Math.random() * pool.length) | 0];
}
function useItem(k) {
  const it = k.item; if (!it || k.roll > 0 || k.spin > 0 || k.fall > 0) return;
  k.item = null; const me = k === G.me;
  if (it === 'poo') { G.traps.push({ ty: 'poo', x: k.x - Math.cos(k.a) * 34, y: k.y - Math.sin(k.a) * 34, own: k, safe: 0.6 }); if (me) Snd.tone('sine', 300, 120, 0.2, 0.25); }
  else if (it === 'sausage') {
    const r = rankOf(k); const target = G.karts.find(o => o !== k && rankOf(o) === r - 1) || null;
    G.proj.push({ x: k.x + Math.cos(k.a) * 30, y: k.y + Math.sin(k.a) * 30, a: k.a, v: Math.max(760, k.v + 300), target, own: k, life: 4 }); if (me) Snd.tone('square', 600, 200, 0.3, 0.15);
  }
  else if (it === 'rum') { k.boost = 2.6; k.rum = 6; if (me) { Snd.boost(); Snd.tone('sine', 220, 120, 0.3, 0.3); } }
  else if (it === 'fart') {
    fx(k.x, k.y, 40, '#8ad04a', 420, 0.9, 9, 'cloud'); G.parts.push({ x: k.x, y: k.y, vx: 0, vy: 0, life: 0.6, max: 0.6, col: '#8ad04a', sz: 0, kind: 'ring' });
    for (const o of G.karts) if (o !== k && Math.hypot(o.x - k.x, o.y - k.y) < 260) spinOut(o, 'fart');
    if (me || Math.hypot(G.me.x - k.x, G.me.y - k.y) < 500) Snd.fart();
  }
  else if (it === 'giant') { k.giant = 5.5; k.boost = Math.max(k.boost, 1); if (me) { Snd.oink(); Snd.boost(); Portal.happy(); } }
  if (me) banner(t().It[it]);
}

function stepKart(k, dt) {
  const st = stats(k);
  if (k.fall > 0) {
    k.fall -= dt; k.v *= 0.9;
    if (k.fall <= 0) { const p = TR.S[k.si]; k.x = p.x; k.y = p.y; k.a = Math.atan2(p.ty, p.tx); k.v = 0; k.inv = 1.5; k.spin = 0; }
    return;
  }
  // pilotage
  let target = 0;
  if (k.bot || k.done || G.auto) {
    const look = TR.S[(k.si + 16 + Math.round(k.v / 40)) % TR.N];
    k.laneT -= dt; if (k.laneT <= 0) { k.laneT = rnd(1.5, 4); k.lane = rnd(-0.5, 0.5); }
    const tx = look.x - look.ty * k.lane * HW, ty = look.y + look.tx * k.lane * HW;
    const d = angDiff(k.a, Math.atan2(ty - k.y, tx - k.x)); target = Math.max(-1, Math.min(1, d * 2.6));
    // bonus des bots
    if (k.item && k.roll <= 0 && !k.done && k.bot) { k.useT -= dt; if (k.useT <= 0) useItem(k); }
    if (!k.done && Math.random() < dt * 0.06 && k.v > 300) k.boost = Math.max(k.boost, 0.6);
  } else target = input();
  k.steer += Math.max(-dt * 9, Math.min(dt * 9, target - k.steer));
  const s = k.spin > 0 ? 0 : k.steer;
  // dérapage (joueur seulement) : tenir un virage, lâcher = turbo
  if (!k.bot && !k.done) {
    if (Math.abs(target) > 0.5 && k.v > st.vmax * 0.5 && k.spin <= 0) {
      k.hold += dt;
      if (!k.drift && k.hold > 0.22) { k.drift = Math.sign(target); k.dc = 0; Snd.drift(); }
      if (k.drift && Math.sign(target) !== k.drift) releaseDrift(k, st);
    } else { k.hold = 0; if (k.drift) releaseDrift(k, st); }
    if (k.drift) { const before = turboLv(k.dc); k.dc += dt * st.tb; const lv = turboLv(k.dc); if (lv > before) Snd.tone('square', 600 + lv * 200, 900 + lv * 200, 0.08, 0.1);
      if (Math.random() < 0.7) { const c = ['#fff', '#3fa9ff', '#ff9a2a', '#ff4fd8'][lv]; const bx = k.x - Math.cos(k.a) * 16, by = k.y - Math.sin(k.a) * 16; fx(bx - Math.sin(k.a) * 12, by + Math.cos(k.a) * 12, 1, c, 60, 0.3, 3); fx(bx + Math.sin(k.a) * 12, by - Math.cos(k.a) * 12, 1, c, 60, 0.3, 3); } }
  }
  const turn = st.turn * (k.drift ? 1.25 : 1) * Math.min(1, 0.3 + k.v / 250);
  k.a += s * turn * dt;
  // vitesse
  let vmax = st.vmax;
  const n = nearest(TR, k.x, k.y, k.si);
  let ds = n.i - k.si; if (ds > TR.N / 2) ds -= TR.N; if (ds < -TR.N / 2) ds += TR.N; k.si = n.i; k.p += ds * 10;
  const off = Math.abs(n.lat) > HW;
  if (off && k.giant <= 0) vmax *= st.off;
  if (k.mud > 0) { k.mud -= dt; vmax *= 0.5; }
  if (k.boost > 0) { k.boost -= dt; vmax *= 1.38; }
  if (k.giant > 0) { k.giant -= dt; vmax *= 1.12; }
  if (k.rum > 0) k.rum -= dt;
  if (k.inv > 0) k.inv -= dt;
  if (k.bot && !k.done) { // élastique : les bots ne lâchent pas le joueur, sans tricher trop
    const gap = k.p - G.me.p; vmax *= gap > 350 ? 0.86 : gap > 120 ? 0.95 : gap < -500 ? 1.14 : gap < -200 ? 1.06 : 1;
    vmax *= 1 - 0.35 * Math.min(1, Math.abs(k.steer) * (k.v / 440) * 0.6);
  }
  if (k.done && !k.bot) vmax *= 0.7;
  if (k.spin > 0) { k.spin -= dt; k.vis += dt * 14; k.v *= Math.exp(-2.2 * dt); }
  else { k.vis *= Math.exp(-10 * dt); const acc = k.boost > 0 ? 3.5 : 1.5; k.v += (vmax - k.v) * Math.min(1, acc * dt); }
  if (off && k.v > 200 && Math.random() < 0.3) fx(k.x, k.y, 1, TR.def.lava ? '#ffcf3f' : TR.def.planks ? '#8ad0ff' : '#8a6a3a', 80, 0.4, 4);
  k.x += Math.cos(k.a) * k.v * dt; k.y += Math.sin(k.a) * k.v * dt;
  // bords du circuit
  if (TR.def.deadly && Math.abs(n.lat) > HW + 22 && k.giant <= 0) {
    k.fall = 0.9; k.drift = 0; k.dc = 0;
    if (k === G.me) { Snd.splash(); Snd.oink(); G.shake = 10; }
    fx(k.x, k.y, 24, TR.def.lava ? '#ff9a2a' : '#8ad0ff', 300, 0.8, 6);
  } else if (Math.abs(n.lat) > HW + 80) {
    const p = TR.S[n.i], lim = Math.sign(n.lat) * (HW + 80);
    k.x = p.x - p.ty * lim; k.y = p.y + p.tx * lim; k.v *= Math.exp(-3 * dt);
    const tg = Math.atan2(p.ty, p.tx); k.a += angDiff(k.a, tg) * Math.min(1, dt * 4);
  }
  // boue
  for (const m of TR.mud) if (Math.hypot(k.x - m.x, k.y - m.y) < m.r && k.giant <= 0) { if (k.mud <= 0 && k === G.me) Snd.hiss(0.3, 0.3, 600); k.mud = 0.3; if (Math.random() < 0.4) fx(k.x, k.y, 1, '#6b4a1a', 120, 0.5, 5); }
  // caisses à bonus
  for (const b of TR.boxes) if (b.cd <= 0 && Math.hypot(k.x - b.x, k.y - b.y) < 30) {
    b.cd = 2.5; fx(b.x, b.y, 12, '#ffcf3f', 200, 0.5, 4);
    if (!k.item && !k.done) { k.item = rollItem(k); k.roll = k.bot ? 0 : 1; k.useT = rnd(1, 5); if (k === G.me) Snd.box(); }
  }
  if (k.roll > 0) { k.roll -= dt; if (k.roll <= 0 && k === G.me) Snd.tone('square', 880, 1320, 0.1, 0.12); }
  // tours
  const lap = Math.min(LAPS, Math.floor(k.p / TR.L) + 1);
  if (lap > k.lap) { k.lap = lap; if (k === G.me) { Snd.lap(); if (lap === LAPS) banner(t().last); else banner(t().lap + ' ' + lap + '/' + LAPS); } }
  if (!k.done && k.p >= LAPS * TR.L) { k.done = true; k.finT = G.t; k.place = ++G.fin; if (k === G.me) finishMe(); }
}
const turboLv = dc => dc > 2.3 ? 3 : dc > 1.4 ? 2 : dc > 0.6 ? 1 : 0;
function releaseDrift(k, st) {
  const lv = turboLv(k.dc); k.drift = 0; k.dc = 0;
  if (lv) { k.boost = Math.max(k.boost, [0, 0.55, 0.95, 1.45][lv] * (0.85 + 0.15 * st.tb)); Snd.boost(); banner(t().turbo[lv]); fx(k.x, k.y, 10, ['#fff', '#3fa9ff', '#ff9a2a', '#ff4fd8'][lv], 200, 0.4, 5); }
}

function step(dt) {
  if (G.cd > 0) {
    const before = Math.ceil(G.cd); G.cd -= dt; const now = Math.ceil(G.cd);
    if (now !== before && now > 0 && now <= 3) { count(now); Snd.beep(false); }
    if (G.cd < 0.3 && input() !== 0) G.rocketOk = true; // touché pile au départ
    if (G.cd <= 0) { count(t().go1); Snd.beep(true); Snd.engine(true); if (G.rocketOk) { G.me.boost = 1.2; banner(t().rocket); Snd.boost(); } }
    return;
  }
  G.t += dt;
  for (const k of G.karts) stepKart(k, dt);
  // chocs entre karts
  for (let i = 0; i < G.karts.length; i++) for (let j = i + 1; j < G.karts.length; j++) {
    const a = G.karts[i], b = G.karts[j]; if (a.fall > 0 || b.fall > 0) continue;
    const ra = a.giant > 0 ? 34 : 17, rb = b.giant > 0 ? 34 : 17, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d < ra + rb && d > 0.01) {
      if (a.giant > 0 && b.giant <= 0) { spinOut(b, 'giant'); continue; } if (b.giant > 0 && a.giant <= 0) { spinOut(a, 'giant'); continue; }
      const push = (ra + rb - d) / 2, ux = dx / d, uy = dy / d; a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
      if ((a === G.me || b === G.me) && Math.random() < 0.3) { Snd.tone('square', 150, 90, 0.08, 0.12); fx((a.x + b.x) / 2, (a.y + b.y) / 2, 4, '#ffcf3f', 150, 0.3, 3); }
    }
  }
  // pièges
  for (const tr of G.traps) {
    if (tr.safe > 0) tr.safe -= dt;
    for (const k of G.karts) if (!tr.dead && (k !== tr.own || tr.safe <= 0) && k.fall <= 0 && Math.hypot(k.x - tr.x, k.y - tr.y) < 26) { tr.dead = true; spinOut(k, 'poo'); }
  }
  G.traps = G.traps.filter(x => !x.dead);
  // saucisses guidées
  for (const p of G.proj) {
    p.life -= dt;
    if (p.target && !p.target.done) { const d = angDiff(p.a, Math.atan2(p.target.y - p.y, p.target.x - p.x)); p.a += Math.max(-4 * dt, Math.min(4 * dt, d)); }
    else { const n = nearest(TR, p.x, p.y); const q = TR.S[(n.i + 8) % TR.N]; const d = angDiff(p.a, Math.atan2(q.y - p.y, q.x - p.x)); p.a += Math.max(-3 * dt, Math.min(3 * dt, d)); }
    p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt;
    if (Math.random() < 0.6) fx(p.x, p.y, 1, '#fff', 30, 0.35, 4);
    for (const k of G.karts) if (k !== p.own && p.life > 0 && Math.hypot(k.x - p.x, k.y - p.y) < 30) { p.life = 0; spinOut(k, 'sausage'); fx(p.x, p.y, 20, '#e8303a', 300, 0.6, 5); if (Math.hypot(G.me.x - p.x, G.me.y - p.y) < 600) Snd.hit(); }
  }
  G.proj = G.proj.filter(p => p.life > 0);
  for (const b of TR.boxes) if (b.cd > 0) b.cd -= dt;
  // pièces (joueur)
  const me = G.me;
  for (const c of G.coins) if (!c.dead && Math.hypot(me.x - c.x, me.y - c.y) < 30) { c.dead = true; G.got++; Snd.coin(); fx(c.x, c.y, 5, '#ffd23f', 100, 0.3, 3); }
  G.place = me.done ? me.place : rankOf(me);
  if (me.done) { G.endT += 0; }
}

// ---------- Rendu ----------
function drawKart(k) {
  if (k.fall > 0 && k.fall < 0.9) { const s = k.fall / 0.9; if (s < 0.05) return; }
  cx.save(); cx.translate(k.x, k.y);
  let sc = k.giant > 0 ? 2 : 1; if (k.fall > 0) sc *= k.fall / 0.9;
  if (k.inv > 0 && Math.floor(G.t * 12) % 2) cx.globalAlpha = 0.45;
  cx.rotate(k.a + k.vis + (k.drift ? k.drift * 0.35 : 0)); cx.scale(sc, sc);
  const ol = '#2a1a10', col = k.skin === 'gold' ? '#ffd23f' : k.col; cx.lineWidth = 2.5; cx.strokeStyle = ol;
  // ombre
  cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(3, 4, 24, 16, 0, 0, 6.283); cx.fill();
  // flamme de turbo
  if (k.boost > 0) { const f = 14 + Math.random() * 12; cx.fillStyle = k.rum > 0 ? '#b06a2a' : '#ff9a2a'; cx.beginPath(); cx.moveTo(-20, -7); cx.lineTo(-20 - f, 0); cx.lineTo(-20, 7); cx.fill(); cx.fillStyle = '#ffcf3f'; cx.beginPath(); cx.moveTo(-20, -4); cx.lineTo(-20 - f * 0.6, 0); cx.lineTo(-20, 4); cx.fill(); }
  // roues
  cx.fillStyle = '#222'; for (const [wx, wy] of [[-13, -14], [-13, 14], [12, -13], [12, 13]]) { cx.beginPath(); cx.roundRect(wx - 6, wy - 4, 12, 8, 2); cx.fill(); }
  const P = (c, f) => { cx.fillStyle = c; cx.beginPath(); f(); cx.fill(); cx.stroke(); };
  const sk = k.skin;
  if (sk === 'tub') { P('#fff', () => cx.ellipse(0, 0, 22, 14, 0, 0, 6.283)); P('#8ad0ff', () => cx.ellipse(0, 0, 16, 9, 0, 0, 6.283)); }
  else if (sk === 'caddie') { P('#c8d0d8', () => cx.roundRect(-20, -13, 40, 26, 3)); cx.strokeStyle = '#8a929a'; cx.lineWidth = 1.5; cx.beginPath(); for (let i = -14; i <= 14; i += 7) { cx.moveTo(i, -12); cx.lineTo(i, 12); } cx.moveTo(-19, 0); cx.lineTo(19, 0); cx.stroke(); cx.strokeStyle = ol; cx.lineWidth = 2.5; P(col, () => cx.rect(-25, -12, 4, 24)); }
  else if (sk === 'barrel') { P('#8a5a2a', () => cx.ellipse(0, 0, 21, 15, 0, 0, 6.283)); cx.beginPath(); cx.moveTo(-10, -14); cx.lineTo(-10, 14); cx.moveTo(10, -14); cx.lineTo(10, 14); cx.stroke(); }
  else if (sk === 'tractor') { cx.fillStyle = '#222'; cx.beginPath(); cx.roundRect(-20, -19, 16, 8, 3); cx.roundRect(-20, 11, 16, 8, 3); cx.fill(); P('#e8303a', () => cx.roundRect(-16, -12, 40, 24, 5)); P('#888', () => cx.rect(14, -9, 4, 4)); }
  else if (sk === 'rocket') { P('#e8e8f0', () => { cx.moveTo(28, 0); cx.quadraticCurveTo(14, -14, -18, -11); cx.lineTo(-18, 11); cx.quadraticCurveTo(14, 14, 28, 0); }); P('#e8303a', () => { cx.moveTo(-18, -11); cx.lineTo(-26, -18); cx.lineTo(-14, -11); }); P('#e8303a', () => { cx.moveTo(-18, 11); cx.lineTo(-26, 18); cx.lineTo(-14, 11); }); P('#e8303a', () => cx.arc(20, 0, 4, 0, 6.283)); }
  else { P(col, () => cx.roundRect(-20, -13, 42, 26, 8)); P(col, () => cx.roundRect(16, -15, 8, 30, 3)); cx.fillStyle = '#fff8'; cx.fillRect(0, -3, 14, 6); }
  // pilote cochon vu de dessus
  const pink = '#ffa3bd', dark = '#e86a90';
  P(dark, () => { cx.moveTo(-6, -9); cx.lineTo(-14, -14); cx.lineTo(-11, -5); }); P(dark, () => { cx.moveTo(-6, 9); cx.lineTo(-14, 14); cx.lineTo(-11, 5); });
  P(pink, () => cx.arc(-5, 0, 10, 0, 6.283));
  P(dark, () => cx.ellipse(5, 0, 4, 6, 0, 0, 6.283));
  cx.fillStyle = ol; cx.beginPath(); cx.arc(5.5, -2, 1.2, 0, 6.283); cx.arc(5.5, 2, 1.2, 0, 6.283); cx.fill();
  if (!k.bot) { cx.fillStyle = '#e8303a'; cx.beginPath(); cx.ellipse(-8, 0, 3, 9, 0, 0, 6.283); cx.fill(); }
  cx.restore();
  // nom des bots / flèche du joueur
  if (k.bot && Math.hypot(k.x - G.me.x, k.y - G.me.y) < 700) {
    cx.save(); cx.translate(k.x, k.y); cx.rotate(G.camA + Math.PI / 2); cx.font = '900 13px Nunito'; cx.textAlign = 'center'; cx.lineWidth = 3; cx.strokeStyle = '#2a1a10'; cx.fillStyle = k.col; cx.strokeText(k.name, 0, -30 * sc); cx.fillText(k.name, 0, -30 * sc); cx.restore();
  }
}
function drawDeco(d) {
  const ol = '#2a1a10'; cx.save(); cx.translate(d.x, d.y); cx.scale(d.r, d.r); cx.lineWidth = 3; cx.strokeStyle = ol;
  const P = (c, f) => { cx.fillStyle = c; cx.beginPath(); f(); cx.fill(); cx.stroke(); };
  switch (d.ty) {
    case 'tree': P('#3a8a30', () => cx.arc(0, 0, 34, 0, 6.283)); P('#4aa83a', () => cx.arc(-8, -8, 18, 0, 6.283)); break;
    case 'hay': P('#ffcf3f', () => cx.arc(0, 0, 22, 0, 6.283)); cx.beginPath(); cx.arc(0, 0, 12, 0, 6.283); cx.stroke(); break;
    case 'flower': for (let i = 0; i < 5; i++) P(['#ff6b9a', '#fff', '#ffcf3f'][i % 3], () => cx.arc(Math.cos(i * 1.256) * 10, Math.sin(i * 1.256) * 10, 6, 0, 6.283)); break;
    case 'pigpen': P('#8a5a2a', () => cx.rect(-40, -30, 80, 60)); P('#6b4a1a', () => cx.rect(-32, -22, 64, 44)); P('#ffa3bd', () => cx.arc(Math.sin(G.t + d.ph) * 14, 0, 9, 0, 6.283)); break;
    case 'palm': P('#a0703a', () => cx.arc(0, 0, 7, 0, 6.283)); for (let i = 0; i < 5; i++) P('#3a9a40', () => cx.ellipse(Math.cos(i * 1.256 + d.ph) * 22, Math.sin(i * 1.256 + d.ph) * 22, 22, 8, i * 1.256 + d.ph, 0, 6.283)); break;
    case 'umbrella': for (let i = 0; i < 8; i++) P(i % 2 ? '#fff' : '#e8303a', () => { cx.moveTo(0, 0); cx.arc(0, 0, 32, i * 0.785, (i + 1) * 0.785); cx.closePath(); }); break;
    case 'crab': { const x = Math.sin(G.t * 2 + d.ph) * 20; P('#e8303a', () => cx.ellipse(x, 0, 14, 10, 0, 0, 6.283)); P('#e8303a', () => cx.arc(x - 14, -10, 6, 0, 6.283)); P('#e8303a', () => cx.arc(x + 14, -10, 6, 0, 6.283)); break; }
    case 'castle': P('#e8c070', () => cx.rect(-24, -24, 48, 48)); P('#d8b060', () => cx.rect(-10, -10, 20, 20)); break;
    case 'buoy': { const b = Math.sin(G.t * 2 + d.ph) * 3; P('#e8303a', () => cx.arc(0, b, 14, 0, 6.283)); P('#fff', () => cx.arc(0, b, 6, 0, 6.283)); break; }
    case 'boat': cx.rotate(d.ph); P('#8a5a2a', () => { cx.moveTo(-50, -18); cx.lineTo(40, -18); cx.lineTo(60, 0); cx.lineTo(40, 18); cx.lineTo(-50, 18); cx.closePath(); }); P('#fff4dd', () => cx.rect(-14, -26, 10, 52)); P('#222', () => cx.arc(-10, 0, 7, 0, 6.283)); break;
    case 'fin': { const a = G.t * 0.8 + d.ph; cx.translate(Math.cos(a) * 40, Math.sin(a) * 40); cx.rotate(a + 1.57); P('#5a6a7a', () => { cx.moveTo(-14, 0); cx.lineTo(0, -16); cx.lineTo(14, 0); cx.closePath(); }); break; }
    case 'rock': P('#3a3038', () => { cx.moveTo(-30, 10); cx.lineTo(-18, -24); cx.lineTo(14, -28); cx.lineTo(32, 4); cx.lineTo(10, 26); cx.closePath(); }); break;
    case 'bubble': { const s = (G.t * 0.8 + d.ph) % 1; cx.globalAlpha = 1 - s; P('#ffcf3f', () => cx.arc(0, 0, 6 + s * 20, 0, 6.283)); break; }
    case 'skull': P('#f0e8d8', () => cx.arc(0, 0, 16, 0, 6.283)); cx.fillStyle = ol; cx.beginPath(); cx.arc(-6, -2, 4, 0, 6.283); cx.arc(6, -2, 4, 0, 6.283); cx.fill(); break;
    case 'bottle': cx.rotate(d.ph); P('#2a8a3a', () => cx.roundRect(-14, -30, 28, 46, 8)); P('#2a8a3a', () => cx.rect(-5, -44, 10, 16)); P('#fff4dd', () => cx.rect(-10, -14, 20, 16)); break;
    case 'star': cx.rotate(G.t + d.ph); P('#ffcf3f', () => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22; cx.lineTo(Math.cos(i * 0.628) * r, Math.sin(i * 0.628) * r); } cx.closePath(); }); break;
  }
  cx.restore();
}
function world() {
  const def = TR.def, me = G.me;
  cx.fillStyle = def.ground; cx.fillRect(-60, -60, W + 120, H + 120);
  cx.save();
  cx.translate(W / 2, H * (W < H ? 0.66 : 0.58)); // paysage : le kart reste au-dessus du bouton bonus cx.rotate(-G.camA - Math.PI / 2); cx.scale(K, K); cx.translate(-G.camX, -G.camY);
  // sol animé (vagues / lave)
  if (def.deadly) {
    cx.strokeStyle = def.lava ? '#ffcf3f66' : '#ffffff33'; cx.lineWidth = 4;
    const gx = Math.floor(G.camX / 120) * 120, gy = Math.floor(G.camY / 120) * 120;
    for (let x = gx - 900; x < gx + 900; x += 120) for (let y = gy - 900; y < gy + 900; y += 120) { const o = Math.sin(G.t * 2 + x * 0.01 + y * 0.02) * 10; cx.beginPath(); cx.moveTo(x + o, y); cx.quadraticCurveTo(x + 20 + o, y - 10, x + 40 + o, y); cx.stroke(); }
  }
  // piste
  cx.lineJoin = 'round'; cx.lineCap = 'round';
  if (!def.deadly) { cx.strokeStyle = '#00000014'; cx.lineWidth = HW * 2 + 180; cx.stroke(TR.path); }
  cx.strokeStyle = '#0002'; cx.lineWidth = HW * 2 + 52; cx.stroke(TR.path);
  cx.strokeStyle = def.edge[0]; cx.lineWidth = HW * 2 + 30; cx.stroke(TR.path);
  cx.setLineDash([34, 34]); cx.strokeStyle = def.edge[1]; cx.stroke(TR.path); cx.setLineDash([]);
  cx.strokeStyle = def.road; cx.lineWidth = HW * 2; cx.stroke(TR.path);
  if (def.planks) { cx.setLineDash([3, 27]); cx.strokeStyle = '#7a4a24'; cx.lineWidth = HW * 2 - 6; cx.stroke(TR.path); cx.setLineDash([]); }
  cx.setLineDash([30, 40]); cx.strokeStyle = '#ffffff55'; cx.lineWidth = 4; cx.stroke(TR.path); cx.setLineDash([]);
  // ligne d'arrivée (damier)
  { const p = TR.S[0]; cx.save(); cx.translate(p.x, p.y); cx.rotate(Math.atan2(p.ty, p.tx)); for (let i = -5; i < 5; i++) for (let j = 0; j < 2; j++) { cx.fillStyle = (i + j) % 2 ? '#fff' : '#222'; cx.fillRect(j * 10 - 10, i * 20, 10, 20); } cx.restore(); }
  for (const m of TR.mud) { cx.fillStyle = '#6b4a1a'; cx.beginPath(); cx.ellipse(m.x, m.y, m.r, m.r * 0.75, 0, 0, 6.283); cx.fill(); cx.fillStyle = '#8a6a3a'; cx.beginPath(); cx.ellipse(m.x - 8, m.y - 6, m.r * 0.4, m.r * 0.25, 0, 0, 6.283); cx.fill(); }
  const vis = (x, y, r) => Math.abs(x - G.camX) < 900 / K + r && Math.abs(y - G.camY) < 900 / K + r;
  for (const d of TR.deco) if (vis(d.x, d.y, 80)) drawDeco(d);
  // caisses
  for (const b of TR.boxes) {
    if (b.cd > 0) continue; cx.save(); cx.translate(b.x, b.y); cx.rotate(G.t * 1.5); const s = 1 + Math.sin(G.t * 5) * 0.08; cx.scale(s, s);
    cx.fillStyle = `hsl(${(G.t * 200) % 360},90%,60%)`; cx.strokeStyle = '#2a1a10'; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(-14, -14, 28, 28, 5); cx.fill(); cx.stroke();
    cx.rotate(-G.t * 1.5 + G.camA + Math.PI / 2); cx.fillStyle = '#fff'; cx.font = '900 20px Nunito'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('?', 0, 1); cx.restore();
  }
  for (const c of G.coins) if (!c.dead) { const sq = Math.abs(Math.sin(G.t * 4 + c.x)); cx.fillStyle = '#ffd23f'; cx.strokeStyle = '#2a1a10'; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(c.x, c.y, 10 * sq + 2, 10, G.camA + Math.PI / 2, 0, 6.283); cx.fill(); cx.stroke(); }
  for (const tr of G.traps) { cx.save(); cx.translate(tr.x, tr.y); cx.fillStyle = '#6b4a1a'; cx.strokeStyle = '#2a1a10'; cx.lineWidth = 2.5; for (const [r, y] of [[16, 0], [11, -2], [6, -4]]) { cx.beginPath(); cx.arc(0, y, r, 0, 6.283); cx.fill(); cx.stroke(); } cx.restore(); }
  for (const p of G.proj) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = '#c8502a'; cx.strokeStyle = '#2a1a10'; cx.lineWidth = 2.5; cx.beginPath(); cx.roundRect(-18, -6, 36, 12, 6); cx.fill(); cx.stroke(); cx.fillStyle = '#f0c870'; cx.beginPath(); cx.roundRect(-14, -9, 28, 4, 2); cx.roundRect(-14, 5, 28, 4, 2); cx.fill(); cx.restore(); }
  // traces de pneus et particules
  for (const q of G.parts) {
    const a = Math.max(0, q.life / q.max);
    if (q.kind === 'ring') { cx.globalAlpha = a; cx.strokeStyle = q.col; cx.lineWidth = 10; cx.beginPath(); cx.arc(q.x, q.y, 260 * (1 - a) + 20, 0, 6.283); cx.stroke(); continue; }
    cx.globalAlpha = q.kind === 'cloud' ? a * 0.6 : a; cx.fillStyle = q.col;
    if (q.kind === 'cloud') { cx.beginPath(); cx.arc(q.x, q.y, q.sz * (2 - a), 0, 6.283); cx.fill(); } else cx.fillRect(q.x - q.sz, q.y - q.sz, q.sz * 2, q.sz * 2);
  }
  cx.globalAlpha = 1;
  const order = G.karts.slice().sort((a, b) => a.giant - b.giant);
  for (const k of order) drawKart(k);
  cx.restore();
}
function render() {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!TR) return;
  const me = G.me, sway = (TR.def.sway ? 0.6 : 0) + (me.rum > 0 ? 1 : 0); G.wob += (sway - G.wob) * 0.03;
  if (G.shake > 0) cx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  const w = G.wob;
  if (w > 0.01) { cx.translate(W / 2, H / 2); cx.rotate(Math.sin(G.t * 1.3) * 0.08 * w); const s = 1 + 0.05 * w + Math.sin(G.t * 0.9) * 0.03 * w; cx.scale(s, s); cx.translate(-W / 2, -H / 2); }
  world();
  if (w > 0.4) { cx.save(); cx.globalAlpha = Math.min(0.35, w * 0.25); cx.translate(Math.sin(G.t * 2) * 14 * w, Math.cos(G.t * 1.6) * 6 * w); world(); cx.restore(); cx.globalAlpha = 1; }
  cv.style.filter = me.giant > 0 ? `hue-rotate(${(G.t * 200) % 360}deg)` : me.rum > 0 ? 'saturate(1.5) sepia(.25)' : '';
  if (G.state === 'race') mini();
}
const mcx = $('#mini').getContext('2d');
function mini() {
  const m = mcx, [x0, y0, x1, y1] = TR.box, s = 96 / Math.max(x1 - x0, y1 - y0), ox = 7 + (96 - (x1 - x0) * s) / 2, oy = 7 + (96 - (y1 - y0) * s) / 2;
  m.clearRect(0, 0, 110, 110); m.lineWidth = 6; m.lineJoin = 'round'; m.strokeStyle = '#4a2a14';
  m.beginPath(); TR.S.forEach((p, i) => { const X = ox + (p.x - x0) * s, Y = oy + (p.y - y0) * s; i ? m.lineTo(X, Y) : m.moveTo(X, Y); }); m.closePath(); m.stroke();
  m.lineWidth = 3; m.strokeStyle = '#c8a070'; m.stroke();
  for (const k of G.karts) { m.fillStyle = k.col; m.strokeStyle = '#2a1a10'; m.lineWidth = 1.5; m.beginPath(); m.arc(ox + (k.x - x0) * s, oy + (k.y - y0) * s, k === G.me ? 5 : 3.5, 0, 6.283); m.fill(); m.stroke(); }
}

// ---------- Boucle ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (G.state === 'race') { if (!paused) { for (let i = 0; i < 2; i++) step(dt / 2); hud(); if (G.me.done) { G.endT += dt; if (G.endT > 2 && G.state === 'race') results(); } } }
  else if (TR) { G.t += dt; for (const k of G.karts) { k.done = true; stepKart(k, dt); } }
  for (const q of G.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.95; q.vy *= 0.95; }
  G.parts = G.parts.filter(q => q.life > 0); if (G.parts.length > 500) G.parts.splice(0, G.parts.length - 500);
  G.shake = Math.max(0, G.shake - dt * 40);
  if (TR && G.me) {
    const me = G.me, la = me.a + (me.drift ? me.drift * 0.15 : 0);
    G.camA += angDiff(G.camA, la) * Math.min(1, dt * 4); const lead = Math.min(120, me.v * 0.2);
    G.camX += (me.x + Math.cos(me.a) * lead - G.camX) * Math.min(1, dt * 8); G.camY += (me.y + Math.sin(me.a) * lead - G.camY) * Math.min(1, dt * 8);
    Snd.rev(me.v * (me.boost > 0 ? 1.3 : 1));
  }
  render();
  requestAnimationFrame(loop);
}

// ---------- Commandes ----------
const touches = new Map(); const keys = { l: false, r: false };
function input() {
  let s = 0; for (const x of touches.values()) s += x < W / 2 ? -1 : 1;
  if (keys.l) s -= 1; if (keys.r) s += 1;
  const v = Math.max(-1, Math.min(1, s));
  $('#steerL').classList.toggle('on', v < 0); $('#steerR').classList.toggle('on', v > 0);
  return v;
}
addEventListener('pointerdown', e => {
  if (e.target.closest && e.target.closest('button,.panel,a')) return;
  Snd.init(); touches.set(e.pointerId, e.clientX);
});
addEventListener('pointermove', e => { if (touches.has(e.pointerId)) touches.set(e.pointerId, e.clientX); });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => touches.delete(e.pointerId));
addEventListener('blur', () => { touches.clear(); keys.l = keys.r = false; pause(); });
// Pause automatique (onglet caché, iframe du portail qui perd le focus) : la course s'arrête et le son se coupe
let paused = false;
function pause() {
  if (document.hidden && Snd.ac) Snd.ac.suspend();
  if (G.state !== 'race' || paused) return;
  paused = true; touches.clear(); keys.l = keys.r = false; if (Snd.ac) Snd.ac.suspend();
  $('#pauseOv').textContent = t().paused; $('#pauseOv').classList.remove('hide');
}
function resume() {
  if (!paused) return;
  paused = false; last = performance.now(); $('#pauseOv').classList.add('hide');
  if (Snd.ac && !Portal.busy) Snd.ac.resume();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  else if (!paused && Snd.ac && !Portal.busy) Snd.ac.resume();
});
$('#pauseOv').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); resume(); });
addEventListener('keydown', e => {
  if (Portal.busy) { e.preventDefault(); return; } // pas de relance de course derrière une pub
  if (paused) { resume(); e.preventDefault(); return; }
  const c = e.code;
  if (['ArrowLeft', 'KeyA', 'KeyQ'].includes(c)) keys.l = true;
  else if (['ArrowRight', 'KeyD'].includes(c)) keys.r = true;
  else if (['Space', 'ArrowUp', 'KeyW', 'KeyZ', 'Enter'].includes(c)) { if (!e.repeat) { Snd.init(); if (G.state === 'race') useItem(G.me); else if (G.state === 'result') relaunch(); } }
  else return;
  e.preventDefault();
});
addEventListener('keyup', e => { if (['ArrowLeft', 'KeyA', 'KeyQ'].includes(e.code)) keys.l = false; if (['ArrowRight', 'KeyD'].includes(e.code)) keys.r = false; });
addEventListener('contextmenu', e => e.preventDefault());
$('#itemBtn').addEventListener('pointerdown', e => { e.preventDefault(); Snd.init(); if (G.state === 'race') useItem(G.me); });

// ---------- Interface ----------
const PANELS = ['#menu', '#shop', '#result', '#more', '#tracks'];
const show = id => { for (const s of PANELS) $(s).classList.toggle('hide', s !== id); const play = !id; for (const s of ['#hud', '#hud2', '#itemBtn', '#steerL', '#steerR']) $(s).classList.toggle('hide', !play); };
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
function count(v) { const c = $('#count'); c.textContent = v; c.classList.remove('hide'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; clearTimeout(count.t); count.t = setTimeout(() => c.classList.add('hide'), 800); }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const trophies = () => save.best.filter(b => b && b <= 3).length;
const giftAmt = () => 80 + trophies() * 30;
function hint(s) { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); }

function hud() {
  const me = G.me, T = t();
  $('#hPos').textContent = G.place; $('#hPosOf').textContent = '/6';
  $('#hLapT').textContent = T.lap; $('#hLap').textContent = Math.min(LAPS, me.lap) + '/' + LAPS; $('#hCoins').textContent = G.got;
  const lv = turboLv(me.dc); $('#turbo i').style.width = me.drift ? Math.min(100, me.dc / 2.3 * 100) + '%' : '0'; $('#turbo').className = 'l' + lv;
  const ib = $('#itemBtn'); $('#itemIc').textContent = me.item ? (me.roll > 0 ? ITEMS[Object.keys(ITEMS)[Math.floor(G.t * 12) % 5]] : ITEMS[me.item]) : '';
  ib.classList.toggle('full', !!me.item && me.roll <= 0); ib.classList.toggle('roll', me.roll > 0);
}

function texts() {
  const T = t(); document.documentElement.lang = LANG;
  document.title = T.title; $('#menu h1').innerHTML = T.titleHtml;
  $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play; $('#upBtn').textContent = T.up; $('#kartBtn').textContent = T.karts;
  $('#mStats').textContent = T.stats(trophies(), save.wins); $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
  $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go; $('#rUp').textContent = T.up; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home; $('#rNext').textContent = T.next;
  $('#adTxt').textContent = T.demo; $('#tTitle').textContent = T.tracks; $('#tBack').textContent = T.back;
  $('#bonusBtn').textContent = G.bonus ? T.bonusOn : T.bonus; $('#bonusBtn').disabled = G.bonus;
  $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
  $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), 'kart', Portal.kind, LANG));
  const g = save.gift !== today(); $('#giftBtn').classList.toggle('hide', !g && !$('#giftBtn').dataset.g); if (g) $('#giftBtn').textContent = T.gift(giftAmt());
  const can = UPS.some(([k]) => save.lv[k] < maxLv(k) && save.coins >= cost(k, save.lv[k]));
  for (const b of ['#upBtn', '#rUp']) $(b).classList.toggle('gift', can);
}

const mkItem = (L, ic, name, desc, btn, cls, on, extra) => {
  const d = document.createElement('div'); d.className = 'item' + (extra || '');
  const i = document.createElement('span'); i.className = 'ic'; i.textContent = ic;
  const tx = document.createElement('div'); tx.className = 'tx'; const b = document.createElement('b'); b.textContent = name; const s = document.createElement('small'); s.textContent = desc; tx.append(b, s);
  d.append(i, tx);
  if (btn != null) { const bt = document.createElement('button'); bt.textContent = btn; if (cls) bt.className = cls; bt.onclick = on; d.append(bt); }
  L.append(d); return { d, tx };
};
const TICONS = ['🚜', '🏖️', '🏴‍☠️', '🌋', '🍾'];
function openTracks() {
  const T = t(), L = $('#trackList'); L.innerHTML = '';
  TRACKS.forEach((_, i) => {
    const ok = unlocked(i), b = save.best[i];
    const { d } = mkItem(L, ok ? TICONS[i] : '🔒', T.T[i], ok ? T.Td[i] : T.locked, ok ? '▶' : null, 'go', () => race(i), ok ? '' : ' lock');
    if (ok && b) { const tr = document.createElement('span'); tr.className = 'tr'; tr.textContent = b === 1 ? '🥇' : b === 2 ? '🥈' : b === 3 ? '🥉' : ''; d.insertBefore(tr, d.lastChild); }
  });
  texts(); show('#tracks');
}
let shopTab = 'up', shopFrom = '#menu';
function openShop(tab, from) { shopTab = tab; shopFrom = from; renderShop(); show('#shop'); }
function renderShop() {
  const T = t(); $('#shopTitle').textContent = shopTab === 'up' ? T.upT : T.kartT; $('#sCoins').textContent = save.coins;
  const L = $('#shopList'); L.innerHTML = '';
  if (shopTab === 'up') {
    for (const [k, ic] of UPS) {
      const lv = save.lv[k], mx = maxLv(k), c = lv < mx ? cost(k, lv) : 0;
      const { tx } = mkItem(L, ic, T.U[k][0], T.U[k][1], lv >= mx ? T.max : '🪙 ' + c, lv < mx && save.coins < c ? 'cant' : '', () => {
        if (lv >= mx || save.coins < c) return; save.coins -= c; save.lv[k]++; Snd.init(); Snd.buy(); store(); renderShop();
      });
      const bar = document.createElement('div'); bar.className = 'lv'; for (let i = 0; i < mx; i++) { const q = document.createElement('i'); if (i < lv) q.className = 'on'; bar.append(q); } tx.append(bar);
    }
  } else {
    for (const [k, c, ic] of KARTS) {
      const own = save.karts.includes(k), worn = save.kart === k;
      mkItem(L, ic, T.Kn[k], own ? '' : '🪙 ' + c, worn ? T.worn : own ? T.wear : '🪙 ' + c, !own && save.coins < c ? 'cant' : '', () => {
        if (!own) { if (save.coins < c) return; save.coins -= c; save.karts.push(k); Snd.init(); Snd.buy(); }
        save.kart = k; store(); renderShop();
      }, worn ? ' eq' : '');
    }
  }
}

let racesSinceAd = 0, lastEarn = 0;
function race(i) {
  Snd.init(); newRace(i); G.got = 0; G.me.skin = save.kart; G.state = 'race'; show(null); hud(); texts();
  hint(t().hint); setTimeout(() => hint(t().hint2), 2600); setTimeout(() => hint(''), 6000);
  Portal.gameplayStart();
}
function relaunch(i) { const ti = typeof i === 'number' ? i : save.track; racesSinceAd++; if (racesSinceAd >= 3) { racesSinceAd = 0; Portal.midgame(() => race(ti)); } else race(ti); }
function finishMe() { Snd.engine(false); const p = G.me.place; if (p === 1) { Snd.win(); Portal.happy(); } else if (p <= 3) Snd.lap(); count(t().place[p - 1]); hint(''); }
function results() {
  G.state = 'result'; Portal.gameplayStop(); Snd.engine(false); cv.style.filter = ''; $('#banner').classList.add('hide');
  const T = t(), me = G.me, p = me.place, ti = TR.i;
  const earned = Math.round([120, 80, 60, 40, 25, 15][p - 1] * (1 + 0.5 * ti)) + G.got * 2;
  lastEarn = earned; save.coins += earned; save.races++; if (p === 1) save.wins++;
  const wasUnlocked = unlocked(ti + 1), prev = save.best[ti];
  const rec = !prev || p < prev; if (rec) save.best[ti] = p;
  store();
  $('#rTitle').textContent = T.res[p - 1]; $('#rPlace').textContent = (p === 1 ? '🏆 ' : p <= 3 ? '🏅 ' : '') + T.place[p - 1];
  $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !(rec && p <= 3));
  // classement : karts arrivés puis les autres par progression
  const order = G.karts.slice().sort((a, b) => (a.done ? a.finT - 1e6 : -a.p) - (b.done ? b.finT - 1e6 : -b.p));
  const R = $('#rRank'); R.innerHTML = '';
  order.forEach((k, i) => { const d = document.createElement('div'); if (k === me) d.className = 'me'; const n = document.createElement('i'); n.textContent = i + 1; const s = document.createElement('span'); s.textContent = k.name; s.style.color = k === me ? '' : k.col; d.append(n, s); R.append(d); });
  $('#rCoins').textContent = earned; $('#x2Btn').disabled = false; $('#x2Btn').textContent = T.x2;
  const nx = ti + 1 < TRACKS.length && unlocked(ti + 1); $('#rNext').classList.toggle('hide', !nx);
  if (nx && !wasUnlocked) setTimeout(() => toast(T.unlock(T.T[ti + 1])), 400);
  texts(); show('#result');
}

$('#playBtn').onclick = () => { Snd.init(); openTracks(); };
$('#upBtn').onclick = () => openShop('up', '#menu');
$('#kartBtn').onclick = () => openShop('kart', '#menu');
$('#rUp').onclick = () => openShop('up', '#result');
$('#shopBack').onclick = () => { texts(); show(shopFrom); };
$('#shopGo').onclick = () => openTracks();
$('#tBack').onclick = () => { texts(); show('#menu'); };
$('#rAgain').onclick = () => relaunch();
$('#rNext').onclick = () => relaunch(save.track + 1);
$('#rHome').onclick = () => { G.state = 'menu'; texts(); show('#menu'); };
$('#moreBtn').onclick = () => show('#more');
$('#moreBack').onclick = () => show('#menu');
$('#langBtn').onclick = () => { LANG = LANG === 'fr' ? 'en' : 'fr'; save.lang = LANG; store(); texts(); };
$('#sndBtn').onclick = () => { save.snd = !save.snd; Snd.init(); Snd.setOn(save.snd); store(); texts(); };
$('#bonusBtn').onclick = () => {
  const b = $('#bonusBtn'); b.disabled = true;
  Portal.rewarded(ok => { if (ok) { G.bonus = true; Snd.buy(); } else toast(t().noad); texts(); });
};
$('#x2Btn').onclick = () => {
  const b = $('#x2Btn'); b.disabled = true;
  Portal.rewarded(ok => {
    if (ok) { save.coins += lastEarn; store(); $('#rCoins').textContent = lastEarn * 2; b.textContent = t().x2done; Snd.buy(); texts(); }
    else { b.disabled = false; toast(t().noad); }
  });
};
$('#giftBtn').onclick = function claim() {
  const b = $('#giftBtn');
  if (save.gift !== today()) {
    const g = giftAmt(); save.gift = today(); save.coins += g; store(); Snd.init(); Snd.buy(); toast('+' + g + ' 🪙');
    b.dataset.g = g; b.textContent = t().giftAd; texts(); return;
  }
  if (!b.dataset.g) return;
  b.disabled = true;
  Portal.rewarded(ok => { b.disabled = false; if (ok) { save.coins += +b.dataset.g; toast('+' + b.dataset.g + ' 🪙'); b.dataset.g = ''; store(); } else toast(t().noad); texts(); });
};

(async () => {
  await Portal.init(); load();
  LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  // course de démo derrière le menu
  newRace(Math.min(save.track || 0, TRACKS.length - 1)); G.cd = 0; G.state = 'menu';
  texts(); Portal.loaded(); requestAnimationFrame(loop);
})();

window.__game = { G, step, stepKart, TRACKS, get TR() { return TR; }, get save() { return save; }, race, results, useItem, nearest, buildTrack, texts, stats };
})();
