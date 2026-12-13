# 🍄 Trip de Cochon (Pig Trip)

Jouer : https://jackoin73.github.io/conchons-pirates/trip/

Le cochon a mangé les mauvais champignons et flotte dans un tunnel psychédélique. On **glisse le doigt** (ou les flèches) pour le déplacer.

- **🍄 Champignons** : +1 au trip (multiplicateur x1 à x5). Plus le trip monte, plus l'écran délire : couleurs qui tournent, tunnel qui ondule, image qui tangue, et à partir de x4 un **miroir kaléidoscope** (un faux cochon en reflet).
- **Contrôles inversés** : à partir de x3, de temps en temps (bordure rouge, « 🔄 » dans le HUD) gauche et droite s'inversent pendant quelques secondes.
- **🌈 Nirvana** : un champignon en x5 donne 6 s d'invincibilité en x10 ; on écrase les monstres.
- **Bad trip** : yeux, horloges molles, clowns, araignées, aliens… Un choc = un cœur en moins et le trip redescend de 2.
- **💧 Eau** : calme le trip d'un cran, annule l'inversion et rend un cœur.
- Les monstres arrivent de plus en plus vite et en zigzag.

**Améliorations** (pièces) : Esprit solide (+1 cœur), Respiration zen (inversions plus courtes), Aura magnétique (attire champignons et pièces), Gourde (plus d'eau).
**Pubs** (via `portal.js`) : continuer, doubler les pièces, doubler le cadeau du jour, pub entre deux parties toutes les 3 parties.

## Portails

Thème drogue (champignons hallucinogènes) traité en cartoon, sans mode d'emploi ni apologie : pour adultes.

| Portail | Avis |
|---|---|
| GitHub Pages | ✅ en ligne dès la fusion |
| itch.io | ✅ ; déclarer « drugs » dans les questions de contenu |
| Newgrounds | ✅ (classification « Mature ») |
| CrazyGames | ❌ les références aux drogues sont refusées par les portails grand public |
| Poki | ❌ portail familial |

Avis tirés des règles générales des portails : relire leurs conditions avant de soumettre.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au build |
| `game.js` | le jeu (tunnel, objets, trip, rendu) ; `window.__trip` pour les tests |
| `arcade.js` / `arcade.css` | moteur des jeux « soirée » (même fichier que `soiree/` et `barman/`) |
| `style.css`, `portal.js` | communs avec les autres jeux |
| `games.js` | menu « Autres jeux de cochons » (copie générée, ne pas modifier ici) |
| `jeu.json` | fiche du jeu, qui l'inscrit sur l'accueil et dans les menus |
| `tools/build.sh` | zips itch.io, CrazyGames et Poki : `sh tools/build.sh <dossier>` |
