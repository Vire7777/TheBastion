# Validation de SOUPIR: The Bastion v0.3.41 CANDIDATE

**Source de référence :** code complet v0.3.40 candidate, copié dans une nouvelle arborescence. Les sources initiales n'ont pas été modifiées.

## Résultats de validation

| Contrôle | Résultat |
|---|---|
| Suite Node intégrale, 16 groupes (30 journaux pour traiter les groupes partiels) | **2 901/2 901 tests réussis, 0 échec** |
| Nouveaux tests ciblés v0.3.41 | **12/12 réussis** (inclus dans le total Node) |
| Test autonome de la vente des cigarettes de v0.3.40 | **Réussi**, règle de version rendue compatible |
| Parcours Chromium de l'interface | **9/9 réussis**, sur le HTML final |
| Modules JavaScript / collisions / dépendances | 570 modules ; 0 erreur |
| Ressources d'exécution | 103/103 déclarées et référencées |
| Traductions | **52 844 chaînes**, 13 211 clés × 4 langues, 0 divergence de gabarit |
| Reconstruction Tweego 2.1.1 | **2 reconstructions identiques** à l'octet près |
| SHA-256 HTML produit | `db468466821b75292396730586833b961e4e65cbd22bb0c29a8cbeb2eb7eefb2` |

Les neuf parcours Chromium sont `cigarettes340`, `alcohol337`, `alcohol338`, `substances039`, `inventory326`, `itemhints328`, `tools332`, `civic088` et `survival083`. Ils couvrent les vrais boutons du bar/marché et les principaux systèmes affectés. Les essais automatisés des propriétés d'objets sont plus précis dans les tests Node ciblés.

**Attention au découpage de la suite :** les anciens 25 lots de tests auraient omis cinq tests nouvellement ajoutés au début de cinq groupes ; les cinq cas manquants ont été exécutés séparément. Les 30 journaux finaux couvrent donc les 2 901 tests, sans double comptage. La somme a été vérifiée directement à partir des lignes de résultats de chaque journal.

## Cas de non-régression exécutés

1. Bouteille de rakia à 9/10 conservée après stockage, instantané JSON et changement de logement via Conseil ;
2. Deux bouteilles de whisky identiques avec compteurs indépendants ;
3. Trois lots de mycélium (concentré, pur, dilué contaminé) restent associés à leurs flacons après stockage ;
4. Retrait du deuxième flacon parmi trois sans décalage des lots ;
5. Baisse de la dépendance et de la tolérance à l'alcool par abstinence au-dessus du seuil de manque ;
6. Baisse de la dépendance à la cigarette et à la poudre ;
7. Atténuation de l'ivresse par la tolérance pour une même rasade ;
8. Fatigue réduite par la poudre avant contrecoup ;
9. Cigarette fumée au bar : exactement 15 minutes (fonctionnement déjà correct en v0.3.40) ;
10. Mineurs : retrait des substances interdites des profils existants ;
11. Cadeaux d'alcool répétés : pénalité et absence de rumeur positive d'exploitation ;
12. Eau de mycélium classée explicitement parmi les drogues.

## Portée et limites

Les tests démontrent la correction des cas reproduits, pas l'absence absolue de défauts. Il reste à tester de véritables sauvegardes historiques et Android physique. La phase de manque (14 jours) et les multiplicateurs de tolérance sont des choix d'équilibrage raisonnables, susceptibles d'être affinés après des parties longues.

**Living Stories non modifiées**, conformément à la demande explicite du créateur. Aucun benchmark externe de cette famille n'est traité comme motif de réécriture ou de refonte.
