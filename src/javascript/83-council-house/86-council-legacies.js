"use strict";
/* v0.2.101 — founder testimony, the public cost of a verified dual office,
 * and exceptional voluntary departures. There are no parallel citizens,
 * Council seats, Burner quotas, mafia organisations, or omniscient witnesses. */
setup.CouncilLegacies = setup.CouncilLegacies || {};
(() => {
    const A = setup.CouncilLegacies;
    const C = setup.CouncilHouse;
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const person = id => setup.NPC.personById(id);
    const eligible = x => C.isCouncilEligible(x);
    const name = x => setup.NPC.revealPublicName(x);
    const inHall = () => setup.CouncilCivic.inHall() && setup.CouncilCivic.inHours();
    const present = x => eligible(x) && Number(x.state?.currentLocation) === C.LOCATION_ID;
    const member = (p,id) => p.councilIds.includes(id) && eligible(person(id));
    const memo = p => {
        if (!p.legacies101 || typeof p.legacies101 !== "object")
            p.legacies101 = {stories:{},dual:null,dualHistory:[],volunteers:[],lastScanDay:0,lastVolunteerDay:0};
        const s=p.legacies101;
        if (!s.stories || typeof s.stories!=="object") s.stories={};
        if (!Array.isArray(s.dualHistory)) s.dualHistory=[];
        if (!Array.isArray(s.volunteers)) s.volunteers=[];
        return s;
    };
    A.state = memo;
    const emit = (id,type,actors,knownTo,truth) => setup.EventLedger?.emit?.({
        id,source:"councilLegacies101",family:"councilCivic",type,
        actorIds:actors.filter(Boolean),knownTo,truth
    });
    A.canHear = id => {
        const p=C.ensurePolitics(),founder=person(id),s=memo(p);
        const story=setup.CouncilConcordance?.ensureFounders?.(p)?.[id];
        const seen=s.stories[id] || {chapter:0,lastDay:0};
        return Boolean(story && p.founderIds.includes(id) && present(founder)
            && inHall() && seen.chapter<3 && (seen.lastDay===0 || seen.lastDay<day()));
    };
    A.hear = id => {
        if (!A.canHear(id)) return false;
        const p=C.ensurePolitics(),s=memo(p),founder=person(id);
        const history=setup.CouncilConcordance.ensureFounders(p)[id];
        const old=s.stories[id] || {chapter:0,lastDay:0};
        const chapter=old.chapter;
        // The first-person oral history is an authored memory, not a fake
        // stock transfer, medical event or participant in EventLedger.
        s.stories[id]={chapter:chapter+1,lastDay:day(),role:history.role,
            rememberedAt:day()};
        emit(`council101:founder:${id}:${chapter}`,"founderTestimony",[id],
            ["player",`npc:${id}`],{founderId:id,chapter,role:history.role});
        setup.SocialActions?.changeRelation?.(founder,{familiarity:1,respect:1});
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    const readUnderworldStatus = () => setup.PlayerState.section("underworldCareer069")?.status || "outsider";
    A.dualHolder = p => {
        if (p.playerCouncilSeat && readUnderworldStatus()==="leader") return "player";
        const boss=setup.UnderworldCareer?.peekBoss?.();
        return boss && member(p,boss.id) ? boss.id : null;
    };
    A.case = p => {
        const target=A.dualHolder(p),s=memo(p);
        if (!target) return null;
        if (!s.dual || s.dual.targetId!==target) {
            s.dual={targetId:target,status:"hidden",witnessIds:[],informedIds:[],
                openedDay:day(),lastReportDay:0,hearingDay:0,response:null,votes:[]};
        }
        return s.dual;
    };
    const actKnown = (x,y) => {
        const link=setup.NPC.getLink(x,y.id) || setup.NPC.getLink(y,x.id);
        return Boolean(link && ((Number(link.trust)||0)>=12 ||
            (link.roles||[]).some(r=>["friend","bestFriend","workmate","coworker","spouse","partner","sibling"].includes(r))));
    };
    const networkWitness = (p,dual) => {
        const society=setup.UnderworldSociety;
        if (!society?.staff) return null;
        const gang=society.state().gang || {};
        const citizens=society.staff().filter(eligible).filter(x=>!dual.witnessIds.includes(x.id));
        for (const resident of citizens) {
            const loyalty=Number(gang[resident.id]?.loyalty??65);
            const honesty=Number(resident.personality?.honesty??50);
            // A real network member chooses to talk only if disaffected or
            // strongly principled. The Council does not magically know them.
            if (!(loyalty<=48 || (honesty>=80 && loyalty<68))) continue;
            const listener=p.councilIds.map(person).filter(eligible).find(c=>actKnown(c,resident));
            if (listener) return {witnessId:resident.id,councillorId:listener.id};
        }
        return null;
    };
    A.receiveTestimony = (p,witnessId,councillorId) => {
        const d=A.case(p),witness=person(witnessId),councillor=person(councillorId);
        if (!d || !eligible(witness) || !member(p,councillorId)
            || !actKnown(witness,councillor) || d.witnessIds.includes(witnessId)
            || !["hidden","suspected"].includes(d.status)) return false;
        if (!setup.UnderworldSociety?.staff?.().some(x=>x.id===witnessId)) return false;
        d.witnessIds.push(witnessId);
        if (!d.informedIds.includes(councillorId)) d.informedIds.push(councillorId);
        d.lastReportDay=day();d.status="suspected";
        emit(`council101:tip:${d.targetId}:${day()}:${witnessId}`,"secretTestimony",
            [witnessId,councillorId],[`npc:${councillorId}`,`npc:${witnessId}`],
            {targetId:d.targetId,witnessId,councillorId});
        if (d.witnessIds.length>=2 && d.informedIds.length>=2) A.beginHearing(p,d,"corroborated");
        return true;
    };
    A.beginHearing = (p,d,reason) => {
        if (!d || !["suspected","hidden"].includes(d.status)) return false;
        d.status="hearing";d.hearingDay=day()+3;d.reason=reason;
        // The filed testimonies are now communicated to the existing Council,
        // not an unobserved direct revelation to the player.
        d.informedIds=p.councilIds.filter(id=>eligible(person(id)));
        emit(`council101:hearing:${d.targetId}:${day()}`,"conflictOfInterestHearing",
            d.informedIds.slice(),d.targetId==="player"?["player"]:[],
            {targetId:d.targetId,reason,hearingDay:d.hearingDay});
        return true;
    };
    A.canDeclare = () => {
        const p=C.ensurePolitics(),d=A.case(p);
        return Boolean(d && d.targetId==="player" && ["hidden","suspected"].includes(d.status) && inHall());
    };
    A.declare = () => {
        if (!A.canDeclare()) return false;
        const p=C.ensurePolitics(),d=A.case(p);
        d.witnessIds.push("player");
        A.beginHearing(p,d,"signedDeclaration");
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    A.canRespond = () => {
        const p=C.ensurePolitics(),d=A.case(p);
        return Boolean(d && d.targetId==="player" && d.status==="hearing"
            && !d.response && inHall() && day()<=d.hearingDay);
    };
    A.respond = choice => {
        if (!A.canRespond() || !["defend","acknowledge"].includes(choice)) return false;
        const p=C.ensurePolitics(),d=A.case(p);d.response=choice;
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    A.resolveHearing = p => {
        const d=memo(p).dual;
        if (!d || d.status!=="hearing" || day()<d.hearingDay) return false;
        const credible=d.reason==="signedDeclaration" ||
            (d.witnessIds.length>=2 && d.informedIds.length>=2);
        if (!credible) { d.status="dismissed";return false; }
        const bossService=d.targetId==="player"?0:
            (setup.CouncilConcordance?.publicServiceByBoss?.(p,d.targetId)?8:0);
        d.votes=p.councilIds.map(id=>{
            const council=person(id),honesty=Number(council?.personality?.honesty??50);
            const empathy=Number(council?.personality?.empathy??50);
            const relation=d.targetId==="player"?Number(council?.playerRelation?.trust??0):0;
            const evidence=d.reason==="signedDeclaration"?4:1;
            const remove=Boolean(eligible(council) && id!==d.targetId &&
                honesty*0.55 + Number(council.personality?.discipline??50)*0.23
                -empathy*0.11 -relation*0.14 +evidence*2 -bossService
                -(d.response==="defend"?7:0) >=46);
            return {voterId:id,remove};
        });
        d.removed=d.votes.filter(x=>x.remove).length>=4;
        d.status="resolved";d.resolvedDay=day();
        const target=d.targetId;
        if (d.removed) {
            if (target==="player") {
                p.playerCouncilSeat=null;
                if (p.chairId==="player") p.chairId=null;
                const lead=setup.CouncilLeadership?.state?.(p);
                if (lead) { lead.coalitions=[];lead.vote=null; }
            } else {
                p.councilIds=p.councilIds.filter(id=>id!==target);
                const former=person(target);
                if (former && former.councilRole==="councillor") delete former.councilRole;
                if (p.chairId===target) p.chairId=null;
                p.accountability097=p.accountability097||{};
                p.accountability097.recusals=p.accountability097.recusals||{};
                p.accountability097.recusals[target]=day()+45;
            }
            setup.CouncilSuccession?.reconcile?.(p);
        }
        // On public confirmation only, existing gang members react according
        // to their individual caution/ambition. Never generate a new member.
        if (target==="player") {
            const society=setup.UnderworldSociety;
            if (society?.staff) {
                const gang=society.state().gang;
                for (const x of society.staff()) if (gang[x.id]) {
                    const delta=Number(x.personality?.ambition??50)>=65?3:-5;
                    gang[x.id].loyalty=Math.max(0,Math.min(100,Number(gang[x.id].loyalty)+delta));
                }
            }
        }
        memo(p).dualHistory.push({targetId:target,day:day(),removed:d.removed,votes:d.votes.slice()});
        memo(p).dualHistory=memo(p).dualHistory.slice(-8);
        emit(`council101:hearing-result:${target}:${day()}`,"conflictOfInterestDecision",
            d.votes.map(x=>x.voterId),target==="player"?["player"]:[],
            {targetId:target,removed:d.removed,votes:d.votes.slice()});
        return true;
    };
    // A councillor may choose to replace a named ADULT on a posted List.
    // There is no automatic abduction of officials, no quota revision and
    // no substitution for a named child or adolescent.
    const B = () => setup.BurnerPopulation;
    const personalTie = (c,nominee) => {
        const link=setup.NPC.getLink(c,nominee.id) || setup.NPC.getLink(nominee,c.id);
        return Boolean(link && ((link.roles||[]).some(r=>
            ["parent","child","sibling","spouse","partner","guardian","ward"].includes(r))
            || (Number(link.trust??0)>=35 && (link.roles||[]).some(r=>
                ["friend","bestFriend","workmate","coworker"].includes(r)))));
    };
    A.sacrificeOptions = (p,plan) => {
        if (!plan || plan.delivered || !plan.published || day()>=Number(plan.dueDay)
            || !Array.isArray(plan.ids) || (plan.voluntarySwaps||[]).length) return [];
        const options=[];
        for (const id of p.councilIds) {
            const founder=person(id);
            if (!eligible(founder) || !member(p,id) || founder.state?.expeditionAwayId) continue;
            const empathy=Number(founder.personality?.empathy??50);
            const courage=Number(founder.personality?.courage??50);
            if (empathy<68 || courage<70 || empathy*0.55+courage*0.45<74) continue;
            for (const nomineeId of plan.ids) {
                const nominee=person(nomineeId),category=plan.categories?.[nomineeId];
                if (!nominee || !eligible(nominee) || !["youngWomen","youngMen","olderAdults","adultWorkers"].includes(category)) continue;
                if (B().matchesDemand(founder,category) && personalTie(founder,nominee))
                    options.push({councillorId:id,nomineeId,category,priority:empathy+courage});
            }
        }
        return options.sort((a,b)=>b.priority-a.priority||a.councillorId.localeCompare(b.councillorId)
            ||a.nomineeId.localeCompare(b.nomineeId));
    };
    A.offerSacrifice = (p,plan,option) => {
        if (!option || !plan || !A.sacrificeOptions(p,plan).some(o=>
            o.councillorId===option.councillorId && o.nomineeId===option.nomineeId)) return false;
        const former=person(option.nomineeId),councillor=person(option.councillorId);
        if (!eligible(former) || !eligible(councillor)) return false;
        const before=plan.ids.slice(),index=plan.ids.indexOf(former.id);
        if (index<0) return false;
        const record={day:day(),dueDay:Number(plan.dueDay),councillorId:councillor.id,
            replacedId:former.id,category:option.category,status:"promised"};
        plan.voluntarySwaps=Array.isArray(plan.voluntarySwaps)?plan.voluntarySwaps:[];
        plan.voluntarySwaps.push(record);
        plan.ids[index]=councillor.id;
        plan.categories=plan.categories||{};
        delete plan.categories[former.id];plan.categories[councillor.id]=option.category;
        // If the initial nominee was attached to a convoy, free their slot.
        if (former.state?.burnerConvoyDueDay===Number(plan.dueDay)) {
            delete former.state.expeditionAwayId;
            delete former.state.burnerConvoyDueDay;
            former.state.activity="idle";
        }
        B().publishAmendment(plan,"voluntaryCouncilSubstitution101",before);
        const s=memo(p);
        s.volunteers.push(record);s.volunteers=s.volunteers.slice(-12);
        emit(`council101:sacrifice:${plan.dueDay}:${councillor.id}`,"councillorVolunteered",
            [councillor.id,former.id],p.councilIds.map(id=>`npc:${id}`),
            {dueDay:plan.dueDay,councillorId:councillor.id,replacedId:former.id,category:option.category});
        return true;
    };
    A.settleSacrifices = p => {
        const s=memo(p);
        for (const record of s.volunteers) {
            if (record.status!=="promised" || day()<record.dueDay) continue;
            const plan=B().state().plans[String(record.dueDay)];
            if (!plan?.delivered) continue;
            const councillor=person(record.councillorId);
            record.status=(plan.deliveredIds||[]).includes(record.councillorId)
                && councillor?.disappearance?.by==="burners" ? "taken" : "cancelled";
            record.resolvedDay=day();
            if (record.status==="taken") {
                // A councillor's actual departure naturally opens a seat via
                // the existing succession machinery on the next reconciliation.
                emit(`council101:departure:${record.dueDay}:${record.councillorId}`,
                    "voluntaryDepartureCompleted",[record.councillorId,record.replacedId],[],
                    {dueDay:record.dueDay,formerCouncillorId:record.councillorId,
                        rescuedResidentId:record.replacedId});
                setup.CouncilSuccession?.reconcile?.(p);
            }
        }
    };
    A.daily = () => {
        if (!setup.WorldState.hasSeenMap()) return;
        const p=C.ensurePolitics(),s=memo(p);
        if (s.lastScanDay!==day()) {
            s.lastScanDay=day();
            const d=A.case(p);
            if (d && ["hidden","suspected"].includes(d.status) && day()-Number(d.lastReportDay||0)>=7) {
                const lead=networkWitness(p,d);
                if (lead) A.receiveTestimony(p,lead.witnessId,lead.councillorId);
            }
            if (d?.status==="hearing" && day()>=d.hearingDay) A.resolveHearing(p);
        }
        if (s.lastVolunteerDay!==day()) {
            s.lastVolunteerDay=day();
            const plan=B()?.currentPlan?.();
            if (plan && day()<Number(plan.dueDay)) {
                const option=A.sacrificeOptions(p,plan)[0];
                if (option) A.offerSacrifice(p,plan,option);
            }
        }
        A.settleSacrifices(p);
    };
    const line=(content,key,vars={})=>{
        const para=document.createElement("p");para.textContent=setup.t(key,vars);
        content.appendChild(para);return para;
    };
    const add=(content,key,action)=>C.addButton(content,setup.t(key),()=>{
        setup.GameModal.close({silent:true});action();C.openPoliticsBoard();});
    A.render = (content,p) => {
        const s=memo(p);
        const founders=(p.founderIds||[]).map(id=>({id,person:person(id),record:
            setup.CouncilConcordance?.ensureFounders?.(p)?.[id]}))
            .filter(x=>x.record && x.person);
        if (founders.length) {
            const section=document.createElement("details");
            const title=document.createElement("summary");title.textContent=setup.t("council.legacy101.founders");
            section.appendChild(title);
            for (const f of founders) {
                const progress=s.stories[f.id]?.chapter||0;
                line(section,"council.legacy101.founderStatus",{name:name(f.person),chapter:progress});
                // Multiple founders can share a role; their histories are
                // still individual accounts, not a single replayed memoir.
                const sameRole=founders.filter(x=>x.record.role===f.record.role)
                    .sort((a,b)=>String(a.id).localeCompare(String(b.id)));
                const alternate=f.record.role==="care" && sameRole.length>1
                    && sameRole.findIndex(x=>x.id===f.id)%2===1 ? "careB" : f.record.role;
                for (let chapter=0;chapter<progress;chapter+=1)
                    line(section,`council.legacy101.${alternate}.${chapter}`,
                        {genders:{speaker:f.person.sex}});
                if (A.canHear(f.id)) C.addButton(section,setup.t("council.legacy101.ask",{name:name(f.person)}),()=>{
                    setup.GameModal.close({silent:true});A.hear(f.id);C.openPoliticsBoard();});
            }
            content.appendChild(section);
        }
        const d=A.case(p);
        if (d?.targetId==="player") {
            if (d.status==="hidden" || d.status==="suspected") {
                if (A.canDeclare()) add(content,"council.legacy101.declare",A.declare);
            } else if (d.status==="hearing") {
                line(content,"council.legacy101.hearing",{date:setup.GameCalendar.formatDate(d.hearingDay)});
                if (A.canRespond()) {
                    add(content,"council.legacy101.defend",()=>A.respond("defend"));
                    add(content,"council.legacy101.acknowledge",()=>A.respond("acknowledge"));
                }
            } else if (d.status==="resolved") {
                line(content,d.removed?"council.legacy101.removed":"council.legacy101.retained");
            }
        } else if (d && ["hearing","resolved"].includes(d.status)) {
            // The existence of a scandal may be public, but not the clandestine
            // identity until actually learned by the player.
            line(content,"council.legacy101.outsideScandal");
        }
        const plan=B()?.state?.().plans;
        const latest=s.volunteers.slice(-1)[0];
        if (latest && plan && B().state().readDays[String(latest.dueDay)]) {
            const councillor=person(latest.councillorId),replaced=person(latest.replacedId);
            if (councillor && replaced) line(content,`council.legacy101.volunteer.${latest.status}`,
                {name:name(councillor),other:name(replaced)});
        }
    };
    if (setup.WorldTimeHooks?.register)
        setup.WorldTimeHooks.register("councilLegacies101",()=>setup.CouncilDaily.once("councilLegacies101",A.daily),-5);
})();
