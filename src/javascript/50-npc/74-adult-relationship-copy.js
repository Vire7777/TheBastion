"use strict";
/* These are reports from people who actually knew each other, not universal
 * labels for friend/enemy. An absence is not proof of death. An estrangement
 * is not an off-screen disappearance. Each language has authored dialogue. */
(() => {
    const copy={
        en:{
            "ask":"How have you been lately?",
            "taken.heard":"What someone said about a resident being taken",
            "rift.heard":"What someone said about a difficult relationship",
            "taken.first.missing":"'When they called {other}, I waited a second too long. As if someone might say there'd been a mistake. Ridiculous, I know.'",
            "taken.first.relieved":"'The Burners took {other}. And I felt relief. Yes. You can feel better without someone and still be afraid of what that says about you.'",
            "taken.first.conflicted":"'{other}... The Burners said that name and I thought two things at once. They weren't exactly compatible.'",
            "taken.first.unfinished":"'I still had something to say to {other}. Not necessarily to make things right. Just to say it to their face. Bit late for that.'",
            "taken.first.distant":"'They took {other}. We knew each other, yes. I'm not going to invent some great story about us to make myself look good.'",
            "taken.later.missing":"'I still look for {other} when I walk in somewhere. I know I won't find them there. The body is sometimes slower than the head.'",
            "taken.later.relieved":"'Some days I breathe easier now that {other} has been taken. I feel bad saying it. And yet here I am, saying it.'",
            "taken.later.conflicted":"'Yesterday I laughed at something I remembered about {other}. Then I wondered if I was allowed to. Didn't come up with a good answer.'",
            "taken.later.unfinished":"'I keep rehearsing what I would have said to {other}. In my head, I always find the right words. Of course I do.'",
            "taken.later.distant":"'People ask if I miss {other}. I don't know what to say. You shouldn't have to invent grief just to be decent, should you?'",
            "taken.final.missing":"'I've stopped expecting to see {other} around every corner. Well, nearly. It doesn't happen as often.'",
            "taken.final.relieved":"'It still doesn't hurt the way people expect it to. The Burners took {other}, I know. I also know what that relationship was costing me.'",
            "taken.final.conflicted":"'I can still be angry at {other}. And wish they were standing here. Turns out those two things get along just fine.'",
            "taken.final.unfinished":"'I had a reply ready for {other}. A really good one, too. Suppose I'll have to keep it.'",
            "taken.final.distant":"'{other} was part of the furniture of my days. Now there's a gap. Grief? Not necessarily. Just a gap.'",
            "rift.first.missing":"'{other} and I have drifted apart. Silly thing is, I still care what {other} thinks of me.'",
            "rift.first.relieved":"'{other} and I don't understand each other anymore. At least I can go home without rehearsing another argument. That's something.'",
            "rift.first.conflicted":"'{other} drives me mad. And the first thing I wanted after our disagreement was to tell them about it. Work that one out.'",
            "rift.first.unfinished":"'I should have put it differently to {other}. Or maybe not. See? I'm still writing the speech in my head.'",
            "rift.first.distant":"'{other} and I disagree. That happens. I'm not turning it into a grand tragedy.'",
            "rift.later.missing":"'I could go and talk to {other}. I know that. Maybe that's why I'm so good at finding excuses not to.'",
            "rift.later.relieved":"'I thought I'd regret keeping my distance from {other}. So far, I'm sleeping better. We'll see.'",
            "rift.later.conflicted":"'I passed {other} and almost smiled. Then I remembered why we'd fallen out. That's an awful lot of thinking for one smile.'",
            "rift.later.unfinished":"'I think {other} is waiting for an apology. Perhaps I am too. We'll be waiting a while, at this rate.'",
            "rift.later.distant":"'{other} and I get on with our own lives. If we talk normally again, fine. If not... there is work to do.'"
        }
    };
    for(const [lang,dict] of Object.entries(copy)){
        const translations=setup.translations[lang];
        for(const [key,text] of Object.entries(dict))translations[`adult049.${key}`]=text.trim();
    }
})();
