# SOUPIR: The Bastion — v0.1.229 : informations et interventions

Base de référence : v0.1.228. Augmentation de version strictement +0.0.1. Dossier `src/` intégral, sans anciens fichiers supprimés et sans build compilé dans l'archive. Toutes les données de sauvegarde conservent le format v3.

## Fonctionnalités

- `setup.NarrativeOpportunities` est une couche légère qui référence des faits `EventLedger` seulement lorsque le joueur en connaît une **rumeur publique réellement diffusée**. Elle ne crée ni personnages, ni événements de départ, ni missions prédéterminées. Jusqu'à quatre affaires encore actionnables sont listées dans le carnet des personnes.
- Deux familles initiales : retenue de paie (`wagePressure`) et service réclamé au titre d'une dette (`serviceDemand`). Les options sont différentes selon le levier, les rencontres réellement effectuées et la connaissance disponible.
- Trois niveaux de savoir, distincts de la vérité cachée : (1) rumeur de quartier ; (2) déclaration d'un acteur adulte ; (3) examen d'éléments comptables vérifiables. Une affirmation peut être mensongère, évasive, vraie ou mal comprise. L'examen matériel peut corroborer, contredire ou rester inconclusif.
- Faux bruit public occasionnel : un refus d'abuser de son pouvoir (`refusedDominance`) peut être accusé, malicieusement, d'avoir retiré une paie ou extorqué un service. La fausse allégation se trouve uniquement dans la **version publique** ; le fait privé conserve sa nature originale. Ne jamais révéler au joueur la vérité du journal.
- Actions : audition en conversation ; examen de registre (45 min, lieu de travail) ; aide réelle avec les jetons du joueur sans annulation automatique du problème ; confrontation (30 min) ; pression contre de l'argent pour acheter le silence (30 min, retenue de paie) ; marchandage autour d'une dette (30 min, service exigé) ; dénonciation publique (45 min), même fondée sur une rumeur.
- Une dénonciation n'est pas une preuve ; le Conseil peut sanctionner injustement un innocent ou classer une plainte fondée. Sa décision dépend des témoignages, des indices (y compris contradictoires), de la réputation et de l'influence institutionnelle. Quand un accusé est sanctionné, l'effet touche aussi son état et son travail. Une restitution éventuelle transfère de vrais jetons entre PNJ.
- Les fiches personnelles n’affichent plus les tags privés d’événements `npcAutonomy` comme certitudes sur la seule base d’une rumeur ou d’une déclaration. Les paroles restent lisibles dans le journal, séparément. Deux tests historiques ont été adaptés pour exiger cette confidentialité plus stricte.
- `PowerLevers.intervene()` ne supprime plus magiquement une pression par une simple promesse de protection ; le joueur marque son engagement mais l'affaire reste ouverte. La résolution ultérieure peut venir des adultes eux-mêmes.
- Vers le septième jour après une pression, la victime peut, suivant les probabilités et son caractère, résister, dénoncer ou céder même sans action du joueur. La conclusion peut devenir une rumeur locale que l'on entend plus tard. Un marqueur de résolution compact empêche de rouvrir une affaire ancienne après nettoyage du journal.
- Traductions complètes des nouvelles interactions et des suites publiques en français, anglais, espagnol et hongrois. Aucune option de coercition sexuelle ni aucun mineur inclus dans le nouveau mécanisme.
- Compatibilité des sauvegardes v228 : quand une rumeur ancienne ne possède pas `claimKind`, son type est reconstitué à partir de **sa clé publique** et jamais d'une lecture de la vérité secrète.

## Validation / limites

- Validateur de l'architecture et compilation Tweego (349 modules) réussis.
- Suite Node ciblée v229 : 22 tests (confidentialité, faux bruit, adultes, niveaux de preuve, efficacité des dénonciations, jetons, durabilité, anciennes rumeurs, traductions, limite du carnet) ; tests historiques ciblés aussi relancés.
- Test Chromium/SugarCube de vrais boutons du carnet et d'une accusation à 45 minutes, avec lecture persistante au jour 32.
- Comparaison ciblée de 3 politiques « aider / exploiter / ignorer » dans **deux mondes**, en utilisant les mêmes personnes générées, incident et rumeur. Vérifie les jetons, les relations, la suite autonome du jour 9 et la mémoire après sauvegarde au jour 60. Ce n'est **pas** une simulation intégrale de 60 journées de survie (les journées intermédiaires ne font pas tourner tous les sous-systèmes).
- La simulation pleine population de 60 jours avec les 3 bots dépasse le délai de test de l'environnement. Les essais Android, le vrai F5 persistant et la suite exhaustive d'environ 960 tests ne sont pas couverts ici. La taille de l'état complet reste à optimiser et recontrôler.

## Canon

Respecter toujours la matière des trois romans : la Mange-Douce est un prédateur gélatineux, **pas une drogue** ; les Verriers sont des organismes à la fois plante/animal/champignon ; les Ignifères sont des petits lézards. Le Bourdon, les plaques de mycélium, la nourriture fade et les injustices contre les nouveaux arrivants restent les références du quotidien. L'exploitation de mineurs demeure une réalité sociale de fond sans violence sexuelle jouable ni inclusion de mineurs dans ces mécaniques.
