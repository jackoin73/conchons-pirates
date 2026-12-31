# Mettre Cochon Royale en ligne

Le jeu a besoin d'un petit serveur qui tourne en permanence pour faire jouer les gens ensemble. Deux options, à faire par Raf (ce sont tes comptes) :

## Option 1 : Render, gratuit (pour commencer)

Gratuit et sans carte bancaire. Le serveur s'endort après 15 minutes sans joueur et met environ 1 minute à se réveiller ; pendant ce temps, le jeu fait jouer contre des bots, donc personne ne voit d'erreur.

1. Va sur https://render.com et crée un compte avec **« Sign in with GitHub »**.
2. Clique **New +**, puis **Blueprint**.
3. Choisis le dépôt **conchons-pirates** (autorise Render à le voir si on te le demande).
4. Render lit le fichier `render.yaml` et propose le service **cochon-royale** en plan **Free** : clique **Apply**.
5. Attends que le statut passe à **Live** (2-3 minutes). L'adresse ressemble à `https://cochon-royale.onrender.com` (ou avec quelques lettres en plus si le nom est pris).
6. Ouvre cette adresse sur ton téléphone : le jeu est en ligne, et tes copains peuvent te rejoindre.
7. Envoie cette adresse dans le fil : je mets à jour `public/config.js` pour que le jeu se connecte à ton serveur.

Limites du gratuit : 750 heures par mois et 5 Go de trafic, soit environ 300 heures de jeu au total. Largement assez pour jouer entre copains.

## Option 2 : Fly.io, environ 2 à 4 € par mois

Toujours rapide, serveur à Paris, il faut une carte bancaire. Fly.io donne 5 $ d'utilisation par mois avec une carte, ce qui couvre une petite machine.

1. Crée un compte sur https://fly.io et ajoute une carte.
2. Installe l'outil `flyctl` (https://fly.io/docs/flyctl/install/).
3. Dans le dossier `royale` du dépôt : `fly launch --copy-config --now` (garde le nom proposé ou choisis-en un autre).
4. L'adresse sera `https://<nom>.fly.dev`.

Pour éviter les mauvaises surprises : mets une alerte de facturation dans le tableau de bord Fly.io.

