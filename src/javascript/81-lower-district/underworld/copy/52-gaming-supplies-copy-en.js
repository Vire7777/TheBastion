"use strict";
/* v0.2.076 — club improvements and procurement / en. */
setup.translations = setup.translations || {};
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
    "underworld076.projectsTitle": "Construction projects",
    "underworld076.suppliesTitle": "Orders from the gang",
    "underworld076.title": "Club improvements — procurement and works",
    "underworld076.metrics": "Prestige {prestige}/20 · fraud deterrence {fraud} · backrooms {backroom}/2 · guard attention {heat}/100 · recent guests {visits} · daily upkeep {upkeep} · shared treasury {cash} tokens.",
    "underworld076.logistics": "Club warehouse: {stock}. Materials you carry: {carried}/8. Deliveries pending: {pending}.",
    "underworld076.empty": "empty",
    "underworld076.deliver": "Unload the materials you carried into the club warehouse",
    "underworld076.level": "(level {level}/{max})",
    "underworld076.effect.finish": "Refined gaming tables: draw wealthy patrons and increase the stakes, but also attract attention.",
    "underworld076.effect.lighting": "Warm lighting and salvaged mirrors: attract additional visitors; larger crowds bring more scrutiny.",
    "underworld076.effect.backroom": "Private backrooms: reduce everyday guard attention, but a discovered room causes a serious scandal.",
    "underworld076.effect.service": "Better refreshments and service: encourage guests to return and wager a little more; upkeep rises.",
    "underworld076.effect.audit": "Trained cash desk and control ledger: fewer cheating incidents, with continuing operating costs.",
    "underworld076.upgrade.finish": "Improve the tables ({price} tokens; {materials})",
    "underworld076.upgrade.lighting": "Install lighting ({price} tokens; {materials})",
    "underworld076.upgrade.backroom": "Fit out a backroom ({price} tokens; {materials})",
    "underworld076.upgrade.service": "Improve service ({price} tokens; {materials})",
    "underworld076.upgrade.audit": "Improve cash control ({price} tokens; {materials})",
    "underworld076.supplyLead": "Send a gang courier to buy a single material unit (expensive, delivery in two days, possible interception):",
    "underworld076.delegate": "Order {material} through the network ({price} tokens including courier fee; {days} days)",
    "underworld076.shopHint": "To pay less, go to the Central Market (planks, cloth) or the Workshops (metal, wire). Buy the club’s supplies there, then bring them back here to unload.",
    "underworld076.shopTitle": "Buy materials for the gaming house",
    "underworld076.shopLead": "This purchase is for the club, not your home. Load: {carry}/{max}; the materials will have to be brought back.",
    "underworld076.buy": "Carry one {material} for the club ({price} tokens)",
    "underworld076.event.Purchased": "You bought a material from the merchant. It stays in your load until you get back to the club.",
    "underworld076.event.Ordered": "The courier has been paid and placed the order with a merchant.",
    "underworld076.event.Delivered": "Supplies added to the club warehouse.",
    "underworld076.event.Construction": "A table or venue upgrade is complete.",
    "underworld076.event.Improvement": "The improvement was installed and materials were consumed.",
    "underworld076.event.ShipmentLost": "The delivery never arrives. At the club, one person insists the courier was paid; another swears they saw the departure. 'And what good does that do us?' asks the stock keeper. The network has lost the money and the materials.",
    "underworld076.event.BackroomExposed": "The guards have found the hidden room. An employee reports that they left with tokens. 'What about the ledgers?' the accountant asks. 'They looked at those. For a long time.' Money has left the till, and the Council will keep a closer eye on the club."
});
