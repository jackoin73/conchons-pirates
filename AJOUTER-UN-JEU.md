# Ajouter un nouveau jeu

**Le plus rapide (petit jeu arcade)** : `sh outils/nouveau-jeu-arcade.sh <dossier> "<Titre>" "<description>"` crée le dossier avec le moteur commun `cochon-arcade.js` (menus, boutique, pubs, sauvegarde, sons), `portal.js`, `games.js` et `tools/build.sh`. Il ne reste qu'à écrire `game.js` avec `Arcade.create({...})` (exemple : `fourchette/game.js`), puis à suivre les étapes 3 à 5 ci-dessous. Pour modifier le moteur, changer `commun/cochon-arcade.js` puis lancer `sh outils/synchro.sh`.

Sinon, à la main :

1. **Créer le dossier** à la racine, avec un nom court en minuscules (ex. `kart/`). Le plus simple est de copier `canon/` ou `rhum-runner/` comme point de départ : ils ont déjà `portal.js` (pubs CrazyGames et Poki), `games.js` (menu « Autres jeux de cochons »), le style des écrans et les scripts `tools/build.sh` et `tools/covers.js`.
2. **Garder le jeu autonome** : tous ses fichiers dans son dossier, des chemins relatifs (`style.css`, pas `/style.css`), et `<!--SDK-->` dans le `<head>` de `index.html` pour que le build y mette le SDK du portail.
3. **L'inscrire dans la liste des jeux** : ajouter une ligne dans `commun/games.js` (id, icône, nom et description FR/EN, `url.web: 'https://jackoin73.github.io/conchons-pirates/<dossier>/'`), puis lancer `sh outils/synchro.sh`. Le jeu apparaît alors sur la page d'accueil et dans le menu « Autres jeux de cochons » des autres jeux. Dans le jeu, appeler `renderPigGames(el, '<id>', Portal.kind, LANG)`.
4. **Les zips** : adapter le nom du zip dans `tools/build.sh`, puis ajouter le dossier dans `outils/build-tout.sh`.
5. **Les docs** : un `README.md` dans le dossier du jeu (règles, monétisation, fiche pour les portails), et une ligne dans le tableau du [README principal](README.md).
6. **Une fois publié sur un portail** : remplir `url.crazy` ou `url.poki` dans `commun/games.js` et relancer `sh outils/synchro.sh`, pour que les autres jeux de ce portail le proposent.

Un jeu avec un serveur (comme `royale/`) suit le même principe : le jeu dans `<dossier>/public/`, le serveur dans `<dossier>/server/`, et son hébergement décrit dans son dossier.
