"use strict";

/* French texts for 57a-rumour-followups.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const rumour242Copy = {
        fr: ["Revenir sur cette histoire avec {other}", "Vous évoquez les propos entendus. La réponse vient, après une hésitation :", "« Les gens parlent. Moi, je ne vous dois pas d'explications. »", "Cette histoire ne peut plus être abordée ici."]
    };
    for (const [language, lines] of Object.entries(rumour242Copy)) {
        const terms = setup.translations[language];
        for (const [i, name] of ["ask", "preface", "evasive", "unavailable"].entries())
            terms[`npc.rumour242.${name}`] = lines[i];
    }
}

for (const [lang,answers] of Object.entries({
    fr:["« Je n'ai aucune raison de vous expliquer cela. »","« Les autres parlent beaucoup. Ils ne savent pas tout. »","« Je n'ai pas oublié. Mais je ne vais pas vous raconter cette affaire ici. »","« Si vous voulez comprendre, demandez aussi à l'autre personne. »"]
})) answers.forEach((text,index)=>{setup.translations[lang][`story248.rumour.evasive.${index}`]=text;});
