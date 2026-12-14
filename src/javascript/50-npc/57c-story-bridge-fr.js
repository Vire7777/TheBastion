"use strict";

/* French texts for 57c-story-bridge.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const sb247Copy = {
        fr: {
            "bastion.gossip": "On entend aussi ceci ces jours-ci :",
            "plush.search": "Vous n'auriez pas trouvé une vieille peluche ? Ma fille l'a perdue, et nous la cherchons encore.",
            "plush.quarrel": "Ma fille perd tout ce qu'on lui confie. J'ai perdu mon calme avec elle. Ça ne nous a pas aidées.",
            "plush.moneyNeed": "Je n'ai presque plus de jetons. Si vous pouvez m'avancer quelque chose, je ne l'oublierai pas.",
            "plush.care": "Vous connaissez {helper} ? Cette personne m'a aidée quand je tenais à peine debout. Je lui en serai reconnaissante.",
            "plush.child": "J'ai perdu ma peluche. Maman est fâchée. J'ose pas rentrer sans elle.",
            "plush.ad": "OBJET PERDU — {mother} recherche une vieille peluche appartenant à sa fille. Toute personne l’ayant retrouvée est priée de la rapporter."
        }
    };
    for (const [lang, copies] of Object.entries(sb247Copy))
        for (const [key, value] of Object.entries(copies))
            setup.translations[lang][`story247.${key}`] = value;
}

for (const [lang, texts] of Object.entries({
    fr: {
        "gossip.1":"On m'a raconté ceci :", "gossip.2":"Ce que j'ai entendu, sans savoir si c'est vrai :", "gossip.3":"Je n'étais pas là. On raconte ceci :", "gossip.4":"Les voisins parlent encore de ça :",
        "bastion.quiet.0":"« J'entends surtout des gens compter leurs rations. Rien de nouveau à vous raconter. »",
        "bastion.quiet.1":"« Les ateliers tournent, les gardes passent. Je n'ai pas entendu grand-chose d'autre. »",
        "bastion.quiet.2":"« Demandez plutôt à quelqu'un du marché. Moi, je suis pris par mon travail. »",
        "bastion.quiet.3":"« C'est difficile de savoir ce qui est vrai. Aujourd'hui je n'ai rien de précis à vous dire. »",
        "wellbeing.0":"« J'ai connu de meilleures journées. Mais je suis encore là. »",
        "wellbeing.1":"« Un peu fatigué. C'est tout ce que j'ai envie de dire pour l'instant. »",
        "wellbeing.2":"« Ça dépend de l'heure. Demain sera peut-être différent. »",
        "wellbeing.3":"« Je tiens le coup. On se reparlera peut-être. »"
    }
})) for (const [key,value] of Object.entries(texts)) setup.translations[lang][`story248.${key}`]=value;
