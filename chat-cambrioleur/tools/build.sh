#!/bin/sh
# Construit les zips à envoyer aux portails : tous les fichiers du jeu (sauf tools/ et README) + le SDK du portail.
#   sh tools/build.sh [dossier de sortie]
set -e
cd "$(dirname "$0")/.."
NAME=$(basename "$(pwd)")
OUT=${1:-dist}; mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)
for P in crazygames poki; do
  T=$(mktemp -d)
  for f in *; do case "$f" in tools|README.md|index.html) ;; *) cp -r "$f" "$T/" ;; esac; done
  if [ $P = crazygames ]; then TAG='<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'; else TAG='<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>'; fi
  sed -e "/<!--WEB-->/d" -e "s#<!--SDK-->#$TAG#" index.html > "$T/index.html"
  rm -f "$OUT/$NAME-$P.zip"; (cd "$T" && zip -q -9 -r - .) > "$OUT/$NAME-$P.zip"
  rm -rf "$T"; echo "OK : $OUT/$NAME-$P.zip"
done
