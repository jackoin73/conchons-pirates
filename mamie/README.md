# 🦽 Mamie Turbo (EN : Turbo Granny)

Jouer : https://jackoin73.github.io/conchons-pirates/mamie/

Mamie s'évade de la maison de retraite dans un fauteuil roulant à réaction, avec Saucisse, son cochon, sur les genoux. La route défile vers le haut et va de plus en plus vite. On **glisse le doigt** (n'importe où sur l'écran, en mouvement relatif, pour ne pas cacher Mamie) pour esquiver les voitures, les bus, les cônes, les chiens qui traversent, les autres mamies en déambulateur et les voitures à contresens. Un seul choc et c'est fini (sauf avec un dentier).

Ce qui rend le jeu addictif :

- **Frôlé !** : passer tout près d'un obstacle donne des points et remplit le turbo. Les frôlés enchaînés en moins de 2 s montent le **combo** (jusqu'à x10, qui multiplie tous les points).
- **Jus de pruneau** : chaque bouteille remplit un tiers de la jauge. Jauge pleine = **TURBO PRUNEAU** : vitesse x1,7, invincible, et les voitures percutées s'envolent (BOUM, +100 pts et des caramels).
- **Tremplins** : Mamie saute par-dessus tout ce qu'il y a dessous.
- **Flaques d'huile** : Mamie part en toupie pendant 1 s. **Pigeons** : inoffensifs, ils s'envolent en plumes.
- **Dentiers** : chaque dentier encaisse un choc (il s'envole). On en trouve parfois sur la route.
- **5 zones** de 800 m qui changent le décor : maison de retraite, centre-ville, autoroute (voitures plus rapides), front de mer, route de la Lune.
- Parties de 30 à 60 secondes pour un joueur moyen.

Entre les parties, on achète 4 améliorations avec les caramels 🍬 (turbo plus long, dentiers de départ, sac à main aimanté, plus de pruneaux) et 7 fauteuils (couleur du cadre et des flammes : rose bonbon, flammes de l'enfer, police avec gyrophare, licorne arc-en-ciel, chopper, trône en or). Le jeu est en français et en anglais (langue du navigateur, bouton FR/EN).

## Ce qui rapporte (déjà codé)

- **Pubs récompensées**, toujours au choix du joueur :
  - « Continuer » après un accident, une fois par partie.
  - « Doubler les caramels » à la fin.
  - « Départ fusée » dans le menu (à partir de la 3e partie) : la partie commence en turbo jusqu'à 500 m.
  - « Doubler le cadeau du jour ».
- **Pub entre deux parties** tous les 3 runs. Les signaux gameplay, le chargement et `happytime` (record, turbo) sont envoyés.
- Même `portal.js` que les autres jeux (CrazyGames v3 et Poki v2). Sans portail, une fausse pub de 2 secondes s'affiche.
- Menu « Autres jeux de cochons », rempli depuis `games.js`.

## Fiche du jeu (à coller)

**Titre** : Mamie Turbo (EN : Turbo Granny)

**Description (EN)** : Granny is breaking out of the retirement home in a rocket-powered wheelchair, with her pet pig Sausage on her lap. Slide your finger to dodge cars, buses, cones, dogs and rival grannies. Close calls fill your combo and your turbo; drink prune juice to unleash the PRUNE TURBO and smash through traffic, invincible! Jump ramps, spin on oil slicks, lose your dentures, and race through five zones all the way to the Moon. Spend candies on upgrades and crazy wheelchairs.

**Description (FR)** : Mamie s'évade de la maison de retraite dans un fauteuil roulant à réaction, avec Saucisse, son cochon, sur les genoux. Glisse le doigt pour esquiver les voitures, les bus, les cônes, les chiens et les autres mamies. Les frôlements font monter le combo et le turbo ; bois du jus de pruneau pour déclencher le TURBO PRUNEAU et défoncer la circulation, invincible ! Saute sur les tremplins, glisse sur l'huile, perds ton dentier et traverse cinq zones jusqu'à la Lune. Dépense tes caramels en améliorations et en fauteuils délirants.

**Contrôles** : Glisser le doigt ou la souris à gauche et à droite. Clavier : flèches, A/D ou Q/D.

**Catégorie** : Casual / Arcade / Driving.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | la page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au moment du build |
| `game.js` | le jeu (`window.__game` exposé pour les tests et les couvertures) |
| `mamie.css` | style propre à Mamie Turbo |
| `style.css` | style commun des écrans (même fichier que Cochon Canon et Rhum Runner) |
| `portal.js` | pubs et SDK CrazyGames v3 / Poki v2 ; fausse pub de 2 s sans portail |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` |
| `tools/build.sh` | zips pour les portails |
| `tools/covers.js` | les 3 couvertures |

## Refaire les fichiers des portails

Depuis ce dossier :

- `sh tools/build.sh <dossier>` : zips CrazyGames et Poki ;
- `node tools/covers.js <dossier>` : les 3 couvertures, avec un serveur local lancé à la racine du dépôt (`npx http-server -p 8099`).

Les zips et couvertures actuels sont aussi dans les fichiers du projet, dossier `mamie-turbo/`.
