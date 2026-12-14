"use strict";

/* Hungarian texts for 18-mycelium-voices.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const translations = {
        hu: {
            "voice.dealerShortage": "„Semmi sincs. Elment az utolsó szállítmányom. A következő? Majd ha jön. Ha egyáltalán jön.”",
            ask: "Megkérdezni, hogy van mostanában",
            noNews: "„Ma nem. Egyelőre eleget mondtam.”",
            "voice.firstUse": "„Pár napja kipróbáltam a micéliumvizet. Még nem tudom, mit fog tenni velem. Úgy látom, ezt senki sem tudja.”",
            "voice.continuedUse": "„Azt mondtam magamnak: egy fiola, csak egy. Most már gyorsabb megszámolni azokat a napokat, amikor nem iszom.”",
            "voice.dependence": "„Azt hittem, kibírom nélküle. Most már attól is összeszorul a gyomrom, ha elfogyhat.”",
            "voice.withdrawal": "„Elfogytak a fiolák. Ébredés óta nem ereszt az elvonás, és közben dolgozni is kell. Enni. Úgy tenni, mintha minden rendben volna.”",
            "voice.household": "„Valaki otthon most nehéz időszakon megy át. Láttam, de nem az én dolgom elmesélni az életét.”",
            "voice.caregiver": "„Nemrég bejött hozzám valaki, elég rossz állapotban. A tüneteket látom. Hogy honnan erednek, azt nem fogom találgatni.”",
            "voice.preacher": "„Láttam valakit szenvedni. Hogy min megy keresztül az a lélek, nem tudom. Néha a hallgatás és a meghallgatás az egyetlen ima, ami ér valamit.”",
            "voice.artist": "„A minap összefutottam valakivel, aki teljesen ki volt merülve. Sokáig néztem. Azon gondolkodom, hogy valóban láttam-e.”",
            "voice.scout": "„Beesett szem, kéz, ami nem marad nyugton… ismerem ezeket a jeleket. Hogy mi vezetett idáig, arról fogalmam sincs.”",
            "voice.supportPractical": "„Megfogadtam az ötletét, hogyan osszam be a napjaimat. A hiányérzet ettől nem múlik el. De reggelente legalább tudom, mivel kezdjem.”",
            "voice.supportArtistic": "„Gondolkodtam azon, amit mondott. Beszélni róla anélkül, hogy mindent megmagyaráznék… ez segít egy kicsit. A hiányérzet persze még megvan.”",
            "help.inventive": "Leleményes: segíteni beosztani a nehéz napok feladatait",
            "help.artisticMind": "Művészi érzék: meghallgatni, ítélkezés nélkül",
            "support.inventive": "„Azzal kezdeni, ami még megy, igaz?” Egy kis szünet. „Rendben. Megpróbálom.”",
            "support.artistic": "„Nem szoktam ezt elmesélni… Hadd gondoljam végig, hol kezdjem.”"
        }
    };
    for (const [lang, lines] of Object.entries(translations)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(lines)) setup.translations[lang][`mycelium106.${key}`] = value;
    }

}
