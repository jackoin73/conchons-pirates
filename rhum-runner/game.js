// Cochon Rhum Runner : 60 secondes de course sur les quais. Chaque bouteille de rhum augmente le multiplicateur… et fait tanguer l'écran.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, K = 1, PX = 0.27;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; K = Math.max(0.5, Math.min(1.4, H / 560, W / 520)); PX = W < H ? 0.16 : 0.27;
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
}
addEventListener('resize', resize); resize();

// ---------- Textes ----------
const TXT = {
  fr: {
    title: ['Cochon', 'Rhum Runner'],
    paused: '⏸ Pause · touche pour reprendre',
    sub: '60 secondes. Saute, bois, ne tombe pas à l’eau !', play: 'COURIR !', up: '🔧 Améliorer', hats: '🎩 Chapeaux',
    stats: (b, r) => `Record : ${b} pts · Parties : ${r}`, tap: 'Touche pour sauter (2× = double saut)', best: 'Record',
    upTitle: 'Améliorations', hatTitle: 'Chapeaux', back: 'Retour', go: 'Courir !', max: 'MAX', wear: 'Porter', worn: 'Porté',
    res: ['Pas mal, moussaillon !', 'Joli run !', 'Pirate légendaire !', 'Dieu du rhum !'], over: 'Plouf !', time: 'Temps écoulé !',
    rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les pièces', x2done: 'Pièces doublées !', again: 'Rejouer', home: 'Menu',
    gift: g => `🎁 Cadeau du jour : ${g} 🪙`, giftAd: '📺 Doubler le cadeau', noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
    info: (m, b) => `Multiplicateur max : x${m} · Bouteilles : ${b}`,
    reviveT: 'Encore un petit verre ?', reviveTx: 'Regarde une pub pour repartir avec un cœur.', reviveAd: '📺 Continuer', reviveNo: 'Non merci',
    cuite: 'GROSSE CUITE !', cuiteSub: 'Invincible, x10 !', more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons',
    U: { hearts: ['Cœurs', 'Un cœur de plus au départ'], time: ['Sablier', '+3 secondes au départ'], magnet: ['Aimant', 'Attire les pièces de plus loin'], rum: ['Tonneau de rhum', 'Plus de bouteilles sur le chemin'] },
    Hn: { none: 'Tout nu', bandana: 'Bandana', pirate: 'Tricorne', crown: 'Couronne', viking: 'Casque viking', top: 'Haut-de-forme', chef: 'Toque', gold: 'Cochon en or' },
  },
  en: {
    title: ['Rum Pig', 'Runner'],
    paused: '⏸ Paused · tap to resume',
    sub: '60 seconds. Jump, drink, don’t fall in the water!', play: 'RUN!', up: '🔧 Upgrades', hats: '🎩 Hats',
    stats: (b, r) => `Best: ${b} pts · Runs: ${r}`, tap: 'Tap to jump (2× = double jump)', best: 'Best',
    upTitle: 'Upgrades', hatTitle: 'Hats', back: 'Back', go: 'Run!', max: 'MAX', wear: 'Wear', worn: 'Worn',
    res: ['Not bad, deckhand!', 'Nice run!', 'Legendary pirate!', 'God of rum!'], over: 'Splash!', time: 'Time’s up!',
    rec: 'NEW RECORD!', x2: '📺 Double coins', x2done: 'Coins doubled!', again: 'Play again', home: 'Menu',
    gift: g => `🎁 Daily gift: ${g} 🪙`, giftAd: '📺 Double the gift', noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
    info: (m, b) => `Max multiplier: x${m} · Bottles: ${b}`,
    reviveT: 'One more round?', reviveTx: 'Watch an ad to keep running with one heart.', reviveAd: '📺 Continue', reviveNo: 'No thanks',
    cuite: 'TOTALLY SMASHED!', cuiteSub: 'Invincible, x10!', more: '🐷 More pig games', moreT: 'Pig games',
    U: { hearts: ['Hearts', 'One more heart at start'], time: ['Hourglass', '+3 seconds at start'], magnet: ['Magnet', 'Pulls coins from further away'], rum: ['Rum barrel', 'More bottles on the way'] },
    Hn: { none: 'Naked', bandana: 'Bandana', pirate: 'Tricorn', crown: 'Crown', viking: 'Viking helmet', top: 'Top hat', chef: 'Chef hat', gold: 'Golden pig' },
  },
};
let LANG = 'fr';
const t = () => TXT[LANG];

const UPS = [['hearts', '❤️', 120, 3], ['time', '⏳', 80, 5], ['magnet', '🧲', 100, 5], ['rum', '🍾', 150, 5]];
const cost = (k, lv) => { const b = UPS.find(u => u[0] === k)[2]; return Math.round(b * Math.pow(2.1, lv) / 5) * 5; };
const maxLv = k => UPS.find(u => u[0] === k)[3];
const HATS = [['none', 0], ['bandana', 100], ['pirate', 400], ['crown', 1000], ['viking', 2000], ['top', 4000], ['chef', 7000], ['gold', 15000]];

let save = { coins: 0, best: 0, runs: 0, lv: { hearts: 0, time: 0, magnet: 0, rum: 0 }, hats: ['none'], hat: 'pirate', gift: '', snd: true, lang: '' };
save.hats.push('pirate');
function load() { try { const s = JSON.parse(Portal.get('rr_save') || 'null'); if (s) { save = Object.assign(save, s); save.lv = Object.assign({ hearts: 0, time: 0, magnet: 0, rum: 0 }, s.lv); } } catch (e) {} }
function store() { Portal.set('rr_save', JSON.stringify(save)); }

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
  jump() { this.tone('square', 300, 600, 0.12, 0.12); },
  jump2() { this.tone('square', 450, 900, 0.12, 0.12); },
  coin() { this.tone('square', 990, 1320, 0.06, 0.1); this.tone('square', 1320, 1760, 0.08, 0.08, 0.05); },
  glug() { for (let i = 0; i < 3; i++) this.tone('sine', 220 + i * 60, 120, 0.09, 0.3, i * 0.08); },
  hit() { this.hiss(0.4, 0.7, 900); this.tone('sawtooth', 300, 80, 0.3, 0.25); },
  splash() { this.hiss(0.8, 0.8, 2500); },
  smash() { this.hiss(0.3, 0.6, 1800); this.tone('triangle', 200, 60, 0.2, 0.3); },
  oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.16); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.13, 0.13); },
  cuite() { [392, 494, 587, 784, 988].forEach((f, i) => this.tone('square', f, f * 1.01, 0.12, 0.13, i * 0.06)); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
};
Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };

// ---------- Jeu ----------
const GRAV = 1900, JUMP = 660, JUMP2 = 600; // PX : position du cochon à l'écran
const G = { state: 'menu', t: 0, time: 60, x: 0, speed: 380, score: 0, coins: 0, bottles: 0, maxMult: 1, drunk: 0, cuite: 0, hearts: 3, inv: 0, revived: false,
  pig: { y: 0, vy: 0, jumps: 0, ground: true, run: 0 }, obs: [], gaps: [], items: [], parts: [], genX: 0, shake: 0, wob: 0 };
const rnd = (a, b) => a + Math.random() * (b - a);
const mult = () => G.cuite > 0 ? 10 : 1 + G.drunk;

function newRun() {
  Object.assign(G, { t: 0, time: 60 + save.lv.time * 3, x: 0, speed: 380, score: 0, coins: 0, bottles: 0, maxMult: 1, drunk: 0, cuite: 0, hearts: 3 + save.lv.hearts, inv: 0, safe: 0, revived: false, obs: [], gaps: [], items: [], parts: [], genX: 900, shake: 0 });
  G.pig = { y: 0, vy: 0, jumps: 0, ground: true, run: 0 };
}

function coinArc(x0, n, h, y0 = 0) { for (let i = 0; i < n; i++) G.items.push({ ty: 'coin', x: x0 + i * 34, y: y0 + 30 + Math.sin(i / (n - 1 || 1) * Math.PI) * h }); }
function generate() {
  while (G.genX < G.x + W / K + 600) {
    const d = Math.min(1, G.t / 50), sp = G.speed / 380;
    let x = G.genX;
    const r = Math.random();
    let w = 60;
    if (r < 0.22) { G.obs.push({ ty: 'barrel', x, w: 40, h: 46 }); coinArc(x - 50, 5, 110); w = 40; }
    else if (r < 0.34) { G.obs.push({ ty: 'barrel', x, w: 40, h: 46 }, { ty: 'barrel', x: x + 40, w: 40, h: 46 }); coinArc(x - 40, 6, 120); w = 80; }
    else if (r < 0.47) { G.obs.push({ ty: 'crate', x, w: 60, h: 128 }); coinArc(x - 30, 5, 150, 40); w = 60; }
    else if (r < 0.66) { const gw = rnd(110, 150 + 60 * d) * Math.min(1.3, sp); G.gaps.push({ x0: x, x1: x + gw }); coinArc(x, Math.max(3, gw / 34 | 0), 100); w = gw; }
    else if (r < 0.78) { const high = Math.random() < 0.45; G.obs.push({ ty: 'gull', x: x + 200, y: high ? rnd(70, 95) : rnd(8, 18), w: 44, h: 26, vx: -110, ph: Math.random() * 6 }); w = 40; }
    else if (r < 0.88 && d > 0.15) { G.obs.push({ ty: 'ball', x: x + 300, w: 34, h: 34, vx: -170, rot: 0 }); w = 40; }
    else { coinArc(x, 8, 20, -20); w = 260; }
    // bouteilles et sablier
    const pBottle = 0.22 + save.lv.rum * 0.05;
    if (Math.random() < pBottle) G.items.push({ ty: 'rum', x: x + w + rnd(80, 140), y: rnd(30, 120) });
    else if (Math.random() < 0.05) G.items.push({ ty: 'glass', x: x + w + 110, y: 60 });
    G.genX = x + w + rnd(230, 380) * sp * (1.15 - 0.3 * d);
  }
}
const overGap = x => G.gaps.some(g => x > g.x0 + 10 && x < g.x1 - 10 && !g.filled);

function fx(x, y, n, col, sp = 300, life = 0.8, sz = 4, g = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * rnd(0.6, 1.4), g }); } }
function banner(txt, sub) {
  const b = $('#banner'); b.textContent = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.add('hide'), 1300);
}

function jump() {
  const p = G.pig;
  if (p.ground) { p.vy = JUMP; p.ground = false; p.jumps = 1; Snd.jump(); fx(G.x, 4, 6, '#c8a070', 120, 0.4, 3); }
  else if (p.jumps < 2) { p.vy = JUMP2; p.jumps = 2; Snd.jump2(); fx(G.x, p.y, 8, '#fff', 160, 0.4, 3, 0.2); }
}

function hurt(o) {
  if (G.cuite > 0) { if (o) { o.dead = true; G.score += 50; Snd.smash(); fx(o.x, 30, 20, '#8a5a2a', 400, 0.9, 6); G.shake = 8; } return; }
  if (G.inv > 0) return;
  G.hearts--; G.drunk = 0; G.inv = 1.6; G.shake = 16; Snd.hit(); Snd.oink();
  if (o) { o.dead = true; fx(o.x, 30, 18, '#8a5a2a', 380, 0.9, 6); }
  if (G.hearts <= 0) gameOver(false);
}

function step(dt) {
  G.t += dt; G.time -= dt;
  G.speed = Math.min(820, 380 + G.t * 7);
  G.x += G.speed * dt;
  G.score += G.speed * dt / 10 * mult();
  G.maxMult = Math.max(G.maxMult, mult());
  if (G.inv > 0) G.inv -= dt;
  if (G.safe > 0) G.safe -= dt; // invincibilité après « Continuer » (l'eau ne tue pas non plus)
  if (G.cuite > 0) { G.cuite -= dt; if (G.cuite <= 0) { G.drunk = 0; G.inv = 1; } }
  generate();
  const p = G.pig;
  p.vy -= GRAV * dt; p.y += p.vy * dt; p.run += dt * G.speed / 30;
  const gap = overGap(G.x);
  if (p.y <= 0 && !gap && p.y > -30) { p.y = 0; p.vy = 0; if (!p.ground) fx(G.x, 2, 5, '#c8a070', 100, 0.3, 3); p.ground = true; p.jumps = 0; }
  else if (p.y > 0 || gap) p.ground = false;
  if (p.y < -160) { // à l'eau
    Snd.splash(); fx(G.x, -40, 30, '#8ad0ff', 400, 0.9, 5);
    const g = G.gaps.find(g => G.x > g.x0 - 20 && G.x < g.x1 + 20); if (g) g.filled = true;
    if (G.cuite > 0) { p.y = 120; p.vy = 300; }
    else if (G.safe > 0) { p.y = 140; p.vy = 0; p.jumps = 1; } // relancé depuis peu : on repêche le cochon sans dégât
    else { G.inv = 0; hurt(null); p.y = 140; p.vy = 0; p.jumps = 1; }
    if (G.state !== 'run') return;
  }
  // obstacles
  const px0 = G.x - 16, px1 = G.x + 18, py0 = p.y, py1 = p.y + 34;
  for (const o of G.obs) {
    if (o.dead) continue;
    if (o.vx) { o.x += o.vx * dt; if (o.ty === 'ball') o.rot += o.vx * dt / 17; }
    const oy = o.ty === 'gull' ? o.y + Math.sin(G.t * 5 + o.ph) * 6 : 0;
    if (o.x - o.w / 2 + 6 < px1 && o.x + o.w / 2 - 6 > px0 && oy + 4 < py1 && oy + o.h - 4 > py0) hurt(o);
  }
  // objets
  const mag = 40 + save.lv.magnet * 28;
  for (const it of G.items) {
    if (it.dead) continue;
    const dx = it.x - G.x, dy = it.y - (p.y + 17), d = Math.hypot(dx, dy);
    if (it.ty === 'coin' && d < mag && d > 26) { it.x -= dx / d * 600 * dt; it.y -= dy / d * 600 * dt; }
    if (d < 30) {
      it.dead = true;
      if (it.ty === 'coin') { G.coins++; Snd.coin(); fx(it.x, it.y, 5, '#ffd23f', 120, 0.3, 3, 0); }
      else if (it.ty === 'glass') { G.time += 5; Snd.buy(); banner('+5 s'); }
      else if (it.ty === 'rum') {
        G.bottles++; Snd.glug(); fx(it.x, it.y, 10, '#b06a2a', 200, 0.5, 4);
        if (G.cuite > 0) G.cuite += 1.5;
        else if (G.drunk >= 4) { G.cuite = 6; Snd.cuite(); banner(t().cuite, t().cuiteSub); Portal.happy(); }
        else { G.drunk++; banner('x' + (1 + G.drunk)); }
      }
    }
  }
  G.obs = G.obs.filter(o => o.x > G.x - W / K); G.items = G.items.filter(i => i.x > G.x - W / K); G.gaps = G.gaps.filter(g => g.x1 > G.x - W / K);
  if (G.time <= 0) { G.time = 0; gameOver(true); }
}

// ---------- Rendu ----------
const SX = x => (x - G.x) * K + W * PX, GY = () => H * (W < H ? 0.64 : 0.8), SY = y => GY() - y * K;
function drawPig(x, y, sc, run, drunk) {
  cx.save(); cx.translate(x, y); cx.scale(sc, sc);
  const gold = save.hat === 'gold', body = gold ? '#ffd23f' : '#ffa3bd', dark = gold ? '#c89a10' : '#e86a90', ol = '#4a2a14';
  cx.rotate(Math.sin(run * 0.5) * 0.06 + (G.pig.ground ? 0 : -0.15));
  cx.lineWidth = 2.5; cx.strokeStyle = ol;
  cx.beginPath(); cx.moveTo(-16, -18); cx.bezierCurveTo(-26, -26, -22, -10, -28, -16); cx.stroke();
  const l = G.pig.ground ? Math.sin(run) * 6 : 4;
  cx.fillStyle = dark; for (const [px, o] of [[-9, l], [7, -l]]) { cx.beginPath(); cx.roundRect(px - 3 + o * 0.5, -8, 7, 10, 3); cx.fill(); cx.stroke(); }
  cx.fillStyle = body; cx.beginPath(); cx.ellipse(0, -18, 19, 15, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = dark; cx.beginPath(); cx.moveTo(4, -30); cx.lineTo(10, -40); cx.lineTo(13, -28); cx.closePath(); cx.fill(); cx.stroke();
  cx.fillStyle = dark; cx.beginPath(); cx.ellipse(18, -16, 6, 7, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = ol; cx.beginPath(); cx.arc(17, -18, 1.4, 0, 6.283); cx.arc(19.5, -14, 1.4, 0, 6.283); cx.fill();
  if (drunk > 0) { cx.fillStyle = `rgba(232,48,58,${0.25 + drunk * 0.12})`; cx.beginPath(); cx.arc(4, -12, 5, 0, 6.283); cx.fill(); }
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(9, -22, 5, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = ol; const ey = drunk > 2 ? Math.sin(G.t * 6) * 1.5 : 0; cx.beginPath(); cx.arc(10.5 + ey, -22 + ey, 2.2, 0, 6.283); cx.fill();
  if (drunk > 1) { cx.beginPath(); cx.moveTo(4, -27); cx.lineTo(14, -26); cx.stroke(); }
  cx.translate(0, -18); drawHat(save.hat);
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
}

function world() {
  const gy = GY();
  // ciel
  const g = cx.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#0f1a35'); g.addColorStop(1, '#3a4a8a'); cx.fillStyle = g; cx.fillRect(-60, -60, W + 120, gy + 60);
  cx.fillStyle = '#fff'; for (let i = 0; i < 50; i++) { const sx = ((i * 173 - G.x * 0.03) % (W + 40) + W + 40) % (W + 40) - 20; cx.globalAlpha = 0.4 + (i % 3) * 0.2; cx.fillRect(sx, (i * 61) % (gy * 0.6), 2, 2); }
  cx.globalAlpha = 1;
  cx.fillStyle = '#fff6c8'; cx.beginPath(); cx.arc(W * 0.8, gy * 0.22, 36, 0, 6.283); cx.fill(); cx.fillStyle = '#ffffff22'; cx.beginPath(); cx.arc(W * 0.8, gy * 0.22, 60, 0, 6.283); cx.fill();
  // navires lointains
  for (let i = 0; i < 4; i++) {
    const sx = ((i * 520 - G.x * 0.12 * K) % (W + 400) + W + 400) % (W + 400) - 200, sy = gy - 40 * K;
    cx.fillStyle = '#1a2440'; cx.beginPath(); cx.moveTo(sx - 70 * K, sy); cx.lineTo(sx + 70 * K, sy); cx.lineTo(sx + 50 * K, sy + 22 * K); cx.lineTo(sx - 50 * K, sy + 22 * K); cx.fill();
    cx.fillRect(sx - 3 * K, sy - 110 * K, 6 * K, 110 * K); cx.beginPath(); cx.moveTo(sx, sy - 105 * K); cx.lineTo(sx + 50 * K, sy - 40 * K); cx.lineTo(sx, sy - 30 * K); cx.fill();
    cx.fillStyle = '#ffcf3f'; cx.fillRect(sx - 40 * K, sy + 6 * K, 5 * K, 5 * K); cx.fillRect(sx + 20 * K, sy + 6 * K, 5 * K, 5 * K);
  }
  // mer
  cx.fillStyle = '#1e5a8a'; cx.fillRect(-60, gy - 20 * K, W + 120, H - gy + 80);
  cx.strokeStyle = '#7ec8f055'; cx.lineWidth = 3; for (let r = 0; r < 4; r++) { cx.beginPath(); for (let sx = -20; sx < W + 40; sx += 30) { const yy = gy - 12 * K + r * 30 * K + Math.sin((sx + G.x * (0.3 + r * 0.2)) / 40 + G.t * 2) * 4; sx < 0 ? cx.moveTo(sx, yy) : cx.lineTo(sx, yy); } cx.stroke(); }
  // quai
  const x0 = G.x - W * PX / K - 50, x1 = G.x + W / K;
  const segs = []; let cur = x0;
  for (const gp of G.gaps.slice().sort((a, b) => a.x0 - b.x0)) { if (gp.filled || gp.x1 < x0 || gp.x0 > x1) continue; if (gp.x0 > cur) segs.push([cur, gp.x0]); cur = Math.max(cur, gp.x1); }
  segs.push([cur, x1 + 100]);
  for (const [a, b] of segs) {
    const sa = SX(a), sb = SX(b);
    cx.fillStyle = '#5a3a1e'; for (let px = Math.ceil(a / 120) * 120; px < b; px += 120) cx.fillRect(SX(px) - 6 * K, gy, 12 * K, H - gy);
    cx.fillStyle = '#a0703a'; cx.fillRect(sa, gy, sb - sa, 18 * K); cx.fillStyle = '#7a4a24'; cx.fillRect(sa, gy + 18 * K, sb - sa, 6 * K);
    cx.strokeStyle = '#7a4a24'; cx.lineWidth = 2; for (let px = Math.ceil(a / 40) * 40; px < b; px += 40) { cx.beginPath(); cx.moveTo(SX(px), gy); cx.lineTo(SX(px), gy + 18 * K); cx.stroke(); }
  }
  for (const gp of G.gaps) if (gp.filled) { cx.fillStyle = '#c89a5a'; cx.fillRect(SX(gp.x0), gy, (gp.x1 - gp.x0) * K, 10 * K); }
  // objets
  for (const it of G.items) {
    if (it.dead) continue; const sx = SX(it.x), sy = SY(it.y); if (sx < -40 || sx > W + 40) continue;
    cx.save(); cx.translate(sx, sy); cx.scale(K, K); cx.lineWidth = 2.5; cx.strokeStyle = '#4a2a14';
    if (it.ty === 'coin') { const sq = Math.abs(Math.sin(G.t * 4 + it.x)); cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(0, 0, 10 * sq + 2, 10, 0, 0, 6.283); cx.fill(); cx.stroke(); }
    else if (it.ty === 'rum') { cx.rotate(Math.sin(G.t * 3 + it.x) * 0.3); cx.fillStyle = '#6b3a1a'; cx.beginPath(); cx.roundRect(-9, -10, 18, 26, 5); cx.fill(); cx.stroke(); cx.fillRect(-4, -22, 8, 13); cx.strokeRect(-4, -22, 8, 13); cx.fillStyle = '#fff4dd'; cx.fillRect(-7, -2, 14, 9); cx.fillStyle = '#4a2a14'; cx.font = '900 8px Nunito'; cx.textAlign = 'center'; cx.fillText('XXX', 0, 6); }
    else if (it.ty === 'glass') { cx.fillStyle = '#ffcf3f'; cx.beginPath(); cx.moveTo(-10, -14); cx.lineTo(10, -14); cx.lineTo(-10, 14); cx.lineTo(10, 14); cx.closePath(); cx.fill(); cx.stroke(); }
    cx.restore();
  }
  for (const o of G.obs) {
    if (o.dead) continue; const sx = SX(o.x); if (sx < -80 || sx > W + 80) continue;
    cx.save(); cx.lineWidth = 3; cx.strokeStyle = '#4a2a14';
    if (o.ty === 'barrel') { cx.translate(sx, gy); cx.scale(K, K); cx.fillStyle = '#8a5a2a'; cx.beginPath(); cx.ellipse(0, -23, 20, 23, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.strokeStyle = '#333'; cx.beginPath(); cx.moveTo(-19, -32); cx.lineTo(19, -32); cx.moveTo(-19, -14); cx.lineTo(19, -14); cx.stroke(); }
    else if (o.ty === 'crate') { cx.translate(sx, gy); cx.scale(K, K); for (const yy of [0, -64]) { cx.fillStyle = '#c08a4a'; cx.beginPath(); cx.rect(-30, yy - 64, 60, 64); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(-30, yy - 64); cx.lineTo(30, yy); cx.moveTo(30, yy - 64); cx.lineTo(-30, yy); cx.stroke(); } }
    else if (o.ty === 'gull') { const f = Math.sin(G.t * 14 + o.ph) * 10, oy = o.y + Math.sin(G.t * 5 + o.ph) * 6; cx.translate(sx, SY(oy + 13)); cx.scale(K, K); cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(0, 0, 20, 12, 0, 0, 6.283); cx.fill(); cx.stroke(); cx.beginPath(); cx.moveTo(-2, -4); cx.lineTo(8, -20 + f); cx.lineTo(12, -4); cx.fill(); cx.stroke(); cx.fillStyle = '#ffb020'; cx.beginPath(); cx.moveTo(-18, 0); cx.lineTo(-30, 4); cx.lineTo(-18, 5); cx.fill(); cx.stroke(); cx.fillStyle = '#222'; cx.beginPath(); cx.arc(-10, -3, 2.2, 0, 6.283); cx.fill(); }
    else if (o.ty === 'ball') { cx.translate(sx, gy - 17 * K); cx.scale(K, K); cx.rotate(o.rot); cx.fillStyle = '#2a2a2a'; cx.beginPath(); cx.arc(0, 0, 17, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = '#ffffff55'; cx.beginPath(); cx.arc(-5, -5, 5, 0, 6.283); cx.fill(); }
    cx.restore();
  }
  // particules
  for (const q of G.parts) { cx.globalAlpha = Math.max(0, q.life / q.max); cx.fillStyle = q.col; cx.fillRect(SX(q.x) - q.sz * K, SY(q.y) - q.sz * K, q.sz * 2 * K, q.sz * 2 * K); }
  cx.globalAlpha = 1;
  // cochon
  if (G.state !== 'menu' || true) {
    const blink = G.inv > 0 && Math.floor(G.t * 12) % 2;
    if (!blink) drawPig(W * PX, SY(G.pig.y), K * 1.15, G.pig.run, G.cuite > 0 ? 4 : G.drunk);
  }
}

function render() {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const I = G.cuite > 0 ? 1.4 : G.drunk / 4; G.wob += (I - G.wob) * 0.05;
  const w = G.wob;
  if (G.shake > 0) cx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  if (w > 0.01) { cx.translate(W / 2, H / 2); cx.rotate(Math.sin(G.t * 1.3) * 0.07 * w); const s = 1 + 0.05 * w + Math.sin(G.t * 0.9) * 0.03 * w; cx.scale(s, s); cx.translate(-W / 2, -H / 2 + Math.sin(G.t * 1.7) * 12 * w); }
  world();
  if (w > 0.2) { // vision double
    cx.save(); cx.globalAlpha = Math.min(0.4, w * 0.3); cx.translate(Math.sin(G.t * 2) * 14 * w, Math.cos(G.t * 1.6) * 6 * w); world(); cx.restore(); cx.globalAlpha = 1;
  }
  cv.style.filter = G.cuite > 0 ? `hue-rotate(${(G.t * 300) % 360}deg) saturate(1.6)` : w > 0.5 ? `saturate(${1 + w * 0.4})` : '';
}

// ---------- Boucle ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (paused) { render(); requestAnimationFrame(loop); return; } // pause : rien n'avance
  if (G.state === 'run') {
    for (let i = 0; i < 2; i++) { if (G.state !== 'run') break; step(dt / 2); }
    hudUpdate();
  } else { G.t += dt; if (G.state === 'menu') { G.x += 120 * dt; G.pig.run += dt * 4; generateMenu(); } }
  for (const q of G.parts) { q.life -= dt; q.vy -= GRAV * 0.5 * q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  G.parts = G.parts.filter(q => q.life > 0);
  G.shake = Math.max(0, G.shake - dt * 40);
  render();
  requestAnimationFrame(loop);
}
function generateMenu() { G.obs = []; G.gaps = []; }

function hudUpdate() {
  $('#hScore').textContent = Math.floor(G.score); $('#hCoins').textContent = G.coins;
  const tm = Math.ceil(G.time); $('#hTime').textContent = tm; $('.pill.timer').classList.toggle('low', tm <= 10);
  $('#hearts').textContent = '❤️'.repeat(Math.max(0, G.hearts));
  $('#drunk i').style.width = (G.cuite > 0 ? 100 : G.drunk / 4 * 100) + '%';
  $('#drunk').classList.toggle('cuite', G.cuite > 0); $('#hMult').textContent = 'x' + mult();
}

// ---------- Interface ----------
const PANELS = ['#menu', '#shop', '#result', '#revive', '#more'];
const show = id => { for (const s of PANELS) $(s).classList.toggle('hide', s !== id); const play = !id; $('#hud').classList.toggle('hide', !play && G.state !== 'revive'); $('#hud2').classList.toggle('hide', !play && G.state !== 'revive'); };
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const giftAmt = () => 60 + Math.round(save.best / 100);
function hint(s) { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); }

function texts() {
  const T = t(); document.documentElement.lang = LANG; document.title = T.title.join(' ');
  { const h = $('#menu h1'); h.textContent = T.title[0]; const sp = document.createElement('span'); sp.textContent = T.title[1]; h.append(sp); }
  $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play; $('#upBtn').textContent = T.up; $('#hatBtn').textContent = T.hats;
  $('#mStats').textContent = T.stats(save.best, save.runs); $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
  $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go; $('#rUp').textContent = T.up; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home;
  $('#adTxt').textContent = T.demo; $('#hBest').textContent = T.best + (LANG === 'fr' ? ' : ' : ': ') + save.best;
  $('#vTitle').textContent = T.reviveT; $('#vTxt').textContent = T.reviveTx; $('#vAd').textContent = T.reviveAd; $('#vNo').textContent = T.reviveNo;
  $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
  $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), 'runner', Portal.kind, LANG));
  // Le bouton reste visible tant que le doublement du cadeau est possible (même après une pub ratée)
  const g = save.gift !== today(); $('#giftBtn').classList.toggle('hide', !g && !$('#giftBtn').dataset.g); $('#giftBtn').textContent = g ? T.gift(giftAmt()) : T.giftAd;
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
      const tx = mk(ic, T.U[k][0], T.U[k][1], lv >= mx ? T.max : '🪙 ' + c, lv < mx && save.coins < c ? 'cant' : '', () => {
        if (lv >= mx || save.coins < c) return; save.coins -= c; save.lv[k]++; Snd.init(); Snd.buy(); store(); renderShop();
      });
      const bar = document.createElement('div'); bar.className = 'lv'; for (let i = 0; i < mx; i++) { const q = document.createElement('i'); if (i < lv) q.className = 'on'; bar.append(q); } tx.append(bar);
    }
  } else {
    const ic = { none: '🐷', bandana: '🧣', pirate: '🏴‍☠️', crown: '👑', viking: '⚔️', top: '🎩', chef: '👨‍🍳', gold: '✨' };
    for (const [k, c] of HATS) {
      const own = save.hats.includes(k), worn = save.hat === k;
      mk(ic[k], T.Hn[k], own ? '' : '🪙 ' + c, worn ? T.worn : own ? T.wear : '🪙 ' + c, !own && save.coins < c ? 'cant' : '', () => {
        if (!own) { if (save.coins < c) return; save.coins -= c; save.hats.push(k); Snd.init(); Snd.buy(); }
        save.hat = k; store(); renderShop();
      }, worn ? ' eq' : '');
    }
  }
}

// ---------- Pause automatique : onglet caché ou iframe du portail qui perd le focus (Portal.onHide) ----------
// La boucle n'avance plus la partie ; un toucher ou une touche reprend, sans saut (chrono remis à zéro).
let paused = false, wasPlaying = false;
const PAUSABLE = ['run'];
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
  Snd.init(); newRun(); G.state = 'run'; show(null); hint(t().tap); setTimeout(() => hint(''), 2200);
  texts(); hudUpdate(); Portal.gameplayStart();
}
function relaunch() { if (Portal.busy) return; runsSinceAd++; if (runsSinceAd >= 3) { runsSinceAd = 0; Portal.midgame(start); } else start(); }

let lastEarn = 0, endByTime = false;
function gameOver(byTime) {
  if (G.state !== 'run') return;
  endByTime = byTime;
  if (!byTime && !G.revived) { G.state = 'revive'; Portal.gameplayStop(); show('#revive'); $('#vAd').disabled = false; return; }
  finish();
}
function finish() {
  G.state = 'result'; Portal.gameplayStop(); hint(''); cv.style.filter = ''; $('#banner').classList.add('hide');
  const sc = Math.floor(G.score), earned = G.coins + Math.floor(sc / 100);
  lastEarn = earned; save.coins += earned; save.runs++;
  const rec = sc > save.best; if (rec) { save.best = sc; Portal.happy(); }
  store();
  const T = t();
  $('#rTitle').textContent = (endByTime ? T.time : T.over) + ' ' + T.res[sc > 20000 ? 3 : sc > 9000 ? 2 : sc > 3500 ? 1 : 0];
  $('#rScore').textContent = sc + ' pts'; $('#rCoins').textContent = earned;
  $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !rec);
  $('#rInfo').textContent = T.info(G.maxMult, G.bottles);
  $('#x2Btn').disabled = earned < 5; $('#x2Btn').textContent = T.x2;
  texts(); show('#result');
}

function press(e) {
  if (e && e.target && e.target.closest && e.target.closest('button,.panel,a')) return;
  Snd.init();
  if (G.state === 'run') jump();
}
addEventListener('pointerdown', press);
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'KeyW', 'KeyZ', 'Enter'].includes(e.code)) { if (!e.repeat) { if (G.state === 'result') relaunch(); else if (G.state === 'run') jump(); } e.preventDefault(); }
});
addEventListener('contextmenu', e => e.preventDefault());

$('#playBtn').onclick = start;
$('#upBtn').onclick = () => openShop('up', '#menu');
$('#hatBtn').onclick = () => openShop('hat', '#menu');
$('#rUp').onclick = () => openShop('up', '#result');
$('#shopBack').onclick = () => { texts(); show(shopFrom); };
$('#shopGo').onclick = relaunch;
$('#rAgain').onclick = relaunch;
$('#rHome').onclick = () => { G.state = 'menu'; texts(); show('#menu'); };
$('#moreBtn').onclick = () => show('#more');
$('#moreBack').onclick = () => show('#menu');
$('#langBtn').onclick = () => { LANG = LANG === 'fr' ? 'en' : 'fr'; save.lang = LANG; store(); texts(); };
$('#sndBtn').onclick = () => { save.snd = !save.snd; Snd.init(); Snd.setOn(save.snd); store(); texts(); };
$('#vAd').onclick = () => {
  $('#vAd').disabled = true;
  Portal.rewarded(ok => {
    if (ok && G.state === 'revive') { G.revived = true; G.hearts = 1; G.inv = 2.5; G.safe = 2.5; G.pig.y = 160; G.pig.vy = 0; G.pig.jumps = 1; G.obs.forEach(o => { if (Math.abs(o.x - G.x) < 400) o.dead = true; }); G.state = 'run'; show(null); Portal.gameplayStart(); }
    else { $('#vAd').disabled = false; toast(t().noad); }
  });
};
$('#vAd').addEventListener('click', () => $('#banner').classList.add('hide'));
$('#vNo').onclick = () => { if (!Portal.busy && G.state === 'revive') { G.state = 'run'; finish(); } };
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
    const g = giftAmt(); save.gift = today(); save.coins += g; store(); Snd.init(); Snd.buy(); b.dataset.g = g; texts(); toast('+' + g + ' 🪙'); return;
  }
  if (!b.dataset.g) return;
  b.disabled = true;
  Portal.rewarded(ok => { b.disabled = false; if (ok) { const g = +b.dataset.g; save.coins += g; b.dataset.g = ''; store(); toast('+' + g + ' 🪙'); } else toast(t().noad); texts(); });
};

(async () => {
  await Portal.init(); load();
  LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  texts(); Portal.loaded(); requestAnimationFrame(loop);
})();

window.__game = { G, get save() { return save; }, start, jump, finish, texts };
})();
