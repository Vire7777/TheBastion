# SOUPIR: The Bastion — v0.1.215

**Correction ciblée des points S7–S10 du contre-audit de la v0.1.209.**

Base précédente : **v0.1.214**. Livraison : ZIP complet de `src/` (pas de HTML compilé). Tweego 2.1.1 / SugarCube 2.30.0. `SAVE_FORMAT.version` demeure **3**.

## S7 — points de compétence lors de la création

**Cause :** `CharacterCreation.skillValue()` additionnait la pénalité de départ d'un trait à l'allocation payée avant de ramener le résultat à zéro. En présence d'une pénalité de `-1`, une première allocation pouvait donc coûter un point sans augmenter la compétence affichée.

**Correction :** la composante innée est bornée à zéro avant d'y ajouter les points effectivement dépensés et l'expérience. Une allocation attribue ainsi bien un niveau visible (sous réserve du plafond). Les handicaps des traits restent actifs sur les bonus de départ positifs et via les effets situationnels définis par `TraitEffects` ; les coûts des traits et les compétences maximales ne changent pas. Les anciennes allocations v3 restent lisibles, mais certains personnages ayant investi malgré une pénalité voient légitimement leur niveau augmenter d'une unité.

**Tests :** achat/annulation d'un niveau pénalisé ; 150 personnages générés et contrôle des allocations visibles ; pénalité situationnelle « Mauvaise vue » toujours active.

## S8 — guérison accélérée par les siestes

**Cause :** toute période de sommeil d'au moins quatre heures faisait perdre une « nuit de maladie », permettant de consommer plusieurs nuits de convalescence dans une seule journée.

**Correction :** les heures de sommeil se cumulent jusqu'à **sept heures de repos effectif** ; une diminution des `remainingSleeps` et de la gravité n'est autorisée **qu'une fois par jour du jeu**. Une fois le cycle enregistré, les autres siestes de la même journée n'accélèrent pas la guérison. Une sieste courte chez un personnage sain ne déclenche plus non plus un nouveau tirage de maladie. L'état `illness` a deux champs facultatifs (`recoveryRestHours`, `lastRecoveryDay`) initialisés au besoin pour les anciennes sauvegardes v3. Les soins professionnels gardent leur rôle de récupération plus rapide.

**Tests :** deux siestes de quatre heures = une seule étape de guérison, une autre sieste le même jour n'en donne pas deux ; nouveau jour requis pour la suivante ; migration implicite d'une maladie ancienne v3.

## S9 — « Exiger d'être libéré » en boucle

**Cause :** le lien de protestation restait disponible à volonté, retirait un point de relation à chaque visite et incrémentait le stress sans le bornage partagé.

**Correction :** la première demande inscrit `quarantineDemandedRelease` dans la partie v3, applique une seule pénalité de relation et ajoute du stress via `Survival.adjustNeed` (borné à 0–100 avec les effets des traits). Les trois passages qui proposaient cette demande ne réaffichent plus le lien une fois le choix effectué. Demander autre chose aux gardes reste possible. Une sauvegarde F5 ne rejoue pas la sanction (protection héritée de v0.1.210). Un test de la v0.1.210 et le parcours Chromium ont été ajustés à la règle « une protestation par arrivée ».

## S10 — frais et déplacements

- **Soins :** le prix est débité **avant** l'avance de temps. Une échéance de loyer pendant l'acte ne peut donc pas rendre un traitement réalisé gratuit. Si le traitement est interrompu avant d'être administré, le prix réservé est remboursé ; si le moteur lance une exception pendant l'activité, il l'est également avant propagation de l'erreur.
- **Chantiers de logement :** lors d'un déménagement, les matériaux *encore réservés* dans les chantiers actifs sont réintégrés au stock de matériaux. Les travaux déjà effectués ne sont pas transférés et les ressources perdues/consommées durant une mésaventure ne sont pas recréées ; les chantiers terminés ne remboursent rien. Le remboursement est idempotent.
- **Admission :** les quatre heures sautées lors de l'examen d'entrée imposent maintenant les coûts passifs normaux en faim, soif et fatigue, sans exécuter artificiellement toute la simulation PNJ avant l'admission. Ce débit n'a lieu qu'une fois.
- **Volonté de fer / stress :** les gains de stress liés à la maladie, à la protestation en quarantaine et au sommeil dehors passent par le modificateur de trait existant. Ce traitement est **ciblé** ; tous les appels anciens à `setStress` dans les autres quartiers n'ont pas été réécrits, et une harmonisation complète reste un chantier distinct.

**Tests :** soin prépayé avec un loyer prélevé en cours d'acte ; remboursement de soin interrompu ; récupération de matériaux réservés sans duplication après deux déménagements ; application du coût de quatre heures d'admission une seule fois ; réduction du stress lors de maladie pour un personnage ayant Volonté de fer.

## Vérifications exécutées

| Contrôle | Résultat |
|---|---|
| 11 nouveaux tests S7–S10 | Réussis |
| Ensemble des tests JavaScript du projet | **779/779 réussis**, en 16 groupes |
| Validateur d'architecture et de syntaxe | Réussi, 329 modules, 0 violation |
| Compilation Tweego 2.1.1 / SugarCube 2.30 | Réussie |
| Smoke Chromium isolé sur véritable SugarCube 2.30 | Réussi, navigation/modales/sauvegardes internes/PNJ/mobile 390 px |
| 5 simulations de survie de 30 jours | Terminées sans erreur technique, chacune sur un seul profil/graine |
| F5 HTTP persistant Windows de cette version | **Non réexécuté** ; dernière confirmation du navigateur réel v0.1.209 |
| APK Android réel | **Non testé** dans cet environnement |

Les simulations isolées ne démontrent pas que l'équilibrage est optimal : le nouvel arrivant en difficulté Moyenne finit par exemple avec **4 jetons** et **66,78 de santé** dans l'unique essai de ce profil.

## Périmètre, compatibilité et suites

- **Aucune modification** des PNJ, des arcs narratifs, du bestiaire, des images, des sons ou du format de sauvegarde (v3).
- Les ressources binaires des versions 0.1.214 et 0.1.215 sont identiques.
- Les modifications du gameplay S7–S10 sont couvertes par les nouveaux tests ciblés, mais les cas Android/F5 réels et l'équilibrage nécessitent toujours une vérification externe.
- **Reste à faire :** harmonisation complète des modificateurs de stress dans les quartiers, revue de l'équilibrage Nouveau venu, contrôles Android après fermeture forcée et mise à jour de l'APK, puis localisation/finition du contre-audit.
