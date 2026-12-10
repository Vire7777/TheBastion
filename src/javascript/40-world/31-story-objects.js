"use strict";

/* v243 - One physical object, one owner and one pre-existing cause.
 * Only the world state is authoritative. A story:<id> inventory entry is a
 * possession token, never a second copy of an item. No new quest engine. */
setup.StoryObjects = setup.StoryObjects || {};
const SO243 = setup.StoryObjects;
SO243.VERSION = 1;
SO243.FORGE = "workshops";
SO243.CHANCE_SHIFT = 0.16;
SO243.ensure = function () {
    const state = setup.WorldState.section("storyObjects", {
        version: 1, instances: {}, lastSeedDay: 0, knowledge: {}
    });
    if (!state.instances || typeof state.instances !== "object") state.instances = {};
    if (!state.knowledge || typeof state.knowledge !== "object") state.knowledge = {};
    state.version = SO243.VERSION;
    return state;
};
SO243.objects = () => Object.values(SO243.ensure().instances);
SO243.plush = () => SO243.objects().find(item => item && item.kind === "lostPlush") || null;
SO243.get = id => SO243.ensure().instances[String(id || "")] || null;
SO243.isToken = id => typeof id === "string" && id.startsWith("story:") && Boolean(SO243.get(id.slice(6)));
SO243.token = id => `story:${String(id)}`;
SO243.owner = item => item && setup.NPCState.personById(item.childId);
SO243.parent = item => item && setup.NPCState.personById(item.motherId);
SO243.childTaken = item => {
    const child = SO243.owner(item);
    return Boolean(child && child.alive === false && child.disappearance?.by === "burners");
};
SO243.name = person => person ? `${person.firstName} ${person.lastName}` : "";
SO243.definition = function (token) {
    if (!SO243.isToken(token)) return null;
    const item = SO243.get(token.slice(6));
    return { id: token, nameKey: item.kind === "debtNotebook" ? "story244.notebook.item" : "story243.plush.item",
        category: "object", origin: "found", encumbrance: 1,
        baseValue: 2, resaleValue: 2, rarity: 2, tags: ["story-only"],
        giftTags: [], effects: {}, markets: {}, giftable: false, equippable: false };
};
SO243.playerHas = function (item) {
    return Boolean(item && item.holder && item.holder.type === "player"
        && setup.Economy.inventory().includes(SO243.token(item.id)));
};
SO243.knowledge = () => SO243.ensure().knowledge;
SO243.learn = function (part, item) {
    if (!item || !SO243.get(item.id)) return false;
    SO243.knowledge()[String(part)] = true;
    return true;
};
SO243.knows = part => Boolean(SO243.knowledge()[String(part)]);
SO243.event = function (item, kind, settings = {}) {
    const id = `story-object:${item.id}:${kind}`;
    const notebook = item.kind === "debtNotebook";
    return setup.EventLedger.emit({ id, source: "population",
        family: notebook ? "debtNotebook" : "lostBelonging", type: kind,
        actorIds: notebook ? (item.gangIds || []).slice()
            : (settings.truth?.childAbsent ? [item.motherId] : [item.childId,item.motherId]).filter(Boolean),
        witnessIds: Array.isArray(settings.witnessIds) ? settings.witnessIds : [],
        knownTo: settings.player ? ["player"] : [], locationId: Number(settings.locationId) || 8,
        threadId: notebook ? `debt-notebook:${item.id}` : `lost-belonging:${item.id}`,
        // A witnessed loss or found toy does not reveal the hidden money.
        // Exact contents remain authoritative in StoryObjects, not in a public
        // record that might later be taught to the player by a child or rumour.
        truth: { itemId: item.id,
            ...(notebook ? {} : { childId: item.childId, motherId: item.motherId }),
            reasonEventId: settings.reasonEventId || null,
            action: kind, ...settings.truth }
    });
};
SO243.familyCandidates = function () {
    const population = setup.NPCState.population();
    const list = [];
    for (const child of population) {
        if (!child || child.sex !== "female" || Number(child.age) < 6 || Number(child.age) > 12 || child.alive === false) continue;
        for (const link of child.socialLinks || []) {
            if (!link || !(link.roles || []).includes("child")) continue;
            const mother = setup.NPCState.personById(link.targetId);
            if (!mother || mother.alive === false || mother.sex !== "female"
                || Number(mother.age) < Number(child.age) + 18 || !mother.familyId
                || mother.familyId !== child.familyId || Number(mother.personality?.aggression || 0) < 42
                || Number(mother.personality?.empathy || 0) > 65) continue;
            if (!setup.NPCEconomy || Number(setup.NPCEconomy.profile(mother).wallet || 0) < 6) continue;
            list.push({ child, mother });
        }
    }
    return list.sort((a, b) => a.child.id.localeCompare(b.child.id) || a.mother.id.localeCompare(b.mother.id));
};
/* Seed ONLY from a plausible family and its real wallet. Never seed from a
 * forge action or the player's desire to find something. */
SO243.createLoss = function (childId, motherId, day) {
    if (SO243.plush()) return null;
    const child = setup.NPCState.personById(childId), mother = setup.NPCState.personById(motherId);
    if (!child || !mother || child.alive === false || mother.alive === false || child.sex !== "female"
        || Number(child.age) >= 18 || Number(child.age) < 6 || mother.sex !== "female"
        || !child.familyId || mother.familyId !== child.familyId
        || !(child.socialLinks || []).some(link => link.targetId === mother.id && (link.roles || []).includes("child"))) return null;
    const wallet = setup.NPCEconomy.profile(mother);
    if (Number(wallet.wallet) < 6) return null;
    const money = Math.max(4, Math.min(8, Math.floor(Number(wallet.wallet) / 3)));
    wallet.wallet -= money; // No money is conjured into the toy.
    const id = `plush:${child.id}`;
    const item = { id, kind: "lostPlush", childId: child.id, motherId: mother.id,
        createdDay: Number(day) || setup.WorldState.currentDay(),
        holder: { type: "ground", id: null, locationKey: SO243.FORGE },
        contents: { tokens: money }, examined: false, opened: false, playerNoticed: false,
        rumourPublished: false, tensionStage: 0, history: [{ day: Number(day) || setup.WorldState.currentDay(), kind: "lost", holder: "workshops" }] };
    SO243.ensure().instances[id] = item;
    child.state = child.state || {};
    mother.state = mother.state || {};
    child.state.lostBelonging = { id, day: item.createdDay, distress: 1 };
    mother.state.lostBelonging = { id, day: item.createdDay, anger: 1 };
    SO243.event(item, "plushLost", { witnessIds: [child.id, mother.id], locationId: 8 });
    return item;
};
SO243.onDay = function () {
    if (!setup.WorldState.hasSeenMap()) return false;
    const state = SO243.ensure();
    const day = setup.WorldState.currentDay();
    if (state.lastSeedDay === day) return false;
    state.lastSeedDay = day;
    let item = SO243.plush();
    if (!item && day >= 4 && day <= 60) {
        const choices = SO243.familyCandidates();
        if (choices.length && setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:story243:plush:loss:${day}`) < 0.30) {
            const index = Math.floor(setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:story243:plush:family:${day}`) * choices.length);
            const picked = choices[Math.min(choices.length - 1, index)];
            item = SO243.createLoss(picked.child.id, picked.mother.id, day);
        }
    }
    if (setup.DebtNotebook && typeof setup.DebtNotebook.onDay248 === "function")
        setup.DebtNotebook.onDay248(day);
    if (!item) return false;
    // A lost object need not sit under the forge press for thirty days.
    // On later days a cleaner may move it to a public collection point; this
    // is a real location transfer, never a duplicate or a new story seed.
    if (day >= item.createdDay + 7 && !item.relocated248
        && item.holder && item.holder.type === "ground"
        && item.holder.locationKey === SO243.FORGE
        && setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:plush248:sweep:${item.id}:${day}`) < 0.17) {
        item.relocated248 = true;
        const destination = setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:plush248:where:${item.id}`) < 0.5
            ? "lower" : "central";
        SO243.transfer(item, { type:"ground", locationKey:destination }, "movedByCleaner");
        item.playerNoticed = false; // Noticing its old location reveals no new location.
    }
    const child = SO243.owner(item), mother = SO243.parent(item);
    if (day >= item.createdDay + 2 && item.tensionStage === 0 && child && mother
        && child.alive !== false && mother.alive !== false) {
        item.tensionStage = 1;
        child.state = child.state || {};
        mother.state = mother.state || {};
        child.state.lostBelonging.distress = 2;
        mother.state.lostBelonging.anger = 2;
        SO243.event(item, "householdQuarrel", { witnessIds: [child.id, mother.id],
            locationId: 10, reasonEventId: `story-object:${item.id}:plushLost` });
    }
    if (!item.rumourPublished && day >= item.createdDay + 3 && mother && mother.alive !== false
        && setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:story243:plush:bar:${item.id}`) < 0.65) {
        // The claim becomes public only because the angry parent actually
        // talked within earshot of a neighbour, not because the player needs a clue.
        const neighbourLink = (mother.socialLinks || []).find(link => link
            && (link.roles || []).some(role => ["neighbour", "friend", "coworker"].includes(role))
            && setup.NPCLife.adult(setup.NPCState.personById(link.targetId)));
        if (neighbourLink) {
            const neighbour = setup.NPCState.personById(neighbourLink.targetId);
            setup.EventLedger.emit({ id: `story-object:${item.id}:publicComplaint`,
                source: "population", family: "lostBelonging", type: "publicComplaint",
                actorIds: [mother.id, neighbour.id], witnessIds: [mother.id, neighbour.id],
                locationId: 10, threadId: `lost-belonging:${item.id}`,
                truth: { reasonEventId: `story-object:${item.id}:plushLost`,
                    motherId: mother.id, neighbourId: neighbour.id } });
            item.rumourPublished = true;
            setup.Rumours.publishFact({ id: `plush:${item.id}`, source: "residentAccount",
            key: "story243.plush.rumour", distortedKey: "story243.plush.rumourVague",
            values: { mother: SO243.name(mother) }, topics: ["social", "economy", "housing"],
            importance: 5, durationDays: 24, locations: [10, 9], originLocation: 10,
            reliability: "uncertain", scope: "local", gazetteVisibility: 0 });
        }
    }
    // A mother's decision to request an advert is another genuine action in
    // the world; it is not automatic knowledge of the loss. The paper never
    // prints the money hidden in the toy.
    if (!item.gazetteRequested && day >= item.createdDay + 4 && mother && mother.alive !== false
        && item.holder && !(item.holder.type === "npc" && item.holder.id === item.childId)
        && setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:plush247:advert:${item.id}`) < 0.73) {
        item.gazetteRequested = true;
        setup.Rumours.publishFact({ id: `plush-ad:${item.id}`, source: "lostPropertyAd",
            key: "story247.plush.ad", gazetteKey: "story247.plush.ad",
            values: { mother: SO243.name(mother) }, topics: ["social", "housing"],
            importance: 9, gazetteVisibility: 1, durationDays: 21,
            locations: [10, 4], originLocation: 10,
            reliability: "personalNotice", truth: "claim", scope: "bastion" });
        SO243.event(item, "publishedLostPropertyNotice", {
            witnessIds: [mother.id], locationId: 10,
            reasonEventId: `story-object:${item.id}:plushLost` });
    }
    return true;
};
SO243.transfer = function (item, holder, kind) {
    if (!item || !SO243.get(item.id)) return false;
    item.holder = { type: String(holder.type), id: holder.id || null,
        locationKey: holder.locationKey || null };
    item.history.push({ day: setup.WorldState.currentDay(), kind: String(kind),
        holder: item.holder.type, locationKey: item.holder.locationKey });
    if (item.history.length > 30) item.history.splice(0, item.history.length - 30);
    return true;
};
SO243.take = function (itemId, locationKey) {
    const item = SO243.get(itemId), place = String(locationKey || SO243.FORGE);
    if (!item || item.holder.type !== "ground" || item.holder.locationKey !== place
        || !setup.Inventory.canAdd(1)) return false;
    if (!setup.Inventory.addItem(SO243.token(item.id), { silent: true })) return false;
    SO243.transfer(item, { type: "player" }, "pickedUp");
    item.playerNoticed = true;
    SO243.learn("hasPlush", item);
    SO243.event(item, item.kind === "debtNotebook" ? "notebookFound" : "plushFound",
        { player: true, locationId: item.kind === "debtNotebook" ? 10 : 8 });
    return true;
};
SO243.tryDiscover = function (kind, shiftIndex = 0) {
    const item = SO243.plush();
    if (!item || item.holder.type !== "ground" || item.holder.locationKey !== SO243.FORGE
        || item.playerNoticed) return null;
    const day = setup.WorldState.currentDay();
    if (day < item.createdDay) return null;
    const chance = kind === "shift" ? SO243.CHANCE_SHIFT : 0.10;
    const key = `story243:discover:${item.id}:${kind}:${day}:${String(shiftIndex)}`;
    if (setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:${key}`) >= chance) return null;
    item.playerNoticed = true;
    const added = SO243.take(item.id, SO243.FORGE);
    return { added, key: added ? "story243.plush.found" : "story243.plush.left" };
};
// Quiet discovery in the same place after a resolved ordinary activity. This
// does not consume the 5% public-event RNG channel or create a new incident.
SO243.noticeAt248 = function (locationKey, actionKey) {
    const here = String(locationKey || ""), key=String(actionKey || "");
    if (!here || !key || here === SO243.FORGE) return false;
    const found = SO243.objects().filter(item => item && item.holder
        && item.holder.type === "ground" && item.holder.locationKey === here
        && !item.playerNoticed && Number(item.createdDay) <= setup.WorldState.currentDay());
    let noticed = false;
    for (const item of found) {
        const chance = item.kind === "debtNotebook" ? 0.19 : 0.13;
        if (setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:story248:notice:${item.id}:${key}`) < chance) {
            item.playerNoticed = true; // The player may return with an empty bag.
            noticed = true;
        }
    }
    return noticed;
};
SO243.groundAt = function (locationKey) {
    return SO243.objects().filter(item => item && item.playerNoticed && item.holder.type === "ground"
        && item.holder.locationKey === String(locationKey));
};
SO243.removeFromBag = function (item) {
    if (!SO243.playerHas(item)) return false;
    const index = setup.Economy.inventory().indexOf(SO243.token(item.id));
    return setup.Inventory.removeAt(index, { silent: true, storyTransfer: true }) === SO243.token(item.id);
};
SO243.onGenericRemoval = function (token) {
    const item = SO243.get(String(token).slice(6));
    if (!item || item.holder.type !== "player") return false;
    // An older generic item-removal path cannot duplicate a unique object.
    SO243.transfer(item, { type: "ground", locationKey: setup.Inventory.currentLocationKey() }, "lostFromBag");
    item.playerNoticed = true;
    return true;
};
SO243.sell = function (token, merchant, price) {
    const item = SO243.get(String(token).slice(6));
    if (!SO243.playerHas(item) || !SO243.removeFromBag(item)) return false;
    SO243.transfer(item, { type: "merchant", id: String(merchant), locationKey: String(merchant) }, "sold");
    setup.Economy.changeTokens(Math.max(0, Math.floor(Number(price) || 0)));
    SO243.event(item, item.kind === "debtNotebook" ? "notebookSold" : "plushSold",
        { player: true, locationId: setup.WorldState.locationId(), truth: { price: Number(price) || 0 } });
    return true;
};
SO243.buyBack = function (merchant) {
    const item = SO243.plush(), cost = 6;
    if (!item || item.holder.type !== "merchant" || item.holder.id !== merchant
        || Number(setup.Economy.tokens()) < cost || !setup.Inventory.canAdd(1)) return false;
    if (!setup.Inventory.addItem(SO243.token(item.id), { silent: true })) return false;
    setup.Economy.changeTokens(-cost);
    SO243.transfer(item, { type: "player" }, "boughtBack");
    return true;
};
SO243.inspect = function (itemId) {
    const item = SO243.get(itemId);
    if (!SO243.playerHas(item)) return null;
    if (!item.examined) { item.examined = true; SO243.learn("embroideredName", item); }
    return setup.t("story243.plush.inspected", { name: SO243.owner(item)?.firstName || "?" });
};
SO243.open = function (itemId) {
    const item = SO243.get(itemId);
    if (!SO243.playerHas(item) || !item.examined || item.opened) return null;
    const amount = Math.max(0, Number(item.contents.tokens) || 0);
    item.opened = true;
    item.contents.tokens = 0;
    setup.Economy.changeTokens(amount);
    SO243.learn("contents", item);
    SO243.event(item, "plushOpened", { player: true, truth: { moneyTaken: amount } });
    return setup.t("story243.plush.opened", { amount });
};
SO243.discard = function (itemId, destroy = false) {
    const item = SO243.get(itemId);
    if (!SO243.playerHas(item) || !SO243.removeFromBag(item)) return false;
    SO243.transfer(item, destroy ? { type: "destroyed" }
        : { type: "ground", locationKey: setup.Inventory.currentLocationKey() }, destroy ? "burned" : "discarded");
    if (destroy) SO243.event(item, item.kind === "debtNotebook" ? "notebookDestroyed" : "plushDestroyed", { player: true });
    return true;
};
SO243.returnTo = function (person) {
    const item = SO243.plush();
    if (!person || !item || ![item.childId, item.motherId].includes(person.id)
        || (SO243.childTaken(item) && person.id !== item.motherId)
        || !SO243.playerHas(item) || !SO243.removeFromBag(item)) return null;
    const childTaken = SO243.childTaken(item);
    const amount = Math.max(0, Math.floor(Number(item.contents.tokens) || 0));
    if (amount > 0) {
        const mother = SO243.parent(item);
        const wallet = setup.NPCEconomy.profile(mother);
        wallet.wallet = Math.min(setup.NPCEconomy.MAX_WALLET, Number(wallet.wallet) + amount);
    }
    item.contents.tokens = 0;
    // A toy handed to a bereaved mother must not be transferred to the
    // inventory of a permanently absent child.
    SO243.transfer(item, { type: "npc", id: childTaken ? item.motherId : item.childId }, "returned");
    if (item.gazetteRequested && setup.Rumours) {
        const facts = setup.Rumours.ensure().facts;
        const id = `plush-ad:${item.id}`;
        const index = facts.findIndex(entry => entry && entry.id === id);
        if (index >= 0) facts.splice(index, 1);
        // A paper already purchased stays true to its publication date.
        // Only future editions cease publishing the missing-object notice.
    }
    SO243.learn("returned", item);
    person.playerRelation = person.playerRelation || {};
    person.playerRelation.trust = Math.min(100, (Number(person.playerRelation.trust) || 0) + (amount ? 8 : 3));
    const child = SO243.owner(item);
    if (child) {
        child.state = child.state || {};
        if (child.state.lostBelonging) child.state.lostBelonging.distress = 0;
    }
    SO243.event(item, "plushReturned", { player: true, witnessIds: childTaken ? [item.motherId] : [item.childId, item.motherId],
        truth: { moneyReturned: amount, childAbsent: childTaken } });
    return setup.t(childTaken ? "story243.plush.returnedAfterLoss"
        : amount > 0 ? "story243.plush.returnedWithMoney" : "story243.plush.returnedWithoutMoney");
};
SO243.renderGround = function (container, locationKey) {
    const ground = SO243.groundAt(locationKey);
    if (!container || !ground.length || typeof document === "undefined") return false;
    const section = document.createElement("section");
    section.className = "central-action-group story-object-ground";
    const heading = document.createElement("h3");
    heading.textContent = setup.t(ground.some(item => item.kind === "debtNotebook")
        ? "story244.notebook.ground" : "story243.plush.groundTitle");
    section.appendChild(heading);
    ground.forEach(item => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "central-action";
        button.textContent = setup.t(item.kind === "debtNotebook"
            ? "story244.notebook.take" : "story243.plush.take");
        button.disabled = !setup.Inventory.canAdd(1);
        button.addEventListener("click", () => {
            if (SO243.take(item.id, locationKey)) {
                if (setup.Navigation && typeof setup.Navigation.refresh === "function" && typeof State !== "undefined")
                    setup.Navigation.refresh(State.passage);
            }
        });
        section.appendChild(button);
    });
    container.appendChild(section);
    return true;
};
SO243.renderInInventory = function (row, token, refresh) {
    const item = SO243.get(String(token).slice(6));
    if (!item || !SO243.playerHas(item) || typeof document === "undefined") return;
    const add = (key, handler, enabled = true) => {
        if (!enabled) return;
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = setup.t(key);
        button.addEventListener("click", () => {
            const message = handler();
            if (message) setup.Inventory.setResult("story243.plush.inventoryMessage", { text: message }, "neutral");
            refresh();
        });
        row.appendChild(button);
    };
    if (item.kind === "debtNotebook") {
        add("story244.notebook.read", () => setup.DebtNotebook.read(item.id));
        add("story244.notebook.discard", () => { SO243.discard(item.id); return null; });
        return;
    }
    add("story243.plush.inspect", () => SO243.inspect(item.id));
    add("story243.plush.open", () => SO243.open(item.id), item.examined && !item.opened);
    add("story243.plush.discard", () => SO243.discard(item.id));
    add("story243.plush.burn", () => SO243.discard(item.id, true), setup.Inventory.currentLocationKey() === SO243.FORGE);
};
SO243.talk = function (person, action) {
    const item = SO243.plush();
    if (!item || !person || ![item.childId, item.motherId].includes(person.id)) return null;
    if (action === "return") return { text: SO243.returnTo(person) || setup.t("story243.plush.talkUnavailable"), chronicle: false };
    const day=setup.WorldState.currentDay();
    const mode=SO243.childTaken(item) ? "loss" : "everyday";
    const last=Number(mode==="loss" ? item.lastMotherLossTalkDay : item.lastMotherTalkDay);
    if (person.id===item.motherId && Number.isFinite(last) && day-last<8) {
        const index=Math.floor(setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:story243:motherPause:${item.id}:${mode}:${day}`)*3);
        return {text:setup.t(`story243.plush.motherPause.${index}`),chronicle:false,
            _storyPlush243:{id:item.id,personId:person.id,open:false,rendered:false,pause:true}};
    }
    if (SO243.childTaken(item) && person.id === item.motherId) {
        const child = SO243.owner(item);
        const trust = Number(person.playerRelation?.trust || 0);
        const known = SO243.knows("loss") || SO243.knows("embroideredName")
            || Boolean(setup.Rumours.knowledge(`plush:${item.id}`));
        if (!known && trust < 15) return { text: setup.t("story243.plush.talkGuarded"), chronicle: false };
        const toyAtHome = item.holder?.type === "npc" && item.holder.id === item.motherId;
        const toyWithChild = item.holder?.type === "npc" && item.holder.id === item.childId;
        const key = toyAtHome ? "story243.plush.childTakenToyReturned"
            : toyWithChild ? "story243.plush.childTakenWithToy" : "story243.plush.childTaken";
        const text = setup.t(key, { name: SO243.name(child) });
        return { text, chronicle: false, _storyPlush243: {
            id: item.id, personId: person.id, open: true, knowsMoney: false,
            missingId: child.id, missingEventId: `burner200:taken:${child.disappearance.dueDay}:${child.id}`,
            rendered: false
        }};
    }
    if (item.holder.type === "npc" && item.holder.id === item.childId) {
        return { text: setup.t(item.opened ? "story243.plush.afterReturnNoMoney" : "story243.plush.afterReturn"), chronicle: false };
    }
    const isChild = person.id === item.childId;
    const known = SO243.knows("loss") || SO243.knows("embroideredName")
        || Boolean(setup.Rumours.knowledge(`plush:${item.id}`));
    const trust = Number(person.playerRelation?.trust || 0);
    const urgent = setup.WorldState.currentDay() >= item.createdDay + 4;
    const open = known || urgent || trust >= 15 || setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:story243:plush:talk:${item.id}:${person.id}:${setup.WorldState.currentDay()}`) < 0.36;
    const key = !open ? "story243.plush.talkGuarded" : isChild ? "story243.plush.talkChild" :
        trust >= 22 ? "story243.plush.talkMotherPrivate" : "story243.plush.talkMother";
    return { text: setup.t(key), chronicle: false,
        _storyPlush243: { id: item.id, personId: person.id, open,
            knowsMoney: open && !isChild && trust >= 22, rendered: false } };
};
SO243.observeDisplayed = function (result, visibleText) {
    const meta = result && result._storyPlush243;
    if (!meta || meta.rendered || String(result.text || "") !== String(visibleText || "")) return false;
    const item = SO243.get(meta.id);
    if (!item || ![item.childId, item.motherId].includes(meta.personId)) return false;
    meta.rendered = true;
    if (meta.personId===item.motherId && !meta.pause) {
        if (meta.missingEventId) item.lastMotherLossTalkDay=setup.WorldState.currentDay();
        else item.lastMotherTalkDay=setup.WorldState.currentDay();
    }
    // A spontaneous memory is acknowledged only after it was displayed.
    // The next conversation must not silently mark an unseen fact as heard.
    if (meta.spontaneous) item.lastSpontaneousLossDay = setup.WorldState.currentDay();
    if (meta.open) {
        SO243.learn("loss", item);
        if (meta.knowsMoney) SO243.learn("moneyClaim", item);
        // The player's knowledge is updated only after the mother's actual
        // words have appeared, not when a conversation option is previewed.
        if (meta.missingEventId && setup.EventLedger.findRecord(meta.missingEventId)) {
            const missing = setup.NPCState.personById(meta.missingId);
            if (missing) setup.NPC.revealPublicName(missing);
            setup.EventLedger.teach(meta.missingEventId, "player", {
                sourceId: meta.personId, evidenceKind: "testimony", firsthand: true,
                level: 1, reliability: "testimony"
            });
        }
        setup.EventLedger.teach(`story-object:${item.id}:plushLost`, "player", {
            sourceId: meta.personId, evidenceKind: "testimony", reliability: "personalAccount",
            key: meta.knowsMoney ? "story243.plush.talkMotherPrivate" :
                meta.personId === item.childId ? "story243.plush.talkChild" : "story243.plush.talkMother"
        });
    }
    return true;
};
setup.ConversationProviders.register({ id: "story-objects-243", priority: 12,
    // Ordinary conversation with the child's mother may mention the loss.
    // This does not hand the player omniscient knowledge: only the rendered
    // speech teaches the actual disappearance recorded in EventLedger.
    decorateResult(person, result) {
        const item = SO243.plush();
        if (!item || !person || person.alive === false || person.id !== item.motherId
            || !SO243.childTaken(item) || !result || result.mode || result.endConversation
            || !["bastion", "wellbeing"].includes(result._ordinaryTopic247)
            || result._npcPrivate245 || result._npcStoryVoice || result._npcBiography248
            || result._npcLivedReaction || result._npcStoryBridge247
            || result._eventLedgerConversation || result._storyPlush243 || result._burner200Family)
            return null;
        const day = setup.WorldState.currentDay();
        if (day - Number(item.lastSpontaneousLossDay || -100) < 12
            || Number(person.playerRelation?.trust || 0) < 15
            || Number(person.playerRelation?.familiarity || 0) < 4) return null;
        if (setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:story243:motherLoss:${item.id}:${day}`) >= 0.38)
            return null;
        const response = SO243.talk(person, "ask");
        if (!response?._storyPlush243?.missingEventId) return null;
        const text = `${String(result.text || "").trim()}\n\n${response.text}`.trim();
        return {...result, text,
            _storyPlush243:{...response._storyPlush243, spontaneous:true}};
    },
    actionGroups(person) {
        const item = SO243.plush();
        if (!item || !person || ![item.childId, item.motherId].includes(person.id)) return [];
        const actions = [{ id: "storyPlush243:ask", label: setup.t((SO243.knows("loss") || Boolean(setup.Rumours.knowledge(`plush:${item.id}`)))
            ? "story243.plush.askKnown" : "story243.plush.ask") }];
        if (SO243.playerHas(item)) actions.push({ id: "storyPlush243:return", label: setup.t("story243.plush.give") });
        return [{ headingKey: "conversation.category.discussion", actions }];
    },
    resolveAction(person, id) {
        if (id === "storyPlush243:ask") return SO243.talk(person, "ask");
        if (id === "storyPlush243:return") return SO243.talk(person, "return");
        return undefined;
    }
});
if (setup.WorldTimeHooks) setup.WorldTimeHooks.register("storyObjects243", () => SO243.onDay(), 24);

const story243Texts = {
    fr: {
        "story243.plush.item": "Vieille peluche",
        "story243.plush.found": "En d\u00e9gageant la presse, vous avez aper\u00e7u une peluche coinc\u00e9e entre les barreaux. Vous l'avez gliss\u00e9e dans votre sac.",
        "story243.plush.left": "Une vieille peluche est coinc\u00e9e sous la presse. Votre sac est plein. Vous la laissez l\u00e0, pour le moment.",
        "story243.plush.groundTitle": "Objet remarqu\u00e9 dans la forge",
        "story243.plush.take": "Ramasser la vieille peluche",
        "story243.plush.inspect": "Examiner",
        "story243.plush.open": "D\u00e9faire une couture",
        "story243.plush.discard": "Abandonner",
        "story243.plush.burn": "Jeter au feu",
        "story243.plush.inventoryMessage": "{text}",
        "story243.plush.inspected": "Un pr\u00e9nom est brod\u00e9 dans le dos : {name}. Une couture semble plus \u00e9paisse que les autres.",
        "story243.plush.opened": "Sous une couture grossi\u00e8re, vous d\u00e9couvrez {amount} jetons, soigneusement cach\u00e9s.",
        "story243.plush.rumour": "Il paraît que {mother} cherche une peluche perdue par sa fille. Elle a déjà retourné la moitié des ateliers.",
        "story243.plush.rumourVague": "Une femme des quartiers bas cherche un vieux jouet perdu. Personne ne sait pourquoi elle y tient tant.",
        "story243.plush.ask": "Lui demander comment se passe la vie \u00e0 la maison",
        "story243.plush.askKnown": "Revenir sur la disparition de la peluche",
        "story243.plush.give": "Rendre la vieille peluche",
        "story243.plush.talkGuarded": "\u00ab Ce sont des histoires de chez nous. Laissez \u00e7a. \u00bb",
        "story243.plush.talkChild": "« J'avais une peluche. Je l'ai perdue, je crois que c'est vers les ateliers. Maman a crié très fort. Je veux pas rentrer sans. »",
        "story243.plush.talkMother": "\u00ab Ma fille a encore perdu quelque chose. Depuis, les jetons nous manquent. Je lui ai cri\u00e9 dessus. Vous voulez quoi, que je sois fi\u00e8re ? \u00bb",
        "story243.plush.talkMotherPrivate": "\u00ab Il y avait quelques jetons cach\u00e9s dans son jouet. Elle l'a perdu. Je me suis emport\u00e9e contre elle. Je ne sais plus comment payer. Ne r\u00e9p\u00e9tez pas \u00e7a. \u00bb",
        "story243.plush.returnedWithMoney": "La peluche et les économies rentrent à la maison. La mère compte les jetons deux fois avant de vous dire merci.",
        "story243.plush.returnedWithoutMoney": "La peluche est rendue. L'enfant la serre contre elle. Sa mère passe le doigt sur la couture, là où étaient les jetons, et ne dit rien.",
        "story243.plush.talkUnavailable": "Vous ne pouvez plus rendre cet objet.",
        "story243.plush.buyBack": "Racheter la vieille peluche ({price} jetons)",
        "story243.plush.afterReturn": "La petite a retrouvé sa peluche et ne la lâche plus. Sa mère la regarde faire sans rien dire, comme si elle ne savait plus par où commencer.",
        "story243.plush.afterReturnNoMoney": "La peluche est revenue, mais pas les économies. La colère n’est pas tombée.",
    },
    en: {
        "story243.plush.item":"Old stuffed toy", "story243.plush.found":"While clearing the press, you spot an old stuffed toy wedged between two bars. You put it in your bag.",
        "story243.plush.left":"An old stuffed toy is wedged under the press. Your bag is full. You leave it there for now.",
        "story243.plush.groundTitle":"Something noticed at the forge", "story243.plush.take":"Pick up the old toy",
        "story243.plush.inspect":"Examine", "story243.plush.open":"Unpick a seam", "story243.plush.discard":"Leave behind", "story243.plush.burn":"Throw in the furnace",
        "story243.plush.inventoryMessage":"{text}",
        "story243.plush.inspected":"A first name is stitched into its back: {name}. One seam looks unusually thick.",
        "story243.plush.opened":"Under a crude seam, you find {amount} tokens carefully hidden away.",
        "story243.plush.rumour":"People say {mother} is looking for her daughter's lost stuffed toy. She's already turned half the workshops upside down.",
        "story243.plush.rumourVague":"A woman in the lower quarters is looking for an old toy. Nobody knows why it matters so much.",
        "story243.plush.ask":"Ask how things are at home", "story243.plush.askKnown":"Ask about the missing toy", "story243.plush.give":"Give back the old toy",
        "story243.plush.talkGuarded":"\u201cThat's our business. Leave it alone.\u201d",
        "story243.plush.talkChild":"“I had a stuffed toy. I lost it, I think it was by the workshops. Mum shouted really loud. I don't want to go home without it.”",
        "story243.plush.talkMother":"\u201cMy daughter has lost something again. We have hardly any tokens left. I shouted at her. Do you want me to feel proud?\u201d",
        "story243.plush.talkMotherPrivate":"\u201cThere were tokens sewn into her toy. She lost it. I lost my temper and took it out on her. I don't know how I'll pay. Don't spread this.\u201d",
        "story243.plush.returnedWithMoney":"The toy and the savings go back home. The mother counts the tokens twice before she thanks you.",
        "story243.plush.returnedWithoutMoney":"The toy is returned. The child hugs it tight. Her mother runs a finger along the seam where the tokens used to be and says nothing.",
        "story243.plush.talkUnavailable":"You can no longer return this item.", "story243.plush.buyBack":"Buy back the old toy ({price} tokens)",
        "story243.plush.afterReturn": "The little girl has her toy back and won't let go of it. Her mother watches without a word, as if she doesn't know where to start.",
        "story243.plush.afterReturnNoMoney": "The toy came back, but the savings did not. The anger has not faded.",
    },
    es: {
        "story243.plush.item":"Peluche vieja", "story243.plush.found":"Al limpiar la prensa, ves una peluche atrapada entre los barrotes. La guardas en tu bolso.",
        "story243.plush.left":"Hay una peluche atrapada bajo la prensa. No tienes espacio; la dejas por ahora.",
        "story243.plush.groundTitle":"Objeto visto en la forja", "story243.plush.take":"Recoger la peluche",
        "story243.plush.inspect":"Examinar", "story243.plush.open":"Abrir una costura", "story243.plush.discard":"Dejarla", "story243.plush.burn":"Arrojar al fuego",
        "story243.plush.inventoryMessage":"{text}", "story243.plush.inspected":"En la espalda aparece bordado un nombre: {name}. Una costura es demasiado gruesa.",
        "story243.plush.opened":"Bajo la costura encuentras {amount} fichas escondidas.",
        "story243.plush.rumour":"Dicen que {mother} busca el peluche perdido de su hija. Ya ha puesto patas arriba la mitad de los talleres.",
        "story243.plush.rumourVague":"Una mujer del barrio bajo busca un juguete viejo. Nadie sabe por que le importa tanto.",
        "story243.plush.ask":"Preguntar como van las cosas en casa", "story243.plush.askKnown":"Preguntar por la peluche perdida", "story243.plush.give":"Devolver la peluche",
        "story243.plush.talkGuarded":"\u00abEso es cosa nuestra. Dejalo estar.\u00bb",
        "story243.plush.talkChild":"«Tenía un peluche. Lo perdí, creo que por los talleres. Mamá gritó muy fuerte. No quiero volver sin él.»",
        "story243.plush.talkMother":"\u00abMi hija ha vuelto a perder algo. Nos faltan fichas. Le grite. \u00bfQuieres que me enorgullezca?\u00bb",
        "story243.plush.talkMotherPrivate":"\u00abHabia fichas escondidas en el juguete. Lo perdio. Perdí la paciencia y descargué mi rabia contra ella. No se como pagare. No lo cuentes.\u00bb",
        "story243.plush.returnedWithMoney":"El peluche y los ahorros vuelven a casa. La madre cuenta las fichas dos veces antes de darte las gracias.",
        "story243.plush.returnedWithoutMoney":"El peluche vuelve a su dueña. La niña lo abraza. Su madre pasa el dedo por la costura, donde estaban las fichas, y no dice nada.",
        "story243.plush.talkUnavailable":"Ya no puedes devolverla.", "story243.plush.buyBack":"Recuperar la peluche ({price} fichas)",
        "story243.plush.afterReturn": "La pequeña ha recuperado su peluche y no lo suelta. Su madre la mira sin decir nada, como si no supiera por dónde empezar.",
        "story243.plush.afterReturnNoMoney": "La peluche volvió, pero no los ahorros. El enfado continúa.",
    },
    hu: {
        "story243.plush.item":"R\u00e9gi pl\u00fcssfigura", "story243.plush.found":"A pr\u00e9s tiszt\u00edt\u00e1sa k\u00f6zben egy r\u00e9gi pl\u00fcssfigur\u00e1t tal\u00e1lsz a rudak k\u00f6z\u00f6tt. A t\u00e1sk\u00e1dba teszed.",
        "story243.plush.left":"A pr\u00e9s alatt egy pl\u00fcssfigura szorult be. Nincs hely a t\u00e1sk\u00e1dban, ez\u00e9rt otthagyod.",
        "story243.plush.groundTitle":"\u00c9szrevett t\u00e1rgy a kov\u00e1csm\u0171helyben", "story243.plush.take":"Felvenni a pl\u00fcssfigur\u00e1t",
        "story243.plush.inspect":"Megvizsg\u00e1lni", "story243.plush.open":"Felbontani egy varr\u00e1st", "story243.plush.discard":"Otthagyni", "story243.plush.burn":"T\u0171zbe dobni",
        "story243.plush.inventoryMessage":"{text}", "story243.plush.inspected":"Egy keresztn\u00e9v van r\u00e1h\u00edmezve: {name}. Az egyik varr\u00e1s gyan\u00fasan vastag.",
        "story243.plush.opened":"A varr\u00e1s alatt {amount} elrejtett zsetont tal\u00e1lsz.",
        "story243.plush.rumour":"Azt beszélik, hogy {mother} a lánya elveszett plüssállatát keresi. Már a fél műhelynegyedet felforgatta.",
        "story243.plush.rumourVague":"Egy asszony a r\u00e9gi j\u00e1t\u00e9kot keresi az als\u00f3negyedben. Nem tudni, mi\u00e9rt fontos neki.",
        "story243.plush.ask":"Megk\u00e9rdezni, hogy megy otthon", "story243.plush.askKnown":"R\u00e1k\u00e9rdezni az elveszett j\u00e1t\u00e9kra", "story243.plush.give":"Visszaadni a pl\u00fcssfigur\u00e1t",
        "story243.plush.talkGuarded":"\u201eEz a mi dolgunk. Ne avatkozz bele.\u201d",
        "story243.plush.talkChild":"„Volt egy plüssöm. Elvesztettem, azt hiszem, a műhelyeknél. Anya nagyon kiabált. Nem akarok nélküle hazamenni.”",
        "story243.plush.talkMother":"\u201eA l\u00e1nyom megint elvesztett valamit. Alig maradt p\u00e9nz\u00fcnk. R\u00e1kiab\u00e1ltam. Mit v\u00e1rsz t\u0151lem? M\u00e1r a szomsz\u00e9dok is hallott\u00e1k a veszeked\u00e9st.\u201d",
        "story243.plush.talkMotherPrivate":"\u201eP\u00e9nzt varrtam a j\u00e1t\u00e9k\u00e1ba. Elvesztette. Elvesztettem a t\u00fcrelmem, \u00e9s rajta t\u00f6lt\u00f6ttem ki a d\u00fch\u00f6met. Nem tudom, mib\u0151l fizetek. Ne mondd el m\u00e1snak.\u201d",
        "story243.plush.returnedWithMoney":"A plüss és a megtakarítás hazakerül. Az anya kétszer is megszámolja a zsetonokat, mielőtt megköszönné.",
        "story243.plush.returnedWithoutMoney":"A plüss visszakerül. A gyerek magához szorítja. Az anyja végighúzza az ujját a varraton, ahol a zsetonok voltak, és nem szól semmit.",
        "story243.plush.talkUnavailable":"Ezt a t\u00e1rgyat m\u00e1r nem adhatod vissza.", "story243.plush.buyBack":"Visszav\u00e1s\u00e1rolni ({price} zseton)",
        "story243.plush.afterReturn": "A kislány visszakapta a plüssét, és nem engedi el. Az anyja szó nélkül nézi, mintha nem tudná, hol kezdje.",
        "story243.plush.afterReturnNoMoney": "A játék visszakerült, de a megtakarítás nem. A harag megmaradt.",
    }
};
for (const [language, table] of Object.entries(story243Texts)) Object.assign(setup.translations[language], table);
const plushMotherPause008={
 fr:["« Nous avons déjà parlé de cette peluche. Pas aujourd'hui, je vous en prie. »","« Rien de nouveau à propos du jouet. Laissez-moi travailler. »","« Chaque fois que vous me croisez, c'est cette peluche. Je n'ai plus la force. »"],
 en:["“We've already talked about that toy. Not today, please.”","“There's nothing new about it. Let me get on with my work.”","“Every time you see me, it's that toy. I haven't got the strength any more.”"],
 es:["«Ya hemos hablado de ese juguete. Hoy no, por favor.»","«No hay novedades sobre el peluche. Déjeme trabajar.»","«Cada vez que me ve, es ese peluche. Ya no tengo fuerzas.»"],
 hu:["„Már beszéltünk arról a játékról. Ma inkább ne.”","„Nincs új hír a plüssállatról. Hadd dolgozzak.”","„Valahányszor találkozunk, mindig ez a plüssállat. Nincs már hozzá erőm.”"]
};
for (const [lang,lines] of Object.entries(plushMotherPause008))
    lines.forEach((line,i)=>setup.translations[lang][`story243.plush.motherPause.${i}`]=line);



// A missing child changes the actual loss story: no statement that the child
// is still waiting for their toy, and no inventory transfer to an absent NPC.
const plushAbsence204 = {
    fr: {
        childTaken: "« Ils ont emmené {name}. La veille, je lui criais dessus pour cette peluche. Pour une peluche. »",
        childTakenWithToy: "« {name} avait retrouvé sa peluche. Les Brûleurs l'ont emmenée quand même. Je ne sais pas où elle est maintenant. »",
        childTakenToyReturned: "« La peluche est revenue chez nous. Pas {name}. Je n'arrive pas à regarder ce jouet. »",
        returnedAfterLoss: "Vous rendez la peluche à sa mère. L'enfant n'est plus là pour la reprendre."
    },
    en: {
        childTaken: "“They took {name}. The day before, I was shouting at her over that toy. Over a toy.”",
        childTakenWithToy: "“{name} had found her toy again. The Burners took her anyway. I don't know where she is now.”",
        childTakenToyReturned: "“The toy came home. {name} did not. I cannot bear to look at it.”",
        returnedAfterLoss: "You give the toy back to her mother. The child is no longer here to take it."
    },
    es: {
        childTaken: "«Se llevaron a {name}. El día antes le estaba gritando por ese peluche. Por un peluche.»",
        childTakenWithToy: "«{name} había recuperado su peluche. Los Quemadores se la llevaron igualmente. No sé dónde está ahora». ",
        childTakenToyReturned: "«El peluche volvió a casa. {name} no. No soporto mirarlo». ",
        returnedAfterLoss: "Devuelves el peluche a su madre. La niña ya no está aquí para recibirlo."
    },
    hu: {
        childTaken: "„Elvitték a lányomat: {name}. Előző nap még kiabáltam vele a plüssállat miatt. Egy plüssállat miatt.”",
        childTakenWithToy: "„{name} már megtalálta a plüssjátékát, amikor az Égetők elvitték. Azóta nem tudom, hol van.”",
        childTakenToyReturned: "„A plüssjáték hazakerült, de {name} nem. Ránézni sem bírok.”",
        returnedAfterLoss: "Visszaadod a plüssjátékot az édesanyjának. A kislány már nincs itt, hogy átvegye."
    }
};
Object.entries(plushAbsence204).forEach(([lang, values]) =>
    Object.entries(values).forEach(([key, value]) => {
        setup.translations[lang][`story243.plush.${key}`] = value.trim();
    }));
