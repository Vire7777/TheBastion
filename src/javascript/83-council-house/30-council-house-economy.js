"use strict";

/*
 * SOUPIR: The Bastion — CouncilHouse
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.CouncilHouse.ensureListings = function (state) {
    const day = Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const week = Math.floor((day - 1) / 7);
    if (Number(state.housing.listingWeek) === week && state.housing.listings.length) return;
    const released = state.housing.releasedProperties.filter(item => item && item.status === "available");
    const generated = [];
    for (let index = 0; index < 6; index += 1) {
        const seed = Math.abs(setup.Utils.stringHash(`council-property:${week}:${index}`));
        const locationId = index < 4 ? 10 : 13;
        const rooms = locationId === 10 ? 1 + (seed % 2) : 1 + (seed % 3);
        const condition = locationId === 10 ? 28 + (seed % 38) : 58 + (seed % 33);
        const base = locationId === 10 ? 70 : 245;
        const price = base + (rooms * (locationId === 10 ? 28 : 72)) + Math.floor(condition * (locationId === 10 ? 0.8 : 1.7));
        generated.push({
            id: `council-${week}-${index}`,
            locationId,
            rooms,
            condition,
            price,
            status: "available",
            source: "weekly"
        });
    }
    state.housing.listingWeek = week;
    state.housing.listings = released.concat(generated);
};

setup.CouncilHouse.releaseCurrentResidence = function (state) {
    const housing = setup.CouncilHouse.currentResidence();
    if (!housing || !housing.assigned || housing.type === "none") return null;
    const released = {
        id: housing.propertyId || `released-${state.housing.nextReleasedId++}`,
        locationId: Number(housing.locationId) || 10,
        rooms: Math.max(1, Number(housing.rooms) || (housing.type === "shared" ? 2 : 1)),
        condition: Math.max(10, Math.round(Number(housing.registryCondition) || Number(housing.condition) || 25)),
        price: Math.max(35, Math.round((Number(housing.pricePaid) || 50) * 0.75)),
        status: "available",
        source: housing.tenure === "owned" ? "releasedOwned" : "releasedAssigned",
        releasedDay: Number(setup.WorldState.currentDay()) || 1,
        formerRoommateId: housing.roommateId || null
    };
    state.housing.releasedProperties.push(released);
    state.housing.listings.push(released);
    if (housing.roommateId && setup.NPC && typeof setup.NPC.personById === "function") {
        const roommate = setup.NPC.personById(housing.roommateId);
        if (roommate) roommate.isPlayerRoommate = false;
    }
    return released;
};

setup.CouncilHouse.transferResidence = function (listing, price) {
    const state = setup.CouncilHouse.ensure();
    const oldHousing = setup.Housing.ensure();
    const transferred = {
        storedItems: Array.isArray(oldHousing.storedItems) ? oldHousing.storedItems.slice() : [],
        hiddenItems: Array.isArray(oldHousing.hiddenItems) ? oldHousing.hiddenItems.slice() : [],
        // Keep the instance metadata paired with bottles and mycelium doses.
        storedItemData: Array.isArray(oldHousing.storedItemData)
            ? setup.Utils.deepClone(oldHousing.storedItemData) : [],
        hiddenItemData: Array.isArray(oldHousing.hiddenItemData)
            ? setup.Utils.deepClone(oldHousing.hiddenItemData) : [],
        storedSupplies: Object.assign({}, oldHousing.storedSupplies || {}),
        hiddenSupplies: Object.assign({}, oldHousing.hiddenSupplies || {}),
        hiddenTokens: Math.max(0, Number(oldHousing.hiddenTokens) || 0),
        materials: Object.assign({}, oldHousing.materials || {})
    };
    const released = setup.CouncilHouse.releaseCurrentResidence(state);

    oldHousing.assigned = true;
    oldHousing.type = "private";
    oldHousing.locationId = Number(listing.locationId);
    setup.Housing.closeRentalContract(oldHousing);
    oldHousing.tenure = "owned";
    oldHousing.propertyId = listing.id;
    oldHousing.rooms = Number(listing.rooms);
    oldHousing.registryCondition = Number(listing.condition);
    oldHousing.condition = Number(listing.condition);
    oldHousing.comfort = Number(listing.locationId) === 13 ? 72 : Math.max(20, Number(listing.condition) - 12);
    oldHousing.privacy = Number(listing.locationId) === 13 ? 90 : 78;
    oldHousing.roommateId = null;
    oldHousing.purchasedDay = Number(setup.WorldState.currentDay()) || 1;
    oldHousing.pricePaid = price;
    oldHousing.expansionType = "private";
    oldHousing.repairs = [];

    const defaults = setup.Housing.defaultExpansion ? setup.Housing.defaultExpansion(oldHousing) : {};
    Object.keys(defaults).forEach(key => { oldHousing[key] = setup.Utils.deepClone(defaults[key]); });
    oldHousing.storedItems = transferred.storedItems;
    oldHousing.hiddenItems = transferred.hiddenItems;
    oldHousing.storedItemData = transferred.storedItemData;
    oldHousing.hiddenItemData = transferred.hiddenItemData;
    oldHousing.storedSupplies = transferred.storedSupplies;
    oldHousing.hiddenSupplies = transferred.hiddenSupplies;
    oldHousing.hiddenTokens = transferred.hiddenTokens;
    oldHousing.materials = transferred.materials;
    Object.keys(oldHousing.durability || {}).forEach(track => { oldHousing.durability[track] = Number(listing.condition); });
    if (Number(listing.locationId) === 13 && oldHousing.levels) {
        ["roof", "windows", "door", "walls", "bedding", "storage", "heating"].forEach(track => { oldHousing.levels[track] = Math.max(1, Number(oldHousing.levels[track]) || 0); });
        oldHousing.levels.kitchen = Math.max(1, Number(oldHousing.levels.kitchen) || 0);
    }
    if (setup.Housing.ensureExpansion) setup.Housing.ensureExpansion(oldHousing);
    const visibleNeeded = oldHousing.storedItems.length + (setup.Housing.supplyStorageCount ? setup.Housing.supplyStorageCount(oldHousing.storedSupplies) : 0);
    if (visibleNeeded > 8 && oldHousing.levels) oldHousing.levels.storage = 2;
    else if (visibleNeeded > 0 && oldHousing.levels) oldHousing.levels.storage = Math.max(1, Number(oldHousing.levels.storage) || 0);
    const hiddenNeeded = oldHousing.hiddenItems.length + (setup.Housing.supplyStorageCount ? setup.Housing.supplyStorageCount(oldHousing.hiddenSupplies) : 0);
    if ((hiddenNeeded > 0 || oldHousing.hiddenTokens > 0) && oldHousing.levels) oldHousing.levels.hideout = Math.max(1, Number(oldHousing.levels.hideout) || 0);

    setup.Economy.set("housing", "private");
    listing.status = "sold";
    listing.soldDay = Number(setup.WorldState.currentDay()) || 1;
    state.housing.listings = state.housing.listings.filter(item => item.id !== listing.id);
    state.housing.releasedProperties = state.housing.releasedProperties.filter(item => item.id !== listing.id);
    setup.Journal.push(state.housing.transactions, {
        type: "purchase",
        propertyId: listing.id,
        locationId: listing.locationId,
        price,
        day: Number(setup.WorldState.currentDay()) || 1,
        releasedPropertyId: released ? released.id : null,
        transferredItems: transferred.storedItems.length + transferred.hiddenItems.length
    }, setup.Journal.LIMITS.councilTransactions);
    if (Number(listing.locationId) === 13 && setup.UpperDistrict) {
        const upper = setup.UpperDistrict.ensure();
        upper.invitation.expiresAt = 0;
        upper.temporaryAccess.expiresAt = 0;
        setup.Reputation.district.change(13, 6);
    }
    return oldHousing;
};

setup.CouncilHouse.propertyPrice = function (listing) {
    const multiplier = setup.Reputation.district
        ? setup.Reputation.district.buyMultiplier(Number(listing.locationId))
        : 1;
    return Math.max(1, Math.round(Number(listing.price) * multiplier));
};

setup.CouncilHouse.buyProperty = function (propertyId, confirmed) {
    const state = setup.CouncilHouse.ensure();
    const listing = state.housing.listings.find(item => item.id === propertyId && item.status === "available");
    if (!listing) return false;
    const price = setup.CouncilHouse.propertyPrice(listing);
    if ((Number(setup.Economy.tokens()) || 0) < price) {
        setup.CouncilHouse.setResult("council.housing.result.noMoney", { price }, "bad");
        return setup.CouncilHouse.refresh("CouncilHousingOffice");
    }
    if (Number(listing.locationId) === 13 && setup.Reputation.district.get(11) < -20) {
        setup.CouncilHouse.setResult("council.housing.result.refused", {}, "bad");
        return setup.CouncilHouse.refresh("CouncilHousingOffice");
    }
    const activityOptions = { intensity: "sedentary", heat: "normal", passiveOnly: true };
    if (!confirmed && setup.Survival && typeof setup.Survival.confirmRiskyActivity === "function"
        && setup.Survival.confirmRiskyActivity(90, activityOptions, () => setup.CouncilHouse.buyProperty(propertyId, true))) return true;
    setup.Economy.setTokens(Math.max(0, Number(setup.Economy.tokens()) - price));
    setup.CouncilHouse.transferResidence(listing, price);
    if (Number(listing.locationId) === 13 && setup.Achievements?.noteFlag) setup.Achievements.noteFlag("upperProperty");
    setup.Reputation.district.change(11, 4, "propertyPurchase");
    setup.CouncilHouse.setResult("council.housing.result.bought", {
        price,
        place: setup.World.locationName(listing.locationId)
    }, "good");
    setup.GameTime.advance(90);
    setup.CouncilHouse.refresh("CouncilHousingOffice");
    return true;
};

setup.CouncilHouse.reallocateReleasedProperties = function (state) {
    const day = Number(setup.WorldState.currentDay()) || 1;
    if (Number(state.housing.lastReallocationDay) === day) return;
    state.housing.lastReallocationDay = day;
    if (!setup.NPC || typeof setup.NPC.ensurePopulation !== "function") return;
    const population = setup.NPC.ensurePopulation();
    state.housing.releasedProperties.forEach(property => {
        if (!property || property.status !== "available" || day - Number(property.releasedDay || day) < 2) return;
        const candidates = population.filter(person => person && person.alive && Number(person.age) >= 18
            && !person.isMinor && !person.specialRole && Number(person.homeLocation) !== Number(property.locationId));
        if (!candidates.length) return;
        const seed = Math.abs(setup.Utils.stringHash(`${property.id}:${day}:allocation`));
        const occupant = candidates[seed % candidates.length];
        occupant.homeLocation = Number(property.locationId);
        property.status = "allocated";
        property.occupantId = occupant.id;
        property.allocatedDay = day;
        const listed = state.housing.listings.find(item => item && item.id === property.id);
        if (listed) Object.assign(listed, property);
    });
};

setup.CouncilHouse.permitFee = function (id) {
    const definition = setup.CouncilHouse.PERMIT_DEFINITIONS[id];
    return definition ? setup.Sabotage.price(definition.fee, "councilPermits") : 0;
};

setup.CouncilHouse.applyPermit = function (id) {
    const definition = setup.CouncilHouse.PERMIT_DEFINITIONS[id];
    const state = setup.CouncilHouse.ensure();
    if (!definition || setup.CouncilHouse.hasValidPermit(id)) return false;
    const fee = setup.CouncilHouse.permitFee(id);
    if ((Number(setup.Economy.tokens()) || 0) < fee) {
        setup.CouncilHouse.setResult("council.permit.result.noMoney", { fee }, "bad");
        return setup.CouncilHouse.refresh("CouncilPermitsOffice");
    }
    setup.Economy.changeTokens(-(fee));
    setup.GameTime.advance(45);
    const resolution = setup.InteractionResolution.resolve(null, {
        action: `councilPermit:${id}`,
        context: "social",
        difficulty: setup.Sabotage.difficulty(definition.difficulty + Math.floor(Number(state.suspicion) / 20), "councilPermits"),
        includeRelation: false,
        professionalStanding: setup.Reputation.district.get(11) / 4,
        skills: { persuasion: 4, oratory: 4, learning: 2 },
        randomRange: 7,
        threshold: 0,
        slope: 2,
        locationId: setup.CouncilHouse.LOCATION_ID
    });
    if (resolution.success) {
        state.permits[id] = {
            granted: true,
            issuedDay: Number(setup.WorldState.currentDay()) || 1,
            expiresAt: definition.duration ? setup.CouncilHouse.absoluteMinute() + definition.duration : 0
        };
        if (id === "archives") state.archiveLevel = Math.max(2, Number(state.archiveLevel) || 1);
        setup.Reputation.district.change(11, 2, `permitGranted:${id}`);
        setup.CouncilHouse.setResult("council.permit.result.granted", { permit: setup.t(`council.permit.${id}.name`) }, "good");
    } else {
        state.suspicion = setup.Utils.clamp(Number(state.suspicion) + (resolution.outcome === "disaster" ? 8 : 3), 0, 100);
        setup.CouncilHouse.setResult("council.permit.result.denied", { permit: setup.t(`council.permit.${id}.name`) }, "bad");
    }
    setup.CouncilHouse.refresh("CouncilPermitsOffice");
    return resolution.success;
};
