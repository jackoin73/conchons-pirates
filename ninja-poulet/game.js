// Ninja Poulet : un poulet ninja saute de mur en mur dans une tour infinie. Un seul doigt : toucher = sauter, toucher en l'air = coup de pied.
// Pièges : pics, glace, scies, renards et renards ninjas (shurikens). En bas, la horde de renards monte.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
const PW = 360, R = 17; // largeur du puits (unités du monde), rayon du poulet
let W = 0, H = 0, DPR = 1, S = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; S = Math.min(W / (PW + 70), H / 600);
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
}
addEventListener('resize', resize); resize();

// ---------- Textes ----------
const TXT = {
  fr: {
    paused: '⏸ Pause · touche pour reprendre',
    sub: 'Saute de mur en mur, grimpe la tour, fuis les renards !', play: 'GRIMPER !', up: '🔧 Améliorer', hats: '🥷 Tenues',
    stats: (b, r) => `Record : ${b} m · Parties : ${r}`, tap: 'Touche pour sauter · en l’air = coup de pied', best: 'Record',
    upTitle: 'Améliorations', hatTitle: 'Tenues', back: 'Retour', go: 'Grimper !', max: 'MAX', wear: 'Porter', worn: 'Porté',
    res: ['Petit poussin…', 'Joli poulet !', 'Maître ninja !', 'Légende du poulailler !'],
    death: { spike: 'Embroché !', fox: 'Croqué !', star: 'Shuriken !', saw: 'Haché menu !', horde: 'Rattrapé !' },
    rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les graines', x2done: 'Graines doublées !', again: 'Rejouer', home: 'Menu',
    gift: g => `🎁 Cadeau du jour : ${g} 🌾`, giftAd: '📺 Doubler le cadeau', noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
    info: (k, c) => `Renards écrasés : ${k} · Meilleur combo : x${c}`,
    reviveT: 'Encore une plume ?', reviveTx: 'Regarde une pub pour repartir avec un bouclier.', reviveAd: '📺 Continuer', reviveNo: 'Non merci',
    fury: 'FURIE !', furySub: 'Invincible, graines x2 !', perfect: 'PARFAIT', stomp: 'ÉCRASÉ !', horde: '⚠ La horde monte !',
    pw: { shield: 'Bouclier !', rocket: 'Œuf-fusée !', magnet: 'Aimant !' }, combo: 'Combo',
    zones: ['Dojo', 'Toits du temple', 'Mer de nuages', 'Nuit étoilée', 'Espace !', 'Au-delà…'],
    more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons',
    U: { shield: ['Bouclier de plumes', 'Un bouclier de plus au départ'], start: ['Œuf-fusée de départ', 'Décolle direct de quelques étages'], magnet: ['Aimant à graines', 'Attire les graines de plus loin'], fury: ['Furie', 'La furie dure plus longtemps'], egg: ['Œufs d’or', 'Plus d’œufs bonus dans la tour'] },
    Hn: { red: 'Bandeau rouge', black: 'Ombre noire', blue: 'Bandeau bleu', samurai: 'Samouraï', pirate: 'Poulet pirate', chef: 'Chef cuistot', astro: 'Astronaute', gold: 'Poulet d’or', roast: 'Poulet rôti' },
  },
  en: {
    paused: '⏸ Paused · tap to resume',
    sub: 'Jump wall to wall, climb the tower, flee the foxes!', play: 'CLIMB!', up: '🔧 Upgrades', hats: '🥷 Outfits',
    stats: (b, r) => `Best: ${b} m · Runs: ${r}`, tap: 'Tap to jump · in the air = flying kick', best: 'Best',
    upTitle: 'Upgrades', hatTitle: 'Outfits', back: 'Back', go: 'Climb!', max: 'MAX', wear: 'Wear', worn: 'Worn',
    res: ['Tiny chick…', 'Nice chicken!', 'Ninja master!', 'Legend of the coop!'],
    death: { spike: 'Skewered!', fox: 'Eaten!', star: 'Shuriken!', saw: 'Minced!', horde: 'Caught!' },
    rec: 'NEW RECORD!', x2: '📺 Double the seeds', x2done: 'Seeds doubled!', again: 'Play again', home: 'Menu',
    gift: g => `🎁 Daily gift: ${g} 🌾`, giftAd: '📺 Double the gift', noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
    info: (k, c) => `Foxes stomped: ${k} · Best combo: x${c}`,
    reviveT: 'One more feather?', reviveTx: 'Watch an ad to keep climbing with a shield.', reviveAd: '📺 Continue', reviveNo: 'No thanks',
    fury: 'FURY!', furySub: 'Invincible, seeds x2!', perfect: 'PERFECT', stomp: 'STOMP!', horde: '⚠ The horde is rising!',
    pw: { shield: 'Shield!', rocket: 'Rocket egg!', magnet: 'Magnet!' }, combo: 'Combo',
    zones: ['Dojo', 'Temple roofs', 'Sea of clouds', 'Starry night', 'Space!', 'Beyond…'],
    more: '🐷 More pig games', moreT: 'Pig games',
    U: { shield: ['Feather shield', 'One more shield at start'], start: ['Starting rocket egg', 'Blast off a few floors'], magnet: ['Seed magnet', 'Pulls seeds from further away'], fury: ['Fury', 'Fury lasts longer'], egg: ['Golden eggs', 'More bonus eggs in the tower'] },
    Hn: { red: 'Red headband', black: 'Black shadow', blue: 'Blue headband', samurai: 'Samurai', pirate: 'Pirate chicken', chef: 'Chef', astro: 'Astronaut', gold: 'Golden chicken', roast: 'Roast chicken' },
  },
};
let LANG = 'fr';
const t = () => TXT[LANG];

const UPS = [['shield', '🛡️', 120, 3], ['start', '🚀', 100, 5], ['magnet', '🧲', 90, 5], ['fury', '🔥', 150, 5], ['egg', '🥚', 130, 5]];
const cost = (k, lv) => { const b = UPS.find(u => u[0] === k)[2]; return Math.round(b * Math.pow(2.1, lv) / 5) * 5; };
const maxLv = k => UPS.find(u => u[0] === k)[3];
const HATS = [['red', 0], ['black', 150], ['blue', 400], ['samurai', 1000], ['pirate', 2000], ['chef', 4000], ['astro', 7000], ['gold', 15000], ['roast', 25000]];
const ZONES = [0, 1000, 2500, 5000, 8000, 12000]; // hauteurs (unités ; 10 unités = 1 m)
const SKY = [['#f4d9a8', '#e8a76a'], ['#ffb27a', '#e86a5a'], ['#a8d8ff', '#e8f4ff'], ['#1a2050', '#3a3a7a'], ['#05050f', '#1a1030'], ['#2a0030', '#000010']];

let save = { coins: 0, best: 0, runs: 0, lv: { shield: 0, start: 0, magnet: 0, fury: 0, egg: 0 }, hats: ['red'], hat: 'red', gift: '', snd: true, lang: '' };
function load() { try { const s = JSON.parse(Portal.get('np_save') || 'null'); if (s) { save = Object.assign(save, s); save.lv = Object.assign({ shield: 0, start: 0, magnet: 0, fury: 0, egg: 0 }, s.lv); } } catch (e) {} }
function store() { Portal.set('np_save', JSON.stringify(save)); }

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
  hiss(dur, vol, freq, type = 'lowpass') {
    if (!this.ac) return;
    const a = this.ac, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime;
    s.buffer = this.noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t0); s.stop(t0 + dur);
  },
  jump() { this.hiss(0.12, 0.25, 3000, 'highpass'); this.tone('square', 500, 800, 0.08, 0.06); },
  stick() { this.tone('triangle', 180, 120, 0.05, 0.2); },
  kick() { this.hiss(0.18, 0.4, 1500, 'bandpass'); this.tone('sawtooth', 700, 1400, 0.12, 0.1); },
  perfect(n) { const f = 600 + Math.min(n, 15) * 60; this.tone('square', f, f * 1.5, 0.07, 0.08); },
  grain() { this.tone('square', 1200, 1600, 0.05, 0.07); },
  stomp() { this.tone('square', 300, 90, 0.15, 0.25); this.hiss(0.15, 0.4, 900); },
  cluck() { const p = 0.85 + Math.random() * 0.4; this.tone('square', 900 * p, 600 * p, 0.06, 0.12); this.tone('square', 1100 * p, 500 * p, 0.12, 0.12, 0.08); },
  hit() { this.hiss(0.5, 0.7, 1200); this.tone('sawtooth', 400, 60, 0.4, 0.25); this.cluck(); },
  shield() { this.tone('sine', 900, 300, 0.25, 0.3); this.hiss(0.2, 0.3, 4000, 'highpass'); },
  fury() { [392, 523, 659, 784, 1046].forEach((f, i) => this.tone('sawtooth', f, f * 1.02, 0.1, 0.1, i * 0.05)); },
  egg() { [659, 784, 988].forEach((f, i) => this.tone('triangle', f, f, 0.1, 0.2, i * 0.06)); },
  rocket() { this.hiss(1.6, 0.35, 600); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
};
Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };

// ---------- Jeu ----------
const GRAV = 1600, JVX = 640, JVY = 700, FURY_AT = 12;
const G = { state: 'menu', t: 0, cam: 0, ck: null, maxY: 0, grains: 0, kills: 0, combo: 0, bestCombo: 0, fury: 0, rocket: 0, shield: 0, inv: 0, magnet: 0,
  horde: -600, segs: [], foxes: [], stars: [], saws: [], items: [], parts: [], texts: [], genY: 0, spikeEnd: -999, shake: 0, revived: false, zone: 0, warn: 0, deathBy: '' };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];

function newRun() {
  Object.assign(G, { t: 0, cam: 60, maxY: 0, grains: 0, kills: 0, combo: 0, bestCombo: 0, fury: 0, rocket: 0, shield: save.lv.shield, inv: 0, magnet: 0,
    horde: -650, segs: [], foxes: [], stars: [], saws: [], items: [], parts: [], texts: [], genY: 260, spikeEnd: -999, shake: 0, revived: false, zone: 0, warn: 0, deathBy: '' });
  G.ck = { x: R, y: 0, vx: 0, vy: 0, side: 0, wall: true, dash: false, dashUsed: false, wallT: 1, rot: 0 };
  genUntil(G.cam + 1400);
}

// ---------- Génération de la tour ----------
function seedArc(y, fromSide) { // arc de graines sur la trajectoire d'un saut
  const n = 6, x0 = fromSide ? PW - R : R, dir = fromSide ? -1 : 1;
  for (let i = 1; i <= n; i++) { const tt = i / (n + 1) * 0.51; G.items.push({ ty: 'grain', x: x0 + dir * JVX * tt, y: y + JVY * tt - GRAV / 2 * tt * tt }); }
}
function seedCol(side, y0, y1) { for (let y = y0; y < y1; y += 34) G.items.push({ ty: 'grain', x: side ? PW - 40 : 40, y }); }
function genUntil(top) {
  while (G.genY < top) {
    const y = G.genY, d = Math.min(1, y / 9000), r = Math.random();
    let h = 150;
    if (y < 700) { seedArc(y, Math.random() < 0.5 ? 1 : 0); }
    else if (r < 0.27 && y - G.spikeEnd > 190) {
      const side = Math.random() < 0.5 ? 1 : 0, L = rnd(110, 160 + 100 * d);
      G.segs.push({ ty: 'spike', side, y0: y, y1: y + L }); G.spikeEnd = y + L;
      seedCol(1 - side, y + 20, y + L - 20); h = L * 0.7;
    }
    else if (r < 0.37) { const side = Math.random() < 0.5 ? 1 : 0, L = rnd(200, 320); if (!G.segs.some(s => s.side === side && s.y1 > y && s.y0 < y + L)) G.segs.push({ ty: 'ice', side, y0: y, y1: y + L }); h = 110; }
    else if (r < 0.56) { const ninja = d > 0.06 && Math.random() < 0.25 + d * 0.4; G.foxes.push({ x: 0, side: Math.random() < 0.5 ? 1 : 0, y0: y + 40, y: y + 40, amp: rnd(0, 30 + 40 * d), sp: rnd(1, 2.5), ph: rnd(0, 6), ninja, cd: rnd(0.6, 1.6), dead: false }); seedArc(y - 40, Math.random() < 0.5 ? 1 : 0); }
    else if (r < 0.68 && d > 0.05) { G.saws.push({ x: PW / 2, y: y + 60, amp: rnd(40, 100 + 30 * d), sp: rnd(1.2, 2.2 + d), ph: rnd(0, 6), rot: 0, dead: false }); h = 190; }
    else if (r < 0.74 + save.lv.egg * 0.015) { G.items.push({ ty: 'egg', x: PW / 2 + rnd(-60, 60), y: y + 60 }); }
    else { seedArc(y, Math.random() < 0.5 ? 1 : 0); }
    G.genY = y + h * (1.15 - 0.3 * d) + rnd(50, 110);
  }
}
const segAt = (side, y, ty) => G.segs.find(s => s.side === side && s.ty === ty && y > s.y0 - 6 && y < s.y1 + 6);

// ---------- Effets ----------
function fx(x, y, n, col, sp = 300, life = 0.8, sz = 4, g = 1, feather = false) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * rnd(0.6, 1.4), g, feather, rot: rnd(0, 6), vr: rnd(-8, 8) }); }
}
function ftext(x, y, txt, col = '#fff') { G.texts.push({ x, y, txt, col, life: 0.9 }); }
function banner(txt, sub) {
  const b = $('#banner'); b.textContent = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.add('hide'), 1300);
}

// ---------- Actions ----------
function addCombo(n = 1) {
  G.combo += n; G.bestCombo = Math.max(G.bestCombo, G.combo);
  if (G.combo >= FURY_AT && G.fury <= 0) { G.fury = 4 + save.lv.fury; G.combo = 0; Snd.fury(); banner(t().fury, t().furySub); G.shake = 10; Portal.happy(); }
}
function jump(auto) {
  if (G.state !== 'run') return;
  const c = G.ck;
  if (G.rocket > 0) return;
  if (c.wall) {
    if (!auto && c.wallT < 0.2 && G.t > 0.5) { addCombo(); Snd.perfect(G.combo); if (G.combo > 2) ftext(c.x, c.y + 30, t().perfect + ' x' + G.combo, '#ffcf3f'); }
    c.wall = false; c.vx = c.side ? -JVX : JVX; c.vy = G.fury > 0 ? 820 : JVY; Snd.jump();
    fx(c.x, c.y, 6, '#fff', 140, 0.5, 3, 0.3, true);
  } else if (!c.dashUsed) {
    c.dashUsed = true; c.dash = true; c.vx = Math.sign(c.vx || 1) * 1500; c.vy = Math.max(c.vy, 120); Snd.kick();
  }
}
function attach(side) {
  const c = G.ck;
  c.x = side ? PW - R : R; c.side = side; c.wall = true; c.vx = 0; c.vy = 0; c.wallT = 0; c.dash = false; c.dashUsed = false;
  Snd.stick(); fx(c.x, c.y, 5, '#c8a070', 100, 0.3, 3);
  if (segAt(side, c.y, 'spike')) hurt('spike');
}
function hurt(kind) {
  const c = G.ck;
  if (G.fury > 0 || G.rocket > 0) { if (kind === 'spike' && c.wall) jump(true); return; }
  if (G.inv > 0) { if (kind === 'spike' && c.wall) jump(true); return; }
  if (G.shield > 0) {
    G.shield--; G.inv = 1.2; G.shake = 12; Snd.shield(); fx(c.x, c.y, 16, '#8ad0ff', 300, 0.6, 4, 0.2);
    if (kind === 'horde') G.horde = c.y - 400;
    if (kind === 'spike' && c.wall) jump(true);
    return;
  }
  die(kind);
}
function die(kind) {
  const c = G.ck; G.deathBy = kind; G.shake = 22; Snd.hit();
  fx(c.x, c.y, 40, '#fff', 520, 1.6, 6, 0.25, true); fx(c.x, c.y, 18, '#e8303a', 420, 0.8, 4, 1);
  G.state = 'dead'; G.deadT = 0.9; Portal.gameplayStop();
}
function killFox(f, stomp) {
  f.dead = true; G.kills++; addCombo(2); G.grains += 3 * (G.fury > 0 ? 2 : 1); Snd.stomp(); G.shake = 8;
  fx(f.x, f.y, 22, '#ff8a2a', 380, 0.9, 5, 1); fx(f.x, f.y, 10, '#e8303a', 300, 0.7, 4, 1);
  ftext(f.x, f.y + 30, stomp ? t().stomp : '+3 🌾', '#ff8a2a');
  if (stomp) { const c = G.ck; c.vy = 560; c.dashUsed = false; }
}
function powerUp() {
  const c = G.ck, k = pick(['shield', 'rocket', 'rocket', 'magnet']);
  Snd.egg(); fx(c.x, c.y, 20, '#ffd23f', 300, 0.7, 4, 0.3); banner(t().pw[k]);
  if (k === 'shield') G.shield = Math.min(5, G.shield + 1);
  if (k === 'rocket') { G.rocket = 2; Snd.rocket(); }
  if (k === 'magnet') G.magnet = 8;
}

// ---------- Simulation ----------
function step(dt) {
  const c = G.ck; G.t += dt;
  if (G.inv > 0) G.inv -= dt;
  if (G.magnet > 0) G.magnet -= dt;
  if (G.fury > 0) { G.fury -= dt; if (G.fury <= 0) G.inv = 1; }
  if (G.rocket > 0) {
    G.rocket -= dt; c.wall = false; c.vy = 950; c.y += c.vy * dt; c.x += (PW / 2 - c.x) * Math.min(1, dt * 4); c.vx = 0;
    fx(c.x, c.y - 30, 2, pick(['#ffcf3f', '#ff7a2a', '#e8303a']), 120, 0.4, 5, -0.3);
    if (G.rocket <= 0) { c.vx = Math.random() < 0.5 ? -JVX : JVX; c.vy = 250; c.dashUsed = false; G.inv = 1.2; }
  } else if (c.wall) {
    c.wallT += dt;
    const ice = segAt(c.side, c.y, 'ice');
    c.y -= (ice ? 300 : 60 + Math.min(90, c.wallT * 50)) * dt;
    if (ice && Math.random() < 0.3) fx(c.x, c.y - 10, 1, '#dff4ff', 60, 0.3, 3, 0);
    if (c.wallT > 0.5 && G.combo > 0) G.combo = 0;
    if (segAt(c.side, c.y, 'spike')) hurt('spike');
  } else {
    c.vy -= GRAV * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += dt * (c.dash ? 20 : 6) * Math.sign(c.vx);
    if (c.dash) fx(c.x, c.y, 1, '#ffffffaa', 40, 0.25, 5, 0);
    if (c.x <= R) attach(0); else if (c.x >= PW - R) attach(1);
  }
  if (G.state !== 'run') return;
  const strong = c.dash || G.fury > 0 || G.rocket > 0;
  // renards
  const d = Math.min(1, c.y / 9000);
  for (const f of G.foxes) {
    if (f.dead) continue;
    f.y = f.y0 + Math.sin(G.t * f.sp + f.ph) * f.amp; f.x = f.side ? PW - 22 : 22;
    if (Math.hypot(f.x - c.x, f.y - c.y) < R + 18) {
      if (strong) killFox(f, false);
      else if (!c.wall && c.vy < 0 && c.y > f.y + 6) killFox(f, true);
      else { hurt('fox'); if (G.state !== 'run') return; }
    }
    if (f.ninja) {
      f.cd -= dt;
      if (f.cd <= 0 && Math.abs(f.y - c.y) < 420 && f.y > G.cam - 320) { f.cd = 2.4 - d; G.stars.push({ x: f.x + (f.side ? -20 : 20), y: f.y + 4, vx: f.side ? -280 : 280, rot: 0, dead: false }); }
    }
  }
  for (const s of G.stars) {
    if (s.dead) continue;
    s.x += s.vx * dt; s.rot += dt * 14; if (s.x < -30 || s.x > PW + 30) s.dead = true;
    if (Math.hypot(s.x - c.x, s.y - c.y) < R + 8) { if (strong) { s.dead = true; fx(s.x, s.y, 8, '#ccc', 200, 0.4, 3); } else { s.dead = true; hurt('star'); if (G.state !== 'run') return; } }
  }
  for (const w of G.saws) {
    if (w.dead) continue;
    w.x = PW / 2 + Math.sin(G.t * w.sp + w.ph) * w.amp; w.rot += dt * 12;
    if (Math.hypot(w.x - c.x, w.y - c.y) < R + 22) {
      if (G.fury > 0 || G.rocket > 0) { w.dead = true; fx(w.x, w.y, 20, '#bbb', 400, 0.8, 5); Snd.stomp(); G.grains += 5; ftext(w.x, w.y, '+5 🌾'); }
      else { hurt('saw'); if (G.state !== 'run') return; }
    }
  }
  // objets
  const mag = G.magnet > 0 ? 260 : 34 + save.lv.magnet * 24;
  for (const it of G.items) {
    if (it.dead) continue;
    const dx = it.x - c.x, dy = it.y - c.y, dd = Math.hypot(dx, dy);
    if (it.ty === 'grain' && dd < mag && dd > 20) { it.x -= dx / dd * 700 * dt; it.y -= dy / dd * 700 * dt; }
    if (dd < R + 12) {
      it.dead = true;
      if (it.ty === 'grain') { G.grains += G.fury > 0 ? 2 : 1; Snd.grain(); fx(it.x, it.y, 4, '#ffd23f', 100, 0.3, 2.5, 0); }
      else powerUp();
    }
  }
  // la horde monte
  G.horde += (55 + Math.min(150, G.maxY / 55)) * dt;
  G.horde = Math.max(G.horde, c.y - 760);
  const gapH = c.y - G.horde;
  G.warn = gapH < 260 ? 1 - gapH / 260 : 0;
  if (c.y < G.horde + 40) { hurt('horde'); if (G.state !== 'run') return; }
  // hauteur, zones
  if (c.y > G.maxY) G.maxY = c.y;
  const z = ZONES.filter(v => G.maxY >= v).length - 1;
  if (z > G.zone) { G.zone = z; banner(t().zones[z], Math.round(ZONES[z] / 10) + ' m'); Snd.egg(); }
  // caméra et nettoyage
  G.cam += (c.y + 60 - G.cam) * Math.min(1, dt * 5);
  genUntil(G.cam + 1400);
  const lo = Math.min(G.cam, G.horde) - 700;
  G.segs = G.segs.filter(s => s.y1 > lo); G.foxes = G.foxes.filter(f => !f.dead && f.y0 > lo); G.stars = G.stars.filter(s => !s.dead);
  G.saws = G.saws.filter(w => !w.dead && w.y > lo); G.items = G.items.filter(i => !i.dead && i.y > lo);
}

// ---------- Rendu ----------
const SX = x => W / 2 + (x - PW / 2) * S, SY = y => H * 0.62 - (y - G.cam) * S;
const lerpC = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)); const A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; };
function skyCols() {
  const y = Math.max(0, G.cam); let z = ZONES.filter(v => y >= v).length - 1; z = Math.min(z, SKY.length - 1);
  if (z >= SKY.length - 1) return SKY[z];
  const k = Math.min(1, Math.max(0, (y - ZONES[z]) / (ZONES[z + 1] - ZONES[z]) * 3 - 2)); // transition sur le dernier tiers
  return [lerpC(SKY[z][0], SKY[z + 1][0], k), lerpC(SKY[z][1], SKY[z + 1][1], k)];
}
function drawChicken(x, y, sc, flip, rot) {
  const c = G.ck, h = save.hat, ol = '#4a2a14';
  cx.save(); cx.translate(x, y); cx.scale(sc * flip, sc); cx.rotate(rot);
  if (G.fury > 0) { for (let i = 0; i < 3; i++) { cx.fillStyle = ['#ff3a1a88', '#ff8a2a88', '#ffcf3f88'][i]; cx.beginPath(); cx.arc(Math.sin(G.t * 20 + i) * 3, -i * 4 + Math.cos(G.t * 17 + i) * 3, 30 - i * 6, 0, 6.283); cx.fill(); } }
  const body = h === 'gold' ? '#ffd23f' : h === 'roast' ? '#c8742a' : h === 'black' ? '#3a3a4a' : '#fff';
  cx.lineWidth = 2.5; cx.strokeStyle = ol; cx.lineJoin = 'round';
  // pattes
  cx.strokeStyle = '#e8a020'; cx.lineWidth = 3;
  const lk = c && c.wall ? 0 : Math.sin(G.t * 20) * 4;
  cx.beginPath(); cx.moveTo(-5, 10); cx.lineTo(-7 + lk, 20); cx.moveTo(5, 10); cx.lineTo(7 - lk, 20); cx.stroke();
  cx.strokeStyle = ol; cx.lineWidth = 2.5;
  // queue
  cx.fillStyle = body; cx.beginPath(); cx.moveTo(-14, -2); cx.lineTo(-24, -12); cx.lineTo(-20, 0); cx.lineTo(-25, 4); cx.lineTo(-14, 6); cx.closePath(); cx.fill(); cx.stroke();
  // corps
  cx.fillStyle = body; cx.beginPath(); cx.ellipse(0, 0, 17, 15, 0, 0, 6.283); cx.fill(); cx.stroke();
  if (h === 'roast') { cx.strokeStyle = '#8a4a1a'; cx.beginPath(); cx.moveTo(-8, 4); cx.lineTo(6, 8); cx.moveTo(-6, -2); cx.lineTo(8, 2); cx.stroke(); cx.strokeStyle = ol; }
  // aile
  const fl = c && !c.wall ? Math.sin(G.t * 30) * 0.6 : 0.2;
  cx.save(); cx.translate(-2, 2); cx.rotate(-0.3 - fl); cx.fillStyle = h === 'gold' ? '#f0b010' : h === 'black' ? '#2a2a34' : '#f0ece4'; cx.beginPath(); cx.ellipse(-6, 0, 10, 6, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.restore();
  // crête, bec, barbillon
  if (h !== 'samurai' && h !== 'astro' && h !== 'chef' && h !== 'pirate') { cx.fillStyle = '#e8303a'; cx.beginPath(); cx.arc(2, -16, 4, 0, 6.283); cx.arc(7, -17, 4, 0, 6.283); cx.arc(-3, -14, 3.5, 0, 6.283); cx.fill(); cx.stroke(); }
  cx.fillStyle = '#ffb020'; cx.beginPath(); cx.moveTo(14, -6); cx.lineTo(24, -3); cx.lineTo(14, 0); cx.closePath(); cx.fill(); cx.stroke();
  cx.fillStyle = '#e8303a'; cx.beginPath(); cx.ellipse(15, 3, 3, 4, 0, 0, 6.283); cx.fill(); cx.stroke();
  // œil
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(8, -7, 4.5, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = ol; cx.beginPath(); cx.arc(9.5, -7, 2, 0, 6.283); cx.fill();
  // tenue
  const band = { red: '#e8303a', black: '#111', blue: '#2a7ae8', gold: '#e8303a', roast: '#fff', samurai: '#e8303a' }[h];
  if (band) {
    cx.fillStyle = band; cx.beginPath(); cx.rect(-15, -12, 30, 6); cx.fill(); cx.stroke();
    const wv = Math.sin(G.t * 18) * 4;
    cx.beginPath(); cx.moveTo(-14, -10); cx.quadraticCurveTo(-24, -12 + wv, -32, -6 + wv); cx.lineTo(-30, -2 + wv); cx.quadraticCurveTo(-22, -6, -14, -7); cx.fill(); cx.stroke();
    cx.beginPath(); cx.moveTo(-14, -9); cx.quadraticCurveTo(-22, -4 - wv, -30, 2 - wv); cx.lineTo(-27, 5 - wv); cx.quadraticCurveTo(-20, -2, -14, -6); cx.fill(); cx.stroke();
  }
  if (h === 'black') { cx.fillStyle = '#111'; cx.fillRect(2, -11, 14, 8); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(9, -7, 2.5, 0, 6.283); cx.fill(); }
  if (h === 'samurai') { cx.fillStyle = '#5a4a8a'; cx.beginPath(); cx.arc(0, -10, 14, 3.14, 6.283); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.moveTo(-4, -22); cx.lineTo(-14, -34); cx.lineTo(0, -24); cx.lineTo(14, -34); cx.lineTo(4, -22); cx.fill(); cx.stroke(); }
  if (h === 'pirate') { cx.fillStyle = '#222'; cx.beginPath(); cx.moveTo(-18, -12); cx.quadraticCurveTo(0, -40, 18, -12); cx.quadraticCurveTo(0, -18, -18, -12); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, -21, 3, 0, 6.283); cx.fill(); }
  if (h === 'chef') { cx.fillStyle = '#fff'; cx.beginPath(); cx.rect(-9, -22, 18, 9); cx.fill(); cx.stroke(); cx.beginPath(); cx.arc(-6, -26, 6, 0, 6.283); cx.arc(6, -26, 6, 0, 6.283); cx.arc(0, -30, 6, 0, 6.283); cx.fill(); cx.stroke(); }
  if (h === 'astro') { cx.fillStyle = '#bfe8ff55'; cx.beginPath(); cx.arc(4, -4, 22, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#ffffff99'; cx.beginPath(); cx.arc(12, -14, 4, 0, 6.283); cx.fill(); }
  cx.restore();
  if (c && G.shield > 0 && G.state === 'run') { cx.strokeStyle = '#8ad0ffcc'; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, 28 * sc + Math.sin(G.t * 6) * 2, 0, 6.283); cx.stroke(); cx.fillStyle = '#8ad0ff22'; cx.fill(); }
}
function drawFox(f) {
  const sx = SX(f.x), sy = SY(f.y), ol = '#4a2a14', fl = f.side ? -1 : 1;
  cx.save(); cx.translate(sx, sy); cx.scale(S * fl, S); cx.lineWidth = 2.5; cx.strokeStyle = ol;
  // queue
  cx.fillStyle = '#ff8a2a'; cx.beginPath(); cx.ellipse(-8, 22, 7, 16, 0.4 + Math.sin(G.t * 4 + f.ph) * 0.3, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(-12, 34, 4, 0, 6.283); cx.fill();
  // corps
  cx.fillStyle = '#ff8a2a'; cx.beginPath(); cx.ellipse(0, 8, 11, 16, 0, 0, 6.283); cx.fill(); cx.stroke();
  // tête
  cx.beginPath(); cx.moveTo(-14, -10); cx.lineTo(-12, -28); cx.lineTo(-3, -16); cx.lineTo(5, -16); cx.lineTo(13, -28); cx.lineTo(15, -10); cx.quadraticCurveTo(22, -4, 26, -6); cx.quadraticCurveTo(18, 6, 0, 4); cx.quadraticCurveTo(-14, 2, -14, -10); cx.fill(); cx.stroke();
  cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(4, -2); cx.quadraticCurveTo(18, -2, 25, -6); cx.quadraticCurveTo(16, 4, 2, 3); cx.fill();
  cx.fillStyle = '#222'; cx.beginPath(); cx.arc(25, -6, 2.6, 0, 6.283); cx.fill();
  if (f.ninja) { cx.fillStyle = '#222'; cx.fillRect(-12, -13, 26, 7); cx.beginPath(); cx.moveTo(-12, -11); cx.lineTo(-24, -16 + Math.sin(G.t * 12) * 3); cx.lineTo(-22, -8); cx.fill(); }
  cx.fillStyle = f.ninja ? '#fff' : '#222'; cx.beginPath(); cx.ellipse(6, -10, 2.2, 3, 0, 0, 6.283); cx.fill();
  cx.strokeStyle = '#222'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(1, -15); cx.lineTo(9, -13); cx.stroke();
  cx.restore();
}
function drawStar(x, y, rot, s) {
  cx.save(); cx.translate(x, y); cx.rotate(rot); cx.scale(s, s); cx.fillStyle = '#9aa4b0'; cx.strokeStyle = '#2a2a34'; cx.lineWidth = 2;
  cx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? 4 : 12; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } cx.closePath(); cx.fill(); cx.stroke();
  cx.fillStyle = '#2a2a34'; cx.beginPath(); cx.arc(0, 0, 2.5, 0, 6.283); cx.fill(); cx.restore();
}
function drawSaw(w) {
  const sx = SX(w.x), sy = SY(w.y);
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3 * S; cx.beginPath(); cx.moveTo(SX(PW / 2 - w.amp - 26), sy); cx.lineTo(SX(PW / 2 + w.amp + 26), sy); cx.stroke();
  cx.save(); cx.translate(sx, sy); cx.rotate(w.rot); cx.scale(S, S); cx.fillStyle = '#c8ced8'; cx.strokeStyle = '#2a2a34'; cx.lineWidth = 2.5;
  cx.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, rr = i % 2 ? 18 : 24; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } cx.closePath(); cx.fill(); cx.stroke();
  cx.fillStyle = '#e8303a'; cx.beginPath(); cx.arc(0, 0, 6, 0, 6.283); cx.fill(); cx.stroke(); cx.restore();
}
function world() {
  const [c1, c2] = skyCols(), x0 = SX(0), x1 = SX(PW), y = G.cam;
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c2); g.addColorStop(1, c1); cx.fillStyle = g; cx.fillRect(-60, -60, W + 120, H + 120);
  // décor lointain selon la zone
  const z = G.zone;
  if (G.cam > 4000) { cx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const sx = (i * 137) % (W + 20), sy = ((i * 89 + G.cam * 0.08 * S) % (H + 20)); cx.globalAlpha = Math.min(1, (G.cam - 4000) / 2000) * (0.4 + (i % 3) * 0.2); cx.fillRect(sx, sy, 2, 2); } cx.globalAlpha = 1; }
  if (G.cam > 7500) { cx.fillStyle = '#ff8a2a'; cx.beginPath(); cx.arc(W * 0.82, SY(G.cam + 200) - ((G.cam * 0.05) % 600) + 300, 40 * S, 0, 6.283); cx.fill(); }
  if (G.cam > 1500 && G.cam < 6000) { cx.fillStyle = '#ffffff88'; for (let i = 0; i < 8; i++) { const sx = (i * 211 + G.t * 8) % (W + 200) - 100, sy = ((i * 173 + G.cam * 0.3 * S) % (H + 160)) - 80; cx.beginPath(); cx.ellipse(sx, sy, 70 * S, 22 * S, 0, 0, 6.283); cx.fill(); } }
  // intérieur du puits : lanternes et poutres (parallaxe)
  cx.save(); cx.beginPath(); cx.rect(x0, -10, x1 - x0, H + 20); cx.clip();
  if (G.cam < 3000) {
    cx.globalAlpha = Math.max(0, 1 - G.cam / 3000);
    cx.fillStyle = '#fff4dd55'; for (let k = Math.floor((y * 0.5 - 600) / 240); k < (y * 0.5 + 600) / 240; k++) { const yy = H * 0.62 - (k * 240 - y * 0.5) * S; cx.fillRect(x0, yy, x1 - x0, 6 * S); for (const xx of [0.25, 0.5, 0.75]) cx.fillRect(x0 + (x1 - x0) * xx - 2 * S, yy, 4 * S, 240 * S); }
    for (let k = Math.floor((y * 0.7 - 700) / 330); k < (y * 0.7 + 700) / 330; k++) { const yy = H * 0.62 - (k * 330 - y * 0.7) * S, xx = x0 + (x1 - x0) * (k % 2 ? 0.3 : 0.7); cx.fillStyle = '#e8303a'; cx.beginPath(); cx.ellipse(xx, yy, 12 * S, 16 * S, 0, 0, 6.283); cx.fill(); cx.fillStyle = '#ffcf3f55'; cx.beginPath(); cx.arc(xx, yy, 30 * S, 0, 6.283); cx.fill(); }
    cx.globalAlpha = 1;
  }
  cx.restore();
  // murs
  const wallCol = G.cam > 8000 ? ['#5a5a7a', '#3a3a5a'] : G.cam > 2500 ? ['#b0a090', '#8a7a6a'] : ['#8a5a2a', '#6a4018'];
  for (const [a, b] of [[-10, x0], [x1, W + 10]]) {
    cx.fillStyle = wallCol[0]; cx.fillRect(a, -10, b - a, H + 20);
    cx.strokeStyle = wallCol[1]; cx.lineWidth = 3; const step = 60 * S, off = ((G.cam * S) % step + step) % step;
    for (let yy = off - step; yy < H + step; yy += step) { cx.beginPath(); cx.moveTo(a, yy); cx.lineTo(b, yy); cx.stroke(); }
  }
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(x0, -10); cx.lineTo(x0, H + 10); cx.moveTo(x1, -10); cx.lineTo(x1, H + 10); cx.stroke();
  // segments spéciaux
  for (const s of G.segs) {
    const ya = SY(s.y1), yb = SY(s.y0); if (yb < -20 || ya > H + 20) continue;
    const wx = s.side ? x1 : x0, dir = s.side ? -1 : 1;
    if (s.ty === 'ice') { cx.fillStyle = '#bfe8ffdd'; cx.fillRect(s.side ? x1 - 7 * S : x0 - 2, ya, 9 * S, yb - ya); cx.fillStyle = '#fff'; for (let yy = ya + 8; yy < yb - 8; yy += 30 * S) cx.fillRect(s.side ? x1 - 5 * S : x0 + 1 * S, yy, 2 * S, 12 * S); }
    else { cx.fillStyle = '#c8ced8'; cx.strokeStyle = '#2a2a34'; cx.lineWidth = 2; const n = Math.max(2, Math.round((yb - ya) / (16 * S))), hh = (yb - ya) / n;
      cx.beginPath(); for (let i = 0; i < n; i++) { cx.moveTo(wx, ya + i * hh); cx.lineTo(wx + dir * 16 * S, ya + (i + 0.5) * hh); cx.lineTo(wx, ya + (i + 1) * hh); } cx.fill(); cx.stroke();
      cx.fillStyle = '#e8303a'; for (let i = 0; i < n; i += 3) { cx.beginPath(); cx.arc(wx + dir * 13 * S, ya + (i + 0.5) * hh, 2 * S, 0, 6.283); cx.fill(); } }
  }
  // objets
  for (const it of G.items) {
    const sx = SX(it.x), sy = SY(it.y); if (sy < -30 || sy > H + 30) continue;
    cx.save(); cx.translate(sx, sy); cx.scale(S, S); cx.lineWidth = 2; cx.strokeStyle = '#4a2a14';
    if (it.ty === 'grain') { cx.rotate(Math.sin(G.t * 3 + it.y) * 0.4); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(0, 0, 5, 8, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#fff8'; cx.fillRect(-1.5, -5, 2, 4); }
    else { const b = Math.sin(G.t * 4) * 3; cx.fillStyle = '#ffd23f44'; cx.beginPath(); cx.arc(0, b, 24, 0, 6.283); cx.fill(); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(0, b, 12, 15, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(-4, b - 5, 3, 5, -0.4, 0, 6.283); cx.fill(); }
    cx.restore();
  }
  for (const w of G.saws) { const sy = SY(w.y); if (sy > -40 && sy < H + 40) drawSaw(w); }
  for (const f of G.foxes) { const sy = SY(f.y); if (!f.dead && sy > -60 && sy < H + 60) drawFox(f); }
  for (const s of G.stars) if (!s.dead) drawStar(SX(s.x), SY(s.y), s.rot, S);
  // poulet
  const c = G.ck;
  if (c && G.state !== 'dead' && G.state !== 'revive' && G.state !== 'result') {
    const blink = G.inv > 0 && G.fury <= 0 && Math.floor(G.t * 12) % 2;
    if (G.rocket > 0) { cx.save(); cx.translate(SX(c.x), SY(c.y - 26)); cx.scale(S, S); cx.fillStyle = '#ffd23f'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(0, 0, 14, 18, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = pick(['#ff7a2a', '#ffcf3f', '#e8303a']); cx.beginPath(); cx.moveTo(-8, 14); cx.lineTo(0, 40 + Math.random() * 20); cx.lineTo(8, 14); cx.fill(); cx.restore(); }
    const flip = c.wall ? (c.side ? -1 : 1) : (c.vx < 0 ? -1 : 1);
    const rot = c.wall ? (c.side ? 0.15 : -0.15) * -1 : G.rocket > 0 ? -1.4 : c.dash ? 0 : Math.max(-0.6, Math.min(0.6, -c.vy / 1400));
    if (!blink) drawChicken(SX(c.x), SY(c.y), S * 1.05, flip, rot);
  }
  // particules
  for (const q of G.parts) {
    cx.globalAlpha = Math.max(0, Math.min(1, q.life / q.max * 1.5)); cx.fillStyle = q.col;
    const sx = SX(q.x), sy = SY(q.y);
    if (q.feather) { cx.save(); cx.translate(sx, sy); cx.rotate(q.rot); cx.beginPath(); cx.ellipse(0, 0, q.sz * 1.8 * S, q.sz * 0.6 * S, 0, 0, 6.283); cx.fill(); cx.strokeStyle = '#4a2a1455'; cx.lineWidth = 1; cx.stroke(); cx.restore(); }
    else cx.fillRect(sx - q.sz * S, sy - q.sz * S, q.sz * 2 * S, q.sz * 2 * S);
  }
  cx.globalAlpha = 1;
  // textes flottants
  cx.textAlign = 'center'; cx.font = `${Math.round(20 * S)}px 'Lilita One', cursive`; cx.lineWidth = 4; cx.strokeStyle = '#4a2a14';
  for (const tx of G.texts) { cx.globalAlpha = Math.min(1, tx.life * 2); const sx = Math.max(60, Math.min(W - 60, SX(tx.x))); cx.strokeText(tx.txt, sx, SY(tx.y)); cx.fillStyle = tx.col; cx.fillText(tx.txt, sx, SY(tx.y)); }
  cx.globalAlpha = 1;
  // la horde de renards
  const hy = SY(G.horde);
  if (hy < H + 80) {
    const gg = cx.createLinearGradient(0, hy - 60, 0, hy + 140); gg.addColorStop(0, '#ff3a1a00'); gg.addColorStop(0.4, '#ff3a1a66'); gg.addColorStop(1, '#3a0a0aee');
    cx.fillStyle = gg; cx.fillRect(-10, hy - 60, W + 20, H - hy + 80);
    for (let i = -1; i < W / (34 * S) + 1; i++) {
      const fx0 = i * 34 * S + ((G.t * 20) % (34 * S)), fy = hy + 18 * S + Math.sin(G.t * 9 + i * 1.7) * 6 * S;
      cx.fillStyle = '#ff8a2a'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 2;
      cx.beginPath(); cx.moveTo(fx0 - 14 * S, fy); cx.lineTo(fx0 - 12 * S, fy - 20 * S); cx.lineTo(fx0 - 3 * S, fy - 9 * S); cx.lineTo(fx0 + 3 * S, fy - 9 * S); cx.lineTo(fx0 + 12 * S, fy - 20 * S); cx.lineTo(fx0 + 14 * S, fy); cx.lineTo(fx0, fy + 12 * S); cx.closePath(); cx.fill(); cx.stroke();
      cx.fillStyle = '#ffef5a'; cx.fillRect(fx0 - 7 * S, fy - 4 * S, 4 * S, 3 * S); cx.fillRect(fx0 + 3 * S, fy - 4 * S, 4 * S, 3 * S);
      if (i % 3 === 0) { cx.fillStyle = '#6a4018'; cx.fillRect(fx0 + 14 * S, fy - 30 * S, 3 * S, 30 * S); cx.fillStyle = pick(['#ff7a2a', '#ffcf3f']); cx.beginPath(); cx.ellipse(fx0 + 15.5 * S, fy - 36 * S, 5 * S, 9 * S, 0, 0, 6.283); cx.fill(); }
    }
  }
  if (G.warn > 0 && G.state === 'run') { cx.fillStyle = `rgba(232,48,58,${G.warn * 0.35 * (0.6 + 0.4 * Math.sin(G.t * 14))})`; cx.fillRect(0, 0, W, H); }
}
function render() {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (G.shake > 0) cx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  world();
}

// ---------- HUD ----------
function hudUpdate() {
  const m = Math.floor(G.maxY / 10);
  $('#hM').textContent = m + ' m'; $('#hGrains').textContent = G.grains;
  $('#shields').textContent = '🛡️'.repeat(G.shield);
  const cb = $('#combo');
  if (G.fury > 0) { cb.classList.add('fury'); $('#hCombo').textContent = t().fury + ' ' + Math.ceil(G.fury); }
  else { cb.classList.remove('fury'); cb.querySelector('i').style.width = (G.combo / FURY_AT * 100) + '%'; $('#hCombo').textContent = t().combo + ' x' + G.combo; }
  if (G.warn > 0.3 && !hudUpdate.w) { hint(t().horde); hudUpdate.w = 1; setTimeout(() => { hint(''); hudUpdate.w = 0; }, 1500); }
}

// ---------- Boucle ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (paused) { render(); requestAnimationFrame(loop); return; } // pause : rien n'avance
  if (G.state === 'run') { for (let i = 0; i < 3; i++) { if (G.state !== 'run') break; step(dt / 3); } hudUpdate(); }
  else {
    G.t += dt;
    if (G.state === 'menu') { G.ck.y = Math.sin(G.t * 2) * 4; G.cam = 60; }
    if (G.state === 'dead') { G.deadT -= dt; if (G.deadT <= 0) afterDeath(); }
  }
  for (const q of G.parts) { q.life -= dt; q.vy -= GRAV * 0.5 * q.g * dt; if (q.feather) { q.vx *= 0.97; q.vy = Math.max(q.vy, -90); q.rot += q.vr * dt; } q.x += q.vx * dt; q.y += q.vy * dt; }
  G.parts = G.parts.filter(q => q.life > 0); if (G.parts.length > 500) G.parts.splice(0, G.parts.length - 500);
  for (const tx of G.texts) { tx.life -= dt; tx.y += 60 * dt; } G.texts = G.texts.filter(x => x.life > 0);
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 40);
  render();
  requestAnimationFrame(loop);
}

// ---------- Écrans ----------
const PANELS = ['#menu', '#shop', '#revive', '#result', '#more'];
const show = id => { for (const s of PANELS) $(s).classList.toggle('hide', s !== id); const play = !id || id === '#revive'; $('#hud').classList.toggle('hide', !play); $('#combo').classList.toggle('hide', !play); };
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const giftAmt = () => 60 + Math.round(save.best / 5);
function hint(s) { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); }

function texts() {
  const T = t(); document.documentElement.lang = LANG;
  document.title = LANG === 'fr' ? 'Ninja Poulet' : 'Ninja Chicken'; $('#menu h1').innerHTML = LANG === 'fr' ? 'Ninja<span>Poulet</span>' : 'Ninja<span>Chicken</span>';
  $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play; $('#upBtn').textContent = T.up; $('#hatBtn').textContent = T.hats;
  $('#mStats').textContent = T.stats(save.best, save.runs); $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
  $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go; $('#rUp').textContent = T.up; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home;
  $('#adTxt').textContent = T.demo; $('#hBest').textContent = T.best + ' : ' + save.best + ' m';
  $('#vTitle').textContent = T.reviveT; $('#vTxt').textContent = T.reviveTx; $('#vAd').textContent = T.reviveAd; $('#vNo').textContent = T.reviveNo;
  $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
  $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), 'ninja', Portal.kind, LANG));
  const g = save.gift !== today(); $('#giftBtn').classList.toggle('hide', !g && !$('#giftBtn').dataset.g); if (g) $('#giftBtn').textContent = T.gift(giftAmt()); // dataset.g : bouton « doubler le cadeau » à garder
  const can = UPS.some(([k]) => save.lv[k] < maxLv(k) && save.coins >= cost(k, save.lv[k]));
  for (const b of ['#upBtn', '#rUp']) $(b).classList.toggle('gift', can);
}

let shopTab = 'up', shopFrom = '#menu';
function openShop(tab, from) { shopTab = tab; shopFrom = from; renderShop(); show('#shop'); }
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
      const lv = save.lv[k], mx = maxLv(k), c = lv < mx ? cost(k, lv) : 0;
      const tx = mk(ic, T.U[k][0], T.U[k][1], lv >= mx ? T.max : '🌾 ' + c, lv < mx && save.coins < c ? 'cant' : '', () => {
        if (lv >= mx || save.coins < c) return; save.coins -= c; save.lv[k]++; Snd.init(); Snd.buy(); store(); renderShop();
      });
      const bar = document.createElement('div'); bar.className = 'lv'; for (let i = 0; i < mx; i++) { const q = document.createElement('i'); if (i < lv) q.className = 'on'; bar.append(q); } tx.append(bar);
    }
  } else {
    const ic = { red: '🥷', black: '🌑', blue: '💙', samurai: '⚔️', pirate: '🏴‍☠️', chef: '👨‍🍳', astro: '🧑‍🚀', gold: '✨', roast: '🍗' };
    for (const [k, c] of HATS) {
      const own = save.hats.includes(k), worn = save.hat === k;
      mk(ic[k], T.Hn[k], own ? '' : '🌾 ' + c, worn ? T.worn : own ? T.wear : '🌾 ' + c, !own && save.coins < c ? 'cant' : '', () => {
        if (!own) { if (save.coins < c) return; save.coins -= c; save.hats.push(k); Snd.init(); Snd.buy(); }
        save.hat = k; store(); renderShop();
      }, worn ? ' eq' : '');
    }
  }
}

// ---------- Pause automatique : onglet caché ou iframe du portail qui perd le focus (Portal.onHide) ----------
// La boucle n'avance plus la partie ; un toucher ou une touche reprend, sans saut (chrono remis à zéro).
let paused = false, wasPlaying = false;
const PAUSABLE = ['run', 'dead'];
function pause() {
  if (paused || !PAUSABLE.includes(G.state)) return;
  paused = true; wasPlaying = Portal.playing; Portal.gameplayStop(); $('#pauseOv').textContent = t().paused; $('#pauseOv').classList.remove('hide');
}
function resume() {
  if (!paused) return;
  paused = false; last = performance.now(); $('#pauseOv').classList.add('hide'); if (wasPlaying) Portal.gameplayStart();
}
Portal.onHide = pause;
$('#pauseOv').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); resume(); });
addEventListener('keydown', e => { if (!paused) return; e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) resume(); }, true);

let runsSinceAd = 0;
function start() {
  if (Portal.busy) return; // jamais de partie derrière une pub
  paused = false; $('#pauseOv').classList.add('hide');
  Snd.init(); newRun(); G.state = 'run'; show(null); hint(t().tap); setTimeout(() => hint(''), 2400);
  if (save.lv.start > 0) { G.rocket = save.lv.start * 0.8; Snd.rocket(); }
  texts(); hudUpdate(); Portal.gameplayStart();
}
function relaunch() { if (Portal.busy) return; runsSinceAd++; if (runsSinceAd >= 3) { runsSinceAd = 0; Portal.midgame(start); } else start(); }

function afterDeath() {
  if (!G.revived) { G.state = 'revive'; show('#revive'); $('#vAd').disabled = false; return; }
  finish();
}
let lastEarn = 0;
function finish() {
  G.state = 'result'; Portal.gameplayStop(); hint(''); $('#banner').classList.add('hide');
  const m = Math.floor(G.maxY / 10), earned = G.grains + Math.floor(m / 5);
  lastEarn = earned; save.coins += earned; save.runs++;
  const rec = m > save.best; if (rec) { save.best = m; Portal.happy(); }
  store();
  const T = t();
  $('#rTitle').textContent = (T.death[G.deathBy] || '') + ' ' + T.res[m > 1000 ? 3 : m > 500 ? 2 : m > 200 ? 1 : 0];
  $('#rScore').textContent = m + ' m'; $('#rCoins').textContent = earned;
  $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !rec);
  $('#rInfo').textContent = T.info(G.kills, G.bestCombo);
  $('#x2Btn').disabled = earned < 5; $('#x2Btn').textContent = T.x2;
  texts(); show('#result');
}
function revive() {
  const c = G.ck;
  G.revived = true; G.shield = Math.max(G.shield, 1); G.inv = 2.5; G.state = 'run';
  if (c.y < G.horde + 300) c.y = G.horde + 300;
  G.horde = c.y - 600;
  for (const f of G.foxes) if (Math.abs(f.y - c.y) < 300) f.dead = true;
  for (const w of G.saws) if (Math.abs(w.y - c.y) < 300) w.dead = true;
  G.stars = []; G.segs = G.segs.filter(s => s.ty !== 'spike' || s.y1 < c.y - 300 || s.y0 > c.y + 300);
  c.wall = false; c.vy = 500; c.vx = c.side ? -JVX : JVX; c.dashUsed = false; c.dash = false;
  show(null); Portal.gameplayStart();
}

function press(e) {
  if (e && e.target && e.target.closest && e.target.closest('button,.panel,a')) return;
  Snd.init();
  if (G.state === 'run') jump(false);
}
addEventListener('pointerdown', press);
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'KeyW', 'KeyZ', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { if (!e.repeat) { if (G.state === 'result') relaunch(); else if (G.state === 'run') jump(false); } e.preventDefault(); }
});
addEventListener('contextmenu', e => e.preventDefault());

$('#playBtn').onclick = start;
$('#upBtn').onclick = () => openShop('up', '#menu');
$('#hatBtn').onclick = () => openShop('hat', '#menu');
$('#rUp').onclick = () => openShop('up', '#result');
$('#shopBack').onclick = () => { texts(); show(shopFrom); };
$('#shopGo').onclick = relaunch;
$('#rAgain').onclick = relaunch;
$('#rHome').onclick = () => { G.state = 'menu'; newRun(); texts(); show('#menu'); };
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
    const g = giftAmt(); save.gift = today(); save.coins += g; store(); Snd.init(); Snd.buy(); texts(); toast('+' + g + ' 🌾');
    b.classList.remove('hide'); b.textContent = t().giftAd; b.dataset.g = g; return;
  }
  if (!b.dataset.g) return;
  b.disabled = true;
  Portal.rewarded(ok => { b.disabled = false; if (ok) { const n = +b.dataset.g; save.coins += n; b.dataset.g = ''; store(); toast('+' + n + ' 🌾'); } else toast(t().noad); texts(); });
};

(async () => {
  await Portal.init(); load();
  LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  newRun(); texts(); Portal.loaded(); requestAnimationFrame(loop);
})();

window.__game = { G, get save() { return save; }, start, jump, finish, texts, step };
})();
