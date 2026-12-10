# SOUPIR: The Bastion — Reprise narrative du Conseil v0.2.157

**Base exclusive : archive source intégrale v0.2.156.** Les livres canoniques et leurs fichiers restent inchangés.

## Objectif et périmètre

Première passe **littéraire et ciblée** sur la politique du Conseil. Il ne s'agit **pas** d'affirmer que l'ensemble des dossiers d'enquête, des interfaces administratives et des dialogues du Conseil est désormais réécrit.

- 18 témoignages des six profils de fondateurs (trois épisodes par rôle) : abri, défense, réserves, nourriture, négociation et soins. Les voix ont été différenciées ; les souvenirs peuvent être maladroits, drôles, cruels ou brefs.
- 6 prises de position contextuelles des fondateurs en séance, distinctes de leurs entretiens plus généraux ; variables `{name}` et `{axis}` préservées.
- 8 scènes de débat de candidature conditionnées par deux thèmes (entraide / ordre public), deux dispositions du rival et la présence ou l'absence de conseillers réellement témoins. Remplacement de la scène unique répétitive de la v0.2.156. Les anciens enregistrements incomplets utilisent encore la clé générique historique.
- 5 textes relatifs à la destitution / maintien d'un conseiller cumulant une charge clandestine et au sacrifice volontaire pour un convoi des Brûleurs. Ils sont écrits comme des comptes rendus accessibles ultérieurement, sans prétendre que le joueur était physiquement présent.

**Bilan : 37 clés narratives concernées** (29 réécrites, 8 nouvellement créées) × 4 langues = 148 valeurs. Un relevé exhaustif avant/après est livré hors du ZIP source.

## Conservations volontaires

Ont été laissés intacts après repérage : les répliques distinctes des conseillers de `council.politics099`, les comptes rendus administratifs de séances et de votes, plusieurs scènes déjà convaincantes des médiations clandestines et des pétitions, les dossiers de carrière d'enquêteur non inclus dans ce lot. **Ne pas gonfler artificiellement un texte qui fonctionne.**

## Compatibilité

- Identités, âges, rôles, relations, votes, calculs de persuasion, probabilités, coûts, récompenses, horaires, déclencheurs et conséquences inchangés.
- Aucune nouvelle entité, foule, ressource ou intervention garantie par le texte.
- Aucun nouvel élément d'état ni changement de schéma de sauvegarde. Le débat consigne les mêmes données qu'avant ; le rendu lit `topic`, `reaction` et `witnessIds` déjà persistés, avec repli sur l'ancien texte pour les enregistrements atypiques.
- Traductions FR / EN / ES / HU complètes, variables de substitution et parité vérifiées.
- Version `0.2.157`, avec toutes les sources précédentes préservées.

## Vérifications relancées

- `build/validate-javascript.mjs` : 563 modules, 0 erreur de syntaxe, 0 clé doublon.
- `build/qa-gate-v052.mjs` : 6/6 vérifications.
- Ciblage politique / traductions : 87/87 tests (dont trois nouveaux tests sur le choix réel des 8 scènes, le repli ancienne sauvegarde et la parité des langues).
- Compilation SugarCube/Tweego 2.1.1 : deux reconstructions identiques.

Non certifiés dans cette passe : totalité des 2 824 tests, visualisation Chromium en jeu, Android et test F5 Windows.

Deux tests généraux déjà en échec avec les sources v0.2.156 restent également en échec sans avoir été modifiés par cette passe : alias anglais non canonique `Brûleurs` dans une scène non politique, et abrègement d'une traduction française du texte `npc.initiative.coercion.result.counterSuccess`. Ils ne sont pas présentés comme des régressions de la v0.2.157.

## Suite éditoriale

Ce lot établit une **direction de ton à relire humainement**, pas une clôture exhaustive du Conseil. Pour une étape suivante : audiences ordinaires, rivalités de coalition, décisions de pénurie, investigations liées à la responsabilité politique et ramifications des conséquences après vote ; conserver les bonnes formulations existantes, sans généraliser le dialogue ou la morale.
