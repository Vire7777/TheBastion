"use strict";

/* Bounded, subjective opinions about another known resident.
 * This is a projection of real EventLedger facts into TWO short-lived
 * firsthand reminders per ordered relationship, not a second event engine.
 * Durable friendship/resentment/trust stay in the resident's socialLinks.
 * A forgotten incident may never be narrated again, including in an opinion.
 */
setup.NPCOpinions = setup.NPCOpinions || {};
(() => {
    const O = setup.NPCOpinions;
    O.VERSION = 1;
    O.MAX_REMINDERS = 2;
    O.MAX_PAIRS = 360;
    O.MIN_SEARCH = 3;
    // All expiry limits are in game days. A minor spat disappears sooner
    // than a debt repaid, a serious betrayal or an act of care.
    O.KINDS = Object.freeze({
        quarrel: [9, "quarrel"], reconcile: [15, "reconcile"],
        loan: [32, "loan"], repayment: [30, "repayment"],
        aid: [18, "aid"], refusal: [12, "refusal"], solidarity: [24, "aid"],
        rationShare: [18, "aid"], rationTheft: [38, "theft"],
        theftConfrontation: [22, "quarrel"], theftRestitution: [30, "reconcile"],
        rankChallenge: [20, "quarrel"], rankReprisal: [38, "betrayal"],
        rankConcession: [22, "reconcile"], rankPact: [35, "aid"],
        withdrawalCare: [34, "aid"], recoveryProgress: [24, "aid"],
        wagePressure: [40, "betrayal"], reportPressure: [38, "betrayal"],
        resistPressure: [25, "quarrel"], familyParcel: [20, "aid"],
        tendInjury: [30, "aid"], suspectedFood: [22, "quarrel"]
    });
    O.day = () => setup.SocialFabric.day();
    O.state = function () {
        const s = setup.SocialFabric.stream("opinions050", { version:1, pairs:{}, lastPruneDay:0 });
        if (!s.pairs || Array.isArray(s.pairs) || typeof s.pairs !== "object") s.pairs = {};
        s.version = O.VERSION;
        return s;
    };
    O.pairKey = (speakerId, otherId) => `${speakerId}>${otherId}`;
    O.normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
    O.fullName = person => person ? `${person.firstName} ${person.lastName}`.trim() : "";
    O.isKnown = person => Boolean(person && person.firstName && person.lastName
        && setup.NPC.isFullNameKnown(person));
    // Type-specific mapping is only taken from two *authenticated actors*
    // whose IDs match the actual Ledger record. No third-party inference.
    O.classify = function (record) {
        if (!record || !Array.isArray(record.actorIds) || record.actorIds.length !== 2) return null;
        const a = String(record.truth?.actorId || record.truth?.aId || record.actorIds[0]);
        const b = String(record.truth?.targetId || record.truth?.bId || record.actorIds[1]);
        if (a === b || !record.actorIds.includes(a) || !record.actorIds.includes(b)) return null;
        if (record.source === "npcAutonomy") {
            const spec = O.KINDS[record.type];
            return spec ? {a,b,kind:spec[1],ttl:spec[0],sourceKind:record.type} : null;
        }
        if (record.source === "socialFabric021" && record.type === "privateLifeMoment") {
            const kind = String(record.truth?.kind || "");
            const phase = String(record.truth?.phase || "");
            if (kind === "friendship" && phase === "ending")
                return {a,b,kind:record.truth?.outcome === "distant" ? "quarrel" : "reconcile",
                    ttl:24,sourceKind:record.type};
        }
        return null;
    };
    O.prune = function (now=O.day(), force=false) {
        const s = O.state();
        if (!force && now - Number(s.lastPruneDay || 0) < 5) return 0;
        s.lastPruneDay = now;
        let removed = 0;
        for (const [key, entries] of Object.entries(s.pairs)) {
            const kept = Array.isArray(entries) ? entries.filter(e => e && Number(e.until) >= now)
                .slice(-O.MAX_REMINDERS) : [];
            removed += (Array.isArray(entries) ? entries.length : 0) - kept.length;
            if (!kept.length) delete s.pairs[key];
            else s.pairs[key] = kept;
        }
        return removed;
    };
    O.note = function (record) {
        const data = O.classify(record);
        if (!data) return false;
        const s = O.state();
        const day = Number(record.day) || O.day();
        for (const [speaker, other, role] of [[data.a,data.b,"actor"],[data.b,data.a,"target"]]) {
            const key = O.pairKey(speaker,other);
            const existing = Array.isArray(s.pairs[key]) ? s.pairs[key] : [];
            // A pointer to a compact, real event; never copy raw dialogue,
            // private truth, witnesses, or NPC identities into each reminder.
            const receipt = {day, kind:data.kind, role, until:day+data.ttl, serial:record.serial};
            s.pairs[key] = [...existing.filter(e => e && e.serial !== record.serial), receipt]
                .slice(-O.MAX_REMINDERS);
        }
        O.prune(day);
        const keys=Object.keys(s.pairs);
        if (keys.length>O.MAX_PAIRS) {
            keys.sort((x,y)=>(s.pairs[x]?.at(-1)?.day||0)-(s.pairs[y]?.at(-1)?.day||0) || x.localeCompare(y));
            for(const key of keys.slice(0,keys.length-O.MAX_PAIRS))delete s.pairs[key];
        }
        return true;
    };
    O.reminders = function (speaker, other, now=O.day()) {
        if (!speaker || !other) return [];
        const entries=O.state().pairs[O.pairKey(speaker.id,other.id)]||[];
        return entries.filter(item=>item&&Number(item.until)>=now).slice(-O.MAX_REMINDERS);
    };
    // Single canonical owner of retention rules: no local 45-110 day table
    // may erase an unresolved story or disagree with the EventLedger policy.
    O.canForgetRecord = function (record, now=O.day()) {
        return setup.EventLedger.canForgetResolvedLife(record, now);
    };

    // An NPC's subjective view comes only from their OWN directed relation.
    // A mutual friendship needn't mean both residents feel equally trusting.
    O.disposition = function(speaker,other){
        const link = setup.NPC.getLink(speaker,other.id);
        // A concealed link is not a public testimony. A trusted confidant
        // may hear a guarded, subjective opinion; never expose the role.
        if (link?.secret && Number(speaker.playerRelation?.trust||0)<35) return "wary";
        const trust=Number(link?.trust||0), affection=Number(link?.affinity||0);
        const grievance=Number(link?.resentment||0), fear=Number(link?.fear||0);
        const roles=link?.roles||[];
        if (!link) return O.reminders(speaker,other).length ? "familiar" : "unknown";
        if (fear>=45) return "wary";
        if (grievance>=32 && (affection>=18 || trust>=25 || roles.includes("friend")))return "complicated";
        if(grievance>=42 || affection<=-40)return "hostile";
        if(trust>=40 && affection>=18)return "trust";
        if(affection>=34)return "friendly";
        if(affection<=-18 || grievance>=20)return "cold";
        if(trust>=20 || (Number(link.familiarity)||0)>=28 || roles.some(r=>["workmate","neighbour","friend"].includes(r)))return "familiar";
        return "unknown";
    };
    O.candidates = function(speaker,query="") {
        if (!speaker) return [];
        const normalized=O.normalize(query);
        if (normalized.length<O.MIN_SEARCH) return [];
        const population=setup.NPC.ensurePopulation();
        return population.filter(other=>other && other.id!==speaker.id && O.isKnown(other)
            && O.normalize(O.fullName(other)).includes(normalized))
            .sort((a,b)=>O.fullName(a).localeCompare(O.fullName(b),undefined,{sensitivity:"base"}))
            .slice(0,20);
    };
    O.isAllowedTarget = function(speaker,target){
        return Boolean(speaker && target && target.id!==speaker.id && O.isKnown(target)
            && setup.NPC.ensurePopulation().some(p=>p.id===target.id));
    };
    O.terms = function(key,variables={}){return setup.t(`opinion050.${key}`,variables);};
    O.answer = function(speaker,target) {
        if (!O.isAllowedTarget(speaker,target)) return {text:O.terms("unavailable"),chronicle:false};
        const relation=O.disposition(speaker,target);
        const name=O.fullName(target);
        const statement=O.terms(`view.${relation}`,{other:name});
        const entries=O.reminders(speaker,target);
        const playerTrust=Number(speaker.playerRelation?.trust||0);
        const personality=Number(speaker.personality?.openness ?? speaker.personality?.empathy ?? 45);
        // Caution and temperament influence whether a firsthand detail is
        // volunteered. No global RNG is consumed by opening a UI.
        const roll=setup.RNG.unitFrom(`opinion050:${setup.RNG.ensure().seed}:${speaker.id}:${target.id}:${O.day()}`);
        const last=entries.at(-1);
        const secret=Boolean(setup.NPC.getLink(speaker,target.id)?.secret);
        const willTell=Boolean(last && (!secret || playerTrust>=55)
            && roll < Math.max(.30,Math.min(.96,.69+playerTrust/250+personality/500)));
        let anecdote="";
        if(willTell){
            const previous=entries.at(-2);
            if(previous?.kind==="loan" && last.kind==="repayment"
                && previous.role==="actor" && last.role==="target") {
                const debt=setup.NPCAutonomy?.debt?.(target);
                const partial=debt && debt.toId===speaker.id && Number(debt.amount)>0;
                anecdote=O.terms(partial?"story.loanPartial":"story.loanRepaid",{other:name});
            } else if(previous?.kind==="loan" && last.kind==="repayment"
                && previous.role==="target" && last.role==="actor") {
                const debt=setup.NPCAutonomy?.debt?.(speaker);
                const partial=debt && debt.toId===target.id && Number(debt.amount)>0;
                anecdote=O.terms(partial?"story.borrowedPartial":"story.borrowedRepaid",{other:name});
            }
            else anecdote=O.terms(`story.${last.kind}.${last.role}`,{other:name});
            if(anecdote===`[opinion050.story.${last.kind}.${last.role}]`)anecdote="";
        }
        return {text:[statement,anecdote].filter(Boolean).join("\n\n"),chronicle:false,
            _opinion050:{speakerId:speaker.id,targetId:target.id,day:O.day(),includedAnecdote:Boolean(anecdote)}};
    };
    O.renderSearch = function (content,speaker,onChoose) {
        const wrapper=document.createElement("div");
        wrapper.className="opinion050-search";
        const label=document.createElement("label");
        label.className="opinion050-label";
        label.textContent=O.terms("prompt");
        const input=document.createElement("input");
        input.type="search";
        input.autocomplete="off";
        input.spellcheck=false;
        input.maxLength=80;
        input.setAttribute("aria-label",O.terms("prompt"));
        input.setAttribute("aria-autocomplete","list");
        input.placeholder=O.terms("placeholder");
        label.appendChild(input);
        wrapper.appendChild(label);
        const options=document.createElement("div");
        options.className="opinion050-options";
        options.setAttribute("role","listbox");
        wrapper.appendChild(options);
        const hint=document.createElement("p");
        hint.className="opinion050-hint";
        wrapper.appendChild(hint);
        function refresh(){
            options.replaceChildren();
            const q=O.normalize(input.value);
            hint.textContent=q.length<O.MIN_SEARCH ? O.terms("minimum") : O.terms("noMatches");
            if(q.length<O.MIN_SEARCH)return;
            const results=O.candidates(speaker,input.value);
            if(results.length)hint.textContent="";
            for(const person of results){
                const button=document.createElement("button");
                button.type="button";
                button.className="opinion050-option";
                button.setAttribute("role","option");
                button.textContent=O.fullName(person);
                button.addEventListener("click",()=>{
                    if(button.disabled)return;
                    button.disabled=true;
                    onChoose(person.id);
                });
                options.appendChild(button);
            }
        }
        input.addEventListener("input",refresh);
        refresh();
        content.appendChild(wrapper);
        if(typeof input.focus==="function")input.focus();
    };
    O.hasCandidates = person => Boolean(person && setup.NPC.ensurePopulation()
        .some(p=>p.id!==person.id && O.isKnown(p)));
    const beforeAdvance=setup.SocialFabric.advanceMaterialSocial;
    setup.SocialFabric.advanceMaterialSocial=function(day){
        const result=typeof beforeAdvance==="function"?beforeAdvance(day):0;
        O.prune(day);
        return result;
    };
    setup.ConversationProviders.register({
        id:"opinions050",priority:12,
        mode(person,result){return result.mode==="opinion050Search"
            ? {preemptActive:true,groups:[{actions:[{id:"opinion050:cancel",labelKey:"opinion050.cancel",cssClass:"is-cancel"}]}]}
            : null;},
        resolveAction(person,actionId){
            if(actionId==="opinion050:open")return {mode:"opinion050Search",text:O.terms(Number(person.age)<18 ? "introYoung" : "intro"),chronicle:false};
            if(actionId==="opinion050:cancel")return {text:setup.NPC.conversationOpening(person),chronicle:false};
            if(!actionId.startsWith("opinion050:target:"))return undefined;
            const id=actionId.slice("opinion050:target:".length);
            return O.answer(person,setup.NPC.personById(id));
        }
    });
    setup.EventLedger.subscribe("opinion-memories-050",O.note);
})();
