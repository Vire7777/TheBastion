"use strict";

/* One social engine for the 180 real residents. Adult and young life stories
 * supply age-specific POLICIES and dialogue, not separate clocks, state roots,
 * knowledge writers or rumour handlers. EventLedger is the sole fact/knowledge
 * ledger and ConversationProviders is the sole rendered-dialogue boundary.
 */
setup.SocialFabric = setup.SocialFabric || {};
(() => {
    const S = setup.SocialFabric;
    S.VERSION = 9;
    // One persistent root for resident relations, dialogue receipts and rumour attempts.
    // EventLedger still owns facts; stream data only tracks schedules and
    // which existing accounts have been presented. No old-save compatibility.
    const OBSOLETE_ROOTS = Object.freeze([
        "npcAutonomy", "youthLives209", "socialInterventions021",
        "npcPrivate245", "npcStoryBridge247", "npcBiography248",
        "npcBiography249", "narrativeAftermath017", "twoPerspectives018",
        "witnessTrails020", "socialCalendar021"
    ]);
    S.ensure = function() {
        const root=setup.WorldState.section("socialFabric021",{
            version:9,streams:{},interventions:{version:1,cases:{}}
        });
        if (!root.streams || typeof root.streams!=="object" || Array.isArray(root.streams)) root.streams={};
        if (!root.interventions || typeof root.interventions!=="object"
            || Array.isArray(root.interventions)) root.interventions={version:1,cases:{}};
        // Legacy social discovery roots are discarded, never copied into a
        // second source of resident knowledge. EventLedger remains unchanged.
        for (const old of OBSOLETE_ROOTS)
            if (setup.WorldState.has(old)) setup.WorldState.remove(old);
        root.version=9;
        return root;
    };
    S.stream = function(id,defaults) {
        const root=S.ensure();
        if (!root.streams[id] || typeof root.streams[id]!=="object" || Array.isArray(root.streams[id]))
            root.streams[id]=JSON.parse(JSON.stringify(defaults));
        return root.streams[id];
    };
    S.day = () => Math.max(1, Math.floor(Number(setup.WorldState.currentDay()) || 1));
    S.person = id => setup.NPCState.personById(String(id || ""));
    S.present = p => Boolean(p && p.alive !== false && p.state?.departedFromBastion !== true
        && p.state?.expeditionAwayId == null && !p.state?.investigationMissing);
    S.ageGroup = p => !p ? null : Number(p.age) < 18 ? "minor" : "adult";
    S.pairId = (a,b) => [String(a),String(b)].sort().join("|");
    // Consequences are measured against the resident's actual needs, not a
    // universal "good deed" score. This is a policy of the existing fabric;
    // no new persistent root or second event log is created.
    S.assessMaterialHelp = function(person,{amount=0,beforeWallet=0,debtBefore=0,debtAfter=0,kind="gift"}={}) {
        const paid=Math.max(0,Math.floor(Number(amount)||0));
        const wallet=Math.max(0,Number(beforeWallet)||0);
        const target=setup.NPCEconomy.target(person);
        const minimum=Math.max(1,Number(target.minimum)||1);
        const reserve=Math.max(1,Number(target.reserve)||1);
        const debt=Math.max(0,Number(debtBefore)||0),remaining=Math.max(0,Number(debtAfter)||0);
        const cleared=kind==="debt" && debt>0 && remaining===0;
        // A small handout to a solvent worker is not a life-changing deed.
        // The same handout to a person below subsistence can matter much more.
        const immediateHardship=wallet<Math.min(reserve,minimum);
        // Size alone cannot make a debt life-changing: 80 tokens can ruin a
        // penniless family but be affordable to a prosperous creditor/debtor.
        const debtStrain=kind==="debt" && debt>Math.max(minimum*1.5,wallet-reserve);
        const desperate=immediateHardship || debtStrain;
        const changesSubsistence=wallet<minimum && wallet+paid>=minimum;
        let impact="minor";
        if (cleared && desperate && debt>=Math.max(12,minimum)) impact="turning";
        else if ((cleared && desperate) || (paid>=minimum*0.7 && desperate)
            || (changesSubsistence && paid>=3)) impact="material";
        else if (paid>=Math.max(8,minimum) && desperate) impact="material";
        return {impact,desperate,cleared,amount:paid,debtBefore:debt,debtAfter:remaining,
            // Effects remain personal; nobody automatically learns of this act.
            relation:impact==="turning" ? {trust:17,affinity:10,familiarity:6,respect:5}
                :impact==="material" ? {trust:7,affinity:4,familiarity:3}
                :{trust:2,affinity:1,familiarity:1},
            memoryWeight:impact==="turning"?10:impact==="material"?7:3};
    };

    // A single, age-aware eligibility contract. Producers still decide which
    // incidents make sense for their characters, not who exists in the city.
    S.available = function(person, rules={}) {
        if (!S.present(person)) return false;
        const age = Number(person.age);
        if ((rules.minAge !== undefined || rules.maxAge !== undefined || rules.maxAgeExclusive !== undefined || rules.adultOnly)
            && !Number.isFinite(age)) return false;
        if (rules.minAge !== undefined && age < Number(rules.minAge)) return false;
        if (rules.maxAge !== undefined && age > Number(rules.maxAge)) return false;
        if (rules.maxAgeExclusive !== undefined && age >= Number(rules.maxAgeExclusive)) return false;
        if (rules.adultOnly && !setup.NPCLife.adult(person)) return false;
        const state = person.state || {};
        const day = Number(rules.day ?? S.day());
        if (rules.storyCooldown && Number(state.storyUnavailableUntilDay || 0) > day) return false;
        if (rules.workBan && Number(state.scapegoatWorkBanUntil || 0) >= day) return false;
        return true;
    };
    S.pairEligible = function(a,b,rules={}) {
        if (!a || !b || a.id === b.id || !S.available(a,rules) || !S.available(b,rules)) return false;
        if (rules.maxAgeGap !== undefined && Math.abs(Number(a.age)-Number(b.age)) > rules.maxAgeGap) return false;
        if (rules.excludeCloseFamily && setup.NPC.areCloseFamily(a,b)) return false;
        if (rules.requireSharedPlace && !((Number(a.homeLocation) && Number(a.homeLocation) === Number(b.homeLocation))
            || (Number(a.workLocation) && Number(a.workLocation) === Number(b.workLocation)))) return false;
        return true;
    };
    // One cooldown implementation for adult array receipts and younger peer
    // maps. Storage remains in the existing producer-specific save sections.
    S.pairReady = function(recent, pairKey, day, cooldown) {
        const key=String(pairKey), days=Math.max(0,Number(cooldown)||0);
        const last = Array.isArray(recent)
            ? recent.some(item=>item && item.key === key && Number(day)-Number(item.day)<days)
            : Number(day)-Number(recent?.[key] ?? -100)<days;
        return !last;
    };
    S.weightedPick = function(items, weightFn, roll) {
        if (!Array.isArray(items) || items.length===0) return null;
        const weights=items.map(item=>Math.max(0,Number(weightFn(item))||0));
        const total=weights.reduce((sum,n)=>sum+n,0);
        if (!total) return null;
        let remaining=Number(roll)*total;
        for (let i=0;i<items.length;i++) if ((remaining-=weights[i])<0) return items[i];
        return items[items.length-1];
    };
    // Shared tick gate, but the two historic priorities and their independent
    // daily budgets remain unchanged. No extra NPC incidents are created.
    S.advanceDay = function(state,day,{skipFirst=false}={}) {
        if (!state || Number(day)<=Number(state.lastDay||0)) return false;
        const first=Number(state.lastDay||0)===0;
        state.lastDay=day;
        return !(skipFirst && first);
    };
    // v057: NPC chapters use the existing rendered EventLedger as their ONLY
    // knowledge source. No global event pool, no automatic story transmission.
    S.socialThreadKey = function(record) {
        if (!record?.threadId) return null;
        // A family member's second-hand reaction is its OWN narrative thread.
        // Knowing that a parent worries about a young resident must not
        // silently mark the original youth story as personally heard.
        const kind=record.source === "residentGenerations061" ? "intergen"
            : record.source === "youth209" ? "youth"
            : record.source === "socialFabric021" && record.type === "privateLifeMoment" ? "private"
            : record.source === "socialFabric021" && record.type === "materialSocialEncounter" ? "material"
            : record.source === "socialFabric021" && record.type === "biographicalEncounter" ? "biographical"
            : record.source === "socialFabric021" && ["adultBondAfterSelection","adultBondAfterDistance"].includes(record.type) ? "adultBond" : null;
        return kind ? `${kind}:${record.threadId}` : null;
    };
    S._followedKnowledgeCache = new WeakMap();
    S.followedSocialThreads = function(ledger=setup.EventLedger.ensure()) {
        const version=setup.EventLedger.knowledgeVersion(ledger);
        const cached=S._followedKnowledgeCache.get(ledger);
        if(cached && cached.version===version)return cached.known;
        const known=new Set();
        for (const rec of [...Object.values(ledger.archive || {}), ...(ledger.records || [])]) {
            if (!rec || (!(rec.knownTo || []).includes("player") && !rec.perceptions?.player)) continue;
            const key=S.socialThreadKey(rec);
            if (key) known.add(key);
        }
        S._followedKnowledgeCache.set(ledger,{version,known});
        return known;
    };
    S.playerFollowedThread = function(id,kind) {
        if (!id || !kind) return false;
        return S.followedSocialThreads().has(`${kind}:${id}`);
    };
    // v060: all resident story families (young and adult) use one knowledge,
    // chronology and relative-priority contract. The authored ContextEvents
    // stories remain distinct scenes, but share the same 20:8 intention.
    S.storyWeights = () => ({ ongoing:Math.max(0,Number(setup.LivingStories?.ONGOING_WEIGHT ?? 20)),
        newStory:Math.max(0,Number(setup.LivingStories?.OPENING_WEIGHT ?? 8)) });
    S.orderedStoryRecords = function(records) {
        return (records || []).filter(Boolean).slice().sort((a,b)=>
            Number(a.day || 0)-Number(b.day || 0)
            || Number(a.serial || 0)-Number(b.serial || 0)
            || String(a.id).localeCompare(String(b.id)));
    };
    S.nextStoryChapter = function(records,personId,wasHeard,{otherWitness=false}={}) {
        // The beginning is discovered first even when the world has already
        // produced an ending. This is a RETROSPECTIVE ACCOUNT of real facts,
        // not a rewrite of the event's original date or its outcome.
        const available=S.orderedStoryRecords(records).filter(rec=>
            typeof wasHeard !== "function" || !wasHeard(rec,personId));
        return available.find(rec=>!setup.EventLedger.knows(rec.id,"player"))
            || (otherWitness ? available[0] : null);
    };
    S.pickSocialAccount = function(candidates,person,channel) {
        if (!Array.isArray(candidates) || !candidates.length) return null;
        // Prefer a known story's unheard chapter; each eligible chapter
        // receives equal weight WITHIN its group, however many candidates.
        const followed=S.followedSocialThreads();
        const isFollowed=item=>item.followed===true || followed.has(`${item.kind || channel}:${item.threadId || item.record?.threadId}`);
        const active=candidates.filter(isFollowed);
        const fresh=candidates.filter(item=>!isFollowed(item));
        const key=`social057:${channel}:${person?.id || "none"}:${S.day()}`;
        const roll=setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:${key}:group`);
        const weights=S.storyWeights();
        const group=active.length && fresh.length ? (roll < weights.ongoing/(weights.ongoing+weights.newStory || 1) ? active : fresh)
            : active.length ? active : fresh;
        const index=Math.min(group.length-1,Math.floor(setup.RNG.unitFrom(
            `${setup.RNG.ensure().seed}:${key}:within`) * group.length));
        return group[index] || null;
    };

    // Single lifecycle. The external WorldTimeHooks retain their historical
    // priorities because other world hooks (Burners, expeditions, economy,
    // narrative choices) must execute between them exactly as in v0.2.024.
    // These are two scheduled slots in ONE engine, not two daily schedulers.
    S.producers = S.producers || {};
    S.registerProducer = function(id,priority,policy) {
        // The common engine owns the lifecycle and the knowledge boundary.
        // Content policies own only eligibility and their account/rumour copy.
        // This prevents hardcoded adult/youth branches creeping into the core.
        if (!id || !policy || !String(policy.source||"").trim()
            || typeof policy.getState!=="function" || typeof policy.onDay!=="function"
            || typeof policy.acceptParticipants!=="function"
            || typeof policy.rumourPerception!=="function"
            || (typeof policy.mediationStory==="function") !== (typeof policy.applyMediation==="function")
            || S.producers[id]
            || Object.values(S.producers).some(p=>p.source===policy.source))
            throw new Error("Invalid/duplicate social policy");
        const hook=setup.WorldTimeHooks.register(id,()=>S.runProducer(id),priority);
        S.producers[id]={...policy,id,priority,hookId:hook.id};
        return hook;
    };
    S.policyForSource = source => Object.values(S.producers).find(p=>p.source===source) || null;
    S.runProducer = function(id) {
        const policy=S.producers[id];
        if (!policy || !setup.WorldState.hasSeenMap()) return 0;
        const state=policy.getState(),day=S.day();
        if (!S.advanceDay(state,day,{skipFirst:Boolean(policy.skipFirst)})) return 0;
        return policy.onDay(day,state) || 0;
    };
    // One listening/rumour knowledge boundary for both populations. No
    // knowledge is written when a rumour is published or merely selected.
    // Never trust the candidate's IDs without cross-checking the real event.
    S.hearRumour = function(candidate) {
        const policy=S.policyForSource(candidate?.source);
        if (!policy) return false;
        const v=candidate.values || {};
        const record=setup.EventLedger.findRecord(v.eventId);
        if (!record || record.source!==policy.source) return false;
        const actor=S.person(v.actorId),target=S.person(v.targetId);
        if (!actor || !target || actor.id===target.id || !Array.isArray(record.actorIds)
            || !record.actorIds.includes(actor.id) || !record.actorIds.includes(target.id)
            || record.truth?.actorId!==actor.id || record.truth?.targetId!==target.id
            || !policy.acceptParticipants(actor,target)) return false;
        // An anonymous description may teach a rumour, NEVER an unspoken name.
        for (const [person,spoken] of [[actor,v.actor],[target,v.target]]) {
            const value=typeof spoken==="string" ? spoken.trim() : "";
            if (value===`${person.firstName} ${person.lastName}`)
                setup.NPC.revealPublicName(person);
            else if (value===person.firstName)
                setup.NPC.revealEncounterName(person);
        }
        if (setup.EventLedger.knows(record.id,"player")) return true;
        return setup.EventLedger.teach(record.id,"player",policy.rumourPerception(candidate,record));
    };
    // One rendered-line identity check for adult accounts, young accounts,
    // youth choices and player mediation. No preview can commit consequences.
    S.wasRenderedTo = function({result,visibleText,renderedPerson,meta,speakerId}) {
        return Boolean(meta && !meta.observed && String(result?.text||"")===String(visibleText||"")
            && (!renderedPerson || renderedPerson.id===speakerId));
    };
    // The common spoken account writer accepts only a real participant,
    // the EXACT rendered reply and an existing provenance-matched event.
    S.observeAccount = function({result,visibleText,renderedPerson,meta,
        source,speakerId,otherId,eventId,perception}) {
        if (!S.wasRenderedTo({result,visibleText,renderedPerson,meta,speakerId})) return false;
        const speaker=S.person(speakerId),other=S.person(otherId);
        const record=setup.EventLedger.findRecord(eventId);
        // A young survivor can recount a companion's removal. The missing
        // person is in the event's truth.missingId, not in its witness list;
        // allowing only that exact documented case avoids fake eyewitnesses.
        const policy=S.policyForSource(source);
        const witnessed=Array.isArray(record?.actorIds) && record.actorIds.includes(speaker?.id);
        const documentedMissing=policy?.allowUnlistedSubject?.(record,other) === true;
        if (!speaker || !other || !policy || !record || record.source!==policy.source
            || !witnessed || (!record.actorIds.includes(other.id) && !documentedMissing)
            || speaker.id===other.id || !policy.acceptParticipants(speaker,other)) return false;
        const published=S.publishSpoken({eventId:record.id,perception,namedIds:[other.id]});
        if (published) meta.observed=true;
        return Boolean(published);
    };
    S.record = payload => setup.EventLedger.emit(payload);
    // Single player-knowledge writer for a spoken resident account, no matter
    // the age or story producer. Call ONLY from a validated displayed-answer
    // observer; preparing a response is never a discovery. Event truth stays
    // private and names are revealed only when actually spoken on screen.
    S.publishSpoken = function({eventId,perception,namedIds=[]}) {
        const record=setup.EventLedger.findRecord(String(eventId||""));
        if (!record || !perception || typeof perception!=="object"
            || !perception.sourceId) return false;
        if (!setup.EventLedger.teach(record.id,"player",perception)) return false;
        for (const id of [...new Set(namedIds.map(String))]) {
            const p=S.person(id);
            if (p) setup.NPC.revealPublicName(p);
        }
        return true;
    };
    S.link = function(a,b,forward,backward,options={}) {
        if (!S.present(a) || !S.present(b) || a.id === b.id) return false;
        const max = Number(options.maxLinks) || 32;
        const oldA = setup.NPC.getLink(a,b.id), oldB = setup.NPC.getLink(b,a.id);
        if ((!oldA && (a.socialLinks || []).length >= max)
            || (!oldB && (b.socialLinks || []).length >= max)) return false;
        const apply = (person,other,changes) => {
            const link = setup.NPC.ensureLink(person,other.id);
            if (!link.roles.includes("workmate") && !link.roles.includes("neighbour")
                && !link.roles.includes("friend") && !link.roles.includes("rival"))
                link.roles.push(Number(person.workLocation) === Number(other.workLocation)
                    ? "workmate" : "neighbour");
            for (const [key,value] of Object.entries(changes || {}))
                link[key] = setup.Utils.clamp((Number(link[key]) || 0) + Number(value), -100, 100);
        };
        apply(a,b,forward); apply(b,a,backward);
        return true;
    };
    // One description of the two directed consequences, stored by the existing
    // EventLedger as npcLink impacts. This does NOT apply a second mutation;
    // the ledger remains the writer for adult autonomous deeds.
    S.linkImpacts = function(actor,target,forward,backward) {
        return [
            {type:"npcLink",personId:actor.id,targetId:target.id,changes:forward},
            {type:"npcLink",personId:target.id,targetId:actor.id,changes:backward}
        ];
    };
    // For outcomes which are resolved directly (young peers, adult or youth
    // mediation), use the very same resident links. The age-specific producer
    // chooses the values; only young peer outcomes pass role thresholds.
    S.settlePair = function(actor,target,forward,backward,{friend=false,rival=false}={}) {
        if (!S.link(actor,target,forward,backward)) return false;
        const link=setup.NPC.getLink(actor,target.id);
        if (friend && Number(link?.trust)>=35 && Number(link?.affinity)>=30)
            setup.NPC.addMutualRole(actor,target,"friend","friend");
        if (rival && Number(link?.resentment)>=30)
            setup.NPC.addMutualRole(actor,target,"rival","rival");
        return true;
    };
    // A single due-date predicate with optional expiration. Adult follow-ups
    // retain their latest-day cutoff; youth episodes remain open indefinitely
    // while one participant is temporarily away. No new queue is allocated.
    S.due = (day,dueDay,untilDay=Infinity) => Number(day)>=Number(dueDay)
        && Number(day)<=Number(untilDay);
    // A campaign's opening weekday is derived ONCE from its saved seed. It
    // never consumes a gameplay random draw and survives normal save/load.
    S.calendar = function() {
        const c = S.stream("socialCalendar021", {version:1,startWeekday:null});
        if (!Number.isInteger(c.startWeekday) || c.startWeekday < 0 || c.startWeekday > 6) {
            const seed = setup.RNG.ensure().seed;
            c.startWeekday = Math.floor(setup.RNG.unitFrom(`${seed}:social-weekday-021`) * 7);
        }
        c.version = 1;
        return c;
    };
    S.weekday = day => (S.calendar().startWeekday + Math.max(0,Math.floor(Number(day)||1)-1)) % 7;
    const names = {
        fr:["lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"],
        en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
        es:["lunes","martes","miércoles","jueves","viernes","sábado","domingo"],
        hu:["hétfő","kedd","szerda","csütörtök","péntek","szombat","vasárnap"]
    };
    S.when = function(thenDay,locale=setup.getLanguage?.()||"en",nowDay=S.day()) {
        const lang = names[locale] ? locale : "en";
        const delta = Math.max(0,Math.floor(Number(nowDay)||1)-Math.max(1,Math.floor(Number(thenDay)||1)));
        const word = names[lang][S.weekday(thenDay)];
        const pairs = {
            fr: ["aujourd'hui","hier","l'autre jour","la semaine dernière","il y a {weeks} semaines"],
            en: ["today","yesterday","the other day","last week","{weeks} weeks ago"],
            es: ["hoy","ayer","el otro día","la semana pasada","hace {weeks} semanas"],
            hu: ["ma","tegnap","a minap","múlt héten","{weeks} hete"]
        }[lang];
        if (delta === 0) return pairs[0];
        if (delta === 1) return pairs[1];
        if (delta <= 5) return pairs[2];
        if (delta >= 14) return pairs[4].replace("{weeks}",Math.floor(delta/7));
        if (delta < 7) return pairs[3];
        return {
            fr:`${word} dernier`, en:`last ${word}`, es:`el ${word} pasado`,
            hu:["múlt hétfőn","múlt kedden","múlt szerdán","múlt csütörtökön",
                "múlt pénteken","múlt szombaton","múlt vasárnap"][S.weekday(thenDay)]
        }[lang];
    };
    S.whenCapitalized = (day,lang,now) => {
        const text = S.when(day,lang,now);
        return text.charAt(0).toUpperCase()+text.slice(1);
    };
    // Transform the mechanical day numbers embedded in legacy adult spoken
    // accounts. Administrative ledgers remain explicitly dated and unchanged.
    S.naturalizeDialogue = function(value,lang=setup.getLanguage?.()||"en") {
        const locale=names[lang]?lang:"en";
        const source=String(value||"");
        const pattern={fr:/(?:au|le) jour (\d+)/gi,en:/(?:on )?day (\d+)/gi,
            es:/(?:el )?día (\d+)/gi,hu:/(?:a )?(\d+)\. napon/gi}[locale];
        return source.replace(pattern,(match,raw,offset)=>{
            const date=S.when(Number(raw),locale);
            return offset===0 || /[«"'“]$/.test(source.slice(0,offset))
                ? date.charAt(0).toUpperCase()+date.slice(1) : date;
        });
    };
    // A skill improves the odds, but a proud or frightened resident can still
    // refuse. The roll is stable for a given world, conflict and choice.
    S.resolveMediation = function({eventId,target,actor}) {
        const skill = Number(setup.CharacterCreation?.effectiveSkillValue?.("persuasion") || 0);
        const trust = Number(target?.playerRelation?.trust || 0);
        const resentment = Number(setup.NPC.getLink(target,actor.id)?.resentment || 0);
        const courage = Number(target?.personality?.courage ?? 50);
        const chance = setup.Utils.clamp(0.20 + skill*0.095 + trust/380
            - Math.max(0,resentment)/320 - Math.max(0,courage-65)/600,0.07,0.86);
        const seed = setup.RNG.ensure().seed;
        return {skill,chance,success:setup.RNG.unitFrom(`${seed}:social021:mediate:${eventId}:${target.id}`)<chance};
    };
})();
