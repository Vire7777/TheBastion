"use strict";
/* v0.2.070 localized adult crime dilemmas, no sexual services. */
setup.translations=setup.translations||{};
setup.translations.en=setup.translations.en||{};
Object.assign(setup.translations.en,{
  "underworld.mission.levy": "Coerce a payment from a resident",
  "underworld.mission.protection": "Collect a “protection” fee from a trader",
  "underworld.mission.escortLevy": "Collect the organisation’s cut from an adult sex worker",
  "underworld.mission.hit": "Accept a contract targeting a named adult",
  "underworld070.meeting.more": "Other work from the organisation. The target and demanded amount are fixed when the job is accepted. You can walk away.",
  "underworld070.mission.details": "The boss wants {amount} tokens from {name}. 'I've been told that household can pay.' 'Told by whom?' someone near the door asks. The boss closes the notebook. You do not know what that person really has left. You can still refuse.",
  "underworld070.mission.hitDetails": "The boss writes {name} on a sheet. 'This is the person.' Someone by the door asks why. 'Do you know what questions cost in this room?' the boss replies, but leaves the sheet in front of you. You can still refuse or spare the target.",
  "underworld070.choice.cover": "Pay out of your own pocket to protect them",
  "underworld070.choice.press": "Pressure them and take what they have",
  "underworld070.choice.postpone": "Give them more time without telling the boss",
  "underworld070.choice.report": "Tell the boss they cannot pay",
  "underworld070.choice.kill": "Carry out the contract against this person",
  "underworld070.choice.spare": "Spare the target and warn them",
  "underworld070.unavailable": "This matter is no longer active, or this is not its target.",
  "underworld070.cannotCover": "You don’t have the {amount} tokens to pay in their place.",
  "underworld070.postponed": "{name} looks at you as though this were a trap. 'How long?' You have no date to offer. You give them some breathing room without telling the boss; the debt stays open.",
  "underworld070.coveredPromise": "You tell {name} you'll cover the {amount} tokens yourself. 'I didn't ask you to,' they reply. 'If you do that, what are they going to think?' You explain you're only paying on their behalf. 'That's what you say today.' They don't thank you. You haven't handed over any money yet; it will be taken from your own funds when you report to the boss.",
  "underworld070.reported": "You tell {name} you'll report that they cannot pay. 'And will you tell him I opened the door to you?' You promise nothing beyond the report. 'He'll send someone else, won't he?' they ask. You don't know. You leave without money; the boss will be told the amount was not paid.",
  "underworld070.resisted": "{name} stands their ground. 'You can come back with your friends. There still won't be any more tokens.' A neighbour calls from a doorway: 'We can hear you all the way down the street!' More shutters open. The organisation will collect nothing today.",
  "underworld070.pressed": "{name} searches a box and produces {amount} of the {demand} tokens demanded. A voice from the next room says, 'Not those.' The box shuts. You leave with the money; the boss expects a share.",
  "underworld070.empty": "{name} empties a box onto the table. Two buttons, a piece of string, not a token. 'Want to look under the bed too?' You leave with no money. Behind you, the door stays open a while.",
  "underworld070.spared": "You warn {name} about the contract and refuse to carry it out. 'What did I ever do to you?' they ask. You have no answer that could make the order acceptable. They are alive, and the boss will expect an explanation.",
  "underworld070.hitFailed": "{name} slips away at the last moment. 'I saw you!' a voice shouts while fleeing. The contract remains unfulfilled; your face may now circulate along with the account of the attack.",
  "underworld070.hitDone": "{name} lies on the ground. You wait for a breath, a movement, anything. Nothing comes. A door slams nearby; someone is carrying on with their day, unaware of what happened here. The contract is complete.",
  "underworld070.reportNoPay": "You tell the boss no payment was made. 'What did the person say?' You repeat their words. 'I'm not asking if they were polite. I'm asking what you brought back.' 'Nothing.' He writes down a zero, then sets aside the pen. 'Now I have to explain that zero myself.' As far as he's concerned, you didn't complete the job; his trust falls.",
  "underworld070.hitPaid": "The boss lines up {reward} tokens in front of you. You start counting them; he doesn't stop you. 'That's the agreed sum.' He folds the ledger shut over the contract page. You wait for another question, perhaps an explanation. 'You can go,' he says. You pocket the money. The contract has been paid for; the conversation goes no further."
});
Object.assign(setup.translations.en,{"underworld070.meeting.report": "Report back to the boss", "underworld070.meeting.reportReady": "Job finished: {mission}. Now you have to tell the boss. The response will depend on what you did, not on what you say."});
Object.assign(setup.translations.en,{"underworld070.choice.family": "Ask about the household’s hardship", "underworld070.family.household.0": "“We have started counting meals. It is nobody’s business, but I do not know how we will get through the week.”", "underworld070.family.household.1": "“What happened, I didn’t ask. I just watch the shelf getting emptier.”", "underworld070.family.victim.0": "“Money has gone missing. I do not want to discuss it in front of everyone.”", "underworld070.family.victim.1": "“Some tokens disappeared. I checked the door three times last night.”", "underworld070.family.missing.0": "“Someone has not come home. Nobody tells me why. I still keep a place by the fire.”", "underworld070.family.missing.1": "“Ever since someone’s been missing, everything’s gone wrong. What happened, I’d rather not imagine.”"});
