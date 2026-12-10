# SOUPIR: The Bastion v0.1.238 — correctifs et tests

**Base entrante :** src complet v0.1.237. **Nouvelle base officielle livrable :** src complet v0.1.238. Version déclarée uniquement dans `src/version.json`. Format des sauvegardes : v3 (inchangé).

## Corrections implémentées

1. **Rumeurs dans les quartiers.** `Rumours.renderDistrictPanel` transmet maintenant au constructeur de boutons le groupe DOM retourné par `DistrictUI.renderActionGroup`, et non `group.actions` inexistant. Les boutons d'écoute et de connaissance apparaissent hors de la place centrale.
2. **Clics en rafale.** Le verrou de transition utilise `event.timeStamp` converti en temps absolu (selon `performance.timeOrigin`) au lieu de comparer l'instant de traitement tardif après un blocage de rendu/sauvegarde. Il supprime les événements physiquement déclenchés pendant la fenêtre de 275 ms, même traités plus tard.
3. **Sanctions suivies d'effets.** La date de fin des pressions est explicitement enregistrée lors de leur résolution ; le nettoyage à cinq jours part de cette date et n'efface plus la preuve avant la décision tardive. Une plainte du joueur confirmée peut désormais programmer une suite `sanctionAftermath`, liée à la décision réellement enregistrée, avec contrôle de majorité et file idempotente.
4. **Répliques de suites.** Correction des voix `actor.alt1` / `target.alt1` de `theftConfrontation`, `recoveryStrain`, `recoveryProgress` dans les quatre langues, afin que victime, voleur, soignant et personne en sevrage ne racontent pas des actes inversés.
5. **Carnet et montants.** Les aides en jetons enregistrent la valeur effectivement dépensée dans les perceptions du joueur ; les passages `Vous donnez {amount} jetons` ne restent plus avec un placeholder brut.
6. **Questions posées aux enfants.** Le menu demande quelles corvées on leur impose plutôt qu'un métier d'adulte ; réponses sur l'élevage d'insectes, l'eau des filets, les plaques de mycélium et l'apprentissage des Rondes. La violence sociale n'est pas édulcorée ; toutes les protections sexuelles liées à l'âge restent inchangées.
7. **Cadence de la vie sociale.** Le tirage du budget d'actions quotidiennes utilise désormais les canaux déterministes de la graine de partie, pour ne plus reproduire artificiellement les mêmes jours calmes dans tous les mondes.
8. **Mémoires, rancunes, accords.** La disponibilité du témoignage de rancune inclut la connaissance par le joueur de la charge publique ou du verdict, sans lui donner accès à des motifs cachés ; élimination de quelques coquilles et accords signalés par l'audit.
9. **Tests.** Nouvelle suite de cinq assertions spécifiques à la v238. Le smoke navigateur hérité est partiellement adapté aux vraies transitions en attendant la vérification manuelle complète.

## Vérifications réellement réalisées

- `node src/build/validate-javascript.mjs` : **réussi** ; 356 modules, syntaxe, manifeste, traductions et 57 assets validés.
- `node src/build/build-story.mjs --tweego ... --output .../SoupirTheBastion.html` : **réussi**, Tweego 2.1.1, sortie HTML compilée, 57 assets intégrés/stagés.
- `node src/tests/run-tests.mjs`, via `TEST_SHARD_COUNT=8` et index 0 à 7 : **1 042 / 1 042 réussis**, zéro échec. Ce sont huit processus Node avec fixture, pas une exécution unique ni une partie de survie jouée.
- Chromium : le smoke de DOM injecté a validé les premières séquences (bibliothèque, prologue, traductions, cadeaux, dettes, événements et enquêtes), puis **s'est interrompu sur une assertion de persistance de fenêtre**, dont le clic programmatique immédiat est encore avalé par le nouveau verrou. **Le smoke navigateur complet n'est pas validé.**
- Test sur origine HTTP locale avec vrai Web Storage : **non validé**, la politique du Chromium disponible bloque `127.0.0.1` (`PERSISTENT_ORIGIN_UNAVAILABLE`). Ne pas annoncer que F5/sauvegardes ont été certifiés dans ce navigateur.

## Prochaines étapes non livrées dans cette archive

- **v0.1.239** : discussions spontanées entre PNJ, rumeurs localisées sur les suites, témoignages de mémoire plus précoces, continuités audibles et vérifiées dans une partie de 45 jours.
- **v0.1.240** : biographies moins répétitives, autres conséquences de l'aide du joueur, mémoire des bandes d'enfants, voix situées et contextualisées ; anomalies résiduelles de grammaire FR/HU.
- **Liste des Brûleurs : non implémentée.** Attendre le critère de validation des destins audibles et conserver l'ambiguïté indécidable autour de Matej, Maja et Jure. Aucun ciblage mécanique fondé sur l'affection du joueur pour un PNJ. Aucun contenu sexuel impliquant un mineur.

## Contrat de l'univers

La Mange-Douce est une masse prédatrice, non une drogue ; les Verriers sont des hybrides plante/animal/champignon ; les Ignifères sont de petits lézards. Le Bourdon, les Crocheuses, les Rondes, les plaques de mycélium et la pâtée d'insectes demeurent le fond du quotidien. Les mineurs peuvent subir ou commettre d'autres violences ; ils n'entrent dans aucune mécanique sexuelle.
