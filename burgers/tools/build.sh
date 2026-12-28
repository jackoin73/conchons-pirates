#!/bin/sh
# Construit les zips à envoyer aux portails (fichiers du jeu + SDK du portail)
set -e
cd "$(dirname "$0")/.."
OUT=${1:-dist}; mkdir -p "$OUT"
for P in crazygames poki; do
  T=$(mktemp -d)
  cp -r style.css burgers.css portal.js games.js game.js fonts "$T/"
  if [ $P = crazygames ]; then TAG='<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'; else TAG='<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>'; fi
  sed -e "/<!--WEB-->/d" -e "s#<!--SDK-->#$TAG#" index.html > "$T/index.html"
  rm -f "$OUT/tour-de-burgers-$P.zip"; (cd "$T" && zip -q -9 -r - index.html style.css burgers.css portal.js games.js game.js fonts) > "$OUT/tour-de-burgers-$P.zip"
  rm -rf "$T"; echo "OK : $OUT/tour-de-burgers-$P.zip"
done
