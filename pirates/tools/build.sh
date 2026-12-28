#!/bin/sh
# Construit le zip d'un portail : sh tools/build.sh crazygames|poki|gd|itch [dossier_de_sortie]
#   gd : mettre l'identifiant GameDistribution dans GD_GAME_ID (ex. GD_GAME_ID=abc123 sh tools/build.sh gd)
set -e
cd "$(dirname "$0")/.."
P=${1:?plateforme : crazygames, poki, gd ou itch}
OUT=${2:-dist}
TMP=$(mktemp -d)
cp style.css i18n.js portal.js meta.js gab.js game.js manifest.json icon.svg icon-192.png icon-512.png "$TMP/"
CG='<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js" async></script>'
case "$P" in
  crazygames) TAG="<script>window.CP_PLATFORM='crazygames'</script>$CG" ;;
  poki) TAG="<script>window.CP_PLATFORM='poki'</script><script src=\"https://game-cdn.poki.com/scripts/v2/poki-sdk.js\"></script>" ;;
  gd) TAG="<script>window.CP_PLATFORM='gd';window.GD_OPTIONS={gameId:'${GD_GAME_ID:-METS_TON_GAME_ID_ICI}',onEvent:function(e){window.__gdEvent&&window.__gdEvent(e)}}</script><script src=\"https://html5.api.gamedistribution.com/main.min.js\"></script>" ;;
  itch) TAG="<script>window.CP_PLATFORM='itch'</script>" ;;
  *) echo "plateforme inconnue : $P"; exit 1 ;;
esac
# portails à pub : version tout public seulement, le mode GAB n'est pas dans le zip (voir STRICT dans portal.js)
STRICT=1
if [ "$P" = itch ]; then STRICT=0; fi
if [ $STRICT = 1 ]; then rm "$TMP/gab.js"; fi
python3 - "$TMP/index.html" "$TAG" "$STRICT" <<'PY'
import sys
out, tag, strict = sys.argv[1:]
s = open('index.html').read()
assert '<!--SDK-->' in s
s = ''.join(l for l in s.splitlines(True) if not l.startswith('<!--WEB-->'))  # balises de partage : version web seulement
s = s.replace('<!--SDK-->', tag)
if strict == '1':
    gab = '<script src="gab.js"></script>\n'
    assert gab in s
    s = s.replace(gab, '')
open(out, 'w').write(s)
PY
mkdir -p "$OUT"
ZIP="$(cd "$OUT" && pwd)/cochons-pirates-$P.zip"
rm -f "$ZIP"
(cd "$TMP" && zip -q -9 "$ZIP" *)
rm -rf "$TMP"
echo "OK : $ZIP ($(du -h "$ZIP" | cut -f1))"
