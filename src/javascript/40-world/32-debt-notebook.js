"use strict";

/* v247: A gang's paper trail is a physical, durable StoryObject. The gang
 * can list real loans OR invent demands to extort real adult residents.
 * Writing a claim never fabricates an earlier monetary transfer or guilt. */
setup.DebtNotebook = setup.DebtNotebook || {};
setup.DebtNotebook.notebook = () => setup.StoryObjects.objects().find(x => x && x.kind === "debtNotebook") || null;
setup.DebtNotebook.person = id => setup.NPCState.personById(id);
setup.DebtNotebook.adult = person => Boolean(person && person.alive !== false && setup.NPCLife.adult(person));
setup.DebtNotebook.seed = function (gang) {
    const DN = setup.DebtNotebook;
    const previous = DN.notebook();
    if (previous) return previous;
    if (!Array.isArray(gang) || gang.length !== 3 || gang.some(p => !DN.adult(p))) return null;
    const leader = gang[0];
    const gangIds = new Set(gang.map(p => p.id));
    const entries = [];
    for (const borrower of setup.NPCState.population()) {
        if (!DN.adult(borrower) || gangIds.has(borrower.id)) continue;
        const status = setup.NPCLife.getStatus(borrower, "indebted");
        if (!status || !(Number(status.amount) > 0)) continue;
        const creditor = DN.person(status.toId);
        if (!DN.adult(creditor)) continue;
        // The gang may be the creditor or a collector for a known associate;
        // never conjure a link, a loan or private knowledge for convenience.
        const creditorKnown = gangIds.has(creditor.id) || gang.some(g =>
            (g.socialLinks || []).some(link => link.targetId === creditor.id
                && (link.roles || []).some(role => ["coworker", "friend", "neighbour"].includes(role))));
        if (!creditorKnown) continue;
        const origin = status.eventId && setup.EventLedger.findRecord(status.eventId);
        // No anonymous, unexplained status turns into documentary evidence.
        if (!origin) continue;
        entries.push({ debtorId: borrower.id, creditorId: creditor.id,
            claimedAmount: Math.floor(Number(status.amount)), sourceEventId: origin.id });
    }
    entries.sort((a, b) => a.debtorId.localeCompare(b.debtorId));
    // Gameplay-first fallback: one to four persistent demands, against adults
    // actually alive in the Bastion. This is a COLLECTION CLAIM (not a loan),
    // so it doesn't debit anyone or plant a retroactive EventLedger loan.
    const seed = setup.RNG.ensure().seed;
    const salt = `${seed}:notebook247:${leader.id}:${setup.WorldState.currentDay()}`;
    const count = 1 + Math.floor(setup.RNG.unitFrom(`${salt}:count`) * 4);
    const already = new Set(entries.map(x => x.debtorId));
    const pool = setup.NPCState.population().filter(p => DN.adult(p) && !gangIds.has(p.id)
        && !already.has(p.id)).sort((a,b) => a.id.localeCompare(b.id));
    for (let i=0; entries.length<count && pool.length; i++) {
        const pick = Math.floor(setup.RNG.unitFrom(`${salt}:person:${i}`)*pool.length);
        const debtor = pool.splice(pick,1)[0];
        const amount = 3 + Math.floor(setup.RNG.unitFrom(`${salt}:amount:${i}`)*24);
        const sourceEventId = `notebook247:${leader.id}:${debtor.id}`;
        setup.EventLedger.emit({ id:sourceEventId, source:"population", family:"extortionClaim",
            type:"extortionDemandRecorded", actorIds:[leader.id, debtor.id],
            knownTo:[`npc:${leader.id}`], locationId:10,
            threadId:`debt-notebook:notebook:${leader.id}`,
            truth:{ claimKind:"gangDemand", allegedAmount:amount, claimedCreditorId:leader.id,
                debtorId:debtor.id } });
        entries.push({ debtorId:debtor.id, creditorId:leader.id, claimedAmount:amount,
            sourceEventId, claimKind:"gangDemand" });
        already.add(debtor.id);
    }
    if (!entries.length) return null;
    const item = { id: `notebook:${leader.id}`, kind: "debtNotebook",
        createdDay: setup.WorldState.currentDay(), gangIds: gang.map(p => p.id),
        holder: { type: "npc", id: leader.id, locationKey: null },
        contents: { claims: entries.slice(0, 4) }, examined: false, opened: false,
        playerNoticed: false, history: [{ day: setup.WorldState.currentDay(),
            kind: "written", holder: "npc" }] };
    setup.StoryObjects.ensure().instances[item.id] = item;
    return item;
};
setup.DebtNotebook.onDay248 = function (day) {
    const DN = setup.DebtNotebook;
    const item = DN.notebook();
    if (!item || !item.holder || item.holder.type !== "npc"
        || !item.gangIds.includes(item.holder.id)
        || Number(day) < Number(item.createdDay) + 2) return false;
    const leader = DN.person(item.holder.id);
    const odds = leader && leader.alive !== false ? 0.16 : 0.8;
    if (setup.RNG.unitFrom(`${setup.RNG.ensure().seed}:notebook248:lost:${item.id}:${day}`) >= odds)
        return false;
    setup.StoryObjects.transfer(item, { type:"ground",locationKey:"lower" }, "mislaidByGang");
    // An overlooked document can be noticed after a later action in the area.
    item.playerNoticed = false;
    return true;
};
setup.DebtNotebook.drop = function (instance, won) {
    const DN = setup.DebtNotebook, SO = setup.StoryObjects;
    const item = DN.notebook();
    if (!won || !instance || !item || item.holder.type !== "npc"
        || !instance.actorIds.includes(item.holder.id)) return null;
    // Separate keyed channel; never alters fight or 5-percent streams.
    if (setup.RNG.unitFrom(`notebook244:drop:${instance.instanceId}`) >= 0.55) return null;
    SO.transfer(item, { type: "ground", locationKey: "lower" }, "lostInFight");
    item.playerNoticed = true;
    const pickedUp = SO.take(item.id, "lower");
    return pickedUp ? "found" : "left";
};
setup.DebtNotebook.read = function (itemId) {
    const DN = setup.DebtNotebook, SO = setup.StoryObjects;
    const item = SO.get(itemId);
    if (!item || item.kind !== "debtNotebook" || !SO.playerHas(item)) return null;
    item.examined = true;
    SO.learn(`notebookRead:${item.id}`, item);
    const lines = (item.contents.claims || []).map(entry => {
        const debtor = DN.person(entry.debtorId);
        return setup.t("story244.notebook.line", { name: debtor ? SO.name(debtor) : "?", amount: entry.claimedAmount });
    });
    if (!setup.EventLedger.has(`story-object:${item.id}:read`)) {
        setup.EventLedger.emit({ id: `story-object:${item.id}:read`, source: "inventory",
            family: "debtNotebook", type: "documentRead", knownTo: ["player"],
            threadId: `debt-notebook:${item.id}`, locationId: setup.WorldState.locationId(),
            truth: { objectId: item.id, action: "read" },
            perceptions: { player: { evidenceKind: "document", level: 1,
                reliability: "unverifiedClaims", objectId: item.id } } });
    }
    return `${setup.t("story244.notebook.preface")} ${lines.join("; ")}. ${setup.t("story244.notebook.warning")}`;
};
setup.DebtNotebook.ask = function (person) {
    const DN = setup.DebtNotebook, item = DN.notebook();
    if (!DN.adult(person) || !item || !setup.StoryObjects.knows(`notebookRead:${item.id}`)) return null;
    const entry = (item.contents.claims || []).find(c => c.debtorId === person.id);
    if (!entry) return null;
    const status = setup.NPCLife.getStatus(person, "indebted");
    const trust = Number(person.playerRelation && person.playerRelation.trust) || 0;
    // The note remains a claim; the debtor may deny it even if it was true.
    const candid = trust >= 8 || setup.RNG.unitFrom(`notebook244:answer:${item.id}:${person.id}:${setup.WorldState.currentDay()}`) < 0.38;
    const key = !candid ? "story244.notebook.evasive" :
        entry.claimKind === "gangDemand" ? "story247.notebook.alleged" :
        !status || status.toId !== entry.creditorId || Number(status.amount) <= 0
            ? "story244.notebook.paid" : "story244.notebook.debt";
    return { text: setup.t(key), chronicle: false,
        _notebook244: { itemId: item.id, personId: person.id, candid,
            rendered: false, key } };
};
setup.DebtNotebook.observeDisplayed = function (result, visibleText) {
    const meta = result && result._notebook244;
    if (!meta || meta.rendered || result.text !== visibleText) return false;
    const item = setup.StoryObjects.get(meta.itemId);
    if (!item || !setup.StoryObjects.knows(`notebookRead:${item.id}`)
        || !(item.contents.claims || []).some(entry => entry.debtorId === meta.personId)) return false;
    meta.rendered = true;
    const id = `notebook244:${item.id}:${meta.personId}:${setup.WorldState.currentDay()}`;
    setup.EventLedger.emit({ id, source: "conversation", family: "debtNotebook",
        type: "debtAccount", actorIds: [meta.personId], witnessIds:[meta.personId], knownTo: ["player"],
        locationId: setup.WorldState.locationId(), threadId: `debt-notebook:${item.id}`,
        truth: { personId: meta.personId, objectId: item.id },
        perceptions: { player: { evidenceKind: "testimony", reliability: "unverifiedAccount",
            key: meta.key, sourceId: meta.personId } } });
    return true;
};
setup.ConversationProviders.register({
    id: "debt-notebook-244", priority: 22,
    actionGroups(person) {
        const item = setup.DebtNotebook.notebook();
        if (!item || !setup.StoryObjects.knows(`notebookRead:${item.id}`)
            || !(item.contents.claims || []).some(entry => entry.debtorId === person.id)
            || !setup.DebtNotebook.adult(person)) return [];
        return [{ headingKey: "conversation.category.discussion", actions: [{
            id: "notebook244:ask", label: setup.t("story244.notebook.ask"), cssClass: "is-discussion"
        }] }];
    },
    resolveAction(person, actionId) {
        if (actionId !== "notebook244:ask") return undefined;
        return setup.DebtNotebook.ask(person) || {text: setup.t("story244.notebook.evasive"), chronicle:false};
    }
});
const notebook244Texts = {
    fr: {item:"Carnet de recouvrement",read:"Lire le carnet",preface:"Sur la page tach\u00e9e, trois colonnes et des noms",line:"{name} : {amount} jetons",warning:"Ce sont des comptes revendiqu\u00e9s, pas des dettes prouv\u00e9es.",ground:"Un carnet tomb\u00e9",take:"Ramasser le carnet",found:"Un des agresseurs laisse tomber un carnet. Vous le ramassez.",left:"Un carnet tombe au sol. Votre sac est plein : il reste dans la rue.",ask:"L'interroger sur la dette inscrite dans le carnet",evasive:"\u00ab Ce carnet ne vous regarde pas. \u00bb",debt:"« Oui, j'ai emprunté. Je ne nie pas. Mais prenez pas tout ce qu'ils ont écrit pour de l'argent que j'ai eu entre les mains. »",paid:"« Cette somme est réglée. Qu'ils aient oublié de la barrer ne la remet pas dans leur poche. »",discard:"Jeter le carnet"},
    en: {item:"Collection notebook",read:"Read the notebook",preface:"On the stained page, three columns and some names",line:"{name}: {amount} tokens",warning:"These are claimed amounts, not verified debts.",ground:"A dropped notebook",take:"Pick up the notebook",found:"One attacker drops a notebook. You pick it up.",left:"A notebook falls to the ground. Your bag is full, so you leave it in the street.",ask:"Ask about the debt written in the notebook",evasive:"\u201cThat notebook is none of your business.\u201d",debt:"\"Yes, I borrowed money. I'm not denying it. But don't assume everything they wrote down is money I ever held.\"",paid:"\"That amount is paid. Forgetting to cross it out doesn't put it back in their pocket.\"",discard:"Discard the notebook"},
    es: {item:"Cuaderno de cobros",read:"Leer el cuaderno",preface:"En la hoja manchada hay columnas y nombres",line:"{name}: {amount} fichas",warning:"Son cantidades reclamadas, no deudas probadas.",ground:"Un cuaderno ca\u00eddo",take:"Recoger el cuaderno",found:"Uno de los agresores deja caer un cuaderno. Lo recoges.",left:"Un cuaderno cae al suelo. Tu bolsa est\u00e1 llena; lo dejas en la calle.",ask:"Preguntar por la deuda anotada en el cuaderno",evasive:"\u00abEse cuaderno no te incumbe.\u00bb",debt:"«Sí, pedí prestado. No lo niego. Pero no creas que todo lo que han escrito es dinero que llegué a tener en las manos.»",paid:"«Esa cantidad está pagada. Que se hayan olvidado de tacharla no se la devuelve al bolsillo.»",discard:"Tirar el cuaderno"},
    hu: {item:"Behajt\u00e1si f\u00fczet",read:"Elolvasni a f\u00fczetet",preface:"A foltos oldalon oszlopok \u00e9s nevek sorakoznak",line:"{name}: {amount} zseton",warning:"Ezek k\u00f6vetelt \u00f6sszegek, nem igazolt tartoz\u00e1sok.",ground:"Elejtett f\u00fczet",take:"Felvenni a f\u00fczetet",found:"Az egyik t\u00e1mad\u00f3 elejt egy f\u00fczetet. Felveszed.",left:"Egy f\u00fczet a f\u00f6ldre esik. A t\u00e1sk\u00e1d tele van, ez\u00e9rt otthagyod.",ask:"R\u00e1k\u00e9rdezni a f\u00fczetbe \u00edrt tartoz\u00e1sra",evasive:"\u201eEhhez a f\u00fczethez semmi k\u00f6z\u00f6d.\u201d",debt:"„Igen, kölcsönkértem. Nem tagadom. De ne hidd, hogy minden leírt zseton megfordult a kezemben.”",paid:"„Ezt az összeget kifizettem. Attól, hogy elfelejtették kihúzni, nem jár nekik még egyszer.”",discard:"Eldobni a f\u00fczetet"}
};
for (const [lang, lines] of Object.entries(notebook244Texts)) {
    for (const [name, value] of Object.entries(lines)) setup.translations[lang][`story244.notebook.${name}`] = value;
}

for (const [lang, text] of Object.entries({
    fr:"« C'est bien mon nom. La somme, elle, sort de leur imagination. Ils m'ont même pas demandé mon avis. Je ne leur dois rien. »",
    en:"\"That's my name, yes. The amount is their invention. They didn't even ask me. I owe them nothing.\"",
    es:"«Sí, es mi nombre. La cantidad se la han inventado. Ni siquiera me preguntaron. No les debo nada.»",
    hu:"„Igen, ez az én nevem. Az összeget viszont ők találták ki. Meg sem kérdeztek. Nem tartozom nekik.”"
})) setup.translations[lang]["story247.notebook.alleged"] = text;
