"use strict";
/* v0.2.071: one criminal network, a principled but dangerous boss,
 * actual informants, hidden loyalty, adult-only nonsexual extortion,
 * deliberate violence and persistent consequences. All contacts and victims
 * are real residents. No fictional sexual coercion is a playable action. */
setup.UnderworldEthos = setup.UnderworldEthos || {};
(function (E) {
    const U = setup.UnderworldCareer;
    const C = setup.UnderworldConsequences;
    E.VERSION = 1;
    E.day = () => U.day();
    E.state = function () {
        const s = setup.PlayerState.ensureObject("underworldEthos071", {
            version: 1, crewIds: [], contactId: null, favoriteId: null,
            favoriteKnown: false, favoriteBondApplied: false, introduced: false, rumourDay: 0,
            guiltyInjuryId: null, banForever: false, forgiven: false,
            pursuit: null, lastOutcome: null
        });
        if (!Array.isArray(s.crewIds)) s.crewIds = [];
        if (!s.pursuit || typeof s.pursuit !== "object") s.pursuit = null;
        return s;
    };
    const living = p => U.adult(p);
    const hash = seed => Math.abs(setup.Utils.stringHash(String(seed)));
    E.sort = (people, seed) => people.slice().sort((a,b) => hash(seed+":"+a.id)-hash(seed+":"+b.id) || String(a.id).localeCompare(String(b.id)));
    E.cast = function () {
        const s=E.state(), boss=U.boss();
        if (!living(boss)) return s;
        const pop=setup.NPC.ensurePopulation();
        const fromRacket=setup.HousingRacket && setup.HousingRacket.ensure
            ? setup.HousingRacket.ensure().crewIds || [] : [];
        const reserved=new Set([boss.id]);
        const current=s.crewIds.map(id=>U.person(id)).filter(p=>living(p)&&!reserved.has(p.id));
        current.forEach(p=>reserved.add(p.id));
        // A compact, persistent list of REAL adult actors, including the
        // housing racketeers when that story has cast them. Never mark every
        // smuggler in the city as a mafia member.
        const pool=E.sort(pop.filter(p=>living(p)&&p.id!==boss.id &&
            ["smuggler","fence","dealer"].includes(p.occupation)), "underworld071:crew:"+boss.id);
        const people=[];
        for (const id of fromRacket) {
            const p=U.person(id);if(living(p)&&!people.some(x=>x.id===p.id)&&p.id!==boss.id) people.push(p);
        }
        for (const p of current.concat(pool)) {
            if (people.length>=4) break;
            if (p.id!==boss.id&&!people.some(x=>x.id===p.id)) people.push(p);
        }
        s.crewIds=people.map(p=>p.id);
        const former=U.person(s.favoriteId);
        if (!s.favoriteId) {
            const local=p=>Number(p.workLocation)===10||Number(p.homeLocation)===10;
            const escorts=pop.filter(p=>living(p) && p.occupation==="escort"
                && p.id!==boss.id && !s.crewIds.includes(p.id));
            const localEscort=E.sort(escorts.filter(local),"underworld071:beloved:"+boss.id)[0];
            const anyEscort=E.sort(escorts,"underworld071:beloved:"+boss.id)[0];
            let beloved=localEscort||anyEscort;
            if (!beloved && setup.UnderworldSociety && setup.UnderworldSociety.ensureWorkers) {
                // The shared adult workforce is maintained separately and
                // narratively; never silently recast a random worker here.
                setup.UnderworldSociety.ensureWorkers(pop);
                beloved=E.sort(pop.filter(p=>living(p)&&p.occupation==="escort"
                    && p.id!==boss.id&&!s.crewIds.includes(p.id)),"underworld071:beloved:"+boss.id)[0]||null;
            }
            if (beloved) {
                // A member of the Lower District's adult street economy.
                beloved.workLocation=10;
                s.favoriteId=beloved.id;
            }
        }
        // A genuine (and initially hidden) affinity in the EXISTING NPC
        // relationship graph, not merely a boolean in the player quest state.
        // The feeling need not be reciprocal. Apply once per saved campaign.
        const beloved=U.person(s.favoriteId);
        if (!s.favoriteBondApplied && living(beloved) && setup.NPC.addRole) {
            setup.NPC.addRole(boss,beloved.id,"friend",{affinity:55,trust:28,secret:true});
            setup.NPC.addRole(beloved,boss.id,"friend",{affinity:7,trust:10,secret:true});
            s.favoriteBondApplied=true;
        }
        return s;
    };
    E.beloved = function () {
        const s=E.cast();const person=U.person(s.favoriteId);
        return living(person)&&person.occupation==="escort"?person:null;
    };
    E.isBeloved = p => Boolean(p&&p.id===E.state().favoriteId && living(p));
    E.exSmuggler = () => setup.Careers && setup.Careers.playerFormerOccupation
        && setup.Careers.playerFormerOccupation()==="smuggler";
    E.isNetworkPerson = function (person) {
        const s=E.cast(), boss=U.boss();
        return Boolean(living(person)&&((boss&&boss.id===person.id)||s.crewIds.includes(person.id)));
    };
    E.showKnife = function (person) {
        if (!living(person)) return false;
        const s=E.cast();
        return E.isNetworkPerson(person) && (E.exSmuggler() || s.introduced
            || (U.known() && U.ensure().bossId===person.id));
    };
    E.introduced = () => E.state().introduced || ["member","leader","exiled","resigned"].includes(U.ensure().status);
    // Real network members stay off a newly posted Burner List while their
    // boss can maintain political protection. Published lists are untouched.
    E.protectedFromList = function (p) {
        if (!living(p)) return false;
        const s=setup.PlayerState.section("underworldEthos071");
        const career=setup.PlayerState.section("underworldCareer069");
        if (!s || !career || career.status==="leader") return false;
        const boss=U.person(career.bossId);
        return living(boss) && (p.id===boss.id || (s.crewIds||[]).includes(p.id)
            || s.favoriteId===p.id);
    };
    if (setup.BurnerPopulation) {
        const oldProtected=setup.BurnerPopulation.occupationProtected;
        setup.BurnerPopulation.occupationProtected=p=>oldProtected(p)||E.protectedFromList(p);
        const oldSelection=setup.BurnerPopulation.selectDetailed;
        setup.BurnerPopulation.selectDetailed=function (...args) {E.cast();return oldSelection.apply(this,args);};
    }
    E.barContact = function () {
        if (!U.barOpen()) return null;
        const s=E.cast(),boss=U.boss();
        const patrons=setup.LowerDistrict.venuePatrons("bar",5).filter(living);
        const contact=patrons.find(p=>s.crewIds.includes(p.id) && (!boss || p.id!==boss.id)
            && (!setup.UnderworldSociety ||
                (p.state?.underworldBarVisit073===U.day() && Number(p.state.currentLocation)===10)));
        return contact||null;
    };
    // v073: membership never teleports an absent actor into the bar.
    // NPC schedules choose who genuinely arrives; the roster may include a
    // scheduled member only once they have actually reached Lower District.
    const oldPatrons=setup.Extensions.current("LowerDistrict.venuePatrons");
    setup.Extensions.wrap("LowerDistrict.venuePatrons", "district.lower-district.underworld-ethos", function (id,count) {
        const patrons=oldPatrons.call(this,id,count);
        return setup.UnderworldSociety && setup.UnderworldSociety.barRoster
            ? setup.UnderworldSociety.barRoster(id,count,patrons) : patrons;
    });
    E.askInBar = function (person) {
        if (!U.barOpen()||!person||!E.isNetworkPerson(person) || !E.barContact()
            || !setup.LowerDistrict.venuePatrons("bar",5).some(p=>p.id===person.id))
            return {text:setup.t("underworld071.contact.notHere")};
        if (E.introduced()) return {text:setup.t("underworld071.contact.already")};
        const s=E.state(),career=U.ensure();
        if (career.lastListenDay===E.day()) return {text:setup.t("underworld.mission.dailyLimit")};
        career.lastListenDay=E.day();
        const result=setup.InteractionResolution.resolve(person,{
            action:"underworld071Introduction",context:"social",
            difficulty:E.exSmuggler()?3:9,skills:["persuasion","streetwise","observation"],
            randomRange:9,threshold:0,slope:2
        });
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        setup.NPC.revealPublicName(person);
        if (!result.success) {
            setup.SocialActions.changeRelation(person,{familiarity:1});
            return {text:setup.t("underworld071.contact.refused",{name:U.name(person)})};
        }
        const boss=U.boss();if(!living(boss))return{text:setup.t("underworld071.contact.notHere")};
        s.contactId=person.id;s.introduced=true;
        U.discover(boss,"barMember:"+person.id);
        setup.SocialActions.changeRelation(person,{familiarity:4,trust:2});
        U.emit("initiatedByBarMember071",[person.id,boss.id],{byMember:person.id,formerSmuggler:!!E.exSmuggler()},[person.id]);
        return {text:setup.t("underworld071.contact.revealed",{name:U.name(person),boss:U.name(boss)})};
    };
    U.listen = function () {
        const p=E.barContact();if(!p)return false;
        const result=E.askInBar(p);
        U.message(result.text && E.introduced()?"underworld071.contact.success":"underworld071.contact.tryAgain",
            {name:U.name(p),boss:U.name(U.boss())},E.introduced()?"good":"neutral");
        U.refresh();return true;
    };
    U.askContact = person => E.askInBar(person);
    const oldMeeting=U.openMeeting;
    U.openMeeting=function (...args) {return E.introduced() ? oldMeeting.apply(this,args) : false;};
    const oldActions=U.actions;
    U.actions=function (container) {
        oldActions.call(this,container);
        if (!U.barOpen() || E.introduced() || setup.UnderworldRecruitment) return;
        const p=E.barContact();if(!p)return;
        const box=document.createElement("div");box.className="central-inline-actions";
        setup.DistrictUI.addButton(box,setup.t("underworld071.contact.askBar",{name:U.name(p)}),()=>{
            const result=E.askInBar(p);
            U.message(E.introduced()?"underworld071.contact.success":"underworld071.contact.tryAgain",
                {name:U.name(p),boss:U.name(U.boss())},E.introduced()?"good":"neutral");
            U.refresh();
            return result;
        },{disabled:U.ensure().lastListenDay===E.day()});
        container.appendChild(box);
    };
    E.gossip = function () {
        if (!U.barOpen()) return false;
        const s=E.cast();if(s.rumourDay===E.day() || s.favoriteKnown)return false;
        s.rumourDay=E.day();
        const contact=E.barContact(),beloved=E.beloved();
        if (!contact || !beloved) return false;
        const result=setup.InteractionResolution.resolve(contact,{
            action:"underworld071BelovedRumour",context:"social",difficulty:11,
            skills:["streetwise","persuasion","observation"],randomRange:9,threshold:0,slope:2
        });
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        if (result.success) {
            s.favoriteKnown=true;
            setup.NPC.revealPublicName(beloved);
            U.emit("belovedRumour071",[contact.id,beloved.id,U.ensure().bossId],{belovedId:beloved.id},[contact.id]);
            U.message("underworld071.gossip.found",{name:U.name(beloved),genders:{fav:beloved.sex,boss:U.person(U.ensure().bossId)?.sex}},"neutral");
        } else U.message("underworld071.gossip.missed",{genders:{fav:beloved.sex,boss:U.person(U.ensure().bossId)?.sex}},"neutral");
        U.refresh();return true;
    };
    const priorBarActions=U.actions;
    U.actions=function (container) {
        priorBarActions.call(this,container);
        if (!U.barOpen() || E.state().favoriteKnown || E.state().rumourDay===E.day()) return;
        // The gossip belongs to the network's own panel, next to its other actions.
        const lists=typeof container.querySelectorAll==="function"
            ? container.querySelectorAll("section[data-ui-icon='handshake'] .central-action-list") : [];
        const panelList=lists.length ? lists[lists.length-1] : null;
        if (panelList) {
            setup.DistrictUI.addButton(panelList,setup.t("underworld071.gossip.ask"),()=>E.gossip());
            return;
        }
        const row=document.createElement("div");row.className="central-inline-actions";
        setup.DistrictUI.addButton(row,setup.t("underworld071.gossip.ask"),()=>E.gossip());
        container.appendChild(row);
    };
    // The contact must be IN the actual bar. Other criminals can have
    // rumours but cannot introduce the player from across the city.
    if (setup.ConversationProviders && setup.ConversationProviders.register) setup.ConversationProviders.register({
        id:"underworld071",priority:44,
        actionGroups(person) {
            const actions=[];
            if (!setup.UnderworldRecruitment && U.barOpen() && E.isNetworkPerson(person) && !E.introduced()
                && E.barContact() && setup.LowerDistrict.venuePatrons("bar",5).some(p=>p.id===person.id))
                actions.push({id:"underworld071:contact",labelKey:"underworld071.contact.ask",cssClass:"is-discussion"});
            const s=E.state(),m=U.ensure().mission;
            if (m && m.targetId===person.id && C.isDebt(m.kind) && !m.done && U.ensure().status==="member") {
                // Do not offer an ambiguous compelled service in an escort levy.
                const choices = m.kind === "escortLevy"
                    ? ["inquire","gentle","goods","strike"]
                    : ["inquire","gentle","goods","labor","strike"];
                actions.push(...choices.map(choice=>({
                    id:"underworld071:"+choice,labelKey:"underworld071.choice."+choice,
                    cssClass:choice==="strike"?"is-hostile":choice==="goods"||choice==="labor"?"is-devious":"is-discussion"
                })));
            }
            if (E.isBeloved(person) && s.pursuit && s.pursuit.active && !s.pursuit.forgiven)
                actions.push({id:"underworld071:apologize",labelKey:"underworld071.pardon.ask",cssClass:"is-discussion"});
            return actions.length?[{headingKey:"conversation.category.discussion",actions}]:[];
        },
        resolveAction(person,id) {
            if (!String(id||"").startsWith("underworld071:"))return undefined;
            const choice=id.slice("underworld071:".length);
            if (choice==="contact")return setup.UnderworldRecruitment ? setup.UnderworldRecruitment.start(person) : E.askInBar(person);
            if (choice==="apologize")return E.askForgiveness(person);
            return E.collect(person,choice);
        }
    });
    E.collect = function (person,choice) {
        const m=C.active(person);
        if (!m || !C.isDebt(m.kind) || (m.kind === "escortLevy" && choice === "labor")
            || !["inquire","gentle","goods","labor","strike"].includes(choice))
            return {text:setup.t("underworld070.unavailable")};
        const day=E.day();
        if (m.lastAttemptDay===day || (choice==="inquire" && m.lastInquiryDay===day))
            return {text:setup.t("underworld.mission.dailyLimit")};
        const wallet=setup.SocialActions.ensureProfile(person);
        const have=Math.max(0,Math.floor(Number(wallet.wallet)||0));
        // An investigation is not itself a collection. The player may still
        // make ONE meaningful demand after learning what the target can pay.
        if (choice==="inquire")m.lastInquiryDay=day;
        else m.lastAttemptDay=day;
        const tags={kind:m.kind,missionId:m.id,targetId:person.id};
        if (choice==="inquire") {
            const result=setup.InteractionResolution.resolve(person,{action:"underworld071ReadFinances",context:"social",
                difficulty:10,skills:["persuasion","streetwise","observation"],randomRange:10,threshold:0,slope:2});
            setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
            if(!result.success)return {text:setup.t("underworld071.inquiry.unclear")};
            m.readFinances=have>=m.demand?"couldPay":"cannotPay";
            // Revealing concealed funds is not a claim to know an exact sum.
            const response=have>=m.demand
                ? (m.declaredNoMoney ? "underworld071.inquiry.hiding" : "underworld071.inquiry.canPay")
                : "underworld071.inquiry.short";
            return {text:setup.t(response)};
        }
        if (choice==="gentle") {
            const result=setup.InteractionResolution.resolve(person,{action:"underworld071CalmCollect",context:"social",
                difficulty:8,skills:["persuasion","empathy","streetwise"],randomRange:10,threshold:0,slope:2});
            setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
            if (!result.success || have<m.demand) return {text:setup.t("underworld071.gentle.refused")};
            wallet.wallet-=m.demand;setup.Economy.credit(m.demand);
            C.settled(m,m.kind,m.demand,Math.ceil(m.demand*.7),"collected");
            setup.SocialActions.changeRelation(person,{familiarity:2,trust:-2,fear:1});
            C.familyImpact(person,m.demand,"coercedPayment",true);
            return {text:setup.t("underworld071.gentle.paid",{name:U.name(person),amount:m.demand})};
        }
        if (choice==="goods") {
            const econ=setup.NPCEconomy.ensure(person);
            const food=Math.max(0,Math.floor(Number(econ.foodStock)||0));
            const water=Math.max(0,Math.floor(Number(econ.waterStock)||0));
            if (!food&&!water)return {text:setup.t("underworld071.goods.empty")};
            const resource=food?"foodStock":"waterStock";
            econ[resource]=Math.max(0,econ[resource]-1);
            setup.Economy.changeSupply(food?"foodRations":"waterFlasks",1);
            m.personalGoods=(Number(m.personalGoods)||0)+1;
            C.settled(m,m.kind,0,0,"goodsSeized"); // One seizure concludes this order.
            setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
            setup.SocialActions.changeRelation(person,{trust:-8,resentment:8,fear:5});
            E.touchFamily(person,"seizedGoods071",1);
            U.emit("goodsSeized071",[person.id],{...tags,resource,loss:1},[person.id]);
            return {text:setup.t(food?"underworld071.goods.food":"underworld071.goods.water")};
        }
        if (choice==="labor") {
            if (m.personalLabor)return {text:setup.t("underworld071.labor.already")};
            m.personalLabor=true;
            person.state=person.state||{};
            person.state.forcedServiceUntilDay=E.day()+2;
            setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
            setup.SocialActions.changeRelation(person,{trust:-11,resentment:11,fear:5});
            E.touchFamily(person,"forcedService071",0);
            U.emit("nonsexualServiceExtorted071",[person.id],tags,[person.id]);
            return {text:setup.t("underworld071.labor.forced")};
        }
        const outcome=setup.InteractionResolution.resolve(person,{action:"underworld071ViolentExtortion",context:"physical",
            difficulty:12,skills:["combat","intimidation","agility"],randomRange:11,threshold:0,slope:2});
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        if(!outcome.success) {
            setup.SocialActions.changeRelation(person,{trust:-10,fear:6,resentment:12});
            U.emit("violenceAttempt071",[person.id],tags,[person.id]);
            return {text:setup.t("underworld071.strike.resisted")};
        }
        person.state=person.state||{};
        person.state.injury={type:"assault",severity:58,remainingMinutes:4320,source:"underworld071"};
        setup.NPC.setMood(person,"suffering",{reason:"underworld071",durationMinutes:4320});
        setup.SocialActions.changeRelation(person,{familiarity:6,trust:-25,affinity:-15,resentment:25,fear:20});
        const taken=Math.min(have,m.demand);
        if(taken>0){wallet.wallet-=taken;setup.Economy.credit(taken);}
        C.settled(m,m.kind,taken,Math.ceil(taken*.7),taken?"stripped":"unpaid");
        C.familyImpact(person,taken,"violentExtortion",true);
        U.emit("violentCollection071",[person.id],{...tags,taken},[person.id]);
        if(E.isBeloved(person)) {
            E.enrageBoss(person);
            return {text:setup.t("underworld071.strike.beloved",{name:U.name(person)})};
        }
        return {text:setup.t("underworld071.strike.other",{amount:taken})};
    };
    E.touchFamily=function (person,kind,amount) {
        const kin=C.closeKin(person);
        U.emit("householdStrain071",[person.id,...kin.map(p=>p.id)],{kind,targetId:person.id,quantity:amount});
    };
    E.enrageBoss = function (woman) {
        const s=E.state(),u=U.ensure(),boss=U.boss();
        if (!living(boss)||!living(woman)||s.banForever)return false;
        s.guiltyInjuryId=woman.id;s.banForever=true;s.forgiven=false;
        s.pursuit={active:true,bossId:boss.id,womanId:woman.id,startedDay:E.day(),
            nextVisitDay:E.day()+1,lastEncounterDay:0,visits:0,pardonDay:E.day()+2,
            lastPardonDay:0,lastTrackDay:0,trackedDay:0,forgiven:false};
        u.status="exiled";u.grade=-1;u.mission=null;
        setup.WorldState.setEmployment("none");
        setup.SocialActions.changeRelation(boss,{trust:-45,affinity:-40,resentment:45});
        setup.PlayerState.adjustStress(14);
        const network=setup.Clandestine && setup.Clandestine.network("lowerBar");
        if (network){network.trust=Math.min(network.trust,-50);network.heat=Math.min(100,network.heat+22);}
        U.emit("bossVengeance071",[boss.id,woman.id],{womanId:woman.id,playerExiled:true},[woman.id,boss.id]);
        U.syncTask();
        return true;
    };
    E.isHunted=function () {
        const s=E.state(),p=s.pursuit;
        return Boolean(p&&p.active&&!p.forgiven && living(U.person(p.bossId)));
    };
    E.barBanned=()=>E.state().banForever;
    const oldEntry=setup.Extensions.current("LowerDistrict.enterVenue");
    setup.Extensions.wrap("LowerDistrict.enterVenue", "district.lower-district.underworld-ethos", function (id) {
        if (id==="bar" && E.barBanned()) {
            setup.LowerDistrict.setResult("underworld071.bar.banned",{},"bad");
            setup.Navigation.refresh("BastionLowerDistrict");return false;
        }
        return oldEntry.call(this,id);
    });
    const oldVenueOpen=setup.Extensions.current("LowerDistrict.venueIsOpen");
    // Keep normal venue hours intact and make the barred door unclickable.
    setup.Extensions.wrap("LowerDistrict.venueIsOpen", "district.lower-district.underworld-ethos", function (id) {
        return !(id==="bar"&&E.barBanned()) && oldVenueOpen.call(this,id);
    });
    E.pursuitDue=()=>E.isHunted() && E.day()>=E.state().pursuit.nextVisitDay;
    E.resolveRetaliation=function (choice,home) {
        const s=E.state(),p=s.pursuit;if(!E.pursuitDue()||!p)return false;
        if (!["pay","flee","fight","endure"].includes(choice))return false;
        if (p.lastEncounterDay===E.day())return false;
        const money=12+Math.min(12,p.visits*3);
        if (choice==="pay" && setup.Economy.tokens()<money)return false;
        p.lastEncounterDay=E.day();p.visits++;
        p.nextVisitDay=E.day()+3;
        const boss=U.person(p.bossId),witness=E.cast().crewIds[0]||null;
        setup.GameTime.advance(45,{source:"social",spontaneousOpportunity:false});
        if(choice==="pay"){
            setup.Economy.changeTokens(-money);
            U.emit("reprisalPaid071",[boss&&boss.id,witness],{amount:money,number:p.visits},[witness].filter(Boolean));
            E.lastMessage("underworld071.revenge.paid",{money});
        }else if(choice==="endure") {
            E.injurePlayer(true);
            U.emit("reprisalMaimed071",[boss&&boss.id,witness],{number:p.visits},[witness].filter(Boolean));
            E.lastMessage("underworld071.revenge.maimed");
        }else {
            const result=setup.InteractionResolution.resolve(boss,{action:"underworld071Revenge:"+choice,
                context:"physical",difficulty:choice==="flee"?15:20,
                skills:choice==="flee"?["agility","stealth","athletics"]:["combat","agility","intimidation"],
                randomRange:12,threshold:0,slope:2});
            if(!result.success){E.injurePlayer(true);E.lastMessage("underworld071.revenge.maimed");}
            else {setup.PlayerState.changeHealth(-4);setup.PlayerState.adjustStress(6);E.lastMessage("underworld071.revenge.escaped");}
            U.emit("reprisalEncounter071",[boss&&boss.id,witness],{choice,escaped:result.success,number:p.visits},[witness].filter(Boolean));
        }
        if(home&&home.homeEvent&&home.homeEvent.type==="mafiaRetaliation071")home.homeEvent.resolved=true;
        if(home&&home.assigned&&home.durability&&p.visits%2===0) {
            const track=Object.prototype.hasOwnProperty.call(home.durability,"door")?"door":"walls";
            home.durability[track]=Math.max(0,(Number(home.durability[track])||0)-15);
            U.emit("vandalism071",[boss&&boss.id],{track,damage:15,number:p.visits});
        }
        return true;
    };
    E.injurePlayer=function (maim) {
        setup.PlayerState.changeHealth(-22);
        setup.PlayerState.adjustStress(18);
        if(!maim)return;
        const c=setup.PlayerState.character();if(!c)return;
        if(!Array.isArray(c.traits))c.traits=[];
        const id=c.traits.includes("blindInOneEye")?"oldInjury":"blindInOneEye";
        if(!c.traits.includes(id))c.traits.push(id);
        U.emit("permanentInjury071",[E.state().pursuit?.bossId],{trait:id});
    };
    E.lastMessage=(key,values)=>{const s=E.state();s.lastOutcome={key,values:values||{},day:E.day()};};
    E.faceRetaliation=function () {
        if(!E.pursuitDue() || !setup.GameModal)return false;
        const home=setup.Housing&&setup.Housing.ensure?setup.Housing.ensure():null;
        setup.GameModal.open(setup.t("underworld071.revenge.title"),content=>{
            U.renderText(content,"underworld071.revenge.intro");
            const choices=["pay","flee","fight","endure"];
            for(const choice of choices) {
                const row=document.createElement("div");row.className="central-inline-actions";
                setup.DistrictUI.addButton(row,setup.t("underworld071.revenge."+choice),()=>{
                    E.resolveRetaliation(choice,home);
                    setup.GameModal.close({silent:true});
                    if(State.passage==="BastionHome"&&setup.Navigation)setup.Navigation.refresh("BastionHome");
                    else U.refresh();
                },{disabled:choice==="pay"&&setup.Economy.tokens()<12+Math.min(12,E.state().pursuit.visits*3)});
                content.appendChild(row);
            }
        },"underworld-revenge-071",null,{persistOnOpen:true});
        return true;
    };
    if(setup.Housing){
        const oldHomeEvent=setup.Extensions.current("Housing.maybeHomeEvent");
        setup.Extensions.wrap("Housing.maybeHomeEvent", "district.lower-district.underworld-ethos", function (...args) {
            const home=setup.Housing.ensure();
            if(E.pursuitDue()&&home.assigned&&(!home.homeEvent||home.homeEvent.resolved)) {
                const p=E.state().pursuit;
                home.homeEvent={type:"mafiaRetaliation071",day:E.day(),resolved:false,
                    actorId:E.cast().crewIds[0]||p.bossId,actorIds:E.cast().crewIds.slice(0,2)};
                home.lastHomeEventDay=E.day();
                return;
            }
            return oldHomeEvent.apply(this,args);
        });
        const oldOpenHome=setup.Extensions.current("Housing.openHomeEvent");
        setup.Extensions.wrap("Housing.openHomeEvent", "district.lower-district.underworld-ethos", function (...args) {
            const home=setup.Housing.ensure();
            if(home.homeEvent && home.homeEvent.type==="mafiaRetaliation071" && !home.homeEvent.resolved)
                return E.faceRetaliation();
            return oldOpenHome.apply(this,args);
        });
    }
    const oldDistrict=U.renderDistrictOpportunity;
    U.renderDistrictOpportunity=function (container) {
        oldDistrict.call(U,container);
        if(!E.pursuitDue())return;
        const block=document.createElement("div");block.className="central-inline-actions";
        setup.DistrictUI.addButton(block,setup.t("underworld071.revenge.street"),()=>E.faceRetaliation(),
            {className:"is-dangerous"});
        container.appendChild(block);
    };
    E.askForgiveness=function (woman) {
        const s=E.state(),p=s.pursuit;
        if(!E.isBeloved(woman)||!E.isHunted()||!p||E.day()<p.pardonDay)
            return {text:setup.t("underworld071.pardon.tooSoon")};
        if(p.lastPardonDay===E.day())return {text:setup.t("underworld.mission.dailyLimit")};
        const restitution=12+Math.min(12,p.visits*3);
        if(setup.Economy.tokens()<restitution)return{text:setup.t("underworld071.pardon.needMoney",{money:restitution})};
        p.lastPardonDay=E.day();
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        const result=setup.InteractionResolution.resolve(woman,{action:"underworld071Apology",context:"social",
            difficulty:20,skills:["empathy","persuasion"],randomRange:12,threshold:0,slope:2});
        if(!result.success) {
            setup.SocialActions.changeRelation(woman,{familiarity:1,trust:-1});
            U.emit("apologyRefused071",[woman.id,p.bossId],{attemptDay:E.day()},[woman.id]);
            return{text:setup.t("underworld071.pardon.refused")};
        }
        setup.Economy.changeTokens(-restitution);
        setup.SocialActions.ensureProfile(woman).wallet+=restitution;
        setup.SocialActions.changeRelation(woman,{familiarity:6,trust:12,resentment:-10});
        p.active=false;p.forgiven=true;s.forgiven=true;s.banForever=true;
        U.emit("apologyAccepted071",[woman.id,p.bossId],{restitution,banPermanent:true},[woman.id,p.bossId]);
        E.lastMessage("underworld071.pardon.accepted");
        return{text:setup.t("underworld071.pardon.accepted",{money:restitution})};
    };
    // The boss is scheduled at the Upper District gaming house on rare nights.
    // A lead alone never licenses a remote strike: the same actual NPC must
    // still be present in the very room where the player stands.
    E.nextGamingVisitDay = function () {
        const now = E.day();
        const hour = Number(setup.WorldState.currentHour()) || 0;
        for (let offset = 0; offset <= 13; offset++) {
            const candidate = now + offset;
            if (candidate % 13 === 4 && (offset > 0 || hour < 22)) return candidate;
        }
        return now + 13;
    };
    E.gamingLeadText = function () {
        const streetwise = Number(setup.Rumours?.effectiveSkill?.("streetwise") || 0);
        const observation = Number(setup.Rumours?.effectiveSkill?.("observation") || 0);
        if (Math.max(streetwise, observation) >= 3) {
            return setup.t("underworld071.track.scheduleKnown", {
                date: setup.GameCalendar.formatDate(E.nextGamingVisitDay())
            });
        }
        return setup.t("underworld071.track.scheduleRumour");
    };
    E.setGamingResult = function (key, tone) {
        setup.UpperDistrict.ensure().gaming.lastResult = setup.EventLedger.prepareResult(
            "UpperDistrict", { key, values:{}, tone: tone || "neutral" });
    };
    E.bossAtGaming = function () {
        const p=E.state().pursuit,boss=p&&U.person(p.bossId);
        return Boolean(E.isHunted() && living(boss) && typeof State!=="undefined"
            && State.passage==="BastionUpperGamingHouse"
            && Number(setup.WorldState.locationId())===13
            && setup.NPC.presentAt(13,{venue:"gaming"}).some(person=>person.id===boss.id));
    };
    E.trackBoss=function () {
        const p=E.state().pursuit,boss=p&&U.person(p.bossId);
        if (!E.bossAtGaming() || p.lastTrackDay===E.day()) return false;
        p.lastTrackDay=E.day();
        const outcome=setup.InteractionResolution.resolve(boss,{action:"underworld071FindBoss",context:"social",
            difficulty:16,skills:["streetwise","observation","stealth"],randomRange:10,threshold:0,slope:2});
        // A short observation, leaving time for a real encounter this evening.
        setup.GameTime.advance(15,{source:"social",spontaneousOpportunity:false});
        if(outcome.success)p.trackedDay=E.day();
        const key=outcome.success?"underworld071.track.found":"underworld071.track.missed";
        E.lastMessage(key);
        E.setGamingResult(key,outcome.success?"good":"neutral");
        setup.Navigation.refresh("BastionUpperGamingHouse");return true;
    };
    E.canAttackBoss=function () {
        const p=E.state().pursuit;
        return Boolean(E.bossAtGaming() && p.trackedDay===E.day());
    };
    E.attackBoss=function () {
        const p=E.state().pursuit,boss=p&&U.person(p.bossId);
        if(!E.canAttackBoss())return false;
        p.trackedDay=0;
        const result=setup.InteractionResolution.resolve(boss,{action:"underworld071AttackedBoss",context:"physical",
            difficulty:24,skills:["combat","stealth","agility"],randomRange:12,threshold:0,slope:2});
        setup.GameTime.advance(75,{source:"social",spontaneousOpportunity:false});
        if(result.success && setup.NPCState.markDead(boss,"underworld071BossKilled")) {
            p.active=false;
            U.emit("bossKilledByExile071",[boss.id],{pursuitEnded:true,banPermanent:true});
            E.lastMessage("underworld071.track.killed");
            E.setGamingResult("underworld071.track.killed","good");
        } else {
            E.injurePlayer(true);p.nextVisitDay=E.day()+2;
            U.emit("failedAttackBoss071",[boss.id],{pursuitContinues:true},[boss.id]);
            E.lastMessage("underworld071.track.failed");
            E.setGamingResult("underworld071.track.failed","bad");
        }
        U.refresh();return true;
    };
    // Once exiled, old gang access is revoked. A skill-gated, short-lived
    // infiltration is available from the ordinary Upper District gate.
    E.canInfiltrateUpper = () => Boolean(E.isHunted() && !setup.UpperDistrict.hasAccess()
        && State.passage==="BastionUpperDistrict" && Number(setup.WorldState.locationId())===13
        && E.state().pursuit.lastGateAttemptDay!==E.day());
    E.infiltrateUpper = function () {
        if(!E.canInfiltrateUpper())return false;
        const p=E.state().pursuit;p.lastGateAttemptDay=E.day();
        const result=setup.InteractionResolution.resolve(null,{action:"underworld134Gate",
            context:"social",difficulty:15,skills:["stealth","streetwise","persuasion"],
            randomRange:10,threshold:0,slope:2});
        setup.GameTime.advance(30,{source:"social",spontaneousOpportunity:false});
        if(result.success)setup.UpperDistrict.grantTemporaryAccess("underworldExilePursuit134",180);
        setup.UpperDistrict.setResult(result.success?"underworld134.gate.success":"underworld134.gate.failure",{},result.success?"good":"bad");
        setup.UpperDistrict.refresh();return true;
    };
    E.renderPursuitGate = function (container) {
        if (E.isHunted()) {
            const lead = document.createElement("p");
            lead.className = "underworld-exile-lead";
            lead.textContent = E.gamingLeadText();
            container.appendChild(lead);
        }
        if (!E.canInfiltrateUpper()) return;
        const row=document.createElement("div");row.className="central-inline-actions";
        setup.DistrictUI.addButton(row,setup.t("underworld134.gate.action"),()=>E.infiltrateUpper());
        container.appendChild(row);
    };
    E.renderPursuitGaming = function (container) {
        if (!E.isHunted()) return;
        if (!E.bossAtGaming()) {
            const lead = document.createElement("p");
            lead.className = "underworld-exile-lead";
            lead.textContent = E.gamingLeadText();
            container.appendChild(lead);
            return;
        }
        const row=document.createElement("div");row.className="central-inline-actions underworld-pursuit-134";
        const p=E.state().pursuit;
        if(E.canAttackBoss()) setup.DistrictUI.addButton(row,setup.t("underworld071.track.attack"),()=>E.attackBoss(),{className:"is-hostile"});
        else if(p.lastTrackDay!==E.day()) setup.DistrictUI.addButton(row,setup.t("underworld071.track.search"),()=>E.trackBoss());
        else {const notice=document.createElement("p");notice.textContent=setup.t("underworld071.track.missed");row.appendChild(notice);}
        container.appendChild(row);
    };
    const oldReport=U.reportMission;
    U.reportMission=function () {
        const s=U.ensure(),m=s.mission;
        const special=!!(m&&m.kind==="escortLevy"&&m.targetId===E.state().favoriteId);
        const outcome=m&&m.outcome;
        const boss=special?U.boss():null;
        const failedBefore=s.jobsFailed;
        const ok=oldReport.call(U);
        if(!ok||!special||!["covered","unpaid"].includes(outcome))return ok;
        if(outcome==="unpaid") {
            s.jobsFailed=Math.max(failedBefore,s.jobsFailed-1);
            s.jobsCompleted++;
        }
        if(boss) setup.SocialActions.changeRelation(boss,{trust:12,respect:9,affinity:5});
        const network=setup.Clandestine&&setup.Clandestine.network("lowerBar");
        if(network)network.trust=Math.min(100,network.trust+7);
        U.emit("belovedSpared071",[boss&&boss.id,E.state().favoriteId],{
            covered:outcome==="covered",toldTruth:outcome==="unpaid",missionId:m.id},[boss&&boss.id].filter(Boolean));
        U.message("underworld071.boss.grateful",{},"good");
        return true;
    };
    // A loyal recruit also receives the boss's existing protection from
    // the separate housing racket; nothing is charged or fabricated here.
    const oldJoin=U.join;
    U.join=function () {
        if(!E.introduced())return false;
        const ok=oldJoin.call(U);
        if(ok&&setup.HousingRacket&&setup.HousingRacket.ensure&&setup.HousingRacket.resolve) {
            const racket=setup.HousingRacket.ensure();
            if(racket.phase==="active")setup.HousingRacket.resolve("underworldLoyalty071");
        }
        return ok;
    };
})(setup.UnderworldEthos);
