# Contrat de conception — artiste-récupérateur

## Objectif joueur

Procurer au trait **Esprit artistique** un avantage pratique et une voie d'activité crédible. L'art est né de la récupération : les choses cassées gardent une histoire, mais leurs matériaux auraient pu servir à réparer un outil ou un logement.

## Cycle concret

1. Trouver des matériaux : récupérations extérieures existantes, fouilles limitées du débarras intérieur ou lots hebdomadaires achetés à la cour des expéditions.
2. Rejoindre son logement, acheter un petit lot d'outils si nécessaire, consommer exactement les ingrédients de l'assemblage et quelques jetons de fixation, travailler pendant deux à trois heures et demie.
3. Conserver l'œuvre unique au domicile. Sa qualité est fixée à la création et sa valeur estimée augmente avec la reconnaissance du joueur. Une pièce ne peut jamais être à deux endroits simultanément.
4. Visiter le marché et trouver le même revendeur **vivant et physiquement présent**. Dans un premier temps, céder la pièce pour un prix fixe modeste et immédiatement payé par le vendeur.
5. Lorsque les ventes l'y autorisent, choisir le dépôt-vente : laisser l'œuvre chez ce vendeur, revenir après deux à quatre jours, toucher une part du prix réellement payé par un acheteur solvable, ou récupérer une pièce qui n'a pas trouvé preneur.
6. Après des ventes et une réputation suffisantes, acheter l'étal standard (120 jetons) et y exposer les œuvres. Il s'agit du système existant d'étal, non d'une boutique parallèle.

## Conservation et connaissance

- L'œuvre est une fiche durable, identifiée par `wN` dans `artistCareer107`. `status = home|reseller|stall|sold` est exclusif.
- L'achat par le revendeur débite sa bourse et crédite le joueur ; la revente débite le client et crédite le revendeur. En dépôt, la commission est retenue par le revendeur, le reste va au joueur. Sur l'étal, le prix payé par l'acheteur revient au joueur.
- Le rapport de vente est visible au retour ; le récit d'un acheteur ou d'un revendeur peut ensuite apparaître dans les conversations, seulement après un achat réellement enregistré.
- Le registre ne diffuse jamais automatiquement le nom d'un acheteur à toute la population ; la connaissance se forme lorsqu'un témoin parle réellement au joueur.
- Les ventes anciennes sont compactées ; au plus 35 fiches vendues et 18 pièces actives sont gardées dans l'état de l'artiste.

## Qualité et progression

Le score tient compte de `crafting`, `appraisal`, `reasoning`, d'une variation reproductible et de l'avantage du trait `artisticMind`. Une compétence forte n'assure pas chaque vente : disponibilité d'un client solvable, réputation et prix pratiqué comptent toujours.

La réputation de débutant reste modeste, et le faible prix de rachat rémunère la prise de risque du revendeur. Le dépôt-vente et l'étal sont progressivement plus rémunérateurs, au prix de l'attente et du risque de ne pas vendre.

## Garde-fous

Les PNJ acheteurs doivent être adultes, vivants, présents et disposer des jetons nécessaires. Les matériaux sont pris dans le véritable inventaire porté ou dans le rangement ordinaire du logement. Les caches secrètes ne sont jamais consommées automatiquement. Une même œuvre ne peut pas être proposée deux fois. Les marchandises de la cour des expéditions sont limitées par semaine ; le débarras par jour et par semaine.
