# 🐱 Chat Cambrioleur (EN : Cat Burglar)

Jouer : https://jackoin73.github.io/conchons-pirates/chat-cambrioleur/

Un chat masqué grimpe un immeuble la nuit en sautant d'un mur à l'autre. Il esquive climatiseurs, pots de fleurs, piques et chiens qui aboient, vole des poissons, et le bol de lait le rend invincible.

- **Contrôles** : Touche ou Espace : sauter de l'autre côté (retouche en l'air pour revenir).
- **Améliorations** : Neuf vies, aimant à poissons, bol de lait (turbo invincible), coussinets agiles. Six styles à acheter avec les pièces.
- **Monétisation** (via `kit.js` et `portal.js`, CrazyGames v3 et Poki v2) : pub récompensée « Continuer » une fois par partie, « Doubler les pièces » en fin de partie, « Doubler le cadeau du jour », et une pub entre deux parties tous les 3 essais. Sans portail, une fausse pub de 2 secondes s'affiche.
- **Langues** : français et anglais, détection automatique.

Le jeu repose sur `kit.js` (menus, boutique, fin de partie, pubs, sauvegarde, sons), qui est commun aux jeux sortis le 12/12/2026 : `game.js` ne contient que les règles et le dessin.

## Zips pour les portails

`sh tools/build.sh <dossier>` crée `chat-cambrioleur-crazygames.zip` et `chat-cambrioleur-poki.zip`. Pour la soumission, les étapes sont les mêmes que pour [Cochon Canon](../canon/README.md).
