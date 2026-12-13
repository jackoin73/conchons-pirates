#!/bin/sh
# Régénère la liste des jeux (commun/games.js, tableau du README) et recopie commun/*.js dans chaque jeu.
# Inutile dans une PR de jeu : GitHub le fait tout seul après chaque fusion sur main.
#   sh outils/synchro.sh
set -e
cd "$(dirname "$0")/.."
node outils/genere.js
