"use strict";
/* v0.2.074: one mafia, two real venues. The patron's home and the deputy's
 * gaming house use existing Upper District navigation, NPC schedules, wallets,
 * recruitment, local knowledge and the single saved underworld hierarchy. */

// v0.3.5: residence dialogue and mission journal in four languages.
Object.assign(setup.translations.en, {
  "boss035.title": "The boss's residence",
  "boss035.enter": "Enter the boss's residence",
  "boss035.intro": "The floor gives way to cold marble, cracked in places. The furniture is carefully polished; the walls have seen better days. An old gramophone plays jazz in another room. Here, tokens change hands without anyone needing to raise their voice.",
  "boss035.talk": "Speak to the boss",
  "boss035.missions": "Business and missions",
  "boss035.report": "Report back",
  "boss035.rank": "My standing in the network",
  "boss035.leave": "Leave the residence",
  "boss035.talkIntro": "{name} closes a ledger but keeps a finger between the pages. “Yes?” The boss waits. No speech, no promises.",
  "boss035.talkAction": "Speak with {name}",
  "boss035.talkSelf": "There is no boss above you here. In this residence, you are the one people come to see.",
  "boss035.politics": "Politics",
  "boss035.politicsSummary": "Approximate network support: {support}. Shared funds: {treasury} tokens. The other members have interests of their own.",
  "boss035.politicsNarrative": "The network still lives under one roof, but the two lieutenants no longer speak to each other in quite the same way. {business} runs the bar, the casino, and the pit; {street} handles fencing, collections, and the dealers. ‘Without my people, your tables stay empty,’ one snapped. ‘Without my cashbox, what do your people eat?’ the other shot back. Their quarrel weighs on everyone.",
  "boss035.politicsTension": "Internal tensions: {tension}/100. Your position: {position}.",
  "boss035.position.none": "no alliance",
  "boss035.position.business": "allied with business",
  "boss035.position.street": "allied with the street branch",
  "boss035.reportIntro": "Accounts are settled here, in front of the boss. A finished job still has to be reported, and the tokens owed must actually be handed over.",
  "boss035.reportNone": "You have no mission to settle right now.",
  "boss035.reportPending": "You have a mission underway. If you give it back here, it will be returned unfinished.",
  "boss035.reportReady": "You have a finished job to report to the boss.",
  "boss035.reportAction": "Give the report and hand over the tokens",
  "boss035.leaveIntro": "Leave the residence and return to the Upper District.",
  "boss035.leaderPosts": "Posts and succession",
  "boss035.leaderPostsIntro": "As the boss, you keep the current distribution of posts in the network in view.",
  "boss035.task.courier": "Deliver a sealed parcel to {name}",
  "boss035.task.water": "Sell a dose of mycelium water",
  "boss035.task.pickpocket": "Steal tokens from {name}",
  "boss035.task.burglary": "Burgle the home of {name}",
  "boss035.task.levy": "Collect a payment from {name}",
  "boss035.task.protection": "Collect protection money from {name}",
  "boss035.task.escortLevy": "Collect a payment from {name}",
  "boss035.task.hit": "Carry out the contract on {name}",
  "boss035.task.general": "Network business: {kind}",
  "boss035.task.description": "A job for the network. Person involved: {name}. The listed district was known when you accepted.",
  "boss035.task.descriptionNoTarget": "A job for the network. The person involved will be identified during the operation.",
  "boss035.task.ready": "The job is done. Return to the boss’s residence to report back and hand over what is owed."
});

/* v0.3.23: residence politics and Work panel copy. */
Object.assign(setup.translations.en, {
  "boss323.business.choose": "The boss offers several jobs. Choose an assignment, or leave without committing.",
  "boss323.politics.chosenToday": "You have already taken a political position today. You may reconsider on another day.",
  "boss323.politics.leaderBriefing": "As the boss, you make decisions about the lieutenants at the network briefing.",
  "boss323.business.active": "A job is already underway. Use “Report back” to finish or return it.",
  "boss323.standing.current": "Current rank: {grade}.",
  "boss323.standing.appointment": "Higher grades require appointment to a real network office, not an automatic promotion.",
  "boss323.standing.audience": "Ask for an audience about an office",
  "underworld323.work.position": "Your standing in the network",
  "underworld323.work.rank": "Current rank",
  "underworld323.work.reported": "Completed and reported jobs",
  "underworld323.work.tribute": "Tokens actually handed in",
  "underworld323.work.criminal": "Criminal jobs completed",
  "underworld323.work.advance": "Requirements for the next rank",
  "underworld323.work.next": "Next rank: {rank}",
  "underworld323.work.requirement.jobs": "Reported jobs",
  "underworld323.work.requirement.tribute": "Tokens handed to the network",
  "underworld323.work.requirement.crimes": "Criminal jobs",
  "underworld323.work.requirement.support": "Support within the network",
  "underworld323.work.noCrime": "No additional criminal job is required at this rank.",
  "underworld323.work.pending": "Your current assignment must be settled before you can be promoted or appointed.",
  "underworld323.work.junior": "Once the targets are met and no job is pending, ask the boss for promotion during a real audience. It is not automatic.",
  "underworld323.work.senior": "From this rank onward, you also need at least 35 network support and an appointment to a real office at the boss’s residence. The boss may refuse the request.",
  "underworld323.work.deputy": "Lieutenant is not an automatic step to becoming boss. Leadership changes through succession or a struggle for power.",
  "underworld323.work.leader": "You lead the network; there is no higher rank.",
  "underworld323.work.assignment": "Current assignment",
  "underworld323.work.assignmentNone": "No current assignment.",
  "underworld323.work.assignmentReady": "Job finished: return to report and hand over the tokens owed.",
  "underworld323.work.assignmentActive": "Job underway: {mission}. Person involved: {target}."
});

setup.UnderworldVenues = setup.UnderworldVenues || {};
(function (V) {
    const U=setup.UnderworldCareer,E=setup.UnderworldEthos;
    const S=setup.UnderworldSociety,R=setup.UnderworldRecruitment;
    const hash=value=>Math.abs(setup.Utils.stringHash(String(value)));
    const alive=p=>U.adult(p)&&!p.state?.departedFromBastion&&!p.state?.expeditionAwayId;
    const cash=value=>Math.max(0,Math.floor(Number(value)||0));
    const text=(key,vars)=>setup.t("underworld074."+key,vars||{});
    const clock=()=>setup.WorldState.clock();
    const atUpper=()=>typeof State!=="undefined"&&Number(setup.WorldState.locationId())===13
        && ["BastionUpperDistrict","BastionUpperGamingHouse","BastionBossResidence"].includes(State.passage);
    V.state=function () {
        const v=setup.PlayerState.ensureObject("underworldVenues074",{
            passActive:false,escortUntil:0,knownNetworkIds:[],lastTipDay:{},
            lastTip:null, club:{day:0,incident:null,resolvedDay:0,handled:0},
            nextEvent:0
        });
        if(!Array.isArray(v.knownNetworkIds))v.knownNetworkIds=[];
        if(!v.lastTipDay||typeof v.lastTipDay!=="object")v.lastTipDay={};
        if(!v.club||typeof v.club!=="object")v.club={day:0,incident:null,resolvedDay:0,handled:0};
        v.club.handled=cash(v.club.handled);
        return v;
    };
    V.emit=function (type,actorIds,truth,locationId=13) {
        if(!setup.EventLedger)return null;
        return setup.EventLedger.emit({id:"underworld074:"+(++V.state().nextEvent),
            source:"underworldVenues074",family:"underworldSociety",type,
            threadId:"underworldVenues074",actorIds:(actorIds||[]).filter(Boolean),
            witnessIds:(actorIds||[]).filter(Boolean),knownTo:["player"],
            locationId,truth:truth||{}});
    };
    // The same persistent racketeer is the parrain. Place his personal home
    // in the Upper District exactly once; never invent a new boss NPC.
    V.ensureBossResidence = function (boss) {
        if(!alive(boss) || boss.state?.underworldResidence074) return false;
        boss.state=boss.state||{};
        boss.state.underworldResidence074={sinceDay:U.day(),previousHome:boss.homeLocation};
        boss.homeLocation=13;boss.workLocation=13;
        return true;
    };
    V.bossAtHome=function () {
        const boss=U.boss();if(!alive(boss))return false;
        // An actual, rare absence; most hours the boss remains at home.
        const now=clock();return !(U.day()%17===0&&Number(now.hour)>=12&&Number(now.hour)<15);
    };
    V.deputy=()=>U.person(S.state().deputyId);
    V.isGamingShift=function () {
        const c=clock();return Number(c.hour)>=18||Number(c.hour)<2;
    };
    // These memberships are current, not omniscient professions. The regular
    // player only learns names through an actual conversation.
    V.memberIds=()=>E.cast().crewIds;
    const oldKnife=E.showKnife;
    E.showKnife=function (person) {
        return oldKnife.call(this,person)||(alive(person)&&V.state().knownNetworkIds.includes(person.id)
            && E.isNetworkPerson(person));
    };
    // The deputy runs the existing gambling house during its evening shift.
    // At night the ordinary gang attends the lower bar in rotating pairs.
    const oldNightly=S.nightlyMember;
    S.nightlyMember=function () {
        // Seed the deputy before deciding who attends: the first lazy call
        // cannot choose a deputy while the roster has not been created yet.
        const crew=S.staff(),deputy=V.deputy();
        const remaining=crew.filter(p=>alive(p)&&p.id!==deputy?.id
            &&Number(p.state?.injury?.severity||0)<40
            &&Number(p.state?.illness?.severity||0)<40);
        if(!remaining.length)return null;
        return remaining.slice().sort((a,b)=>hash("bar074:first:"+U.day()+":"+a.id)
            -hash("bar074:first:"+U.day()+":"+b.id))[0];
    };
    V.secondBarMember=function () {
        const first=S.nightlyMember(),deputy=V.deputy();
        return S.staff().filter(p=>alive(p)&&p.id!==first?.id&&p.id!==deputy?.id
            &&Number(p.state?.injury?.severity||0)<40
            &&Number(p.state?.illness?.severity||0)<40)
            .sort((a,b)=>hash("bar074:second:"+U.day()+":"+a.id)
                -hash("bar074:second:"+U.day()+":"+b.id))[0]||null;
    };
    setup.NPCScheduleHooks.register("underworld.venues074", 20, function () {
        const boss=U.boss(),now=clock();
        V.ensureBossResidence(boss);
        if(alive(boss)){
            boss.state=boss.state||{};
            boss.state.currentLocation=V.bossAtHome()?13:1;
            boss.state.currentVenue=V.bossAtHome()?"privateResidence":null;
            boss.state.activity=V.bossAtHome()?"resting":"walking";
        }
        const deputy=V.deputy();
        if(alive(deputy)&&V.isGamingShift()&&Number(deputy.state?.illness?.severity||0)<40
            && Number(deputy.state?.injury?.severity||0)<40){
            deputy.state=deputy.state||{};
            deputy.state.currentLocation=13;deputy.state.currentVenue="gaming";
            deputy.state.activity="working";deputy.state.underworldGamingShift074=U.day();
        }
        const second=V.secondBarMember();
        if(Number(now.hour)<6&&alive(second)&&Number(second.state?.injury?.severity||0)<40
            && Number(second.state?.illness?.severity||0)<40){
            second.state=second.state||{};second.state.currentLocation=10;
            second.state.currentVenue=null;second.state.activity="socialising";
            second.state.underworldBarVisit074=U.day();
        }
        return;
    });
    const oldRoster=S.barRoster;
    S.barRoster=function (id,count,patrons) {
        const normal=oldRoster.call(this,id,count,patrons);
        if(id!=="bar"||!count||!Array.isArray(normal))return normal;
        const boss=U.boss(),second=V.secondBarMember();
        const roster=normal.filter(p=>p&&p.id!==boss?.id);
        if(!alive(second)||second.state?.underworldBarVisit074!==U.day()
            ||Number(second.state?.currentLocation)!==10||roster.some(p=>p.id===second.id))return roster;
        // Keep the first scheduled member: oldRoster placed that actor in
        // the last slot, so truncating the last slot loses the introduction.
        if(roster.length>=count){
            const civilian=roster.findIndex(p=>!E.isNetworkPerson(p));
            if(civilian<0)return roster;
            roster.splice(civilian,1);
        }
        return roster.concat([second]);
    };
    V.tipSource=function (person) {
        if(!alive(person))return "";
        const owner=setup.LowerDistrict.venueOwner("bar");
        if(owner&&person.id===owner.id)return "owner";
        return person.occupation==="escort"?"worker":"";
    };
    V.canTip=function (person) {
        const source=V.tipSource(person);
        return Boolean(source&&(source!=="owner"||U.barOpen())
            &&U.ensure().status==="outsider"&&!E.introduced()
            &&V.state().lastTipDay[person.id]!==U.day());
    };
    V.askTip=function (person) {
        if(!V.canTip(person))return {text:text("tipUnavailable")};
        const v=V.state(),source=V.tipSource(person);
        v.lastTipDay[person.id]=U.day();
        const result=setup.InteractionResolution.resolve(person,{action:"underworld074AskTip",
            context:"social",difficulty:source==="owner"?5:8,
            skills:["persuasion","empathy","streetwise"],randomRange:8,
            threshold:0,slope:2});
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        if(!result.success){setup.SocialActions.changeRelation(person,{familiarity:1});
            return {text:text(source==="owner"?"ownerEvasive":"workerEvasive")};}
        const roster=E.cast().crewIds.map(U.person).filter(alive);
        const target=roster.sort((a,b)=>hash("tip074:"+U.day()+":"+a.id)
            -hash("tip074:"+U.day()+":"+b.id))[0];
        if(!target)return {text:text("tipUnavailable")};
        if(!v.knownNetworkIds.includes(target.id))v.knownNetworkIds.push(target.id);
        if(v.knownNetworkIds.length>8)v.knownNetworkIds.shift();
        setup.NPC.revealPublicName(target);
        if(setup.NPC.revealPublicOccupation)setup.NPC.revealPublicOccupation(target);
        v.lastTip={id:target.id,from:person.id,day:U.day()};
        V.emit("contactTip",[person.id,target.id],{source,learnedMember:target.id},10);
        return {text:text(source==="owner"?"ownerTip":"workerTip",{name:U.name(target)})};
    };
    if(setup.ConversationProviders)setup.ConversationProviders.register({
        id:"underworld074Tips",priority:45,
        actionGroups(person){return V.canTip(person)?[{
            headingKey:"conversation.category.discussion",
            actions:[{id:"underworld074:tip",labelKey:"underworld074.tipAsk",cssClass:"is-discussion"}]
        }]:[];},
        resolveAction(person,id){if(id==="underworld074:tip")return V.askTip(person);return undefined;}
    });
    V.hasPass=function () {
        const career=U.ensure();
        if(!U.isMember(career))return false;
        // Old v073 saved members have already been personally accepted.
        const v=V.state();
        if(!v.passActive&&career.metBoss)v.passActive=true;
        return !!v.passActive;
    };
    const priorHasAccess=setup.Extensions.current("UpperDistrict.hasAccess");
    setup.Extensions.wrap("UpperDistrict.hasAccess", "district.upper-district.underworld-venues", function (...args) {
        return priorHasAccess.apply(this,args)||V.hasPass();
    });
    const priorAccessKey=setup.Extensions.current("UpperDistrict.accessKey");
    setup.Extensions.wrap("UpperDistrict.accessKey", "district.upper-district.underworld-venues", function (...args) {
        const key=priorAccessKey.apply(this,args);
        return key==="barred"&&V.hasPass()?"underworld074":key;
    });
    V.escortValid=()=>V.state().escortUntil>setup.UpperDistrict.absoluteMinute();
    V.atAudience=function () {
        return atUpper()&&["BastionUpperDistrict","BastionBossResidence"].includes(State.passage)
            &&V.bossAtHome()&&(U.ensure().status==="outsider"?V.escortValid():V.hasPass());
    };
    U.meetingAtUpper=()=>V.atAudience();
    V.escort=function () {
        const career=U.ensure();
        if(!U.barOpen()||career.status!=="outsider"||!E.introduced()
            ||!U.known()||U.day()<career.invitedDay)return false;
        setup.UpperDistrict.grantTemporaryAccess("mafiaAudience",180);
        V.state().escortUntil=setup.UpperDistrict.absoluteMinute()+180;
        V.emit("escortedToBoss",[E.state().contactId,U.boss()?.id],{privateAudience:true},10);
        if(setup.GameModal)setup.GameModal.close({silent:true});
        setup.World.travel(13);
        return true;
    };
    const oldJoin=U.join;
    U.join=function (...args) {
        const result=oldJoin.apply(this,args);
        if(result){V.state().passActive=true;
            V.emit("mafiaPassIssued",[U.ensure().bossId],{validWhileMember:true});}
        return result;
    };
    const oldRefresh=U.refresh;
    U.refresh=function () {
        if(atUpper())return setup.Navigation.refresh(State.passage);
        return oldRefresh.call(this);
    };
    V.meet=function () {
        const s=U.ensure(),boss=U.boss();
        if(["exiled","resigned"].includes(s.status))return false;
        if(s.status==="outsider"){
            if(U.barOpen())return V.escort();
            if(!V.atAudience()||!E.introduced()||U.day()<s.invitedDay||!alive(boss))return false;
            if(!s.metBoss){s.metBoss=true;U.emit("firstAudience",[boss.id],{home:13},[boss.id]);
                if(U.syncIntroductionTask)U.syncIntroductionTask();
                setup.SocialActions.changeRelation(boss,{familiarity:4});}
        }else if(s.status==="member"){
            if(!U.barOpen()&&!V.atAudience())return false;
        }else if(s.status!=="leader"||!U.barOpen())return false;
        const deputy=V.deputy(),inBar=U.barOpen();
        const host=inBar&&s.status==="member"&&alive(deputy)?deputy:boss;
        const title=inBar&&s.status==="member"?text("barBriefTitle",{name:U.name(host)})
            :setup.t(s.status==="leader"?"underworld.meeting.leaderTitle":"underworld.meeting.title",{name:U.name(host)});
        setup.GameModal.open(title,content=>{
            U.renderText(content,inBar&&s.status==="member"?"underworld074.barBriefIntro":"underworld.meeting.intro",{name:U.name(host)});
            U.renderMission(content);
        },"underworld-meeting-074",null,{persistOnOpen:true});
        return true;
    };
    U.openMeeting=function () {return V.meet();};
    // v0.3.5: a true sublocation inside the boss's existing Upper District home.
    // The world location stays 13, so old save paths and NPC schedules remain intact.
    V.canEnterResidence = function () {
        const s=U.ensure();
        if (!atUpper()) return false;
        if (s.status === "leader") return true;
        return s.status==="member" && V.hasPass() && V.bossAtHome()
            && U.adult(U.boss());
    };
    V.enterResidence = function () {
        if (!V.canEnterResidence()) return false;
        V._residenceTab = null;
        if (setup.GameModal) setup.GameModal.close({silent:true});
        Engine.play("BastionBossResidence");
        return true;
    };
    V.businessLieutenant = function () {
        const L = setup.UnderworldSuccession;
        const holder = L && typeof L.incumbent === "function" ? L.incumbent("business") : null;
        if (holder === L?.PLAYER) return setup.t("underworld081.player");
        if (holder) {
            const person = U.person(holder);
            if (alive(person)) return U.name(person);
        }
        const deputy = V.deputy();
        return alive(deputy) ? U.name(deputy) : setup.t("underworld081.vacant");
    };
    V.streetLieutenant = function () {
        const L = setup.UnderworldSuccession;
        const holder = L && typeof L.incumbent === "function" ? L.incumbent("street") : null;
        if (holder === L?.PLAYER) return setup.t("underworld081.player");
        if (holder) {
            const person = U.person(holder);
            if (alive(person)) return U.name(person);
        }
        const rival = S.rival && S.rival();
        return alive(rival) ? U.name(rival) : setup.t("underworld081.vacant");
    };
    V.networkTension = function () {
        const society = S.state(), crew = S.staff();
        if (!crew.length) return 0;
        const values = crew.map(person => Math.max(0, Number(society.gang[person.id]?.resentment || 0)));
        const average = values.reduce((sum, value) => sum + value, 0) / values.length;
        return Math.max(0, Math.min(100, Math.round(average)));
    };
    V.playerPositionText = function () {
        const L = setup.UnderworldSuccession;
        if (!L || typeof L.playerPost !== "function") return setup.t("boss035.position.none");
        const post = L.playerPost();
        if (!post || typeof L.branch !== "function") return setup.t("boss035.position.none");
        const branch = L.branch(post);
        if (branch === "business") return setup.t("boss035.position.business");
        if (branch === "street") return setup.t("boss035.position.street");
        return setup.t("boss035.position.none");
    };
    V.createResidenceGroup = function (container, title, description, icon) {
        return setup.DistrictUI.renderGroup(container, title, description, {
            literalTitle: true,
            literalDescription: true,
            className: "boss-residence-group",
            icon
        });
    };
    V.addResidenceText = function (group, textValue) {
        if (!group?.section || !group?.actions || !textValue) return null;
        const p = document.createElement("p");
        p.textContent = String(textValue);
        group.section.insertBefore(p, group.actions);
        return p;
    };
    V.describeMission = function (mission) {
        if (!mission) return "";
        return setup.t(mission.done && (mission.kind === "hit" || ["unpaid", "spared"].includes(mission.outcome))
            ? "underworld070.meeting.reportReady" : mission.done ? "underworld.meeting.reportReady" : "underworld.meeting.current", {
            mission: setup.t("underworld.mission." + mission.kind),
            target: mission.targetId ? U.name(U.person(mission.targetId)) : setup.t("underworld.mission.anyBuyer"),
            due: mission.due
        });
    };
    // v0.3.23: politics is about the TWO lieutenants, not contracts or rank targets.
    // Keep existing branch mechanics and gating; no new factions or fake choices.
    V.renderPoliticsGroup = function (group) {
        const s = U.ensure(), society = S.state();
        const F = setup.UnderworldBranches;
        const branch = F && F.state && F.state();
        V.addResidenceText(group, setup.t("boss035.politicsSummary", {
            support: S.support(), treasury: society.treasury
        }));
        V.addResidenceText(group, setup.t("boss035.politicsNarrative", {
            business: V.businessLieutenant(), street: V.streetLieutenant()
        }));
        V.addResidenceText(group, setup.t("boss035.politicsTension", {
            tension: branch ? branch.tension : V.networkTension(),
            position: branch ? setup.t("underworld080.side." + branch.allegiance) : V.playerPositionText()
        }));
        if (!F || !branch || !F.isMember() || ["exiled", "resigned"].includes(s.status)) return;
        if (s.status === "member") {
            if (branch.lastDecisionDay === U.day()) {
                V.addResidenceText(group, setup.t("boss323.politics.chosenToday"));
                return;
            }
            const roles = F.roles();
            for (const kind of ["business", "street", "none"]) {
                if (kind === branch.allegiance) continue;
                const person = kind === "none" ? null : roles[kind];
                if (kind !== "none" && !alive(person)) continue;
                setup.DistrictUI.addButton(group.actions, setup.t("underworld080.pledge." + kind), () => {
                    if (F.choose(kind)) setup.Navigation.refresh("BastionBossResidence");
                });
            }
        } else if (s.status === "leader") {
            // The leader's choices are taken through the network briefing;
            // F.leaderDecision expressly requires the bar, not the residence.
            V.addResidenceText(group, setup.t("boss323.politics.leaderBriefing"));
        }
    };
    V.renderBusinessGroup = function (group) {
        const s = U.ensure(), mission = s.mission;
        if (s.status !== "member") return;
        if (mission) {
            V.addResidenceText(group, setup.t("boss323.business.active"));
            return;
        }
        V.addResidenceText(group, setup.t("boss323.business.choose"));
        for (const kind of ["courier", "water", "pickpocket", "burglary"]) {
            setup.DistrictUI.addButton(group.actions, setup.t("underworld.mission." + kind), () => {
                if (U.startMission(kind)) setup.Navigation.refresh("BastionBossResidence");
            });
        }
    };
    V.renderStandingGroup = function (group) {
        const s = U.ensure();
        if (s.status !== "member" && s.status !== "leader") return;
        V.addResidenceText(group, setup.t("boss323.standing.current", {
            grade: setup.t("underworld.rank." + s.grade)
        }));
        if (s.status === "leader") return;
        // Junior promotion is a real action; the requirements are listed in Work.
        if (s.grade < 2 && U.canPromote()) {
            setup.DistrictUI.addButton(group.actions, setup.t("underworld.meeting.promote"), () => {
                if (U.promote()) setup.Navigation.refresh("BastionBossResidence");
            });
        } else if ([2, 3].includes(s.grade)) {
            // Senior office requests are handled by the existing succession system.
            V.addResidenceText(group, setup.t("boss323.standing.appointment"));
            setup.DistrictUI.addButton(group.actions, setup.t("boss323.standing.audience"), () => V.meet());
        }
    };
    V.renderReportGroup = function (group) {
        const s = U.ensure(), mission = s.mission;
        if (mission && mission.done) {
            V.addResidenceText(group, setup.t("boss035.reportReady"));
            setup.DistrictUI.addButton(group.actions, setup.t("boss035.reportAction"), () => {
                if (U.reportMission()) setup.Navigation.refresh("BastionBossResidence");
            });
            return;
        }
        if (mission) {
            V.addResidenceText(group, setup.t("boss035.reportPending"));
            V.addResidenceText(group, V.describeMission(mission));
            setup.DistrictUI.addButton(group.actions, setup.t("underworld.meeting.cancel"), () => {
                U.cancelMission();
                setup.Navigation.refresh("BastionBossResidence");
            });
            return;
        }
        V.addResidenceText(group, setup.t("boss035.reportNone"));
    };
    V.renderLeaderPostsGroup = function (container) {
        const s = U.ensure(), L = setup.UnderworldSuccession;
        if (s.status !== "leader" || !L || typeof L.ensure !== "function") return;
        L.ensure();
        const group = V.createResidenceGroup(container, setup.t("boss035.leaderPosts"), setup.t("boss035.leaderPostsIntro"), "people");
        const label = post => typeof L.officeLabel === "function" ? L.officeLabel(post) : post;
        const holderName = post => {
            const incumbent = typeof L.incumbent === "function" ? L.incumbent(post) : null;
            if (!incumbent) return setup.t("underworld081.vacant");
            if (incumbent === L.PLAYER) return setup.t("underworld081.player");
            const person = U.person(incumbent);
            return alive(person) ? U.name(person) : setup.t("underworld081.vacant");
        };
        ["business", "street", "casino", "pit", "bar", "fence", "collections", "routes", "mycelium"].forEach(post => {
            setup.DistrictUI.addInfoRow(group.section, label(post), holderName(post));
        });
    };
    V.renderResidencePanel = function (target) {
        if(!V.canEnterResidence()) return;
        const panel=document.createElement("div");
        panel.className="district-panel central-square-panel boss-residence-panel";
        const boss = U.boss();
        const talk = V.createResidenceGroup(panel, setup.t("boss035.talk"), boss
            ? setup.t("boss035.talkIntro", {name: U.name(boss)})
            : setup.t("boss035.talkSelf"), "chat");
        if (boss) setup.DistrictUI.addButton(talk.actions, setup.t("boss035.talkAction", {name: U.name(boss)}),
            ()=>setup.GameModal.openConversation(boss.id), {className:"is-highlighted", icon:"chat"});
        const politics = V.createResidenceGroup(panel, setup.t("boss035.politics"), "", "handshake");
        V.renderPoliticsGroup(politics);
        if (U.ensure().status === "member") {
            const business = V.createResidenceGroup(panel, setup.t("boss035.missions"), "", "briefcase");
            V.renderBusinessGroup(business);
        }
        if (U.isMember(U.ensure())) {
            const standing = V.createResidenceGroup(panel, setup.t("boss035.rank"), "", "rank");
            V.renderStandingGroup(standing);
        }
        const report = V.createResidenceGroup(panel, setup.t("boss035.report"), setup.t("boss035.reportIntro"), "clipboard");
        V.renderReportGroup(report);
        V.renderLeaderPostsGroup(panel);
        target.appendChild(panel);
    };
    Macro.add("bossresidencepanel", { handler() { V.renderResidencePanel(this.output); } });

    // The high-town gaming room is operated by the real deputy. A player
    // who becomes the right hand must handle one real incident per shift.
    V.clubEligible=function () {
        const s=U.ensure();return s.status==="member"&&s.grade>=4&&V.hasPass()
            &&atUpper()&&State.passage==="BastionUpperGamingHouse"
            &&V.isGamingShift()&&alive(V.deputy());
    };
    V.clubIncident=function () {
        if(!V.clubEligible())return null;
        const v=V.state().club,day=U.day();
        if(v.resolvedDay===day)return null;
        if(v.day===day&&v.incident)return v.incident;
        const people=(setup.NPC.ensurePopulation()||[]).filter(p=>alive(p)
            &&Number(p.homeLocation)===13&&p.id!==U.boss()?.id&&p.id!==V.deputy()?.id);
        if(!people.length)return null;
        const target=people[hash("casino074:person:"+day)%people.length];
        const kinds=["cheat","ruin","complaint","missingReceipt"];
        v.day=day;v.incident={day,targetId:target.id,kind:kinds[hash("casino074:kind:"+day)%kinds.length],
            evidence:false,checked:false};
        return v.incident;
    };
    V.resolveClub=function (action) {
        const event=V.clubIncident();if(!event)return {text:text("clubUnavailable")};
        const target=U.person(event.targetId),v=V.state().club;
        if(!alive(target))return {text:text("clubUnavailable")};
        const wallet=setup.SocialActions.ensureProfile(target),society=S.state();
        const skill=()=>setup.InteractionResolution.resolve(target,{action:"underworld074Club:"+event.kind,
            context:"social",difficulty:9,skills:["observation","persuasion","streetwise"],
            randomRange:8,threshold:0,slope:2}).success;
        let result="",amount=0,stop=true;
        if(action==="inspect"&&event.kind==="cheat"&&!event.checked){
            event.checked=true;event.evidence=skill();
            setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
            V.emit("clubInvestigation",[target.id,V.deputy()?.id],{evidence:event.evidence});
            return {text:text(event.evidence?"clubProof":"clubNoProof")};
        }
        if(event.kind==="cheat"){
            if(!["warn","expel","acceptBribe"].includes(action))return {text:text("clubUnavailable")};
            if(action==="warn"){
                setup.SocialActions.changeRelation(target,{familiarity:2});result="clubWarn";
            }else if(action==="expel"){
                setup.SocialActions.changeRelation(target,{resentment:event.evidence?5:16,trust:-7});
                setup.UpperDistrict.ensure().gaming.standing+=event.evidence?2:-3;
                result=event.evidence?"clubExpelProof":"clubExpelUnproven";
            }else{
                amount=Math.min(4,cash(wallet.wallet));
                if(!amount)return {text:text("clubNoMoney")};
                wallet.wallet-=amount;society.treasury+=amount;
                setup.SocialActions.changeRelation(target,{trust:-3});result="clubBribe";
            }
        }else if(event.kind==="ruin"){
            if(!["help","refuse","collect"].includes(action))return {text:text("clubUnavailable")};
            if(action==="help"){
                amount=Math.min(5,cash(society.treasury));
                if(!amount)return {text:text("clubNoTreasury")};
                society.treasury-=amount;wallet.wallet+=amount;
                setup.SocialActions.changeRelation(target,{trust:7,affinity:5});result="clubHelp";
            }else if(action==="collect"){
                amount=Math.min(5,cash(wallet.wallet));
                if(!amount)return {text:text("clubNoMoney")};
                wallet.wallet-=amount;society.treasury+=amount;
                S.relativeImpact(target,amount,"gamingDebt");
                setup.SocialActions.changeRelation(target,{resentment:8,trust:-5});result="clubCollect";
            }else{result="clubRefuse";}
        }else if(event.kind==="complaint"){
            if(!["apologize","compensate","intimidate"].includes(action))return {text:text("clubUnavailable")};
            if(action==="apologize")result=skill()?"clubApologyGood":"clubApologyBad";
            if(action==="compensate"){
                amount=Math.min(4,cash(society.treasury));
                if(!amount)return {text:text("clubNoTreasury")};
                society.treasury-=amount;wallet.wallet+=amount;result="clubCompensated";
            }
            if(action==="intimidate"){
                setup.SocialActions.changeRelation(target,{resentment:12,trust:-6});
                setup.UpperDistrict.ensure().suspicion=Math.min(100,setup.UpperDistrict.ensure().suspicion+5);
                result="clubThreat";
            }
        }else if(event.kind==="missingReceipt"){
            if(!["audit","ignore","accuse"].includes(action))return {text:text("clubUnavailable")};
            if(action==="audit")result=skill()?"clubAuditGood":"clubAuditBad";
            if(action==="ignore")result="clubIgnored";
            if(action==="accuse"){
                setup.SocialActions.changeRelation(target,{resentment:8,trust:-6});result="clubAccused";
            }
        }else stop=false;
        if(!stop)return {text:text("clubUnavailable")};
        v.resolvedDay=U.day();v.incident=null;v.handled++;
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        V.emit("clubCaseResolved",[target.id,V.deputy()?.id],{
            case:event.kind,action,amount,evidence:event.evidence,decision:result});
        const response={text:text(result,{name:U.name(target),amount})};
        setup.UpperDistrict.ensure().gaming.lastResult={key:"underworld074."+result,
            values:{name:U.name(target),amount},tone:action==="intimidate"?"bad":"neutral"};
        return response;
    };
    const oldGamingRender=setup.Extensions.current("UpperDistrict.renderGamingPanel");
    setup.Extensions.wrap("UpperDistrict.renderGamingPanel", "district.upper-district.underworld-venues", function (container) {
        oldGamingRender.call(this,container);
        if(!V.clubEligible())return;
        const event=V.clubIncident(),wrapper=document.createElement("section");
        wrapper.className="district-actions central-action-group underworld-club-074";
        wrapper.setAttribute("data-ui-icon", "shield");
        const title=document.createElement("h2");title.textContent=text("clubTitle");wrapper.appendChild(title);
        const intro=document.createElement("p");
        intro.textContent=event?text("club."+event.kind,{name:U.name(U.person(event.targetId))}):text("clubQuiet");
        wrapper.appendChild(intro);
        const actions=document.createElement("div");actions.className="central-action-list";
        if(event){
            const options={cheat:["inspect","warn","expel","acceptBribe"],
                ruin:["help","refuse","collect"],complaint:["apologize","compensate","intimidate"],
                missingReceipt:["audit","ignore","accuse"]}[event.kind]||[];
            for(const choice of options){
                if(choice==="inspect"&&event.checked)continue;
                setup.DistrictUI.addButton(actions,text("choice."+choice),()=>{
                    V.resolveClub(choice);setup.Navigation.refresh("BastionUpperGamingHouse");
                });
            }
        }
        wrapper.appendChild(actions);container.appendChild(wrapper);
    });
    const oldUpperRender=setup.Extensions.current("UpperDistrict.renderDistrict");
    setup.Extensions.wrap("UpperDistrict.renderDistrict", "district.upper-district.underworld-venues", function (wrapper,state) {
        oldUpperRender.call(this,wrapper,state);
        const career=U.ensure();
        if(["exiled","resigned","leader"].includes(career.status))return;
        if(career.status==="outsider"&&(!E.introduced()||!V.escortValid()))return;
        if(career.status==="member"&&!V.hasPass())return;
        const group=setup.UpperDistrict.renderGroup(wrapper,"underworld074.homeTitle","underworld074.homeDescription");
        if(!V.bossAtHome()){
            const paragraph=document.createElement("p");paragraph.textContent=text("bossAway");
            group.appendChild(paragraph);
        }else{
            setup.DistrictUI.addButton(group,career.status==="member"?setup.t("boss035.enter"):text("homeEnter"),()=>career.status==="member"?V.enterResidence():U.openMeeting(),{className:"is-highlighted"});
        }
    });
    // v0.3.25: one persistent Tasks entry per accepted underworld assignment.
    // Keep it ACTIVE after performing the job, until the real report is made.
    // Only a confirmed report closes it as completed; abandonment, loss of
    // membership, and unsuccessful reports close it as failed. This also
    // reconciles assignments imported from older save files.
    U.MISSION_TASK_PREFIX035 = "goal:underworld:mission:";
    U.missionTaskId035 = function (mission) {
        if (!mission) return null;
        if (typeof mission.taskId035 === "string"
            && mission.taskId035.startsWith(U.MISSION_TASK_PREFIX035)) return mission.taskId035;
        const serial=String(mission.id);
        // The same job must not acquire a second id if the boss is replaced.
        const active=setup.WorldState.tasks().find(t=>t && t.status==="active"
            && String(t.id).startsWith(U.MISSION_TASK_PREFIX035)
            && String(t.id).endsWith(":"+serial));
        const id=active?.id || U.MISSION_TASK_PREFIX035
            +String(U.ensure().bossId||"network")+":"+serial;
        mission.taskId035=id;
        return id;
    };
    U.syncMissionTask035 = function () {
        if (!setup.Tasks || !setup.WorldState) return null;
        const c=U.ensure(),m=c.mission,tasks=setup.WorldState.tasks();
        const wanted=m&&c.status==="member"?U.missionTaskId035(m):null;
        for(const task of tasks){
            if(!task || task.status!=="active" || !String(task.id).startsWith(U.MISSION_TASK_PREFIX035)
                || task.id===wanted)continue;
            // Reporting clears the mission before older code calls syncTask.
            // Defer closure to the wrapper, which knows whether the report
            // was actually accepted and counted as a successful job.
            if(U._missionTaskSettlement035)continue;
            setup.Tasks.fail(task.id,c.status!=="member"?"networkMembershipEnded":"missionNoLongerActive");
        }
        if (!wanted)return null;
        const target=m.targetId?U.person(m.targetId):null;
        const loc=target?Number(target.workLocation||target.homeLocation||0):0;
        const locationId=Number.isInteger(loc)&&loc>=1&&loc<=13?loc:10;
        const name=target?U.name(target):setup.t("underworld.mission.anyBuyer");
        const supported=["courier","water","pickpocket","burglary","levy","protection","escortLevy","hit"];
        const titleKey="boss035.task."+(supported.includes(m.kind)?m.kind:"general");
        const kind=m.kind==="street080"?setup.t("underworld080.street.type."+m.streetKind)
            :m.kind==="mycelium082"?setup.t("underworld082.mission."+m.drugKind)
            :setup.t("underworld.mission."+m.kind);
        return setup.Tasks.upsert({id:wanted,type:"openGoal",status:"active",titleKey,
            titleValues:{name,kind},
            descriptionKey:m.done?"boss035.task.ready":target?"boss035.task.description":"boss035.task.descriptionNoTarget",
            descriptionValues:{name},locationId,deadline:null});
    };
    U.finalizeMissionTask035 = function (mission, success, reason) {
        if (!mission || !setup.Tasks) return null;
        const id=U.missionTaskId035(mission);
        const task=setup.WorldState.tasks().find(t=>t && t.id===id);
        if (!task || task.status!=="active")return task||null;
        return success?setup.Tasks.complete(id):setup.Tasks.fail(id,reason||"missionFailed");
    };
    U._reportMissionWithTask035 = function (callback,owner,args) {
        const before=U.ensure(),m=before.mission;
        if (!m)return callback.apply(owner,args);
        U.syncMissionTask035(); // also repairs older saves lacking the entry
        const completed=before.jobsCompleted,failed=before.jobsFailed;
        const nesting=Number(U._missionTaskSettlement035)||0;
        U._missionTaskSettlement035=nesting+1;
        let result;
        try {result=callback.apply(owner,args);}
        finally {U._missionTaskSettlement035=nesting;}
        const after=U.ensure();
        if(result && (!after.mission || after.mission.id!==m.id)){
            const success=after.jobsCompleted>completed;
            U.finalizeMissionTask035(m,success,success?null:
                after.jobsFailed>failed?"reportedUnsuccessful":"reportWithoutSuccessfulJob");
        }
        U.syncMissionTask035();
        return result;
    };
    U._cancelMissionWithTask035 = function (callback,owner,args) {
        const m=U.ensure().mission;
        if(!m)return callback.apply(owner,args);
        U.syncMissionTask035();
        const nesting=Number(U._missionTaskSettlement035)||0;
        U._missionTaskSettlement035=nesting+1;
        let result;
        try {result=callback.apply(owner,args);}
        finally {U._missionTaskSettlement035=nesting;}
        if(result && (!U.ensure().mission || U.ensure().mission.id!==m.id))
            U.finalizeMissionTask035(m,false,"abandoned");
        U.syncMissionTask035();
        return result;
    };
    const taskSyncWithout035=U.syncTask;
    U.syncTask=function (...args){const result=taskSyncWithout035.apply(this,args);U.syncMissionTask035();return result;};
    const missionStartWithout035=U.startMission;
    U.startMission=function (...args){const result=missionStartWithout035.apply(this,args);if(result)U.syncMissionTask035();return result;};
    const missionCompleteWithout035=U.completeOperation;
    U.completeOperation=function (...args){const result=missionCompleteWithout035.apply(this,args);if(result)U.syncMissionTask035();return result;};
    const missionCancelWithout035=U.cancelMission;
    U.cancelMission=function (...args){return U._cancelMissionWithTask035(missionCancelWithout035,this,args);};
    const missionReportWithout035=U.reportMission;
    U.reportMission=function (...args){return U._reportMissionWithTask035(missionReportWithout035,this,args);};
    // Only a real acceptance activates the long-lived pass. Exile removes it;
    // a temporary escorted audience is never mistaken for membership.
})(setup.UnderworldVenues);
