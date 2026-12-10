# SOUPIR: The Bastion — v0.1.224

## Base et livraison

- Base officielle précédente : `v0.1.223`.
- Nouvelle version : `v0.1.224` (`src/version.json`, source unique pour l'affichage et le build).
- Archive de livraison : **dossier `src/` complet uniquement** ; aucun `build/` compilé.
- Les romans, couvertures, sons, illustrations et autres ressources de la version précédente restent intacts.
- Format des sauvegardes : `v3`, inchangé. Les nouveaux champs optionnels sont stockés dans les dossiers persistants déjà existants.

## Témoignages et accusations

- Un dossier de bouc émissaire choisit une personne adulte **déjà présente** dans la population, de préférence liée au lieu de l'incident ou à l'accusé. Le témoin est fixé dans le dossier ; il n'est pas tiré de nouveau après une sauvegarde.
- Sur la place centrale ou au Conseil, le joueur peut demander au greffier une audition (45 minutes), puis déposer ou retenir cette déclaration (15 minutes).
- Les liens, la confiance, la rancune et la peur influencent le témoignage. Une personne qui n'était pas sur place ne prétend pas avoir vu les faits : elle ne fournit que des ouï-dire, de moindre poids.
- Une déposition défensive ou accusatrice peut faire bouger la pression du Conseil, sans jamais établir la culpabilité réelle. Une déposition visant A ne constitue pas une preuve contre B si le joueur déplace l'accusation.
- Les paroles et décisions sont enregistrées dans `EventLedger`, avec leurs participants et des traces dans les biographies. Aucune connaissance privée du joueur n'est accordée sans l'avoir découverte.

## Conséquences différées

- Un accusé que le joueur a dénoncé ou fait accuser peut alimenter des rumeurs hostiles et faire chuter sa réputation quelques jours après le verdict.
- L'accusé que le joueur a défendu peut apporter une aide sincère (de petits jetons prélevés sur son portefeuille réel, ou une parole qui soutient la réputation), ou garder de l'amertume si la condamnation a été prononcée.
- Le silence devant une punition peut laisser une relation froide.
- Un témoin hostile dont les propos ont été remis au Conseil peut subir des pressions ultérieures de l'accusé. La relation **entre les deux habitants** change et une rumeur peut circuler.
- Une rencontre ultérieure, jusqu'à 60 jours après le jugement et y compris au jour 30, fait référence à ce passé. Le joueur peut assumer ses propos ou éluder ; ce choix n'est applicable qu'une fois.
- Les effets sont plafonnés et traités une fois par dossier, sans simulation sociale quotidienne à grande échelle.

## Canon et sûreté de la narration

- Sources d'ambiance : *SOUPIR*, tome I, chapitres 4, 7 et 13 ; dialogues et situations du jeu sont originaux.
- Les nouveaux témoignages, pressions et représailles n'impliquent que des adultes présents, disponibles et identifiés.
- Un témoin ne se transforme jamais en enquêteur omniscient : ce qu'il croit, ce que décide le Conseil et les faits restent séparés.
- Textes de l'interface en français, anglais, espagnol et hongrois.

## Validation

- Validation du manifeste et de l'architecture JavaScript, et compilation Tweego de la version complète.
- Tests ciblés des systèmes narratifs récents (v0.1.221 à v0.1.224), dont audition, dossier, ouï-dire, persistance au jour 30 et exclusion des mineurs.
- Tests automatisés Chromium/SugarCube sur les boutons, le verdict et la conversation différée.
- La suite historique intégrale et les essais sur appareil Android ne sont pas déclarés validés tant qu'ils n'ont pas été exécutés en entier.
