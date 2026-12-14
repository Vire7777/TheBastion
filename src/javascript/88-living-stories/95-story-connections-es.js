"use strict";

/* Spanish texts for 95-story-connections.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const absence = {
        es:"«Luego los Quemadores se llevaron a {name}. Todavía me pregunto cómo habría acabado, si no»."};
    Object.entries(absence).forEach(([lang,text]) => {
        setup.translations[lang]["living246.recall.burnerAbsent"] = text;
    });
}

{
    const unobtrusive = {
        es: { notDue:"«Todavía no sé nada nuevo. Hay que darles tiempo a los demás».",
            notTogether:"«Aquí no voy a decir más. Lo que falta habrá que hablarlo entre los que estuvimos allí»." }
    };
    for (const [language, lines] of Object.entries(unobtrusive)) {
        for (const [key, text] of Object.entries(lines))
            setup.translations[language][`living091.${key}`] = text;
    }
}

for(const [lang,line] of Object.entries({"es": "Preguntas por lo que vino después. «Hablemos cuando estén los demás», responde. El asunto no está olvidado."}))
    setup.translations[lang]["living246.followUpArranged"]=line;
