"use strict";

/* Spanish texts for 68-art-arrivals-copy.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

(() => {
    const copy = {
        es: {
            "find.title":"Pieza recuperada: {item}",
            "yard.intro":"Las expediciones dejan aquí lo que han conseguido traer de las ruinas. Algunos días las mesas de clasificación quedan vacías; nadie sabe cuándo llegará la próxima carga.",
            "yard.arrival":"Una expedición ha regresado con un cargamento. Se venden las piezas que los talleres no necesitan.",
            "yard.insight":"Un detalle te llama la atención: un coleccionista podría valorar esta pieza.",
            "yard.soldOut":"Ya no quedan restos a la venta. Habrá que esperar a que regrese otra expedición de búsqueda.",
            "relic.insight":"Bajo las marcas del tiempo distingues un trabajo singular. Alguien podría pagar más de lo que piden.",
            "relic.arrival":"Han llegado nuevas curiosidades con las expediciones de búsqueda.",
            "report.cargo":"La expedición trajo {scraps} fragmentos y {relics} curiosidades para los puestos del patio."
        }
    };
    for (const [lang, entries] of Object.entries(copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[lang][`art108.${key}`] = value;
    }
})();

(() => {
    const messages = {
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
        }
    };
    for (const [language, entries] of Object.entries(messages)) {
        setup.translations[language] = setup.translations[language] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[language][`art123.${key}`] = value;
    }
})();
