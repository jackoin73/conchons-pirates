#!/bin/sh
# Crée un nouveau jeu basé sur le moteur commun (commun/cochon-arcade.js).
#   sh outils/nouveau-jeu-arcade.sh <dossier> "<Titre>" "<description courte>"
# Il reste à écrire <dossier>/game.js (Arcade.create({...})), son README.md et à compléter <dossier>/jeu.json.
set -e
cd "$(dirname "$0")/.."
D=$1; [ -n "$D" ] || { echo "usage : $0 <dossier> <titre> <description>"; exit 1; }
[ -e "$D" ] && { echo "$D existe déjà"; exit 1; }
mkdir -p "$D"
sed -e "s#__TITRE__#$2#" -e "s#__DESC__#$3#" outils/modele-arcade/index.html > "$D/index.html"
cat > "$D/jeu.json" <<JSON
{
  "id": "$D",
  "icon": "🐷",
  "name": { "fr": "$2", "en": "$2" },
  "desc": { "fr": "$3", "en": "$3" },
  "genre": "$3",
  "cat": "adresse",
  "record": { "cle": "${D}_save", "unite": "" }
}
JSON
echo "Créé : $D/ (écris maintenant $D/game.js, et complète $D/jeu.json : icône, rubrique, nom et description en anglais)"
