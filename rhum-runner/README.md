# 🍾 Cochon Rhum Runner (EN : Rum Pig Runner)

Jouer : https://jackoin73.github.io/conchons-pirates/rhum-runner/

Le jeu est un runner de 60 secondes sur les quais d'un port, la nuit. On touche l'écran pour sauter, deux fois pour faire un double saut, par-dessus des tonneaux, des piles de caisses, des trous, des boulets qui roulent et des mouettes. Chaque bouteille de rhum ajoute +1 au multiplicateur (jusqu'à x5) mais fait tanguer l'écran et dédouble la vue. La 5e bouteille déclenche la « Grosse cuite » : 6 secondes d'invincibilité en x10, avec des couleurs arc-en-ciel. Un choc fait perdre un cœur et retomber le multiplicateur. Les sabliers ajoutent 5 secondes.

Entre les parties, on achète 4 améliorations (cœurs, sablier, aimant, tonneau de rhum) et 8 chapeaux. Le jeu est en français et en anglais.

## Ce qui rapporte (déjà codé)

- **Pubs récompensées**, toujours au choix du joueur :
  - « Continuer » quand on perd son dernier cœur, une fois par partie.
  - « Doubler les pièces » à la fin.
  - « Doubler le cadeau du jour ».
- **Pub entre deux parties** tous les 3 runs. Les signaux gameplay, le chargement et `happytime` (record, Grosse cuite) sont envoyés.
- Même `portal.js` que Cochon Canon (CrazyGames v3 et Poki v2). Sans portail, une fausse pub de 2 secondes s'affiche.
- Menu « Autres jeux de cochons », qui se remplit dans `games.js`.

## Attention à l'alcool

Le rhum est central dans le jeu. CrazyGames et Poki acceptent l'alcool dessiné de façon cartoon, mais ça peut monter l'âge conseillé (PEGI 12). Si un portail refuse, il suffit de renommer les bouteilles en « grog » ou en « potion » dans `game.js`.


## Publier

Mêmes étapes que Cochon Canon, voir [../canon/README.md](../canon/README.md).

## Fiche du jeu (à coller)

**Titre** : Cochon Rhum Runner (EN : Rum Pig Runner)

**Description (EN)** : A pirate pig has 60 seconds to run across the harbour docks. Jump over barrels, crates, holes and seagulls, grab coins and rum bottles. Every bottle boosts your score multiplier up to x5, but the screen starts to sway and you see double. Drink a fifth one to go TOTALLY SMASHED: 6 seconds of invincibility at x10! Spend your coins on extra hearts, more time, a coin magnet and silly hats.

**Description (FR)** : Un cochon pirate a 60 secondes pour traverser les quais du port. Saute par-dessus les tonneaux, les caisses, les trous et les mouettes, ramasse des pièces et des bouteilles de rhum. Chaque bouteille fait monter le multiplicateur jusqu'à x5, mais l'écran tangue et tu vois double. Bois-en une 5e pour passer en GROSSE CUITE : 6 secondes d'invincibilité en x10 ! Dépense tes pièces en cœurs, en temps, en aimant à pièces et en chapeaux ridicules.

**Contrôles** : Touche ou clic pour sauter, deux fois pour un double saut. Clavier : Espace, flèche du haut, W ou Z.

**Catégorie** : Casual / Runner.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | la page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au moment du build |
| `game.js` | le jeu |
| `runner.css` | style propre au runner |
| `style.css` | style commun des écrans (même fichier dans Cochon Canon et Rhum Runner) |
| `portal.js` | pubs et SDK CrazyGames v3 / Poki v2 ; fausse pub de 2 s sans portail |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` (voir le README principal) |
| `tools/build.sh` | zips pour les portails |
| `tools/covers.js` | couvertures |

## Refaire les fichiers des portails

Depuis ce dossier, avec un serveur local sur le port 8099 (`npx http-server -p 8099`) :

- `sh tools/build.sh <dossier>` : zips CrazyGames et Poki ;
- `node tools/covers.js <dossier>` : les 3 couvertures.
