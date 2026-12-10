# SOUPIR: The Bastion — Contre-audit / correctifs v0.1.211

**Base officielle precedente :** v0.1.210. **Version livree :** v0.1.211. **Format des sauvegardes :** v3 (inchange). Code cible : Tweego 2.1.1 / SugarCube 2.30.0.

## Correctifs retenus

### A3 et reste de A1 : securite des ages

- `setup.Utils.isAdultPlayer()` consulte **l'age brut du personnage** et refuse les ages manquants, non finis ou inferieurs a 18 ans, avant toute normalisation de personnage. Il ne modifie pas l'etat d'une sauvegarde corrompue.
- `RomanceDates.isAdultParticipant()` applique le controle au joueur ET au PNJ lors de l'ouverture d'une scene intime.
- `NPCDesires.ensure()` et `NPCInitiatives.personAvailable()` utilisent `Utils.isAdult()` : les ages `NaN`, absents ou avec `isMinor=true` ne sont plus admissibles.

### N13 : acces aux sauvegardes avant validation 18+

- La confirmation 18+ est verifiee lors d'un chargement de sauvegarde sur le moteur reel. La presence du seul bouton de chargement ne constitue plus une autorisation.
- Le menu des sauvegardes est masque/bloque avant validation adulte, y compris le chargement depuis le disque.
- Lorsqu'un joueur choisit « Quitter », sa session de navigation `soupir-the-bastion.state` est retiree afin que F5 ne ramene pas dans l'impasse AgeGateExit. Une restauration directe d'une ancienne session ne contourne pas la page d'entree.
- Le consentement reste une **declaration explicite**, pas une preuve d'identite.

### N7 : conversations fermees par navigation ou F5

- Une navigation qui ferme une **modale de conversation** invoque desormais son callback de cloture avant de changer de passage, sans facturer les autres types de modales.
- Une reconstruction silencieuse du contenu de conversation conserve la meme session : elle ne facture rien de nouveau.
- Un marqueur `activeConversationId` est sauvegarde pendant la conversation. Si F5 supprime la modale ouverte sans appeler le callback, `GameModal.settleOrphanedConversation` solde la conversation **une fois** au retour sur un passage et efface le marqueur avant l'avance de temps.
- Deux tests precis verifient que les conversations orphelines sont reglees une fois et que les conversations toujours ouvertes ne sont pas facturees avant leur cloture.

### N5 et N11 : expulsion/deces pendant le sommeil

- `Housing.rest()` et `Housing.sleepOutside()` reverifient l'etat terminal **apres** l'avance de temps. En cas d'expulsion ou de deces, ils ne reviennent plus a une page de logement ni ne distribuent les bonus du sommeil complet.

### N6 : PNJ essentiels et expeditions autonomes

- L'attribution automatique d'equipages ecarte les PNJ avec engagements joueurs actifs : colocataires, medecin et bailleur du logement, superviseurs/mentors references dans les etats de carriere, acteurs d'intrigues actives.
- Pour les sauvegardes v3 ayant deja un de ces PNJ dans un equipage, une expedition desastreuse ne peut plus le selectionner comme mort aleatoire. Les autres membres restent exposes aux risques prevus.
- Cette protection cible les **deces aleatoires d'expedition**, pas tous les deces intentionnels du jeu. Les incoherences provenant d'autres sources de mort ne sont pas modifiees ici.

## Verification effectuee

- **748/748 tests Node** : 12 groupes, 0 echec ; onze tests specifiques v0.1.211 (A3/N13/N5/N6/N7), deux nouveaux tests de recuperation des conversations.
- **Validation architecture/manifeste/JS : OK**, aucune violation ni erreur syntaxique.
- **Compilation Tweego 2.1.1 + SugarCube 2.30.0 : OK**.
- **Smoke navigateur Chromium isole : OK**, verification du prologue 18+, des sauvegardes dans le moteur, des PNJ, de la navigation, des interactions et de l'interface mobile 390 px.
- **Simulation 30 jours Moyen et Difficile : termine sans erreur technique** sur un seul profil de nouvel arrivant par difficulte. Le niveau Difficile reste tres rude (0 jeton, sante 0 au jour 30 dans cet echantillon), ce qui n'est pas une validation de l'equilibrage.
- Les **25 sons OGG et 29 illustrations WebP + favicon** restent inchanges par rapport a v0.1.210.

## Limitations et points restants

- Le vrai rechargement **F5 sous origine HTTP persistante en v0.1.211** et l'APK Android n'ont pas ete testes ici. Le script Windows existant reste necessaire pour valider ces nouveaux scenarios sur un navigateur non restreint.
- N4 (cout de la serialisation des modales), autres problemes du contre-audit (E6/E7/E9, P8, S7-S10, genres et traductions FR), stockage Android robuste et autosauvegardes ne sont pas modifies.
- Le projet de sauvegarde reste en **format v3** ; pas de migration vers v1/v2.
