/* v232: two independent branches of the same actual v3 snapshot must give
 * observable actor-grounded outcomes thirty days later, not merely scores. */
export function registerCausalInterventions232Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let seq = 4300;
    const test = (description, fn) => testAt(seq++, `v232 causal: ${description}`, fn);
    const actor = (id, occupation="myceliumWorker", age=34) => ({
        id, firstName:id, lastName:"Test", age, isMinor:age<18, alive:true,
        workLocation:6, homeLocation:10, occupation, sex:"female", shift:[420,960],
        appearance:{height:"average",bodyMass:"average",hairColor:"brown",hairLength:"short",distinguishingFeature:"none"},
        personality:{empathy:76,honesty:66,ambition:31,courage:65, sociability:61,aggression:20,discipline:58,jealousy:20,suspicion:35},
        socialLinks:[],state:{currentLocation:6,activity:"working"},
        knowledge:{nameLevel:0,occupationLevel:0},playerRelation:{trust:30}
    });
    const connect = (left,right,roles=["coworker"]) => left.socialLinks.push({targetId:right.id,
        roles,trust:31,affinity:16,resentment:0,fear:0,respect:22,secret:false});
    function base(seed="stable-world", kind="wagePressure") {
        resetExpeditionWorld({ day:2,hour:10,minute:0,locationId:6,money:90,
            rngState:{version:1,seed,counters:{},persistent:{}},fatigue:0,hunger:0,thirst:0 });
        const people=State.variables.npcPopulation;
        people.splice(0,people.length,actor("boss","chemist"),actor("victim"),actor("friend"),actor("minor","apprentice",15));
        const [boss,victim,friend,minor]=people;
        for (const p of people) setup.NPCEconomy.profile(p).wallet = p===friend ? 1:20;
        connect(boss,victim);connect(victim,boss);connect(victim,friend);connect(friend,victim);
        if (kind==="serviceDemand") setup.NPCLife.createDebt(victim.id,boss.id,6,"historic-loan");
        if (kind==="bedThreat") setup.PowerLevers.state().bunks.push({holderId:boss.id,residentId:victim.id,untilDay:15,eventId:"bunk:original"});
        if (kind==="secretThreat") {
            boss.socialLinks.find(l=>l.targetId===victim.id).secret=true;
            boss.socialLinks.find(l=>l.targetId===victim.id).roles.push("rival");
        }
        const leverage = {wagePressure:"professional",serviceDemand:"economic",bedThreat:"material",secretThreat:"personal"}[kind];
        const old=setup.NPCAutonomy.random;
        let record;
        try {setup.NPCAutonomy.random=()=>0;
            record=setup.NPCAutonomy.perform({actor:boss,target:victim,kind,leverage,
                link:setup.NPC.getLink(boss,victim.id)},2);
        } finally {setup.NPCAutonomy.random=old;}
        assert(record,`real ${kind} did not occur`);
        const rumour=setup.Rumours.activePublishedFacts().find(f=>f.id===`social:${record.id}`);
        assert(rumour,`no published ${kind} rumour`);
        setup.WorldState.setClock(3,10,0);
        setup.Rumours.recordKnowledge(rumour,"passing","street");
        return {boss,victim,friend,minor,record,rumour};
    }
    const override = (object, method, value, fn) => {
        const previous=object[method];object[method]=value;
        try {return fn();} finally {object[method]=previous;}
    };
    const noClock = fn => override(setup.GameTime,"advance",()=>{},fn);
    const talk = (scene, person) => override(setup.NarrativeOpportunities,"roll",()=>0,
        ()=>setup.NarrativeOpportunities.firsthand(scene.record.id,person.id));
    function runDays(end=33) {
        // Same continuous day-by-day event engine in both branches; no jump
        // straight from 3 to 33 and no hand-inserted success record.
        setup.SocialFabric.runProducer("npcSocialAutonomy"); // initialize at day 3
        for(let day=4;day<=end;day++){
            setup.WorldState.setClock(day,10,0);
            setup.NarrativeOpportunities.onDay();
            setup.SocialFabric.runProducer("npcSocialAutonomy");
        }
    }
    test("four grounded adult coercion types can become conditional affairs",()=>{
        for(const kind of ["wagePressure","serviceDemand","bedThreat","secretThreat"]){
            const scene=base(`grounded-${kind}`,kind);
            const item=setup.NarrativeOpportunities.caseFor(scene.record.id);
            assert(item && item.actionable && item.kind===kind);
            assert(setup.NarrativeOpportunities.available(item).includes("report"));
            talk(scene,scene.victim);
            assert(setup.NarrativeOpportunities.available(setup.NarrativeOpportunities.caseFor(scene.record.id)).length>=2);
            assert(!setup.NarrativeOpportunities.known().some(c=>c.targetId===scene.minor.id));
        }
    });
    test("evasive victim may be re-asked tomorrow or approached through the other adult",()=>{
        const scene=base("reluctant");
        override(setup.NarrativeOpportunities,"roll",()=>0.999,()=>{
            assert(setup.NarrativeOpportunities.firsthand(scene.record.id,scene.victim.id).text);
        });
        const item=setup.NarrativeOpportunities.caseFor(scene.record.id);
        assert.equal(item.level,1);
        assert(!setup.NarrativeOpportunities.available(item,scene.victim.id).length);
        assert(setup.NarrativeOpportunities.available(item,scene.boss.id).includes("question"));
        setup.WorldState.setClock(4,11,0);
        assert(setup.NarrativeOpportunities.available(setup.NarrativeOpportunities.caseFor(scene.record.id),scene.victim.id).includes("question"));
        talk(scene,scene.victim);
        assert.equal(setup.NarrativeOpportunities.caseFor(scene.record.id).level,2);
    });
    test("gossip travels to public gathering places only after days, not as a hidden secret",()=>{
        const scene=base("public-gossip");
        assert(!setup.ResidentEchoes.local(4).some(f=>f.id===scene.rumour.id));
        setup.WorldState.setClock(5,11,0);
        delete setup.Rumours.ensure().knowledge[scene.rumour.id];
        override(setup.RNG,"unitFrom",()=>0,()=>{
            assert(setup.ResidentEchoes.local(4).some(f=>f.id===scene.rumour.id));
            assert(setup.ResidentEchoes.local(9).some(f=>f.id===scene.rumour.id));
        });
        const privateScene=base("private-gossip","secretThreat");
        setup.WorldState.setClock(5,11,0);
        override(setup.RNG,"unitFrom",()=>0,()=>{
            assert(!setup.ResidentEchoes.local(4).some(f=>f.id===privateScene.rumour.id));
        });
    });
    test("an existing loan can be partly repaid without creating tokens",()=>{
        const scene=base("loan-payment");
        connect(scene.boss,scene.friend);
        const result=override(setup.NPCAutonomy,"random",()=>0,()=>
            setup.NPCAutonomy.perform({actor:scene.boss,target:scene.friend,kind:"loan",amount:4,
                link:setup.NPC.getLink(scene.boss,scene.friend.id)},3));
        // A financial relationship requires an existing graph link; make the loan directly between linked adults.
        assert(result);
        const f=setup.Rumours.activePublishedFacts().find(x=>x.id===`social:${result.id}`);
        assert(f,"real loan must generate a publicly discoverable rumour in this test");
        {
            setup.Rumours.recordKnowledge(f,"street","street");
            const money=setup.Economy.tokens(), creditor=setup.NPCAutonomy.wallet(scene.boss);
            noClock(()=>setup.NarrativeOpportunities.act(result.id,"redeem"));
            const status=setup.NPCLife.getStatus(scene.friend,"indebted");
            assert.equal(setup.Economy.tokens()+setup.NPCAutonomy.wallet(scene.boss),money+creditor);
            assert(!status || Number(status.amount)<4);
        }
    });
    test("a quarrel can lead to actual mutual relation changes after testimony",()=>{
        const scene=base("mediation");
        setup.WorldState.setClock(4,10,0);
        const record=override(setup.NPCAutonomy,"random",()=>0,()=>
            setup.NPCAutonomy.perform({actor:scene.victim,target:scene.friend,kind:"quarrel",
                link:setup.NPC.getLink(scene.victim,scene.friend.id)},4));
        assert(record);
        const fact=setup.Rumours.activePublishedFacts().find(x=>x.id===`social:${record.id}`);
        assert(fact,"real quarrel must generate public gossip in this test");
        setup.Rumours.recordKnowledge(fact,"street","street");
        talk({record},scene.victim);
        const before=Number(setup.NPC.getLink(scene.victim,scene.friend.id).trust)||0;
        noClock(()=>override(setup.NarrativeOpportunities,"roll",()=>0,()=>{
            assert(setup.NarrativeOpportunities.act(record.id,"mediate"));
        }));
        assert(Number(setup.NPC.getLink(scene.victim,scene.friend.id).trust)>before);
    });
    for(const seed of ["same-save-a","same-save-b","same-save-c"]){
        test(`same-save counterfactual at X+30 on ${seed}`,()=>{
            const scene=base(seed);
            // This historical counterfactual is meant to test a consequential
            // help chain, not an ordinary handout to someone with full wages.
            // Under the proportional v031 contract, make the victim genuinely
            // destitute before comparing the two branches from the same save.
            setup.NPCEconomy.profile(scene.victim).wallet=0;
            talk(scene,scene.victim);
            const snapshot=JSON.stringify(State.variables);
            const results=[];
            for(const decision of ["ignore","help"]){
                State.variables=JSON.parse(snapshot);
                assert.equal(setup.WorldState.currentDay(),3);
                if(decision==="help"){
                    const before=setup.Economy.tokens();
                    noClock(()=>setup.NarrativeOpportunities.act(scene.record.id,"help"));
                    assert(setup.Economy.tokens()<before);
                }
                // Real v3 JSON serialization. Continue all daily social events.
                State.variables=JSON.parse(JSON.stringify(State.variables));
                runDays(33);
                const victim=setup.NPCAutonomy.person(scene.victim.id);
                const npcs=setup.EventLedger.forActor(victim.id,{sinceDay:4,limit:180,internal:true});
                const followups=npcs.filter(r=>r.source==="npcAutonomy" && r.truth &&
                    r.truth.reasonEventId===`npc-opportunity:${scene.record.id}:help`);
                const oldMemory=setup.NarrativeOpportunities.remembered(victim);
                const spoken=oldMemory ? setup.NarrativeOpportunities.remember(victim,scene.record.id).text : "";
                results.push({decision,followups:followups.map(r=>({type:r.type,id:r.id,truth:r.truth})),spoken,
                    state:JSON.stringify(State.variables), people:setup.NPCAutonomy.person(scene.friend.id)});
            }
            assert.equal(results[0].followups.length,0,"ignored branch cannot earn player's causal followup");
            assert(results[1].followups.length>=1,`helped ${seed}: missing real NPC act`);
            assert(results[1].state!==results[0].state,'two branches must have different durable state');
            assert(results[1].spoken && results[1].spoken.length>10,
                "the person must actually remember the player after 30 days");
            assert(results[1].spoken.includes("6"), "the remembered help must retain its amount");
            assert(results[1].followups.some(x=>x.truth.reasonEventId===`npc-opportunity:${scene.record.id}:help`));
            assert(!results[0].spoken,'ignored person must not claim help');
            assert(results[1].followups.every(x=>x.truth.reasonEventId===`npc-opportunity:${scene.record.id}:help`));
        });
    }
    test("v3 JSON reload and four-language narrative keys remain valid",()=>{
        const scene=base("save-compatibility");
        talk(scene,scene.victim);
        noClock(()=>setup.NarrativeOpportunities.act(scene.record.id,"help"));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        assert.equal(setup.NarrativeOpportunities.decision(scene.record.id).choice,"help");
        for(const language of ["en","fr","es","hu"]){
            const text=setup.translations[language];
            for(const key of ["npc.opportunity.action.questionAbout","npc.opportunity.trace","npc.opportunity.memory.help",
                "npc.opportunity.action.redeem","npc.opportunity.result.mediated","npc.autonomy.rumour.solidarity",
                "npc.autonomy.account.solidarity.actor"]){
                assert(typeof text[key]==="string"&&text[key].length>12,`${language} missing ${key}`);
            }
        }
    });
}
