// Mamie Turbo : une mamie s'évade de la maison de retraite en fauteuil roulant à réaction, avec Saucisse, son cochon, sur les genoux.
// On glisse le doigt pour esquiver. Frôler les obstacles et boire du jus de pruneau remplit le TURBO PRUNEAU (invincible, on défonce tout).
'use strict';
(() => {
const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, S = 1, MY = 0;
const RW = 360; // largeur de la route (unités du monde)
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  // En paysage, Mamie descend un peu et l'échelle dépend aussi de la hauteur :
  // on garde au moins ~480 unités de route visibles devant elle (≈ 1 s à la vitesse de départ).
  MY = H * (W > H ? 0.8 : 0.74);
  S = Math.min(W * 0.8, 470, MY * RW / 480) / RW;
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
}
addEventListener('resize', resize); resize();

// ---------- Textes ----------
const TXT = {
  fr: {
    paused: '⏸ Pause · touche pour reprendre',
    title: ['Mamie', 'Turbo'],
    sub: 'Mamie s’évade de la maison de retraite. Rien ne l’arrêtera.', play: 'FONCER !', up: '🔧 Améliorer', skins: '🦽 Fauteuils',
    rocket: '📺 Départ fusée', rocketSub: 'Commence à 500 m en turbo', rocketOn: '🚀 Départ fusée prêt !',
    stats: (b, m) => `Record : ${b} pts · Plus loin : ${m} m`, tap: 'Glisse le doigt pour esquiver', best: 'Record',
    upTitle: 'Améliorations', skinTitle: 'Fauteuils', back: 'Retour', go: 'Foncer !', max: 'MAX', use: 'Prendre', used: 'Choisi',
    res: ['Retour à la sieste !', 'Pas mal pour 92 ans !', 'Mamie de l’enfer !', 'Légende de l’EHPAD !'], over: 'Boum !',
    rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les caramels', x2done: 'Caramels doublés !', again: 'Rejouer', home: 'Menu',
    gift: g => `🎁 Cadeau du jour : ${g} 🍬`, giftAd: '📺 Doubler le cadeau', noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
    info: (m, n, c) => `${m} m · Frôlés : ${n} · Combo max : x${c}`,
    reviveT: 'Mamie est sonnée !', reviveTx: 'Regarde une pub pour remettre Mamie dans son fauteuil.', reviveAd: '📺 Continuer', reviveNo: 'Non merci',
    turbo: 'TURBO PRUNEAU !', turboSub: 'Invincible, défonce tout !', near: 'Frôlé !', jumpTxt: 'Saut !', smash: 'BOUM !', shield: 'Dentier !', spin: 'Ça glisse !', pigeons: 'Plumés !',
    more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons', combo: 'Combo',
    Z: ['Maison de retraite', 'Centre-ville', 'Autoroute', 'Front de mer', 'Route de la Lune'],
    U: { turbo: ['Gros pruneaux', 'Le turbo dure plus longtemps'], teeth: ['Dentier de rechange', 'Un bouclier de plus au départ'], bag: ['Sac à main aimanté', 'Attire les caramels de plus loin'], prune: ['Cure de pruneaux', 'Plus de jus de pruneau sur la route'] },
    Sk: { basic: 'Fauteuil de l’EHPAD', pink: 'Rose bonbon', flames: 'Flammes de l’enfer', police: 'Police mamie', unicorn: 'Licorne', chopper: 'Chopper', gold: 'Trône en or' },
  },
  en: {
    paused: '⏸ Paused · tap to resume',
    title: ['Turbo', 'Granny'],
    sub: 'Granny is escaping the retirement home. Nothing will stop her.', play: 'GO GO GO!', up: '🔧 Upgrades', skins: '🦽 Wheelchairs',
    rocket: '📺 Rocket start', rocketSub: 'Start at 500 m in turbo', rocketOn: '🚀 Rocket start ready!',
    stats: (b, m) => `Best: ${b} pts · Furthest: ${m} m`, tap: 'Slide your finger to dodge', best: 'Best',
    upTitle: 'Upgrades', skinTitle: 'Wheelchairs', back: 'Back', go: 'Go!', max: 'MAX', use: 'Pick', used: 'Picked',
    res: ['Back to nap time!', 'Not bad for 92!', 'Granny from hell!', 'Retirement home legend!'], over: 'Crash!',
    rec: 'NEW RECORD!', x2: '📺 Double the candies', x2done: 'Candies doubled!', again: 'Play again', home: 'Menu',
    gift: g => `🎁 Daily gift: ${g} 🍬`, giftAd: '📺 Double the gift', noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
    info: (m, n, c) => `${m} m · Near misses: ${n} · Best combo: x${c}`,
    reviveT: 'Granny is dizzy!', reviveTx: 'Watch an ad to put Granny back in her chair.', reviveAd: '📺 Continue', reviveNo: 'No thanks',
    turbo: 'PRUNE TURBO!', turboSub: 'Invincible, smash everything!', near: 'Close call!', jumpTxt: 'Jump!', smash: 'SMASH!', shield: 'Dentures!', spin: 'Slippery!', pigeons: 'Plucked!',
    more: '🐷 More pig games', moreT: 'Pig games', combo: 'Combo',
    Z: ['Retirement home', 'Downtown', 'Highway', 'Seafront', 'Moon road'],
    U: { turbo: ['Big prunes', 'Turbo lasts longer'], teeth: ['Spare dentures', 'One more shield at start'], bag: ['Magnetic handbag', 'Pulls candies from further away'], prune: ['Prune diet', 'More prune juice on the road'] },
    Sk: { basic: 'Care home chair', pink: 'Bubblegum', flames: 'Hell flames', police: 'Granny police', unicorn: 'Unicorn', chopper: 'Chopper', gold: 'Golden throne' },
  },
};
let LANG = 'fr';
const t = () => TXT[LANG];

const UPS = [['turbo', '🟣', 100, 5], ['teeth', '🦷', 150, 3], ['bag', '👜', 90, 5], ['prune', '🧃', 120, 5]];
const cost = (k, lv) => { const b = UPS.find(u => u[0] === k)[2]; return Math.round(b * Math.pow(2.1, lv) / 5) * 5; };
const maxLv = k => UPS.find(u => u[0] === k)[3];
// fauteuils : [id, prix, couleur du cadre, couleur de la flamme / traînée]
const SKINS = [['basic', 0, '#9aa4b0', '#ff7a2a'], ['pink', 150, '#ff8fc0', '#ff4f86'], ['flames', 500, '#2a2a2a', '#ff3a1a'], ['police', 1200, '#2a4aa8', '#3fa9ff'],
  ['unicorn', 2500, '#fff', 'rainbow'], ['chopper', 5000, '#5a5a5a', '#ffcf3f'], ['gold', 12000, '#ffd23f', '#fff6a0']];
const skin = () => SKINS.find(s => s[0] === save.skin) || SKINS[0];

let save = { coins: 0, best: 0, far: 0, runs: 0, lv: { turbo: 0, teeth: 0, bag: 0, prune: 0 }, skins: ['basic'], skin: 'basic', gift: '', snd: true, lang: '' };
function load() { try { const s = JSON.parse(Portal.get('mt_save') || 'null'); if (s) { save = Object.assign(save, s); save.lv = Object.assign({ turbo: 0, teeth: 0, bag: 0, prune: 0 }, s.lv); } } catch (e) {} }
function store() { Portal.set('mt_save', JSON.stringify(save)); }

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
  // moteur : un ronronnement dont la hauteur suit la vitesse
  engine(on) {
    if (!this.ac) return;
    if (on && !this.eng) {
      const o = this.ac.createOscillator(), f = this.ac.createBiquadFilter(), g = this.ac.createGain();
      o.type = 'sawtooth'; o.frequency.value = 60; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0.05;
      o.connect(f); f.connect(g); g.connect(this.master); o.start(); this.eng = { o, g };
    } else if (!on && this.eng) { try { this.eng.o.stop(); } catch (e) {} this.eng = null; }
  },
  pitch(v) { if (this.eng) this.eng.o.frequency.setTargetAtTime(v, this.ac.currentTime, 0.1); },
  coin() { this.tone('square', 990, 1320, 0.06, 0.1); this.tone('square', 1320, 1760, 0.08, 0.08, 0.05); },
  near(c) { const f = 500 + Math.min(c, 10) * 60; this.tone('triangle', f, f * 1.5, 0.12, 0.2); this.hiss(0.15, 0.25, 3000); },
  glug() { for (let i = 0; i < 3; i++) this.tone('sine', 200 + i * 70, 110, 0.09, 0.3, i * 0.07); },
  hit() { this.hiss(0.5, 0.8, 900); this.tone('sawtooth', 260, 60, 0.4, 0.3); },
  smash() { this.hiss(0.35, 0.7, 1600); this.tone('square', 180, 50, 0.25, 0.25); },
  boing() { this.tone('sine', 200, 700, 0.25, 0.3); },
  honk() { this.tone('square', 330, 320, 0.18, 0.12); this.tone('square', 415, 410, 0.18, 0.1); },
  oink() { const p = 0.9 + Math.random() * 0.5; this.tone('sawtooth', 420 * p, 240 * p, 0.12, 0.15); this.tone('sawtooth', 380 * p, 200 * p, 0.14, 0.12, 0.13); },
  yeehaw() { [392, 523, 659, 784, 1046].forEach((f, i) => this.tone('square', f, f * 1.02, 0.12, 0.13, i * 0.06)); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
};
Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };

// ---------- Jeu ----------
const HALF = RW / 2, MW = 17, MH = 24; // demi-largeur / demi-hauteur de la mamie
const G = { state: 'menu', t: 0, d: 0, speed: 420, score: 0, coins: 0, x: 0, tx: 0, vx: 0, shield: 0, inv: 0, turbo: 0, gauge: 0, combo: 1, comboT: 0, maxCombo: 1,
  nears: 0, air: 0, spin: 0, crash: 0, revived: false, rocket: 0, obs: [], items: [], parts: [], pops: [], genY: 0, shake: 0, zone: -1, cam: 0 };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const LANES = [-130, -45, 45, 130];
const CAR_COL = ['#e8303a', '#3fa9ff', '#5ad16a', '#ffcf3f', '#ff8a2a', '#fff', '#8a5aff'];
let rocketReady = false;

function newRun() {
  Object.assign(G, { lastPig: -9, t: 0, d: 0, speed: 420, score: 0, coins: 0, x: 0, tx: 0, vx: 0, shield: save.lv.teeth, inv: 0, turbo: 0, gauge: 0, combo: 1, comboT: 0, maxCombo: 1,
    nears: 0, air: 0, spin: 0, crash: 0, revived: false, rocket: 0, obs: [], items: [], parts: [], pops: [], genY: 1100, shake: 0, zone: -1 });
  if (rocketReady) { rocketReady = false; G.rocket = 1; G.turbo = 3.2; G.inv = 3.6; }
}
const zoneOf = d => Math.max(0, Math.floor(d / 8000)) % 5;
const diff = () => Math.min(1, G.d / 30000);

// ---------- Génération ----------
function car(x, y, vy) { const big = Math.random() < 0.15 && diff() > 0.2; G.obs.push({ ty: big ? 'bus' : 'car', x, y, w: big ? 64 : 48, h: big ? 170 : 84, vy, c: pick(CAR_COL), nm: true }); }
function coinLine(x, y, n, dx = 0) { for (let i = 0; i < n; i++) G.items.push({ ty: 'candy', x: Math.max(-HALF + 20, Math.min(HALF - 20, x + i * dx)), y: y + i * 44 }); }
function generate() {
  while (G.genY < G.d + (H / S) + 400) {
    const y = G.genY, df = diff(), z = zoneOf(y), r = Math.random(), sp = G.speed / 420;
    let len = 120;
    const fwd = z === 2 ? rnd(200, 300) : rnd(90, 200); // les voitures avancent (moins vite que Mamie)
    if (r < 0.26) { const l = pick(LANES); car(l + rnd(-10, 10), y, fwd); coinLine(-l * 0.6, y - 40, 5); }
    else if (r < 0.40) { // deux voitures, un trou
      const gap = Math.random() * 4 | 0; let n = 0;
      for (let i = 0; i < 4 && n < 2 + (df > 0.5 ? 1 : 0); i++) if (i !== gap && Math.random() < 0.85) { car(LANES[i], y + rnd(-20, 20), fwd); n++; }
      coinLine(LANES[gap], y - 60, 4); len = 200;
    }
    else if (r < 0.50) { // ligne de cônes en diagonale
      const dir = Math.random() < 0.5 ? 1 : -1, n = 4 + (df * 3 | 0);
      for (let i = 0; i < n; i++) G.obs.push({ ty: 'cone', x: dir * (-140 + i * 70), y: y + i * 60, w: 24, h: 24, vy: 0, nm: true });
      coinLine(-dir * 120, y, 4, dir * 20); len = n * 60;
    }
    else if (r < 0.58) { G.obs.push({ ty: 'oil', x: rnd(-120, 120), y, w: 70, h: 44, vy: 0 }); coinLine(rnd(-100, 100), y + 80, 4); }
    else if (r < 0.66) { const dir = Math.random() < 0.5 ? 1 : -1; for (let i = 0; i < 6; i++) G.obs.push({ ty: 'pigeon', x: -dir * (HALF + 30 + i * 26) + rnd(-10, 10), y: y + rnd(-40, 40), w: 22, h: 18, vy: 0, vx: dir * rnd(70, 110), ph: Math.random() * 6 }); }
    else if (r < 0.73 && df > 0.08) { const dir = Math.random() < 0.5 ? 1 : -1; G.obs.push({ ty: 'dog', x: -dir * (HALF + 60), y: y + 160, w: 40, h: 22, vy: 0, vx: dir * rnd(220, 300) * sp, nm: true }); coinLine(0, y - 40, 4); }
    else if (r < 0.80) { G.obs.push({ ty: 'granny', x: rnd(-120, 120), y, w: 36, h: 40, vy: rnd(60, 110), ph: Math.random() * 6, amp: rnd(40, 90), x0: 0, nm: true }); G.obs[G.obs.length - 1].x0 = G.obs[G.obs.length - 1].x; }
    else if (r < 0.87 && df > 0.25) { const l = pick(LANES); G.obs.push({ ty: 'car', x: l, y: y + 500, w: 48, h: 84, vy: -rnd(180, 260), c: pick(CAR_COL), nm: true, wrong: true }); coinLine(-l, y, 5); len = 160; }
    else if (r < 0.93) { const x = rnd(-110, 110); G.obs.push({ ty: 'ramp', x, y, w: 70, h: 46, vy: 0 }); coinLine(x, y + 120, 6); len = 260; }
    else { const x = rnd(-80, 80); for (let i = 0; i < 8; i++) G.items.push({ ty: 'candy', x: x + Math.sin(i * 0.8) * 60, y: y + i * 40 }); len = 320; }
    // jus de pruneau, dentier
    if (Math.random() < 0.13 + save.lv.prune * 0.035) G.items.push({ ty: 'prune', x: rnd(-140, 140), y: y + len + rnd(40, 100) });
    else if (Math.random() < 0.025) G.items.push({ ty: 'teeth', x: rnd(-140, 140), y: y + len + 70 });
    G.genY = y + len + rnd(260, 400) * Math.min(1.6, sp) * (1.25 - 0.5 * df);
  }
}

// ---------- Effets ----------
function fx(x, y, n, col, sp = 300, life = 0.8, sz = 4) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * rnd(0.6, 1.4), r: Math.random() * 6, vr: rnd(-10, 10) }); } }
function pop(txt, col = '#fff', big = false) { G.pops.push({ x: G.x + rnd(-20, 20), y: G.d + 50, txt, col, life: 1, big }); }
function banner(txt, sub) {
  const b = $('#banner'); b.textContent = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.add('hide'), 1400);
}
const addScore = p => { G.score += p * G.combo; };

function startTurbo() {
  G.turbo = 3.2 + save.lv.turbo * 0.6; G.gauge = 0; Snd.yeehaw(); Snd.oink(); banner(t().turbo, t().turboSub); Portal.happy(); G.shake = 10;
}
function addGauge(v) { if (G.turbo > 0) return; G.gauge = Math.min(1, G.gauge + v); if (G.gauge >= 1) startTurbo(); }

function smash(o) {
  o.fly = { vx: (o.x > G.x ? 1 : -1) * rnd(300, 600), vy: rnd(300, 700), vr: rnd(-12, 12), r: 0 };
  Snd.smash(); G.shake = 12; addScore(100); pop(t().smash, '#ffcf3f', true);
  fx(o.x, o.y, 24, o.c || '#8a8a8a', 500, 0.9, 6); fx(o.x, o.y, 10, '#ffcf3f', 300, 0.5, 4);
  G.coins += o.ty === 'bus' ? 5 : 2;
}

function hit(o) {
  if (G.turbo > 0 || G.rocket > 0) { smash(o); return; }
  if (G.inv > 0 || G.air > 0) return;
  if (G.shield > 0) {
    G.shield--; G.inv = 1.6; G.shake = 14; Snd.hit(); pop(t().shield, '#fff', true); o.fly = { vx: rnd(-200, 200), vy: 400, vr: rnd(-8, 8), r: 0 };
    for (let i = 0; i < 2; i++) G.parts.push({ x: G.x, y: G.d, vx: rnd(-200, 200), vy: rnd(200, 400), life: 1.2, max: 1.2, col: 'teeth', sz: 8, r: 0, vr: rnd(-15, 15) });
    G.combo = 1; G.comboT = 0; return;
  }
  // accident : Mamie s'envole
  G.state = 'crash'; G.crash = 0; G.shake = 22; Snd.hit(); Snd.oink(); Snd.engine(false);
  fx(G.x, G.d, 30, '#9aa4b0', 450, 1, 6); fx(G.x, G.d, 14, '#ffa3bd', 300, 1, 5);
  Portal.gameplayStop();
}

function step(dt) {
  G.t += dt;
  const base = Math.min(980, 420 + G.t * 6);
  const target = G.rocket > 0 ? 1600 : G.turbo > 0 ? base * 1.7 : base;
  G.speed += (target - G.speed) * Math.min(1, dt * 3);
  G.d += G.speed * dt;
  addScore(G.speed * dt / 10);
  if (G.rocket > 0 && G.d >= 5000) { G.rocket = 0; G.inv = Math.max(G.inv, 1); }
  if (G.inv > 0) G.inv -= dt;
  if (G.turbo > 0 && G.rocket <= 0) { G.turbo -= dt; if (G.turbo <= 0) { G.turbo = 0; G.inv = 1; } }
  if (G.air > 0) G.air -= dt;
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 1; }
  // pilotage
  let tx = G.tx;
  if (G.spin > 0) { G.spin -= dt; tx = G.x + Math.sin(G.t * 9) * 80; }
  const dT = tx - G.x, nx = G.x + Math.sign(dT) * Math.min(Math.abs(dT), 1400 * dt);
  const x2 = Math.max(-HALF + MW, Math.min(HALF - MW, nx));
  G.vx = (x2 - G.x) / dt; G.x = x2;
  const z = zoneOf(G.d); if (z !== G.zone) { if (G.zone >= 0) banner(t().Z[z], Math.floor(G.d / 10) + ' m'); G.zone = z; }
  generate();
  // obstacles
  const inv = G.turbo > 0 || G.rocket > 0;
  for (const o of G.obs) {
    if (o.fly) { o.x += o.fly.vx * dt; o.y += o.fly.vy * dt; o.fly.r += o.fly.vr * dt; continue; }
    o.y += o.vy * dt;
    if (o.vx) o.x += o.vx * dt;
    if (o.ty === 'granny') o.x = Math.max(-HALF + 20, Math.min(HALF - 20, o.x0 + Math.sin(G.t * 1.6 + o.ph) * o.amp));
    if (o.dead) continue;
    const dx = Math.abs(o.x - G.x), dy = Math.abs(o.y - G.d);
    if (dx < o.w / 2 + MW - 5 && dy < o.h / 2 + MH - 5) {
      if (o.ty === 'ramp') { if (G.air <= 0) { G.air = 1.0; Snd.boing(); addScore(150); pop(t().jumpTxt, '#ffcf3f', true); } continue; }
      if (G.air > 0) continue;
      if (o.ty === 'oil') { if (!inv && G.spin <= 0) { G.spin = 0.9; Snd.hiss(0.6, 0.4, 600); pop(t().spin, '#3fa9ff'); } continue; }
      if (o.ty === 'pigeon') { o.dead = true; fx(o.x, o.y, 12, '#d8d8e0', 260, 0.9, 4); addScore(25); if (G.t - (G.lastPig || -9) > 1) { G.lastPig = G.t; pop(t().pigeons, '#fff'); } Snd.hiss(0.2, 0.3, 4000); continue; }
      o.dead = true; hit(o); if (G.state !== 'run') return; continue;
    }
    // frôlé !
    if (o.nm && !o.passed && o.y + (o.vy < 0 ? -o.h / 2 : o.h / 2) < G.d - MH) {
      o.passed = true;
      if (!inv && G.air <= 0 && dx - o.w / 2 - MW < 26) {
        G.nears++; G.combo = Math.min(10, G.combo + (G.comboT > 0 ? 1 : 0)); G.comboT = 2.2; G.maxCombo = Math.max(G.maxCombo, G.combo);
        addScore(40); pop(t().near + (G.combo > 1 ? ' x' + G.combo : ''), '#ff6b9a'); Snd.near(G.combo); addGauge(0.09);
        if (o.ty === 'car' || o.ty === 'bus') Snd.honk();
      }
    }
  }
  // objets
  const mag = 30 + save.lv.bag * 26 + (inv ? 60 : 0);
  for (const it of G.items) {
    if (it.dead) continue;
    const dx = it.x - G.x, dy = it.y - G.d, d = Math.hypot(dx, dy);
    if (it.ty === 'candy' && d < mag + 28 && d > 20) { it.x -= dx / d * 900 * dt; it.y -= dy / d * 900 * dt; }
    if (d < 30) {
      it.dead = true;
      if (it.ty === 'candy') { G.coins++; Snd.coin(); fx(it.x, it.y, 4, '#ffcf3f', 120, 0.3, 3); }
      else if (it.ty === 'prune') { Snd.glug(); fx(it.x, it.y, 10, '#7a3ab0', 200, 0.5, 4); addScore(30); addGauge(0.34); }
      else if (it.ty === 'teeth') { G.shield = Math.min(5, G.shield + 1); Snd.buy(); pop(t().shield, '#fff', true); }
    }
  }
  const behind = G.d - MY / S - 200;
  G.obs = G.obs.filter(o => o.y > behind && o.y < G.d + 4000 && Math.abs(o.x) < HALF + 600);
  G.items = G.items.filter(i => i.y > behind && !i.dead);
  // flammes du fauteuil
  if (Math.random() < (inv ? 1 : 0.6)) {
    const c = skin()[3]; const col = c === 'rainbow' ? `hsl(${(G.t * 400) % 360},90%,60%)` : c;
    G.parts.push({ x: G.x + rnd(-6, 6), y: G.d - MH - 6, vx: rnd(-40, 40) - G.vx * 0.1, vy: -rnd(100, 200), life: 0.35, max: 0.35, col: inv && Math.random() < 0.5 ? '#ffcf3f' : col, sz: rnd(3, inv ? 8 : 5), r: 0, vr: 0, flame: 1 });
  }
}

// ---------- Rendu ----------
const SX = x => W / 2 + x * S, SY = y => MY - (y - G.d) * S;
const ZC = [ // côtés, motif, route
  { side: '#6cbf5a', side2: '#5aa84a', road: '#6a6a72', deco: 'tree' },
  { side: '#b8b0a8', side2: '#a8a098', road: '#5a5a62', deco: 'house' },
  { side: '#5aa84a', side2: '#4a9a3a', road: '#4a4a52', deco: 'post' },
  { side: '#f0d89a', side2: '#3fa9ff', road: '#6a6a72', deco: 'palm' },
  { side: '#2a2a3a', side2: '#1a1a2a', road: '#8a8a9a', deco: 'star' },
];
function deco(type, x, y, s) {
  cx.save(); cx.translate(x, y); cx.scale(s, s); cx.lineWidth = 3; cx.strokeStyle = '#2a1a10';
  if (type === 'tree') { cx.fillStyle = '#3a8a3a'; cx.beginPath(); cx.arc(0, 0, 26, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#5ab04a'; cx.beginPath(); cx.arc(-7, -7, 12, 0, 6.283); cx.fill(); }
  else if (type === 'house') { cx.fillStyle = ['#e8a07a', '#f0d070', '#9ac0e8'][Math.abs(Math.round(x + y)) % 3]; cx.fillRect(-30, -34, 60, 68); cx.strokeRect(-30, -34, 60, 68); cx.fillStyle = '#c8503a'; cx.fillRect(-34, -34, 68, 14); cx.strokeRect(-34, -34, 68, 14); cx.fillStyle = '#fff8c8'; cx.fillRect(-16, -6, 12, 12); cx.fillRect(6, -6, 12, 12); }
  else if (type === 'post') { cx.fillStyle = '#ddd'; cx.fillRect(-4, -14, 8, 28); cx.strokeRect(-4, -14, 8, 28); cx.fillStyle = '#e8303a'; cx.fillRect(-4, -14, 8, 6); }
  else if (type === 'palm') { cx.fillStyle = '#2a9a4a'; for (let i = 0; i < 5; i++) { cx.save(); cx.rotate(i * 1.256); cx.beginPath(); cx.ellipse(16, 0, 18, 6, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.restore(); } cx.fillStyle = '#8a5a2a'; cx.beginPath(); cx.arc(0, 0, 6, 0, 6.283); cx.fill(); }
  else if (type === 'star') { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, 0, 3, 0, 6.283); cx.fill(); cx.fillStyle = '#6a6a7a'; cx.beginPath(); cx.arc(14, 18, 12, 0, 6.283); cx.fill(); }
  cx.restore();
}
function drawCar(o, s) {
  const w = o.w, h = o.h;
  cx.save(); cx.lineWidth = 3 / s; cx.strokeStyle = '#2a1a10';
  if (o.wrong) cx.rotate(Math.PI);
  cx.fillStyle = '#222'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { cx.fillRect(a * w / 2 - 5, b * h * 0.3 - 9, 10, 18); }
  cx.fillStyle = o.c; cx.beginPath(); cx.roundRect(-w / 2, -h / 2, w, h, o.ty === 'bus' ? 8 : 14); cx.fill(); cx.stroke();
  if (o.ty === 'bus') {
    cx.fillStyle = '#bfe4ff'; cx.fillRect(-w / 2 + 7, -h / 2 + 8, w - 14, 16); cx.strokeRect(-w / 2 + 7, -h / 2 + 8, w - 14, 16);
    cx.fillStyle = '#ffffff55'; for (let i = 0; i < 5; i++) cx.fillRect(-w / 2 + 8, -h / 2 + 34 + i * 26, w - 16, 14);
  } else {
    cx.fillStyle = '#bfe4ff'; cx.beginPath(); cx.roundRect(-w / 2 + 6, -h / 2 + 14, w - 12, 18, 5); cx.fill(); cx.stroke();
    cx.fillStyle = '#00000022'; cx.fillRect(-w / 2 + 6, -h / 2 + 34, w - 12, 26);
    cx.fillStyle = '#bfe4ff88'; cx.beginPath(); cx.roundRect(-w / 2 + 7, h / 2 - 20, w - 14, 12, 4); cx.fill();
    cx.fillStyle = '#fff6a0'; cx.fillRect(-w / 2 + 4, -h / 2 + 1, 10, 5); cx.fillRect(w / 2 - 14, -h / 2 + 1, 10, 5);
  }
  cx.restore();
}
function drawGranny(x, y, s, sk, ang, opts = {}) {
  // Mamie vue de dessus, de dos, qui monte vers le haut de l'écran
  cx.save(); cx.translate(x, y); cx.scale(s, s); cx.rotate(ang);
  const ol = '#2a1a10'; cx.lineWidth = 2.5; cx.strokeStyle = ol;
  const frame = sk ? sk[2] : '#9aa4b0';
  if (!opts.noChair) {
    // roues
    cx.fillStyle = '#2a2a2a'; cx.beginPath(); cx.roundRect(-22, -14, 8, 30, 4); cx.fill(); cx.stroke(); cx.beginPath(); cx.roundRect(14, -14, 8, 30, 4); cx.fill(); cx.stroke();
    if (sk && sk[0] === 'chopper') { cx.fillStyle = '#ccc'; cx.fillRect(-3, -36, 6, 14); cx.beginPath(); cx.arc(0, -38, 6, 0, 6.283); cx.fillStyle = '#2a2a2a'; cx.fill(); cx.stroke(); }
    // fusée
    cx.fillStyle = '#d8d8d8'; cx.beginPath(); cx.roundRect(-8, 14, 16, 16, 4); cx.fill(); cx.stroke(); cx.fillStyle = '#e8303a'; cx.fillRect(-8, 26, 16, 4);
    // siège
    cx.fillStyle = frame; cx.beginPath(); cx.roundRect(-16, -16, 32, 30, 6); cx.fill(); cx.stroke();
    if (sk && sk[0] === 'flames') { cx.fillStyle = '#ff5a1a'; cx.beginPath(); cx.moveTo(-14, 12); cx.lineTo(-10, 0); cx.lineTo(-6, 8); cx.lineTo(-2, -4); cx.lineTo(2, 8); cx.lineTo(6, -2); cx.lineTo(10, 8); cx.lineTo(14, 2); cx.lineTo(14, 12); cx.fill(); }
    if (sk && sk[0] === 'police') { cx.fillStyle = Math.floor(G.t * 8) % 2 ? '#e8303a' : '#3fa9ff'; cx.beginPath(); cx.arc(0, 18, 5, 0, 6.283); cx.fill(); cx.stroke(); }
    if (sk && sk[0] === 'unicorn') { cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.moveTo(-4, -18); cx.lineTo(0, -34); cx.lineTo(4, -18); cx.fill(); cx.stroke(); }
    if (sk && sk[0] === 'gold') { cx.fillStyle = '#e8303a'; cx.fillRect(-10, -4, 20, 10); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, -18, 3, 0, 6.283); cx.fill(); }
  }
  if (opts.chairOnly) { cx.restore(); return; }
  // Saucisse le cochon, devant sur les genoux
  cx.fillStyle = '#ffa3bd'; cx.beginPath(); cx.ellipse(0, -20, 9, 7, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#e86a90'; cx.beginPath(); cx.moveTo(-7, -24); cx.lineTo(-10, -30); cx.lineTo(-3, -26); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(7, -24); cx.lineTo(10, -30); cx.lineTo(3, -26); cx.fill(); cx.stroke();
  cx.beginPath(); cx.ellipse(0, -26, 4, 3, 0, 0, 6.283); cx.fill(); cx.stroke();
  // bras sur les roues
  cx.fillStyle = '#b05aff'; cx.beginPath(); cx.ellipse(-14, -2, 5, 9, 0.3, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.ellipse(14, -2, 5, 9, -0.3, 0, 6.283); cx.fill(); cx.stroke();
  // corps (gilet violet) + châle
  cx.fillStyle = '#b05aff'; cx.beginPath(); cx.ellipse(0, 4, 13, 11, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#ff6b9a'; cx.beginPath(); cx.ellipse(0, -1, 13, 5, 0, 0, 3.14); cx.fill();
  // tête : cheveux gris et chignon
  cx.fillStyle = '#e8e8f0'; cx.beginPath(); cx.arc(0, 4, 10, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#d0d0dc'; cx.beginPath(); cx.arc(0, 11, 6, 0, 6.283); cx.fill(); cx.stroke();
  cx.strokeStyle = '#a0a0b0'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(0, 4, 6, 3.6, 5.8); cx.stroke();
  // lunettes (branches)
  cx.strokeStyle = '#2a1a10'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(-10, -1); cx.lineTo(-6, -6); cx.moveTo(10, -1); cx.lineTo(6, -6); cx.stroke();
  // écharpe au vent
  cx.strokeStyle = '#ffcf3f'; cx.lineWidth = 4; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(6, 0); cx.quadraticCurveTo(14, 16 + Math.sin(G.t * 20) * 4, 8 + Math.sin(G.t * 14) * 6, 28); cx.stroke(); cx.lineCap = 'butt';
  cx.restore();
}
function drawObs(o) {
  const sx = SX(o.x), sy = SY(o.y); if (sy < -200 || sy > H + 200) return;
  cx.save(); cx.translate(sx, sy); cx.scale(S, S); if (o.fly) cx.rotate(o.fly.r);
  cx.lineWidth = 3; cx.strokeStyle = '#2a1a10';
  if (o.ty === 'car' || o.ty === 'bus') drawCar(o, S);
  else if (o.ty === 'cone') { cx.fillStyle = '#ff7a2a'; cx.beginPath(); cx.roundRect(-13, -13, 26, 26, 4); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, 0, 8, 0, 6.283); cx.fill(); cx.fillStyle = '#ff7a2a'; cx.beginPath(); cx.arc(0, 0, 4, 0, 6.283); cx.fill(); }
  else if (o.ty === 'oil') { cx.fillStyle = '#1a1a22'; cx.beginPath(); cx.ellipse(0, 0, 35, 22, 0.2, 0, 6.283); cx.ellipse(20, 8, 14, 10, 0, 0, 6.283); cx.fill(); cx.fillStyle = `hsla(${(G.t * 120) % 360},80%,60%,.5)`; cx.beginPath(); cx.ellipse(-8, -4, 14, 5, 0.2, 0, 6.283); cx.fill(); }
  else if (o.ty === 'pigeon') { const f = Math.sin(G.t * 18 + o.ph) * 6; cx.scale(Math.sign(o.vx) || 1, 1); cx.fillStyle = '#9a9aaa'; cx.beginPath(); cx.ellipse(0, -8 - f, 6, 10, 0, 0, 6.283); cx.ellipse(0, 8 + f, 6, 10, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#b8b8c8'; cx.beginPath(); cx.ellipse(0, 0, 11, 7, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#5a9a8a'; cx.beginPath(); cx.arc(9, 0, 5, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#ffb020'; cx.fillRect(13, -1.5, 5, 3); }
  else if (o.ty === 'dog') { cx.scale(Math.sign(o.vx) || 1, 1); const l = Math.sin(G.t * 25) * 5; cx.fillStyle = '#8a5a2a'; for (const [a, b] of [[-12, -1], [12, 1]]) { cx.fillRect(a + l * b - 2, -14, 5, 28); } cx.beginPath(); cx.ellipse(0, 0, 20, 10, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.arc(20, 0, 9, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#5a3a1a'; cx.beginPath(); cx.ellipse(20, -9, 4, 6, 0.4, 0, 6.283); cx.ellipse(20, 9, 4, 6, -0.4, 0, 6.283); cx.fill(); cx.strokeStyle = '#8a5a2a'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(-20, 0); cx.lineTo(-30, Math.sin(G.t * 30) * 6); cx.stroke(); }
  else if (o.ty === 'granny') { cx.rotate(Math.PI); cx.strokeStyle = '#ccc'; cx.lineWidth = 3; cx.strokeRect(-16, -26, 32, 14); cx.fillStyle = '#5ad16a'; cx.beginPath(); cx.ellipse(0, 0, 13, 11, 0, 0, 6.283); cx.fill(); cx.strokeStyle = '#2a1a10'; cx.stroke(); cx.fillStyle = '#e8e8f0'; cx.beginPath(); cx.arc(0, -2, 9, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#d0d0dc'; cx.beginPath(); cx.arc(0, 6, 5, 0, 6.283); cx.fill(); cx.stroke(); }
  else if (o.ty === 'ramp') { cx.fillStyle = '#ffcf3f'; cx.beginPath(); cx.moveTo(-35, 23); cx.lineTo(35, 23); cx.lineTo(28, -23); cx.lineTo(-28, -23); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#2a1a10'; for (let i = 0; i < 4; i++) cx.fillRect(-28 + i * 16, -20, 8, 40); cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(0, -16); cx.lineTo(12, 0); cx.lineTo(-12, 0); cx.fill(); cx.fillRect(-4, 0, 8, 12); }
  cx.restore();
}
function drawItem(it) {
  const sx = SX(it.x), sy = SY(it.y); if (sy < -40 || sy > H + 40) return;
  cx.save(); cx.translate(sx, sy); cx.scale(S, S); cx.lineWidth = 2.5; cx.strokeStyle = '#2a1a10';
  if (it.ty === 'candy') { cx.rotate(Math.sin(G.t * 4 + it.y) * 0.4); cx.fillStyle = '#ff8a2a'; cx.beginPath(); cx.moveTo(-9, 0); cx.lineTo(-17, -7); cx.lineTo(-17, 7); cx.closePath(); cx.moveTo(9, 0); cx.lineTo(17, -7); cx.lineTo(17, 7); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#ffcf3f'; cx.beginPath(); cx.ellipse(0, 0, 11, 8, 0, 0, 6.283); cx.fill(); cx.stroke(); }
  else if (it.ty === 'prune') { const b = 1 + Math.sin(G.t * 6) * 0.08; cx.scale(b, b); cx.fillStyle = '#7a3ab0'; cx.beginPath(); cx.roundRect(-10, -12, 20, 28, 5); cx.fill(); cx.stroke(); cx.fillRect(-4, -22, 8, 11); cx.strokeRect(-4, -22, 8, 11); cx.fillStyle = '#fff4dd'; cx.fillRect(-7, -3, 14, 11); cx.fillStyle = '#7a3ab0'; cx.font = '900 10px Nunito'; cx.textAlign = 'center'; cx.fillText('P', 0, 6); }
  else if (it.ty === 'teeth') { drawTeeth(); }
  cx.restore();
}
function drawTeeth() { cx.fillStyle = '#ff8fa8'; cx.beginPath(); cx.ellipse(0, 0, 16, 11, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; for (let i = -3; i <= 3; i++) { cx.beginPath(); cx.roundRect(i * 4 - 2, -6, 4, 6, 1); cx.roundRect(i * 4 - 2, 1, 4, 6, 1); cx.fill(); } }

function world() {
  const zc = ZC[zoneOf(G.d)];
  const rx0 = SX(-HALF), rx1 = SX(HALF);
  cx.fillStyle = zc.side; cx.fillRect(-60, -60, W + 120, H + 120);
  if (zc.deco === 'palm') { cx.fillStyle = zc.side2; cx.fillRect(rx1 + 50 * S, -60, W, H + 120); }
  // décor sur les côtés
  const step = 150, i0 = Math.floor((G.d - (H - MY) / S - 100) / step), i1 = Math.ceil((G.d + MY / S + 100) / step);
  for (let i = i0; i <= i1; i++) {
    const y = SY(i * step), h = (i * 7919) % 97;
    if (zc.deco === 'star') { cx.fillStyle = '#fff'; cx.fillRect(rx0 - (20 + h) * S, y, 2, 2); cx.fillRect(rx1 + (30 + (h * 3) % 80) * S, y + 40, 2, 2); }
    if (i % 2 === 0) deco(zc.deco === 'star' ? 'star' : zc.deco, rx0 - (45 + h % 30) * S, y, S);
    if (i % 2 === 1 && zc.deco !== 'palm') deco(zc.deco, rx1 + (45 + h % 30) * S, y, S);
    if (zc.deco === 'palm' && i % 3 === 0) deco('palm', rx1 + 25 * S, y, S);
  }
  // route
  cx.fillStyle = zc.road; cx.fillRect(rx0, -60, rx1 - rx0, H + 120);
  cx.fillStyle = '#fff'; cx.fillRect(rx0 - 4 * S, -60, 6 * S, H + 120); cx.fillRect(rx1 - 2 * S, -60, 6 * S, H + 120);
  cx.fillStyle = '#ffffffaa'; const ofs = (G.d % 120) * S;
  for (const lx of [-88, 0, 88]) for (let y = -120 * S + ofs; y < H + 120; y += 120 * S) cx.fillRect(SX(lx) - 2.5 * S, y, 5 * S, 60 * S);
  // marques de pneus du turbo
  for (const o of G.obs) if (o.ty === 'oil' || o.ty === 'ramp') drawObs(o);
  for (const it of G.items) if (!it.dead) drawItem(it);
  for (const o of G.obs) if (o.ty !== 'oil' && o.ty !== 'ramp' && !o.dead) drawObs(o);
  for (const o of G.obs) if (o.dead && o.fly) drawObs(o);
  // particules
  for (const q of G.parts) {
    cx.globalAlpha = Math.max(0, q.life / q.max); const x = SX(q.x), y = SY(q.y);
    if (q.col === 'teeth') { cx.save(); cx.translate(x, y); cx.scale(S, S); cx.rotate(q.r); cx.lineWidth = 2; cx.strokeStyle = '#2a1a10'; drawTeeth(); cx.restore(); continue; }
    cx.fillStyle = q.col; const s = q.sz * S * (q.flame ? q.life / q.max + 0.3 : 1);
    if (q.flame) { cx.beginPath(); cx.arc(x, y, s, 0, 6.283); cx.fill(); } else { cx.save(); cx.translate(x, y); cx.rotate(q.r); cx.fillRect(-s, -s, s * 2, s * 2); cx.restore(); }
  }
  cx.globalAlpha = 1;
  // Mamie
  if (G.state === 'crash') {
    const c = G.crash; drawGranny(SX(G.x + c * 120), SY(G.d) - c * 260 * S + c * c * 300 * S, S * (1 + c * 0.6), null, c * 14, { noChair: true });
    drawGranny(SX(G.x - c * 60), SY(G.d) + c * 60 * S, S, skin(), -c * 6, { chairOnly: true });
  } else if (G.state !== 'menu' || true) {
    const blink = G.inv > 0 && G.turbo <= 0 && G.rocket <= 0 && Math.floor(G.t * 12) % 2;
    const air = G.air > 0 ? Math.sin((1 - G.air) * Math.PI) : 0;
    if (air > 0) { cx.fillStyle = '#00000033'; cx.beginPath(); cx.ellipse(SX(G.x), SY(G.d) + 10 * S, 20 * S, 12 * S, 0, 0, 6.283); cx.fill(); }
    const ang = G.spin > 0 ? G.spin * 14 : Math.max(-0.4, Math.min(0.4, G.vx / 1500));
    if (!blink) drawGranny(SX(G.x), SY(G.d) - air * 30 * S, S * (1.45 + air * 0.6), skin(), ang);
    if (G.turbo > 0 || G.rocket > 0) { cx.strokeStyle = `hsla(${(G.t * 500) % 360},100%,60%,.7)`; cx.lineWidth = 4; cx.beginPath(); cx.arc(SX(G.x), SY(G.d), 34 * S + Math.sin(G.t * 30) * 3, 0, 6.283); cx.stroke(); }
  }
  // textes flottants
  for (const p of G.pops) {
    cx.globalAlpha = Math.min(1, p.life * 2); cx.font = `${p.big ? 30 : 22}px 'Lilita One', cursive`; cx.textAlign = 'center';
    cx.lineWidth = 4; cx.strokeStyle = '#2a1a10'; const y = SY(p.y) - (1 - p.life) * 60;
    const px = Math.max(80, Math.min(W - 80, SX(p.x))); cx.strokeText(p.txt, px, y); cx.fillStyle = p.col; cx.fillText(p.txt, px, y);
  }
  cx.globalAlpha = 1;
}

function render() {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (G.shake > 0) cx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  world();
  // lignes de vitesse en turbo
  if (G.turbo > 0 || G.rocket > 0) {
    cx.strokeStyle = '#ffffff66'; cx.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const x = (i * 137 + G.t * 31) % W, y = ((i * 211 + G.t * 2400) % (H + 200)) - 100; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x, y + 80); cx.stroke(); }
  }
}

// ---------- Boucle ----------
let last = performance.now();
function loop(now) {
  const dt = Math.max(0, Math.min(0.033, (now - last) / 1000)); last = now;
  if (paused) { render(); requestAnimationFrame(loop); return; } // pause : rien n'avance
  if (G.state === 'run') {
    for (let i = 0; i < 2; i++) { if (G.state !== 'run') break; step(dt / 2); }
    hudUpdate(); Snd.pitch(50 + G.speed / 12);
  } else if (G.state === 'crash') {
    G.t += dt; G.crash += dt; G.speed *= 0.95; G.d += G.speed * dt * 0.3;
    if (G.crash > 1.1) gameOver();
  } else if (G.state === 'menu') { G.t += dt; G.d += 300 * dt; G.x = Math.sin(G.t * 0.9) * 90; G.vx = Math.cos(G.t * 0.9) * 81; G.obs = []; G.items = []; G.zone = zoneOf(G.d);
    if (Math.random() < 0.6) { const c = skin()[3]; G.parts.push({ x: G.x + rnd(-6, 6), y: G.d - MH - 6, vx: rnd(-40, 40), vy: -rnd(100, 200), life: 0.35, max: 0.35, col: c === 'rainbow' ? `hsl(${(G.t * 400) % 360},90%,60%)` : c, sz: rnd(3, 5), r: 0, vr: 0, flame: 1 }); } }
  else G.t += dt;
  for (const q of G.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt + (q.flame ? G.speed * dt * 0.6 : 0); q.r += q.vr * dt; q.vx *= 0.97; q.vy *= 0.97; }
  G.parts = G.parts.filter(q => q.life > 0);
  for (const p of G.pops) { p.life -= dt; p.y += G.speed * dt * (G.state === 'run' ? 1 : 0); }
  G.pops = G.pops.filter(p => p.life > 0);
  G.shake = Math.max(0, G.shake - dt * 40);
  render();
  requestAnimationFrame(loop);
}

function hudUpdate() {
  $('#hScore').textContent = Math.floor(G.score); $('#hCoins').textContent = G.coins;
  $('#hDist').textContent = Math.floor(G.d / 10) + ' m'; $('#hZone').textContent = t().Z[zoneOf(G.d)];
  $('#shields').textContent = G.shield > 4 ? '🦷×' + G.shield : '🦷'.repeat(Math.max(0, G.shield));
  const on = G.turbo > 0 || G.rocket > 0;
  $('#turbo i').style.width = (on ? (G.rocket > 0 ? 100 : G.turbo / (3.2 + save.lv.turbo * 0.6) * 100) : G.gauge * 100) + '%';
  $('#turbo').classList.toggle('on', on); $('#turbo').classList.toggle('full', on);
  const c = $('#combo'); c.classList.toggle('hide', G.combo < 2); if (G.combo >= 2) c.textContent = t().combo + ' x' + G.combo;
}

// ---------- Interface ----------
const PANELS = ['#menu', '#shop', '#result', '#revive', '#more'];
const show = id => { for (const s of PANELS) $(s).classList.toggle('hide', s !== id); const play = !id; for (const h of ['#hud', '#hud2']) $(h).classList.toggle('hide', !play && G.state !== 'revive'); if (!play) $('#combo').classList.add('hide'); };
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const giftAmt = () => 60 + Math.round(save.best / 100);
function hint(s) { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); }

function texts() {
  const T = t(); document.documentElement.lang = LANG; document.title = T.title.join(' ');
  { const h = $('#menu h1'); h.textContent = T.title[0]; const sp = document.createElement('span'); sp.textContent = T.title[1]; h.append(sp); }
  $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play; $('#upBtn').textContent = T.up; $('#skinBtn').textContent = T.skins;
  $('#mStats').textContent = T.stats(save.best, save.far); $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
  const rb = $('#rocketBtn'); rb.textContent = rocketReady ? T.rocketOn : T.rocket; rb.disabled = rocketReady;
  if (!rocketReady) { const s = document.createElement('small'); s.textContent = T.rocketSub; rb.append(s); }
  rb.classList.toggle('hide', save.runs < 2);
  $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go; $('#rUp').textContent = T.up; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home;
  $('#adTxt').textContent = T.demo; $('#hBest').textContent = T.best + (LANG === 'fr' ? ' : ' : ': ') + save.best;
  $('#vTitle').textContent = T.reviveT; $('#vTxt').textContent = T.reviveTx; $('#vAd').textContent = T.reviveAd; $('#vNo').textContent = T.reviveNo;
  $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
  $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), 'mamie', Portal.kind, LANG));
  // Le bouton reste visible tant que le doublement du cadeau est possible (même après une pub ratée)
  const g = save.gift !== today(); $('#giftBtn').classList.toggle('hide', !g && !$('#giftBtn').dataset.g); $('#giftBtn').textContent = g ? T.gift(giftAmt()) : T.giftAd;
  const can = UPS.some(([k]) => save.lv[k] < maxLv(k) && save.coins >= cost(k, save.lv[k]));
  for (const b of ['#upBtn', '#rUp']) $(b).classList.toggle('gift', can);
}

let shopTab = 'up', shopFrom = '#menu';
function openShop(tab, from) { shopTab = tab; shopFrom = from; renderShop(); show('#shop'); }
function renderShop() {
  const T = t(); $('#shopTitle').textContent = shopTab === 'up' ? T.upTitle : T.skinTitle; $('#sCoins').textContent = save.coins;
  const L = $('#shopList'); L.innerHTML = '';
  const mk = (ic, name, desc, btn, cls, on, extra) => {
    const d = document.createElement('div'); d.className = 'item' + (extra || '');
    const i = document.createElement('span'); i.className = 'ic'; i.textContent = ic;
    const tx = document.createElement('div'); tx.className = 'tx'; const b = document.createElement('b'); b.textContent = name; const s = document.createElement('small'); s.textContent = desc; tx.append(b, s);
    const bt = document.createElement('button'); bt.textContent = btn; if (cls) bt.className = cls; bt.onclick = on;
    d.append(i, tx, bt); L.append(d); return { tx, i };
  };
  if (shopTab === 'up') {
    for (const [k, ic] of UPS) {
      const lv = save.lv[k], mx = maxLv(k), c = lv < mx ? cost(k, lv) : 0;
      const { tx } = mk(ic, T.U[k][0], T.U[k][1], lv >= mx ? T.max : '🍬 ' + c, lv < mx && save.coins < c ? 'cant' : '', () => {
        if (lv >= mx || save.coins < c) return; save.coins -= c; save.lv[k]++; Snd.init(); Snd.buy(); store(); renderShop();
      });
      const bar = document.createElement('div'); bar.className = 'lv'; for (let i = 0; i < mx; i++) { const q = document.createElement('i'); if (i < lv) q.className = 'on'; bar.append(q); } tx.append(bar);
    }
  } else {
    for (const sk of SKINS) {
      const [k, c] = sk, own = save.skins.includes(k), used = save.skin === k;
      const { i } = mk('', T.Sk[k], own ? '' : '🍬 ' + c, used ? T.used : own ? T.use : '🍬 ' + c, !own && save.coins < c ? 'cant' : '', () => {
        if (!own) { if (save.coins < c) return; save.coins -= c; save.skins.push(k); Snd.init(); Snd.buy(); }
        save.skin = k; store(); renderShop();
      }, used ? ' eq' : '');
      i.style.background = `linear-gradient(135deg, ${sk[2]} 55%, ${sk[3] === 'rainbow' ? '#b05aff' : sk[3]} 55%)`; i.style.borderRadius = '12px'; i.style.height = '40px'; i.style.border = '2px solid #4a2a14';
    }
  }
}

// ---------- Pause automatique : onglet caché ou iframe du portail qui perd le focus (Portal.onHide) ----------
// La boucle n'avance plus la partie ; un toucher ou une touche reprend, sans saut (chrono remis à zéro).
let paused = false, wasPlaying = false;
const PAUSABLE = ['run', 'crash'];
function pause() {
  if (paused || !PAUSABLE.includes(G.state)) return;
  paused = true; drag = null; for (const k in keys) keys[k] = false; if (G.state === 'run') Snd.engine(false); wasPlaying = Portal.playing; Portal.gameplayStop(); $('#pauseOv').textContent = t().paused; $('#pauseOv').classList.remove('hide');
}
function resume() {
  if (!paused) return;
  paused = false; last = performance.now(); $('#pauseOv').classList.add('hide'); if (wasPlaying) Portal.gameplayStart(); if (G.state === 'run') Snd.engine(true);
}
Portal.onHide = pause;
$('#pauseOv').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); resume(); });
addEventListener('keydown', e => { if (!paused) return; e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) resume(); }, true);

let runsSinceAd = 0;
function start() {
  if (Portal.busy) return; // jamais de partie derrière une pub
  paused = false; $('#pauseOv').classList.add('hide');
  Snd.init(); newRun(); G.state = 'run'; show(null); hint(t().tap); setTimeout(() => hint(''), 2200);
  texts(); hudUpdate(); Portal.gameplayStart(); Snd.engine(true);
  if (G.rocket > 0) banner('🚀 ' + t().turbo);
}
function relaunch() { if (Portal.busy) return; runsSinceAd++; if (runsSinceAd >= 3) { runsSinceAd = 0; Portal.midgame(start); } else start(); }

let lastEarn = 0;
function gameOver() {
  if (G.state !== 'crash') return;
  if (!G.revived) { G.state = 'revive'; show('#revive'); $('#vAd').disabled = false; return; }
  finish();
}
function finish() {
  G.state = 'result'; Portal.gameplayStop(); Snd.engine(false); hint(''); $('#banner').classList.add('hide');
  const sc = Math.floor(G.score), m = Math.floor(G.d / 10), earned = G.coins + Math.floor(sc / 100);
  lastEarn = earned; save.coins += earned; save.runs++; save.far = Math.max(save.far, m);
  const rec = sc > save.best; if (rec) { save.best = sc; Portal.happy(); }
  store();
  const T = t();
  $('#rTitle').textContent = T.over + ' ' + T.res[m > 2400 ? 3 : m > 1500 ? 2 : m > 700 ? 1 : 0];
  $('#rScore').textContent = sc + ' pts'; $('#rCoins').textContent = earned;
  $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !rec);
  $('#rInfo').textContent = T.info(m, G.nears, G.maxCombo);
  $('#x2Btn').disabled = earned < 5; $('#x2Btn').textContent = T.x2;
  texts(); show('#result');
}

// ---------- Contrôles : on glisse le doigt, Mamie suit (mouvement relatif) ----------
let drag = null;
function down(e) {
  if (e.target && e.target.closest && e.target.closest('button,.panel,a')) return;
  Snd.init();
  if (G.state === 'run') drag = { px: e.clientX, x: G.tx };
}
addEventListener('pointerdown', down);
addEventListener('pointermove', e => { if (drag && G.state === 'run') G.tx = Math.max(-HALF + MW, Math.min(HALF - MW, drag.x + (e.clientX - drag.px) / S * 1.25)); });
addEventListener('pointerup', () => { drag = null; }); addEventListener('pointercancel', () => { drag = null; });
const keys = {};
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['Space', 'Enter'].includes(e.code)) { if (!e.repeat && G.state === 'result') relaunch(); e.preventDefault(); }
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });
setInterval(() => {
  if (G.state !== 'run') return;
  const k = (keys.ArrowLeft || keys.KeyA || keys.KeyQ ? -1 : 0) + (keys.ArrowRight || keys.KeyD ? 1 : 0);
  if (k) G.tx = Math.max(-HALF + MW, Math.min(HALF - MW, G.x + k * 60));
}, 16);
addEventListener('contextmenu', e => e.preventDefault());

$('#playBtn').onclick = start;
$('#upBtn').onclick = () => openShop('up', '#menu');
$('#skinBtn').onclick = () => openShop('skin', '#menu');
$('#rUp').onclick = () => openShop('up', '#result');
$('#shopBack').onclick = () => { texts(); show(shopFrom); };
$('#shopGo').onclick = relaunch;
$('#rAgain').onclick = relaunch;
$('#rHome').onclick = () => { G.state = 'menu'; texts(); show('#menu'); };
$('#moreBtn').onclick = () => show('#more');
$('#moreBack').onclick = () => show('#menu');
$('#langBtn').onclick = () => { LANG = LANG === 'fr' ? 'en' : 'fr'; save.lang = LANG; store(); texts(); };
$('#sndBtn').onclick = () => { save.snd = !save.snd; Snd.init(); Snd.setOn(save.snd); store(); texts(); };
$('#rocketBtn').onclick = () => {
  const b = $('#rocketBtn'); b.disabled = true;
  Portal.rewarded(ok => { if (ok) { rocketReady = true; Snd.buy(); } else toast(t().noad); texts(); });
};
$('#vAd').onclick = () => {
  $('#vAd').disabled = true;
  Portal.rewarded(ok => {
    if (ok && G.state === 'revive') {
      G.revived = true; G.inv = 2.5; G.spin = 0; G.air = 0; G.speed *= 0.8;
      G.obs.forEach(o => { if (o.y > G.d - 100 && o.y < G.d + 700) o.dead = true; });
      G.state = 'run'; show(null); Portal.gameplayStart(); Snd.engine(true);
    } else { $('#vAd').disabled = false; toast(t().noad); }
  });
};
$('#vNo').onclick = () => { if (!Portal.busy && G.state === 'revive') finish(); };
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
    const g = giftAmt(); save.gift = today(); save.coins += g; store(); Snd.init(); Snd.buy(); b.dataset.g = g; texts(); toast('+' + g + ' 🍬'); return;
  }
  if (!b.dataset.g) return;
  b.disabled = true;
  Portal.rewarded(ok => { b.disabled = false; if (ok) { const g = +b.dataset.g; save.coins += g; b.dataset.g = ''; store(); toast('+' + g + ' 🍬'); } else toast(t().noad); texts(); });
};

(async () => {
  await Portal.init(); load();
  LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  texts(); Portal.loaded(); requestAnimationFrame(loop);
})();

window.__game = { G, get save() { return save; }, start, finish, texts, hit };
})();
