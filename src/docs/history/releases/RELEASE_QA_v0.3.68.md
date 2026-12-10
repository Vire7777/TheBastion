# QA v0.3.68 CANDIDAT

Tests effectues sur la revision finale:
- Compilation commerciale Tweego 2.1.1: reussie. 576 modules JS; 183 ressources du manifeste copiees.
- 60/60 tests selectionnes parmi 2921 (inventaire, substances, livres, dossier, competences, mentors).
- 52 976 traductions / 13 244 cles / 4 langues, variables et rendu verifies.
- Regessions autonomes: upper-gate-record-367, expedition-polish-366, inventory-tooltip-viewport-v0329: reussies.
- Nouveau parcours Chromium: 7 emplacements, 7 filtres, 32 competences, 6 onglets, 4 langues, blessures et maladie, icones reelles, 6 controles de largeur (1440/768/390 pixels x 2 fenetres), absence de debordement horizontal et d'exception JS. Les controles de presentation ne modifient pas State.variables dans les scenarios testes. Consommation reelle de la deuxieme bouteille (3/8 -> 3/7), retrait et re-equipement de la boussole. Sante visible dans le premier ecran desktop; raccourci sante sur mobile.
- Le navigateur utilise un stockage emule et un personnage de test controle; les icones pilotes et le fond de forge sont les fichiers reels, les autres ressources visuelles non necessaires au scenario sont des substituts. Pas de validation du stockage natif ni d'appareil Android.
- Suite generale de 2921 tests non integralement relancee; aucune promesse de compatibilite exhaustive de toutes les anciennes sauvegardes. Aucun nouveau gameplay medical ni mecanique de gestion de l'inventaire.

Commandes depuis le projet extrait:
```
TEST_FILTER='inventory|bottle|spirit|mycelium.*quality|purchased book|dossier|personal record|skill XP|mentor' node src/tests/run-tests.mjs
node src/tests/qa-i18n-full-136.mjs
node src/tests/regressions/upper-gate-record-367.mjs
node src/tests/regressions/expedition-polish-366.mjs
node src/tests/regressions/inventory-tooltip-viewport-v0329.mjs
node src/tests/browser-ui-pilot-368.mjs build/SoupirTheBastion.html qa/browser368
```
