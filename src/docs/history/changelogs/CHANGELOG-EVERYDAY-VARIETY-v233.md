# SOUPIR: The Bastion — 0.1.233

## Objet

Diversifier les initiatives autonomes des habitants adultes à partir de besoins et de rapports sociaux réels du Bastion, sans ajouter de personnages fictifs ni doubler les systèmes d'économie, de drogue, de désir ou de relations existants.

## Dix initiatives nouvelles

- **Partager une ration** : nourriture transférée entre deux stocks de PNJ.
- **Voler une ration** : perte et gain de nourriture, détérioration de la relation et souvenir dissymétrique du vol.
- **Soutenir un membre de la famille** : don de nourriture ou de jetons sur un lien familial réel.
- **Soigner une blessure** : un soignant admissible diminue la gravité d'une blessure existante.
- **Vendre de l'eau de mycélium** : vendeur doté d'un réseau clandestin et d'une dose réellement disponible, achat de deux jetons et dépendance modifiée.
- **Soutenir un sevrage** : un proche finance le patient directement et diminue sa dépendance.
- **Rencontre intime privée** : deux adultes engagés dans une relation réciproque, sans pression, consentants; récit elliptique, sans publicité involontaire.
- **Défier un supérieur** : conflit de statut exclusivement entre collègues avec hiérarchie existante.
- **Imposer une vacation pour dette** : exigence de travail non payé temporaire, diminution mesurée d'une dette réelle, effets sur salaire et liens.
- **Refuser une vacation imposée** : résistance adulte, maintien des autres sanctions et reliquat de dette.

## Écriture et localisation

- 120 textes de narration et témoignages localisés en français, anglais, espagnol et hongrois, avec paroles incarnées, silences, fatigue, rations et registre de dettes.
- Rumeurs explicitement distinctes des témoignages et des faits cachés.
- Retrait de fausses références automatiques aux Ateliers, presses et Infirmerie lorsque la scène n'est pas nécessairement située là.
- Les souvenirs personnels différencient auteurs et victimes des actes.

## Technique

- Deux modules JavaScript ajoutés et déclarés au manifeste; versions du jeu incrémentées à 0.1.233.
- Un fichier de tests de régression v233 ajouté au lanceur existant; 13 tests propres à v233.
- Sauvegardes au format v3 conservées. Livrable : archive intégrale `src/` sans build compilé.
- Aucun mineur ni relation sexuelle coercitive dans les nouvelles interactions; pas d'enregistrement d'une personne comme propriété d'un autre.

## Vérifications / limites

- Compilation Tweego réussie, manifeste et syntaxe des 351 modules validés.
- 13/13 tests de régression v233 et 9/9 tests v232 causaux réussis.
- Chromium réel : journal/conversation + autonomie simulée sur 90 jours (110 actes, aucun mineur, jetons conservés, état brut +8,3 %) réussis; parcours des rumeurs également contrôlé.
- Deux mondes d'audit, 130 habitants × 25 jours chacun : 30 actes/mondes, 15 et 12 catégories. Le rapport séparé donne les chaînes et la distribution.
- La suite historique entière (999 tests) n'a pas pu être menée intégralement à son terme dans cet environnement; elle ne doit pas être présentée comme validée.
- L'audit 3 mondes × 60 jours s'est interrompu avant livraison, les simulations de 25 jours ne reproduisent pas toute la survie du joueur.
- Audio : deux entrées de licence non résolues pour une livraison commerciale; compilation pour développement uniquement.
- Économie du travail contraint : première forme limitée de servitude pour dettes; cela ne constitue pas encore une simulation complète de l'esclavage ou des convois des Brûleurs.
