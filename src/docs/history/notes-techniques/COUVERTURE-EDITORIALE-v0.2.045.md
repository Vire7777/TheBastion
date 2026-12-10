# Couverture éditoriale - v0.2.045

Base : v0.2.044. Cette passe reprend les ensembles spécialisés demandés après la refonte des conversations ordinaires. Le relevé porte sur des clés réellement chargées, pas sur des permutations possibles.

| Ensemble | Clés réécrites | Entrées FR/EN/ES/HU |
|---|---:|---:|
| Enquêtes, témoins, suites et notes associées | 170 | 680 |
| Carrières, services, recrutement et formation | 86 | 344 |
| Quêtes longues et conséquences personnelles | 72 | 288 |
| Scènes rares, croyances et expéditions | 90 | 360 |
| Souvenirs, biographies et carnets | 44 | 176 |
| **Réécritures** | **462** | **1848** |
| Nouveaux refus de témoins | 6 | 24 |
| **Total localisé livré** | **468** | **1872** |

Une traduction est une entrée localisée, pas une nouvelle situation. Certaines clés contiennent plusieurs paragraphes; le nombre de caractères n'est pas un critère de qualité littéraire.

## Enquêtes

Les quatorze dossiers avancés disposent de 144 clés de réponses. 131 sont reprises ici. Les 13 autres sont conservées : deux répliques liées à une contradiction dans la piste du Voilard, onze variantes liées à l'histoire effectivement enregistrée d'une dette d'atelier. Leur texte exact, dans les quatre langues, figure dans `retained-investigation-answers.json`. Leur maintien ne compte pas comme une réécriture.

Les témoignages de l'enquête en série et les suites de dossiers sont également repris. Une menace après un rapport ne prouve pas que l'accusation était fausse; une absence d'observation ne devient pas une preuve d'innocence. Les indices et les conditions de déblocage restent inchangés.

## Carrières et quêtes

La passe couvre les textes indiqués dans le corpus pour la forge, la réparation, l'élevage, le mycélium, la restauration, l'eau, l'entrepôt, l'infirmerie, la caserne et les formateurs. Les dix explications du sergent ont été reprises sans changer le questionnaire ni sa notation.

Les arcs de dette, d'affaires personnelles, de travail, de logement et leurs conséquences utilisent des paroles et des gestes plutôt qu'une conclusion morale imposée au joueur. Les montants, récompenses, échecs et délais sont conservés. Les intitulés d'objectifs et boutons utiles ne sont pas artificiellement allongés pour augmenter le compte.

## Personnalités

Les nouveaux refus d'enquête et les variantes de recrutement religieux utilisent le sélecteur de voix existant. Les paroles restent compatibles avec le refus ou l'acceptation réelle. Les témoignages réussis continuent de dépendre du dossier et de la mémoire connue. Cette passe n'invente pas un nouveau système de personnages et ne rend pas chaque paragraphe descriptif sensible à tous les traits d'un PNJ.

## Sources durables

`specialised-corpus.json` est le corpus exact en quatre langues. `text-contracts.json` conserve les variables et accords d'origine. `witness-voices.json` décrit les six refus et leurs registres. `coverage.json` donne la liste des clés par ensemble. Les comparaisons avant/après et les sources de rédaction sont dans le kit QA.

Les dix clés `living.*` reprises ici sont aussi modifiées dans six fichiers `build/narratives/*.txt`, car ces sources régénèrent les dictionnaires lors de la compilation. Modifier seulement le JavaScript généré ne suffit pas.

## Limites exactes

Cette livraison traite les cinq familles laissées en attente avec le périmètre énuméré ci-dessus; elle ne prétend pas remplacer toutes les 11 000 et quelques clés du dictionnaire. Des textes déjà révisés, des scènes déjà convaincantes et des libellés fonctionnels sont conservés. Les romans et manuscrits de l'auteur ne sont pas retouchés. Une relecture humaine native exhaustive dans les quatre langues n'est pas revendiquée.
