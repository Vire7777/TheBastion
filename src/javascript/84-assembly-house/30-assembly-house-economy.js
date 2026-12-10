"use strict";

/*
 * SOUPIR: The Bastion — AssemblyHouse
 * District module: economy.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.AssemblyHouse.donate = function (id) {
    const state = setup.AssemblyHouse.ensure();
    if (!setup.AssemblyHouse.publicOpen() || (setup.AssemblyHouse.serviceOpen() && id !== setup.AssemblyHouse.currentAssembly()) || (Number(setup.Economy.tokens()) || 0) < 2) return false;
    setup.Economy.changeTokens(-(2));
    state.public.donations[id] = (Number(state.public.donations[id]) || 0) + 2;
    setup.AssemblyHouse.changeFamiliarity(id, 2);
    setup.Reputation.district.change(12, 2);
    setup.AssemblyHouse.setResult("assembly.result.donate", { assembly: setup.t(`assembly.${id}.name`) }, "good");
    setup.AssemblyHouse.refresh();
    return true;
};
