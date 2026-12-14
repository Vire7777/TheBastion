"use strict";

/* Local actions: home workshop, junk-room rummaging, Expedition Yard lots,
 * the actual market reseller and the existing paid market stall. */
(() => {
    const A = setup.ArtCareer;
    A.notice = (parent, text, className = "") => {
        const p = document.createElement("p"); p.className = className || "central-modal-lead";
        p.textContent = text; parent.appendChild(p); return p;
    };
    A.row = (parent, title, details) => {
        const row = document.createElement("div"); row.className = "central-stall-row art107-row";
        const lead = document.createElement("div");
        const strong = document.createElement("strong"); strong.textContent = title;
        lead.appendChild(strong);
        if (details) A.notice(lead, details, "art107-details");
        row.appendChild(lead); parent.appendChild(row); return row;
    };
    A.button = (parent, text, callback, disabled, reason = "") =>
        setup.DistrictUI.addButton(parent, text, callback, {
            disabled:Boolean(disabled),
            disabledReason: disabled ? reason : ""
        });
    A.craftBlockedReason = id => {
        const recipe = A.recipe(id);
        if (!recipe) return setup.t("art316.reason.unavailable");
        if (setup.ArtStudio?.isBanned?.() && A.atPublicBench())
            return setup.t("art316.reason.excluded");
        if (!A.hasParts(recipe)) return setup.t("art316.reason.parts");
        if (setup.Economy.tokens() < recipe.fee) return setup.t("art316.reason.tokens");
        if (A.activeWorks().length >= 18) return setup.t("art316.reason.maxWorks");
        if (!A.canPlaceAfterCraft(recipe)) return setup.t("art316.reason.storage");
        return setup.t("art316.reason.unavailable");
    };
    A.homeWorks = () => A.state().works.filter(work => work.status === "home");
    A.activeWorks = () => A.state().works.filter(work => !["sold","gifted"].includes(work.status));
    A.statusText = work => {
        if (work.status === "home") return setup.t("art107.status.home");
        if (work.status === "reserve") return setup.t("art107.status.reserve");
        if (work.status === "stall") return setup.t("art107.status.stall");
        if (work.status === "reseller") return setup.t("art107.status.reseller");
        return setup.t("art107.status.sold");
    };
    A.renderOverview = parent => {
        const s = A.state();
        A.notice(parent, setup.t("art107.overview", {
            reputation:s.reputation, sales:s.sales, works:A.activeWorks().length,
            tokens:setup.Economy.tokens(), level:A.level()
        }));
    };
    A.openReserve = () => {
        if (!A.atPublicBench()) return false;
        setup.GameModal.open(setup.t("art139.title"), content => {
            const studio=setup.ArtStudio;
            studio.restock();
            A.notice(content,setup.t("art139.intro"));
            const status=studio.state();
            A.notice(content,setup.t("art139.status",{
                count:studio.stockTotal(),capacity:studio.STOCK_CAP,balance:status.standing
            }));
            if(status.lastFeedback && !setup.ActionResults.shouldHideInline(status.lastFeedback)) A.notice(content,setup.t(status.lastFeedback.key,
                status.lastFeedback.values||{}),"district-result central-result");
            setup.ArtIncidents?.renderStudio?.(content);
            const materials=A.YARD_IDS;
            if(materials.some(id=>setup.Inventory.findRemovableIndex(id)>=0))
                A.button(content,setup.t("art139.depositAll"),()=>{
                    studio.depositAll();A.openReserve();
                },studio.committedStockTotal()>=studio.STOCK_CAP,setup.t("art316.reason.reserveFull"));
            const artTokens=A.state().works.filter(w=>w.status==="home" || w.status==="reserve")
                .map(w=>A.token(w));
            [...materials,...artTokens].forEach(id=>{
                const isArt=A.isToken(id);
                const held=isArt ? Number(setup.Economy.inventory().includes(id))
                    : (setup.Economy.inventory()||[]).filter(value=>value===id).length;
                const shared=studio.sharedCount(id);
                if(!held&&!shared)return;
                const row=A.row(content,setup.Inventory.itemName(id),setup.t("art139.row",{held,shared}));
                if(held) A.button(row,setup.t("art139.depositOne"),()=>{
                    studio.deposit(id);A.openReserve();
                },studio.committedStockTotal()>=studio.STOCK_CAP,setup.t("art316.reason.reserveFull"));
                if(shared) A.button(row,setup.t("art139.takeOne"),()=>{
                    studio.withdraw(id);A.openReserve();
                },!setup.Inventory.canAdd(1),setup.t("art316.reason.bagFull"));
            });
        },"art139-reserve-modal");
        return true;
    };
    // A material is coloured by the REAL communal stock, not by copies
    // in the player's bag. Translation order stays under the locale's control.
    A.addRecipeDetails = (row,recipe,id) => {
        const marker="__ART_PARTS_301__";
        const detail=setup.t("art107.workshop.recipeDetails",{
            parts:marker,fee:recipe.fee,hours:Math.ceil(recipe.duration/60)
        })+" · "+setup.t("art117.demand",{percent:Math.round(A.demandMultiplier(id)*100)});
        const lead=row.firstChild;
        const paragraph=A.notice(lead,"","art107-details");
        const parts=detail.split(marker);
        if(parts.length!==2){paragraph.textContent=detail.replace(marker,recipe.parts.map(
            part=>setup.Inventory.itemName(part)).join(" + "));return;}
        paragraph.appendChild(document.createTextNode(parts[0]));
        recipe.parts.forEach((part,index)=>{
            if(index)paragraph.appendChild(document.createTextNode(" + "));
            const count=A.atPublicBench()?setup.ArtStudio.sharedCount(part):0;
            const tone=count===0?"none":count<=2?"low":count<=4?"medium":"high";
            const node=document.createElement("span");
            node.className=`art107-reserve-amount art107-reserve-${tone}`;
            node.textContent=setup.Inventory.itemName(part)
                +(A.atPublicBench()?` (${count})`:"");
            if(A.atPublicBench())node.title=setup.t("art107.workshop.sharedCount",{count});
            paragraph.appendChild(node);
        });
        paragraph.appendChild(document.createTextNode(parts[1]));
    };
    A.openWorkshop = () => {
        if (State.passage === "BastionLowerArtStudio" && setup.ArtStudio?.isBanned?.()) {
            const notice=setup.ArtStudio.state().lastFeedback;
            setup.GameModal.open(setup.t("art139.title"), content => {
                A.notice(content, setup.t(notice?.key === "art139.expelled" ? notice.key : "art139.denied", {
                    ...(notice?.values || {}),duration:setup.ArtStudio.banDurationLabel()
                }));
                A.button(content,setup.t("art139.leave"),()=>{
                    setup.GameModal.close({silent:true});setup.LowerDistrict.leaveVenue();
                },false);
            },"art139-ban-modal");
            return true;
        }
        if (!A.atWorkshop()) return false;
        setup.GameModal.open(setup.t("art107.workshop.title"), content => {
            A.notice(content,setup.t("art107.workshop.intro"));
            const craft=A.state().lastCraft;
            if(craft&&!craft.shown){
                const work=A.state().works.find(w=>w.id===craft.workId);
                A.notice(content,setup.t(`art393.craft.${craft.outcome}`,{
                    recipe:setup.t(`art107.recipe.${craft.recipe}`),work:work?A.name(work):""}),"art393-craft-result");
                craft.shown=true;
            }
            A.renderOverview(content);
            if (A.canMakeAsh() || A.ashState().ashStatues) {
                const ashRow=A.row(content,setup.t("art393.ash.title"),setup.t("art393.ash.details",{
                    carried:A.ashState().ashStatues,limit:A.ASH_CARRY_LIMIT,price:A.ASH_PRICE}));
                A.button(ashRow,setup.t("art393.ash.make"),()=>{A.makeAshStatue();A.openWorkshop();},
                    !A.canMakeAsh(),setup.t("art393.ash.full"));
            }
            if (!A.state().tools) {
                A.notice(content,setup.t("art107.workshop.toolsText"));
                A.button(content,setup.t("art107.workshop.buyTools"),()=>{
                    A.buyTools();A.openWorkshop();
                },setup.Economy.tokens()<6,setup.t("art316.reason.tokens"));
                return;
            }
            const title=document.createElement("h3");title.textContent=setup.t("art107.workshop.recipes");
            content.appendChild(title);
            A.notice(content,setup.t(A.atHome()&&!A.atPublicBench()?"art117.home.limit":"art117.studio.allRecipes"));
            if(A.atPublicBench())A.notice(content,setup.t("art107.workshop.stockLegend"),"art107-shared-legend");
            Object.entries(A.RECIPES).filter(([id])=>A.atPublicBench()||A.HOME_RECIPES.includes(id))
                .forEach(([id,recipe])=>{
                    const row=A.row(content,setup.t(`art107.recipe.${id}`),"");
                    A.addRecipeDetails(row,recipe,id);
                    A.button(row,setup.t("art107.workshop.make"),()=>{
                        const made=A.craft(id);
                        if(made||A.state().lastCraft?.outcome==="disaster"){A.state().lastReport=null;A.openWorkshop();}
                    },!A.canCraft(id),A.craftBlockedReason(id));
                });
            const saved=document.createElement("h3");saved.textContent=setup.t("art107.workshop.holdings");
            content.appendChild(saved);
            const active=A.activeWorks();
            if(!active.length)A.notice(content,setup.t("art107.workshop.empty"));
            active.slice(-18).forEach(work=>A.row(content,A.name(work),
                setup.t("art107.workshop.workStatus",{status:A.statusText(work),price:A.value(work)})));
        },"art107-workshop-modal");
        return true;
    };
    A.renderHomeAction = container => {
        if (!A.atHome()) return;
        const section = document.createElement("section");
        section.className = "district-actions central-action-group housing-action-group art107-workshop";
        const h = document.createElement("h2"); h.textContent = setup.t("art107.workshop.title");
        const p = document.createElement("p"); p.textContent = setup.t("art107.workshop.intro");
        const buttons = document.createElement("div"); buttons.className = "central-action-list";
        A.button(buttons, setup.t("art107.workshop.open"), A.openWorkshop, false);
        section.append(h,p,buttons); container.appendChild(section);
    };
    A.renderPublicBenchAction = container => {
        if (!A.atPublicBench()) return;
        const section = document.createElement("section");
        section.className = "district-actions central-action-group art107-workshop";
        const heading = document.createElement("h2");
        heading.textContent = setup.t("lower.venue.artStudio.name");
        const lead = document.createElement("p");
        lead.textContent = setup.t("art107.workshop.publicBench");
        const actions = document.createElement("div");
        actions.className = "central-action-list";
        A.button(actions, setup.t("art139.open"), A.openReserve, false);
        A.button(actions, setup.t("art107.workshop.open"), A.openWorkshop, false);
        section.append(heading, lead, actions);
        container.appendChild(section);
    };
    A.openYardMarket = () => {
        if (State.passage !== "BastionExpeditionYard") return false;
        setup.GameModal.open(setup.t("art107.yard.title"), content => {
            A.notice(content, setup.t("art108.yard.intro"));
            const stock = A.yardStock();
            if (A.state().lastYardArrivalId) A.notice(content, setup.t("art108.yard.arrival"));
            Object.entries(stock).forEach(([id, remaining]) => {
                if (remaining <= 0) return;
                const price = A.yardPrice(id), recognized = Boolean(setup.ExpeditionArt?.canRecognize?.());
                const special = Math.min(Number(remaining), Math.max(0, Number(A.state().yardSpecials[id]) || 0));
                const ordinary = recognized ? Math.max(0, Number(remaining) - special) : Number(remaining);
                if (ordinary > 0) {
                    const row = A.row(content, setup.Inventory.itemName(id),
                        setup.t("art107.yard.offer", {price, remaining:ordinary}));
                    A.button(row, setup.t("art107.yard.buy"), () => {
                        A.buyYard(id, false); A.openYardMarket();
                    }, !setup.ExpeditionYard.isOpen() || setup.Economy.tokens() < price || !setup.Inventory.canAdd(1));
                }
                if (recognized && special > 0) {
                    const row = A.row(content, `${setup.Inventory.itemName(id)} ${setup.ExpeditionArt.insightIcon()}`,
                        setup.t("art107.yard.offer", {price, remaining:special}) + " · " + setup.t("art108.yard.insight"));
                    row.title = setup.t("art123.insight.tooltip");
                    A.button(row, setup.t("art107.yard.buy"), () => {
                        A.buyYard(id, true); A.openYardMarket();
                    }, !setup.ExpeditionYard.isOpen() || setup.Economy.tokens() < price || !setup.ExpeditionArt.canKeepFind());
                }
            });
            if (!Object.values(stock).some(n => n > 0)) A.notice(content, setup.t("art108.yard.soldOut"));
        }, "art107-yard-modal");
        return true;
    };
    A.renderYardAction = container => A.button(container, setup.t("art107.yard.open"), A.openYardMarket,
        !setup.ExpeditionYard.isOpen());
    A.reportText = (report, person) => {
        const work = A.work(report.workId);
        return setup.t(`art107.dealer.report.${report.kind}`, {
            item:A.title(work), name:person ? setup.World.personName(person) : ""
        });
    };
    A.openDealer = () => {
        if (!A.marketReady()) return false;
        setup.GameModal.open(setup.t("art107.dealer.title"), content => {
            const seller = A.reseller(), s = A.state();
            if (!seller) { A.notice(content, setup.t("art107.dealer.absent")); return; }
            setup.NPC.revealPublicName(seller);
            A.notice(content, setup.t("art107.dealer.intro", {person:setup.World.personName(seller)}));
            A.renderOverview(content);
            if (A.ashState().ashStatues) {
                const ashRow = A.row(content, setup.t("art393.ash.title"), setup.t("art393.ash.dealer", {
                    carried:A.ashState().ashStatues, price:A.ASH_PRICE, left:Math.max(0, A.ASH_DAILY_LIMIT - A.ashState().ashSoldToday)}));
                A.button(ashRow, setup.t("art393.ash.sell"), () => {
                    const sold = A.sellAshStatues();
                    A.state().lastReport = null;
                    if (sold) setup.ActionResults.noteText(setup.t("art393.ash.sold", {count:sold, amount:sold * A.ASH_PRICE}), "art393:ashSale", {tone:"good"});
                    A.openDealer();
                }, !A.ashBuyable(), setup.t("art393.ash.dealerNo"));
            }
            const pending = s.works.filter(w => w.status === "reseller" && w.contract?.status === "pending");
            if (pending.length) {
                A.notice(content, setup.t("art107.dealer.waiting", {count:pending.length}));
                A.button(content, setup.t("art107.dealer.check"), () => {
                    const report = A.settleReseller();
                    if (!report) A.state().lastReport = {kind:"wait",workId:pending[0].id,sellerId:seller.id};
                    A.openDealer();
                }, false);
            }
            if (s.lastReport && !setup.ActionResults.shouldHideInline(s.lastReport)) {
                const report = s.lastReport;
                const reportNode = A.notice(content, A.reportText(report, seller), "art107-report");
                // The builder runs before the modal is attached. Only a visible
                // report may teach the player; a prepared or closed report must not.
                if (report.eventId) setTimeout(() => {
                    if (!document.body.contains(reportNode) ||
                        !setup.EventLedger.findRecord(report.eventId)) return;
                    setup.EventLedger.teach(report.eventId,"player",{
                        key:`art107.dealer.report.${report.kind}`, evidenceKind:"testimony",
                        sourceId:seller.id, firsthand:true, level:2, reliability:"personalAccount"
                    });
                }, 0);
            }
            const homes = A.homeWorks();
            if (!homes.length) A.notice(content, setup.t("art107.dealer.noWorks"));
            homes.forEach(work=>{
                const row = A.row(content, A.name(work), setup.t("art107.dealer.prices", {
                    buyout:A.buyoutPrice(work), possible:A.value(work)
                }));
                A.button(row, setup.t("art107.dealer.sellFixed"), () => {
                    const done = A.offer(work.id, "buyout");
                    if (done) A.state().lastReport = {kind:"buyout",workId:work.id,sellerId:seller.id};
                    A.openDealer();
                }, setup.NPCEconomy.profile(seller).wallet < A.buyoutPrice(work)
                    || pending.length >= 3,
                    setup.t(pending.length >= 3 ? "art316.reason.dealerFull" : "art316.reason.dealerPoor"));
                if (A.consignmentOpen(work)) {
                    A.button(row, setup.t("art107.dealer.consign"), () => {
                        const done = A.offer(work.id,"consignment");
                        if (done) A.state().lastReport = {kind:"consigned",workId:work.id,sellerId:seller.id};
                        A.openDealer();
                    }, pending.length >= 3, setup.t("art316.reason.dealerFull"));
                }
            });
        }, "art107-dealer-modal");
        return true;
    };
    A.renderMarketAction = container => {
        if (!A.marketReady()) return;
        const group = setup.DistrictUI.renderActionGroup(container,"art107.market.title","art107.market.description");
        A.button(group, setup.t("art107.dealer.open"), A.openDealer, !A.reseller());
        if (setup.CentralSquare.ensure().stall.owned) {
            A.homeWorks().forEach(work=>A.button(group,
                setup.t("art107.market.stock",{item:A.title(work)}),()=>{
                    if (A.toStall(work.id)) setup.CentralSquare.refresh();
                }, false));
        }
    };
})();

