#!/bin/sh
# Construit les zips à envoyer aux portails : sh tools/build.sh [dossier] → itch (sans SDK), crazygames, poki
set -e
cd "$(dirname "$0")/.."
N=apero; F="style.css apero.css portal.js games.js game.js fonts"
OUT=${1:-dist}; mkdir -p "$OUT"
for P in itch crazygames poki; do
  T=$(mktemp -d); cp -r $F "$T/"
  case $P in
    crazygames) TAG='<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>';;
    poki) TAG='<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>';;
    *) TAG='';;
  esac
  sed -e "/<!--WEB-->/d" -e "s#<!--SDK-->#$TAG#" index.html > "$T/index.html"
  rm -f "$OUT/$N-$P.zip"; (cd "$T" && zip -q -9 -r - index.html $F) > "$OUT/$N-$P.zip"
  rm -rf "$T"; echo "OK : $OUT/$N-$P.zip"
done
