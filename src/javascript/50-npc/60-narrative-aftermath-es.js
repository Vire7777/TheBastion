"use strict";

/* Spanish texts for 60-narrative-aftermath.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const lines = {
        es: {
            "youth.returnedHelp.actor": "\u00ab Desde el d\u00eda {day}, {other} y yo seguimos vi\u00e9ndonos despu\u00e9s de las tareas. Nos ayudamos. \u00bb",
            "youth.returnedHelp.target": "« El día {day} necesitaba ayuda y {other} estuvo ahí. Ahora a veces trabajamos juntos después de las tareas. »",
            "youth.drifted.actor": "\u00ab Ayud\u00e9 a {other} el d\u00eda {day}. A\u00fan nos cruzamos por los pasillos y las calles, pero ya no nos buscamos ni compartimos las tareas. \u00bb",
            "youth.drifted.target": "« El día {day}, {other} me echó una mano. No fue poca cosa. Luego cada uno siguió su camino, sin más. »",
            "youth.reconcile.actor": "\u00ab Tras la disputa del d\u00eda {day}, {other} y yo volvimos a hablar. No siempre, pero importa. \u00bb",
            "youth.reconcile.target": "\u00ab Cre\u00ed que nunca hablar\u00eda con {other} tras el d\u00eda {day}. Ahora nos vemos de vez en cuando. \u00bb",
            "youth.resisted.actor": "\u00ab {other} se plant\u00f3 despu\u00e9s de lo del d\u00eda {day}. Guardamos las distancias. \u00bb",
            "youth.resisted.target": "« Desde lo del día {day}, no dejo que {other} decida por mí. Me lo pienso dos veces antes de hacer lo que me piden. »",
            "youth.worsened.actor": "\u00ab Desde el d\u00eda {day}, ya no puedo contar con {other}. Nos evitamos. \u00bb",
            "youth.worsened.target": "\u00ab Cambio de camino para no cruzarme con {other}. Todo empeor\u00f3 despu\u00e9s del d\u00eda {day}. \u00bb",
            "youth.taken.actor": "« Los Quemadores se llevaron a {other}. A veces vuelvo a pasar por donde nos veíamos. No sé muy bien qué busco. »",
            "youth.taken.target": "« Los Quemadores se llevaron a {other}. A veces todavía doy un rodeo por nuestro rincón. Ya sé que nadie me espera allí. »",
            "mentor.vacant.close": "« Desde que los Quemadores se llevaron a {other}, nadie ha retomado las clases de {skill}. Sus herramientas siguen en el mismo sitio. Nadie se atreve a tocarlas. »",
            "mentor.vacant.colleague": "« Los Quemadores se llevaron a {other}. Trabajábamos juntos. Desde entonces buscamos a alguien que enseñe {skill}. De momento, nadie se ofrece. »",
            "mentor.replaced.close": "« Desde que los Quemadores se llevaron a {other}, otra persona ha retomado las clases de {skill}. Mejor así, supongo. Aun así, sigo esperando ver a {other} en su sitio. »",
            "mentor.replaced.colleague": "« Ahora enseña {skill} alguien nuevo. Yo trabajaba con {other}, hasta que vinieron los Quemadores y ya no hubo con quién trabajar. Uno se acostumbra. O hace como que se acostumbra. »"
        }
    };
    for (const [lang, copy] of Object.entries(lines))
        for (const [key, value] of Object.entries(copy))
            setup.translations[lang][`aftermath017.${key}`] = value;
}
