"use strict";

/* French texts for 15-district-ui.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

for (const [lang, strings] of Object.entries({
    fr: { "action318.title": "Résultat de l’action" }
})) Object.assign(setup.translations[lang], strings);
