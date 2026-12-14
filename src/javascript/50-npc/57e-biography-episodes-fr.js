"use strict";

/* French texts for 57e-biography-episodes.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const noMore008={
        fr:["Je n'ai rien appris de nouveau à ce sujet.","Pour le moment, je préfère en rester là.","Je ne sais pas ce qu'il est advenu ensuite.","Nous en reparlerons une autre fois, peut-être."]
    };
    for (const [lang,lines] of Object.entries(noMore008))
        lines.forEach((line,index)=>setup.translations[lang][`story249.bio.notNow.${index}`]=line);
}

{
    const copy={
        fr:[
            "« {detail} Je n'avais pas prévu de vous raconter ça. »",
            "« {detail} Attendez... je ne l'avais jamais dit comme ça. »",
            "« {detail} » Un haussement d'épaules. « C'est tout. »",
            "« {detail} » Un bref silence. « Pour le reste, pas aujourd'hui. »",
            "« {detail} Et je n'ai pas besoin qu'on m'explique ce que j'aurais dû faire. »",
            "« {detail} C'est arrivé. Je ne vais pas l'enjoliver. »"
        ]
    };
    for (const [lang,lines] of Object.entries(copy))
        lines.forEach((value,index) => { setup.translations[lang][`story249.bio.episode.${index}`]=value; });
}

{
    const reflections={
        fr:{
            money:"Les jetons ne p\u00e8sent jamais seulement leur poids.",
            recovery:"J'essaie. Il y a des jours où je n'ai vraiment rien de mieux à vous dire.",
            theft:"Une ration, c'est rien. Sauf quand c'est la vôtre.",
            authority:"Au travail, m\u00eame se taire est parfois un choix.",
            relations:"Ce qu'on fait pour les autres, ils s'en souviennent. Le pire aussi.",
            plush:"Vous pouvez trouver ça idiot. Essayez juste de ne pas rire.",
            notebook:"Un chiffre dans un carnet ne prouve pas une dette.",
            accusation:"Une accusation est plus facile \u00e0 r\u00e9p\u00e9ter qu'\u00e0 v\u00e9rifier.",
            living:"Les autres n'en entendent parfois qu'un morceau."
        }
    };
    for (const [lang,table] of Object.entries(reflections))
        for (const [kind,line] of Object.entries(table))
            setup.translations[lang][`story249.bio.reflection.${kind}`]=line;
}
