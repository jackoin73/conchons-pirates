// Moteur commun des petits jeux d'arcade de la série « soirée » (Retour de Soirée, Barman Express, Trip de Cochon).
// Gère : écran, son, sauvegarde, menus (accueil, améliorations, résultat, « encore un ? »), pubs récompensées, cadeau du jour,
// menu « Autres jeux de cochons ». Chaque jeu fournit sa logique (newRun, step, draw) et ses textes.
// Même fichier dans les trois dossiers : le modifier dans l'un, le recopier dans les autres.
'use strict';
function Arcade(cfg) {
  const $ = s => document.querySelector(s);
  const cv = document.getElementById('cv'), cx = cv.getContext('2d');
  const A = { cx, cv, W: 0, H: 0, K: 1, DPR: 1, t: 0, state: 'menu', LANG: 'fr', parts: [], shake: 0 };

  // ---------- Écran ----------
  function resize() {
    A.DPR = Math.min(2, devicePixelRatio || 1); A.W = innerWidth; A.H = innerHeight;
    A.K = Math.max(0.6, Math.min(1.8, A.W / 360, A.H / 640));
    cv.width = A.W * A.DPR; cv.height = A.H * A.DPR; cv.style.width = A.W + 'px'; cv.style.height = A.H + 'px';
  }
  addEventListener('resize', resize); resize();

  // ---------- Textes communs ----------
  const BASE = {
    fr: { play: 'JOUER !', up: '🔧 Améliorer', back: 'Retour', go: 'Jouer !', max: 'MAX', best: 'Record', stats: (b, r) => `Record : ${b} · Parties : ${r}`,
      upTitle: 'Améliorations', rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les pièces', x2done: 'Pièces doublées !', again: 'Rejouer', home: 'Menu',
      gift: g => `🎁 Cadeau du jour : ${g} 🪙`, giftAd: '📺 Doubler le cadeau', noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
      reviveT: 'On remet ça ?', reviveTx: 'Regarde une pub pour continuer avec un cœur.', reviveAd: '📺 Continuer', reviveNo: 'Non merci',
      more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons', modo: 'Jeu humoristique pour adultes. L’abus d’alcool est dangereux pour la santé.' },
    en: { play: 'PLAY!', up: '🔧 Upgrades', back: 'Back', go: 'Play!', max: 'MAX', best: 'Best', stats: (b, r) => `Best: ${b} · Games: ${r}`,
      upTitle: 'Upgrades', rec: 'NEW RECORD!', x2: '📺 Double coins', x2done: 'Coins doubled!', again: 'Play again', home: 'Menu',
      gift: g => `🎁 Daily gift: ${g} 🪙`, giftAd: '📺 Double the gift', noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
      reviveT: 'One more round?', reviveTx: 'Watch an ad to keep going with one heart.', reviveAd: '📺 Continue', reviveNo: 'No thanks',
      more: '🐷 More pig games', moreT: 'Pig games', modo: 'Humorous game for adults. Drink responsibly.' },
  };
  A.T = () => Object.assign({}, BASE[A.LANG], cfg.T[A.LANG]);

  // ---------- Sauvegarde ----------
  const lv0 = {}; for (const u of cfg.ups) lv0[u[0]] = 0;
  let save = { coins: 0, best: 0, runs: 0, lv: Object.assign({}, lv0), gift: '', snd: true, lang: '' };
  A.save = () => save;
  function load() { try { const s = JSON.parse(Portal.get(cfg.key) || 'null'); if (s) { save = Object.assign(save, s); save.lv = Object.assign({}, lv0, s.lv); } } catch (e) {} }
  const store = () => Portal.set(cfg.key, JSON.stringify(save));
  A.lv = k => save.lv[k] || 0;
  const cost = (u, lv) => Math.round(u[2] * Math.pow(2.1, lv) / 5) * 5;

  // ---------- Son ----------
  const Snd = A.Snd = {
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
    coin() { this.tone('square', 990, 1320, 0.06, 0.1); this.tone('square', 1320, 1760, 0.08, 0.08, 0.05); },
    glug() { for (let i = 0; i < 3; i++) this.tone('sine', 220 + i * 60, 120, 0.09, 0.3, i * 0.08); },
    hit() { this.hiss(0.4, 0.7, 900); this.tone('sawtooth', 300, 80, 0.3, 0.25); },
    oink() { const p = 0.8 + Math.random() * 0.5; this.tone('sawtooth', 380 * p, 220 * p, 0.12, 0.16); this.tone('sawtooth', 340 * p, 180 * p, 0.14, 0.13, 0.13); },
    fanfare() { [392, 494, 587, 784, 988].forEach((f, i) => this.tone('square', f, f * 1.01, 0.12, 0.13, i * 0.06)); },
    buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
    bad() { [400, 300, 200].forEach((f, i) => this.tone('triangle', f, f * 0.95, 0.2, 0.2, i * 0.15)); },
  };
  Portal.onMute = m => { if (!Snd.ac) return; m ? Snd.ac.suspend() : Snd.ac.resume(); };

  // ---------- Interface (construite ici, pour garder index.html minimal) ----------
  const ui = document.createElement('div');
  ui.innerHTML = `
<div id="hud" class="hide"><div class="pill"><b id="hScore">0</b><small id="hBest"></small></div><div id="hMid" class="pill mid"></div><div class="pill coins">🪙 <b id="hCoins">0</b></div></div>
<div id="hud2" class="hide"><div id="hearts"></div><div id="gauge"><i></i><span id="hGauge"></span></div></div>
<div id="hint" class="hide"></div><div id="banner" class="hide"></div>
<section id="menu" class="panel"><h1 id="mTitle">${cfg.title[0]}<span>${cfg.title[1]}</span></h1><p id="mSub" class="sub"></p><p id="mStats" class="stats"></p>
<button id="playBtn" class="big"></button><button id="upBtn" class="mid"></button><button id="giftBtn" class="gift hide"></button><button id="moreBtn" class="mid hide"></button>
<div class="row small"><button id="langBtn">EN</button><button id="sndBtn">🔊</button></div><p id="modo" class="modo"></p></section>
<section id="shop" class="panel hide"><h2 id="shopTitle"></h2><p class="wallet">🪙 <b id="sCoins">0</b></p><div id="shopList" class="list"></div>
<div class="row"><button id="shopBack" class="mid"></button><button id="shopGo" class="mid go"></button></div></section>
<section id="revive" class="panel hide"><h2 id="vTitle"></h2><p id="vTxt" class="sub"></p><button id="vAd" class="adbtn"></button><button id="vNo" class="link"></button></section>
<section id="result" class="panel hide"><h2 id="rTitle"></h2><p class="bigdist" id="rScore"></p><p id="rRec" class="rec hide"></p><p id="rInfo" class="goal"></p>
<p class="earn">🪙 +<b id="rCoins">0</b></p><button id="x2Btn" class="adbtn"></button><div class="row"><button id="rUp" class="mid"></button><button id="rAgain" class="mid go"></button></div><button id="rHome" class="link"></button></section>
<section id="more" class="panel hide"><h2 id="moreTitle"></h2><div id="moreList" class="list"></div><button id="moreBack" class="mid"></button></section>
<div id="adov" class="hide"><div><b>📺</b><p id="adTxt"></p><i></i></div></div><div id="toast" class="hide"></div>`;
  document.body.append(...ui.children);

  const PANELS = ['#menu', '#shop', '#result', '#revive', '#more'];
  const show = id => { for (const s of PANELS) $(s).classList.toggle('hide', s !== id); const play = !id || A.state === 'revive'; $('#hud').classList.toggle('hide', !play); $('#hud2').classList.toggle('hide', !play); };
  function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
  A.toast = toast;
  A.hint = s => { const h = $('#hint'); if (!s) { h.classList.add('hide'); return; } h.textContent = s; h.classList.remove('hide'); };
  A.banner = (txt, sub, col) => {
    const b = $('#banner'); b.textContent = txt; b.style.color = col || ''; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
    b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(A.banner.t); A.banner.t = setTimeout(() => b.classList.add('hide'), 1300);
  };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const giftAmt = () => 60 + Math.round(save.best / (cfg.giftDiv || 50));

  function texts() {
    const T = A.T(); document.documentElement.lang = A.LANG;
    // titre traduit : cfg.titleEn = ['Pig', 'Pong'] (facultatif)
    const tt = A.LANG === 'en' && cfg.titleEn ? cfg.titleEn : cfg.title;
    $('#mTitle').textContent = tt[0] + ' '; const sp = document.createElement('span'); sp.textContent = tt[1]; $('#mTitle').append(sp);
    document.title = tt.join(' ');
    $('#mSub').textContent = T.sub; $('#playBtn').textContent = T.play; $('#upBtn').textContent = T.up; $('#modo').textContent = T.modo;
    $('#mStats').textContent = T.stats(save.best, save.runs); $('#langBtn').textContent = A.LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
    $('#shopBack').textContent = T.back; $('#shopGo').textContent = T.go; $('#rUp').textContent = T.up; $('#rAgain').textContent = T.again; $('#rHome').textContent = T.home;
    $('#adTxt').textContent = T.demo; $('#hBest').textContent = T.best + (A.LANG === 'fr' ? ' : ' : ': ') + save.best;
    $('#vTitle').textContent = T.reviveT; $('#vTxt').textContent = T.reviveTx; $('#vAd').textContent = T.reviveAd; $('#vNo').textContent = T.reviveNo;
    $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back;
    $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), cfg.id, Portal.kind, A.LANG));
    const g = save.gift !== today(), gb = $('#giftBtn'); // après le cadeau, l'offre « doubler » reste jusqu'à ce qu'elle soit prise
    gb.classList.toggle('hide', !g && !gb.dataset.g); gb.textContent = g ? T.gift(giftAmt()) : T.giftAd;
    const can = cfg.ups.some(u => save.lv[u[0]] < u[3] && save.coins >= cost(u, save.lv[u[0]]));
    for (const b of ['#upBtn', '#rUp']) $(b).classList.toggle('gift', can);
  }
  A.texts = texts;

  let shopFrom = '#menu';
  function renderShop() {
    const T = A.T(); $('#shopTitle').textContent = T.upTitle; $('#sCoins').textContent = save.coins;
    const L = $('#shopList'); L.innerHTML = '';
    for (const u of cfg.ups) {
      const [k, ic, , mx] = u, lv = save.lv[k], c = lv < mx ? cost(u, lv) : 0;
      const d = document.createElement('div'); d.className = 'item';
      const i = document.createElement('span'); i.className = 'ic'; i.textContent = ic;
      const tx = document.createElement('div'); tx.className = 'tx'; const b = document.createElement('b'); b.textContent = T.U[k][0]; const s = document.createElement('small'); s.textContent = T.U[k][1]; tx.append(b, s);
      const bar = document.createElement('div'); bar.className = 'lv'; for (let j = 0; j < mx; j++) { const q = document.createElement('i'); if (j < lv) q.className = 'on'; bar.append(q); } tx.append(bar);
      const bt = document.createElement('button'); bt.textContent = lv >= mx ? T.max : '🪙 ' + c; if (lv < mx && save.coins < c) bt.className = 'cant';
      bt.onclick = () => { if (lv >= mx || save.coins < c) return; save.coins -= c; save.lv[k]++; Snd.init(); Snd.buy(); store(); renderShop(); };
      d.append(i, tx, bt); L.append(d);
    }
  }

  // ---------- Partie ----------
  A.R = { score: 0, coins: 0, hearts: 3, inv: 0, revived: false, t: 0 };
  A.hud = () => {
    const R = A.R; $('#hScore').textContent = Math.floor(R.score); $('#hCoins').textContent = R.coins;
    $('#hearts').textContent = '❤️'.repeat(Math.max(0, R.hearts));
    const g = cfg.gauge ? cfg.gauge() : null; $('#gauge').classList.toggle('hide', !g);
    if (g) { $('#gauge i').style.width = Math.min(100, g.v * 100) + '%'; $('#hGauge').textContent = g.label; $('#gauge').classList.toggle('max', !!g.max); }
    const m = cfg.mid ? cfg.mid() : ''; $('#hMid').classList.toggle('hide', !m); if (m) $('#hMid').textContent = m;
  };
  let runsSinceAd = 0;
  function start() {
    Snd.init(); A.parts = []; A.shake = 0;
    Object.assign(A.R, { score: 0, coins: 0, hearts: cfg.hearts ? cfg.hearts() : 3, inv: 0, revived: false, t: 0 });
    cfg.newRun(); A.state = 'run'; show(null); A.hint(A.T().tap); setTimeout(() => A.hint(''), 2600);
    texts(); A.hud(); Portal.gameplayStart();
  }
  A.start = start;
  const relaunch = () => { runsSinceAd++; if (runsSinceAd >= 3) { runsSinceAd = 0; Portal.midgame(start); } else start(); };
  A.hurt = () => {
    const R = A.R; if (R.inv > 0 || A.state !== 'run') return false;
    R.hearts--; R.inv = 1.4; A.shake = 14; Snd.hit(); Snd.oink(); if (navigator.vibrate) try { navigator.vibrate(80); } catch (e) {}
    if (R.hearts <= 0) A.over(); return true;
  };
  A.over = () => {
    if (A.state !== 'run') return;
    if (!A.R.revived && cfg.canRevive !== false) { A.state = 'revive'; Portal.gameplayStop(); show('#revive'); $('#vAd').disabled = false; return; }
    finish();
  };
  let lastEarn = 0;
  function finish() {
    A.state = 'result'; Portal.gameplayStop(); A.hint(''); cv.style.filter = ''; $('#banner').classList.add('hide');
    const sc = Math.floor(A.R.score), earned = A.R.coins + Math.floor(sc / (cfg.coinDiv || 50));
    lastEarn = earned; save.coins += earned; save.runs++;
    const rec = sc > save.best; if (rec) { save.best = sc; Portal.happy(); }
    store();
    const T = A.T();
    $('#rTitle').textContent = T.over + ' ' + T.res[cfg.tiers.filter(x => sc >= x).length];
    $('#rScore').textContent = sc + (T.unit || ''); $('#rCoins').textContent = earned;
    $('#rRec').textContent = T.rec; $('#rRec').classList.toggle('hide', !rec);
    $('#rInfo').textContent = cfg.info ? cfg.info() : '';
    $('#x2Btn').disabled = earned < 5; $('#x2Btn').textContent = T.x2;
    texts(); show('#result');
  }
  A.finish = finish;

  // ---------- Particules (coordonnées écran) ----------
  A.fx = (x, y, n, col, sp = 300, life = 0.8, sz = 4, g = 1) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = Math.random() * sp; A.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, sz: sz * (0.6 + Math.random() * 0.8), g }); } };
  A.drawParts = () => { for (const q of A.parts) { cx.globalAlpha = Math.max(0, q.life / q.max); cx.fillStyle = q.col; cx.fillRect(q.x - q.sz, q.y - q.sz, q.sz * 2, q.sz * 2); } cx.globalAlpha = 1; };

  // ---------- Boucle ----------
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now; A.t += dt;
    if (A.state === 'run' && !A.paused) {
      A.R.t += dt; if (A.R.inv > 0) A.R.inv -= dt;
      for (let i = 0; i < 2; i++) { if (A.state !== 'run') break; cfg.step(dt / 2); }
      A.hud();
    } else if (cfg.idle) cfg.idle(dt);
    for (const q of A.parts) { q.life -= dt; q.vy += 900 * q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    A.parts = A.parts.filter(q => q.life > 0);
    A.shake = Math.max(0, A.shake - dt * 40);
    cx.setTransform(A.DPR, 0, 0, A.DPR, 0, 0);
    if (A.shake > 0) cx.translate((Math.random() - 0.5) * A.shake, (Math.random() - 0.5) * A.shake);
    cfg.draw(dt);
    requestAnimationFrame(loop);
  }

  // ---------- Entrées ----------
  const inUI = e => e && e.target && e.target.closest && e.target.closest('button,.panel,a');
  // Onglet caché ou iframe sans focus : pause (son coupé par portal.js)
  // geste interrompu (pause, appel…) : on annule sans déclencher d'action, et on relâche les touches tenues
  const held = new Set();
  function cancel() {
    if (cfg.cancel) cfg.cancel(); else if (cfg.up) cfg.up(0, 0, {});
    if (cfg.key2) for (const c of held) cfg.key2(c, false, false);
    held.clear();
  }
  Portal.onHide = () => {
    if (A.state !== 'run' || A.paused) return;
    A.paused = true; cancel(); Portal.gameplayStop();
    Portal.pauseOverlay(A.LANG, () => { A.paused = false; last = performance.now(); Portal.gameplayStart(); });
  };
  addEventListener('pointerdown', e => { if (inUI(e)) return; Snd.init(); if (A.state === 'run' && cfg.down) cfg.down(e.clientX, e.clientY, e); });
  addEventListener('pointermove', e => { if (A.state === 'run' && cfg.move) cfg.move(e.clientX, e.clientY, e); });
  addEventListener('pointerup', e => { if (A.state === 'run' && cfg.up) cfg.up(e.clientX, e.clientY, e); });
  addEventListener('pointercancel', () => { if (A.state === 'run') cancel(); });
  addEventListener('keydown', e => {
    if (A.state === 'run' && !Portal.busy) held.add(e.code);
    if (A.state === 'result' && ['Space', 'Enter'].includes(e.code) && !e.repeat) { relaunch(); e.preventDefault(); return; }
    if (A.state === 'run' && cfg.key2) { if (cfg.key2(e.code, true, e.repeat) !== false) e.preventDefault(); }
  });
  addEventListener('keyup', e => { held.delete(e.code); if (A.state === 'run' && cfg.key2) cfg.key2(e.code, false, false); });
  addEventListener('contextmenu', e => e.preventDefault());

  $('#playBtn').onclick = start;
  $('#upBtn').onclick = () => { shopFrom = '#menu'; renderShop(); show('#shop'); };
  $('#rUp').onclick = () => { shopFrom = '#result'; renderShop(); show('#shop'); };
  $('#shopBack').onclick = () => { texts(); show(shopFrom); };
  $('#shopGo').onclick = relaunch;
  $('#rAgain').onclick = relaunch;
  $('#rHome').onclick = () => { A.state = 'menu'; texts(); show('#menu'); };
  $('#moreBtn').onclick = () => show('#more');
  $('#moreBack').onclick = () => show('#menu');
  $('#langBtn').onclick = () => { A.LANG = A.LANG === 'fr' ? 'en' : 'fr'; save.lang = A.LANG; store(); texts(); };
  $('#sndBtn').onclick = () => { save.snd = !save.snd; Snd.init(); Snd.setOn(save.snd); store(); texts(); };
  $('#vAd').onclick = () => {
    $('#vAd').disabled = true; $('#banner').classList.add('hide');
    Portal.rewarded(ok => {
      if (ok && A.state === 'revive') { A.R.revived = true; A.R.hearts = 1; A.R.inv = 2.5; if (cfg.revive) cfg.revive(); A.state = 'run'; show(null); Portal.gameplayStart(); }
      else { $('#vAd').disabled = false; toast(A.T().noad); }
    });
  };
  $('#vNo').onclick = () => { if (A.state === 'revive') { A.state = 'run'; finish(); } };
  $('#x2Btn').onclick = () => {
    const b = $('#x2Btn'); b.disabled = true;
    Portal.rewarded(ok => {
      if (ok) { save.coins += lastEarn; store(); $('#rCoins').textContent = lastEarn * 2; b.textContent = A.T().x2done; Snd.buy(); texts(); }
      else { b.disabled = false; toast(A.T().noad); }
    });
  };
  $('#giftBtn').onclick = () => {
    const b = $('#giftBtn');
    if (save.gift !== today()) {
      const g = giftAmt(); save.gift = today(); save.coins += g; store(); Snd.init(); Snd.buy(); texts(); toast('+' + g + ' 🪙');
      b.classList.remove('hide'); b.textContent = A.T().giftAd; b.dataset.g = g; return;
    }
    if (!b.dataset.g) return;
    b.disabled = true;
    Portal.rewarded(ok => { b.disabled = false; if (ok) { save.coins += +b.dataset.g; toast('+' + b.dataset.g + ' 🪙'); b.dataset.g = ''; store(); } else toast(A.T().noad); texts(); });
  };

  (async () => {
    await Portal.init(); load();
    A.LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
    if (cfg.ready) cfg.ready();
    texts(); Portal.loaded(); requestAnimationFrame(loop);
  })();
  window.__game = A;
  return A;
}
