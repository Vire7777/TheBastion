# SOUPIR: The Bastion — 0.1.235 — Destins causaux

Nouvelle base source : v0.1.235, succédant à v0.1.234. La version reste déclarée uniquement dans `src/version.json`. Aucun nouveau type de sauvegarde : v3 est conservé.

## Objet

Privilégier les conséquences d'actes déjà plausibles plutôt que la production quotidienne obligatoire d'incidents sans suite. Les PNJ restent des adultes issus de la population persistante ; aucune relation, dette, ration ou dose ne peut être inventée pour servir un scénario.

- `NPCContinuity` : file d'attente courte (id de l'événement original, deux identifiants, date, type, échéance) dans `npcAutonomy.followUps`. Elle ne duplique ni les dialogues ni le journal des événements. Les continuations conservent `reasonEventId`, `reasonDay`, `reasonKind` dans les événements du moteur.
- **Ration volée** : une confrontation peut suivre ; si le voleur dispose réellement encore d'une ration et consent à la restituer, les stocks sont transférés, sans création de nourriture.
- **Défi hiérarchique** : le supérieur peut répliquer par une retenue de paie, ou renoncer momentanément à exercer son pouvoir. Une représaille ouvre une vraie pression professionnelle, à laquelle l'ouvrier peut ensuite résister ou qu'il peut dénoncer.
- **Sevrage** : une aide au sevrage peut être suivie d'un progrès fragile ou d'une aggravation des envies. Cela change la dépendance existante sans fabriquer de dose ni faire disparaître des jetons.
- **Abus sanctionné** : une condamnation réelle limite pendant 45 jours les abus du même titulaire de pouvoir envers la même victime. Il ne devient pas pour autant un saint, et conserve ses autres conflits.
- **Aide du joueur** : le détenteur du pouvoir apprend que la victime a reçu un appui, ce qui peut infléchir sa décision future selon son caractère, sans garantir une résolution.
- **Dettes** : une créance de trois jetons ne peut plus donner lieu à des demandes de services infinies ; le nombre est borné par le reliquat réellement dû.
- **Récits** : conversations de suite en quatre langues (FR/EN/ES/HU), utilisant le jour et la personne effectivement concernés ; variantes de témoignage en cas de nouvelles paies retenues, exigences ou disputes entre les mêmes personnes.
- Le budget d'autonomie ménage parfois des jours sans actes notables. Les éventuelles suites utilisent le budget normal (maximum 3 actes), pas des événements supplémentaires gratuits.
- Les récits privés restent privés tant qu'ils ne sont pas appris ; l'accès aux biographies du joueur reste filtré par EventLedger. Les souvenirs narratifs détaillés sont conservés temporairement jusqu'à 55 jours avant élagage ; les faits biographiques bornés et les impacts sur les liens survivent.

## Validation à reporter précisément

- `node src/build/validate-javascript.mjs` : architecture et contrats de modules.
- `node src/tests/run-tests.mjs` : suite exhaustive, exécutable en quatre shards. `causal-continuity-235.test.mjs` ajoute 12 nouveaux tests comportementaux, y compris sauvegarde clonée au jour 35, trois étapes professionnelles, ressources, sexe réservé aux adultes, présence et idempotence.
- Compilation complète Tweego `build-story.mjs`.
- `node src/tests/audit-causal-biographies-235.mjs` : deux mondes naturels de 130 habitants / 60 jours, audit lisible et reproductible. Ne simule ni la totalité de la survie du joueur ni la découverte spontanée de toutes les rumeurs.
- Chromium : `browser-npc-autonomy-225.mjs` et `browser-narrative-opportunities-229.mjs` régressions d'interface. Les scripts navigateur isolés exigent parfois `BROWSER_SMOKE_FILE_URL=1` car l'adresse 127.0.0.1 peut être bloquée.

## Limites importantes

Cette version n'affirme **pas** que chaque personnage forme déjà une histoire littéraire exceptionnelle. Les suites peuvent ne pas arriver si les participants sont absents, indisponibles ou si le monde choisit d'autres priorités. Les actes hors de ces trois familles (famille, marché noir, relations intimes, etc.) n'ont pas tous un prolongement particulier. Les audits sociaux ne remplacent pas un long test complet de survie du joueur. La qualification commerciale de certains sons reste à traiter séparément.
