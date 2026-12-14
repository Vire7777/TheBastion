"use strict";

/* Spanish texts for 63-art-copy.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

(() => {
    const messages = {
      es: {
        "missing":"obra desaparecida", "quality.1":"tosca", "quality.2":"delicada", "quality.3":"bien elaborada", "quality.4":"singular", "quality.5":"notable",
        "recipe.hangingIron":"Móvil de hierro y alambre", "recipe.patchworkMemory":"Mosaico de tela y vidrio", "recipe.gearBird":"Pájaro de engranajes", "recipe.tinGarden":"Jardín de hojalata", "recipe.deadRadio":"Escultura de ondas mudas", "recipe.forgottenVoice":"Voz de un teléfono muerto",
        "status.home":"en tu inventario", "status.reserve":"en la reserva común", "status.stall":"en tu puesto", "status.reseller":"con el revendedor", "status.sold":"vendida",
        "overview":"Prestigio artístico: {reputation} · Obras vendidas: {sales} · Piezas propias: {works} · Fichas: {tokens}",
        "workshop.publicBench":"Una vez descubierto, el taller colectivo abre de d\u00eda y de noche, incluso sin vivienda. Debes traer tus piezas y herramientas; no puedes usar los objetos guardados en casa.", "workshop.title":"Taller de recuperación", "workshop.intro":"Sobre una mesa, los desechos pueden convertirse en algo distinto. Hacen falta tiempo y piezas que también servirían para reparar cosas.",
        "workshop.open":"Trabajar en mis obras", "workshop.sharedCount":"{count} objeto(s) en la reserva común", "workshop.stockLegend":"Materiales de la reserva: blanco = 0 · rojo = 1–2 · amarillo = 3–4 · verde = 5 o más.", "workshop.toolsText":"Te faltan herramientas y fijaciones. Un lote pequeño cuesta 6 fichas.",
        "workshop.buyTools":"Preparar el taller — 6 fichas", "workshop.recipes":"Obras posibles", "workshop.recipeDetails":"Piezas: {parts} · Fijaciones: {fee} ficha(s) · Tiempo: unas {hours} h",
        "workshop.make":"Montar esta obra", "workshop.holdings":"Mis obras", "workshop.empty":"Aún no tienes nada que mostrar.",
        "workshop.workStatus":"{status} · Valor estimado: {price} fichas",
        "junk.title":"Rebuscar entre los restos", "junk.description":"Entre los restos del trastero a veces quedan piezas reutilizables. Cada búsqueda lleva tiempo y no garantiza nada.",
        "junk.search":"Buscar fragmentos útiles (15 min)", "junk.found":"Encuentras bajo la chatarra: {item}.", "junk.nothing":"Polvo y astillas. Esta vez no hay nada que llevarse.",
        "junk.continue":"Volver al cuarto de trastos", "yard.title":"Restos de las expediciones", "yard.intro":"Las expediciones venden piezas inútiles para el trabajo que quizás te sirvan. El lote cambia cada semana.",
        "yard.offer":"{price} fichas · {remaining} disponible(s)", "yard.buy":"Comprar fragmento", "yard.soldOut":"No quedan fragmentos esta semana.", "yard.open":"Ver restos de las expediciones",
        "dealer.title":"Revendedor de objetos singulares", "dealer.absent":"El mostrador está vacío, con un trapo echado sobre la mercancía. El revendedor volverá más tarde.",
        "dealer.intro":"{person} atiende el mostrador abarrotado del fondo y gira tus ensamblajes entre los dedos, sin prisa. «Puedo quedármelos ahora mismo, por poca cosa. O guardarlos aquí hasta que alguien se pare delante. Eso puede llevar tiempo».",
        "dealer.waiting":"{count} pieza(s) esperan comprador. Puedes volver a preguntar.",
        "dealer.check":"Preguntar si se vendió alguna obra", "dealer.noWorks":"No tienes ninguna obra acabada para dejar aquí.",
        "dealer.prices":"Compra inmediata: {buyout} fichas · Precio de venta posible: {possible} fichas",
        "dealer.sellFixed":"Vender a precio fijo", "dealer.consign":"Dejar en depósito y cobrar solo tras la venta",
        "dealer.report.buyout":"«Por {item}, esto es lo que puedo darte. No es mucho, ya lo sé. Pero si nadie lo quiere, me lo como yo».",
        "dealer.report.consigned":"«Pondré {item} en el escaparate. Vuelve en unos días. Si se vende, cobraré mi parte». ",
        "dealer.report.wait":"«Todavía no. La gente ya aminora el paso delante, algo es algo. Dales tiempo».",
        "dealer.report.sold":"«Alguien compró {item}. Dudó mucho antes de sacar las fichas». ",
        "dealer.report.unsold":"«Nadie se llevó {item}. Miraban y se iban. Si era un depósito, puedes recuperarla». ",
        "dealer.open":"Hablar con el revendedor", "market.title":"Obras y compradores",
        "market.description":"Al principio vendes barato al revendedor. Después puedes dejar obras en depósito o vender desde tu propio puesto.",
        "market.stock":"Poner en el puesto: {item}", "voice.ask":"Pedirle su opinión sobre mis obras",
        "voice.soldDealer":"«Tu pieza, {item}, se ha vendido. Alguien volvió tres veces a mirarla antes de llevársela a casa».",
        "voice.soldBuyer":"«¿Tú hiciste la obra {item}? Me recordaba algo que perdí. No pude dejarla allí».",
        "voice.unsold":"«Tu obra, {item}, se quedó aquí varios días. La gente la mira y sigue de largo. Prueba con otra cosa, no muy lejos de esta».",
        "voice.none":"«Veremos qué dice la gente cuando conozca tus obras». "
      }
    };
    // v0.3.93 ash statuettes.
    setup.translations.es = setup.translations.es || {};
    for (const [key, value] of Object.entries({"ash.title":"Estatuillas de ceniza","ash.details":"Ceniza del hogar ligada con agua y modelada a mano. Sin herramientas ni materiales, dos horas cada una. Llevas: {carried}/{limit}. El revendedor paga unas {price} fichas por pieza.","ash.make":"Modelar una estatuilla de ceniza (2 h)","ash.full":"No puedes llevar más estatuillas, o no tienes dónde trabajar.","ash.dealer":"Estatuillas en tu bolsa: {carried}. {price} fichas cada una; el revendedor acepta aún {left} hoy.","ash.sell":"Vender las estatuillas de ceniza","ash.dealerNo":"El revendedor no aceptará más hoy, o no tiene monedas.","ash.sold":"El revendedor gira una estatuilla a la luz, se encoge de hombros y paga. {count} vendida(s) por {amount} fichas."})) setup.translations.es["art393." + key] = value;
    for (const [key, value] of Object.entries({"craft.exceptional":"Todo encaja. {work} supera lo que esperabas.","craft.success":"Terminas {work} tal como lo querías.","craft.partial":"Aguanta, por poco. {work} se queda por debajo de lo que buscabas.","craft.failure":"Tus manos te traicionan. La pieza sale malograda: {work} valdrá poco.","craft.disaster":"{recipe} se deshace entre tus manos. Las piezas y la cuota se pierden.","flawed":"malograda"})) setup.translations.es["art393." + key] = value;
    for (const [lang, lines] of Object.entries(messages)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(lines)) setup.translations[lang][`art107.${key}`] = value;
    }
})();
