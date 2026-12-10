/* v0.2.027: one persisted mediation queue and one policy-driven resolution
 * and testimony pipeline across the same 180 real residents. */
export function registerSocialMediationConvergence027Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld,fs,path,SRC}=h;
    let order=9290;
    const test=(name,fn)=>testAt(order++,`v027 common resident mediation: ${name}`,fn);
    const reset=(seed='social027',day=2)=>{
        resetExpeditionWorld({day,hour:11,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const young=(seed='social027-young')=>{
        const S=reset(seed),Y=setup.YouthLives,pair=Y.candidates(2)[0];
        assert(pair);
        const ep=Y.start(pair.a,pair.b,'blame',2);
        assert(ep);
        return {S,Y,actor:pair.a,target:pair.b,ep,record:setup.EventLedger.findRecord(`${ep.id}:begin`)};
    };
    const adult=(seed='social027-adult')=>{
        const S=reset(seed),N=setup.NPCAutonomy;
        const [actor,target]=setup.NPCState.population().filter(p=>N.available(p,2));
        assert(actor&&target);
        const record=N.perform({actor,target,kind:'quarrel'},2);
        assert(record);
        return {S,N,actor,target,record};
    };
    const teach=(record,speaker)=>setup.EventLedger.teach(record.id,'player',
        {firsthand:true,sourceId:speaker.id});
    test('single root includes cases and both content streams, no independent cases root',()=>{
        const S=reset('027-single-root');
        assert.equal(S.VERSION,9);
        const root=S.ensure();
        assert.strictEqual(root.interventions,S.interventions());
        assert.strictEqual(root.streams.npcSocialAutonomy,undefined);
        assert.equal(S.interventions().version,1);
        assert.equal(setup.WorldState.has('socialInterventions021'),false);
        setup.NPCAutonomy.ensure();setup.YouthLives.state();
        assert.deepEqual(Object.keys(S.ensure().streams).sort(),['npcSocialAutonomy','youthLives209']);
        assert.equal(setup.NPCState.population().length,180);
    });
    test('obsolete standalone intervention save section is discarded, not migrated',()=>{
        const S=reset('027-legacy');
        setup.WorldState.set('socialInterventions021',{version:1,cases:{fake:{status:'pending'}}});
        const cases=S.interventions().cases;
        assert.equal(Object.keys(cases).length,0);
        assert.equal(setup.WorldState.has('socialInterventions021'),false);
        assert.strictEqual(cases,S.ensure().interventions.cases);
    });
    test('single state retains intervened cases and two producers after a serialized save',()=>{
        const S=reset('027-save');
        S.interventions().cases['real-case']={day:2,status:'pending',sourceId:'a',targetId:'b'};
        setup.NPCAutonomy.ensure().lastDay=4;
        setup.YouthLives.state().lastDay=4;
        const data=JSON.stringify(S.ensure());
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(JSON.stringify(S.ensure()),data);
        assert.equal(S.interventions().cases['real-case'].status,'pending');
        assert.equal(setup.WorldState.has('socialInterventions021'),false);
    });
    test('every policy that supports mediation supplies both story and consequence functions',()=>{
        const S=reset('027-policies');
        // Intergenerational events are authored stories but not mediable cases.
        // Mediation-capable policies must supply the pair, never a partial API.
        let mediators=0;
        for (const policy of Object.values(S.producers)) {
            const story=typeof policy.mediationStory==='function';
            const apply=typeof policy.applyMediation==='function';
            assert.equal(story,apply,'a partial mediation interface would corrupt outcomes');
            if (story) mediators++;
        }
        assert.equal(mediators,2);
        const count=setup.WorldTimeHooks.list().length;
        assert.throws(()=>S.registerProducer('incomplete-interventions',30,{
            source:'fake',getState:()=>({}),onDay:()=>0,
            acceptParticipants:()=>true,rumourPerception:()=>({}),mediationStory:()=>null
        }),/Invalid\/duplicate/);
        assert.equal(setup.WorldTimeHooks.list().length,count);
    });
    test('youth mediator candidate is found through EventLedger only after firsthand testimony',()=>{
        const {S,actor,ep,record}=young('027-youth-discovery');
        assert.equal(S.possible(actor),null);
        setup.EventLedger.teach(record.id,'player',{firsthand:false,sourceId:actor.id});
        assert.equal(S.possible(actor),null);
        teach(record,actor);
        assert.equal(S.possible(actor)?.id,`${ep.id}:begin`);
        assert.equal(S.story(record.id)?.record.source,'youth209');
    });
    test('adult mediator candidate uses the same discovery path',()=>{
        const {S,actor,record}=adult('027-adult-discovery');
        assert.equal(S.possible(actor),null);
        teach(record,actor);
        assert.equal(S.possible(actor)?.id,record.id);
        assert.equal(S.story(record.id)?.record.source,'npcAutonomy');
    });
    test('hearsay alone cannot enable mediation for either age group',()=>{
        const {S,actor,record}=adult('027-adult-hearsay');
        setup.EventLedger.teach(record.id,'player',{firsthand:false,sourceId:actor.id});
        assert.equal(S.possible(actor),null);
        const {S:other,actor:youngActor,record:youngRec}=young('027-youth-hearsay');
        setup.EventLedger.teach(youngRec.id,'player',{firsthand:false,sourceId:youngActor.id});
        assert.equal(other.possible(youngActor),null);
    });
    test('adult-specific quarrel condition cannot offer mediation from an unrelated kind',()=>{
        const {S,record}=adult('027-adult-eligibility');
        assert(S.story(record.id));
        const persisted=setup.EventLedger.findRecord(record.id);
        persisted.type='aid';
        assert.equal(S.story(record.id),null);
        persisted.type='quarrel';
        setup.WorldState.setClock(22,11,0);
        assert.equal(S.story(record.id),null);
    });
    test('young follow-up events are never mistaken for a new mediable opening',()=>{
        const {S,Y,ep,record}=young('027-episode-eligibility');
        assert(S.story(record.id));
        Y.advanceEpisode(ep,ep.nextDay);
        assert.equal(ep.status,'resolved');
        assert.equal(S.story(record.id),null);
        assert.equal(S.story(ep.lastEventId),null);
    });
    test('policy cannot substitute participants or turn a real adult record into youth story',()=>{
        const {S,record,actor,target}=adult('027-provenance');
        const adultPolicy=S.policyForSource('npcAutonomy');
        const prior=adultPolicy.mediationStory;
        try {
            adultPolicy.mediationStory=rec=>({...prior(rec),actor:target,target:actor});
            assert.equal(S.story(record.id),null);
        } finally {adultPolicy.mediationStory=prior;}
        const persisted=setup.EventLedger.findRecord(record.id);
        const before=persisted.source;
        try {persisted.source='youth209';assert.equal(S.story(record.id),null);}
        finally {persisted.source=before;}
    });
    test('policy ages are checked while staging an actual mediation',()=>{
        const {S,target,record}=adult('027-policy-age');
        assert(S.story(record.id));
        const was=target.age;
        try {target.age=17;assert.equal(S.story(record.id),null);}
        finally {target.age=was;}
    });
    test('render gate rejects unseen lines, wrong resident and already observed replies',()=>{
        const {S,actor,target,record}=adult('027-render-gate');
        const meta={speaker:actor.id,observed:false};
        const result={text:'A sentence',_social021:meta};
        const check=(renderedPerson,visibleText)=>S.wasRenderedTo({result,visibleText,renderedPerson,meta,speakerId:actor.id});
        assert.equal(check(target,result.text),false);
        assert.equal(check(actor,'An invented sentence'),false);
        assert.equal(check(actor,result.text),true);
        meta.observed=true;
        assert.equal(check(actor,result.text),false);
        assert.equal(S.wasRenderedTo({result:{text:'x'},visibleText:'x',renderedPerson:actor,
            meta:null,speakerId:actor.id}),false);
        assert(record.id);
    });
    test('same policy resolves youth reconciliation through one shared controller',()=>{
        const {S,actor,target,ep,record}=young('027-young-resolution');
        teach(record,actor);
        const oldRoll=setup.RNG.unitFrom;
        setup.RNG.unitFrom=key=>String(key).includes(':social021:offer:')?.01:oldRoll(key);
        const policy=S.policyForSource('youth209'),oldApply=policy.applyMediation;
        let calls=0;
        try {
            const offer=S.act(actor,`social021:offer:${record.id}`);
            assert(offer._social021.accepted);
            assert(S.observeDisplayed(offer,offer.text,actor));
            assert(S.pendingFor(target));
            const orig=S.resolveMediation;
            S.resolveMediation=()=>({success:true,skill:4});
            let answer;
            try {answer=S.act(target,`social021:mediate:${record.id}`);}
            finally {S.resolveMediation=orig;}
            policy.applyMediation=(story,success)=>{calls++;return oldApply(story,success);};
            assert.equal(S.observeDisplayed(answer,answer.text,actor),false);
            assert.equal(ep.status,'open');
            assert(S.observeDisplayed(answer,answer.text,target));
            assert.equal(calls,1);
            assert.equal(ep.status,'resolved');
            assert.equal(ep.outcome,'reconcile');
            assert.equal(S.interventions().cases[record.id].status,'reconciled');
            assert(setup.EventLedger.has(`${ep.id}:outcome`));
            assert.equal(S.observeDisplayed(answer,answer.text,target),false);
            assert.equal(calls,1);
        } finally {setup.RNG.unitFrom=oldRoll;policy.applyMediation=oldApply;}
    });
    test('adult mediation uses the same resolution dispatcher but adult link effects',()=>{
        const {S,actor,target,record}=adult('027-adult-resolution');
        teach(record,actor);
        const oldRoll=setup.RNG.unitFrom;
        setup.RNG.unitFrom=key=>String(key).includes(':social021:offer:')?.01:oldRoll(key);
        const policy=S.policyForSource('npcAutonomy'),oldApply=policy.applyMediation;
        let calls=0;
        try {
            const offer=S.act(actor,`social021:offer:${record.id}`);
            assert(S.observeDisplayed(offer,offer.text,actor));
            const orig=S.resolveMediation;
            S.resolveMediation=()=>({success:false,skill:2});
            let answer;
            try {answer=S.act(target,`social021:mediate:${record.id}`);}
            finally {S.resolveMediation=orig;}
            const before=Number(setup.NPC.getLink(actor,target.id)?.resentment||0);
            policy.applyMediation=(story,success)=>{calls++;return oldApply(story,success);};
            assert(S.observeDisplayed(answer,answer.text,target));
            assert.equal(calls,1);
            assert.equal(S.interventions().cases[record.id].status,'worsened');
            assert(Number(setup.NPC.getLink(actor,target.id).resentment)>before);
            assert(setup.EventLedger.has(`social021:${record.id}:mediation`));
        } finally {setup.RNG.unitFrom=oldRoll;policy.applyMediation=oldApply;}
    });
    test('future absent participant blocks the actual mediation, with no created consequence',()=>{
        const {S,actor,target,record}=adult('027-absent-mediation');
        teach(record,actor);
        const oldRoll=setup.RNG.unitFrom;
        setup.RNG.unitFrom=key=>String(key).includes(':social021:offer:')?.01:oldRoll(key);
        try {
            const offer=S.act(actor,`social021:offer:${record.id}`);
            assert(S.observeDisplayed(offer,offer.text,actor));
            const orig=S.resolveMediation;
            S.resolveMediation=()=>({success:true,skill:4});
            let answer;
            try {answer=S.act(target,`social021:mediate:${record.id}`);}
            finally {S.resolveMediation=orig;}
            target.state.expeditionAwayId='absent';
            assert.equal(S.observeDisplayed(answer,answer.text,target),false);
            assert.equal(S.interventions().cases[record.id].status,'pending');
            assert(!setup.EventLedger.has(`social021:${record.id}:mediation`));
        } finally {setup.RNG.unitFrom=oldRoll;}
    });
    test('no age switch for mediation remains inside the shared intervention controller',()=>{
        reset('027-no-branch');
        const code=fs.readFileSync(path.join(SRC,'javascript/50-npc/64-social-fabric-interactions.js'),'utf8');
        assert(!code.includes('if(!story.adult)'));
        assert(!code.includes('record.source==="youth209"'));
        assert(!code.includes('record.source==="npcAutonomy"'));
        assert(!code.includes('socialInterventions021\",'));
        assert(code.includes('S.policyForSource(story.record.source)'));
        assert(code.includes('S.socialRecords()'));
        assert.equal(setup.NPCState.population().length,180);
    });
}
