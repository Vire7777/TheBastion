"use strict";

/* Hungarian texts for 31-story-objects.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const story243Texts = {
        hu: {
            "story243.plush.item":"R\u00e9gi pl\u00fcssfigura", "story243.plush.found":"A pr\u00e9s tiszt\u00edt\u00e1sa k\u00f6zben egy r\u00e9gi pl\u00fcssfigur\u00e1t tal\u00e1lsz a rudak k\u00f6z\u00f6tt. A t\u00e1sk\u00e1dba teszed.",
            "story243.plush.left":"A pr\u00e9s alatt egy pl\u00fcssfigura szorult be. Nincs hely a t\u00e1sk\u00e1dban, ez\u00e9rt otthagyod.",
            "story243.plush.groundTitle":"\u00c9szrevett t\u00e1rgy a kov\u00e1csm\u0171helyben", "story243.plush.take":"Felvenni a pl\u00fcssfigur\u00e1t",
            "story243.plush.inspect":"Megvizsg\u00e1lni", "story243.plush.open":"Felbontani egy varr\u00e1st", "story243.plush.discard":"Otthagyni", "story243.plush.burn":"T\u0171zbe dobni",
            "story243.plush.inventoryMessage":"{text}", "story243.plush.inspected":"Egy keresztn\u00e9v van r\u00e1h\u00edmezve: {name}. Az egyik varr\u00e1s gyan\u00fasan vastag.",
            "story243.plush.opened":"A varr\u00e1s alatt {amount} elrejtett zsetont tal\u00e1lsz.",
            "story243.plush.rumour":"Azt beszélik, hogy {mother} a lánya elveszett plüssállatát keresi. Már a fél műhelynegyedet felforgatta.",
            "story243.plush.rumourVague":"Egy asszony a r\u00e9gi j\u00e1t\u00e9kot keresi az als\u00f3negyedben. Nem tudni, mi\u00e9rt fontos neki.",
            "story243.plush.ask":"Megk\u00e9rdezni, hogy megy otthon", "story243.plush.askKnown":"R\u00e1k\u00e9rdezni az elveszett j\u00e1t\u00e9kra", "story243.plush.give":"Visszaadni a pl\u00fcssfigur\u00e1t",
            "story243.plush.talkGuarded":"\u201eEz a mi dolgunk. Ne avatkozz bele.\u201d",
            "story243.plush.talkChild":"„Volt egy plüssöm. Elvesztettem, azt hiszem, a műhelyeknél. Anya nagyon kiabált. Nem akarok nélküle hazamenni.”",
            "story243.plush.talkMother":"\u201eA l\u00e1nyom megint elvesztett valamit. Alig maradt p\u00e9nz\u00fcnk. R\u00e1kiab\u00e1ltam. Mit v\u00e1rsz t\u0151lem? M\u00e1r a szomsz\u00e9dok is hallott\u00e1k a veszeked\u00e9st.\u201d",
            "story243.plush.talkMotherPrivate":"\u201eP\u00e9nzt varrtam a j\u00e1t\u00e9k\u00e1ba. Elvesztette. Elvesztettem a t\u00fcrelmem, \u00e9s rajta t\u00f6lt\u00f6ttem ki a d\u00fch\u00f6met. Nem tudom, mib\u0151l fizetek. Ne mondd el m\u00e1snak.\u201d",
            "story243.plush.returnedWithMoney":"A plüss és a megtakarítás hazakerül. Az anya kétszer is megszámolja a zsetonokat, mielőtt megköszönné.",
            "story243.plush.returnedWithoutMoney":"A plüss visszakerül. A gyerek magához szorítja. Az anyja végighúzza az ujját a varraton, ahol a zsetonok voltak, és nem szól semmit.",
            "story243.plush.talkUnavailable":"Ezt a t\u00e1rgyat m\u00e1r nem adhatod vissza.", "story243.plush.buyBack":"Visszav\u00e1s\u00e1rolni ({price} zseton)",
            "story243.plush.afterReturn": "A kislány visszakapta a plüssét, és nem engedi el. Az anyja szó nélkül nézi, mintha nem tudná, hol kezdje.",
            "story243.plush.afterReturnNoMoney": "A játék visszakerült, de a megtakarítás nem. A harag megmaradt.",
        }
    };
    for (const [language, table] of Object.entries(story243Texts)) Object.assign(setup.translations[language], table);
}

{
    const plushMotherPause008={
     hu:["„Már beszéltünk arról a játékról. Ma inkább ne.”","„Nincs új hír a plüssállatról. Hadd dolgozzak.”","„Valahányszor találkozunk, mindig ez a plüssállat. Nincs már hozzá erőm.”"]
    };
    for (const [lang,lines] of Object.entries(plushMotherPause008))
        lines.forEach((line,i)=>setup.translations[lang][`story243.plush.motherPause.${i}`]=line);
}

{
    const plushAbsence204 = {
        hu: {
            childTaken: "„Elvitték a lányomat: {name}. Előző nap még kiabáltam vele a plüssállat miatt. Egy plüssállat miatt.”",
            childTakenWithToy: "„{name} már megtalálta a plüssjátékát, amikor az Égetők elvitték. Azóta nem tudom, hol van.”",
            childTakenToyReturned: "„A plüssjáték hazakerült, de {name} nem. Ránézni sem bírok.”",
            returnedAfterLoss: "Visszaadod a plüssjátékot az édesanyjának. A kislány már nincs itt, hogy átvegye."
        }
    };
    Object.entries(plushAbsence204).forEach(([lang, values]) =>
        Object.entries(values).forEach(([key, value]) => {
            setup.translations[lang][`story243.plush.${key}`] = value.trim();
        }));
}
