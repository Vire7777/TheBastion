# SOUPIR: The Bastion — reprise narrative v0.2.159

Base immuable : **v0.2.158**. Ce lot porte sur les enquêtes du Conseil, les audiences de responsabilité politique, les ruptures entre conseillers et les conséquences différées des décisions.

## Écriture

- **29 textes existants réécrits**, dont la « soupe à l'eau » demandée par l'auteur ; **10 textes de suite différée ajoutés** ; quatre langues (FR, EN, ES, HU), soit **156 entrées localisées**.
- Les témoins des affaires de la réserve de tribut, de la dette d'atelier et du sédatif avant un vote parlent à partir de leur rôle et de ce qu'ils peuvent connaître au moment de l'entretien. Un témoin peut s'inquiéter de son salaire, de la honte ou de la responsabilité qui retombera sur lui.
- Le rapport du joueur est relu plusieurs jours plus tard : la scène de suite peut maintenant reprendre **le dossier et la conclusion réellement enregistrés**, plutôt qu'un message administratif générique. Dix conclusions ont une variante ; les autres conservent l'ancien texte.
- Les souvenirs et désaccords des conseillers ne réclament pas tous une décision supplémentaire du joueur. Silence, froideur, humour et dialogue développé coexistent selon la situation.

## Contrat de non-régression

`55-council-house-investigation-system.js` n'ajoute ni champ de sauvegarde ni nouveau déclencheur. `investigationAfterEffectTextKey(effect)` choisit uniquement une clé de texte depuis `effect.templateId`, `effect.conclusionId` et `effect.kind`, champs déjà persistés. Les anciens textes, les récompenses, les dates, les tensions politiques et les options de représailles restent inchangés.

Pour maintenir les audits littéraires historiques, les références `src/reference/editorial/v0.2.157/`, `v0.2.158/` et `v0.2.159/` contiennent les ensembles avant/après déjà validés. Le fichier `v0.2.158/legacy-045-reconciliation.json` fige uniquement les écarts historiques de 76 clés (269 variantes localisées) non reportés dans le test original v045. Les anciens fichiers de référence n'ont pas été modifiés.

## Vérification du lot

- `validate-javascript` : 563 modules, 0 erreur ; doubles clés i18n : 0.
- QA gate : 6/6.
- Tests Conseil, politiques, civiques et enquêtes, plus contrat historique : **252/252**.
- Tests narratifs et multilingues élargis : **177/178**, une attente ancienne dans `v090 finishing`, indépendante de ces changements.
- Deux compilations Tweego/SugarCube identiques ; SHA-256 HTML : `d9c1dc713cbf117f894d39f952dfcf939b7794ae0257706f88832e8cb7d1fcd6`.
- Suite complète de 2 837 tests **non certifiée** : exécution interrompue sur limite de temps après 138 tests, dont 136 réussis et 2 échecs préexistants non liés au Conseil. Chromium n'a pas pu dépasser la page d'erreur du navigateur dans cet environnement : smoke test non validé.

Ce n'est pas une certification commerciale : le contrôle des droits audio reste celui d'une build de développement.
