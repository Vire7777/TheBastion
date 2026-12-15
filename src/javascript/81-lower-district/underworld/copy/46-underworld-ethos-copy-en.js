"use strict";
/* v071: localized persistent underworld dilemmas. */
setup.translations = setup.translations || {};
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
  "underworld071.member.mark": "Known network member",
  "underworld071.contact.askBar": "Ask {name} to introduce you to the boss",
  "underworld071.contact.ask": "Ask to be introduced to the boss",
  "underworld071.contact.notHere": "Find a member of the network inside the bar and speak to them here.",
  "underworld071.contact.refused": "{name} cuts you off before the question is finished. 'You're asking for a name. I'll still have to live here tomorrow.' They pull their drink closer and turn towards the room. You get no introduction.",
  "underworld071.contact.revealed": "{name} studies you for a moment. 'Tomorrow, ask for {boss}.' They lean a little closer. 'And if anyone asks who gave you the name, say you overheard it at the bar. I've got enough trouble already.' ",
  "underworld071.contact.already": "You already have an introduction to the boss.",
  "underworld071.contact.success": "{name} has agreed to introduce you to {boss}. Not before tomorrow.",
  "underworld071.contact.tryAgain": "{name} will not introduce you. Perhaps another night.",
  "underworld071.gossip.ask": "Listen for rumours about people close to the boss (30 min)",
  "underworld071.gossip.found": "Two guests discuss someone close to the boss. '{name},' one whispers. 'They say the boss is especially protective of [[fav|him|her]].' 'Or wants us to believe that,' replies the other. When you turn their way, they start talking about their drinks. You caught the name; the rest is gossip.",
  "underworld071.gossip.missed": " 'The boss's favourite, do you think [[fav|he|she]]—' A glass hits the table. 'I'm telling you it's none of our business.' The conversation switches back to the dice, too loudly and too quickly. You get no name.",
  "underworld071.choice.inquire": "Use persuasion to find out whether they can really pay",
  "underworld071.choice.gentle": "Ask for payment without physical violence",
  "underworld071.choice.goods": "Take a ration or water for yourself in lieu of payment",
  "underworld071.choice.labor": "Demand unpaid cleaning of the bar's back room",
  "underworld071.choice.strike": "Hit them to try to take the money",
  "underworld071.inquiry.unclear": "You ask the question for the third time, in different words. 'What do you want me to say?' the person replies. 'That I can pay? I told you I can't.' 'I'm asking whether you're telling me everything.' 'And I'm asking how I'm meant to prove it.' You leave with the refusal and your suspicions. You still don't know whether any money has been hidden.",
  "underworld071.inquiry.hiding": "The person answers too quickly. 'No, really, there's nothing.' Then their eyes dart toward a floorboard. Whatever is hidden there might settle the debt. You don't know what the household would have to give up afterwards.",
  "underworld071.inquiry.canPay": "The person finally admits the money exists. 'Yes, I can put it together. But then what?' The question hangs between you. It's possible to pay the network and still have nothing left.",
  "underworld071.inquiry.short": "They empty their pockets and then open an empty tin. 'Want to count the buttons too?' they ask. You almost do. Even adding up everything left, there is nowhere near enough to cover the demanded sum.",
  "underworld071.gentle.refused": "You ask for the money without raising your voice. 'Thank you for not shouting,' the person says. 'That's something, at least.' They wait for you to finish, then shake their head. 'But it doesn't change what you're asking. I can't hand over that amount just like that.' You receive no payment, despite the calm approach.",
  "underworld071.gentle.paid": "{name} gathers {amount} tokens along the edge of the table. 'You can tell your boss I gave them without making trouble.' 'Without trouble, you hear me? But don't take that as an invitation to come back.' You leave with the money, collected without violence.",
  "underworld071.goods.empty": "The household has no food rations or water left to take.",
  "underworld071.goods.food": "You take a ration from the shelf. 'I'd put that one aside,' says the person you came to see, without trying to snatch it back. You keep the food for yourself. The boss is still waiting for payment in tokens.",
  "underworld071.goods.water": "You draw a measure of water from the household's reserve. 'At least don't spill it,' says the person behind you. The request is so ordinary that it follows you to the door. You keep the water; the boss has still not received any tokens.",
  "underworld071.labor.already": "This person already owes you coerced work. More threats will not speed it up.",
  "underworld071.labor.forced": "You order them to clean the bar's back room without pay. 'And how much comes off my debt?' they ask. You explain the full amount is still owed. 'Oh. So it's not repayment.' They seem about to object again, glance at your hands, and stop. 'Fine. I'll come.' They now owe this forced shift, while the boss still expects his tokens.",
  "underworld071.strike.resisted": "You strike first, but the person pulls free and shouts. 'Hey!' someone calls from behind a shutter. 'Haven't you had enough?' More windows open. You leave without collecting the tokens.",
  "underworld071.strike.other": "After the blows, the person holds out {amount} tokens. 'There isn't any more,' says a shaking voice. You take the money. Nobody asks whether you'll come back.",
  "underworld071.strike.beloved": "{name} falls under your blows. Someone starts towards them, but another holds them back. 'Wait. You know who matters to the boss.' By nightfall he has heard what happened. You are expelled from the organisation; his men will come for you.",
  "underworld071.boss.grateful": "The boss reaches the name of someone close to him in your report and reads the line again. 'You took nothing?' You confirm it. 'And you didn't try to talk them round?' You explain what happened. He nods once. 'Right. You did well. I'd have preferred never to see that name on a collection order.' He closes the ledger and thanks you without saying more.",
  "underworld071.bar.banned": "The doorkeeper recognises you before you reach him. 'Don't start,' he whispers. 'I heard what happened.' He closes the door on the voices inside. Neither the bar nor the organisation will welcome you.",
  "underworld071.revenge.street": "The boss's men are waiting: face them",
  "underworld071.revenge.title": "Men sent by the boss",
  "underworld071.revenge.intro": "Three men are waiting by the wall. The youngest looks at you, then away. 'Do what you were told,' the older one mutters. 'I don't want this dragging on.' They block your way. The boss has not forgiven you.",
  "underworld071.revenge.pay": "Pay them for a little time",
  "underworld071.revenge.flee": "Try to outrun and outwit them",
  "underworld071.revenge.fight": "Try to fight them off",
  "underworld071.revenge.endure": "Submit to their punishment",
  "underworld071.revenge.paid": "You give the boss's men {money} tokens. The youngest counts them. 'That's enough, can we go?' The older one closes a hand over the money. 'For tonight.' They let you pass, but the pursuit is not over.",
  "underworld071.revenge.maimed": "When you fall, one of the men raises his arm again. 'Stop,' says the youngest. 'You can see it's over.' 'You're not the one who decides when it's over.' Yet the next blow never comes. They walk off, already arguing about something else. You survive, but the injury will leave lasting damage. The punishment does not end the boss's grudge.",
  "underworld071.revenge.escaped": "You manage to slip away. Behind you, one of the men shouts to take the other passage. Another answers that he has lost sight of you. You are out of reach for now; the boss has not called off the hunt.",
  "underworld071.pardon.ask": "Ask forgiveness and offer restitution",
  "underworld071.pardon.tooSoon": "She lets you speak, then looks past your shoulder. 'You came to ask forgiveness because your nights turned bad. Mine were already bad.' She walks away. For now, she will not consider forgiving you.",
  "underworld071.pardon.needMoney": "You cannot return the required {money} tokens to her.",
  "underworld071.pardon.refused": "'You want me to say it's forgotten?' She shakes her head. 'You're trying to get out of this. I'm still living with it.' She refuses to call off the boss's men.",
  "underworld071.pardon.accepted": "She counts the {money} tokens once, then sets them aside without putting them away. 'I'll call the men off,' she says. You try to thank her. 'No. Listen. I'm not doing you a favour. I just want people to stop coming to me about what you did.' She finally takes the money. The hunt ends, but she has not forgiven everything, and the bar and the organisation remain closed to you for good.",
  "underworld071.track.search": "Quietly search for a way to reach the boss",
  "underworld071.track.attack": "Try to kill the boss at this encounter",
  "underworld071.track.found": "You spot the boss inside the gaming house. He pauses by a table, listens to a player's complaint and says something you can't hear. The man laughs too quickly, as if waiting for permission. You manage to watch the boss without drawing his attention. He's here in person, and you have an opening to approach him tonight.",
  "underworld071.track.outOfSight": "You followed the trail this far, but the boss isn’t here in person. There’s no reaching that target from where you stand.",
  "underworld071.track.missed": "You've seen the boss in the room, but whenever you try to close the distance, someone crosses your path or the crowd blocks your view. You change position too often. Someone stares at you; you can't tell what they noticed. You haven't found a discreet way to approach the boss today.",
  "underworld071.track.failed": "You never reach the boss. One of his men blocks your way; another calls to him to get clear. You escape, badly wounded, and they know you tried to kill him. The pursuit resumes.",
  "underworld071.track.killed": "The boss does not get up. One of his men looks around for someone to give orders; for a moment nobody answers. The hunt ordered in his name ends with him. Those who stood by him have seen you, though, and will not forget."
});

// v0.2.134: earned Upper District entry during an exile pursuit.
setup.translations.en["underworld134.gate.action"] = "Try to slip into the Upper District";
setup.translations.en["underworld134.gate.success"] = "You get past the checkpoint. The access will not last.";
setup.translations.en["underworld134.gate.failure"] = "The guards turn you away. You cannot try again today.";

Object.assign(setup.translations.en, {
  "underworld071.track.scheduleRumour": "Visitors whisper that the boss sometimes comes to the Copper Ledger between seven and ten in the evening. He does not come every night.",
  "underworld071.track.scheduleKnown": "You have followed the pattern of his visits: the next likely evening is {date}, between 7 and 10 p.m. It is still only a lead, not a guarantee he will appear."
});
