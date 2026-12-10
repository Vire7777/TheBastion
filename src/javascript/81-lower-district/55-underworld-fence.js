"use strict";
/* v0.2.080: warehouse fence, using one REAL street lieutenant, the real
 * inventory and the existing society treasury. No conjured merchandise or
 * tokens. A sold object is held in a finite, recoverable physical cache. */
setup.UnderworldFence = setup.UnderworldFence || {};
(function (W) {
    const U=setup.UnderworldCareer,S=setup.UnderworldSociety,F=setup.UnderworldBranches;
    const val=x=>Math.max(0,Math.floor(Number(x)||0));
    const txt=(key,vars)=>setup.t("underworld080.fence."+key,vars||{});
    W.state=function () {
        const s=setup.PlayerState.ensureObject("underworldFence080",{
            version:1,stock:[],serial:0,deals:0,lastTradeDay:0,
            history:[],suspicion:0
        });
        if(!Array.isArray(s.stock))s.stock=[];
        s.stock=s.stock.filter(item=>item&&typeof item.itemId==="string").map(item=>{
            item.itemId=setup.Items.RETIRED_ITEM_REPLACEMENTS?.[item.itemId]||item.itemId;
            return item;
        }).filter(item=>setup.Items.has(item.itemId)&&!Object.prototype.hasOwnProperty.call(setup.Items.RETIRED_RESALE||{},item.itemId));
        if(!Array.isArray(s.history))s.history=[];
        s.serial=val(s.serial);s.deals=val(s.deals);s.suspicion=Math.min(100,val(s.suspicion));
        if(s.history.length>24)s.history=s.history.slice(-24);
        return s;
    };
    W.officer=()=>{
        const L=setup.UnderworldSuccession;
        const incumbent=L?.state()?.posts?.fence;
        const appointed=incumbent&&incumbent!==L.PLAYER?U.person(incumbent):null;
        return U.adult(appointed)&&!appointed.state?.departedFromBastion
            ?appointed:F.person("street");
    };
    W.isAppointment=function () {
        const c=setup.WorldState.clock();
        return Number(c.hour)>=10&&Number(c.hour)<16;
    };
    setup.NPCScheduleHooks.register("underworld.fence080", 80, function () {

        const person=W.officer();
        if(!U.adult(person)||person.state?.expeditionAwayId||person.state?.departedFromBastion
            ||Number(person.state?.injury?.severity||0)>=40
            ||Number(person.state?.illness?.severity||0)>=40||!W.isAppointment())return;
        person.state=person.state||{};
        person.state.currentLocation=7;
        person.state.currentVenue=null;
        person.state.activity="working";
        person.state.underworldWarehouseVisit080=U.day();
        return;
    });
    W.canMeet=function () {
        const officer=W.officer();
        return Boolean(F.isMember()&&officer&&W.isAppointment()
            &&Number(setup.WorldState.locationId())===7&&typeof State!=="undefined"
            &&State.passage==="BastionWarehouses"
            &&officer.state?.underworldWarehouseVisit080===U.day()
            &&F.present(officer));
    };
    W.offers=function () {
        const stock=setup.Economy.inventory();
        return Array.isArray(stock)?stock.map((itemId,index)=>({itemId,index}))
            .filter(item=>setup.Items.has(item.itemId)
                &&!(setup.StoryObjects&&setup.StoryObjects.isToken(item.itemId))
                &&!(setup.Inventory.isEquipped(item.itemId))
                &&setup.Inventory.canRemoveAt(item.index,{silent:true,sealedOnly:true})):[];
    };
    W.price=function (itemId) {
        if(!setup.Items.has(itemId))return 0;
        const item=setup.Items.get(itemId);
        const base=Math.max(1,Number(item.resaleValue)||Number(item.baseValue)||
            setup.LowerDistrict.itemResaleValue(itemId)||1);
        return Math.max(1,Math.floor(base*.65));
    };
    W.sell=function (index) {
        const s=W.state(),offer=W.offers().find(o=>o.index===Number(index));
        if(!W.canMeet()||!offer||s.stock.length>=24)return false;
        const price=W.price(offer.itemId),society=S.state();
        if(price<=0||society.treasury<price)return false;
        const metadata={};
        if(setup.SpiritBottles?.isBottle(offer.itemId))metadata.spiritServings=setup.SpiritBottles.portionsAt(offer.index);
        if(offer.itemId==="myceliumWaterFlask"&&setup.Drugs)metadata.myceliumLot={...setup.Drugs.inventoryLot(offer.index)};
        const removed=setup.Inventory.removeAt(offer.index,{silent:true});
        if(removed!==offer.itemId)return false;
        society.treasury-=price;setup.Economy.credit(price);
        const id=++s.serial;
        s.stock.push({id,itemId:removed,paid:price,day:U.day(),seller:"player",metadata});
        s.deals++;s.lastTradeDay=U.day();s.suspicion=Math.min(100,s.suspicion+2);
        s.history.push({day:U.day(),kind:"sale",itemId:removed,price});
        if(s.history.length>24)s.history.shift();
        F.adjust("street",2,"warehouseDeal");
        F.emit("warehouseFenceSale080",[W.officer()],{itemId:removed,price,stockId:id},true);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    W.buyBack=function (id) {
        const s=W.state(),idx=s.stock.findIndex(item=>item.id===Number(id));
        if(idx<0||!W.canMeet()||!setup.Inventory.canAdd(1))return false;
        const item=s.stock[idx],cost=item.paid+2;
        if(setup.Economy.tokens()<cost)return false;
        // Guard against unexpected inventory changes before moving cash.
        if(!setup.Items.has(item.itemId)||!setup.Inventory.addItem(item.itemId,{silent:true}))return false;
        const index=setup.Economy.inventory().length-1;
        if(setup.SpiritBottles?.isBottle(item.itemId)&&Number(item.metadata?.spiritServings)>0){
            const servings=setup.SpiritBottles.sync()[item.itemId];
            servings[servings.length-1]=Math.max(1,Math.min(10,Math.floor(Number(item.metadata.spiritServings))));
        }
        if(item.itemId==="myceliumWaterFlask"&&setup.Drugs){
            const lots=setup.Drugs.ensure().carriedLots,ordinal=setup.Drugs.drugOrdinalForInventoryIndex(index);
            while(lots.length<ordinal)lots.push({itemId:item.itemId,substanceId:"myceliumWater",quality:"diluted",contaminated:false});
            const old=item.metadata?.myceliumLot||{};
            lots[ordinal]={...old,itemId:item.itemId,substanceId:"myceliumWater",quality:setup.Drugs.normalizeQuality(old.quality),contaminated:old.contaminated===true};
        }
        setup.Economy.changeTokens(-cost);S.state().treasury+=cost;
        s.stock.splice(idx,1);s.deals++;s.lastTradeDay=U.day();
        s.history.push({day:U.day(),kind:"return",itemId:item.itemId,price:cost});
        if(s.history.length>24)s.history.shift();
        F.adjust("street",1,"warehouseReturn");
        F.emit("warehouseFenceReturned080",[W.officer()],{itemId:item.itemId,price:cost,stockId:id},true);
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        return true;
    };
    W.open=function () {
        if(!W.canMeet())return false;
        const s=W.state();
        setup.GameModal.open(txt("title"),content=>{
            const info=document.createElement("p");info.className="central-modal-lead";
            info.textContent=txt("intro",{name:U.name(W.officer()),cash:S.state().treasury});
            content.appendChild(info);
            const offers=W.offers();
            if(!offers.length){const p=document.createElement("p");p.textContent=txt("empty");content.appendChild(p);}
            for(const item of offers){
                const row=document.createElement("div");row.className="central-inline-actions";
                setup.Warehouses.addButton(row,txt("sell",{item:setup.Inventory.itemName(item.itemId),
                    price:W.price(item.itemId)}),()=>{
                    if(W.sell(item.index)){setup.GameModal.close({silent:true});setup.Warehouses.refresh();}
                },{disabled:s.stock.length>=24||S.state().treasury<W.price(item.itemId)});
                content.appendChild(row);
            }
            if(s.stock.length){
                const heading=document.createElement("h3");heading.textContent=txt("stock");content.appendChild(heading);
            }
            for(const item of s.stock){
                const row=document.createElement("div");row.className="central-inline-actions";
                setup.Warehouses.addButton(row,txt("buyBack",{item:setup.Inventory.itemName(item.itemId),price:item.paid+2}),()=>{
                    if(W.buyBack(item.id)){setup.GameModal.close({silent:true});setup.Warehouses.refresh();}
                },{disabled:!setup.Inventory.canAdd(1)||setup.Economy.tokens()<item.paid+2});
                content.appendChild(row);
            }
        },"underworld-fence-080",null,{persistOnOpen:true});
        return true;
    };
    const previousRender=setup.Extensions.current("Warehouses.renderPanel");
    setup.Extensions.wrap("Warehouses.renderPanel", "district.lower-district.underworld-fence", function (container) {
        previousRender.call(this,container);
        if(!F.isMember())return;
        const section=setup.Warehouses.renderGroup(container,"underworld080.fence.panel",
            "underworld080.fence.panelIntro");
        const person=W.officer();
        const p=document.createElement("p");
        p.textContent=txt("schedule",{name:U.name(person),cash:S.state().treasury});
        section.appendChild(p);
        const buttons=document.createElement("div");buttons.className="central-inline-actions";
        setup.Warehouses.addButton(buttons,txt("open"),()=>W.open(),{
            disabled:!W.canMeet(),className:"is-devious"});
        section.appendChild(buttons);
    });
})(setup.UnderworldFence);
