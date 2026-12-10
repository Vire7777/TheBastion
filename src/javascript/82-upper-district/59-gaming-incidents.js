"use strict";
/* v0.2.077: consequences and decisions for the original high-town club.
 * Day-based, bounded, idempotent; unattended events progress without the
 * player. Guard raids can physically close the same gaming house.
 */
(function (Q) {
    const U=setup.UnderworldCareer, S=setup.UnderworldSociety;
    const V=setup.UnderworldVenues, G=setup.GamingManagement;
    const M=setup.GamingSupplies;
    const n=(v,lo=0,hi=999999)=>Math.max(lo,Math.min(hi,Math.floor(Number(v)||0)));
    const hash=x=>Math.abs(setup.Utils.stringHash(String(x)));
    const day=()=>U.day(),t=(key,args)=>setup.t("underworld077."+key,args||{});
    const alive=p=>Boolean(U.adult(p)&&p.alive!==false&&!p.state?.departedFromBastion&&!p.state?.expeditionAwayId);
    const name=p=>p?U.name(p):"";
    const profile=p=>setup.SocialActions.ensureProfile(p);
    const roles=Q.roles;
    Q.isOpen=()=>!Q.closed()&&setup.UpperDistrict.canStartGamingRound();
    Q.damage=function (p,severity,source) {
        if(!alive(p))return false;
        p.state=p.state||{};
        const current=n(p.state.injury?.severity);
        if(current>=severity)return false;
        p.state.injury={type:"assault",severity:n(severity,1,45),remainingMinutes:1800,source};
        if(setup.NPC.setMood)setup.NPC.setMood(p,"anxious",{source});
        return true;
    };
    Q.staffPay=function (closed) {
        const q=Q.state(),s=S.state();let paid=0;
        for(const [role,cfg] of Object.entries(roles)){
            for(const p of Q.active(role)){
                const wages=closed?1:cfg.wage;
                if(s.treasury>=wages){s.treasury-=wages;profile(p).wallet+=wages;paid+=wages;}
                else{
                    // An unpaid worker remembers the club's failure. No wage is minted.
                    p.state=p.state||{};p.state.underworldUnpaid077=n(p.state.underworldUnpaid077)+1;
                    if(p.state.underworldUnpaid077>=3){
                        q.staff[role]=q.staff[role].filter(id=>id!==p.id);
                        delete p.state.underworldClubContract077;
                        Q.log("StaffQuit",[p.id],{role},false);
                    }
                }
            }
        }
        q.totalStaffWages+=paid;q.lastNightWages=paid;
        return paid;
    };
    Q.tickDebt=function () {
        const q=Q.state();
        for(const d of q.debt){
            if(day()<=d.deadline||d.lastWarning===day())continue;
            const p=U.person(d.id);d.lastWarning=day();
            if(!alive(p))continue;
            if((day()-d.deadline)%4===0){
                d.reminders=n(d.reminders)+1;
                setup.SocialActions.changeRelation(p,{resentment:2,trust:-1});
                const loss=Math.min(2,n(profile(p).wallet));
                // A borrower never pays without either an actual collection or
                // a separate, explicit action: these are consequences, not income.
                if(d.reminders>=2)S.relativeImpact(p,Math.max(loss,1),"clubOverdue077");
                Q.log("Overdue",[d.id],{reminders:d.reminders,due:d.due},false);
            }
        }
        q.debt=q.debt.filter(d=>alive(U.person(d.id))&&n(d.due)>0).slice(-24);
    };
    Q.raid=function () {
        const q=Q.state(),g=G.state(),s=S.state();
        if(Q.closed()||day()<=q.lastRaidDay+3||g.heat<69||g.councilTension<62)return false;
        const chance=Math.min(90,12+Math.floor(g.heat/3)+Math.floor(g.councilTension/4)
            -M.state().upgrades.backroom*9-M.state().upgrades.audit*4);
        if(hash("raid077:"+day()+":"+g.heat+":"+g.councilTension)%100>=chance)return false;
        q.raids++;q.lastRaidDay=day();q.closureUntil=day()+Math.min(8,2+q.raids);
        const official=S.official();const amount=Math.min(s.treasury,8+q.raids*4+Math.floor(g.heat/10));
        s.treasury-=amount;if(alive(official))profile(official).wallet+=amount;
        g.bossPressure=n(g.bossPressure+19,0,100);g.heat=n(g.heat-13,0,100);
        g.councilTension=n(g.councilTension+7,0,100);
        q.managerWarning=n(q.managerWarning+1,0,99);q.reviewDue=day();
        const guard=setup.NPC.ensurePopulation().find(p=>alive(p)&&["guard","watchman","soldier"].includes(p.occupation));
        if(alive(guard)&&V.isGamingShift()){
            guard.state=guard.state||{};guard.state.currentLocation=13;
            guard.state.currentVenue="gaming";guard.state.activity="working";
            guard.state.clubRaid077=day();
        }
        if(g.lastNight?.day===day()){
            g.lastNight.fine=n(g.lastNight.fine)+amount;g.lastNight.profit-=amount;
            g.lastNight.treasury=s.treasury;g.lastNight.closedByGuards=true;g.lifetimeNet-=amount;
        }
        setup.CouncilHouse.ensure().suspicion=n(setup.CouncilHouse.ensure().suspicion+6,0,100);
        Q.bossTrust(-7,7);
        Q.log("Raid",[official?.id,guard?.id,U.boss()?.id,V.deputy()?.id],{fine:amount,until:q.closureUntil},true);
        q.lastResult={kind:"raid",action:"closed",day:day(),amount,until:q.closureUntil};
        return amount||true;
    };
    Q.kindFor=function (patron) {
        const g=G.state(),q=Q.state();
        const kinds=["cheating","ruined","brawl","vip","missing","rumour"];
        const roll=hash("case077:"+day()+":"+(patron?.id||"none"))%100;
        if(g.lastNight?.receipts>g.lastNight?.payouts+4&&M.guardScore()<3&&roll<35)return "brawl";
        if(g.lastNight?.receipts>g.lastNight?.payouts&&roll>=35&&roll<55)return "ruined";
        return kinds[roll%kinds.length];
    };
    Q.generateIncident=function () {
        const q=Q.state(),g=G.state();
        if(Q.closed()||q.incident||q.lastIncidentDay===day()||!g.lastNight?.visits||day()%2===0)return false;
        const patrons=G.patrons().filter(alive);
        if(!patrons.length)return false;
        const patron=patrons[hash("target077:"+day())%patrons.length];
        let kind=Q.kindFor(patron);
        let target=patron;
        if(kind==="ruined"){
            const poor=patrons.filter(p=>n(profile(p).wallet)<=7);
            if(poor.length)target=poor[0];else kind="brawl";
        }
        if(kind==="missing")target=Q.active("accountant")[0]||Q.active("dealer")[0]||patron;
        if(kind==="vip"){
            const official=S.official();
            target=official&&patrons.some(p=>p.id===official.id)?official:patrons.slice().sort((a,b)=>
                n(profile(b).wallet)-n(profile(a).wallet))[0]||patron;
        }
        if(kind==="rumour")target=patron;
        q.incident={id:++q.nextSerial,day:day(),expires:day()+2,kind,
            targetId:target.id,otherId:patron.id,seen:false,checked:false,evidence:false};
        q.lastIncidentDay=day();
        // The narrative remains private until the player sees the incident or
        // hears it from a real witness. A club is not an omniscient journal.
        Q.log("IncidentStarted",[target.id],{kind},false);
        return true;
    };
    Q.autoResolve=function () {
        const q=Q.state(),e=q.incident;if(!e||e.expires>=day())return false;
        const p=U.person(e.targetId),g=G.state();
        if(e.kind==="brawl"){
            Q.damage(p,14,"clubBrawl077");g.heat=n(g.heat+7,0,100);
            if(alive(p))setup.SocialActions.changeRelation(p,{resentment:5});
        }
        if(e.kind==="ruined"&&alive(p))S.relativeImpact(p,3,"clubLoss077");
        if(e.kind==="cheating"||e.kind==="missing"){
            const staff=Q.active("dealer")[0]||Q.active("accountant")[0];
            if(alive(staff)&&S.state().treasury>=3){S.state().treasury-=3;profile(staff).wallet+=3;
                Q.log("MissingReceipts",[staff.id],{amount:3},false);}
        }
        if(e.kind==="vip")g.councilTension=n(g.councilTension+4,0,100);
        q.incident=null;
        Q.log("Unattended",[p?.id],{kind:e.kind},false);return true;
    };
    Q.incidentOptions=Object.freeze({
        brawl:["separate","expel","compensate","ignore"],
        cheating:["investigate","warn","expel","ignore"],
        ruined:["credit","help","ban","ignore"],
        vip:["apologize","compensate","refuse","listen"],
        missing:["audit","accuse","ignore","compensate"],
        rumour:["listen","ignore"]
    });
    Q.resolveIncident=function (action) {
        const q=Q.state(),e=Q.currentIncident(),p=U.person(e?.targetId),g=G.state(),s=S.state();
        if(!V.clubEligible()||!e||!alive(p)||!Q.incidentOptions[e.kind]?.includes(action))return false;
        if(action==="credit")return Q.offerCredit(p.id,5);
        if(action==="investigate"||action==="audit"){
            if(e.checked)return false;
            const result=setup.InteractionResolution.resolve(p,{action:"underworld077Inspect:"+e.kind,
                context:"social",difficulty:11,skills:["observation","persuasion","streetwise"],
                randomRange:8,threshold:0,slope:2});
            e.checked=true;e.evidence=Boolean(result.success);
            Q.log("CaseInvestigated",[p.id],{kind:e.kind,evidence:e.evidence},false);
            setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});return true;
        }
        if(action==="separate"){
            const result=setup.InteractionResolution.resolve(p,{action:"underworld077StopBrawl",
                context:"social",difficulty:10,skills:["persuasion","streetwise","strength"],randomRange:9,threshold:0,slope:2});
            if(result.success)setup.SocialActions.changeRelation(p,{trust:4});
            else{Q.damage(p,18,"clubBrawl077");g.heat=n(g.heat+6,0,100);
                setup.Survival.addInjury("bruise",11,{source:"clubBrawl077",skipPermanentCheck:true});}
        }
        if(action==="expel"||action==="ban"){
            setup.SocialActions.changeRelation(p,{resentment:10,trust:-6});g.heat=n(g.heat+3,0,100);
            p.state=p.state||{};p.state.clubBanUntil077=day()+5;
        }
        if(action==="warn")setup.SocialActions.changeRelation(p,{familiarity:1});
        if(action==="help"||action==="compensate"){
            const amount=Math.min(s.treasury,action==="help"?5:4);
            if(amount<1)return false;
            s.treasury-=amount;profile(p).wallet+=amount;
            setup.SocialActions.changeRelation(p,{trust:5,affinity:4});
            if(e.kind==="ruined")S.relativeImpact(p,Math.max(1,amount),"clubRelief077");
        }
        if(action==="accuse"){
            setup.SocialActions.changeRelation(p,{resentment:e.evidence?4:13,trust:-5});
            if(!e.evidence)g.councilTension=n(g.councilTension+5,0,100);
        }
        if(action==="refuse")g.councilTension=n(g.councilTension+5,0,100);
        if(action==="apologize")g.councilTension=n(g.councilTension-3,0,100);
        if(action==="listen"){
            const story=S.state().stories.find(x=>x.actorId===p.id||x.targetId===p.id);
            if(story){S.askForWorkRumour(p);q.rumourDay=day();}
            else setup.SocialActions.changeRelation(p,{familiarity:1});
        }
        if(action==="ignore"&&e.kind==="brawl"){
            Q.damage(p,15,"clubBrawl077");g.heat=n(g.heat+4,0,100);
        }
        Q.finishIncident(action,p.id);
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});return true;
    };
    Q.review=function (action) {
        const q=Q.state(),g=G.state(),s=S.state(),p=U.boss();
        const atBossHome=U.ensure().status==="member"&&U.ensure().grade>=4
            &&Number(setup.WorldState.locationId())===13&&State.passage==="BastionUpperDistrict"
            &&V.bossAtHome();
        if(!(V.clubEligible()||atBossHome)||!q.reviewDue||q.lastReviewDay===day()
            ||!["apologize","repay","argue","defy"].includes(action))return false;
        if(action==="repay"){
            if(setup.Economy.tokens()<15)return false;
            setup.Economy.changeTokens(-15);s.treasury+=15;g.bossPressure=n(g.bossPressure-20,0,100);Q.bossTrust(6,-2);
        }else if(action==="apologize"){
            g.bossPressure=n(g.bossPressure-11,0,100);Q.bossTrust(2,-3);
        }else if(action==="argue"){
            const result=setup.InteractionResolution.resolve(p,{action:"underworld077BossReview",
                context:"social",difficulty:10+Math.floor(g.bossPressure/20),
                skills:["persuasion","observation","streetwise"],randomRange:8,threshold:0,slope:2});
            if(result.success){g.bossPressure=n(g.bossPressure-18,0,100);Q.bossTrust(3);}
            else{g.bossPressure=n(g.bossPressure+10,0,100);Q.bossTrust(-4,5);}
        }else{g.bossPressure=n(g.bossPressure+14,0,100);Q.bossTrust(-7,7);}
        q.lastReviewDay=day();q.lastReviewResolution=action;q.reviewDue=0;
        Q.log("BossReview",[p?.id,V.deputy()?.id],{action,pressure:g.bossPressure},false);
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});return true;
    };
    Q.daily=function () {
        const q=Q.state(),g=G.state(),s=S.state();
        if(q.lastNightDay===day())return false;
        q.lastNightDay=day();
        // The previous v075 and v076 accounting has already run once today.
        const shut=Q.closed();
        const paid=Q.staffPay(shut);
        for(const id of ["roulette","cards","bones"]){
            const used=shut?0:n(g.open[id]);
            q.maintenance[id]=n(q.maintenance[id]+used*(2+Math.max(0,3-Q.quality("dealer")/4)),0,100);
        }
        if(!shut){
            const gProfit=g.lastNight?.profit||0;
            if(q.orientation==="popular")g.heat=n(g.heat+2,0,100);
            if(q.orientation==="exclusive")g.councilTension=n(g.councilTension+2,0,100);
            if(q.orientation==="discreet")g.heat=n(g.heat-3,0,100);
            if(q.special.day===day()&&q.special.kind==="private")g.councilTension=n(g.councilTension+5,0,100);
            if(q.special.day===day()&&q.special.kind==="community")g.heat=n(g.heat-2,0,100);
            if(gProfit>10&&g.heat>45)g.councilTension=n(g.councilTension+2,0,100);
        }
        Q.tickDebt();Q.autoResolve();Q.auditFraud();
        if(!shut)Q.raid();
        if(!Q.closed())Q.generateIncident();
        if(g.bossPressure>=65&&!q.reviewDue){q.reviewDue=day();q.managerWarning++;}
        if(q.reviewDue&&day()>q.reviewDue+4){
            const career=U.ensure();
            if(career.status==="member"&&career.grade>=4){
                career.grade=3;Q.bossTrust(-10,10);
                Q.log("ManagerDismissed",[U.boss()?.id,V.deputy()?.id],{pressure:g.bossPressure},true);
            }
            q.reviewDue=0;
        }
        if(g.lastNight&&g.lastNight.day===day()){
            g.lastNight.staffWages=paid;g.lastNight.profit-=paid;
            g.lastNight.treasury=s.treasury;g.lastNight.closureUntil=q.closureUntil;
            g.lifetimeNet-=paid;
        }
        return true;
    };
    const oldSettle=G.settleDay;
    G.settleDay=function (...args) {
        const q=Q.state(),g=G.state();let done;
        if(Q.closed()){
            if(g.lastDay>=day()||!setup.NPCState.population().length)return false;
            g.lastDay=day();g.lastNight={day:day(),visits:0,receipts:0,payouts:0,wages:0,profit:0,
                fine:0,inspection:false,treasury:S.state().treasury,closed:true};
            g.history.push(g.lastNight);g.history=g.history.slice(-14);
            M.processOrders();done=true;
        }else done=oldSettle.apply(this,args);
        if(done)Q.daily();return done;
    };
    const oldDisplay=G.display;
    G.display=function (container) {
        oldDisplay.call(this,container);
        if(V.clubEligible())Q.render(container);
    };
    Q.render=function (container) {
        const q=Q.state(),g=G.state(),s=S.state(),section=document.createElement("section");
        section.className="district-actions central-action-group underworld-gaming-society-077";
        const h=document.createElement("h2");h.textContent=t("title");section.appendChild(h);
        const intro=document.createElement("p");intro.textContent=t("summary",{
            style:t("orientation."+q.orientation),staff:Object.values(q.staff).reduce((a,b)=>a+b.length,0),
            wear:Math.max(...Object.values(q.maintenance)),debts:q.debt.length,pressure:g.bossPressure,
            closure:Math.max(0,q.closureUntil-day()),heat:g.heat,cash:s.treasury});section.appendChild(intro);
        const controls=document.createElement("div");controls.className="central-action-list";
        for(const id of ["mixed","popular","exclusive","discreet"]){
            setup.DistrictUI.addButton(controls,t("setOrientation",{style:t("orientation."+id)}),()=>{
                if(Q.setOrientation(id))setup.Navigation.refresh("BastionUpperGamingHouse");
            },{disabled:q.orientation===id||q.lastPolicyDay===day()});
        }
        const staffHeading=document.createElement("h3");staffHeading.textContent=t("staffHeading");section.appendChild(staffHeading);
        for(const [role,cfg] of Object.entries(roles)){
            const team=Q.active(role),line=document.createElement("p");
            line.textContent=t("staffLine",{role:t("role."+role),number:team.length,max:cfg.max,
                names:team.map(name).join(", ")||t("none"),wage:cfg.wage});section.appendChild(line);
            setup.DistrictUI.addButton(controls,t("hire",{role:t("role."+role),cost:cfg.cost}),()=>{
                if(Q.hire(role))setup.Navigation.refresh("BastionUpperGamingHouse");
            },{disabled:team.length>=cfg.max||!Q.candidate(role)||q.lastHireDay===day()||s.treasury<cfg.cost});
            for(const p of team)setup.DistrictUI.addButton(controls,t("dismiss",{name:name(p)}),()=>{
                if(Q.dismiss(role,p.id))setup.Navigation.refresh("BastionUpperGamingHouse");
            },{disabled:q.lastHireDay===day()});
        }
        for(const id of ["roulette","cards","bones"]){
            setup.DistrictUI.addButton(controls,t("repair",{kind:t("table."+id),wear:q.maintenance[id]}),()=>{
                if(Q.repair(id))setup.Navigation.refresh("BastionUpperGamingHouse");
            },{disabled:q.maintenance[id]<10||q.lastRepair[id]===day()||
                n(M.state().warehouse.planks)<1||n(M.state().warehouse.nails)<1||s.treasury<4});
        }
        for(const kind of ["tournament","private","community"]){
            setup.DistrictUI.addButton(controls,t("special",{kind:t("special."+kind),cost:Q.specialPrice(kind)}),()=>{
                if(Q.hostSpecial(kind))setup.Navigation.refresh("BastionUpperGamingHouse");
            },{disabled:Q.closed()||q.lastSpecialDay===day()||s.treasury<Q.specialPrice(kind)
                ||(kind==="private"&&(!g.lounge||!Q.active("host").length))});
        }
        const debtSection=document.createElement("details"),debtHead=document.createElement("summary");
        debtHead.textContent=t("debtHeading");debtSection.appendChild(debtHead);
        for(const debt of q.debt){const p=U.person(debt.id);if(!alive(p))continue;
            const line=document.createElement("p");line.textContent=t("debtLine",{
                name:name(p),amount:debt.due,deadline:debt.deadline});debtSection.appendChild(line);
            for(const action of ["collect","defer","forgive"])
                setup.DistrictUI.addButton(controls,t("debt."+action,{name:name(p)}),()=>{
                    if(Q.manageDebt(debt.id,action))setup.Navigation.refresh("BastionUpperGamingHouse");
                },{disabled:q.lastDebtAction[debt.id]===day()});
        }
        section.appendChild(debtSection);
        const fraudSection=document.createElement("details"),fraudHead=document.createElement("summary");
        fraudHead.textContent=t("fraudHeading");fraudSection.appendChild(fraudHead);
        const details=document.createElement("p");details.textContent=t("fraudInfo",{
            hidden:q.unexplained,discovered:q.exposed,integrity:Q.integrity()});fraudSection.appendChild(details);
        const fraudButtons=document.createElement("div");fraudButtons.className="central-action-list";
        for(const amount of [5,10,20])setup.DistrictUI.addButton(fraudButtons,t("skim",{amount}),()=>{
            if(Q.skim(amount))setup.Navigation.refresh("BastionUpperGamingHouse");
        },{disabled:Q.closed()||q.lastSkimDay===day()||s.treasury<amount});
        setup.DistrictUI.addButton(fraudButtons,t("falsify"),()=>{
            if(Q.coverBooks())setup.Navigation.refresh("BastionUpperGamingHouse");
        },{disabled:!q.unexplained||q.lastSkimDay!==day()||q.lastCoverDay===day()});
        fraudSection.appendChild(fraudButtons);section.appendChild(fraudSection);
        if(q.incident&&Q.currentIncident()){
            const e=q.incident,p=U.person(e.targetId),para=document.createElement("p");
            para.textContent=t("incident."+e.kind,{name:name(p)});section.appendChild(para);
            for(const action of Q.incidentOptions[e.kind]||[]){
                if(action==="investigate"&&e.checked||action==="audit"&&e.checked)continue;
                setup.DistrictUI.addButton(controls,t("incidentAction."+action),()=>{
                    if(Q.resolveIncident(action))setup.Navigation.refresh("BastionUpperGamingHouse");
                },{disabled:action==="credit"&&(s.treasury<5||q.debt.some(d=>d.id===e.targetId))
                    ||(action==="help"||action==="compensate")&&s.treasury<1});
            }
        }
        if(q.reviewDue){const note=document.createElement("p");note.textContent=t("bossReview",{
            boss:name(U.boss()),pressure:g.bossPressure});section.appendChild(note);
            for(const action of ["apologize","repay","argue","defy"])
                setup.DistrictUI.addButton(controls,t("review."+action),()=>{
                    if(Q.review(action))setup.Navigation.refresh("BastionUpperGamingHouse");
                },{disabled:q.lastReviewDay===day()||(action==="repay"&&setup.Economy.tokens()<15)});
        }
        if(q.lastResult){const last=document.createElement("p");
            last.textContent=t("lastResult",{kind:t("incidentType."+q.lastResult.kind),
                action:q.lastResult.action});section.appendChild(last);}
        section.appendChild(controls);container.appendChild(section);
    };
    const oldDistrict=setup.Extensions.current("UpperDistrict.renderDistrict");
    setup.Extensions.wrap("UpperDistrict.renderDistrict", "district.upper-district.gaming-incidents", function (wrapper,state) {
        oldDistrict.call(this,wrapper,state);
        if(Q.closed()){
            const note=document.createElement("p");note.className="upper-club-closure-077";
            note.textContent=t("closed",{days:Math.max(1,Q.state().closureUntil-day()+1)});
            wrapper.appendChild(note);
        }
        const q=Q.state();
        if(q.reviewDue&&U.ensure().status==="member"&&U.ensure().grade>=4&&V.bossAtHome()){
            const group=setup.UpperDistrict.renderGroup(wrapper,"underworld074.homeTitle","underworld074.homeDescription");
            const note=document.createElement("p");note.textContent=t("bossReview",{
                boss:name(U.boss()),pressure:G.state().bossPressure});group.appendChild(note);
            for(const action of ["apologize","repay","argue","defy"])
                setup.DistrictUI.addButton(group,t("review."+action),()=>{
                    if(Q.review(action))setup.Navigation.refresh("BastionUpperDistrict");
                },{disabled:q.lastReviewDay===day()||(action==="repay"&&setup.Economy.tokens()<15)});
        }
    });
})(setup.GamingSociety);
