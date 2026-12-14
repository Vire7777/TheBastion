"use strict";

/* Spanish texts for 31-story-objects.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const story243Texts = {
        es: {
            "story243.plush.item":"Peluche vieja", "story243.plush.found":"Al limpiar la prensa, ves una peluche atrapada entre los barrotes. La guardas en tu bolso.",
            "story243.plush.left":"Hay una peluche atrapada bajo la prensa. No tienes espacio; la dejas por ahora.",
            "story243.plush.groundTitle":"Objeto visto en la forja", "story243.plush.take":"Recoger la peluche",
            "story243.plush.inspect":"Examinar", "story243.plush.open":"Abrir una costura", "story243.plush.discard":"Dejarla", "story243.plush.burn":"Arrojar al fuego",
            "story243.plush.inventoryMessage":"{text}", "story243.plush.inspected":"En la espalda aparece bordado un nombre: {name}. Una costura es demasiado gruesa.",
            "story243.plush.opened":"Bajo la costura encuentras {amount} fichas escondidas.",
            "story243.plush.rumour":"Dicen que {mother} busca el peluche perdido de su hija. Ya ha puesto patas arriba la mitad de los talleres.",
            "story243.plush.rumourVague":"Una mujer del barrio bajo busca un juguete viejo. Nadie sabe por que le importa tanto.",
            "story243.plush.ask":"Preguntar como van las cosas en casa", "story243.plush.askKnown":"Preguntar por la peluche perdida", "story243.plush.give":"Devolver la peluche",
            "story243.plush.talkGuarded":"\u00abEso es cosa nuestra. Dejalo estar.\u00bb",
            "story243.plush.talkChild":"«Tenía un peluche. Lo perdí, creo que por los talleres. Mamá gritó muy fuerte. No quiero volver sin él.»",
            "story243.plush.talkMother":"\u00abMi hija ha vuelto a perder algo. Nos faltan fichas. Le grite. \u00bfQuieres que me enorgullezca?\u00bb",
            "story243.plush.talkMotherPrivate":"\u00abHabia fichas escondidas en el juguete. Lo perdio. Perdí la paciencia y descargué mi rabia contra ella. No se como pagare. No lo cuentes.\u00bb",
            "story243.plush.returnedWithMoney":"El peluche y los ahorros vuelven a casa. La madre cuenta las fichas dos veces antes de darte las gracias.",
            "story243.plush.returnedWithoutMoney":"El peluche vuelve a su dueña. La niña lo abraza. Su madre pasa el dedo por la costura, donde estaban las fichas, y no dice nada.",
            "story243.plush.talkUnavailable":"Ya no puedes devolverla.", "story243.plush.buyBack":"Recuperar la peluche ({price} fichas)",
            "story243.plush.afterReturn": "La pequeña ha recuperado su peluche y no lo suelta. Su madre la mira sin decir nada, como si no supiera por dónde empezar.",
            "story243.plush.afterReturnNoMoney": "La peluche volvió, pero no los ahorros. El enfado continúa.",
        }
    };
    for (const [language, table] of Object.entries(story243Texts)) Object.assign(setup.translations[language], table);
}

{
    const plushMotherPause008={
     es:["«Ya hemos hablado de ese juguete. Hoy no, por favor.»","«No hay novedades sobre el peluche. Déjeme trabajar.»","«Cada vez que me ve, es ese peluche. Ya no tengo fuerzas.»"]
    };
    for (const [lang,lines] of Object.entries(plushMotherPause008))
        lines.forEach((line,i)=>setup.translations[lang][`story243.plush.motherPause.${i}`]=line);
}

{
    const plushAbsence204 = {
        es: {
            childTaken: "«Se llevaron a {name}. El día antes le estaba gritando por ese peluche. Por un peluche.»",
            childTakenWithToy: "«{name} había recuperado su peluche. Los Quemadores se la llevaron igualmente. No sé dónde está ahora». ",
            childTakenToyReturned: "«El peluche volvió a casa. {name} no. No soporto mirarlo». ",
            returnedAfterLoss: "Devuelves el peluche a su madre. La niña ya no está aquí para recibirlo."
        }
    };
    Object.entries(plushAbsence204).forEach(([lang, values]) =>
        Object.entries(values).forEach(([key, value]) => {
            setup.translations[lang][`story243.plush.${key}`] = value.trim();
        }));
}
