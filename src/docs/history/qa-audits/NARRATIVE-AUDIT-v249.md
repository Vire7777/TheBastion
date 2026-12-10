# SOUPIR: The Bastion v0.1.249 - Audit narratif 45 / 60 jours

**Base :** compilation source v0.1.249 définitive ; simulations terminées de 45 ou 60 jours, aucune extrapolation de parcours interrompu. Tous les résultats ci-dessous proviennent des scripts de simulation exécutant les modules du jeu et les dialogues effectivement produits par le rendu DOM de test côté Node. **Ce ne sont pas 45 jours de clics physiques Chromium.** Le Chromium réel a fait l’objet de tests d’intégration distincts.

## Cinq parties établies de 45 jours - mêmes graines et profil que la référence v248

| Monde | Conversations | Réponses rendues | Histoires connues | Répliques croisant 2 histoires (v248 -> v249) | Épisodes biographiques directs v249 | Habitants impliqués dans 2 histoires multi-actes connues (proxy) | Erreurs |
|---|---:|---:|---:|---:|---:|---:|---:|
| W1 | 61 | 112 | 38 | 2 -> 2 | 4 | 2 | 0 |
| W2 | 42 | 71 | 31 | 0 -> 0 | 1 | 1 | 0 |
| W3 | 55 | 93 | 26 | 0 -> 0 | 4 | 0 | 0 |
| W4 | 54 | 92 | 34 | 1 -> 1 | 2 | 0 | 0 |
| W5 | 56 | 97 | 23 | 0 -> 0 | 4 | 0 | 0 |

- **Total :** 268 conversations, 465 textes rendus, 3 croisements, 15 épisodes biographiques directs.
- **Médiane des croisements : 0 par partie**, contre 0 en v248. **Cible >= 3 : NON atteinte.**
- **Médiane de personnages associés à deux histoires multi-actes que le joueur connaît (toutes sources) : 0**. Cette mesure comprend aussi des faits publics, même si ces personnes ne les ont jamais racontés directement. **La vraie cible de cinq habitants entendus à la première personne sur deux histoires multi-actes n'est pas certifiée par cet indicateur.**
- Le compteur "histoires connues" agrège les diverses découvertes, y compris rumeurs, et ne doit PAS être présenté comme autant d’histoires racontées en personne. La cible de 20 histoires racontées par un protagoniste ne peut pas être certifiée à partir de cet agrégat.
- Les fréquences et la disponibilité des contacts limitent la découverte. Le monde ne doit pas injecter des paroles artificielles pour satisfaire une cible statistique.

## Quatre mondes sociaux autonomes de 60 jours

| Cohorte | Jours | Actes autonomes | Actes avec cause enregistrée | Conversations | Croisements | Épisodes biographiques | Erreurs |
|---|---:|---:|---:|---:|---:|---:|---:|
| W1 | 60 | 65 | 17 | 57 | 0 | 1 | 0 |
| W2 | 60 | 63 | 9 | 61 | 1 | 2 | 0 |
| W3 | 60 | 74 | 10 | 68 | 0 | 3 | 0 |
| W4 | 60 | 73 | 12 | 66 | 0 | 1 | 0 |

**Méthode :** les 60 jours font avancer réellement `NPCAutonomy.onTimeStep`, les faits et leurs chaînes dans `EventLedger`. La survie complète du joueur n’est pas simulée dans cette série. Ces quatre graines sociales sont distinctes de celles de l’ancien audit v248 : ne pas comparer 65 actes ici à 66 actes là-bas comme un gain ou une perte de contenu.

## Trois politiques de joueur appariées sur W1 (45 jours)

| Profil | Jours | Conversations | Croisements | Épisodes directs | Questions de suivi lancées | Histoires connues | Décès |
|---|---:|---:|---:|---:|---:|---:|---:|
| Nouveau venu, curieux | 45 | 54 | 0 | 2 | 0 | 29 | 0 |
| Resident etabli, retours volontaires | 45 | 73 | 4 | 6 | 22 | 48 | 0 |
| Resident etabli, passif | 45 | 0 | 0 | 0 | 0 | 58 | 0 |

Les connaissances de la simulation passive peuvent provenir de scènes publiques ou de faits déjà accessibles : un compteur élevé d’histoires connues n’implique pas qu’un seul protagoniste les ait dites au joueur.

La politique **retours volontaires** est une expérience distincte : elle privilégie les interlocuteurs dont le joueur connaît déjà une histoire (jamais une connaissance cachée), puis clique sur la question de suivi proposée. Elle modifie la stratégie du bot, pas la vérité du jeu. Elle ne constitue donc **pas** une comparaison strictement identique au robot v248. La politique **passive** ne parle pas aux habitants ; ses chiffres de conversation ne doivent pas être assimilés à des paroles entendues.

## Extraits effectivement affichés par le rendu de test

- **W1, jour 17, Yarik Baran (crossing) :** « On a partagé une ration avec moi. J'ai prêté des jetons à quelqu'un. Ce sont deux affaires distinctes. Ne me faites pas dire qu'elles sont liées. Les jetons ne pèsent jamais seulement leur poids. »
- **W1, jour 20, Mara Varga (biographyEpisode) :** « J'ai exercé une pression sur une paie. Voilà. Maintenant, vous pouvez en penser ce que vous voudrez. »
- **W1, jour 26, Yarik Baran (biographyEpisode) :** « J'ai prêté des jetons à quelqu'un. Vous vouliez une réponse. Ne me demandez pas de la rendre agréable. »
- **W2, jour 37, Rado Nedan (biographyEpisode) :** « Le jour 19, j'ai aidé quelqu'un qui traversait le manque. Ça paraît simple dit comme ça. Je vous assure que ça ne l'était pas. »
- **W3, jour 11, Oskar Viden (biographyEpisode) :** « On a retenu une partie de ma paie. Ça paraît simple dit comme ça. Je vous assure que ça ne l'était pas. »
- **W4, jour 13, Jovan Ristic (biographyEpisode) :** « Le jour 13, j'ai aidé une autre personne. » La voix baisse. « Le reste, je préfère le garder pour moi, pour l'instant. »
- **W5, jour 5, Aldo Ostic (biographyEpisode) :** « J'ai partagé une partie de mes rations. » La voix baisse. « Le reste, je préfère le garder pour moi, pour l'instant. »

Ces citations sont des répliques rendues par le moteur de conversation dans un DOM simulé, pas de simples chaînes disponibles dans le catalogue. Elles restent parfois génériques, même après correction des accords, collisions de phrases et répétitions mécaniques.

## Verdict et limites

- **Réussite technique** : pas de défaillance de rendu enregistrée sur les parcours ci-dessus ; nouveaux épisodes et choix de suivi effectivement actionnables ; vérité, connaissances et cooldowns restent uniques et persistants.
- **Avancée éditoriale réelle mais incomplète** : davantage de fragments vécus peuvent être entendus, les phrases assemblées sont complètes et l’option de suivi permet des rencontres volontaires. L’exposition passive des biographies reste insuffisante ; le seuil de clôture narrative v249 n’est pas atteint dans les 5 mondes comparables.
- **Ne pas ouvrir la Liste des Brûleurs sur le seul succès des tests** : l’objectif de crédibilité des biographies doit être jugé par l’auteur avant tout changement de priorité.
- **Méthode navigateur** : les tests Chromium CDP ciblés et smoke sont détaillés séparément ; le véritable F5 d’une origine HTTP avec stockage natif reste non validé dans cet environnement isolé.
- Les secrets, accusations et créances restent des perceptions ; aucune suite absente des faits de jeu n’a été ajoutée par le banc d’audit.

Les parcours bruts et leurs paroles, graines, contacts et chronologies sont fournis dans le ZIP QA distinct.
