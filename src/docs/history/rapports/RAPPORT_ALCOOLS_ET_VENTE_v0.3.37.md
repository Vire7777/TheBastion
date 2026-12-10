# SOUPIR: The Bastion — v0.3.37 candidate — distribution des alcools

La v0.3.37 part **exclusivement de la v0.3.36 candidate**. La version antérieure n'est pas modifiée. Cette livraison met en place les lieux d'achat et quatre bouteilles d'alcool transportables. Le système futur d'addiction, de gueule de bois et de bonus de compétences n'en fait **pas** partie.

## Produits, effets immédiats et distribution

| Produit | Objet physique | Marché central | Bar des Bas Quartiers : verre | Bar : bouteille à emporter | Effets de la bouteille en inventaire |
|---|---|---|---|---|---|
| Bière de champignon | `mushroomBeerFlask` (nouveau) | Oui, étal alimentaire | Oui | Oui | Ivresse +3 ; soif −5 ; stress −1 |
| Alcool coupé | `cutSpiritFlask` (préexistant) | Oui, étal alimentaire | Oui | Oui | Ivresse +8 ; soif +3 ; stress −2 |
| Mélange de la maison | Pas de bouteille transportable | Non | Oui | Non | Servi au verre uniquement |
| Whisky de criquet | `strongSpiritFlask` (préexistant, libellé changé) | **Non** | Oui | Oui | Ivresse +16 ; soif +5 ; stress −4 |
| Rakia de la Mort Blanche | `whiteDeathRakiaFlask` (nouveau) | **Non** | Oui | Oui | Ivresse +27 ; soif +8 ; stress −5 |

Les effets au **verre** sont moins élevés pour certains alcools et reprennent le moteur existant du bar. La bière diminue effectivement la soif lorsqu'on la boit au bar comme lorsqu'on consomme une bouteille ; elle reste alcoolisée et n'est jamais de l'eau potable.

## Prix de base, modulés par l'économie du Bastion

| Produit | Marché : bouteille | Bar : verre | Bar : bouteille |
|---|---:|---:|---:|
| Bière de champignon | 2 | 2 | 2 |
| Alcool coupé | 4 | 2 | 4 |
| Mélange de la maison | — | 3 | — |
| Whisky de criquet | — | 4 | 8 |
| Rakia de la Mort Blanche | — | 7 | 14 |

Les prix effectivement affichés au bar peuvent varier via `setup.LowerDistrict.localPrice`. Les prix du marché suivent le système quotidien du marché et ses variations économiques.

## Compatibilité et inventaire

- Deux identifiants nouveaux sont créés, donc **81 objets physiques actifs** dans le catalogue contre 79 en v0.3.36.
- `strongSpiritFlask` garde son identifiant pour les anciennes sauvegardes : seule sa désignation devient « Whisky de criquet » et il disparaît des offres du marché. Les bouteilles déjà possédées restent utilisables.
- `cutSpiritFlask` reste sur le marché et peut être consommé depuis l'inventaire ; les bouteilles vendues au bar entrent dans le même inventaire physique.
- Le bar refuse une vente de bouteille si le sac est plein ou si les jetons ne suffisent pas ; aucun débit n'a lieu lors d'un refus.
- Le mélange de la maison reste disponible uniquement comme verre servi au bar et conserve son ancien fonctionnement.
- Noms et descriptions évocatrices traduits en français, anglais, espagnol et hongrois.

## Ce qui reste à concevoir et implémenter

- Tolérance et dépendance **spécifiques à l'alcool**, distinctes de l'eau de mycélium.
- Gueule de bois, symptômes de sevrage, conséquences à long terme et prise en compte par les PNJ.
- Éventuels bonus et malus temporels de compétences selon les phases de l'ivresse.
- Deux autres familles de substances discutées : champignons fumés et poudre stimulante.

Il ne faut **pas** considérer ces mécanismes comme déjà programmés dans cette release.
