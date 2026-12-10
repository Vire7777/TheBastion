"use strict";

/* SOUPIR: interwoven lives. Content is data; all mutable state remains in
 * ContextEvents.threads, so a SugarCube load never leaves cached actors behind.
 * Three opening pools plus one continuation pool keep fifty authored stories
 * discoverable without losing the threads that the player has actually begun.
 */
setup.LivingStories = setup.LivingStories || {};
(() => {
    const L = setup.LivingStories;
    L.VERSION = 1;
    L.STORIES = Object.create(null);
    L.FAMILIES = Object.freeze(["relations", "power", "community"]);
    L.ONGOING_FAMILY = "ongoing_stories";
    L.OPENING_WEIGHT = 8;
    L.ONGOING_WEIGHT = 20;
    L.PREFIX = "living:";
    L.now = () => setup.WorldState.absoluteMinute();
    L.thread = id => setup.ContextEvents.thread(L.PREFIX + id);
    L.person = id => setup.NPCState.personById(id);
    L.adult = person => Boolean(person && person.alive !== false && !person.isMinor && Number(person.age) >= 18);
    L.availablePerson = person => L.adult(person) && !(person.state && person.state.investigationMissing)
        && !(setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person));
    L.active = () => Object.values(setup.ContextEvents.ensure().threads).filter(t => t && t.livingVersion && t.status === "active");
    L.register = function (story) {
        if (!story || !/^[a-z][a-z0-9_]+$/.test(story.id || "") || L.STORIES[story.id]) throw new Error("Invalid/duplicate living story id");
        if (!L.FAMILIES.includes(story.family)) throw new Error(`Unknown living family: ${story.id}`);
        if (!story.stages || !story.stages[story.start || "opening"]) throw new Error(`Missing opening: ${story.id}`);
        L.STORIES[story.id] = story;
    };
    L.recordKey = (storyId, stageId, choiceId) => `${storyId}.${stageId}.${choiceId}`;
    L.has = (thread, flag) => Boolean(thread && thread.flags && thread.flags[flag]);
    L.grade = function () {
        const employment = String(setup.WorldState.employment() || "");
        const match = employment.match(/(?:Guard|grade)(\d+)$/i);
        if (match) return Number(match[1]);
        return -1;
    };
    L.meets = function (condition, thread) {
        const c = condition || {};
        if (c.flag && !L.has(thread, c.flag)) return false;
        if (c.notFlag && L.has(thread, c.notFlag)) return false;
        if (c.anyFlags && !c.anyFlags.some(flag => L.has(thread, flag))) return false;
        if (c.minDay && setup.WorldState.currentDay() < c.minDay) return false;
        if (c.guardGrade !== undefined && (!/^barracksGuard/.test(setup.WorldState.employment()) || L.grade() < c.guardGrade)) return false;
        if (c.employed && (!setup.WorldState.employment() || setup.WorldState.employment() === "none")) return false;
        if (c.skill && setup.NPC.playerSkillValue(c.skill) < (c.skillValue || 3)) return false;
        if (c.weather && (!setup.BastionWeather || !c.weather.includes(setup.BastionWeather.current()))) return false;
        return true;
    };
    L.currentStage = story => {
        const t = L.thread(story.id);
        return story.stages[t ? t.stage : (story.start || "opening")];
    };
    L.publicContext = function (context) {
        const passage = String(context && context.passage || (typeof State !== "undefined" ? State.passage : ""));
        return setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.includes(passage)
            && !(passage === "BastionInfirmaryArrival" && setup.WorldState.get("infirmaryStage", "") !== "finished");
    };
    L.presentIds = location => new Set(setup.NPC.presentAt(location).map(p => p.id));
    L.actorCandidates = function (spec, present, mustBePresent, blocked) {
        const options = spec || {};
        return setup.NPCState.population().filter(p => L.availablePerson(p) && !blocked.has(p.id)
            && (!options.occupations || options.occupations.includes(p.occupation))
            && (!options.minAge || Number(p.age) >= options.minAge)
            && (!options.sex || p.sex === options.sex)
            && (!options.at || Number(p.state && p.state.currentLocation) === Number(options.at))
            && (!mustBePresent || present.has(p.id)));
    };
    L.findCast = function (story, stage, location, pick) {
        const present = L.presentIds(location);
        const cast = {};
        const blocked = new Set();
        const roles = Object.keys(story.cast || {}).sort((a, b) => (stage.present || ["a"]).includes(b) - (stage.present || ["a"]).includes(a));
        // Backtracking checks distinctness; selection is random only when an
        // actual pool draw succeeds, never while enumerating eligibility.
        const visit = index => {
            if (index >= roles.length) return true;
            const role = roles[index];
            let candidates = L.actorCandidates(story.cast[role], present, (stage.present || ["a"]).includes(role), blocked);
            if (pick && candidates.length > 1) {
                // History preference is soft: no matching adult means fallback,
                // and we do not spend RNG tickets during eligibility previews.
                const wanted = story.cast[role] && story.cast[role].preferHistory;
                const since = Math.max(1, setup.WorldState.currentDay() - (Number(story.cast[role] && story.cast[role].withinDays) || 14));
                const matched = wanted && setup.NPCLife ? candidates.filter(person =>
                    (Array.isArray(wanted) ? wanted : [wanted]).some(tag => setup.NPCLife.hasTag(person, tag, since))) : [];
                if (matched.length) {
                    const other = candidates.filter(person => !matched.includes(person));
                    const first = setup.RNG.int(0, matched.length - 1, `living-cast:${story.id}:${role}`);
                    candidates = matched.slice(first).concat(matched.slice(0, first), other);
                } else {
                    const offset = setup.RNG.int(0, candidates.length - 1, `living-cast:${story.id}:${role}`);
                    candidates = candidates.slice(offset).concat(candidates.slice(0, offset));
                }
            }
            for (const person of candidates) {
                blocked.add(person.id); cast[role] = person.id;
                if (visit(index + 1)) return true;
                blocked.delete(person.id); delete cast[role];
            }
            return false;
        };
        return visit(0) ? cast : null;
    };
    L.actorsReady = function (thread, stage, location) {
        const present = L.presentIds(location);
        return Object.values(thread.cast).every(id => L.availablePerson(L.person(id)))
            && (stage.present || ["a"]).every(role => present.has(thread.cast[role]));
    };
    L.reconcile = function () {
        // No time-based expiry. Once genuinely witnessed, an authored story
        // remains available until its actual ending, or an irrecoverable loss
        // of a required actor. Temporary absence only delays the next scene.
        const events = setup.ContextEvents.ensure();
        Object.values(events.threads).forEach(thread => {
            // Restore only the old, purely technical 21-day expirations in
            // saves from v055 or earlier. Never revive a genuine ending.
            if (thread && thread.livingVersion && L.STORIES[thread.storyId]
                && thread.status === "expired" && thread.outcome === "missed_encounter") {
                thread.status = "active";
                thread.outcome = null;
                delete thread.closedAt;
            }
        });
        L.active().forEach(thread => {
            if (thread.openInstance && ![events.activeEvent, events.pendingEvent].some(event => event && event.instanceId === thread.openInstance)) {
                thread.openInstance = null;
            }
            const lost = Object.entries(thread.cast || {}).find(([, id]) => !L.adult(L.person(id)));
            if (lost) {
                thread.status = "interrupted";
                thread.outcome = "actor_unavailable";
                thread.lostRole = lost[0];
                thread.closedAt = setup.WorldState.clock();
            }
        });
    };
    L.eligible = function (story, context) {
        if (!L.publicContext(context)) return false;
        const thread = L.thread(story.id);
        if (thread && (thread.status !== "active" || thread.openInstance || L.now() < thread.readyMinute)) return false;
        if (!thread && !L.meets(story.requires)) return false;
        const stage = story.stages[thread ? thread.stage : (story.start || "opening")];
        const location = Number(context && context.locationId) || setup.WorldState.locationId();
        if (!stage || !stage.locations.includes(location) || !L.meets(stage.requires, thread)) return false;
        return thread ? L.actorsReady(thread, stage, location) : Boolean(L.findCast(story, stage, location, false));
    };
    L.pool = function (family, context) {
        L.reconcile();
        return Object.values(L.STORIES).filter(story => {
            const thread = L.thread(story.id);
            // This is a single saved story, never copied into two pools.
            // Before its first scene it belongs only to the opening family.
            // After its first scene it belongs only to ongoing_stories.
            const belongs = family === L.ONGOING_FAMILY
                ? Boolean(thread && thread.status === "active")
                : story.family === family && !thread;
            return belongs && L.eligible(story, context);
        });
    };
    L.prepare = function (storyId, context) {
        const story = L.STORIES[storyId];
        if (!story || !L.eligible(story, context)) return null;
        const thread = L.thread(storyId);
        const stageId = thread ? thread.stage : (story.start || "opening");
        const cast = thread ? { ...thread.cast } : L.findCast(story, story.stages[stageId], Number(context.locationId), true);
        if (!cast) return null;
        return { storyId, stageId, cast, actorIds: Object.values(cast) };
    };
    L.select = function (family, context) {
        const pool = L.pool(family, context);
        if (!pool.length) return null;
        // Every eligible story within its pool has the same weight, including
        // all ongoing threads: no preferential reroll of a particular actor.
        const followed = family===L.ONGOING_FAMILY ? pool.filter(story =>
            Boolean(L.thread(story.id)?.followUpRequested)) : [];
        const candidates = followed.length ? followed : pool;
        const ticket = setup.RNG.volatileNext(`living-pool:${family}`);
        const selected = candidates[Math.min(candidates.length - 1, Math.floor(ticket * candidates.length))];
        return L.prepare(selected.id, context);
    };
    L.values = function (thread) {
        const values = {};
        Object.entries(thread && thread.cast || {}).forEach(([role, id]) => {
            const person = L.person(id);
            values[role] = person ? setup.NPC.displayName(person) : (thread.names[role] || setup.t("ui.unknown"));
        });
        return values;
    };
    L.text = function (key, thread) {
        let text = setup.t(key, L.values(thread));
        // Full-phrase gender alternatives, not suffix concatenation. Player
        // identity and each role are independent. Hungarian needs no suffixes.
        text = text.replace(/\[\[(player|[abc])\|([^|\]]*)\|([^|\]]*)\]\]/g, (match, role, masculine, feminine) => {
            const person = role === "player" ? setup.PlayerState.character() : L.person(thread && thread.cast[role]);
            return person && person.sex === "female" ? feminine : masculine;
        });
        return text;
    };
    L.start = function (instance) {
        const story = L.STORIES[instance.storyId];
        let thread = L.thread(story.id);
        if (!thread) {
            const names = {};
            Object.entries(instance.cast).forEach(([role, id]) => {
                const person = L.person(id);
                names[role] = setup.NPC.displayName(person);
            });
            thread = setup.ContextEvents.startThread(L.PREFIX + story.id, {
                livingVersion: L.VERSION, storyId: story.id, family: story.family,
                stage: story.start || "opening", cast: { ...instance.cast }, names,
                startedAt: L.now(), readyMinute: L.now(), history: [], flags: {},
                lastResultKey: null, openInstance: null, outcome: null
            });
        }
        return thread;
    };
    L.duration = choice => setup.GameTime.quantizeMinutes(Math.max(0, Number(choice.minutes) || 0), "ceil");
    L.observers = (effects, stage) => (effects && effects.witnesses) || stage.present || ["a"];
    L.revealNames = function (thread, keys, roles) {
        const heard = new Set(roles || []);
        (keys || []).forEach(key => {
            const text = setup.t(key);
            for (const match of text.matchAll(/\{([abc])\}/g)) heard.add(match[1]);
        });
        heard.forEach(role => {
            const person = L.person(thread.cast[role]);
            if (!person) return;
            setup.NPC.revealEncounterName(person);
            thread.names[role] = setup.NPC.displayName(person);
        });
    };
    // Plan the entire transfer before touching either wallet. Accounts are
    // resolved from the current save, never cached across SugarCube restores.
    // External endpoints explicitly represent unmodelled buyers/collective
    // expenses; do not credit the resident merely carrying their cash box.
    L.tokenPlan = function (effects, thread) {
        const e = effects || {}, transfers = e.tokenTransfers || [];
        if (!Array.isArray(transfers) || !Number.isSafeInteger(e.tokens || 0)) return null;
        if (!transfers.length) return e.tokens ? null : [];
        const accounts = new Map();
        const get = id => {
            if (typeof id !== "string") return null;
            if (accounts.has(id)) return accounts.get(id);
            let account;
            if (id === "player") account = { id, balance: setup.Economy.tokens() };
            else if (/^external:[a-zA-Z][a-zA-Z0-9]*$/.test(id)) account = { id, external: true };
            else {
                const person = L.person(thread?.cast?.[id]);
                if (!L.adult(person)) return null;
                const profile = setup.NPCEconomy.profile(person);
                account = { id, person, profile, balance: profile.wallet, capacity: setup.NPCEconomy.MAX_WALLET };
            }
            accounts.set(id, account); return account;
        };
        let net = 0;
        for (const t of transfers) {
            if (!t || !Number.isSafeInteger(t.amount) || t.amount <= 0 || t.from === t.to) return null;
            const from = get(t.from), to = get(t.to);
            if (!from || !to || (from.person && from.person === to.person)) return null;
            if (!from.external) { if (from.balance < t.amount) return null; from.balance -= t.amount; }
            if (!to.external) { to.balance += t.amount; if (to.capacity !== undefined && to.balance > to.capacity) return null; }
            net += (t.to === "player" ? t.amount : 0) - (t.from === "player" ? t.amount : 0);
        }
        if (net !== (e.tokens || 0)) return null;
        return [...accounts.values()].filter(a => !a.external);
    };
    L.applyTokenPlan = function (plan) {
        for (const account of plan) {
            if (account.id === "player") setup.Economy.setTokens(account.balance);
            else { account.profile.wallet = account.balance; setup.NPCEconomy.cashStatus(account.person); }
        }
    };
    L.allowed = function (choice, thread) {
        if (!L.meets(choice.requires, thread)) return false;
        const effects = choice.effects || {};
        if (!L.tokenPlan(effects, thread)) return false;
        for (const [id, amount] of Object.entries(effects.supplies || {})) {
            if (amount < 0 && setup.Economy.supply(id) < -amount) return false;
        }
        return true;
    };
    L.ethics = function (person, tags) {
        if (!person) return 0;
        const p = person.personality || {};
        const value = key => Number.isFinite(Number(p[key])) ? Number(p[key]) : 50;
        const dimension = id => setup.NPCBehaviour.dimension(person, id);
        let score = 0;
        (tags || []).forEach(tag => {
            if (tag === "care") score += (dimension("compassion") - 45) / 22;
            if (tag === "exploit") score += (dimension("opportunism") - dimension("compassion")) / 20;
            if (tag === "truth") score += (value("honesty") - 48) / 23;
            if (tag === "conceal") score += (50 - value("honesty")) / 24;
            if (tag === "coerce") score += (dimension("dominance") - dimension("compassion")) / 22;
            if (tag === "loyalty") score += (dimension("loyalty") - 35) / 30;
            if (tag === "defy") score += (value("courage") - value("discipline")) / 25;
        });
        return setup.Utils.clamp(Math.round(score), -4, 4);
    };
    L.apply = function (effects, thread, stage, source, preparedPlan) {
        const e = effects || {};
        const plan = preparedPlan || L.tokenPlan(e, thread);
        if (!plan) return null;
        L.applyTokenPlan(plan);
        Object.entries(e.supplies || {}).forEach(([id, amount]) => {
            if (amount < 0) setup.Economy.consumeSupply(id, -amount);
            else setup.Inventory.addSupply(id, amount, { allowPartial: true, silent: true });
        });
        Object.entries(e.stats || {}).forEach(([id, delta]) => setup.PlayerState.changeStat(id, delta));
        Object.entries(e.rep || {}).forEach(([id, delta]) => setup.Reputation.district.change(Number(id), delta, source));
        if (e.hope) setup.BastionHope.change(e.hope, source, { source: "livingStories" });
        if (e.pressure) setup.EconomicPressure.addInfluence({ id: source, source: "livingStories", kind: "story", impacts: e.pressure, durationDays: e.days || 5 });
        const witnesses = L.observers(e, stage);
        const reactions = {};
        const affected = new Set(witnesses.concat(Object.keys(e.relations || {}), Object.keys(e.favors || {})));
        affected.forEach(role => {
            const person = L.person(thread.cast[role]);
            if (!person) return;
            const changes = { ...(e.relations && e.relations[role] || {}) };
            const sympathy = witnesses.includes(role) ? L.ethics(person, e.tags) : 0;
            if (sympathy) {
                changes.affinity = (changes.affinity || 0) + sympathy;
                changes.respect = (changes.respect || 0) + Math.sign(sympathy);
            }
            changes.familiarity = (changes.familiarity || 0) + 2;
            setup.SocialActions.changeRelation(person, changes, { ignoreSocialCaps: true });
            const valence = (changes.affinity || 0) + (changes.trust || 0) - (changes.resentment || 0);
            reactions[role] = Math.sign(valence);
            if (valence) setup.NPCMemory.record(person, {
                source, type: "sharedHistory", valence: valence < 0 ? -1 : 1,
                weight: Math.min(9, 3 + Math.floor(Math.abs(valence) / 3)), tags: (e.tags || []).concat("sharedStory")
            });
            if (e.favors && e.favors[role] > 0) setup.NPCMemory.addFavorOwed(person, e.favors[role], source);
        });
        Object.entries(e.flags || {}).forEach(([flag, value]) => { thread.flags[flag] = value; });
        return { reactions, awareRoles: Array.from(affected) };
    };
    L.choose = function (instance, choiceId) {
        const story = L.STORIES[instance && instance.storyId];
        const thread = story && L.thread(story.id);
        const active = setup.ContextEvents.ensure().activeEvent;
        if (!thread || thread.status !== "active" || thread.stage !== instance.stageId
            || thread.openInstance !== instance.instanceId || !active || active.instanceId !== instance.instanceId) return null;
        const stage = story.stages[thread.stage];
        const choice = stage.choices.find(c => c.id === choiceId);
        if (!choice || !L.allowed(choice, thread)) return null;
        const plan = L.tokenPlan(choice.effects, thread);
        if (!plan) return null;
        // Commit the idempotency lock before advancing time or touching money.
        thread.openInstance = null;
        setup.ContextEvents.setResolving(true);
        const source = `living:${story.id}:${thread.stage}:${choice.id}`;
        L.revealNames(thread, [choice.resultKey], L.observers(choice.effects, stage));
        const awareness = L.apply(choice.effects, thread, stage, source, plan);
        const duration = L.duration(choice);
        const resolvedAt = L.now();
        thread.flags[`${thread.stage}.${choice.id}`] = true;
        thread.history.push({ stage: thread.stage, choice: choice.id, minute: resolvedAt, resultKey: choice.resultKey, ...awareness });
        thread.lastResultKey = choice.resultKey;
        const next = choice.next || null;
        if (next) {
            thread.stage = next;
            const delay = choice.delay || stage.delay || [1440, 4320];
            thread.readyMinute = resolvedAt + duration + 15 * setup.RNG.int(Math.ceil(delay[0] / 15), Math.floor(delay[1] / 15), `living-delay:${source}`);
        } else {
            thread.status = "closed";
            thread.outcome = choice.ending || L.recordKey(story.id, instance.stageId, choice.id);
            thread.closedAt = setup.WorldState.clock();
            setup.ContextEvents.setFact(`living.outcome.${story.id}`, thread.outcome);
        }
        if (duration) setup.GameTime.advance(duration, { source: "living-story", suppressEvents: true });
        const genders = { player: (setup.PlayerState.character() || {}).sex };
        Object.entries(thread.cast).forEach(([role, id]) => { genders[role] = (L.person(id) || {}).sex; });
        const result = { title: L.text(story.titleKey, thread), text: L.text(choice.resultKey, thread), outcome: choice.id,
            tone: "neutral", details: { livingStoryId: story.id, stage: instance.stageId, choice: choice.id, next, cast: { ...thread.cast } },
            chronicle: { kind: "living", titleKey: story.titleKey, textKey: choice.resultKey,
                values: L.values(thread), genders } };
        setup.ContextEvents.showResult(instance, result);
        if (setup.LivingConnections && setup.LivingConnections.afterChoice)
            setup.LivingConnections.afterChoice(instance, thread);
        return result;
    };
    L.open = function (instance) {
        const story = L.STORIES[instance.storyId];
        if (!story || !story.stages[instance.stageId]) return false;
        if (!Object.values(instance.cast || {}).every(id => L.adult(L.person(id)))) {
            setup.ContextEvents.finish(instance, "actor_unavailable");
            return false;
        }
        const thread = L.start(instance);
        if (thread.status !== "active" || thread.stage !== instance.stageId) {
            setup.ContextEvents.finish(instance, "stale"); return false;
        }
        const stage = story.stages[thread.stage];
        // A promised follow-up has now genuinely taken place.
        thread.followUpRequested=false;
        thread.openInstance = instance.instanceId;
        const variant = (stage.variants || []).find(v => L.meets(v.requires, thread));
        const leadKey = variant ? variant.textKey : stage.textKey;
        const visibleChoices = stage.choices.filter(choice => !choice.hidden || L.meets(choice.requires, thread));
        L.revealNames(thread, [leadKey, ...visibleChoices.map(choice => choice.labelKey)], stage.present || ["a"]);
        setup.ContextEvents.openScene(L.text(story.titleKey, thread), content => {
            if (thread.lastResultKey) {
                setup.ContextEvents.paragraph(content, setup.t("living.ui.previously"), "living-recap-label");
                setup.ContextEvents.paragraph(content, L.text(thread.lastResultKey, thread), "living-recap");
            }
            setup.ContextEvents.paragraph(content, L.text(stage.titleKey, thread), "living-scene-title");
            const lead = L.text(leadKey, thread);
            lead.split("\n\n").forEach(paragraph => setup.ContextEvents.paragraph(content, paragraph, "context-event-lead"));
            const actions = document.createElement("div");
            actions.className = "central-action-list context-event-actions";
            content.appendChild(actions);
            stage.choices.forEach(choice => {
                if (choice.hidden && !L.meets(choice.requires, thread)) return;
                const allowed = L.allowed(choice, thread);
                let label = L.text(choice.labelKey, thread);
                const costs = [];
                if (choice.effects && choice.effects.tokens < 0) costs.push(setup.t("living.ui.tokens", { count: -choice.effects.tokens }));
                if (L.duration(choice)) costs.push(setup.t("living.ui.minutes", { count: L.duration(choice) }));
                if (costs.length) label += ` (${costs.join(" · ")})`;
                if (!allowed) label += ` — ${setup.t(!L.tokenPlan(choice.effects, thread) ? "living.ui.paymentUnavailable" : "living.ui.unavailable")}`;
                setup.ContextEvents.addButton(actions, label, () => L.choose(instance, choice.id), { disabled: !allowed });
            });
        }, "living-story-modal");
        return true;
    };
    L.install = function () {
        [...L.FAMILIES, L.ONGOING_FAMILY].forEach(family => setup.ContextEvents.register({
            id: `living_${family}`, family: `living_${family}`, repeatPolicy: "repeatable", difficultyTone: "neutral",
            weight: family === L.ONGOING_FAMILY ? L.ONGOING_WEIGHT : L.OPENING_WEIGHT,
            // Keep ordinary variety penalties intact, but a continuation is
            // not a repetition of the same event. Exempt both recent-event
            // and recent-family penalties for this one registry entry.
            ignoreRecencyPenalties: family === L.ONGOING_FAMILY,
            trigger: { locationIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], sources: ["travel", "wait", "ambient"], passages: setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.slice() },
            isEligible: context => L.pool(family, context).length > 0,
            createInstance: context => L.select(family, context), open: instance => L.open(instance)
        }));
        setup.ConversationProviders.register({
            id: "living-stories-memory", priority: 12,
            openingAddon(person) {
                const meetings = [];
                Object.values(setup.ContextEvents.ensure().threads).forEach(thread => {
                    if (!thread || !thread.livingVersion || !L.STORIES[thread.storyId]) return;
                    const role = Object.keys(thread.cast).find(key => thread.cast[key] === person.id);
                    if (!role) return;
                    (thread.history || []).forEach(entry => {
                        if ((entry.awareRoles || []).includes(role)) meetings.push({ thread, entry, role });
                    });
                });
                meetings.sort((a, b) => b.entry.minute - a.entry.minute);
                if (!meetings.length) return null;
                // A memory is voiced at most once every three days by this
                // speaker, and the same witnessed scene is not repeated for
                // at least 45 days. The bookkeeping lives in the save.
                const day=setup.WorldState.currentDay();
                const state=setup.WorldState.section("livingMemory128",{speakers:{},scenes:{}});
                if(!state.speakers||typeof state.speakers!=="object")state.speakers={};
                if(!state.scenes||typeof state.scenes!=="object")state.scenes={};
                if(day-Number(state.speakers[person.id]||-1000)<3)return null;
                const eligible=meetings.slice(0,8).filter(({thread,entry})=>
                    day-Number(state.scenes[`${person.id}:${thread.storyId}:${entry.stage}:${entry.minute}`]||-1000)>=45);
                if(!eligible.length)return null;
                const offset=Math.abs(setup.Utils.stringHash(`living-memory128:${person.id}:${day}`))%eligible.length;
                const {thread,entry,role}=eligible[offset];
                state.speakers[person.id]=day;
                state.scenes[`${person.id}:${thread.storyId}:${entry.stage}:${entry.minute}`]=day;
                // Sparse cleanup caps the additional serialized memory index.
                if(Object.keys(state.scenes).length>600){
                    for(const [key,value] of Object.entries(state.scenes))if(day-Number(value)>120)delete state.scenes[key];
                }
                const reaction = entry.reactions && entry.reactions[role] || 0;
                return setup.t(reaction > 0 ? "living.ui.sharedGood" : reaction < 0 ? "living.ui.sharedBad" : "living.ui.shared", {
                    title: L.text(L.STORIES[thread.storyId].titleKey, thread)
                });
            }
        });
    };
})();