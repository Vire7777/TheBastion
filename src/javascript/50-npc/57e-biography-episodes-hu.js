"use strict";

/* Hungarian texts for 57e-biography-episodes.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const noMore008={
        hu:["Erről azóta sem hallottam újat.","Egyelőre inkább ennyiben hagynám.","Nem tudom, mi történt ezután.","Talán máskor visszatérhetünk rá."]
    };
    for (const [lang,lines] of Object.entries(noMore008))
        lines.forEach((line,index)=>setup.translations[lang][`story249.bio.notNow.${index}`]=line);
}

{
    const copy={
        hu:[
            "„{detail} Nem akartam erről beszélni.”",
            "„{detail} Várjon... ezt még sosem mondtam így.”",
            "„{detail}” Vállrándítás. „Ennyi.”",
            "„{detail}” Rövid csend. „A többit ma nem mondom el.”",
            "„{detail} És nem kérem, hogy bárki megmondja, mit kellett volna tennem.”",
            "„{detail} Megtörtént. Nem fogom szépíteni.”"
        ]
    };
    for (const [lang,lines] of Object.entries(copy))
        lines.forEach((value,index) => { setup.translations[lang][`story249.bio.episode.${index}`]=value; });
}

{
    const reflections={
        hu:{
            money:"A zsetonok s\u00falya nem csak az \u00e9rt\u00e9k\u00fckben van.",
            recovery:"Próbálkozom. Van olyan nap, amikor tényleg nem tudok ennél többet mondani.",
            theft:"Egy adag semmiség. Kivéve, ha a magáé.",
            authority:"A munkahelyen n\u00e9ha a hallgat\u00e1s is d\u00f6nt\u00e9s.",
            relations:"Amit az ember másokért tesz, arra emlékeznek. A rosszra is.",
            plush:"Gondolhatja, hogy butaság. Csak próbálja meg nem kinevetni.",
            notebook:"Egy f\u00fczetbe \u00edrt sz\u00e1m m\u00e9g nem bizony\u00edt tartoz\u00e1st.",
            accusation:"A v\u00e1dat k\u00f6nnyebb ism\u00e9telni, mint ellen\u0151rizni.",
            living:"M\u00e1sok sokszor csak egy darabj\u00e1t hallj\u00e1k a t\u00f6rt\u00e9netnek."
        }
    };
    for (const [lang,table] of Object.entries(reflections))
        for (const [kind,line] of Object.entries(table))
            setup.translations[lang][`story249.bio.reflection.${kind}`]=line;
}
