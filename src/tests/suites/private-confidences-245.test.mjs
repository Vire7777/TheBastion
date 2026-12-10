/* v245 regression: private disclosures are anchored in an adult's real
 * situation; choosing, previewing and rendering must not be equivalent. */
export function registerPrivateConfidences245Tests(h) {
    const { testAt, assert, setup, State, resetExpeditionWorld } = h;
    let serial = 6400;
    const test = (name, fn) => testAt(serial++, `v245 private confessions: ${name}`, fn);
    const P = setup.NPCPrivate;
    const force = (v, fn) => {
        const prior = setup.RNG.unitFrom;
        setup.RNG.unitFrom = () => v;
        try { return fn(); } finally { setup.RNG.unitFrom = prior; }
    };
    function start() {
        resetExpeditionWorld({ day: 12, hour: 11, minute: 0, locationId: 10,
            bastionMapSeen: true, rngState: { version: 1, seed: "npc-private245-tests", counters: {}, persistent: {} } });
        const people = setup.NPC.ensurePopulation().filter(p => setup.NPCLife.adult(p));
        const [holder, victim, unrelated] = people;
        assert(holder && victim && unrelated);
        for (const p of [holder, victim, unrelated]) {
            p.state = p.state || {};
            p.state.currentLocation = 10;
            setup.NPCEconomy.profile(p).wallet = 8;
        }
        setup.NPC.beginConversation(victim);
        return {holder, victim, unrelated};
    }
    function pressure(kind="wagePressure") {
        const {holder, victim, unrelated} = start();
        const evt = setup.EventLedger.emit({id:`private245:original:${kind}`,source:"npcAutonomy",
            type:kind, family:"residentRelations",actorIds:[holder.id,victim.id],
            witnessIds:[holder.id,victim.id],knownTo:[],locationId:10,
            truth:{actorId:holder.id,targetId:victim.id,kind}});
        assert(evt);
        setup.PowerLevers.state().pending.push({ id:evt.id, holderId:holder.id,
            victimId:victim.id, kind, leverage:"professional", day:12, resolved:false });
        return {holder, victim, unrelated, evt};
    }
    function debt() {
        const {holder, victim, unrelated} = start();
        const evt = setup.EventLedger.emit({id:"private245:original:loan",source:"npcAutonomy",
            type:"loan",actorIds:[holder.id,victim.id],knownTo:[],
            truth:{actorId:holder.id,targetId:victim.id,amount:11}});
        assert(evt);
        assert(setup.NPCState.setStatus(victim,"indebted",{toId:holder.id,amount:11,eventId:evt.id}));
        return {holder,victim,unrelated,evt};
    }
    function stage(victim,evt,phase="request") {
        return {text:`Text ${phase}`, _npcPrivate245: {personId:victim.id,eventId:evt.id,phase, observed:false}};
    }
    function revealOffer(victim,evt) {
        const result = stage(victim,evt);
        assert(P.observeDisplayed(result,result.text));
        return result;
    }
    test("all four languages include each offer, action, outcome and later reaction",()=>{
        for(const lang of ["fr","en","es","hu"]) for(const key of [
            "request.wary","account.debt","account.wagePressure","account.secretThreat",
            "choice.listen","choice.demandMoney","choice.demandIntimate",
            "result.coerced","result.moneyTaken","result.support",
            "echo.playerExploitedPrivate.hard","echo.playerSupportedPrivate.warm"])
            assert.equal(typeof setup.translations[lang][`npc.private245.${key}`],"string",`${lang}:${key}`);
    });
    test("an unrelated, imaginary or dead/minor person never gets a private plea",()=>{
        const {holder,victim,unrelated,evt}=pressure();
        assert.equal(P.info(unrelated).length,0);
        assert.equal(P.beforeLeave(unrelated,{}),null);
        assert.equal(P.afterTopic(unrelated,"wellbeing",{text:"Hello"}).text,"Hello");
        victim.age=16; victim.isMinor=true;
        assert.equal(P.info(victim).length,0);
        assert.equal(P.beforeLeave(victim,{}),null);
        assert.equal(P.mode(victim,stage(victim,evt)),null);
        victim.age=32; victim.isMinor=false;
        holder.alive=false;
        assert.equal(P.info(victim).length,0);
    });
    test("only an event-backed unpaid real debt generates a plea",()=>{
        const {victim,holder,evt}=debt();
        assert.equal(P.info(victim)[0].kind,"debt");
        setup.EventLedger.findRecord(evt.id).truth.amount = 13;
        setup.NPCState.setStatus(victim,"indebted",{toId:holder.id,amount:7,eventId:"unknown"});
        assert.equal(P.info(victim).length,0);
    });
    test("preview is silent; only rendered request marks the offer",()=>{
        const {victim,evt}=pressure();
        const request=force(0,()=>P.beforeLeave(victim,{}));
        assert(request && request._npcPrivate245.phase==="request");
        assert(!P.offered(victim,evt.id));
        assert(!setup.EventLedger.knows(evt.id,"player"));
        assert(!P.observeDisplayed(request,"some other text"));
        assert(!P.offered(victim,evt.id));
        assert(P.observeDisplayed(request,request.text));
        assert(P.offered(victim,evt.id));
        assert(!setup.EventLedger.knows(evt.id,"player"),"the plea alone is not a disclosed accusation");
        assert(!P.observeDisplayed(request,request.text));
        assert.equal(force(0,()=>P.beforeLeave(victim,{})),null,"no repeated solicitation today");
    });
    test("the player may hear a confidence on asking how life is going",()=>{
        const {victim}=debt();
        const result=force(0,()=>P.afterTopic(victim,"bastion",{text:"Ordinary answer"}));
        assert(result._npcPrivate245 && result.text && !result.text.includes("Ordinary answer"),
            "an urgent real plea replaces a generic topic response rather than duplicating it");
        assert.equal(force(0,()=>P.afterTopic(victim,"name",{text:"Name answer"})).text,"Name answer");
    });
    test("an active persuasion follow-up is not overwritten by a new private plea",()=>{
        const {victim}=debt();
        const pending={text:"Persuasion needed",followUp:{topic:"work"}};
        assert.equal(force(0,()=>P.afterTopic(victim,"bastion",pending)),pending);
        assert(!P.state().decisions[`${victim.id}:unknown`]);
    });
    test("a reluctant resident can speak with low trust when desperate",()=>{
        const {victim,evt}=debt();
        victim.playerRelation=victim.playerRelation||{};
        victim.playerRelation.trust=-70;
        setup.NPCEconomy.profile(victim).wallet=0;
        const possible=force(0,()=>P.beforeLeave(victim,{}));
        assert(possible && possible._npcPrivate245.eventId===evt.id);
    });
    test("listening teaches only when the account is rendered",()=>{
        const {victim,holder,evt}=pressure("secretThreat");
        revealOffer(victim,evt);
        const result=P.resolveAction(victim,`private245:listen:${evt.id}`,{conversationResult:stage(victim,evt)});
        assert(result._npcPrivate245.phase==="account");
        assert(!setup.EventLedger.knows(evt.id,"player"));
        assert(!P.observeDisplayed(result,"wrong text"));
        assert(P.observeDisplayed(result,result.text));
        assert(setup.EventLedger.knows(evt.id,"player"));
        assert.equal(setup.EventLedger.findRecord(evt.id).perceptions.player.evidenceKind,"testimony");
        assert(!P.state().decisions[`${victim.id}:${evt.id}`]);
        assert(holder.id!==victim.id);
    });
    test("the Council case only becomes addressable after a named firsthand disclosure",()=>{
        const {victim,evt}=pressure("wagePressure");
        revealOffer(victim,evt);
        const opened=P.resolveAction(victim,`private245:listen:${evt.id}`,
            {conversationResult:stage(victim,evt)});
        P.observeDisplayed(opened,opened.text);
        assert(!setup.NarrativeOpportunities.caseFor(evt.id),"the unnamed statement is insufficient");
        const named=P.resolveAction(victim,`private245:askWho:${evt.id}`,
            {conversationResult:stage(victim,evt,"account")});
        assert(!setup.NarrativeOpportunities.caseFor(evt.id),"the staged name must remain private");
        P.observeDisplayed(named,named.text);
        const caseFile=setup.NarrativeOpportunities.caseFor(evt.id);
        assert(caseFile && caseFile.kind==="wagePressure");
        assert.equal(caseFile.level,2);
        assert(caseFile.victimCorroborated);
        assert(setup.NarrativeOpportunities.available(caseFile).includes("report"));
        assert(!setup.Rumours.knowledge(`social:${evt.id}`),"firsthand testimony is not a public rumour");
    });
    test("the other participant's name is disclosed only upon rendering the answer",()=>{
        const {victim,holder,evt}=pressure();
        revealOffer(victim,evt);
        const reveal=P.resolveAction(victim,`private245:askWho:${evt.id}`,
            {conversationResult:stage(victim,evt,"account")});
        assert(reveal && reveal._npcPrivate245.phase==="detail");
        assert(!setup.EventLedger.knows(evt.id,"player"));
        assert(P.observeDisplayed(reveal,reveal.text));
        assert(setup.EventLedger.knows(evt.id,"player"));
        assert(holder.id!==victim.id);
    });
    test("help transfers actual tokens once and leaves a single remembered choice",()=>{
        const {victim,evt,holder}=debt();
        setup.Economy.setTokens(10);
        revealOffer(victim,evt);
        const initial=setup.NPCEconomy.profile(victim).wallet;
        const tokens=setup.Economy.tokens();
        const answer=P.resolveAction(victim,`private245:help:${evt.id}`,{conversationResult:stage(victim,evt,"account")});
        assert(answer.text && answer.endConversation);
        assert.equal(setup.NPCEconomy.profile(victim).wallet-initial,3);
        assert.equal(tokens-setup.Economy.tokens(),3);
        assert(P.state().decisions[`${victim.id}:${evt.id}`].action==="help");
        assert(setup.EventLedger.findRecord(`npc-private245:${victim.id}:${evt.id}`));
        const repeated=P.resolveAction(victim,`private245:help:${evt.id}`,{conversationResult:stage(victim,evt,"account")});
        assert(repeated && repeated.text);
        assert.equal(setup.NPCEconomy.profile(victim).wallet-initial,3);
        assert(!setup.EventLedger.knows(evt.id,"player"),"the holder's truth is not automatically known from helping");
        assert(holder.alive);
    });
    test("economic intimidation moves only real tokens and cannot be clicked twice",()=>{
        const {victim,evt}=pressure();
        revealOffer(victim,evt);
        const before=setup.NPCEconomy.profile(victim).wallet;
        const player=setup.Economy.tokens();
        const args={conversationResult:stage(victim,evt,"account")};
        const answer=force(0,()=>P.resolveAction(victim,`private245:demandMoney:${evt.id}`,args));
        assert(answer.text);
        assert.equal(setup.NPCEconomy.profile(victim).wallet,before-2);
        assert.equal(setup.Economy.tokens(),player+2);
        P.resolveAction(victim,`private245:demandMoney:${evt.id}`,args);
        assert.equal(setup.Economy.tokens(),player+2);
    });
    test("the intimacy blackmail route checks adulthood again at execution and has no sex scene",()=>{
        const {victim,evt}=pressure();
        revealOffer(victim,evt);
        const args={conversationResult:stage(victim,evt,"account")};
        victim.age=17; victim.isMinor=true;
        assert(!P.canDecide(victim,args.conversationResult._npcPrivate245,"demandIntimate",evt.id));
        assert(!P.mode(victim,args.conversationResult));
        P.resolveAction(victim,`private245:demandIntimate:${evt.id}`,args);
        assert(!P.state().decisions[`${victim.id}:${evt.id}`]);
        victim.age=28; victim.isMinor=false;
        const result=force(0,()=>P.resolveAction(victim,`private245:demandIntimate:${evt.id}`,args));
        assert(result && result.endConversation);
        assert(P.state().decisions[`${victim.id}:${evt.id}`]);
        assert(!result.launchIntimacy && !result.launchFight);
        assert(!setup.EventLedger.knows(evt.id,"player"));
    });
    test("the holder never learns a confidential intervention by omniscience",()=>{
        const {victim,holder,evt}=pressure();
        revealOffer(victim,evt);
        P.resolveAction(victim,`private245:support:${evt.id}`,{conversationResult:stage(victim,evt,"account")});
        const record=setup.EventLedger.findRecord(`npc-private245:${victim.id}:${evt.id}`);
        assert(record && record.source==="npcPrivate245");
        assert(!setup.EventLedger.knows(record.id,`npc:${holder.id}`));
        assert(!setup.EventLedger.knows(evt.id,"player"));
    });
    test("remembered support resurfaces only if the player actually sees the reaction",()=>{
        const {victim,evt}=debt();
        revealOffer(victim,evt);
        P.resolveAction(victim,`private245:support:${evt.id}`,{conversationResult:stage(victim,evt,"account")});
        setup.WorldState.setClock(14,9,0);
        const line=force(0,()=>P.decorate(victim,{text:"Ordinary"},{continuing:false}));
        assert(line && line._npcPrivate245Reaction);
        const key=`${victim.id}:${line._npcPrivate245Reaction.memoryId}`;
        assert(!P.state().reactions[key]);
        assert(!P.observeReaction(line,"different"));
        assert(!P.state().reactions[key]);
        assert(P.observeReaction(line,line.text));
        assert.equal(P.state().reactions[key],14);
        assert(!force(0,()=>P.decorate(victim,{text:"Ordinary"},{continuing:false})));
    });
    test("a persisted save preserves the private choice and refuses further payment",()=>{
        const {victim,evt}=debt();
        setup.Economy.setTokens(12);
        revealOffer(victim,evt);
        P.resolveAction(victim,`private245:help:${evt.id}`,{conversationResult:stage(victim,evt,"account")});
        const money=setup.Economy.tokens();
        const blob=JSON.parse(JSON.stringify(State.variables));
        State.variables=blob;
        const loaded=setup.NPCState.personById(victim.id);
        P.resolveAction(loaded,`private245:help:${evt.id}`,{conversationResult:stage(loaded,evt,"account")});
        assert.equal(setup.Economy.tokens(),money);
    });
    test("the public five-percent roll and existing daily social engine are unchanged",()=>{
        assert.equal(setup.ContextEvents.TRIGGER_CHANCE,5);
        assert(!String(P.beforeLeave).includes("context-event-trigger"));
        assert(!String(P.afterTopic).includes("context-event-trigger"));
        assert.equal(setup.NPCAutonomy.MAX_PER_DAY,3);
    });
}
