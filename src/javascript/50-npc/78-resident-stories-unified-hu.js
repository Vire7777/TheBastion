"use strict";

/* Hungarian texts for 78-resident-stories-unified.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const lines091={
        hu:{ask:"Megkérdezni, hogy érintették a legutóbbi események",
            racket:["„Eljöttek, és elvitték, amit félretettünk. Azóta kevesebbet eszünk. Hogy ki küldi őket? Nem tudom.”",
                "„Elboldogulunk. Megtanultuk megválogatni, mi marad az asztalon. Nevek? Nincsenek.”"],
            loss:["„Kiraboltak minket. Nem tudom, ki volt. Azóta minden este megszámolom a holminkat. Butaság, tudom.”",
                "„Nem volt nagy dolog, amit elvittek. De ha az embernek amúgy is alig van valamije… Mindegy. Hagyjuk.”"],
            grief:["„Mióta az Égetők elvitték az egyikünket, van otthon egy szék, amire senki sem mer leülni.”",
                "„A Lista előtt még terveztem. Most azt számolom, hány nap van a következőig.”"],
            conflict:["„Otthon már nem beszélünk egymással, legfeljebb ha a levest kell továbbadni. A szomszédok azt hiszik, tudják, miért. Tévednek.”",
                "„Családi ügy. Nem rendeződött, és nincs kedvem mesélni róla.”"],
            workChoice:["„Munkát váltottam. Igen, én akartam így, akármit beszélnek.”",
                "„Az új munkám? Az az én dolgom. Haboztam, bevallom. De senki sem kényszerített.”"],
            workDecline:["„Eljöttek, hogy más munkát ajánljanak. Nemet mondtam. Remélem, ennyiben marad.”","„Az a munka, amit ajánlottak? Nem. Elsőre is nem volt.”"],
            crimeGrief:["„Megölték az egyik családtagunkat. Reggelente azért felkelünk. Nem tudom, hogyan.”","„Megöltek valakit közülünk. Nem akarok beszélni róla. Ma nem.”"],
            pressure:["„Valaki bekopogott hozzánk, és zsetonokat követelt. Nem volt mit adnunk. Azóta minden kopogásra összerezzenek.”","„Értésünkre adták, hogy fizetnünk kell. Hogy ki? Nem fogok csak úgy neveket dobálni.”"],
            injury:["„Baleset a munkában. Lassan visszajön az erőm. A kezem már nem szorít úgy, mint régen.”","„Munkahelyi baleset. Megesik. Most már figyelek, hova teszem a kezem.”"]}
    };
    for (const [lang,item] of Object.entries(lines091)) {
        setup.translations[lang]["resident091.ask"]=item.ask;
        for(const kind of ["racket","loss","grief","conflict","workChoice",
            "workDecline","crimeGrief","pressure","injury"])
        for(const mood of ["ordinary","guarded"])
            setup.translations[lang][`resident091.${kind}.${mood}`]=item[kind][mood==="guarded"?1:0];
    }
}
