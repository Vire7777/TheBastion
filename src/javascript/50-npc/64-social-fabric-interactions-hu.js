"use strict";

/* Hungarian texts for 64-social-fabric-interactions.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const words={
        hu:{offer:"Felajánlani, hogy beszélsz {other} személlyel",mediate:"Közvetítést ajánlani (Meggyőzés)",
            inspect:"Megvizsgálni az ételmaradékot (Orvoslás, Tartósítás, Megfigyelés)",
            search:"Megkeresni az eltűnt tárgyat (Megfigyelés, Következtetés)",
            objectFound:"„Ó. Itt van, a kupac holmi mögött. Senki sem vette el. Én meg vádaskodtam... Na jó. Bocsánatot kell kérnem.”",
            objectUncertain:"Együtt keresgéltek, de semmi sem utal rá, hová tűnt a tárgy.",
            unavailable:"„Ehhez már túl késő.”",
            offerAccepted:"„Ha beszélni akarsz vele, tedd meg. De ne forgasd ki, amit mondtam.”",
            offerRefused:"„Nem. Kösz, de nem. Az én ügyem, majd elintézem magam.”",
            success:"„Rendben. Megpróbálok beszélni vele. Attól még nem felejtettem el mindent.”",
            failure:"„Ki kért, hogy beleüsd az orrod? Senki. És a másik még személyesen sem mert idejönni! Na, kifelé.”",
            foodSpoiled:"Nem szabotázs: a maradék egyszerűen megromlott. Rosszul tárolták. Az étel romlott volt.",
            foodInconclusive:"A tünetek megvannak, de az okukat nem sikerül kideríteni. A maradékból semmi biztos nem derül ki."}
    };
    for(const [lang,values] of Object.entries(words))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
}

{
    const waterCopy={
        hu:{waterAsk:"Érdeklődni az egészségéről és a környékről",
            waterSymptoms:"„Napok óta fáj a hasam. A szomszédoknak is, a fél folyosónak. Nem tudom, honnan jön ez.”",
            waterInspect:"Megvizsgálni a kerületi szűrőt (Megfigyelés, Orvoslás, Következtetés)",
            waterRepair:"Megpróbálni megjavítani a szűrőt (Mechanika, Kézművesség)",
            waterIdentified:"A szűrőháló eldugult, a víz egy mocskos vezetéken kerüli meg a szűrőt. Valószínűleg innen erednek a betegségek. Meg kell javítani.",
            waterUnknown:"Végigkövetitek a csöveket, de nem találjátok, mi betegíti meg az embereket.",
            waterFixed:"Visszaillesztitek a hálót, és a víz újra a szűrőn át folyik. A betegeknek még idő kell, hogy felépüljenek.",
            waterFailed:"A szűrő nem enged. Ma nem sikerül biztonságossá tennetek a vizet."}
    };
    for(const [lang,values] of Object.entries(waterCopy))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
}

{
    const waterExtendedCopy={
        hu:{waterInspectTank:"Megvizsgálni a környék víztárolóját (Megfigyelés, Orvoslás, Következtetés)",
            waterCleanTank:"Megtisztítani a szennyezett víztárolót (Mechanika, Kézművesség)",
            waterIsolate:"Ideiglenesen elzárni a gyanús vízvezetéket (Mechanika, Meggyőzés)",
            waterRecovery:"Megkérdezni, hogyan épül fel a korábbi betegségéből",
            waterTankIdentified:"A szűrő rendben működik. A víztárolóval van baj: az alján lerakódás keletkezett, és az szennyezi a vizet. Valószínűleg ez okozza a betegségeket. Meg kell tisztítani.",
            waterWrongSite:"Minden oldalról átnézitek a berendezést: itt nincs semmi hiba. Lehet, hogy a betegség máshonnan ered.",
            waterIsolated:"Eléritek, hogy a javításig elzárják a gyanús vezetéket. Több embert már nem betegít meg, de a hiba attól még megvan.",
            waterIsolationFailed:"Ma senki sem hajlandó elzárni azt a vezetéket. A gyanús víz tovább folyik.",
            waterTankCleaned:"Fenékig kisúroljátok a víztárolót. A vize már nem betegít meg senkit, de akik már betegek, azoknak még fel kell épülniük.",
            waterTankCleanFailed:"A víztároló túlságosan elszennyeződött, ma nem bírtok vele. Az emberek továbbra is abból merítenek.",
            waterRecoveryThanks:"„Végre megállok a lábamon. És tudom, hogy neked is közöd van ahhoz, hogy újra iható a víz. Köszönöm. Tényleg.”",
            waterRecoveryNeutral:"„Végre megállok a lábamon. Valaki biztos megjavított valamit a vízzel, nem tudom, mit. Mindenesetre jobban vagyok.”"}
    };
    for(const [lang,values] of Object.entries(waterExtendedCopy))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
}

{
    const foodCopy={
        hu:{"npc.autonomy.account.suspectedFood.actor":"„Rosszul lettem az étel után. {target} foglalkozott vele. Tudom, hogy ez semmit sem bizonyít. Mégsem tudom nem összekapcsolni a kettőt.”",
            "npc.autonomy.account.suspectedFood.target":"„{actor} rosszul van, és az ételre gyanakszik. Vagyis rám. Nem tettem semmit a táljába. Jó lenne utánanézni, mielőtt így néznek rám.”",
            "npc.autonomy.rumour.suspectedFood":"{actor} megbetegedett egy étkezés után, és {target} személyre gyanakszik. Egyelőre senki sem vizsgálta meg a maradékot."}
    };
    for(const [lang,values] of Object.entries(foodCopy))
        Object.assign(setup.translations[lang],values);
}
