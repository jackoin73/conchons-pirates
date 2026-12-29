// Concours de Descente : tournoi de vitesse à boire entre cochons. Tapote pour boire ; garde la jauge de rot dans la zone verte
// (ça descend deux fois plus vite), mais si elle déborde : ROT, tu es bloqué un moment.
'use strict';
(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
// adversaires : n = nom français, en = nom anglais
const OPP = [
  { ic: '🐔', n: 'Poulette', en: 'Chicken Nugget', r: 0.13 }, { ic: '👵', n: 'Mamie Gisèle', en: 'Granny Guzzler', r: 0.16 }, { ic: '🐮', n: 'Tonton Jacky', en: 'Uncle Moo-Moo', r: 0.19 },
  { ic: '🐻', n: 'Gros Nounours', en: 'Big Beer Bear', r: 0.22 }, { ic: '🧔', n: 'Le Viking', en: 'Thirsty Thor', r: 0.25 }, { ic: '🦍', n: 'King Kongs', en: 'King Chug', r: 0.28 },
  { ic: '🤖', n: 'Robo-Gosier', en: 'Robo-Throat 3000', r: 0.31 }, { ic: '😎', n: 'GAB', en: 'GAB', r: 0.34 },
];
const oppName = o => A.LANG === 'fr' ? o.n : o.en;
const DR = [ // boisson : icône, couleur, volume (plus c'est gros, plus c'est long)
  { k: 'beer', ic: '🍺', col: '#ffb82a', v: 1 }, { k: 'cidre', ic: '🍏', col: '#e8d060', v: 0.9 }, { k: 'milk', ic: '🥛', col: '#f4f4f4', v: 1.15 },
  { k: 'pickle', ic: '🥒', col: '#7ac040', v: 1.3 }, { k: 'pint', ic: '🍻', col: '#c87a2a', v: 1.4 },
];
const G = { round: 0, phase: 'ready', pt: 0, me: 1, op: 1, m: 0, stun: 0, ostun: 0, opp: null, dr: null, taps: 0, burps: 0, wins: 0, best: 0, pop: 0, gulp: 0, ogulp: 0 };

const A = Arcade({
  id: 'descente', key: 'de_save', title: ['Concours', 'de Descente'], titleEn: ['Chug', 'Contest'], tiers: [3000, 10000, 25000], coinDiv: 60,
  ups: [['hearts', '❤️', 120, 3], ['gosier', '🍺', 110, 5], ['estomac', '🫃', 100, 5], ['zone', '🎯', 130, 4]],
  hearts: () => 3 + A.lv('hearts'),
  T: {
    fr: { sub: 'Tournoi de descente : bois ta chope plus vite que l’adversaire. Tapote vite, mais pas trop : gare au rot !', tap: 'Tapote pour boire, garde la jauge dans le vert',
      over: 'Éliminé !', res: ['Petite soif…', 'Bonne descente !', 'Gosier d’acier !', 'Champion du monde !'], unit: ' pts',
      U: { hearts: ['Revanche', 'Une défaite de plus permise'], gosier: ['Gosier large', 'Chaque gorgée descend plus'], estomac: ['Estomac solide', 'La jauge de rot redescend plus vite'], zone: ['Technique', 'Zone verte plus large'] },
      round: (n, o) => `Manche ${n} : contre ${o}`, chug: 'CUL SEC !', win: 'GAGNÉ !', lose: 'PERDU…', burp: 'BUUURP !', zone: 'Bonne cadence !',
      info: () => `Manches gagnées : ${G.wins} · Rots : ${G.burps}`, champ: 'CHAMPION ! On recommence plus fort' },
    en: { sub: 'Chugging tournament: down your mug faster than the opponent. Tap fast, but not too fast: watch out for burps!', tap: 'Tap to drink, keep the gauge in the green',
      over: 'Knocked out!', res: ['Barely thirsty…', 'Nice chug!', 'Iron throat!', 'World champion!'], unit: ' pts',
      U: { hearts: ['Rematch', 'One more loss allowed'], gosier: ['Wide throat', 'Each gulp goes down further'], estomac: ['Strong stomach', 'Burp gauge drops faster'], zone: ['Technique', 'Wider green zone'] },
      round: (n, o) => `Round ${n}: vs ${o}`, chug: 'CHUG!', win: 'WIN!', lose: 'LOST…', burp: 'BUUURP!', zone: 'Good rhythm!',
      info: () => `Rounds won: ${G.wins} · Burps: ${G.burps}`, champ: 'CHAMPION! Again, but harder' },
  },
  gauge: () => ({ v: G.m, label: G.stun > 0 ? '🤢' : inZone() ? '✅ x2' : '😮‍💨', max: inZone() }),
  mid: () => G.opp ? G.opp.ic + ' ' + (G.round + 1) + '/' + OPP.length : '',
  info: () => A.T().info(),
  newRun() { Object.assign(G, { round: 0, wins: 0, burps: 0, loop: 0 }); setup(); },
  revive() { setup(); },
  step, draw,
  idle(dt) { if (!G.opp) { G.opp = OPP[0]; G.dr = DR[0]; } G.me = 0.5 + Math.sin(A.t) * 0.3; G.op = 0.5 + Math.cos(A.t * 0.8) * 0.3; },
  down() { tap(); },
  key2(c, dn, rep) { if (!['Space', 'Enter', 'ArrowUp', 'KeyW', 'KeyZ'].includes(c)) return false; if (dn && !rep) tap(); },
});
const zoneLo = () => 0.5 - A.lv('zone') * 0.04, zoneHi = () => 0.85;
const inZone = () => G.m >= zoneLo() && G.m <= zoneHi() && G.stun <= 0;

function setup() {
  const o = OPP[G.round]; G.opp = { ic: o.ic, n: o.n, en: o.en, r: o.r * (1 + G.loop * 0.15) };
  G.dr = DR[Math.min(DR.length - 1, Math.floor(G.round / 2) + (G.loop ? 1 : 0))];
  Object.assign(G, { phase: 'ready', pt: 2.2, me: 1, op: 1, m: 0, stun: 0, ostun: 0, taps: 0, gulp: 0, ogulp: 0 });
  A.banner(A.T().round(G.round + 1, oppName(G.opp)), G.dr.ic);
}
function tap() {
  if (G.phase !== 'go' || G.stun > 0) return;
  const z = inZone(), d = 0.0185 * (1 + A.lv('gosier') * 0.08) * (z ? 2 : 1) / G.dr.v;
  G.me = Math.max(0, G.me - d); G.m += 0.085; G.taps++; G.gulp = 0.12;
  A.Snd.tone('sine', z ? 260 : 200, z ? 160 : 120, 0.07, 0.18);
  if (G.m >= 1) {
    G.m = 0.35; G.stun = 1.3; G.burps++; A.banner(A.T().burp); A.shake = 10;
    A.Snd.tone('sawtooth', 120, 50, 0.6, 0.35); A.Snd.hiss(0.5, 0.3, 400);
    A.fx(A.W * 0.3, A.H * 0.45, 18, G.dr.col, 260, 0.7, 5);
  }
}
function step(dt) {
  const T = A.T();
  G.gulp = Math.max(0, G.gulp - dt); G.ogulp = Math.max(0, G.ogulp - dt);
  if (G.phase === 'ready') { G.pt -= dt; if (G.pt <= 0) { G.phase = 'go'; A.banner(T.chug); A.Snd.fanfare(); } return; }
  if (G.phase === 'end') { G.pt -= dt; if (G.pt <= 0) next(); return; }
  G.m = Math.max(0, G.m - dt * (0.55 + A.lv('estomac') * 0.05));
  if (G.stun > 0) G.stun -= dt;
  // l'adversaire boit par à-coups, s'arrête parfois, rote parfois
  if (G.ostun > 0) G.ostun -= dt;
  else { G.op -= G.opp.r / G.dr.v * dt * rnd(0.6, 1.4); if (Math.random() < dt * 4) G.ogulp = 0.12; if (Math.random() < dt * 0.25) { G.ostun = rnd(0.5, 1.2); A.Snd.tone('sawtooth', 140, 60, 0.4, 0.2); } }
  A.R.score += dt * 5;
  if (G.me <= 0 || G.op <= 0) {
    const win = G.me <= 0; G.phase = 'end'; G.pt = 1.6;
    if (win) { G.wins++; A.R.score += 500 * (G.round + 1) * (1 + G.loop) + Math.round(G.op * 1000); A.R.coins += 5 + G.round * 2; A.banner(T.win, '+' + (5 + G.round * 2) + ' 🪙'); A.Snd.fanfare(); A.fx(A.W * 0.3, A.H * 0.4, 30, '#ffd23f', 300, 0.9, 5); Portal.happy(); G.won = true; }
    else { A.banner(T.lose, G.opp.ic); A.Snd.bad(); G.won = false; }
  }
}
function next() {
  if (G.won) { G.round++; if (G.round >= OPP.length) { G.round = 0; G.loop++; A.banner(A.T().champ, '🏆'); } setup(); }
  else { A.R.inv = 0; A.hurt(); if (A.state === 'run') setup(); }
}

// ---------- Rendu ----------
function glass(x, y, s, lv, tilt, col) {
  const { cx } = A; cx.save(); cx.translate(x, y); cx.rotate(tilt); cx.scale(s, s); cx.lineWidth = 3.5; cx.strokeStyle = '#2a1408';
  cx.fillStyle = '#ffffff35'; cx.beginPath(); cx.roundRect(-22, -70, 44, 70, 6); cx.fill();
  cx.save(); cx.beginPath(); cx.roundRect(-22, -70, 44, 70, 6); cx.clip(); cx.fillStyle = col; cx.fillRect(-30, -70 * lv, 60, 70 * lv + 2); if (lv > 0.02) { cx.fillStyle = '#fff8e0'; cx.fillRect(-30, -70 * lv - 3, 60, 6); } cx.restore();
  cx.beginPath(); cx.roundRect(-22, -70, 44, 70, 6); cx.stroke(); cx.beginPath(); cx.arc(24, -36, 13, -1.4, 1.4); cx.stroke();
  cx.restore();
}
function drinker(x, y, ic, lv, gulp, stun, s, flip) {
  const { cx, K } = A;
  cx.save(); cx.translate(x, y + (gulp > 0 ? 3 : 0)); cx.scale(flip ? -1 : 1, 1);
  cx.font = `${110 * s}px serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.save(); cx.scale(flip ? -1 : 1, 1); cx.rotate(-0.25 + (1 - lv) * 0.25); cx.fillText(ic, 0, 0); cx.restore();
  glass(42 * s, -8 * s, s * 1.1, lv, -0.4 - (1 - lv) * 1.4, G.dr.col);
  if (stun > 0) { cx.font = `${40 * s}px serif`; cx.scale(flip ? -1 : 1, 1); cx.fillText('🤢', 0, -80 * s); }
  cx.restore();
}
function draw() {
  const { cx, W, H, K } = A;
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a2a14'); g.addColorStop(1, '#2a1408'); cx.fillStyle = g; cx.fillRect(-40, -40, W + 80, H + 80);
  // guirlandes
  for (let i = 0; i < 14; i++) { cx.fillStyle = `hsl(${i * 40 + A.t * 60},90%,60%)`; cx.beginPath(); cx.arc(W * i / 13, 118 + Math.sin(i * 1.3) * 10, 6, 0, 6.283); cx.fill(); }
  // foule (en paysage, plus bas pour passer sous les cœurs et la jauge du HUD)
  const fy = W > H ? Math.max(H * 0.27, 142) : H * 0.27;
  cx.font = `${34 * K}px serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const crowd = ['🐷', '🐮', '🐔', '🐸', '🐻', '🦊', '🐵', '🐼'];
  for (let i = 0; i < 10; i++) cx.fillText(crowd[i % 8], W * (i + 0.5) / 10, fy + Math.abs(Math.sin(A.t * 6 + i)) * -8 * (G.phase === 'go' ? 1 : 0.3));
  // table
  const ty = H * 0.62; cx.fillStyle = '#8a4a2a'; cx.fillRect(-40, ty, W + 80, 18 * K); cx.fillStyle = '#5a2a14'; cx.fillRect(-40, ty + 18 * K, W + 80, H);
  const s = Math.min(K, W / 380);
  drinker(W * 0.28, ty - 60 * s, '🐷', G.me, G.gulp, G.stun, s, false);
  if (G.opp) drinker(W * 0.72, ty - 60 * s, G.opp.ic, G.op, G.ogulp, G.ostun, s, true);
  // noms et niveaux
  cx.font = `900 ${15 * K}px Nunito`; cx.fillStyle = '#fff4dd';
  cx.fillText(A.LANG === 'fr' ? 'Toi' : 'You', W * 0.28, ty + 40 * K); if (G.opp) cx.fillText(oppName(G.opp), W * 0.72, ty + 40 * K);
  cx.font = `${40 * K}px 'Lilita One', cursive`; cx.fillStyle = '#ffcf3f'; cx.fillText('VS', W / 2, ty - 70 * s);
  // jauge de rot verticale
  const bx = W * 0.5 - 14 * K, by = ty + 70 * K, bh = Math.min(H - by - 30, 180 * K), bw = 28 * K;
  if (bh > 40) {
    cx.fillStyle = '#0006'; cx.fillRect(bx, by, bw, bh);
    cx.fillStyle = '#5ad16a88'; cx.fillRect(bx, by + bh * (1 - zoneHi()), bw, bh * (zoneHi() - zoneLo()));
    cx.fillStyle = G.m > zoneHi() ? '#e8303a' : inZone() ? '#5ad16a' : '#ffcf3f'; cx.fillRect(bx + 4, by + bh * (1 - G.m), bw - 8, bh * G.m);
    cx.strokeStyle = '#fff4dd'; cx.lineWidth = 3; cx.strokeRect(bx, by, bw, bh);
    cx.font = `${22 * K}px serif`; cx.fillText('🤢', bx + bw / 2, by - 14 * K);
  }
  if (G.phase === 'ready' && A.state === 'run') { cx.font = `${90 * K}px 'Lilita One', cursive`; cx.fillStyle = '#fff'; cx.strokeStyle = '#2a1408'; cx.lineWidth = 8; const n = String(Math.ceil(G.pt * 1.4)); cx.strokeText(n, W / 2, H * 0.45); cx.fillText(n, W / 2, H * 0.45); }
  cx.textBaseline = 'alphabetic';
  A.drawParts();
}
window.__descente = G;
})();
