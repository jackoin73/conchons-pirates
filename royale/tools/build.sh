#!/bin/sh
# Construit le zip de Cochon Royale pour un portail.
#   SERVER=wss://cochon-royale.onrender.com/ws sh tools/build.sh crazygames|poki|gd|itch [dossier]
#   gd : GD_GAME_ID=abc123 en plus
# Sans SERVER, le zip garde l'adresse SERVER_URL de public/config.js.
# La balise du SDK prend la place de <!--SDK--> dans index.html (la version web n'a aucun SDK).
set -e
cd "$(dirname "$0")/.."
P=${1:?plateforme : crazygames, poki, gd ou itch}
OUT=${2:-dist}
TMP=$(mktemp -d)
cp public/*.js public/*.css public/*.json public/*.svg public/*.png "$TMP/"
CG='<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js" async></script>'
case "$P" in
  crazygames) TAG="<script>window.CP_PLATFORM='crazygames'</script>$CG" ;;
  poki) TAG="<script>window.CP_PLATFORM='poki'</script><script src=\"https://game-cdn.poki.com/scripts/v2/poki-sdk.js\"></script>" ;;
  gd) TAG="<script>window.CP_PLATFORM='gd';window.GD_OPTIONS={gameId:'${GD_GAME_ID:-METS_TON_GAME_ID_ICI}',onEvent:function(e){window.__gdEvent&&window.__gdEvent(e)}}</script><script src=\"https://html5.api.gamedistribution.com/main.min.js\"></script>" ;;
  itch) TAG="<script>window.CP_PLATFORM='itch'</script>" ;;
  *) echo "plateforme inconnue : $P"; exit 1 ;;
esac
python3 - "$TMP" "$TAG" "${SERVER:-}" <<'PY'
import re, sys
tmp, tag, server = sys.argv[1:]
s = open('public/index.html').read()
assert s.count('<!--SDK-->') == 1
open(tmp + '/index.html', 'w').write(s.replace('<!--SDK-->', tag))
c = open('public/config.js').read()
if server:
    c, n = re.subn(r"const SERVER_URL = '[^']*';", lambda m: "const SERVER_URL = %r;" % server, c)
    assert n == 1
open(tmp + '/config.js', 'w').write(c)
PY
mkdir -p "$OUT"
ZIP="$(cd "$OUT" && pwd)/cochon-royale-$P.zip"
rm -f "$ZIP"
(cd "$TMP" && zip -q -9 "$ZIP" *)
rm -rf "$TMP"
echo "OK : $ZIP ($(du -h "$ZIP" | cut -f1))${SERVER:+ serveur $SERVER}"
