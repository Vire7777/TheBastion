"use strict";
/* v0.2.086: player Lucky trait: bounded house-edge assistance, not a money
 * generator. Never applies to NPCs, work checks, or non-gambling rolls.
 * All calculations reflect the actual integer stake and actual house policy.
 * Hidden pit rigging is NOT disclosed by the player interface.
 */
setup.GamingLuck = setup.GamingLuck || {};
(function (L) {
    L.hasTrait = function () {
        return Boolean(setup.TraitEffects && setup.TraitEffects.activeDefinitions()
            .some(entry => entry.id === "lucky"));
    };
    L.policy = function (venue) {
        if (venue === "pit") {
            return setup.UnderworldPitManagement && setup.UnderworldPitManagement.state
                ? setup.UnderworldPitManagement.state().policy : "balanced";
        }
        return setup.GamingManagement && setup.GamingManagement.state
            ? setup.GamingManagement.state().policy : "balanced";
    };
    L.targetEdge = function (venue) {
        const policy = L.policy(venue);
        if (policy === "cautious" || policy === "discreet") return 0.02;
        if (policy === "aggressive" || policy === "spectacle") return 0.10;
        return 0.05;
    };
    L.expectedNet = function (odds, bet, payoff) {
        const amount = Number(bet);
        if (!odds || !(amount > 0)) return NaN;
        const jp = Math.floor(Number(odds.jackpot) || 0);
        const win = Math.floor(Number(odds.win) || 0);
        const push = Math.floor(Number(odds.push) || 0);
        const loss = 100 - jp - win - push;
        return (jp * payoff("jackpot", amount) + win * payoff("win", amount)
            + push * payoff("push", amount) + loss * payoff("loss", amount)) / 100 - amount;
    };
    // Search bounded integer probability shifts from losses to ordinary wins or
    // rare jackpots. Never worsen the baseline or cross the chosen negative edge.
    L.adjustOdds = function (base, stake, payoff, venue) {
        if (!L.hasTrait() || !base || !(Number(stake) > 0)) return base;
        const amount = Number(stake);
        const original = { jackpot: Math.floor(base.jackpot), win: Math.floor(base.win), push: Math.floor(base.push) };
        const loss = 100 - original.jackpot - original.win - original.push;
        if (loss <= 0) return base;
        const startingNet = L.expectedNet(original, amount, payoff);
        const limit = -L.targetEdge(venue) * amount;
        if (!Number.isFinite(startingNet) || startingNet >= limit - 1e-9) return base;
        let best = original, bestNet = startingNet, bestJac = 0, bestExtra = 0;
        for (let moreJackpot = 0; moreJackpot <= Math.min(loss, 6); moreJackpot++) {
            for (let moreWin = 0; moreWin <= loss - moreJackpot; moreWin++) {
                const candidate = { jackpot: original.jackpot + moreJackpot,
                    win: original.win + moreWin, push: original.push };
                const net = L.expectedNet(candidate, amount, payoff);
                if (net > limit + 1e-9 || net < startingNet - 1e-9) continue;
                if (net > bestNet + 1e-9 || (Math.abs(net - bestNet) < 1e-9
                    && (moreJackpot < bestJac || (moreJackpot === bestJac
                        && moreJackpot + moreWin < bestExtra)))) {
                    best = candidate; bestNet = net;
                    bestJac = moreJackpot; bestExtra = moreJackpot + moreWin;
                }
            }
        }
        return best;
    };
    // Exact d12-v-d12 probability, including difficulty, secret match fixing,
    // and a fair tie coin. It is only used internally; exposing it would leak
    // hidden rigging even before the player investigates the fight.
    L.pitChance = function (bout, side, difficultyLuck) {
        if (!bout || !["left", "right"].includes(side)) return 0;
        let successes = 0;
        const leftBase = Number(bout.left.rating) + (bout.riggedSide === "left" ? 7 : 0) + (side === "left" ? difficultyLuck : 0);
        const rightBase = Number(bout.right.rating) + (bout.riggedSide === "right" ? 7 : 0) + (side === "right" ? difficultyLuck : 0);
        for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) {
            const delta = leftBase + a - rightBase - b;
            if (delta === 0) successes += 0.5;
            else if ((delta > 0 && side === "left") || (delta < 0 && side === "right")) successes += 1;
        }
        return successes / 144;
    };
    L.pitPublicChance = function (bout, side, difficultyLuck) {
        if (!bout || !["left","right"].includes(side)) return 0;
        // Fixed 24% tampering rate, split evenly. No knowledge of the real
        // secret rigging is taken into account when evaluating the market.
        const publicBout={left:bout.left,right:bout.right,riggedSide:null};
        const neutral=L.pitChance(publicBout,side,difficultyLuck);
        publicBout.riggedSide="left";
        const left=L.pitChance(publicBout,side,difficultyLuck);
        publicBout.riggedSide="right";
        const right=L.pitChance(publicBout,side,difficultyLuck);
        return .76*neutral+.12*left+.12*right;
    };
    L.pitRescueChance = function (bout, side, stake, difficultyLuck) {
        if (!L.hasTrait() || !bout || !["left", "right"].includes(side)) return 0;
        const amount = Number(stake);
        if (!(amount > 0)) return 0;
        const odds = side === "left" ? Number(bout.leftOdds) : Number(bout.rightOdds);
        const payout = Math.max(amount, Math.floor(amount * odds));
        const natural = L.pitChance(bout, side, difficultyLuck);
        if (payout <= 0 || natural >= 1) return 0;
        const targetWinChance = amount * (1 - L.targetEdge("pit")) / payout;
        // An actual fixed bout can be better than its public quote. The
        // lucky reroll must be bounded by BOTH that outcome and the public
        // market average; otherwise hiding the fixing creates free EV.
        const publicNatural=L.pitPublicChance(bout,side,difficultyLuck);
        const publicRescue=publicNatural<1
            ?(targetWinChance-publicNatural)/(1-publicNatural):0;
        const conditionalRescue=(targetWinChance-natural)/(1-natural);
        if(!(publicRescue>0)||!(conditionalRescue>0))return 0;
        return Math.max(0,Math.min(.35,publicRescue,conditionalRescue));
    };
})(setup.GamingLuck);
