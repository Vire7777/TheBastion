"use strict";

/* Hungarian texts for 57c-story-bridge.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const sb247Copy = {
        hu: {
            "bastion.gossip": "Mostanában ezt is beszélik:",
            "plush.search": "Nem talált véletlenül egy régi plüssállatot? A lányom elvesztette, és még mindig keressük.",
            "plush.quarrel": "A lányom mindent elveszít, amit rábíznak. Elvesztettem a türelmem, és ez egyikünknek sem segített.",
            "plush.moneyNeed": "Alig maradt zsetonom. Ha tudna kölcsönadni valamennyit, nem felejteném el.",
            "plush.care": "Ismeri {helper} nevű lakót? Segített, amikor alig álltam a lábamon. Ezt nem felejtem el.",
            "plush.child": "Elvesztettem a plüssömet. Anya mérges. Nem merek nélküle hazamenni.",
            "plush.ad": "ELVESZETT TÁRGY — {mother} a lánya régi plüssállatát keresi. Kéri a megtalálót, hogy juttassa vissza."
        }
    };
    for (const [lang, copies] of Object.entries(sb247Copy))
        for (const [key, value] of Object.entries(copies))
            setup.translations[lang][`story247.${key}`] = value;
}

for (const [lang, texts] of Object.entries({
    hu: {
        "gossip.1":"Valaki ezt mesélte:", "gossip.2":"Én nem voltam ott. Ezt hallottam:", "gossip.3":"Nem tudom, igaz-e. Ezt mesélik:", "gossip.4":"A szomszédok még mindig erről beszélnek:",
        "bastion.quiet.0":"„Leginkább azt hallom, ahogy az emberek az adagjaikat számolják. Nincs más hírem.”",
        "bastion.quiet.1":"„A műhelyek dolgoznak, az őrök járőröznek. Többet nem nagyon hallottam.”",
        "bastion.quiet.2":"„Kérdezzen valakit a piacon. Nekem sok a munkám.”",
        "bastion.quiet.3":"„Nehéz eldönteni, mi igaz. Ma nincs biztos hírem.”",
        "wellbeing.0":"„Voltak jobb napjaim. De még itt vagyok.”",
        "wellbeing.1":"„Kissé fáradt vagyok. Egyelőre ennyit mondanék.”",
        "wellbeing.2":"„Attól függ, melyik órában kérdezi. Holnap másképp lehet.”",
        "wellbeing.3":"„Tartom magam. Talán beszélünk még.”"
    }
})) for (const [key,value] of Object.entries(texts)) setup.translations[lang][`story248.${key}`]=value;
