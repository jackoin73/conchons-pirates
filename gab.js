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
