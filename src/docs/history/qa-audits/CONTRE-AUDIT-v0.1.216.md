# SOUPIR: The Bastion — v0.1.216

**Base officielle précédente : v0.1.215.** Lot de cohérence du stress et finition ciblée des traductions. Le format de sauvegarde **v3** et le moteur **SugarCube 2.30.0 / Tweego 2.1.1** ne changent pas.

## Stress : voie unique pour les changements relatifs

- Nouveau `PlayerState.adjustStress(delta)` dans `10-core/00-state-access.js` : applique `TraitEffects.stressDelta()` **une seule fois** lorsque le delta est positif. Ce multiplicateur comprend notamment **Volonté de fer** (`strongWilled`, ×0,88) ; les diminutions de stress restent inchangées. La valeur reste bornée entre 0 et 100.
- `PlayerState.changeStress(delta)` délègue à cette même fonction, pour couvrir aussi les anciens appelants déjà fondés sur des deltas.
- `Survival.adjustNeed('stress', delta)` utilise ce point d'entrée sans répéter l'application des traits. Les autres besoins n'ont pas été modifiés.
- **42** anciens appels `setStress(current + delta)` ou `setStress(current - delta)` remplacés dans les quartiers, l'activité, la survie, les dialogues, les PNJ, la caserne et les événements, y compris des deltas issus de résultats aléatoires. Un cas mêlant repos, confort, cendres et humidité préserve exactement son expression originale.
- `PlayerState.setStress(value)` et `setStat('stress', value)` restent des **affectations absolues**, non modifiées par les traits : indispensable lors du chargement des sauvegardes et de l'initialisation.
- Deux endroits de l'effet des drogues qui calculaient **déjà** `TraitEffects.stressDelta()` conservent leur setter absolu pour éviter toute double réduction. L'économie des expéditions conserve un setter de récupération fondé sur un instantané préalable.

## Localisation et finition : interventions ciblées

- **L2/N10, avant création** : les marqueurs `[[player|masculin|féminin|neutre]]` n'utilisent le sexe choisi qu'une fois `character.creationComplete === true`. Avant cela, l'option neutre de la traduction s'applique, même si la structure de personnage créée par défaut contient `sex:'female'`. La quarantaine dit désormais « porteur de blessures graves » au neutre, plutôt que d'employer une forme masculine ou féminine implicite. Le comportement des personnages réellement créés conserve les formes masculine et féminine.
- **L3** : ajustements des textes français `social.aftermath.*` / `social.ripple.*` (narration en « vous », dialogues localement cohérents, sans double tutoiement/vouvoiement). Les personnages conservent leurs réactions et leurs conséquences.
- **L6** : accents et quelques formulations françaises dans les événements de la caserne (p. ex. « Garde-moi ça », « Une fouille très précise », « Un matelas à vendre », « véritable origine »).
- **N14** : le résultat `drug_bad_batch` recevait une chaîne localisée avec `{name}` sans fournir ce paramètre. `DrugEvents.finish()` transmet désormais le nom de l'acteur pour toutes les langues, tout en laissant les valeurs propres à l'événement primer lorsqu'elles sont fournies. La traduction hongroise conserve son placeholder comme les trois autres langues.

## Validation exécutée

| Contrôle | Résultat |
|---|---|
| Suite JavaScript | **787/787** réussis, en 16 groupes |
| Nouveaux tests v216 | **8/8** ciblés réussis |
| Architecture/manifest et syntaxe | **329 modules**, aucune violation |
| Build complet Tweego 2.1.1 / SugarCube 2.30.0 | Réussi |
| Chromium isolé | Réussi (navigation, moteur/sauvegardes internes, interactions et mise en page 390 px) |
| Simulation nouveau venu / Moyen, 30 jours | Terminée sans erreur ; 4 jetons, 66,78 santé sur cette graine, comme précédemment |
| Autres simulations longues | Pas toutes terminées dans cette passe (limite de temps d'exécution) |
| Test réel F5 avec origine HTTP persistante sous Windows | **Non réexécuté en v216** ; dernier succès communiqué en v209 |
| Test APK Android (arrêt forcé, mise à jour et persistance) | **Non exécuté** |

Les changements sont limités aux variations du stress, aux traductions ciblées, au passage du nom d'un PNJ et aux tests. Ils ne changent pas les sons, les illustrations, le bestiaire, la génération du monde ou les lois de l'économie.

## Travaux restant ouverts

- **N8** : retouche de la langue à chaud pour des panneaux de quartier construits directement en JavaScript ; besoin d'un audit spécifique avec le moteur réel.
- **L2/L6** : revue éditoriale complète des formes neutres et des accents dans l'ensemble des 4 langues, au-delà des phrases ciblées ci-dessus.
- **Debug/E6/E12** : préparer la diffusion (visibilité de la console interne, mode strict du bundle, stratégie de migration des sauvegardes).
- **Android** : stockage robuste lors d'un arrêt forcé, autosauvegarde sélective et test d'une mise à jour d'APK sans désinstallation.
- **Équilibrage** : parcourir plusieurs graines et stratégies de survie avant de modifier les gains ou les coûts.

Ce rapport n'affirme pas que toute la localisation ou tous les scénarios Android ont été validés ; la couverture porte précisément sur les corrections ci-dessus.
