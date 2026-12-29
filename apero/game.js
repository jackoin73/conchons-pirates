// Apéro Cochon : jeu d'apéro entre amis sur un seul téléphone. Cartes + mini-jeux (bombe à se passer, duel de réflexes, roue).
'use strict';
(() => {
const $ = s => document.querySelector(s);
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Textes ----------
const TXT = {
  fr: {
    title: ['Apéro', 'Cochon'],
    paused: '⏸ Pause · touche pour reprendre',
    sub: 'Le jeu d’apéro sur un seul téléphone. Ajoute les joueurs et fais tourner !', ph: 'Prénom du joueur', go: 'C’EST PARTI !', need: 'Il faut au moins 2 joueurs',
    modeA: '🍺 Avec alcool', modeB: '🥤 Sans alcool', next: 'Suivant', home: 'Quitter la partie ? Touche encore ✕', more: '🐷 Autres jeux de cochons', moreT: 'Jeux de cochons', back: 'Retour', demo: 'Publicité (démo)',
    modo: 'Pour adultes. L’abus d’alcool est dangereux pour la santé : bois avec modération, alterne avec de l’eau, et personne ne prend le volant. Personne n’est obligé de boire : une gorgée peut toujours se remplacer par un gage.',
    sip: (n, soft) => `${n} gorgée${n > 1 ? 's' : ''}${soft ? ' de soda' : ''}`,
    T: { jamais: 'Je n’ai jamais', qui: 'Qui pourrait…', action: 'Action', regle: 'Nouvelle règle', duel: 'Duel', tous: 'Tout le monde', eau: 'Pause eau', bombe: 'Bombe cochon', reflexe: 'Duel de réflexes', roue: 'Roue du cochon' },
    jamaisEnd: 'Ceux qui l’ont déjà fait boivent {1}.', quiEnd: 'À 3, tout le monde pointe quelqu’un. Le plus désigné boit {2}.',
    rule: r => `Règle en cours : ${r}`,
    eau: 'Tout le monde boit un grand verre d’eau. Ton foie te dit merci 💧',
    bombe: c => `Catégorie : <b>${c}</b><br>Dis un mot de la catégorie, puis passe le téléphone à ton voisin. Quand la bombe explose, celui qui la tient boit {3} !`,
    bombeGo: 'Allumer la mèche 💣', bombePass: 'PASSE !', boom: 'BOUM ! Celui qui tient le téléphone boit {3} !',
    reflexe: (a, b) => `<b>${a}</b> contre <b>${b}</b> : chacun pose un doigt de son côté. Tapez dès que le cochon apparaît, pas avant ! Le perdant boit {2}.`,
    rxWait: 'Attends…', rxGo: '🐷 TAPE !', rxEarly: 'Trop tôt !', rxWin: 'Gagné !', rxReady: 'Prêts ? Tapez tous les deux pour lancer',
    roue: a => `<b>${a}</b> fait tourner la roue du cochon !`, roueGo: 'Tourner la roue 🎡',
    wheel: ['Bois {1}', 'Bois {2}', 'Distribue {2}', 'Tout le monde boit', 'Ton voisin de gauche boit', 'Joker : rien !', 'Bois {3}', 'Choisis un partenaire de boisson'],
    cats: ['Marques de bière', 'Cocktails', 'Fromages', 'Mots qui riment avec « cochon »', 'Excuses pour rentrer tard', 'Choses qu’on trouve dans un bar', 'Chanteurs français', 'Insultes de pirate', 'Animaux de la ferme', 'Plats qui font roter', 'Prénoms en M', 'Choses qui collent'],
  },
  en: {
    title: ['Pig', 'Party'],
    paused: '⏸ Paused · tap to resume',
    sub: 'The party game on one phone. Add players and pass it around!', ph: 'Player name', go: 'LET’S GO!', need: 'You need at least 2 players',
    modeA: '🍺 With alcohol', modeB: '🥤 Alcohol-free', next: 'Next', home: 'Quit the game? Tap ✕ again', more: '🐷 More pig games', moreT: 'Pig games', back: 'Back', demo: 'Advertisement (demo)',
    modo: 'For adults. Drink responsibly: alternate with water, and nobody drives. Nobody has to drink: a sip can always be swapped for a dare.',
    sip: (n, soft) => `${n} sip${n > 1 ? 's' : ''}${soft ? ' of soda' : ''}`,
    T: { jamais: 'Never have I ever', qui: 'Who’s most likely to…', action: 'Dare', regle: 'New rule', duel: 'Duel', tous: 'Everybody', eau: 'Water break', bombe: 'Pig bomb', reflexe: 'Reflex duel', roue: 'Pig wheel' },
    jamaisEnd: 'Whoever has done it drinks {1}.', quiEnd: 'On 3, everybody points at someone. The most pointed drinks {2}.',
    rule: r => `Current rule: ${r}`,
    eau: 'Everybody drinks a big glass of water. Your liver says thanks 💧',
    bombe: c => `Category: <b>${c}</b><br>Say a word from the category, then pass the phone to your neighbour. Whoever holds it when the bomb goes off drinks {3}!`,
    bombeGo: 'Light the fuse 💣', bombePass: 'PASS!', boom: 'BOOM! Whoever holds the phone drinks {3}!',
    reflexe: (a, b) => `<b>${a}</b> vs <b>${b}</b>: each put a finger on your side. Tap as soon as the pig shows up, not before! The loser drinks {2}.`,
    rxWait: 'Wait…', rxGo: '🐷 TAP!', rxEarly: 'Too early!', rxWin: 'Winner!', rxReady: 'Ready? Both tap to start',
    roue: a => `<b>${a}</b> spins the pig wheel!`, roueGo: 'Spin the wheel 🎡',
    wheel: ['Drink {1}', 'Drink {2}', 'Give out {2}', 'Everybody drinks', 'Left neighbour drinks', 'Joker: nothing!', 'Drink {3}', 'Pick a drinking buddy'],
    cats: ['Beer brands', 'Cocktails', 'Cheeses', 'Words that rhyme with “pig”', 'Excuses for coming home late', 'Things in a bar', 'Pop singers', 'Pirate insults', 'Farm animals', 'Burp-inducing food', 'Names starting with M', 'Sticky things'],
  },
};
// Cartes : [type, fr, en]. {A} {B} = joueurs, {1} {2} {3} = gorgées.
const CARDS = [
  ['jamais', 'Je n’ai jamais vomi dans un taxi.', 'Never have I ever thrown up in a taxi.'],
  ['jamais', 'Je n’ai jamais dormi dans une baignoire après une soirée.', 'Never have I ever slept in a bathtub after a party.'],
  ['jamais', 'Je n’ai jamais envoyé un message à mon ex en étant bourré.', 'Never have I ever drunk-texted my ex.'],
  ['jamais', 'Je n’ai jamais mangé un kebab à 4 h du matin.', 'Never have I ever eaten a kebab at 4 AM.'],
  ['jamais', 'Je n’ai jamais perdu mes clés en rentrant de soirée.', 'Never have I ever lost my keys on the way home from a party.'],
  ['jamais', 'Je n’ai jamais chanté au karaoké sans connaître les paroles.', 'Never have I ever sung karaoke without knowing the lyrics.'],
  ['jamais', 'Je n’ai jamais dansé sur une table.', 'Never have I ever danced on a table.'],
  ['jamais', 'Je n’ai jamais menti sur mon âge.', 'Never have I ever lied about my age.'],
  ['jamais', 'Je n’ai jamais oublié le prénom de quelqu’un pendant que je lui parlais.', 'Never have I ever forgotten someone’s name while talking to them.'],
  ['jamais', 'Je n’ai jamais fait semblant d’être malade pour sécher.', 'Never have I ever faked being sick to skip something.'],
  ['jamais', 'Je n’ai jamais stalké quelqu’un sur les réseaux jusqu’à 2015.', 'Never have I ever stalked someone’s socials back to 2015.'],
  ['jamais', 'Je n’ai jamais été viré d’un bar.', 'Never have I ever been kicked out of a bar.'],
  ['jamais', 'Je n’ai jamais pleuré devant un dessin animé.', 'Never have I ever cried at a cartoon.'],
  ['jamais', 'Je n’ai jamais fait un câlin à un cochon.', 'Never have I ever hugged a pig.'],
  ['qui', 'Qui pourrait finir la soirée en dormant dans l’herbe ?', 'Who’s most likely to end the night sleeping on the grass?'],
  ['qui', 'Qui pourrait se marier à Las Vegas sur un coup de tête ?', 'Who’s most likely to get married in Vegas on a whim?'],
  ['qui', 'Qui pourrait appeler sa mère en pleine soirée ?', 'Who’s most likely to call their mom mid-party?'],
  ['qui', 'Qui pourrait survivre le plus longtemps sur une île déserte ?', 'Who’s most likely to survive longest on a desert island?'],
  ['qui', 'Qui pourrait devenir célèbre pour une raison ridicule ?', 'Who’s most likely to get famous for something ridiculous?'],
  ['qui', 'Qui pourrait oublier son propre anniversaire ?', 'Who’s most likely to forget their own birthday?'],
  ['qui', 'Qui pourrait se battre avec une mouette pour une frite ?', 'Who’s most likely to fight a seagull over a fry?'],
  ['qui', 'Qui pourrait être le premier à rentrer ce soir ?', 'Who’s most likely to go home first tonight?'],
  ['qui', 'Qui pourrait adopter un cochon comme animal de compagnie ?', 'Who’s most likely to adopt a pet pig?'],
  ['qui', 'Qui pourrait raconter cette soirée à tout le monde demain ?', 'Who’s most likely to tell everyone about tonight tomorrow?'],
  ['action', '<b>{A}</b>, imite le cri du cochon pendant 10 secondes, ou bois {2}.', '<b>{A}</b>, do your best pig squeal for 10 seconds, or drink {2}.'],
  ['action', '<b>{A}</b>, lis à voix haute ton dernier message envoyé, ou bois {3}.', '<b>{A}</b>, read your last sent message out loud, or drink {3}.'],
  ['action', '<b>{A}</b>, fais une déclaration d’amour à <b>{B}</b>, ou bois {2}.', '<b>{A}</b>, declare your love to <b>{B}</b>, or drink {2}.'],
  ['action', '<b>{A}</b>, parle avec un accent jusqu’à ton prochain tour, ou bois {2}.', '<b>{A}</b>, speak with an accent until your next turn, or drink {2}.'],
  ['action', '<b>{A}</b>, laisse <b>{B}</b> écrire ton prochain statut, ou bois {3}.', '<b>{A}</b>, let <b>{B}</b> write your next status update, or drink {3}.'],
  ['action', '<b>{A}</b>, fais 10 pompes, ou bois {2}.', '<b>{A}</b>, do 10 push-ups, or drink {2}.'],
  ['action', '<b>{A}</b>, chante le refrain d’une chanson choisie par <b>{B}</b>, ou bois {2}.', '<b>{A}</b>, sing a chorus picked by <b>{B}</b>, or drink {2}.'],
  ['action', '<b>{A}</b>, donne un surnom à chaque joueur. Ils doivent l’utiliser jusqu’à la fin. Sinon, bois {3}.', '<b>{A}</b>, give everyone a nickname they must use until the end. Or drink {3}.'],
  ['action', '<b>{A}</b> distribue {3} comme il veut.', '<b>{A}</b> gives out {3} to whoever they want.'],
  ['action', '<b>{A}</b> et <b>{B}</b> trinquent et boivent {1} chacun, les yeux dans les yeux.', '<b>{A}</b> and <b>{B}</b> clink glasses and drink {1} each, eye to eye.'],
  ['regle', 'Interdit de dire « oui » ou « non ». Chaque faute : {1}.', 'No saying “yes” or “no”. Each slip: {1}.'],
  ['regle', 'Interdit de prononcer les prénoms. Chaque faute : {1}.', 'No saying anyone’s name. Each slip: {1}.'],
  ['regle', 'On boit uniquement de la main gauche. Chaque faute : {1}.', 'Left hand only for drinking. Each slip: {1}.'],
  ['regle', '<b>{A}</b> est le maître du pouce : quand il pose son pouce sur la table, le dernier à l’imiter boit {2}.', '<b>{A}</b> is the thumb master: when they put a thumb on the table, the last to copy drinks {2}.'],
  ['regle', 'Avant de boire, il faut faire « groin groin ». Sinon : {1} de plus.', 'Say “oink oink” before every drink. Otherwise: {1} more.'],
  ['regle', '<b>{A}</b> est le roi des questions : celui qui répond à une de ses questions boit {1}.', '<b>{A}</b> is the question king: anyone who answers one of their questions drinks {1}.'],
  ['duel', '<b>{A}</b> contre <b>{B}</b> : pierre-feuille-ciseaux en 2 manches gagnantes. Le perdant boit {2}.', '<b>{A}</b> vs <b>{B}</b>: rock-paper-scissors, best of 3. Loser drinks {2}.'],
  ['duel', '<b>{A}</b> contre <b>{B}</b> : concours de regard. Le premier qui rit boit {2}.', '<b>{A}</b> vs <b>{B}</b>: staring contest. First to laugh drinks {2}.'],
  ['duel', '<b>{A}</b> contre <b>{B}</b> : citez des pays à tour de rôle. Le premier qui sèche boit {2}.', '<b>{A}</b> vs <b>{B}</b>: name countries in turn. First to blank drinks {2}.'],
  ['duel', '<b>{A}</b> contre <b>{B}</b> : bras de fer. Le perdant boit {2}.', '<b>{A}</b> vs <b>{B}</b>: arm wrestling. Loser drinks {2}.'],
  ['duel', '<b>{A}</b> contre <b>{B}</b> : le plus beau cri de cochon, les autres votent. Le perdant boit {2}.', '<b>{A}</b> vs <b>{B}</b>: best pig squeal, the others vote. Loser drinks {2}.'],
  ['tous', 'Le dernier à toucher son nez boit {2} !', 'Last one to touch their nose drinks {2}!'],
  ['tous', 'Tous ceux qui portent du noir boivent {1}.', 'Everyone wearing black drinks {1}.'],
  ['tous', 'Le plus jeune boit {2}, le plus vieux distribue {2}.', 'The youngest drinks {2}, the oldest gives out {2}.'],
  ['tous', 'Celui qui a le moins de batterie boit {2}.', 'Whoever has the lowest phone battery drinks {2}.'],
  ['tous', 'Tout le monde lève son verre : santé ! {1} chacun.', 'Everybody raise your glass: cheers! {1} each.'],
  ['tous', 'Les célibataires boivent {1}. Les couples boivent {1} ensemble.', 'Singles drink {1}. Couples drink {1} together.'],
  ['tous', 'Celui qui est arrivé le dernier à la soirée boit {2}.', 'Whoever arrived last tonight drinks {2}.'],
];
const ICON = { jamais: '🙈', qui: '👉', action: '🎭', regle: '📜', duel: '⚔️', tous: '🍻', eau: '💧', bombe: '💣', reflexe: '⚡', roue: '🎡' };

let save = { players: [], soft: false, lang: '', snd: true };
try { Object.assign(save, JSON.parse(localStorage.getItem('ap_save') || '{}')); } catch (e) {}
const store = () => { try { localStorage.setItem('ap_save', JSON.stringify(save)); } catch (e) {} };
let LANG = 'fr'; const t = () => TXT[LANG];

// ---------- Son ----------
let ac = null;
function snd(type, f0, f1, dur, vol = 0.2, delay = 0) {
  if (!save.snd) return;
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur); o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  } catch (e) {}
}
const oink = () => { const p = 0.8 + Math.random() * 0.5; snd('sawtooth', 380 * p, 220 * p, 0.12, 0.16); snd('sawtooth', 340 * p, 180 * p, 0.14, 0.13, 0.13); };
const vib = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };
Portal.onMute = m => { if (ac) m ? ac.suspend() : ac.resume(); };

// ---------- Accueil ----------
function toast(msg) { const e = $('#toast'); e.textContent = msg; e.classList.remove('hide'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.add('hide'), 2400); }
function renderHome() {
  const T = t(); document.documentElement.lang = LANG; document.title = T.title.join(' ');
  { const h = $('#home h1'); h.textContent = T.title[0]; const sp = document.createElement('span'); sp.textContent = T.title[1]; h.append(sp); }
  $('#hSub').textContent = T.sub; $('#name').placeholder = T.ph; $('#goBtn').textContent = T.go; $('#modo').textContent = T.modo;
  $('#modeA').textContent = T.modeA; $('#modeB').textContent = T.modeB; $('#modeA').classList.toggle('on', !save.soft); $('#modeB').classList.toggle('on', save.soft);
  $('#langBtn').textContent = LANG === 'fr' ? 'EN' : 'FR'; $('#sndBtn').textContent = save.snd ? '🔊' : '🔇';
  $('#moreBtn').textContent = T.more; $('#moreTitle').textContent = T.moreT; $('#moreBack').textContent = T.back; $('#adTxt').textContent = T.demo;
  $('#moreBtn').classList.toggle('hide', !renderPigGames($('#moreList'), 'apero', Portal.kind, LANG));
  const P = $('#players'); P.innerHTML = '';
  save.players.forEach((n, i) => {
    const c = document.createElement('span'); c.className = 'chip'; c.append(n);
    const x = document.createElement('button'); x.textContent = '✕'; x.type = 'button'; x.onclick = () => { save.players.splice(i, 1); store(); renderHome(); };
    c.append(x); P.append(c);
  });
  $('#cNext').textContent = T.next;
}
$('#addForm').onsubmit = e => {
  e.preventDefault(); const n = $('#name').value.trim().slice(0, 14);
  if (n && !save.players.includes(n) && save.players.length < 16) { save.players.push(n); store(); oink(); }
  $('#name').value = ''; renderHome(); $('#name').focus();
};
$('#modeA').onclick = () => { save.soft = false; store(); renderHome(); };
$('#modeB').onclick = () => { save.soft = true; store(); renderHome(); };
$('#langBtn').onclick = () => { LANG = LANG === 'fr' ? 'en' : 'fr'; save.lang = LANG; store(); renderHome(); if (cur) showCard(cur); };
$('#sndBtn').onclick = () => { save.snd = !save.snd; store(); renderHome(); };
$('#moreBtn').onclick = () => { $('#home').classList.add('hide'); $('#more').classList.remove('hide'); };
$('#moreBack').onclick = () => { $('#more').classList.add('hide'); $('#home').classList.remove('hide'); };

// ---------- Partie ----------
let deck = [], count = 0, rule = null, cur = null, timers = [];
// Minuteries de la carte en cours (mèche de la bombe, duel, roue) : elles s'arrêtent pendant la pause
let paused = false, pausedAt = 0, pausedTotal = 0, frozen = [];
const clock = () => (paused ? pausedAt : performance.now()) - pausedTotal;
const arm = x => { x.id = setTimeout(() => { timers = timers.filter(y => y !== x); x.f(); }, Math.max(0, x.at - clock())); };
const clearTimers = () => { timers.forEach(x => clearTimeout(x.id)); timers = []; };
const later = (f, ms) => { const x = { f, at: clock() + ms }; timers.push(x); if (!paused) arm(x); };
// Pause automatique : onglet caché ou iframe du portail qui perd le focus (Portal.onHide), seulement si un mini-jeu tourne
function pause() {
  if (paused || !timers.length || $('#card').classList.contains('hide')) return;
  paused = true; pausedAt = performance.now(); timers.forEach(x => clearTimeout(x.id));
  frozen = document.getAnimations ? document.getAnimations().filter(a => a.playState === 'running') : []; frozen.forEach(a => a.pause()); // la roue s'arrête aussi
  $('#pauseOv').textContent = t().paused; $('#pauseOv').classList.remove('hide');
}
function resume() {
  if (!paused) return;
  pausedTotal += performance.now() - pausedAt; paused = false; $('#pauseOv').classList.add('hide');
  frozen.forEach(a => { try { a.play(); } catch (e) {} }); frozen = []; timers.forEach(arm);
}
Portal.onHide = pause;
$('#pauseOv').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); resume(); });
addEventListener('keydown', e => { if (!paused) return; e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) resume(); }, true);
function build() { deck = shuffle(CARDS.map((c, i) => i)); }
function fill(s, A, B) {
  const T = t();
  return s.replace(/\{A\}/g, A).replace(/\{B\}/g, B).replace(/\{([123])\}/g, (m, n) => '<b>' + T.sip(+n, save.soft) + '</b>');
}
function nextCard() {
  if (Portal.busy) return; // pas de carte tirée derrière une pub
  if (paused) resume();
  clearTimers(); count++;
  if (count > 1 && count % 30 === 0) { Portal.gameplayStop(); Portal.midgame(() => { Portal.gameplayStart(); draw(); }); return; }
  draw();
}
function draw() {
  const P = shuffle(save.players.slice()), A = P[0], B = P[1];
  let c;
  if (count % 15 === 0) c = { ty: 'eau' };
  else if (count > 2 && Math.random() < 0.2) c = { ty: pick(['bombe', 'reflexe', 'roue']), A, B, cat: Math.random() * TXT.fr.cats.length | 0 };
  else { if (!deck.length) build(); const i = deck.pop(); c = { ty: CARDS[i][0], i, A, B }; }
  if (c.ty === 'regle') rule = c;
  cur = c; showCard(c); snd('triangle', 500, 800, 0.08, 0.12);
}
function showCard(c) {
  const T = t(), box = $('#cBox'), Z = $('#cZone');
  box.className = 't-' + c.ty; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  $('#cType').textContent = T.T[c.ty]; $('#cIcon').textContent = ICON[c.ty]; $('#cCount').textContent = '#' + count;
  Z.innerHTML = ''; $('#cNext').classList.remove('hide');
  let html = '';
  if (c.i !== undefined) {
    html = fill(CARDS[c.i][LANG === 'fr' ? 1 : 2], c.A, c.B);
    if (c.ty === 'jamais') html += '<br><small>' + fill(T.jamaisEnd) + '</small>';
    if (c.ty === 'qui') html += '<br><small>' + fill(T.quiEnd) + '</small>';
  } else if (c.ty === 'eau') html = T.eau;
  else if (c.ty === 'bombe') { html = fill(T.bombe(T.cats[c.cat])); bombe(Z); }
  else if (c.ty === 'reflexe') { html = fill(T.reflexe(c.A, c.B)); reflexe(Z, c); }
  else if (c.ty === 'roue') { html = fill(T.roue(c.A)); roue(Z); }
  $('#cText').innerHTML = html;
  const showRule = rule && rule !== c; $('#cRule').classList.toggle('hide', !showRule);
  if (showRule) $('#cRule').innerHTML = T.rule(fill(CARDS[rule.i][LANG === 'fr' ? 1 : 2], rule.A, rule.B));
}

// Bombe : mèche cachée de 12 à 40 s, tic-tac de plus en plus rapide
function bombe(Z) {
  const T = t(), b = document.createElement('button'); b.className = 'half go'; b.textContent = T.bombeGo; Z.append(b); $('#cNext').classList.add('hide');
  b.onclick = () => {
    b.remove(); const bo = document.createElement('div'); bo.id = 'bomb'; bo.textContent = '💣';
    const pass = document.createElement('button'); pass.className = 'half'; pass.textContent = T.bombePass; pass.onclick = () => { oink(); vib(30); };
    Z.append(bo, pass);
    const end = clock() + (12 + Math.random() * 28) * 1000;
    const tick = () => {
      const left = end - clock();
      if (left <= 0) { bo.textContent = '💥'; bo.className = 'boom'; pass.remove(); $('#cText').innerHTML = fill(T.boom); snd('sawtooth', 200, 40, 0.8, 0.35); vib([200, 80, 300]); $('#cNext').classList.remove('hide'); return; }
      snd('square', 1200, 1100, 0.03, 0.08); later(tick, Math.max(120, Math.min(700, left / 18)));
    };
    tick();
  };
}
// Duel de réflexes : deux moitiés d'écran
function reflexe(Z, c) {
  const T = t(); $('#cNext').classList.add('hide');
  let st = 'ready', ready = [false, false], goAt = 0;
  const H = [c.A, c.B].map((n, i) => { const d = document.createElement('div'); d.className = 'half'; d.textContent = n + ' · ' + T.rxReady; Z.append(d); return d; });
  const finish = (w, early) => { st = 'done'; H[w].className = 'half win'; H[w].textContent = [c.A, c.B][w] + ' : ' + T.rxWin; H[1 - w].className = 'half bad'; H[1 - w].textContent = [c.A, c.B][1 - w] + (early ? ' : ' + T.rxEarly : ' 🍺'); oink(); vib(100); $('#cNext').classList.remove('hide'); };
  H.forEach((d, i) => d.onpointerdown = e => {
    e.preventDefault();
    if (st === 'ready') { ready[i] = true; d.textContent = '✔️'; if (ready[0] && ready[1]) { st = 'wait'; H.forEach(h => h.textContent = T.rxWait); goAt = 0; later(() => { st = 'go'; H.forEach(h => { h.className = 'half go'; h.textContent = T.rxGo; }); snd('square', 880, 880, 0.15, 0.2); }, 1500 + Math.random() * 3500); } }
    else if (st === 'wait') { clearTimers(); finish(1 - i, true); }
    else if (st === 'go') finish(i, false);
  });
}
// Roue
function roue(Z) {
  const T = t(), n = T.wheel.length, cols = ['#ff6b9a', '#ffcf3f', '#5ad16a', '#3fa9ff', '#b05aff', '#ff7a2a', '#e8303a', '#4ad1c8'];
  $('#cNext').classList.add('hide');
  const wrap = document.createElement('div'); wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;flex:1';
  const ptr = document.createElement('div'); ptr.className = 'ptr'; ptr.textContent = '🔻';
  const w = document.createElement('div'); w.className = 'wheel';
  w.style.background = 'conic-gradient(' + cols.map((c, i) => `${c} ${i / n * 360}deg ${(i + 1) / n * 360}deg`).join(',') + ')';
  for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.textContent = i + 1; s.style.cssText = `position:absolute;left:50%;top:50%;font:900 20px Nunito;color:#fff;transform:rotate(${(i + 0.5) / n * 360}deg) translateY(-40%) translateY(-90px) translateX(-50%);-webkit-text-stroke:1px #4a2a14`; w.append(s); }
  const b = document.createElement('button'); b.className = 'mid go'; b.textContent = T.roueGo; b.style.marginTop = '10px';
  wrap.append(ptr, w, b); Z.append(wrap);
  b.onclick = () => {
    b.remove(); const k = Math.random() * n | 0, deg = 360 * 5 + (360 - (k + 0.5) / n * 360);
    w.style.transform = `rotate(${deg}deg)`; for (let i = 0; i < 12; i++) snd('square', 900, 850, 0.03, 0.06, i * 0.22);
    later(() => { $('#cText').innerHTML = (k + 1) + '. ' + fill(T.wheel[k]); oink(); $('#cNext').classList.remove('hide'); }, 3100);
  };
}

$('#goBtn').onclick = () => {
  if (save.players.length < 2) { toast(t().need); return; }
  count = 0; rule = null; build(); $('#home').classList.add('hide'); $('#card').classList.remove('hide'); Portal.gameplayStart(); nextCard();
};
$('#cNext').onclick = nextCard;
$('#cSkip').onclick = nextCard;
// ✕ : il faut appuyer deux fois en moins de 2 s pour quitter (évite de perdre la partie par erreur)
let quitAsk = 0;
$('#cHome').onclick = () => {
  const b = $('#cHome');
  if (!quitAsk || performance.now() - quitAsk > 2000) {
    quitAsk = performance.now(); toast(t().home); b.classList.add('ask');
    clearTimeout(b.t); b.t = setTimeout(() => { b.classList.remove('ask'); $('#toast').classList.add('hide'); }, 2000); return;
  }
  quitAsk = 0; clearTimeout(b.t); b.classList.remove('ask'); $('#toast').classList.add('hide');
  if (paused) resume(); clearTimers(); cur = null; Portal.gameplayStop(); $('#card').classList.add('hide'); $('#home').classList.remove('hide'); renderHome(); };

(async () => {
  await Portal.init();
  LANG = save.lang || (/^fr/i.test(Portal.lang()) ? 'fr' : 'en');
  renderHome(); Portal.loaded();
})();
window.__apero = { get save() { return save; }, nextCard, get cur() { return cur; }, show: c => { cur = c; showCard(c); } };
})();
