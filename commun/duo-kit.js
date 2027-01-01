// Duo : moteur commun des jeux à deux sur le même téléphone, posé à plat entre les joueurs.
// Bleu (joueur 0) est en bas, Rouge (joueur 1) est en haut et voit tout à l'envers.
// Chargé directement par chaque jeu duo-*/ avec ../commun/duo-kit.js : une seule version, pas de copie.
//
// Un jeu appelle Duo.start({
//   id, icon, title: ['fr', 'en'], how: ['fr', 'en'], bg,          // textes et fond
//   to: [3, 5, 7],      // choix du nombre de points à atteindre (le 2e est choisi d'office) ; absent = le jeu appelle K.win
//   turns: true,        // tour par tour : tout toucher compte pour K.turn, pas de compte à rebours
//   hud: 'edge',        // scores dans les coins (plateaux) au lieu du milieu à droite
//   init(K), round(K), update(K, dt), draw(K, cx), down(K, p, x, y, t), move(K, p, x, y, t), up(K, p, x, y, t), key(K, p, bas)
// })
// Repère : K.W = 400 de large, K.H = 620 à 880 de haut selon l'écran. K.loc(p, x, y) donne le point vu par le joueur p.
'use strict';
const Duo = (() => {
const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a), irnd = (a, b) => Math.floor(rnd(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const INK = '#4a2a14', COL = ['#3fa9ff', '#ff5a5a'], DARK = ['#1f6ab0', '#b02a34'], SKIN = ['#8fd0ff', '#ff9d94'], SKIND = ['#4a9ae0', '#e0604f'];
// Tous les jeux à deux, pour le bouton « Autre jeu à deux »
const LIST = ['hockey', 'pirates', 'tanks', 'sumo', 'boue', 'bombe', 'trappe', 'corde', 'western', 'peinture', 'gloutons', 'snap', 'compte', 'intrus', 'mais', 'groin4', 'morpion', 'enclos', 'reversi', 'petanque'];
const TX = {
  fr: { play: 'JOUER !', menu: '🏠 Tous les jeux', again: 'Revanche !', other: '🎲 Autre jeu à deux', pause: 'Pause', resume: 'Reprendre', restart: 'Recommencer', first: 'Premier à',
    tip: '📱 Posez le téléphone à plat entre vous.', blue: 'Bleu en bas', red: 'Rouge en haut', name: ['Bleu', 'Rouge'], wins: n => `${n} gagne !`, draw: 'Égalité !', go: 'GO !', won: 'Gagné !', lost: 'Perdu…', pt: 'Point !', nopt: 'Raté…', your: 'À toi !', wait: 'Attends…',
    eve: (a, b) => `Victoires ce soir : Bleu ${a}, Rouge ${b}`, forfeit: 'Gage du perdant', kb: 'Clavier : Bleu = flèches et Entrée, Rouge = ZQSD et Espace',
    gages: ['imiter le cochon pendant 10 secondes', 'aller chercher à boire', 'faire un compliment au gagnant', 'parler avec l’accent pirate jusqu’à la prochaine partie', 'faire 5 pompes (ou 5 grognements)', 'appeler le gagnant « Capitaine » pendant 5 minutes', 'danser 10 secondes sans musique', 'raconter sa pire blague', 'jouer la prochaine partie de la main gauche', 'faire la tête du cochon surpris en photo'] },
  en: { play: 'PLAY!', menu: '🏠 All games', again: 'Rematch!', other: '🎲 Another 2-player game', pause: 'Paused', resume: 'Resume', restart: 'Restart', first: 'First to',
    tip: '📱 Lay the phone flat between you.', blue: 'Blue at the bottom', red: 'Red at the top', name: ['Blue', 'Red'], wins: n => `${n} wins!`, draw: 'Draw!', go: 'GO!', won: 'You win!', lost: 'You lose…', pt: 'Point!', nopt: 'Missed…', your: 'Your turn!', wait: 'Wait…',
    eve: (a, b) => `Wins tonight: Blue ${a}, Red ${b}`, forfeit: 'Loser’s forfeit', kb: 'Keyboard: Blue = arrows and Enter, Red = WASD and Space',
    gages: ['oink like a pig for 10 seconds', 'fetch the drinks', 'pay the winner a compliment', 'talk like a pirate until the next game', 'do 5 push-ups (or 5 grunts)', 'call the winner “Captain” for 5 minutes', 'dance 10 seconds without music', 'tell your worst joke', 'play the next game left-handed', 'pose as a surprised pig for a photo'] },
};
const CSS = `
@font-face{font-family:'Lilita One';font-display:swap;src:url(../commun/fonts/lilita-one.woff2) format('woff2')}
@font-face{font-family:Nunito;font-weight:700 900;font-display:swap;src:url(../commun/fonts/nunito.woff2) format('woff2')}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
html,body{height:100%;overflow:hidden;overscroll-behavior:none;background:#241a2e;font-family:Nunito,system-ui,sans-serif;color:#2a1a10;touch-action:none}
canvas{position:fixed;inset:0;display:block;touch-action:none}
.hide{display:none!important}
button,a.bt{font:inherit;cursor:pointer;border:0;border-radius:16px;min-height:46px;padding:8px 14px;color:#2a1a10;background:#fff;box-shadow:0 5px 0 #b88a5a;font-weight:900;font-size:17px;text-decoration:none;display:flex;align-items:center;justify-content:center}
button:active,a.bt:active{transform:translateY(3px)}
button:focus-visible,a.bt:focus-visible{outline:3px solid #ff8a1f;outline-offset:2px}
.panel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,400px);max-height:94vh;overflow:auto;touch-action:pan-y;background:#fff4dd;border:4px solid ${INK};border-radius:26px;padding:16px;text-align:center;box-shadow:0 10px 0 ${INK},0 20px 40px #0005;display:flex;flex-direction:column;gap:11px;z-index:5}
.panel.wait button,.panel.wait a{pointer-events:none;opacity:.5}
h1,h2{font-family:'Lilita One',cursive;font-weight:400;color:#ff6b9a;-webkit-text-stroke:2px ${INK};paint-order:stroke fill;text-shadow:0 4px 0 ${INK};line-height:1}
h1{font-size:clamp(32px,10vw,46px);transform:rotate(-2deg);margin:4px 0}h2{font-size:34px}
.ico{font-size:52px;line-height:1}.how{font-size:17px;line-height:1.35}.tip{font-size:14px;color:#7a4a24}
.sides{display:flex;gap:8px}.sides span{flex:1;border-radius:12px;padding:6px;color:#fff;font-weight:900;font-size:15px}
.row{display:flex;gap:8px;align-items:center;justify-content:center}.row>button{flex:1}
.row label{font-weight:900;font-size:15px}.to button{min-height:44px;flex:0 0 52px;padding:4px}.to button.on{background:#ffcf3f;box-shadow:0 5px 0 #b88a10}
.big{font-family:'Lilita One',cursive;font-weight:400;font-size:28px;background:#5ad16a;color:#fff;box-shadow:0 6px 0 #2f8a3b;min-height:62px}
.sc{font-family:'Lilita One',cursive;font-size:52px;line-height:1}.gage{background:#fff;border:2px dashed #e8c89a;border-radius:14px;padding:8px 10px;font-size:16px}
#pauseBtn{position:fixed;z-index:2;width:44px;height:44px;min-height:0;padding:0;border-radius:50%;font-size:18px;background:#fff4ddcc;box-shadow:0 0 0 3px ${INK}}
#kb{display:none}@media (hover:hover) and (pointer:fine){#kb{display:block}}
@media (max-height:480px){.panel{zoom:.62;max-height:150vh}}
`;

// ---------- Son ----------
const Snd = {
  ac: null, on: true,
  init() {
    if (this.ac) { if (this.ac.state !== 'running') this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.master = this.ac.createGain(); this.master.gain.value = this.on ? 0.5 : 0; this.master.connect(this.ac.destination);
      const n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noise = b;
    } catch (e) { this.ac = null; }
  },
  set(on) { this.on = on; if (this.master) this.master.gain.value = on ? 0.5 : 0; },
  tone(type, f0, f1, dur, vol = 0.3, delay = 0) {
    if (!this.ac) return; const a = this.ac, o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  hiss(dur, vol, freq) {
    if (!this.ac) return; const a = this.ac, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
    s.buffer = this.noise; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur);
  },
  tap() { this.tone('square', 500, 700, 0.05, 0.08); }, pop() { this.tone('sine', 600, 1200, 0.08, 0.2); }, tick() { this.tone('square', 1100, 900, 0.03, 0.06); },
  coin() { this.tone('square', 990, 1320, 0.06, 0.08); this.tone('square', 1320, 1760, 0.08, 0.06, 0.05); },
  hit() { this.hiss(0.2, 0.5, 1200); this.tone('sawtooth', 260, 70, 0.2, 0.2); }, boom() { this.hiss(0.7, 0.9, 700); this.tone('triangle', 120, 40, 0.5, 0.4); },
  splat() { this.hiss(0.25, 0.6, 2200); this.tone('sine', 180, 60, 0.15, 0.3); }, clack() { this.tone('triangle', 900, 300, 0.05, 0.25); }, whoosh() { this.hiss(0.2, 0.3, 3000); },
  oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.14); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.11, 0.13); },
  win() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.14, 0.2, i * 0.08)); }, bad() { this.tone('sawtooth', 200, 90, 0.25, 0.2); },
  beep(hi) { this.tone('square', hi ? 880 : 440, hi ? 880 : 440, hi ? 0.25 : 0.1, 0.1); },
};
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

// ---------- Dessin ----------
const cache = new Map();
function emoji(cx, ch, x, y, size, rot = 0, alpha = 1) {
  const s = Math.max(8, Math.ceil(size / 8) * 8), key = ch + '|' + s; let c = cache.get(key);
  if (!c) {
    c = document.createElement('canvas'); const p = Math.ceil(s * 1.3); c.width = c.height = p * 2; const g = c.getContext('2d'); g.scale(2, 2);
    g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, p / 2, p / 2 + s * 0.08); c.p = p; cache.set(key, c);
  }
  const d = c.p * size / s; cx.save(); cx.globalAlpha *= alpha; cx.translate(x, y); if (rot) cx.rotate(rot); cx.drawImage(c, -d / 2, -d / 2, d, d); cx.restore();
}
// o : { rot, face: 'happy' | 'hurt' | 'angry' | 'eat', hat, col, dark }
function pig(cx, x, y, r, o = {}) {
  const col = o.col || '#ffa3c0', dark = o.dark || '#e07a9a', f = o.face, T = 6.2832;
  cx.save(); cx.translate(x, y); if (o.rot) cx.rotate(o.rot); cx.lineWidth = Math.max(1.5, r * 0.09); cx.strokeStyle = INK; cx.lineJoin = 'round';
  cx.fillStyle = dark; for (const s of [-1, 1]) { cx.beginPath(); cx.moveTo(s * r * 0.25, -r * 0.8); cx.lineTo(s * r * 0.85, -r * 1.05); cx.lineTo(s * r * 0.75, -r * 0.35); cx.closePath(); cx.fill(); cx.stroke(); }
  cx.fillStyle = col; cx.beginPath(); cx.arc(0, 0, r, 0, T); cx.fill(); cx.stroke();
  cx.fillStyle = '#2a1a10';
  for (const s of [-1, 1]) {
    const ex = s * r * 0.42, ey = -r * 0.25;
    if (f === 'hurt') { cx.lineWidth = r * 0.1; cx.beginPath(); cx.moveTo(ex - r * 0.13, ey - r * 0.1); cx.lineTo(ex + r * 0.13, ey + r * 0.1); cx.moveTo(ex + r * 0.13, ey - r * 0.1); cx.lineTo(ex - r * 0.13, ey + r * 0.1); cx.stroke(); }
    else { cx.beginPath(); cx.arc(ex, ey, r * 0.13, 0, T); cx.fill(); if (f === 'angry') { cx.lineWidth = r * 0.09; cx.beginPath(); cx.moveTo(s * r * 0.65, -r * 0.57); cx.lineTo(s * r * 0.24, -r * 0.4); cx.stroke(); } }
  }
  cx.lineWidth = Math.max(1.5, r * 0.08); cx.fillStyle = dark; cx.beginPath(); cx.ellipse(0, r * 0.22, r * 0.38, r * 0.27, 0, 0, T); cx.fill(); cx.stroke();
  cx.fillStyle = INK; for (const s of [-1, 1]) { cx.beginPath(); cx.ellipse(s * r * 0.13, r * 0.22, r * 0.07, r * 0.11, 0, 0, T); cx.fill(); }
  if (f === 'eat' || f === 'hurt') { cx.fillStyle = '#7a1a2a'; cx.beginPath(); cx.ellipse(0, r * 0.65, r * 0.22, r * 0.16, 0, 0, T); cx.fill(); } else { cx.beginPath(); cx.arc(0, r * 0.5, r * 0.18, 0.3, Math.PI - 0.3); cx.stroke(); }
  if (o.hat) emoji(cx, o.hat, 0, -r * 1.05, r * 1.1);
  cx.restore();
}
function txt(cx, s, x, y, size, col = '#fff', rot = 0, alpha = 1, maxW = 0) {
  cx.save(); cx.translate(x, y); if (rot) cx.rotate(rot); cx.globalAlpha *= alpha; cx.font = `${size}px "Lilita One",cursive`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.lineJoin = 'round'; cx.lineWidth = Math.max(3, size * 0.17); cx.strokeStyle = INK;
  let L = [String(s)];
  if (maxW) { L = ['']; for (const w of String(s).split(' ')) { const t = L[L.length - 1] ? L[L.length - 1] + ' ' + w : w; if (cx.measureText(t).width > maxW && L[L.length - 1]) L.push(w); else L[L.length - 1] = t; } }
  L.forEach((l, i) => { const yy = (i - (L.length - 1) / 2) * size * 1.15; cx.strokeText(l, 0, yy); cx.fillStyle = col; cx.fillText(l, 0, yy); }); cx.restore();
}
function rr(cx, x, y, w, h, r, fill, stroke, lw = 3) { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); if (fill) { cx.fillStyle = fill; cx.fill(); } if (stroke) { cx.lineWidth = lw; cx.strokeStyle = stroke; cx.stroke(); } }
function disc(cx, x, y, r, fill, stroke, lw = 3) { cx.beginPath(); cx.arc(x, y, Math.max(0, r), 0, 6.2832); if (fill) { cx.fillStyle = fill; cx.fill(); } if (stroke) { cx.lineWidth = lw; cx.strokeStyle = stroke; cx.stroke(); } }
const FX = {
  parts: [], texts: [], shake: 0,
  burst(x, y, col, n = 14, sp = 260, sz = 5) { for (let i = 0; i < n && this.parts.length < 500; i++) { const a = rnd(0, 6.283), v = Math.random() * sp, l = rnd(0.4, 0.9); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: l, max: l, col: Array.isArray(col) ? pick(col) : col, sz: sz * rnd(0.6, 1.5), rot: rnd(0, 6), vr: rnd(-8, 8) }); } },
  emo(x, y, ch, n = 6, sp = 260, sz = 20) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(0.3, 1) * sp, l = rnd(0.6, 1.1); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: l, max: l, ch, sz, rot: 0, vr: rnd(-8, 8) }); } },
  // texte lisible par le joueur p
  text(p, x, y, s, col = '#fff', size = 22) { this.texts.push({ p, x, y, s, col, size, life: 0.9 }); },
  clear() { this.parts = []; this.texts = []; this.shake = 0; },
  update(dt) {
    for (const p of this.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = Math.pow(0.1, dt); p.vx *= k; p.vy *= k; p.rot += p.vr * dt; } this.parts = this.parts.filter(p => p.life > 0);
    for (const t of this.texts) { t.life -= dt; t.y += (t.p ? 45 : -45) * dt; } this.texts = this.texts.filter(t => t.life > 0); this.shake = Math.max(0, this.shake - dt * 40);
  },
  draw(cx) {
    for (const p of this.parts) { const a = Math.min(1, p.life / p.max * 2); if (p.ch) emoji(cx, p.ch, p.x, p.y, p.sz, p.rot, a); else { cx.save(); cx.globalAlpha = a; cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.col; cx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz); cx.restore(); } }
    for (const t of this.texts) txt(cx, t.s, t.x, t.y, t.size, t.col, t.p ? Math.PI : 0, Math.min(1, t.life * 2));
  },
};

// ---------- Le moteur ----------
function start(def) {
  const K = { def, W: 400, H: 700, Snd, FX, COL, DARK, INK, SKIN, emoji, pig, txt, rr, disc, rnd, irnd, clamp, lerp, pick, shuffle, buzz, state: 'menu', score: [0, 0], turn: 0, starter: 0, time: 0, to: 0, T: null, says: [], rounds: 0 };
  let LANG = /^fr/i.test(navigator.language || 'fr') ? 0 : 1; const get = (k, s = localStorage) => { try { return s.getItem(k); } catch (e) { return null; } }, put = (k, v, s = localStorage) => { try { s.setItem(k, v); } catch (e) {} };
  Snd.on = get('duo_snd') !== '0'; if (get('duo_lang')) LANG = +get('duo_lang');
  const T = () => LANG ? TX.en : TX.fr; K.L = (fr, en) => LANG ? en : fr; K.tx = T;
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  document.body.insertAdjacentHTML('beforeend', `<canvas id="cv"></canvas><button id="pauseBtn" class="hide" aria-label="Pause">⏸</button>
<section id="menu" class="panel"><div class="ico"></div><h1></h1><p class="how"></p><div class="sides"><span id="sR" style="background:${DARK[1]}"></span><span id="sB" style="background:${DARK[0]}"></span></div>
<div class="row to"><label></label></div><button id="playBtn" class="big"></button><a class="bt" id="hubBtn" href="../"></a><div class="row"><button id="langBtn"></button><button id="sndBtn"></button></div><p class="tip" id="tip"></p><p class="tip" id="kb"></p></section>
<section id="dpause" class="panel hide"><h2></h2><button id="pGo" class="big"></button><button id="pRe"></button><a class="bt" id="pHome" href="../"></a></section>
<section id="dresult" class="panel hide"><h2 id="rT"></h2><p class="sc" id="rS"></p><p class="gage" id="rG"></p><p class="tip" id="rE"></p><button id="rAgain" class="big"></button><a class="bt" id="rOther"></a><a class="bt" id="rHome" href="../"></a></section>`);
  const cv = $('#cv'), cx = cv.getContext('2d'); let S = 1, ox = 0, oy = 0, dpr = 1;
  const show = id => ['#menu', '#dpause', '#dresult'].forEach(p => $(p).classList.toggle('hide', p !== id));
  function texts() {
    const t = T(); document.documentElement.lang = LANG ? 'en' : 'fr'; document.title = def.title[LANG]; $('#menu .ico').textContent = def.icon; $('#menu h1').textContent = def.title[LANG]; $('#menu .how').textContent = def.how[LANG];
    $('#sR').textContent = t.red; $('#sB').textContent = t.blue; $('.to label').textContent = t.first; $('#playBtn').textContent = t.play; $('#langBtn').textContent = LANG ? 'FR' : 'EN'; $('#sndBtn').textContent = Snd.on ? '🔊' : '🔇'; $('#tip').textContent = t.tip; $('#kb').textContent = t.kb;
    for (const i of ['#hubBtn', '#pHome', '#rHome']) $(i).textContent = t.menu; $('#dpause h2').textContent = t.pause; $('#pGo').textContent = t.resume; $('#pRe').textContent = t.restart; $('#rAgain').textContent = t.again; $('#rOther').textContent = t.other;
  }
  if (def.to) { K.to = def.to[1]; for (const n of def.to) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { K.to = n; mark(); Snd.init(); Snd.tap(); }; $('.to').append(b); } } else $('.to').classList.add('hide');
  const mark = () => document.querySelectorAll('.to button').forEach(b => b.classList.toggle('on', +b.textContent === K.to)); mark();
  function fit(newH) {
    const w = innerWidth, h = innerHeight; if (newH) K.H = Math.round(clamp(h / w * 400, 620, 880));
    dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    S = Math.min(w / 400, h / K.H); ox = (w - 400 * S) / 2; oy = (h - K.H * S) / 2;
    const b = $('#pauseBtn').style, edge = def.hud === 'edge'; b.left = ox + 4 + 'px'; b.top = (edge ? oy + K.H * S - 48 : h / 2 - 22) + 'px';
  }
  addEventListener('resize', () => fit(K.state === 'menu' || K.state === 'over')); fit(true);

  // Points vus par chaque joueur : (0,0) en haut à gauche de SON point de vue
  K.loc = (p, x, y) => p ? { x: K.W - x, y: K.H - y } : { x, y };
  K.as = (p, fn) => { cx.save(); if (p) { cx.translate(K.W, K.H); cx.rotate(Math.PI); } fn(cx); cx.restore(); };
  K.name = p => T().name[p];
  K.say = (p, s, ms = 1100, col = '#fff', size = 40) => { for (const q of p === 2 ? [0, 1] : [p]) { K.says = K.says.filter(o => o.p !== q); K.says.push({ p: q, s, t: ms / 1000, col, size, a: 0 }); } };
  K.token = (cx, p, x, y, r, o = {}) => pig(cx, x, y, r, Object.assign({ col: SKIN[p], dark: SKIND[p], hat: p ? '🎀' : '🧢' }, o));

  // ---------- Doigts : autant qu'on veut, chacun appartient au joueur de sa moitié d'écran ----------
  const touches = new Map(), keys = {}; K.touches = touches;
  K.touch = p => { let r = null; for (const t of touches.values()) if (t.p === p) r = t; return r; };
  const W2 = e => ({ x: (e.clientX - ox) / S, y: (e.clientY - oy) / S });
  const live = () => K.state === 'play';
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); Snd.init(); const q = W2(e), t = { id: e.pointerId, p: def.turns ? K.turn : q.y >= K.H / 2 ? 0 : 1, x: q.x, y: q.y, sx: q.x, sy: q.y, ax: q.x, ay: q.y, t0: K.time, on: live() }; touches.set(e.pointerId, t);
    if (t.on) def.down && def.down(K, t.p, t.x, t.y, t);
  });
  cv.addEventListener('pointermove', e => {
    const t = touches.get(e.pointerId); if (!t) return; const q = W2(e); t.x = q.x; t.y = q.y;
    const dx = t.x - t.ax, dy = t.y - t.ay, d = Math.hypot(dx, dy); if (d > 45) { t.ax = t.x - dx / d * 45; t.ay = t.y - dy / d * 45; }
    if (live() && t.on) def.move && def.move(K, t.p, t.x, t.y, t);
  });
  const lift = e => { const t = touches.get(e.pointerId); if (!t) return; touches.delete(e.pointerId); if (live() && t.on) def.up && def.up(K, t.p, t.x, t.y, t, e.type === 'pointercancel'); };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); for (const ev of ['contextmenu', 'gesturestart', 'dblclick']) addEventListener(ev, e => e.preventDefault());
  // manche virtuel : direction du doigt (repère écran), ou clavier
  K.axis = p => {
    const k = p ? [['KeyA', 'KeyQ'], ['KeyD'], ['KeyW', 'KeyZ'], ['KeyS']] : [['ArrowLeft'], ['ArrowRight'], ['ArrowUp'], ['ArrowDown']], v = k.map(a => a.some(c => keys[c]) ? 1 : 0); const x = v[1] - v[0], y = v[3] - v[2], d = Math.hypot(x, y); return d ? { x: x / d, y: y / d, on: true } : { x: 0, y: 0, on: false };
  };
  K.stick = p => { const a = K.axis(p); if (a.on) return a; const t = K.touch(p); if (!t || !t.on) return a; const dx = t.x - t.ax, dy = t.y - t.ay, d = Math.hypot(dx, dy); return d < 7 ? a : { x: dx / Math.max(45, d), y: dy / Math.max(45, d), on: true }; };
  const kp = c => c === 'Enter' || c === 'NumpadEnter' ? 0 : c === 'Space' ? 1 : -1;
  addEventListener('keydown', e => {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (K.state === 'pause') resume(); else pause(); return; }
    if (K.state === 'menu' || K.state === 'pause' || K.state === 'over') return;
    if (/^(Arrow|Space|Enter)/.test(e.code)) e.preventDefault(); if (e.repeat) return; keys[e.code] = true; if (live() && kp(e.code) >= 0) def.key && def.key(K, kp(e.code), true);
  });
  addEventListener('keyup', e => { keys[e.code] = false; if (live() && kp(e.code) >= 0) def.key && def.key(K, kp(e.code), false); });

  // ---------- Déroulement ----------
  let count = 0, lastC = 0, after = 0, next = null, before = 'play';
  const drop = () => { touches.clear(); for (const k in keys) keys[k] = false; };
  function begin() { Snd.init(); if (typeof Socle !== 'undefined') { Socle.stop(); Socle.start(); } fit(true); K.score = [0, 0]; K.starter = Math.random() * 2 | 0; K.rounds = 0; K.says = []; K.over = -2; def.init && def.init(K); show(null); $('#pauseBtn').classList.remove('hide'); newRound(); }
  function newRound() {
    FX.clear(); K.says = []; for (const t of touches.values()) t.on = false; K.turn = K.starter; def.round(K); K.starter ^= 1; K.rounds++;
    if (def.turns) { K.state = 'play'; K.say(K.turn, T().your); K.say(1 - K.turn, T().wait, 1100, '#ddd', 28); } else { K.state = 'count'; count = K.rounds === 1 ? 3 : 1.2; lastC = 9; }
  }
  // Fin d'une manche. p = gagnant (-1 : personne), n = points marqués
  K.point = (p, o = {}) => {
    if (K.state !== 'play') return; const t = T(); K.state = 'point'; after = o.ms ? o.ms / 1000 : 1.6; next = newRound; buzz(60);
    if (p >= 0) { K.score[p] += o.n || 1; Snd.win(); K.say(p, o.win || t.pt, after * 1000, '#ffe14a'); K.say(1 - p, o.lose || t.nopt, after * 1000, '#ddd', 30); if (K.score[p] >= K.to) next = () => finish(p); } else K.say(2, o.win || t.draw, after * 1000, '#ddd', 32);
  };
  // Points marqués sans arrêter le jeu
  K.add = (p, n) => { if (K.state !== 'play') return; K.score[p] = Math.max(0, K.score[p] + n); if (K.score[p] >= K.to) K.win(p); };
  K.win = p => { if (K.state !== 'play') return; const t = T(); K.state = 'point'; after = 1.8; next = () => finish(p); buzz(120); Snd.win(); if (p < 0) K.say(2, t.draw, 1800); else { K.say(p, t.won, 1800, '#ffe14a', 46); K.say(1 - p, t.lost, 1800, '#ddd', 32); } };
  function finish(p) {
    const t = T(); K.state = 'over'; K.over = p; drop(); let ev = [0, 0]; try { ev = JSON.parse(get('duo_soir', sessionStorage)) || ev; } catch (e) {} if (p >= 0) ev[p]++; put('duo_soir', JSON.stringify(ev), sessionStorage);
    $('#rT').textContent = p < 0 ? t.draw : t.wins(K.name(p)); $('#rT').style.color = p < 0 ? '#ffcf3f' : COL[p]; $('#rS').innerHTML = `<span style="color:${COL[0]}">${K.score[0]}</span> – <span style="color:${COL[1]}">${K.score[1]}</span>`;
    $('#rG').classList.toggle('hide', p < 0); $('#rG').textContent = `😈 ${t.forfeit} : ${pick(t.gages)}.`; $('#rE').textContent = t.eve(ev[0], ev[1]); $('#rOther').href = '../duo-' + pick(LIST.filter(x => 'duo-' + x !== def.id)) + '/';
    $('#pauseBtn').classList.add('hide'); show('#dresult'); $('#dresult').classList.add('wait'); setTimeout(() => $('#dresult').classList.remove('wait'), 900); // évite d'appuyer sur un bouton en tapotant encore
    if (p >= 0) for (let i = 0; i < 6; i++) FX.burst(rnd(40, 360), rnd(60, K.H - 60), ['#ffcf3f', '#5ad16a', COL[p], '#fff'], 20, 380, 8);
  }
  function pause() { if (!['play', 'count', 'point'].includes(K.state)) return; before = K.state; K.state = 'pause'; drop(); def.drop && def.drop(K); show('#dpause'); $('#pauseBtn').classList.add('hide'); }
  function resume() { if (K.state !== 'pause') return; show(null); $('#pauseBtn').classList.remove('hide'); K.state = before; if (before === 'play' && !def.turns) { K.state = 'count'; count = 1.5; lastC = 9; } }
  K.begin = begin; K.pause = pause; K.resume = resume;
  $('#playBtn').onclick = begin; $('#rAgain').onclick = begin; $('#pRe').onclick = begin; $('#pGo').onclick = resume; $('#pauseBtn').onclick = pause;
  $('#langBtn').onclick = () => { LANG ^= 1; put('duo_lang', LANG); texts(); }; $('#sndBtn').onclick = () => { Snd.set(!Snd.on); put('duo_snd', Snd.on ? 1 : 0); Snd.init(); Snd.tap(); texts(); };
  if (typeof Socle !== 'undefined') Socle.onHide = pause; // onglet caché : pause (le socle coupe le son)
  addEventListener('pageshow', e => { if (e.persisted) drop(); });

  function tick(dt) {
    if (K.state === 'pause') return; K.time += dt;
    if (K.state === 'count') { count -= dt; const c = Math.ceil(count); if (c !== lastC && c > 0) { lastC = c; Snd.beep(false); } if (count <= 0) { K.state = 'play'; Snd.beep(true); K.say(2, T().go, 500, '#ffe14a', 54); for (const t of touches.values()) { if (!t.on) { t.on = true; t.ax = t.x; t.ay = t.y; def.hold && def.hold(K, t.p, t.x, t.y, t); } } } }
    else if (K.state === 'play') def.update && def.update(K, dt);
    else if (K.state === 'point') { def.idle && def.idle(K, dt); after -= dt; if (after <= 0) next(); }
    FX.update(dt); for (const s of K.says) { s.t -= dt; s.a += dt; } K.says = K.says.filter(s => s.t > 0);
  }
  K.tick = tick;
  function draw() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#241a2e'; cx.fillRect(0, 0, innerWidth, innerHeight);
    cx.setTransform(dpr * S, 0, 0, dpr * S, dpr * ox, dpr * oy); cx.save(); cx.beginPath(); cx.rect(0, 0, K.W, K.H); cx.clip(); cx.fillStyle = def.bg || '#7ec850'; cx.fillRect(0, 0, K.W, K.H);
    cx.save(); if (FX.shake) cx.translate(rnd(-1, 1) * FX.shake, rnd(-1, 1) * FX.shake);
    if (K.rounds) def.draw(K, cx); else { K.H && (cx.fillStyle = '#0002', cx.fillRect(0, 0, K.W, K.H / 2)); K.as(1, () => pig(cx, 200, K.H - 70, 40, { col: SKIN[1], dark: SKIND[1] })); pig(cx, 200, K.H - 70, 40, { col: SKIN[0], dark: SKIND[0] }); }
    FX.draw(cx); cx.restore();
    if (K.rounds && def.hud !== 'none') for (const p of [0, 1]) K.as(p, () => def.hud === 'edge' ? txt(cx, K.score[p], K.W - 26, K.H - 26, 34, COL[p]) : txt(cx, K.score[p], p ? 24 : K.W - 24, K.H / 2 + 28, 36, COL[p], 0, 0.9));
    if (K.state === 'count') for (const p of [0, 1]) K.as(p, () => { cx.fillStyle = '#0006'; cx.fillRect(0, K.H / 2, K.W, K.H / 2); const f = count % 1; if (K.rounds === 1) txt(cx, def.how[LANG], 200, K.H * 0.86, 20, '#fff', 0, 1, 360); txt(cx, K.rounds === 1 || before === 'x' ? Math.ceil(count) : '…', 200, K.H * 0.66, 60 + f * 30, '#ffe14a'); });
    for (const s of K.says) K.as(s.p, () => txt(cx, s.s, 200, K.H * 0.72, s.size * Math.min(1, 0.4 + s.a * 6), s.col, 0, Math.min(1, s.t * 4), 370));
    cx.restore();
  }
  K.draw = draw; let last = 0;
  function loop(ts) { const dt = Math.min(1 / 30, (ts - last) / 1000 || 0); last = ts; if (!K.manual) tick(dt); draw(); requestAnimationFrame(loop); }
  texts(); requestAnimationFrame(loop); window.__duo = K; return K;
}
return { start };
})();
