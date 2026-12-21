/* v038: delayed choices from the same scarcity thread, all ages, real stocks. */
export function registerMaterialSocialDecisions038Tests(h){
    const {testAt,assert,setup,resetExpeditionWorld}=h;
    let i=10100;
    const test=(name,fn)=>testAt(i++,`v038 downstream: ${name}`,fn);
    const fresh=(seed='decisions038',sector='food')=>{
        resetExpeditionWorld({day:2,hour:12,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        const S=setup.SocialFabric;
        // These tests require an affected adult to investigate an adult
        // social chain; production food incidents now sample ages freely.
        const oldBatchRoll=S.batchRoll;
        let incident;
        try {
            S.batchRoll=key=>key.startsWith('victim:') && key.endsWith(':0') ? 0 : oldBatchRoll(key);
            incident=sector==='water'?S.startWaterIncident(2,null,'filterMeshBlocked'):
                S.startFoodBatch(2,null,'poorStorage');
        } finally { S.batchRoll=oldBatchRoll; }
        assert(incident);
        const origin=S.materialOrigin(incident.id);
        setup.WorldState.setLocationId(incident.locationId);
        const residents=S.waterResidents(incident.locationId);
        const actor=incident.affectedIds.map(id=>S.person(id)).find(p=>p.age>=18);
        // v0.4.0: prefer a neighbour with no prior tie, so the measured changes start from zero.
        const adults=residents.filter(p=>p.id!==actor.id&&p.age>=18);
        const target=adults.find(p=>!setup.NPC.getLink(p,actor.id)&&!setup.NPC.getLink(actor,p.id))||adults[0];
        assert(actor&&target);
        // The two people are physically present at the same tested venue;
        // a story no longer teleports an absent witness there.
        for(const resident of [actor,target]){
            resident.state.currentLocation=incident.locationId;
            resident.state.currentVenue=null;
        }
        const link=setup.NPC.ensureLink(actor,target.id);
        if(!link.roles.includes('neighbour'))link.roles.push('neighbour');
        link.trust=15;link.resentment=0;
        return {S,origin,incident,actor,target,link,pair:{actor,target,link},sector};
    };
    const day=d=>setup.WorldState.setDay(d);
    const stocks=(c,a,t)=>{
        const E=setup.NPCEconomy;
        E.changeStock(c.actor,c.sector,-99);E.changeStock(c.target,c.sector,-99);
        E.changeStock(c.actor,c.sector,a);E.changeStock(c.target,c.sector,t);
    };
    const withCompassion=(v,fn)=>{
        const old=setup.NPCBehaviour.dimension;
        setup.NPCBehaviour.dimension=(p,key)=>key==='compassion'?v:key==='opportunism'?5:50;
        try{return fn();}finally{setup.NPCBehaviour.dimension=old;}
    };
    const aid=(c,after='renewedThanks')=>{
        stocks(c,3,0);day(4);
        assert(withCompassion(80,()=>c.S.materialSocialEvent(c.origin,4,c.pair,'rationShare')));
        day(9);
        assert(c.S.materialSocialEvent(c.origin,9,c.pair,after,'aftermath'));
        return c;
    };
    const blame=(c,after='lastingResentment')=>{
        c.link.trust=-25;c.link.resentment=26;
        day(4);assert(c.S.materialSocialEvent(c.origin,4,c.pair,'unprovedBlame'));
        day(9);assert(c.S.materialSocialEvent(c.origin,9,c.pair,after,'aftermath'));
        return c;
    };
    test('one authoritative physical origin and no extra save root',()=>{
        const c=aid(fresh('truth'));day(13);stocks(c,0,2);
        const kind=c.S.materialDecisionKind(c.origin,c.S.materialSocialRecord(c.incident.id),
            c.S.materialSocialRecord(c.incident.id,'aftermath'),c.pair);
        assert.equal(kind,'helpReturned');
        const r=c.S.materialSocialDecision(c.origin,13,c.pair,kind);
        assert(r&&r.threadId===c.incident.id);
        assert.equal(r.truth.previousId,`${c.incident.id}:social037:aftermath`);
        assert.equal(setup.EventLedger.findRecord(c.incident.id).truth.cause,'poorStorage');
        assert(!setup.WorldState.has('materialDecisions038'));
    });
    test('help can genuinely be returned with a balanced reverse transfer',()=>{
        const c=aid(fresh('returned'));stocks(c,0,2);day(13);
        const r=c.S.materialSocialDecision(c.origin,13,c.pair,'helpReturned');assert(r);
        assert.equal(r.truth.donorId,c.target.id);
        assert.equal(r.truth.recipientId,c.actor.id);
        assert.equal(setup.NPCEconomy.stock(c.actor,'food'),1);
        assert.equal(setup.NPCEconomy.stock(c.target,'food'),1);
        assert(!setup.EventLedger.knows(r.id,'player'));
    });
    test('aid continues if donor has stock but the recipient still needs it',()=>{
        const c=aid(fresh('continued'));stocks(c,3,0);day(13);
        const r=withCompassion(80,()=>c.S.materialSocialDecision(c.origin,13,c.pair,'helpContinues'));
        assert(r);assert.equal(setup.NPCEconomy.stock(c.actor,'food'),2);
        assert.equal(setup.NPCEconomy.stock(c.target,'food'),1);
    });
    test('amends after an unsupported accusation need a real ration',()=>{
        const c=blame(fresh('apology'),'settledDown');stocks(c,2,0);day(13);
        const r=withCompassion(75,()=>c.S.materialSocialDecision(c.origin,13,c.pair,'practicalAmends'));
        assert(r);assert.equal(setup.NPCEconomy.stock(c.actor,'food'),1);
        assert.equal(setup.NPCEconomy.stock(c.target,'food'),1);
        assert.equal(setup.EventLedger.findRecord(c.incident.id).truth.cause,'poorStorage');
    });
    test('resentment can lead to a genuine refusal when help was possible',()=>{
        const c=blame(fresh('refused'));stocks(c,0,2);day(13);
        const before=setup.NPC.getLink(c.target,c.actor.id).resentment;
        const r=c.S.materialSocialDecision(c.origin,13,c.pair,'helpRefused');assert(r);
        assert.equal(r.truth.amount,0);
        assert.equal(setup.NPCEconomy.stock(c.actor,'food'),0);
        assert.equal(setup.NPCEconomy.stock(c.target,'food'),2);
        assert(setup.NPC.getLink(c.target,c.actor.id).resentment>before);
    });
    test('workplace estrangement requires genuinely employed adult coworkers',()=>{
        const c=blame(fresh('work'));stocks(c,2,0);
        c.actor.occupation='porter';c.target.occupation='porter';
        c.actor.workLocation=10;c.target.workLocation=10;day(13);
        assert.equal(c.S.materialDecisionKind(c.origin,c.S.materialSocialRecord(c.incident.id),
            c.S.materialSocialRecord(c.incident.id,'aftermath'),c.pair),'workplaceDistance');
        const r=c.S.materialSocialDecision(c.origin,13,c.pair,'workplaceDistance');assert(r);
        assert.equal(r.truth.workLocationId,10);
        assert(!r.truth.donorId);
        assert(!setup.EventLedger.knows(r.id,'player'));
    });
    test('coworker decision cannot be projected onto a minor',()=>{
        const c=blame(fresh('minor-work'));stocks(c,2,0);day(13);
        c.actor.occupation='porter';c.target.occupation='porter';
        c.actor.workLocation=10;c.target.workLocation=10;c.target.age=15;
        assert.notEqual(c.S.materialDecisionKind(c.origin,c.S.materialSocialRecord(c.incident.id),
            c.S.materialSocialRecord(c.incident.id,'aftermath'),c.pair),'workplaceDistance');
        assert.equal(c.S.materialSocialDecision(c.origin,13,c.pair,'workplaceDistance'),null);
    });
    test('young recipient can reciprocate through the same safe social architecture',()=>{
        const c=fresh('young-help');
        const minor=c.S.waterResidents(c.incident.locationId).find(p=>p.age<18&&p.id!==c.actor.id);
        assert(minor);
        c.target=minor;c.link=setup.NPC.ensureLink(c.actor,minor.id);
        if(!c.link.roles.includes('neighbour'))c.link.roles.push('neighbour');
        c.link.trust=25;c.link.resentment=0;c.pair={actor:c.actor,target:minor,link:c.link};
        aid(c);stocks(c,0,2);day(13);
        const kind=c.S.materialDecisionKind(c.origin,c.S.materialSocialRecord(c.incident.id),
            c.S.materialSocialRecord(c.incident.id,'aftermath'),c.pair);
        assert.equal(kind,'helpReturned',`minor ${minor.id} trust ${setup.NPC.getLink(minor,c.actor.id)?.trust} stock ${setup.NPCEconomy.stock(minor,c.sector)}`);
        const r=c.S.materialSocialDecision(c.origin,13,c.pair,'helpReturned');assert(r);
        assert.equal(r.truth.donorId,minor.id);
        assert.equal(r.truth.amount,1);
    });
    test('no decision when an aftermath was never recorded',()=>{
        const c=fresh('requires-after');stocks(c,3,0);day(4);
        assert(withCompassion(75,()=>c.S.materialSocialEvent(c.origin,4,c.pair,'rationShare')));
        day(13);assert.equal(c.S.materialSocialDecision(c.origin,13,c.pair,'helpContinues'),null);
    });
    test('no duplicate or backdated decision and no phantom stocks',()=>{
        const c=aid(fresh('once'));stocks(c,0,2);
        day(10);assert.equal(c.S.materialSocialDecision(c.origin,10,c.pair,'helpReturned'),null);
        day(13);assert(c.S.materialSocialDecision(c.origin,13,c.pair,'helpReturned'));
        assert.equal(c.S.materialSocialDecision(c.origin,13,c.pair,'helpReturned'),null);
        assert.equal(setup.NPCEconomy.stock(c.target,'food'),1);
        assert(!c.S.materialSocialDecision(c.origin,51,c.pair,'helpReturned'));
    });
    test('no generosity from empty reserve or full recipient',()=>{
        const c=aid(fresh('empty'));stocks(c,0,0);day(13);
        assert(!c.S.materialSocialDecision(c.origin,13,c.pair,'helpReturned'));
        assert(!c.S.materialSocialRecord(c.incident.id,'decision'));
        stocks(c,3,setup.NPCEconomy.MAX_FOOD_STOCK);
        assert(!withCompassion(75,()=>c.S.materialSocialDecision(c.origin,13,c.pair,'helpContinues')));
    });
    test('the exact same decision system handles water and genuine bottles',()=>{
        const c=aid(fresh('water-help','water'));stocks(c,0,2);day(13);
        const r=c.S.materialSocialDecision(c.origin,13,c.pair,'helpReturned');assert(r);
        assert.equal(r.truth.sector,'water');assert.equal(r.threadId,c.incident.id);
        assert.equal(setup.NPCEconomy.stock(c.actor,'water'),1);
    });
    test('each individual knows only what is actually spoken to them',()=>{
        const c=aid(fresh('hearing'));stocks(c,0,2);day(13);
        const r=c.S.materialSocialDecision(c.origin,13,c.pair,'helpReturned');assert(r);
        assert(!setup.EventLedger.knows(r.id,'player'));
        // Earlier testimonies are offered first; each speaker has an independent receipt.
        for(const person of [c.actor,c.target]){
            for(let j=0;j<3;j++){
                const current=c.S.materialPersonalAccount(person);
                assert(current);
                const answer=c.S.act(person,`social021:scarcityTalk:${current.id}`);
                assert(answer._material037);
                assert(!c.S.observeDisplayed(answer,'not rendered',person));
                assert(!c.S.observeDisplayed(answer,answer.text,person===c.actor?c.target:c.actor));
                assert(c.S.observeDisplayed(answer,answer.text,person));
                if(current.id===r.id)break;
            }
            assert(c.S.materialWasHeard(r,person.id));
        }
        assert(setup.EventLedger.knows(r.id,'player'));
        assert(!c.S.materialPersonalAccount(c.actor));
    });
    test('locality limits the story and a departed witness cannot generate a choice',()=>{
        const c=aid(fresh('local-dead'));stocks(c,0,2);day(13);
        const away=c.incident.locationId===10?9:10;
        setup.WorldState.setLocationId(away);
        assert.equal(c.S.materialPersonalAccount(c.actor),null);
        assert(!setup.EventLedger.knows(`${c.incident.id}:social037:decision`,'player'));
        c.target.state.departedFromBastion=true;
        assert.equal(c.S.materialSocialDecision(c.origin,13,c.pair,'helpReturned'),null);
    });
    test('natural social clock can create at most one third decision per incident',()=>{
        const c=aid(fresh('clock'));stocks(c,0,2);day(13);
        const old=c.S.materialRoll;c.S.materialRoll=()=>0;
        try{
            assert(c.S.advanceMaterialSocial(13)>=1);
            assert(c.S.materialSocialRecord(c.incident.id,'decision'));
            assert.equal(c.S.advanceMaterialSocial(13),0);
            assert(!setup.EventLedger.knows(c.S.materialSocialRecord(c.incident.id,'decision').id,'player'));
        }finally{c.S.materialRoll=old;}
    });
    test('material event changes directed links for a young resident, not merely its ledger',()=>{
        const c=fresh('youth-links');
        const minor=c.S.waterResidents(c.incident.locationId).find(p=>p.age<18&&p.id!==c.actor.id);
        assert(minor);
        c.target=minor;c.link=setup.NPC.ensureLink(c.actor,minor.id);
        if(!c.link.roles.includes('neighbour'))c.link.roles.push('neighbour');
        c.link.trust=10;c.pair={actor:c.actor,target:minor,link:c.link};
        stocks(c,3,0);day(4);
        const beforeBack=Number(setup.NPC.getLink(minor,c.actor.id)?.trust||0);
        assert(withCompassion(80,()=>c.S.materialSocialEvent(c.origin,4,c.pair,'rationShare')));
        assert.equal(setup.NPC.getLink(c.actor,minor.id).trust,13);
        assert.equal(setup.NPC.getLink(minor,c.actor.id).trust,beforeBack+7);
        day(9);assert(c.S.materialSocialEvent(c.origin,9,c.pair,'renewedThanks','aftermath'));
        assert.equal(setup.NPC.getLink(minor,c.actor.id).trust,beforeBack+11);
    });
    test('adult-adult directed relationships are never applied twice',()=>{
        const c=fresh('no-double');stocks(c,3,0);day(4);
        const before=c.link.trust;
        assert(withCompassion(80,()=>c.S.materialSocialEvent(c.origin,4,c.pair,'rationShare')));
        assert.equal(setup.NPC.getLink(c.actor,c.target.id).trust,before+3);
        assert.equal(setup.NPC.getLink(c.target,c.actor.id).trust,7);
    });
    test('the player can soften a later refusal only by speaking to the right resident',()=>{
        const c=blame(fresh('advice-future'));stocks(c,0,2);day(13);
        const first=c.S.materialSocialRecord(c.incident.id),after=c.S.materialSocialRecord(c.incident.id,'aftermath');
        assert.equal(c.S.materialDecisionKind(c.origin,first,after,c.pair),'helpRefused');
        const talk=c.S.act(c.target,`social021:scarcityTalk:${first.id}`);
        assert(c.S.observeDisplayed(talk,talk.text,c.target));
        const old=c.S.materialRoll;c.S.materialRoll=()=>0;
        try{
            const counsel=c.S.act(c.target,`social021:scarcityCounsel:${first.id}`);
            assert(counsel._material037?.success);
            assert(!c.S.observeDisplayed(counsel,'cancelled',c.target));
            assert.equal(c.S.materialDecisionKind(c.origin,first,after,c.pair),'helpRefused');
            assert(c.S.observeDisplayed(counsel,counsel.text,c.target));
            assert.equal(c.S.materialDecisionKind(c.origin,first,after,c.pair),null);
        }finally{c.S.materialRoll=old;}
    });
    test('an already cooled resentment need not trigger retaliation',()=>{
        const c=blame(fresh('forgive'));stocks(c,0,2);day(13);
        setup.NPC.getLink(c.target,c.actor.id).resentment=0;
        assert.equal(c.S.materialDecisionKind(c.origin,c.S.materialSocialRecord(c.incident.id),
            c.S.materialSocialRecord(c.incident.id,'aftermath'),c.pair),null);
    });
}
