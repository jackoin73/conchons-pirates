// Poulpe DJ : jeu de rythme à 4 couloirs. Les notes tombent, on touche le couloir pile sur la ligne. La musique est générée et accélère.
'use strict';
(() => {
const K = Kit, R = K.rnd;
const SKINS = [
  { id: 'rose', icon: '🐙', name: { fr: 'Poulpe rose', en: 'Pink octopus' }, price: 0, c: '#ff6aa8', d: '#c83a7a', glasses: '🕶️' },
  { id: 'bleu', icon: '🔵', name: { fr: 'Poulpe bleu', en: 'Blue octopus' }, price: 150, c: '#5a9aff', d: '#2a5ac8', glasses: '🕶️' },
  { id: 'disco', icon: '🪩', name: { fr: 'Poulpe disco', en: 'Disco octopus' }, price: 500, c: null, d: '#8a3ac8', glasses: '🥽' },
  { id: 'calamar', icon: '🦑', name: { fr: 'Calamar frit', en: 'Fried squid' }, price: 1200, c: '#e8b060', d: '#a86a2a', glasses: '😎' },
  { id: 'fantome', icon: '👻', name: { fr: 'Poulpe fantôme', en: 'Ghost octopus' }, price: 2500, c: '#e8f0ff', d: '#a8b8d8', glasses: '🕶️', ghost: true },
  { id: 'or', icon: '👑', name: { fr: 'Poulpe superstar', en: 'Superstar octopus' }, price: 6000, c: '#ffd84a', d: '#c9a020', glasses: '🕶️', hat: '👑' },
];
const sk = () => SKINS.find(s => s.id === K.skin) || SKINS[0];
const LX = [65, 155, 245, 335], LW = 84, HIT = 540, TRAVEL = 1.5;
const LC = ['#ff5a8a', '#ffcf3f', '#5affb0', '#5ab8ff'];
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17];        // pentatonique mineure
const ROOT = [110, 87.31, 130.81, 98];              // la, fa, do, sol : la grille d'accords
const G = {};
const midi = (base, st) => base * Math.pow(2, st / 12);

G.reset = () => {
  Object.assign(G, { time: -1.5, bpm: 100, beat: 0, nextNote: 0, notes: [], hp: 100, combo: 0, best: 0, perfect: 0, good: 0, miss: 0, flash: [0, 0, 0, 0], tent: [0, 0, 0, 0], judge: null, fish: [] });
  for (let i = 0; i < 9; i++) G.fish.push({ x: R(20, 380), y: R(120, 380), e: K.pick(['🐟', '🐠', '🐡', '🦐', '🦀']), ph: R(0, 6) });
  G.schedBeat = 0; G.beatLen = 60 / G.bpm; G.songBeat = 0; G.lastBeatTime = 0;
};
// la partition : on génère les notes un peu en avance sur des croches
function compose() {
  while (G.nextNote < G.time + TRAVEL + 0.5) {
    const t = G.nextNote, d = Math.min(1, K.t / 150), step = Math.round(G.songBeat * 2) % 8;
    const pNote = [0.75, 0.2, 0.5, 0.25, 0.7, 0.25, 0.5, 0.35][step] + d * 0.25;
    if (t > 0.5 && Math.random() < pNote) {
      const l = Math.random() * 4 | 0; G.notes.push({ t, lane: l });
      if (Math.random() < 0.06 + d * 0.12) G.notes.push({ t, lane: (l + 1 + (Math.random() * 3 | 0)) % 4 });
    }
    G.nextNote += G.beatLen / 2; G.songBeat += 0.5;
  }
}
// la musique : grosse caisse, charleston, basse
function music() {
  const S = K.snd; if (!S.ac) return;
  while (G.schedBeat * G.beatLen < G.time + 0.15) {
    const bt = G.schedBeat * G.beatLen, delay = Math.max(0, bt - G.time), b = G.schedBeat, bar = Math.floor(b / 4) % 4;
    if (bt >= 0) {
      S.tone('sine', 150, 45, 0.22, 0.55, delay);                                        // boum
      S.hiss(0.05, 0.12, 7000, delay + G.beatLen / 2, 'highpass');                       // tchi
      if (b % 2 === 1) S.hiss(0.12, 0.2, 2500, delay, 'bandpass');                       // clap
      S.tone('sawtooth', ROOT[bar], ROOT[bar], G.beatLen * 0.45, 0.12, delay + G.beatLen / 2); // basse
    }
    G.schedBeat++;
  }
}
function hitLane(l) {
  G.tent[l] = 1;
  let best = null, bd = 0.2;
  for (const n of G.notes) if (!n.done && n.lane === l) { const d = Math.abs(n.t - G.time); if (d < bd) { bd = d; best = n; } }
  if (!best) { // tap dans le vide : un peu de vie en moins et le combo casse (sinon taper sans arrêt ne coûte rien)
    K.snd.tone('square', 200, 180, 0.05, 0.05);
    if (G.time > 0.5 && !K.paused) {
      G.combo = 0; G.hp -= 4; G.judge = { t: K.lang === 'fr' ? 'RATÉ' : 'MISS', c: '#ff5a5a', life: 0.35 };
      if (G.hp <= 0) { G.hp = 0; K.over(); }
    }
    return;
  }
  best.done = true; G.flash[l] = 1;
  const bar = Math.floor(G.songBeat / 8) % 4;
  K.snd.tone('square', midi(ROOT[bar] * 4, SCALE[(l * 2 + (G.combo % 3)) % SCALE.length]), midi(ROOT[bar] * 4, SCALE[(l * 2 + (G.combo % 3)) % SCALE.length]), 0.12, 0.12);
  const perfect = bd < 0.07; G.combo++; G.best = Math.max(G.best, G.combo);
  const mult = G.combo >= 50 ? 4 : G.combo >= 25 ? 3 : G.combo >= 10 ? 2 : 1;
  if (perfect) { G.perfect++; G.hp = Math.min(100, G.hp + 2); K.score += 30 * mult; G.judge = { t: 'PARFAIT', c: '#ffcf3f', life: 0.5 }; }
  else { G.good++; G.hp = Math.min(100, G.hp + 1); K.score += 15 * mult; G.judge = { t: K.lang === 'fr' ? 'BIEN' : 'GOOD', c: '#5affb0', life: 0.5 }; }
  if (perfect && K.lang === 'en') G.judge.t = 'PERFECT';
  K.fx(LX[l], HIT, perfect ? 14 : 7, [LC[l], '#fff'], 220, 0.5, 5, 0);
  if (G.combo % 20 === 0) K.coin(2, LX[l], HIT - 40);
  if (G.combo === 50 || G.combo === 100) { K.banner('COMBO ' + G.combo + ' !', K.lang === 'fr' ? 'Les requins dansent !' : 'Sharks are dancing!'); Portal.happy(); }
}
G.down = (x) => { const l = K.clamp(Math.floor((x - 20) / 90), 0, 3); hitLane(l); };
G.key = (c, d) => { if (!d) return true; const m = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }[c]; if (m === undefined) return false; hitLane(m); return true; };
G.update = dt => {
  G.time += dt;
  const target = Math.min(170, 100 + Math.floor(K.t / 20) * 8);
  if (target !== G.bpm && G.time > 0 && G.schedBeat % 4 === 0) { // changement de tempo, en gardant les temps alignés
    const now = G.schedBeat * G.beatLen; G.bpm = target; G.beatLen = 60 / G.bpm; G.schedBeat = Math.ceil(now / G.beatLen);
    K.banner(G.bpm + ' BPM');
  }
  compose(); music();
  for (const n of G.notes) if (!n.done && G.time - n.t > 0.16) {
    n.done = true; n.missed = true; G.miss++; G.combo = 0; G.hp -= 12; K.shake(4);
    G.judge = { t: K.lang === 'fr' ? 'RATÉ' : 'MISS', c: '#ff5a5a', life: 0.5 };
    if (G.hp <= 0) { G.hp = 0; K.over(); return; }
  }
  G.notes = G.notes.filter(n => !n.done || (n.missed && G.time - n.t < 0.5));
  for (let i = 0; i < 4; i++) { G.flash[i] = Math.max(0, G.flash[i] - dt * 4); G.tent[i] = Math.max(0, G.tent[i] - dt * 6); }
  if (G.judge) { G.judge.life -= dt; if (G.judge.life <= 0) G.judge = null; }
};
G.revive = () => { G.hp = 60; G.notes = G.notes.filter(n => n.t > G.time + 1.2); };
G.idle = dt => { G.time += dt; for (let i = 0; i < 4; i++) G.tent[i] = Math.max(0, G.tent[i] - dt * 6); if (Math.random() < dt * 3) G.tent[Math.random() * 4 | 0] = 1; };
G.hud = () => '❤️ ' + Math.ceil(G.hp) + (G.combo >= 10 ? '  x' + (G.combo >= 50 ? 4 : G.combo >= 25 ? 3 : 2) : '');
G.info = () => (K.lang === 'fr' ? `Meilleur combo : ${G.best} · Parfaits : ${G.perfect} · Ratés : ${G.miss}` : `Best combo: ${G.best} · Perfect: ${G.perfect} · Misses: ${G.miss}`);
G.title = () => K.pick(K.lang === 'fr' ? ['Le public s’est noyé !', 'Fin de la teuf !', 'Platines mouillées !'] : ['The crowd drowned!', 'Party’s over!', 'Wet turntables!']);

G.draw = c => {
  const v = K.vis, s = sk(), beatPh = G.time > 0 ? (G.time / G.beatLen) % 1 : 0, pulse = 1 - beatPh;
  const g = c.createLinearGradient(0, v.y0, 0, v.y1); g.addColorStop(0, '#0a1a4a'); g.addColorStop(1, '#2a5a8a'); c.fillStyle = g; c.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  // projecteurs
  for (let i = 0; i < 3; i++) { const a = Math.sin(K.time * (0.7 + i * 0.3) + i) * 0.5; c.save(); c.translate(80 + i * 120, v.y0); c.rotate(a); c.globalAlpha = 0.12 + pulse * 0.08; c.fillStyle = LC[i]; c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.lineTo(90, 700); c.lineTo(-90, 700); c.fill(); c.restore(); }
  c.globalAlpha = 1;
  // bulles et public
  for (let i = 0; i < 12; i++) { const y = (700 - ((K.time * 40 + i * 97) % 760)) + v.y0 * 0; K.circ(c, (i * 71) % 400, y, 3 + i % 3, null, '#ffffff55', 1.5); }
  for (const f of G.fish) { const j = G.combo >= 10 ? Math.abs(Math.sin(G.time * Math.PI / G.beatLen)) * 14 : 0; K.emoji(c, f.e, f.x + Math.sin(K.time + f.ph) * 10, f.y - j, 30, Math.sin(K.time * 2 + f.ph) * 0.2); }
  if (G.combo >= 50) for (let i = 0; i < 2; i++) K.emoji(c, '🦈', 80 + i * 240, 110 + Math.sin(G.time * 4 + i) * 10, 50, Math.sin(G.time * Math.PI / G.beatLen) * 0.3);
  // couloirs
  for (let l = 0; l < 4; l++) {
    c.fillStyle = l % 2 ? '#ffffff0d' : '#ffffff16'; c.fillRect(LX[l] - LW / 2, v.y0, LW, HIT - v.y0 + 40);
    c.globalAlpha = G.flash[l]; c.fillStyle = LC[l]; c.fillRect(LX[l] - LW / 2, v.y0, LW, HIT - v.y0 + 40); c.globalAlpha = 1;
    K.circ(c, LX[l], HIT, 32 + G.tent[l] * 4, '#0a1a3a', LC[l], 5);
  }
  c.strokeStyle = '#ffffff88'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, HIT); c.lineTo(380, HIT); c.stroke();
  // notes
  for (const n of G.notes) {
    if (n.done && !n.missed) continue;
    const y = HIT - (n.t - G.time) / TRAVEL * (HIT - 40);
    if (y < v.y0 - 40) continue;
    c.globalAlpha = n.missed ? 0.3 : 1;
    K.circ(c, LX[n.lane], y, 26, LC[n.lane], '#0a0a2a', 4); K.circ(c, LX[n.lane], y, 10, '#fff');
    c.globalAlpha = 1;
  }
  if (G.judge) K.text(c, G.judge.t, 200, HIT - 120, 34, G.judge.c);
  if (G.combo >= 5) K.text(c, G.combo + ' combo', 200, HIT - 80, 22, '#fff');
  if (G.time < 0 && K.state === 'play') K.text(c, String(Math.ceil(-G.time)), 200, 300, 70, '#fff');
  // le poulpe DJ et ses platines
  c.fillStyle = '#2a2a3a'; K.rr(c, 30, 600, 340, 60, 16); c.fill(); c.lineWidth = 3; c.strokeStyle = '#000'; c.stroke();
  for (const x of [100, 300]) { K.circ(c, x, 630, 24, '#111', '#555', 3); c.save(); c.translate(x, 630); c.rotate(G.time * 4); c.fillStyle = '#ff5a8a'; c.fillRect(-2, -20, 4, 10); c.restore(); }
  const col = s.c || `hsl(${(K.time * 120) % 360},80%,65%)`;
  c.globalAlpha = s.ghost ? 0.75 : 1;
  for (let l = 0; l < 4; l++) { // tentacules vers les couloirs
    const tx = LX[l], ty = HIT + 30 - G.tent[l] * 22, bx = 160 + l * 27, by = 600;
    c.strokeStyle = '#2a1a10'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo((bx + tx) / 2, by - 20 + Math.sin(K.time * 3 + l) * 8, tx, ty); c.stroke();
    c.strokeStyle = col; c.lineWidth = 10; c.stroke();
  }
  const hb = 1 + pulse * 0.05;
  K.ell(c, 200, 600, 56 * hb, 46 * hb, col, '#2a1a10', 3);
  K.emoji(c, s.glasses, 200, 590, 44);
  c.beginPath(); c.arc(200, 612, 12, 0.2, Math.PI - 0.2); c.strokeStyle = '#2a1a10'; c.lineWidth = 3; c.stroke();
  K.emoji(c, '🎧', 200, 566, 30);
  if (s.hat) K.emoji(c, s.hat, 200, 548, 26);
  c.globalAlpha = 1;
  // barre de vie
  c.fillStyle = '#0008'; c.fillRect(20, 676, 360, 12); c.fillStyle = G.hp > 50 ? '#5affb0' : G.hp > 25 ? '#ffcf3f' : '#ff5a5a'; c.fillRect(21, 677, 358 * G.hp / 100, 10);
};
K.start({
  id: 'poulpe', key: 'lf_poulpe', title: { fr: 'Poulpe|DJ', en: 'Octopus|DJ' }, colors: { bg: '#1a2a5a', ac: '#ff6aa8', ac2: '#5affb0' },
  sub: { fr: 'Huit bras, quatre platines, zéro limite.', en: 'Eight arms, four decks, zero limits.' },
  how: { fr: 'Touche le couloir quand la note arrive sur le cercle. Pile au bon moment = PARFAIT. Enchaîne pour le combo (jusqu’à x4) ; trop de ratés et la fête est finie. Le tempo accélère ! Clavier : D F J K.', en: 'Tap the lane when the note reaches the circle. Right on time = PERFECT. Chain hits for combos (up to x4); miss too many and the party’s over. The tempo speeds up! Keyboard: D F J K.' },
  hint: { fr: 'Touche les couloirs en rythme !', en: 'Tap the lanes to the beat!' },
  coinRate: 0.01, skins: SKINS, game: G,
});
})();
