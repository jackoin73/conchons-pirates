// GamePix : https://partners.gamepix.com/sdk/doc/javascript (SDK v3)
// Chargé après portal.js. Le SDK est chargé avant tout le reste (il synchronise lui-même localStorage).
// La partie reprend toujours, même si le SDK est bloqué ou s'il n'y a pas de pub.
'use strict';
(() => {
  const S = window.GamePix || null;
  let started = null, launched = false;          // pub entre deux parties en cours ; début de la 1re partie signalé
  const essaie = f => { try { return f(); } catch (e) {} };
  const mute = m => essaie(() => Portal.onMute && Portal.onMute(m));
  const pret = Portal.init;                      // portal.js : libère le bouton Jouer à la fin du chargement
  Portal.init = async function () {
    await pret.call(this); this.kind = 'gamepix';
    if (!S) return;
    essaie(() => S.lifecycle.loading(50));
    essaie(() => S.events.on('pause', () => { mute(true); if (Portal.busy) started && started(); else essaie(() => Portal.onHide && Portal.onHide()); }));
    essaie(() => S.events.on('resume', () => { if (!Portal.busy) mute(false); }));
  };
  Portal.loaded = () => { if (S) essaie(() => { S.lifecycle.loading(100); const p = S.lifecycle.loaded(); p && p.catch && p.catch(() => {}); }); };
  Portal.gameplayStart = function () {
    this.playing = true;
    if (S && !launched) { launched = true; essaie(() => S.lifecycle.gameStart()); }
  };
  Portal.gameplayStop = function () { this.playing = false; };
  Portal.lang = () => (S && essaie(() => S.lang())) || navigator.language || 'en';
  Portal._ad = function (type, done) {
    if (this.busy) { done(false); return; }
    const rew = type === 'rewarded';
    if (!S || !S.ads) { done(!rew); return; }
    this.busy = true;
    let fini = false;
    const end = ok => { if (fini) return; fini = true; clearTimeout(t); started = null; this.busy = false; mute(false); done(rew ? ok : true); };
    const t = setTimeout(() => end(false), rew ? 120000 : 5000);   // aucune réponse : on rend la main au joueur
    if (!rew) started = () => clearTimeout(t);
    try { (rew ? S.ads.reward() : S.ads.interstitial()).then(r => end(!!(r && r.success)), () => end(false)); } catch (e) { end(false); }
  };
})();
