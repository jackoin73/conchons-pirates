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
    // zip de portail mais SDK absent ou en panne : ni fausse pub, ni liens vers le site
    if (this.kind === 'none' && window.PORTAL_ZIP) this.kind = 'off';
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
      } else if (this.kind === 'off') end(type !== 'rewarded');
      else if (type === 'rewarded') {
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
