# 🐧 Pingouin Panique (EN : Penguin Panic)

Jouer : https://jackoin73.github.io/conchons-pirates/pingouin-panique/

Un pingouin sur la banquise glisse à gauche et à droite pour attraper les poissons et esquiver les glaçons (annoncés par une flèche rouge) et les boules de neige. Le poisson doré vaut 5, le parapluie protège quelques secondes.

- **Contrôles** : Glisser le doigt ou flèches gauche/droite.
- **Améliorations** : Plumes épaisses (cœurs), aimant à poissons, parapluie, patins. Six styles à acheter avec les pièces.
- **Monétisation** (via `kit.js` et `portal.js`, CrazyGames v3 et Poki v2) : pub récompensée « Continuer » une fois par partie, « Doubler les pièces » en fin de partie, « Doubler le cadeau du jour », et une pub entre deux parties tous les 3 essais. Sans portail, une fausse pub de 2 secondes s'affiche.
- **Langues** : français et anglais, détection automatique.

Le jeu repose sur `kit.js` (menus, boutique, fin de partie, pubs, sauvegarde, sons), qui est commun aux jeux sortis le 12/12/2026 : `game.js` ne contient que les règles et le dessin.

## Zips pour les portails

`sh tools/build.sh <dossier>` crée `pingouin-panique-crazygames.zip` et `pingouin-panique-poki.zip`. Pour la soumission, les étapes sont les mêmes que pour [Cochon Canon](../canon/README.md).
