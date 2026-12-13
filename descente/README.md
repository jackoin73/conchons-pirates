# 🍺 Concours de Descente (Chug Contest)

Jouer : https://jackoin73.github.io/conchons-pirates/descente/

Tournoi de descente de chope au bar : le cochon affronte 8 adversaires à la suite (Poulette, Mamie Gisèle, Tonton Jacky, Gros Nounours, le Viking, King Kongs, Robo-Gosier… et GAB en boss final). Le premier qui vide son verre gagne la manche.

- **Tapoter** l'écran fait boire une gorgée et remplit la **jauge de rot**, qui redescend toute seule.
- Dans la **zone verte**, chaque gorgée compte double : il faut trouver la bonne cadence (environ 7 tapes par seconde).
- Si la jauge déborde : **BUUURP !** Le cochon est bloqué plus d'une seconde.
- L'adversaire boit par à-coups et rote aussi de temps en temps. Chaque manche est plus dure, et les boissons changent (bière, cidre, lait, jus de cornichon, double pinte).
- Une défaite coûte un cœur (on rejoue la manche). Après GAB, le tournoi recommence avec des adversaires 15 % plus rapides.

**Améliorations** (pièces) : Revanche (+1 cœur), Gosier large (gorgées plus grosses), Estomac solide (la jauge redescend plus vite), Technique (zone verte plus large).
**Pubs** (via `portal.js`) : continuer, doubler les pièces, doubler le cadeau du jour, pub entre deux parties toutes les 3 parties.

Contrôles : toucher n'importe où ; clavier : Espace.

## Portails

| Portail | Avis |
|---|---|
| GitHub Pages | ✅ en ligne dès la fusion |
| itch.io | ✅ ; déclarer « alcohol » dans les questions de contenu |
| Newgrounds | ✅ (classification « Teen ») |
| CrazyGames | ⚠️ concours de boisson : risque de refus |
| Poki | ❌ portail familial |

Avis tirés des règles générales des portails : relire leurs conditions avant de soumettre.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au build |
| `game.js` | le jeu ; `window.__descente` pour les tests |
| `arcade.js` / `arcade.css` | moteur des jeux « soirée » (même fichier que `soiree/`, `barman/`, `trip/`) |
| `style.css`, `portal.js` | communs avec les autres jeux |
| `games.js` | menu « Autres jeux de cochons » (copie générée, ne pas modifier ici) |
| `jeu.json` | fiche du jeu, qui l'inscrit sur l'accueil et dans les menus |
| `tools/build.sh` | zips itch.io, CrazyGames et Poki : `sh tools/build.sh <dossier>` |
