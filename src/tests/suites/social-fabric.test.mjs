/* Shared adult/youth social substrate, calendar and optional interventions. */
export function registerSocialFabric021Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let order=9030;
    const test=(name,fn)=>testAt(order++,`v021 social fabric: ${name}`,fn);
    const reset=(seed='social-021',day=2)=>{
        resetExpeditionWorld({day,hour:11,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const youth=()=>{
        const S=reset(),Y=setup.YouthLives;
        const p=Y.candidates(2)[0];assert(p);
        const ep=Y.start(p.a,p.b,'blame',2);assert(ep);
        const old=Y.roll;Y.roll=()=>0.9;
        try {const a=Y.account(p.a);assert(a._youth209?.phase==='account');
            assert(Y.observeDisplayed(a,a.text));}
        finally {Y.roll=old;}
        return {S,Y,ep,actor:p.a,target:p.b};
    };
    test('adult and youth engines share one ledger adapter, no replacement population',()=>{
        const S=reset();
        assert.equal(typeof S.link,'function');assert.equal(typeof S.record,'function');
        const Y=setup.YouthLives,p=Y.candidates(2)[0];const ep=Y.start(p.a,p.b,'sharedWork');
        assert(ep);assert.equal(setup.EventLedger.findRecord(ep.lastEventId).source,'youth209');
        const adults=setup.NPCState.population().filter(a=>a.age>=18&&setup.NPCAutonomy.available(a));
        const a=adults[0],b=adults[1];assert(a&&b);
        const event=setup.NPCAutonomy.perform({actor:a,target:b,kind:'quarrel'},2);
        assert(event&&setup.EventLedger.findRecord(event.id).source==='npcAutonomy');
        assert.equal(setup.NPCState.population().length,180);
    });
    test('the opening weekday is seed-derived, saved and moves with days',()=>{
        const S=reset('calendar-021',1);
        const start=S.weekday(1);assert(start>=0&&start<7);
        assert.equal(S.weekday(8),start);
        assert.equal(S.weekday(4),(start+3)%7);
        assert.equal(S.when(1,'fr',2),'hier');
        assert.equal(S.when(1,'fr',4),"l'autre jour");
        assert(/dernier/.test(S.when(1,'fr',9)));
        const serialized=JSON.parse(JSON.stringify(State.variables));
        State.variables=serialized;
        assert.equal(S.weekday(1),start);
        assert.equal(S.calendar().startWeekday,start);
    });
    test('youth memory says yesterday / last weekday, never on day N',()=>{
        const {Y,actor,ep}=youth();
        // A known opening is not repeated as if it were an unheard sequel.
        // Wait until the world has actually produced a second chapter.
        setup.WorldState.setDay(ep.nextDay);assert(Y.advanceEpisode(ep,ep.nextDay));
        assert(Y.latestFor(actor));
        const old=Y.roll;Y.roll=()=>0.9;
        try {const line=Y.account(actor).text;
            assert(!/au jour [0-9]|on day [0-9]/i.test(line),line);
            assert(!line.includes('{when}'));
        }finally{Y.roll=old;}
    });
    test('a mediation offer needs a firsthand account, not hidden ledger facts',()=>{
        const S=reset();const Y=setup.YouthLives,p=Y.candidates(2)[0];
        const ep=Y.start(p.a,p.b,'blame');assert(ep);
        assert.equal(S.possible(p.a),null);
        setup.EventLedger.teach(`${ep.id}:begin`,'player',{firsthand:false,sourceId:p.a.id});
        assert.equal(S.possible(p.a),null);
    });
    test('an accepted mediation changes the same youth incident after the second person speaks',()=>{
        const {S,Y,ep,actor,target}=youth();
        const possible=S.possible(actor);assert(possible?.id===`${ep.id}:begin`);
        const old=setup.RNG.unitFrom;
        setup.RNG.unitFrom=(seed)=>String(seed).includes(':social021:offer:')?0.01:old(seed);
        try {
            const offer=S.act(actor,`social021:offer:${possible.id}`);assert(offer._social021.accepted);
            assert.equal(S.interventions().cases[possible.id],undefined,'preview must not commit');
            assert.equal(S.observeDisplayed(offer,'wrong text'),false);
            assert(S.observeDisplayed(offer,offer.text));
            assert(S.pendingFor(target));
            const prev=S.resolveMediation;S.resolveMediation=()=>({success:true,skill:4,chance:0.77});
            try {const choice=S.act(target,`social021:mediate:${possible.id}`);assert(choice._social021.success);
                assert.equal(ep.status,'open');
                assert(S.observeDisplayed(choice,choice.text));
            }finally{S.resolveMediation=prev;}
            assert.equal(ep.status,'resolved');assert.equal(ep.outcome,'reconcile');
            assert(setup.EventLedger.findRecord(`social021:${possible.id}:mediation`));
            assert.equal(S.observeDisplayed(offer,offer.text),false);
            assert.equal(S.pendingFor(target),null);
        }finally{setup.RNG.unitFrom=old;}
    });
    test('failed mediation can worsen relations and reduce both NPC favors',()=>{
        const {S,Y,ep,actor,target}=youth();
        const old=setup.RNG.unitFrom;
        setup.RNG.unitFrom=(seed)=>String(seed).includes(':social021:offer:')?0.01:old(seed);
        try{const offer=S.act(actor,`social021:offer:${ep.id}:begin`);assert(S.observeDisplayed(offer,offer.text));
            const beforeA=Number(actor.playerRelation?.trust||0),beforeB=Number(target.playerRelation?.trust||0);
            const prev=S.resolveMediation;S.resolveMediation=()=>({success:false,skill:0,chance:0.1});
            try {const response=S.act(target,`social021:mediate:${ep.id}:begin`);
                assert(S.observeDisplayed(response,response.text));}finally{S.resolveMediation=prev;}
            assert.equal(ep.status,'resolved');assert.equal(ep.outcome,'worsened');
            assert(Number(actor.playerRelation.trust)<beforeA);
            assert(Number(target.playerRelation.trust)<beforeB);
        }finally{setup.RNG.unitFrom=old;}
    });
    test('adult quarrels are eligible for the SAME optional mediation',()=>{
        const S=reset(),N=setup.NPCAutonomy;
        const pop=setup.NPCState.population().filter(p=>p.age>=18&&N.available(p));
        const a=pop[0],b=pop[1];const rec=N.perform({actor:a,target:b,kind:'quarrel'},2);assert(rec);
        // Same public path as the actual adult dialogue: a firsthand, named
        // account, not an omniscient inspection of record.truth by the player.
        setup.EventLedger.teach(rec.id,'player',{firsthand:true,sourceId:a.id});
        assert.equal(S.possible(a)?.id,rec.id);
        assert.equal(S.ageGroup(a),'adult');assert.equal(S.ageGroup(b),'adult');
    });
    test('a food suspicion starts from an ACTUALLY ill adult and fixes truth before inspection',()=>{
        const S=reset(),N=setup.NPCAutonomy;
        const pop=setup.NPCState.population().filter(p=>p.age>=18&&N.available(p));
        const suspect=pop.find(p=>p.occupation==='cook');assert(suspect);
        const sick=pop.find(p=>p.id!==suspect.id&&p.occupation!=='cook');assert(sick);
        sick.state.illness={type:'stomach',severity:48,remainingMinutes:900};
        const old=N.random;N.random=()=>0.0;
        try{
            const candidate=N.candidate(sick,suspect,{roles:['neighbour'],trust:0,resentment:0},2);
            assert.equal(candidate?.kind,'suspectedFood');
            const rec=N.perform(candidate,2);assert(rec);
            const truth=setup.EventLedger.findRecord(rec.id).truth;
            assert.equal(truth.foodCause,'spoiled');
            assert.equal(S.foodCase(sick),null,'even an ill person cannot read unknown evidence');
            setup.EventLedger.teach(rec.id,'player',{firsthand:true,sourceId:sick.id});
            assert(S.foodCase(sick));
            const prev=setup.RNG.unitFrom;
            setup.RNG.unitFrom=(seed)=>String(seed).includes(':social021:food:')?0.01:prev(seed);
            try{
                const result=S.act(sick,`social021:inspect:${rec.id}`);
                assert(result._social021.proved);
                assert(!S.interventions().cases[rec.id]);
                assert.equal(S.observeDisplayed(result,'not shown'),false);
                assert(S.observeDisplayed(result,result.text));
                assert.equal(S.interventions().cases[rec.id].status,'spoiledProven');
                assert(!S.foodCase(sick));
            }finally{setup.RNG.unitFrom=prev;}
        }finally{N.random=old;}
    });
    test('uncertain meal cause never yields fabricated proof, even to an expert',()=>{
        const S=reset(),N=setup.NPCAutonomy,pop=setup.NPCState.population().filter(p=>p.age>=18);
        const cook=pop.find(p=>p.occupation==='cook'),person=pop.find(p=>p.id!==cook.id);assert(cook&&person);
        person.state.illness={type:'stomach',severity:50,remainingMinutes:1100};
        const old=N.random;
        N.random=(key)=>String(key).includes(':food-origin')?0.98:0.001;
        try {const entry=N.candidate(person,cook,{roles:['coworker'],trust:4},2);assert(entry);
            const rec=N.perform(entry,2);assert.equal(rec.truth.foodCause,'unknown');
            setup.EventLedger.teach(rec.id,'player',{firsthand:true,sourceId:person.id});
            const ans=S.act(person,`social021:inspect:${rec.id}`);assert.equal(ans._social021.proved,false);
        }finally{N.random=old;}
    });
    test('all four languages contain adult/youth mediation and food-inspection copy',()=>{
        reset();for(const lang of ['fr','en','es','hu'])for(const k of
            ['offer','offerAccepted','offerRefused','mediate','success','failure','inspect','foodSpoiled','foodInconclusive'])
            assert(String(setup.translations[lang][`social021.${k}`]||'').length>12,`${lang}:${k}`);
    });
}
