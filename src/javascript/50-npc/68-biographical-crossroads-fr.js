"use strict";

/* French texts for 68-biographical-crossroads.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const lines={
        fr:{
            ask:"Lui demander ce qui a changé dans sa vie",
            lossCompany:["« Quand les Brûleurs ont emmené un des miens, {other} m'a tenu compagnie. Ça ne ramène personne. Mais les soirées sont moins longues. »",
                "« Les Brûleurs ont emmené un proche de {other}. Je m'asseyais avec {other}, le soir surtout. On ne parlait pas beaucoup. Il n'y avait pas besoin. »"],
            lossDistance:["« Depuis que les Brûleurs ont emmené un des miens, je ne vois plus {other}. Ça grinçait déjà entre nous. Je n'ai plus la force pour ça. »",
                "« Les Brûleurs ont emmené un proche de {other}. Je n'ai pas su quoi dire, alors je n'ai rien dit. Depuis, on s'évite. »"],
            illnessProvision:["« Quand j'étais malade, {other} m'a apporté une ration. Ça n'a pas suffi à me remettre sur pied d'un coup, mais j'ai mangé chaud. »",
                "« Pendant la maladie de {other}, je lui ai apporté une ration. Ça ne guérit rien, une ration. Mais ça évite de tomber plus bas. »"],
            illnessVisit:["« Quand j'étais malade, {other} passait voir comment j'allais. Pas longtemps. Mais tous les jours. »",
                "« Pendant la maladie de {other}, je passais prendre des nouvelles. Je n'avais rien d'autre à offrir, ni remède ni promesse. »"],
            arrivalParcel:["« Mon premier soir ici, {other} m'a tendu une ration. Je ne connaissais personne. Ça, on ne l'oublie pas. »",
                "« Les premiers jours de {other} ici, j'ai partagé une ration. Pas grand-chose. Mais quand on arrive, une ration, c'est un peu un bonjour. »"],
            arrivalWelcome:["« À mon arrivée, {other} m'a adressé la parole au lieu de détourner les yeux. »",
                "« J'ai fait la conversation à {other}, les premiers jours. Les nouveaux, ici, on les regarde beaucoup et on leur parle peu. »"],
            recoveryVisit:["« Pendant mon sevrage, les pires jours, {other} passait voir si je tenais le coup. Ça ne remplace pas un remède, mais ça aide à tenir. »",
                "« Pendant le sevrage de {other}, je passais. J'écoutais. Pour le reste, je ne pouvais rien faire, et {other} le savait. »"],
            wageSolidarity:["« Quand on m'a retenu une partie de ma paie, {other} a écouté toute ma colère sans rien dire. Les jetons, eux, ne sont jamais revenus. »",
                "« Quand on a retenu une partie de la paie de {other}, j'ai écouté. Je ne pouvais pas faire grand-chose d'autre. Écouter, ça ne remplit pas une bourse. »"],
            wageDistance:["« On m'a retenu une partie de ma paie. Depuis, j'évite {other}. Entre nous, ça n'allait déjà pas fort, ça n'a rien arrangé. »",
                "« {other} a eu des ennuis de paie au travail. On ne se parlait déjà pas beaucoup ; depuis, plus du tout. »"],
            stayedClose:["« {other} et moi, on se voit toujours. Tout n'est pas réglé entre nous, mais on ne s'est pas tourné le dos. »",
                "« Après ce jour-là, {other} et moi, on a continué à se voir. Ça n'a pas tout arrangé, mais c'est déjà ça. »"],
            driftedApart:["« {other} et moi, on ne se voit plus guère. Les vieux désaccords sont toujours là, on n'en parle plus, c'est tout. »",
                "« Avec {other}, on se parle de moins en moins. Il reste des comptes à régler, et personne ne fait le premier pas. »"]}
    };
    for(const [language,group] of Object.entries(lines)){
        setup.translations[language]["social021.bio039.ask"]=group.ask;
        for(const [kind,texts] of Object.entries(group)){
            if(kind==="ask")continue;
            setup.translations[language][`social021.bio039.${kind}.subject`]=texts[0].trim();
            setup.translations[language][`social021.bio039.${kind}.ally`]=texts[1].trim();
        }
    }

}
