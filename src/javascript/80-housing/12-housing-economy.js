"use strict";

/*
 * SOUPIR: The Bastion — Housing economy, materials and storage.
 * Housing-owned services live with the Housing subsystem, independently from
 * the Lower District venues that may expose some of them to the player.
 */

setup.Housing.emptySupplyStorage = function () {
    return { foodRations: 0, rondePortions: 0, waterFlasks: 0 };
};

setup.Housing.materialName = function (id) {
    return setup.t(`housing.material.${id}`, {}, id);
};

setup.Housing.materialCount = function (id) {
    return Number(setup.Housing.ensure().materials[id]) || 0;
};

setup.Housing.addMaterial = function (id, amount) {
    // Every venue (home, pit, casino and junk vendor) shares these eight
    // material families; historical IDs are accepted at the boundary.
    const alias = setup.Items.MATERIAL_ALIASES[id];
    const canonical = alias ? alias.id : id;
    const units = (Number(amount) || 0) * (alias ? alias.ratio : 1);
    const housing = setup.Housing.ensure();
    housing.materials[canonical] = Math.max(0, (Number(housing.materials[canonical]) || 0) + units);
};

setup.Housing.hasMaterials = function (requirements) {
    return Object.entries(requirements || {}).every(([id, count]) => setup.Housing.materialCount(id) >= Number(count));
};

setup.Housing.takeMaterials = function (requirements) {
    if (!setup.Housing.hasMaterials(requirements)) return false;
    Object.entries(requirements || {}).forEach(([id, count]) => setup.Housing.addMaterial(id, -Number(count)));
    return true;
};

setup.Housing.maintenanceMaterial = function (track) {
    const map = {
        roof: "pipes", windows: "pipes", door: "nails", walls: "planks",
        bedding: "thickCloth", kitchen: "metalPlates", living: "planks",
        storage: "nails", hideout: "nails", heating: "metalPlates",
        rainwater: "pipes", filtration: "charcoal", windPower: "gears"
    };
    return map[track] || "planks";
};

setup.Housing.prepareMeal = function () {
    const housing = setup.Housing.ensure();
    const level = Number(housing.levels.kitchen) || 0;
    if (level < 1 || Number(setup.Economy.supply("foodRations")) < 1) return false;
    setup.Economy.changeSupply("foodRations", -(1));
    const nourishment = setup.Survival.CONSUMPTION.homeMealBase
        + (level * setup.Survival.CONSUMPTION.homeMealPerKitchenLevel);
    setup.PlayerState.setHunger(setup.Utils.clamp((Number(setup.PlayerState.hunger()) || 0) - nourishment, 0, 100));
    setup.PlayerState.adjustStress(-(level * 2));
    setup.GameTime.advance(45);
    const poisoned = setup.Survival && typeof setup.Survival.maybeFoodPoisoning === "function"
        ? setup.Survival.maybeFoodPoisoning("homeMeal", Math.max(1, 5 - level))
        : false;
    housing.lastResult = { key: poisoned ? "housing.result.mealPoisoned" : "housing.result.meal", values: { level }, tone: poisoned ? "bad" : "good" };
    setup.Housing.refreshHome();
    return true;
};

setup.Housing.materialShopState = function () {
    const shops = setup.Economy.ensureObject("housingMaterialShops", { day: 0, sources: {} });
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(shops.day) !== day) {
        shops.day = day;
        shops.sources = {};
    }
    return shops;
};

setup.Housing.sourceStock = function (source) {
    const shops = setup.Housing.materialShopState();
    if (!shops.sources[source]) {
        const stock = {};
        Object.entries(setup.Housing.MATERIALS).forEach(([id, material]) => {
            if (!material.sources.includes(source)) return;
            const hash = setup.Utils.stringHash(`${source}:${id}:${shops.day}`) % 100;
            const rare = ["dynamo", "battery", "regulator", "lockMechanism", "translucentPanels", "tank"].includes(id);
            stock[id] = rare ? (hash < 35 ? 0 : 1 + (hash % 2)) : 2 + (hash % 7);
        });
        shops.sources[source] = stock;
    }
    // Shops are saved daily. An old save may contain stocks for withdrawn IDs.
    const existing = shops.sources[source];
    for (const [oldId, alias] of Object.entries(setup.Items.MATERIAL_ALIASES)) {
        if (!Object.prototype.hasOwnProperty.call(existing, oldId)) continue;
        existing[alias.id] = Math.max(0, Number(existing[alias.id]) || 0)
            + Math.max(0, Number(existing[oldId]) || 0) * alias.ratio;
        delete existing[oldId];
    }
    return existing;
};

setup.Housing.materialSourceLocationId = function (source) {
    return Number(setup.Housing.SOURCE_LOCATION_IDS[source]) || 0;
};

/* Shared purchasing service used by housing, the pit and the casino.
 * It owns the seller hours and refresh, rather than depending on the
 * Central Square UI implementation. */
setup.Housing.materialSourceIsOpen = function (source) {
    const minute = Number(setup.WorldState.minuteOfDay()) || 0;
    if (source === "market") return minute >= 6 * 60 && minute < 18 * 60;
    if (source === "workshops") return !setup.Workshops || typeof setup.Workshops.isOpen !== "function" || setup.Workshops.isOpen();
    return false;
};
setup.Housing.refreshMaterialSource = function (source) {
    if (["market", "workshops"].includes(source) && setup.Navigation && typeof setup.Navigation.refresh === "function"
        && typeof State !== "undefined" && State.passage) {
        return setup.Navigation.refresh(State.passage);
    }
    return null;
};

setup.Housing.materialPrice = function (id, source) {
    const material = setup.Housing.MATERIALS[id];
    if (!material || !material.sources.includes(source)) return 0;
    const base = Math.max(1, Math.ceil(material.price * (setup.Housing.SOURCE_MULTIPLIERS[source] || 1)));
    const locationId = setup.Housing.materialSourceLocationId(source);
    const localPrice = locationId && setup.Reputation.district
        ? setup.Reputation.district.buyPrice(base, locationId)
        : base;
    const adjusted = source === "workshops" ? setup.Sabotage.price(localPrice, "housingWorkshops") : localPrice;
    return setup.EconomicPressure && typeof setup.EconomicPressure.price === "function"
        ? setup.EconomicPressure.price(adjusted, "materials", locationId)
        : adjusted;
};

setup.Housing.renderMaterialShop = function (container, source, options) {
    if (!container || !Object.prototype.hasOwnProperty.call(setup.Housing.SOURCE_MULTIPLIERS, source)) return null;
    const settings = options || {};
    const stock = setup.Housing.sourceStock(source);

    if (!settings.hideLead) {
        const lead = document.createElement("p");
        lead.className = "central-modal-lead";
        lead.textContent = setup.t(`housing.materials.shop.${source}.description`);
        container.appendChild(lead);
    }

    if (!settings.hideWallet) {
        const wallet = document.createElement("p");
        wallet.className = "housing-wallet";
        wallet.textContent = setup.t("housing.materials.wallet", { money: setup.Economy.tokens() });
        container.appendChild(wallet);
    }

    const available = Object.entries(setup.Housing.MATERIALS)
        .filter(([, material]) => material.sources.includes(source));
    if (!available.length) {
        const empty = document.createElement("p");
        empty.className = "modal-empty";
        empty.textContent = setup.t("housing.materials.empty");
        container.appendChild(empty);
        return container;
    }

    const grid = document.createElement("div");
    grid.className = "housing-material-shop-grid";
    available.forEach(([id]) => {
        const count = Math.max(0, Number(stock[id]) || 0);
        const price = setup.Housing.materialPrice(id, source);
        const card = document.createElement("article");
        card.className = "housing-material-card";
        card.setAttribute("data-ui-icon", "materials");
        const title = document.createElement("h3");
        title.textContent = setup.Housing.materialName(id);
        const details = document.createElement("p");
        details.textContent = setup.t("housing.materials.offer", {
            price,
            stock: count,
            owned: setup.Housing.materialCount(id)
        });
        const actions = document.createElement("div");
        actions.className = "central-inline-actions";
        const affordable = price > 0 ? Math.floor((Number(setup.Economy.tokens()) || 0) / price) : 0;
        const quantity = setup.DistrictUI.addQuantity(actions, Math.min(count, affordable), chosen => {
            buy.textContent = chosen > 1
                ? setup.t("housing.materials.buyMany", { count: chosen, price: price * chosen })
                : setup.t("housing.materials.buy");
        });
        const buy = setup.Housing.addButton(actions, setup.t("housing.materials.buy"), () => setup.Housing.buyMaterial(id, source, quantity.count), {
            disabled: count < 1 || price < 1 || Number(setup.Economy.tokens()) < price
        });
        card.append(title, details, actions);
        grid.appendChild(card);
    });
    container.appendChild(grid);
    if (source === "market" && setup.ArtSites) setup.ArtSites.renderSupplyShop(container, "market");
    return container;
};

setup.Housing.openMaterialShop = function (source) {
    if (!Object.prototype.hasOwnProperty.call(setup.Housing.SOURCE_MULTIPLIERS, source)) return false;
    setup.GameModal.open(setup.t(`housing.materials.shop.${source}`), content => {
        setup.Housing.renderMaterialShop(content, source);
    }, "housing-material-shop-modal");
    return true;
};

/* The counter stays open after a purchase, unless it closed meanwhile. */
setup.Housing.continueAtMaterialShop = function (source, wasOpen = true) {
    if (wasOpen && !setup.Housing.materialSourceIsOpen(source)) {
        setup.GameModal.close({ silent: true });
        setup.Housing.refreshMaterialSource(source);
        return;
    }
    setup.DistrictUI.keepShopOpen(() => setup.Housing.openMaterialShop(source));
};

setup.Housing.buyMaterial = function (id, source, quantity = 1) {
    const material = setup.Housing.MATERIALS[id];
    if (!material || !material.sources.includes(source)) return false;
    const stock = setup.Housing.sourceStock(source);
    const count = Math.max(1, Math.floor(Number(quantity) || 1));
    const price = setup.Housing.materialPrice(id, source) * count;
    if (price < 1 || (Number(stock[id]) || 0) < count || (Number(setup.Economy.tokens()) || 0) < price) return false;
    const wasOpen = setup.Housing.materialSourceIsOpen(source);
    stock[id] -= count;
    setup.Economy.changeTokens(-(price));
    setup.Housing.addMaterial(id, count);
    setup.GameTime.advance(15);
    const resultKey = count > 1 ? "housing.result.materialBoughtMany" : "housing.result.materialBought";
    const resultValues = Object.assign({ material: setup.Housing.materialName(id), price }, count > 1 ? { count } : {});
    setup.Housing.ensure().lastResult = { key: resultKey, values: resultValues, tone: "good" };

    if (source === "black" && State.passage === "BastionLowerMaterialDealer" && setup.LowerDistrict) {
        setup.LowerDistrict.setResult(resultKey, resultValues, "good");
        setup.LowerDistrict.refresh();
    } else {
        setup.Housing.continueAtMaterialShop(source, wasOpen);
    }
    return true;
};

setup.Housing.supplyStorageCount = function (storage) {
    return Object.keys(setup.Housing.STORABLE_SUPPLIES).reduce((total, resource) => (
        total + Math.max(0, Math.floor(Number(storage && storage[resource]) || 0))
    ), 0);
};

setup.Housing.storageItemsFor = function (source, housing) {
    const current = housing || setup.Housing.ensure();
    return source === "hidden" ? current.hiddenItems : current.storedItems;
};

setup.Housing.storageItemDataFor = function (source, housing) {
    const current = housing || setup.Housing.ensure();
    return source === "hidden" ? current.hiddenItemData : current.storedItemData;
};

setup.Housing.storageSuppliesFor = function (source, housing) {
    const current = housing || setup.Housing.ensure();
    return source === "hidden" ? current.hiddenSupplies : current.storedSupplies;
};

setup.Housing.storageUsed = function (source, housing) {
    const current = housing || setup.Housing.ensure();
    return setup.Housing.storageItemsFor(source, current).length
        + setup.Housing.supplyStorageCount(setup.Housing.storageSuppliesFor(source, current));
};

setup.Housing.storageCapacity = function () {
    return [0, 8, 20][Math.min(2, Number(setup.Housing.ensure().levels.storage) || 0)] || 0;
};

setup.Housing.storageCapacityFor = function (source) {
    return source === "hidden" ? setup.Housing.hideoutCapacity() : setup.Housing.storageCapacity();
};

setup.Housing.storageHasRoom = function (source, amount = 1) {
    const requested = Math.max(0, Math.floor(Number(amount) || 0));
    return setup.Housing.storageUsed(source) + requested <= setup.Housing.storageCapacityFor(source);
};

setup.Housing.moveInventoryItem = function (index, destination) {
    const housing = setup.Housing.ensure();
    const inventory = setup.Economy.inventory();
    const item = inventory[Number(index)];
    if (!item) return false;
    if (setup.Inventory && !setup.Inventory.canRemoveAt(Number(index))) {
        setup.Housing.openStorage();
        return false;
    }
    if (!setup.Housing.storageHasRoom(destination, 1)) return false;
    const target = setup.Housing.storageItemsFor(destination, housing);
    const targetData = setup.Housing.storageItemDataFor(destination, housing);
    const metadata = {};
    if (setup.SpiritBottles?.isBottle(item)) metadata.spiritServings = setup.SpiritBottles.portionsAt(Number(index));
    if (item === "myceliumWaterFlask" && setup.Drugs)
        metadata.myceliumLot = { ...setup.Drugs.inventoryLot(Number(index)) };
    const story = setup.StoryObjects && setup.StoryObjects.isToken(item)
        ? setup.StoryObjects.get(item.slice(6)) : null;
    const removed = setup.Inventory
        ? setup.Inventory.removeAt(Number(index), { silent: true, storyTransfer: true })
        : inventory.splice(Number(index), 1)[0];
    if (!removed) return false;
    target.push(removed);
    targetData.push(metadata);
    if (story) setup.StoryObjects.transfer(story,
        { type: "storage", id: destination, locationKey: setup.Inventory.currentLocationKey() }, "stored");
    setup.Housing.openStorage();
    return true;
};

setup.Housing.moveSupplyToStorage = function (resource, destination) {
    if (!Object.prototype.hasOwnProperty.call(setup.Housing.STORABLE_SUPPLIES, resource)) return false;
    const housing = setup.Housing.ensure();
    const carried = Math.max(0, Math.floor(setup.Economy.supply(resource) || 0));
    if (carried < 1 || !setup.Housing.storageHasRoom(destination, 1)) return false;
    const target = setup.Housing.storageSuppliesFor(destination, housing);
    setup.Economy.setSupply(resource, carried - 1);
    target[resource] = Math.max(0, Math.floor(Number(target[resource]) || 0)) + 1;
    setup.Housing.openStorage();
    return true;
};

/* Other modules add layers to this function: see 10-core/00-extensions.js. */
setup.Extensions.extensible("Housing.renderMaterialShop");
