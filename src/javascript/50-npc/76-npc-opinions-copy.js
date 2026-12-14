"use strict";
/* Authored conversational copy. Each anecdote belongs to an actual, recent
 * firsthand event; it is never presented as the narrator's omniscient truth. */
(() => {
const copy = {
en: {
 "ask":"What do you think of…?", "askYoung":"What do you think of…?", "intro":"Who do you want to ask about?", "introYoung":"Who do you want to ask about?", "prompt":"Resident's name", "placeholder":"Type at least 3 characters…", "minimum":"Type at least three characters to search known names.", "noMatches":"No known resident matches your search.", "cancel":"Back to the conversation", "unavailable":"'I'm not sure who you mean.'",
 "view.unknown":"'{other}? A name, a face I pass now and then. I'm not going to make up the rest for you.'",
 "view.familiar":"'{other}? We've crossed paths a few times. I wouldn't claim to know them inside out.'",
 "view.friendly":"'{other}? Yes, we get on. When we cross paths, my day's a little less grey.'",
 "view.trust":"'{other}? I could leave my ration with them and sleep soundly. You don't find many like that here.'",
 "view.complicated":"'{other} and I rub each other up the wrong way a lot. But if you're asking whether I don't care… no. Not really.'",
 "view.hostile":"'{other}? We can't stand each other. I have my reasons, believe me.'",
 "view.cold":"'{other} and I keep our distance. Easier for everyone.'",
 "view.wary":"'{other}? I take the long way round when I can. Don't ask why.'",
 "story.loan.actor":"'I lent {other} some tokens. Whether I ever see them again is another matter.'",
 "story.loan.target":"'{other} lent me a few tokens when I was broke. That's not nothing.'",
 "story.repayment.actor":"'I paid {other} back. Didn't want to leave that hanging.'",
 "story.repayment.target":"'{other} paid back part of what I lent. It's a start.'",
 "story.loanRepaid":"'I lent {other} some tokens. Paid me back every last one, and I didn't even have to ask.'",
 "story.borrowedRepaid":"'{other} lent me tokens. I paid back every last one. That's a weight off.'",
 "story.loanPartial":"'I lent {other} some tokens. Some have come back. The rest, I'm still waiting on.'",
 "story.borrowedPartial":"'{other} lent me tokens. I've started paying them back. Bit by bit.'",
 "story.quarrel.actor":"'{other} and I had a row recently. Not my finest hour.'",
 "story.quarrel.target":"'{other} came looking for trouble with me the other day. I could have done without it.'",
 "story.reconcile.actor":"'I tried making peace with {other}. We'll see how that goes.'",
 "story.reconcile.target":"'{other} made the first move. We're talking again, slowly.'",
 "story.aid.actor":"'I gave {other} a hand the other day. Nothing heroic.'",
 "story.aid.target":"'{other} gave me a hand the other day. I haven't forgotten.'",
 "story.refusal.actor":"'{other} asked me for help. I said no.'",
 "story.refusal.target":"'I asked {other} for a favour. No, without even thinking about it. I'll remember that.'",
 "story.theft.actor":"'I took something from {other}. I won't dress it up.'",
 "story.theft.target":"'{other} stole a ration from me. So yes, these days I count my things twice.'",
 "story.betrayal.actor":"'Things ended badly with {other}, and part of that's on me. I'd rather not go into it.'",
 "story.betrayal.target":"'{other} did me wrong. That doesn't get fixed with a smile and a pat on the back.'"
}
};
for(const [lang,terms] of Object.entries(copy)){
    Object.assign(setup.translations[lang],Object.fromEntries(Object.entries(terms).map(([key,val])=>[`opinion050.${key}`,val.trim()])));
}
})();
