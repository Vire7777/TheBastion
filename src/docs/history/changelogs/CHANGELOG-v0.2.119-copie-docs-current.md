# SOUPIR: The Bastion — v0.2.119

## Benchmark professionnel V7 : une seule personnalité, 26 carrières

- Ajout de `tests/benchmark-profession-v7/` sans modification des règles économiques du jeu : une seule construction professionnelle légale pour chaque métier, et des mondes A à E reproductibles.
- Le suivi inclut les salaires/rangs, la réputation, l'expérience et la lecture, ainsi que les besoins, le logement, les provisions achetées avec l'argent du personnage, les dettes médicales et les motifs de fin de parcours.
- Les échanges professionnels avec les collègues sont pratiqués quand des interlocuteurs réellement présents le permettent.
- Pour l'artiste : exploration des rues jusqu'à découvrir l'atelier, matériel acheté à prix normal, rotation des recettes disponibles, vente par les circuits existants.
- Pour l'inspecteur : vérification des indices dans les véritables dossiers, puis dépôt de rapport lorsque les conditions réglementaires de rémunération sont réunies. L'ancien bot attendait abusivement une résolution parfaite et ne déposait rien.
- Pour le marchand indépendant : passage préalable par la carrière salariée du marché pour obtenir le rang et la réputation indispensables, avant de tenter l'achat de l'étal avec 120 jetons réels.
- Pour l'expéditionnaire : inscription sur le calendrier, attente du départ officiel, choix pendant les scènes d'expédition et retour, avec salaire et butin réels selon le résultat.
- Les voies politiques, les différentes spécialités de la pègre et l'ouverture d'un étal restent insuffisamment exercées par le robot pour être classées économiquement : l'audit les signale et ne leur invente pas de promotions ni de revenus.
- Ajout d'une variante de politique d'achats prudente, expérimentale, dans `run-smart.mjs`. Elle n'est pas homologuée comme benchmark principal.

## Résultats et limites

- Deux mondes A et B sur 30 jours, 26 carrières par monde, toutes tentées sans injection d'argent, d'expérience ou de grade. Tests ciblés de l'inspecteur après correction et un parcours long du réparateur.
- Les parcours de trente jours sont une **épreuve économique exploratoire**, et non une homologation de la survie. Un grand nombre de parties s'achèvent prématurément par décès ou expulsion liée à une dette médicale.
- Le code historique réutilisé pour les carrières salariées repositionne ponctuellement l'horloge à des heures fixes. Ce biais impose une réécriture plus profonde avant qu'on puisse qualifier le protocole de simulation chronologique réaliste.
- Aucun changement des salaires, des probabilités de réussite, des prix de vente, des conditions de promotion ni de la durée de reprise de la demande artistique.
- Suite générale et Chromium interactif non certifiés par cette campagne.
