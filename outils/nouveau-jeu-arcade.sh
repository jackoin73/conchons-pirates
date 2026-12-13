#!/bin/sh
# Crée un nouveau jeu basé sur le moteur commun (commun/cochon-arcade.js).
#   sh outils/nouveau-jeu-arcade.sh <dossier> "<Titre>" "<description courte>"
# Il reste à écrire <dossier>/game.js (Arcade.create({...})), son README.md et sa ligne dans commun/games.js.
set -e
cd "$(dirname "$0")/.."
D=$1; [ -n "$D" ] || { echo "usage : $0 <dossier> <titre> <description>"; exit 1; }
[ -e "$D" ] && { echo "$D existe déjà"; exit 1; }
mkdir -p "$D/tools"
sed -e "s#__TITRE__#$2#" -e "s#__DESC__#$3#" outils/modele-arcade/index.html > "$D/index.html"
cp outils/modele-arcade/tools/build.sh "$D/tools/"
cp commun/cochon-arcade.js commun/games.js "$D/"
cp canon/portal.js "$D/"
echo "Créé : $D/ (écris maintenant $D/game.js)"
