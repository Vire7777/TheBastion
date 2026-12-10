# SOUPIR: The Bastion — v0.3.81 CANDIDAT

Base : v0.3.80 CANDIDAT. Correction ciblée des deux défauts reproductibles du rapport d'audit du 7 décembre 2026 ; pas d'équilibrage piloté par des benchmarks comportementaux.

## Sauvegarde des expéditions (SAVE-002)

- Le checkpoint de terrain reste la source de vérité. À chaque écriture, une copie de secours exacte de la même étape et une empreinte de cohérence sont conservées dans le run actif. La copie n'est pas une étape antérieure et ne permet pas de rejouer un tirage.
- Distinguer une ancienne sauvegarde légitime dépourvue de checkpoint terrain d'un checkpoint présent mais vide, nul ou invalide. Validation de l'identité, du manifeste, de l'équipage, des positions, de la narration et des compagnons. Ne pas utiliser le moteur historique comme solution de repli d'un checkpoint endommagé.
- Écran de secours en français, anglais, espagnol et hongrois : restaurer la copie fiable si disponible, ouvrir les sauvegardes natives, exporter localement le diagnostic. Pas de retour forcé, de salaire fictif ou de libération des PNJ. Une restauration d'état après finalisation partielle est refusée.
- Les checkpoints valides antérieurs à cette version reçoivent leur copie au premier chargement. Si l'ancien checkpoint et sa copie sont absents/illisibles, le jeu ne peut pas inventer les données manquantes : charger une sauvegarde intacte.
- Les données du checkpoint sont dupliquées pendant une expédition active ; coût de stockage supplémentaire, non profilé sur appareils physiques. Pas de modification de la difficulté ni des conséquences de terrain.

## Économie des Living Stories (NAR-001)

- 32 choix monétaires dans 11 fichiers sources ont des transferts explicites, contrôlés à la compilation. Les montants, textes narratifs, 50 histoires, 119 scènes et 305 choix restent inchangés.
- Le débit et le crédit concernent le portefeuille réel de l'acteur nommé et/ou du joueur. Les mouvements vers/depuis une caisse ou un acheteur non modélisé sont explicitement qualifiés d'externes : 23 choix exclusivement entre personnes, 9 avec un endpoint externe (dont un paiement mixte).
- Prévalidation des fonds, de la capacité du portefeuille PNJ et du total net avant verrouillage du choix. Si le paiement est impossible, le choix n'est pas exécutable ; un libellé traduit l'indique sans révéler le solde d'autrui. Les issues gratuites existantes sont conservées. Pas de nouvelle dette ni de crédit automatique.
- Les sources externes ne constituent pas une nouvelle trésorerie institutionnelle persistante : elles conservent l'abstraction économique des dépenses collectives et des acheteurs non identifiés.

## Tests et documentation

- Deux fixtures de sauvegarde historique retirent désormais les trois champs terrain afin de représenter réellement un ancien run, sans modifier le comportement attendu du résolveur historique.
- Smoke de l'avertissement d'âge : respect du garde de transition et reconfirmation après refus ; aucun garde désactivé dans le test dédié.
- Actualisation ciblée du contrat d'architecture. Les contrats et documents politiques historiques sont conservés.

## Hors périmètre

Les signaux de survie et d'expédition issus d'agents simulant un joueur ne sont pas retenus comme des anomalies démontrées (décision du créateur). Aucun benchmark de stratégie n'a été lancé comme critère de correction et les fichiers benchmark n'ont pas changé. Les objets de récit abstraits, la visibilité de l'autonomie sociale, les questions de consentement du journal bêta et la performance à long terme restent des sujets éditoriaux/de validation, pas des corrections mécaniques arbitraires. Le stockage natif sur origine autorisée et Android physique restent à tester. Le statut CANDIDAT est maintenu.
