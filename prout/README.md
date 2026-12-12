# 💨 Prout Express (EN : Fart Express)

Jouer : https://jackoin73.github.io/conchons-pirates/prout/

Un cochon vole à la force de ses prouts. On maintient l'écran (ou Espace) pour péter et monter, on lâche pour retomber. Chaque prout vide la jauge de gaz, les haricots 🫘 la remplissent. Il faut passer entre les piles de papier toilette et les saucisses pendues, et éviter les pigeons. Le piment 🌶️ déclenche le TURBO PROUT : 3,5 s d'invincibilité, plus vite, on casse tout. Score = distance en mètres. Les pièces achètent 6 skins (casque, zombie, licorne arc-en-ciel, roi, cochon en or).

C'est le premier jeu de la série « loufoque », construite sur le moteur commun `loufoque-kit.js` (copie de `commun/loufoque-kit.js`) : menus, boutique de skins, cadeau du jour, sons, FR/EN, pubs.

## Ce qui rapporte (déjà codé, via `portal.js`)

- Pub récompensée « Continuer » après un crash (une fois par partie, après 6 s de jeu).
- Pub récompensée « Doubler les pièces » en fin de partie.
- Pub entre deux parties tous les 3 replays. Signaux gameplay, chargement et `happytime` (record, turbo) envoyés.

## Fichiers

`game.js` (le jeu), `loufoque-kit.js`, `games.js` (recopiés par `sh outils/synchro.sh`, ne pas modifier ici), `portal.js` (CrazyGames v3 / Poki v2). Zips : `sh tools/build.sh` (ou `sh outils/build-tout.sh` à la racine).

## Fiche du jeu (à coller)

**Titre** : Prout Express (EN : Fart Express)

**Description (EN)** : This pig flies by the power of its butt. Hold to fart and rise, release to fall. Every fart burns gas: eat beans to refill the tank. Squeeze between towers of toilet paper and hanging sausages, dodge the pigeons, and grab a chili for an invincible TURBO FART that smashes everything. How far can you fart?

**Description (FR)** : Ce cochon vole à la force de ses fesses. Maintiens pour péter et monter, lâche pour descendre. Chaque prout brûle du gaz : mange des haricots pour refaire le plein. Faufile-toi entre les tours de papier toilette et les saucisses pendues, évite les pigeons et attrape un piment pour un TURBO PROUT invincible qui casse tout. Jusqu'où iras-tu ?

**Contrôles** : maintenir le doigt ou le clic (ou Espace / flèche du haut) pour péter.

**Catégorie** : Casual / Arcade (one-button).
