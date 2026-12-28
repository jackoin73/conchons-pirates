#!/bin/sh
# Construit les zips à envoyer aux portails (fichiers du jeu + SDK du portail).
#   sh tools/build.sh [dossier_de_sortie]   (par défaut : dist/ dans le dossier du jeu)
# Même script pour tous les jeux loufoques : le nom du zip vient du nom du dossier.
set -e
cd "$(dirname "$0")/.."
N=$(basename "$(pwd)")
OUT=${1:-dist}; mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)
FILES="index.html portal.js games.js loufoque-kit.js game.js fonts"
for P in crazygames poki; do
  T=$(mktemp -d)
  cp -r portal.js games.js loufoque-kit.js game.js fonts "$T/"
  if [ $P = crazygames ]; then TAG='<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'; else TAG='<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>'; fi
  sed -e "/<!--WEB-->/d" -e "s#<!--SDK-->#$TAG#" index.html > "$T/index.html"
  rm -f "$OUT/$N-$P.zip"; (cd "$T" && zip -q -9 -r - $FILES) > "$OUT/$N-$P.zip"
  rm -rf "$T"; echo "OK : $OUT/$N-$P.zip"
done
