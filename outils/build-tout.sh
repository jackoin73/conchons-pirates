#!/bin/sh
# Construit les zips de TOUS les jeux pour les portails, dans dist/<jeu>/.
#   sh outils/build-tout.sh
#   SERVER=wss://cochon-royale.onrender.com/ws sh outils/build-tout.sh   (serveur de Cochon Royale)
#   GD_GAME_ID=... est transmis aux jeux qui gèrent GameDistribution.
# Un nouveau jeu : ajoute-le dans la liste ci-dessous (voir AJOUTER-UN-JEU.md).
set -e
cd "$(dirname "$0")/.."
OUT="$(pwd)/dist"
sh outils/synchro.sh >/dev/null
# Jeux dont le script prend la plateforme en argument : build.sh <plateforme> <dossier>
for J in pirates royale; do
  for P in crazygames poki gd itch; do sh "$J/tools/build.sh" "$P" "$OUT/$J"; done
done
# Jeux dont le script fait tous les portails d'un coup : build.sh <dossier>
for J in canon rhum-runner ninja-poulet soiree barman mamie abysses burgers gnomes chat-cambrioleur glouton-galactique pingouin-panique kart; do
  sh "$J/tools/build.sh" "$OUT/$J"
done
# Jeux loufoques (kit commun/loufoque-kit.js) : build.sh <dossier>
for J in prout tornade chat-spaghetti banane dragon pizza; do
  sh "$J/tools/build.sh" "$OUT/$J"
done
# Jeux du moteur commun (commun/cochon-arcade.js) : build.sh <dossier>
for J in fourchette rebonds boue armee plongeon glissade tri demenageur; do
for J in fourchette rebonds boue armee plongeon glissade gardien; do
  sh "$J/tools/build.sh" "$OUT/$J"
done
echo "Tous les zips sont dans $OUT"
