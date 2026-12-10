# SOUPIR: The Bastion — v0.2.153 · Passe dramatique ciblée

**Base intégrale : v0.2.152.** Cette version est un essai éditorial approfondi, et **ne prétend pas avoir repris à ce degré les 104 événements**.

## Diagnostic

Comparaison d'un échantillon des textes v151→v152 : plusieurs réécritures ont nettoyé la prose et remplacé des commentaires abstraits par des gestes, mais le changement n'a pas toujours enrichi les personnages. Une scène courte peut être plus lisible, sans pour autant produire de tension dramatique ou montrer des personnalités distinctes.

## Événements réellement retravaillés

1. `long_condemned_housing` — le propriétaire a une crainte légitime de la contamination, les locataires sont divisés, et les Rondes / Crocheuses surgissent dans leurs inquiétudes. L'ouverture reprend la proposition littéraire faite par l'utilisateur.
2. `long_condemned_housing_followup` — une nuit passée sur place, les discussions interrompues, l'angoisse du retour et des conclusions qui montrent des actes concrets plutôt qu'une morale.
3. `long_dead_worker_wage` — le créancier défend aussi sa propre capacité à prêter, un témoin s'insurge, la vérité sur l'emprunt reste **cachée jusqu'à l'examen réussi**, chaque partage conserve ses montants.
4. `upper_private_dinner` — un invité pense à ses placements, un autre à sa sœur dans les Bas Quartiers, l'hôte tente de maintenir les convenances. Les mesures peuvent porter sur nourriture, eau ou outils.
5. `upper_private_dinner_announcement` — les conséquences restent celles des cinq issues possibles et du moteur ; la divergence sociale se poursuit dans les dialogues publics.

**31 clés narratives modifiées dans 4 langues = 124 valeurs FR/EN/ES/HU.** Aucune modification des actions, probabilités, compétences, réactions de réputation, montants ou états du jeu.

## Critères de cette passe

- *Voix distinctes* : ne pas réduire les habitants à une seule position. La peur d'un père, l'exaspération d'une voisine et la responsabilité du propriétaire peuvent s'opposer sans qu'une voix ait forcément raison.
- *Lore vécu* : le Bourdon, les Rondes, les Crocheuses, les règlements, la pénurie et la dette n'apparaissent pas comme des définitions, mais comme des préoccupations dites entre habitants.
- *Conséquences observables* : seules les réactions et issues que le moteur permet de garantir sont déclarées comme des faits. La crainte d'un monstre n'est pas son apparition effective.
- *Économie de la voix narrative* : la morale n'est pas dictée au joueur ; la question reste ouverte quand elle l'est réellement.
- *Gestion des branches* : un examen réussi donne des informations qu'un examen incertain ne donne pas ; le retard ne promet pas une sécurité permanente.

## Résultats techniques

- Deux compilations Tweego identiques : HTML SHA-256 `8fc9651f8f411d4a1cbbd75456e97c763a7847843c8224ff321fd43bed45109e`.
- Manifest JavaScript et QA gate : **PASS**.
- Neuf audits éditoriaux historiques : **PASS** (huit listes de versions prolongées à v153, critères conservés).
- i18n complet : **PASS** ; les 31 clés ont leurs quatre versions et les mêmes variables.
- Huit régressions d'affichage : **PASS** sur les noms et montants en quatre langues.
- Quatre tests fonctionnels directement pertinents : **PASS**, dont scènes du logement, dîner et contexte du salaire.
- Le *check* automatique complet du kit a **dépassé la durée autorisée** à l'entrée des tests ciblés de grande taille. Il n'est donc **pas** compté comme un succès global ni comme 765 tests passés. La suite générale de 2 821 tests n'a pas été rejouée.
- Pas de validation interactive Chromium/F5/Android.

## Limites littéraires

Ce n'est pas une démonstration que toutes les histoires sont désormais humaines. Le jugement littéraire ne se réduit pas au nombre de lignes ou de dialogues ; un événement à forte présence humaine doit conserver des contradictions crédibles au-delà du premier paragraphe. Les autres événements de v152 sont inchangés et peuvent encore bénéficier du même examen.

Voir `AVANT_APRES.json` pour les 31 différences exactes, dans les quatre langues, et `VERIFICATIONS.json` pour le bilan technique.
