# Gagner de l'argent avec Pirate Pigs : portails et dons

Un seul code, un zip par plateforme : `sh tools/build.sh crazygames|poki|gd|itch`. Chaque zip charge le bon SDK de pub. Sur CrazyGames, Poki et GameDistribution, le jeu est toujours en version tout public (sur itch.io, le code `DEJANTE` réactive le reste) et en anglais, ou en français si le navigateur est en français.

Les zips sont dans le dossier du projet `portails/` (et `crazygames/` pour CrazyGames). Les images et vidéos de `crazygames/` servent aussi pour les autres portails.

## Comptes à créer (à faire par Raf)

| Plateforme | Où | Ce que ça rapporte |
|---|---|---|
| CrazyGames | [developer.crazygames.com](https://developer.crazygames.com) | partage des revenus pub, voir [CRAZYGAMES.md](CRAZYGAMES.md) |
| Poki | [developers.poki.com](https://developers.poki.com) | partage des revenus pub, gros trafic, mais Poki choisit ses jeux |
| GameDistribution | [gamedistribution.com](https://gamedistribution.com) (compte développeur) | pubs sur des centaines de sites qui reprennent le jeu |
| itch.io | [itch.io](https://itch.io) | prix libre et dons, pas de pubs |
| Ko-fi | [ko-fi.com](https://ko-fi.com) | dons directs depuis la version GitHub |

Pour toucher l'argent, chaque plateforme demande un moyen de paiement (PayPal ou banque) et souvent un formulaire fiscal. Si tu as moins de 18 ans, un parent doit ouvrir les comptes et recevoir les paiements.

**Attention à l'exclusivité.** Poki, et CrazyGames pour certaines offres, peuvent demander que le jeu ne soit que chez eux. Lis leurs conditions avant de publier partout. Ordre conseillé : CrazyGames et la candidature Poki d'abord, puis GameDistribution et itch.io si rien ne l'interdit.

## Poki

- Zip : `portails/cochons-pirates-poki.zip`. Il contient le SDK Poki, avec `gameplayStart` / `gameplayStop`, une pub entre deux parties (`commercialBreak`) et des pubs récompensées (`rewardedBreak`) : continuer, doubler le butin, doubler le coffre.
- Étapes : créer le compte, envoyer le zip dans le **Poki Inspector**, tester, puis demander une revue (« review request »). Contact : developersupport@poki.com ou leur Discord.

## GameDistribution

- Crée le jeu sur ton tableau de bord GameDistribution : il te donne un **Game ID**.
- Reconstruis le zip avec cet identifiant : `GD_GAME_ID=ton_id sh tools/build.sh gd` (ou donne-moi l'identifiant et je le fais).
- Envoie le zip avec les images et la description de [CRAZYGAMES.md](CRAZYGAMES.md). GameDistribution diffuse ensuite le jeu sur les sites partenaires et partage les revenus pub.

## itch.io

- Zip : `portails/cochons-pirates-itch.zip`. Crée un projet de type **HTML**, coche « This file will be played in the browser », taille 960×540 avec le bouton plein écran, et coche « Mobile friendly ».
- Mets le prix en **« No payment required »** avec dons proposés (par ex. 2 $ suggérés). itch.io garde 10 % par défaut, réglable.
- Pas de pubs ici : ça rapporte surtout via les dons, mais ça donne une vitrine au jeu.

## Dons sur la version GitHub

Un bouton « ❤️ Soutenir le jeu » est prêt dans le menu. Il reste caché tant qu'aucun lien n'est configuré et n'apparaît jamais sur les portails (ils interdisent les liens externes). Pour l'activer : crée ta page Ko-fi, puis mets son adresse dans `DONATE_URL` en haut de `portal.js` (ou envoie-la-moi).

## Pour aller plus loin

- **Pubs** : les gains viennent surtout du nombre de joueurs et du temps de jeu. Le tutoriel, l'objectif « prochain objet à débloquer » et les pubs récompensées sont là pour ça.
- **Achats intégrés** : CrazyGames les ouvre sur invitation (via Xsolla). À voir quand le jeu aura des joueurs.
- **Google Play** : possible plus tard avec une appli qui enveloppe le site, mais c'est un compte payant (25 $) et du travail en plus. Mis de côté pour l'instant.
