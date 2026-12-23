"use strict";
/* Studio 117: localized UI only. */
(() => {
    const messages = {
    "en": {
        "social.offer": "Suggest making an artwork together",
        "social.unavailable": "You cannot propose a collaboration here.",
        "social.collabAlready": "You have already made a piece together today. {name} still has work to do.",
        "social.toolsNeeded": "{name} suggests starting when you have your own tools.",
        "social.partsNeeded": "{name} looks the project over and counts off on their fingers what you're still missing: {parts}.",
        "social.feeNeeded": "You need {fee} tokens for bindings and finishing before working with {name}.",
        "social.storageFull": "You have too many unfinished works to begin another with {name}.",
        "home.limit": "At home you can make only the two small pieces: the mobile and the mosaic. For the other four, find the artists' studio in the Lower District.",
        "studio.allRecipes": "Shared workbenches and tools allow all six standard works here. You may also meet artists busy with their own projects.",
        "demand": "Local demand: {percent}%",
        "social.heading": "Studio regulars",
        "social.empty": "None of the regular artists is working here today. They also have lives elsewhere.",
        "social.working": "{name} works at their table among salvaged scraps.",
        "social.talk": "Talk with {name}",
        "social.exchange": "Share ideas (30 min)",
        "social.done": "You've already exchanged ideas today.",
        "social.good": "{name} leans over your idea and nudges two pieces with a fingertip. \"There. No, there. See? Now it breathes.\" You do see, and it's a little galling.",
        "social.bad": "{name} listens with half an ear, hands still busy. \"Mm. Yes. Pass me the thread.\" You pass the thread. That's all that was wanted of you today.",
        "social.collabTitle": "Collaborative artwork",
        "social.collabDesc": "A piece made together from cloth, glass and wire. It takes trust, materials and time. {name} will receive 30% of net proceeds when it sells.",
        "social.collab": "Make a joint work with {name}",
        "social.collabLocked": "You need to know each other better first, and find them here at their table.",
        "social.collabSuccess": "You've finished a piece together. {name} lets you arrange its sale, provided they receive their share.",
        "recipe.jointAssemblage": "Four-handed assemblage"
    }
};
    for (const [lang, dict] of Object.entries(messages)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key,value] of Object.entries(dict)) setup.translations[lang][`art117.${key}`] = value;
    }
})();


/* v0.2.139: shared artists’ supplies and social consequences, in all UI languages. */
(() => {
    const copy = {
        en: {
            "title": "Artists’ shared supplies",
            "open": "Shared reserve",
            "intro": "The shelves belong to the whole studio. Artists add their finds and use shared parts for their own work. Gifts gradually earn their respect; taking without giving will eventually earn a warning.",
            "status": "Shared stock: {count}/{capacity} pieces. Your standing with the group: {balance}.",
            "row": "In your bag: {held} · Shared: {shared}",
            "depositAll": "Contribute all materials (15 min)",
            "depositOne": "Contribute one piece (15 min)",
            "takeOne": "Take one piece (15 min)",
            "leave": "Leave the studio",
            "group": "the studio artists",
            "deposited": "You add your finds to the shared shelves. The gesture does not go unnoticed.",
            "taken": "You take one piece from the shared shelves.",
            "warning": "“Lately you've taken more than you've brought,” {name} says. “These supplies belong to all of us. Think of the others.”",
            "expelled": "“We warned you,” {name} says. “The workbenches are off limits. Come back in a week, and do better.”",
            "denied": "The artists have barred you from the studio. You can come back in {duration}.",
            "oneDay": "one day",
            "days": "{days} days",
            "return": "A week later, the artists allow you back, though they still keep an eye on you."
        }
    };
    for (const [lang, texts] of Object.entries(copy)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, text] of Object.entries(texts)) setup.translations[lang][`art139.${key}`] = text;
    }
})();
