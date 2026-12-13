# 🥴 Retour de Soirée (Drunk Way Home)

Jouer : https://jackoin73.github.io/conchons-pirates/soiree/

Il est 4 h du matin et le cochon a trop bu. Il rentre chez lui à pied sur un trottoir qui serpente, en titubant : l'ivresse le fait dériver tout seul d'un côté ou de l'autre (plus il a bu, plus ça tangue) et il a le hoquet. On **maintient le doigt** sur la moitié gauche ou droite de l'écran pour le faire marcher de ce côté (on peut glisser le doigt d'un côté à l'autre) et le garder sur le trottoir. Le bord du trottoir repousse un peu ; on ne perd un cœur que si on descend vraiment sur la route.

- **Obstacles** : lampadaires, poubelles, plots, chats qui traversent (un cœur en moins). Sortir du trottoir = coup de klaxon et un cœur en moins. Les **flaques** font glisser.
- **🍺 Bières** : +1 au multiplicateur (jusqu'à x5) mais le cochon tangue plus et l'écran se dédouble. La 6e déclenche le **Pilote automatique** : 6 s où les jambes rentrent toutes seules, invincible, x10, couleurs arc-en-ciel.
- **🥙 Kebabs** : dessoûlent un peu et rendent un cœur.
- **🏠 Tous les 400 m** : une porte… qui n'est jamais la bonne (« C'est le commissariat 🚓 », « C'est chez ton ex 😬 »…), +200 points.
- Le trottoir rétrécit et le cochon accélère avec la distance.

**Améliorations** (pièces) : Foie en acier (+1 cœur), Jambes de marin (tangue moins), Aimant, Kebab du coin (plus de kebabs).
**Pubs** (via `portal.js`) : continuer avec un cœur, doubler les pièces, doubler le cadeau du jour, pub entre deux parties toutes les 3 parties. Sans portail (GitHub Pages, itch.io) : fausse pub de démo de 2 s.

Contrôles : maintenir gauche / droite ; clavier ← → (ou Q/A et D).

## Portails

Thème alcool, pensé pour un public adulte (mention « Jeu humoristique pour adultes. L'abus d'alcool est dangereux pour la santé. » dans le menu).

| Portail | Avis |
|---|---|
| GitHub Pages | ✅ en ligne dès la fusion |
| itch.io | ✅ accepte ce thème ; cocher la case de contenu adulte / « alcohol » dans les questions de contenu du jeu |
| Newgrounds | ✅ accepte les jeux pour adultes (choisir la classification « Teen » ou « Mature ») |
| CrazyGames | ⚠️ risqué : public large, les références appuyées à l'alcool sont souvent refusées. À tenter seulement en dernier |
| Poki | ❌ portail familial, à ne pas soumettre |

Ces avis viennent des règles générales de ces portails (pas d'une vérification au cas par cas) : relire leurs conditions au moment de soumettre.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au build |
| `game.js` | le jeu (équilibre, trottoir, obstacles, rendu) |
| `arcade.js` / `arcade.css` | moteur commun des jeux « soirée » : menus, boutique, résultat, pubs, son, sauvegarde, FR/EN. Même fichier dans chaque jeu de la série : le recopier si on le modifie |
| `style.css` | style commun des écrans (même fichier que Cochon Canon et Rhum Runner) |
| `portal.js` | pubs et SDK CrazyGames v3 / Poki v2 |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` |
| `tools/build.sh` | zips itch.io, CrazyGames et Poki : `sh tools/build.sh <dossier>` |
