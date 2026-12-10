"use strict";
/* v0.2.099 — public politics without staged NPCs or invented witnesses.
 * Conversations are heard only face to face; public campaign gatherings require
 * a candidate AND actual adult listeners at the same public location.
 * Pacts break only on opposing real ballots on the very policy they covered. */
setup.CouncilPolitics = setup.CouncilPolitics || {};
(() => {
    const A = setup.CouncilPolitics;
    const C = setup.CouncilHouse;
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const place = () => Number(C.LOCATION_ID);
    // Public community sites: market (4), communal restaurant (9),
    // Lower District (10), Council (11), assembly hall (12).
    // Using map ids, not another district's private implementation.
    const publicVenues = () => [4,9,10,place(),12];
    const atVenue = (person,venueId) => Boolean(person && person.alive !== false
        && Number(person.state?.currentLocation) === venueId);
    const present = person => Boolean(person && person.alive !== false
        && Number(person.state?.currentLocation) === place());
    const adult = person => C.isCouncilEligible(person);
    const inHall = () => setup.CouncilCivic.inHall() && setup.CouncilCivic.inHours();
    const axisName = axis => setup.t("council.politics.spokenAxis." + axis);
    const name = person => setup.NPC.revealPublicName(person);
    const pairKey = (one, two) => [String(one), String(two)].sort().join("|");
    A.state = politics => {
        if (!politics.publicPolitics099 || typeof politics.publicPolitics099 !== "object") {
            politics.publicPolitics099 = {dialogues:[], breaks:[], meetingsHistory:[], lastMeetingScan:""};
        }
        const state = politics.publicPolitics099;
        if (!Array.isArray(state.dialogues)) state.dialogues = [];
        if (!Array.isArray(state.breaks)) state.breaks = [];
        if (!Array.isArray(state.meetingsHistory)) state.meetingsHistory = [];
        if (typeof state.lastMeetingScan !== "string") state.lastMeetingScan = "";
        return state;
    };
    A.voice = person => {
        const traits = person.personality || {};
        const empathy = Number(traits.empathy ?? 50);
        const discipline = Number(traits.discipline ?? 50);
        const courage = Number(traits.courage ?? 50);
        if (empathy >= discipline + 8 && empathy >= courage) return "compassionate";
        if (discipline >= empathy + 8 && discipline >= courage) return "stern";
        return "cautious";
    };
    A.position = (person, axis, from, target) => {
        const preference = C.politicalPreference(person, axis);
        const difference = Math.abs(preference - Number(from)) - Math.abs(preference - Number(target));
        return difference > 0.12 ? "support" : difference < -0.12 ? "oppose" : "uncertain";
    };
    A.canDiscuss = personId => {
        if (!inHall()) return false;
        const politics = C.ensurePolitics();
        const proposal = politics.proposal;
        const member = setup.NPC.personById(personId);
        const record = A.state(politics);
        return Boolean(proposal?.status === "debate" && politics.councilIds.includes(personId)
            && adult(member) && present(member)
            && !record.dialogues.some(entry => entry.kind === "councillor"
                && entry.personId === personId && entry.proposalId === proposal.id));
    };
    A.discuss = personId => {
        if (!A.canDiscuss(personId)) return false;
        const politics = C.ensurePolitics();
        const proposal = politics.proposal;
        const person = setup.NPC.personById(personId);
        const knownCrisis = (politics.civicAffairs093?.cases || []).find(c =>
            c?.id === proposal.crisisId098 && ["water","food","housing","labor"].includes(c.kind));
        const affectedCount = knownCrisis ? (knownCrisis.affectedIds || []).filter(id =>
            adult(setup.NPC.personById(id))).length : 0;
        const oldBreak = A.state(politics).breaks.slice().reverse().find(entry =>
            entry.axis === proposal.axis && Array.isArray(entry.memberIds)
            && entry.memberIds.includes(personId) && day()-entry.day <= 30);
        const record = {
            kind:"councillor", day:day(), personId, proposalId:proposal.id,
            axis:proposal.axis, stance:A.position(person, proposal.axis, proposal.from, proposal.target),
            voice:A.voice(person),
            founderConcern:setup.CouncilConcordance?.founderConcern?.(politics,person,proposal.axis)||null,
            crisisId:knownCrisis?.id || null,
            crisisKind:knownCrisis && affectedCount >= 2 ? knownCrisis.kind : null,
            affectedCount:knownCrisis && affectedCount >= 2 ? affectedCount : 0,
            formerAllyId:oldBreak?.memberIds.find(id => id !== personId) || null
        };
        const state = A.state(politics);
        state.dialogues.push(record);
        state.dialogues = state.dialogues.slice(-20);
        if (setup.EventLedger?.emit) setup.EventLedger.emit({
            id:`council099:conversation:${proposal.id}:${personId}`,
            source:"councilPolitics099", family:"councilCivic", type:"councillorOpinion",
            actorIds:[personId], knownTo:["player", `npc:${personId}`],
            truth:{proposalId:proposal.id,axis:proposal.axis,stance:record.stance}
        });
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    A.canAskCandidate = personId => {
        if (!inHall()) return false;
        const politics = C.ensurePolitics();
        const vacancy = politics.vacancy094;
        const person = setup.NPC.personById(personId);
        return Boolean(vacancy?.status === "open" && day() < vacancy.decisionDay
            && vacancy.candidateIds.includes(personId) && adult(person) && present(person)
            && !A.state(politics).dialogues.some(entry => entry.kind === "candidate"
                && entry.personId === personId && entry.vacancyId === vacancy.id));
    };
    A.askCandidate = personId => {
        if (!A.canAskCandidate(personId)) return false;
        const politics = C.ensurePolitics();
        const vacancy = politics.vacancy094;
        const person = setup.NPC.personById(personId);
        const axis = Object.keys(C.POLICY_AXES).sort((a,b) =>
            Math.abs(C.politicalPreference(person,b)) - Math.abs(C.politicalPreference(person,a))
            || String(a).localeCompare(String(b)))[0];
        const record = {kind:"candidate", day:day(), personId, vacancyId:vacancy.id,
            axis, stance:C.politicalPreference(person,axis) >= 0 ? "support" : "oppose",
            voice:A.voice(person)};
        const state = A.state(politics);
        state.dialogues.push(record);
        state.dialogues = state.dialogues.slice(-20);
        if (setup.EventLedger?.emit) setup.EventLedger.emit({
            id:`council099:candidate-question:${vacancy.id}:${personId}`,
            source:"councilPolitics099", family:"councilCivic", type:"candidateQuestion",
            actorIds:[personId], knownTo:["player",`npc:${personId}`],
            truth:{vacancyId:vacancy.id,axis,stance:record.stance}
        });
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    // There is no meeting without a candidate and two adult listeners actually
    // present together at a public site. No NPC is summoned, duplicated or moved.
    A.tryMeeting = politics => {
        const vacancy = politics.vacancy094;
        if (!vacancy || vacancy.status !== "open" || day() >= vacancy.decisionDay) return false;
        const hour = Number(setup.WorldState.currentHour()) || 0;
        if (hour < 10 || hour >= 18) return false;
        const state = A.state(politics);
        const slot = `${day()}:${hour}`;
        if (state.lastMeetingScan === slot) return false;
        state.lastMeetingScan = slot;
        vacancy.meetings099 = Array.isArray(vacancy.meetings099) ? vacancy.meetings099 : [];
        if (vacancy.meetings099.some(entry => entry.day === day())) return false;
        const candidates = vacancy.candidateIds.map(id => setup.NPC.personById(id))
            .filter(person => adult(person) && !politics.councilIds.includes(person.id)
                && publicVenues().includes(Number(person.state?.currentLocation)));
        if (!candidates.length) return false;
        const population = setup.NPC.ensurePopulation();
        // A speech can occur at a real public community site; at least two REAL non-candidate residents must hear it.
        // The candidate and audience are never moved by this system.
        const possible = candidates.map(candidate => {
            const venueId = Number(candidate.state.currentLocation);
            const listeners = population.filter(person => adult(person) && atVenue(person,venueId)
                && !politics.councilIds.includes(person.id)
                && !vacancy.candidateIds.includes(person.id))
                .sort((a,b) => String(a.id).localeCompare(String(b.id)));
            return {candidate,venueId,listeners};
        }).filter(entry => entry.listeners.length >= 2);
        if (!possible.length) return false;
        const chosen = possible[(day() - Number(vacancy.day || 1)) % possible.length];
        const {candidate,venueId} = chosen;
        const councillorListeners = politics.councilIds.map(id => setup.NPC.personById(id))
            .filter(person => adult(person) && atVenue(person,venueId));
        const listeners = chosen.listeners.slice(0,4).concat(councillorListeners.slice(0,2));
        const axis = Object.keys(C.POLICY_AXES).sort((a,b) =>
            Math.abs(C.politicalPreference(candidate,b)) - Math.abs(C.politicalPreference(candidate,a))
            || String(a).localeCompare(String(b)))[0];
        const stance = C.politicalPreference(candidate,axis) >= 0 ? "support" : "oppose";
        const meeting = {day:day(), vacancyId:vacancy.id, candidateId:candidate.id,
            listenerIds:listeners.map(person => person.id), venueId, axis, stance,
            voice:A.voice(candidate)};
        vacancy.meetings099.push(meeting);
        vacancy.meetings099 = vacancy.meetings099.slice(-8);
        state.meetingsHistory.push(meeting);
        state.meetingsHistory = state.meetingsHistory.slice(-12);
        if (setup.EventLedger?.emit) setup.EventLedger.emit({
            id:`${vacancy.id}:public-campaign099:${day()}:${candidate.id}`,
            source:"councilPolitics099", family:"councilCivic", type:"publicCandidacyMeeting",
            actorIds:[candidate.id,...meeting.listenerIds],
            knownTo:[candidate.id,...meeting.listenerIds].map(id=>`npc:${id}`).concat(
                Number(setup.WorldState.locationId()) === venueId ? ["player"] : []),
            truth:{vacancyId:vacancy.id,day:meeting.day,venueId:meeting.venueId,
                axis,stance,listenerIds:meeting.listenerIds.slice()}
        });
        return true;
    };
    A.candidateModifier = (voter,candidate,vacancy) => {
        if (!voter || !candidate || !vacancy) return 0;
        // Only a councillor who attended in person may be swayed by this speech.
        const meeting = (vacancy.meetings099 || []).find(entry => entry.candidateId === candidate.id
            && entry.listenerIds.includes(voter.id));
        if (!meeting) return 0;
        const agreement = C.politicalPreference(voter,meeting.axis)
            * (meeting.stance === "support" ? 1 : -1);
        return agreement > 0.15 ? 4 : agreement < -0.15 ? -3 : 0;
    };
    A.onVote = (politics,proposal) => {
        if (!proposal || proposal.status !== "resolved") return false;
        const active = setup.CouncilAutonomy.state(politics);
        if (!active.pacts.length) return false;
        const ballots = new Map((proposal.votes || [])
            .filter(v => politics.councilIds.includes(v.personId))
            .map(v => [v.personId, v.yes]));
        const state = A.state(politics);
        let changed = false;
        active.pacts = active.pacts.filter(pact => {
            if (!pact || pact.axis !== proposal.axis || pact.untilDay < day()
                || !Array.isArray(pact.memberIds) || pact.memberIds.length !== 2) return true;
            const [first,second] = pact.memberIds;
            if (!ballots.has(first) || !ballots.has(second) || ballots.get(first) === ballots.get(second)) return true;
            const record = {day:day(), memberIds:pact.memberIds.slice(),axis:pact.axis,
                proposalId:proposal.id, reason:"opposedBallots"};
            state.breaks.push(record);
            state.breaks = state.breaks.slice(-12);
            changed = true;
            if (setup.EventLedger?.emit) setup.EventLedger.emit({
                id:`council099:pact-break:${proposal.id}:${pairKey(first,second)}`,
                source:"councilPolitics099", family:"councilCivic",type:"politicalPactBroken",
                actorIds:[first,second],knownTo:[],
                truth:{axis:pact.axis,proposalId:proposal.id,reason:"opposedBallots"}
            });
            return false;
        });
        return changed;
    };
    A.cooldown = (politics,one,two,axis) => A.state(politics).breaks.some(entry =>
        entry.axis === axis && Array.isArray(entry.memberIds)
        && entry.memberIds.length === 2 && pairKey(...entry.memberIds) === pairKey(one,two)
        && day() - entry.day < 21);
    // v0.2.160: small, read-only political scenes from events already saved.
    // A broken pact needs two real opposing ballots; a shared table needs two
    // living councillors physically present. Never invent witnesses, rewind a
    // vote, or mutate a relationship to make a literary scene happen.
    A.memoryMoment = politics => {
        if (!politics || !inHall()) return null;
        const today = day(), publicState = A.state(politics);
        const autonomous = setup.CouncilAutonomy?.state?.(politics);
        const council = id => Boolean(politics.councilIds?.includes(id)
            && adult(setup.NPC.personById(id)) && present(setup.NPC.personById(id)));
        const eligiblePair = ids => Array.isArray(ids) && ids.length === 2
            && ids[0] !== ids[1] && ids.every(council);
        const encounter = (kind, ids, axis, age) => {
            const first = setup.NPC.personById(ids[0]);
            const second = setup.NPC.personById(ids[1]);
            const voice = A.voice(first);
            const phase = kind === "break" ? (age <= 30 ? "fresh." : "old.") : "";
            return {key:`council.memory160.${kind}.${phase}${voice}`,
                values:{first:name(first),second:name(second),axis:axisName(axis)}};
        };
        const pacts = Array.isArray(autonomous?.pacts) ? autonomous.pacts : [];
        const superseded = entry => pacts.some(pact =>
            Array.isArray(pact.memberIds) && pact.memberIds.length === 2
            && pairKey(...pact.memberIds) === pairKey(...entry.memberIds)
            && pact.axis === entry.axis && Number(pact.sinceDay) > Number(entry.day)
            && Number(pact.untilDay) >= today);
        const broken = publicState.breaks.slice().reverse().find(entry =>
            eligiblePair(entry.memberIds) && Object.hasOwn(C.POLICY_AXES,entry.axis)
            && today - Number(entry.day) >= 3 && today - Number(entry.day) <= 120
            && !superseded(entry));
        if (broken) return encounter("break",broken.memberIds,broken.axis,today-broken.day);
        const pact = pacts.slice().reverse().find(entry =>
            eligiblePair(entry.memberIds) && Object.hasOwn(C.POLICY_AXES,entry.axis)
            && Number(entry.untilDay) >= today && today - Number(entry.sinceDay) >= 3);
        if (pact) return encounter("pact",pact.memberIds,pact.axis,today-pact.sinceDay);
        const recentlyBroken = (ids,axis) => publicState.breaks.some(entry =>
            entry.axis === axis && Array.isArray(entry.memberIds)
            && pairKey(...entry.memberIds) === pairKey(...ids)
            && today-Number(entry.day) <= 120);
        const ties = Object.values(autonomous?.ties || {}).filter(entry =>
            eligiblePair(entry.memberIds) && Object.hasOwn(C.POLICY_AXES,entry.axis)
            && Number(entry.alignment) >= 3 && Number(entry.agreements) >= 3
            && today - Number(entry.lastDay) >= 4 && today - Number(entry.lastDay) <= 90
            && !recentlyBroken(entry.memberIds,entry.axis));
        ties.sort((a,b)=>Number(b.lastDay)-Number(a.lastDay)
            || String(a.memberIds.join('|')).localeCompare(String(b.memberIds.join('|'))));
        if (ties.length) return encounter("tie",ties[0].memberIds,ties[0].axis,today-ties[0].lastDay);
        // A petition only resurfaces if filed AFTER a recorded ballot on the
        // same policy axis. A vote is not proof that aid reached anyone.
        const cases = politics.civicAffairs093?.cases || [];
        const history = Array.isArray(politics.history) ? politics.history : [];
        const policyAxis = kind => kind === "labor" ? "labor"
            : ["water","food","housing"].includes(kind) ? "resources" : null;
        for (const entry of cases.slice().reverse()) {
            if (!entry || !["petition","approved","declined","blocked"].includes(entry.status)
                || !Number.isFinite(Number(entry.petitionDay)) || Number(entry.petitionDay) <= 0
                || !Array.isArray(entry.affectedIds) || entry.affectedIds.length < 2) continue;
            const axis = policyAxis(entry.kind);
            const vote = history.slice().reverse().find(v => v.axis === axis
                && ["passed","rejected"].includes(v.result)
                && today-Number(v.day)>=7 && today-Number(v.day)<=90
                && Number(entry.petitionDay)>Number(v.day) && Number(entry.petitionDay)<=today);
            if (!vote) continue;
            return {key:`council.memory160.petition.${entry.kind}.${vote.result}`,
                values:{axis:axisName(axis),voteDay:vote.day,caseDay:entry.petitionDay,
                    count:entry.affectedIds.length}};
        }
        // Two recorded decisions that actually reversed the same policy:
        // no imagined conversation is needed to make their contradiction felt.
        for (const later of history.slice().reverse()) {
            if (later.result !== "passed" || !Object.hasOwn(C.POLICY_AXES,later.axis)) continue;
            const earlier = history.slice().reverse().find(old => old.axis === later.axis
                && old.result === "passed" && Number(old.day)<Number(later.day)
                && Number(old.target)!==Number(later.target)
                && today-Number(old.day)>=21 && today-Number(old.day)<=120);
            if (!earlier) continue;
            return {key:today-Number(earlier.day)<=45
                    ? "council.memory160.reversal.soon" : "council.memory160.reversal.late",
                values:{axis:axisName(later.axis),firstDay:earlier.day,secondDay:later.day}};
        }
        return null;
    };
    A.onTimeStep = () => {
        if (!setup.WorldState.hasSeenMap()) return;
        const politics = C.ensurePolitics();
        const state = A.state(politics);
        if (state.lastPruneDay !== day()) {
            state.lastPruneDay = day();
            state.dialogues = state.dialogues.filter(entry => day()-entry.day <= 90).slice(-20);
            state.breaks = state.breaks.filter(entry => day()-entry.day <= 180).slice(-12);
            state.meetingsHistory = state.meetingsHistory.filter(entry => day()-entry.day <= 180).slice(-12);
        }
        A.tryMeeting(politics);
    };
    const line = (content,key,values) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = setup.t(key,values || {});
        content.appendChild(paragraph);
    };
    A.render = (content,politics,proposal) => {
        const state = A.state(politics);
        const details = document.createElement("details");
        const summary = document.createElement("summary");
        summary.textContent = setup.t("council.politics099.title");
        details.appendChild(summary);
        if (proposal?.status === "debate") {
            for (const id of politics.councilIds) {
                const member = setup.NPC.personById(id);
                if (!A.canDiscuss(id)) continue;
                C.addButton(details,setup.t("council.politics099.ask",{name:name(member)}),() => {
                    setup.GameModal.close({silent:true});
                    A.discuss(id);C.openPoliticsBoard();
                });
            }
        }
        const vacancy = politics.vacancy094;
        if (vacancy?.status === "open") {
            for (const id of vacancy.candidateIds) {
                const candidate = setup.NPC.personById(id);
                if (!A.canAskCandidate(id)) continue;
                C.addButton(details,setup.t("council.politics099.askCandidate",{name:name(candidate)}),() => {
                    setup.GameModal.close({silent:true});
                    A.askCandidate(id);C.openPoliticsBoard();
                });
            }
        }
        // A public record remains accessible after the vacancy is filled.
        // Each entry came from a physically witnessed meeting, not a rumor.
        for (const entry of state.meetingsHistory.slice(-3)) {
            const candidate = setup.NPC.personById(entry.candidateId);
            if (!candidate || !adult(candidate)) continue;
            line(details,"council.politics099.meeting",{
                name:name(candidate),axis:axisName(entry.axis),day:entry.day,
                venue:setup.World.locationName(entry.venueId),
                count:entry.listenerIds.length
            });
            if (["compassionate","stern","cautious"].includes(entry.voice))
                line(details,`council.politics099.candidate.${entry.voice}.${entry.stance}`,{
                    name:name(candidate),axis:axisName(entry.axis)
                });
        }
        for (const entry of state.dialogues.slice(-4)) {
            const person = setup.NPC.personById(entry.personId);
            if (!person || !adult(person)) continue;
            line(details,`council.politics099.${entry.kind}.${entry.voice}.${entry.stance}`,{
                name:name(person),axis:axisName(entry.axis)
            });
            if (entry.kind === "councillor" && entry.founderConcern)
                line(details,"council.concord100.concern."+entry.founderConcern,
                    {name:name(person),axis:axisName(entry.axis)});
            if (entry.kind === "councillor" && entry.crisisKind && entry.affectedCount >= 2)
                line(details,"council.politics099.crisis",{
                    kind:setup.t("council.affairs093.kind."+entry.crisisKind),
                    count:entry.affectedCount
                });
            const formerAlly = entry.formerAllyId && setup.NPC.personById(entry.formerAllyId);
            if (entry.kind === "councillor" && formerAlly)
                line(details,`council.politics099.oldAlly.${entry.voice}`,{
                    name:name(person),other:name(formerAlly),axis:axisName(entry.axis)
                });
        }
        const memoryMoment = A.memoryMoment(politics);
        if (memoryMoment) {
            line(details,"council.memory160.heading");
            line(details,memoryMoment.key,memoryMoment.values);
        }
        for (const entry of state.breaks.slice(-3)) {
            if (!Array.isArray(entry.memberIds) || entry.memberIds.length !== 2) continue;
            const a = setup.NPC.personById(entry.memberIds[0]);
            const b = setup.NPC.personById(entry.memberIds[1]);
            if (!a || !b) continue;
            line(details,"council.politics099.break",{
                first:name(a),second:name(b),axis:axisName(entry.axis),day:entry.day
            });
        }
        if (!details.children.length || details.children.length === 1)
            line(details,"council.politics099.quiet");
        content.appendChild(details);
    };
    if (setup.WorldTimeHooks?.register)
        setup.WorldTimeHooks.register("councilPolitics099",() => setup.CouncilDaily.once("councilPolitics099",A.onTimeStep),-3);
})();
