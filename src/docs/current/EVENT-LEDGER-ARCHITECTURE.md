# Registre central des événements : dette technique et contrat

Cette consolidation a un objectif précis : **tous les résultats significatifs
passent par un même canal de publication**, tandis que les règles concrètes des
moteurs (combat, expédition, enquête, scène contextuelle) restent spécialisées.
Un incident n'est pas nécessairement une quête, un souvenir du joueur ou un
changement de jauge. Éviter de produire ces trois choses automatiquement.

## Contrat unique : `setup.EventLedger.emit({ ... })`

- `id` : identifiant stable de ce **résultat** ; la deuxième publication est
  ignorée, même si l'historique court a été purgé. En l'absence d'ID, le
  registre alloue un numéro séquentiel ; réserver cette possibilité aux actions
  qui ne peuvent être enregistrées qu'une seule fois par exécution.
- `source` et `family` : origine technique et famille narrative ; `threadId`
  relie les épisodes, les tâches et les souvenirs d'un même dossier.
- `actorIds`, `witnessIds` et `knownTo` : protagonistes, témoins effectifs et
  observateurs informés. Une personne impliquée n'est pas automatiquement
  dépositaire de la vérité secrète. Un observateur est codé `player` ou
  `npc:<id>`.
- `truth` : faits réellement survenus, accessibles **uniquement au moteur**.
- `player` : **seulement** les mots / informations effectivement connus du
  personnage-joueur ; alimente la Chronique via une unique projection.
- `perceptions` : assertions reçues par les observateurs, éventuellement
  fausses ou incomplètes. `EventLedger.teach(id, audience, belief)` transmet
  des croyances sans révéler la vérité cachée.
- `task: { action, definition / id, reason }` : projection typée vers Tâches.
- `impacts` : réactions volontairement décrites par le scénario. Types admis :
  `npcMemory`, `npcFavorFromNpc`, `npcFavorOwed`, `npcRelation`. Exécutées une
  seule fois pour cet ID. **Ne pas dupliquer** les conséquences déjà appliquées
  par l'ancien script d'histoire.

Les événements sont sérialisés dans `WorldState.section("eventLedger")`.
Depuis v0.2.051, l'historique court conserve jusqu'à **384 entrées récentes** (contre 640 avant). Depuis **v0.1.214 (E7)**,
les événements significatifs qui sortent de cette fenêtre sont conservés dans
`eventLedger.archive`, un dictionnaire **compact indexé par ID**. On garde les
faits, les témoins, la vérité (interne au moteur), les croyances propres à
chaque observateur et les dates. Les anciennes structures de tâches et les
effets déjà exécutés (`impacts`, `social`) ne sont **jamais** réappliqués.
Les messages ordinaires sans répercussion (titres, résultats mécaniques,
conversations banales) quittent normalement la fenêtre de 384 entrées.

`EventLedger.findRecord(id)` cherche d'abord dans la fenêtre récente puis dans
les faits archivés. `knows`, `reveal`, `teach`, `forObserver` et `forThread`
fonctionnent aussi sur les faits archivés. Les rumeurs sociales peuvent encore
faire circuler un incident resté dans leur file d'attente après la rotation du
journal, sans divulguer les secrets du moteur : `forObserver` renvoie uniquement
le compte-rendu connu du demandeur. La recherche d'un fil filtre **avant** de
limiter son affichage à 300 faits.

Depuis v0.2.051, les anciens identifiants exact-once sont regroupés dans
`processedPacked`, sous forme d'un tableau JSON exact, et consultés par une
cache temporaire non sérialisée. Les identifiants récents restent dans
`processed`. Aucun filtre probabiliste n'est employé : un ID déjà exécuté
ne peut pas devenir un faux négatif ni être supprimé pour la performance.
Le total peut toujours grandir au fil de campagnes exceptionnellement longues.
Une liste blanche stricte permet de supprimer certains avis sociaux routiniers
anciens, résolus et inconnus du joueur, sans affecter les connaissances,
missions, disparitions, suites connues ou identifiants exact-once. Dans le stress
test v214 (300 faits et 4 800 messages ordinaires), seules les 300 connaissances
sont archivées (environ 115 Ko de JSON supplémentaire). Les anciennes sauvegardes
**v3** restent lisibles sans changer `SAVE_FORMAT.version` : les faits encore
dans leur fenêtre seront archivés à l'avenir ; les faits **déjà purgés** avant
v214 ne sont pas reconstruis artificiellement.
Les vues `forObserver()` et `forThread()` excluent `truth` et les listes secrètes
et ne donnent qu'une croyance propre à cet observateur. La fonction interne
`ensure().records` reste réservée aux règles du jeu, jamais aux fenêtres du
joueur. La Chronique reste un texte de **ce que le joueur sait**, pas un miroir
brut du registre.

## Producteurs branchés

| Famille | Entrée unifiée | Particularité |
|---|---|---|
| Tous les événements contextuels (anciens et récents) | `ContextEvents.showResult/finish` -> `contextResult` | Même traitement quel que soit le préfixe de la famille ; `awareRoles` ne s'applique qu'aux histoires qui le définissent |
| Résultats des 13 quartiers et apprentissage | `setResult` -> `prepareResult` -> affichage -> `observeResult` | Inclut les vieux incidents d'ateliers, entrepôts, restaurant, infirmerie, caserne et autres lieux, sans forcer un souvenir pour les petits gestes |
| Résultats hors `setResult` (logement, politique, jeux) | `prepareResult` ou capture dans `DistrictUI.renderResult` -> `observeResult` | La publication n'a lieu qu'au rendu de la ligne vue par le joueur |
| Conversations spécialisées et sociales des PNJ | `prepareConversationResult` -> rendu DOM -> `ConversationProviders.observeRendered` -> `EventLedger.observeConversationResult` | Réponses rendues dans le dialogue seulement ; identité de l'interlocuteur connue, autres témoins non inventés |
| Histoires spécialisées (fanatiques, enquêtes, aventures, rendez-vous, combats) | Leurs appels `Chronicle.note` -> `Chronicle.record` -> `EventLedger` | Aucun ancien texte historique copié vers des objets omniscients |
| Journal de Tâches | `Tasks.upsert/complete/fail` -> `EventLedger` | Dates, changements de phase et clôtures ; source unique pour **toutes** les créations, y compris expéditions et romance |
| Relations et initiatives de PNJ | `NPCMemory.record` -> `EventLedger` | Leur souvenir est privé, non automatiquement connu du joueur ; entrées répétées du même jour restent fusionnées |
| Rumeurs et Gazette | `Rumours.publishFact/recordKnowledge` -> `EventLedger` | La vérité et la version entendue sont différentes ; un mensonge n'est pas promu en fait |
| Réputation locale / du Bastion | API `.record` -> `EventLedger` | Un changement ayant une cause explicite est historisé, sans journal intime automatique |
| Décès de PNJ | `NPCState.markDead` -> `EventLedger` | Jamais révélé spontanément au joueur |
| Rencontres interactives | `InteractiveEncounter.apply` -> `EventLedger` | Conclusion réelle seulement, aucun DEBUG |

Les changements de relation, de salaire, de santé et les conséquences purement
mécaniques restent gérés par leurs règles existantes : les réappliquer depuis le
registre produirait des paiements / sanctions doublés. Pour les **nouvelles**
histoires, privilégier `emit({ player, task, impacts, ... })` : cela permet de
publier la décision, la tâche, les souvenirs et les effets volontaires en
**une opération idempotente**.

### Exemple de scène nouvelle

```js
setup.EventLedger.emit({
    id: `scene:workshop:${incidentId}:protected`,
    source: "gameplay", family: "solidarity", threadId: `workshop:${incidentId}`,
    actorIds: [workerId, supervisorId], witnessIds: [workerId],
    knownTo: ["player"],
    truth: { outcome: "workerProtected", supervisorResentmentHidden: true },
    player: {
        id: `scene:workshop:${incidentId}:protected`,
        kind: "event", family: "solidarity", title: "Un atelier sous surveillance",
        text: "Tu as empêché le contremaître de charger l'ouvrier."
    },
    impacts: [{ type: "npcMemory", personId: workerId,
        memory: { type: "protectedAtWork", valence: 1, weight: 6, tags: ["loyalty"] } }]
});
```

N'enregistrer **ni** conséquence secrète en `player`, **ni** témoin qui
n'était pas effectivement au courant. Une scène ne doit pas servir de journal
technique contenant tous ses champs internes.

## Audit de parcours et limites honnêtes

- `node src/build/audit-event-routes.mjs` vérifie les producteurs centraux,
  tous les anciens modules `*-events.js`, les 14 systèmes de résultats de
  quartier/apprentissage et les fenêtres spécialisées ; il interdit les
  créations de tâches en dehors de `Tasks.upsert`.
- `ContextEvents` ne favorise plus les familles selon un préfixe récent ou ancien.
  Une chronique n'enregistre pas systématiquement un achat, une salutation ou
  une information cachée ; la pertinence dépend du résultat effectivement vu.
- Les vieux incidents avec un acteur déjà connu par le moteur du quartier
  transmettent cet identifiant comme témoin ; ils ne tentent pas de déduire
  un PNJ à partir de son nom affiché.
- `node src/tests/run-tests.mjs` couvre les histoires, les tâches, la mémoire
  sociale, les rumeurs, les 13 anciens districts, les résultats non affichés,
  les conversations PNJ et les protections du registre (identité, témoins,
  secrets, idempotence après purge, projections multiples).
- Le moteur **n'invente pas** de nouvelles réactions sociales : elles doivent
  rester écrites et testées selon la personnalité et les informations des PNJ.
- Les objets historiques spécifiques aux métiers et combats restent dans
  leurs sous-systèmes. Ils publient les faits importants via les passerelles
  communes ; refondre toute leur logique dans une seule machine d'états serait
  une complexification inutile.
- Le catalogue de contenus ne garantit pas qu'une anecdote répétitive mérite
  une chronique. Une scène sans choix ni impact peut rester sans trace visible,
  tout en utilisant le circuit interne si elle est résolue.
- Aucune migration des anciennes sauvegardes de développement n'est prévue.

## Conséquences sociales différées (`setup.SocialAftermath`)

Une scène peut déclarer `social: [{ personId, kind, scene }]` en passant
par le **même** `EventLedger.emit()` que tous les autres événements.
`kind` indique un souvenir de gratitude, rancune, rapport de force ou respect,
et `scene` choisit le contexte narratif ; les identités proviennent des vrais
acteurs de la scène et non d'une recherche dans les textes localisés.

Certains résultats d'anciennes histoires et incidents d'ateliers disposent
maintenant de règles de réaction rédigées dans `50-npc/46-npc-social-aftermath.js`.
Les autres familles peuvent publier des signaux précis sans nouvelle API.
Seuls les témoins qui connaissent le fait peuvent se rappeler directement une
action ; une personne absente a besoin d'une croyance **expressément rédigée**
(`perceptions["npc:<id>"].socialKind`) : une rumeur vague ne lui transmet
pas les faits secrets.

Après deux jours ou davantage, le PNJ peut approcher spontanément le joueur
via `NPCInitiatives`, ou reprendre la conversation via `ConversationProviders`.
La réaction dépend de son profil, modifie ses relations et peut parfois donner
une aide matérielle prélevée sur ses propres ressources. Le souvenir est
consommé à la résolution et ne réapplique **jamais** les effets de la scène
originelle. Le nouveau dialogue est lui-même inscrit comme résultat distinct
dans le registre et la chronique.

Cette infrastructure s'applique à toute famille qui déclare un signal ; elle
ne remplace pas l'écriture au cas par cas des suites et comportements. Un
rapport d'audit valide les routes, pas la richesse de chaque ancienne histoire.

## Social network consequences (new source contract)

`SocialAftermath` consumes authored `social` signals on `EventLedger` records.
`SocialRipples` then queues a separate, limited second-hand transmission from
an actual adult eyewitness. After at least one day, it can travel to **up to two
existing adult social contacts**, friends/neighbours/coworkers/close family,
without jumping to every resident or chaining onward forever.

* A signal `kind: "leverage"` or `{ private: true }` is **not** public gossip.
* A recipient receives an explicitly marked uncertain perception by
  `EventLedger.teach`, *not* the confidential `truth` of the source incident.
* A trusted recipient may believe a source and remember that belief, but the
  resulting `SocialAftermath` entry is marked `via: "rumour"`; NPC dialogue
  says that the person **did not witness** the original event.
* Both original eyewitnesses with opposed memories may argue and damage
  their own `socialLinks`. Their disagreement is recorded only once per pair.
* A recipient can be asked to defend the player. Their courage, loyalty and
  prior trust determine whether they risk supporting a newcomer. Public support
  produces a **single** +1 local district reputation, not a repeated salary or
  an automatic revelation of the original facts.
* An adult unwilling to cross the powerful may genuinely refuse. The story's
  original social and economic penalties/rewards are never re-applied.

New stories should attach `social: [{ personId, kind, scene, private? }]` to an
`EventLedger.emit` result or use an explicitly authored contextual result
mapping. Never infer witnesses or guilt from translated screen prose.
