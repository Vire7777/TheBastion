"use strict";

/* Hungarian texts for 13-meetings-translations.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const meetingCopy = {
        hu: {
            "task.investigation.title": "Folyamatban lévő nyomozás",
            "task.investigation.description": "Elkezdted vizsgálni ezt az ügyet: {name}. Az aktát még nem zárták le; a Tanács nyomozóirodájában folytathatod a kutatást, vagy leadhatod a jelentésedet.",
            "chronicle.investigation.closed.title": "Jelentés leadva a Tanácsnál",
            "chronicle.investigation.advancedFiled.text": "Leadott következtetés: {name}. Az iroda {pay} zsetont fizetett. Hogy a jelentés min változtatott, az később derül ki. Vagy soha.",
            "task.meeting.fightClub.title": "A titkos verekedőklub következő estéje",
            "task.meeting.fightClub.description": "Már ismered a kaszárnya titkos verekedőkörét. A következő összejövetel {date} napján lesz, 21:00 és 22:00 között lehet belépni a gyakorlóterembe. A részvétel önkéntes.",
            "task.meeting.insectPit.title": "A rovarverem következő küzdelmei",
            "task.meeting.insectPit.description": "Már ismered a tenyésztőcsarnok alatti titkos vermet. A következő összejövetel {date} napján lesz, 18:00 és hajnali 02:00 között. Nézheted a küzdelmeket vagy fogadhatsz; senki sem vár rád külön.",
            "insect.pit.closedScheduled": "Ma este nem rendeznek rovarviadalt. A következő alkalom: {meeting} (18:00–02:00).",
            "insect.pit.finishedTonight": "Számodra mára véget értek a küzdelmek. A következő alkalom: {meeting}.",
            "chronicle.fightClub.invitation.title": "Meghívás a kaszárnya alatti körbe",
            "chronicle.fightClub.invitation.text": "Elfogadtad a meghívást a kaszárnya titkos verekedőklubjába. A következő összejövetelt {date} napjára, este 22:00 órára hirdették meg.",
            "chronicle.expedition.enrolled.title": "Hely egy expedícióban",
            "chronicle.expedition.enrolled.text": "Jelentkeztél erre az expedícióra: {name}. Az indulást {date} napjára, {time} órára tűzték ki; az Expedíciós Udvarban kell megjelenned.",
            "chronicle.expedition.returned.title": "Visszatérés az expedícióról",
            "chronicle.expedition.returned.text": "Visszatértél erről az expedícióról: {name}. A nyilvántartásban ez áll: {outcome}. Rövid sor egy egész kinti úthoz.",
            "chronicle.expedition.missed.title": "Elszalasztott indulás",
            "chronicle.expedition.missed.text": "Nélküled indult el: {name}. A neved szerepelt az indulási nyilvántartásban; valaki áthúzta, jó erősen.",
            "chronicle.romance.date.title": "Megbeszélt találkozó",
            "chronicle.romance.date.text": "{name} és te megbeszéltétek, hogy találkoztok. Helyszín: {place}. Időpont: {date}, {time}.",
            "chronicle.romance.completed.title": "Emlékezetes találkozó",
            "chronicle.romance.completed.text": "Megtörtént a találkozó: {name}. Ezúttal már nem csupán egy várt időpont a feljegyzéseidben.",
            "chronicle.romance.missed.title": "Elmulasztott találkozó",
            "chronicle.romance.missed.text": "Nem találkoztál a megbeszéltek szerint vele: {name}. Az időpont fel van írva, de a találkozó elmaradt."
        }
    };
    for (const [lang, copy] of Object.entries(meetingCopy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        Object.assign(setup.translations[lang], copy);
    }

}
