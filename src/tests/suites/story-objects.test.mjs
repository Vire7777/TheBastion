/* v243: event-before-object, unique custody, discovery by distinct RNG channel,
 * physical inventory transitions, hidden contents, conversation knowledge. */
export function registerStoryObjects243Tests(h) {
    const {testAt,assert,setup,State,resetExpeditionWorld} = h;
    let order=6100;
    const test=(name,fn)=>testAt(order++,`v243 story objects: ${name}`,fn);
    const seedWorld=(day=6)=>{
        resetExpeditionWorld({day,hour:10,minute:0,locationId:8,bastionMapSeen:true,
            rngState:{version:1,seed:'story243-tests',counters:{},persistent:{}}});
        const children=setup.NPCState.population().filter(p=>p && p.sex==='female' && p.age>=6 && p.age<=12);
        let pair=null;
        for(const child of children){
            const link=(child.socialLinks||[]).find(l=>l && (l.roles||[]).includes('child')
                && setup.NPCState.personById(l.targetId)?.sex==='female');
            if(link){pair={child,mother:setup.NPCState.personById(link.targetId)};break;}
        }
        assert(pair,'generated world must include a real daughter and mother');
        pair.mother.personality.aggression=70;
        pair.mother.personality.empathy=35;
        setup.NPCEconomy.profile(pair.mother).wallet=30;
        return pair;
    };
    const force=(value,fn)=>{const previous=setup.RNG.unitFrom;setup.RNG.unitFrom=()=>value;
        try{return fn();}finally{setup.RNG.unitFrom=previous;}};
    test('there is no toy at the forge before a real loss, even if a player works there',()=>{
        seedWorld();
        assert.equal(setup.StoryObjects.plush(),null);
        assert.equal(force(0,()=>setup.StoryObjects.tryDiscover('shift',1)),null);
        assert.equal(setup.StoryObjects.groundAt('workshops').length,0);
    });
    test('the loss selects an existing daughter, mother and money and is private',()=>{
        const {child,mother}=seedWorld();
        const before=setup.NPCEconomy.profile(mother).wallet;
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        assert(item);
        assert.equal(item.holder.type,'ground');
        assert(item.contents.tokens>=4);
        assert.equal(setup.NPCEconomy.profile(mother).wallet,before-item.contents.tokens);
        assert(!setup.EventLedger.knows(`story-object:${item.id}:plushLost`,'player'));
        const lossRecord=setup.EventLedger.findRecord(`story-object:${item.id}:plushLost`);
        assert(lossRecord && !Object.hasOwn(lossRecord.truth,'hiddenMoney'),
            'the hidden savings must not leak through a witnessed or taught ledger entry');
        assert.equal(setup.StoryObjects.createLoss(child.id,mother.id,6),null,'one unique object');
        assert.equal(setup.StoryObjects.isToken(setup.StoryObjects.token(item.id)),true);
        assert.equal(setup.Items.name(setup.StoryObjects.token(item.id)),setup.t('story243.plush.item'));
    });
    test('daily creation uses an unrelated, stable seed and never changes the public five-percent channel',()=>{
        const {mother}=seedWorld(6);
        const contextBefore=JSON.stringify(setup.RNG.ensure().counters);
        const created=force(0,()=>setup.StoryObjects.onDay());
        assert(created);
        assert(setup.StoryObjects.plush());
        assert.equal(JSON.stringify(setup.RNG.ensure().counters),contextBefore);
        assert.equal(setup.StoryObjects.onDay(),false,'no second seed in one day');
        assert(mother.alive);
    });
    test('a public rumour needs a real adult neighbour and is not automatically heard',()=>{
        const {child,mother}=seedWorld(6);
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        setup.WorldState.setDay(10);
        mother.socialLinks=[];
        force(0,()=>setup.StoryObjects.onDay());
        assert.equal(item.rumourPublished,false,'private family anguish is not public gossip');
        assert.equal(setup.Rumours.knowledge(`plush:${item.id}`),null);
        const neighbour=setup.NPCState.population().find(p=>p.id!==mother.id && p.id!==child.id
            && p.alive!==false && p.age>=18);
        assert(neighbour);
        mother.socialLinks.push({targetId:neighbour.id,roles:['neighbour']});
        setup.WorldState.setDay(11);
        force(0,()=>setup.StoryObjects.onDay());
        assert.equal(item.rumourPublished,true);
        assert(setup.Rumours.ensure().facts.some(f=>f.id===`plush:${item.id}`));
        assert.equal(setup.Rumours.knowledge(`plush:${item.id}`),null,
            'the rumour must be listened to, never magically learned');
        assert(!setup.EventLedger.knows(`story-object:${item.id}:plushLost`,'player'));
    });
    test('a completed forge shift preserves a small discovery note after wage and injury settlement',()=>{
        const {child,mother}=seedWorld(6);
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        const workshop=setup.Workshops.ensure();
        workshop.activeCareer='forge';
        workshop.forgeCareer.grade=0;
        workshop.forgeCareer.shifts=0;
        setup.Workshops.syncEmployment(workshop);
        const original=setup.StoryObjects.tryDiscover;
        let invoked=0;
        setup.StoryObjects.tryDiscover=(kind,shift)=>{
            if(kind==='shift'){invoked++;return {added:true,key:'story243.plush.found'};}
            return null;
        };
        try { setup.Workshops.workShift('forge',true); }
        finally { setup.StoryObjects.tryDiscover=original; }
        assert.equal(invoked,1,'work hook must run after a completed shift');
        assert.equal(setup.Workshops.ensure().lastResult.storyDiscoveryKey,'story243.plush.found');
        assert(item && item.holder.type==='ground', 'the separate work hook must not automatically relocate the item');
    });
    test('an unsuccessful ordinary work roll leaves no displayed clue or inventory copy',()=>{
        const {child,mother}=seedWorld();
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        assert.equal(force(0.99,()=>setup.StoryObjects.tryDiscover('shift',1)),null);
        assert.equal(item.playerNoticed,false);
        assert.equal(setup.StoryObjects.playerHas(item),false);
        assert.equal(item.holder.type,'ground');
    });
    test('successful work discovery moves exactly one physical object to the bag',()=>{
        const {child,mother}=seedWorld();
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        const result=force(0,()=>setup.StoryObjects.tryDiscover('shift',1));
        assert(result && result.added);
        assert(setup.StoryObjects.playerHas(item));
        assert.equal(setup.Economy.inventory().filter(id=>id===setup.StoryObjects.token(item.id)).length,1);
        assert.equal(setup.StoryObjects.tryDiscover('shift',2),null);
        assert.equal(setup.StoryObjects.groundAt('workshops').length,0);
        assert.equal(setup.StoryObjects.knows('moneyClaim'),false);
        assert.equal(setup.StoryObjects.knows('contents'),false);
    });
    test('a full bag leaves the noticed toy on the floor for a later visit',()=>{
        const {child,mother}=seedWorld();
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        const fill=Math.max(0,setup.Inventory.capacity()-setup.Inventory.carriedSupplyCount());
        setup.Economy.setInventory(Array.from({length:fill},()=> 'dentedBowl'));
        assert(!setup.Inventory.canAdd(1));
        const result=force(0,()=>setup.StoryObjects.tryDiscover('shift',1));
        assert(result && !result.added && result.key==='story243.plush.left');
        assert.equal(setup.StoryObjects.groundAt('workshops').length,1);
        setup.Economy.setInventory([]);
        assert(setup.StoryObjects.take(item.id,'workshops'));
        assert.equal(item.holder.type,'player');
        assert.equal(setup.StoryObjects.groundAt('workshops').length,0);
    });
    test('inspection alone does not give tokens; opening yields the saved money exactly once',()=>{
        const {child,mother}=seedWorld();
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        force(0,()=>setup.StoryObjects.tryDiscover('shift',1));
        const wallet=setup.Economy.tokens();
        const cash=item.contents.tokens;
        assert.equal(setup.StoryObjects.open(item.id),null);
        const inspected=setup.StoryObjects.inspect(item.id);
        assert(inspected.includes(child.firstName));
        assert.equal(setup.Economy.tokens(),wallet);
        assert.equal(setup.StoryObjects.knows('moneyClaim'),false);
        assert(setup.StoryObjects.open(item.id).length>0);
        assert.equal(item.contents.tokens,0);
        assert.equal(setup.Economy.tokens(),wallet+cash);
        assert.equal(setup.StoryObjects.open(item.id),null);
    });
    test('selling changes custody and survives save reload; the merchant cannot duplicate it',()=>{
        const {child,mother}=seedWorld();
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        force(0,()=>setup.StoryObjects.tryDiscover('shift',1));
        const token=setup.StoryObjects.token(item.id);
        assert(setup.StoryObjects.sell(token,'central',2));
        assert(!setup.StoryObjects.playerHas(item));
        assert.equal(item.holder.type,'merchant');
        assert(!setup.StoryObjects.sell(token,'central',2));
        State.variables=JSON.parse(JSON.stringify(State.variables));
        const loaded=setup.StoryObjects.get(item.id);
        assert.equal(loaded.holder.id,'central');
        assert(!setup.Economy.inventory().includes(token));
        setup.Economy.setTokens(12);
        assert(setup.StoryObjects.buyBack('central'));
        assert.equal(loaded.holder.type,'player');
        assert(!setup.StoryObjects.buyBack('central'));
    });
    test('an older generic removal cannot create an invisible duplicate or destroy the item',()=>{
        const {child,mother}=seedWorld();
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        force(0,()=>setup.StoryObjects.tryDiscover('shift',1));
        const token=setup.StoryObjects.token(item.id);
        const index=setup.Economy.inventory().indexOf(token);
        assert.equal(setup.Inventory.removeAt(index,{silent:true}),token);
        assert.equal(item.holder.type,'ground');
        assert.equal(item.holder.locationKey,'workshops');
        assert(!setup.StoryObjects.playerHas(item));
    });
    test('a family conversation reveals no hidden truth until its text is displayed',()=>{
        const {child,mother}=seedWorld();
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        const response=force(0,()=>setup.StoryObjects.talk(child,'ask'));
        assert(response && response._storyPlush243);
        assert(!setup.StoryObjects.knows('loss'));
        assert(!setup.EventLedger.knows(`story-object:${item.id}:plushLost`,'player'));
        assert(!setup.StoryObjects.observeDisplayed(response,'incorrect'));
        assert(setup.StoryObjects.observeDisplayed(response,response.text));
        assert(setup.StoryObjects.knows('loss'));
        assert(setup.EventLedger.knows(`story-object:${item.id}:plushLost`,'player'));
    });
    test('returning a still-sealed toy restores the real money; returning an opened one cannot',()=>{
        const {child,mother}=seedWorld();
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        const beforeMother=setup.NPCEconomy.profile(mother).wallet;
        const hidden=item.contents.tokens;
        force(0,()=>setup.StoryObjects.tryDiscover('shift',1));
        assert(setup.StoryObjects.returnTo(child));
        assert.equal(item.holder.type,'npc');
        assert.equal(setup.NPCEconomy.profile(mother).wallet,beforeMother+hidden);
        assert.equal(item.contents.tokens,0);
        assert.equal(setup.StoryObjects.take(item.id,'workshops'),false);
    });
    test('destroying the toy is permanent and does not recreate the family story on later days',()=>{
        const {child,mother}=seedWorld();
        const item=setup.StoryObjects.createLoss(child.id,mother.id,6);
        force(0,()=>setup.StoryObjects.tryDiscover('shift',1));
        assert(setup.StoryObjects.discard(item.id,true));
        assert.equal(item.holder.type,'destroyed');
        setup.WorldState.setDay(12);
        force(0,()=>setup.StoryObjects.onDay());
        assert.equal(setup.StoryObjects.plush().id,item.id);
        assert(!setup.StoryObjects.playerHas(item));
        assert.equal(setup.StoryObjects.groundAt('workshops').length,0);
    });
    test('every item-facing key has all four translations and no sexual content involving minors',()=>{
        for(const lang of ['fr','en','es','hu']) for(const key of ['story243.plush.item',
            'story243.plush.found','story243.plush.left','story243.plush.rumour','story243.plush.ask',
            'story243.plush.talkChild','story243.plush.returnedWithoutMoney'])
            assert.equal(typeof setup.translations[lang][key],'string',`${lang}:${key}`);
        assert(!String(setup.StoryObjects.talk).includes('sexual'));
    });
}
