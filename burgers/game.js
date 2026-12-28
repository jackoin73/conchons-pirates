// Tour de Burgers : un ingrédient glisse au-dessus de la pile, on touche pour le lâcher.
// Ce qui dépasse est tranché et tombe. Les lâchers parfaits font un combo et regonflent le burger.
// Le burger monte de la cuisine jusqu'à l'espace ; des clients loufoques passent commande.
'use strict';
(() => {
const $ = s => document.querySelector(s);
const cv = $('#cv'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, K = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  K = Math.max(0.7, Math.min(2.2, W / 340, H / 620));
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
}
addEventListener('resize', resize); resize();

// ---------- Textes ----------
const TXT = {
  fr: {
    paused: '⏸ Pause · touche pour reprendre',
    sub: 'Touche pour lâcher. Empile jusqu’à la lune !', play: 'EMPILER !', up: '🔧 Cuisine', hats: '👨‍🍳 Toques',
    stats: (b, r) => `Record : ${b} étages · Burgers : ${r}`, tap: 'Touche pour lâcher l’ingrédient', best: 'Record',
    upTitle: 'Cuisine', hatTitle: 'Toques', back: 'Retour', go: 'Empiler !', max: 'MAX', wear: 'Porter', worn: 'Portée',
    res: ['Petit creux', 'Bon appétit !', 'Burger légendaire !', 'Burger cosmique !'], over: 'Patatras !',
    floors: n => `${n} étage${n > 1 ? 's' : ''}`, rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les pièces', x2done: 'Pièces doublées !', again: 'Rejouer', home: 'Menu',
    gift: g => `🎁 Cadeau du jour : ${g} 🪙`, giftAd: '📺 Doubler le cadeau', noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
    info: (p, c) => `Parfaits : ${p} · Meilleur combo : x${c}`,
    reviveT: 'Rattrapé de justesse ?', reviveTx: 'Regarde une pub : l’ingrédient revient et tu continues.', reviveAd: '📺 Continuer', reviveNo: 'Non merci',
    perfect: 'PARFAIT !', combo: n => `COMBO x${n}`, grow: 'Le burger regonfle !',
    hot: 'PIMENT !', hotSub: 'Plus vite, points x2', ice: 'GLAÇON !', iceSub: 'Tout ralentit…', gold: 'PAIN DORÉ !',
    more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons',
    next: 'Prochain client', order: 'Commande', done: 'Commande livrée !', fail: 'Commande ratée…', reward: r => `Récompense : ${r} 🪙`,
    goal: { h: n => `Monter à ${n} étages`, p: n => `Faire ${n} lâchers parfaits`, s: n => `Faire un combo x${n}`, w: n => `Empiler ${n} ingrédients bizarres` },
    U: { wide: ['Pain XXL', 'Le burger démarre plus large'], slow: ['Spatule zen', 'Les ingrédients glissent moins vite'], glue: ['Fromage collant', 'Les parfaits sont plus faciles'], tip: ['Pourboires', '+20 % de pièces'] },
    Hn: { chef: 'Toque', none: 'Tout nu', bandana: 'Bandana', pirate: 'Tricorne', crown: 'Couronne', viking: 'Casque viking', top: 'Haut-de-forme', gold: 'Cochon en or' },
    Z: ['Cuisine', 'Toits', 'Nuages', 'Avions', 'Stratosphère', 'Espace', 'Lune', 'Planète Cochon', 'Galaxie Burger'],
    I: { bun: 'Pain', steak: 'Steak', salad: 'Salade', cheese: 'Fromage', tomato: 'Tomate', bacon: 'Bacon', onion: 'Oignon', pickle: 'Cornichon',
      fish: 'Poisson !?', sock: 'Chaussette !?', donut: 'Donut !?', tire: 'Pneu !?', pizza: 'Pizza !?', pig: 'Cochon qui dort !?', banana: 'Banane !?', book: 'Dictionnaire !?',
      meteor: 'Météorite !?', slime: 'Gelée d’alien !?', moon: 'Fromage lunaire !?', chili: 'Piment', ice: 'Glaçon', gold: 'Pain doré' },
    C: [['👵', 'Mamie Turbo', 'Mon dentier est prêt, petit.'], ['👽', 'Zorg', 'Sur ma planète, on mange des tours.'], ['🐙', 'Le Kraken', 'J’ai huit bras et une seule faim.'],
      ['🦖', 'Rex', 'Je n’arrive pas à attraper les petits burgers.'], ['🧑‍🚀', 'L’astronaute', 'Livrez-moi en orbite, merci.'], ['👻', 'Le fantôme', 'Je veux juste sentir l’odeur.'],
      ['🐦', 'Un pigeon', 'Rrrou. Rrrou. Burger.'], ['🤴', 'Le Roi Ketchup', 'Mon royaume pour un étage de plus !'], ['🧙', 'Le sorcier', 'Il me faut une chaussette pour ma potion.'], ['🐷', 'Tonton Cochon', 'Pas de bacon, par pitié.']],
  },
  en: {
    paused: '⏸ Paused · tap to resume',
    sub: 'Tap to drop. Stack all the way to the moon!', play: 'STACK!', up: '🔧 Kitchen', hats: '👨‍🍳 Hats',
    stats: (b, r) => `Best: ${b} floors · Burgers: ${r}`, tap: 'Tap to drop the ingredient', best: 'Best',
    upTitle: 'Kitchen', hatTitle: 'Hats', back: 'Back', go: 'Stack!', max: 'MAX', wear: 'Wear', worn: 'Worn',
    res: ['Light snack', 'Bon appétit!', 'Legendary burger!', 'Cosmic burger!'], over: 'Crash!',
    floors: n => `${n} floor${n > 1 ? 's' : ''}`, rec: 'NEW RECORD!', x2: '📺 Double coins', x2done: 'Coins doubled!', again: 'Play again', home: 'Menu',
    gift: g => `🎁 Daily gift: ${g} 🪙`, giftAd: '📺 Double the gift', noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
    info: (p, c) => `Perfects: ${p} · Best combo: x${c}`,
    reviveT: 'Caught it just in time?', reviveTx: 'Watch an ad: the ingredient comes back and you keep going.', reviveAd: '📺 Continue', reviveNo: 'No thanks',
    perfect: 'PERFECT!', combo: n => `COMBO x${n}`, grow: 'The burger grows back!',
    hot: 'CHILI!', hotSub: 'Faster, points x2', ice: 'ICE CUBE!', iceSub: 'Everything slows down…', gold: 'GOLDEN BUN!',
    more: '🐷 More pig games', moreT: 'Pig games',
    next: 'Next customer', order: 'Order', done: 'Order delivered!', fail: 'Order missed…', reward: r => `Reward: ${r} 🪙`,
    goal: { h: n => `Reach ${n} floors`, p: n => `Make ${n} perfect drops`, s: n => `Get a x${n} combo`, w: n => `Stack ${n} weird ingredients` },
    U: { wide: ['XXL bun', 'The burger starts wider'], slow: ['Zen spatula', 'Ingredients slide slower'], glue: ['Sticky cheese', 'Perfect drops are easier'], tip: ['Tips', '+20% coins'] },
    Hn: { chef: 'Chef hat', none: 'Naked', bandana: 'Bandana', pirate: 'Tricorn', crown: 'Crown', viking: 'Viking helmet', top: 'Top hat', gold: 'Golden pig' },
    Z: ['Kitchen', 'Rooftops', 'Clouds', 'Planes', 'Stratosphere', 'Space', 'Moon', 'Pig Planet', 'Burger Galaxy'],
    I: { bun: 'Bun', steak: 'Patty', salad: 'Lettuce', cheese: 'Cheese', tomato: 'Tomato', bacon: 'Bacon', onion: 'Onion', pickle: 'Pickle',
      fish: 'Fish!?', sock: 'Sock!?', donut: 'Donut!?', tire: 'Tire!?', pizza: 'Pizza!?', pig: 'Sleeping pig!?', banana: 'Banana!?', book: 'Dictionary!?',
      meteor: 'Meteorite!?', slime: 'Alien jelly!?', moon: 'Moon cheese!?', chili: 'Chili', ice: 'Ice cube', gold: 'Golden bun' },
    C: [['👵', 'Granny Turbo', 'My dentures are ready, sonny.'], ['👽', 'Zorg', 'On my planet, we eat towers.'], ['🐙', 'The Kraken', 'Eight arms, one hunger.'],
      ['🦖', 'Rex', 'I can’t reach small burgers.'], ['🧑‍🚀', 'The astronaut', 'Deliver to orbit, please.'], ['👻', 'The ghost', 'I just want to smell it.'],
      ['🐦', 'A pigeon', 'Coo. Coo. Burger.'], ['🤴', 'King Ketchup', 'My kingdom for one more floor!'], ['🧙', 'The wizard', 'I need a sock for my potion.'], ['🐷', 'Uncle Pig', 'No bacon, please.']],
  },
};
let LANG = 'fr';
const t = () => TXT[LANG];

// Améliorations : [id, icône, prix de base, niveau max]
const UPS = [['wide', '🍞', 100, 5], ['slow', '🥄', 120, 5], ['glue', '🧀', 150, 5], ['tip', '💰', 200, 5]];
const cost = (k, lv) => { const b = UPS.find(u => u[0] === k)[2]; return Math.round(b * Math.pow(2.1, lv) / 5) * 5; };
const maxLv = k => UPS.find(u => u[0] === k)[3];
const HATS = [['chef', 0], ['none', 0], ['bandana', 100], ['pirate', 400], ['crown', 1000], ['viking', 2000], ['top', 4000], ['gold', 15000]];

let save = { coins: 0, best: 0, runs: 0, lv: { wide: 0, slow: 0, glue: 0, tip: 0 }, hats: ['chef', 'none'], hat: 'chef', gift: '', snd: true, lang: '', ord: null };
function load() { try { const s = JSON.parse(Portal.get('tb_save') || 'null'); if (s) { save = Object.assign(save, s); save.lv = Object.assign({ wide: 0, slow: 0, glue: 0, tip: 0 }, s.lv); } } catch (e) {} }
function store() { Portal.set('tb_save', JSON.stringify(save)); }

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
  splat() { this.hiss(0.12, 0.5, 700); this.tone('sine', 180, 90, 0.1, 0.25); },
  chop() { this.hiss(0.08, 0.5, 3000); this.tone('square', 600, 300, 0.06, 0.08); },
  perfect(n) { const f = 523 * Math.pow(1.0595, Math.min(n, 24) * 2); this.tone('triangle', f, f, 0.12, 0.22); this.tone('triangle', f * 1.5, f * 1.5, 0.14, 0.14, 0.06); },
  fall() { this.tone('sawtooth', 500, 60, 0.7, 0.2); this.hiss(0.5, 0.4, 600); },
  oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.16); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.13, 0.13); },
  zone() { [392, 523, 659, 784].forEach((f, i) => this.tone('square', f, f, 0.14, 0.12, i * 0.09)); },
  hot() { this.hiss(0.6, 0.5, 1500); this.tone('sawtooth', 200, 900, 0.4, 0.12); },
  ice() { [2000, 2600, 1800].forEach((f, i) => this.tone('sine', f, f * 0.9, 0.15, 0.1, i * 0.07)); },
  coin() { this.tone('square', 990, 1320, 0.06, 0.1); this.tone('square', 1320, 1760, 0.08, 0.08, 0.05); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
};
Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };

// ---------- Ingrédients ----------
// h : épaisseur (unités du monde) ; weird : ingrédient bizarre (compte pour les commandes)
const ING = {
  bun: { h: 22 }, steak: { h: 18 }, salad: { h: 10 }, cheese: { h: 7 }, tomato: { h: 10 }, bacon: { h: 8 }, onion: { h: 8 }, pickle: { h: 8 },
  fish: { h: 18, weird: 1 }, sock: { h: 14, weird: 1 }, donut: { h: 20, weird: 1 }, tire: { h: 20, weird: 1 }, pizza: { h: 9, weird: 1 },
  pig: { h: 22, weird: 1 }, banana: { h: 14, weird: 1 }, book: { h: 16, weird: 1 }, meteor: { h: 22, weird: 1 }, slime: { h: 14, weird: 1 }, moon: { h: 16, weird: 1 },
  chili: { h: 12 }, ice: { h: 16 }, gold: { h: 22 },
};
const CLASSIC = ['steak', 'salad', 'cheese', 'tomato', 'bacon', 'onion', 'pickle', 'steak', 'cheese'];
const WEIRD = [['fish', 0], ['sock', 0], ['donut', 0], ['banana', 0], ['book', 5], ['tire', 10], ['pizza', 5], ['pig', 15], ['meteor', 60], ['slime', 60], ['moon', 75]];
const ZONES = [0, 12, 25, 40, 58, 75, 95, 120, 150]; // étages
const zoneOf = n => { let z = 0; for (let i = 0; i < ZONES.length; i++) if (n >= ZONES[i]) z = i; return z; };

// ---------- Commandes des clients ----------
function newOrder() {
  const b = Math.max(10, save.best), c = Math.floor(Math.random() * TXT.fr.C.length);
  const kinds = ['h', 'h', 'p', 's', 'w'], k = kinds[Math.floor(Math.random() * kinds.length)];
  let n;
  if (k === 'h') n = Math.max(8, Math.round(b * (0.6 + Math.random() * 0.6)));
  else if (k === 'p') n = Math.max(4, Math.round(b * (0.2 + Math.random() * 0.2)));
  else if (k === 's') n = Math.max(3, Math.min(25, Math.round(b * 0.12 + Math.random() * 4)));
  else n = Math.max(2, Math.min(30, Math.round(b * 0.12 + Math.random() * 2)));
  const r = Math.round((15 + n * ({ h: 2, p: 5, s: 9, w: 8 })[k]) / 5) * 5;
  save.ord = { c, k, n, r };
}
const ordProg = () => { const o = save.ord; return o.k === 'h' ? G.n : o.k === 'p' ? G.perfects : o.k === 's' ? G.bestCombo : G.weird; };

// ---------- Jeu ----------
const G = { state: 'menu', t: 0, stack: [], cur: null, deb: [], parts: [], txt: [], cam: 0, camT: 0, n: 0, score: 0, coins: 0, combo: 0, bestCombo: 0, perfects: 0, weird: 0,
  hot: 0, ice: 0, shake: 0, zone: 0, revived: false, done: false, fall: null, flash: 0, sway: 0, nextGold: 15, lastPerfectT: -9 };
const rnd = (a, b) => a + Math.random() * (b - a);
const baseW = () => 190 + save.lv.wide * 14;
const topY = () => { const s = G.stack[G.stack.length - 1]; return s.y + s.h; };

function newRun() {
  Object.assign(G, { t: 0, stack: [], cur: null, deb: [], parts: [], txt: [], cam: 0, camT: 0, n: 0, score: 0, coins: 0, combo: 0, bestCombo: 0, perfects: 0, weird: 0,
    hot: 0, ice: 0, shake: 0, zone: 0, revived: false, done: false, fall: null, flash: 0, nextGold: 12 + Math.floor(Math.random() * 6) });
  G.stack.push({ ty: 'bun', x: 0, w: baseW(), h: ING.bun.h, y: 0 });
  spawn();
}

function pickType() {
  const n = G.n + 1;
  if (n >= G.nextGold) { G.nextGold = n + 12 + Math.floor(Math.random() * 8); return 'gold'; }
  if (n % 10 === 0) return 'bun';
  if (n > 6 && G.hot <= 0 && G.ice <= 0) { const r = Math.random(); if (r < 0.035) return 'chili'; if (r < 0.06) return 'ice'; }
  const pw = Math.min(0.4, 0.06 + n * 0.004);
  if (n > 3 && Math.random() < pw) { const ok = WEIRD.filter(w => n >= w[1]); return ok[Math.floor(Math.random() * ok.length)][0]; }
  return CLASSIC[Math.floor(Math.random() * CLASSIC.length)];
}
function speed() {
  let s = Math.min(430, 150 + G.n * 3.2) * (1 - save.lv.slow * 0.06);
  if (G.hot > 0) s *= 1.45; if (G.ice > 0) s *= 0.6;
  return s;
}
function spawn() {
  const top = G.stack[G.stack.length - 1], ty = pickType();
  const dir = G.n % 2 ? -1 : 1, range = Math.min(top.w / 2 + 150, W / (2 * K) + top.w / 2 - 30);
  G.cur = { ty, w: top.w, h: ING[ty].h, x: top.x - dir * range, y: topY(), dir, range, cx0: top.x, in: 0 };
}

function fx(x, y, n, col, sp = 200, life = 0.7, sz = 4, g = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + sp * 0.4, life, max: life, col, sz: sz * rnd(0.6, 1.4), g }); } }
function float(x, y, s, col = '#fff', big = 1) { for (const o of G.txt) o.life = Math.min(o.life, 0.35); G.txt.push({ x, y, s, col, life: 1.1, big }); }
const SAUCE = ['#e8303a', '#ffcf3f', '#e8303a', '#7ac943'];
function banner(txt, sub) {
  const b = $('#banner'); b.textContent = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.add('hide'), 1300);
}

function drop() {
  const c = G.cur; if (!c || G.state !== 'run') return;
  const top = G.stack[G.stack.length - 1], dx = c.x - top.x, ad = Math.abs(dx), T = t();
  const tol = 3 + save.lv.glue * 1.6;
  if (ad >= top.w - 1) { miss(); return; }
  let w = top.w, x = top.x, perfect = false;
  if (ad <= tol) {
    perfect = true; G.combo++; G.perfects++; G.bestCombo = Math.max(G.bestCombo, G.combo);
    if (G.combo >= 3 && w < baseW()) { w = Math.min(baseW(), w + 12); float(x, c.y + 40, T.grow, '#ffcf3f', 0.8); }
    Snd.perfect(G.combo); G.lastPerfectT = G.t;
    fx(x - w / 2, c.y + c.h / 2, 8, '#fff', 160, 0.5, 3, 0.2); fx(x + w / 2, c.y + c.h / 2, 8, '#fff', 160, 0.5, 3, 0.2);
    float(x, c.y + c.h + 26, G.combo >= 2 ? T.combo(G.combo) : T.perfect, '#ffcf3f', 1.2);
    if (G.combo > 0 && G.combo % 10 === 0) Portal.happy();
  } else {
    G.combo = 0; w = top.w - ad; x = top.x + dx / 2;
    const side = Math.sign(dx), cw = ad, cxp = x + side * (w / 2 + cw / 2);
    G.deb.push({ ty: c.ty, x: cxp, y: c.y, w: cw, h: c.h, vx: side * rnd(60, 140), vy: rnd(60, 160), rot: 0, vr: side * rnd(2, 5) });
    fx(x + side * w / 2, c.y + c.h / 2, 14, SAUCE[Math.floor(Math.random() * SAUCE.length)], 260, 0.8, 4);
    Snd.chop(); G.shake = Math.min(10, 3 + cw / 12);
  }
  Snd.splat();
  G.stack.push({ ty: c.ty, x, w, h: c.h, y: c.y, sq: 1 });
  G.n++; const pts = (1 + (perfect ? Math.min(G.combo, 10) : 0)) * (G.hot > 0 ? 2 : 1); G.score += pts;
  if (ING[c.ty].weird) { G.weird++; float(x, c.y + c.h + 6, T.I[c.ty], '#fff', 0.8); }
  if (c.ty === 'gold') { const g = perfect ? 15 : 5; G.coins += g; Snd.coin(); fx(x, c.y + 10, 24, '#ffd23f', 260, 0.9, 4); float(x, c.y + 60, T.gold + ' +' + g + ' 🪙', '#ffd23f', 1); }
  else if (perfect) { G.coins += 1; }
  if (c.ty === 'chili') { G.hot = 7; G.ice = 0; Snd.hot(); banner(T.hot, T.hotSub); }
  else if (c.ty === 'ice') { G.ice = 6; G.hot = 0; Snd.ice(); banner(T.ice, T.iceSub); }
  else { if (G.hot > 0) G.hot--; if (G.ice > 0) G.ice--; }
  if (c.ty === 'pig' || Math.random() < 0.04) Snd.oink();
  const z = zoneOf(G.n); if (z > G.zone) { G.zone = z; Snd.zone(); banner(T.Z[z] + ' !'); G.flash = 1; Portal.happy(); }
  checkOrder();
  spawn(); hudUpdate();
}
function checkOrder() {
  const o = save.ord; if (!o || G.done) return;
  if (ordProg() >= o.n) { G.done = true; Snd.buy(); float(0, topY() + 90, '✅ ' + t().done, '#5ad16a', 1.1); $('#order').classList.add('done'); }
}
function miss() {
  const c = G.cur; G.cur = null;
  G.deb.push({ ty: c.ty, x: c.x, y: c.y, w: c.w, h: c.h, vx: Math.sign(c.x - G.stack[G.stack.length - 1].x) * 120, vy: 100, rot: 0, vr: rnd(-4, 4) });
  G.combo = 0; Snd.fall(); Snd.oink(); G.shake = 14;
  G.state = 'falling'; G.fall = { t: 0, ty: c.ty };
}

function step(dt) {
  G.t += dt;
  const c = G.cur;
  if (c && G.state === 'run') {
    c.in = Math.min(1, c.in + dt * 6);
    c.x += c.dir * speed() * dt;
    if (c.x > c.cx0 + c.range) { c.x = c.cx0 + c.range; c.dir = -1; }
    if (c.x < c.cx0 - c.range) { c.x = c.cx0 - c.range; c.dir = 1; }
  }
  if (G.state === 'falling') { G.fall.t += dt; if (G.fall.t > 0.9) gameOver(); }
}
function physics(dt) {
  for (const d of G.deb) { d.vy -= 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt; }
  G.deb = G.deb.filter(d => d.y > G.cam - 400);
  for (const q of G.parts) { q.life -= dt; q.vy -= 700 * q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  G.parts = G.parts.filter(q => q.life > 0);
  for (const s of G.txt) { s.life -= dt; s.y += 40 * dt; }
  G.txt = G.txt.filter(s => s.life > 0);
  for (const s of G.stack) if (s.sq > 0) s.sq = Math.max(0, s.sq - dt * 5);
  const ty = G.stack.length ? topY() : 0;
  G.camT = Math.max(0, ty - (H * 0.42) / K);
  G.cam += (G.camT - G.cam) * Math.min(1, dt * 5);
  G.shake = Math.max(0, G.shake - dt * 40); G.flash = Math.max(0, G.flash - dt * 1.5);
}

// ---------- Rendu ----------
const BY = () => H * 0.86;
const SX = x => W / 2 + x * K, SY = y => BY() - (y - G.cam) * K;
const swayAt = y => { const tt = Math.max(1, topY()); const f = y / tt; return Math.sin(G.t * 1.7) * Math.min(10, G.n * 0.12) * f * f; };
const OL = '#4a2a14';
function P(col, f, stroke = true) { cx.fillStyle = col; cx.beginPath(); f(); cx.fill(); if (stroke) cx.stroke(); }

// Dessine un ingrédient : centre x, bas y (écran), largeur w, épaisseur h (écran)
function drawIng(ty, x, y, w, h, gloss = 0) {
  cx.save(); cx.translate(x, y); cx.lineWidth = 2.2; cx.strokeStyle = OL; cx.lineJoin = 'round';
  const L = -w / 2, R = w / 2, T = -h, rr = Math.min(h / 2, w / 2, 10);
  const box = (col, r = rr) => P(col, () => cx.roundRect(L, T, w, h, r));
  switch (ty) {
    case 'bun': case 'gold': {
      const g = ty === 'gold';
      box(g ? '#ffd23f' : '#e8a04a', Math.min(h / 2, w / 2, 12));
      cx.fillStyle = g ? '#fff7b0' : '#f5c07a'; cx.fillRect(L + 4, T + 3, w - 8, h * 0.25);
      cx.fillStyle = g ? '#fff' : '#fff4dd';
      for (let i = 0; i < w / 22; i++) { const sx = L + 10 + ((i * 37) % Math.max(1, w - 20)); cx.beginPath(); cx.ellipse(sx, T + h * 0.45 + (i % 2) * 4, 2.4, 1.4, 0.4, 0, 6.283); cx.fill(); }
      if (g) { cx.globalAlpha = 0.5 + Math.sin(G.t * 6) * 0.3; cx.fillStyle = '#fff'; cx.fillRect(L + ((G.t * 120) % w), T, 6, h); cx.globalAlpha = 1; }
      break;
    }
    case 'steak': box('#6b3a1e'); cx.strokeStyle = '#3a1e0a'; cx.lineWidth = 2; for (let sx = L + 8; sx + 12 < R; sx += 18) { cx.beginPath(); cx.moveTo(sx, T + 4); cx.lineTo(sx + 8, T + h - 4); cx.stroke(); } break;
    case 'salad': P('#7ac943', () => { cx.moveTo(L - 4, T + h * 0.6); for (let sx = L - 4; sx <= R + 4; sx += 8) cx.quadraticCurveTo(sx + 4, T - 4, sx + 8, T + h * 0.5); for (let sx = R + 4; sx >= L - 4; sx -= 8) cx.quadraticCurveTo(sx - 4, h * 0.3, sx - 8, 0); cx.closePath(); }); break;
    case 'cheese': P('#ffcf3f', () => { cx.moveTo(L - 3, T); cx.lineTo(R + 3, T); cx.lineTo(R + 3, 0); for (let sx = R; sx > L; sx -= 22) { cx.lineTo(sx - 5, 0); cx.quadraticCurveTo(sx - 9, 10, sx - 13, 0); } cx.lineTo(L - 3, 0); cx.closePath(); }); break;
    case 'tomato': box('#e8303a', h / 2); cx.fillStyle = '#ffb0a0'; for (let i = 0; L + 8 + i * 16 < R - 3; i++) { cx.beginPath(); cx.ellipse(L + 8 + i * 16, T + h / 2, 3, 2, 0, 0, 6.283); cx.fill(); } break;
    case 'bacon': P('#c0404a', () => { cx.moveTo(L, T + 3); for (let sx = L; sx < R; sx += 12) cx.quadraticCurveTo(sx + 6, T - 3, sx + 12, T + 3); cx.lineTo(R, 0); for (let sx = R; sx > L; sx -= 12) cx.quadraticCurveTo(sx - 6, 5, sx - 12, 0); cx.closePath(); }); cx.strokeStyle = '#ffd0c0'; cx.beginPath(); cx.moveTo(L + 3, T + h / 2); cx.lineTo(R - 3, T + h / 2); cx.stroke(); break;
    case 'onion': box('#f4e8ff', h / 2); cx.strokeStyle = '#b07ac8'; cx.lineWidth = 1.6; for (let i = 0; L + 18 + i * 20 < R; i++) { cx.beginPath(); cx.ellipse(L + 10 + i * 20, T + h / 2, 8, h / 2 - 1, 0, 0, 6.283); cx.stroke(); } break;
    case 'pickle': box('#4f8a2a', h / 2); cx.fillStyle = '#a8d870'; for (let i = 0; L + 6 + i * 10 < R; i++) cx.fillRect(L + 4 + i * 10, T + 2 + (i % 2) * 3, 2, 2); break;
    case 'fish': box('#8ab0c8', h / 2); cx.fillStyle = '#5a8aa8'; P('#5a8aa8', () => { cx.moveTo(R - 4, T + h / 2); cx.lineTo(R + 14, T - 2); cx.lineTo(R + 14, 2); cx.closePath(); });
      cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(L + 12, T + h / 2 - 2, 4, 0, 6.283); cx.fill(); cx.stroke(); cx.fillStyle = OL; cx.beginPath(); cx.arc(L + 12, T + h / 2 - 2, 1.6, 0, 6.283); cx.fill(); break;
    case 'sock': box('#fff', 6); for (let i = 0; i * 14 < w - 6; i++) { cx.fillStyle = i % 2 ? '#3fa9ff' : '#e8303a'; cx.fillRect(L + 3 + i * 14, T + 2, 7, h - 4); } P('#fff', () => cx.roundRect(R - 18, T - 6, 18, h + 6, 6)); break;
    case 'donut': box('#e8a04a', h / 2); P('#ff6b9a', () => { cx.roundRect(L + 2, T, w - 4, h * 0.55, h / 3); });
      for (let i = 0; L + 10 + i * 9 < R; i++) { cx.fillStyle = ['#fff', '#3fa9ff', '#ffcf3f', '#5ad16a'][i % 4]; cx.fillRect(L + 6 + i * 9, T + 3 + (i % 3) * 2, 4, 2); } break;
    case 'tire': box('#2a2a2a', h / 2); cx.strokeStyle = '#555'; cx.lineWidth = 3; for (let sx = L + 6; sx + 10 < R; sx += 12) { cx.beginPath(); cx.moveTo(sx, T + 3); cx.lineTo(sx + 6, -3); cx.stroke(); } break;
    case 'pizza': box('#ffcf3f', 4); cx.fillStyle = '#c0402a'; for (let i = 0; L + 20 + i * 26 < R; i++) { cx.beginPath(); cx.ellipse(L + 13 + i * 26, T + h / 2, 7, h / 2 - 1, 0, 0, 6.283); cx.fill(); } cx.fillStyle = '#e8a04a'; cx.fillRect(L, -3, w, 3); break;
    case 'pig': box('#ffa3bd', h / 2); P('#e86a90', () => cx.ellipse(R - 2, T + h / 2, 7, 8, 0, 0, 6.283)); cx.fillStyle = OL; cx.fillRect(R - 4, T + h / 2 - 3, 2, 2); cx.fillRect(R - 4, T + h / 2 + 1, 2, 2);
      cx.beginPath(); cx.moveTo(R - 22, T + 7); cx.lineTo(R - 14, T + 7); cx.stroke(); P('#e86a90', () => { cx.moveTo(R - 26, T + 2); cx.lineTo(R - 20, T - 8); cx.lineTo(R - 14, T + 2); });
      cx.fillStyle = '#fff'; cx.font = `900 ${Math.max(9, h * 0.5)}px Nunito`; cx.textAlign = 'left'; cx.fillText('z', R - 10 + Math.sin(G.t * 2) * 2, T - 6 - (G.t * 8) % 10); break;
    case 'banana': P('#ffe066', () => { cx.moveTo(L, T + 4); cx.quadraticCurveTo(0, T + h + 4, R, T + 4); cx.lineTo(R, 0); cx.quadraticCurveTo(0, 0, L, 0); cx.closePath(); }); cx.fillStyle = '#6b4a1e'; cx.fillRect(R - 3, T + 1, 4, 5); cx.fillRect(L - 1, T + 1, 4, 5); P('#ffe066', () => cx.roundRect(L, T + 3, w, h - 3, h / 2)); break;
    case 'book': box('#3a5ac8', 3); cx.fillStyle = '#fff4dd'; cx.fillRect(L + 4, T + 3, w - 8, h - 6); cx.strokeStyle = '#c8b090'; cx.lineWidth = 1; for (let i = 1; i < 4; i++) { cx.beginPath(); cx.moveTo(L + 4, T + 3 + i * (h - 6) / 4); cx.lineTo(R - 4, T + 3 + i * (h - 6) / 4); cx.stroke(); } break;
    case 'meteor': cx.shadowColor = '#ff7a2a'; cx.shadowBlur = 14; box('#7a6a60', h / 2); cx.shadowBlur = 0; cx.fillStyle = '#5a4a40'; for (let i = 0; L + 16 + i * 24 < R; i++) { cx.beginPath(); cx.arc(L + 12 + i * 24, T + h / 2 + (i % 2 ? 3 : -3), 4, 0, 6.283); cx.fill(); } break;
    case 'slime': cx.globalAlpha = 0.85; P('#7affa0', () => { cx.roundRect(L, T, w, h, h / 2); }); cx.globalAlpha = 1; cx.fillStyle = '#fff'; for (let i = 0; L + 19 + i * 30 < R; i++) { cx.beginPath(); cx.arc(L + 15 + i * 30, T + h / 2, 4, 0, 6.283); cx.fill(); cx.fillStyle = OL; cx.beginPath(); cx.arc(L + 16 + i * 30, T + h / 2, 1.8, 0, 6.283); cx.fill(); cx.fillStyle = '#fff'; } break;
    case 'moon': box('#f0e8a0', 6); cx.fillStyle = '#d8c870'; for (let i = 0; L + 12 + i * 18 < R; i++) { cx.beginPath(); cx.arc(L + 9 + i * 18, T + 4 + (i % 3) * 3, 3, 0, 6.283); cx.fill(); } break;
    case 'chili': P('#e8303a', () => { cx.moveTo(L, T + h / 2); cx.quadraticCurveTo(L + 6, T, L + 20, T); cx.lineTo(R - 6, T); cx.quadraticCurveTo(R + 2, T + h / 2, R - 6, 0); cx.lineTo(L + 20, 0); cx.quadraticCurveTo(L + 6, 0, L, T + h / 2); }); P('#4f8a2a', () => cx.roundRect(R - 8, T - 3, 10, 6, 3)); break;
    case 'ice': cx.globalAlpha = 0.85; box('#c8f0ff', 4); cx.globalAlpha = 1; cx.fillStyle = '#fff'; cx.fillRect(L + 5, T + 3, Math.min(30, w / 4), 3); break;
  }
  if (gloss > 0) { cx.globalAlpha = gloss; cx.fillStyle = '#fff'; cx.beginPath(); cx.roundRect(L, T, w, h, rr); cx.fill(); cx.globalAlpha = 1; }
  cx.restore();
}

function drawPig(x, y, sc) {
  cx.save(); cx.translate(x, y); cx.scale(sc, sc);
  const gold = save.hat === 'gold', body = gold ? '#ffd23f' : '#ffa3bd', dark = gold ? '#c89a10' : '#e86a90';
  cx.lineWidth = 2.5; cx.strokeStyle = OL;
  const happy = G.t - G.lastPerfectT < 0.6, sad = G.state === 'falling' || G.state === 'revive' || G.state === 'result';
  const hop = happy ? -Math.abs(Math.sin((G.t - G.lastPerfectT) * 10)) * 8 : 0;
  cx.translate(0, hop);
  cx.fillStyle = dark; for (const px of [-10, 6]) { cx.beginPath(); cx.roundRect(px, -10, 8, 12, 3); cx.fill(); cx.stroke(); }
  P(body, () => cx.ellipse(0, -30, 20, 24, 0, 0, 6.283));
  P('#fff', () => cx.roundRect(-14, -34, 28, 26, 8)); // tablier
  cx.fillStyle = '#e8303a'; cx.fillRect(-14, -24, 28, 3);
  P(dark, () => { cx.moveTo(-16, -48); cx.lineTo(-20, -62); cx.lineTo(-6, -52); });
  P(dark, () => { cx.moveTo(16, -48); cx.lineTo(20, -62); cx.lineTo(6, -52); });
  P(body, () => cx.ellipse(0, -52, 17, 14, 0, 0, 6.283));
  P(dark, () => cx.ellipse(0, -47, 8, 6, 0, 0, 6.283));
  cx.fillStyle = OL; cx.fillRect(-3, -48, 2, 3); cx.fillRect(2, -48, 2, 3);
  // les yeux suivent l'ingrédient
  const lx = G.cur ? Math.max(-1.5, Math.min(1.5, (G.cur.x - (x - W / 2) / K) / 80)) : 0;
  for (const ex of [-7, 7]) { P('#fff', () => cx.arc(ex, -57, 4.5, 0, 6.283)); cx.fillStyle = OL; cx.beginPath(); cx.arc(ex + lx, sad ? -55 : -58, 2, 0, 6.283); cx.fill(); }
  if (happy) { cx.beginPath(); cx.arc(0, -42, 5, 0.2, 2.9); cx.stroke(); }
  else if (sad) { cx.beginPath(); cx.arc(0, -36, 5, 3.6, 5.8); cx.stroke(); }
  // bras qui tient la spatule
  cx.strokeStyle = OL; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(16, -32); cx.lineTo(28, -46 + (happy ? -6 : 0)); cx.stroke();
  cx.fillStyle = '#ccc'; cx.fillRect(24, -60 + (happy ? -6 : 0), 12, 10); cx.strokeRect(24, -60 + (happy ? -6 : 0), 12, 10);
  cx.lineWidth = 2.5; cx.translate(0, -60); drawHat(save.hat);
  cx.restore();
}
function drawHat(h) {
  cx.lineWidth = 2.5; cx.strokeStyle = OL;
  if (h === 'chef') { P('#fff', () => cx.rect(-11, -14, 22, 12)); P('#fff', () => { cx.arc(-8, -18, 8, 0, 6.283); cx.moveTo(16, -18); cx.arc(8, -18, 8, 0, 6.283); cx.moveTo(8, -26); cx.arc(0, -25, 8, 0, 6.283); }); }
  if (h === 'bandana') { P('#e8303a', () => cx.ellipse(0, -4, 15, 6, 0, 3.14, 6.283)); P('#e8303a', () => { cx.moveTo(-14, -4); cx.lineTo(-24, -10); cx.lineTo(-22, 0); cx.closePath(); }); }
  if (h === 'pirate') { P('#222', () => { cx.moveTo(-20, -4); cx.quadraticCurveTo(0, -34, 20, -4); cx.quadraticCurveTo(0, -10, -20, -4); }); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(0, -15, 3, 0, 6.283); cx.fill(); }
  if (h === 'crown') P('#ffd23f', () => { cx.moveTo(-12, -4); cx.lineTo(-12, -18); cx.lineTo(-6, -11); cx.lineTo(0, -21); cx.lineTo(6, -11); cx.lineTo(12, -18); cx.lineTo(12, -4); cx.closePath(); });
  if (h === 'viking') { P('#fff', () => { cx.moveTo(-12, -8); cx.quadraticCurveTo(-26, -12, -22, -26); cx.quadraticCurveTo(-18, -14, -8, -12); }); P('#fff', () => { cx.moveTo(12, -8); cx.quadraticCurveTo(26, -12, 22, -26); cx.quadraticCurveTo(18, -14, 8, -12); }); P('#9aa', () => { cx.arc(0, -4, 13, 3.14, 6.283); cx.closePath(); }); }
  if (h === 'top') { P('#222', () => cx.rect(-9, -30, 18, 24)); P('#222', () => cx.rect(-15, -8, 30, 4)); cx.fillStyle = '#e8303a'; cx.fillRect(-9, -12, 18, 4); }
  if (h === 'gold') P('#ffd23f', () => { cx.moveTo(-12, -4); cx.lineTo(-12, -18); cx.lineTo(-6, -11); cx.lineTo(0, -21); cx.lineTo(6, -11); cx.lineTo(12, -18); cx.lineTo(12, -4); cx.closePath(); });
}

const SKY = [ // couleur haut / bas du ciel pour chaque zone
  ['#ffd9a0', '#ffe9c8'], ['#7ec8f0', '#ffd0a0'], ['#5ab0f0', '#bfe6ff'], ['#3a8ae0', '#9ad0ff'], ['#2a4ab0', '#5a8ae0'],
  ['#0a0a2a', '#1a2060'], ['#05051a', '#151540'], ['#2a0a3a', '#4a1a5a'], ['#100020', '#3a0a4a']];
const lerpC = (a, b, f) => { const p = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)); const A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',') + ')'; };
const nAt = y => y / 14; // étages approximatifs à une hauteur donnée
function skyAt(n) {
  const z = zoneOf(n), z2 = Math.min(ZONES.length - 1, z + 1), span = Math.max(1, ZONES[z2] - ZONES[z]);
  const f = z2 === z ? 0 : Math.min(1, Math.max(0, (n - ZONES[z]) / span - 0.5) * 2);
  return [lerpC(SKY[z][0], SKY[z2][0], f), lerpC(SKY[z][1], SKY[z2][1], f)];
}
const hash = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };

function background() {
  const nTop = nAt(G.cam + H / K), nBot = nAt(G.cam);
  const [a] = skyAt(nTop), [, b] = skyAt(nBot);
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); cx.fillStyle = g; cx.fillRect(-40, -40, W + 80, H + 80);
  // décor du monde : un objet tous les 60 unités de haut, choisi selon l'altitude
  const y0 = Math.floor((G.cam - 100) / 60), y1 = Math.ceil((G.cam + H / K + 100) / 60);
  for (let i = Math.max(0, y0); i <= y1; i++) {
    const wy = i * 60, n = nAt(wy), r = hash(i), r2 = hash(i + 99), sy = SY(wy);
    const sx = (r < 0.5 ? r * W * 0.5 : W * 0.5 + (r - 0.5) * W) ;
    if (n > 55) { // étoiles
      for (let k = 0; k < 4; k++) { cx.globalAlpha = 0.4 + hash(i * 7 + k) * 0.6; cx.fillStyle = '#fff'; const s = 1 + hash(i * 3 + k) * 2; cx.fillRect(hash(i * 11 + k) * W, sy + hash(i * 13 + k) * 60 * K, s, s); }
      cx.globalAlpha = 1;
    }
    if (n > 8 && n < 18 && r2 < 0.45) { // immeubles au loin (toits)
      cx.fillStyle = '#c88a6a88'; const bw = 50 + r * 60; cx.fillRect(sx - bw / 2, sy, bw, H); cx.fillStyle = '#ffe9a066'; for (let k = 0; k < 4; k++) cx.fillRect(sx - bw / 2 + 8 + k * 12, sy + 10, 6, 8);
    } else if (n > 18 && n < 55 && r2 < 0.55) { // nuages
      cx.fillStyle = n > 45 ? '#ffffff88' : '#ffffffcc'; const s = (0.7 + r * 0.8) * K, dx = ((G.t * 8 * (r - 0.5)) % 40);
      cx.beginPath(); cx.arc(sx + dx, sy, 22 * s, 0, 6.283); cx.arc(sx + dx + 24 * s, sy + 6 * s, 18 * s, 0, 6.283); cx.arc(sx + dx - 24 * s, sy + 6 * s, 16 * s, 0, 6.283); cx.fill();
    } else if (n > 36 && n < 56 && r2 > 0.85) { // avion
      const px = ((r * W + G.t * 60 * (r > 0.5 ? 1 : -1)) % (W + 200) + W + 200) % (W + 200) - 100;
      cx.save(); cx.translate(px, sy); cx.scale(r > 0.5 ? K : -K, K); cx.lineWidth = 2; cx.strokeStyle = OL;
      P('#fff', () => cx.roundRect(-30, -6, 60, 12, 6)); P('#e8303a', () => { cx.moveTo(-26, -6); cx.lineTo(-34, -18); cx.lineTo(-20, -6); }); P('#ddd', () => { cx.moveTo(-6, 0); cx.lineTo(4, 16); cx.lineTo(10, 0); });
      cx.fillStyle = '#3fa9ff'; for (let k = 0; k < 4; k++) cx.fillRect(-12 + k * 8, -3, 4, 4); cx.restore();
    } else if (n > 72 && r2 > 0.93) { // planète
      const s = (20 + r * 30) * K; cx.fillStyle = ['#ff6b9a', '#ffcf3f', '#7affa0', '#3fa9ff'][i % 4]; cx.beginPath(); cx.arc(sx, sy, s, 0, 6.283); cx.fill();
      cx.strokeStyle = '#ffffff88'; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(sx, sy, s * 1.6, s * 0.35, -0.3, 0, 6.283); cx.stroke();
    }
  }
  // la lune, quand on y arrive
  const moonY = SY(ZONES[6] * 14 + 120);
  if (moonY > -200 && moonY < H + 200) { cx.fillStyle = '#f0e8a0'; cx.beginPath(); cx.arc(W * 0.78, moonY, 70 * K, 0, 6.283); cx.fill(); cx.fillStyle = '#d8c870'; for (const [a2, b2, c2] of [[-20, -10, 14], [25, 20, 10], [10, -35, 8]]) { cx.beginPath(); cx.arc(W * 0.78 + a2 * K, moonY + b2 * K, c2 * K, 0, 6.283); cx.fill(); } }
  // cuisine au sol
  const fy = SY(0);
  if (fy < H + 10) {
    cx.fillStyle = '#fff4dd'; cx.fillRect(0, fy - 260 * K, W, 260 * K);
    cx.strokeStyle = '#e8d0a8'; cx.lineWidth = 1; for (let k = 0; k < 14; k++) { cx.beginPath(); cx.moveTo(0, fy - k * 20 * K); cx.lineTo(W, fy - k * 20 * K); cx.stroke(); }
    for (let k = 0; k * 20 * K < W; k++) { cx.beginPath(); cx.moveTo(k * 20 * K + (k % 2) * 0, fy - 260 * K); cx.lineTo(k * 20 * K, fy); cx.stroke(); }
    const gh = cx.createLinearGradient(0, fy - 300 * K, 0, fy - 240 * K); gh.addColorStop(0, '#ffe9c800'); gh.addColorStop(1, '#fff4dd'); cx.fillStyle = gh; cx.fillRect(0, fy - 300 * K, W, 60 * K);
    cx.fillStyle = '#c0703a'; cx.fillRect(0, fy, W, H - fy + 40); cx.fillStyle = '#8a4a24'; cx.fillRect(0, fy, W, 6 * K);
    // assiette
    cx.fillStyle = '#fff'; cx.strokeStyle = OL; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(W / 2, fy + 2, (baseW() / 2 + 40) * K, 9 * K, 0, 0, 6.283); cx.fill(); cx.stroke();
    drawPig(Math.max(30 * K, W / 2 - (baseW() / 2 + 70) * K), fy + 4, K * 0.95);
  }
}

function render() {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (G.shake > 0) cx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
  background();
  // pile
  const st = G.stack, vis0 = G.cam - 60, vis1 = G.cam + H / K + 60;
  const fallT = G.state === 'falling' ? G.fall.t : 0;
  for (let i = 0; i < st.length; i++) {
    const s = st[i]; if (s.y + s.h < vis0 || s.y > vis1) continue;
    const sw = swayAt(s.y) * (1 + fallT * 6);
    const sq = s.sq || 0, hh = s.h * K * (1 - sq * 0.25), ww = s.w * K * (1 + sq * 0.08);
    drawIng(s.ty, SX(s.x) + sw, SY(s.y), ww, hh, i === st.length - 1 && G.state === 'run' && G.t - G.lastPerfectT < 0.25 ? 0.5 : 0);
  }
  // ingrédient qui glisse
  const c = G.cur;
  if (c && G.state === 'run') {
    const sw = swayAt(c.y), lift = (1 - c.in) * 30;
    cx.globalAlpha = 0.22; cx.fillStyle = '#000'; cx.fillRect(SX(c.x - c.w / 2) + sw, SY(c.y) - 2, c.w * K, 3); cx.globalAlpha = 1;
    drawIng(c.ty, SX(c.x) + sw, SY(c.y) - lift * K - 2 * K, c.w * K, c.h * K);
    if (G.hot > 0) { for (let k = 0; k < 3; k++) fx(c.x + rnd(-c.w / 2, c.w / 2), c.y + c.h, 1, ['#ff7a2a', '#ffcf3f', '#e8303a'][k], 60, 0.4, 3, -0.4); }
  }
  // morceaux tranchés
  for (const d of G.deb) { cx.save(); cx.translate(SX(d.x), SY(d.y + d.h / 2)); cx.rotate(d.rot); drawIng(d.ty, 0, d.h * K / 2, d.w * K, d.h * K); cx.restore(); }
  // particules
  for (const q of G.parts) { cx.globalAlpha = Math.max(0, q.life / q.max); cx.fillStyle = q.col; cx.fillRect(SX(q.x) - q.sz * K / 2, SY(q.y) - q.sz * K / 2, q.sz * K, q.sz * K); }
  cx.globalAlpha = 1;
  // textes flottants
  cx.textAlign = 'center'; cx.lineJoin = 'round';
  for (const s of G.txt) {
    cx.globalAlpha = Math.min(1, s.life * 2); const fs = Math.round(22 * s.big * Math.min(1.3, K)); cx.font = `${fs}px 'Lilita One', cursive`;
    cx.lineWidth = 5; cx.strokeStyle = OL; cx.strokeText(s.s, SX(s.x), SY(s.y)); cx.fillStyle = s.col; cx.fillText(s.s, SX(s.x), SY(s.y));
  }
  cx.globalAlpha = 1;
  if (G.hot > 0) { const gr = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7); gr.addColorStop(0, '#ff3a0000'); gr.addColorStop(1, '#ff3a0055'); cx.fillStyle = gr; cx.fillRect(0, 0, W, H); }
  if (G.ice > 0) { cx.fillStyle = '#c8f0ff30'; cx.fillRect(0, 0, W, H); }
  if (G.flash > 0) { cx.fillStyle = `rgba(255,255,255,${G.flash * 0.6})`; cx.fillRect(0, 0, W, H); }
}

// ---------- Boucle ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now;
  if (paused) { render(); requestAnimationFrame(loop); return; } // pause : rien n'avance
  if (G.state === 'run' || G.state === 'falling') step(dt); else G.t += dt;
  physics(dt);
  render();
  requestAnimationFrame(loop);
}

function hudUpdate() {
  const T = t();
  $('#hScore').textContent = T.floors(G.n); $('#hCoins').textContent = G.coins;
  $('#hZone').textContent = T.Z[G.zone];
  $('#hCombo').textContent = G.hot > 0 ? '🌶️ x2' : G.ice > 0 ? '🧊' : G.combo >= 2 ? T.combo(G.combo) : '';
  const o = save.ord;
  if (o) { $('#oIc').textContent = T.C[o.c][0]; $('#oTx').textContent = G.done ? '✅ ' + T.done : T.goal[o.k](o.n) + ' · ' + Math.min(o.n, ordProg()) + '/' + o.n; }
}

// ---------- Interface ----------
const PANELS = ['#menu', '#shop', '#result', '#revive', '#more'];
const show = id => { for (const s of PANELS) $(s).classList.toggle('hide', s !== id); const play = !id; $('#hud').classList.toggle('hide', !play); $('#order').classList.toggle('hide', !play || !save.ord); };
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const giftAmt = () => 60 + save.best * 2;
function hint(s) { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); }

function clientCard(el, title, state) {
  const o = save.ord, T = t(); el.innerHTML = ''; el.className = 'client' + (state ? ' ' + state : '');
  if (!o) { el.classList.add('hide'); return; }
  const [ic, name, quote] = T.C[o.c];
  const f = document.createElement('span'); f.className = 'face'; f.textContent = ic;
  const d = document.createElement('div');
  const b = document.createElement('b'); b.textContent = title + (LANG === 'fr' ? ' : ' : ': ') + name;
  const q = document.createElement('q'); q.textContent = quote;
  const g = document.createElement('div'); g.textContent = T.goal[o.k](o.n);
  const r = document.createElement('small'); r.textContent = T.reward(o.r);
  d.append(b, q, g, r); el.append(f, d);
}

function texts() {
  const T = t(); document.documentElement.lang = LANG;
  document.title = LANG === 'fr' ? 'Tour de Burgers' : 'Burger Tower'; $('#menu h1').innerHTML = LANG === 'fr' ? 'Tour de<span>Burgers</span>' : 'Burger<span>Tower</span>';
  $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play; $('#upBtn').textContent = T.up; $('#hatBtn').textContent = T.hats;
  $('#mStats').textContent = T.stats(save.best, save.runs); $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
  $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go; $('#rUp').textContent = T.up; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home;
  $('#adTxt').textContent = T.demo; $('#hBest').textContent = T.best + (LANG === 'fr' ? ' : ' : ': ') + save.best;
  $('#vTitle').textContent = T.reviveT; $('#vTxt').textContent = T.reviveTx; $('#vAd').textContent = T.reviveAd; $('#vNo').textContent = T.reviveNo;
  $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
  $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), 'burgers', Portal.kind, LANG));
  const g = save.gift !== today(); $('#giftBtn').classList.toggle('hide', !g && !$('#giftBtn').dataset.g); if (g) $('#giftBtn').textContent = T.gift(giftAmt());
  const can = UPS.some(([k]) => save.lv[k] < maxLv(k) && save.coins >= cost(k, save.lv[k]));
  for (const b of ['#upBtn', '#rUp']) $(b).classList.toggle('gift', can);
  clientCard($('#mClient'), T.order);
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
    const ic = { chef: '👨‍🍳', none: '🐷', bandana: '🧣', pirate: '🏴‍☠️', crown: '👑', viking: '⚔️', top: '🎩', gold: '✨' };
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
const PAUSABLE = ['run', 'falling'];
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
  Snd.init(); if (!save.ord) newOrder(); newRun(); G.state = 'run'; show(null); $('#order').classList.remove('done');
  if (save.runs < 3) { hint(t().tap); setTimeout(() => hint(''), 2400); }
  texts(); hudUpdate(); Portal.gameplayStart();
}
function relaunch() { if (Portal.busy) return; runsSinceAd++; if (runsSinceAd >= 3) { runsSinceAd = 0; Portal.midgame(start); } else start(); }

let lastEarn = 0;
function gameOver() {
  if (G.state !== 'falling') return;
  if (!G.revived && G.n >= 5) { G.state = 'revive'; Portal.gameplayStop(); show('#revive'); $('#vAd').disabled = false; return; }
  finish();
}
function finish() {
  G.state = 'result'; Portal.gameplayStop(); hint(''); $('#banner').classList.add('hide');
  // le pain du dessus, pour finir le burger
  const top = G.stack[G.stack.length - 1]; G.stack.push({ ty: 'bun', x: top.x, w: top.w, h: ING.bun.h, y: topY(), sq: 1 });
  const T = t(), o = save.ord, ok = G.done;
  let earned = G.coins + Math.floor(G.n / 2) + (ok ? o.r : 0);
  earned = Math.round(earned * (1 + save.lv.tip * 0.2));
  lastEarn = earned; save.coins += earned; save.runs++;
  const rec = G.n > save.best; if (rec) { save.best = G.n; Portal.happy(); }
  clientCard($('#rClient'), ok ? T.done : T.fail, ok ? 'ok' : 'ko');
  if (o) { const el = $('#rClient small'); if (el) el.textContent = ok ? '+' + o.r + ' 🪙' : T.goal[o.k](o.n) + ' : ' + Math.min(o.n, ordProg()) + '/' + o.n; }
  if (ok) newOrder();
  store();
  $('#rTitle').textContent = T.over + ' ' + T.res[G.n >= 95 ? 3 : G.n >= 50 ? 2 : G.n >= 20 ? 1 : 0];
  $('#rScore').textContent = T.floors(G.n); $('#rCoins').textContent = earned;
  $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !rec);
  $('#rInfo').textContent = T.info(G.perfects, G.bestCombo) + ' · ' + T.Z[G.zone];
  $('#x2Btn').disabled = earned < 5; $('#x2Btn').textContent = T.x2;
  texts(); show('#result');
}

function press(e) {
  if (e && e.target && e.target.closest && e.target.closest('button,.panel,a')) return;
  Snd.init();
  if (G.state === 'run') drop();
}
addEventListener('pointerdown', press);
addEventListener('keydown', e => {
  if (['Space', 'ArrowDown', 'Enter', 'KeyS'].includes(e.code)) { if (!e.repeat) { if (G.state === 'result') relaunch(); else if (G.state === 'run') drop(); } e.preventDefault(); }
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
    if (ok && G.state === 'revive') { G.revived = true; G.deb = []; G.state = 'run'; spawn(); show(null); hudUpdate(); Portal.gameplayStart(); }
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
    const g = giftAmt(); save.gift = today(); save.coins += g; store(); Snd.init(); Snd.buy(); toast('+' + g + ' 🪙');
    b.dataset.g = g; texts(); b.classList.remove('hide'); b.textContent = t().giftAd; return;
  }
  if (!b.dataset.g) return;
  b.disabled = true;
  Portal.rewarded(ok => { b.disabled = false; if (ok) { save.coins += +b.dataset.g; toast('+' + b.dataset.g + ' 🪙'); b.dataset.g = ''; store(); } else toast(t().noad); texts(); });
};

(async () => {
  await Portal.init(); load();
  LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  if (!save.ord) { newOrder(); store(); }
  newRun(); G.cur = null;
  texts(); Portal.loaded(); requestAnimationFrame(loop);
})();

window.__game = { G, get save() { return save; }, start, drop, finish, texts, newOrder };
})();
