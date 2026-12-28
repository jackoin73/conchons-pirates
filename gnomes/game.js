// Invasion de Gnomes : survie arcade de 5 minutes. Un cochon jardinier se déplace au doigt,
// ses armes tirent toutes seules sur des hordes de nains de jardin, et on choisit une amélioration à chaque niveau.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, Z = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  Z = Math.max(0.7, Math.min(1.5, Math.min(W, H) / 430));
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
}
addEventListener('resize', resize); resize();

const WIN_T = 300; // 5 minutes
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const fmt = s => { s = Math.max(0, Math.floor(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };

// ---------- Textes ----------
const TXT = {
  fr: {
    title: ['Invasion', 'de Gnomes'], sub: 'Les nains de jardin attaquent ! Tiens 5 minutes.', play: 'DÉFENDRE !', up: '🔧 Améliorer', heroes: '🐷 Héros',
    stats: (t, k) => `Record : ${t} · ${k} gnomes cassés`, move: 'Glisse le doigt pour bouger', kills: 'gnomes',
    upTitle: 'Améliorations', heroTitle: 'Héros', back: 'Retour', go: 'Jouer !', max: 'MAX', pickHero: 'Choisir', picked: 'Choisi',
    lvTitle: n => `Niveau ${n} !`, newT: 'NOUVEAU', evoT: 'ÉVOLUTION', lvl: n => `Niv. ${n}`,
    reroll: n => `🎲 Relancer (${n})`, rerollAd: '📺 Relancer', pause: 'Pause', resume: 'REPRENDRE', quit: 'Abandonner la partie',
    win: 'Le jardin est sauvé !', lose: 'Écrabouillé par les gnomes…',
    rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les pièces', x2done: 'Pièces doublées !', again: 'Rejouer', home: 'Menu',
    info: (k, l, b) => `${k} gnomes cassés · niveau ${l} · ${b} boss`,
    gift: g => `🎁 Cadeau du jour : ${g} 🪙`, giftAd: '📺 Doubler le cadeau', noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
    reviveT: 'Pas encore enterré !', reviveTx: 'Regarde une pub pour revenir avec toute ta vie et une onde de choc.', reviveAd: '📺 Revenir', reviveNo: 'Non merci',
    more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons',
    ev: { horde: ['HORDE !', 'Ils arrivent en masse'], ring: ['ENCERCLÉ !', 'Fonce dans le tas'], flam: ['RUÉE DE FLAMANTS !', 'Attention à gauche'], boss: 'BOSS !', chest: ['COFFRE !', 'Améliorations gratuites'], frenzy: ['CHAMPIGNON MAGIQUE !', 'Dégâts x2'], bomb: ['FRAPPE DE COCHONS !', ''], magnet: ['AIMANT !', ''], heal: ['TARTE AUX POMMES !', '+40 PV'], last: ['DERNIÈRE MINUTE !', 'Tiens bon !'] },
    bossN: ['Le Roi Gnome', 'Gnomezilla', 'Le Grand Gnome Doré'],
    Wn: {
      radis: ['Lance-radis', ['Tire des radis sur le gnome le plus proche', '+1 radis', 'Perce plus de gnomes, tire plus vite', '+1 radis, +dégâts', 'Mitrailleuse à radis : 5 radis perçants, cadence folle']],
      tondeuse: ['Tondeuse orbitale', ['Des lames de tondeuse tournent autour de toi', '+dégâts, plus large', '+1 lame', '+1 lame', 'Tondeuse infernale : 6 lames géantes']],
      purin: ['Flaque de purin', ['Le purin ronge les gnomes autour de toi', 'Flaque plus grande', 'Purin plus toxique', 'Plus grande, plus toxique', 'Fosse septique : énorme, et ralentit les gnomes']],
      pots: ['Pots de fleurs', ['Des pots tombent du ciel et explosent', '+dégâts, +zone', '+1 pot', '+1 pot, plus souvent', 'Pluie de jardinières : 6 pots à la fois']],
      abeilles: ['Abeilles tueuses', ['Des abeilles foncent sur les gnomes', '+1 abeille', '+1 abeille', '+1 abeille, +dégâts', 'Essaim de la mort : 8 abeilles enragées']],
      cochons: ['Cochons volants', ['Un cochon kamikaze plonge et explose', 'Explosion plus grosse', '+1 cochon', 'Plus souvent, +dégâts', 'Escadron de l’apocalypse : 4 cochons à la fois']],
      rateau: ['Râteau boomerang', ['Lance un râteau qui revient comme un boomerang', '+dégâts', '+1 râteau', 'Plus gros, plus rapide', 'Râteaux tornades : 4 râteaux géants']],
    },
    Pn: {
      bottes: ['Bottes en caoutchouc', '+10 % vitesse'], engrais: ['Engrais', '+12 % dégâts'], gants: ['Gants de jardin', '-8 % recharge des armes'],
      arrosoir: ['Arrosoir', '+12 % taille des attaques'], aimant: ['Aimant à graines', '+35 % rayon de ramassage'], potager: ['Potager', '+25 PV max et soin'],
      tomates: ['Tomates', 'Régénère 0,6 PV/s'], trefle: ['Trèfle à 4 feuilles', '+8 % coups critiques'],
    },
    gold: ['Sac de pièces', '+40 🪙'], pie: ['Tarte aux pommes', 'Soigne 50 PV'],
    U: { vie: ['Vie', '+15 PV max'], force: ['Force', '+6 % dégâts'], vitesse: ['Vitesse', '+5 % vitesse'], aimant: ['Aimant', '+20 % ramassage'], xp: ['Croissance', '+8 % expérience'], reroll: ['Dés', '+1 relance par partie'], armure: ['Salopette blindée', '-1 dégât par coup'] },
    Hn: {
      gaston: ['Gaston le jardinier', 'Commence avec le lance-radis'],
      mamie: ['Mamie Rose', 'Abeilles + régénération'],
      bob: ['Bob le tondeur', 'Tondeuse + 30 PV'],
      capitaine: ['Capitaine Groin', 'Cochons volants + 15 % dégâts'],
      ninja: ['Ninja Jambon', 'Râteau + 20 % vitesse'],
    },
  },
  en: {
    title: ['Gnome', 'Invasion'], sub: 'The garden gnomes are attacking! Survive 5 minutes.', play: 'DEFEND!', up: '🔧 Upgrades', heroes: '🐷 Heroes',
    stats: (t, k) => `Best: ${t} · ${k} gnomes smashed`, move: 'Drag your finger to move', kills: 'gnomes',
    upTitle: 'Upgrades', heroTitle: 'Heroes', back: 'Back', go: 'Play!', max: 'MAX', pickHero: 'Pick', picked: 'Picked',
    lvTitle: n => `Level ${n}!`, newT: 'NEW', evoT: 'EVOLUTION', lvl: n => `Lv. ${n}`,
    reroll: n => `🎲 Reroll (${n})`, rerollAd: '📺 Reroll', pause: 'Paused', resume: 'RESUME', quit: 'Give up this run',
    win: 'The garden is saved!', lose: 'Crushed by gnomes…',
    rec: 'NEW RECORD!', x2: '📺 Double coins', x2done: 'Coins doubled!', again: 'Play again', home: 'Menu',
    info: (k, l, b) => `${k} gnomes smashed · level ${l} · ${b} bosses`,
    gift: g => `🎁 Daily gift: ${g} 🪙`, giftAd: '📺 Double the gift', noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
    reviveT: 'Not buried yet!', reviveTx: 'Watch an ad to come back with full health and a shockwave.', reviveAd: '📺 Come back', reviveNo: 'No thanks',
    more: '🐷 More pig games', moreT: 'Pig games',
    ev: { horde: ['HORDE!', 'Here they come'], ring: ['SURROUNDED!', 'Break through'], flam: ['FLAMINGO STAMPEDE!', 'Watch out'], boss: 'BOSS!', chest: ['CHEST!', 'Free upgrades'], frenzy: ['MAGIC MUSHROOM!', 'Damage x2'], bomb: ['PIG AIRSTRIKE!', ''], magnet: ['MAGNET!', ''], heal: ['APPLE PIE!', '+40 HP'], last: ['LAST MINUTE!', 'Hold on!'] },
    bossN: ['The Gnome King', 'Gnomezilla', 'The Great Golden Gnome'],
    Wn: {
      radis: ['Radish Launcher', ['Shoots radishes at the nearest gnome', '+1 radish', 'Pierces more, fires faster', '+1 radish, +damage', 'Radish Minigun: 5 piercing radishes, crazy fire rate']],
      tondeuse: ['Orbital Mower', ['Mower blades spin around you', '+damage, wider', '+1 blade', '+1 blade', 'Infernal Mower: 6 giant blades']],
      purin: ['Manure Puddle', ['Manure melts gnomes around you', 'Bigger puddle', 'More toxic', 'Bigger, more toxic', 'Septic Pit: huge, slows gnomes']],
      pots: ['Flower Pots', ['Pots fall from the sky and explode', '+damage, +area', '+1 pot', '+1 pot, more often', 'Planter Storm: 6 pots at once']],
      abeilles: ['Killer Bees', ['Bees rush at the gnomes', '+1 bee', '+1 bee', '+1 bee, +damage', 'Death Swarm: 8 furious bees']],
      cochons: ['Flying Pigs', ['A kamikaze pig dives and explodes', 'Bigger blast', '+1 pig', 'More often, +damage', 'Pigpocalypse Squadron: 4 pigs at once']],
      rateau: ['Boomerang Rake', ['Throws a rake that comes back like a boomerang', '+damage', '+1 rake', 'Bigger, faster', 'Tornado Rakes: 4 giant rakes']],
    },
    Pn: {
      bottes: ['Rubber Boots', '+10% speed'], engrais: ['Fertilizer', '+12% damage'], gants: ['Garden Gloves', '-8% weapon cooldown'],
      arrosoir: ['Watering Can', '+12% attack size'], aimant: ['Seed Magnet', '+35% pickup range'], potager: ['Vegetable Patch', '+25 max HP and heal'],
      tomates: ['Tomatoes', 'Regenerate 0.6 HP/s'], trefle: ['Four-leaf Clover', '+8% critical hits'],
    },
    gold: ['Bag of coins', '+40 🪙'], pie: ['Apple pie', 'Heals 50 HP'],
    U: { vie: ['Health', '+15 max HP'], force: ['Strength', '+6% damage'], vitesse: ['Speed', '+5% speed'], aimant: ['Magnet', '+20% pickup range'], xp: ['Growth', '+8% experience'], reroll: ['Dice', '+1 reroll per run'], armure: ['Armored Overalls', '-1 damage per hit'] },
    Hn: {
      gaston: ['Gaston the Gardener', 'Starts with the radish launcher'],
      mamie: ['Granny Rose', 'Bees + regeneration'],
      bob: ['Bob the Mower', 'Mower + 30 HP'],
      capitaine: ['Captain Snout', 'Flying pigs + 15% damage'],
      ninja: ['Ninja Ham', 'Rake + 20% speed'],
    },
  },
};
let LANG = 'fr';
const t = () => TXT[LANG];

// ---------- Données ----------
const WEAP = {
  radis:    { ic: '🥕', dmg: [0, 12, 13, 15, 18, 22], n: [0, 1, 2, 2, 3, 5], cd: [0, .55, .52, .45, .4, .25], pierce: [0, 1, 1, 2, 2, 4] },
  tondeuse: { ic: '🌀', dmg: [0, 9, 12, 13, 15, 22], n: [0, 2, 2, 3, 4, 6], rad: [0, 62, 70, 74, 78, 100] },
  purin:    { ic: '💩', dps: [0, 14, 16, 22, 26, 40], rad: [0, 55, 68, 72, 84, 115] },
  pots:     { ic: '🪴', dmg: [0, 28, 36, 38, 44, 52], n: [0, 1, 1, 2, 3, 6], cd: [0, 2.3, 2.1, 2, 1.7, 1.2], rad: [0, 46, 54, 56, 60, 70] },
  abeilles: { ic: '🐝', dmg: [0, 6, 6, 7, 9, 12], n: [0, 2, 3, 4, 5, 8] },
  cochons:  { ic: '🐷', dmg: [0, 45, 58, 62, 80, 105], n: [0, 1, 1, 2, 2, 4], cd: [0, 3.3, 3.1, 3, 2.5, 1.9], rad: [0, 70, 85, 88, 95, 120] },
  rateau:   { ic: '🪃', dmg: [0, 16, 22, 24, 30, 40], n: [0, 1, 1, 2, 2, 4], cd: [0, 1.6, 1.5, 1.45, 1.2, 1], sz: [0, 1, 1, 1, 1.3, 1.6] },
};
const PASS = { bottes: '👢', engrais: '🧪', gants: '🧤', arrosoir: '🚿', aimant: '🧲', potager: '🥬', tomates: '🍅', trefle: '🍀' };
const PMAX = 5, MAXW = 6;
const UPS = [['vie', '❤️', 60, 5], ['force', '💪', 80, 5], ['vitesse', '👟', 60, 5], ['aimant', '🧲', 50, 3], ['xp', '🌱', 90, 5], ['reroll', '🎲', 150, 3], ['armure', '🛡️', 200, 3]];
const cost = (k, lv) => { const b = UPS.find(u => u[0] === k)[2]; return Math.round(b * Math.pow(1.9, lv) / 5) * 5; };
const maxLv = k => UPS.find(u => u[0] === k)[3];
const HEROES = [['gaston', 0, 'radis'], ['mamie', 400, 'abeilles'], ['bob', 900, 'tondeuse'], ['capitaine', 2000, 'cochons'], ['ninja', 3500, 'rateau']];

let save = { coins: 0, bestT: 0, bestK: 0, total: 0, runs: 0, wins: 0, lv: {}, heroes: ['gaston'], hero: 'gaston', gift: '', snd: true, lang: '' };
for (const [k] of UPS) save.lv[k] = 0;
function load() { try { const s = JSON.parse(Portal.get('gn_save') || 'null'); if (s) { const lv = Object.assign({}, save.lv, s.lv); save = Object.assign(save, s); save.lv = lv; } } catch (e) {} }
function store() { Portal.set('gn_save', JSON.stringify(save)); }

// ---------- Son ----------
const Snd = {
  ac: null, master: null, last: {},
  init() {
    if (this.ac) { if (this.ac.state === 'suspended' && !Portal.busy) this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = save.snd ? 0.45 : 0; this.master.connect(this.ac.destination);
      const n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noise = b;
    } catch (e) { this.ac = null; }
  },
  ok(k, gap) { const n = performance.now(); if (this.last[k] && n - this.last[k] < gap) return false; this.last[k] = n; return !!this.ac; },
  setOn(on) { if (this.master) this.master.gain.value = on ? 0.45 : 0; },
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
    s.buffer = this.noise; s.playbackRate.value = rnd(0.8, 1.2); f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur);
  },
  shoot() { if (this.ok('sh', 70)) this.tone('square', 700, 350, 0.05, 0.05); },
  tink() { if (this.ok('tk', 45)) this.tone('triangle', rnd(1800, 2600), 1200, 0.05, 0.07); },
  smash() { if (this.ok('sm', 55)) { this.hiss(0.18, 0.35, 4000, 'highpass'); this.tone('triangle', rnd(900, 1400), 300, 0.1, 0.08); } },
  gem() { if (this.ok('gm', 40)) this.tone('sine', 1200 + Math.random() * 500, 1900, 0.05, 0.06); },
  boom() { if (this.ok('bm', 90)) { this.hiss(0.5, 0.6, 600); this.tone('sawtooth', 160, 40, 0.35, 0.2); } },
  hurt() { if (this.ok('hu', 150)) { this.tone('sawtooth', 260, 90, 0.2, 0.2); this.oink(); } },
  oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.14); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.11, 0.13); },
  level() { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone('square', f, f, 0.1, 0.1, i * 0.06)); },
  boss() { [110, 104, 98].forEach((f, i) => this.tone('sawtooth', f, f * 0.98, 0.45, 0.22, i * 0.4)); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone('square', f, f, 0.16, 0.12, i * 0.12)); },
};
Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };

// ---------- Sprites (dessinés une fois, puis copiés : rapide même avec 300 gnomes) ----------
const SS = 3; // sur-échantillonnage des sprites
const SPR = {};
const ETYPES = {
  //        couleur chapeau, corps, taille, pv, vitesse, dégâts, xp
  gnome:   { hat: '#e8303a', body: '#3f6fd8', r: 12, hp: 10, spd: 52, dmg: 6, xp: 1 },
  costaud: { hat: '#2f9a3b', body: '#8a5a2a', r: 20, hp: 70, spd: 40, dmg: 14, xp: 4 },
  lanceur: { hat: '#ffcf3f', body: '#8a4ad8', r: 12, hp: 16, spd: 48, dmg: 7, xp: 2 },
  dynamite:{ hat: '#222', body: '#d8502a', r: 12, hp: 14, spd: 78, dmg: 18, xp: 2 },
  flamant: { r: 11, hp: 9, spd: 120, dmg: 7, xp: 1 },
  boss:    { hat: '#ffcf3f', body: '#7a2ad8', r: 34, hp: 900, spd: 46, dmg: 25, xp: 60 },
};
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w * SS; c.height = h * SS; const g = c.getContext('2d'); g.scale(SS, SS); return [c, g]; }
function drawGnomeTo(g, ox, oy, s, ty, flash) {
  const E = ETYPES[ty], wh = flash ? '#fff' : null;
  const C = c => wh || c;
  g.lineJoin = 'round'; g.lineWidth = 1.6; g.strokeStyle = flash ? '#fff' : '#3a2010';
  // pieds
  g.fillStyle = C('#5a3a1a'); g.beginPath(); g.ellipse(ox - 5 * s, oy - 2 * s, 4 * s, 2.6 * s, 0, 0, 7); g.ellipse(ox + 5 * s, oy - 2 * s, 4 * s, 2.6 * s, 0, 0, 7); g.fill();
  // corps
  g.fillStyle = C(E.body); g.beginPath(); g.ellipse(ox, oy - 11 * s, (ty === 'costaud' ? 12 : 9) * s, 10 * s, 0, 0, 7); g.fill(); g.stroke();
  if (ty === 'costaud') { g.fillStyle = C('#f2b48a'); g.beginPath(); g.arc(ox - 12 * s, oy - 13 * s, 4.5 * s, 0, 7); g.arc(ox + 12 * s, oy - 13 * s, 4.5 * s, 0, 7); g.fill(); g.stroke(); }
  // ceinture
  g.fillStyle = C('#3a2010'); g.fillRect(ox - 9 * s, oy - 9 * s, 18 * s, 2.5 * s); g.fillStyle = C('#ffcf3f'); g.fillRect(ox - 2 * s, oy - 9.5 * s, 4 * s, 3.5 * s);
  // visage
  g.fillStyle = C('#f8c8a0'); g.beginPath(); g.arc(ox, oy - 22 * s, 6.5 * s, 0, 7); g.fill(); g.stroke();
  // barbe
  g.fillStyle = C('#fff'); g.beginPath(); g.moveTo(ox - 7 * s, oy - 22 * s); g.quadraticCurveTo(ox - 6 * s, oy - 9 * s, ox, oy - 6 * s); g.quadraticCurveTo(ox + 6 * s, oy - 9 * s, ox + 7 * s, oy - 22 * s); g.quadraticCurveTo(ox, oy - 18 * s, ox - 7 * s, oy - 22 * s); g.fill(); g.stroke();
  // yeux méchants + nez
  if (!flash) {
    g.fillStyle = '#1a1010'; g.beginPath(); g.arc(ox - 2.6 * s, oy - 23.5 * s, 1.2 * s, 0, 7); g.arc(ox + 2.6 * s, oy - 23.5 * s, 1.2 * s, 0, 7); g.fill();
    g.lineWidth = 1.2; g.beginPath(); g.moveTo(ox - 4.5 * s, oy - 26 * s); g.lineTo(ox - 1 * s, oy - 25 * s); g.moveTo(ox + 4.5 * s, oy - 26 * s); g.lineTo(ox + 1 * s, oy - 25 * s); g.stroke(); g.lineWidth = 1.6;
    g.fillStyle = '#e86a6a'; g.beginPath(); g.arc(ox, oy - 21 * s, 1.8 * s, 0, 7); g.fill();
  }
  // chapeau pointu
  g.fillStyle = C(E.hat); g.beginPath(); g.moveTo(ox - 8 * s, oy - 25 * s); g.quadraticCurveTo(ox - 2 * s, oy - 40 * s, ox + 4 * s, oy - 50 * s); g.quadraticCurveTo(ox + 4 * s, oy - 38 * s, ox + 8 * s, oy - 25 * s); g.closePath(); g.fill(); g.stroke();
  if (ty === 'boss') { // couronne sur le chapeau
    g.fillStyle = C('#ffcf3f'); g.beginPath(); g.moveTo(ox - 9 * s, oy - 25 * s); g.lineTo(ox - 9 * s, oy - 32 * s); g.lineTo(ox - 5 * s, oy - 28 * s); g.lineTo(ox, oy - 34 * s); g.lineTo(ox + 5 * s, oy - 28 * s); g.lineTo(ox + 9 * s, oy - 32 * s); g.lineTo(ox + 9 * s, oy - 25 * s); g.closePath(); g.fill(); g.stroke();
  }
  if (ty === 'dynamite') { g.fillStyle = C('#e8303a'); g.fillRect(ox + 7 * s, oy - 20 * s, 4 * s, 12 * s); g.strokeRect(ox + 7 * s, oy - 20 * s, 4 * s, 12 * s); }
  if (ty === 'lanceur') { g.fillStyle = C('#ffcf3f'); g.beginPath(); g.moveTo(ox + 9 * s, oy - 16 * s); g.lineTo(ox + 15 * s, oy - 14 * s); g.lineTo(ox + 11 * s, oy - 26 * s); g.closePath(); g.fill(); g.stroke(); }
}
function drawFlamingoTo(g, ox, oy, s, flash) {
  const C = c => flash ? '#fff' : c;
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = C('#3a2010');
  g.lineWidth = 1.6; g.strokeStyle = C('#d86a8a'); g.beginPath(); g.moveTo(ox - 2 * s, oy - 14 * s); g.lineTo(ox - 3 * s, oy); g.moveTo(ox + 2 * s, oy - 14 * s); g.lineTo(ox + 4 * s, oy); g.stroke();
  g.strokeStyle = C('#3a2010'); g.fillStyle = C('#ff7ab0'); g.beginPath(); g.ellipse(ox, oy - 18 * s, 10 * s, 6 * s, -0.2, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 3.2 * s; g.strokeStyle = C('#ff7ab0'); g.beginPath(); g.moveTo(ox - 7 * s, oy - 20 * s); g.bezierCurveTo(ox - 14 * s, oy - 30 * s, ox - 2 * s, oy - 32 * s, ox - 8 * s, oy - 40 * s); g.stroke();
  g.lineWidth = 1.6; g.strokeStyle = C('#3a2010'); g.fillStyle = C('#ff7ab0'); g.beginPath(); g.arc(ox - 8 * s, oy - 41 * s, 3.5 * s, 0, 7); g.fill(); g.stroke();
  g.fillStyle = C('#222'); g.beginPath(); g.moveTo(ox - 11 * s, oy - 42 * s); g.lineTo(ox - 17 * s, oy - 37 * s); g.lineTo(ox - 10 * s, oy - 39 * s); g.fill();
  if (!flash) { g.fillStyle = '#000'; g.beginPath(); g.arc(ox - 9 * s, oy - 42 * s, 0.9 * s, 0, 7); g.fill(); }
}
function sprite(ty, flash, gold) {
  const key = ty + (flash ? 'f' : '') + (gold ? 'g' : '');
  if (SPR[key]) return SPR[key];
  const E = ETYPES[ty], s = E.r / 12, w = 40 * s, h = 56 * s;
  const [c, g] = mkCanvas(w, h);
  if (ty === 'flamant') drawFlamingoTo(g, w / 2 + 3 * s, h - 2 * s, s, flash);
  else drawGnomeTo(g, w / 2, h - 2 * s, s, ty, flash);
  if (gold && !flash) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ffcf3f88'; g.fillRect(0, 0, w, h); }
  return (SPR[key] = { c, w, h });
}

// ---------- État ----------
const G = {
  state: 'menu', t: 0, time: 0, kills: 0, coins: 0, bosses: 0, shake: 0, flash: 0, frenzy: 0, rerolls: 0, revived: false,
  P: null, E: [], B: [], EB: [], gems: [], picks: [], parts: [], decals: [], nums: [], fxs: [], bees: [], rakes: [], pending: 0, chest: 0,
  events: [], spawnAcc: 0, boss: null, wt: {}, deco: 0,
};
function stats() {
  const P = G.P, p = P.pass, h = P.hero;
  return {
    dmg: (1 + 0.12 * (p.engrais || 0)) * (1 + 0.06 * save.lv.force) * (h === 'capitaine' ? 1.15 : 1) * (G.frenzy > 0 ? 2 : 1),
    cd: Math.max(0.45, 1 - 0.08 * (p.gants || 0)),
    area: 1 + 0.12 * (p.arrosoir || 0),
    spd: 150 * (1 + 0.1 * (p.bottes || 0)) * (1 + 0.05 * save.lv.vitesse) * (h === 'ninja' ? 1.2 : 1) * (G.frenzy > 0 ? 1.25 : 1),
    mag: 90 * (1 + 0.35 * (p.aimant || 0)) * (1 + 0.2 * save.lv.aimant),
    crit: 0.05 + 0.08 * (p.trefle || 0),
    regen: 0.6 * (p.tomates || 0) + (h === 'mamie' ? 0.5 : 0),
  };
}
let S = null;
function newRun() {
  const hero = HEROES.find(h => h[0] === save.hero) || HEROES[0];
  const maxHp = 100 + 15 * save.lv.vie + (hero[0] === 'bob' ? 30 : 0);
  Object.assign(G, { t: 0, time: 0, kills: 0, coins: 0, bosses: 0, shake: 0, flash: 0, frenzy: 0, rerolls: save.lv.reroll, revived: false,
    E: [], B: [], EB: [], gems: [], picks: [], parts: [], decals: [], nums: [], fxs: [], bees: [], rakes: [], pending: 0, chest: 0, spawnAcc: 0, boss: null, wt: {}, adReroll: false });
  G.P = { x: 0, y: 0, hp: maxHp, max: maxHp, inv: 0, face: 1, walk: 0, vx: 0, vy: 0, lvl: 1, xp: 0, next: 5, weap: {}, pass: {}, hero: hero[0] };
  G.P.weap[hero[2]] = 1;
  G.events = [[30, 'horde', 25], [62, 'horde', 40], [90, 'boss', 0], [125, 'ring', 36], [150, 'flam', 30], [180, 'boss', 1], [205, 'horde', 70], [228, 'ring', 60], [240, 'last'], [255, 'flam', 50], [270, 'boss', 2], [285, 'ring', 80]];
  S = stats();
}

// ---------- Grille spatiale ----------
const CELL = 64; let grid = new Map();
function buildGrid() {
  grid = new Map();
  for (const e of G.E) { const k = ((e.x / CELL) | 0) + ',' + ((e.y / CELL) | 0); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(e); }
}
// La clé de grille utilise une division tronquée vers zéro : on recalcule pareil pour les requêtes
function cellKey(x, y) { return ((x / CELL) | 0) + ',' + ((y / CELL) | 0); }
function nearAll(x, y, r, fn) {
  const seen = new Set();
  for (let px = x - r; px <= x + r + CELL; px += CELL) for (let py = y - r; py <= y + r + CELL; py += CELL) {
    const k = cellKey(Math.min(px, x + r), Math.min(py, y + r)); if (seen.has(k)) continue; seen.add(k);
    const a = grid.get(k); if (!a) continue;
    for (const e of a) if (!e.dead) { const dx = e.x - x, dy = e.y - y, rr = r + e.r; if (dx * dx + dy * dy < rr * rr) fn(e); }
  }
}
function nearest(x, y, maxD) {
  let best = null, bd = maxD * maxD;
  for (const e of G.E) { if (e.dead) continue; const dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = e; } }
  return best;
}
const viewR = () => Math.hypot(W, H) / 2 / Z;

// ---------- Effets ----------
function parts(x, y, n, cols, sp = 160, life = 0.7, sz = 3, up = 200) {
  if (G.parts.length > 700) n = Math.min(n, 3);
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; G.parts.push({ x, y, z: rnd(4, 18), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: rnd(up * 0.4, up), life: life * rnd(0.6, 1.3), max: life, col: pick(cols), sz: sz * rnd(0.6, 1.4), rot: Math.random() * 6, vr: rnd(-12, 12) }); }
}
function num(x, y, v, crit) { if (G.nums.length > 50) G.nums.shift(); G.nums.push({ x: x + rnd(-6, 6), y, v: Math.round(v), t: 0.6, crit }); }
function banner(txt, sub) {
  const b = $('#banner'); b.textContent = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.add('hide'), 1600);
}
function boom(x, y, r, dmg, col) {
  G.fxs.push({ ty: 'boom', x, y, r, t: 0, max: 0.35, col: col || '#ffcf3f' });
  parts(x, y, 14, ['#ffcf3f', '#ff7a2a', '#e8303a', '#555'], r * 3, 0.6, 4, 260);
  G.shake = Math.max(G.shake, Math.min(10, r / 9)); Snd.boom();
  nearAll(x, y, r, e => hit(e, dmg, (e.x - x), (e.y - y), 220));
}

// ---------- Ennemis ----------
function spawn(ty, x, y, o) {
  if (G.E.length > 380 && ty !== 'boss') return null;
  const E = ETYPES[ty], T = G.time, hpM = 1 + T / 80 + Math.pow(T / 110, 2);
  if (x === undefined) { const a = Math.random() * 6.283, d = viewR() + 40; x = G.P.x + Math.cos(a) * d; y = G.P.y + Math.sin(a) * d; }
  const e = { ty, x, y, r: E.r, hp: E.hp * hpM, max: E.hp * hpM, spd: E.spd * rnd(0.9, 1.1) * (1 + T / 900), dmg: E.dmg * (1 + T / 400), xp: E.xp, flash: 0, kx: 0, ky: 0, ph: Math.random() * 6, cd: {}, t: rnd(1, 3), slow: 0 };
  if (o) Object.assign(e, o);
  G.E.push(e); return e;
}
function spawnBoss(i) {
  const a = Math.random() * 6.283, d = viewR() * 0.8;
  const hp = [600, 2000, 5000][i], sz = [34, 44, 54][i];
  const e = spawn('boss', G.P.x + Math.cos(a) * d, G.P.y + Math.sin(a) * d, { hp, max: hp, r: sz, sc: sz / 34, boss: i, spd: 48 + i * 6, dmg: 18 + i * 6, xp: 60, t: 3, gold: i === 2 });
  G.boss = e; G.bosses++;
  banner(t().ev.boss, t().bossN[i]); Snd.boss(); G.shake = 14;
  $('#boss').classList.remove('hide'); $('#bossName').textContent = t().bossN[i];
}
function spawnTick(dt) {
  const T = G.time;
  const rate = 0.8 + T / 40 + Math.pow(T / 130, 2) * 1.8; // gnomes par seconde
  G.spawnAcc += rate * dt;
  while (G.spawnAcc >= 1) {
    G.spawnAcc--;
    const r = Math.random(); let ty = 'gnome';
    if (T > 40 && r < 0.14) ty = 'flamant';
    else if (T > 65 && r < 0.22) ty = 'lanceur';
    else if (T > 80 && r < 0.32) ty = 'costaud';
    else if (T > 115 && r < 0.42) ty = 'dynamite';
    spawn(ty);
  }
  while (G.events.length && G.time >= G.events[0][0]) {
    const [, k, n] = G.events.shift(), T2 = t().ev;
    if (k === 'horde') { banner(T2.horde[0], T2.horde[1]); const a = Math.random() * 6.283, d = viewR() + 60; for (let i = 0; i < n; i++) spawn('gnome', G.P.x + Math.cos(a) * d + rnd(-90, 90), G.P.y + Math.sin(a) * d + rnd(-90, 90)); }
    if (k === 'ring') { banner(T2.ring[0], T2.ring[1]); const d = viewR() * 0.75; for (let i = 0; i < n; i++) { const a = i / n * 6.283; spawn(i % 6 ? 'gnome' : 'costaud', G.P.x + Math.cos(a) * d, G.P.y + Math.sin(a) * d, { spd: 40 }); } }
    if (k === 'flam') { banner(T2.flam[0], ''); const side = Math.random() < 0.5 ? -1 : 1, d = viewR() + 40; for (let i = 0; i < n; i++) spawn('flamant', G.P.x + side * (d + rnd(0, 200)), G.P.y + rnd(-H / Z / 2, H / Z / 2), { dash: -side, spd: 200 }); }
    if (k === 'boss') spawnBoss(n);
    if (k === 'last') banner(T2.last[0], T2.last[1]);
  }
}
function hit(e, dmg, dx, dy, kb) {
  if (e.dead) return;
  const crit = Math.random() < S.crit; if (crit) dmg *= 2;
  e.hp -= dmg; e.flash = 0.08;
  if (kb && e.boss === undefined) { const d = Math.hypot(dx, dy) || 1; const k = kb / (e.ty === 'costaud' ? 3 : 1); e.kx += dx / d * k; e.ky += dy / d * k; }
  if (dmg >= 8 || crit) num(e.x, e.y - e.r * 2.6, dmg, crit);
  Snd.tink();
  if (e.hp <= 0) kill(e);
}
const SHARDS = { gnome: ['#e8303a', '#3f6fd8', '#fff', '#f8c8a0'], costaud: ['#2f9a3b', '#8a5a2a', '#fff', '#f2b48a'], lanceur: ['#ffcf3f', '#8a4ad8', '#fff'], dynamite: ['#222', '#d8502a', '#fff'], flamant: ['#ff7ab0', '#ff9ac0', '#fff'], boss: ['#ffcf3f', '#7a2ad8', '#fff', '#e8303a'] };
function kill(e) {
  e.dead = true; G.kills++; Snd.smash();
  const big = e.boss !== undefined;
  parts(e.x, e.y - e.r, big ? 60 : e.r > 14 ? 16 : 9, SHARDS[e.ty], big ? 300 : 150, big ? 1.4 : 0.8, big ? 6 : 3.5, big ? 380 : 240);
  if (e.ty !== 'flamant') G.parts.push({ x: e.x, y: e.y, z: e.r * 2.5, vx: rnd(-80, 80), vy: rnd(-40, 40), vz: rnd(220, 380), life: 1.1, max: 1.1, col: ETYPES[e.ty].hat, sz: e.r * 0.55, rot: 0, vr: rnd(-14, 14), hat: true });
  if (G.decals.length > 160) G.decals.shift();
  G.decals.push({ x: e.x, y: e.y, r: e.r * rnd(0.7, 1.1), t: 6, col: pick(SHARDS[e.ty]), a: Math.random() * 6 });
  if (e.ty === 'dynamite') boom(e.x, e.y, 60, 30 * S.dmg, '#ff7a2a');
  // butin
  if (big) {
    G.picks.push({ ty: 'chest', x: e.x, y: e.y }); G.boss = null; $('#boss').classList.add('hide'); Portal.happy();
    for (let i = 0; i < 12; i++) G.gems.push({ x: e.x + rnd(-40, 40), y: e.y + rnd(-40, 40), v: 10 });
    G.shake = 18; return;
  }
  const v = e.xp * (1 + G.time / 250); G.gems.push({ x: e.x, y: e.y, v });
  const r = Math.random();
  if (r < 0.025) G.picks.push({ ty: 'coin', x: e.x + 8, y: e.y });
  else if (r < 0.031) G.picks.push({ ty: 'pie', x: e.x, y: e.y });
  else if (r < 0.034) G.picks.push({ ty: 'magnet', x: e.x, y: e.y });
  else if (r < 0.0365) G.picks.push({ ty: 'bomb', x: e.x, y: e.y });
  else if (r < 0.039) G.picks.push({ ty: 'shroom', x: e.x, y: e.y });
  if (G.gems.length > 400) { // fusionne les vieilles graines pour ne pas ramer
    const a = G.gems.shift(), b = G.gems.shift(); G.gems.push({ x: a.x, y: a.y, v: a.v + b.v });
  }
}

// ---------- Armes ----------
function fireWeapons(dt) {
  const P = G.P, s = S;
  for (const id in P.weap) {
    const lv = P.weap[id], D = WEAP[id];
    G.wt[id] = (G.wt[id] || 0) - dt;
    if (id === 'radis' && G.wt[id] <= 0) {
      const tg = nearest(P.x, P.y, 420); if (!tg) continue;
      G.wt[id] = D.cd[lv] * s.cd;
      const n = D.n[lv], a0 = Math.atan2(tg.y - P.y, tg.x - P.x);
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.16; G.B.push({ ty: 'radis', x: P.x, y: P.y - 14, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, r: 7 * s.area, dmg: D.dmg[lv] * s.dmg, pierce: D.pierce[lv], life: 1.1, hit: new Set(), a }); }
      Snd.shoot();
    }
    if (id === 'pots' && G.wt[id] <= 0) {
      G.wt[id] = D.cd[lv] * s.cd;
      const vis = G.E.filter(e => !e.dead && Math.abs(e.x - P.x) < W / Z / 2 && Math.abs(e.y - P.y) < H / Z / 2);
      for (let i = 0; i < D.n[lv]; i++) { const e = vis.length ? pick(vis) : null; const x = e ? e.x : P.x + rnd(-150, 150), y = e ? e.y : P.y + rnd(-150, 150); G.fxs.push({ ty: 'pot', x, y, t: 0, max: 0.55 + i * 0.08, r: D.rad[lv] * s.area, dmg: D.dmg[lv] * s.dmg }); }
    }
    if (id === 'cochons' && G.wt[id] <= 0) {
      G.wt[id] = D.cd[lv] * s.cd;
      for (let i = 0; i < D.n[lv]; i++) {
        let best = null, bn = -1; // vise le paquet le plus gros parmi quelques candidats
        for (let k = 0; k < 8; k++) { const e = pick(G.E.length ? G.E : [null]); if (!e || e.dead) continue; if (Math.hypot(e.x - P.x, e.y - P.y) > 420) continue; let n = 0; nearAll(e.x, e.y, 70, () => n++); if (n > bn) { bn = n; best = e; } }
        const tx = best ? best.x : P.x + rnd(-200, 200), ty = best ? best.y : P.y + rnd(-200, 200);
        G.fxs.push({ ty: 'pig', x0: P.x, y0: P.y - 20, x: tx, y: ty, t: -i * 0.15, max: 0.75, r: D.rad[lv] * s.area, dmg: D.dmg[lv] * s.dmg });
      }
      Snd.oink();
    }
    if (id === 'rateau' && G.wt[id] <= 0) {
      G.wt[id] = D.cd[lv] * s.cd;
      const tg = nearest(P.x, P.y, 400), a0 = tg ? Math.atan2(tg.y - P.y, tg.x - P.x) : (P.face > 0 ? 0 : Math.PI);
      for (let i = 0; i < D.n[lv]; i++) { const a = a0 + i * 6.283 / D.n[lv]; G.rakes.push({ x: P.x, y: P.y, a, t: 0, d: 0, r: 16 * D.sz[lv] * s.area, dmg: D.dmg[lv] * s.dmg, rot: 0, cd: new Map(), back: false }); }
    }
  }
  // tondeuse : lames en orbite
  if (P.weap.tondeuse) {
    const lv = P.weap.tondeuse, D = WEAP.tondeuse, n = D.n[lv], R = D.rad[lv] * s.area, br = (lv >= 5 ? 16 : 11) * s.area;
    for (let i = 0; i < n; i++) {
      const a = G.t * 3.4 + i * 6.283 / n, bx = P.x + Math.cos(a) * R, by = P.y - 10 + Math.sin(a) * R * 0.8;
      nearAll(bx, by, br, e => { if ((e.cd.m || 0) > G.t) return; e.cd.m = G.t + 0.35; hit(e, D.dmg[lv] * s.dmg, e.x - P.x, e.y - P.y, 160); });
    }
  }
  // purin : dégâts continus autour du joueur
  if (P.weap.purin) {
    const lv = P.weap.purin, D = WEAP.purin, R = D.rad[lv] * s.area;
    G.purinT = (G.purinT || 0) - dt;
    if (G.purinT <= 0) { G.purinT = 0.25; nearAll(P.x, P.y, R, e => { hit(e, D.dps[lv] * s.dmg * 0.25, 0, 0, 0); if (lv >= 5) e.slow = 0.4; }); }
  }
  // abeilles
  if (P.weap.abeilles) {
    const lv = P.weap.abeilles, D = WEAP.abeilles;
    while (G.bees.length < D.n[lv]) G.bees.push({ x: P.x, y: P.y, vx: 0, vy: 0, tg: null, ph: Math.random() * 6 });
    for (const b of G.bees) {
      if (!b.tg || b.tg.dead || Math.hypot(b.tg.x - P.x, b.tg.y - P.y) > 380) { b.tg = null; let bd = 1e9; for (let k = 0; k < 10; k++) { const e = G.E[Math.random() * G.E.length | 0]; if (!e || e.dead) continue; const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < 320 && d < bd) { bd = d; b.tg = e; } } }
      b.ph += dt * 9;
      const tx = b.tg ? b.tg.x : P.x + Math.cos(b.ph * 0.4) * 40, ty = b.tg ? b.tg.y - b.tg.r : P.y - 30 + Math.sin(b.ph * 0.5) * 20;
      const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1, sp = lv >= 5 ? 420 : 300;
      b.vx += (dx / d * sp - b.vx) * Math.min(1, dt * 6); b.vy += (dy / d * sp - b.vy) * Math.min(1, dt * 6);
      b.x += b.vx * dt + Math.cos(b.ph) * 0.6; b.y += b.vy * dt + Math.sin(b.ph * 1.3) * 0.6;
      if (b.tg && d < b.tg.r + 6 && (b.tg.cd.b || 0) <= G.t) { b.tg.cd.b = G.t + 0.12; hit(b.tg, D.dmg[lv] * s.dmg, b.vx, b.vy, 40); b.vx *= -0.6; b.vy *= -0.6; }
    }
  }
}

// ---------- Mise à jour ----------
const input = { on: false, ox: 0, oy: 0, x: 0, y: 0, keys: {} };
function step(dt) {
  const P = G.P;
  G.t += dt; G.time += dt; S = stats();
  if (G.frenzy > 0) G.frenzy -= dt;
  // déplacement
  let mx = 0, my = 0;
  const k = input.keys;
  if (k.ArrowLeft || k.KeyA || k.KeyQ) mx--; if (k.ArrowRight || k.KeyD) mx++; if (k.ArrowUp || k.KeyW || k.KeyZ) my--; if (k.ArrowDown || k.KeyS) my++;
  if (input.on) { const dx = input.x - input.ox, dy = input.y - input.oy, d = Math.hypot(dx, dy); if (d > 6) { const m = Math.min(1, d / 45); mx = dx / d * m; my = dy / d * m; } }
  const ml = Math.hypot(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  P.vx = mx * S.spd; P.vy = my * S.spd; P.x += P.vx * dt; P.y += P.vy * dt;
  if (Math.abs(mx) > 0.1) P.face = mx > 0 ? 1 : -1;
  P.walk += Math.hypot(P.vx, P.vy) * dt * 0.07;
  if (P.inv > 0) P.inv -= dt;
  if (S.regen > 0) P.hp = Math.min(P.max, P.hp + S.regen * dt);
  spawnTick(dt);
  buildGrid();
  fireWeapons(dt);
  // ennemis
  for (const e of G.E) {
    if (e.dead) continue;
    e.flash -= dt; e.ph += dt * 8;
    let dx = P.x - e.x, dy = P.y - e.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    let sp = e.spd * (e.slow > 0 ? 0.45 : 1); if (e.slow > 0) e.slow -= dt;
    if (e.ty === 'flamant' && e.dash) { e.x += e.dash * sp * dt; if (Math.abs(e.x - P.x) > viewR() + 400) e.dead = true; }
    else if (e.ty === 'lanceur' && d < 230) { e.t -= dt; if (e.t <= 0) { e.t = rnd(2, 3); G.EB.push({ x: e.x, y: e.y - 20, vx: dx * 190, vy: dy * 190, life: 2.5, dmg: e.dmg, rot: 0 }); } e.x -= dx * sp * 0.3 * dt; e.y -= dy * sp * 0.3 * dt; }
    else if (e.boss !== undefined) {
      e.t -= dt;
      if (e.charge > 0) { e.charge -= dt; e.x += e.cx * 330 * dt; e.y += e.cy * 330 * dt; if (Math.random() < 0.3) parts(e.x, e.y, 1, ['#8a6a3a', '#6a4a2a'], 60, 0.5, 4, 80); }
      else if (e.t <= 0.8 && e.t > 0) { e.tele = 1; }
      else if (e.t <= 0) { e.tele = 0; e.charge = 0.7; e.cx = dx; e.cy = dy; e.t = rnd(3.5, 5); if (e.boss >= 1) for (let i = 0; i < 4 + e.boss * 3; i++) spawn('gnome', e.x + rnd(-50, 50), e.y + rnd(-50, 50)); }
      else { e.x += dx * sp * dt; e.y += dy * sp * dt; }
    }
    else { e.x += dx * sp * dt; e.y += dy * sp * dt; }
    e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt);
    // contact
    const rr = e.r * 0.8 + 12;
    if (d < rr) {
      if (e.ty === 'dynamite') { e.hp = 0; kill(e); hurt(e.dmg); continue; }
      hurt.src = e.ty + (e.charge > 0 ? '-charge' : ''); hurt(e.dmg);
      if (d < rr * 0.7) { e.x -= dx * (rr * 0.7 - d); e.y -= dy * (rr * 0.7 - d); }
    }
    // trop loin derrière : on le remet devant (évite de traîner des gnomes perdus)
    if (d > viewR() * 2.2 && e.boss === undefined) { const a = Math.random() * 6.283, vr = viewR() + 40; e.x = P.x + Math.cos(a) * vr; e.y = P.y + Math.sin(a) * vr; }
  }
  // séparation (les gnomes se poussent entre eux)
  for (const [, a] of grid) {
    if (a.length < 2) continue;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length && j < i + 8; j++) {
      const p = a[i], q = a[j], dx = q.x - p.x, dy = q.y - p.y, rr = (p.r + q.r) * 0.75, d2 = dx * dx + dy * dy;
      if (d2 < rr * rr && d2 > 0.01) { const d = Math.sqrt(d2), o = (rr - d) / d * 0.5; const pb = p.boss !== undefined, qb = q.boss !== undefined; if (!pb) { p.x -= dx * o; p.y -= dy * o; } if (!qb) { q.x += dx * o; q.y += dy * o; } }
    }
  }
  G.E = G.E.filter(e => !e.dead);
  // projectiles
  for (const b of G.B) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    nearAll(b.x, b.y, b.r, e => { if (b.pierce <= 0 || b.hit.has(e)) return; b.hit.add(e); b.pierce--; hit(e, b.dmg, b.vx, b.vy, 120); parts(b.x, b.y, 2, ['#ff6b9a', '#fff'], 80, 0.3, 2, 80); });
    if (b.pierce <= 0) b.life = 0;
  }
  G.B = G.B.filter(b => b.life > 0);
  for (const r of G.rakes) {
    r.t += dt; r.rot += dt * 18;
    const out = 0.55, sp = 420;
    if (r.t < out) { r.x += Math.cos(r.a) * sp * dt * (1 - r.t / out * 0.7); r.y += Math.sin(r.a) * sp * dt * (1 - r.t / out * 0.7); }
    else { const dx = P.x - r.x, dy = P.y - r.y, d = Math.hypot(dx, dy) || 1; r.x += dx / d * sp * 1.1 * dt; r.y += dy / d * sp * 1.1 * dt; if (d < 20) r.done = true; }
    if (r.t > 3) r.done = true;
    nearAll(r.x, r.y, r.r, e => { const n = r.cd.get(e) || 0; if (n > G.t) return; r.cd.set(e, G.t + 0.3); hit(e, r.dmg, e.x - r.x, e.y - r.y, 140); });
  }
  G.rakes = G.rakes.filter(r => !r.done);
  for (const b of G.EB) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.rot += dt * 10;
    if (Math.hypot(b.x - P.x, b.y - P.y + 12) < 14) { b.life = 0; hurt(b.dmg); }
  }
  G.EB = G.EB.filter(b => b.life > 0);
  // effets à retardement : pots et cochons
  for (const f of G.fxs) {
    f.t += dt;
    if ((f.ty === 'pot' || f.ty === 'pig') && f.t >= f.max && !f.done) {
      f.done = true; boom(f.x, f.y, f.r, f.dmg, f.ty === 'pig' ? '#ff6b9a' : '#ffcf3f');
      if (f.ty === 'pig') parts(f.x, f.y, 10, ['#ff9ac0', '#ff6b9a'], 260, 0.9, 4, 300);
      else parts(f.x, f.y, 8, ['#c8602a', '#8a3a1a', '#5ad16a'], 200, 0.8, 4, 260);
    }
  }
  G.fxs = G.fxs.filter(f => f.ty === 'boom' ? f.t < f.max : !f.done || f.t < f.max + 0.01);
  // graines (xp)
  const mag2 = S.mag * S.mag;
  for (const g of G.gems) {
    const dx = P.x - g.x, dy = P.y - 10 - g.y, d2 = dx * dx + dy * dy;
    if (g.pull || d2 < mag2) { g.pull = true; const d = Math.sqrt(d2) || 1, sp = 380 + (g.sp = (g.sp || 0) + dt * 600); g.x += dx / d * sp * dt; g.y += dy / d * sp * dt; if (d < 14) { g.got = true; gainXp(g.v); Snd.gem(); } }
  }
  G.gems = G.gems.filter(g => !g.got);
  for (const p of G.picks) {
    const d = Math.hypot(P.x - p.x, P.y - 10 - p.y);
    if (d < 28 || (p.ty === 'coin' && d < S.mag)) { p.got = true; pickup(p); }
  }
  G.picks = G.picks.filter(p => !p.got);
  // fin
  if (G.time >= WIN_T) { victory(); return; }
  if (G.pending > 0 && G.state === 'run') openLevel();
}
function hurt(dmg) {
  const P = G.P; if (P.inv > 0 || G.state !== 'run') return;
  dmg = Math.max(1, dmg - save.lv.armure); (G.dmgLog = G.dmgLog || {})[hurt.src || '?'] = ((G.dmgLog || {})[hurt.src || '?'] || 0) + dmg;
  P.hp -= dmg; P.inv = 0.45; G.flash = 0.25; G.shake = Math.max(G.shake, 7); Snd.hurt();
  parts(P.x, P.y - 14, 6, ['#ff9ac0', '#ff6b9a', '#fff'], 120, 0.5, 3, 160);
  if (P.hp <= 0) { P.hp = 0; die(); }
}
function gainXp(v) {
  const P = G.P; P.xp += v * (1 + 0.08 * save.lv.xp);
  while (P.xp >= P.next) { P.xp -= P.next; P.lvl++; P.next = Math.round(4 + P.lvl * 4 + Math.pow(P.lvl, 1.5)); G.pending++; }
}
function pickup(p) {
  const T = t().ev, P = G.P;
  if (p.ty === 'coin') { G.coins += 2; Snd.gem(); }
  if (p.ty === 'pie') { P.hp = Math.min(P.max, P.hp + 40); banner(T.heal[0], T.heal[1]); Snd.buy(); }
  if (p.ty === 'magnet') { for (const g of G.gems) g.pull = true; banner(T.magnet[0]); Snd.buy(); }
  if (p.ty === 'shroom') { G.frenzy = 8; banner(T.frenzy[0], T.frenzy[1]); Snd.level(); }
  if (p.ty === 'bomb') { // frappe de cochons : tous les gnomes visibles explosent
    banner(T.bomb[0]); Snd.oink();
    let i = 0; for (const e of G.E) if (Math.abs(e.x - P.x) < W / Z / 2 + 20 && Math.abs(e.y - P.y) < H / Z / 2 + 20) { if (i++ < 14) G.fxs.push({ ty: 'pig', x0: P.x + rnd(-300, 300), y0: P.y - 400, x: e.x, y: e.y, t: -i * 0.05, max: 0.5, r: 90, dmg: 9999 }); else { const tg = e; G.fxs.push({ ty: 'pig', x0: P.x, y0: P.y - 400, x: tg.x, y: tg.y, t: -0.8, max: 0.5, r: 40, dmg: 9999 }); } if (i > 40) break; }
  }
  if (p.ty === 'chest') { banner(t().ev.chest[0], t().ev.chest[1]); G.pending += G.bosses >= 2 ? 3 : 2; G.coins += 20; Snd.win(); }
}

// ---------- Niveaux : choix d'améliorations ----------
function options() {
  const P = G.P, pool = [];
  const nW = Object.keys(P.weap).length;
  for (const id in WEAP) { const lv = P.weap[id] || 0; if (lv >= 5) continue; if (!lv && nW >= MAXW) continue; pool.push({ k: 'w', id, lv: lv + 1, wgt: lv ? 3 : 2 }); }
  for (const id in PASS) { const lv = P.pass[id] || 0; if (lv >= PMAX) continue; pool.push({ k: 'p', id, lv: lv + 1, wgt: lv ? 2 : 1.5 }); }
  const out = [];
  while (out.length < 3 && pool.length) {
    let s = 0; for (const o of pool) s += o.wgt; let r = Math.random() * s, i = 0;
    for (; i < pool.length - 1; i++) { r -= pool[i].wgt; if (r <= 0) break; }
    out.push(pool.splice(i, 1)[0]);
  }
  if (out.length < 3) out.push({ k: 'g', id: 'gold' }); if (out.length < 3) out.push({ k: 'g', id: 'pie' });
  return out;
}
let curOpts = [];
function openLevel() {
  G.state = 'lvl'; Snd.level(); input.on = false;
  curOpts = options(); renderLevel(); show('#lvl');
}
function renderLevel() {
  const T = t(), L = $('#cards'); L.innerHTML = '';
  $('#lvTitle').textContent = T.lvTitle(Math.max(1, G.P.lvl - G.pending + 1));
  for (const o of curOpts) {
    const d = document.createElement('div'); d.className = 'item card';
    let ic, name, desc, tag = '';
    if (o.k === 'w') { ic = WEAP[o.id].ic; name = T.Wn[o.id][0]; desc = T.Wn[o.id][1][o.lv - 1]; if (o.lv === 1) { tag = T.newT; d.classList.add('new'); } else if (o.lv === 5) { tag = T.evoT; d.classList.add('evo'); } else tag = T.lvl(o.lv); }
    else if (o.k === 'p') { ic = PASS[o.id]; name = T.Pn[o.id][0]; desc = T.Pn[o.id][1]; tag = o.lv === 1 ? T.newT : T.lvl(o.lv); if (o.lv === 1) d.classList.add('new'); }
    else { ic = o.id === 'gold' ? '💰' : '🥧'; name = T[o.id][0]; desc = T[o.id][1]; }
    const i = document.createElement('span'); i.className = 'ic'; i.textContent = ic;
    const tx = document.createElement('div'); tx.className = 'tx'; const b = document.createElement('b'); b.textContent = name;
    if (tag) { const g = document.createElement('span'); g.className = 'tag'; g.textContent = tag; b.append(g); }
    const s = document.createElement('small'); s.textContent = desc; tx.append(b, s);
    d.append(i, tx); d.onclick = () => choose(o); L.append(d);
  }
  $('#rerollBtn').textContent = T.reroll(G.rerolls); $('#rerollBtn').disabled = G.rerolls <= 0;
  $('#rerollAd').textContent = T.rerollAd; $('#rerollAd').classList.toggle('hide', G.adReroll);
}
function choose(o) {
  if (Portal.busy) return;
  const P = G.P;
  if (o.k === 'w') { P.weap[o.id] = o.lv; if (o.lv === 5) { banner(t().evoT + ' !', t().Wn[o.id][0]); G.shake = 8; } }
  else if (o.k === 'p') { P.pass[o.id] = o.lv; if (o.id === 'potager') { P.max += 25; P.hp = Math.min(P.max, P.hp + 40); } }
  else if (o.id === 'gold') G.coins += 40;
  else P.hp = Math.min(P.max, P.hp + 50);
  Snd.buy(); S = stats(); G.pending--; invUpdate();
  if (G.pending > 0) { curOpts = options(); renderLevel(); return; }
  G.state = 'run'; show(null);
}
function invUpdate() {
  const P = G.P, mk = (el, big) => {
    el.innerHTML = '';
    for (const id in P.weap) { const s = document.createElement('span'); s.textContent = WEAP[id].ic; const u = document.createElement('sup'); u.textContent = P.weap[id] >= 5 ? '★' : P.weap[id]; s.append(u); el.append(s); }
    for (const id in P.pass) { const s = document.createElement('span'); s.textContent = PASS[id]; const u = document.createElement('sup'); u.textContent = P.pass[id]; s.append(u); el.append(s); }
  };
  mk($('#inv')); mk($('#pInv'));
}

// ---------- Dessin ----------
function hash(i, j) { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function drawGround(camX, camY, vw, vh) {
  cx.fillStyle = '#5cb84a'; cx.fillRect(camX - vw / 2 - 10, camY - vh / 2 - 10, vw + 20, vh + 20);
  const T = 120, i0 = Math.floor((camX - vw / 2) / T) - 1, i1 = Math.floor((camX + vw / 2) / T) + 1, j0 = Math.floor((camY - vh / 2) / T) - 1, j1 = Math.floor((camY + vh / 2) / T) + 1;
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const h = hash(i, j), x = i * T, y = j * T;
    // carrés de tonte alternés
    if ((i + j) & 1) { cx.fillStyle = '#56ad44'; cx.fillRect(x, y, T, T); }
    const h2 = hash(j + 7, i - 3), h3 = hash(i * 3 + 1, j * 5 + 2);
    cx.fillStyle = '#3f8a3a';
    for (let k = 0; k < 3; k++) { const gx = x + hash(i + k * 11, j) * T, gy = y + hash(i, j + k * 13) * T; cx.beginPath(); cx.moveTo(gx - 4, gy); cx.lineTo(gx - 1, gy - 8); cx.lineTo(gx + 1, gy); cx.lineTo(gx + 4, gy - 6); cx.lineTo(gx + 5, gy); cx.fill(); }
    if (h < 0.35) { const fx = x + h2 * T, fy = y + h3 * T, c = ['#fff', '#ffcf3f', '#ff6b9a', '#b07aff'][(h * 40 | 0) % 4]; cx.fillStyle = c; for (let p = 0; p < 5; p++) { const a = p * 1.256; cx.beginPath(); cx.arc(fx + Math.cos(a) * 3.5, fy + Math.sin(a) * 3.5, 2.6, 0, 7); cx.fill(); } cx.fillStyle = '#ffcf3f'; cx.beginPath(); cx.arc(fx, fy, 2, 0, 7); cx.fill(); }
    if (h > 0.93) { cx.fillStyle = '#9a9a8a'; cx.beginPath(); cx.ellipse(x + h3 * T, y + h2 * T, 10, 7, 0, 0, 7); cx.fill(); cx.fillStyle = '#b8b8a8'; cx.beginPath(); cx.ellipse(x + h3 * T - 2, y + h2 * T - 2, 6, 4, 0, 0, 7); cx.fill(); }
    if (h > 0.86 && h < 0.89) { // potager : rang de carottes
      for (let p = 0; p < 4; p++) { const px = x + 20 + p * 16, py = y + h2 * 80 + 20; cx.fillStyle = '#7a4a24'; cx.beginPath(); cx.ellipse(px, py, 7, 4, 0, 0, 7); cx.fill(); cx.fillStyle = '#2f9a3b'; cx.fillRect(px - 1, py - 8, 2, 7); cx.fillRect(px - 4, py - 6, 2, 5); cx.fillRect(px + 2, py - 6, 2, 5); }
    }
  }
}
function drawPig(x, y, face, walk, hero, hurtF) {
  const bob = Math.abs(Math.sin(walk * 2)) * 3;
  cx.save(); cx.translate(x, y); cx.scale(face, 1);
  cx.lineJoin = 'round'; cx.lineWidth = 2; cx.strokeStyle = '#4a2a14';
  const pink = hurtF ? '#fff' : '#ff9ac0', dark = '#e8739a';
  // pattes
  const l = Math.sin(walk * 2) * 4;
  cx.fillStyle = dark; cx.fillRect(-9 + l, -6, 6, 6); cx.fillRect(3 - l, -6, 6, 6);
  // corps (salopette)
  cx.fillStyle = pink; cx.beginPath(); cx.ellipse(0, -16 - bob, 13, 12, 0, 0, 7); cx.fill(); cx.stroke();
  const over = { gaston: '#3f6fd8', mamie: '#b05aff', bob: '#e8a030', capitaine: '#5a3a1a', ninja: '#222' }[hero] || '#3f6fd8';
  cx.fillStyle = over; cx.beginPath(); cx.ellipse(0, -12 - bob, 12, 7.5, 0, 0, Math.PI); cx.fill(); cx.fillRect(-7, -20 - bob, 14, 9); cx.strokeRect(-7, -20 - bob, 14, 9);
  // tête
  const hy = -32 - bob;
  cx.fillStyle = pink; cx.beginPath(); cx.arc(2, hy, 11, 0, 7); cx.fill(); cx.stroke();
  cx.beginPath(); cx.moveTo(-6, hy - 7); cx.lineTo(-10, hy - 16); cx.lineTo(-1, hy - 10); cx.fill(); cx.stroke();
  cx.fillStyle = dark; cx.beginPath(); cx.ellipse(12, hy + 2, 5, 4.5, 0, 0, 7); cx.fill(); cx.stroke();
  cx.fillStyle = '#4a2a14'; cx.beginPath(); cx.arc(10.5, hy + 2, 1.1, 0, 7); cx.arc(13.5, hy + 2, 1.1, 0, 7); cx.arc(5, hy - 3, 1.8, 0, 7); cx.fill();
  // chapeau selon le héros
  if (hero === 'gaston') { cx.fillStyle = '#f2d06a'; cx.beginPath(); cx.ellipse(1, hy - 9, 16, 4, 0, 0, 7); cx.fill(); cx.stroke(); cx.beginPath(); cx.ellipse(1, hy - 12, 8, 6, 0, Math.PI, 0); cx.fill(); cx.stroke(); cx.fillStyle = '#e8303a'; cx.fillRect(-7, hy - 12, 16, 2.5); }
  else if (hero === 'mamie') { cx.fillStyle = '#ddd'; cx.beginPath(); cx.arc(-2, hy - 10, 7, 0, 7); cx.fill(); cx.stroke(); cx.strokeStyle = '#4a2a14'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(5, hy - 3, 3.2, 0, 7); cx.stroke(); }
  else if (hero === 'bob') { cx.fillStyle = '#e8303a'; cx.beginPath(); cx.ellipse(1, hy - 7, 10, 7, 0, Math.PI, 0); cx.fill(); cx.stroke(); cx.fillRect(4, hy - 8, 12, 3); }
  else if (hero === 'capitaine') { cx.fillStyle = '#222'; cx.beginPath(); cx.moveTo(-14, hy - 6); cx.quadraticCurveTo(1, hy - 26, 16, hy - 6); cx.quadraticCurveTo(1, hy - 11, -14, hy - 6); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(1, hy - 12, 2.5, 0, 7); cx.fill(); }
  else if (hero === 'ninja') { cx.fillStyle = '#e8303a'; cx.fillRect(-9, hy - 7, 22, 4); cx.beginPath(); cx.moveTo(-9, hy - 6); cx.lineTo(-18, hy - 9 + Math.sin(walk * 3) * 3); cx.lineTo(-17, hy - 3); cx.fill(); }
  cx.restore();
}
function render() {
  const P = G.P || { x: 0, y: 0, face: 1, walk: G.t * 3, hero: save.hero, hp: 1, max: 1, inv: 0 };
  const vw = W / Z, vh = H / Z;
  let sx = 0, sy = 0; if (G.shake > 0) { sx = rnd(-1, 1) * G.shake; sy = rnd(-1, 1) * G.shake; }
  const camX = P.x + sx, camY = P.y - 14 + sy;
  cx.setTransform(DPR * Z, 0, 0, DPR * Z, DPR * (W / 2 - camX * Z), DPR * (H / 2 - camY * Z));
  drawGround(camX, camY, vw, vh);
  // purin
  if (P.weap && P.weap.purin) {
    const lv = P.weap.purin, R = WEAP.purin.rad[lv] * S.area;
    cx.fillStyle = lv >= 5 ? 'rgba(110,80,20,.45)' : 'rgba(120,90,30,.33)'; cx.beginPath(); cx.ellipse(P.x, P.y, R, R * 0.8, 0, 0, 7); cx.fill();
    cx.fillStyle = 'rgba(150,200,60,.5)'; for (let i = 0; i < 6; i++) { const a = G.t * 0.7 + i, rr = R * (0.3 + 0.6 * ((i * 0.37 + G.t * 0.2) % 1)); cx.beginPath(); cx.arc(P.x + Math.cos(a) * rr, P.y + Math.sin(a) * rr * 0.8, 3 + (i % 3), 0, 7); cx.fill(); }
  }
  // éclats au sol
  for (const d of G.decals) { cx.globalAlpha = Math.min(1, d.t / 2) * 0.8; cx.fillStyle = d.col; for (let i = 0; i < 4; i++) { const a = d.a + i * 1.7; cx.fillRect(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r * 0.6, 3, 2); } }
  cx.globalAlpha = 1;
  // ombres des pots et cochons qui tombent
  for (const f of G.fxs) if ((f.ty === 'pot' || f.ty === 'pig') && f.t > 0 && !f.done) { const k = clamp(f.t / f.max, 0, 1); cx.fillStyle = `rgba(200,30,30,${0.15 + k * 0.25})`; cx.beginPath(); cx.ellipse(f.x, f.y, f.r * k, f.r * k * 0.7, 0, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(200,30,30,.6)'; cx.lineWidth = 1.5; cx.beginPath(); cx.ellipse(f.x, f.y, f.r, f.r * 0.7, 0, 0, 7); cx.stroke(); }
  // graines
  for (const g of G.gems) { const c = g.v >= 10 ? '#e8303a' : g.v >= 3 ? '#3fa9ff' : '#7ee06a'; const s = g.v >= 10 ? 7 : g.v >= 3 ? 5.5 : 4.5; cx.fillStyle = c; cx.strokeStyle = '#1a4a20'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(g.x, g.y - s); cx.lineTo(g.x + s * 0.7, g.y); cx.lineTo(g.x, g.y + s); cx.lineTo(g.x - s * 0.7, g.y); cx.closePath(); cx.fill(); cx.stroke(); }
  // objets
  cx.font = '22px system-ui'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const icons = { coin: '🪙', pie: '🥧', magnet: '🧲', bomb: '🐷', shroom: '🍄', chest: '🎁' };
  for (const p of G.picks) { const b = Math.sin(G.t * 5 + p.x) * 3; if (p.ty === 'chest') { cx.font = '36px system-ui'; cx.fillText(icons[p.ty], p.x, p.y - 14 + b); cx.font = '22px system-ui'; } else cx.fillText(icons[p.ty], p.x, p.y - 10 + b); }
  // entités triées par profondeur
  const ents = [];
  for (const e of G.E) if (Math.abs(e.x - camX) < vw / 2 + 60 && Math.abs(e.y - camY) < vh / 2 + 90) ents.push(e);
  ents.push(P); ents.sort((a, b) => a.y - b.y);
  for (const e of ents) {
    if (e === P) { if (G.state !== 'menu' || G.P) { cx.fillStyle = 'rgba(0,0,0,.22)'; cx.beginPath(); cx.ellipse(P.x, P.y, 14, 5, 0, 0, 7); cx.fill(); } drawPig(P.x, P.y, P.face, P.walk, P.hero, P.inv > 0.3); continue; }
    const sp = sprite(e.ty, e.flash > 0, e.gold), sc = e.sc || 1;
    const bob = Math.abs(Math.sin(e.ph)) * 2.5, sq = 1 + Math.sin(e.ph * 2) * 0.04;
    cx.fillStyle = 'rgba(0,0,0,.22)'; cx.beginPath(); cx.ellipse(e.x, e.y, e.r * 0.9, e.r * 0.35, 0, 0, 7); cx.fill();
    if (e.tele) { cx.strokeStyle = '#e8303a'; cx.lineWidth = 3; cx.beginPath(); cx.arc(e.x, e.y - e.r, e.r * 1.6 + Math.sin(G.t * 30) * 3, 0, 7); cx.stroke(); }
    const flip = e.x > P.x ? -1 : 1;
    if (flip < 0) { cx.save(); cx.translate(e.x, 0); cx.scale(-1, 1); cx.drawImage(sp.c, -sp.w * sc / 2, e.y - sp.h * sq - bob, sp.w * sc, sp.h * sq); cx.restore(); }
    else cx.drawImage(sp.c, e.x - sp.w * sc / 2, e.y - sp.h * sq - bob, sp.w * sc, sp.h * sq);
    if (e.boss !== undefined) { cx.fillStyle = '#4a2a14'; cx.fillRect(e.x - 30, e.y + 6, 60, 6); cx.fillStyle = '#e8303a'; cx.fillRect(e.x - 29, e.y + 7, 58 * Math.max(0, e.hp / e.max), 4); }
  }
  // barre de vie du joueur
  if (G.P && G.state !== 'menu') { const k = P.hp / P.max; cx.fillStyle = '#4a2a14'; cx.fillRect(P.x - 18, P.y + 6, 36, 6); cx.fillStyle = k > 0.5 ? '#5ad16a' : k > 0.25 ? '#ffcf3f' : '#e8303a'; cx.fillRect(P.x - 17, P.y + 7, 34 * k, 4); }
  // tondeuse
  if (P.weap && P.weap.tondeuse) {
    const lv = P.weap.tondeuse, D = WEAP.tondeuse, n = D.n[lv], R = D.rad[lv] * S.area, br = (lv >= 5 ? 16 : 11) * S.area;
    for (let i = 0; i < n; i++) {
      const a = G.t * 3.4 + i * 6.283 / n, bx = P.x + Math.cos(a) * R, by = P.y - 10 + Math.sin(a) * R * 0.8;
      cx.save(); cx.translate(bx, by); cx.rotate(G.t * 25);
      cx.fillStyle = lv >= 5 ? '#ff7a2a' : '#c8c8d0'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 1.5;
      cx.beginPath(); for (let k = 0; k < 3; k++) { const b = k * 2.094; cx.moveTo(0, 0); cx.lineTo(Math.cos(b) * br, Math.sin(b) * br); cx.lineTo(Math.cos(b + 0.5) * br * 0.7, Math.sin(b + 0.5) * br * 0.7); } cx.closePath(); cx.fill(); cx.stroke();
      cx.restore();
      if (lv >= 5) parts(bx, by, Math.random() < 0.3 ? 1 : 0, ['#ff7a2a', '#ffcf3f'], 30, 0.3, 3, 40);
    }
  }
  // radis
  for (const b of G.B) { cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = '#ff4f86'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 1.2; cx.beginPath(); cx.ellipse(0, 0, 7 * (b.r / 7), 5 * (b.r / 7), 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#2f9a3b'; cx.beginPath(); cx.moveTo(-6, 0); cx.lineTo(-12, -4); cx.lineTo(-11, 4); cx.fill(); cx.restore(); }
  // râteaux
  for (const r of G.rakes) { cx.save(); cx.translate(r.x, r.y - 12); cx.rotate(r.rot); const s = r.r / 16; cx.strokeStyle = '#8a5a2a'; cx.lineWidth = 3 * s; cx.beginPath(); cx.moveTo(-16 * s, 0); cx.lineTo(10 * s, 0); cx.stroke(); cx.strokeStyle = '#888'; cx.lineWidth = 2 * s; cx.beginPath(); cx.moveTo(10 * s, -8 * s); cx.lineTo(10 * s, 8 * s); for (let k = -8; k <= 8; k += 4) { cx.moveTo(10 * s, k * s); cx.lineTo(16 * s, k * s); } cx.stroke(); cx.restore(); }
  // abeilles
  for (const b of G.bees) { cx.fillStyle = '#ffcf3f'; cx.strokeStyle = '#222'; cx.lineWidth = 1; cx.beginPath(); cx.ellipse(b.x, b.y, 5, 3.5, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#222'; cx.fillRect(b.x - 1, b.y - 3.5, 2, 7); cx.fillStyle = 'rgba(255,255,255,.8)'; cx.beginPath(); cx.ellipse(b.x - 1, b.y - 5 + Math.sin(G.t * 60) * 1.5, 3, 2, 0, 0, 7); cx.fill(); }
  // projectiles ennemis (chapeaux pointus lancés)
  for (const b of G.EB) { cx.save(); cx.translate(b.x, b.y); cx.rotate(b.rot); cx.fillStyle = '#ffcf3f'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(-6, 5); cx.lineTo(0, -9); cx.lineTo(6, 5); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); }
  // pots et cochons en chute
  for (const f of G.fxs) {
    if ((f.ty === 'pot' || f.ty === 'pig') && f.t > 0 && !f.done) {
      const k = clamp(f.t / f.max, 0, 1);
      if (f.ty === 'pot') { const y = f.y - (1 - k) * 420; cx.fillStyle = '#c8602a'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(f.x - 9, y - 14); cx.lineTo(f.x + 9, y - 14); cx.lineTo(f.x + 6, y); cx.lineTo(f.x - 6, y); cx.closePath(); cx.fill(); cx.stroke(); cx.fillStyle = '#5ad16a'; cx.beginPath(); cx.arc(f.x - 3, y - 17, 4, 0, 7); cx.arc(f.x + 3, y - 18, 4, 0, 7); cx.fill(); }
      else { const x = f.x0 + (f.x - f.x0) * k, y = f.y0 + (f.y - f.y0) * k - Math.sin(k * Math.PI) * 140; cx.save(); cx.translate(x, y); cx.rotate(k * 8); cx.fillStyle = '#ff9ac0'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 1.5; cx.beginPath(); cx.ellipse(0, 0, 10, 8, 0, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#e8739a'; cx.beginPath(); cx.ellipse(9, 0, 3.5, 3, 0, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(-3, -8, 7, 3, -0.4, 0, 7); cx.fill(); cx.restore(); }
    }
    if (f.ty === 'boom') { const k = f.t / f.max; cx.globalAlpha = 1 - k; cx.fillStyle = f.col; cx.beginPath(); cx.ellipse(f.x, f.y, f.r * (0.5 + k * 0.6), f.r * (0.5 + k * 0.6) * 0.75, 0, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(f.x, f.y, f.r * 0.4 * (1 - k), f.r * 0.3 * (1 - k), 0, 0, 7); cx.fill(); cx.globalAlpha = 1; }
  }
  // débris de céramique et chapeaux volants
  for (const q of G.parts) {
    cx.globalAlpha = Math.min(1, q.life / q.max * 2); cx.fillStyle = q.col;
    if (q.hat) { cx.save(); cx.translate(q.x, q.y - q.z); cx.rotate(q.rot); cx.strokeStyle = '#3a2010'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(-q.sz * 0.6, q.sz * 0.5); cx.lineTo(0, -q.sz * 1.3); cx.lineTo(q.sz * 0.6, q.sz * 0.5); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); }
    else { cx.save(); cx.translate(q.x, q.y - q.z); cx.rotate(q.rot); cx.beginPath(); cx.moveTo(-q.sz, -q.sz * 0.5); cx.lineTo(q.sz, -q.sz * 0.3); cx.lineTo(0, q.sz * 0.7); cx.closePath(); cx.fill(); cx.restore(); }
  }
  cx.globalAlpha = 1;
  // nombres de dégâts
  cx.textAlign = 'center'; cx.lineJoin = 'round';
  for (const n of G.nums) { cx.globalAlpha = Math.min(1, n.t * 3); cx.font = (n.crit ? '900 17px' : '900 12px') + ' Nunito,system-ui'; cx.lineWidth = 3; cx.strokeStyle = '#4a2a14'; cx.strokeText(n.v, n.x, n.y); cx.fillStyle = n.crit ? '#ffcf3f' : '#fff'; cx.fillText(n.v, n.x, n.y); }
  cx.globalAlpha = 1;
  // écran
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (G.flash > 0) { cx.fillStyle = `rgba(232,48,58,${G.flash})`; cx.fillRect(0, 0, W, H); }
  if (G.P && G.state === 'run' && G.P.hp / G.P.max < 0.3) { const a = 0.25 + Math.sin(G.t * 8) * 0.1; const gr = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7); gr.addColorStop(0, 'rgba(232,48,58,0)'); gr.addColorStop(1, `rgba(232,48,58,${a})`); cx.fillStyle = gr; cx.fillRect(0, 0, W, H); }
  // joystick
  if (input.on && G.state === 'run') {
    cx.globalAlpha = 0.35; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(input.ox, input.oy, 45, 0, 7); cx.fill();
    const dx = input.x - input.ox, dy = input.y - input.oy, d = Math.hypot(dx, dy), m = Math.min(d, 45) / (d || 1);
    cx.globalAlpha = 0.7; cx.beginPath(); cx.arc(input.ox + dx * m, input.oy + dy * m, 20, 0, 7); cx.fill(); cx.globalAlpha = 1;
  }
  cv.style.filter = G.frenzy > 0 ? `hue-rotate(${(G.t * 200) % 360}deg) saturate(1.5)` : '';
}

// ---------- Boucle ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.state === 'run') { step(dt / 2); if (G.state === 'run') step(dt / 2); hudUpdate(); }
  else if (G.state === 'menu') menuAnim(dt);
  else G.t += dt * 0; // pause : rien ne bouge
  if (G.state === 'run' || G.state === 'menu' || G.state === 'result') {
    for (const q of G.parts) { q.life -= dt; q.vz -= 900 * dt; q.z += q.vz * dt; if (q.z < 0) { q.z = 0; q.vz *= -0.35; q.vx *= 0.6; q.vy *= 0.6; } q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt * (q.z > 0 ? 1 : 0.1); }
    G.parts = G.parts.filter(q => q.life > 0);
    for (const n of G.nums) { n.t -= dt; n.y -= 40 * dt; } G.nums = G.nums.filter(n => n.t > 0);
    for (const d of G.decals) d.t -= dt; G.decals = G.decals.filter(d => d.t > 0);
    G.shake = Math.max(0, G.shake - dt * 40); G.flash = Math.max(0, G.flash - dt * 1.5);
  }
  render();
  requestAnimationFrame(loop);
}
// Au menu : le cochon court en rond pendant que des gnomes éclatent autour
function menuAnim(dt) {
  G.t += dt;
  if (!G.P) { G.P = { x: 0, y: 0, face: 1, walk: 0, hero: save.hero, hp: 1, max: 1, inv: 0, weap: { tondeuse: 3 }, pass: {}, lvl: 1, xp: 0, next: 5 }; S = stats(); }
  const P = G.P; P.hero = save.hero;
  P.x = Math.cos(G.t * 0.4) * 60; P.y = Math.sin(G.t * 0.4) * 40; P.face = Math.sin(G.t * 0.4) < 0 ? 1 : -1; P.walk += dt * 6;
  if (G.E.length < 14 && Math.random() < 0.05) { const a = Math.random() * 6.283; spawn(Math.random() < 0.2 ? 'flamant' : 'gnome', P.x + Math.cos(a) * 260, P.y + Math.sin(a) * 260, { hp: 5, max: 5, spd: 35 }); }
  buildGrid(); fireWeapons(dt);
  for (const e of G.E) { const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1; e.x += dx / d * e.spd * dt + e.kx * dt; e.y += dy / d * e.spd * dt + e.ky * dt; e.kx *= 0.9; e.ky *= 0.9; e.ph += dt * 8; e.flash -= dt; }
  G.E = G.E.filter(e => !e.dead); G.gems = [];
  G.picks = [];
}

function hudUpdate() {
  const P = G.P;
  $('#hKills').textContent = G.kills; $('#hCoins').textContent = G.coins + Math.floor(G.kills / 8);
  const left = WIN_T - G.time; $('#hTime').textContent = fmt(left); $('.pill.timer').classList.toggle('low', left < 30);
  $('#xpbar i').style.width = (P.xp / P.next * 100) + '%'; $('#hLv').textContent = (LANG === 'fr' ? 'Niv. ' : 'Lv. ') + P.lvl;
  if (G.boss) $('#boss i').style.width = Math.max(0, G.boss.hp / G.boss.max * 100) + '%';
}

// ---------- Interface ----------
const PANELS = ['#menu', '#shop', '#result', '#revive', '#more', '#lvl', '#pause'];
const show = id => { for (const s of PANELS) $(s).classList.toggle('hide', s !== id); const inGame = !id || id === '#lvl' || id === '#pause' || id === '#revive'; $('#hud').classList.toggle('hide', !inGame); };
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const giftAmt = () => 60 + Math.round(save.total / 50);
function hint(s) { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); }

function texts() {
  const T = t(); document.documentElement.lang = LANG; document.title = T.title.join(' ');
  { const h = $('#menu h1'); h.textContent = T.title[0]; const sp = document.createElement('span'); sp.textContent = T.title[1]; h.append(sp); }
  $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play; $('#upBtn').textContent = T.up; $('#heroBtn').textContent = T.heroes;
  $('#mStats').textContent = T.stats(fmt(save.bestT), save.total); $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
  $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go; $('#rUp').textContent = T.up; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home;
  $('#adTxt').textContent = T.demo; $('#hKillsL').textContent = T.kills;
  $('#vTitle').textContent = T.reviveT; $('#vTxt').textContent = T.reviveTx; $('#vAd').textContent = T.reviveAd; $('#vNo').textContent = T.reviveNo;
  $('#pTitle').textContent = T.pause; $('#pResume').textContent = T.resume; $('#pQuit').textContent = T.quit;
  $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
  $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), 'gnomes', Portal.kind, LANG));
  const g = save.gift !== today(); $('#giftBtn').classList.toggle('hide', !g && !$('#giftBtn').dataset.g); if (g) $('#giftBtn').textContent = T.gift(giftAmt()); // dataset.g : bouton « doubler le cadeau » à garder
  const can = UPS.some(([k]) => save.lv[k] < maxLv(k) && save.coins >= cost(k, save.lv[k]));
  for (const b of ['#upBtn', '#rUp']) $(b).classList.toggle('gift', can);
}

let shopTab = 'up', shopFrom = '#menu';
function openShop(tab, from) { shopTab = tab; shopFrom = from; renderShop(); show('#shop'); }
function renderShop() {
  const T = t(); $('#shopTitle').textContent = shopTab === 'up' ? T.upTitle : T.heroTitle; $('#sCoins').textContent = save.coins;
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
    const ic = { gaston: '👒', mamie: '👵', bob: '🧢', capitaine: '🏴‍☠️', ninja: '🥷' };
    for (const [k, c, w] of HEROES) {
      const own = save.heroes.includes(k), on = save.hero === k;
      mk(ic[k], T.Hn[k][0], T.Hn[k][1] + ' ' + WEAP[w].ic, on ? T.picked : own ? T.pickHero : '🪙 ' + c, !own && save.coins < c ? 'cant' : '', () => {
        if (!own) { if (save.coins < c) return; save.coins -= c; save.heroes.push(k); Snd.init(); Snd.buy(); }
        save.hero = k; store(); renderShop();
      }, on ? ' eq' : '');
    }
  }
}

let runsSinceAd = 0;
function start() {
  if (Portal.busy) return; // jamais de partie derrière une pub
  Snd.init(); newRun(); G.state = 'run'; show(null); hint(t().move); setTimeout(() => hint(''), 2500);
  $('#boss').classList.add('hide'); texts(); invUpdate(); hudUpdate(); Portal.gameplayStart();
}
function relaunch() { if (Portal.busy) return; runsSinceAd++; if (runsSinceAd >= 2) { runsSinceAd = 0; Portal.midgame(start); } else start(); }

function die() {
  if (G.state !== 'run') return;
  if (!G.revived) { G.state = 'revive'; input.on = false; Portal.gameplayStop(); show('#revive'); $('#vAd').disabled = false; return; }
  finish(false);
}
function victory() {
  G.state = 'win'; Snd.win(); Portal.happy();
  for (const e of G.E) { parts(e.x, e.y - e.r, 6, SHARDS[e.ty], 200, 1, 4, 300); e.dead = true; }
  G.E = []; G.shake = 20; banner(t().win);
  setTimeout(() => finish(true), 1600);
}
let lastEarn = 0, won = false;
function finish(win) {
  won = win; G.state = 'result'; Portal.gameplayStop(); hint(''); cv.style.filter = ''; $('#banner').classList.add('hide'); $('#boss').classList.add('hide');
  const earned = G.coins + Math.floor(G.kills / 8) + Math.floor(G.time / 10) + (win ? 150 : 0);
  lastEarn = earned; save.coins += earned; save.runs++; save.total += G.kills; if (win) save.wins++;
  const rec = G.time > save.bestT + 0.5 || (win && G.kills > save.bestK); if (G.time > save.bestT) save.bestT = Math.min(WIN_T, G.time); if (G.kills > save.bestK) save.bestK = G.kills;
  if (rec) Portal.happy();
  store();
  const T = t();
  $('#rTitle').textContent = win ? T.win : T.lose;
  $('#rScore').textContent = fmt(G.time); $('#rCoins').textContent = earned;
  $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !rec);
  $('#rInfo').textContent = T.info(G.kills, G.P.lvl, G.bosses);
  $('#x2Btn').disabled = earned < 5; $('#x2Btn').textContent = T.x2;
  texts(); show('#result');
}
function pause() { if (G.state !== 'run') return; G.state = 'pause'; input.on = false; Portal.gameplayStop(); invUpdate(); show('#pause'); }
function resume() { if (G.state !== 'pause') return; G.state = 'run'; Portal.gameplayStart(); show(null); last = performance.now(); }

// ---------- Contrôles ----------
cv.addEventListener('pointerdown', e => { Snd.init(); if (G.state !== 'run') return; input.on = true; input.id = e.pointerId; input.ox = input.x = e.clientX; input.oy = input.y = e.clientY; });
addEventListener('pointermove', e => { if (!input.on || e.pointerId !== input.id) return; input.x = e.clientX; input.y = e.clientY;
  // le point de départ suit le doigt s'il part trop loin
  const dx = input.x - input.ox, dy = input.y - input.oy, d = Math.hypot(dx, dy); if (d > 70) { input.ox = input.x - dx / d * 70; input.oy = input.y - dy / d * 70; } });
const up = e => { if (e.pointerId === input.id) input.on = false; };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('keydown', e => {
  input.keys[e.code] = true;
  if (e.code === 'Escape' || e.code === 'KeyP') { G.state === 'run' ? pause() : resume(); }
  if (['Space', 'Enter'].includes(e.code) && G.state === 'lvl' && curOpts[0]) { choose(curOpts[0]); e.preventDefault(); }
  if (['Digit1', 'Digit2', 'Digit3'].includes(e.code) && G.state === 'lvl') { const o = curOpts[+e.code.slice(-1) - 1]; if (o) choose(o); }
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { input.keys[e.code] = false; });
// Onglet caché ou iframe du portail qui perd le focus : portal.js coupe le son et appelle Portal.onHide → pause
Portal.onHide = () => { input.keys = {}; input.on = false; pause(); };
addEventListener('contextmenu', e => e.preventDefault());

$('#playBtn').onclick = start;
$('#upBtn').onclick = () => openShop('up', '#menu');
$('#heroBtn').onclick = () => openShop('hero', '#menu');
$('#rUp').onclick = () => openShop('up', '#result');
$('#shopBack').onclick = () => { texts(); show(shopFrom); };
$('#shopGo').onclick = relaunch;
$('#rAgain').onclick = relaunch;
$('#rHome').onclick = () => { G.state = 'menu'; G.P = null; G.E = []; G.bees = []; G.rakes = []; G.B = []; G.fxs = []; texts(); show('#menu'); };
$('#moreBtn').onclick = () => show('#more');
$('#moreBack').onclick = () => show('#menu');
$('#langBtn').onclick = () => { LANG = LANG === 'fr' ? 'en' : 'fr'; save.lang = LANG; store(); texts(); };
$('#sndBtn').onclick = () => { save.snd = !save.snd; Snd.init(); Snd.setOn(save.snd); store(); texts(); };
$('#pauseBtn').onclick = pause;
$('#pResume').onclick = resume;
$('#pQuit').onclick = () => { if (G.state !== 'pause') return; G.state = 'run'; G.revived = true; finish(false); };
$('#rerollBtn').onclick = () => { if (G.rerolls <= 0) return; G.rerolls--; curOpts = options(); renderLevel(); Snd.gem(); };
$('#rerollAd').onclick = () => {
  const b = $('#rerollAd'); b.disabled = true;
  Portal.rewarded(ok => { b.disabled = false; if (ok && G.state === 'lvl') { G.adReroll = true; curOpts = options(); renderLevel(); } else if (!ok) toast(t().noad); });
};
$('#vAd').onclick = () => {
  $('#vAd').disabled = true;
  Portal.rewarded(ok => {
    if (ok && G.state === 'revive') {
      const P = G.P; G.revived = true; P.hp = P.max; P.inv = 2.5; G.state = 'run'; show(null); Portal.gameplayStart(); last = performance.now();
      buildGrid(); boom(P.x, P.y, 160, 200, '#3fa9ff'); for (const e of G.E) { const dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1; if (d < 300) { e.kx += dx / d * 700; e.ky += dy / d * 700; } }
      G.EB = [];
    } else { $('#vAd').disabled = false; toast(t().noad); }
  });
};
$('#vNo').onclick = () => { if (!Portal.busy && G.state === 'revive') { G.state = 'run'; G.revived = true; finish(false); } };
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
    const g = giftAmt(); save.gift = today(); save.coins += g; store(); Snd.init(); Snd.buy(); texts(); toast('+' + g + ' 🪙');
    b.classList.remove('hide'); b.textContent = t().giftAd; b.dataset.g = g; return;
  }
  if (!b.dataset.g) return;
  b.disabled = true;
  Portal.rewarded(ok => { b.disabled = false; if (ok) { save.coins += +b.dataset.g; toast('+' + b.dataset.g + ' 🪙'); b.dataset.g = ''; store(); } else toast(t().noad); texts(); });
};

(async () => {
  await Portal.init(); load();
  LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  texts(); Portal.loaded(); requestAnimationFrame(loop);
})();

window.__game = { G, input, get save() { return save; }, start, step, choose, options, finish, texts, stats: () => S, spawnBoss, pickup };
})();
