/* v233: original adult social stories conserve resources, respect agency and
 * leave recoverable facts; never turn fiction into synthetic accounts. */
export function registerDailyVariety233Tests(h) {
    const { testAt, assert, resetExpeditionWorld, setup, State } = h;
    let order = 4400;
    const test = (name, fn) => testAt(order++, `v233 diversity: ${name}`, fn);
    const make = (id, occupation="porter", age=34) => ({
        id, firstName:id, lastName:"Resident", age, isMinor:age<18, alive:true,
        occupation, workLocation:6, homeLocation:10, sex:"female", romanceEligible:age>=18,
        sexualContentEligible:age>=18,
        appearance:{height:"average", bodyMass:"average", hairColor:"brown", hairLength:"short", distinguishingFeature:"none"},
        personality:{empathy:63,honesty:48,ambition:51,courage:61,sociability:65,aggression:34,discipline:56,jealousy:29,suspicion:39},
        socialLinks:[], state:{currentLocation:6, activity:"working"}, knowledge:{nameLevel:0,occupationLevel:0}, playerRelation:{}
    });
    const link = (p,q,roles=["coworker"],opts={}) => p.socialLinks.push({
        targetId:q.id, roles, trust:45,affinity:58,resentment:0,secret:false,...opts
    });
    const base = (age=34) => {
        resetExpeditionWorld({day:2,hour:10,minute:0,locationId:6,money:88});
        const residents=State.variables.npcPopulation;
        residents.splice(0,4,make("medic","medic"),make("worker"),
            make("senior","chemist"),make("child","porter",age));
        const [medic,worker,senior,child]=residents;
        for (const a of residents) for (const b of residents) if(a!==b) link(a,b);
        for(const a of residents) {setup.NPCEconomy.profile(a).wallet=20;
            setup.NPCEconomy.changeStock(a,"food", -3);}
        return {medic,worker,senior,child};
    };
    const entry=(actor,target,kind,amount=0,options={}) => ({actor,target,kind,amount,
        link:setup.NPC.getLink(actor,target.id),...options});
    const wallets=people=>people.reduce((sum,p)=>sum+setup.NPCEconomy.profile(p).wallet,0);
    test("all ten scene kinds have translations in four languages",()=>{
        assert.equal(setup.NPCDailyVariety.KINDS.length,10);
        for(const language of ["fr","en","es","hu"]) {
            const table=setup.translations[language];
            for (const kind of setup.NPCDailyVariety.KINDS) {
                for (const key of [`npc.autonomy.rumour.${kind}`,
                    `npc.autonomy.account.${kind}.actor`,`npc.autonomy.account.${kind}.target`]) {
                    assert(typeof table[key]==="string" && table[key].length>=30,`${language}/${key}`);
                }
            }
        }
    });
    test("minors or absent adults cannot be targets",()=>{
        const {medic,child}=base(15);
        assert.equal(setup.NPCAutonomy.perform(entry(medic,child,"rationShare",1),2),null);
        child.age=34;child.isMinor=false; child.state.expeditionAwayId="ongoing";
        assert.equal(setup.NPCAutonomy.perform(entry(medic,child,"rationShare",1),2),null);
    });
    test("ration sharing and theft conserve actual food stocks",()=>{
        const {medic,worker}=base();
        setup.NPCEconomy.changeStock(medic,"food",2);
        assert(setup.NPCAutonomy.perform(entry(medic,worker,"rationShare",1),2));
        assert.equal(setup.NPCEconomy.stock(medic,"food"),1);
        assert.equal(setup.NPCEconomy.stock(worker,"food"),1);
        assert(setup.NPCAutonomy.perform(entry(medic,worker,"rationTheft",1),3));
        assert.equal(setup.NPCEconomy.stock(medic,"food"),2);
        assert.equal(setup.NPCEconomy.stock(worker,"food"),0);
        assert(setup.EventLedger.findRecord("npc-autonomy:3:medic:worker:rationTheft")?.npcFacts?.length>0);
    });
    test("biographical facts distinguish the aggressor from the victim",()=>{
        const {medic,worker}=base();
        const theft=setup.NPCDailyVariety.facts(entry(medic,worker,"rationTheft",1));
        assert.equal(Array.from(theft, f=>f.tag).join(","),"stoleRations,wasRobbed");
        assert.equal(theft[0].personId,medic.id);
        assert.equal(theft[1].personId,worker.id);
        assert.equal(Array.from(setup.NPCDailyVariety.facts(entry(medic,worker,"bondedShift",2)),
            f=>f.tag).join(","),"imposedDebtService,workedUnderDebt");
    });
    test("the wage rumour never invents workshop presses or a work location",()=>{
        for(const lang of ["fr","en","es","hu"]){
            const rumour=setup.translations[lang]["npc.autonomy.rumour.wagePressure"];
            assert(rumour && rumour.includes("{actor}") && rumour.includes("{target}"));
            assert(!/Ateliers|workshops|talleres|műhelyben|presses kept|prések/i.test(rumour));
        }
    });
    test("family support is limited to actual family and conserves tokens",()=>{
        const {medic,worker}=base();
        const nonFamily=entry(medic,worker,"familyParcel",2,{resource:"tokens"});
        assert.equal(setup.NPCAutonomy.perform(nonFamily,2),null);
        link(medic,worker,["sibling"]);
        const family=entry(medic,worker,"familyParcel",2,{resource:"tokens",link:medic.socialLinks.at(-1)});
        const start=wallets([medic,worker]);
        assert(setup.NPCAutonomy.perform(family,2));
        assert.equal(wallets([medic,worker]),start);
        assert.equal(setup.NPCEconomy.profile(worker).wallet,22);
    });
    test("care requires a genuine wound and reduces real severity",()=>{
        const {medic,worker}=base();
        worker.state.injury={type:"bruise",severity:40,remainingMinutes:1000};
        assert(setup.NPCAutonomy.perform(entry(medic,worker,"tendInjury",12),2));
        assert.equal(worker.state.injury.severity,28);
        assert.equal(setup.NPCAutonomy.perform(entry(medic,worker,"tendInjury",12),2),null);
    });
    test("clandestine doses draw on existing supplier stock and buyer tokens",()=>{
        const {medic,worker}=base();
        const supplier=setup.Drugs.ensureNPCProfile(medic);
        supplier.supplyNetworks=["infirmaryLeak"];
        const dependent=setup.Drugs.ensureNPCProfile(worker);
        dependent.dependence=68; dependent.use="dependent";
        const before=wallets([medic,worker]);
        const sold=setup.Clandestine.soldToday(medic,"infirmaryLeak");
        const stock=Array.isArray(dependent.doseLots)?dependent.doseLots.length:0;
        assert(setup.NPCAutonomy.perform(entry(medic,worker,"myceliumSale",2,{networkId:"infirmaryLeak"}),2));
        assert.equal(wallets([medic,worker]),before);
        assert.equal(setup.Clandestine.soldToday(medic,"infirmaryLeak"),sold+1);
        assert.equal(dependent.doseLots.length,stock+1, "the buyer actually receives the purchased dose");
        assert.equal(dependent.dependence,68, "buying does not equal consuming a dose");
    });
    test("withdrawal support costs real resources and changes the drug profile",()=>{
        const {medic,worker}=base();
        const profile=setup.Drugs.ensureNPCProfile(worker);
        profile.dependence=66;
        link(medic,worker,["friend"]);
        const tokensBefore=wallets([medic,worker]);
        assert(setup.NPCAutonomy.perform(entry(medic,worker,"withdrawalCare",1,{link:medic.socialLinks.at(-1)}),2));
        assert.equal(setup.NPCEconomy.profile(medic).wallet,19);
        assert.equal(setup.NPCEconomy.profile(worker).wallet,21);
        assert.equal(wallets([medic,worker]),tokensBefore);
        assert.equal(profile.dependence,61);
    });
    test("intimacy requires reciprocal adult consent and remains undisclosed",()=>{
        const {medic,worker}=base();
        assert.equal(setup.NPCAutonomy.perform(entry(medic,worker,"privateVisit"),2),null);
        // A freely chosen adult partner may not simultaneously be this
        // person's professional superior in the same workshop.
        worker.workLocation=7;
        link(medic,worker,["partner"],{trust:65});
        link(worker,medic,["partner"],{trust:65});
        const privateEntry=entry(medic,worker,"privateVisit",0,{link:medic.socialLinks.at(-1)});
        assert(setup.NPCDailyVariety.prepare(privateEntry,2));
        const result=setup.NPCAutonomy.perform(privateEntry,2);
        assert(result);
        assert(!setup.Rumours.ensure().facts.some(item=>item.values?.eventId===result.id));
        assert.notEqual(setup.NPCAutonomy.unheard(medic)?.id,result.id);
    });
    test("status struggles require real working hierarchy",()=>{
        const {medic,worker,senior,child}=base();
        assert.equal(setup.NPCAutonomy.perform(entry(worker,child,"rankChallenge"),2),null);
        const proposal=entry(worker,senior,"rankChallenge");
        assert(setup.NPCAutonomy.perform(proposal,2));
        assert(setup.EventLedger.findRecord("npc-autonomy:2:worker:senior:rankChallenge")?.npcFacts?.length>0);
    });
    test("debt-driven bonded shift may be resisted without erasing debt",()=>{
        const {worker,senior}=base();
        assert.equal(setup.NPCAutonomy.perform(entry(senior,worker,"bondedShift"),2),null);
        assert(setup.NPCLife.createDebt(worker.id,senior.id,6,"old-ledger"));
        const bonded=setup.NPCAutonomy.perform(entry(senior,worker,"bondedShift",2),2);
        assert(bonded);
        assert.equal(worker.state.bondedBy,senior.id);
        assert.equal(worker.state.bondedUntilDay,4);
        assert.equal(worker.state.socialWageDockUntil,3);
        assert.equal(setup.NPCLife.getStatus(worker,"indebted").amount,4);
        const money=wallets([worker,senior]);
        assert(setup.NPCAutonomy.perform(entry(worker,senior,"bondedResistance"),3));
        assert.equal(worker.state.bondedBy,null);
        assert.equal(worker.state.bondedUntilDay,2);
        assert.equal(setup.NPCLife.getStatus(worker,"indebted").amount,4);
        assert.equal(wallets([worker,senior]),money);
    });
    test("old v3 state without variety fields remains usable",()=>{
        const {medic,worker}=base();
        delete worker.state.bondedBy;delete worker.state.bondedUntilDay;
        const record=setup.NPCAutonomy.perform(entry(medic,worker,"rationShare",1),2);
        assert.equal(record,null);
        assert.equal(setup.NPCDailyVariety.prepare(entry(worker,medic,"bondedResistance"),2),false);
    });
}
