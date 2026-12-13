# 🐙 Fusion des Abysses (EN : Abyss Merge)

Jouer : https://jackoin73.github.io/conchons-pirates/abysses/

Un jeu de fusion avec de la physique, pensé pour le téléphone. On glisse le doigt pour viser et on lâche une créature dans l'aquarium. Deux créatures pareilles qui se touchent fusionnent en une plus grosse. Il y a 10 « cochons des mers », tous avec un groin et des oreilles de cochon :

Crevette → Poisson → Méduse → Crabe → Poulpe → Tortue → Poisson-lune → Requin → Baleine → **Kraken-cochon**.

Deux Krakens qui fusionnent sont « libérés des abysses » : ils disparaissent dans une énorme explosion d'encre (+5000 points). Si une créature posée reste au-dessus de la ligne rouge pendant 3 secondes, la partie est finie.

## Ce qui rend le jeu addictif

- **Combos** : des fusions en chaîne à moins de 0,75 s d'écart font monter le multiplicateur (x1,5, x2… jusqu'à x5).
- **Chaîne d'évolution** sous l'aquarium avec des « ? » pour les créatures pas encore vues. Chaque nouvelle créature découverte donne une bannière et un bonus de perles (palier × 25).
- **Perle magique** : de temps en temps (3,5 % des lâchers après le 12e), une perle arrive à la place d'une créature. Elle fait monter d'un cran la créature qu'elle touche.
- **Pouvoirs** (boutons en bas) :
  - 💣 Mine-cochon : explose au contact et pulvérise les petites créatures autour (jusqu'à la tortue).
  - 🌊 Raz-de-marée : secoue tout l'aquarium pour débloquer une pile mal placée.
  - 🦪 Perle magique : la prochaine chose lâchée est une perle.
- **Aquariums** à acheter avec les perles : Abysses (gratuit), Lagon, Épave, Volcan sous-marin, Océan cosmique, Trésor doré.
- Cadeau du jour, record, nombre de Krakens libérés.

## Ce qui rapporte (déjà codé)

- **Pubs récompensées**, toujours au choix du joueur :
  - un pouvoir gratuit quand le stock est vide (le bouton affiche 📺) ;
  - « Continuer » quand ça déborde, une fois par partie : le Kraken avale le haut de l'aquarium ;
  - « Doubler les perles » à la fin ;
  - « Doubler le cadeau du jour ».
- **Pub entre deux parties** tous les 3 « Rejouer ».
- Signaux gameplay start/stop (aussi en pause), fin du chargement et `happytime` (record, nouvelle créature, Kraken libéré).
- Même `portal.js` que Cochon Canon et Rhum Runner (CrazyGames v3 et Poki v2). Sans portail, une fausse pub de 2 secondes s'affiche.
- Menu « Autres jeux de cochons » (`games.js`).

Le contenu est tout public : pas d'alcool ni de gore, juste de l'encre et quelques éclaboussures quand la mine explose.

## Économie

- Perles gagnées : score ÷ 50, + 100 par Kraken libéré, + le bonus de découverte.
- Pouvoirs : mine 60, raz-de-marée 40, perle 120 (1 de chaque au départ).
- Aquariums : 300, 800, 1800, 3500, 7000.

## Fiche du jeu (à coller)

**Titre** : Fusion des Abysses (EN : Abyss Merge)

**Description (EN)** : Drop sea pigs into the tank. When two identical ones touch, they merge into a bigger one: shrimp, fish, jelly, crab, octopus, turtle, puffer, shark, whale… all the way to the mighty Kraken-pig! Chain merges for combos, catch rare magic pearls, blow things up with pig mines and shake the tank with a tidal wave. Don't let the tank overflow! Unlock new tanks and discover every creature.

**Description (FR)** : Lâche des cochons des mers dans l'aquarium. Quand deux pareils se touchent, ils fusionnent en un plus gros : crevette, poisson, méduse, crabe, poulpe, tortue, poisson-lune, requin, baleine… jusqu'au terrible Kraken-cochon ! Enchaîne les combos, attrape les perles magiques, fais tout sauter avec la mine-cochon et secoue l'aquarium avec le raz-de-marée. Attention à ne pas déborder ! Débloque de nouveaux aquariums et découvre toutes les créatures.

**Contrôles** : Glisser le doigt (ou la souris) pour viser, relâcher pour lâcher. Clavier : flèches gauche/droite (ou A/D, Q/D), Espace ou flèche du bas pour lâcher, Échap pour la pause.

**Catégorie** : Casual / Puzzle / Merge.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | la page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au moment du build |
| `game.js` | le jeu (physique, dessin des créatures, interface) |
| `abysses.css` | style propre à ce jeu |
| `style.css` | style commun des écrans (même fichier que Cochon Canon et Rhum Runner) |
| `portal.js` | pubs et SDK CrazyGames v3 / Poki v2 ; fausse pub de 2 s sans portail |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` |
| `tools/build.sh` | zips pour les portails |
| `tools/covers.js` | les 3 couvertures |

## Refaire les fichiers des portails

Depuis ce dossier :

- `sh tools/build.sh <dossier>` : zips CrazyGames et Poki ;
- `npx http-server -p 8098 .` dans un autre terminal, puis `node tools/covers.js <dossier>` : les 3 couvertures (1920×1080, 800×1200, 800×800).

Pour tester : `window.__game` est exposé dans la console (`__game.G` = état de la partie).
