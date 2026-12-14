"use strict";

/* Spanish texts for 63-witness-trails.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const copy = {
        es: {
            ask: "Preguntarle dónde encontrar a la otra parte para oír su versión",
            unavailable: "«No sabría decirte». ",
            "place.guarded": "«Nos encontrábamos por {place}. Es todo lo que puedo decir. No sé si hoy encontrarás a alguien allí». ",
            "place.brusque": "«Prueba en {place}. Trabajábamos allí juntos. Para lo demás, apáñatelas: no llevo la cuenta de sus idas y venidas».",
            "place.warm": "«Solíamos vernos por {place}. Pásate por allí, no cuesta nada. Eso sí, no te prometo que coincidas».",
            "place.measured": "«En aquel entonces nos cruzábamos en {place}. Es una pista. No te garantizo que hoy encuentres allí a nadie».",
            "encounter.guarded": "«Si has venido a preguntar por los demás, prefiero saber qué buscas». ",
            "encounter.brusque": "«¿Tienes una pregunta? Hazla». ",
            "encounter.warm": "«¿Quieres entender lo que pasó? Puedo escucharte». ",
            "encounter.measured": "«Hay más de una forma de recordar el mismo día». ",
                        "voice.ordinary.guarded": "«Terminamos la tarea. No sé qué más quieres que te cuente».",
            "voice.ordinary.brusque": "«Sí, lo hicimos. Ahora podríamos pasar a otra cosa».",
            "voice.ordinary.warm": "«Trabajamos juntos. Fue agotador, pero nos ayudamos».",
            "voice.ordinary.measured": "«Hicimos el trabajo. Nada extraordinario, pero salió bien».",
            "voice.guarded": "«No me gusta hablar de esto». ",
            "voice.brusque": "«Seré breve».",
            "voice.warm": "«No es fácil contarlo, pero lo intentaré». ",
            "voice.measured": "«Así es como lo recuerdo». "
        }
    };
    for (const [lang, strings] of Object.entries(copy))
        for (const [key, value] of Object.entries(strings))
            setup.translations[lang][`witness020.${key}`] = value;
}
