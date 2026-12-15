"use strict";
/* v0.2.077 — the existing gaming house is a small living institution.
 * Named adult employees and gamblers, saved debts, paid wages, wear, events,
 * confidential information, and skimming. Nothing here creates NPCs or money.
 * The player sees only facts learned at the club; a secret embezzlement is not
 * magically known to the boss until a credible audit or witness discovers it.
 */
setup.GamingSociety = setup.GamingSociety || {};
(function (Q) {
    const U=setup.UnderworldCareer, S=setup.UnderworldSociety;
    const V=setup.UnderworldVenues, G=setup.GamingManagement;
    const M=setup.GamingSupplies;
    const n=(v,lo=0,hi=999999)=>Math.max(lo,Math.min(hi,Math.floor(Number(v)||0)));
    const hash=x=>Math.abs(setup.Utils.stringHash(String(x)));
    const day=()=>U.day();
    const t=(key,args)=>setup.t("underworld077."+key,args||{});
    const roles=Object.freeze({dealer:{max:2,cost:6,wage:2},accountant:{max:1,cost:8,wage:3},host:{max:2,cost:5,wage:2}});
    const alive=p=>Boolean(U.adult(p)&&p.alive!==false&&!p.state?.departedFromBastion&&!p.state?.expeditionAwayId);
    const wallet=p=>setup.SocialActions.ensureProfile(p);
    const cash=()=>S.state().treasury;
    const boss=()=>U.boss();
    const valid=()=>V.clubEligible();
    const tableIds=["roulette","cards","bones"];
    Q.roles=roles;
    Q.state=function () {
        const q=setup.PlayerState.ensureObject("underworldGaming077",{
            version:1,staff:{dealer:[],accountant:[],host:[]},orientation:"mixed",
            lastHireDay:0,lastPolicyDay:0,lastNightDay:0,maintenance:{roulette:0,cards:0,bones:0},
            lastRepair:{},special:{day:0,kind:null,cost:0},lastSpecialDay:0,
            debt:[],nextDebt:0,debtWrites:0,lastDebtAction:{},
            skimmed:0,unexplained:0,covered:0,exposed:0,lastSkimDay:0,lastCoverDay:0,
            fraudWitnessId:null,closureUntil:0,raids:0,lastRaidDay:0,lastIncidentDay:0,
            incident:null,lastResult:null,history:[],nextSerial:0,
            managerWarning:0,lastWarningDay:0,reviewDue:0,lastReviewDay:0,lastReviewResolution:null,
            lastNightWages:0,lastAttendance:0,totalStaffWages:0,rumourDay:0
        });
        if(!q.staff||typeof q.staff!=="object"||Array.isArray(q.staff))q.staff={};
        for(const role of Object.keys(roles)){
            if(!Array.isArray(q.staff[role]))q.staff[role]=[];
            q.staff[role]=[...new Set(q.staff[role].filter(id=>typeof id==="string"&&id))].slice(0,roles[role].max);
        }
        for(const f of ["maintenance","lastRepair","lastDebtAction"])if(!q[f]||typeof q[f]!=="object"||Array.isArray(q[f]))q[f]={};
        for(const id of tableIds)q.maintenance[id]=n(q.maintenance[id],0,100);
        for(const f of ["debt","history"])if(!Array.isArray(q[f]))q[f]=[];
        q.debt=q.debt.filter(v=>v&&typeof v==="object"&&typeof v.id==="string"&&n(v.due)>0).slice(-24);
        q.history=q.history.slice(-14);
        if(!["mixed","popular","exclusive","discreet"].includes(q.orientation))q.orientation="mixed";
        if(!q.special||typeof q.special!=="object")q.special={day:0,kind:null,cost:0};
        q.closureUntil=n(q.closureUntil);
        q.unexplained=n(q.unexplained);q.exposed=n(q.exposed);
        q.version=1;
        return q;
    };
    Q.closed=()=>day()<=Q.state().closureUntil;
    Q.active=(role)=>{
        const q=Q.state();return (roles[role]?q.staff[role]:[]).map(U.person).filter(alive);
    };
    Q.staffIds=()=>new Set(Object.keys(roles).flatMap(role=>Q.state().staff[role]));
    Q.candidate=function (role) {
        if(!roles[role])return null;
        const used=Q.staffIds();
        const gang=new Set(S.staff().map(p=>p.id));
        const eligible=setup.NPC.ensurePopulation().filter(p=>alive(p)&&p.id!==boss()?.id
            &&!used.has(p.id)&&!gang.has(p.id)&&!p.councilRole&&!p.specialRole
            &&Number(p.state?.injury?.severity||0)<40&&Number(p.state?.illness?.severity||0)<40
            &&["unemployed","server","vendor","merchant","worker","porter","laborer","clerk","artisan","cleaner"].includes(p.occupation));
        const preferred={dealer:["clerk","vendor","merchant"],accountant:["clerk","merchant"],host:["server","vendor"]}[role];
        eligible.sort((a,b)=>(preferred.includes(a.occupation)?0:1)-(preferred.includes(b.occupation)?0:1)
            ||hash("club077:staff:"+role+":"+a.id)-hash("club077:staff:"+role+":"+b.id)
            ||String(a.id).localeCompare(String(b.id)));
        return eligible[0]||null;
    };
    Q.log=function (kind,actors,values,publicKnowledge=false) {
        const q=Q.state();const fields={...values};
        q.history.push({day:day(),kind,ids:(actors||[]).filter(Boolean),values:fields});
        q.history=q.history.slice(-14);
        S.emit("gaming077"+kind,(actors||[]).filter(Boolean),fields,(actors||[]).filter(Boolean),publicKnowledge);
        return fields;
    };
    Q.hire=function (role) {
        const cfg=roles[role],q=Q.state(),p=Q.candidate(role);
        if(!valid()||!cfg||!p||q.staff[role].length>=cfg.max||q.lastHireDay===day()||cash()<cfg.cost)return false;
        S.state().treasury-=cfg.cost;wallet(p).wallet+=cfg.cost;
        q.staff[role].push(p.id);q.lastHireDay=day();
        p.state=p.state||{};p.state.underworldClubContract077={role,day:day()};
        Q.log("StaffHired",[p.id,V.deputy()?.id],{role,bonus:cfg.cost},true);
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});return true;
    };
    Q.dismiss=function (role,id) {
        const q=Q.state();if(!valid()||!roles[role]||!q.staff[role].includes(id)||q.lastHireDay===day())return false;
        q.staff[role]=q.staff[role].filter(x=>x!==id);q.lastHireDay=day();
        const p=U.person(id);if(p?.state)delete p.state.underworldClubContract077;
        if(alive(p))setup.SocialActions.changeRelation(p,{resentment:6,trust:-3});
        Q.log("StaffDismissed",[id,V.deputy()?.id],{role},true);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});return true;
    };
    Q.quality=function (role) {
        const team=Q.active(role);if(!team.length)return 0;
        return team.reduce((sum,p)=>sum+2+(hash("skill077:"+p.id+":"+role)%4),0);
    };
    Q.integrity=function () {
        const accountants=Q.active("accountant");
        return n(M.state().upgrades.audit*9+G.state().oversight*5
            +accountants.reduce((sum,p)=>sum+5+hash("honest077:"+p.id)%12,0),0,80);
    };
    Q.setOrientation=function (choice) {
        const q=Q.state();if(!valid()||!["mixed","popular","exclusive","discreet"].includes(choice)
            ||choice===q.orientation||q.lastPolicyDay===day())return false;
        q.orientation=choice;q.lastPolicyDay=day();Q.log("Orientation",[V.deputy()?.id],{choice},true);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});return true;
    };
    Q.specialPrice=kind=>({tournament:8,private:12,community:6})[kind]||Infinity;
    Q.hostSpecial=function (kind) {
        const q=Q.state(),amount=Q.specialPrice(kind);
        if(!valid()||!Number.isFinite(amount)||q.lastSpecialDay===day()||cash()<amount
            ||!["tournament","private","community"].includes(kind)||Q.closed())return false;
        if(kind==="private"&&(G.state().lounge<1||Q.active("host").length===0))return false;
        S.state().treasury-=amount;
        const employee=Q.active("host")[0]||Q.active("dealer")[0]||M.actor(13,["server","worker"]);
        if(alive(employee))wallet(employee).wallet+=amount;
        q.special={day:day(),kind,cost:amount};q.lastSpecialDay=day();
        G.state().heat=n(G.state().heat+(kind==="private"?4:kind==="tournament"?6:0),0,100);
        Q.log("SpecialNight",[employee?.id,V.deputy()?.id],{kind,cost:amount},true);
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});return true;
    };
    Q.repair=function (id) {
        const q=Q.state(),storage=M.state().warehouse;
        if(!valid()||!tableIds.includes(id)||q.maintenance[id]<10||q.lastRepair[id]===day()
            ||n(storage.planks)<1||n(storage.nails)<1||cash()<4)return false;
        storage.planks--;storage.nails--;S.state().treasury-=4;
        const artisan=M.actor(13,["artisan","worker","laborer"]);if(alive(artisan))wallet(artisan).wallet+=4;
        q.maintenance[id]=Math.max(0,q.maintenance[id]-45);q.lastRepair[id]=day();
        Q.log("Repair",[artisan?.id,V.deputy()?.id],{kind:id},true);
        setup.GameTime.advance(45,{source:"social",spontaneousOpportunity:false});return true;
    };
    // A loan is real cash transferred to the real client, not a displayed
    // amount of money credited from nowhere. Interest is only a claim until repaid.
    Q.offerCredit=function (personId,amount) {
        const q=Q.state(),p=U.person(personId),value=n(amount,1,12);
        if(!valid()||!alive(p)||!Q.currentIncident("ruined")||q.incident.targetId!==personId
            ||q.debt.some(d=>d.id===personId)||cash()<value)return false;
        S.state().treasury-=value;wallet(p).wallet+=value;
        q.debt.push({id:p.id,due:value+2,principal:value,created:day(),deadline:day()+7,reminders:0});
        q.debt=q.debt.slice(-24);
        setup.SocialActions.changeRelation(p,{trust:4,affinity:2});
        Q.log("Credit",[p.id,V.deputy()?.id],{amount:value,due:value+2},true);
        Q.finishIncident("credit",p.id);return true;
    };
    Q.manageDebt=function (id,action) {
        const q=Q.state(),debt=q.debt.find(d=>d.id===id),p=U.person(id);
        if(!valid()||!debt||!alive(p)||!(["collect","defer","forgive"].includes(action))
            ||q.lastDebtAction[id]===day())return false;
        const account=wallet(p);let paid=0;
        if(action==="collect"){
            paid=Math.min(n(account.wallet),n(debt.due));
            if(paid){account.wallet-=paid;S.state().treasury+=paid;debt.due-=paid;}
            if(!paid){debt.reminders++;setup.SocialActions.changeRelation(p,{resentment:4,trust:-2});}
            if(paid>0&&paid<debt.principal)S.relativeImpact(p,paid,"gamingCredit077");
        }else if(action==="defer"){
            debt.deadline=day()+5;debt.reminders++;
            setup.SocialActions.changeRelation(p,{trust:3});
        }else{
            q.debtWrites+=debt.due;debt.due=0;
            setup.SocialActions.changeRelation(p,{affinity:6,trust:7});
        }
        q.lastDebtAction[id]=day();q.debt=q.debt.filter(d=>d.due>0);
        Q.log("DebtAction",[id,V.deputy()?.id],{action,paid,remaining:debt.due},true);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});return true;
    };
    Q.skim=function (amount) {
        const q=Q.state(),value=n(amount,1,30);
        if(!valid()||Q.closed()||q.lastSkimDay===day()||cash()<value||![5,10,20].includes(value))return false;
        S.state().treasury-=value;setup.Economy.credit(value);
        q.skimmed+=value;q.unexplained+=value;q.lastSkimDay=day();
        // Player's action is a secret; its EventLedger truth has no public witnesses.
        Q.log("Skim",[],{amount:value},false);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});return true;
    };
    Q.coverBooks=function () {
        const q=Q.state(),person=Q.active("accountant")[0]||V.deputy();
        if(!valid()||q.unexplained===0||q.lastCoverDay===day()||q.lastSkimDay!==day())return false;
        q.lastCoverDay=day();
        const result=setup.InteractionResolution.resolve(person,{
            action:"underworld077FalsifyBooks",context:"social",difficulty:11+Math.floor(Q.integrity()/14),
            skills:["streetwise","persuasion","observation"],randomRange:9,threshold:0,slope:2});
        if(result.success){const reduction=Math.max(1,Math.ceil(q.unexplained*.55));
            q.unexplained=Math.max(0,q.unexplained-reduction);q.covered+=reduction;}
        else{q.unexplained+=3;G.state().bossPressure=n(G.state().bossPressure+4,0,100);}
        Q.log("Falsify",[],{success:Boolean(result.success)},false);
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});return true;
    };
    Q.bossTrust=function (delta,resentment=0) {
        const target=boss();if(alive(target))setup.SocialActions.changeRelation(target,{trust:delta,resentment});
    };
    Q.auditFraud=function () {
        const q=Q.state(),g=G.state();if(q.unexplained<3||q.exposed>=q.skimmed)return false;
        const strength=Q.integrity()+Math.floor(g.heat/4)+Math.floor(g.councilTension/5);
        const check=hash("fraud077:"+day()+":"+q.unexplained+":"+q.covered)%100;
        if(check>=Math.min(92,12+strength))return false;
        const uncovered=q.unexplained;
        q.exposed+=uncovered;q.unexplained=0;
        q.fraudWitnessId=Q.active("accountant")[0]?.id||S.official()?.id||null;
        g.bossPressure=n(g.bossPressure+18+Math.floor(uncovered/3),0,100);
        g.councilTension=n(g.councilTension+8,0,100);
        Q.bossTrust(-9,12);q.reviewDue=day();
        Q.log("FraudExposed",[q.fraudWitnessId,boss()?.id],{amount:uncovered},true);
        return true;
    };
    Q.currentIncident=kind=>{
        const e=Q.state().incident;return e&&e.day<=day()&&e.expires>=day()&&(!kind||e.kind===kind)?e:null;
    };
    Q.finishIncident=function (action,targetId=null) {
        const q=Q.state(),e=q.incident;if(!e)return false;
        q.incident=null;q.lastResult={kind:e.kind,action,day:day(),targetId:targetId||e.targetId};
        Q.log("IncidentResolved",[targetId||e.targetId,V.deputy()?.id],{kind:e.kind,action},true);
        return true;
    };
    // People actually attend the place on opening hours; staff are not
    // fabricated each time the panel is drawn.
    setup.NPCScheduleHooks.register("underworld.gamingSociety077", 40, function () {

        if(V.isGamingShift()&&!Q.closed())for(const role of Object.keys(roles))for(const p of Q.active(role)){
            if(Number(p.state?.injury?.severity||0)>=40||Number(p.state?.illness?.severity||0)>=40)continue;
            p.state=p.state||{};p.state.currentLocation=13;p.state.currentVenue="gaming";
            p.state.activity="working";p.state.underworldGamingDuty077=day();
        }
        return;
    });
    // All access routes, including previously opened cards and roulette,
    // honor a closure ordered by the Council.
    const oldCanStart=setup.Extensions.current("UpperDistrict.canStartGamingRound");
    setup.Extensions.wrap("UpperDistrict.canStartGamingRound", "district.upper-district.gaming-society", function (...args) {
        return !Q.closed()&&oldCanStart.apply(this,args);
    });
    const oldPatrons=G.patrons;
    G.patrons=function (...args) {
        if(Q.closed())return [];
        // Someone waiting at the infirmary or badly hurt stays away from the tables.
        const fit=p=>p.state?.activity!=="waitingTreatment"
            &&n(p.state?.illness?.severity)<40&&n(p.state?.injury?.severity)<40;
        const guests=oldPatrons.apply(this,args).filter(p=>n(p.state?.clubBanUntil077)<day()&&fit(p)),q=Q.state();
        const count=guests.length;
        if(!count)return guests;
        const worn=tableIds.reduce((sum,k)=>sum+n(q.maintenance[k]),0);
        const staffBonus=Q.quality("host")+Q.quality("dealer");
        const scale=q.orientation==="popular"?2:q.orientation==="exclusive"?-1:q.orientation==="discreet"?-2:0;
        const penalty=Math.floor(worn/100);
        const extra=q.special.day===day()&&q.special.kind==="tournament"?2:0;
        const capacity=n(count+scale+extra+Math.floor(staffBonus/6)-penalty,0,20);
        if(q.orientation==="exclusive")guests.sort((a,b)=>n(wallet(b).wallet)-n(wallet(a).wallet)
            ||String(a.id).localeCompare(String(b.id)));
        if(capacity<=count)return guests.slice(0,capacity);
        const seen=new Set(guests.map(p=>p.id));
        const more=setup.NPC.ensurePopulation().filter(p=>alive(p)&&Number(p.homeLocation)===13
            &&!seen.has(p.id)&&n(p.state?.clubBanUntil077)<day()&&p.id!==U.boss()?.id
            &&p.id!==V.deputy()?.id&&!Q.staffIds().has(p.id)&&!G.state().guardIds.includes(p.id));
        more.sort((a,b)=>hash("club077:attract:"+day()+":"+a.id)-hash("club077:attract:"+day()+":"+b.id));
        return guests.concat(more).slice(0,capacity);
    };
})(setup.GamingSociety);
