# Ajouter un nouveau jeu

## La règle d'or : une PR de jeu ne touche QUE son dossier

Pour qu'aucune PR n'entre en conflit avec une autre, une PR qui ajoute ou modifie un jeu ne modifie **que les fichiers de son dossier** (`<dossier>/…`). Jamais `commun/games.js`, le `README.md` principal, `index.html` ni `outils/`.

La liste des jeux (page d'accueil, menu « Autres jeux de cochons », tableau du README, zips) est **fabriquée automatiquement** à partir du fichier `<dossier>/jeu.json` de chaque jeu. Après chaque fusion sur `main`, GitHub lance `.github/workflows/liste-jeux.yml`, qui régénère tout et l'enregistre sur `main`. Il n'y a rien d'autre à faire.

Une PR qui modifie le moteur commun (`commun/cochon-arcade.js`, `commun/loufoque-kit.js`) ou les outils est une PR à part, sans nouveau jeu dedans.

## Créer le jeu

**Le plus rapide (petit jeu arcade)** : `sh outils/nouveau-jeu-arcade.sh <dossier> "<Titre>" "<description>"` crée le dossier avec le moteur commun `cochon-arcade.js` (menus, boutique, pubs, sauvegarde, sons), `portal.js`, `games.js`, `jeu.json` et `tools/build.sh`. Il ne reste qu'à écrire `game.js` avec `Arcade.create({...})` (exemple : `fourchette/game.js`) et à compléter `jeu.json`.

Sinon, à la main :

1. **Créer le dossier** à la racine, avec un nom court en minuscules (ex. `kart/`). Le plus simple est de copier `canon/` ou `rhum-runner/` comme point de départ : ils ont déjà `portal.js` (pubs CrazyGames et Poki), `games.js` (menu « Autres jeux de cochons »), le style des écrans et les scripts `tools/build.sh` et `tools/covers.js`.
2. **Garder le jeu autonome** : tous ses fichiers dans son dossier, des chemins relatifs (`style.css`, pas `/style.css`), et `<!--SDK-->` dans le `<head>` de `index.html` pour que le build y mette le SDK du portail.
   **Aucune donnée joueur ailleurs que sur son appareil** : pas de compte, pas de mesure d'audience, pas de police ni de script chargé d'un autre site (les polices sont dans `fonts/`, copiées de `commun/fonts/`). On ne sauvegarde que la progression, avec `Portal.set`.
3. **Écrire `<dossier>/jeu.json`** (c'est ce qui inscrit le jeu partout) :

```json
{
  "id": "kart",
  "icon": "🏎️",
  "name": { "fr": "Cochon Kart", "en": "Pig Kart" },
  "desc": { "fr": "Phrase courte pour le menu", "en": "Short line for the menu" },
  "genre": "une ligne pour le tableau du README"
}
```

   Facultatif : `"ordre": 123` (position dans la liste, sinon à la fin par ordre alphabétique), `"url": { "crazy": "…", "poki": "…" }` une fois le jeu publié sur un portail (l'adresse web GitHub Pages est mise toute seule), `"build": "plateformes"` si `tools/build.sh` prend la plateforme en argument. Dans le jeu, appeler `renderPigGames(el, '<id>', Portal.kind, LANG)`.
4. **Les zips** : `tools/build.sh <dossier-de-sortie>` dans le dossier du jeu. `sh outils/build-tout.sh` le trouve tout seul.
5. **Les docs** : un `README.md` dans le dossier du jeu (règles, monétisation, fiche pour les portails).

   Pour la pub (tout est automatique) : `"adulte": true` pour un jeu sur l'alcool ou la drogue (rangé en bas de l'accueil, jamais mis en avant), `"pub": false` pour ne pas l'envoyer aux moteurs de recherche. `node outils/apercus.js` fabrique `apercu.jpg`, l'image de l'accueil et des liens partagés. Les balises de partage (ligne `<!--WEB-->` de `index.html`) et `sitemap.xml` sont écrits par `outils/genere.js`, et le bouton « Défier un ami » vient de `commun/games.js`. Le `tools/build.sh` du jeu doit retirer la ligne `<!--WEB-->` des zips.

Pour tester en local avec la liste à jour : `sh outils/synchro.sh` (sans commiter les fichiers qu'il modifie hors de ton dossier).

Un jeu avec un serveur (comme `royale/`) suit le même principe : le jeu dans `<dossier>/public/`, le serveur dans `<dossier>/server/`, et son hébergement décrit dans son dossier.
