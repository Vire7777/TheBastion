# SOUPIR: The Bastion — v0.2.143 : deuxième lot d'édition littéraire

**Base officielle :** intégralité de v0.2.142 ; continuité stricte, sans retour en arrière.

## Périmètre réel

- **12 histoires persistantes réécrites intégralement**, pour les textes de toutes leurs scènes, choix et résultats : `honest_thief`, `portrait`, `washed_shirt`, `name_for_grave`, `friend_uniform`, `little_stove`, `polite_search`, `ignifere_box`, `sweet_panic`, `dry_corner`, `lost_spoon`, `rain_names`.
- **76 enregistrements de contenu modifiés**, dans cinq fichiers narratifs (relations, pouvoir, vie collective), chacun localisé en **français, anglais, espagnol et hongrois**, soit **304 passages localisés**.
- Les intitulés des choix, les noms des scènes et les titres ont volontairement été conservés pour préserver leur clarté et leur identité. Le fond des histoires n'a pas été inversé.
- Jeux de voix distincts : malentendu absurde autour d'un lézard, petite générosité, humiliation, pouvoir, menace, mémoire et deuil. Les scènes ont été développées seulement quand les échanges le justifiaient.
- Les scènes déjà réécrites en v0.2.142, dont les deux enquêtes de l'atelier artistique, sont conservées intégralement.

## Invariants contrôlés

- Nombre de récits et graphe : **50 histoires, 119 scènes, 305 choix** ; identifiants, embranchements, temps, besoins, conditions et effets inchangés ; pas de migration de sauvegarde.
- Aucune modification aux 3 romans, aux ressources sonores et visuelles ni aux autres scripts de gameplay.
- Quatre traductions par texte, mêmes paramètres de substitution (les noms des personnages peuvent apparaître plusieurs fois selon les besoins de la scène).
- Exemples et contenu exacts : `src/reference/editorial/v0.2.143/AVANT_APRES.json` ; le suivi séparé évite de prétendre que tous les textes du jeu ont été relus.

## Travail restant

- Il reste **22 histoires persistantes entièrement non touchées** après les modifications cumulées des v0.2.142 et v0.2.143 ; dans les 16 histoires seulement partiellement traitées en v0.2.142, les scènes et résultats manquants sont aussi à reprendre.
- Le registre des 102 événements contextuels, les dialogues dynamiques, carrières, Conseil, pègre, descriptions, textes intimes et autres traductions spécialisées réclament toujours une passe littéraire ; ne pas les présenter comme terminés.
- Les tests ne constituent pas un audit littéraire indépendant par des lecteurs natifs des quatre langues.

## Stabilisation après contrôle croisé

- Le journal personnel conserve désormais les sauts de paragraphes des résultats narratifs grâce à `Chronicle.noteText`. Les titres conservent leur limite et leur méthode antérieure ; les entrées d'une seule ligne et les sauvegardes existantes restent compatibles.
- Les traductions respectent les noms canoniques : **Ignífero** en espagnol et **Mange-Douce** dans les quatre langues. Les choix et les conséquences de ces histoires n'ont pas été modifiés.
- Le test historique v045 utilise désormais des surcharges de référence propres à la v143, afin de reconnaître les nouvelles écritures validées sans masquer une vraie régression. Le narrateur français garde le vouvoiement en dehors des dialogues.
- Vérifications finales : compilation Tweego 2.1.1 ; 563 modules JS ; 6/6 validations QA ; 435/435 tests narratifs sélectionnés ; 16 partitions de tests généraux (2 808 réussites et 13 échecs sur 2 821, aucun nouvel échec par rapport aux tests identiques de la v142, qui comptait 14 échecs) ; parcours Chromium des enquêtes de l'atelier et de la galerie réussi.
- **Limites** : pas de validation Android/WebView, pas de certification littéraire par quatre lecteurs natifs, et pas de réécriture générale achevée. Les 13 échecs de la suite complète préexistaient et restent ouverts.
