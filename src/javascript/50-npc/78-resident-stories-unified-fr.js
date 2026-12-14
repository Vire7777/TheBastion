"use strict";

/* French texts for 78-resident-stories-unified.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const lines091={
        fr:{ask:"Lui demander comment les derniers événements l'ont touché",
            racket:["« Ils sont venus et ils ont pris ce qu'on avait mis de côté. Depuis, on mange moins. Qui les envoie ? Je ne sais pas. »",
                "« On s'en sort. On a appris à choisir ce qui reste sur la table. Des noms ? Je n'en ai pas. »"],
            loss:["« On nous a volés. Je ne sais pas qui. Depuis, je recompte nos affaires chaque soir. C'est bête, je sais. »",
                "« Ce n'était pas grand-chose, ce qu'on nous a pris. Mais quand on n'a déjà presque rien… Enfin. Passons. »"],
            grief:["« Depuis que les Brûleurs ont emmené l'un des nôtres, il y a une chaise que personne n'ose prendre. »",
                "« Avant la Liste, je faisais encore des projets. Maintenant, je compte les jours jusqu'à la prochaine. »"],
            conflict:["« Chez nous, on ne se parle plus. Ou alors pour se passer la soupe. Les voisins croient savoir pourquoi. Ils se trompent. »",
                "« Une histoire de famille. Ça ne s'est pas arrangé, et je n'ai pas envie de la raconter. »"],
            workChoice:["« J'ai changé de travail. Oui, c'est moi qui l'ai voulu, quoi qu'on en dise. »",
                "« Mon nouveau travail ? C'est mon affaire. J'ai hésité, je l'avoue. Mais personne ne m'a forcé la main. »"],
            workDecline:["« On est venu me proposer un autre travail. J'ai dit non. J'espère que ça s'arrêtera là. »","« Ce travail qu'on m'a proposé ? C'est non. C'était déjà non la première fois. »"],
            crimeGrief:["« On a tué quelqu'un de notre famille. On se lève quand même, le matin. Je ne sais pas comment. »","« Quelqu'un de chez nous a été tué. Je ne veux pas en parler. Pas aujourd'hui. »"],
            pressure:["« Quelqu'un est venu frapper chez nous pour réclamer des jetons. On n'avait rien à donner. Depuis, je sursaute dès qu'on frappe. »","« On nous a fait comprendre qu'il fallait payer. Par qui ? Je ne vais pas lancer des noms en l'air. »"],
            injury:["« Un accident, au travail. Je reprends des forces, doucement. Mes mains ne serrent plus comme avant. »","« Un accident de travail. Ça arrive. Maintenant, je regarde où je mets les mains. »"]}
    };
    for (const [lang,item] of Object.entries(lines091)) {
        setup.translations[lang]["resident091.ask"]=item.ask;
        for(const kind of ["racket","loss","grief","conflict","workChoice",
            "workDecline","crimeGrief","pressure","injury"])
        for(const mood of ["ordinary","guarded"])
            setup.translations[lang][`resident091.${kind}.${mood}`]=item[kind][mood==="guarded"?1:0];
    }
}
