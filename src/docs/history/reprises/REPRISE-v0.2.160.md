# SOUPIR: The Bastion — continuité narrative v0.2.160

**Base exclusive : archive source intégrale v0.2.159**, SHA-256 `2f847111707dac701668ab1f13ab8f14eb5624dfd1864037de37a1c8036e79ed`.

Cette passe traite **la mémoire politique** : de vieux alliés se croisent après un vote divergent, des accords tiennent sans imposer l'amitié, des pétitions rappellent les limites d'une mesure ancienne, et une politique réellement remplacée garde une trace au registre.

### Contrat narratif

- Trois registres : rencontre entre deux conseillers **réellement présents**, témoignage écrit issu d'une pétition **réellement déposée**, ou archive d'une **décision effectivement enregistrée**.
- Aucune scène autonome ne met de paroles dans la bouche d'un conseiller absent, décédé ou qui ne siège plus ; elle ne transforme pas un bulletin en nouvelle relation, ne modifie pas le résultat d'un vote et ne crée ni PNJ, ni témoin, ni audience fictive.
- Aucun nouveau champ de sauvegarde : `setup.CouncilPolitics099.memoryMoment(politics)` relit uniquement `publicPolitics099.breaks`, `autonomy098.pacts`, `autonomy098.ties`, `politics.history` et `civicAffairs093.cases` déjà conservés.
- Une nouvelle alliance active prévaut sur la mise en scène d'une vieille rupture ; l'ancienne rupture reste au registre.
- Les scènes sont **facultatives** et limitées à l'affichage du Conseil aux heures de bureau. Elles n'ajoutent pas de temps d'action, d'option au joueur, ni d'effet de relation.

### Écriture

- **23 nouvelles clés × FR/EN/ES/HU = 92 passages localisés** ; dialogues courts, silences, embarras, humour et registres officiels qui résistent au triomphe affiché des votes.
- Chaque type de trace dispose de conditions de déclenchement précises. L'absence de preuve n'est pas comblée par une anecdote.
- Le souvenir de « soupe à l'eau » et les textes déjà réécrits en v0.2.157–159 restent intacts.

### Tests

Voir `tests/suites/council-memory-narrative-160.test.mjs` : quinze scénarios couvrant les branches réelles et fausses, présence physique, expiration des traces, remplacement d'un pacte, compatibilité avec une ancienne sauvegarde, affichage réel dans l'interface et interpolation dans les quatre langues.

Validation de la livraison : 265/265 tests ciblés en trois lots, audit structurel 6/6, audit i18n 51 508 traductions / 12 877 clés, compilation Tweego reproductible. Suite narrative élargie : 191/192, un échec ancien du test v090 hors Conseil (déjà présent en v0.2.159). Chromium non certifié : erreur de navigateur avant chargement du jeu. Suite intégrale non exécutée.
