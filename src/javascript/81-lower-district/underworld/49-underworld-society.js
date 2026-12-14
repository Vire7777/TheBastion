"use strict";
/* v0.2.073 — one living, persistent underworld. Every criminal, worker,
 * relative, official and victim below is a real resident of the shared city.
 * No autonomous action teaches the player a secret by omniscience.
 * The nightly contact actually attends the bar through the NPC schedule;
 * rendering the bar never teleports an otherwise absent gang member.
 */
setup.UnderworldSociety = setup.UnderworldSociety || {};
(function (S) {
    const U = setup.UnderworldCareer;
    const E = setup.UnderworldEthos;
    const C = setup.UnderworldConsequences;
    const hash = value => Math.abs(setup.Utils.stringHash(String(value)));
    const alive = person => U.adult(person) && !(person.state && (person.state.departedFromBastion || person.state.expeditionAwayId));
    const money = value => Math.max(0,Math.floor(Number(value)||0));
    const copy = (key,vars) => setup.t("underworld073."+key,vars||{});
    S.VERSION = 1;
    S.state = function () {
        const state = setup.PlayerState.ensureObject("underworldSociety073",{
            version:1, lastPulseDay:0, seedCrewId:null, deputyId:null,
            gang:{}, treasury:0, protectionUntil:0, protectionFailDay:0,
            protectionSpent:0, operations:0, rumors:0, investigations:{},
            stories:[], contacts:[], nextEvent:0, lastActionDay:0,
            lastAction:null, lastWhisperDay:{}, amnesty:[],
            management:{lastOrders:{}, lastDisputeDay:0},
            workers:{transitions:[], lastRecruitedDay:0}
        });
        if(!state.gang||typeof state.gang!=="object")state.gang={};
        if(!Array.isArray(state.stories))state.stories=[];
        if(!Array.isArray(state.contacts))state.contacts=[];
        if(!Array.isArray(state.amnesty))state.amnesty=[];
        if(!state.investigations||typeof state.investigations!=="object")state.investigations={};
        if(!state.management||typeof state.management!=="object")state.management={lastOrders:{},lastDisputeDay:0};
        if(!state.management.lastOrders)state.management.lastOrders={};
        if(!state.workers||typeof state.workers!=="object")state.workers={transitions:[],lastRecruitedDay:0};
        if(!Array.isArray(state.workers.transitions))state.workers.transitions=[];
        state.treasury=money(state.treasury);
        state.version=S.VERSION;
        return state;
    };
    S.day = () => U.day();
    S.crew = () => E.cast().crewIds.map(U.person).filter(alive);
    S.workerCount = pop => pop.filter(p => p && p.alive!==false && Number(p.age)>=18 && p.sex==="female" && p.occupation==="escort" && !p.state?.departedFromBastion && !p.state?.investigationMissing).length;
    // A career change is an autonomous adult decision, not a vacancy filler.
    // People can decline indefinitely; an empty position remains empty.
    // Keep the cohort history separate from resident objects. Migration and
    // older population generators must preserve every historical NPC byte.
    S.minorHistory091=()=>setup.WorldState.section("underworldMinorHistory091",{ids:{}}).ids;
    S.trackYouth091=function(population){
        const ids=S.minorHistory091();
        for(const person of population || [])
            if(person && person.id && Number(person.age)<18)ids[person.id]=true;
    };
    S.workChoice = function (person) {
        if (!person || Number(person.age) < 21 || Number(person.age) > 60 ||
            person.sex !== "female" || person.state?.underworldMinorHistory091 ||
            S.minorHistory091()[person.id]) return false;
        person.state = person.state || {};
        const saved = person.state.underworldWorkChoice091;
        if (saved && ["accept", "decline"].includes(saved.choice)) return saved.choice === "accept";
        const traits = person.personality || {};
        const selfDirection = Number(traits.independence ?? traits.autonomy ?? traits.dominance ?? 50);
        const cautious = Number(traits.fearfulness ?? traits.caution ?? 40);
        const wants = Math.max(20, Math.min(76, 40 + (selfDirection-50)/5 - (cautious-50)/8
            + (person.occupation === "unemployed" ? 8 : 0)));
        const decision = hash(`work-choice091:${person.id}:${person.householdId||""}`)%100 < wants;
        const reason = person.occupation === "unemployed" ? "income" : "independence";
        person.state.underworldWorkChoice091 = {choice: decision ? "accept":"decline",
            reason, day:S.day(), adultAtDecision:true};
        if(!decision && setup.EventLedger && typeof S.emit === "function")
            S.emit("adultOccupationOfferDeclined091",[person.id],
                {offer:"occupationChange",voluntary:false},[person.id]);
        return decision;
    };
    S.ensureWorkers = function (population) {
        if (!Array.isArray(population) || !population.length) return 0;
        let deficit = 3 - S.workerCount(population);
        if (deficit <= 0) return 0;
        const counts = {};
        for (const person of population) if (person && person.alive!==false && Number(person.age)>=18)
            counts[person.occupation]=(counts[person.occupation]||0)+1;
        const eligible=population.filter(p=>p && p.alive!==false && Number(p.age)>=21 && Number(p.age)<=60
            && p.sex==="female" && !p.specialRole && !p.councilRole
            && !p.state?.departedFromBastion && !p.state?.expeditionAwayId && !p.state?.investigationMissing
            && !p.state?.underworldMinorHistory091 && !S.minorHistory091()[p.id]
            && ["unemployed","server","vendor","porter","laborer","worker"].includes(p.occupation)
            && (counts[p.occupation]||0)>(Number(setup.NPC.MINIMUM_OCCUPATIONS[p.occupation])||0)
            && !Object.keys(p).some(key=>/Supervisor$/.test(key)&&p[key]===true));
        eligible.sort((a,b)=> {
            const pref=p=>(p.occupation==="unemployed"?0:1)+(Number(p.homeLocation)===10?0:2);
            return pref(a)-pref(b)||hash("escort073:"+a.id)-hash("escort073:"+b.id)||String(a.id).localeCompare(String(b.id));
        });
        let recruited=0;
        for (const person of eligible) {
            if (deficit<=0) break;
            const previous=person.occupation;
            if ((counts[previous]||0)<=(Number(setup.NPC.MINIMUM_OCCUPATIONS[previous])||0))continue;
            if (!S.workChoice(person)) continue; // Her decision cannot be overridden by a quota.
            counts[previous]--; person.occupation="escort";
            person.workLocation=10;
            person.state=person.state||{};
            person.state.underworldWorkTransition073={day:S.day(),from:previous,
                voluntary:true,reason:person.state.underworldWorkChoice091.reason};
            if (person.knowledge && Number(person.knowledge.occupationLevel)>=2)
                person.knowledge.occupationLevel=1; // The player learns the new occupation through conversation.
            const transitions=S.state().workers.transitions;
            transitions.push({id:person.id,day:S.day(),from:previous,voluntary:true});
            if (transitions.length>12) transitions.shift();
            if (setup.EventLedger) S.emit("adultOccupationChange073",[person.id],
                {from:previous,to:"escort",voluntary:true,
                    reason:person.state.underworldWorkChoice091.reason},[person.id]);
            recruited++; deficit--;
        }
        return recruited;
    };
    // A generated population and an older saved population use the same
    // in-world residents. No additional anonymous sex workers are spawned.
    const previousGenerate=setup.Extensions.current("NPC.generatePopulation");
    setup.Extensions.wrap("NPC.generatePopulation", "district.lower-district.underworld-society", function (...args) {
        const population=previousGenerate.apply(this,args);
        S.trackYouth091(population);
        S.ensureWorkers(population);
        return population;
    });
    const previousPopulation=setup.Extensions.current("NPC.ensurePopulation");
    const workforceCache=new WeakMap();
    setup.Extensions.wrap("NPC.ensurePopulation", "district.lower-district.underworld-society", function (...args) {
        const population=previousPopulation.apply(this,args);
        if(Array.isArray(population)) {
            S.trackYouth091(population);
            const cached=workforceCache.get(population);
            if(!cached || cached.some(person => person.alive===false || person.state?.departedFromBastion
                || person.state?.investigationMissing || person.occupation!=="escort")) {
                S.ensureWorkers(population);
                workforceCache.set(population,population.filter(p=>p&&p.alive!==false&&Number(p.age)>=18
                    && p.sex==="female"&&p.occupation==="escort"&&!p.state?.departedFromBastion&&!p.state?.investigationMissing).slice(0,3));
            }
        }
        return population;
    });
    const previousMarkDead=setup.Extensions.current("NPCState.markDead");
    setup.Extensions.wrap("NPCState.markDead", "district.lower-district.underworld-society", function (...args) {
        const outcome=previousMarkDead.apply(this,args);
        if(outcome&&setup.NPCState.population)S.ensureWorkers(setup.NPCState.population());
        return outcome;
    });
    S.emit = function (type,actors,truth,witnesses,publicKnowledge=false) {
        if(!setup.EventLedger)return null;
        const s=S.state(),id=`underworld073:${type}:${++s.nextEvent}`;
        return setup.EventLedger.emit({id,source:"underworldSociety073",family:"underworldSociety",
            type,actorIds:(actors||[]).filter(Boolean),witnessIds:(witnesses||[]).filter(Boolean),
            knownTo:publicKnowledge?["player"]:[],truth:truth||{},locationId:10});
    };
    S.staff = function () {
        const s=S.state(),crew=S.crew();
        const valid=new Set(crew.map(p=>p.id));
        for(const id of Object.keys(s.gang))if(!valid.has(id))delete s.gang[id];
        for(const person of crew)if(!s.gang[person.id]){
            const persona=person.personality||{};
            const ambition=Math.max(0,Math.min(100,Math.floor(Number(persona.ambition ?? persona.dominance ?? 40)+hash("amb073:"+person.id)%18)));
            const loyalty=Math.max(5,Math.min(90,Math.floor(38+(Number(persona.discipline)||30)/5+hash("loy073:"+person.id)%24)));
            s.gang[person.id]={loyalty,ambition,resentment:0,discretion:30+hash("disc073:"+person.id)%50,
                contacts:0, lastActionDay:0, favors:0, disloyal:false};
        }
        if(!s.deputyId||!valid.has(s.deputyId))s.deputyId=crew.slice().sort((a,b)=>
            s.gang[b.id].loyalty-s.gang[a.id].loyalty||String(a.id).localeCompare(String(b.id)))[0]?.id||null;
        // Gang membership can change after a housing-racket resolution or a coup.
        // A departed rival cannot continue to gate missions or reconciliation.
        if(s.seedCrewId&&!valid.has(s.seedCrewId))s.seedCrewId=null;
        if(!s.seedCrewId&&crew.length>1){
            const dissenter=crew.filter(p=>p.id!==s.deputyId).slice().sort((a,b)=>
                s.gang[b.id].ambition-s.gang[a.id].ambition||String(a.id).localeCompare(String(b.id)))[0];
            if(dissenter){s.seedCrewId=dissenter.id;
                const deputy=U.person(s.deputyId);
                if(deputy&&setup.NPC.addMutualRole)setup.NPC.addMutualRole(dissenter,deputy,"rival","rival",
                    {affinity:-22,trust:-18,resentment:21,secret:true},{affinity:-16,trust:-13,resentment:13,secret:true});
            }
        }
        return crew;
    };
    S.nightlyMember = function () {
        const crew=S.staff();
        if(!crew.length)return null;
        return crew.slice().sort((a,b)=>hash("bar073:"+S.day()+":"+a.id)-hash("bar073:"+S.day()+":"+b.id))[0];
    };
    // Integrate arrival with the NPC schedule's world-time update, not with
    // drawing the bar menu. A person can be injured, absent or on expedition.
    setup.NPCScheduleHooks.register("underworld.barRoster073", 10, function () {

        const clock=setup.WorldState.clock();
        const minute=Number(clock.hour)*60+Number(clock.minute);
        if(minute>=360)return;
        const scheduled=S.nightlyMember();
        if(!alive(scheduled)||scheduled.state?.illness?.severity>=40||scheduled.state?.injury?.severity>=40)return;
        scheduled.state=scheduled.state||{};
        scheduled.state.currentLocation=10;
        scheduled.state.currentVenue=null;
        scheduled.state.activity="socialising";
        scheduled.state.underworldBarVisit073=S.day();
        return;
    });
    S.barRoster = function (id,count,patrons) {
        if(id!=="bar"||!count||!Array.isArray(patrons))return patrons;
        const crew=S.staff(),member=S.nightlyMember();
        const scheduled=alive(member)&&member.state
            && member.state.underworldBarVisit073===S.day()
            && Number(member.state.currentLocation)===10?member:null;
        // Do not accept an accidental random draw of an absent gang member.
        // Only the gang member assigned to an actual scheduled visit can be
        // part of this evening's real bar population.
        const ordinary=patrons.filter(p=>!crew.some(c=>c.id===p.id)||
            (scheduled&&scheduled.id===p.id));
        if(!scheduled||ordinary.some(p=>p.id===scheduled.id))return ordinary;
        return ordinary.slice(0,Math.max(0,count-1)).concat([scheduled]);
    };
    S.weeklyPayment = function () {
        const s=S.state(),boss=U.boss();
        if(!alive(boss)||U.ensure().status==="leader")return;
        if(S.day()<=s.protectionUntil)return;
        const cost=5;
        const wallet=setup.SocialActions.ensureProfile(boss);
        const available=money(wallet.wallet);
        const fromTreasury=Math.min(cost,s.treasury);
        const fromBoss=Math.min(cost-fromTreasury,available);
        if(fromTreasury+fromBoss<cost){
            if(s.protectionFailDay!==S.day()){
                s.protectionFailDay=S.day();
                S.emit("protectionUnpaid073",[boss.id],{due:cost},[boss.id]);
            }
            return;
        }
        s.treasury-=fromTreasury;wallet.wallet-=fromBoss;
        const receiver=(setup.NPC.ensurePopulation()||[]).find(p=>alive(p)&&["official","secretary"].includes(p.occupation)&&p.id!==boss.id);
        if (!receiver) {
            // No real intermediary: restore both purses instead of destroying tokens.
            s.treasury += fromTreasury; wallet.wallet += fromBoss;
            s.protectionFailDay = S.day();
            return;
        }
        setup.SocialActions.ensureProfile(receiver).wallet+=cost;
        s.protectionUntil=S.day()+6;s.protectionSpent+=cost;
        S.emit("protectionMaintained073",[boss.id,receiver&&receiver.id],{amount:cost,until:s.protectionUntil},[boss.id,receiver&&receiver.id]);
    };
    const priorProtected=E.protectedFromList;
    E.protectedFromList=function (person) {
        if(!alive(person)||S.day()>S.state().protectionUntil)return false;
        // The old boss's bargain does not automatically outlive his rule.
        // A player-led network can still buy protection, but must fund it
        // through an actual order to an actual Council intermediary.
        if(U.ensure().status==="leader") {
            if(!S.crew().some(member=>member.id===person.id))return false;
            const week=Math.floor((S.day()-1)/7);
            return hash("protection073:"+week+":"+person.id)%100<72;
        }
        if (!priorProtected.call(E,person)) return false;
        // A real bribe may fail. The result is stable within each seven-day
        // List week and does not depend on whether the player has found the gang.
        const week = Math.floor((S.day() - 1) / 7);
        return hash("protection073:" + week + ":" + person.id) % 100 < 72;
    };
    const priorSelect=setup.BurnerPopulation&&setup.BurnerPopulation.selectDetailed;
    if(priorSelect)setup.BurnerPopulation.selectDetailed=function (...args){
        S.weeklyPayment();return priorSelect.apply(this,args);
    };
    S.relativeImpact = function (person,amount,kind) {
        const kin=C.closeKin(person),loss=money(amount);
        if(loss>=6&&setup.NPCEconomy){
            for(const relative of kin.filter(p=>Number(p.age)>=18 && person.householdId && p.householdId===person.householdId)){
                const e=setup.NPCEconomy.ensure(relative);
                if(e)e.foodStock=Math.max(0,(Number(e.foodStock)||0)-1);
            }
        }
        S.emit("familyStrain073",[person.id,...kin.map(p=>p.id)],{kind,loss,fromMafia:true,perpetratorKnown:false},[person.id,...kin.map(p=>p.id)]);
    };
    S.dailyOperation = function () {
        const s=S.state(),crew=S.staff(),boss=U.boss();
        if(!crew.length||!alive(boss)&&U.ensure().status!=="leader")return false;
        // Independent actions have a sparse cadence and consume actual cash.
        if(S.day()%3!==0)return false;
        const executor=crew[hash("actor073:"+S.day())%crew.length];
        const profile=s.gang[executor.id],roll=hash("operation073:"+S.day()+":"+executor.id)%5;
        const pool=(setup.NPC.ensurePopulation()||[]).filter(p=>alive(p)&&p.id!==executor.id&&p.id!==boss?.id
            && Number(p.homeLocation)===10&&!crew.some(c=>c.id===p.id)
            && !E.isBeloved(p));
        const target=pool[hash("target073:"+S.day())%pool.length];
        if(!target)return false;
        const wallet=setup.SocialActions.ensureProfile(target),executorWallet=setup.SocialActions.ensureProfile(executor);
        let type="",taken=0;
        if(roll===0||roll===1) {
            taken=Math.min(money(wallet.wallet),roll===0?3:5);
            if(!taken)return false;
            wallet.wallet-=taken;
            const share=Math.floor(taken/2);
            executorWallet.wallet+=share;s.treasury+=taken-share;
            type=roll===0?"collection":"theft";
            S.relativeImpact(target,taken,type);
        } else if(roll===2) {
            const gift=Math.min(3,s.treasury);
            if(!gift)return false;
            s.treasury-=gift;wallet.wallet+=gift;type="protection";taken=gift;
        } else if(roll===3) {
            const other=crew.find(p=>p.id!==executor.id);
            if(!other)return false;
            const rival=s.gang[other.id];
            rival.resentment=Math.min(100,rival.resentment+3);
            profile.resentment=Math.min(100,profile.resentment+2);
            setup.NPC.addRole(executor,other.id,"rival",{affinity:-2,trust:-3,secret:true});
            type="internalDispute";
        } else {
            const gain=Math.min(2,money(executorWallet.wallet));
            if(!gain)return false;
            executorWallet.wallet-=gain;s.treasury+=gain;type="contribution";taken=gain;
        }
        s.operations++;profile.lastActionDay=S.day();
        if(type==="protection")setup.NPC.addRole(target,executor.id,"protectedBy",{trust:5,affinity:3});
        S.emit("autonomous"+type+"073",[executor.id,target.id],{amount:taken,operation:type,independent:true},[executor.id,target.id]);
        const entry={day:S.day(),type,actorId:executor.id,targetId:target.id,amount:taken};
        s.stories.push(entry);if(s.stories.length>24)s.stories.shift();
        return true;
    };
    S.dailyTensions = function () {
        const s=S.state(),crew=S.staff();
        if(!crew.length)return;
        const boss=U.boss();
        const career=U.ensure();
        for(const person of crew){
            const record=s.gang[person.id];
            if(career.status==="leader"&&career.takeover&&record.ambition>65)record.resentment=Math.min(100,record.resentment+2);
            if(career.status==="member"&&career.grade>=2&&record.ambition>70
                && person.id===s.seedCrewId)record.resentment=Math.min(100,record.resentment+1);
            if(record.resentment>=65&&!record.disloyal){
                record.disloyal=true;
                S.emit("internalOpposition073",[person.id,boss&&boss.id],{hidden:true,resentment:record.resentment},[person.id]);
            }
        }
    };
    S.pulse = function () {
        const s=S.state(),day=S.day();
        if(s.lastPulseDay>=day)return false;
        if(!setup.NPCState.population().length)return false;
        s.lastPulseDay=day;
        S.ensureWorkers(setup.NPC.ensurePopulation());
        S.staff();
        S.weeklyPayment();
        S.dailyTensions();
        S.dailyOperation();
        S.leaderTribute();
        return true;
    };
    // v0.3.93: under a player parrain each crew member hands in a small daily
    // tribute from their own real purse, as they did to the old boss. A member
    // keeps enough to live on; resentful members pay less willingly.
    S.LEADER_TRIBUTE=3;
    S.leaderTribute = function () {
        const s=S.state();
        if(U.ensure().status!=="leader")return 0;
        let total=0;
        for(const member of S.staff()){
            const wallet=setup.SocialActions.ensureProfile(member),record=s.gang[member.id]||{};
            if(money(wallet.wallet)<8||Number(record.resentment)>70)continue;
            const due=Math.min(S.LEADER_TRIBUTE,money(wallet.wallet)-6);
            if(due<=0)continue;
            wallet.wallet-=due;s.treasury+=due;total+=due;
        }
        s.lastLeaderTribute=total;
        return total;
    };
    if(setup.WorldTimeHooks)setup.WorldTimeHooks.register("underworldSociety073",()=>S.pulse(),18);
    const priorReport=U.reportMission;
    U.reportMission=function (...args) {
        const before=U.ensure(),mission=before.mission,completed=before.jobsCompleted,
            tribute=before.totalTribute;
        const result=priorReport.apply(this,args);
        if(!result)return result;
        const gain=Math.max(0,U.ensure().totalTribute-tribute);
        if(gain)S.state().treasury+=gain;
        if(U.ensure().jobsCompleted>completed){
            const s=S.state();
            for(const member of S.staff()){
                const r=s.gang[member.id];
                r.loyalty=Math.min(100,r.loyalty+(member.id===s.deputyId?1:0));
            }
        }
        return result;
    };
    S.support = function () {
        const s=S.state(),crew=S.staff(),career=U.ensure();
        if(career.status!=="member")return 0;
        const average=crew.length?crew.reduce((total,p)=>total+money(s.gang[p.id].loyalty)
            -money(s.gang[p.id].resentment),0)/crew.length:0;
        return Math.round(average+(career.jobsCompleted*2)+Math.min(20,career.totalTribute/5));
    };
    const priorCanPromote=U.canPromote;
    U.canPromote=function () {
        if(!priorCanPromote.call(this))return false;
        // Senior roles require actual support in addition to the existing
        // objective work and tribute; this cannot be bought with a UI click.
        return U.ensure().grade<2||S.support()>=35;
    };
    S.rival = () => U.person(S.state().seedCrewId);
    S.inspectWhisper = function (person) {
        if(!alive(person)||!E.isNetworkPerson(person))return {text:copy("unknown")};
        // Network people include the boss, who is deliberately NOT in the
        // rank-and-file gang registry. A valid conversation must never read
        // a gang grievance from an absent record (or invent an insider view).
        const s=S.state();
        if(!s.lastWhisperDay||typeof s.lastWhisperDay!=="object")s.lastWhisperDay={};
        if(s.lastWhisperDay[person.id]===S.day())return{text:copy("tomorrow")};
        S.staff(); // Initialize real crew records only, not a record for the boss.
        const record=s.gang[person.id]||null;
        s.lastWhisperDay[person.id]=S.day();
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        const resentment=record ? Math.max(0,Number(record.resentment)||0) : 0;
        const result=setup.InteractionResolution.resolve(person,{action:"underworld073TalkLoyalty",context:"social",
            difficulty:10+Math.max(0,resentment/20),skills:["persuasion","observation","streetwise"],randomRange:9,threshold:0,slope:2});
        if(!result.success)return{text:copy("evasions")};
        if(!record)return{text:copy("whisperLeader",{name:U.name(person)})};
        return{text:copy(resentment>30?"whisperDanger":"whisperCalm",{name:U.name(person)})};
    };
    S.askForWorkRumour = function (person) {
        if(!alive(person))return {text:copy("unknown")};
        const s=S.state(),items=s.stories.filter(item=>item.actorId===person.id||item.targetId===person.id);
        if(!items.length)return{text:copy("noRumour")};
        const last=items[items.length-1];
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        s.rumors++;
        const code=last.type==="theft"?"rumourTheft":last.type==="collection"?"rumourCollection"
            :last.type==="protection"?"rumourHelp":"rumourDispute";
        if(last.actorId===person.id || last.targetId===person.id){
            // A firsthand account teaches the player this SPECIFIC event,
            // never the whole secret database or culprit by default.
            S.emit("heardStreetRumour073",[person.id],{eventDay:last.day,
                kind:last.type,reportedBy:person.id,perpetratorUnknown:true},[person.id],true);
        }
        return {text:copy(code,{name:U.name(U.person(last.targetId))})};
    };
    S.official = () => (setup.NPC.ensurePopulation()||[]).filter(p=>alive(p)&&["official","secretary"].includes(p.occupation))
        .sort((a,b)=>hash("office073:"+a.id)-hash("office073:"+b.id))[0]||null;
    S.memberOrder = function (type) {
        const s=S.state(),career=U.ensure();
        if(career.status!=="leader")return false;
        if(s.management.lastOrders[type]===S.day())return false;
        const crew=S.staff(),deputy=U.person(s.deputyId),member=alive(deputy)?deputy:crew[0];
        if(!member)return false;
        const candidates=(setup.NPC.ensurePopulation()||[]).filter(p=>alive(p)&&p.id!==member.id&&p.id!==s.deputyId
            && Number(p.homeLocation)===10&&!E.isNetworkPerson(p));
        const target=candidates.length?candidates[hash("order073:"+type+":"+S.day())%candidates.length]:null;
        const recipient=target||U.person(E.state().favoriteId);
        if(!recipient)return false;
        let result=false,amount=0;
        if(type==="relief") {
            amount=Math.min(6,s.treasury);
            if(!amount)return false;
            s.treasury-=amount;
            setup.SocialActions.ensureProfile(recipient).wallet+=amount;
            setup.NPC.addRole(recipient,member.id,"protectedBy",{trust:8,affinity:5});
            result=true;
        } else if(type==="collect") {
            const wallet=setup.SocialActions.ensureProfile(recipient);
            amount=Math.min(5,money(wallet.wallet));
            if(!amount)return false;
            wallet.wallet-=amount;
            s.treasury+=amount;
            S.relativeImpact(recipient,amount,"leaderCollection");
            result=true;
        } else if(type==="bribe") {
            const official=S.official();
            amount=Math.min(6,s.treasury);
            if(!official||amount<6)return false;
            s.treasury-=amount;
            setup.SocialActions.ensureProfile(official).wallet+=amount;
            s.protectionUntil=Math.max(s.protectionUntil,S.day()+6);
            setup.NPC.addRole(official,member.id,"secretContact",{trust:3,secret:true});
            S.emit("politicalArrangement073",[member.id,official.id],{cost:amount,hidden:true},[member.id,official.id]);
            result=true;
        } else if(type==="peace") {
            const rival=S.rival(),g=rival&&s.gang[rival.id];
            if(!g)return false;
            g.resentment=Math.max(0,g.resentment-12);
            g.loyalty=Math.min(100,g.loyalty+4);
            result=true;
        }
        if(!result)return false;
        s.management.lastOrders[type]=S.day();
        setup.GameTime.advance(45,{source:"social",spontaneousOpportunity:false});
        S.emit("leaderOrder073",[member.id,recipient.id],{type,amount},[member.id],true);
        s.lastAction={day:S.day(),type,amount};
        return true;
    };
    S.chooseDeputy = function () {
        const s=S.state(),career=U.ensure();
        if(career.status!=="leader"||s.management.lastOrders.deputy===S.day())return false;
        const crew=S.staff();if(!crew.length)return false;
        const i=Math.max(0,crew.findIndex(p=>p.id===s.deputyId));
        const next=crew[(i+1)%crew.length];
        if(!next||next.id===s.deputyId)return false;
        const former=U.person(s.deputyId);
        if(former&&s.gang[former.id])s.gang[former.id].resentment=Math.min(100,s.gang[former.id].resentment+12);
        s.deputyId=next.id;s.gang[next.id].loyalty=Math.min(100,s.gang[next.id].loyalty+9);
        s.management.lastOrders.deputy=S.day();
        S.emit("deputyChosen073",[next.id,former&&former.id],{newDeputy:next.id,oldDeputy:former&&former.id},[next.id,former&&former.id],true);
        return true;
    };
    S.leaveMafia = function () {
        const career=U.ensure(),s=S.state();
        if(career.status!=="member"||career.mission)return false;
        // A freely chosen resignation is not a punishment or a failed coup.
        // It must remain distinguishable after serialization and cannot grant a pass.
        career.status="resigned";career.grade=-1;setup.WorldState.setEmployment("none");
        s.lastAction={day:S.day(),type:"resigned"};
        for(const person of S.staff())s.gang[person.id].resentment=Math.min(100,s.gang[person.id].resentment+5);
        U.emit("resigned073",[career.bossId],{leftVoluntarily:true});
        U.syncTask();return true;
    };
    S.grantProtection = function (person) {
        const s=S.state();
        if(U.ensure().status!=="leader"||!alive(person)||E.isNetworkPerson(person)||s.treasury<4
            || (Number(person.playerRelation?.familiarity)||0)<10)return {text:copy("unknown")};
        const record=s.management.lastOrders;
        const key="aid:"+person.id;
        if(record[key]===S.day())return {text:copy("tomorrow")};
        record[key]=S.day();s.treasury-=4;
        setup.SocialActions.ensureProfile(person).wallet+=4;
        setup.SocialActions.changeRelation(person,{familiarity:2,trust:8,affinity:3});
        setup.NPC.addRole(person,S.state().deputyId||person.id,"protectedBy",{trust:6});
        S.emit("householdProtectedByPlayer073",[person.id],{paid:4,voluntary:true},[person.id],true);
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        return {text:copy("protectionGranted")};
    };
    S.verifyContract = function (person) {
        const m=U.ensure().mission,s=S.state();
        if(!m||m.kind!=="hit"||m.done||m.targetId!==person?.id||!alive(person)
            ||s.investigations[m.id])return {text:copy("unknown")};
        const success=setup.InteractionResolution.resolve(person,{action:"underworld073ContractInquiry",context:"social",
            difficulty:11,skills:["observation","persuasion","streetwise"],randomRange:9,threshold:0,slope:2}).success;
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        s.investigations[m.id]={day:S.day(),success,actorId:person.id};
        if(Object.keys(s.investigations).length>24){
            for(const key of Object.keys(s.investigations).slice(0,-24))delete s.investigations[key];
        }
        S.emit("contractInvestigated073",[person.id],{missionId:m.id,foundConflict:success},[person.id],true);
        if(success)setup.SocialActions.changeRelation(person,{trust:3,familiarity:3});
        return {text:copy(success?"contractRevealed":"contractUnclear")};
    };
    // The original career remains authoritative for actual missions, payments
    // and the coup. A murder order may be investigated or refused, not solved
    // by accepting a different mission on the side.
    if(setup.ConversationProviders&&setup.ConversationProviders.register)setup.ConversationProviders.register({
        id:"underworld073",priority:46,
        actionGroups(person) {
            if(!alive(person))return [];
            const actions=[];
            if(E.isNetworkPerson(person)&&(E.introduced()||E.exSmuggler()))
                actions.push({id:"underworld073:whisper",labelKey:"underworld073.askLoyalty",cssClass:"is-discussion"});
            if(S.state().stories.some(e=>e.actorId===person.id||e.targetId===person.id))
                actions.push({id:"underworld073:rumour",labelKey:"underworld073.askRumour",cssClass:"is-discussion"});
            if(U.ensure().status==="leader"&&S.state().treasury>=4
                && !E.isNetworkPerson(person)&&(Number(person.playerRelation?.familiarity)||0)>=10)
                actions.push({id:"underworld073:aid",labelKey:"underworld073.askAid",cssClass:"is-friendly"});
            const m=U.ensure().mission;
            if(m&&m.kind==="hit"&&!m.done&&m.targetId===person.id&&!S.state().investigations[m.id])
                actions.push({id:"underworld073:verify",labelKey:"underworld073.askProof",cssClass:"is-discussion"});
            return actions.length?[{headingKey:"conversation.category.discussion",actions}]:[];
        },
        resolveAction(person,id) {
            if(id==="underworld073:whisper")return S.inspectWhisper(person);
            if(id==="underworld073:rumour")return S.askForWorkRumour(person);
            if(id==="underworld073:verify")return S.verifyContract(person);
            if(id==="underworld073:aid")return S.grantProtection(person);
            return undefined;
        }
    });
    const oldRender=U.renderMission;
    U.renderMission=function (content) {
        oldRender.call(U,content);
        const career=U.ensure(),s=S.state();
        if(career.status==="leader") {
            U.renderText(content,"underworld073.leaderOverview",{treasury:s.treasury, deputy:U.name(U.person(s.deputyId)),operations:s.operations});
            U.renderText(content,S.day()<=s.protectionUntil?"underworld073.shieldActive":"underworld073.shieldExpired",{day:s.protectionUntil});
            for(const type of ["relief","collect","bribe","peace"]) {
                if(s.management.lastOrders[type]===S.day())continue;
                U.button(content,"underworld073.order."+type,()=>S.memberOrder(type));
            }
            U.button(content,"underworld073.order.deputy",()=>S.chooseDeputy());
        } else if(career.status==="member") {
            U.renderText(content,"underworld073.memberOverview",{support:S.support(),treasury:s.treasury});
            if(!career.mission)U.button(content,"underworld073.resign",()=>S.leaveMafia());
        }
    };
})(setup.UnderworldSociety);
