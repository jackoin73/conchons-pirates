// Arcade : moteur commun des petits jeux de cochons (écrans, sauvegarde, pubs, sons, effets, cochon dessiné).
// SOURCE UNIQUE : modifier commun/cochon-arcade.js puis lancer `sh outils/synchro.sh` pour le recopier dans chaque jeu.
// Un jeu appelle Arcade.create({...}) dans son game.js (voir un jeu existant, ex. fourchette/game.js).
'use strict';
const Arcade = (() => {
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.random() * a.length | 0];
function fmt(n) {
  n = Math.floor(n);
  if (n < 10000) return String(n);
  const u = ['', 'k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx'];
  let i = 0; while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i];
}

// ---------- Textes communs ----------
const BASE = {
  fr: {
    play: 'JOUER !', up: '🔧 Améliorer', skins: '🎨 Costumes', upTitle: 'Améliorations', skinTitle: 'Costumes', back: 'Retour', go: 'Jouer !',
    max: 'MAX', wear: 'Porter', worn: 'Porté', best: 'Record', stats: (b, r) => `Record : ${b} · Parties : ${r}`,
    rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les pièces', x2done: 'Pièces doublées !', again: 'Rejouer', home: 'Menu',
    gift: g => `🎁 Cadeau du jour : ${g} 🪙`, noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
    reviveT: 'Deuxième chance ?', reviveTx: 'Regarde une pub pour continuer la partie.', reviveAd: '📺 Continuer', reviveNo: 'Non merci',
    more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons', over: 'Fin de la partie', pause: 'Pause', resume: 'Reprendre', quit: 'Quitter',
    res: ['Pas mal !', 'Joli !', 'Énorme !', 'Légendaire !'], choose: 'Choisis un bonus', lvl: 'Niveau',
  },
  en: {
    play: 'PLAY!', up: '🔧 Upgrades', skins: '🎨 Outfits', upTitle: 'Upgrades', skinTitle: 'Outfits', back: 'Back', go: 'Play!',
    max: 'MAX', wear: 'Wear', worn: 'Worn', best: 'Best', stats: (b, r) => `Best: ${b} · Games: ${r}`,
    rec: 'NEW RECORD!', x2: '📺 Double coins', x2done: 'Coins doubled!', again: 'Play again', home: 'Menu',
    gift: g => `🎁 Daily gift: ${g} 🪙`, noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
    reviveT: 'Second chance?', reviveTx: 'Watch an ad to keep playing.', reviveAd: '📺 Continue', reviveNo: 'No thanks',
    more: '🐷 More pig games', moreT: 'Pig games', over: 'Game over', pause: 'Paused', resume: 'Resume', quit: 'Quit',
    res: ['Not bad!', 'Nice!', 'Huge!', 'Legendary!'], choose: 'Pick a bonus', lvl: 'Level',
  },
};

// ---------- Style (injecté, pour que chaque jeu tienne en quelques fichiers) ----------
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
button:focus-visible{outline:3px solid var(--a);outline-offset:2px}
.panel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,420px);max-height:94vh;overflow:auto;background:#fff4dd;border:4px solid #4a2a14;border-radius:26px;padding:18px 18px 16px;text-align:center;box-shadow:0 10px 0 #4a2a14,0 20px 40px #0005;display:flex;flex-direction:column;gap:10px;z-index:5}
h1{font-family:'Lilita One',cursive;font-weight:400;font-size:clamp(38px,11vw,58px);line-height:.95;color:var(--a);-webkit-text-stroke:2px #4a2a14;text-shadow:0 4px 0 #4a2a14;transform:rotate(-3deg);margin:4px 0}
h1 span{display:block;color:var(--b);font-size:.66em;margin-top:4px}
h2{font-family:'Lilita One',cursive;font-weight:400;font-size:30px;color:var(--a);-webkit-text-stroke:1.5px #4a2a14;text-shadow:0 3px 0 #4a2a14}
.sub{font-size:16px}.stats{font-size:15px;color:#7a4a24}
.row{display:flex;gap:10px}.row>*{flex:1}
.row.small button{min-height:44px;flex:0 0 64px}.row.small{justify-content:center}
.big{font-family:'Lilita One',cursive;font-weight:400;font-size:30px;background:var(--a);color:#fff;box-shadow:0 6px 0 #0004;min-height:64px;-webkit-text-stroke:1px #4a2a14;animation:pulse 1.4s infinite}
@keyframes pulse{50%{transform:scale(1.04)}}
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
.lv{display:flex;gap:3px;margin-top:4px}.lv i{flex:1;height:6px;border-radius:3px;background:#e8d8c0}.lv i.on{background:var(--a)}
.item button{flex:none;min-width:84px;font-size:15px;padding:6px 10px;min-height:44px}
.item button.cant{background:#eee;box-shadow:0 5px 0 #bbb}
.item.eq{border-color:var(--a)}
button.item{width:100%;text-align:left;box-shadow:0 4px 0 #e8c89a}
.bigdist{font-family:'Lilita One',cursive;font-size:56px;line-height:1;color:#4a2a14}
.rec{font-family:'Lilita One',cursive;font-size:22px;color:#ff4f86;animation:pulse .7s infinite}
.earn{font-size:24px}.goal{font-size:14px;color:#7a4a24}
#hud{position:fixed;top:10px;left:10px;right:10px;display:flex;gap:8px;align-items:flex-start;pointer-events:none;z-index:2}
.pill{background:#fff4ddee;border:3px solid #4a2a14;border-radius:14px;padding:4px 10px;font-size:18px;display:flex;flex-direction:column;line-height:1.1}
.pill b{font-family:'Lilita One',cursive;font-weight:400;font-size:24px}
.pill small{font-size:12px;color:#7a4a24}
.pill.coins{flex-direction:row;align-items:center;gap:6px}
#hMid{margin:0 auto;align-items:center;min-width:60px}
#pauseBtn{pointer-events:auto;min-height:40px;padding:4px 10px;border-radius:12px;font-size:18px}
#hint{position:fixed;left:3vw;bottom:14%;font-family:'Lilita One',cursive;font-size:clamp(20px,5.5vw,30px);color:#fff;-webkit-text-stroke:1.5px #4a2a14;text-shadow:0 3px 0 #4a2a14;pointer-events:none;text-align:center;width:94vw;animation:pulse 1s infinite;z-index:2}
#banner{position:fixed;left:50%;top:24%;transform:translateX(-50%);font-family:'Lilita One',cursive;font-size:clamp(26px,8vw,44px);color:var(--b);-webkit-text-stroke:2px #4a2a14;text-shadow:0 4px 0 #4a2a14;pointer-events:none;text-align:center;white-space:nowrap;animation:pop .4s;z-index:3}
#banner small{display:block;font-size:.55em;color:#fff}
@keyframes pop{from{transform:translateX(-50%) scale(.3)}}
#adov{position:fixed;inset:0;background:#000c;display:flex;align-items:center;justify-content:center;z-index:9;color:#fff;text-align:center}
#adov b{font-size:60px}
#adov i{display:block;width:200px;height:8px;background:#fff3;border-radius:4px;margin-top:10px;position:relative;overflow:hidden}
#adov i::after{content:'';position:absolute;inset:0;background:#3fa9ff;animation:fill 2s linear forwards;transform-origin:left}
@keyframes fill{from{transform:scaleX(0)}}
#toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#4a2a14;color:#fff;padding:10px 16px;border-radius:14px;z-index:10;font-size:15px;max-width:90vw;text-align:center}
.gamelink{text-decoration:none;color:inherit}
@media (prefers-reduced-motion:reduce){.big,#hint,.rec{animation:none}}
@media (max-height:520px){.panel{padding:10px 14px;gap:6px}h1{font-size:36px}.bigdist{font-size:40px}.big{min-height:52px;font-size:24px}}
@media (max-height:430px) and (orientation:landscape){.panel{zoom:.7;max-height:calc(96vh / .7)}.how{display:none}}
`;

const HTML = `
<div id="hud" class="hide">
  <div class="pill"><b id="hScore">0</b><small id="hBest"></small></div>
  <div class="pill" id="hMid"><b id="hMidB"></b><small id="hMidS"></small></div>
  <div class="pill coins">🪙 <b id="hCoins">0</b></div>
  <button id="pauseBtn">⏸</button>
</div>
<div id="hint" class="hide"></div>
<div id="banner" class="hide"></div>
<section id="menu" class="panel">
  <h1 id="mTitle"></h1>
  <p id="mSub" class="sub"></p>
  <p id="mStats" class="stats"></p>
  <button id="playBtn" class="big"></button>
  <div class="row"><button id="upBtn" class="mid"></button><button id="skinBtn" class="mid"></button></div>
  <button id="giftBtn" class="gift hide"></button>
  <button id="moreBtn" class="mid hide"></button>
  <div class="row small"><button id="langBtn">EN</button><button id="sndBtn">🔊</button></div>
</section>
<section id="shop" class="panel hide">
  <h2 id="shopTitle"></h2>
  <p class="wallet">🪙 <b id="sCoins">0</b></p>
  <div id="shopList" class="list"></div>
  <div class="row"><button id="shopBack" class="mid"></button><button id="shopGo" class="mid go"></button></div>
</section>
<section id="revive" class="panel hide">
  <h2 id="vTitle"></h2><p id="vTxt" class="sub"></p>
  <button id="vAd" class="adbtn"></button><button id="vNo" class="link"></button>
</section>
<section id="choose" class="panel hide"><h2 id="cTitle"></h2><div id="cList" class="list"></div></section>
<section id="pause" class="panel hide"><h2 id="pTitle"></h2><button id="pGo" class="big"></button><button id="pQuit" class="link"></button></section>
<section id="result" class="panel hide">
  <h2 id="rTitle"></h2>
  <p class="bigdist" id="rScore"></p>
  <p id="rRec" class="rec hide"></p>
  <p id="rInfo" class="goal"></p>
  <p class="earn">🪙 +<b id="rCoins">0</b></p>
  <button id="x2Btn" class="adbtn"></button>
  <div class="row"><button id="rUp" class="mid"></button><button id="rAgain" class="mid go"></button></div>
  <button id="rHome" class="link"></button>
</section>
<section id="more" class="panel hide"><h2 id="moreTitle"></h2><div id="moreList" class="list"></div><button id="moreBack" class="mid"></button></section>
<div id="adov" class="hide"><div><b>📺</b><p id="adTxt"></p><i></i></div></div>
<div id="toast" class="hide"></div>`;

// ---------- Son ----------
const Snd = {
  ac: null, master: null, on: true,
  init() {
    if (this.ac) { if (this.ac.state === 'suspended' && !Portal.busy) this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = this.on ? 0.5 : 0; this.master.connect(this.ac.destination);
      const n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noise = b;
    } catch (e) { this.ac = null; }
  },
  setOn(on) { this.on = on; if (this.master) this.master.gain.value = on ? 0.5 : 0; },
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
  // petits sons prêts à l'emploi
  tap() { this.tone('square', 500, 700, 0.05, 0.08); },
  pop() { this.tone('sine', 600, 1200, 0.08, 0.2); },
  coin() { this.tone('square', 990, 1320, 0.06, 0.08); this.tone('square', 1320, 1760, 0.08, 0.06, 0.05); },
  hit() { this.hiss(0.3, 0.6, 1200); this.tone('sawtooth', 260, 70, 0.25, 0.2); },
  boom() { this.hiss(0.7, 0.9, 700); this.tone('triangle', 120, 40, 0.5, 0.4); },
  splat() { this.hiss(0.25, 0.6, 2200); this.tone('sine', 180, 60, 0.15, 0.3); },
  whoosh() { this.hiss(0.25, 0.3, 3000); },
  oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.14); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.11, 0.13); },
  win() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.14, 0.2, i * 0.08)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => this.tone('sawtooth', f, f * 0.97, 0.18, 0.12, i * 0.12)); },
  buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.1, 0.18, i * 0.06)); },
  up() { [440, 554, 659, 880, 1108].forEach((f, i) => this.tone('square', f, f, 0.1, 0.1, i * 0.05)); },
};

// ---------- Emojis en cache (dessiner un emoji est lent, on le met en image une fois) ----------
const emoCache = new Map();
function emoji(cx, ch, x, y, size, rot = 0, alpha = 1, flip = false) {
  const s = Math.max(8, Math.ceil(size / 8) * 8), key = ch + '|' + s;
  let c = emoCache.get(key);
  if (!c) {
    c = document.createElement('canvas'); const p = Math.ceil(s * 1.3); c.width = c.height = p * 2;
    const g = c.getContext('2d'); g.scale(2, 2); g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, p / 2, p / 2 + s * 0.08); c.p = p; emoCache.set(key, c);
  }
  const k = size / s, d = c.p * k;
  if (rot || alpha !== 1 || flip) {
    cx.save(); cx.globalAlpha *= alpha; cx.translate(x, y); if (rot) cx.rotate(rot); if (flip) cx.scale(-1, 1);
    cx.drawImage(c, -d / 2, -d / 2, d, d); cx.restore();
  } else cx.drawImage(c, x - d / 2, y - d / 2, d, d);
}

// ---------- Le cochon (dessin commun) ----------
// opts : { col, hat (emoji), ang, face: 'happy'|'hurt'|'eat'|'angry', blink, flip }
function pig(cx, x, y, r, o = {}) {
  const col = o.col || '#ffa3c0', dark = o.dark || '#e07a9a';
  cx.save(); cx.translate(x, y); if (o.ang) cx.rotate(o.ang); if (o.flip) cx.scale(-1, 1);
  cx.lineWidth = Math.max(1.5, r * 0.09); cx.strokeStyle = '#4a2a14';
  // oreilles
  cx.fillStyle = dark;
  for (const s of [-1, 1]) { cx.beginPath(); cx.moveTo(s * r * 0.25, -r * 0.8); cx.lineTo(s * r * 0.85, -r * 1.05); cx.lineTo(s * r * 0.75, -r * 0.35); cx.closePath(); cx.fill(); cx.stroke(); }
  // tête
  cx.fillStyle = col; cx.beginPath(); cx.arc(0, 0, r, 0, 6.283); cx.fill(); cx.stroke();
  // joues
  cx.fillStyle = '#ff6b9a55'; cx.beginPath(); cx.arc(-r * 0.6, r * 0.25, r * 0.18, 0, 6.283); cx.arc(r * 0.6, r * 0.25, r * 0.18, 0, 6.283); cx.fill();
  // yeux
  const f = o.face || 'happy';
  cx.fillStyle = '#2a1a10';
  if (f === 'hurt') {
    cx.lineWidth = r * 0.1;
    for (const s of [-1, 1]) { cx.beginPath(); cx.moveTo(s * r * 0.45 - r * 0.12, -r * 0.35); cx.lineTo(s * r * 0.45 + r * 0.12, -r * 0.15); cx.moveTo(s * r * 0.45 + r * 0.12, -r * 0.35); cx.lineTo(s * r * 0.45 - r * 0.12, -r * 0.15); cx.stroke(); }
  } else if (o.blink) { cx.fillRect(-r * 0.58, -r * 0.27, r * 0.26, r * 0.07); cx.fillRect(r * 0.32, -r * 0.27, r * 0.26, r * 0.07); }
  else {
    for (const s of [-1, 1]) { cx.beginPath(); cx.arc(s * r * 0.42, -r * 0.25, r * 0.13, 0, 6.283); cx.fill(); }
    cx.fillStyle = '#fff'; for (const s of [-1, 1]) { cx.beginPath(); cx.arc(s * r * 0.42 + r * 0.04, -r * 0.3, r * 0.05, 0, 6.283); cx.fill(); }
    if (f === 'angry') { cx.lineWidth = r * 0.09; cx.beginPath(); cx.moveTo(-r * 0.62, -r * 0.55); cx.lineTo(-r * 0.25, -r * 0.4); cx.moveTo(r * 0.62, -r * 0.55); cx.lineTo(r * 0.25, -r * 0.4); cx.stroke(); }
  }
  // groin
  cx.lineWidth = Math.max(1.5, r * 0.08);
  cx.fillStyle = dark; cx.beginPath(); cx.ellipse(0, r * 0.22, r * 0.38, r * 0.27, 0, 0, 6.283); cx.fill(); cx.stroke();
  cx.fillStyle = '#4a2a14'; cx.beginPath(); cx.ellipse(-r * 0.13, r * 0.22, r * 0.07, r * 0.11, 0, 0, 6.283); cx.ellipse(r * 0.13, r * 0.22, r * 0.07, r * 0.11, 0, 0, 6.283); cx.fill();
  if (f === 'eat' || f === 'hurt') { cx.fillStyle = '#7a1a2a'; cx.beginPath(); cx.ellipse(0, r * 0.62, r * 0.22, r * 0.16, 0, 0, 6.283); cx.fill(); }
  else { cx.beginPath(); cx.arc(0, r * 0.5, r * 0.18, 0.3, Math.PI - 0.3); cx.stroke(); }
  if (o.hat) emoji(cx, o.hat, 0, -r * 1.05, r * 1.1);
  cx.restore();
}

// ---------- Particules, textes flottants, secousse ----------
const FX = {
  parts: [], texts: [], shake: 0,
  burst(x, y, col, n = 12, sp = 260, life = 0.7, sz = 4, g = 600) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col: Array.isArray(col) ? pick(col) : col, sz: sz * rnd(0.6, 1.4), g }); }
  },
  emo(x, y, ch, n = 6, sp = 300, life = 1, sz = 18) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = rnd(0.3, 1) * sp; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 150, life, max: life, ch, sz, g: 700, rot: 0, vr: rnd(-8, 8) }); }
  },
  text(x, y, s, col = '#fff', size = 22) { this.texts.push({ x, y, s, col, size, life: 0.9 }); },
  clear() { this.parts = []; this.texts = []; this.shake = 0; },
  update(dt) {
    for (const p of this.parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.99; if (p.vr) p.rot += p.vr * dt; }
    this.parts = this.parts.filter(p => p.life > 0);
    for (const t of this.texts) { t.life -= dt; t.y -= 50 * dt; }
    this.texts = this.texts.filter(t => t.life > 0);
    this.shake = Math.max(0, this.shake - dt * 40);
  },
  draw(cx) {
    for (const p of this.parts) {
      const a = Math.min(1, p.life / p.max * 2);
      if (p.ch) emoji(cx, p.ch, p.x, p.y, p.sz, p.rot, a);
      else { cx.globalAlpha = a; cx.fillStyle = p.col; cx.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz); }
    }
    cx.globalAlpha = 1;
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (const t of this.texts) {
      cx.globalAlpha = Math.min(1, t.life * 2); cx.font = `${t.size}px "Lilita One",cursive`;
      cx.lineWidth = 4; cx.strokeStyle = '#4a2a14'; cx.strokeText(t.s, t.x, t.y); cx.fillStyle = t.col; cx.fillText(t.s, t.x, t.y);
    }
    cx.globalAlpha = 1;
  },
};

// ---------- Le moteur ----------
function create(def) {
  const A = { def, rnd, clamp, lerp, pick, fmt, Snd, FX, emoji, pig, W: 0, H: 0, DPR: 1, state: 'menu', run: null, LANG: 'fr', time: 0 };
  const style = document.createElement('style'); style.textContent = CSS + (def.css || ''); document.head.append(style);
  document.documentElement.style.setProperty('--a', def.colors?.a || '#ff6b9a');
  document.documentElement.style.setProperty('--b', def.colors?.b || '#ffcf3f');
  document.documentElement.style.setProperty('--bg', def.colors?.bg || '#7ec8f0');
  document.body.insertAdjacentHTML('beforeend', HTML);
  const cv = document.getElementById('cv'), cx = cv.getContext('2d'); A.cx = cx; A.cv = cv;
  function resize() {
    A.DPR = Math.min(2, window.devicePixelRatio || 1); A.W = innerWidth; A.H = innerHeight;
    cv.width = A.W * A.DPR; cv.height = A.H * A.DPR; cv.style.width = A.W + 'px'; cv.style.height = A.H + 'px';
    def.resize && def.resize(A);
  }
  addEventListener('resize', resize); resize();

  // textes
  const TX = { fr: Object.assign({}, BASE.fr, def.txt.fr), en: Object.assign({}, BASE.en, def.txt.en) };
  const t = () => TX[A.LANG]; A.t = t;
  const nm = o => o ? (o[A.LANG] || o.fr) : '';
  A.nm = nm;

  // sauvegarde
  const KEY = def.id + '_save';
  const lv0 = {}; (def.ups || []).forEach(u => lv0[u.k] = 0);
  A.save = Object.assign({ coins: 0, best: 0, runs: 0, lv: lv0, skins: [def.skins?.[0]?.k || 'base'], skin: def.skins?.[0]?.k || 'base', gift: '', snd: true, lang: '' }, def.save || {});
  function load() { try { const s = JSON.parse(Portal.get(KEY) || 'null'); if (s) { const lv = Object.assign({}, lv0, s.lv); Object.assign(A.save, s); A.save.lv = lv; } } catch (e) {} }
  A.store = () => Portal.set(KEY, JSON.stringify(A.save));
  A.lv = k => A.save.lv[k] || 0;
  A.skin = () => (def.skins || []).find(s => s.k === A.save.skin) || {};

  // DOM utilitaires
  const panels = ['#menu', '#shop', '#revive', '#result', '#more', '#choose', '#pause'];
  const show = id => { panels.forEach(p => $(p).classList.toggle('hide', p !== id)); };
  A.show = show;
  A.toast = msg => { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(A.toast.t); A.toast.t = setTimeout(() => e.classList.add('hide'), 2600); };
  A.hint = s => { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); };
  A.banner = (txt, sub, ms = 1300) => {
    const b = $('#banner'); b.textContent = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
    b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(A.banner.t); A.banner.t = setTimeout(() => b.classList.add('hide'), ms);
  };
  A.mid = (big, small) => { $('#hMid').classList.toggle('hide', big == null); $('#hMidB').textContent = big ?? ''; $('#hMidS').textContent = small ?? ''; };

  function texts() {
    const T = t();
    const tt = def.title[A.LANG] || def.title.fr; $('#mTitle').innerHTML = ''; $('#mTitle').append(tt[0]); const sp = document.createElement('span'); sp.textContent = tt[1]; $('#mTitle').append(sp);
    document.title = tt.join(' ');
    $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play;
    $('#mStats').textContent = T.stats(def.fmtScore ? def.fmtScore(A.save.best) : fmt(A.save.best), A.save.runs);
    $('#upBtn').textContent = T.up; $('#skinBtn').textContent = T.skins;
    $('#upBtn').classList.toggle('hide', !(def.ups || []).length); $('#skinBtn').classList.toggle('hide', (def.skins || []).length < 2);
    $('#langBtn').textContent = A.LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = A.save.snd ? '🔊' : '🔇';
    $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go;
    $('#vTitle').textContent = T.reviveT; $('#vTxt').textContent = T.reviveTx; $('#vAd').textContent = T.reviveAd; $('#vNo').textContent = T.reviveNo;
    $('#x2Btn').textContent = T.x2; $('#rUp').textContent = T.up; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home;
    $('#adTxt').textContent = T.demo; $('#more' + 'Btn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
    $('#pTitle').textContent = T.pause; $('#pGo').textContent = T.resume; $('#pQuit').textContent = T.quit; $('#cTitle').textContent = T.choose;
    $('#moreBtn').classList.toggle('hide', !(typeof renderPigGames === 'function' && renderPigGames($('#moreList'), def.id, Portal.kind, A.LANG)));
    const g = $('#giftBtn'), today = new Date().toDateString();
    g.classList.toggle('hide', A.save.gift === today); g.textContent = T.gift(giftAmt());
    def.texts && def.texts(A);
  }
  A.texts = texts;
  const giftAmt = () => def.gift ? def.gift(A) : 50 + A.save.runs * 5;

  // boutique
  let shopTab = 'up', shopFrom = 'menu';
  A.cost = (u, l) => Math.round(u.base * Math.pow(u.mul || 2, l) / 5) * 5;
  function openShop(tab, from) { shopTab = tab; shopFrom = from; renderShop(); show('#shop'); }
  function renderShop() {
    const T = t(); $('#shopTitle').textContent = shopTab === 'up' ? T.upTitle : T.skinTitle; $('#sCoins').textContent = fmt(A.save.coins);
    const L = $('#shopList'); L.innerHTML = '';
    const mk = (ic, name, desc, btn, can, cb, eq, lvl, mx) => {
      const d = document.createElement('div'); d.className = 'item' + (eq ? ' eq' : '');
      const i = document.createElement('span'); i.className = 'ic'; i.textContent = ic;
      const tx = document.createElement('div'); tx.className = 'tx'; const b = document.createElement('b'); b.textContent = name; const s = document.createElement('small'); s.textContent = desc; tx.append(b, s);
      if (mx) { const l = document.createElement('div'); l.className = 'lv'; for (let k = 0; k < mx; k++) { const q = document.createElement('i'); if (k < lvl) q.className = 'on'; l.append(q); } tx.append(l); }
      const bt = document.createElement('button'); bt.textContent = btn; if (!can) bt.className = 'cant'; bt.onclick = cb;
      d.append(i, tx, bt); L.append(d);
    };
    if (shopTab === 'up') for (const u of def.ups) {
      const l = A.lv(u.k), mx = l >= u.max, c = A.cost(u, l);
      mk(u.ic, nm(u.name), nm(u.desc), mx ? T.max : '🪙 ' + fmt(c), !mx && A.save.coins >= c, () => {
        if (mx || A.save.coins < c) { Snd.tap(); return; }
        A.save.coins -= c; A.save.lv[u.k] = l + 1; A.store(); Snd.buy(); renderShop();
      }, false, l, u.max);
    } else for (const s of def.skins) {
      const own = A.save.skins.includes(s.k), eq = A.save.skin === s.k;
      mk(s.ic || s.hat || '🐷', nm(s.name), s.desc ? nm(s.desc) : '', eq ? T.worn : own ? T.wear : '🪙 ' + fmt(s.price), own || A.save.coins >= s.price, () => {
        if (!own) { if (A.save.coins < s.price) { Snd.tap(); return; } A.save.coins -= s.price; A.save.skins.push(s.k); Snd.buy(); }
        A.save.skin = s.k; A.store(); renderShop();
      }, eq);
    }
  }

  // entrées : pointeur + joystick virtuel + clavier
  A.ptr = { x: 0, y: 0, down: false, sx: 0, sy: 0 };
  A.joy = { on: false, x: 0, y: 0, ox: 0, oy: 0, dx: 0, dy: 0, use: !!def.joystick, R: 60 };
  const keys = {}; A.keys = keys;
  const playing = () => A.state === 'play';
  cv.addEventListener('pointerdown', e => {
    Snd.init(); if (!playing()) return; e.preventDefault();
    const p = A.ptr; p.x = p.sx = e.clientX; p.y = p.sy = e.clientY; p.down = true; p.id = e.pointerId;
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    if (A.joy.use) { const j = A.joy; j.on = true; j.ox = j.x = p.x; j.oy = j.y = p.y; j.dx = j.dy = 0; }
    def.down && def.down(A, p.x, p.y);
  });
  cv.addEventListener('pointermove', e => {
    const p = A.ptr; if (p.down && e.pointerId !== p.id) return; p.x = e.clientX; p.y = e.clientY;
    if (A.joy.on) { const j = A.joy, dx = p.x - j.ox, dy = p.y - j.oy, d = Math.hypot(dx, dy); j.x = p.x; j.y = p.y; if (d > j.R) { j.ox = p.x - dx / d * j.R; j.oy = p.y - dy / d * j.R; } j.dx = d > 6 ? (p.x - j.ox) / j.R : 0; j.dy = d > 6 ? (p.y - j.oy) / j.R : 0; }
    if (playing()) def.move && def.move(A, p.x, p.y, p.down);
  });
  const up = e => { const p = A.ptr; if (!p.down || e.pointerId !== p.id) return; p.down = false; A.joy.on = false; A.joy.dx = A.joy.dy = 0; if (playing()) def.up && def.up(A, p.x, p.y); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', e => {
    if (keys[e.code]) return; keys[e.code] = true; Snd.init();
    if (e.code === 'Escape' || e.code === 'KeyP') { if (playing()) pause(); else if (A.state === 'pause') resume(); return; }
    if (!playing()) { if ((e.code === 'Space' || e.code === 'Enter') && !$('#menu').classList.contains('hide') && document.activeElement === document.body) { e.preventDefault(); start(); } return; }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    def.key && def.key(A, e.code, true);
  });
  addEventListener('keyup', e => { keys[e.code] = false; if (playing()) def.key && def.key(A, e.code, false); });
  // direction clavier + joystick réunis
  A.dir = () => {
    let x = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA || keys.KeyQ ? 1 : 0), y = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW || keys.KeyZ ? 1 : 0);
    if (x || y) { const d = Math.hypot(x, y); return { x: x / d, y: y / d, on: true }; }
    const j = A.joy, d = Math.hypot(j.dx, j.dy);
    if (d > 0.05) { const m = Math.min(1, d); return { x: j.dx / d * m, y: j.dy / d * m, on: true }; }
    return { x: 0, y: 0, on: false };
  };

  // déroulement d'une partie
  let sinceAd = 0;
  // minuteur en temps de jeu : ne s'écoule que pendant la partie (pas en pause, ni pendant une pub ou un choix)
  const timers = [];
  A.after = (fn, ms) => { timers.push({ t: (ms || 0) / 1000, fn }); }; // même ordre que setTimeout
  function start() {
    Snd.init(); FX.clear(); A.hint(''); $('#banner').classList.add('hide');
    A.run = { score: 0, coins: 0, revived: false, t: 0 }; timers.length = 0;
    A.state = 'play'; show(null); $('#hud').classList.remove('hide'); A.mid(null);
    def.start(A); hud(); Portal.gameplayStart();
  }
  A.start = start;
  function relaunch() { sinceAd++; if (sinceAd >= 3) { sinceAd = 0; Portal.midgame(start); } else start(); }
  // le jeu appelle A.die() quand le joueur perd (proposition de pub pour continuer), A.finish() pour finir directement
  A.die = (canRevive = true) => {
    if (A.state !== 'play') return;
    if (canRevive && def.revive && !A.run.revived) { A.state = 'revive'; Portal.gameplayStop(); show('#revive'); $('#vAd').disabled = false; return; }
    A.finish();
  };
  A.finish = (title) => {
    A.state = 'result'; Portal.gameplayStop(); A.hint(''); $('#banner').classList.add('hide');
    const T = t(), r = A.run, sc = Math.floor(r.score);
    if (def.bonusCoins) r.coins += def.bonusCoins(A);
    r.coins = Math.floor(r.coins);
    const rec = sc > A.save.best && sc > 0; if (rec) { A.save.best = sc; Portal.happy(); Snd.win(); } else Snd.lose();
    A.save.runs++; A.save.coins += r.coins; A.store();
    const ratio = A.save.best ? sc / A.save.best : 0;
    $('#rTitle').textContent = title || T.res[ratio >= 1 ? 3 : ratio > 0.7 ? 2 : ratio > 0.35 ? 1 : 0];
    $('#rScore').textContent = def.fmtScore ? def.fmtScore(sc) : fmt(sc);
    $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !rec);
    $('#rInfo').textContent = def.info ? def.info(A) : `${T.best}${A.LANG === 'fr' ? ' :' : ':'} ${def.fmtScore ? def.fmtScore(A.save.best) : fmt(A.save.best)}`;
    $('#rCoins').textContent = fmt(r.coins);
    $('#x2Btn').classList.toggle('hide', r.coins < 5); $('#x2Btn').disabled = false; $('#x2Btn').textContent = T.x2;
    $('#hud').classList.add('hide'); texts(); show('#result');
  };
  function pause() { if (A.state !== 'play') return; A.state = 'pause'; Portal.gameplayStop(); show('#pause'); }
  function resume() { A.state = 'play'; show(null); Portal.gameplayStart(); }
  A.pause = pause;
  // choix de bonus en pleine partie (ex. montée de niveau)
  A.choose = (opts, cb) => {
    A.state = 'choose'; Portal.gameplayStop(); const L = $('#cList'); L.innerHTML = '';
    for (const o of opts) {
      const b = document.createElement('button'); b.className = 'item';
      const i = document.createElement('span'); i.className = 'ic'; i.textContent = o.ic;
      const tx = document.createElement('div'); tx.className = 'tx'; const bb = document.createElement('b'); bb.textContent = o.name; const s = document.createElement('small'); s.textContent = o.desc || ''; tx.append(bb, s);
      b.append(i, tx); b.onclick = () => { if (Portal.busy || A.state !== 'choose') return; Snd.up(); show(null); A.state = 'play'; Portal.gameplayStart(); A.ptr.down = false; A.joy.on = false; A.joy.dx = A.joy.dy = 0; cb(o); };
      L.append(b);
    }
    show('#choose');
  };

  function hud() {
    if (!A.run) return;
    $('#hScore').textContent = def.fmtScore ? def.fmtScore(A.run.score) : fmt(A.run.score);
    $('#hBest').textContent = t().best + ' ' + (def.fmtScore ? def.fmtScore(A.save.best) : fmt(A.save.best));
    $('#hCoins').textContent = fmt(A.run.coins);
  }
  A.hud = hud;

  // boucle
  let last = 0, hudT = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; A.time += dt;
    if (A.state === 'play') {
      A.run.t += dt; def.update(A, dt);
      for (let i = 0; i < timers.length; i++) { const k = timers[i]; if ((k.t -= dt) <= 0 && A.state === 'play') { timers.splice(i--, 1); k.fn(); } }
    }
    else if (def.idle && A.state === 'menu') def.idle(A, dt);
    if (A.state === 'play' || A.state === 'menu' || A.state === 'result') FX.update(dt);
    cx.setTransform(A.DPR, 0, 0, A.DPR, 0, 0);
    if (FX.shake > 0) cx.translate(rnd(-1, 1) * FX.shake, rnd(-1, 1) * FX.shake);
    def.draw(A, cx);
    if (A.joy.on && A.state === 'play' && def.joystick !== 'hidden') {
      const j = A.joy; cx.globalAlpha = 0.35; cx.fillStyle = '#fff'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3;
      cx.beginPath(); cx.arc(j.ox, j.oy, j.R, 0, 6.283); cx.stroke();
      cx.beginPath(); cx.arc(j.ox + j.dx * j.R, j.oy + j.dy * j.R, 24, 0, 6.283); cx.fill(); cx.stroke(); cx.globalAlpha = 1;
    }
    hudT -= dt; if (hudT <= 0 && A.state === 'play') { hudT = 0.1; hud(); }
    requestAnimationFrame(loop);
  }

  // boutons
  $('#playBtn').onclick = () => start();
  $('#upBtn').onclick = () => openShop('up', 'menu');
  $('#skinBtn').onclick = () => openShop('skin', 'menu');
  $('#rUp').onclick = () => openShop('up', 'result');
  $('#shopBack').onclick = () => { texts(); show(shopFrom === 'result' ? '#result' : '#menu'); };
  $('#shopGo').onclick = () => { shopFrom === 'result' ? relaunch() : start(); };
  $('#rAgain').onclick = relaunch;
  $('#rHome').onclick = () => { A.state = 'menu'; texts(); show('#menu'); def.menu && def.menu(A); };
  $('#moreBtn').onclick = () => show('#more');
  $('#moreBack').onclick = () => show('#menu');
  $('#langBtn').onclick = () => { A.LANG = A.LANG === 'fr' ? 'en' : 'fr'; A.save.lang = A.LANG; A.store(); texts(); };
  $('#sndBtn').onclick = () => { A.save.snd = !A.save.snd; Snd.setOn(A.save.snd); A.store(); texts(); };
  $('#pauseBtn').onclick = pause;
  $('#pGo').onclick = resume;
  $('#pQuit').onclick = () => { A.state = 'play'; A.finish(); };
  $('#vAd').onclick = () => {
    $('#vAd').disabled = true;
    Portal.rewarded(ok => {
      if (ok && A.state === 'revive') { A.run.revived = true; A.state = 'play'; show(null); def.revive(A); Portal.gameplayStart(); }
      else { $('#vAd').disabled = false; if (!ok) A.toast(t().noad); }
    });
  };
  $('#vNo').onclick = () => { if (A.state === 'revive') A.finish(); };
  $('#x2Btn').onclick = () => {
    const b = $('#x2Btn'); b.disabled = true;
    Portal.rewarded(ok => {
      if (ok && A.run) { A.save.coins += A.run.coins; A.store(); $('#rCoins').textContent = fmt(A.run.coins * 2); b.textContent = t().x2done; A.toast('+' + fmt(A.run.coins) + ' 🪙'); }
      else { b.disabled = false; A.toast(t().noad); }
    });
  };
  $('#giftBtn').onclick = () => {
    const g = giftAmt(); A.save.coins += g; A.save.gift = new Date().toDateString(); A.store(); Snd.buy(); A.toast('+' + g + ' 🪙'); texts();
  };
  Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && A.state === 'play' && def.autoPause !== false) pause(); });
  Portal.onHide = () => { if (A.state === 'play' && def.autoPause !== false) pause(); }; // iframe du portail qui perd le focus

  (async () => {
    await Portal.init(); load();
    A.LANG = A.save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
    Snd.on = A.save.snd;
    def.init && def.init(A);
    texts(); Portal.loaded(); def.menu && def.menu(A); requestAnimationFrame(loop);
  })();
  window.__game = A;
  return A;
}
return { create, rnd, clamp, lerp, pick, fmt, Snd, FX, emoji, pig };
})();
