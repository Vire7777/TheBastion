"use strict";

/* Housing Copy — EN: home and ambient text. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.en = setup.Housing.copy.en || {};

Object.assign(setup.Housing.copy.en, {
        home: {
            shared: [
                "Your address leads to a narrow room reached through a stairway repaired with three kinds of wood. Someone has sealed the worst gaps, reinforced the roof with overlapping metal and marked a damp seam with charcoal where White Death must be checked each morning.",
                "The space is cramped but already inhabited: two sleeping places, shelves made from old crates and a stove whose chimney disappears through a patched section of wall. One half of the room clearly belongs to {name}; the other has been cleared for you."
            ],
            private: [
                "The address leads to a single room at the end of a damp passage. The door must be lifted before the latch agrees to close, exactly as the doctor warned.",
                "A cracked window lets in ash-laden air. The back wall is black with damp, several floorboards bend under your weight and the Hum reaches you here in irregular jolts. The only furniture is a narrow bed and an upturned crate. But nobody else has the key."
            ]
        },
        ambientOpenings: [
            "Behind the curtain, someone screams as an acid-burn dressing is peeled away. The doctor waits for the sound to stop before continuing.",
            "The Hum passes through the legs of the table in a low shudder. The charcoal rolls half a finger-width and settles.",
            "An orderly pushes past carrying a basin in which a severed red, yellow and black filament still twitches.",
            "Outside, porters shout for room as a cart of wet mycelium slabs is dragged toward the presses.",
            "The doctor pauses while a bell sounds once from the eastern wall. No second bell follows.",
            "A sweet medicinal smell leaks from a stoppered bottle and mingles with blood, damp canvas and boiled insects.",
            "Someone behind the next curtain insists that the Crocheuses followed them farther than they should have been able to.",
            "A bowl of untouched insect mash cools beside the files. A skin has already formed across its surface."
        ],
        ambientChoices: [
            "The doctor reminds you that the lower district receives water last and blame first.",
            "Whichever room you take, scrape any white growth before sleeping. If it feels warm, fetch a cleaner instead of touching it.",
            "The Hum carries badly through the lower walls. If the pitch changes, follow the neighbours who move fastest.",
            "Do not leave food uncovered. The insects are supposed to remain in their cages, but the cages do not always agree.",
            "A shared roof means a witness. A room of your own also means a door someone can get through without anyone seeing.",
            "A lock stops an honest neighbour from changing their mind. Against someone who’s hungry, it’s not worth much.",
            "If someone offers mycelium water as a welcome, ask why they are not drinking it themselves.",
            "Nobody in the lower district forgets a debt. Some simply wait longer before collecting it."
        ]
});
