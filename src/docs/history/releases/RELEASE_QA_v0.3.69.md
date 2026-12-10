# Validation v0.3.69 CANDIDAT

Sur les sources finales:
- Compilation commerciale Tweego 2.1.1: reussie. 576 modules, 183 ressources du manifeste copiees, aucune erreur du validateur JS ni de l'audit des routes.
- 60/60 tests selectionnes parmi 2921 (inventaire, substances, livres, dossier, competences, mentors). Le test historique exigeant une section de livres separee a ete remplace par un contrat de selection dans Possessions; la fixture DOM a ete etendue pour tester l'action. Le moteur de lecture des livres reste le meme; l'adaptateur onCard reutilise les controles existants.
- 53000 traductions, 13250 cles, 4 langues, variables et rendu verifies.
- Trois scripts de regression autonomes: upper-gate-record-367, expedition-polish-366 et inventory-tooltip-viewport-v0329, tous reussis.
- Chromium: 4 langues, 7 filtres, 7 emplacements, 32 competences, 6 onglets; controle des deux interfaces a 1440/768/390 pixels, 0 debordement horizontal et 0 exception JS; verifications de l'ordre identite/description physique/competences et sante sous la silhouette, absence du panneau Supplies et de la chronique redondante, presence des livres et 3 provisions dans Possessions. Choix d'une duree de lecture via le panneau unique, filtres et selection sans mutation de State.variables, bouton principal unique, bouteille 3/8 -> 3/7, fiole concentree consommee sans modifier la fiole pure, ration 1 -> 0 et tuile disparue, retrait/re-equipement de la boussole, conservation de la selection lors d'un redessin sans changement de liste. Le resultat de consommation s'affiche toujours dans la fenetre existante.
- Captures inspectees sur ordinateur et mobile. Le test Chromium utilise des etats de test controles et un stockage emule. Les pictogrammes pilotes et le fond de forge sont les fichiers reels, les autres ressources inutiles au scenario sont remplacees temporairement dans le harness.

Limites: suite des 2921 tests non integralement relancee; stockage natif, Android natif et autres ecrans non certifies dans cette version. Les actions narratives et de lecture sont reutilisees sans modification des regles; pas de parcours exhaustif de tous leurs choix par navigateur. La sante conserve les localisations anatomiques existantes, sans nouvelle mecanique de soin. Pas de nouveau systeme de suppression generale d'objets.

Commandes depuis le projet extrait:
```
TEST_FILTER='inventory|bottle|spirit|mycelium.*quality|purchased book|dossier|personal record|skill XP|mentor|purchased Council books' node src/tests/run-tests.mjs
node src/tests/qa-i18n-full-136.mjs
node src/tests/regressions/upper-gate-record-367.mjs
node src/tests/regressions/expedition-polish-366.mjs
node src/tests/regressions/inventory-tooltip-viewport-v0329.mjs
node src/tests/browser-ui-pilot-369.mjs build/SoupirTheBastion.html qa/browser369
```
