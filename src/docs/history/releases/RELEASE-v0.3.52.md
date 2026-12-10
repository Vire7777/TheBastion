# SOUPIR: The Bastion v0.3.52 CANDIDATE — paysages de convois TEST

**Base exclusive :** source complète v0.3.51 CANDIDATE. L'original n'a pas été modifié.

## Changement d'affichage uniquement

- Sept nouveaux décors de convoi WebP : hauts plateaux forestiers, forêt hostile, tunnel forestier, viaduc ferroviaire au-dessus d'une forêt, marais, désert de cendre et haut col montagneux. Six proviennent des dernières illustrations naturelles approuvées ; une variation supplémentaire remplace l'ambiance urbaine dans le total des 12 paysages actifs.
- La rotation compte désormais **12 paysages naturels**, au lieu de 6. La ville en ruines ne se trouve plus dans la sélection active ; son fichier originel reste préservé dans les sources pour la traçabilité historique.
- Le camion animé SVG n'est pas intégré dans les images et continue de se déplacer séparément. Les régions des PNG comprenant éventuellement un camion statique ont été exclues des bandes WebP. Le revêtement routier garde son animation répétable indépendante.
- Viaduc : paysage et structure historique visibles, pas de ville ; léger ajustement des couches pour préserver la vue des arches.
- Libellés des environnements en FR/EN/ES/HU. La séquence aller/livraison/retour, les rencontres, le niveau aléatoire, les effets et les PNJ de campagne sont inchangés.
- Le laboratoire TEST reste **isolé**, expérimental et non sauvegardé entre sessions. Les véritables expéditions demeurent inchangées.

## Traçabilité

Le détail des PNG sources, découpes et SHA-256 de chaque WebP figure dans `src/ATTRIBUTIONS-IMAGES.md`. Nouveaux contrôles statiques et Chromium `*-352.mjs`.

## Validation

Voir `RAPPORT_DECORS_CONVOIS_v0.3.52.md` pour les tests effectivement réalisés et les limites.
