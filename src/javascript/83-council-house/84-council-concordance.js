"use strict";
/* v0.2.100 — concordance with the author's founding Council canon.
 * No parallel Council, no fabricated citizens, no omniscient councillors, no
 * unearned mafia ballots or resources. All long-lived data is bounded. */
setup.CouncilConcordance = setup.CouncilConcordance || {};
(() => {
    const A = setup.CouncilConcordance;
    const C = setup.CouncilHouse;
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const adult = p => C.isCouncilEligible(p);
    const person = id => setup.NPC.personById(id);
    const member = (p, id) => p.councilIds.includes(id) && adult(person(id));
    const npcObserver = id => `npc:${id}`;
    const civicId = action => `council-civic088:${action.day}:${action.kind}:${action.personId}`;
    A.state = p => {
        if (!p.concordance100 || typeof p.concordance100 !== "object") {
            p.concordance100 = {founders:{}, links:[], contactBossId:null,
                evidence:{}, consultations:[], bossService:{}, pending:null, lastConsultDay:0,
                lastPulseDay:0};
        }
        const s = p.concordance100;
        if (!s.founders || typeof s.founders !== "object") s.founders = {};
        if (!s.evidence || typeof s.evidence !== "object") s.evidence = {};
        if (!s.bossService || typeof s.bossService !== "object") s.bossService = {};
        if (!Array.isArray(s.links)) s.links = [];
        if (!Array.isArray(s.consultations)) s.consultations = [];
        return s;
    };
    // These are local historical backgrounds for the game's *existing* founders,
    // not retrospective claims that real simulation transactions occurred on day 1.
    A.founderRole = p => {
        const job = String(p.occupation || "").toLowerCase();
        const site = Number(p.workLocation) || 0;
        if (site === 13 || job.includes("guard") || job.includes("soldier")) return "defense";
        if (site === 4 || job.includes("merchant") || job.includes("vendor") || job.includes("store")) return "supplies";
        if (site === 9 || job.includes("cook") || job.includes("farm")) return "food";
        if (site === 12 || (Number(p.personality?.courage ?? 50) >= 70)) return "negotiation";
        if (Number(p.personality?.empathy ?? 50) >= 65) return "care";
        return "shelter";
    };
    A.ensureFounders = p => {
        const s = A.state(p);
        const founders=(p.founderIds || []).slice(0, 3);
        if (founders.every(id => s.founders[id] || !person(id))) return s.founders;
        const citizens=setup.NPC.ensurePopulation();
        for (const id of founders) {
            const founder = person(id);
            if (!founder || s.founders[id]) continue;
            const household=founder.householdId && citizens.find(other => other.id !== id
                && other.householdId === founder.householdId
                && adult(other));
            s.founders[id] = {id, role:A.founderRole(founder),
                originAge:Number(founder.age) || 0, occupation:String(founder.occupation || ""),
                closeId:household?.id || null, recordedDay:day()};
        }
        return s.founders;
    };
    A.founderConcern = (p, councillor, axis) => {
        if (!councillor) return null;
        const found=A.ensureFounders(p)[councillor.id];
        if (!found || p.councilOrigins[councillor.id] !== "founder") return null;
        const fields={defense:["burners","borders","justice"],
            supplies:["resources","commerce"], food:["resources","labor"],
            negotiation:["borders","contraband"],care:["justice","resources","labor"],
            shelter:["resources","labor"]};
        return (fields[found.role]||[]).includes(axis) ? found.role : null;
    };
    A.publicEndorsements = p => (p.civicAffairs093?.endorsements || []).filter(e =>
        e && adult(person(e.id)) && Number(e.day) <= day());
    A.knownActs = (voter, p) => {
        if (!voter || !member(p, voter.id)) return [];
        const supporterIds = new Set(A.publicEndorsements(p).map(e => e.id));
        const signed = A.state(p).evidence[voter.id]?.actionIds || [];
        return (p.civic?.actions || []).filter(a => {
            if (!a || !adult(person(a.personId))) return false;
            const eid = civicId(a);
            if (setup.EventLedger?.knows?.(eid, npcObserver(voter.id))) return true;
            // A signed endorsement is admissible evidence of what the named
            // resident personally witnessed, not proof of a hidden intention.
            return supporterIds.has(a.personId) && signed.includes(eid);
        });
    };
    A.knownSupport = (voter, p) => {
        if (!voter || !member(p, voter.id)) return 0;
        // Endorsements are written and registered at the Council. They are
        // public documents, unlike private charitable acts or secret rumours.
        return A.publicEndorsements(p).length;
    };
    A.fileLetter = (voterId, civicState) => {
        const p = C.ensurePolitics();
        if (!member(p, voterId) || !civicState?.joinedDay) return false;
        const s = A.state(p), signed = new Set(A.publicEndorsements(p).map(x => x.id));
        const evidence = (civicState.actions || []).filter(a => signed.has(a.personId)
            && setup.EventLedger?.findRecord?.(civicId(a)));
        s.evidence[voterId] = {day:day(),
            actionIds:evidence.slice(-16).map(civicId),
            supporterIds:[...signed].slice(-32)};
        if (setup.EventLedger?.emit) setup.EventLedger.emit({
            id:`council100:letter:${day()}:${voterId}`,
            source:"councilConcordance100",family:"councilCivic",type:"signedCivicLetter",
            actorIds:[voterId,...s.evidence[voterId].supporterIds],
            knownTo:["player",npcObserver(voterId)],
            truth:{recipientId:voterId,actionIds:s.evidence[voterId].actionIds.slice()}
        });
        return true;
    };
    A.playerEvidenceScore = (voter, p) => Math.min(30, A.knownActs(voter,p).length * 3)
        + Math.min(20, A.knownSupport(voter,p) * 5);
    A.linksFor = (p, bossId) => A.state(p).links.filter(x => x.bossId === bossId
        && member(p,x.councillorId));
    A.ensureLinks = p => {
        const s = A.state(p), boss = setup.UnderworldCareer?.peekBoss?.();
        if (!boss || !adult(boss)) return s.links;
        if (s.contactBossId === boss.id) return s.links;
        // A succession does not transfer the late boss's private relationships
        // to the new boss. Real councils have to learn a successor anew.
        s.contactBossId = boss.id;
        const eligible = p.councilIds.map(person).filter(adult)
            .filter(c => Number(c.homeLocation) === Number(boss.homeLocation)
                || Number(c.workLocation) === Number(boss.workLocation));
        // The original chair may have negotiated with this outsider even
        // without sharing a district: the association is an explicit piece
        // of *local history*, not player knowledge of the mafia.
        if (!eligible.length) {
            const originalChair=person(p.chairId);
            if (adult(originalChair)) eligible.push(originalChair);
        }
        for (const c of eligible.slice(0, 2)) {
            if (s.links.some(x => x.bossId === boss.id && x.councillorId === c.id)) continue;
            const kind = Number(c.personality?.discipline ?? 50) >= 65 ? "dispute" :
                Number(c.personality?.empathy ?? 50) >= 58 ? "oldHelp" : "pragmatic";
            s.links.push({bossId:boss.id,councillorId:c.id,kind,
                reason:Number(c.workLocation) === Number(boss.workLocation) ? "work" : "district",
                establishedDay:day()});
        }
        s.links = s.links.slice(-14);
        return s.links;
    };
    A.publicServiceByBoss = (p,bossId) => Boolean(A.state(p).bossService[bossId]?.deliveries > 0)
        || A.state(p).consultations.some(q =>
            q.bossId === bossId && q.outcome === "delivery" && q.transfer?.count > 0)
        || Boolean(p.consultation095?.contactId === bossId
            && p.consultation095?.agreement097 === "delivery"
            && Number(p.consultation095?.delivery?.count) > 0);
    A.bossWillStand = (p,boss) => {
        if (!adult(boss) || p.councilIds.includes(boss.id)) return false;
        A.ensureLinks(p);
        if (Number(boss.personality?.ambition ?? 50) < 40) return false;
        if (p.accountability097?.recusals?.[boss.id] > day()) return false;
        return A.publicServiceByBoss(p,boss.id);
    };
    A.bossCandidateModifier = (voter,candidate,p) => {
        if (!voter || !candidate || !p || candidate.id !== setup.UnderworldCareer?.peekBoss?.()?.id) return 0;
        const link = A.linksFor(p,candidate.id).find(x => x.councillorId === voter.id);
        // Those without knowledge of the connection cannot react to a secret
        // criminal title. Known links influence judgment, never confer a vote.
        if (!link) return 0;
        const honesty = Number(voter.personality?.honesty ?? 50);
        return link.kind === "dispute" ? -12 :
            (honesty >= 70 ? -9 : link.kind === "oldHelp" ? 7 : 2);
    };
    A.findSupply = (p,boss) => {
        const cases = p.civicAffairs093?.cases || [];
        for (const c of cases) {
            if (!["water","food"].includes(c.kind) || !["open","petition","blocked"].includes(c.status)) continue;
            const receiver=(c.affectedIds||[]).map(person).find(q=>adult(q)
                && q.id !== boss.id && setup.NPCEconomy.stock(q,c.kind)<=0);
            if (receiver && setup.NPCEconomy.stock(boss,c.kind)>= (c.kind === "water" ? 2 : 3))
                return {caseId:c.id,kind:c.kind,giverId:boss.id,receiverId:receiver.id};
        }
        return null;
    };
    A.startConsultation = (p,boss,chair) => {
        const s=A.state(p);
        // A real member of the existing network conveys the private request.
        // Neither this intermediary nor the boss is disclosed to the player.
        const broker=setup.UnderworldSociety?.staff?.().find(x=>adult(x)&&x.id!==boss.id);
        if (!broker) return false;
        s.pending = {bossId:boss.id,chairId:chair.id,brokerId:broker.id,
            day:day(),dueDay:day()+2,caseId:(p.civicAffairs093?.cases||[])
                .find(x=>["open","petition","blocked"].includes(x.status))?.id || null};
        s.lastConsultDay=day();
        if (setup.EventLedger?.emit) setup.EventLedger.emit({
            id:`council100:consult:${day()}:${chair.id}`,
            source:"councilConcordance100",family:"councilCivic",type:"closedCouncilConsultation",
            actorIds:[chair.id,...(broker?[broker.id]:[])],knownTo:[npcObserver(chair.id)],
            truth:{intermediaryId:broker?.id||null,requestedDay:day()}
        });
        return true;
    };
    A.resolveConsultation = (p,q) => {
        const s=A.state(p),boss=person(q.bossId),chair=person(q.chairId);
        if (!adult(chair)||!member(p,chair.id)||!adult(boss)
            ||setup.UnderworldCareer?.peekBoss?.()?.id !== boss.id) {
            s.pending=null;return false;
        }
        let outcome="declined",transfer=null;
        const link=A.linksFor(p,boss.id).find(x=>x.councillorId===chair.id);
        // Past disagreements make a reply harder, not impossible. In a
        // serious shortage even rivals may help to keep residents alive.
        const suspicion=Number(boss.personality?.suspicion??50);
        const offer=A.findSupply(p,boss);
        const compassion=Number(boss.personality?.empathy??50);
        const willingness=suspicion<(link?.kind==="dispute"?50:72)
            ||Boolean(offer && compassion>=65 && suspicion<78);
        if (willingness) {
            const supply=offer;
            if (supply) {
                const giver=person(supply.giverId),receiver=person(supply.receiverId);
                setup.NPCEconomy.changeStock(giver,supply.kind,-1);
                setup.NPCEconomy.changeStock(receiver,supply.kind,1);
                outcome="delivery";
                transfer={...supply,count:1};
            } else outcome="advice"; // Not a vote and not a new resource.
        }
        const receipt={day:day(),bossId:boss.id,chairId:chair.id,
            brokerId:q.brokerId||null,caseId:q.caseId||null,outcome,transfer};
        s.consultations.push(receipt);s.consultations=s.consultations.slice(-12);
        if (transfer?.count > 0) {
            const old=s.bossService[boss.id] || {deliveries:0,lastDay:0};
            s.bossService[boss.id]={deliveries:old.deliveries+transfer.count,lastDay:day()};
            // Preserve material service despite the rolling consultation log.
            // A bounded list of actual former bosses avoids unbounded saves.
            const keys=Object.keys(s.bossService).sort((a,b)=>
                Number(s.bossService[b]?.lastDay||0)-Number(s.bossService[a]?.lastDay||0));
            for (const gone of keys.slice(12)) delete s.bossService[gone];
        }
        s.pending=null;
        if (setup.EventLedger?.emit) setup.EventLedger.emit({
            id:`council100:consult-result:${q.day}:${chair.id}`,
            source:"councilConcordance100",family:"councilCivic",type:"closedCouncilReply",
            actorIds:[chair.id,...(q.brokerId?[q.brokerId]:[])],
            knownTo:[npcObserver(chair.id)],truth:{outcome,caseId:q.caseId,transfer}
        });
        return true;
    };
    A.onTimeStep = () => {
        if (!setup.WorldState.hasSeenMap()) return;
        const p=C.ensurePolitics(),s=A.state(p);
        if (s.lastPulseDay === day()) return;
        s.lastPulseDay=day();
        A.ensureFounders(p);A.ensureLinks(p);
        if (s.pending) {
            if (day()>=s.pending.dueDay) A.resolveConsultation(p,s.pending);
            return;
        }
        if (day() - Number(s.lastConsultDay||0) < 25) return;
        const boss=setup.UnderworldCareer?.peekBoss?.();
        if (!adult(boss) || p.councilIds.includes(boss.id)) return;
        // Once seated, the boss has a legitimate Council ballot; there is no
        // point consulting that same person as an external non-voting adviser.
        const links=A.linksFor(p,boss.id);
        // Consultation is autonomous only when a genuine material crisis, or
        // a documented contraband debate, gives this Council a reason.
        const cases=(p.civicAffairs093?.cases||[]);
        const urgent=cases.some(c=>["water","food"].includes(c.kind)
            && ["open","petition","blocked"].includes(c.status) && day()-c.day<=15);
        const debate=p.proposal?.status==="debate" && p.proposal.axis==="contraband";
        if (!urgent&&!debate) return;
        // A councillor with an actual earlier link may approach the network,
        // even when the chair has no such contact or is the player.
        const delegate=links.map(x=>person(x.councillorId)).filter(adult)
            .sort((a,b)=>Number(b.id===p.chairId)-Number(a.id===p.chairId))[0];
        if (!delegate) return;
        A.startConsultation(p,boss,delegate);
    };
    A.render = (content,p) => {
        A.ensureFounders(p);
        const details=document.createElement("details");
        const summary=document.createElement("summary");
        summary.textContent=setup.t("council.concord100.title");details.appendChild(summary);
        for (const id of (p.founderIds||[]).slice(0,3)) {
            const founder=person(id),story=A.state(p).founders[id];
            if (!founder||!story) continue;
            const line=document.createElement("p");
            line.textContent=setup.t("council.concord100.founder."+story.role,
                {name:setup.NPC.revealPublicName(founder)});
            details.appendChild(line);
            const relative=story.closeId && person(story.closeId);
            if (relative && adult(relative)) {
                const tie=document.createElement("p");
                tie.textContent=setup.t("council.concord100.household",
                    {name:setup.NPC.revealPublicName(founder),
                        other:setup.NPC.revealPublicName(relative)});
                details.appendChild(tie);
            }
        }
        const s=A.state(p),last=s.consultations.at(-1);
        if (last && last.outcome === "delivery" && day()-last.day<14) {
            const row=document.createElement("p");
            row.textContent=setup.t("council.concord100.consult."+last.outcome);
            details.appendChild(row);
        }
        content.appendChild(details);
    };
    if (setup.WorldTimeHooks?.register) setup.WorldTimeHooks.register(
        "councilConcordance100",()=>setup.CouncilDaily.once("councilConcordance100",A.onTimeStep),-3);
})();
