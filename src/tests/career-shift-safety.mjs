/* A testable implementation shared by the career audit and its regression
 * suite. The real game actions decide whether supplies can be bought on
 * credit; the bot never grants free food/water. */
export function useSupplies(setup) {
    let guard = 0;
    while (setup.PlayerState.hunger() >= 48 && setup.Economy.supply("foodRations") > 0 && guard++ < 3) setup.Survival.consumeRation();
    guard = 0;
    while (setup.PlayerState.thirst() >= 42 && setup.Economy.supply("waterFlasks") > 0 && guard++ < 4) setup.Survival.drinkFlask();
}

export function buyEssentials(setup, options = {}) {
    const allowCredit = Boolean(options.allowCredit);
    setup.World.arrive(setup.CentralSquare.LOCATION_ID);
    if (typeof setup.CentralSquare.prepareVisit === "function") setup.CentralSquare.prepareVisit();
    /* Water takes priority over food. Guard wages include guaranteed rations,
       which may exceed the carried inventory's capacity. In the old benchmark
       bot, surplus rations blocked purchasing water despite spare cash and an
       open market, causing false "easy difficulty" deaths. Eating a surplus
       ration is a legal, player-available action, even below the hunger
       threshold. Prefer that over mutating resources or granting free space. */
    let eatenForCapacity = 0;
    const waterPrice = setup.CentralSquare.dailyPrice("waterFlask");
    const marketStock = Number(setup.CentralSquare.ensure().stock.waterFlask) || 0;
    while (setup.CentralSquare.marketIsOpen() && marketStock > 0
        && setup.Economy.supply("waterFlasks") < 2
        && !setup.Inventory.canAdd(1)
        && setup.Economy.supply("foodRations") > 2
        && eatenForCapacity < 20
        && (setup.Economy.tokens() >= waterPrice || allowCredit)) {
        if (!setup.Survival.consumeRation()) break;
        eatenForCapacity += 1;
    }
    if (options.stats) options.stats.surplusRationsEatenForWater += eatenForCapacity;
    for (const [itemId, resource, target] of [["waterFlask", "waterFlasks", 4], ["foodRation", "foodRations", 3]]) {
        let attempts = 0;
        while (setup.Economy.supply(resource) < target && attempts++ < 8) {
            const price = setup.CentralSquare.dailyPrice(itemId);
            if (setup.Economy.tokens() >= price && setup.CentralSquare.buyItem(itemId)) continue;
            if (allowCredit && setup.CentralSquare.canBuyItemOnCredit(itemId) && setup.CentralSquare.buyItemOnCredit(itemId)) continue;
            break;
        }
    }
}

export function prepareForShift(setup, adapter, stats) {
    if (!adapter || typeof adapter.workSpec !== "function") return true;
    const spec = adapter.workSpec();
    if (!spec || !(Number(spec.minutes) > 0) || !setup.Survival || typeof setup.Survival.activityRiskAssessment !== "function") return true;

    useSupplies(setup);
    let risk = setup.Survival.activityRiskAssessment(spec.minutes, spec.options || {});
    if (!risk.reasons.length) return true;

    /* A rational player first spends cash on provisions, then accepts real
       market credit for food/water if that is what prevents a predictable
       collapse. Credit keeps its normal debt/deadline consequences. */
    buyEssentials(setup, { allowCredit: true, stats });
    useSupplies(setup);
    risk = setup.Survival.activityRiskAssessment(spec.minutes, spec.options || {});
    return risk.reasons.length === 0;
}

