"use strict";

/* Spanish texts for 57a-rumour-followups.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const rumour242Copy = {
        es: ["Preguntar por el asunto con {other}", "Mencionas lo que se comenta. Tras una pausa, llega la respuesta:", "«La gente habla. No te debo explicaciones». ", "Ahora no es posible hablar de este asunto aquí."]
    };
    for (const [language, lines] of Object.entries(rumour242Copy)) {
        const terms = setup.translations[language];
        for (const [i, name] of ["ask", "preface", "evasive", "unavailable"].entries())
            terms[`npc.rumour242.${name}`] = lines[i];
    }
}

for (const [lang,answers] of Object.entries({
    es:["«No tengo por qué explicarle eso». ","«Los demás hablan mucho. No lo saben todo». ","«No lo he olvidado, pero no hablaré de ello aquí». ","«Si quiere entenderlo, pregunte también a la otra persona». "]
})) answers.forEach((text,index)=>{setup.translations[lang][`story248.rumour.evasive.${index}`]=text;});
