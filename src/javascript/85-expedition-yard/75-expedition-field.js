/* v0.3.64: official expedition adapter. The field engine has no direct world
 * writes; a serializable checkpoint is the authoritative in-flight state.
 * Existing v3 expeditions without field364 still finish via the old resolver. */
(() => {
    "use strict";
    const Y=setup.ExpeditionYard,P=setup.ExpeditionLab,N=P.narrative362,C=P.companions363;
    const F=Y.Field364={};
    const labels={
        title:{fr:"Expédition",en:"Expedition",es:"Expedición",hu:"Expedíció"},
        real:{fr:"Expédition réelle : vos décisions auront des conséquences au Bastion.",en:"Live expedition: your decisions will have consequences in the Bastion.",es:"Expedición real: tus decisiones tendrán consecuencias en el Bastión.",hu:"Valódi expedíció: döntéseidnek következményei lesznek a Bástyában."},
        resume:{fr:"Reprendre l'expédition",en:"Resume expedition",es:"Reanudar expedición",hu:"Expedíció folytatása"},
        save:{fr:"Sauvegardes",en:"Saves",es:"Partidas guardadas",hu:"Mentések"},
        report:{fr:"Carnet de route",en:"Journey journal",es:"Diario de ruta",hu:"Útinapló"},
        pay:{fr:"Solde prévue",en:"Expected pay",es:"Paga prevista",hu:"Várható fizetség"},
        duration:{fr:"Durée totale du voyage (trajets inclus)",en:"Total trip duration (travel included)",es:"Duración total del viaje (trayectos incluidos)",hu:"Az út teljes időtartama (utazással együtt)"},
        error:{fr:"L'expédition ne peut pas être reprise : la sauvegarde de terrain est invalide.",en:"This expedition cannot be resumed: the field checkpoint is invalid.",es:"No se puede reanudar: el punto de control de campo no es válido.",hu:"Az expedíció nem folytatható: érvénytelen terepi mentés."},
        recoveryHelp:{fr:"Les données existantes ne sont pas effacées. Rechargez une sauvegarde intacte ou restaurez la copie de secours de cette étape si elle est disponible. Aucune récompense ni conséquence ne sera appliquée tant que la reprise n'est pas valide.",en:"Existing data has not been erased. Load an intact save or restore the backup copy of this step if available. No rewards or consequences will be applied until the run can be resumed safely.",es:"No se han borrado los datos existentes. Carga una partida intacta o restaura la copia de seguridad de este paso si está disponible. No se aplicarán recompensas ni consecuencias hasta que se pueda reanudar la expedición.",hu:"A meglévő adatok nem törlődtek. Tölts be egy sértetlen mentést, vagy állítsd vissza e lépés biztonsági másolatát, ha elérhető. A biztonságos folytatásig nem lépnek életbe jutalmak vagy következmények."},
        restoreBackup:{fr:"Restaurer la copie de secours de cette étape",en:"Restore this step's backup copy",es:"Restaurar la copia de seguridad de este paso",hu:"E lépés biztonsági másolatának visszaállítása"},
        noBackup:{fr:"Aucune copie de secours fiable pour cette étape. Utilisez une sauvegarde antérieure intacte.",en:"No reliable backup copy for this step. Load an intact earlier save.",es:"No hay una copia de seguridad fiable de este paso. Carga una partida anterior intacta.",hu:"Ehhez a lépéshez nincs megbízható biztonsági másolat. Tölts be egy korábbi sértetlen mentést."},
        exportDiagnostic:{fr:"Exporter le diagnostic de terrain (local)",en:"Export field diagnostic (local)",es:"Exportar diagnóstico de campo (local)",hu:"Terepi diagnosztika exportálása (helyben)"},
        diagnosticUnavailable:{fr:"Le téléchargement local n'est pas disponible ici. Vos sauvegardes restent accessibles.",en:"Local download is unavailable here. You can still access your saves.",es:"La descarga local no está disponible aquí. Aún puedes acceder a tus partidas guardadas.",hu:"Itt nem érhető el a helyi letöltés. A mentéseid továbbra is elérhetők."},
        material:{fr:"Bilan matériel",en:"Material result",es:"Resultado material",hu:"Anyagi eredmény"},
        captives:{fr:"Captifs du manifeste : livrés / libérés ou échappés / ramenés / sous garde",en:"Manifest captives: delivered / freed or escaped / returned / still held",es:"Cautivos del manifiesto: entregados / liberados o huidos / devueltos / bajo custodia",hu:"A jegyzék foglyai: átadott / kiszabadult / visszahozott / őrizetben"},
        risk:{fr:"Difficulté du manifeste",en:"Manifest difficulty",es:"Dificultad del manifiesto",hu:"A küldetés nehézsége"},
        hour:{fr:"Temps sur le terrain",en:"Time in the field",es:"Tiempo sobre el terreno",hu:"Terepen töltött idő"},
        missionIntro:{fr:"Le Bastion est derrière vous.",en:"The Bastion is behind you.",es:"El Bastión queda atrás.",hu:"A Bástya már mögöttetek van."},
        incapacitated:{fr:"Le groupe ne peut plus poursuivre. Il faut regagner le Bastion en urgence.",en:"The group cannot continue. An emergency return is necessary.",es:"El grupo no puede continuar. Es necesario un regreso de emergencia.",hu:"A csoport nem tud továbbhaladni. Vészhelyzeti visszatérés szükséges."},
        returnRescue:{fr:"Retour d'urgence",en:"Emergency return",es:"Regreso de emergencia",hu:"Vészhelyzeti visszatérés"}
    };
    F.label=key=>labels[key]?.[P.locale()]||labels[key]?.en||key;
    const raw=()=>setup.WorldState.get("expeditionYard",null);
    F.current=()=>raw()?.activeRun||null;
    const entryFor=run=>raw()?.expeditionCalendar?.expeditions?.find(e=>e.id===run?.entryId)||null;
    const copy=x=>JSON.parse(JSON.stringify(x));
    const number=(x,fallback=0)=>Number.isFinite(Number(x))?Number(x):fallback;
    const bounded=(x,min,max)=>Math.max(min,Math.min(max,x));
    const good=o=>o==="exceptional"||o==="success";
    let lastCheckpoint=null,lastChecksum=null;
    // WeakMap holds rendered choices and references live actors; serialize only
    // the pending exchange and restore actor identity. Tile lookup must alias tiles.
    F.encode=r=>{
        const s=r.companions363,d=r.pending&&s.current.get(r.pending);
        const candidate=x=>x?{...x,c:x.c.id}:null;
        const pendingConversation=d?{...d,primary:candidate(d.primary),second:candidate(d.second)}:null;
        const record={...r,tileByKey:undefined,mapKeyset:undefined,companions363:{...s,current:undefined,spoken:[...s.spoken],usedLines:[...s.usedLines],pairs:[...s.pairs]},pendingConversation};
        return JSON.stringify(record);
    };
    // Distinguish an old run (no field property) from a damaged field run
    // (including null or an empty string). Never send the latter through the
    // legacy resolver: it would grant unrelated outcomes and release the crew.
    F.hasCheckpoint=run=>!!run&&(Object.hasOwn(run,"field364")||Object.hasOwn(run,"fieldRecovery381")||Object.hasOwn(run,"fieldChecksum381"));
    const record=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
    const requireField=(ok,reason)=>{if(!ok)throw new Error("Invalid expedition field checkpoint: "+reason);};
    F.decode=(serialized,entryId,entry)=>{
        requireField(typeof serialized==="string"&&serialized.length>0,"empty data");
        const r=JSON.parse(serialized);
        requireField(record(r)&&r.official364===entryId&&P.MISSIONS.some(m=>m.id===r.missionId&&m.mode===r.mode),"identity/mission");
        requireField(r.fieldSchema381===undefined||r.fieldSchema381===1,"unsupported version");
        requireField(!entry||entry.manifestId===r.missionId,"manifest mismatch");
        // v0.3.93: manifests seat up to 7 residents (crew [4, 7]) besides the player;
        // the old cap of 6 made a full crew's checkpoint unreadable after departure.
        requireField(Array.isArray(r.crew)&&r.crew.length>=2&&r.crew.length<=8&&r.crew[0]?.id===0&&new Set(r.crew.map(c=>c?.id)).size===r.crew.length,"crew");
        for(const c of r.crew){
            requireField(record(c)&&Number.isInteger(c.id)&&["fit","injured","safe","waiting","dead","gone"].includes(c.status),"crew status");
            if(c.id!==0)requireField(record(c.profile363)&&typeof c.profile363.sourceId==="string"&&!c.profile363.fictional&&record(c.profile363.relation)&&record(c.profile363.initial)&&Array.isArray(c.profile363.links),"crew profile");
        }
        if(entry){const ids=r.crew.slice(1).map(c=>c.profile363.sourceId);requireField(ids.length===(entry.crewIds||[]).length&&ids.every((id,i)=>id===entry.crewIds[i]),"roster mismatch");}
        requireField(Number.isInteger(r.seed)&&Number.isInteger(r.difficulty)&&r.difficulty>=0&&r.difficulty<=3&&["outbound","delivery","return","completed"].includes(r.phase)&&typeof r.ended==="boolean","progress");
        requireField([r.hours,r.estimatedHours364,r.stress,r.eventsSeen,r.quota].every(Number.isFinite)&&Array.isArray(r.notes)&&Array.isArray(r.learn364)&&Array.isArray(r.playerHazards364)&&record(r.skills364),"field values");
        const n=r.narrative362,s=r.companions363;
        requireField(record(n)&&Array.isArray(n.logs)&&Array.isArray(n.queue)&&Number.isFinite(n.materialsLost),"narrative");
        requireField(record(s)&&[s.spoken,s.usedLines,s.pairs,s.records,s.echoes,s.last].every(Array.isArray)&&s.pairs.every(p=>Array.isArray(p)&&p.length===2),"companions");
        requireField(r.pending===null||(record(r.pending)&&Array.isArray(r.pending.choices)&&r.pending.choices.length>0&&r.pending.choices.every(c=>record(c)&&typeof c.id==="string")),"pending encounter");
        if(r.mode==="hex"){
            requireField(Array.isArray(r.tiles)&&r.tiles.length>0&&record(r.position)&&Number.isInteger(r.position.q)&&Number.isInteger(r.position.r)&&Array.isArray(r.visited),"map");
            requireField(r.tiles.every(t=>record(t)&&typeof t.key==="string"&&Number.isInteger(t.q)&&Number.isInteger(t.r)&&t.key===`${t.q},${t.r}`)&&new Set(r.tiles.map(t=>t.key)).size===r.tiles.length,"tiles");
            r.tileByKey=Object.fromEntries(r.tiles.map(t=>[t.key,t]));r.mapKeyset=new Set(r.tiles.map(t=>t.key));
            requireField(r.mapKeyset.has(r.truckKey)&&r.mapKeyset.has(`${r.position.q},${r.position.r}`)&&r.visited.every(k=>r.mapKeyset.has(k)),"position");
        }else requireField(Array.isArray(r.roadEvents)&&Array.isArray(r.routeBiomes),"road");
        s.current=new WeakMap();s.spoken=new Set(s.spoken);s.usedLines=new Set(s.usedLines);s.pairs=new Map(s.pairs);s.busy=false;
        if(r.pendingConversation){
            requireField(!!r.pending,"orphaned dialogue");
            const d=r.pendingConversation, candidate=x=>x?{...x,c:r.crew.find(c=>c.id===x.c)}:null;
            const primary=candidate(d.primary),second=candidate(d.second);
            requireField(primary?.c&&(!second||second.c),"missing dialogue companion");
            s.current.set(r.pending,{...d,primary,second});
        }
        delete r.pendingConversation;
        return r;
    };
    // Same-step mirror, never a previous step. Field choices are provisional
    // until return; restoring the exact saved step must not reroll anything.
    const checksum=serialized=>setup.RNG.hash(serialized);
    F.writeCheckpoint=(run,serialized)=>{
        run.field364=serialized;run.fieldChecksum381=checksum(serialized);
        run.fieldRecovery381={entryId:run.entryId,checkpoint:serialized,checksum:run.fieldChecksum381};
        lastCheckpoint=serialized;lastChecksum=run.fieldChecksum381;
    };
    F.decodeRun=(run,entry)=>{
        requireField(F.hasCheckpoint(run)&&entry&&entry.id===run.entryId,"missing manifest");
        if(run.fieldChecksum381!==undefined)requireField(typeof run.field364==="string"&&checksum(run.field364)===run.fieldChecksum381,"checksum");
        return F.decode(run.field364,run.entryId,entry);
    };
    F.backupFor=(run,entry)=>{
        if(!run||!entry||entry.status!=="playerActive"||run.finalizing364||run.fieldEffects364||entry.crewResolutionApplied)return null;
        const b=run.fieldRecovery381;
        if(!b||b.entryId!==run.entryId||typeof b.checkpoint!=="string"||checksum(b.checkpoint)!==b.checksum)return null;
        // If a primary checksum survives, the backup must represent that same step.
        if(run.fieldChecksum381!==undefined&&b.checksum!==run.fieldChecksum381)return null;
        try{return F.decode(b.checkpoint,run.entryId,entry);}catch(_){return null;}
    };
    F.restoreBackup=(run,entry)=>{
        if(run!==F.current()||entry!==entryFor(run)||!F.backupFor(run,entry))return false;
        // The current checkpoint may have become valid after a load. Do not
        // replace it, even with an older recovery button that is still mounted.
        try{F.decodeRun(run,entry);return false;}catch(_){}
        F.writeCheckpoint(run,run.fieldRecovery381.checkpoint);F.detach();
        if(setup.SaveSystem)setup.SaveSystem.commitActiveState();
        return F.open(run,entry)!==false;
    };
    F.diagnostic=(run,entry)=>JSON.stringify({gameVersion:setup.GAME_VERSION,entryId:run?.entryId,manifestId:entry?.manifestId,checkpoint:run?.field364,checksum:run?.fieldChecksum381,backup:run?.fieldRecovery381,finalizing:!!run?.finalizing364,fieldEffectsApplied:!!run?.fieldEffects364},null,2);
    F.downloadDiagnostic=(run,entry)=>{
        if(typeof Blob!=="function"||typeof URL==="undefined"||typeof URL.createObjectURL!=="function"||typeof document==="undefined")return false;
        const link=document.createElement("a"),url=URL.createObjectURL(new Blob([F.diagnostic(run,entry)],{type:"application/json"}));
        link.href=url;link.download="SOUPIR-expedition-recovery.json";link.style.display="none";document.body.appendChild(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),15000);return true;
    };
    F.openRecovery=(run,entry)=>{
        F.detach();
        return setup.GameModal.open(F.label("title"),content=>{
            content.append(P.el("p","",F.label("error")),P.el("p","",F.label("recoveryHelp")));
            const actions=P.el("div","central-action-list");content.append(actions);
            if(F.backupFor(run,entry))actions.append(P.button(F.label("restoreBackup"),()=>F.restoreBackup(run,entry),"central-action expedition-recovery-restore381"));
            else content.append(P.el("p","",F.label("noBackup")));
            // SugarCube's native save menu remains available even with a locked
            // expedition. Do not commit the invalid state just to view it.
            actions.append(P.button(F.label("save"),()=>document.querySelector("#menu-item-saves a")?.click(),"central-action expedition-recovery-saves381"));
            actions.append(P.button(F.label("exportDiagnostic"),()=>{if(!F.downloadDiagnostic(run,entry))content.append(P.el("p","",F.label("diagnosticUnavailable")));},"central-action expedition-recovery-export381"));
        },"expedition-run-modal expedition-recovery381",null,{locked:true,readOnly:true});
    };
    F.initialize=(run,entry)=>{
        const risk=Y.entryDefinition(entry).risk;
        const difficulty=({low:0,medium:1,high:2,extreme:3,lethal:3,coercion:3})[risk]??1;
        const people=[...new Set(entry.crewIds||[])].map(Y.entryPerson).filter(p=>p&&p.alive!==false);
        if(!people.length)throw new Error("No real expedition crew");
        // Clear an independent TEST before mounting a live expedition.
        if(P.overlay&&!P.active?.official364){P.overlay.remove();P.overlay=null;}
        const originalSeed=P.newSeed;
        let r;
        // The manifest identifier is shared between campaigns. Use the saved
        // campaign seed as well, without consuming the campaign RNG stream.
        const fieldSeed=setup.RNG.hash(`${setup.RNG.ensure().seed}:field365:${entry.id}`)||1;
        try{P.newSeed=()=>fieldSeed;r=P.start(entry.manifestId,difficulty,people);}finally{P.newSeed=originalSeed;}
        r.fieldSeed365=fieldSeed;
        if(!r)throw new Error("Missing field mission "+entry.manifestId);
        r.official364=entry.id;r.estimatedHours364=Math.max(1,number(entry.estimatedHours,1));
        r.skills364=Object.fromEntries((setup.CharacterCreation.data.skills||[]).map(s=>[s.id,setup.CharacterCreation.effectiveSkillValue(s.id)]));
        r.toolBonuses366=Object.fromEntries((setup.CharacterCreation.data.skills||[]).map(s=>[s.id,setup.Items.activeToolSkillBonus(s.id)]).filter(([,v])=>v>0));
        r.policy364=number(setup.CouncilHouse?.policyExpeditionDifficultyDelta?.());r.stance364=number(Y.burnerStanceModifier());
        r.learn364=[];r.playerHazards364=[];
        if(entry.manifestId==="burnerTribute"){
            const cargo=entry.tributeCargo||{personIds:[]};const total=(cargo.personIds||[]).length;
            r.narrative362.tributeCounts={minorWorkers:number(cargo.minorWorkers),adultLaborers:number(cargo.adultLaborers),adultWomen:number(cargo.adultWomen)};
            r.narrative362.tribute={total,held:total,delivered:0,freed:0,returned:0};if(!total)r.cargo=0;
        }
        // Reserve the entire roster for the duration. No world time passes
        // during local decisions; the real return time is fixed before the clock advances.
        entry.returnAbsolute=entry.actualDepartureAbsolute+Math.max(60,r.estimatedHours364*60);
        r.fieldSchema381=1;F.writeCheckpoint(run,F.encode(r));
        return r;
    };
    F.load=run=>{
        if(P.active?.official364===run.entryId&&lastCheckpoint===run.field364&&lastChecksum===run.fieldChecksum381)return P.active;
        P.active=F.decodeRun(run,entryFor(run));lastCheckpoint=run.field364;lastChecksum=run.fieldChecksum381;return P.active;
    };
    // Calibrated against the v0.3.64 local-time distribution. The published
    // estimate represents a typical complete trip, not an extra travel surcharge.
    const B=F.balance365={};
    B.riskIndex=entry=>({low:0,medium:1,high:2,extreme:3,lethal:3,coercion:3})[Y.entryDefinition(entry)?.risk]??1;
    // Balance v0.3.93: an expedition is extra work taken on top of a job,
    // days away from the Bastion and a real risk to life. It now pays like
    // it: 8 tokens plus 20 per day away, and much more as the risk rises.
    B.contract=entry=>Math.max(1,Math.round((8+20*Math.max(1,number(entry.estimatedHours,1))/24)*[1,1.25,1.6,2.1][B.riskIndex(entry)]));
    const mission366={
        rondeHarvest:{budget:[.91,.89,.92,1.04],injury:1.04,adjust:[0,0,0,1]},
        salvageSweep:{budget:[.9,.68,.9,.98],injury:1,adjust:[0,0,1,1]},
        huntingParty:{budget:[.84,.82,.89,.92],injury:.9,adjust:[0,1,2,3]},
        scoutRecon:{budget:[.78,.85,.92,.98],injury:.8,adjust:[0,0,0,0]},
        merchantCaravan:{budget:[.98,.94,.92,.9],injury:.78,adjust:[0,0,0,0],cargo:85},
        supplyRun:{budget:[.98,.94,.92,.9],injury:.95,adjust:[0,0,0,0],cargo:90},
        aidConvoy:{budget:[.98,.94,.92,.9],injury:.72,adjust:[0,0,0,0],cargo:90},
        burnerTribute:{budget:[1,.97,.94,.91],injury:1.05,adjust:[0,0,0,0],cargo:100}
    };
    P.contractTarget366=r=>r.mode==="road"?mission366[r.missionId].cargo:r.missionId==="scoutRecon"?[6,7,8,9][r.difficulty]:r.target365||1;
    P.missionSkillAdjustment366=(r,e,c)=>e.type==="base"&&r.mode==="hex"?mission366[r.missionId].adjust[r.difficulty]:0;
    // Distinct hazards, not a second universal difficulty roll. Medical skill
    // affects injury mitigation on aid missions, without immunising the crew.
    P.missionInjuryFactor366=(r,e,c)=>mission366[r.missionId].injury*(r.missionId==="aidConvoy"&&c.skills?.medicine?Math.max(.7,1-.045*P.skill("medicine")):1);
    P.roadDamage366=(r,outcome,c)=>{
        const severe=outcome==="disaster",base={merchantCaravan:5,supplyRun:7,aidConvoy:6,burnerTribute:0}[r.missionId]||0;
        const relevant=Math.max(P.skill("preservation"),c.skills?.mechanics?P.skill("mechanics"):0);
        const cargo=Math.max(2,base+(severe?7:0)+r.difficulty-Math.floor(relevant/2));
        return {vehicle:Math.max(2,(severe?10:4)+r.difficulty-(c.skills?.mechanics?Math.floor(P.skill("mechanics")/2):0)),cargo:r.missionId==="burnerTribute"?0:cargo};
    };
    B.localBudget=r=>{
        const base=r.mode==="hex"?[9,12,16,20][r.difficulty]:(r.originalQuota365||r.quota)*(3.1+r.difficulty+.45*r.difficulty)+4;
        return base*(r.balance366?mission366[r.missionId].budget[r.difficulty]:1);
    };
    B.ratio=r=>r.mode==="road"?bounded(number(r.deliveredCargo)/(r.balance366?P.contractTarget366(r):100),0,1):r.missionId==="scoutRecon"?bounded((r.visited.length-(r.balance366?1:0))/Math.max(1,(r.balance366?P.contractTarget366(r)-1:Math.min(7,Math.ceil(r.tiles.length/5)))),0,1):bounded(number(r.objectiveLoot)/Math.max(1,number(r.target365,1)),0,1);
    B.terms=(r,entry)=>{
        const base=B.contract(entry),ratio=B.ratio(r),outcome=F.outcome(r),returned=r.phase==="completed",material=r.mode==="road"?P.roadMaterial(r):r.materialResult||"failed";
        const late=r.mode==="road"?(r.deliveryAt!=null&&r.deliveryAt>r.deliveryDue||r.returnAt!=null&&r.returnAt>r.returnDue):F.duration(r)>number(entry.estimatedHours,1)*90;
        let multiplier=material==="full"?1:material==="partial"?.4+.6*ratio:.25;
        if(outcome==="exceptional"&&!late&&material==="full")multiplier*=1.15;
        if(late&&material!=="failed")multiplier*=.9;
        if(!returned||outcome==="disaster")multiplier=Math.min(multiplier,.2);
        const noWork=r.noWork364||(r.mode==="hex"&&r.visited.length<=1) ;
        // Explicit official noWork flag is authoritative on actual departures.
        const salary=noWork?0:Math.max(0,Math.round(base*multiplier));
        let rewards=[];
        if(!noWork&&returned&&outcome!=="disaster"){
            if(r.missionId==="rondeHarvest"||r.missionId==="huntingParty"){
                const amount=Math.min(6,Math.max(0,Math.floor(number(r.objectiveLoot))));
                if(amount)rewards=[{kind:"supply",resource:r.missionId==="rondeHarvest"?"rondePortions":"foodRations",amount}];
            }else if(r.mode==="hex"){
                const amount=Math.min(2,Math.floor(number(r.missionId==="scoutRecon"?r.loot:r.objectiveLoot)));
                const pool=Y.SALVAGE_LOOT.filter(id=>setup.Items.has(id)&&!setup.Items.retiredValue(id));
                if(pool.length)for(let i=0;i<amount;i++){const itemId=pool[Y.seedText(entry.id,1013+i*6)%pool.length];rewards.push({kind:"item",itemId});}
            }else if(number(r.deliveredCargo)>=75){
                rewards=Y.rewardsForOutcome(entry,outcome==="exceptional"?"exceptional":"success").filter(x=>x.kind!=="item"||setup.Items.has(x.itemId)&&!setup.Items.retiredValue(x.itemId));
                // The old exceptional caravan awarded a valuable compass every time.
                // Preserve it as a rare find instead of guaranteed repeatable income.
                rewards=rewards.map(x=>x.itemId==="peddlerCompass"&&Y.seedText(entry.id,36577)%12!==0?{kind:"item",itemId:"insectBar"}:x);
            }
        }
        return {base,ratio,late,salary,rewards};
    };
    const oldStart365=P.start;P.start=(...args)=>{const r=oldStart365(...args);if(!r)return r;r.balance365=1;r.originalQuota365=r.quota;r.target365=r.mode==="hex"&&r.missionId!=="scoutRecon"?[2,2,3,4][r.difficulty]:0;return r;};
    F.duration=r=>{
        const estimate=Math.max(1,number(r.estimatedHours364,1)),hours=Math.max(0,number(r.hours));
        if(!r.balance365)return Math.max(60,setup.GameTime.quantizeMinutes((estimate*.65+hours)*60,"nearest"));
        const share=r.mode==="hex"?.55:.45;
        const fraction=r.mode==="road"&&r.aborted365?bounded(number(r.quota)/Math.max(1,number(r.originalQuota365)),.15,1):1;
        const total=estimate*(share*fraction+(1-share)*hours/B.localBudget(r));
        return Math.max(60,setup.GameTime.quantizeMinutes(total*60,"nearest"));
    };
    F.outcome=r=>{
        if(r.outcome==="disaster")return "disaster";
        if(r.outcome==="failed")return "failure";
        if(r.outcome==="partial")return "partial";
        const logs=r.narrative362.logs.filter(l=>l.outcome);
        return logs.filter(l=>l.outcome==="exceptional").length>=2&&!logs.some(l=>["failure","disaster"].includes(l.outcome))?"exceptional":"success";
    };
    F.prepare=(run,entry,r)=>{
        if(!r.ended)return false;
        run.outcome=F.outcome(r);run.actualDurationMinutes=F.duration(r);
        if(r.balance365){const terms=B.terms(r,entry);run.salary=terms.salary;run.rewards=terms.rewards;run.balance365={contract:terms.base,ratio:terms.ratio,late:terms.late};}
        else{run.salary=r.noWork364?0:Y.salaryForOutcome(entry,run.outcome);run.rewards=r.noWork364?[]:Y.rewardsForOutcome(entry,run.outcome);}
        run.incidentIds=[...new Set(r.narrative362.logs.filter(l=>l.type==="incident").map(l=>l.id))];
        run.logs=r.narrative362.logs.map(l=>({stage:l.id,choiceId:l.choiceId,incidentId:l.type==="incident"?l.id:null,dilemmaId:l.type==="dilemma"?l.id:null,outcome:l.outcome,chance:l.chance,roll:l.roll}));
        const dilemma=r.narrative362.logs.find(l=>l.type==="dilemma");
        run.dilemmaId=dilemma?.id||null;run.dilemmaChoiceId=dilemma?.choiceId||null;
        run.reportPrepared=true;return true;
    };
    F.checkpoint=r=>{
        const run=F.current(),entry=entryFor(run);
        if(!run||!entry||!run.field364||r.official364!==run.entryId||run.finalizing364)return false;
        if(r.ended)F.prepare(run,entry,r);
        r.fieldSchema381=1;F.writeCheckpoint(run,F.encode(r));return true;
    };
    F.canComplete=run=>{
        try{const r=F.load(run),entry=entryFor(run);return !!entry&&!!r.ended&&run.reportPrepared===true&&F.prepare(run,entry,r);}
        catch(_){F.openRecovery(run,entryFor(run));return false;}
    };
    const oldSkill=P.skill;P.skill=id=>P.active?.official364?number(P.active.skills364?.[id]):oldSkill(id);
    const oldT=P.t;P.t=(key,params)=>P.active?.official364&&["title","notReal","risk","hour","missionIntro","incapacitated"].includes(key)?F.label(key==="notReal"?"real":key):oldT(key,params);
    // Canonical choices and generic skill use are recorded at each valid action;
    // permanent XP and damage are granted once at return, never on a rerender.
    function recordChoice(r,e,c,log){
        if(c.id==="deferSite"||["story","echo","aftermath"].includes(e.type))return;
        if(c.skills)r.learn364.push({...c.skills});else if(c.skill)r.learn364.push({[c.skill]:1});
        if(log&&["failure","disaster"].includes(log.outcome)){
            const idx=r.narrative362.logs.length,roll=Y.seedText(`${r.fieldSeed365||r.official364}:${idx}`,36421)%100;
            const chance=r.balance365?(log.outcome==="disaster"?25+[0,5,10,15][r.difficulty]:7+[0,3,7,11][r.difficulty]):(log.outcome==="disaster"?55:20)+[-5,0,6,15][r.difficulty];
            if(roll<chance){const kinds=e.injuryTypes||Y.MANIFESTS[r.missionId].injuryTypes||["bruise"];r.playerHazards364.push({type:kinds[Y.seedText(`${r.fieldSeed365||r.official364}:${idx}`,36423)%kinds.length],severity:(log.outcome==="disaster"?24:10)+Y.seedText(`${r.fieldSeed365||r.official364}:${idx}`,36427)%(log.outcome==="disaster"?23:15)});}
        }
    }
    for(const action of ["resolve","move","nextRoad","deliver","abort","endHex","leave","pickup","unload"]){
        const original=P[action];
        P[action]=(...args)=>{
            const r=P.active;if(!r?.official364)return original(...args);
            const run=F.current();if(!run||run.entryId!==r.official364||run.field364!==lastCheckpoint||run.finalizing364)return false;
            const e=action==="resolve"?r.pending:null,c=e?.choices.find(x=>x.id===args[0]),n=r.narrative362.logs.length;
            const noWork=(action==="abort"&&r.eventsSeen===0)||(action==="endHex"&&r.visited.length<=1);
            const ok=original(...args);
            if(ok&&noWork)r.noWork364=true;
            if(ok&&c)recordChoice(r,e,c,r.narrative362.logs.length>n?r.narrative362.logs.at(-1):null);
            if(ok){F.checkpoint(r);if(r.ended&&P.overlay)P.render();}
            return ok;
        };
    }
    const oldHarm=P.harm;P.harm=(r,injuryType)=>{
        if(!r.official364)return oldHarm(r);
        const fit=new Set(r.crew.filter(c=>c.status==="fit").map(c=>c.id)),result=oldHarm(r);
        for(const c of r.crew)if(fit.has(c.id)&&c.status==="injured"){
            const kinds=Y.MANIFESTS[r.missionId].injuryTypes||["bruise"];
            c.injury364={type:injuryType||kinds[Y.seedText(`${r.official364}:${c.id}`,36435)%kinds.length],severity:28+r.difficulty*4};
        }
        return result;
    };
    const oldTalk=C.talk;C.talk=(r,e,id)=>{
        if(r.official364){const run=F.current();if(!run||run.entryId!==r.official364||run.field364!==lastCheckpoint||run.finalizing364)return false;}
        const ok=oldTalk(r,e,id);if(ok&&r.official364)F.checkpoint(r);return ok;
    };
    F.resolve=(run,id)=>{try{F.load(run);}catch(_){F.openRecovery(run,entryFor(run));return null;}const before=P.active.narrative362.logs.length;const ok=P.resolve(id);return ok?(P.active.narrative362.logs.length>before?P.active.narrative362.logs.at(-1):{outcome:"partial"}):null;};
    F.applyBeforeTime=(run,entry)=>{
        if(run.fieldEffects364)return;
        const r=F.load(run);run.fieldEffects364=true;
        for(const skills of r.learn364)Y.grantChoiceXp({skills});
        if(r.stress)setup.PlayerState.changeStress(r.stress);
        for(const hazard of r.playerHazards364){const injury=setup.Survival.addInjury(hazard.type,hazard.severity,{source:"expedition",skipFatigueIncrease:true});if(injury)run.consequences.push({type:"injury",injuryId:injury.id,injuryType:injury.type,severity:injury.severity,bodyPart:injury.bodyPart,label:setup.Survival.injuryResultText(injury)});}
        for(let i=0;i<r.narrative362.materialsLost;i++){run.stage=i;Y.loseRandomItem(run,entry);}
        if(r.narrative362.illness&&!setup.Survival.currentIllness()){
            const illness=setup.Survival.startIllness("common",{source:"expedition",severity:18,remainingSleeps:3,skipNeedsIncrease:true});if(illness)run.consequences.push({type:"illness",illnessType:illness.type});
        }
        // Reuse the official named-captive and diplomatic transaction, not the
        // TEST's hypothetical effects. Apply before advancing past the List deadline.
        const log=r.narrative362.logs.find(l=>l.type==="dilemma"),scene=Y.convoyDilemmaScene(entry);
        if(log&&scene){const choice=scene.choices.find(c=>c.id===log.choiceId);if(choice){
            const before=Y.burnerTension();Y.applyConvoyDilemma(run,entry,scene,choice,{outcome:log.outcome});
            run.diplomacy366={before,after:Y.burnerTension(),choice:choice.id,outcome:log.outcome};
        }}
        // All actual losses and relationships are applied after the elapsed world time.
    };
    F.release=(run,entry)=>{
        if(entry.crewResolutionApplied)return (entry.crewConsequences||[]).slice();
        const r=F.load(run),consequences=[],protectedIds=Y.protectedCrewIds();
        for(const c of r.crew.slice(1)){
            const person=Y.entryPerson(c.profile363.sourceId);if(!person)continue;
            person.state=person.state||{};if(person.state.expeditionAwayId===entry.id)delete person.state.expeditionAwayId;
            if(person.alive===false)continue;
            const status=c.status;c.return364=status;
            if(status==="dead"&&!protectedIds.has(person.id)&&!person.isPlayerRoommate&&!person.isPlayerMentor){if(setup.NPCState.markDead(person,"lostExpedition"))consequences.push({type:"crewDeath",personId:person.id});continue;}
            if(status==="waiting"||status==="dead"||r.phase!=="completed"){
                c.return364="waiting";
                const days=3+Y.seedText(`${entry.id}:${person.id}`,36431)%6;
                person.state.storyUnavailableUntilDay=Math.max(number(person.state.storyUnavailableUntilDay),setup.WorldState.currentDay()+days);person.state.storyUnavailableReason="missingExpedition";
                consequences.push({type:"crewMissing",personId:person.id,days});
            }else if(status==="injured"||status==="safe"){
                c.return364="injured";const injury=c.injury364||{type:"bruise",severity:28},prior=person.state.injury;if(!prior||number(prior.severity)<injury.severity)person.state.injury={...injury,remainingMinutes:2*1440};
                consequences.push({type:"crewInjury",personId:person.id});
            }
            const p=c.profile363,delta=Object.fromEntries(["affinity","trust","respect"].map(k=>[k,bounded(p.relation[k]-p.initial[k],-15,15)]));
            if(Object.values(delta).some(Boolean)){
                const before=person.playerRelation||{},priorRelation=Object.fromEntries(Object.keys(delta).map(k=>[k,number(before[k])]));
                const after=setup.SocialActions.changeRelation(person,delta,{ignoreSocialCaps:true});
                c.relationDelta366=Object.fromEntries(Object.keys(delta).map(k=>[k,number(after?.[k])-priorRelation[k]]));
            }
        }
        for(const [pair,delta] of r.companions363.pairs){
            if(!delta)continue;const [a,b]=pair.split(":").map(id=>r.crew.find(c=>c.id===Number(id)));
            const first=a&&Y.entryPerson(a.profile363.sourceId),second=b&&Y.entryPerson(b.profile363.sourceId);
            if(!first||!second||first.alive===false||second.alive===false)continue;
            for(const [from,to] of [[first,second],[second,first]]){
                if(setup.NPC.getLink(from,to.id)?.secret)continue;
                setup.NPCLife.changeLink(from.id,to.id,{affinity:bounded(delta,-12,12),trust:bounded(delta,-12,12)});
            }
        }
        // Captives still on the List return to their existing official schedule.
        // A rescued person has already had these flags removed by releaseFromConvoy.
        for(const id of entry.tributeCargo?.personIds||[]){const person=Y.entryPerson(id);if(person?.state?.expeditionAwayId===entry.id){delete person.state.expeditionAwayId;delete person.state.burnerConvoyDueDay;person.state.activity="idle";}}
        entry.crewResolutionApplied=true;entry.crewConsequences=consequences.slice();return consequences;
    };
    F.archive=run=>{
        const r=F.load(run);
        return copy({mode:r.mode,phase:r.phase,missionId:r.missionId,hours:r.hours,material:r.mode==="road"?P.roadMaterial(r):r.materialResult||"failed",balance365:run.balance365,target365:r.target365,objectiveLoot:r.objectiveLoot,balance366:r.balance366,contractTarget366:r.balance366?P.contractTarget366(r):undefined,visitedCount366:r.mode==="hex"?r.visited.length:undefined,aid366:r.narrative362.aid,diplomacy366:run.diplomacy366,confirmedRescues366:(run.consequences||[]).filter(c=>c.type==="namedCaptivesSaved").flatMap(c=>c.personIds||[]),delivered:r.delivered,deliveredCargo:r.deliveredCargo,loot:r.loot,tribute:r.narrative362.tribute,crew:r.crew.map(c=>({id:c.id,name:c.name,status:c.return364||c.status,relationDelta366:c.relationDelta366,profile363:c.profile363?{firstName:c.profile363.firstName,sourceId:c.profile363.sourceId}:undefined})),logs:r.narrative362.logs,records:r.companions363.records});
    };
    F.renderArchive=(card,a)=>{
        const details=P.el("details","expedition-field-journal364");details.append(P.el("summary","",F.label("report")));
        for(const c of a.crew.slice(1))details.append(P.el("p","",`${c.name} — ${P.t(c.status)}`));
        for(const l of a.logs||[]){const row=P.el("p","",N.logText(l));details.append(row);}
        for(const record of a.records||[])for(const line of record.lines||[])details.append(P.el("p","",C.lineText(a,line)));
        card.append(details);
    };
    const oldButton=P.button;P.button=(text,handler,cls,disabled)=>{
        const r=P.active;if(!r?.official364)return oldButton(text,handler,cls,disabled);
        let button;button=oldButton(text,(...args)=>{if(P.active!==r||!button.isConnected||button.disabled)return false;return handler(...args);},cls,disabled);return button;
    };
    const oldRender=P.render;P.render=()=>{
        oldRender();const r=P.active,host=P.overlay;if(!r||!host)return;
        const local365={fr:["Objectif de collecte","Solde contractuelle"],en:["Collection target","Contract pay"],es:["Objetivo de recolección","Paga contractual"],hu:["Gyűjtési cél","Szerződéses fizetség"]}[P.locale()];
        const stats=host.querySelector(".expedition-test-stats");
        if(stats&&r.balance365&&r.target365){const card=P.el("div","expedition-test-stat expedition-target365");card.append(P.el("small","",local365[0]),P.el("strong","",`${r.objectiveLoot}/${r.target365}`));stats.append(card);}
        if(!r.official364)return;
        const entry365=entryFor(F.current());if(stats&&entry365&&r.balance365){const card=P.el("div","expedition-test-stat");card.append(P.el("small","",local365[1]),P.el("strong","",String(B.contract(entry365))));stats.append(card);}
        const row=host.querySelector(".expedition-test-topline");if(row){for(const b of row.querySelectorAll("button"))b.remove();row.append(P.button(F.label("save"),()=>{F.checkpoint(r);setup.SaveSystem.commitActiveState();document.querySelector("#menu-item-saves a")?.click();},"expedition-test-plain"));}
        if(r.ended){const panel=host.querySelector(".expedition-test-story-side"),entry=entryFor(F.current());if(panel&&entry){panel.append(P.el("p","",`${F.label("duration")} : ${Y.formatDuration(F.duration(r))}`),P.el("p","",`${F.label("pay")} : ${(r.balance365?B.terms(r,entry).salary:r.noWork364?0:Y.salaryForOutcome(entry,F.outcome(r)))}`));panel.append(P.button(setup.t("expedition.run.return"),()=>Y.completePlayerExpedition(),"central-action expedition-return-button"));}}
    };
    const copy366={
        fr:{status:"État du voyage",remaining:"Cargaison restante",confirmed:"Captifs effectivement libérés ou ramenés",relation:"Évolution du lien",objective:"Objectif du contrat",explore:"Cases à reconnaître (départ inclus)",cargo:"Livraison minimale",collect:"Unités à rapporter",knownReturn:"Revenir par le chemin connu",knownHint:"Le trajet s'arrête à toute rencontre ou personne à secourir.",brief:"Consignes de voyage",tool:"Bonus de l'outil équipé",noTool:"Aucun bonus d'outil actif",previous:"Dernier résultat",completed:"Objectif du contrat atteint",partial:"Objectif du contrat partiel",failed:"Objectif du contrat non atteint",tension:"Tension avec les Brûleurs",aid:"Sort des fugitifs",aidLeft:"Laissés sur place",aidTreated:"Soignés",aidUnknown:"Inconnu",aidSheltered:"Escortés vers un refuge",budget:"Repère de temps sur le terrain",planned:"Durée annoncée",unharmed:"Équipage valide"},
        en:{status:"Journey status",remaining:"Remaining cargo",confirmed:"Captives actually freed or returned",relation:"Relationship change",objective:"Contract objective",explore:"Tiles to survey (including start)",cargo:"Minimum delivery",collect:"Units to bring back",knownReturn:"Return along the known route",knownHint:"Stops at any encounter or companion needing rescue.",brief:"Journey guidance",tool:"Equipped tool bonus",noTool:"No active tool bonus",previous:"Latest result",completed:"Contract objective achieved",partial:"Contract objective partially achieved",failed:"Contract objective not achieved",tension:"Tension with the Burners",aid:"Fate of the fugitives",aidLeft:"Left behind",aidTreated:"Treated",aidUnknown:"Unknown",aidSheltered:"Escorted to shelter",budget:"Field-time reference",planned:"Announced duration",unharmed:"Fit crew"},
        es:{status:"Estado del viaje",remaining:"Carga restante",confirmed:"Cautivos efectivamente liberados o devueltos",relation:"Cambio en la relación",objective:"Objetivo del contrato",explore:"Casillas por reconocer (incluye la inicial)",cargo:"Entrega mínima",collect:"Unidades que traer",knownReturn:"Volver por el camino conocido",knownHint:"Se detiene ante cualquier encuentro o compañero que necesite rescate.",brief:"Indicaciones de viaje",tool:"Bonificación de la herramienta equipada",noTool:"Sin bonificación de herramienta activa",previous:"Último resultado",completed:"Objetivo del contrato cumplido",partial:"Objetivo del contrato cumplido parcialmente",failed:"Objetivo del contrato incumplido",tension:"Tensión con los Quemadores",aid:"Destino de los fugitivos",aidLeft:"Dejados atrás",aidTreated:"Atendidos",aidUnknown:"Desconocido",aidSheltered:"Escoltados a un refugio",budget:"Referencia de tiempo en el terreno",planned:"Duración anunciada",unharmed:"Equipo ileso"},
        hu:{status:"Az utazás állapota",remaining:"Megmaradt rakomány",confirmed:"Ténylegesen kiszabadított vagy visszahozott foglyok",relation:"A kapcsolat változása",objective:"A szerződés célja",explore:"Felderítendő mezők (a kezdőmezővel együtt)",cargo:"Minimális szállítmány",collect:"Visszahozandó egységek",knownReturn:"Visszatérés az ismert útvonalon",knownHint:"Megáll minden találkozásnál vagy mentésre szoruló társnál.",brief:"Útmutató az úthoz",tool:"A felszerelt eszköz bónusza",noTool:"Nincs aktív eszközbónusz",previous:"Legutóbbi eredmény",completed:"A szerződés célja teljesült",partial:"A szerződés célja részben teljesült",failed:"A szerződés célja nem teljesült",tension:"Feszültség a Felégetőkkel",aid:"A menekülők sorsa",aidLeft:"Hátrahagyták őket",aidTreated:"Ellátták őket",aidUnknown:"Ismeretlen",aidSheltered:"Menedékhelyre kísérték őket",budget:"Terepi időkeret",planned:"Meghirdetett időtartam",unharmed:"Sértetlen csapat"}
    };
    const L366=k=>copy366[P.locale()]?.[k]||copy366.en[k]||k;
    F.copy366=copy366;
    F.summary366=a=>{
        const state=a.material==="full"?"completed":a.material==="partial"?"partial":"failed";
        const metric=a.mode==="road"?`${P.t("deliveryCargo360")}: ${a.deliveredCargo||0}% · ${L366("cargo")}: ${a.contractTarget366}%`:a.missionId==="scoutRecon"?`${L366("explore")}: ${a.visitedCount366}/${a.contractTarget366}`:`${L366("collect")}: ${a.objectiveLoot}/${a.contractTarget366}`;
        return `${L366(state)} — ${metric}`;
    };
    F.knownPath366=r=>{
        if(!r||r.mode!=="hex")return null;
        const here=`${r.position.q},${r.position.r}`,known=new Set(r.visited),seen=new Set([here]),queue=[{key:here,path:[]}];
        for(let i=0;i<queue.length;i++){
            const x=queue[i];if(x.key===r.truckKey)return x.path;
            const t=r.tileByKey[x.key];
            for(const [dq,dr] of P.DIRECTIONS){const k=`${t.q+dq},${t.r+dr}`;if(known.has(k)&&!seen.has(k)&&r.tileByKey[k]){seen.add(k);queue.push({key:k,path:[...x.path,[dq,dr]]});}}
        }
        return null;
    };
    F.returnKnown366=()=>{
        const r=P.active;if(!r||r.pending||r.ended)return 0;const path=F.knownPath366(r);if(!path?.length)return 0;
        let count=0;
        // Every step uses the actual movement and checkpoint contracts. Never
        // resolve a choice, leave a wounded person, or end a mission automatically.
        for(const [dq,dr] of path){
            if(r.pending||r.ended||P.active!==r||r.crew.some(c=>c.status==="waiting"&&c.at===`${r.position.q},${r.position.r}`))break;
            if(!P.move(dq,dr))break;count++;
        }
        return count;
    };
    const priorArchive366=F.renderArchive;F.renderArchive=(card,a)=>{
        priorArchive366(card,a);const details=card.querySelector(".expedition-field-journal364");if(!details)return;
        if(a.balance366){
            if(a.missionId==="burnerTribute")details.append(P.el("p","",`${L366("confirmed")}: ${(a.confirmedRescues366||[]).length}`));
            for(const c of a.crew){const delta=c.relationDelta366;if(!delta)continue;const score=(delta.trust||0)+(delta.affinity||0);if(score)details.append(P.el("p","",`${c.name} — ${L366("relation")}: ${C.say(score>0?"closer":"distant")}`));}
        }
        if(a.diplomacy366)details.append(P.el("p","",`${L366("tension")}: ${a.diplomacy366.before} → ${a.diplomacy366.after}`));
        if(a.aid366)details.append(P.el("p","",`${L366("aid")}: ${L366(a.aid366)}`));
    };
    const priorRender366=P.render;
    let lastUiRun366=null,lastLog366=null,lastEncounter366=null,guideOpen366=false,rosterOpen366=false,statsOpen366=false;
    P.render=()=>{
        const r=P.active,host=P.overlay,previous=host?.querySelector(".expedition-test-content"),same=lastUiRun366===r;
        const guide=previous?.querySelector(".expedition-guide366"),roster=previous?.querySelector(".expedition-roster366"),oldStats=previous?.querySelector(".expedition-stats366");
        const mobile=typeof window!=="undefined"&&typeof window.matchMedia==="function"&&window.matchMedia("(max-width: 800px)").matches;
        if(same&&guide)guideOpen366=guide.open;if(same&&roster)rosterOpen366=roster.open;
        if(same&&oldStats)statsOpen366=oldStats.open;
        if(!same){guideOpen366=false;rosterOpen366=!mobile;statsOpen366=!mobile;}
        const scrollBox=host?.closest(".soupir-modal-content")||previous;
        const scroll=scrollBox?.scrollTop||0,previousResultOpen=!!previous?.querySelector(".expedition-test-previous-363")?.open;
        priorRender366();if(!r||!host)return;
        const content=host.querySelector(".expedition-test-content"),stats=host.querySelector(".expedition-test-stats"),left=host.querySelector(".expedition-test-map-side"),right=host.querySelector(".expedition-test-story-side");
        if(!content||!stats||!left||!right)return;
        content.classList.add("expedition-polish366");
        if(r.balance366){
            const target=P.contractTarget366(r),current=r.mode==="road"?(r.delivered?r.deliveredCargo:r.cargo):r.missionId==="scoutRecon"?r.visited.length:r.objectiveLoot;
            const unit=r.mode==="road"?"%":"",goal=P.el("div","expedition-objective366");
            const goalTitle=r.mode==="road"?L366("cargo"):r.missionId==="scoutRecon"?L366("explore"):L366("collect");
            const heading=r.mode==="road"?`${L366("objective")} — ${goalTitle}: ${target}% · ${(r.delivered||r.ended?P.t("deliveryCargo360"):L366("remaining"))}: ${r.ended&&!r.delivered?0:current}%`:`${L366("objective")} — ${goalTitle}: ${current}${unit} / ${target}${unit}`;
            goal.append(P.el("strong","",heading));
            const progress=P.el("progress","");progress.max=target;progress.value=Math.min(target,r.mode==="road"&&r.ended&&!r.delivered?0:current);progress.setAttribute("aria-label",goalTitle);goal.append(progress);
            if(r.official364)goal.append(P.el("small","",`${L366("planned")}: ${Y.formatDuration(r.estimatedHours364*60)} · ${L366("budget")}: ${B.localBudget(r).toFixed(1)} h`));
            if(r.ended)goal.append(P.el("strong","",L366((r.mode==="road"?P.roadMaterial(r):r.materialResult)==="full"?"completed":(r.mode==="road"?P.roadMaterial(r):r.materialResult)==="partial"?"partial":"failed")));
            stats.insertAdjacentElement("afterend",goal);
            // Avoid duplicating the target card and show the actual contractual threshold.
            if(r.target365)stats.querySelector(".expedition-target365")?.remove();
        }
        const statsDetails=P.el("details","expedition-stats366");statsDetails.open=statsOpen366;
        statsDetails.append(P.el("summary","",`${L366("status")} · ${P.t("hour")}: ${r.hours.toFixed(1)} h · ${P.t("stress")}: ${r.stress}/100`));
        stats.before(statsDetails);statsDetails.append(stats);
        if(mobile&&(r.pending||r.ended))left.before(right);
        const instructions=[...left.children].filter(x=>x.tagName==="P"&&x.classList.contains("expedition-test-muted"));
        if(instructions.length){const d=P.el("details","expedition-guide366");d.open=guideOpen366;d.append(P.el("summary","",L366("brief")));instructions[0].before(d);for(const node of instructions)d.append(node);}
        const rosterBox=left.querySelector(".expedition-test-roster");if(rosterBox){
            const d=P.el("details","expedition-roster366");d.open=rosterOpen366;const toll=P.humanToll(r);d.append(P.el("summary","",`${P.t("crew")} · ${P.t("humanSummary360",toll)}`));rosterBox.before(d);d.append(rosterBox);
            if(r.official364&&r.toolBonuses366){const list=Object.entries(r.toolBonuses366).map(([k,v])=>`${setup.t(`skill.${k}.name`)} +${v}`);d.append(P.el("p","expedition-test-muted",list.length?`${L366("tool")}: ${list.join(", ")}`:L366("noTool")));}
        }
        if(r.mode==="hex"&&!r.ended&&!r.pending&&!W.isTruck(r)&&!r.crew.some(c=>c.status==="waiting"&&c.at===`${r.position.q},${r.position.r}`)&&F.knownPath366(r)?.length){const btn=P.button(L366("knownReturn"),F.returnKnown366,"expedition-test-plain expedition-known-return366");btn.title=L366("knownHint");left.querySelector(".expedition-test-directions")?.after(btn);}
        // Keep the result immediately readable, without making the player open
        // a second panel after every historical choice. No invented outcomes.
        const prior=right.querySelector(".expedition-test-previous-363"),latest=r.narrative362?.logs.at(-1);
        if(prior)prior.open=same&&latest===lastLog366?previousResultOpen:!!latest;
        const newScrollBox=host.closest(".soupir-modal-content")||content;
        if(same)newScrollBox.scrollTop=mobile&&r.pending&&r.pending!==lastEncounter366?0:scroll;
        lastUiRun366=r;lastLog366=latest;lastEncounter366=r.pending;
    };
    F.detach=()=>{if(P.active?.official364){P.active=null;P.overlay=null;}lastCheckpoint=null;lastChecksum=null;};
    F.open=(run,entry)=>{
        if(!F.hasCheckpoint(run))return false;
        try{requireField(entry?.status==="playerActive"&&!run.finalizing364&&!run.fieldEffects364&&!entry.crewResolutionApplied,"not safely resumable");P.active=F.decodeRun(run,entry);lastCheckpoint=run.field364;lastChecksum=run.fieldChecksum381;}
        catch(_){F.openRecovery(run,entry);return false;}
        // Upgrade an intact pre-v381 active run lazily, without restarting it.
        if(!run.finalizing364&&!run.fieldEffects364&&run.fieldChecksum381===undefined)F.writeCheckpoint(run,run.field364);
        if(P.active.ended)F.prepare(run,entry,P.active);
        return setup.GameModal.open(setup.t("expedition.run.title",{name:Y.entryName(entry)}),content=>{
            const host=P.el("div","expedition-field-host364"),brand=P.el("div","expedition-test-brand"),body=P.el("section","expedition-test-content");host.append(brand,body);content.append(host);P.overlay=host;P.render();
        },"expedition-run-modal expedition-field-modal364",null,{locked:true,persistOnOpen:true});
    };
    // The TEST remains available as a separate sandbox, never while a real
    // expedition is active. On native passage restoration, resume the saved run.
    const oldRoadOutcome365=P.roadOutcome;P.roadOutcome=r=>r.balance365&&P.humanToll(r).dead>=Math.max(2,Math.ceil((r.crew.length-1)/2))?"disaster":oldRoadOutcome365(r);
    const oldOpen=P.open;P.open=()=>{const run=F.current();if(F.hasCheckpoint(run))return F.open(run,entryFor(run));return oldOpen();};
    const oldClose=P.close;P.close=()=>{if(P.active?.official364)return false;return oldClose();};
    if(typeof $==="function"&&typeof document!=="undefined")$(document).on(":passagedisplay.expedition-field-364",()=>{
        const run=F.current();if(!F.hasCheckpoint(run)){F.detach();return;}
        if(setup.GameTime.terminalState())return;
        if(typeof setTimeout==="function")setTimeout(()=>{const active=F.current();if(F.hasCheckpoint(active)&&!setup.GameTime.terminalState())F.open(active,entryFor(active));},0);
    });
})();
