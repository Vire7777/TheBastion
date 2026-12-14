"use strict";

/* Hungarian texts for 68-biographical-crossroads.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const lines={
        hu:{
            ask:"Megkérdezni, mi változott az életében",
            lossCompany:["„Amikor az Égetők elvitték az egyik hozzátartozómat, {other} mellettem volt. Ettől senki sem jön vissza. De az esték rövidebbek.”",
                "„Az Égetők elvitték {other} egyik közeli hozzátartozóját. Esténként többnyire együtt ültünk, {other} és én. Nem sokat beszéltünk. Nem is kellett.”"],
            lossDistance:["„Mióta az Égetők elvitték az egyik hozzátartozómat, nem találkozom {other} személlyel. Már előtte is döcögött köztünk. Most nincs erőm hozzá.”",
                "„Az Égetők elvitték {other} egyik szerettét. Nem tudtam, mit mondjak, hát nem mondtam semmit. Azóta kerüljük egymást.”"],
            illnessProvision:["„Amikor beteg voltam, {other} hozott nekem egy adagot. Nem lettem tőle egyik napról a másikra jobban, de legalább meleget ettem.”",
                "„{other} betegsége alatt vittem neki egy adagot. Egy adag nem gyógyít meg senkit. De legalább nem süllyed lejjebb az ember.”"],
            illnessVisit:["„Amikor beteg voltam, {other} benézett, hogy vagyok. Nem sokáig. De minden nap.”",
                "„{other} betegsége alatt be-benéztem hozzá. Mást nem tudtam adni, se gyógyszert, se ígéretet.”"],
            arrivalParcel:["„Az első estémen {other} a kezembe nyomott egy adagot. Senkit sem ismertem. Ezt nem felejti el az ember.”",
                "„{other} első napjaiban megosztottam vele egy adagot. Nem nagy dolog. De aki most érkezett, annak egy adag olyan, mint egy köszönés.”"],
            arrivalWelcome:["„Amikor megérkeztem, {other} megszólított, nem fordította el a tekintetét.”",
                "„Az első napokban szóba elegyedtem {other} személlyel. Az újakat itt sokan megnézik, de kevesen szólnak hozzájuk.”"],
            recoveryVisit:["„Az elvonásom legrosszabb napjain {other} benézett, hogy bírom-e még. Nem gyógyszer, de segít kitartani.”",
                "„{other} elvonása alatt be-benéztem. Meghallgattam. Mást nem tehettem, és ezt {other} is tudta.”"],
            wageSolidarity:["„Amikor levontak a béremből, {other} szó nélkül végighallgatta a dühöngésemet. A zsetonok persze nem kerültek elő.”",
                "„Amikor {other} béréből levontak, meghallgattam. Mást nem nagyon tehettem. A meghallgatás nem tölti meg az erszényt.”"],
            wageDistance:["„Levontak a béremből. Azóta kerülöm {other} társaságát. Már előtte sem volt jó a viszonyunk, és ez nem segített.”",
                "„{other} bérével gond volt a munkahelyen. Már addig sem beszéltünk sokat, azóta egyáltalán nem.”"],
            stayedClose:["„{other} és én még mindig találkozunk. Nincs minden elrendezve köztünk, de nem fordítottunk hátat egymásnak.”",
                "„Azután a nap után {other} és én tovább találkoztunk. Nem oldott meg mindent, de valami.”"],
            driftedApart:["„{other} és én alig találkozunk már. A régi nézeteltérések megvannak, csak nem beszélünk róluk.”",
                "„{other} és én egyre kevesebbet beszélünk. Maradtak elintézetlen dolgok, és egyikünk sem lép elsőként.”"]}
    };
    for(const [language,group] of Object.entries(lines)){
        setup.translations[language]["social021.bio039.ask"]=group.ask;
        for(const [kind,texts] of Object.entries(group)){
            if(kind==="ask")continue;
            setup.translations[language][`social021.bio039.${kind}.subject`]=texts[0].trim();
            setup.translations[language][`social021.bio039.${kind}.ally`]=texts[1].trim();
        }
    }

}
