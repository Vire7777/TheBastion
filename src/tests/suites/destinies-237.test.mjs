/* v237: real second-stage lives, not merely a change of a dialogue line. */
export function registerDestinies237Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld, context } = h;
    let index = 4670;
    const test = (name, fn) => testAt(index++, `v237 destinies: ${name}`, fn);
    const mk=(id,occupation='porter',age=36)=>({
        id,firstName:id,lastName:'Resident',occupation,age,isMinor:age<18,alive:true,
        sex:'female',homeLocation:10,workLocation:6,
        personality:{empathy:68,honesty:61,ambition:46,courage:72,sociability:51,
            aggression:28,discipline:68,jealousy:29,suspicion:45},
        appearance:{height:'average',bodyMass:'average',hairColor:'brown',hairLength:'short',distinguishingFeature:'none'},
        socialLinks:[],state:{currentLocation:6,activity:'working'},
        knowledge:{nameLevel:0,occupationLevel:0},playerRelation:{}
    });
    const connect=(a,b,roles=['coworker'])=>a.socialLinks.push({targetId:b.id,roles,trust:65,
        affinity:56,resentment:0,fear:0,secret:false,respect:22});
    function init(seed='v237-seed') {
        resetExpeditionWorld({day:2,hour:10,minute:0,locationId:6,money:80,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        const a=mk('adult-a'),b=mk('adult-b'),s=mk('adult-chief','chemist'),minor=mk('minor', 'porter', 15);
        State.variables.npcPopulation.splice(0,State.variables.npcPopulation.length,a,b,s,minor);
        for(const x of [a,b,s,minor])for(const y of [a,b,s,minor])if(x!==y)connect(x,y);
        for(const x of [a,b,s,minor]){
            setup.NPCEconomy.profile(x).wallet=20;
            setup.NPCEconomy.changeStock(x,'food',-3);
        }
        return {a,b,s,minor};
    }
    const at=day=>setup.WorldState.setClock(day,10,0);
    const entry=(actor,target,kind,more={})=>({actor,target,kind,amount:0,link:setup.NPC.getLink(actor,target.id),...more});
    const stage=(day,roll)=>{const original=setup.NPCContinuity.roll;
        setup.NPCContinuity.roll=()=>roll;
        try{return setup.NPCContinuity.followUp(day,setup.NPCAutonomy.ensure(),new Set());}
        finally{setup.NPCContinuity.roll=original;}};
    test('all second-stage events have public rumours and two firsthand voices in four languages',()=>{
        for(const lang of ['fr','en','es','hu'])for(const kind of ['theftRift','theftTruce','rankPact',
            'recoveryRelapse','recoveryResolve','sanctionAftermath']) {
            for(const suffix of [`rumour.${kind}`,`account.${kind}.actor`,`account.${kind}.target`]) {
                const value=setup.translations[lang][`npc.continuity.${suffix}`];
                assert(typeof value==='string' && value.length>55,`${lang}: ${suffix}`);
            }
        }
        for(const lang of ['fr','en','es','hu'])for(const kind of setup.NPCContinuity.KINDS)
            for(const role of ['actor','target']) {
                assert(typeof setup.translations[lang][`npc.continuity.account.${kind}.${role}.alt1`]==='string');
            }
    });
    test('stolen food confrontation changes two lives again later, without creating food',()=>{
        const {a,b}=init('v237-theft');
        setup.NPCEconomy.changeStock(b,'food',1);
        const first=setup.NPCAutonomy.perform(entry(a,b,'rationTheft',{amount:1}),2);
        assert(first);
        // The thief has already consumed the stolen ration.
        setup.NPCEconomy.changeStock(a,'food',-1);
        const t1=setup.NPCContinuity.queue()[0].dueDay;at(t1);
        const second=stage(t1,0);
        assert.equal(second?.type,'theftConfrontation');
        assert.equal(second.truth.reasonEventId,first.id);
        assert.equal(setup.NPCContinuity.queue().length,1,'confrontation must be allowed a second consequence');
        const before=setup.NPCEconomy.stock(a,'food')+setup.NPCEconomy.stock(b,'food');
        const t2=setup.NPCContinuity.queue()[0].dueDay;at(t2);
        const third=stage(t2,.99);
        assert.equal(third?.type,'theftRift');
        assert.equal(third.truth.reasonEventId,second.id);
        assert.equal(setup.NPCEconomy.stock(a,'food')+setup.NPCEconomy.stock(b,'food'),before);
        assert(setup.NPCLife.hasTag(a,'lostTrustAfterTheft'));
        assert.equal(setup.NPCContinuity.queue().length,0);
        assert(!stage(t2,.99),'cannot collect a fourth event from same origin');
        const save=JSON.parse(JSON.stringify(State.variables));
        assert(save.npcPopulation.find(p=>p.id===a.id).lifeHistory.facts.some(f=>f.tag==='lostTrustAfterTheft'));
        assert(setup.EventLedger.findRecord(third.id));
    });
    test('a restrained superior can maintain that concession, but not forever',()=>{
        const {a,s}=init('v237-rank');
        assert(setup.NPCDailyVariety.senior(s,a));
        const initial=setup.NPCAutonomy.perform(entry(a,s,'rankChallenge'),2);assert(initial);
        const t1=setup.NPCContinuity.queue()[0].dueDay;at(t1);
        const concede=stage(t1,.99);assert.equal(concede?.type,'rankConcession');
        const t2=setup.NPCContinuity.queue()[0].dueDay;at(t2);
        const pact=stage(t2,.99);assert.equal(pact?.type,'rankPact');
        assert.equal(pact.truth.reasonEventId,concede.id);
        assert(Number(s.state.socialRestraintUntilDay)>=t2+14);
        assert(!setup.PowerLevers.proposals(s,a,setup.NPC.getLink(s,a.id),t2+1)
            .some(x=>x.kind==='wagePressure'));
    });
    test('player help can alter the retaliation choice for the same real challenge',()=>{
        const {a,s}=init('v237-help');
        assert(setup.NPCAutonomy.perform(entry(a,s,'rankChallenge'),2));
        const due=setup.NPCContinuity.queue()[0].dueDay;at(due);
        const dimension=setup.NPCBehaviour.dimension,roll=setup.NPCContinuity.roll;
        try {
            setup.NPCBehaviour.dimension=(person,kind)=>person===s&&kind==='dominance'?100:
                person===s&&kind==='compassion'?5:dimension(person,kind);
            setup.NPCContinuity.roll=()=>.50;
            s.state.socialPlayerHelpVictimId=a.id;
            s.state.socialPlayerHelpUntilDay=due+1;
            assert.equal(stage(due,.50)?.type,'rankConcession');
        } finally {setup.NPCBehaviour.dimension=dimension;setup.NPCContinuity.roll=roll;}
    });
    test('continued care can lead to a further real change in dependence',()=>{
        const {a,b}=init('v237-recovery');
        const p=setup.Drugs.ensureNPCProfile(b);p.use='dependent';p.dependence=67;
        setup.NPC.getLink(a,b.id).roles=['friend'];
        const original=setup.NPCAutonomy.perform(entry(a,b,'withdrawalCare',{amount:1}),2);assert(original);
        const t1=setup.NPCContinuity.queue()[0].dueDay;at(t1);
        const first=stage(t1,.99);assert.equal(first?.type,'recoveryProgress');
        const initial=Number(p.dependence);
        const t2=setup.NPCContinuity.queue()[0].dueDay;at(t2);
        const second=stage(t2,.99);assert.equal(second?.type,'recoveryResolve');
        assert.equal(second.truth.reasonEventId,first.id);
        assert.equal(Number(p.dependence),initial-5);
        assert(setup.NPCLife.hasTag(b,'supportedFurtherRecovery'));
    });
    test('no child or absent participant may take part in a second-stage sequel',()=>{
        const {a,b}=init('v237-safe');
        setup.NPCEconomy.changeStock(b,'food',1);
        setup.NPCAutonomy.perform(entry(a,b,'rationTheft',{amount:1}),2);
        setup.NPCEconomy.changeStock(a,'food',-1);
        const t1=setup.NPCContinuity.queue()[0].dueDay;at(t1);assert(stage(t1,0));
        const t2=setup.NPCContinuity.queue()[0].dueDay;at(t2);
        b.age=15;b.isMinor=true;assert.equal(stage(t2,.99),null);
        b.age=36;b.isMinor=false;b.state.expeditionAwayId='away';assert.equal(stage(t2,.99),null);
        b.state.expeditionAwayId=null;assert(stage(t2,.99));
    });
    test('a challenge is not automatically repeated with a new superior every fortnight',()=>{
        const {a,s}=init('v237-work-cooldown');
        assert(setup.NPCAutonomy.perform(entry(a,s,'rankChallenge'),2));
        at(25);
        assert.equal(setup.NPCAutonomy.perform(entry(a,s,'rankChallenge'),25),null);
        at(39);
        assert(setup.NPCDailyVariety.prepare(entry(a,s,'rankChallenge'),39));
    });
    test('a ration thief with adequate savings cannot claim to be starving in firsthand speech',()=>{
        const {a,b}=init('v237-opportunist');
        setup.NPCEconomy.changeStock(b,'food',1);
        const act=setup.NPCAutonomy.perform(entry(a,b,'rationTheft',{
            amount:1,theftMotive:'opportunity'}),2);
        assert(act && act.truth.theftMotive==='opportunity');
        const reply=setup.NPCAutonomy.ask(a,act.id);
        assert(reply.text && !reply.text.includes('bol vide'));
        assert(!setup.EventLedger.knows(act.id,'player'));
        setup.ConversationProviders.observeRendered(a,reply,reply.text);
        assert(setup.EventLedger.knows(act.id,'player'));
    });
    test('an accuser can recount a dated revenge link only after the player learned their accusation',()=>{
        const {a,b}=init('v237-known-revenge');
        a.playerRelation.trust=40;
        at(6);
        const prior=setup.EventLedger.emit({id:'scapegoat:old:verdict',source:'council',family:'scapegoat',
            type:'publicVerdict',actorIds:[a.id,b.id],knownTo:[],truth:{culpability:'unproven'}});
        assert(prior);
        setup.Scapegoat.ensure().cases.push({id:'scapegoat:old',status:'closed',
            day:3,resolvedDay:6,accuserId:b.id,finalAccusedId:a.id});
        at(25);
        setup.EventLedger.emit({id:'scapegoat:later:denunciation',source:'population',
            family:'scapegoat',type:'publicDenunciation',actorIds:[a.id,b.id],knownTo:[],
            truth:{guilt:'unproven'}});
        const caseFile={id:'scapegoat:later',status:'closed',day:25,resolvedDay:28,
            accuserId:a.id,accuserSubjectId:b.id,accuserMotive:'revenge',
            accuserReasonEventId:prior.id};
        setup.Scapegoat.ensure().cases.push(caseFile);
        at(35);
        assert.equal(setup.NPCGrievance.caseFor(a),null,'hidden accusation cannot unlock the confession');
        setup.EventLedger.teach('scapegoat:later:denunciation','player',{
            key:'scapegoat.casting.accuser',values:{name:setup.World.personName(a)}});
        assert.equal(setup.NPCGrievance.caseFor(a)?.id,caseFile.id);
        const reply=setup.NPCGrievance.ask(a,caseFile.id);
        assert(reply.text && reply.text.length > 35 && !/\bjour\s+\d+\b/i.test(reply.text), 'causal testimony remains detailed without reciting numbered days');
        assert(caseFile.grievanceTold);
        assert.equal(setup.NPCGrievance.caseFor(a),null,'cannot invent repeat confessions');
        const stored=setup.EventLedger.forActor(a.id,{limit:15}).find(x=>x.id==='scapegoat:later:denunciation');
        assert(stored && stored.account && stored.account.firsthand);
    });
    test('an adult can recount a past causal event with its real date and persistent local wording',()=>{
        const {a,b}=init('v237-voice');
        setup.NPCEconomy.changeStock(b,'food',1);
        setup.NPCAutonomy.perform(entry(a,b,'rationTheft',{amount:1}),2);
        setup.NPCEconomy.changeStock(a,'food',-1);
        const due=setup.NPCContinuity.queue()[0].dueDay;at(due);
        const event=stage(due,0);assert(event);
        at(due+6);
        const original=setup.NPCContinuity.roll;
        const originalLanguage=context.settings.soupirLanguage;
        try {
            context.settings.soupirLanguage='Français';setup.NPCContinuity.roll=()=>.01;
            const heard=setup.NPCContinuity.ask(b,event.id);
            assert(heard.text.length > 30 && !heard.text.includes('{originDay}') && !/\bjour\s+\d+\b/i.test(heard.text));
            assert(!setup.EventLedger.knows(event.id,'player'));
            setup.ConversationProviders.observeRendered(b,heard,heard.text);
            assert(setup.EventLedger.knows(event.id,'player'));
            const stored=setup.EventLedger.forActor(b.id,{limit:10}).find(x=>x.id===event.id);
            assert(stored.account && stored.account.key.endsWith('.alt1'));
        } finally {setup.NPCContinuity.roll=original;context.settings.soupirLanguage=originalLanguage;}
    });
    test('three distinct accounts exist where repeated consequences are most visible',()=>{
        const previous=context.settings.soupirLanguage;
        try {
            for(const lang of ['fr','en','es','hu'])for(const kind of
                ['theftConfrontation','rankPact','recoveryRelapse'])
                for(const role of ['actor','target']) {
                    const key=`npc.continuity.account.${kind}.${role}.alt2`;
                    assert(typeof setup.translations[lang][key]==='string'
                        && setup.translations[lang][key].length>65, `${lang}: ${key}`);
                }
            context.settings.soupirLanguage='Français';
            const values={other:'Rina',originDay:6,day:20,genders:{speaker:'female',other:'female'}};
            const rendered=setup.t('npc.continuity.account.recoveryResolve.target', values);
            assert(rendered.includes('sauvee') || rendered.includes('sauv\u00e9e'),
                `French female agreement missing: ${rendered}`);
            assert(!rendered.includes('[[speaker|'));
        } finally { context.settings.soupirLanguage=previous; }
    });

}
