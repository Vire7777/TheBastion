/* v0.2.028: social story receipts are streams of the ONE canonical social
 * root, never independent memory engines. Adult sanctions have ONE sequel
 * queue. These checks do not assume compatibility with old dev saves. */
export function registerSocialAuditConvergence028Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld,fs,path,SRC}=h;
    let order=9310;
    const test=(name,fn)=>testAt(order++,`v028 social narrative audit: ${name}`,fn);
    const reset=(seed='social-audit-028',day=2)=>{
        resetExpeditionWorld({day,hour:11,minute:0,locationId:4,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        return setup.SocialFabric;
    };
    const readers = [
        ['npcPrivate245',()=>setup.NPCPrivate.state()],
        ['npcStoryBridge247',()=>setup.NPCStoryBridge.state()],
        ['npcBiography248',()=>setup.NPCBiographyCrossings.state()],
        ['npcBiography249',()=>setup.NPCBiographyEpisodes.state()],
        ['narrativeAftermath017',()=>setup.NarrativeAftermath.state()],
        ['twoPerspectives018',()=>setup.TwoPerspectives.state()],
        ['witnessTrails020',()=>setup.WitnessTrails.state()],
        ['socialCalendar021',()=>setup.SocialFabric.calendar()]
    ];
    test('all narrative presentation receipts live inside the single canonical social root',()=>{
        const S=reset('028-roots');
        assert.equal(S.VERSION,9);
        for(const [id,get] of readers) {
            const data=get();
            assert.strictEqual(data,S.ensure().streams[id],id);
            assert.equal(setup.WorldState.has(id),false,id);
        }
        assert.equal(setup.NPCState.population().length,180);
    });
    test('each stream remains logically separate, with no aliasing of receipts',()=>{
        const S=reset('028-separate');
        const states=readers.map(([,get])=>get());
        assert.equal(new Set(states).size,readers.length);
        states[0].offers['separate-key']=2;
        assert(!Object.hasOwn(states[1],'offers'));
        assert.strictEqual(S.ensure().streams.npcPrivate245.offers['separate-key'],2);
    });
    test('all read receipt streams survive JSON save and restore intact',()=>{
        const S=reset('028-roundtrip');
        for(const [id,get] of readers) {
            const state=get();
            state.auditMarker=id;
        }
        S.interventions().cases.test={status:'pending',day:2};
        const before=JSON.stringify(S.ensure());
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(JSON.stringify(S.ensure()),before);
        for(const [id,get] of readers) assert.equal(get().auditMarker,id);
        assert.equal(S.interventions().cases.test.status,'pending');
    });
    test('obsolete independent root copies are discarded, never merged into real testimony',()=>{
        const S=reset('028-obsolete');
        for(const [id] of readers) setup.WorldState.set(id,{fake:true,heard:{'forged-story':3}});
        const canonical=S.ensure();
        for(const [id,get] of readers) {
            assert.equal(setup.WorldState.has(id),false,id);
            assert.equal(Boolean(get().fake),false,id);
            assert.equal(get().heard?.['forged-story'],undefined,id);
            assert.strictEqual(get(),canonical.streams[id]);
        }
    });
    test('reading the eight presentation states never emits a world fact',()=>{
        const S=reset('028-no-phantom-events');
        const before=setup.EventLedger.ensure().records.length;
        for (const [,get] of readers) get();
        S.ensure();
        assert.equal(setup.EventLedger.ensure().records.length,before);
    });
    test('unavailable people cannot give aftermath testimony through a separate eligibility rule',()=>{
        reset('028-availability');
        const p=setup.NPCState.population().find(p=>Number(p.age)>=18);
        assert(p);
        assert.equal(setup.NarrativeAftermath.canSpeak(p),setup.SocialFabric.present(p));
        const prev=p.state.expeditionAwayId;
        p.state.expeditionAwayId='away';
        try {
            assert.equal(setup.SocialFabric.present(p),false);
            assert.equal(setup.NarrativeAftermath.canSpeak(p),false);
        } finally {p.state.expeditionAwayId=prev;}
    });
    test('a player-sanction sequel uses the single continuity queue and historical dates',()=>{
        reset('028-sanction-queue');
        const [official,victim]=setup.NPCState.population().filter(p=>p.age>=18);
        const record=setup.EventLedger.emit({id:'audit:upheld:028',
            source:'narrativeOpportunities',type:'playerReport',
            family:'residentRelations',actorIds:[official.id,victim.id],
            truth:{referenceId:'case:028',choice:'report',outcome:'upheld'}});
        assert(record);
        const input={kind:'playerSanction',actor:victim,target:official};
        const C=setup.NPCContinuity,queue=C.queue(),day=setup.WorldState.currentDay();
        const before=queue.length;
        assert(C.schedule(input,record,day));
        assert.equal(queue.length,before+1);
        const item=queue[queue.length-1];
        assert.equal(item.kind,'playerSanction');
        assert.equal(item.actorId,victim.id);
        assert.equal(item.targetId,official.id);
        assert.equal(item.untilDay,day+26);
        assert(item.dueDay>=day+9 && item.dueDay<=day+15);
        assert(!C.schedule(input,record,day));
        assert.equal(Object.hasOwn(C,'schedulePlayerSanction'),false);
    });
    test('sanction scheduling refuses a minor, invented verdict or a self-sanction',()=>{
        reset('028-sanction-safety');
        const people=setup.NPCState.population();
        const [official,victim]=people.filter(p=>p.age>=18);
        const minor=people.find(p=>p.age<18);
        const C=setup.NPCContinuity,day=setup.WorldState.currentDay();
        const length=C.queue().length;
        for(const [input,record] of [
            [{kind:'playerSanction',actor:minor,target:official},{id:'fake-minor',truth:{outcome:'upheld'}}],
            [{kind:'playerSanction',actor:victim,target:official},{id:'fake-no-truth'}],
            [{kind:'playerSanction',actor:victim,target:official},{id:'fake-dismissed',truth:{outcome:'dismissed'}}],
            [{kind:'playerSanction',actor:official,target:official},{id:'fake-self',truth:{outcome:'upheld'}}]
        ]) assert.equal(C.schedule(input,record,day),false);
        assert.equal(C.queue().length,length);
    });
    test('existing ordinary causal follow-ups still schedule in the same queue',()=>{
        reset('028-normal-continuity');
        const C=setup.NPCContinuity;
        const [actor,target]=setup.NPCState.population().filter(p=>p.age>=18);
        const record={id:'audit:theft:028'};
        assert(C.schedule({kind:'rationTheft',actor,target},record,2));
        const item=C.queue().find(item=>item.originId===record.id);
        assert(item && item.dueDay>=10 && item.dueDay<=16 && item.untilDay===28);
    });
    test('all eight old root writes are absent from declared JavaScript sources',()=>{
        reset('028-static-guard');
        for (const [id] of readers) {
            const found=[];
            for(const f of fs.readdirSync(path.join(SRC,'javascript/50-npc')).filter(n=>n.endsWith('.js'))) {
                const text=fs.readFileSync(path.join(SRC,'javascript/50-npc',f),'utf8');
                if (text.includes(`WorldState.section("${id}"`)) found.push(f);
            }
            assert.deepEqual(found,[],id);
        }
        const c=fs.readFileSync(path.join(SRC,'javascript/50-npc/53e-npc-causal-continuity.js'),'utf8');
        assert(!c.includes('schedulePlayerSanction'));
    });
    test('episode age windows and outcomes remain in age-specific narrative policies',()=>{
        const S=reset('028-policies');
        const adult=S.policyForSource('npcAutonomy');
        const youth=S.policyForSource('youth209');
        assert(adult && youth);
        assert.equal(adult.priority,23);
        assert.equal(youth.priority,18);
        assert.equal(typeof youth.applyMediation,'function');
        assert.equal(typeof adult.applyMediation,'function');
    });
}
