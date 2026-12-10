# SOUPIR: The Bastion — v0.1.239 — Des histoires qui s'entendent

**Base entrante :** archive `src` intégrale v0.1.238. **Nouvelle base de travail :** archive `src` intégrale v0.1.239. Numéro déclaré dans `src/version.json`, incrément +0.0.1. **Format des sauvegardes : v3 (inchangé)** ; état `npcStoryVoices` ajouté de manière additive.

## Pourquoi ce chantier

La v237 produisait des suites causales réellement enregistrées, mais l'audit observait seulement 4 à 6 témoignages de suite sur deux parties de 50 jours, aucune chaîne entière entendue dans la première, et des sanctions muettes. La v238 a corrigé les défauts bloquants. La v239 n'ajoute **aucune quête ni destin imposé** : elle rapproche les paroles entendues des événements déjà survenus.

## Livré

1. **Prises de parole spontanées, pendant de vraies conversations.** Un adulte ayant personnellement participé à une action sociale datée peut, parfois, revenir dessus sans qu'on lui demande. Les suites causales ont la priorité sur les anecdotes communes. Les tempéraments rejetant le nouveau venu réduisent les confidences ; il n'y a ni divulgation automatique ni certitude qu'un PNJ se confie. Les dialogues spontanés sont limités à trois par journée de jeu, et à un par PNJ/jour.
2. **Récits anciens.** Les souvenirs de continuation restent interrogeables jusqu'à 150 jours après la scène (si le registre la conserve), au lieu de 65. Une action antérieure ne disparaît pas de la mémoire parce que sa rumeur de rue a expiré. Les événements ordinaires peuvent aussi être évoqués spontanément dans leur fenêtre de découverte ; la date de l'acte est mentionnée.
3. **Chaînes racontées par un protagoniste, et non expliquées par un narrateur omniscient.** Les conversations peuvent relier deux ou trois actes qui ont réellement eu lieu. Le module vérifie les liens `reasonEventId` du registre et que le témoin a bien participé à **chaque** acte remonté. Il ne révèle pas les motivations cachées et ne donne pas accès aux fiches de vérité de l'origine.
4. **Une rumeur locale pour chaque suite effectivement accomplie.** Les événements classés par `NPCContinuity.is()` sont désormais publiés dans la circulation locale des rumeurs, même quand la publication aléatoire aurait été annulée. Une publication **n'est pas** une découverte pour le joueur : elle doit encore être écoutée dans la zone concernée, et ne vaut toujours pas preuve. Les actes intimes privés et les menaces secrètes restent exclus de cette couche.
5. **Conséquences mises en avant dans l'écoute.** Les rumeurs portant sur une suite causale reçoivent davantage de poids lors d'une écoute volontaire ; les échos entendus en passant privilégient également les conséquences locales. Lorsqu'une rumeur *publiée* contient la date de l'affaire antérieure, le lecteur entend une mention prudente de cette date, dans le résultat de l'écoute, dans les échos du quartier et dans les rumeurs connues.
6. **Vérification au moment de l'affichage.** Une proposition de confidence préparée pour une ouverture de dialogue ne marque rien comme connu : ni nom, ni témoignage, ni carnet. La connaissance de première main n'est enregistrée qu'après insertion du texte dans la fenêtre de conversation. Le rechargement ne crée pas une seconde confidence, et les déclarations de PNJ restent des perceptions distinctes de la vérité cachée.
7. **Chronique personnelle.** Quand un PNJ raconte la suite d'une affaire avec un acte d'origine enregistré, le journal peut désormais noter le récit avec les jours concernés, en indiquant explicitement qu'il s'agit de paroles entendues et non d'une preuve. Cette possibilité existe aussi lors de la demande explicite « ce qui a changé depuis cette histoire ». Entrées idempotentes et localisées FR/EN/ES/HU.
8. **Contrats de sécurité et canon préservés.** Aucun nouveau mécanisme sexuel ; aucun mineur dans la couche de confidences pour adultes. Pas de transformation de la Mange-Douce en drogue. Aucune modification de la Liste des Brûleurs, ni de l'ambiguïté Matej/Maja/Jure ; aucun ciblage des personnages aimés du joueur.

## Fichiers concernés

- `javascript/50-npc/53j-npc-story-voices-239.js` : nouveau module d'audibilité et de chronologie, textes en quatre langues.
- `javascript/50-npc/53e-npc-causal-continuity.js` : consultation sans publication (`preview`), carnet et fenêtre historique élargie.
- `javascript/50-npc/54-npc-social-autonomy.js` : consultation sans publication et publication systématique des suites locales effectivement accomplies.
- `javascript/50-npc/56-resident-echoes.js` : priorité des suites et date de cause audible.
- `javascript/41-rumours/20-rumours-system.js` et `30-rumours-interface.js` : poids de circulation et restitution prudente des dates.
- `javascript/40-world/11-world-conversation-ui.js` : observation effective des paroles affichées.
- `build/javascript-manifest.json` : dépendances explicites du nouveau module.
- `tests/suites/story-voices-239.test.mjs` et `tests/run-tests.mjs` : 8 scénarios de régression dédiés.
- `version.json`.

## Ce qui a été testé

- **Validation des modules** : `node src/build/validate-javascript.mjs` (357 modules, 57 assets) : réussite.
- **Tests Node de la v239** : 8/8 scénarios ciblés réussis, dont le *vrai code de rendu de conversation*, mais dans le DOM simulé de la fixture Node (pas une partie jouée dans Chromium).
- **Régression générale** : `node src/tests/run-tests.mjs`, distribuée sur huit lots sans chevauchement : 1 050 / 1 050 tests réussis, sans échec, dans huit lots disjoints (132, 132, puis six fois 131). Les journaux d’exécution sont conservés dans le dossier de travail, hors de l’archive `src`. Un premier passage complet de 1 049 tests avait également réussi avant l’ajout du test de rendu.
- **Compilation Tweego** : `node src/build/build-story.mjs --tweego /mnt/data/tweego_bin/tweego --output .../SoupirTheBastion.html` : réussite après les modifications.
- **Smoke navigateur isolé** : tentative sur le HTML compilé ; **échec du scénario de restauration de sauvegarde et de fenêtre**, identique au défaut déjà noté pour la v238. Les premiers tests de bibliothèque/traduction passent ; ce smoke n'est pas validé en entier.
- **Chromium sur origine HTTP avec vrai stockage persistant** : **non validé** dans cet environnement, où `127.0.0.1` est bloqué par une politique du navigateur. Aucun test « sauvegarde F5 en vrai navigateur » n'est revendiqué.
- **Mesure de découverte pendant 45 jours de survie complète** : **non réalisée**. La réussite des tests unitaires ne démontre pas que les seuils narratifs demandés pour lancer la Liste sont atteints.

## Suites

**v0.1.240 :** travailler la singularité des biographies et des réactions à l'aide, aux refus, aux décisions du joueur ; mesurer les témoignages réellement affichés dans une partie complète et corriger les cas où l'univers produit une mémoire que le joueur ne peut pas connaître.

**Liste des Brûleurs :** en attente de la validation : au moins six témoignages datés (premier avant le jour 14), deux chaînes entendues en entier et une suite de sanction entendue sur 45 jours de véritable jeu, ainsi que trois destins notés 3/3 en mémorabilité sur les quatre mondes. Aucune sélection influencée mécaniquement par l'attachement du joueur. L'énigme de Matej demeure sans solution obligatoire.
