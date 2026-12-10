# SOUPIR — protocole reproductible V4, métiers qualifiés × personnalités actives

**Version du protocole :** `SOUPIR_BENCHMARK_STANDARD_V4_2026-11-10`. Base jeu : v0.2.113. Ne jamais modifier les fichiers V1/V2/V3 épinglés : ils documentent les anciens essais, même lorsque leurs limites sont désormais connues.

Deux axes **indépendants** : les 26 parcours professionnels V3 × trois personnalités (Habitué, À l’écoute, Explorateur fidèle). Aucun discret, isolé ou passif. Cinq graines A–E, horizons 30, 100, 300 jours. Chaque cellule suit le comportement social de sa personnalité et les actions professionnelles de son métier.

## Compétences initiales adaptées au métier

La création du personnage suit les véritables règles du jeu : âge légal correspondant à l’ancien métier, choix d’occupation, passé, trait professionnel, affectation des points de compétences via `CharacterCreation.addSkillPoint()` et plafonds réglementaires. Aucun métier n’est attribué gratuitement. Exemples : Forgeron = ancien forgeron, métal, artisanat, trait Inventif ; Artiste = récupération, fabrication, estimation et Esprit artistique ; Mafieux recouvreur = contrebande/monde souterrain, persuasion et intimidation ; conseiller = ancien conseiller politique d’au moins 30 ans, éloquence et persuasion.

Le choix des compétences est identique pour les trois personnalités d’un même métier. Ce n’est **pas** une troisième personnalité cachée. Les refus de recrutement, examens, missions, incidents, dépenses et rencontres sont décidés par les API du jeu et conservés tels quels.

## Logement et garde

Une personne médicalement admise peut être recrutée au marché comme vendeur ou coursier sans logement. Un logement reste nécessaire lorsque l’action elle-même exige un domicile, notamment pour l’atelier d’artiste : **un lieu de travail n’est pas un prérequis d’embauche**. Le service de garde retourne `true` lorsqu’une journée a effectivement été terminée, même si l’évaluation professionnelle est médiocre, et `false` avant tout service réel, en cas de report ou d’interruption.

## Limites

Le banc V4 réutilise le système de visites publiques et les actions professionnelles du V3. Les parcours non encore automatisés au V3 le restent : aucune confirmation artificielle de carrière. L’horloge synthétique ne remplace pas des essais avec faim, eau, fatigue, dettes, loyer et déplacements réels.

## Reprise dans une autre conversation

Depuis `src/` :

```sh
node tests/benchmark-standard-v1/verify-contract.mjs
node tests/benchmark-standard-v2/verify-contract.mjs
node tests/benchmark-standard-v3/verify-contract.mjs
node tests/benchmark-standard-v4/verify-contract.mjs
node tests/benchmark-standard-v4/matrix-v4.mjs --world B --career forgeron --personality a-lecoute --days 30 --out /tmp/test-v4.json
sh tests/benchmark-standard-v4/run-matrix-v4.sh /tmp/bench-v4 30
```

Ne jamais prétendre avoir exécuté la matrice complète (390 cellules par horizon) avant d’avoir effectivement inspecté les 390 fichiers JSON. Pour les histoires réellement perçues, utiliser exclusivement l'analyseur V1 gelé sur `deliveredStoryRecords`.
