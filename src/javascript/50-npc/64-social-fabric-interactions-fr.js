"use strict";

/* French texts for 64-social-fabric-interactions.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const words={
        fr:{offer:"Lui proposer de parler à {other}",mediate:"Lui proposer une médiation (Persuasion)",
            inspect:"Examiner les restes du repas (Médecine, Conservation, Observation)",
            search:"Chercher l'objet disparu (Observation, Raisonnement)",
            objectFound:"« Ah. Il est là, derrière le tas d'affaires. Personne ne me l'a pris. Et moi qui ai accusé... Bon. Il va falloir que j'aille m'excuser. »",
            objectUncertain:"Vous fouillez ensemble, sans rien trouver qui dise où l'objet est passé.",
            unavailable:"« Il est trop tard pour en parler de cette façon. »",
            offerAccepted:"« Si vous voulez lui parler, allez-y. Mais ne déformez pas ce que j'ai dit. »",
            offerRefused:"« Non. Merci, mais non. C'est mon histoire, je la règle moi-même. »",
            success:"« Bon... Je vais essayer de lui parler. Ça ne veut pas dire que j'ai tout oublié. »",
            failure:"« De quoi vous vous mêlez ? On ne vous a rien demandé. Et l'autre n'a même pas eu le cran de venir en personne ! Allez, dehors. »",
            foodSpoiled:"Pas de sabotage : les restes ont tourné, tout simplement. Mal conservés. Le repas était avarié.",
            foodInconclusive:"Les symptômes sont là, mais impossible d'en trouver la cause. Les restes ne disent rien de clair."}
    };
    for(const [lang,values] of Object.entries(words))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
}

{
    const waterCopy={
        fr:{waterAsk:"Lui demander comment ça va (santé du quartier)",
            waterSymptoms:"« Ça fait des jours que j’ai mal au ventre. Les voisins aussi, la moitié du couloir. Je ne sais pas d’où ça vient. »",
            waterInspect:"Examiner le filtre du quartier (Observation, Médecine, Raisonnement)",
            waterRepair:"Tenter de remettre le filtre en état (Mécanique, Artisanat)",
            waterIdentified:"La maille du filtre est bouchée, et l’eau le contourne par une conduite crasseuse. Voilà sans doute d’où viennent les maladies. Il faut réparer.",
            waterUnknown:"Vous suivez les conduites d'un bout à l'autre sans trouver ce qui rend les gens malades.",
            waterFixed:"Vous remettez la maille en place et l'eau repasse par le filtre. Les malades, eux, mettront encore du temps à se remettre.",
            waterFailed:"Le filtre ne veut rien savoir. Aujourd’hui, vous n’arrivez pas à rendre l’eau sûre."}
    };
    for(const [lang,values] of Object.entries(waterCopy))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
}

{
    const waterExtendedCopy={
        fr:{waterInspectTank:"Examiner la citerne du quartier (Observation, Médecine, Raisonnement)",
            waterCleanTank:"Assainir la citerne contaminée (Mécanique, Artisanat)",
            waterIsolate:"Isoler provisoirement la conduite suspecte (Mécanique, Persuasion)",
            waterRecovery:"Lui demander des nouvelles de sa santé",
            waterTankIdentified:"Le filtre fait son travail. C'est la citerne : un dépôt s'est formé au fond et contamine l'eau. Voilà sans doute l'origine des maladies. Il faut l'assainir.",
            waterWrongSite:"Vous examinez l'installation sous tous les angles : rien ne cloche de ce côté. Les malades ont peut-être attrapé ça ailleurs.",
            waterIsolated:"Vous obtenez qu'on ferme la conduite suspecte en attendant une réparation. Elle ne rendra plus personne malade, mais la panne, elle, est toujours là.",
            waterIsolationFailed:"Personne ne veut couper cette conduite aujourd'hui. L'eau suspecte continue de couler.",
            waterTankCleaned:"Vous récurez la citerne jusqu'au fond. Son eau ne devrait plus rendre personne malade, mais ceux qui le sont déjà devront encore se remettre.",
            waterTankCleanFailed:"La citerne est trop encrassée, vous n'en venez pas à bout aujourd'hui. Les habitants continuent d'y puiser.",
            waterRecoveryThanks:"« Je tiens enfin debout. Et je sais que vous y êtes pour quelque chose, si l'eau est redevenue buvable. Merci. Vraiment. »",
            waterRecoveryNeutral:"« Je tiens enfin debout. Quelqu'un a dû arranger quelque chose avec l'eau, je ne sais pas quoi. En tout cas, ça va mieux. »"}
    };
    for(const [lang,values] of Object.entries(waterExtendedCopy))
        for(const [key,value] of Object.entries(values))setup.translations[lang][`social021.${key}`]=value;
}

{
    const foodCopy={
        fr:{"npc.autonomy.account.suspectedFood.actor":"« J'ai été malade après le repas. {target} s'en occupait. Je sais bien que ça ne prouve rien. J'arrive pas à m'empêcher de faire le rapprochement. »",
            "npc.autonomy.account.suspectedFood.target":"« {actor} est malade et soupçonne le repas. Donc moi. J'ai pas mis quelque chose dans son bol. Je voudrais qu'on vérifie avant de me regarder comme ça. »",
            "npc.autonomy.rumour.suspectedFood":"{actor} a été malade après un repas et soupçonne {target}. Pour l'instant, personne n'a examiné les restes."}
    };
    for(const [lang,values] of Object.entries(foodCopy))
        Object.assign(setup.translations[lang],values);
}
