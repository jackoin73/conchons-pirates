# 🍻 Apéro Cochon (Pig Party)

Jouer : https://jackoin73.github.io/conchons-pirates/apero/

Jeu d'apéro entre amis sur **un seul téléphone** qu'on se passe. On entre les prénoms (2 à 16 joueurs), on choisit **avec alcool** ou **sans alcool** (les gorgées deviennent des gorgées de soda), et on tire les cartes une par une avec « Suivant ».

**Cartes** (FR/EN, prénoms tirés au hasard) :
- 🙈 **Je n'ai jamais** : ceux qui l'ont fait boivent.
- 👉 **Qui pourrait…** : tout le monde pointe à 3, le plus désigné boit.
- 🎭 **Action** : un gage, ou on boit.
- 📜 **Nouvelle règle** : reste affichée en bas des cartes jusqu'à la règle suivante.
- ⚔️ **Duel** : deux joueurs s'affrontent (pierre-feuille-ciseaux, concours de regard…).
- 🍻 **Tout le monde** : le dernier qui touche son nez, le plus jeune…
- 💧 **Pause eau** toutes les 15 cartes.

**Mini-jeux** (environ une carte sur cinq) :
- 💣 **Bombe cochon** : une catégorie, on dit un mot et on passe le téléphone ; la mèche est cachée (12 à 40 s) et le tic-tac accélère. Celui qui tient le téléphone au BOUM boit.
- ⚡ **Duel de réflexes** : l'écran est coupé en deux, chacun tape dès que le cochon apparaît. Taper trop tôt fait perdre.
- 🎡 **Roue du cochon** : bois, distribue, joker…

**Modération** : rappel sur l'écran d'accueil (bois avec modération, alterne avec de l'eau, personne ne prend le volant, une gorgée peut toujours se remplacer par un gage), mode sans alcool, pause eau régulière.

**Pubs** (via `portal.js`) : une pub entre deux cartes toutes les 30 cartes, rien d'autre (pas de pièces ni d'améliorations dans un jeu de soirée).

## Portails

| Portail | Avis |
|---|---|
| GitHub Pages | ✅ en ligne dès la fusion ; c'est le meilleur endroit pour ce jeu (on partage le lien aux potes) |
| itch.io | ✅ ; déclarer « alcohol » dans les questions de contenu |
| Newgrounds | ✅ (classification « Mature ») |
| CrazyGames | ❌ jeu à boire : contraire à leur public |
| Poki | ❌ portail familial |

Avis tirés des règles générales des portails : relire leurs conditions avant de soumettre.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | les écrans (accueil, carte) ; `<!--SDK-->` est remplacé par le SDK du portail au build |
| `game.js` | cartes FR/EN, mini-jeux, joueurs (gardés dans le navigateur) |
| `apero.css` | style propre au jeu (cartes, mini-jeux) |
| `style.css`, `portal.js` | communs avec les autres jeux |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` |
| `tools/build.sh` | zips itch.io, CrazyGames et Poki : `sh tools/build.sh <dossier>` |

Pour ajouter des cartes : une ligne `[type, 'texte FR', 'texte EN']` dans `CARDS` de `game.js` (`{A}` et `{B}` = joueurs, `{1}` `{2}` `{3}` = nombre de gorgées).
