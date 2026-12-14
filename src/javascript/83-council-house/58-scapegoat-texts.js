"use strict";

/* SOUPIR I, chapters 7 and 13: blame is a currency, and justice is costly.
 * The following incidents and NPC dialogue are original game material. */
setup.Scapegoat.text = (key, values = {}) => setup.t(`scapegoat.${key}`, values);
setup.translations = setup.translations || {};
const S = {
    en: {
        "choice.defendSelf": "You demand the right to answer. The clerk lets you speak, then writes your name under suspects.",
        "choice.endorseSelf": "You give yourself up to the guards. They record your surrender as a confession, though you admitted nothing.",
        "targetSelf": "Your name is on the board, underlined twice.",
        "defendSelf": "Challenge the charge against you (30 min)",
        "endorseSelf": "Submit to the guards (30 min)",
        "you": "you", "unknown": "an unknown person", "board": "Names in chalk", "action": "Read the public accusations",
        "squareNote": "Insect paste dries beneath a list of names. The Hum makes the nails tremble.",
        "intro": "The crowd wants a face. The Council has offered no proof.",
        "event.myceliumCollapse": "A cut sheet of mycelium collapsed at the presses. A shift lost its ration while the guards sought someone to blame.",
        "event.sabotage": "Something was damaged near {place}. The guards call it sabotage. Nobody saw who did it.",
        "target": "The name on the board: {name}.", "alternate": "The crowd mutters about {name} as well.",
        "deadline": "The clerk closes the list on day {day}. Until then, names get rubbed out and rewritten in chalk depending on who shouts loudest.",
        "examine": "Inspect records and traces (45 min)", "evidence": "The records contain no direct evidence against the person named.",
        "foundEvidence": "One signature is missing; the shift times contradict each other. Enough to show the accusation was botched. As for who actually did it, nothing.",
        "noEvidence": "The guard shuts the ledger. The useful pages have vanished. You cannot prove innocence, much less guilt.",
        "defend": "Speak for {name} (30 min)", "endorse": "Accuse {name} in public (30 min)",
        "redirect": "Name {name} instead (30 min)", "silent": "Stay silent; let the crowd decide (30 min)",
        "choice.defend": "You defend the accused. The clerk writes your name down, not your reasons.",
        "choice.endorse": "Your voice joins the call for punishment. The guards make room for you.",
        "choice.redirect": "You say another name. The crowd turns without asking why.",
        "choice.silent": "You fold your hands. The Council takes your silence as consent.",
        "redirected": "Another name is offered to the crowd. There is still no proof.",
        "await": "Your part is done. Now the city will decide what to do with a name.",
        "past": "Recent decisions", "pastLine": "Day {day} — {name}: {result}", "none": "No public accusation is awaiting you.",
        "result.punished": "Punished without proof", "result.marked": "Released but permanently suspected", "result.released": "Accusation withdrawn",
        "verdict.punished": "The clerks have signed. Someone loses shifts, or your tokens if it is you. The true cause remains unknown.",
        "verdict.marked": "No written sanction; just a name whispered more quietly and doors suddenly closing.",
        "verdict.released": "A stronger voice halted the charge. Nobody apologised. The old list still bears the name.",
        "conversation.punished": "{name} looks at you. 'The Council took my shifts. The ones who shouted my name still eat at their usual table.'",
        "conversation.marked": "{name} falls quiet as two passersby approach. The record is blank; their eyes aren't.",
        "conversation.released": "{name} looks down. 'They crossed my name out. Not from their heads.'",
        "rumour.accusation": "After damage at {place}, {name} is being accused. There is no firm testimony yet.",
        "rumour.punished": "The Council punished {name} after damage at {place}, without public proof of guilt.",
        "rumour.marked": "Since the business at {place}, people still lower their voices when {name} comes up. The Council held nothing against them; the neighbours did.",
        "rumour.released": "The clerks withdrew the accusation against {name} in the {place} affair."
    }
};
for (const lang of Object.keys(S)) {
    setup.translations[lang] = setup.translations[lang] || {};
    Object.entries(S[lang]).forEach(([key, value]) => { setup.translations[lang][`scapegoat.${key}`] = value; });
}
