"use strict";

/* French texts for 31-story-objects.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const story243Texts = {
        fr: {
            "story243.plush.item": "Vieille peluche",
            "story243.plush.found": "En d\u00e9gageant la presse, vous avez aper\u00e7u une peluche coinc\u00e9e entre les barreaux. Vous l'avez gliss\u00e9e dans votre sac.",
            "story243.plush.left": "Une vieille peluche est coinc\u00e9e sous la presse. Votre sac est plein. Vous la laissez l\u00e0, pour le moment.",
            "story243.plush.groundTitle": "Objet remarqu\u00e9 dans la forge",
            "story243.plush.take": "Ramasser la vieille peluche",
            "story243.plush.inspect": "Examiner",
            "story243.plush.open": "D\u00e9faire une couture",
            "story243.plush.discard": "Abandonner",
            "story243.plush.burn": "Jeter au feu",
            "story243.plush.inventoryMessage": "{text}",
            "story243.plush.inspected": "Un pr\u00e9nom est brod\u00e9 dans le dos : {name}. Une couture semble plus \u00e9paisse que les autres.",
            "story243.plush.opened": "Sous une couture grossi\u00e8re, vous d\u00e9couvrez {amount} jetons, soigneusement cach\u00e9s.",
            "story243.plush.rumour": "Il paraît que {mother} cherche une peluche perdue par sa fille. Elle a déjà retourné la moitié des ateliers.",
            "story243.plush.rumourVague": "Une femme des quartiers bas cherche un vieux jouet perdu. Personne ne sait pourquoi elle y tient tant.",
            "story243.plush.ask": "Lui demander comment se passe la vie \u00e0 la maison",
            "story243.plush.askKnown": "Revenir sur la disparition de la peluche",
            "story243.plush.give": "Rendre la vieille peluche",
            "story243.plush.talkGuarded": "\u00ab Ce sont des histoires de chez nous. Laissez \u00e7a. \u00bb",
            "story243.plush.talkChild": "« J'avais une peluche. Je l'ai perdue, je crois que c'est vers les ateliers. Maman a crié très fort. Je veux pas rentrer sans. »",
            "story243.plush.talkMother": "\u00ab Ma fille a encore perdu quelque chose. Depuis, les jetons nous manquent. Je lui ai cri\u00e9 dessus. Vous voulez quoi, que je sois fi\u00e8re ? \u00bb",
            "story243.plush.talkMotherPrivate": "\u00ab Il y avait quelques jetons cach\u00e9s dans son jouet. Elle l'a perdu. Je me suis emport\u00e9e contre elle. Je ne sais plus comment payer. Ne r\u00e9p\u00e9tez pas \u00e7a. \u00bb",
            "story243.plush.returnedWithMoney": "La peluche et les économies rentrent à la maison. La mère compte les jetons deux fois avant de vous dire merci.",
            "story243.plush.returnedWithoutMoney": "La peluche est rendue. L'enfant la serre contre elle. Sa mère passe le doigt sur la couture, là où étaient les jetons, et ne dit rien.",
            "story243.plush.talkUnavailable": "Vous ne pouvez plus rendre cet objet.",
            "story243.plush.buyBack": "Racheter la vieille peluche ({price} jetons)",
            "story243.plush.afterReturn": "La petite a retrouvé sa peluche et ne la lâche plus. Sa mère la regarde faire sans rien dire, comme si elle ne savait plus par où commencer.",
            "story243.plush.afterReturnNoMoney": "La peluche est revenue, mais pas les économies. La colère n’est pas tombée.",
        }
    };
    for (const [language, table] of Object.entries(story243Texts)) Object.assign(setup.translations[language], table);
}

{
    const plushMotherPause008={
     fr:["« Nous avons déjà parlé de cette peluche. Pas aujourd'hui, je vous en prie. »","« Rien de nouveau à propos du jouet. Laissez-moi travailler. »","« Chaque fois que vous me croisez, c'est cette peluche. Je n'ai plus la force. »"]
    };
    for (const [lang,lines] of Object.entries(plushMotherPause008))
        lines.forEach((line,i)=>setup.translations[lang][`story243.plush.motherPause.${i}`]=line);
}

{
    const plushAbsence204 = {
        fr: {
            childTaken: "« Ils ont emmené {name}. La veille, je lui criais dessus pour cette peluche. Pour une peluche. »",
            childTakenWithToy: "« {name} avait retrouvé sa peluche. Les Brûleurs l'ont emmenée quand même. Je ne sais pas où elle est maintenant. »",
            childTakenToyReturned: "« La peluche est revenue chez nous. Pas {name}. Je n'arrive pas à regarder ce jouet. »",
            returnedAfterLoss: "Vous rendez la peluche à sa mère. L'enfant n'est plus là pour la reprendre."
        }
    };
    Object.entries(plushAbsence204).forEach(([lang, values]) =>
        Object.entries(values).forEach(([key, value]) => {
            setup.translations[lang][`story243.plush.${key}`] = value.trim();
        }));
}
