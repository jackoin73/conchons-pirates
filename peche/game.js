// Pêche Profonde : l'hameçon descend en évitant les poissons, puis remonte en attrapant tout ce qu'il touche.
'use strict';
(() => {
const { rnd, clamp, pick } = Arcade;
const PX = 9; // pixels par mètre
const KINDS = [
  { ch: '🐟', v: 1, d0: 0, d1: 120, s: 30 }, { ch: '🐠', v: 2, d0: 10, d1: 160, s: 30 }, { ch: '🥾', v: 0, d0: 20, d1: 400, s: 28 },
  { ch: '🐡', v: 4, d0: 60, d1: 260, s: 32 }, { ch: '🦑', v: 6, d0: 100, d1: 360, s: 34 }, { ch: '🧦', v: 0, d0: 80, d1: 600, s: 26 },
  { ch: '🦞', v: 8, d0: 160, d1: 460, s: 34 }, { ch: '🐙', v: 10, d0: 200, d1: 560, s: 40 }, { ch: '🦈', v: 25, d0: 300, d1: 900, s: 62 },
  { ch: '🐋', v: 40, d0: 420, d1: 1200, s: 80 }, { ch: '🐳', v: 60, d0: 560, d1: 1400, s: 90 }, { ch: '💎', v: 100, d0: 650, d1: 1400, s: 30 },
];
let G = null; window.__G = () => G;
const A = Arcade.create({
  id: 'peche',
  title: { fr: ['Pêche', 'Profonde'], en: ['Deep', 'Fishing'] },
  colors: { a: '#2a8adf', b: '#ffd34f', bg: '#0a3a6a' },
  txt: {
    fr: { sub: 'Descends sans rien toucher… puis attrape tout en remontant !', tap: 'Glisse pour éviter les poissons', up: 'Remonte et attrape tout !', depth: 'm', full: 'FILET PLEIN !',
      info: (d, n) => `Profondeur : ${d} m · Prises : ${n}`, res: ['Petite pêche', 'Belle pêche !', 'Pêche miraculeuse !', 'Roi des océans !'] },
    en: { sub: 'Go down without touching anything… then catch everything on the way up!', tap: 'Drag to dodge the fish', up: 'Reel up and catch everything!', depth: 'm', full: 'NET FULL!',
      info: (d, n) => `Depth: ${d} m · Catch: ${n}`, res: ['Small catch', 'Nice catch!', 'Miraculous catch!', 'King of the seas!'] },
  },
  ups: [
    { k: 'line', ic: '🧵', base: 50, max: 8, mul: 1.9, name: { fr: 'Ligne', en: 'Line' }, desc: { fr: '+70 m de profondeur max', en: '+70 m max depth' } },
    { k: 'net', ic: '🥅', base: 60, max: 8, mul: 1.8, name: { fr: 'Filet', en: 'Net' }, desc: { fr: '+3 prises par descente', en: '+3 catches per dive' } },
    { k: 'armor', ic: '🛡️', base: 120, max: 4, mul: 2.4, name: { fr: 'Hameçon blindé', en: 'Armored hook' }, desc: { fr: 'Ignore un poisson de plus en descendant', en: 'Ignore one more fish on the way down' } },
    { k: 'gold', ic: '💰', base: 80, max: 5, name: { fr: 'Poissonnier', en: 'Fishmonger' }, desc: { fr: '+20 % de prix de vente', en: '+20% selling price' } },
  ],
  skins: [
    { k: 'base', price: 0, ic: '🎣', bait: '🪱', name: { fr: 'Ver de terre', en: 'Worm' } },
    { k: 'sausage', price: 300, ic: '🌭', bait: '🌭', name: { fr: 'Saucisse', en: 'Sausage' } },
    { k: 'pizza', price: 800, ic: '🍕', bait: '🍕', name: { fr: 'Part de pizza', en: 'Pizza slice' } },
    { k: 'duck', price: 1500, ic: '🦆', bait: '🦆', name: { fr: 'Canard en plastique', en: 'Rubber duck' } },
    { k: 'phone', price: 3000, ic: '📱', bait: '📱', name: { fr: 'Vieux téléphone', en: 'Old phone' } },
    { k: 'pig', price: 6000, ic: '🐷', bait: '🐽', name: { fr: 'Groin de secours', en: 'Spare snout' } },
  ],
  start(A) {
    const max = 80 + A.lv('line') * 70;
    G = { phase: 'down', d: 0, max, x: A.W / 2, tx: A.W / 2, cap: 5 + A.lv('net') * 3, armor: A.lv('armor'), caught: [], fish: [], t: 0, sell: 0, deepest: 0 };
    for (let d = 15; d < max + 60; d += rnd(5, 8)) {
      const opts = KINDS.filter(k => d >= k.d0 && d <= k.d1), k = pick(opts);
      G.fish.push({ k, y: d * PX, x: rnd(20, A.W - 20), vx: rnd(30, 90) * (Math.random() < 0.5 ? 1 : -1) * (1 + d / 600), ph: rnd(0, 6) });
    }
    A.hint(A.t().tap); setTimeout(() => A.hint(''), 2000); A.Snd.whoosh();
  },
  down(A, x) { if (G) G.tx = x; },
  move(A, x, y, d) { if (G && d) G.tx = x; },
  update, draw,
  menu(A) { G = null; },
  info: (A) => A.t().info(G ? Math.floor(G.deepest) : 0, G ? G.caught.length : 0),
  fmtScore: s => s + ' 🐟',
});

function startUp(A) { G.phase = 'up'; A.banner(A.t().up); A.Snd.up(); G.deepest = G.d; }

function update(A, dt) {
  G.t += dt;
  if (A.keys.ArrowLeft || A.keys.KeyA || A.keys.KeyQ) G.tx -= 420 * dt;
  if (A.keys.ArrowRight || A.keys.KeyD) G.tx += 420 * dt;
  G.tx = clamp(G.tx, 16, A.W - 16); G.x += (G.tx - G.x) * Math.min(1, dt * 12);
  for (const f of G.fish) { if (f.got) continue; f.x += f.vx * dt; if (f.x < 10 || f.x > A.W - 10) { f.vx = -f.vx; f.x = clamp(f.x, 10, A.W - 10); } }
  const hy = G.d * PX;
  if (G.phase === 'down') {
    G.d += (22 + G.d * 0.03) * dt;
    A.mid(Math.floor(G.d) + ' ' + A.t().depth, '/ ' + G.max + ' m');
    if (G.d >= G.max) { G.d = G.max; startUp(A); return; }
    for (const f of G.fish) {
      if (f.got || f.hit) continue;
      if (Math.abs(f.y - hy) < f.k.s * 0.4 && Math.abs(f.x - G.x) < f.k.s * 0.45 + 6) {
        if (G.armor > 0) { G.armor--; f.hit = true; A.Snd.tap(); A.FX.text(f.x, A.H * 0.35 - 30, '🛡️', '#fff'); continue; }
        catchFish(A, f); startUp(A); A.FX.shake = 6; return;
      }
    }
  } else if (G.phase === 'up') {
    G.d -= (55 + G.d * 0.08) * dt;
    A.mid(Math.max(0, Math.floor(G.d)) + ' ' + A.t().depth, G.caught.length + ' / ' + G.cap);
    if (G.caught.length < G.cap) for (const f of G.fish) {
      if (f.got || f.k.v === undefined) continue;
      if (Math.abs(f.y - hy) < f.k.s * 0.5 + 8 && Math.abs(f.x - G.x) < f.k.s * 0.5 + 10) { catchFish(A, f); if (G.caught.length >= G.cap) { A.banner(A.t().full); break; } }
    }
    if (G.d <= 0) { G.d = 0; G.phase = 'sell'; G.sell = 0; G.si = 0; A.Snd.splat(); }
  } else if (G.phase === 'sell') {
    G.sell -= dt;
    if (G.sell <= 0) {
      if (G.si < G.caught.length) {
        const f = G.caught[G.si++], v = Math.round(f.k.v * (1 + A.lv('gold') * 0.2));
        A.run.coins += v; A.run.score++; G.sell = Math.max(0.06, 0.25 - G.si * 0.01);
        const x = rnd(A.W * 0.25, A.W * 0.75), y = A.H * 0.3;
        A.FX.emo(x, y, f.k.ch, 1, 250, 0.9, f.k.s * 0.9); A.FX.text(x, y - 30, v ? '+' + v + ' 🪙' : '🤢', v ? '#ffe14f' : '#aaa', 22);
        v ? A.Snd.coin() : A.Snd.tap();
      } else { G.phase = 'done'; setTimeout(() => A.state === 'play' && A.finish(), 900); }
    }
  }
}
function catchFish(A, f) {
  f.got = true; G.caught.push(f); A.Snd.pop();
  A.FX.burst(f.x, A.H * (G.phase === 'down' ? 0.35 : 0.6), ['#bfe6ff', '#fff'], 8, 160, 0.4, 4, 0);
}

function draw(A, cx) {
  const W = A.W, H = A.H;
  const d = G ? G.d : 6 + Math.sin(A.time) * 2;
  const camY = d * PX - H * (G && G.phase === 'up' ? 0.6 : 0.35); // monde → écran : y - camY
  // eau, de plus en plus sombre
  const deep = clamp(d / 700, 0, 1);
  const g = cx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `hsl(205,70%,${48 - deep * 38}%)`); g.addColorStop(1, `hsl(215,75%,${36 - deep * 30}%)`);
  cx.fillStyle = g; cx.fillRect(-20, -20, W + 40, H + 40);
  // ciel et bateau quand on est près de la surface
  const sy = -camY;
  if (sy > -40) {
    cx.fillStyle = '#9ad8ff'; cx.fillRect(-20, -20, W + 40, sy + 20);
    cx.fillStyle = '#ffffff55'; for (let i = 0; i < W; i += 40) { cx.beginPath(); cx.arc(i + (A.time * 30 % 40), sy, 14, Math.PI, 0); cx.fill(); }
    const bx = W / 2 - 40, by = sy - 6;
    cx.fillStyle = '#8a5a2a'; cx.strokeStyle = '#4a2a14'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(bx - 50, by - 20); cx.lineTo(bx + 50, by - 20); cx.lineTo(bx + 35, by + 6); cx.lineTo(bx - 35, by + 6); cx.closePath(); cx.fill(); cx.stroke();
    Arcade.pig(cx, bx - 8, by - 40, 20, { hat: '🧢', face: G && G.phase === 'sell' ? 'eat' : 'happy' });
    cx.strokeStyle = '#4a2a14'; cx.beginPath(); cx.moveTo(bx + 8, by - 40); cx.lineTo(bx + 45, by - 75); cx.stroke();
  }
  // rayons de lumière
  cx.fillStyle = `rgba(255,255,255,${0.05 * (1 - deep)})`;
  for (let i = 0; i < 4; i++) { const x = (i * 130 + A.time * 10) % (W + 100) - 50; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + 40, 0); cx.lineTo(x - 60, H); cx.lineTo(x - 120, H); cx.fill(); }
  // repères de profondeur
  cx.fillStyle = '#ffffff40'; cx.font = '12px Nunito,sans-serif'; cx.textAlign = 'left';
  for (let m = Math.ceil(camY / PX / 50) * 50; m * PX - camY < H; m += 50) if (m > 0) { const y = m * PX - camY; cx.fillRect(0, y, 14, 2); cx.fillText(m + ' m', 18, y + 4); }
  if (!G) { for (let i = 0; i < 7; i++) Arcade.emoji(cx, KINDS[i].ch, ((i * 97 + A.time * 40) % (W + 60)) - 30, 220 + i * 60, 34, 0, 1, true); return; }
  // limite de la ligne
  const ly = G.max * PX - camY; if (ly < H + 20) { cx.strokeStyle = '#ff4f6a88'; cx.setLineDash([8, 8]); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, ly + 20); cx.lineTo(W, ly + 20); cx.stroke(); cx.setLineDash([]); }
  // poissons
  for (const f of G.fish) { if (f.got) continue; const y = f.y - camY; if (y < -60 || y > H + 60) continue; Arcade.emoji(cx, f.k.ch, f.x, y + Math.sin(G.t * 3 + f.ph) * 3, f.k.s, 0, f.hit ? 0.5 : 1, f.vx > 0); }
  // ligne et hameçon
  const hy = G.d * PX - camY, hx = G.x;
  cx.strokeStyle = '#fffc'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(W / 2 + 5, Math.max(-10, -camY - 75)); cx.lineTo(hx, hy); cx.stroke();
  cx.strokeStyle = '#d8dde6'; cx.lineWidth = 3; cx.beginPath(); cx.arc(hx, hy + 8, 7, 0, Math.PI); cx.stroke();
  if (G.phase === 'down') Arcade.emoji(cx, A.skin().bait || '🪱', hx, hy + 14, 22);
  // prises accrochées
  G.caught.forEach((f, i) => { if (G.phase === 'sell' && i < G.si) return; const a = i * 2.4, r = 6 + Math.sqrt(i) * 10; Arcade.emoji(cx, f.k.ch, hx + Math.cos(a) * r, hy + 18 + Math.abs(Math.sin(a)) * r, f.k.s * 0.8, Math.PI / 2 + Math.sin(G.t * 8 + i) * 0.3); });
  A.FX.draw(cx);
}
})();
