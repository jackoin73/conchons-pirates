# Publier Cochons Pirates sur Google Play

Le jeu est une appli web. Pour le Play Store, on l'emballe dans une **Trusted Web Activity (TWA)** : une vraie appli Android qui affiche le jeu en plein écran depuis GitHub Pages. Chaque mise à jour poussée sur GitHub arrive automatiquement dans l'appli, sans republier.

Ce qui est déjà prêt dans le dépôt :
- `manifest.json` et `sw.js` : le jeu s'installe et marche hors-ligne.
- `android/twa-manifest.json` : la config Bubblewrap (paquet `io.github.jackoin73.cochonspirates`, plein écran, paysage, **Google Play Billing activé**).
- `meta.js` : la boutique appelle Google Play Billing (Digital Goods API) quand le jeu tourne dans l'appli Android.
- `privacy.html` : la politique de confidentialité exigée par Google Play.

## 1. Mettre le jeu en ligne (GitHub Pages)

Dépôt → Settings → Pages → « Deploy from a branch » → `main` / `/ (root)`.
Le jeu sera sur `https://jackoin73.github.io/conchons-pirates/`.

## 2. Créer le compte développeur Google Play

- https://play.google.com/console/signup : compte **personnel**, frais uniques de 25 $, vérification d'identité.
- ⚠️ Pour un compte personnel récent, Google exige un **test fermé avec au moins 12 testeurs inscrits pendant 14 jours d'affilée** avant d'avoir le droit de publier en production. Prévois une liste de 12 adresses Gmail (amis, famille).
- Pour vendre des perles : Play Console → Configuration → **Profil de paiement** (compte marchand, IBAN).

## 3. Générer le paquet Android (.aab)

**Option simple, sans rien installer : PWABuilder**
1. Va sur https://www.pwabuilder.com et colle `https://jackoin73.github.io/conchons-pirates/`.
2. « Package for stores » → **Android** → « Generate Package ».
3. Package ID : `io.github.jackoin73.cochonspirates`. Display mode : Fullscreen. Orientation : Landscape.
4. Télécharge le zip : il contient le `.aab`, la **clé de signature** (`signing.keystore` + mots de passe) et un `assetlinks.json`.
5. **Garde la clé et ses mots de passe précieusement** (hors du dépôt GitHub) : sans elle tu ne pourras plus mettre à jour l'appli.

**Option ligne de commande : Bubblewrap** (nécessaire pour être sûr que Play Billing est activé)
```bash
npm i -g @bubblewrap/cli
cd android
bubblewrap init --manifest https://jackoin73.github.io/conchons-pirates/manifest.json
# accepte les valeurs, puis vérifie que twa-manifest.json contient bien
#   "features": { "playBilling": { "enabled": true } }
bubblewrap build
```
Le fichier `app-release-bundle.aab` est celui à envoyer sur Play.

## 4. Supprimer la barre d'adresse (Digital Asset Links)

Pour que l'appli s'affiche sans barre de navigateur, Android doit trouver `https://jackoin73.github.io/.well-known/assetlinks.json` **à la racine du domaine**.
1. Crée un dépôt GitHub **public** nommé exactement `jackoin73.github.io`.
2. Ajoute-y un fichier vide `.nojekyll` et le fichier `.well-known/assetlinks.json` fourni par PWABuilder/Bubblewrap.
3. Après le premier envoi sur Play, va dans Play Console → Intégrité de l'appli → **Signature d'application** et copie l'empreinte SHA-256 de la « clé de signature d'application ». Ajoute-la dans `assetlinks.json` (dans `sha256_cert_fingerprints`, à côté de celle de ta clé d'importation).

## 5. Créer les produits intégrés (perles)

Play Console → ton appli → Monétiser → Produits → **Produits intégrés**. Crée ces 4 produits, avec exactement ces ID :

| ID produit | Nom | Prix conseillé |
|---|---|---|
| `perles_100` | Bourse de perles (100 perles) | 0,99 € |
| `perles_550` | Coffret de perles (550 perles) | 4,99 € |
| `perles_1200` | Trésor de perles (1 200 perles) | 9,99 € |
| `coffre_capitaine` | Coffre du Capitaine (500 perles + 5 000 doublons) | 2,99 € |

Le jeu lit les vrais prix depuis Google Play et valide chaque achat (« consume ») tout de suite, comme Google l'exige.

Les perles achètent les objets premium de la boutique (Navire Fantôme, Licorne de Guerre, Cochon disco, Cochicorne, Océan de Rhum, Lagune Toxique). Tout le reste s'achète avec les doublons gagnés en jouant, et les succès donnent aussi des perles : un joueur qui ne paie pas peut tout débloquer, juste plus lentement.

Limite à connaître : sans serveur, la progression et les achats sont enregistrés seulement sur le téléphone. Si le joueur efface les données de l'appli, il perd ses perles. Pour aller plus loin il faudra un petit serveur (vérification des achats + sauvegarde en ligne).

## 6. Fiche Play Store

- **Classification du contenu** (questionnaire IARC) : réponds honnêtement. Violence avec sang, alcool, cannabis → attends-toi à **PEGI 16 ou 18**. Public cible : 18 ans et plus.
- ⚠️ Google peut refuser une appli qui « encourage » la consommation de drogue. Le mode joint est humoristique et a des contreparties en jeu, mais si l'appli est refusée pour ça, renomme ce mode (par exemple « herbe de Tortuga » ou « champignons du Kraken ») ou désactive-le dans la version Play.
- Politique de confidentialité : `https://jackoin73.github.io/conchons-pirates/privacy.html`
- Visuels : icône 512×512 (`icon-512.png`), bannière 1024×500, au moins 2 captures d'écran en paysage.
- Catégorie : Jeux → Arcade.
- Achats intégrés : Oui. Publicités : Non.

## 7. Tester puis publier

1. Test → **Test fermé** → crée une piste, ajoute 12 testeurs, envoie le `.aab`.
2. Ajoute aussi ton adresse dans Configuration → **Test des licences** pour tester les achats sans payer.
3. Après 14 jours avec 12 testeurs, demande l'accès à la production depuis le tableau de bord, puis publie.
