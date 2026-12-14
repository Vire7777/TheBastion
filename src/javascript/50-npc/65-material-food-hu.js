"use strict";

/* Hungarian texts for 65-material-food.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const translations={
        hu:{batchAsk:"R\u00e1k\u00e9rdezni a gyomorpanaszokra",batchSymptoms:"„Többen rosszul lettünk ugyanazután az étkezés után. Talán az étel. Vagy valami más, nem tudom.”",batchRecovery:"Megkérdezni, elmúltak-e a gyomorpanaszai",batchRecovered:"\u201eV\u00e9gre rendbe j\u00f6ttem, de m\u00e9g mindig nem tudom, mi volt a baj azzal az \u00e9tellel.\u201d",batchStorage:"Megvizsg\u00e1lni az adagok t\u00e1rol\u00e1s\u00e1t (Tart\u00f3s\u00edt\u00e1s, Megfigyel\u00e9s)",batchKitchen:"Megvizsg\u00e1lni az \u00e9tel elk\u00e9sz\u00edt\u00e9s\u00e9t (Orvosl\u00e1s, K\u00f6vetkeztet\u00e9s)",batchQuarantine:"K\u00e9rni a gyan\u00fas adagok elk\u00fcl\u00f6n\u00edt\u00e9s\u00e9t (Meggy\u0151z\u00e9s, Utcaismeret)",batchWithdraw:"Kivonni a vesz\u00e9lyes adagokat (Tart\u00f3s\u00edt\u00e1s, K\u00e9zm\u0171vess\u00e9g)",batchStorageFound:"Ezeket az adagokat rosszul tárolták: már a szaguk elárulja, és a penész szabad szemmel is látszik.",batchKitchenFound:"A tárolással nem volt baj. A munkalapok viszont mocskosak. Ez a tétel veszélyes.",batchInconclusive:"Ezen a ponton semmi sem magyarázza a gyomorpanaszokat.",batchIsolated:"A gyanús adagok a raktár hátsó részébe kerülnek, külön. Senki sem eszik belőlük, amíg ki nem derül, mi a helyzet.",batchIsolationFailed:"A konyhai dolgozók vállat vonnak: bizonyíték nélkül a tétel marad, ahol van. Legalábbis ma.",batchRemoved:"A romlott adagokat kivonják és kidobják. A betegeknek még kell egy kis idő a felépüléshez.",batchRemovalFailed:"Ma nem sikerül kivonatni ezeket az adagokat. Továbbra is kiosztják őket."}
    };
    for(const [lang,items] of Object.entries(translations))for(const [k,value] of Object.entries(items))
        setup.translations[lang][`social021.${k}`]=value;
}
