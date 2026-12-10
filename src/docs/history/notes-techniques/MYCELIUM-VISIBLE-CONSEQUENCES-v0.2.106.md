# Conséquences perceptibles — mycélium et paroles des habitants (v0.2.106)

## Contrat de jeu

Une conséquence ne doit pas exister uniquement dans une variable. Elle doit avoir une **occasion naturelle d'être racontée**, notamment dans l'ouverture d'une conversation ou à travers une question volontaire du joueur. Le PNJ ne peut raconter que ses actes ou des faits personnellement observés. Le jeu ne dévoile rien au joueur lors du simple calcul d'une réponse hors affichage.

## Chaînes causales

| Fait réel | Auteur possible de la confidence | Ce que le joueur peut apprendre | Ce qui reste caché |
|---|---|---|---|
| Dose présente dans l'inventaire puis consommée | L'adulte consommateur | Sa propre prise et, plus tard, une habitude | Nom du vendeur et provenance, sauf connaissance indépendante |
| Franchissement du seuil de dépendance | Le consommateur en confiance | Une peur de manquer | Diagnostic et filière non prouvés |
| Manque après consommation | Le consommateur, un proche témoin | Sa souffrance ou une inquiétude constatée | Identité du dealer et cause précise de la détresse du proche |
| Détresse observée dans un lieu réel | Soignant, artiste, prédicateur ou éclaireur présent | Une observation adaptée au métier | Vie privée de la personne observée |
| Lot physique épuisé | Dealer déjà connu et en confiance | Rupture de stock et attente d'un arrivage | Circuits clandestins non connus |
| Conseil donné avec un trait spécialisé | Personne ayant reçu l'aide | Souvenir de l'échange, limites de l'aide | Toute guérison imaginaire |

## Conditions techniques

- `DrugSocialVoices106.noteUse`, `observeProfession`, `noteStockDepleted` et les événements de `DrugCirculation105` produisent des faits persistants.
- `DrugSocialVoices106.candidate` choisit un fait non encore raconté, cohérent avec le lien du PNJ et la confidentialité, avec priorité pour le manque et la dépendance.
- Les répliques sont intégrées à `ConversationProviders`; la confidence suit le parcours `observeRendered` avant la connaissance du joueur.
- Les confidences sont uniques pour un fait donné ; un délai minimal empêche une même personne de ramener cette thématique chaque jour.
- Les aides `Inventif` et `Esprit artistique` ne sont utilisables qu'à la suite de confidences de manque/dépendance entendues ; leur effet est plafonné à un geste par fait.

## Contrôles

- Suite ciblée Node v106 : 9 scénarios, comprenant usages réels, confidentialité, proches, témoins métiers, deux traits, stocks, quatre langues et persistance JSON.
- Chromium `--focus hotfix106` : charge le HTML compilé, provoque une consommation réelle, ouvre une conversation et vérifie l'affichage DOM puis la connaissance effective du joueur.
- L'existence du fait ne suffit pas : un test de prévisualisation cachée ne doit pas apprendre le fait au joueur.

## Ce que cette version ne fait pas

Ce n'est **ni une refonte des carrières**, ni une preuve de fréquence narrative suffisante sur 180 habitants et 365 jours, ni un traitement médical. Les histoires de deuil, les Living Stories et l'équilibrage à long terme restent d'autres chantiers. La certification Android et F5 natif reste à faire.
