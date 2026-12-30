# Cabotage

Petit jeu de commerce et de majorités sur un archipel (chacun joue ses cartes, visibles de tous,
ou paie un adversaire pour jouer les siennes), jouable dans le navigateur :
seul contre une à trois IA, ou de deux à quatre sur le même écran, avec ou sans IA.

- Jouer en ligne : https://mkowalsk.github.io/cabotage/
- Jeu : `index.html`, autonome (seules les polices viennent de Google Fonts). On l'ouvre directement dans un navigateur.
- Les règles sont affichées sous le plateau.
- Plusieurs cartes de l'archipel, au choix dans les réglages ; elles sont décrites dans `MAPS` (index.html).
  Une carte peut ajouter des cartes au paquet de base (extension), jamais en retirer.

## Outils de mesure

Sous Node, sur la logique du jeu extraite d'`index.html` (variables `MAP`, `ROUNDS`, `SEED`, voir l'en-tête de chaque fichier) :

- `tools/seats.js` : avantage de place entre IA identiques ;
- `tools/selfplay.js` : deux niveaux d'IA l'un contre l'autre ;
- `tools/maps.js` : géométrie des cartes (`check`) et statistiques détaillées par partie, pour comparer les cartes.

## Licence

© 2026 Matthieu Kowalski, tous droits réservés. Aucune réutilisation, modification ni redistribution
sans accord écrit préalable : voir [LICENSE](LICENSE).

## IA

- **Facile** : gloutonne (meilleure position juste après son coup), avec beaucoup de bruit.
- **Moyenne** : gloutonne, sans bruit.
- **Forte** : garde les 7 meilleurs coups selon l'évaluation, puis simule des fins de partie
  (la pioche cachée est remélangée, chaque joueur joue glouton avec un peu de bruit)
  pendant environ 0,7 s, et choisit le meilleur écart final moyen.
