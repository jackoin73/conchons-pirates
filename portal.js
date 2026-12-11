// ---------- Portails de jeux (CrazyGames) : pubs récompensées et version tout public ----------
// Sur CrazyGames, le jeu démarre en version tout public (PEGI 12) : pas de gore, pas de joints,
// pas de mode GAB. Le « contenu déjanté » reste activable via un code secret.
const PORTAL = /(^|\.)crazygames\.|crazygames\.com/i.test(location.hostname + ' ' + document.referrer) || /[?&]portal=1/.test(location.search);

const Ads = {
  sdk: null, env: 'none', ready: false, busy: false,
  async init() {
    const S = window.CrazyGames && window.CrazyGames.SDK;
    if (!S) return;
    try {
      await S.init();
      this.sdk = S; this.env = S.environment;
      this.ready = this.env === 'crazygames' || this.env === 'local';
    } catch (e) { this.ready = false; }
    if (typeof refreshAdButtons === 'function') refreshAdButtons();
  },
  available() { return this.ready && !this.busy; },
  call(fn) { if (!this.ready) return; try { fn(this.sdk); } catch (e) {} },
  gameplayStart() { this.call(s => s.game.gameplayStart()); },
  gameplayStop() { this.call(s => s.game.gameplayStop()); },
  happy() { this.call(s => s.game.happytime && s.game.happytime()); },
  mute(on) {
    try {
      if (typeof Sound !== 'undefined' && Sound.ac) on ? Sound.ac.suspend() : Sound.ac.resume();
    } catch (e) {}
  },
  // Récompense UNIQUEMENT si la pub est vue jusqu'au bout (adFinished)
  request(type, onDone, onFail) {
    if (!this.available()) { onFail && onFail({ code: 'unavailable' }); return; }
    this.busy = true;
    document.body.classList.add('inad');
    const end = () => { this.busy = false; this.mute(false); document.body.classList.remove('inad'); };
    try {
      this.sdk.ad.requestAd(type, {
        adStarted: () => this.mute(true),
        adFinished: () => { end(); onDone && onDone(); },
        adError: e => { end(); onFail && onFail(e || {}); },
      });
    } catch (e) { end(); onFail && onFail({ code: 'other' }); }
  },
  rewarded(onReward, onFail) { this.request('rewarded', onReward, onFail); },
  midgame(next) { if (!this.available()) { next(); return; } this.request('midgame', next, next); },
};
if (window.CrazyGames) Ads.init();
else window.addEventListener('load', () => Ads.init());
// contenu déjanté (gore, joints, mode GAB) : activé par défaut hors portail
function isWild() { try { const v = localStorage.getItem('cp_wild'); return v === null ? !PORTAL : JSON.parse(v); } catch (e) { return !PORTAL; } }
