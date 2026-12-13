# 🍺 Barman Express (Bartender Rush)

Jouer : https://jackoin73.github.io/conchons-pirates/barman/

Le cochon est barman au « Cochon qui tousse » et le bar est blindé. Les clients s'assoient au comptoir avec leur commande dans une bulle (🍺 bière, 🍷 vin, 🍹 cocktail, 🥃 shot) et une barre de patience. On **maintient** le robinet de la boisson : le verre se remplit, on **relâche** dans la zone verte. Le verre file tout seul vers le client qui attend cette boisson depuis le plus longtemps.

- **Parfait** (dans la zone) : gros pourboire et +1 au combo. **Pas assez** : « Radin ! », petit pourboire. **Trop** : ça déborde, verre perdu.
- Chaque boisson a son piège : la bière mousse encore un peu après qu'on relâche, le vin se sert à moitié, le shot se remplit très vite.
- Un client qui attend trop s'en va furieux : un cœur en moins.
- **Combo de 8** : « Le patron trinque ! », pourboires x2 pendant 9 s, mais l'écran tangue.
- **Tournée générale** (au hasard) : tout le monde veut une bière, les clients arrivent en rafale, pourboires x2.
- Plus le temps passe, plus il y a de boissons différentes, de clients et moins de patience. 3 places au comptoir en portrait, 5 en paysage.

**Améliorations** (pièces) : Videur sympa (+1 cœur), Happy hour (clients plus patients), Tireuse précise (remplissage plus lent), Sourire charmeur (+15 % de pourboires par niveau).
**Pubs** (via `portal.js`) : continuer avec un cœur, doubler les pièces, doubler le cadeau du jour, pub entre deux parties toutes les 3 parties. Sans portail : fausse pub de démo de 2 s.

Contrôles : maintenir un robinet au doigt ; clavier : maintenir 1, 2, 3 ou 4.

## Portails

| Portail | Avis |
|---|---|
| GitHub Pages | ✅ en ligne dès la fusion |
| itch.io | ✅ ; déclarer « alcohol » dans les questions de contenu |
| Newgrounds | ✅ (classification « Teen ») |
| CrazyGames | ⚠️ le plus « gentil » de la série (pas d'ivresse du joueur, juste un bar), mais le thème alcool reste un risque de refus |
| Poki | ❌ portail familial |

Avis tirés des règles générales des portails : relire leurs conditions au moment de soumettre.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au build |
| `game.js` | le jeu (clients, remplissage, service, rendu) |
| `arcade.js` / `arcade.css` | moteur commun des jeux « soirée » (même fichier que `soiree/`) : menus, boutique, résultat, pubs, son, sauvegarde, FR/EN |
| `style.css`, `portal.js` | communs avec les autres jeux |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` |
| `tools/build.sh` | zips itch.io, CrazyGames et Poki : `sh tools/build.sh <dossier>` |
