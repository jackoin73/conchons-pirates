#!/bin/sh
# Construit les zips à envoyer aux portails (fichiers du jeu + SDK du portail).
#   sh tools/build.sh [dossier de sortie]
set -e
cd "$(dirname "$0")/.."
NAME=$(basename "$(pwd)")
OUT=${1:-dist}; mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)
FILES="portal.js games.js cochon-arcade.js game.js fonts"
for P in crazygames poki gd itch; do
  T=$(mktemp -d)
  cp -r $FILES "$T/"
  case $P in
    crazygames) TAG='<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>' ;;
    poki) TAG='<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>' ;;
    *) TAG='' ;;
  esac
  sed -e "/<!--WEB-->/d" -e "s#<!--SDK-->#$TAG#" index.html > "$T/index.html"
  rm -f "$OUT/$NAME-$P.zip"; (cd "$T" && zip -q -9 -r - index.html $FILES) > "$OUT/$NAME-$P.zip"
  rm -rf "$T"; echo "OK : $OUT/$NAME-$P.zip"
done
