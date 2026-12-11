## Canon politique permanent (v0.2.088)

**À lire impérativement avant toute modification du Conseil, de la Liste des Brûleurs ou de la pègre :**
`src/docs/current/CANON-POLITIQUE-BASTION.md`.
**Concordance politique v0.2.100 :** lire egalement `src/docs/current/CONSEIL-CONCORDANCE.md` pour la candidature conditionnelle du parrain PNJ, les preuves effectivement connues des conseillers, les biographies des fondateurs et les consultations autonomes discretes.

Cette décision de l’auteur remplace le cycle d’élections automatiques : le Conseil a sept sièges reconnus pour le mérite et l’intégrité, des fondateurs survivants, des successeurs choisis, des revues à 90 jours sans renouvellement automatique, et une immunité pour la Liste. Le parrain est influent mais sans siège initial ; il peut être consulté sans droit de vote. `CouncilCivic088` ouvre une carrière civique sans nomination automatique.

# Architecture de maintenance — SOUPIR: The Bastion

Dernier addendum : v0.3.81. Les sections historiques qui suivent conservent leurs décisions et leurs numéros de version.

**Source de vérité** : `src/version.json` et `src/build/javascript-manifest.json`. Les modules JS sont ordonnés selon `after` ; le validateur bloque les collisions de symboles, les fichiers oubliés et les références manquantes.

## Extension de la planification des PNJ

Le module `javascript/50-npc/19-npc-schedule-hooks.js` possède `setup.NPCScheduleHooks.register(id, priority, callback)`, `list`, `unregister`, `run`. Chaque extension s'enregistre une fois à son chargement. L'appel `NPC.updateAllLocations()` fait d'abord la planification principale, puis appelle le registre, qui utilise un instantané de sa liste. Priorités **ascendantes** : 10 bar, 20 lieux, 30 gestion de jeux, 40 réseaux sociaux, 50 fosse, 60 gestion de fosse, 70 rue, 80 recel. Les callbacks sont synchrones et les exceptions remontent : aucun échec silencieux. Ne pas réintroduire d'override direct de `NPC.updateAllLocations` sans migration et tests.

Le registre des hooks est hors de `State.variables` et n'entre pas dans les sauvegardes. Il ne transporte aucun identifiant de PNJ fictif ; les services des quartiers restent responsables de leurs mutations.

## Horloge et erreurs

`WorldTimeHooks` garde sa politique de continuité en cas d'exception : un système secondaire ne bloque pas l'horloge ni les autres callbacks. Mais `peekErrors()` et `consumeErrors()` rendent ces erreurs visibles dans le banc Node. Tampon de 32 traces maximum, **strictement non persistant**. Les tests exprès qui déclenchent une exception doivent consommer et vérifier cette trace.

## Calculs factorisés

`IntimacyCore.filteredActions(state)` sélectionne les tons dans le graphe adulte déjà existant ; `RomanceDates` et `LowerDistrict.SexWork` appellent ce calcul commun. `Survival.showActivityWarningDialog` construit une seule modale de risque pour les activités longues et les démarches de rue, en laissant chaque appelant décider des effets de son annulation. `CasualWorkOutcome.compute(jobPay,outcome)` prépare les effets numériques des petits travaux ; les ateliers et les cultures mycéliennes conservent leurs effets locaux, le hasard et leurs transactions réelles. Les fonctions complexes NPC, Housing, NarrativeOpportunities, NPCAutonomy et Inventory ont été divisées en helpers sans nouveau schéma de sauvegarde.

## Dette technique maîtrisée, NON supprimée

- 139 fonctions sans référence textuelle directe et 62 classes CSS sans occurrence littérale étaient signalées dans l'audit de v086. Ce sont des **candidats** ; des accès via alias, noms calculés, sous-modules ou sauvegardes sont possibles. Pas de suppression arbitraire.
- Les 20 anciens overrides inter-fichiers sont devenus des couches déclarées via `setup.Extensions` (voir `src/build/README.md`). `allowedOverrides` est vide.
- Les espaces de noms et fichiers versionnés ont été renommés en v0.3.92 ; les anciens noms d'espaces de noms restent des alias (`10-core/99-legacy-namespace-aliases.js`).
- Les anciens prototypes d'expédition font partie du quartier `85-expedition-yard` (`70-expedition-lab.js` à `75-expedition-field.js`).
- Les gardes conditionnels `typeof setup.*` ont parfois valeur contractuelle pour des modules optionnels et ne doivent pas être retirés massivement.
- Les grands modules de traduction et de récits sont des tables de données, pas des algorithmes à redécouper sans besoin éditorial.

## Invariants avant toute prochaine version

Garder les 180 PNJ initiaux canoniques, les modes sociaux multi-âges, EventLedger, les 4 traductions, les médias et licences, les livres de référence, la compatibilité des sauvegardes, ainsi que `src/tests/benchmark-standard-v1/` intégralement inchangé. Garder une nouvelle version `+0.0.1` par livraison ; toute modification de données persistantes doit avoir une stratégie de migration et des tests.

## Politique publique (v0.2.099)

`setup.CouncilPolitics` complete `CouncilAutonomy098` et `CouncilSuccession094` : il n'ajoute ni conseiller ni Conseil parallele. `meetingsHistory` est cree uniquement via le registre d'etat politique existant (migration defensive des anciennes sauvegardes), borne a 12 entrees et purge apres 180 jours. Les discussions politiques exigent la presence effective du PNJ et du joueur. Les reunions necessitent un candidat et deux adultes deja presents au meme lieu public, sans modifier les routines de PNJ. Seuls les conseillers temoins d'une reunion recoivent un petit ajustement de cooptation. Les pactes rompus par des votes opposes ne peuvent pas se reformer avant 21 jours.


## Reprise terrain et transactions narratives (v0.3.81)

- `ExpeditionYard.Field364` : `field364` est le checkpoint actif ; `fieldChecksum381` et `fieldRecovery381` représentent une copie de la même étape. `hasCheckpoint` doit distinguer une donnée invalide d'un ancien run sans champ. `decodeRun`, `backupFor` et `restoreBackup` refusent une identité ou un état de finalisation incohérents. La fenêtre de récupération ne produit pas d'effet de retour. L'ancien résolveur reste réservé aux véritables sauvegardes historiques.
- `LivingStories` : les sources `build/narratives/*.txt` déclarent `effects.tokenTransfers` et leur solde joueur `effects.tokens`. `build/build-living-stories.mjs` valide puis génère le registre runtime. `L.tokenPlan` contrôle l'ensemble des mouvements avant `L.choose` et `L.applyTokenPlan` touche les portefeuilles actuels du joueur et des PNJ. Les endpoints `external:*` ne sont pas des personnes ni des caisses persistantes. Ne pas inventer de trésorerie en leur nom.
- QA : `tests/regressions/expedition-field-364.mjs`, `tests/archive/browser/browser-recovery-381.mjs` (archivé), `tests/suites/living-stories.test.mjs`, `tests/browser-smoke-isolated.mjs --focus gate381`. Les tests de contrat ne sont pas des preuves d'équilibrage humain. Ne pas transformer les résultats des agents automatisés en modifications de difficulté sans retour de jeu réel.
- Voir `RELEASE-v0.3.81.md` et `RELEASE_QA_v0.3.81.md` pour les modifications et leurs limites.
