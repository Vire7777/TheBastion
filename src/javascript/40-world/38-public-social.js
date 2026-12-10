"use strict";

/* v244: A public encounter is a NEW witnessed consequence of an ACTUAL old
 * deed, not a replay of the old deed and never evidence of private motives.
 * It occupies an ordinary 5-percent slot, with no additional public roll. */
setup.PublicSocial = setup.PublicSocial || {};
const PS244 = setup.PublicSocial;
PS244.VISIBLE = Object.freeze(["quarrel", "theftConfrontation", "rankChallenge"]);
PS244.MAX_AGE_DAYS = 10;
PS244.isAdultHere = function (person, locationId) {
    return Boolean(person && person.alive !== false && setup.NPCLife.adult(person)
        && person.state && Number(person.state.currentLocation) === Number(locationId));
};
PS244.candidates = function (context = {}) {
    const location = Number(context.locationId) || Number(setup.WorldState.locationId());
    if (!setup.World.locations[location] || !setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.includes(setup.World.locations[location].passage)) return [];
    const day = setup.WorldState.currentDay();
    const ledger = setup.EventLedger.ensure();
    const records = [...Object.values(ledger.archive || {}), ...(ledger.records || [])];
    return records.filter(r => r && r.source === "npcAutonomy" && PS244.VISIBLE.includes(r.type)
        && Number(r.day) <= day
        && day - Number(r.day) <= PS244.MAX_AGE_DAYS
        && !setup.EventLedger.has(`public244:${r.id}`)
        && Array.isArray(r.actorIds) && r.actorIds.length === 2
        && r.actorIds.every(id => PS244.isAdultHere(setup.NPCState.personById(id), location)))
        .sort((a, b) => b.serial - a.serial);
};
PS244.names = function (instance) {
    return (instance.actorIds || []).map(id => setup.NPCState.personById(id));
};
PS244.sceneKey = function (kind) {
    return `story244.public.scene.${kind}`;
};
PS244.open = function (instance) {
    const original = setup.EventLedger.findRecord(instance.originId);
    const [a,b] = PS244.names(instance);
    const location = Number(setup.WorldState.locationId());
    // A delayed modal must not manufacture the presence of people who left.
    const age = original ? setup.WorldState.currentDay() - Number(original.day) : -1;
    if (!original || age < 0 || age > PS244.MAX_AGE_DAYS || !a || !b || !PS244.isAdultHere(a,location)
        || !PS244.isAdultHere(b,location)) {
        return setup.ContextEvents.showResult(instance, { title: setup.t("story244.public.title"),
            text: setup.t("story244.public.departed"), tone: "neutral", outcome: "missed" });
    }
    const vars = {actor: setup.NPC.displayName(a), target: setup.NPC.displayName(b),
        genders: {actor:a.sex, target:b.sex}};
    setup.ContextEvents.openScene(setup.t("story244.public.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t(PS244.sceneKey(original.type), vars), "context-event-lead");
        const actions = document.createElement("div");
        actions.className = "central-action-list context-event-actions";
        for (const [label,choice] of [["watch","watch"],["sideA","sideA"],
            ["sideB","sideB"],["mediate","mediate"],["leave","leave"]]) {
            setup.ContextEvents.addButton(actions, setup.t(`story244.public.${label}`,
                {name: label === "sideA" ? vars.actor : vars.target}),
                () => PS244.resolve(instance, choice));
        }
        content.appendChild(actions);
    }, "public-social-244");
    // Only the newly visible confrontation, not its secret origin, was seen.
    setup.EventLedger.emit({ id:`public244:${original.id}`, source:"context", family:"socialEncounter",
        type:"publicConfrontation", actorIds: [a.id,b.id], witnessIds:[a.id,b.id], knownTo:["player"],
        locationId:location, threadId:original.threadId || `npc-public:${original.id}`,
        truth: {reasonEventId:original.id, publicKind: original.type},
        perceptions:{player:{evidenceKind:"observation", level:1,
            reliability:"witnessedPresentDispute", reasonEventId:original.id}} });
};
PS244.resolve = function (instance, choice) {
    const [a,b] = PS244.names(instance);
    const state = setup.ContextEvents.ensure();
    if (!a || !b || !state.activeEvent || state.activeEvent.instanceId !== instance.instanceId
        || state.history.some(h=>h.instanceId===instance.instanceId)) return false;
    let outcome=choice;
    if (choice === "sideA") {
        setup.SocialActions.changeRelation(a,{trust:4,affinity:3,familiarity:3});
        setup.SocialActions.changeRelation(b,{trust:-5,resentment:5,familiarity:2});
    } else if (choice === "sideB") {
        setup.SocialActions.changeRelation(b,{trust:4,affinity:3,familiarity:3});
        setup.SocialActions.changeRelation(a,{trust:-5,resentment:5,familiarity:2});
    } else if (choice === "mediate") {
        const chance = setup.RNG.unitFrom(`public244:mediate:${instance.instanceId}`);
        outcome = chance < 0.38 ? "mediationAccepted" : "mediationRejected";
        setup.SocialActions.changeRelation(a, outcome === "mediationAccepted"
            ? {familiarity:3,trust:1} : {familiarity:2,trust:-2});
        setup.SocialActions.changeRelation(b, outcome === "mediationAccepted"
            ? {familiarity:3,trust:1} : {familiarity:2,trust:-2});
    }
    return setup.ContextEvents.showResult(instance, {
        title:setup.t("story244.public.title"), text:setup.t(`story244.public.result.${outcome}`),
        tone: ["sideA","sideB","mediationRejected"].includes(outcome)?"bad":"neutral",
        outcome, details:{ reasonEventId:instance.originId, publicChoice:choice }
    });
};
setup.ContextEvents.register({
    id:"resident_public_echo_244", family:"resident_public_echo", weight:2,
    difficultyTone:"neutral", repeatPolicy:"repeatable",
    isEligible(context) {
        const passage = String(context && context.passage || (typeof State!=="undefined"?State.passage:""));
        return setup.ContextEvents.STANDARD_PUBLIC_PASSAGES.includes(passage)
            && PS244.candidates(context).length>0;
    },
    weightModifier(context) {
        // Keep public echoes below ~25% of all events when other eligible
        // public content exists; never suppress the original 5-percent roll.
        const others = setup.ContextEvents.eligibleDefinitions(context)
            .filter(d=>d.id!=="resident_public_echo_244");
        const otherWeight = others.reduce((sum,d)=>sum+setup.ContextEvents.eventWeight(d,context),0);
        return otherWeight>0 ? Math.min(1,otherWeight/6):1;
    },
    createInstance(context) {
        const eligible=PS244.candidates(context);
        if (!eligible.length) return null;
        const idx=Math.floor(setup.RNG.next("public244-selection")*eligible.length);
        const origin=eligible[idx];
        return {originId:origin.id,actorIds:origin.actorIds.slice(),sourceKind:origin.type};
    },
    open(instance) { return PS244.open(instance); }
});
const public244Texts={
  "fr": {
    "title": "Une tension dans le quartier",
    "quarrel": "Sur la place, {actor} et {target} discutent si fort que les gens doivent contourner leur dispute pour passer.\n\n— Tu vas me laisser finir une phrase, oui ?\n— Quand tu diras quelque chose de nouveau.\n\nUn voisin essaie de leur rappeler que d'autres veulent circuler. Les deux lui répondent « une minute » exactement en même temps. Plusieurs badauds prétendent savoir ce qui s'est passé auparavant, mais leurs versions ne coïncident pas. Les intéressés, eux, semblent surtout furieux d'être contredits devant tout le monde.",
    "theftConfrontation": "Au milieu du passage, {actor} réclame des comptes à {target} au sujet d'une ration disparue.\n\n— Tu étais là quand je l'ai posée.\n— J'étais là aussi quand tu l'as cherchée, ça ne fait pas de moi un voleur.\n\nUne femme avec un panier s'arrête :\n— Vous bloquez toute la rue pour une ration ?\n— Pour savoir où elle est passée !\n\nPersonne ne montre la moindre preuve. Vous n'avez pas assisté au vol — s'il y en a eu un. Mais les deux parlent déjà comme si céder devant les témoins était devenu impossible.",
    "rankChallenge": "{actor} s'arrête devant {target}, assez près pour forcer l'autre à lever la tête.\n\n— Tu me parles comme si j’étais obligé de baisser la tête. On est obligés d’en faire un spectacle ?\n— Et là, qu'est-ce que tu fais ?\n\nUn rire échappe à quelqu'un dans la foule. Il s'arrête vite. La personne qui a protesté regarde autour de soi, puis revient à son interlocuteur.\n\n— Je te demande juste de me parler autrement.\n— Alors demande-le autrement.\n\nLes gens attendent. Aucun des deux ne veut être le premier à baisser la voix.",
    "watch": "Regarder sans intervenir",
    "sideA": "Prendre le parti de {name}",
    "sideB": "Prendre le parti de {name}",
    "mediate": "Essayer de les calmer",
    "leave": "Passer son chemin",
    "departed": "Quand vous arrivez, la discussion est terminée. Vous poursuivez votre chemin.",
    "result": {
      "watch": "Vous restez à quelques pas. Une personne vous demande à voix basse de quel côté vous êtes ; vous répondez que vous regardez. Elle hausse les épaules et retourne écouter. La dispute continue sans votre aide.",
      "sideA": "Vous prenez parti devant tout le monde. La personne que vous soutenez en profite aussitôt pour reprendre son argument, un peu plus fort. En face, on vous lance : « Ah, maintenant vous êtes deux. Ça prouve quoi ? » Vous avez gagné un allié dans la discussion, et contrarié l'autre.",
      "sideB": "Vous donnez raison à l'autre partie. Elle n'a pas le temps de vous remercier : on vous demande déjà pourquoi vous vous en mêlez. La conversation compte désormais trois voix, et aucune ne semble vouloir écouter les deux autres.",
      "mediate": "Vous essayez de leur faire reprendre la discussion un à un. Ils vous regardent comme si vous veniez de proposer un travail supplémentaire. Il reste à voir s'ils acceptent de vous écouter.",
      "mediationAccepted": "Vous les faites parler chacun leur tour. Au troisième échange, l'un reconnaît enfin avoir mal entendu une phrase. L'autre n'en profite pas pour se moquer ; c'est presque plus surprenant. Ils se séparent sans accord, mais cessent de s'invectiver devant les passants.",
      "mediationRejected": "— Tu étais là, toi ? demande l'un.\n— Laisse tomber, répond l'autre. Même lui ne sait pas.\n\nVous essayez une dernière fois. Ils vous écartent et reprennent leur dispute, avec cette fois un grief supplémentaire : votre intervention.",
      "leave": "Vous poursuivez votre chemin. Derrière vous, quelqu'un réclame qu'on lui laisse passer son panier. La querelle ne s'interrompt même pas pour lui répondre."
    }
  },
  "en": {
    "title": "Tension in the district",
    "quarrel": "In the square, {actor} and {target} are arguing so loudly that people have to walk around them.\n\n\"Will you let me finish one sentence?\"\n\"When you've got something new to say.\"\n\nA neighbour reminds them that others need to get through. Both answer \"one minute\" at exactly the same time. Several onlookers claim to know what happened earlier, but none of their accounts match. The two arguing seem angriest about being contradicted in public.",
    "theftConfrontation": "In the middle of the passage, {actor} confronts {target} about a missing ration.\n\n\"You were there when I put it down.\"\n\"I was there when you looked for it, too. Doesn't make me a thief.\"\n\nA woman carrying a basket stops.\n\"You're blocking the whole street over one ration?\"\n\"Over finding out where it went!\"\n\nNo one offers proof. You didn't see a theft — if there was one. But both are already talking as though giving way in front of witnesses would be unbearable.",
    "rankChallenge": "{actor} stops in front of {target}, close enough to force the other to look up.\n\n\"You talk to me like I have to keep my head down. Do we really need an audience for this?\"\n\"And what are you doing now?\"\n\nSomeone in the crowd laughs, then quickly stops. The challenger glances around before looking back at the other.\n\n\"I'm just asking you to speak to me differently.\"\n\"Then ask differently.\"\n\nPeople wait. Neither wants to lower their voice first.",
    "watch": "Watch without intervening",
    "sideA": "Side with {name}",
    "sideB": "Side with {name}",
    "mediate": "Try to calm them",
    "leave": "Walk away",
    "departed": "The argument is over by the time you arrive. You move on.",
    "result": {
      "watch": "You stay a few steps away. Someone asks quietly whose side you're on. You say you're watching. They shrug and go back to listening. The argument continues without your help.",
      "sideA": "You take a side in front of everyone. The person you support immediately repeats their argument, only louder. The other snaps, \"Oh, now there's two of you. What's that supposed to prove?\" You've gained an ally in the dispute and offended the other side.",
      "sideB": "You agree with the other party. They barely have time to thank you before someone asks what business this is of yours. There are now three voices arguing, and none seems interested in hearing the other two.",
      "mediate": "You try to get them to speak one at a time. They look at you as though you've just assigned them extra work. Whether they'll listen remains to be seen.",
      "mediationAccepted": "You get them to take turns. By the third exchange, one finally admits to having misheard a sentence. The other doesn't seize the chance to mock them. That's almost more surprising. They part without an agreement, but stop shouting at each other in front of passers-by.",
      "mediationRejected": "\"Were you even there?\" one demands.\n\"Forget it,\" says the other. \"They don't know either.\"\n\nYou try once more. They move you aside and resume their quarrel, now with one extra complaint: your interference.",
      "leave": "You keep walking. Behind you, someone asks to be allowed through with a basket. The argument doesn't even pause to answer."
    }
  },
  "es": {
    "title": "Tensión en el barrio",
    "quarrel": "En la plaza, {actor} y {target} discuten tan fuerte que los demás tienen que rodearlos para pasar.\n\n— ¿Me vas a dejar terminar una frase?\n— Cuando digas algo nuevo.\n\nUn vecino les recuerda que hay gente intentando cruzar. Los dos contestan «un minuto» exactamente a la vez. Varios curiosos aseguran saber lo que pasó antes, pero ninguno cuenta lo mismo. A los dos que discuten parece enfurecerlos sobre todo que les lleven la contraria delante de todos.",
    "theftConfrontation": "En mitad del paso, {actor} exige explicaciones a {target} por una ración desaparecida.\n\n— Estabas allí cuando la dejé.\n— También estaba cuando la buscaste. Eso no me convierte en ladrón.\n\nUna mujer con una cesta se detiene.\n— ¿Cortáis toda la calle por una ración?\n— ¡Por saber adónde ha ido!\n\nNadie muestra prueba alguna. No presenciaste el robo, si es que lo hubo. Pero ambos hablan como si ceder delante de los testigos fuera ya imposible.",
    "rankChallenge": "{actor} se planta delante de {target}, lo bastante cerca para obligar a la otra persona a alzar la vista.\n\n— Me hablas como si tuviera que agachar la cabeza. ¿Hace falta montar un espectáculo?\n— ¿Y qué estás haciendo ahora?\n\nAlguien del público suelta una carcajada y enseguida se calla. Quien ha protestado mira alrededor y vuelve a mirar a la otra persona.\n\n— Solo te pido que me hables de otra manera.\n— Pues pídelo de otra manera.\n\nLa gente espera. Ninguno quiere ser el primero en bajar la voz.",
    "watch": "Observar sin intervenir",
    "sideA": "Ponerse de parte de {name}",
    "sideB": "Ponerse de parte de {name}",
    "mediate": "Intentar calmar los ánimos",
    "leave": "Seguir tu camino",
    "departed": "Cuando llegas, la discusión ha terminado. Sigues tu camino.",
    "result": {
      "watch": "Te quedas a unos pasos. Alguien te pregunta en voz baja de parte de quién estás. Dices que solo miras. Se encoge de hombros y vuelve a escuchar. La discusión sigue sin tu ayuda.",
      "sideA": "Tomas partido delante de todos. La persona a la que apoyas aprovecha para repetir su argumento, esta vez más alto. Enfrente te sueltan: «Ah, ahora sois dos. ¿Y eso qué demuestra?» Has ganado un aliado en la discusión y molestado a la otra parte.",
      "sideB": "Das la razón a la otra parte. Apenas tiene tiempo de darte las gracias: ya te están preguntando por qué te metes. Ahora hay tres voces discutiendo y ninguna parece escuchar a las otras dos.",
      "mediate": "Intentas que hablen de uno en uno. Te miran como si acabaras de encargarles más trabajo. Falta saber si quieren escucharte.",
      "mediationAccepted": "Consigues que se turnen. En el tercer intercambio, uno reconoce por fin que había entendido mal una frase. El otro no aprovecha para burlarse; eso casi sorprende más. Se separan sin ponerse de acuerdo, pero dejan de gritarse delante de los transeúntes.",
      "mediationRejected": "— ¿Tú estabas allí? —pregunta uno.\n— Déjalo —dice el otro—. Tampoco sabe nada.\n\nLo intentas una vez más. Te apartan y siguen discutiendo, ahora con una queja adicional: que te hayas metido.",
      "leave": "Sigues caminando. Detrás, alguien pide que lo dejen pasar con su cesta. Ni siquiera interrumpen la discusión para contestarle."
    }
  },
  "hu": {
    "title": "Feszültség a negyedben",
    "quarrel": "A téren {actor} és {target} olyan hangosan veszekszik, hogy a járókelőknek ki kell kerülniük őket.\n\n– Hagynád, hogy egyetlen mondatot befejezzek?\n– Ha végre valami újat mondasz.\n\nEgy szomszéd figyelmezteti őket, hogy mások is szeretnének átjutni. Mindketten pontosan egyszerre felelik: „Egy perc!” A bámészkodók közül többen azt állítják, tudják, mi történt korábban, de mindenki másképp meséli. A két vitázót leginkább az bosszantja, hogy mások előtt mondanak nekik ellent.",
    "theftConfrontation": "Az átjáró közepén {actor} számon kér egy eltűnt élelmiszeradagot {target} személyén.\n\n– Ott voltál, amikor letettem.\n– Akkor is ott voltam, amikor kerested. Ettől még nem vagyok tolvaj.\n\nEgy kosarat cipelő asszony megtorpan.\n– Egy adag miatt álljátok el az egész utcát?\n– Azért, mert tudni akarom, hová lett!\n\nSenki nem mutat bizonyítékot. Te nem láttál lopást, ha egyáltalán történt. De már mindketten úgy beszélnek, mintha a tanúk előtti meghátrálás elviselhetetlen volna.",
    "rankChallenge": "{actor} megáll {target} előtt, olyan közel, hogy a másik kénytelen felnézni.\n\n– Úgy beszélsz velem, mintha mindig engedelmeskednem kellene. Muszáj ebből műsort csinálni?\n– És most te mit csinálsz?\n\nValaki felnevet a tömegben, aztán gyorsan elhallgat. A kihívó körülnéz, majd újra a másik felé fordul.\n\n– Csak azt kérem, beszélj velem másképp.\n– Akkor kérd másképp.\n\nMindenki vár. Egyikük sem akarja elsőként lehalkítani a hangját.",
    "watch": "Figyelni, beavatkozás nélkül",
    "sideA": "{name} mellé állni",
    "sideB": "{name} mellé állni",
    "mediate": "Megpróbálni lecsillapítani őket",
    "leave": "Továbbmenni",
    "departed": "Mire odaérsz, a vita véget ért. Továbbmész.",
    "result": {
      "watch": "Néhány lépésre megállsz. Valaki halkan megkérdezi, kinek az oldalán állsz. Azt mondod, csak figyelsz. Vállat von, és tovább hallgatózik. A vita nélküled folytatódik.",
      "sideA": "Mindenki előtt állást foglalsz. Akit támogatsz, azonnal újra előadja az érveit, csak hangosabban. A másik rád förmed: „Most már ketten vagytok. Ez mit bizonyít?” Szereztél egy szövetségest a vitában, és magadra haragítottad a másikat.",
      "sideB": "A másik félnek adsz igazat. Megköszönni sincs ideje, mert máris számon kérik rajtad, miért avatkozol bele. Most hárman beszélnek egyszerre, és egyikük sem figyel a másik kettőre.",
      "mediate": "Megpróbálod rávenni őket, hogy egymás után beszéljenek. Úgy néznek rád, mintha még több munkát osztottál volna rájuk. Kérdés, meghallgatnak-e.",
      "mediationAccepted": "Eléred, hogy felváltva beszéljenek. A harmadik váltásnál az egyik végre elismeri, hogy félrehallott egy mondatot. A másik nem csap le rá gúnyolódva; ez szinte még meglepőbb. Megegyezés nélkül válnak el, de legalább nem kiabálnak tovább a járókelők előtt.",
      "mediationRejected": "– Te egyáltalán ott voltál? – kérdezi az egyik.\n– Hagyd – feleli a másik. – Ő sem tud semmit.\n\nMég egyszer próbálkozol. Félretolnak, és folytatják a veszekedést, immár egy újabb sérelemmel: a te beavatkozásoddal.",
      "leave": "Továbbmész. Mögötted valaki azt kéri, engedjék át a kosarával. A vitázók még a válasz kedvéért sem hagyják abba."
    }
  }
};
for (const [lang, group] of Object.entries(public244Texts)) {
    for (const [key,value] of Object.entries(group)) {
        if (key==="result") for(const [suffix,line] of Object.entries(value))
            setup.translations[lang][`story244.public.result.${suffix}`]=line;
        else setup.translations[lang][`story244.public.${key==='quarrel'||key==='theftConfrontation'||key==='rankChallenge'?'scene.':''}${key}`]=value;
    }
}
