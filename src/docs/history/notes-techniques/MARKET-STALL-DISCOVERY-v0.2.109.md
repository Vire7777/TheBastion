# Conception — Place centrale v0.2.109

## Intention

La découverte des commerçants doit naître d'une action du joueur, plutôt que trois panneaux commerciaux visibles dès son arrivée. Le jeu conserve des vendeurs et stocks déjà existants. Un nouvel étal ne signifie pas un nouveau métier, un vendeur créé ni une caisse fictive.

## Accès

1. **Étals** : parcourir (15 min) puis, après la première recherche, étal de nourriture et boissons ; après la seconde, marchand d'art et curiosités ; après la troisième, matériaux de construction. Tenter de négocier les prix du jour reste disponible.
2. **Rumeurs** : observer la place, prendre part à une conversation, se produire, écouter les ragots, relire les rumeurs connues et Gazette si disponible.
3. **Votre propre étal** : panneau existant de propriété, stockage et vente, à ne pas confondre avec le comptoir du revendeur d'art.

## Sources conservées

- Alimentation : `CentralSquare.openMarketModal` (mêmes prix, même stock, crédit et revente).
- Matériaux : `Housing.openMaterialShop('market')` (mêmes stocks, prix et condition d'un logement attribué).
- Art : `Art107.openDealer`, `Art107.offer` et `Art107.toStall` ; les œuvres restent uniques et ne changent pas de propriétaire sans transfert vérifiable.
- Rumeurs : `Rumours.renderDistrictPanel` avec titre optionnel propre à la Place centrale ; les autres quartiers conservent leur rubrique.

## État persisté

`WorldState.record().centralSquare.stallDiscovery109` : `found`, `searches`, `lastFound`, `lastFoundAt`. Les identifiants autorisés sont uniquement `food`, `art`, `materials` et sont dédoublonnés à chaque normalisation. La découverte n'a pas de jet RNG ; elle est déterministe, bornée à trois actions et impossible hors horaires d'ouverture.

## Recette de vérification

- Partie neuve à la Place centrale : aucune boutique connue, rumeurs séparées.
- Premier parcours : alimentation, deuxième : art, troisième : matériaux. La découverte survit au rendu et au rechargement.
- Après fermeture : le panneau Etals est fermé, aucune nouvelle boutique acquise.
- Art : véritable revendeur, ses contraintes de présence/solvabilité, dépôt et achat ; œuvre transférable dans l'étal du joueur si possédé.
- Matériaux : besoin de logement conservé ; achats par la fonction d'origine.
- Aucun stock, jeton ou PNJ généré par le parcours des étals ; les rumeurs et les autres carrières restent disponibles.
