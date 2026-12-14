"use strict";

/* SOUPIR: The Bastion v0.2.107 — recovered-art livelihood.
 * The player uses existing, removable objects, not a new free crafting currency.
 * Each artwork is a unique durable record at home, at the reseller, on the
 * existing market stall, or sold. All trade draws from actual NPC wallets.
 * Old artwork records are bounded and no new independent quest engine exists. */
setup.ArtCareer = setup.ArtCareer || {};
(() => {
    const A = setup.ArtCareer;
    A.RECIPES = Object.freeze({
        hangingIron: { parts: ["salvagedMetal", "wire"], duration: 120, fee: 1, value: 7, difficulty: 3 },
        patchworkMemory: { parts: ["scrapCloth", "glassMarbles"], duration: 120, fee: 1, value: 8, difficulty: 3 },
        gearBird: { parts: ["mechanicalParts", "salvagedMetal"], duration: 180, fee: 2, value: 13, difficulty: 5 },
        tinGarden: { parts: ["dentedBowl", "scrapCloth"], duration: 150, fee: 1, value: 10, difficulty: 4 },
        deadRadio: { parts: ["radioShell", "wire"], duration: 210, fee: 2, value: 17, difficulty: 6 },
        forgottenVoice: { parts: ["deadTelephone", "mechanicalParts"], duration: 210, fee: 2, value: 19, difficulty: 6 }
    });
    // The private room supports only two small projects. All six original
    // recipes remain accessible at the discoverable community studio.
    A.HOME_RECIPES = Object.freeze(["hangingIron", "patchworkMemory"]);
    A.COLLAB_RECIPES = Object.freeze({
        jointAssemblage: {parts:["scrapCloth", "glassMarbles", "wire"], duration:240,
            fee:2, value:24, difficulty:5}
    });
    A.recipe = id => A.RECIPES[id] || A.COLLAB_RECIPES[id] || null;
    A.YARD_IDS = Object.freeze(["scrapCloth", "wire", "salvagedMetal", "mechanicalParts", "glassMarbles", "dentedBowl", "radioShell", "deadTelephone"]);
    A.day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    A.state = () => {
        const s = setup.WorldState.section("artistCareer107", {
            version: 1, tools: false, serial: 0, reputation: 0, created: 0, sales: 0,
            totalRevenue: 0, works: [], resellerId: null, checkedDay: 0,
            yardWeek: -1, yardStock: {}, yardSpecials: {}, yardBackroom: {},
            junkWeek: -1, junkLeft: 0, junkLastDay: 0,
            heard: {}, lastHeard: {}, lastReport: null
        });
        if (!Array.isArray(s.works)) s.works = [];
        if (!s.heard || typeof s.heard !== "object") s.heard = {};
        if (!s.lastHeard || typeof s.lastHeard !== "object") s.lastHeard = {};
        if (!s.yardStock || typeof s.yardStock !== "object") s.yardStock = {};
        if (!s.yardSpecials || typeof s.yardSpecials !== "object") s.yardSpecials = {};
        if (!s.yardBackroom || typeof s.yardBackroom !== "object") s.yardBackroom = {};
        if (Number(s.physicalArtVersion||0) < 301) {
            // One-time, save-compatible reconciliation: older versions kept
            // artworks only in this registry, never in the player's bag.
            // Establish the marker BEFORE touching studio APIs, which may
            // look up the same work record.
            s.physicalArtVersion=301;
            for(const work of s.works){
                if(!work || work.status!=="home")continue;
                const token=`art107:${work.id}`;
                if(setup.Economy.inventory().includes(token))continue;
                if(setup.ArtStudio?.sharedCount?.(token)>0){work.status="reserve";continue;}
                if(setup.Inventory.canAdd(1) && setup.Inventory.addItem(token,{silent:true}))continue;
                if(setup.ArtStudio?.putWork?.(work))continue;
                // Rare older saves may have a full bag AND full studio.
                // Preserve their existing owned work rather than delete it.
                setup.Inventory.addItem(token,{silent:true,ignoreCapacity:true});
            }
        }
        return s;
    };
    A.hasArtMind = () => Boolean(setup.CharacterCreation?.hasTrait?.("artisticMind"));
    A.skill = id => Number(setup.CharacterCreation?.effectiveSkillValue?.(id)) || 0;
    A.stored = () => A.atHome() ? (setup.Housing.ensure().storedItems || []) : [];
    A.available = id => (setup.Economy.inventory() || []).filter(item => item === id).length
        + A.stored().filter(item => item === id).length
        + (A.atPublicBench() ? Number(setup.ArtStudio?.sharedCount?.(id) || 0) : 0);
    A.hasParts = recipe => recipe && recipe.parts.every(id => A.available(id) >= recipe.parts.filter(part => part === id).length);
    A.work = id => A.state().works.find(work => work.id === String(id || "")) || null;
    A.token = work => `art107:${typeof work === "string" ? work : work.id}`;
    A.isToken = id => String(id || "").startsWith("art107:");
    A.fromToken = id => A.isToken(id) ? A.work(String(id).slice(7)) : null;
    A.definition = token => {
        if (!A.isToken(token) || !A.fromToken(token)) return null;
        return {id:token,nameKey:"art107.workshop.holdings",category:"object",origin:"crafted",
            encumbrance:1,baseValue:0,resaleValue:0,rarity:2,tags:["artwork"],
            giftTags:[],effects:{},markets:{},giftable:false,equippable:false};
    };
    A.hasCarriedWork = work => Boolean(work && setup.Economy.inventory().includes(A.token(work)));
    A.removeCarriedWork = work => {
        if (!A.hasCarriedWork(work)) return false;
        const token=A.token(work),index=setup.Economy.inventory().indexOf(token);
        return setup.Inventory.removeAt(index,{silent:true,artTransfer:true})===token;
    };
    // Unique artwork tokens are real possessions, never just registry flags.
    // When the bag cannot accept one, the existing collective reserve receives
    // it as a normal donation (and later withdrawal reverses the same standing).
    A.placeWork = work => {
        if (!work || ["sold","gifted"].includes(work.status) || !A.work(work.id)) return false;
        const token=A.token(work);
        if (A.hasCarriedWork(work)) { work.status="home"; return true; }
        if (setup.Inventory.canAdd(1) && setup.Inventory.addItem(token,{silent:true})) {
            work.status="home";return true;
        }
        return Boolean(setup.ArtStudio?.putWork?.(work));
    };
    // An unsold work must never disappear when the dealer returns it during
    // a busy day. In the exceptional case of a full bag AND full studio,
    // preserve that already-owned piece in an overloaded bag rather than
    // treating a failed consignment as a forfeiture.
    A.restoreUnsoldWork = work => {
        if (A.placeWork(work)) return true;
        if (!work || ["sold","gifted"].includes(work.status) || A.hasCarriedWork(work)) return false;
        if (!setup.Inventory.addItem(A.token(work),{silent:true,ignoreCapacity:true})) return false;
        work.status="home";
        return true;
    };
    A.canPlaceAfterCraft = recipe => {
        const bag=new Map(),home=new Map();
        for(const id of setup.Economy.inventory()) bag.set(id,(bag.get(id)||0)+1);
        for(const id of A.stored()) home.set(id,(home.get(id)||0)+1);
        let fromBag=0,fromReserve=0;
        for(const part of recipe.parts){
            if(bag.get(part)>0){bag.set(part,bag.get(part)-1);fromBag++;}
            else if(home.get(part)>0)home.set(part,home.get(part)-1);
            else if(A.atPublicBench() && setup.ArtStudio.sharedCount(part)>0)fromReserve++;
        }
        if(setup.Inventory.count()-fromBag+1<=setup.Inventory.capacity())return true;
        return Boolean(setup.ArtStudio?.allowed?.()
            && setup.ArtStudio.committedStockTotal()-fromReserve<setup.ArtStudio.STOCK_CAP);
    };
    A.title = work => !work ? setup.t("art107.missing") : work.kind === "foundRelic"
        ? setup.t("art108.find.title", {item:setup.Inventory.itemName(work.sourceItemId)})
        : setup.t(`${A.COLLAB_RECIPES[work.recipe] ? "art117" : "art107"}.recipe.${work.recipe}`);
    A.qualityLabel = work => work?.flawed ? setup.t("art393.flawed") : setup.t(`art107.quality.${Math.max(1, Math.min(5, Number(work?.quality) || 1))}`);
    A.name = work => work ? `${A.title(work)} — ${A.qualityLabel(work)}` : setup.t("art107.missing");
    A.level = () => Math.min(4, Math.floor(Math.max(0, Number(A.state().reputation) || 0) / 7));
    // v0.2.118: demand recovers EVERY in-game day over seven days.
    // Each market sale has its own seven-day linear influence, and only the
    // four most influential RECENT sales per recipe count. This keeps the
    // historical 10%-per-sale / 60% minimum while allowing even a fully
    // saturated market to rebound on the very next day. Different recipes
    // remain independent; unsold works and relics cannot depress demand.
    A.DEMAND_RECOVERY_DAYS = 7;
    A.DEMAND_SALES_LIMIT = 4;
    A.demandPressure = recipeId => {
        if (!A.recipe(recipeId)) return 0;
        const day = A.day();
        const weights = A.state().works
            .filter(work => work.recipe === recipeId && Number(work.soldDay) > 0)
            .map(work => Math.max(0, 1 - Math.max(0, day - Number(work.soldDay)) / A.DEMAND_RECOVERY_DAYS))
            .filter(weight => weight > 0)
            .sort((a, b) => b - a)
            .slice(0, A.DEMAND_SALES_LIMIT);
        return weights.reduce((sum, weight) => sum + weight, 0);
    };
    A.demandMultiplier = recipeId => Math.max(0.60, 1 - A.demandPressure(recipeId) * 0.10);
    // v0.3.93: crafted works sell for half as much again, so an artist can
    // live on art rather than on ash statuettes and odd jobs.
    A.WORK_VALUE_SCALE = 2;
    A.value = work => {
        if (!work) return 0;
        if (work.kind === "foundRelic") return Math.max(4, Math.round(
            Number(work.paidPrice || 1) * (1.36 + Math.max(1, Number(work.quality) || 1) * 0.09)));
        const recipe = A.recipe(work.recipe);
        return recipe ? Math.max(3, Math.round((recipe.value + work.quality * 3) * A.WORK_VALUE_SCALE
            * (work.flawed ? A.FLAWED_VALUE_SCALE : 1)
            * (1.08 + Math.min(4, A.level()) * 0.08) * A.demandMultiplier(work.recipe))) : 0;
    };
    // v116: direct cash sales should not systematically lose money against
    // real salvage-yard component prices. More patient consignment remains
    // more valuable but uncertain; NPC wallets still fund every payout.
    A.buyoutPrice = work => work?.kind === "foundRelic"
        ? Math.max(2, Math.round(Number(work.paidPrice || 1) * (1.06 + Number(work.quality || 1) * 0.055)))
        : Math.min(
            Math.max(2, Math.round(A.value(work) * (0.66 - Math.min(4, A.level()) * 0.008))),
            Math.max(2, Math.floor(A.value(work) * 0.7) - 1)
        );
    // v0.3.93: making a work is a real check, like a shift. Its outcome sets
    // the piece: an inspired one, the expected one, a lesser one, a botched
    // one worth half, or nothing at all (materials and fee are lost).
    A.FLAWED_VALUE_SCALE = 0.5;
    A.CRAFT_DIFFICULTY_BASE = 9;
    A.craftCheckOptions = (recipe, joint = false) => ({
        action: "artCraft", context: "work", includeRelation: false, professionalStanding: 0,
        difficulty: A.CRAFT_DIFFICULTY_BASE + Number(recipe?.difficulty || 0),
        baseModifier: (A.hasArtMind() ? 3 : 0) + (joint ? 2 : 0) + Math.min(4, A.level()),
        skills: ["crafting", "appraisal", "reasoning"],
        randomRange: 6, threshold: 0, slope: 2, debugLabel: "art393:craft"
    });
    A.craftCheck = (recipe, joint = false) => setup.InteractionResolution.resolve(null, A.craftCheckOptions(recipe, joint));
    A.craftQuality = (base, outcome) => outcome === "exceptional" ? Math.min(5, base + 1)
        : outcome === "partial" ? Math.max(1, base - 1)
        : outcome === "failure" ? 1 : base;
    A.atHome = () => Boolean(setup.Housing?.isAtHome?.() && setup.Housing.ensure().assigned);
    // v0.2.116: the communal studio must first be discovered by exploring
    // Lower District streets. Its separate passage is open at all hours and
    // independent of rent and housing. Stored home goods are never accessed.
    A.atPublicBench = () => State.passage === "BastionLowerArtStudio"
        && Number(setup.WorldState.locationId()) === 10
        && Boolean(setup.LowerDistrict?.ensure?.().knownPlaces.artStudio)
        && (!setup.ArtStudio?.isBanned?.() || setup.ArtIncidents?.canInvestigateWhileBanned?.());
    A.atWorkshop = () => A.atHome() || A.atPublicBench();
    A.canCraft = (recipeId, options = {}) => {
        const r = A.recipe(recipeId);
        if (!A.atWorkshop() || (A.atPublicBench() && setup.ArtStudio?.isBanned?.()) || !A.state().tools || !r || !A.hasParts(r) || setup.Economy.tokens() < r.fee) return false;
        const joint = Object.prototype.hasOwnProperty.call(A.COLLAB_RECIPES, recipeId);
        if (joint) {
            if (!A.atPublicBench() || !setup.ArtStudio?.canCollaborate?.(options.partnerId)) return false;
        } else if (!A.atPublicBench() && !A.HOME_RECIPES.includes(recipeId)) {
            return false; // enforce the location gate in the domain API, not just the UI
        }
        if (A.state().works.filter(w => !["sold","gifted"].includes(w.status)).length >= 18) return false;
        if (!A.canPlaceAfterCraft(r)) return false;
        if (options.skipTime) return true;
        return typeof setup.GameTime?.advance === "function";
    };
    A.buyTools = () => {
        if (!A.atWorkshop() || A.state().tools || setup.Economy.tokens() < 6) return false;
        setup.Economy.changeTokens(-6);
        A.state().tools = true;
        setup.GameTime.advance(30, { source: "art107:workshop" });
        return true;
    };
    A.craft = (id, options = {}) => {
        if (!A.canCraft(id, options)) return null;
        const r = A.recipe(id), s = A.state();
        const joint = Boolean(A.COLLAB_RECIPES[id]);
        const partnerId = joint ? String(options.partnerId || "") : null;
        const createdDay = A.day();
        // A finished artwork is only acquired after the entire activity.
        // No materials or fee are committed if a terminal event interrupts it.
        const activity = setup.GameTime.advance(r.duration, {source:joint ? "art117:jointCraft" : "art107:craft"});
        if (activity?.interrupted || setup.GameTime.terminalState() || !A.canCraft(id, options)) return null;
        // Both carried scraps and the home's ordinary, visible storage can
        // supply a piece. Hidden objects are deliberately not used.
        const consumed = [];
        for (const part of r.parts) {
            const index = setup.Inventory.findRemovableIndex(part);
            if (index >= 0 && setup.Inventory.removeAt(index, {silent:true})) {
                consumed.push({part,from:"carried"});
                continue;
            }
            const home = A.atHome() ? setup.Housing.ensure() : null;
            const stored = home ? home.storedItems : [], storageIndex = stored.indexOf(part);
            if (storageIndex >= 0) {
                const data = home.storedItemData;
                const metadata = data.splice(storageIndex, 1)[0] || {};
                stored.splice(storageIndex, 1);
                consumed.push({part,from:"storage",storageIndex,metadata});
                continue;
            }
            if (A.atPublicBench() && setup.ArtStudio?.consumeShared?.(part)) {
                consumed.push({part,from:"shared"});
                continue;
            }
            // Restore all previously removed pieces on an unexpected failure.
            for (const previous of consumed.reverse()) {
                if (previous.from === "storage") {
                    const housing=setup.Housing.ensure();
                    housing.storedItems.splice(previous.storageIndex,0,previous.part);
                    housing.storedItemData.splice(previous.storageIndex,0,previous.metadata);
                }
                else if (previous.from === "shared") setup.ArtStudio.restoreShared(previous.part);
                else setup.Inventory.addItem(previous.part, {silent:true});
            }
            return null;
        }
        setup.Economy.changeTokens(-r.fee);
        s.serial += 1;
        const seed = setup.Utils.stringHash(`art107:${s.serial}:${id}:${A.day()}`) % 6;
        const trained = A.skill("crafting") + A.skill("appraisal") + A.skill("reasoning");
        const partner = joint ? setup.NPC.personById(partnerId) : null;
        const partnerBonus = joint && partner?.occupation === "artist" ? 1 : 0;
        const baseQuality = setup.Utils.clamp(1 + Math.floor((trained + seed) / 5)
            + (A.hasArtMind() ? 1 : 0) + partnerBonus - (r.difficulty >= 6 ? 1 : 0), 1, 5);
        const check = A.craftCheck(r, joint);
        const outcome = check.outcome;
        s.lastCraft = {outcome, recipe: id, chance: check.chance, workId: null, day: createdDay};
        if (outcome === "disaster") {
            // The piece breaks apart: parts and fee are gone, practice remains.
            s.serial -= 1;
            s.failedCrafts = (Number(s.failedCrafts) || 0) + 1;
            if (A.atPublicBench()) setup.ArtStudio?.finishCraftUse?.(consumed);
            setup.Learning?.grantWork?.(["crafting", "appraisal"], {ratio:0.25});
            return null;
        }
        const quality = A.craftQuality(baseQuality, outcome);
        const work = {id: `w${s.serial}`, recipe: id, quality, madeDay: createdDay,
            flawed: outcome === "failure",
            status: "home", contract: null, buyerId: null, sellerId: null,
            partnerId, soldDay:0, lastPrice: 0, announced: false};
        s.works.push(work);
        if (!A.placeWork(work)) {
            s.works.pop();s.serial--;
            for(const previous of consumed.reverse()){
                if(previous.from==="storage"){
                    const housing=setup.Housing.ensure();
                    housing.storedItems.splice(previous.storageIndex,0,previous.part);
                    housing.storedItemData.splice(previous.storageIndex,0,previous.metadata);
                }
                else if(previous.from==="shared")setup.ArtStudio.restoreShared(previous.part);
                else setup.Inventory.addItem(previous.part,{silent:true});
            }
            setup.Economy.changeTokens(r.fee);
            return null;
        }
        s.created += 1;
        s.lastCraft.workId = work.id;
        // Shared ingredients count as borrowing, even when immediately used in
        // an artwork; the artists do not grant an invisible free stockpile.
        if (A.atPublicBench()) setup.ArtStudio?.finishCraftUse?.(consumed);
        if (joint) setup.ArtStudio.recordCollaboration(partnerId, createdDay);
        // Making works is professional practice: use the existing learning
        // system and its skill caps, not a fabricated training progression.
        setup.Learning?.grantWork?.(["crafting", "appraisal"], {ratio:joint ? 1 : 0.5});
        return work;
    };
    // v0.2.133: lower-district junk searches were removed. Keep harmless
    // compatibility stubs for older benchmark runners; old save counters remain
    // readable but cannot create items, spend time, or reopen the removed action.
    A.junkReady = () => false;
    A.searchJunk = () => null;
    A.yardStock = () => A.state().yardStock; // v108: only expedition returns change these quantities.
    A.yardPrice = id => ({scrapCloth:2,wire:2,salvagedMetal:3,mechanicalParts:5,
        glassMarbles:3,dentedBowl:4,radioShell:6,deadTelephone:7})[id] || 0;
    // highlighted=true buys a specifically recognised valuable item. Ordinary
    // purchases cannot secretly convert an unseen special lot into artwork.
    A.buyYard = (id, highlighted = null) => {
        if (State.passage !== "BastionExpeditionYard" || !setup.ExpeditionYard.isOpen()) return false;
        const s = A.state(), stock = Math.max(0, Number(s.yardStock[id]) || 0);
        const specialCount = Math.min(stock, Math.max(0, Number(s.yardSpecials[id]) || 0));
        const recognized = Boolean(setup.ExpeditionArt?.canRecognize?.());
        if (highlighted === null) highlighted = recognized && specialCount > 0; // historical API
        const price = A.yardPrice(id);
        if (!stock || !price || setup.Economy.tokens() < price) return false;
        if (highlighted && (!recognized || !specialCount || !setup.ExpeditionArt?.canKeepFind?.())) return false;
        if (!highlighted && !setup.Inventory.canAdd(1)) return false;
        if (highlighted) {
            if (!setup.ExpeditionArt.keepFind(id, price, s.lastYardArrivalId)) return false;
            s.yardSpecials[id] = specialCount - 1;
        } else {
            if (!setup.Inventory.addItem(id, {silent:true})) return false;
            // Non-appraisers cannot detect the special value in a loose piece.
            // If all normal pieces are gone, the last lot may be consumed as plain scrap.
            if (stock <= specialCount) s.yardSpecials[id] = specialCount - 1;
        }
        s.yardStock[id] = stock - 1;
        setup.Economy.changeTokens(-price);
        setup.GameTime.advance(15, {source:"art123:yardPurchase"});
        return true;
    };
    A.marketReady = () => State.passage === "BastionCentralSquare" && Number(setup.WorldState.locationId()) === 4
        && Boolean(setup.CentralSquare?.marketIsOpen?.());
    A.presentAdults = () => setup.CentralSquare.presentPeople().filter(person => person && person.alive
        && Number(person.age) >= 18 && !person.isMinor);
    A.reseller = () => {
        if (!A.marketReady()) return null;
        const s = A.state(), people = A.presentAdults();
        const known = people.find(p => p.id === s.resellerId);
        if (known) return known;
        if (s.resellerId) {
            const old = setup.NPC.personById(s.resellerId);
            if (old?.alive) return null; // Absent but alive: wait for the actual person.
            s.works.forEach(work => {
                if (work.sellerId === s.resellerId && work.contract?.status === "pending") {
                    work.contract.status = "unsold";
                    if (work.contract.mode === "consignment") A.restoreUnsoldWork(work);
                }
            });
            s.resellerId = null;
        }
        const supervisor = setup.CentralSquare.marketSupervisor();
        const candidate = people.find(p => p.id === supervisor?.id)
            || people.find(p => ["vendor","storekeeper","artist","merchant","trader"].includes(p.occupation));
        if (!candidate) return null;
        s.resellerId = candidate.id;
        return candidate;
    };
    // Balance v0.3.93: after one sale the reseller trusts the artist with a
    // deposit. Before that, a reseller too short of coins to buy a piece
    // outright still takes it on deposit: it costs them nothing up front,
    // and a beginner was otherwise left with no way to sell at all.
    A.consignmentOpen = work => {
        const s = A.state();
        if (s.sales >= 1 && s.reputation >= 1) return true;
        const seller = work ? A.reseller() : null;
        return Boolean(seller && Number(setup.NPCEconomy.profile(seller).wallet) < A.buyoutPrice(work));
    };
    A.offer = (id, mode) => {
        const work = A.work(id), seller = A.reseller(), s = A.state();
        if (!seller || !work || work.status !== "home" || !["buyout","consignment"].includes(mode)) return null;
        if (s.works.filter(w => w.contract?.status === "pending").length >= 3) return null;
        if (mode === "consignment" && !A.consignmentOpen(work)) return null;
        const upfront = mode === "buyout" ? A.buyoutPrice(work) : 0;
        const sellerCash = setup.NPCEconomy.profile(seller);
        if (mode === "buyout" && (Number(sellerCash.wallet) < upfront || !A.canReceiveSale(work, upfront))) return null;
        if (!A.removeCarriedWork(work)) return null;
        if (upfront) { sellerCash.wallet -= upfront; A.receiveSale(work, upfront); work.soldDay = A.day(); }
        work.status = "reseller"; work.sellerId = seller.id;
        work.contract = {mode, status:"pending", dueDay:A.day() + 2 +
            (setup.Utils.stringHash(`${work.id}:${seller.id}:due`) % 3),
            asking:A.value(work), paidUpfront:upfront, reportDay:0, buyerId:null};
        if (upfront) { s.sales += 1; s.totalRevenue += A.playerShare(work, upfront); s.reputation += 1; }
        setup.GameTime.advance(15, {source:"art107:resellerDeposit"});
        return {work, upfront};
    };
    A.buyers = (price, excluded = []) => {
        const ids = new Set(excluded.filter(Boolean));
        return A.presentAdults().filter(p => !ids.has(p.id)
            && Number(setup.NPCEconomy.profile(p).wallet) >= price);
    };
    // The art dealer can arrange an actual shared acquisition for the Upper
    // District. No patron is invented or funded: each recorded resident pays
    // their own share, retaining at least 40% of their money for necessities.
    // Normal single buyers remain preferred, and stall buyers must be present.
    A.collectorFunding = (asking, sellerId) => {
        if (!Number.isInteger(asking) || asking<=0) return null;
        const people=setup.NPC.ensurePopulation().filter(person=>person && person.alive
            && Number(person.age)>=18 && !person.isMinor && person.id!==sellerId
            && !person.state?.investigationMissing && !person.state?.expeditionAwayId
            && !person.state?.departedFromBastion
            && (Number(person.homeLocation)===13 || Number(person.workLocation)===13));
        const candidates=people.map(person=>({person,
            amount:Math.max(0,Math.floor(Number(setup.NPCEconomy.profile(person).wallet||0)*0.6))}))
            .filter(x=>x.amount>=2)
            .sort((a,b)=>b.amount-a.amount||String(a.person.id).localeCompare(String(b.person.id)))
            .slice(0,8);
        if(candidates.reduce((sum,x)=>sum+x.amount,0)<asking) return null;
        let remaining=asking;
        const funding=[];
        for(const entry of candidates) {
            const amount=Math.min(remaining,entry.amount);
            if(amount>0)funding.push({person:entry.person,amount});
            remaining-=amount;
            if(!remaining)break;
        }
        return remaining===0?funding:null;
    };
    A.noteSale = (work, buyer, merchant, price, mode, funding = null) => {
        const s = A.state();
        work.status = "sold"; work.buyerId = buyer.id; work.lastPrice = price;
        if (Array.isArray(funding) && funding.length>1) {
            work.collectorIds=funding.map(x=>x.person.id);
            work.collectorPayments=funding.map(x=>({personId:x.person.id,amount:x.amount}));
        }
        if (!work.soldDay) work.soldDay = A.day();
        if (mode !== "buyout") {
            s.sales += 1;
            s.totalRevenue += A.playerShare(work, mode === "consignment" ? Math.max(1, Math.floor(price * 0.7)) : price);
        }
        s.reputation = Math.min(100, s.reputation + (mode === "stall" ? 3 : mode === "consignment" ? 2 : 1));
        const ids = [...new Set([merchant?.id, buyer.id, work.partnerId]
            .concat((funding || []).map(x=>x.person.id)).filter(Boolean))];
        const record = setup.EventLedger.emit({
            id:`art107:sale:${work.id}`, source:"art107", family:"career", type:"artSold",
            actorIds: ids, knownTo:ids.map(id=>`npc:${id}`), locationId:4,
            truth:{workId:work.id, recipe:work.recipe, price, mode, artistIsPlayer:true,
                sellerId:merchant?.id || null, buyerId:buyer.id, partnerId:work.partnerId || null,
                collectorPayments:Array.isArray(funding)?funding.map(x=>({personId:x.person.id,amount:x.amount})):null}
        });
        work.saleEventId = record?.id || `art107:sale:${work.id}`;
        A.compact();
        return record;
    };
    A.settleReseller = () => {
        const seller = A.reseller();
        if (!seller) return null;
        const s = A.state(), day = A.day();
        const pending = s.works.filter(w => w.status === "reseller" && w.sellerId === seller.id
            && w.contract?.status === "pending" && day >= w.contract.dueDay)
            .sort((a,b) => a.contract.dueDay - b.contract.dueDay);
        if (!pending.length) return null;
        const work = pending[0], contract = work.contract;
        const roll = setup.Utils.stringHash(`${work.id}:${day}:${seller.id}:buyer`) % 100;
        const chance = Math.min(80, 33 + work.quality * 7 + A.level() * 4);
        const buyers = A.buyers(contract.asking, [seller.id]);
        const buyer=buyers.length?buyers[setup.Utils.stringHash(`${work.id}:${day}:choice`) % buyers.length]:null;
        // Brokered collector purchases are reserved for consignment. A direct
        // buyout already belongs to the dealer; do not sell a single work twice.
        const funding=buyer?[{person:buyer,amount:contract.asking}]
            :(contract.mode==="consignment"?A.collectorFunding(contract.asking,seller.id):null);
        if (roll < chance && funding?.length) {
            const cashier = setup.NPCEconomy.profile(seller);
            const commission = contract.mode === "consignment" ? Math.max(1, contract.asking - Math.floor(contract.asking * 0.7)) : contract.asking;
            if (cashier.wallet + commission <= setup.NPCEconomy.MAX_WALLET
                && funding.every(x=>Number(setup.NPCEconomy.profile(x.person).wallet)>=x.amount)
                && funding.reduce((total,x)=>total+x.amount,0)===contract.asking
                && A.canReceiveSale(work, contract.asking - commission)) {
                for(const entry of funding)setup.NPCEconomy.profile(entry.person).wallet-=entry.amount;
                cashier.wallet += commission;
                if (contract.mode === "consignment") A.receiveSale(work, contract.asking - commission);
                contract.status = "sold"; contract.reportDay = day; contract.buyerId = funding[0].person.id;
                A.noteSale(work, funding[0].person, seller, contract.asking, contract.mode, funding);
                s.lastReport = {kind:"sold", eventId:work.saleEventId, workId:work.id, sellerId:seller.id};
                setup.GameTime.advance(15, {source:"art107:resellerReview"});
                return s.lastReport;
            }
        }
        contract.status = "unsold"; contract.reportDay = day;
        if (contract.mode === "consignment") A.restoreUnsoldWork(work);
        const record = setup.EventLedger.emit({
            id:`art107:unsold:${work.id}`,source:"art107",family:"career",type:"artUnsold",
            actorIds:[seller.id], knownTo:[`npc:${seller.id}`],locationId:4,
            truth:{workId:work.id, recipe:work.recipe, sellerId:seller.id, mode:contract.mode}
        });
        s.lastReport = {kind:"unsold",eventId:record?.id || `art107:unsold:${work.id}`,workId:work.id,sellerId:seller.id};
        setup.GameTime.advance(15, {source:"art107:resellerReview"});
        return s.lastReport;
    };
    A.canBuyStall = () => A.state().sales >= 3 && A.state().reputation >= 9;
    A.toStall = id => {
        if (!A.marketReady() || !setup.CentralSquare.ensure().stall.owned) return false;
        const work = A.work(id), stall = setup.CentralSquare.ensure().stall;
        if (!work || work.status !== "home" || stall.pendingOffer || stall.stock.length >= 10) return false;
        if (!A.removeCarriedWork(work)) return false;
        stall.stock.push({id:A.token(work), artId:work.id, price:A.value(work)});
        work.status = "stall";
        return true;
    };
    A.returnFromStall = index => {
        const stall = setup.CentralSquare.ensure().stall, entry = stall.stock[index];
        if (!entry?.artId || stall.pendingOffer) return false;
        const work = A.work(entry.artId);
        if (!work || work.status !== "stall") return false;
        if (!A.placeWork(work)) return false;
        stall.stock.splice(index, 1);
        return true;
    };
    A.sellFromStall = (index, price, buyer) => {
        const stall = setup.CentralSquare.ensure().stall, entry = stall.stock[index];
        const work = entry?.artId && A.work(entry.artId);
        const asked = Math.max(1, Math.floor(Number(price) || 0));
        if (State.passage !== "BastionCentralSquare" || !work || work.status !== "stall" || !buyer
            || Number(setup.NPCEconomy.profile(buyer).wallet) < asked || !A.canReceiveSale(work, asked)) return false;
        setup.NPCEconomy.profile(buyer).wallet -= asked;
        A.receiveSale(work, asked);
        stall.stock.splice(index, 1);
        stall.sales += 1; stall.revenue += asked;
        A.noteSale(work, buyer, null, asked, "stall");
        return true;
    };
    // On a jointly authored work, the named resident owns 30% of actual net
    // proceeds. Payouts are debited from a real merchant/buyer and credited to
    // their persistent wallet; a full partner wallet blocks, never mints cash.
    A.saleSplit = (work, gross) => {
        const amount = Math.max(0, Math.floor(Number(gross) || 0));
        const partner = work?.partnerId ? setup.NPC.personById(work.partnerId) : null;
        const partnerCut = partner ? Math.floor(amount * 0.30) : 0;
        return {player:amount - partnerCut, partner, partnerCut};
    };
    A.playerShare = (work, gross) => A.saleSplit(work, gross).player;
    A.canReceiveSale = (work, gross) => {
        const split = A.saleSplit(work, gross);
        if (!split.partner) return !work?.partnerId;
        return Number(setup.NPCEconomy.profile(split.partner).wallet) + split.partnerCut <= setup.NPCEconomy.MAX_WALLET;
    };
    A.receiveSale = (work, gross) => {
        if (!A.canReceiveSale(work, gross)) return false;
        const split = A.saleSplit(work, gross);
        setup.Economy.changeTokens(split.player);
        if (split.partnerCut) setup.NPCEconomy.profile(split.partner).wallet += split.partnerCut;
        return true;
    };
    A.compact = () => {
        const s = A.state();
        const completed = s.works.filter(w => ["sold","gifted"].includes(w.status));
        if (completed.length <= 35) return;
        const remove = new Set(completed.sort((a,b) => Number(a.madeDay) - Number(b.madeDay))
            .slice(0, completed.length - 35).map(w => w.id));
        s.works = s.works.filter(w => !remove.has(w.id));
    };
    /* v0.3.93 ash statuettes: an artist's way to eat before the first real
     * sale. Hearth ash, water and patient fingers, no tools and no parts.
     * Two hours each; the reseller pays a few tokens from their own purse and
     * takes at most three a day. They never count as artworks or sales. */
    A.ASH_MINUTES = 120;
    A.ASH_PRICE = 4;
    A.ASH_DAILY_LIMIT = 3;
    A.ASH_CARRY_LIMIT = 4;
    A.ashState = () => {
        const s = A.state();
        s.ashStatues = Math.max(0, Math.floor(Number(s.ashStatues) || 0));
        if (Number(s.ashSoldDay) !== A.day()) { s.ashSoldDay = A.day(); s.ashSoldToday = 0; }
        return s;
    };
    A.canMakeAsh = () => {
        const s = A.ashState();
        const artistPath = A.hasArtMind() || setup.Careers?.playerFormerOccupation?.() === "artist" || s.tools;
        return Boolean(artistPath && A.atWorkshop() && s.ashStatues < A.ASH_CARRY_LIMIT);
    };
    A.makeAshStatue = () => {
        if (!A.canMakeAsh()) return false;
        const activity = setup.GameTime.advance(A.ASH_MINUTES, {source:"art393:ashStatue"});
        if (activity?.interrupted || setup.GameTime.terminalState()) return false;
        A.ashState().ashStatues += 1;
        setup.Learning?.grantWork?.(["crafting"], {ratio:0.25});
        return true;
    };
    // The reseller pays from their own purse, or passes the statuettes on at
    // once to the market's passers-by, who pay: the coins are always real.
    A.ashPayers = () => {
        const seller = A.reseller();
        if (!seller) return [];
        return [seller, ...A.buyers(A.ASH_PRICE, [seller.id])];
    };
    A.ashBuyable = () => {
        const s = A.ashState();
        if (!s.ashStatues) return 0;
        const cash = A.ashPayers().reduce((n, p) => n + Math.floor((Number(setup.NPCEconomy.profile(p).wallet) || 0) / A.ASH_PRICE), 0);
        return Math.max(0, Math.min(s.ashStatues, A.ASH_DAILY_LIMIT - s.ashSoldToday, cash));
    };
    A.sellAshStatues = () => {
        const count = A.ashBuyable();
        if (!count) return 0;
        const s = A.ashState();
        let left = count;
        for (const payer of A.ashPayers()) {
            const account = setup.NPCEconomy.profile(payer);
            while (left > 0 && (Number(account.wallet) || 0) >= A.ASH_PRICE) {
                account.wallet -= A.ASH_PRICE; setup.Economy.changeTokens(A.ASH_PRICE); left--;
            }
            if (!left) break;
        }
        const sold = count - left;
        s.ashStatues -= sold; s.ashSoldToday += sold;
        setup.GameTime.advance(15, {source:"art393:ashSale"});
        return sold;
    };
})();
