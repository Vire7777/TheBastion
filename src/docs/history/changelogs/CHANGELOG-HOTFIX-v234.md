# SOUPIR: The Bastion — v0.1.234 (hotfix)

Base : v0.1.233. Version STRICTEMENT corrective ; sauvegardes v3, romans, musique, livres, images et mécanismes narratifs préservés.

## 1. Fenêtres et actions — régression v231

- `GameModal._locked` empêche toujours une fermeture accidentelle par Échap, par le bouton de fermeture ou par le fond. En revanche, un événement, un combat, une expédition ou une déduction peut maintenant **passer à sa scène suivante**, puis se fermer depuis son bouton de continuation.
- Nouveau `GameModal._recoveryLocked` et option explicite `recoveryLock:true` **réservés au dialogue de récupération des sauvegardes** ; ce dialogue interdit toujours une substitution programmatique et une fermeture ordinaire tant que l'utilisateur n'a pas choisi. Une fermeture forcée n'est utilisée qu'à l'issue de son choix.
- `ContextEvents.addButton` verrouille synchroniquement l'ensemble des choix d'une scène au premier clic. Un clic répété sur le même bouton ou sur un autre choix de la même scène ne peut plus appliquer une deuxième récompense. Un nouvel écran crée une liste d'actions neuve.
- `ContextEvents.finish` et `showResult` refusent d'archiver ou de présenter une seconde fois le **même** `instanceId`. Ce verrou persistant complète la protection DOM contre les handlers périmés.

## 2. Rencontres intimes entre adultes

- Vérification commune à la génération des candidats **et** à leur exécution : relation romantique réciproque, confiance et affection dans les deux sens, absence de peur/rancune élevées, de dette entre les deux personnes, d'autorité économique/professionnelle/matérielle/personnelle, de secret compromettant et de vacation sous contrainte.
- Blocage conservateur pendant 60 jours après un abus pertinent (chantage, paie retenue, menace de logement, pression pour dette), même si la pression n'est plus en cours. Aucun détail intime n'est rendu public.

## 3. Mémoire et localisation

- Les 19 étiquettes biographiques dirigées des 10 actes v233 rejoignent enfin la liste de faits persistables (`NPCLife.FACT_TAGS`). L'EventLedger garde ses règles de connaissance : un fait privé n'est pas dévoilé au joueur par ce changement.
- La journée réelle de la solidarité (`reasonDay`) rejoint les faits archivés et les valeurs de conversation ; la variante d'une ancienne sauvegarde sans date récupère la journée de l'événement d'origine ou de la réplique, sans afficher `{reasonDay}`.
- Révisions éditoriales en espagnol (défi hiérarchique) et hongrois (entraide familiale, visite privée). Le test de fidélité des traductions reste inchangé.

## Tests et limites

- 7 tests de régression v234 ajoutés (fenêtres, récupération, clic unique, récit, consentement, mémoire).
- Les 1 006 tests historiques et nouveaux ont réussi : 4 groupes, dont les 2 groupes les plus longs ont été repris par segments dans de nouveaux processus après expiration du premier lancement global. Cela **ne constitue pas une seule exécution ininterrompue**.
- Compilation Tweego/SugarCube du jeu complet et validation des 351 modules JS réussies.
- Contrôle Chromium réel du DOM avec les fonctions de fenêtres et boutons extraites du source : transitions événement/combat, trois clics = une récompense, continuation, Échap et protection de la récupération. L'environnement a bloqué l'ouverture locale du HTML compilé complet ; ce contrôle n'est **pas** un parcours intégral en navigateur du jeu.
- Pas de benchmark réel de 8 slots au jour 60, pas de test APK Android ni de test F5 Windows sur la compilation v234.

## À faire ensuite (hors v234)

- Histoires longues : arcs causaux, mémoires exprimées, variété des voix et effets sur le responsable.
- Environnement Windows/Android : essai réel d'un événement à récompense, d'un combat, des expéditions, d'une déduction, des récupérations après arrêt et chronométrage des sauvegardes.
