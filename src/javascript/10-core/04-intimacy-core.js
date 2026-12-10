"use strict";

/*
 * Production intimacy encounter core.
 * This module owns the reusable state graph and resolution logic used by
 * runtime adult intimacy scenes. Debug tools may call it, but gameplay no
 * longer depends on setup.Debug.
 */
setup.IntimacyCore = setup.IntimacyCore || {};

setup.IntimacyCore.clampMeter = function (value) {
    return Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
};

setup.IntimacyCore.clampTension = function (value) {
    return Math.max(-100, Math.min(100, Math.round(Number(value) || 0)));
};

setup.IntimacyCore.profiles = function () {
    return Object.freeze({
        gentle: Object.freeze({ id: "gentle" }),
        rough: Object.freeze({ id: "rough" }),
        mixed: Object.freeze({ id: "mixed" })
    });
};

setup.IntimacyCore.pickProfile = function () {
    const ids = ["gentle", "rough", "mixed"];
    if (setup.RNG && typeof setup.RNG.volatileNext === "function") {
        return ids[Math.min(ids.length - 1, Math.floor(setup.RNG.volatileNext("intimacy-profile") * ids.length))];
    }
    setup.IntimacyCore._profileSerial = (Number(setup.IntimacyCore._profileSerial) || 0) + 1;
    return ids[(setup.IntimacyCore._profileSerial - 1) % ids.length];
};

setup.IntimacyCore.createState = function (forcedProfile) {
    const profileId = setup.IntimacyCore.profiles()[forcedProfile] ? forcedProfile : setup.IntimacyCore.pickProfile();
    return {
        profileId,
        tension: 0,
        pleasure: 12,
        arousal: 22,
        pain: 0,
        playerPleasure: 15,
        selfishness: 0,
        round: 0,
        stage: "opening",
        ended: false,
        ending: "",
        feedbackKey: "",
        dominantTriggered: false
    };
};

setup.IntimacyCore.choices = function (stage = "opening") {
    const graph = {
        opening: [
            { id: "kissSlow", label: "kissSlow", tone: "tender", pleasure: 8, arousal: 8, pain: 0, tension: 0, playerPleasure: 5, selfishness: -2, next: "close" },
            { id: "inviteLead", label: "inviteLead", tone: "listen", pleasure: 6, arousal: 7, pain: 0, tension: 0, playerPleasure: 4, selfishness: -3, next: "follow" },
            { id: "drawClose", label: "drawClose", tone: "balanced", pleasure: 9, arousal: 10, pain: 1, tension: 0, playerPleasure: 8, selfishness: 0, next: "lead" },
            { id: "selfFocus", label: "selfFocus", tone: "selfish", pleasure: 1, arousal: 3, pain: 1, tension: 0, playerPleasure: 22, selfishness: 14, next: "lead" }
        ],
        close: [
            { id: "caressChest", label: "caressChest", tone: "tender", pleasure: 12, arousal: 10, pain: 0, tension: 0, playerPleasure: 6, selfishness: -2, next: "rising" },
            { id: "holdClose", label: "holdClose", tone: "tender", pleasure: 10, arousal: 7, pain: -2, tension: 0, playerPleasure: 5, selfishness: -2, next: "rhythm" },
            { id: "rougher", label: "rougher", tone: "rough", pleasure: 10, arousal: 12, pain: 9, tension: 0, playerPleasure: 11, selfishness: 1, next: "intense" },
            { id: "giveControl", label: "giveControl", tone: "listen", pleasure: 8, arousal: 9, pain: -1, tension: 0, playerPleasure: 6, selfishness: -3, next: "follow" },
            { id: "selfFocus", label: "selfFocus", tone: "selfish", pleasure: 1, arousal: 2, pain: 1, tension: 0, playerPleasure: 24, selfishness: 15, next: "lead" }
        ],
        follow: [
            { id: "matchRhythm", label: "matchRhythm", tone: "balanced", pleasure: 12, arousal: 11, pain: 2, tension: 0, playerPleasure: 10, selfishness: 0, next: "rhythm" },
            { id: "yieldMore", label: "yieldMore", tone: "listen", pleasure: 10, arousal: 12, pain: 1, tension: 0, playerPleasure: 8, selfishness: -3, next: "rising" },
            { id: "takeLead", label: "takeLead", tone: "balanced", pleasure: 10, arousal: 11, pain: 3, tension: 0, playerPleasure: 12, selfishness: 1, next: "lead" },
            { id: "rougher", label: "rougher", tone: "rough", pleasure: 9, arousal: 13, pain: 10, tension: 0, playerPleasure: 12, selfishness: 1, next: "intense" },
            { id: "askSlower", label: "askSlower", tone: "listen", pleasure: 5, arousal: -2, pain: -8, tension: 0, playerPleasure: 2, selfishness: -3, next: "check" }
        ],
        lead: [
            { id: "guideBed", label: "guideBed", tone: "balanced", pleasure: 10, arousal: 11, pain: 2, tension: 0, playerPleasure: 11, selfishness: 0, next: "rhythm" },
            { id: "controlledLead", label: "controlledLead", tone: "balanced", pleasure: 13, arousal: 12, pain: 4, tension: 0, playerPleasure: 13, selfishness: 0, next: "rising" },
            { id: "stayTender", label: "stayTender", tone: "tender", pleasure: 11, arousal: 8, pain: -2, tension: 0, playerPleasure: 7, selfishness: -2, next: "close" },
            { id: "intensify", label: "intensify", tone: "rough", pleasure: 10, arousal: 14, pain: 12, tension: 0, playerPleasure: 15, selfishness: 2, next: "intense" },
            { id: "chaseClimax", label: "chaseClimax", tone: "selfish", pleasure: 0, arousal: 2, pain: 3, tension: 0, playerPleasure: 30, selfishness: 20, next: "rising" },
            { id: "pause", label: "pause", tone: "listen", pleasure: 3, arousal: -4, pain: -9, tension: 0, playerPleasure: 0, selfishness: -4, next: "check" }
        ],
        rhythm: [
            { id: "keepRhythm", label: "keepRhythm", tone: "balanced", pleasure: 15, arousal: 12, pain: 3, tension: 0, playerPleasure: 13, selfishness: 0, next: "rising" },
            { id: "drawItOut", label: "drawItOut", tone: "tender", pleasure: 10, arousal: 8, pain: -3, tension: 0, playerPleasure: 7, selfishness: -1, next: "close" },
            { id: "rougher", label: "rougher", tone: "rough", pleasure: 11, arousal: 15, pain: 11, tension: 0, playerPleasure: 15, selfishness: 1, next: "intense" },
            { id: "letHerSetPace", label: "letHerSetPace", tone: "listen", pleasure: 11, arousal: 10, pain: -1, tension: 0, playerPleasure: 8, selfishness: -3, next: "follow" },
            { id: "chaseClimax", label: "chaseClimax", tone: "selfish", pleasure: 0, arousal: 1, pain: 3, tension: 0, playerPleasure: 31, selfishness: 21, next: "rising" }
        ],
        rising: [
            { id: "stayWithIt", label: "stayWithIt", tone: "balanced", pleasure: 16, arousal: 10, pain: 3, tension: 0, playerPleasure: 14, selfishness: 0, next: "rhythm" },
            { id: "playfulTease", label: "playfulTease", tone: "tender", pleasure: 12, arousal: 9, pain: -2, tension: 0, playerPleasure: 7, selfishness: -1, next: "close" },
            { id: "pushIntensity", label: "pushIntensity", tone: "rough", pleasure: 12, arousal: 15, pain: 13, tension: 0, playerPleasure: 16, selfishness: 2, next: "intense" },
            { id: "letHerAccelerate", label: "letHerAccelerate", tone: "listen", pleasure: 13, arousal: 13, pain: 1, tension: 0, playerPleasure: 10, selfishness: -2, next: "follow" },
            { id: "chaseClimax", label: "chaseClimax", tone: "selfish", pleasure: 0, arousal: 1, pain: 3, tension: 0, playerPleasure: 32, selfishness: 22, next: "rising" },
            { id: "breakContact", label: "breakContact", tone: "listen", pleasure: 2, arousal: -6, pain: -10, tension: 0, playerPleasure: -2, selfishness: -4, next: "check" }
        ],
        intense: [
            { id: "holdIntensity", label: "holdIntensity", tone: "rough", pleasure: 13, arousal: 14, pain: 12, tension: 0, playerPleasure: 15, selfishness: 1, next: "rising" },
            { id: "pushFurther", label: "pushFurther", tone: "rough", pleasure: 10, arousal: 15, pain: 20, tension: 0, playerPleasure: 18, selfishness: 4, next: "edge" },
            { id: "easeOff", label: "easeOff", tone: "listen", pleasure: 5, arousal: -3, pain: -14, tension: 0, playerPleasure: 2, selfishness: -4, next: "check" },
            { id: "handBackControl", label: "handBackControl", tone: "listen", pleasure: 9, arousal: 8, pain: -6, tension: 0, playerPleasure: 7, selfishness: -3, next: "follow" },
            { id: "chaseClimax", label: "chaseClimax", tone: "selfish", pleasure: -1, arousal: 1, pain: 5, tension: 0, playerPleasure: 33, selfishness: 24, next: "edge" },
            { id: "stopNow", label: "stopNow", tone: "listen", pleasure: 0, arousal: -12, pain: -12, tension: 0, playerPleasure: 0, selfishness: -5, end: "stop" }
        ],
        edge: [
            { id: "continueEdge", label: "continueEdge", tone: "balanced", pleasure: 16, arousal: 9, pain: 6, tension: 0, playerPleasure: 15, selfishness: 0, next: "rising" },
            { id: "pushEdge", label: "pushEdge", tone: "rough", pleasure: 11, arousal: 14, pain: 18, tension: 0, playerPleasure: 18, selfishness: 3, next: "intense" },
            { id: "slowEdge", label: "slowEdge", tone: "listen", pleasure: 6, arousal: -4, pain: -16, tension: 0, playerPleasure: 2, selfishness: -4, next: "check" },
            { id: "yieldEdge", label: "yieldEdge", tone: "listen", pleasure: 10, arousal: 9, pain: -5, tension: 0, playerPleasure: 7, selfishness: -3, next: "follow" },
            { id: "stopEdge", label: "stopNow", tone: "listen", pleasure: 0, arousal: -12, pain: -12, tension: 0, playerPleasure: 0, selfishness: -5, end: "stop" }
        ],
        check: [
            { id: "reassure", label: "reassure", tone: "tender", pleasure: 6, arousal: 2, pain: -10, tension: 0, playerPleasure: 1, selfishness: -5, next: "close" },
            { id: "askHerChoice", label: "askHerChoice", tone: "listen", pleasure: 5, arousal: 4, pain: -8, tension: 0, playerPleasure: 1, selfishness: -5, next: "follow" },
            { id: "resumeGently", label: "resumeGently", tone: "tender", pleasure: 9, arousal: 7, pain: -5, tension: 0, playerPleasure: 5, selfishness: -3, next: "rhythm" },
            { id: "takeLeadAgain", label: "takeLeadAgain", tone: "balanced", pleasure: 8, arousal: 8, pain: 2, tension: 0, playerPleasure: 8, selfishness: 0, next: "lead" },
            { id: "endHere", label: "endHere", tone: "listen", pleasure: 0, arousal: -10, pain: -8, tension: 0, playerPleasure: 0, selfishness: -5, end: "stop" }
        ],
        lysaDominant: [
            { id: "followDominant", label: "followDominant", tone: "listen", pleasure: 14, arousal: 14, pain: 4, tension: 8, playerPleasure: 12, selfishness: -2, next: "follow" },
            { id: "matchDominant", label: "matchDominant", tone: "rough", pleasure: 15, arousal: 15, pain: 10, tension: 8, playerPleasure: 15, selfishness: 0, next: "intense" },
            { id: "askSlower", label: "askSlower", tone: "listen", pleasure: 5, arousal: -3, pain: -10, tension: 12, playerPleasure: 2, selfishness: -3, next: "check" },
            { id: "setLimit", label: "setLimit", tone: "listen", pleasure: 2, arousal: -5, pain: -12, tension: 18, playerPleasure: 0, selfishness: -4, next: "check" },
            { id: "stopNow", label: "stopNow", tone: "listen", pleasure: 0, arousal: -14, pain: -12, tension: 20, playerPleasure: 0, selfishness: -5, end: "stop" }
        ]
    };
    return graph[stage] || graph.opening;
};

/* Shared tone prioritisation for both adult encounter implementations. */
setup.IntimacyCore.filteredActions = function (state) {
    const all = setup.IntimacyCore.choices(state.stage);
    const preferred = state.profileId === "rough"
        ? ["rough", "listen", "balanced", "tender", "selfish"]
        : state.profileId === "gentle"
            ? ["tender", "listen", "balanced", "rough", "selfish"]
            : ["balanced", "listen", "tender", "rough", "selfish"];
    const selected = [];
    preferred.forEach(tone => {
        const choice = all.find(entry => entry.tone === tone && !selected.some(existing => existing.id === entry.id));
        if (choice) selected.push(choice);
    });
    selected.push({ id: "runtimeStop", label: "stop", tone: "listen", runtimeStop: true });
    return selected;
};

setup.IntimacyCore.moveTensionTowardCalm = function (value, amount) {
    const current = setup.IntimacyCore.clampTension(value);
    const delta = Math.max(0, Number(amount) || 0);
    if (current > 0) return Math.max(0, current - delta);
    if (current < 0) return Math.min(0, current + delta);
    return 0;
};

setup.IntimacyCore.feedbackFor = function (state, choice) {
    if (choice.tone === "selfish") return "selfish";
    if (choice.tone === "listen") return "listening";
    if (state.profileId === "gentle" && choice.tone === "tender") return "gentleEnjoys";
    if (state.profileId === "gentle" && choice.tone === "rough") return "gentleRejectsRough";
    if (state.profileId === "rough" && choice.tone === "rough") return "roughEnjoys";
    if (state.profileId === "rough" && choice.tone === "tender") return "roughFrustratedTender";
    if (state.profileId === "mixed") return "mixedEnjoys";
    return "balanced";
};

setup.IntimacyCore.applyChoice = function (state, choiceId) {
    if (!state || state.ended) return state;
    const choice = setup.IntimacyCore.choices(state.stage).find(item => item.id === choiceId);
    if (!choice) return state;

    let pleasure = Number(choice.pleasure) || 0;
    let arousal = Number(choice.arousal) || 0;
    let pain = Number(choice.pain) || 0;
    let tensionDelta = Number(choice.tension) || 0;
    let playerPleasure = Number(choice.playerPleasure) || 0;
    let selfishness = Number(choice.selfishness) || 0;

    if (choice.tone === "listen") {
        state.tension = setup.IntimacyCore.moveTensionTowardCalm(state.tension, 14);
        pain -= 3;
        selfishness -= 2;
    } else if (state.profileId === "gentle") {
        if (choice.tone === "tender") {
            pleasure += 8;
            arousal += 5;
            state.tension = setup.IntimacyCore.moveTensionTowardCalm(state.tension, 10);
        } else if (choice.tone === "rough") {
            pleasure -= 6;
            arousal -= 4;
            pain += 9;
            tensionDelta += 18;
        } else if (choice.tone === "selfish") {
            pleasure -= 7;
            arousal -= 4;
            tensionDelta += 14;
            selfishness += 8;
        } else {
            pleasure += 3;
        }
    } else if (state.profileId === "rough") {
        if (choice.tone === "rough") {
            pleasure += 9;
            arousal += 8;
            state.tension = setup.IntimacyCore.moveTensionTowardCalm(state.tension, 16);
        } else if (choice.tone === "tender") {
            pleasure -= 3;
            arousal -= 5;
            tensionDelta -= 17;
        } else if (choice.tone === "selfish") {
            pleasure -= 5;
            arousal -= 2;
            tensionDelta -= 13;
            selfishness += 8;
        } else {
            pleasure += 4;
        }
    } else {
        if (choice.tone === "balanced" || choice.tone === "listen") {
            pleasure += 6;
            arousal += 5;
            state.tension = setup.IntimacyCore.moveTensionTowardCalm(state.tension, 8);
        } else if (choice.tone === "tender" || choice.tone === "rough") {
            pleasure += 3;
            arousal += 3;
        } else if (choice.tone === "selfish") {
            pleasure -= 6;
            tensionDelta += state.tension <= 0 ? -8 : 8;
            selfishness += 8;
        }
    }

    /* Prior professional sex-work experience does not grant XP or force a
       positive outcome, but it makes attentive adult intimacy more efficient.
       The bonus is deliberately about the partner's pleasure, not the player's. */
    const playerOccupation = setup.CharacterCreation && typeof setup.CharacterCreation.ensureCharacter === "function"
        ? setup.CharacterCreation.ensureCharacter().occupation
        : "";
    if (playerOccupation === "escort" && choice.tone !== "selfish") {
        pleasure = Math.round(pleasure * 1.35) + 2;
        if (choice.tone === "listen" || choice.tone === "tender") {
            state.tension = setup.IntimacyCore.moveTensionTowardCalm(state.tension, 4);
        }
    }

    state.pleasure = setup.IntimacyCore.clampMeter(state.pleasure + pleasure);
    state.arousal = setup.IntimacyCore.clampMeter(state.arousal + arousal);
    state.pain = setup.IntimacyCore.clampMeter(state.pain + pain);
    state.playerPleasure = setup.IntimacyCore.clampMeter(state.playerPleasure + playerPleasure);
    state.tension = setup.IntimacyCore.clampTension(state.tension + tensionDelta);
    state.selfishness = Math.max(0, Math.min(100, state.selfishness + selfishness));
    state.round += 1;
    state.feedbackKey = setup.IntimacyCore.feedbackFor(state, choice);

    if (state.pleasure >= 100 && state.playerPleasure >= 100) {
        state.ended = true;
        state.ending = "sharedClimax";
    } else if (state.pleasure >= 100) {
        state.ended = true;
        state.ending = "lysaClimax";
    } else if (state.playerPleasure >= 100) {
        state.ended = true;
        state.ending = state.selfishness >= 30 || state.pleasure < 55 ? "selfishClimax" : "playerClimax";
    } else if (state.pain >= 100) {
        state.ended = true;
        state.ending = "painCollapse";
    } else if (state.tension >= 100) {
        state.ended = true;
        state.ending = "lysaStops";
    } else if (state.tension <= -70 && state.profileId === "rough" && !state.dominantTriggered) {
        state.dominantTriggered = true;
        state.tension = -65;
        state.stage = "lysaDominant";
        state.feedbackKey = "dominantTakeover";
    } else if (state.tension <= -100) {
        state.ended = true;
        state.ending = "lysaEndsAngry";
    } else if (choice.end) {
        state.ended = true;
        state.ending = choice.end;
    } else {
        state.stage = choice.next || "opening";
    }
    return state;
};

