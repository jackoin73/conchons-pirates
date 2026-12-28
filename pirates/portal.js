// ---------- Portails de jeux : CrazyGames, Poki, GameDistribution, itch.io ----------
// La plateforme est fixée par le build (window.CP_PLATFORM, voir tools/build.sh).
// Sans build spécial (GitHub Pages), aucun SDK n'est chargé : pas de pub et aucune requête vers un autre site.
// Sur un portail, le jeu démarre en version tout public (PEGI 12) : pas de gore, pas de joints,
// pas de mode GAB. Sur les portails à pub (STRICT), ce contenu et les codes secrets n'existent pas du tout.
// Sur itch.io, le « contenu déjanté » reste activable via le code secret DEJANTE.
const PLATFORM = window.CP_PLATFORM || (/crazygames/i.test(location.hostname + ' ' + document.referrer) ? 'crazygames' : 'web');
const PORTAL = PLATFORM !== 'web' || /[?&]portal=1/.test(location.search);
const STRICT = ['crazygames', 'poki', 'gd'].includes(PLATFORM);
// Lien de dons, affiché uniquement sur la version web (les portails interdisent les liens externes)
const DONATE_URL = '';

const Ads = {
  kind: 'none', sdk: null, env: 'none', ready: false, busy: false, gdReward: false, cloud: null,
  async init() {
    try {
      if (window.PokiSDK) {
        this.kind = 'poki';
        try { await PokiSDK.init(); } catch (e) { /* le jeu tourne quand même */ }
        this.ready = true;
        try { PokiSDK.gameLoadingFinished(); } catch (e) {}
      } else if (PLATFORM === 'gd') {
        this.kind = 'gd';
        window.__gdEvent = ev => {
          if (ev.name === 'SDK_READY') { this.ready = true; if (typeof refreshAdButtons === 'function') refreshAdButtons(); }
          if (ev.name === 'SDK_GAME_PAUSE') this.mute(true);
          if (ev.name === 'SDK_GAME_START') this.mute(false);
          if (ev.name === 'SDK_REWARDED_WATCH_COMPLETE') this.gdReward = true;
        };
        if (window.gdsdk) this.ready = true;
      } else if (window.CrazyGames && window.CrazyGames.SDK) {
        const S = window.CrazyGames.SDK;
        await S.init();
        this.kind = 'crazygames'; this.sdk = S; this.env = S.environment;
        this.ready = this.env === 'crazygames' || this.env === 'local';
        if (this.ready && S.data) useCloudSave(S.data);
      }
    } catch (e) { this.ready = false; }
    if (typeof refreshAdButtons === 'function') refreshAdButtons();
  },
  available() { return this.ready && !this.busy; },
  gameplayStart() {
    if (!this.ready) return;
    try { if (this.kind === 'crazygames') this.sdk.game.gameplayStart(); else if (this.kind === 'poki') PokiSDK.gameplayStart(); } catch (e) {}
  },
  gameplayStop() {
    if (!this.ready) return;
    try { if (this.kind === 'crazygames') this.sdk.game.gameplayStop(); else if (this.kind === 'poki') PokiSDK.gameplayStop(); } catch (e) {}
  },
  happy() { try { if (this.ready && this.kind === 'crazygames' && this.sdk.game.happytime) this.sdk.game.happytime(); } catch (e) {} },
  mute(on) {
    try { if (typeof Sound !== 'undefined' && Sound.ac) on ? Sound.ac.suspend() : Sound.ac.resume(); } catch (e) {}
  },
  // Récompense UNIQUEMENT si la pub est vue jusqu'au bout
  request(type, onDone, onFail) {
    if (!this.available()) { onFail && onFail({ code: 'unavailable' }); return; }
    this.busy = true;
    document.body.classList.add('inad');
    let closed = false;
    const end = () => { if (closed) return false; closed = true; this.busy = false; this.mute(false); document.body.classList.remove('inad'); return true; };
    const ok = () => { if (end() && onDone) onDone(); };
    const ko = e => { if (end() && onFail) onFail(e || {}); };
    try {
      if (this.kind === 'crazygames') {
        this.sdk.ad.requestAd(type, { adStarted: () => this.mute(true), adFinished: ok, adError: ko });
      } else if (this.kind === 'poki') {
        if (type === 'rewarded') PokiSDK.rewardedBreak({ size: 'medium', onStart: () => this.mute(true) }).then(s => s ? ok() : ko({ code: 'skipped' }), ko);
        else PokiSDK.commercialBreak(() => this.mute(true)).then(ok, ok);
      } else if (this.kind === 'gd') {
        this.gdReward = false;
        const p = type === 'rewarded' ? gdsdk.showAd('rewarded') : gdsdk.showAd();
        Promise.resolve(p).then(() => (type !== 'rewarded' || this.gdReward) ? ok() : ko({ code: 'skipped' }), ko);
      } else ko({ code: 'none' });
    } catch (e) { ko({ code: 'other' }); }
  },
  rewarded(onReward, onFail) { this.request('rewarded', onReward, onFail); },
  midgame(next) { if (!this.available()) { next(); return; } this.request('midgame', next, next); },
};
if (window.CrazyGames || window.PokiSDK || window.gdsdk) Ads.init();
else window.addEventListener('load', () => Ads.init());
// contenu déjanté (gore, joints, mode GAB) : activé par défaut hors portail
function isWild() { if (STRICT) return false; try { const v = localStorage.getItem('cp_wild'); return v === null ? !PORTAL : JSON.parse(v); } catch (e) { return !PORTAL; } }
