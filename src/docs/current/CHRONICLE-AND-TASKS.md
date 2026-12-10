# Chronique personnelle et journal de taches — reference vivante

## Deux instruments differents

- **Chronique** (Dossier et barre laterale) : histoire vecue par ce personnage. Evenements marques par une decision, un resultat ou une mission. Un fait n'apparait que s'il a ete montre au joueur. La chronique n'est ni un omniscient historique de quetes, ni la fiche d'un protagoniste secret.
- **Taches** : engagements encore a executer, termines ou echoues, avec lieux et delais. Ne pas creer de tache pour les anecdotes ou les gestes du quotidien sans but explicite.

## Couverture automatique sans familles privilegiees

Le classement historique des scenes selon un prefixe (`living_*`, `arc_*`,
`long_*`, etc.) a ete retire. **Tous les resultats contextuels affiches**
utilisent `ContextEvents.showResult/finish -> EventLedger.contextResult`.
Seuls les resultats explicitement non memorisables (ambiance meteorologique,
Bourdon, salutations sans enjeu, ou `chronicle: false`) restent hors Chronique.
Le regroupement narratif `family` n'accorde aucun traitement special.

Les histoires independantes plus anciennes sont maintenant raccordees par les
presentateurs des 13 quartiers et de l'apprentissage : `setResult ->
EventLedger.prepareResult -> affichage effectif -> observeResult`. Les resultats
provenant directement du logement, de l'infirmerie, du Conseil ou de certaines
fenetres speciales utilisent cette meme publication **apres l'affichage**.
Les dialogues specialises et sociaux passent par `prepareConversationResult ->
observeConversationResult` avec le meme contrat d'observateur. Certains anciens
incidents reprennent leur vrai PNJ-temoin deja attribue par le scenario.

Le registre conserve tous ces resultats connus, meme une action routiniere.
La **Chronique**, elle, garde seulement les enjeux significatifs : decisions,
incidents, affaires, decouvertes, conflits, engagements, etc. Les actes repetitifs
sans consequence narrative ne deviennent pas des pages de journal. Le filtre est
commun aux vieux et nouveaux contenus, jamais fonde sur la date de creation.

Les textes et cles de traduction transmis sont uniquement ceux reellement
montres au joueur. Les secrets du code, un auteur anonyme ou une deduction non
prouvee ne sont pas introduits artificiellement dans la Chronique. Un evenement
resolu mais masque par un autre message ne sera pas enregistre comme vu.

La Chronique retient jusqu'a 180 entrees ; EventLedger jusqu'a 384 enregistrements récents (les faits importants sont archivés).
Nous n'essayons pas de migrer les sauvegardes des versions de developpement.

## Ordres des fanatiques

`setup.AssemblyHouse.syncOrderTask(order)` cree/met a jour un ordre accepte dans `setup.WorldState.tasks()` ; il est prive, possede un identifiant stable par ordre et jour, un lieu d'action et un delai. Quand l'action a ete tentee, le lieu devient la cellule clandestine : la mission reste active jusqu'au rapport. Un rapport couronne de succes ou partiellement reussi classe la mission terminee ; l'echec, l'abandon et l'expiration la classent echouee apres resolution. `rememberOrder` ecrit des traces privees chronologiques aux etapes significatives.

Le journal deja present conserve ses autres sources (premiere visite a l'infirmerie, rendez-vous, engagements d'expedition). Les simples evenements de la chronique ne deviennent pas des quetes.

## Extension : activites et rendez-vous

La feuille `Taches` accueille maintenant plusieurs engagements de nature differente :

| Source | Entree dans le journal | Sortie et particularites |
|---|---|---|
| Ordres clandestins des fanatiques | Ordre accepte avec lieu et delai | Action puis rapport a la cellule ; reussite ou echec explicite |
| Expeditions | Inscription a un depart | Le depart, le retour et le depart manque conservent leur suivi et enrichissent la Chronique |
| Rendez-vous amoureux | Rendez-vous fixe avec un PNJ | Rencontre tenue ou manquee, sans inventer de reactions chez le PNJ |
| Cercle de combat clandestin | Invitation acceptee | Prochaine soiree, uniquement si le joueur connait le cercle |
| Combats d'insectes | Fosse decouverte et entree reconnue | Prochaine soiree, uniquement si le joueur connait la fosse |
| Enquete du Conseil | Dossier de premier niveau accepte pour investigation | Retire de la liste active au depot du rapport, sans indiquer les verites cachees |
| Infirmerie et anciens rappels | Gardent les entrees et regles preexistantes | Aucun effacement ou abandon de leur suivi |

Le **cercle de combat** se tient aux jours 3 et 6 de chaque cycle de 7 jours : entree
de 21 h a 22 h pour un combat a 22 h. La **fosse aux insectes** se reunit aux
jours 2 et 5, de 18 h a 2 h le lendemain matin. Les combats et les mises sont
limites a une rencontre par reunion ; la session ne change pas artificiellement
a minuit. Les reunions facultatives ne deviennent jamais des quetes echouees
lorsque le joueur n'y va pas : `setup.Tasks.syncScheduledMeetings` remplace
automatiquement le rendez-vous passe par le suivant, sans penalite. Les identifiants
contiennent le jour et les rendez-vous accomplis sont archives de facon bornee.

`setup.Tasks.meetingDefinitions` verifie que le joueur a deja ete invite ou a
decouvert la fosse, et `attendScheduledMeeting` clot un rendez-vous uniquement
apres une visite validee du lieu concernee. Les titres et descriptions ont des
cles FR, EN, ES, HU ; `dateDay` est resolu selon la langue d'affichage.

## Couverture des evenements anciens et specialises

Les episodes de longue duree et les histoires ponctuelles utilisent le meme
reglement d'evenement. Les resultats des quartiers, du travail, du logement,
de la vie au restaurant, des entrepots, des ateliers, de l'infirmerie, de la
politique, des interactions PNJ et des scenes contextuelles convergent vers
`EventLedger`. Les combats, expeditions, rencontres et missions deja relies
gardent leurs mecanismes propres et publient leurs etapes importantes.

L'audit automatique inventorie aussi **tous** les anciens modules `*-events.js`
et controle la voie de restitution commune, au lieu de ne verifier qu'un petit
jeu de familles recentes. Il ne peut cependant pas certifier que chaque scene
ancienne possede des suites sociales et narratives riches : celles-ci restent
a concevoir dans leur scenario et ne doivent pas etre fabriquees par une
heuristique de texte. Une absence de reaction sociale ne signifie donc plus
necessairement absence de trace, et inversement.

Pour les nouveaux producteurs, utiliser la voie typée `EventLedger.emit`.
Les consequences de l'ancien code ne doivent jamais etre appliquees deux fois.

## Tests

- `node src/build/validate-javascript.mjs`
- `node src/tests/run-tests.mjs` (utiliser `TEST_SHARD_COUNT` / `TEST_SHARD_INDEX` en cas de simulations longues)
- Compiler avec Tweego et SugarCube depuis `src/build/build-story.mjs`.
- Le test Chromium reel du journal et de la chronique est execute avec un navigateur headless et une injection CDP dans `about:blank` a cause des politiques de navigation. La persistance effective du stockage natif sur Android demeure un test distinct.

## Circuit transversal des resultats

Les ecritures `Chronicle.note`, `Tasks.upsert/complete/fail` et les souvenirs de
`NPCMemory` rejoignent maintenant `setup.EventLedger.emit` pour avoir une meme
identite, une chronologie commune et des projections uniques. Les evenements
contextuels et les Vies entremelees passent directement par ce canal. Les
rumeurs y distinguent croyance et verite; les changements de reputation
importants sont enregistres sans ajouter artificiellement une tache ou un
souvenir du joueur. Voir `src/docs/current/EVENT-LEDGER-ARCHITECTURE.md` pour le contrat
exact, les gardes-fous de divulgation et l'audit statique de production.
