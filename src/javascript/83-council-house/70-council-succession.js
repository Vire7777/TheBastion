"use strict";
/* v0.2.094 — the existing seven-seat Council, not a parallel institution.
 * A single seat can remain empty for deliberation. A player seat replaces
 * exactly ONE NPC seat, without inventing an NPC for the player. */
setup.CouncilSuccession = setup.CouncilSuccession || {};
(() => {
    const A=setup.CouncilSuccession,C=setup.CouncilHouse;
    A.day=()=>Math.max(1,Number(setup.WorldState.currentDay())||1);
    A.isEligible=p=>C.isCouncilEligible(p);
    A.isIndependentSuccessor=p=>C.isIndependentCandidate127(p,{founding:false});
    A.seats=p=>p.councilIds.length+(p.playerCouncilSeat?1:0);
    A.candidates=function(p){
        const current=new Set(p.councilIds);
        // The boss remains excluded from FOUNDING the Council, but can seek a
        // later vacancy after genuine public service and personal recognition.
        const boss=setup.UnderworldCareer?.peekBoss?.();
        const viable=setup.NPC.ensurePopulation().filter(x=>A.isIndependentSuccessor(x)&&!current.has(x.id)
                &&(!boss||x.id!==boss.id)
                &&Number(p.accountability097?.recusals?.[x.id]||0)<A.day())
            .sort((a,b)=>C.foundingMerit(b)-C.foundingMerit(a)||String(a.id).localeCompare(String(b.id)));
        const special=boss&&setup.CouncilConcordance?.bossWillStand?.(p,boss)?boss:null;
        return viable.slice(0,special?2:3).concat(special?[special]:[]);
    };
    A.reconcile=function(p){
        const original=Array.isArray(p.councilIds)?p.councilIds.slice():[];
        if(!original.length&&!p.playerCouncilSeat&&!p.vacancy094){
            C.fillCouncilVacancies(p,"founding");return p;
        }
        const good=[...new Set(original)].filter(id=>A.isEligible(setup.NPC.personById(id)));
        if(good.length!==original.length){
            p.councilIds=good;
            for(const id of original.filter(id=>!good.includes(id))){
                const former=setup.NPC.personById(id);if(former&&former.councilRole==="councillor")delete former.councilRole;
            }
        }
        C.reconcileCouncilOrigins(p);
        if(A.seats(p)>=C.COUNCIL_SIZE)return p;
        if(!p.vacancy094 || p.vacancy094.status==="filled"){
            const candidates=A.candidates(p);
            p.vacancy094={id:`council-vacancy094:${A.day()}:${p.councilSeatHistory?.length||0}`,
                day:A.day(),decisionDay:A.day()+7,status:"open",candidateIds:candidates.map(x=>x.id),
                candidatePlayer:false,votes:[],winnerId:null};
            if(setup.EventLedger?.emit)setup.EventLedger.emit({id:p.vacancy094.id,
                source:"councilSuccession094",family:"councilCivic",type:"seatVacancy",
                actorIds:good.slice(),knownTo:[],truth:{day:A.day(),vacancies:C.COUNCIL_SIZE-A.seats(p)}});
            C.publicNotice103?.(p.vacancy094.id, "vacancy", null, 8, p.vacancy094.decisionDay);
        }
        if(p.vacancy094&&p.vacancy094.status==="open"&&A.day()>=p.vacancy094.decisionDay)
            A.resolve(p);
        return p;
    };
    A.canStand=()=>{
        const p=C.ensurePolitics(),v=p.vacancy094,c=setup.CouncilCivic.state();
        return Boolean(v&&v.status==="open"&&!p.playerCouncilSeat&&!v.candidatePlayer
            && c.joinedDay&&c.actions.length>=3&&(c.sponsorId||setup.CouncilCrisis.supporters().length>=2)
            && setup.CouncilCivic.inHall()&&setup.CouncilCivic.inHours()
            && A.day()<v.decisionDay);
    };
    A.stand=function(){
        if(!A.canStand())return false;
        const p=C.ensurePolitics(),v=p.vacancy094;
        v.candidatePlayer=true;v.playerNominatedDay=A.day();
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    A.playerScore=function(member, politics){
        const civic=politics.civic||{actions:[]};
        // Councillors can weigh signed, registered supporters and testimony
        // actually sent to them; they do not read private civic actions.
        const evidence=setup.CouncilConcordance?.playerEvidenceScore?.(member,politics)||0;
        const r=member.playerRelation||{};
        // Real sponsorship and trust can win a contested vacancy without
        // demanding near-perfect relations with all six voting councillors.
        return 37+evidence
            +(civic.sponsorId===member.id?18:0)
            +(Number(r.trust)||0)*0.22+(Number(r.respect)||0)*0.18
            +(setup.CouncilCampaign?.modifier?.(member,politics.vacancy094)||0);
    };
    A.resolve=function(p){
        const v=p.vacancy094;
        if(!v||v.status!=="open"||A.day()<v.decisionDay)return false;
        const boss = setup.UnderworldCareer?.peekBoss?.();
        const bossAllowed = boss && setup.CouncilConcordance?.bossWillStand?.(p,boss);
        const persons=v.candidateIds.map(id=>setup.NPC.personById(id))
            .filter(x=>A.isIndependentSuccessor(x) || (bossAllowed && x?.id===boss.id && A.isEligible(x)))
            .filter(x=>!p.councilIds.includes(x.id));
        // Never fill with a fabricated person if no candidate survives.
        if(!persons.length&&!v.candidatePlayer){v.decisionDay=A.day()+3;v.candidateIds=A.candidates(p).map(x=>x.id);return false;}
        const ballots=[];
        for(const member of p.councilIds.map(id=>setup.NPC.personById(id)).filter(A.isEligible)){
            const offers=persons.map(x=>({id:x.id,score:C.foundingMerit(x)+
                (Number(member.personality?.empathy||50)-50)*0.06+
                (Number(x.workLocation)===Number(member.workLocation)?8:0)+
                (setup.CouncilAutonomy?.candidateModifier?.(member,x,v)||0)+
                (setup.CouncilPolitics?.candidateModifier?.(member,x,v)||0)+
                (setup.CouncilConcordance?.bossCandidateModifier?.(member,x,p)||0)}));
            if(v.candidatePlayer)offers.push({id:"player",score:A.playerScore(member,p)});
            offers.sort((a,b)=>b.score-a.score||String(a.id).localeCompare(String(b.id)));
            if(offers.length)ballots.push({voterId:member.id,choiceId:offers[0].id});
        }
        v.votes=ballots;
        const counts={};for(const b of ballots)counts[b.choiceId]=(counts[b.choiceId]||0)+1;
        const winner=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]||String(a).localeCompare(String(b)))[0];
        if(!winner){v.decisionDay=A.day()+3;return false;}
        if(winner==="player"){
            p.playerCouncilSeat={sinceDay:A.day(),via:"cooptation",vacancyId:v.id};
        }else{
            const selected=setup.NPC.personById(winner);
            if(!A.isEligible(selected))return false;
            p.councilIds.push(winner);p.councilOrigins= p.councilOrigins||{};
            p.councilOrigins[winner]="successor";selected.councilRole="councillor";
        }
        v.status="filled";v.winnerId=winner;v.resolvedDay=A.day();
        p.councilSeatHistory=p.councilSeatHistory||[];
        p.councilSeatHistory.push({day:A.day(),reason:"cooptation",added:[winner],removed:[],votes:ballots.slice(),vacancyId:v.id});
        p.councilSeatHistory=p.councilSeatHistory.slice(-24);
        if(setup.EventLedger?.emit)setup.EventLedger.emit({id:v.id+":appointed",
            source:"councilSuccession094",family:"councilCivic",type:"seatAppointed",
            actorIds:ballots.map(b=>b.voterId).concat(winner==="player"?[]:[winner]),
            knownTo:[],truth:{candidateId:winner,seat:v.id,votes:ballots.slice()}});
        C.publicNotice103?.(v.id + ":filled", "appointment", null, 10);
        return true;
    };
    A.render=function(content,button){
        const p=C.ensurePolitics(),v=p.vacancy094;
        const h=document.createElement("h3");h.textContent=setup.t("council.succession094.title");content.appendChild(h);
        const note=document.createElement("p");
        note.textContent=p.playerCouncilSeat?setup.t("council.succession094.member"):
            (v&&v.status==="open"?setup.t("council.succession094.vacancy",{date:setup.GameCalendar.formatDate(v.decisionDay)}):
            setup.t("council.succession094.none"));
        content.appendChild(note);
        if(v&&v.status==="open"){
            for(const id of v.candidateIds){const person=setup.NPC.personById(id);if(!A.isEligible(person))continue;
                const n=document.createElement("p");n.textContent=setup.t("council.succession094.candidate",{name:setup.NPC.revealPublicName(person)});content.appendChild(n);}
            if(v.candidatePlayer){const n=document.createElement("p");n.textContent=setup.t("council.succession094.registered");content.appendChild(n);}
            else if(A.canStand())button(content,setup.t("council.succession094.stand"),A.stand);
            else {const pNote=document.createElement("p");pNote.textContent=setup.t("council.succession094.criteria");content.appendChild(pNote);}
        }
        if(v&&v.status==="filled"){
            const text=document.createElement("p");text.textContent=setup.t("council.succession094.result",{
                name:v.winnerId==="player"?setup.t("council.succession094.you"):
                    (setup.NPC.personById(v.winnerId)?setup.NPC.revealPublicName(setup.NPC.personById(v.winnerId)):setup.t("ui.unknown"))});
            content.appendChild(text);
        }
        if(setup.CouncilCampaign?.render)setup.CouncilCampaign.render(content);
    };
    if(setup.WorldTimeHooks?.register)setup.WorldTimeHooks.register("councilSuccession094",()=>setup.CouncilDaily.once("councilSuccession094",()=>C.ensurePolitics()),-7);
})();
