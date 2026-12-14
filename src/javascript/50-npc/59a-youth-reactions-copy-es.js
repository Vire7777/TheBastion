"use strict";

/* Spanish texts for 59a-youth-reactions-copy.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

(() => {
    const copy = {
        es: {
            "taken.missing": "«Los Quemadores se llevaron a {other}. Todavía miro hacia donde solíamos cruzarnos. Lo hago sin pensar. Eso es lo peor». ",
            "taken.relieved": "«Los Quemadores se llevaron a {other}. Lo primero que pensé fue: por fin. Sí, lo pensé. No hace falta que me mires así».",
            "taken.conflicted": "«Cuando los Quemadores dijeron el nombre de {other}, ni yo entendía lo que sentía. Quería alegrarme. No es tan sencillo». ",
            "taken.unfinished": "«Los Quemadores se llevaron a {other}. Teníamos asuntos pendientes. Genial. Ahora me toca discutir a solas». ",
            "taken.distant": "«Sí, los Quemadores se llevaron a {other}. Me sonaba su nombre. No voy a fingir que éramos inseparables». ",
            "early.missing": "«Todavía espero encontrarme con {other}. Luego me acuerdo. Así, en mitad de una tarea, sin venir a cuento». ",
            "early.relieved": "«Desde que se llevaron a {other}, tengo más calma. Ya está. ¿Puedo decirlo sin que me pidan que llore?». ",
            "early.conflicted": "«Debería alegrarme, ¿no? {other} ya no viene a buscar pelea. Pero ahora no tengo con quién enfadarme. Y eso me enfada más». ",
            "early.unfinished": "«Le tenía rabia a {other}. Ni siquiera sé si habría perdonado lo ocurrido. Ahora ya no puedo decidir». ",
            "early.distant": "«Conocía a {other}, sí. A veces pienso en aquello. No todo el tiempo. ¿Qué quieres que te diga?». ",
            "late.missing": "«Lo que echo de menos de {other} no son grandes charlas. Son las tonterías. Cómo soplaba la sopa antes de tomársela».",
            "late.relieved": "«No voy a fingir: sin {other}, estoy mejor. No es para presumir. Pero es lo que hay».",
            "late.conflicted": "«Odiaba discutir con {other}. Bueno, eso creía. Ahora me descubro esperando la próxima pelea. Es absurdo, ¿verdad?». ",
            "late.unfinished": "«Tenía una respuesta buenísima para {other}. Y sigo repitiéndola en mi cabeza. Qué estupidez, ¿no?». ",
            "late.distant": "«A veces me preguntan si echo de menos a {other}. No lo sé. Me acuerdo, eso sí. Algo es algo». "
        }
    };
    const cooperative = {
        es: {
            "taken.unfinished.bond": "«Los Quemadores se llevaron a {other}. Ni siquiera pensé en dar las gracias. Ahora me parece una estupidez no haberlo hecho». ",
            "early.conflicted.bond": "«Aquel día, sin {other}, no habría salido adelante. Todavía me alivia, y me fastidia pensar primero en mí».",
            "early.unfinished.bond": "«Sigo pensando que tengo que darle las gracias a {other}. Luego me acuerdo. Sí, ya sé. Algún día me entrará en la cabeza». ",
            "late.conflicted.bond": "«Me gustaba tener cerca a {other}. Qué raro: ahora hasta me enfada ese recuerdo. Porque falta algo». ",
            "late.unfinished.bond": "«Le debía un gracias a {other}. Lo dejé para más adelante, como si no pasara nada. Pues mira, ya llegó ese día». "
        }
    };
    for (const [language, lines] of Object.entries(cooperative))
        for (const [key, line] of Object.entries(lines))
            copy[language][key] = line;
    for (const [language, lines] of Object.entries(copy)) {
        for (const [key, line] of Object.entries(lines))
            setup.translations[language][`youth209.imprint048.${key}`] = line.trim();
    }
})();
