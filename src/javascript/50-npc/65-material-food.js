"use strict";
/* Food safety is another material incident in the same SocialFabric.
 * Causes live in EventLedger; scheduling lives in a SocialFabric stream.
 * Existing residents may be ill, investigate or remove a spoiled batch. No
 * invisible witnesses, forced quests, NPC spawning or new persistent root. */
(() => {
    const S=setup.SocialFabric;
    const oldGroups=S.actionGroups,oldAct=S.act,oldObserve=S.observeDisplayed;
    S.batchState=function(){
        const state=S.stream("neighborhoodFood036",{version:1,lastDay:0,nextBatchDay:0,batches:[]});
        if(!Array.isArray(state.batches))state.batches=[];
        return state;
    };
    S.batchRoll=key=>setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:food036:${key}`);
    S.foodBatch=id=>S.batchState().batches.find(b=>b.id===id)||null;
    S.foodBatchCause=b=>setup.EventLedger.findRecord(b?.id)?.truth?.cause||null;
    S.foodBatchSymptom=(b,id)=>setup.EventLedger.findRecord(`${b.id}:symptom:${id}`);
    S.foodBatchExpose=function(b,p,day){
        if(!S.present(p)||Number(p.homeLocation)!==b.locationId||p.state?.illness||p.state?.injury
            ||b.affectedIds.includes(p.id)||b.status!=="unsafe")return false;
        if(!S.record({id:`${b.id}:symptom:${p.id}`,source:"socialFabric021",family:"residentHealth",
            type:"foodBatchSymptoms",threadId:b.id,actorIds:[p.id],witnessIds:[p.id],
            knownTo:[],locationId:b.locationId,truth:{originId:b.id,day,symptom:"stomach"}}))return false;
        p.state.illness={type:"stomach",severity:25+Math.floor(S.batchRoll(`${b.id}:${p.id}:severity`)*14),
            remainingMinutes:2520+Math.floor(S.batchRoll(`${b.id}:${p.id}:duration`)*2520)};
        b.affectedIds.push(p.id);
        return true;
    };
    S.startFoodBatch=function(day,locationId=null,cause="poorStorage"){
        const state=S.batchState();
        if(state.batches.some(b=>b.status==="unsafe"||b.status==="quarantined"))return null;
        if(!["poorStorage","dirtyPreparation"].includes(cause))return null;
        const groups=[...new Set(setup.NPCState.population().map(p=>Number(p.homeLocation)))]
            .filter(id=>id>0&&(locationId==null||Number(locationId)===id))
            .map(id=>({id,people:S.waterResidents(id).filter(p=>!p.state?.illness&&!p.state?.injury)}))
            .filter(g=>g.people.length>=2);
        const mixed=groups.filter(g=>g.people.some(p=>Number(p.age)<18)&&g.people.some(p=>Number(p.age)>=18));
        const choices=mixed.length?mixed:groups;
        if(!choices.length)return null;
        const site=choices[Math.floor(S.batchRoll(`district:${day}`)*choices.length)];
        const people=site.people.slice().sort((a,b)=>a.id.localeCompare(b.id));
        // A spoiled batch affects two distinct eligible residents, sampled
        // without replacement. No fixed age quota and no first-ID bias:
        // two adults, two young residents, or a mixed pair are all possible.
        // All victims remain real local inhabitants and knowledge is private.
        const victims=[];
        for(let index=0;index<2&&index<people.length;index++) {
            const candidates=people.filter(p=>!victims.some(v=>v.id===p.id));
            const roll=S.batchRoll(`victim:${day}:${site.id}:${index}`);
            victims.push(candidates[Math.min(candidates.length-1,Math.floor(roll*candidates.length))]);
        }
        const id=`social021:foodBatch:${day}:${site.id}`;
        if(!S.record({id,source:"socialFabric021",family:"residentHealth",type:"spoiledFoodBatch",
            threadId:id,actorIds:victims.map(p=>p.id),witnessIds:[],knownTo:[],
            locationId:site.id,truth:{cause,locationId:site.id,unsafe:true}}))return null;
        const b={id,locationId:site.id,day,status:"unsafe",affectedIds:[],withdrawnDay:0,
            quarantinedDay:0,removedById:null};
        state.batches.push(b);state.batches=state.batches.slice(-8);
        for(const p of victims)S.foodBatchExpose(b,p,day);
        return b;
    };
    S.withdrawFoodBatch=function(b,actor,day,byPlayer=false){
        if(!b||!["unsafe","quarantined"].includes(b.status)||!S.present(actor)
            ||setup.EventLedger.has(`${b.id}:withdrawn`))return false;
        const record=S.record({id:`${b.id}:withdrawn`,source:"socialFabric021",family:"residentHealth",
            type:"spoiledBatchWithdrawn",threadId:b.id,actorIds:[actor.id],witnessIds:[actor.id],
            knownTo:byPlayer?["player"]:[],locationId:b.locationId,
            truth:{originId:b.id,byPlayer,actorId:actor.id,cause:S.foodBatchCause(b),day}});
        if(!record)return false;
        b.status="withdrawn";b.withdrawnDay=day;b.removedById=byPlayer?"player":actor.id;
        return true;
    };
    S.advanceFoodBatches=function(day){
        const state=S.batchState();
        if(Number(day)<=Number(state.lastDay||0))return 0;
        state.lastDay=day;
        if(!state.nextBatchDay)state.nextBatchDay=17+Math.floor(S.batchRoll("opening")*13);
        let count=0;
        if(!state.batches.some(b=>["unsafe","quarantined"].includes(b.status))
            &&day>=state.nextBatchDay){
            const cause=S.batchRoll(`cause:${day}`)<.56?"poorStorage":"dirtyPreparation";
            if(S.startFoodBatch(day,null,cause))count++;
            state.nextBatchDay=day+31+Math.floor(S.batchRoll(`next:${day}`)*20);
        }
        for(const b of state.batches){
            if(b.status==="unsafe"&&day>b.day&&day-b.day<=8
                &&S.batchRoll(`${b.id}:exposure:${day}`)<.36){
                const eligible=S.waterResidents(b.locationId).filter(p=>!p.state?.illness
                    &&!p.state?.injury&&!b.affectedIds.includes(p.id)).sort((a,c)=>a.id.localeCompare(c.id));
                if(eligible.length){const p=eligible[Math.floor(S.batchRoll(`${b.id}:patient:${day}`)*eligible.length)];
                    if(S.foodBatchExpose(b,p,day))count++;}
            }
            // An existing cook or storekeeper can recognise and dispose of the
            // unsafe batch; the player is not appointed sole problem-solver.
            if(["unsafe","quarantined"].includes(b.status)&&day-b.day>=4
                &&S.batchRoll(`${b.id}:withdraw:${day}`)<.27){
                const skilled=setup.NPCState.population().filter(p=>S.present(p)
                    &&Number(p.age)>=18&&["cook","storekeeper","vendor","server"].includes(p.occupation))
                    .sort((a,c)=>a.id.localeCompare(c.id));
                const locals=skilled.filter(p=>Number(p.homeLocation)===b.locationId
                    ||Number(p.workLocation)===b.locationId);
                const pool=locals.length?locals:skilled;
                const actor=pool.length ? pool[Math.min(pool.length-1,Math.floor(
                    S.batchRoll(`${b.id}:withdrawActor:${day}`)*pool.length))] : null;
                if(actor&&S.withdrawFoodBatch(b,actor,day))count++;
            }
            for(const id of b.affectedIds){
                const p=S.person(id);
                if(!S.present(p)||p.state?.illness?.type==="stomach"
                    ||setup.EventLedger.has(`${b.id}:recovery:${id}`))continue;
                if(S.record({id:`${b.id}:recovery:${id}`,source:"socialFabric021",family:"residentHealth",
                    type:"residentRecovered",threadId:b.id,actorIds:[id],witnessIds:[id],
                    knownTo:[],locationId:b.locationId,truth:{originId:b.id,day}}))count++;
            }
        }
        return count;
    };
    S.foodBatchAccount=function(person){
        if(!S.present(person)||person.state?.illness?.type!=="stomach")return null;
        return S.batchState().batches.slice().reverse().find(b=>b.affectedIds.includes(person.id)
            &&S.day()-b.day<=16&&S.foodBatchSymptom(b,person.id)
            &&!S.firsthand(S.foodBatchSymptom(b,person.id),person.id))||null;
    };
    S.foodBatchHeard=b=>Boolean(b&&b.affectedIds.some(id=>S.foodBatchSymptom(b,id)
        &&S.firsthand(S.foodBatchSymptom(b,id),id)));
    S.foodBatchInvestigation=function(person,phase){
        if(!S.present(person))return null;
        const location=Number(setup.WorldState.locationId());
        if(Number(person.homeLocation)!==location)return null;
        return S.batchState().batches.slice().reverse().find(b=>{
            if(b.locationId!==location||!S.foodBatchHeard(b)
                ||!["unsafe","quarantined"].includes(b.status))return false;
            const info=S.interventions().cases[b.id]||{};
            if(["storage","kitchen"].includes(phase))return !info.diagnosed
                &&Number(info.lastInspectionDay||0)!==S.day();
            if(phase==="quarantine")return b.status==="unsafe"
                &&Number(info.lastQuarantineDay||0)!==S.day();
            if(phase==="withdraw")return info.diagnosed
                &&Number(info.lastWithdrawDay||0)!==S.day();
            return false;
        })||null;
    };
    S.foodBatchRecovery=function(person){
        if(!S.present(person))return null;
        return S.batchState().batches.slice().reverse().find(b=>{
            const rec=setup.EventLedger.findRecord(`${b.id}:recovery:${person.id}`);
            return Boolean(rec&&b.affectedIds.includes(person.id)&&S.day()-rec.day<=45
                &&!S.firsthand(rec,person.id));
        })||null;
    };
    // A local problem can limit household reserves and raise local prices.
    // Neither effect confiscates player-owned flasks or invents district-wide
    // stock: the player inventory is not the community water reserve.
    S.localMaterialStress=function(locationId,sector,day=S.day()){
        const id=Number(locationId);
        if(!Number.isFinite(id)||id<=0)return null;
        if(sector==="water")return S.waterState().incidents.slice().reverse().find(b=>
            b.locationId===id&&day>=b.day&&(b.status==="faulty"
                ||(b.status==="repaired"&&Number(b.repairedDay)>0&&day<Number(b.repairedDay))))||null;
        if(sector==="food")return S.batchState().batches.slice().reverse().find(b=>
            b.locationId===id&&day>=b.day&&(b.status==="unsafe"||b.status==="quarantined"
                ||(b.status==="withdrawn"&&day-b.withdrawnDay<=2)))||null;
        return null;
    };
    S.localMaterialPressure=function(person,day){
        if(!person||Number(person.age)<18||!S.present(person))return null;
        const locationId=Number(person.homeLocation);
        const water=S.localMaterialStress(locationId,"water",day);
        const food=S.localMaterialStress(locationId,"food",day);
        if(!water&&!food)return null;
        const waterLoss=water&&S.batchRoll(`${water.id}:${person.id}:${day}:reserve-water`)<.46?1:0;
        const foodLoss=food&&S.batchRoll(`${food.id}:${person.id}:${day}:reserve-food`)<.34?1:0;
        const cashDelta=(water||food)&&S.batchRoll(`${person.id}:${day}:replacement-cost`)<.27?-1:0;
        if(!waterLoss&&!foodLoss&&!cashDelta)return null;
        return {kind:"localSanitation",effectId:water?.id||food?.id,source:"sanitation",
            day,severity:1,cashDelta,foodLoss,waterLoss,foodGain:0,waterGain:0};
    };
    S.actionGroups=function(person){
        const groups=oldGroups(person);
        const actions=[];
        const sick=S.foodBatchAccount(person);
        if(sick)actions.push({id:`social021:batchAsk:${sick.id}`,labelKey:"social021.batchAsk",cssClass:"is-discussion"});
        const recovery=S.foodBatchRecovery(person);
        if(recovery)actions.push({id:`social021:batchRecovery:${recovery.id}`,labelKey:"social021.batchRecovery",cssClass:"is-discussion"});
        for(const [phase,action,key] of [["storage","batchStorage","batchStorage"],
            ["kitchen","batchKitchen","batchKitchen"],["quarantine","batchQuarantine","batchQuarantine"],
            ["withdraw","batchWithdraw","batchWithdraw"]]){
            const incident=S.foodBatchInvestigation(person,phase);
            if(incident)actions.push({id:`social021:${action}:${incident.id}`,labelKey:`social021.${key}`,cssClass:"is-discussion"});
        }
        if(actions.length){
            if(groups.length)groups[0].actions.push(...actions);
            else groups.push({headingKey:"conversation.category.discussion",actions});
        }
        return groups;
    };
    S.act=function(person,actionId){
        const match=/^social021:(batchAsk|batchRecovery|batchStorage|batchKitchen|batchQuarantine|batchWithdraw):(.+)$/.exec(String(actionId));
        if(!match)return oldAct(person,actionId);
        const [,action,id]=match;
        if(!S.present(person))return {text:setup.t("social021.unavailable"),chronicle:false};
        const phaseMap={batchStorage:"storage",batchKitchen:"kitchen",batchQuarantine:"quarantine",batchWithdraw:"withdraw"};
        const b=action==="batchAsk"?S.foodBatchAccount(person)
            :action==="batchRecovery"?S.foodBatchRecovery(person)
                :S.foodBatchInvestigation(person,phaseMap[action]);
        if(!b||b.id!==id)return {text:setup.t("social021.unavailable"),chronicle:false};
        const meta={phase:action,id,speaker:person.id,day:S.day(),locationId:Number(setup.WorldState.locationId()),observed:false};
        if(action==="batchAsk")return {text:setup.t("social021.batchSymptoms"),chronicle:false,_social021:meta};
        if(action==="batchRecovery")return {text:setup.t("social021.batchRecovered"),chronicle:false,_social021:meta};
        const skill=key=>Number(setup.CharacterCreation?.effectiveSkillValue?.(key)||0);
        if(action==="batchStorage"||action==="batchKitchen"){
            const correct=action==="batchStorage"?"poorStorage":"dirtyPreparation";
            const chance=setup.Utils.clamp(.12+skill("preservation")*.15+skill("medicine")*.07
                +skill("observation")*.09+skill("reasoning")*.07,.08,.92);
            meta.identified=S.foodBatchCause(b)===correct&&S.batchRoll(`${id}:diagnosis:${S.day()}:${action}`)<chance;
            return {text:setup.t(meta.identified?(action==="batchStorage"?"social021.batchStorageFound":"social021.batchKitchenFound")
                :"social021.batchInconclusive"),chronicle:false,_social021:meta};
        }
        const chance=action==="batchQuarantine"
            ?setup.Utils.clamp(.18+skill("persuasion")*.12+skill("observation")*.07+.04*skill("streetwise"),.08,.90)
            :setup.Utils.clamp(.12+skill("preservation")*.16+skill("crafting")*.09+.04*skill("persuasion"),.08,.92);
        meta.success=S.batchRoll(`${id}:${action}:${S.day()}`)<chance;
        return {text:setup.t(action==="batchQuarantine"
            ?(meta.success?"social021.batchIsolated":"social021.batchIsolationFailed")
            :(meta.success?"social021.batchRemoved":"social021.batchRemovalFailed")),
            chronicle:false,_social021:meta};
    };
    S.observeFoodBatchRendered=function(result,visibleText,person,meta){
        if(!S.wasRenderedTo({result,visibleText,renderedPerson:person,meta,speakerId:meta.speaker}))return false;
        const b=S.foodBatch(meta.id),speaker=S.person(meta.speaker);
        if(!b||!S.present(speaker)||Number(meta.day)!==S.day())return false;
        if(meta.phase==="batchRecovery"){
            const rec=setup.EventLedger.findRecord(`${b.id}:recovery:${speaker.id}`);
            if(!rec||!S.foodBatchRecovery(speaker))return false;
            const ok=S.publishSpoken({eventId:rec.id,perception:{firsthand:true,sourceId:speaker.id,
                key:"social021.batchRecovered",level:1},namedIds:[]});
            if(ok)meta.observed=true;
            return Boolean(ok);
        }
        if(meta.phase==="batchAsk"){
            const symptom=S.foodBatchSymptom(b,speaker.id);
            if(!S.foodBatchAccount(speaker)||!symptom)return false;
            const ok=S.publishSpoken({eventId:symptom.id,perception:{firsthand:true,
                sourceId:speaker.id,key:"social021.batchSymptoms",level:1},namedIds:[]});
            if(ok)meta.observed=true;
            return Boolean(ok);
        }
        if(!S.foodBatchHeard(b)||Number(setup.WorldState.locationId())!==b.locationId
            ||Number(speaker.homeLocation)!==b.locationId||!["unsafe","quarantined"].includes(b.status))return false;
        const cases=S.interventions().cases,info=cases[b.id]||{};
        if(["batchStorage","batchKitchen"].includes(meta.phase)){
            if(info.diagnosed||Number(info.lastInspectionDay||0)===S.day())return false;
            const observedCause=meta.phase==="batchStorage"?"poorStorage":"dirtyPreparation";
            if(meta.identified&&S.foodBatchCause(b)!==observedCause)return false;
            if(!S.record({id:`${b.id}:inspection:${S.day()}`,source:"socialFabric021",family:"residentHealth",
                type:"foodBatchInspection",threadId:b.id,actorIds:[speaker.id],witnessIds:[speaker.id],
                knownTo:["player"],locationId:b.locationId,
                truth:{originId:b.id,identified:meta.identified,cause:meta.identified?observedCause:"unconfirmed"}}))return false;
            info.diagnosed=Boolean(meta.identified);info.diagnosedCause=meta.identified?observedCause:null;
            info.lastInspectionDay=S.day();cases[b.id]=info;meta.observed=true;return true;
        }
        if(meta.phase==="batchQuarantine"){
            if(b.status!=="unsafe"||Number(info.lastQuarantineDay||0)===S.day())return false;
            if(meta.success){
                if(!S.record({id:`${b.id}:quarantined`,source:"socialFabric021",family:"residentHealth",
                    type:"foodBatchQuarantined",threadId:b.id,actorIds:[speaker.id],witnessIds:[speaker.id],
                    knownTo:["player"],locationId:b.locationId,truth:{originId:b.id,day:S.day()}}))return false;
                b.status="quarantined";b.quarantinedDay=S.day();
            }
            info.lastQuarantineDay=S.day();cases[b.id]=info;meta.observed=true;return true;
        }
        if(meta.phase==="batchWithdraw"){
            if(!info.diagnosed||info.diagnosedCause!==S.foodBatchCause(b)
                ||Number(info.lastWithdrawDay||0)===S.day())return false;
            if(meta.success){
                if(!S.withdrawFoodBatch(b,speaker,S.day(),true))return false;
                setup.SocialActions.changeRelation(speaker,{trust:5,respect:2,familiarity:2},{ignoreSocialCaps:true});
                setup.NPCMemory.record(speaker,{source:b.id,type:"spoiledBatchRemoved",
                    valence:1,weight:6,tags:["food","health","help"]});
            }
            info.lastWithdrawDay=S.day();cases[b.id]=info;meta.observed=true;return true;
        }
        return false;
    };
    S.observeDisplayed=function(result,text,person){
        if(String(result?._social021?.phase||"").startsWith("batch"))
            return S.observeFoodBatchRendered(result,text,person,result._social021);
        return oldObserve(result,text,person);
    };
    const translations={
        en:{batchAsk:"Ask about the recent stomach illness",batchSymptoms:"'Several of us got sick after the same meal. The food, maybe. Or something else, I don't know.'",batchRecovery:"Ask whether the stomach trouble has passed",batchRecovered:"'The stomach trouble has finally passed. I still wonder what was wrong with that food.'",batchStorage:"Inspect how the rations were stored (Preservation, Observation)",batchKitchen:"Inspect the meal preparation (Medicine, Reasoning)",batchQuarantine:"Ask to hold the suspect batch (Persuasion, Streetwise)",batchWithdraw:"Dispose of the unsafe batch (Preservation, Crafting)",batchStorageFound:"These rations were stored badly: the smell alone tells you, and the mould is plain to see.",batchKitchenFound:"The storage was fine. The worktops, on the other hand, are filthy. This batch is dangerous.",batchInconclusive:"Nothing on this end explains the stomach trouble.",batchIsolated:"The suspect rations go to the back of the store, set apart. Nobody eats from them until it's clear.",batchIsolationFailed:"The kitchen staff shrug: without proof, the batch stays where it is. For today, at least.",batchRemoved:"The spoiled rations are pulled and thrown out. The sick will still take a while to recover.",batchRemovalFailed:"You can't get those rations pulled today. They stay in circulation."},
        fr:{batchAsk:"Lui demander ce qui lui a donn\u00e9 mal au ventre",batchSymptoms:"« On est plusieurs à avoir été malades après le même repas. La nourriture, peut-être. Ou autre chose, j'en sais rien. »",batchRecovery:"Lui demander si son mal de ventre est passé",batchRecovered:"\u00ab Je vais enfin mieux. Mais je me demande toujours ce qu'il y avait dans ce repas. \u00bb",batchStorage:"Examiner la conservation des rations (Conservation, Observation)",batchKitchen:"Examiner la pr\u00e9paration du repas (M\u00e9decine, Raisonnement)",batchQuarantine:"Faire mettre les rations suspectes de c\u00f4t\u00e9 (Persuasion, Connaissance de la rue)",batchWithdraw:"Retirer les rations impropres (Conservation, Artisanat)",batchStorageFound:"Ces rations ont été mal conservées : l'odeur suffit, et la moisissure se voit à l'œil nu.",batchKitchenFound:"La conservation tenait la route. Les plans de travail, eux, sont crasseux. Ce lot est dangereux.",batchInconclusive:"Rien, de ce côté-là, n'explique les maux de ventre.",batchIsolated:"Les rations suspectes partent au fond de la réserve, à l'écart. Personne n'en mangera tant qu'on ne saura pas.",batchIsolationFailed:"Le personnel des cuisines hausse les épaules : sans preuve, le lot reste où il est. Pour aujourd'hui, en tout cas.",batchRemoved:"Les rations avariées sont retirées et jetées. Les malades, eux, mettront encore un moment à se remettre.",batchRemovalFailed:"Vous n'arrivez pas à faire retirer ces rations aujourd'hui. Elles restent en distribution."},
        es:{batchAsk:"Preguntarle por el malestar de est\u00f3mago",batchSymptoms:"«Varios nos pusimos malos después de la misma comida. La comida, quizá. O algo más, yo qué sé».",batchRecovery:"Preguntarle si se le ha pasado el dolor de estómago",batchRecovered:"\u00abLos problemas de est\u00f3mago por fin han terminado. Todav\u00eda me pregunto qu\u00e9 fue exactamente lo que sali\u00f3 mal con aquella comida\u00bb.",batchStorage:"Examinar la conservaci\u00f3n de las raciones (Conservaci\u00f3n, Observaci\u00f3n)",batchKitchen:"Inspeccionar la preparaci\u00f3n de la comida (Medicina, Razonamiento)",batchQuarantine:"Pedir que aparten el lote sospechoso (Persuasi\u00f3n, Calle)",batchWithdraw:"Retirar las raciones inseguras (Conservaci\u00f3n, Artesan\u00eda)",batchStorageFound:"Estas raciones se conservaron mal: basta con el olor, y el moho se ve a simple vista.",batchKitchenFound:"La conservación era correcta. Las encimeras, en cambio, están mugrientas. Este lote es peligroso.",batchInconclusive:"Nada por este lado explica los dolores de estómago.",batchIsolated:"Las raciones sospechosas van al fondo del almacén, apartadas. Nadie las comerá hasta que se aclare.",batchIsolationFailed:"El personal de cocina se encoge de hombros: sin pruebas, el lote se queda donde está. Al menos por hoy.",batchRemoved:"Las raciones estropeadas se retiran y se tiran. Los enfermos aún tardarán un tiempo en recuperarse.",batchRemovalFailed:"Hoy no consigues que retiren esas raciones. Siguen repartiéndose."},
        hu:{batchAsk:"R\u00e1k\u00e9rdezni a gyomorpanaszokra",batchSymptoms:"„Többen rosszul lettünk ugyanazután az étkezés után. Talán az étel. Vagy valami más, nem tudom.”",batchRecovery:"Megkérdezni, elmúltak-e a gyomorpanaszai",batchRecovered:"\u201eV\u00e9gre rendbe j\u00f6ttem, de m\u00e9g mindig nem tudom, mi volt a baj azzal az \u00e9tellel.\u201d",batchStorage:"Megvizsg\u00e1lni az adagok t\u00e1rol\u00e1s\u00e1t (Tart\u00f3s\u00edt\u00e1s, Megfigyel\u00e9s)",batchKitchen:"Megvizsg\u00e1lni az \u00e9tel elk\u00e9sz\u00edt\u00e9s\u00e9t (Orvosl\u00e1s, K\u00f6vetkeztet\u00e9s)",batchQuarantine:"K\u00e9rni a gyan\u00fas adagok elk\u00fcl\u00f6n\u00edt\u00e9s\u00e9t (Meggy\u0151z\u00e9s, Utcaismeret)",batchWithdraw:"Kivonni a vesz\u00e9lyes adagokat (Tart\u00f3s\u00edt\u00e1s, K\u00e9zm\u0171vess\u00e9g)",batchStorageFound:"Ezeket az adagokat rosszul tárolták: már a szaguk elárulja, és a penész szabad szemmel is látszik.",batchKitchenFound:"A tárolással nem volt baj. A munkalapok viszont mocskosak. Ez a tétel veszélyes.",batchInconclusive:"Ezen a ponton semmi sem magyarázza a gyomorpanaszokat.",batchIsolated:"A gyanús adagok a raktár hátsó részébe kerülnek, külön. Senki sem eszik belőlük, amíg ki nem derül, mi a helyzet.",batchIsolationFailed:"A konyhai dolgozók vállat vonnak: bizonyíték nélkül a tétel marad, ahol van. Legalábbis ma.",batchRemoved:"A romlott adagokat kivonják és kidobják. A betegeknek még kell egy kis idő a felépüléshez.",batchRemovalFailed:"Ma nem sikerül kivonatni ezeket az adagokat. Továbbra is kiosztják őket."}
    };
    for(const [lang,items] of Object.entries(translations))for(const [k,value] of Object.entries(items))
        setup.translations[lang][`social021.${k}`]=value;
})();
