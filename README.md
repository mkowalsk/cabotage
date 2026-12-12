# Cabotage

Petit jeu de draft de cartes et de majorités sur un archipel, jouable dans le navigateur :
seul contre une ou deux IA, ou à deux ou trois sur le même écran, avec ou sans IA.

- Jouer en ligne : https://mkowalsk.github.io/cabotage/
- Jeu : `index.html`, autonome (seules les polices viennent de Google Fonts). On l'ouvre directement dans un navigateur.
- Les règles sont affichées sous le plateau.

## Licence

© 2026 Matthieu Kowalski, tous droits réservés. Aucune réutilisation, modification ni redistribution
sans accord écrit préalable : voir [LICENSE](LICENSE).

## IA

- **Facile** : gloutonne (meilleure position juste après son coup), avec beaucoup de bruit.
- **Moyenne** : gloutonne, sans bruit.
- **Forte** : garde les 7 meilleurs coups selon l'évaluation, puis simule des fins de partie
  (la pioche cachée est remélangée, chaque joueur joue glouton avec un peu de bruit)
  pendant environ 0,7 s, et choisit le meilleur écart final moyen.
