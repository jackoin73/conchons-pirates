/* Cochons Pirates — profil, boutique, succès et achats Google Play. Chargé avant game.js. */
'use strict';

// ---------- Profil sauvegardé ----------
const PROFILE_KEY = 'cp_profile';
const profile = (() => {
  const base = {
    coins: 0, gems: 0,
    owned: { ship: ['classic'], pig: ['pink'], map: ['caraibes'] },
    equip: { ship: 'classic', pig: 'pink', map: 'caraibes' },
    ach: {},
    stats: { kills: 0, eaten: 0, chests: 0, bosses: 0, rums: 0, games: 0, saved: 0, vomits: 0 },
    purchases: [],
  };
  try {
    const raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
    if (raw) {
      Object.assign(base, raw);
      base.owned = Object.assign({ ship: ['classic'], pig: ['pink'], map: ['caraibes'] }, raw.owned);
      base.equip = Object.assign({ ship: 'classic', pig: 'pink', map: 'caraibes' }, raw.equip);
      base.stats = Object.assign({ kills: 0, eaten: 0, chests: 0, bosses: 0, rums: 0, games: 0, saved: 0, vomits: 0 }, raw.stats);
    }
  } catch (e) { /* profil neuf */ }
  return base;
})();
function saveProfile() { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch (e) { /* rien */ } }

// ---------- Cosmétiques ----------
// cost: [montant, 'coins' | 'gems']
const SHIP_SKINS = {
  classic:  { name: 'Le Groin Sanglant', desc: 'Le navire de base. Il pue le lard.', cost: null, hull: '#8b5a2b', deck: '#c58b4f', sail: '#f4ecd8', flag: '#d62828', mark: '#d62828' },
  boucher:  { name: 'La Boucherie', desc: 'Voiles tachées de sang, coque rouge sombre.', cost: [1500, 'coins'], hull: '#6b0f0f', deck: '#a33a2a', sail: '#e9d8cf', flag: '#1a1a1a', mark: '#8a0000', pattern: 'blood' },
  marine:   { name: 'Corsaire Royal', desc: 'Bleu marine et voiles rayées.', cost: [2500, 'coins'], hull: '#1d3557', deck: '#457b9d', sail: '#f1faee', flag: '#e63946', mark: '#1d3557', pattern: 'stripes' },
  dore:     { name: 'Le Lingot', desc: 'Coque plaquée or. Ça brille, ça coule pareil.', cost: [6000, 'coins'], hull: '#c9a227', deck: '#ffe08a', sail: '#fff4d1', flag: '#8a5a00', mark: '#8a5a00', pattern: 'gold' },
  fantome:  { name: 'Navire Fantôme', desc: 'Translucide et verdâtre. Hou hou.', cost: [150, 'gems'], hull: '#2f5d50', deck: '#6fbf9f', sail: '#c8ffe8', flag: '#0b3d2e', mark: '#0b3d2e', pattern: 'ghost' },
  licorne:  { name: 'Licorne de Guerre', desc: 'Voiles arc-en-ciel. Les ennemis pleurent.', cost: [250, 'gems'], hull: '#f7a8d8', deck: '#ffd6f0', sail: '#fff', flag: '#7b2cbf', mark: '#7b2cbf', pattern: 'rainbow' },
};
const PIG_SKINS = {
  pink:     { name: 'Cochon rose', desc: 'Le classique. Il a peur.', cost: null, body: '#ff9eb5', dark: '#e5738f' },
  sanglier: { name: 'Sanglier', desc: 'Poilu, avec des défenses.', cost: [800, 'coins'], body: '#7a5236', dark: '#4e3322', tusks: true },
  zombie:   { name: 'Cochon zombie', desc: 'Vert, puant, déjà mort.', cost: [2000, 'coins'], body: '#8fbf6a', dark: '#5f8a3f', zombie: true },
  robot:    { name: 'Robo-Cochon', desc: 'Groin en titane.', cost: [3500, 'coins'], body: '#b0b8c0', dark: '#6c757d', robot: true },
  disco:    { name: 'Cochon disco', desc: 'Il change de couleur en volant.', cost: [120, 'gems'], body: 'disco', dark: '#333' },
  licorne:  { name: 'Cochicorne', desc: 'Une corne et une traînée arc-en-ciel.', cost: [200, 'gems'], body: '#ffffff', dark: '#f7a8d8', horn: true, trail: true },
};
const MAPS = {
  caraibes: { name: 'Mer des Caraïbes', desc: 'Eau turquoise, plages et palmiers.', cost: null, water: '#1679a6', wave: '#3aa0cc', shallow: '#4fc3e0', sand: '#f1d38b', grass: '#5aa947', border: '#0b3d5c', palm: '#2f8a2f' },
  glace:    { name: 'Mer Glacée', desc: 'Icebergs et navires qui glissent.', cost: [2500, 'coins'], water: '#5d8fb0', wave: '#a9cde3', shallow: '#cfe9f5', sand: '#f4fbff', grass: '#d6ecf7', border: '#2d4f66', palm: '#9fc3d8', icy: true },
  sang:     { name: 'Mer de Sang', desc: 'Eau rouge. Deux fois plus de requins.', cost: [4000, 'coins'], water: '#7a1010', wave: '#a32020', shallow: '#b33a3a', sand: '#d9b48a', grass: '#4a3a2a', border: '#3a0505', palm: '#3a2a1a', sharks: 2 },
  rhum:     { name: 'Océan de Rhum', desc: 'Tout le monde est un peu pompette. Rhum partout.', cost: [180, 'gems'], water: '#b8731a', wave: '#d99a3f', shallow: '#e8b866', sand: '#f6deb0', grass: '#8a5a1a', border: '#5a3300', palm: '#6b8e23', rum: true },
  toxique:  { name: 'Lagune Toxique', desc: 'Eau radioactive : +25 % de dégâts pour tout le monde.', cost: [300, 'gems'], water: '#2e7d32', wave: '#76ff03', shallow: '#9ccc65', sand: '#c5e1a5', grass: '#33691e', border: '#0d3b10', palm: '#1b5e20', toxic: true },
};
const COSMETICS = { ship: SHIP_SKINS, pig: PIG_SKINS, map: MAPS };

// ---------- Packs payants (Google Play Billing via l'appli Android) ----------
const GEM_PACKS = [
  { sku: 'perles_100', name: 'Bourse de perles', desc: '100 perles noires', gems: 100, fallback: '0,99 €' },
  { sku: 'perles_550', name: 'Coffret de perles', desc: '550 perles noires (+10 %)', gems: 550, fallback: '4,99 €' },
  { sku: 'perles_1200', name: 'Trésor de perles', desc: '1 200 perles noires (+20 %)', gems: 1200, fallback: '9,99 €' },
  { sku: 'coffre_capitaine', name: 'Coffre du Capitaine', desc: '500 perles + 5 000 doublons. Achat unique.', gems: 500, coins: 5000, once: true, fallback: '2,99 €' },
];

const Billing = {
  service: null, prices: {}, ready: false,
  async init() {
    if (!('getDigitalGoodsService' in window)) return;
    try {
      this.service = await window.getDigitalGoodsService('https://play.google.com/billing');
      if (!this.service) return;
      const details = await this.service.getDetails(GEM_PACKS.map(p => p.sku));
      for (const d of details) {
        try { this.prices[d.itemId] = new Intl.NumberFormat(navigator.language, { style: 'currency', currency: d.price.currency }).format(d.price.value); }
        catch (e) { this.prices[d.itemId] = d.price.value + ' ' + d.price.currency; }
      }
      this.ready = true;
      await this.restore();
    } catch (e) { this.service = null; }
  },
  // Livre les achats payés mais pas encore livrés
  async restore() {
    if (!this.service) return;
    try {
      const list = await this.service.listPurchases();
      for (const p of list) {
        const pack = GEM_PACKS.find(g => g.sku === p.itemId);
        if (!pack) continue;
        // achat payé mais pas encore livré (appli fermée pendant le paiement…)
        try { await this.service.consume(p.purchaseToken); grantPack(pack); } catch (e) { /* déjà livré */ }
      }
    } catch (e) { /* rien */ }
  },
  async buy(pack) {
    if (!this.service || !window.PaymentRequest) { toast('🛒', 'Achats réels', 'Disponibles dans l\'appli Android (Google Play).'); return; }
    if (pack.once && profile.purchases.includes(pack.sku)) { toast('✅', 'Déjà acheté', pack.name); return; }
    try {
      const req = new PaymentRequest([{ supportedMethods: 'https://play.google.com/billing', data: { sku: pack.sku } }],
        { total: { label: 'Total', amount: { currency: 'EUR', value: '0' } } });
      const res = await req.show();
      const token = res.details.purchaseToken;
      // « consume » valide l'achat auprès de Google Play (sinon il est remboursé au bout de 3 jours)
      await this.service.consume(token);
      await res.complete('success');
      grantPack(pack);
    } catch (e) {
      toast('⚠️', 'Achat annulé', '');
    }
  },
  priceOf(pack) { return this.prices[pack.sku] || pack.fallback; },
};
function grantPack(pack) {
  profile.gems += pack.gems || 0;
  profile.coins += pack.coins || 0;
  if (pack.once && !profile.purchases.includes(pack.sku)) profile.purchases.push(pack.sku);
  saveProfile();
  toast('💎', 'Merci capitaine !', '+' + pack.gems + ' perles' + (pack.coins ? ' et +' + pack.coins + ' doublons' : ''));
  refreshWallet();
  if (typeof renderShop === 'function') renderShop();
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
  { id: 'rich', ic: '🪙', name: 'Rentier', desc: 'Avoir 10 000 doublons', gems: 20 },
  { id: 'collector', ic: '🎨', name: 'Collectionneur', desc: 'Posséder 6 objets de la boutique', coins: 1000, gems: 15 },
  { id: 'untouched', ic: '🛡️', name: 'Intouchable', desc: 'Finir une vague sans dégâts', coins: 400 },
];

function unlock(id) {
  if (profile.ach[id]) return;
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (!a) return;
  profile.ach[id] = Date.now();
  profile.coins += a.coins || 0;
  profile.gems += a.gems || 0;
  saveProfile();
  toast(a.ic, 'Succès : ' + a.name, [a.coins ? '+' + a.coins + ' 🪙' : '', a.gems ? '+' + a.gems + ' 💎' : ''].filter(Boolean).join('  '));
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
  for (const el of document.querySelectorAll('.wallet')) el.textContent = '🪙 ' + profile.coins.toLocaleString('fr-FR') + '   💎 ' + profile.gems.toLocaleString('fr-FR');
}

// ---------- Boutique ----------
let shopTab = 'ship';
function renderShop() {
  refreshWallet();
  for (const b of document.querySelectorAll('#shopTabs button')) b.classList.toggle('on', b.dataset.tab === shopTab);
  const grid = document.getElementById('shopGrid');
  grid.innerHTML = '';
  if (shopTab === 'gems') {
    const note = document.createElement('p'); note.className = 'note';
    note.textContent = Billing.ready ? 'Paiement sécurisé par Google Play.' : 'Les achats avec de l\'argent réel se font dans l\'appli Android (Google Play). Les perles se gagnent aussi avec les succès.';
    grid.appendChild(note);
    for (const pack of GEM_PACKS) {
      const owned = pack.once && profile.purchases.includes(pack.sku);
      const card = document.createElement('div'); card.className = 'item';
      card.innerHTML = '<div class="prev big">' + (pack.coins ? '🧰' : '💎') + '</div>';
      const info = document.createElement('div'); info.className = 'iinfo';
      const n = document.createElement('b'); n.textContent = pack.name;
      const d = document.createElement('span'); d.textContent = pack.desc;
      info.append(n, d);
      const btn = document.createElement('button');
      btn.textContent = owned ? 'Acheté' : Billing.priceOf(pack);
      btn.disabled = owned;
      btn.onclick = () => Billing.buy(pack);
      card.append(info, btn);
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
      btn.textContent = amt.toLocaleString('fr-FR') + (cur === 'gems' ? ' 💎' : ' 🪙');
      const can = (cur === 'gems' ? profile.gems : profile.coins) >= amt;
      btn.className = can ? 'buy' : 'buy no';
      btn.onclick = () => {
        if ((cur === 'gems' ? profile.gems : profile.coins) < amt) {
          if (cur === 'gems') { shopTab = 'gems'; renderShop(); } else toast('🪙', 'Pas assez de doublons', 'Coule des navires et trouve des trésors !');
          return;
        }
        if (cur === 'gems') profile.gems -= amt; else profile.coins -= amt;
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
    r.textContent = [a.coins ? a.coins + ' 🪙' : '', a.gems ? a.gems + ' 💎' : ''].filter(Boolean).join(' ');
    row.append(ic, info, r);
    box.appendChild(row);
  }
  const st = profile.stats;
  document.getElementById('statsLine').textContent =
    `Parties : ${st.games} · Navires coulés : ${st.kills} · Boss : ${st.bosses} · Trésors : ${st.chests} · Pirates dévorés : ${st.eaten} · Rhums bus : ${st.rums}`;
}

Billing.init();
