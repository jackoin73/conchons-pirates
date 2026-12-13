# 🧙 Invasion de Gnomes (EN : Gnome Invasion)

Jouer : https://jackoin73.github.io/conchons-pirates/gnomes/

Un « survivor » d'arène de 5 minutes. On déplace un cochon jardinier en glissant le doigt n'importe où sur l'écran (joystick virtuel ; au clavier : flèches, ZQSD ou WASD). Il n'y a pas de bouton de tir : les armes tirent toutes seules sur des hordes de nains de jardin en céramique, qui éclatent en morceaux et perdent leur chapeau. Les gnomes lâchent des graines (expérience). À chaque niveau, on choisit 1 amélioration parmi 3. Si on tient 5 minutes, le jardin est sauvé.

## Le contenu

- **7 armes**, chacune sur 5 niveaux, le 5e étant une **évolution** plus folle : lance-radis (→ mitrailleuse à radis), tondeuse orbitale (→ tondeuse infernale), flaque de purin (→ fosse septique qui ralentit), pots de fleurs qui tombent du ciel (→ pluie de jardinières), abeilles tueuses (→ essaim de la mort), cochons volants kamikazes (→ escadron de l'apocalypse), râteau boomerang (→ râteaux tornades). 6 armes au maximum par partie.
- **8 bonus** : bottes (vitesse), engrais (dégâts), gants (recharge), arrosoir (taille des attaques), aimant à graines, potager (PV max), tomates (régénération), trèfle (critiques).
- **Ennemis** : gnome de base, flamant rose (rapide, charge en ruée), gnome costaud, gnome lanceur de chapeaux pointus (à distance), gnome à dynamite (explose, et blesse aussi les autres gnomes).
- **Événements** : hordes, encerclements, ruées de flamants, « dernière minute ».
- **3 boss** (1:30, 3:00, 4:30) : le Roi Gnome, Gnomezilla, le Grand Gnome Doré. Ils foncent sur le joueur (cercle rouge = attention) et invoquent des gnomes. Ils lâchent un coffre de 2 ou 3 améliorations gratuites.
- **Objets au sol** : tarte aux pommes (soin), aimant (ramasse toutes les graines), frappe de cochons (tous les gnomes à l'écran explosent), champignon magique (8 s de dégâts x2, couleurs qui tournent), pièces.
- **Entre les parties** : 7 améliorations permanentes (vie, force, vitesse, aimant, croissance, dés de relance, salopette blindée) et 5 héros à débloquer, chacun avec son arme de départ : Gaston le jardinier (radis), Mamie Rose (abeilles), Bob le tondeur (tondeuse), Capitaine Groin (cochons volants), Ninja Jambon (râteau).
- Français et anglais (langue du navigateur, bouton FR/EN). Pause automatique quand on quitte l'onglet.

Équilibrage testé avec un robot qui fuit les gnomes : en choisissant au hasard, il meurt vers 2:30 à 3:40 sans améliorations permanentes ; en se concentrant sur ses armes, il peut gagner. Les premières parties sont donc perdues, puis les améliorations permanentes font la différence.

## Ce qui rapporte (déjà codé)

- **Pubs récompensées**, toujours au choix du joueur :
  - « Revenir » quand on meurt (toute la vie + onde de choc), une fois par partie ;
  - « Relancer » les 3 choix d'un niveau, une fois par partie ;
  - « Doubler les pièces » à la fin ;
  - « Doubler le cadeau du jour ».
- **Pub entre deux parties** toutes les 2 parties. Signaux gameplay start/stop (aussi pendant la pause et les choix), chargement et `happytime` (boss battu, record, victoire).
- Même `portal.js` que Cochon Canon et Rhum Runner (CrazyGames v3 et Poki v2). Sans portail, une fausse pub de 2 secondes s'affiche.
- Menu « Autres jeux de cochons » (`games.js`).

Le contenu est tout public (gnomes en céramique qui éclatent, pas de sang), donc pas de version spéciale pour les portails.

## Publier

Mêmes étapes que Cochon Canon, voir [../canon/README.md](../canon/README.md).

## Fiche du jeu (à coller)

**Titre** : Invasion de Gnomes (EN : Gnome Invasion)

**Description (EN)** : The garden gnomes have come to life and they want your vegetable patch! Drag your finger to move a pig gardener, while your weapons fire on their own: radish launcher, orbiting mower blades, a manure puddle, falling flower pots, killer bees, kamikaze flying pigs and a boomerang rake. Smash ceramic gnomes, collect seeds, and pick one crazy upgrade every level. Max a weapon to evolve it. Survive 5 minutes, three bosses and a flamingo stampede to save the garden. Unlock 5 heroes and permanent upgrades between runs.

**Description (FR)** : Les nains de jardin sont devenus vivants et ils veulent ton potager ! Glisse le doigt pour déplacer un cochon jardinier, ses armes tirent toutes seules : lance-radis, lames de tondeuse en orbite, flaque de purin, pots de fleurs qui tombent du ciel, abeilles tueuses, cochons volants kamikazes et râteau boomerang. Casse des gnomes en céramique, ramasse les graines et choisis une amélioration folle à chaque niveau. Monte une arme au maximum pour la faire évoluer. Tiens 5 minutes, trois boss et une ruée de flamants roses pour sauver le jardin. Débloque 5 héros et des améliorations permanentes entre les parties.

**Contrôles** : glisser le doigt (ou la souris) pour se déplacer ; clavier : flèches, ZQSD ou WASD ; 1/2/3 pour choisir une amélioration ; Échap ou P pour la pause.

**Catégorie** : Action / Survie (« survivors-like »), Casual.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | la page du jeu ; `<!--SDK-->` est remplacé par le SDK du portail au moment du build |
| `game.js` | le jeu (armes, ennemis, niveaux, boutique, dessin) |
| `gnomes.css` | style propre au jeu (barre d'xp, cartes d'amélioration, boss) |
| `style.css` | style commun des écrans (même fichier que Cochon Canon et Rhum Runner) |
| `portal.js` | pubs et SDK CrazyGames v3 / Poki v2 ; fausse pub de 2 s sans portail |
| `games.js` | menu « Autres jeux de cochons ». **Ne pas modifier ici** : copie de `../commun/games.js` |
| `tools/build.sh` | zips pour les portails |
| `tools/covers.js` | les 3 couvertures |

Pour tester ou régler : `window.__game` expose l'état (`G`), `step(dt)`, `options()`, `choose(o)`, `spawnBoss(i)`.

## Refaire les fichiers des portails

Depuis ce dossier, avec un serveur local sur le port 8099 (`npx http-server -p 8099`) :

- `sh tools/build.sh <dossier>` : zips CrazyGames et Poki ;
- `node tools/covers.js <dossier>` : les 3 couvertures.
