"use strict";
/* v0.2.098 — a political memory for the existing seven seats.
 * Only actual councillors sponsor motions; only actual ballots create ties.
 * NPC campaigns are written initiatives from real candidates, never phantom
 * meetings, new electors, money, Council seats or information for the player. */
setup.CouncilAutonomy = setup.CouncilAutonomy || {};
(() => {
    const A = setup.CouncilAutonomy;
    const C = setup.CouncilHouse;
    const day = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
    const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));
    const current = (id, politics) => id && politics.councilIds.includes(id)
        && C.isCouncilEligible(setup.NPC.personById(id));
    const pairKey = (one, two) => [String(one), String(two)].sort().join("|");
    const politicalAxis = kind => ({water:"resources", food:"resources", housing:"resources", labor:"labor"})[kind] || null;
    const councillors = politics => (politics.councilIds || []).map(id => setup.NPC.personById(id))
        .filter(C.isCouncilEligible);
    A.state = politics => {
        if (!politics.autonomy098 || typeof politics.autonomy098 !== "object") {
            politics.autonomy098 = {lastDay:0, lastVoteId:null, ties:{}, pacts:[],
                records:[], lastPactDay:0};
        }
        const state = politics.autonomy098;
        if (!state.ties || typeof state.ties !== "object") state.ties = {};
        if (!Array.isArray(state.pacts)) state.pacts = [];
        if (!Array.isArray(state.records)) state.records = [];
        return state;
    };
    A.recentCrisis = politics => {
        const cases = politics.civicAffairs093?.cases || [];
        return cases.filter(entry => entry && ["open", "petition", "blocked", "declined"].includes(entry.status)
            && day() - Number(entry.closedDay || entry.day || 0) <= 21
            && ["water", "food", "housing", "labor"].includes(entry.kind)
            && (entry.affectedIds || []).filter(id => C.isCouncilEligible(setup.NPC.personById(id))).length >= 2)
            .sort((a,b) => Number(b.day) - Number(a.day))[0] || null;
    };
    A.initiative = (politics, week) => {
        const members = councillors(politics);
        if (!members.length) return null;
        const crisis = A.recentCrisis(politics);
        const crisisAxis = crisis && politicalAxis(crisis.kind);
        const urgent = crisisAxis && Number(politics.laws[crisisAxis] || 0) < 1;
        const axes = Object.keys(C.POLICY_AXES);
        const axis = urgent ? crisisAxis : axes[Math.abs(setup.Utils.stringHash(`council098:axis:${week}`)) % axes.length];
        const scored = members.map(member => {
            const p = member.personality || {};
            const preference = C.politicalPreference(member, axis);
            const service = Number(member.councilServiceContribution) || 0;
            const issue = urgent ? (Number(p.empathy ?? 50) - 50) * 0.20 : Math.abs(preference) * 12;
            const personal = ((Math.abs(setup.Utils.stringHash(`council098:${week}:${member.id}`)) % 13) - 6);
            return {member, score:issue + service * 0.05 + personal};
        }).sort((a,b) => b.score-a.score || String(a.member.id).localeCompare(String(b.member.id)));
        const sponsor = scored[0].member;
        const base = Number(politics.laws[axis]) || 0;
        const preference = C.politicalPreference(sponsor, axis);
        const target = urgent ? 1 : base === 0 ? (preference >= 0 ? 1 : -1) : 0;
        return {sponsorId:sponsor.id, axis, target,
            crisisId:urgent ? crisis.id : null,
            motive:urgent ? "documentedCrisis" : "personalPosition"};
    };
    A.decorateProposal = (politics, proposal) => {
        if (!proposal || proposal.playerProposed || !councillors(politics).length) return proposal;
        const initiative = A.initiative(politics, proposal.week);
        if (!initiative) return proposal;
        proposal.axis = initiative.axis;
        proposal.from = Number(politics.laws[initiative.axis]) || 0;
        proposal.target = initiative.target;
        proposal.id = `proposal-${proposal.week}-${initiative.axis}-${initiative.target}`;
        proposal.publicBase = C.publicBaseline(initiative.axis, proposal.from, initiative.target);
        proposal.sponsorId098 = initiative.sponsorId;
        proposal.crisisId098 = initiative.crisisId;
        proposal.motive098 = initiative.motive;
        return proposal;
    };
    A.voteModifier = (member, proposal, politics) => {
        const sponsorId = proposal?.sponsorId098;
        if (!sponsorId || sponsorId === member?.id || !current(sponsorId, politics)) return 0;
        const state = A.state(politics);
        const tie = state.ties[pairKey(member.id, sponsorId)];
        const pact = state.pacts.find(entry => entry.axis === proposal.axis
            && entry.untilDay >= day() && entry.memberIds.includes(member.id)
            && entry.memberIds.includes(sponsorId));
        return clamp(Number(tie?.alignment || 0) + (pact ? 2 : 0), -7, 7);
    };
    A.afterVote = (politics, proposal) => {
        if (!proposal || proposal.status !== "resolved") return false;
        const state = A.state(politics);
        if (state.lastVoteId === proposal.id) return false;
        state.lastVoteId = proposal.id;
        const ballots = (proposal.votes || []).filter(v => current(v.personId, politics));
        for (let i=0; i<ballots.length; i++) for (let j=i+1; j<ballots.length; j++) {
            const a=ballots[i],b=ballots[j],key=pairKey(a.personId,b.personId);
            const link=state.ties[key] || {memberIds:[a.personId,b.personId].sort(),alignment:0,
                agreements:0,disagreements:0,lastDay:0,axis:null};
            const aligned=a.yes===b.yes;
            link.alignment=clamp(Number(link.alignment) + (aligned ? 1 : -2), -8, 8);
            if (aligned) link.agreements=Math.min(999,Number(link.agreements||0)+1);
            else link.disagreements=Math.min(999,Number(link.disagreements||0)+1);
            link.lastDay=day();link.axis=proposal.axis;
            state.ties[key]=link;
        }
        state.records.push({day:day(),proposalId:proposal.id,axis:proposal.axis,
            sponsorId:current(proposal.sponsorId098,politics) ? proposal.sponsorId098 : null,
            result:proposal.result,crisisId:proposal.crisisId098 || null});
        state.records=state.records.slice(-16);
        if (setup.CouncilPolitics?.onVote) setup.CouncilPolitics.onVote(politics,proposal);
        A.formPact(politics,proposal);
        const older=Object.keys(state.ties).filter(key => {
            const tie=state.ties[key];
            return day()-Number(tie.lastDay) > 365
                && !tie.memberIds.some(id => current(id,politics));
        });
        for (const key of older) delete state.ties[key];
        return true;
    };
    A.formPact = (politics, proposal) => {
        const state=A.state(politics);
        state.pacts=state.pacts.filter(entry => entry.untilDay>=day()
            && entry.memberIds.every(id => current(id,politics))).slice(-8);
        if (day()-Number(state.lastPactDay || 0)<14 || !proposal.sponsorId098) return false;
        const sponsor=setup.NPC.personById(proposal.sponsorId098);
        if (!C.isCouncilEligible(sponsor)) return false;
        const ballot=(proposal.votes || []).find(v=>v.personId===sponsor.id);
        if (!ballot) return false;
        const candidates=(proposal.votes || []).filter(v=>v.personId!==sponsor.id
            && current(v.personId,politics) && v.yes===ballot.yes)
            .map(v=>({person:setup.NPC.personById(v.personId),
                link:state.ties[pairKey(v.personId,sponsor.id)]}))
            .filter(v=>v.link && v.link.agreements>=2 && v.link.alignment>=2
                && !setup.CouncilPolitics?.cooldown?.(politics,sponsor.id,v.person.id,proposal.axis)
                && !state.pacts.some(entry=>entry.memberIds.includes(v.person.id)
                    && entry.memberIds.includes(sponsor.id) && entry.axis===proposal.axis))
            .sort((a,b)=>b.link.alignment-a.link.alignment||String(a.person.id).localeCompare(String(b.person.id)));
        const partner=candidates[0]?.person;
        if (!partner) return false;
        const pact={memberIds:[sponsor.id,partner.id].sort(),axis:proposal.axis,
            fromProposalId:proposal.id,sinceDay:day(),untilDay:day()+28};
        state.pacts.push(pact);state.pacts=state.pacts.slice(-8);
        state.lastPactDay=day();
        if (setup.EventLedger?.emit) setup.EventLedger.emit({
            id:`council098:accord:${proposal.id}:${partner.id}`,
            source:"councilAutonomy098",family:"councilCivic",type:"publicPoliticalAccord",
            actorIds:[sponsor.id,partner.id],knownTo:[],
            truth:{axis:proposal.axis,proposalId:proposal.id,untilDay:pact.untilDay}
        });
        return true;
    };
    A.canvass = politics => {
        const vacancy=politics.vacancy094;
        if (!vacancy || vacancy.status!=="open" || day()>=vacancy.decisionDay
            || Number(vacancy.lastCanvassDay098)===day()) return false;
        vacancy.lastCanvassDay098=day();
        const candidates=(vacancy.candidateIds || []).map(id=>setup.NPC.personById(id))
            .filter(person=>C.isCouncilEligible(person)&&!politics.councilIds.includes(person.id));
        const voters=councillors(politics);
        if (!candidates.length || !voters.length) return false;
        const index=(day()-Number(vacancy.day||day()))%candidates.length;
        const candidate=candidates[index];
        const axis=Object.keys(C.POLICY_AXES).sort((a,b)=>
            Math.abs(C.politicalPreference(candidate,b))-Math.abs(C.politicalPreference(candidate,a)))[0];
        const recipients=voters.filter(member=>!(vacancy.canvass098 || []).some(c=>
            c.candidateId===candidate.id && c.recipientId===member.id))
            .sort((a,b)=>Math.abs(C.politicalPreference(a,axis)-C.politicalPreference(candidate,axis))
                -Math.abs(C.politicalPreference(b,axis)-C.politicalPreference(candidate,axis))
                ||String(a.id).localeCompare(String(b.id)));
        const recipient=recipients[0];
        if (!recipient) return false;
        vacancy.canvass098=vacancy.canvass098||[];
        // A written declaration can reach an adviser without moving either NPC.
        vacancy.canvass098.push({day:day(),candidateId:candidate.id,
            recipientId:recipient.id,axis,kind:"writtenDeclaration"});
        vacancy.canvass098=vacancy.canvass098.slice(-12);
        if (setup.EventLedger?.emit) setup.EventLedger.emit({
            id:`${vacancy.id}:declaration098:${candidate.id}:${recipient.id}`,
            source:"councilAutonomy098",family:"councilCivic",type:"politicalCandidacyDeclaration",
            actorIds:[candidate.id,recipient.id],knownTo:[candidate.id,recipient.id],
            truth:{vacancyId:vacancy.id,axis,kind:"writtenDeclaration"}
        });
        return true;
    };
    A.candidateModifier = (voter, candidate, vacancy) => {
        if (!voter || !candidate || !vacancy) return 0;
        const letter=(vacancy.canvass098 || []).find(c=>c.candidateId===candidate.id
            && c.recipientId===voter.id);
        if (!letter) return 0;
        const distance=Math.abs(C.politicalPreference(candidate,letter.axis)
            -C.politicalPreference(voter,letter.axis));
        return distance<=0.5?6:distance<=1.1?2:-3;
    };
    A.onTimeStep = () => {
        if (!setup.WorldState.hasSeenMap()) return;
        const politics=C.ensurePolitics(),state=A.state(politics);
        if (state.lastDay===day()) return;
        state.lastDay=day();
        state.pacts=state.pacts.filter(p=>p.untilDay>=day()
            &&p.memberIds.every(id=>current(id,politics))).slice(-8);
        A.canvass(politics);
    };
    A.render = (content, politics, proposal) => {
        const state=A.state(politics);
        const details=document.createElement("details"),summary=document.createElement("summary");
        summary.textContent=setup.t("council.autonomy098.title");details.appendChild(summary);
        const sponsor=proposal?.sponsorId098 && setup.NPC.personById(proposal.sponsorId098);
        if (sponsor && current(sponsor.id,politics)) {
            const line=document.createElement("p");
            line.textContent=setup.t(proposal.crisisId098 ? "council.autonomy098.crisis" : "council.autonomy098.sponsor",{
                name:setup.NPC.revealPublicName(sponsor),
                axis:setup.t("council.politics.axis."+proposal.axis)});
            details.appendChild(line);
        }
        const pactTitle=document.createElement("p");
        pactTitle.textContent=setup.t("council.autonomy098.pacts",{count:state.pacts.length});
        details.appendChild(pactTitle);
        for (const pact of state.pacts.filter(x=>x.untilDay>=day()).slice(-4)) {
            const people=pact.memberIds.map(id=>setup.NPC.personById(id)).filter(C.isCouncilEligible);
            if (people.length!==2) continue;
            const row=document.createElement("p");
            row.textContent=setup.t("council.autonomy098.pact",{
                first:setup.NPC.revealPublicName(people[0]),second:setup.NPC.revealPublicName(people[1]),
                axis:setup.t("council.politics.axis."+pact.axis),until:pact.untilDay});
            details.appendChild(row);
        }
        if (politics.vacancy094?.status==="open") {
            const statements=(politics.vacancy094.canvass098 || []).slice(-3);
            for (const statement of statements) {
                const candidate=setup.NPC.personById(statement.candidateId);
                if (!C.isCouncilEligible(candidate)) continue;
                const row=document.createElement("p");
                row.textContent=setup.t("council.autonomy098.declaration",{
                    name:setup.NPC.revealPublicName(candidate),
                    axis:setup.t("council.politics.axis."+statement.axis)});
                details.appendChild(row);
            }
        }
        content.appendChild(details);
    };
    if (setup.WorldTimeHooks?.register)
        setup.WorldTimeHooks.register("councilAutonomy098",()=>setup.CouncilDaily.once("councilAutonomy098",A.onTimeStep),-4);
})();
