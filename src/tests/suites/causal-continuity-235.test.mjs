/* v235: genuine long-range causality, not a second script of unrelated scenes. */
export function registerCausalContinuity235Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let sequence = 4470;
    const test = (description, fn) => testAt(sequence++, `v235 destinies: ${description}`, fn);
    const make = (id, occupation = 'porter', age = 33) => ({
        id, firstName: id, lastName: 'Resident', age, isMinor: age < 18, alive: true,
        occupation, workLocation: 6, homeLocation: 10, sex: 'female',
        romanceEligible: age >= 18, sexualContentEligible: age >= 18,
        appearance: { height:'average', bodyMass:'average', hairColor:'brown', hairLength:'short', distinguishingFeature:'none' },
        personality: { empathy: 72, honesty: 52, ambition: 38, courage: 68, sociability: 64,
            aggression: 28, discipline: 65, jealousy: 29, suspicion: 35 },
        socialLinks: [], state:{currentLocation:6,activity:'working'},
        knowledge:{nameLevel:0,occupationLevel:0},playerRelation:{}
    });
    const connect = (a,b,roles=['coworker']) => a.socialLinks.push({targetId:b.id,roles,trust:50,
        affinity:53,resentment:0,fear:0,secret:false,respect:20});
    function base(seed='destinies-235') {
        resetExpeditionWorld({day:2,hour:10,minute:0,locationId:6,money:82,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        const people = State.variables.npcPopulation;
        const thief=make('thief'), victim=make('victim'), superior=make('chief','chemist'), kid=make('kid','porter',15);
        people.splice(0, people.length, thief,victim,superior,kid);
        for(const a of people) for(const b of people) if(a !== b) connect(a,b);
        for(const p of people) {
            setup.NPCEconomy.profile(p).wallet=20;
            setup.NPCEconomy.changeStock(p,'food',-3);
        }
        return {thief,victim,superior,kid};
    }
    const entry=(actor,target,kind,extras={})=>({actor,target,kind,amount:0,
        link:setup.NPC.getLink(actor,target.id),...extras});
    const at = day => setup.WorldState.setClock(day,10,0);
    const continued = day => setup.NPCContinuity.followUp(day,setup.NPCAutonomy.ensure(),new Set());
    const withRoll=(value,fn)=>{const prior=setup.NPCContinuity.roll; setup.NPCContinuity.roll=()=>value;
        try{return fn();}finally{setup.NPCContinuity.roll=prior;}};
    test('continuations have contextual translations in all four languages',()=>{
        for(const language of ['fr','en','es','hu']) {
            const table=setup.translations[language];
            for(const kind of setup.NPCContinuity.KINDS){
                for(const key of [`npc.continuity.rumour.${kind}`,`npc.continuity.account.${kind}.actor`,
                    `npc.continuity.account.${kind}.target`]){
                    assert(typeof table[key]==='string' && table[key].length>38,`${language}:${key}`);
                }
            }
            for(const kind of ['wagePressure','serviceDemand','quarrel']) for(const role of ['actor','target'])
                assert(typeof table[`npc.autonomy.account.${kind}.${role}.repeat`]==='string');
        }
    });
    test('the stolen ration can be returned later, with exact conservation and a causal record',()=>{
        const {thief,victim}=base();
        setup.NPCEconomy.changeStock(victim,'food',1);
        const original=setup.NPCAutonomy.perform(entry(thief,victim,'rationTheft',{amount:1}),2);
        assert(original); assert.equal(setup.NPCEconomy.stock(thief,'food'),1);
        assert.equal(setup.NPCContinuity.queue().length,1);
        const due=setup.NPCContinuity.queue()[0].dueDay;
        assert(due>=10 && due<=16);
        at(due);
        const next=withRoll(0,()=>continued(due));
        assert(next && next.type==='theftRestitution');
        assert.equal(next.truth.reasonEventId,original.id);
        assert.equal(next.truth.reasonDay,2);
        assert.equal(setup.NPCEconomy.stock(thief,'food'),0);
        assert.equal(setup.NPCEconomy.stock(victim,'food'),1);
        assert(setup.NPCLife.hasTag(thief,'returnedRations'));
        assert.equal(setup.NPCContinuity.queue().length,0);
        assert.equal(continued(due),null,'one origin cannot pay twice');
    });
    test('with no food to return, confronting the thief does not fabricate a ration',()=>{
        const {thief,victim}=base('hungry-theft');
        setup.NPCEconomy.changeStock(victim,'food',1);
        const original=setup.NPCAutonomy.perform(entry(thief,victim,'rationTheft',{amount:1}),2);
        setup.NPCEconomy.changeStock(thief,'food',-1);
        const due=setup.NPCContinuity.queue()[0].dueDay;
        at(due);
        const result=withRoll(0,()=>continued(due));
        assert(result && result.type==='theftConfrontation');
        assert.equal(result.truth.reasonEventId,original.id);
        assert.equal(setup.NPCEconomy.stock(victim,'food'),0);
        assert(setup.NPCLife.hasTag(victim,'confrontedThief'));
    });
    test('a real challenge can provoke work reprisal and later testimony',()=>{
        const {victim,superior}=base('work-continuation');
        assert(setup.NPCDailyVariety.senior(superior,victim));
        const challenge=setup.NPCAutonomy.perform(entry(victim,superior,'rankChallenge'),2);
        assert(challenge);
        const due=setup.NPCContinuity.queue()[0].dueDay;
        at(due);
        const before=Number(victim.state.socialWageDockUntil||0);
        // Give the boss a domination-heavy behaviour independent of RNG.
        const origDimension=setup.NPCBehaviour.dimension;
        setup.NPCBehaviour.dimension=(p,dim)=>p===superior && dim==='dominance'?100
            : p===superior && dim==='compassion'?15:origDimension(p,dim);
        let result;
        try{result=withRoll(0,()=>continued(due));}finally{setup.NPCBehaviour.dimension=origDimension;}
        assert(result && result.type==='rankReprisal');
        assert.equal(result.truth.reasonEventId,challenge.id);
        assert(Number(victim.state.socialWageDockUntil)>before);
        at(due+6);
        const spoken=setup.NPCContinuity.ask(victim,result.id);
        // v137 editorial pass deliberately removes spoken numeric day counters.
        // The account must remain substantive and causally attached to its event.
        assert(spoken.text && spoken.text.length > 24);
        assert(!/(?:au|le|du) jour \d+\b/i.test(spoken.text));
        assert(!setup.EventLedger.knows(result.id,'player'), 'staging is not testimony');
        setup.ConversationProviders.observeRendered(victim,spoken,spoken.text);
        assert(setup.EventLedger.knows(result.id,'player'));
        assert.equal(setup.NPCContinuity.memory(victim),null,'the same testimony should not repeat');
    });
    test('a superior may instead back down, with a lasting targeted restraint',()=>{
        const {victim,superior}=base('work-concession');
        const challenge=setup.NPCAutonomy.perform(entry(victim,superior,'rankChallenge'),2);
        assert(challenge);
        const due=setup.NPCContinuity.queue()[0].dueDay;at(due);
        const result=withRoll(.98,()=>continued(due));
        assert(result && result.type==='rankConcession');
        assert.equal(superior.state.socialRestraintTargetId,victim.id);
        assert.equal(superior.state.socialRestraintUntilDay,due+18);
        assert.equal(setup.PowerLevers.proposals(superior,victim,
            setup.NPC.getLink(superior,victim.id),due+1).some(x=>x.kind==='wagePressure'),false);
    });
    test('support through withdrawal can lead to recovery or struggle, not free doses',()=>{
        const {thief,victim}=base('recovery-strand');
        const profile=setup.Drugs.ensureNPCProfile(victim);
        profile.dependence=67;profile.use='dependent';
        thief.socialLinks.find(x=>x.targetId===victim.id).roles=['friend'];
        const helper=setup.NPCAutonomy.perform(entry(thief,victim,'withdrawalCare',{amount:1}),2);
        assert(helper);
        const total=setup.NPCEconomy.profile(thief).wallet+setup.NPCEconomy.profile(victim).wallet;
        const due=setup.NPCContinuity.queue()[0].dueDay;at(due);
        const result=withRoll(.98,()=>continued(due));
        assert(result && result.type==='recoveryProgress');
        assert.equal(result.truth.reasonEventId,helper.id);
        assert.equal(profile.dependence,58,'care -5 and later progress -4');
        assert.equal(setup.NPCEconomy.profile(thief).wallet+setup.NPCEconomy.profile(victim).wallet,total);
        assert(setup.NPCLife.hasTag(victim,'heldThroughWithdrawal'));
    });
    test('adult eligibility and current presence are rechecked at continuation time',()=>{
        const {thief,victim}=base('unsafe-continuation');
        setup.NPCEconomy.changeStock(victim,'food',1);
        assert(setup.NPCAutonomy.perform(entry(thief,victim,'rationTheft',{amount:1}),2));
        const due=setup.NPCContinuity.queue()[0].dueDay;at(due);
        victim.age=15;victim.isMinor=true;
        assert.equal(continued(due),null);
        victim.age=33;victim.isMinor=false;victim.state.expeditionAwayId='away';
        assert.equal(continued(due),null);
        victim.state.expeditionAwayId=null;
        assert(continued(due));
    });
    test('a small original debt has a finite number of coercive service demands',()=>{
        const {thief,victim}=base('finite-debt');
        setup.NPCLife.createDebt(victim.id,thief.id,3,'real-debt:235');
        const service=entry(thief,victim,'serviceDemand',{leverage:'economic'});
        assert(setup.NPCAutonomy.perform(service,2));
        const owed=setup.NPCLife.getStatus(victim,'indebted');
        assert.equal(owed.demandCount,1);
        assert(!setup.PowerLevers.sources(thief,victim,4).some(x=>x.type==='economic'));
        at(20);
        assert.equal(setup.NPCAutonomy.perform(service,20),null);
    });
    test('upheld sanctions interrupt re-abuse of the SAME target for six weeks',()=>{
        const {victim,superior}=base('censure');
        superior.state.socialCensureVictimId=victim.id;
        superior.state.socialCensureUntilDay=48;
        assert(!setup.PowerLevers.proposals(superior,victim,
            setup.NPC.getLink(superior,victim.id),20).some(x=>x.kind==='wagePressure'));
        assert.equal(setup.NPCAutonomy.perform(entry(superior,victim,'wagePressure',
            {leverage:'professional'}),20),null);
        assert(setup.PowerLevers.sources(superior,victim,49).some(x=>x.type==='professional'));
    });
    test('repeated accusations quote a different dated account, without raw placeholders',()=>{
        const {thief,victim}=base('repeat-arguments');
        assert(setup.NPCAutonomy.perform(entry(thief,victim,'quarrel'),2));
        at(21);
        const second=setup.NPCAutonomy.perform(entry(thief,victim,'quarrel'),21);
        assert(second && second.truth.priorDay===2);
        const reply=setup.NPCAutonomy.ask(thief,second.id);
        assert(reply.text && !reply.text.includes('{priorDay}'));
        assert.equal(setup.EventLedger.knows(second.id,'player'),false);
        setup.ConversationProviders.observeRendered(thief,reply,reply.text);
        assert(setup.EventLedger.findRecord(second.id).perceptions.player.key.endsWith('.repeat'));
    });
    test('a workplace reprisal can itself lead to resistance or a real complaint',()=>{
        const {victim,superior}=base('three-stage-arc');
        const opening=setup.NPCAutonomy.perform(entry(victim,superior,'rankChallenge'),2);
        assert(opening);
        const day1=setup.NPCContinuity.queue()[0].dueDay; at(day1);
        const dim=setup.NPCBehaviour.dimension;
        setup.NPCBehaviour.dimension=(p,d)=>p===superior&&d==='dominance'?100
            : p===superior&&d==='compassion'?5:dim(p,d);
        let reprisal;
        try{reprisal=withRoll(0,()=>continued(day1));}finally{setup.NPCBehaviour.dimension=dim;}
        assert(reprisal && reprisal.type==='rankReprisal');
        const pressure=setup.PowerLevers.state().pending.find(p=>p.id===reprisal.id);
        assert(pressure && !pressure.resolved);
        const due=day1+8;at(due);
        const reaction=withRoll(0,()=>continued(due));
        assert(reaction && ['reportPressure','resistPressure'].includes(reaction.type));
        assert.equal(reaction.truth.pressureId,reprisal.id);
        assert.equal(reaction.truth.reasonEventId,reprisal.id);
        assert(pressure.resolved,'the real power pressure has been answered');
        assert.equal(setup.NPCContinuity.queue().length,0);
        assert.equal(continued(due),null,'the same complaint cannot be filed twice');
    });
    test('the causally linked biography survives JSON v3 serialization and day 35',()=>{
        const {thief,victim}=base('old-memory');
        setup.NPCEconomy.changeStock(victim,'food',1);
        assert(setup.NPCAutonomy.perform(entry(thief,victim,'rationTheft',{amount:1}),2));
        // Without a spare ration there is a confrontation, not restitution.
        setup.NPCEconomy.changeStock(thief,'food',-1);
        const due=setup.NPCContinuity.queue()[0].dueDay;at(due);
        const record=withRoll(0,()=>continued(due));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        at(35);setup.NPCAutonomy.prune(35);
        assert(setup.NPCLife.hasTag('victim','confrontedThief'));
        assert(setup.EventLedger.findRecord(record.id), 'causal record remains for thirty-day talk');
        const person=setup.NPCAutonomy.person('victim');
        const remembered=setup.NPCContinuity.ask(person,record.id);
        assert(remembered.text && remembered.text.length > 24);
        assert(!/(?:au|le|du) jour \d+\b/i.test(remembered.text));
    });
}
