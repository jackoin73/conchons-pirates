// ---------- Portails : CrazyGames, Poki, GameDistribution ----------
// Pubs (entre deux manches + récompensées), pseudo CrazyGames, liens d'invitation.
// Le build d'un portail fixe window.CP_PLATFORM et charge son SDK (voir tools/build.sh).
// Sinon : version web, sans aucun SDK ni pub.
const PLATFORM = window.CP_PLATFORM || (/crazygames/i.test(location.hostname + ' ' + document.referrer) ? 'crazygames' : 'web');
const PORTAL = PLATFORM !== 'web';
// portails à pub (PEGI 12) : ni sang ni alcool, et aucun bouton pour les remettre
const STRICT = ['crazygames', 'poki', 'gd'].includes(PLATFORM);

const Portal = {
  kind: 'none', sdk: null, ready: false, busy: false, gdReward: false, lastMid: 0,
  async init() {
    try {
      if (window.PokiSDK) {
        this.kind = 'poki';
        try { await PokiSDK.init(); } catch (e) {}
        this.ready = true;
        try { PokiSDK.gameLoadingFinished(); } catch (e) {}
      } else if (PLATFORM === 'gd') {
        this.kind = 'gd';
        window.__gdEvent = ev => {
          if (ev.name === 'SDK_READY') this.ready = true;
          if (ev.name === 'SDK_REWARDED_WATCH_COMPLETE') this.gdReward = true;
        };
        if (window.gdsdk) this.ready = true;
      } else if (window.CrazyGames && window.CrazyGames.SDK) {
        const S = window.CrazyGames.SDK;
        await S.init();
        this.kind = 'crazygames'; this.sdk = S;
        this.ready = S.environment === 'crazygames' || S.environment === 'local';
      }
    } catch (e) { this.ready = false; }
    if (window.onPortalReady) window.onPortalReady();
  },
  // pseudo du joueur connecté sur CrazyGames (obligatoire pour les jeux multijoueurs là-bas)
  async username() {
    try { if (this.kind === 'crazygames' && this.sdk.user) { const u = await this.sdk.user.getUser(); return u && u.username; } } catch (e) {}
    return null;
  },
  // code de salle passé dans le lien d'invitation
  inviteRoom() {
    try { if (this.kind === 'crazygames') return this.sdk.game.getInviteParam('room'); } catch (e) {}
    return new URLSearchParams(location.search).get('room');
  },
  inviteLink(code) {
    try { if (this.kind === 'crazygames') return this.sdk.game.inviteLink({ room: code }); } catch (e) {}
    const u = new URL(location.href); u.searchParams.set('room', code); return u.toString();
  },
  // statut de salle pour les amis CrazyGames (« Online with friends »)
  room(code, joinable) {
    try { if (this.kind === 'crazygames' && this.sdk.game.updateRoom) this.sdk.game.updateRoom({ room: code || '', isJoinable: !!joinable, inviteParams: code ? { room: code } : {} }); } catch (e) {}
  },
  gameplayStart() { try { if (!this.ready) return; if (this.kind === 'crazygames') this.sdk.game.gameplayStart(); else if (this.kind === 'poki') PokiSDK.gameplayStart(); } catch (e) {} },
  gameplayStop() { try { if (!this.ready) return; if (this.kind === 'crazygames') this.sdk.game.gameplayStop(); else if (this.kind === 'poki') PokiSDK.gameplayStop(); } catch (e) {} },
  happy() { try { if (this.ready && this.kind === 'crazygames') this.sdk.game.happytime(); } catch (e) {} },
  available() { return this.ready && !this.busy; },
  request(type, onDone, onFail) {
    if (!this.available()) { onFail && onFail(); return; }
    this.busy = true;
    let closed = false;
    const end = () => { if (closed) return false; closed = true; this.busy = false; if (window.Sound) Sound.mute(false); return true; };
    const ok = () => { if (end() && onDone) onDone(); };
    const ko = () => { if (end() && onFail) onFail(); };
    try {
      if (this.kind === 'crazygames') this.sdk.ad.requestAd(type, { adStarted: () => window.Sound && Sound.mute(true), adFinished: ok, adError: ko });
      else if (this.kind === 'poki') {
        if (type === 'rewarded') PokiSDK.rewardedBreak({ onStart: () => window.Sound && Sound.mute(true) }).then(s => s ? ok() : ko(), ko);
        else PokiSDK.commercialBreak(() => window.Sound && Sound.mute(true)).then(ok, ok);
      } else if (this.kind === 'gd') {
        this.gdReward = false;
        Promise.resolve(type === 'rewarded' ? gdsdk.showAd('rewarded') : gdsdk.showAd()).then(() => (type !== 'rewarded' || this.gdReward) ? ok() : ko(), ko);
      } else ko();
    } catch (e) { ko(); }
  },
  rewarded(onReward, onFail) { this.request('rewarded', onReward, onFail); },
  // pub entre deux parties, au plus une toutes les 2 minutes
  midgame(next) {
    if (!this.available() || Date.now() - this.lastMid < 120000) { next(); return; }
    this.lastMid = Date.now();
    this.request('midgame', next, next);
  },
};
// au chargement complet : client.js doit déjà être là, sinon le pseudo et le lien d'invitation se perdent
window.addEventListener('load', () => Portal.init());
