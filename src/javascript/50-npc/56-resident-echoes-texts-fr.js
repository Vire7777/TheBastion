"use strict";

/* French texts for 56-resident-echoes-texts.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const residentEchoCopy = {
        fr: {
            quarrel: "On dit que {actor} et {target} ont eu des mots. Le Bourdon en aurait couvert la moitié.",
            passing: "À quelques pas, deux voix se mêlent au Bourdon. Vous saisissez une phrase au passage :",
            uncertain: "Ce ne sont que des paroles entendues. Rien ne prouve qu'elles soient justes.",
            recurring: "Un de ces noms, vous l'avez déjà entendu dans une autre affaire. Ça ne prouve rien. Ça se retient quand même.",
            inquire: "Écouter ce qui se raconte ici ({minutes} min)",
            notebook: "Consulter les personnes dont vous connaissez le nom"
        }
    };
    for (const [language, entries] of Object.entries(residentEchoCopy)) {
        setup.translations[language] = setup.translations[language] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[language][`npc.echo.${key}`] = value;
    }

}
