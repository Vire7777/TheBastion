"use strict";

/* Hungarian texts for 68-art-arrivals-copy.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

(() => {
    const copy = {
        hu: {
            "find.title":"Megtalált különlegesség: {item}",
            "yard.intro":"A felderítők és a romkutatók itt rakják le, amit sikerült visszahozniuk a romokból. Néha üresek a válogatóasztalok; senki sem tudja, mikor érkezik a következő szállítmány.",
            "yard.arrival":"Egy kutatócsapat rakománnyal tért vissza. Amit a műhelyek nem használtak fel, most eladják.",
            "yard.insight":"Egy apró részlet szemet szúr: egy gyűjtő számára értékes lehet ez a darab.",
            "yard.soldOut":"Elfogytak az eladó maradványok. Újabb kutatóexpedíció visszatérésére kell várni.",
            "relic.insight":"A kopás alatt különös mestermunkát veszel észre. Valaki a kért árnál többet is adhat érte.",
            "relic.arrival":"Új különlegességek érkeztek a visszatérő kutatócsapatokkal.",
            "report.cargo":"A csapat {scraps} alkatrészt és {relics} különleges tárgyat hozott az udvari árusoknak."
        }
    };
    for (const [lang, entries] of Object.entries(copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[lang][`art108.${key}`] = value;
    }
})();

(() => {
    const messages = {
        hu: {
            "insight.tooltip":"Művészi szemed vagy Értékbecslés képességed rejtett értéket fedez fel.",
            "scavenge.title":"Használható maradványok keresése",
            "scavenge.warehouses.description":"Félredobott ládák és mocskos csomagolóanyagok között még akadhat néhány használható darab. A raktár készletére viszont a raktáros vigyáz.",
            "scavenge.forge.description":"A munkapadok alatt és a hulladékos ládákban néha használható darab bújik meg a korom alatt.",
            "scavenge.presses.description":"A prések mellett, foltos rongyok és törött szerelvények között kisebb darabok maradnak.",
            "scavenge.yard.title":"Keresgélés az expedíciók hulladéka között",
            "scavenge.yard.description":"A kirakodórámpák mellett törött szerkezetek és elfeledett eszközök hevernek a porban. Kitartó kereséssel ritka alkatrészre bukkanhatsz anélkül, hogy hozzányúlnál az eladásra félretett árukhoz.",
            "scavenge.search":"Keresgélés (15 perc)",
            "scavenge.rules":"Nincs napi keresési korlát, amíg a hely nyitva van, és van hely a táskádban.",
            "scavenge.blocked.hours":"Keresést {open} és {last} között kezdhetsz (utolsó kezdési időpont). A hely zárva van, vagy már nincs hátra 15 perc zárásig.",
            "scavenge.blocked.place":"A kereséshez ebben a kerületben kell tartózkodnod.",
            "scavenge.found":"A piszok alól ezt mented ki: {item}.",
            "scavenge.none":"Tizenöt perc por és mocsok, de semmi használható.",
            "shop.title":"Apró újrahasznosított alkatrészek",
            "shop.description":"Néhány hétköznapi darab eladó. Összetett eszközök és gyűjtői ritkaságok itt nincsenek.",
            "shop.offer":"{price} zseton · {count} elérhető",
            "shop.buy":"Vásárlás (15 perc)",
            "shop.empty":"Ma elfogytak a darabok. Holnap újra válogatnak."
        }
    };
    for (const [language, entries] of Object.entries(messages)) {
        setup.translations[language] = setup.translations[language] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[language][`art123.${key}`] = value;
    }
})();
