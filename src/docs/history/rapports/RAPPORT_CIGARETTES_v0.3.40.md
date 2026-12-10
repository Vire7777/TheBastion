# SOUPIR: The Bastion — cigarettes au marché et au bar (v0.3.40 candidate)

## Répartition retenue

| Substance | Marché central | Bar des Bas Quartiers | Fournisseur clandestin |
|---|---|---|---|
| Cigarette torsadée de champignon préparé | Oui — comptoir nourriture/boissons | Oui — fumer sur place ou acheter à emporter | **Non** |
| Petit sachet de poudre stimulante | Non | Non | **Oui** |
| Eau de mycélium (3 qualités) | Circuits antérieurs inchangés | Circuits antérieurs inchangés | Circuits antérieurs inchangés |
| Bière de champignon, alcool coupé | Oui | Oui | Non |
| Whisky de criquet, rakia de la Mort Blanche | Non | Oui | Non |

## Cigarettes : prix et interactions

- **Un seul identifiant d'objet** : `smokedMushroomRoll`, catalogue physique toujours à 83 références.
- **Marché** : 7 jetons de prix de base, stock quotidien de 2 à 5 exemplaires ; achat unitaire et transport dans l'inventaire. Les fluctuations économiques habituelles peuvent modifier le prix réel.
- **Bar** : 8 jetons de prix de base local, ajustable par l'économie du bar ; fumer une cigarette sur place ou en acheter une à emporter, deux actions de 15 minutes. La consommation sur place n'utilise pas de place dans le sac.
- **Effets** : mêmes effets que la cigarette de l'inventaire (apaisement et légère soif, tolérance/dépendance à la fumée). Les prix et les lieux changent, pas les effets.
- **Cadeaux** : offrables uniquement aux adultes ; petite attention modérément appréciée d'un fumeur, refus possible chez un non-fumeur. Les cigarettes ne sont pas un cadeau de prestige et ne déclenchent pas seules des rumeurs de générosité.
- **Dealers** : retrait du menu des fournisseurs et protection contre les anciens stocks sauvegardés. La poudre stimulante reste clandestine.

## Conservation des systèmes

Il n'y a pas de nouvelle économie des PNJ, pas de nouveau type d'objet et pas de migration. Les marchandises et événements existants sont préservés. Les cinq boissons servies au bar demeurent cinq boissons : la cigarette apparaît dans une offre distincte, pas parmi les alcools.

## Vérifications

- Tests de contrat ciblés : achats au marché et au bar, consommation sur place, sac plein, frais exacts, cadeau, restrictions d'âge, refus du dealer et conservation du stock historique.
- Contrôle Chromium avec vrais boutons de vente et de consommation.
- Vérification complète de la compilation et des traductions EN/FR/ES/HU.
- Tests généraux et archives récapitulés dans `RELEASE_QA_v0.3.40.md`.

**Statut :** candidate, en attente d'un test manuel sur sauvegarde réelle/Android.
