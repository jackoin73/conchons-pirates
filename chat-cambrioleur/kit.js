// Kit arcade commun : menus, boutique (améliorations + skins), fin de partie, pubs récompensées,
// cadeau du jour, sauvegarde, sons synthétisés, langue FR/EN. Chaque jeu appelle Kit.create({...}).
// Nécessite portal.js et games.js chargés avant.
'use strict';
const Kit = (() => {
  const $ = s => document.querySelector(s);
  const BASE = {
    fr: { up: '🔧 Améliorer', skins: '🎨 Styles', upTitle: 'Améliorations', skinTitle: 'Styles', back: 'Retour', go: 'Jouer !', max: 'MAX', wear: 'Choisir', worn: 'Choisi',
      rec: 'NOUVEAU RECORD !', x2: '📺 Doubler les pièces', x2done: 'Pièces doublées !', again: 'Rejouer', home: 'Menu', best: 'Record', runs: 'Parties',
      gift: g => `🎁 Cadeau du jour : ${g} 🪙`, giftAd: '📺 Doubler le cadeau', noad: 'Pub indisponible, réessaie plus tard.', demo: 'Publicité (démo)',
      reviveT: 'Une deuxième chance ?', reviveTx: 'Regarde une pub pour continuer la partie.', reviveAd: '📺 Continuer', reviveNo: 'Non merci',
      more: '🎮 Autres jeux', moreT: 'Nos autres jeux' },
    en: { up: '🔧 Upgrades', skins: '🎨 Styles', upTitle: 'Upgrades', skinTitle: 'Styles', back: 'Back', go: 'Play!', max: 'MAX', wear: 'Pick', worn: 'Picked',
      rec: 'NEW RECORD!', x2: '📺 Double coins', x2done: 'Coins doubled!', again: 'Play again', home: 'Menu', best: 'Best', runs: 'Games',
      gift: g => `🎁 Daily gift: ${g} 🪙`, giftAd: '📺 Double the gift', noad: 'No ad available, try again later.', demo: 'Advertisement (demo)',
      reviveT: 'Second chance?', reviveTx: 'Watch an ad to keep playing.', reviveAd: '📺 Continue', reviveNo: 'No thanks',
      more: '🎮 More games', moreT: 'Our other games' },
  };
  const HTML = `
<section id="menu" class="panel"><h1 id="kTitle"></h1><p id="mSub" class="sub"></p><p id="mStats" class="stats"></p>
<button id="playBtn" class="big"></button><div class="row"><button id="upBtn" class="mid"></button><button id="skinBtn" class="mid"></button></div>
<button id="giftBtn" class="gift hide"></button><button id="moreBtn" class="mid hide"></button>
<div class="row small"><button id="langBtn">EN</button><button id="sndBtn">🔊</button></div></section>
<section id="shop" class="panel hide"><h2 id="shopTitle"></h2><p class="wallet">🪙 <b id="sCoins">0</b></p><div id="shopList" class="list"></div>
<div class="row"><button id="shopBack" class="mid"></button><button id="shopGo" class="mid go"></button></div></section>
<section id="revive" class="panel hide"><h2 id="vTitle"></h2><p id="vTxt" class="sub"></p><button id="vAd" class="adbtn"></button><button id="vNo" class="link"></button></section>
<section id="result" class="panel hide"><h2 id="rTitle"></h2><p class="bigdist" id="rScore"></p><p id="rRec" class="rec hide"></p><p id="rInfo" class="goal"></p>
<p class="earn">🪙 +<b id="rCoins">0</b></p><button id="x2Btn" class="adbtn"></button>
<div class="row"><button id="rUp" class="mid"></button><button id="rAgain" class="mid go"></button></div><button id="rHome" class="link"></button></section>
<section id="more" class="panel hide"><h2 id="moreTitle"></h2><div id="moreList" class="list"></div><button id="moreBack" class="mid"></button></section>
<div id="adov" class="hide"><div><b>📺</b><p id="adTxt"></p><i></i></div></div><div id="toast" class="hide"></div><div id="banner" class="hide"></div>`;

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
    set(on) { this.on = on; if (this.master) this.master.gain.value = on ? 0.5 : 0; },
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
    buy() { [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, 0.12, 0.2, i * 0.07)); },
    hit() { this.hiss(0.4, 0.7, 900); this.tone('sawtooth', 300, 80, 0.3, 0.25); },
    jump() { this.tone('square', 300, 650, 0.1, 0.12); },
    pop(p = 1) { this.tone('triangle', 500 * p, 900 * p, 0.09, 0.25); },
    boom() { this.hiss(0.6, 0.8, 900); this.tone('sine', 140, 40, 0.5, 0.5); },
    power() { [392, 494, 587, 784, 988].forEach((f, i) => this.tone('square', f, f * 1.01, 0.1, 0.12, i * 0.05)); },
  };

  let G = null, T = null, LANG = 'fr', save = null, runsSinceAd = 0, lastEarn = 0, revived = false, shopTab = 'up', shopFrom = '#menu';
  const K = { state: 'menu', W: 0, H: 0, DPR: 1, cv: null, cx: null, Snd, t: 0 };
  const tx = () => Object.assign({}, BASE[LANG], T[LANG]);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const store = () => Portal.set(G.id + '_save', JSON.stringify(save));
  const cost = (k, lv) => { const u = G.upgrades.find(u => u[0] === k); return Math.round(u[2] * Math.pow(G.costGrow || 2.1, lv) / 5) * 5; };
  const giftAmt = () => G.gift ? G.gift(save) : 50;
  const PANELS = ['#menu', '#shop', '#result', '#revive', '#more'];
  function show(id) { for (const s of PANELS) $(s).classList.toggle('hide', s !== id); const h = $('#hud'); if (h) h.classList.toggle('hide', K.state !== 'play' && K.state !== 'revive'); }
  function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2600); }
  function banner(txt, sub) {
    const b = $('#banner'); b.textContent = txt; if (sub) { const s = document.createElement('small'); s.textContent = sub; b.append(s); }
    b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(banner.t); banner.t = setTimeout(() => b.classList.add('hide'), 1300);
  }
  function resize() {
    K.DPR = Math.min(2, window.devicePixelRatio || 1); K.W = innerWidth; K.H = innerHeight;
    K.cv.width = K.W * K.DPR; K.cv.height = K.H * K.DPR; K.cv.style.width = K.W + 'px'; K.cv.style.height = K.H + 'px';
    G.resize && G.resize(K.W, K.H);
  }

  function texts() {
    const S = tx(); document.documentElement.lang = LANG;
    const h = $('#kTitle'); h.textContent = S.title1; const sp = document.createElement('span'); sp.textContent = S.title2; h.append(sp);
    $('#mSub').textContent = S.sub; $('#playBtn').textContent = S.play; $('#upBtn').textContent = S.up; $('#skinBtn').textContent = S.skins;
    $('#mStats').textContent = `${S.best} : ${G.fmt(save.best)} · ${S.runs} : ${save.runs}`;
    $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
    $('#shopBack').textContent = S.back; $('#shopGo').textContent = S.go; $('#rUp').textContent = S.up; $('#rAgain').textContent = S.again; $('#rHome').textContent = S.home;
    $('#adTxt').textContent = S.demo; $('#vTitle').textContent = S.reviveT; $('#vTxt').textContent = S.reviveTx; $('#vAd').textContent = S.reviveAd; $('#vNo').textContent = S.reviveNo;
    $('#moreBtn').textContent = S.more; $('#moreTitle').textContent = S.moreT; $('#moreBack').textContent = S.back;
    $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), G.id, Portal.kind, LANG));
    $('#giftBtn').classList.toggle('hide', save.gift === today() && !$('#giftBtn').dataset.g); if (save.gift !== today()) $('#giftBtn').textContent = S.gift(giftAmt());
    const can = G.upgrades.some(([k, , , mx]) => save.lv[k] < mx && save.coins >= cost(k, save.lv[k]));
    for (const b of ['#upBtn', '#rUp']) $(b).classList.toggle('gift', can);
    G.texts && G.texts(S);
  }

  function renderShop() {
    const S = tx(); $('#shopTitle').textContent = shopTab === 'up' ? S.upTitle : S.skinTitle; $('#sCoins').textContent = save.coins;
    const L = $('#shopList'); L.innerHTML = '';
    const mk = (ic, name, desc, btn, cls, on, extra) => {
      const d = document.createElement('div'); d.className = 'item' + (extra || '');
      const i = document.createElement('span'); i.className = 'ic'; i.textContent = ic;
      const t = document.createElement('div'); t.className = 'tx'; const b = document.createElement('b'); b.textContent = name; const s = document.createElement('small'); s.textContent = desc; t.append(b, s);
      const bt = document.createElement('button'); bt.textContent = btn; if (cls) bt.className = cls; bt.onclick = on;
      d.append(i, t, bt); L.append(d); return t;
    };
    if (shopTab === 'up') {
      for (const [k, ic, , mx] of G.upgrades) {
        const lv = save.lv[k], c = lv < mx ? cost(k, lv) : 0;
        const t = mk(ic, S.U[k][0], S.U[k][1], lv >= mx ? S.max : '🪙 ' + c, lv < mx && save.coins < c ? 'cant' : '', () => {
          if (lv >= mx || save.coins < c) return; save.coins -= c; save.lv[k]++; Snd.init(); Snd.buy(); store(); renderShop();
        });
        const bar = document.createElement('div'); bar.className = 'lv'; for (let i = 0; i < mx; i++) { const q = document.createElement('i'); if (i < lv) q.className = 'on'; bar.append(q); } t.append(bar);
      }
    } else {
      for (const [k, c, ic] of G.skins) {
        const own = save.skins.includes(k), worn = save.skin === k;
        mk(ic, S.Sk[k], own ? '' : '🪙 ' + c, worn ? S.worn : own ? S.wear : '🪙 ' + c, !own && save.coins < c ? 'cant' : '', () => {
          if (!own) { if (save.coins < c) return; save.coins -= c; save.skins.push(k); Snd.init(); Snd.buy(); }
          save.skin = k; store(); renderShop();
        }, worn ? ' eq' : '');
      }
    }
  }

  function start() {
    Snd.init(); revived = false; K.state = 'play'; show(null); $('#banner').classList.add('hide');
    G.start(save); Portal.gameplayStart();
  }
  function relaunch() { runsSinceAd++; if (runsSinceAd >= 3) { runsSinceAd = 0; Portal.midgame(start); } else start(); }
  // Fin de partie : le jeu appelle Kit.over(score, pièces ramassées, texte d'info)
  let pend = null;
  function over(score, coins, info) {
    if (K.state !== 'play') return;
    pend = { score, coins, info }; $("#hint").classList.add("hide"); // la consigne ne reste pas sur le panneau « Deuxième chance »
    Portal.gameplayStop();
    if (G.revive && !revived) { K.state = 'revive'; show('#revive'); $('#vAd').disabled = false; return; }
    finish();
  }
  function finish() {
    const { score, coins, info } = pend; K.state = 'result'; $('#banner').classList.add('hide');
    const earned = Math.max(1, Math.round(coins + (G.bonus ? G.bonus(score, save) : 0)));
    lastEarn = earned; save.coins += earned; save.runs++;
    const rec = score > save.best; if (rec) { save.best = score; Portal.happy(); }
    store();
    const S = tx();
    $('#rTitle').textContent = S.res(score); $('#rScore').textContent = G.fmt(score);
    $('#rRec').textContent = S.rec; $('#rRec').classList.toggle('hide', !rec);
    $('#rInfo').textContent = info || ''; $('#rCoins').textContent = earned;
    $('#x2Btn').disabled = earned < 3; $('#x2Btn').textContent = S.x2;
    texts(); show('#result');
  }

  function bind() {
    $('#playBtn').onclick = start; $('#rAgain').onclick = relaunch; $('#shopGo').onclick = relaunch;
    $('#upBtn').onclick = () => { shopTab = 'up'; shopFrom = '#menu'; renderShop(); show('#shop'); };
    $('#skinBtn').onclick = () => { shopTab = 'skin'; shopFrom = '#menu'; renderShop(); show('#shop'); };
    $('#rUp').onclick = () => { shopTab = 'up'; shopFrom = '#result'; renderShop(); show('#shop'); };
    $('#shopBack').onclick = () => { texts(); show(shopFrom); };
    $('#rHome').onclick = () => { K.state = 'menu'; G.menu && G.menu(); texts(); show('#menu'); };
    $('#moreBtn').onclick = () => show('#more'); $('#moreBack').onclick = () => show('#menu');
    $('#langBtn').onclick = () => { LANG = LANG === 'fr' ? 'en' : 'fr'; save.lang = LANG; store(); texts(); };
    $('#sndBtn').onclick = () => { save.snd = !save.snd; Snd.init(); Snd.set(save.snd); store(); texts(); };
    $('#vAd').onclick = () => {
      $('#vAd').disabled = true;
      Portal.rewarded(ok => {
        if (ok && K.state === 'revive') { revived = true; K.state = 'play'; show(null); G.revive(); Portal.gameplayStart(); }
        else { $('#vAd').disabled = false; toast(tx().noad); }
      });
    };
    $('#vNo').onclick = () => { if (K.state === 'revive') finish(); };
    $('#x2Btn').onclick = () => {
      const b = $('#x2Btn'); b.disabled = true;
      Portal.rewarded(ok => {
        if (ok) { save.coins += lastEarn; store(); $('#rCoins').textContent = lastEarn * 2; b.textContent = tx().x2done; Snd.buy(); texts(); }
        else { b.disabled = false; toast(tx().noad); }
      });
    };
    $('#giftBtn').onclick = () => {
      const b = $('#giftBtn');
      if (save.gift !== today()) {
        const g = giftAmt(); save.gift = today(); save.coins += g; store(); Snd.init(); Snd.buy(); toast('+' + g + ' 🪙');
        b.dataset.g = g; b.textContent = tx().giftAd; texts(); return;
      }
      if (!b.dataset.g) return;
      b.disabled = true;
      Portal.rewarded(ok => { b.disabled = false; if (ok) { const g = +b.dataset.g; save.coins += g; b.dataset.g = ''; store(); toast('+' + g + ' 🪙'); } else toast(tx().noad); texts(); });
    };
    const onUI = e => e.target && e.target.closest && e.target.closest('button,.panel,a');
    addEventListener('pointerdown', e => { if (onUI(e)) return; Snd.init(); if (K.state === 'play' && G.down) G.down(e.clientX, e.clientY); });
    addEventListener('pointermove', e => { if (K.state === 'play' && G.move) G.move(e.clientX, e.clientY, e.buttons > 0 || e.pointerType === 'touch'); });
    addEventListener('pointerup', e => { if (K.state === 'play' && G.up) G.up(e.clientX, e.clientY); });
    addEventListener('pointercancel', () => { if (K.state === 'play' && G.up) G.up(); });
    addEventListener('keydown', e => {
      if (e.code === 'Enter' && K.state === 'result') { relaunch(); return; }
      if (K.state === 'play' && G.key) { if (G.key(e.code, true, e.repeat) !== false) e.preventDefault(); }
    });
    addEventListener('keyup', e => { if (K.state === 'play' && G.key) G.key(e.code, false); });
    addEventListener('contextmenu', e => e.preventDefault());
    // Onglet caché ou iframe sans focus : pause (son coupé par portal.js)
    Portal.onHide = () => {
      if (K.state !== 'play' || K.paused) return;
      K.paused = true; if (G.blur) G.blur(); Portal.gameplayStop();
      Portal.pauseOverlay(LANG, () => { K.paused = false; last = 0; Portal.gameplayStart(); });
    };
    addEventListener('resize', resize);
  }

  let last = 0;
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0); last = now; K.t += dt;
    if (K.state === 'play' && !K.paused) G.update(dt);
    const cx = K.cx; cx.setTransform(K.DPR, 0, 0, K.DPR, 0, 0);
    G.draw(cx, K.W, K.H, dt);
    requestAnimationFrame(loop);
  }

  async function create(game) {
    G = game; T = game.text;
    document.body.insertAdjacentHTML('beforeend', HTML);
    K.cv = document.getElementById('cv'); K.cx = K.cv.getContext('2d');
    save = { coins: 0, best: 0, runs: 0, lv: {}, skins: [game.skins[0][0]], skin: game.skins[0][0], gift: '', snd: true, lang: '' };
    for (const [k] of game.upgrades) save.lv[k] = 0;
    bind(); resize();
    await Portal.init();
    try { const s = JSON.parse(Portal.get(game.id + '_save') || 'null'); if (s) { const lv = Object.assign({}, save.lv, s.lv); Object.assign(save, s); save.lv = lv; } } catch (e) {}
    Snd.set(save.snd);
    LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
    G.init && G.init(K);
    texts(); show('#menu'); Portal.loaded(); requestAnimationFrame(loop);
    window.__kit = { K, get save() { return save; }, start, finish, over, G };
  }
  Object.assign(K, { create, over, banner, toast, store: () => store(), lang: () => LANG, tx });
  Object.defineProperty(K, 'save', { get: () => save });
  return K;
})();
