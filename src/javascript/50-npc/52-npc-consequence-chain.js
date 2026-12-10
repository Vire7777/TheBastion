"use strict";

/* v0.1.222 — Small, visible consequences, not a second simulation of every
 * inhabitant. A workshop injury may cause a real debt. Its debtor can speak
 * to the player; a later Council enquiry reads the SAME biographical facts.
 * Canon: Soupir I, chapters 1, 4, 7-9 (rationing, fear and institutional blame).
 * The injury/debt/choice mechanisms are game inventions compatible with it. */
setup.NPCThreads = setup.NPCThreads || {};
setup.NPCThreads.CREDIT_OCCUPATIONS = Object.freeze(["fence", "smuggler", "dealer", "vendor", "merchant", "trader"]);
setup.NPCThreads.INTERVENTIONS = Object.freeze(["helped", "exploited", "refusedHelp"]);
setup.NPCThreads.texts = Object.freeze({
    fr: {
        ask: "L'interroger sur sa dette", help: "Lui donner {amount} jetons, sans condition",
        exploit: "Racheter sa dette ({amount} jetons) contre un service à venir",
        refuse: "Lui dire de se débrouiller", heading: "Cette blessure n'est pas guérie",
        disclosure: "{name} garde le bras contre les côtes. « Depuis les Ateliers, j'ai raté deux services. Le logeur s'en fout. J'ai emprunté {amount} jetons à {creditor}. Il voudra davantage avant la fin de la semaine. » Le Bourdon passe sous les semelles. {name} attend que vous disiez quelque chose.",
        gift: "Vous comptez {amount} jetons dans sa main noircie. {name} n'en croit d'abord rien. « Je m'en souviendrai. » Le prêteur n'a pas disparu, mais la dette a diminué.",
        seized: "Vous payez {amount} jetons directement au prêteur. {name} comprend à votre façon de le regarder que la dette a simplement changé de propriétaire. « Et je vous devrai quoi, maintenant ? »",
        rejected: "« Alors pourquoi m'avoir fait parler ? » {name} ramène sa manche sur la blessure. La cloche des Ateliers sonne. Personne ne s'arrête.",
        poor: "Vous n'avez pas assez de jetons. {name} regarde votre bourse, puis détourne les yeux.",
        gone: "La discussion n'a plus lieu d'être : la dette a changé de mains ou la personne n'est plus disponible.",
        warning: "Le contremaître a gardé son poste. L'ouvrier, pas ses journées de salaire."
    },
    en: {
        ask: "Ask about the debt", help: "Give them {amount} tokens with no conditions",
        exploit: "Buy out the debt ({amount} tokens) for a future favour",
        refuse: "Tell them to manage on their own", heading: "The injury has not healed",
        disclosure: "{name} holds an arm tight to their ribs. 'Since the workshop injury I've missed two shifts. The landlord doesn't care. I borrowed {amount} tokens from {creditor}. There'll be interest by the week's end.' The Hum rolls under your boots. {name} waits.",
        gift: "You count {amount} tokens into the grime of their palm. At first {name} stares at the money. 'I won't forget.' The lender is still there, but the debt is smaller.",
        seized: "You settle {amount} tokens with the lender. {name} understands from your expression that the obligation merely changed hands. 'What will I owe you now?'",
        rejected: "'Then why did you make me tell you?' {name} pulls a sleeve over the wound. The workshop bell rings. Nobody stops.",
        poor: "You do not have enough tokens. {name} looks at your purse, then away.",
        gone: "That debt can no longer be discussed. Its owner or its terms have changed.",
        warning: "The foreman kept his job. The injured worker did not keep their wages."
    },
    es: {
        ask: "Preguntar por la deuda", help: "Darle {amount} fichas sin condiciones",
        exploit: "Comprar la deuda ({amount} fichas) a cambio de un favor futuro",
        refuse: "Decirle que se las arregle", heading: "La herida no ha cicatrizado",
        disclosure: "{name} aprieta el brazo contra las costillas. «Desde el accidente en los Talleres he perdido dos turnos. Al casero no le importa. Pedí {amount} fichas a {creditor}. Habrá intereses antes del fin de semana». El Zumbido cruza el suelo. {name} espera.",
        gift: "Cuenta {amount} fichas sobre su mano sucia. {name} mira las monedas sin creérselo. «No lo olvidaré». El prestamista sigue ahí, pero la deuda disminuyó.",
        seized: "Paga {amount} fichas al prestamista. {name} comprende por su mirada que la deuda solo cambió de dueño. «¿Y ahora qué le deberé a usted?»",
        rejected: "«¿Y para qué me has preguntado?». {name} se cubre la herida. Suena la campana de los Talleres. Nadie se detiene.",
        poor: "No tiene suficientes fichas. {name} mira su bolsa y aparta los ojos.",
        gone: "Ya no es posible discutir esa deuda.",
        warning: "El capataz conservó su puesto. El trabajador no conservó su salario."
    },
    hu: {
        ask: "Rákérdezni a tartozására", help: "Adni neki {amount} zsetont feltétel nélkül",
        exploit: "Kiváltani a tartozását ({amount} zseton) egy későbbi szívességért",
        refuse: "Azt mondani, boldoguljon egyedül", heading: "A seb még nem gyógyult be",
        disclosure: "{name} a bordáihoz szorítja a karját. „A műhelybeli baleset óta két műszakot kihagytam. A főbérlőt nem érdekli. {amount} zsetont kértem kölcsön {creditor} kezéből. A hét végéig kamatot követel.” A Mélyzúgás megremegteti a padlót. {name} vár.",
        gift: "{amount} zsetont számol a piszkos tenyerébe. {name} csak nézi a pénzt. „Ezt nem felejtem el.” A hitelező nem tűnt el, de a tartozás kisebb lett.",
        seized: "{amount} zsetont fizet a hitelezőnek. {name} a tekintetéből megérti, hogy csak új gazdája lett a tartozásnak. „És most mivel tartozom magának?”",
        rejected: "„Akkor minek kérdezett?” {name} a sebére húzza az ingujját. Megszólal a műhelyharang. Senki sem áll meg.",
        poor: "Nincs elég zsetonja. {name} a pénztárcájára pillant, aztán elfordul.",
        gone: "Erről a tartozásról már nem lehet beszélni.",
        warning: "A művezető megtartotta az állását. A sérült munkás nem kapta meg a bérét."
    }
});
setup.NPCThreads.text = function (key, values = {}) {
    const language = setup.getLanguage ? setup.getLanguage() : "en";
    const dict = setup.NPCThreads.texts[language] || setup.NPCThreads.texts.en;
    return String(dict[key] || setup.NPCThreads.texts.en[key] || key)
        .replace(/\{(\w+)\}/g, (_, k) => values[k] == null ? "" : String(values[k]));
};
setup.NPCThreads.person = id => setup.NPCLife.person(id);
setup.NPCThreads.injuryFacts = function (person) {
    const life = setup.NPCLife.life(person);
    return life ? life.facts.filter(f => f.tag === "injuredAtWork").slice().reverse() : [];
};
setup.NPCThreads.borrowedFrom = function (person) {
    const current = setup.NPCLife.getStatus(person, "indebted");
    if (current && setup.NPCLife.adult(setup.NPCThreads.person(current.toId))) return current.toId;
    const ledger = setup.EventLedger.forActor(person.id, { tags: "inDebtTo", internal: true, limit: 30 });
    for (let i = ledger.length - 1; i >= 0; i--) {
        const facts = ledger[i].npcFacts || [];
        const fact = facts.find(item => item.personId === person.id && item.tag === "inDebtTo");
        if (fact && setup.NPCLife.adult(setup.NPCThreads.person(fact.targetId))) return fact.targetId;
    }
    return null;
};
/* Keep interventions scoped to their originating loan. A resident who was
 * exploited last month must be able to ask for help with a NEW injury; old
 * favours cannot change an unrelated witness statement. */
setup.NPCThreads.latestDebtEvent = function (person) {
    if (!person) return null;
    const current = setup.NPCLife.getStatus(person, "indebted");
    if (current && current.eventId) return current.eventId;
    const life = setup.NPCLife.life(person);
    const fact = life && life.facts.slice().reverse().find(item => item.tag === "inDebtTo");
    return fact ? fact.eventId : null;
};
setup.NPCThreads.intervention = function (person, loanEventId) {
    const life = setup.NPCLife.life(person);
    const loan = loanEventId || setup.NPCThreads.latestDebtEvent(person);
    const fact = loan && life && life.facts.slice().reverse().find(item =>
        item.eventId === `debt-intervention:${loan}` && setup.NPCThreads.INTERVENTIONS.includes(item.tag));
    return fact ? fact.tag : null;
};
setup.NPCThreads.testimony = function (person, loanEventId) {
    const tag = person && setup.NPCThreads.intervention(person, loanEventId);
    return tag === "helped" ? "grateful" : tag === "exploited" ? "coerced"
        : tag === "refusedHelp" ? "abandoned" : "afraid";
};
setup.NPCThreads.chooseCreditor = function (debtor, injuryEventId) {
    const population = setup.NPCState.population();
    const available = population.filter(person => setup.NPCLife.adult(person) && person.id !== debtor.id
        && (Number(person.workLocation) === 10 || Number(person.homeLocation) === 10)
        && setup.NPCThreads.CREDIT_OCCUPATIONS.includes(person.occupation));
    // A Lower District creditor is a named resident, not a phantom loan shark.
    if (!available.length) return null;
    available.sort((a, b) => Math.abs(setup.Utils.stringHash(`${injuryEventId}:${a.id}`))
        - Math.abs(setup.Utils.stringHash(`${injuryEventId}:${b.id}`)) || a.id.localeCompare(b.id));
    return available[0];
};
setup.NPCThreads.advanceDay = function () {
    if (!setup.WorldState.hasSeenMap()) return 0;
    const root = setup.WorldState.record(); // state-record: ensure
    if (!root.npcNarrative || typeof root.npcNarrative !== "object") root.npcNarrative = { lastDay: 0 };
    const current = setup.WorldState.currentDay();
    if (root.npcNarrative.lastDay >= current) return 0;
    root.npcNarrative.lastDay = current;
    let created = 0;
    // Restrict to the consequences of actual injuries; no free-running NPC simulation.
    for (const debtor of setup.NPCState.population()) {
        if (!setup.NPCLife.adult(debtor)) continue;
        if (setup.NPCLife.getStatus(debtor, "indebted")) continue;
        for (const fact of setup.NPCThreads.injuryFacts(debtor)) {
            if (current <= Number(fact.day) || current > Number(fact.day) + 4) continue;
            const id = `injury-debt:${fact.eventId}`;
            if (setup.EventLedger.has(id)) break;
            const creditor = setup.NPCThreads.chooseCreditor(debtor, fact.eventId);
            if (!creditor) break;
            const amount = 12 + (Math.abs(setup.Utils.stringHash(`loan:${fact.eventId}`)) % 9);
            if (setup.NPCLife.createDebt(debtor.id, creditor.id, amount, id)) created++;
            break;
        }
    }
    return created;
};
setup.WorldTimeHooks.register("injured-worker-debt", () => setup.NPCThreads.advanceDay(), -1);
setup.NPCThreads.debt = function (person) {
    if (!setup.NPCLife.adult(person)) return null;
    const debt = setup.NPCLife.getStatus(person, "indebted");
    return debt && setup.NPCLife.adult(setup.NPCThreads.person(debt.toId)) && Number(debt.amount) > 0 ? debt : null;
};
setup.NPCThreads.canDiscuss = function (person) {
    const debt = setup.NPCThreads.debt(person);
    if (!debt || setup.NPCThreads.intervention(person, debt.eventId)) return false;
    return setup.NPCThreads.injuryFacts(person).some(fact => setup.EventLedger.knows(fact.eventId, "player"));
};
setup.NPCThreads.resolveIntervention = function (person, action) {
    const debt = setup.NPCThreads.debt(person);
    if (!debt || setup.NPCThreads.intervention(person, debt.eventId)) return { text: setup.NPCThreads.text("gone") };
    if (!setup.EventLedger.knows(debt.eventId, "player")) return { text: setup.NPCThreads.text("gone") };
    const name = setup.World.personName(person);
    const amount = action === "help" ? Math.min(10, debt.amount) : debt.amount;
    if ((action === "help" || action === "exploit") && Number(setup.Economy.tokens()) < amount) {
        return { text: setup.NPCThreads.text("poor", { name }) };
    }
    if (!["help", "exploit", "refuse"].includes(action)) return { text: setup.NPCThreads.text("gone") };
    if (amount > 0 && action !== "refuse") {
        if (!setup.Economy.pay(amount)) return { text: setup.NPCThreads.text("poor", { name }) };
        const remaining = Math.max(0, Number(debt.amount) - amount);
        if (remaining) debt.amount = remaining;
        else setup.NPCState.setStatus(person, "indebted", { clear: true });
    }
    const tag = action === "help" ? "helped" : action === "exploit" ? "exploited" : "refusedHelp";
    const record = setup.EventLedger.emit({
        id: `debt-intervention:${debt.eventId}`, source: "population", family: "debt",
        type: "playerDebtChoice", actorIds: [person.id, debt.toId], knownTo: ["player"],
        npcFacts: [{ personId: person.id, tag }],
        impacts: [{ type: "npcLink", personId: person.id, targetId: debt.toId,
            changes: action === "exploit" ? { resentment: 5 } : action === "help" ? { trust: 3 } : { resentment: 2 } },
            ...(action === "exploit" ? [{ type: "npcFavorFromNpc", personId: person.id, amount: 1 }] : [])],
        truth: { choice: action }, perceptions: { player: { text: setup.NPCThreads.text(action === "help" ? "gift" : action === "exploit" ? "seized" : "rejected", { amount, name }) } }
    });
    if (record && setup.SocialActions && typeof setup.SocialActions.changeRelation === "function") {
        setup.SocialActions.changeRelation(person, action === "help" ? { familiarity: 4, trust: 8, affinity: 4 }
            : action === "exploit" ? { familiarity: 3, fear: 5, trust: -7, resentment: 5 }
                : { familiarity: 1, trust: -4, affinity: -3 });
    }
    return { text: setup.NPCThreads.text(action === "help" ? "gift" : action === "exploit" ? "seized" : "rejected", { amount, name }) };
};
setup.ConversationProviders.register({
    id: "injured-worker-debt", priority: 102,
    actionGroups(person) {
        if (!setup.NPCThreads.canDiscuss(person)) return [];
        const debt = setup.NPCThreads.debt(person);
        if (!debt) return [];
        if (!setup.EventLedger.knows(debt.eventId, "player")) {
            return [{ headingKey: "conversation.category.discussion", actions: [
                { id: "injuryDebt:ask", label: setup.NPCThreads.text("ask"), cssClass: "is-discussion" }
            ] }];
        }
        return [{ headingKey: "conversation.category.discussion", actions: [
            { id: "injuryDebt:help", label: setup.NPCThreads.text("help", { amount: Math.min(10, debt.amount) }), cssClass: "is-discussion" },
            { id: "injuryDebt:exploit", label: setup.NPCThreads.text("exploit", { amount: debt.amount }), cssClass: "is-devious" },
            { id: "injuryDebt:refuse", label: setup.NPCThreads.text("refuse"), cssClass: "is-hostile" }
        ] }];
    },
    resolveAction(person, actionId) {
        if (!String(actionId).startsWith("injuryDebt:")) return undefined;
        if (!setup.NPCThreads.canDiscuss(person)) return { text: setup.NPCThreads.text("gone") };
        const action = String(actionId).slice(11);
        const debt = setup.NPCThreads.debt(person);
        if (action === "ask") {
            if (!debt || !setup.EventLedger.reveal(debt.eventId, "player")) return { text: setup.NPCThreads.text("gone") };
            const creditor = setup.NPCThreads.person(debt.toId);
            if (creditor) setup.NPC.revealPublicName(creditor);
            return { text: setup.NPCThreads.text("disclosure", {
                name: setup.World.personName(person), amount: debt.amount,
                creditor: creditor ? setup.World.personName(creditor) : setup.t("ui.unknown")
            }) };
        }
        return setup.NPCThreads.resolveIntervention(person, action);
    }
});
