"use strict";
/* v0.2.093 - Community petitions and actual redistribution. Never create
 * imaginary residents or token/food/water. No service guarantees a seat. */
setup.CouncilCrisis = setup.CouncilCrisis || {};
(() => {
    const A = setup.CouncilCrisis;
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const adult = p => p && p.alive !== false && Number(p.age) >= 18;
    const citizen = p => adult(p) && setup.CouncilHouse.isCouncilEligible(p);
    A.state = () => {
        const politics = setup.CouncilHouse.ensurePolitics();
        if (!politics.civicAffairs093 || typeof politics.civicAffairs093 !== "object")
            politics.civicAffairs093 = { lastScanDay: 0, cases: [], endorsements: [], requests: {}, lastRequestDay: 0, lastDecision: null };
        const s = politics.civicAffairs093;
        if (!Array.isArray(s.cases)) s.cases = [];
        if (!Array.isArray(s.endorsements)) s.endorsements = [];
        if (!s.requests || typeof s.requests !== "object") s.requests = {};
        return s;
    };
    A.needy = (kind) => ["housing","labor"].includes(kind) && setup.CouncilHardship
        ? setup.CouncilHardship.needy(kind) : (setup.NPC.ensurePopulation() || []).filter(citizen)
        .filter(p => setup.NPCEconomy.stock(p, kind) <= 0);
    A.availableDonors = (kind, ignore) => setup.NPC.ensurePopulation().filter(citizen)
        .filter(p => !ignore.has(p.id) && setup.NPCEconomy.stock(p, kind) >= (kind === "water" ? 2 : 3));
    A.scan = function () {
        if (!setup.WorldState.hasSeenMap()) return null;
        const s = A.state(), today = day();
        if (today < Number(s.lastScanDay) + 14) return null;
        s.lastScanDay = today;
        const pending = s.cases.find(x => x && (x.status === "open" || x.status === "petition"));
        if (pending) return null;
        // Real hardship is visible even if nobody has stocks to spare.
        // The Council cannot invent donations merely by voting for them.
        const kinds = ["water", "food", "housing", "labor"].sort((a,b)=>{
            const last = kind => Math.max(0,...s.cases.filter(c=>c.kind===kind).map(c=>Number(c.day)||0));
            return last(a)-last(b) || ["water","food","housing","labor"].indexOf(a)-["water","food","housing","labor"].indexOf(b);
        });
        for (const kind of kinds) {
            const affected = A.needy(kind);
            if (affected.length < 3) continue;
            const caseRecord = { id: `civic093:${today}:${kind}`, day: today,
                kind, affectedIds: affected.slice(0, 12).map(p => p.id),
                status: "open", petitionDay: 0, decisionDay: 0, transfers: [], learned: false };
            s.cases.push(caseRecord);
            if (s.cases.length > 8) s.cases.shift();
            if (setup.EventLedger?.emit) setup.EventLedger.emit({ id: caseRecord.id,
                source: "councilCrisis093", family: "councilCivic", type: "collectiveShortage",
                actorIds: caseRecord.affectedIds, knownTo: [],
                truth: {kind, affectedIds: caseRecord.affectedIds.slice(), day:today} });
            return caseRecord;
        }
        return null;
    };
    A.active = () => A.state().cases.find(x => x && ["open","petition"].includes(x.status)) || null;
    A.canPetition = () => Boolean(setup.CouncilCivic.state().joinedDay && A.active()
        && A.active().status === "open" && setup.CouncilCivic.inHall()
        && setup.CouncilCivic.inHours());
    A.petition = function () {
        if (!A.canPetition()) return false;
        const c = A.active(), s = A.state();
        c.status = "petition"; c.petitionDay = day(); c.decisionDay = day() + 2;
        c.learned = true;
        setup.GameTime.advance(30, {source:"social", spontaneousOpportunity:false});
        s.lastDecision = {key:"council.affairs093.petition.accepted", values:{date:setup.GameCalendar.formatDate(c.decisionDay)}};
        if (setup.EventLedger?.emit) setup.EventLedger.emit({id:c.id+":petition",
            source:"player", family:"councilCivic", type:"collectivePetition",
            actorIds:c.affectedIds, knownTo:["player"],
            truth:{caseId:c.id, kind:c.kind}});
        return true;
    };
    A.resolve = function (c) {
        if (!c || c.status !== "petition" || day() < c.decisionDay) return false;
        const s = A.state();
        const council = setup.CouncilHouse.councilMembers();
        // A Council of necessity is not obliged to accept every petition.
        // Previously enacted policies influence willingness to intervene,
        // but never invent food, money, wages or a vote.
        const policyAxis=c.kind==="labor" ? "labor" : "resources";
        const law=Number(setup.CouncilHouse.ensurePolitics().laws[policyAxis] || 0);
        const consentThreshold=45 - Math.max(-1,Math.min(1,law))*8;
        const yes = council.filter(p => Number(p.personality?.empathy ?? 50) >= consentThreshold).length;
        c.policyAtDecision={axis:policyAxis,position:law};
        const hardship=["housing","labor"].includes(c.kind);
        const stocked=hardship?[]:A.availableDonors(c.kind, new Set(c.affectedIds));
        const councilApproved=yes > council.length / 2;
        c.status = hardship ? (councilApproved ? "approved" : "declined")
            : (councilApproved && stocked.length > 0 ? "approved" : "declined");
        c.closedDay = day(); c.transfers = [];
        if(hardship && c.status === "approved"){
            c.transfers=setup.CouncilHardship.relief(c.kind,c.affectedIds);
            if(!c.transfers.length)c.status="blocked";
        }
        if (!hardship && c.status === "approved") {
            const affected = c.affectedIds.map(id => setup.NPC.personById(id)).filter(citizen)
                .filter(p => setup.NPCEconomy.stock(p, c.kind) <= 0);
            const ignore = new Set(c.affectedIds);
            const donors = A.availableDonors(c.kind, ignore).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
            for (const recipient of affected.slice(0, 3)) {
                const giver = donors.find(p => setup.NPCEconomy.stock(p, c.kind) >= (c.kind === "water" ? 2 : 3));
                if (!giver) break;
                setup.NPCEconomy.changeStock(giver, c.kind, -1);
                setup.NPCEconomy.changeStock(recipient, c.kind, 1);
                c.transfers.push({fromId:giver.id, toId:recipient.id, kind:c.kind, count:1});
            }
        }
        // Only the narrative key is specialized by documented need and real outcome.
        // Old, unspecialized keys remain in the translation tables for older saves.
        const resultGroup = hardship ? "council.affairs097.decision" : "council.affairs093.decision";
        s.lastDecision = {key:`${resultGroup}.${c.kind}.${c.status}`,
            values:{count:c.transfers.length}};
        if (setup.EventLedger?.emit) setup.EventLedger.emit({ id:c.id+":decision",
            source:"councilCrisis093",family:"councilCivic",type:"collectiveDecision",
            actorIds:c.affectedIds, knownTo: [], truth:{caseId:c.id, kind:c.kind, outcome:c.status, transfers:c.transfers.slice()} });
        // The decision is posted, not the names of those whose pockets or
        // households were discussed. A failed transfer remains a public failure.
        setup.CouncilHouse.publicNotice103?.(c.id + ":decision", "crisis", c.status, 10);
        return true;
    };
    A.autonomousPetition = function (c) {
        if (!c || c.status !== "open" || day() < c.day + 2) return false;
        // A petition is a daily civic initiative, not an expensive search
        // repeated every fifteen simulated minutes. Cache only the date.
        if (c.lastAutonomousCheckDay === day()) return false;
        c.lastAutonomousCheckDay = day();
        const needyIds = new Set(A.needy(c.kind).map(p => p.id));
        const author = c.affectedIds.map(id => setup.NPC.personById(id)).filter(citizen)
            .find(p => needyIds.has(p.id)
                && Number(p.personality?.sociability ?? 50) >= 50);
        if (!author) return false;
        c.status = "petition";c.petitionDay = day();c.decisionDay = day() + 2;
        c.petitionerId = author.id;
        // The existence of a petition is public, the people affected are not.
        setup.CouncilHouse.publicNotice103?.(c.id + ":petition", "petition", null, 5, c.decisionDay);
        if (setup.EventLedger?.emit) setup.EventLedger.emit({id:c.id+":residentPetition",
            source:"councilCrisis093",family:"councilCivic",type:"residentCollectivePetition",
            actorIds:[author.id],knownTo:[author.id],truth:{caseId:c.id,kind:c.kind}});
        return true;
    };
    A.onTimeStep = function () {
        if (!setup.WorldState.hasSeenMap()) return;
        const s = A.state(), today = day();
        for (const c of s.cases) {
            if (c && c.status === "open" && today - c.day >= 2) A.autonomousPetition(c);
            if (c && c.status === "open" && today - c.day > 20) {
                c.status = "unheard";c.closedDay=today;
            }
            if (c && c.status === "petition" && today >= c.decisionDay) A.resolve(c);
        }
        A.scan();
    };
    // Solicitation only with someone actually present. There is no invented
    // support, and an unheard request cannot endorse the player's ambitions.
    A.availableContacts = () => setup.CouncilCivic.visitors().filter(p => adult(p));
    A.canAsk = id => Boolean(setup.CouncilCivic.state().joinedDay && id
        && A.availableContacts().some(p => p.id === id)
        && !A.state().endorsements.some(x => x.id === id)
        && A.state().requests[id] !== day()
        && A.state().lastRequestDay !== day());
    A.ask = function (id) {
        if (!A.canAsk(id)) return false;
        const person = setup.NPC.personById(id), state = A.state();
        const rel = person.playerRelation || {};
        const actions = setup.CouncilCivic.state().actions;
        const deeds = actions.filter(x => x.personId === id && x.kind !== "listen").length;
        const conversations = actions.filter(x => x.personId === id && x.kind === "listen").length;
        const goodRelation = (Number(rel.trust) || 0) + (Number(rel.respect) || 0);
        // Actual help to this person (or repeated listening plus a genuine bond)
        // can earn support, but not a fabricated endorsement from a stranger.
        const helped = deeds > 0 || (conversations >= 2 && goodRelation >= 12);
        const willing = helped && goodRelation >= 8;
        state.requests[id] = day(); state.lastRequestDay = day();
        if (willing) {
            state.endorsements.push({id, day:day()});
            if (setup.EventLedger?.emit) setup.EventLedger.emit({
                id:`council100:registered-endorsement:${day()}:${id}`,
                source:"councilCrisis093",family:"councilCivic",type:"signedPublicEndorsement",
                actorIds:[id],knownTo:["player",`npc:${id}`],
                truth:{supporterId:id,registeredDay:day()}
            });
            if (state.endorsements.length > 64) state.endorsements.shift();
            if (setup.NPCMemory?.record) setup.NPCMemory.record(person, { source:"councilCivic093",
                type:"publicEndorsement", valence:1,weight:5,tags:["community","politics"] });
        }
        setup.GameTime.advance(30, {source:"social",spontaneousOpportunity:false});
        const reason = deeds === 0 && conversations < 2 ? "service" :
            goodRelation < 8 ? "confidence" : "no";
        state.lastDecision = {key:willing ? "council.affairs093.support.yes" :
            `council.affairs093.support.no.${reason}`,
            values:{name:setup.NPC.revealPublicName(person)}};
        return willing;
    };
    A.supporters = () => A.state().endorsements.filter(x => citizen(setup.NPC.personById(x.id)));
    if (setup.WorldTimeHooks?.register) setup.WorldTimeHooks.register("councilCrisis093",()=>setup.CouncilDaily.once("councilCrisis093",A.onTimeStep), -8);
})();
