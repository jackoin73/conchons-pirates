// GameMonetize : https://github.com/MonetizeGame/GameMonetize.com-SDK
// Chargé après portal.js. window.GM_GAME_ID est écrit par outils/boutiques.js.
// La partie reprend toujours, même si le SDK est bloqué ou s'il n'y a pas de pub.
'use strict';
(() => {
  let started = null, ended = null;               // pub entre deux parties en cours
  const mute = m => { try { Portal.onMute && Portal.onMute(m); } catch (e) {} };
  const api = () => (typeof sdk !== 'undefined' && sdk ? sdk : null);
  const pret = Portal.init;                      // portal.js : libère le bouton Jouer à la fin du chargement
  Portal.init = async function () {
    await new Promise(res => {
      const t = setTimeout(res, 4000);
      window.SDK_OPTIONS = {
        gameId: window.GM_GAME_ID,
        onEvent: e => {
          if (e.name === 'SDK_READY') { clearTimeout(t); res(); }
          if (e.name === 'SDK_GAME_PAUSE') { Portal.busy = true; mute(true); started && started(); }
          if (e.name === 'SDK_GAME_START') { Portal.busy = false; mute(false); ended && ended(); }
        },
      };
      const s = document.createElement('script');
      s.id = 'gamemonetize-sdk'; s.src = 'https://api.gamemonetize.com/sdk.js';
      s.onerror = () => { clearTimeout(t); res(); };
      document.head.append(s);
    });
    await pret.call(this); this.kind = 'gm';
  };
  Portal._ad = function (type, done) {
    if (this.busy) { done(false); return; }
    const S = api();
    if (type === 'rewarded') {
      if (!S || typeof S.showRewarded !== 'function') { done(false); return; }
      this.busy = true;
      const end = ok => { this.busy = false; mute(false); done(ok); };
      try { S.showRewarded().then(r => end(!!(r && r.rewarded)), () => end(false)); } catch (e) { end(false); }
      return;
    }
    if (!S || typeof S.showBanner !== 'function') { done(true); return; }
    this.busy = true;
    const end = () => { clearTimeout(t); started = ended = null; this.busy = false; mute(false); done(true); };
    const t = setTimeout(end, 3000);              // aucune pub n'a démarré : on continue
    started = () => clearTimeout(t); ended = end;
    try { S.showBanner(); } catch (e) { end(); }
  };
})();
