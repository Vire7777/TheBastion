"use strict";

/* Hungarian texts for 57b-private-confidences.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const pc245Copy = {
        hu: {
            "request.warm": "Már indulnál, amikor némi habozás után halkan utánad szólnak: „Várj… Kérdezhetek valamit?”",
            "request.wary": "A lakó a kezét az asztalra teszi. „Már mész? Én… várj. Beszélnem kell valakivel.”",
            "request.hard": "„Maradj még egy kicsit.” Kemény a hang, de remeg a kéz. „Tanácsra lenne szükségem.”",
            "account.debt": "„Még {amount} zsetonnal tartozom. Szorongatnak, és alig maradt valamim. Nem tudom, elmondhatom-e neked.”",
            "account.wagePressure": "„Visszatartják a bérem egy részét. Így emlékeztetnek, ki dönti el, kapok-e enni.”",
            "account.bedThreat": "„A fekhelyem elvételével fenyegetnek. Minden éjjel azon gondolkodom, hol alszom holnap.”",
            "account.secretThreat": "„Valaki tud rólam valamit. Elég, ha emlékeztetnek rá, és engedelmeskedem. Itt nem. Itt nem beszélhetek róla.”",
            "account.serviceDemand": "„Zsetonnal tartoztam. Most helyette szívességeket követelnek. Próbáltam nemet mondani. Emlékeztettek a tartozásomra.”",
            "detail": "„{other} az. Már nem tudom, kiben bízhatok.”",
            "account.heard": "Az érintett személy bizalmas beszámolója.",
            "chronicle.title": "{name} bizalmas vallomása",
            "chronicle.entry": "A {day}. napon {name} ezt mondta nekem: {speech} Ez vallomás, nem bizonyíték.",
            "choice.listen": "Végighallgatni", "choice.askWho": "Megkérdezni, ki áll mögötte",
            "choice.help": "Néhány zsetont adni segítségként", "choice.support": "Meghallgatást és támogatást ígérni",
            "choice.sideHolder": "A nyomást gyakorló mellé állni",
            "choice.demandMoney": "Zsetonokat követelni a hallgatásért",
            "choice.demandIntimate": "Intim szívességet követelni a leleplezés fenyegetésével",
            "choice.decline": "Nem belekeveredni", "noMoney": "Nincs elég zsetonod, vagy a lakó nem fogadhat többet.",
            "unavailable": "Ezt a beszélgetést így már nem lehet folytatni.",
            "result.help": "Átadsz {amount} zsetont. „Ezzel nem vásároltad meg a bizalmamat. De emlékezni fogok.”",
            "result.support": "„Talán komolyan gondolod. Majd meglátom.”",
            "result.sideHolder": "Az arc egy csapásra bezárul. „Nem kellett volna elmondanom.”",
            "result.decline": "„Rendben. Sejthettem volna.” A beszélgetés véget ér.",
            "result.moneyTaken": "A fenyegetés hatására {amount} zseton csúszik feléd az asztalon, egyenként. Egyetlen pillantás sem kíséri őket.",
            "result.moneyRefused": "„Nincs mit adnom.” A kéz remeg, de az állkapocs összeszorítva marad.",
            "result.coerced": "A fenyegetés miatt a lakó enged az intim követelésnek. A kényszer nem beleegyezés. Ezután kerüli a találkozást.",
            "result.rejectedCoercion": "„Nem. Akkor sem, ha mindenkinek elmondod.” A lakó félve és dühösen elhúzódik.",
            "echo.playerSupportedPrivate.warm": "„Segíteni próbáltál. Nehéz elhinni, hogy valaki ellenszolgáltatás nélkül teszi.”",
            "echo.playerSupportedPrivate.wary": "„Nem felejtem el, amit tettél. Azt sem, mit kockáztatok.”",
            "echo.playerSupportedPrivate.hard": "„Elfogadom, amit tettél. De ne beszélj nekem megmentésről.”",
            "echo.playerExploitedPrivate.warm": "„Elmondtam, mitől félek, te pedig árat szabtál rá. Emlékszem.”",
            "echo.playerExploitedPrivate.wary": "„Ne beszélj nekem bizalomról. Előbb megnézem a kijáratokat.”",
            "echo.playerExploitedPrivate.hard": "„Megfenyegettél. A napokat számolom, nem a bocsánatkéréseidet.”",
            "echo.playerBetrayedPrivate.warm": "„Kettőnk közül annak hittél, aki erősebb. Most már tudom.”",
            "echo.playerBetrayedPrivate.wary": "„Többet nem árulok el neked.”",
            "echo.playerBetrayedPrivate.hard": "„Te oldalt választottál. Én is.”",
            "echo.playerRefusedPrivate.warm": "„Nem kellett volna megkérdeznem. De meg kellett próbálnom.”",
            "echo.playerRefusedPrivate.wary": "„Gyűlnek az elutasítások. Megtanulok hallgatni.”",
            "echo.playerRefusedPrivate.hard": "„Nem ígértél semmit. Nem is vártam jobbat.”"
        }
    };
    for (const [lang, copies] of Object.entries(pc245Copy)) {
        for (const [part, value] of Object.entries(copies))
            setup.translations[lang][`npc.private245.${part}`] = value;
    }
}

for (const [lang,lines] of Object.entries({
    hu:["„{other} az. Már nem tudom, kiben bízhatok.”","„A név, amit kérdez: {other}. Inkább nem ismételném meg.”","„{other}. Tessék. Most már tudja, ki hozott ebbe a helyzetbe.”","„{other} az. Ne mondja el neki rögtön, hogy megneveztem.”"]
})) lines.forEach((text,index)=>{setup.translations[lang][`story248.private.detail.${index}`]=text;});
