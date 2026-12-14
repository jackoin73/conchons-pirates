# 🏓 Pong des Cochons (Pig Pong)

Jouer : https://jackoin73.github.io/conchons-pirates/pong/

Le jeu des gobelets de soirée, en arcade : 10 gobelets en triangle au bout de la table, on **glisse le doigt vers le haut** pour lancer la balle. La longueur du geste règle la distance, son angle la direction ; une ligne pointillée montre où la balle va tomber.

- **Gobelet marqué** : +100 points × combo (gobelets d'affilée) ; un **rebond** sur la table qui finit dans un gobelet compte double.
- Chaque gobelet marqué se « boit » : la jauge 🍺 monte, la visée tremble et l'écran devient flou.
- **Manches** : nettoyer la table donne un bonus (et des points par balle restante). Il y a moins de balles à chaque manche ; à partir de la 3e les gobelets glissent de gauche à droite, à partir de la 5e le **vent** dévie la balle.
- Plus de balles avec des gobelets restants : la manche est perdue (un cœur) et on la rejoue.

**Améliorations** (pièces) : Joker (+1 cœur), Poche pleine (+1 balle par manche), Main sûre (visée plus stable), Gros gobelets.
**Pubs** (via `portal.js`) : continuer, doubler les pièces, doubler le cadeau du jour, pub entre deux parties toutes les 3 parties.

Contrôles : glisser vers le haut ; clavier : ← → pour viser, maintenir Espace pour la puissance.

## Portails

| Portail | Avis |
|---|---|
| GitHub Pages | ✅ en ligne dès la fusion |
| itch.io | ✅ ; déclarer « alcohol » |
| Newgrounds | ✅ (« Teen ») |
| CrazyGames | ⚠️ jouable sans le thème : seuls la jauge 🍺 et le mot « boire » y font référence, à retirer pour une version tout public |
| Poki | ❌ en l'état |

Avis tirés des règles générales des portails : relire leurs conditions avant de soumettre.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au build |
| `game.js` | le jeu (perspective, lancer, gobelets) ; `window.__pong` pour les tests |
| `arcade.js` / `arcade.css` | moteur des jeux « soirée » (même fichier que `soiree/`, `barman/`, `trip/`) |
| `style.css`, `portal.js` | communs avec les autres jeux |
| `games.js` | menu « Autres jeux de cochons » (copie générée, ne pas modifier ici) |
| `jeu.json` | fiche du jeu |
| `tools/build.sh` | zips itch.io, CrazyGames et Poki : `sh tools/build.sh <dossier>` |
