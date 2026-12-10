"use strict";

/*
 * SOUPIR: The Bastion — EntranceBarracks
 * District module: data.
 * Generated during the v0.0.94 district architecture standardization.
 */

setup.EntranceBarracks = setup.EntranceBarracks || {};

setup.EntranceBarracks.VERSION = 4;

setup.EntranceBarracks.LOCATION_ID = 1;

setup.EntranceBarracks.WORK_OPEN_MINUTE = 5 * 60;
setup.EntranceBarracks.WORK_CLOSE_MINUTE = 19 * 60;

setup.EntranceBarracks.DESCRIPTION_COUNT = 8;

setup.EntranceBarracks.RECRUITMENT_QUESTION_COUNT = 5;
setup.EntranceBarracks.RECRUITMENT_PASS_COUNT = 3;

setup.EntranceBarracks.RECRUITMENT_QUESTIONS = Object.freeze({
    burnersGate: Object.freeze({ answers: ["unknown", "panic", "defend"], best: "defend" }),
    closingGate: Object.freeze({ answers: ["reopen", "help", "close", "defer"], best: "close" }),
    crocheuseTrace: Object.freeze({ answers: ["alarm", "sendTwo", "wait", "block"], best: "block" }),
    alertCrowd: Object.freeze({ answers: ["explain", "threaten", "direct", "watch"], best: "direct" }),
    contaminatedArrival: Object.freeze({ answers: ["admit", "chase", "isolate", "burn"], best: "isolate" }),
    abandonedPost: Object.freeze({ answers: ["help", "cover", "stay", "ignore"], best: "stay" }),
    nightKnock: Object.freeze({ answers: ["open", "password", "verify", "ignore"], best: "verify" }),
    burnerExtra: Object.freeze({ answers: ["refuse", "give", "council", "delay"], best: "delay" }),
    dangerousOrder: Object.freeze({ answers: ["obey", "refuse", "signal", "defer"], best: "signal" }),
    woundedOutside: Object.freeze({ answers: ["rescue", "sendTwo", "abandon", "observe"], best: "observe" })
});

setup.EntranceBarracks.GRADES = [
    { id: "auxiliary", pay: 5, ration: 1, minutes: 240, minShifts: 0, minStanding: -100, skills: ["combat", "endurance", "composure", "survival"], activity: { intensity: "moderate", heat: "normal" }, hazard: { baseRisk: 2, injuryTypes: ["bruise", "cut", "laceration"] } },
    { id: "gateGuard", pay: 9, ration: 1, minutes: 300, minShifts: 4, minStanding: 5, skills: ["combat", "endurance", "composure", "survival"], activity: { intensity: "moderate", heat: "normal" }, hazard: { baseRisk: 3, injuryTypes: ["bruise", "cut", "laceration"] } },
    { id: "patrolGuard", pay: 14, ration: 2, minutes: 330, minShifts: 10, minStanding: 15, skills: ["combat", "endurance", "composure", "survival"], activity: { intensity: "moderate", heat: "normal" }, hazard: { baseRisk: 6, injuryTypes: ["bruise", "cut", "laceration"] } },
    { id: "watchSergeant", pay: 20, ration: 2, minutes: 360, minShifts: 22, minStanding: 30, skills: ["combat", "endurance", "composure", "survival"], activity: { intensity: "light", heat: "normal" }, hazard: { baseRisk: 4, injuryTypes: ["bruise", "cut", "laceration"] } }
];

setup.EntranceBarracks.CASUAL_JOBS = {
    clearAshTrench: { minutes: 60, pay: 2, difficulty: 7, skills: ["fireHandling", "strength"], intensity: "heavy", heat: "normal" },
    carryBarricades: { minutes: 75, pay: 3, difficulty: 9, skills: ["strength", "endurance"], intensity: "heavy", heat: "warm" },
    mendStraps: { minutes: 75, pay: 3, difficulty: 10, skills: ["crafting", "scavenging", "agility"], intensity: "moderate", heat: "normal" },
    scrubBarracks: { minutes: 60, pay: 2, difficulty: 6, skills: ["endurance", "willpower"], intensity: "moderate", heat: "warm" }
};
