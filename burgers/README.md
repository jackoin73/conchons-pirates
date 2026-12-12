# 🍔 Tour de Burgers (EN : Burger Tower)

Jouer : https://jackoin73.github.io/conchons-pirates/burgers/

Un jeu d'empilement à un seul doigt. Un ingrédient glisse de gauche à droite au-dessus du burger ; on touche l'écran pour le lâcher. Ce qui dépasse est tranché net et tombe en éclaboussant de la sauce, donc le burger rétrécit. Un lâcher **parfait** ne coupe rien, rapporte une pièce et lance un combo ; à partir de 3 parfaits d'affilée, le burger regonfle un peu. Si on rate complètement, l'ingrédient tombe et c'est « Patatras ! ».

Le burger monte de la cuisine du Chef Cochon vers les toits, les nuages, les avions, la stratosphère, l'espace, la lune, la Planète Cochon et la Galaxie Burger. Le décor et le ciel changent à chaque zone.

## Ce qui rend le jeu accrocheur

- **Ingrédients bizarres** de plus en plus fréquents en montant : poisson, chaussette, donut, banane, dictionnaire, pneu, pizza, cochon qui dort, puis météorite, gelée d'alien et fromage lunaire dans l'espace.
- **Ingrédients spéciaux** :
  - 🌶️ Piment : les 7 étages suivants vont plus vite mais comptent double, avec l'écran qui chauffe.
  - 🧊 Glaçon : les 6 étages suivants ralentissent.
  - ✨ Pain doré : +15 pièces si on le pose parfaitement, +5 sinon.
- **Clients loufoques** : à chaque partie, un client passe une commande (Mamie Turbo, Zorg l'alien, le Kraken, Rex le dinosaure, l'astronaute, le fantôme, un pigeon, le Roi Ketchup, le sorcier, Tonton Cochon). La commande peut être de monter à N étages, de faire N parfaits, un combo xN ou d'empiler N ingrédients bizarres. Elle s'adapte au record du joueur et rapporte un bonus. Un client garde sa commande tant qu'elle n'est pas livrée.
- **Le Chef Cochon** au pied du burger suit l'ingrédient des yeux, saute de joie sur un parfait et fait la tête quand tout tombe.
- **Progression** : 4 améliorations de cuisine (Pain XXL, Spatule zen, Fromage collant, Pourboires) et 8 toques/chapeaux.

## Ce qui rapporte (déjà codé)

- **Pubs récompensées**, toujours au choix du joueur :
  - « Continuer » quand l'ingrédient tombe, une fois par partie (à partir de 5 étages).
  - « Doubler les pièces » à la fin.
  - « Doubler le cadeau du jour ».
- **Pub entre deux parties** tous les 3 burgers. Les signaux gameplay, la fin du chargement et `happytime` (record, nouvelle zone, combo x10) sont envoyés.
- Même `portal.js` que Cochon Canon et Rhum Runner (CrazyGames v3 et Poki v2). Sans portail, une fausse pub de 2 secondes s'affiche.
- Menu « Autres jeux de cochons », rempli par `games.js`.

Rien de sensible pour les portails : pas d'alcool ni de violence, le jeu convient à tous les âges.

## Publier

Mêmes étapes que Cochon Canon, voir [../canon/README.md](../canon/README.md).

## Fiche du jeu (à coller)

**Titre** : Tour de Burgers (EN : Burger Tower)

**Description (EN)** : Stack the tallest burger in the universe with one finger! Ingredients slide above your burger: tap to drop them. Whatever hangs over gets chopped off, so aim well. Perfect drops build combos and make your burger grow back. Climb from Chef Pig's kitchen through the clouds, past planes and into space, all the way to the moon. Watch out for weird ingredients (a sock? a fish? a sleeping pig?), spicy chilis that speed everything up and golden buns full of coins. Serve crazy customers like Granny Turbo, Zorg the alien and the Kraken to earn bonus coins, then upgrade your kitchen and unlock silly hats.

**Description (FR)** : Empile le plus grand burger de l'univers d'un seul doigt ! Les ingrédients glissent au-dessus du burger : touche pour les lâcher. Ce qui dépasse est tranché, alors vise bien. Les lâchers parfaits font des combos et regonflent le burger. Monte de la cuisine du Chef Cochon jusqu'aux nuages, aux avions, à l'espace et à la lune. Attention aux ingrédients bizarres (une chaussette ? un poisson ? un cochon qui dort ?), aux piments qui accélèrent tout et aux pains dorés pleins de pièces. Sers des clients loufoques comme Mamie Turbo, Zorg l'alien ou le Kraken pour gagner des bonus, puis améliore ta cuisine et débloque des chapeaux ridicules.

**Contrôles** : Touche ou clic pour lâcher l'ingrédient. Clavier : Espace, flèche du bas, S ou Entrée.

**Catégorie** : Casual / Arcade (stacking).

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | la page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au moment du build |
| `game.js` | le jeu (ingrédients, zones, clients, boutique, textes FR/EN) |
| `burgers.css` | style propre au jeu |
| `style.css` | style commun des écrans (même fichier que Cochon Canon et Rhum Runner) |
| `portal.js` | pubs et SDK CrazyGames v3 / Poki v2 ; fausse pub de 2 s sans portail |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` (voir le README principal) |
| `tools/build.sh` | zips pour les portails |
| `tools/covers.js` | couvertures |

## Refaire les fichiers des portails

- `sh tools/build.sh <dossier>` : zips CrazyGames et Poki (`tour-de-burgers-crazygames.zip`, `tour-de-burgers-poki.zip`) ;
- `node tools/covers.js <dossier>` : les 3 couvertures, avec un serveur local lancé **à la racine du dépôt** sur le port 8099 (`npx http-server -p 8099`).

## Réglages utiles dans `game.js`

- Vitesse : `speed()` (150 au départ, +3,2 par étage, plafond 430).
- Tolérance d'un parfait : `tol` dans `drop()` (3 unités + 1,6 par niveau de Fromage collant).
- Zones : tableau `ZONES` (étages où l'on change de zone).
- Ingrédients bizarres et étage d'apparition : tableau `WEIRD`.
- Pour tester : `window.__game` dans la console.
