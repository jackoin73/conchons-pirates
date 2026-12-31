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

## Réglages utiles dans `game.js`

- Vitesse : `speed()` (150 au départ, +3,2 par étage, plafond 430).
- Tolérance d'un parfait : `tol` dans `drop()` (3 unités + 1,6 par niveau de Fromage collant).
- Zones : tableau `ZONES` (étages où l'on change de zone).
- Ingrédients bizarres et étage d'apparition : tableau `WEIRD`.
- Pour tester : `window.__game` dans la console.
