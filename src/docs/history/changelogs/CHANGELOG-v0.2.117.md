# SOUPIR: The Bastion — v0.2.117

## Atelier privé et atelier des artistes

- Les six recettes existantes sont conservées, mais le logement ne permet que deux fabrications simples (`hangingIron`, `patchworkMemory`). Le contrôle est dans `Art107.canCraft`, pas seulement dans l'interface.
- L'atelier collectif découvert dans les Bas Quartiers permet les six recettes, indépendamment du logement et du loyer. Les matériaux et outils nécessaires restent à fournir, et le stockage privé n'est pas accessible à distance.
- Nouveau fond de scène original `assets/backgrounds/lower-district-artist-studio.webp` enregistré dans le manifeste d'actifs et dans les attributions.

## Économie et demande

- Les ventes réalisées pour une même recette diminuent sa demande locale : -10 % pour chaque vente de moins de 22 jours, -5 % entre 22 et 42 jours, plancher à 60 %. La demande se rétablit après 42 jours sans nouvelle vente.
- La baisse ne se répercute pas d'une recette sur une autre et n'affecte pas les reliques trouvées. Les tarifs de rachat, dépôts et étals prennent en compte la valeur dynamique.
- La création de pièces non exposées, gardées chez soi, ne déprime pas la demande à elle seule.

## Vie sociale et œuvre commune

- Les nouvelles parties disposent de quatre artistes réels dans la population adulte de 180 habitants, dont le responsable du lieu et trois habitués. La réserve d'artistes est créée au moment de l'extension démographique à 180 sans modifier les premières générations 100/130.
- Les habitués travaillent régulièrement à l'atelier selon des présences déterministes. Le moteur de localisation les place dans le lieu imbriqué `artStudio` et ils restent accessibles par les interactions de PNJ ordinaires.
- Échange d'idées (30 minutes, une fois par personne et par jour), avec amélioration modérée des relations selon le résultat. Des relations suffisantes permettent une œuvre collaborative optionnelle : `jointAssemblage`, tissu + verre + fil, 240 minutes, 2 jetons. Les compétence et qualité passent par le mécanisme d'art existant.
- Le partenaire reçoit 30 % des recettes nettes et le joueur 70 %. Les paiements proviennent de la bourse de vrais marchands/acheteurs, puis créditent le portefeuille réel du partenaire. Le plafond de bourse empêche un paiement invalide.
- Création normale et collaboration alimentent les compétences du joueur via `Learning.grantWork`, avec le système existant de plafonds et d'expérience.
- Textes FR/EN/ES/HU.

## Vérifications

- Manifest JavaScript : 558 modules ; 0 erreur de syntaxe, 0 module manquant, 0 collision illégale.
- Tests ciblés hérités et nouveaux : 59/59 réussis (v107, v108, v110, v115, v116, v117).
- Tests de correction démographique, grille du temps, fidélité du texte et sémantique sociale : 5/5 réussis.
- Compilation complète Tweego 2.1.1 réussie.
- La suite complète de plusieurs centaines de tests n'a pas été achevée dans cette session. Pas de certificat Chromium interactif ni de benchmark économique 100 jours pour cette version.

## Évolution de l'équilibrage

- Les paramètres de demande (-10 % et récupération 21/42 jours) sont provisoires : les parcours d'artistes à J10/J30/J60/J100 doivent encore confirmer la capacité de payer les frais de subsistance.
- Aucun nouveau son ajouté ; l'ambiance générale des Bas Quartiers reste en place.
