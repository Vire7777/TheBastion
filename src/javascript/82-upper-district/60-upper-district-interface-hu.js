"use strict";

/* Hungarian texts for 60-upper-district-interface.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

for (const [lang,copy] of Object.entries({
    hu:{"upper135.needTokens":"Nincs elég zsetonod.","upper135.drinkOnce":"Ma már ittál itt egy italt."}
})) Object.assign(setup.translations[lang],copy);

for (const [lang,copy] of Object.entries({
    hu:{
        "upper.gaming.feeling.label":"A megérzésed:",
        "upper.gaming.feeling.bad":"ebből baj lesz",
        "upper.gaming.feeling.anotherTime":"talán jobb lenne kihagyni ezt a kört",
        "upper.gaming.feeling.rebound":"még megfordíthatod a szerencsédet",
        "upper.gaming.feeling.lucky":"talán most melléd áll a szerencse",
        "upper.gaming.feeling.sure":"most biztosan nyerni fogsz!",
        "upper.gaming.feeling.random.blur":"fogalmad sincs, mi fog történni",
        "upper.gaming.feeling.random.swing":"egy pillanat alatt minden megfordulhat",
        "upper.gaming.feeling.random.coin":"minek ennyit töprengeni? Próbáld meg",
        "upper.gaming.feeling.random.dust":"semmi sem árulja el előre",
        "upper.gaming.feeling.random.shrug":"egy leheleten múlhat"
    }
})) Object.assign(setup.translations[lang],copy);
