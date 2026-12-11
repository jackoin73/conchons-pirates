# 🐷 Cochons Pirates

Jeu web arcade pour téléphone : des bateaux pirates se font la guerre à coups de **cochons volants**.
Sang, débris, requins affamés… et du **rhum** qui te fait voir double.

## Jouer

Ouvre le lien GitHub Pages du dépôt sur ton téléphone (de préférence en mode paysage).
Sur iPhone/Android : « Ajouter à l'écran d'accueil » pour le lancer en plein écran comme une vraie appli.

## Commandes

| Mobile | Clavier | Action |
|---|---|---|
| Glisser à gauche de l'écran | ZQSD / flèches | Diriger le navire |
| **FEU** (maintenir) | Espace | Bordée de cochons du côté de l'ennemi |
| **🍾** | R | Boire du rhum (répare, + dégâts, + cadence… mais vision trouble et virages difficiles) |
| **🌿** | F | Fumer un joint (temps ralenti, réparation lente… mais rechargement lent et hallucinations) |
| **II** | P / Échap | Pause |

## Mécaniques

- **Bordées latérales** : les cochons partent sur les flancs, il faut se placer de côté. Le bouton FEU tire automatiquement du côté où se trouve l'ennemi.
- **Rhum** : chaque gorgée répare 25 % de la coque et augmente l'ivresse. Ivre, tes cochons font plus mal et tu recharges plus vite, mais l'écran tangue, tu vois double et la barre ne répond plus droit. Trop bu → tu vomis par-dessus bord et ton navire est sonné.
- **Mode bourré permanent** (option du menu) : toute la partie en vision d'ivrogne.
- **Joint** : le temps ralentit, la coque se répare doucement, couleurs psychédéliques, traînées et hallucinations (poissons et cochons arc-en-ciel). En contrepartie : rechargement plus lent et barre qui répond en retard. Trop fumer = bad trip, le capitaine s'endort. Option **Mode planant permanent**.
- **Boss** : tous les 5 vagues (Le Jambon Noir, le Kraken et ses tentacules, le Hollandais Volant qui se téléporte, Mamie Truie qui largue des cochons-bombes), et parfois en surprise.
- **Trésors** : un X doré apparaît sur la carte ; ralentis dessus pour remonter le coffre (doublons, perles, rhum). Des coffres flottent aussi parfois.
- **Boutique** : 6 navires, 6 cochons et 5 cartes (Mer Glacée qui glisse, Mer de Sang pleine de requins, Océan de Rhum, Lagune Toxique…), payés en doublons gagnés en jouant ou en perles noires (achats Google Play dans l'appli Android).
- **26 succès** avec récompenses en doublons et perles.
- **Éperonnage** : fonce de face dans un navire pour l'éventrer.
- **Requins** : attirés par les pirates à l'eau. Chaque ennemi dévoré rapporte des points.
- **Cochons repêchés** : passe sur les cochons qui barbotent pour gagner parfois une bordée dorée.
- **Ennemis** : sloops rapides, bricks, galions blindés, brûlots kamikazes en feu, et tous les 5 vagues le boss **Le Jambon Noir**.
- **Améliorations** entre les vagues : plus de cochons, bacon flambé (incendie), cochons à la poudre (explosifs), éperon en acier, foie de pirate, grappin magnétique…
- **Objets flottants** : 🍾 rhum, 🐖 caisse de cochons dorés (explosifs), 🔨 réparation.
- **Combo** : enchaîne les navires coulés pour multiplier les points. Record sauvegardé sur le téléphone.
- Option **Gore** désactivable.

## Google Play

Voir [GOOGLE_PLAY.md](GOOGLE_PLAY.md).

## Technique

HTML5 Canvas + JavaScript pur, aucun fichier externe ni dépendance : les sons sont synthétisés avec la Web Audio API. Fonctionne hors-ligne une fois chargé (service worker) et s'installe comme une appli (manifest PWA).
