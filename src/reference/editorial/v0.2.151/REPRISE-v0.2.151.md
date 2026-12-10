# Reprise du Bastion après v0.2.151

## Référence canonique

Repartir exclusivement de `SOUPIR_The_Bastion_src_v0.2.151.zip`, contenant l'ensemble du dossier `src/`. Le ZIP jouable est complémentaire. Ne pas reconstruire les sources depuis l'HTML compilé ni depuis une ancienne archive.

La base v150 récupérée a été comparée à son manifeste, puis recompilée. Son HTML a exactement l'empreinte historique `58a59ec2228103670b684a0ea3246afb4ec1a444f9b95de9614c2ef8306bb068`. La v151 est issue de cette source intégrale.

## Ce qui vient d'être fait

Six événements des Bas Quartiers, ouvertures et conclusions comprises, ont reçu 260 textes revus FR/EN/ES/HU. La liste complète est dans `AVANT_APRES.json`. Le moteur, les choix, les règles de combat, les identités et présences des PNJ, les récompenses et les sauvegardes n'ont pas été modifiés.

Les 50 histoires persistantes ont déjà été reprises jusqu'à v148. La campagne contextuelle documente six types en v149, six en v150 et six en v151. Ne pas reprendre ces 18 types sauf demande ou défaut démontré.

## À poursuivre

Consulter `COUVERTURE_CONTEXTUELLE.json` avant de choisir un lot. Le registre contient 104 types. Les deux enquêtes d'atelier ont déjà reçu leur passe propre ; les quatre types `living_*` sont des points d'entrée des récits persistants. Les anciennes retouches partielles de la dette et du mur sont signalées séparément.

Une suite cohérente serait de lire les rencontres de la Porte et de la caserne, en regroupant les événements liés — notamment les branches du paquet confié, son retour et sa fouille — avant de les comptabiliser comme entièrement traités. Ce choix est une proposition d'ordre, pas une nouvelle consigne de l'auteur. Les dialogues métiers, Conseil, pègre et autres textes dynamiques restent à examiner dans la suite générale.

Pour chaque événement retenu : lire le code de déclenchement, le casting, les valeurs injectées et tous les résultats ; écrire les quatre langues ; vérifier les variables, macros et accords ; garder un relevé avant/après ; compiler la source complète et exécuter les tests pertinents. Conserver l'archive intégrale et incrémenter la version à chaque livraison.

## Ton à maintenir

Scènes humaines, paroles plausibles, préoccupations immédiates, gestes concrets. Le joueur peut rencontrer une situation qui existe déjà sans lui. Éviter les habitants qui servent uniquement à remettre une tâche, les explications mécaniques dans leur bouche et les conclusions systématiquement sentencieuses. Ne pas rendre tous les personnages aimables ou toutes les fins heureuses.

## Environnement de compilation et test

- Node.js 24.22.1 dans cette reprise.
- Tweego 2.1.1 Linux x64, avec SugarCube 2.30.0 et ses formats d'origine.
- Chromium 156.0.8078.79 installé ; exécution du jeu non validée dans cette session à cause des restrictions de lancement et d'ouverture locale.
- `SOUPIR_The_Bastion_test_kit_v0.2.151.zip` fournit Tweego et le lanceur `bastion-test.mjs` avec des chemins relatifs. Le navigateur n'est pas redistribué. Le mode navigateur est un smoke général, pas un parcours automatique complet des six nouvelles scènes.

Le rapport de livraison et le paquet QA donnent les résultats finaux. La suite générale, les benchmarks longs, la persistance F5 et Android ne doivent pas être présentés comme rejoués dans cette livraison. Aucun résultat historique ne vaut validation nouvelle.
