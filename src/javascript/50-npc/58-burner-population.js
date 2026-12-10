"use strict";

/* v201 - one real, fully persistent population, no off-screen reservoir.
 * Names are selected when the official weekly List is posted, never
 * reserved for unknown future weeks. The ExpeditionYard tribute calendar
 * remains authoritative for quantities and diplomatic revisions. */
setup.BurnerPopulation = setup.BurnerPopulation || {};
(() => {
    const B = setup.BurnerPopulation;
    B.VERSION = 3;
    B.BASELINE = Object.freeze({ children: 30, adolescents: 20, adults: 130 });
    B.RECIPES = Object.freeze([
        { a: 1, c: 3, t: 0, kind: "singleParent" },
        { a: 1, c: 2, t: 1, kind: "singleParent" },
        { a: 1, c: 0, t: 2, kind: "guardian" },
        { a: 2, c: 2, t: 0, kind: "couple" },
        { a: 2, c: 1, t: 1, kind: "couple" },
        { a: 2, c: 0, t: 0, kind: "couple" },
        { a: 1, c: 1, t: 0, kind: "singleParent" },
        { a: 1, c: 0, t: 1, kind: "guardian" },
        { a: 0, c: 3, t: 0, kind: "orphans" },
        { a: 0, c: 2, t: 0, kind: "orphans" },
        { a: 0, c: 3, t: 1, kind: "orphans" },
        { a: 0, c: 2, t: 2, kind: "orphans" },
        { a: 0, c: 0, t: 3, kind: "orphans" },
        { a: 2, c: 0, t: 1, kind: "couple" },
        { a: 1, c: 0, t: 0, kind: "alone" },
        { a: 0, c: 1, t: 1, kind: "siblings" }
    ]);
    B.STORIES = Object.freeze(["rationDebt", "lostHome", "quarrel", "formerTrade", "brokenPromise", "separatedFamily", "sickRelative", "mutualAid"]);
    B.day = () => Math.max(1, Math.floor(Number(setup.WorldState.currentDay()) || 1));
    B.state = () => {
        const state = setup.WorldState.section("burnerPopulation200", {
            version: B.VERSION, lastProcessedDay: 0, plans: {}, rescues: [],
            readDays: {}, appeals: {}, nextPersonSerial: 181, nextFamilySerial: 1,
            arrivals: [], losses: [], lastArrivalDay: 1, familyVoicesSeen: {}, lastAgingDay: 0
        });
        for (const key of ["plans", "readDays", "appeals", "familyVoicesSeen"]) if (!state[key] || typeof state[key] !== "object") state[key] = {};
        for (const key of ["arrivals", "losses", "rescues"]) if (!Array.isArray(state[key])) state[key] = [];
        // Save migration: discard advance-only nominations made in v200.
        // Preserve lists already read by the player or already delivered.
        if (Number(state.version) < 2) {
            Object.keys(state.plans).forEach(key => {
                const plan = state.plans[key];
                if (!plan || (!plan.delivered && !state.readDays[key])) delete state.plans[key];
                else plan.published = true;
            });
        }
        state.version = B.VERSION;
        return state;
    };
    B.group = person => Number(person.age) < 13 ? "children" : Number(person.age) < 18 ? "adolescents" : "adults";
    B.alive = () => setup.NPC.ensurePopulation().filter(p => p && p.alive !== false);
    B.counts = () => {
        const counts = { children: 0, adolescents: 0, adults: 0 };
        B.alive().forEach(person => { counts[B.group(person)] += 1; });
        return counts;
    };
    B.bounds = group => ({ min: Math.ceil(B.BASELINE[group] * 0.8), max: Math.floor(B.BASELINE[group] * 1.2) });
    B.unit = key => setup.RNG.unitFrom(`burner200:${setup.RNG.ensure().seed}:${key}`);
    B.occupationProtected = person => {
        if (!person || person.alive === false) return true;
        if (Number(person.age) < 18) return false;
        // Actual Council seats and highest-level posts retain their political
        // immunity. Ordinary doctors, chemists, priests, clerks, secretaries,
        // the gate guard, the receptionist and the 32 mentors do NOT.
        if (person.councilRole === "councillor" || ["adviser", "official"].includes(person.occupation)) return true;
        if (Object.keys(person).some(key => /Supervisor$/.test(key) && person[key] === true)) return true;
        const highest={
            forgeGrade:4,repairGrade:4,pressGrade:4,cutterGrade:4,
            marketGrade:4,courierGrade:2,warehouseHandlingGrade:4,warehouseRecordsGrade:4,
            restaurantKitchenGrade:4,restaurantStoresGrade:4,infirmaryCareGrade:4,
            infirmaryPharmacyGrade:4,insectWorksGrade:3
        };
        return Object.entries(highest).some(([key,grade])=>Number(person[key])===grade);
    };
    B.available = function (person, dueDay, otherPlans = true) {
        // A protected councillor is never selected ordinarily. The only
        // exemption is their OWN publicly recorded, adult-for-adult voluntary
        // substitution for this particular announced convoy.
        const plan=B.state().plans[String(dueDay)];
        const voluntary=Boolean(person && plan && !plan.delivered &&
            plan.ids?.includes(person.id) && plan.voluntarySwaps?.some(x=>
                x.councillorId===person.id && x.dueDay===Number(dueDay)
                && x.status==="promised" && x.category===plan.categories?.[person.id]));
        if (B.occupationProtected(person) && !voluntary) return false;
        if (person.state && (person.state.investigationMissing || person.state.departedFromBastion)) return false;
        // The nominated person may be physically in the tribute convoy at
        // collection time. That does not exempt them from the same real List.
        if (person.state?.expeditionAwayId && Number(person.state.burnerConvoyDueDay)!==Number(dueDay)) return false;
        if (B.state().rescues.some(rescue => Number(rescue.dueDay)===Number(dueDay)
            && (rescue.ids||[]).includes(person.id))) return false;
        if (otherPlans) {
            const plans = B.state().plans;
            if (Object.keys(plans).some(key => Number(key) !== Number(dueDay)
                && Number(key) >= B.day() && plans[key].ids && plans[key].ids.includes(person.id))) return false;
        }
        return true;
    };
    B.DEMAND_KEYS = Object.freeze(["children", "adolescents", "youngWomen", "youngMen", "olderAdults", "adultWorkers"]);
    B.demandGroups = demand => ({
        children:Math.max(0,Math.floor(Number(demand?.children)||0)),
        adolescents:Math.max(0,Math.floor(Number(demand?.adolescents)||0)),
        adults:["youngWomen","youngMen","adultWorkers","olderAdults"].reduce((n,k)=>
            n + Math.max(0,Math.floor(Number(demand?.[k])||0)),0)
    });
    B.demandCounts = demand => Object.fromEntries(B.DEMAND_KEYS.map(key =>
        [key,Math.max(0,Math.floor(Number(demand?.[key])||0))]));
    B.bandForDemand = key => key === "children" || key === "adolescents" ? key : "adults";
    B.matchesDemand = function (person,key) {
        if (!person || person.alive === false) return false;
        const age=Number(person.age), sex=person.sex;
        if (key === "children") return age < 13;
        if (key === "adolescents") return age >= 13 && age < 18;
        if (key === "youngWomen") return age >= 18 && age <= 39 && sex === "female";
        if (key === "youngMen") return age >= 18 && age <= 39 && sex === "male";
        if (key === "olderAdults") return age >= 60;
        if (key === "adultWorkers") return age >= 18 && age < 60;
        return false;
    };
    B.candidates = function (group, dueDay, reserved = [], futureLosses = {}) {
        const counts=B.counts(), floor=B.bounds(group).min;
        const cap=Math.max(0,counts[group]-floor-Number(futureLosses[group]||0));
        if (!cap) return [];
        const exclude=new Set(reserved);
        return B.alive().filter(p => B.group(p)===group && B.available(p,dueDay) && !exclude.has(p.id))
            .sort((a,b) => B.rank(a,dueDay)-B.rank(b,dueDay)||a.id.localeCompare(b.id)).slice(0,cap);
    };
    B.rank = (person,dueDay) => (Number((setup.NPC.OCCUPATIONS[person.occupation]||{}).tier)||1)*.10
        + B.unit(`${dueDay}:person:${person.id}`);
    // Distinct requests are respected literally. No old man can fill a
    // request for a young woman; a shortage is a real diplomatic shortage.
    B.selectDetailed = function (demand,dueDay,keep=[]) {
        const needs=B.demandCounts(demand), counts=B.counts();
        const capacity=Object.fromEntries(["children","adolescents","adults"].map(k=>
            [k,Math.max(0,counts[k]-B.bounds(k).min)]));
        const used=new Set(), taken={children:0,adolescents:0,adults:0};
        const ids=[],categories={};
        const tryTake=(person,key) => {
            if (!person || used.has(person.id) || !B.available(person,dueDay,false)
                || !B.matchesDemand(person,key) || taken[B.bandForDemand(key)]>=capacity[B.bandForDemand(key)]) return false;
            used.add(person.id);ids.push(person.id);categories[person.id]=key;
            taken[B.bandForDemand(key)]++;return true;
        };
        // Retain nominated people only when they still fit a real requested
        // category. Specific adult categories are filled before generic work.
        for(const key of B.DEMAND_KEYS) {
            let remaining=needs[key];
            for(const id of keep) {
                if (!remaining) break;
                const person=setup.NPCState.personById(id);
                if (tryTake(person,key)) remaining--;
            }
            if (!remaining) continue;
            const candidates=B.alive().filter(p=>!used.has(p.id)&&B.matchesDemand(p,key)
                && B.available(p,dueDay)).sort((a,b)=>B.rank(a,dueDay)-B.rank(b,dueDay)||a.id.localeCompare(b.id));
            for (const person of candidates) {
                if (!remaining || taken[B.bandForDemand(key)]>=capacity[B.bandForDemand(key)]) break;
                if (tryTake(person,key)) remaining--;
            }
        }
        const actual=Object.fromEntries(B.DEMAND_KEYS.map(k=>[k,ids.filter(id=>categories[id]===k).length]));
        const shortfall=Object.fromEntries(B.DEMAND_KEYS.map(k=>[k,Math.max(0,needs[k]-actual[k])]));
        return {ids,categories,shortfall};
    };
    B.select = (demand,dueDay,keep=[]) => B.selectDetailed(demand,dueDay,keep).ids;
    B.publishAmendment = function (plan,reason,oldIds) {
        if (!plan || !oldIds || JSON.stringify(oldIds)===JSON.stringify(plan.ids)) return false;
        const state=B.state();
        plan.nominationsChanged=(Number(plan.nominationsChanged)||0)+1;
        plan.amendments=Array.isArray(plan.amendments)?plan.amendments:[];
        plan.amendments.push({day:B.day(),reason,removed:oldIds.filter(id=>!plan.ids.includes(id)),
            added:plan.ids.filter(id=>!oldIds.includes(id))});
        // The player must physically read the amended notice to learn new names.
        state.readDays[String(plan.dueDay)]=false;
        setup.EventLedger.emit({id:`burner200:amend:${plan.dueDay}:${plan.nominationsChanged}`,
            source:"burnerPopulation",family:"burnerList",type:"officialAmendment",
            actorIds:plan.ids.slice(),truth:{dueDay:plan.dueDay,reason,ids:plan.ids.slice()},knownTo:[]});
        return true;
    };
    B.reconcilePublicDemand = function (tribute) {
        if (!tribute || !tribute.announced || tribute.completed) return null;
        const state=B.state(),plan=state.plans[String(tribute.dueDay)];
        if (!plan || plan.delivered) return plan||null;
        const newDemand=setup.ExpeditionYard.cloneBurnerPayload(tribute.demand);
        if (JSON.stringify(B.demandCounts(newDemand)) === JSON.stringify(B.demandCounts(plan.demand))) return plan;
        const previous=plan.ids.slice(),chosen=B.selectDetailed(newDemand,plan.dueDay,plan.ids);
        plan.ids=chosen.ids;plan.categories=chosen.categories;plan.demand=newDemand;
        plan.shortfall=chosen.shortfall;
        B.publishAmendment(plan,"officialDemandRevision",previous);
        return plan;
    };
    // A public nomination is selected when the official demand is posted.
    // Unlike v200, no private list exists beforehand: every resident is a
    // possible candidate until the actual weekly publication.
    B.postList = function (tribute) {
        if (!tribute || !tribute.announced) return null;
        const dueDay = Number(tribute.dueDay);
        const state = B.state(), key = String(dueDay);
        if (state.plans[key]) {
            const old=state.plans[key];
            if (!old.categories && !old.delivered) {
                const chosen=B.selectDetailed(old.demand||tribute.demand,dueDay,old.ids||[]);
                const before=(old.ids||[]).slice();old.ids=chosen.ids;old.categories=chosen.categories;
                B.publishAmendment(old,"legacyCategoryCorrection",before);
            }
            return B.reconcilePublicDemand(tribute);
        }
        // A missed collection must not generate names after it happened.
        if (tribute.completed) return null;
        // Resolve the *real* Council and terminal career ranks at publication.
        // Do not summon a new councillor or shuffle the mentor registry later.
        if (setup.CouncilHouse?.ensurePolitics) setup.CouncilHouse.ensurePolitics();
        if (setup.Mentors?.ensureAssignments) setup.Mentors.ensureAssignments();
        const demand = setup.ExpeditionYard.cloneBurnerPayload(tribute.demand);
        const chosen = B.selectDetailed(demand, dueDay);
        const plan = { dueDay, publishedDay:B.day(), demand, ids:chosen.ids,
            categories:chosen.categories, shortfall:chosen.shortfall, published:true,
            delivered:false, nominationsChanged:0 };
        state.plans[key] = plan;
        return plan;
    };
    B.currentPlan = function () {
        const tribute = setup.ExpeditionYard.currentBurnerTribute();
        return tribute && tribute.announced ? B.postList(tribute) : null;
    };
    B.published = () => Boolean(B.currentPlan());
    B.readList = function () {
        if (!B.published()) return null;
        const plan = B.currentPlan(), state = B.state();
        state.readDays[String(plan.dueDay)] = true;
        // Reading the actual notice reveals names, not only an abstract event.
        plan.ids.forEach(id=>{
            const person=setup.NPCState.personById(id);
            if(person) setup.NPC.revealPublicName(person);
        });
        const eventId = `burner200:public:${plan.dueDay}`;
        if (!setup.EventLedger.findRecord(eventId)) setup.EventLedger.emit({id:eventId,
            source:"burnerPopulation",family:"burnerList",type:"publicNomination",
            actorIds:plan.ids.slice(),truth:{dueDay:plan.dueDay,personIds:plan.ids.slice()},knownTo:[]});
        setup.EventLedger.teach(eventId,"player",{key:"burner200.list.read",firsthand:true,level:2,reliability:"confirmed"});
        for (let number=1;number<=Number(plan.nominationsChanged||0);number++) {
            const amendmentId=`burner200:amend:${plan.dueDay}:${number}`;
            if (setup.EventLedger.findRecord(amendmentId)) setup.EventLedger.teach(amendmentId,"player",
                {key:"burner200.list.read",firsthand:true,level:2,reliability:"confirmed"});
        }
        return plan;
    };
    B.petition = function (personId) {
        if (!B.published()) return "closed";
        const plan = B.currentPlan(), state = B.state();
        if (!state.readDays[String(plan.dueDay)] || plan.delivered || !plan.ids.includes(personId)) return "closed";
        const key = `${plan.dueDay}:${personId}`;
        if (state.appeals[key]) return "already";
        state.appeals[key] = { day:B.day(), result:"pending" };
        // Real time passes, with the usual world consequences. An appeal is
        // not automatically accepted or a way to choose whom to condemn.
        setup.GameTime.advance(30);
        const skill = typeof setup.ExpeditionYard.skill === "function" ? Number(setup.ExpeditionYard.skill("persuasion")) || 0 : 0;
        const chance = setup.Utils.clamp(0.12 + skill * 0.022 - Number(setup.ExpeditionYard.ensure({skipRelics:true}).burners.tension) * 0.0012, 0.03, 0.48);
        const passed = B.unit(`appeal:${key}:${B.day()}`) < chance;
        const current = B.state().plans[String(plan.dueDay)];
        if (!passed || !current || current.delivered || !current.ids.includes(personId)) {
            state.appeals[key].result = "refused"; return "refused";
        }
        const target = setup.NPCState.personById(personId);
        const category=current.categories?.[personId] || B.DEMAND_KEYS.find(key=>B.matchesDemand(target,key));
        const replacement=B.alive().filter(p=>!current.ids.includes(p.id)&&B.matchesDemand(p,category)
            && B.available(p,plan.dueDay)).sort((a,b)=>B.rank(a,plan.dueDay)-B.rank(b,plan.dueDay))[0];
        if (!replacement) { state.appeals[key].result = "noReplacement"; return "noReplacement"; }
        const previous=current.ids.slice();
        current.ids.splice(current.ids.indexOf(personId),1,replacement.id);
        current.categories=current.categories||{};
        delete current.categories[personId];current.categories[replacement.id]=category;
        // A successful exemption restores the original resident from a
        // journey as well as from the List; its substitute joins this voyage.
        if (target?.state?.burnerConvoyDueDay === Number(plan.dueDay)) {
            delete target.state.expeditionAwayId;
            delete target.state.burnerConvoyDueDay;
            target.state.activity="idle";
        }
        if (setup.ExpeditionYard?.amendActiveTributeCargo)
            setup.ExpeditionYard.amendActiveTributeCargo(plan.dueDay,personId,replacement.id);
        B.publishAmendment(current,"acceptedPetition",previous);
        state.appeals[key].result = "accepted";
        setup.EventLedger.emit({ id:`burner200:appeal:${key}`,source:"burnerPopulation",family:"burnerList",type:"appeal",
            actorIds:[personId,replacement.id],knownTo:[],outcome:"replaced",
            truth:{savedId:personId,replacementId:replacement.id},player:{key:"burner200.appeal.accepted"} });
        return "accepted";
    };
    // Keep the historical identity available by id while discarding the costly
    // daily simulation of a person who cannot return. This is an in-place
    // migration: existing references, old save ids and EventLedger remain valid.
    B.compactDeparted = function (person) {
        if (!person || person.alive !== false) return false;
        const keep = new Set(["id", "firstName", "lastName", "sex", "age", "familyId",
            "householdId", "homeLocation", "occupation", "alive", "death", "disappearance",
            "immigrant", "relationshipStatus", "partnerId", "specialRole", "state", "knowledge", "archivedResident"]);
        const surplus = Object.keys(person).filter(key => !keep.has(key) && !/Grade$/.test(key));
        const alreadyCompact = person.archivedResident === true && surplus.length === 0
            && person.state?.departedFromBastion === true
            && Object.keys(person.state).every(key => ["departedFromBastion", "activity", "currentLocation", "currentVenue"].includes(key))
            && Object.keys(person.knowledge || {}).every(key => ["name", "occupation", "family", "traits"].includes(key));
        if (alreadyCompact) return false;
        const wasKnown = person.knowledge && Boolean(person.knowledge.name);
        surplus.forEach(key => { delete person[key]; });
        person.state = { departedFromBastion:true,
            activity:person.disappearance ? "takenByBurners" : "dead", currentLocation:null,
            currentVenue:null };
        person.knowledge = {name:wasKnown,occupation:false,family:false,traits:[]};
        person.archivedResident = true;
        return true;
    };
    B.compactOldDeparted = function () {
        let changed = 0;
        setup.NPC.ensurePopulation().forEach(person => {
            if (person && person.alive === false && B.compactDeparted(person)) changed++;
        });
        return changed;
    };
    B.applyLoss = function (person, day, dueDay) {
        if (!person || person.alive === false) return false;
        // Only recorded direct kinship creates family grief. A shared familyId
        // or householdId is not a claim to parenthood (nor to siblinghood).
        const relatives = B.alive().filter(other => other.id !== person.id
            && (other.socialLinks || []).some(link => link.targetId === person.id
                && (link.roles || []).some(role => ["parent", "child", "sibling", "spouse", "partner", "guardian", "ward"].includes(role))));
        const minor = person.age < 18, child = person.age < 13;
        if (setup.Mentors?.onResidentLost) setup.Mentors.onResidentLost(person,day,dueDay);
        // An abduction is final in the engine but its fatal outcome is NOT
        // asserted as witnessed knowledge to the family or the player.
        person.alive = false;
        person.disappearance = { day, by:"burners", certainty:"unreturned", dueDay };
        person.state = person.state || {};
        person.state.departedFromBastion = true;
        person.state.currentLocation = null;
        person.state.currentVenue = null;
        person.state.activity = "takenByBurners";
        // A named captive cannot still be promised to tomorrow's expedition.
        // Preserve concluded expedition records: those are historical facts.
        if (setup.ExpeditionYard && typeof setup.ExpeditionYard.removeResidentFromFutureCrews === "function") {
            setup.ExpeditionYard.removeResidentFromFutureCrews(person.id);
        }
        const griefIds = [];
        relatives.forEach(relative => {
            const link = (relative.socialLinks || []).find(l => l.targetId === person.id);
            const roles = link && link.roles || [];
            const parent = roles.includes("parent") && Number(relative.age)>=Number(person.age)+15;
            const survivorMinor = Number(relative.age) < 18;
            const lostParent = survivorMinor && roles.includes("child");
            const lostSibling = survivorMinor && roles.includes("sibling");
            const spouse = roles.includes("spouse") || roles.includes("partner");
            const guardian = roles.includes("guardian"), ward=roles.includes("ward");
            const strength = lostParent ? 55 : ward ? 48 : lostSibling ? 43
                : guardian ? (child ? 44 : 34)
                : child ? (parent ? 52 : 33) : minor ? (parent ? 41 : spouse ? 34 : 28)
                : spouse ? 37 : parent ? 30 : 19;
            const resilience = Number(relative.mental && relative.mental.resilience) || 45;
            const change = Math.max(8, Math.round(strength * (1.12 - resilience / 280)));
            relative.state = relative.state || {};
            relative.state.grief = Math.min(100, (Number(relative.state.grief) || 0) + change);
            relative.state.griefUntilDay = Math.max(Number(relative.state.griefUntilDay)||0,
                day + (lostParent || child ? 60 : lostSibling || minor ? 42 : spouse ? 50 : 27));
            relative.state.burnerLosses = Array.isArray(relative.state.burnerLosses) ? relative.state.burnerLosses : [];
            relative.state.burnerLosses.push({personId:person.id,day,child,memberRole:parent?"parent":guardian?"guardian":ward?"ward":roles[0]||"family"});
            relative.mental = relative.mental || {stability:50,resilience:45};
            relative.mental.stability = Math.max(1,(Number(relative.mental.stability)||50) - Math.round(change * .55));
            if (spouse && relative.partnerId === person.id) {
                relative.partnerId = null;
                relative.relationshipStatus = "partnerMissing";
                relative.state.missingPartnerId = person.id;
                relative.state.missingPartnerSince = day;
                relative.deceasedPartnerName = `${person.firstName} ${person.lastName}`;
                (relative.socialLinks || []).filter(link=>link.targetId===person.id).forEach(link => {
                    link.roles = (link.roles || []).map(role => role === "spouse" || role === "partner" ? "missingPartner" : role);
                });
            }
            if (person.age >= 18 && person.occupation !== "unemployed") {
                relative.state.burnerIncomeShockUntil = day + 28;
                // The survivor has to buy essentials and absorb the loss of a
                // real household earner. No invented debt or fictional income.
                if (relative.age >= 18 && setup.NPCEconomy) {
                    const profile = setup.NPCEconomy.profile(relative);
                    const cash = Math.max(0, Number(profile.wallet)||0);
                    profile.wallet = Math.max(0,cash-Math.min(6,Math.ceil(cash*0.25)));
                    const economy=setup.NPCEconomy.ensure(relative);
                    economy.foodStock=Math.max(0,(Number(economy.foodStock)||0)-1);
                }
            }
            setup.NPC.setMood(relative,"grieving",{reason:"burnerFamilyLoss",durationMinutes:1440});
            if (relative.age >= 18 && setup.NPCLife) setup.NPCLife.note(relative.id,{tag:"bereaved",status:"bereaved",eventId:`burner200:taken:${dueDay}:${person.id}`,targetId:person.id,untilDay:day+60});
            griefIds.push(relative.id);
        });
        // A witnessed disappearance can leave a named rumour, without
        // granting the player direct knowledge before they actually hear it.
        if (griefIds.length && setup.Rumours && B.unit(`rumourLoss:${person.id}:${day}`)<.35) {
            setup.Rumours.publishFact({id:`burner-loss:${dueDay}:${person.id}`,
                source:"residentAccount",key:`burner200.rumourLoss.${Math.floor(B.unit(`rumourForm:${person.id}:${day}`)*3)}`,
                values:{name:`${person.firstName} ${person.lastName}`},
                topics:["social","council"],importance:5,durationDays:21,
                scope:"bastion",reliability:"confirmed",gazetteVisibility:0});
        }
        setup.EventLedger.emit({id:`burner200:taken:${dueDay}:${person.id}`,source:"burnerPopulation",family:"burnerList",type:"taken",
            actorIds:[person.id,...griefIds],witnessIds:griefIds,knownTo:[],
            truth:{personId:person.id,ageGroup:B.group(person),day,dueDay,relatives:griefIds},
            npcFacts:griefIds.map(id=>({personId:id,tag:"burnerLoss",targetId:person.id}))});
        // Preserve the significance of real relationships before this
        // irreversible archive compaction discards the captive's socialLinks.
        if (setup.YouthLives?.captureBeforeCompaction)
            setup.YouthLives.captureBeforeCompaction(person, day);
        if (setup.AdultRelationshipEcho?.captureBeforeCompaction)
            setup.AdultRelationshipEcho.captureBeforeCompaction(person, day);
        B.compactDeparted(person);
        return true;
    };
    B.releaseFromConvoy = function (dueDay,personIds,reason) {
        const state=B.state(),plan=state.plans[String(dueDay)];
        if (!plan || plan.delivered || B.day()>Number(dueDay)) return [];
        const previous=plan.ids.slice();
        const released=[...new Set(personIds||[])].filter(id=>plan.ids.includes(id));
        if (!released.length) return [];
        plan.ids=plan.ids.filter(id=>!released.includes(id));
        plan.categories=plan.categories||{};
        released.forEach(id=>{
            delete plan.categories[id];
            const person=setup.NPCState.personById(id);
            if (person?.state?.burnerConvoyDueDay === Number(dueDay)) {
                delete person.state.expeditionAwayId;
                delete person.state.burnerConvoyDueDay;
                person.state.activity="idle";
            }
        });
        B.publishAmendment(plan,reason||"convoyRescue",previous);
        state.rescues.push({day:B.day(),dueDay,ids:released.slice(),reason:reason||"convoyRescue"});
        setup.EventLedger.emit({id:`burner200:rescue:${dueDay}:${state.rescues.length}`,
            source:"burnerPopulation",family:"burnerList",type:"captivesFreed",
            actorIds:released,truth:{dueDay,ids:released,reason},knownTo:["player"]});
        return released;
    };
    B.resolve = function (day) {
        const state=B.state(),due=String(day),plan=state.plans[due];
        if (!plan || plan.delivered) return null;
        const expedition=setup.ExpeditionYard.ensure({skipRelics:true});
        const completed=expedition.burners && expedition.burners.tribute && expedition.burners.tribute.lastCompleted;
        const demand=completed && Number(completed.day)===day ? completed.demand : plan.demand;
        const goals=B.demandCounts(demand),capacity=Object.fromEntries(["children","adolescents","adults"]
            .map(group=>[group,Math.max(0,B.counts()[group]-B.bounds(group).min)]));
        const taken={children:0,adolescents:0,adults:0},actual=Object.fromEntries(B.DEMAND_KEYS.map(key=>[key,0]));
        const delivered=[];
        // A person not on the visible List is NEVER silently substituted
        // when a nominee died, fled or became unavailable before collection.
        for(const id of plan.ids) {
            const person=setup.NPCState.personById(id),category=plan.categories?.[id]
                || B.DEMAND_KEYS.find(key=>B.matchesDemand(person,key));
            const band=B.bandForDemand(category);
            if (!category || !goals[category] || !person || !B.available(person,day,false)
                || !B.matchesDemand(person,category) || actual[category]>=goals[category]
                || taken[band]>=capacity[band]) continue;
            delivered.push(id);actual[category]++;taken[band]++;
        }
        plan.finalDemand=setup.ExpeditionYard.cloneBurnerPayload(demand);
        plan.deliveredIds=delivered.slice();
        plan.shortfall=Object.fromEntries(B.DEMAND_KEYS.map(key=>[key,Math.max(0,goals[key]-actual[key])]));
        plan.delivered=true;plan.deliveredDay=day;
        delivered.forEach(id=>B.applyLoss(setup.NPCState.personById(id),day,day));
        state.losses.push({day,ids:delivered.slice(),shortfall:plan.shortfall});
        const deficit=Object.values(plan.shortfall).reduce((a,b)=>a+Number(b||0),0);
        if (deficit && setup.ExpeditionYard && typeof setup.ExpeditionYard.changeBurnerTension==="function")
            setup.ExpeditionYard.changeBurnerTension(Math.min(10,deficit*2),"insufficientHumanTribute");
        return plan;
    };
    B.arrivalNeeds = function () {
        const counts = B.counts();
        const demand = { children:3, adolescents:2, adults:1 };
        const target = {};
        Object.keys(counts).forEach(group => {
            const bounds = B.bounds(group);
            // Admissions are biased toward low cohorts, but never conjure
            // people already inside the bastion or exceed the upper ceiling.
            const regularNeed = Math.max(0,
                Math.min(8, B.BASELINE[group] - counts[group] + (counts[group] < bounds.min + 2 ? demand[group] : 0)));
            // A trainer's vacant specialty is not silently erased because
            // the adult cohort recovered via an adolescent's birthday.
            const mentorNeed = group === "adults" && setup.Mentors?.pendingSkills
                ? Math.min(8,setup.Mentors.pendingSkills().length) : 0;
            target[group] = Math.min(bounds.max-counts[group],Math.max(regularNeed,mentorNeed));
        });
        return target;
    };
    B.allocateArrivalId = function (population, state) {
        if (!Number(state.nextPersonSerial) || state.nextPersonSerial < 181) state.nextPersonSerial = 181;
        const taken = new Set(population.map(p=>p.id));
        while (taken.has(`npc_${String(state.nextPersonSerial).padStart(3,"0")}`)) state.nextPersonSerial += 1;
        return state.nextPersonSerial++ - 1;
    };
    B.addFamily = function (recipe, day) {
        const state = B.state(), population = setup.NPC.ensurePopulation();
        const used = new Set(population.map(p=>`${p.firstName} ${p.lastName}`));
        const id = `immigrant_family_${String(state.nextFamilySerial++).padStart(4,"0")}`;
        const themes = recipe.a === 0 ? ["lostHome","brokenPromise","separatedFamily","mutualAid"] : B.STORIES;
        const story = themes[Math.floor(B.unit(`${id}:story`) * themes.length)];
        const members = [];
        const create = (age, occupation) => {
            const person = setup.NPC.createPerson(B.allocateArrivalId(population.concat(members),state),age,occupation,used);
            person.familyId = id; person.householdId = id;
            person.homeLocation = [4,7,9,10,12][Math.floor(B.unit(`${id}:${members.length}:home`) * 5)];
            person.immigrant = {arrivedDay:day,familyId:id,history:story,kind:recipe.kind};
            person.state = person.state || {};
            person.state.arrivedDay = day;
            members.push(person); return person;
        };
        const deficits = setup.NPC.minimumOccupationDeficits(population);
        const missingTrainers = setup.Mentors?.pendingSkills ? setup.Mentors.pendingSkills().slice(0,recipe.a) : [];
        // Decide the minors' ages before generating their caregivers. A parent
        // cannot arrive aged 19 with an eight-year-old biological child.
        const teenAges=Array.from({length:recipe.t},(_,i)=>13+Math.floor(B.unit(`${id}:adolescent:${i}`)*5));
        const childAges=Array.from({length:recipe.c},(_,i)=>6+Math.floor(B.unit(`${id}:child:${i}`)*7));
        const oldestMinor=Math.max(0,...teenAges,...childAges);
        const youngestMinor=Math.min(...teenAges,...childAges);
        for (let i=0;i<recipe.a;i++) {
            const specialty = missingTrainers[i] || null;
            const job = specialty ? setup.Mentors.replacementOccupation(specialty)
                : deficits.length ? deficits.shift()
                : setup.NPC.FILL_OCCUPATIONS[Math.floor(B.unit(`${id}:work:${i}`) * setup.NPC.FILL_OCCUPATIONS.length)];
            const natural=setup.NPC.randomAdultAge(job);
            // Parents are at least eighteen years older than their oldest
            // child, with a plausible upper bound; guardians have no such
            // biological relationship and may be much older.
            const age= ["singleParent","couple"].includes(recipe.kind) && oldestMinor
                ? Math.max(oldestMinor+18,Math.min(youngestMinor+45,natural))
                : recipe.kind === "guardian" && oldestMinor
                    ? Math.max(oldestMinor+10,natural) : natural;
            const adult=create(age,job);
            if (specialty) adult.incomingMentorSkill=specialty;
        }
        for (let i=0;i<recipe.t;i++) {
            const person = create(teenAges[i],"apprentice");
            person.workLocation = [5,6,7,8,9,12][Math.floor(B.unit(`${id}:training:${i}`)*6)];person.shift=[450,870];
        }
        for (let i=0;i<recipe.c;i++) create(childAges[i],"child");
        const adults = members.filter(p=>p.age>=18), minors=members.filter(p=>p.age<18);
        if (adults.length===2 && recipe.kind==="couple") {
            const a=adults[0],b=adults[1];a.partnerId=b.id;b.partnerId=a.id;
            a.relationshipStatus="partnered";b.relationshipStatus="partnered";
            setup.NPC.addMutualRole(a,b,"partner","partner",{affinity:58,trust:54},{affinity:52,trust:47});
        }
        const surname = adults[0] ? adults[0].lastName : members[0].lastName;
        minors.forEach((child,index)=>{
            setup.NPC.assignSharedSurname(child,surname,used);
            if (["singleParent","couple"].includes(recipe.kind)) {
                adults.filter(adult=>adult.age>=child.age+18).slice(0,2)
                    .forEach(parent=>setup.NPC.addMutualRole(parent,child,"parent","child",{affinity:60,trust:62},{affinity:56,trust:48}));
            } else if (recipe.kind === "guardian") {
                adults.forEach(adult=>setup.NPC.addMutualRole(adult,child,"guardian","ward",{affinity:55,trust:58},{affinity:50,trust:46}));
            }
            minors.slice(0,index).forEach(sibling=>setup.NPC.addMutualRole(child,sibling,"sibling","sibling",{affinity:38,trust:46},{affinity:45,trust:41}));
        });
        members.forEach(p=>{p.homeLocation=members[0].homeLocation;});
        // Families arrive inside an existing social fabric. They are neither
        // isolated quest packets nor immediately familiar to every resident.
        const established=population.filter(p=>p && p.alive!==false);
        members.forEach((member,index)=>{
            const peers=established.filter(other=>{
                if (other.familyId===member.familyId) return false;
                if ((member.age<18)!==(other.age<18)) return false;
                return other.homeLocation===member.homeLocation
                    || (member.age>=18 && other.occupation===member.occupation);
            }).sort((a,b)=>B.unit(`${id}:peer:${index}:${a.id}`)-B.unit(`${id}:peer:${index}:${b.id}`));
            const contact=peers[0];
            if (!contact) return;
            const coworker=member.age>=18 && contact.occupation===member.occupation;
            setup.NPC.addMutualRole(member,contact,coworker?"coworker":"neighbour",coworker?"coworker":"neighbour",
                {affinity:8,trust:12,respect:15},{affinity:5,trust:7,respect:12});
        });
        population.push(...members);
        setup.NPC.connectExpansionResidents(members);
        setup.NPC.initializePopulationPlayerPerceptions(members);
        members.forEach(p=>setup.NPC.ensureDarkTraits(p));
        setup.NPCState.setPopulation(population);
        if (setup.Mentors?.welcomeArrivals) setup.Mentors.welcomeArrivals(members,day);
        setup.NPC.initializeResidents(members);
        setup.NPC.refreshResidentLocations(members);
        setup.EventLedger.emit({id:`burner200:arrival:${id}`,source:"population",family:"migration",type:"familyArrival",
            actorIds:members.map(p=>p.id),knownTo:members.map(p=>`npc:${p.id}`),
            truth:{familyId:id,history:story,arrivedDay:day,people:members.map(p=>p.id)},
            npcFacts:members.map(p=>({personId:p.id,tag:"arrival",familyId:id}))});
        state.arrivals.push({day,familyId:id,members:members.map(p=>p.id),story,kind:recipe.kind});
        return members;
    };
    B.arrivalsForWeek = function (day) {
        if (day === 1 || day % 7 !== 1) return [];
        const state = B.state();
        if (Number(state.lastArrivalDay) >= day) return [];
        state.lastArrivalDay = day;
        const added = [];
        for (let n=0;n<6;n++) {
            const need = B.arrivalNeeds();
            if (!Object.values(need).some(value=>value>0)) break;
            const possible = B.RECIPES.filter(r=>r.c<=need.children && r.t<=need.adolescents && r.a<=need.adults);
            if (!possible.length) break;
            const missing = setup.Mentors?.pendingSkills ? setup.Mentors.pendingSkills().length : 0;
            const scored=possible.map((r,index)=>({r,index,
                score:r.c*(need.children>0?3:0)+r.t*(need.adolescents>0?3:0)+r.a*(need.adults>0?2:0)
                    +Math.min(r.a,missing)*18
                    +B.unit(`week:${day}:recipe:${n}:${index}`)*2
            })).sort((a,b)=>b.score-a.score);
            // A household with two adults needs room for both. The cohort
            // target is a bias, not an absolute prohibition on real couples.
            // Keep a small, deterministic chance; most weeks retain the
            // original deficit-based selection and no quota is promised.
            const couples = B.RECIPES.filter(r=>r.kind==="couple"
                && r.c<=need.children && r.t<=need.adolescents
                && need.adults>=1 && B.counts().adults+2<=B.bounds("adults").max)
                .sort((a,b)=>(b.c*3+b.t*3)-(a.c*3+a.t*3));
            const chooseCouple=couples.length>0
                && B.unit(`week:${day}:couple:${n}`)<0.20;
            const group=B.addFamily(chooseCouple?couples[0]:scored[0].r,day);
            added.push(...group);
        }
        return added;
    };
    B.advanceGrief = function (day) {
        B.alive().forEach(person=>{
            const state=person.state || {};
            if (person.relationshipStatus === "partnerMissing" && day - Number(state.missingPartnerSince || day) >= 45)
                person.relationshipStatus = "single";
            if (!state.grief || Number(state.griefLastDay)>=day) return;
            state.griefLastDay=day;
            if (day > Number(state.griefUntilDay || 0)) state.grief=Math.max(0,Number(state.grief)-3);
            else if (B.unit(`grief:${person.id}:${day}`) < .33) state.grief=Math.max(0,Number(state.grief)-1);
        });
    };
    // Actual birthdays, not an automatic replacement for a lost child.
    // The initial population counts remain the reference for the three cohorts.
    B.advanceAges = function (day) {
        if (day <= 1 || day <= Number(B.state().lastAgingDay || 0)) return;
        B.alive().forEach(person => {
            const anniversary = 1 + Math.floor(B.unit(`birthday:${person.id}`) * 365);
            if ((day - 1) % 365 !== anniversary - 1) return;
            person.age += 1;
            person.isMinor = person.age < 18;
            person.romanceEligible = person.age >= 18;
            person.sexualContentEligible = person.age >= 18;
        });
        B.state().lastAgingDay = day;
    };
    B.onTimeStep = function () {
        if (!setup.WorldState.hasSeenMap()) return;
        setup.NPC.ensurePopulation();
        const state=B.state(), today=B.day();
        if (today <= Number(state.lastProcessedDay)) return;
        // Save migration or an externally fast-forwarded fixture must NOT
        // manufacture months of people and memories at today's timestamp.
        // Normal gameplay calls the hook when each real day is crossed.
        const first = Number(state.lastProcessedDay) === 0 || today - Number(state.lastProcessedDay) > 1
            ? today : Number(state.lastProcessedDay) + 1;
        if (first === today && Number(state.lastProcessedDay) > 0 && today-Number(state.lastProcessedDay)>1)
            state.skippedDays = (Number(state.skippedDays)||0) + today-Number(state.lastProcessedDay)-1;
        for (let day=first;day<=today;day++) {
            B.arrivalsForWeek(day);
            // The demand has already been synchronized by the ExpeditionYard
            // clock hook. Nominate real residents only when it is public.
            const tribute=setup.ExpeditionYard.currentBurnerTribute();
            if (tribute && tribute.announced) B.postList(tribute);
            if (day%7===0) B.resolve(day);
            B.advanceGrief(day);
            B.compactOldDeparted();
            B.advanceAges(day);
        }
        state.lastProcessedDay=today;
    };
    if (setup.WorldTimeHooks && typeof setup.WorldTimeHooks.register === "function") {
        setup.WorldTimeHooks.register("burnerPopulation200",()=>B.onTimeStep(),19);
        // Other daily hooks may lazily recreate profiles on archived identities.
        // Trim those auxiliary profiles after the other hooks, without removing
        // the id or EventLedger referents. This runs on old saves as well.
        setup.WorldTimeHooks.register("burnerArchiveFinalTrim204",()=>B.compactOldDeparted(),-999);
    }
    // Each weekly List is drawn only on public announcement, never earlier.
    const copy={
        en:{conversationClosed:"Close",read:"Read the List of Names",list:"The List of Names",name:"{name}, {age} years old",appeal:"Petition for {name}",closed:"No list is posted.",already:"You have already petitioned for this person.",accepted:"The exemption is granted. Another name takes its place on the List.",refused:"The petition has been rejected.",noReplacement:"The Council refuses: no replacement has been accepted.",arrival:"In passing, you gather they only recently arrived in the Bastion.",notice:"The names have been posted."},
        fr:{conversationClosed:"Fermer",read:"Lire la Liste des noms",list:"La Liste des noms",name:"{name}, {age} ans",appeal:"Demander une exemption pour {name}",closed:"Aucune liste n'est affichée.",already:"Vous avez déjà demandé cette exemption.",accepted:"L'exemption est accordée. Un autre nom prend sa place sur la Liste.",refused:"La demande a été rejetée.",noReplacement:"Le Conseil refuse : aucun remplaçant n'a été accepté.",arrival:"Au détour d'une phrase, vous comprenez que son arrivée au Bastion est toute récente.",notice:"Les noms ont été affichés."},
        es:{conversationClosed:"Cerrar",read:"Leer la Lista de nombres",list:"La Lista de nombres",name:"{name}, {age} años",appeal:"Pedir una exención para {name}",closed:"No hay ninguna lista publicada.",already:"Ya has pedido una exención para esta persona.",accepted:"Se concede la exención. Otro nombre ocupa su lugar en la Lista.",refused:"Han rechazado la petición.",noReplacement:"El Consejo se niega: no han aceptado a ningún sustituto.",arrival:"De pasada, entiendes que llegó al Bastión hace muy poco.",notice:"Los nombres ya están expuestos."},
        hu:{conversationClosed:"Bezárás",read:"A névlista megtekintése",list:"A névlista",name:"{name}, {age} éves",appeal:"Felmentés kérése: {name}",closed:"Nincs kifüggesztett lista.",already:"Már kértél felmentést ennél a személynél.",accepted:"A felmentést megadták. Egy másik név került a helyére a listán.",refused:"Elutasították a kérelmet.",noReplacement:"A Tanács elutasítja: nem fogadtak el helyettest.",arrival:"Egy félmondatból kiderül, hogy nemrég érkezett a Bástyába.",notice:"Kifüggesztették a neveket."}
    };
    Object.entries(copy).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{setup.translations[lang][`burner200.${key}`]=text;}));
    // A family member may choose to speak about a disappearance when asked.
    // Merely offering the innocuous question never identifies the missing
    // person to the player; learning requires the words to reach the DOM.
    B.recentRelativeLoss = function (person) {
        if (!person || person.alive === false) return null;
        const losses = person.state && person.state.burnerLosses;
        if (!Array.isArray(losses)) return null;
        return losses.slice().reverse().find(loss => B.day() - Number(loss.day) <= 150
            && B.day() >= Number(loss.day) && setup.NPCState.personById(loss.personId)) || null;
    };
    B.familyQuestion = function (person) {
        const loss = B.recentRelativeLoss(person);
        if (!loss || Number(person.playerRelation && person.playerRelation.familiarity) < 6) return [];
        const used=B.state().familyVoicesSeen[`${person.id}:${loss.personId}`];
        // Three distinct confidences about the SAME loss are enough. The
        // survivor does not repeat a stock line for months at every visit.
        if (Number(used?.count || 0) >= 3 || (used && B.day()-Number(used.day||0)<9)) return [];
        return [{headingKey:"conversation.category.discussion",actions:[{
            id:"burner200:askFamily",label:setup.t("burner200.askFamily"),cssClass:"is-discussion"
        }]}];
    };
    B.familyReply = function (person, actionId) {
        if (actionId!=="burner200:askFamily") return undefined;
        const loss = B.recentRelativeLoss(person);
        if (!loss) return {text:setup.t("burner200.notFamily"),chronicle:false};
        const missing = setup.NPCState.personById(loss.personId);
        const trust = Number(person.playerRelation && person.playerRelation.trust) || 0;
        if (trust < -15) return {text:setup.t("burner200.privateFamily"),chronicle:false};
        const role=loss.memberRole === "parent" ? "parent"
            : ["spouse","partner"].includes(loss.memberRole) ? "spouse"
            : loss.memberRole === "child" ? "childRelative"
            : loss.memberRole === "guardian" ? "guardian"
            : loss.memberRole === "ward" ? "ward"
            : loss.memberRole === "sibling" ? "sibling" : "other";
        const kind = loss.child ? "child" : missing.age < 18 ? "adolescent" : "adult";
        const heard=B.state().familyVoicesSeen[`${person.id}:${loss.personId}`];
        if (Number(heard?.count || 0) >= 3) return {text:setup.t("burner200.privateFamily"),chronicle:false};
        const variant=Math.min(2,Number(heard?.count||0));
        const gender=missing.sex==="female"?"female":"male";
        const firstRole=(role==="childRelative" || role==="sibling") ? `${role}.${gender}` : role;
        const key=variant === 0
            ? (role === "parent" || role === "other" ? `burner200.voice.${kind}.${role}` : `burner200.voice.${firstRole}`)
            : `burner200.voice.repeat.${role}.${variant}`;
        const lang=setup.getLanguage ? setup.getLanguage() : "fr";
        const dict=setup.translations[lang]||setup.translations.fr;
        const actualKey=typeof dict[key]==="string" ? key : `burner200.voice.${kind}.other`;
        const text=setup.t(actualKey,{name:`${missing.firstName} ${missing.lastName}`});
        return {text,chronicle:false,_burner200Family:{
            eventId:`burner200:taken:${missing.disappearance && missing.disappearance.dueDay}:${missing.id}`,
            personId:person.id,missingId:missing.id,visibleText:text,observed:false
        }};
    };
    B.observeDisplayed = function (result,visibleText) {
        const info=result && result._burner200Family;
        if (!info || info.observed || visibleText!==info.visibleText) return false;
        if (!setup.EventLedger.findRecord(info.eventId)) return false;
        info.observed=true;
        const key=`${info.personId}:${info.missingId}`;
        const saved=B.state().familyVoicesSeen;
        saved[key]={day:B.day(),count:Number(saved[key]?.count||0)+1};
        const missing=setup.NPCState.personById(info.missingId);
        if (missing) setup.NPC.revealPublicName(missing);
        setup.EventLedger.teach(info.eventId,"player",{
            sourceId:info.personId,evidenceKind:"testimony",firsthand:true,level:1,reliability:"testimony"
        });
        return true;
    };
    B.storyQuestion = function (person) {
        if (!person || person.alive===false || !person.immigrant) return [];
        if (Number(person.playerRelation && person.playerRelation.familiarity)<15) return [];
        return [{headingKey:"conversation.category.discussion",actions:[{
            id:"burner200:askOrigin",label:setup.t("burner200.askOrigin"),cssClass:"is-discussion"
        }]}];
    };
    B.storyReply = function (person,id) {
        if (id!=="burner200:askOrigin") return undefined;
        if (!person || !person.immigrant) return {text:setup.t("burner200.notFamily"),chronicle:false};
        const story=person.immigrant.history;
        const isOrphan = person.age < 18 && person.immigrant.kind === "orphans";
        const orphanKey = `burner200.origin.orphan.${story}`;
        const lang = setup.getLanguage ? setup.getLanguage() : "fr";
        const dict = setup.translations[lang] || setup.translations.fr;
        const text=setup.t(isOrphan && typeof dict[orphanKey]==="string" ? orphanKey : `burner200.origin.${story}`);
        return {text,chronicle:false,_burner200Origin:{
            eventId:`burner200:arrival:${person.immigrant.familyId}`,
            visibleText:text,observed:false,personId:person.id
        }};
    };
    B.observeOrigin = function (result,visibleText) {
        const info=result && result._burner200Origin;
        if (!info || info.observed || info.visibleText!==visibleText) return false;
        if (!setup.EventLedger.findRecord(info.eventId)) return false;
        info.observed=true;
        setup.EventLedger.teach(info.eventId,"player",{
            sourceId:info.personId,evidenceKind:"testimony",firsthand:true,level:1,reliability:"testimony"
        });
        return true;
    };
    const originStories={
        fr:{askOrigin:"Vous étiez où avant le Bastion ?",rationDebt:"On a laissé une dette de rations derrière nous. Les dettes, ça voyage plus vite que les gens.",lostHome:"On avait une maison. Avec une porte qui fermait. Je ne sais même pas si elle tient encore debout.",quarrel:"On est partis à cause d'une dispute. Demandez à trois d'entre nous, vous aurez trois versions.",formerTrade:"Là-bas, on avait un métier, on nous payait pour ça. Ici, on recommence à porter des caisses, comme des apprentis.",brokenPromise:"On nous avait promis un passage sûr. Le jour où il a fallu partir, plus personne ne se souvenait d'avoir promis quoi que ce soit.",separatedFamily:"Une partie de la famille a pris une autre route. On devait se retrouver ici. J'attends encore.",sickRelative:"On cherchait quelqu'un pour soigner un proche. Le voyage a coûté bien plus cher que prévu, et pas seulement en jetons.",mutualAid:"On est arrivés jusqu'ici grâce à des gens qui n'avaient presque rien. Ils ont partagé quand même. Je ne connais même pas leurs noms."},
        en:{askOrigin:"Where did you live before the Bastion?",rationDebt:"We left a ration debt behind us. Debts travel faster than people do.",lostHome:"We had a house. With a door that locked. I don't even know if it's still standing.",quarrel:"We left because of a quarrel. Ask three of us and you'll get three versions.",formerTrade:"Back there we had a trade, and people paid us for it. Here we're back to hauling crates like apprentices.",brokenPromise:"We'd been promised safe passage. The day we had to leave, nobody remembered promising anything.",separatedFamily:"Part of the family took another road. We were supposed to meet here. I'm still waiting.",sickRelative:"We came looking for someone to treat a relative. The journey cost far more than we'd planned, and not just in tokens.",mutualAid:"We made it here thanks to people who had almost nothing. They shared anyway. I don't even know their names."},
        es:{askOrigin:"¿Dónde vivía antes del Bastión?",rationDebt:"Dejamos atrás una deuda de raciones. Las deudas viajan más rápido que la gente.",lostHome:"Teníamos una casa. Con una puerta que cerraba. Ni siquiera sé si sigue en pie.",quarrel:"Nos fuimos por una pelea. Cada uno de nosotros lo cuenta a su manera.",formerTrade:"Allí teníamos un oficio y nos pagaban por él. Aquí volvemos a cargar cajas, como aprendices.",brokenPromise:"Nos habían prometido un paso seguro. El día que hubo que marcharse, nadie recordaba haber prometido nada.",separatedFamily:"Una parte de la familia tomó otro camino. Debíamos encontrarnos aquí. Sigo esperando.",sickRelative:"Buscábamos a alguien que curara a un familiar. El viaje costó mucho más de lo previsto, y no solo en fichas.",mutualAid:"Llegamos hasta aquí gracias a gente que no tenía casi nada. Aun así, compartieron. Ni siquiera sé cómo se llamaban."},
        hu:{askOrigin:"Hol éltek, mielőtt a Bastionba jöttek?",rationDebt:"Adagadósságot hagytunk magunk mögött. Az adósság gyorsabban utazik, mint az ember.",lostHome:"Volt egy házunk. Az ajtaját még zárni is lehetett. Azt sem tudom, áll-e még.",quarrel:"Egy veszekedés miatt jöttünk el. Ahányan vagyunk, annyiféleképpen meséljük el.",formerTrade:"Ott volt mesterségünk, és megfizettek érte. Itt megint ládákat cipelünk, mint az inasok.",brokenPromise:"Biztonságos átkelést ígértek nekünk. Amikor indulni kellett, már senki sem emlékezett, hogy bármit is ígért volna.",separatedFamily:"A család egy része másik úton indult el. Itt kellett volna találkoznunk. Még mindig várok.",sickRelative:"Gyógyítót kerestünk egy hozzátartozónknak. Az út sokkal többe került a tervezettnél, és nem csak zsetonban.",mutualAid:"Olyan emberek segítségével jutottunk el idáig, akiknek maguknak is alig volt valamijük. Mégis megosztották. A nevüket sem tudom."}
    };
    Object.entries(originStories).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{
        setup.translations[lang][`burner200.${key==='askOrigin'?'askOrigin':`origin.${key}`}`]=text;
    }));
    Object.entries({
        fr:{convoyTooLate:"Le prélèvement a déjà eu lieu. Ces captifs ne sont plus dans ce convoi et cette intervention arrive trop tard.",convoyNoCaptives:"Aucun captif nommé de la Liste ne peut être libéré dans ce convoi."},
        en:{convoyTooLate:"The collection has already taken place. These captives are no longer in this convoy; the intervention is too late.",convoyNoCaptives:"There are no named captives from the List left to free in this convoy."},
        es:{convoyTooLate:"La recogida ya se produjo. Estos cautivos ya no están en el convoy; la intervención llega demasiado tarde.",convoyNoCaptives:"No quedan cautivos identificados de la Lista que puedan ser liberados en este convoy."},
        hu:{convoyTooLate:"Az Égetők már elvitték a foglyokat, így ezek a név szerint ismert emberek nincsenek többé ebben a konvojban. A kiszabadítási kísérlet túl későn érkezett, már senkit sem érhet el.",convoyNoCaptives:"Ebben a konvojban nincs több név szerint ismert, kiszabadítható fogoly."}
    }).forEach(([lang,copies])=>Object.entries(copies).forEach(([key,text])=>{
        setup.translations[lang][`burner200.${key}`]=text;
    }));
    const familyVoices={
        fr:{askFamily:"Comment vont les vôtres ?",notFamily:"Je préfère ne pas en parler.",privateFamily:"Pas ici. Je ne peux pas en parler devant tout le monde.",
            "voice.child.parent":"Ils ont emmené {name}. Mon enfant. Il y a encore sa place à table. Je n'arrive pas à la regarder.",
            "voice.child.other":"Ils ont pris {name}, un enfant de chez nous. Depuis, plus personne n'ose faire de bruit à la maison.",
            "voice.adolescent.parent":"Ils ont emmené {name} avec la Liste. Je vais encore au travail. Je ne pourrais pas vous dire ce que j'y fais.",
            "voice.adolescent.other":"Depuis qu'ils ont emmené {name}, à la maison, on mange sans se regarder.",
            "voice.adult.parent":"Les Brûleurs ont emmené {name}. On me dit de m'y faire. Je ne m'y ferai pas.",
            "voice.adult.other":"Les Brûleurs ont emmené {name}. On fait comme si de rien n'était. On le fait mal."},
        en:{askFamily:"How is your family?",notFamily:"I would rather not talk about it.",privateFamily:"Not here. I can't discuss this in front of everyone.",
            "voice.child.parent":"They took {name}. My child. There is still a place set at our table. I cannot look at it.",
            "voice.child.other":"They took {name}, one of our children. Since then, nobody at home dares make a sound.",
            "voice.adolescent.parent":"They took {name} with the List. I still go to work. I couldn't tell you what I do there.",
            "voice.adolescent.other":"Since they took {name}, we eat at home without looking at each other.",
            "voice.adult.parent":"The Burners took {name}. People tell me to get used to it. I won't.",
            "voice.adult.other":"The Burners took {name}. We carry on as if nothing happened. We're not very good at it."},
        es:{askFamily:"¿Cómo está su familia?",notFamily:"Prefiero no hablar de ello.",privateFamily:"Aquí no. No puedo hablar de esto delante de todos.",
            "voice.child.parent":"Se llevaron a {name}. A mi criatura. Su sitio sigue en la mesa. No soy capaz de mirarlo.",
            "voice.child.other":"Se llevaron a {name}, una criatura de la familia. Desde entonces nadie se atreve a hacer ruido en casa.",
            "voice.adolescent.parent":"Se llevaron a {name} con la Lista. Sigo yendo a trabajar. No sabría decirle qué hago allí.",
            "voice.adolescent.other":"Desde que se llevaron a {name}, en casa comemos sin mirarnos.",
            "voice.adult.parent":"Los Quemadores se llevaron a {name}. Me dicen que me acostumbre. No pienso hacerlo.",
            "voice.adult.other":"Los Quemadores se llevaron a {name}. Hacemos como si nada. No nos sale bien."},
        hu:{askFamily:"Hogy van a családja?",notFamily:"Erről inkább nem beszélnék.",privateFamily:"Ne itt. Nem beszélhetek róla mindenki előtt.",
            "voice.child.parent":"Elvitték {name} nevű gyermekemet. A helye még mindig ott van az asztalnál. Ránézni sem bírok.",
            "voice.child.other":"Elvitték a családunk egyik gyerekét: {name}. Azóta senki sem mer zajt csapni otthon.",
            "voice.adolescent.parent":"{name} rajta volt a listán, és elvitték. Még bejárok dolgozni. Azt már nem tudnám megmondani, mit csinálok ott.",
            "voice.adolescent.other":"Elvitték tőlünk: {name}. Azóta otthon úgy eszünk, hogy egymásra se nézünk.",
            "voice.adult.parent":"Az Égetők elvitték tőlem: {name}. Azt mondják, szokjak hozzá. Nem fogok.",
            "voice.adult.other":"Az Égetők elvitték közülünk: {name}. Úgy teszünk, mintha mi sem történt volna. Nem nagyon megy."}
    };
    Object.entries(familyVoices).forEach(([lang,strings])=>Object.entries(strings).forEach(([key,text])=>{
        setup.translations[lang][`burner200.${key}`]=text;
    }));
    const extraVoices={"fr":{"voice.adolescent.parent":"Ils ont emmené {name} avec la Liste. Je vais encore au travail. Je ne pourrais pas vous dire ce que j'y fais.","voice.adult.other":"Les Brûleurs ont emmené {name}. On fait comme si de rien n'était. On le fait mal.","voice.adolescent.other":"Depuis qu'ils ont emmené {name}, à la maison, on mange sans se regarder.","voice.adult.parent":"Les Brûleurs ont emmené {name}. On me dit de m'y faire. Je ne m'y ferai pas.","voice.childRelative":"Ils ont emmen\u00e9 {name}. C'\u00e9tait un de mes parents. Je ne sais pas \u00e0 qui poser mes questions.","voice.spouse":"{name} était sur la Liste. Le soir, je parle encore à voix haute, et puis je me rends compte qu'il n'y a plus personne pour répondre.","voice.sibling":"Depuis qu'ils ont emmen\u00e9 {name}, je cherche sa voix dans les couloirs. C'est mon sang.","voice.repeat.parent.1":"Depuis qu'ils ont emmené {name}, je ne sais plus quel jour on est. On me le dit, j'oublie.","voice.repeat.parent.2":"Je garde les affaires de {name}. Je ne sais pas encore si je peux les toucher.","voice.repeat.spouse.1":"Je mets encore deux bols sur la table. Personne ne sait me dire où les Brûleurs ont emmené {name}.","voice.repeat.spouse.2":"Tout le monde me dit de continuer. Continuer quoi ? Tout ce que j'avais, je l'avais avec {name}.","voice.repeat.sibling.1":"Je n'ai même pas dit au revoir à {name}. La dernière fois, on s'est disputés pour une couverture.","voice.repeat.sibling.2":"Je pensais que {name} serait toujours l\u00e0. M\u00eame nos vieux jeux me manquent.","voice.repeat.childRelative.1":"Le soir, je guette encore la porte pour {name}. Personne ne m'explique rien.","voice.repeat.childRelative.2":"Quand j'entre, les autres arrêtent de parler de {name}. Je voudrais juste qu'on me dise ce qu'on sait.","voice.repeat.other.1":"Le nom de {name}, on le disait vingt fois par jour à la maison. Maintenant, on le contourne.","voice.repeat.other.2":"Je repense \u00e0 {name}, et \u00e0 tout ce que nous n'avons pas eu le temps de dire."},"en":{"voice.childRelative":"They took {name}. That was one of my parents. I don't know whom I can ask about it.","voice.spouse":"{name} was on the List. In the evenings I still talk out loud, then I realise there's no one left to answer.","voice.sibling":"Since they took {name}, I listen for my sibling's voice in the corridors.","voice.repeat.parent.1":"Since they took {name}, I don't know what day it is. People tell me, and I forget.","voice.repeat.parent.2":"I still have {name}'s belongings. I cannot bring myself to move them.","voice.repeat.spouse.1":"I still put out two bowls. Nobody can tell me where the Burners took {name}.","voice.repeat.spouse.2":"Everyone tells me to carry on. Carry on with what? Everything I had, I had with {name}.","voice.repeat.sibling.1":"I didn't even say goodbye to {name}. Last time, we fought over a blanket.","voice.repeat.sibling.2":"I thought {name} would always be around. I even miss our old games.","voice.repeat.childRelative.1":"In the evening I still watch the door for {name}. Nobody explains anything to me.","voice.repeat.childRelative.2":"When I walk in, the others stop talking about {name}. I just want someone to tell me what they know.","voice.repeat.other.1":"We used to say {name}'s name twenty times a day at home. Now we talk around it.","voice.repeat.other.2":"I think about {name} and all the things we never had time to say."},"es":{"voice.childRelative":"Se llevaron a {name}, una persona de mi familia. No sé a quién preguntar.","voice.spouse":"{name} estaba en la Lista. Por las noches todavía hablo en voz alta, y luego me doy cuenta de que ya no hay nadie para contestar.","voice.sibling":"Desde que se llevaron a {name}, busco su voz por los pasillos.","voice.repeat.parent.1":"Desde que se llevaron a {name}, no sé en qué día vivo. Me lo dicen y se me olvida.","voice.repeat.parent.2":"Conservo las cosas de {name}. No puedo decidirme a moverlas.","voice.repeat.spouse.1":"Todavía pongo dos cuencos en la mesa. Nadie sabe decirme adónde se llevaron los Quemadores a {name}.","voice.repeat.spouse.2":"Todos me dicen que siga adelante. ¿Adelante hacia dónde? Todo lo que tenía, lo tenía con {name}.","voice.repeat.sibling.1":"Ni siquiera me despedí de {name}. La última vez discutimos por una manta.","voice.repeat.sibling.2":"Cre\u00eda que {name} siempre estar\u00eda aqu\u00ed. Hasta echo de menos nuestros juegos.","voice.repeat.childRelative.1":"Por la noche todavía vigilo la puerta esperando a {name}. Nadie me explica nada.","voice.repeat.childRelative.2":"Cuando entro, los demás dejan de hablar de {name}. Solo quiero que alguien me diga lo que sabe.","voice.repeat.other.1":"En casa decíamos el nombre de {name} veinte veces al día. Ahora lo esquivamos.","voice.repeat.other.2":"Pienso en {name} y en todo lo que nos falt\u00f3 por decir."},"hu":{"voice.childRelative":"Elvitt\u00e9k {name} nev\u0171 sz\u00fcl\u0151met. Nem tudom, kit\u0151l k\u00e9rdezhetn\u00e9m meg, mi t\u00f6rt\u00e9nt.","voice.spouse":"{name} rajta volt a listán. Esténként még hangosan beszélek, aztán rájövök, hogy már nincs, aki válaszoljon.","voice.sibling":"Mi\u00f3ta elvitt\u00e9k {name} nev\u0171 testv\u00e9remet, minden\u00fctt a hangj\u00e1t keresem.","voice.repeat.parent.1":"Elvitték a gyerekemet: {name}. Azóta azt sem tudom, milyen nap van. Megmondják, aztán elfelejtem.","voice.repeat.parent.2":"M\u00e9g mindig itt vannak {name} dolgai. Nem tudom elpakolni \u0151ket.","voice.repeat.spouse.1":"Még mindig két tálat teszek az asztalra. {name} a társam. Senki sem tudja megmondani, hová vitték az Égetők.","voice.repeat.spouse.2":"Mindenki azt mondja, lépjek tovább. De hová? Mindent, amim volt, {name} társammal együtt építettem.","voice.repeat.sibling.1":"{name} a testvérem. El sem búcsúztam tőle. Utoljára egy takarón vesztünk össze.","voice.repeat.sibling.2":"Azt hittem, {name} mindig itt lesz. A r\u00e9gi j\u00e1t\u00e9kaink is hi\u00e1nyoznak.","voice.repeat.childRelative.1":"Esténként még mindig az ajtót lesem, hátha jön {name}. Senki nem magyaráz el nekem semmit.","voice.repeat.childRelative.2":"Ha belépek, a többiek elhallgatnak, pedig épp {name} sorsáról beszéltek. Csak azt szeretném, ha valaki elmondaná, amit tud.","voice.repeat.other.1":"Otthon naponta hússzor kimondtuk {name} nevét. Most kerülgetjük.","voice.repeat.other.2":"{name} jut eszembe, \u00e9s mindaz, amit m\u00e1r nem mondhatunk el egym\u00e1snak."}};
    Object.entries(extraVoices).forEach(([lang,texts])=>Object.entries(texts).forEach(([key,value])=>{
        setup.translations[lang][`burner200.${key}`]=value;
    }));
    for (const [lang,line] of Object.entries({
        fr:"Les Brûleurs ont emmené {name}. Des proches demandent ce qu'il est advenu de cette personne.",
        en:"The Burners took {name}. Relatives are still asking what happened.",
        es:"Los Quemadores se llevaron a {name}. Sus familiares siguen preguntando qué ocurrió.",
        hu:"Az Égetők elvitték {name} nevű lakost. A hozzátartozói továbbra is keresik a válaszokat."
    })) setup.translations[lang]["burner200.rumourLoss"]=line;
    // Gender-aware relationships, without declaring the missing person dead.
    const voices008={
      fr:{
        "voice.childRelative.male":"Ils ont emmené {name}. Mon père. Je demande où, et les gens regardent leurs pieds.",
        "voice.childRelative.female":"Ils ont emmené {name}. Ma mère. Je demande où, et les gens regardent leurs pieds.",
        "voice.sibling.male":"Les Brûleurs ont emmené {name}. Mon frère. Je me retourne encore quand quelqu'un rit comme lui.",
        "voice.sibling.female":"Les Brûleurs ont emmené {name}. Ma sœur. Je me retourne encore quand quelqu'un rit comme elle.",
        "voice.guardian":"Les Brûleurs ont emmené {name}. On m'avait confié cet enfant. Je devais veiller dessus, et je n'ai rien pu faire.",
        "voice.ward":"Ils ont emmené {name}, qui s'occupait de moi. Maintenant, quand j'ai une question, je la garde.",
        "voice.repeat.guardian.1":"Je demande encore des nouvelles de {name} à tous ceux qui reviennent des portes. On me répond toujours la même chose : rien.",
        "voice.repeat.guardian.2":"Le lit de {name} est toujours fait. Je le refais chaque matin. Ça ne sert à rien, je sais.",
        "voice.repeat.ward.1":"Depuis qu'ils ont emmené {name}, la maison fait des bruits que j'entendais pas avant.",
        "voice.repeat.ward.2":"J'aimerais demander à {name} ce que je dois faire. Personne ne me répond.",
        "rumourLoss.0":"on dit que les Brûleurs ont emmené {name}. La famille guette encore la porte.",
        "rumourLoss.1":"des voisins ont vu {name} partir avec les Brûleurs. Ses proches posent des questions à tout le monde, sans réponse.",
        "rumourLoss.2":"depuis que les Brûleurs ont emmené {name}, ses proches frappent à toutes les portes pour savoir où."},
      en:{
        "voice.childRelative.male":"They took {name}. My father. I ask where, and people look at their feet.",
        "voice.childRelative.female":"They took {name}. My mother. I ask where, and people look at their feet.",
        "voice.sibling.male":"The Burners took {name}. My brother. I still turn round when someone laughs like him.",
        "voice.sibling.female":"The Burners took {name}. My sister. I still turn round when someone laughs like her.",
        "voice.guardian":"The Burners took {name}. That child was left in my care. I was supposed to look out for them, and I couldn't do a thing.",
        "voice.ward":"They took {name}, who looked after me. Now when I have a question, I keep it to myself.",
        "voice.repeat.guardian.1":"I still ask everyone who comes back from the gates for news of {name}. They always tell me the same thing: nothing.",
        "voice.repeat.guardian.2":"{name}'s bed is still made. I make it again every morning. It's pointless, I know.",
        "voice.repeat.ward.1":"Since they took {name}, the house makes noises I never used to hear.",
        "voice.repeat.ward.2":"I wish I could ask {name} what to do. No one answers me.",
        "rumourLoss.0":"people say the Burners took {name}. The family still keeps an eye on the door.",
        "rumourLoss.1":"neighbours saw {name} leave with the Burners. The family keeps asking everyone and getting nothing.",
        "rumourLoss.2":"since the Burners took {name}, the family has been knocking on every door to find out where."},
      es:{
        "voice.childRelative.male":"Se llevaron a {name}. Mi padre. Pregunto adónde y la gente se mira los pies.",
        "voice.childRelative.female":"Se llevaron a {name}. Mi madre. Pregunto adónde y la gente se mira los pies.",
        "voice.sibling.male":"Los Quemadores se llevaron a {name}. Mi hermano. Todavía me giro cuando alguien se ríe como él.",
        "voice.sibling.female":"Los Quemadores se llevaron a {name}. Mi hermana. Todavía me giro cuando alguien se ríe como ella.",
        "voice.guardian":"Los Quemadores se llevaron a {name}. Me habían confiado a esa criatura. Tenía que cuidarla y no pude hacer nada.",
        "voice.ward":"Se llevaron a {name}, que cuidaba de mí. Ahora, cuando tengo una pregunta, me la guardo.",
        "voice.repeat.guardian.1":"Sigo preguntando por {name} a todo el que vuelve de las puertas. Siempre me dicen lo mismo: nada.",
        "voice.repeat.guardian.2":"La cama de {name} sigue hecha. La vuelvo a hacer cada mañana. No sirve de nada, ya lo sé.",
        "voice.repeat.ward.1":"Desde que se llevaron a {name}, la casa hace ruidos que antes no oía.",
        "voice.repeat.ward.2":"Quisiera preguntarle a {name} qué hacer, pero no hay respuesta.",
        "rumourLoss.0":"dicen que los Quemadores se llevaron a {name}. La familia todavía vigila la puerta.",
        "rumourLoss.1":"unos vecinos vieron cómo los Quemadores se llevaban a {name}. Sus allegados preguntan a todo el mundo, sin respuesta.",
        "rumourLoss.2":"desde que los Quemadores se llevaron a {name}, sus allegados llaman a todas las puertas para saber adónde."},
      hu:{
        "voice.childRelative.male":"Elvitték az apámat: {name}. Kérdezem, hová, és mindenki a cipőjét nézi.",
        "voice.childRelative.female":"Elvitték az anyámat: {name}. Kérdezem, hová, és mindenki a cipőjét nézi.",
        "voice.sibling.male":"Az Égetők elvitték a fivéremet: {name}. Még mindig megfordulok, ha valaki úgy nevet, mint ő.",
        "voice.sibling.female":"Az Égetők elvitték a nővéremet: {name}. Még mindig megfordulok, ha valaki úgy nevet, mint ő.",
        "voice.guardian":"Az Égetők elvitték a gyereket, akit rám bíztak: {name}. Vigyáznom kellett volna rá, és semmit sem tehettem.",
        "voice.ward":"Elvitték a gondviselőmet: {name}. Most, ha kérdésem van, megtartom magamnak.",
        "voice.repeat.guardian.1":"Mindenkitől, aki a kapuk felől jön, {name} felől kérdezősködöm. Mindig ugyanazt felelik: semmit.",
        "voice.repeat.guardian.2":"{name} ágya még mindig be van vetve. Minden reggel újra megvetem. Tudom, hogy semmi értelme.",
        "voice.repeat.ward.1":"Elvitték a gondviselőmet: {name}. Azóta a ház olyan hangokat ad, amiket régen nem hallottam.",
        "voice.repeat.ward.2":"Szeretném megkérdezni {name} nevű gondviselőmet, mit tegyek, de nem tehetem.",
        "rumourLoss.0":"azt beszélik, hogy az Égetők elvittek valakit: {name}. A család még mindig az ajtót lesi.",
        "rumourLoss.1":"a szomszédok látták, ahogy elment az Égetőkkel: {name}. A hozzátartozói mindenkit kérdezgetnek, de senkitől sem kapnak választ.",
        "rumourLoss.2":"az Égetők elvittek valakit: {name}. Azóta a hozzátartozói minden ajtón bekopognak, hogy megtudják, hová."}
    };
    for (const [lang,table] of Object.entries(voices008))
        for (const [key,value] of Object.entries(table)) setup.translations[lang][`burner200.${key}`]=value;
    setup.translations.fr["burner200.voice.repeat.spouse.1"]="Je mets encore deux bols sur la table. Personne ne sait me dire où les Brûleurs ont emmené {name}.";
    const orphanVoices={"fr":{"lostHome":"On n'avait plus d'endroit pour dormir. Les grands nous ont amenés ici.","brokenPromise":"On nous avait promis qu'on nous garderait ensemble. J'esp\u00e8re encore que c'est vrai.","separatedFamily":"On a perdu les grands pendant le voyage. Je regarde chaque groupe qui arrive, au cas où.","mutualAid":"Sur la route, des gens nous donnaient à manger. Une dame m'a donné sa part. Elle avait faim aussi, je l'ai vu."},"en":{"lostHome":"We didn't have anywhere to sleep any more. The big kids brought us here.","brokenPromise":"Someone promised to keep us together. I hope they meant it.","separatedFamily":"We lost the grown-ups on the way. I look at every group that arrives, just in case.","mutualAid":"On the road, people gave us food. A woman gave me her share. She was hungry too, I could tell."},"es":{"lostHome":"Ya no teníamos dónde dormir. Los mayores nos trajeron aquí.","brokenPromise":"Nos prometieron que nos mantendr\u00edan juntos. Espero que sea verdad.","separatedFamily":"Perdimos a los mayores durante el viaje. Miro a cada grupo que llega, por si acaso.","mutualAid":"En el camino, había gente que nos daba de comer. Una señora me dio su parte. Ella también tenía hambre, se le notaba."},"hu":{"lostHome":"Nem volt már hol aludnunk. A nagyok hoztak ide minket.","brokenPromise":"Azt \u00edg\u00e9rt\u00e9k, egy\u00fctt maradhatunk. Rem\u00e9lem, igazat mondtak.","separatedFamily":"Útközben elvesztettük a felnőtteket. Minden érkező csapatot megnézek, hátha.","mutualAid":"Az úton emberek adtak nekünk enni. Egy néni nekem adta a saját részét. Ő is éhes volt, láttam rajta."}};
    Object.entries(orphanVoices).forEach(([lang,stories])=>Object.entries(stories).forEach(([key,text])=>{
        setup.translations[lang][`burner200.origin.orphan.${key}`]=text;
    }));
    B.spontaneousGrief = function (person,result) {
        if (!person || !result || result.mode || result.endConversation || result._burner200Family
            || result._npcPrivate245 || result._npcStoryVoice || result._npcBiography248
            || result._npcLivedReaction || result._storyPlush243 || result._eventLedgerConversation
            || !["bastion","wellbeing"].includes(result._ordinaryTopic247)) return null;
        const loss=B.recentRelativeLoss(person);
        if (!loss || Number(person.playerRelation?.familiarity||0)<4) return null;
        const last=B.state().familyVoicesSeen[`${person.id}:${loss.personId}`];
        if (Number(last?.count || 0) >= 3 || (last && B.day()-Number(last.day||0)<9)) return null;
        const roll=B.unit(`griefVoice:${person.id}:${loss.personId}:${B.day()}`);
        if (roll>.24) return null;
        const reply=B.familyReply(person,"burner200:askFamily");
        if (!reply || !reply._burner200Family) return null;
        // Grief is the response, not a clumsy addendum to an evasive line.
        const text=reply.text;
        return {...result,text,_burner200Family:{...reply._burner200Family,visibleText:text}};
    };
    if (setup.ConversationProviders) setup.ConversationProviders.register({
        id:"burner200-arrival-voices",priority:2,
        actionGroups(person){return [...B.familyQuestion(person),...B.storyQuestion(person)];},
        decorateResult(person,result){return B.spontaneousGrief(person,result);},
        resolveAction(person,id){
            const family=B.familyReply(person,id);
            return family===undefined?B.storyReply(person,id):family;
        },
        openingAddon(person){
            const arrival=person && person.immigrant;
            if (!arrival || B.day()-Number(arrival.arrivedDay)>18) return null;
            if (B.unit(`arrivalVoice:${person.id}:${B.day()}`)>.23) return null;
            return setup.t("burner200.arrival");
        }
    });
})();
