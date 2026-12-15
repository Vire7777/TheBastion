"use strict";
/* SOUPIR v0.2.081 - occupied offices rather than automatic grade upgrades.
 * Offices are attached to existing living adults or to the player.  A real
 * incumbent may willingly ask the boss to give their seat to the player.
 * No phantom residents, automatic player promotion, created cash, or fixed
 * deadlines; replacements persist through saves and alter social ties. */
setup.UnderworldSuccession = setup.UnderworldSuccession || {};
(function (L) {
    const U=setup.UnderworldCareer, S=setup.UnderworldSociety;
    const F=setup.UnderworldBranches, E=setup.UnderworldEthos;
    const I=setup.UnderworldInsectPit, M=setup.UnderworldPitManagement;
    const V=setup.UnderworldVenues, W=setup.UnderworldFence;
    const PLAYER="@player";
    const positions=Object.freeze({
        business:{branch:"business",grade:4},street:{branch:"street",grade:4},
        casino:{branch:"business",grade:3},pit:{branch:"business",grade:3},
        bar:{branch:"business",grade:3},fence:{branch:"street",grade:3},
        collections:{branch:"street",grade:3},routes:{branch:"street",grade:3},
        mycelium:{branch:"street",grade:3}
    });
    const keys=Object.freeze(Object.keys(positions));
    const cap=(v,min=0,max=100)=>Math.max(min,Math.min(max,Math.floor(Number(v)||0)));
    const hash=text=>Math.abs(setup.Utils.stringHash(String(text)));
    const present=p=>U.adult(p)&&!p.state?.departedFromBastion&&!p.state?.investigationMissing;
    const name=id=>id===PLAYER?setup.t("underworld081.player"):id?U.name(U.person(id)):setup.t("underworld081.vacant");
    const text=(key,vars)=>setup.t("underworld081."+key,vars||{});
    L.POSITIONS=positions;L.PLAYER=PLAYER;
    L.officeLabel=post=>text("office."+post);
    L.branch=post=>positions[post]?.branch||"none";
    L.day=()=>U.day();
    L.state=function () {
        const s=setup.PlayerState.ensureObject("underworldSuccession081",{
            version:1,initialized:false,posts:{},memberGrades:{},playerOffice:null,
            proposal:null,declined:{},history:[],serial:0,lastPulseDay:0,
            lastRequestDay:0,lastAppointmentDay:0,lastRecommendationDay:0,
            delegation:null,delegationSerial:0,chiefActionDay:0
        });
        if(!s.posts||typeof s.posts!=="object")s.posts={};
        if(!s.memberGrades||typeof s.memberGrades!=="object")s.memberGrades={};
        if(!s.declined||typeof s.declined!=="object")s.declined={};
        if(!Array.isArray(s.history))s.history=[];
        if(s.history.length>32)s.history=s.history.slice(-32);
        for(const k of ["serial","lastPulseDay","lastRequestDay","lastAppointmentDay","lastRecommendationDay","delegationSerial","chiefActionDay"])
            s[k]=cap(s[k],0,999999);
        if(s.playerOffice&&!positions[s.playerOffice])s.playerOffice=null;
        if(!s.proposal||typeof s.proposal!=="object")s.proposal=null;
        if(!s.delegation||typeof s.delegation!=="object")s.delegation=null;
        return s;
    };
    L.emit=function (type,actors,truth,visible=false) {
        const s=L.state();
        if(!setup.EventLedger)return null;
        return setup.EventLedger.emit({id:"underworld081:"+(++s.serial),source:"underworldSuccession081",
            family:"underworldSociety",threadId:"underworld081:offices",type,
            actorIds:[...new Set((actors||[]).map(p=>typeof p==="string"?p:p?.id)
                .filter(id=>id&&id!==PLAYER))],witnessIds:[],knownTo:visible?["player"]:[],
            truth:truth||{},locationId:Number(setup.WorldState.locationId())||10});
    };
    L.record=function (type,details) {
        const s=L.state();s.history.push({day:L.day(),type,...(details||{})});
        if(s.history.length>32)s.history.shift();
    };
    L.crew=()=>S.staff().filter(p=>present(p)&&p.id!==U.ensure().bossId);
    L.isCrew=id=>Boolean(id&&L.crew().some(p=>p.id===id));
    L.incumbent=post=>positions[post]?L.state().posts[post]||null:null;
    L.playerPost=()=>L.state().playerOffice;
    L.hasPost=post=>L.playerPost()===post&&U.ensure().status==="member";
    L.occupiedBy=id=>keys.find(post=>L.incumbent(post)===id)||null;
    L.memberGrade=id=>cap(L.state().memberGrades[id],0,4);
    L.standing=function (p) {
        if(!present(p))return -100;
        const r=S.state().gang[p.id]||{};
        return cap(r.loyalty)-cap(r.resentment)+Math.floor(cap(r.ambition)/8);
    };
    L.chooseUnassigned=function (post) {
        const s=L.state();
        return L.crew().filter(p=>!p.state?.expeditionAwayId&&!L.occupiedBy(p.id)).sort((a,b)=>
            L.standing(b)-L.standing(a)||hash("081:"+post+":"+a.id)-hash("081:"+post+":"+b.id)
            ||String(a.id).localeCompare(String(b.id)))[0]||null;
    };
    L.initialize=function () {
        const s=L.state();if(s.initialized)return s;
        const crew=L.crew(),roles=F.roles();
        const claim=(post,id)=>{if(id&&L.isCrew(id)&&!Object.values(s.posts).includes(id))s.posts[post]=id;};
        for(const post of keys)s.posts[post]=null;
        claim("business",roles.business?.id);
        claim("street",roles.street?.id);
        claim("pit",I.manager()?.id);
        claim("bar",L.chooseUnassigned("bar")?.id);
        claim("collections",L.chooseUnassigned("collections")?.id);
        // Older development saves with a senior player grade are placed in a
        // matching office once, without humiliating an NPC retroactively.
        const career=U.ensure();
        if(career.status==="member"&&career.grade>=3){
            const branch=F.state().allegiance==="street"?"street":"business";
            const post=career.grade>=4?branch:branch==="street"?"collections":"pit";
            const prior=s.posts[post];if(prior)s.posts[post]=null;
            s.posts[post]=PLAYER;s.playerOffice=post;
            if(prior){const free=keys.find(k=>positions[k].grade===3&&positions[k].branch===branch&&!s.posts[k]);
                if(free)s.posts[free]=prior;}
            if(post==="pit")M.state().assigned=true;
        }
        for(const p of crew)s.memberGrades[p.id]=positions[L.occupiedBy(p.id)]?.grade||2;
        s.initialized=true;s.version=2;
        return s;
    };
    // v082 migration: keep every existing assignment (including the fence),
    // add the bar's management seat without replacing or inventing residents.
    L.ensure=function () {
        const s=L.state();if(!s.initialized)L.initialize();
        if((Number(s.version)||1)<2){
            if(!Object.prototype.hasOwnProperty.call(s.posts,"bar"))s.posts.bar=null;
            if(!s.posts.bar){const manager=L.chooseUnassigned("bar");
                if(manager){s.posts.bar=manager.id;s.memberGrades[manager.id]=3;}}
            s.version=2;
            L.record("barJoinedBusiness082",{manager:s.posts.bar,branch:"business"});
        }
        return s;
    };
    // Assignments are transactional: one seat per member, no duplicates. The
    // replaced holder becomes an actual unassigned member, not deleted.
    L.assign=function (post,holder,why="appointed",visible=false) {
        if(!positions[post]||!(holder===PLAYER||L.isCrew(holder)))return false;
        const s=L.ensure(),career=U.ensure(),previous=s.posts[post]||null;
        if(previous===holder)return false;
        if(holder===PLAYER&&career.status!=="member")return false;
        const source=holder===PLAYER?s.playerOffice:L.occupiedBy(holder);
        if(source&&source!==post)s.posts[source]=null;
        s.posts[post]=holder;
        if(holder===PLAYER){
            s.playerOffice=post;career.grade=positions[post].grade;
            M.state().assigned=post==="pit";
        }else{s.memberGrades[holder]=positions[post].grade;}
        if(previous===PLAYER){s.playerOffice=null;
            if(career.status==="member")career.grade=2;M.state().assigned=false;
        }
        if(previous&&previous!==PLAYER&&previous!==holder){
            s.memberGrades[previous]=2;
            L.reaction(previous,holder,post,why);
        }
        // A player who moved up leaves a real vacancy. The next independent
        // world pulse will choose another eligible NPC, not swap automatically.
        L.record("appointment",{post,holder,previous,from:source||null,why});
        L.emit("officeChanged081",[previous,holder,U.boss()],{post,previous,holder,why},visible);
        if(post==="business"&&holder!==PLAYER){
            S.state().deputyId=holder;F.state().businessId=holder;
        }
        if(post==="street"&&holder!==PLAYER)F.state().streetId=holder;
        if(post==="pit"&&holder!==PLAYER)I.state().managerId=holder;
        if(s.proposal?.post===post)s.proposal=null;
        return true;
    };
    L.reaction=function (id,newHolder,post,why) {
        const p=U.person(id);if(!present(p))return;
        const r=S.state().gang[id]||{},link=p.playerRelation||{};
        const goodwill=Number(link.trust||0)+Number(link.respect||0)+Number(link.affinity||0)/2;
        const ambition=cap(r.ambition||p.personality?.ambition||45);
        const recommended=why==="voluntary";
        const mode=recommended?"relieved":goodwill>=35?"respectful":ambition>=62||goodwill<=-5?"resentful":"professional";
        const delta=mode==="resentful"?16:mode==="respectful"?-7:mode==="relieved"?-12:2;
        r.resentment=cap((r.resentment||0)+delta);
        if(newHolder===PLAYER&&setup.SocialActions?.changeRelation)
            setup.SocialActions.changeRelation(p,mode==="resentful"?{resentment:10,trust:-8,respect:-3}:
                mode==="relieved"?{trust:8,affinity:4,respect:3}:
                mode==="respectful"?{trust:5,respect:5}:{familiarity:2});
        p.state=p.state||{};
        p.state.underworldFormerOffice081={post,day:L.day(),successor:newHolder,mode};
        // NPC-versus-NPC contests have social consequences between the real
        // people involved, even when the player never hears the news.
        if(why==="npcCompetition"&&newHolder!==PLAYER&&setup.NPC?.addMutualRole){
            const successor=U.person(newHolder);
            if(present(successor))setup.NPC.addMutualRole(p,successor,"rival","rival",
                {affinity:-4,trust:-5,resentment:6,secret:true},
                {affinity:-2,trust:-3,resentment:3,secret:true});
        }
        L.record("formerIncumbent",{id,post,mode});
        L.emit("incumbentReaction081",[p,newHolder],{post,mode,why},newHolder===PLAYER);
    };
    L.removeAbsent=function () {
        const s=L.ensure();let count=0;
        for(const post of keys){const id=s.posts[post];
            if(id&&id!==PLAYER&&!L.isCrew(id)){
                s.posts[post]=null;delete s.memberGrades[id];
                L.record("vacancy",{post,former:id,reason:"unavailable"});
                L.emit("officeVacant081",[id],{post,reason:"lostMember"},false);count++;
            }
        }
        return count;
    };
    /* v0.3.94: when the parrain falls, the lieutenant (the business chief)
       inherits; failing him, the street chief. Then each emptied seat is
       taken by someone from the rank below, the player included. */
    L.heirFor=function (former) {
        const s=L.ensure(),career=U.ensure();
        const holder=post=>{const id=s.posts[post];
            if(id===PLAYER)return career.status==="member"?PLAYER:null;
            return id&&id!==former&&L.isCrew(id)?id:null;};
        const deputy=S.state().deputyId;
        return holder("business")||(deputy&&deputy!==former&&L.isCrew(deputy)?deputy:null)||holder("street")||null;
    };
    L.promoteFrom=function (seat,leaving) {
        const s=L.ensure(),career=U.ensure();
        if(s.posts[seat]===leaving){s.posts[seat]=null;
            if(leaving===PLAYER)s.playerOffice=null;else delete s.memberGrades[leaving];}
        let post=seat;
        for(let step=0;step<keys.length&&post;step++){
            const grade=positions[post].grade,branch=positions[post].branch;
            if(grade===4){
                // A chief of the same branch moves up; the player first if they are one.
                const below=keys.filter(k=>positions[k].grade===3&&s.posts[k]
                    &&(s.posts[k]===PLAYER?career.status==="member":L.isCrew(s.posts[k])));
                const ranked=below.sort((a,b)=>Number(positions[b].branch===branch)-Number(positions[a].branch===branch)
                    ||Number(s.posts[b]===PLAYER)-Number(s.posts[a]===PLAYER)
                    ||(s.posts[b]===PLAYER?0:L.standing(U.person(s.posts[b])))-(s.posts[a]===PLAYER?0:L.standing(U.person(s.posts[a])))
                    ||a.localeCompare(b));
                const from=ranked[0];
                if(from){const who=s.posts[from];
                    L.assign(post,who,"succession",who===PLAYER);
                    if(who===PLAYER)U.message("underworld.succession.promoted",{office:L.officeLabel(post)},"good");
                    post=from;continue;}
            }
            const member=L.chooseUnassigned(post);
            if(member)L.assign(post,member.id,"succession",false);
            break;
        }
        return true;
    };
    L.fillVacancy=function (post) {
        const s=L.ensure();if(!positions[post]||s.posts[post])return false;
        const candidate=L.chooseUnassigned(post);
        if(!candidate)return false;
        return L.assign(post,candidate.id,"vacancy",false);
    };
    L.requirements=function (post) {
        const c=U.ensure();
        if(c.status!=="member"||c.mission||!positions[post]||!U.adult(U.boss()))return false;
        const next=positions[post].grade;
        if(c.grade!==next-1)return false;
        const g=U.GRADES[c.grade];
        return c.jobsCompleted>=g.jobs&&c.totalTribute>=g.tribute&&c.crimes>=g.crime
            &&S.support()>=35;
    };
    // Senior appointments require a real audience with the parrain at his
    // Upper District residence, not a bar briefing with a lieutenant.
    L.atAudience=()=>Boolean(U.ensure().status==="leader"?U.barOpen():V.atAudience());
    L.atBriefing=()=>Boolean(U.barOpen()||V.atAudience());
    L.canRequest=post=>L.requirements(post)&&L.atAudience()&&L.state().lastRequestDay!==L.day();
    L.pending=function () {
        const s=L.ensure(),p=s.proposal;
        if(p&&(s.posts[p.post]!==p.sponsorId||!present(U.person(p.sponsorId))))s.proposal=null;
        return s.proposal;
    };
    // The incumbent autonomously visits the parrain, who may invite the player
    // to accept the post. This is not a player quest or an automatic promotion.
    // The player learns the recommendation only during an actual audience.
    L.considerVoluntaryRecommendation=function () {
        const s=L.ensure(),c=U.ensure();
        if(c.status!=="member"||s.proposal||s.lastRecommendationDay+10>L.day()||c.mission)return false;
        if(![2,3].includes(c.grade))return false;
        for(const post of keys){if(!L.requirements(post))continue;
            const id=s.posts[post],p=U.person(id);if(!id||id===PLAYER||!present(p))continue;
            const r=S.state().gang[id]||{},rel=p.playerRelation||{};
            const goodwill=Number(rel.trust||0)+Number(rel.respect||0);
            const ambition=cap(r.ambition||p.personality?.ambition||45);
            if(goodwill<25||ambition>55||cap(r.resentment)>40||s.declined[post]>=L.day()-8)continue;
            // Sparse deterministic opportunity, not a forced event at level-up.
            if(hash("recommend081:"+post+":"+L.day()+":"+id)%4!==0)continue;
            s.proposal={post,sponsorId:id,day:L.day(),reason:"voluntary",heard:false};
            s.lastRecommendationDay=L.day();
            L.record("offeredByIncumbent",{post,id});
            L.emit("incumbentVolunteers081",[p,U.boss()],{post,nominee:"player",voluntary:true},false);
            return true;
        }
        return false;
    };
    L.request=function (post) {
        if(!L.canRequest(post))return false;
        const s=L.ensure(),boss=U.boss(),former=s.posts[post];
        const approved=s.proposal?.post===post&&s.proposal.sponsorId===former;
        const incumbent=former&&former!==PLAYER?U.person(former):null;
        const r=incumbent&&(S.state().gang[former]||{});
        const opposition=incumbent&&!approved?Math.floor(cap(r?.ambition||45)/20)+Math.floor(cap(r?.resentment)/18):0;
        const result=setup.InteractionResolution.resolve(boss,{
            action:"underworldPromotion081:"+post,context:"social",
            difficulty:Math.max(6,11+opposition-(approved?5:0)-(former?0:3)),
            skills:["persuasion","streetwise","leadership"],randomRange:10,threshold:0,slope:2
        });
        s.lastRequestDay=L.day();
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        if(!result.success){
            L.record("appointmentDenied",{post,former,approved});
            L.emit("appointmentRefused081",[boss,incumbent],{post,approved},true);
            if(incumbent&&setup.SocialActions)setup.SocialActions.changeRelation(incumbent,{familiarity:1});
            U.message("underworld081.denied",{post:L.officeLabel(post)},"neutral");return false;
        }
        if(!L.assign(post,PLAYER,approved?"voluntary":former?"replacement":"vacancy",true))return false;
        setup.SocialActions.changeRelation(boss,{familiarity:3,trust:3,respect:4});
        if(former&&former!==PLAYER){const displaced=U.person(former);
            if(displaced&&setup.NPC?.addRole)setup.NPC.addRole(displaced,boss.id,"formerSuperior",
                {trust:approved?5:-3,secret:false});
        }
        U.syncTask();U.message(approved?"underworld081.acceptedVoluntary":"underworld081.appointed",
            {post:L.officeLabel(post),former:name(former)},"good");
        return true;
    };
    L.decline=function () {
        const s=L.ensure(),p=L.pending();if(!p||!L.atAudience())return false;
        s.declined[p.post]=L.day();s.proposal=null;
        const sponsor=U.person(p.sponsorId);
        if(present(sponsor)&&setup.SocialActions?.changeRelation)
            setup.SocialActions.changeRelation(sponsor,{trust:2,respect:2});
        L.emit("recommendationDeclined081",[sponsor,U.boss()],{post:p.post},true);
        U.message("underworld081.declined",{},"neutral");return true;
    };
    L.addButton=function (container,label,callback) {
        const row=document.createElement("div");row.className="central-inline-actions";
        setup.DistrictUI.addButton(row,label,()=>{callback();
            if(setup.GameModal)setup.GameModal.close({silent:true});U.refresh();});
        container.appendChild(row);
    };
    L.recommend=function (post,id) {
        const s=L.ensure(),career=U.ensure(),p=U.person(id);
        if(!L.atAudience()||!positions[post]||s.lastAppointmentDay===L.day()||!present(p)
            ||!L.isCrew(id)||s.posts[post]===id)return false;
        const allowed=career.status==="leader"||career.status==="member"
            &&career.grade>=4&&L.branch(s.playerOffice)===L.branch(post);
        if(!allowed)return false;
        if(career.status!=="leader"){
            const boss=U.boss();if(!present(boss))return false;
            const outcome=setup.InteractionResolution.resolve(boss,{action:"underworld081Sponsor:"+post,
                context:"social",difficulty:12,skills:["persuasion","leadership","streetwise"],
                randomRange:9,threshold:0,slope:2});
            setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
            if(!outcome.success){U.message("underworld081.sponsorDenied",{},"neutral");return false;}
        }
        const success=L.assign(post,id,"sponsored",true);
        if(success){s.lastAppointmentDay=L.day();U.message("underworld081.sponsored",
            {name:U.name(p),post:L.officeLabel(post)},"good");}
        return success;
    };
    L.stepDown=function () {
        const s=L.ensure(),c=U.ensure(),post=s.playerOffice;
        if(c.status!=="member"||!post||c.mission||!L.atAudience())return false;
        s.posts[post]=null;s.playerOffice=null;c.grade=positions[post].grade-1;
        if(c.grade===3)c.grade=2; // a grade-three title always has an actual office
        if(post==="pit")M.state().assigned=false;
        L.record("playerResignedOffice",{post});
        L.emit("playerLeavesOffice081",[U.boss()],{post},true);
        U.message("underworld081.steppedDown",{post:L.officeLabel(post)},"neutral");return true;
    };
    L.assignDelegation=function () {
        const s=L.ensure(),c=U.ensure(),post=s.playerOffice;
        if(!L.atBriefing()||c.status!=="member"||c.grade<3||!post||c.mission
            ||s.delegation&&!s.delegation.done)return false;
        const agents=L.crew().filter(p=>p.id!==L.incumbent("business")&&p.id!==L.incumbent("street"));
        const agent=agents.sort((a,b)=>L.standing(b)-L.standing(a)||String(a.id).localeCompare(String(b.id)))[0];
        const targets=setup.UnderworldStreet.targetPool().filter(p=>p.id!==agent?.id);
        const target=targets.sort((a,b)=>hash("delegate081:"+L.day()+":"+a.id)-hash("delegate081:"+L.day()+":"+b.id))[0];
        if(!agent||!target)return false;
        s.delegation={id:++s.delegationSerial,post,agentId:agent.id,targetId:target.id,
            day:L.day(),attempts:0,lastCheckDay:0,done:false,heard:false,outcome:null};
        L.emit("teamAssignment081",[agent,target],{post,assignmentId:s.delegation.id},true);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        U.message("underworld081.teamIssued",{agent:U.name(agent)},"neutral");return true;
    };
    L.processDelegation=function () {
        const s=L.ensure(),d=s.delegation;
        if(!d||d.done||d.lastCheckDay===L.day()||L.day()<=d.day)return;
        d.lastCheckDay=L.day();d.attempts=cap(d.attempts+1,0,99999);
        const agent=U.person(d.agentId),target=U.person(d.targetId);
        if(!present(agent)||!present(target)){d.done=true;d.outcome="interrupted";return;}
        // A subordinate cannot find the target unless the real NPC schedule
        // puts both adults in the same district. No synthetic travel or gain.
        if(Number(agent.state?.currentLocation)!==Number(target.state?.currentLocation))return;
        const reached=hash("observe081:"+d.id+":"+L.day()+":"+agent.id)%4!==0;
        d.done=true;d.outcome=reached?"observed":"lost";
        L.record("delegationResolved",{post:d.post,id:d.id,outcome:d.outcome,agent:agent.id,target:target.id});
        L.emit("teamObservation081",[agent,target],{post:d.post,outcome:d.outcome},false);
    };
    L.reportDelegation=function () {
        const s=L.ensure(),d=s.delegation;
        if(!L.atBriefing()||!d||!d.done||d.heard)return false;
        d.heard=true;
        const agent=U.person(d.agentId);
        if(present(agent)&&setup.SocialActions?.changeRelation)
            setup.SocialActions.changeRelation(agent,d.outcome==="observed"?{trust:2,respect:1}:{familiarity:1});
        L.emit("teamReport081",[agent],{outcome:d.outcome,post:d.post},true);
        U.message("underworld081.teamResult",{result:text("outcome."+d.outcome)},"neutral");return true;
    };
    L.auditFence=function () {
        const s=L.ensure();
        if(!L.hasPost("fence")||s.chiefActionDay===L.day()||!
            (Number(setup.WorldState.locationId())===7&&typeof State!=="undefined"&&State.passage==="BastionWarehouses"))return false;
        s.chiefActionDay=L.day();
        const ledger=W.state();ledger.suspicion=Math.max(0,cap(ledger.suspicion)-2);
        L.emit("fenceAccountReviewed081",[U.boss()],{stock:ledger.stock.length,suspicion:ledger.suspicion},true);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        U.message("underworld081.fenceReviewed",{count:ledger.stock.length},"good");return true;
    };
    // Ambitious members can independently contest a poorly regarded
    // manager. This is exceptional, evidence-based movement, not a daily
    // scripted shake-up; the player is not automatically informed.
    L.considerNpcCompetition=function () {
        if(L.day()<23||L.day()%23!==0)return false;
        const s=L.ensure();
        for(const post of keys){
            if(positions[post].grade!==3)continue;
            const incumbentId=s.posts[post];
            if(!incumbentId||incumbentId===PLAYER)continue;
            const incumbent=U.person(incumbentId);
            // A competing chief can move laterally, freeing their previous
            // office for a subsequent appointment. Only the two lieutenants
            // are excluded from ordinary chief contests.
            if(!present(incumbent))continue;
            const candidates=L.crew().filter(p=>{
                const account=S.state().gang[p.id]||{};
                return p.id!==incumbentId&&!p.state?.expeditionAwayId
                    &&(!L.occupiedBy(p.id)||positions[L.occupiedBy(p.id)].grade===3)
                    &&cap(account.ambition)>=65&&cap(account.loyalty)>=45
                    &&L.standing(p)>=L.standing(incumbent)+24;
            });
            const challenger=candidates.sort((a,b)=>L.standing(b)-L.standing(a)
                ||String(a.id).localeCompare(String(b.id)))[0];
            if(!challenger)continue;
            if(!L.assign(post,challenger.id,"npcCompetition",false))return false;
            L.record("npcWonOffice",{post,previous:incumbentId,winner:challenger.id});
            L.emit("officeContest081",[incumbent,challenger,U.boss()],
                {post,former:incumbentId,successor:challenger.id},false);
            return true;
        }
        return false;
    };
    L.pulse=function () {
        const s=L.ensure();if(s.lastPulseDay>=L.day())return false;
        s.lastPulseDay=L.day();
        L.removeAbsent();
        L.processDelegation();
        const c=U.ensure();
        // A lost or vacant office can be filled by an actual existing member
        // independently of the player. Changes are sparse, never a daily shuffle.
        if(L.day()%7===0){
            const post=keys.find(k=>!s.posts[k]&&
                (positions[k].grade===4||k==="pit"||k==="collections"||L.day()%21===0));
            if(post)L.fillVacancy(post);
        }
        // A bitter, ambitious NPC may relinquish a contested minor position.
        // This is not an automatic coup or a forced player promotion.
        if(L.day()%17===0){
            const post=keys.find(k=>positions[k].grade===3&&s.posts[k]&&s.posts[k]!==PLAYER
                &&cap(S.state().gang[s.posts[k]]?.resentment)>80);
            if(post){const id=s.posts[post];s.posts[post]=null;s.memberGrades[id]=2;
                L.record("npcResignation",{post,id});L.emit("officeResignation081",[id],{post},false);}
        }
        L.considerNpcCompetition();
        if(c.status==="member")L.considerVoluntaryRecommendation();
        return true;
    };
    const priorCoup=U.coup;
    U.coup=function (...args) {
        const offices=L.ensure(),oldPost=offices.playerOffice;
        const outcome=priorCoup.apply(this,args);
        if(outcome&&U.ensure().status==="leader"&&oldPost){
            offices.posts[oldPost]=null;offices.playerOffice=null;M.state().assigned=false;
            L.record("playerBecameBoss",{formerPost:oldPost});
            L.emit("bossSuccession081",[U.person(U.ensure().takeover?.oldBossId)],
                {formerPost:oldPost},true);
        }
        return outcome;
    };
    const priorLeave=S.leaveMafia;
    S.leaveMafia=function (...args) {
        const s=L.ensure(),oldPost=s.playerOffice;
        const outcome=priorLeave.apply(this,args);
        if(outcome&&oldPost){s.posts[oldPost]=null;s.playerOffice=null;M.state().assigned=false;
            L.record("playerLeftMafia",{formerPost:oldPost});}
        return outcome;
    };
    const priorDeputy=S.chooseDeputy;
    S.chooseDeputy=function (...args) {
        L.ensure();const outcome=priorDeputy.apply(this,args);
        if(outcome)L.assign("business",S.state().deputyId,"bossOrder",true);
        return outcome;
    };
    // v0.3.93: an office holder and the parrain take a daily share from the
    // network treasury. The coins are real (casino, pit, bar, tributes); when
    // the treasury runs low the share shrinks, and an empty one pays nothing.
    L.SHARE_RATES=Object.freeze({office3:8,office4:12,leader:20});
    L.shareRate=function () {
        const c=U.ensure(),s=L.ensure();
        if(c.status==="leader")return L.SHARE_RATES.leader;
        if(c.status!=="member"||!s.playerOffice||!positions[s.playerOffice])return 0;
        return positions[s.playerOffice].grade>=4?L.SHARE_RATES.office4:L.SHARE_RATES.office3;
    };
    L.dailyShare=function () {
        const s=L.ensure(),rate=L.shareRate();
        if(!rate||s.lastShareDay===L.day())return 0;
        s.lastShareDay=L.day();
        const paid=Math.max(0,Math.min(rate,Math.floor(Number(S.state().treasury)||0)));
        s.lastShare=paid;
        if(!paid)return 0;
        S.state().treasury-=paid;setup.Economy.credit(paid);
        s.sharesTotal=(Number(s.sharesTotal)||0)+paid;
        return paid;
    };
    const previousPulse=S.pulse;
    S.pulse=function (...args){const value=previousPulse.apply(this,args);L.pulse();if(value)L.dailyShare();return value;};
    const previousPromote=U.promote,previousCanPromote=U.canPromote;
    U.canPromote=function () {
        // This remains the merit eligibility check for historic callers.
        // It is NOT an appointment; senior requests go through L.request.
        return previousCanPromote.call(this);
    };
    U.promote=function () {
        if(U.ensure().grade>=2)return false;
        return previousPromote.call(this);
    };
    // Higher office responsibilities are attached to the actual job, not to
    // the misleading old bare rank (a senior member is not always a manager).
    const priorClubEligible=V.clubEligible;
    V.clubEligible=function () {return L.hasPost("casino")?U.ensure().status==="member"&&
        V.hasPass()&&setup.UpperDistrict.hasAccess()&&State.passage==="BastionUpperGamingHouse"
        &&V.isGamingShift():priorClubEligible.call(this)&&
        (!L.ensure().playerOffice||L.hasPost("business"));};
    const priorPitRole=M.role;
    M.role=function () {const s=L.ensure();return s.playerOffice?L.hasPost("pit"):priorPitRole.call(this);};
    // The old lieutenant still serves as a real-world operational contact if
    // their office was taken by the player. The new ledger is authoritative
    // for *who commands*, the old hooks preserve existing NPC schedules.
    const previousMeeting=U.renderMission;
    U.renderMission=function (content) {
        previousMeeting.call(this,content);
        if(setup.UnderworldBusinessStreet) setup.UnderworldBusinessStreet.renderMeetingExtras(content);
        if(!E.introduced()||!U.isMember(U.ensure()))return;
        const s=L.ensure(),c=U.ensure();
        U.renderText(content,"underworld081.hierarchyTitle");
        U.renderText(content,"underworld081.hierarchyIntro",{rank:setup.t("underworld.rank."+c.grade),
            post:s.playerOffice?L.officeLabel(s.playerOffice):text("noPost")});
        if(L.shareRate())U.renderText(content,"underworld393.share",{rate:L.shareRate(),last:Number(s.lastShare)||0});
        for(const post of keys){
            const holder=s.posts[post];
            U.renderText(content,"underworld081.seat",{post:L.officeLabel(post),name:name(holder)});
        }
        const proposal=L.pending();
        if(proposal&&L.requirements(proposal.post)&&L.atAudience()){
            if(!proposal.heard){proposal.heard=true;L.emit("recommendationPresented081",
                [U.person(proposal.sponsorId),U.boss()],{post:proposal.post},true);}
            U.renderText(content,"underworld081.spontaneous",{
                sponsor:U.name(U.person(proposal.sponsorId)),post:L.officeLabel(proposal.post)});
            if(L.canRequest(proposal.post))U.button(content,"underworld081.accept",()=>L.request(proposal.post));
            U.button(content,"underworld081.decline",()=>L.decline());
        }
        if(c.status==="member"&&[2,3].includes(c.grade)&&!c.mission&&L.atAudience()){
            for(const post of keys){if(!L.canRequest(post)||post===proposal?.post)continue;
                const holder=s.posts[post];
                U.button(content,"underworld081.request."+post,()=>L.request(post));
                if(holder&&holder!==PLAYER)U.renderText(content,"underworld081.candidate",{
                    incumbent:name(holder),post:L.officeLabel(post)});
            }
        }
        if(c.status==="member"&&s.playerOffice&&!c.mission){
            U.button(content,"underworld081.stepDown",()=>L.stepDown());
            if(L.atBriefing()&&(!s.delegation||s.delegation.done)){
                U.button(content,"underworld081.delegate",()=>L.assignDelegation());}
            if(s.delegation){
                U.renderText(content,"underworld081.delegation",{agent:name(s.delegation.agentId),
                    target:name(s.delegation.targetId),status:s.delegation.done?
                        text("outcome."+s.delegation.outcome):text("ongoing")});
                if(s.delegation.done&&!s.delegation.heard&&L.atBriefing())
                    U.button(content,"underworld081.report",()=>L.reportDelegation());
            }
        }
        if(L.atAudience()&&(c.status==="leader"||c.status==="member"&&c.grade>=4&&s.playerOffice)){
            for(const post of keys){
                if(c.status!=="leader"&&L.branch(post)!==L.branch(s.playerOffice))continue;
                if(s.lastAppointmentDay===L.day())break;
                const candidate=L.chooseUnassigned(post);
                if(candidate)L.addButton(content,text("sponsorNamed",{name:U.name(candidate),post:L.officeLabel(post)}),
                    ()=>L.recommend(post,candidate.id));
            }
        }
    };
    const previousPanel=setup.Extensions.current("Warehouses.renderPanel");
    setup.Extensions.wrap("Warehouses.renderPanel", "district.lower-district.underworld-succession", function (container) {
        previousPanel.call(this,container);
        if(!L.hasPost("fence"))return;
        const section=setup.Warehouses.renderGroup(container,"underworld081.fenceTitle",
            "underworld081.fenceIntro");
        const buttons=document.createElement("div");buttons.className="central-inline-actions";
        setup.Warehouses.addButton(buttons,text("auditFence"),()=>{if(L.auditFence())setup.Warehouses.refresh();},
            {disabled:L.state().chiefActionDay===L.day()});
        section.appendChild(buttons);
    });
})(setup.UnderworldSuccession);
