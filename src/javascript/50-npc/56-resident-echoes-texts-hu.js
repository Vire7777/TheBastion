"use strict";

/* Hungarian texts for 56-resident-echoes-texts.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const residentEchoCopy = {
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

}
