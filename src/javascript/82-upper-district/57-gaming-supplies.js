"use strict";
/* v0.2.076: compact criminal gaming-house tycoon. All supplies come from
 * existing Housing material market stocks and real places. Personal buying
 * requires being AT that shop and carrying goods back to the club; expensive
 * delegation uses a real gang courier, stock, cash and days. Nothing spawns
 * on a screen render. Upgrades have operational consequences, not just labels.
 */
setup.GamingSupplies = setup.GamingSupplies || {};
(function (M) {
    const G=setup.GamingManagement, S=setup.UnderworldSociety;
    const U=setup.UnderworldCareer;
    const day=()=>U.day();
    const n=(value,min=0,max=999999)=>Math.max(min,Math.min(max,Math.floor(Number(value)||0)));
    const hash=value=>Math.abs(setup.Utils.stringHash(String(value)));
    const t=(key,args)=>setup.t("underworld076."+key,args||{});
    const TYPES=Object.freeze(["finish","lighting","backroom","service","audit"]);
    const SOURCE=Object.freeze(["market","workshops"]);
    const MAX_CARRY=8;
    M.UPGRADES=Object.freeze({
        finish: {base:11,max:2,req:level=>({planks:2+level,thickCloth:1+level})},
        lighting: {base:9,max:2,req:level=>({cable:3+level})},
        backroom: {base:16,max:2,req:level=>({planks:2+level,lockMechanism:1})},
        service: {base:10,max:2,req:level=>({planks:1+level,thickCloth:2})},
        audit: {base:12,max:2,req:level=>({metalPlates:1,cable:2+level})}
    });
    M.LEGACY=Object.freeze({
        roulette:level=>({metalPlates:1,cable:2+level}),
        cards:level=>({planks:2+level,thickCloth:1}),
        bones:level=>({planks:1+level,nails:2+level}),
        lounge:level=>({planks:2+level,thickCloth:1}),
        oversight:level=>({cable:1+level,metalPlates:1})
    });
    M.state=function () {
        const st=setup.PlayerState.ensureObject("underworldGaming076",{
            version:1,upgrades:{finish:0,lighting:0,backroom:0,service:0,audit:0},
            warehouse:{},carried:{},orders:[],serial:0,lastImprove:{},
            lastContractDay:0,events:[],totalMaterialsPurchased:0,
            totalDelegateFees:0,totalMaintenance:0,deliveries:0,failedDeliveries:0,
            lastMaintenanceDay:0,lastLog:null
        });
        for(const fld of ["upgrades","warehouse","carried","lastImprove"])
            if(!st[fld]||typeof st[fld]!=="object"||Array.isArray(st[fld]))st[fld]={};
        // The club's stores are separate from the player's carried art.
        setup.Items.normalizeConstructionStock(st.warehouse);
        setup.Items.normalizeConstructionStock(st.carried);
        for(const fld of TYPES)st.upgrades[fld]=n(st.upgrades[fld],0,2);
        if(!Array.isArray(st.orders))st.orders=[];
        st.orders=st.orders.filter(o=>o&&typeof o==="object").slice(-8);
        for(const order of st.orders) {
            const alias = setup.Items.MATERIAL_ALIASES[order.id];
            if(alias)order.id=alias.id;
        }

        if(!Array.isArray(st.events))st.events=[];
        st.events=st.events.slice(-12);
        st.version=1;
        return st;
    };
    M.gaming=()=>G.state();
    M.roleAllowed=()=>{
        const career=U.ensure();
        return career.status==="member"&&career.grade>=4
            &&setup.UnderworldVenues.hasPass()
            &&U.adult(setup.UnderworldVenues.deputy());
    };
    M.actor=function (locationId,prefer) {
        const people=setup.NPC.ensurePopulation().filter(p=>U.adult(p)
            &&!p.state?.departedFromBastion &&!p.state?.expeditionAwayId
            &&Number(p.workLocation)===locationId && p.id!==U.boss()?.id);
        if(prefer){const matching=people.filter(p=>prefer.includes(p.occupation));if(matching.length)return matching.sort((a,b)=>hash("seller076:"+a.id)-hash("seller076:"+b.id))[0];}
        return people.sort((a,b)=>hash("seller076:"+a.id)-hash("seller076:"+b.id))[0]||null;
    };
    M.courier=function () {
        const deputy=setup.UnderworldVenues.deputy();
        return S.staff().filter(p=>U.adult(p) && p.id!==deputy?.id && p.id!==U.boss()?.id
            && !p.state?.departedFromBastion && !p.state?.expeditionAwayId)
            .sort((a,b)=>hash("courier076:"+day()+":"+a.id)-hash("courier076:"+day()+":"+b.id))[0]||null;
    };
    M.log=function (type,values={}) {
        const st=M.state();st.events.push({day:day(),type,values});
        if(st.events.length>12)st.events.shift();
        st.lastLog={type,values,day:day()};
        S.emit("club"+type+"076",[U.boss()?.id,setup.UnderworldVenues.deputy()?.id],values,
            [U.boss()?.id,setup.UnderworldVenues.deputy()?.id],true);
    };
    M.carryCount=()=>Object.values(M.state().carried).reduce((sum,v)=>sum+n(v),0);
    M.requirements=function (id) {
        const current=M.gaming(),st=M.state();
        if(Object.prototype.hasOwnProperty.call(M.LEGACY,id))return M.LEGACY[id](n((current.tables&&id in current.tables?current.tables[id]:current[id])||0));
        if(!Object.prototype.hasOwnProperty.call(M.UPGRADES,id))return null;
        return M.UPGRADES[id].req(st.upgrades[id]);
    };
    M.materialsReady=function (id) {
        const need=M.requirements(id);if(!need)return false;
        const stock=M.state().warehouse;
        return Object.entries(need).every(([mat,count])=>n(stock[mat])>=count);
    };
    M.materialLabel=function (id) {
        const req=M.requirements(id)||{};
        return Object.entries(req).map(([mat,qty])=>setup.Housing.materialName(mat)+" "+n(M.state().warehouse[mat])+"/"+qty).join(" · ");
    };
    M.consume=function (id) {
        if(!M.materialsReady(id))return false;
        const st=M.state();for(const [mat,qty] of Object.entries(M.requirements(id)))st.warehouse[mat]=n(st.warehouse[mat])-qty;
        return true;
    };
    // No orphaned upgrades from old saves: v075 purchased tables are kept,
    // but any NEW investment must actually consume the club's own stock.
    const previousInvest=G.invest;
    G.invest=function (id) {
        if(!M.materialsReady(id))return false;
        const g=M.gaming(),s=S.state();
        if(!G.manager()||s.treasury<G.investPrice(id))return false;
        if(!M.consume(id))return false;
        const ok=previousInvest.call(this,id);
        if(!ok){for(const [mat,qty] of Object.entries(M.requirements(id)))M.state().warehouse[mat]=n(M.state().warehouse[mat])+qty;return false;}
        M.log("Construction",{id,source:"warehouse"});return true;
    };
    M.upgradePrice=id=> M.UPGRADES[id]?M.UPGRADES[id].base+M.state().upgrades[id]*7:Infinity;
    M.canUpgrade=function (id) {
        const def=M.UPGRADES[id],st=M.state();
        return Boolean(def&&G.manager()&&st.upgrades[id]<def.max&&st.lastImprove[id]!==day()
            &&S.state().treasury>=M.upgradePrice(id)&&M.materialsReady(id));
    };
    M.upgrade=function (id) {
        if(!M.canUpgrade(id))return false;
        const st=M.state(),price=M.upgradePrice(id);
        if(!M.consume(id))return false;
        S.state().treasury-=price;
        st.upgrades[id]++;st.lastImprove[id]=day();
        M.log("Improvement",{id,level:st.upgrades[id],cost:price});
        setup.GameTime.advance(45,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    M.place=function (source) {
        return SOURCE.includes(source)&&Number(setup.WorldState.locationId())===setup.Housing.materialSourceLocationId(source);
    };
    M.creditSeller=function (source,price) {
        const who=M.actor(setup.Housing.materialSourceLocationId(source),["vendor","merchant","worker","artisan"]);
        if(who)setup.SocialActions.ensureProfile(who).wallet+=price;
        // Without a named merchant, payment still leaves the treasury to the
        // existing market rather than being silently returned or minted.
        return who?.id||null;
    };
    M.canBuyDirect=function (id,source) {
        const mat=setup.Housing.MATERIALS[id],st=M.state();
        if(!M.roleAllowed()||!M.place(source)||!mat?.sources?.includes(source)||M.carryCount()>=MAX_CARRY)return false;
        if(!setup.Housing.materialSourceIsOpen(source))return false;
        return n(setup.Housing.sourceStock(source)[id])>0 && setup.Housing.materialPrice(id,source)>0
            &&S.state().treasury>=setup.Housing.materialPrice(id,source);
    };
    M.buyDirect=function (id,source) {
        if(!M.canBuyDirect(id,source))return false;
        const shop=setup.Housing.sourceStock(source),price=setup.Housing.materialPrice(id,source),st=M.state();
        shop[id]--;S.state().treasury-=price;
        const vendor=M.creditSeller(source,price);
        st.carried[id]=n(st.carried[id])+1;st.totalMaterialsPurchased++;
        M.log("Purchased",{id,price,source,vendor,method:"self"});
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    M.canDeliver=()=>M.roleAllowed()&&Number(setup.WorldState.locationId())===13
        &&State.passage==="BastionUpperGamingHouse"&&M.carryCount()>0;
    M.deliver=function () {
        if(!M.canDeliver())return false;
        const st=M.state(),contents={...st.carried};
        for(const [id,qty] of Object.entries(contents))st.warehouse[id]=n(st.warehouse[id])+n(qty);
        st.carried={};st.deliveries++;
        M.log("Delivered",{contents,method:"self"});
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    M.offer=function (id) {
        const item=setup.Housing.MATERIALS[id];if(!item)return null;
        return SOURCE.filter(source=>item.sources.includes(source)).map(source=>({
            source,available:n(setup.Housing.sourceStock(source)[id]),price:setup.Housing.materialPrice(id,source)
        })).filter(o=>o.available>0&&o.price>0).sort((a,b)=>a.price-b.price)[0]||null;
    };
    M.commission=(price)=>Math.max(3,Math.ceil(price*.4)+2);
    M.canDelegate=function (id) {
        const st=M.state(),offer=M.offer(id),courier=M.courier();
        return Boolean(G.manager()&&Number(setup.WorldState.locationId())===13
            &&State.passage==="BastionUpperGamingHouse"&&offer&&courier
            &&st.lastContractDay!==day()&&st.orders.length<4
            &&S.state().treasury>=offer.price+M.commission(offer.price));
    };
    M.delegate=function (id) {
        if(!M.canDelegate(id))return false;
        const st=M.state(),off=M.offer(id),courier=M.courier();
        const shop=setup.Housing.sourceStock(off.source),fee=M.commission(off.price);
        // One unit is physically reserved from the same real daily market
        // stock that household purchases consume. No ghost procurement.
        shop[id]--;S.state().treasury-=off.price+fee;
        const vendor=M.creditSeller(off.source,off.price);
        setup.SocialActions.ensureProfile(courier).wallet+=fee;
        st.orders.push({serial:++st.serial,id,source:off.source,courierId:courier.id,vendorId:vendor,
            day:day(),due:day()+2,price:off.price,fee});
        st.lastContractDay=day();st.totalMaterialsPurchased++;st.totalDelegateFees+=fee;
        M.log("Ordered",{id,price:off.price,fee,source:off.source,courierId:courier.id});
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    M.processOrders=function () {
        const st=M.state(),due=st.orders.filter(o=>n(o.due)<=day());
        if(!due.length)return 0;
        st.orders=st.orders.filter(o=>n(o.due)>day());
        for(const order of due) {
            const courier=U.person(order.courierId), g=M.gaming();
            const risk=n(Math.max(0,g.heat-40)/5,0,12);
            const intercepted=hash("shipment076:"+order.serial+":"+order.day+":"+order.id)%100<risk;
            if(!U.adult(courier)||courier.state?.departedFromBastion||intercepted) {
                st.failedDeliveries++;g.heat=n(g.heat+(intercepted?5:1),0,100);
                M.log("ShipmentLost",{id:order.id,courierId:order.courierId,intercepted});
            } else {
                st.warehouse[order.id]=n(st.warehouse[order.id])+1;
                st.deliveries++;M.log("Delivered",{contents:{[order.id]:1},courierId:order.courierId,method:"delegate"});
            }
        }
        return due.length;
    };
    M.prestige=function () {
        const st=M.state(),g=M.gaming();
        // Excessive armed guards can deter some patrons while discouraging fraud.
        return n(st.upgrades.finish*3+st.upgrades.lighting*2+st.upgrades.service*2
            +g.lounge*2-Math.max(0,G.duty().length-2),0,20);
    };
    M.bonusPatrons=()=>["roulette","cards","bones"].some(k=>M.gaming().open[k]>0)
        ? Math.min(6,Math.floor(M.prestige()/2)):0;
    M.guardScore=()=>G.duty().length+M.gaming().oversight+M.state().upgrades.audit*2;
    M.maintenance=function () {
        const st=M.state(),g=M.gaming(),s=S.state();
        if(st.lastMaintenanceDay===day())return 0;
        st.lastMaintenanceDay=day();
        const amount=Math.min(s.treasury,Math.ceil((st.upgrades.lighting+st.upgrades.service
            +st.upgrades.audit+st.upgrades.backroom)/2));
        if(!amount)return 0;
        s.treasury-=amount;
        // A real worker benefits from the club's upkeep spending.
        const worker=M.actor(13,["worker","cleaner","server","artisan","laborer"]);
        if(worker)setup.SocialActions.ensureProfile(worker).wallet+=amount;
        st.totalMaintenance+=amount;
        return amount;
    };
    M.dailyConsequences=function () {
        const st=M.state(),g=M.gaming(),s=S.state();
        M.processOrders();
        const upkeep=M.maintenance();
        if(g.lastNight&&g.lastNight.day===day()){
            g.lastNight.maintenance=upkeep;
            g.lastNight.prestige=M.prestige();
            g.lastNight.profit-=upkeep;
            g.lastNight.treasury=s.treasury;
            g.lifetimeNet-=upkeep;
        }
        // Concealed rooms mitigate ordinary searches but invite a hard raid
        // when repeatedly noticed. An exposed clandestine salon is worse.
        if(st.upgrades.backroom>0&&g.heat>=70&&day()%9===0){
            const discovered=hash("backroom076:"+day()+":"+st.upgrades.backroom)%100 < 10+st.upgrades.backroom*3;
            if(discovered){
                const fine=Math.min(s.treasury,8+g.heat/10|0);
                s.treasury-=fine;
                const official=S.official();
                if(U.adult(official))setup.SocialActions.ensureProfile(official).wallet+=fine;
                g.councilTension=n(g.councilTension+13,0,100);
                g.bossPressure=n(g.bossPressure+9,0,100);
                M.log("BackroomExposed",{fine,officialId:official?.id||null});
                if(g.lastNight&&g.lastNight.day===day()){
                    g.lastNight.fine=(g.lastNight.fine||0)+fine;
                    g.lastNight.profit-=fine;g.lastNight.treasury=s.treasury;
                    g.lifetimeNet-=fine;
                }
            }
        }
        // Public-facing quality encourages visitors and also visibility.
        if(M.prestige()>7&&g.lastNight?.visits>3)g.heat=n(g.heat+1,0,100);
    };
    const oldSettle=G.settleDay;
    G.settleDay=function (...args) {
        const done=oldSettle.apply(this,args);
        if(done)M.dailyConsequences();
        return done;
    };
    // More incidents when poorly monitored, less cheating when professional,
    // but guests can still complain despite a spotless and secure venue.
    const oldIncident=setup.UnderworldVenues.clubIncident;
    setup.UnderworldVenues.clubIncident=function (...args) {
        const incident=oldIncident.apply(this,args);
        if(!incident||incident.adjusted076)return incident;
        const chance=n(38-(M.guardScore()*5)-M.state().upgrades.backroom*2
            +(M.gaming().policy==="aggressive"?10:0),5,55);
        const roll=hash("fraud076:"+incident.day+":"+incident.targetId)%100;
        if(roll<chance)incident.kind="cheat";
        else if(incident.kind==="cheat")incident.kind=["ruin","complaint","missingReceipt"][roll%3];
        incident.adjusted076=true;return incident;
    };
    // The existing accounting engine enumerates only REAL people. Enlarged
    // attraction expands that existing list, never fabricates gamblers.
    const oldPatrons=G.patrons;
    G.patrons=function (...args) {
        const existing=oldPatrons.apply(this,args),max=Math.min(20,
            ["roulette","cards","bones"].reduce((sum,id)=>sum+M.gaming().open[id],0)*2
            +M.gaming().lounge+M.bonusPatrons());
        if(existing.length>=max)return existing.slice(0,max);
        const boss=U.boss(),deputy=setup.UnderworldVenues.deputy();
        const seen=new Set(existing.map(p=>p.id));
        const extras=setup.NPC.ensurePopulation().filter(p=>U.adult(p)&&Number(p.homeLocation)===13
            &&!seen.has(p.id)&&p.id!==boss?.id&&p.id!==deputy?.id
            &&!p.state?.departedFromBastion&&!p.state?.expeditionAwayId
            &&!M.gaming().guardIds.includes(p.id))
            .sort((a,b)=>hash("gaming075:"+day()+":"+a.id)-hash("gaming075:"+day()+":"+b.id)
                ||String(a.id).localeCompare(String(b.id)));
        return existing.concat(extras).slice(0,max);
    };
    // More truthful cash controls on the old invest buttons; absent materials
    // are shown in-world rather than leaving a misleading 'buy' control.
    const oldDisplay=G.display;
    G.display=function (container) {
        oldDisplay.call(this,container);
        if(!G.manager())return;
        M.render(container);
    };
    M.render=function (container) {
        const st=M.state(),g=M.gaming(),s=S.state(),section=document.createElement("section");
        section.className="district-actions central-action-group underworld-club-improvements-076";
        const title=document.createElement("h2");title.textContent=t("title");section.appendChild(title);
        const details=document.createElement("p");details.textContent=t("metrics",{
            prestige:M.prestige(),fraud:M.guardScore(),backroom:st.upgrades.backroom,
            heat:g.heat,visits:g.lastNight?.visits||0,upkeep:g.lastNight?.maintenance||0,
            cash:s.treasury});section.appendChild(details);
        const description=document.createElement("p");description.textContent=t("logistics",{
            stock:Object.keys(st.warehouse).filter(k=>n(st.warehouse[k])>0).map(k=>setup.Housing.materialName(k)+"×"+n(st.warehouse[k])).join(", ")||t("empty"),
            carried:M.carryCount(),pending:st.orders.length});section.appendChild(description);
        const deliveryButtons=document.createElement("div");deliveryButtons.className="central-action-list";
        if(M.canDeliver())setup.DistrictUI.addButton(deliveryButtons,t("deliver"),()=>{
            if(M.deliver())setup.Navigation.refresh("BastionUpperGamingHouse");
        });
        section.appendChild(deliveryButtons);
        const projects=document.createElement("details");
        const projectsLabel=document.createElement("summary");projectsLabel.textContent=t("projectsTitle");
        projects.appendChild(projectsLabel);
        const projectControls=document.createElement("div");projectControls.className="central-action-list";
        for(const id of TYPES){
            const lvl=st.upgrades[id],def=M.UPGRADES[id];
            const p=document.createElement("p");p.textContent=t("effect."+id)+" "+t("level",{level:lvl,max:def.max});projects.appendChild(p);
            if(lvl>=def.max)continue;
            setup.DistrictUI.addButton(projectControls,t("upgrade."+id,{price:M.upgradePrice(id),materials:M.materialLabel(id)}),()=>{
                if(M.upgrade(id))setup.Navigation.refresh("BastionUpperGamingHouse");
            },{disabled:!M.canUpgrade(id)});
        }
        projects.appendChild(projectControls);section.appendChild(projects);
        const supplyPanel=document.createElement("details");
        const supplyLabel=document.createElement("summary");supplyLabel.textContent=t("suppliesTitle");
        supplyPanel.appendChild(supplyLabel);
        const controls=document.createElement("div");controls.className="central-action-list";
        const need=[...new Set([...TYPES.flatMap(id=>Object.keys(M.requirements(id)||{})),
            ...["roulette","cards","bones","lounge","oversight"].flatMap(id=>Object.keys(M.requirements(id)||{}))])];
        const supply=document.createElement("p");supply.textContent=t("supplyLead");supplyPanel.appendChild(supply);
        for(const id of need){
            const offer=M.offer(id);if(!offer)continue;
            const fee=M.commission(offer.price);
            setup.DistrictUI.addButton(controls,t("delegate",{material:setup.Housing.materialName(id),price:offer.price+fee,days:2}),()=>{
                if(M.delegate(id))setup.Navigation.refresh("BastionUpperGamingHouse");
            },{disabled:!M.canDelegate(id)});
        }
        const hint=document.createElement("p");hint.textContent=t("shopHint");supplyPanel.appendChild(hint);
        if(st.lastLog){const info=document.createElement("p");info.textContent=t("event."+st.lastLog.type,st.lastLog.values);section.appendChild(info);}
        supplyPanel.appendChild(controls);section.appendChild(supplyPanel);container.appendChild(section);
    };
    // The player must PHYSICALLY be at the market or workshops to buy for
    // the gang; the purchase remains separate from their personal home stash.
    const oldMaterialShop=setup.Extensions.current("Housing.renderMaterialShop");
    setup.Extensions.wrap("Housing.renderMaterialShop", "district.upper-district.gaming-supplies", function (container,source,options) {
        const result=oldMaterialShop.call(this,container,source,options);
        if(!container||!M.roleAllowed()||!M.place(source)||!SOURCE.includes(source))return result;
        const section=document.createElement("section");section.className="district-actions central-action-group underworld-supplier-076";
        const header=document.createElement("h3");header.textContent=t("shopTitle");section.appendChild(header);
        const description=document.createElement("p");description.textContent=t("shopLead",{carry:M.carryCount(),max:MAX_CARRY});section.appendChild(description);
        const buttons=document.createElement("div");buttons.className="central-action-list";
        for(const id of Object.keys(setup.Housing.MATERIALS).filter(id=>M.requirements("finish")?.[id]
            ||M.requirements("lighting")?.[id]||M.requirements("backroom")?.[id]
            ||M.requirements("service")?.[id]||M.requirements("audit")?.[id]
            ||["nails","metalPlates","cable","planks","thickCloth"].includes(id))){
            if(!setup.Housing.MATERIALS[id].sources.includes(source))continue;
            const price=setup.Housing.materialPrice(id,source);
            setup.DistrictUI.addButton(buttons,t("buy",{material:setup.Housing.materialName(id),price}),()=>{
                if(M.buyDirect(id,source))setup.Housing.continueAtMaterialShop(source);
            },{disabled:!M.canBuyDirect(id,source)});
        }
        section.appendChild(buttons);container.appendChild(section);return result;
    });
})(setup.GamingSupplies);
