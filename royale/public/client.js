// ---------- Cochon Royale : client (affichage, commandes, réseau) ----------
'use strict';
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
const cv = $('game'), ctx = cv.getContext('2d');
const mini = $('mini'), mctx = mini.getContext('2d');
const UP_ICONS = { guns: '💣', reload: '⚡', speed: '⛵', hull: '🛡️', range: '🎯' };
const INTERP = 120; // ms de retard d'affichage pour lisser les mouvements

let W = 0, H = 0, DPR = 1, scale = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  scale = Math.max(0.55, Math.min(W, H) / 560); // assez près pour bien voir les cochons sur un téléphone
}
addEventListener('resize', resize); resize();

const store = {
  get(k, d) { try { const v = localStorage.getItem('cr_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cr_' + k, JSON.stringify(v)); } catch (e) {} },
};
// anciennes versions : pseudo et nombre de parties étaient gardés sur l'appareil, on les efface
for (const k of ['cr_name', 'cr_games']) try { localStorage.removeItem(k); } catch (e) {}
let wild = !STRICT && store.get('wild', !PORTAL);   // gore : impossible sur les portails à pub, au choix ailleurs
const BOTTLE = STRICT ? '🧪' : '🍾';   // le rhum y devient une potion

// ---------- sons (synthétisés, pas de fichiers) ----------
const Sound = window.Sound = {
  ac: null, on: store.get('sound', true), muted: false,
  init() { if (!this.ac) try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} },
  mute(m) { this.muted = m; try { this.ac && (m ? this.ac.suspend() : this.ac.resume()); } catch (e) {} },
  tone(f1, f2, dur, type, vol) {
    if (!this.on || this.muted || !this.ac) return;
    const t = this.ac.currentTime, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.ac.destination); o.start(t); o.stop(t + dur);
  },
  noise(dur, vol, f) {
    if (!this.on || this.muted || !this.ac) return;
    const n = this.ac.sampleRate * dur, b = this.ac.createBuffer(1, n, this.ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = this.ac.createBufferSource(), g = this.ac.createGain(), fl = this.ac.createBiquadFilter();
    fl.type = 'lowpass'; fl.frequency.value = f; s.buffer = b; g.gain.value = vol;
    s.connect(fl); fl.connect(g); g.connect(this.ac.destination); s.start();
  },
  boom(v) { this.noise(0.35, 0.5 * v, 700); },
  oink(v) { this.tone(700, 260, 0.18, 'sawtooth', 0.07 * v); },
  hit(v) { this.noise(0.25, 0.6 * v, 1800); this.tone(500, 120, 0.2, 'square', 0.05 * v); },
  splash(v) { this.noise(0.3, 0.15 * v, 2500); },
  pick() { this.tone(600, 1200, 0.12, 'triangle', 0.12); },
  level() { this.tone(400, 900, 0.3, 'triangle', 0.15); setTimeout(() => this.tone(600, 1300, 0.3, 'triangle', 0.15), 120); },
  sink() { this.tone(300, 40, 1.2, 'sawtooth', 0.1); this.noise(1, 0.4, 500); },
};

// ---------- état du jeu côté client ----------
const G = {
  you: 0, playing: false, phase: 'lobby', code: null, offline: false,
  roster: new Map(), snaps: [], proj: new Map(), loot: new Map(), fx: [], me: null,
  alive: 0, timer: 0, storm: [0, 0, 2000], prevStormR: 0, dead: null, follow: 0, shake: 0, inGame: false, lastWinner: null,
};
window.__G = G;

// ---------- réseau ----------
let net = null;
function connect(opts) {
  disconnect();
  G.snaps = []; G.proj.clear(); G.loot.clear(); G.fx = []; G.dead = null; G.me = null;
  const name = ($('name').value || '').trim();
  const hello = { t: 'hello', name, room: opts.code || null };
  if (opts.offline || !window.ROYALE_SERVER) return startOffline(name, opts.code);
  setNet(T('connecting'));
  let opened = false;
  const ws = new WebSocket(window.ROYALE_SERVER);
  const fallback = setTimeout(() => { if (!opened) { try { ws.close(); } catch (e) {} startOffline(name); } }, 5000);
  net = {
    ws, send(m) { if (ws.readyState === 1) ws.send(JSON.stringify(m)); },
    close() { ws.onclose = null; try { ws.close(); } catch (e) {} },
  };
  ws.onopen = () => { opened = true; clearTimeout(fallback); setNet(''); net.send(hello); };
  ws.onmessage = e => onMsg(e.data);
  ws.onclose = () => { clearTimeout(fallback); if (!opened) startOffline(name); else if (G.inGame) { setNet('⚠️'); setTimeout(() => G.inGame && connect({ code: G.code }), 1500); } };
}
// mode hors ligne : la même simulation tourne dans le navigateur, contre des bots
function startOffline(name, code) {
  disconnect();
  G.offline = true;
  let room = new Royale.Room(code ? { code } : {});
  let id = 0;
  // la partie contre les bots se fige quand on quitte l'onglet ou l'iframe
  const loop = setInterval(() => { if (!G.away) room.tick(); }, 1000 / Royale.C.TICK);
  const offlineNext = () => { room.leave(id); if (!code) room = new Royale.Room({}); id = room.join(conn, name); };
  net = {
    send(m) {
      if (m.t !== 'next') return room.input(id, m);
      // rejouer = une nouvelle manche (dans la même salle, on aurait dû attendre la fin de la manche en cours).
      // Le serveur (Render) peut mettre ~1 min à se réveiller : on le resonde, et s'il répond on repasse en ligne.
      if (code || !window.ROYALE_SERVER) return offlineNext();
      let done = false;
      const fin = online => { if (done) return; done = true; clearTimeout(tm); try { w.close(); } catch (e) {} online ? connect({}) : offlineNext(); };
      let w; try { w = new WebSocket(window.ROYALE_SERVER); w.onopen = () => fin(true); w.onerror = () => fin(false); } catch (e) { return offlineNext(); }
      const tm = setTimeout(() => fin(false), 1500);
    },
    close() { clearInterval(loop); },
  };
  const conn = { send: s => onMsg(s) };
  id = room.join(conn, name);
  setNet(T('offline'));
}
function disconnect() { if (net) net.close(); net = null; G.offline = false; }
function setNet(t) { $('net').textContent = t; }

function onMsg(data) {
  const m = JSON.parse(data);
  if (m.me !== undefined) {
    // photo de l'état
    if (m.ro) setRoster(m.ro);
    const ships = new Map();
    for (const s of m.s) ships.set(s[0], { id: s[0], x: s[1], y: s[2], a: s[3] / 100, hp: s[4], mhp: s[5], fl: s[6], lvl: s[7], k: s[8] });
    G.snaps.push({ time: performance.now(), ships, e: m.e, done: false });
    if (G.snaps.length > 30) G.snaps.shift();
    G.me = m.me; G.alive = m.al; G.timer = m.tm; G.storm = m.st;
    if (m.ph !== G.phase) {
      if (m.ph === 'play') { banner(T('go'), 1500); if (G.playing) Portal.gameplayStart(); }
      G.phase = m.ph;
    }
    if (G.storm[2] < G.prevStormR - 2 && !G.stormWarned) { G.stormWarned = true; banner(T('stormMove'), 2200); }
    if (G.storm[2] >= G.prevStormR) G.stormWarned = false;
    G.prevStormR = G.storm[2];
  } else if (m.t === 'init') {
    G.you = m.you; G.playing = m.playing; G.code = m.code; G.phase = m.ph; G.dead = null; G.follow = 0;
    setRoster(m.roster);
    G.loot.clear(); for (const l of m.loot) G.loot.set(l[0], { id: l[0], k: l[1], x: l[2], y: l[3], b: Math.random() * 6 });
    G.proj.clear(); G.snaps = [];
    $('over').classList.add('hidden');
    Portal.room(G.code, !!G.code && !G.offline);
    if (!G.playing) banner(T('joinNext'), 3000);
    else if (G.phase === 'play') Portal.gameplayStart(); // arrivée dans une manche déjà lancée
  } else if (m.t === 'dead') {
    G.dead = m; G.playing = false;
    Portal.gameplayStop();
    setTimeout(() => showOver(m), m.win ? 600 : 1300);
  } else if (m.t === 'pong') G.ping = performance.now() - m.c;
}
function setRoster(r) { for (const e of r) G.roster.set(e[0], { name: e[1], color: e[2], bot: e[3] }); }

// ---------- commandes ----------
const input = { x: 0, y: 0, f: 0, d: 0 };
const keys = {};
let mouse = null, touchStick = null, lastSent = '';
addEventListener('keydown', e => {
  if (Portal.busy) { e.preventDefault(); return; } // rien ne part pendant une pub
  keys[e.code] = 1;
  if (G.inGame && /^Digit[1-5]$/.test(e.code)) upgrade(Royale.UP_KEYS[+e.code.slice(5) - 1]);
  if (e.code === 'Space' && G.inGame) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = 0; });
cv.addEventListener('mousemove', e => { mouse = mouse || {}; mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now(); document.body.classList.add('desk'); });
cv.addEventListener('mousedown', e => { mouse = mouse || { x: e.clientX, y: e.clientY }; if (e.button === 2) mouse.d = 1; else mouse.f = 1; });
addEventListener('mouseup', e => { if (mouse) { if (e.button === 2) mouse.d = 0; else mouse.f = 0; } });
cv.addEventListener('contextmenu', e => e.preventDefault());

// joystick flottant : n'importe où sur la moitié gauche de l'écran
const stick = $('stick'), knob = stick.firstElementChild;
cv.addEventListener('touchstart', e => {
  document.body.classList.remove('desk');
  for (const t of e.changedTouches) {
    if (t.clientX < W * 0.55 && !touchStick) {
      touchStick = { id: t.identifier, x: t.clientX, y: t.clientY, dx: 0, dy: 0 };
      stick.style.display = 'block'; stick.style.left = t.clientX + 'px'; stick.style.top = t.clientY + 'px';
      knob.style.transform = '';
    } else if (t.clientX >= W * 0.55) holdFire = 1;
  }
  e.preventDefault();
}, { passive: false });
cv.addEventListener('touchmove', e => {
  for (const t of e.changedTouches) if (touchStick && t.identifier === touchStick.id) {
    let dx = t.clientX - touchStick.x, dy = t.clientY - touchStick.y;
    const l = Math.hypot(dx, dy), max = 55;
    if (l > max) { dx *= max / l; dy *= max / l; }
    touchStick.dx = dx / max; touchStick.dy = dy / max;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
  }
  e.preventDefault();
}, { passive: false });
const endTouch = e => {
  for (const t of e.changedTouches) {
    if (touchStick && t.identifier === touchStick.id) { touchStick = null; stick.style.display = 'none'; }
    else holdFire = 0;
  }
};
cv.addEventListener('touchend', endTouch); cv.addEventListener('touchcancel', endTouch);
let holdFire = 0, holdDash = 0;
const hold = (el, on, off) => {
  el.addEventListener('touchstart', e => { e.preventDefault(); on(); }, { passive: false });
  el.addEventListener('touchend', e => { e.preventDefault(); off(); });
  el.addEventListener('mousedown', on); el.addEventListener('mouseup', off); el.addEventListener('mouseleave', off);
};
hold($('fireBtn'), () => holdFire = 1, () => holdFire = 0);
hold($('dashBtn'), () => holdDash = 1, () => holdDash = 0);

function readInput() {
  let x = 0, y = 0;
  if (keys.KeyW || keys.ArrowUp || keys.KeyZ) y -= 1;
  if (keys.KeyS || keys.ArrowDown) y += 1;
  if (keys.KeyA || keys.ArrowLeft || keys.KeyQ) x -= 1;
  if (keys.KeyD || keys.ArrowRight) x += 1;
  if (x || y) { const l = Math.hypot(x, y); x /= l; y /= l; }
  else if (touchStick) { x = touchStick.dx; y = touchStick.dy; }
  else if (mouse && mouse.t) {
    // à la souris : le bateau suit le pointeur, plus il est loin plus on va vite
    const dx = mouse.x - W / 2, dy = mouse.y - H / 2, l = Math.hypot(dx, dy);
    if (l > 30) { const k = Math.min(1, l / 220); x = dx / l * k; y = dy / l * k; }
  }
  input.x = Math.round(x * 100) / 100; input.y = Math.round(y * 100) / 100;
  input.f = keys.Space || keys.KeyJ || holdFire || (mouse && mouse.f) ? 1 : 0;
  input.d = keys.ShiftLeft || keys.ShiftRight || keys.KeyK || holdDash || (mouse && mouse.d) ? 1 : 0;
}
setInterval(() => {
  if (!net || !G.inGame) return;
  readInput();
  const s = JSON.stringify(input);
  if (s !== lastSent || Math.random() < 0.1) { net.send({ t: 'i', ...input }); lastSent = s; }
}, 50);
setInterval(() => { if (net && net.ws) net.send({ t: 'ping', c: performance.now() }); }, 3000);

function upgrade(k) { if (net && G.me && G.me[2] > 0) { net.send({ t: 'up', k }); Sound.pick(); } }

// barre d'améliorations
const upsEl = $('ups');
for (const [i, k] of Royale.UP_KEYS.entries()) {
  const b = document.createElement('button');
  b.dataset.k = k;
  b.innerHTML = `<b>${UP_ICONS[k]}</b>${T('ups')[k]}<i></i>`;
  b.title = (i + 1) + '';
  b.addEventListener('click', () => upgrade(k));
  b.addEventListener('touchstart', e => { e.preventDefault(); upgrade(k); }, { passive: false });
  upsEl.appendChild(b);
}

// ---------- effets ----------
function fx(o) { if (G.fx.length < 500) G.fx.push(o); }
function burst(x, y, n, kind) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, sp = 40 + Math.random() * 220;
    const base = { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, z: 0, vz: 80 + Math.random() * 200, life: 0.6 + Math.random() * 0.8, rot: Math.random() * 6, vr: (Math.random() - .5) * 12 };
    if (kind === 'wood') fx({ ...base, t: 'plank', c: Math.random() < .5 ? '#8b5a2b' : '#a0522d', s: 4 + Math.random() * 8 });
    else if (kind === 'blood') fx({ ...base, t: 'drop', c: Math.random() < .7 ? '#b3001b' : '#6d0010', s: 2 + Math.random() * 4 });
    else if (kind === 'bacon') fx({ ...base, t: 'plank', c: Math.random() < .5 ? '#ff9eb5' : '#d9455f', s: 3 + Math.random() * 5 });
    else if (kind === 'conf') fx({ ...base, t: 'plank', c: `hsl(${Math.random() * 360},90%,60%)`, s: 3 + Math.random() * 4 });
    else if (kind === 'water') fx({ ...base, vx: base.vx * .4, vy: base.vy * .4, t: 'drop', c: '#cfefff', s: 2 + Math.random() * 3, life: 0.5 });
    else if (kind === 'gold') fx({ ...base, t: 'drop', c: '#ffd23f', s: 3 + Math.random() * 3 });
  }
}
function ring(x, y, c, r) { fx({ t: 'ring', x, y, c, r: r || 60, life: 0.5, max: 0.5 }); }
function text(x, y, s, c) { fx({ t: 'text', x, y, s, c, life: 1.2, max: 1.2 }); }
function feed(html) {
  const d = document.createElement('div'); d.innerHTML = html; $('feed').prepend(d);
  while ($('feed').children.length > 4) $('feed').lastChild.remove();
  setTimeout(() => d.remove(), 5200);
}
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
function nameOf(id) { const r = G.roster.get(id); return r ? r.name : '?'; }
function colorOf(id) { const r = G.roster.get(id); return r ? r.color : '#999'; }

let bannerT = 0;
function banner(html, ms) { $('banner').innerHTML = html; bannerT = performance.now() + ms; }

// événements de la photo, joués au moment où la photo est affichée (synchro avec les bateaux)
function playEvents(e, snap) {
  const me = cam;
  const near = (x, y) => Math.max(0, 1 - Math.hypot(x - me.x, y - me.y) / 900);
  for (const ev of e) {
    switch (ev[0]) {
      case 'f': {
        G.proj.set(ev[1], { x: ev[2], y: ev[3], vx: ev[4], vy: ev[5], life: ev[6] / 100, max: ev[6] / 100, own: ev[7], spin: Math.random() * 6 });
        const v = near(ev[2], ev[3]);
        if (v > 0) { if (Math.random() < 0.5) Sound.boom(v * 0.6); if (Math.random() < 0.3) Sound.oink(v); }
        fx({ t: 'smoke', x: ev[2], y: ev[3], s: 10, life: 0.6, max: 0.6 });
        break;
      }
      case 'h': {
        G.proj.delete(ev[1]);
        const v = near(ev[2], ev[3]);
        Sound.hit(v);
        burst(ev[2], ev[3], 8, 'wood');
        burst(ev[2], ev[3], 8, wild ? 'blood' : 'bacon');
        if (ev[4] === G.you) G.shake = Math.max(G.shake, 8);
        if (ev[1] === 0) ring(ev[2], ev[3], '#fff', 50); // éperonnage
        break;
      }
      case 's': G.proj.delete(ev[1]); burst(ev[2], ev[3], 5, 'water'); ring(ev[2], ev[3], 'rgba(255,255,255,.7)', 25); break;
      case 'k': {
        const v = snap.ships.get(ev[2]);
        if (v) {
          burst(v.x, v.y, 30, 'wood'); burst(v.x, v.y, wild ? 40 : 25, wild ? 'blood' : 'bacon'); ring(v.x, v.y, '#ffb347', 120);
          Sound.sink();
          if (Math.hypot(v.x - cam.x, v.y - cam.y) < 700) G.shake = Math.max(G.shake, 12);
        }
        const kn = ev[1] ? `<b style="color:${colorOf(ev[1])}">${esc(nameOf(ev[1]))}</b> 🐷💥 ` : '🌀 ';
        feed(kn + `<b style="color:${colorOf(ev[2])}">${esc(nameOf(ev[2]))}</b>`);
        if (ev[1] === G.you) { text(v ? v.x : cam.x, v ? v.y - 40 : cam.y, '💀 +1', '#ff5555'); Portal.happy(); }
        break;
      }
      case 'l+': G.loot.set(ev[1], { id: ev[1], k: ev[2], x: ev[3], y: ev[4], b: Math.random() * 6 }); break;
      case 'l-': {
        const l = G.loot.get(ev[1]); G.loot.delete(ev[1]);
        if (l && ev[2] === G.you) { Sound.pick(); text(l.x, l.y - 20, l.k === 'r' ? BOTTLE + ' +35' : l.k === 'g' ? '+90 XP' : '+25 XP', l.k === 'r' ? '#ff9ff3' : '#ffd23f'); burst(l.x, l.y, 10, l.k === 'g' ? 'gold' : 'water'); }
        break;
      }
      case 'u': if (ev[1] === G.you) { Sound.level(); const s = snap.ships.get(ev[1]); if (s) { ring(s.x, s.y, '#ffd23f', 90); text(s.x, s.y - 50, T('level') + ' ' + ev[2] + ' !', '#ffd23f'); } } break;
      case 'd': { const s = snap.ships.get(ev[1]); if (s) { ring(s.x, s.y, '#9be7ff', 50); burst(s.x, s.y, 8, 'water'); } break; }
      case 'end': {
        G.lastWinner = ev[1];
        if (ev[1] !== G.you) banner(`🏆 ${esc(ev[2] || '?')} ${T('winner')}`, 4000);
        const s = snap.ships.get(ev[1]); if (s) burst(s.x, s.y, 80, 'conf');
        break;
      }
    }
  }
}

// ---------- écrans ----------
function showOver(m) {
  if (!G.inGame) return;
  const o = $('over');
  $('overTitle').textContent = m.win ? T('win') : T('sunk');
  $('overTitle').style.color = m.win ? '#27ae60' : '#c0392b';
  $('overSub').textContent = m.win ? T('winSub') : (m.by ? `${T('by')} ${m.byName}` : `${T('storm2')} 🌀`);
  $('overStats').textContent = `${T('rank')} #${m.rank} ${T('of')} ${m.of} · 💀 ${m.kills} ${T('kills')} · ${T('level')} ${m.lvl}`;
  $('bonus').classList.toggle('hidden', !Portal.available());
  $('bonus').disabled = false; $('bonus').textContent = T('bonus');
  $('invite').classList.toggle('hidden', !G.code);
  $('again').classList.toggle('hidden', !!G.code); // en salle privée, on attend la manche suivante avec les copains
  o.classList.remove('hidden');
  G.follow = m.by || 0;
  if (m.win) { Sound.level(); Portal.happy(); }
  const best = store.get('best', 99);
  if (m.rank < best) store.set('best', m.rank);
}
$('again').onclick = () => {
  $('over').classList.add('hidden');
  Portal.midgame(() => { if (net) net.send({ t: 'next' }); });
};
$('watch').onclick = () => $('over').classList.add('hidden');
$('toMenu').onclick = () => { $('over').classList.add('hidden'); toMenu(); };
$('bonus').onclick = () => Portal.rewarded(() => { if (net) net.send({ t: 'bonus' }); $('bonus').textContent = T('bonusOk'); $('bonus').disabled = true; });
$('invite').onclick = async () => {
  const link = Portal.inviteLink(G.code);
  try { await navigator.clipboard.writeText(link); banner(T('copied'), 1500); } catch (e) { prompt('', link); }
};

function startGame(opts) {
  Sound.init();
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden');
  G.inGame = true;
  connect(opts);
}
function toMenu() {
  G.inGame = false; disconnect();
  Portal.gameplayStop(); Portal.room(null, false);
  $('hud').classList.add('hidden'); $('menu').classList.remove('hidden');
  refreshOnline();
}
$('play').onclick = () => startGame({});
$('train').onclick = () => startGame({ offline: true });
$('friends').onclick = () => $('friendBox').classList.toggle('hidden');
$('create').onclick = () => startGame({ code: Math.random().toString(36).slice(2, 7).toUpperCase() });
$('joinCode').onclick = () => { const c = $('code').value.trim().toUpperCase(); if (c) startGame({ code: c }); };
$('lang').textContent = LANG === 'fr' ? '🌐 EN' : '🌐 FR';
$('lang').onclick = () => setLang(LANG === 'fr' ? 'en' : 'fr');
const refreshToggles = () => { $('sound').textContent = Sound.on ? '🔊' : '🔇'; if ($('wild')) $('wild').classList.toggle('off', !wild); };
$('sound').onclick = () => { Sound.on = !Sound.on; store.set('sound', Sound.on); refreshToggles(); };
$('wild').onclick = () => { wild = !wild; store.set('wild', wild); refreshToggles(); };
refreshToggles();
if (STRICT) $('wild').remove();
applyLang();

async function refreshOnline() {
  const u = window.ROYALE_SERVER;
  if (!u) return;
  try {
    const r = await fetch(u.replace(/^ws/, 'http').replace(/\/ws$/, '/stats'));
    const j = await r.json();
    const n = Math.max(1, j.players); $('online').textContent = `🟢 ${n} ${n > 1 ? T('online') : T('online1')}`;
  } catch (e) { $('online').textContent = ''; }
}
refreshOnline();
window.onPortalReady = async () => {
  const n = await Portal.username(); if (n && !$('name').value) $('name').value = n.slice(0, 16);
  const room = Portal.inviteRoom(); if (room) startGame({ code: room });
};
// lien d'invitation hors CrazyGames : ?room=CODE
{ const r = new URLSearchParams(location.search).get('room'); if (r && PLATFORM !== 'crazygames') setTimeout(() => !G.inGame && startGame({ code: r }), 300); }

// ---------- dessin ----------
let cam = { x: 0, y: 0 }, last = performance.now(), waveT = 0;
function lerpAng(a, b, k) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; }

function interpShips(now) {
  const rt = now - INTERP;
  const S = G.snaps;
  if (!S.length) return new Map();
  for (const s of S) if (!s.done && s.time <= rt) { s.done = true; playEvents(s.e, s); }
  let a = S[0], b = S[0];
  for (let i = 0; i < S.length; i++) { if (S[i].time <= rt) a = S[i]; if (S[i].time > rt) { b = S[i]; break; } b = S[i]; }
  const k = b === a ? 1 : Math.max(0, Math.min(1, (rt - a.time) / (b.time - a.time)));
  const out = new Map();
  for (const [id, sb] of b.ships) {
    const sa = a.ships.get(id) || sb;
    out.set(id, { ...sb, x: sa.x + (sb.x - sa.x) * k, y: sa.y + (sb.y - sa.y) * k, a: lerpAng(sa.a, sb.a, k) });
  }
  return out;
}

function drawPig(x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#ff9eb5'; ctx.strokeStyle = '#8a2348'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff7aa8';
  ctx.beginPath(); ctx.moveTo(-r * .7, -r * .5); ctx.lineTo(-r * .2, -r * 1.25); ctx.lineTo(0, -r * .6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(r * .7, -r * .5); ctx.lineTo(r * .2, -r * 1.25); ctx.lineTo(0, -r * .6); ctx.fill();
  ctx.fillStyle = '#ff6f98'; ctx.beginPath(); ctx.ellipse(0, r * .25, r * .45, r * .32, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a1430'; ctx.fillRect(-r * .2, r * .17, r * .12, r * .16); ctx.fillRect(r * .08, r * .17, r * .12, r * .16);
  ctx.fillStyle = '#000'; ctx.fillRect(-r * .45, -r * .25, r * .15, r * .15); ctx.fillRect(r * .3, -r * .25, r * .15, r * .15);
  ctx.restore();
}

function drawShip(s, me) {
  const col = colorOf(s.id);
  const alive = s.fl & 1;
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a);
  if (!alive) { ctx.globalAlpha = 0.35; ctx.scale(0.8, 0.8); }
  // sillage
  if (alive) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(-26, -10); ctx.lineTo(-70, -22); ctx.lineTo(-70, 22); ctx.lineTo(-26, 10); ctx.fill(); }
  if (s.fl & 2) { ctx.fillStyle = 'rgba(155,231,255,.5)'; ctx.beginPath(); ctx.moveTo(-26, -14); ctx.lineTo(-110, -34); ctx.lineTo(-110, 34); ctx.lineTo(-26, 14); ctx.fill(); }
  // coque (style dessin plat, contours épais)
  ctx.lineWidth = 3; ctx.strokeStyle = '#2b1709';
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath(); ctx.moveTo(36, 0); ctx.quadraticCurveTo(22, -17, -26, -15); ctx.lineTo(-30, 0); ctx.lineTo(-26, 15); ctx.quadraticCurveTo(22, 17, 36, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b07a43';
  ctx.beginPath(); ctx.moveTo(28, 0); ctx.quadraticCurveTo(18, -11, -21, -10); ctx.lineTo(-21, 10); ctx.quadraticCurveTo(18, 11, 28, 0); ctx.fill();
  // canons
  const guns = 1 + (s.id === G.you && G.me ? G.me[3] : Math.min(3, Math.floor(s.lvl / 3)));
  ctx.fillStyle = '#222';
  for (let i = 0; i < guns; i++) { const off = (i - (guns - 1) / 2) * 13; ctx.fillRect(off - 3, -19, 6, 6); ctx.fillRect(off - 3, 13, 6, 6); }
  // voile (couleur du joueur)
  ctx.fillStyle = col; ctx.strokeStyle = '#2b1709';
  ctx.beginPath(); ctx.moveTo(4, -22); ctx.quadraticCurveTo(16, 0, 4, 22); ctx.lineTo(-2, 22); ctx.quadraticCurveTo(8, 0, -2, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(6, 0); ctx.rotate(Math.PI / 2); ctx.fillText('🐷', 0, 0); ctx.restore();
  ctx.fillStyle = '#4a2c12'; ctx.beginPath(); ctx.arc(1, 0, 4, 0, TAU); ctx.fill();
  ctx.restore();
  if (!alive) return;
  // nom + vie
  const w = 54, hpk = Math.max(0, s.hp / s.mhp);
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(s.x - w / 2 - 1, s.y + 34, w + 2, 7);
  ctx.fillStyle = hpk > .5 ? '#2ecc71' : hpk > .25 ? '#f1c40f' : '#e74c3c'; ctx.fillRect(s.x - w / 2, s.y + 35, w * hpk, 5);
  ctx.font = 'bold 13px Trebuchet MS, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)';
  const label = (s.lvl ? `[${s.lvl}] ` : '') + nameOf(s.id);
  ctx.strokeText(label, s.x, s.y - 34); ctx.fillStyle = me ? '#ffd23f' : '#fff'; ctx.fillText(label, s.x, s.y - 34);
  if (s.fl & 4) { ctx.font = '16px sans-serif'; ctx.fillText(BOTTLE, s.x + 34, s.y - 30); }
}

function drawLoot(l, t) {
  const bob = Math.sin(t * 3 + l.b) * 3;
  ctx.save(); ctx.translate(l.x, l.y + bob);
  ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.ellipse(0, 10 - bob, 16, 5, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#2b1709';
  if (l.k === 'x') { // caisse de cochons
    ctx.rotate(0.2 * Math.sin(t + l.b));
    ctx.fillStyle = '#c8873f'; ctx.fillRect(-11, -11, 22, 22); ctx.strokeRect(-11, -11, 22, 22);
    ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(11, 11); ctx.moveTo(11, -11); ctx.lineTo(-11, 11); ctx.stroke();
  } else if (l.k === 'r') { // tonneau de rhum
    ctx.fillStyle = '#8e44ad'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-10, -5); ctx.lineTo(10, -5); ctx.moveTo(-10, 5); ctx.lineTo(10, 5); ctx.stroke();
  } else { // cochon d'or
    ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = '#b8860b'; ctx.beginPath(); ctx.ellipse(0, 3, 5, 4, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; waveT += dt;
  if (!G.inGame) { drawIdle(dt); return; }
  const ships = interpShips(now);
  const me = ships.get(G.you);
  // caméra : son bateau, sinon celui qu'on regarde
  let target = me && (me.fl & 1) ? me : null;
  if (!target) {
    let f = ships.get(G.follow);
    if (!f || !(f.fl & 1)) { f = null; for (const s of ships.values()) if (s.fl & 1 && (!f || s.k > f.k)) f = s; if (f) G.follow = f.id; }
    target = f || me;
  }
  if (target) { cam.x += (target.x - cam.x) * Math.min(1, dt * 6); cam.y += (target.y - cam.y) * Math.min(1, dt * 6); }
  const drunk = me && (me.fl & 4);
  cv.classList.toggle('drunk', !!drunk);

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawSea(cam, now);
  G.shake *= 0.88;
  const sx = (Math.random() - .5) * G.shake, sy = (Math.random() - .5) * G.shake;
  ctx.save();
  ctx.translate(W / 2 + sx, H / 2 + sy);
  if (drunk) { ctx.rotate(Math.sin(now / 600) * 0.06); const z = 1 + Math.sin(now / 900) * 0.04; ctx.scale(z, z); }
  ctx.scale(scale, scale);
  ctx.translate(-cam.x, -cam.y);
  // bord du monde
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 6; ctx.setLineDash([30, 20]);
  ctx.beginPath(); ctx.arc(0, 0, Royale.C.WORLD, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  for (const l of G.loot.values()) drawLoot(l, now / 1000);
  for (const s of ships.values()) if (!(s.fl & 1)) drawShip(s, s.id === G.you);
  for (const s of ships.values()) if (s.fl & 1) drawShip(s, s.id === G.you);
  // cochons volants : arc de cercle (ils grossissent en montant) + ombre
  for (const [id, p] of G.proj) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; p.spin += dt * 10;
    if (p.life < -0.3) { G.proj.delete(id); continue; }
    const k = 1 - Math.max(0, p.life) / p.max, z = Math.sin(Math.PI * k);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 7, 4, 0, 0, TAU); ctx.fill();
    drawPig(p.x, p.y - z * 30, 8 + z * 5, p.spin);
  }
  drawFx(dt);
  drawStorm(now);
  ctx.restore();
  hud(now, ships, me);
}

function drawIdle(dt) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  cam.x += dt * 30; cam.y += dt * 12;
  drawSea(cam, performance.now());
}

function drawSea(c, now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0e5a85'); g.addColorStop(1, '#0a3f60');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // vagues stylisées qui défilent avec la caméra
  const step = 90 * scale;
  const ox = (-c.x * scale) % step, oy = (-c.y * scale) % step;
  ctx.strokeStyle = 'rgba(255,255,255,.09)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = oy - step; y < H + step; y += step) for (let x = ox - step; x < W + step; x += step) {
    const jx = x + ((Math.floor((y - oy) / step) & 1) ? step / 2 : 0) + Math.sin(now / 700 + y) * 4;
    ctx.moveTo(jx - 12 * scale, y); ctx.quadraticCurveTo(jx, y - 8 * scale, jx + 12 * scale, y);
  }
  ctx.stroke();
}

function drawStorm(now) {
  const [x, y, r] = G.storm;
  if (r > Royale.C.WORLD * 1.5) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(cam.x - 5000, cam.y - 5000, 10000, 10000);
  ctx.arc(x, y, Math.max(1, r), 0, TAU, true);
  ctx.fillStyle = 'rgba(70,10,90,.42)'; ctx.fill('evenodd');
  ctx.strokeStyle = 'rgba(200,120,255,.9)'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), 0, TAU); ctx.stroke();
  // éclairs dans la tempête
  if (Math.random() < 0.02) {
    const a = Math.random() * TAU, d = r + 100 + Math.random() * 400;
    fx({ t: 'bolt', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, life: 0.2, max: 0.2 });
  }
  ctx.restore();
}

function drawFx(dt) {
  const keep = [];
  for (const f of G.fx) {
    f.life -= dt;
    if (f.life <= 0) continue;
    keep.push(f);
    if (f.t === 'plank' || f.t === 'drop') {
      f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.96; f.vy *= 0.96;
      f.z = Math.max(0, f.z + f.vz * dt); f.vz -= 500 * dt; f.rot += f.vr * dt;
      ctx.save(); ctx.translate(f.x, f.y - f.z); ctx.rotate(f.rot); ctx.fillStyle = f.c; ctx.globalAlpha = Math.min(1, f.life * 2);
      if (f.t === 'plank') ctx.fillRect(-f.s, -f.s / 3, f.s * 2, f.s / 1.5); else { ctx.beginPath(); ctx.arc(0, 0, f.s, 0, TAU); ctx.fill(); }
      ctx.restore();
    } else if (f.t === 'ring') {
      const k = 1 - f.life / f.max;
      ctx.strokeStyle = f.c; ctx.globalAlpha = 1 - k; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k + 5, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (f.t === 'smoke') {
      const k = 1 - f.life / f.max;
      ctx.fillStyle = `rgba(230,230,230,${0.6 * (1 - k)})`; ctx.beginPath(); ctx.arc(f.x, f.y, f.s + k * 20, 0, TAU); ctx.fill();
    } else if (f.t === 'text') {
      const k = 1 - f.life / f.max;
      ctx.font = 'bold 22px Trebuchet MS, sans-serif'; ctx.textAlign = 'center'; ctx.globalAlpha = 1 - k * k;
      ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(f.s, f.x, f.y - k * 50); ctx.fillStyle = f.c; ctx.fillText(f.s, f.x, f.y - k * 50);
      ctx.globalAlpha = 1;
    } else if (f.t === 'bolt') {
      ctx.strokeStyle = '#f5e6ff'; ctx.lineWidth = 3; ctx.beginPath(); let bx = f.x, by = f.y - 200; ctx.moveTo(bx, by);
      for (let i = 0; i < 6; i++) { bx += (Math.random() - .5) * 40; by += 35; ctx.lineTo(bx, by); } ctx.stroke();
    }
  }
  G.fx = keep;
}

let hudT = 0;
function hud(now, ships, me) {
  if (now - hudT < 100) return; // l'interface n'a pas besoin de 60 images/s
  hudT = now;
  $('alive').textContent = `⚓ ${G.alive} ${T('alive')}`;
  $('kills').textContent = `💀 ${me ? me.k : 0}`;
  if (G.ping && !G.offline) $('net').textContent = Math.round(G.ping) + ' ms';
  // améliorations
  const m = G.me;
  for (const b of upsEl.children) {
    const k = b.dataset.k, i = Royale.UP_KEYS.indexOf(k), lv = m ? m[3 + i] : 0, max = Royale.UPS[k];
    b.querySelector('i').textContent = '●'.repeat(lv) + '○'.repeat(max - lv);
    b.classList.toggle('can', !!(m && m[2] > 0 && lv < max));
    b.classList.toggle('max', lv >= max);
  }
  $('xpfill').style.width = m ? (100 * m[0] / m[1]) + '%' : '0';
  $('lvl').textContent = me ? `${T('level')} ${me.lvl}` + (m && m[2] > 0 ? ` · ${T('choose')} (+${m[2]})` : '') : '';
  $('dashBtn').classList.toggle('cd', !!(m && m[8] > 0));
  // bandeau d'état
  if (now > bannerT) {
    let b = '';
    if (G.phase === 'lobby') b = (G.code ? `${T('room')} ${G.code}<small>${T('waiting')}</small>` : '') + `<div>${T('start')} ${G.timer}</div>` + (G.code ? `<button onclick="net&&net.send({t:'start'})">${T('startNow')}</button>` : '');
    else if (G.phase === 'end') b = `<small>${T('next')} ${G.timer}</small>`;
    else if (!G.playing && !(me && me.fl & 1)) b = `<small>${T('spect')} ${esc(nameOf(G.follow))}</small>`;
    $('banner').innerHTML = b;
  }
  drawMini(ships, me);
}

function drawMini(ships, me) {
  const s = 120 / (Royale.C.WORLD * 2.1);
  mctx.clearRect(0, 0, 120, 120);
  mctx.save(); mctx.translate(60, 60); mctx.scale(s, s);
  const [x, y, r] = G.storm;
  mctx.beginPath(); mctx.rect(-3000, -3000, 6000, 6000); mctx.arc(x, y, Math.max(1, r), 0, TAU, true);
  mctx.fillStyle = 'rgba(150,40,200,.45)'; mctx.fill('evenodd');
  mctx.strokeStyle = '#d6a2ff'; mctx.lineWidth = 30; mctx.beginPath(); mctx.arc(x, y, Math.max(1, r), 0, TAU); mctx.stroke();
  for (const sh of ships.values()) {
    if (!(sh.fl & 1)) continue;
    const mine = sh.id === G.you;
    mctx.fillStyle = mine ? '#ffd23f' : colorOf(sh.id);
    mctx.beginPath(); mctx.arc(sh.x, sh.y, mine ? 90 : 55, 0, TAU); mctx.fill();
  }
  mctx.restore();
}

requestAnimationFrame(frame);

// Onglet caché ou iframe du portail qui perd le focus : son coupé ; contre les bots, la partie se fige
G.away = false;
function away(on) {
  if (on === G.away) return; G.away = on;
  for (const k in keys) keys[k] = 0;
  try { if (Sound.ac) on ? Sound.ac.suspend() : (!Sound.muted && !Portal.busy && Sound.ac.resume()); } catch (e) {}
}
document.addEventListener('visibilitychange', () => away(document.hidden));
addEventListener('blur', () => away(true)); addEventListener('focus', () => away(false));
addEventListener('pagehide', () => away(true));
