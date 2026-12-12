# Comptoirs

Petit jeu de draft de cartes et de majorités sur un archipel, jouable dans le navigateur contre une ou deux IA.

- Jeu : `index.html`, autonome (seules les polices viennent de Google Fonts). On l'ouvre directement dans un navigateur.
- Version en ligne (privée) : https://claude.ai/artifact/QLgKqqyThBijeL2ViT2Akk
- Les règles sont affichées sous le plateau.

## IA

- **Facile** : gloutonne (meilleure position juste après son coup), avec beaucoup de bruit.
- **Moyenne** : gloutonne, sans bruit.
- **Forte** : garde les 7 meilleurs coups selon l'évaluation, puis simule des fins de partie
  (la pioche cachée est remélangée, chaque joueur joue glouton avec un peu de bruit)
  pendant environ 0,7 s, et choisit le meilleur écart final moyen.

## Auto-jeu

`tools/selfplay.js` extrait la logique du jeu depuis `index.html` et fait jouer deux niveaux d'IA l'un contre l'autre, à 2 joueurs, en alternant le premier joueur.

```bash
node tools/selfplay.js index.html forte moyenne 40
```

Mesure du 12/12/2026 : forte bat moyenne 38 fois sur 40, avec 7,7 points d'écart moyen
(budget de simulation réduit à 150 ms par décision dans l'outil).
