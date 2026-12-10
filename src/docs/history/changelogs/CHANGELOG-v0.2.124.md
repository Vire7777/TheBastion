# SOUPIR: The Bastion — v0.2.124 (11 novembre 2026)

## Harmonisation des titres et réduction des inspections répétitives

- Les nouveaux panneaux de fouille d'artiste (entrepôts, forge, presses de mycélium) utilisent désormais un **H2** avec la typographie cuivre et la même présentation que les autres sous-sections des lieux. Aucun titre spécifique ne déroge à la feuille de style commune.
- **Entrepôts** : inspecter une réserve est une découverte **unique**, mémorisée dans la sauvegarde. Son bouton disparaît définitivement après la première inspection terminée. Le cas des réserves scellées a été corrigé : une demande d'inspection refusée n'est pas mémorisée comme une exploration réussie ; son bouton disparaît pour la journée et redevient accessible si une autorisation est obtenue ou le lendemain. Migration protectrice pour les vieilles sauvegardes qui avaient enregistré à tort l'inspection de la réserve scellée comme réussie.
- **Forge** : une observation peut révéler un emploi temporaire, un indice, voire un objet lié à l'histoire. Pour ne pas supprimer ces possibilités, chacun des six postes peut être observé **une fois par jour**, puis le bouton disparaît jusqu'au lendemain. Les opportunités de petits travaux continuent à se renouveler quotidiennement comme avant.
- **Élevage d'insectes** : une observation a une chance de révéler un indice sur les activités clandestines du secteur. Chaque zone s'observe **au plus une fois par jour** tant que son indice est inconnu ; après découverte de l'indice, le bouton disparaît définitivement. Les boutons disparaissent tous quand les trois indices nécessaires sont réunis, sans empêcher l'accès à la recherche de l'entrée clandestine.
- Mise à jour des descriptions de ces trois groupes en FR/EN/ES/HU afin d'annoncer clairement leur utilité et leurs limites de répétition.
- Les fouilles matérielles de 15 min, les commandes, le travail salarié, les entrées secrètes, le système artistique et le journal bêta avec sauvegarde restent inchangés.

## Validation

- 8 nouveaux tests de fonctionnement et de sérialisation des inspections, y compris reprise d'une sauvegarde ancienne.
- 59 tests ciblés métier, découvertes et approvisionnement réussis.
- Validation syntaxique et architecturale des 559 modules, compilation Tweego 2.1.1.
- Chromium : journal bêta / chargement / export ZIP et quatre étals du marché validés.
- La suite générale de 2710 tests n'a pas été entièrement exécutée ; une vérification visuelle manuelle exhaustive de toutes les pages reste à faire.
