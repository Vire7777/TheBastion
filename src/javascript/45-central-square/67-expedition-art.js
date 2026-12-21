"use strict";

/* SOUPIR: The Bastion v0.2.108 — expedition-born materials and overlooked art.
 * No periodic generation, no Burner convoy cargo, no fabricated collector.
 * Every unit is fixed when an actual successful return report is recorded.
 * Outstanding stock remains serialisable; hidden value never rerolls on visit.
 */
setup.ExpeditionArt = setup.ExpeditionArt || {};
(() => {
    const E = setup.ExpeditionArt;
    const A = setup.ArtCareer;
    const X = setup.ExpeditionYard = setup.ExpeditionYard || {};
    const hash = value => (setup.Utils.stringHash(String(value)) >>> 0);
    const total = obj => Object.values(obj || {}).reduce((sum, value) => sum + Math.max(0, Number(value) || 0), 0);
    E.ALLOWED = Object.freeze(["salvageSweep", "scoutRecon"]);
    E.SUCCESS = Object.freeze(["exceptional", "success"]);
    E.SHELF_RELIC_CAP = 18;
    E.SHELF_SCRAP_CAP = 24;
    E.SPECIAL_RATE = 12; // exactly 12 in each hundred consecutive arrivals
    E.isArtisticUnit = market => {
        market.art108Serial = Math.max(0, Math.floor(Number(market.art108Serial) || 0)) + 1;
        const marked = ((market.art108Serial * 37 + 17) % 100) < E.SPECIAL_RATE;
        market.art108Arrivals = Math.max(0, Number(market.art108Arrivals) || 0) + 1;
        if (marked) market.art108Highlights = Math.max(0, Number(market.art108Highlights) || 0) + 1;
        return marked;
    };
    E.canRecognize = () => A.hasArtMind() || A.skill("appraisal") >= 4;
    E.insightIcon = () => A.hasArtMind() ? "💎" : "👁";
    E.canKeepFind = () => A.state().works.filter(work => !["sold","gifted"].includes(work.status)).length < 18;
    E.keepFind = (id, price, sourceReportId) => {
        if (!E.canRecognize() || !E.canKeepFind() || !setup.Items.get(id)) return null;
        const s = A.state();
        s.serial += 1;
        const quality = setup.Utils.clamp(2 + Math.floor(A.skill("appraisal") / 5) +
            (hash(`${id}:${s.serial}:${sourceReportId}:find`) % 3), 2, 5);
        const work = {
            id:`w${s.serial}`, kind:"foundRelic", recipe:"recoveredRelic", sourceItemId:id,
            paidPrice:Math.max(1, Math.floor(Number(price) || 1)), quality,
            madeDay:A.day(), originReportId:String(sourceReportId || ""),
            status:"home", contract:null, buyerId:null, sellerId:null, lastPrice:0, announced:false
        };
        s.works.push(work);
        if (!A.placeWork(work)) {s.works.pop();s.serial--;return null;}
        return work;
    };
    E.relicUnits = market => Object.values(market.stock || {}).reduce((sum, listing) => sum +
        Math.max(0, Number(listing?.quantity) || 0), 0);
    E.toLots = (listing, id) => {
        if (Array.isArray(listing.lots)) return listing.lots;
        // Existing v107 offers in an old save are retained as genuine units.
        listing.lots = Array.from({length:Math.min(12, Math.max(0, Math.floor(Number(listing.quantity) || 0)))}, () =>
            ({price:Math.max(1, Number(listing.price) || Number(X.RELICS[id]?.price) || 1),
                artistic:false, reportId:"v107"}));
        listing.quantity = listing.lots.length;
        return listing.lots;
    };
    E.offShelfRelic = market => {
        let chosenId = null, earliest = Infinity;
        for (const [id, listing] of Object.entries(market.stock || {})) {
            const lot = E.toLots(listing, id)[0];
            if (!lot) continue;
            const rank = Number(lot.serial) || 0;
            if (rank < earliest) { earliest = rank; chosenId = id; }
        }
        if (!chosenId) return;
        const listing = market.stock[chosenId];
        listing.lots.shift();
        market.backroom = market.backroom || {};
        market.backroom[chosenId] = Math.max(0, Number(market.backroom[chosenId]) || 0) + 1;
        listing.quantity = listing.lots.length;
        if (listing.quantity) listing.price = listing.lots[0].price;
        // Unit remains counted in the back room, not offered again.
    };
    E.addRelic = (market, id, reportId) => {
        const definition = X.RELICS[id];
        if (!definition) return false;
        while (E.relicUnits(market) >= E.SHELF_RELIC_CAP) E.offShelfRelic(market);
        const price = Math.max(8, Math.round(Number(definition.price) * (86 + hash(`${reportId}:${id}:price`) % 27) / 100));
        const artistic = E.isArtisticUnit(market);
        const listing = market.stock[id] || {price, quantity:0, lots:[]};
        const lots = E.toLots(listing, id);
        lots.push({price, artistic, reportId, serial:market.art108Serial});
        listing.quantity = lots.length;
        listing.price = lots[0].price;
        market.stock[id] = listing;
        return true;
    };
    E.offShelfScrap = s => {
        const id = Object.keys(s.yardStock || {}).find(key => Number(s.yardStock[key]) > 0);
        if (!id) return;
        s.yardStock[id] -= 1;
        s.yardBackroom[id] = Math.max(0, Number(s.yardBackroom[id]) || 0) + 1;
        if (Number(s.yardSpecials[id]) > s.yardStock[id]) s.yardSpecials[id] -= 1;
    };
    E.addScrap = (s, market, id) => {
        if (!A.YARD_IDS.includes(id)) return false;
        while (total(s.yardStock) >= E.SHELF_SCRAP_CAP) E.offShelfScrap(s);
        const artistic = E.isArtisticUnit(market);
        s.yardStock[id] = Math.max(0, Number(s.yardStock[id]) || 0) + 1;
        if (artistic) s.yardSpecials[id] = Math.max(0, Number(s.yardSpecials[id]) || 0) + 1;
        return true;
    };
    E.onReport = (report, entry) => {
        if (!report || !entry || !E.ALLOWED.includes(entry.manifestId) ||
            !E.SUCCESS.includes(report.outcome) || report.expeditionId !== entry.id) return false;
        const market = X.ensure({skipRelics:true}).relicMarket;
        market.receivedExpeditions108 = Array.isArray(market.receivedExpeditions108) ? market.receivedExpeditions108 : [];
        const key = String(report.id || `report-${entry.id}`);
        if (entry.art108Delivered || market.receivedExpeditions108.includes(key)) return false;
        const s = A.state();
        const salvageCount = 4 + (hash(`${key}:salvage`) % 3); // 4–6 materials per successful return
        const relicCount = 1 + (hash(`${key}:relics`) % 3); // 1–3 curiosities
        for (let i = 0; i < salvageCount; i++) {
            const roll = hash(`${key}:scrap:rarity:${i}`) % 100;
            const pool = roll < 14 ? ["mechanicalParts", "radioShell", "deadTelephone"]
                : ["scrapCloth", "wire", "salvagedMetal", "glassMarbles", "dentedBowl"];
            const id = pool[hash(`${key}:scrap:${i}`) % pool.length];
            E.addScrap(s, market, id);
        }
        const relicIds = Object.keys(X.RELICS);
        for (let i = 0; i < relicCount; i++) {
            const id = relicIds[hash(`${key}:relic:${i}`) % relicIds.length];
            E.addRelic(market, id, key);
        }
        market.lastArrival108 = {reportId:key, manifestId:entry.manifestId, returnAbsolute:report.returnAbsolute,
            scraps:salvageCount, relics:relicCount};
        market.offeringCount = Object.values(market.stock).filter(x => Number(x.quantity) > 0).length;
        s.lastYardArrivalId = key;
        entry.art108Delivered = true;
        market.receivedExpeditions108.push(key);
        if (market.receivedExpeditions108.length > 128) market.receivedExpeditions108.shift();
        report.art108Cargo = {scraps:salvageCount, relics:relicCount};
        return true;
    };
})();

/* v0.2.123 — Art salvage is real timed scavenging, not free stock on visit.
 * Ordinary pieces circulate through small daily lots at two existing venues.
 * Valuable old-world curiosities remain the province of expedition returns;
 * all state is serializable through WorldState for save/load and beta telemetry.
 */
setup.ArtSites = setup.ArtSites || {};
(() => {
    const R = setup.ArtSites, A = setup.ArtCareer;
    const hash = value => setup.Utils.stringHash(String(value)) >>> 0;
    R.COMMON = Object.freeze(["scrapCloth", "wire", "salvagedMetal", "glassMarbles", "dentedBowl"]);
    // v0.2.130: no daily cap; each independent attempt still costs 15 minutes.
    R.SCAVENGE_MINUTES = 15;
    // v0.3.31: eight distinct art components, three discoverable at each
    // of the four scavenging sites. Four common components can be found in
    // two sites; the other four are tied to one location each.
    R.SITES = Object.freeze({
        warehouses: {passage:"BastionWarehouses", location:7, source:"warehouses", parts:["scrapCloth", "wire", "dentedBowl"]},
        forge: {passage:"BastionWorkshopsForge", location:8, source:"workshops", parts:["wire", "salvagedMetal", "mechanicalParts"]},
        presses: {passage:"BastionMyceliumWorks", location:6, source:"mycelium", parts:["scrapCloth", "salvagedMetal", "glassMarbles"]},
        // The yard still favours ordinary mechanisms over unusual old-world
        // finds (3:2:1); 'parts' lists unique IDs, not lottery tickets.
        yard: {passage:"BastionExpeditionYard", location:2, source:"expedition",
            parts:["mechanicalParts", "radioShell", "deadTelephone"],
            weights:{mechanicalParts:3, radioShell:2, deadTelephone:1}}
    });
    R.pickPart = site => {
        const def = R.SITES[site];
        if (!def?.parts?.length) return null;
        const weight = id => Math.max(1, Math.floor(Number(def.weights?.[id]) || 1));
        const totalWeight = def.parts.reduce((sum,id) => sum + weight(id), 0);
        let choice = setup.Utils.randomInt(0, totalWeight - 1);
        for (const id of def.parts) {
            choice -= weight(id);
            if (choice < 0) return id;
        }
        return def.parts[def.parts.length - 1];
    };
    R.state = () => {
        const s = setup.WorldState.section("artSalvage123", {
            day:0, dailyAttempts:0, attempts:0, finds:0, siteAttempts:{}, last:null, shopDays:{}, shopStock:{}
        });
        if (!s.shopDays || typeof s.shopDays !== "object") s.shopDays = {};
        if (!s.shopStock || typeof s.shopStock !== "object") s.shopStock = {};
        if (!s.siteAttempts || typeof s.siteAttempts !== "object") s.siteAttempts = {};
        if (!Number.isFinite(Number(s.dailyAttempts))) s.dailyAttempts = 0;
        return s;
    };
    R.resetDaily = () => {
        const s = R.state(), day = A.day();
        if (s.day !== day) { s.day = day; s.dailyAttempts = 0; s.siteAttempts = {}; }
        return s;
    };
    R.atSite = site => {
        const def = R.SITES[site];
        if (!def || State.passage !== def.passage || Number(setup.WorldState.locationId()) !== def.location) return false;
        if (site === "warehouses") return Boolean(setup.Warehouses?.canFit?.(15));
        if (site === "forge") return Boolean(setup.Workshops?.canFit?.(15));
        if (site === "presses") return Boolean(setup.MyceliumWorks?.canFit?.(15));
        // Yard rummaging is available during the ordinary public opening hours.
        return Boolean(setup.ExpeditionYard?.isOpen?.() &&
            setup.WorldState.minuteOfDay() + R.SCAVENGE_MINUTES <= setup.ExpeditionYard.CLOSE_MINUTE);
    };
    // Daily attempts remain tracked for beta telemetry and old-save compatibility,
    // but never prevent a new search. Only location/time and inventory space matter.
    R.canScavenge = site => {
        if (!R.atSite(site)) return false;
        R.resetDaily(); // Keep the counter, never use it as a fixed quota.
        if (Number(setup.PlayerState?.hunger?.()||0)>=85 || Number(setup.PlayerState?.fatigue?.()||0)>=85)
            return false; // Too exhausted or hungry to keep digging.
        return Boolean(setup.Inventory?.canAdd?.(1));
    };
    // v0.2.133: identical success probability at all FOUR sites. Only the
    // location-specific item pool differs, never the chance of a successful search.
    // Observing clues and knowing how to salvage both matter. Keep the
    // existing Observation and Artistic Mind bonuses; add actual Scavenging.
    R.findChance = site => {
        const base=Math.min(88, 16 + Math.max(0,A.skill("observation"))*11
            + Math.max(0,A.skill("scavenging"))*8 + (A.hasArtMind()?24:0));
        if (!site || !R.SITES[site]) return base;
        const attempts=Math.max(0,Math.floor(Number(R.resetDaily().siteAttempts[site])||0));
        // Each area can be searched again and again, but the easy finds run
        // out during the day. Never a hard "six searches" limit.
        return Math.max(2,Math.round(base*Math.pow(0.86,attempts)));
    };
    // v0.2.138: distinguish an ordinary closing-time or inventory block from a
    // fictitious daily quota. This is a UI diagnosis, never a new gameplay gate.
    R.openingHours = site => {
        const venue = site === "warehouses" ? setup.Warehouses
            : site === "forge" ? setup.Workshops
            : site === "presses" ? setup.MyceliumWorks
            : site === "yard" ? setup.ExpeditionYard : null;
        return venue ? {open:Number(venue.OPEN_MINUTE), close:Number(venue.CLOSE_MINUTE)} : null;
    };
    R.blockedReason = site => {
        const def = R.SITES[site];
        if (!def || State.passage !== def.passage || Number(setup.WorldState.locationId()) !== def.location)
            return setup.t("art123.scavenge.blocked.place");
        if (!R.atSite(site)) {
            if (site === "yard" && setup.ExpeditionYard?.isTemporarilyClosed?.())
                return setup.t("expedition.closed.blocked");
            const hours = R.openingHours(site);
            const clock = minute => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
            return hours ? setup.t("art123.scavenge.blocked.hours", {
                open:clock(hours.open), last:clock(hours.close - R.SCAVENGE_MINUTES)
            }) : setup.t("art123.scavenge.blocked.place");
        }
        if (!setup.Inventory?.canAdd?.(1))
            return setup.t("inventory.full", {count:setup.Inventory.count(), capacity:setup.Inventory.capacity()});
        if (Number(setup.PlayerState?.hunger?.()||0)>=85 || Number(setup.PlayerState?.fatigue?.()||0)>=85)
            return setup.t("art123.scavenge.blocked.exhausted");
        return "";
    };
    R.scavenge = site => {
        if (!R.canScavenge(site)) return null;
        const chance = R.findChance(site);
        const activity = setup.GameTime.advance(R.SCAVENGE_MINUTES, {source:`art123:scavenge:${site}`});
        if (activity?.interrupted || setup.GameTime.terminalState()) return null;
        const s = R.resetDaily(), def = R.SITES[site];
        s.dailyAttempts += 1;
        s.siteAttempts[site] = Math.max(0,Number(s.siteAttempts[site])||0) + 1;
        s.attempts = Math.max(0, Number(s.attempts) || 0) + 1;
        const roll = setup.Utils.randomInt(1, 100);
        const success = roll <= chance;
        let id = null;
        if (success) {
            id = R.pickPart(site);
            if (!setup.Inventory.addItem(id, {silent:true})) id = null;
            else s.finds = Math.max(0, Number(s.finds) || 0) + 1;
        }
        const outcome = {site, day:A.day(), found:Boolean(id), id, roll, chance};
        s.last = outcome;
        if (setup.ActionResults?.note) {
            setup.ActionResults.note({
                key: outcome.found ? "art123.scavenge.found" : "art123.scavenge.none",
                values: outcome.found ? { item: setup.Inventory.itemName(outcome.id) } : {},
                tone: outcome.found ? "good" : "neutral", _actionResultNoLedger318: true
            }, "ArtSalvage123");
            if (setup.ActionResults._transaction) outcome._actionModal318 = true;
        }
        setup.Learning?.grantWork?.(["observation", "scavenging"], {ratio:0.12});
        return outcome;
    };
    R.shopAt = site => site === "market"
        ? State.passage === "BastionCentralSquare" && Boolean(setup.CentralSquare?.marketIsOpen?.())
        : site === "junk" && State.passage === "BastionLowerJunkRoom"
            && setup.LowerDistrict?.venueIsOpen?.("junk") !== false;
    R.shopStock = site => {
        if (!["market", "junk"].includes(site)) return {};
        const s = R.state(), day = A.day();
        if (Number(s.shopDays[site]) !== day || !s.shopStock[site]) {
            const count = site === "market" ? 4 : 3;
            const pool = R.COMMON.slice().sort((a,b) => hash(`art123:${site}:${day}:${a}`) - hash(`art123:${site}:${day}:${b}`));
            // Each source has a limited supply, independently of expedition arrivals.
            s.shopStock[site] = Object.fromEntries(pool.slice(0,count).map(id => [id, 1]));
            s.shopDays[site] = day;
        }
        return s.shopStock[site];
    };
    R.shopPrice = (site, id) => Math.max(1, A.yardPrice(id) + (site === "market" ? 1 : 0));
    R.buy = (site, id, quantity = 1) => {
        if (!R.shopAt(site) || !R.COMMON.includes(id)) return false;
        const count = Math.max(1, Math.floor(Number(quantity) || 1));
        const stock = R.shopStock(site), price = R.shopPrice(site,id) * count;
        if (!(Number(stock[id]) >= count) || setup.Economy.tokens() < price || !setup.Inventory.canAdd(count)) return false;
        for (let unit = 0; unit < count; unit += 1) setup.Inventory.addItem(id, {silent:true});
        stock[id] -= count;
        setup.Economy.changeTokens(-price);
        setup.GameTime.advance(15, {source:`art123:buy:${site}`});
        return true;
    };
})();

/* v0.2.123 — visible salvage opportunities and small, finite art-supply lots. */
(() => {
    const R = setup.ArtSites;
    R.renderScavenge = (container, site, addButton = setup.DistrictUI.addButton) => {
        if (!R.SITES[site] || !container) return;
        const day = setup.ArtCareer.day(), s = R.resetDaily();
        const section = document.createElement("section");
        section.className = "district-actions central-action-group art123-scavenge";
        const title = document.createElement("h2"); title.textContent = setup.t(
            site === "yard" ? "art123.scavenge.yard.title" : "art123.scavenge.title");
        const lead = document.createElement("p"); lead.textContent = setup.t(`art123.scavenge.${site}.description`);
        const rules = document.createElement("p");
        rules.className = "district-action-note";
        rules.textContent = setup.t("art123.scavenge.rules");
        const actions = document.createElement("div"); actions.className = "central-action-list";
        const available = R.canScavenge(site);
        addButton(actions, setup.t("art123.scavenge.search"), () => {
            const result = R.scavenge(site);
            if (result) setup.Navigation.refresh(R.SITES[site].passage);
        }, {disabled:!available, disabledReason:available ? "" : R.blockedReason(site)});
        section.append(title,lead,rules,actions);
        if (s.last && s.last.site === site && s.last.day === day
            && !setup.ActionResults.shouldHideInline(s.last)) {
            const outcome = document.createElement("p"); outcome.className = "district-result central-result";
            outcome.textContent = s.last.found
                ? setup.t("art123.scavenge.found", {item:setup.Inventory.itemName(s.last.id)})
                : setup.t("art123.scavenge.none");
            section.appendChild(outcome);
        }
        container.appendChild(section);
    };
    R.renderSupplyShop = (container, site) => {
        if (!container || !R.shopAt(site)) return;
        const section = document.createElement("section"); section.className = "art123-supply-shop";
        const heading = document.createElement("h3"); heading.textContent = setup.t("art123.shop.title");
        const lead = document.createElement("p"); lead.textContent = setup.t("art123.shop.description");
        section.append(heading, lead);
        const stock = R.shopStock(site);
        const available = Object.entries(stock).filter(([,count]) => Number(count) > 0);
        if (!available.length) {
            const empty = document.createElement("p"); empty.textContent = setup.t("art123.shop.empty");
            section.appendChild(empty);
        }
        for (const [id,count] of available) {
            const price = R.shopPrice(site,id);
            const row = setup.ArtCareer.row(section, setup.Inventory.itemName(id),
                setup.t("art123.shop.offer", {count, price}));
            const most = Math.min(Number(count), Math.floor(setup.Economy.tokens() / price), setup.Inventory.freeSpace());
            const quantity = setup.DistrictUI.addQuantity(row, most, chosen => {
                buy.textContent = chosen > 1 ? setup.t("housing.materials.buyMany", {count:chosen, price:price * chosen})
                    : setup.t("art123.shop.buy");
            });
            const buy = setup.DistrictUI.addButton(row, setup.t("art123.shop.buy"), () => {
                const chosen = quantity.count, wasOpen = setup.Housing.materialSourceIsOpen("market");
                if (!R.buy(site,id,chosen)) return;
                if (site === "market") {
                    setup.ActionResults.noteText(setup.t(chosen > 1 ? "central.result.boughtMany" : "central.result.bought",
                        {item:setup.Inventory.itemName(id), price:price * chosen, count:chosen}), "ArtSupplies");
                    setup.Housing.continueAtMaterialShop("market", wasOpen);
                }
                else setup.LowerDistrict.refresh();
            }, {disabled:!setup.Inventory.canAdd(1) || setup.Economy.tokens() < price});
        }
        container.appendChild(section);
    };
})();

for(const [lang,label] of Object.entries({
    en:"You are too hungry or exhausted to keep scavenging."})) setup.translations[lang]["art123.scavenge.blocked.exhausted"]=label;
