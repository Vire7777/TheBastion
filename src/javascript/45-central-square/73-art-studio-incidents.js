"use strict";
/* v0.2.141 — Two persistent workshop incidents. These are genuine one-off
 * contextual events with a durable investigation, task, testimony from real
 * residents, and consequences after a warning. The player is not assumed
 * guilty, Marek is the existing lost-station resident, and missing physical
 * stock is kept in escrow until its return. */
setup.ArtIncidents = setup.ArtIncidents || {};
(() => {
    const E = setup.ArtIncidents;
    const S = setup.ArtStudio;
    const A = setup.ArtCareer;
    E.IDS = Object.freeze(["reserve", "artworks"]);
    E.TASK_IDS = Object.freeze({reserve:"art141MissingSupplies", artworks:"art141MissingArtworks"});
    E.state = () => {
        const state = setup.WorldState.section("artIncidents141", {
            reserve:{status:"unseen"}, artworks:{status:"unseen"},
            sharedWorks:3, lastNote:null
        });
        for (const id of E.IDS) {
            if (!state[id] || typeof state[id] !== "object") state[id]={status:"unseen"};
            if (!state[id].clues || typeof state[id].clues !== "object") state[id].clues={};
            if (!Array.isArray(state[id].questionedIds)) state[id].questionedIds=[];
        }
        if (!Number.isFinite(Number(state.sharedWorks))) state.sharedWorks=3;
        return state;
    };
    E.case = id => E.state()[id];
    E.isActive = entry => entry && ["active", "accused"].includes(entry.status);
    E.anyActive = () => E.IDS.some(id => E.isActive(E.case(id)));
    E.canInvestigateWhileBanned = () => E.IDS.some(id => {
        const c=E.case(id);
        return E.isActive(c) && Boolean(c.bannedByCase) &&
            Number(c.banUntilDay) > A.day() && Number(S.state().banUntilDay) === Number(c.banUntilDay);
    });
    E.note = (id,key,values={}) => { E.state().lastNote={id,key,values,day:A.day()}; };
    E.actor = id => id && setup.NPC.personById(id);
    E.name = person => person ? setup.World.encounterName(person) : setup.t("art141.someone");
    E.marek = () => setup.MarekTrain?.resident?.() || null;
    E.commonAvailable = () => S.COMMON_PARTS.reduce((n,id)=>n+S.sharedCount(id),0);
    E.eligible = id => {
        if (!A.atPublicBench() || A.day()<4 || E.case(id).status!=="unseen" || E.anyActive()) return false;
        if (S.regulars().length<2 || S.present().length<1) return false;
        if (id === "reserve") return E.commonAvailable()>=5;
        const marek=E.marek();
        return Boolean(marek && marek.alive && E.state().sharedWorks>=2);
    };
    E.createInstance = id => {
        const present=S.present();
        const accuser=present[0];
        const artists=S.regulars();
        if (!accuser || artists.length<2) return null;
        const partner=artists.find(p=>p.id!==accuser.id);
        if (!partner) return null;
        return { kind:id, actorIds:[accuser.id], accuserId:accuser.id,
            counterpartId:partner.id }; // The culprit's ID is never published to the event ledger.
    };
    E.takeMissing = entry => {
        const missing={};
        let left=3;
        for (const id of S.COMMON_PARTS) {
            while (left>0 && Number(S.state().sharedStock[id])>0) {
                S.state().sharedStock[id]--;
                missing[id]=(missing[id]||0)+1;
                left--;
            }
        }
        entry.heldMissing=missing;
        return 3-left;
    };
    // Missing objects still occupy reserved shelf space until the inquiry closes.
    E.reservedStockSlots = () => {
        const c=E.case("reserve");
        return E.isActive(c) ? Object.values(c.heldMissing||{}).reduce(
            (n,count)=>n+Math.max(0,Math.floor(Number(count)||0)),0) : 0;
    };
    E.returnMissing = entry => {
        for (const [id,count] of Object.entries(entry.heldMissing||{})) {
            S.state().sharedStock[id]=Math.max(0,Number(S.state().sharedStock[id])||0)+count;
        }
        entry.heldMissing={};
    };
    E.start = (id,instance) => {
        const entry=E.case(id);
        if (entry.status!=="unseen") return entry; // browser reload cannot steal twice
        entry.status="active";
        entry.openDay=A.day();entry.warningDay=A.day()+3;entry.deadlineDay=A.day()+5;
        entry.warned=false;entry.accuserId=instance.accuserId;
        entry.counterpartId=instance.counterpartId;
        entry.clues={};entry.questionedIds=[];entry.inspectedDay=0;
        entry.eventInstanceId=instance.instanceId;
        if (id === "reserve") {
            E.takeMissing(entry); // The pieces exist on the colleague's workbench.
        } else {
            E.state().sharedWorks=Math.max(0,E.state().sharedWorks-2);
            entry.heldWorks=2;
            entry.marekId=E.marek()?.id||null; // Hidden from player-facing content.
        }
        E.syncTask(id);
        return entry;
    };
    E.clueCount = entry => Object.values(entry.clues||{}).filter(Boolean).length;
    E.syncTask = id => {
        const entry=E.case(id);
        if (!E.isActive(entry)) return;
        setup.Tasks.upsert({id:E.TASK_IDS[id],type:"investigation",status:"active",
            titleKey:`art141.${id}.task.title`,descriptionKey:`art141.${id}.task.description`,
            progressKey:"art141.task.progress", progressValues:{clues:E.clueCount(entry)},
            locationId:10,deadline:null}); // an open investigation; the threatened sanction has its own clock
    };
    E.finish = (id,outcome) => {
        const entry=E.case(id);
        if (!E.isActive(entry)) return false;
        if (id === "reserve") E.returnMissing(entry);
        else if (entry.heldWorks) {
            E.state().sharedWorks+=entry.heldWorks;
            entry.heldWorks=0;
        }
        entry.status="solved";entry.outcome=outcome;entry.solvedDay=A.day();
        setup.Tasks.complete(E.TASK_IDS[id]);
        if (entry.bannedByCase && S.state().banUntilDay===entry.banUntilDay) {
            S.state().banUntilDay=0;S.state().warned=false;
        }
        const accuser=E.actor(entry.accuserId);
        if (accuser && accuser.alive && accuser.state?.currentVenue===S.VENUE) {
            setup.SocialActions.changeRelation(accuser,{respect:2},{ignoreSocialCaps:true});
        }
        E.note(id,`art141.${id}.solved.${outcome}`);
        return true;
    };
    E.tick = () => {
        for (const id of E.IDS) {
            const c=E.case(id);
            if (!E.isActive(c)) continue;
            if (c.status==="accused" && A.day()>=Math.max(c.deadlineDay+14, Number(c.banUntilDay||0)+7)) {
                E.finish(id,"expired");
                E.note(id,`art141.${id}.closedWithoutProof`);
                continue;
            }
            if (!c.warned && A.day()>=c.warningDay) {
                c.warned=true;
                E.note(id,`art141.${id}.warning`);
            }
            if (c.status==="active" && A.day()>=c.deadlineDay) {
                c.status="accused";c.warned=true;
                if (Number(S.state().banUntilDay||0)<=A.day()) {
                    c.banUntilDay=A.day()+7;c.bannedByCase=true;
                    S.state().banUntilDay=c.banUntilDay;
                }
                E.note(id,`art141.${id}.excluded`);
                E.syncTask(id);
            }
        }
    };
    E.testSkill = (skills,tag) => {
        const skill=skills.reduce((n,id)=>n+Math.max(0,A.skill(id)),0);
        return skill*3 + setup.RNG.int(1,10,`art141:${tag}`) >= 8;
    };
    E.inspect = id => {
        E.tick();
        const c=E.case(id);
        if (!E.isActive(c) || !A.atPublicBench() || c.inspectedDay===A.day()) return null;
        c.inspectedDay=A.day();
        const passed=E.testSkill(["observation","scavenging"],`${id}:inspect:${A.day()}`);
        if (passed) c.clues.traces=true;
        setup.GameTime.advance(30,{source:"art141:inspect"});
        E.syncTask(id);
        E.note(id,`art141.${id}.inspect.${passed?"success":"failure"}`);
        return passed;
    };
    E.question = (id,personId) => {
        E.tick();
        const c=E.case(id);
        const person=S.person(personId);
        if (!E.isActive(c) || !person || c.questionedIds.includes(person.id)) return null;
        // Without the trace there is no useful confrontation yet. Do not
        // permanently consume the culprit's only chance to admit the truth.
        const needsEvidence=id==="reserve" && person.id===c.counterpartId && !c.clues.traces;
        if (!needsEvidence) c.questionedIds.push(person.id);
        const decisive=id==="reserve" && person.id===c.counterpartId && Boolean(c.clues.traces);
        const witness=id==="artworks" ? person.id===c.accuserId
            : person.id===c.accuserId;
        let newWitness=false;
        if (decisive) c.clues.admission=true;
        else if (witness || E.testSkill(["empathy","persuasion"],`${id}:question:${person.id}`)) {
            c.clues.witness=true;newWitness=true;
        }
        setup.GameTime.advance(30,{source:"art141:question"});
        E.syncTask(id);
        const key=decisive?"admission":(newWitness?"witness":"uncertain");
        E.note(id,`art141.${id}.question.${key}`,{name:E.name(person)});
        return key;
    };
    E.canResolveReserve = () => {
        const c=E.case("reserve");
        return E.isActive(c) && (Boolean(c.clues.admission)
            || (Boolean(c.clues.traces) && Boolean(c.clues.witness)));
    };
    E.compensationAvailable = () => {
        const inv=setup.Economy.inventory()||[];
        return inv.filter(id=>A.YARD_IDS.includes(id)).length>=3;
    };
    E.compensate = () => {
        const c=E.case("reserve");
        if (!E.isActive(c) || !A.atPublicBench() || !E.compensationAvailable()) return false;
        const materials=[];
        for(const id of A.YARD_IDS) {
            while(materials.length<3) {
                const index=setup.Inventory.findRemovableIndex(id);
                if(index<0 || setup.Inventory.removeAt(index,{silent:true})!==id) break;
                materials.push(id);
            }
        }
        if(materials.length!==3) { // defensive, valid inventory API normally guarantees these
            materials.forEach(id=>setup.Inventory.addItem(id,{silent:true}));
            return false;
        }
        // Three real parts leave the player's bag and are immediately used
        // by the studio to keep the interrupted work going. The *sequestered*
        // original three are restored when the case closes: no doubling of
        // communal stock, and no imaginary material creation.
        setup.GameTime.advance(15,{source:"art141:replace"});
        return E.finish("reserve","compensated");
    };
    E.canSearchMarek = () => {
        const c=E.case("artworks");
        return E.isActive(c) && E.clueCount(c)>=2 && !c.foundMarek;
    };
    E.findMarek = () => {
        const c=E.case("artworks"),marek=E.marek();
        if (!E.canSearchMarek() || State.passage!=="BastionLowerDistrict"
            || Number(setup.WorldState.locationId())!==10) return false;
        setup.GameTime.advance(45,{source:"art141:follow"});
        // A missing/unavailable Marek cannot be teleported or revived for a quest.
        // Instead, the real artworks can be found where he left his bundle.
        if (!marek?.alive || marek.state?.investigationMissing || marek.state?.expeditionAwayId
            || marek.state?.activity === "outsideBastion") {
            E.finish("artworks","stash");
            E.showText("art141.artworks.recover.stash",{},"art141.artworks.title");
            return true;
        }
        if(marek.state) {
            marek.state.currentLocation=10;
            marek.state.currentVenue=null;
            marek.state.activity="wandering";
        }
        c.foundMarek=true;
        setup.NPC.revealPublicName?.(marek);
        E.showMarek();
        return true;
    };
    E.recover = approach => {
        const c=E.case("artworks"),marek=E.marek();
        if(!E.isActive(c) || !c.foundMarek || !marek?.alive) return false;
        if(approach==="patient") {
            E.finish("artworks","kind");
            E.showText("art141.artworks.recover.kind",{},"art141.artworks.title");
        } else {
            E.finish("artworks","force");
            setup.Reputation.district.change(10,-1,"art141WorksRecoveredHarshly");
            E.showText("art141.artworks.recover.forceResult",{},"art141.artworks.title");
        }
        return true;
    };
    E.showText = (key,values={},titleKey) => {
        setup.GameModal.open(setup.t(titleKey||"art141.title"),content=>{
            setup.ContextEvents.paragraph(content,setup.t(key,values));
            const row=document.createElement("div");row.className="central-action-list";
            setup.DistrictUI.addButton(row,setup.t("context.event.continue"),()=>{
                setup.GameModal.close({silent:true});setup.LowerDistrict.refresh?.();
            });content.appendChild(row);
        },"art141-investigation-result");
    };
    E.showMarek = () => {
        setup.ContextEvents.openScene(setup.t("art141.artworks.title"),content=>{
            setup.ContextEvents.paragraph(content,setup.t("art141.artworks.findMarek"));
            const row=document.createElement("div");row.className="central-action-list context-event-actions";
            setup.ContextEvents.addButton(row,setup.t("art141.artworks.recover.patient"),()=>E.recover("patient"));
            setup.ContextEvents.addButton(row,setup.t("art141.artworks.recover.force"),()=>E.recover("force"),{className:"is-danger"});
            content.appendChild(row);
        },"art141-marek");
    };
    E.open = (id,instance) => {
        const c=E.start(id,instance);
        const name=E.name(E.actor(c.accuserId));
        setup.ContextEvents.openScene(setup.t(`art141.${id}.title`),content=>{
            setup.ContextEvents.paragraph(content,setup.t(`art141.${id}.opening`,{name}),"context-event-lead");
            const row=document.createElement("div");row.className="central-action-list context-event-actions";
            const finishChoice=(choice) => {
                let outcome=choice;
                if(choice==="inspect") {
                    const passed=E.inspect(id);
                    outcome=passed?"inspected":"inspectedFailed";
                } else if(choice==="question") {
                    E.question(id,c.accuserId);
                }
                const key=`art141.${id}.openingResult.${outcome}`;
                setup.ContextEvents.showResult(instance,{title:setup.t(`art141.${id}.title`),
                    text:setup.t(key),outcome, tone:outcome==="inspected"?"good":"neutral",
                    details:{investigationStarted:true}});
            };
            setup.ContextEvents.addButton(row,setup.t("art141.opening.inspect"),()=>finishChoice("inspect"));
            setup.ContextEvents.addButton(row,setup.t("art141.opening.question"),()=>finishChoice("question"));
            setup.ContextEvents.addButton(row,setup.t("art141.opening.wait"),()=>finishChoice("wait"));
            content.appendChild(row);
        },`art141-${id}`);
        return true;
    };
    E.renderStudio = content => {
        E.tick();
        if (!A.atPublicBench()) return;
        for(const id of E.IDS) {
            const c=E.case(id);
            if (!E.isActive(c)) continue;
            const section=document.createElement("section");section.className="district-actions central-action-group art141-case";
            const heading=document.createElement("h3");heading.textContent=setup.t(`art141.${id}.task.title`);
            section.appendChild(heading);
            const p=document.createElement("p");p.textContent=setup.t(`art141.${id}.panel`,{
                clues:E.clueCount(c),days:Math.max(0,c.deadlineDay-A.day())});section.appendChild(p);
            if (E.state().lastNote?.id===id && !setup.ActionResults.shouldHideInline(E.state().lastNote)) {
                const note=document.createElement("p");note.className="district-result central-result";
                note.textContent=setup.t(E.state().lastNote.key,E.state().lastNote.values||{});
                section.appendChild(note);
            }
            const row=document.createElement("div");row.className="central-action-list";
            setup.DistrictUI.addButton(row,setup.t("art141.action.inspect"),()=>{
                E.inspect(id);setup.LowerDistrict.refresh();
            },{disabled:c.inspectedDay===A.day()});
            S.present().filter(person=>!c.questionedIds.includes(person.id)).forEach(person=>{
                setup.DistrictUI.addButton(row,setup.t("art141.action.question",{name:E.name(person)}),()=>{
                    E.question(id,person.id);setup.LowerDistrict.refresh();
                });
            });
            if(id==="reserve") {
                if(E.canResolveReserve()) setup.DistrictUI.addButton(row,setup.t("art141.reserve.action.prove"),()=>{
                    E.finish(id,"proved");E.showText("art141.reserve.solved.proved");
                });
                setup.DistrictUI.addButton(row,setup.t("art141.reserve.action.repay"),()=>{
                    if(E.compensate()) E.showText("art141.reserve.solved.compensated");
                },{disabled:!E.compensationAvailable()});
            } else if(E.clueCount(c)>=2) {
                const note=document.createElement("p");note.textContent=setup.t("art141.artworks.lookOutside");
                section.appendChild(note);
            }
            section.appendChild(row);content.appendChild(section);
        }
    };
    E.renderLower = content => {
        E.tick();
        if(!E.canSearchMarek() || State.passage!=="BastionLowerDistrict") return;
        const section=document.createElement("section");section.className="district-actions central-action-group art141-case";
        const heading=document.createElement("h3");heading.textContent=setup.t("art141.artworks.task.title");
        const desc=document.createElement("p");desc.textContent=setup.t("art141.artworks.lookOutside");
        const row=document.createElement("div");row.className="central-action-list";
        setup.DistrictUI.addButton(row,setup.t("art141.artworks.search"),()=>E.findMarek());
        section.append(heading,desc,row);content.appendChild(section);
    };
    setup.ConversationProviders.register({id:"art141-artist-investigations",priority:44,
        actionGroups(person) {
            if(!S.isDialogueArtist(person)) return [];
            const actions=E.IDS.filter(id=>E.isActive(E.case(id))
                && !E.case(id).questionedIds.includes(person.id))
                .map(id=>({id:`art141:ask:${id}`,labelKey:`art141.${id}.ask` }));
            return actions.length?[{headingKey:"conversation.category.workplace",actions}]:[];
        },
        resolveAction(person,id) {
            if(!String(id).startsWith("art141:ask:")) return undefined;
            const kind=String(id).slice(11);
            if(!E.IDS.includes(kind)) return undefined;
            const status=E.question(kind,person.id);
            const note=E.state().lastNote;
            return {text:status&&note ? setup.t(note.key,note.values||{}) : setup.t("art141.unavailable")};
        }
    });
    if(setup.ContextEvents?.register) {
        for(const id of E.IDS) setup.ContextEvents.register({
            id:`studio_${id}_141`,family:"studio_investigations",weight:14,
            repeatPolicy:"once",difficultyTone:"neutral",
            trigger:{locationIds:[10],passages:["BastionLowerArtStudio"],sources:["time"]},
            isEligible:()=>E.eligible(id),createInstance:()=>E.createInstance(id),
            open:instance=>E.open(id,instance)
        });
    }
})();
