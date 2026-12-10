# SOUPIR: The Bastion — v0.2.151 (17 novembre 2026)

Base exclusive : **archive source complète v0.2.150**, empreinte SHA-256 `4f08fe13f362b1a3ee706f88fde5e57f539ac4a196dfb43f577b4a57f19afb7e`.

## Réécriture des six rencontres des Bas Quartiers

| Type enregistré | Périmètre repris | Clés |
| --- | --- | ---: |
| `lower_extortion` | Ouverture, refus, choix d'un objet, paiement, issues sociales, huit conclusions de combat, ellipse de contrainte et neuf feedbacks | 28 |
| `lower_street_provocation` | Ouverture, défi et sept conclusions | 9 |
| `lower_found_money` | Découverte, accusation, restitution, départ, dix issues sociales et un feedback | 17 |
| `lower_children_beating` | Ouverture, intervention et départ | 3 |
| `lower_children_parent_followup` | Père reconnaissant ou hostile, et leurs conclusions | 4 |
| `lower_hungry_cat` | Ouverture, départ et deux récompenses possibles | 4 |
| **Total** | **55 passages narratifs et 10 feedbacks, dans quatre langues** | **65** |

**260 textes localisés FR/EN/ES/HU** ont été revus. Les anciens et nouveaux textes sont conservés intégralement dans `src/reference/editorial/v0.2.151/AVANT_APRES.json`.

Les dialogues donnent aux personnages des préoccupations immédiates et des réactions concrètes. Les échecs ne débouchent plus systématiquement sur une maxime ou un résumé abstrait. La dureté du quartier demeure ; les gestes d'aide ne garantissent pas une réponse reconnaissante.

Corrections de cohérence rédactionnelle : groupe de racketteurs potentiellement mixte et événement répétable, identité du père expliquée par son dialogue, disparition du saut fictif au soir dans la conclusion reconnaissante, propriété des jetons laissée incertaine, objets rendus seulement dans la branche qui les retire réellement. La provocation ne décrit pas une mort en l'absence d'un tel résultat du moteur. Les récompenses du chat restent exclusives.

## Invariants et anciens tests

Seuls les quatre modules de textes des Bas Quartiers changent parmi les 563 modules JavaScript du jeu. Les clés, boutons, titres, conditions, distributions de PNJ, effets, montants, durées, sauvegardes et moteurs sont conservés. Les variables de substitution et les macros de genre des 260 textes gardent la même structure.

Huit anciens audits éditoriaux acceptent désormais la version 151 tout en conservant leurs vérifications de contenu. Dans le test existant sur les feedbacks, deux assertions qui imposaient des phrases françaises exactes sont remplacées par un contrôle de distinction entre succès et échec dans les trois modes et les quatre langues. Les contrôles de présence, routage et affichage du feedback restent en place. Aucun nouveau test ne recopie les nouvelles phrases comme valeur attendue.

## Suivi éditorial rectifié

La campagne v149–v151 couvre désormais **18 types**. Le registre chargé contient **104 définitions**, et non les 102 annoncées précédemment. Aucune exclusion historique documentée ne justifie l'ancien nombre.

Les 86 types hors de ces trois lots ne sont pas tous littérairement intacts : ils comprennent les deux enquêtes d'atelier déjà revues, quatre points d'entrée vers les 50 histoires persistantes déjà reprises, et des scènes partiellement retouchées avant v149. L'inventaire nominatif et les statuts distincts figurent dans `COUVERTURE_CONTEXTUELLE.json`. Ne pas remplacer ce suivi par une simple soustraction.

## Validation et limite navigateur

Voir le rapport de livraison et le paquet QA pour les résultats effectivement exécutés sur la source finale. La récupération de v150 a d'abord été prouvée par recompilation à l'identique avec Tweego 2.1.1 / SugarCube 2.30.0.

Chromium 156.0.8078.79 est installé, mais le lancement automatisé local est refusé avant chargement (`socket() failed: Operation not permitted`) ; la surface navigateur disponible refuse également l'ouverture du fichier local par politique explicite. **Aucun test navigateur réussi n'est revendiqué pour v151.** Les résultats Chromium historiques ne sont pas réutilisés comme nouveaux résultats. Le kit de reprise contient Tweego, ses formats et un lanceur reproductible ; Chromium doit être disponible séparément dans un environnement autorisé.

La réécriture de l'ensemble du jeu demeure en cours. Repartir de l'archive source **v0.2.151** pour le prochain lot.
