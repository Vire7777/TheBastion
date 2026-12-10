# SOUPIR — protocole V2, première campagne de contrôle

**Version contrôlée :** 0.2.111. **Seed :** `auditv2:A`. **Période :** 30 jours par profil, observations sociales et actions de carrière réelles, sans simulation complète de la survie.

| Profil | Conversations | Épisodes narratifs affichés | Histoires commencées | Histoires poursuivies |
|---|---:|---:|---:|---:|
| Habitué | 33 | 3 | 1 | 1 |
| Explorateur fidèle | 27 | 5 | 0 | 0 |
| À l'écoute | 24 | 9 | 5 | 0 |
| Artiste | 34 | 1 | 0 | 0 |
| Mafieux | 53 | 9 | 4 | 3 |
| Politique | 18 | 4 | 4 | 0 |

**Les six exécutions atteignent 30/30 jours sans erreur de simulateur.** Une histoire « commencée » exige la première phase canonique rendue au joueur, et une « poursuite » une seconde phase canonique ultérieure. Recevoir cinq épisodes au milieu d'une histoire ne permet pas d'inventer son ouverture. Les conversations sociales ne contiennent pas forcément un épisode narratif.

## Carrières et blocages observés

- **Artiste** : 5 œuvres fabriquées, 5 ventes, réputation 7 ; capital 24 → 4 jetons. Les chiffres de revenus et de dépenses par action ne constituent pas un grand livre exhaustif : le **solde réel** de la bourse reste l'indicateur sûr. Le portrait économique reste incomplet sans nourriture et logement réellement facturés.
- **Mafieux** : contact, épreuve d'entrée, escorte, audience et adhésion réelles, puis première mission acceptée. Membre grade 0 à J30 ; 0 mission réussie et 8 échecs observés. Les destinataires absents ou les conditions des contrats empêchent une progression automatique : les échecs sont conservés pour audit.
- **Politique** : 30 services civiques rendus, parrainage obtenu, aucun siège à J30. Les dépenses d'aide passent par de vrais achats. Aucun siège ou électeur n'est ajouté artificiellement.
- **Trois profils sociaux** : les volumes de conversations et la visibilité des suites divergent fortement ; aucune conclusion statistique n'est possible avec un seul monde.

## Précautions et suites

1. Répéter sur les mondes B à E puis sur 100 et 300 jours avant de décider de modifier les poids narratifs ou les coûts d'une carrière.
2. Créer un **couloir séparé de survie complète** pour tester faim, sommeil, logement, mortalité et rentabilité — le présent simulateur n'en tient pas lieu.
3. Inspecter les traces de missions mafieuses et de contrats manqués ; ne pas les transformer en succès garantis.
4. Vérifier que l'Artiste bénéficie réellement de ventes perceptibles et d'une économie viable lors d'une vraie partie, au lieu d'ajuster seulement son multiplicateur de prix.

Les résultats détaillés `A_<profil>.json`, les CSV et le résumé sont conservés dans le ZIP QA de la version.
