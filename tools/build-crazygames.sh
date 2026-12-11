#!/bin/sh
# Construit le zip à envoyer sur developer.crazygames.com (fichiers du jeu uniquement)
set -e
cd "$(dirname "$0")/.."
OUT=${1:-cochons-pirates-crazygames.zip}
rm -f "$OUT"
zip -q -9 "$OUT" index.html style.css portal.js meta.js gab.js game.js manifest.json icon.svg icon-192.png icon-512.png
echo "OK : $OUT ($(du -h "$OUT" | cut -f1))"
