"use strict";

/* Hungarian texts for 59a-youth-reactions-copy.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

(() => {
    const copy = {
        hu: {
            "taken.missing": "„{other}. Az Égetők elvitték. Még mindig arra nézek, ahol össze szoktunk futni. Észre sem veszem, hogy ezt csinálom.”",
            "taken.relieved": "„Az Égetők elvitték a társamat: {other}. Az első gondolatom az volt: végre. Igen, ezt gondoltam. Nem kell így nézned rám.”",
            "taken.conflicted": "„Amikor az Égetők kimondták {other} nevét, magamat sem értettem. Örülni akartam. Nem ilyen egyszerű.”",
            "taken.unfinished": "„{other}. Az Égetők elvitték. Még lett volna mit tisztáznunk. Remek. Most vitatkozhatok magammal.”",
            "taken.distant": "„{other}. Az Égetők elvitték. Ismertem, igen. De nem fogok úgy tenni, mintha a legjobb barátom lett volna.”",
            "early.missing": "„{other}... Még mindig arra számítok, hogy találkozunk. Aztán eszembe jut. Munka közben, minden előzmény nélkül.”",
            "early.relieved": "„{other}. Amióta elvitték, nyugodtabb vagyok. Ennyi. Ezt nem mondhatom ki anélkül, hogy sírást várnának tőlem?”",
            "early.conflicted": "„Örülnöm kellene, nem? {other} már nem köthet belém. De most nincs kire haragudnom. Ettől csak még dühösebb vagyok.”",
            "early.unfinished": "„{other}... Haragudtam rá. Azt sem tudom, megbocsátottam volna-e. Most már nincs választásom.”",
            "early.distant": "„{other}... Igen, ismertem. Néha eszembe jut. Nem állandóan. Mit mondhatnék még?”",
            "late.missing": "„Nem a nagy beszélgetések hiányoznak {other} kapcsán. Hanem az apróságok. Ahogy ráfújt a levesére, mielőtt megitta.”",
            "late.relieved": "„Nem fogok színlelni: {other} nélkül jobban vagyok. Nem dicsekszem vele. De így van.”",
            "late.conflicted": "„{other}... Utáltam vele veszekedni. Legalábbis azt hittem. Most azon kapom magam, hogy várom a következő vitát. Butaság, mi?”",
            "late.unfinished": "„Volt egy igazán jó válaszom {other} számára. Még mindig magamban ismételgetem. Micsoda ostobaság, igaz?”",
            "late.distant": "„Néha megkérdezik, hiányzik-e {other}. Nem tudom. Emlékszem rá, persze. Talán ez is valami.”"
        }
    };
    const cooperative = {
        hu: {
            "taken.unfinished.bond": "„{other}. Az Égetők elvitték. Meg sem köszöntem a segítséget. Most már elég ostobának tűnik ez az egész.”",
            "early.conflicted.bond": "„Aznap {other} nélkül nem boldogultam volna. Még most is megkönnyebbülök, ha rágondolok, és közben szégyellem, hogy először magamra gondolok.”",
            "early.unfinished.bond": "„Folyton azon kapom magam, hogy meg kellene köszönnöm {other} segítségét. Aztán eszembe jut. Majd felfogom egyszer.”",
            "late.conflicted.bond": "„Jó volt, amikor {other} ott volt mellettem. Furcsa, most még erre az emlékre is haragszom. Mert hiányzik valami.”",
            "late.unfinished.bond": "„Még tartoztam egy köszönömmel {other} segítségéért. Majd később, gondoltam. Hát itt a később.”"
        }
    };
    for (const [language, lines] of Object.entries(cooperative))
        for (const [key, line] of Object.entries(lines))
            copy[language][key] = line;
    for (const [language, lines] of Object.entries(copy)) {
        for (const [key, line] of Object.entries(lines))
            setup.translations[language][`youth209.imprint048.${key}`] = line.trim();
    }
})();
