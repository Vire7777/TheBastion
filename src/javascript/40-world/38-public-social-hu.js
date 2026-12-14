"use strict";

/* Hungarian texts for 38-public-social.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const public244Texts={
      "hu": {
        "title": "Feszültség a negyedben",
        "quarrel": "A téren {actor} és {target} olyan hangosan veszekszik, hogy a járókelőknek ki kell kerülniük őket.\n\n– Hagynád, hogy egyetlen mondatot befejezzek?\n– Ha végre valami újat mondasz.\n\nEgy szomszéd figyelmezteti őket, hogy mások is szeretnének átjutni. Mindketten pontosan egyszerre felelik: „Egy perc!” A bámészkodók közül többen azt állítják, tudják, mi történt korábban, de mindenki másképp meséli. A két vitázót leginkább az bosszantja, hogy mások előtt mondanak nekik ellent.",
        "theftConfrontation": "Az átjáró közepén {actor} számon kér egy eltűnt élelmiszeradagot {target} személyén.\n\n– Ott voltál, amikor letettem.\n– Akkor is ott voltam, amikor kerested. Ettől még nem vagyok tolvaj.\n\nEgy kosarat cipelő asszony megtorpan.\n– Egy adag miatt álljátok el az egész utcát?\n– Azért, mert tudni akarom, hová lett!\n\nSenki nem mutat bizonyítékot. Te nem láttál lopást, ha egyáltalán történt. De már mindketten úgy beszélnek, mintha a tanúk előtti meghátrálás elviselhetetlen volna.",
        "rankChallenge": "{actor} megáll {target} előtt, olyan közel, hogy a másik kénytelen felnézni.\n\n– Úgy beszélsz velem, mintha mindig engedelmeskednem kellene. Muszáj ebből műsort csinálni?\n– És most te mit csinálsz?\n\nValaki felnevet a tömegben, aztán gyorsan elhallgat. A kihívó körülnéz, majd újra a másik felé fordul.\n\n– Csak azt kérem, beszélj velem másképp.\n– Akkor kérd másképp.\n\nMindenki vár. Egyikük sem akarja elsőként lehalkítani a hangját.",
        "watch": "Figyelni, beavatkozás nélkül",
        "sideA": "{name} mellé állni",
        "sideB": "{name} mellé állni",
        "mediate": "Megpróbálni lecsillapítani őket",
        "leave": "Továbbmenni",
        "departed": "Mire odaérsz, a vita véget ért. Továbbmész.",
        "result": {
          "watch": "Néhány lépésre megállsz. Valaki halkan megkérdezi, kinek az oldalán állsz. Azt mondod, csak figyelsz. Vállat von, és tovább hallgatózik. A vita nélküled folytatódik.",
          "sideA": "Mindenki előtt állást foglalsz. Akit támogatsz, azonnal újra előadja az érveit, csak hangosabban. A másik rád förmed: „Most már ketten vagytok. Ez mit bizonyít?” Szereztél egy szövetségest a vitában, és magadra haragítottad a másikat.",
          "sideB": "A másik félnek adsz igazat. Megköszönni sincs ideje, mert máris számon kérik rajtad, miért avatkozol bele. Most hárman beszélnek egyszerre, és egyikük sem figyel a másik kettőre.",
          "mediate": "Megpróbálod rávenni őket, hogy egymás után beszéljenek. Úgy néznek rád, mintha még több munkát osztottál volna rájuk. Kérdés, meghallgatnak-e.",
          "mediationAccepted": "Eléred, hogy felváltva beszéljenek. A harmadik váltásnál az egyik végre elismeri, hogy félrehallott egy mondatot. A másik nem csap le rá gúnyolódva; ez szinte még meglepőbb. Megegyezés nélkül válnak el, de legalább nem kiabálnak tovább a járókelők előtt.",
          "mediationRejected": "– Te egyáltalán ott voltál? – kérdezi az egyik.\n– Hagyd – feleli a másik. – Ő sem tud semmit.\n\nMég egyszer próbálkozol. Félretolnak, és folytatják a veszekedést, immár egy újabb sérelemmel: a te beavatkozásoddal.",
          "leave": "Továbbmész. Mögötted valaki azt kéri, engedjék át a kosarával. A vitázók még a válasz kedvéért sem hagyják abba."
        }
      }
    };
    for (const [lang, group] of Object.entries(public244Texts)) {
        for (const [key,value] of Object.entries(group)) {
            if (key==="result") for(const [suffix,line] of Object.entries(value))
                setup.translations[lang][`story244.public.result.${suffix}`]=line;
            else setup.translations[lang][`story244.public.${key==='quarrel'||key==='theftConfrontation'||key==='rankChallenge'?'scene.':''}${key}`]=value;
        }
    }

}
