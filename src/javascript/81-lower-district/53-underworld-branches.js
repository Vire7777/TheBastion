"use strict";
/* v0.2.080: TWO rival lieutenants, ONE existing criminal organisation.  The
 * gaming house, insect pit, housing racketeers and street workers retain
 * their original NPCs, treasury and hierarchy.  No phantom faction or cash. */
setup.UnderworldBranches = setup.UnderworldBranches || {};
(function (F) {
    const U=setup.UnderworldCareer,S=setup.UnderworldSociety,E=setup.UnderworldEthos;
    const integer=(x,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(x)||0)));
    const alive=p=>U.adult(p)&&!p.state?.departedFromBastion&&!p.state?.expeditionAwayId;
    const txt=(key,vars)=>setup.t("underworld080."+key,vars||{});
    F.state=function () {
        const s=setup.PlayerState.ensureObject("underworldBranches080",{
            version:1, businessId:null,streetId:null, allegiance:"none",
            support:{business:0,street:0}, tension:25, lastDecisionDay:0,
            lastPulseDay:0, lastEvent:0, succession:null, history:[]
        });
        if(!s.support||typeof s.support!=="object")s.support={business:0,street:0};
        for(const branch of ["business","street"])s.support[branch]=integer(s.support[branch],-100,100);
        if(!["none","business","street"].includes(s.allegiance))s.allegiance="none";
        if(!Array.isArray(s.history))s.history=[];
        if(s.history.length>24)s.history=s.history.slice(-24);
        s.tension=integer(s.tension,0,100);s.version=1;
        return s;
    };
    F.roles=function () {
        const s=F.state(),soc=S.state(),crew=S.staff();
        const candidate=id=>crew.find(p=>p.id===id&&alive(p))||null;
        // Existing deputy becomes the business lieutenant.  The existing
        // persistent dissenter becomes the street lieutenant.
        const business=candidate(soc.deputyId)||candidate(s.businessId)||crew.find(alive)||null;
        // An expedition is not a resignation or a death. Keep the appointed
        // lieutenant until actual loss; they simply cannot receive visitors.
        const appointed=U.person(s.streetId);
        const retained=U.adult(appointed)&&!appointed.state?.departedFromBastion?appointed:null;
        const street=retained&&retained.id!==business?.id?retained
            :candidate(soc.seedCrewId)&&soc.seedCrewId!==business?.id?candidate(soc.seedCrewId)
            :crew.find(p=>alive(p)&&p.id!==business?.id)||null;
        s.businessId=business?.id||null;s.streetId=street?.id||null;
        return {business,street,boss:U.boss()};
    };
    F.person=kind=>F.roles()[kind]||null;
    F.isMember=()=>U.isMember(U.ensure())&&E.introduced();
    F.present=function (person) {
        if(!alive(person)||!setup.NPC||!setup.NPC.presentAt)return false;
        const location=Number(setup.WorldState.locationId());
        if(Number(person.state?.currentLocation)!==location)return false;
        if(location===10 && typeof State!=="undefined" && State.passage==="BastionLowerBar"
            &&U.barOpen()&&setup.LowerDistrict?.venuePatrons)
            return setup.LowerDistrict.venuePatrons("bar",5).some(p=>p.id===person.id);
        return setup.NPC.presentAt(location).some(p=>p.id===person.id);
    };
    F.emit=function (kind,persons,details,known) {
        if(!setup.EventLedger)return null;
        const s=F.state();
        return setup.EventLedger.emit({id:"underworld080:"+(++s.lastEvent),source:"underworldBranches080",
            family:"underworldSociety",threadId:"underworld080:hierarchy",type:kind,
            actorIds:(persons||[]).filter(Boolean).map(p=>typeof p==="string"?p:p.id),
            witnessIds:[],knownTo:known?["player"]:[],truth:details||{},
            locationId:Number(setup.WorldState.locationId())||10});
    };
    F.record=function (kind,details) {
        const s=F.state();s.history.push({day:U.day(),kind,...(details||{})});
        if(s.history.length>24)s.history.shift();
    };
    F.adjust=function (kind,delta,reason) {
        if(!["business","street"].includes(kind))return false;
        const s=F.state(),roles=F.roles(),officer=roles[kind],other=roles[kind==="business"?"street":"business"];
        s.support[kind]=integer(s.support[kind]+delta,-100,100);
        if(officer&&S.state().gang[officer.id]){
            const record=S.state().gang[officer.id];
            record.loyalty=integer(record.loyalty+Math.sign(delta)*Math.min(7,Math.abs(delta)),0,100);
            record.resentment=integer(record.resentment-(delta>0?3:-4),0,100);
        }
        if(other&&S.state().gang[other.id]&&delta>=4)
            S.state().gang[other.id].resentment=integer(S.state().gang[other.id].resentment+3,0,100);
        s.tension=integer(s.tension+(delta>0?2:4),0,100);
        F.record(reason||"support",{branch:kind,change:delta});
        return true;
    };
    F.choose=function (kind) {
        const s=F.state(),career=U.ensure();
        if(!F.isMember()||!U.barOpen()&&!U.meetingAtUpper?.()||s.lastDecisionDay===U.day()
            ||!["none","business","street"].includes(kind))return false;
        const roles=F.roles();
        if(kind!=="none"&&!alive(roles[kind]))return false;
        if(s.allegiance===kind)return false;
        const previous=s.allegiance;
        s.allegiance=kind;s.lastDecisionDay=U.day();
        if(previous!=="none"&&previous!==kind)F.adjust(previous,-12,"betrayal");
        if(kind!=="none")F.adjust(kind,8,"alliance");
        if(kind==="none")s.tension=integer(s.tension-5,0,100);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        F.emit("playerAllegiance080",[roles.business,roles.street],{newSide:kind,previous},true);
        U.message("underworld080.sideChosen",{side:txt("side."+kind)},"neutral");
        return true;
    };
    // Player agency, not a timer: every leader decision is deliberate.
    F.leaderDecision=function (choice) {
        const s=F.state(),roles=F.roles();
        if(U.ensure().status!=="leader"||!U.barOpen()||s.lastDecisionDay===U.day()
            ||!["mediate","backBusiness","backStreet","confront"].includes(choice))return false;
        if(!alive(roles.business)||!alive(roles.street))return false;
        s.lastDecisionDay=U.day();
        if(choice==="mediate"){
            s.tension=integer(s.tension-14,0,100);
            for(const person of [roles.business,roles.street])if(S.state().gang[person.id]){
                S.state().gang[person.id].resentment=integer(S.state().gang[person.id].resentment-9,0,100);
            }
        }else if(choice==="confront"){
            s.tension=integer(s.tension+18,0,100);
            if(!s.succession?.disputed)s.succession={day:U.day(),disputed:true,
                businessId:roles.business.id,streetId:roles.street.id};
            else s.succession.escalations=integer((s.succession.escalations||0)+1,0,20);
        }else{
            const kind=choice==="backBusiness"?"business":"street";
            F.adjust(kind,12,"leaderFavor");s.tension=integer(s.tension+8,0,100);
            const other=roles[kind==="business"?"street":"business"];
            if(other&&S.state().gang[other.id])
                S.state().gang[other.id].resentment=integer(S.state().gang[other.id].resentment+9,0,100);
        }
        // Once the player has opened an actual succession dispute, a later
        // conscious choice can settle it. No automatic coup, fabricated office
        // change or new treasury. Both lieutenant jobs still belong to ONE gang.
        if(s.succession?.disputed && choice!=="confront"){
            s.succession.disputed=false;
            s.succession.settledDay=U.day();
            s.succession.outcome=choice==="mediate"?"truce":choice==="backBusiness"?"business":"street";
            F.emit("successionSettled080",[roles.business,roles.street],{
                outcome:s.succession.outcome,originDay:s.succession.day},true);
        }
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        F.record(choice);F.emit("leadershipIntrigue080",[roles.business,roles.street],{choice,tension:s.tension},true);
        U.message("underworld080.decision."+choice,{},choice==="confront"?"bad":"neutral");
        return true;
    };
    F.pulse=function () {
        const s=F.state();if(s.lastPulseDay>=U.day())return;
        s.lastPulseDay=U.day();
        if(!F.isMember())return;
        const roles=F.roles();if(!alive(roles.business)||!alive(roles.street))return;
        const society=S.state(),a=society.gang[roles.business.id],b=society.gang[roles.street.id];
        if(!a||!b)return;
        // Tension is a SOCIAL CONSEQUENCE, never an automatic player quest.
        const increment=(a.resentment+b.resentment>85?3:0)+(s.allegiance!=="none"?1:0);
        s.tension=integer(s.tension+increment-(increment?0:1),0,100);
        if(s.tension>=75&&U.day()%7===0){
            // Real, persistent hostility in the existing NPC social graph.
            // Neither player knowledge nor office succession is fabricated.
            if(setup.NPC.addRole){
                setup.NPC.addRole(roles.business,roles.street.id,"rival",{affinity:-2,trust:-3,secret:true});
                setup.NPC.addRole(roles.street,roles.business.id,"rival",{affinity:-2,trust:-3,secret:true});
            }
            F.record("dispute");F.emit("lieutenantDispute080",[roles.business,roles.street],{
                tension:s.tension,secret:true},false);
        }
    };
    const priorPulse=S.pulse;
    S.pulse=function (...args){const result=priorPulse.apply(this,args);F.pulse();return result;};
    F.renderMeeting=function (content) {
        if(!F.isMember())return;
        const s=F.state(),r=F.roles();
        const officeLedger=setup.UnderworldSuccession?.ensure();
        const holderName=(post,fallback)=>{
            if(!officeLedger)return U.name(fallback);
            const id=officeLedger.posts[post];
            return id==="@player"?setup.t("underworld081.player"):
                id?U.name(U.person(id)):setup.t("underworld081.vacant");
        };
        const businessName=holderName("business",r.business);
        const streetName=holderName("street",r.street);
        U.renderText(content,"underworld080.branches",{business:businessName,street:streetName});
        U.renderText(content,"underworld080.situation",{tension:s.tension,side:txt("side."+s.allegiance)});
        if(U.ensure().status==="member"&&s.lastDecisionDay!==U.day()){
            for(const kind of ["business","street","none"]){
                if(kind===s.allegiance||(kind!=="none"&&!alive(r[kind])))continue;
                U.button(content,"underworld080.pledge."+kind,()=>F.choose(kind));
            }
        }
        if(U.ensure().status==="leader"&&s.lastDecisionDay!==U.day()){
            for(const choice of ["mediate","backBusiness","backStreet","confront"])
                U.button(content,"underworld080.order."+choice,()=>F.leaderDecision(choice));
        }
        if(s.succession?.disputed)U.renderText(content,"underworld080.succession");
        else if(s.succession?.settledDay)U.renderText(content,"underworld080.successionResolved",
            {day:s.succession.settledDay,result:txt("resolution."+s.succession.outcome)});
    };
})(setup.UnderworldBranches);
