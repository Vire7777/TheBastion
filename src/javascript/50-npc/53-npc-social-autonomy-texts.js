"use strict";

/* Original, language-specific accounts and publicly repeated rumours. */
setup.translations = setup.translations || {};
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
    "npc.autonomy.ask": "Ask what happened between them and another resident",
    "npc.autonomy.unavailable": "A shrug, and the eyes drift elsewhere. Either the matter's closed for good, or you won't get anything more out of it.",
    "npc.autonomy.rumour.loan": "{actor} reportedly lent {target} {amount} tokens. Lent, people at the counter insist, not given.",
    "npc.autonomy.rumour.aid": "Apparently {actor} gave {amount} tokens to {target}. Asked for nothing. That last detail is the part people want repeated.",
    "npc.autonomy.rumour.refusal": "{target} reportedly asked {actor} for help and got nothing. Why? Everyone has a theory, and nobody was there.",
    "npc.autonomy.rumour.quarrel": "{actor} and {target} reportedly had a quarrel. Hard to say about what: the words get lost faster than the story.",
    "npc.autonomy.rumour.reconcile": "They say {actor} and {target} are talking again. Whether anything's forgiven, the people telling it just shrug.",
    "npc.autonomy.rumour.repayment": "{actor} reportedly repaid {amount} tokens to {target}. At least the amount seems clear in this story.",
    "npc.autonomy.account.loan.actor": "\"I lent {amount} tokens to {target}. I'd like to be rich enough to say I don't care about them. I do.\"",
    "npc.autonomy.account.loan.target": "\"I borrowed {amount} tokens from {actor}. You breathe easier at first. Then you remember borrowing isn't earning.\"",
    "npc.autonomy.account.aid.actor": "\"I gave {amount} tokens to {target}. Gave, yes. Do you want me to find a very complicated reason?\"",
    "npc.autonomy.account.aid.target": "\"{actor} gave me {amount} tokens. I kept waiting for the bill, you know? Nothing was asked. Nothing. Still gnaws at me.\"",
    "npc.autonomy.account.refusal.actor": "\"I said no to {target}. I had my reasons, I can give you them. But I know what a no feels like when you've come asking for help. I've had a few.\"",
    "npc.autonomy.account.refusal.target": "\"I asked {actor} for help. No. Quick story, isn't it? Felt longer at the time.\"",
    "npc.autonomy.account.quarrel.actor": "\"It got heated fast with {target}. I ended up answering the tone rather than the words. Think we both did.\"",
    "npc.autonomy.account.quarrel.target": "\"{actor} and I had a row. I could tell you a version where I was perfectly reasonable. It would have gaps.\"",
    "npc.autonomy.account.reconcile.actor": "\"I spoke to {target} again. Didn't suddenly become easy. We just stopped pretending the other one didn't exist.\"",
    "npc.autonomy.account.reconcile.target": "\"{actor} came to talk. I'd prepared a whole speech in my head. Said much less of it.\"",
    "npc.autonomy.account.repayment.actor": "\"I paid {target} back {amount} tokens. That's that much less owed. It's what I tell myself when I look in my purse.\"",
    "npc.autonomy.account.repayment.target": "\"{actor} repaid me {amount} tokens. I'd said I'd wait. Didn't stop me counting them.\""
});

Object.assign(setup.translations.en, {
    "npc.autonomy.rumour.solidarity": "{actor} reportedly backed {target}. Someone mentions an old favour going back to day {reasonDay}. To know for sure, you'd have to ask them.",
    "npc.autonomy.account.solidarity.actor": "\"I backed {target}. On day {reasonDay}, someone did the same for me. Couldn't call it normal when I'm the one getting help and complicated when it's my turn.\"",
    "npc.autonomy.account.solidarity.target": "\"{actor} stood up for me. Thought I knew what I'd say if someone did that. Turned out I had to look for the words.\""
});
