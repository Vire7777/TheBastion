# QA v0.3.80 CANDIDAT

- Baseline v0.3.79 : compilation identique à la livraison ; 2 918/2 921 tests principaux ; 3 faux positifs. Ancien script v360 convoyage en échec de fixture, hors suite principale.
- Candidat v0.3.80 : compilation Tweego commerciale PASS ; 576 modules, 1 436 dépendances, 0 erreur. 2 921/2 921 tests principaux ; 32/32 scripts autonomes `tests/regressions/` ; 1 600 convoyages historiques isolés, PASS.
- I18n : 13 271 clés × 4 = 53 084 valeurs, 406 familles dynamiques, PASS. Contrat benchmark V1 : 8 fichiers SHA-256, PASS.
- Matrice de terrain : 480 parcours / 480 conclus (221 exceptionnels, 106 réussites, 117 partiels, 36 échecs). Petit échantillon de cinq graines par cellule, pas un verdict d'équilibrage global.
- Chromium injecté : accueil quatre langues / trois tailles, quatre fermetures, refus d'âge après garde anti-clic, consentement renouvelé PASS ; cinq modales partagées, 16 combinaisons langue/écran, PASS. Copies de recettes adaptées au candidat dans le QA, sans changement du jeu. Ancien smoke global encore en échec sur un clic trop rapide, reproduit sur les deux versions. Stockage natif bloqué (origine HTTP localhost interdite), pas de test Android physique.
- Une simulation novice moyenne 30 jours meurt au jour 21, reproduction même graine, 2 sauvetages, aucun jeton ni réserve. Seuil exploratoire 0 non satisfait ; échantillon non représentatif. Diagnostics isolés de transaction narrative et checkpoint corrompu ; problèmes non corrigés ici, voir rapport général.
- SHA-256 HTML : `12154060fabe95b30165b5f291be9a26cf5af840c6ceb16ce20844c61b0e06a9`.
- SHA-256 JS : `e493e42188c5502ee9059c8be74cfe108e6be239767fe1fcf911df79cc7653b2`.

Les logs, résultats JSON, scripts de diagnostic et le manifeste fichier par fichier sont livrés dans l'archive QA. Les 32 scripts autonomes ne représentent pas l'ensemble des benchmarks historiques, navigateurs ou jeux humains.
