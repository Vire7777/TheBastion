"use strict";

/* Hungarian texts for 74-adult-relationship-copy.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

(() => {
    const copy={
        hu:{
            "ask":"Hogy vagy mostanában?",
            "taken.heard":"Egy lakó vallomása arról, hogy valakit elvittek az Égetők",
            "rift.heard":"Egy lakó vallomása egy megromlott kapcsolatról",
            "taken.first.missing":"„Amikor kimondták {other} nevét, még egy pillanatig vártam. Mintha valaki kijavíthatná őket. Ostobaság, tudom.”",
            "taken.first.relieved":"„{other}. Őt vitték el az Égetők. És megkönnyebbültem. Igen. Lehet jobban lenni valaki nélkül, és közben félni attól, mit árul ez el rólunk.”",
            "taken.first.conflicted":"„{other}... Amikor az Égetők kimondták ezt a nevet, két teljesen ellentétes dolog jutott eszembe. Nem tudok mit kezdeni velük.”",
            "taken.first.unfinished":"„Még beszélni akartam {other} nevű lakóval. Nem is feltétlenül békülni. Csak a szemébe mondani, amit gondolok. Most már késő.”",
            "taken.first.distant":"„{other} már nincs itt, elvitték. Ismertük egymást, igen. Nem fogok nagy történetet kitalálni, csak hogy jobb színben tűnjek fel.”",
            "taken.later.missing":"„Ha belépek valahová, még mindig keresem a szememmel, hátha ott van {other}. Pedig tudom, hogy nem találom ott. A test néha lassabb, mint a fej.”",
            "taken.later.relieved":"„Van, hogy könnyebben veszek levegőt, mióta elvitték {other} nevű lakót. Szégyellem kimondani. De most kimondtam.”",
            "taken.later.conflicted":"„Tegnap eszembe jutott valami {other} kapcsán, és elnevettem magam. Aztán azon gondolkodtam, szabad-e. Nem jutottam sokra.”",
            "taken.later.unfinished":"„Fejben újra meg újra elmondom, mit szerettem volna mondani {other} nevű lakónak. Ott mindig megtalálom a jó szavakat. Persze.”",
            "taken.later.distant":"„Azt kérdezik, hiányzik-e {other}. Nem tudom, mit mondjak. Nem kell gyászt színlelnem ahhoz, hogy tisztességes legyek, igaz?”",
            "taken.final.missing":"„Már nem számítok arra, hogy minden sarkon meglátom {other} nevű lakót. Na jó, nem mindig. Egyre ritkábban.”",
            "taken.final.relieved":"„Még mindig nem fáj úgy, ahogy mások várnák. {other} már nincs itt, az Égetők elvitték, tudom. Azt is tudom, mibe került nekem ez a kapcsolat.”",
            "taken.final.conflicted":"„Még mindig haragszom {other} nevű lakóra. És közben azt kívánom, bár itt állna előttem. Úgy látszik, ez a kettő megfér együtt.”",
            "taken.final.unfinished":"„Volt egy kész válaszom {other} számára. Egész jó, ráadásul. Azt hiszem, már megtartom magamnak.”",
            "taken.final.distant":"„{other} a napjaim része volt. Most ott egy üres hely. Gyász? Nem feltétlenül. Csak egy üres hely.”",
            "rift.first.missing":"„{other} és én eltávolodtunk egymástól. Butaság, de még mindig érdekel, mit gondol rólam {other}.”",
            "rift.first.relieved":"„{other} és én már nem értünk szót. Legalább nem kell hazafelé újabb vitára készülnöm. Ennyi haszna van.”",
            "rift.first.conflicted":"„{other} az őrületbe kerget. És a vitánk után elsőnek neki akartam elmesélni, mi történt. Ezt magyarázd meg.”",
            "rift.first.unfinished":"„Másképp kellett volna fogalmaznom {other} előtt. Vagy nem. Látod? Még mindig fejben írom a beszédemet.”",
            "rift.first.distant":"„{other} és én nem értünk egyet. Előfordul. Nem csinálok belőle világvégét.”",
            "rift.later.missing":"„Beszélhetnék újra {other} nevű lakóval. Tudom. Talán ezért találok mindig valami kifogást.”",
            "rift.later.relieved":"„Azt hittem, megbánom, hogy távolságot tartok {other} nevű lakótól. Egyelőre jobban alszom. Majd kiderül.”",
            "rift.later.conflicted":"„Összefutottam {other} nevű lakóval, és majdnem elmosolyodtam. Aztán eszembe jutott a vitánk. Ennyi gondolat egy mosolyért!”",
            "rift.later.unfinished":"„Szerintem {other} bocsánatkérésre vár. Lehet, hogy én is. Így aztán sokáig várhatunk.”",
            "rift.later.distant":"„{other} és én éljük a saját életünket. Ha egyszer újra normálisan beszélünk, jó. Ha nem... munka mindig akad.”"
        }
    };
    for(const [lang,dict] of Object.entries(copy)){
        const translations=setup.translations[lang];
        for(const [key,text] of Object.entries(dict))translations[`adult049.${key}`]=text.trim();
    }
})();
