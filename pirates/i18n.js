// ---------- Langues : français / anglais ----------
// Le jeu est écrit en français. En anglais, tout texte affiché (DOM et canvas) passe par T().
// Langue : choix enregistré, sinon celle du navigateur (français si le navigateur est en français, anglais sinon).
const LANG = (() => {
  try { const v = localStorage.getItem('cp_lang'); if (v) return JSON.parse(v); } catch (e) {}
  const l = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
  return l.startsWith('fr') ? 'fr' : 'en';
})();
const LOCALE = LANG === 'fr' ? 'fr-FR' : 'en-US';
function setLang(l) { try { localStorage.setItem('cp_lang', JSON.stringify(l)); } catch (e) {} location.reload(); }

const EN = {
  // --- Interface (index.html) ---
  'Coque': 'Hull', 'Ivresse': 'Drunk', 'Planage': 'High', 'Vague 1': 'Wave 1', 'pts · 🪙': 'pts · 🪙', 'MÉGA': 'MEGA', 'FEU': 'FIRE',
  'COCHONS': 'PIRATE', 'PIRATES': 'PIGS', '🏴‍☠️ Capitaine': '🏴‍☠️ Captain', 'Ton pseudo': 'Your name',
  '⚡ MODE GAB : surpuissant, mais les ennemis sont déchaînés ⚡': '⚡ GAB MODE: overpowered, but the enemies go wild ⚡',
  "⚔️ À L'ABORDAGE !": '⚔️ SET SAIL!', 'Boutique': 'Shop', 'Succès': 'Achievements', 'Réglages': 'Settings', 'Aide': 'Help',
  'Code secret': 'Secret code', "📜 Aujourd'hui": '📜 Today', 'Retour': 'Back',
  '⛵ Navires': '⛵ Ships', '🐷 Cochons': '🐷 Pigs', '🗺️ Cartes': '🗺️ Maps', '⚓ Améliorations': '⚓ Upgrades',
  '🔊 Bruitages': '🔊 Sound effects', '🎵 Musique': '🎵 Music', '🩸 Gore': '🩸 Gore', '🍺 Mode bourré permanent': '🍺 Always drunk',
  '🌿 Mode planant permanent': '🌿 Always high', '🔞 Contenu déjanté (gore, joints, mode GAB)': '🔞 Wild content (gore, weed, GAB mode)',
  '🌐 Langue': '🌐 Language', '❤️ Soutenir le jeu': '❤️ Support the game',
  'Comment jouer': 'How to play', '🕹️ Commandes': '🕹️ Controls', "Gauche de l'écran": 'Left side of the screen',
  ': glisse le doigt pour diriger le navire.': ': drag your finger to steer the ship.',
  ": bordée de cochons du côté de l'ennemi. Maintiens pour tirer en continu.": ': fires a broadside of pigs toward the enemy. Hold to keep firing.',
  '🐗 MÉGA': '🐗 MEGA',
  ': la jauge sous FEU se remplit en faisant des dégâts. Pleine, lance un cochon géant qui écrase tout.': ': the bar under FIRE fills as you deal damage. When full, launch a giant pig that crushes everything.',
  'Clavier : ZQSD / flèches, Espace = feu, E = méga, R = rhum,': 'Keyboard: WASD / arrows, Space = fire, E = mega, R = rum,',
  'F = joint,': 'F = joint,', 'P = pause.': 'P = pause.', '🍾 Rhum': '🍾 Rum', 'et 🌿 joint': 'and 🌿 weed', 'Rhum': 'Rum', 'Joint': 'Joint',
  ': répare la coque, cochons plus violents… mais tu vois double, tu tournes mal et tu dérives. Trop = vomi.': ': repairs the hull and makes pigs hit harder… but you see double, steer badly and drift. Too much = puke.',
  ': le temps ralentit et la coque se répare, mais tu recharges lentement et tu hallucines. Trop = bad trip.': ': time slows down and the hull heals, but you reload slowly and hallucinate. Too much = bad trip.',
  '🌊 En mer': '🌊 At sea', "Fonce de face dans un navire pour l'éperonner.": 'Hit a ship head-on to ram it.',
  '🗺️ Trésor signalé : va sur le X doré et ralentis pour le remonter.': '🗺️ Treasure spotted: sail to the golden X and slow down to haul it up.',
  'Ramasse ce qui flotte : rhum, herbe, cochons dorés, marteaux, coffres.': 'Grab floating loot: rum, weed, golden pigs, hammers, chests.',
  'Ramasse ce qui flotte : rhum, cochons dorés, marteaux, coffres.': 'Grab floating loot: rum, golden pigs, hammers, chests.',
  'Boss tous les 5 vagues, et parfois en surprise. Gare aux tempêtes et au brouillard.': 'A boss every 5 waves, sometimes by surprise. Beware of storms and fog.',
  '🪙 Progression': '🪙 Progress', 'Les doublons gagnés achètent navires, cochons, cartes et améliorations permanentes.': 'Doubloons buy ships, pigs, maps and permanent upgrades.',
  'Chaque jour : un coffre gratuit et 3 contrats à remplir.': 'Every day: a free chest and 3 contracts to complete.',
  'Monte en grade, de Mousse à Roi des pirates.': 'Rank up from Cabin Boy to Pirate King.',
  'Vague terminée !': 'Wave cleared!', 'Choisis une amélioration': 'Pick an upgrade', '▶ Reprendre': '▶ Resume', '⚙️ Réglages': '⚙️ Settings',
  '🏳️ Abandonner le navire': '🏳️ Abandon ship', 'COULÉ !': 'SUNK!', '🔁 Rejouer': '🔁 Play again', '🛒 Boutique': '🛒 Shop', '🏠 Menu': '🏠 Menu',
  'Tourne ton téléphone en mode paysage pour mieux voir les cochons 🐷↻': 'Turn your phone sideways to see the pigs better 🐷↻',
  // --- Navires et boss ---
  'Le Groin Sanglant': 'The Bloody Snout', 'Brick': 'Brig', 'Galion': 'Galleon', 'Brûlot': 'Fireship', 'Le Jambon Noir': 'The Black Ham',
  'Le Hollandais Volant': 'The Flying Dutchman', 'Le Kraken': 'The Kraken', 'Tentacule': 'Tentacle', 'Mamie Truie': 'Granny Sow', 'Catapénis': 'Catapeenis',
  // --- En jeu ---
  "À L'ABORDAGE !": 'SET SAIL!', '⚡ GAB EST LÀ ⚡': '⚡ GAB IS HERE ⚡', 'LES ENNEMIS DEVIENNENT FOUS': 'THE ENEMIES GO NUTS',
  '⛈️ TEMPÊTE !': '⛈️ STORM!', '🌫️ BROUILLARD': '🌫️ FOG', '🗺️ Un trésor est signalé !': '🗺️ Treasure spotted!',
  'Plus de rhum !': 'Out of rum!', 'GLOU GLOU GLOU': 'GLUG GLUG GLUG', 'À LA VÔTRE !': 'CHEERS!', 'CUL SEC !': 'BOTTOMS UP!',
  "Plus d'herbe…": 'Out of weed…', '*KOF KOF*': '*COUGH COUGH*', 'Peace & cochons': 'Peace & pigs', 'Oh la vache…': 'Whoa dude…',
  'BAD TRIP… ZZZ': 'BAD TRIP… ZZZ', 'BEUUUARGH !': 'BLEEEARGH!', '+1 RHUM': '+1 RUM', 'COCHONS DORÉS !': 'GOLDEN PIGS!',
  'RÉPARATION': 'REPAIR', 'COFFRE !': 'CHEST!', '+1 JOINT': '+1 JOINT', 'SCHLAAAK !': 'SCHLAAAK!',
  'Ralentis pour remonter le trésor !': 'Slow down to haul up the treasure!', 'TRÉSOR !': 'TREASURE!', '🐗 MÉGA-COCHON !': '🐗 MEGA PIG!',
  'GAB !!!': 'GAB !!!', 'IMBATTABLE': 'UNBEATABLE', "LE BOSS C'EST GAB": 'GAB IS THE BOSS', 'TROP FORT': 'TOO STRONG',
  '⚓ SECONDE CHANCE !': '⚓ SECOND CHANCE!', 'TRIPLÉ !': 'TRIPLE!', 'MASSACRE !': 'MASSACRE!', 'CARNAGE !': 'CARNAGE!', 'BOUCHERIE !': 'BUTCHERY!',
  'APOCALYPSE !': 'APOCALYPSE!', 'LÉGENDE PORCINE !': 'PORK LEGEND!', 'AU FOND !': 'DOWN SHE GOES!', 'BOUFFE DU POISSON !': 'FISH FOOD!',
  'GROUIK !': 'OINK OINK!', 'SAUCISSONNÉ !': 'SAUSAGED!', 'SPLATCH !': 'SPLAT!', 'OINK !': 'OINK!', 'SCHLACK !': 'SCHLACK!', 'BACON !': 'BACON!',
  'ÉPERONNAGE !': 'RAMMED!', 'Cochon repêché ! +1 bordée dorée': 'Pig rescued! +1 golden broadside', 'CROUNCH ! +25': 'CRUNCH! +25',
  'MIAM ! +25': 'YUM! +25', 'REQUIN NOURRI +25': 'SHARK FED +25', 'Pauvre cochon…': 'Poor piggy…', 'HIC !': 'HIC!', 'HIPS !': 'HIC HIC!',
  "J'vous aime les gars…": 'Love you guys…', 'Où est mon perroquet ?': "Where's my parrot?", 'QUINZE HOMMES SUR LE COFFRE DU MORT !': "FIFTEEN MEN ON A DEAD MAN'S CHEST!",
  "T'as vu le ciel ?": 'Dude, look at the sky', "J'ai trop faim…": "I'm sooo hungry…", 'Les cochons… ils volent mec': 'The pigs… they fly, man',
  'On est bien là': 'This is nice', "C'est quoi déjà la mission ?": "What's the mission again?", 'Je sens plus mes jambes de bois': "Can't feel my wooden legs",
  "À L'AIDE": 'HELP!', '⚡ MODE GAB ⚡': '⚡ GAB MODE ⚡', '🏴‍☠️ DE RETOUR !': "🏴‍☠️ I'M BACK!",
  // améliorations de partie
  'Porcherie élargie': 'Bigger Pigsty', '+1 cochon par bordée': '+1 pig per broadside', 'Mousses dopés': 'Pumped-up Crew', 'Rechargement 20% plus rapide': '20% faster reload',
  'Coque en chêne': 'Oak Hull', '+35 coque max et réparation totale': '+35 max hull and full repair', 'Voiles neuves': 'New Sails', '+15% de vitesse': '+15% speed',
  'Cochons nourris aux stéroïdes': 'Steroid-fed Pigs', '+25% de dégâts': '+25% damage', 'Éperon en acier': 'Steel Ram', 'Éperonnage x2.5, tu prends moins de dégâts': 'Ramming x2.5, you take less damage',
  'Cochons à la poudre': 'Gunpowder Pigs', "+15% de chance qu'un cochon explose": '+15% chance for a pig to explode', 'Bacon flambé': 'Flaming Bacon', 'Tes cochons mettent le feu aux navires': 'Your pigs set ships on fire',
  'Foie de pirate': "Pirate's Liver", "+3 rhums, l'ivresse monte moins vite": '+3 rums, you get drunk slower', 'Charpentier à bord': 'Carpenter on Board', 'Répare la coque en continu': 'Slowly repairs the hull',
  'Grappin magnétique': 'Magnetic Grapple', 'Attire les objets flottants de loin': 'Pulls floating loot from afar',
  // --- Fin de partie, pubs ---
  'points': 'points', 'vague': 'wave', 'navires coulés': 'ships sunk', 'doublons': 'doubloons', '🏆 NOUVEAU RECORD !': '🏆 NEW RECORD!',
  'Pas de pub disponible': 'No ad available', 'Réessaie un peu plus tard': 'Try again a bit later', 'Pas assez de doublons': 'Not enough doubloons',
  'Butin doublé !': 'Loot doubled!', 'Coffre doublé !': 'Chest doubled!', 'continuer la partie': 'keep playing',
  // --- Boutique ---
  'Le navire de base. Il pue le lard.': 'The starter ship. Smells like bacon.', 'La Boucherie': 'The Butcher Shop', 'Voiles tachées de sang, coque rouge sombre.': 'Blood-stained sails, dark red hull.',
  'Corsaire Royal': 'Royal Privateer', 'Bleu marine et voiles rayées.': 'Navy blue with striped sails.', 'Le Lingot': 'The Gold Bar', 'Coque plaquée or. Ça brille, ça coule pareil.': 'Gold-plated hull. Shiny, still sinks.',
  'Navire Fantôme': 'Ghost Ship', 'Translucide et verdâtre. Hou hou.': 'See-through and greenish. Boo.', 'Licorne de Guerre': 'War Unicorn', 'Voiles arc-en-ciel. Les ennemis pleurent.': 'Rainbow sails. Enemies cry.',
  'Le Cuirassé': 'The Ironclad', 'Coque en fer rivetée, voiles noires.': 'Riveted iron hull, black sails.', 'Le Tentaculaire': 'The Tentacled', 'Des tentacules sortent de la coque.': 'Tentacles burst out of the hull.',
  'Galion du Roi': "King's Galleon", 'Or massif et velours pourpre.': 'Solid gold and purple velvet.', 'Navire des Enfers': 'Hell Ship', 'Coque brûlante et voiles en flammes.': 'Burning hull, sails on fire.',
  'Cochon rose': 'Pink Pig', 'Le classique. Il a peur.': "The classic. He's scared.", 'Sanglier': 'Wild Boar', 'Poilu, avec des défenses.': 'Hairy, with tusks.',
  'Cochon zombie': 'Zombie Pig', 'Vert, puant, déjà mort.': 'Green, smelly, already dead.', 'Robo-Cochon': 'Robo-Pig', 'Groin en titane.': 'Titanium snout.',
  'Cochon disco': 'Disco Pig', 'Il change de couleur en volant.': 'Changes color as it flies.', 'Cochicorne': 'Pigicorn', 'Une corne et une traînée arc-en-ciel.': 'A horn and a rainbow trail.',
  'Cochon de feu': 'Fire Pig', 'Il brûle en volant. Odeur de lard grillé.': 'Burns as it flies. Smells like crispy bacon.', 'Cochon cosmique': 'Cosmic Pig', "Venu d'une autre galaxie.": 'From another galaxy.',
  'Cochon en or massif': 'Solid Gold Pig', 'Le plus cher de tous. Il brille.': 'The priciest of all. It shines.',
  'Mer des Caraïbes': 'Caribbean Sea', 'Eau turquoise, plages et palmiers.': 'Turquoise water, beaches and palm trees.', 'Mer Glacée': 'Frozen Sea', 'Icebergs et navires qui glissent.': 'Icebergs and slippery ships.',
  'Mer de Sang': 'Sea of Blood', 'Eau rouge. Deux fois plus de requins.': 'Red water. Twice the sharks.', 'Océan de Rhum': 'Ocean of Rum', 'Tout le monde est un peu pompette. Rhum partout.': "Everyone's a bit tipsy. Rum everywhere.",
  'Nuit sans lune': 'Moonless Night', 'Il fait noir. Seule ta lanterne éclaire.': "It's dark. Only your lantern shines.", 'Mer de Lave': 'Lava Sea', 'Tous les cochons mettent le feu.': 'Every pig sets things on fire.',
  'Lagune Toxique': 'Toxic Lagoon', 'Eau radioactive : +25 % de dégâts pour tout le monde.': 'Radioactive water: +25% damage for everyone.',
  'Coque renforcée': 'Reinforced Hull', '+15 de coque max': '+15 max hull', 'Blindage': 'Armor', '-5 % de dégâts reçus': '-5% damage taken',
  'Canonniers entraînés': 'Trained Gunners', 'Rechargement -4 %': 'Reload -4%', 'Cochons musclés': 'Buff Pigs', 'Dégâts +6 %': 'Damage +6%',
  'Voilure améliorée': 'Better Sails', 'Vitesse +4 %': 'Speed +4%', 'Cave à rhum': 'Rum Cellar', '+1 rhum au départ': '+1 rum at start',
  'Plantation secrète': 'Secret Garden', '+1 joint au départ': '+1 joint at start', 'Pillage': 'Plunder', '+5 % de doublons gagnés': '+5% doubloons earned',
  'Grappin': 'Grapple', 'Attire les objets de plus loin': 'Pulls loot from farther away', 'Rage porcine': 'Pig Rage', 'Le méga-cochon se charge 12 % plus vite': 'Mega pig charges 12% faster',
  'Flair du trésor': 'Treasure Nose', 'Les trésors apparaissent plus souvent': 'Treasures show up more often', 'Sabord supplémentaire': 'Extra Gunport',
  'Équipage de vétérans': 'Veteran Crew', 'Commence avec une amélioration de partie au hasard': 'Start each run with a random upgrade', 'Seconde chance': 'Second Chance',
  'Une fois par partie, ton navire se relève à 50 %': 'Once per run, your ship comes back at 50%',
  'MAX': 'MAX', 'Équipé': 'Equipped', 'Équiper': 'Equip', 'Débloqué !': 'Unlocked!', 'Coule des navires et trouve des trésors !': 'Sink ships and find treasure!',
  // --- Grades ---
  'Mousse': 'Cabin Boy', 'Matelot': 'Sailor', 'Gabier': 'Topman', 'Canonnier': 'Gunner', 'Bosco': 'Bosun', 'Quartier-maître': 'Quartermaster', 'Second': 'First Mate',
  'Capitaine': 'Captain', 'Corsaire': 'Privateer', 'Flibustier': 'Buccaneer', 'Terreur des mers': 'Terror of the Seas', 'Légende vivante': 'Living Legend', 'Roi des pirates': 'Pirate King',
  // --- Contrats, coffre, codes ---
  'Contrat rempli !': 'Contract complete!', 'Récompense': 'Reward', '🎁 Ouvrir le coffre du jour': "🎁 Open today's chest",
  '+100 000 doublons': '+100,000 doubloons', '+1 000 000 doublons': '+1,000,000 doubloons', 'Toute la boutique est débloquée': 'The whole shop is unlocked',
  'Améliorations au maximum': 'All upgrades maxed', 'Prochaine partie : vague 9 (boss en approche)': 'Next run: wave 9 (boss incoming)',
  'Contenu déjanté activé (gore, joints, mode GAB)': 'Wild content on (gore, weed, GAB mode)', 'Version tout public': 'Family-friendly version',
  'Profil remis à zéro': 'Profile reset', 'Code inconnu': 'Unknown code', 'Code secret activé': 'Secret code activated',
  // --- Succès ---
  'Premier sang': 'First Blood', 'Couler ton premier navire': 'Sink your first ship', 'Boucher des mers': 'Butcher of the Seas', 'Couler 100 navires au total': 'Sink 100 ships in total',
  'Fléau des océans': 'Scourge of the Oceans', 'Couler 500 navires au total': 'Sink 500 ships in total', 'Carnage': 'Carnage', 'Atteindre un combo x5': 'Reach a x5 combo',
  'Apocalypse porcine': 'Pigpocalypse', 'Atteindre un combo x8': 'Reach a x8 combo', 'Loup de mer': 'Sea Dog', 'Atteindre la vague 5': 'Reach wave 5',
  'Vieux briscard': 'Old Salt', 'Atteindre la vague 10': 'Reach wave 10', 'Atteindre la vague 20': 'Reach wave 20', 'Jambon fumé': 'Smoked Ham', 'Couler Le Jambon Noir': 'Sink The Black Ham',
  'Calamars à la romaine': 'Fried Calamari', 'Vaincre le Kraken': 'Defeat the Kraken', 'Exorciste': 'Exorcist', 'Couler le Hollandais Volant': 'Sink the Flying Dutchman',
  'Mamie au four': 'Roast Granny', 'Abattre Mamie Truie': 'Take down Granny Sow', 'Tableau de chasse': 'Trophy Wall', 'Vaincre les 4 boss': 'Defeat all 4 bosses',
  'Alcoolique anonyme': 'Rum Lover', 'Boire 6 rhums dans une partie': 'Drink 6 rums in one run', 'Rasta des mers': 'Rasta of the Seas', 'Fumer 5 joints dans une partie': 'Smoke 5 joints in one run',
  'Bad trip': 'Bad Trip', "S'endormir à la barre": 'Fall asleep at the wheel', 'Cocktail explosif': 'Explosive Cocktail', 'Être bourré ET défoncé en même temps': 'Be drunk AND high at the same time',
  'Mal de mer': 'Seasick', 'Vomir par-dessus bord': 'Puke overboard', 'Capitaine Pompette': 'Captain Tipsy', 'Finir une vague complètement bourré': 'Clear a wave completely drunk',
  'Ami des requins': 'Shark Buddy', 'Faire dévorer 50 pirates': 'Feed 50 pirates to the sharks', 'Bélier': 'Battering Ram', "Couler un navire en l'éperonnant": 'Sink a ship by ramming it',
  'Chasseur de trésor': 'Treasure Hunter', 'Remonter 10 trésors': 'Haul up 10 treasures', 'SPA des mers': 'Pig Rescue', 'Repêcher 30 cochons': 'Rescue 30 pigs',
  'Rentier': 'Fat Purse', 'Avoir 10 000 doublons': 'Own 10,000 doubloons', 'Méga-cochon': 'Mega Pig', 'Écraser 3 navires avec un seul méga-cochon': 'Crush 3 ships with one mega pig',
  'Dompteur de tempête': 'Storm Tamer', 'Survivre à une tempête': 'Survive a storm', 'Gradé': 'Officer', 'Atteindre le niveau 10': 'Reach level 10',
  'Pirate assidu': 'Loyal Pirate', 'Ouvrir le coffre du jour 3 jours de suite': 'Open the daily chest 3 days in a row', 'Armateur': 'Shipowner', "Acheter 20 niveaux d'améliorations": 'Buy 20 upgrade levels',
  'Magnat': 'Tycoon', "Acheter 60 niveaux d'améliorations": 'Buy 60 upgrade levels', 'Pirate de luxe': 'Luxury Pirate', 'Posséder le Navire des Enfers': 'Own the Hell Ship',
  'Collectionneur': 'Collector', 'Posséder 6 objets de la boutique': 'Own 6 shop items', 'Intouchable': 'Untouchable', 'Finir une vague sans dégâts': 'Clear a wave without taking damage',
  'Tu peux débloquer': 'You can unlock', 'Encore': 'Only', 'pour débloquer': 'more to unlock',
  // --- Tutoriel ---
  '👈 Glisse ici pour diriger': '👈 Drag here to steer', 'Tire avec FEU 👉': 'Shoot with FIRE 👉', 'Coule les navires ennemis !': 'Sink the enemy ships!',
  // --- Mode GAB ---
  'MDR': 'LOL', 'PTDR': 'LMAO', 'CHEH': 'GET REKT', 'OUIIIIII': 'YESSSSS', 'GROUIK GROUIK': 'OINK OINK', "C'EST GAB QUI RÉGALE": "GAB'S TREAT",
  "Y'A AUCUNE RÈGLE": 'NO RULES', 'ÇA VA PAS LA TÊTE ?': 'ARE YOU NUTS?', 'MAMAN REGARDE': 'MOM LOOK', 'JAMBON DE COMBAT': 'BATTLE HAM', 'RIP LES NAVIRES': 'RIP SHIPS',
  'QUOICOUBEH': 'SKIBIDI', 'ABUSÉ': 'BROKEN', 'TRÈS LÉGAL': 'TOTALLY LEGAL', 'ÇA PIQUE': 'THAT STINGS', 'LE COCHON A PARLÉ': 'THE PIG HAS SPOKEN', 'NIVEAU 9000': "IT'S OVER 9000",
  'ON EST LÀ': 'WE OUT HERE', 'TU ES SÛR ?': 'YOU SURE?', 'GROS BOUFFON': 'BIG CLOWN', 'LA PATATE': 'BOOM', 'FRAUDE': 'FRAUD', 'TA GUEULE LE KRAKEN': 'SHUSH, KRAKEN',
  'ÉCLATÉ': 'WRECKED', 'RATATINÉ': 'SQUASHED', 'DÉTRUIT': 'DESTROYED', 'COULÉ AU JUS': 'SUNK IN STYLE', 'RENVOYÉ AU PORT': 'SENT HOME', 'DESCENDU': 'TAKEN DOWN',
  'À LA POUBELLE': 'IN THE TRASH', 'AU REVOIR': 'BYE BYE', 'HUMILIÉ': 'HUMILIATED', 'EN MIETTES': 'IN PIECES', 'MÉGA KILL': 'MEGA KILL', 'MONSTRE': 'MONSTER',
  'INARRÊTABLE': 'UNSTOPPABLE', 'GABTASTIQUE': 'GABTASTIC', 'DIVIN': 'GODLIKE', 'JAMBON SUPRÊME': 'SUPREME HAM', 'GAB DIEU': 'GAB GOD',
  'FÉLICITATIONS !!!': 'CONGRATULATIONS!!!', 'Vous êtes le 1 000 000e pirate.': 'You are the 1,000,000th pirate.', 'Cliquez ici pour gagner un cochon': 'Click here to win a pig',
  'ALERTE VIRUS': 'VIRUS ALERT', 'cochon.exe a infecté votre navire.': 'pig.exe has infected your ship.', 'Gravité : GROUIK': 'Severity: OINK', 'Erreur 404': 'Error 404',
  'Pitié introuvable.': 'Mercy not found.', 'Code : GAB_TROP_FORT': 'Code: GAB_TOO_STRONG', 'Télécharger plus de RAM ?': 'Download more RAM?', 'Votre jambon manque de mémoire.': 'Your ham is low on memory.',
  '[OUI]   [OUI]': '[YES]   [YES]', 'Truies célibataires': 'Single sows', '3 truies près de chez vous': '3 sows near you', 'veulent vous rencontrer': 'want to meet you',
  'Mise à jour': 'Update', 'Installation de GAB 2.0...': 'Installing GAB 2.0...', '3 % — temps restant : 47 ans': '3% — time left: 47 years', 'Avertissement': 'Warning',
  'Trop de GAB détecté': 'Too much GAB detected', 'sur ce réseau.': 'on this network.', 'VOUS AVEZ GAGNÉ': 'YOU WON', 'Un téléphone en or massif !!': 'A solid gold phone!!', '(non)': '(no)',
  'Médecins choqués': 'Doctors hate him', 'Ce pirate a perdu 30 kg': 'This pirate lost 60 lbs', 'avec cette astuce simple': 'with one weird trick', 'Système': 'System',
  'Le capitaine est trop puissant.': 'The captain is too powerful.', 'Continuer quand même ?': 'Continue anyway?', 'Ton ex': 'Your ex', 'cc ça va ?': 'hey u up?', 'vu à 3h47': 'seen at 3:47 am',
  'Anti-virus': 'Antivirus', 'Menace : un cochon volant': 'Threat: a flying pig', "Action : aucune, c'est drôle": "Action: none, it's funny", 'Maman': 'Mom',
  'Le dîner est prêt !!!': 'Dinner is ready!!!', 'DESCENDS TOUT DE SUITE': 'COME DOWN RIGHT NOW', 'MAMAN': 'MOMMY', "C'EST PAS JUSTE": 'NOT FAIR', 'AU SECOURS': 'HELP',
  'NOOOON': 'NOOOO', 'POURQUOI MOI': 'WHY ME', 'JE VEUX RENTRER': 'I WANNA GO HOME', 'IL EST FOU': "HE'S CRAZY", 'APPELEZ LA POLICE': 'CALL THE COPS', 'OUILLE': 'OUCH',
  'HEIN ???': 'HUH???', 'ARRÊTE': 'STOP IT', 'ON ABANDONNE': 'WE GIVE UP', 'TROP STYLÉ': 'DEAL WITH IT', 'ATTRAPE !': 'CATCH!', 'CADEAU !': 'GIFT!', 'POUR TOI': 'FOR YOU',
  'BISOUS': 'KISSES', 'TIENS !': 'HERE!', 'PAF LE ZIZI': 'WEINER WHACK', 'SPLOTCH': 'SPLOTCH',
};

// Textes composés (nombres, noms…) : [motif, remplacement]
const EN_RX = [
  [/^Vague (\d+)$/, 'Wave $1'], [/^VAGUE (\d+)$/, 'WAVE $1'], [/^Vague (\d+) terminée !$/, 'Wave $1 cleared!'],
  [/^Coque (\d+)\/(\d+)$/, 'Hull $1/$2'], [/^ COMBO x(\d+)$/, ' COMBO x$1'], [/^🐖 Bordées dorées : (\d+)$/, '🐖 Golden broadsides: $1'],
  [/^🏆 Record : (.+)$/, '🏆 Best: $1'], [/^Record : (.+)$/, 'Best: $1'], [/^Capitaine (.+)$/, 'Captain $1'],
  [/^⭐ NIVEAU (\d+) : (.+) !$/, (m, a, b) => `⭐ LEVEL ${a}: ${T(b)}!`], [/^Niveau (\d+) : (.+)$/, (m, a, b) => `Level ${a}: ${T(b)}`],
  [/^Niv\. (\d+) · (.+)$/, (m, a, b) => `Lv. ${a} · ${T(b)}`], [/^🪙 (.+) doublons$/, '🪙 $1 doubloons'],
  [/^(.+) \((\d+)\/(\d+)\)$/, (m, a, b, c) => `${T(a)} (${b}/${c})`],
  [/^Succès : (.+)$/, (m, a) => 'Achievement: ' + T(a)], [/^Coffre du jour \(série (\d+) j\)$/, 'Daily chest (streak: $1 days)'],
  [/^🎁 Coffre du jour ouvert \(série (\d+) j\)\. Reviens demain !$/, '🎁 Chest opened (streak: $1 days). Come back tomorrow!'],
  [/^📺 Regarder une pub : doubler le coffre $/, '📺 Watch an ad: double the chest '], [/^📺 Pub : $/, '📺 Ad: '],
  [/^doubler le butin \(\+(.+) 🪙\)$/, 'double the loot (+$1 🪙)'], [/^🪙 Continuer pour $/, '🪙 Continue for '],
  [/^Couler (\d+) navires$/, 'Sink $1 ships'], [/^Vaincre (\d+) boss$/, 'Defeat $1 bosses'], [/^Remonter (\d+) trésors$/, 'Haul up $1 treasures'],
  [/^Boire (\d+) rhums$/, 'Drink $1 rums'], [/^Fumer (\d+) joints$/, 'Smoke $1 joints'], [/^Faire un combo x(\d+)$/, 'Get a x$1 combo'],
  [/^Atteindre la vague (\d+)$/, 'Reach wave $1'], [/^Faire dévorer (\d+) pirates$/, 'Feed $1 pirates to the sharks'], [/^Éperonner (\d+) navires$/, 'Ram $1 ships'],
  [/^Lancer (\d+) méga-cochons$/, 'Launch $1 mega pigs'], [/^Repêcher (\d+) cochons$/, 'Rescue $1 pigs'],
  [/^Parties : (\d+) · Navires coulés : (\d+) · Boss : (\d+) · Trésors : (\d+) · Pirates dévorés : (\d+) · Rhums bus : (\d+)$/,
    'Runs: $1 · Ships sunk: $2 · Bosses: $3 · Treasures: $4 · Pirates eaten: $5 · Rums drunk: $6'],
  [/^(SURPRISE ! )?☠ (.+) ☠$/, (m, s, n) => (s ? 'SURPRISE! ' : '') + '☠ ' + (Object.keys(EN).find(k => k.toUpperCase() === n) ? EN[Object.keys(EN).find(k => k.toUpperCase() === n)].toUpperCase() : n) + ' ☠'],
  [/^(.+) 🪙 JACKPOT$/, '$1 🪙 JACKPOT'], [/^(\d+) \/ (\d+)$/, '$1 / $2'],
];

// Portails à pub (PEGI 12) : boire de l'alcool relève plutôt du PEGI 16, donc le rhum y devient une potion qui donne le tournis.
// Les règles s'appliquent au texte final, en français et en anglais. Notre site et itch.io gardent le rhum.
const SOFT = ['crazygames', 'poki', 'gd'].includes(window.CP_PLATFORM);
const SOFT_RX = [
  [/🍾/gu, '🧪'], [/🍺/gu, '🌀'], [/🥴/gu, '😵'],
  [/Rhums bus/g, 'Potions bues'], [/Rhum\b/g, 'Potion'], [/RHUM\b/g, 'POTION'], [/Cave à rhum/g, 'Cave à potions'], [/rhums\b/g, 'potions'], [/rhum\b/g, 'potion'],
  [/Mode bourré permanent/g, 'Tournis permanent'], [/l'ivresse monte/g, 'le tournis monte'], [/Ivresse/g, 'Tournis'],
  [/est un peu pompette/g, 'a un peu le tournis'], [/Capitaine Pompette/g, 'Capitaine Tournis'], [/complètement bourré/g, 'en plein tournis'],
  [/Alcoolique anonyme/g, 'Amateur de potions'], [/Foie de pirate/g, 'Estomac de pirate'], [/À LA VÔTRE !/g, 'ÇA PÉTILLE !'], [/CUL SEC !/g, 'ÇA PIQUE !'],
  [/HIPS !|\*hic\*|HIC !/g, LANG === 'fr' ? 'OUH LÀ !' : 'WHOA!'], [/Mer de Sang/g, 'Mer Rouge'], [/tachées de sang/g, 'tachées de rouge'],
  [/Rums drunk/g, 'Potions'], [/Always drunk/g, 'Always dizzy'], [/get drunk/g, 'get dizzy'], [/completely drunk/g, 'completely dizzy'], [/\bDrunk\b/g, 'Dizzy'],
  [/\bRum\b/g, 'Potion'], [/\bRUM\b/g, 'POTION'], [/\brums\b/g, 'potions'], [/\brum\b/g, 'potion'], [/\btipsy\b/g, 'dizzy'], [/\bTipsy\b/g, 'Dizzy'],
  [/, weed,/g, ','], [/, herbe,/g, ','],
  [/Pirate's Liver/g, "Pirate's Stomach"], [/CHEERS!/g, 'FIZZY!'], [/BOTTOMS UP!/g, 'SPICY!'], [/HIC HIC!|HIC!/g, 'WHOA!'], [/Sea of Blood/g, 'Red Sea'], [/[Bb]lood-stained/g, 'Red-stained'],
];
const _softCache = new Map();
function T(s) {
  const t = translate(s);
  if (!SOFT || typeof t !== 'string' || !t) return t;
  let o = _softCache.get(t);
  if (o === undefined) {
    o = t; for (const [rx, rep] of SOFT_RX) o = o.replace(rx, rep);
    if (_softCache.size > 3000) _softCache.clear();
    _softCache.set(t, o);
  }
  return o;
}

const _tCache = new Map();
function translate(s) {
  if (LANG === 'fr' || typeof s !== 'string' || !s) return s;
  const hit = EN[s]; if (hit !== undefined) return hit;
  if (!/[A-Za-zÀ-ÿ]{2}/.test(s)) return s;
  const c = _tCache.get(s); if (c !== undefined) return c;
  let out = s;
  const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], core = s.trim();
  if (EN[core] !== undefined) out = lead + EN[core] + trail;
  else for (const [rx, rep] of EN_RX) if (rx.test(s)) { out = s.replace(rx, rep); break; }
  if (_tCache.size > 3000) _tCache.clear();
  _tCache.set(s, out);
  return out;
}

// Traduction automatique de tout ce qui s'affiche
(function installI18n() {
  document.documentElement.lang = LANG;
  if (LANG === 'fr' && !SOFT) return;
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  const fixNode = n => {
    if (n.nodeType === 3) { const v = n.data, t = T(v); if (t !== v) n.data = t; return; }
    if (n.nodeType !== 1 || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
    for (const a of ATTRS) if (n.hasAttribute(a)) { const v = n.getAttribute(a), t = T(v); if (t !== v) n.setAttribute(a, t); }
    for (const c of n.childNodes) fixNode(c);
  };
  const start = () => {
    fixNode(document.body);
    if (LANG !== 'fr') document.title = 'Pirate Pigs';
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'characterData') fixNode(m.target);
        else for (const n of m.addedNodes) fixNode(n);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  const P = CanvasRenderingContext2D.prototype;
  for (const fn of ['fillText', 'strokeText', 'measureText']) {
    const orig = P[fn];
    P[fn] = function (txt, ...rest) { return orig.call(this, T(txt), ...rest); };
  }
})();
