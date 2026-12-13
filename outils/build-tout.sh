#!/bin/sh
# Construit les zips de TOUS les jeux pour les portails, dans dist/<jeu>/.
#   sh outils/build-tout.sh
#   SERVER=wss://cochon-royale.onrender.com/ws sh outils/build-tout.sh   (serveur de Cochon Royale)
#   GD_GAME_ID=... est transmis aux jeux qui gèrent GameDistribution.
# Aucune liste à tenir à jour : tout dossier qui a un jeu.json et un tools/build.sh est construit.
# "build": "plateformes" dans jeu.json = le script prend la plateforme en argument (build.sh <plateforme> <dossier>),
# sinon il fait tous les portails d'un coup (build.sh <dossier>).
set -e
cd "$(dirname "$0")/.."
OUT="$(pwd)/dist"
node outils/genere.js >/dev/null
for F in */jeu.json; do
  J=$(dirname "$F")
  [ -f "$J/tools/build.sh" ] || continue
  if grep -q '"build": *"plateformes"' "$F"; then
    for P in crazygames poki gd itch; do sh "$J/tools/build.sh" "$P" "$OUT/$J"; done
  else
    sh "$J/tools/build.sh" "$OUT/$J"
  fi
done
echo "Tous les zips sont dans $OUT"
