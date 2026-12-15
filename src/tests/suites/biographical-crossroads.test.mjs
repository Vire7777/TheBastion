/* v039 - biographical causes, adult/youth relationships, displayed testimony. */
export function registerBiographicalCrossroads039Tests(h){
    const {testAt,assert,setup,resetExpeditionWorld}=h;
    let serial=10800;
    const test=(title,fn)=>testAt(serial++,`v039 biography: ${title}`,fn);
    const day=n=>setup.WorldState.setDay(n);
    const fresh=(domain='illness',{seed=domain,minor=false,kind='foodBatchSymptoms',visible=false}={})=>{
        resetExpeditionWorld({day:2,hour:12,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed:`bio039:${seed}`,counters:{},persistent:{}}});
        const S=setup.SocialFabric,all=setup.NPCState.population();
        const subject=all.find(p=>S.present(p) && Number(p.age)<18===Boolean(minor))
            ||all.find(p=>S.present(p)&&Number(p.age)>=18);
        assert(subject);
        // visible: the test talks to the ally, who must be in sight right now.
        const ally=all.find(p=>S.present(p) && p.id!==subject.id && Number(p.age)>=18
            &&p.familyId!==subject.familyId&&(!visible||setup.NPC.isVisibleToPlayer(p))),third=all.find(p=>S.present(p)
            &&p.id!==subject.id&&p.id!==ally.id&&Number(p.age)>=18);
        assert(ally&&third);
        subject.homeLocation=10;ally.homeLocation=10;third.homeLocation=10;
        subject.socialLinks=[];
        setup.NPC.addMutualRole(subject,ally,'friend','friend',
            {trust:24,affinity:15,resentment:0},{trust:20,affinity:15,resentment:0});
        const link=setup.NPC.getLink(subject,ally.id);
        assert(link&&link.roles.includes('friend'));
        let record;
        const id=`test039:${domain}:${seed}`;
        const emit=(source,type,actorIds,truth={})=>{
            record=S.record({id,source,family:'residentRelations',type,
                actorIds,truth,knownTo:[],witnessIds:actorIds.filter(x=>x!==third.id)});
            assert(record);return record;
        };
        if(domain==='illness'){
            subject.state.illness={type:'stomach',severity:32,remainingMinutes:3200};
            emit('socialFabric021',kind,[subject.id],{originId:id,symptom:'stomach'});
        }else if(domain==='loss'){
            third.alive=false;third.state.departedFromBastion=true;
            subject.state.burnerLosses=[{personId:third.id,day:2,child:true}];
            emit('burnerPopulation','taken',[third.id,subject.id],
                {personId:third.id,day:2,relatives:[subject.id]});
        }else if(domain==='arrival'){
            subject.familyId='family-new-039';
            emit('population','familyArrival',[subject.id],
                {familyId:subject.familyId,people:[subject.id],arrivedDay:2});
        }else if(domain==='work'){
            subject.occupation='porter';subject.workLocation=12;
            subject.state.socialWageDockUntil=4;
            emit('npcAutonomy','rankReprisal',[third.id,subject.id],
                {actorId:third.id,targetId:subject.id,kind:'rankReprisal'});
        }else if(domain==='recovery'){
            const profile=setup.NPCDailyVariety.drug(subject);
            assert(profile,'adult dependency profile');
            profile.eligible=true;profile.dependence=55;
            emit('npcAutonomy','withdrawalCare',[third.id,subject.id],
                {actorId:third.id,targetId:subject.id,kind:'withdrawalCare'});
        }else throw new Error('unknown domain '+domain);
        day(4);
        setup.WorldState.setLocationId(10);
        const old=setup.NPCBehaviour.dimension;
        setup.NPCBehaviour.dimension=(_p,k)=>k==='compassion'?90:old(_p,k);
        // Returning restore is used after creating actual events, and every
        // test resets the population before touching the next context.
        return {S,domain,subject,ally,third,record,link,restore:()=>{setup.NPCBehaviour.dimension=old;}};
    };
    const act=c=>{
        const context=c.S.biographicalContext(c.record,4);
        assert(context,`context for ${c.domain}`);
        assert.equal(context.subject.id,c.subject.id);
        assert.equal(context.ally.id,c.ally.id);
        const kind=c.S.biographicalKind(context);
        assert(kind,`action for ${c.domain}`);
        const record=c.S.biographicalEvent(context,4,kind);
        assert(record,`${c.domain} created ${kind}`);
        assert.equal(record.threadId,c.record.id);
        assert.equal(record.truth.originType,c.record.type);
        assert(!setup.EventLedger.knows(record.id,'player'));
        return record;
    };
    test('real illness can cause a material gesture with no magical cure',()=>{
        const c=fresh('illness');try{
            setup.NPCEconomy.changeStock(c.ally,'food',10);
            setup.NPCEconomy.changeStock(c.subject,'food',-50);
            const beforeA=setup.NPCEconomy.stock(c.ally,'food');
            const beforeS=setup.NPCEconomy.stock(c.subject,'food');
            const record=act(c);
            assert.equal(record.truth.kind,'illnessProvision');
            assert.equal(setup.NPCEconomy.stock(c.ally,'food'),beforeA-1);
            assert.equal(setup.NPCEconomy.stock(c.subject,'food'),beforeS+1);
            assert.equal(c.subject.state.illness.severity,32);
            assert(!setup.EventLedger.knows(c.record.id,'player'));
        }finally{c.restore();}
    });
    test('illness visit leaves no fictional ration when no stock can be shared',()=>{
        const c=fresh('illness',{seed:'visit'});try{
            setup.NPCEconomy.changeStock(c.ally,'food',-50);
            const r=act(c);assert.equal(r.truth.kind,'illnessVisit');
            assert.equal(r.truth.amount,0);
        }finally{c.restore();}
    });
    test('a minor can be helped by a real adult after getting sick',()=>{
        const c=fresh('illness',{seed:'young',minor:true});try{
            const oldLink=c.link.trust;
            const r=act(c);
            assert(r);assert(c.subject.age<18);
            assert.equal(setup.NPC.getLink(c.subject,c.ally.id).trust,oldLink+(r.truth.kind==='illnessProvision'?4:2));
            assert.equal(setup.NPC.getLink(c.ally,c.subject.id).trust,20+(r.truth.kind==='illnessProvision'?3:2));
            assert(!setup.WorldState.has('biographicalCrossroads039'));
        }finally{c.restore();}
    });
    test('Burners removal affects a survivor without asserting anyone died',()=>{
        const c=fresh('loss');try{
            const r=act(c);assert.equal(r.truth.kind,'lossCompany');
            assert.equal(r.truth.originId,c.record.id);
            assert.equal(c.record.truth.personId,c.third.id);
            assert(!r.truth.death && !r.truth.deceased);
            assert(!r.actorIds.includes(c.third.id));
        }finally{c.restore();}
    });
    test('a bereaved child still has a nonsexual social trajectory',()=>{
        const c=fresh('loss',{seed:'child',minor:true});try{
            const r=act(c);assert.equal(r.truth.kind,'lossCompany');
            assert(r.actorIds.includes(c.subject.id));
            assert(!r.actorIds.includes(c.third.id));
        }finally{c.restore();}
    });
    test('a new family member meets a real existing neighbor, not a phantom contact',()=>{
        const c=fresh('arrival');try{
            const r=act(c);
            assert(['arrivalWelcome','arrivalParcel'].includes(r.truth.kind));
            assert.notEqual(c.subject.familyId,c.ally.familyId);
            assert.equal(r.actorIds.length,2);
            assert(!r.actorIds.includes('npc_offscreen'));
        }finally{c.restore();}
    });
    test('real pay deduction may affect adult relationships without changing payroll',()=>{
        const c=fresh('work');try{
            const previous=c.subject.state.socialWageDockUntil;
            const wallet=setup.NPCEconomy.profile(c.subject).wallet;
            const r=act(c);assert.equal(r.truth.kind,'wageSolidarity');
            assert.equal(c.subject.state.socialWageDockUntil,previous);
            assert.equal(setup.NPCEconomy.profile(c.subject).wallet,wallet);
            assert(!r.actorIds.includes(c.third.id));
        }finally{c.restore();}
    });
    test('an actual care event can influence adult recovery without changing dependence',()=>{
        const c=fresh('recovery');try{
            const prior=setup.NPCDailyVariety.drug(c.subject).dependence;
            const r=act(c);assert.equal(r.truth.kind,'recoveryVisit');
            assert.equal(setup.NPCDailyVariety.drug(c.subject).dependence,prior);
            assert(c.subject.age>=18&&c.ally.age>=18);
        }finally{c.restore();}
    });
    test('a fabricated, unrecorded cause never triggers a social event',()=>{
        const c=fresh('illness',{seed:'noFake'});try{
            const context=c.S.biographicalContext(c.record,4);
            assert(context);
            const fake={...context,record:{...c.record,id:'unwritten:no-real-origin'}};
            assert.equal(c.S.biographicalEvent(fake,4,'illnessVisit'),null);
        }finally{c.restore();}
    });
    test('the same cause cannot produce duplicate initial social incidents',()=>{
        const c=fresh('loss',{seed:'one'});try{
            act(c);
            assert.equal(c.S.biographicalEvent(c.S.biographicalContext(c.record,4),4,'lossCompany'),null);
            assert(c.S.biographicalRecord(c.record.id));
        }finally{c.restore();}
    });
    test('a second moment can be remembered even after actual illness recovers',()=>{
        const c=fresh('illness',{seed:'afterRecovery'});try{
            const first=act(c);
            c.subject.state.illness=null;day(9);
            const context=c.S.biographicalPreviousContext(c.record,first);
            assert(context);
            const follow=c.S.biographicalEvent(context,9,'stayedClose','followup');
            assert(follow);assert.equal(follow.truth.previousId,first.id);
            assert.equal(follow.threadId,c.record.id);
            assert.equal(c.S.biographicalEvent(context,9,'stayedClose','followup'),null);
        }finally{c.restore();}
    });
    test('a spoken event must be rendered to its actual speaker',()=>{
        const c=fresh('loss',{seed:'render'});try{
            const rec=act(c);
            const preview=c.S.act(c.subject,`social021:biographyTalk:${rec.id}`);
            assert(preview._bio039);
            assert(!setup.EventLedger.knows(rec.id,'player'));
            assert(!c.S.observeDisplayed(preview,'pretend render',c.subject));
            assert(!c.S.observeDisplayed(preview,preview.text,c.ally));
            assert(!setup.EventLedger.knows(rec.id,'player'));
            assert(c.S.observeDisplayed(preview,preview.text,c.subject));
            assert(setup.EventLedger.knows(rec.id,'player'));
            assert(!setup.EventLedger.knows(c.record.id,'player'));
            assert(c.S.biographicalHeard(rec,c.subject.id));
            assert(!c.S.biographicalHeard(rec,c.ally.id));
        }finally{c.restore();}
    });
    test('two speakers each have an independent rendered account',()=>{
        const c=fresh('arrival',{seed:'twoVoices',visible:true});try{
            const rec=act(c);
            for(const p of [c.subject,c.ally]){
                const reply=c.S.act(p,`social021:biographyTalk:${rec.id}`);
                assert(reply._bio039);
                assert(c.S.observeDisplayed(reply,reply.text,p));
                assert(c.S.biographicalHeard(rec,p.id));
            }
            assert.equal(c.S.biographicalAccount(c.subject),null);
            assert.equal(c.S.biographicalAccount(c.ally),null);
        }finally{c.restore();}
    });
    test('dead, distant or temporarily absent NPCs cannot create a new act',()=>{
        const c=fresh('work',{seed:'absence'});try{
            const context=c.S.biographicalContext(c.record,4);
            c.ally.state.expeditionAwayId='away';
            assert(!c.S.biographicalEvent(context,4,'wageSolidarity'));
            c.ally.state.expeditionAwayId=null;
            setup.WorldState.setLocationId(13);
            assert.equal(c.S.biographicalAccount(c.subject),null);
        }finally{c.restore();}
    });
    test('no adult-only wage or dependency action can involve a child',()=>{
        const c=fresh('work',{seed:'adultOnly'});try{
            const context=c.S.biographicalContext(c.record,4);
            c.ally.age=14;
            assert(!c.S.biographicalEvent(context,4,'wageSolidarity'));
        }finally{c.restore();}
    });
    test('spontaneous production is bounded, deterministic and leaves player ignorant',()=>{
        const c=fresh('loss',{seed:'clock'});try{
            const oldRoll=c.S.biographicalRoll;c.S.biographicalRoll=()=>0;
            try{
                const n=c.S.advanceBiographicalCrossings(4);
                assert.equal(n,1);
                assert.equal(c.S.advanceBiographicalCrossings(4),0);
                const r=c.S.biographicalRecord(c.record.id);
                assert(r);assert(!setup.EventLedger.knows(r.id,'player'));
                day(9);
                const count=c.S.advanceBiographicalCrossings(9);
                assert(count<=1);
            }finally{c.S.biographicalRoll=oldRoll;}
        }finally{c.restore();}
    });
    test('all translations contain specific versions of the two roles',()=>{
        const c=fresh('illness',{seed:'translations'});try{
            for(const lang of ['fr','en','es','hu']){
                const entries=setup.translations[lang];
                assert(entries['social021.bio039.ask']);
                for(const kind of ['lossCompany','lossDistance','illnessProvision','illnessVisit',
                    'arrivalParcel','arrivalWelcome','recoveryVisit','wageSolidarity','wageDistance',
                    'stayedClose','driftedApart'])for(const role of ['subject','ally']){
                    const val=entries[`social021.bio039.${kind}.${role}`];
                    assert(val&&val.includes('{other}'),`${lang} ${kind} ${role}`);
                }
            }
        }finally{c.restore();}
    });
}
