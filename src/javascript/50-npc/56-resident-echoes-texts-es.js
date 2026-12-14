"use strict";

/* Spanish texts for 56-resident-echoes-texts.js (loaded with the es language pack). */
setup.translations = setup.translations || {};
setup.translations.es = setup.translations.es || {};

{
    const residentEchoCopy = {
        es: {
            quarrel: "Dicen que {actor} y {target} tuvieron unas palabras. El Zumbido se tragó la mitad.",
            passing: "Dos voces se mezclan con el Zumbido. Al pasar, alcanzas a oír unas palabras:",
            uncertain: "Son palabras escuchadas al pasar. No hay pruebas de que sean ciertas.",
            recurring: "Uno de esos nombres ya lo oíste en otro asunto. No demuestra nada. Pero se queda grabado.",
            inquire: "Escuchar lo que se dice aquí ({minutes} min)",
            notebook: "Consultar las personas que conoces"
        }
    };
    for (const [language, entries] of Object.entries(residentEchoCopy)) {
        setup.translations[language] = setup.translations[language] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[language][`npc.echo.${key}`] = value;
    }

}
