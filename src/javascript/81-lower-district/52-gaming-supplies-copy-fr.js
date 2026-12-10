"use strict";
/* v0.2.076 — club improvements and procurement / fr. */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
    "underworld076.projectsTitle": "Chantiers et aménagements",
    "underworld076.suppliesTitle": "Commandes confiées au réseau",
    "underworld076.title": "Aménagements du club — matériaux et chantier",
    "underworld076.metrics": "Prestige {prestige}/20 · prévention des fraudes {fraud} · arrière-salles {backroom}/2 · surveillance {heat}/100 · derniers clients {visits} · entretien quotidien {upkeep} · caisse commune {cash} jetons.",
    "underworld076.logistics": "Entrepôt du club : {stock}. Matériaux transportés : {carried}/8. Livraisons en attente : {pending}.",
    "underworld076.empty": "vide",
    "underworld076.deliver": "Déposer les matériaux transportés dans le stock du club",
    "underworld076.level": "(niveau {level}/{max})",
    "underworld076.effect.finish": "Belles tables : attirent des parieurs plus aisés et des mises plus élevées, mais aussi les regards.",
    "underworld076.effect.lighting": "Éclairage et miroirs récupérés : attirent davantage de clients et augmentent la visibilité.",
    "underworld076.effect.backroom": "Arrière-salles discrètes : réduisent les fouilles ordinaires, mais leur découverte provoquerait un scandale.",
    "underworld076.effect.service": "Comptoir et accueil améliorés : fidélisent les clients et favorisent les mises ; entretien plus cher.",
    "underworld076.effect.audit": "Comptabilité renforcée : diminue les tricheries et les détournements ; entretien continu.",
    "underworld076.upgrade.finish": "Améliorer les tables ({price} jetons ; {materials})",
    "underworld076.upgrade.lighting": "Améliorer l’éclairage ({price} jetons ; {materials})",
    "underworld076.upgrade.backroom": "Aménager une arrière-salle ({price} jetons ; {materials})",
    "underworld076.upgrade.service": "Améliorer l’accueil ({price} jetons ; {materials})",
    "underworld076.upgrade.audit": "Renforcer les registres ({price} jetons ; {materials})",
    "underworld076.supplyLead": "Envoyer un membre acheter une unité de matériaux (plus cher, deux jours de livraison, risque d’interception) :",
    "underworld076.delegate": "Commander {material} via le réseau ({price} jetons commission comprise ; {days} jours)",
    "underworld076.shopHint": "Pour payer moins cher, passez au marché central (planches, tissus) ou aux ateliers (métaux, câbles). Achetez-y les fournitures du club, puis rapportez-les ici pour les décharger.",
    "underworld076.shopTitle": "Acheter des matériaux pour le club",
    "underworld076.shopLead": "Cet achat est pour le club, pas pour votre logement. Charge : {carry}/{max} ; il faudra rapporter les matériaux.",
    "underworld076.buy": "Transporter un lot de {material} pour le club ({price} jetons)",
    "underworld076.event.Purchased": "Vous avez acheté un matériau au marchand. Il reste dans votre chargement jusqu’à votre retour au club.",
    "underworld076.event.Ordered": "Le coursier a été payé et a passé commande chez un marchand.",
    "underworld076.event.Delivered": "Les fournitures sont arrivées dans l’entrepôt du club.",
    "underworld076.event.Construction": "La construction a consommé les matériaux du club.",
    "underworld076.event.Improvement": "L’amélioration est achevée. Les matériaux ont été consommés.",
    "underworld076.event.ShipmentLost": "La livraison n'arrive pas. Au club, quelqu'un assure avoir payé le coursier ; un autre jure l'avoir vu prendre la route. « Et ça sert à quoi de savoir ça ? », demande le responsable des stocks. La caisse a perdu la somme et les matériaux.",
    "underworld076.event.BackroomExposed": "Les gardes ont trouvé l'arrière-salle. Un employé rapporte qu'ils ont emporté des jetons. « Et les registres ? » demande le comptable. « Ils les ont regardés. Assez longtemps. » La caisse a perdu de l'argent et le Conseil surveillera davantage le club."
});
