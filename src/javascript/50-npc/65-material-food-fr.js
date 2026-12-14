"use strict";

/* French texts for 65-material-food.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

{
    const translations={
        fr:{batchAsk:"Lui demander ce qui lui a donn\u00e9 mal au ventre",batchSymptoms:"« On est plusieurs à avoir été malades après le même repas. La nourriture, peut-être. Ou autre chose, j'en sais rien. »",batchRecovery:"Lui demander si son mal de ventre est passé",batchRecovered:"\u00ab Je vais enfin mieux. Mais je me demande toujours ce qu'il y avait dans ce repas. \u00bb",batchStorage:"Examiner la conservation des rations (Conservation, Observation)",batchKitchen:"Examiner la pr\u00e9paration du repas (M\u00e9decine, Raisonnement)",batchQuarantine:"Faire mettre les rations suspectes de c\u00f4t\u00e9 (Persuasion, Connaissance de la rue)",batchWithdraw:"Retirer les rations impropres (Conservation, Artisanat)",batchStorageFound:"Ces rations ont été mal conservées : l'odeur suffit, et la moisissure se voit à l'œil nu.",batchKitchenFound:"La conservation tenait la route. Les plans de travail, eux, sont crasseux. Ce lot est dangereux.",batchInconclusive:"Rien, de ce côté-là, n'explique les maux de ventre.",batchIsolated:"Les rations suspectes partent au fond de la réserve, à l'écart. Personne n'en mangera tant qu'on ne saura pas.",batchIsolationFailed:"Le personnel des cuisines hausse les épaules : sans preuve, le lot reste où il est. Pour aujourd'hui, en tout cas.",batchRemoved:"Les rations avariées sont retirées et jetées. Les malades, eux, mettront encore un moment à se remettre.",batchRemovalFailed:"Vous n'arrivez pas à faire retirer ces rations aujourd'hui. Elles restent en distribution."}
    };
    for(const [lang,items] of Object.entries(translations))for(const [k,value] of Object.entries(items))
        setup.translations[lang][`social021.${k}`]=value;
}
