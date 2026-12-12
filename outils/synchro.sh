#!/bin/sh
# Recopie les fichiers communs (commun/) dans chaque jeu qui les utilise.
# À lancer après avoir modifié commun/games.js (liste « Autres jeux de cochons »).
#   sh outils/synchro.sh
set -e
cd "$(dirname "$0")/.."
for f in commun/*.js; do
  n=$(basename "$f")
  for d in */; do
    d=${d%/}
    [ "$d" = commun ] && continue
    for t in "$d/$n" "$d/public/$n"; do
      if [ -f "$t" ] && ! cmp -s "$f" "$t"; then cp "$f" "$t"; echo "mis à jour : $t"; fi
    done
  done
done
echo "OK"
