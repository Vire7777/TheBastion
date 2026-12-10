/* v0.2.024: shared relationship consequences, deferred sequel windows and
 * exact rendered commitment of a younger resident's optional intervention.
 * Every test uses real residents and the existing EventLedger, not test NPCs.
 */
export function registerSocialConsequences024Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    const plain=value=>JSON.parse(JSON.stringify(value));
    let order=9210;
    const test=(name,fn)=>testAt(order++,`v024 shared social consequences: ${name}`,fn);
    const reset=(seed='social-024',day=2)=>{
        resetExpeditionWorld({day,hour:11,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const young=(seed='social-024-young')=>{
        const S=reset(seed),Y=setup.YouthLives,pair=Y.candidates(2)[0];assert(pair);
        const ep=Y.start(pair.a,pair.b,'blame',2);assert(ep);
        const old=Y.roll;Y.roll=()=>.8;
        let reply;
        try {reply=Y.account(pair.b);} finally {Y.roll=old;}
        assert(reply._youth209?.phase==='account');
        return {S,Y,ep,actor:pair.a,person:pair.b,reply};
    };
    const staged=(seed)=>{
        const ctx=young(seed);const {Y,ep,person,reply}=ctx;
        assert(Y.observeDisplayed(reply,reply.text,person));
        const action=Y.act(person,`youth209:support:${ep.id}`,{conversationResult:reply});
        assert.equal(action._youth209?.phase,'decision');
        return {...ctx,action};
    };
    test('one common pair-impact builder preserves orientation and does not mutate anyone',()=>{
        const S=reset(),pop=setup.NPCState.population();
        const a=pop.find(p=>p.age>=18),b=pop.find(p=>p.age>=18&&p.id!==a.id);
        const first={trust:-3,resentment:7},second={trust:5,fear:2};
        const before=JSON.stringify([a.socialLinks,b.socialLinks]);
        assert.deepEqual(plain(S.linkImpacts(a,b,first,second)),[
            {type:'npcLink',personId:a.id,targetId:b.id,changes:first},
            {type:'npcLink',personId:b.id,targetId:a.id,changes:second}
        ]);
        assert.equal(JSON.stringify([a.socialLinks,b.socialLinks]),before);
    });
    test('all four adult effect providers retain two directed EventLedger impacts',()=>{
        const S=reset('social024-producers'),N=setup.NPCAutonomy;
        const pop=setup.NPCState.population().filter(p=>p.age>=18),actor=pop[0],target=pop[1];
        const providers=[
            ['quarrel',N.effects({actor,target,kind:'quarrel'}),{trust:-5,resentment:7},{trust:-4,resentment:5}],
            ['rationTheft',setup.NPCDailyVariety.effects({actor,target,kind:'rationTheft'}),{trust:-4,resentment:5},{trust:-13,resentment:13}],
            ['theftTruce',setup.NPCContinuity.effects({actor,target,kind:'theftTruce'}),{resentment:-4,trust:2},{resentment:-4,trust:3}],
            ['wagePressure',setup.PowerLevers.effects({actor,target,kind:'wagePressure'}),{trust:-4,fear:5,resentment:5},{trust:-9,resentment:9,fear:5}]
        ];
        for(const [kind,impacts,first,second] of providers)
            assert.deepEqual(plain(impacts),plain(S.linkImpacts(actor,target,first,second)),kind);
    });
    test('one pair settlement promotes genuine young friendship, but not arbitrary adult friendship',()=>{
        const S=reset('social024-friends');const pair=setup.YouthLives.candidates(2)[0];assert(pair);
        const {a,b}=pair;
        const l=setup.NPC.ensureLink(a,b.id);l.trust=34;l.affinity=29;
        assert(S.settlePair(a,b,{trust:1,affinity:1},{trust:1},{friend:true}));
        assert(setup.NPC.getLink(a,b.id).roles.includes('friend'));
        const adults=setup.NPCState.population().filter(p=>p.age>=18);
        const x=adults[0],y=adults.find(p=>p.id!==x.id && !(setup.NPC.getLink(x,p.id)?.roles||[]).includes('friend'));
        assert(y);
        const la=setup.NPC.ensureLink(x,y.id);la.trust=40;la.affinity=40;
        assert(S.settlePair(x,y,{trust:1},{trust:1}));
        assert(!setup.NPC.getLink(x,y.id).roles.includes('friend'),'age policies are never global');
    });
    test('one settlement promotes persistent youth rivalry at the existing resentment threshold',()=>{
        const S=reset('social024-rivals'),pair=setup.YouthLives.candidates(2)[0];assert(pair);
        const a=pair.a,b=pair.b,l=setup.NPC.ensureLink(a,b.id);l.resentment=29;
        assert(S.settlePair(a,b,{resentment:1},{resentment:2},{rival:true}));
        assert(setup.NPC.getLink(a,b.id).roles.includes('rival'));
    });
    test('shared sequel windows retain exact days, expiration and open-ended youth delays',()=>{
        const S=reset('social024-due');
        for(const day of [1,7,8,9,14,15]) {
            assert.equal(S.due(day,8,14),day>=8 && day<=14);
            assert.equal(S.due(day,8),day>=8);
        }
        assert(!S.due(10,undefined));
        assert(!S.due(30,10,29));
    });
    test('preparing a young support decision is inert and no reward appears on a wrong line',()=>{
        const {Y,ep,person,action}=staged('social024-preview');
        const trust=Number(person.playerRelation.trust||0),events=setup.EventLedger.ensure().nextSerial;
        assert(!Y.state().decisions[ep.id]);
        assert(!setup.EventLedger.has(`${ep.id}:player:support`));
        assert.equal(Y.observeDisplayed(action,'not shown',person),false);
        assert.equal(Number(person.playerRelation.trust||0),trust);
        assert.equal(setup.EventLedger.ensure().nextSerial,events);
        assert(!Y.state().decisions[ep.id]);
    });
    test('a wrong interlocutor cannot commit a staged young intervention',()=>{
        const {Y,ep,person,actor,action}=staged('social024-mistaken-person');
        const trust=Number(person.playerRelation.trust||0);
        assert.equal(Y.observeDisplayed(action,action.text,actor),false);
        assert(!Y.state().decisions[ep.id]);
        assert.equal(Number(person.playerRelation.trust||0),trust);
        assert(Y.observeDisplayed(action,action.text,person));
        assert.equal(Y.state().decisions[ep.id].choice,'support');
    });
    test('rendering an account by another young speaker reveals no event or name',()=>{
        const {Y,ep,actor,person,reply}=young('social024-wrong-account');
        assert.equal(Y.observeDisplayed(reply,reply.text,actor),false);
        assert(!setup.EventLedger.knows(ep.lastEventId,'player'));
        assert(!Y.state().lastAsked[person.id]);
        assert(Y.observeDisplayed(reply,reply.text,person));
        assert(setup.EventLedger.knows(ep.lastEventId,'player'));
    });
    test('the central rendered dispatcher commits the young decision once only',()=>{
        const {Y,ep,person,action}=staged('social024-main-dispatch');
        const P=setup.ConversationProviders;
        const trust=Number(person.playerRelation.trust||0);
        assert(P.observeRendered(person,action,'other line')===0);
        assert(!Y.state().decisions[ep.id]);
        assert(P.observeRendered(person,action,action.text)>0);
        assert.equal(Y.state().decisions[ep.id].choice,'support');
        assert(Number(person.playerRelation.trust||0)>=trust);
        assert(setup.EventLedger.has(`${ep.id}:player:support`));
        const serial=setup.EventLedger.ensure().nextSerial;
        const settled=Number(person.playerRelation.trust);
        assert.equal(P.observeRendered(person,action,action.text),0);
        assert.equal(setup.EventLedger.ensure().nextSerial,serial);
        assert.equal(Number(person.playerRelation.trust),settled);
    });
    test('choice persists through JSON save/reload and cannot be farmed',()=>{
        const {Y,ep,person,reply,action}=staged('social024-save');
        assert(Y.observeDisplayed(action,action.text,person));
        const trust=Number(person.playerRelation.trust||0);
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const p=Y.person(person.id);
        assert.equal(Y.state().decisions[ep.id].choice,'support');
        assert(setup.EventLedger.has(`${ep.id}:player:support`));
        const attempted=Y.act(p,`youth209:support:${ep.id}`,{conversationResult:reply});
        assert(attempted.text);
        assert(!attempted._youth209 || attempted._youth209.phase!=='decision');
        assert.equal(Number(p.playerRelation.trust||0),trust);
        assert.equal(Y.observeDisplayed(action,action.text,p),false);
    });
    test('a rejected intervention cannot leave an event or reward when not displayed',()=>{
        const {Y,ep,person,reply}=young('social024-leave');
        assert(Y.observeDisplayed(reply,reply.text,person));
        const trust=Number(person.playerRelation.trust||0);
        const action=Y.act(person,`youth209:leaveAlone:${ep.id}`,{conversationResult:reply});
        assert(!Y.state().decisions[ep.id]);
        assert(Y.observeDisplayed(action,action.text,person));
        assert.equal(Y.state().decisions[ep.id].choice,'leaveAlone');
        assert.equal(Number(person.playerRelation.trust||0),trust);
        assert(setup.EventLedger.has(`${ep.id}:player:leaveAlone`));
    });
    test('an expired episode cannot be decided using a previously staged reply',()=>{
        const {Y,ep,person,action}=staged('social024-expired');
        ep.status='resolved';
        assert.equal(Y.observeDisplayed(action,action.text,person),false);
        assert.equal(Y.state().decisions[ep.id],undefined);
        assert(!setup.EventLedger.has(`${ep.id}:player:support`));
    });
    test('an absent young participant cannot decide while away',()=>{
        const {Y,ep,person,action}=staged('social024-away');
        person.state.expeditionAwayId='offsite';
        assert.equal(Y.observeDisplayed(action,action.text,person),false);
        assert(!Y.state().decisions[ep.id]);
        delete person.state.expeditionAwayId;
        assert(Y.observeDisplayed(action,action.text,person));
    });
    test('unshown mediation leaves BOTH adult/young links and intervention cases unchanged',()=>{
        const {S,Y,ep,actor,person}=young('social024-mediation');
        const old=Y.roll;Y.roll=()=>.8;
        try{const reply=Y.account(actor);assert(Y.observeDisplayed(reply,reply.text,actor));}finally{Y.roll=old;}
        const oldUnit=setup.RNG.unitFrom;setup.RNG.unitFrom=(key)=>String(key).includes(':social021:offer:')?.01:oldUnit(key);
        try{
            const offer=S.act(actor,`social021:offer:${ep.id}:begin`);
            assert.equal(S.observeDisplayed(offer,'false line',actor),false);
            assert.equal(S.interventions().cases[`${ep.id}:begin`],undefined);
            assert(S.observeDisplayed(offer,offer.text,actor));
            assert(S.pendingFor(person));
            const previous=S.resolveMediation;S.resolveMediation=()=>({success:true,skill:5});
            try {
                const result=S.act(person,`social021:mediate:${ep.id}:begin`);
                const left=JSON.stringify([setup.NPC.getLink(actor,person.id),setup.NPC.getLink(person,actor.id)]);
                assert.equal(S.observeDisplayed(result,'false line',person),false);
                assert.equal(ep.status,'open');
                assert.equal(JSON.stringify([setup.NPC.getLink(actor,person.id),setup.NPC.getLink(person,actor.id)]),left);
                assert(S.observeDisplayed(result,result.text,person));
                assert.equal(ep.status,'resolved');
                assert(setup.EventLedger.has(`${ep.id}:outcome`));
                assert(setup.EventLedger.has(`social021:${ep.id}:begin:mediation`));
            }finally{S.resolveMediation=previous;}
        }finally{setup.RNG.unitFrom=oldUnit;}
    });
    test('a disappearing mediation recipient cannot make the shared case falsely resolved',()=>{
        const {S,Y,ep,actor,person}=young('social024-mediation-away');
        const old=Y.roll;Y.roll=()=>.8;
        try{const line=Y.account(actor);assert(Y.observeDisplayed(line,line.text,actor));}finally{Y.roll=old;}
        const oldUnit=setup.RNG.unitFrom;setup.RNG.unitFrom=(key)=>String(key).includes(':social021:offer:')?.01:oldUnit(key);
        try{
            const offer=S.act(actor,`social021:offer:${ep.id}:begin`);assert(S.observeDisplayed(offer,offer.text,actor));
            const prev=S.resolveMediation;S.resolveMediation=()=>({success:true,skill:5});
            let response;try {response=S.act(person,`social021:mediate:${ep.id}:begin`);}finally{S.resolveMediation=prev;}
            person.state.expeditionAwayId='offsite';
            assert.equal(S.observeDisplayed(response,response.text,person),false);
            assert.equal(S.interventions().cases[`${ep.id}:begin`].status,'pending');
            assert.equal(ep.status,'open');
            assert(!setup.EventLedger.has(`social021:${ep.id}:begin:mediation`));
        }finally{setup.RNG.unitFrom=oldUnit;}
    });
    test('zero extra social producers and no second population after shared consequence calls',()=>{
        const S=reset('social024-population'),B=setup.BurnerPopulation;
        assert.equal(S.VERSION,9);
        assert.deepEqual(Object.keys(S.producers).sort(),['npcSocialAutonomy','residentGenerations061','youthLives209']);
        assert.equal(setup.NPCState.population().length,180);
        assert.equal(typeof setup.YouthLives.adjust,'undefined');
        assert.equal(setup.WorldTimeHooks.list().filter(h=>['youthLives209','npcSocialAutonomy'].includes(h.id)).length,2);
    });
}
