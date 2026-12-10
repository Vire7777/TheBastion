# SOUPIR: The Bastion - v0.2.116 - atelier des artistes et revenus

Date : 11 novembre 2026. Base : v0.2.115, archive source complete.

## Decision de conception

- **Atelier collectif caché** : une nouvelle adresse `artStudio` est ajoutée aux lieux du quartier bas. Elle n'apparait pas dans la liste des lieux connus avant exploration, s'enregistre dans `knownPlaces`, puis devient une destination consultable. La même exploration de rue (30 minutes, Observation/Connaissance des rues, risque de pickpocket) que pour le bar ou le prêteur peut la révéler. Une interaction contextuelle qui dévoile un lieu inconnu peut également la révéler.
- Le lieu possède une page distincte `BastionLowerArtStudio`, un responsable PNJ adulte issu de la population réelle et des textes FR/EN/ES/HU. Ouverture 24 h/24, sans droit d'entrée ni loyer d'atelier. Ni domicile, ni grade, ni fortune ne sont nécessaires pour y entrer une fois l'adresse connue.
- **Fabrication conservée** : le personnage apporte ses propres composants en inventaire, achète une fois ses outils pour 6 jetons, paie les consommables propres à la recette et y travaille pendant sa durée normale. Aucun objet gratuit ni salaire automatique n'a été introduit. Les objets stockés dans un logement ne sont pas prélevables depuis l'atelier collectif.
- Le petit atelier privé dans le logement subsiste comme option pour un personnage logé. Il n'est **plus indispensable** à la profession : en cas d'impayé ou d'expulsion, l'atelier collectif trouvé reste accessible. L'expulsion garde ses autres conséquences.

## Revenus artistiques

L'ancien prix de reprise immédiate pour une pièce fabriquée était `2 + qualité + niveau de réputation` : il variait à peine avec la difficulté ou le coût de la recette. Il pouvait rendre chaque vente économiquement perdante, même pour une oeuvre correcte.

Le rachat immédiat est maintenant calculé sur **58 % de la valeur estimée**, avec bonus de prestige allant progressivement jusqu'à 64 %, sans pouvoir atteindre la recette d'un dépôt-vente réussi (environ 70 %). Les prix des trouvailles artistiques non fabriquées restent inchangés.

Exemples à réputation 0 et qualité 3, en supposant que tous les matériaux soient achetés à la cour des expéditions :

| Oeuvre | Matériaux + fabrication | Ancien rachat | Nouveau rachat | Marge directe nouvelle |
| --- | ---: | ---: | ---: | ---: |
| Mobile de fer et fil | 6 | 5 | 9 | +3 |
| Mosaïque tissu/verre | 6 | 5 | 10 | +4 |
| Oiseau d'engrenages | 10 | 5 | 13 | +3 |
| Jardin de fer-blanc | 7 | 5 | 11 | +4 |
| Sculpture de radio | 10 | 5 | 15 | +5 |
| Voix de téléphone | 14 | 5 | 16 | +2 |

La marge ci-dessus ne tient **pas** compte du loyer, de l'eau, de la nourriture, des soins, ni du temps passé à explorer, produire et vendre. Une oeuvre de faible qualité peut encore se vendre à perte. Le revendeur doit posséder suffisamment de jetons; il paie avec son **portefeuille de PNJ réel**. Le paiement n'est donc pas garanti. Une vente en dépôt rapportera davantage *si* elle trouve un acheteur solvable, mais exige de patienter et peut échouer.

Ce changement n'entraîne aucune hausse des salaires des autres carrières, aucune création automatique de matériaux et aucune manipulation des seuils de promotion.

## Validation technique

- 556 modules JS : validation syntaxique, dépendances, traduction des placeholders et manifeste de ressources réussie.
- Tweego 2.1.1 : compilation complète HTML réussie, nouveau passage inclus.
- 29 tests directement liés à l'art, à l'atelier et à l'ancien benchmark : 29/29 réussis après adaptation au nouvel accès.
- Contrôle croisé régions, logements, revendeur et expéditions : 43/43 réussis (filtre de tests pertinent pour l'art; il comprend une partie des 29 précédents).
- La suite générale de 2653 tests n'a pas été entièrement parcourue. Une assertion ancienne comptait exactement 83 passages; elle a été mise à jour à 84, puis son test ciblé est passé. Ne pas déduire une certification générale de cette correction.
- Pas de nouvelle certification visuelle Chromium/Android sur cette itération. Une compilation réussie ne se substitue pas à un test d'interface réel.

## Ce qui reste à mesurer

**La viabilité à J10/J30/J60/J100 demeure non démontrée.** Les marges unitaires améliorées ne suffisent pas à prouver qu'un personnage peut payer ses repas et son loyer sur 100 jours. Le nombre effectif d'oeuvres produites, la disponibilité des matériaux rapportés par les expéditions et la solvabilité des acheteurs comptent tout autant.

Les benchmarks V1-V6 historiques et leurs empreintes sont conservés inchangés. Le V6 mentionne encore la destination directe de l'établi de la v0.2.115 : **ne pas utiliser ce protocole gelé pour certifier la découverte de l'atelier dans la v0.2.116**. Il faudra un V7 exploitant le mécanisme de découverte réel, et deux parcours appariés pour l'artiste : création + revente ordinaire, puis création + participation effective aux expéditions + revente de trouvailles. Chaque parcours doit payer repas, eau et logement, suivre les dettes, puis publier les checkpoints de J10/J30/J60/J100 sur plusieurs mondes.
