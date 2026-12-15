/* v037: two-way causal links between actual scarcity and social biographies. */
export function registerMaterialSocialCrossings037Tests(h){
    const {testAt,assert,setup,resetExpeditionWorld}=h;
    let serial=9900;
    const test=(name,fn)=>testAt(serial++,`v037 scarcity: ${name}`,fn);
    // Worlds follow the portrait bank: retry a few seeds until an adult is
    // among the affected, since only adults hold social links.
    const fresh=(seed='scarcity-037',sector='food',attempt=0)=>{
        resetExpeditionWorld({day:2,hour:12,minute:0,locationId:10,bastionMapSeen:true,
            rngState:{version:1,seed,counters:{},persistent:{}}});
        const S=setup.SocialFabric;
        const incident=sector==='food'?S.startFoodBatch(2,null,'poorStorage'):
            S.startWaterIncident(2,null,'filterMeshBlocked');
        assert(incident,'an actual neighborhood incident is seeded');
        const origin=S.materialOrigin(incident.id);
        assert.equal(origin.sector,sector);
        setup.WorldState.setLocationId(incident.locationId);
        const residents=S.waterResidents(incident.locationId);
        const affected=incident.affectedIds.map(id=>S.person(id));
        if(!affected.some(p=>p.age>=18)&&attempt<8)return fresh(`${seed}~${attempt+1}`,sector,attempt+1);
        const actor=affected.find(p=>p.age>=18)||affected[0];
        const target=residents.find(p=>p.id!==actor.id&&p.age>=18);
        assert(actor&&target,'real inhabitants in the same district');
        // A test conversation must put its actual witnesses in the visible
        // local space. It must not depend on teleporting an absent NPC.
        for(const person of [actor,target]){
            person.state.currentLocation=incident.locationId;
            person.state.currentVenue=null;
        }
        const link=setup.NPC.ensureLink(actor,target.id);
        if(!link.roles.includes('neighbour'))link.roles.push('neighbour');
        link.trust=15;link.resentment=0;
        return {S,origin,incident,actor,target,link,pair:{actor,target,link},affected,residents};
    };
    const atDay=d=>setup.WorldState.setDay(d);
    const withTraits=(fn,values={})=>{
        const original=setup.NPCBehaviour.dimension;
        setup.NPCBehaviour.dimension=(_p,k)=>values[k]??50;
        try{return fn();}finally{setup.NPCBehaviour.dimension=original;}
    };
    const aid=ctx=>{
        const {S,origin,actor,target,pair}=ctx;
        setup.NPCEconomy.changeStock(actor,origin.sector,10);
        setup.NPCEconomy.changeStock(target,origin.sector,-50);
        atDay(4);
        return withTraits(()=>{
            const kind=S.materialKind(origin,pair);
            assert.equal(kind,'rationShare');
            return S.materialSocialEvent(origin,4,pair,kind);
        },{compassion:75,opportunism:20});
    };
    test('an existing food incident shares its ledger thread with a real social act',()=>{
        const ctx=fresh('thread');const {S,origin,incident,actor,target}=ctx;
        const rec=aid(ctx);
        assert(rec&&rec.threadId===incident.id);
        assert.equal(rec.truth.originId,incident.id);
        assert.equal(rec.actorIds.join(','),[actor.id,target.id].join(','));
        assert(!setup.EventLedger.knows(rec.id,'player'));
        assert(!setup.WorldState.has('scarcitySocial037'));
    });
    test('real reserve transfer is balanced and changes only the two residents',()=>{
        const ctx=fresh('transfer');const {actor,target,S,origin}=ctx;
        const donor=setup.NPCEconomy,kind=origin.sector;
        donor.changeStock(actor,kind,10);donor.changeStock(target,kind,-50);
        const beforeA=donor.stock(actor,kind),beforeB=donor.stock(target,kind);
        const walletA=donor.profile(actor).wallet,walletB=donor.profile(target).wallet;
        const rec=aid(ctx);assert(rec);
        assert.equal(donor.stock(actor,kind),beforeA-1);
        assert.equal(donor.stock(target,kind),beforeB+1);
        assert.equal(donor.profile(actor).wallet,walletA);
        assert.equal(donor.profile(target).wallet,walletB);
        assert(setup.NPC.getLink(target,actor.id).trust>0);
        assert(!S.materialSocialEvent(origin,4,ctx.pair,'rationShare'));
    });
    test('no previously unrelated pair is drafted into a crisis story',()=>{
        const ctx=fresh('not-strangers');const {S,origin,residents}=ctx;
        const stranger=residents.find(p=>p.id!==ctx.actor.id&&p.id!==ctx.target.id
            &&!(ctx.actor.socialLinks||[]).some(l=>l.targetId===p.id));
        if(stranger){
            atDay(4);
            assert.equal(S.materialSocialEvent(origin,4,{actor:ctx.actor,target:stranger,link:{}},'stoodBy'),null);
        }
    });
    test('a sale has an actual ration and a capped two-token exchange',()=>{
        const ctx=fresh('exploit');const {S,origin,actor,target,pair,link}=ctx,N=setup.NPCEconomy;
        N.changeStock(actor,origin.sector,20);N.changeStock(target,origin.sector,-50);
        N.profile(target).wallet=10;N.profile(actor).wallet=3;
        link.trust=0;
        const walletA=N.profile(actor).wallet,walletB=N.profile(target).wallet;
        const beforeA=N.stock(actor,origin.sector),beforeB=N.stock(target,origin.sector);
        atDay(4);
        const kind=withTraits(()=>S.materialKind(origin,pair),{opportunism:92,compassion:18});
        assert.equal(kind,'priceGouge');
        // The sampled patient is intentionally no longer the first resident.
        // Keep the same deterministic disposition during classification AND
        // action, rather than relying on the old first person's personality.
        assert(withTraits(()=>S.materialSocialEvent(origin,4,pair,kind),{opportunism:92,compassion:18}));
        assert.equal(N.profile(actor).wallet,walletA+2);
        assert.equal(N.profile(target).wallet,walletB-2);
        assert.equal(N.stock(actor,origin.sector),beforeA-1);
        assert.equal(N.stock(target,origin.sector),beforeB+1);
    });
    test('an unproved accusation does not rewrite the real material cause',()=>{
        const ctx=fresh('false-blame');const {S,origin,actor,target,pair,link}=ctx;
        link.trust=-16;link.resentment=25;atDay(4);
        const kind=withTraits(()=>S.materialKind(origin,pair),{opportunism:5,compassion:18});
        assert.equal(kind,'unprovedBlame');
        const r=S.materialSocialEvent(origin,4,pair,kind);assert(r);
        assert.equal(r.truth.kind,'unprovedBlame');
        assert.equal(setup.EventLedger.findRecord(origin.incident.id).truth.cause,'poorStorage');
        assert(!r.truth.culpritId);
        assert(!setup.EventLedger.knows(r.id,'player'));
        assert(S.materialPersonalAccount(actor));
        assert(S.materialPersonalAccount(target));
    });
    test('a prepared or misattributed account cannot reveal facts or names',()=>{
        const ctx=fresh('speech');const {S,actor,target}=ctx;
        const r=aid(ctx);assert(r);
        const response=S.act(actor,`social021:scarcityTalk:${r.id}`);
        assert(response._material037);
        assert(!setup.EventLedger.knows(r.id,'player'));
        assert(!S.observeDisplayed(response,'wrong text',actor));
        assert(!S.observeDisplayed(response,response.text,target));
        assert(!setup.EventLedger.knows(r.id,'player'));
        assert(S.observeDisplayed(response,response.text,actor));
        assert(S.firsthand(r,actor.id));
        assert(!S.observeDisplayed(response,response.text,actor));
        assert.equal(S.materialPersonalAccount(actor),null);
    });
    test('the other participant still has their own independent testimony',()=>{
        const ctx=fresh('other-speaker');const {S,actor,target}=ctx,r=aid(ctx);
        const a=S.act(actor,`social021:scarcityTalk:${r.id}`);
        assert(S.observeDisplayed(a,a.text,actor));
        const b=S.act(target,`social021:scarcityTalk:${r.id}`);
        assert(b&&b._material037&&b.text!==a.text);
        assert(S.observeDisplayed(b,b.text,target));
        assert(S.firsthand(r,target.id));
    });
    test('two firsthand accounts retain independent receipts and never repeat',()=>{
        const ctx=fresh('independent-receipts');const {S,actor,target}=ctx,r=aid(ctx);
        const one=S.act(actor,`social021:scarcityTalk:${r.id}`);
        assert(S.observeDisplayed(one,one.text,actor));
        assert(S.materialWasHeard(r,actor.id));
        const two=S.act(target,`social021:scarcityTalk:${r.id}`);
        assert(S.observeDisplayed(two,two.text,target));
        assert(S.materialWasHeard(r,target.id));
        assert.equal(S.materialPersonalAccount(actor),null);
        assert.equal(S.materialPersonalAccount(target),null);
        assert(!S.act(actor,`social021:scarcityTalk:${r.id}`)._material037);
    });
    test('cannot discuss an unvisited incident from a different district',()=>{
        const ctx=fresh('local-only');const {S,actor}=ctx,r=aid(ctx);
        const elsewhere=ctx.origin.incident.locationId===10?9:10;
        setup.WorldState.setLocationId(elsewhere);
        assert.equal(S.materialPersonalAccount(actor),null);
        assert(!S.act(actor,`social021:scarcityTalk:${r.id}`)._material037);
        assert(!setup.EventLedger.knows(r.id,'player'));
    });
    test('social stories can concern a genuine young resident',()=>{
        const ctx=fresh('all-ages');const {S,origin,actor,incident}=ctx;
        const minor=ctx.residents.find(p=>p.age<18&&p.id!==actor.id);
        assert(minor);
        const link=setup.NPC.ensureLink(actor,minor.id);
        if(!link.roles.includes('neighbour'))link.roles.push('neighbour');
        link.trust=20;link.resentment=0;
        setup.NPCEconomy.changeStock(actor,'food',10);
        setup.NPCEconomy.changeStock(minor,'food',-50);
        atDay(4);
        const pair={actor,target:minor,link};
        const r=withTraits(()=>{const kind=S.materialKind(origin,pair);
            assert.equal(kind,'rationShare');
            return S.materialSocialEvent(origin,4,pair,kind);
        },{compassion:78,opportunism:5});
        assert(r&&r.actorIds.includes(minor.id));
        assert(!setup.EventLedger.knows(r.id,'player'));
        assert.equal(r.threadId,incident.id);
    });
    test('an aftermath can evolve without producing another material crisis',()=>{
        const ctx=fresh('sequel');const {S,actor,target,origin,pair}=ctx;
        const r=aid(ctx);assert(r);
        atDay(9);
        const sequel=S.materialSocialEvent(origin,9,pair,'renewedThanks','aftermath');
        assert(sequel&&sequel.threadId===r.threadId);
        assert.equal(sequel.truth.phase,'aftermath');
        assert.equal(sequel.truth.originId,origin.incident.id);
        assert(!S.materialSocialEvent(origin,9,pair,'renewedThanks','aftermath'));
        assert(!setup.EventLedger.knows(sequel.id,'player'));
    });
    test('counsel never appears before an actual spoken complaint',()=>{
        const ctx=fresh('counsel-private');const {S,origin,actor,pair,link}=ctx;
        link.trust=-20;link.resentment=23;atDay(4);
        const r=S.materialSocialEvent(origin,4,pair,'unprovedBlame');assert(r);
        assert.equal(S.materialCounselCase(actor),null);
        const heard=S.act(actor,`social021:scarcityTalk:${r.id}`);
        assert(S.observeDisplayed(heard,heard.text,actor));
        assert.equal(S.materialCounselCase(actor)?.id,r.id);
    });
    test('conversation advice cannot modify social links on preview or cancellation',()=>{
        const ctx=fresh('counsel-render');const {S,origin,actor,target,pair,link}=ctx;
        link.trust=-20;link.resentment=23;atDay(4);
        const r=S.materialSocialEvent(origin,4,pair,'unprovedBlame');assert(r);
        const heard=S.act(actor,`social021:scarcityTalk:${r.id}`);
        assert(S.observeDisplayed(heard,heard.text,actor));
        const before=setup.NPC.getLink(actor,target.id).resentment;
        const otherBefore=setup.NPC.getLink(target,actor.id).resentment;
        const old=S.materialRoll;S.materialRoll=()=>0;
        try{
            const res=S.act(actor,`social021:scarcityCounsel:${r.id}`);
            assert(res._material037.success);
            assert.equal(setup.NPC.getLink(actor,target.id).resentment,before);
            assert(!S.observeDisplayed(res,'cancelled',actor));
            assert(!S.observeDisplayed(res,res.text,target));
            assert.equal(setup.NPC.getLink(actor,target.id).resentment,before);
            assert(S.observeDisplayed(res,res.text,actor));
            assert(setup.EventLedger.has(`${r.id}:counsel:${actor.id}`));
            assert(setup.NPC.getLink(actor,target.id).resentment<before);
            assert.equal(setup.NPC.getLink(target,actor.id).resentment,otherBefore);
            assert(!S.observeDisplayed(res,res.text,actor));
        }finally{S.materialRoll=old;}
    });
    test('an unsympathetic listener can refuse advice without fabricated harmony',()=>{
        const ctx=fresh('counsel-no');const {S,origin,actor,target,pair,link}=ctx;
        link.trust=-20;link.resentment=23;atDay(4);
        const r=S.materialSocialEvent(origin,4,pair,'unprovedBlame');assert(r);
        const heard=S.act(actor,`social021:scarcityTalk:${r.id}`);
        assert(S.observeDisplayed(heard,heard.text,actor));
        const before=setup.NPC.getLink(actor,target.id).resentment;
        const old=S.materialRoll;S.materialRoll=()=>0.99;
        try{
            const res=S.act(actor,`social021:scarcityCounsel:${r.id}`);
            assert.equal(res._material037.success,false);
            assert(S.observeDisplayed(res,res.text,actor));
            assert.equal(setup.NPC.getLink(actor,target.id).resentment,before);
        }finally{S.materialRoll=old;}
    });
    test('water incidents follow the same architecture as food for adult pairs',()=>{
        const ctx=fresh('water-crossing','water');const {S,origin,incident}=ctx;
        const r=aid(ctx);assert(r);
        assert.equal(r.truth.sector,'water');
        assert.equal(r.threadId,incident.id);
        assert.equal(setup.EventLedger.findRecord(incident.id).truth.cause,'filterMeshBlocked');
        assert(!setup.EventLedger.knows(r.id,'player'));
    });
    test('an autonomous scarcity day can create one linked act with no forced hearing',()=>{
        const ctx=fresh('natural-day');const {S,origin,actor,target,pair}=ctx;
        setup.NPCEconomy.changeStock(actor,origin.sector,10);
        setup.NPCEconomy.changeStock(target,origin.sector,-50);
        atDay(4);
        const oldRoll=S.materialRoll,oldPairs=S.materialLocalPairs,oldDimension=setup.NPCBehaviour.dimension;
        S.materialRoll=()=>0;S.materialLocalPairs=o=>o.incident.id===origin.incident.id?[pair]:oldPairs(o);
        setup.NPCBehaviour.dimension=(_p,k)=>k==='compassion'?75:k==='opportunism'?15:50;
        try{
            assert(S.advanceMaterialSocial(4)>=1);
            assert(S.materialSocialRecord(origin.incident.id));
            assert.equal(S.advanceMaterialSocial(4),0);
            assert(!setup.EventLedger.knows(S.materialSocialRecord(origin.incident.id).id,'player'));
        }finally{S.materialRoll=oldRoll;S.materialLocalPairs=oldPairs;setup.NPCBehaviour.dimension=oldDimension;}
    });
}
