"use strict";

/* Spanish texts for 60-upper-district-interface.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

for (const [lang,copy] of Object.entries({
    es:{"upper135.needTokens":"No tienes suficientes fichas.","upper135.drinkOnce":"Ya has tomado una bebida aquí hoy."}
})) Object.assign(setup.translations[lang],copy);

for (const [lang,copy] of Object.entries({
    es:{
        "upper.gaming.feeling.label":"Tu corazonada:",
        "upper.gaming.feeling.bad":"esto pinta mal",
        "upper.gaming.feeling.anotherTime":"quizá sea mejor dejar pasar esta ronda",
        "upper.gaming.feeling.rebound":"todavía puedes remontar",
        "upper.gaming.feeling.lucky":"puede que la suerte te acompañe",
        "upper.gaming.feeling.sure":"¡esta vez vas a ganar, seguro!",
        "upper.gaming.feeling.random.blur":"no tienes ni idea de qué saldrá",
        "upper.gaming.feeling.random.swing":"todo puede cambiar en un instante",
        "upper.gaming.feeling.random.coin":"¿para qué pensarlo tanto? Hay que probar",
        "upper.gaming.feeling.random.dust":"nada revela el color de la mano",
        "upper.gaming.feeling.random.shrug":"puede decidirse por un suspiro"
    }
})) Object.assign(setup.translations[lang],copy);
