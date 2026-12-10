"use strict";
/* Local language for actual expedition supplies and artistic insight. */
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
        },
        en: {
            "find.title":"Recovered curiosity: {item}",
            "yard.intro":"Expedition crews leave here what they managed to bring back from the ruins. Some days the sorting tables are empty; no one knows when the next load will arrive.",
            "yard.arrival":"A search crew has returned with cargo. What the workshops did not use is now for sale.",
            "yard.insight":"A detail catches your eye: a collector might value this piece.",
            "yard.soldOut":"No scraps left for sale. Another search crew must bring some back.",
            "relic.insight":"Beneath the wear, you notice something finely made. Someone might pay more than the asking price.",
            "relic.arrival":"New curiosities have arrived with the returning search teams.",
            "report.cargo":"The crew brought back {scraps} fragments and {relics} curiosities for the yard stalls."
        },
        es: {
            "find.title":"Pieza recuperada: {item}",
            "yard.intro":"Las expediciones dejan aquí lo que han conseguido traer de las ruinas. Algunos días las mesas de clasificación quedan vacías; nadie sabe cuándo llegará la próxima carga.",
            "yard.arrival":"Una expedición ha regresado con un cargamento. Se venden las piezas que los talleres no necesitan.",
            "yard.insight":"Un detalle te llama la atención: un coleccionista podría valorar esta pieza.",
            "yard.soldOut":"Ya no quedan restos a la venta. Habrá que esperar a que regrese otra expedición de búsqueda.",
            "relic.insight":"Bajo las marcas del tiempo distingues un trabajo singular. Alguien podría pagar más de lo que piden.",
            "relic.arrival":"Han llegado nuevas curiosidades con las expediciones de búsqueda.",
            "report.cargo":"La expedición trajo {scraps} fragmentos y {relics} curiosidades para los puestos del patio."
        },
        hu: {
            "find.title":"Megtalált különlegesség: {item}",
            "yard.intro":"A felderítők és a romkutatók itt rakják le, amit sikerült visszahozniuk a romokból. Néha üresek a válogatóasztalok; senki sem tudja, mikor érkezik a következő szállítmány.",
            "yard.arrival":"Egy kutatócsapat rakománnyal tért vissza. Amit a műhelyek nem használtak fel, most eladják.",
            "yard.insight":"Egy apró részlet szemet szúr: egy gyűjtő számára értékes lehet ez a darab.",
            "yard.soldOut":"Elfogytak az eladó maradványok. Újabb kutatóexpedíció visszatérésére kell várni.",
            "relic.insight":"A kopás alatt különös mestermunkát veszel észre. Valaki a kért árnál többet is adhat érte.",
            "relic.arrival":"Új különlegességek érkeztek a visszatérő kutatócsapatokkal.",
            "report.cargo":"A csapat {scraps} alkatrészt és {relics} különleges tárgyat hozott az udvari árusoknak."
        }
    };
    for (const [lang, entries] of Object.entries(copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[lang][`art108.${key}`] = value;
    }
})();

/* v0.2.123 — Artist perception, fifteen-minute rummaging and modest supplies. */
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
        },
        en: {
            "insight.tooltip":"Your artistic eye or Appraisal skill reveals an overlooked value.",
            "scavenge.title":"Rummage through discarded parts",
            "scavenge.warehouses.description":"Among discarded crates and filthy packing, a few pieces might still be useful. The warehouse's own stock stays under the storekeeper's eye.",
            "scavenge.forge.description":"Beneath the benches and beside the scrap bins, soot-black metal sometimes hides something worth keeping.",
            "scavenge.presses.description":"Around the presses, stained cloth and broken fittings conceal small cast-off pieces.",
            "scavenge.yard.title":"Rummage through expedition discards",
            "scavenge.yard.description":"Beside the unloading platforms, broken mechanisms and forgotten devices lie among the dust. With patience you might recover a rare piece, without touching merchandise reserved for sale.",
            "scavenge.search":"Rummage (15 min)",
            "scavenge.rules":"No daily search limit, as long as the site is open and you have room in your bag.",
            "scavenge.blocked.hours":"Searches can start from {open} to {last} (last start). The site is closed or there is not enough time left for a 15-minute search.",
            "scavenge.blocked.place":"You must be in this district to search.",
            "scavenge.found":"Beneath the filth you recover: {item}.",
            "scavenge.none":"Fifteen minutes of dirt and dust, with nothing usable to show for it.",
            "shop.title":"Small reclaimed art parts",
            "shop.description":"A few common offcuts set aside for sale. Complex apparatus and collectors' objects do not appear here.",
            "shop.offer":"{price} tokens · {count} available",
            "shop.buy":"Buy (15 min)",
            "shop.empty":"No fragments left today. The counter will sort more tomorrow."
        },
        es: {
            "insight.tooltip":"Tu mirada artística o tu habilidad de Tasación descubre un valor oculto.",
            "scavenge.title":"Rebuscar entre piezas desechadas",
            "scavenge.warehouses.description":"Entre cajas desechadas y embalajes sucios aún puede quedar algo útil. Las reservas del almacén, en cambio, siguen bajo la mirada del encargado.",
            "scavenge.forge.description":"Bajo las mesas y junto a los contenedores de chatarra, el metal ennegrecido oculta a veces algo aprovechable.",
            "scavenge.presses.description":"Cerca de las prensas, las telas manchadas y las piezas rotas esconden fragmentos desechados.",
            "scavenge.yard.title":"Rebuscar entre restos de expediciones",
            "scavenge.yard.description":"Junto a las plataformas de descarga, mecanismos rotos y aparatos olvidados se mezclan con el polvo. Con paciencia quizá recuperes una pieza rara, sin tocar las mercancías reservadas para la venta.",
            "scavenge.search":"Rebuscar (15 min)",
            "scavenge.rules":"Sin límite diario de búsquedas, mientras el lugar esté abierto y tengas espacio en la bolsa.",
            "scavenge.blocked.hours":"Puedes empezar a buscar entre las {open} y las {last} (último inicio). El lugar está cerrado o no quedan 15 minutos antes del cierre.",
            "scavenge.blocked.place":"Debes estar en este barrio para buscar.",
            "scavenge.found":"Bajo la suciedad recuperas: {item}.",
            "scavenge.none":"Quince minutos entre polvo y mugre, sin encontrar nada aprovechable.",
            "shop.title":"Pequeñas piezas recuperadas",
            "shop.description":"Algunos recortes corrientes a la venta. Aquí no se encuentran aparatos complejos ni objetos de colección.",
            "shop.offer":"{price} fichas · {count} disponibles",
            "shop.buy":"Comprar (15 min)",
            "shop.empty":"No quedan fragmentos hoy. Mañana clasificarán otros."
        },
        hu: {
            "insight.tooltip":"Művészi szemed vagy Értékbecslés képességed rejtett értéket fedez fel.",
            "scavenge.title":"Használható maradványok keresése",
            "scavenge.warehouses.description":"Félredobott ládák és mocskos csomagolóanyagok között még akadhat néhány használható darab. A raktár készletére viszont a raktáros vigyáz.",
            "scavenge.forge.description":"A munkapadok alatt és a hulladékos ládákban néha használható darab bújik meg a korom alatt.",
            "scavenge.presses.description":"A prések mellett, foltos rongyok és törött szerelvények között kisebb darabok maradnak.",
            "scavenge.yard.title":"Keresgélés az expedíciók hulladéka között",
            "scavenge.yard.description":"A kirakodórámpák mellett törött szerkezetek és elfeledett eszközök hevernek a porban. Kitartó kereséssel ritka alkatrészre bukkanhatsz anélkül, hogy hozzányúlnál az eladásra félretett árukhoz.",
            "scavenge.search":"Keresgélés (15 perc)",
            "scavenge.rules":"Nincs napi keresési korlát, amíg a hely nyitva van, és van hely a táskádban.",
            "scavenge.blocked.hours":"Keresést {open} és {last} között kezdhetsz (utolsó kezdési időpont). A hely zárva van, vagy már nincs hátra 15 perc zárásig.",
            "scavenge.blocked.place":"A kereséshez ebben a kerületben kell tartózkodnod.",
            "scavenge.found":"A piszok alól ezt mented ki: {item}.",
            "scavenge.none":"Tizenöt perc por és mocsok, de semmi használható.",
            "shop.title":"Apró újrahasznosított alkatrészek",
            "shop.description":"Néhány hétköznapi darab eladó. Összetett eszközök és gyűjtői ritkaságok itt nincsenek.",
            "shop.offer":"{price} zseton · {count} elérhető",
            "shop.buy":"Vásárlás (15 perc)",
            "shop.empty":"Ma elfogytak a darabok. Holnap újra válogatnak."
        }
    };
    for (const [language, entries] of Object.entries(messages)) {
        setup.translations[language] = setup.translations[language] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[language][`art123.${key}`] = value;
    }
})();
