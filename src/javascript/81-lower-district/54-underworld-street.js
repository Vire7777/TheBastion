"use strict";
/* v0.2.080 street operations: ordered by the REAL rival lieutenant, on
 * real adults in their actual district. Orders have no timer or invisible
 * solutions. The player must find a resident and personally make choices.
 * Violence invokes the existing tactical fight; no synthetic victory. */
setup.UnderworldStreet = setup.UnderworldStreet || {};
(function (T) {
    const U=setup.UnderworldCareer,S=setup.UnderworldSociety,F=setup.UnderworldBranches;
    const types=["track","investigate","assault","racket","collect"];
    const n=x=>Math.max(0,Math.floor(Number(x)||0));
    const text=(name,values)=>setup.t("underworld080.street."+name,values||{});
    T.KINDS=Object.freeze(types.slice());
    T.mission=()=>{const m=U.ensure().mission;return m&&m.kind==="street080"?m:null;};
    T.officer=()=>F.person("street");
    // A published, physical night schedule: the street lieutenant visits the
    // same existing bar two nights out of three. Never materialize them while
    // rendering a menu, or while injured, absent or on an expedition.
    setup.NPCScheduleHooks.register("underworld.street080", 70, function () {
        const p=T.officer(),c=setup.WorldState.clock();
        if(p&&p.alive!==false&&!p.state?.departedFromBastion&&!p.state?.expeditionAwayId
            &&Number(p.state?.injury?.severity||0)<40&&Number(p.state?.illness?.severity||0)<40
            &&Number(c.hour)<6&&U.day()%3!==1){
            p.state=p.state||{};p.state.currentLocation=10;p.state.currentVenue=null;
            p.state.activity="socialising";p.state.underworldStreetVisit080=U.day();
        }
        return;
    });
    const previousRoster=S.barRoster;
    S.barRoster=function (venue,count,patrons) {
        const out=previousRoster.call(this,venue,count,patrons);
        if(venue!=="bar"||!Array.isArray(out)||!count)return out;
        const p=T.officer();
        if(!p||p.state?.underworldStreetVisit080!==U.day()
            ||Number(p.state?.currentLocation)!==10||out.some(other=>other.id===p.id))return out;
        const list=out.slice();
        if(list.length>=count){
            const remove=list.findIndex(other=>!setup.UnderworldEthos.isNetworkPerson(other));
            if(remove<0)return out;
            list.splice(remove,1);
        }
        list.push(p);return list;
    };
    T.onDuty=function (person) {
        return F.isMember()&&person&&person.id===T.officer()?.id&&F.present(person)
            &&Number(setup.WorldState.locationId())===10
            &&typeof State!=="undefined"&&State.passage==="BastionLowerBar"&&U.barOpen();
    };
    T.targetPool=function () {
        const excluded=new Set([...setup.UnderworldEthos.cast().crewIds,U.ensure().bossId,
            F.person("business")?.id,F.person("street")?.id]);
        return (setup.NPC.ensurePopulation()||[]).filter(p=>U.adult(p)&&!excluded.has(p.id)
            &&!p.state?.departedFromBastion&&!p.state?.expeditionAwayId&&!p.state?.investigationMissing
            &&Number(p.homeLocation)>0 && p.specialRole!=="burner");
    };
    T.chooseTarget=function (kind,serial) {
        const all=T.targetPool();
        const nearby=all.filter(p=>Number(p.homeLocation)===10);
        const candidates=nearby.length>=2?nearby:all;
        if(!candidates.length)return null;
        return candidates.slice().sort((a,b)=>Math.abs(setup.Utils.stringHash("street080:"+kind+":"+serial+":"+a.id))
            -Math.abs(setup.Utils.stringHash("street080:"+kind+":"+serial+":"+b.id))
            ||String(a.id).localeCompare(String(b.id)))[0];
    };
    T.start=function (kind,person) {
        const career=U.ensure();
        if(!types.includes(kind)||career.status!=="member"||career.mission||!T.onDuty(person))return false;
        const target=T.chooseTarget(kind,career.missionSerial+1);
        if(!target)return false;
        const id=++career.missionSerial;
        career.mission={id,kind:"street080",streetKind:kind,targetId:target.id,
            actorId:person.id,startedDay:U.day(),lastAttemptDay:0,lastQueryDay:0,
            phase:"assigned",clue:false,clueLocation:0,evidence:false,
            demand:kind==="collect"?8:kind==="racket"?6:0,
            gross:0,due:0,done:false,outcome:null};
        if(setup.NPC.revealPublicName)setup.NPC.revealPublicName(target);
        F.emit("streetOrder080",[person,target],{missionId:id,kind,allegedDebt:kind==="collect"},true);
        U.message("underworld080.street.issued",{name:U.name(target),task:text("type."+kind)},"neutral");
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    T.canTalk=function (person) {
        return Boolean(F.isMember()&&U.adult(person)&&F.present(person)
            &&Number(person.state?.currentLocation)===Number(setup.WorldState.locationId()));
    };
    T.askInformant=function (person) {
        const m=T.mission(),target=m&&U.person(m.targetId);
        if(!m||m.done||!T.canTalk(person)||person.id===m.targetId
            ||setup.UnderworldEthos.isNetworkPerson(person)||m.lastQueryDay===U.day())
            return {text:text("unavailable")};
        m.lastQueryDay=U.day();
        const result=setup.InteractionResolution.resolve(person,{action:"underworld080Whereabouts",
            context:"social",difficulty:7,skills:["observation","persuasion","streetwise"],
            randomRange:9,threshold:0,slope:2});
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        setup.SocialActions.changeRelation(person,{familiarity:1});
        if(!result.success)return{text:text("noClue")};
        m.clue=true;m.clueLocation=n(target?.state?.currentLocation)||n(target?.homeLocation);
        F.emit("streetLead080",[person],{missionId:m.id,reportedLocation:m.clueLocation,
            sourceId:person.id,day:U.day()},true);
        return{text:text("lead",{place:setup.t("bastion.map.location."+m.clueLocation)})};
    };
    T.spot=function (person) {
        const m=T.mission();
        if(!m||m.done||!T.canTalk(person)||person.id!==m.targetId)return{text:text("unavailable")};
        if(m.phase!=="assigned")return{text:text("alreadySpotted")};
        m.phase="contact";
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        F.emit("targetFound080",[person],{missionId:m.id,kind:m.streetKind},true);
        if(m.streetKind==="track"){
            T.finish(m,person,"located",0);return{text:text("located",{name:U.name(person)})};
        }
        return{text:text("contact",{name:U.name(person)})};
    };
    T.finish=function (m,person,outcome,amount) {
        if(!m||m.done||!U.adult(person)||person.id!==m.targetId)return false;
        const value=n(amount),recipient=U.person(m.actorId);
        m.done=true;m.phase="done";m.outcome=outcome;m.gross=value;
        // Any real collection was paid to the player first, so no invisible
        // cash transfer.  The network's due is collected at the report.
        m.due=value?Math.min(value,Math.ceil(value*0.55)):0;
        if(["paid","threatened","beaten"].includes(outcome)){
            setup.SocialActions.changeRelation(person,{trust:-5,resentment:5,fear:3});
            setup.Reputation.district.change(Number(person.homeLocation)||10,-1,"street080");
        }else if(["spared","refused","covered"].includes(outcome)){
            setup.SocialActions.changeRelation(person,{trust:2,familiarity:2});
        }
        F.emit("streetResolution080",[person,recipient],{missionId:m.id,kind:m.streetKind,
            outcome,amount:value,due:m.due},true);
        U.message("underworld080.street.resolved",{outcome:text("outcome."+outcome),due:m.due},"neutral");
        return true;
    };
    T.interrogate=function (person) {
        const m=T.mission();
        if(!m||m.done||m.phase!=="contact"||m.streetKind!=="investigate"
            ||!T.canTalk(person)||person.id!==m.targetId||m.lastAttemptDay===U.day())return{text:text("unavailable")};
        m.lastAttemptDay=U.day();
        const r=setup.InteractionResolution.resolve(person,{action:"underworld080Investigate",
            context:"social",difficulty:10,skills:["observation","empathy","persuasion"],
            randomRange:9,threshold:0,slope:2});
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        if(!r.success){setup.SocialActions.changeRelation(person,{trust:-2});return{text:text("evasive")};}
        m.evidence=true;
        T.finish(m,person,"questioned",0);
        return{text:text("investigated")};
    };
    T.demand=function (person,method) {
        const m=T.mission();
        if(!m||m.done||m.phase!=="contact"||!["racket","collect"].includes(m.streetKind)
            ||!T.canTalk(person)||person.id!==m.targetId||m.lastAttemptDay===U.day()
            ||!["negotiate","pressure","spare","cover"].includes(method))return{text:text("unavailable")};
        // Showing a price is not enough: an unaffordable offer must not spend
        // time or exhaust the day's chance to speak to this resident.
        if(method==="cover"&&setup.Economy.tokens()<n(m.demand))return{text:text("unavailable")};
        m.lastAttemptDay=U.day();
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        if(method==="spare"){
            T.finish(m,person,"spared",0);return{text:text("spared")};
        }
        if(method==="cover"){
            // The player may shield the target by paying the gang from their
            // OWN purse. The transfer occurs once, here, into the existing
            // treasury; the report cannot charge or reward it a second time.
            const cost=n(m.demand);
            if(!cost||setup.Economy.tokens()<cost)return{text:text("unavailable")};
            setup.Economy.changeTokens(-cost);S.state().treasury+=cost;
            m.coveredByPlayer=cost;
            T.finish(m,person,"covered",0);
            F.emit("streetDebtCovered080",[person],{missionId:m.id,paidByPlayer:cost},true);
            return{text:text("covered",{amount:cost})};
        }
        const roll=setup.InteractionResolution.resolve(person,{action:"underworld080Collection:"+method,
            context:"social",difficulty:method==="pressure"?9:11,
            skills:method==="pressure"?["intimidation","streetwise"]:["persuasion","empathy"],
            randomRange:10,threshold:0,slope:2});
        if(!roll.success){
            setup.SocialActions.changeRelation(person,{trust:-4,resentment:4});
            return{text:text("denied")};
        }
        const wallet=setup.SocialActions.ensureProfile(person);
        const amount=Math.min(n(wallet.wallet),m.demand);
        if(!amount)return{text:text("empty")};
        wallet.wallet-=amount;setup.Economy.credit(amount);
        T.finish(m,person,"paid",amount);
        return{text:text("collected",{amount,name:U.name(person)})};
    };
    T.assault=function (person,choice) {
        const m=T.mission();
        if(!m||m.done||m.phase!=="contact"||m.streetKind!=="assault"
            ||!T.canTalk(person)||person.id!==m.targetId||m.lastAttemptDay===U.day())
            return{text:text("unavailable")};
        if(choice==="refuse"){
            setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
            T.finish(m,person,"refused",0);return{text:text("refused")};
        }
        if(choice!=="fight")return{text:text("unavailable")};
        m.lastAttemptDay=U.day();m.phase="fightPending";
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return{text:text("fightStart"),launchFight:true,fight:{
            opponent:person,opponents:[person],context:"underworldStreet080",stakes:"brawl",maxExchanges:6,
            onFinish:result=>T.finishFight(person,result,m.id)
        }};
    };
    T.finishFight=function (person,result,id) {
        const m=T.mission();
        if(!m||m.id!==id||m.done||m.phase!=="fightPending"||person.id!==m.targetId)return false;
        m.phase="contact"; // A lost bout is not a free successful assignment.
        const win=result&&["win","mercy"].includes(String(result.outcome));
        if(win)T.finish(m,person,"beaten",0);
        else{
            setup.SocialActions.changeRelation(person,{resentment:9,trust:-10});
            F.emit("streetFightLost080",[person],{missionId:id},true);
            U.message("underworld080.street.fightLost",{},"bad");
        }
        U.refresh();return win;
    };
    T.report=function (officer) {
        const m=T.mission(),career=U.ensure();
        if(career.status!=="member"||!m||!m.done||!T.onDuty(officer))return false;
        if(m.actorId!==officer.id){
            const previous=U.person(m.actorId);
            if(U.adult(previous)&&!previous.state?.departedFromBastion)return false;
            m.originalActorId=m.actorId;m.actorId=officer.id;
            F.emit("streetOrderInherited080",[officer],{missionId:m.id,oldOfficer:m.originalActorId},true);
        }
        if(setup.Economy.tokens()<m.due)return false;
        if(m.due){setup.Economy.changeTokens(-m.due);S.state().treasury+=m.due;career.totalTribute+=m.due;}
        const bonus=m.due===0&&!m.coveredByPlayer?Math.min(3,S.state().treasury):0;
        if(bonus){S.state().treasury-=bonus;setup.Economy.credit(bonus);}
        career.jobsCompleted++;
        if(["beaten","paid"].includes(m.outcome))career.crimes++;
        F.adjust("street",m.outcome==="beaten"||m.outcome==="paid"?5:m.outcome==="spared"?-2:2,"reported");
        setup.SocialActions.changeRelation(officer,{familiarity:3,trust:2});
        F.emit("streetReported080",[officer,U.person(m.targetId)],{missionId:m.id,
            outcome:m.outcome,tribute:m.due,bonus},true);
        career.mission=null;
        U.syncTask();U.message("underworld080.street.reported",{bonus,tribute:m.due},"good");
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    T.cancel=function (officer) {
        const m=T.mission();if(!m||!T.onDuty(officer)||m.actorId!==officer.id)return false;
        U.ensure().mission=null;
        U.ensure().jobsFailed++;
        F.adjust("street",-3,"abandoned");
        F.emit("streetAbandoned080",[officer],{missionId:m.id,kind:m.streetKind},true);
        U.message("underworld080.street.abandoned",{},"neutral");
        return true;
    };
    // The only interaction that issues a street job is actual conversation
    // with the street lieutenant when present on their scheduled bar visit.
    if(setup.ConversationProviders?.register)setup.ConversationProviders.register({
        id:"underworldStreet080",priority:55,
        actionGroups(person) {
            if(!T.canTalk(person))return [];
            const actions=[],m=T.mission(),officer=T.officer();
            if(person.id===officer?.id&&T.onDuty(person)){
                if(!m&&!U.ensure().mission&&U.ensure().status==="member")for(const kind of types)
                    actions.push({id:"street080:start:"+kind,labelKey:"underworld080.street.offer."+kind,cssClass:"is-devious"});
                if(m&&m.actorId===person.id){
                    if(m.done)actions.push({id:"street080:report",labelKey:"underworld080.street.report",cssClass:"is-discussion"});
                    else actions.push({id:"street080:cancel",labelKey:"underworld080.street.cancel",cssClass:"is-discussion"});
                }
            }
            if(m&&!m.done&&person.id===m.targetId){
                if(m.phase==="assigned")actions.push({id:"street080:spot",labelKey:"underworld080.street.spot",cssClass:"is-discussion"});
                if(m.phase==="contact"){
                    if(m.streetKind==="investigate"&&m.lastAttemptDay!==U.day())actions.push({id:"street080:question",labelKey:"underworld080.street.question",cssClass:"is-discussion"});
                    if(["racket","collect"].includes(m.streetKind)&&m.lastAttemptDay!==U.day()){
                        for(const kind of ["negotiate","pressure","cover","spare"])
                            actions.push({id:"street080:demand:"+kind,labelKey:"underworld080.street."+kind,
                                variables:kind==="cover"?{amount:m.demand}:null,cssClass:"is-devious"});
                    }
                    if(m.streetKind==="assault"&&m.lastAttemptDay!==U.day())for(const kind of ["fight","refuse"])
                        actions.push({id:"street080:assault:"+kind,labelKey:"underworld080.street."+kind,cssClass:"is-devious"});
                }
            }
            if(m&&!m.done&&person.id!==m.targetId&&person.id!==officer?.id
                &&!setup.UnderworldEthos.isNetworkPerson(person)&&m.lastQueryDay!==U.day())
                actions.push({id:"street080:ask",labelKey:"underworld080.street.ask",cssClass:"is-discussion"});
            return actions.length?[{headingKey:"conversation.category.discussion",actions}]:[];
        },
        resolveAction(person,id) {
            if(id.startsWith("street080:start:"))return{text:T.start(id.slice(16),person)?text("accepted"):text("unavailable")};
            if(id==="street080:report")return{text:T.report(person)?text("reportOK"):text("unavailable")};
            if(id==="street080:cancel")return{text:T.cancel(person)?text("cancelOK"):text("unavailable")};
            if(id==="street080:ask")return T.askInformant(person);
            if(id==="street080:spot")return T.spot(person);
            if(id==="street080:question")return T.interrogate(person);
            if(id.startsWith("street080:demand:"))return T.demand(person,id.slice(17));
            if(id.startsWith("street080:assault:"))return T.assault(person,id.slice(18));
            return undefined;
        }
    });
    // Custom summary avoids forcing street missions into the old one-step
    // mission completion / boss payment machinery. All old missions intact.
    const previousRender=U.renderMission;
    U.renderMission=function (content) {
        const m=T.mission();
        if(m){
            U.renderText(content,"underworld080.street.current",{task:text("type."+m.streetKind),
                name:U.name(U.person(m.targetId)),status:text("phase."+m.phase)});
            U.renderText(content,m.done?"underworld080.street.ready":"underworld080.street.guidance",
                {due:m.due,officer:U.name(T.officer())});
        }else previousRender.call(U,content);
        F.renderMeeting(content);
    };
    // v0.3.25: lieutenant assignments bypass the boss's mission methods.
    // Register a task immediately and settle it only at a real report/cancel.
    const beforeTaskStart325=T.start;
    T.start=function (...args){const ok=beforeTaskStart325.apply(this,args);
        if(ok)U.syncMissionTask035?.();return ok;};
    const beforeTaskReport325=T.report;
    T.report=function (...args){return U._reportMissionWithTask035
        ? U._reportMissionWithTask035(beforeTaskReport325,this,args)
        : beforeTaskReport325.apply(this,args);};
    const beforeTaskCancel325=T.cancel;
    T.cancel=function (...args){return U._cancelMissionWithTask035
        ? U._cancelMissionWithTask035(beforeTaskCancel325,this,args)
        : beforeTaskCancel325.apply(this,args);};
})(setup.UnderworldStreet);
