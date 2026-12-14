"use strict";

/* Hungarian texts for 57a-rumour-followups.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const rumour242Copy = {
        hu: ["Rákérdezni az ügyre {other} személlyel", "Szóba hozod, amit az emberek beszélnek. Rövid hallgatás után válaszol:", "„Az emberek beszélnek. Nem tartozom magyarázattal.”", "Erről az ügyről most itt nem lehet beszélni."]
    };
    for (const [language, lines] of Object.entries(rumour242Copy)) {
        const terms = setup.translations[language];
        for (const [i, name] of ["ask", "preface", "evasive", "unavailable"].entries())
            terms[`npc.rumour242.${name}`] = lines[i];
    }
}

for (const [lang,answers] of Object.entries({
    hu:["„Nem tartozom magyarázattal.”","„Az emberek sokat beszélnek. Nem tudnak mindent.”","„Nem felejtettem el, de itt nem beszélek róla.”","„Ha érteni akarja, kérdezze meg a másikat is.”"]
})) answers.forEach((text,index)=>{setup.translations[lang][`story248.rumour.evasive.${index}`]=text;});
