// Portails : CrazyGames (SDK v3) et Poki (SDK v2). Sans SDK : pub de démo de 2 s pour tester.
// La récompense n'est donnée que si la pub va jusqu'au bout.
'use strict';
const Portal = {
  kind: 'none', sdk: null, busy: false, ready: false, onMute: null,
  async init() {
    const tm = ms => new Promise(r => setTimeout(r, ms));
    try {
      if (window.CrazyGames && window.CrazyGames.SDK) {
        const S = window.CrazyGames.SDK;
        await Promise.race([S.init(), tm(4000)]);
        if (S.environment === 'crazygames' || S.environment === 'local') { this.kind = 'crazy'; this.sdk = S; }
      } else if (window.PokiSDK) {
        await Promise.race([window.PokiSDK.init(), tm(4000)]);
        this.kind = 'poki'; this.sdk = window.PokiSDK;
      }
    } catch (e) { this.kind = 'none'; }
    this.ready = true;
  },
  loaded() {
    try {
      if (this.kind === 'crazy') this.sdk.game.loadingStop();
      if (this.kind === 'poki') this.sdk.gameLoadingFinished();
    } catch (e) {}
  },
  playing: false,
  gameplayStart() {
    if (this.playing) return; this.playing = true;
    try { if (this.kind === 'crazy') this.sdk.game.gameplayStart(); if (this.kind === 'poki') this.sdk.gameplayStart(); } catch (e) {}
  },
  gameplayStop() {
    if (!this.playing) return; this.playing = false;
    try { if (this.kind === 'crazy') this.sdk.game.gameplayStop(); if (this.kind === 'poki') this.sdk.gameplayStop(); } catch (e) {}
  },
  happy() { try { if (this.kind === 'crazy') this.sdk.game.happytime(); } catch (e) {} },
  // Sauvegarde : module Data de CrazyGames (lié au compte du joueur), sinon localStorage
  get(k) {
    try { if (this.kind === 'crazy' && this.sdk.data) return this.sdk.data.getItem(k); } catch (e) {}
    try { return localStorage.getItem(k); } catch (e) { return null; }
  },
  set(k, v) {
    try { if (this.kind === 'crazy' && this.sdk.data) { this.sdk.data.setItem(k, v); return; } } catch (e) {}
    try { localStorage.setItem(k, v); } catch (e) {}
  },
  lang() {
    try { if (this.kind === 'crazy') { const l = this.sdk.user.systemInfo.locale; if (l) return l; } } catch (e) {}
    return navigator.language || 'en';
  },
  _ad(type, done) {
    if (this.busy) { done(false); return; }
    this.busy = true;
    const mute = m => { try { this.onMute && this.onMute(m); } catch (e) {} };
    let ended = false;
    const end = ok => { if (ended) return; ended = true; this.busy = false; mute(false); done(ok); };
    try {
      if (this.kind === 'crazy') {
        this.sdk.ad.requestAd(type, { adStarted: () => mute(true), adFinished: () => end(true), adError: () => end(false) });
      } else if (this.kind === 'poki') {
        mute(true);
        const p = type === 'rewarded' ? this.sdk.rewardedBreak() : this.sdk.commercialBreak();
        p.then(r => end(type === 'rewarded' ? !!r : true)).catch(() => end(false));
      } else if (type === 'rewarded') {
        mute(true);
        const ov = document.getElementById('adov');
        ov.classList.remove('hide');
        setTimeout(() => { ov.classList.add('hide'); end(true); }, 2000);
      } else end(true);
    } catch (e) { end(false); }
  },
  rewarded(cb) { this._ad('rewarded', cb); },
  midgame(next) { this._ad('midgame', () => next()); },
};

// ---------- Règles des portails, communes à tous les jeux ----------
// 1. Pendant une pub, le clavier et les touchers ne vont pas au jeu (sinon Entrée relance une partie derrière la pub).
// 2. Quand l'onglet est caché ou que l'iframe du portail perd le focus, tout le son du jeu se coupe,
//    et le jeu est prévenu par Portal.onHide (pour se mettre en pause s'il le veut) ; il revient au retour.
(() => {
  const block = e => { if (Portal.busy) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); } };
  for (const ev of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click']) addEventListener(ev, block, { capture: true, passive: false });
  // Tant que le SDK du portail n'est pas prêt (jusqu'à 4 s), les boutons sont inactifs et le bouton Jouer est masqué :
  // sinon une partie lancée trop tôt partait sans gameplayStart, puis était remise à zéro à la fin du chargement.
  let waiting = true;
  const css = document.createElement('style'); css.textContent = 'html.portal-wait #playBtn{visibility:hidden}';
  document.head.appendChild(css); document.documentElement.classList.add('portal-wait');
  const done = () => { if (!waiting) return; waiting = false; document.documentElement.classList.remove('portal-wait'); };
  const init0 = Portal.init;
  Portal.init = async function (...a) { try { return await init0.apply(this, a); } finally { setTimeout(done, 0); } };
  setTimeout(done, 6000); // filet de sécurité
  const early = e => { if (waiting && e.target && e.target.closest && e.target.closest('button')) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); } };
  for (const ev of ['pointerdown', 'click']) addEventListener(ev, early, { capture: true, passive: false });
  // On garde la liste des AudioContext créés par le jeu pour pouvoir les couper tous
  const ctxs = [];
  for (const k of ['AudioContext', 'webkitAudioContext']) {
    const C = window[k]; if (!C || C.__portal) continue;
    const W = function (...a) { const c = new C(...a); ctxs.push(c); return c; };
    W.prototype = C.prototype; W.__portal = true; window[k] = W;
  }
  let away = false;
  const hide = () => {
    if (away) return; away = true;
    for (const c of ctxs) try { if (c.state === 'running') { c.suspend(); c.__portalOff = true; } } catch (e) {}
    try { Portal.onHide && Portal.onHide(); } catch (e) {}
  };
  const show = () => {
    if (!away || document.hidden) return; away = false;
    if (!Portal.busy) for (const c of ctxs) try { if (c.__portalOff) { c.__portalOff = false; c.resume(); } } catch (e) {}
    try { Portal.onShow && Portal.onShow(); } catch (e) {}
  };
  document.addEventListener('visibilitychange', () => document.hidden ? hide() : show());
  addEventListener('blur', hide); addEventListener('focus', show);
  addEventListener('pagehide', hide);
})();

// Voile de pause commun : Portal.pauseOverlay('fr'|'en', reprise) affiche « Pause · touche pour reprendre ».
// Le toucher ou la touche qui reprend ne va pas au jeu.
Portal.pauseOverlay = (lang, onResume) => {
  let v = document.getElementById('portalPause');
  if (!v) {
    v = document.createElement('div'); v.id = 'portalPause';
    v.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:#0009;color:#fff;font:bold clamp(22px,6vw,38px) system-ui,sans-serif;text-align:center;padding:20px;text-shadow:0 2px 0 #000;touch-action:none';
    document.body.appendChild(v);
  }
  v.textContent = /^fr/i.test(lang || '') ? '⏸ Pause · touche pour reprendre' : '⏸ Paused · tap to resume';
  v.style.display = 'flex';
  const go = e => {
    if (Portal.busy || document.hidden) return;
    e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault();
    removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true);
    v.style.display = 'none'; onResume && onResume();
  };
  addEventListener('pointerdown', go, true); addEventListener('keydown', go, true);
};
