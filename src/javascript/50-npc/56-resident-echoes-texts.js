"use strict";
/* The source of these lines is the street, not the narrator's knowledge.
 * Rumours can be false or incomplete; no private NPC facts are disclosed. */
const residentEchoCopy = {
    fr: {
        quarrel: "On dit que {actor} et {target} ont eu des mots. Le Bourdon en aurait couvert la moitié.",
        passing: "À quelques pas, deux voix se mêlent au Bourdon. Vous saisissez une phrase au passage :",
        uncertain: "Ce ne sont que des paroles entendues. Rien ne prouve qu'elles soient justes.",
        recurring: "Un de ces noms, vous l'avez déjà entendu dans une autre affaire. Ça ne prouve rien. Ça se retient quand même.",
        inquire: "Écouter ce qui se raconte ici ({minutes} min)",
        notebook: "Consulter les personnes dont vous connaissez le nom"
    },
    en: {
        quarrel: "They say {actor} and {target} had words. The Hum swallowed half of them.",
        passing: "Two voices rise through the Hum. You catch a few words as you pass:",
        uncertain: "Only words overheard. You have no proof that they are true.",
        recurring: "One of these names has come up before, in another affair. That proves nothing. It sticks all the same.",
        inquire: "Ask what people are saying here ({minutes} min)",
        notebook: "Look at the people you know"
    },
    es: {
        quarrel: "Dicen que {actor} y {target} tuvieron unas palabras. El Zumbido se tragó la mitad.",
        passing: "Dos voces se mezclan con el Zumbido. Al pasar, alcanzas a oír unas palabras:",
        uncertain: "Son palabras escuchadas al pasar. No hay pruebas de que sean ciertas.",
        recurring: "Uno de esos nombres ya lo oíste en otro asunto. No demuestra nada. Pero se queda grabado.",
        inquire: "Escuchar lo que se dice aquí ({minutes} min)",
        notebook: "Consultar las personas que conoces"
    },
    hu: {
        quarrel: "Azt beszélik, {actor} és {target} összeszólalkoztak. A szavak felét elnyelte a Mélyzúgás.",
        passing: "Két hang vegyül a Mélyzúgásba. Elhaladtadban néhány szót elkapsz:",
        uncertain: "Csak elcsípett szavak. Semmi sem bizonyítja, hogy igazak.",
        recurring: "Ezek közül az egyik nevet már hallottad egy másik ügyben. Semmit sem bizonyít. Mégis megmarad az emberben.",
        inquire: "Meghallgatni, miről beszélnek itt ({minutes} perc)",
        notebook: "Ismert személyek megtekintése"
    }
};
for (const [language, entries] of Object.entries(residentEchoCopy)) {
    setup.translations[language] = setup.translations[language] || {};
    for (const [key, value] of Object.entries(entries)) setup.translations[language][`npc.echo.${key}`] = value;
}
