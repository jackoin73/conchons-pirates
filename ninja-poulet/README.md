# 🐔 Ninja Poulet (EN : Ninja Chicken)

Jouer : https://jackoin73.github.io/conchons-pirates/ninja-poulet/

Un poulet ninja grimpe une tour infinie en sautant de mur en mur. **Un seul doigt** : toucher l'écran fait sauter vers le mur d'en face ; toucher **en l'air** déclenche un coup de pied volant (une fois par saut) qui fonce droit vers le mur, casse les renards et les shurikens, et permet d'atterrir plus bas.

## Les mécaniques

- **Glissade** : accroché à un mur, le poulet glisse vers le bas, de plus en plus vite. Sur la **glace**, il glisse très vite.
- **Pics** sur les murs : atterrir ou glisser dessus = embroché.
- **Renards** accrochés aux murs : les toucher = croqué… sauf si on leur tombe dessus par le haut (**ÉCRASÉ !**, rebond et coup de pied rechargé) ou si on les frappe au coup de pied. Les **renards ninjas** (masque noir) lancent des shurikens.
- **Scies circulaires** qui vont et viennent au milieu du puits.
- **La horde** : une armée de renards avec des torches monte depuis le bas, de plus en plus vite. L'écran clignote en rouge quand elle est proche. Interdit de traîner.
- **Combo** : sauter moins de 0,2 s après s'être accroché = saut PARFAIT (+1), écraser un renard = +2. Rester trop longtemps sur un mur remet le combo à zéro. À 12 : **FURIE**, quelques secondes en feu, invincible, sauts plus hauts, graines x2, et on détruit tout, même les scies.
- **Œufs d'or** : bouclier (encaisse un coup), œuf-fusée (2 s de décollage invincible), ou aimant à graines.
- **Zones** qui changent le décor selon la hauteur : Dojo, Toits du temple (100 m), Mer de nuages (250 m), Nuit étoilée (500 m), Espace (800 m), Au-delà (1 200 m).

Entre les parties, les **graines** 🌾 (ramassées + 1 par 5 m) achètent 5 améliorations (bouclier de départ, œuf-fusée de départ, aimant, durée de la furie, fréquence des œufs) et 9 tenues (bandeau rouge, ombre noire, samouraï, poulet pirate, chef, astronaute, poulet d'or, poulet rôti…). Le jeu est en français et en anglais (langue du navigateur, bouton FR/EN).

## Ce qui rapporte (déjà codé)

- **Pubs récompensées**, toujours au choix du joueur :
  - « Continuer » après la mort, une fois par partie (on repart avec un bouclier, la horde est repoussée).
  - « Doubler les graines » à la fin.
  - « Doubler le cadeau du jour ».
- **Pub entre deux parties** tous les 3 runs. Signaux gameplay, fin de chargement et `happytime` (record, Furie) envoyés au portail.
- Même `portal.js` que Cochon Canon et Rhum Runner (CrazyGames v3 et Poki v2). Sans portail, une fausse pub de 2 secondes s'affiche.
- Menu « Autres jeux de cochons » (`games.js`).

Rien de choquant pour les portails : pas d'alcool, juste des plumes qui volent et quelques gouttes rouges quand on se fait avoir.

## Publier

Mêmes étapes que Cochon Canon, voir [../canon/README.md](../canon/README.md).

## Fiche du jeu (à coller)

**Titre** : Ninja Poulet (EN : Ninja Chicken)

**Description (EN)** : A ninja chicken climbs an endless tower by jumping from wall to wall. One tap to jump, tap again in mid-air for a flying kick! Dodge spikes, buzzsaws and shuriken-throwing ninja foxes, stomp foxes from above, and chain perfect jumps to unleash FURY mode. But hurry: a horde of foxes with torches is climbing up behind you! Collect seeds, unlock upgrades and silly outfits, and reach space.

**Description (FR)** : Un poulet ninja grimpe une tour infinie en sautant de mur en mur. Un toucher pour sauter, un autre en l'air pour un coup de pied volant ! Évite les pics, les scies et les renards ninjas qui lancent des shurikens, écrase les renards par le dessus et enchaîne les sauts parfaits pour déclencher la FURIE. Mais dépêche-toi : une horde de renards armés de torches grimpe derrière toi ! Ramasse des graines, débloque des améliorations et des tenues ridicules, et monte jusqu'à l'espace.

**Contrôles** : Touche ou clic pour sauter, encore une fois en l'air pour le coup de pied. Clavier : Espace, flèches, W ou Z.

**Catégorie** : Casual / Arcade.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | la page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au moment du build |
| `game.js` | le jeu (`window.__game` exposé pour les tests) |
| `ninja.css` | style propre à Ninja Poulet |
| `style.css` | style commun des écrans (même fichier que Cochon Canon et Rhum Runner) |
| `portal.js` | pubs et SDK CrazyGames v3 / Poki v2 ; fausse pub de 2 s sans portail |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` |
| `tools/build.sh` | zips pour les portails |
| `tools/covers.js` | les 3 couvertures |

## Refaire les fichiers des portails

- `sh tools/build.sh <dossier>` : zips CrazyGames et Poki ;
- `node tools/covers.js <dossier>` : les 3 couvertures, avec un serveur local lancé à la racine du dépôt (`npx http-server -p 8099`).
