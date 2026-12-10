/* v0.2.031 — real significance, local news, dated memories, no omniscience. */
export function registerProportionalSocialMemory031Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld}=h;
    let seq=9700;
    const test=(name,fn)=>testAt(seq++,`v031 proportional memory: ${name}`,fn);
    const person=(id,occupation='myceliumWorker')=>({
        id,firstName:id,lastName:'Resident',age:36,isMinor:false,alive:true,sex:'female',
        occupation,homeLocation:10,workLocation:6,shift:[420,960],
        personality:{honesty:85,suspicion:10,empathy:75,ambition:30,loyalty:75,courage:70},
        state:{currentLocation:6,activity:'working'},socialLinks:[],
        playerRelation:{trust:10},knowledge:{nameLevel:0,occupationLevel:0}
    });
    const link=(a,b,roles=['coworker'],trust=65,affinity=25,resentment=0)=>{
        a.socialLinks.push({targetId:b.id,roles,trust,affinity,resentment,secret:false});
    };
    function setupScene(wallet=20){
        resetExpeditionWorld({day:2,hour:10,minute:0,locationId:6,money:150,
            hunger:0,thirst:0,fatigue:0});
        const people=State.variables.npcPopulation;
        people.splice(0,people.length,person('creditor','chemist'),person('victim'),
            person('friend'),person('enemy'),person('outsider'));
        const [creditor,victim,friend,enemy,outsider]=people;
        for (const p of people) setup.NPCEconomy.profile(p).wallet=20;
        setup.NPCEconomy.profile(victim).wallet=wallet;
        link(creditor,victim);link(victim,creditor);
        link(victim,friend,['friend'],75,48);
        link(friend,victim,['friend'],65,52);
        link(victim,enemy,['coworker'],68,2);
        link(enemy,victim,['rival'],15,-38,70);
        return {creditor,victim,friend,enemy,outsider};
    }
    function loan(scene,amount=40,id='debt031'){
        setup.NPCLife.createDebt(scene.victim.id,scene.creditor.id,amount,`contract:${id}`);
        const record=setup.EventLedger.emit({id,source:'npcAutonomy',family:'residentRelations',
            type:'loan',actorIds:[scene.creditor.id,scene.victim.id],knownTo:[],
            truth:{actorId:scene.creditor.id,targetId:scene.victim.id,amount}});
        const rumour=setup.Rumours.publishFact({id:`social:${id}`,source:'npcAutonomy',
            day:2,key:'npc.autonomy.rumour.loan',values:{
                actorId:scene.creditor.id,targetId:scene.victim.id,eventId:id,claimKind:'loan',
                actor:'creditor',target:'victim',amount},
            topics:['social'],importance:6,valence:0,scope:'local',locations:[6],
            durationDays:12,recordPublication:false});
        assert(rumour);
        setup.Rumours.recordKnowledge(rumour,'passing','street');
        assert(setup.NarrativeOpportunities.caseFor(record.id));
        return record;
    }
    function act(id,action){
        const f=setup.GameTime.advance;
        try {setup.GameTime.advance=()=>{};return setup.NarrativeOpportunities.act(id,action);}
        finally {setup.GameTime.advance=f;}
    }
    const force=(fn)=>{
        const f=setup.RNG.unitFrom;
        try {setup.RNG.unitFrom=()=>0;return fn();}
        finally {setup.RNG.unitFrom=f;}
    };
    test('six tokens to a financially stable resident are a minor kindness',()=>{
        const scene=setupScene(25);
        const assessment=setup.SocialFabric.assessMaterialHelp(scene.victim,
            {amount:6,beforeWallet:25,kind:'gift'});
        assert.equal(assessment.impact,'minor');
        assert.equal(assessment.relation.trust,2);
        assert.equal(assessment.memoryWeight,3);
    });
    test('six tokens below subsistence can change an actual hardship',()=>{
        const scene=setupScene(0);
        const result=setup.SocialFabric.assessMaterialHelp(scene.victim,
            {amount:6,beforeWallet:0,kind:'gift'});
        assert.equal(result.impact,'material');
        assert(result.relation.trust>2);
    });
    test('a genuinely cleared large debt is more important than a partial instalment',()=>{
        const scene=setupScene(6);
        const full=setup.SocialFabric.assessMaterialHelp(scene.victim,
            {amount:40,beforeWallet:6,debtBefore:40,debtAfter:0,kind:'debt'});
        const partial=setup.SocialFabric.assessMaterialHelp(scene.victim,
            {amount:6,beforeWallet:6,debtBefore:40,debtAfter:34,kind:'debt'});
        assert.equal(full.impact,'turning');
        assert.notEqual(partial.impact,'turning');
        assert(full.memoryWeight>partial.memoryWeight);
    });
    test('a solvent debtor does not regard every paid debt as life-changing',()=>{
        const scene=setupScene(170);
        const result=setup.SocialFabric.assessMaterialHelp(scene.victim,
            {amount:40,beforeWallet:170,debtBefore:40,debtAfter:0,kind:'debt'});
        assert.notEqual(result.impact,'turning');
        assert(result.relation.trust<17);
    });
    test('real debt clearing pays existing creditor, removes debt and records a turning point',()=>{
        const scene=setupScene(5);
        const source=loan(scene,40);
        const purse=setup.Economy.tokens(),wallet=setup.NPCAutonomy.wallet(scene.creditor);
        const text=force(()=>act(source.id,'redeem'));
        assert(text.includes('40'));
        assert.equal(setup.Economy.tokens(),purse-40);
        assert.equal(setup.NPCAutonomy.wallet(scene.creditor),wallet+40);
        assert.equal(setup.NPCLife.getStatus(scene.victim,'indebted'),null);
        const deed=setup.EventLedger.findRecord(`npc-opportunity:${source.id}:redeem`);
        assert.equal(deed.truth.debtCleared,true);
        assert.equal(deed.truth.socialImpact,'turning');
        assert.equal(deed.truth.remaining,0);
        assert(deed.witnessIds.includes(scene.victim.id));
        const entries=setup.NPCMemory.ensure(scene.victim).entries;
        assert(entries.some(entry=>entry.source===`playerDecision:${deed.id}` && entry.weight===10));
        assert.equal(setup.SocialRipples.ensure().queue.length,1);
        assert.equal(setup.NarrativeOpportunities.act(source.id,'redeem'),setup.t('npc.opportunity.unavailable'));
    });
    test('a small paid debt creates no citywide praise or forced gossip',()=>{
        const scene=setupScene(20);
        const source=loan(scene,3,'tiny031');
        force(()=>act(source.id,'redeem'));
        const deed=setup.EventLedger.findRecord(`npc-opportunity:${source.id}:redeem`);
        assert.equal(deed.truth.socialImpact,'minor');
        assert.equal(setup.SocialRipples.ensure().queue.length,0);
        assert(!setup.EventLedger.knows(deed.id,`npc:${scene.friend.id}`));
    });
    test('local friends and enemies interpret the same real aid in opposite ways',()=>{
        const scene=setupScene(5);
        const source=loan(scene,40,'rumour031');
        force(()=>act(source.id,'redeem'));
        const deed=setup.EventLedger.findRecord(`npc-opportunity:${source.id}:redeem`);
        assert(!setup.EventLedger.knows(deed.id,`npc:${scene.friend.id}`));
        assert(!setup.EventLedger.knows(deed.id,`npc:${scene.enemy.id}`));
        setup.WorldState.setClock(3,12,0);
        const n=setup.SocialRipples.onTimeStep();
        assert.equal(n,2,JSON.stringify({links:scene.victim.socialLinks,queue:setup.SocialRipples.ensure().queue,
            visible:setup.EventLedger.ensure().records.filter(x=>x.source==='socialRipple').map(x=>x.actorIds)}));
        assert(setup.EventLedger.knows(deed.id,`npc:${scene.friend.id}`));
        assert(setup.EventLedger.knows(deed.id,`npc:${scene.enemy.id}`));
        assert(!setup.EventLedger.knows(deed.id,`npc:${scene.outsider.id}`));
        const gossip=setup.EventLedger.ensure().records.filter(x=>x.source==='socialRipple');
        assert.equal(gossip.length,2);
        assert(gossip.some(x=>x.actorIds.includes(scene.friend.id)&&x.truth.stance==='friendly'));
        assert(gossip.some(x=>x.actorIds.includes(scene.enemy.id)&&x.truth.stance==='hostile'));
        assert(gossip.every(x=>x.witnessIds.length===0));
        assert(!gossip.some(x=>x.knownTo.includes('player')));
    });
    test('a hearsay phrase is not a fact for the player until actually rendered',()=>{
        const scene=setupScene(5);
        const source=loan(scene,40,'spoken031');
        force(()=>act(source.id,'redeem'));
        const deed=setup.EventLedger.findRecord(`npc-opportunity:${source.id}:redeem`);
        setup.WorldState.setClock(3,12,0);
        setup.SocialRipples.onTimeStep();
        setup.WorldState.setClock(4,12,0);
        // The player already knows their own payment, but not who is talking.
        const trace=setup.NPCLivedReactions;
        setup.NPC.beginConversation(scene.friend);
        const staged=force(()=>trace.decorate(scene.friend,{text:'Bonjour.'},{continuing:false}));
        assert(staged && staged._npcLivedReaction && staged.text.includes('victim'),JSON.stringify({
            staged,known:setup.EventLedger.observedRecords(`npc:${scene.friend.id}`).map(x=>[x.id,x.source]),
            select:force(()=>trace.select(scene.friend))}));
        assert.equal(staged._npcLivedReaction.eventId,deed.id);
        assert.equal(trace.state().heard[staged._npcLivedReaction.id],undefined);
        assert.equal(trace.observeDisplayed(staged,'forged words',scene.friend),false);
        assert.equal(trace.observeDisplayed(staged,staged.text,scene.enemy),false);
        assert.equal(trace.observeDisplayed(staged,staged.text,scene.friend),true);
        assert.equal(trace.observeDisplayed(staged,staged.text,scene.friend),false);
        assert(trace.state().heard[staged._npcLivedReaction.id]);
    });
    test('major help may be recalled in later periods without repetitive instant dialogue',()=>{
        const scene=setupScene(5),L=setup.NPCLivedReactions;
        const source=loan(scene,40,'long031');
        force(()=>act(source.id,'redeem'));
        const record=setup.EventLedger.findRecord(`npc-opportunity:${source.id}:redeem`);
        setup.WorldState.setClock(5,10,0);
        const first=L.decisionReaction(scene.victim,record,source);
        setup.WorldState.setClock(33,10,0);
        const second=L.decisionReaction(scene.victim,record,source);
        setup.WorldState.setClock(130,10,0);
        const later=L.decisionReaction(scene.victim,record,source);
        setup.WorldState.setClock(185,10,0);
        const expired=L.decisionReaction(scene.victim,record,source);
        assert(first && second && later && first.id!==second.id && second.id!==later.id);
        assert.equal(expired,null);
    });
    test('four languages contain significant help and neighbourhood conversation variants',()=>{
        setupScene();
        for(const lang of ['fr','en','es','hu']) {
            const t=setup.translations[lang];
            for(const key of ['npc.opportunity.result.debtCleared','npc.lived.redeem.target.turning',
                'npc.lived.gossip.redeem.friendly','npc.lived.gossip.redeem.hostile',
                'npc.lived.gossip.help.reserved'])
                assert(typeof t[key]==='string' && t[key].length>20,`${lang}:${key}`);
        }
    });
}
