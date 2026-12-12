// ---------- MODE GAB : le chaos total version mèmes internet ----------
// Tout est dessiné en direct sur le canvas (aucune image externe).
const GAB_CAPTIONS = [
  'MDR', 'PTDR', 'CHEH', 'OUIIIIII', 'GROUIK GROUIK', "C'EST GAB QUI RÉGALE", 'NOSCOPE 360', "Y'A AUCUNE RÈGLE",
  '100% CHAOS', 'ÇA VA PAS LA TÊTE ?', 'MAMAN REGARDE', 'JAMBON DE COMBAT', 'RIP LES NAVIRES', 'GG EZ', 'BRUH',
  'SHEEESH', 'QUOICOUBEH', 'ABUSÉ', 'TRÈS LÉGAL', 'ÇA PIQUE', 'LE COCHON A PARLÉ', 'NIVEAU 9000', 'EMOTIONAL DAMAGE',
  'ON EST LÀ', 'FLOP', 'SKILL ISSUE', 'TU ES SÛR ?', 'GROS BOUFFON', 'LA PATATE', 'FRAUDE', 'OH LA LA', 'TA GUEULE LE KRAKEN',
];
const GAB_KILL = ['ÉCLATÉ', 'RATATINÉ', 'DÉTRUIT', 'COULÉ AU JUS', 'RENVOYÉ AU PORT', 'DESCENDU', 'À LA POUBELLE', 'AU REVOIR', 'HUMILIÉ', 'EN MIETTES'];
const GAB_STREAK = ['DOUBLE KILL', 'TRIPLE KILL', 'MÉGA KILL', 'ULTRA KILL', 'MONSTRE', 'INARRÊTABLE', 'GABTASTIQUE', 'DIVIN', 'JAMBON SUPRÊME', 'GAB DIEU'];
const GAB_EMOJI = ['💀', '😂', '🔥', '💯', '👌', '🐷', '🤯', '🍺', '🌈', '😎', '🥵', '🗿', '🤡', '💥', '🐖', '🥓', '😱', '⚡', '👀', '🤣', '🚀', '🧨', '🤪', '🍖', '☠️', '🫠'];
const GAB_POPUPS = [
  ['FÉLICITATIONS !!!', 'Vous êtes le 1 000 000e pirate.', 'Cliquez ici pour gagner un cochon'],
  ['ALERTE VIRUS', 'cochon.exe a infecté votre navire.', 'Gravité : GROUIK'],
  ['Erreur 404', 'Pitié introuvable.', 'Code : GAB_TROP_FORT'],
  ['Télécharger plus de RAM ?', 'Votre jambon manque de mémoire.', '[OUI]   [OUI]'],
  ['Truies célibataires', '3 truies près de chez vous', 'veulent vous rencontrer'],
  ['Mise à jour', 'Installation de GAB 2.0...', '3 % — temps restant : 47 ans'],
  ['Avertissement', 'Trop de GAB détecté', 'sur ce réseau.'],
  ['VOUS AVEZ GAGNÉ', 'Un téléphone en or massif !!', '(non)'],
  ['Médecins choqués', 'Ce pirate a perdu 30 kg', 'avec cette astuce simple'],
  ['Système', 'Le capitaine est trop puissant.', 'Continuer quand même ?'],
  ['Ton ex', 'cc ça va ?', 'vu à 3h47'],
  ['Anti-virus', 'Menace : un cochon volant', 'Action : aucune, c\'est drôle'],
  ['Maman', 'Le dîner est prêt !!!', 'DESCENDS TOUT DE SUITE'],
];
const GAB_SHOUT = ['AAAAAH', 'MAMAN', "C'EST PAS JUSTE", 'AU SECOURS', 'NOOOON', 'POURQUOI MOI', 'JE VEUX RENTRER', 'IL EST FOU', 'APPELEZ LA POLICE', 'OUILLE', 'HEIN ???', 'ARRÊTE', 'ON ABANDONNE'];

const gabEmojiCache = {};
function gabEmojiImg(e) {
  let c = gabEmojiCache[e];
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = 72;
    const x = c.getContext('2d'); x.font = '60px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 36, 40);
    gabEmojiCache[e] = c;
  }
  return c;
}
function gabInit() {
  game.cataShots = [];
  game.chaos = { caps: [], emo: [], pops: [], hits: [], fl: [], fry: 0, tilt: 0, zoom: 0, streak: 0, streakT: 0, glasses: 0, capT: 1.2, popT: 3, emoT: 0, glitch: 0, spin: 0 };
}
function gabScreen(x, y) {
  const r = -(game.cam.rot + (game.chaos ? game.chaos.tilt : 0)), z = ZOOM * (1 + (game.chaos ? game.chaos.zoom : 0));
  const dx = (x - game.cam.x) * z, dy = (y - game.cam.y) * z;
  return [W / 2 + dx * Math.cos(r) - dy * Math.sin(r), H / 2 + dx * Math.sin(r) + dy * Math.cos(r)];
}
function gabCaption(txt, big = false, x, y) {
  const C = game.chaos; if (!C) return;
  if (C.caps.length > 7) C.caps.shift();
  C.caps.push({
    txt, x: x ?? rand(W * 0.2, W * 0.8), y: y ?? rand(H * 0.18, H * 0.82), rot: rand(-0.35, 0.35), size: big ? rand(54, 80) : rand(28, 46),
    life: big ? 1.6 : 1.3, max: big ? 1.6 : 1.3, font: pick(['Impact, "Arial Black", sans-serif', '"Comic Sans MS", "Comic Neue", cursive', '"Arial Black", sans-serif']),
    style: pick(['meme', 'meme', 'rainbow', 'fire', 'wordart']), wob: rand(0, TAU),
  });
}
function gabEmojiBurst(sx, sy, n) {
  const C = game.chaos; if (!C) return;
  for (let i = 0; i < n && C.emo.length < 90; i++) {
    const a = rand(0, TAU), sp = rand(150, 600);
    C.emo.push({ e: pick(GAB_EMOJI), x: sx, y: sy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, g: 700, rot: rand(0, TAU), vr: rand(-8, 8), s: rand(26, 60), life: rand(1, 1.8) });
  }
}
function gabPopup() {
  const C = game.chaos; if (!C || C.pops.length >= 3) return;
  // jamais au centre : le navire du joueur doit rester visible
  const p = pick(GAB_POPUPS), w = 300, h = 120, k = clamp((W / 2 - 50) / w, 0.5, 1), sw = w * k;
  const left = Math.random() < 0.5, x = left ? rand(4, Math.max(5, W / 2 - 50 - sw)) : rand(W / 2 + 50, Math.max(W / 2 + 51, W - sw - 4));
  C.pops.push({ p, w, h, k, x, y: rand(50, Math.max(51, H - h * k - 110)), life: rand(2.5, 4), t: 0 });
  if (Sound.ok()) { Sound.tone('square', 880, 880, 0.08, 0.12); Sound.tone('square', 660, 660, 0.12, 0.12, 0.09); }
}
// klaxon de stade (synthétisé)
function gabHorn() {
  if (!Sound.ok()) return;
  for (let k = 0; k < 3; k++) for (const f of [415, 523, 622]) Sound.tone('sawtooth', f, f * 0.97, 0.22, 0.07, k * 0.25);
}
function gabHit(x, y) {
  const C = game.chaos; if (!C) return;
  const [sx, sy] = gabScreen(x, y);
  if (C.hits.length < 30) C.hits.push({ x: sx, y: sy, life: 0.35 });
  if (Sound.ok()) Sound.tone('square', 2400, 1800, 0.04, 0.09);
}
function gabKill(s) {
  const C = game.chaos; if (!C) return;
  const [sx, sy] = gabScreen(s.x, s.y);
  C.fry = Math.min(1.2, C.fry + 0.6);
  C.tilt += rand(-0.22, 0.22);
  C.zoom = Math.min(0.3, C.zoom + 0.14);
  C.glitch = 0.4;
  C.spin = Math.random() < 0.12 ? TAU : C.spin; // parfois l'écran fait un tour complet
  C.streak++; C.streakT = 3.5;
  gabEmojiBurst(sx, sy, 18);
  for (let i = 0; i < 3; i++) C.fl.push({ x: sx + rand(-40, 40), y: sy + rand(-40, 40), life: 0.7, s: rand(60, 140) });
  gabCaption(pick(GAB_KILL), true, sx, sy - 40);
  if (C.streak >= 2) gabCaption(GAB_STREAK[Math.min(GAB_STREAK.length - 1, C.streak - 2)] + ' !!!', true, W / 2, H * 0.3);
  if (C.streak >= 3 && C.glasses <= 0) C.glasses = 6;
  if (Math.random() < 0.35) gabPopup();
  gabHorn();
}
function updateGabChaos(dt) {
  const C = game.chaos; if (!C) return;
  C.fry = Math.max(0, C.fry - dt * 0.9);
  C.tilt *= Math.exp(-dt * 2.5);
  C.zoom *= Math.exp(-dt * 5);
  C.glitch = Math.max(0, C.glitch - dt);
  C.spin = Math.max(0, C.spin - dt * 9);
  C.glasses = Math.max(0, C.glasses - dt);
  C.streakT -= dt; if (C.streakT <= 0) C.streak = 0;
  // légendes au hasard
  C.capT -= dt;
  if (C.capT <= 0) { C.capT = rand(0.5, 1.4); gabCaption(pick(GAB_CAPTIONS)); }
  // pop-ups pourries
  C.popT -= dt;
  if (C.popT <= 0) { C.popT = rand(3, 6); gabPopup(); }
  // pluie d'emojis
  C.emoT -= dt;
  if (C.emoT <= 0 && C.emo.length < 60) {
    C.emoT = rand(0.06, 0.14);
    C.emo.push({ e: pick(GAB_EMOJI), x: rand(0, W), y: -40, vx: rand(-60, 60), vy: rand(120, 320), g: 120, rot: rand(0, TAU), vr: rand(-4, 4), s: rand(22, 46), life: 4 });
  }
  for (let i = C.emo.length - 1; i >= 0; i--) {
    const e = C.emo[i]; e.vy += e.g * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rot += e.vr * dt; e.life -= dt;
    if (e.life <= 0 || e.y > H + 80) C.emo.splice(i, 1);
  }
  for (const arr of [C.caps, C.hits, C.fl, C.pops]) for (let i = arr.length - 1; i >= 0; i--) { arr[i].life -= dt; if (arr[i].t !== undefined) arr[i].t += dt; if (arr[i].life <= 0) arr.splice(i, 1); }
  // les ennemis paniquent et hurlent
  for (const s of game.ships) if (!s.dead && s.team === 1 && Math.random() < dt * 0.25) floatText(s.x + rand(-30, 30), s.y - 50, pick(GAB_SHOUT), '#fff', 18, 1.1);
}
// lunettes de soleil pixelisées qui tombent sur le navire du joueur
function drawGabGlasses() {
  const C = game.chaos, P = game.player; if (!C || !P || P.dead || C.glasses <= 0) return;
  const age = 6 - C.glasses, drop = Math.max(0, 1 - age / 0.8), y0 = P.y - 6 - drop * 260;
  ctx.save(); ctx.translate(P.x, y0);
  const px = 5, map = ['XXXXXXXXXXXXXXXXXXXXX', '.XWWXXXX.....XWWXXXX.', '.XXWWXXX.....XXWWXXX.', '..XXXXX.......XXXXX..'];
  ctx.translate(-map[0].length * px / 2, -map.length * px / 2);
  map.forEach((row, j) => [...row].forEach((c, i) => {
    if (c === '.') return;
    ctx.fillStyle = c === 'W' ? '#fff' : '#000'; ctx.fillRect(i * px, j * px, px, px);
  }));
  ctx.restore();
  if (drop <= 0 && age < 2.4) {
    ctx.save(); ctx.font = '900 22px Impact, "Arial Black", sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.strokeText('TROP STYLÉ', P.x, P.y + 60);
    ctx.fillStyle = '#fff'; ctx.fillText('TROP STYLÉ', P.x, P.y + 60); ctx.restore();
  }
}
function drawGabChaos() {
  const C = game.chaos; if (!C) return;
  const t = game.t;
  // glitch : bandes de l'écran décalées
  if (C.glitch > 0 || Math.random() < 0.03) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const cw = canvas.width, ch = canvas.height;
    for (let i = 0; i < 6; i++) {
      const y = rand(0, ch), h = rand(6, 40) * DPR;
      try { ctx.drawImage(canvas, 0, y, cw, h, rand(-40, 40) * DPR, y, cw, h); } catch (e) {}
    }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25;
    try { ctx.drawImage(canvas, 6 * DPR, 0); } catch (e) {}
    ctx.restore();
  }
  ctx.save();
  // reflets de lentille (style photo "frite")
  for (const f of C.fl) {
    const a = f.life / 0.7, g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.s);
    g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.2, `rgba(255,80,40,${a * 0.9})`); g.addColorStop(1, 'rgba(255,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255,220,200,${a})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(f.x - f.s * 2, f.y); ctx.lineTo(f.x + f.s * 2, f.y); ctx.moveTo(f.x, f.y - f.s * 1.3); ctx.lineTo(f.x, f.y + f.s * 1.3); ctx.stroke();
  }
  // emojis
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const e of C.emo) {
    ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot); ctx.globalAlpha = Math.min(1, e.life * 2);
    ctx.drawImage(gabEmojiImg(e.e), -e.s * 0.6, -e.s * 0.6, e.s * 1.2, e.s * 1.2);
    ctx.restore();
  }
  // marqueurs d'impact
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const h of C.hits) {
    ctx.globalAlpha = h.life / 0.35;
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { ctx.beginPath(); ctx.moveTo(h.x + a * 6, h.y + b * 6); ctx.lineTo(h.x + a * 16, h.y + b * 16); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  // légendes façon mème
  for (const c of C.caps) {
    const age = c.max - c.life, pop = age < 0.12 ? 0.3 + age / 0.12 * 0.9 : 1.2 - Math.min(0.2, (age - 0.12) * 0.8);
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot + Math.sin(t * 9 + c.wob) * 0.06); ctx.scale(pop, pop);
    ctx.globalAlpha = Math.min(1, c.life * 3);
    ctx.font = `900 ${c.size | 0}px ${c.font}`;
    ctx.lineJoin = 'round'; ctx.lineWidth = c.size / 6;
    if (c.style === 'wordart') {
      for (let k = 6; k > 0; k--) { ctx.fillStyle = `hsl(${(t * 200 + k * 30) % 360},100%,${30 + k * 4}%)`; ctx.fillText(c.txt, k * 2, k * 2); }
    }
    ctx.strokeStyle = '#000'; ctx.strokeText(c.txt, 0, 0);
    if (c.style === 'rainbow') {
      const w = ctx.measureText(c.txt).width, g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
      for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${(t * 300 + i * 60) % 360},100%,60%)`);
      ctx.fillStyle = g;
    } else if (c.style === 'fire') {
      const g = ctx.createLinearGradient(0, -c.size / 2, 0, c.size / 2); g.addColorStop(0, '#fff176'); g.addColorStop(0.5, '#ff9800'); g.addColorStop(1, '#d50000'); ctx.fillStyle = g;
    } else ctx.fillStyle = '#fff';
    ctx.fillText(c.txt, 0, 0);
    ctx.restore();
  }
  // fenêtres pop-up d'un autre âge
  for (const p of C.pops) {
    const sc = Math.min(1, p.t / 0.12), jx = p.t < 0.3 ? rand(-4, 4) : 0;
    ctx.save(); ctx.translate(p.x + p.w * p.k / 2 + jx, p.y + p.h * p.k / 2); ctx.scale(sc * p.k, sc * p.k); ctx.translate(-p.w / 2, -p.h / 2);
    ctx.fillStyle = '#000a'; ctx.fillRect(5, 5, p.w, p.h);
    ctx.fillStyle = '#c0c0c0'; ctx.fillRect(0, 0, p.w, p.h);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, p.w - 2, p.h - 2);
    const g = ctx.createLinearGradient(0, 0, p.w, 0); g.addColorStop(0, '#000080'); g.addColorStop(1, '#1084d0');
    ctx.fillStyle = g; ctx.fillRect(3, 3, p.w - 6, 22);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = 'bold 13px Tahoma, Verdana, sans-serif'; ctx.fillStyle = '#fff';
    ctx.fillText(p.p[0], 9, 14);
    ctx.fillStyle = '#c0c0c0'; ctx.fillRect(p.w - 22, 6, 16, 16); ctx.fillStyle = '#000'; ctx.fillText('×', p.w - 18, 14);
    ctx.font = '28px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.fillText('⚠️', 10, 58);
    ctx.font = '13px Tahoma, Verdana, sans-serif'; ctx.fillStyle = '#000';
    ctx.fillText(p.p[1], 50, 50); ctx.fillText(p.p[2], 50, 70);
    ctx.fillStyle = '#c0c0c0'; ctx.fillRect(p.w / 2 - 34, p.h - 30, 68, 22);
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(p.w / 2 - 34, p.h - 30, 68, 22);
    ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.fillText('OK', p.w / 2, p.h - 19);
    ctx.restore();
  }
  // compteur de série
  if (C.streak >= 2) {
    ctx.save(); ctx.translate(W - 90, H * 0.42); ctx.rotate(0.15 + Math.sin(t * 8) * 0.1);
    ctx.font = '900 34px Impact, "Arial Black", sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.strokeText('x' + C.streak, 0, 0);
    ctx.fillStyle = `hsl(${(t * 400) % 360},100%,60%)`; ctx.fillText('x' + C.streak, 0, 0);
    ctx.restore();
  }
  // vignette « frite » : rouge saturé sur les bords
  if (C.fry > 0.05) {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, 'rgba(255,120,0,0)'); g.addColorStop(1, `rgba(255,30,0,${Math.min(0.5, C.fry * 0.45)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// ---------- CATAPÉNIS : radeaux-catapultes qui balancent des zizis ----------
function updateCata(s, dt) {
  const p = game.player; if (!p || p.dead) { s.vx *= 0.97; s.vy *= 0.97; return; }
  s.orbit = (s.orbit === undefined ? rand(0, TAU) : s.orbit) + dt * 0.35 * (s.ai.strafe || 1);
  const tx = p.x + Math.cos(s.orbit) * 460, ty = p.y + Math.sin(s.orbit) * 460;
  const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(s.T.speed, d * 2);
  s.vx = lerp(s.vx, dx / d * sp, 1 - Math.exp(-dt * 2)); s.vy = lerp(s.vy, dy / d * sp, 1 - Math.exp(-dt * 2));
  s.a = Math.atan2(p.y - s.y, p.x - s.x);
  s.arm = Math.max(0, (s.arm || 0) - dt * 2.5);
  s.cataT = (s.cataT === undefined ? rand(1, 2.5) : s.cataT) - dt;
  if (s.cataT <= 0 && Math.hypot(p.x - s.x, p.y - s.y) < 900) {
    s.cataT = rand(1.8, 2.8); s.arm = 1;
    const lead = 0.9;
    game.cataShots.push({ x0: s.x, y0: s.y, x1: p.x + p.vx * lead + rand(-50, 50), y1: p.y + p.vy * lead + rand(-50, 50), t: 0, dur: 1.15, rot: 0, vr: rand(8, 14) * (Math.random() < 0.5 ? -1 : 1), big: Math.random() < 0.15 });
    if (Sound.ok()) Sound.tone('triangle', 300, 900, 0.25, 0.15 * Sound.vol(s.x, s.y));
    if (Math.random() < 0.3) floatText(s.x, s.y - 50, pick(['ATTRAPE !', 'CADEAU !', 'POUR TOI', 'BISOUS', 'TIENS !']), '#ff9ecf', 18, 1);
  }
}
function updateCataShots(dt) {
  const L = game.cataShots; if (!L) return;
  for (let i = L.length - 1; i >= 0; i--) {
    const c = L[i]; c.t += dt; c.rot += c.vr * dt;
    if (c.t >= c.dur) {
      L.splice(i, 1);
      const r = c.big ? 120 : 75;
      explosion(c.x1, c.y1, r, (c.big ? 30 : 16) * (1 + game.wave * 0.03), 1);
      for (let k = 0; k < 24; k++) { const a = rand(0, TAU), sp = rand(80, 300); part({ k: 'spark', x: c.x1, y: c.y1, z: 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: rand(60, 220), life: 0.8, max: 0.8, c: pick(['#ffb3d1', '#ff7eb6', '#ffd1e3']), s: rand(3, 6) }); }
      floatText(c.x1, c.y1 - 30, pick(['BONK', 'PAF LE ZIZI', 'SPLOTCH', 'BOING', 'OUCH']), '#ff7eb6', c.big ? 30 : 22, 1.1);
      if (Sound.ok()) { const v = Sound.vol(c.x1, c.y1); Sound.splat(v); Sound.tone('sine', 600, 150, 0.35, 0.25 * v); }
    }
  }
}
// zizi de dessin animé, centré, pointe vers +x
function drawZizi(len) {
  const k = len / 44;
  ctx.save(); ctx.scale(k, k);
  ctx.lineWidth = 3; ctx.strokeStyle = OUTLINE; ctx.lineJoin = 'round';
  ctx.fillStyle = '#f4a6b8';
  for (const y of [-8, 8]) { ctx.beginPath(); ctx.arc(-16, y, 9, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-14, -6.5); ctx.lineTo(14, -6.5); ctx.lineTo(14, 6.5); ctx.lineTo(-14, 6.5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -6.5); ctx.lineTo(14, -6.5); ctx.moveTo(-10, 6.5); ctx.lineTo(14, 6.5); ctx.stroke();
  ctx.fillStyle = '#e57a98'; ctx.beginPath(); ctx.arc(17, 0, 8.5, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff99'; ctx.beginPath(); ctx.ellipse(18, -3.5, 3, 1.6, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawCataShots() {
  const L = game.cataShots; if (!L) return;
  for (const c of L) {
    const k = c.t / c.dur, x = lerp(c.x0, c.x1, k), y = lerp(c.y0, c.y1, k), z = Math.sin(k * Math.PI) * 260;
    // cible au sol
    const r = c.big ? 120 : 75;
    ctx.strokeStyle = `rgba(255,80,160,${0.35 + k * 0.5})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(c.x1, c.y1, r, 0, TAU); ctx.stroke();
    ctx.fillStyle = `rgba(255,80,160,${0.1 + k * 0.2})`; ctx.beginPath(); ctx.arc(c.x1, c.y1, r * k, 0, TAU); ctx.fill();
    // ombre puis projectile
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, 18, 8, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(x, y - z * 0.5); ctx.rotate(c.rot);
    drawZizi((c.big ? 56 : 38) * (1 + z / 900));
    ctx.restore();
  }
}
function drawCata(s) {
  ctx.translate(s.x, s.y + Math.sin(s.bob) * 1.5);
  if (s.dead) ctx.rotate(s.sinkT * 0.6);
  ctx.rotate(s.a);
  if (s.hitFlash > 0.5) ctx.filter = 'brightness(2)';
  ctx.lineWidth = 3; ctx.strokeStyle = OUTLINE;
  // radeau
  for (let i = -3; i <= 3; i++) {
    ctx.fillStyle = i % 2 ? '#a0703f' : '#8b5a2b';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-36, i * 6.6 - 3.3, 72, 6.6, 3) : ctx.rect(-36, i * 6.6 - 3.3, 72, 6.6); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(-30, -24, 6, 48); ctx.fillRect(24, -24, 6, 48);
  // châssis de la catapulte
  ctx.fillStyle = '#6b4423'; ctx.fillRect(-18, -16, 30, 6); ctx.fillRect(-18, 10, 30, 6);
  ctx.strokeRect(-18, -16, 30, 6); ctx.strokeRect(-18, 10, 30, 6);
  ctx.fillRect(-4, -18, 8, 36); ctx.strokeRect(-4, -18, 8, 36);
  // bras : armé en arrière, part vers l'avant au tir
  const arm = s.arm || 0, ang = Math.PI * (0.92 - 0.75 * arm);
  ctx.save(); ctx.rotate(ang);
  ctx.fillStyle = '#c58b4f'; ctx.fillRect(0, -3, 38, 6); ctx.strokeRect(0, -3, 38, 6);
  ctx.fillStyle = '#5a3a1a'; ctx.beginPath(); ctx.arc(40, 0, 9, 0, TAU); ctx.fill(); ctx.stroke();
  if (arm < 0.2 && (s.cataT || 0) < 1.2) { ctx.save(); ctx.translate(40, 0); ctx.rotate(-ang); drawZizi(26); ctx.restore(); }
  ctx.restore();
  ctx.filter = 'none';
  // drapeau rose
  ctx.fillStyle = '#5a3a1a'; ctx.fillRect(-34, -2, 3, -30);
  ctx.fillStyle = '#ff4fd8'; ctx.beginPath(); ctx.moveTo(-31, -32); ctx.lineTo(-14, -27 + Math.sin(game.t * 8) * 2); ctx.lineTo(-31, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
}
