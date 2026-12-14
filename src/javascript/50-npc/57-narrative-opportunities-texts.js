"use strict";
/* Four authored voices for known accusations and their fallible aftermath.
 * Alleged abuse of adults only; none of these labels asserts hidden truth. */
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
    "npc.opportunity.title": "An affair among the residents",
    "npc.opportunity.activeCases": "Matters you can still act upon",
    "npc.opportunity.notebookItem": "Day {day} — {target} ({source})",
    "npc.opportunity.status": "Day {day} · What you have: {source}",
    "npc.opportunity.rumour": "A rumour, nothing more",
    "npc.opportunity.testimony": "An involved resident's account",
    "npc.opportunity.verifiedEvidence": "An account checked against tangible traces",
    "npc.opportunity.uncertainEvidence": "An inconclusive search",
    "npc.opportunity.closed": "The matter has moved on. You cannot undo it from this room.",
    "npc.opportunity.noWitness": "You can accuse someone now. But first you might try speaking to the people named.",
    "npc.opportunity.unavailable": "That possibility is no longer available, or you never learned enough.",
    "npc.opportunity.poor": "Your purse cannot bear this. The insects' mash is already getting thinner.",
    "npc.opportunity.action.question": "Ask for their account of what happened",
    "npc.opportunity.action.inspect": "Compare the wage register with the shifts (45 minutes)",
    "npc.opportunity.action.help": "Cover the immediate shortage from your own purse (15 minutes)",
    "npc.opportunity.action.confront": "Confront the superior (30 minutes)",
    "npc.opportunity.action.bargain": "Use the debt for your own gain (30 minutes)",
    "npc.opportunity.action.silence": "Demand tokens to keep quiet about the withheld wages (30 minutes)",
    "npc.opportunity.action.report": "Make a formal accusation (45 minutes)",
    "npc.opportunity.statement.supports": "{name} keeps glancing at the doorway. 'Yes. Something was taken from me. I was there.' The voice shakes. Fear or a lie: from where you stand, there's no telling.",
    "npc.opportunity.statement.denies": "{name} shakes their head. 'You heard wrong. Don't put that on me.' A denial is not proof either.",
    "npc.opportunity.statement.evasive": "{name} stares at the grey paste on the table. 'I have nothing to tell you.' The Hum fills the silence.",
    "npc.opportunity.result.inconclusive": "The figures are smudged and two entries have been overwritten. You cannot say what happened.",
    "npc.opportunity.result.supports": "The recorded shift and the tokens paid do not tally. You now have something more substantial than a voice in a corridor.",
    "npc.opportunity.result.contradicts": "The entries contradict the allegation. Someone may be mistaken, or using the rumour as a weapon.",
    "npc.opportunity.result.help": "You hand over {amount} tokens. The pressure does not vanish, but tonight there may be food.",
    "npc.opportunity.result.silence": "You take {amount} tokens to keep quiet about the wages. The worker is still exposed. The supervisor now knows your price.",
    "npc.opportunity.result.bargain": "You obtain {amount} tokens in exchange for silence. Two residents have watched you choose a side.",
    "npc.opportunity.result.confronted": "For now the pressure lifts. The superior has not forgotten your face.",
    "npc.opportunity.result.threatened": "Your visit does not solve anything. Someone mutters that newcomers should mind their own work.",
    "npc.opportunity.result.upheld": "The complaint is upheld. Whatever can be returned comes out of the superior's purse. Across the room, the superior stares at your face as if learning it by heart.",
    "npc.opportunity.result.wronglyUpheld": "The accusation sticks. Some call it justice; others say an innocent was chosen because the Council needed a culprit.",
    "npc.opportunity.result.dismissed": "They put your complaint aside. The man behind the desk does not even look up.",
    "npc.opportunity.ending.confronted": "They say {actor} has stopped pressing {target}, at least for now.",
    "npc.opportunity.ending.upheld": "The word is that a complaint against {actor} concerning {target} was accepted.",
    "npc.opportunity.ending.wronglyUpheld": "Word is {actor} was sanctioned after a complaint about {target}. Not everyone believes it.",
    "npc.opportunity.ending.dismissed": "They say the Council sent away a complaint involving {actor} and {target}.",
    "npc.opportunity.ending.resistPressure": "They say {target} stood against {actor}'s demands. The shift bell still rang.",
    "npc.opportunity.ending.reportPressure": "Word is that {target} spoke publicly about pressure from {actor}.",
    "npc.opportunity.ending.submitPressure": "It seems {target} yielded to {actor}. Nobody says what it cost."
});

/* v232 — contextual leads, independent answers and old favours. */
Object.assign(setup.translations.en, {
    "npc.opportunity.trace": "People talked about it near {location}. The ones involved may be elsewhere by now.",
    "npc.opportunity.tryAgain": "Someone has refused to talk. You may ask another involved resident, or return another day.",
    "npc.opportunity.action.questionAbout": "Ask about the incident involving {name}",
    "npc.opportunity.action.redeem": "Pay part of their real debt (15 minutes)",
    "npc.opportunity.action.mediate": "Try to reconcile the two residents (30 minutes)",
    "npc.opportunity.action.remember": "Ask about the help you offered earlier",
    "npc.opportunity.result.redeemed": "You pay {amount} tokens towards the debt. The creditor counts the tokens again, crosses out a figure and writes a smaller one. Nobody thanks you.",
    "npc.opportunity.result.mediated": "They speak again, cautiously. The quarrel has not been forgotten, but each is less ready to strike.",
    "npc.opportunity.result.mediationFailed": "They listen just long enough to say no. On the way out, each takes care not to pass near the other.",
    "npc.opportunity.memory.help": "“That day, you left {amount} tokens in my hand. I did not understand why.” A long pause. “I managed another week.”",
    "npc.opportunity.memory.wary": "“That day. {amount} tokens.” The resident remembers the sum exactly. “Are you here to collect something now?”"
});

/* v232 — contextual leads, independent answers and old favours. */

/* v232 — contextual leads, independent answers and old favours. */

/* v232 — contextual leads, independent answers and old favours. */

Object.assign(setup.translations.en, {
    "npc.opportunity.statement.loan.supports": "{name} counts invisible tokens on the table. “Yes, {other} and I made an agreement. I cannot say what it will cost us.”",
    "npc.opportunity.statement.quarrel.supports": "{name} grips the table. “We shouted at each other, {other} and I. There were witnesses, not judges.”",
    "npc.opportunity.statement.bedThreat.supports": "{name} lowers their voice. “{other} can take back the bunk. I have nowhere agreed to sleep after that.”",
    "npc.opportunity.statement.secretThreat.supports": "{name} watches the door. “{other} knows something about me. And uses it. Don't ask me what.”"
});

/* Context-sensitive gratitude and local interpretations. */
Object.assign(setup.translations.en = setup.translations.en || {}, {
  "npc.opportunity.result.debtCleared": "You pay {amount} tokens and clear the entire debt. The creditor has been paid; the hold over the debtor is gone. Whether anyone thanks you is another matter.",
  "npc.opportunity.action.redeem": "Pay as much of the real debt as you can (15 minutes)",
  "npc.lived.redeem.target.turning": "“I thought that debt would keep growing until I had nothing left. You settled it. I can breathe again, and I have not forgotten.”",
  "npc.lived.redeem.target.turning.alt1": "“I remember that day. You cleared what I owed. You cannot imagine what it meant to wake up without that weight.”",
  "npc.lived.redeem.target.turning.alt2": "“That debt was going to crush me. You took it away. I cannot promise to repay you, but I remember.”",
  "npc.lived.redeem.target.material": "“You helped pay my debt. It did not fix everything, but I was able to breathe for a while.”",
  "npc.lived.redeem.target.material.alt1": "“Those {amount} tokens toward my debt mattered. There is still work to do, but thank you.”",
  "npc.lived.help.target.turning": "“I had nothing that night. Those {amount} tokens kept me going. I still think about it.”",
  "npc.lived.help.target.turning.alt1": "“You probably thought it was a small gift. For me it came at the only moment I couldn't get through alone.”",
  "npc.lived.help.target.material": "“When I was short of food, you helped me. I remember.”",
  "npc.lived.help.target.material.alt1": "“Thank you for that money. It arrived at a difficult time.”",
  "npc.lived.gossip.help.friendly": "“I heard you helped {name}. They're close to me. Maybe I was wrong about you.”",
  "npc.lived.gossip.help.friendly.alt1": "“{name} told me what you did. I wasn't there, but I'm glad someone helped.”",
  "npc.lived.gossip.help.hostile": "“Why did you help {name}? You have no idea what that person has done.”",
  "npc.lived.gossip.help.hostile.alt1": "“Someone said you helped {name}. I wouldn't have bothered. That's your business, I suppose.”",
  "npc.lived.gossip.help.reserved": "“I heard you helped {name}. It's the sort of story people repeat. I don't know you well enough to judge.”",
  "npc.lived.gossip.help.reserved.alt1": "“{name} mentioned a favour you did. I only heard their version.”",
  "npc.lived.gossip.redeem.friendly": "“{name} told me you settled their debt. I never expected anyone to do that for them.”",
  "npc.lived.gossip.redeem.friendly.alt1": "“I know {name}. They said you got them out of a bad debt. That changes what they can do next.”",
  "npc.lived.gossip.redeem.hostile": "“They say you paid {name}'s debt. You know exactly who you put back on their feet?”",
  "npc.lived.gossip.redeem.hostile.alt1": "“You rescued {name} from a debt? You'll regret that kindness.”",
  "npc.lived.gossip.redeem.reserved": "“I heard you paid what {name} owed. I wasn't there, so I won't pretend I know the whole story.”",
  "npc.lived.gossip.redeem.reserved.alt1": "“They say {name} no longer owes that money, thanks to you. That's what I heard.”"
});

/* Context-sensitive gratitude and local interpretations. */

/* Context-sensitive gratitude and local interpretations. */

/* Context-sensitive gratitude and local interpretations. */
