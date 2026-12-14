"use strict";

/* French texts for 60-upper-district-interface.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

for (const [lang,copy] of Object.entries({
    fr:{"upper135.needTokens":"Vous n’avez pas assez de jetons.","upper135.drinkOnce":"Vous avez déjà consommé une boisson ici aujourd’hui."}
})) Object.assign(setup.translations[lang],copy);

for (const [lang,copy] of Object.entries({
    fr:{
        "upper.gaming.feeling.label":"Votre pressentiment :",
        "upper.gaming.feeling.bad":"ça sent mauvais",
        "upper.gaming.feeling.anotherTime":"vous feriez peut-être mieux de passer votre tour",
        "upper.gaming.feeling.rebound":"vous pouvez vous refaire",
        "upper.gaming.feeling.lucky":"la chance est peut-être de votre côté",
        "upper.gaming.feeling.sure":"cette fois, vous allez gagner, c’est sûr !",
        "upper.gaming.feeling.random.blur":"impossible de deviner ce qui va tomber",
        "upper.gaming.feeling.random.swing":"tout peut basculer d’un instant à l’autre",
        "upper.gaming.feeling.random.coin":"à quoi bon réfléchir ? Il faut tenter",
        "upper.gaming.feeling.random.dust":"rien n’annonce la couleur",
        "upper.gaming.feeling.random.shrug":"ça se jouera sur un souffle"
    }
})) Object.assign(setup.translations[lang],copy);
