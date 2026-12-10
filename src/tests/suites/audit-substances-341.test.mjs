/* v0.3.41: reproducible regressions from the independent and external audits.
 * No story-continuation or artificial NPC economy is introduced here. */
export function registerSubstances341Tests(h) {
    const {testAt, assert, setup, reset, resetExpeditionWorld, setAbsoluteMinute} = h;
    let order = 11630;
    const test = (name, fn) => testAt(order++, `v341 substance audit: ${name}`, fn);
    const withHome = fn => {
        const housing = setup.Housing.ensure();
        housing.assigned = true; housing.type = "private"; housing.locationId = 10;
        housing.expansionType = "private"; housing.levels.storage = 1;
        const old = setup.Housing.openStorage;
        setup.Housing.openStorage = () => true;
        try { return fn(housing); } finally { setup.Housing.openStorage = old; }
    };
    test("a partly drunk rakia remains nine of ten pours after housing storage and JSON save", () => {
        reset({inventory:["whiteDeathRakiaFlask"], playerHousing:null});
        assert(setup.SpiritBottles.drinkAt(0));
        assert.equal(setup.SpiritBottles.portionsAt(0),9);
        withHome(housing => {
            assert(setup.Housing.moveInventoryItem(0,"stored"));
            assert.equal(housing.storedItemData[0].spiritServings,9);
            const snapshot = JSON.parse(JSON.stringify(housing));
            assert.equal(snapshot.storedItemData[0].spiritServings,9);
            // A Council property purchase moves the whole household inventory.
            setup.CouncilHouse.transferResidence({id:"audit-new-home",locationId:10,rooms:2,condition:70},120);
            assert.equal(setup.Housing.ensure().storedItemData[0].spiritServings,9);
            assert(setup.Housing.retrieveStoredItem(0,"stored"));
            assert.equal(setup.SpiritBottles.portionsAt(0),9);
            assert.equal(setup.SpiritBottles.isSealedAt(0),false);
        });
    });
    test("each of two identical whisky bottles retains its own count", () => {
        reset({inventory:["strongSpiritFlask","strongSpiritFlask"],playerHousing:null});
        assert(setup.SpiritBottles.drinkAt(1));
        assert(setup.SpiritBottles.drinkAt(1));
        assert.equal(setup.SpiritBottles.portionsAt(1),8);
        withHome(housing => {
            assert(setup.Housing.moveInventoryItem(1,"stored"));
            assert.equal(setup.SpiritBottles.portionsAt(0),10);
            assert(setup.Housing.retrieveStoredItem(0,"stored"));
            assert.equal(setup.SpiritBottles.portionsAt(0),10);
            assert.equal(setup.SpiritBottles.portionsAt(1),8);
        });
    });
    test("mycelium lots preserve concentrated, clean and contaminated properties through storage", () => {
        reset({inventory:["myceliumWaterFlask","myceliumWaterFlask","myceliumWaterFlask"],playerHousing:null});
        setup.Drugs.registerCarriedDose({quality:"concentrated",sourceNetwork:"pressDiversion"});
        setup.Drugs.registerCarriedDose({quality:"clean",sourceNetwork:"infirmaryLeak"});
        setup.Drugs.registerCarriedDose({quality:"adulterated",sourceNetwork:"streetDealers"});
        withHome(housing => {
            assert(setup.Housing.moveInventoryItem(1,"stored"));
            assert.equal(JSON.stringify(setup.Drugs.ensure().carriedLots.map(x=>x.quality)),JSON.stringify(["concentrated","diluted"]));
            assert.equal(setup.Drugs.ensure().carriedLots[1].contaminated,true);
            assert.equal(housing.storedItemData[0].myceliumLot.quality,"clean");
            assert(setup.Housing.retrieveStoredItem(0,"stored"));
            assert.equal(JSON.stringify(setup.Drugs.ensure().carriedLots.map(x=>x.quality)),JSON.stringify(["concentrated","diluted","clean"]));
            assert.equal(setup.Drugs.ensure().carriedLots[1].contaminated,true);
            assert.equal(setup.Drugs.ensure().carriedLots[2].sourceNetwork,"infirmaryLeak");
        });
    });
    test("removing the middle dose never assigns its quality to the next dose", () => {
        reset({inventory:["myceliumWaterFlask","myceliumWaterFlask","myceliumWaterFlask"]});
        for(const quality of ["concentrated","clean","adulterated"])setup.Drugs.registerCarriedDose({quality});
        assert.equal(setup.Inventory.removeAt(1,{silent:true}),"myceliumWaterFlask");
        assert.equal(JSON.stringify(setup.Drugs.ensure().carriedLots.map(l=>l.quality)),JSON.stringify(["concentrated","diluted"]));
        assert.equal(setup.Drugs.ensure().carriedLots[1].contaminated,true);
    });
    test("alcohol dependence and tolerance recover during sustained abstinence even above withdrawal threshold", () => {
        reset({bastionMapSeen:false});
        const rec=setup.Substances.ensure().alcohol;
        Object.assign(rec,{dependence:70,tolerance:70,craving:60,totalDrinks:45,lastDoseMinute:-6000});
        setAbsoluteMinute(6000);
        setup.Substances.onTimeStep(1440);
        assert(rec.dependence < 70,`dependence remained ${rec.dependence}`);
        assert(rec.tolerance < 70);
    });
    test("smoke and stimulant dependences recover during withdrawal", () => {
        reset({bastionMapSeen:false});
        const state=setup.Substances.ensure();
        for (const kind of ["smoke","powder"]) {
            Object.assign(state[kind],{dependence:60,tolerance:30,craving:60,lastDoseMinute:-6000});
        }
        setAbsoluteMinute(6000);
        setup.Substances.onTimeStep(1440);
        assert(state.smoke.dependence < 60);
        assert(state.powder.dependence < 60);
    });
    test("tolerance reduces the drunkenness of an equivalent whisky pour", () => {
        const effective=t=>{
            reset();setup.Substances.ensure().alcohol.tolerance=t;
            return setup.Substances.effectiveAlcoholIntoxication(16);
        };
        assert(effective(80)<effective(0));
    });
    test("stimulant powder reduces fatigue before its later comedown", () => {
        reset({inventory:["stimulantPowderSachet"],fatigue:60,health:100,stress:25,hunger:25,thirst:20,bastionMapSeen:false});
        assert(setup.Inventory.consumeProvision("stimulantPowderSachet",0));
        assert(setup.PlayerState.fatigue()<60,`fatigue after powder: ${setup.PlayerState.fatigue()}`);
        assert.equal(setup.Economy.inventory().includes("stimulantPowderSachet"),false);
    });
    test("a cigarette smoked at the bar consumes 15 minutes", () => {
        reset({money:100,bastionMapSeen:false});
        const before=setup.WorldState.absoluteMinute();
        assert(setup.LowerDistrict.buyBarCigarette(false));
        assert.equal(setup.WorldState.absoluteMinute()-before,15);
    });
    test("minors cannot carry beer, cut spirits or contraband from new or existing saves", () => {
        resetExpeditionWorld({bastionMapSeen:false});
        const minors=setup.NPC.ensurePopulation().filter(p=>p.age<18);
        assert(minors.length>0);
        for(const child of minors){
            child.socialActionProfile={wallet:10,carriedItems:["mushroomBeerFlask","cutSpiritFlask","myceliumWaterFlask","smokedMushroomRoll","toolRoll"]};
            const profile=setup.SocialActions.ensureProfile(child);
            assert.deepEqual(profile.carriedItems,["toolRoll"]);
            assert(!setup.SocialActions.isRestrictedSubstanceItem(profile.carriedItems[0]));
        }
    });
    test("cheap alcohol gifts can lose their appeal through repetition; addiction cannot buy a generosity rumour", () => {
        resetExpeditionWorld({bastionMapSeen:false});
        const adult=setup.NPC.ensurePopulation().find(p=>p.age>=18);
        assert(adult);
        const profile=setup.SocialActions.ensureProfile(adult);
        const gift=setup.SocialActions.giftDefinition("mushroomBeerFlask");
        assert(gift);
        const stance=setup.SocialActions.alcoholGiftStance;
        setup.SocialActions.alcoholGiftStance=()=>"dependent";
        try {
            const first=setup.SocialActions.giftScore(adult,gift);
            profile.memory.giftsFromPlayer=Array.from({length:6},()=>({id:gift.id,day:setup.SocialActions.day(),value:2}));
            const later=setup.SocialActions.giftScore(adult,gift);
            assert(later<first,`same cheap beer still always excellent: ${first},${later}`);
            assert.equal(setup.GiftRumours.onGift(adult,gift,20),false);
        } finally {setup.SocialActions.alcoholGiftStance=stance;}
    });
    test("mycelium water is explicitly tagged as drug", () => {
        assert(setup.Items.get("myceliumWaterFlask").giftTags.includes("drug"));
        assert(!setup.Items.get("myceliumWaterFlask").giftTags.includes("water"));
    });
}
