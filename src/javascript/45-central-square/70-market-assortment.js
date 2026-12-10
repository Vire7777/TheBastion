"use strict";
/* SOUPIR v0.2.110 — one existing market, two clearly separated counters.
 * Keep the catalogue as source of truth; there is no copied stock or wallet.
 */
(() => {
    const C = setup.CentralSquare;
    C.FOOD_MARKET_IDS_110 = Object.freeze(["foodRation", "rondePortion", "waterFlask", "mushroomBeerFlask", "cutSpiritFlask", "smokedMushroomRoll"]);
    C.marketStallForItem110 = item => {
        if (!item || !item.id) return null;
        return C.FOOD_MARKET_IDS_110.includes(item.id) ? "food" : "objects";
    };
    C.marketAssortment110 = kind => C.MARKET_ITEMS.filter(item => C.marketStallForItem110(item) === kind);
})();
