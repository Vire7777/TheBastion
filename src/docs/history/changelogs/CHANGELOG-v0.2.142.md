# SOUPIR: The Bastion v0.2.142 — première livraison de la réécriture littéraire

**Base intégrale :** v0.2.141, sans suppression de fichiers ni remise à zéro des sauvegardes.

## Objectif littéraire

Donner la priorité aux scènes humaines plutôt qu'à la transmission immédiate d'un problème au joueur. Les habitants doivent avoir des préoccupations, des gestes, des rythmes et des désaccords propres ; les choix peuvent rester modestes ou dérangeants. Aucune obligation de ton chaleureux, de morale ou de fin heureuse. Les scènes déjà justes sont préservées.

## Contenu réellement repris

- **Atelier artistique (2 enquêtes)** : introductions approuvées par l'auteur (« La réserve s'est vidée », « Les œuvres disparues »), dialogues d'enquête, témoignages, rencontre avec Marek et résolutions révisés dans les quatre langues.
- **Vie persistante (16 histoires touchées)** : 25 enregistrements narratifs (ouvertures et certaines issues) retravaillés dans `src/build/narratives/`, français, anglais, espagnol et hongrois. Exemples : « Une chanson sans les paroles », « Le dernier raclage », « La mauvaise plaisanterie », « Quelqu'un doit rester », « La lettre qui ne part pas », « Le manteau à trois propriétaires », « Les heures des autres », « Ce qui grouille sous la porte », « Une pincée pour la fête », « Le prix de la souplesse », « Tant qu'elle tourne » et « Le fond de la citerne ».
- **Événements contextuels (2)** : « Quatre jetons ou six » et « Le mur derrière la tapisserie », y compris plusieurs conclusions, retravaillés dans les quatre langues.
- **Correctif d'interface v141** : la traduction du bouton de récupération brutale des œuvres et celle du texte de résultat partageaient la même clé `artworks.recover.force`. La seconde est devenue `artworks.recover.forceResult` et l'appel de résultat a été adapté dans le moteur, pour que le bouton ne soit plus remplacé par un paragraphe narratif.

**Relevé exact, sans approximation :** `SOUPIR_v0.2.142_AVANT_APRES.json` dans le paquet QA ; 129 entrées de fichiers modifiées, dont 25 lignes de récit quatre-langues. La liste complète des identifiants retravaillés dans ce fichier fait foi ; les exemples ci-dessus n'établissent pas une couverture exhaustive de tous les parcours.

## Invariants

- 50 histoires persistantes, 119 scènes et 305 choix toujours enregistrés ; graphes, conditions, minutes, gains et pertes, réputation, casting et sauvegardes inchangés.
- Quatre langues présentes avec mêmes variables de substitution dans les récits retravaillés.
- Pas de nouvelle carrière, monnaie, statut, quête ni calendrier.
- Romans, illustrations, droits audio, modèles de population et algorithmes de simulation laissés intacts.

## Limites de couverture — à ne pas masquer

Ceci est **une première livraison contrôlée et non la réécriture intégrale** demandée pour tous les textes. 34 des 50 histoires persistantes n'ont pas été touchées ; dans les 16 histoires concernées, certaines scènes secondaires ou conclusions restent en version précédente. Les 102 types d'événements contextuels et les milliers d'autres textes dynamiques, intimes, de métier, de dialogue ou d'interface devront être examinés en lots suivants. Une revue automatique des clés ne garantit pas leur qualité littéraire.

Le jeu n'est pas certifié Android ; le test et le suivi précis de chaque branche demandent encore une revue humaine. Les résultats QA du lot sont documentés dans le rapport de livraison.
