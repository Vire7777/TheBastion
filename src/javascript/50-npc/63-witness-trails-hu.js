"use strict";

/* Hungarian texts for 63-witness-trails.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const copy = {
        hu: {
            ask: "Megkérdezni, hol lehet megtalálni a másik felet, hogy az ő változatát is hallani lehessen",
            unavailable: "„Ezt nem tudom megmondani.”",
            "place.guarded": "„Régebben {place} környékén találkoztunk. Ennél többet nem tudok. Nem biztos, hogy most is ott lesz.”",
            "place.brusque": "„Próbáld {place} környékén. Ott dolgoztunk együtt. A többit intézd magad, nem tartom számon, merre jár.”",
            "place.warm": "„{place} környékén szoktunk találkozni. Nézz be oda, nem kerül semmibe. Azt viszont nem ígérem, hogy összefutsz vele.”",
            "place.measured": "„Akkoriban {place} környékén futottunk össze. Ez egy nyom. Nem ígérem, hogy ma bárkit is ott találsz.”",
            "encounter.guarded": "„Ha mások történeteit keresed, tudni szeretném, miért.”",
            "encounter.brusque": "„Kérdezni akarsz? Akkor kérdezz.”",
            "encounter.warm": "„Szeretnéd megérteni, mi történt? Meghallgatlak.”",
            "encounter.measured": "„Ugyanarra a napra többféleképpen is emlékezhetünk.”",
                        "voice.ordinary.guarded": "„Elvégeztük a munkát. Nem tudom, mit vársz még a történettől.”",
            "voice.ordinary.brusque": "„Igen, kész lett. Most már foglalkozhatnánk valami mással.”",
            "voice.ordinary.warm": "„Együtt dolgoztunk. Fárasztó volt, de segítettünk egymásnak.”",
            "voice.ordinary.measured": "„Elvégeztük a feladatot. Semmi rendkívüli, de rendben ment.”",
            "voice.guarded": "„Nem szívesen beszélek erről.”",
            "voice.brusque": "„Rövid leszek.”",
            "voice.warm": "„Nem könnyű elmondani, de megpróbálom.”",
            "voice.measured": "„Így emlékszem rá.”"
        }
    };
    for (const [lang, strings] of Object.entries(copy))
        for (const [key, value] of Object.entries(strings))
            setup.translations[lang][`witness020.${key}`] = value;
}
