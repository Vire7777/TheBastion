# SOUPIR: The Bastion — v0.3.63 CANDIDAT

## Périmètre et provenance
Base exclusive : archive complète v0.3.62 CANDIDAT. Les changements concernent seulement le laboratoire TEST, son affichage, le manifeste de compilation, les tests et la version. Les expéditions officielles, les romans, les ressources et les living stories restent inchangés. Aucun changement de format de sauvegarde.

## Système des compagnons
- Nouveau module `src/javascript/89-expedition-prototypes/30-expedition-companions-363.js`. Sélection d'un équipage hypothétique de cinq adultes parmi la population existante, en privilégiant les professions pertinentes et les liens sociaux; exclusion des personnes mortes, parties, mineures ou indisponibles. Copie locale des caractéristiques et des relations non secrètes, sans réserver les habitants ni les modifier. Complément fictif si nécessaire, sans créer une population dans la partie.
- Réutilisation des dimensions de personnalité, motivations, huit axes politiques, relations dirigées, liens avec le joueur et faits biographiques pertinents. Le vécu peut infléchir une préférence, pas seulement la formulation. Les souvenirs sont filtrés selon le contexte et la confiance; les données privées et les liens secrets ne sont pas exposés.
- Réactions contextualisées aux incidents, étapes, dilemmes, blessures, abandons, décès et secours. Amitiés et rivalités peuvent modifier les réponses, et les convictions peuvent s'opposer sans réduire les personnages à leur appartenance politique.
- Conversations facultatives : écouter, apaiser, interrompre; effets sociaux locaux, rejet des clics obsolètes et répétés. Réactions espacées, suppression des répétitions. Les échanges ne remplacent pas la décision principale et ne consomment pas le hasard mécanique ni le temps de mission.
- Continuité au retour lorsque les personnages sont encore présents; choix des acteurs des vignettes calmes selon leur personnalité. Deux vignettes adaptées pour éviter d'attribuer automatiquement un souvenir personnel fictif à un habitant réel. Résultats précédents séparés de la scène en cours par un panneau repliable.
- Carnet de route : archive des échanges et changements qualitatifs des liens. 104 entrées de dialogue propres au module, soit 416 textes FR/EN/ES/HU. Le registre historique de 26 scènes, 79 choix et leurs textes reste intact.

## Validation effectuée
Sur le code final : huit groupes de tests autonomes du module compagnons, 416 contrôles de lignes localisées; 80 paires de convois avec/sans échange, même graine et décisions, mêmes résultats mécaniques et même RNG; isolation exacte de la campagne. Tests narratifs historiques : 26 scènes, 79 choix, 1216 comparaisons de textes, 379 résolutions à issues injectées, 1600 cartes connectées, 1600 simulations de convois à tirages réels; les tests des chaînes de mission, des retours, du tribut et de l'abandon passent. Validation statique finale : 575 modules, 117 ressources déclarées, 0 erreur. Validateur du dictionnaire principal : 52880 valeurs (13220 clés x 4) vérifiées avant les dernières retouches du module, lesquelles ne modifient pas ce dictionnaire.

Sur la révision immédiatement antérieure aux dernières retouches : deux compilations Tweego identiques (SHA256 HTML c49febb576ffcc9e57062e2084e068b17958944e5f6a6358e2af0266e55ff88e), et parcours Chromium réussi : cinq habitants, quatre langues, vrais clics, garde anti-double clic, carnet, tribut, hexagones, 13 paysages, campagne strictement identique. Les dernières retouches concernent la pondération biographique et la séparation visuelle du précédent résultat. La tentative de recompilation finale a dépassé la limite d'exécution après validation statique; aucune certification de build/Chromium final n'est revendiquée. Le kit permet de rejouer ces contrôles sur le ZIP livré. Les captures fournies correspondent à la révision précédente, pas à une version finale recompilée.

## Limites et décisions
L'équipage est hypothétique; le TEST ne modifie pas les relations réelles ni les opinions ou biographies persistantes. Les effets de dialogue sont sociaux et locaux. Pas de bonus/malus mécaniques supplémentaires, d'obligation de dialoguer ni d'intégration aux expéditions officielles. La totalité de la suite générale, la sauvegarde native après rechargement et Android ne sont pas certifiés. Les qualités littéraires et l'équilibrage des réactions pourront être jugés lors de parties humaines.

## Reproduction
Depuis la racine du projet, extraire le kit et lancer `bash kit_v0363/rebuild-and-test.sh .`. Tests ciblés indépendants : `node src/tests/regressions/expedition-companions-363.mjs` et `node src/tests/regressions/expedition-narrative-362.mjs`. Le test navigateur utilise Chromium isolé avec stockage émulé et certaines ressources de substitution, pas un profil navigateur réel persistant.

## Différence vérifiée des archives

2009 fichiers de référence; 2014 fichiers livrés, 4 modifiés, 5 ajoutés, 0 supprimés. SHA256 de la base : `60380e245ee03b4f45367a178a5ca3dbb3e10cd6745ae2ce629466d4503e52e1`.

Modifiés :
- `src/build/javascript-manifest.json`
- `src/javascript/89-expedition-prototypes/20-expedition-narrative-362.js`
- `src/styles/89-expedition-prototypes/00-expedition-test-349.css`
- `src/version.json`

Ajoutés :
- `src/docs/history/releases/RELEASE-v0.3.63.md`
- `src/docs/history/releases/RELEASE_QA_v0.3.63.md`
- `src/javascript/89-expedition-prototypes/30-expedition-companions-363.js`
- `src/tests/browser-expedition-companions-363.mjs`
- `src/tests/regressions/expedition-companions-363.mjs`
