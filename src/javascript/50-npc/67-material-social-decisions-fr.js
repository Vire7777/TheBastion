"use strict";

/* French texts for 67-material-social-decisions.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const i18n={
        fr:{
            helpReturned:{actor:"« Quand j'étais à sec, {other} a partagé avec moi. Je lui avais rendu service avant. Ces choses-là, ça se rend. »",
                target:"« Plus tard, les réserves de {other} se sont vidées. J'ai partagé ce que j'avais. Je n'avais pas oublié qui m'avait tendu la main, avant. »"},
            helpContinues:{actor:"« J'ai encore partagé mes réserves avec {other}. La pénurie, elle, ne s'est pas arrêtée au premier jour. »",
                target:"« {other} a remis ça : encore une part pour moi. J'en avais toujours besoin, et {other} le savait. »"},
            practicalAmends:{actor:"« J'avais accusé {other} sans preuve. Après, je lui ai apporté une part de mes réserves. Les mots, eux, sont toujours là. »",
                target:"« Après son accusation sans preuve, {other} m'a apporté une part de ses réserves. J'ai pris. J'avais faim. Pardonner, c'est une autre affaire. »"},
            helpRefused:{actor:"« J'ai demandé à {other} de partager ses réserves. Il y en avait, je les ai vues. Mais avec notre vieille dispute... La réponse a été non. »",
                target:"« {other} m'a demandé une part de mes réserves. J'aurais pu. J'ai dit non. Après ce qu'on s'était dit, ça m'a semblé... je sais pas. Juste. Sur le moment. »"},
            workplaceDistance:{actor:"« Depuis notre dispute pour les réserves, au travail, je m'installe à l'autre bout quand {other} est là. »",
                target:"« Au travail, avec {other}, c'est bonjour, au revoir. Depuis l'histoire des réserves, je ne vois pas quoi dire d'autre. »"}}
    };
    for(const [lang,entries] of Object.entries(i18n))for(const [kind,lines] of Object.entries(entries))
        for(const [role,value] of Object.entries(lines))
            setup.translations[lang][`social021.material037.${kind}.${role}`]=value.trim();
}
