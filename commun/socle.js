// Socle commun à tous les jeux : sauvegarde, langue, pause automatique, retour au menu des jeux, défi à un copain.
// À charger en premier dans la page d'un jeu : <script src="../commun/socle.js"></script>
// Rien n'est envoyé nulle part : tout reste sur l'appareil du joueur.
'use strict';
const Socle = {
  onHide: null, onShow: null,   // le jeu y met sa fonction de pause (onglet caché, téléphone verrouillé…)
  // Les jeux font « await Socle.init() » avant de démarrer : leur code a ainsi fini de se charger.
  async init() {},
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  lang() { return navigator.language || 'fr'; },
  fr() { return (document.documentElement.lang || this.lang()).toLowerCase().startsWith('fr'); },
  hub() { location.href = '../'; },   // le menu de choix des jeux
  // Le jeu appelle start() quand une partie commence ou reprend, stop() quand elle s'arrête.
  playing: false,
  start() {
    if (this.playing) return; this.playing = true;
    // « Joués récemment » du menu : juste le nom du dossier et l'heure, sur cet appareil
    try {
      const d = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop(), r = JSON.parse(this.get('hub_recents') || '{}');
      r[d] = Date.now(); this.set('hub_recents', JSON.stringify(r));
    } catch (e) {}
  },
  stop() { this.playing = false; },
};

// ---------- Onglet caché ou fenêtre quittée : le son se coupe et le jeu est prévenu par Socle.onHide ----------
(() => {
  // On garde la liste des AudioContext créés par le jeu pour pouvoir les couper tous
  const ctxs = [];
  for (const k of ['AudioContext', 'webkitAudioContext']) {
    const C = window[k]; if (!C || C.__socle) continue;
    const W = function (...a) { const c = new C(...a); ctxs.push(c); return c; };
    W.prototype = C.prototype; W.__socle = true; window[k] = W;
  }
  let away = false;
  const hide = () => {
    if (away) return; away = true;
    for (const c of ctxs) try { if (c.state === 'running') { c.suspend(); c.__off = true; } } catch (e) {}
    try { Socle.onHide && Socle.onHide(); } catch (e) {}
  };
  const show = () => {
    if (!away || document.hidden) return; away = false;
    for (const c of ctxs) try { if (c.__off) { c.__off = false; c.resume(); } } catch (e) {}
    try { Socle.onShow && Socle.onShow(); } catch (e) {}
  };
  document.addEventListener('visibilitychange', () => document.hidden ? hide() : show());
  addEventListener('blur', hide); addEventListener('focus', show);
  addEventListener('pagehide', hide); addEventListener('pageshow', show);
})();

// Voile de pause commun : Socle.pauseOverlay('fr'|'en', reprise) affiche « Pause · touche pour reprendre » et le retour au menu.
// Le toucher ou la touche qui reprend ne va pas au jeu.
Socle.pauseOverlay = (lang, onResume) => {
  const fr = /^fr/i.test(lang || '');
  let v = document.getElementById('socPause');
  if (!v) {
    v = document.createElement('div'); v.id = 'socPause';
    v.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;gap:28px;align-items:center;justify-content:center;background:#0009;color:#fff;font:bold clamp(22px,6vw,38px) system-ui,sans-serif;text-align:center;padding:20px;text-shadow:0 2px 0 #000;touch-action:none';
    const t = document.createElement('span'), b = document.createElement('button');
    b.style.cssText = 'font:bold 18px system-ui,sans-serif;padding:12px 20px;border:0;border-radius:16px;background:#fff;color:#2a1a10;cursor:pointer';
    b.onclick = Socle.hub; v.append(t, b); document.body.appendChild(v);
  }
  v.firstChild.textContent = fr ? '⏸ Pause · touche pour reprendre' : '⏸ Paused · tap to resume';
  v.lastChild.textContent = fr ? '🏠 Tous les jeux' : '🏠 All games';
  v.style.display = 'flex';
  const go = e => {
    if (document.hidden || e.target === v.lastChild) return;
    e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault();
    removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true);
    v.style.display = 'none'; onResume && onResume();
  };
  addEventListener('pointerdown', go, true); addEventListener('keydown', go, true);
};

// ---------- Fin de partie et écran de pause : « Tous les jeux » et « Défier un copain » ----------
addEventListener('load', () => {
  const link = (box, id, fn) => {
    const b = document.createElement('button'); b.id = id; b.className = 'link'; b.type = 'button';
    b.addEventListener('click', e => { e.stopPropagation(); fn(b); }); box.append(b); return b;
  };
  const labels = [], relabel = () => { for (const [b, f, e] of labels) b.textContent = Socle.fr() ? f : e; };
  const res = document.getElementById('result'), pause = document.getElementById('pause');
  if (pause) labels.push([link(pause, 'pHub', Socle.hub), '🏠 Tous les jeux', '🏠 All games']);
  if (res) {
    const row = document.createElement('div'); row.className = 'row'; res.append(row);
    labels.push([link(row, 'rHub', Socle.hub), '🏠 Tous les jeux', '🏠 All games']);
    labels.push([link(row, 'rDefi', async b => {
      const sc = res.querySelector('.bigdist'), s = sc ? sc.textContent.trim() : '', n = document.title, url = location.origin + location.pathname;
      const text = Socle.fr() ? `${s ? `J'ai fait ${s} à ${n}` : `Je joue à ${n}`}. Tu fais mieux ?` : `${s ? `I got ${s} in ${n}` : `I'm playing ${n}`}. Can you beat me?`;
      // le téléphone ouvre son propre menu de partage, sinon le lien est copié
      if (navigator.share) { try { await navigator.share({ title: n, text, url }); return; } catch (err) { if (err.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(text + ' ' + url); b.textContent = Socle.fr() ? '✅ Lien copié' : '✅ Link copied'; setTimeout(relabel, 1800); } catch (err) {}
    }), '📣 Défier un copain', '📣 Challenge a friend']);
  }
  // jeux qui ont leur propre voile de pause : le bouton se pose par-dessus
  if (document.getElementById('pauseOv')) {
    const st = document.createElement('style');
    st.textContent = '#ovHub{display:none;position:fixed;left:50%;top:66%;transform:translateX(-50%);z-index:9;background:#fff;color:#2a1a10}#pauseOv:not(.hide)~#ovHub{display:block}';
    document.head.append(st); const b = link(document.body, 'ovHub', Socle.hub); b.className = ''; labels.push([b, '🏠 Tous les jeux', '🏠 All games']);
  }
  relabel();
  new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
});
