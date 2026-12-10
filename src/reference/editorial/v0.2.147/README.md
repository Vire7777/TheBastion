# Passe narrative v0.2.147

Base officielle : v0.2.146 complète. Quatre histoires auparavant intactes réécrites intégralement dans leurs enregistrements `TEXT` et `RESULT` en FR, EN, ES et HU : `empty_chair`, `borrowed_stamp`, `priority_bed`, `grain_of_proof`.

L'archive `AVANT_APRES.json` contient 52 enregistrements et leurs 208 formulations localisées avant/après ; `dialogue-overrides.json` est la référence approuvée pour les tests de compatibilité éditoriale. Le compilateur reste `src/build/build-living-stories.mjs`.

Ne pas modifier les choix, conditions, coûts, durées, effets, variable placeholders ni le graphe causal. Conserver les traductions et le texte de la base v0.2.146, puis substituer exactement les textes de ce dossier. Révision littéraire sérieuse, mais sans certification linguistique native de chaque traduction.

Le résultat est un jalon : sur les 50 histoires persistantes, 35 ont une couverture complète vérifiable des `TEXT` et `RESULT`. Les 15 autres restent partiellement retravaillées ; le détail se trouve dans `qa/COUVERTURE_LITTERAIRE-v147.json`.
