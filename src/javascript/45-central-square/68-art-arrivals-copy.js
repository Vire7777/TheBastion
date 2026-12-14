"use strict";
/* Local language for actual expedition supplies and artistic insight. */
(() => {
    const copy = {
        en: {
            "find.title":"Recovered curiosity: {item}",
            "yard.intro":"Expedition crews leave here what they managed to bring back from the ruins. Some days the sorting tables are empty; no one knows when the next load will arrive.",
            "yard.arrival":"A search crew has returned with cargo. What the workshops did not use is now for sale.",
            "yard.insight":"A detail catches your eye: a collector might value this piece.",
            "yard.soldOut":"No scraps left for sale. Another search crew must bring some back.",
            "relic.insight":"Beneath the wear, you notice something finely made. Someone might pay more than the asking price.",
            "relic.arrival":"New curiosities have arrived with the returning search teams.",
            "report.cargo":"The crew brought back {scraps} fragments and {relics} curiosities for the yard stalls."
        }
    };
    for (const [lang, entries] of Object.entries(copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[lang][`art108.${key}`] = value;
    }
})();

/* v0.2.123 — Artist perception, fifteen-minute rummaging and modest supplies. */
(() => {
    const messages = {
        en: {
            "insight.tooltip":"Your artistic eye or Appraisal skill reveals an overlooked value.",
            "scavenge.title":"Rummage through discarded parts",
            "scavenge.warehouses.description":"Among discarded crates and filthy packing, a few pieces might still be useful. The warehouse's own stock stays under the storekeeper's eye.",
            "scavenge.forge.description":"Beneath the benches and beside the scrap bins, soot-black metal sometimes hides something worth keeping.",
            "scavenge.presses.description":"Around the presses, stained cloth and broken fittings conceal small cast-off pieces.",
            "scavenge.yard.title":"Rummage through expedition discards",
            "scavenge.yard.description":"Beside the unloading platforms, broken mechanisms and forgotten devices lie among the dust. With patience you might recover a rare piece, without touching merchandise reserved for sale.",
            "scavenge.search":"Rummage (15 min)",
            "scavenge.rules":"No daily search limit, as long as the site is open and you have room in your bag.",
            "scavenge.blocked.hours":"Searches can start from {open} to {last} (last start). The site is closed or there is not enough time left for a 15-minute search.",
            "scavenge.blocked.place":"You must be in this district to search.",
            "scavenge.found":"Beneath the filth you recover: {item}.",
            "scavenge.none":"Fifteen minutes of dirt and dust, with nothing usable to show for it.",
            "shop.title":"Small reclaimed art parts",
            "shop.description":"A few common offcuts set aside for sale. Complex apparatus and collectors' objects do not appear here.",
            "shop.offer":"{price} tokens · {count} available",
            "shop.buy":"Buy (15 min)",
            "shop.empty":"No fragments left today. The counter will sort more tomorrow."
        }
    };
    for (const [language, entries] of Object.entries(messages)) {
        setup.translations[language] = setup.translations[language] || {};
        for (const [key, value] of Object.entries(entries)) setup.translations[language][`art123.${key}`] = value;
    }
})();
