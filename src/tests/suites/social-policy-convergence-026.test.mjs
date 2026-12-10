/* v0.2.026 — a single policy registry for source provenance, age rules,
 * rumour perception, account observations and daily dispatch. Old per-age
 * dispatch facades and pre-025 save migration are deliberately gone. */
export function registerSocialPolicyConvergence026Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld,fs,path,SRC}=h;
    let order=9270;
    const test=(title,fn)=>testAt(order++,`v026 social policy convergence: ${title}`,fn);
    const reset=(seed='social026')=>{
        resetExpeditionWorld({day:2,hour:11,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const adults=(seed)=>{
        const S=reset(seed),people=setup.NPCState.population().filter(p=>p.age>=18);
        const actor=people[0],target=people[1],N=setup.NPCAutonomy;
        const record=N.perform({actor,target,kind:'quarrel'},2);
        assert(record);
        return {S,actor,target,record,candidate:{source:'npcAutonomy',key:'npc.autonomy.rumour.quarrel',
            values:{eventId:record.id,actorId:actor.id,targetId:target.id,
                actor:N.fullName(actor),target:N.fullName(target)}}};
    };
    const young=(seed)=>{
        const S=reset(seed),Y=setup.YouthLives,pair=Y.candidates(2)[0];
        assert(pair);
        const ep=Y.start(pair.a,pair.b,'blame',2);
        assert(ep);
        return {S,actor:pair.a,target:pair.b,ep,
            candidate:{source:'youth209',key:'youth209.rumour.blame',
                values:{eventId:ep.lastEventId,actorId:pair.a.id,targetId:pair.b.id,
                    actor:Y.name(pair.a),target:Y.name(pair.b)}}};
    };
    test('no adult or youth standalone day dispatcher exists',()=>{
        const S=reset();
        assert.equal(Object.prototype.hasOwnProperty.call(setup.NPCAutonomy,'onTimeStep'),false);
        assert.equal(Object.prototype.hasOwnProperty.call(setup.YouthLives,'tick'),false);
        assert.equal(typeof S.runProducer,'function');
        assert.equal(setup.WorldTimeHooks.list().filter(h=>
            ['npcSocialAutonomy','youthLives209'].includes(h.id)).length,2);
    });
    test('one registry owns both event sources and their content policies',()=>{
        const S=reset();
        assert.equal(S.VERSION,9);
        assert.equal(S.policyForSource('npcAutonomy'),S.producers.npcSocialAutonomy);
        assert.equal(S.policyForSource('youth209'),S.producers.youthLives209);
        assert.equal(S.policyForSource('opportunityOutcome'),null);
        for(const policy of Object.values(S.producers)) {
            assert.equal(typeof policy.rumourPerception,'function');
            assert.equal(typeof policy.acceptParticipants,'function');
            assert.equal(typeof policy.onDay,'function');
        }
    });
    test('duplicate event sources are rejected before registering another world hook',()=>{
        const S=reset('social026-duplicate'),before=setup.WorldTimeHooks.list().length;
        assert.throws(()=>S.registerProducer('fake-third-policy',99,{
            source:'npcAutonomy',getState:()=>({}),onDay:()=>0,
            acceptParticipants:()=>true,rumourPerception:()=>({})
        }),/Invalid\/duplicate/);
        assert.equal(setup.WorldTimeHooks.list().length,before);
        assert(!S.producers['fake-third-policy']);
    });
    test('an incomplete policy cannot introduce a hidden social scheduler',()=>{
        const S=reset('social026-missing'),before=setup.WorldTimeHooks.list().length;
        assert.throws(()=>S.registerProducer('incomplete',77,{
            source:'another',getState:()=>({}),onDay:()=>1
        }),/Invalid\/duplicate/);
        assert.equal(setup.WorldTimeHooks.list().length,before);
    });
    test('adult event source policy refuses a young participant',()=>{
        const {S,actor,target}=adults('social026-adult-ages');
        const rule=S.policyForSource('npcAutonomy').acceptParticipants;
        assert(rule(actor,target));
        const age=target.age;
        try {target.age=17;assert.equal(rule(actor,target),false);}finally{target.age=age;}
    });
    test('youth event source policy refuses an adult participant',()=>{
        const {S,actor,target}=young('social026-youth-ages');
        const rule=S.policyForSource('youth209').acceptParticipants;
        assert(rule(actor,target));
        const age=target.age;
        try {target.age=24;assert.equal(rule(actor,target),false);}finally{target.age=age;}
    });
    test('one provenance gate refuses a forged adult story told as a youth rumour',()=>{
        const {S,record,candidate}=adults('social026-source-mismatch');
        assert.equal(S.hearRumour({...candidate,source:'youth209'}),false);
        assert.equal(setup.EventLedger.knows(record.id,'player'),false);
    });
    test('adult rumour retains all existing detailed perception fields',()=>{
        const {S,record,candidate}=adults('social026-perception-adult');
        assert(S.hearRumour({...candidate,values:{...candidate.values,amount:13,genders:{actor:'f'}}}));
        const p=setup.EventLedger.findRecord(record.id).perceptions.player;
        assert.equal(p.level,1);
        assert.equal(p.reliability,'rumoured');
        assert.equal(p.values.amount,13);
        assert.equal(p.values.genders.actor,'f');
    });
    test('youth rumour retains street-source uncertainty under the same listener',()=>{
        const {S,ep,candidate}=young('social026-perception-youth');
        assert(S.hearRumour(candidate));
        const p=setup.EventLedger.findRecord(ep.lastEventId).perceptions.player;
        assert.equal(p.sourceId,'street');
        assert.equal(p.firsthand,false);
        assert.equal(p.reliability,'rumoured');
    });
    test('age policy is checked again at actual rumour listening',()=>{
        const {S,target,ep,candidate}=young('social026-age-on-listen');
        const age=target.age;
        try {target.age=25;
            assert.equal(S.hearRumour(candidate),false);
            assert.equal(setup.EventLedger.knows(ep.lastEventId,'player'),false);
        }finally{target.age=age;}
    });
    test('a v025 shared social state survives save and restore unchanged',()=>{
        const S=reset('social026-save');
        S.producers.npcSocialAutonomy.getState().lastDay=12;
        S.producers.youthLives209.getState().lastDay=11;
        const before=JSON.stringify(S.ensure());
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(JSON.stringify(S.ensure()),before);
        assert.equal(setup.WorldState.has('npcAutonomy'),false);
        assert.equal(setup.WorldState.has('youthLives209'),false);
    });
    test('an old save root is removed and never copied into the new social engine',()=>{
        const S=reset('social026-legacy');
        setup.WorldState.set('npcAutonomy',{lastDay:600,recentPairs:[{key:'wrong'}]});
        setup.WorldState.set('youthLives209',{lastDay:600,episodes:[{id:'fake'}]});
        assert.equal(S.ensure().version,9);
        assert(!setup.WorldState.has('npcAutonomy'));
        assert(!setup.WorldState.has('youthLives209'));
        assert.equal(S.producers.npcSocialAutonomy.getState().lastDay,0);
        assert.equal(S.producers.youthLives209.getState().episodes.length,0);
    });
    test('the rumour listener routes by registered source, not hardcoded age strings',()=>{
        reset('social026-static');
        const rumourSource=fs.readFileSync(path.join(SRC,'javascript/41-rumours/20-rumours-system.js'),'utf8');
        const core=fs.readFileSync(path.join(SRC,'javascript/50-npc/53l-social-fabric-core.js'),'utf8');
        assert(rumourSource.includes('policyForSource(candidate.source)'));
        assert(!core.includes('candidate.source==="npcAutonomy"'));
        assert(!core.includes('source==="youth209"'));
    });
    test('policies remain stable across a 60-day game save snapshot',()=>{
        const S=reset('social026-registry');
        const registered=Object.keys(S.producers).sort().join('|');
        const pop=setup.NPCState.population().length;
        setup.WorldState.setClock(3,7,0);
        S.runProducer('youthLives209');S.runProducer('npcSocialAutonomy');
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(Object.keys(S.producers).sort().join('|'),registered);
        assert.equal(setup.NPCState.population().length,pop);
        assert.equal(setup.NPCState.population().length,180);
    });
}
