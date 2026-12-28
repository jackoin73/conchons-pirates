/* Cochons Pirates — profil, boutique, succès et achats Google Play. Chargé avant game.js. */
'use strict';

// ---------- Profil sauvegardé ----------
const PROFILE_KEY = 'cp_profile';
// Remplit un profil neuf avec ce qui a été sauvegardé
function readProfile(txt) {
  const base = {
    coins: 0, gems: 0,
    owned: { ship: ['classic'], pig: ['pink'], map: ['caraibes'] },
    equip: { ship: 'classic', pig: 'pink', map: 'caraibes' },
    ach: {},
    stats: { kills: 0, eaten: 0, chests: 0, bosses: 0, rums: 0, games: 0, saved: 0, vomits: 0 },
    purchases: [], up: {}, xp: 0, level: 1, daily: null, lastChest: null, streak: 0,
  };
  try {
    const raw = JSON.parse(txt || 'null');
    if (raw) {
      const { owned, equip, stats } = base;
      Object.assign(base, raw);
      base.owned = Object.assign(owned, raw.owned);
      base.equip = Object.assign(equip, raw.equip);
      base.stats = Object.assign(stats, raw.stats);
    }
  } catch (e) { /* profil neuf */ }
  base.up = base.up || {};
  // anciennes perles converties en doublons
  if (base.gems) { base.coins += base.gems * 40; base.gems = 0; }
  return base;
}
const profile = readProfile((() => { try { return localStorage.getItem(PROFILE_KEY); } catch (e) { return null; } })());
function saveProfile() {
  const txt = JSON.stringify(profile);
  if (Ads.cloud) { try { Ads.cloud.setItem(PROFILE_KEY, txt); return; } catch (e) { Ads.cloud = null; } }
  try { localStorage.setItem(PROFILE_KEY, txt); } catch (e) { /* rien */ }
}
// Sur CrazyGames, la sauvegarde passe par leur module Data (lié au compte du joueur), appelé quand le SDK est prêt.
// Leur sauvegarde l'emporte ; s'il n'y en a pas encore, on y dépose le profil local.
function useCloudSave(data) {
  let txt;
  try { txt = data.getItem(PROFILE_KEY); } catch (e) { return; } // module désactivé : on reste en local
  Ads.cloud = data;
  if (!txt) { saveProfile(); return; }
  const p = readProfile(txt);
  for (const k of Object.keys(profile)) delete profile[k];
  Object.assign(profile, p);
  if (typeof game !== 'undefined' && profile.tutoDone) game.tuto = null;
  refreshWallet();
}

// ---------- Cosmétiques ----------
// cost: [montant, 'coins' | 'gems']
const SHIP_SKINS = {
  classic:  { name: 'Le Groin Sanglant', desc: 'Le navire de base. Il pue le lard.', cost: null, hull: '#8b5a2b', deck: '#c58b4f', sail: '#f4ecd8', flag: '#d62828', mark: '#d62828' },
  boucher:  { name: 'La Boucherie', desc: 'Voiles tachées de sang, coque rouge sombre.', cost: [1500, 'coins'], hull: '#6b0f0f', deck: '#a33a2a', sail: '#e9d8cf', flag: '#1a1a1a', mark: '#8a0000', pattern: 'blood' },
  marine:   { name: 'Corsaire Royal', desc: 'Bleu marine et voiles rayées.', cost: [2500, 'coins'], hull: '#1d3557', deck: '#457b9d', sail: '#f1faee', flag: '#e63946', mark: '#1d3557', pattern: 'stripes' },
  dore:     { name: 'Le Lingot', desc: 'Coque plaquée or. Ça brille, ça coule pareil.', cost: [6000, 'coins'], hull: '#c9a227', deck: '#ffe08a', sail: '#fff4d1', flag: '#8a5a00', mark: '#8a5a00', pattern: 'gold' },
  fantome:  { name: 'Navire Fantôme', desc: 'Translucide et verdâtre. Hou hou.', cost: [6000, 'coins'], hull: '#2f5d50', deck: '#6fbf9f', sail: '#c8ffe8', flag: '#0b3d2e', mark: '#0b3d2e', pattern: 'ghost' },
  licorne:  { name: 'Licorne de Guerre', desc: 'Voiles arc-en-ciel. Les ennemis pleurent.', cost: [10000, 'coins'], hull: '#f7a8d8', deck: '#ffd6f0', sail: '#fff', flag: '#7b2cbf', mark: '#7b2cbf', pattern: 'rainbow' },
  cuirasse: { name: 'Le Cuirassé', desc: 'Coque en fer rivetée, voiles noires.', cost: [25000, 'coins'], hull: '#5c6770', deck: '#8d99a3', sail: '#3a3f44', flag: '#e63946', mark: '#e63946', pattern: 'iron' },
  tentacul: { name: 'Le Tentaculaire', desc: 'Des tentacules sortent de la coque.', cost: [45000, 'coins'], hull: '#4a1d6b', deck: '#7b3fa8', sail: '#d9c2f0', flag: '#c77dff', mark: '#c77dff', pattern: 'tentacle' },
  roi:      { name: 'Galion du Roi', desc: 'Or massif et velours pourpre.', cost: [80000, 'coins'], hull: '#5a189a', deck: '#e0b84f', sail: '#ffd166', flag: '#ffd166', mark: '#5a189a', pattern: 'gold' },
  enfer:    { name: 'Navire des Enfers', desc: 'Coque brûlante et voiles en flammes.', cost: [150000, 'coins'], hull: '#1a0505', deck: '#4a0e0e', sail: '#ff5400', flag: '#ffbe0b', mark: '#1a0505', pattern: 'hell' },
};
const PIG_SKINS = {
  pink:     { name: 'Cochon rose', desc: 'Le classique. Il a peur.', cost: null, body: '#ff9eb5', dark: '#e5738f' },
  sanglier: { name: 'Sanglier', desc: 'Poilu, avec des défenses.', cost: [800, 'coins'], body: '#7a5236', dark: '#4e3322', tusks: true },
  zombie:   { name: 'Cochon zombie', desc: 'Vert, puant, déjà mort.', cost: [2000, 'coins'], body: '#8fbf6a', dark: '#5f8a3f', zombie: true },
  robot:    { name: 'Robo-Cochon', desc: 'Groin en titane.', cost: [3500, 'coins'], body: '#b0b8c0', dark: '#6c757d', robot: true },
  disco:    { name: 'Cochon disco', desc: 'Il change de couleur en volant.', cost: [5000, 'coins'], body: 'disco', dark: '#333' },
  licorne:  { name: 'Cochicorne', desc: 'Une corne et une traînée arc-en-ciel.', cost: [8000, 'coins'], body: '#ffffff', dark: '#f7a8d8', horn: true, trail: 'rainbow' },
  feu:      { name: 'Cochon de feu', desc: 'Il brûle en volant. Odeur de lard grillé.', cost: [20000, 'coins'], body: '#ff7b00', dark: '#c1121f', trail: 'fire' },
  cosmique: { name: 'Cochon cosmique', desc: 'Venu d\'une autre galaxie.', cost: [50000, 'coins'], body: '#3c096c', dark: '#9d4edd', trail: 'stars', stars: true },
  or:       { name: 'Cochon en or massif', desc: 'Le plus cher de tous. Il brille.', cost: [120000, 'coins'], body: '#ffd166', dark: '#c99a00', trail: 'gold' },
};
const MAPS = {
  caraibes: { name: 'Mer des Caraïbes', desc: 'Eau turquoise, plages et palmiers.', cost: null, water: '#1679a6', wave: '#3aa0cc', shallow: '#4fc3e0', sand: '#f1d38b', grass: '#5aa947', border: '#0b3d5c', palm: '#2f8a2f' },
  glace:    { name: 'Mer Glacée', desc: 'Icebergs et navires qui glissent.', cost: [2500, 'coins'], water: '#5d8fb0', wave: '#a9cde3', shallow: '#cfe9f5', sand: '#f4fbff', grass: '#d6ecf7', border: '#2d4f66', palm: '#9fc3d8', icy: true },
  sang:     { name: 'Mer de Sang', desc: 'Eau rouge. Deux fois plus de requins.', cost: [4000, 'coins'], water: '#7a1010', wave: '#a32020', shallow: '#b33a3a', sand: '#d9b48a', grass: '#4a3a2a', border: '#3a0505', palm: '#3a2a1a', sharks: 2 },
  rhum:     { name: 'Océan de Rhum', desc: 'Tout le monde est un peu pompette. Rhum partout.', cost: [7000, 'coins'], water: '#b8731a', wave: '#d99a3f', shallow: '#e8b866', sand: '#f6deb0', grass: '#8a5a1a', border: '#5a3300', palm: '#6b8e23', rum: true },
  nuit:     { name: 'Nuit sans lune', desc: 'Il fait noir. Seule ta lanterne éclaire.', cost: [30000, 'coins'], water: '#0d1b2a', wave: '#1b263b', shallow: '#274060', sand: '#6b705c', grass: '#2d3a2e', border: '#000000', palm: '#1e2d24', night: true },
  lave:     { name: 'Mer de Lave', desc: 'Tous les cochons mettent le feu.', cost: [60000, 'coins'], water: '#9d0208', wave: '#f48c06', shallow: '#dc2f02', sand: '#3d3d3d', grass: '#1a1a1a', border: '#370617', palm: '#4a4a4a', lava: true },
  toxique:  { name: 'Lagune Toxique', desc: 'Eau radioactive : +25 % de dégâts pour tout le monde.', cost: [12000, 'coins'], water: '#2e7d32', wave: '#76ff03', shallow: '#9ccc65', sand: '#c5e1a5', grass: '#33691e', border: '#0d3b10', palm: '#1b5e20', toxic: true },
};
const COSMETICS = { ship: SHIP_SKINS, pig: PIG_SKINS, map: MAPS };

// ---------- Améliorations permanentes (achetées avec les doublons) ----------
const PERM_UPS = [
  { id: 'hull',    ic: '🛡️', name: 'Coque renforcée', desc: '+15 de coque max', max: 15, base: 1500 },
  { id: 'armor',   ic: '🔩', name: 'Blindage', desc: '-5 % de dégâts reçus', max: 8, base: 4000 },
  { id: 'reload',  ic: '⏱️', name: 'Canonniers entraînés', desc: 'Rechargement -4 %', max: 12, base: 2000 },
  { id: 'dmg',     ic: '💪', name: 'Cochons musclés', desc: 'Dégâts +6 %', max: 15, base: 2500 },
  { id: 'speed',   ic: '⛵', name: 'Voilure améliorée', desc: 'Vitesse +4 %', max: 10, base: 1800 },
  { id: 'cellar',  ic: '🍾', name: 'Cave à rhum', desc: '+1 rhum au départ', max: 5, base: 3000 },
  { id: 'weed',    ic: '🌿', name: 'Plantation secrète', desc: '+1 joint au départ', max: 4, base: 3000 },
  { id: 'loot',    ic: '🪙', name: 'Pillage', desc: '+5 % de doublons gagnés', max: 15, base: 3500 },
  { id: 'magnet',  ic: '🧲', name: 'Grappin', desc: 'Attire les objets de plus loin', max: 6, base: 1500 },
  { id: 'rage',    ic: '🐗', name: 'Rage porcine', desc: 'Le méga-cochon se charge 12 % plus vite', max: 8, base: 4000 },
  { id: 'flair',   ic: '🗺️', name: 'Flair du trésor', desc: 'Les trésors apparaissent plus souvent', max: 4, base: 8000, growth: 2.2 },
  { id: 'cannon',  ic: '💣', name: 'Sabord supplémentaire', desc: '+1 cochon par bordée', max: 3, base: 25000, growth: 3 },
  { id: 'veteran', ic: '🎖️', name: 'Équipage de vétérans', desc: 'Commence avec une amélioration de partie au hasard', max: 3, base: 40000, growth: 2.5 },
  { id: 'revive',  ic: '⚓', name: 'Seconde chance', desc: 'Une fois par partie, ton navire se relève à 50 %', max: 2, base: 75000, growth: 2.7 },
];
const upLevel = id => (profile.up && profile.up[id]) || 0;
const upCost = u => Math.round(u.base * Math.pow(u.growth || 1.75, upLevel(u.id)) / 50) * 50;

// ---------- Niveau de capitaine ----------
const RANKS = ['Mousse', 'Matelot', 'Gabier', 'Canonnier', 'Bosco', 'Quartier-maître', 'Second', 'Capitaine', 'Corsaire', 'Flibustier', 'Terreur des mers', 'Légende vivante', 'Roi des pirates'];
const xpFor = lvl => Math.round(400 * Math.pow(lvl, 1.45));
function rankName(lvl) { return RANKS[Math.min(RANKS.length - 1, Math.floor((lvl - 1) / 2))]; }
function addXp(xp) {
  profile.xp += xp;
  let ups = 0;
  while (profile.xp >= xpFor(profile.level)) {
    profile.xp -= xpFor(profile.level);
    profile.level++;
    ups++;
    const reward = 150 * profile.level;
    profile.coins += reward;
    toast('⭐', 'Niveau ' + profile.level + ' : ' + rankName(profile.level), '+' + reward + ' 🪙');
  }
  saveProfile();
  return ups;
}

// ---------- Contrats du jour et coffre quotidien ----------
const MISSION_POOL = [
  { id: 'kills', txt: n => `Couler ${n} navires`, goals: [15, 25, 40], reward: 1 },
  { id: 'boss', txt: n => `Vaincre ${n} boss`, goals: [1, 2], reward: 2.5 },
  { id: 'chests', txt: n => `Remonter ${n} trésors`, goals: [2, 3, 5], reward: 1.5 },
  { id: 'rums', txt: n => `Boire ${n} rhums`, goals: [5, 8], reward: 1 },
  { id: 'joints', txt: n => `Fumer ${n} joints`, goals: [3, 5], reward: 1 },
  { id: 'combo', txt: n => `Faire un combo x${n}`, goals: [3, 4, 5], reward: 1.5 },
  { id: 'wave', txt: n => `Atteindre la vague ${n}`, goals: [5, 7, 10], reward: 2 },
  { id: 'eaten', txt: n => `Faire dévorer ${n} pirates`, goals: [8, 15], reward: 1 },
  { id: 'ram', txt: n => `Éperonner ${n} navires`, goals: [3, 6], reward: 1.2 },
  { id: 'mega', txt: n => `Lancer ${n} méga-cochons`, goals: [2, 4], reward: 1.3 },
  { id: 'saved', txt: n => `Repêcher ${n} cochons`, goals: [5, 10], reward: 1 },
];
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function seeded(seed) { let x = 0; for (const c of seed) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
function ensureDaily() {
  const key = todayKey();
  if (profile.daily && profile.daily.date === key) return;
  const r = seeded(key + 'cochons');
  const pool = MISSION_POOL.filter(m => m.id !== 'joints' || isWild());
  const ms = [];
  while (ms.length < 3) {
    const m = pool.splice(Math.floor(r() * pool.length), 1)[0];
    const gi = Math.floor(r() * m.goals.length);
    const goal = m.goals[gi];
    ms.push({ id: m.id, goal, prog: 0, claimed: false, reward: Math.round((300 + gi * 250) * m.reward / 10) * 10 });
  }
  profile.daily = { date: key, missions: ms };
  saveProfile();
}
// kind : 'kills', 'boss'… ; mode 'add' (cumul) ou 'max' (record de la partie)
function mission(kind, amount = 1, mode = 'add') {
  ensureDaily();
  for (const m of profile.daily.missions) {
    if (m.id !== kind || m.claimed) continue;
    const before = m.prog >= m.goal;
    m.prog = mode === 'max' ? Math.max(m.prog, amount) : m.prog + amount;
    if (!before && m.prog >= m.goal) toast('📜', 'Contrat rempli !', MISSION_POOL.find(p => p.id === m.id).txt(m.goal));
  }
}
function claimMission(i) {
  const m = profile.daily.missions[i];
  if (!m || m.claimed || m.prog < m.goal) return;
  m.claimed = true;
  profile.coins += m.reward;
  saveProfile();
  toast('💰', 'Récompense', '+' + m.reward + ' 🪙');
  renderDaily();
}
function dailyChestReady() { return profile.lastChest !== todayKey(); }
function openDailyChest() {
  if (!dailyChestReady()) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const yKey = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
  profile.streak = profile.lastChest === yKey ? Math.min(7, (profile.streak || 0) + 1) : 1;
  profile.lastChest = todayKey();
  const reward = 200 + profile.streak * 100 + Math.floor(Math.random() * 150);
  profile.coins += reward;
  profile.chestReward = reward;
  saveProfile();
  toast('🎁', 'Coffre du jour (série ' + profile.streak + ' j)', '+' + reward + ' 🪙');
  if (typeof Sound !== 'undefined') Sound.pickup();
  renderDaily();
}
function renderDaily() {
  ensureDaily();
  const box = document.getElementById('daily');
  if (!box) return;
  box.innerHTML = '';
  const chest = document.createElement('button');
  chest.className = 'chestbtn' + (dailyChestReady() ? ' ready' : '');
  chest.textContent = dailyChestReady() ? '🎁 Ouvrir le coffre du jour' : '🎁 Coffre du jour ouvert (série ' + (profile.streak || 1) + ' j). Reviens demain !';
  chest.disabled = !dailyChestReady();
  chest.onclick = openDailyChest;
  box.appendChild(chest);
  // pub récompensée : doubler le coffre du jour (une fois par jour)
  if (!dailyChestReady() && profile.chestDoubled !== todayKey() && profile.chestReward && typeof Ads !== 'undefined' && Ads.available()) {
    const dbl = document.createElement('button');
    dbl.className = 'adbtn';
    dbl.innerHTML = '📺 Regarder une pub : doubler le coffre <b>+' + profile.chestReward + ' 🪙</b>';
    dbl.onclick = () => Ads.rewarded(() => {
      profile.coins += profile.chestReward; profile.chestDoubled = todayKey(); saveProfile();
      toast('🎁', 'Coffre doublé !', '+' + profile.chestReward + ' 🪙'); refreshWallet(); renderDaily();
    }, () => toast('📺', 'Pas de pub disponible', 'Réessaie un peu plus tard'));
    box.appendChild(dbl);
  }
  profile.daily.missions.forEach((m, i) => {
    const row = document.createElement('div'); row.className = 'mission' + (m.claimed ? ' done' : '');
    const t = document.createElement('span'); t.textContent = MISSION_POOL.find(p => p.id === m.id).txt(m.goal);
    const bar = document.createElement('div'); bar.className = 'mbar';
    const fill = document.createElement('div'); fill.style.width = Math.min(100, m.prog / m.goal * 100) + '%'; bar.appendChild(fill);
    const b = document.createElement('button');
    b.textContent = m.claimed ? '✓' : m.prog >= m.goal ? '+' + m.reward + ' 🪙' : Math.min(m.prog, m.goal) + '/' + m.goal;
    b.disabled = m.claimed || m.prog < m.goal;
    if (!b.disabled) b.className = 'claim';
    b.onclick = () => claimMission(i);
    row.append(t, bar, b);
    box.appendChild(row);
  });
}

// ---------- Codes secrets ----------
const CHEATS = {
  GROUIK: () => { profile.coins += 100000; return '+100 000 doublons'; },
  JAMBONDOR: () => { profile.coins += 1000000; return '+1 000 000 doublons'; },
  TOUTDEBLOQUE: () => {
    for (const tab of ['ship', 'pig', 'map']) for (const id in COSMETICS[tab]) if (!profile.owned[tab].includes(id)) profile.owned[tab].push(id);
    return 'Toute la boutique est débloquée';
  },
  MAXOUT: () => { for (const u of PERM_UPS) profile.up[u.id] = u.max; return 'Améliorations au maximum'; },
  KRAKEN: () => { save.set('startWave', 9); return 'Prochaine partie : vague 9 (boss en approche)'; },
  DEJANTE: () => { const on = !isWild(); localStorage.setItem('cp_wild', JSON.stringify(on)); if (typeof applyWild === 'function') applyWild(); return on ? 'Contenu déjanté activé (gore, joints, mode GAB)' : 'Version tout public'; },
  RAZ: () => { localStorage.removeItem(PROFILE_KEY); setTimeout(() => location.reload(), 600); return 'Profil remis à zéro'; },
};
function tryCheat(code) {
  if (STRICT) return false;
  const c = String(code || '').trim().toUpperCase().replace(/\s+/g, '');
  const fn = CHEATS[c];
  if (!fn) { toast('❌', 'Code inconnu', ''); return false; }
  const msg = fn();
  saveProfile();
  toast('🏴‍☠️', 'Code secret activé', msg);
  if (typeof Sound !== 'undefined') Sound.pickup();
  refreshWallet();
  return true;
}

// ---------- Succès ----------
const ACHIEVEMENTS = [
  { id: 'first_blood', ic: '🩸', name: 'Premier sang', desc: 'Couler ton premier navire', coins: 100 },
  { id: 'butcher', ic: '🔪', name: 'Boucher des mers', desc: 'Couler 100 navires au total', coins: 1500, gems: 20 },
  { id: 'genocide', ic: '☠️', name: 'Fléau des océans', desc: 'Couler 500 navires au total', coins: 5000, gems: 50 },
  { id: 'combo5', ic: '🔥', name: 'Carnage', desc: 'Atteindre un combo x5', coins: 400 },
  { id: 'combo8', ic: '🌋', name: 'Apocalypse porcine', desc: 'Atteindre un combo x8', coins: 1000, gems: 10 },
  { id: 'wave5', ic: '🌊', name: 'Loup de mer', desc: 'Atteindre la vague 5', coins: 300 },
  { id: 'wave10', ic: '⚓', name: 'Vieux briscard', desc: 'Atteindre la vague 10', coins: 1000, gems: 10 },
  { id: 'wave20', ic: '👑', name: 'Roi des pirates', desc: 'Atteindre la vague 20', coins: 4000, gems: 40 },
  { id: 'jambon', ic: '🍖', name: 'Jambon fumé', desc: 'Couler Le Jambon Noir', coins: 800, gems: 5 },
  { id: 'kraken', ic: '🐙', name: 'Calamars à la romaine', desc: 'Vaincre le Kraken', coins: 1000, gems: 10 },
  { id: 'ghost', ic: '👻', name: 'Exorciste', desc: 'Couler le Hollandais Volant', coins: 1000, gems: 10 },
  { id: 'sow', ic: '🐖', name: 'Mamie au four', desc: 'Abattre Mamie Truie', coins: 1000, gems: 10 },
  { id: 'all_bosses', ic: '🏆', name: 'Tableau de chasse', desc: 'Vaincre les 4 boss', coins: 3000, gems: 50 },
  { id: 'drunk6', ic: '🍾', name: 'Alcoolique anonyme', desc: 'Boire 6 rhums dans une partie', coins: 300 },
  { id: 'rasta', ic: '🌿', name: 'Rasta des mers', desc: 'Fumer 5 joints dans une partie', coins: 300 },
  { id: 'badtrip', ic: '😵', name: 'Bad trip', desc: 'S\'endormir à la barre', coins: 150 },
  { id: 'cocktail', ic: '🌀', name: 'Cocktail explosif', desc: 'Être bourré ET défoncé en même temps', coins: 500, gems: 5 },
  { id: 'vomit', ic: '🤮', name: 'Mal de mer', desc: 'Vomir par-dessus bord', coins: 150 },
  { id: 'pompette', ic: '🥴', name: 'Capitaine Pompette', desc: 'Finir une vague complètement bourré', coins: 500 },
  { id: 'sharks', ic: '🦈', name: 'Ami des requins', desc: 'Faire dévorer 50 pirates', coins: 800, gems: 5 },
  { id: 'ram', ic: '🦏', name: 'Bélier', desc: 'Couler un navire en l\'éperonnant', coins: 300 },
  { id: 'treasure', ic: '💰', name: 'Chasseur de trésor', desc: 'Remonter 10 trésors', coins: 800, gems: 10 },
  { id: 'saver', ic: '🛟', name: 'SPA des mers', desc: 'Repêcher 30 cochons', coins: 400 },
  { id: 'rich', ic: '🪙', name: 'Rentier', desc: 'Avoir 10 000 doublons', coins: 800 },
  { id: 'mega', ic: '🐗', name: 'Méga-cochon', desc: 'Écraser 3 navires avec un seul méga-cochon', coins: 600 },
  { id: 'storm', ic: '⛈️', name: 'Dompteur de tempête', desc: 'Survivre à une tempête', coins: 400 },
  { id: 'lvl10', ic: '⭐', name: 'Gradé', desc: 'Atteindre le niveau 10', coins: 2000 },
  { id: 'daily3', ic: '📜', name: 'Pirate assidu', desc: 'Ouvrir le coffre du jour 3 jours de suite', coins: 1000 },
  { id: 'upgrader', ic: '⚓', name: 'Armateur', desc: 'Acheter 20 niveaux d\'améliorations', coins: 1500 },
  { id: 'tycoon', ic: '🏰', name: 'Magnat', desc: 'Acheter 60 niveaux d\'améliorations', coins: 10000 },
  { id: 'luxury', ic: '💎', name: 'Pirate de luxe', desc: 'Posséder le Navire des Enfers', coins: 5000 },
  { id: 'collector', ic: '🎨', name: 'Collectionneur', desc: 'Posséder 6 objets de la boutique', coins: 1000, gems: 15 },
  { id: 'untouched', ic: '🛡️', name: 'Intouchable', desc: 'Finir une vague sans dégâts', coins: 400 },
];

// succès liés aux joints : impossibles à obtenir sur les portails tout public
if (STRICT) for (const id of ['rasta', 'badtrip', 'cocktail']) ACHIEVEMENTS.splice(ACHIEVEMENTS.findIndex(a => a.id === id), 1);
for (const a of ACHIEVEMENTS) { a.coins = (a.coins || 0) + (a.gems || 0) * 40; a.gems = 0; }

function unlock(id) {
  if (profile.ach[id]) return;
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (!a) return;
  profile.ach[id] = Date.now();
  profile.coins += a.coins || 0;
  saveProfile();
  toast(a.ic, 'Succès : ' + a.name, '+' + a.coins + ' 🪙');
  if (typeof Sound !== 'undefined') Sound.pickup();
  if (['jambon', 'kraken', 'ghost', 'sow'].every(k => profile.ach[k])) unlock('all_bosses');
}

function checkProfileAchievements() {
  const s = profile.stats;
  if (s.kills >= 100) unlock('butcher');
  if (s.kills >= 500) unlock('genocide');
  if (s.eaten >= 50) unlock('sharks');
  if (s.chests >= 10) unlock('treasure');
  if (s.saved >= 30) unlock('saver');
  if (profile.coins >= 10000) unlock('rich');
  const owned = profile.owned.ship.length + profile.owned.pig.length + profile.owned.map.length - 3;
  if (owned >= 6) unlock('collector');
  if (profile.level >= 10) unlock('lvl10');
  if ((profile.streak || 0) >= 3) unlock('daily3');
  const ups = Object.values(profile.up || {}).reduce((a, b) => a + b, 0);
  if (ups >= 20) unlock('upgrader');
  if (ups >= 60) unlock('tycoon');
  if (profile.owned.ship.includes('enfer')) unlock('luxury');
}

// ---------- Notifications (toasts) ----------
const toastQueue = [];
let toastBusy = false;
function toast(ic, title, sub) {
  toastQueue.push({ ic, title, sub });
  if (!toastBusy) nextToast();
}
function nextToast() {
  const el = document.getElementById('toast');
  const t = toastQueue.shift();
  if (!t || !el) { toastBusy = false; return; }
  toastBusy = true;
  el.innerHTML = '';
  const ic = document.createElement('span'); ic.className = 'tic'; ic.textContent = t.ic;
  const box = document.createElement('div');
  const b = document.createElement('b'); b.textContent = t.title;
  const s = document.createElement('small'); s.textContent = t.sub;
  box.append(b, s); el.append(ic, box);
  el.classList.add('show');
  setTimeout(() => { el.classList.remove('show'); setTimeout(nextToast, 350); }, 2600);
}

function refreshWallet() {
  for (const el of document.querySelectorAll('.wallet')) el.textContent = '🪙 ' + profile.coins.toLocaleString(LOCALE) + ' doublons';
  const lv = document.getElementById('levelInfo');
  if (lv) {
    lv.querySelector('b').textContent = 'Niv. ' + profile.level + ' · ' + rankName(profile.level);
    lv.querySelector('i').style.width = Math.min(100, profile.xp / xpFor(profile.level) * 100) + '%';
  }
}

// ---------- Boutique ----------
let shopTab = 'ship';
function renderShop() {
  refreshWallet();
  for (const b of document.querySelectorAll('#shopTabs button')) b.classList.toggle('on', b.dataset.tab === shopTab);
  const grid = document.getElementById('shopGrid');
  grid.innerHTML = '';
  if (shopTab === 'up') {
    for (const u of PERM_UPS) {
      if (u.id === 'weed' && !isWild()) continue;
      const lvl = upLevel(u.id), maxed = lvl >= u.max, cost = upCost(u);
      const card = document.createElement('div'); card.className = 'item';
      const prev = document.createElement('div'); prev.className = 'prev big up';
      prev.textContent = u.ic;
      const pips = document.createElement('div'); pips.className = 'pips';
      for (let i = 0; i < u.max; i++) { const d = document.createElement('i'); if (i < lvl) d.className = 'on'; pips.appendChild(d); }
      prev.appendChild(pips);
      const info = document.createElement('div'); info.className = 'iinfo';
      const n = document.createElement('b'); n.textContent = u.name + ' (' + lvl + '/' + u.max + ')';
      const d = document.createElement('span'); d.textContent = u.desc;
      info.append(n, d);
      const btn = document.createElement('button');
      if (maxed) { btn.textContent = 'MAX'; btn.disabled = true; }
      else {
        btn.textContent = cost.toLocaleString(LOCALE) + ' 🪙';
        btn.className = profile.coins >= cost ? 'buy' : 'buy no';
        btn.onclick = () => {
          if (profile.coins < cost) { toast('🪙', 'Pas assez de doublons', 'Coule des navires et trouve des trésors !'); return; }
          profile.coins -= cost; profile.up[u.id] = lvl + 1; saveProfile(); checkProfileAchievements();
          if (typeof Sound !== 'undefined') Sound.pickup();
          renderShop();
        };
      }
      card.append(prev, info, btn);
      grid.appendChild(card);
    }
    return;
  }
  const list = COSMETICS[shopTab];
  for (const id in list) {
    const it = list[id];
    const owned = profile.owned[shopTab].includes(id);
    const equipped = profile.equip[shopTab] === id;
    const card = document.createElement('div'); card.className = 'item' + (equipped ? ' eq' : '');
    const cv = document.createElement('canvas'); cv.className = 'prev'; cv.width = 160; cv.height = 110;
    card.appendChild(cv);
    const info = document.createElement('div'); info.className = 'iinfo';
    const n = document.createElement('b'); n.textContent = it.name;
    const d = document.createElement('span'); d.textContent = it.desc;
    info.append(n, d);
    const btn = document.createElement('button');
    if (equipped) { btn.textContent = 'Équipé'; btn.disabled = true; }
    else if (owned) { btn.textContent = 'Équiper'; btn.onclick = () => { profile.equip[shopTab] = id; saveProfile(); renderShop(); }; }
    else {
      const [amt, cur] = it.cost;
      btn.textContent = amt.toLocaleString(LOCALE) + ' 🪙';
      const can = profile.coins >= amt;
      btn.className = can ? 'buy' : 'buy no';
      btn.onclick = () => {
        if (profile.coins < amt) { toast('🪙', 'Pas assez de doublons', 'Coule des navires et trouve des trésors !'); return; }
        profile.coins -= amt;
        profile.owned[shopTab].push(id);
        profile.equip[shopTab] = id;
        saveProfile();
        if (typeof Sound !== 'undefined') Sound.pickup();
        toast('🎉', 'Débloqué !', it.name);
        checkProfileAchievements();
        renderShop();
      };
    }
    card.append(info, btn);
    grid.appendChild(card);
    if (typeof drawPreview === 'function') drawPreview(cv, shopTab, id);
  }
}

function renderAchievements() {
  const box = document.getElementById('achList');
  box.innerHTML = '';
  const done = ACHIEVEMENTS.filter(a => profile.ach[a.id]).length;
  document.getElementById('achCount').textContent = done + ' / ' + ACHIEVEMENTS.length;
  for (const a of ACHIEVEMENTS) {
    const ok = !!profile.ach[a.id];
    const row = document.createElement('div'); row.className = 'ach' + (ok ? ' ok' : '');
    const ic = document.createElement('span'); ic.className = 'tic'; ic.textContent = ok ? a.ic : '🔒';
    const info = document.createElement('div');
    const n = document.createElement('b'); n.textContent = a.name;
    const d = document.createElement('span'); d.textContent = a.desc;
    info.append(n, d);
    const r = document.createElement('small');
    r.textContent = a.coins + ' 🪙';
    row.append(ic, info, r);
    box.appendChild(row);
  }
  const st = profile.stats;
  document.getElementById('statsLine').textContent =
    `Parties : ${st.games} · Navires coulés : ${st.kills} · Boss : ${st.bosses} · Trésors : ${st.chests} · Pirates dévorés : ${st.eaten} · Rhums bus : ${st.rums}`;
}

ensureDaily();
