// Sumo Cochon : un doigt. Tapote pour pousser l'adversaire hors du cercle.
// Quand il prépare une charge (❗), maintiens le doigt appuyé pour encaisser et contrer.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const TAU = Math.PI * 2;
const FOES = [
  { ch: '🐔', name: { fr: 'Poulet Maigrichon', en: 'Skinny Chicken' }, str: 0.18, charge: 0 },
  { ch: '🐑', name: { fr: 'Mouton Moelleux', en: 'Fluffy Sheep' }, str: 0.24, charge: 0.12 },
  { ch: '🐐', name: { fr: 'Bouc Têtu', en: 'Stubborn Goat' }, str: 0.3, charge: 0.18 },
  { ch: '🐮', name: { fr: 'Vache Lourde', en: 'Heavy Cow' }, str: 0.36, charge: 0.2 },
  { ch: '🐻', name: { fr: 'Ours Câlin', en: 'Hug Bear' }, str: 0.42, charge: 0.24 },
  { ch: '🦍', name: { fr: 'Gorille Grognon', en: 'Grumpy Gorilla' }, str: 0.48, charge: 0.28 },
  { ch: '🦏', name: { fr: 'Rhino Turbo', en: 'Turbo Rhino' }, str: 0.54, charge: 0.32 },
  { ch: '🐘', name: { fr: 'Éléphant Yokozuna', en: 'Yokozuna Elephant' }, str: 0.6, charge: 0.36 },
  { ch: '🤖', name: { fr: 'Robo-Sumo 3000', en: 'Robo-Sumo 3000' }, str: 0.68, charge: 0.4 },
  { ch: '🦖', name: { fr: 'T-Rex des Sumos', en: 'Sumo T-Rex' }, str: 0.76, charge: 0.45 },
];
let G = null;
const A = Arcade.create({
  id: 'sumo',
  title: { fr: ['Sumo', 'Cochon'], en: ['Sumo', 'Pig'] },
  colors: { a: '#ff4f4f', b: '#ffe14f', bg: '#f0d8a8' },
  revive: (A) => { G.lives = 1; newBout(A, false); },
  txt: {
    fr: { sub: 'Pousse-les tous hors du cercle !', tap: 'Tapote vite pour pousser !', brace: 'CHARGE ! Maintiens !', counter: 'CONTRE !', ouch: 'Aïe !', win: 'Hors du cercle !', lose: 'Éjecté…',
      vs: 'Combat', info: n => `Adversaires vaincus : ${n}` },
    en: { sub: 'Push them all out of the ring!', tap: 'Tap fast to push!', brace: 'CHARGE! Hold!', counter: 'COUNTER!', ouch: 'Ouch!', win: 'Out of the ring!', lose: 'Thrown out…',
      vs: 'Bout', info: n => `Opponents beaten: ${n}` },
  },
  ups: [
    { k: 'push', ic: '🍙', base: 60, max: 5, name: { fr: 'Riz au petit-déj', en: 'Rice breakfast' }, desc: { fr: 'Chaque tape pousse plus fort', en: 'Each tap pushes harder' } },
    { k: 'feet', ic: '🦶', base: 70, max: 5, name: { fr: 'Pieds ancrés', en: 'Rooted feet' }, desc: { fr: 'L\'adversaire te pousse moins', en: 'Opponents push you less' } },
    { k: 'belly', ic: '🫃', base: 220, max: 2, mul: 3, name: { fr: 'Gros bidon', en: 'Big belly' }, desc: { fr: 'Une défaite de plus autorisée', en: 'One more loss allowed' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Prime de tournoi', en: 'Tournament prize' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🐷', col: '#ffa3c0', belt: '#4a2a14', hat: '', name: { fr: 'Sumo', en: 'Sumo' } },
    { k: 'gold', price: 300, ic: '🥇', col: '#ffa3c0', belt: '#ffcf3f', hat: '', name: { fr: 'Ceinture dorée', en: 'Golden belt' } },
    { k: 'bun', price: 700, ic: '🍡', col: '#ffb8a0', belt: '#d8303a', hat: '🍡', name: { fr: 'Chignon brochette', en: 'Skewer bun' } },
    { k: 'ninja', price: 1400, ic: '🥷', col: '#ffa3c0', belt: '#222', hat: '🥷', name: { fr: 'Ninja lourd', en: 'Heavy ninja' } },
    { k: 'king', price: 2800, ic: '👑', col: '#ffd0a0', belt: '#b05aff', hat: '👑', name: { fr: 'Grand champion', en: 'Grand champion' } },
    { k: 'green', price: 5000, ic: '🥒', col: '#8aff9a', belt: '#2f8a3b', hat: '🥒', name: { fr: 'Cochon cornichon', en: 'Pickle pig' } },
  ],
  start(A) {
    G = { round: 0, wins: 0, lives: 1 + A.lv('belly'), bits: [] };
    newBout(A, true);
  },
  down(A) { press(A); },
  key(A, c, d) { if (d && (c === 'Space' || c === 'ArrowUp' || c === 'Enter')) press(A); if (c === 'Space' || c === 'ArrowUp' || c === 'Enter') G && (G.key = d); },
  update, draw,
  idle(A, dt) { if (!G) G = { menu: true, bits: [] }; },
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.wins : 0),
});

function foe() { const i = G.round - 1; const f = FOES[Math.min(i, FOES.length - 1)]; const loop = Math.max(0, i - FOES.length + 1); return { ...f, str: f.str + loop * 0.06, charge: Math.min(0.6, f.charge + loop * 0.03) }; }

function newBout(A, next) {
  if (next) G.round++;
  G.f = foe(); G.x = 0; G.phase = 'intro'; G.t = 1.1; G.taps = 0; G.charge = null; G.cd = rnd(1.5, 3); G.fly = null; G.squash = 0; G.fsquash = 0;
  A.banner(A.t().vs + ' ' + G.round, A.nm(G.f.name));
  A.mid(G.round, A.nm(G.f.name));
}

const holding = () => A.ptr.down || G.key;

function press(A) {
  if (!G || G.menu || G.phase !== 'fight') return;
  if (G.charge && G.charge.t > 0) return; // pendant la charge, il faut maintenir
  G.x += 0.06 * (1 + A.lv('push') * 0.08); G.squash = 0.12; G.taps++;
  A.Snd.tone('square', 180 + rnd(0, 60), 120, 0.05, 0.08);
  if (G.taps === 1) A.hint('');
}

function update(A, dt) {
  for (const b of G.bits) { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt; }
  G.bits = G.bits.filter(b => b.l > 0);
  G.squash = Math.max(0, G.squash - dt); G.fsquash = Math.max(0, G.fsquash - dt);
  if (G.phase === 'intro') { G.t -= dt; if (G.t <= 0) { G.phase = 'fight'; if (G.round === 1) A.hint(A.t().tap); } return; }
  if (G.phase === 'end') {
    if (G.fly) { G.fly.vy += 1500 * dt; G.fly.x += G.fly.vx * dt; G.fly.y += G.fly.vy * dt; G.fly.r += G.fly.vr * dt; }
    G.t -= dt;
    if (G.t <= 0) {
      if (G.won) newBout(A, true);
      else if (G.lives <= 0) { G.phase = 'dead'; A.die(); }
      else newBout(A, false);
    }
    return;
  }
  // poussée continue de l'adversaire
  const resist = 1 - A.lv('feet') * 0.07;
  G.x -= G.f.str * 0.85 * resist * (0.8 + 0.4 * Math.sin(A.time * 2.3)) * dt;
  // charges
  if (G.charge) {
    const c = G.charge;
    if (c.t > 0) { c.t -= dt; if (holding()) c.held += dt; if (c.t <= 0) hit(A); }
    else { c.after -= dt; if (c.after <= 0) G.charge = null; }
  } else if (G.f.charge > 0) {
    G.cd -= dt;
    if (G.cd <= 0) { G.charge = { t: Math.max(0.55, 0.9 - G.round * 0.02), held: 0, after: 0.35 }; G.cd = rnd(2.2, 4.2) * (1 - G.f.charge * 0.6); A.Snd.tone('sawtooth', 300, 600, 0.25, 0.15); A.hint(A.t().brace); }
  }
  if (G.x >= 1) endBout(A, true);
  else if (G.x <= -1) endBout(A, false);
}

function hit(A) {
  const c = G.charge; A.hint('');
  const ok = holding() && c.held > 0.18;
  if (ok) { G.x += 0.22; G.fsquash = 0.25; A.Snd.hit(); A.FX.shake = 10; A.FX.text(A.W / 2, A.H * 0.3, A.t().counter, '#ffe14f', 32); burst(['#fff', '#ffe14f'], 14); A.run.score += 1; }
  else { G.x -= 0.25 + G.f.charge * 0.4; G.squash = 0.3; A.Snd.hit(); A.FX.shake = 14; A.FX.text(A.W / 2, A.H * 0.3, A.t().ouch, '#ff6b6b', 30); if (navigator.vibrate) try { navigator.vibrate(80); } catch (e) {} }
}

function burst(cols, n) { const { cx0, gy, s } = geo(); for (let i = 0; i < n; i++) G.bits.push({ x: cx0 + G.x * 0, y: gy - 60 * s, vx: rnd(-300, 300), vy: rnd(-500, -100), l: rnd(0.4, 0.9), c: pick(cols), r: rnd(2, 6) }); }

function endBout(A, won) {
  const { cx0, R, gy, s } = geo();
  G.phase = 'end'; G.won = won; G.t = 1.5; G.charge = null; A.hint('');
  const mid = cx0 + G.x * R * 0.55;
  if (won) {
    G.wins++; const pts = 10 + G.round * 5; A.run.score += pts;
    const c = Math.round((4 + G.round * 2) * (1 + A.lv('gold') * 0.2)); A.run.coins += c;
    G.fly = { foe: true, x: mid + 70 * s, y: gy - 70 * s, vx: rnd(500, 800) * s, vy: -rnd(600, 900) * s, r: 0, vr: rnd(6, 14) };
    A.Snd.boom(); A.Snd.win(); A.FX.shake = 16; A.banner(A.t().win, '+' + pts + ' · +' + c + ' 🪙');
    for (let i = 0; i < 26; i++) G.bits.push({ x: mid + 60 * s, y: gy - 50 * s, vx: rnd(-200, 500), vy: rnd(-600, -100), l: rnd(0.5, 1.1), c: pick(['#e8d0a0', '#fff', '#c8a070']), r: rnd(2, 6) });
    if (G.round % 5 === 0) A.Portal?.happy?.();
  } else {
    G.lives--;
    G.fly = { foe: false, x: mid - 70 * s, y: gy - 70 * s, vx: -rnd(500, 800) * s, vy: -rnd(600, 900) * s, r: 0, vr: -rnd(6, 14) };
    A.Snd.boom(); A.Snd.lose(); A.FX.shake = 16; A.banner(A.t().lose, G.lives > 0 ? '❤️ ' + G.lives : '');
  }
}

// ---------- dessin ----------
function geo() { const W = A.W, H = A.H, s = Math.min(W / 400, H / 760); return { s, cx0: W / 2, gy: H * 0.62, R: Math.min(W * 0.36, 200 * s) }; }

function sumoPig(cx, x, y, r, sk, face, sq) {
  cx.save(); cx.translate(x, y); cx.scale(1 + sq, 1 - sq);
  cx.strokeStyle = '#4a2a14'; cx.lineWidth = Math.max(2, r * 0.07);
  cx.fillStyle = '#e07a9a';
  for (const s of [-1, 1]) { cx.beginPath(); cx.ellipse(s * r * 0.5, -r * 0.15, r * 0.25, r * 0.32, 0, 0, TAU); cx.fill(); cx.stroke(); }
  cx.fillStyle = sk.col; cx.beginPath(); cx.ellipse(0, -r * 0.75, r * 0.95, r * 0.8, 0, 0, TAU); cx.fill(); cx.stroke();
  cx.fillStyle = sk.belt; cx.fillRect(-r * 0.9, -r * 0.45, r * 1.8, r * 0.22); cx.strokeRect(-r * 0.9, -r * 0.45, r * 1.8, r * 0.22);
  cx.fillStyle = sk.col; for (const s of [-1, 1]) { cx.beginPath(); cx.ellipse(s * r * 0.95, -r * 0.95, r * 0.22, r * 0.4, s * 0.6, 0, TAU); cx.fill(); cx.stroke(); }
  Arcade.pig(cx, r * 0.15, -r * 1.6, r * 0.55, { col: sk.col, hat: sk.hat, face, flip: false });
  cx.restore();
}

function draw(A, cx) {
  const W = A.W, H = A.H, { s, cx0, gy, R } = geo();
  // salle : murs, bannières, lanternes
  cx.fillStyle = '#7a3a2a'; cx.fillRect(-20, -20, W + 40, gy);
  cx.fillStyle = '#5a2a1a'; for (let x = 0; x < W; x += 60 * s) cx.fillRect(x, 0, 6 * s, gy);
  for (let i = 0; i < 4; i++) { const x = W * (0.15 + i * 0.23); cx.fillStyle = ['#d8303a', '#3fa9ff', '#ffcf3f', '#5ad16a'][i]; cx.fillRect(x - 14 * s, H * 0.06, 28 * s, H * 0.16); Arcade.emoji(cx, '🏮', x, H * 0.04 + 10 * s, 26 * s); }
  // public
  for (let i = 0; i < 14; i++) { const x = (i + 0.5) * W / 14, y = gy - 120 * s + (i % 2) * 14 * s + Math.sin(A.time * 5 + i) * (G && G.phase === 'end' ? 6 : 1.5); Arcade.emoji(cx, ['🐷', '🐮', '🐔', '🐑', '🐸'][i % 5], x, y, 26 * s); }
  // dohyo (vu de côté)
  cx.fillStyle = '#c8a070'; cx.beginPath(); cx.moveTo(-20, gy + 30 * s); cx.lineTo(W + 20, gy + 30 * s); cx.lineTo(W + 20, H + 20); cx.lineTo(-20, H + 20); cx.fill();
  cx.fillStyle = '#e8d0a0'; cx.beginPath(); cx.ellipse(cx0, gy, R + 30 * s, 36 * s, 0, 0, TAU); cx.fill();
  cx.strokeStyle = '#8a5a2a'; cx.lineWidth = 6 * s; cx.beginPath(); cx.ellipse(cx0, gy, R, 26 * s, 0, 0, TAU); cx.stroke();
  cx.fillStyle = '#b88a50'; cx.fillRect(cx0 - R - 30 * s, gy, (R + 30 * s) * 2, 30 * s);
  cx.fillStyle = '#fff'; cx.fillRect(cx0 - 22 * s, gy - 3 * s, 4 * s, 10 * s); cx.fillRect(cx0 + 18 * s, gy - 3 * s, 4 * s, 10 * s);
  const sk = A.skin(), r = 46 * s;
  if (!G || G.menu) {
    const b = Math.sin(A.time * 3) * 0.05;
    sumoPig(cx, cx0 - 70 * s, gy, r, sk, 'angry', b);
    Arcade.emoji(cx, '🐻', cx0 + 80 * s, gy - 70 * s, 120 * s);
    A.FX.draw(cx); return;
  }
  const mid = cx0 + G.x * R * 0.55;
  // jauge de position
  const bw = W * 0.7, bx = (W - bw) / 2, by = H * 0.9;
  cx.fillStyle = '#0005'; cx.beginPath(); cx.roundRect(bx, by, bw, 16 * s, 8 * s); cx.fill();
  cx.fillStyle = '#ff6b9a'; cx.beginPath(); cx.roundRect(bx, by, bw * (G.x + 1) / 2, 16 * s, 8 * s); cx.fill();
  cx.fillStyle = '#fff'; cx.fillRect(bx + bw / 2 - 1, by - 4 * s, 2, 24 * s);
  Arcade.emoji(cx, '🐷', bx - 16 * s, by + 8 * s, 22 * s); Arcade.emoji(cx, G.f.ch, bx + bw + 16 * s, by + 8 * s, 22 * s);
  // combattants
  const shake = G.phase === 'fight' ? Math.sin(A.time * 40) * 2 * s : 0;
  if (G.fly && !G.fly.foe) { cx.save(); cx.translate(G.fly.x, G.fly.y); cx.rotate(G.fly.r); sumoPig(cx, 0, r * 0.7, r, sk, 'hurt', 0); cx.restore(); }
  else sumoPig(cx, mid - 44 * s + shake, gy, r, sk, G.charge && G.charge.t > 0 ? 'angry' : G.squash > 0.2 ? 'hurt' : 'happy', -G.squash * 0.6 + (G.charge && holding() ? 0.06 : 0));
  const fs = 112 * s * (1 + G.fsquash * 0.3);
  if (G.fly && G.fly.foe) Arcade.emoji(cx, G.f.ch, G.fly.x, G.fly.y, fs, G.fly.r);
  else {
    const lean = G.charge && G.charge.t > 0 ? 18 * s * (1 - G.charge.t) : 0;
    Arcade.emoji(cx, G.f.ch, mid + 52 * s - shake + lean * -0.5, gy - fs * 0.42, fs, -0.1 - (G.charge && G.charge.t > 0 ? 0.25 : 0));
    if (G.charge && G.charge.t > 0) { const k = 1 + Math.sin(A.time * 30) * 0.1; Arcade.emoji(cx, '❗', mid + 52 * s, gy - fs - 10 * s, 50 * s * k); }
  }
  // poussière
  for (const b of G.bits) { cx.globalAlpha = clamp(b.l * 2, 0, 1); cx.fillStyle = b.c; cx.beginPath(); cx.arc(b.x, b.y, b.r * s, 0, TAU); cx.fill(); } cx.globalAlpha = 1;
  // cercle de maintien pendant la charge
  if (G.charge && G.charge.t > 0) {
    const p = clamp(G.charge.held / 0.18, 0, 1);
    cx.strokeStyle = '#fff6'; cx.lineWidth = 8 * s; cx.beginPath(); cx.arc(W / 2, H * 0.74, 26 * s, 0, TAU); cx.stroke();
    cx.strokeStyle = '#ffe14f'; cx.beginPath(); cx.arc(W / 2, H * 0.74, 26 * s, -Math.PI / 2, -Math.PI / 2 + p * TAU); cx.stroke();
    Arcade.emoji(cx, '✋', W / 2, H * 0.74, 26 * s);
  }
  for (let i = 0; i < G.lives; i++) Arcade.emoji(cx, '❤️', W - 22 * s - i * 26 * s, H - 24 * s, 20 * s);
  A.FX.draw(cx);
}
})();
