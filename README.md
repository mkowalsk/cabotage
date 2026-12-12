# Cabotage

Anciennement « Comptoirs ».

Petit jeu de draft de cartes et de majorités sur un archipel, jouable dans le navigateur contre une ou deux IA.

- Jeu : `index.html`, autonome (seules les polices viennent de Google Fonts). On l'ouvre directement dans un navigateur.
- Version en ligne (privée) : https://claude.ai/artifact/QLgKqqyThBijeL2ViT2Akk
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
- Avantage au second joueur (~70 % de victoires) dans toutes les variantes, péage ou non : défaut de la règle de base, lié au dernier coup sans réponse. Corrigé, voir ci-dessous.
- Avec péage complet, forte bat moyenne 32 fois sur 40.

## Ordre de jeu : mesures du 12/12/2026

IA forte contre IA forte, 100 parties par ligne, 100 ms par décision. Écart-type ≈ 5 points.

| Ordre | Péage | Bonus 1er joueur | 1er joueur gagne |
|---|---|---|---|
| alterné | complet | 0 | 35 % |
| alterné | complet | +1 pièce | 44 % |
| alterné | complet | +2 pièces | 36 % |
| serpentin | complet | 0 | 51 % |
| serpentin | sans | 0 | 53 % |

Le serpentin (A B B A A B…, le premier joueur joue la dernière carte) supprime l'avantage ; les pièces en plus ne le font pas.
Le serpentin est la règle du jeu depuis cette mesure. Non mesuré à 3 joueurs.

## Ordres de jeu alternatifs : mesures du 12/12/2026

IA forte à toutes les places, péage complet sauf mention. 200 parties par ligne (300 pour « riche, table »).
Écart-type ≈ 3,5 points à 2 joueurs, ≈ 3 points à 3 joueurs.

| Ordre | 2 joueurs (A / B) | 3 joueurs (A / B / C) |
|---|---|---|
| alterné | 35 / 65 (100 parties) | 24 / 34 / 42 |
| serpentin | 51 / 49 (100 parties) | 33 / 36 / 31 |
| jeton tournant | identique au serpentin | 51 / 22 / 23 |
| le plus pauvre d'abord | 40 / 60 | 40 / 29 / 31 |
| le plus riche d'abord, égalité au jeton | 47 / 53 | 32 / 34 / 33 |
| le plus riche d'abord, égalité à l'ordre de la table | 46 / 53 | 33 / 33 / 32 |
| idem, sans péage | 50 / 47 | 33 / 34 / 27 |

À 3 joueurs, 9 cartes, le serpentin est équilibré ; 8 ou 10 cartes n'apportent rien (8 : 32 / 31 / 37 ; 10 : 27 / 39 / 33).
Le jeton tournant est très déséquilibré à 3 joueurs, cause non élucidée.

## Départage à égalité de pièces (règle « le plus riche d'abord ») : mesures du 12/12/2026

IA forte, péage complet. Le départage par le score a été écarté (trop pénible à la table).
Les deux séries « table » et « jeton » sont cumulées avec les mesures précédentes (450 et 350 parties à 2 joueurs).

| Départage | 2 joueurs : A gagne | 3 joueurs (A / B / C) | Égalités à départager / partie (2 j. / 3 j.) |
|---|---|---|---|
| ordre de la table (règle du jeu) | ≈ 45 % (450 parties) | ≈ 31 / 34 / 33 (450 parties) | 1,2 / 3,4 |
| jeton qui tourne | ≈ 45 % (350 parties) | ≈ 31 / 32 / 36 (350 parties) | 1,6 / 3,3 |
| celui qui vient de jouer passe après | 37 % (300 parties) | 33 / 36 / 30 (300 parties) | 1,3 / 3,2 |

- Hors premier coup, il n'y a qu'une à trois égalités à départager par partie : le départage pèse peu.
- « Celui qui vient de jouer passe après » est nettement moins bon à 2 joueurs.
- Avec la table ou le jeton, il reste un léger avantage au second joueur à 2 joueurs (≈ 55 %, environ 2 écarts-types) ;
  le serpentin faisait 51 %. À 3 joueurs, rien de significatif.
