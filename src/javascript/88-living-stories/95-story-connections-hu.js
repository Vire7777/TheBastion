"use strict";

/* Hungarian texts for 95-story-connections.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const absence = {
        hu:"„Aztán az Égetők elvitték: {name}. Máig nem tudom, mi lett volna különben.”"
    };
    Object.entries(absence).forEach(([lang,text]) => {
        setup.translations[lang]["living246.recall.burnerAbsent"] = text;
    });
}

{
    const unobtrusive = {
        hu: { notDue:"„Egyelőre nincs újság. Időt kell hagyni a többieknek.”",
            notTogether:"„Itt nem mondok többet. A folytatást azokkal kell megbeszélni, akik ott voltak.”" }
    };
    for (const [language, lines] of Object.entries(unobtrusive)) {
        for (const [key, text] of Object.entries(lines))
            setup.translations[language][`living091.${key}`] = text;
    }
}

for(const [lang,line] of Object.entries({"hu": "Rákérdezel, mi történt ezután. „Ha a többiek is itt lesznek, beszélhetünk róla” – hangzik a válasz. Az ügyet nem felejtették el."}))
    setup.translations[lang]["living246.followUpArranged"]=line;
