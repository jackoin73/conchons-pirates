# Ajouter un jeu

## La règle d'or : une PR de jeu ne touche QUE son dossier

Pour que deux PR n'entrent jamais en conflit, une PR de jeu ne modifie que `<dossier>/…`. Jamais `index.html` ni `README.md` à la racine : ils sont réécrits tout seuls après chaque fusion (`.github/workflows/liste-jeux.yml`), à partir des fiches `<dossier>/jeu.json`. Une modification de `commun/` ou `outils/` se fait dans une PR à part.

## Créer le jeu

**Le plus rapide** : `sh outils/nouveau-jeu-arcade.sh <dossier> "<Titre>" "<description>"`. Il reste à écrire `game.js` avec `Arcade.create({...})` (exemple : `fourchette/game.js`) et à compléter `jeu.json`.

**À la main**, dans `<dossier>/index.html`, charger dans cet ordre :

```html
<link rel="stylesheet" href="../commun/menus.css">   <!-- seulement si le jeu a ses propres écrans -->
<script src="../commun/socle.js"></script>
<script src="../commun/cochon-arcade.js"></script>   <!-- ou un autre moteur, ou aucun -->
<script src="game.js"></script>
```

Ce que le jeu doit faire (les moteurs communs s'en occupent déjà) :

- un bouton `id="hubBtn"` « 🏠 Tous les jeux » / « 🏠 All games » sur son accueil, avec `onclick = Socle.hub`. Sur l'écran de fin (`id="result"`) et de pause (`id="pause"` ou `id="pauseOv"`), `socle.js` l'ajoute tout seul ;
- `Socle.start()` quand une partie commence, `Socle.stop()` quand elle finit (« Joués récemment ») ;
- `Socle.onHide = …` pour se mettre en pause quand on quitte la page ;
- sauvegarder avec `Socle.get` et `Socle.set` ;
- ne rien charger ni envoyer ailleurs : ni compte, ni mesure d'audience, ni police externe ;
- être en français et en anglais, et tenir à l'écran en portrait comme en paysage.

## La fiche `jeu.json`

```json
{
  "id": "kart",
  "icon": "🏎️",
  "name": { "fr": "Cochon Kart", "en": "Pig Kart" },
  "desc": { "fr": "Phrase courte pour le menu", "en": "Short line for the menu" },
  "genre": "une ligne pour le tableau du README et la recherche",
  "cat": "sport",
  "record": { "cle": "kart_save", "champ": "best", "unite": " pts" }
}
```

- `cat` (obligatoire) : `deux` (deux joueurs sur un téléphone), `action`, `adresse`, `reflexion`, `sport` ou `soiree` (alcool, drogue : adultes).
- `record` (facultatif) : la clé de sauvegarde et le champ qui contient le record, affiché sur la carte. `champ` vaut `best` par défaut, `""` si la sauvegarde est le nombre lui-même. `unite` : un texte, ou `temps` (secondes), ou `place`.
- `ordre` (facultatif) : position dans sa rubrique, sinon à la fin par ordre alphabétique.
- `copains: true` : jeu de groupe, il apparaît dans le filtre « En groupe ».
- `page` : sous-dossier de la page du jeu, si elle n'est pas à la racine du dossier (`royale/` : `"public/"`).

## Avant d'ouvrir la PR

- `node outils/genere.js` vérifie la fiche (sans commiter les fichiers qu'il modifie hors du dossier).
- `node outils/apercus.js` fabrique `apercu.jpg`, l'image du menu et des liens envoyés aux copains (avec un serveur local sur le port 8099).
