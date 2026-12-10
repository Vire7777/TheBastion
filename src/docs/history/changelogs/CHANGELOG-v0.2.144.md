# SOUPIR: The Bastion — v0.2.144 : troisième passe d'édition narrative

**Base : v0.2.143 complète.** Livraison littéraire incrémentale, sans nouvelle mécanique ni migration de sauvegarde.

## Histoires complètement reprises (7)

- `bottle_ledger` — trafic de mycélium, dettes, fournitures de l'infirmerie et loyauté inconfortable
- `shared_key` — disparition d'outils, culpabilité partielle, soupçons et dénonciations
- `weighted_scale` — fraude à la pesée et conséquences pour les autres acheteurs
- `quarantine_mark` — diagnostic incertain, restriction et réputation abîmée
- `council_stool` — service domestique et réparation inégale entre quartiers
- `common_rope` — conflit concret entre la logistique du dépôt et une veillée funèbre
- `verrier_story` — récit d'expédition, exagérations et prudence médicale

**66 entrées `TEXT` et `RESULT`, avec 4 traductions chacune, soit 264 passages localisés.** Tous les choix, conditions, coûts, temps, effets, personnages et itinéraires narratifs sont inchangés. Les titres, labels et noms de scènes sont conservés. Les 28 histoires travaillées en v0.2.142–143 ne sont pas retouchées.

Les répliques cherchent à donner aux habitants des préoccupations et interactions propres : détails concrets, contrastes de voix, silences, maladresses, disputes et hésitations. Les textes sont prolongés uniquement lorsque la scène le justifie. Aucune validation par quatre relecteurs natifs n'est prétendue.

## Suivi et compatibilité

- Relevé intégral des avant/après : `src/reference/editorial/v0.2.144/AVANT_APRES.json`.
- Le contrôle `src/tests/qa-narrative-rewrite-144.mjs` vérifie le nombre d'histoires, les scènes, les choix, les quatre langues, le texte publié et la couverture complète des sept histoires.
- Le code du moteur, les trois romans, les assets graphiques et sonores, les passages, les feuilles de styles, la sauvegarde et les systèmes sociaux restent inchangés.
- Reste à compléter : 15 histoires persistantes entièrement non modifiées et les portions non traitées des 16 histoires partiellement reprises en v142, puis les 102 types d'événements contextuels et autres contenus dynamiques.
