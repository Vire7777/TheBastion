"use strict";
/* Artist studio 117 — three recurring, persistent people from the real NPC
 * basin. Studio attendance is a venue placement, not a fresh NPC generator.
 * Collaboration is a real work with paid materials, time and two beneficiaries.
 */
setup.ArtStudio = setup.ArtStudio || {};
(() => {
    const S = setup.ArtStudio;
    const A = setup.ArtCareer;
    S.VENUE = "artStudio";
    S.state = () => {
        const s = setup.WorldState.section("artistStudio117", {exchanged:{}, collaborated:{},
            sharedStock:{}, lastStockDay:null, donated:0, taken:0, used:0,
            standing:0, warned:false, banUntilDay:0, lastFeedback:null, relationImpactByNpc:{}, npcConsumed:0});
        if (!s.exchanged || typeof s.exchanged !== "object") s.exchanged = {};
        if (!s.collaborated || typeof s.collaborated !== "object") s.collaborated = {};
        if (!s.sharedStock || typeof s.sharedStock !== "object") s.sharedStock = {};
        if (!s.relationImpactByNpc || typeof s.relationImpactByNpc !== "object") s.relationImpactByNpc = {};
        if (s.lastStockDay == null || !Number.isFinite(Number(s.lastStockDay)))
            s.lastStockDay = Math.max(0, A.day() - 3);
        for (const key of ["donated","taken","used","standing","banUntilDay","npcConsumed"])
            if (!Number.isFinite(Number(s[key]))) s[key] = 0;
        if (Number(s.collectiveLedgerVersion || 0) < 140) {
            // In v139 the standing meter was capped at +30 and was reset
            // after a ban. Actual donations/withdrawals/crafting were always
            // recorded, so recover the true net ledger without losing items.
            s.standing=Number(s.donated)-Number(s.taken)-Number(s.used);
            s.collectiveLedgerVersion=140;
        }
        return s;
    };
    S.regulars = () => {
        const population = setup.NPC.ensurePopulation();
        const ownerId = setup.LowerDistrict.ensure().placeOwners.artStudio;
        return population.filter(p => p && p.alive && p.occupation === "artist"
            && Number(p.age) >= 18 && !p.isMinor && p.id !== ownerId)
            .sort((a,b) => String(a.id).localeCompare(String(b.id))).slice(0,3);
    };
    S.atWorkToday = (person,index,day,minute) => {
        const start = 510 + 90*index;  // 08:30 / 10:00 / 11:30
        const end = 960 + 60*index;   // 16:00 / 17:00 / 18:00
        return minute >= start && minute < end && ((day + 2*index) % 7) < 5;
    };
    setup.NPCScheduleHooks.register("artistStudio117",95,function() {
        const day = Math.max(1,Number(setup.WorldState.currentDay())||1);
        const minute = Number(setup.WorldState.minuteOfDay())||0;
        S.regulars().forEach((person,index) => {
            if (!S.atWorkToday(person,index,day,minute) || !person.state) return;
            const state = person.state;
            if (state.currentVenue || state.expeditionAwayId || state.investigationMissing
                || Number(state.investigationSummonedUntil)>setup.WorldState.absoluteMinute()
                || Number(state.injury?.severity)>=20 || Number(state.illness?.severity)>=20
                || ["sleeping","secretAssembly","attendingAssembly","visitingPatient",
                    "accompanyingPatient","waitingTreatment","outsideBastion"].includes(state.activity)) return;
            state.currentLocation = 10;
            state.currentVenue = S.VENUE;
            state.activity = "working";
        });
    });
    S.present = () => {
        if (!A.atPublicBench()) return [];
        const people=setup.NPC.presentAt(10,{venue:S.VENUE})
            .filter(p => S.regulars().some(r => r.id === p.id));
        // The collective's deeds are learned in the studio, not via
        // omniscient remote updates. A returning artist also catches up.
        S.syncCollectiveRespect?.(people);
        return people;
    };
    S.person = personId => {
        if (!A.atPublicBench()) return null;
        const person=setup.NPC.personById(String(personId||""));
        return person && person.alive && Number(person.age)>=18 && !person.isMinor
            && person.occupation==="artist" && person.state?.currentVenue===S.VENUE
            && setup.NPC.isVisibleToPlayer(person) ? person : null;
    };
    // Work is observable evidence: speaking to a working artist inside the
    // communal studio teaches their profession even if they decline to say it.
    // Never expose that profession from elsewhere or from mere roster casting.
    S.isDialogueArtist = person => {
        if (!A.atPublicBench() || !person || !person.alive || person.occupation !== "artist"
            || !S.person(person.id) || person.state?.activity !== "working") return false;
        if (!setup.NPC.isOccupationKnown(person)) setup.NPC.revealPublicOccupation(person);
        return true;
    };
    S.canExchange = personId => {
        const person = S.person(personId);
        return S.isDialogueArtist(person)
            && Number(S.state().exchanged[personId]||0) !== A.day();
    };
    S.exchange = personId => {
        if (!S.canExchange(personId)) return false;
        const person = S.person(personId);
        const result = setup.InteractionResolution.resolve(person, {
            action:"exchangeArtIdeas117",context:"social",difficulty:5,
            skills:["crafting","appraisal","reasoning"],randomRange:7,threshold:0,slope:2
        });
        S.state().exchanged[personId] = A.day();
        setup.GameTime.advance(30,{source:"art117:discuss"});
        if (result.success) {
            setup.SocialActions.changeRelation(person,{familiarity:4,trust:1,affinity:1,respect:1});
            setup.Learning?.grantXp?.("crafting",1,{source:"event"});
        } else setup.SocialActions.changeRelation(person,{familiarity:2,trust:-1});
        setup.LowerDistrict.setResult(result.success ? "art117.social.good" : "art117.social.bad",
            {name:setup.World.personName(person)},result.success ? "good" : "neutral");
        return result;
    };
    S.canCollaborate = personId => {
        const person = S.person(personId);
        if (!S.isDialogueArtist(person)
            || Number(S.state().collaborated[person.id] || 0) === A.day()) return false;
        const relation = person.playerRelation || {};
        return Number(relation.familiarity || 0) >= 6 && Number(relation.trust || 0) >= 0;
    };
    S.recordCollaboration = (personId, day) => {
        S.state().collaborated[String(personId)] = Number(day)||A.day();
        const person=setup.NPC.personById(personId);
        if (person) setup.SocialActions.changeWorkRelation(person,{familiarity:4,respect:3,trust:2});
    };
    /* v0.2.139: One genuinely shared supply cupboard at the public studio.
     * Adult artist residents add small common finds after their work shifts.
     * A capped, serialized stock does not include merchant merchandise,
     * money or fabricated NPCs. Every withdrawal is an actual transfer.
     */
    S.STOCK_CAP = 48;
    S.COMMON_PARTS = Object.freeze(["scrapCloth", "wire", "salvagedMetal", "glassMarbles", "dentedBowl"]);
    // v140: feedback belongs to the collective, not a new limitless
    // relationship-farming source. A net hundred gifts buys at most 20
    // points of respect; a net deficit of 30 costs at most 20.
    S.MAX_COLLECTIVE_RESPECT = 20;
    S.WARN_DEBT = -15;
    S.BAN_DEBT = -30;
    S.socialTarget = balance => {
        const amount = Number(balance) || 0;
        if (amount >= 0) return Math.min(S.MAX_COLLECTIVE_RESPECT, Math.floor(amount / 5));
        const negative=Math.min(S.MAX_COLLECTIVE_RESPECT,
            Math.floor((-amount * S.MAX_COLLECTIVE_RESPECT) / 30));
        return negative ? -negative : 0;
    };
    S.syncCollectiveRespect = people => {
        const state=S.state();
        const target=S.socialTarget(state.standing);
        const impact=state.relationImpactByNpc;
        const owner=setup.LowerDistrict.venueOwner("artStudio");
        const visible=[...(people||[])];
        if (owner && owner.alive && Number(owner.age)>=18 && !owner.isMinor
            && owner.state?.currentVenue === S.VENUE
            && setup.NPC.isVisibleToPlayer(owner)
            && !visible.some(p=>p.id===owner.id)) visible.push(owner);
        visible.slice(0,4).forEach(person => {
            if (!person?.id) return;
            const previous=Math.max(-20,Math.min(20,Math.trunc(Number(impact[person.id])||0)));
            const delta=target-previous;
            if (!delta) return;
            // changeWorkRelation compresses every +2/+20 into a +1/+2.
            // Use the uncapped work-event path, not conversation farming caps.
            const relation=setup.SocialActions.ensureRelation(person);
            const before=Number(relation.respect)||0;
            setup.SocialActions.changeRelation(person,{respect:delta},{ignoreSocialCaps:true});
            // Respect itself is bounded [-100,100]. Track the actual delta:
            // otherwise +20 at respect 95 would add only +5, then reversing
            // the contribution would subtract 20 and invent a -15 penalty.
            const after=Number(person.playerRelation?.respect)||0;
            impact[person.id]=previous+(after-before);
        });
    };
    S.stockTotal = () => Object.values(S.state().sharedStock).reduce((total, value) =>
        total + Math.max(0, Math.floor(Number(value) || 0)), 0);
    // Materials temporarily taken during an inquiry have reserved places.
    // Otherwise the studio could refill all 48 slots, and recovery would overflow.
    S.committedStockTotal = () => S.stockTotal() +
        (setup.ArtIncidents?.reservedStockSlots?.()||0);
    S.isBanned = () => {
        setup.ArtIncidents?.tick?.();
        S.reconcileBan?.();
        return Number(S.state().banUntilDay) > A.day();
    };
    S.allowed = () => !S.isBanned();
    S.restock = () => {
        const state = S.state();
        const current = A.day();
        // No future stock: today's artists finish their shifts in the evening.
        const through = setup.WorldState.minuteOfDay() >= 1080 ? current : current - 1;
        if (through <= Number(state.lastStockDay)) return state.sharedStock;
        const residents = S.regulars();
        const from = Math.max(Number(state.lastStockDay) + 1, through - 34);
        for (let day = from; day <= through; day++) {
            residents.forEach((person, index) => {
                if (!S.atWorkToday(person, index, day, 840)) return;
                const seed = setup.Utils.stringHash(`studio139:material:${day}:${person.id}`) >>> 0;
                // Artists really use donated common parts in their own work.
                // Leave a small communal reserve; never silently consume rare
                // expedition components. This opens space for future gifts.
                for(let n=0;n<2 && S.stockTotal()>6;n++) {
                    const available=S.COMMON_PARTS.filter(id => Number(state.sharedStock[id])>0);
                    if (!available.length) break;
                    const chosen=available[(seed + n*11) % available.length];
                    state.sharedStock[chosen]--;
                    state.npcConsumed++;
                }
                if (S.committedStockTotal() >= S.STOCK_CAP) return;
                const item = S.COMMON_PARTS[seed % S.COMMON_PARTS.length];
                state.sharedStock[item] = Math.max(0, Number(state.sharedStock[item]) || 0) + 1;
            });
        }
        state.lastStockDay = through;
        return state.sharedStock;
    };
    // Both materials and individual completed artworks occupy real slots in
    // the SAME communal reserve, with the SAME contribution/withdrawal ledger.
    S.canStock = id => A.YARD_IDS.includes(id) || Boolean(A.isToken(id) && A.fromToken(id));
    S.sharedCount = id => {
        if (!S.canStock(id)) return 0;
        S.restock();
        return Math.max(0, Math.floor(Number(S.state().sharedStock[id]) || 0));
    };
    S.speaker = () => S.present()[0] || setup.LowerDistrict.venueOwner("artStudio") || null;
    S.speakerName = () => {
        const person = S.speaker();
        return person ? setup.World.encounterName(person) : setup.t("art139.group");
    };
    S.feedback = (key, values={}) => {
        S.state().lastFeedback = {key, values, day:A.day()};
    };
    S.onContribution = count => {
        if (!(Number(count)>0)) return;
        const state=S.state();
        state.donated += count;
        // A net ledger: contributing and later taking the same piece
        // returns the player to neutrality. No cap on the ledger itself.
        state.standing=(Number(state.standing)||0)+count;
        if (state.standing >= 0) state.warned=false;
        S.feedback("art139.deposited", {count, name:S.speakerName()});
    };
    S.onUse = (count, crafted=false) => {
        if (!(Number(count)>0)) return;
        const state=S.state();
        if (crafted) state.used += count;
        else state.taken += count;
        state.standing=(Number(state.standing)||0)-count;
        const person=S.speakerName(); // also updates present artists' respect
        if (!state.warned && state.standing <= S.WARN_DEBT) {
            state.warned=true;
            S.feedback("art139.warning", {name:person});
        } else if (state.warned && state.standing <= S.BAN_DEBT) {
            state.banUntilDay=A.day()+7;
            S.feedback("art139.expelled", {name:person});
        } else if (!crafted) S.feedback("art139.taken", {count});
    };
    S.reconcileBan = () => {
        const state=S.state();
        if (Number(state.banUntilDay)>0 && A.day()>=state.banUntilDay) {
            state.banUntilDay=0;
            // An exclusion expires, but a debt of 30 materials does not
            // magically become an equal contribution. Goodwill must be earned.
            state.warned=false;
            S.feedback("art139.return",{});
        }
    };
    S.canManage = () => A.atPublicBench() && S.allowed();
    // An artwork has a unique token; storing it is a genuine contribution.
    // Withdrawing it later uses onUse(1), cancelling that same contribution.
    S.putWork = work => {
        if (!work || ["sold","gifted"].includes(work.status) || !A.work(work.id) || !S.allowed()) return false;
        const token=A.token(work);
        if (S.sharedCount(token) || S.committedStockTotal() >= S.STOCK_CAP) return false;
        S.state().sharedStock[token]=1;
        work.status="reserve";
        S.onContribution(1);
        return true;
    };
    S.deposit = (id, all=false) => {
        if (!S.canManage() || !S.canStock(id)) return 0;
        const artwork=A.isToken(id) ? A.fromToken(id) : null;
        if (artwork && artwork.status!=="home") return 0;
        S.restock();
        let moved=0;
        const target=all ? Infinity : 1;
        while (moved < target && S.committedStockTotal() < S.STOCK_CAP) {
            const index=artwork ? setup.Economy.inventory().indexOf(id) : setup.Inventory.findRemovableIndex(id);
            if (index<0 || setup.Inventory.removeAt(index,{silent:true,artTransfer:Boolean(artwork)})!==id) break;
            S.state().sharedStock[id]=S.sharedCount(id)+1;
            if (artwork) artwork.status="reserve";
            moved++;
        }
        if (moved) {
            S.onContribution(moved);
            setup.GameTime.advance(15,{source:"art139:deposit"});
        }
        return moved;
    };
    S.depositAll = () => {
        if (!S.canManage()) return 0;
        S.restock();
        let moved=0;
        for (const id of A.YARD_IDS) {
            while (S.committedStockTotal() < S.STOCK_CAP) {
                const index=setup.Inventory.findRemovableIndex(id);
                if (index<0 || setup.Inventory.removeAt(index,{silent:true})!==id) break;
                S.state().sharedStock[id]=S.sharedCount(id)+1;
                moved++;
            }
        }
        if (moved) {
            S.onContribution(moved);
            setup.GameTime.advance(15,{source:"art139:deposit"});
        }
        return moved;
    };
    S.withdraw = id => {
        if (!S.canManage() || S.sharedCount(id)<1 || !setup.Inventory.canAdd(1)) return false;
        const artwork=A.isToken(id) ? A.fromToken(id) : null;
        if (artwork && artwork.status!=="reserve") return false;
        if (!setup.Inventory.addItem(id,{silent:true})) return false;
        S.state().sharedStock[id]--;
        if (artwork) artwork.status="home";
        S.onUse(1);
        setup.GameTime.advance(15,{source:"art139:withdraw"});
        return true;
    };
    S.consumeShared = id => {
        if (!S.canManage() || S.sharedCount(id)<1) return false;
        S.state().sharedStock[id]--;
        return true;
    };
    S.restoreShared = id => {
        if (!A.YARD_IDS.includes(id)) return false;
        S.state().sharedStock[id]=Math.max(0, Number(S.state().sharedStock[id]) || 0)+1;
        return true;
    };
    S.finishCraftUse = consumed => {
        const count = consumed.filter(entry => entry.from === "shared").length;
        if (count) S.onUse(count, true);
    };
    S.banDaysRemaining = () => Math.max(0, Number(S.state().banUntilDay || 0)-A.day());
    S.banDurationLabel = () => {
        const days=S.banDaysRemaining();
        return setup.t(days === 1 ? "art139.oneDay" : "art139.days", {days});
    };
    // Only offered within a conversation with this exact, present artist.
    // All costs, material removal and revenue sharing remain in ArtCareer.
    S.offerCollaboration = person => {
        if (!S.isDialogueArtist(person)) return {text:setup.t("art117.social.unavailable")};
        const name = setup.NPC.displayName(person);
        if (Number(S.state().collaborated[person.id] || 0) === A.day())
            return {text:setup.t("art117.social.collabAlready",{name})};
        if (!S.canCollaborate(person.id))
            return {text:setup.t("art117.social.collabLocked",{name})};
        if (!A.state().tools) return {text:setup.t("art117.social.toolsNeeded",{name})};
        const recipe=A.COLLAB_RECIPES.jointAssemblage;
        if (!A.hasParts(recipe)) return {text:setup.t("art117.social.partsNeeded",{
            name,parts:recipe.parts.map(id=>setup.Inventory.itemName(id)).join(" + ")})};
        if (setup.Economy.tokens() < recipe.fee)
            return {text:setup.t("art117.social.feeNeeded",{name,fee:recipe.fee})};
        if (A.activeWorks().length >= 18)
            return {text:setup.t("art117.social.storageFull",{name})};
        const work=A.craft("jointAssemblage",{partnerId:person.id});
        if (!work) return {text:setup.t("art117.social.unavailable")};
        setup.LowerDistrict.setResult("art117.social.collabSuccess",{name},"good");
        return {text:setup.t("art117.social.collabSuccess",{name}),artStudioCompletion:true};
    };
    setup.ConversationProviders.register({
        id:"artist-studio-122",priority:43,
        actionGroups(person) {
            if (!S.isDialogueArtist(person)) return [];
            const actions=[];
            if (S.canExchange(person.id)) actions.push({
                id:"art122:exchange",labelKey:"art117.social.exchange",cssClass:"is-discussion"
            });
            actions.push({id:"art122:collaborate",labelKey:"art117.social.offer",cssClass:"is-discussion"});
            return [{headingKey:"conversation.category.workplace",actions}];
        },
        resolveAction(person,id) {
            if (id !== "art122:exchange" && id !== "art122:collaborate") return undefined;
            if (!S.isDialogueArtist(person)) return {text:setup.t("art117.social.unavailable")};
            if (id === "art122:collaborate") return S.offerCollaboration(person);
            if (!S.canExchange(person.id)) return {text:setup.t("art117.social.done")};
            const result=S.exchange(person.id);
            return {text:setup.t(result.success ? "art117.social.good" : "art117.social.bad",{
                name:setup.NPC.displayName(person)
            })};
        }
    });
})();
