"use strict";

/* Housing Copy — EN: assignment conclusions and district descriptions. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.en = setup.Housing.copy.en || {};

Object.assign(setup.Housing.copy.en, {
        completion: {
            shared: [
                "The doctor marks a line beside your name and writes down an address in the lower district.",
                "Shared, then. Sharing a door doesn't make you friends, so don't count on it. But the roof more or less holds, and {name} has already fixed the worst of it.",
                "The doctor tears off the strip of paper and hands it to you.",
                "Keep this until you've found the place. After that, it's your problem."
            ],
            private: [
                "The doctor marks a line beside your name and writes down an address in the lower district.",
                "The empty room, then. No one snoring next to you. As for the damp and the broken fittings, take it up with the walls.",
                "The doctor tears off the strip of paper and hands it to you.",
                "Keep this until you've found the place. After that, it's your problem."
            ],
            none: [
                "The doctor leaves the housing line blank and writes only a note beside your registration.",
                "Your choice. Ask in the lower district. Some people rent by the night, some by the week, and some prefer services to tokens. Do not confuse a cheap room with a safe one.",
                "The doctor folds the registration slip and hands it to you without an address.",
                "You're in the register now. For tonight, that's where it stops. The rest is yours to find."
            ]
        },
        roommateOpinions: {
            positive: [
                "I know {name}. Kind, for the most part, and more patient than this place deserves. You could do considerably worse.",
                "{name} talks too much sometimes, not enough other times. But when something needs carrying or a promise needs keeping, you never have to ask twice.",
                "I have always found {name} helpful. The room is better kept than most because of that.",
                "{name} has a good heart and enough sense not to advertise it. I would not object to sharing a roof with them."
            ],
            professional: [
                "I mostly know {name} through work. On time, efficient, never runs out of steam. And not one for making excuses.",
                "{name} does what needs doing and usually pays what's owed. Around here, that's a recommendation in itself.",
                "We're not close, but I can rely on {name}. The repairs in that room weren't botched, either.",
                "{name} takes responsibility seriously. I can't vouch for the conversation, but the room should hold up."
            ],
            neutral: [
                "I barely know {name}. No serious complaints, and around here that says more than you'd think.",
                "{name} mostly minds their own business. I'm not promising pleasant company, just a lived-in room that's half repaired.",
                "I've treated {name} once or twice, no more. Never raised their voice, from what I saw.",
                "I have little opinion of {name}. In this case, consider that a cautiously favourable sign."
            ],
            wary: [
                "{name} distrusts everyone and doesn't explain much. Respect the space that's already taken and you might avoid trouble.",
                "I'd be careful with {name}. Nothing dangerous, I think, but trust comes slowly and grudges last.",
                "{name} keeps secrets as if they were food stores. Do not pry unless you enjoy locked doors and long silences.",
                "With {name}, you'll need patience. Set the rules on the first night, and keep your things tidy."
            ],
            negative: [
                "{name} and I do not get along. That does not make them a thief, but I would count my possessions before sleeping.",
                "I've argued with {name} enough times not to recommend anything at all. But the roof is sturdier than the one in the empty room.",
                "{name} has a foul temper, too much pride and a tongue that cuts for no reason. Still, the most urgent repairs are done. {name} saw to them.",
                "I wouldn't pick {name} for company. But the alternative is a wall that's falling down. Do the maths."
            ]
        },

});
