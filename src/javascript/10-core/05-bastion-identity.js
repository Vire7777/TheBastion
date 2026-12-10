"use strict";

/*
 * SOUPIR: The Bastion
 * Stable campaign identity for the settlement in which the game takes place.
 * Names are proper nouns shared by every language and are rolled once per game.
 */

setup.BastionIdentity = setup.BastionIdentity || {};

setup.BastionIdentity.NAMES = Object.freeze([
    "Cendre-Froide",
    "Fer-Creux",
    "Roche-Sèche",
    "Mur-de-Suie",
    "Porte-Grise",
    "Veille-Noire",
    "Fosse-Claire",
    "Tour-de-Sel",
    "Pierre-Scellée",
    "Lame-de-Cendre",
    "Rempart-Brisé",
    "Sillon-Rouge",
    "Haut-Fourneau",
    "Craie-Morte",
    "Cendreval",
    "Verre-Fendu",
    "Noir-Rempart",
    "Roche-des-Brumes",
    "Fer-Bas",
    "Pointe-de-Cendre"
]);

setup.BastionIdentity.isValidName = function (name) {
    return typeof name === "string" && setup.BastionIdentity.NAMES.includes(name);
};

setup.BastionIdentity.rollName = function () {
    if (setup.Utils && typeof setup.Utils.pick === "function") {
        return setup.Utils.pick(setup.BastionIdentity.NAMES) || setup.BastionIdentity.NAMES[0];
    }
    return setup.RNG.pick(setup.BastionIdentity.NAMES, "bastion-name");
};

setup.BastionIdentity.ensure = function () {
    const variables = setup.WorldState.record(); // state-record: ensure
    if (!setup.BastionIdentity.isValidName(variables.bastionName)) {
        variables.bastionName = setup.BastionIdentity.rollName();
    }
    variables.bastionIdentityVersion = 1;
    return variables.bastionName;
};

setup.BastionIdentity.name = function () {
    return setup.BastionIdentity.ensure();
};
