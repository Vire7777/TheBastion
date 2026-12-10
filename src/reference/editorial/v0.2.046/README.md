# v0.2.046 — sources de l'édition de consolidation

L'audit utilisateur de Claude sur v0.2.045 est la référence de diagnostic. Voir `src/build/AUDIT-CLAUDE-CONSOLIDATION-v0.2.046.md` pour les décisions et limites.

Éviter une prochaine réécriture qui détache les faits de leurs personnages : `PrivateLives041` est un fournisseur du `SocialFabric021`, pas un système de biographies indépendant. Les perceptions du carnet doivent être fondées sur ce qui a été effectivement vu/entendu et non sur des vérités internes. Les jeunes apprennent des métiers, peuvent travailler, mentir et être violentés dans l'univers canonique, mais jamais d'interaction sexuelle ou romantique impliquant des mineurs.

Sources des traductions de rôle : `src/javascript/50-npc/71-private-lives-copy-{fr,en,es,hu}-046.js`. Répliques et textes du carnet dans les quatre locales. Pour reproduire les tests : `node src/tests/run-tests.mjs`, `src/tests/state-growth-benchmark-046.mjs`, et Chromium via les scripts de `src/tests/browser-*.mjs`.
