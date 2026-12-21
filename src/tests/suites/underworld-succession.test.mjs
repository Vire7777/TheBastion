/* SOUPIR 0.2.081: real, exclusive offices; voluntary NPC sponsorship;
 * promotions, displacement, vacancies, autonomous handovers and delegations. */
export function registerUnderworldSuccession081Tests(h){
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const L=setup.UnderworldSuccession,U=setup.UnderworldCareer;
    const S=setup.UnderworldSociety,F=setup.UnderworldBranches;
    const E=setup.UnderworldEthos,M=setup.UnderworldPitManagement;
    let seq=30600;const test=(label,fn)=>testAt(seq++,"v081 mafia succession: "+label,fn);
    const noTime=fn=>{const prev=setup.GameTime.advance;setup.GameTime.advance=()=>({interrupted:false,elapsedMinutes:15});
        try{return fn();}finally{setup.GameTime.advance=prev;}};
    const withResolution=(ok,fn)=>{const prev=setup.InteractionResolution.resolve;
        setup.InteractionResolution.resolve=()=>({success:ok});
        try{return fn();}finally{setup.InteractionResolution.resolve=prev;}};
    function init(tag,grade=2){
        resetExpeditionWorld({day:20,hour:1,minute:0,locationId:10,money:150,
            bastionMapSeen:true,infirmaryAssessmentComplete:true,infirmaryStage:"finished",
            bastionStatus:"resident",tasks:[],employment:"underworld",
            rngState:{version:1,seed:"v081:"+tag,counters:{},persistent:{}}});
        State.passage="BastionLowerBar";
        U.boss();S.staff();const career=U.ensure();
        career.status="member";career.grade=grade;career.bossKnown=true;career.metBoss=true;
        E.state().introduced=true;F.state().allegiance="business";
        for(const entry of Object.values(S.state().gang)){entry.loyalty=90;entry.resentment=0;}
        career.jobsCompleted=20;career.totalTribute=110;career.crimes=7;career.mission=null;
        const state=L.ensure();
        // v0.4.0: worlds drawn from the portrait bank may leave the pit without a
        // crew manager; these tests need a real incumbent, so give it to a free member.
        if(!state.posts.pit){const free=L.chooseUnassigned('pit')?.id||state.posts.collections;
            if(free){if(state.posts.collections===free)state.posts.collections=null;state.posts.pit=free;state.memberGrades[free]=3;}}
        return {state,career,crew:S.staff(),boss:U.boss()};
    }
    function audience(day=20){
        setup.WorldState.setClock(day,12,0);setup.WorldState.setLocationId(13);
        State.passage="BastionUpperDistrict";
        assert(L.atAudience(),"player must be physically meeting the parrain");
    }
    test('nine exclusive positions, all holders are real adult members',()=>{
        const {state}=init('exclusive');
        assert.equal(Object.keys(L.POSITIONS).length,9);
        const ids=Object.values(state.posts).filter(Boolean);
        assert.equal(new Set(ids).size,ids.length);
        for(const id of ids){const p=U.person(id);assert(p&&U.adult(p));assert(L.isCrew(id));}
        assert.equal(state.posts.business,S.state().deputyId);
        assert.equal(state.posts.street,F.roles().street.id);
        assert(!state.playerOffice);
    });
    test('simulation of outsider does not leak a player appointment or promote them',()=>{
        const {career,state}=init('outsider');career.status='outsider';career.grade=-1;
        const before=JSON.stringify(state.posts);
        noTime(()=>L.pulse());assert(!state.playerOffice);
        assert.equal(JSON.stringify(state.posts),before);assert.equal(career.grade,-1);
        assert(!L.requirements('pit'));
    });
    test('jobs and money are only eligibility; senior grade never auto-appoints',()=>{
        const {career}=init('gates');assert(U.canPromote());
        assert(!U.promote());assert.equal(career.grade,2);
        assert(!L.canRequest('pit'),"bar messenger is not an actual boss audience");
        audience();assert(L.canRequest('pit'));
        career.mission={kind:'courier'};assert(!L.canRequest('pit'));
    });
    test('boss may refuse a contested job without moving an NPC or the player',()=>{
        const {career,state}=init('refused');audience();
        const old=state.posts.pit;
        assert(!withResolution(false,()=>noTime(()=>L.request('pit'))));
        assert.equal(career.grade,2);assert.equal(state.posts.pit,old);
        assert(!L.canRequest('pit'),"one appointment request per day");
        assert(state.history.some(x=>x.type==='appointmentDenied'));
    });
    test('replacement displaces a specific incumbent and changes persistent NPC relationships',()=>{
        const {career,state}=init('replacement');const oldId=state.posts.pit;
        const old=U.person(oldId);old.playerRelation=old.playerRelation||{};
        old.playerRelation.trust=-35;old.playerRelation.respect=-10;
        S.state().gang[oldId].ambition=95;
        const before=S.state().gang[oldId].resentment;
        audience();assert(withResolution(true,()=>noTime(()=>L.request('pit'))));
        assert.equal(state.posts.pit,L.PLAYER);assert.equal(state.playerOffice,'pit');
        assert.equal(career.grade,3);assert.equal(L.memberGrade(oldId),2);
        assert.equal(old.state.underworldFormerOffice081.post,'pit');
        assert.equal(old.state.underworldFormerOffice081.mode,'resentful');
        assert(S.state().gang[oldId].resentment>before);
        assert(M.state().assigned);assert.equal(L.occupiedBy(oldId),null);
    });
    test('a respected displaced incumbent may respond with respect instead of hostility',()=>{
        const {state}=init('respectful');const oldId=state.posts.pit;
        const p=U.person(oldId);p.playerRelation={trust:40,respect:35,affinity:20};
        audience();assert(withResolution(true,()=>noTime(()=>L.request('pit'))));
        assert.equal(p.state.underworldFormerOffice081.mode,'respectful');
    });
    test('an incumbent autonomously visits the boss to recommend the player',()=>{
        const {state,career}=init('voluntary');
        const oldId=state.posts.pit,p=U.person(oldId);
        p.playerRelation={trust:50,respect:35,affinity:20};
        S.state().gang[oldId].ambition=10;
        let found=false;
        for(let day=20;day<70;day++){
            setup.WorldState.setClock(day,1,0);
            if(L.considerVoluntaryRecommendation()){found=true;break;}
        }
        assert(found);const offer=L.pending();
        assert.equal(offer.post,'pit');assert.equal(offer.sponsorId,oldId);
        assert.equal(offer.heard,false,"autonomous knowledge is private until actual audience");
        assert.equal(state.posts.pit,oldId);assert.equal(career.grade,2);
        assert(!L.atAudience());audience(U.day());
        // Even a voluntary recommendation still needs the boss's approval.
        assert(withResolution(true,()=>noTime(()=>L.request('pit'))));
        assert.equal(state.posts.pit,L.PLAYER);assert.equal(state.proposal,null);
        assert.equal(p.state.underworldFormerOffice081.mode,'relieved');
    });
    test('player may decline a voluntary recommendation and keep the incumbent',()=>{
        const {state,career}=init('decline');
        const oldId=state.posts.pit;state.proposal={post:'pit',sponsorId:oldId,day:20,reason:'voluntary',heard:true};
        audience();assert(L.decline());
        assert(!L.pending());assert.equal(state.posts.pit,oldId);
        assert.equal(career.grade,2);assert.equal(state.declined.pit,20);
    });
    test('a grade-three chief can become lieutenant only by replacing the actual office holder',()=>{
        const {state,career}=init('lieutenant');audience();
        assert(withResolution(true,()=>noTime(()=>L.request('pit'))));
        const formerLieutenant=state.posts.business;
        setup.WorldState.setClock(21,12,0);
        assert(L.canRequest('business'));
        assert(withResolution(true,()=>noTime(()=>L.request('business'))));
        assert.equal(state.posts.business,L.PLAYER);
        assert.equal(state.posts.pit,null,"old post is genuinely vacant, not cloned");
        assert.equal(career.grade,4);assert.equal(state.playerOffice,'business');
        assert.equal(L.memberGrade(formerLieutenant),2);
        assert(!M.state().assigned);
        assert(!U.promote(),"direct rank-five click cannot overthrow boss");
    });
    test('vacated management can pass to an existing unassigned NPC, not a phantom actor',()=>{
        const {state}=init('vacant');audience();
        assert(withResolution(true,()=>noTime(()=>L.request('pit'))));
        assert.equal(L.incumbent('pit'),L.PLAYER);
        assert(L.stepDown());assert(!state.playerOffice);
        assert.equal(state.posts.pit,null);
        const filled=L.fillVacancy('pit');assert(filled);
        const successor=state.posts.pit;
        assert(successor&&successor!==L.PLAYER&&L.isCrew(successor));
    });
    test('NPC transfer always vacates source office; no duplicate positions or minted money',()=>{
        const {state}=init('npc-transfer');
        const source=['bar','collections','pit'].find(post=>state.posts[post]);
        const from=source&&state.posts[source],before=S.state().treasury;
        assert(source&&from);assert(L.assign('fence',from,'transfer',false));
        assert.equal(state.posts[source],null);assert.equal(state.posts.fence,from);
        assert.equal(new Set(Object.values(state.posts).filter(Boolean)).size,
            Object.values(state.posts).filter(Boolean).length);
        assert.equal(S.state().treasury,before);
    });
    test('player lieutenant can sponsor a real member and new boss can appoint directly',()=>{
        const {state,career}=init('sponsor');audience();
        assert(withResolution(true,()=>noTime(()=>L.request('pit'))));
        setup.WorldState.setClock(21,12,0);
        assert(withResolution(true,()=>noTime(()=>L.request('business'))));
        const available=L.chooseUnassigned('casino');assert(available);
        setup.WorldState.setClock(22,12,0);
        assert(withResolution(true,()=>noTime(()=>L.recommend('casino',available.id))));
        assert.equal(state.posts.casino,available.id);
        career.status='leader';career.grade=5;
        const remaining=L.chooseUnassigned('fence');
        if(remaining){setup.WorldState.setClock(23,1,0);setup.WorldState.setLocationId(10);
            State.passage='BastionLowerBar';assert(L.recommend('fence',remaining.id));assert.equal(state.posts.fence,remaining.id);}
    });
    test('player can delegate surveillance to a REAL NPC; resolution needs co-location',()=>{
        const {state}=init('team');audience();
        assert(withResolution(true,()=>noTime(()=>L.request('pit'))));
        setup.WorldState.setClock(21,1,0);
        setup.WorldState.setLocationId(10);State.passage='BastionLowerBar';
        assert(noTime(()=>L.assignDelegation()));
        const d=state.delegation,actor=U.person(d.agentId),target=U.person(d.targetId);
        assert(actor&&target&&U.adult(actor)&&U.adult(target));
        const funds=S.state().treasury;
        actor.state.currentLocation=5;target.state.currentLocation=13;
        setup.WorldState.setClock(21,12,0);L.processDelegation();
        assert(!d.done,"not observing a target in another district");
        actor.state.currentLocation=target.state.currentLocation;
        setup.WorldState.setClock(22,12,0);L.processDelegation();
        assert(d.done);assert(['observed','lost'].includes(d.outcome));
        assert.equal(S.state().treasury,funds);
    });
    test('fence chief can audit real inventory, cannot mint stock or repeat on same day',()=>{
        const {state,career}=init('audit-fence');
        assert(L.assign('fence',L.PLAYER,'test',true));
        const W=setup.UnderworldFence;W.state().suspicion=12;
        const before=S.state().treasury,stock=W.state().stock.length;
        setup.WorldState.setLocationId(7);State.passage='BastionWarehouses';
        assert(noTime(()=>L.auditFence()));assert.equal(W.state().suspicion,10);
        assert(!noTime(()=>L.auditFence()));assert.equal(W.state().stock.length,stock);
        assert.equal(S.state().treasury,before);assert.equal(career.grade,3);
    });
    test('boss takeover frees old player office, avoiding impossible two-rank authority',()=>{
        const {state,career}=init('coup');audience();
        assert(withResolution(true,()=>noTime(()=>L.request('pit'))));
        setup.WorldState.setClock(21,12,0);
        assert(withResolution(true,()=>noTime(()=>L.request('business'))));
        setup.WorldState.setClock(22,1,0);
        setup.WorldState.setLocationId(10);State.passage='BastionLowerBar';
        assert(withResolution(true,()=>noTime(()=>U.coup('mutiny'))));
        assert.equal(career.status,'leader');assert.equal(career.grade,5);
        assert.equal(state.playerOffice,null);assert.equal(state.posts.business,null);
    });
    test('ambitious NPC may autonomously replace a weak chief and leave a real vacancy',()=>{
        const {state,career}=init('npc-contest');
        const oldId=state.posts.pit;
        const source=['bar','collections','routes','fence','mycelium'].find(post=>
            state.posts[post]&&state.posts[post]!==oldId);
        const candidate=source&&U.person(state.posts[source]);
        assert(source&&candidate&&oldId&&candidate.id!==oldId);
        const gang=S.state().gang;
        gang[oldId].loyalty=7;gang[oldId].resentment=85;gang[oldId].ambition=5;
        gang[candidate.id].loyalty=99;gang[candidate.id].resentment=0;gang[candidate.id].ambition=98;
        setup.WorldState.setClock(23,1,0);
        assert(L.considerNpcCompetition());
        assert.equal(state.posts.pit,candidate.id);
        assert.equal(state.posts[source],null,"a real lateral transfer vacates its occupied source office");
        assert.equal(L.memberGrade(oldId),2);
        assert.equal(U.person(oldId).state.underworldFormerOffice081.post,'pit');
        assert.equal(career.grade,2);
        assert(!state.history.some(h=>h.type==='appointment'&&h.holder===L.PLAYER));
        assert(state.history.some(h=>h.type==='npcWonOffice'));
    });
    test('four localizations contain the new offices, reactions, and voluntary nomination',()=>{
        for(const lang of ['fr','en','es','hu']){
            const copy=setup.translations[lang];
            for(const suffix of ['office.pit','office.street','spontaneous','decline','appointed',
                'request.business','outcome.observed','fenceReviewed','sponsorNamed']){
                assert.equal(typeof copy['underworld081.'+suffix],'string',lang+':'+suffix);
                assert(copy['underworld081.'+suffix].length>5);
            }
            assert(copy['underworld.rank.3']!==copy['underworld.rank.4']);
        }
    });
    test('save serialization retains unique offices and bounded event history',()=>{
        const {state}=init('persist');
        for(let i=0;i<100;i++)L.record('filler',{i});
        const data=JSON.parse(JSON.stringify(state));
        assert.equal(data.initialized,true);
        assert(data.history.length<=32);
        assert.deepEqual(Object.keys(data.posts).sort(),Object.keys(L.POSITIONS).sort());
        assert.equal(new Set(Object.values(data.posts).filter(Boolean)).size,
            Object.values(data.posts).filter(Boolean).length);
    });
    // v0.3.94: when the parrain falls, everyone moves up one rank.
    test('the lieutenant inherits and every rank below moves up',()=>{
        const {state,career,boss}=init('heir',2);
        const lieutenant=state.posts.business;
        assert(lieutenant&&lieutenant!==L.PLAYER,'an NPC lieutenant');
        const chiefs=['casino','pit','bar'].map(k=>state.posts[k]).filter(id=>id&&id!==L.PLAYER);
        assert(chiefs.length,'a business chief below the lieutenant');
        const filledBefore=Object.values(state.posts).filter(Boolean).length;
        const spare=L.crew().filter(p=>!L.occupiedBy(p.id)).length;
        setup.NPCState.markDead(boss,'qa');
        assert(U.resolveSuccession());
        assert.equal(career.bossId,lieutenant,'the lieutenant is the new parrain');
        assert(!Object.values(state.posts).includes(lieutenant),'he left his seat');
        const newLieutenant=state.posts.business;
        assert(chiefs.includes(newLieutenant),'a business chief moved up');
        assert.equal(S.state().deputyId,newLieutenant);
        assert.equal(state.memberGrades[newLieutenant],4);
        const seats=Object.values(state.posts).filter(Boolean);
        assert.equal(new Set(seats).size,seats.length,'one seat each');
        // The lieutenant's seat is refilled from below unless nobody is left.
        assert(seats.length>=(spare?filledBefore:filledBefore-1),'the emptied seats were filled from below');
    });
    test('a player who is lieutenant becomes the parrain without a fight',()=>{
        const {state,career,boss}=init('player-heir',3);
        L.assign('business',L.PLAYER,'appointed',false);
        assert.equal(career.grade,4);
        setup.NPCState.markDead(boss,'qa');
        assert(U.resolveSuccession());
        assert.equal(career.status,'leader');
        assert.equal(career.grade,5);
        assert.equal(career.takeover.method,'succession');
        assert(state.posts.business&&state.posts.business!==L.PLAYER,'a chief took the lieutenant seat');
    });
    test('a player chief moves up into the lieutenant seat',()=>{
        const {state,career,boss}=init('player-up',2);
        L.assign('casino',L.PLAYER,'appointed',false);
        assert.equal(career.grade,3);
        setup.NPCState.markDead(boss,'qa');
        assert(U.resolveSuccession());
        assert.equal(state.posts.business,L.PLAYER);
        assert.equal(career.grade,4);
        assert.equal(career.status,'member');
    });
}
