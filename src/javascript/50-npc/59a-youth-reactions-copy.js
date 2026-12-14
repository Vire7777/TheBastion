"use strict";

/* Authorial voices for an actual surviving resident. Each sentence is a
 * possible self-report, not a fixed psychological label and not a fact about
 * the disappeared person's fate. Never say they died or will return. */
(() => {
    const copy = {
        en: {
            "taken.missing": "'The Burners took {other}. I still look over where we used to run into each other. I do it without thinking. That's the worst part.'",
            "taken.relieved": "'The Burners took {other}. My first thought was: finally. Yeah, I thought that. No need to look at me like that.'",
            "taken.conflicted": "'When the Burners called {other}, I couldn't even make sense of my own head. I wanted to be pleased. It's not that simple.'",
            "taken.unfinished": "'The Burners took {other}. We still had things to settle. Brilliant. Now I get to argue with myself.'",
            "taken.distant": "'Yes, the Burners took {other}. I knew the name. I'm not going to pretend we were inseparable.'",
            "early.missing": "'I still expect to see {other}. Then I remember. It just happens halfway through a chore, out of nowhere.'",
            "early.relieved": "'Since they took {other}, I can breathe easier. There. Can I say that without someone telling me to cry?'",
            "early.conflicted": "'I should be happy, shouldn't I? {other} can't come looking for a fight. But now I've got nobody to be angry at. Which makes me angrier.'",
            "early.unfinished": "'I was angry with {other}. I don't even know if I would have forgiven anything. Now I don't get to decide.'",
            "early.distant": "'I knew {other}, yes. Sometimes I think about it. Not all the time. What do you want me to say?'",
            "late.missing": "'What I miss about {other} isn't some big conversation. It's the little stuff. The way they blew on their soup before drinking it.'",
            "late.relieved": "'Not going to pretend: without {other}, I feel better. I'm not bragging about it. But that's how it is.'",
            "late.conflicted": "'I hated arguing with {other}. Well, I thought I did. Now I catch myself waiting for the next fight. Stupid, isn't it?'",
            "late.unfinished": "'I had a comeback ready for {other}. A really good one, too. I keep saying it in my head. How ridiculous is that?'",
            "late.distant": "'People ask if I miss {other}. I don't know. I remember, sure. That's something, I guess.'"
        }
    };
    const cooperative = {
        en: {
            "taken.unfinished.bond": "'The Burners took {other}. I hadn't even thought to say thanks. Now it seems stupid that I didn't.'",
            "early.conflicted.bond": "'That day, I'd never have managed without {other}. I'm still relieved, and I hate myself a bit for thinking of me first.'",
            "early.unfinished.bond": "'I keep thinking I should thank {other}. Then I remember. Yeah, I know. It'll sink in eventually.'",
            "late.conflicted.bond": "'I liked having {other} around. Funny, now I'm almost angry at that memory. Because something's missing.'",
            "late.unfinished.bond": "'I owed {other} a thank-you. I saved it for later, like an idiot. Well. Here's later.'"
        }
    };
    for (const [language, lines] of Object.entries(cooperative))
        for (const [key, line] of Object.entries(lines))
            copy[language][key] = line;
    for (const [language, lines] of Object.entries(copy)) {
        for (const [key, line] of Object.entries(lines))
            setup.translations[language][`youth209.imprint048.${key}`] = line.trim();
    }
})();
