# SOUPIR: The Bastion — v0.1.205, performance du monde et des PNJ

**Base comparée :** v0.1.204 (archive `SOUPIR_The_Bastion_src_v0.1.204.zip`).
**But :** accélérer les longues avances de temps, particulièrement le sommeil, sans simplifier la simulation des PNJ ou rendre les expéditions moins cohérentes.
**Statut :** optimisation du temps CPU ; **pas** une réduction du poids des sauvegardes.

## Méthode reproductible

Sur Node.js 22, charger **les véritables bundles de chaque version** dans des VM séparées, générer une population de 130 PNJ à partir de la même graine, puis avancer **480 minutes** de jeu, à partir du jour 4, 21 h. Le moteur continue à résoudre ses **32 tranches de 15 minutes**, avec `NPC.advance` et tous les `WorldTimeHooks` actifs. Chaque temps mesure l'avance de jeu, hors compilation et génération de la population. Les essais alternent l'ordre ancien/nouveau pour limiter le biais de chauffe. **L'état complet `State.variables` est comparé octet pour octet après chaque essai**, ce qui inclut relations, maladies, horaires, membres de cultes, calendrier et équipes d'expédition, RNG, économie et besoins du joueur.

Exécution lors de cette livraison :

```sh
node tests/npc-performance-audit.mjs --baseline-src /chemin/vers/v204/src --seeds 5
```

L'argument `--baseline-src` est facultatif : sans l'ancienne source, le script mesure uniquement la version courante et n'annonce pas d'équivalence avec une version externe. `--json` imprime les mesures structurées.

## Résultats — cinq sommeils complets

| Graine | v0.1.204 | v0.1.205 | État intégral identique |
|---|---:|---:|:---:|
| performance-205:real-sleep:0 | 757,11 ms | 446,00 ms | Oui |
| performance-205:real-sleep:1 | 769,44 ms | 473,19 ms | Oui |
| performance-205:real-sleep:2 | 723,91 ms | 436,98 ms | Oui |
| performance-205:real-sleep:3 | 785,79 ms | 481,75 ms | Oui |
| performance-205:real-sleep:4 | 753,17 ms | 480,54 ms | Oui |
| **Médiane** | **757,11 ms** | **473,19 ms** | **5/5** |

**Gain médian : ×1,60**, soit environ **37,5 % de temps CPU en moins** sur ces scénarios. Les mesures dépendent du matériel, du processus VM/JIT et de la composition des campagnes ; elles ne constituent pas une garantie du même gain sur Android. D'autres mesures de campagne en plusieurs blocs et d'autres horaires sont également identiques après optimisation ; les chiffres ci-dessus correspondent strictement à huit heures complètes sans interruption.

## Changements techniques

1. **Expéditions / équipes PNJ :** la fonction `selectCrewCandidates` construit une fois l'ensemble des PNJ occupés par des expéditions **qui se chevauchent**, et ne calcule qu'une fois le score de chaque candidat. Elle évite un parcours imbriqué de tous les équipages pour chaque résident et la reconstruction de la définition de mission à chaque comparaison du tri. Les affectations précédentes de la même vague sont immédiatement visibles aux missions suivantes : **aucun cache durable**.
2. **RNG :** les milliers de tirages déterministes d'une nuit lisent directement la structure *déjà normalisée* des compteurs. Un record corrompu ou hérité repasse par `RNG.ensure`. Aucun état RNG n'est conservé entre les appels ; un chargement de partie retrouve exactement ses propres compteurs.
3. **Humeurs :** les PNJ dont l'humeur et sa date de changement sont déjà valides n'ont plus besoin de refaire la normalisation de leurs états toutes les quinze minutes. Conditions expirées, modifications forcées, états hérités et nettoyage des anciennes jauges passent toujours par la logique complète.
4. **Malades et proches :** un index temporaire de population remplace les recherches répétées dans les listes d'habitants durant le seul recalcul d'emploi du temps. Il est détruit dans un `finally`, même si une mise à jour de PNJ échoue. Ce n'est **pas** un nouveau champ des sauvegardes.
5. **Culte Patient Root :** son autonomie est quotidienne. Une journée déjà clôturée ne réexécute pas à chaque tranche les opérations coûteuses de normalisation ; un nouveau jour, un membre mort, un membre compromis, une liste manquante ou une version non reconnue déclenchent toujours le chemin complet.

## Garanties et limites

- **Toujours 15 minutes par pas**, jamais un saut d'une heure. Ni les calendriers, ni les risques de maladie, ni les routes, ni les tirages RNG ne changent artificiellement de cadence.
- Les comparaisons intégrales de sauvegarde ont donné une égalité parfaite sur les cinq graines du benchmark, ainsi que sur des scénarios multi-sommeils, des mutations de roster (mort/compromission), des états de PNJ anciens et une restauration de sauvegarde. Cela ne constitue pas une preuve formelle couvrant tout état possible.
- Neuf tests déterministes supplémentaires, dans `tests/suites/audit-npc-performance-205.test.mjs`, couvrent l'ordre de sélection des équipages, les collisions, les tirages, l'expiration des humeurs, les proches malades, le nettoyage des index, les jours de culte et les 32 tranches du sommeil.
- **Non traité dans ce lot :** taille de `npcPopulation` dans `State.variables` (plusieurs centaines de kilo-octets), coût du clonage/compression SugarCube lors des changements de passage, accélération des animations de chargement et vraie persistance F5 sous une origine HTTP/Android. Compacter les données dérivables nécessitera une migration soigneuse des anciennes sauvegardes et des tests séparés.
