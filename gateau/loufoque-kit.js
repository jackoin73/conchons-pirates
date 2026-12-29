// Kit commun des « jeux loufoques » : écran, boucle, tactile, sons, menus, boutique de skins, pubs récompensées, FR/EN.
// SOURCE UNIQUE : modifier commun/loufoque-kit.js puis lancer `sh outils/synchro.sh` pour le recopier dans chaque jeu.
// Un jeu appelle Kit.start({ ...config, game: { reset, update, draw, down, move, up, revive } }).
// Le jeu travaille dans un repère fixe (vw × vh, 400 × 700 par défaut) ; K.vis donne la zone visible réelle pour remplir le fond.
'use strict';
const Kit = (() => {
const $ = s => document.querySelector(s);
const el = (tag, attrs = {}, parent) => { const e = document.createElement(tag); for (const k in attrs) { if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); } if (parent) parent.append(e); return e; };

const CSS = `
@font-face{font-family:'Lilita One';font-display:swap;src:url(fonts/lilita-one.woff2) format('woff2')}
@font-face{font-family:Nunito;font-weight:700 900;font-display:swap;src:url(fonts/nunito.woff2) format('woff2')}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
html,body{height:100%;overflow:hidden;background:var(--bg);font-family:Nunito,system-ui,sans-serif;color:#2a1a10;touch-action:none}
canvas{position:fixed;inset:0;display:block}
.hide{display:none!important}
button{font:inherit;cursor:pointer;border:0;border-radius:16px;min-height:46px;padding:8px 14px;color:#2a1a10;background:#fff;box-shadow:0 5px 0 #b88a5a;font-weight:900;transition:transform .08s}
button:active{transform:translateY(3px);box-shadow:0 2px 0 #b88a5a}
button:disabled{opacity:.45}
button:focus-visible{outline:3px solid var(--ac);outline-offset:2px}
.panel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,420px);max-height:94vh;overflow:auto;background:#fff4dd;border:4px solid #3a2010;border-radius:26px;padding:18px 18px 16px;text-align:center;box-shadow:0 10px 0 #3a2010,0 20px 40px #0005;display:flex;flex-direction:column;gap:10px;z-index:5}
h1{font-family:'Lilita One',cursive;font-weight:400;font-size:clamp(38px,11vw,56px);line-height:.95;color:var(--ac);-webkit-text-stroke:2px #3a2010;text-shadow:0 4px 0 #3a2010;transform:rotate(-3deg);margin:4px 0}
h1 span{display:block;color:var(--ac2)}
h2{font-family:'Lilita One',cursive;font-weight:400;font-size:32px;color:var(--ac);-webkit-text-stroke:1.5px #3a2010;text-shadow:0 3px 0 #3a2010}
.sub{font-size:16px}.how{font-size:14px;color:#7a4a24;background:#fff;border-radius:14px;padding:8px}
.stats{font-size:15px;color:#7a4a24}
.row{display:flex;gap:10px}.row>*{flex:1}
.row.small button{min-height:44px;flex:0 0 64px}.row.small{justify-content:center}
.big{font-family:'Lilita One',cursive;font-weight:400;font-size:30px;background:var(--ac);color:#fff;box-shadow:0 6px 0 #0006;min-height:64px;-webkit-text-stroke:1px #3a2010;animation:kpulse 1.4s infinite}
.big:active{box-shadow:0 2px 0 #0006}
@keyframes kpulse{50%{transform:scale(1.04)}}
.mid{font-size:17px}
.go{background:#5ad16a;color:#fff;box-shadow:0 5px 0 #2f8a3b;-webkit-text-stroke:.5px #1a4a20}
.gift{background:#ffcf3f;box-shadow:0 5px 0 #b88a10}
.adbtn{background:#3fa9ff;color:#fff;box-shadow:0 5px 0 #1f6ab0;font-size:17px}
.link{background:none;box-shadow:none;text-decoration:underline;color:#7a4a24;min-height:40px}
.wallet{font-size:20px}
.list{display:flex;flex-direction:column;gap:8px;text-align:left}
.item{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid #e8c89a;border-radius:16px;padding:8px 10px}
.item .ic{font-size:30px;width:40px;text-align:center;flex:none}
.item .tx{flex:1}.item .tx b{display:block;font-size:16px}.item .tx small{font-size:13px;color:#7a4a24}
.item button{flex:none;min-width:84px;font-size:15px;padding:6px 10px;min-height:44px}
.item button.cant{background:#eee;box-shadow:0 5px 0 #bbb}
.item.eq{border-color:var(--ac)}
.bigdist{font-family:'Lilita One',cursive;font-size:56px;line-height:1;color:#3a2010}
.rec{font-family:'Lilita One',cursive;font-size:22px;color:var(--ac);animation:kpulse .7s infinite}
.earn{font-size:24px}.goal{font-size:14px;color:#7a4a24}
#hud{position:fixed;top:10px;left:10px;right:10px;display:flex;gap:8px;align-items:flex-start;pointer-events:none;z-index:2}
.pill{background:#fff4ddee;border:3px solid #3a2010;border-radius:14px;padding:4px 10px;font-size:18px;display:flex;flex-direction:column;line-height:1.1}
.pill b{font-family:'Lilita One',cursive;font-weight:400;font-size:24px}
.pill small{font-size:12px;color:#7a4a24}
.pill.coins{flex-direction:row;align-items:center;gap:6px;margin-left:auto}
.pill.extra{flex-direction:row;align-items:center;gap:6px}
#hint{position:fixed;left:3vw;bottom:14%;font-family:'Lilita One',cursive;font-size:clamp(20px,5.5vw,30px);color:#fff;-webkit-text-stroke:1.5px #3a2010;text-shadow:0 3px 0 #3a2010;pointer-events:none;text-align:center;width:94vw;animation:kpulse 1s infinite;z-index:2}
#banner{position:fixed;left:50%;top:22%;transform:translateX(-50%);font-family:'Lilita One',cursive;font-size:clamp(26px,8vw,44px);color:var(--ac2);-webkit-text-stroke:2px #3a2010;text-shadow:0 4px 0 #3a2010;pointer-events:none;text-align:center;white-space:nowrap;animation:kpop .4s;z-index:2}
#banner small{display:block;font-size:.55em;color:#fff}
@keyframes kpop{from{transform:translateX(-50%) scale(.3)}}
#adov{position:fixed;inset:0;background:#000c;display:flex;align-items:center;justify-content:center;z-index:9;color:#fff;text-align:center}
#adov b{font-size:60px}
#adov i{display:block;width:200px;height:8px;background:#fff3;border-radius:4px;margin-top:10px;position:relative;overflow:hidden}
#adov i::after{content:'';position:absolute;inset:0;background:#3fa9ff;animation:kfill 2s linear forwards;transform-origin:left}
@keyframes kfill{from{transform:scaleX(0)}}
#toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#3a2010;color:#fff;padding:10px 16px;border-radius:14px;z-index:10;font-size:15px;max-width:90vw;text-align:center}
.gamelink{text-decoration:none;color:inherit}
@media (prefers-reduced-motion:reduce){.big,#hint,.rec{animation:none}}
@media (max-height:520px){.panel{padding:10px 14px;gap:6px}h1{font-size:36px}.bigdist{font-size:40px}.big{min-height:52px;font-size:24px}}
@media (max-height:430px) and (orientation:landscape){.panel{zoom:.7;max-height:calc(96vh / .7)}.how{display:none}}
`;

const COMMON = {
  fr: { play: 'JOUER !', skins: '🎨 Skins', best: 'Record', stats: (b, r) => `Record : ${b} · Parties : ${r}`, back: 'Retour', wear: 'Choisir', worn: 'Choisi',
    rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les pièces', x2done: 'Pièces doublées !', again: 'Rejouer', home: 'Menu',
    gift: g => `🎁 Cadeau du jour : ${g} 🪙`, noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
    reviveT: 'Deuxième chance ?', reviveTx: 'Regarde une pub pour continuer ta partie.', reviveAd: '📺 Continuer', reviveNo: 'Non merci',
    more: '🎮 Autres jeux', moreT: 'Autres jeux', over: 'Perdu !', skinT: 'Skins', need: n => `Encore ${n} 🪙` },
  en: { play: 'PLAY!', skins: '🎨 Skins', best: 'Best', stats: (b, r) => `Best: ${b} · Games: ${r}`, back: 'Back', wear: 'Pick', worn: 'Picked',
    rec: 'NEW RECORD!', x2: '📺 Double coins', x2done: 'Coins doubled!', again: 'Play again', home: 'Menu',
    gift: g => `🎁 Daily gift: ${g} 🪙`, noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
    reviveT: 'Second chance?', reviveTx: 'Watch an ad to keep playing.', reviveAd: '📺 Continue', reviveNo: 'No thanks',
    more: '🎮 More games', moreT: 'More games', over: 'Game over!', skinT: 'Skins', need: n => `${n} 🪙 to go` },
};

const K = {
  W: 0, H: 0, s: 1, ox: 0, oy: 0, vw: 400, vh: 700, vis: { x0: 0, y0: 0, x1: 400, y1: 700 },
  t: 0, time: 0, score: 0, coins: 0, state: 'menu', revived: false, lang: 'fr', T: {}, skin: '', save: null, extra: null,
  parts: [], pops: [], shakeA: 0, ptr: { down: false, x: 0, y: 0 }, cx: null,
  rnd: (a, b) => a + Math.random() * (b - a), pick: a => a[Math.random() * a.length | 0], clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
};
let cfg, G, cv, cx, DPR = 1, runsSinceAd = 0, deadT = 0, lastHud = '';

// ---------- Son ----------
const Snd = {
  ac: null, master: null, noise: null,
  init() {
    if (this.ac) { if (this.ac.state === 'suspended' && !Portal.busy) this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = K.save.snd ? 0.5 : 0; this.master.connect(this.ac.destination);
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
  hiss(dur, vol, freq, delay = 0, type = 'lowpass') {
    if (!this.ac) return;
    const a = this.ac, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime + delay;
    s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t0); s.stop(t0 + dur + 0.02);
  },
  coin() { this.tone('square', 990, 1320, 0.06, 0.1); this.tone('square', 1320, 1760, 0.08, 0.08, 0.05); },
  pop() { this.tone('sine', 500, 1200, 0.08, 0.25); },
  hit() { this.hiss(0.35, 0.6, 900); this.tone('sawtooth', 300, 70, 0.3, 0.25); },
  boom() { this.hiss(0.7, 0.9, 600); this.tone('sine', 120, 40, 0.5, 0.5); },
  jump() { this.tone('square', 300, 650, 0.12, 0.12); },
  fart(len = 0.35) { // le son le plus important de la série
    if (!this.ac) return;
    const a = this.ac, o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(), t0 = a.currentTime, b = 70 + Math.random() * 40;
    o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 500;
    for (let i = 0; i <= 8; i++) o.frequency.setValueAtTime(b * (0.8 + Math.random() * 0.5), t0 + len * i / 8);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t0 + len);
    o.connect(f); f.connect(g); g.connect(this.master); o.start(t0); o.stop(t0 + len + 0.03); this.hiss(len, 0.15, 300);
  },
  oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.16); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.13, 0.13); },
  win() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => this.tone('triangle', f, f * 0.97, 0.18, 0.22, i * 0.14)); },
};

// ---------- Sauvegarde ----------
function load() {
  K.save = { coins: 0, best: 0, runs: 0, skins: [cfg.skins[0].id], skin: cfg.skins[0].id, gift: '', snd: true, lang: '', extra: {} };
  try { const s = JSON.parse(Portal.get(cfg.key) || 'null'); if (s) Object.assign(K.save, s); } catch (e) {}
  K.extra = K.save.extra = K.save.extra || {}; K.skin = K.save.skin;
}
function store() { Portal.set(cfg.key, JSON.stringify(K.save)); }

// ---------- Écran ----------
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); K.W = innerWidth; K.H = innerHeight;
  cv.width = K.W * DPR | 0; cv.height = K.H * DPR | 0; cv.style.width = K.W + 'px'; cv.style.height = K.H + 'px';
  K.s = Math.min(K.W / K.vw, K.H / K.vh); K.ox = (K.W - K.vw * K.s) / 2; K.oy = (K.H - K.vh * K.s) / 2;
  K.vis = { x0: -K.ox / K.s, y0: -K.oy / K.s, x1: K.vw + K.ox / K.s, y1: K.vh + K.oy / K.s };
}
const toLocal = e => ({ x: (e.clientX - K.ox) / K.s, y: (e.clientY - K.oy) / K.s });

// ---------- Effets ----------
K.fx = (x, y, n, col, sp = 300, life = 0.8, sz = 4, g = 600) => {
  for (let i = 0; i < n && K.parts.length < 600; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; K.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col: Array.isArray(col) ? K.pick(col) : col, sz: sz * K.rnd(0.6, 1.4), g }); }
};
K.pop = (txt, x, y, col = '#fff', size = 26) => K.pops.push({ txt, x, y, col, size, life: 0.9 });
K.shake = a => { K.shakeA = Math.max(K.shakeA, a); };
K.add = (n, x, y) => { K.score += n; if (x !== undefined) K.pop('+' + n, x, y, '#fff'); };
K.coin = (n = 1, x, y) => { K.coins += n; Snd.coin(); if (x !== undefined) K.fx(x, y, 6, '#ffd23f', 140, 0.35, 3, 0); };
K.banner = (txt, sub) => {
  const b = $('#banner'); b.textContent = txt; if (sub) el('small', { text: sub }, b);
  b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(K.banner.t); K.banner.t = setTimeout(() => b.classList.add('hide'), 1300);
};
K.hint = txt => { const h = $('#hint'); h.textContent = txt || ''; h.classList.toggle('hide', !txt); };
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2200); }
K.toast = toast;

// Petits outils de dessin
K.rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
K.circ = (c, x, y, r, fill, stroke, lw = 3) => { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, 6.283); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
K.ell = (c, x, y, rx, ry, fill, stroke, lw = 3, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, 6.283); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); } };
K.text = (c, txt, x, y, size = 28, col = '#fff', align = 'center') => {
  c.font = `${size}px 'Lilita One', Nunito, sans-serif`; c.textAlign = align; c.textBaseline = 'middle';
  c.lineWidth = Math.max(3, size / 6); c.strokeStyle = '#3a2010'; c.lineJoin = 'round'; c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y);
};
K.emoji = (c, e, x, y, size, rot = 0) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.font = `${size}px serif`; c.fillStyle = '#000'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 0, 0); c.restore(); };
// Cochon cartoon vu de face (r = rayon de la tête)
K.pig = (c, x, y, r, o = {}) => {
  const body = o.col || '#ffa8c0', dark = o.dark || '#e06a90';
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot);
  K.ell(c, -r * 0.7, -r * 0.75, r * 0.32, r * 0.4, body, '#3a2010', 3, -0.5); K.ell(c, r * 0.7, -r * 0.75, r * 0.32, r * 0.4, body, '#3a2010', 3, 0.5);
  K.circ(c, 0, 0, r, body, '#3a2010', 3);
  K.ell(c, 0, r * 0.25, r * 0.42, r * 0.3, dark, '#3a2010', 2.5);
  K.ell(c, -r * 0.15, r * 0.25, r * 0.07, r * 0.11, '#3a2010'); K.ell(c, r * 0.15, r * 0.25, r * 0.07, r * 0.11, '#3a2010');
  const ey = -r * 0.25, crazy = o.crazy;
  K.circ(c, -r * 0.35, ey, r * (crazy ? 0.24 : 0.17), '#fff', '#3a2010', 2); K.circ(c, r * 0.35, ey, r * (crazy ? 0.18 : 0.17), '#fff', '#3a2010', 2);
  const lx = o.look ? o.look[0] * r * 0.06 : 0, ly = o.look ? o.look[1] * r * 0.06 : 0;
  K.circ(c, -r * 0.35 + lx + (crazy ? r * 0.08 : 0), ey + ly, r * 0.08, '#111'); K.circ(c, r * 0.35 + lx - (crazy ? r * 0.06 : 0), ey + ly - (crazy ? r * 0.05 : 0), r * 0.08, '#111');
  if (o.mouth !== false) { c.beginPath(); c.arc(0, r * 0.55, r * 0.22, 0.2, Math.PI - 0.2); c.lineWidth = 2.5; c.strokeStyle = '#3a2010'; c.stroke(); }
  if (o.hat) K.emoji(c, o.hat, 0, -r * 1.05, r * 0.9);
  c.restore();
};
K.snd = Snd;

// ---------- DOM ----------
function build() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  document.documentElement.style.setProperty('--bg', cfg.colors.bg); document.documentElement.style.setProperty('--ac', cfg.colors.ac); document.documentElement.style.setProperty('--ac2', cfg.colors.ac2 || '#ffcf3f');
  const b = document.body;
  cv = $('#cv') || el('canvas', { id: 'cv' }, b); cx = K.cx = cv.getContext('2d');
  b.insertAdjacentHTML('beforeend', `
<div id="hud" class="hide"><div class="pill"><b id="hScore">0</b><small id="hBest"></small></div><div class="pill extra hide" id="hExtra"></div><div class="pill coins">🪙 <b id="hCoins">0</b></div></div>
<div id="hint" class="hide"></div><div id="banner" class="hide"></div>
<section id="menu" class="panel"><h1 id="mTitle"></h1><p id="mSub" class="sub"></p><p id="mHow" class="how"></p><p id="mStats" class="stats"></p>
 <button id="playBtn" class="big"></button><div class="row"><button id="skinBtn" class="mid"></button><button id="moreBtn" class="mid hide"></button></div>
 <button id="giftBtn" class="gift hide"></button><div class="row small"><button id="langBtn">EN</button><button id="sndBtn">🔊</button></div></section>
<section id="shop" class="panel hide"><h2 id="shopT"></h2><p class="wallet">🪙 <b id="sCoins">0</b></p><div id="shopList" class="list"></div><div class="row"><button id="shopBack" class="mid"></button><button id="shopGo" class="mid go"></button></div></section>
<section id="revive" class="panel hide"><h2 id="vTitle"></h2><p id="vTxt" class="sub"></p><button id="vAd" class="adbtn"></button><button id="vNo" class="link"></button></section>
<section id="result" class="panel hide"><h2 id="rTitle"></h2><p class="bigdist" id="rScore"></p><p id="rRec" class="rec hide"></p><p id="rInfo" class="goal"></p><p class="earn">🪙 +<b id="rCoins">0</b></p>
 <button id="x2Btn" class="adbtn"></button><div class="row"><button id="rSkin" class="mid"></button><button id="rAgain" class="mid go"></button></div><button id="rHome" class="link"></button></section>
<section id="more" class="panel hide"><h2 id="moreT"></h2><div id="moreList" class="list"></div><button id="moreBack" class="mid"></button></section>
<div id="adov" class="hide"><div><b>📺</b><p id="adTxt"></p><i></i></div></div><div id="toast" class="hide"></div>`);
}
const PANELS = ['#menu', '#shop', '#revive', '#result', '#more'];
function show(id) { for (const p of PANELS) $(p).classList.toggle('hide', p !== id); $('#hud').classList.toggle('hide', K.state !== 'play' && K.state !== 'dead'); }
const L = o => (o && typeof o === 'object' && !Array.isArray(o) && (o.fr !== undefined || o.en !== undefined)) ? (o[K.lang] ?? o.fr) : o;
const fmt = v => cfg.fmt ? cfg.fmt(v) : String(Math.floor(v));
const giftAmt = () => 40 + Math.min(10, K.save.runs) * 10;
const today = () => new Date().toISOString().slice(0, 10);

function texts() {
  K.T = Object.assign({}, COMMON[K.lang], cfg.txt ? cfg.txt[K.lang] : {});
  document.documentElement.lang = K.lang; document.title = L(cfg.title).replace('|', ' ');
  const [a, bb] = L(cfg.title).split('|'); const h = $('#mTitle'); h.textContent = a; if (bb) el('span', { text: bb }, h);
  $('#mSub').textContent = L(cfg.sub); $('#mHow').textContent = L(cfg.how);
  $('#mStats').textContent = K.T.stats(fmt(K.save.best), K.save.runs);
  $('#playBtn').textContent = L(cfg.playTxt) || K.T.play; $('#skinBtn').textContent = K.T.skins; $('#moreBtn').textContent = K.T.more;
  $('#langBtn').textContent = K.lang === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = K.save.snd ? '🔊' : '🔇';
  const gb = $('#giftBtn'); gb.classList.toggle('hide', K.save.gift === today()); gb.textContent = K.T.gift(giftAmt());
  $('#shopT').textContent = K.T.skinT; $('#shopBack').textContent = K.T.back; $('#shopGo').textContent = K.T.again;
  $('#vTitle').textContent = K.T.reviveT; $('#vTxt').textContent = L(cfg.reviveTxt) || K.T.reviveTx; $('#vAd').textContent = K.T.reviveAd; $('#vNo').textContent = K.T.reviveNo;
  $('#x2Btn').textContent = K.T.x2; $('#rSkin').textContent = K.T.skins; $('#rAgain').textContent = K.T.again; $('#rHome').textContent = K.T.home;
  $('#moreT').textContent = K.T.moreT; $('#moreBack').textContent = K.T.back; $('#adTxt').textContent = K.T.demo;
  $('#hBest').textContent = K.T.best + ' ' + fmt(K.save.best);
  $('#moreBtn').classList.toggle('hide', !(typeof renderPigGames === 'function' && renderPigGames($('#moreList'), cfg.id, Portal.kind, K.lang)));
  if (G.texts) G.texts();
}
function shop() {
  $('#sCoins').textContent = K.save.coins; const list = $('#shopList'); list.innerHTML = '';
  for (const s of cfg.skins) {
    const own = K.save.skins.includes(s.id), on = K.save.skin === s.id;
    const it = el('div', { class: 'item' + (on ? ' eq' : '') }, list);
    el('span', { class: 'ic', text: s.icon }, it);
    const tx = el('div', { class: 'tx' }, it); el('b', { text: L(s.name) }, tx); if (s.desc) el('small', { text: L(s.desc) }, tx);
    const bt = el('button', {}, it);
    if (own) { bt.textContent = on ? K.T.worn : K.T.wear; bt.disabled = on; bt.onclick = () => { K.save.skin = K.skin = s.id; store(); shop(); }; }
    else { bt.textContent = s.price + ' 🪙'; if (K.save.coins < s.price) { bt.className = 'cant'; bt.onclick = () => toast(K.T.need(s.price - K.save.coins)); } else bt.onclick = () => { K.save.coins -= s.price; K.save.skins.push(s.id); K.save.skin = K.skin = s.id; store(); Snd.win(); shop(); }; }
  }
}
function hud() {
  $('#hScore').textContent = fmt(K.score); $('#hCoins').textContent = K.save.coins + K.coins;
  const x = G.hud ? G.hud() : ''; if (x !== lastHud) { lastHud = x; const e = $('#hExtra'); e.textContent = x; e.classList.toggle('hide', !x); }
}

// ---------- Déroulement ----------
function start() {
  Snd.init(); K.score = 0; K.coins = 0; K.t = 0; K.revived = false; K.parts = []; K.pops = []; K.state = 'play';
  G.reset(); show(null); texts(); hud(); Portal.gameplayStart();
  K.hint(L(cfg.hint) || L(cfg.how)); clearTimeout(start.h); start.h = setTimeout(() => K.hint(''), 2600);
}
function relaunch() { runsSinceAd++; if (runsSinceAd >= 3) { runsSinceAd = 0; Portal.midgame(start); } else start(); }
K.over = (canRevive = true) => {
  if (K.state !== 'play') return;
  K.state = 'dead'; deadT = 0; K.canRevive = canRevive && !K.revived && cfg.revive !== false; Portal.gameplayStop(); K.hint('');
};
function afterDeath() {
  if (K.canRevive && K.t > 6) { K.state = 'revive'; show('#revive'); $('#vAd').disabled = false; }
  else finish();
}
function finish() {
  K.state = 'result'; Portal.gameplayStop(); $('#banner').classList.add('hide');
  const sc = Math.floor(K.score), earned = K.coins + Math.floor(sc * (cfg.coinRate ?? 0.1));
  const rec = sc > K.save.best && sc > 0; if (rec) { K.save.best = sc; Portal.happy(); Snd.win(); } else Snd.lose();
  K.save.coins += earned; K.save.runs++; store();
  $('#rTitle').textContent = G.title ? G.title() : K.T.over; $('#rScore').textContent = fmt(sc); $('#rRec').textContent = K.T.rec; $('#rRec').classList.toggle('hide', !rec);
  $('#rInfo').textContent = (G.info ? G.info() + ' · ' : '') + K.T.best + ' ' + fmt(K.save.best);
  $('#rCoins').textContent = earned; const x2 = $('#x2Btn'); x2.dataset.e = earned; x2.disabled = false; x2.textContent = K.T.x2; x2.classList.toggle('hide', earned <= 0);
  show('#result'); texts();
}
K.finish = () => { if (K.state === 'play' || K.state === 'dead') { K.state = 'dead'; K.canRevive = false; deadT = 9; Portal.gameplayStop(); } };

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - (loop.last || now)) / 1000); loop.last = now; K.time += dt;
  if (K.state === 'play' && !K.paused) { K.t += dt; G.update(dt); }
  else if (K.state === 'dead') { deadT += dt; if (G.deadUpdate) G.deadUpdate(dt); if (deadT > 1) afterDeath(); }
  else if (G.idle) G.idle(dt);
  for (const p of K.parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  K.parts = K.parts.filter(p => p.life > 0);
  for (const p of K.pops) { p.life -= dt; p.y -= 50 * dt; } K.pops = K.pops.filter(p => p.life > 0);
  K.shakeA = Math.max(0, K.shakeA - dt * 40);
  // dessin
  cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.fillStyle = cfg.colors.bg; cx.fillRect(0, 0, K.W, K.H);
  const sh = K.shakeA; cx.translate(K.ox + K.rnd(-sh, sh), K.oy + K.rnd(-sh, sh)); cx.scale(K.s, K.s);
  cx.save(); G.draw(cx); cx.restore();
  for (const p of K.parts) { cx.globalAlpha = Math.min(1, p.life / p.max * 2); cx.fillStyle = p.col; cx.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz); }
  cx.globalAlpha = 1;
  for (const p of K.pops) { cx.globalAlpha = Math.min(1, p.life * 2); K.text(cx, p.txt, p.x, p.y, p.size, p.col); } cx.globalAlpha = 1;
  if (G.drawTop) { cx.setTransform(DPR, 0, 0, DPR, 0, 0); G.drawTop(cx); }
  if (K.state === 'play' || K.state === 'dead') hud();
}

function wire() {
  cv.addEventListener('pointerdown', e => { Snd.init(); const p = toLocal(e); K.ptr = { down: true, x: p.x, y: p.y, sx: p.x, sy: p.y, t0: K.time }; if (K.state === 'play' && G.down) G.down(p.x, p.y, e); });
  addEventListener('pointermove', e => { const p = toLocal(e); K.ptr.x = p.x; K.ptr.y = p.y; if (K.state === 'play' && G.move) G.move(p.x, p.y, e); });
  addEventListener('pointerup', e => { if (!K.ptr.down) return; const p = toLocal(e); K.ptr.down = false; if (K.state === 'play' && G.up) G.up(p.x, p.y, e); });
  addEventListener('pointercancel', () => { K.ptr.down = false; if (K.state === 'play' && G.up) G.up(K.ptr.x, K.ptr.y); });
  addEventListener('keydown', e => {
    if (e.repeat) return; Snd.init();
    if (K.state === 'play' && G.key) { if (G.key(e.code, true) !== false) e.preventDefault(); }
    else if ((e.code === 'Space' || e.code === 'Enter') && (K.state === 'menu' || K.state === 'result') && !$('#adov').offsetParent) { e.preventDefault(); K.state === 'menu' ? start() : relaunch(); }
  });
  addEventListener('keyup', e => { if (K.state === 'play' && G.key) G.key(e.code, false); });
  addEventListener('blur', () => { K.ptr.down = false; if (K.state === 'play' && G.up) G.up(K.ptr.x, K.ptr.y); });
  addEventListener('resize', resize); document.addEventListener('contextmenu', e => e.preventDefault());
  $('#playBtn').onclick = start; $('#rAgain').onclick = relaunch; $('#shopGo').onclick = () => { K.state === 'menu' ? start() : relaunch(); };
  $('#skinBtn').onclick = () => { shop(); show('#shop'); }; $('#rSkin').onclick = () => { shop(); show('#shop'); };
  $('#shopBack').onclick = () => { if (K.state === 'result') show('#result'); else { show('#menu'); texts(); } };
  $('#rHome').onclick = () => { K.state = 'menu'; G.reset(); show('#menu'); texts(); };
  $('#moreBtn').onclick = () => show('#more'); $('#moreBack').onclick = () => show('#menu');
  $('#langBtn').onclick = () => { K.lang = K.save.lang = K.lang === 'fr' ? 'en' : 'fr'; store(); texts(); };
  $('#sndBtn').onclick = () => { K.save.snd = !K.save.snd; store(); Snd.init(); Snd.setOn(K.save.snd); texts(); };
  $('#vAd').onclick = () => { const b = $('#vAd'); b.disabled = true; Portal.rewarded(ok => {
    if (ok && K.state === 'revive') { K.revived = true; K.state = 'play'; show(null); G.revive(); Portal.gameplayStart(); }
    else { b.disabled = false; if (!ok) toast(K.T.noad); } }); };
  $('#vNo').onclick = finish;
  $('#x2Btn').onclick = () => { const b = $('#x2Btn'); b.disabled = true; Portal.rewarded(ok => {
    if (ok && b.dataset.e) { const e = +b.dataset.e; K.save.coins += e; store(); $('#rCoins').textContent = e * 2; b.dataset.e = ''; b.textContent = K.T.x2done; Snd.coin(); }
    else { b.disabled = false; toast(K.T.noad); } }); };
  $('#giftBtn').onclick = () => { K.save.gift = today(); K.save.coins += giftAmt(); store(); Snd.win(); toast('+' + giftAmt() + ' 🪙'); texts(); };
  Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) loop.last = 0; });
  // Onglet caché ou iframe sans focus : pause (son coupé par portal.js)
  Portal.onHide = () => {
    if (K.state !== 'play' || K.paused) return;
    K.paused = true; K.ptr.down = false; if (G.up) G.up(K.ptr.x, K.ptr.y); Portal.gameplayStop();
    Portal.pauseOverlay(K.lang, () => { K.paused = false; loop.last = 0; Portal.gameplayStart(); });
  };
}

K.start = async c => {
  cfg = c; G = c.game; K.vw = c.vw || 400; K.vh = c.vh || 700;
  build(); resize(); wire();
  await Portal.init(); load();
  K.lang = K.save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  if (G.init) G.init(); G.reset(); texts(); show('#menu'); Portal.loaded(); requestAnimationFrame(loop);
  window.__kit = K; K.G = G;
};
K.L = L;
return K;
})();
