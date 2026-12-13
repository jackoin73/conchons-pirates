# 🏎️ Cochon Kart (EN : Pig Kart)

Jouer : https://jackoin73.github.io/conchons-pirates/kart/

Des courses de karts vues de dessus : toi contre 5 cochons pilotes, 3 tours, environ 40 secondes par course. La caméra tourne avec le kart, donc l'avant est toujours en haut de l'écran.

## Comment on joue

- **Tourner** : toucher la moitié gauche ou droite de l'écran (clavier : flèches, A/Q/D). Le kart accélère tout seul.
- **Déraper** : tenir un virage plus d'un quart de seconde à pleine vitesse. Des étincelles bleues, puis orange, puis roses chargent le turbo. On **lâche** pour partir en turbo (plus on a tenu, plus il dure).
- **Départ canon** : toucher l'écran juste avant le « GO ! » donne un turbo au départ.
- **Bonus** : rouler dans une caisse « ? », puis toucher le gros bouton rond en bas (clavier : Espace). Les bonus dépendent de la place : les derniers ont les meilleurs.
  - 💩 **Bouse** : posée derrière soi, fait glisser celui qui roule dessus.
  - 🌭 **Saucisse guidée** : file sur le kart juste devant.
  - 🍾 **Rhum turbo** : gros turbo, mais l'écran tangue pendant 6 secondes.
  - 💨 **Pet atomique** : nuage vert qui fait tourner tous les karts autour.
  - 🐷 **Cochon géant** : 5 secondes énorme, plus rapide, intouchable, on écrase tout le monde.
- **5 circuits**, chacun débloqué en montant sur le podium du précédent :
  1. La Ferme : boue et bottes de foin.
  2. La Plage : sable et parasols.
  3. Le Port Pirate : des pontons au-dessus de l'eau, on tombe si on sort de la piste.
  4. Le Volcan : pareil, mais avec de la lave.
  5. La Grosse Cuite : tout le circuit tangue en permanence.
- Les bots ont un léger « élastique » (ils ralentissent un peu s'ils sont loin devant et accélèrent s'ils sont loin derrière) pour que les courses restent serrées. Ils deviennent plus rapides de circuit en circuit.

Entre les courses, on achète 4 améliorations (moteur, pneus, turbo, groin porte-bonheur pour de meilleurs bonus) et 7 karts (kart rose, baignoire, caddie, tonneau, tracteur, fusée, kart en or). Pièces gagnées : selon la place et le circuit, plus 2 par pièce ramassée sur la piste. Le jeu est en français et en anglais.

## Ce qui rapporte (déjà codé)

- **Pubs récompensées**, toujours au choix du joueur :
  - « Partir avec un Cochon géant » dans le choix du circuit (le bonus est dans la main dès le départ).
  - « Doubler les pièces » à la fin de la course.
  - « Doubler le cadeau du jour ».
- **Pub entre deux courses** toutes les 3 courses. Les signaux gameplay, le chargement et `happytime` (victoire, cochon géant) sont envoyés.
- Même `portal.js` que Cochon Canon (CrazyGames v3 et Poki v2). Sans portail, une fausse pub de 2 secondes s'affiche.
- Menu « Autres jeux de cochons » (`games.js`).

Rien de sanglant ni d'alcool montré de près : le rhum est une bouteille cartoon, comme dans Rhum Runner. Ça passe sur CrazyGames et Poki en tout public ou PEGI 7-12.

## Publier

Mêmes étapes que Cochon Canon, voir [../canon/README.md](../canon/README.md).

## Fiche du jeu (à coller)

**Titre** : Cochon Kart (EN : Pig Kart)

**Description (EN)** : Race against 5 crazy pig drivers on 5 top-down tracks: a farm, a beach, pirate docks over the water, a lava volcano and a wobbly hangover track. Hold a turn to drift and charge your turbo, let go to blast off! Grab mystery boxes for absurd power-ups: cow pies, homing sausages, rum turbo, atomic farts and the GIANT PIG that squashes everyone. Win races to unlock new tracks, upgrade your engine and drive a bathtub, a shopping cart or a golden kart.

**Description (FR)** : Affronte 5 cochons pilotes déjantés sur 5 circuits vus de dessus : la ferme, la plage, les pontons du port pirate, le volcan et la piste de la Grosse Cuite qui tangue. Tiens un virage pour déraper et charger ton turbo, lâche pour décoller ! Ramasse les caisses surprises pour des bonus absurdes : bouse, saucisse à tête chercheuse, rhum turbo, pet atomique et le COCHON GÉANT qui écrase tout le monde. Gagne pour débloquer les circuits, améliore ton moteur et pilote une baignoire, un caddie ou un kart en or.

**Contrôles** : Toucher à gauche / à droite pour tourner ; tenir pour déraper, lâcher pour le turbo ; bouton rond pour le bonus. Clavier : flèches ou A/D pour tourner, Espace pour le bonus.

**Catégorie** : Racing / Driving (Casual).

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | la page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au moment du build |
| `game.js` | le jeu : circuits (splines), karts, bots, bonus, rendu, menus |
| `kart.css` | style propre au kart (HUD, bouton bonus, mini-carte) |
| `style.css` | style commun des écrans (même fichier que Cochon Canon et Rhum Runner) |
| `portal.js` | pubs et SDK CrazyGames v3 / Poki v2 ; fausse pub de 2 s sans portail |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` |
| `tools/build.sh` | zips pour les portails |
| `tools/covers.js` | couvertures |

Pour ajouter un circuit : une entrée de plus dans `TRACKS` (points de contrôle d'une boucle fermée, couleurs, décor), un nom dans `T` et `Td` (FR et EN) et une icône dans `TICONS`. Les points doivent rester à plus de ~360 unités les uns des autres quand la piste repasse à côté d'elle-même, sinon les bords se chevauchent. La ligne de départ se place toute seule sur la partie la plus droite.

## Refaire les fichiers des portails

Depuis ce dossier, avec un serveur local sur le port 8098 (`npx http-server -p 8098`) :

- `sh tools/build.sh <dossier>` : zips CrazyGames et Poki ;
- `node tools/covers.js <dossier>` : les 3 couvertures.
