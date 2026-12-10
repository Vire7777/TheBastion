# Audit Claude (v0.1.189) — corrections suivies jusqu’à la livraison actuelle (22 octobre 2026)

Ce document sépare les constats du PDF, leur reproduction et les corrections validées. Les anciennes sauvegardes **entre versions** ne sont pas une contrainte pendant le développement ; l'intégrité **au sein d'une version** l'est.

## Corrections de v0.1.190 (premier lot)

- **E2** : suppression d'anciens stockages uniquement par espace de noms exact.
- **É4** : prix de revente à la Place centrale inférieur au prix d'achat courant, même avec réductions cumulées.
- **É2** : représentations publiques limitées à trois par jour, rendements décroissants.
- **É1, finalisé en v0.1.204** : après la réduction initiale des multiplicateurs, les Os de cendre et les Cartes du registre ont été recalibrés avec des probabilités de jeu dédiées et un avantage maison démontrable pour toutes les difficultés, compétences 0–6 et mises autorisées. Le hasard pur ne profite plus artificiellement du mode facile ; le jeu de cartes conserve une vraie progression avec la maîtrise du joueur, mais ne produit pas un revenu illimité. Voir `src/docs/history/notes-techniques/CASINO-EQUILIBRAGE-v0.1.204.md` et le simulateur `src/tests/casino-balance-audit.mjs`. Les manches dépassant la fermeture sont refusées avant tout débit.

## Corrections de v0.1.191 (stabilité et contrôles d'âge)

- **E1, correction et validation ciblée** : SugarCube 2.30 sauvegardait son dernier moment historique, sans inclure automatiquement les mutations d'une fenêtre modale. Le hook `Config.saves.onSave` reçoit maintenant un instantané indépendant de l'état réellement actif. Les clics dans les modales enregistrent le moment SugarCube avec `State.create` **sans rejouer le passage** ; après création, le même objet d'état actif est rétabli pour préserver les références des scénarios et les conversations en cours. Fermeture explicite des fenêtres également couverte. L'intégration Chromium prouve qu'une modification survit à `State.marshalForSave()` et `State.unmarshalForSave()` ainsi qu'au callback réel de sauvegarde. Un vrai **F5 avec stockage navigateur persistant** n'a pas été vérifié dans l'environnement isolé `about:blank` : ce volet reste à tester en contexte HTTP/Android réel.
- **E5, API 2.30** : suppression des hooks morts `Save.onSave.add` ; nettoyage des journaux et de la chronique via `Config.saves.onSave` effectivement disponible. Remplacement du hook inexistant `:storyready` par une seule exécution lors du premier `:passagestart`. Le fixture Node ne prétend plus exposer l'API postérieure à 2.30.
- **A1** : politique adulte centralisée `setup.Utils.isAdult`, restrictive face à âge manquant, `NaN`, mineur déclaré, personne morte ; réutilisée dans les circuits des profils, conversations, transactions et événements de substances. Entrées directes (don, vente, achat et conversation) gardées avant toute mutation d'inventaire ou de monnaie.
- **A2** : le menu cadeau filtre l'eau de mycélium selon l'âge **du destinataire** ; le moteur conserve aussi le contrôle au clic.
- **A3** : `SexWork.openIntimacy` revérifie le client enregistré **et le personnage joueur** au moment d'ouvrir la scène ; départ en recherche gardé également.
- **A4** : `CharacterCreation.ensureCharacter` réapplique la borne adulte 18–64 ans en présence d'âges altérés/incohérents.
- **Tests** : neuf tests Node supplémentaires (cas invalides et corruptions, absence de mutation, vrais appels de hooks, conservation des références) ; suite totale **583 tests**. Le smoke Chromium isolé du dépôt vérifie SugarCube 2.30, les scénarios réels, le téléphone 390×844 et la cohérence des données sérialisées de modal. Sélection des PNJ éligibles et remise en état du passage avant mesure mobile pour éviter les échecs intermittents du smoke de v0.1.189.

## Corrections de la livraison actuelle (sécurité du texte et survie)

- **Sécurité `<<i18n>>` (injection via sauvegarde altérée)** : les variables provenant du monde ou d’une sauvegarde sont maintenant échappées **uniquement lors de leur insertion dans une traduction destinée au Wikifier** (`setup.tWiki`), caractère par caractère en entités numériques. Le texte traduit de l'auteur peut conserver sa mise en forme SugarCube, mais une valeur injectée ne peut plus fabriquer une macro `<<run>>`, un lien `[[…]]` ou une balise HTML. Le rendu `.textContent` ordinaire de `setup.t` reste inchangé. **Vérifié dans le moteur réel SugarCube 2.30/Chromium**, avec tentative de macro, de lien et de balise HTML : aucun script ni élément injecté, nom affiché littéralement.
- **S1 (dormir sans logement)** : dans les Bas Quartiers, après avoir refusé un logement ou subi une expulsion, choix de dormir dehors 4/6/8 h ; repos faible (3,5 points de fatigue/heure environ), stress supplémentaire, aucune guérison, faim et soif continuent de croître durant le temps passé ; risque de se faire voler jusqu’à trois jetons. Les contrôles de malaise et les mécanismes d'avancement du temps continuent à s'appliquer. Un personnage logé ne peut pas utiliser cette option. Traductions EN/FR/ES/HU.
- **S2 (impayés sans conséquence)** : les loyers impayés déclenchent une **expulsion après 14 jours** depuis la première échéance manquée, en utilisant une mise à jour quotidienne du logement même si le joueur ne visite jamais sa chambre. La dette échue est conservée dans le registre joueur, séparément du logement et peut être remboursée depuis les Bas Quartiers, même si le joueur s’est relogé ; changer de logement, avant ou après l’expulsion, ne l'efface pas. Les mécanismes propres au travail contre logement restent à traiter distinctement.
- **S4 (inventaire saturé)** : déposer/jeter/vendre un objet ordinaire qui **diminue** un excès d'inventaire est possible même si l'inventaire reste surchargé. Retirer un équipement de capacité (sac) qui aggraverait la surcharge reste interdit. Rejets également des indices invalides.
- **S5 (0 PV lu comme 100)** : suppression des replis fautifs `Number(PlayerState.health()) || 100` dans les modifications de santé, y compris blessures, usure et soins. Tests à zéro PV.
- **Tests** : 13 nouveaux tests fonctionnels Node (`audit-survival-192.test.mjs`), nouvelle vérification Chromium sur le Wikifier réel et les actions de sommeil dehors visibles. Suite générale **596 tests** (résultat de la validation de la version indiqué dans le bilan de livraison).

### Limites et suites nécessaires

- La protection `<<i18n>>` concerne l'interpolation réalisée par cette macro : les autres surfaces de texte dynamique restent à auditer séparément.
- L'économie complète du logement (saisie d'objets laissés dans une chambre, arrangements en services, restitution des constructions abandonnées, recours ou négociation avec le propriétaire) n'a pas été refaite dans cette version.
- Les vrais scénarios multi-semaines dans Chromium sont encore à automatiser pour les loyers ; les tests fonctionnels vérifient les transitions par jour et l'accumulation hors du domicile.
- Une expulsion est désormais possible ; le jeu doit ultérieurement mieux narrer le devenir des objets entreposés et des relations avec le propriétaire.

## Corrections de la livraison suivante (soins et carrières)

- **S3 — sauvetages à échéances indépendantes** : chaque secours d'infirmerie crée sa propre facture, avec son échéance de 48 heures. Le paiement rembourse d'abord la plus ancienne. L'interface affiche toujours le montant total et **la prochaine échéance réelle**, qui avance après règlement du premier secours. Les anciennes factures ont toujours priorité et leur expiration provoque toujours l'expulsion prévue. Aucune migration interversions n'est exigée.
- **S6 — traits Robuste/Fragile en cas de blessure professionnelle** : `TraitEffects.injurySeverityMultiplier` gère la gravité en amont ; `Survival.addInjury` n'applique plus une deuxième modification pour ce même choc. Les blessures *non professionnelles* gardent leur traitement normal des traits.
- **É3 — un service professionnel par jour** : garde commune dans `Careers.canWorkToday`, `markWorkToday` et `blockRepeatedWork`, appelée dans les fonctions de service des carrières Place centrale (marché/coursier), Ateliers, Élevages d'insectes, Mycélium, Restaurant, Entrepôts, Infirmerie et Caserne. Les boutons sont désactivés après un service, même en cas d'une nouvelle visite au quartier ; les fonctions métier refusent aussi un appel direct. Le **jour de début** est enregistré avant toute avance de temps, y compris en cas d'interruption. Petits boulots et enquêtes spécialisés restent indépendants.
- **É5 — promotions bloquées par antipathie du responsable** : Place centrale, Ateliers, Mycélium, Restaurant et Entrepôts utilisent désormais `Careers.professionalRelationMeets` (confiance/respect et un faible poids de l'affinité), au lieu de seuils basés seulement sur les étiquettes d'hostilité ou sur la confiance brute. Les affichages de conditions de promotion concernés emploient un score professionnel numérique, avec traductions EN/FR/ES/HU. La promotion dépend toujours de l'expérience, de la compétence et de l'évaluation du travail ; rien n'est accordé automatiquement.
- **É6 — garde interrompue** : un malaise pendant un service en caserne utilise le règlement partagé d'activité interrompue (rémunération proportionnelle seulement, aucun service accompli, aucune promotion), puis le mécanisme de secours/survie. Il n'est plus possible de finir la vacation normalement lorsque `activity.interrupted` est vrai, y compris après plus de la moitié du service.
- **Tests de régression** : neuf nouveaux tests Node (`audit-survival-careers-193.test.mjs`), plus adaptation des anciens tests de carrières qui validaient à tort les vacations répétées. Les contrôles couvrent les factures, les paiements chronologiques, les traits, les garde-fous de carrière, les boutons, les quatre traductions et l'interruption en caserne. Suite générale : **605/605 réussis**, exécutés dans seize groupes. Compilation Tweego / SugarCube 2.30 et smoke Chromium desktop/mobile OK ; le smoke navigateur vérifie en plus qu'un service déjà accompli désactive réellement le bouton de la Place centrale.

### Non couvert par cette passe

- Les affaires d'enquête du Conseil ne sont pas des services quotidiens ; elles conservent leur propre règlement et doivent encore être auditées.
- Cette passe ne refait pas le système entier des promotions ni les discussions avec les responsables. Les autres branches de l'audit, notamment horaires des petits boulots, expéditions, scénarios et performance, restent ouvertes.

## Nouvelle passe — continuité des intrigues et personnages persistants

- **H1, principaux arcs longs et Hauts Quartiers** : le casting tire maintenant parmi des adultes vivants éligibles et disponibles, selon un canal RNG reproductible ; priorité aux personnes réellement présentes sur place, puis aux habitants ou travailleurs du bon quartier, conservation du métier exigé dans tout repli, exclusion rapide par identifiants des acteurs déjà engagés dans des fils narratifs actifs (y compris les histoires contextuelles avec `cast`). Il n'est plus permis de prendre automatiquement `npc_001`, ni de recycler un PNJ impliqué dans un autre arc actif. Les scènes dont aucun personnage ne satisfait les exigences ne sont pas déclenchées. Les scènes plus anciennes hors de ces circuits restent à inventorier.
- **H2, le mourant sorti du Bastion** : une sortie acceptée inscrit l'absence durable du patient dans son état de PNJ et l'écarte des listes de personnes disponibles. Lorsque l'expédition rapporte **effectivement un corps**, `NPCState.markDead` enregistre le décès réel et son lieu de vie/agenda deviennent inaccessibles. Un simple vêtement, ou une lettre prouvant qu'il était vivant, ne déclenchent jamais une mort inventée.
- **H4, attente éternelle des Vies entremêlées** : les fils actifs non accessibles expirent après **21 jours** suivant la date où l'étape suivante devient disponible. Ils libèrent l'un des six emplacements ; pas d'expiration pendant une scène déjà affichée, pas de révélation de faits cachés ni de récompense tardive.
- **H6, passages de relais après décès** : une suite de la petite dette ne peut plus donner la parole à un emprunteur mort (y compris via un appel direct). Les continuations d'arcs longs et des Hauts Quartiers ferment leur fil lorsqu'un protagoniste indispensable est décédé ; le circuit originel et la méthode de résolution restent inchangés. La couverture d'autres familles anciennes reste à vérifier.
- **H7, casier 47** : le propriétaire est choisi distinctement du voleur **au déclenchement de la première scène** et son identifiant est conservé dans le fil, puis réutilisé lors de la confrontation. S'il meurt, sa branche est abandonnée mais la revente au marché peut encore se conclure ; la fermeture commune s'effectue seulement lorsque les branches pertinentes sont terminées.
- **H8, professions inexistantes** : remplacement des filtres `landlord`, `merchant`, `trader`, `metalworker` inopérants dans les arcs longs, événements Witcher et Hauts Quartiers par les professions réellement enregistrées. Si une exigence stricte n'est satisfaite par aucun personnage, aucun faux employé n'est inventé.
- **Contrôles** : quatorze tests de comportement spécifiques `audit-narrative-194.test.mjs` ; suite, compilation et navigateur consignés lors de la validation de livraison. Le protocole reste celui du moteur véritable SugarCube 2.30.

### Limites de cette passe

- **H3** (événement quasi impossible), **H5** (métiers parfois absents) et l'ensemble des branches narratives historiques non encore vérifiées restent ouverts. L'absence d'un métier ne doit pas se résoudre par un faux casting ; les scènes exigent de véritables adultes correspondant au rôle.
- Le casting évite les collisions avec les intrigues **actives**, pas les réutilisations plausibles de personnages après la clôture d'histoires anciennes. Une grille éditoriale de rôles durables serait nécessaire pour garantir qu'aucun ancien personnage ne change jamais de fonction à travers les mois.
- Le départ et le décès du patient sont synchronisés avec la simulation PNJ, mais les réactions détaillées de sa famille et les conséquences sur ses biens ne sont pas remodelées dans cette passe.

## Encore à vérifier/corriger — non présenté comme résolu

- **E1** : test F5/rechargement véritable sous origine HTTP ou dans l'APK, et revue du coût de l'écriture de session après chaque clic modale.
- **E3, E4, E6–E11** : changement de langue rejouant les macros, exceptions dans les hooks, mode strict, mémoire de registre, difficulté, RNG/sons/météo.
- **É1** : avantage maison statistiquement prouvé ; **É7–É13**, contrôle approfondi de **É3/É5/É6** : investigation, expéditions, promotions spécialisées et économie secondaire.
- **S7–S10**, compléments **S2** et vérification approfondie de **S3/S6** : compétences, maladie, quarantaine, autres frais et conséquences du logement.
- **P1–P8** et **H3/H5**, avec audits résiduels des branches narratives H1/H6/H8 hors circuits traités : corrections sociales, disponibilité des métiers et cohérence des anciennes histoires.
- **L1–L7** : parité de localisation et genre. **Performance mobile** : poids du state PNJ et simulation du temps.
- **Sécurité/édition** : autres voies d’interpolation à examiner, droits des sons/illustrations, écran 18+, console debug en diffusion.
- **Tests** : le vieux `src/tests/browser-smoke.mjs` charge un serveur local et échoue à atteindre `127.0.0.1` dans certains environnements ; le nouveau `src/tests/browser-smoke-isolated.mjs` injecte la page complète sur `about:blank` et teste réellement le moteur livré. Cette isolation empêche toutefois de confirmer la résistance à F5 dans un navigateur avec stockage durable.

## Commandes reproductibles

- `node src/build/validate-javascript.mjs`
- `TEST_FILTER='audit E1|audit E5|audit A' node src/tests/run-tests.mjs`
- `node src/tests/run-tests.mjs` (ou `TEST_SHARD_COUNT=16 TEST_SHARD_INDEX=N`)
- `node src/build/build-story.mjs --tweego PATH --storyformats PATH --output BUILD/SoupirTheBastion.html`
- `node src/tests/browser-smoke-isolated.mjs --html BUILD/SoupirTheBastion.html`

## Nouvelle passe — dossiers du Conseil, histoires rares et équipages

- **É7 — victime du dossier Voilard invisible avant toute enquête** : `buildAdvancedCaseActors` n'altère plus les PNJ au simple affichage d'un tableau hebdomadaire. La disparition ne commence qu'à l'ouverture effective du dossier avancé (`activateAdvancedCase`), et l'état est marqué avec l'identifiant précis de l'affaire. Si l'affaire expire à la semaine suivante ou est remplacée par une promotion, `releaseAdvancedCaseActors` rétablit le PNJ vivant ; un dossier ne peut pas libérer un PNJ pris en charge par un autre. Le rapport réellement conclu utilise `NPCState.markDead`, afin d'enregistrer le décès dans le registre partagé (plutôt qu'un booléen `alive=false` direct).
- **É8 — plusieurs dossiers d'enquête interrogeables** : le fournisseur de conversations PNJ parcourt désormais **toutes les affaires de terrain ouvertes et réellement consultées**, non la première du tableau. Chaque question contient l'identifiant de son affaire, et l'intitulé est désambiguïsé quand plusieurs dossiers sont actifs. Un dossier jamais consulté ne fait pas apparaître ses questions dans une conversation.
- **H3 — `mercy_tax` quasiment impossible** : à la grille d'entrée, le joueur rencontre le garde en service et le coursier **arrive pendant la scène**. Le coursier reste un vrai PNJ adulte ayant cette profession, mémorisé dans la distribution des rôles ; on ne requiert plus la coïncidence statistique des deux présences dans le même instantané de lieu. Les dialogues et issues sont conservés.
- **H5 — métiers parfois absents des populations** : les listes initiales d'emplois garantissent dorénavant au moins un artiste, un trafiquant, un contrebandier et une personne exerçant le travail du sexe parmi les adultes. Cela préserve les métiers réellement existants, sans fabriquer de personnages temporaires pour les scènes. Les métiers peuvent toutefois disparaître naturellement plus tard à cause des décès ; les histoires exigent toujours un PNJ éligible.
- **É11 — équipages en double et expédition perdue sans pertes humaines** : les membres d'un équipage en cours de mission, y compris les expéditions historiques **encore actives**, deviennent indisponibles dans les listes de quartier et leur agenda ne les replace plus en ville tant qu'ils sont dehors. Une mission achevée les libère. Sur un résultat « perdue », un décès confirmé est attribué via `NPCState.markDead` à un équipier déterminé reproductiblement et les autres restent **portés disparus** plusieurs jours, non arbitrairement déclarés morts. Une mission en échec peut aussi laisser un équipier blessé. Les anciens départs antérieurs au début de la partie ne provoquent aucun décès rétroactif dans la population initiale. Ces suites sont enregistrées dans le rapport de mission et affichées en EN/FR/ES/HU, avec les noms des PNJ persistants. Les réactions sociales et enquêtes sur les disparus restent à approfondir dans une passe narrative distincte.
- **Harnais Chromium** : le scénario de cadeau choisit un PNJ disponible et vivant, et non quelqu'un actuellement parti en expédition. Cette précision élimine un faux échec signalé lorsque les absences physiques sont devenues effectives.
- **Tests** : douze nouveaux tests de régression ciblés `audit-investigations-195.test.mjs`, couvrant casting, activation, expiration, dossiers simultanés, occupations minimales, présence physique et conséquences des missions. Test Chromium de bout en bout sur le moteur réel, compilation, contrôles statiques et suite complète à consigner dans le bilan final.

### Réserves propres à cette passe

- Les conséquences physiques des missions sont désormais effectives, mais la simulation des deuils, l'identification des corps, la reconstitution détaillée d'une expédition disparue et les réactions des familles demandent une rédaction spécifique et ne sont pas présentées comme achevées.
- L'audit des autres questions et scènes d'enquête (É9, É12) n'est pas terminé. L'utilisateur doit encore pouvoir exploiter les preuves et les cas qui ne dépendent pas de ce fournisseur de conversations.
- Les autres rubriques précédemment ouvertes du rapport restent à traiter : performance, langue, sons/licences, sécurité, économie et social.

## Nouvelle passe — interrogatoires, salaires différés et mémoire sociale

- **É9 — question ratée bloquée pour toujours** : une question de témoin qui échoue n'est plus rangée parmi les questions achevées. La tentative et sa date sont conservées par témoin/question ; pas de nouvelle tentative le jour même, mais possibilité de réinterroger le lendemain si le dossier est toujours ouvert et le PNJ disponible. Chaque essai coûte toujours trente minutes, contribue au travail d'enquête et modifie la relation. Une réponse ayant réussi, même partiellement, reste définitive. Cela ne contourne ni les preuves préalables requises ni l'expiration hebdomadaire des affaires.
- **É12 — rapport faux payé comme un bon rapport** : les rapports avancés reçoivent désormais **une indemnité fixe immédiate égale à la moitié** du barème complet (18/28/42), quel que soit le verdict, afin de ne pas révéler la culpabilité par le montant. Lors du retour différé du Conseil, l'autre moitié peut être accordée comme prime si la conclusion était correcte. Une conclusion nuancée reçoit 70 % de cette prime, une conclusion partielle 25 %, une conclusion fausse ou complice aucune prime. Le règlement est idempotent : impossible de toucher deux fois la même prime. Les effets professionnels/réputationnels différés d'origine sont conservés. Le montant total peut donc dépendre d'un retour au Conseil ; les dossiers clos sans retour ne versent pas leur prime par magie.
- **P1 — nom `undefined` dans le trafic** : remplacement des quatorze interpolations fautives `person.name` par `setup.World.encounterName(person)`, qui s'appuie sur l'identité du véritable PNJ persistant.
- **P2 — avances pendant le travail** : `NPCDesires.availableForApproach` transmet de nouveau la **personne** à `RomanceDates.isBusyActivity`, et non la chaîne de son activité ; les avances spontanées sont refusées pendant travail, sommeil et occupations réservées.
- **P3 — rejet mémorisé comme réussite** : les résolutions sociales intégrées de compliment, geste amical, accolade, flirt, rendez-vous, baiser et plaisanterie déclarent explicitement leur effet affectif (`positive`, `negative`, `neutral`). `NPCMemory` ne crée un souvenir de gratitude qu'après une réponse réellement favorable. Un geste rejeté peut donner un souvenir d'interaction déplacée négatif ; une plaisanterie neutre ne crée pas de faveur. Les actions de vol dissimulé conservent leur contrôle de détection distinct.
- **P7 — rumeur des corps du tueur** : correction de la propriété `duration` en `durationDays`, durée de douze jours maintenant effectivement respectée.
- **E4 — exception dans un hook du temps** : un hook en erreur est signalé avec son identifiant, mais ne bloque plus l'exécution des hooks suivants. Les exceptions ne sont pas silencieusement ignorées. Une erreur dans un hook peut toujours rendre sa propre mise à jour incomplète ; les diagnostics restent nécessaires.
- **Tests** : dix nouveaux tests `audit-social-investigations-196.test.mjs` couvrant relance d'une question, délai, salaire immédiat identique, primes différées non répétables, noms PNJ, indisponibilités, souvenirs négatifs, rumeur et exception d'un hook. Suite complète **641/641** sur 16 groupes, compilation SugarCube 2.30/Tweego et parcours réel Chromium desktop/mobile réussis. Le test F5 en origine persistante reste à effectuer séparément.

### Points ouverts après cette passe

- **É10, É13** : heures de fermeture de plusieurs activités occasionnelles ; parcours atypiques de restauration et de stocks.
- **P4–P6, P8** : âges des liens familiaux, plafonds des relations des scènes intimes, horaires des lieux et cohérence de l'arc du tueur.
- **E3, E6–E11** : changement de langue, mode strict du bundle, conservation de la mémoire, difficulté, RNG, audio et météo ; performance et test F5 sous origine persistante.
- **L1–L7**, risques de **licences audio/visuelles**, sécurité de la sortie publique et traces de debug.
- **É1 résolu en v0.1.204** : lois de probabilité bornées, dénombrement exact et simulation Monte-Carlo enregistrés dans `CASINO-EQUILIBRAGE-v0.1.204.md`.
- Les points documentés des lots précédents qui n'ont pas été classés comme résolus restent ouverts ; une suite Node verte ne suffit pas à garantir tous les parcours rares dans le moteur navigateur.

## Nouvelle passe — horaires des petits boulots et cohérence sociale

- **É10 — horaires hétérogènes des petits boulots** : le système commun `CasualWork` définit maintenant une fenêtre d'activité et vérifie que **toute la durée** du travail tient avant la fermeture, y compris aux casernes, à la Cour des expéditions, à l'infirmerie, aux élevages d'insectes, au mycélium, aux entrepôts, au restaurant communautaire, dans les Bas Quartiers et dans les Hauts Quartiers. Les horaires existants des quartiers sont réutilisés ; les deux quartiers sans fenêtre propre reçoivent une période de travail de jour explicite. Le contrôle s'applique à l'affichage et à l'API, avant de consommer l'offre ; l'accès réel aux Hauts Quartiers reste requis. Texte d'indisponibilité localisé en EN/FR/ES/HU. Les tâches révélées de la Place centrale conservent leurs restrictions spécifiques existantes.
- **É13 — restauration clandestine** : aider le restaurant des Bas Quartiers exige désormais 90 minutes avant sa fermeture et ne peut être fait qu'une fois par jour, y compris si l'action est appelée directement. La commande est désactivée quand ce n'est pas possible.
- **É13 — réquisition des entrepôts** : l'objet est réellement ajouté à l'inventaire **avant** de débiter le prix et la quantité en stock. Un ajout refusé ne coûte plus rien. L'ancien texte de résultat de la veille est vidé lors du changement de jour.
- **P4 — familles impossibles** : la réutilisation d'un groupe familial vérifie maintenant la différence d'âge pour **chaque nouvel enfant**, pas seulement pour le premier. Aucun adulte de moins de 18 ans de plus qu'un enfant ne reçoit un rôle de parent, même lorsqu'il n'existe aucun parent éligible : le mineur reste non accompagné, plutôt que de recevoir une filiation biologiquement impossible.
- **P5 — progression intime hors plafonds** : les résolutions de rendez-vous intimes passent désormais par `SocialActions.changeRelation` et son budget quotidien commun, au lieu de modifier directement la réputation individuelle hors contrôle. Les effets négatifs et positifs utilisent la même mécanique anti-répétition que les autres interactions volontaires.
- **P6 — réfectoire fermé et rendez-vous** : les sorties aléatoires « manger » ne se produisent plus dans le réfectoire fermé ; les créneaux proposés pour des rendez-vous au restaurant s'achèvent avant sa fermeture, **durée de rencontre de 90 minutes comprise**. La présence des PNJ pendant leurs véritables repas prévus n'est pas touchée.
- **P8 — arc du tueur et remplacement caché** : une fois désigné, le coupable reste le même PNJ même s'il meurt. Le système ne désigne plus automatiquement un nouveau prêtre ; aucune nouvelle découverte de corps n'est provoquée après la mort de l'assassin. Une déduction finale n'est plus proposée si l'identité du coupable référencée par le fil est introuvable. Les indices existants et la possibilité de déduire avec un coupable mort mais toujours identifié sont conservés.
- **Tests** : nouvelle suite de treize régressions `audit-daily-life-197.test.mjs`, couvrant les bornes exactes des horaires, le refus sans consommation d'offre/jetons, la famille, les plafonds sociaux, les créneaux de restaurant et l'identité du coupable. Tests Node, compilation Tweego et navigateur Chromium consignés dans le bilan de livraison.

### Réserves de cette passe

- Les limites des petits boulots restent **par offre**, pas un quota arbitraire de revenus quotidien interquartiers. Les métiers à service fixe sont déjà limités séparément.
- Les mineurs non accompagnés peuvent être présents dans le monde ; une histoire ultérieure pourra leur attribuer des tuteurs **sans** créer de filiation parentale incohérente.
- La mort anticipée du tueur peut empêcher de découvrir les treize lieux prévus ; cette clôture inachevée de l'arc est volontairement préférable à un nouveau tueur inexpliqué. Une suite narrative spécifique à la mort du coupable reste à écrire.
- Les autres rubriques ouvertes restent notamment E3, E6–E11, S7–S10, les localisations L1–L7 et la performance. L'avantage maison (É1) est traité séparément en v0.1.204.

## Nouvelle passe — changement de langue sans nouvel événement, premières traductions d'enquête

- **E3 — traduction réexécutant le passage actif** : la bascule linguistique ne doit **jamais** utiliser `Engine.show()` ou `Engine.play()` : le prologue possède des `<<set>>` et de nombreux passages exécutent des `<<run>>` à l'entrée. `setup.refreshCurrentPassage` actualise maintenant **dans les mêmes éléments DOM** les traductions rendues par `<<i18n>>` et les libellés de `<<i18nlink>>`. Le Wikifier ne reçoit que la traduction concernée, avec ses variables échappées ; le script narratif du passage, ses actions et son état ne sont pas rejoués. Les liens existants conservent leurs écouteurs d'événements. Les boutons de langue, la barre latérale et les libellés simples du panneau de lieu sont mis à jour sans navigation. L'écran du prologue avec une pénalité d'attitude/stress a été testé **dans SugarCube 2.30 et Chromium**, y compris le retour à la langue initiale, l'absence de nouveau moment historique et la continuité du lien.
- **L1 — conclusions d'enquêtes ES/HU** : remplacement de **21 libellés dans chacune de ces langues** (42 chaînes au total), qui reproduisaient « Registrar la conclusión: apprentice » ou « A következtetés rögzítése: apprentice ». Les options désignent désormais une personne ou une hypothèse concrète, chacune distincte et fidèle au contenu des versions anglaise et française. Le test impose l'absence d'identifiants techniques dans les libellés.
- **L5 — compétence/confiance du superviseur** : traduction du critère de confiance de promotion à la Place centrale en espagnol et en hongrois.
- **L7 — clé manquante** : ajout de `insect.result.tooLate` dans les quatre langues, pour que le message soit prêt lorsque l'action de candidature cesse d'être grisée par d'autres contraintes.
- **Tests** : nouvelle suite `audit-language-198.test.mjs` (six cas ciblés, dont répétition du changement de langue et mise à jour des liens/DOM) ; ajout au smoke Chromium d'une épreuve **réelle** de traduction sans réapplication du `<<set>>` du passage `QuarantineDemandRelease`. L'ancien test de sécurité de la macro `<<i18n>>` a été adapté à sa nouvelle structure DOM. Le scénario d'initiative spontanée du smoke a été rendu déterministe pour ne plus dépendre d'un PNJ éventuellement absent ; la logique des initiatives reste testée séparément.

### Limites de cette passe

- Les éléments de texte écrits dans des panneaux personnalisés directement en JavaScript (hors macros de traduction et barre latérale) ne sont pas tous retraduits immédiatement : ils utilisent déjà la nouvelle langue lors de leur **prochaine actualisation normale**, sans recréer un passage. Il ne faut pas rétablir `Engine.show()` pour masquer cette limite.
- **L2** : accords de genre français et descriptions des PNJ ; **L3** : choix éditorial cohérent du tutoiement/vouvoiement sur le corpus entier ; **L4** : tableaux de dialogue du médecin ; **L6** : passe d'accents et de typographie restent ouverts. Ces sujets nécessitent une revue de prose et des contrôles dédiés, non un remplacement automatique aveugle.
- Restent aussi ouverts les autres risques techniques du rapport (strict mode, registre de faits, performances, contrôle de F5 réel et licences). La suite de tests et le bilan de compilation sont consignés avec la livraison et ne prouvent pas chaque écran de toutes les langues.
- **E8 — noms des difficultés non traduits** : confirmé dans le moteur livré : SugarCube 2.30 produit des valeurs `<option value="0">` jusqu'à `3`, et non `easy`/`medium`/`hard`/`impossible`. Le localisateur détecte maintenant **le contrôle de difficulté par son identifiant réel** et traduit les quatre options selon leur position, ainsi que le titre et la description. Le réglage enregistré continue à utiliser les identifiants stables, sans changement de difficulté à la bascule de langue. Un test Node reproduit les valeurs numériques et le parcours Chromium ouvre le véritable panneau SugarCube.

- **Tests d’options corrigés** : un ancien test de difficulté simulait des identifiants d’options non utilisés par SugarCube 2.30 ; il a été réécrit avec les indices réels (`0` à `3`) et la classe d’ID normalisée en minuscules, comme vérifié dans Chromium.

## Nouvelle passe — prose française, genre et diversité du médecin

- **L2 — accords du personnage joueur (partiel, mécanisme réutilisable)** : la fonction commune `setup.inflectTranslationGender()` résout désormais les variantes françaises de **mots ou syntagmes complets** `[[player|masculin|féminin|neutre]]` avant d'interpoler les valeurs potentiellement fournies par les sauvegardes. Un personnage féminin ou intersexe n'hérite donc plus automatiquement d'un masculin dans les clés annotées (promotion, blessures, certaines carrières et scènes d'accueil). `variables.genders[role]` autorise une inflexion explicite des rôles PNJ avec une identité connue, sans la déduire d'un prénom. Les tableaux narratifs affichés par `textsegments` appliquent le même principe avant le rendu en `textContent`. Aucune entrée utilisateur n'est passée au Wikifier sans échappement. **Cette passe n'annote pas toutes les chaînes susceptibles d'accord grammatical** ; les PNJ neutres en anglais mais genrés arbitrairement en français restent une catégorie de révision à poursuivre.
- **L3 — narration vs personnages** : harmonisation en **vouvoiement narratif** des textes de 286 clés des 50 Vies entremêlées, de 40 entrées des histoires des Hauts Quartiers et de 26 entrées du parcours clandestin de la Maison des Assemblées. Les propos à l'intérieur des guillemets français `« ... »` gardent le tutoiement ou vouvoiement propre aux personnages, pour ne pas niveler leurs voix. Les conjugaisons particulières (`vous partiez`, `vous terminiez`, `vous n'aviez`, `vous vous écartez`) ont été revues après conversion. La narration des autres familles n'est pas certifiée uniformisée mot à mot.
- **Sources générées** : les 286 corrections des Vies entremêlées ont été écrites **dans les fichiers manuscrits** `src/build/narratives/*.txt`, puis recompilées avec `build-living-stories.mjs`. Le fichier de traduction généré correspond exactement au corpus source ; il ne faut pas éditer uniquement le JavaScript généré.
- **L4 — médecin du logement, français** : au lieu de 10/8 scènes par ton, la langue française expose désormais **20 ouvertures et 20 réponses** dans chacun des tons acceptable, prudent et hostile, au même nombre que EN/ES/HU. Les nouvelles scènes associent observations matérielles et remarques propres au ton avec les descriptions déjà rédigées des options de logement ; chacune conserve le nom et l'avis du colocataire, les conditions pratiques, la question finale et l'indexage déterministe. Aucun repli silencieux sur l'anglais. Une partie des motifs de logement est réemployée pour préserver leur cohérence : ce sont vingt **combinaisons complètes distinctes**, pas vingt scènes intégralement nouvelles par ton.
- **L6 — première correction typographique** : correction ciblée de plusieurs accents dans les choix français des incidents quotidiens et de la caserne (honnêtement, écouter, équitable, saleté évidente, métal, etc.). L'audit recommande encore un balayage éditorial ES/HU et des corrections plus larges des accents et apostrophes ; **ne pas annoncer L6 entièrement résolu**.
- **Tests** : suite `audit-editorial-199.test.mjs` : accords des trois sexes, contenus de sauvegarde inoffensifs, 20 choix par ton sans doublons, grammaire du vouvoiement narratif, synchronisation du texte source et des traductions générées, accents corrigés. Les autres contrôles de version et smoke navigateur sont consignés dans la livraison de l'archive.

## v0.1.200 — avertissement adulte, météo par partie et interludes

- **Diffusion — confirmation 18+** : l'ancien lien direct « Entrer » de la page d'accueil est remplacé par un choix explicite : confirmer avoir au moins 18 ans et l'âge légal applicable, ou quitter vers un passage neutre. La confirmation (un auto-engagement, **pas un contrôle d'identité**) est mémorisée dans `localStorage` pour les entrées suivantes. En stockage bloqué, la déclaration fonctionne sans sauvegarder le choix. Traductions EN/FR/ES/HU et boutons actualisés en place lors du changement de langue. Aucun état de partie n'est modifié pour traduire l'écran.
- **Langue initiale** : première sélection par langue du navigateur (EN/FR/ES/HU), sans écraser la préférence SugarCube déjà enregistrée.
- **E11 météo** : la graine de la campagne complète désormais le nom du Bastion pour la météo déterministe. Deux parties portant le même nom ne partagent plus automatiquement toutes leurs séquences météo. Aucun tirage RNG n'est consommé.
- **E10 interludes** : les pistes musicales de transition restent non répétitives et espacées, mais leur lecture peut recommencer lorsqu'une piste est **à nouveau sélectionnée plus tard**, en remettant la position à zéro. Une piste terminée n'est jamais relancée immédiatement.
- **Réserves** : la vérification d'âge est déclarative ; les licences de plusieurs enregistrements restent à établir avant monétisation. Aucun contenu adulte impliquant des mineurs n'a été ajouté. Aucun autre défaut du PDF n'est déclaré résolu sans test.

## v0.1.201 — F5 non simulé / revue juridique des 25 sons (22 octobre 2026)

- **Test HTTP persistant** : `tests/browser-save-reload.mjs` met à disposition une vraie origin `127.0.0.1`, attend le moteur complet, clique la consommation de ration dans l'inventaire, recharge la page en vrai via DevTools Page.reload (équivalent F5) et vérifie le statut, l'heure, l'inventaire, une sauvegarde par `Save.slots.save(0)` pendant une modale et sa lecture par `Save.slots.load(0)`, puis la fermeture d'une modale. **Résultat ici : NON EXÉCUTABLE jusqu'au bout**, Chromium refuse la navigation via la politique d'entreprise `URLBlocklist:["*"]`. Ce refus apparaît dans la page d'erreur avec `Your organization doesn't allow you to view this site`; ne surtout pas le présenter comme un test passé. Aucun faux localStorage. Essai requis sur le Chrome de l'auteur ou en APK. `RELEASE_REQUIRE_F5=1` rend ce test obligatoire et bloque la gate si non réalisable.
- **Audio** : consultation des fiches officielles et confrontation au registre existant : 25 OGG, 15 pistes rattachées à des licences sources compatibles CC0/CC BY (3 nécessitent une attribution), 1 piste sous CC BY-NC 4.0 (`field-market.ogg`) incompatible commercialement, 9 sources non attestées (7 enregistrements sans auteur/autorisation, `field-cough-2.ogg`, `insect-hatchery.ogg` dont les licences exactes demeurent indisponibles/non confirmées). Aucune conversion/suppression automatique, par respect des ambiances sélectionnées.
- `ATTRIBUTIONS-AUDIO.md` fournit les titres, liens source, obligations d'attribution et actions ; `build/audio-rights.json` fournit l'identité SHA-256 des 25 sons ; `build/check-audio-rights.mjs` compare OGG et manifeste et refuse strictement les fichiers incertains en mode `--commercial`. Le build Tweego possède désormais un garde-fou `BASTION_COMMERCIAL_RELEASE=1`, qui échoue tant que les 10 licences ne sont pas réglées.
- **Réserve** : aucune commercialisation n'est autorisée par ce seul audit : les illustrations demandent une vérification distincte, et l'origine sonore a été reliée à son URL mais pas authentifiée par analyse d'empreinte sur les fichiers originaux distants.

## v0.1.202 — historique de téléchargements Freesound et inventaire d’illustrations (22 octobre 2026)

- Ajout du registre permanent **`PROVENANCE-AUDIO.md`** : 25 sons avec nom du fichier intégré et original/intermédiaire, titre, auteur, site, URL, licence et niveau de confiance, plus les pages candidates tirées des captures d’historique fournies par l’auteur. Les preuves machine et hashes sont dans `build/audio-rights.json`.
- Quatre licences précédemment non certifiées ont été confirmées sur leurs fiches d’origine : `field-cough-2` (mariiao2, CC0), `insect-hatchery` (TravieDoodle, CC0), `spot-bar-brawl` (JoeDinesSound, CC0 ; 30,466 s), `field-refectory` (aisselles, CC0 ; originale M4A 97,237 s et boucle traitée 95,637 s, exactement raccord 1,6 s). Pas de prétendue comparaison acoustique bit-par-bit avec les originaux téléchargés.
- Le bilan passe de 15/25 à **19/25** sources compatibles avec usage commercial selon licence ; le build commercial **reste bloqué à 6 pistes** : la source Nakhas CC BY-NC et 5 pistes non rattachées sans ambiguïté à leur origine (`field-barracks`, `field-lower-bar`, `field-press`, `field-square`, `field-warehouses`). Les pages candidates CC0 ne débloquent pas le statut d’un OGG non identifié.
- `ATTRIBUTIONS-IMAGES.md` consigne la déclaration de l’auteur que les 29 images WebP du projet ont été produites via OpenAI, avec SHA-256. Le droit contractuel sur les sorties ne prouve pas l’absence de droits d’éventuels tiers.
- Aucun son, image ou système de jeu n’a été remplacé. Les tests audio et le garde commercial ont été mis à jour et complétés. Le véritable F5 HTTP reste à valider comme décrit en v0.1.201.


## v0.1.203 - source audio confirmed by the creator (22 October 2026)

- No sound bytes or gameplay changed. Original/source identifiers confirmed for CHallSmith bar (Freesound 870550, CC0 source), mark646 press (209217, CC0), Malcolm_Wilson_Multimedia warehouse (841261, CC0). Duration differences match known 1.6 s crossfades (bar and warehouse) and 1.5 s press edit.
- For barracks and square, the author confirmed one of two stated sources, each independently CC0, but did not choose an exact Freesound ID. Registry retains both URLs and does not pretend one is definitive. Precise credits remain desirable.
- Copyright risk: CHallSmith expressly warns of possible third-party jukebox music. This source is marked CC0 at sound-page level but remains under independent **commercial hold**. Nakhas market CC BY-NC likewise stays blocked. This leaves **23/25** acceptable licensed assets and **2 commercial blockers**.
- The machine registry and commercial checker distinguish a source license from any embedded third-party-content hold; user-confirmed homogeneous CC0 alternatives must carry both URLs. New targeted tests check all these contracts.
- Real F5 with persistent origin/Android remains unconfirmed, unchanged from v0.1.201.

## v0.1.204 — audit É1 : cotes du casino et limite des manches

- Ancienne économie effectivement exploitée : sur Cartes du registre les bonus
  génériques de compétence et de difficulté atteignaient 94–99 % de chance
  avec un personnage correctement entraîné. Les versements réduits à ×1,8 / ×1,25
  ne suffisaient pas à éviter une espérance très positive. Le jeu de hasard
  pur (Os de cendre) donnait aussi un avantage au joueur en mode Facile.
- Deux lois de probabilité explicites et bornées, avec récompenses et mise
  exacte, remplacent les vérifications génériques. Les cartes utilisent les
  trois compétences pertinentes et les pénalités de condition, sans faire
  dépendre un jeu de cartes de la réputation générale ou d'un jet exceptionnel
  de conversation. Les Os n'utilisent aucune compétence ni difficulté.
- `CASINO-EQUILIBRAGE-v0.1.204.md` décrit 448 dénombrements exacts et
  44 800 000 manches Monte Carlo : **aucune des configurations n'est
  bénéficiaire en espérance pour le joueur**, même en Facile et avec les
  compétences au maximum. Avantage minimal vérifié : 2,8 % par mise.
- Les manches ne peuvent pas être lancées après fermeture, sans droit d'accès,
  avec une mise interdite ou avec moins de 30 minutes disponibles. Les
  interruptions remboursent la mise sans consommer de RNG ni de résultat.
- Huit tests Node ciblés : dénombrement, progression de compétence, effet de
  la difficulté et de la fatigue, paiements effectifs, refus sans débit,
  interruptions, persistance déterministe des tirages.
- Réserve distincte : la validation F5 sous une origine HTTP stable / Android
  reste à réaliser. Une espérance négative n'interdit pas les séries de gains.

## v0.1.205 — temps CPU des simulations PNJ et autonomie quotidienne (22 octobre 2026)

- Accélération ciblée **sans toucher au pas de 15 minutes** : recrutement des expéditions (suppression des scans par candidat), RNG normalisé (chemin rapide sans cache entre sauvegardes), échéances des humeurs, index éphémère des proches malades, autonomie journalière du Patient Root avec détection des morts et compromis.
- Mesure comparative de cinq sommeils complets de huit heures avec 130 résidents et tous les hooks : médiane v0.1.204 = **757,11 ms**, v0.1.205 = **473,19 ms**, soit **×1,60 plus rapide** dans le Node VM du banc. État de campagne intégral identique, octet pour octet, sur les cinq graines ; autres comparaisons de plusieurs cycles et incidents de roster également identiques. Voir `PERFORMANCE-PNJ-v0.1.205.md` et `tests/npc-performance-audit.mjs`.
- Cette passe traite une **partie du point « Perf »** : la simulation CPU. Elle ne réduit **pas encore** les centaines de kilo-octets du state PNJ ni le clonage/compression à chaque navigation. Le vrai F5 sous origine persistante et la mesure sur Android restent ouverts.

### v0.1.209 - Correction des sauvegardes manuelles apres vrai F5

Le second rapport du test HTTP/Chrome Windows (v0.1.208) valide le F5 de
l'etat actif mais constate qu'un slot manuel cree dans une modale a disparu
apres F5. Le code de SugarCube 2.30 confirme la cle physique
`<Story.domId>.saves` pour les slots, distincte de `Config.saves.id` qui
identifie uniquement le contenu. Le nettoyeur retire dans v208 cette cle
legitime. v209 protege `soupir-the-bastion.saves` en plus de
`soupir-the-bastion.state` et conserve la suppression des anciens slots via
`Save.slots`/`Save.autosave` suivant leur `id`. Le test F5 reel controle
maintenant `localStorage` et la valeur `id` du slot avant reload.
Un nouveau rapport utilisateur v209 reste necessaire pour prouver la
restauration du slot et la persistance apres fermeture complete du navigateur.

## v0.1.214 — E7, mémoire durable du registre d'événements

- **E7 corrigé au niveau d'EventLedger** : les 640 enregistrements récents ne sont plus l'unique mémoire des faits importants. Les faits significatifs sortants sont archivés en structure compacte, sans dupliquer les tâches, les récompenses ni les conséquences déjà appliquées ; les affichages banals restent éphémères.
- `knows`, `reveal`, `teach`, `forObserver` et `forThread` voient les faits archivés. Les rumeurs différées peuvent encore atteindre des PNJ via `SocialRipples.deliver` lorsque leur événement source n'est plus dans la fenêtre récente ; les comptes-rendus restent limités à la connaissance de chaque observateur.
- **Anciennes sauvegardes v3** conservées (champ `archive` ajouté à la demande). Les faits déjà supprimés avant la migration ne peuvent pas être reconstruits. La mémoire d'autres sous-systèmes avec leurs propres limites n'est pas modifiée.
- Stress test documenté : **300 faits archivés sur 5 100 événements**, environ 115 Ko de JSON en plus pour ces faits, et aucun des 4 800 messages ordinaires archivé. Test autonome `src/tests/event-memory-audit.mjs` ; détails dans `src/docs/history/qa-audits/CONTRE-AUDIT-v0.1.214.md`.
- **768/768 tests Node**, Tweego 2.1.1/SugarCube 2.30, Chromium isolé avec validation E7 sur moteur réel et mobile 390px, cinq simulations 30 jours réussies. F5 réel v214 et APK toujours à vérifier séparément.

## v0.1.217 — N8 / diffusion : traduction à chaud et console DEBUG

- N8 traité pour les textes produits par `setup.t` dans les écrans et modales visibles, sans relancer un passage ; validation sur le vrai moteur SugarCube à la Place centrale et aux Bas Quartiers (quatre langues et description narrative). Textes non basés sur dictionnaire encore à marquer explicitement si nécessaire.
- Console de debug **absente des réglages publics** ; activable seulement dans un build local de développement explicitement marqué `BASTION_DEV_TOOLS=1`. Une préférence sauvegardée antérieure ne la réactive plus.
- Rétrocompatibilité sauvegardes v3 préservée. Voir `docs/history/qa-audits/CONTRE-AUDIT-v0.1.217.md`.
