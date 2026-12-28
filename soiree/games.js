// « Autres jeux de cochons » : promo croisée entre les jeux du studio.
// Sur un portail, on ne montre que les liens vers des jeux publiés sur CE portail (les portails interdisent les liens externes).
// FICHIER GÉNÉRÉ par outils/genere.js à partir des <dossier>/jeu.json : ne pas le modifier à la main.
// La page d'accueil du dépôt (index.html) affiche aussi cette liste.
'use strict';
const PIG_GAMES = [
  { id: "pirates", icon: "🏴‍☠️", name: { fr: "Cochons Pirates", en: "Pirate Pigs" }, desc: { fr: "Batailles navales à coups de cochons volants", en: "Naval battles with flying pigs" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/pirates/", crazy: "", poki: "" } },
  { id: "canon", icon: "💥", name: { fr: "Cochon Canon", en: "Pig Cannon" }, desc: { fr: "Tire le cochon le plus loin possible", en: "Launch the pig as far as you can" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/canon/", crazy: "", poki: "" } },
  { id: "runner", icon: "🍾", name: { fr: "Cochon Rhum Runner", en: "Rum Pig Runner" }, desc: { fr: "60 secondes de course complètement bourrée", en: "60 seconds of tipsy running" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/rhum-runner/", crazy: "", poki: "" }, adulte: true },
  { id: "royale", icon: "👑", name: { fr: "Cochon Royale", en: "Pig Royale" }, desc: { fr: "Bataille royale en ligne à 16 navires", en: "16-ship online battle royale" },
    url: { web: "https://cochon-royale.onrender.com/", crazy: "", poki: "" } },
  { id: "fourchette", icon: "🍴", name: { fr: "Fourchette Folle", en: "Crazy Fork" }, desc: { fr: "Plante tes fourchettes dans le saucisson qui tourne", en: "Stick forks in the spinning sausage" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/fourchette/", crazy: "", poki: "" } },
  { id: "prout", icon: "💨", name: { fr: "Prout Express", en: "Fart Express" }, desc: { fr: "Un cochon qui vole en pétant", en: "A pig that flies by farting" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/prout/", crazy: "", poki: "" } },
  { id: "chat", icon: "🐱", name: { fr: "Chat Cambrioleur", en: "Cat Burglar" }, desc: { fr: "Saute de mur en mur pour cambrioler l'immeuble", en: "Jump from wall to wall up the building" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/chat-cambrioleur/", crazy: "", poki: "" } },
  { id: "glouton", icon: "🪐", name: { fr: "Glouton Galactique", en: "Galactic Glutton" }, desc: { fr: "Change d'orbite pour dévorer les étoiles", en: "Switch orbits to gobble up stars" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/glouton-galactique/", crazy: "", poki: "" } },
  { id: "pingouin", icon: "🐧", name: { fr: "Pingouin Panique", en: "Penguin Panic" }, desc: { fr: "Esquive les glaçons, attrape les poissons", en: "Dodge icicles, catch the fish" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/pingouin-panique/", crazy: "", poki: "" } },
  { id: "ninja", icon: "🐔", name: { fr: "Ninja Poulet", en: "Ninja Chicken" }, desc: { fr: "Saute de mur en mur, fuis la horde de renards", en: "Wall-jump up the tower, flee the fox horde" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/ninja-poulet/", crazy: "", poki: "" } },
  { id: "soiree", icon: "🥴", name: { fr: "Retour de Soirée", en: "Drunk Way Home" }, desc: { fr: "Rentre chez toi bourré sans tomber", en: "Stagger home without falling" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/soiree/", crazy: "", poki: "" }, adulte: true },
  { id: "mamie", icon: "🦽", name: { fr: "Mamie Turbo", en: "Turbo Granny" }, desc: { fr: "Une mamie en fauteuil à réaction esquive tout", en: "A rocket wheelchair granny dodges everything" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/mamie/", crazy: "", poki: "" } },
  { id: "abysses", icon: "🐙", name: { fr: "Fusion des Abysses", en: "Abyss Merge" }, desc: { fr: "Fusionne les cochons des mers jusqu’au Kraken", en: "Merge sea pigs all the way to the Kraken" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/abysses/", crazy: "", poki: "" } },
  { id: "burgers", icon: "🍔", name: { fr: "Tour de Burgers", en: "Burger Tower" }, desc: { fr: "Empile un burger géant jusqu’à la lune", en: "Stack a giant burger to the moon" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/burgers/", crazy: "", poki: "" } },
  { id: "gnomes", icon: "🧙", name: { fr: "Invasion de Gnomes", en: "Gnome Invasion" }, desc: { fr: "Survis 5 minutes à des hordes de nains de jardin", en: "Survive 5 minutes of garden gnome hordes" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/gnomes/", crazy: "", poki: "" } },
  { id: "plongeon", icon: "🤿", name: { fr: "Plongeon Cochon", en: "Pig Dive" }, desc: { fr: "Saltos du grand plongeoir, sans faire de plat", en: "High-dive flips without a belly flop" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/plongeon/", crazy: "", poki: "" } },
  { id: "gardien", icon: "🥅", name: { fr: "Gardien Cochon", en: "Pig Keeper" }, desc: { fr: "Arrête les tirs farfelus, mais pas les bombes", en: "Save the crazy shots, but not the bombs" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/gardien/", crazy: "", poki: "" } },
  { id: "glissade", icon: "🧊", name: { fr: "Cochon sur Glace", en: "Pig on Ice" }, desc: { fr: "Puzzle express : fais glisser le cochon dans la boue", en: "Speed puzzle: slide the pig into the mud" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/glissade/", crazy: "", poki: "" } },
  { id: "kart", icon: "🏎️", name: { fr: "Cochon Kart", en: "Pig Kart" }, desc: { fr: "Courses de karts déjantées, dérapages et bonus absurdes", en: "Wacky kart races, drifts and absurd power-ups" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/kart/", crazy: "", poki: "" } },
  { id: "auges", icon: "🌽", name: { fr: "Cochons Affamés", en: "Hungry Pigs" }, desc: { fr: "Relie chaque cochon à son auge sans croiser", en: "Connect each pig to its trough, no crossing" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/auges/", crazy: "", poki: "" } },
  { id: "groins", icon: "🃏", name: { fr: "Mémoire de Groins", en: "Snout Memory" }, desc: { fr: "Retrouve les paires de cochons, vite !", en: "Match the pig pairs, fast!" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/groins/", crazy: "", poki: "" } },
  { id: "balance", icon: "⚖️", name: { fr: "Balance à Cochons", en: "Pig Scales" }, desc: { fr: "Équilibre la balance avec les bons cochons", en: "Balance the scales with the right pigs" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/balance/", crazy: "", poki: "" } },
  { id: "tornade", icon: "🌪️", name: { fr: "Tornade à Vaches", en: "Cow Tornado" }, desc: { fr: "Deviens une tornade et aspire toute la ferme", en: "Become a tornado and suck up the whole farm" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/tornade/", crazy: "", poki: "" } },
  { id: "chat-spaghetti", icon: "🍝", name: { fr: "Chat Spaghetti", en: "Spaghetti Cat" }, desc: { fr: "Étire ton cou de spaghetti de toit en toit", en: "Stretch your noodle neck from roof to roof" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/chat-spaghetti/", crazy: "", poki: "" } },
  { id: "banane", icon: "🍌", name: { fr: "Banane Cosmique", en: "Cosmic Banana" }, desc: { fr: "Une banane astronaute qui inverse la gravité", en: "An astronaut banana that flips gravity" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/banane/", crazy: "", poki: "" } },
  { id: "dragon", icon: "🐉", name: { fr: "Dragon Enrhumé", en: "Sneezy Dragon" }, desc: { fr: "Inspire… ATCHOUM ! Grille les chevaliers", en: "Inhale… ACHOO! Roast the knights" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/dragon/", crazy: "", poki: "" } },
  { id: "pizza", icon: "🍕", name: { fr: "Pizza Kamikaze", en: "Kamikaze Pizza" }, desc: { fr: "Lance les pizzas à la fronde dans les fenêtres", en: "Slingshot pizzas through the windows" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/pizza/", crazy: "", poki: "" } },
  { id: "tri", icon: "🐖", name: { fr: "Tri de Cochons", en: "Pig Sort" }, desc: { fr: "Range les cochons par couleur, vite !", en: "Sort the pigs by color, fast!" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/tri/", crazy: "", poki: "" } },
  { id: "demenageur", icon: "📦", name: { fr: "Cochon Déménageur", en: "Piggy Movers" }, desc: { fr: "Sokoban express : pousse les caisses sur la boue", en: "Speed sokoban: push crates onto the mud" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/demenageur/", crazy: "", poki: "" } },
  { id: "barman", icon: "🍺", name: { fr: "Barman Express", en: "Bartender Rush" }, desc: { fr: "Sers bières et cocktails pile au bon niveau", en: "Pour beers and cocktails to the perfect line" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/barman/", crazy: "", poki: "" }, adulte: true },
  { id: "rebonds", icon: "🎱", name: { fr: "Cochons Rebonds", en: "Bouncy Pigs" }, desc: { fr: "Vise et casse les blocs avec une rafale de cochons", en: "Aim and smash blocks with a pig barrage" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/rebonds/", crazy: "", poki: "" } },
  { id: "boue", icon: "🟫", name: { fr: "Boue.io", en: "Mud.io" }, desc: { fr: "Trace des boucles et vole le territoire des autres cochons", en: "Draw loops and steal the other pigs’ land" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/boue/", crazy: "", poki: "" } },
  { id: "armee", icon: "🪖", name: { fr: "Armée de Cochons", en: "Pig Army" }, desc: { fr: "Choisis les bonnes portes et renverse le Boucher Géant", en: "Pick the right gates and topple the Giant Butcher" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/armee/", crazy: "", poki: "" } },
  { id: "peche", icon: "🎣", name: { fr: "Pêche Profonde", en: "Deep Fishing" }, desc: { fr: "Descends sans rien toucher, remonte en attrapant tout", en: "Dive without touching anything, catch it all going up" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/peche/", crazy: "", poki: "" } },
  { id: "duel", icon: "🍅", name: { fr: "Duel de Cochons", en: "Pig Duel" }, desc: { fr: "Duel d'artillerie : vise, gare au vent, tomates pourries", en: "Artillery duel: aim, mind the wind, rotten tomatoes" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/duel/", crazy: "", poki: "" } },
  { id: "spirale", icon: "🌀", name: { fr: "Cochon Spirale", en: "Spiral Pig" }, desc: { fr: "Tourne la tour, tombe par les trous, évite le rouge", en: "Spin the tower, fall through gaps, avoid the red" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/spirale/", crazy: "", poki: "" } },
  { id: "saucisse", icon: "🌭", name: { fr: "Saucisse.io", en: "Sausage.io" }, desc: { fr: "Grandis sur le grill et fais foncer les autres saucisses", en: "Grow on the grill and make the others crash" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/saucisse/", crazy: "", poki: "" } },
  { id: "pepe", icon: "👴", name: { fr: "Pépé Trampoline", en: "Grandpa Trampoline" }, desc: { fr: "Fais rebondir les papis sans en laisser tomber un", en: "Bounce the grandparents, drop none" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/pepe/", crazy: "", poki: "" } },
  { id: "fromage", icon: "🧀", name: { fr: "Fromage Fou", en: "Crazy Cheese" }, desc: { fr: "Une meule géante dévale la montagne", en: "A giant cheese wheel rolls down the mountain" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/fromage/", crazy: "", poki: "" } },
  { id: "poulpe", icon: "🐙", name: { fr: "Poulpe DJ", en: "Octopus DJ" }, desc: { fr: "Mixe en rythme avec tes tentacules", en: "Drop the beat with your tentacles" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/poulpe/", crazy: "", poki: "" } },
  { id: "mouton", icon: "🐑", name: { fr: "Mouton Bowling", en: "Sheep Bowling" }, desc: { fr: "Lance un mouton en boule sur les quilles", en: "Roll a balled-up sheep into the pins" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/mouton/", crazy: "", poki: "" } },
  { id: "boulangerie", icon: "🥖", name: { fr: "Boulangerie Ninja", en: "Bakery Ninja" }, desc: { fr: "Tranche les baguettes au vol, pas les chaussettes", en: "Slice flying baguettes, not the smelly socks" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/boulangerie/", crazy: "", poki: "" } },
  { id: "gateau", icon: "🎂", name: { fr: "Pas Touche au Gâteau", en: "Hands Off the Cake" }, desc: { fr: "Tape les mains qui volent le gâteau, pas celle de mamie", en: "Slap the cake thieves, never Grandma" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/gateau/", crazy: "", poki: "" } },
  { id: "apero", icon: "🍻", name: { fr: "Apéro Cochon", en: "Pig Party" }, desc: { fr: "Jeu d’apéro à plusieurs sur un téléphone", en: "Party drinking game on one phone" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/apero/", crazy: "", poki: "" }, adulte: true },
  { id: "bulles", icon: "🫧", name: { fr: "Bulles à Cochons", en: "Piggy Bubbles" }, desc: { fr: "Groupe 3 bulles pareilles pour les éclater", en: "Match 3 bubbles to pop them" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/bulles/", crazy: "", poki: "" } },
  { id: "descente", icon: "🍺", name: { fr: "Concours de Descente", en: "Chug Contest" }, desc: { fr: "Tournoi : bois ta chope plus vite sans roter", en: "Tournament: chug faster without burping" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/descente/", crazy: "", poki: "" }, adulte: true },
  { id: "curling", icon: "🥌", name: { fr: "Curling Fromage", en: "Cheese Curling" }, desc: { fr: "Lance ta meule dans la cible et balaie comme un fou", en: "Slide your cheese wheel to the target and sweep like crazy" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/curling/", crazy: "", poki: "" } },
  { id: "porcherie", icon: "🏚️", name: { fr: "Défense de la Porcherie", en: "Pigsty Defense" }, desc: { fr: "Place des tours, protège les cochons des loups", en: "Build towers, protect the pigs from wolves" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/porcherie/", crazy: "", poki: "" } },
  { id: "golf", icon: "⛳", name: { fr: "Golf à la Ferme", en: "Farm Golf" }, desc: { fr: "Mini-golf en 9 trous, gare à la mare à boue", en: "9-hole mini golf, mind the mud pond" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/golf/", crazy: "", poki: "" } },
  { id: "lancer-saucisse", icon: "🌭", name: { fr: "Lancer de Saucisse", en: "Sausage Throw" }, desc: { fr: "Le javelot, mais avec une saucisse", en: "Javelin, but with a sausage" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/lancer-saucisse/", crazy: "", poki: "" } },
  { id: "pong", icon: "🏓", name: { fr: "Pong des Cochons", en: "Pig Pong" }, desc: { fr: "Lance la balle dans les gobelets d’un coup de doigt", en: "Flick the ball into the cups" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/pong/", crazy: "", poki: "" }, adulte: true },
  { id: "sumo", icon: "🍙", name: { fr: "Sumo Cochon", en: "Sumo Pig" }, desc: { fr: "Pousse tous les animaux hors du cercle", en: "Push every animal out of the ring" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/sumo/", crazy: "", poki: "" } },
  { id: "tranche", icon: "🔪", name: { fr: "Tranche Charcutier", en: "Butcher Slice" }, desc: { fr: "Tranche tout ce qui vole, sauf les porcelets", en: "Slice everything that flies, except piglets" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/tranche/", crazy: "", poki: "" } },
  { id: "trip", icon: "🍄", name: { fr: "Trip de Cochon", en: "Pig Trip" }, desc: { fr: "Plane dans un tunnel psychédélique sans bad trip", en: "Float through a psychedelic tunnel, avoid the bad trip" },
    url: { web: "https://jackoin73.github.io/conchons-pirates/trip/", crazy: "", poki: "" }, adulte: true },
];
function pigGamesFor(self, kind, lang) {
  const k = kind === 'crazy' ? 'crazy' : kind === 'poki' ? 'poki' : 'web';
  const adulte = (PIG_GAMES.find(g => g.id === self) || {}).adulte;   // les jeux adultes ne sont proposés que depuis un autre jeu adulte
  return PIG_GAMES.filter(g => g.id !== self && g.url[k] && (adulte || !g.adulte)).map(g => ({ icon: g.icon, name: g.name[lang], desc: g.desc[lang], url: g.url[k] }));
}
// Remplit un conteneur avec les liens ; renvoie false s'il n'y a rien à montrer
function renderPigGames(el, self, kind, lang) {
  renderPigGames.lang = lang;   // langue choisie dans le jeu, reprise par le bouton « Défier un ami »
  const list = pigGamesFor(self, kind, lang); el.innerHTML = '';
  for (const g of list) {
    const a = document.createElement('a'); a.className = 'item gamelink'; a.href = g.url; a.target = '_blank'; a.rel = 'noopener';
    const i = document.createElement('span'); i.className = 'ic'; i.textContent = g.icon;
    const tx = document.createElement('div'); tx.className = 'tx'; const b = document.createElement('b'); b.textContent = g.name; const s = document.createElement('small'); s.textContent = g.desc; tx.append(b, s);
    a.append(i, tx); el.append(a);
  }
  return list.length > 0;
}
// Bouton « Défier un ami » sur l'écran de fin, seulement sur le site de Jackoin (jamais sur un portail, ni pour les jeux adultes).
// Rien n'est envoyé nulle part : le téléphone ouvre son propre menu de partage, ou le lien est copié.
(function () {
  const HOST = 'jackoin73.github.io';
  if (location.hostname !== HOST && location.hostname !== 'localhost') return;
  const me = PIG_GAMES.find(g => new URL(g.url.web).pathname.split('/').slice(-2)[0] === location.pathname.replace(/index\.html$/, '').split('/').slice(-2)[0] && g.url.web.includes(HOST));
  if (!me || me.adulte) return;
  const add = () => {
    const box = document.getElementById('result'); if (!box || document.getElementById('shareBtn')) return;
    const fr = () => (renderPigGames.lang || navigator.language || 'fr').toLowerCase().startsWith('fr');
    const b = document.createElement('button'); b.id = 'shareBtn'; b.className = 'link'; b.style.display = 'block'; b.style.margin = '6px auto 0';
    const label = () => { b.textContent = fr() ? '📣 Défier un ami' : '📣 Challenge a friend'; };
    b.addEventListener('click', async e => {
      e.stopPropagation();
      const el = box.querySelector('.bigdist'), sc = el ? el.textContent.trim() : '', l = fr() ? 'fr' : 'en', n = me.name[l];
      const text = l === 'fr' ? `${me.icon} ${sc ? `J'ai fait ${sc} à ${n}` : `Je joue à ${n}`}. Tu fais mieux ?` : `${me.icon} ${sc ? `I got ${sc} in ${n}` : `I'm playing ${n}`}. Can you beat me?`;
      if (navigator.share) { try { await navigator.share({ title: n, text, url: me.url.web }); return; } catch (err) { if (err.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(text + ' ' + me.url.web); b.textContent = l === 'fr' ? '✅ Lien copié' : '✅ Link copied'; setTimeout(label, 1800); } catch (err) {}
    });
    label(); box.append(b);
    new MutationObserver(label).observe(box, { attributes: true, attributeFilter: ['class'] });
  };
  if (document.readyState === 'complete') add(); else addEventListener('load', add);
})();
