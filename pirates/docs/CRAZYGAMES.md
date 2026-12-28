# Publier Cochons Pirates sur CrazyGames

Le jeu est prêt pour CrazyGames : SDK v3 intégré, pubs récompensées, version tout public (PEGI 12) et fichiers de soumission générés.

## Ce qui est déjà fait dans le code

- **SDK CrazyGames v3** chargé dans `index.html`. Le fichier `portal.js` gère l'initialisation, les événements `gameplayStart` / `gameplayStop` et les pubs.
- **Pubs récompensées**, toujours au choix du joueur et avec l'icône 📺 :
  - *Continuer la partie* après un naufrage, une seule fois par partie. Il y a aussi une option pour payer en doublons, comme le demandent les règles.
  - *Doubler le butin* sur l'écran de fin de partie.
  - *Doubler le coffre du jour* dans le menu, une fois par jour.
  - La récompense n'est donnée que si la pub va jusqu'au bout (`adFinished`). Le son est coupé pendant la pub.
- **Pub entre deux parties** (midgame) quand on appuie sur Rejouer, mais jamais juste après une offre « continuer ». CrazyGames limite lui-même la fréquence à une toutes les 3 minutes.
- **Version tout public** sur CrazyGames : pas de gore, pas de joints et pas de mode GAB (donc pas de Catapénis). Les codes secrets y sont désactivés, car un contenu caché pourrait faire refuser ou retirer le jeu. Sur GitHub Pages, rien ne change : le contenu déjanté reste activé par défaut.
- **Première visite** sur CrazyGames : le joueur atterrit directement en jeu, comme demandé pour la Full Launch, avec un petit tutoriel (diriger, tirer, couler).
- **Pas d'alcool sur les portails** : le rhum y devient une potion qui donne le tournis (`SOFT` dans `i18n.js`). Notre site et itch.io gardent le rhum.
- **Langue** : anglais par défaut, français si le navigateur est en français. Réglable dans les réglages.
- `user-select: none`, son coupable dans les réglages, pas de service worker sur le portail.

## Fichiers à envoyer

Ils sont dans le dossier du projet `a-envoyer/2-pirate-pigs/`. Pour les refaire : `sh tools/build.sh crazygames` (zip), `node tools/covers.js <dossier>` (images) et `node tools/video.js` (vidéos), avec le serveur local lancé. Les visuels sont en anglais, avec le titre **Pirate Pigs**.

| Fichier | Usage |
|---|---|
| `pirate-pigs-v2.zip` | le jeu (environ 110 Ko) |
| `cover-landscape-1920x1080.png` | couverture 16:9 |
| `cover-portrait-800x1200.png` | couverture 2:3 |
| `cover-square-800x800.png` | couverture carrée |
| `video-landscape-1920x1080.mp4` | vidéo 18 s, sans son |
| `video-portrait-1080x1620.mp4` | vidéo portrait 18 s, sans son |

## Étapes pour Raf

1. **Créer le compte développeur** sur [developer.crazygames.com](https://developer.crazygames.com). Lis les conditions développeur. Si tu as moins de 18 ans, un parent doit sans doute gérer le compte et les paiements.
2. **Soumettre le jeu** avec « Submit game » et choisir **HTML5**, puis envoyer le zip.
3. **Remplir la fiche** (texte proposé ci-dessous), ajouter les 3 couvertures et les 2 vidéos. Choisis l'orientation *Paysage* et coche *Mobile : oui*.
4. **Tester l'aperçu** dans le portail développeur. CrazyGames y affiche de fausses pubs : vérifie que « Continuer » et « Doubler le butin » marchent.
5. **Basic Launch** : le jeu sort d'abord sans pubs ni revenus. CrazyGames regarde les stats (temps de jeu, retour des joueurs).
6. **Full Launch** : si les stats sont bonnes, CrazyGames active les pubs et le partage des revenus.
7. **Renseigner les infos de paiement** (PayPal ou banque, et le formulaire fiscal) dans le portail, pour toucher l'argent.

### Fiche du jeu (à coller)

**Titre** : Pirate Pigs (le jeu s'affiche en anglais, ou en français si le navigateur du joueur est en français)

**Description (EN)** : Command a pirate ship and fire broadsides of flying pigs at enemy fleets! Sink ships, defeat giant bosses like the Kraken and Mamie Truie, dig up treasure, and drink dizzy potions to heal at the cost of a wobbly view. Earn doubloons to buy ships, pig skins, maps and permanent upgrades, complete daily missions and unlock 33 achievements.

**Description (FR)** : Prends la barre d'un navire pirate et bombarde les flottes ennemies à coups de cochons volants ! Coule des navires, affronte des boss géants comme le Kraken et Mamie Truie, déterre des trésors, et bois des potions de tournis pour te soigner au prix d'une vue qui tangue. Gagne des doublons pour acheter des navires, des skins de cochons, des cartes et des améliorations permanentes, remplis les missions du jour et débloque 33 succès.

**Contrôles** : Mobile : glisser à gauche pour diriger, bouton FEU pour tirer. Clavier : ZQSD/WASD ou flèches pour diriger, Espace pour tirer, E pour le méga-cochon, R pour la potion, P pour la pause.

## Pour gagner plus ensuite

- **Classement lié au compte CrazyGames** (module User du SDK). La sauvegarde liée au compte (module Data) est déjà faite.
- **Autres portails** : voir [PORTAILS.md](PORTAILS.md) pour Poki, GameDistribution et itch.io.

Les règles officielles sont sur [docs.crazygames.com](https://docs.crazygames.com/requirements/intro/).
