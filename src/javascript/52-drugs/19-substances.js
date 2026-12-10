"use strict";
/* v0.3.39 — alcohol and two novel-inspired substances. No simulated NPC production. */
setup.Substances = setup.Substances || {};
setup.Substances.VERSION = 1;
setup.Substances.SUBSTANCES = Object.freeze({
    smokedMushroomRoll: {kind:"smoke", price:7},
    stimulantPowderSachet: {kind:"powder", price:11}
});
// Retail cigarettes are sold at the central market and the bar; only the powder remains clandestine.
setup.Substances.DEALER_ONLY = Object.freeze(["stimulantPowderSachet"]);
setup.Substances.defaultState = function () {
    return {
        version:1,
        alcohol:{dependence:0,tolerance:0,craving:0,totalDrinks:0,lastDoseMinute:null,
            lastIntoxication:0,peakIntoxication:0,hangoverUntilMinute:null,
            hangoverStrength:0,hangoverStartMinute:null,lastHangoverDoseMinute:null,
            dailyDay:0,dailyCount:0,lastDrinkKind:null},
        smoke:{dependence:0,tolerance:0,craving:0,totalDoses:0,lastDoseMinute:null,
            activeUntilMinute:null,comedownUntilMinute:null},
        powder:{dependence:0,tolerance:0,craving:0,totalDoses:0,lastDoseMinute:null,
            activeUntilMinute:null,comedownUntilMinute:null},
        supplierStock:{}
    };
};
setup.Substances.ensure = function () {
    const defaults=setup.Substances.defaultState();
    const state=setup.PlayerState.section("recreationalState039",defaults);
    setup.Utils.ensureDefaults(state,defaults);
    for(const id of ["alcohol","smoke","powder"]){
        if(!state[id]||typeof state[id]!=="object") state[id]={};
        setup.Utils.ensureDefaults(state[id],defaults[id]);
    }
    if (!state.supplierStock || typeof state.supplierStock!=="object") state.supplierStock={};
    state.version=1;
    return state;
};
// Tolerance is physiological: it reduces immediate intoxication, not the
// amount drunk or the risk of dependence. Calculated before recording the dose.
setup.Substances.effectiveAlcoholIntoxication = function (intoxication) {
    const amount = Math.max(0, Number(intoxication) || 0);
    const tolerance = Number(setup.Substances.ensure().alcohol.tolerance) || 0;
    return amount > 0 ? Math.max(1, Math.round(amount * (1 - Math.min(0.45, tolerance / 180)))) : 0;
};
setup.Substances.recordAlcohol = function (drinkId,intoxication) {
    const amount=Math.max(0,Number(intoxication)||0);
    if(amount<=0)return null;
    const rec=setup.Substances.ensure().alcohol;
    const now=setup.WorldState.absoluteMinute();
    const day=setup.WorldState.currentDay();
    if(rec.dailyDay!==day){rec.dailyDay=day;rec.dailyCount=0;}
    rec.dailyCount++;
    rec.totalDrinks++;
    rec.lastDoseMinute=now;
    rec.lastDrinkKind=String(drinkId||"alcohol");
    rec.peakIntoxication=Math.max(Number(rec.peakIntoxication)||0,Number(setup.PlayerState.intoxication())||0);
    rec.lastIntoxication=Number(setup.PlayerState.intoxication())||0;
    // An occasional beer is very unlikely to create a habit. Heavy, repeated
    // doses, not their purchase or possession, are what count.
    const gain=(amount<=4?0.025:amount/28)*(rec.dailyCount>=3?1.8:1);
    rec.dependence=setup.Utils.clamp(rec.dependence+gain,0,100);
    rec.tolerance=setup.Utils.clamp((Number(rec.tolerance)||0)+amount/35,0,100);
    rec.craving=Math.max(0,(Number(rec.craving)||0)-8);
    // More alcohol postpones a hangover; it does not cure dependence.
    if(Number(rec.hangoverUntilMinute)>now)rec.hangoverUntilMinute=null;
    return rec;
};
setup.Substances.consume = function(itemId) {
    const definition=setup.Substances.SUBSTANCES[itemId];
    if(!definition)return null;
    const rec=setup.Substances.ensure()[definition.kind];
    const now=setup.WorldState.absoluteMinute();
    rec.totalDoses++;
    rec.lastDoseMinute=now;
    rec.activeUntilMinute=now+(definition.kind==="powder"?180:165);
    rec.comedownUntilMinute=rec.activeUntilMinute+(definition.kind==="powder"?420:120);
    rec.dependence=setup.Utils.clamp((Number(rec.dependence)||0)+(definition.kind==="powder"?2.5:1.3),0,100);
    rec.tolerance=setup.Utils.clamp((Number(rec.tolerance)||0)+1,0,100);
    rec.craving=Math.max(0,(Number(rec.craving)||0)-6);
    return rec;
};
setup.Substances.skillModifier = function (skillId) {
    const id=String(skillId||"");
    const now=setup.WorldState.absoluteMinute();
    const state=setup.Substances.ensure();
    const alcohol=state.alcohol;
    const drunk=Math.max(0,Number(setup.PlayerState.intoxication())||0);
    let result=0;
    if(drunk>=12 && drunk<42 && ["persuasion","intimidation"].includes(id))result+=1;
    if(drunk>=42 && ["observation","reasoning","agility","composure"].includes(id))result-=drunk>=72?2:1;
    if(drunk>=85 && ["navigation","medicine","crafting","mechanics"].includes(id))result-=1;
    if(Number(alcohol.hangoverUntilMinute)>now &&
        ["reasoning","observation","agility","composure"].includes(id))result-=Math.max(1,Math.round(Number(alcohol.hangoverStrength)||1));
    if(alcohol.dependence>=25 && alcohol.lastDoseMinute!=null
        && now-alcohol.lastDoseMinute>900 && now-alcohol.lastDoseMinute<14*1440
        && ["composure","willpower"].includes(id))result-=1;
    if(Number(state.smoke.activeUntilMinute)>now){
        if(id==="composure")result+=1;
        if(id==="observation")result-=1;
    }
    if(Number(state.powder.activeUntilMinute)>now && ["agility","observation"].includes(id))result+=1;
    if(Number(state.powder.activeUntilMinute)<=now && Number(state.powder.comedownUntilMinute)>now
        && ["endurance","composure"].includes(id))result-=1;
    for(const kind of ["smoke","powder"]){
        const rec=state[kind];
        if(rec.dependence>=35 && rec.lastDoseMinute!=null
            && now-rec.lastDoseMinute>1400 && now-rec.lastDoseMinute<14*1440
            && (id==="composure" || (kind==="powder" && id==="endurance")))result-=1;
    }
    return setup.Utils.clamp(result,-3,1);
};
setup.Substances.onTimeStep = function(minutes) {
    const elapsed=Math.max(0,Number(minutes)||0);if(elapsed<=0)return;
    const now=setup.WorldState.absoluteMinute();
    const state=setup.Substances.ensure();
    const rec=state.alcohol;
    const intox=Math.max(0,Number(setup.PlayerState.intoxication())||0);
    const peak=Math.max(Number(rec.peakIntoxication)||0,intox);
    if(peak>=25 && intox<=10 && rec.lastDoseMinute!=null
        && now-rec.lastDoseMinute>=60 && !rec.hangoverUntilMinute
        && Number(rec.lastHangoverDoseMinute)!==Number(rec.lastDoseMinute)){
        rec.hangoverStrength=peak>=75?2:1;
        rec.hangoverStartMinute=now;
        rec.lastHangoverDoseMinute=rec.lastDoseMinute;
        rec.hangoverUntilMinute=now+Math.min(660,Math.max(120,120+peak*5));
    }
    if(rec.hangoverUntilMinute && now>=Number(rec.hangoverUntilMinute)){
        rec.hangoverUntilMinute=null;rec.hangoverStartMinute=null;
        rec.hangoverStrength=0;rec.peakIntoxication=0;
    }
    if(Number(rec.hangoverUntilMinute)>now){
        const intervalStart=now-elapsed;
        const fraction=Math.max(0,Math.min(now,Number(rec.hangoverUntilMinute))
            -Math.max(intervalStart,Number(rec.hangoverStartMinute)||now))/60;
        setup.PlayerState.setFatigue(setup.Utils.clamp(setup.PlayerState.fatigue()+fraction*(Number(rec.hangoverStrength)||1)*0.9,0,100));
        setup.PlayerState.setThirst(setup.Utils.clamp(setup.PlayerState.thirst()+fraction*0.8,0,100));
    }
    rec.lastIntoxication=intox;
    if(rec.lastDoseMinute!=null){
        const away=now-Number(rec.lastDoseMinute);
        if(away>900 && away<14*1440 && rec.dependence>=25){
            // Acute withdrawal fades within two weeks; dependence continues
            // falling with abstinence afterwards and cannot trap the player.
            const severity=Math.max(0,1-away/(14*1440));
            rec.craving=setup.Utils.clamp((Number(rec.craving)||0)+(elapsed/60)*0.8*severity,0,100);
            setup.PlayerState.setStress(setup.Utils.clamp(setup.PlayerState.stress()
                +(elapsed/60)*Math.min(2,rec.dependence/65)*severity,0,100));
        }
        // Withdrawal and recovery are concurrent, not mutually exclusive.
        // A heavily dependent character can still recover through abstinence.
        if(intox<=5 && away>1440){
            rec.dependence=Math.max(0,rec.dependence-elapsed/1440*2.5);
            rec.tolerance=Math.max(0,rec.tolerance-elapsed/1440*2);
            if(rec.dependence<25 || away>=14*1440)
                rec.craving=Math.max(0,(Number(rec.craving)||0)-elapsed/1440*3);
        }
    }
    for(const kind of ["smoke","powder"]){
        const dose=state[kind];
        if(dose.activeUntilMinute!=null && now>=Number(dose.activeUntilMinute)){
            dose.activeUntilMinute=null;
        }
        if(dose.comedownUntilMinute!=null && now<Number(dose.comedownUntilMinute)
            && (!dose.activeUntilMinute || now>=Number(dose.activeUntilMinute))){
            const scale=kind==="powder"?1.8:0.4;
            setup.PlayerState.setFatigue(setup.Utils.clamp(setup.PlayerState.fatigue()+elapsed/60*scale,0,100));
        }
        if(dose.comedownUntilMinute!=null && now>=Number(dose.comedownUntilMinute)) dose.comedownUntilMinute=null;
        if(dose.lastDoseMinute!=null && now-dose.lastDoseMinute>900
            && now-dose.lastDoseMinute<14*1440 && dose.dependence>=35){
            const severity=Math.max(0,1-(now-dose.lastDoseMinute)/(14*1440));
            dose.craving=setup.Utils.clamp((Number(dose.craving)||0)+elapsed/60*severity,0,100);
            setup.PlayerState.setStress(setup.Utils.clamp(setup.PlayerState.stress()+elapsed/60*0.4*severity,0,100));
        }
        if(dose.lastDoseMinute!=null && now-dose.lastDoseMinute>1440){
            dose.dependence=Math.max(0,dose.dependence-elapsed/1440*3);
            dose.tolerance=Math.max(0,(Number(dose.tolerance)||0)-elapsed/1440*1.5);
            if(dose.dependence<35 || now-dose.lastDoseMinute>=14*1440)
                dose.craving=Math.max(0,(Number(dose.craving)||0)-elapsed/1440*3);
        }
    }
};
setup.Substances.status = function(){
    const state=setup.Substances.ensure(),now=setup.WorldState.absoluteMinute();
    const parts=[];
    const a=state.alcohol;
    if(a.totalDrinks>0){
        if(Number(a.hangoverUntilMinute)>now)parts.push(setup.t("substances039.status.hangover"));
        if(a.dependence>=25)parts.push(setup.t("substances039.status.alcoholDependence"));
    }
    if(Number(state.smoke.activeUntilMinute)>now)parts.push(setup.t("substances039.status.smoke"));
    if(Number(state.powder.activeUntilMinute)>now)parts.push(setup.t("substances039.status.powder"));
    if(Number(state.powder.comedownUntilMinute)>now && !state.powder.activeUntilMinute)parts.push(setup.t("substances039.status.comedown"));
    if(state.smoke.dependence>=35 && state.smoke.lastDoseMinute!=null
        && now-state.smoke.lastDoseMinute>1400 && now-state.smoke.lastDoseMinute<14*1440)
        parts.push(setup.t("substances039.status.smokeWithdrawal"));
    if(state.powder.dependence>=35 && state.powder.lastDoseMinute!=null
        && now-state.powder.lastDoseMinute>1400 && now-state.powder.lastDoseMinute<14*1440)
        parts.push(setup.t("substances039.status.powderWithdrawal"));
    return parts.join(" · ");
};
// A merchant of illicit water may offer a few small parcels as well. Their
// stock is finite and persistent, not an autonomous NPC production chain.
setup.Substances.otherStock = function(person,itemId) {
    if(!person?.id || !setup.Substances.DEALER_ONLY.includes(itemId))return 0;
    const state=setup.Substances.ensure();
    const week=Math.floor((Math.max(1,Number(setup.WorldState.currentDay())||1)-1)/7);
    const key=`${person.id}:${itemId}`;
    let entry=state.supplierStock[key];
    if(!entry||entry.week!==week){
        entry={week,remaining:1+(setup.Utils.stringHash(`${key}:${week}:parcel`)%3)};
        state.supplierStock[key]=entry;
    }
    return Math.max(0,Math.floor(Number(entry.remaining)||0));
};
setup.Substances.purchaseOther = function(person,itemId) {
    const item=setup.Items.get(itemId);
    if(!item||!setup.Substances.DEALER_ONLY.includes(itemId)||!setup.Utils.isAdult(person)||!setup.Clandestine.isKnownSupplier(person)
        ||!setup.Clandestine.network(setup.Clandestine.primaryNetwork(person))?.discovered
        ||setup.Substances.otherStock(person,itemId)<=0)
        return {text:setup.t("drugs.trade.soldOut"),mode:"drugTrade"};
    const price=setup.Substances.SUBSTANCES[itemId].price;
    if(Number(setup.Economy.tokens())<price)return {text:setup.t("drugs.trade.noMoney"),mode:"drugTrade"};
    if(!setup.Inventory.canAdd(1))return {text:setup.t("drugs.trade.noCapacity"),mode:"drugTrade"};
    if(!setup.Inventory.addItem(itemId,{silent:true}))return {text:setup.t("drugs.trade.noCapacity"),mode:"drugTrade"};
    setup.Economy.changeTokens(-price);
    // Use the same finite wallet/treasury receipt as an ordinary clandestine sale.
    setup.Clandestine.creditSupplier(person, setup.Clandestine.primaryNetwork(person), price);
    setup.Substances.ensure().supplierStock[`${person.id}:${itemId}`].remaining--;
    setup.GameTime.advance(15,{source:"clandestinePurchase",itemId});
    return {text:setup.t("substances039.purchase",{item:setup.Items.name(itemId),price}),mode:"drugTrade"};
};
setup.WorldTimeHooks.register("substances039",minutes=>setup.Substances.onTimeStep(minutes),115);
