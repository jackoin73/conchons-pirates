// Cochon Canon : tire un cochon au canon le plus loin possible, améliore, recommence.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
}
addEventListener('resize', resize); resize();

// ---------- Textes FR / EN ----------
const TXT = {
  fr: {
    sub: 'Tire le cochon le plus loin possible !', play: 'TIRER !', up: '🔧 Améliorer', hats: '🎩 Chapeaux',
    stats: (b, t) => `Record : ${b} m · Total : ${t} m`, aim: 'Touche pour viser', power: 'Touche pour tirer !',
    hold: 'Maintiens pour la fusée 🚀', more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons', best: 'Record', upTitle: 'Améliorations', hatTitle: 'Chapeaux', back: 'Retour', go: 'Tirer !',
    max: 'MAX', wear: 'Porter', worn: 'Porté', res: ['Pas mal !', 'Joli vol !', 'Quel tir !', 'Cochon céleste !'],
    rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les pièces', x2done: 'Pièces doublées !', again: 'Relancer', home: 'Menu',
    sup: '📺 Super canon +50%', supOn: 'Super canon prêt !', gift: g => `🎁 Cadeau du jour : ${g} 🪙`, giftAd: '📺 Doubler le cadeau',
    noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)', next: (n, d) => `Prochain objectif : ${n} (${d} m)`, allDone: 'Tu as atteint le bout du monde !',
    reached: 'atteint !', nowRocket: 'Maintiens l’écran en vol pour allumer la fusée !',
    U: { cannon: ['Canon', 'Tire plus fort'], aero: ['Aérodynamisme', 'Le cochon freine moins en l’air'], bounce: ['Rebond', 'Rebondit et glisse plus loin'], rocket: ['Fusée', 'Maintiens en vol pour accélérer'], luck: ['Chance', 'Plus de bonus et de pièces'] },
    L: ['Ferme', 'Village', 'Château', 'Grande ville', 'Montagnes', 'Désert', 'Océan', 'Lune ?!', 'Bout du monde'],
    Hn: { none: 'Tout nu', bandana: 'Bandana', pirate: 'Tricorne', crown: 'Couronne', viking: 'Casque viking', top: 'Haut-de-forme', chef: 'Toque', astro: 'Casque spatial', gold: 'Cochon en or' },
  },
  en: {
    sub: 'Launch the pig as far as you can!', play: 'FIRE!', up: '🔧 Upgrades', hats: '🎩 Hats',
    stats: (b, t) => `Best: ${b} m · Total: ${t} m`, aim: 'Tap to aim', power: 'Tap to fire!',
    hold: 'Hold for rocket 🚀', more: '🐷 More pig games', moreT: 'Pig games', best: 'Best', upTitle: 'Upgrades', hatTitle: 'Hats', back: 'Back', go: 'Fire!',
    max: 'MAX', wear: 'Wear', worn: 'Worn', res: ['Not bad!', 'Nice flight!', 'What a shot!', 'Space pig!'],
    rec: 'NEW RECORD!', x2: '📺 Double coins', x2done: 'Coins doubled!', again: 'Launch again', home: 'Menu',
    sup: '📺 Super cannon +50%', supOn: 'Super cannon ready!', gift: g => `🎁 Daily gift: ${g} 🪙`, giftAd: '📺 Double the gift',
    noad: 'No ad available, try again later.', demo: 'Advertisement (demo)', next: (n, d) => `Next goal: ${n} (${d} m)`, allDone: 'You reached the end of the world!',
    reached: 'reached!', nowRocket: 'Hold the screen in flight to fire the rocket!',
    U: { cannon: ['Cannon', 'Shoots harder'], aero: ['Aerodynamics', 'Less air drag'], bounce: ['Bounce', 'Bounces and slides further'], rocket: ['Rocket', 'Hold in flight to boost'], luck: ['Luck', 'More bonuses and coins'] },
    L: ['Farm', 'Village', 'Castle', 'Big city', 'Mountains', 'Desert', 'Ocean', 'The Moon?!', 'End of the world'],
    Hn: { none: 'Naked', bandana: 'Bandana', pirate: 'Tricorn', crown: 'Crown', viking: 'Viking helmet', top: 'Top hat', chef: 'Chef hat', astro: 'Space helmet', gold: 'Golden pig' },
  },
};
let LANG = 'fr';
const t = () => TXT[LANG];

// ---------- Données ----------
const UPS = [['cannon', '💥', 18], ['aero', '🪶', 22], ['bounce', '🏀', 26], ['rocket', '🚀', 60], ['luck', '🍀', 40]];
const MAXLV = 10;
let CGROW = 2.2;
const cost = (k, lv) => { const b = UPS.find(u => u[0] === k)[2]; return Math.round(b * Math.pow(CGROW, lv) / 5) * 5; };
const HATS = [['none', 0], ['bandana', 60], ['pirate', 250], ['crown', 700], ['viking', 1500], ['top', 3000], ['chef', 6000], ['astro', 12000], ['gold', 30000]];
const MARKS = [150, 400, 800, 1500, 2500, 4000, 6000, 9000, 13000]; // mètres
const PXM = 10; // pixels par mètre

let save = { coins: 0, best: 0, total: 0, lv: { cannon: 0, aero: 0, bounce: 0, rocket: 0, luck: 0 }, hats: ['none'], hat: 'none', marks: 0, gift: '', snd: true, lang: '', runs: 0, rocketTip: false };
function load() {
  try { const s = JSON.parse(Portal.get('cc_save') || 'null'); if (s) { save = Object.assign(save, s); save.lv = Object.assign({ cannon: 0, aero: 0, bounce: 0, rocket: 0, luck: 0 }, s.lv); } } catch (e) {}
}
function store() { Portal.set('cc_save', JSON.stringify(save)); }

// ---------- Son (synthé WebAudio) ----------
const Snd = {
  ac: null, master: null, rk: null,
  init() {
    if (this.ac) { if (this.ac.state === 'suspended' && !Portal.busy) this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = save.snd ? 0.5 : 0; this.master.connect(this.ac.destination);
      const n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.noise = b;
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
  hiss(dur, vol, freq, q = 1) {
    if (!this.ac) return;
    const a = this.ac, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime;
    s.buffer = this.noise; f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t0); s.stop(t0 + dur);
  },
  boom() { this.hiss(0.6, 0.8, 900); this.tone('sine', 140, 40, 0.5, 0.6); },
  oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.18); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.15, 0.13); },
  boing() { this.tone('sine', 180, 720, 0.25, 0.35); },
  coin() { this.tone('square', 990, 1320, 0.08, 0.12); this.tone('square', 1320, 1760, 0.1, 0.1, 0.07); },
  bang() { this.hiss(0.9, 0.9, 1400); this.tone('sine', 90, 30, 0.7, 0.6); },
  splat() { this.hiss(0.3, 0.6, 400, 4); },
  pop() { this.tone('triangle', 900, 200, 0.1, 0.3); this.hiss(0.08, 0.4, 3000); },
  thud() { this.tone('sine', 120, 50, 0.15, 0.4); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
  rocket(on) {
    if (!this.ac) return;
    if (on && !this.rk) {
      const s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), g = this.ac.createGain();
      s.buffer = this.noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 700; g.gain.value = 0.25;
      s.connect(f); f.connect(g); g.connect(this.master); s.start(); this.rk = s;
    } else if (!on && this.rk) { try { this.rk.stop(); } catch (e) {} this.rk = null; }
  },
};
Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };

// ---------- État ----------
const G = { state: 'menu', ang: 0.6, angT: 0, pow: 0, powT: 0, pig: null, objs: [], parts: [], nextX: 600, cam: { x: 0, y: 0, z: 1 }, shake: 0, hold: false, superShot: false, runCoins: 0, picked: 0, t: 0, markIdx: 0, sim: false };
const R = 16, GRAV = 900;

function newRun() {
  G.pig = { x: 40, y: 60, vx: 0, vy: 0, rot: 0, spin: 0, fuel: save.lv.rocket * 0.55, maxFuel: save.lv.rocket * 0.55, stopT: 0, rolling: false, maxY: 0, face: 0 };
  G.objs = []; G.parts = []; G.nextX = 500; G.picked = 0; G.runCoins = 0; G.markIdx = 0;
  while (G.markIdx < MARKS.length && MARKS[G.markIdx] <= 0) G.markIdx++;
}

const rnd = (a, b) => a + Math.random() * (b - a);
function spawnUntil(x) {
  const L = save.lv.luck;
  while (G.nextX < x) {
    const ox = G.nextX;
    G.nextX += rnd(260, 620) / (1 + L * 0.05);
    const zone = ox / PXM;
    const w = [['tramp', 22 + L], ['hay', 18], ['tnt', 9 + L * 0.8], ['mud', Math.max(5, 16 - L * 1.1)], ['balloon', 12 + L * 0.5], ['bird', 12], ['coins', 18 + L], ['fuel', save.lv.rocket ? 6 : 0]];
    let s = w.reduce((a, b) => a + b[1], 0) * Math.random(), ty = 'coins';
    for (const [k, v] of w) { if ((s -= v) <= 0) { ty = k; break; } }
    const hy = Math.min(2600, 120 + zone * 0.35);
    if (ty === 'tramp') G.objs.push({ ty, x: ox, y: 0, w: 80 });
    else if (ty === 'hay') G.objs.push({ ty, x: ox, y: 0, w: 70 });
    else if (ty === 'tnt') G.objs.push({ ty, x: ox, y: 0, w: 46 });
    else if (ty === 'mud') G.objs.push({ ty, x: ox, y: 0, w: 140 });
    else if (ty === 'coins') { const y0 = rnd(40, hy), n = 4 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) G.objs.push({ ty: 'coin', x: ox + i * 34, y: y0 + Math.sin(i * 0.9) * 30 }); }
    else G.objs.push({ ty, x: ox, y: rnd(70, hy), ph: Math.random() * 6 });
  }
}

function fx(x, y, n, col, sp = 300, life = 0.8, sz = 4, g = 1) {
  if (G.sim) return;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * rnd(0.6, 1.4), g }); }
}
function banner(txt, sub) {
  if (G.sim) return;
  const b = $('#banner'); b.innerHTML = ''; b.append(txt); if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.add('hide'), 1600);
}
const S = k => { if (!G.sim) Snd[k](); };

// ---------- Physique ----------
function fire() {
  const lv = save.lv.cannon;
  const v0 = (640 + 250 * lv) * (0.45 + 0.55 * G.pow) * (G.superShot ? 1.5 : 1);
  const p = G.pig;
  p.x = 40 + Math.cos(G.ang) * 70; p.y = 60 + Math.sin(G.ang) * 70;
  p.vx = Math.cos(G.ang) * v0; p.vy = Math.sin(G.ang) * v0; p.spin = 6 + Math.random() * 4;
  G.state = 'fly'; G.superShot = false;
  if (!G.sim) { G.shake = 14; Snd.boom(); setTimeout(() => Snd.oink(), 120); fx(p.x, p.y, 30, '#aaa', 260, 1, 9, -0.2); fx(p.x, p.y, 16, '#ffb020', 340, 0.4, 5, 0); }
}

function step(dt) {
  const p = G.pig, lv = save.lv;
  spawnUntil(p.x + 4000);
  // fusée
  const rocketOn = G.hold && p.fuel > 0 && !p.rolling;
  if (rocketOn) {
    p.fuel -= dt; p.vx += 1050 * 0.9 * dt; p.vy += 1050 * 0.45 * dt;
    if (!G.sim && Math.random() < 0.9) fx(p.x - 14, p.y - 4, 2, Math.random() < 0.5 ? '#ffb020' : '#ff5a20', 120, 0.35, 5, 0);
  }
  if (!G.sim) Snd.rocket(rocketOn);
  // air
  if (!p.rolling) {
    const drag = 0.085 * (1 - 0.085 * lv.aero);
    p.vy -= GRAV * dt;
    p.vx -= p.vx * drag * dt; p.vy -= p.vy * drag * dt;
  }
  const sp = Math.hypot(p.vx, p.vy);
  if (sp > 7000) { p.vx *= 7000 / sp; p.vy *= 7000 / sp; }
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.rot += p.spin * dt * (p.rolling ? 0 : 1);
  if (p.rolling) p.rot += p.vx * dt / R;
  p.maxY = Math.max(p.maxY, p.y);
  // objets en l'air
  for (const o of G.objs) {
    if (o.dead || o.y < 30) continue;
    const dx = o.x - p.x; if (dx > 120 || dx < -120) continue;
    const oy = o.ty === 'bird' || o.ty === 'balloon' ? o.y + Math.sin(G.t * 3 + o.ph) * 14 : o.y;
    const d = Math.hypot(dx, oy - p.y);
    if (o.ty === 'coin' && d < R + 22 + lv.luck * 3) { o.dead = true; G.picked++; S('coin'); fx(o.x, oy, 6, '#ffd23f', 150, 0.4, 3); }
    else if (o.ty === 'balloon' && d < R + 26) { o.dead = true; p.vy = Math.max(p.vy, 0) + 620; p.vx += 60; S('pop'); fx(o.x, oy, 14, '#ff4f86', 260, 0.5, 4); banner('POP !'); }
    else if (o.ty === 'bird' && d < R + 22) { o.dead = true; p.vy = Math.abs(p.vy) * 0.5 + 420; p.vx += 120; S('oink'); fx(o.x, oy, 18, '#fff', 200, 1.2, 5, 0.15); }
    else if (o.ty === 'fuel' && d < R + 24) { o.dead = true; p.fuel = p.maxFuel; S('buy'); fx(o.x, oy, 10, '#ffb020', 200, 0.5, 4); banner('⛽ FULL !'); }
  }
  // sol
  if (p.y <= R) {
    p.y = R;
    let hit = null;
    for (const o of G.objs) if (!o.dead && o.y === 0 && Math.abs(o.x - p.x) < o.w / 2 + R * 0.5) { hit = o; break; }
    if (hit && hit.ty === 'tramp' && p.vy < 0) {
      p.vy = Math.max(Math.abs(p.vy) * 1.05, 700 + lv.bounce * 45); p.vx = Math.max(p.vx * 1.06, p.vx + 60); p.rolling = false;
      hit.sq = 1; S('boing'); fx(p.x, R, 8, '#5ad16a', 200, 0.4, 4);
    } else if (hit && hit.ty === 'hay' && p.vy < 0) {
      p.vy = Math.abs(p.vy) * 0.8 + 180; p.vx *= 0.97; p.rolling = false;
      S('thud'); fx(p.x, R, 16, '#e8c04a', 220, 0.8, 4, 0.6);
    } else if (hit && hit.ty === 'tnt') {
      hit.dead = true; p.vx += 520; p.vy = Math.max(Math.abs(p.vy), 0) + 820; p.rolling = false; p.spin = 14;
      if (!G.sim) { G.shake = 20; Snd.bang(); fx(hit.x, 20, 40, '#ff7a2a', 500, 0.6, 7, 0.3); fx(hit.x, 20, 25, '#555', 300, 1.4, 10, -0.2); fx(hit.x, 20, 12, '#8a5a2a', 450, 1, 6); banner('BOUM !'); }
    } else if (hit && hit.ty === 'mud') {
      if (!p.inMud) { S('splat'); fx(p.x, R, 20, '#6b4a2a', 260, 0.9, 6); p.inMud = true; }
      p.vx *= Math.pow(0.15, dt * 3); p.vy = 0; p.rolling = true;
    } else {
      p.inMud = false;
      if (p.vy < -130) {
        p.vy = -p.vy * (0.4 + 0.035 * lv.bounce); p.vx *= 0.8 + 0.012 * lv.bounce; p.spin = p.vx / 60;
        if (!G.sim) { S('thud'); fx(p.x, 0, 6, '#7a5a2a', 120, 0.5, 4); if (Math.random() < 0.3) Snd.oink(); }
      } else {
        p.vy = 0; p.rolling = true;
        p.vx -= (260 - 14 * lv.bounce) * dt;
      }
    }
    if (p.rolling && p.vx < 6) { p.vx = 0; p.stopT += dt; }
  } else p.inMud = false;
  if (p.rolling && p.y > R + 1) p.rolling = false;
  // repères
  const m = p.x / PXM;
  while (G.markIdx < MARKS.length && m >= MARKS[G.markIdx]) {
    if (G.markIdx >= save.marks && !G.sim) { banner(t().L[G.markIdx] + ' ' + t().reached, '+' + Math.round(MARKS[G.markIdx] / 4) + ' 🪙'); G.runCoins += Math.round(MARKS[G.markIdx] / 4); save.marks = G.markIdx + 1; Snd.buy(); Portal.happy(); }
    G.markIdx++;
  }
  return p.stopT > 0.5;
}

// Simulation sans rendu (équilibrage) : window.__sim({cannon:3,...})
function simulate(lv, n = 20) {
  const bak = JSON.stringify(save), res = [];
  G.sim = true; save.lv = Object.assign({ cannon: 0, aero: 0, bounce: 0, rocket: 0, luck: 0 }, lv);
  for (let i = 0; i < n; i++) { newRun(); G.ang = 0.75; G.pow = 1; G.hold = true; fire(); let k = 0; while (!step(1 / 60) && k++ < 60 * 300); res.push(G.pig.x / PXM); }
  G.sim = false; save = JSON.parse(bak); G.hold = false;
  res.sort((a, b) => a - b); return { med: Math.round(res[n >> 1]), min: Math.round(res[0]), max: Math.round(res[n - 1]) };
}

// ---------- Rendu ----------
const ZONES = [[0, '#7ec8f0', '#cdeffd', '#6cc04a', '#4f9a35'], [1500, '#7ec8f0', '#e8f6ff', '#78c24a', '#5a9a35'], [4000, '#f0a070', '#ffe0a0', '#d8b060', '#b8903a'], [6000, '#4a90d0', '#a0d8ff', '#e8d090', '#c8b070'], [9000, '#0a0a30', '#303070', '#b0b0c0', '#8a8a9a'], [13000, '#200a30', '#602060', '#a070c0', '#704090']];
function zone(m) { let z = ZONES[0]; for (const q of ZONES) if (m >= q[0]) z = q; return z; }
function ws(x, y) { const c = G.cam; return [(x - c.x) * c.z + W * 0.28, H - 70 - (y - c.y) * c.z]; }

function drawPig(x, y, rot, sc, face) {
  cx.save(); cx.translate(x, y); cx.rotate(-rot); cx.scale(sc, sc);
  const gold = save.hat === 'gold';
  const body = gold ? '#ffd23f' : '#ffa3bd', dark = gold ? '#c89a10' : '#e86a90', ol = '#4a2a14';
  cx.lineWidth = 2.5; cx.strokeStyle = ol;
  // queue
  cx.beginPath(); cx.moveTo(-16, -2); cx.bezierCurveTo(-26, -10, -22, 6, -28, 0); cx.stroke();
  // pattes
  cx.fillStyle = dark; for (const px of [-9, 7]) { cx.beginPath(); cx.roundRect(px - 3, 8, 7, 9, 3); cx.fill(); cx.stroke(); }
  // corps
  cx.fillStyle = body; cx.beginPath(); cx.ellipse(0, 0, 19, 15, 0, 0, 6.283); cx.fill(); cx.stroke();
  // oreille
  cx.fillStyle = dark; cx.beginPath(); cx.moveTo(4, -12); cx.lineTo(10, -22); cx.lineTo(13, -10); cx.closePath(); cx.fill(); cx.stroke();
  // groin
  cx.fillStyle = dark; cx.beginPath(); cx.ellipse(18, 2, 6, 7, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = ol; cx.beginPath(); cx.arc(17, 0, 1.4, 0, 6.283); cx.arc(19.5, 4, 1.4, 0, 6.283); cx.fill();
  // oeil
  if (face === 2) { cx.beginPath(); cx.moveTo(6, -7); cx.lineTo(12, -1); cx.moveTo(12, -7); cx.lineTo(6, -1); cx.stroke(); }
  else { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(9, -4, 5, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = ol; cx.beginPath(); cx.arc(10.5, -4, 2.2, 0, 6.283); cx.fill(); }
  if (face === 1) { cx.beginPath(); cx.arc(10, 9, 4, 0, 3.14); cx.fillStyle = '#8a1a2a'; cx.fill(); cx.stroke(); }
  drawHat(save.hat);
  cx.restore();
}
function drawHat(h) {
  const ol = '#4a2a14'; cx.lineWidth = 2.5; cx.strokeStyle = ol;
  const P = (col, f) => { cx.fillStyle = col; cx.beginPath(); f(); cx.fill(); cx.stroke(); };
  if (h === 'bandana') { P('#e8303a', () => { cx.ellipse(0, -12, 15, 6, 0, 3.14, 6.283); }); P('#e8303a', () => { cx.moveTo(-14, -12); cx.lineTo(-24, -18); cx.lineTo(-22, -8); cx.closePath(); }); }
  if (h === 'pirate') { P('#222', () => { cx.moveTo(-18, -12); cx.quadraticCurveTo(0, -40, 18, -12); cx.quadraticCurveTo(0, -18, -18, -12); }); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, -22, 3, 0, 6.283); cx.fill(); }
  if (h === 'crown') P('#ffd23f', () => { cx.moveTo(-12, -12); cx.lineTo(-12, -26); cx.lineTo(-6, -19); cx.lineTo(0, -29); cx.lineTo(6, -19); cx.lineTo(12, -26); cx.lineTo(12, -12); cx.closePath(); });
  if (h === 'viking') { P('#fff', () => { cx.moveTo(-12, -16); cx.quadraticCurveTo(-26, -20, -22, -34); cx.quadraticCurveTo(-18, -22, -8, -20); }); P('#fff', () => { cx.moveTo(12, -16); cx.quadraticCurveTo(26, -20, 22, -34); cx.quadraticCurveTo(18, -22, 8, -20); }); P('#9aa', () => { cx.arc(0, -12, 13, 3.14, 6.283); cx.closePath(); }); }
  if (h === 'top') { P('#222', () => { cx.rect(-9, -36, 18, 24); }); P('#222', () => { cx.rect(-15, -14, 30, 4); }); cx.fillStyle = '#e8303a'; cx.fillRect(-9, -18, 18, 4); }
  if (h === 'chef') { P('#fff', () => { cx.rect(-10, -22, 20, 10); }); P('#fff', () => { cx.arc(-6, -26, 7, 0, 6.283); cx.arc(6, -26, 7, 0, 6.283); cx.arc(0, -31, 7, 0, 6.283); }); }
  if (h === 'astro') { cx.fillStyle = '#bfe8ff55'; cx.beginPath(); cx.arc(4, -2, 27, 0, 6.283); cx.fill(); cx.stroke(); cx.strokeStyle = '#fff9'; cx.beginPath(); cx.arc(4, -2, 21, 3.6, 4.4); cx.stroke(); }
}

function drawCannon(sx, sy, z, ang) {
  cx.save(); cx.translate(sx, sy); cx.scale(z, z);
  cx.lineWidth = 3; cx.strokeStyle = '#4a2a14';
  cx.save(); cx.translate(0, -60); cx.rotate(-ang);
  cx.fillStyle = '#333'; cx.beginPath(); cx.roundRect(-20, -18, 95, 36, 10); cx.fill(); cx.stroke();
  cx.fillStyle = '#555'; cx.fillRect(66, -20, 10, 40); cx.strokeRect(66, -20, 10, 40);
  cx.fillStyle = '#ff6b9a'; cx.fillRect(10, -18, 8, 36);
  cx.restore();
  cx.fillStyle = '#8a5a2a'; cx.beginPath(); cx.roundRect(-40, -55, 70, 30, 6); cx.fill(); cx.stroke();
  for (const wx of [-25, 15]) { cx.fillStyle = '#6b4220'; cx.beginPath(); cx.arc(wx, -22, 20, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#ffcf3f'; cx.beginPath(); cx.arc(wx, -22, 5, 0, 6.283); cx.fill(); }
  cx.restore();
}

function hills(par, col, amp, base, freq) {
  const c = G.cam; cx.fillStyle = col; cx.beginPath(); cx.moveTo(0, H);
  for (let sx = 0; sx <= W + 20; sx += 20) { const wx = (sx + c.x * c.z * par) / 200 * freq; cx.lineTo(sx, H - 70 - base - (Math.sin(wx) * 0.6 + Math.sin(wx * 2.3 + 1) * 0.4) * amp); }
  cx.lineTo(W, H); cx.fill();
}

function render() {
  const c = G.cam, p = G.pig, m = p ? p.x / PXM : 0, z = zone(m);
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (G.shake > 0) cx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, z[1]); g.addColorStop(1, z[2]); cx.fillStyle = g; cx.fillRect(-30, -30, W + 60, H + 60);
  if (m > 9000) { cx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) cx.fillRect((i * 137 - c.x * 0.02) % W + (i * 137 - c.x * 0.02 < 0 ? W : 0), (i * 71) % (H * 0.7), 2, 2); }
  // soleil / lune
  cx.fillStyle = m > 9000 ? '#eee' : '#fff3a0'; cx.beginPath(); cx.arc(W * 0.82, H * 0.18, 34, 0, 6.283); cx.fill();
  // nuages
  cx.fillStyle = '#ffffffcc';
  for (let i = 0; i < 7; i++) { const x = ((i * 320 - c.x * c.z * 0.15) % (W + 300) + W + 300) % (W + 300) - 150, y = 40 + (i * 53) % (H * 0.4) + c.y * c.z * 0.1; cx.beginPath(); cx.arc(x, y, 26, 0, 6.283); cx.arc(x + 28, y - 10, 30, 0, 6.283); cx.arc(x + 58, y, 24, 0, 6.283); cx.fill(); }
  hills(0.2, z[3] + '88', 60, 60 + c.y * c.z * 0.05, 0.6);
  hills(0.45, z[4] + 'aa', 40, 20 + c.y * c.z * 0.15, 1.1);
  // sol
  const [, gy] = ws(0, 0);
  cx.fillStyle = z[3]; cx.fillRect(-30, gy, W + 60, H - gy + 30);
  cx.fillStyle = z[4]; cx.fillRect(-30, gy, W + 60, 8 * c.z + 3);
  // poteaux de distance
  const step = c.z > 0.5 ? 50 : c.z > 0.2 ? 250 : 1000;
  const m0 = Math.floor((c.x - W * 0.28 / c.z) / PXM / step) * step;
  cx.font = `900 ${Math.max(11, 16 * c.z)}px Nunito, sans-serif`; cx.textAlign = 'center';
  for (let mm = Math.max(step, m0); mm < m0 + (W / c.z) / PXM + step * 2; mm += step) {
    const [sx] = ws(mm * PXM, 0); cx.fillStyle = '#fff8'; cx.fillRect(sx - 2, gy - 30 * c.z, 4, 30 * c.z);
    cx.fillStyle = '#fffd'; cx.fillText(mm + ' m', sx, gy + 22);
  }
  // repères (panneaux)
  MARKS.forEach((mk, i) => {
    const [sx] = ws(mk * PXM, 0); if (sx < -200 || sx > W + 200) return;
    const s = Math.max(0.6, c.z);
    cx.fillStyle = '#6b4220'; cx.fillRect(sx - 4 * s, gy - 120 * s, 8 * s, 120 * s);
    cx.fillStyle = i < save.marks ? '#ffcf3f' : '#fff4dd'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3;
    cx.beginPath(); cx.roundRect(sx - 80 * s, gy - 160 * s, 160 * s, 46 * s, 10); cx.fill(); cx.stroke();
    cx.fillStyle = '#4a2a14'; cx.font = `400 ${20 * s}px "Lilita One", cursive`; cx.fillText(t().L[i], sx, gy - 140 * s); cx.font = `900 ${13 * s}px Nunito`; cx.fillText(mk + ' m', sx, gy - 122 * s);
  });
  // objets
  for (const o of G.objs) {
    if (o.dead) continue;
    const oy = o.ty === 'bird' || o.ty === 'balloon' ? o.y + Math.sin(G.t * 3 + o.ph) * 14 : o.y;
    const [sx, sy] = ws(o.x, oy); if (sx < -150 || sx > W + 150) continue;
    cx.save(); cx.translate(sx, sy); cx.scale(c.z, c.z); cx.lineWidth = 3; cx.strokeStyle = '#4a2a14';
    if (o.ty === 'tramp') { const q = o.sq ? 1 - o.sq * 0.3 : 1; cx.fillStyle = '#333'; cx.fillRect(-36, -18, 6, 18); cx.fillRect(30, -18, 6, 18); cx.fillStyle = '#3fa9ff'; cx.beginPath(); cx.ellipse(0, -20 * q, 42, 8, 0, 0, 6.283); cx.fill(); cx.stroke(); }
    else if (o.ty === 'hay') { cx.fillStyle = '#e8c04a'; cx.beginPath(); cx.roundRect(-35, -42, 70, 42, 8); cx.fill(); cx.stroke(); cx.strokeStyle = '#b8902a'; cx.beginPath(); cx.moveTo(-35, -14); cx.lineTo(35, -14); cx.moveTo(-35, -28); cx.lineTo(35, -28); cx.stroke(); }
    else if (o.ty === 'tnt') { cx.fillStyle = '#d8302a'; cx.beginPath(); cx.roundRect(-22, -50, 44, 50, 6); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '400 16px "Lilita One"'; cx.textAlign = 'center'; cx.fillText('TNT', 0, -20); cx.strokeStyle = '#4a2a14'; cx.beginPath(); cx.moveTo(0, -50); cx.quadraticCurveTo(8, -62, 4, -68); cx.stroke(); cx.fillStyle = '#ffb020'; cx.beginPath(); cx.arc(4, -70, 3 + Math.random() * 2, 0, 6.283); cx.fill(); }
    else if (o.ty === 'mud') { cx.fillStyle = '#6b4a2a'; cx.beginPath(); cx.ellipse(0, -2, 70, 10, 0, 0, 6.283); cx.fill(); cx.fillStyle = '#8a6a4a'; cx.beginPath(); cx.arc(-20, -6, 4, 0, 6.283); cx.arc(25, -4, 3, 0, 6.283); cx.fill(); }
    else if (o.ty === 'coin') { const sq = Math.abs(Math.sin(G.t * 4 + o.x)); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(0, 0, 11 * sq + 2, 11, 0, 0, 6.283); cx.fill(); cx.stroke(); }
    else if (o.ty === 'balloon') { cx.strokeStyle = '#4a2a14'; cx.beginPath(); cx.moveTo(0, 22); cx.lineTo(0, 50); cx.stroke(); cx.fillStyle = '#ff4f86'; cx.beginPath(); cx.ellipse(0, 0, 20, 24, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#fff8'; cx.beginPath(); cx.arc(-7, -8, 5, 0, 6.283); cx.fill(); }
    else if (o.ty === 'bird') { const f = Math.sin(G.t * 14 + o.ph) * 10; cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(0, 0, 16, 10, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(-4, -2); cx.lineTo(-14, -14 + f); cx.lineTo(6, -4); cx.fill(); cx.stroke(); cx.fillStyle = '#ffb020'; cx.beginPath(); cx.moveTo(-15, 0); cx.lineTo(-24, 3); cx.lineTo(-15, 4); cx.fill(); cx.fillStyle = '#222'; cx.beginPath(); cx.arc(-8, -3, 2, 0, 6.283); cx.fill(); }
    else if (o.ty === 'fuel') { cx.fillStyle = '#ff7a2a'; cx.beginPath(); cx.roundRect(-14, -18, 28, 36, 6); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '18px sans-serif'; cx.textAlign = 'center'; cx.fillText('⛽', 0, 7); }
    cx.restore();
  }
  // canon
  const [cxs, cys] = ws(0, 0); if (cxs > -200) drawCannon(cxs + 10 * c.z, cys, c.z, G.ang);
  // visée
  if (G.state === 'aim' || G.state === 'power') {
    const [ax, ay] = ws(40, 60);
    cx.setLineDash([8, 10]); cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(ax, ay); cx.lineTo(ax + Math.cos(G.ang) * 220 * c.z, ay - Math.sin(G.ang) * 220 * c.z); cx.stroke(); cx.setLineDash([]);
    if (G.state === 'power') {
      const bx = W * 0.5 - 130, by = H * 0.68;
      cx.fillStyle = '#fff4dd'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4; cx.beginPath(); cx.roundRect(bx, by, 260, 30, 15); cx.fill(); cx.stroke();
      const gg = cx.createLinearGradient(bx, 0, bx + 260, 0); gg.addColorStop(0, '#5ad16a'); gg.addColorStop(0.6, '#ffcf3f'); gg.addColorStop(1, '#ff3a3a');
      cx.fillStyle = gg; cx.beginPath(); cx.roundRect(bx + 4, by + 4, 252 * G.pow, 22, 11); cx.fill();
    }
  }
  // particules
  for (const q of G.parts) { const [sx, sy] = ws(q.x, q.y); cx.globalAlpha = Math.max(0, q.life / q.max); cx.fillStyle = q.col; cx.fillRect(sx - q.sz * c.z, sy - q.sz * c.z, q.sz * 2 * c.z, q.sz * 2 * c.z); }
  cx.globalAlpha = 1;
  // cochon
  if (p && G.state !== 'aim' && G.state !== 'power') {
    const [sx, sy] = ws(p.x, p.y);
    const face = G.state === 'result' ? 2 : (Math.hypot(p.vx, p.vy) > 900 ? 1 : 0);
    drawPig(sx, sy, p.rolling ? p.rot : p.rot, c.z * 1.1, face);
    // indicateur hors écran
    if (sy < 10) { cx.fillStyle = '#ff6b9a'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(sx, 8); cx.lineTo(sx - 12, 28); cx.lineTo(sx + 12, 28); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '900 14px Nunito'; cx.fillText(Math.round(p.y / PXM) + ' m', sx, 46); }
  }
}

// ---------- Boucle ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now; G.t += dt;
  if (G.state === 'aim') { G.angT += dt; G.ang = 0.2 + (Math.sin(G.angT * 2.2) * 0.5 + 0.5) * 1.15; }
  if (G.state === 'power') { G.powT += dt; G.pow = Math.abs(((G.powT * 1.3) % 2) - 1); G.pow = 1 - G.pow; }
  if (G.state === 'fly') {
    for (let i = 0; i < 2; i++) if (step(dt / 2)) { endRun(); break; }
    const p = G.pig;
    $('#hDist').textContent = Math.round(p.x / PXM) + ' m';
    $('#hCoins').textContent = save.coins;
    if (p.maxFuel > 0) $('#fuel i').style.width = Math.max(0, p.fuel / p.maxFuel * 100) + '%';
  }
  // caméra
  const c = G.cam, p = G.pig;
  if (G.camLock) Object.assign(c, G.camLock);
  else if (p && (G.state === 'fly' || G.state === 'result')) {
    const tz = Math.max(0.22, Math.min(1, (H * 0.55) / (p.y + 180)));
    c.z += (tz - c.z) * Math.min(1, dt * 3);
    c.x += (p.x - c.x) * Math.min(1, dt * 8);
    c.y = 0;
  } else { c.x += (60 - c.x) * Math.min(1, dt * 4); c.z += (1 - c.z) * Math.min(1, dt * 4); }
  for (const o of G.objs) if (o.sq) o.sq = Math.max(0, o.sq - dt * 4);
  for (const q of G.parts) { q.life -= dt; q.vy -= GRAV * q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y < 2 && q.g > 0) { q.y = 2; q.vx *= 0.8; q.vy = 0; } }
  G.parts = G.parts.filter(q => q.life > 0);
  if (G.parts.length > 600) G.parts.splice(0, G.parts.length - 600);
  if (G.state === 'fly') G.objs = G.objs.filter(o => o.x > G.pig.x - 2000);
  G.shake = Math.max(0, G.shake - dt * 40);
  render();
  requestAnimationFrame(loop);
}

// ---------- Interface ----------
const show = id => { for (const s of ['#menu', '#shop', '#result', '#more']) $(s).classList.toggle('hide', s !== id); };
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const giftAmt = () => 40 + Math.round(save.best / 3);

function texts() {
  const T = t(); document.documentElement.lang = LANG;
  $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play; $('#upBtn').textContent = T.up; $('#hatBtn').textContent = T.hats;
  $('#mStats').textContent = T.stats(save.best, save.total); $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR';
  $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
  $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go; $('#x2Btn').textContent = T.x2; $('#rUp').textContent = T.up; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home;
  $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
  $('#moreBtn').classList.toggle('hide', Portal.kind === 'off' || !renderPigGames($('#moreList'), 'canon', Portal.kind, LANG));
  $('#superBtn').textContent = T.sup; $('#adTxt').textContent = T.demo;
  $('#hBest').textContent = T.best + ' : ' + save.best + ' m';
  const g = save.gift !== today(); $('#giftBtn').classList.toggle('hide', !g); $('#giftBtn').textContent = T.gift(giftAmt());
  const can = UPS.some(([k]) => save.lv[k] < MAXLV && save.coins >= cost(k, save.lv[k]));
  for (const b of ['#upBtn', '#rUp']) b && $(b).classList.toggle('gift', can);
}

let shopTab = 'up';
function openShop(tab) { shopTab = tab; renderShop(); show('#shop'); }
function renderShop() {
  const T = t(); $('#shopTitle').textContent = shopTab === 'up' ? T.upTitle : T.hatTitle; $('#sCoins').textContent = save.coins;
  const L = $('#shopList'); L.innerHTML = '';
  const mk = (ic, name, desc, btn, cls, on, extra) => {
    const d = document.createElement('div'); d.className = 'item' + (extra || '');
    const i = document.createElement('span'); i.className = 'ic'; i.textContent = ic;
    const tx = document.createElement('div'); tx.className = 'tx'; const b = document.createElement('b'); b.textContent = name; const s = document.createElement('small'); s.textContent = desc; tx.append(b, s);
    const bt = document.createElement('button'); bt.textContent = btn; if (cls) bt.className = cls; bt.onclick = on;
    d.append(i, tx, bt); L.append(d); return tx;
  };
  if (shopTab === 'up') {
    for (const [k, ic] of UPS) {
      const lv = save.lv[k], c = lv < MAXLV ? cost(k, lv) : 0;
      const tx = mk(ic, T.U[k][0], T.U[k][1], lv >= MAXLV ? T.max : '🪙 ' + c, lv < MAXLV && save.coins < c ? 'cant' : '', () => {
        if (lv >= MAXLV || save.coins < c) return;
        save.coins -= c; save.lv[k]++; Snd.init(); Snd.buy(); store(); renderShop();
        if (k === 'rocket' && !save.rocketTip) { save.rocketTip = true; store(); toast(T.nowRocket); }
      });
      const bar = document.createElement('div'); bar.className = 'lv'; for (let i = 0; i < MAXLV; i++) { const q = document.createElement('i'); if (i < lv) q.className = 'on'; bar.append(q); } tx.append(bar);
    }
  } else {
    const ic = { none: '🐷', bandana: '🧣', pirate: '🏴‍☠️', crown: '👑', viking: '⚔️', top: '🎩', chef: '👨‍🍳', astro: '👨‍🚀', gold: '✨' };
    for (const [k, c] of HATS) {
      const own = save.hats.includes(k), worn = save.hat === k;
      mk(ic[k], T.Hn[k], own ? '' : '🪙 ' + c, worn ? T.worn : own ? T.wear : '🪙 ' + c, !own && save.coins < c ? 'cant' : '', () => {
        if (!own) { if (save.coins < c) return; save.coins -= c; save.hats.push(k); Snd.init(); Snd.buy(); }
        save.hat = k; store(); renderShop();
      }, worn ? ' eq' : '');
    }
  }
}

let runsSinceAd = 0;
function startAim() {
  Snd.init();
  newRun(); G.state = 'aim'; G.angT = Math.random() * 3; G.pow = 0;
  show(null); $('#hud').classList.remove('hide'); $('#fuel').classList.toggle('hide', !save.lv.rocket);
  $('#hDist').textContent = '0 m'; $('#hCoins').textContent = save.coins;
  hint(t().aim); texts();
  $('#superBtn').classList.toggle('hide', G.superShot || save.runs < 2);
  Portal.gameplayStart();
}
function relaunch() {
  runsSinceAd++;
  if (runsSinceAd >= 3) { runsSinceAd = 0; Portal.midgame(startAim); } else startAim();
}
function hint(s) { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); }

let lastRun = 0;
function endRun() {
  const p = G.pig, d = Math.round(p.x / PXM); G.state = 'result'; Snd.rocket(false); G.hold = false; hint('');
  Portal.gameplayStop();
  const L = save.lv.luck;
  const earned = Math.round(d * 0.1 * (1 + L * 0.12)) + Math.round(G.picked * 3 * (1 + L * 0.2)) + G.runCoins + 5;
  lastRun = earned; save.coins += earned; save.total += d; save.runs++;
  const rec = d > save.best; if (rec) { save.best = d; Portal.happy(); }
  store();
  const T = t();
  $('#rTitle').textContent = T.res[Math.min(3, Math.floor(Math.log10(Math.max(1, d)) - 1))] || T.res[0];
  $('#rDist').textContent = d + ' m'; $('#rCoins').textContent = earned;
  $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !rec);
  const nx = MARKS.findIndex(mk => mk > save.best);
  const gl = $('#rGoal');
  if (nx < 0) { gl.querySelector('span').textContent = T.allDone; gl.querySelector('i').style.width = '100%'; }
  else { const prev = nx ? MARKS[nx - 1] : 0; gl.querySelector('span').textContent = T.next(T.L[nx], MARKS[nx]); gl.querySelector('i').style.width = Math.max(3, (save.best - prev) / (MARKS[nx] - prev) * 100) + '%'; }
  $('#x2Btn').disabled = earned < 5; $('#x2Btn').textContent = T.x2;
  $('#superBtn').classList.add('hide');
  texts();
  setTimeout(() => { if (G.state === 'result') { show('#result'); $('#hud').classList.add('hide'); } }, 700);
}

function press(e) {
  if (Portal.busy) return;
  if (e && e.target && e.target.closest && e.target.closest('button,.panel')) return;
  Snd.init();
  if (G.state === 'aim') { G.state = 'power'; G.powT = 0; hint(t().power); $('#superBtn').classList.add('hide'); S('thud'); }
  else if (G.state === 'power') { fire(); hint(save.lv.rocket ? t().hold : ''); setTimeout(() => { if (G.state === 'fly') hint(''); }, 1800); G.hold = false; }
  else if (G.state === 'fly') G.hold = true;
}
function release() { G.hold = false; }
addEventListener('pointerdown', press);
addEventListener('pointerup', release); addEventListener('pointercancel', release);
addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') { if (!e.repeat && !Portal.busy) { if (G.state === 'result') relaunch(); else press(); } e.preventDefault(); } });
addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') release(); });
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { G.hold = false; Snd.rocket(false); } });
addEventListener('blur', () => { G.hold = false; Snd.rocket(false); });

$('#playBtn').onclick = startAim;
$('#moreBtn').onclick = () => show('#more');
$('#moreBack').onclick = () => show('#menu');
$('#upBtn').onclick = () => openShop('up');
$('#hatBtn').onclick = () => openShop('hat');
$('#rUp').onclick = () => openShop('up');
$('#shopBack').onclick = () => { texts(); show(G.state === 'result' ? '#result' : '#menu'); };
$('#shopGo').onclick = relaunch;
$('#rAgain').onclick = relaunch;
$('#rHome').onclick = () => { G.state = 'menu'; texts(); show('#menu'); };
$('#langBtn').onclick = () => { LANG = LANG === 'fr' ? 'en' : 'fr'; save.lang = LANG; store(); texts(); };
$('#sndBtn').onclick = () => { save.snd = !save.snd; Snd.init(); Snd.setOn(save.snd); store(); texts(); };
$('#x2Btn').onclick = () => {
  const b = $('#x2Btn'); b.disabled = true;
  Portal.rewarded(ok => {
    if (ok) { save.coins += lastRun; store(); $('#rCoins').textContent = lastRun * 2; b.textContent = t().x2done; Snd.buy(); texts(); }
    else { b.disabled = false; toast(t().noad); }
  });
};
$('#superBtn').onclick = e => {
  e.stopPropagation();
  Portal.rewarded(ok => {
    if (ok) { G.superShot = true; $('#superBtn').classList.add('hide'); toast(t().supOn); }
    else toast(t().noad);
  });
};
$('#giftBtn').onclick = () => {
  if (save.gift === today()) return;
  const g = giftAmt(); save.gift = today(); save.coins += g; store(); Snd.init(); Snd.buy(); texts(); toast('+' + g + ' 🪙');
  const b = $('#giftBtn'); b.classList.remove('hide'); b.textContent = t().giftAd;
  b.onclick = () => { b.disabled = true; Portal.rewarded(ok => { b.disabled = false; if (ok) { save.coins += g; store(); toast('+' + g + ' 🪙'); b.onclick = null; } else toast(t().noad); texts(); }); };
};

// ---------- Démarrage ----------
(async () => {
  await Portal.init();
  load();
  LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  texts(); newRun();
  Portal.loaded();
  requestAnimationFrame(loop);
})();

window.__game = { G, get save() { return save; }, set save(s) { save = s; }, simulate, setGrow: g => { CGROW = g; }, startAim, endRun, texts, cost };
})();
