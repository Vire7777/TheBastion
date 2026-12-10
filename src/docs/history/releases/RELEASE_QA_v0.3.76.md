# QA v0.3.76

Voir RELEASE-v0.3.76.md et le ZIP QA. Le nouveau parcours `tests/browser-unified-376.mjs` contrôle la géométrie des fenêtres, la carte, les listes publiques et un recours. Le test historique `tests/regressions/audit-visibility-v0314.mjs` contrôle désormais le véritable clic de consultation des permanences au lieu du texte inline. Les régressions navigateur historiques 370 et 373 ont été exécutées sur des copies ne changeant que la version attendue.

Build SHA-256 : d750bb0bda041f4d347773bff8a0b9946f723a14b22e09e69c9deef4262fa83a
JavaScript SHA-256 : 5c87f71d3b9c4b3e6bc7cede67f5d455836adeec3ba49581322629c84e9e58dd

47/47 Node ciblés, 8/8 régression Conseil, 3/3 parcours Chromium, 53 048 traductions. Les 4 x 4 configurations de géométrie ont donné des rectangles identiques à une tolérance de 0,5 px. Exemple mesuré : viewport 1648 x 790, quatre fenêtres 1280 x 711, x=176,5 et y=39,5. Les 13 destinations et les 13 hotspots restent disponibles. Le test de secours a exécuté un véritable déplacement ; un recours a créé une seule entrée et avancé exactement de 30 minutes. Le stockage est émulé dans les parcours navigateur.
