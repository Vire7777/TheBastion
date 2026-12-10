"use strict";

/*
 * SOUPIR: The Bastion — UpperDistrict
 * District module: career.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.UpperDistrict.professionalGrade = function () {
    const employment = String(setup.WorldState.employment() || "");
    const match = employment.match(/(\d+)$/);
    if (!match) return -1;
    if (!/^(?:warehouse|workshop|infirmary|communalRestaurant|centralCourier|mycelium|insectWorks)/.test(employment)) return -1;
    return Number(match[1]);
};
