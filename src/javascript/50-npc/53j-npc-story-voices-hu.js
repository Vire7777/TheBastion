"use strict";

/* Hungarian texts for 53j-npc-story-voices.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const voiceCopy = {
        hu: {
            "spontaneous.lead": "A tekintete az ajtó felé siklik. Kérdés nélkül megszólal:",
            "spontaneous.date": "„Ez az ügy már akkor is nyomasztott bennünket.”",
            "spontaneous.chain3": "„Eleinte egyszerűnek tűnt. Aztán újra előkerült köztünk. És még mindig itt tartunk.”",
            "rumour.cause": "A helyiek szerint az ügy {day}. napján kezdődött. Senki sem meséli el az egészet.",
            "chronicle.title": "{speaker} szavai",
            "chronicle.link": "{speaker} elmesélte, hogyan kezdődött egy ügye {other} személlyel {firstDay}. napján, és miként folytatódott {lastDay}. napján. Ez vallomás, nem bizonyíték.",
            "chronicle.chain": "{speaker} három eseményt kapcsolt össze {other} személlyel: {firstDay}., {middleDay}. és {lastDay}. napján. Ez az ő története, nem ítélet."
        }
    };
    for (const [lang, terms] of Object.entries(voiceCopy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(terms)) setup.translations[lang][`npc.voices.${key}`] = value;
    }
}

{
    const voice241Copy = {
        "hu": {
            "lead.hard.0": "Kétszer koppan egy ujj a fán. Aztán:",
            "lead.hard.1": "A válasz minden kerülő nélkül érkezik:",
            "lead.hard.2": "Egy vállrándítás, majd ennyi:",
            "lead.wary.0": "A mondat közepén lehalkítja a hangját:",
            "lead.wary.1": "A hátad mögé pillant, majd megszólal:",
            "lead.wary.2": "Előbb csend, aztán:",
            "lead.warm.0": "Óvatosan leteszi a tálat, mielőtt megszólal:",
            "lead.warm.1": "Halkan mondja:",
            "lead.warm.2": "Egy pillanat kell, mire folytatja:",
            "deed.rationTheft.actor": "Elvettem egy adag ételt {other} elől.",
            "deed.rationTheft.target": "{other} ellopta az adagomat.",
            "deed.theftConfrontation.actor": "Számon kértem {other} tettét.",
            "deed.theftConfrontation.target": "{other} számon kért az étel miatt.",
            "deed.theftRestitution.actor": "Visszakaptam egy adag ételt.",
            "deed.theftRestitution.target": "Visszaadtam, amit elvettem.",
            "deed.theftRift.actor": "Valami eltört köztünk. {other} már nem köszön.",
            "deed.theftRift.target": "Azóta nem ülök egy asztalhoz {other} társaságában.",
            "deed.theftTruce.actor": "Újra beszéltünk, de nem bocsátottunk meg.",
            "deed.theftTruce.target": "Beleegyeztem, hogy beszéljünk. Nem felejtettem el.",
            "deed.rankChallenge.actor": "A műszak előtt szembeszálltam {other} akaratával.",
            "deed.rankChallenge.target": "{other} a műszak előtt szembeszállt velem.",
            "deed.rankReprisal.actor": "Visszatartottam a fizetése egy részét.",
            "deed.rankReprisal.target": "Visszatartották a fizetésem egy részét.",
            "deed.rankConcession.actor": "Engedtem, ahelyett hogy büntettem volna.",
            "deed.rankConcession.target": "{other} végül engedett.",
            "deed.rankPact.actor": "Még mindig kinyithattam a számat anélkül, hogy megfizettem volna érte.",
            "deed.rankPact.target": "Nem sújtottam újabb büntetéssel.",
            "deed.withdrawalCare.actor": "Segítettem {other} elviselni az elvonást.",
            "deed.withdrawalCare.target": "{other} segített elviselni az elvonást.",
            "deed.recoveryStrain.actor": "A gondoskodás ellenére is visszatért az elvonás.",
            "deed.recoveryStrain.target": "Láttam, ahogy {other} küzd az elvonással.",
            "deed.recoveryProgress.actor": "Tovább bírtam, mint korábban.",
            "deed.recoveryProgress.target": "{other} kezdte visszanyerni az erejét.",
            "deed.recoveryRelapse.actor": "Láttam {other} visszaesését.",
            "deed.recoveryRelapse.target": "Visszatért a sóvárgás.",
            "deed.recoveryResolve.actor": "{other} keze már kevésbé remegett.",
            "deed.recoveryResolve.target": "Már nem öntöttem ki a tál tartalmát.",
            "deed.reportPressure.actor": "Panaszt tettem {other} ellen.",
            "deed.reportPressure.target": "Panaszt tettek ellenem.",
            "deed.sanctionAftermath.actor": "Még mindig éreztem a büntetés súlyát.",
            "deed.sanctionAftermath.target": "A büntetés sem szüntette meg a félelmemet."
        }
    };
    for (const [lang, copy] of Object.entries(voice241Copy)) {
        for (const [key, value] of Object.entries(copy)) {
            setup.translations[lang][`npc.voices.${key}`] = value;
        }
    }
}

for (const [language, copy] of Object.entries({
    hu: "Már indulnál. A hátad mögül megszólal egy hang:"
})) setup.translations[language]["npc.leave242.hesitation"] = copy;
