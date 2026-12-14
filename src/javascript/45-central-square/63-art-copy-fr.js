"use strict";

/* French texts for 63-art-copy.js (loaded with the fr language pack). */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};

(() => {
    const messages = {
      fr: {
        "missing":"œuvre disparue", "quality.1":"brute", "quality.2":"fragile", "quality.3":"soignée", "quality.4":"singulière", "quality.5":"remarquable",
        "recipe.hangingIron":"Mobile de fer et de fil", "recipe.patchworkMemory":"Mosaïque de tissus et de verre",
        "recipe.gearBird":"Oiseau d'engrenages", "recipe.tinGarden":"Jardin de fer blanc",
        "recipe.deadRadio":"Sculpture d'ondes muettes", "recipe.forgottenVoice":"Voix d'un téléphone mort",
        "status.home":"dans votre inventaire", "status.reserve":"dans la réserve commune", "status.stall":"sur votre étal", "status.reseller":"chez le revendeur", "status.sold":"vendue",
        "overview":"Réputation d'artiste : {reputation} · Œuvres vendues : {sales} · Pièces encore à vous : {works} · Jetons : {tokens}",
        "workshop.publicBench":"Cet atelier collectif, une fois d\u00e9couvert, reste ouvert jour et nuit, m\u00eame sans logement. Apportez vos propres pi\u00e8ces et outils : le stockage du domicile n'est pas accessible ici.", "workshop.title":"Atelier de récupération", "workshop.intro":"À une table, des débris peuvent devenir autre chose que des débris. Il faut du temps, des pièces et parfois sacrifier ce qui aurait pu servir à réparer.",
        "workshop.open":"Travailler à ses œuvres", "workshop.sharedCount":"{count} objet(s) dans la réserve commune", "workshop.stockLegend":"Matériaux dans la réserve : blanc = 0 · rouge = 1–2 · jaune = 3–4 · vert = 5 ou plus.", "workshop.toolsText":"Il vous manque de quoi assembler et fixer les pièces. Un lot de petits outils et de liants coûte 6 jetons.",
        "workshop.buyTools":"Préparer l'atelier — 6 jetons", "workshop.recipes":"Œuvres possibles", "workshop.recipeDetails":"Matériaux : {parts} · Liants : {fee} jeton(s) · Travail : environ {hours} h",
        "workshop.make":"Assembler cette œuvre", "workshop.holdings":"Mes œuvres", "workshop.empty":"Vous n'avez encore rien à montrer.",
        "workshop.workStatus":"{status} · Estimation : {price} jetons",
        "junk.title":"Fouiller les rebuts", "junk.description":"Les rebuts du débarras gardent parfois des morceaux réutilisables. Chaque essai demande du temps ; personne ne promet une trouvaille.",
        "junk.search":"Chercher des morceaux utilisables (15 min)",
        "junk.found":"Sous un tas de ferraille, vous trouvez : {item}.", "junk.nothing":"Des échardes, de la poussière. Rien à emporter cette fois.",
        "junk.continue":"Revenir au débarras", "yard.title":"Restes des expéditions", "yard.intro":"Les équipages revendent quelques morceaux inutilisables pour le travail, mais peut-être pas pour vous. Le lot change chaque semaine.",
        "yard.offer":"{price} jetons · Quantité disponible : {remaining}", "yard.buy":"Acheter ce fragment", "yard.soldOut":"Il ne reste plus de fragments à vendre cette semaine.",
        "yard.open":"Examiner les rebuts des expéditions", "dealer.title":"Le revendeur d'objets singuliers",
        "dealer.absent":"Le comptoir est désert, un chiffon jeté sur les marchandises. Le revendeur reviendra plus tard.",
        "dealer.intro":"{person} tient le comptoir encombré du fond et retourne vos assemblages entre ses doigts, sans se presser. « Je peux vous les prendre tout de suite, pour pas grand-chose. Ou les garder ici jusqu'à ce que quelqu'un s'arrête devant. Ça peut prendre du temps. »",
        "dealer.waiting":"{count} pièce(s) attendent encore un acheteur. Vous pouvez revenir demander des nouvelles.",
        "dealer.check":"Demander si une œuvre a trouvé preneur", "dealer.noWorks":"Vous n'avez pas d'œuvre prête à confier.",
        "dealer.prices":"Rachat immédiat : {buyout} jetons · Prix envisagé à la vente : {possible} jetons",
        "dealer.sellFixed":"Céder pour le prix fixe", "dealer.consign":"Laisser en dépôt, paiement après la vente",
        "dealer.report.buyout":"« Pour {item}, voilà ce que je peux mettre. Ce n'est pas lourd, je sais. Mais si personne n'en veut, c'est moi qui reste avec. »",
        "dealer.report.consigned":"« Je vais garder {item} en vitrine. Revenez dans quelques jours. Je prendrai ma part si elle se vend. »",
        "dealer.report.wait":"« Pas encore. Les gens ralentissent devant, c'est déjà ça. Laissez-leur le temps. »",
        "dealer.report.sold":"« {item} a trouvé quelqu'un. Je l'ai vu hésiter longtemps avant de sortir ses jetons. »",
        "dealer.report.unsold":"« {item} n'a pas trouvé preneur. Les gens regardaient, puis repartaient. Vous pouvez reprendre la pièce si elle était en dépôt. »",
        "dealer.open":"Parler au revendeur", "market.title":"Les œuvres et leurs acheteurs",
        "market.description":"Au début, un revendeur prend les pièces à petit prix. Plus tard, vous pouvez les mettre en dépôt ou vendre directement depuis votre étal.",
        "market.stock":"Mettre sur l'étal : {item}",
        "voice.ask":"Lui demander son avis sur mes œuvres", "voice.soldDealer":"« Votre pièce, {item}, est partie. Quelqu'un est revenu trois fois la regarder avant de l'emporter chez lui. »",
        "voice.soldBuyer":"« C'est vous qui avez fait cette œuvre, {item} ? Elle me rappelait quelque chose que j'ai perdu. Je n'ai pas pu la laisser là. »",
        "voice.unsold":"« Votre œuvre, {item}, est restée là plusieurs jours. Les gens la regardent, puis passent. Essayez autre chose, pas trop loin de celle-là. »",
        "voice.none":"« On verra ce que les gens auront à dire quand ils auront vu vos pièces. »"
      }
    };
    // v0.3.93 ash statuettes.
    setup.translations.fr = setup.translations.fr || {};
    for (const [key, value] of Object.entries({"ash.title":"Statuettes de cendre","ash.details":"De la cendre de foyer liée à l'eau, modelée à la main. Ni outils ni matériaux, deux heures chacune. Sur vous : {carried}/{limit}. Le revendeur en donne environ {price} jetons pièce.","ash.make":"Modeler une statuette de cendre (2 h)","ash.full":"Vous ne pouvez pas porter plus de statuettes, ou vous n'avez pas d'endroit où travailler.","ash.dealer":"Statuettes dans votre sac : {carried}. {price} jetons pièce ; le revendeur en prend encore {left} aujourd'hui.","ash.sell":"Vendre les statuettes de cendre","ash.dealerNo":"Le revendeur n'en prendra plus aujourd'hui, ou il n'a pas la monnaie.","ash.sold":"Le revendeur tourne une statuette dans la lumière, hausse les épaules et paie. {count} vendue(s) pour {amount} jetons."})) setup.translations.fr["art393." + key] = value;
    for (const [key, value] of Object.entries({"craft.exceptional":"Tout s'accorde. {work} dépasse ce que vous espériez.","craft.success":"Vous terminez {work} comme vous l'aviez voulu.","craft.partial":"Ça tient, de justesse. {work} reste en deçà de ce que vous visiez.","craft.failure":"Vos mains vous trahissent. La pièce est ratée : {work} ne vaudra pas grand-chose.","craft.disaster":"{recipe} se défait entre vos mains. Les pièces et la cotisation sont perdues.","flawed":"ratée"})) setup.translations.fr["art393." + key] = value;
    for (const [lang, lines] of Object.entries(messages)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(lines)) setup.translations[lang][`art107.${key}`] = value;
    }
})();
