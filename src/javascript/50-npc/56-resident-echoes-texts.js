"use strict";
/* The source of these lines is the street, not the narrator's knowledge.
 * Rumours can be false or incomplete; no private NPC facts are disclosed. */
const residentEchoCopy = {
    en: {
        quarrel: "They say {actor} and {target} had words. The Hum swallowed half of them.",
        passing: "Two voices rise through the Hum. You catch a few words as you pass:",
        uncertain: "Only words overheard. You have no proof that they are true.",
        recurring: "One of these names has come up before, in another affair. That proves nothing. It sticks all the same.",
        inquire: "Ask what people are saying here ({minutes} min)",
        notebook: "Look at the people you know"
    }
};
for (const [language, entries] of Object.entries(residentEchoCopy)) {
    setup.translations[language] = setup.translations[language] || {};
    for (const [key, value] of Object.entries(entries)) setup.translations[language][`npc.echo.${key}`] = value;
}
