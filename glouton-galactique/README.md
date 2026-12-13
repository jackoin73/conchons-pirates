# 🪐 Glouton Galactique (EN : Galactic Glutton)

Jouer : https://jackoin73.github.io/conchons-pirates/glouton-galactique/

Un petit glouton tourne autour d'une planète sur deux orbites. Une touche le fait changer d'orbite pour avaler les étoiles et éviter les astéroïdes. Les combos rapportent plus, la comète le rend géant, et la planète change toutes les 40 étoiles.

- **Contrôles** : Touche ou Espace : changer d'orbite.
- **Améliorations** : Bouclier, grande bouche, mine de gemmes, super comète (mode géant). Six styles à acheter avec les pièces.
- **Monétisation** (via `kit.js` et `portal.js`, CrazyGames v3 et Poki v2) : pub récompensée « Continuer » une fois par partie, « Doubler les pièces » en fin de partie, « Doubler le cadeau du jour », et une pub entre deux parties tous les 3 essais. Sans portail, une fausse pub de 2 secondes s'affiche.
- **Langues** : français et anglais, détection automatique.

Le jeu repose sur `kit.js` (menus, boutique, fin de partie, pubs, sauvegarde, sons), qui est commun aux jeux sortis le 12/12/2026 : `game.js` ne contient que les règles et le dessin.

## Zips pour les portails

`sh tools/build.sh <dossier>` crée `glouton-galactique-crazygames.zip` et `glouton-galactique-poki.zip`. Pour la soumission, les étapes sont les mêmes que pour [Cochon Canon](../canon/README.md).
