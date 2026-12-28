# 💥 Cochon Canon (EN : Pig Cannon)

Jouer : https://jackoin73.github.io/conchons-pirates/canon/

Jeu de lancer « tire et améliore » : on vise, on règle la puissance, le cochon rebondit sur des trampolines, des bottes de foin, des barils de TNT, des ballons et des mouettes, puis on dépense les pièces en améliorations (canon, aérodynamisme, rebond, fusée, chance) et en chapeaux. Il y a 9 étapes à atteindre, jusqu'au « Bout du monde » à 13 000 m. Il faut environ 150 tirs pour tout débloquer, donc une bonne heure de jeu. Le jeu est en français et en anglais, avec détection automatique de la langue.

## Ce qui rapporte (déjà codé)

- **Pubs récompensées**, toujours au choix du joueur :
  - « Doubler les pièces » à la fin de chaque tir.
  - « Super canon +50 % » avant un tir, à partir du 3e tir.
  - « Doubler le cadeau du jour » dans le menu.
- **Pub entre deux parties** (midgame) tous les 3 tirs.
- La récompense n'est donnée que si la pub va jusqu'au bout, et le son est coupé pendant la pub.
- Signaux `gameplayStart` / `gameplayStop`, fin de chargement et `happytime` (record, étape atteinte).
- Sur CrazyGames, la sauvegarde passe par le module Data du SDK, donc elle suit le compte du joueur.
- Sans portail, une fausse pub de 2 secondes s'affiche, pour tester.


## CrazyGames (même compte que Cochons Pirates)

1. Sur [developer.crazygames.com](https://developer.crazygames.com), choisis « Submit game », puis HTML5, et envoie `cochon-canon-crazygames.zip`.
2. Orientation : les deux (le jeu s'adapte). Mobile : oui.
3. Ajoute les 3 couvertures. La vidéo est facultative pour la Basic Launch.
4. Teste l'aperçu : les boutons 📺 doivent afficher la fausse pub CrazyGames.
5. Le jeu sort d'abord en Basic Launch (sans revenus), puis en Full Launch si les stats sont bonnes.

## Poki

Poki sélectionne ses jeux. Inscris-toi sur [developers.poki.com](https://developers.poki.com) et propose le jeu. S'ils l'acceptent, envoie `cochon-canon-poki.zip` dans leur outil d'envoi. Poki demande souvent l'exclusivité web : lis bien leurs conditions avant d'accepter, car ça peut interdire CrazyGames.

## Fiche du jeu (à coller)

**Titre** : Cochon Canon (EN : Pig Cannon)

**Description (EN)** : Load the pig, aim the cannon and fire! Bounce on trampolines, blow up TNT barrels, pop balloons and light your rocket to fly as far as possible. Spend your coins on cannon power, aerodynamics, bounce, rocket fuel and luck, collect silly hats and travel past the farm, the castle and the big city all the way to the end of the world.

**Description (FR)** : Charge le cochon, vise et tire ! Rebondis sur des trampolines, fais sauter des barils de TNT, éclate des ballons et allume ta fusée pour voler le plus loin possible. Dépense tes pièces en puissance du canon, aérodynamisme, rebond, carburant et chance, collectionne des chapeaux ridicules et dépasse la ferme, le château et la grande ville jusqu'au bout du monde.

**Contrôles** : Touche ou clic : une fois pour viser, une fois pour tirer, puis maintiens pour la fusée. Clavier : Espace ou Entrée.

**Catégorie** : Casual / Launch (lancer). Tout public.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | la page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au moment du build |
| `game.js` | le jeu |
| `style.css` | style commun des écrans (même fichier dans Cochon Canon et Rhum Runner) |
| `portal.js` | pubs et SDK CrazyGames v3 / Poki v2 ; fausse pub de 2 s sans portail |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` (voir le README principal) |
| `tools/build.sh` | zips pour les portails |
| `tools/covers.js` | couvertures |

## Refaire les fichiers des portails

Depuis ce dossier, avec un serveur local sur le port 8099 (`npx http-server -p 8099`) :

- `sh tools/build.sh <dossier>` : zips CrazyGames et Poki ;
- `node tools/covers.js <dossier>` : les 3 couvertures ;
- `node tools/video.js <dossier>` : les 2 vidéos de 18 s sans son (paysage et portrait) demandées par CrazyGames.

Les polices (`fonts/`, licence OFL) sont servies avec le jeu : rien n'est chargé chez Google.
