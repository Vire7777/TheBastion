/* Cross-age skill stories: real residents, real facts, no automatic player knowledge. */
export function registerSharedSkillStories033Tests(h){
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let serial=9300;
    const test=(label,fn)=>testAt(serial++,`v033 shared skill stories: ${label}`,fn);
    const reset=(seed='skill-033')=>{
        resetExpeditionWorld({day:2,hour:11,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const adults=(seed='adult-skill')=>{
        const S=reset(seed),N=setup.NPCAutonomy;
        const people=setup.NPCState.population().filter(p=>Number(p.age)>=18&&N.available(p));
        const actor=people[0],target=people.find(p=>p.id!==actor.id&&N.available(p));
        assert(actor&&target);
        const rec=N.perform({actor,target,kind:'misplacedObject',amount:0,objectCause:'misplaced'},2);
        assert(rec);
        setup.WorldState.setLocationId(rec.locationId);
        return {S,N,actor,target,rec};
    };
    const youths=(seed='youth-skill')=>{
        const S=reset(seed),Y=setup.YouthLives;
        const pair=Y.candidates(2)[0];assert(pair);
        const ep=Y.start(pair.a,pair.b,'misplacedObject',2);assert(ep);
        const rec=setup.EventLedger.findRecord(ep.lastEventId);assert(rec);
        setup.WorldState.setLocationId(rec.locationId);
        return {S,Y,actor:pair.a,target:pair.b,ep,rec};
    };
    const youthAccount=({Y,actor})=>{
        const old=Y.roll;Y.roll=()=>0.8;
        try{const line=Y.account(actor);assert(line._youth209?.phase==='account');
            assert.equal(Y.observeDisplayed(line,'not displayed',actor),false);
            assert(Y.observeDisplayed(line,line.text,actor));return line;
        }finally{Y.roll=old;}
    };
    const adultAccount=({N,actor,rec})=>{
        const line=N.ask(actor,rec.id);assert(line._npcAdultAccount023);
        assert.equal(N.observeDisplayed(line,'not displayed',actor),false);
        assert(N.observeDisplayed(line,line.text,actor));return line;
    };
    test('adult and young lives share one event-ledger source of truth and the original population',()=>{
        const a=adults();assert.equal(a.rec.truth.objectCause,'misplaced');
        assert.equal(setup.NPCState.population().length,180);
        const y=youths();assert.equal(y.rec.truth.objectCause,'misplaced');
        assert.equal(setup.NPCState.population().length,180);
        assert.equal(y.ep.kind,'misplacedObject');
    });
    test('an adult cannot inspect the private event until the owner really speaks',()=>{
        const ctx=adults();const {S,N,actor,rec}=ctx;
        assert.equal(S.misplacedCase(actor),null);
        const preview=N.ask(actor,rec.id);assert(preview.text.includes(ctx.target.firstName));
        assert(!setup.EventLedger.knows(rec.id,'player'));
        assert.equal(S.misplacedCase(actor),null);
        assert.equal(N.observeDisplayed(preview,'a different reply',actor),false);
        assert.equal(S.misplacedCase(actor),null);
        assert(N.observeDisplayed(preview,preview.text,actor));
        assert.equal(S.misplacedCase(actor)?.id,rec.id);
        assert(S.actionGroups(actor).flatMap(x=>x.actions).some(x=>x.id===`social021:search:${rec.id}`));
        assert.equal(S.misplacedCase(ctx.target),null,'an accused listener cannot read the owner\'s private clue');
    });
    test('adult search finds an actually mislaid object, but only after the displayed response',()=>{
        const {S,N,actor,target,rec}=adults('adult-success');adultAccount({S,N,actor,rec});
        const original=setup.RNG.unitFrom;
        setup.RNG.unitFrom=key=>String(key).includes(':social021:missing:')?0:original(key);
        try{
            const trust=Number(setup.NPC.getLink(actor,target.id)?.trust||0);
            const result=S.act(actor,`social021:search:${rec.id}`);
            assert(result._social021?.found);
            assert.equal(S.interventions().cases[rec.id],undefined);
            assert.equal(S.observeDisplayed(result,'different words',actor),false);
            assert.equal(S.observeDisplayed(result,result.text,target),false);
            assert.equal(S.interventions().cases[rec.id],undefined);
            assert(S.observeDisplayed(result,result.text,actor));
            assert.equal(S.interventions().cases[rec.id].status,'found');
            assert.equal(S.misplacedCase(actor),null);
            const search=setup.EventLedger.findRecord(`social021:${rec.id}:search`);
            assert(search && search.truth.objectCause==='misplaced' && search.truth.found);
            assert(setup.EventLedger.knows(search.id,'player'));
            assert(Number(setup.NPC.getLink(actor,target.id)?.trust||0)>=trust);
            assert.equal(S.observeDisplayed(result,result.text,actor),false);
        }finally{setup.RNG.unitFrom=original;}
    });
    test('a young person can find their object with the same Observation/Reasoning contract',()=>{
        const ctx=youths('young-success');const {S,Y,actor,ep,rec,target}=ctx;
        youthAccount(ctx);assert.equal(S.misplacedCase(actor)?.id,rec.id);
        const original=setup.RNG.unitFrom;
        setup.RNG.unitFrom=key=>String(key).includes(':social021:missing:')?0:original(key);
        try{
            const result=S.act(actor,`social021:search:${rec.id}`);assert(result._social021.found);
            assert.equal(ep.status,'open');assert(S.observeDisplayed(result,result.text,actor));
            assert.equal(ep.status,'resolved');assert.equal(ep.outcome,'foundObject');
            assert(setup.EventLedger.findRecord(`${ep.id}:outcome`));
            assert.equal(S.misplacedCase(actor),null);
            assert.equal(Y.advanceEpisode(ep,ep.nextDay),null);
            assert(Number(target.age)<18 && Number(actor.age)<18);
        }finally{setup.RNG.unitFrom=original;}
    });
    test('an accused young resident cannot repeat a recovery they never witnessed',()=>{
        const c=youths('youth-firsthand-boundary');youthAccount(c);
        const original=setup.RNG.unitFrom;
        setup.RNG.unitFrom=key=>String(key).includes(':social021:missing:')?0:original(key);
        try {
            const found=c.S.act(c.actor,`social021:search:${c.rec.id}`);
            assert(c.S.observeDisplayed(found,found.text,c.actor));
            const youthOutcome=setup.EventLedger.findRecord(`${c.ep.id}:outcome`);
            assert(youthOutcome.actorIds.includes(c.target.id));
            assert(!youthOutcome.witnessIds.includes(c.target.id));
            const previous=c.Y.roll;c.Y.roll=()=>0.8;
            try {
                const reply=c.Y.account(c.target);
                // A different active story may be picked first in the unified
                // social queue. For this case its beginning still comes before
                // any outcome the accused resident did not witness.
                const next=c.Y.chapterFor(c.target,c.ep);
                assert.equal(next,null,'the accused has no unseen recovery chapter to tell');
                assert.equal(setup.EventLedger.knows(youthOutcome.id,'player'),false);
                if (reply._youth209?.episodeId===c.ep.id) {
                    assert.equal(reply._youth209.eventId,`${c.ep.id}:begin`);
                    assert(!reply.text.includes('retrouvé'));
                }
            }finally{c.Y.roll=previous;}
        }finally{setup.RNG.unitFrom=original;}
    });
    test('a failed search never fabricates proof or a guilty party',()=>{
        const ctx=youths('young-inconclusive');const {S,actor,rec,ep}=ctx;youthAccount(ctx);
        const original=setup.RNG.unitFrom;
        setup.RNG.unitFrom=key=>String(key).includes(':social021:missing:')?0.999:original(key);
        try{
            const result=S.act(actor,`social021:search:${rec.id}`);assert(!result._social021.found);
            assert(S.observeDisplayed(result,result.text,actor));
            assert.equal(S.interventions().cases[rec.id].status,'unconfirmed');
            assert.equal(ep.status,'open');
            assert.equal(setup.EventLedger.findRecord(`social021:${rec.id}:search`).truth.objectCause,'unconfirmed');
        }finally{setup.RNG.unitFrom=original;}
    });
    test('being in another district does not allow searching the original scene',()=>{
        const ctx=adults('wrong-place');adultAccount(ctx);
        setup.WorldState.setLocationId(ctx.rec.locationId===4?5:4);
        assert.equal(ctx.S.misplacedCase(ctx.actor),null);
        assert(!ctx.S.actionGroups(ctx.actor).flatMap(x=>x.actions).some(x=>x.id.includes('search')));
        const action=ctx.S.act(ctx.actor,`social021:search:${ctx.rec.id}`);
        assert(!action._social021);
    });
    test('adult missing property can be found by residents in the player\'s absence',()=>{
        const ctx=adults('adult-autonomy');const {N,S,actor,rec}=ctx;
        setup.WorldState.setDay(10);
        const old=N.random;N.random=()=>0;
        try{
            assert.equal(N.resolveMisplaced(10),1);
            const found=setup.EventLedger.findRecord(`${rec.id}:resolved`);
            assert(found && found.truth.originId===rec.id);
            assert(!setup.EventLedger.knows(found.id,'player'));
            assert.equal(N.resolveMisplaced(10),0);
            assert.equal(S.misplacedCase(actor),null);
        }finally{N.random=old;}
    });
    test('young residents can also resolve their missing item without player input',()=>{
        const {Y,ep}=youths('young-autonomy');
        const old=Y.roll;Y.roll=()=>0;
        try{setup.WorldState.setDay(ep.nextDay);
            assert(Y.advanceEpisode(ep,ep.nextDay));
            assert.equal(ep.outcome,'foundObject');
            assert(!setup.EventLedger.knows(ep.lastEventId,'player'));
        }finally{Y.roll=old;}
    });
    test('a found item can never be misreported as a real theft',()=>{
        const c=adults('not-stolen');adultAccount(c);
        const response=c.S.act(c.actor,`social021:search:${c.rec.id}`);
        assert(!/stole|volé|robó/i.test(response.text) || response.text.includes('not'));
        assert.equal(c.rec.truth.objectCause,'misplaced');
        assert.equal(c.rec.truth.stolenById,undefined);
    });
    test('all four languages contain adult and young accounts plus the same action',()=>{
        for(const lang of ['fr','en','es','hu']) {
            const tr=setup.translations[lang];
            for(const key of ['social021.search','social021.objectFound','social021.objectUncertain',
                'npc.autonomy.account.misplacedObject.actor','npc.autonomy.account.misplacedObject.target',
                'npc.autonomy.account.objectFound.actor','npc.autonomy.rumour.misplacedObject',
                'youth209.account.begin.misplacedObject.actor','youth209.account.outcome.foundObject.target'])
                assert(typeof tr[key]==='string' && tr[key].length>10,`${lang}.${key}`);
        }
    });
    test('rendered receipt, search result and social streams persist after save JSON',()=>{
        const c=adults('serialization');adultAccount(c);
        const reply=c.S.act(c.actor,`social021:search:${c.rec.id}`);
        assert(c.S.observeDisplayed(reply,reply.text,c.actor));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const stored=setup.EventLedger.findRecord(`social021:${c.rec.id}:search`);
        assert(stored && stored.truth.originId===c.rec.id);
        assert(setup.SocialFabric.interventions().cases[c.rec.id]);
    });
    test('youth accounts never create adult-only work/romance story participants',()=>{
        const c=youths('boundaries');
        assert(!setup.NPCAutonomy.available(c.actor));
        assert(setup.SocialFabric.policyForSource('youth209').acceptParticipants(c.actor,c.target));
        assert(!setup.SocialFabric.policyForSource('npcAutonomy').acceptParticipants(c.actor,c.target));
        assert(!setup.EventLedger.knows(c.rec.id,'player'));
    });
}
