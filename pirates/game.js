/* Cochons Pirates — jeu de bataille navale arcade, cochons volants, rhum et sang. */
'use strict';

// ---------- Outils ----------
const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist2 = (ax, ay, bx, by) => (ax - bx) ** 2 + (ay - by) ** 2;
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const $ = id => document.getElementById(id);

const OUTLINE = '#1a1a1a';
const WORLD = 3200;

// ---------- Canvas ----------
const canvas = $('game');
let ctx = canvas.getContext('2d');
let W = 0, H = 0, DPR = 1, ZOOM = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  ZOOM = clamp(Math.sqrt(W * H) / 700, 0.55, 1.4);
}
window.addEventListener('resize', resize);
resize();

// ---------- Options & sauvegarde ----------
const save = {
  get(k, d) { try { const v = localStorage.getItem('cp_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cp_' + k, JSON.stringify(v)); } catch (e) { /* rien */ } },
};
const opts = { drunk: save.get('drunk', false), _high: save.get('high', false), sound: save.get('sound', true), music: save.get('music', true), _gore: save.get('gore', true), wild: isWild() };
// en version tout public, gore et joints sont coupés quels que soient les réglages
Object.defineProperty(opts, 'gore', { get() { return this._gore && this.wild; } });
Object.defineProperty(opts, 'high', { get() { return this._high && this.wild; } });
function applyWild() {
  opts.wild = isWild();
  document.body.classList.toggle('safe', !opts.wild);
  $('optWild').checked = opts.wild;
  // sur un portail, l'interrupteur reste caché tant que le code secret n'a pas été tapé
  $('optWildRow').classList.toggle('hidden', PORTAL && !opts.wild);
  if (typeof refreshName === 'function') refreshName();
}
$('optDrunk').checked = opts.drunk;
$('optSound').checked = opts.sound;
$('optGore').checked = opts._gore;
$('optDrunk').onchange = e => { opts.drunk = e.target.checked; save.set('drunk', opts.drunk); };
$('optHigh').checked = opts._high;
$('optHigh').onchange = e => { opts._high = e.target.checked; save.set('high', opts._high); };
$('optWild').onchange = e => { save.set('wild', e.target.checked); applyWild(); };
$('optSound').onchange = e => { opts.sound = e.target.checked; save.set('sound', opts.sound); if (opts.sound) { Sound.init(); Music.start(); } else Music.stop(); };
$('optMusic').checked = opts.music;
$('optMusic').onchange = e => { opts.music = e.target.checked; save.set('music', opts.music); if (opts.music) { Sound.init(); Music.start(); } else Music.stop(); };
$('optGore').onchange = e => { opts._gore = e.target.checked; save.set('gore', opts._gore); };
applyWild();

// ---------- Son (synthétisé, aucun fichier) ----------
const Sound = {
  ac: null, master: null, noiseBuf: null,
  init() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); Music.start(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ac = new AC();
    this.master = this.ac.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ac.destination);
    const len = this.ac.sampleRate;
    this.noiseBuf = this.ac.createBuffer(1, len, this.ac.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    Music.start();
  },
  ok() { return opts.sound && this.ac && this.ac.state === 'running'; },
  vol(x, y) {
    if (!game.player) return 1;
    const d = Math.sqrt(dist2(x, y, game.player.x, game.player.y));
    return clamp(1 - d / 1400, 0, 1);
  },
  noise(dur, freq, gain, type = 'lowpass', when = 0) {
    const t = this.ac.currentTime + when;
    const src = this.ac.createBufferSource(); src.buffer = this.noiseBuf;
    const f = this.ac.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = this.ac.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t, Math.random() * 0.5); src.stop(t + dur);
  },
  tone(type, f0, f1, dur, gain, when = 0) {
    const t = this.ac.currentTime + when;
    const o = this.ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = this.ac.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  boom(v = 1) { if (!this.ok() || v <= 0.02) return; this.noise(0.5, 400, 0.9 * v); this.tone('sine', 120, 40, 0.35, 0.7 * v); },
  oink(v = 1) {
    if (!this.ok() || v <= 0.02) return;
    const t = this.ac.currentTime, base = rand(220, 340);
    const o = this.ac.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(base, t); o.frequency.linearRampToValueAtTime(base * 1.9, t + 0.08); o.frequency.linearRampToValueAtTime(base * 1.2, t + 0.22);
    const f = this.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2;
    const g = this.ac.createGain(); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.35 * v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(f); f.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.27);
  },
  squeal(v = 1) { if (!this.ok() || v <= 0.02) return; this.tone('sawtooth', 700, 1400, 0.15, 0.15 * v); this.tone('square', 1300, 600, 0.2, 0.08 * v, 0.1); },
  splat(v = 1) { if (!this.ok() || v <= 0.02) return; this.noise(0.18, 1200, 0.6 * v); this.tone('triangle', 200, 60, 0.15, 0.4 * v); },
  crunch(v = 1) { if (!this.ok() || v <= 0.02) return; this.noise(0.25, 2500, 0.5 * v, 'bandpass'); this.noise(0.12, 600, 0.6 * v); },
  splash(v = 1) { if (!this.ok() || v <= 0.02) return; this.noise(0.35, 3000, 0.25 * v, 'highpass'); },
  gulp() { if (!this.ok()) return; for (let i = 0; i < 3; i++) this.tone('sine', 300, 120, 0.12, 0.4, i * 0.16); },
  hic() { if (!this.ok()) return; this.tone('square', 500, 900, 0.08, 0.15); },
  pickup() { if (!this.ok()) return; this.tone('square', 600, 1200, 0.1, 0.12); this.tone('square', 900, 1800, 0.12, 0.1, 0.08); },
  bigBoom(v = 1) { if (!this.ok() || v <= 0.02) return; this.noise(1.2, 250, 1.0 * v); this.tone('sine', 90, 25, 0.9, 0.9 * v); },
  chomp(v = 1) { if (!this.ok() || v <= 0.02) return; this.noise(0.1, 800, 0.6 * v); this.noise(0.1, 800, 0.6 * v, 'lowpass', 0.12); },
  cough() { if (!this.ok()) return; for (let i = 0; i < 3; i++) this.noise(0.15, 900, 0.5, 'bandpass', i * 0.22); },
  giggle() { if (!this.ok()) return; for (let i = 0; i < 4; i++) this.tone('triangle', 700 - i * 40, 500 - i * 40, 0.09, 0.12, i * 0.12); },
  vomit() { if (!this.ok()) return; this.tone('sawtooth', 160, 70, 0.7, 0.25); this.noise(0.8, 700, 0.4); },
};


// ---------- Musique (chant de marins traditionnel, synthétisé) ----------
// « What shall we do with a drunken sailor », air traditionnel du domaine public
const SHANTY = [
  [69, 2], [69, 1], [69, 1], [69, 2], [69, 1], [69, 1], [69, 2], [62, 2], [65, 2], [69, 2],
  [67, 2], [67, 1], [67, 1], [67, 2], [67, 1], [67, 1], [67, 2], [60, 2], [64, 2], [67, 2],
  [69, 2], [69, 1], [69, 1], [69, 2], [69, 1], [69, 1], [69, 2], [71, 2], [72, 2], [74, 2],
  [72, 2], [69, 2], [67, 2], [64, 2], [62, 4], [62, 4],
  [69, 4], [69, 2], [69, 2], [69, 2], [62, 2], [65, 2], [69, 2],
  [67, 4], [67, 2], [67, 2], [67, 2], [60, 2], [64, 2], [67, 2],
  [69, 4], [69, 2], [69, 2], [69, 2], [71, 2], [72, 2], [74, 2],
  [72, 2], [69, 2], [67, 2], [64, 2], [62, 4], [62, 4],
];
const SHANTY_BASS = [50, 48, 50, 48, 50, 48, 50, 48]; // une fondamentale toutes les 2 mesures (16 croches)
const Music = {
  timer: null, nextT: 0, idx: 0, left: 0, eighth: 0, gain: null,
  start() {
    const ac = Sound.ac;
    if (!ac || this.timer || !opts.music || !opts.sound) return;
    this.gain = ac.createGain(); this.gain.gain.value = 0.16; this.gain.connect(Sound.master);
    this.nextT = ac.currentTime + 0.1; this.idx = 0; this.left = 0; this.eighth = 0;
    this.timer = setInterval(() => this.tick(), 60);
  },
  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.gain) { try { this.gain.disconnect(); } catch (e) { /* rien */ } this.gain = null; }
  },
  tick() {
    const ac = Sound.ac;
    if (!ac || ac.state !== 'running') return;
    const boss = game.state === 'play' && game.ships.some(s => s.T.boss && !s.dead);
    const hi = Math.min(1, game.high || 0), dr = Math.min(1.2, game.drunk || 0);
    const bpm = (boss ? 150 : game.state === 'play' ? 126 : 104) * (1 - hi * 0.3);
    const e8 = 60 / bpm / 2;
    while (this.nextT < ac.currentTime + 0.25) {
      const t = this.nextT;
      // mélodie
      if (this.left <= 0) {
        const [note, len] = SHANTY[this.idx % SHANTY.length];
        this.idx++; this.left = len;
        const detune = Math.sin(t * 1.7) * 60 * dr + Math.sin(t * 5) * 15 * dr;
        this.voice(note, t, len * e8 * 0.92, detune, hi);
      }
      this.left--;
      // basse et percussions
      const pos = this.eighth % 16;
      if (pos % 4 === 0) {
        const root = SHANTY_BASS[Math.floor(this.eighth / 16) % SHANTY_BASS.length];
        this.bass(pos % 8 === 0 ? root : root + 7, t, e8 * 1.6);
        this.kick(t, pos % 8 === 0 ? 1 : 0.6);
      }
      if (pos % 2 === 1) this.hat(t, boss ? 0.5 : 0.3);
      this.eighth++;
      this.nextT += e8;
    }
  },
  freq: m => 440 * Math.pow(2, (m - 69) / 12),
  voice(m, t, dur, detune, hi) {
    const ac = Sound.ac, f = this.freq(m);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.02); g.gain.setValueAtTime(0.42, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200 - hi * 1500;
    lp.connect(g); g.connect(this.gain);
    // deux anches légèrement désaccordées : son d'accordéon
    for (const [type, dt, vol] of [['square', -8, 0.35], ['sawtooth', 8, 0.25]]) {
      const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = dt + detune;
      const og = ac.createGain(); og.gain.value = vol;
      o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.05);
    }
  },
  bass(m, t, dur) {
    const ac = Sound.ac;
    const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = this.freq(m - 12);
    const g = ac.createGain(); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.gain); o.start(t); o.stop(t + dur + 0.05);
  },
  kick(t, v) {
    const ac = Sound.ac;
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    const g = ac.createGain(); g.gain.setValueAtTime(0.9 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g); g.connect(this.gain); o.start(t); o.stop(t + 0.2);
  },
  hat(t, v) {
    const ac = Sound.ac;
    const src = ac.createBufferSource(); src.buffer = Sound.noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    const g = ac.createGain(); g.gain.setValueAtTime(0.25 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    src.connect(f); f.connect(g); g.connect(this.gain); src.start(t, Math.random() * 0.5); src.stop(t + 0.06);
  },
};

// ---------- Entrées ----------
const input = { jx: 0, jy: 0, jActive: false, jId: null, jOx: 0, jOy: 0, jCx: 0, jCy: 0, fire: false, keys: {} };
const JOY_R = 60;
canvas.addEventListener('pointerdown', e => {
  Sound.init();
  if (input.jActive) return;
  if (e.clientX > W * 0.6 && e.pointerType === 'touch') return;
  input.jActive = true; input.jId = e.pointerId;
  input.jOx = input.jCx = e.clientX; input.jOy = input.jCy = e.clientY;
  input.jx = input.jy = 0;
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
});
canvas.addEventListener('pointermove', e => {
  if (!input.jActive || e.pointerId !== input.jId) return;
  let dx = e.clientX - input.jOx, dy = e.clientY - input.jOy;
  const d = Math.hypot(dx, dy);
  if (d > JOY_R) { // le joystick suit le doigt
    input.jOx += dx * (1 - JOY_R / d); input.jOy += dy * (1 - JOY_R / d);
    dx = e.clientX - input.jOx; dy = e.clientY - input.jOy;
  }
  input.jCx = e.clientX; input.jCy = e.clientY;
  input.jx = dx / JOY_R; input.jy = dy / JOY_R;
});
const endJoy = e => { if (e.pointerId === input.jId) { input.jActive = false; input.jx = input.jy = 0; input.jId = null; } };
canvas.addEventListener('pointerup', endJoy);
canvas.addEventListener('pointercancel', endJoy);

const fireBtn = $('fireBtn'), rumBtn = $('rumBtn');
fireBtn.addEventListener('pointerdown', e => { e.preventDefault(); Sound.init(); input.fire = true; fireBtn.classList.add('down'); });
const fireUp = () => { input.fire = false; fireBtn.classList.remove('down'); };
fireBtn.addEventListener('pointerup', fireUp);
fireBtn.addEventListener('pointercancel', fireUp);
fireBtn.addEventListener('pointerleave', fireUp);
rumBtn.addEventListener('pointerdown', e => { e.preventDefault(); Sound.init(); drinkRum(); });
$('weedBtn').addEventListener('pointerdown', e => { e.preventDefault(); Sound.init(); smokeJoint(); });
$('megaBtn').addEventListener('pointerdown', e => { e.preventDefault(); Sound.init(); launchMega(); });
$('pauseBtn').addEventListener('click', () => setPause(true));
window.addEventListener('contextmenu', e => e.preventDefault());

let cheatBuf = '';
window.addEventListener('keydown', e => {
  Sound.init();
  input.keys[e.code] = true;
  if (e.code === 'Space') input.fire = true;
  if (e.code === 'KeyR') drinkRum();
  if (e.code === 'KeyF') smokeJoint();
  if (e.code === 'KeyE') launchMega();
  // code secret tapé au clavier dans le menu
  if (game.state === 'menu' && e.key && e.key.length === 1 && document.activeElement !== $('cheatInput')) {
    cheatBuf = (cheatBuf + e.key.toUpperCase()).slice(-14);
    for (const c in CHEATS) if (cheatBuf.endsWith(c)) { tryCheat(c); cheatBuf = ''; }
  }
  if (e.code === 'KeyP' || e.code === 'Escape') { if (game.state === 'play') setPause(true); else if (game.state === 'pause') setPause(false); }
});
window.addEventListener('keyup', e => { input.keys[e.code] = false; if (e.code === 'Space') input.fire = false; });

// ---------- Types de navires ----------
const SHIPS = {
  player:  { name: 'Le Groin Sanglant', L: 88, Wd: 30, hp: 140, speed: 175, turn: 1.9, pigs: 3, reload: 1.4, dmg: 14, hull: '#8b5a2b', deck: '#c58b4f', sail: '#f4ecd8', flag: '#d62828', crew: 10 },
  sloop:   { name: 'Sloop', L: 60, Wd: 22, hp: 45, speed: 150, turn: 2.0, pigs: 2, reload: 2.4, dmg: 7, hull: '#4a3a2a', deck: '#8a6f4e', sail: '#bfb5a0', flag: '#1a1a1a', crew: 5, score: 100 },
  brig:    { name: 'Brick', L: 82, Wd: 28, hp: 90, speed: 120, turn: 1.5, pigs: 3, reload: 2.8, dmg: 8, hull: '#3b4a5a', deck: '#7d8a96', sail: '#d9d0c0', flag: '#1a1a1a', crew: 8, score: 200 },
  galleon: { name: 'Galion', L: 115, Wd: 40, hp: 200, speed: 85, turn: 1.0, pigs: 5, reload: 3.3, dmg: 9, hull: '#5a2a2a', deck: '#9e6b4a', sail: '#e8dcc0', flag: '#2a2a2a', crew: 14, score: 450 },
  brulot:  { name: 'Brûlot', L: 52, Wd: 20, hp: 28, speed: 200, turn: 2.4, pigs: 0, reload: 99, dmg: 0, hull: '#2a2a2a', deck: '#5a4030', sail: '#ff7b00', flag: '#ff3b00', crew: 3, score: 150, kamikaze: true },
  boss:    { name: 'Le Jambon Noir', L: 160, Wd: 54, hp: 700, speed: 78, turn: 0.8, pigs: 7, reload: 2.4, dmg: 10, hull: '#151515', deck: '#3a2a20', sail: '#2a2a2a', flag: '#ff2a6d', crew: 24, score: 3000, boss: true, ach: 'jambon', coins: 300 },
  ghost:   { name: 'Le Hollandais Volant', L: 120, Wd: 40, hp: 520, speed: 150, turn: 1.6, pigs: 5, reload: 1.9, dmg: 9, hull: '#2f5d50', deck: '#5f9f86', sail: '#c8ffe8', flag: '#76ff03', crew: 12, score: 3500, boss: true, ghost: true, ach: 'ghost', coins: 350 },
  kraken:  { name: 'Le Kraken', L: 130, Wd: 130, hp: 650, speed: 45, turn: 1.2, pigs: 0, reload: 99, dmg: 0, hull: '#5b2a86', deck: '#7b3fa8', sail: '#000', flag: '#000', crew: 0, score: 4000, boss: true, custom: 'kraken', ach: 'kraken', coins: 400 },
  tentacle:{ name: 'Tentacule', L: 70, Wd: 48, hp: 45, speed: 0, turn: 0, pigs: 0, reload: 99, dmg: 0, hull: '#7b3fa8', deck: '#9d5cc9', sail: '#000', flag: '#000', crew: 0, score: 80, custom: 'tentacle', noCollide: true },
  sow:     { name: 'Mamie Truie', L: 150, Wd: 100, hp: 600, speed: 125, turn: 1.4, pigs: 0, reload: 99, dmg: 0, hull: '#ff9eb5', deck: '#e5738f', sail: '#000', flag: '#000', crew: 0, score: 4000, boss: true, custom: 'sow', noCollide: true, ach: 'sow', coins: 400 },
  cata:    { name: 'Catapénis', L: 74, Wd: 44, hp: 70, speed: 95, turn: 2, pigs: 0, reload: 99, dmg: 0, hull: '#8b5a2b', deck: '#c58b4f', sail: '#000', flag: '#ff4fd8', crew: 3, score: 250, custom: 'cata' },
};
const BOSS_CYCLE = ['boss', 'kraken', 'ghost', 'sow'];

// ---------- État du jeu ----------
const game = {
  state: 'menu', t: 0, wave: 0, score: 0, combo: 1, comboT: 0, kills: 0,
  player: null, ships: [], pigs: [], parts: [], decals: [], swimmers: [], sharks: [], pickups: [], texts: [], islands: [],
  cam: { x: 0, y: 0, shake: 0, rot: 0 },
  drunk: 0, rum: 3, golden: 0, waveDelay: 0, flash: 0, hicT: 5,
  bombs: [], treasure: null, coinsRun: 0, rumsDrunk: 0, waveDamage: 0, map: null,
  high: 0, joints: 2, jointsSmoked: 0, gigT: 4, visions: [],
};

function makeShip(type, x, y, team) {
  let T = SHIPS[type];
  if (type === 'player') {
    const sk = SHIP_SKINS[profile.equip.ship] || SHIP_SKINS.classic;
    T = Object.assign({}, T, { hull: sk.hull, deck: sk.deck, sail: sk.sail, flag: sk.flag, mark: sk.mark, pattern: sk.pattern });
  }
  return {
    type, T, x, y, a: rand(0, TAU), vx: 0, vy: 0, speed: 0, team,
    hp: T.hp, maxHp: T.hp, reloadL: rand(0.5, 1.5), reloadR: rand(0.5, 1.5),
    holes: [], stains: [], fire: 0, dead: false, sinkT: 0, hitFlash: 0, stun: 0,
    crew: T.crew, ai: { strafe: Math.random() < 0.5 ? 1 : -1, t: rand(0, 3), wander: rand(0, TAU) },
    wake: 0, bob: rand(0, TAU),
  };
}

// Améliorations du joueur
const perks = { pigs: 0, reload: 1, dmg: 1, speed: 1, ramMul: 1, explodeChance: 0, burn: false, liver: 1, regen: 0, magnet: 0 };

function makeIslands() {
  const out = [];
  for (let i = 0; i < 9; i++) {
    let x, y, r, tries = 0;
    do {
      x = rand(250, WORLD - 250); y = rand(250, WORLD - 250); r = rand(70, 170); tries++;
    } while (tries < 50 && (dist2(x, y, WORLD / 2, WORLD / 2) < 500 ** 2 || out.some(o => dist2(x, y, o.x, o.y) < (o.r + r + 220) ** 2)));
    const pts = [];
    const n = 14;
    for (let k = 0; k < n; k++) pts.push(r * rand(0.82, 1.1));
    const palms = [];
    for (let k = 0; k < randi(1, 3); k++) palms.push({ a: rand(0, TAU), d: rand(0, r * 0.45), s: rand(0.8, 1.2) });
    const rocks = [];
    for (let k = 0; k < randi(2, 5); k++) { const a = rand(0, TAU); rocks.push({ x: Math.cos(a) * r * rand(1.05, 1.25), y: Math.sin(a) * r * rand(1.05, 1.25), s: rand(7, 16), rot: rand(0, TAU) }); }
    const hut = Math.random() < 0.35 ? { a: rand(0, TAU), d: r * 0.25 } : null;
    out.push({ x, y, r, pts, palms, rocks, hut, skull: Math.random() < 0.4 });
  }
  return out;
}

function startGame() {
  Sound.init();
  Object.assign(perks, { pigs: 0, reload: 1, dmg: 1, speed: 1, ramMul: 1, explodeChance: 0, burn: false, liver: 1, regen: 0, magnet: 0 });
  Object.assign(game, {
    state: 'play', t: 0, wave: 0, score: 0, combo: 1, comboT: 0, kills: 0,
    ships: [], pigs: [], parts: [], decals: [], swimmers: [], sharks: [], pickups: [], texts: [],
    drunk: opts.drunk ? 0.7 : 0, rum: 3, golden: 0, waveDelay: 1.2, waveReady: false, waveEnding: false, flash: 0, hicT: 5,
    bombs: [], treasure: null, coinsRun: 0, rumsDrunk: 0, waveDamage: 0,
    high: opts.high ? 0.65 : 0, joints: 2, jointsSmoked: 0, gigT: 4, visions: [],
    rage: 0, megas: [], weather: null, bolts: [], megaCount: 0,
  });
  game.map = MAPS[profile.equip.map] || MAPS.caraibes;
  // améliorations permanentes de la boutique
  perks.reload *= Math.pow(0.96, upLevel('reload'));
  perks.dmg *= 1 + 0.06 * upLevel('dmg');
  perks.speed *= 1 + 0.04 * upLevel('speed');
  perks.magnet += 30 * upLevel('magnet');
  game.rum += upLevel('cellar');
  perks.pigs += upLevel('cannon');
  game.revives = upLevel('revive');
  game.joints += upLevel('weed');
  if (!opts.wild) game.joints = 0;
  game.paidCoins = 0; game.paidXp = 0; game.continued = false; game.doubled = false; game.lastEarned = 0;
  const sw = save.get('startWave', 0);
  if (sw) { game.wave = sw; game.waveReady = true; save.set('startWave', 0); }
  game.tuto = profile.tutoDone ? null : { step: 0, t: 0, moved: 0, fired: false };
  profile.stats.games++; saveProfile();
  game.islands = makeIslands();
  game.player = makeShip('player', WORLD / 2, WORLD / 2, 0);
  game.player.a = -Math.PI / 2;
  game.player.maxHp = game.player.hp = game.player.maxHp + 15 * upLevel('hull');
  // vétérans : des améliorations de partie offertes dès le départ
  for (let i = 0; i < upLevel('veteran'); i++) {
    const pool = UPGRADES.filter(u => !(u.once && perks[u.id]) && u.id !== 'hull' && u.id !== 'liver');
    const u = pick(pool); u.apply();
    setTimeout(() => game.player && floatText(game.player.x, game.player.y - 110 - i * 26, u.ic + ' ' + u.name, '#9be564', 18, 2.5), 300);
  }
  game.ships.push(game.player);
  game.cam.x = game.player.x; game.cam.y = game.player.y;
  showOnly(null);
  $('hud').classList.remove('hidden');
  document.body.classList.add('playing');
  floatText(game.player.x, game.player.y - 80, 'À L\'ABORDAGE !', '#ffd166', 30);
  game.gab = isGab();
  if (game.gab) {
    const P = game.player;
    perks.pigs += 3; perks.dmg *= 2.5; perks.reload *= 0.45; perks.speed *= 1.3; perks.regen += 3; perks.explodeChance += 0.3; perks.magnet += 250;
    P.maxHp = P.hp = P.maxHp * 3;
    game.rum += 5; game.joints += 3; game.golden += 5;
    game.gabT = 0;
    gabInit();
    setTimeout(() => announce('⚡ GAB EST LÀ ⚡', '#ff4fd8'), 400);
    setTimeout(() => announce('LES ENNEMIS DEVIENNENT FOUS', '#ffd166'), 2000);
  }
}

function spawnWave() {
  game.wave++;
  const n = game.wave;
  const list = [];
  let bossType = null, surprise = false;
  if (n % 5 === 0) {
    bossType = BOSS_CYCLE[(n / 5 - 1) % BOSS_CYCLE.length];
    list.push(bossType);
    for (let i = 0; i < Math.floor(n / 5); i++) list.push('sloop');
  } else {
    // boss surprise de temps en temps
    if ((n >= 3 && Math.random() < 0.22) || (game.gab && n >= 2 && Math.random() < 0.6)) { bossType = pick(['kraken', 'ghost', 'sow', 'boss']); surprise = true; list.push(bossType); }
    const count = Math.max(1, 2 + Math.floor(n * 1.2) - (surprise ? 3 : 0)) * (game.gab ? 2 : 1);
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      if (n >= 3 && r < 0.12 + n * 0.01) list.push('galleon');
      else if (n >= 2 && r < 0.35) list.push('brulot');
      else if (r < 0.65) list.push('brig');
      else list.push('sloop');
    }
    if (game.gab) for (let i = 0; i < 1 + Math.floor(n / 2); i++) list.push('cata');
  }
  const p = game.player;
  for (const type of list) {
    let x, y, tries = 0;
    do {
      const a = rand(0, TAU), d = rand(900, 1300);
      x = clamp(p.x + Math.cos(a) * d, 150, WORLD - 150); y = clamp(p.y + Math.sin(a) * d, 150, WORLD - 150);
      tries++;
    } while (tries < 30 && (game.islands.some(o => dist2(x, y, o.x, o.y) < (o.r + 120) ** 2) || dist2(x, y, p.x, p.y) < 700 ** 2));
    const s = makeShip(type, x, y, 1);
    if (game.gab) s.T = Object.assign({}, s.T, { speed: s.T.speed * 1.6, turn: s.T.turn * 1.5, reload: Math.min(s.T.reload, 99) * 0.5, pigs: s.T.pigs ? s.T.pigs + 1 : 0 });
    if (type === 'sow' || type === 'kraken') { const a = rand(0, TAU); s.x = clamp(p.x + Math.cos(a) * 650, 150, WORLD - 150); s.y = clamp(p.y + Math.sin(a) * 650, 150, WORLD - 150); }
    // les ennemis deviennent plus coriaces au fil des vagues
    const k = 1 + (n - 1) * 0.08;
    s.maxHp = s.hp = Math.round(s.T.hp * k);
    s.a = Math.atan2(p.y - y, p.x - x);
    game.ships.push(s);
  }
  if (bossType) {
    floatText(p.x, p.y - 120, (surprise ? 'SURPRISE ! ' : '') + '☠ ' + SHIPS[bossType].name.toUpperCase() + ' ☠', '#ff2a6d', 30, 3);
    Sound.bigBoom(0.6);
  }
  floatText(p.x, p.y - 80, 'VAGUE ' + n, '#fff', 34, 2.5);
  mission('wave', n, 'max');
  if (n >= 5) unlock('wave5');
  if (n >= 10) unlock('wave10');
  if (n >= 20) unlock('wave20');
  game.waveDamage = 0;
  // météo : tempête ou brouillard de temps en temps
  game.weather = null;
  if (n >= 3 && n % 5 !== 0) {
    const r = Math.random();
    if (r < 0.22) { game.weather = { kind: 'storm', t: 0, boltT: 3, wind: rand(0, TAU) }; announce('⛈️ TEMPÊTE !', '#a0c4ff'); }
    else if (r < 0.38) { game.weather = { kind: 'fog', t: 0 }; announce('🌫️ BROUILLARD', '#dddddd'); }
  }
  // une épave au trésor apparaît parfois
  if (!game.treasure && Math.random() < 0.55 + 0.1 * upLevel('flair')) spawnTreasure();
}

function spawnTreasure() {
  const p = game.player;
  let x, y, tries = 0;
  do {
    const a = rand(0, TAU), d = rand(450, 1100);
    x = clamp(p.x + Math.cos(a) * d, 200, WORLD - 200); y = clamp(p.y + Math.sin(a) * d, 200, WORLD - 200); tries++;
  } while (tries < 40 && game.islands.some(o => dist2(x, y, o.x, o.y) < (o.r + 80) ** 2));
  game.treasure = { x, y, dig: 0, t: 0 };
  floatText(p.x, p.y - 50, '🗺️ Un trésor est signalé !', '#ffd166', 20, 2);
}

// ---------- Particules, textes, décalques ----------
function part(o) { if (game.parts.length < 900) game.parts.push(o); }

function bloodBurst(x, y, n, power = 1) {
  if (!opts.gore) { for (let i = 0; i < n / 2; i++) part({ k: 'spark', x, y, z: 10, vx: rand(-150, 150), vy: rand(-150, 150), vz: rand(50, 200), life: 0.5, max: 0.5, c: '#ffd166', s: rand(2, 4) }); return; }
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), sp = rand(40, 260) * power;
    part({ k: 'blood', x, y, z: rand(5, 20), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(60, 320) * power, life: rand(0.6, 1.4), max: 1.4, c: pick(['#b30000', '#8a0000', '#d40000', '#6b0000']), s: rand(2, 5.5) });
  }
  addDecal(x + rand(-15, 15), y + rand(-15, 15), rand(18, 34) * power, 'blood');
}

function debrisBurst(x, y, n, color = '#8b5a2b', power = 1) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), sp = rand(60, 320) * power;
    part({ k: 'debris', x, y, z: rand(5, 25), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(100, 380) * power, rot: rand(0, TAU), vr: rand(-12, 12), life: rand(1.5, 3.5), max: 3.5, c: pick([color, '#6b4220', '#a0703c', '#4a2e14']), w: rand(5, 16), h: rand(3, 6) });
  }
}

function smokeBurst(x, y, n, c = '#cfcfcf', size = 1) {
  for (let i = 0; i < n; i++) part({ k: 'smoke', x: x + rand(-8, 8), y: y + rand(-8, 8), z: 10, vx: rand(-30, 30), vy: rand(-30, 30), vz: rand(10, 40), life: rand(0.6, 1.4), max: 1.4, c, s: rand(8, 18) * size });
}

function fireBurst(x, y, n, size = 1) {
  for (let i = 0; i < n; i++) part({ k: 'fire', x: x + rand(-6, 6), y: y + rand(-6, 6), z: 10, vx: rand(-80, 80) * size, vy: rand(-80, 80) * size, vz: rand(20, 120), life: rand(0.3, 0.7), max: 0.7, s: rand(6, 14) * size });
}

function splashAt(x, y, size = 1) {
  for (let i = 0; i < 10 * size; i++) { const a = rand(0, TAU), sp = rand(20, 120) * size; part({ k: 'drop', x, y, z: 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(80, 240) * size, life: 1, max: 1, c: '#d8f3ff', s: rand(2, 4) }); }
  part({ k: 'ring', x, y, life: 0.8, max: 0.8, s: 8 * size });
}

function addDecal(x, y, r, kind) {
  if (!opts.gore && kind === 'blood') return;
  game.decals.push({ x, y, r, kind, life: kind === 'blood' ? 14 : 8, max: kind === 'blood' ? 14 : 8, rot: rand(0, TAU), blobs: Array.from({ length: 5 }, () => [rand(-1, 1) * r * 0.6, rand(-1, 1) * r * 0.6, rand(0.3, 0.7) * r]) });
  if (game.decals.length > 140) game.decals.shift();
}

function floatText(x, y, txt, color = '#fff', size = 20, life = 1.3) {
  game.texts.push({ x, y, txt, color, size, life, max: life });
}

function shake(v) { game.cam.shake = Math.min(30, game.cam.shake + v); }

// Un pirate éjecté du navire : il vole, tombe à l'eau et nage… si les requins le laissent.
function ejectPirate(s, power = 1) {
  if (s.crew <= 0) return;
  s.crew--;
  const a = rand(0, TAU), sp = rand(120, 300) * power;
  part({ k: 'pirate', x: s.x, y: s.y, z: 20, vx: Math.cos(a) * sp + s.vx, vy: Math.sin(a) * sp + s.vy, vz: rand(180, 380), rot: 0, vr: rand(-15, 15), life: 5, max: 5, team: s.team, c: s.team === 0 ? '#d62828' : '#333' });
}

// ---------- Tir ----------
function broadside(s, side) {
  const T = s.T, isP = s.team === 0;
  const n = T.pigs + (isP ? perks.pigs : 0);
  const sideA = s.a + side * Math.PI / 2;
  const golden = isP && game.golden > 0;
  if (golden) game.golden--;
  const drunkBoost = isP ? 1 + game.drunk * 0.6 : 1;
  for (let i = 0; i < n; i++) {
    const off = n === 1 ? 0 : lerp(-0.38, 0.38, i / (n - 1)) * T.L;
    const ox = s.x + Math.cos(s.a) * off + Math.cos(sideA) * T.Wd * 0.5;
    const oy = s.y + Math.sin(s.a) * off + Math.sin(sideA) * T.Wd * 0.5;
    const spread = (isP ? game.drunk * 0.25 : 0.12);
    const aa = sideA + rand(-spread, spread) + rand(-0.04, 0.04);
    const sp = rand(430, 500);
    const explosive = golden || (isP && Math.random() < perks.explodeChance) || T.boss && Math.random() < 0.25;
    game.pigs.push({
      x: ox, y: oy, z: 14, vx: Math.cos(aa) * sp + s.vx * 0.6, vy: Math.sin(aa) * sp + s.vy * 0.6, vz: 260,
      team: s.team, owner: s, dmg: (T.dmg * (isP ? perks.dmg : 1 + (game.wave - 1) * 0.04)) * drunkBoost, life: 1.05, wing: rand(0, TAU),
      golden: explosive, burn: (isP && perks.burn) || (game.map && game.map.lava), delay: i * 0.05,
      skin: isP ? profile.equip.pig : (T.ghost ? 'ghost' : null), trail: isP ? (PIG_SKINS[profile.equip.pig] || {}).trail : null,
    });
    smokeBurst(ox, oy, 2, '#e6e6e6', 0.8);
    part({ k: 'muzzle', x: ox + Math.cos(sideA) * 8, y: oy + Math.sin(sideA) * 8, a: sideA, life: 0.12, max: 0.12, s: 14 + rand(0, 6) });
  }
  const v = Sound.vol(s.x, s.y);
  Sound.boom(v * (isP ? 1 : 0.7));
  setTimeout(() => Sound.oink(v), 60);
  if (isP) shake(4);
  if (side < 0) s.recoilL = 1; else s.recoilR = 1;
  // recul
  s.vx -= Math.cos(sideA) * 25; s.vy -= Math.sin(sideA) * 25;
}

function tryFire(s, side) {
  const rl = s.team === 0 ? s.T.reload * perks.reload * (1 - game.drunk * 0.3) * (1 + Math.min(1, game.high) * 0.45) : s.T.reload;
  if (side < 0 && s.reloadL <= 0) { broadside(s, -1); s.reloadL = rl; return true; }
  if (side > 0 && s.reloadR <= 0) { broadside(s, 1); s.reloadR = rl; return true; }
  return false;
}

// Côté (-1 bâbord, +1 tribord) où se trouve l'ennemi le plus proche à portée
function enemySides(s) {
  let left = null, right = null;
  for (const o of game.ships) {
    if (o.dead || o.team === s.team) continue;
    const dx = o.x - s.x, dy = o.y - s.y, d = Math.hypot(dx, dy);
    if (d > 560) continue;
    const rel = angDiff(s.a, Math.atan2(dy, dx));
    if (Math.abs(Math.abs(rel) - Math.PI / 2) < 0.75) {
      if (rel < 0) { if (!left || d < left) left = d; } else { if (!right || d < right) right = d; }
    }
  }
  return { left, right };
}

// ---------- Rhum ----------
function drinkRum() {
  if (game.state !== 'play' || !game.player || game.player.dead) return;
  if (game.rum <= 0) { floatText(game.player.x, game.player.y - 60, 'Plus de rhum !', '#ffd166', 20); return; }
  game.rum--;
  game.rumsDrunk++; profile.stats.rums++; mission('rums');
  if (game.rumsDrunk >= 6) unlock('drunk6');
  const p = game.player;
  p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.25);
  game.drunk += 0.38 / perks.liver;
  Sound.gulp();
  floatText(p.x, p.y - 60, pick(['GLOU GLOU GLOU', 'YO HO HO !', 'À LA VÔTRE !', 'CUL SEC !']), '#ffd166', 24);
  for (let i = 0; i < 8; i++) part({ k: 'spark', x: p.x, y: p.y, z: 20, vx: rand(-100, 100), vy: rand(-100, 100), vz: rand(100, 200), life: 0.8, max: 0.8, c: '#ffd166', s: rand(3, 5) });
  if (game.drunk > 1.15) vomit();
}

// ---------- Joint ----------
function smokeJoint() {
  if (game.state !== 'play' || !game.player || game.player.dead) return;
  if (!opts.wild) return;
  if (game.joints <= 0) { floatText(game.player.x, game.player.y - 60, 'Plus d\'herbe…', '#9be564', 20); return; }
  game.joints--;
  game.jointsSmoked++; mission('joints');
  const p = game.player;
  game.high += 0.42;
  p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.1);
  Sound.cough();
  floatText(p.x, p.y - 60, pick(['*KOF KOF*', 'Tranquiiille…', 'Peace & cochons', 'Oh la vache…']), '#9be564', 22);
  for (let i = 0; i < 14; i++) part({ k: 'smoke', x: p.x + rand(-10, 10), y: p.y + rand(-10, 10), z: 20, vx: rand(-30, 30), vy: rand(-30, 30), vz: rand(20, 60), life: rand(1.5, 2.5), max: 2.5, c: '#cfe8c8', s: rand(10, 20) });
  if (game.jointsSmoked >= 5) unlock('rasta');
  if (game.high > 0.7 && game.drunk > 0.7) unlock('cocktail');
  if (game.high > 1.2) badTrip();
}

function badTrip() {
  const p = game.player;
  floatText(p.x, p.y - 70, 'BAD TRIP… ZZZ', '#c77dff', 28, 2.5);
  p.stun = 2.2;
  game.high = opts.high ? 0.7 : 0.55;
  for (let i = 0; i < 6; i++) setTimeout(() => game.player && floatText(game.player.x + rand(-30, 30), game.player.y - 40, 'Z', '#fff', 20 + i * 3, 1), i * 300);
  unlock('badtrip');
}

function vomit() {
  const p = game.player;
  Sound.vomit();
  floatText(p.x, p.y - 70, 'BEUUUARGH !', '#7cfc00', 30, 2);
  const side = Math.random() < 0.5 ? -1 : 1, a = p.a + side * Math.PI / 2;
  for (let i = 0; i < 45; i++) {
    const aa = a + rand(-0.4, 0.4), sp = rand(80, 260);
    part({ k: 'blood', x: p.x + Math.cos(a) * 15, y: p.y + Math.sin(a) * 15, z: 22, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, vz: rand(40, 160), life: rand(0.6, 1.2), max: 1.2, c: pick(['#8bc34a', '#9ccc65', '#cddc39', '#7cb342']), s: rand(3, 6), vomit: true });
  }
  addDecal(p.x + Math.cos(a) * 60, p.y + Math.sin(a) * 60, 30, 'vomit');
  game.drunk = opts.drunk ? 0.8 : 0.6;
  p.stun = 1.2;
  profile.stats.vomits++;
  unlock('vomit');
}

// ---------- Ramassables ----------
const PICK = {
  rum:    { ic: '🍾', txt: '+1 RHUM' },
  golden: { ic: '🐖', txt: 'COCHONS DORÉS !' },
  repair: { ic: '🔨', txt: 'RÉPARATION' },
  chest:  { ic: '💰', txt: 'COFFRE !' },
  weed:   { ic: '🌿', txt: '+1 JOINT' },
};
function dropPickup(x, y, kind) {
  kind = kind || (Math.random() < 0.12 ? 'chest' : pick(game.map && game.map.rum ? ['rum', 'rum', 'rum', 'weed', 'golden', 'repair'] : ['rum', 'rum', 'weed', 'golden', 'repair']));
  if (kind === 'weed' && !opts.wild) kind = 'golden';
  game.pickups.push({ x: x + rand(-20, 20), y: y + rand(-20, 20), kind, t: 0, life: 25 });
}

// ---------- Améliorations ----------
const UPGRADES = [
  { id: 'pigs', ic: '🐷', name: 'Porcherie élargie', desc: '+1 cochon par bordée', apply() { perks.pigs++; } },
  { id: 'reload', ic: '⏱️', name: 'Mousses dopés', desc: 'Rechargement 20% plus rapide', apply() { perks.reload *= 0.8; } },
  { id: 'hull', ic: '🛡️', name: 'Coque en chêne', desc: '+35 coque max et réparation totale', apply() { const p = game.player; p.maxHp += 35; p.hp = p.maxHp; } },
  { id: 'speed', ic: '⛵', name: 'Voiles neuves', desc: '+15% de vitesse', apply() { perks.speed *= 1.15; } },
  { id: 'dmg', ic: '💪', name: 'Cochons nourris aux stéroïdes', desc: '+25% de dégâts', apply() { perks.dmg *= 1.25; } },
  { id: 'ram', ic: '🦏', name: 'Éperon en acier', desc: 'Éperonnage x2.5, tu prends moins de dégâts', apply() { perks.ramMul *= 2.5; } },
  { id: 'boom', ic: '💥', name: 'Cochons à la poudre', desc: '+15% de chance qu\'un cochon explose', apply() { perks.explodeChance += 0.15; } },
  { id: 'burn', ic: '🔥', name: 'Bacon flambé', desc: 'Tes cochons mettent le feu aux navires', apply() { perks.burn = true; }, once: true },
  { id: 'liver', ic: '🫀', name: 'Foie de pirate', desc: '+3 rhums, l\'ivresse monte moins vite', apply() { game.rum += 3; perks.liver *= 1.4; } },
  { id: 'regen', ic: '🪚', name: 'Charpentier à bord', desc: 'Répare la coque en continu', apply() { perks.regen += 1.5; } },
  { id: 'magnet', ic: '🧲', name: 'Grappin magnétique', desc: 'Attire les objets flottants de loin', apply() { perks.magnet += 160; } },
];

function showUpgrades() {
  game.state = 'upgrade';
  const pool = UPGRADES.filter(u => !(u.once && perks[u.id]));
  const choices = [];
  while (choices.length < 3 && pool.length) choices.push(pool.splice(randi(0, pool.length - 1), 1)[0]);
  const cards = $('cards');
  cards.innerHTML = '';
  for (const u of choices) {
    const b = document.createElement('button');
    b.className = 'card';
    b.innerHTML = `<span class="ic">${u.ic}</span><div><b>${u.name}</b><span>${u.desc}</span></div>`;
    b.onclick = () => { u.apply(); showOnly(null); game.state = 'play'; game.waveDelay = 1.0; game.waveReady = true; game.waveEnding = false; };
    cards.appendChild(b);
  }
  $('upTitle').textContent = 'Vague ' + game.wave + ' terminée !';
  showOnly('upgrade');
}

// ---------- Mise à jour ----------
function updateShip(s, dt) {
  const T = s.T;
  s.bob += dt * 2;
  s.hitFlash = Math.max(0, s.hitFlash - dt * 4);
  s.recoilL = Math.max(0, (s.recoilL || 0) - dt * 4); s.recoilR = Math.max(0, (s.recoilR || 0) - dt * 4);
  if (!s.dead && !s.T.custom && s.hp < s.maxHp * 0.5 && Math.random() < dt * 6 * (1 - s.hp / s.maxHp)) smokeBurst(s.x + rand(-s.T.L / 3, s.T.L / 3), s.y + rand(-8, 8), 1, s.hp < s.maxHp * 0.25 ? '#333' : '#888', 0.9);
  if (s.dead) {
    s.sinkT += dt;
    s.vx *= 0.97; s.vy *= 0.97; s.x += s.vx * dt; s.y += s.vy * dt;
    if (Math.random() < 0.3) smokeBurst(s.x + rand(-20, 20), s.y + rand(-20, 20), 1, '#555', 1.2);
    if (Math.random() < 0.15) part({ k: 'ring', x: s.x + rand(-30, 30), y: s.y + rand(-30, 30), life: 0.8, max: 0.8, s: 5 });
    return;
  }
  s.reloadL -= dt; s.reloadR -= dt;
  if (T.custom) { updateCustom(s, dt); return; }
  if (T.ghost) updateGhost(s, dt);
  s.stun = Math.max(0, s.stun - dt);

  let throttle = 0, turn = 0;
  if (s.team === 0) {
    // --- Joueur ---
    let ix = input.jx, iy = input.jy;
    const k = input.keys;
    let kTurn = (k.ArrowLeft || k.KeyA || k.KeyQ ? -1 : 0) + (k.ArrowRight || k.KeyD ? 1 : 0);
    let kThr = (k.ArrowUp || k.KeyW || k.KeyZ ? 1 : 0) + (k.ArrowDown || k.KeyS ? -0.5 : 0);
    const mag = Math.min(1, Math.hypot(ix, iy));
    if (mag > 0.15) {
      let target = Math.atan2(iy, ix);
      // l'ivresse fait tituber la barre
      target += Math.sin(game.t * 1.1) * 0.55 * game.drunk + Math.sin(game.t * 2.7) * 0.25 * game.drunk;
      // la caméra peut être tournée quand on est bourré : on corrige pour que le joystick reste intuitif
      target += game.cam.rot;
      const d = angDiff(s.a, target);
      turn = clamp(d * 2.5, -1, 1);
      throttle = mag * (Math.abs(d) > 2.2 ? 0.4 : 1);
    } else if (kTurn || kThr) {
      turn = kTurn + Math.sin(game.t * 1.3) * 0.4 * game.drunk;
      throttle = kThr;
    }
    if (s.stun > 0) { throttle *= 0.2; turn = Math.sin(game.t * 8); }
    const sides = enemySides(s);
    if (input.fire) {
      let fired = false;
      if (sides.left !== null) fired = tryFire(s, -1) || fired;
      if (sides.right !== null) fired = tryFire(s, 1) || fired;
      if (sides.left === null && sides.right === null) { tryFire(s, -1); tryFire(s, 1); }
    }
    if (perks.regen) s.hp = Math.min(s.maxHp, s.hp + perks.regen * dt);
  } else {
    // --- IA ---
    const p = game.player;
    const ai = s.ai;
    ai.t -= dt;
    if (ai.t <= 0) { ai.t = rand(2, 5); if (Math.random() < 0.35) ai.strafe *= -1; }
    let target;
    if (!p || p.dead) {
      ai.wander += rand(-0.5, 0.5) * dt; target = ai.wander; throttle = 0.5;
    } else {
      const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy), toP = Math.atan2(dy, dx);
      if (T.kamikaze) {
        // vise un peu devant le joueur
        const lead = d / T.speed * 0.6;
        target = Math.atan2(p.y + p.vy * lead - s.y, p.x + p.vx * lead - s.x);
        throttle = 1;
        if (Math.random() < 0.3) fireBurst(s.x - Math.cos(s.a) * 15, s.y - Math.sin(s.a) * 15, 1, 0.7);
      } else {
        const ideal = T.boss ? 320 : 280;
        if (d > ideal + 140) { target = toP; throttle = 1; }
        else if (d < ideal - 120) { target = toP + Math.PI + ai.strafe * 0.6; throttle = 0.8; }
        else { target = toP + ai.strafe * Math.PI / 2; throttle = 0.6; }
        // tirer si le joueur est sur un flanc
        if (d < 520) {
          const rel = angDiff(s.a, toP);
          if (Math.abs(Math.abs(rel) - Math.PI / 2) < 0.5) tryFire(s, rel < 0 ? -1 : 1);
          if (T.boss && Math.random() < 0.01) { tryFire(s, -1); tryFire(s, 1); }
        }
      }
    }
    // éviter les îles
    for (const o of game.islands) {
      const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy);
      if (d < o.r + 140) {
        const away = Math.atan2(dy, dx);
        const w = clamp(1 - (d - o.r) / 140, 0, 1);
        const tx = Math.cos(target) * (1 - w) + Math.cos(away) * w * 1.5, ty = Math.sin(target) * (1 - w) + Math.sin(away) * w * 1.5;
        target = Math.atan2(ty, tx);
      }
    }
    // éviter les bords
    if (s.x < 200 || s.x > WORLD - 200 || s.y < 200 || s.y > WORLD - 200) target = Math.atan2(WORLD / 2 - s.y, WORLD / 2 - s.x);
    turn = clamp(angDiff(s.a, target) * 2, -1, 1);
  }

  const maxSp = T.speed * (s.team === 0 ? perks.speed : 1) * (s.hp < s.maxHp * 0.3 ? 0.8 : 1);
  if (s.team === 0) {
    // ivre : la barre est lourde, répond en retard et le navire tourne beaucoup moins bien
    const dk = Math.min(1.2, game.drunk), hk = Math.min(1.2, game.high);
    const resp = Math.max(1.2, 10 - dk * 7 - hk * 3);
    s.helm = lerp(s.helm || 0, turn, 1 - Math.exp(-dt * resp));
    turn = s.helm * (1 - dk * 0.5);
    // et le rhum fait dériver le navire tout seul
    turn += Math.sin(game.t * 0.8 + 1.3) * 0.35 * dk;
  }
  s.a += turn * T.turn * dt * (0.4 + 0.6 * clamp(s.speed / maxSp + 0.3, 0, 1));
  const targetSp = throttle * maxSp;
  s.speed = lerp(s.speed, targetSp, 1 - Math.exp(-dt * 1.2));
  // vitesse dans l'axe du navire + dérive latérale amortie
  const fx = Math.cos(s.a), fy = Math.sin(s.a);
  const grip = game.map && game.map.icy ? 0.8 : 3;
  s.vx = lerp(s.vx, fx * s.speed, 1 - Math.exp(-dt * grip));
  s.vy = lerp(s.vy, fy * s.speed, 1 - Math.exp(-dt * grip));
  s.x += s.vx * dt; s.y += s.vy * dt;

  // sillage
  s.wake -= dt;
  if (s.wake <= 0 && s.speed > 30) {
    s.wake = 0.06;
    part({ k: 'wake', x: s.x - fx * T.L * 0.45, y: s.y - fy * T.L * 0.45, life: 1.6, max: 1.6, s: T.Wd * 0.4 });
  }

  // feu à bord
  if (s.fire > 0) {
    s.fire -= dt;
    s.hp -= 4 * dt;
    if (Math.random() < 0.5) fireBurst(s.x + rand(-T.L / 3, T.L / 3), s.y + rand(-T.Wd / 3, T.Wd / 3), 1, 0.8);
    if (s.hp <= 0) killShip(s, null);
  }

  // bords du monde
  if (s.x < 40) { s.x = 40; s.vx = Math.abs(s.vx); }
  if (s.y < 40) { s.y = 40; s.vy = Math.abs(s.vy); }
  if (s.x > WORLD - 40) { s.x = WORLD - 40; s.vx = -Math.abs(s.vx); }
  if (s.y > WORLD - 40) { s.y = WORLD - 40; s.vy = -Math.abs(s.vy); }

  // îles
  for (const o of game.islands) {
    const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy), min = o.r * 0.95 + T.Wd * 0.6;
    if (d < min && d > 0) {
      const nx = dx / d, ny = dy / d;
      s.x = o.x + nx * min; s.y = o.y + ny * min;
      const vn = s.vx * nx + s.vy * ny;
      if (vn < 0) {
        s.vx -= nx * vn * 1.6; s.vy -= ny * vn * 1.6;
        if (-vn > 70) { damageShip(s, -vn * 0.05, null, s.x - nx * 20, s.y - ny * 20); debrisBurst(s.x - nx * 20, s.y - ny * 20, 5, T.hull); Sound.crunch(Sound.vol(s.x, s.y)); }
        s.speed *= 0.5;
      }
    }
  }
}

// ---------- Boss spéciaux ----------
function retire(s) { s.dead = true; s.retired = true; s.sinkT = 2.5; }

function updateGhost(s, dt) {
  s.phaseT = (s.phaseT === undefined ? rand(4, 6) : s.phaseT) - dt;
  if (s.phaseT <= 0) { s.phaseT = rand(5, 8); s.phase = 1.2; s.tele = false; Sound.splash(Sound.vol(s.x, s.y)); }
  if (s.phase > 0) {
    s.phase -= dt;
    if (!s.tele && s.phase < 0.6) {
      s.tele = true;
      const p = game.player;
      if (p) {
        const a = rand(0, TAU), d = rand(260, 360);
        s.x = clamp(p.x + Math.cos(a) * d, 100, WORLD - 100); s.y = clamp(p.y + Math.sin(a) * d, 100, WORLD - 100);
        s.a = Math.atan2(p.y - s.y, p.x - s.x) + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2;
        s.reloadL = Math.min(s.reloadL, 0.3); s.reloadR = Math.min(s.reloadR, 0.3);
      }
      smokeBurst(s.x, s.y, 12, '#9fffd0', 2);
    }
  }
}

function updateCustom(s, dt) {
  const T = s.T, p = game.player;
  const alive = p && !p.dead;
  if (T.custom === 'kraken') {
    if (alive) {
      const d = Math.sqrt(dist2(s.x, s.y, p.x, p.y));
      if (d > 280) { s.vx = (p.x - s.x) / d * T.speed; s.vy = (p.y - s.y) / d * T.speed; } else { s.vx *= 0.95; s.vy *= 0.95; }
      s.spawnT = (s.spawnT || 1.5) - dt;
      const tent = game.ships.filter(o => o.T.custom === 'tentacle' && !o.dead).length;
      if (s.spawnT <= 0 && tent < 5) {
        s.spawnT = s.hp < s.maxHp * 0.5 ? 1.6 : 2.6;
        let x, y, tries = 0;
        do { const a = rand(0, TAU), r = rand(90, 200); x = p.x + p.vx * 0.6 + Math.cos(a) * r; y = p.y + p.vy * 0.6 + Math.sin(a) * r; tries++; }
        while (tries < 20 && game.islands.some(o => dist2(x, y, o.x, o.y) < (o.r + 30) ** 2));
        const t = makeShip('tentacle', clamp(x, 60, WORLD - 60), clamp(y, 60, WORLD - 60), 1);
        t.maxHp = t.hp = Math.round(45 * (1 + game.wave * 0.05));
        t.life = 9; t.wind = 0; t.slam = 0.8; t.rise = 0;
        game.ships.push(t);
        splashAt(t.x, t.y, 1.4);
        Sound.splash(Sound.vol(t.x, t.y));
      }
    }
    s.a += dt * 0.2;
  } else if (T.custom === 'tentacle') {
    s.rise = Math.min(1, (s.rise || 0) + dt * 2);
    s.life -= dt;
    if (s.life <= 0) { splashAt(s.x, s.y, 1); retire(s); return; }
    s.slam -= dt;
    if (alive) {
      const d = Math.sqrt(dist2(s.x, s.y, p.x, p.y));
      s.a = Math.atan2(p.y - s.y, p.x - s.x);
      if (s.wind > 0) {
        s.wind -= dt;
        if (s.wind <= 0) {
          s.slam = 2.2;
          splashAt(s.x + Math.cos(s.a) * 60, s.y + Math.sin(s.a) * 60, 1.5);
          if (d < 135) {
            damageShip(p, 15 * (1 + game.wave * 0.03), null, s.x + Math.cos(s.a) * 60, s.y + Math.sin(s.a) * 60);
            debrisBurst(p.x, p.y, 10, p.T.hull, 1);
            if (Math.random() < 0.5) ejectPirate(p, 1.2);
            Sound.crunch(1); shake(12);
            floatText(p.x, p.y - 40, 'SCHLAAAK !', '#c77dff', 22);
          }
        }
      } else if (d < 125 && s.slam <= 0) s.wind = 0.8;
    }
    s.vx = s.vy = 0;
  } else if (T.custom === 'sow') {
    s.orbit = (s.orbit === undefined ? rand(0, TAU) : s.orbit) + dt * 0.55;
    if (alive) {
      const tx = p.x + Math.cos(s.orbit) * 270, ty = p.y + Math.sin(s.orbit) * 270;
      const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1;
      const sp = Math.min(T.speed * 1.6, d * 2);
      s.vx = lerp(s.vx, dx / d * sp, 1 - Math.exp(-dt * 2)); s.vy = lerp(s.vy, dy / d * sp, 1 - Math.exp(-dt * 2));
      s.bombT = (s.bombT === undefined ? 2 : s.bombT) - dt;
      if (s.bombT <= 0) {
        s.bombT = s.hp < s.maxHp * 0.4 ? 0.9 : 1.5;
        const n = s.hp < s.maxHp * 0.4 ? 3 : 1;
        for (let i = 0; i < n; i++) game.bombs.push({ x: p.x + p.vx * 1.1 + rand(-70, 70), y: p.y + p.vy * 1.1 + rand(-70, 70), t: 1.3, max: 1.3, a: rand(0, TAU) });
        Sound.oink(Sound.vol(s.x, s.y));
      }
    }
    if (Math.hypot(s.vx, s.vy) > 10) s.a = Math.atan2(s.vy, s.vx);
  } else if (T.custom === 'cata') updateCata(s, dt);
  s.x = clamp(s.x + s.vx * dt, 40, WORLD - 40); s.y = clamp(s.y + s.vy * dt, 40, WORLD - 40);
  s.speed = Math.hypot(s.vx, s.vy);
  if (s.fire > 0) { s.fire -= dt; s.hp -= 4 * dt; if (Math.random() < 0.5) fireBurst(s.x + rand(-20, 20), s.y + rand(-20, 20), 1, 0.8); if (s.hp <= 0) killShip(s, null); }
}

function updateBombs(dt) {
  for (let i = game.bombs.length - 1; i >= 0; i--) {
    const b = game.bombs[i];
    b.t -= dt;
    if (b.t <= 0) {
      game.bombs.splice(i, 1);
      explosion(b.x, b.y, 85, 22 * (1 + game.wave * 0.03), 1);
      bloodBurst(b.x, b.y, 25, 1.2);
      if (opts.gore) for (let k = 0; k < 4; k++) part({ k: 'meat', x: b.x, y: b.y, z: 15, vx: rand(-220, 220), vy: rand(-220, 220), vz: rand(150, 320), rot: rand(0, TAU), vr: rand(-10, 10), life: 2.5, max: 2.5, s: rand(4, 8) });
    }
  }
}

function updateTreasure(dt) {
  const tr = game.treasure, p = game.player;
  if (!tr || !p || p.dead) return;
  tr.t += dt;
  const near = dist2(tr.x, tr.y, p.x, p.y) < 85 * 85;
  if (near && p.speed < 80) {
    tr.dig += dt / 2.2;
    if (Math.random() < 0.3) part({ k: 'drop', x: tr.x + rand(-20, 20), y: tr.y + rand(-20, 20), z: 2, vx: rand(-40, 40), vy: rand(-40, 40), vz: rand(80, 160), life: 0.6, max: 0.6, c: '#d8f3ff', s: 3 });
  } else {
    tr.dig = Math.max(0, tr.dig - dt * 0.4);
    if (near && Math.random() < dt * 1.5) floatText(p.x, p.y - 50, 'Ralentis pour remonter le trésor !', '#ffd166', 14, 1);
  }
  if (tr.dig >= 1) {
    const coins = Math.round(randi(60, 140) * (1 + game.wave * 0.08));
    game.coinsRun += coins;
    profile.stats.chests++;
    let txt = '+' + coins + ' 🪙';
    if (Math.random() < 0.2) { const g = randi(100, 250); game.coinsRun += g; txt = '+' + (coins + g) + ' 🪙 JACKPOT'; }
    mission('chests');
    if (Math.random() < 0.5) { game.rum++; txt += '  +1 🍾'; }
    saveProfile();
    floatText(tr.x, tr.y - 40, 'TRÉSOR !', '#ffd166', 32, 2);
    floatText(tr.x, tr.y - 5, txt, '#fff', 20, 2);
    for (let i = 0; i < 40; i++) part({ k: 'spark', x: tr.x, y: tr.y, z: 10, vx: rand(-200, 200), vy: rand(-200, 200), vz: rand(150, 400), life: 1.2, max: 1.2, c: pick(['#ffd166', '#ffe08a', '#fff3b0']), s: rand(3, 6) });
    Sound.pickup(); setTimeout(() => Sound.pickup(), 150);
    game.treasure = null;
    checkProfileAchievements();
  }
}

// ---------- Méga-cochon ----------
function launchMega() {
  const p = game.player;
  if (game.state !== 'play' || !p || p.dead || game.rage < 1) return;
  game.rage = 0;
  game.megaCount++;
  mission('mega');
  const sp = 520;
  game.megas.push({ x: p.x + Math.cos(p.a) * 60, y: p.y + Math.sin(p.a) * 60, vx: Math.cos(p.a) * sp + p.vx, vy: Math.sin(p.a) * sp + p.vy, life: 2.4, hit: [], kills: 0, wing: 0 });
  Sound.squeal(1); Sound.bigBoom(0.7); shake(14);
  announce('🐗 MÉGA-COCHON !', '#ff8fab');
}
function updateMegas(dt) {
  for (let i = game.megas.length - 1; i >= 0; i--) {
    const m = game.megas[i];
    m.life -= dt; m.wing += dt * 25;
    m.x += m.vx * dt; m.y += m.vy * dt;
    if (Math.random() < 0.7) bloodBurst(m.x - m.vx * 0.05, m.y - m.vy * 0.05, 2, 0.5);
    if (Math.random() < 0.5) splashAt(m.x + rand(-20, 20), m.y + rand(-20, 20), 0.6);
    for (const s of game.ships) {
      if (s.dead || s.team === 0 || m.hit.includes(s)) continue;
      if (dist2(s.x, s.y, m.x, m.y) < (s.T.L * 0.45 + 45) ** 2) {
        m.hit.push(s);
        damageShip(s, 170 * perks.dmg * (1 + game.wave * 0.05), 'player', m.x, m.y);
        bloodBurst(s.x, s.y, 40, 1.5); debrisBurst(s.x, s.y, 25, s.T.hull, 1.4);
        explosion(m.x, m.y, 60, 20, 0);
        if (s.dead) { m.kills++; if (m.kills >= 3) unlock('mega'); }
        Sound.crunch(1); shake(10);
      }
    }
    if (m.life <= 0 || m.x < 0 || m.y < 0 || m.x > WORLD || m.y > WORLD) { explosion(m.x, m.y, 110, 40, 0); game.megas.splice(i, 1); }
  }
}

// ---------- Météo ----------
function updateWeather(dt) {
  const w = game.weather, p = game.player;
  if (!w || !p) return;
  w.t += dt;
  if (w.kind === 'storm') {
    // le vent pousse tous les navires
    for (const s of game.ships) if (!s.dead && !s.T.custom) { s.x += Math.cos(w.wind) * 22 * dt; s.y += Math.sin(w.wind) * 22 * dt; }
    w.boltT -= dt;
    if (w.boltT <= 0) {
      w.boltT = rand(2.5, 5);
      // la foudre préfère les navires
      const targets = game.ships.filter(s => !s.dead && !s.T.custom && dist2(s.x, s.y, p.x, p.y) < 600 * 600);
      const tgt = Math.random() < 0.6 && targets.length ? pick(targets) : null;
      const x = tgt ? tgt.x + rand(-30, 30) : p.x + rand(-450, 450), y = tgt ? tgt.y + rand(-30, 30) : p.y + rand(-300, 300);
      const pts = []; let bx = x + rand(-60, 60), by = y - 600;
      for (let k = 0; k <= 8; k++) { pts.push([bx, by]); bx = lerp(bx, x, 0.35) + rand(-30, 30); by = lerp(by, y, k / 8 + 0.12); }
      pts.push([x, y]);
      game.bolts.push({ pts, life: 0.3 });
      game.flash = Math.max(game.flash, 0.15);
      game.lightning = 0.25;
      Sound.bigBoom(0.9);
      shake(8);
      for (const s of game.ships) if (!s.dead && dist2(s.x, s.y, x, y) < 80 * 80) { damageShip(s, 30, s.team === 0 ? null : 'player', x, y); s.fire = Math.max(s.fire, 3); ejectPirate(s, 1.5); }
      fireBurst(x, y, 20, 1.4); splashAt(x, y, 1.5);
    }
  }
  for (let i = game.bolts.length - 1; i >= 0; i--) { game.bolts[i].life -= dt; if (game.bolts[i].life <= 0) game.bolts.splice(i, 1); }
  game.lightning = Math.max(0, (game.lightning || 0) - dt);
}

let announceTimer = null;
function announce(txt, color = '#ffd166') {
  if (!txt) return;
  const el = $('announce');
  el.textContent = txt; el.style.color = color;
  el.classList.add('show');
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => el.classList.remove('show'), 1400);
}

// ---------- Mode GAB ----------
function isGab() { return opts.wild && (profile.name || '').trim().toLowerCase() === 'gab'; }
function firework(x, y, size = 1) {
  const hue = rand(0, 360);
  for (let i = 0; i < 26 * size; i++) {
    const a = rand(0, TAU), sp = rand(120, 380) * size;
    part({ k: 'spark', x, y, z: rand(40, 120), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(-40, 160), life: rand(0.6, 1.1), max: 1.1, c: `hsl(${(hue + rand(-30, 30)) % 360},100%,${rand(55, 75)}%)`, s: rand(2.5, 4.5) });
  }
  part({ k: 'ring', x, y, life: 0.5, max: 0.5, s: 20 * size, c: `hsl(${hue},100%,70%)` });
  fireBurst(x, y, 6, size);
}
function updateGab(dt) {
  const P = game.player; if (!P || P.dead) return;
  game.gabT = (game.gabT || 0) - dt;
  if (game.gabT <= 0) {
    game.gabT = rand(0.12, 0.3);
    firework(P.x + rand(-500, 500), P.y + rand(-320, 320), rand(0.7, 1.5));
    if (Math.random() < 0.35) { Sound.boom(0.25); shake(2); }
  }
  // traînée arc-en-ciel derrière le navire
  if (P.speed > 30) part({ k: 'spark', x: P.x - Math.cos(P.a) * 40 + rand(-8, 8), y: P.y - Math.sin(P.a) * 40 + rand(-8, 8), z: 5, vx: rand(-20, 20), vy: rand(-20, 20), vz: rand(20, 60), life: 0.8, max: 0.8, c: `hsl(${(game.t * 400) % 360},100%,60%)`, s: 4 });
  if (Math.random() < dt * 0.5) floatText(P.x + rand(-60, 60), P.y - 70, pick(['GAB !!!', 'IMBATTABLE', 'LE BOSS C\'EST GAB', 'TROP FORT', 'GAAAAB']), `hsl(${rand(0, 360)},100%,65%)`, 22);
  // les ennemis sont déchaînés : ils tirent dans tous les sens
  for (const s of game.ships) if (!s.dead && s.team === 1 && !s.T.custom && Math.random() < dt * 0.6) { tryFire(s, -1); tryFire(s, 1); }
  updateGabChaos(dt);
  updateCataShots(dt);
}

function damageShip(s, dmg, from, hx, hy) {
  if (s.dead) return;
  if (s.team === 0 && from === 'ram') dmg /= Math.sqrt(perks.ramMul);
  if (game.map && game.map.toxic) dmg *= 1.25;
  if (s.team === 0) dmg *= 1 - 0.05 * upLevel('armor');
  if (s.team === 0) game.waveDamage += dmg;
  s.hp -= dmg;
  s.hitFlash = 1;
  // impact visible sur la coque (coordonnées locales)
  const dx = hx - s.x, dy = hy - s.y;
  const lx = dx * Math.cos(-s.a) - dy * Math.sin(-s.a), ly = dx * Math.sin(-s.a) + dy * Math.cos(-s.a);
  if (s.holes.length < 14) s.holes.push({ x: clamp(lx, -s.T.L / 2, s.T.L / 2), y: clamp(ly, -s.T.Wd / 2, s.T.Wd / 2), r: rand(3, 6) });
  if (opts.gore && s.stains.length < 10 && Math.random() < 0.6) s.stains.push({ x: rand(-s.T.L * 0.35, s.T.L * 0.35), y: rand(-s.T.Wd * 0.3, s.T.Wd * 0.3), r: rand(4, 9) });
  if (s.team === 0) { shake(8); game.flash = 0.35; }
  else if (game.gab) gabHit(hx, hy);
  if (s.hp <= 0) killShip(s, from);
}

function killShip(s, from) {
  if (s.dead) return;
  // seconde chance : le navire du joueur se relève une fois
  if (s.team === 0 && game.revives > 0) {
    game.revives--;
    s.hp = s.maxHp * 0.5; s.fire = 0;
    announce('⚓ SECONDE CHANCE !', '#9be564');
    explosion(s.x, s.y, 220, 80, 0);
    Sound.bigBoom(1);
    return;
  }
  s.dead = true;
  s.hp = 0;
  const T = s.T, v = Sound.vol(s.x, s.y);
  Sound.bigBoom(v);
  shake(T.boss ? 30 : 14);
  for (let i = 0; i < 6; i++) setTimeout(() => fireBurst(s.x + rand(-T.L / 2, T.L / 2), s.y + rand(-T.Wd, T.Wd), 8, 1.5), i * 70);
  debrisBurst(s.x, s.y, T.boss ? 80 : 35, T.hull, T.boss ? 1.6 : 1.2);
  smokeBurst(s.x, s.y, 14, '#444', 2);
  bloodBurst(s.x, s.y, T.boss ? 90 : 40, 1.4);
  if (T.custom === 'kraken') {
    for (const o of game.ships) if (o.T.custom === 'tentacle' && !o.dead) retire(o);
    for (let i = 0; i < 6; i++) setTimeout(() => bloodBurst(s.x + rand(-60, 60), s.y + rand(-60, 60), 40, 1.6), i * 120);
    if (opts.gore) for (let i = 0; i < 20; i++) part({ k: 'meat', x: s.x, y: s.y, z: 15, vx: rand(-300, 300), vy: rand(-300, 300), vz: rand(150, 400), rot: rand(0, TAU), vr: rand(-10, 10), life: 3, max: 3, s: rand(6, 12) });
  }
  if (T.custom === 'sow') {
    for (let i = 0; i < 4; i++) setTimeout(() => bloodBurst(s.x + rand(-50, 50), s.y + rand(-50, 50), 50, 1.8), i * 100);
    if (opts.gore) for (let i = 0; i < 30; i++) part({ k: 'meat', x: s.x, y: s.y, z: 80, vx: rand(-350, 350), vy: rand(-350, 350), vz: rand(100, 400), rot: rand(0, TAU), vr: rand(-10, 10), life: 3, max: 3, s: rand(6, 12) });
    for (let i = 0; i < 6; i++) game.swimmers.push({ x: s.x + rand(-60, 60), y: s.y + rand(-60, 60), vx: 0, vy: 0, t: 0, life: rand(6, 10), kind: 'pig', a: rand(0, TAU) });
    Sound.squeal(1);
  }
  if (game.gab && s.team !== 0) {
    for (let i = 0; i < 4; i++) setTimeout(() => firework(s.x + rand(-120, 120), s.y + rand(-120, 120), 1.4), i * 120);
    setTimeout(() => explosion(s.x, s.y, 170, 45, 0), 150);
    gabKill(s);
  }
  // le mât tombe
  if (!T.custom) part({ k: 'mast', x: s.x, y: s.y, z: 10, vx: rand(-60, 60), vy: rand(-60, 60), vz: 160, rot: s.a + Math.PI / 2, vr: rand(-4, 4), life: 3, max: 3, L: T.L * 0.8, c: T.sail });
  while (s.crew > 0) ejectPirate(s, 1.3);
  if (T.kamikaze) {
    explosion(s.x, s.y, 130, 45, s.team);
  }
  if (s.team !== 0) {
    game.kills++;
    profile.stats.kills++; mission('kills');
    game.rage = Math.min(1, game.rage + 0.06 * (1 + 0.12 * upLevel('rage')));
    unlock('first_blood');
    if (T.boss) { profile.stats.bosses++; mission('boss'); }
    if (T.ach) unlock(T.ach);
    const coins = Math.round(T.score / 45) + Math.round((T.coins || 0) / 2);
    game.coinsRun += coins;
    game.combo = game.comboT > 0 ? Math.min(game.combo + 1, 8) : 1;
    game.comboT = 4;
    const pts = T.score * game.combo;
    game.score += pts;
    floatText(s.x, s.y - 40, '+' + pts + (game.combo > 1 ? '  x' + game.combo : ''), '#ffd166', 24 + game.combo * 2);
    floatText(s.x, s.y + 20, '+' + coins + ' 🪙', '#ffe08a', 16);
    mission('combo', game.combo, 'max');
    if (game.combo >= 3) announce(['', '', '', 'TRIPLÉ !', 'MASSACRE !', 'CARNAGE !', 'BOUCHERIE !', 'APOCALYPSE !', 'LÉGENDE PORCINE !'][game.combo], game.combo >= 6 ? '#ff2a6d' : '#ffd166');
    if (game.combo >= 5) unlock('combo5');
    if (game.combo >= 8) unlock('combo8');
    checkProfileAchievements();
    floatText(s.x, s.y - 10, pick(['COULÉ !', 'AU FOND !', 'BOUFFE DU POISSON !', 'GROUIK !', 'SAUCISSONNÉ !']), '#fff', 20);
    if (Math.random() < (T.custom === 'tentacle' ? 0.12 : 0.75) || T.boss) dropPickup(s.x, s.y);
    if (T.boss) { dropPickup(s.x, s.y, 'rum'); dropPickup(s.x, s.y, 'golden'); dropPickup(s.x, s.y, 'repair'); }
  } else {
    setTimeout(gameOver, 2200);
  }
}

function explosion(x, y, radius, dmg, team) {
  Sound.bigBoom(Sound.vol(x, y) * 0.8);
  fireBurst(x, y, 30, 2);
  smokeBurst(x, y, 12, '#555', 2.5);
  part({ k: 'ring', x, y, life: 0.5, max: 0.5, s: radius * 0.5, c: '#ffb703' });
  shake(10);
  for (const o of game.ships) {
    if (o.dead) continue;
    const d = Math.sqrt(dist2(x, y, o.x, o.y));
    if (d < radius + o.T.L * 0.4) {
      damageShip(o, dmg * (o.team === team ? 0.3 : 1) * (1 - d / (radius + o.T.L)), team === 0 ? 'player' : null, x, y);
      if (Math.random() < 0.5) ejectPirate(o, 1.4);
    }
  }
}

function updatePig(g, dt) {
  if (g.delay > 0) { g.delay -= dt; return true; }
  g.life -= dt;
  g.x += g.vx * dt; g.y += g.vy * dt;
  g.vz -= 520 * dt; g.z = Math.max(0, g.z + g.vz * dt);
  g.wing += dt * 30;
  if (g.golden && Math.random() < 0.5) part({ k: 'spark', x: g.x, y: g.y, z: g.z, vx: 0, vy: 0, vz: 0, life: 0.3, max: 0.3, c: '#ffd166', s: 3 });
  // collision avec les navires
  for (const s of game.ships) {
    if (s.dead || s.team === g.team || s.phase > 0) continue;
    const dx = g.x - s.x, dy = g.y - s.y;
    if (dx * dx + dy * dy > (s.T.L * 0.6) ** 2) continue;
    const c = Math.cos(s.a), sn = Math.sin(s.a);
    const lx = dx * c + dy * sn, ly = -dx * sn + dy * c;
    if ((lx / (s.T.L / 2)) ** 2 + (ly / (s.T.Wd / 2 + 4)) ** 2 < 1) {
      pigHit(g, s);
      return false;
    }
  }
  // collision avec les îles
  for (const o of game.islands) {
    if (dist2(g.x, g.y, o.x, o.y) < (o.r * 0.9) ** 2 && g.z < 30) {
      bloodBurst(g.x, g.y, 10, 0.6);
      Sound.splat(Sound.vol(g.x, g.y) * 0.5);
      return false;
    }
  }
  if (g.life <= 0 || g.z <= 0) {
    // raté : le cochon tombe à l'eau et barbote un moment
    splashAt(g.x, g.y, 0.8);
    Sound.splash(Sound.vol(g.x, g.y) * 0.5);
    if (g.golden) { explosion(g.x, g.y, 70, 15, g.team); }
    else game.swimmers.push({ x: g.x, y: g.y, vx: g.vx * 0.05, vy: g.vy * 0.05, t: 0, life: rand(4, 7), kind: 'pig', a: Math.atan2(g.vy, g.vx) });
    return false;
  }
  return true;
}

function pigHit(g, s) {
  if (g.team === 0) game.rage = Math.min(1, game.rage + g.dmg / 320 * (1 + 0.12 * upLevel('rage')) * (game.gab ? 1.5 : 1));
  const v = Sound.vol(g.x, g.y);
  Sound.splat(v); Sound.crunch(v * 0.7);
  if (Math.random() < 0.4) Sound.squeal(v);
  damageShip(s, g.dmg, g.team === 0 ? 'player' : null, g.x, g.y);
  bloodBurst(g.x, g.y, 22, 1);
  debrisBurst(g.x, g.y, 8, s.T.hull, 0.8);
  if (opts.gore) for (let i = 0; i < 2; i++) part({ k: 'meat', x: g.x, y: g.y, z: 15, vx: rand(-200, 200), vy: rand(-200, 200), vz: rand(150, 300), rot: rand(0, TAU), vr: rand(-10, 10), life: 2.5, max: 2.5, s: rand(4, 7) });
  if (Math.random() < 0.3) ejectPirate(s);
  if (g.burn) s.fire = Math.max(s.fire, 3);
  if (g.golden) explosion(g.x, g.y, 90, 25, g.team);
  if (Math.random() < 0.25) floatText(g.x, g.y - 20, pick(['SPLATCH !', 'GROUIK !', 'OINK !', 'SCHLACK !', 'BACON !']), pick(['#ff9eb5', '#fff', '#ff5a5a']), 18, 0.8);
}

function shipCollisions() {
  const ships = game.ships;
  for (let i = 0; i < ships.length; i++) {
    const a = ships[i]; if (a.dead) continue;
    for (let j = i + 1; j < ships.length; j++) {
      const b = ships[j]; if (b.dead || b.T.noCollide || a.T.noCollide) continue;
      const ra = a.T.L * 0.38, rb = b.T.L * 0.38;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= ra + rb || d === 0) continue;
      const nx = dx / d, ny = dy / d, over = ra + rb - d;
      const ma = a.T.hp, mb = b.T.hp;
      a.x -= nx * over * mb / (ma + mb); a.y -= ny * over * mb / (ma + mb);
      b.x += nx * over * ma / (ma + mb); b.y += ny * over * ma / (ma + mb);
      const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rv > 0) {
        a.vx -= nx * rv; a.vy -= ny * rv; b.vx += nx * rv * 0.6; b.vy += ny * rv * 0.6;
        a.speed *= 0.6; b.speed *= 0.6;
        if (a.T.kamikaze && a.team !== b.team) { killShip(a, null); continue; }
        if (b.T.kamikaze && a.team !== b.team) { killShip(b, null); continue; }
        if (rv > 50 && a.team !== b.team) {
          const hx = a.x + nx * ra, hy = a.y + ny * ra;
          const base = rv * 0.2;
          // éperonnage : l'avant du navire qui fonce fait mal
          const aFront = Math.cos(a.a) * nx + Math.sin(a.a) * ny, bFront = -(Math.cos(b.a) * nx + Math.sin(b.a) * ny);
          const mulA = a.team === 0 ? perks.ramMul : 1, mulB = b.team === 0 ? perks.ramMul : 1;
          damageShip(b, base * (0.5 + Math.max(0, aFront)) * mulA, a.team === 0 ? 'player' : 'ram', hx, hy);
          damageShip(a, base * (0.5 + Math.max(0, bFront)) * mulB, b.team === 0 ? 'player' : 'ram', hx, hy);
          if ((a.team === 0 && b.dead) || (b.team === 0 && a.dead)) unlock('ram');
          if (a.team === 0 || b.team === 0) mission('ram');
          debrisBurst(hx, hy, 14, a.T.hull, 1);
          bloodBurst(hx, hy, 12, 0.8);
          if (Math.random() < 0.6) ejectPirate(Math.random() < 0.5 ? a : b, 1.2);
          Sound.crunch(Sound.vol(hx, hy));
          if (a.team === 0 || b.team === 0) floatText(hx, hy - 20, 'ÉPERONNAGE !', '#ff5a5a', 22);
        }
      }
    }
  }
}

function updateParts(dt) {
  const arr = game.parts;
  for (let i = arr.length - 1; i >= 0; i--) {
    const p = arr[i];
    p.life -= dt;
    if (p.life <= 0) { arr.splice(i, 1); continue; }
    switch (p.k) {
      case 'blood': case 'debris': case 'drop': case 'spark': case 'meat': case 'pirate': case 'mast':
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vz -= 700 * dt; p.z += p.vz * dt;
        if (p.vr) p.rot += p.vr * dt;
        if (p.k === 'pirate' && opts.gore && p.z > 0 && Math.random() < 0.3) part({ k: 'blood', x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, life: 0.5, max: 0.5, c: '#b30000', s: 2.5 });
        if (p.z <= 0) {
          p.z = 0;
          if (p.k === 'blood') { if (Math.random() < 0.15) addDecal(p.x, p.y, rand(4, 10), p.vomit ? 'vomit' : 'blood'); arr.splice(i, 1); continue; }
          if (p.k === 'drop' || p.k === 'spark') { arr.splice(i, 1); continue; }
          if (p.k === 'pirate') {
            splashAt(p.x, p.y, 0.7);
            game.swimmers.push({ x: p.x, y: p.y, vx: 0, vy: 0, t: 0, life: rand(6, 10), kind: 'pirate', team: p.team, a: rand(0, TAU) });
            arr.splice(i, 1); continue;
          }
          // flotte
          p.vx *= 0.9; p.vy *= 0.9; p.vz = 0; p.vr *= 0.9;
        }
        break;
      case 'smoke': p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += dt * 12; break;
      case 'fire': p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 0.92; p.vy *= 0.92; break;
    }
  }
}

function updateSwimmers(dt) {
  const sw = game.swimmers;
  for (let i = sw.length - 1; i >= 0; i--) {
    const s = sw[i];
    s.t += dt; s.life -= dt;
    s.x += s.vx * dt + Math.cos(s.a) * 12 * dt; s.y += s.vy * dt + Math.sin(s.a) * 12 * dt;
    s.vx *= 0.98; s.vy *= 0.98;
    if (Math.random() < dt) s.a += rand(-1, 1);
    // le joueur peut repêcher des cochons (munitions bonus) en passant dessus
    const p = game.player;
    if (s.kind === 'pig' && p && !p.dead && dist2(s.x, s.y, p.x, p.y) < 50 * 50) {
      Sound.oink(0.6);
      profile.stats.saved++; mission('saved');
      if (Math.random() < 0.25) { game.golden++; floatText(s.x, s.y - 20, 'Cochon repêché ! +1 bordée dorée', '#ffd166', 16); }
      sw.splice(i, 1); continue;
    }
    if (s.life <= 0) { splashAt(s.x, s.y, 0.4); sw.splice(i, 1); }
  }
}

function updateSharks(dt) {
  const sw = game.swimmers.filter(s => s.kind === 'pirate' || s.kind === 'pig');
  const want = Math.min(8, Math.ceil(sw.length / 3 * ((game.map && game.map.sharks) || 1)));
  const p = game.player;
  while (game.sharks.length < want && p) {
    const a = rand(0, TAU);
    game.sharks.push({ x: p.x + Math.cos(a) * 700, y: p.y + Math.sin(a) * 700, a: a + Math.PI, sp: rand(170, 220), target: null, t: 0, full: 0 });
  }
  for (let i = game.sharks.length - 1; i >= 0; i--) {
    const k = game.sharks[i];
    k.t += dt;
    k.full = Math.max(0, k.full - dt);
    if (!k.target || !game.swimmers.includes(k.target)) {
      k.target = null;
      let best = 1e12;
      for (const s of game.swimmers) { const d = dist2(s.x, s.y, k.x, k.y); if (d < best && d < 900 * 900) { best = d; k.target = s; } }
    }
    let ta;
    if (k.target && k.full <= 0) ta = Math.atan2(k.target.y - k.y, k.target.x - k.x);
    else ta = k.a + Math.sin(k.t) * 0.8;
    k.a += clamp(angDiff(k.a, ta), -3 * dt, 3 * dt);
    k.x += Math.cos(k.a) * k.sp * dt; k.y += Math.sin(k.a) * k.sp * dt;
    if (k.target && k.full <= 0 && dist2(k.x, k.y, k.target.x, k.target.y) < 26 * 26) {
      const s = k.target;
      game.swimmers.splice(game.swimmers.indexOf(s), 1);
      k.target = null; k.full = 2.5;
      Sound.chomp(Sound.vol(s.x, s.y));
      bloodBurst(s.x, s.y, 30, 0.9);
      addDecal(s.x, s.y, 45, 'blood');
      if (s.kind === 'pirate') { profile.stats.eaten++; mission('eaten'); }
      if (s.kind === 'pirate' && s.team === 1) { game.score += 25; floatText(s.x, s.y - 20, pick(['CROUNCH ! +25', 'MIAM ! +25', 'REQUIN NOURRI +25']), '#ff5a5a', 18); }
      else if (s.kind === 'pig' && Math.random() < 0.3) floatText(s.x, s.y - 20, 'Pauvre cochon…', '#ff9eb5', 14);
    }
    if (game.swimmers.length === 0 && p && dist2(k.x, k.y, p.x, p.y) > 1200 * 1200) game.sharks.splice(i, 1);
  }
}

function updatePickups(dt) {
  const p = game.player;
  for (let i = game.pickups.length - 1; i >= 0; i--) {
    const k = game.pickups[i];
    k.t += dt; k.life -= dt;
    if (k.life <= 0) { game.pickups.splice(i, 1); continue; }
    if (!p || p.dead) continue;
    const d = Math.sqrt(dist2(k.x, k.y, p.x, p.y));
    const mag = 60 + perks.magnet;
    if (d < mag && d > 0) { k.x += (p.x - k.x) / d * 260 * dt; k.y += (p.y - k.y) / d * 260 * dt; }
    if (d < 45) {
      Sound.pickup();
      floatText(k.x, k.y - 20, PICK[k.kind].txt, '#ffd166', 20);
      if (k.kind === 'rum') game.rum++;
      if (k.kind === 'golden') game.golden += 3;
      if (k.kind === 'repair') p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.35);
      if (k.kind === 'weed') game.joints++;
      if (k.kind === 'chest') { const c = randi(15, 50); game.coinsRun += c; floatText(k.x, k.y - 45, '+' + c + ' 🪙', '#ffd166', 20); }
      game.pickups.splice(i, 1);
    }
  }
}

function update(dt) {
  game.t += dt;
  const p = game.player;

  // ivresse
  const minDrunk = opts.drunk ? 0.7 : (game.map && game.map.rum ? 0.3 : 0);
  game.drunk = Math.max(minDrunk, game.drunk - dt * 0.012 * perks.liver);
  if (game.drunk > 0.3) {
    game.hicT -= dt;
    if (game.hicT <= 0 && p && !p.dead) {
      game.hicT = rand(3, 8) / game.drunk;
      Sound.hic();
      floatText(p.x + rand(-30, 30), p.y - 50, pick(['HIC !', '*hic*', 'HIPS !', 'J\'vous aime les gars…', 'Où est mon perroquet ?', 'QUINZE HOMMES SUR LE COFFRE DU MORT !']), '#ffd166', 16);
    }
  }

  // planage
  const minHigh = opts.high ? 0.65 : 0;
  game.high = Math.max(minHigh, game.high - dt * 0.015);
  if (game.high > 0.25 && p && !p.dead) {
    p.hp = Math.min(p.maxHp, p.hp + 1.5 * game.high * dt);
    if (Math.random() < dt * 3 * game.high) part({ k: 'smoke', x: p.x + rand(-15, 15), y: p.y + rand(-15, 15), z: 25, vx: rand(-15, 15), vy: rand(-15, 15), vz: rand(20, 40), life: 2, max: 2, c: '#d9f2d0', s: rand(6, 12) });
    game.gigT -= dt;
    if (game.gigT <= 0) {
      game.gigT = rand(4, 9) / game.high;
      Sound.giggle();
      floatText(p.x + rand(-40, 40), p.y - 50, pick(['Hihihi…', 'T\'as vu le ciel ?', 'J\'ai trop faim…', 'Les cochons… ils volent mec', 'On est bien là', 'C\'est quoi déjà la mission ?', 'Je sens plus mes jambes de bois']), '#9be564', 15);
    }
    // hallucinations : poissons et cochons arc-en-ciel qui traversent l'écran
    if (Math.random() < dt * 0.8 * game.high && game.visions.length < 8) game.visions.push({ x: Math.random() < 0.5 ? -60 : W + 60, y: rand(60, H - 60), vx: 0, t: 0, kind: pick(['pig', 'fish', 'pig', 'eye']), s: rand(1.2, 3), hue: rand(0, 360) });
  }
  for (let i = game.visions.length - 1; i >= 0; i--) {
    const v = game.visions[i];
    v.t += dt;
    if (!v.vx) v.vx = (v.x < 0 ? 1 : -1) * rand(60, 140);
    v.x += v.vx * dt; v.y += Math.sin(v.t * 2) * 30 * dt;
    if (v.x < -100 || v.x > W + 100) game.visions.splice(i, 1);
  }

  for (const s of game.ships) updateShip(s, dt);
  shipCollisions();
  game.pigs = game.pigs.filter(g => updatePig(g, dt));
  updateParts(dt);
  updateSwimmers(dt);
  updateSharks(dt);
  updatePickups(dt);
  updateBombs(dt);
  updateMegas(dt);
  updateWeather(dt);
  if (game.gab) updateGab(dt);
  updateTreasure(dt);

  for (let i = game.decals.length - 1; i >= 0; i--) { game.decals[i].life -= dt; if (game.decals[i].life <= 0) game.decals.splice(i, 1); }
  for (let i = game.texts.length - 1; i >= 0; i--) { const t = game.texts[i]; t.life -= dt; t.y -= 30 * dt; if (t.life <= 0) game.texts.splice(i, 1); }
  game.ships = game.ships.filter(s => !(s.dead && s.sinkT > 3.5 && s !== p));

  game.comboT -= dt;
  if (game.comboT <= 0) game.combo = 1;
  game.flash = Math.max(0, game.flash - dt);

  // caméra
  if (p) {
    const lookX = p.x + p.vx * 0.5, lookY = p.y + p.vy * 0.5;
    game.cam.x = lerp(game.cam.x, lookX, 1 - Math.exp(-dt * 4));
    game.cam.y = lerp(game.cam.y, lookY, 1 - Math.exp(-dt * 4));
  }
  game.cam.shake = Math.max(0, game.cam.shake - dt * 40);
  game.cam.rot = Math.sin(game.t * 0.7) * 0.18 * game.drunk;

  // vagues
  if (p && !p.dead) {
    const alive = game.ships.some(s => s.team === 1 && !s.dead);
    if (!alive) {
      if (game.wave === 0 || game.waveReady) {
        game.waveDelay -= dt;
        if (game.waveDelay <= 0) { game.waveReady = false; spawnWave(); }
      } else if (!game.waveEnding) {
        game.waveEnding = true;
        if (game.drunk >= 0.9) unlock('pompette');
        if (game.waveDamage <= 0) unlock('untouched');
        if (game.weather && game.weather.kind === 'storm') unlock('storm');
        game.weather = null;
        checkProfileAchievements();
        setTimeout(() => { if (game.state === 'play' && game.player && !game.player.dead) showUpgrades(); }, 1600);
      }
    }
  }
  // un tonneau dérive parfois dans les parages
  if (Math.random() < dt / 14 && p) { const a = rand(0, TAU); dropPickup(clamp(p.x + Math.cos(a) * 500, 100, WORLD - 100), clamp(p.y + Math.sin(a) * 500, 100, WORLD - 100)); }
}

// ---------- Rendu ----------
function drawWater(cx, cy, vw, vh) {
  const M = game.map || MAPS.caraibes;
  ctx.fillStyle = M.water;
  ctx.fillRect(cx - vw, cy - vh, vw * 2, vh * 2);
  // vagues stylisées
  const step = 90;
  const x0 = Math.floor((cx - vw) / step) * step, y0 = Math.floor((cy - vh) / step) * step;
  ctx.strokeStyle = M.wave;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = x0; x < cx + vw; x += step) {
    for (let y = y0; y < cy + vh; y += step) {
      const h = ((x * 73856093) ^ (y * 19349663)) & 1023;
      const ox = (h % 60) + Math.sin(game.t * 1.2 + h) * 8, oy = ((h >> 4) % 60);
      const px = x + ox, py = y + oy;
      ctx.moveTo(px - 12, py);
      ctx.quadraticCurveTo(px - 6, py - 5, px, py);
      ctx.quadraticCurveTo(px + 6, py + 5, px + 12, py);
    }
  }
  ctx.stroke();
  // reflets du soleil
  ctx.fillStyle = '#ffffff';
  const gs = 140;
  const gx0 = Math.floor((cx - vw) / gs) * gs, gy0 = Math.floor((cy - vh) / gs) * gs;
  for (let x = gx0; x < cx + vw; x += gs) for (let y = gy0; y < cy + vh; y += gs) {
    const h = ((x * 9301 + y * 49297) >>> 0) % 997;
    const tw = Math.sin(game.t * 2.2 + h);
    if (tw > 0.75) { ctx.globalAlpha = (tw - 0.75) * 3; const px = x + (h % 120), py = y + ((h >> 3) % 120); ctx.fillRect(px - 5, py - 0.8, 10, 1.6); ctx.fillRect(px - 0.8, py - 4, 1.6, 8); }
  }
  ctx.globalAlpha = 1;
  // ombres des nuages qui dérivent
  ctx.fillStyle = '#00000018';
  for (let i = 0; i < 7; i++) {
    const ccx = ((i * 811 + game.t * 18) % (WORLD + 800)) - 400, ccy = (i * 1453) % WORLD;
    if (Math.abs(ccx - cx) > vw + 300 || Math.abs(ccy - cy) > vh + 300) continue;
    ctx.beginPath(); ctx.ellipse(ccx, ccy, 220, 110, 0.3, 0, TAU); ctx.ellipse(ccx + 140, ccy + 40, 150, 90, 0.2, 0, TAU); ctx.ellipse(ccx - 120, ccy + 30, 130, 80, 0, 0, TAU); ctx.fill();
  }
  // bord du monde : récifs
  ctx.strokeStyle = M.border;
  ctx.lineWidth = 60;
  ctx.strokeRect(-30, -30, WORLD + 60, WORLD + 60);
}

function drawIsland(o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  const n = o.pts.length;
  const path = (scale) => {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = i / n * TAU, r = o.pts[i % n] * scale;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  };
  const M = game.map || MAPS.caraibes;
  path(1.32 + Math.sin(game.t * 1.3 + o.x) * 0.03); ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.lineDashOffset = game.t * 8; ctx.stroke(); ctx.setLineDash([]);
  path(1.18); ctx.fillStyle = M.shallow; ctx.fill();
  for (const rk of o.rocks || []) {
    ctx.save(); ctx.translate(rk.x, rk.y); ctx.rotate(rk.rot);
    ctx.fillStyle = '#7d8590'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-rk.s, 0); ctx.lineTo(-rk.s * 0.4, -rk.s * 0.8); ctx.lineTo(rk.s * 0.6, -rk.s * 0.6); ctx.lineTo(rk.s, rk.s * 0.2); ctx.lineTo(0, rk.s * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a7afb8'; ctx.beginPath(); ctx.moveTo(-rk.s * 0.4, -rk.s * 0.8); ctx.lineTo(rk.s * 0.6, -rk.s * 0.6); ctx.lineTo(0, -rk.s * 0.1); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  path(1); ctx.fillStyle = M.sand; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.stroke();
  path(0.62); ctx.fillStyle = M.grass; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  if (o.hut) {
    const hx = Math.cos(o.hut.a) * o.hut.d, hy = Math.sin(o.hut.a) * o.hut.d;
    ctx.fillStyle = '#c9a25a'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(hx - 16, hy - 12); ctx.lineTo(hx + 16, hy - 12); ctx.lineTo(hx + 20, hy + 12); ctx.lineTo(hx - 20, hy + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 1.5;
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(hx + k * 8, hy - 12); ctx.lineTo(hx + k * 10, hy + 12); ctx.stroke(); }
    ctx.fillStyle = '#d62828'; ctx.beginPath(); ctx.moveTo(hx, hy - 12); ctx.lineTo(hx, hy - 28); ctx.lineTo(hx + 12, hy - 23); ctx.lineTo(hx, hy - 19); ctx.fill();
  }
  if (o.skull) {
    ctx.fillStyle = '#eee'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-o.r * 0.35, o.r * 0.55, 9, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = OUTLINE; ctx.fillRect(-o.r * 0.35 - 5, o.r * 0.55 - 2, 3, 3); ctx.fillRect(-o.r * 0.35 + 2, o.r * 0.55 - 2, 3, 3);
  }
  for (const pl of o.palms) {
    const px = Math.cos(pl.a) * pl.d, py = Math.sin(pl.a) * pl.d;
    ctx.fillStyle = '#7a4a1e'; ctx.beginPath(); ctx.arc(px, py, 6 * pl.s, 0, TAU); ctx.fill();
    ctx.fillStyle = M.palm; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5;
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU + Math.sin(game.t + pl.a) * 0.08;
      ctx.beginPath(); ctx.ellipse(px + Math.cos(a) * 18 * pl.s, py + Math.sin(a) * 18 * pl.s, 20 * pl.s, 7 * pl.s, a, 0, TAU); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawDecal(d) {
  const a = Math.min(1, d.life / d.max * 1.5);
  ctx.globalAlpha = a * (d.kind === 'blood' ? 0.75 : 0.65);
  ctx.fillStyle = d.kind === 'blood' ? '#8a0000' : '#9ccc65';
  ctx.beginPath();
  for (const b of d.blobs) { ctx.moveTo(d.x + b[0] + b[2], d.y + b[1]); ctx.arc(d.x + b[0], d.y + b[1], b[2], 0, TAU); }
  ctx.fill();
  ctx.globalAlpha = 1;
}

// Éclaircit (amt > 0) ou assombrit (amt < 0) une couleur #rrggbb
const shadeCache = {};
function shade(hex, amt) {
  const k = hex + amt;
  if (shadeCache[k]) return shadeCache[k];
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const n = parseInt(c, 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  r = f(r); g = f(g); b = f(b);
  return (shadeCache[k] = '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1));
}

function hullPath(L, Wd, k = 1) {
  const l = L * k, w = Wd * k;
  ctx.beginPath();
  ctx.moveTo(l / 2 + 8 * k, 0);
  ctx.bezierCurveTo(l * 0.42, -w * 0.42, l * 0.2, -w / 2, -l * 0.1, -w / 2);
  ctx.lineTo(-l * 0.44, -w * 0.46);
  ctx.quadraticCurveTo(-l / 2 - 3 * k, -w * 0.4, -l / 2 - 2 * k, 0);
  ctx.quadraticCurveTo(-l / 2 - 3 * k, w * 0.4, -l * 0.44, w * 0.46);
  ctx.lineTo(-l * 0.1, w / 2);
  ctx.bezierCurveTo(l * 0.2, w / 2, l * 0.42, w * 0.42, l / 2 + 8 * k, 0);
  ctx.closePath();
}

function mastsFor(L) { return L >= 110 ? [-0.24, 0.02, 0.27] : L >= 75 ? [-0.14, 0.2] : [0.04]; }

function drawShip(s) {
  const T = s.T, L = T.L, Wd = T.Wd;
  if (T.custom) { drawCustom(s); return; }
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(s.a + Math.sin(s.bob) * 0.02);
  if (T.ghost || T.pattern === 'ghost') {
    let a = 0.6 + Math.sin(game.t * 3) * 0.1;
    if (s.phase > 0) a *= Math.abs(s.phase - 0.6) / 0.6;
    ctx.globalAlpha = a;
    if (Math.random() < 0.2 && !s.dead) part({ k: 'smoke', x: s.x + rand(-L / 2, L / 2), y: s.y + rand(-Wd / 2, Wd / 2), z: 5, vx: 0, vy: 0, vz: 20, life: 1, max: 1, c: '#9fffd0', s: rand(5, 10) });
  }
  if (s.dead) {
    const k = clamp(1 - s.sinkT / 3.5, 0, 1);
    ctx.globalAlpha = k;
    ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
    ctx.rotate(s.sinkT * 0.25);
  }
  const flash = s.hitFlash > 0.5;
  const hullC = flash ? '#ffffff' : T.hull;
  // ombre portée
  ctx.fillStyle = '#00000038';
  ctx.save(); ctx.translate(7, 10); hullPath(L, Wd); ctx.fill(); ctx.restore();
  // écume à la proue quand le navire avance
  const sp = clamp(s.speed / (T.speed || 1), 0, 1);
  if (sp > 0.15 && !s.dead) {
    ctx.strokeStyle = `rgba(255,255,255,${0.35 + sp * 0.4})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L / 2 + 6, 0);
      ctx.quadraticCurveTo(L * 0.35, side * (Wd * 0.62 + sp * 6), L * 0.05, side * (Wd * 0.7 + sp * 10));
      ctx.stroke();
    }
  }
  // coque : dégradé du bordé
  hullPath(L, Wd);
  const hg = ctx.createLinearGradient(0, -Wd / 2, 0, Wd / 2);
  hg.addColorStop(0, shade(hullC, -0.35)); hg.addColorStop(0.5, shade(hullC, 0.12)); hg.addColorStop(1, shade(hullC, -0.35));
  ctx.fillStyle = hg; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.stroke();
  if (T.pattern === 'iron') {
    ctx.fillStyle = '#c9d1d9';
    for (let i = -4; i <= 4; i++) for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(i * L * 0.1, side * Wd * 0.43, 1.6, 0, TAU); ctx.fill(); }
  } else if (T.pattern === 'hell') {
    hullPath(L, Wd); ctx.strokeStyle = `rgba(255,${Math.round(90 + Math.sin(game.t * 8) * 60)},0,0.9)`; ctx.lineWidth = 2.5; ctx.stroke();
    if (!s.dead && Math.random() < 0.5) fireBurst(s.x + rand(-L / 2, L / 2), s.y + rand(-Wd / 2, Wd / 2), 1, 0.6);
  } else if (T.pattern === 'tentacle' && !s.dead) {
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
      const bx = lerp(-L * 0.3, L * 0.25, i / 3), w = Math.sin(game.t * 3 + i + side) * 6;
      for (const [lw, c] of [[7, OUTLINE], [4.5, '#9d5cc9']]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(bx, side * Wd * 0.45); ctx.quadraticCurveTo(bx - 6 + w, side * (Wd * 0.75), bx - 14, side * (Wd * 0.8 + w * 0.5)); ctx.stroke(); }
    }
  }
  // lisse (rambarde)
  hullPath(L, Wd, 0.88); ctx.lineWidth = 3.5; ctx.strokeStyle = shade(hullC, -0.45); ctx.stroke();
  // pont
  hullPath(L, Wd, 0.8);
  ctx.fillStyle = flash ? '#fff' : T.deck; ctx.fill();
  ctx.save(); hullPath(L, Wd, 0.8); ctx.clip();
  ctx.strokeStyle = shade(T.deck, -0.25); ctx.lineWidth = 1;
  const step = Math.max(4, Wd / 7);
  for (let y = -Wd / 2; y < Wd / 2; y += step) {
    ctx.beginPath(); ctx.moveTo(-L / 2, y); ctx.lineTo(L / 2, y); ctx.stroke();
    // joints des planches décalés
    for (let x = -L / 2 + ((y / step) % 2 ? 0 : 9); x < L / 2; x += 18) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + step); ctx.stroke(); }
  }
  ctx.restore();
  // beaupré + foc
  ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(L * 0.38, 0); ctx.lineTo(L / 2 + 24, 0); ctx.stroke();
  ctx.fillStyle = shade(T.sail, -0.05); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(L / 2 + 22, 0); ctx.quadraticCurveTo(L * 0.42, -Wd * 0.1 - sp * 4, L * 0.3, -1); ctx.lineTo(L * 0.3, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  // château arrière
  const cx0 = -L / 2 + 3, cx1 = -L * 0.27;
  ctx.fillStyle = flash ? '#fff' : shade(T.deck, -0.18); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(cx0, -Wd * 0.36, cx1 - cx0, Wd * 0.72, 4); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = shade(T.deck, -0.4); ctx.lineWidth = 1.5;
  ctx.strokeRect(cx0 + 3, -Wd * 0.3, cx1 - cx0 - 6, Wd * 0.6);
  // fenêtres éclairées de la poupe
  ctx.fillStyle = '#ffd166';
  for (let i = -1; i <= 1; i++) { ctx.fillRect(cx0 - 2, i * Wd * 0.18 - 2, 3, 4); }
  // barre (gouvernail)
  ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc((cx0 + cx1) / 2, 0, 4, 0, TAU); ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + (s.helm || 0); ctx.beginPath(); ctx.moveTo((cx0 + cx1) / 2 + Math.cos(a) * 6, Math.sin(a) * 6); ctx.lineTo((cx0 + cx1) / 2 - Math.cos(a) * 6, -Math.sin(a) * 6); ctx.stroke(); }
  // écoutille et cargaison
  ctx.fillStyle = shade(T.deck, -0.35);
  ctx.fillRect(L * 0.08, -Wd * 0.12, L * 0.1, Wd * 0.24);
  ctx.strokeStyle = shade(T.deck, -0.55); ctx.lineWidth = 1;
  ctx.strokeRect(L * 0.08, -Wd * 0.12, L * 0.1, Wd * 0.24);
  ctx.beginPath(); ctx.moveTo(L * 0.13, -Wd * 0.12); ctx.lineTo(L * 0.13, Wd * 0.12); ctx.stroke();
  ctx.fillStyle = '#7a4a1e'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
  for (const [bx, by] of [[0.3, -0.2], [0.32, 0.18], [-0.18, 0.24]]) {
    ctx.beginPath(); ctx.arc(L * bx, Wd * by, 3.6, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(L * bx, Wd * by, 1.6, 0, TAU); ctx.stroke();
  }
  ctx.fillStyle = '#a0703c';
  ctx.fillRect(-L * 0.22, -Wd * 0.3, 7, 7); ctx.strokeRect(-L * 0.22, -Wd * 0.3, 7, 7);
  // canons (avec recul quand ils tirent)
  const n = T.pigs + (s.team === 0 ? perks.pigs : 0);
  for (let i = 0; i < n; i++) {
    const off = n === 1 ? 0 : lerp(-0.34, 0.3, i / (n - 1)) * L;
    for (const side of [-1, 1]) {
      const rec = side < 0 ? (s.recoilL || 0) : (s.recoilR || 0);
      const out = 6 - rec * 14;
      ctx.fillStyle = '#2b2b2b'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(off - 3.2, side < 0 ? -Wd / 2 - out : Wd / 2 - 9 + out, 6.4, 9, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(off, side < 0 ? -Wd / 2 - out : Wd / 2 + out, 2, 0, TAU); ctx.fill();
    }
  }
  // sang sur le pont
  if (opts.gore) {
    ctx.fillStyle = '#8a0000';
    for (const st of s.stains) { ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, TAU); ctx.arc(st.x + st.r * 0.7, st.y + 2, st.r * 0.5, 0, TAU); ctx.fill(); }
  }
  // trous d'impact
  for (const h of s.holes) {
    ctx.fillStyle = '#1a0d05'; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = shade(T.deck, 0.2); ctx.lineWidth = 1.5;
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + h.r; ctx.beginPath(); ctx.moveTo(h.x + Math.cos(a) * h.r, h.y + Math.sin(a) * h.r); ctx.lineTo(h.x + Math.cos(a) * h.r * 2, h.y + Math.sin(a) * h.r * 2); ctx.stroke(); }
  }
  // équipage
  const crewShow = Math.min(s.crew, 6);
  for (let i = 0; i < crewShow; i++) {
    const cx = lerp(-L * 0.22, L * 0.28, (i + 0.5) / 6) + Math.sin(game.t * 2 + i * 3) * 2, cy = (i % 2 ? 1 : -1) * Wd * 0.22 + Math.sin(game.t * 5 + i) * 1.5;
    ctx.fillStyle = '#f2c79b'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = s.team === 0 ? (T.mark || '#d62828') : '#222';
    ctx.beginPath(); ctx.arc(cx, cy, 3.6, Math.PI, TAU); ctx.fill();
  }
  // mâts, cordages et voiles
  if (!s.dead) {
    const masts = mastsFor(L);
    const billow = 6 + sp * 7;
    masts.forEach((m, mi) => {
      const mx = m * L, span = Wd * (0.95 + (mi === masts.length - 1 && masts.length > 1 ? -0.1 : 0.05));
      // haubans
      ctx.strokeStyle = '#2a1a0a99'; ctx.lineWidth = 1;
      for (const side of [-1, 1]) for (const dx of [-8, -3, 2]) { ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx + dx - 6, side * Wd * 0.44); ctx.stroke(); }
      // vergue
      ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mx - 2, -span); ctx.lineTo(mx - 2, span); ctx.stroke();
      // voile carrée gonflée par le vent
      let fill;
      if (T.pattern === 'rainbow') {
        fill = ctx.createLinearGradient(0, -span, 0, span);
        ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'].forEach((c, i) => fill.addColorStop(i / 4, c));
      } else if (T.pattern === 'stripes') {
        fill = ctx.createLinearGradient(0, -span, 0, span);
        for (let i = 0; i < 8; i++) { fill.addColorStop(i / 8, i % 2 ? '#e63946' : T.sail); fill.addColorStop((i + 1) / 8 - 0.001, i % 2 ? '#e63946' : T.sail); }
      } else if (T.pattern === 'gold') {
        fill = ctx.createLinearGradient(0, -span, 0, span);
        fill.addColorStop(0, '#fff4d1'); fill.addColorStop(clamp(0.5 + Math.sin(game.t * 3) * 0.3, 0, 1), '#ffd166'); fill.addColorStop(1, '#fff4d1');
        if (Math.random() < 0.1) part({ k: 'spark', x: s.x + rand(-L / 2, L / 2), y: s.y + rand(-Wd / 2, Wd / 2), z: 20, vx: 0, vy: 0, vz: 30, life: 0.5, max: 0.5, c: '#fff3b0', s: 2.5 });
      } else {
        fill = ctx.createLinearGradient(mx - 2, 0, mx + billow * 2 + 6, 0);
        fill.addColorStop(0, shade(T.sail, -0.25)); fill.addColorStop(1, T.sail);
      }
      ctx.fillStyle = fill; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(mx - 2, -span);
      ctx.bezierCurveTo(mx + billow * 2.6, -span * 0.6, mx + billow * 2.6, span * 0.6, mx - 2, span);
      ctx.lineTo(mx - 4, span * 0.92);
      ctx.bezierCurveTo(mx + billow * 0.5, span * 0.45, mx + billow * 0.5, -span * 0.45, mx - 4, -span * 0.92);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // coutures
      ctx.strokeStyle = '#00000022'; ctx.lineWidth = 1;
      for (const f of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(mx - 3, span * f); ctx.lineTo(mx + billow * 1.6, span * f * 0.85); ctx.stroke(); }
      // emblème
      if (mi === Math.floor(masts.length / 2) && (T.boss || s.team === 0)) {
        const ex = mx + billow * 0.9;
        ctx.fillStyle = s.team === 0 ? (T.mark || '#d62828') : '#fff';
        ctx.beginPath(); ctx.arc(ex, 0, 5.5, 0, TAU); ctx.fill();
        ctx.fillStyle = s.team === 0 ? T.sail : '#000';
        ctx.fillRect(ex - 2.5, -2, 1.8, 1.8); ctx.fillRect(ex + 0.7, -2, 1.8, 1.8);
        if (T.pattern === 'blood') { ctx.fillStyle = '#8a0000'; ctx.beginPath(); ctx.arc(ex - 2, -span * 0.45, 4, 0, TAU); ctx.arc(ex, span * 0.35, 3, 0, TAU); ctx.fill(); }
      }
      // tête de mât + nid de pie
      ctx.fillStyle = '#5a3a1a'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(mx, 0, mi === Math.floor(masts.length / 2) ? 6.5 : 4.5, 0, TAU); ctx.fill(); ctx.stroke();
      if (mi === Math.floor(masts.length / 2)) { ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(mx, 0, 3.5, 0, TAU); ctx.stroke(); }
    });
    // pavillon qui claque au vent
    const fx = masts[Math.floor(masts.length / 2)] * L;
    const wv = Math.sin(game.t * 12) * 3, wv2 = Math.sin(game.t * 12 + 1.5) * 3;
    ctx.fillStyle = T.flag; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(fx, -4); ctx.quadraticCurveTo(fx - 10, -4 + wv, fx - 22, -5 + wv2); ctx.lineTo(fx - 22, 6 + wv2); ctx.quadraticCurveTo(fx - 10, 6 + wv, fx, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = T.flag === '#1a1a1a' || T.flag === '#2a2a2a' || T.flag === '#151515' ? '#fff' : '#1a1a1a';
    ctx.beginPath(); ctx.arc(fx - 12, 0.5 + (wv + wv2) / 2, 2.2, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // pseudo au-dessus du navire du joueur
  if (s.team === 0 && !s.dead && profile.name) {
    ctx.font = '900 15px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.strokeText(profile.name, s.x, s.y - Wd - 26);
    ctx.fillStyle = game.gab ? `hsl(${(game.t * 300) % 360},100%,65%)` : '#fff'; ctx.fillText(profile.name, s.x, s.y - Wd - 26);
  }
  // barre de vie des ennemis
  if (!s.dead && s.team !== 0 && s.hp < s.maxHp) {
    const w = Math.min(80, L * 0.8);
    ctx.fillStyle = OUTLINE; ctx.fillRect(s.x - w / 2 - 2, s.y - Wd - 22, w + 4, 9);
    ctx.fillStyle = T.boss ? '#ff2a6d' : '#e63946'; ctx.fillRect(s.x - w / 2, s.y - Wd - 20, w * (s.hp / s.maxHp), 5);
  }
}

function drawCustom(s) {
  const T = s.T;
  const k = s.dead ? clamp(1 - s.sinkT / 2.5, 0, 1) : 1;
  ctx.save();
  ctx.globalAlpha = k;
  if (T.custom === 'kraken') {
    ctx.translate(s.x, s.y);
    // remous
    ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 70 + i * 18 + Math.sin(game.t * 2 + i) * 6, 0, TAU); ctx.stroke(); }
    const flash = s.hitFlash > 0.5;
    ctx.fillStyle = flash ? '#fff' : T.hull; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, 0, 62, 54 + Math.sin(game.t * 2) * 3, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = T.deck;
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + game.t * 0.3; ctx.beginPath(); ctx.arc(Math.cos(a) * 34, Math.sin(a) * 30, 7, 0, TAU); ctx.fill(); }
    // yeux qui suivent le joueur
    const p = game.player, la = p ? Math.atan2(p.y - s.y, p.x - s.x) : 0;
    for (const ex of [-20, 20]) {
      ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.ellipse(ex, -6, 13, 10, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.ellipse(ex + Math.cos(la) * 4, -6 + Math.sin(la) * 3, 3, 8, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  } else if (T.custom === 'tentacle') {
    ctx.translate(s.x, s.y);
    const rise = s.rise || 0;
    const wind = s.wind > 0 ? 1 - s.wind / 0.8 : 0;
    ctx.strokeStyle = '#ffffff66'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 22 + Math.sin(game.t * 5) * 3, 0, TAU); ctx.stroke();
    // tentacule qui se dresse puis s'abat
    const len = 70 * rise * (s.wind > 0 ? 1 + wind * 0.4 : 1);
    const ang = s.a + Math.sin(game.t * 2 + s.bob) * 0.4;
    const curl = s.wind > 0 ? -1.2 * wind : Math.sin(game.t * 3 + s.bob) * 0.8;
    ctx.rotate(ang);
    ctx.lineCap = 'round';
    for (const [w, c] of [[22, OUTLINE], [16, s.hitFlash > 0.5 ? '#fff' : T.hull]]) {
      ctx.strokeStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, curl * 30, len, curl * 10); ctx.stroke();
    }
    ctx.fillStyle = '#f0c6ff';
    for (let i = 1; i < 5; i++) { const t = i / 5; ctx.beginPath(); ctx.arc(len * t, curl * 30 * 2 * t * (1 - t) + curl * 10 * t * t + 4, 2.5, 0, TAU); ctx.fill(); }
    if (s.wind > 0) { ctx.rotate(-ang); ctx.strokeStyle = `rgba(255,0,0,${0.3 + wind * 0.5})`; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(Math.cos(s.a) * 60, Math.sin(s.a) * 60, 55, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
  } else if (T.custom === 'sow') {
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = k;
    const z = s.dead ? Math.max(0, 140 - s.sinkT * 120) : 140 + Math.sin(game.t * 2) * 10;
    if (s.hitFlash > 0.5) ctx.filter = 'brightness(2)';
    drawPig(s.x, s.y + 40, z, s.a, game.t * 14, false, 4.2);
    ctx.filter = 'none';
    // couronne
    ctx.translate(s.x, s.y + 40 - z * 0.35);
    ctx.rotate(s.a);
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(22, -14); ctx.lineTo(26, -26); ctx.lineTo(32, -16); ctx.lineTo(38, -28); ctx.lineTo(42, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (T.custom === 'cata') { drawCata(s); ctx.restore(); } else ctx.restore();
  if (!s.dead && s.team !== 0 && s.hp < s.maxHp && (T.custom === 'tentacle' || T.custom === 'cata')) {
    ctx.fillStyle = OUTLINE; ctx.fillRect(s.x - 22, s.y - 40, 44, 8);
    ctx.fillStyle = '#c77dff'; ctx.fillRect(s.x - 20, s.y - 38, 40 * (s.hp / s.maxHp), 4);
  }
}

function drawBombs() {
  for (const b of game.bombs) {
    const k = 1 - b.t / b.max;
    ctx.strokeStyle = `rgba(255,40,40,${0.4 + k * 0.5})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, b.y, 85, 0, TAU); ctx.stroke();
    ctx.fillStyle = `rgba(255,40,40,${0.15 + k * 0.2})`;
    ctx.beginPath(); ctx.arc(b.x, b.y, 85 * k, 0, TAU); ctx.fill();
    drawPig(b.x, b.y, b.t * 380, Math.PI / 2 + Math.sin(b.t * 10) * 0.4, game.t * 30, true, 1.3);
  }
}

function drawTreasure() {
  const tr = game.treasure; if (!tr) return;
  const bob = Math.sin(tr.t * 2) * 3;
  // bouée + X
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.arc(tr.x, tr.y, 85, game.t * 0.5, game.t * 0.5 + TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(tr.x - 20, tr.y - 20 + bob); ctx.lineTo(tr.x + 20, tr.y + 20 + bob); ctx.moveTo(tr.x + 20, tr.y - 20 + bob); ctx.lineTo(tr.x - 20, tr.y + 20 + bob); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(tr.x - 20, tr.y - 20 + bob); ctx.lineTo(tr.x + 20, tr.y + 20 + bob); ctx.moveTo(tr.x + 20, tr.y - 20 + bob); ctx.lineTo(tr.x - 20, tr.y + 20 + bob); ctx.stroke();
  if (tr.dig > 0) {
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(tr.x, tr.y, 45, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(tr.x, tr.y, 45, -Math.PI / 2, -Math.PI / 2 + TAU * tr.dig); ctx.stroke();
  }
}

function drawPig(x, y, z, a, wing, golden, scale = 1, skin = null) {
  const sk = skin ? (PIG_SKINS[skin] || null) : null;
  const s = (0.72 + z / 200) * scale;
  // ombre
  if (z > 0) { ctx.fillStyle = '#00000035'; ctx.beginPath(); ctx.ellipse(x + z * 0.15, y + z * 0.25, 9, 6, 0, 0, TAU); ctx.fill(); }
  ctx.save();
  ctx.translate(x, y - z * 0.35);
  ctx.rotate(a);
  ctx.scale(s, s);
  let body = golden ? '#ffcf3f' : '#ff9eb5', dark = golden ? '#c99a00' : '#e5738f';
  if (skin === 'ghost') { body = '#bfffe0'; dark = '#5fbf96'; }
  else if (sk && !golden) { body = sk.body === 'disco' ? `hsl(${(game.t * 400 + x) % 360},90%,60%)` : sk.body; dark = sk.dark; }
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
  // ailes
  const f = Math.sin(wing) * 0.9;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(-1, -8 - f * 4, 7, 3.5 + f * 1.5, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-1, 8 + f * 4, 7, 3.5 + f * 1.5, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
  // queue
  ctx.beginPath(); ctx.arc(-13, 0, 3, 0, TAU * 0.8); ctx.stroke();
  // corps
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // tête
  ctx.beginPath(); ctx.arc(10, 0, 6.5, 0, TAU); ctx.fill(); ctx.stroke();
  // oreilles
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.moveTo(8, -5); ctx.lineTo(5, -10); ctx.lineTo(11, -7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(8, 5); ctx.lineTo(5, 10); ctx.lineTo(11, 7); ctx.fill();
  // groin
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.ellipse(16, 0, 2.5, 3.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  if (sk && sk.tusks) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(14, -3); ctx.lineTo(19, -7); ctx.lineTo(15, -1); ctx.fill(); ctx.beginPath(); ctx.moveTo(14, 3); ctx.lineTo(19, 7); ctx.lineTo(15, 1); ctx.fill(); }
  if (sk && sk.horn) { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(22, 0); ctx.lineTo(12, 2); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (sk && sk.robot) { ctx.strokeStyle = '#444'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-6, -7); ctx.lineTo(-6, 7); ctx.moveTo(2, -8); ctx.lineTo(2, 8); ctx.stroke(); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; }
  if (sk && sk.stars) { ctx.fillStyle = '#fff'; for (const [sx, sy] of [[-5, -3], [2, 4], [-1, -5], [5, 1]]) ctx.fillRect(sx, sy, 1.4, 1.4); }
  if (sk && sk.zombie) { ctx.fillStyle = '#8a0000'; ctx.beginPath(); ctx.arc(-3, 3, 2.5, 0, TAU); ctx.arc(3, -4, 1.8, 0, TAU); ctx.fill(); }
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(15.5, -1.8, 1.2, 1.2); ctx.fillRect(15.5, 0.8, 1.2, 1.2);
  // yeux paniqués
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(11, -3, 1.9, 0, TAU); ctx.arc(11, 3, 1.9, 0, TAU); ctx.fill();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath(); ctx.arc(11.6, -3, 0.9, 0, TAU); ctx.arc(11.6, 3, 0.9, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawPirateFigure(x, y, z, rot, color, scale = 1) {
  ctx.save();
  ctx.translate(x, y - z * 0.35);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  // bras et jambes
  ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(8, 6); ctx.moveTo(-8, 6); ctx.lineTo(8, -6); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(0, 0, 5, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(0, -9, 4.5, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = OUTLINE; ctx.fillRect(-3, -11, 2, 2); ctx.fillRect(1, -11, 2, 2);
  ctx.restore();
}

function drawParts(under) {
  for (const p of game.parts) {
    if ((p.k === 'wake' || p.k === 'ring') !== under) continue;
    const a = clamp(p.life / p.max * 2, 0, 1);
    switch (p.k) {
      case 'blood': case 'spark': case 'drop':
        ctx.globalAlpha = a; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y - p.z * 0.35, p.s, 0, TAU); ctx.fill();
        break;
      case 'debris':
        ctx.globalAlpha = a;
        ctx.save(); ctx.translate(p.x, p.y - p.z * 0.35); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        break;
      case 'meat':
        ctx.globalAlpha = a;
        ctx.save(); ctx.translate(p.x, p.y - p.z * 0.35); ctx.rotate(p.rot);
        ctx.fillStyle = '#c0392b'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.6, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f5e6d3'; ctx.beginPath(); ctx.arc(p.s * 0.8, 0, p.s * 0.35, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
        break;
      case 'pirate':
        ctx.globalAlpha = 1;
        drawPirateFigure(p.x, p.y, p.z, p.rot, p.c, 1.1);
        break;
      case 'mast':
        ctx.globalAlpha = a;
        ctx.save(); ctx.translate(p.x, p.y - p.z * 0.35); ctx.rotate(p.rot);
        ctx.fillStyle = '#5a3a1a'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
        ctx.fillRect(-p.L / 2, -3, p.L, 6); ctx.strokeRect(-p.L / 2, -3, p.L, 6);
        ctx.fillStyle = p.c; ctx.fillRect(-p.L * 0.3, 3, p.L * 0.6, 12); ctx.strokeRect(-p.L * 0.3, 3, p.L * 0.6, 12);
        ctx.restore();
        break;
      case 'smoke':
        ctx.globalAlpha = a * 0.5; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y - p.z * 0.35, p.s, 0, TAU); ctx.fill();
        break;
      case 'fire': {
        const t = p.life / p.max;
        ctx.globalAlpha = t; ctx.fillStyle = t > 0.6 ? '#fff3b0' : t > 0.3 ? '#ffb703' : '#e85d04';
        ctx.beginPath(); ctx.arc(p.x, p.y - p.z * 0.35, p.s * (0.5 + t), 0, TAU); ctx.fill();
        break;
      }
      case 'ring':
        ctx.globalAlpha = a * 0.8; ctx.strokeStyle = p.c || '#d8f3ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s + (1 - p.life / p.max) * p.s * 3, 0, TAU); ctx.stroke();
        break;
      case 'muzzle': {
        const t = p.life / p.max;
        ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(p.s * (1.4 - t * 0.4), 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffb703';
        ctx.beginPath(); ctx.arc(2, 0, 6 * t + 3, 0, TAU); ctx.fill();
        ctx.restore();
        break;
      }
      case 'wake':
        ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#e8f7ff';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 + (1 - p.life / p.max) * 1.5), 0, TAU); ctx.fill();
        break;
    }
  }
  ctx.globalAlpha = 1;
}

function drawSwimmers() {
  for (const s of game.swimmers) {
    const a = clamp(s.life, 0, 1);
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#d8f3ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s.x, s.y, 10 + Math.sin(s.t * 6) * 2, 0, TAU); ctx.stroke();
    if (s.kind === 'pig') drawPig(s.x, s.y, 0, s.a, s.t * 8, false, 0.8);
    else {
      drawPirateFigure(s.x, s.y, 0, Math.sin(s.t * 5) * 0.4, s.team === 0 ? '#d62828' : '#333', 0.9);
      // bras qui s'agitent
      if (Math.sin(s.t * 4) > 0.6) { ctx.font = 'bold 11px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('À L\'AIDE', s.x - 22, s.y - 18); }
    }
  }
  ctx.globalAlpha = 1;
}

function drawSharks() {
  for (const k of game.sharks) {
    ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.a);
    // silhouette sous l'eau
    ctx.fillStyle = '#0d4a6880';
    ctx.beginPath(); ctx.ellipse(-6, 0, 26, 9, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-42, -9); ctx.lineTo(-38, 0); ctx.lineTo(-42, 9); ctx.fill();
    ctx.restore();
    // aileron
    ctx.save(); ctx.translate(k.x, k.y);
    ctx.fillStyle = '#5c6b73'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5;
    const dir = Math.cos(k.a) >= 0 ? 1 : -1;
    ctx.beginPath(); ctx.moveTo(-10 * dir, 0); ctx.quadraticCurveTo(-4 * dir, -16, 8 * dir, -20); ctx.quadraticCurveTo(4 * dir, -8, 8 * dir, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e8f7ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(14, 2); ctx.stroke();
    ctx.restore();
  }
}

function drawPickups() {
  for (const k of game.pickups) {
    const bob = Math.sin(k.t * 3) * 3;
    ctx.globalAlpha = k.life < 3 ? (Math.sin(k.t * 20) > 0 ? 1 : 0.3) : 1;
    ctx.fillStyle = '#8b5a2b'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(k.x, k.y + bob, 17, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d8f3ff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(k.x, k.y + 4, 22 + Math.sin(k.t * 4) * 2, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(PICK[k.kind].ic, k.x, k.y + bob + 1);
  }
  ctx.globalAlpha = 1;
}

function drawTexts() {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const t of game.texts) {
    const a = clamp(t.life / t.max * 2.5, 0, 1);
    const pop = 1 + Math.max(0, (t.life - t.max + 0.15)) * 4;
    ctx.globalAlpha = a;
    ctx.font = `900 ${Math.round(t.size * pop)}px "Trebuchet MS", "Arial Black", sans-serif`;
    ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE; ctx.strokeText(t.txt, t.x, t.y);
    ctx.fillStyle = t.color; ctx.fillText(t.txt, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

function drawOffscreenArrows() {
  const p = game.player; if (!p) return;
  if (game.treasure) {
    const dx = game.treasure.x - game.cam.x, dy = game.treasure.y - game.cam.y;
    if (Math.abs(dx * ZOOM) > W / 2 - 20 || Math.abs(dy * ZOOM) > H / 2 - 20) {
      const a = Math.atan2(dy, dx) - game.cam.rot, r = Math.min(W, H) / 2 - 40;
      ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.strokeText('💰', W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r);
      ctx.fillText('💰', W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r);
    }
  }
  for (const s of game.ships) {
    if (s.team === 0 || s.dead || s.T.custom === 'tentacle') continue;
    const dx = s.x - game.cam.x, dy = s.y - game.cam.y;
    // position écran approximative (sans rotation)
    const sx = dx * ZOOM, sy = dy * ZOOM;
    if (Math.abs(sx) < W / 2 - 20 && Math.abs(sy) < H / 2 - 20) continue;
    const a = Math.atan2(dy, dx) - game.cam.rot;
    const r = Math.min(W, H) / 2 - 40;
    const ax = W / 2 + Math.cos(a) * r, ay = H / 2 + Math.sin(a) * r;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
    ctx.fillStyle = s.T.boss ? '#ff2a6d' : s.T.kamikaze ? '#ff7b00' : '#e63946'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-4, 0); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

function drawMinimap() {
  const r = Math.min(56, Math.min(W, H) * 0.12);
  const cx = W - r - 14, cy = r + 14;
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = '#0b3d5ccc'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.clip();
  const sc = r * 2 / WORLD;
  const mx = x => cx - r + x * sc, my = y => cy - r + y * sc;
  ctx.fillStyle = (game.map || MAPS.caraibes).sand;
  for (const o of game.islands) { ctx.beginPath(); ctx.arc(mx(o.x), my(o.y), Math.max(2, o.r * sc), 0, TAU); ctx.fill(); }
  if (game.treasure) { ctx.fillStyle = '#ffd166'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✕', mx(game.treasure.x), my(game.treasure.y)); }
  for (const s of game.ships) {
    if (s.dead || s.T.custom === 'tentacle') continue;
    ctx.fillStyle = s.team === 0 ? '#fff' : s.T.boss ? '#ff2a6d' : '#e63946';
    ctx.beginPath(); ctx.arc(mx(s.x), my(s.y), s.team === 0 ? 3.5 : s.T.boss ? 4 : 2.5, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawJoystick() {
  if (!input.jActive) return;
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(input.jOx, input.jOy, JOY_R, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 0.7;
  ctx.beginPath(); ctx.arc(input.jOx + input.jx * JOY_R, input.jOy + input.jy * JOY_R, 26, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 1;
}

let lastFilter = '', filterT = 0;
const trailCanvas = document.createElement('canvas'), trailCtx = trailCanvas.getContext('2d');
function drawVision(v, hi) {
  ctx.save();
  ctx.globalAlpha = Math.min(0.75, 0.6 * hi);
  if (v.kind === 'pig') {
    ctx.filter = 'hue-rotate(' + ((v.hue + v.t * 120) % 360).toFixed(0) + 'deg)';
    drawPig(v.x, v.y, 0, v.vx > 0 ? 0 : Math.PI, v.t * 20, false, v.s * 1.5);
  } else if (v.kind === 'fish') {
    ctx.translate(v.x, v.y); if (v.vx < 0) ctx.scale(-1, 1); ctx.scale(v.s, v.s);
    ctx.fillStyle = `hsl(${(v.hue + v.t * 90) % 360},90%,60%)`; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 18, 10, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-28, -10); ctx.lineTo(-28, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(9, -2, 3.5, 0, TAU); ctx.fill(); ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.arc(10, -2, 1.6, 0, TAU); ctx.fill();
  } else {
    ctx.translate(v.x, v.y); ctx.scale(v.s, v.s);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 10 * Math.abs(Math.sin(v.t * 1.5)) + 1, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `hsl(${(v.hue + v.t * 60) % 360},80%,45%)`; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function render() {
  const d = game.drunk;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#0b3d5c'; ctx.fillRect(0, 0, W, H);
  if (game.state === 'menu') { drawMenuBackground(); return; }

  const sh = game.cam.shake;
  const hi = Math.min(1.2, game.high);
  const GC = game.gab && game.chaos;
  const z = ZOOM * (1 + Math.sin(game.t * 0.9) * 0.05 * d + Math.sin(game.t * 0.45) * 0.07 * hi) * (GC ? 1 + GC.zoom : 1);
  ctx.save();
  ctx.translate(W / 2 + rand(-sh, sh), H / 2 + rand(-sh, sh));
  ctx.rotate(-game.cam.rot - (GC ? GC.tilt + GC.spin : 0));
  ctx.scale(z, z);
  ctx.translate(-game.cam.x, -game.cam.y);

  const vw = Math.hypot(W, H) / z / 2 + 40, vh = vw;
  drawWater(game.cam.x, game.cam.y, vw, vh);
  for (const dcl of game.decals) drawDecal(dcl);
  for (const o of game.islands) if (Math.abs(o.x - game.cam.x) < vw + o.r && Math.abs(o.y - game.cam.y) < vh + o.r) drawIsland(o);
  drawPickups();
  drawSharks();
  drawSwimmers();
  // sillages d'abord
  drawParts(true);
  for (const s of game.ships) if (s.dead) drawShip(s);
  for (const s of game.ships) if (!s.dead) drawShip(s);
  for (const g of game.pigs) if (g.delay <= 0) {
    if (g.trail && Math.random() < 0.7) {
      const c = g.trail === 'fire' ? pick(['#ffb703', '#fb8500', '#e63946']) : g.trail === 'stars' ? pick(['#ffffff', '#c77dff', '#80ffdb']) : g.trail === 'gold' ? pick(['#ffd166', '#fff3b0']) : `hsl(${(game.t * 500) % 360},90%,65%)`;
      part({ k: 'spark', x: g.x, y: g.y, z: g.z, vx: rand(-20, 20), vy: rand(-20, 20), vz: 0, life: 0.45, max: 0.45, c, s: g.trail === 'fire' ? 4 : 3 });
    }
    drawPig(g.x, g.y, g.z, Math.atan2(g.vy, g.vx), g.wing, g.golden, 1, g.skin);
  }
  drawBombs();
  drawTreasure();
  if (game.gab && game.player && !game.player.dead) {
    const P = game.player, r = 70 + Math.sin(game.t * 6) * 8;
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `hsla(${(game.t * 300 + i * 120) % 360},100%,60%,0.7)`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(P.x, P.y, r + i * 12, game.t * (3 + i), game.t * (3 + i) + Math.PI * 1.3); ctx.stroke();
    }
  }
  if (game.gab) { drawCataShots(); drawGabGlasses(); }
  for (const m of game.megas) drawPig(m.x, m.y, 25, Math.atan2(m.vy, m.vx), m.wing, false, 3.6, profile.equip.pig);
  for (const b of game.bolts) {
    ctx.globalAlpha = b.life / 0.3;
    for (const [w, c] of [[9, '#a0c4ff88'], [3, '#ffffff']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round';
      ctx.beginPath(); b.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  drawParts(false);
  drawTexts();
  ctx.restore();

  // ---- nuit sans lune : seule la lanterne éclaire ----
  if (game.map && game.map.night) {
    const flick = 1 + Math.sin(game.t * 9) * 0.03 + Math.sin(game.t * 23) * 0.02;
    const g = ctx.createRadialGradient(W / 2, H / 2, 90 * ZOOM * flick, W / 2, H / 2, 330 * ZOOM * flick);
    g.addColorStop(0, 'rgba(255,200,120,0.06)'); g.addColorStop(0.5, 'rgba(5,10,25,0.55)'); g.addColorStop(1, 'rgba(2,4,12,0.9)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (game.gab && game.state === 'play') {
    const k = 0.07 + Math.max(0, Math.sin(game.t * 4)) * 0.08;
    const g = ctx.createLinearGradient(0, 0, W, H);
    for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsla(${(game.t * 120 + i * 60) % 360},100%,55%,${k})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.font = '900 18px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE; ctx.strokeText('⚡ MODE GAB ⚡', W / 2, 10 + Math.sin(game.t * 5) * 3);
    ctx.fillStyle = `hsl(${(game.t * 200) % 360},100%,65%)`; ctx.fillText('⚡ MODE GAB ⚡', W / 2, 10 + Math.sin(game.t * 5) * 3);
  }
  // ---- météo ----
  const wth = game.weather;
  if (wth && wth.kind === 'storm') {
    ctx.fillStyle = `rgba(10,20,40,${Math.min(0.38, wth.t * 0.2)})`; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#cfe0ff88'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    const wx = Math.cos(wth.wind) * 12;
    for (let i = 0; i < 90; i++) {
      const rx = (i * 97 + game.t * (300 + (i % 7) * 40) * (wx > 0 ? 1 : -1) * 0.3) % W, ry = (i * 53 + game.t * (700 + (i % 5) * 90)) % H;
      const x0 = (rx + W) % W;
      ctx.moveTo(x0, ry); ctx.lineTo(x0 + wx, ry + 18);
    }
    ctx.stroke();
    if (game.lightning > 0) { ctx.fillStyle = `rgba(230,240,255,${game.lightning * 2})`; ctx.fillRect(0, 0, W, H); }
  } else if (wth && wth.kind === 'fog') {
    const k = Math.min(1, wth.t * 0.5);
    const g = ctx.createRadialGradient(W / 2, H / 2, 160 * ZOOM, W / 2, H / 2, 420 * ZOOM);
    g.addColorStop(0, 'rgba(215,222,230,0)'); g.addColorStop(1, `rgba(215,222,230,${0.93 * k})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff'; 
    for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.08 * k; ctx.beginPath(); ctx.ellipse((i * 260 + game.t * 20) % (W + 400) - 200, H * (0.2 + i * 0.15), 220, 60, 0, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  // ---- vision d'ivrogne : on voit double ----
  if (d > 0.05) {
    const ox = Math.sin(game.t * 1.7) * 28 * d, oy = Math.cos(game.t * 1.3) * 14 * d;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = Math.min(0.45, 0.4 * d);
    ctx.drawImage(canvas, ox * DPR, oy * DPR);
    ctx.globalAlpha = 1;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // voile chaud + vignette
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, 'rgba(255,190,80,0)');
    g.addColorStop(1, `rgba(90,40,0,${Math.min(0.65, 0.55 * d)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // ---- vision planante : traînées, fumée verte et hallucinations ----
  if (hi > 0.05) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (trailCanvas.width !== canvas.width || trailCanvas.height !== canvas.height) { trailCanvas.width = canvas.width; trailCanvas.height = canvas.height; }
    ctx.globalAlpha = Math.min(0.55, 0.5 * hi);
    ctx.drawImage(trailCanvas, 0, 0);
    ctx.globalAlpha = 1;
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    trailCtx.drawImage(canvas, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, 'rgba(120,255,120,0)');
    g.addColorStop(1, `rgba(40,110,40,${Math.min(0.6, 0.5 * hi)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // nappes de fumée à l'écran
    ctx.fillStyle = '#e6ffe0';
    for (let i = 0; i < 6; i++) {
      const sx = (W * (i / 6) + game.t * (12 + i * 4)) % (W + 300) - 150, sy = H * (0.15 + 0.14 * i) + Math.sin(game.t * 0.3 + i) * 30;
      ctx.globalAlpha = 0.07 * hi;
      ctx.beginPath(); ctx.ellipse(sx, sy, 160, 50, 0, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const v of game.visions) drawVision(v, hi);
  } else if (trailCanvas.width) { trailCanvas.width = 0; }
  // filtre CSS (couleurs qui tournent, flou) mis à jour peu souvent pour les perfs
  filterT -= 1 / 60;
  if (filterT <= 0) {
    filterT = 0.12;
    const parts = [];
    if (d > 0.05 || hi > 0.05) parts.push(`saturate(${(1 + d * 0.9 + hi * 1.2).toFixed(2)})`);
    const hue = Math.sin(game.t * 0.6) * 20 * d + (hi > 0.05 ? (game.t * 25 * hi) % 360 * (hi > 0.6 ? 1 : 0) + Math.sin(game.t * 0.3) * 25 * hi : 0);
    if (Math.abs(hue) > 0.5) parts.push(`hue-rotate(${hue.toFixed(0)}deg)`);
    if (hi > 0.05) parts.push(`contrast(${(1 + hi * 0.15).toFixed(2)})`);
    if (game.gab && game.state === 'play') { const fr = game.chaos ? game.chaos.fry : 0; parts.push(`saturate(${(1.6 + fr * 2.5).toFixed(2)})`); if (fr > 0.05) parts.push(`contrast(${(1 + fr * 0.8).toFixed(2)})`); }
    if (d > 0.6) parts.push(`blur(${Math.min(0.7, (d - 0.6) * 1.2).toFixed(2)}px)`);
    const f = parts.length ? parts.join(' ') : 'none';
    if (f !== lastFilter) { canvas.style.filter = f; lastFilter = f; }
  }
  if (game.gab && game.state === 'play') drawGabChaos();
  // flash de dégâts
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(200,0,0,${game.flash * 0.6})`; ctx.fillRect(0, 0, W, H);
  }
  const p = game.player;
  if (p && !p.dead && p.hp < p.maxHp * 0.3) {
    const a = 0.25 + Math.sin(game.t * 6) * 0.12;
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.65);
    g.addColorStop(0, 'rgba(150,0,0,0)'); g.addColorStop(1, `rgba(150,0,0,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  drawOffscreenArrows();
  drawMinimap();
  drawJoystick();
}

// Fond animé du menu : cochons qui volent au-dessus de la mer
const menuPigs = Array.from({ length: 14 }, () => ({ x: rand(0, 1), y: rand(0, 1), sp: rand(0.05, 0.15), w: rand(0, TAU), s: rand(1.2, 2.6) }));
function drawMenuBackground() {
  ctx.save();
  ctx.fillStyle = '#1679a6'; ctx.fillRect(0, 0, W, H);
  game.t += 1 / 60;
  ctx.strokeStyle = '#3aa0cc'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = -40; x < W + 40; x += 70) for (let y = 0; y < H + 40; y += 70) {
    const px = x + Math.sin(game.t + y) * 10 + (y % 140 ? 35 : 0), py = y;
    ctx.moveTo(px - 12, py); ctx.quadraticCurveTo(px - 6, py - 5, px, py); ctx.quadraticCurveTo(px + 6, py + 5, px + 12, py);
  }
  ctx.stroke();
  for (const m of menuPigs) {
    m.x += m.sp / 60; m.w += 0.5;
    if (m.x > 1.1) { m.x = -0.1; m.y = rand(0, 1); }
    drawPig(m.x * W, m.y * H + Math.sin(m.w * 0.1) * 10, 30, 0, m.w, false, m.s, profile.equip.pig);
  }
  ctx.restore();
}

// ---------- HUD ----------
const hud = { hp: $('hpfill'), hpt: $('hptext'), drunk: $('drunkfill'), wave: $('wave'), score: $('score'), combo: $('combo'), rum: $('rumCount'), ammo: $('ammo'), high: $('highfill'), joints: $('weedCount'), coins: $('coinsRun'), rage: $('ragefill'), mega: $('megaBtn'), bossbar: $('bossbar'), bossname: $('bossname'), bossfill: $('bossfill') };
let hudT = 0;
// ---------- Tutoriel du premier lancement ----------
function updateTuto(dt) {
  const tu = game.tuto, el = $('tuto');
  if (!tu) { el.classList.add('hidden'); return; }
  tu.t += dt;
  const k = input.keys, steering = input.jActive || k.ArrowLeft || k.ArrowRight || k.ArrowUp || k.KeyA || k.KeyD || k.KeyW || k.KeyQ || k.KeyZ;
  if (steering) tu.moved += dt;
  if (input.fire) tu.fired = true;
  let txt = '', cls = '';
  if (tu.step === 0) { txt = '👈 Glisse ici pour diriger'; cls = 'left'; if (tu.moved > 0.8 || tu.t > 9) { tu.step = 1; tu.t = 0; } }
  else if (tu.step === 1) { txt = 'Tire avec FEU 👉'; cls = 'fire'; if (tu.fired || tu.t > 9) { tu.step = 2; tu.t = 0; } }
  else if (tu.step === 2) { txt = 'Coule les navires ennemis !'; cls = 'top'; if (tu.t > 3) { game.tuto = null; profile.tutoDone = true; saveProfile(); } }
  el.textContent = txt; el.className = 'tuto ' + cls;
}
function updateHud(dt) {
  updateTuto(dt);
  hudT -= dt; if (hudT > 0) return; hudT = 0.1;
  const p = game.player; if (!p) return;
  hud.hp.style.width = (Math.max(0, p.hp) / p.maxHp * 100).toFixed(1) + '%';
  hud.hpt.textContent = 'Coque ' + Math.max(0, Math.ceil(p.hp)) + '/' + p.maxHp;
  hud.drunk.style.width = Math.min(100, game.drunk / 1.15 * 100).toFixed(1) + '%';
  hud.high.style.width = Math.min(100, game.high / 1.2 * 100).toFixed(1) + '%';
  hud.joints.textContent = game.joints;
  hud.coins.textContent = game.coinsRun;
  hud.rage.style.width = (game.rage * 100).toFixed(0) + '%';
  hud.mega.classList.toggle('hidden', game.rage < 1);
  const boss = game.ships.find(s => s.T.boss && !s.dead);
  hud.bossbar.classList.toggle('hidden', !boss);
  if (boss) { hud.bossname.textContent = boss.T.name; hud.bossfill.style.width = (boss.hp / boss.maxHp * 100).toFixed(1) + '%'; }
  hud.wave.textContent = 'Vague ' + Math.max(1, game.wave);
  hud.score.textContent = game.score;
  hud.combo.textContent = game.combo > 1 ? ' COMBO x' + game.combo : '';
  hud.rum.textContent = game.rum;
  hud.ammo.textContent = game.golden > 0 ? '🐖 Bordées dorées : ' + game.golden : '';
  const ready = p.reloadL <= 0 || p.reloadR <= 0;
  fireBtn.classList.toggle('reloading', !ready);
}

// ---------- Écrans ----------
function showOnly(id) {
  for (const k of ['menu', 'upgrade', 'pause', 'over', 'shop', 'achievements', 'settings', 'help']) $(k).classList.toggle('hidden', k !== id);
  refreshWallet();
}
function setPause(on) {
  if (on && game.state === 'play') { game.state = 'pause'; showOnly('pause'); input.fire = false; }
  else if (!on && game.state === 'pause') { game.state = 'play'; showOnly(null); }
}
function gameOver() {
  if (game.state !== 'play' && game.state !== 'pause') return;
  game.state = 'over';
  const best = save.get('best', 0);
  const record = game.score > best;
  if (record) save.set('best', game.score);
  // si la partie a été continuée, on ne paie que ce qui a été gagné depuis
  const totalEarned = Math.round((game.coinsRun + Math.floor(game.score / 70)) * (1 + 0.05 * upLevel('loot')));
  const earned = Math.max(0, totalEarned - (game.paidCoins || 0));
  game.paidCoins = totalEarned; game.lastEarned = earned;
  profile.coins += earned;
  const lvlBefore = profile.level;
  const xpTotal = Math.floor(game.score / 8) + game.wave * 40 + game.kills * 5;
  const xp = Math.max(0, xpTotal - (game.paidXp || 0));
  game.paidXp = xpTotal;
  addXp(xp);
  saveProfile();
  checkProfileAchievements();
  const stat = (v, l) => `<div class="stat"><b>${v}</b><small>${l}</small></div>`;
  $('overText').innerHTML = (profile.name ? `<div class="full">Capitaine ${profile.name.replace(/[&<>"']/g, '')}${game.gab ? ' ⚡' : ''}</div>` : '') + stat(game.score.toLocaleString(LOCALE), 'points') + stat(game.wave, 'vague') + stat(game.kills, 'navires coulés')
    + stat('+' + earned.toLocaleString(LOCALE) + ' 🪙', 'doublons') + stat('+' + xp, 'XP')
    + (profile.level > lvlBefore ? '<div class="full" style="color:#2a9d8f">⭐ NIVEAU ' + profile.level + ' : ' + rankName(profile.level) + ' !</div>' : '')
    + (record ? '<div class="full" style="color:#d62828">🏆 NOUVEAU RECORD !</div>' : `<div class="full">Record : ${best.toLocaleString(LOCALE)}</div>`);
  // objectif suivant : le prochain objet à débloquer, pour donner envie de rejouer
  const goals = [];
  for (const tab of ['ship', 'pig', 'map']) for (const id in COSMETICS[tab]) { const it = COSMETICS[tab][id]; if (it.cost && !profile.owned[tab].includes(id)) goals.push([it.cost[0], it.name]); }
  goals.sort((a, b) => a[0] - b[0]);
  const g0 = goals.find(g => g[0] > profile.coins);
  if (goals.length && goals[0][0] <= profile.coins) $('overText').innerHTML += `<div class="full goal">🛒 ${T('Tu peux débloquer')} ${T(goals[0][1])}${LANG === 'fr' ? ' !' : '!'}</div>`;
  else if (g0) $('overText').innerHTML += `<div class="full goal">🎯 ${T('Encore')} ${(g0[0] - profile.coins).toLocaleString(LOCALE)} 🪙 ${T('pour débloquer')} ${T(g0[1])}</div>`;
  if (record) Ads.happy();
  $('tuto').className = 'hidden';
  showOnly('over');
  renderAdOffers();
}

// ---------- Offres après la mort : continuer, doubler le butin ----------
function continueCost() { return Math.round((800 + game.wave * 250) / 50) * 50; }
function adFail() { toast('📺', 'Pas de pub disponible', 'Réessaie un peu plus tard'); }
function doContinue() {
  const P = game.player;
  if (!P || game.state !== 'over') return;
  game.continued = true;
  Object.assign(P, { dead: false, hp: P.maxHp * 0.6, sinkT: 0, fire: 0, vx: 0, vy: 0, speed: 0, crew: P.T.crew, holes: [], stains: [], stun: 0 });
  game.bombs = []; if (game.cataShots) game.cataShots = [];
  game.state = 'play'; showOnly(null);
  explosion(P.x, P.y, 320, 80, 0);
  Sound.bigBoom(1); shake(12);
  announce('🏴‍☠️ DE RETOUR !', '#9be564');
}
function renderAdOffers() {
  const box = $('adOffers'); if (!box) return;
  box.innerHTML = '';
  const add = (html, cls, fn, disabled) => { const b = document.createElement('button'); b.className = cls; b.innerHTML = html; b.disabled = !!disabled; b.onclick = fn; box.appendChild(b); };
  const P = game.player;
  // une seule seconde chance par partie, et seulement si le navire a coulé
  if (P && P.dead && !game.continued) {
    if (Ads.available()) add('📺 Pub : <b>continuer la partie</b>', 'adbtn', () => Ads.rewarded(doContinue, adFail));
    const cost = continueCost();
    add('🪙 Continuer pour <b>' + cost.toLocaleString(LOCALE) + '</b>', 'coinbtn', () => {
      if (profile.coins < cost) { toast('🪙', 'Pas assez de doublons', ''); return; }
      profile.coins -= cost; saveProfile(); refreshWallet(); doContinue();
    }, profile.coins < cost);
  }
  if (!game.doubled && game.lastEarned > 0 && Ads.available()) {
    add('📺 Pub : <b>doubler le butin (+' + game.lastEarned.toLocaleString(LOCALE) + ' 🪙)</b>', 'adbtn', () => Ads.rewarded(() => {
      game.doubled = true; profile.coins += game.lastEarned; saveProfile(); refreshWallet();
      toast('💰', 'Butin doublé !', '+' + game.lastEarned.toLocaleString(LOCALE) + ' 🪙');
      renderAdOffers();
    }, adFail));
  }
  box.classList.toggle('hidden', !box.children.length);
}
function refreshAdButtons() {
  if (game.state === 'over') renderAdOffers();
  if (game.state === 'menu') renderDaily();
}
function toMenu() {
  game.state = 'menu';
  game.player = null; game.ships = []; game.drunk = 0; game.high = 0; game.visions = []; game.bombs = []; game.treasure = null;
  game.megas = []; game.weather = null; game.bolts = []; game.gab = false;
  canvas.style.filter = 'none'; lastFilter = 'none';
  $('hud').classList.add('hidden');
  document.body.classList.remove('playing');
  const best = save.get('best', 0);
  $('best').textContent = best ? '🏆 Record : ' + best : '';
  showOnly('menu');
  renderDaily();
  checkProfileAchievements();
}
let titleTaps = 0, titleT = 0;
$('title').addEventListener('pointerup', e => {
  e.preventDefault();
  const now = Date.now();
  titleTaps = now - titleT < 1000 ? titleTaps + 1 : 1; titleT = now;
  if (titleTaps >= 3 && titleTaps < 5) { $('title').classList.remove('wiggle'); void $('title').offsetWidth; $('title').classList.add('wiggle'); }
  if (titleTaps >= 5 && !STRICT) { $('cheatBox').classList.remove('hidden'); setTimeout(() => $('cheatInput').focus(), 50); titleTaps = 0; Sound.init(); Sound.oink(1); }
});
$('cheatOk').onclick = () => { if (tryCheat($('cheatInput').value)) { $('cheatInput').value = ''; $('cheatBox').classList.add('hidden'); } };
$('cheatInput').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') $('cheatOk').click(); });
$('nameInput').value = profile.name || '';
function refreshName() { $('gabHint').classList.toggle('hidden', !isGab()); $('title').classList.toggle('gabtitle', isGab()); }
$('nameInput').addEventListener('input', e => { profile.name = e.target.value.replace(/[<>]/g, '').slice(0, 16); saveProfile(); refreshName(); });
$('nameInput').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') e.target.blur(); });
refreshName();
$('playBtn').onclick = startGame;
// pub entre deux parties (jamais quand une offre « continuer » vient d'être proposée)
$('againBtn').onclick = () => { const P = game.player; if (P && P.dead && !game.continued) startGame(); else Ads.midgame(startGame); };
$('menuBtn').onclick = toMenu;
let navFrom = 'menu';
function openShop(from) { navFrom = from; showOnly('shop'); renderShop(); }
$('shopBtn').onclick = () => openShop('menu');
$('overShopBtn').onclick = () => openShop('over');
$('achBtn').onclick = () => { navFrom = 'menu'; showOnly('achievements'); renderAchievements(); };
for (const b of document.querySelectorAll('#shopTabs button')) b.onclick = () => { shopTab = b.dataset.tab; renderShop(); };
function goBack() {
  const from = navFrom; navFrom = 'menu';
  if (from === 'over') showOnly('over');
  else if (from === 'pause') showOnly('pause');
  else toMenu();
}
for (const b of document.querySelectorAll('.back')) b.onclick = goBack;
$('settingsBtn').onclick = () => { navFrom = 'menu'; showOnly('settings'); };
$('pauseSettingsBtn').onclick = () => { navFrom = 'pause'; showOnly('settings'); };
$('helpBtn').onclick = () => { navFrom = 'menu'; showOnly('help'); };
// Échap = retour sur les écrans de menu
window.addEventListener('keydown', e => {
  if (e.code !== 'Escape' && e.code !== 'Backspace') return;
  if (document.activeElement === $('cheatInput')) return;
  if (['shop', 'achievements', 'settings', 'help'].some(k => !$(k).classList.contains('hidden'))) { e.preventDefault(); goBack(); }
});

// Aperçus de la boutique : on dessine avec le moteur du jeu dans une petite toile
function drawPreview(cv, tab, id) {
  const prevCtx = ctx, pw = W, ph = H, pmap = game.map;
  const c2 = cv.getContext('2d');
  ctx = c2; W = cv.width; H = cv.height;
  try {
    if (tab === 'map') {
      game.map = MAPS[id];
      ctx.save(); drawWater(80, 55, 100, 70); ctx.restore();
      drawIsland({ x: 50, y: 60, r: 38, pts: Array.from({ length: 14 }, (_, i) => 38 * (0.9 + 0.15 * Math.sin(i * 2.3))), palms: [{ a: 0, d: 5, s: 0.6 }], skull: false });
      drawIsland({ x: 135, y: 25, r: 22, pts: Array.from({ length: 14 }, (_, i) => 22 * (0.9 + 0.12 * Math.cos(i * 1.7))), palms: [], skull: false });
    } else {
      game.map = MAPS[profile.equip.map] || MAPS.caraibes;
      ctx.fillStyle = game.map.water; ctx.fillRect(0, 0, cv.width, cv.height);
      if (tab === 'ship') {
        const sk = SHIP_SKINS[id];
        const T = Object.assign({}, SHIPS.player, { hull: sk.hull, deck: sk.deck, sail: sk.sail, flag: sk.flag, mark: sk.mark, pattern: sk.pattern });
        const fake = { T, x: 80, y: 55, a: -0.25, speed: T.speed, bob: 0, holes: [], stains: [], crew: 6, team: 0, dead: false, hitFlash: 0, hp: 1, maxHp: 1 };
        const saved = game.parts; game.parts = [];
        drawShip(fake);
        game.parts = saved;
      } else {
        drawPig(80, 60, 60, -0.3, game.t * 10, false, 2.4, id);
      }
    }
  } finally { ctx = prevCtx; W = pw; H = ph; game.map = pmap; }
}
$('resumeBtn').onclick = () => setPause(false);
$('quitBtn').onclick = () => { game.state = 'play'; gameOver(); };
// Onglet caché ou iframe du portail qui perd le focus : pause et tout le son coupé (règle des portails)
function awayOn() { setPause(true); if (Sound.ac && Sound.ac.state === 'running') { Sound.ac.suspend(); Sound.away = true; } }
function awayOff() { if (document.hidden) return; if (Sound.away && Sound.ac && !Ads.busy) Sound.ac.resume(); Sound.away = false; }
document.addEventListener('visibilitychange', () => { if (document.hidden) awayOn(); else awayOff(); });
addEventListener('blur', awayOn); addEventListener('focus', awayOff);

// ---------- Boucle ----------
let last = performance.now();
function frame(now) {
  let dt = (now - last) / 1000; last = now;
  dt = Math.min(dt, 1 / 20);
  if (game.state === 'play') {
    // planer ralentit le temps (effet « bullet time »)
    update(dt * (1 - Math.min(1, game.high) * 0.35));
    updateHud(dt);
  } else if (game.state === 'upgrade' || game.state === 'over') {
    // le monde continue de bouger doucement derrière
    game.t += dt; updateParts(dt); updateSwimmers(dt); updateSharks(dt);
  }
  render();
  // prévient le portail quand on joue / quand on ne joue plus
  const playing = game.state === 'play';
  // (on attend que le SDK soit prêt : sinon le gameplayStart de la toute première partie était perdu)
  if (Ads.ready && playing !== wasPlaying) { wasPlaying = playing; playing ? Ads.gameplayStart() : Ads.gameplayStop(); }
  requestAnimationFrame(frame);
}
let wasPlaying = false;
toMenu();
// sur un portail, la toute première visite atterrit directement en jeu
if (PORTAL && !profile.stats.games) startGame();
requestAnimationFrame(frame);

// Hors-ligne / installation sur l'écran d'accueil
if ('serviceWorker' in navigator && location.protocol === 'https:' && !PORTAL) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Accès pour les tests
window.__game = game;
$('optLang').value = LANG;
if (DONATE_URL && !PORTAL) { $('donateBtn').href = DONATE_URL; $('donateBtn').classList.remove('hidden'); }
$('optLang').onchange = e => setLang(e.target.value);
