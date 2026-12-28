#!/bin/sh
# Construit les zips à envoyer aux portails (fichiers du jeu + SDK du portail)
#   sh tools/build.sh <dossier>
set -e
cd "$(dirname "$0")/.."
OUT=${1:-dist}; mkdir -p "$OUT"
for P in crazygames poki; do
  T=$(mktemp -d)
  cp -r style.css mamie.css portal.js games.js game.js fonts "$T/"
  if [ $P = crazygames ]; then TAG='<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'; else TAG='<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>'; fi
  sed -e "/<!--WEB-->/d" -e "s#<!--SDK-->#$TAG#" index.html > "$T/index.html"
  rm -f "$OUT/mamie-turbo-$P.zip"; (cd "$T" && zip -q -9 -r - index.html style.css mamie.css portal.js games.js game.js fonts) > "$OUT/mamie-turbo-$P.zip"
  rm -rf "$T"; echo "OK : $OUT/mamie-turbo-$P.zip"
done
