# Boutiques autres que CrazyGames et Poki

Règles vérifiées le 28/12/2026. Revérifier avant un envoi : elles changent.

| Site | Part du studio | Retrait minimum | Exclusivité |
|---|---|---|---|
| itch.io | prix de vente moins 10 % (réglable) et frais de paiement | 5 $ | non |
| GameMonetize | 45 % des pubs | 30 $, payé sous 25 jours après la fin du mois | non |
| Y8 | 50 % des pubs | 100 $ (PayPal) | non |
| GamePix | 50 % net | 100 € | non |
| Playgama | 50 à 90 % | 100 $ | non |
| GameDistribution | 33 % net | 50 ou 100 € (leurs pages se contredisent) | non |
| Poki | 50 à 100 % | non publié | **oui, 5 ans sur le web** |

CrazyGames ajoute 50 % aux gains d'un jeu resté exclusif sur le web pendant les 2 mois qui suivent son Full Launch : Cochon Canon, Pirate Pigs et Cochon Kart restent donc hors de ces boutiques.

## Jeux faits avec l'IA

Toujours l'annoncer. Armor Games les refuse. GamePix et Y8 les acceptent par écrit. itch.io demande de cocher la case. Newgrounds les refuse. Arkadium, Coolmath, Funox, Famobi et GameMonetize n'écrivent rien à ce sujet.

## Fabriquer les fichiers

- `node outils/boutiques.js itch` : pack hors ligne à vendre et démo jouable. Aucun SDK, les bonus « pub » sont gratuits.
- `node outils/boutiques.js gm <jeu> <gameId>` : un jeu pour GameMonetize. Le Game ID se copie sur leur site, dans « My games ». Dans leur page : Upload, « Verify Game », puis « Request activation ».
- `node outils/boutiques.js gamepix <jeu>` : un jeu pour GamePix, avec leur SDK v3. Aucun numéro à demander avant. Leur FAQ accepte les jeux faits avec l'IA.
- `node outils/boutiques.js licence <jeu>` : version sans pub ni lien, pour un acheteur de licence.

Les fichiers sortent dans `dist/`. Les dossiers des jeux ne sont pas modifiés.
