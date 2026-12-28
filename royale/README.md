# Cochon Royale (EN : Pig Royale)

Bataille royale multijoueur en ligne, dans l'univers de Cochons Pirates : jusqu'à 16 navires, des cochons volants en guise de boulets, une tempête qui se resserre, le dernier bateau à flot gagne. Une manche dure environ 2 minutes.

## Le jeu

- **Naviguer** : joystick à gauche de l'écran (téléphone), ZQSD/WASD/flèches ou la souris (ordinateur).
- **FEU** : bordée de cochons des deux côtés du navire, avec une petite aide à la visée. Il faut donc présenter son flanc à l'ennemi, comme un vrai pirate.
- **DASH** : coup d'accélérateur toutes les 6 s, qui éperonne le navire touché.
- **Butin** : caisses de cochons (+XP), tonneaux de rhum (répare la coque mais rend bourré : vision floue, bateau qui tangue), cochons d'or (+90 XP). Un navire coulé lâche son butin.
- **Niveaux** : chaque niveau donne une amélioration au choix : canons, recharge, vitesse, coque, portée (touches 1 à 5).
- **Tempête** : 4 phases, elle se resserre vers un point au hasard et fait de plus en plus mal.
- **Bots** : chaque salle est complétée à 10 navires par des bots, donc on peut jouer même seul. Les humains prennent leur place.
- **Copains** : « Avec des copains » crée une salle privée avec un code et un lien d'invitation (`?room=CODE`). Les manches s'enchaînent avec le même groupe.
- **Hors ligne** : si le serveur ne répond pas (ou bouton « Entraînement »), la même simulation tourne dans le navigateur contre des bots.
- **Tout public sur les portails** : débris de bois et morceaux de jambon rose. Sur CrazyGames, Poki et GameDistribution, le bouton 🩸 Gore n'existe pas et le rhum s'affiche comme une potion (`STRICT` dans `public/portal.js`). Ailleurs, le bouton remet le sang (activé par défaut sur notre propre site).
- **Langues** : français et anglais, selon le navigateur, bouton 🌐 pour changer.

## Monétisation (portails)

`public/portal.js` gère CrazyGames, Poki et GameDistribution : pub entre deux parties au « Rejouer » (au plus une toutes les 2 minutes), pub récompensée « +1 amélioration gratuite » à la manche suivante, pseudo du compte CrazyGames, liens d'invitation et statut de salle pour « jouer avec ses amis » sur CrazyGames.

## Données des joueurs

Le but est d'en garder le moins possible. Il n'y a ni compte, ni base de données, ni fichier écrit par le serveur, ni mesure d'audience.

- **Pseudo** : envoyé au serveur de jeu, qui le transmet aux autres joueurs de la salle. Il reste uniquement en mémoire vive, jusqu'à ce que le joueur se déconnecte, et n'est pas enregistré sur l'appareil : il faut le retaper à chaque visite.
- **Adresse IP** : le serveur en calcule une empreinte (HMAC-SHA256 tronqué, avec un sel tiré au hasard à chaque démarrage) pour limiter le nombre de connexions par adresse. Seule l'empreinte sert de clé, en mémoire, et elle est effacée à la dernière déconnexion. Le code n'écrit aucune adresse dans un journal ; la connexion réseau elle-même passe forcément par l'adresse IP.
- **Sur l'appareil** (`localStorage`) : son, gore, langue et meilleure place. Ces réglages ne sont pas envoyés au serveur.
- **Version web** : aucun script extérieur. Les zips CrazyGames, Poki et GameDistribution chargent le SDK du portail, qui applique ses propres règles ; sur CrazyGames, le pseudo du compte peut préremplir le champ.
- **Hébergeur** : Render, Fly.io ou un autre peut garder ses propres journaux techniques (dont les adresses IP). Ce code ne les contrôle pas.

## Structure

| Fichier | Rôle |
|---|---|
| `public/sim.js` | moteur de jeu partagé : manche, tempête, tirs, butin, bots. Tourne sur le serveur et dans le navigateur |
| `public/client.js` | dessin, commandes tactiles/clavier/souris, réseau, écrans |
| `public/portal.js` | pubs et fonctions des portails |
| `public/i18n.js` | textes FR/EN |
| `public/config.js` | adresse du serveur multijoueur |
| `server/index.js` | serveur Node : fichiers du jeu + WebSocket `/ws`, matchmaking, `/health`, `/stats` |
| `server/test.js` | test : 3 joueurs connectés, une manche jouée jusqu'au bout |
| `tools/build.sh` | zip pour un portail |
| `tools/visuels.js` | les 3 couvertures et les 2 vidéos pour CrazyGames |

## Lancer en local

```sh
cd royale
npm install
npm start          # http://localhost:8080
npm test           # test multijoueur automatique
```

Le serveur fait autorité (30 étapes de simulation par seconde, 10 envois par seconde, environ 4 Ko/s par joueur). Une salle avec 16 navires coûte presque rien en CPU : une petite machine à 256 Mo tient plusieurs dizaines de salles.

## Mettre en ligne

Voir [HEBERGEMENT.md](HEBERGEMENT.md).

## Idées pour la suite

- Classement des meilleurs joueurs du jour.
- Cosmétiques (voiles, cochons dorés, drapeaux) achetables avec une monnaie gagnée en jouant, puis pass VIP.
- Modes : équipes de 2, « tout le monde au rhum », mode GAB.
- Serveurs dans plusieurs régions quand il y aura du monde (Amérique, Asie).
