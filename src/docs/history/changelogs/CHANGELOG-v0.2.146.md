# v0.2.146 — passe littéraire VI, scènes de pouvoir et de vie collective

Date : 16 novembre 2026. Base intégrale : sources officielles v0.2.145.

Réécriture de l'ensemble des ouvertures, variantes, issues et conclusions de **six histoires persistantes** dans **quatre langues** : FR, EN, ES, HU. Il s'agit de 63 entrées TEXT/RESULT, soit 252 formulations localisées relues et modifiées. Aucun intitulé de choix ni aucune règle n'ont été touchés.

- `sealed_list` : listes de stocks contournées contre paiement, puis contrôle de pansements récupérés.
- `burner_receipt` : double taxation de la même cargaison et arbitrages entre publicité, négociation privée et silence.
- `price_of_silence` : salle commune chauffée grâce à un financeur dont les salaires impayés font l'objet d'une plainte.
- `mycelium_offcuts` : chutes de mycélium utiles aux portes des logements, conflits d'attribution et favoritisme.
- `missing_bell` : cloche d'alarme muette, demandes de pièces refusées et choix entre réparation et relais humains.
- `ronde_manifest` : disparition lors d'une récolte de Rondes et déclaration administrative susceptible de supprimer un salaire dû.

Les scènes sont volontairement de longueurs différentes : dialogues familiers, humour sec, hésitations, petites contrariétés, deuil, culpabilité et décisions intéressées. Aucun personnage ne doit devenir un simple distributeur d'objectifs. Les fins des choix sont elles aussi réécrites, sans créer d'effets supplémentaires.

Le registre des histoires `10-living-stories-data.js` est **identique octet pour octet** à v145. Les 50 histoires, 119 scènes, 305 choix, leurs conditions, coûts, effets et variables de sauvegarde sont conservés. Tous les ouvrages, images, sons, autres textes et modules de gameplay sont inchangés. Les anciens tests de livraison v142–v145 acceptent simplement la nouvelle valeur de version ; leurs assertions de contenu restent actives.

Le détail avant/après est conservé dans `src/reference/editorial/v0.2.146/AVANT_APRES.json`.

### Validation

- Compilation Tweego 2.1.1 / SugarCube : réussie.
- JS : 563 modules, validation et routes d'événements sans erreur.
- Traduction : 12 817 clés par langue / 51 268 traductions et variables vérifiées.
- Gate QA : 6/6.
- QA éditorial des v142–v146 : succès, nouveaux enregistrements et graphe validés.
- Node : deux lots ciblés disjoints (120 + 30), tous réussis ; la sélection générale des 518 tests a dépassé le délai sur un test de long terme, elle n'est **pas certifiée**.
- Chromium : ouverture et clic des deux enquêtes de l'atelier ; ouverture des six récits de cette passe dans chacune des quatre langues, rendu de leurs premières réponses en français, rendu mobile, galerie et persistance de fil en mode isolé. Stockage natif Windows/Android non testé.

### Reprise

Il reste **4 histoires persistantes encore intactes** (`empty_chair`, `borrowed_stamp`, `priority_bed`, `grain_of_proof`), des compléments pour les 16 histoires partiellement réécrites en v142, ainsi que les 102 événements contextuels et les autres textes du jeu. La réécriture globale n'est pas terminée. Repartir exclusivement du ZIP source **v0.2.146**.
