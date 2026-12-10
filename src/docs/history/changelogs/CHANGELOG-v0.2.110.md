# SOUPIR: The Bastion — v0.2.110 — quatre comptoirs au marché

**Base :** v0.2.109. **Incrément :** +0.0.1.

## La Place centrale

La rubrique **Étals** conserve ses actions d'exploration et de négociation quotidiennes, mais découvre désormais quatre vendeurs dans l'ordre demandé : **nourriture et boissons**, **matériaux de construction**, **objets divers et équipement**, puis **art et curiosités**. Chaque découverte prend 15 minutes, reste dans la sauvegarde et n'ajoute aucune marchandise. La rubrique **Rumeurs**, séparée depuis v0.2.109, demeure identique.

Au comptoir alimentaire, seules les trois marchandises alimentaires de l'ancien catalogue sont affichées : **ration alimentaire**, **portion de Ronde** et **gourde d'eau**. Les onze autres offres — vêtements, outils, gants, ceintures, amulettes, aiguilles, accessoires et autres objets usuels — sont visibles à l'**étal d'objets divers**. Leur rachat et la revente des biens ordinaires ont été déplacés dans ce même comptoir, en conservant le service marchand déjà existant. Le rachat du jouet lié à un ancien récit reste attaché au marché des objets divers, sans perte de fonctionnalité.

Les achats d'aliments, le crédit de secours et les effets de pénurie restent inchangés. **Les deux nouveaux présentoirs réutilisent le même stock partagé**, les mêmes prix quotidiens, les mêmes négociations, le même inventaire et les mêmes transactions : aucune duplication de produit ni de jeton. Les boutiques de matériaux (condition d'avoir un logement attribué) et d'art (revendeur/dépôt-vente) sont inchangées. L'étal commercial personnel à 120 jetons demeure indépendant.

**Sauvegardes antérieures :** les comptoirs déjà découverts en v0.2.109 demeurent connus. Une partie ayant découvert les trois anciens comptoirs ne doit découvrir que le quatrième (« objets divers ») ; une nouvelle partie explore dans l'ordre indiqué ci-dessus.

## Contrôles

- Tests Node ciblés : 20, dont 10 ajoutés sur le partage exhaustif du catalogue, l'ordre, la persistance, les migrations v109 et les quatre langues.
- Test Chromium dans la vraie fenêtre de commerce : trois produits alimentaires, onze offres d'équipement, séparation des listes et conservation du stock ; vérification de l'atelier et des anciennes interfaces.
- Suite complète et compilation documentées dans le rapport de livraison, sans modifier les romans, les fichiers sonores, le canon ni les benchmarks.

## Hors périmètre

Ce patch n'ajoute ni prix, ni articles, ni marchands, et ne modifie ni la rentabilité de l'art ni la simulation à long terme. La certification Android / rechargement natif F5 reste ouverte.
