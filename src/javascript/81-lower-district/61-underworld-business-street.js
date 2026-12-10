"use strict";
/* v0.2.082 - the Lower District bar becomes a real business-branch venue;
 * warehouse fencing belongs to the street. Mycelium assignments reuse the
 * existing adult suppliers, clandestine market and real carried flasks.
 * No fictitious goods, guaranteed outcomes, automatic promotions or timers. */
setup.UnderworldBusinessStreet = setup.UnderworldBusinessStreet || {};
(function (B) {
    const U=setup.UnderworldCareer, F=setup.UnderworldBranches;
    const S=setup.UnderworldSociety, L=setup.UnderworldSuccession;
    const T=setup.UnderworldStreet, C=setup.Clandestine, D=setup.Drugs;
    const kinds=Object.freeze(["liaison","delivery","quality"]);
    const amount=x=>Math.max(0,Math.floor(Number(x)||0));
    const clamp=(x,min=0,max=100)=>Math.min(max,Math.max(min,Math.floor(Number(x)||0)));
    const t=(key,values)=>setup.t("underworld082."+key,values||{});
    const adult=p=>U.adult(p)&&!p.state?.departedFromBastion&&!p.state?.investigationMissing;
    const name=p=>p?U.name(p):setup.t("ui.unknown");
    B.KINDS=kinds;
    B.state=function () {
        const s=setup.PlayerState.ensureObject("underworld082",{
            version:1,barSales:0,barReceipts:0,lastBarEventDay:0,
            lastBarDecisionDay:0,barPolicy:"neutral",myceliumPolicy:"neutral",
            lastMyceliumDecisionDay:0,blocked:{},consigned:{},
            completed:0,history:[]
        });
        s.blocked=s.blocked&&typeof s.blocked==="object"?s.blocked:{};
        s.consigned=s.consigned&&typeof s.consigned==="object"?s.consigned:{};
        if(!Array.isArray(s.history))s.history=[];
        if(s.history.length>30)s.history=s.history.slice(-30);
        s.barSales=amount(s.barSales);s.barReceipts=amount(s.barReceipts);
        s.completed=amount(s.completed);
        s.version=1;
        return s;
    };
    B.note=function (kind,detail) {
        const s=B.state();s.history.push({day:U.day(),kind,...(detail||{})});
        if(s.history.length>30)s.history.shift();
    };
    B.officer=function (post) {const id=L.ensure().posts[post];
        return id&&id!==L.PLAYER?U.person(id):null;};
    B.barOwner=()=>setup.LowerDistrict.venueOwner("bar");
    B.barManager=()=>B.officer("bar");
    B.canManageBar=()=>F.isMember()&&U.barOpen()&&
        (L.hasPost("bar")||L.hasPost("business")||U.ensure().status==="leader");
    B.canManageMycelium=()=>F.isMember()&&U.barOpen()&&
        (L.hasPost("mycelium")||L.hasPost("street")||U.ensure().status==="leader");
    // Divide only cash genuinely paid by the player. The sale's existing debit
    // remains the only money source; no simulated NPC trade creates tokens.
    B.recordBarSale=function (price,kind) {
        const value=amount(price);if(!value)return 0;
        const s=B.state(),share=Math.min(value,Math.max(1,Math.floor(value*0.30)));
        S.state().treasury+=share;s.barSales++;s.barReceipts+=share;
        if(s.lastBarEventDay!==U.day()){
            s.lastBarEventDay=U.day();
            F.emit("businessBarRevenue082",[B.barOwner(),B.barManager()],
                {from:"actualPlayerPurchase",firstShare:share,category:kind},false);
        }
        return share;
    };
    B.manageBar=function (choice) {
        if(!B.canManageBar()||B.state().lastBarDecisionDay===U.day()
            ||!["quiet","shared"].includes(choice))return false;
        const s=B.state(),bar=C.network("lowerBar"),owner=B.barOwner();
        if(!bar)return false;
        s.lastBarDecisionDay=U.day();s.barPolicy=choice;
        if(choice==="quiet"){
            bar.heat=clamp(bar.heat-5);F.adjust("business",2,"barDiscretion082");
            F.adjust("street",-2,"barDiscretion082");
        }else{
            bar.trust=clamp(bar.trust+3,-100,100);bar.heat=clamp(bar.heat+4);
            F.adjust("business",2,"barShared082");F.adjust("street",2,"barShared082");
        }
        if(adult(owner)&&setup.SocialActions?.changeRelation)
            setup.SocialActions.changeRelation(owner,{familiarity:2,trust:choice==="quiet"?2:1});
        B.note("barPolicy",{choice,ownerId:owner?.id||null});
        F.emit("barManagement082",[owner,B.barManager()],{choice},true);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        U.message("underworld082.bar."+choice,{},"neutral");return true;
    };
    B.supplier=function (person) {
        return Boolean(adult(person)&&!person.state?.expeditionAwayId
            &&!setup.NPC?.isStandaloneResident?.(person)
            &&(C.supplierNetworks(person)||[]).includes("streetDealers"));
    };
    B.suppliers=function () {
        return (D.ensureNPCProfiles()||[]).filter(B.supplier);
    };
    B.chooseSupplier=function (kind,serial) {
        const all=B.suppliers(),here=all.filter(p=>Number(p.homeLocation)===10);
        const candidates=here.length?here:all;
        return candidates.slice().sort((a,b)=>
            Math.abs(setup.Utils.stringHash("mycelium082:"+kind+":"+serial+":"+a.id))-
            Math.abs(setup.Utils.stringHash("mycelium082:"+kind+":"+serial+":"+b.id))
            ||String(a.id).localeCompare(String(b.id)))[0]||null;
    };
    B.mission=()=>{const m=U.ensure().mission;return m?.kind==="mycelium082"?m:null;};
    B.onDuty=person=>Boolean(T.onDuty(person));
    // During an actual shift, a lieutenant must remain reachable for assigned
    // mafia work even if their personal relationship with the player is poor.
    // This bypasses ONLY a mood/relationship refusal, never sleep, illness,
    // absence, departure, danger or any ordinary civilian conversation.
    const oldAvailability=setup.Extensions.current("NPC.conversationAvailability");
    setup.Extensions.wrap("NPC.conversationAvailability", "district.lower-district.underworld-business-street", function (person) {
        const status=oldAvailability.call(this,person);
        if(status?.reasonKey==="people.unavailable.unwilling"
            &&U.ensure().status==="member"&&B.onDuty(person))
            return {available:true,reasonKey:null};
        return status;
    });
    B.startMission=function (kind,lieutenant) {
        const career=U.ensure();
        if(!kinds.includes(kind)||career.status!=="member"||career.mission
            ||!B.onDuty(lieutenant))return false;
        const target=B.chooseSupplier(kind,career.missionSerial+1);
        if(!target)return false;
        const id=++career.missionSerial;
        career.mission={id,kind:"mycelium082",drugKind:kind,targetId:target.id,
            actorId:lieutenant.id,startedDay:U.day(),lastAttemptDay:0,
            phase:"assigned",done:false,due:0,outcome:null,quality:null,fee:0};
        if(setup.NPC?.revealPublicName)setup.NPC.revealPublicName(target);
        F.emit("myceliumOrder082",[lieutenant,target],{id,kind,targetId:target.id},true);
        B.note("missionStarted",{id,kind,targetId:target.id});
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        U.message("underworld082.started",{name:name(target),task:t("mission."+kind)},"neutral");
        return true;
    };
    B.inPerson=function (person) {
        return Boolean(B.supplier(person)&&T.canTalk(person));
    };
    B.finish=function (m,person,outcome) {
        if(!m||m.done||m.targetId!==person?.id)return false;
        m.done=true;m.phase="done";m.outcome=outcome;
        B.note("missionResolved",{id:m.id,targetId:person.id,outcome});
        F.emit("myceliumResolved082",[person,U.person(m.actorId)],
            {id:m.id,kind:m.drugKind,outcome,quality:m.quality||null},true);
        U.message("underworld082.resolved",{outcome:t("outcome."+outcome)},"neutral");
        return true;
    };
    B.talk=function (person,choice) {
        const m=B.mission();
        if(!m||m.done||person?.id!==m.targetId||!B.inPerson(person))
            return {text:t("unavailable")};
        if(m.lastAttemptDay===U.day())return {text:t("daily")};
        if(m.drugKind==="delivery"){
            if(choice!=="deliver")return {text:t("unavailable")};
            const s=B.state(),lots=Array.isArray(s.consigned[person.id])?s.consigned[person.id]:[];
            if(lots.length>=6)return {text:t("stockFull")};
            if(D.inventoryDoseCount()<1)return {text:t("noDose")};
            // The only supply comes from an actual flask taken from the
            // player's inventory, with its provenance and quality preserved.
            const lot=C.removePlayerSaleDose();if(!lot)return {text:t("noDose")};
            const quality=D.SUBSTANCES.myceliumWater.qualities[lot.quality]?lot.quality:"street";
            lots.push({quality,source:lot.sourceNetwork||null,day:U.day()});
            s.consigned[person.id]=lots;
            const fee=Math.min(S.state().treasury,Math.min(6,Math.max(2,
                Math.floor(D.quality(quality).basePrice*.45))));
            if(fee){S.state().treasury-=fee;setup.Economy.credit(fee);}
            m.fee=fee;m.quality=quality;m.lastAttemptDay=U.day();
            setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
            C.discoverNetwork("streetDealers","myceliumAssignment082",person);
            if(setup.SocialActions?.changeRelation)
                setup.SocialActions.changeRelation(person,{familiarity:3,trust:2});
            B.finish(m,person,"delivered");
            return {text:t("delivered",{name:name(person),fee,quality:setup.t("drugs.quality."+quality)})};
        }
        if(m.drugKind==="quality"){
            if(m.phase==="assigned"){
                if(choice!=="inspect")return {text:t("unavailable")};
                m.quality=C.qualityForSupplier(person,"streetDealers");
                m.phase="decision";m.lastAttemptDay=U.day();
                setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
                C.discoverNetwork("streetDealers","myceliumInspection082",person);
                return {text:t("inspected",{quality:setup.t("drugs.quality."+m.quality)})};
            }
            if(!["block","approve"].includes(choice))return {text:t("unavailable")};
            m.lastAttemptDay=U.day();
            setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
            if(choice==="block"){
                B.state().blocked[person.id]=U.day();
                const network=C.network("streetDealers");if(network)network.heat=clamp(network.heat-4);
                if(setup.SocialActions?.changeRelation)
                    setup.SocialActions.changeRelation(person,{trust:-3,resentment:3});
            }else{
                const network=C.network("streetDealers");
                if(network)network.heat=clamp(network.heat+(m.quality==="adulterated"?9:2));
                if(setup.SocialActions?.changeRelation)
                    setup.SocialActions.changeRelation(person,{trust:2});
            }
            B.finish(m,person,choice==="block"?"blocked":"approved");
            return {text:t(choice==="block"?"blocked":"approved")};
        }
        if(m.drugKind==="liaison"){
            if(!["negotiate","warn","withdraw"].includes(choice))return {text:t("unavailable")};
            if(choice==="withdraw"){
                setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
                B.finish(m,person,"protected");return {text:t("protected")};
            }
            m.lastAttemptDay=U.day();
            const result=setup.InteractionResolution.resolve(person,{
                action:"underworldMycelium082:"+choice,context:"social",
                difficulty:choice==="warn"?9:11,
                skills:choice==="warn"?["empathy","persuasion"]:["streetwise","persuasion"],
                randomRange:9,threshold:0,slope:2
            });
            setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
            if(!result.success){
                if(setup.SocialActions?.changeRelation)
                    setup.SocialActions.changeRelation(person,{trust:-2});
                return {text:t("refused")};
            }
            C.discoverNetwork("streetDealers","myceliumLiaison082",person);
            const network=C.network("streetDealers");
            if(network){network.trust=clamp(network.trust+(choice==="negotiate"?3:1),-100,100);
                if(choice==="warn")network.heat=clamp(network.heat-3);}
            if(setup.SocialActions?.changeRelation)
                setup.SocialActions.changeRelation(person,{familiarity:3,trust:choice==="warn"?3:1});
            B.finish(m,person,choice==="warn"?"warned":"allied");
            return {text:t(choice==="warn"?"warned":"negotiated",{name:name(person)})};
        }
        return {text:t("unavailable")};
    };
    B.canReport=()=>Boolean(B.mission()&&(B.onDuty(T.officer())||
        setup.UnderworldVenues?.atAudience?.()));
    B.reportMission=function () {
        const m=B.mission(),career=U.ensure();
        if(!m||!m.done||career.status!=="member"||!B.canReport())return false;
        const officer=U.person(m.actorId),active=T.officer();
        if(!adult(officer)&&adult(active))m.actorId=active.id;
        career.jobsCompleted++;B.state().completed++;
        F.adjust("street",["delivered","allied","approved"].includes(m.outcome)?4:
            m.outcome==="blocked"||m.outcome==="warned"?2:-1,"myceliumReport082");
        if(adult(active)&&setup.SocialActions?.changeRelation)
            setup.SocialActions.changeRelation(active,{familiarity:2,trust:1});
        F.emit("myceliumReported082",[active,U.person(m.targetId)],{
            id:m.id,kind:m.drugKind,outcome:m.outcome,fee:m.fee||0},true);
        B.note("missionReported",{id:m.id,kind:m.drugKind,outcome:m.outcome});
        career.mission=null;U.syncTask();
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        U.message("underworld082.reported",{},"good");return true;
    };
    B.cancelMission=function () {
        const m=B.mission(),career=U.ensure();
        if(!m||career.status!=="member"||!B.canReport())return false;
        career.jobsFailed++;F.adjust("street",-3,"myceliumAbandoned082");
        F.emit("myceliumAbandoned082",[T.officer()],{id:m.id,kind:m.drugKind},true);
        B.note("missionAbandoned",{id:m.id,kind:m.drugKind});
        career.mission=null;
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        U.message("underworld082.abandoned",{},"neutral");return true;
    };
    B.consignedCount=(person,networkId)=>networkId==="streetDealers"&&person?.id&&
        Array.isArray(B.state().consigned[person.id])?B.state().consigned[person.id].length:0;
    B.consignedQuality=function (person,networkId) {
        if(networkId!=="streetDealers"||!person?.id)return null;
        if(C.baseAvailable(person,networkId)>0)return null;
        return B.state().consigned[person.id]?.[0]?.quality||null;
    };
    B.consumeConsigned=function (person,networkId) {
        if(networkId!=="streetDealers"||!person?.id)return null;
        const s=B.state(),lot=s.consigned[person.id]?.shift()||null;
        if(s.consigned[person.id]&&!s.consigned[person.id].length)delete s.consigned[person.id];
        if(lot)B.note("realDoseSold",{supplierId:person.id,quality:lot.quality});
        return lot;
    };
    B.dealerBlocked=(person,networkId)=>Boolean(networkId==="streetDealers"&&person?.id
        &&B.state().blocked[person.id]===U.day());
    B.manageMycelium=function (choice) {
        if(!B.canManageMycelium()||B.state().lastMyceliumDecisionDay===U.day()
            ||!["quiet","expand"].includes(choice))return false;
        const s=B.state(),network=C.network("streetDealers");if(!network)return false;
        s.lastMyceliumDecisionDay=U.day();s.myceliumPolicy=choice;
        if(choice==="quiet"){
            network.heat=clamp(network.heat-6);F.adjust("street",-1,"dealerDiscretion082");
        }else{
            network.trust=clamp(network.trust+2,-100,100);
            network.heat=clamp(network.heat+6);F.adjust("street",3,"dealerExpansion082");
        }
        B.note("networkPolicy",{choice});
        F.emit("streetDealerPolicy082",[T.officer(),B.officer("mycelium")],{choice},true);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        U.message("underworld082.network."+choice,{},"neutral");return true;
    };
    B.pulse=function () {
        const s=B.state();
        for(const [id,day] of Object.entries(s.blocked))if(day!==U.day())delete s.blocked[id];
        // Lost traders take their real unsold consignment with them: it cannot
        // become a magically transferable dose or an invisible cash reward.
        for(const id of Object.keys(s.consigned)){
            const p=U.person(id);
            if(!adult(p)){
                const lost=s.consigned[id].length;delete s.consigned[id];
                B.note("consignmentLost",{supplierId:id,lost});
                F.emit("dealerDisappeared082",[id],{lost},false);
            }
        }
    };
    B.renderBarPanel=function (content) {
        if(!F.isMember())return;
        const state=B.state(),owner=B.barOwner(),manager=B.barManager();
        const wrap=document.createElement("section");
        wrap.className="district-actions central-action-group lower-action-group";
        wrap.setAttribute("data-ui-icon", "briefcase");
        const title=document.createElement("h2");title.textContent=t("barTitle");wrap.appendChild(title);
        const intro=document.createElement("p");intro.textContent=t("barIntro",{
            owner:name(owner),manager:manager?name(manager):t("vacant"),
            receipts:state.barReceipts,posts:L.officeLabel("bar")});
        wrap.appendChild(intro);
        if(B.canManageBar()){
            const actions=document.createElement("div");actions.className="central-action-list";
            for(const choice of ["quiet","shared"])
                setup.DistrictUI.addButton(actions,t("barChoice."+choice),()=>{
                    if(B.manageBar(choice))setup.LowerDistrict.refresh();
                },{disabled:state.lastBarDecisionDay===U.day()});
            wrap.appendChild(actions);
        }
        if(B.canManageMycelium()){
            const sub=document.createElement("h3");sub.textContent=t("networkTitle");wrap.appendChild(sub);
            const status=document.createElement("p");status.textContent=t("networkStatus",{
                heat:C.network("streetDealers")?.heat||0,done:state.completed});wrap.appendChild(status);
            const actions=document.createElement("div");actions.className="central-action-list";
            for(const choice of ["quiet","expand"])
                setup.DistrictUI.addButton(actions,t("networkChoice."+choice),()=>{
                    if(B.manageMycelium(choice))setup.LowerDistrict.refresh();
                },{disabled:state.lastMyceliumDecisionDay===U.day()});
            wrap.appendChild(actions);
        }
        content.appendChild(wrap);
    };
    B.renderMeetingExtras=function (content) {
        const m=B.mission();if(!m||!F.isMember())return;
        U.renderText(content,"underworld082.current",{
            kind:t("mission."+m.drugKind),person:name(U.person(m.targetId)),
            phase:t("phase."+m.phase)});
        U.renderText(content,"underworld082.guidance");
    };
    if(setup.ConversationProviders?.register)setup.ConversationProviders.register({
        id:"underworldMycelium082",priority:57,
        actionGroups(person){
            if(!F.isMember()||!adult(person))return [];
            const career=U.ensure(),m=B.mission(),actions=[];
            if(B.onDuty(person)){
                if(career.status==="member"&&!career.mission)
                    for(const kind of kinds)actions.push({id:"mycelium082:start:"+kind,
                        labelKey:"underworld082.offer."+kind,cssClass:"is-devious"});
                if(m&&(m.actorId===person.id||!adult(U.person(m.actorId)))){
                    actions.push({id:"mycelium082:"+(m.done?"report":"cancel"),
                        labelKey:"underworld082."+(m.done?"report":"cancel"),cssClass:"is-discussion"});
                }
            }
            if(m&&!m.done&&person.id===m.targetId&&B.inPerson(person)){
                if(m.drugKind==="delivery")
                    actions.push({id:"mycelium082:deliver",labelKey:"underworld082.deliver",cssClass:"is-devious"});
                if(m.drugKind==="liaison")for(const choice of ["negotiate","warn","withdraw"])
                    actions.push({id:"mycelium082:"+choice,labelKey:"underworld082.choice."+choice,cssClass:"is-discussion"});
                if(m.drugKind==="quality"){
                    const options=m.phase==="decision"?["block","approve"]:["inspect"];
                    for(const choice of options)actions.push({id:"mycelium082:"+choice,
                        labelKey:"underworld082.choice."+choice,cssClass:"is-discussion"});
                }
            }
            return actions.length?[{headingKey:"conversation.category.discussion",actions}]:[];
        },
        resolveAction(person,id){
            if(!id.startsWith("mycelium082:"))return undefined;
            const action=id.slice("mycelium082:".length);
            if(action.startsWith("start:"))return{text:B.startMission(action.slice(6),person)
                ?t("started",{name:name(U.person(B.mission()?.targetId)),task:t("mission."+action.slice(6))})
                :t("unavailable")};
            if(action==="report")return{text:B.reportMission()?t("reported"):t("unavailable")};
            if(action==="cancel")return{text:B.cancelMission()?t("abandoned"):t("unavailable")};
            return B.talk(person,action);
        }
    });
    const oldPulse=S.pulse;
    S.pulse=function (...args){const result=oldPulse.apply(this,args);B.pulse();return result;};
    // v0.3.25: mycelium missions share the same persistent Record lifecycle.
    const beforeTaskStart325=B.startMission;
    B.startMission=function (...args){const ok=beforeTaskStart325.apply(this,args);
        if(ok)U.syncMissionTask035?.();return ok;};
    const beforeTaskFinish325=B.finish;
    B.finish=function (...args){const ok=beforeTaskFinish325.apply(this,args);
        if(ok)U.syncMissionTask035?.();return ok;};
    const beforeTaskReport325=B.reportMission;
    B.reportMission=function (...args){return U._reportMissionWithTask035
        ? U._reportMissionWithTask035(beforeTaskReport325,this,args)
        : beforeTaskReport325.apply(this,args);};
    const beforeTaskCancel325=B.cancelMission;
    B.cancelMission=function (...args){return U._cancelMissionWithTask035
        ? U._cancelMissionWithTask035(beforeTaskCancel325,this,args)
        : beforeTaskCancel325.apply(this,args);};
})(setup.UnderworldBusinessStreet);
