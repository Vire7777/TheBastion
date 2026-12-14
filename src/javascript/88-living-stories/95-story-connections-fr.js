"use strict";

/* French texts for 95-story-connections.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const absence = {
        fr:"« Et puis les Brûleurs ont emmené {name}. Je me demande encore comment ça aurait tourné, sans ça. »"};
    Object.entries(absence).forEach(([lang,text]) => {
        setup.translations[lang]["living246.recall.burnerAbsent"] = text;
    });
}

{
    const unobtrusive = {
        fr: { notDue:"« Pour l'instant, je n'ai rien de neuf. Il faut laisser aux autres le temps de bouger. »",
            notTogether:"« Je n'en dirai pas plus ici. La suite, il faudra la régler avec ceux qui y étaient. »" }
    };
    for (const [language, lines] of Object.entries(unobtrusive)) {
        for (const [key, text] of Object.entries(lines))
            setup.translations[language][`living091.${key}`] = text;
    }
}

for(const [lang,line] of Object.entries({"fr": "Vous évoquez la suite. « On en reparlera quand les autres seront là », répond la personne. L'affaire n'est pas oubliée."}))
    setup.translations[lang]["living246.followUpArranged"]=line;
