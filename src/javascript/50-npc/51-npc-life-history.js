"use strict";

/* NPC life history — a small, reusable biographical layer. Only consequential NPCs
 * acquire storage; seeded links and personalities are never copied here.
 * Player-facing views MUST consult EventLedger knowledge, never raw life data. */
setup.NPCLife = setup.NPCLife || {};
setup.NPCLife.LIMIT = 16;
setup.NPCLife.STATUS_TYPES = Object.freeze(["injured", "indebted", "bereaved", "sanctioned"]);
setup.NPCLife.FACT_TAGS = Object.freeze(["injuredAtWork", "inDebtTo", "bereaved", "helped", "exploited", "refusedHelp", "accused", "witnessed", "sanctioned", "defended", "retaliated", "lentMoney", "helpedOther", "deniedHelp", "quarreled", "reconciled", "repaidDebt", "pressured", "wagesWithheld", "shelterThreatened", "blackmailed",
    "spared", "sheltered", "protected", "submitted", "resisted", "denounced",
    "serviceDemand", "wagePressure", "bedThreat", "secretThreat", "refusedDominance",
    "offerBunk", "offerProtection", "submitPressure", "resistPressure", "reportPressure",
    // v233: directed facts are genuine biography, not disposable gossip.
    "sharedFood", "receivedFood", "stoleRations", "wasRobbed", "supportedFamily",
    "receivedFamilyHelp", "tendedInjury", "receivedCare", "soldMyceliumWater",
    "boughtMyceliumWater", "helpedWithdrawal", "receivedWithdrawalCare",
    "metPrivately", "challengedRank", "wasChallenged", "imposedDebtService",
    "workedUnderDebt", "resistedBondage", "facedBondedResistance",
    "confrontedThief", "facedTheftAccusation", "recoveredRations", "returnedRations",
    "retaliatedAtWork", "sufferedReprisal", "yieldedAuthority", "wonWorkplaceRespect",
    "struggledInRecovery", "sawRecoveryStruggle", "heldThroughWithdrawal", "supportedRecovery",
    "lostTrustAfterTheft", "stillAngryOverTheft", "soughtTruceAfterTheft", "acceptedUncertainTruce",
    "retainedWorkplaceVoice", "keptWordAfterChallenge", "facedRecoverySetback",
    "witnessedRecoverySetback", "keptRecoveryEffort", "supportedFurtherRecovery",
    "rememberedCensure", "sawCensureConsequences"]);
setup.NPCLife.day = () => Math.max(1, Math.floor(Number(setup.WorldState.currentDay()) || 1));
setup.NPCLife.adult = person => Boolean(person && person.alive !== false && !person.isMinor
    && Number.isFinite(Number(person.age)) && Number(person.age) >= 18);
setup.NPCLife.person = id => setup.NPCState.personById(String(id || ""));
setup.NPCLife.life = function (person, create = false) {
    if (!person || typeof person !== "object") return null;
    if (!person.lifeHistory || typeof person.lifeHistory !== "object") {
        if (!create) return null;
        person.lifeHistory = { facts: [], statuses: {} };
    }
    const life = person.lifeHistory;
    if (!Array.isArray(life.facts)) life.facts = [];
    if (!life.statuses || typeof life.statuses !== "object" || Array.isArray(life.statuses)) life.statuses = {};
    return life;
};
setup.NPCLife.hasTag = function (id, tag, sinceDay = 1) {
    const person = typeof id === "object" ? id : setup.NPCLife.person(id);
    const life = setup.NPCLife.life(person);
    return Boolean(life && life.facts.some(fact => fact.tag === tag && Number(fact.day) >= Number(sinceDay)));
};
setup.NPCLife.getStatus = function (id, kind) {
    const person = typeof id === "object" ? id : setup.NPCLife.person(id);
    const life = setup.NPCLife.life(person);
    const status = life && life.statuses[String(kind)];
    if (!status || (status.untilDay && Number(status.untilDay) < setup.NPCLife.day())) return null;
    return status;
};
setup.NPCState.setStatus = function (personId, kind, options = {}) {
    const person = typeof personId === "object" ? personId : setup.NPCLife.person(personId);
    if (!setup.NPCLife.adult(person) || !setup.NPCLife.STATUS_TYPES.includes(kind)) return false;
    const settings = options && typeof options === "object" ? options : {};
    const life = setup.NPCLife.life(person, true);
    if (settings.clear === true) {
        delete life.statuses[kind];
        return true;
    }
    const untilDay = settings.untilDay == null ? null : Math.max(setup.NPCLife.day(), Math.floor(Number(settings.untilDay) || 0));
    if (kind === "indebted") {
        const creditor = setup.NPCLife.person(settings.toId);
        if (!setup.NPCLife.adult(creditor) || creditor.id === person.id) return false;
    }
    life.statuses[kind] = {
        sinceDay: setup.NPCLife.day(), untilDay,
        eventId: settings.eventId ? String(settings.eventId) : null,
        ...(kind === "indebted" ? { toId: String(settings.toId), amount: Math.max(0, Math.round(Number(settings.amount) || 0)) } : {})
    };
    return true;
};
setup.NPCLife.note = function (personId, settings) {
    const person = setup.NPCLife.person(personId);
    if (!setup.NPCLife.adult(person) || !settings || !setup.NPCLife.FACT_TAGS.includes(settings.tag)) return null;
    const life = setup.NPCLife.life(person, true);
    const eventId = String(settings.eventId || "");
    if (!eventId || life.facts.some(fact => fact.eventId === eventId && fact.tag === settings.tag)) return null;
    const entry = { tag: String(settings.tag), eventId, day: setup.NPCLife.day() };
    if (settings.targetId) entry.targetId = String(settings.targetId);
    life.facts.push(entry);
    if (life.facts.length > setup.NPCLife.LIMIT) life.facts.splice(0, life.facts.length - setup.NPCLife.LIMIT);
    if (settings.status) setup.NPCState.setStatus(person, settings.status, {
        toId: settings.targetId, amount: settings.amount, untilDay: settings.untilDay, eventId
    });
    return entry;
};
/* Additive, idempotent consequences of a single ledger fact. No hidden truths
 * are published to the player. Existing generated social links are updated,
 * not cloned into a second graph. */
setup.NPCLife.changeLink = function (fromId, toId, changes) {
    const first = setup.NPCLife.person(fromId);
    const second = setup.NPCLife.person(toId);
    if (!setup.NPCLife.adult(first) || !setup.NPCLife.adult(second) || first.id === second.id) return false;
    if (!Array.isArray(first.socialLinks)) first.socialLinks = [];
    const existing = setup.NPC.getLink(first, second.id);
    // Keep additions bounded even in a century-long campaign.
    if (!existing && first.socialLinks.length >= 32) return false;
    const link = setup.NPC.ensureLink(first, second.id);
    ["affinity", "trust", "respect", "resentment", "fear"].forEach(key => {
        if (!Object.prototype.hasOwnProperty.call(changes || {}, key)) return;
        const delta = Number(changes[key]);
        if (Number.isFinite(delta)) link[key] = setup.Utils.clamp((Number(link[key]) || 0) + delta, -100, 100);
    });
    return true;
};
setup.NPCLife.knownFacts = function (person) {
    const life = setup.NPCLife.life(person);
    if (!life) return [];
    return life.facts.filter(fact => {
        if (!setup.EventLedger.knows(fact.eventId, "player")) return false;
        // Learning a fallible NPC rumour or hearing a participant's claim does
        // NOT entitle the player to see the hidden biographical truth as fact.
        // Such accounts are still shown separately by EventLedger.forActor().
        // An inspected, corroborated wage record may establish the fact.
        if (String(fact.eventId || "").startsWith("npc-autonomy:")) {
            const decision = setup.NarrativeOpportunities
                && setup.NarrativeOpportunities.decision(fact.eventId);
            return Boolean(decision && decision.verified === "supports");
        }
        return true;
    });
};
setup.NPCLife.knownResidents = function () {
    return setup.NPCState.population().filter(person => person && person.alive !== false
        && person.knowledge && Number(person.knowledge.nameLevel) > 0);
};
/* Generic authored debt: the event is the authority for its delivery, and the
 * counterparty relationship can react independently of the player's choices. */
setup.NPCLife.createDebt = function (debtorId, creditorId, amount, id, audience = []) {
    const debtor = setup.NPCLife.person(debtorId), creditor = setup.NPCLife.person(creditorId);
    const total = Math.max(0, Math.floor(Number(amount) || 0));
    if (!setup.NPCLife.adult(debtor) || !setup.NPCLife.adult(creditor) || debtor.id === creditor.id || !total || !id) return null;
    return setup.EventLedger.emit({ id: String(id), source: "population", family: "debt", type: "debtOpened",
        actorIds: [debtor.id, creditor.id], knownTo: audience,
        npcFacts: [{ personId: debtor.id, tag: "inDebtTo", status: "indebted", targetId: creditor.id, amount: total }],
        impacts: [{ type: "npcLink", personId: debtor.id, targetId: creditor.id, changes: { trust: -1, resentment: 2 } }]
    });
};
setup.EventLedger.subscribe("npc-life-history", record => {
    (record.npcFacts || []).forEach(fact => {
        setup.NPCLife.note(fact.personId, { ...fact, eventId: record.id });
    });
    // A death has a social cost even when the player did not cause it. Only
    // established close bonds react; no private death is automatically public.
    if (record.type === "death" && record.source === "population") {
        const deceasedId = record.actorIds && record.actorIds[0];
        if (!deceasedId) return;
        const close = ["parent", "child", "sibling", "spouse", "partner", "bestFriend"];
        setup.NPCState.population().forEach(person => {
            if (!setup.NPCLife.adult(person) || !Array.isArray(person.socialLinks)) return;
            const link = person.socialLinks.find(item => item.targetId === deceasedId);
            if (!link || !Array.isArray(link.roles) || !link.roles.some(role => close.includes(role))) return;
            setup.NPCLife.note(person.id, { tag: "bereaved", status: "bereaved", eventId: record.id,
                targetId: deceasedId, untilDay: setup.NPCLife.day() + 14 });
        });
    }
});

/* The first notebook only contains encounters and facts the player actually
 * learned. It does not reveal private debtor names, secret links or hidden
 * verdicts merely because the engine knows them. */
setup.NPCLife.COPY = Object.freeze({
    en: { menu: "People notebook", search: "Search by name…", noMatches: "No people match that name.", remembered: "Recorded moments", title: "People notebook", intro: "Only people and memories you have actually learned about appear here.", empty: "You have not learned anyone's name yet.", back: "All people", noFacts: "No notable shared history recorded.", events: "What you know", injuredAtWork: "Injured at work", inDebtTo: "Owes someone money", bereaved: "Has lost someone close", helped: "Received help", exploited: "Help came with a demand", refusedHelp: "Help was refused", accused: "Was accused", witnessed: "Witnessed an incident", sanctioned: "Was punished", defended: "Stood by someone after an accusation", retaliated: "Struck back after an accusation", lentMoney: "Lent money", helpedOther: "Helped another resident", deniedHelp: "Refused a request for help", quarreled: "Argued with someone", reconciled: "Reconciled with someone", repaidDebt: "Repaid part of a debt", pressured: "Pressured for a service", wagesWithheld: "Pay withheld", shelterThreatened: "Threatened with losing a bunk", blackmailed: "Threatened over a secret", spared: "Spared an abuse of power", sheltered: "Given shelter", protected: "Protected", submitted: "Yielded under pressure", resisted: "Refused a demand", stoodTogether: "Stood with someone", denounced: "Reported pressure", day: "Day {day}", profession: "Profession", unknown: "Unknown" },
    fr: { menu: "Carnet des personnes", search: "Rechercher un nom…", noMatches: "Aucune personne ne correspond à ce nom.", remembered: "Moments consignés", title: "Carnet des personnes", intro: "Seules les personnes et les histoires dont vous avez réellement connaissance figurent ici.", empty: "Vous ne connaissez encore le nom de personne.", back: "Toutes les personnes", noFacts: "Aucun souvenir important connu.", events: "Ce que vous savez", injuredAtWork: "Blessure aux Ateliers", inDebtTo: "Doit de l'argent à quelqu'un", bereaved: "A perdu un proche", helped: "A reçu de l'aide", exploited: "A reçu une aide intéressée", refusedHelp: "S'est vu refuser de l'aide", accused: "A été accusé", witnessed: "A été témoin", sanctioned: "A été sanctionné", defended: "A soutenu quelqu’un après une accusation", retaliated: "S’est vengé d’une accusation", lentMoney: "A pr\u00eat\u00e9 de l\u2019argent", helpedOther: "A aid\u00e9 un autre habitant", deniedHelp: "A refus\u00e9 de rendre service", quarreled: "S\u2019est disput\u00e9 avec quelqu\u2019un", reconciled: "S\u2019est r\u00e9concili\u00e9", repaidDebt: "A rembours\u00e9 une dette", pressured: "Service exigé sous pression", wagesWithheld: "Paie retenue", shelterThreatened: "Menacé de perdre sa couche", blackmailed: "Menacé par un secret", spared: "Épargné par un abus de pouvoir", sheltered: "Hébergé", protected: "Protégé", submitted: "A cédé à la pression", resisted: "A résisté", stoodTogether: "A soutenu un habitant", denounced: "A dénoncé une menace", day: "Jour {day}", profession: "Métier", unknown: "Inconnu" },
    es: { menu: "Cuaderno de personas", search: "Buscar por nombre…", noMatches: "No hay personas que coincidan con ese nombre.", remembered: "Momentos registrados", title: "Cuaderno de personas", intro: "Solo aparecen las personas y los hechos que has llegado a conocer.", empty: "Todavía no conoces el nombre de nadie.", back: "Todas las personas", noFacts: "No hay recuerdos importantes conocidos.", events: "Lo que sabes", injuredAtWork: "Herida en el trabajo", inDebtTo: "Debe dinero a alguien", bereaved: "Ha perdido a alguien cercano", helped: "Recibió ayuda", exploited: "La ayuda exigió un favor", refusedHelp: "Le negaron ayuda", accused: "Fue acusado", witnessed: "Presenció un incidente", sanctioned: "Fue castigado", defended: "Defendió a alguien tras una acusación", retaliated: "Se vengó de una acusación", lentMoney: "Prest\u00f3 dinero", helpedOther: "Ayud\u00f3 a otro habitante", deniedHelp: "Se neg\u00f3 a ayudar", quarreled: "Discuti\u00f3 con alguien", reconciled: "Se reconcili\u00f3", repaidDebt: "Devolvi\u00f3 parte de una deuda", pressured: "Presionado para prestar un servicio", wagesWithheld: "Paga retenida", shelterThreatened: "Amenaza de quitarle la cama", blackmailed: "Amenaza por un secreto", spared: "Evitó un abuso de poder", sheltered: "Acogido", protected: "Protegido", submitted: "Cedió a la presión", resisted: "Se resistió", stoodTogether: "Apoyó a otra persona", denounced: "Denunció la presión", day: "Día {day}", profession: "Profesión", unknown: "Desconocido" },
    hu: { menu: "Személyek naplója", search: "Keresés név szerint…", noMatches: "Nincs ilyen nevű ismert személy.", remembered: "Feljegyzett pillanatok", title: "Személyek naplója", intro: "Csak az ismert személyek és a valóban megismert történetek láthatók.", empty: "Még senkinek sem tudod a nevét.", back: "Minden személy", noFacts: "Nincs ismert fontos emlék.", events: "Amit tudsz", injuredAtWork: "Munkahelyi sérülés", inDebtTo: "Tartozik valakinek", bereaved: "Elveszített valakit", helped: "Segítséget kapott", exploited: "Feltételhez kötött segítséget kapott", refusedHelp: "Nem kapott segítséget", accused: "Megvádolták", witnessed: "Esemény tanúja", sanctioned: "Megbüntették", defended: "Kiállt valaki mellett egy vád után", retaliated: "Megtorolt egy vádat", lentMoney: "P\u00e9nzt adott k\u00f6lcs\u00f6n", helpedOther: "Seg\u00edtett egy m\u00e1sik lak\u00f3nak", deniedHelp: "Nem volt hajland\u00f3 seg\u00edteni", quarreled: "\u00d6sszeveszett valakivel", reconciled: "Kib\u00e9k\u00fclt valakivel", repaidDebt: "T\u00f6rlesztette a tartoz\u00e1s\u00e1t", pressured: "Szolgálatra kényszerítették", wagesWithheld: "Visszatartott bér", shelterThreatened: "Ágya elvesztésével fenyegették", blackmailed: "Titkával zsarolták", spared: "Megkímélték a visszaéléstől", sheltered: "Szállást kapott", protected: "Megvédték", submitted: "Engedett a nyomásnak", resisted: "Ellenállt", stoodTogether: "Kiállt egy másik lakó mellett", denounced: "Feljelentette a fenyegetést", day: "{day}. nap", profession: "Foglalkozás", unknown: "Ismeretlen" }
});
setup.NPCLife.label = function (key, values) {
    const language = setup.getLanguage && setup.getLanguage();
    const dictionary = setup.NPCLife.COPY[language] || setup.NPCLife.COPY.en;
    return String(dictionary[key] || setup.NPCLife.COPY.en[key] || key)
        .replace(/\{(\w+)\}/g, (_, name) => String(values && values[name] !== undefined ? values[name] : ""));
};
/* The same observer-filtered people view is shared by the Chronicle and the
 * optional stand-alone notebook used by older NPC interactions. Only the
 * CONTENT region is replaced when a person is selected: Chronicle tabs stay
 * visible and never trigger game time or a state/save mutation. */
setup.NPCLife.renderNotebook = function (content, options = {}) {
    const root = document.createElement("div");
    root.className = "npc-notebook";
    content.appendChild(root);
    const element = (tag, text, className) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = String(text);
        return node;
    };
    let currentQuery = "";
    const normal = value => String(value || "").normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
    const show = id => {
        root.replaceChildren();
        if (!id) {
            if (!options.embedded) root.appendChild(element("p", setup.NPCLife.label("intro"), "npc-notebook-intro"));
            const search = setup.PilotUI.presentationControl(element("input", undefined, "npc-notebook-search"));
            search.type = "search";
            search.autocomplete = "off";
            search.spellcheck = false;
            search.placeholder = setup.NPCLife.label("search");
            search.setAttribute("aria-label", setup.NPCLife.label("search"));
            search.value = currentQuery;
            root.appendChild(search);

            const people = setup.NPC.sortForDisplay(setup.NPCLife.knownResidents());
            const list = element("div", undefined, "npc-notebook-results");
            root.appendChild(list);
            const refresh = () => {
                currentQuery = search.value;
                list.replaceChildren();
                const matches = people.filter(person => normal(setup.NPC.displayName(person)).includes(normal(currentQuery.trim())));
                if (!matches.length) {
                    list.appendChild(element("p", setup.NPCLife.label(people.length ? "noMatches" : "empty"), "modal-empty"));
                    return;
                }
                for (const person of matches) {
                    const row = setup.PilotUI.presentationControl(element("button", setup.NPC.displayName(person), "npc-notebook-person"));
                    row.replaceChildren(setup.PilotUI.residentPortraitOrBlank(person, "pilot-icon npc-notebook-portrait"), document.createTextNode(setup.NPC.displayName(person)));
                    row.type = "button";
                    row.dataset.npcId = person.id;
                    row.addEventListener("click", () => show(person.id));
                    list.appendChild(row);
                }
            };
            search.addEventListener("input", refresh);
            refresh();
            // Keep known, actionable accounts accessible after the people list,
            // without allowing private biographies to leak into search results.
            if (setup.NarrativeOpportunities) setup.NarrativeOpportunities.renderNotebook(root);
            return;
        }
        const person = setup.NPCLife.person(id);
        // Only names the player has actually learned may reveal a profile.
        if (!person || !setup.NPCLife.knownResidents().some(known => known.id === id)) return show(null);
        const back = setup.PilotUI.presentationControl(element("button", setup.NPCLife.label("back"), "npc-notebook-back"));
        back.type = "button";
        back.addEventListener("click", () => show(null));
        root.appendChild(back);
        const heading = element("div", undefined, "npc-notebook-identity");
        const portrait = setup.PilotUI.residentPortrait(person, "npc-notebook-identity-portrait");
        const identity = element("div");
        identity.appendChild(element("h3", setup.NPC.displayName(person)));
        if (setup.NPC.isOccupationKnown(person)) identity.appendChild(element("p", `${setup.NPCLife.label("profession")}: ${setup.NPC.professionLabel(person)}`));
        if (portrait) heading.appendChild(portrait);
        heading.appendChild(identity);
        root.appendChild(heading);
        root.appendChild(element("h4", setup.NPCLife.label("events")));
        const facts = setup.NPCLife.knownFacts(person);
        const events = setup.EventLedger.forActor(person.id, { limit: 24 });
        if (!facts.length && !events.length) root.appendChild(element("p", setup.NPCLife.label("noFacts"), "modal-empty"));
        facts.forEach(fact => {
            root.appendChild(element("p", `${setup.NPCLife.label("day", { day: fact.day })} — ${setup.NPCLife.label(fact.tag)}`, "npc-notebook-fact"));
        });
        // Only the observer's actual wording. Never hidden truth or cast.
        events.filter(event => event.account && (event.account.text || event.account.key))
            .filter(event => !facts.some(f => f.eventId === event.id)).slice(-8).forEach(event => {
                const account = event.account;
                const value = setup.NPCLife.accountText ? setup.NPCLife.accountText(account)
                    : account.text || (account.key && setup.t(account.key, account.values || {}));
                if (value) root.appendChild(element("p", `${setup.NPCLife.label("day", { day: event.day })} — ${value}`, "npc-notebook-fact"));
            });
    };
    show(null);
    return root;
};
setup.GameModal.openPeopleNotebook = function () {
    setup.GameModal.open(setup.NPCLife.label("title"), content => {
        setup.NPCLife.renderNotebook(content);
    }, "npc-notebook-modal", null, { readOnly: true });
};
