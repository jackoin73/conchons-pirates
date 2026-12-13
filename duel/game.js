// Duel de Cochons : duel d'artillerie au tour par tour contre une série d'adversaires. Tire en arrière pour viser, attention au vent.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const WH = 600, GRAV = 620, GY = 470;
const FOES = [
  { ch: '🐔', name: { fr: 'Poulet Rageur', en: 'Angry Chicken' }, hp: 60, s: 70 },
  { ch: '🐺', name: { fr: 'Loup Affamé', en: 'Hungry Wolf' }, hp: 80, s: 80 },
  { ch: '🧑‍🌾', name: { fr: 'Fermier Grincheux', en: 'Grumpy Farmer' }, hp: 100, s: 90 },
  { ch: '🐻', name: { fr: 'Ours Mal Léché', en: 'Rude Bear' }, hp: 130, s: 95 },
  { ch: '🤡', name: { fr: 'Clown Douteux', en: 'Dodgy Clown' }, hp: 150, s: 90 },
  { ch: '🧑‍🍳', name: { fr: 'Le Boucher', en: 'The Butcher' }, hp: 180, s: 100 },
  { ch: '🤖', name: { fr: 'Robot Charcutier', en: 'Deli Robot' }, hp: 220, s: 100 },
  { ch: '👽', name: { fr: 'Extraterrestre Végan', en: 'Vegan Alien' }, hp: 260, s: 95 },
];
let G = null;
const A = Arcade.create({
  id: 'duel',
  title: { fr: ['Duel de', 'Cochons'], en: ['Pig', 'Duel'] },
  colors: { a: '#ff7a3f', b: '#ffe14f', bg: '#8ad0ff' },
  revive: (A) => { G.hp = G.max; G.turn = 'me'; G.proj = null; A.hint(''); },
  txt: {
    fr: { sub: 'Tire en arrière, vise, lâche… et bombarde-les !', tap: 'Tire en arrière depuis le cochon, puis lâche', wind: 'Vent', you: 'TOI', vs: 'contre', head: 'EN PLEINE TÊTE !', miss: 'Raté !', ko: 'K.-O. !', next: 'Adversaire suivant', foeTurn: 'À lui de tirer…',
      info: n => `Adversaires battus : ${n}` },
    en: { sub: 'Pull back, aim, release… and bombard them!', tap: 'Pull back from the pig, then release', wind: 'Wind', you: 'YOU', vs: 'vs', head: 'HEADSHOT!', miss: 'Missed!', ko: 'K.O.!', next: 'Next opponent', foeTurn: 'Their turn…',
      info: n => `Opponents beaten: ${n}` },
  },
  ups: [
    { k: 'power', ic: '💥', base: 70, max: 6, name: { fr: 'Gros bras', en: 'Big arms' }, desc: { fr: '+15 % de dégâts', en: '+15% damage' } },
    { k: 'armor', ic: '🛡️', base: 70, max: 6, name: { fr: 'Bedaine', en: 'Big belly' }, desc: { fr: '+15 points de vie', en: '+15 health' } },
    { k: 'aim', ic: '🎯', base: 90, max: 4, name: { fr: 'Œil de lynx', en: 'Eagle eye' }, desc: { fr: 'Trajectoire affichée plus longue', en: 'Longer trajectory preview' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Prime', en: 'Bounty' }, desc: { fr: '+20 % de pièces', en: '+20% coins' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🍅', ammo: '🍅', name: { fr: 'Tomate pourrie', en: 'Rotten tomato' } },
    { k: 'bread', price: 300, ic: '🥖', ammo: '🥖', name: { fr: 'Baguette rassie', en: 'Stale baguette' } },
    { k: 'fish', price: 800, ic: '🐟', ammo: '🐟', name: { fr: 'Poisson pas frais', en: 'Old fish' } },
    { k: 'cheese', price: 1500, ic: '🧀', ammo: '🧀', name: { fr: 'Fromage qui pue', en: 'Stinky cheese' } },
    { k: 'shoe', price: 3000, ic: '🩴', ammo: '🩴', name: { fr: 'Tong de papi', en: 'Grandpa flip-flop' } },
    { k: 'cake', price: 6000, ic: '🎂', ammo: '🎂', name: { fr: 'Gâteau d’anniversaire', en: 'Birthday cake' } },
  ],
  start(A) {
    G = { stage: 0, max: 100 + A.lv('armor') * 15, hp: 0, beaten: 0 };
    G.hp = G.max; nextFoe(A);
    A.hint(A.t().tap);
  },
  down(A, x, y) { if (G.turn === 'me' && !G.proj) { G.aim = { sx: x, sy: y, x, y }; } },
  move(A, x, y, d) { if (d && G.aim) { G.aim.x = x; G.aim.y = y; } },
  up(A) { if (G.aim) { const v = aimVel(); G.aim = null; if (v) { shoot(A, true, v.vx, v.vy); A.hint(''); } } },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? G.beaten : 0),
  fmtScore: s => String(s),
});

const WWf = () => A.W < A.H ? 620 : 1000;
const k = () => Math.min(A.W / WWf(), A.H / WH);
const off = () => ({ x: (A.W - WWf() * k()) / 2, y: (A.H - WH * k()) * 0.7 });
const toS = (x, y) => { const o = off(), K = k(); return { x: o.x + x * K, y: o.y + y * K }; };
const ME = { x: 120, y: GY - 34 };
const FOE = { get x() { return WWf() - 120; }, y: GY - 40 };

function nextFoe(A) {
  const f = FOES[G.stage % FOES.length], lap = Math.floor(G.stage / FOES.length);
  G.foe = { ...f, max: Math.round(f.hp * (1 + lap * 0.6)), hp: 0, skill: Math.min(0.92, 0.35 + G.stage * 0.07) };
  G.foe.hp = G.foe.max; G.turn = 'me'; G.proj = null; G.wind = rnd(-1, 1) * Math.min(1, 0.3 + G.stage * 0.1);
  A.mid(A.nm(f.name), A.t().vs);
}
function aimVel() {
  const a = G.aim, K = k(); let dx = (a.sx - a.x) / K, dy = (a.sy - a.y) / K;
  const d = Math.hypot(dx, dy); if (d < 15) return null;
  const m = Math.min(d, 260) / d; return { vx: dx * m * 3.4, vy: dy * m * 3.4 };
}
function shoot(A, mine, vx, vy) {
  const from = mine ? ME : FOE;
  G.proj = { x: from.x + (mine ? 30 : -30), y: from.y - 40, vx, vy, r: 0, mine, ammo: mine ? A.skin().ammo || '🍅' : pick(['🥔', '🥬', '🦴', '🥚']), t: 0 };
  G.turn = 'fly'; A.Snd.whoosh();
}
function foeShoot(A) {
  // l'adversaire cherche la bonne vitesse par simulation, puis se trompe un peu
  const ang = rnd(0.7, 1.05);
  let best = null, bd = 1e9;
  for (let v = 250; v <= 900; v += 10) {
    const vx = -Math.cos(ang) * v, vy = -Math.sin(ang) * v;
    const p = simulate(FOE.x - 30, FOE.y - 40, vx, vy), d = Math.abs(p - ME.x);
    if (d < bd) { bd = d; best = { vx, vy }; }
  }
  const err = (1 - G.foe.skill) * rnd(-0.35, 0.35);
  shoot(A, false, best.vx * (1 + err), best.vy * (1 + err * 0.5));
}
function simulate(x, y, vx, vy) { for (let i = 0; i < 600; i++) { const dt = 1 / 60; vx += G.wind * 140 * dt; vy += GRAV * dt; x += vx * dt; y += vy * dt; if (y > GY - 20) return x; } return x; }

function update(A, dt) {
  const p = G.proj;
  if (G.turn === 'foeWait') { G.wait -= dt; if (G.wait <= 0) foeShoot(A); return; }
  if (!p) return;
  p.t += dt; p.vx += G.wind * 140 * dt; p.vy += GRAV * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 10;
  const tgt = p.mine ? FOE : ME, size = p.mine ? G.foe.s : 70;
  const body = Math.hypot(p.x - tgt.x, p.y - tgt.y), head = Math.hypot(p.x - tgt.x, p.y - (tgt.y - size * 0.42));
  let hit = 0;
  if (p.t > 0.15) { if (head < size * 0.22) hit = 2; else if (body < size * 0.45) hit = 1; }
  const s = toS(p.x, p.y);
  if (hit) {
    let dmg = p.mine ? Math.round((22 + rnd(0, 6)) * (1 + A.lv('power') * 0.15)) : Math.round(14 + G.stage * 2.5 + rnd(0, 6));
    if (hit === 2) { dmg *= 2; A.banner(A.t().head); if (p.mine) { A.run.coins += 3; A.Portal?.happy?.(); } }
    A.Snd.splat(); A.Snd.hit(); A.FX.shake = hit === 2 ? 14 : 8; A.FX.burst(s.x, s.y, ['#ff4f4f', '#ffd34f', '#fff', '#8ad06a'], 26, 320, 0.8, 6);
    A.FX.text(s.x, s.y - 40, '-' + dmg, '#ff6b6b', 34);
    if (p.mine) G.foe.hp -= dmg; else G.hp -= dmg;
    G.hitT = 0.4; G.hitWho = p.mine ? 'foe' : 'me';
    endShot(A);
  } else if (p.y > GY - 6 || p.x < -200 || p.x > WWf() + 200) {
    A.Snd.splat(); if (p.y > GY - 6) A.FX.burst(s.x, s.y, ['#8a5a2a', '#6ac04f'], 12, 200, 0.6, 5);
    if (p.mine) A.FX.text(s.x, s.y - 30, A.t().miss, '#fff', 24);
    endShot(A);
  }
}
function endShot(A) {
  const mine = G.proj.mine; G.proj = null;
  if (G.foe.hp <= 0) {
    G.beaten++; A.run.score = G.beaten; const c = Math.round((10 + G.stage * 5) * (1 + A.lv('gold') * 0.2)); A.run.coins += c;
    A.banner(A.t().ko, '+' + c + ' 🪙'); A.Snd.win(); const s = toS(FOE.x, FOE.y); A.FX.emo(s.x, s.y, G.foe.ch, 1, 500, 1.4, G.foe.s * k()); A.FX.emo(s.x, s.y, '⭐', 6, 300, 1, 24);
    G.turn = 'ko'; G.hp = Math.min(G.max, G.hp + G.max * 0.35);
    setTimeout(() => { if (A.state === 'play' && G) { G.stage++; nextFoe(A); A.banner(A.t().next, A.nm(G.foe.name)); } }, 1600);
    return;
  }
  if (G.hp <= 0) { G.hp = 0; G.turn = 'dead'; A.Snd.lose(); setTimeout(() => A.die(), 700); return; }
  G.wind = clamp(G.wind + rnd(-0.3, 0.3), -1, 1);
  if (mine) { G.turn = 'foeWait'; G.wait = 0.9; A.hint(''); }
  else G.turn = 'me';
}

function bar(cx, x, y, w, v, max, col) { cx.fillStyle = '#0007'; cx.fillRect(x - w / 2 - 2, y - 2, w + 4, 14); cx.fillStyle = col; cx.fillRect(x - w / 2, y, w * clamp(v / max, 0, 1), 10); }

function draw(A, cx) {
  const W = A.W, H = A.H, K = k();
  const sky = cx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#5ab0ff'); sky.addColorStop(1, '#cdeeff'); cx.fillStyle = sky; cx.fillRect(-20, -20, W + 40, H + 40);
  // nuages qui suivent le vent
  const wind = G ? G.wind : 0.3;
  cx.fillStyle = '#ffffffcc';
  for (let i = 0; i < 4; i++) { const x = ((i * 300 + A.time * 30 * (wind + 0.2)) % (W + 200)) - 100, y = 60 + i * 35; cx.beginPath(); cx.arc(x, y, 26, 0, 6.283); cx.arc(x + 28, y - 10, 30, 0, 6.283); cx.arc(x + 58, y, 24, 0, 6.283); cx.fill(); }
  const g0 = toS(0, GY);
  cx.fillStyle = '#6ac04f'; cx.fillRect(-20, g0.y, W + 40, H);
  cx.fillStyle = '#5aa83f'; for (const hx of [ME.x, FOE.x]) { const h = toS(hx, GY); cx.beginPath(); cx.ellipse(h.x, h.y + 4, 110 * K, 34 * K, 0, Math.PI, 0); cx.fill(); }
  if (!G) {
    const m = toS(ME.x, ME.y), f = toS(FOE.x, FOE.y);
    Arcade.pig(cx, m.x, m.y, 30 * K, { face: 'angry' }); Arcade.emoji(cx, '🐺', f.x, f.y, 80 * K, 0, 1, false);
    const t = (A.time % 2) / 2, x = ME.x + (FOE.x - ME.x) * t, y = ME.y - 40 - Math.sin(t * Math.PI) * 260, s = toS(x, y); Arcade.emoji(cx, '🍅', s.x, s.y, 30 * K, A.time * 8);
    return;
  }
  // cochon joueur
  const m = toS(ME.x, ME.y), shakeMe = G.hitT > 0 && G.hitWho === 'me' ? Math.sin(A.time * 60) * 5 : 0;
  Arcade.pig(cx, m.x + shakeMe, m.y, 34 * K, { face: G.hp <= 0 ? 'hurt' : G.turn === 'me' ? 'angry' : 'happy', hat: '🪖' });
  bar(cx, m.x, m.y - 75 * K, 90 * K, G.hp, G.max, '#5ad16a');
  // adversaire
  const f = toS(FOE.x, FOE.y), shakeF = G.hitT > 0 && G.hitWho === 'foe' ? Math.sin(A.time * 60) * 6 : 0;
  if (G.turn !== 'ko') Arcade.emoji(cx, G.foe.ch, f.x + shakeF, f.y, G.foe.s * K, G.hitT > 0 && G.hitWho === 'foe' ? 0.2 : 0);
  bar(cx, f.x, f.y - G.foe.s * 0.75 * K, 90 * K, G.foe.hp, G.foe.max, '#ff4f6a');
  if (G.hitT > 0) G.hitT -= 1 / 60;
  // vent
  cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = '16px "Lilita One",cursive'; cx.fillStyle = '#fff'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 4;
  const wtxt = A.t().wind + ' ' + (G.wind > 0.05 ? '→'.repeat(1 + Math.round(Math.abs(G.wind) * 2)) : G.wind < -0.05 ? '←'.repeat(1 + Math.round(Math.abs(G.wind) * 2)) : '·');
  cx.strokeText(wtxt, W / 2, 84); cx.fillText(wtxt, W / 2, 84);
  if (G.turn === 'foeWait') { cx.strokeText(A.t().foeTurn, W / 2, 108); cx.fillText(A.t().foeTurn, W / 2, 108); }
  // visée : trajectoire en pointillés
  if (G.aim) {
    const v = aimVel();
    if (v) {
      let x = ME.x + 30, y = ME.y - 40, vx = v.vx, vy = v.vy; const T = 0.35 + A.lv('aim') * 0.15;
      cx.fillStyle = '#fff';
      for (let t = 0; t < T; t += 1 / 60) { vx += G.wind * 140 / 60; vy += GRAV / 60; x += vx / 60; y += vy / 60; if ((t * 60 | 0) % 4 === 0) { const s = toS(x, y); cx.globalAlpha = 1 - t / T; cx.beginPath(); cx.arc(s.x, s.y, 4, 0, 6.283); cx.fill(); } }
      cx.globalAlpha = 1;
      const pw = Math.hypot(v.vx, v.vy) / (260 * 3.4); cx.fillStyle = '#0007'; cx.fillRect(m.x - 40 * K, m.y + 40 * K, 80 * K, 8); cx.fillStyle = `hsl(${120 - pw * 120},90%,50%)`; cx.fillRect(m.x - 40 * K, m.y + 40 * K, 80 * K * pw, 8);
    }
  }
  if (G.proj) { const s = toS(G.proj.x, G.proj.y); Arcade.emoji(cx, G.proj.ammo, s.x, s.y, 34 * K, G.proj.r); }
  A.FX.draw(cx);
}
})();
