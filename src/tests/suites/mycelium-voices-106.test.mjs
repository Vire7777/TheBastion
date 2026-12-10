/* v106: what the player hears must be a genuine, correctly scoped event. */
export function registerMyceliumVoices106Tests(h) {
    const {testAt, assert, setup, State, resetExpeditionWorld} = h;
    let index = 0;
    const test = (label, run) => testAt(41200 + (++index), `v106 visible consequences: ${label}`, run);
    const start = salt => resetExpeditionWorld({
        day: 21, hour: 13, minute: 0, locationId: 10, money: 75,
        bastionMapSeen: true, bastionStatus: "resident", employment: "none",
        rngState: {version: 1, seed: `v106:${salt}`, counters: {}, persistent: {}}
    });
    const adults = () => setup.Drugs.ensureNPCProfiles().filter(p => setup.Utils.isAdult(p) && p.drugProfile?.eligible);
    const chosen = () => {
        const p = adults().find(p => !["medic", "pharmacist", "orderly", "preacher", "artist", "scout"].includes(p.occupation));
        assert(p);
        p.playerRelation = { trust: 35, familiarity: 8, affinity: 1, respect: 1, fear: 0 };
        return p;
    };
    const post = (person, result) => setup.ConversationProviders.observeRendered(person, result, result.text);

    test("the first actually consumed dose is a private, hearable event", () => {
        start("use");
        const person = chosen();
        const p = person.drugProfile;
        p.use = "dependent";
        assert(setup.Drugs.receiveNPCDose(person, {quality: "street", sellerId: "private-seller"}, "npcMarket"));
        const day = setup.WorldState.currentDay();
        assert(setup.Drugs.consumeNPCDose(person, day));
        const id = `mycelium106:${person.id}:firstUse:${day}`;
        assert(setup.EventLedger.findRecord(id));
        assert(!setup.EventLedger.knows(id,"player"));
        const candidate = setup.DrugSocialVoices.candidate(person);
        assert.equal(candidate?.kind, "firstUse");
        const speech = setup.DrugSocialVoices.pack(person, candidate);
        assert(speech.text.includes(setup.t("mycelium106.voice.firstUse")));
        assert(!setup.EventLedger.knows(id,"player"),"preview must not publish");
        post(person,speech);
        assert(setup.EventLedger.knows(id,"player"),"DOM display publishes personal testimony");
        const account = setup.EventLedger.findRecord(id).perceptions.player;
        assert(account && account.key === "mycelium106.voice.firstUse");
        assert(!JSON.stringify(account).includes("private-seller"));
        assert.equal(setup.DrugSocialVoices.candidate(person),null,"one account, not repeated every visit");
    });
    test("preview, hidden response or another speaker never teaches a private fact", () => {
        start("private");
        const person = chosen(), other = adults().find(p=>p.id!==person.id);
        assert(other);
        const day = setup.WorldState.currentDay();
        const event=setup.EventLedger.emit({id:`mycelium105:${person.id}:withdrawal:${day}`,
            source:"mycelium105", type:"withdrawal", family:"drugHealth",
            actorIds:[person.id],knownTo:[`npc:${person.id}`],
            truth:{sourceNetwork:"secret-circuit",sellerId:"hidden-person"}});
        const item=setup.DrugSocialVoices.candidate(person);
        assert.equal(item?.record.id,event.id);
        const result=setup.DrugSocialVoices.pack(person,item);
        assert.equal(setup.DrugSocialVoices.observeDisplayed(result,"",person),false);
        assert.equal(setup.DrugSocialVoices.observeDisplayed(result,result.text,other),false);
        assert(!setup.EventLedger.knows(event.id,"player"));
        assert.equal(setup.DrugSocialVoices.observeDisplayed(result,result.text,person),true);
        assert(!JSON.stringify(event.perceptions.player).includes("hidden-person"));
        assert(!JSON.stringify(event.perceptions.player).includes("secret-circuit"));
        assert.equal(setup.DrugSocialVoices.observeDisplayed(result,result.text,person),false);
    });
    test("an adult household witness can speak without naming the sufferer", () => {
        start("household");
        const victim=chosen();
        const witness=adults().find(p=>p.id!==victim.id);
        assert(witness);
        witness.playerRelation={trust:20,familiarity:5};
        const day=setup.WorldState.currentDay();
        const record=setup.EventLedger.emit({
            id:`mycelium105:${victim.id}:household:${day}`,source:"mycelium105",
            family:"familyHealth",type:"visibleDistress",actorIds:[victim.id],
            witnessIds:[witness.id],knownTo:[`npc:${victim.id}`,`npc:${witness.id}`],
            truth:{personId:victim.id,witnessId:witness.id,origin:"unknown"}
        });
        witness.drugProfile.lastWitnessedPersonId=victim.id;
        witness.drugProfile.lastWitnessedStrainDay=day;
        const item=setup.DrugSocialVoices.candidate(witness);
        assert.equal(item?.kind,"household");
        assert.equal(item?.record.id,record.id);
        const result=setup.DrugSocialVoices.pack(witness,item);
        assert(!result.text.includes(victim.firstName));
        post(witness,result);
        assert(setup.EventLedger.knows(record.id,"player"));
        assert(!JSON.stringify(record.perceptions.player).includes(victim.id));
    });
    test("only a physically present, adult professional can witness visible distress", () => {
        start("occupation");
        const population=adults();
        const victim=chosen();
        const professional=population.find(p=>p.id!==victim.id && ["medic","pharmacist","orderly"].includes(p.occupation));
        assert(professional);
        population.forEach(p=>{
            p.state.currentLocation=7;
            p.state.currentVenue=null;
        });
        victim.state.currentLocation=10;
        professional.state.currentLocation=10;
        professional.playerRelation={trust:0,familiarity:0};
        const observed=setup.DrugSocialVoices.observeProfession(victim,setup.WorldState.currentDay());
        assert(observed);
        assert(observed.witnessIds.includes(professional.id));
        assert.equal(setup.DrugSocialVoices.candidate(professional)?.kind,"caregiver");
        assert(!setup.EventLedger.knows(observed.id,"player"));
        const reply=setup.DrugSocialVoices.ask(professional,"mycelium106:ask");
        assert(reply.text.includes(setup.t("mycelium106.voice.caregiver")));
        post(professional,reply);
        assert(setup.EventLedger.knows(observed.id,"player"));
        assert(!JSON.stringify(observed.perceptions.player).includes(victim.id));
        assert.equal(setup.DrugSocialVoices.observeProfession(victim,setup.WorldState.currentDay()),null,
            "do not invent daily repeated professional witnesses");
    });
    test("Inventive creates one actual supportive change and a later voiced memory", () => {
        start("help");
        const person=chosen();
        const day=setup.WorldState.currentDay();
        const record=setup.EventLedger.emit({id:`mycelium105:${person.id}:withdrawal:${day}`,
            source:"mycelium105",family:"drugHealth",type:"withdrawal",
            actorIds:[person.id],knownTo:[`npc:${person.id}`]});
        const first=setup.DrugSocialVoices.pack(person,setup.DrugSocialVoices.candidate(person));
        post(person,first);
        assert(setup.EventLedger.knows(record.id,"player"));
        const character=setup.CharacterCreation.ensureCharacter();
        character.traits.push("inventive");
        const oldTrust=person.playerRelation.trust,oldRespect=person.playerRelation.respect;
        const available=setup.ConversationProviders.actionGroups(person);
        assert(available.some(group=>group.actions.some(action=>action.id==="mycelium106:support:inventive")));
        const reply=setup.ConversationProviders.resolveAction(person,"mycelium106:support:inventive");
        assert(reply.handled && reply.result.text.includes(setup.t("mycelium106.support.inventive")));
        assert.equal(person.playerRelation.trust,oldTrust+1);
        assert.equal(person.playerRelation.respect,oldRespect+2);
        setup.ConversationProviders.resolveAction(person,"mycelium106:support:inventive");
        assert.equal(person.playerRelation.trust,oldTrust+1,"cannot farm trust by repeating support");
        setup.WorldState.setDay(day+1);
        assert.equal(setup.DrugSocialVoices.candidate(person)?.kind,"supportPractical");
        assert(setup.DrugSocialVoices.ask(person,"mycelium106:ask").text
            .includes(setup.t("mycelium106.voice.supportPractical")));
    });
    test("Artistic Mind has a different long-term response; without the trait it is blocked", () => {
        start("art");
        const person=chosen(),day=setup.WorldState.currentDay();
        const rec=setup.EventLedger.emit({id:`mycelium105:${person.id}:dependence:${day}`,
            source:"mycelium105",family:"drugHealth",type:"dependence",
            actorIds:[person.id],knownTo:[`npc:${person.id}`]});
        setup.EventLedger.teach(rec.id,"player",{key:"witnessed",sourceId:person.id});
        const noTrait=setup.DrugSocialVoices.ask(person,"mycelium106:support:artisticMind");
        assert.equal(noTrait.text,setup.t("mycelium106.noNews"));
        setup.CharacterCreation.ensureCharacter().traits.push("artisticMind");
        const affinity=person.playerRelation.affinity;
        const yes=setup.DrugSocialVoices.ask(person,"mycelium106:support:artisticMind");
        assert(yes.text.includes(setup.t("mycelium106.support.artistic")));
        assert.equal(person.playerRelation.affinity,affinity+2);
        setup.WorldState.setDay(day+1);
        assert.equal(setup.DrugSocialVoices.candidate(person)?.kind,"supportArtistic");
    });
    test("the dealer's spoken shortage follows a genuinely depleted weekly lot", () => {
        start("dealer-shortage");
        setup.WorldState.setDay(26);
        const seller = adults().find(p => setup.Clandestine.isSupplier(p)
            && !setup.MyceliumWorks.isFence(p));
        assert(seller);
        seller.playerRelation = {trust:25,familiarity:8};
        const id = setup.Clandestine.supplierNetworks(seller)[0];
        setup.Clandestine.discoverNetwork(id,"v106-evidence",seller);
        const oldCount=setup.UnderworldBusinessStreet.consignedCount;
        setup.UnderworldBusinessStreet.consignedCount=()=>0;
        try {
            const lot=setup.Clandestine.supplierShipment(seller,id);
            const amount=lot.remaining;
            assert(amount>0,"test needs a genuinely delivered batch");
            for(let i=0;i<amount;i++) assert(setup.Clandestine.recordSale(seller,id)>0);
            assert.equal(lot.remaining,0);
            const event=setup.EventLedger.findRecord(`mycelium106:${seller.id}:depleted:${id}:${lot.arrivalDay}`);
            assert(event,"physical depletion should record one private consequence");
            assert(!setup.EventLedger.knows(event.id,"player"));
            const selected=setup.DrugSocialVoices.candidate(seller);
            assert.equal(selected?.kind,"dealerShortage");
            const reply=setup.DrugSocialVoices.pack(seller,selected);
            assert(reply.text.includes(setup.t("mycelium106.voice.dealerShortage")));
            assert(!reply.text.includes(id),"the dealer does not name a hidden route");
            post(seller,reply);
            assert(setup.EventLedger.knows(event.id,"player"));
            assert(!JSON.stringify(event.perceptions.player).includes(id));
        } finally {setup.UnderworldBusinessStreet.consignedCount=oldCount;}
    });
    test("all spoken consequence keys are translated in four languages",()=>{
        start("languages");
        const suffixes=["ask","noNews","voice.firstUse","voice.continuedUse","voice.dependence",
            "voice.withdrawal","voice.household","voice.caregiver","voice.preacher","voice.artist",
            "voice.scout","voice.dealerShortage","voice.supportPractical","voice.supportArtistic","help.inventive",
            "help.artisticMind","support.inventive","support.artistic"];
        for(const language of ["en","fr","es","hu"]){
            for(const suffix of suffixes){
                const key=`mycelium106.${suffix}`;
                assert(typeof setup.translations[language][key] === "string",
                    `${language} is missing ${key}`);
            }
        }
    });
    test("the heard receipt and follow-up survive a JSON save roundtrip",()=>{
        start("save");
        const person=chosen();
        setup.EventLedger.emit({id:`mycelium105:${person.id}:withdrawal:${setup.WorldState.currentDay()}`,
            source:"mycelium105",family:"drugHealth",type:"withdrawal",actorIds:[person.id],
            knownTo:[`npc:${person.id}`]});
        const response=setup.DrugSocialVoices.ask(person,"mycelium106:ask");
        post(person,response);
        const save=JSON.parse(JSON.stringify(State.variables));
        assert(save.drugSocialVoices106?.heard?.[`${person.id}:mycelium105:${person.id}:withdrawal:${setup.WorldState.currentDay()}`]);
        assert(save.eventLedger && JSON.stringify(save.eventLedger).includes("mycelium105"));
    });
}
