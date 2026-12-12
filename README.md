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
node tools/selfplay.js index.html forte moyenne 40            # sans péage
node tools/selfplay.js index.html forte forte 80 full 100     # péage complet, 100 ms par décision
```

Variantes de péage dans le code (`s.toll`) : `off`, `full` (tout le prix), `half` (moitié arrondie au-dessus), `cap` (1 pièce au plus). L'interface ne propose que `full` et `off`.

Mesure du 12/12/2026 : forte bat moyenne 38 fois sur 40, avec 7,7 points d'écart moyen
(budget de simulation réduit à 150 ms par décision dans l'outil).

## Péage : mesures du 12/12/2026

IA forte contre IA forte, 80 parties par variante, 100 ms par décision.

| Péage | Pièces transférées / partie | Meneur à mi-partie gagne | Écart final absolu | 1er joueur gagne |
|---|---|---|---|---|
| sans | 0 | 54 % | 3,9 | 30 % |
| complet | 14,7 (dont 4,4 achats à soi) | 66 % | 4,8 | 31 % |
| moitié | 9,4 | 68 % | 4,1 | 29 % |
| plafonné à 1 | 7,9 | 74 % | 4,1 | 34 % |

- Le péage rend la première moitié de partie plus décisive (54 % → 66-74 %) sans creuser franchement les écarts finaux : effet boule de neige modéré. Les trois dosages ne se distinguent pas à cet effectif (écart-type ≈ 6 points).
- Avantage au second joueur (~70 % de victoires) dans toutes les variantes, péage ou non : défaut de la règle de base, probablement lié au dernier coup sans réponse. À corriger.
- Avec péage complet, forte bat moyenne 32 fois sur 40.
