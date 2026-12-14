"use strict";

/* French texts for 68-art-arrivals-copy.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

(() => {
    const copy = {
        fr: {
            "find.title":"Pièce retrouvée : {item}",
            "yard.intro":"Les équipes déposent ici ce qu’elles ont pu rapporter des ruines. Certains jours, les tables de tri restent vides : nul ne sait quand arrivera la prochaine cargaison.",
            "yard.arrival":"Un équipage est revenu avec une cargaison. Les morceaux qui n'ont pas servi aux ateliers sont à vendre.",
            "yard.insight":"Un détail vous frappe : cette pièce pourrait intéresser un collectionneur.",
            "yard.soldOut":"Plus de rebuts en vente. Un autre équipage de recherche devra rentrer avec du matériel.",
            "relic.insight":"Sous les traces d'usure, vous distinguez un travail singulier. Un amateur pourrait en donner davantage que le prix demandé.",
            "relic.arrival":"De nouvelles curiosités sont arrivées avec les équipes de recherche.",
            "report.cargo":"L'équipage a ramené {scraps} fragments et {relics} curiosité(s) pour les comptoirs de la cour."
        }
    };
    for (const [lang, entries] of Object.entries(copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[lang][`art108.${key}`] = value;
    }
})();

(() => {
    const messages = {
        fr: {
            "insight.tooltip":"Votre sens artistique ou votre Estimation vous révèle une valeur discrète.",
            "scavenge.title":"Fouiller les pièces abandonnées",
            "scavenge.warehouses.description":"Entre les caisses mises au rebut et les emballages souillés, quelques morceaux peuvent encore servir. Les réserves du magasin, elles, restent sous l'œil du magasinier.",
            "scavenge.forge.description":"Sous les établis et près des bacs de rebut, le métal noirci cache parfois un morceau réutilisable.",
            "scavenge.presses.description":"Autour des presses, entre les toiles tachées et les réparations, des fragments sont laissés de côté.",
            "scavenge.yard.title":"Fouiller les rebuts des expéditions",
            "scavenge.yard.description":"Au bord des quais de déchargement, des mécanismes cassés et des appareils oubliés se mêlent à la poussière. Avec beaucoup de patience, vous pourriez sauver une pièce rare, sans toucher aux caisses des marchands.",
            "scavenge.search":"Fouiller (15 min)",
            "scavenge.rules":"Fouilles sans limite quotidienne, tant que le lieu est ouvert et qu’il reste de la place dans votre sac.",
            "scavenge.blocked.hours":"Fouilles possibles de {open} à {last} (dernier départ). Le lieu est fermé ou il est trop tard pour commencer une fouille de 15 minutes.",
            "scavenge.blocked.place":"Il faut vous trouver dans ce quartier pour fouiller.",
            "scavenge.found":"Sous la saleté, vous récupérez : {item}.",
            "scavenge.none":"Quinze minutes de poussière et de crasse, sans rien de récupérable.",
            "shop.title":"Petites pièces de récupération",
            "shop.description":"Quelques fragments courants mis de côté. Les appareils complexes et les objets de collection n'arrivent pas ici.",
            "shop.offer":"{price} jeton(s) · {count} disponible(s)",
            "shop.buy":"Acheter (15 min)",
            "shop.empty":"Plus de fragments aujourd'hui. Le comptoir fera le tri demain."
        }
    };
    for (const [language, entries] of Object.entries(messages)) {
        setup.translations[language] = setup.translations[language] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[language][`art123.${key}`] = value;
    }
})();
