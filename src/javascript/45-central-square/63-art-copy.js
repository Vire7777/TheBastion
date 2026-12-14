"use strict";
/* v0.2.107 — the same physical transactions and artistic career in all four
 * language catalogues. Fictional speech contains no rules or developer terms. */
(() => {
    const messages = {
      en: {
        "missing":"missing artwork", "quality.1":"rough", "quality.2":"delicate", "quality.3":"carefully made", "quality.4":"distinctive", "quality.5":"remarkable",
        "recipe.hangingIron":"Iron-and-wire mobile", "recipe.patchworkMemory":"Cloth-and-glass mosaic",
        "recipe.gearBird":"Gearwork bird", "recipe.tinGarden":"Tin garden",
        "recipe.deadRadio":"Sculpture of silent waves", "recipe.forgottenVoice":"Voice of a dead telephone",
        "status.home":"in your inventory", "status.reserve":"in the shared reserve", "status.stall":"on your stall", "status.reseller":"with the reseller", "status.sold":"sold",
        "overview":"Artist standing: {reputation} · Works sold: {sales} · Pieces still yours: {works} · Tokens: {tokens}",
        "workshop.publicBench":"Once found, this collective studio stays open day and night even without housing. Bring your own parts and tools; items stored at home cannot be used here.", "workshop.title":"Salvage workshop", "workshop.intro":"At a table, scraps can become more than scraps. It takes time, components, and sometimes a part that might otherwise repair something.",
        "workshop.open":"Work on your art", "workshop.sharedCount":"{count} item(s) in the shared reserve", "workshop.stockLegend":"Shared materials: white = 0 · red = 1–2 · yellow = 3–4 · green = 5 or more.", "workshop.toolsText":"You lack the tools and fixings to assemble pieces. A small set costs 6 tokens.",
        "workshop.buyTools":"Set up workshop — 6 tokens", "workshop.recipes":"Possible works", "workshop.recipeDetails":"Parts: {parts} · Fixings: {fee} token(s) · Time: about {hours} h",
        "workshop.make":"Assemble this artwork", "workshop.holdings":"My works", "workshop.empty":"You have nothing to show yet.",
        "workshop.workStatus":"{status} · Estimated value: {price} tokens",
        "junk.title":"Search the junk piles", "junk.description":"The junk room sometimes yields reusable fragments. Each search takes time, and no find is guaranteed.",
        "junk.search":"Look for usable fragments (15 min)",
        "junk.found":"Under the scrap you find: {item}.", "junk.nothing":"Dust and splinters. Nothing worth carrying this time.",
        "junk.continue":"Return to the junk room", "yard.title":"Expedition leftovers", "yard.intro":"Expedition crews sell fragments useless for labour, but perhaps not to you. Their stock changes weekly.",
        "yard.offer":"{price} tokens · {remaining} available", "yard.buy":"Buy this fragment", "yard.soldOut":"No fragments remain this week.",
        "yard.open":"Browse expedition scraps", "dealer.title":"The dealer in unusual objects",
        "dealer.absent":"The counter is deserted, a rag thrown over the goods. The dealer will be back later.",
        "dealer.intro":"{person} keeps the cluttered counter at the back and turns your pieces over in their fingers, unhurried. “I can take them off you now, for not much. Or keep them here until someone stops in front of them. That can take a while.”",
        "dealer.waiting":"{count} piece(s) still await a buyer. You can ask again later.",
        "dealer.check":"Ask whether an artwork sold", "dealer.noWorks":"You have no finished work to leave here.",
        "dealer.prices":"Immediate price: {buyout} tokens · Possible selling price: {possible} tokens",
        "dealer.sellFixed":"Sell for the fixed price", "dealer.consign":"Leave on consignment; get paid only once sold",
        "dealer.report.buyout":"“For {item}, this is what I can put down. It's not much, I know. But if nobody wants it, I'm the one stuck with it.”",
        "dealer.report.consigned":"“I'll put {item} in the window. Come back in a few days. I'll take my cut if it sells.”",
        "dealer.report.wait":"“Not yet. People slow down in front of it, that's something. Give them time.”",
        "dealer.report.sold":"“{item} found someone. I watched them hesitate before handing over their tokens.”",
        "dealer.report.unsold":"“Nobody took {item}. People looked and moved on. If it was on consignment, you can take it home.”",
        "dealer.open":"Speak with the reseller", "market.title":"Artworks and their buyers",
        "market.description":"At first the dealer buys cheap. Later you can consign works or sell them yourself from an owned stall.",
        "market.stock":"Place on stall: {item}",
        "voice.ask":"Ask their opinion of my artworks", "voice.soldDealer":"“Your piece, {item}, has gone. Someone came back three times to look at it before taking it home.”",
        "voice.soldBuyer":"“You made {item}? It reminded me of something I lost. I couldn't leave it there.”",
        "voice.unsold":"“Your piece, {item}, sat here for days. People look at it, then move on. Try something else, not too far from this one.”",
        "voice.none":"“We'll see what people say after they have actually seen your work.”"
      }
    };
    // v0.3.93 ash statuettes.
    setup.translations.en = setup.translations.en || {};
    for (const [key, value] of Object.entries({"ash.title":"Ash statuettes","ash.details":"Hearth ash bound with water, shaped by hand. No tools, no parts, two hours each. Carried: {carried}/{limit}. The reseller pays about {price} tokens apiece.","ash.make":"Shape an ash statuette (2 h)","ash.full":"You cannot carry more statuettes, or you have no place to work.","ash.dealer":"Statuettes in your bag: {carried}. {price} tokens apiece; the reseller still takes {left} today.","ash.sell":"Sell the ash statuettes","ash.dealerNo":"The reseller will not take more today, or lacks the coins.","ash.sold":"The reseller turns a statuette in the light, shrugs and pays. {count} sold for {amount} tokens."})) setup.translations.en["art393." + key] = value;
    for (const [key, value] of Object.entries({"craft.exceptional":"Everything comes together. {work} is better than you hoped.","craft.success":"You finish {work} as you meant it.","craft.partial":"It holds, barely. {work} is less than you aimed for.","craft.failure":"Your hands betray you. {work} is botched and will fetch little.","craft.disaster":"{recipe} falls apart under your hands. The parts and the fee are lost.","flawed":"botched"})) setup.translations.en["art393." + key] = value;
    for (const [lang, lines] of Object.entries(messages)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(lines)) setup.translations[lang][`art107.${key}`] = value;
    }
})();
