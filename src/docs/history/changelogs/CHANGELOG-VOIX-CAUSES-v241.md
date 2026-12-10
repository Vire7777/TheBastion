# SOUPIR: The Bastion — v0.1.241 — Paroles, causes et silences

**Source** : archive intégrale v0.1.240. **Nouvelle référence** : v0.1.241 après vérification. Version déclarée uniquement dans `src/version.json`. Format de sauvegarde v3 inchangé. La Liste des Brûleurs n'est **PAS** implémentée.

## Changements intégrés

1. **Origines persistantes pendant une chaîne** : la purge des récits sociaux conserve les ancêtres `reasonEventId` lorsqu'une suite de moins de 50 jours, connue du joueur ou encore active, en dépend ; les épisodes sans suite restent soumis aux délais de purge. Le fait d'avoir conservé une preuve interne ne rend pas le fait connu du joueur.
2. **Trois actes, une véritable histoire** : les confidences spontanées peuvent énoncer les actes précis (ration volée, confrontation, rupture ; défi, retenue de paie, concession ; soin, rechute, rétablissement ; sanction) du point de vue de chaque protagoniste, avec les vrais jours et vrais interlocuteurs. Les motivations privées ne sont pas inventées.
3. **Voix moins uniformes** : entrées courtes différenciées (voix prudente, dure, accueillante), silences possibles, préambule chronologique reformulé. Une maxime thématique ne clôt plus automatiquement chaque confidence (environ 22 %, tirage déterministe). Tous les nouveaux textes sont disponibles en français, anglais, espagnol et hongrois.
4. **Noms entendus et confidentialité** : les véritables noms des protagonistes sont prononcés dans un témoignage de première main plutôt que des signalements anonymes ; ils ne deviennent des connaissances du joueur qu'après affichage réel. Le registre ne transforme pas automatiquement le récit d'un PNJ en preuve objective.
5. **Aide discrète** : un supérieur ne reçoit plus automatiquement le souvenir d'un versement privé à la victime. Il doit être physiquement présent et remarquer le geste (tirage déterministe). Une aide remarquée peut infléchir ses choix de pression ; elle ne donne pas une immunité au salarié.
6. **Sanctions du voisinage** : sans générer artificiellement une sanction, une rumeur de suite de sanction effectivement enregistrée bénéficie d'une visibilité accrue dans son quartier d'origine, sans être révélée automatiquement.
7. **Enfants** : la description de la coupe des Rondes ne peut plus être prononcée par un enfant de moins de dix ans. Les plus jeunes gardent leurs travaux ingrats ; aucune mécanique intime n'est ajoutée.
8. **Langues et interface** : voix de sanction neutre quant au type de pression (pas forcément la paie) et ouvertures de dialogue sans mauvais pronom de genre ; corrections d'accords français dans les souvenirs, voix et références au joueur ; 'd'Une femme' devient 'd'une femme' ; l'article hongrois 'A/Az' devant les jours ordinaux est traité selon le nombre prononcé ; correction de quelques répétitions et accords de singulier pour le tribut déjà visible ; les prénoms/surnoms exactement identiques ne sont plus générés (sauf noms imposés par une histoire).
9. **Double clic** : protection de 275 ms réactivée *après* la création effective du contenu d'une nouvelle fenêtre, pour absorber les clics saisis pendant les rendus lents.
10. **Conception future seulement** : `docs/history/notes-techniques/BURNERS-LIST-NARRATIVE-SPEC-v241.md` décrit les garde-fous du futur système et les critères de validation. Aucun casting ni tirage de Liste ajouté.

## Tests spécifiques

Suite `tests/suites/voices-polish-241.test.mjs` pour conserver les ancêtres et purger l'inutile, vérifier trois témoignages concrets en quatre langues, préserver la différence vérité/perception, la confidentialité des aides, l'âge des corvées, les noms, les accords et la protection de fenêtre après rendu. Les tests 240 qui supposaient un supérieur omniscient ont été affinés pour exiger un témoin explicite.

## Restant / non validé

- Mesures sur quatre mondes avec capture des actes au moment de leur émission et deux parties réellement cliquées de 45 jours : **à refaire**. Une bonne histoire produite ne vaut pas une histoire entendue.
- Certaines répliques historiques du moteur peuvent encore se répéter ; la v241 traite surtout l'enveloppe et les chaînes causales, pas chaque phrase du catalogue.
- Les bandes d'enfants avec mémoire sociale propre et leurs conflits autonomes restent à réaliser ; les correctifs de corvées n'en tiennent pas lieu.
- Le poids de sauvegarde pour huit slots n'est pas optimisé dans cette version.
- Le verrou de fenêtre dispose d'un test d'ordre d'exécution DOM simulé ; un test manuel ou navigateur chronométré à 320 ms après un rendu lent reste nécessaire.
- La Liste des Brûleurs ne sera pas codée tant que les critères d'audit ne sont pas confirmés.

## Vérifications effectivement exécutées — 25 octobre 2026

- `node src/build/validate-javascript.mjs` : **réussi**, 358 modules JavaScript conformes, 57 ressources runtime déclarées et référencées, 0 erreur de syntaxe.
- `node src/tests/run-tests.mjs` : **1 076 tests réussis, 0 échec**, en **16 lots distincts et non chevauchants** (`TEST_SHARD_COUNT=16`, indices 0 à 15) sur les sources définitives. Les tests n'ont pas été exécutés en une unique passe ininterrompue ; 34 tests ciblés des voix v239, réactions v240 et voix v241 sont également passés.
- `node src/build/build-story.mjs --tweego ... --storyformats ... --output ...` : **réussi avec Tweego 2.1.1** ; un HTML complet compilé, 57 ressources placées dans le build de test. Le répertoire `build/` de test ne fait pas partie du ZIP livré.
- Le test `tests/browser-save-reload.mjs` a été **tenté et reste NON VALIDÉ** : la politique de Chromium de cet environnement bloque explicitement `http://127.0.0.1` (erreur `PERSISTENT_ORIGIN_UNAVAILABLE`), avant la sauvegarde. Cette limite ne prouve pas de défaut de sauvegarde dans le jeu. Le verrou à 320 ms n'a pas été validé avec de vrais clics chronométrés ici.
- Pas de nouveau protocole de 45 jours joué dans Chromium ni de nouvelle évaluation des quatre mondes et de la mémorabilité après patch. **La Liste des Brûleurs reste bloquée** jusqu'à validation des critères définis dans le document de spécification v241.
- Les droits audio conservent **deux sources non résolues ou restreintes** d'après l'audit du build : diffusion commerciale toujours déconseillée jusqu'à règlement des licences.

La v0.1.240 est conservée comme base de comparaison, et le format de sauvegarde `v3` reste inchangé.
