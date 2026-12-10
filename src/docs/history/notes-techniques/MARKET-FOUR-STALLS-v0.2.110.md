# Marché — séparation de quatre étals (v0.2.110)

## Navigation

`CentralSquare.STALL_DISCOVERY_ORDER_109` évolue de trois identifiants vers `food`, `materials`, `objects`, `art` tout en gardant la clé de sauvegarde `centralSquare.stallDiscovery109` pour ne pas casser les anciennes parties. `knownStalls109()` trie les trouvailles selon la nouvelle présentation. `exploreStalls109()` cherche le premier identifiant encore inconnu et consomme 15 minutes au marché ouvert, dans la limite de fermeture existante.

## Marchandises

- `CentralSquare.MARKET_ITEMS` reste le catalogue **unique** (`Items.marketCatalog('central')`).
- `marketAssortment110('food')` affiche `foodRation`, `rondePortion`, `waterFlask` ; crédit possible pour la ration et l'eau comme auparavant.
- `marketAssortment110('objects')` affiche tous les autres articles du marché central, notamment `workGloves`, `utilityBelt`, `humCharm`, `patchedCoat`, `needleThread`. La vente d'objets ordinaires et le rachat du jouet narratif sont exclusivement dans ce panneau.
- Les deux catégories ouvrent `CentralSquare.openMarketModal(kind)`, seule la liste affichée change. `buyItem`, `sellItem`, `dailyPrice`, `sellPrice`, `stock`, `haggle` et `Economy.tokens` restent les méthodes et états existants.
- Le comptoir d'objets est fermé tant que le joueur ne l'a pas découvert. Les deux autres offres spécialisées passent par `Housing.openMaterialShop('market')` et `Art107`.

## Invariants

1. Tous les articles du marché sont affichés dans exactement un des deux comptoirs ordinaires ; il n'y a ni duplication ni suppression.
2. Les prix et stocks sont calculés une fois dans le modèle préexistant, indépendamment du panneau.
3. Les trouvailles v109 sont conservées : aucune réinitialisation forcée et aucun besoin de redécouvrir l'art ou les matériaux déjà connus.
4. La boutique de matériaux conserve la condition de logement existante et l'étal personnel de 120 jetons n'est pas un cinquième vendeur à découvrir.
5. `Rumeurs` et les conversations ne sont pas modifiées par cette répartition.
