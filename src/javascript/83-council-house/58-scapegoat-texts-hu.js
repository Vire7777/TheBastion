"use strict";

/* Hungarian texts for 58-scapegoat-texts.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const S = {
        hu: {
            "choice.defendSelf": "Szót követel magának. Az írnok végighallgatja, majd a gyanúsítottak közé írja a nevét.",
            "choice.endorseSelf": "Önként az őrökhöz megy. A megadását vallomásként jegyzik fel, pedig nem ismert be semmit.",
            "targetSelf": "Az ön neve áll a táblán, kétszer aláhúzva.",
            "defendSelf": "Tiltakozni az ön ellen emelt vád ellen (30 perc)",
            "endorseSelf": "Átadni magát az őröknek (30 perc)",
            "you": "ön", "unknown": "egy ismeretlen személy", "board": "Krétával felírt nevek", "action": "Nyilvános vádak megtekintése",
            "squareNote": "Rovarokból főzött pép szárad a névsor alatt. A Mélyzúgástól remegnek a szögek.",
            "intro": "A tömeg arcot akar. A Tanácsnak nincs bizonyítéka.",
            "event.myceliumCollapse": "A présnél összeomlott egy kivágott micéliumlap. Egy műszak ellátmány nélkül maradt, miközben felelőst kerestek.",
            "event.sabotage": "Valami megrongálódott {place} közelében. Az őrök szabotázst emlegetnek, de senki sem látta a tettest.",
            "target": "A táblára írt név: {name}.", "alternate": "A tömeg {name} nevét is suttogja.",
            "deadline": "Az írnok a(z) {day}. napon lezárja a listát. Addig a neveket letörlik és újraírják krétával, attól függően, ki kiabál hangosabban.",
            "examine": "Nyilvántartások átvizsgálása (45 perc)", "evidence": "A nyilvántartásban nincs közvetlen bizonyíték a megvádolt személy ellen.",
            "foundEvidence": "Hiányzik egy aláírás, az időpontok ellentmondanak egymásnak. Ennyi elég annak bizonyítására, hogy a vádat elkapkodták. Arról viszont, hogy ki tette, semmi.",
            "noEvidence": "Az őr becsukja a nyilvántartást. A fontos lapok eltűntek. Se ártatlanság, se bűn nem bizonyítható.",
            "defend": "Kiállni {name} mellett (30 perc)", "endorse": "Nyilvánosan megvádolni {name} személyét (30 perc)",
            "redirect": "Helyette {name} megnevezése (30 perc)", "silent": "Hallgatni, döntse el a tömeg (30 perc)",
            "choice.defend": "Kiáll a megvádolt mellett. Az írnok a nevét jegyzi fel, az indokait nem.",
            "choice.endorse": "A hangja csatlakozik a büntetést követelőkhöz. Az őrök helyet adnak önnek.",
            "choice.redirect": "Másik nevet mond. A tömeg kérdés nélkül arra fordul.",
            "choice.silent": "Összefonja a kezét. A Tanács beleegyezésnek veszi a hallgatást.",
            "redirected": "Újabb nevet dobtak a tömeg elé. Bizonyíték továbbra sincs.",
            "await": "A maga részéről ennyi. Most a város dönt egy név sorsáról.",
            "past": "Korábbi döntések", "pastLine": "{day}. nap — {name}: {result}", "none": "Jelenleg nincs nyilvános vád.",
            "result.punished": "Bizonyíték nélkül megbüntették", "result.marked": "Szabad, de megbélyegzett", "result.released": "Vád visszavonva",
            "verdict.punished": "Az írnokok aláírtak. Valaki elveszíti a műszakjait, ön pedig zsetonokat, ha ön a vádlott. Az ok továbbra sem ismert.",
            "verdict.marked": "Nincs írásos szankció, csak halkabban suttogott név és becsukódó ajtók.",
            "verdict.released": "Egy tekintélyesebb hang leállította a vádat. Senki sem kér bocsánatot.",
            "conversation.punished": "{name} önre néz. „A Tanács elvette a műszakjaimat. Akik a nevemet kiabálták, ugyanott étkeznek.”",
            "conversation.marked": "{name} elhallgat, amikor két járókelő közeledik. A nyilvántartás üres, a tekintetük nem.",
            "conversation.released": "{name} a kezét nézi. „A nevemet kihúzták. A fejükből nem.”",
            "rumour.accusation": "A {place} körüli kár után {name} nevét emlegetik. Nincs megbízható tanúvallomás.",
            "rumour.punished": "A Tanács megbüntette {name} személyét a {place} körüli kár után, nyilvános bizonyíték nélkül.",
            "rumour.marked": "A(z) {place} körüli ügy óta még mindig lehalkítják a hangjukat, ha szóba kerül: {name}. A Tanács nem ítélte el; a szomszédok igen.",
            "rumour.released": "Az írnokok visszavonták a vádat {name} ellen a {place} körüli ügyben."
        }
    };
    for (const lang of Object.keys(S)) {
        setup.translations[lang] = setup.translations[lang] || {};
        Object.entries(S[lang]).forEach(([key, value]) => { setup.translations[lang][`scapegoat.${key}`] = value; });
    }

}
