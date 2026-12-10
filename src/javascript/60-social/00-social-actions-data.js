"use strict";

/*
 * SOUPIR: The Bastion
 * Persistent social actions, gifts, petty crime and NPC initiatives.
 *
 * Romantic actions are only available between adults. Fighting and sexual
 * scenes are deliberately left to future dedicated systems.
 */
/* Choices offered after a successful intimidation attempt. */

setup.SocialActions = setup.SocialActions || {};

setup.SocialActions.ITEMS = setup.Items.giftCatalog();

setup.SocialActions.CARRY_ITEMS = setup.Items.carryGiftIds();

setup.SocialActions.composeLines20 = function (openings, endings) {
    const lines = [];
    (openings || []).forEach(opening => {
        (endings || []).forEach(ending => {
            lines.push(`${opening} ${ending}`.trim());
        });
    });
    return lines.slice(0, 20);
};
