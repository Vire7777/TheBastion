"use strict";

/* French texts for 57-narrative-opportunities.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

for (const [language, value] of Object.entries({
    fr: "La victime a témoigné directement. Votre plainte peut être instruite, sans garantie d'un verdict équitable."})) setup.translations[language]["npc.opportunity.admissible"] = value;
