"use strict";

/* Social Dialogue — EN. */

setup.SocialActions = setup.SocialActions || {};
setup.SocialActions.LINES = setup.SocialActions.LINES || {};

setup.SocialActions.LINES.en = {
    giftToolWelcomed: [
        "\"You thought about my work.\" Their eyes linger on the tool before meeting yours. \"That means more than you know. Thank you.\"",
        "They test its weight, balance and grip. \"Oh, yes. I know exactly what to do with this.\" The smile is genuine.",
        "\"You know me better than some of the people I work with.\" The tool vanishes into a pocket, accompanied by a delighted laugh.",
        "\"For me?\" A moment of surprise, then they take it carefully. \"I will use this. And I will remember who gave it to me.\"",
        "They inspect the gift for every flaw. \"Not new, but sound. That is what matters.\" A shy smile follows. \"Thank you.\""
    ],
    giftToolPuzzled: [
        "\"You are giving me {gift}?\" Their eyes move from the object to your face. \"That is... unexpected.\" They accept it with polite bewilderment.",
        "They turn the tool over. \"Hang on. What do you think I do all day?\" A smile eventually wins out; they keep the gift.",
        "A long silence. \"I am not sure what to do with this, but... thanks, I suppose.\" They put it away without enthusiasm.",
        "\"It might be useful. Mostly to someone else.\" A trace of irony, then a shrug as they accept it.",
        "Their eyebrows climb so high you almost regret the idea. \"Right. I will try to find a use for it.\""
    ],
    giftToolRejected: [
        "\"Who do you take me for?\" They push the tool back toward you. \"Keep it.\"",
        "They look at the gift as if it were a bad joke. \"Have you ever seen me do that job? No? Then why this?\" It stays in your hands.",
        "\"What am I supposed to do with that?\" Their voice hardens. \"No. I do not want it.\"",
        "\"Thank you, but no. I am not carrying that just to make you happy.\" Their hand refuses the gift.",
        "Their jaw tightens. \"If that is a joke, I do not find it funny.\" They will not take the tool."
    ],
    giftExcellent: [
        "\"Hang on. This is for me? Really?\" For a moment the gift stays between you. Then they take it carefully in both hands.",
        "They take the gift. \"I... Thank you.\" They are still looking at it long after the words run out.",
        "\"Well. There goes my speech about nobody ever giving anything away.\" They accept the gift with a smile they don't bother hiding.",
        "\"You couldn't have picked a better time. Thank you. Really.\" They close their fingers around the gift, then look back at you.",
        "\"Are you sure?\" They ask again as they take the gift. \"All right. I'll look after it.\""
    ],
    giftGood: [
        "\"Thanks. I can use this.\" They accept the gift without arguing.",
        "They take the gift and give a small nod. \"Good of you to think of it.\"",
        "\"A gift? No form to fill in? We're getting somewhere.\" The smile comes with a genuine thank-you.",
        "\"Oh, thank you!\" They take the gift, look it over and hold it close for a moment as they smile at you.",
        "\"Don't you need it yourself?\" A hesitation, then they accept it. \"Thank you.\""
    ],
    giftNeutral: [
        "\"Thanks.\" The gift is put away. You wait for another reaction. There isn't one.",
        "A short nod, and the gift is accepted. Then nothing: they're clearly waiting for you to move on.",
        "\"Right. I've got this now.\" The gift goes away with their things. No further comment.",
        "\"I'll take it. Thanks.\" They put the gift away. That seems to be that."
    ],
    giftRejected: [
        "\"No. Keep it.\" The gift stays with you.",
        "A hand rises before you can give the gift. \"I'd rather not.\"",
        "\"And what do I owe you afterwards? No. Keep it.\" The gift doesn't change hands.",
        "\"I don't want it.\" A hand pushes the gift back towards you.",
        "Their eyes move from the gift to your face. \"No. I don't know why you're doing this.\" Nothing changes hands."
    ],
    complimentGood: [
        "\"You think so? Thanks.\" The smile arrives just as you are about to change the subject.",
        "\"Oh.\" They look away for a second. \"Thank you.\"",
        "\"Stop it, you'll make me unbearable.\" The laugh says: keep going.",
        "\"That's good to hear.\" Their shoulders drop a notch, like someone setting down a heavy bag.",
        "\"You're not just saying that?\" Then a smile they try, and fail, to hide."
    ],
    complimentBad: [
        "\"Right.\" The compliment goes no further.",
        "A sideways look. \"Can we talk about something else?\"",
        "\"That's the warm-up. So what are you about to ask me for?\"",
        "\"That sounds fake.\" You get a long look, as if they're hunting for the catch."
    ],
    friendlyGood: [
        "They return your greeting. \"Hey.\" This time you don't feel like an interruption.",
        "A small wave back, discreet, but it's meant for you all right.",
        "\"Well, a friendly gesture. Are you sure that was for me?\" The smile says not to take the question seriously.",
        "They return the gesture with a smile. \"That's nice. Really.\"",
        "Your gesture seems to catch them off guard. Then their shoulders ease and they return the greeting."
    ],
    friendlyBad: [
        "Your gesture gets no response. They definitely saw it.",
        "A slight step back stops you. \"Not now.\"",
        "\"Are we there already? I must have missed something.\" They don't return the gesture.",
        "\"None of that.\" They cut the gesture short."
    ],
    hugGood: [
        "The hug is returned, briefly. As they let go, a hand stays on your shoulder a second longer.",
        "A small nod lets you come closer. The hug is awkward, but returned.",
        "\"Careful, I've got a reputation.\" The hug comes back anyway, and not a half-hearted one.",
        "\"Come here.\" Arms close around you and hold on, for a long moment."
    ],
    hugBad: [
        "\"No. Not that.\" You stop before making contact.",
        "Arms stay down at their sides. One step back, and that's that.",
        "\"Let's keep a bit of air between us, all right?\" And half a step back, to make sure it's clear.",
        "Their whole body stiffens and pulls back. \"I don't want to. Please.\" You keep your hands to yourself."
    ],
    flirtGood: [
        "\"Oh, is that how it is?\" Their eyes linger on you. This time the smile leaves little to guess.",
        "\"I didn't think you...\" The sentence ends in a smile. Their eyes don't turn away.",
        "\"Terribly subtle. Try that again.\" The smile gives you permission to laugh.",
        "\"I rather like you too.\" The words come simply, with a little more colour in their cheeks."
    ],
    flirtBad: [
        "\"No. I'd rather leave it there.\" The smile you hoped for doesn't come.",
        "They look away. \"I understood. And no.\"",
        "\"You tried. Now we can move on.\"",
        "\"I'm not interested.\" The voice stays low. The refusal is still clear."
    ],
    dateGood: [
        "\"Yes.\" You hadn't even finished your sentence. \"I'd like to see you again.\"",
        "\"Just us?\" A second passes. \"Yes. I'd like that.\"",
        "\"For once, someone offers me something other than a chore. Yes.\"",
        "The smile comes before the words. \"I was hoping you'd ask.\""
    ],
    dateBad: [
        "\"No, thanks.\" No polite excuse, no 'maybe another time'.",
        "\"I'd rather not.\" Their voice drops, but the answer doesn't change.",
        "\"I'll spare us both the bad excuses: no.\"",
        "\"Thanks for asking. But I don't want to.\" A pause, long enough for it to sink in."
    ],
    kissGood: [
        "\"Yes.\" They move closer and kiss you. A smile escapes as you part.",
        "A yes, almost whispered. The kiss is brief, and neither of you quite knows what to say afterwards.",
        "\"Are you going to keep asking?\" Having made the yes clear, they lean in to kiss you.",
        "The answer is yes, and the kiss takes its time. Afterwards you stay close, in no hurry to speak."
    ],
    kissBad: [
        "\"No.\" They step back. There will be no kiss.",
        "They turn their face away. \"I don't want to.\" You stop.",
        "\"Don't come closer.\" You keep your distance.",
        "\"No, please.\" A gentle refusal, not an uncertain one. You don't press it."
    ],
    jokeGreat: [
        "The laugh comes so quickly that your last sentence gets lost in it. \"Wait, wait...\" They can't finish without laughing again.",
        "A hand covers their mouth, too late to hide the laugh. Their eyes tell you not to make the most of it.",
        "\"That's stupid.\" The fit of giggles that follows doesn't help the case much. \"Really stupid.\"",
        "\"Oh, no!\" The laughter goes on, stops, starts again when your eyes meet."
    ],
    jokeMild: [
        "A small laugh and a nod. That one lands.",
        "The corner of the mouth twitches. It takes a second before they risk looking at you again.",
        "\"Fine. I'll give you that one.\" With a little snort that could pass for a laugh.",
        "\"Not bad.\" The smile lingers after the conversation moves on."
    ],
    jokeFlat: [
        "You've finished. Across from you, they're still waiting for the funny part.",
        "\"Oh.\" Nothing else. The conversation cautiously goes elsewhere.",
        "\"Was that the end?\" The question sounds sincere, which doesn't help.",
        "A polite smile comes to your rescue. Not a laugh."
    ],
    jokeHurt: [
        "\"I don't find that funny.\" Their voice has changed. Explaining the joke won't get a laugh.",
        "The smile fades. \"Forget it.\" And their eyes go elsewhere.",
        "\"And I'm supposed to laugh?\" Their stare makes you hear the question.",
        "A smile is attempted, then given up. \"No. Please, not that.\""
    ],
    badJokeDismissed: [
        "They heard you, all right: the look you get is cold. Then they pick up where they left off, without you.",
        "\"If that's all...\" A quarter turn, and you're left looking at a shoulder.",
        "\"Took you a while to come up with that one, did it?\" Not a muscle moves in their face.",
        "\"Done?\" Nothing in their eyes invites you to continue."
    ],
    badJokeOffended: [
        "\"Are you taking the piss?\" Too late to say it was only a joke.",
        "Everything across from you goes still. Then, very quietly: \"Was that really necessary?\"",
        "\"Don't do that again.\" Each word is separate.",
        "\"Easy for you to laugh.\" The voice wobbles a little at the end."
    ],
    insult: [
        "Their jaw tightens. \"All right. So that's what you think.\"",
        "An answer starts, then stops. Their eyes go elsewhere, but the words have stuck.",
        "\"Do you always talk like that, or is this a special effort for me?\" The smile doesn't reach the eyes.",
        "\"Fuck off.\" They don't even take time to think of something better."
    ],
    spit: [
        "A sleeve wipes slowly across the cheek. When the eyes come back up, there's nothing left to say.",
        "A step back, then a hand wipes away the spit. You get no more words.",
        "\"Get lost.\" The spit is wiped away without their eyes leaving you for a second.",
        "The first reflex is to shield the face, too late. Then a step aside, and not another word for you."
    ],
    intimidateSuccess: [
        "\"Fine. All right. What do you want?\" The voice has lost strength, not hostility.",
        "Their eyes drop for a moment. \"I understand.\" They wait for your demand.",
        "\"No need to go on. Say what you want.\" The voice holds steady. The hands, less so.",
        "\"Wait. Don't.\" They're speaking faster now. \"We can work something out.\""
    ],
    intimidateFailure: [
        "\"Is that supposed to frighten me?\" They don't step back.",
        "The answer takes a while. \"No.\" You still have your whole speech. It hasn't done anything.",
        "\"Do you ever listen to yourself?\" Your threat has just become embarrassing.",
        "\"Try it.\" Their stare doesn't move. You haven't made them submit."
    ],
    extortSuccess: [
        "They hand over {amount} tokens. \"There.\" The hand pulls back at once.",
        "{amount} tokens, counted out one by one without a word. The last one hesitates between two fingers before joining the others in your hand.",
        "\"Take it. And leave me alone.\" {amount} tokens, and a look you won't forget in a hurry.",
        "\"That's enough, then?\" They hold out the {amount} tokens before you even answer."
    ],
    extortFailure: [
        "\"No.\" They let you stand there a moment, just so it's clear. \"Still no.\"",
        "Their hands stay well away from their pockets. \"You're getting nothing.\"",
        "\"Is that a demand or a joke? Either way, no.\"",
        "\"Find your tokens somewhere else.\" No hand opens for you."
    ],
    scamSuccess: [
        "\"All right. I believe you.\" The {amount} tokens pass into your hand. No accusation follows.",
        "They count their tokens again and hand over {amount}. \"That is what we agreed?\" Your story is still holding.",
        "\"All right. {amount} tokens.\" They pay, then nod along while you finish your explanation. It worked.",
        "\"I'll trust you.\" The {amount} tokens are counted twice before they pass into your hand. Not enough times."
    ],
    scamFailure: [
        "\"Hang on. You said something different a moment ago.\" You lack an explanation that holds up.",
        "\"No. I don't believe you.\" Quietly said. The tokens stay where they are.",
        "\"Lovely story. Try it on someone who isn't listening.\"",
        "\"Who do you take me for?\" The voice rises, and your explanation drowns in it."
    ],
    rumorSuccess: [
        "You drop the story as if it hardly matters. One question comes back. Then another. It has found listeners.",
        "You don't need to raise your voice. People lean in to hear. Your story starts circulating.",
        "\"Just saying.\" You've said enough, though. The story leaves without waiting for your permission.",
        "They ask you to repeat it, not prove it. That difference is enough to get the rumour going."
    ],
    rumorFailure: [
        "\"Where'd you hear that?\" You open your mouth, and nothing believable comes out. The story dies right there.",
        "People look away before you finish. The story stays with you.",
        "\"Do you believe that yourself?\" Nobody makes the rest easy for you.",
        "You stress the detail meant to convince them. Mostly it brings questions you can't answer."
    ],
    pickpocketTokens: [
        "Your fingers return with {amount} tokens. You close your hand before they can clink together. Nothing seems to have been noticed.",
        "{amount} tokens change pockets while attention is elsewhere. Your victim carries on as though nothing happened.",
        "You feel the edges of the tokens, take {amount}, withdraw your hand. No shout behind you.",
        "{amount} tokens at the bottom of the pocket. They're yours now, and your hand comes out looking like it did nothing."
    ],
    pickpocketItem: [
        "Your fingers find {item}, which slips into your pocket without drawing a glance.",
        "Quietly, you move {item} into your things. Not a turn of the head from them.",
        "You ease out {item}. Nobody so much as blinks.",
        "A moment's distraction gives you just enough time to take {item}. Then your hand finds an innocent place again."
    ],
    pickpocketEmpty: [
        "Nothing. Your hand comes out as poor as it went in, unnoticed.",
        "Cloth, a seam, nothing to take. You withdraw your hand before pushing your luck.",
        "The pocket gives you nothing. At least nobody reacts.",
        "You search a little too long to come away empty-handed. Still, your hand comes out without incident."
    ],
    pickpocketFailure: [
        "A hand catches your wrist. \"What were you looking for?\" The question isn't really waiting for an answer.",
        "A half-turn at the wrong moment. Their eyes drop to your hand. \"Out.\"",
        "\"That's not your pocket.\" Suddenly your hand has no idea where to go. They turn their back on you.",
        "\"Take your hand away. Now.\" After that, there's nothing left to say."
    ],
    npcGift: [
        "\"Here. For you.\" You receive {gift}. The hand only lets go once it's sure you've got a grip.",
        "You're slipped {gift}, almost on the sly. \"It's nothing much.\" Their eyes stay elsewhere while you take it.",
        "\"Don't go telling everyone I'm getting soft.\" You receive {gift}, right out in the open, where anyone can see.",
        "\"Maybe this'll do you some good.\" You're handed {gift}, and you wait for the price. It doesn't come."
    ],
    npcGiftEmpty: [
        "\"I'd like to give you something. Right now, I've nothing to spare.\" Empty hands open, by way of apology.",
        "A hand searches one pocket, then the other, and stops. \"Not this time. Sorry.\"",
        "\"I'd give you my empty pockets, but I'm using them.\" That's all you get today: a joke.",
        "\"I'd have liked to help you out. I can't, today.\" You can tell it costs something to say so."
    ],
    npcRacket: [
        "\"{amount} tokens. That way we keep getting along.\" The smile waits for your answer.",
        "Their voice drops. \"You're going to give me {amount} tokens. No need to make a noise.\"",
        "\"We call it a contribution. {amount} tokens. Nicer word, don't you think?\"",
        "\"{amount} tokens. Now.\" A hand held out, palm up, with no intention of going away."
    ],
    npcScam: [
        "\"This permit would make life easier for you. {amount} tokens.\" The stamped piece turns between their fingers.",
        "\"I've got this, if you're interested.\" They show you a permit held by its edge. \"{amount} tokens. No more.\"",
        "\"{amount} tokens and they'll leave you alone. Isn't bureaucracy wonderful?\" The so-called permit is waved under your nose.",
        "The permit is presented without preamble. \"{amount} tokens. Taking it or not?\""
    ],
    npcIntimidation: [
        "\"Watch how you speak to me.\" The advice sounds very much like a threat.",
        "They move closer without raising their voice. \"You and I are going to understand each other.\"",
        "\"I love people with an answer for everything. They learn silence quickly.\" The smile never reaches their eyes.",
        "\"Don't push me.\" They stay too close for it to be a passing remark."
    ],
    npcRumor: [
        "\"Know what they're saying about you?\" A pause. They're clearly enjoying making you wait for the rest.",
        "\"There's a story going round. I could pass it on.\" It's said pleasantly, the way you'd talk about the weather.",
        "\"The truth mostly matters to the person being talked about. Everyone else likes a good story.\"",
        "\"I can give you a nasty reputation, you know. And I won't think twice about it.\""
    ],
    npcRacketPaid: [
        "You hand over {amount} tokens. They are counted in front of you before the hand disappears.",
        "The {amount} tokens are taken without a thank you. Then they finally step back, just enough for you to breathe.",
        "\"See? You can when you want to.\" Your {amount} tokens disappear. You get a pat on the shoulder, like a dog that's done as it was told.",
        "\"That's enough.\" They pocket the {amount} tokens. The demand stops. The stare stays."
    ],
    npcRacketRefused: [
        "You refuse. A long stare, then the hand drops. For today.",
        "Your refusal hangs between you for a while. The hand eventually drops. \"We'll talk about this again.\"",
        "\"Suit yourself.\" The smile is gone. You haven't paid anything.",
        "\"Fine.\" The word snaps. \"Another time, then.\" You keep your tokens."
    ],
    npcCounterSuccess: [
        "You throw the threat back. Something wavers in the eyes facing you, and a foot steps back.",
        "Your answer cuts it short. A sideways glance, then they step aside to give you room.",
        "\"It was a figure of speech.\" The explanation comes after the retreat.",
        "\"Forget it.\" But the look you get is the look of someone memorising your face."
    ],
    npcCounterFailure: [
        "You threaten back. They let you finish, looking a little more bored with every word.",
        "A long look meets your counter-threat. No step back follows.",
        "\"Is that it?\" Now you'd need a better threat, and both of you know it.",
        "\"Keep your voice down. Who do you think you're impressing?\" Not an inch given."
    ],
    npcScamAccepted: [
        "You pay {amount} tokens and receive the stamped piece. Up close, the supposed permit is worthless.",
        "The {amount} tokens leave your hand. One close look at the permit is enough: a worthless scrap of metal.",
        "{amount} tokens to learn that a stamp doesn't make something official. You keep the fake permit.",
        "Your {amount} tokens are pocketed in a blink. Only then do you look at what you got: a worthless disc that permits nothing at all."
    ],
    npcScamInspectSuccess: [
        "You point out what's wrong with the seal. They pull the piece away before you've finished.",
        "At last you spot the fake. You say so quietly. The offer disappears with the permit.",
        "\"I was about to tell you.\" The fake permit vanishes into a pocket. You're free to believe that one too.",
        "\"It's a fake.\" Your verdict is enough. The offer ends there, without payment."
    ],
    npcScamInspectFailure: [
        "You turn the piece between your fingers. Nothing lets you decide. \"Well?\" The offer is still waiting.",
        "You look for the flaw and can't find it. Something about this permit is off, but nothing you can put your finger on.",
        "\"It won't get any prettier the longer you stare.\" They wait for your decision. You haven't managed to prove a thing.",
        "\"Taking it?\" The inspection gave you no certainty. You still have to choose."
    ],
    npcScamRefused: [
        "\"No, thanks.\" The permit is put away without another explanation.",
        "You refuse. Their hand closes around the piece and the discussion ends there.",
        "\"You don't know what you're missing.\" Mostly, the chance to pay. Your tokens stay with you.",
        "\"Your loss.\" The permit vanishes as quickly as it appeared."
    ],
    npcIntimidationYield: [
        "You don't challenge the threat. They nod, pleased not to have to repeat it.",
        "You let the words pass. Your silence is taken as agreement.",
        "\"See? We understand each other.\" The sentence gives you an agreement you never voiced.",
        "\"Good.\" They stop pressing. You haven't taken up the challenge."
    ],
    npcIntimidationStandSuccess: [
        "You hold your position. They wait for a retreat that doesn't come, then look away.",
        "The silence lengthens. You don't move. In the end, they break the standoff.",
        "\"We're not spending all day on this.\" They retreat as though it's a scheduling issue.",
        "\"Very well.\" The voice stays hostile, but the pressure stops."
    ],
    npcIntimidationStandFailure: [
        "You hold your ground, but your voice catches. They hear it, and don't immediately forget it.",
        "You try to hold their gaze. One moment too long, and your eyes give way first.",
        "\"You've got to believe it when you put on that face.\" They noticed your hesitation.",
        "\"You're shaking.\" A little or a lot, your confidence isn't convincing them."
    ],
    npcRumorIgnored: [
        "You don't answer. The story keeps circulating without your version alongside it.",
        "You say nothing. That ends the conversation, not the gossip. That same evening, two people lower their voices as you walk by.",
        "\"No answer?\" You don't give one. That doesn't stop the rumour making its rounds.",
        "You choose not to play along. Your reputation takes a knock anyway."
    ],
    npcRumorPersuadeSuccess: [
        "\"Fine. I won't repeat it.\" Your argument has stopped this particular mouth, at least.",
        "A long silence while they weigh what you said. \"All right.\" There's no more talk of rumours.",
        "\"So I'm to deny myself a good story. What a sacrifice.\" It grates, but it's a yes: the story goes no further.",
        "\"Understood. It stays here.\" You get agreement, not an apology."
    ],
    npcRumorPersuadeFailure: [
        "\"Say what you like.\" Your explanations slide right off. The story will make the rounds, and it'll hurt you.",
        "They hear you out, politely, and it changes nothing. It won't be your version that gets around.",
        "\"Well explained. Almost too well.\" You haven't defused the rumour.",
        "\"No. I'm telling people.\" It spreads beyond this conversation, hurting your reputation."
    ],
    intimidatePersonalInfo: [
        "\"All right. Here's what you wanted to know.\" {information}",
        "The answer comes almost in a whisper. {information}",
        "\"There's your information. Now leave me alone.\" {information}",
        "\"I'll answer. Wait.\" The words tumble out. {information}"
    ],
    intimidatePersonalNone: [
        "\"I don't know what else to tell you.\" The pressure yields no new information.",
        "The silence stretches. This time there is nothing else to tell you.",
        "\"You already know. I'm not making something up.\" You learn nothing new.",
        "\"I'm thinking, I'm thinking...\" Fear doesn't produce information out of nothing."
    ],
    intimidateOtherInfo: [
        "A glance around, then the answer. {information}",
        "\"Don't say you heard it from me.\" Their voice drops very low. {information}",
        "\"That's all you're getting.\" The answer is brief. {information}",
        "\"Will you leave me alone after this?\" They speak without waiting for your promise. {information}"
    ],
    intimidateOtherNone: [
        "\"I've nothing else.\" No useful information comes.",
        "They shake their head. You've produced fear, not a new name.",
        "\"I'm not giving you a random name.\" The demand produces nothing.",
        "\"I don't know. I swear.\" No new fact follows the protests."
    ],
    intimidateTokens: [
        "They hold out {amount} tokens. \"Take them.\" You do.",
        "{amount} tokens are counted in silence, then left in your hand.",
        "\"There's your {amount} tokens.\" The words are thrown harder than the payment.",
        "Their fingers stumble over the counting. At last, they hand you {amount} tokens."
    ],
    intimidateNoTokens: [
        "\"I haven't got any.\" The search produces no tokens.",
        "Pockets are shown. Nothing to give you, and still no words.",
        "\"Empty. What do you want me to do?\" No payment follows.",
        "\"I'd give them to you. Look.\" They insist on showing that they have nothing to pay with."
    ],
    intimidateItem: [
        "\"Here.\" You receive {item}. They pull their hand back at once.",
        "They hesitate before parting with {item}. You take it without getting another word.",
        "\"Take this, then.\" {item} joins your belongings. The voice leaves no mistaking this for a gift.",
        "\"Is this enough?\" You receive {item}. The question comes with no guarantee."
    ],
    intimidateNoItem: [
        "Nothing among their belongings can be handed over. The threat gets you no item.",
        "Their hands come back empty. They wait silently for what comes next.",
        "\"There's nothing to take.\" The search gives you no reason to argue.",
        "\"I can't give you what I haven't got.\" Nothing changes hands."
    ],
    intimidateWalkAway: [
        "You stop there. They wait to see you step back before letting their shoulders ease.",
        "You demand nothing more. Silence follows you to the end of the exchange.",
        "\"Are we done?\" You stop the pressure. The question wasn't a thank-you.",
        "They check that you really aren't asking for anything else. Only then does their breathing slow."
    ],
    intimidateAlreadyStripped: [
        "\"You've already done this to me.\" You won't get anything more out of this pressure for now.",
        "They recognise the threat and close their mouth. Nothing more is surrendered.",
        "\"Again? No.\" The threat is still unpleasant, but it doesn't bring a second haul.",
        "\"I already did what you wanted.\" They repeat themselves, handing over nothing more."
    ]
};

/* Complete authored responses, never a Cartesian product of fragments.
 * Tone metadata selects within the already-resolved outcome; it cannot change consent, loot or facts. */
setup.SocialActions.VOICE_TAGS = Object.freeze({
    giftToolWelcomed: ["plain", "reserved", "dry", "warm", "anxious"],
    giftToolPuzzled: ["plain", "reserved", "dry", "warm", "anxious"],
    giftToolRejected: ["plain", "reserved", "dry", "direct", "anxious"],
    giftExcellent: ["plain", "reserved", "dry", "warm", "anxious"],
    giftGood: ["plain", "reserved", "dry", "warm", "anxious"],
    giftNeutral: ["plain", "reserved", "dry", "direct"],
    giftRejected: ["plain", "reserved", "dry", "direct", "anxious"],
    complimentGood: ["plain", "reserved", "dry", "warm", "anxious"],
    complimentBad: ["plain", "reserved", "dry", "direct"],
    friendlyGood: ["plain", "reserved", "dry", "warm", "anxious"],
    friendlyBad: ["plain", "reserved", "dry", "direct"],
    hugGood: ["plain", "reserved", "dry", "warm"],
    hugBad: ["plain", "reserved", "dry", "anxious"],
    flirtGood: ["plain", "reserved", "dry", "warm"],
    flirtBad: ["plain", "reserved", "dry", "direct"],
    dateGood: ["plain", "reserved", "dry", "warm"],
    dateBad: ["plain", "reserved", "dry", "warm"],
    kissGood: ["plain", "reserved", "dry", "warm"],
    kissBad: ["plain", "reserved", "direct", "warm"],
    jokeGreat: ["plain", "reserved", "dry", "warm"],
    jokeMild: ["plain", "reserved", "dry", "warm"],
    jokeFlat: ["plain", "reserved", "dry", "warm"],
    jokeHurt: ["plain", "reserved", "direct", "anxious"],
    badJokeDismissed: ["plain", "reserved", "dry", "direct"],
    badJokeOffended: ["plain", "reserved", "direct", "anxious"],
    insult: ["plain", "reserved", "dry", "direct"],
    spit: ["plain", "reserved", "direct", "anxious"],
    intimidateSuccess: ["plain", "reserved", "direct", "anxious"],
    intimidateFailure: ["plain", "reserved", "dry", "direct"],
    extortSuccess: ["plain", "reserved", "direct", "anxious"],
    extortFailure: ["plain", "reserved", "dry", "direct"],
    scamSuccess: ["plain", "reserved", "direct", "anxious"],
    scamFailure: ["plain", "reserved", "dry", "direct"],
    rumorSuccess: ["plain", "reserved", "dry", "plain"],
    rumorFailure: ["plain", "reserved", "dry", "plain"],
    pickpocketTokens: ["plain", "plain", "plain", "plain"],
    pickpocketItem: ["plain", "plain", "plain", "plain"],
    pickpocketEmpty: ["plain", "plain", "plain", "plain"],
    pickpocketFailure: ["plain", "reserved", "dry", "direct"],
    npcGift: ["plain", "reserved", "dry", "warm"],
    npcGiftEmpty: ["plain", "reserved", "dry", "warm"],
    npcRacket: ["plain", "reserved", "dry", "direct"],
    npcScam: ["plain", "reserved", "dry", "direct"],
    npcIntimidation: ["plain", "reserved", "dry", "direct"],
    npcRumor: ["plain", "reserved", "dry", "direct"],
    npcRacketPaid: ["plain", "reserved", "dry", "direct"],
    npcRacketRefused: ["plain", "reserved", "dry", "direct"],
    npcCounterSuccess: ["plain", "reserved", "dry", "direct"],
    npcCounterFailure: ["plain", "reserved", "dry", "direct"],
    npcScamAccepted: ["plain", "reserved", "dry", "plain"],
    npcScamInspectSuccess: ["plain", "reserved", "dry", "direct"],
    npcScamInspectFailure: ["plain", "reserved", "dry", "direct"],
    npcScamRefused: ["plain", "reserved", "dry", "direct"],
    npcIntimidationYield: ["plain", "reserved", "dry", "direct"],
    npcIntimidationStandSuccess: ["plain", "reserved", "dry", "direct"],
    npcIntimidationStandFailure: ["plain", "reserved", "dry", "direct"],
    npcRumorIgnored: ["plain", "reserved", "dry", "plain"],
    npcRumorPersuadeSuccess: ["plain", "reserved", "dry", "direct"],
    npcRumorPersuadeFailure: ["plain", "reserved", "dry", "direct"],
    intimidatePersonalInfo: ["plain", "reserved", "direct", "anxious"],
    intimidatePersonalNone: ["plain", "reserved", "direct", "anxious"],
    intimidateOtherInfo: ["plain", "reserved", "direct", "anxious"],
    intimidateOtherNone: ["plain", "reserved", "direct", "anxious"],
    intimidateTokens: ["plain", "reserved", "direct", "anxious"],
    intimidateNoTokens: ["plain", "reserved", "direct", "anxious"],
    intimidateItem: ["plain", "reserved", "direct", "anxious"],
    intimidateNoItem: ["plain", "reserved", "direct", "anxious"],
    intimidateWalkAway: ["plain", "reserved", "direct", "anxious"],
    intimidateAlreadyStripped: ["plain", "reserved", "direct", "anxious"]
});


/* Consolidated social interface text (EN). */
setup.translations = setup.translations || {};
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
    "social.action.cooldown": "You already tried that with this person recently. Give them some time before doing it again.",
    "social.gift": "Offer a gift",
    "social.gift.prompt": "Choose what you wish to offer.",
    "social.gift.none": "You have nothing suitable to offer right now.",
    "social.gift.cancel": "Give nothing",
    "social.gift.food": "One food ration",
    "social.gift.water": "One flask of water",
    "social.gift.tokens": "Five metal tokens",
    "social.gift.count": "{name} ×{count}",
    "social.compliment": "Offer a sincere compliment",
    "social.friendlyGesture": "Make a friendly gesture",
    "social.hug": "Offer an embrace",
    "social.flirt": "Flirt lightly",
    "social.date": "Suggest meeting privately later",
    "social.kiss": "Ask for a kiss",
    "social.joke": "Tell a joke",
    "social.badJoke": "Make a cruel joke",
    "social.insult": "Insult them",
    "social.spit": "Spit in their face",
    "social.intimidate": "Try to intimidate them",
    "social.extort": "Demand tokens from them",
    "social.scam": "Try to swindle them",
    "social.rumor": "Start a rumor about them",
    "social.pickpocket": "Try to pick their pocket",
    "social.npc.racket.pay": "Hand over {amount} tokens",
    "social.npc.racket.refuse": "Refuse",
    "social.npc.scam.accept": "Accept the offer for {amount} tokens",
    "social.npc.scam.inspect": "Examine the offer [Observation {value}]",
    "social.npc.scam.refuse": "Decline the offer",
    "social.npc.intimidation.yield": "Back down",
    "social.npc.intimidation.stand": "Stand your ground [Willpower {value}]",
    "social.npc.rumor.ignore": "Ignore the threat",
    "social.npc.rumor.persuade": "Talk them out of it [Persuasion {value}]",
    "social.npc.counterIntimidate": "Threaten them in return [Intimidation {value}]",
    "social.intimidate.reward.prompt": "They have yielded. What do you demand?",
    "social.intimidate.reward.personal": "Demand information about them",
    "social.intimidate.reward.other": "Demand information about someone else",
    "social.intimidate.reward.tokens": "Demand their tokens",
    "social.intimidate.reward.item": "Demand an object",
    "social.intimidate.reward.stop": "Demand nothing more"
});

Object.assign(setup.translations.en, {
    "npc.initiative.aid.title": "An unexpected hand",
    "npc.initiative.aid.scene@hard": "{name} grabs you by the sleeve, not gently.\n\n\"You. You were hanging round the stalls with the face of someone counting what they haven't got.\"\n\"So?\"\n\"So take this.\"\n\nSomething is shoved into your hand.\n\n\"And don't thank me. I hate that. I just don't want to see that face of yours again, it puts me off my food.\"",
    "npc.initiative.aid.scene@soft": "{name} catches up with you in the passage, a little out of breath from running, and holds something out before saying anything.\n\n\"I saw you at the stalls. You looked… well. I know what that's like.\"\n\nThe hand stays held out, trembling a little.\n\n\"Take it. Someone did it for me too, my first week. I never found out their name.\"",
    "npc.initiative.aid.scene": "{name} catches up with you in the passage, something held tight in one hand.\n\n— Wait. I saw you looking at the stalls earlier.\n— So?\n— Nothing. Well, I've got a little something spare.\n\nA glance towards the people passing.\n\n— Don't go telling the entire district I'm giving my things away. I just thought you could use it. That's all.\n\nThe hand stays outstretched. You never asked for help.",
    "npc.initiative.aid.accept": "Accept the help",
    "npc.initiative.aid.decline": "Decline",
    "npc.initiative.aid.resultTitle": "Help",
    "npc.initiative.aid.result.accept": "You accept {gift}. {name} barely lets you begin thanking them.\n\n— Save it for when somebody asks you for help.\n\nThen a slightly awkward smile:\n— And no, I'm not going to charge you for it later.",
    "npc.initiative.aid.result.decline": "You refuse. {name} looks at what was offered and closes their hand.\n\n— All right. Thought it might make things easier.\n\nYou start to explain, but a gesture stops you.\n\n— You don't have to explain. I'll find a use for it.\n\nThe offer is not repeated.",
    "npc.initiative.favorOffer.title": "Nothing for nothing",
    "npc.initiative.favorOffer.scene@hard": "{name} corners you away from the main passage, one shoulder against the wall.\n\n\"I can help you out. In return, you'll owe me a favour.\"\n\"Which one?\"\n\"Whichever I need. On the day I need it.\"\n\nNo smile.\n\n\"You say yes or you say no. But if you say yes, I don't want to hear any 'but' the day I come knocking.\"",
    "npc.initiative.favorOffer.scene@soft": "{name} waits until you're out of the way, then speaks so quietly you have to lean in.\n\n\"I can help you. Really. And if one day I need a hand… you could return it. Only if you can.\"\n\"What sort of hand?\"\n\"I don't know yet. Nothing bad. I promise.\"\n\nAn awkward smile.\n\n\"You're allowed to say no. I'd rather that than a yes that weighs on you.\"",
    "npc.initiative.favorOffer.scene": "{name} waits until you're out of the main passage.\n\n— I can help. I have enough to spare.\n— What do you want back?\n— A favour. Not tokens. Something I can ask for when I need it.\n\nYou ask what kind. The question earns a brief laugh.\n\n— If I knew, I'd tell you. Then you could refuse right now. Think it through: I'd rather have a real yes than someone sulking when I collect.",
    "npc.initiative.favorOffer.accept": "Accept and owe a favour",
    "npc.initiative.favorOffer.decline": "Refuse the arrangement",
    "npc.initiative.favorOffer.resultTitle": "A favour owed",
    "npc.initiative.favorOffer.result.accept": "You receive {gift}. {name} doesn't count out any tokens in return.\n\n— We're agreed, then?\n— One favour.\n— One favour. I won't forget.\n\nThey let you leave without adding more conditions, which is not entirely reassuring. Favours still owed: {favors}.",
    "npc.initiative.favorOffer.result.decline": "You refuse the deal. {name} quietly puts away what was offered.\n\n— Better you say so now. I wouldn't enjoy chasing a favour somebody never meant to do.\n\nA pause, then:\n— Doesn't mean we need to quarrel about it.",
    "npc.initiative.loanOffer.title": "A private loan",
    "npc.initiative.loanOffer.scene@hard": "{name} clacks tokens in their palm, watching you come.\n\n\"Word is you're struggling. I can advance you {amount} tokens.\"\n\"With interest?\"\n\"Of course with interest. I'm not the Assembly.\"\n\nA sheet covered in figures appears.\n\n\"It's all written down. And I always find the people who forget what's written down. Always.\"",
    "npc.initiative.loanOffer.scene@soft": "{name} is counting tokens in a corner, spots you, and hesitates before coming over.\n\n\"I don't want to stick my nose in. But if you need to get through a few days, I can advance you {amount} tokens.\"\n\"With interest?\"\n\"A little. I have to eat too. I'm sorry.\"\n\nThe sheet of figures is held out with something like an apology in the gesture.\n\n\"We'll write it down, so nobody has to lie awake over it.\"",
    "npc.initiative.loanOffer.scene": "{name} is counting tokens in a corner, then sees you and closes their hand.\n\n— I heard you're trying to get through the next few days. I can lend you {amount} tokens.\n— With a fee?\n— We'll work out the total. And write it down.\n\nThey turn over a small sheet covered in figures.\n\n— I know what it's like to look for someone who owes you money. I'd rather we didn't end up watching each other in corridors.",
    "npc.initiative.loanOffer.accept": "Borrow {amount} tokens",
    "npc.initiative.loanOffer.ask": "Ask how much you'll have to pay back",
    "npc.initiative.loanOffer.answer.terms": "“How much, in the end?”\n\n{name} turns the sheet over and puts a finger on one line.\n\n“{amount} now. {owed} to pay back, within {days} days. Not a token more, not a day more.”\n“And if I'm late?”\n“Then we'll be watching for each other in the corridors. Which is exactly what I'd like to avoid.”",
    "npc.initiative.loanOffer.decline": "Do not borrow",
    "npc.initiative.loanOffer.resultTitle": "Private debt",
    "npc.initiative.loanOffer.result.accept": "{name} counts out {amount} tokens on a flat surface and shows you the total owed: {owed}.\n\n— Check it. I'd rather argue about a number now than later.\n\nYou count together. When you take the money, they keep the paper, neatly folded.",
    "npc.initiative.loanOffer.result.decline": "You decline the loan. {name} puts away the tokens.\n\n— It was an offer, not an order.\n\nThe little ledger snaps shut.\n— And don't think I'm offended. I quite like my tokens staying in my pocket too.",
    "npc.initiative.callFavor.title": "A favour called in",
    "npc.initiative.callFavor.scene@hard": "{name} blocks the exit before you've taken three steps.\n\n\"The favour. It's today. Crates to move, an hour.\"\n\"Right now?\"\n\"Right now. You thought I'd forgotten? I forget nothing. It's my only virtue.\"\n\nA thumb jerks at the crates.\n\n\"You coming, or do I tell the whole passage how you pay your debts?\"",
    "npc.initiative.callFavor.scene@soft": "{name} catches up with you, embarrassed, rubbing their hands on their apron.\n\n\"I don't like asking. But you remember the favour? I've got crates to move, and my back won't any more.\"\n\"Today?\"\n\"If you can. An hour, no more. If you can't, I'll understand. I'll find someone.\"\n\nYou can tell they won't.",
    "npc.initiative.callFavor.scene": "{name} finds you just as you're about to leave.\n\n— Remember that favour? I've got crates to move. One hour, not the whole day.\n— Today?\n— Yes. I'd rather have asked yesterday, but yesterday I didn't know they'd leave me all this mess.\n\nThey glance at the crates, then at you.\n\n— I can carry them with somebody. I can't make them vanish by staring at them. Coming?",
    "npc.initiative.callFavor.accept": "Give them an hour",
    "npc.initiative.callFavor.refuse": "Refuse to do the favour",
    "npc.initiative.callFavor.resultTitle": "The favour",
    "npc.initiative.callFavor.result.accept": "You spend an hour carrying crates with {name}. The last is heavier than promised.\n\n— Forgot about that one.\n— Of course you did.\n— You can tell me off. Just put it down first.\n\nThe thanks are brief. Favours still owed: {favors}.",
    "npc.initiative.callFavor.result.refuse": "You refuse. {name} stands before the crates without speaking for a moment.\n\n— I'll find another way, then.\n\nThe answer is calm. What follows is not.\n\n— Next time you tell me I can count on you, I'll know what that means.\n\nFavours still owed: {favors}.",
    "npc.initiative.debtDemand.title": "A debt has a face",
    "npc.initiative.debtDemand.scene@hard": "{name} slaps a scrap of paper against your chest: {amount} tokens.\n\n\"Can you read? Then read.\"\n\"You could have asked me another way.\"\n\"I did ask another way. Twice. In my head I even asked politely.\"\n\nThe paper stays pressed there, a little too hard.\n\n\"So now you tell me what you plan to do. And you tell me fast.\"",
    "npc.initiative.debtDemand.scene@soft": "{name} comes up to you twisting a scrap of paper, not daring to unfold it straight away. On it: {amount} tokens.\n\n\"Sorry. I hate doing this.\"\n\"You could have mentioned it before.\"\n\"I know. I tried three times. I never managed to finish the sentence.\"\n\nThe paper shakes a little.\n\n\"It's just… I need it too. Do you think you can?\"",
    "npc.initiative.debtDemand.scene": "{name} stops you halfway down the passage and shows you a number scrawled on a scrap of paper: {amount} tokens.\n\n— Does that mean anything to you?\n— You could have asked me differently.\n— I could. I've been repeating that sum to myself often enough already.\n\nThe paper is folded, then opened again.\n\n— I just want to know what you intend to do. I've got days to plan as well, you know.",
    "npc.initiative.debtDemand.pay": "Pay what you can ({amount} tokens)",
    "npc.initiative.debtDemand.extend": "Ask for more time",
    "npc.initiative.debtDemand.refuse": "Say you won't pay",
    "npc.initiative.debtDemand.resultTitle": "Private debt",
    "npc.initiative.debtDemand.result.gone": "{name} checks the ledger, turns two pages and goes back.\n\n— Wait. No... it's already settled.\n\nYou let the silence stretch a little.\n\n— Right. I got it wrong. You don't have to look at me like that. I'm admitting it.\n\nNo debt remains.",
    "npc.initiative.debtDemand.result.partial": "You pay {paid} tokens. {name} lines them up before closing their fist.\n\n— All right. I'll take what you can give today.\n— And the rest?\n— The rest still exists. Want me to pretend I forgot it?\n\nYou still owe {remaining} tokens.",
    "npc.initiative.debtDemand.result.paid": "You hand over {paid} tokens to {name}. They count them twice, slowly.\n\n— Right. That's everything.\n\nYou wait for something more.\n\n— What? Want a speech? We're square.",
    "npc.initiative.debtDemand.result.extended": "You ask for another two days. {name} takes a moment, then pulls out the creased paper.\n\n— Forty-eight hours. And one more token for the delay.\n— You could at least trust me.\n— I trust you enough to wait. Not enough to stop counting.\n\nThe total now owed is {amount} tokens.",
    "npc.initiative.debtDemand.answer.extensionRefused": "You ask for time. {name} shakes their head before you've finished.\n\n— No. You've already had more time.\n— I'm not asking you to give me the money.\n— Neither am I. I'm asking you to pay it.",
    "npc.initiative.debtDemand.result.refuse": "You announce that you won't pay. {name} studies you, as though waiting for the words 'not yet'.\n\n— You can refuse to talk to me. You can refuse to look at me. That doesn't make the tokens disappear.\n\nThey fold the paper very carefully.",
    "npc.initiative.grudge.title": "Not forgotten",
    "npc.initiative.grudge.scene@hard": "{name} walks into you, on purpose, shoulder to shoulder.\n\n\"Well. You.\"\n\"What do you want?\"\n\"Nothing. I just wanted to see if you still look at the floor when you pass me.\"\n\nYou open your mouth. They cut you off.\n\n\"Keep your excuses. I remember what you did. And I'll remember it a long time, believe me. It's all I've got to do in the evenings.\"\n\nThey stay planted in front of you, waiting for you to be the first to step aside.",
    "npc.initiative.grudge.scene@soft": "{name} stops in front of you, and you see their eyes are red.\n\n\"Can I talk to you? Just a minute.\"\n\"Go on.\"\n\"I can't move on. I've tried. I tell myself you must have had your reasons, and then I remember what you did, and it starts all over again.\"\n\nA hand quickly wipes an eye.\n\n\"I don't want to shout at you. I'd just like to understand. Do you even remember it?\"",
    "npc.initiative.grudge.scene": "{name} blocks your way without raising their voice.\n\n— Can I ask you something?\n— Go ahead.\n— When you walk past me, what do you think? That we've forgotten?\n\nYou start to answer, but a gesture stops you.\n\n— No, wait. I don't want a pretty explanation. I just want to know whether you remember what you did.\n\nThey wait. For them, this did not end when you stopped talking about it.",
    "npc.initiative.grudge.memory": "What still rankles: {memory}.",
    "npc.initiative.grudge.apologize": "Acknowledge it and apologize",
    "npc.initiative.grudge.dismiss": "Tell them to get over it",
    "npc.initiative.grudge.resultTitle": "An old grievance",
    "npc.initiative.grudge.result.apologize": "You apologise without trying to explain why the other person ought to understand. {name} listens, then looks away.\n\n— Thank you for saying it.\n\nYou ask whether that helps.\n\n— Not today. But it was worse when you acted like nothing had happened.",
    "npc.initiative.grudge.result.dismiss": "You tell {name} to stop dragging up the past.\n\n— Oh. Right. So I should also choose when it's convenient for me to remember it?\n\nYou shrug. The next words come quietly:\n\n— I still thought you might be willing to hear me. Now I know.\n\nThey leave without asking for another explanation.",
    "npc.initiative.sexualApproach.title": "A direct invitation",
    "npc.initiative.sexualApproach.scene.compulsion": "{name} approaches without taking time to invent an introduction.\n\n— I know, this is sudden. But I keep wondering whether you look at me the same way I look at you.\n\nA smile comes a little too quickly.\n\n— If you'd like to, we could find some privacy. Now or another time, whichever suits you.\n\nThey wait for an answer without pretending they came to discuss something else.",
    "npc.initiative.sexualApproach.scene.desire": "{name} stops near you, watches the others move away, then looks back at your face.\n\n— I had something perfectly ordinary to talk about. I've forgotten what.\n\nA smile, more serious this time.\n\n— I'd like to be alone with you for a while. Would you want to find somewhere quiet together?\n\nThe invitation stands without a demand.",
    "npc.initiative.sexualApproach.acceptNow": "Go with {name} now",
    "npc.initiative.sexualApproach.acceptLater": "Agree to meet later",
    "npc.initiative.sexualApproach.later": "Suggest another time",
    "npc.initiative.sexualApproach.decline": "Decline",
    "npc.initiative.sexualApproach.resultTitle": "An invitation",
    "npc.initiative.sexualApproach.result.scheduled": "You agree to meet. They check the place and time once more: {place}, {date}, at {time}.\n\n— Right. I'll try not to show up half an hour early.\n\nThe appointment is set and added to your tasks. The rest can be decided together when the time comes.",
    "npc.initiative.sexualApproach.result.scheduleFailed": "You look for a time to meet, but each possibility runs into another obligation.\n\n— Our days are doing this on purpose, they say with a tired smile.\n\nYou cannot fix a date. The interest is there, but nothing has been scheduled.",
    "npc.initiative.sexualApproach.result.decline": "You decline the invitation. {name} looks down for a moment, then nods.\n\n— All right. I came to ask, not to talk you into it at any cost.\n\nThey move aside to let you pass.",
    "npc.initiative.romanticApproach.title": "They came looking for you",
    "npc.initiative.romanticApproach.scene@hard": "{name} plants themselves in front of you, arms crossed, as if for a negotiation.\n\n\"Right. I'm not going to beat about the bush, I hate that.\"\n\"I'm listening.\"\n\"I like you. I'd like to spend time with you. Just us. Not between two chores.\"\n\nThe chin lifts, a little too high to be entirely sure of itself.\n\n\"There. It's said. You answer yes or no, and we move on.\"",
    "npc.initiative.romanticApproach.scene@soft": "{name} has been waiting near the passage for a while, judging by the way they jump when they see you.\n\n\"Oh. Hello. I… I'd prepared something better.\"\n\"I'm listening.\"\n\"I'd like to spend time with you. Just the two of us. If you'd like. If not, we forget it, I promise I won't be weird afterwards.\"\n\nA nervous laugh.\n\n\"Well, a bit weird. But not for long.\"",
    "npc.initiative.romanticApproach.scene": "{name} catches up with you, loses the opening sentence and starts again.\n\n— I had a question. No, actually, a suggestion.\n— I'm listening.\n— I'd like to spend time with you. Just the two of us. Not five minutes between chores in a corridor.\n\nA pause. They study their hands as though the next words might be written there.\n\n— You can say no. I just wanted to know if you'd enjoy it too.",
    "npc.initiative.romanticApproach.accept": "Accept",
    "npc.initiative.romanticApproach.decline": "Decline gently",
    "npc.initiative.romanticApproach.resultTitle": "A personal invitation",
    "npc.initiative.romanticApproach.result.scheduled": "You agree. The date is set for {place}, {date}, at {time}.\n\n— Really? Right. Sorry, I heard you the first time.\n\nThe smile arrives a moment late. The appointment is added to your tasks; you can meet without rushing.",
    "npc.initiative.romanticApproach.result.scheduleFailed": "You agree to meet, then compare the times when you might both be free.\n\n— Can't do that one. And the next?\n— No luck either.\n\nA disappointed laugh escapes.\n\n— We're not very good at getting started, are we?\n\nNo appointment can be scheduled. You part without a definite date.",
    "npc.initiative.romanticApproach.result.decline": "You gently refuse. {name} nods before you've quite finished.\n\n— Yes. All right. Thank you for not making me guess for days.\n\nThey try to smile and only half succeed.\n\n— I'll feel foolish for a bit. It'll pass.",
    "npc.initiative.gift.food": "one food ration",
    "npc.initiative.gift.water": "one flask of water",
    "npc.initiative.gift.tokens": "{amount} tokens",
    "npc.memory.romanticApproachDeclined": "the moment you turned down their personal invitation",
    "npc.initiative.coercion.title": "A refusal that does not end it",
    "npc.initiative.coercion.scene.retaliation": "Your refusal has barely been spoken. {name} goes still.\n\n— Fine. At least I know what you think of me.\n— That's not what I said.\n— It amounts to the same thing to me.\n\nThey glance around to check who might have heard.\n\n— Don't be surprised if I remember this conversation.\n\nThis is no longer an invitation. You said no, and now they want you to regret it.",
    "npc.initiative.coercion.scene.manipulation": "{name} stays close after your refusal.\n\n— I've been there for you. And now when I ask for something...\n— I answered you.\n— I know. I heard.\n\nBut they go on, more quietly:\n\n— Could you at least try to understand how this feels? Just five minutes.\n\nYou recognise the same demand under different words. Your answer has not changed.",
    "npc.initiative.coercion.scene.blackmail": "{name} waits for passers-by to move away before speaking again.\n\n— You can refuse. But you know how stories spread here. A word in the right place and people start asking questions.\n— Are you threatening me?\n— I'm telling you what might happen.\n\nThey try to smile.\n\n— We could avoid all of that.\n\nYour refusal is now an excuse for a threat, not a discussion.",
    "npc.initiative.coercion.scene.intimidation": "{name} steps into your path as you try to leave.\n\n— Wait. I'm not finished.\n— I am.\n\nThey don't move aside.\n\n— You could at least look at me while I speak.\n\nYou repeat that you're leaving. What holds you here isn't an argument; it's somebody determined to occupy the space in front of you.",
    "npc.initiative.coercion.scene.force": "You step back to leave. {name} grabs your arm.\n\n— Let go.\n— Two seconds, just listen—\n— Let go.\n\nTheir grip tightens when you try to pull free. They keep talking, but you are already concentrating on getting your arm back.",
    "npc.initiative.coercion.leave": "Refuse again and leave",
    "npc.initiative.coercion.stand": "Hold your ground [Willpower {value}]",
    "npc.initiative.coercion.defuse": "Try to defuse the pressure [Persuasion {value}]",
    "npc.initiative.coercion.counter": "Threaten them back [Intimidation {value}]",
    "npc.initiative.coercion.resist": "Break free [Combat {combat} / Strength {strength}]",
    "npc.initiative.coercion.yield": "Give in to the pressure",
    "npc.initiative.coercion.resultTitle": "Pressure after refusal",
    "npc.initiative.coercion.result.leave": "You repeat your refusal and walk past {name} without stopping.\n\n— We'll talk about this again, they call.\n\nYou don't answer. The conversation is over for you even if they clearly haven't accepted your decision. You get away.",
    "npc.initiative.coercion.result.defuseSuccess": "You maintain your refusal without trying to wound {name} in return.\n\n— I heard you. I don't want this. And I won't change my answer just to spare you disappointment.\n\nThey breathe out loudly and step aside.\n\n— All right. I'll stop.\n\nThe pressure ends. That doesn't erase how it began.",
    "npc.initiative.coercion.result.defuseFailure": "You try to calm {name}, but each sentence becomes another reason for them to argue.\n\n— Then at least tell me why.\n— I've already said no.\n— That's not an explanation.\n\nYou end the conversation and walk away despite the accusations. They have not obtained your agreement.",
    "npc.initiative.coercion.result.counterSuccess": "You answer the threat with one of your own. {name} stops and takes a step back.\n\n— Fine. I see we're not going to talk today.\n\nYou don't prolong the confrontation. They let you through, face tight. The balance of power has shifted; trust has not.",
    "npc.initiative.coercion.result.counterFailure": "You threaten them in return. {name} does not move back.\n\n— You really think that scares me?\n\nThe words grow harsher. For a moment each of you seems to be waiting for the other to make a move. You finally separate without agreement, angrier than before.",
    "npc.initiative.coercion.result.resistSuccess": "You wrench your arm free. {name} takes half a step after you, then stops.\n\n— Don't touch me again.\n\nThey do not follow. You back away until you can turn without offering another grip, then leave. The unwanted contact ends.",
    "npc.initiative.coercion.result.resistFailure": "You try to break free, but the grip holds and the struggle leaves you injured.\n\n— Stop!\n\nYou finally pull your arm out of their reach and leave. They stay where they are. Long after you get away, you're still shaken by what happened.",
    "npc.initiative.coercion.result.standSuccess": "You remain where you are and repeat, clearly:\n\n— I said no.\n\n{name} searches for another answer, then looks away.\n\n— Right. I heard you.\n\nThey step back. The anger remains, but the pressure stops and you can leave.",
    "npc.initiative.coercion.result.standFailure": "You hold your ground, though your voice trembles.\n\n— No. I don't want this.\n\nThe answer brings more accusations. You manage to leave, but their words keep returning after the encounter is over. You did not yield.",
    "npc.initiative.coercion.result.yield": "You finally agree because you're afraid of what will happen if you keep refusing. It is not what you want.\n\nAn hour later, you're alone. The first thing you do is check that the other person has gone. What happened was not freely agreed to, and the fear has not gone away.",
    "npc.memory.sexualBoundaryDefied": "your refusal to give in to their pressure",
    "npc.memory.playerYieldedToCoercion": "the time pressure made you give in",
    "npc.memory.sexualApproachDeclined": "the invitation you declined without humiliating them",
    "npc.memory.dateAgreed": "the private meeting you agreed to share",
    "npc.memory.hurt": "something you did to them",
    "npc.memory.cruelJoke": "the cruel joke you made at their expense",
    "npc.memory.insult": "the insult you threw at them",
    "npc.memory.spatOn": "the moment you spat in their face",
    "npc.memory.intimidated": "the time you tried to scare them into doing what you wanted",
    "npc.memory.extorted": "the tokens you tried to take from them by force",
    "npc.memory.scammed": "the swindle you tried to pull on them",
    "npc.memory.targetedByRumor": "the rumour you spread about them",
    "npc.memory.pickpocketed": "your hand, caught in their pocket",
    "npc.memory.favorRefused": "the favour you refused to honour",
    "npc.memory.debtRefused": "the debt you openly refused to pay",
    "npc.memory.grudgeDismissed": "the time you dismissed their grievance",
    "people.materialSigns": "Material signs",
    "npc.economy.sign.broke.plain": "Patches on patches, a strap replaced with string: the little compromises of someone starting to run out of everything.",
    "npc.economy.sign.broke.appraisal": "Nothing in that kit is worth much: it's all worn, kept only because it still works. Selling anything now would mean cutting off an arm.",
    "npc.economy.sign.broke.streetwise": "Prices get read from a distance, before going anywhere near the stalls, and a hand keeps going back to pat an almost empty token pouch.",
    "npc.economy.sign.broke.preservation": "Their ration wrapping has been reused too many times, and there is no sign of a spare flask or properly stored food.",
    "npc.economy.sign.broke.crafting": "The repairs on their boots, bag and tools are emergency patches: enough to keep using them, not enough to make them sound.",
    "npc.economy.sign.flush.plain": "By Bastion standards, it's almost luxury: fewer desperate repairs, cleaner gear, and no hand clenched tight around what's theirs.",
    "npc.economy.sign.flush.appraisal": "Several of the things carried here are nicer than they need to be and would fetch real tokens. This isn't someone living off their last useful possession.",
    "npc.economy.sign.flush.streetwise": "No anxious glance at the prices when passing the stalls, none of that reflex people have when they count every token before nightfall.",
    "npc.economy.sign.flush.preservation": "Their food and water are kept with the care of someone who still has reserves rather than only the next mouthful.",
    "npc.economy.sign.flush.crafting": "Recent repairs hold with proper fastenings and decent material, not whatever was lying on the ground. Someone could afford to choose.",
    "npc.initiative.requestHelp.title": "A quiet request",
    "npc.initiative.requestHelp.scene": "{name} catches you in a passage where nobody lingers.\n\n— I'm going to ask you something rather humiliating.\n— What?\n— For help. I haven't got enough to get by right now.\n\nThe words come too quickly. Then they try again, more calmly:\n\n— I'm not asking you to solve my whole life. Just help me through this once. You can say no.",
    "npc.initiative.requestHelp.scene.ordinary": "{name} catches you in a passage where nobody lingers.\n\n— I'm going to ask you something rather humiliating.\n— What?\n— For help. I haven't got enough to get by right now.\n\nThe words come too quickly. Then they try again, more calmly:\n\n— I'm not asking you to solve my whole life. Just help me through this once. You can say no.",
    "npc.initiative.requestHelp.scene.sabotage": "{name} waves you aside.\n\n— Ever since the sabotage, I've been chasing what went missing. Every time I sort one thing, another runs out.\n\nYou ask what is needed.\n\n— Enough for the next few days. I know that doesn't explain how it happened.\n\nThey glance over a shoulder, then add:\n— I don't want everyone asking me to tell the story again. Can you help?",
    "npc.initiative.requestHelp.scene.burnerTribute": "{name} stops you with a few quiet words.\n\n— The Burners' tribute, you know... We all did the sums. Mine don't work anymore.\n\nYou ask what's missing.\n\n— What I need for the days ahead. And please don't tell me I should have planned better. I've heard it already.\n\nThey untie and retie a piece of string around an empty package.\n\n— If you can help, say so. If not, I'll look elsewhere.",
    "npc.initiative.requestHelp.give.tokens": "Give {amount} token(s)",
    "npc.initiative.requestHelp.give.food": "Give a food ration",
    "npc.initiative.requestHelp.give.water": "Give a water flask",
    "npc.initiative.requestHelp.refuse": "Refuse",
    "npc.initiative.requestHelp.cannot": "Say you cannot spare it",
    "npc.initiative.requestHelp.resultTitle": "A debt without a ledger",
    "npc.initiative.requestHelp.result.give": "You hand {gift} to {name}. They stare at what they're holding for a moment.\n\n— Thank you. I was hoping for luck, not such a quick answer.\n\nThey put it away carefully.\n\n— I'll give you something back when I can. Not today, I'd rather say that plainly.",
    "npc.initiative.requestHelp.result.refuse": "You refuse. {name} nods almost at once.\n\n— Yes. I understand.\n\nThey take a step to leave, then correct themselves.\n\n— Well, no. I'd have liked a different answer. But I'm not going to lecture you.\n\nThey leave without pressing you further.",
    "npc.initiative.requestHelp.result.unable": "You check your supplies. There is not enough to give what was requested.\n\n{name} watches, then gently shakes their head.\n\n— Don't empty your bag just to prove you've got nothing.\n\nYou put your things away.",
    "npc.initiative.repayHelp.title": "Something returned",
    "npc.initiative.repayHelp.scene": "{name} approaches carrying a small bundle that has clearly been opened and closed several times.\n\n— Remember when you helped me out?\n— Yes.\n— I said I wouldn't forget.\n\nThey turn the bundle over in their hands.\n\n— Here. I don't know if it's exactly what you expected. But I'd like to return something before I end up in trouble again.",
    "npc.initiative.repayHelp.accept": "Accept what they're giving back",
    "npc.initiative.repayHelp.waive": "Tell them to keep it",
    "npc.initiative.repayHelp.resultTitle": "Repayment",
    "npc.initiative.repayHelp.result.accept": "{name} gives you {gift}. You accept.\n\n— Good, they breathe out. I can stop doing that calculation in my head whenever I see you.\n\nA handshake, then a short laugh.\n\n— Maybe next time we can talk about something else?",
    "npc.initiative.repayHelp.result.waive": "You tell {name} to keep what they offered.\n\n— No, I promised I'd return—\n— I know. Keep it.\n\nThey look at you for a long moment and put the bundle away.\n\n— All right. I'll try not to turn that into another debt.",
    "npc.initiative.repayHelp.result.delayed": "{name} opens the bundle. What should have been there is gone, or cannot be spared after all.\n\n— No. Wait. I was sure I'd put it here.\n\nYou wait while they search through everything a second time.\n\n— Sorry. I'll come back when I can really return something.",

});

/* Runtime romance rendezvous. */
Object.assign(setup.translations.en, {
    "romance.date.task.title": "Rendezvous with {name}",
    "romance.date.task.description": "Meet {name} at {place} on {date} at {time}. You may arrive up to one hour early.",
    "romance.date.scheduled": "\"Not between two doors, like thieves. A proper date.\" {name} has clearly thought about this already: {place}, {date} at {time}. The appointment has been added to your tasks.",
    "romance.date.immediate": "\"Another day?\" {name} looks at the wall, the ceiling, then you. \"Around here, people who put things off get buried with their plans.\"",
    "romance.date.scheduleFailed": "You both want to meet again, but no workable time can be found in the next few days.",
    "romance.date.unavailable": "This cannot turn into an intimate encounter.",
    "romance.date.meetAction": "Meet {name} for your rendezvous",
    "romance.intimacy.title": "Intimate encounter — {name}",
    "romance.intimacy.note": "A consensual encounter between adults. You can slow down, change the tone or stop at any time.",
    "romance.intimacy.intro.immediate.1": "{name} has no patience for a formal appointment. Once there is privacy, the distance between you disappears quickly.",
    "romance.intimacy.intro.immediate.2": "There is little ceremony to it. What matters now is how well you read each other as the encounter becomes more intense.",
    "romance.intimacy.intro.planned.1": "You meet {name} as arranged. For once, neither of you has to pretend the meeting happened by accident.",
    "romance.intimacy.intro.planned.2": "The conversation does not stay innocent for long. When you finally find some privacy, the rest depends on how you handle the moment.",
    "romance.intimacy.stage.opening": "You are close enough that the next gesture will decide the tone of the encounter.",
    "romance.intimacy.stage.close": "The hesitation is fading. Each reaction tells you whether to lead, follow or change pace.",
    "romance.intimacy.stage.rhythm": "A rhythm has formed between you. Small changes now carry much more weight.",
    "romance.intimacy.stage.intense": "The encounter has become harder and more intense. Pleasure, discomfort and trust are much closer together now.",
    "romance.intimacy.stage.check": "You slow down enough to read the other person clearly before deciding whether to continue.",
    "romance.intimacy.feedback.gentle": "The gentler pace is welcomed; their body language visibly relaxes.",
    "romance.intimacy.feedback.boundary": "That was too much. Their body tightens and the limit is unmistakable.",
    "romance.intimacy.feedback.intense": "The stronger intensity gets an immediate, enthusiastic response.",
    "romance.intimacy.feedback.restless": "Too much tenderness seems to frustrate them; they want something more direct.",
    "romance.intimacy.feedback.balanced": "They stay with you, responding clearly enough to guide what comes next.",
    "romance.intimacy.feedback.listening": "You give them room to guide you. The tension settles as you adjust.",
    "romance.intimacy.feedback.selfish": "You focus mostly on yourself. They notice that their reactions have become secondary.",
    "romance.intimacy.feedback.takeover": "Their impatience turns into initiative; they take control and set a more forceful pace.",
    "romance.intimacy.prompt": "How do you continue?",
    "romance.intimacy.action.tender": "Keep it gentle and attentive",
    "romance.intimacy.action.listen": "Let them guide the pace",
    "romance.intimacy.action.balanced": "Take the lead while watching their reactions",
    "romance.intimacy.action.rough": "Make the encounter more intense",
    "romance.intimacy.action.selfish": "Focus on your own pleasure",
    "romance.intimacy.action.stop": "Stop the encounter",
    "romance.intimacy.meter.tension": "Tension",
    "romance.intimacy.meter.partnerPleasure": "Their pleasure",
    "romance.intimacy.meter.arousal": "Arousal",
    "romance.intimacy.meter.pain": "Pain",
    "romance.intimacy.meter.playerPleasure": "Your pleasure",
    "romance.intimacy.tension.stressed": "Stressed",
    "romance.intimacy.tension.restless": "Restless",
    "romance.intimacy.tension.calm": "Calm",
    "romance.intimacy.ended": "Encounter ended",
    "romance.intimacy.ending.shared": "You read each other well enough that the encounter ends with both of you satisfied and visibly closer.",
    "romance.intimacy.ending.partner": "You find what works for them. They finish the encounter deeply satisfied.",
    "romance.intimacy.ending.player": "You reach your own peak first. The moment remains intimate, though uneven.",
    "romance.intimacy.ending.selfish": "You chase your own satisfaction while barely reading theirs. The distance afterward is obvious.",
    "romance.intimacy.ending.pain": "The encounter goes too far. Pain overwhelms everything else and the moment ends abruptly.",
    "romance.intimacy.ending.boundary": "Their stress becomes too strong. They push the encounter to a stop.",
    "romance.intimacy.ending.angry": "Frustration turns openly angry and the encounter ends badly.",
    "romance.intimacy.ending.stop": "You stop before either of you crosses a limit. The encounter ends without forcing the moment further.",
    "romance.intimacy.close": "Close"
});

/* v0.4.3: the same social reaction from a harsh or a gentle resident, see
 * setup.SocialActions.toneLine. Everyone else keeps the lines above. */
setup.SocialActions.TONE_LINES = setup.SocialActions.TONE_LINES || {};
setup.SocialActions.TONE_LINES.en = {
    complimentGood: {
        hard: [
            "\"Yeah. I know.\" Then a crooked smile, meant to be out of your sight.",
            "\"Not so loud, people will think I'm nice.\" The compliment is kept all the same."
        ],
        soft: [
            "\"Really?\" A hand rests on your arm, just for a second. \"You know, nobody's told me that in a long time.\"",
            "\"Thank you. And you, does anyone ever tell you?\" It's a real question. The answer is awaited."
        ]
    },
    complimentBad: {
        hard: [
            "\"Keep your ointment. I'm not burned.\"",
            "\"Last one who talked to me like that wanted my boots. What do you want?\""
        ],
        soft: [
            "\"That's kind. But you don't mean it, and it shows. It's all right.\"",
            "An awkward smile, looking for somewhere to land. \"I never know what to say to that. Can we pretend you didn't?\""
        ]
    },
    friendlyGood: {
        hard: [
            "\"What?\" Then, a notch lower: \"Oh. Hello. Thought you'd come to ask for something.\"",
            "A jerk of the chin. In this part of the Bastion, that counts as an embrace."
        ],
        soft: [
            "\"Oh, hello! Have you eaten, at least?\" That comes before anything else.",
            "The greeting is returned with both hands. One of them was holding a bowl; half of it is left."
        ]
    },
    friendlyBad: {
        hard: [
            "\"Do we know each other? No. So put your hand away.\"",
            "Your gesture is looked up and down, like a stain. \"You done?\""
        ],
        soft: [
            "\"Sorry. Not today. It isn't you.\" Maybe it is, a little.",
            "A smile apologises on your behalf, then turns gently to something else."
        ]
    },
    hugGood: {
        hard: [
            "The hug feels like a wrestling hold. Two slaps on the back that could loosen a lung. \"There. Don't make a habit of it.\"",
            "\"Tell anyone about this and I'll say you were crying.\" Yet you're not the last one to let go."
        ],
        soft: [
            "You're held the way a child is tucked in. \"There. You're shaking. Did you know you were shaking?\"",
            "A cheek against your shoulder, a long breath. \"A bit longer. Please. No one's looking.\""
        ]
    },
    hugBad: {
        hard: [
            "\"Touch me and I break a finger. You pick which.\"",
            "A flat palm on your chest keeps you off. It stays there until you understand."
        ],
        soft: [
            "\"No. Sorry, it's not about you. I can't stand being touched.\" You get a smile instead.",
            "Your arms are stopped halfway, not roughly, and put back where they were. \"I'd rather we talked.\""
        ]
    },
    flirtGood: {
        hard: [
            "\"You've been circling for ten minutes. Get to the point. I like you.\"",
            "\"You've got nerve. Or bad eyesight.\" You're looked over, unhurriedly. \"Either way, go on.\""
        ],
        soft: [
            "\"Oh. You... you mean me?\" A quick look behind, just to check. There's no one else.",
            "\"If I answer right now I'll say something stupid.\" Scarlet to the ears. \"But yes. Me too.\""
        ]
    },
    flirtBad: {
        hard: [
            "\"Not for a week's rations.\" A pause. \"Not for two, either.\"",
            "\"No. Try it again and I'll say it louder, so everyone can enjoy it.\""
        ],
        soft: [
            "\"That's sweet, truly. But I'd be lying to you, and you deserve better than a lie.\"",
            "\"No... not like that.\" Fingers twist the end of a sleeve. \"You're not angry with me?\""
        ]
    },
    dateGood: {
        hard: [
            "\"Fine. But if you're late, I leave. And I eat your share.\"",
            "\"A date. Here. Have you seen this place?\" A short, rough laugh. \"Yes. Of course, yes.\""
        ],
        soft: [
            "\"Yes!\" Too fast, too loud. A hand over the mouth. \"I mean... yes. Gladly.\"",
            "\"I'll have to find a shirt without holes.\" A smile. \"Or with holes in the right places. Yes, I'll come.\""
        ]
    },
    dateBad: {
        hard: [
            "\"You and me?\" The laugh comes by itself, and it isn't a kind one. \"No. But thanks, I needed that.\"",
            "\"I get one free evening a week. I'm not wasting it.\""
        ],
        soft: [
            "\"It must have taken courage to ask.\" A silence. \"It's no. I'm sad to be the one saying it.\"",
            "\"Stay someone I can talk to instead. I don't have that many.\""
        ]
    },
    kissGood: {
        hard: [
            "\"Shut up and come here.\" A fistful of your collar, and the matter is settled.",
            "The kiss knocks teeth a little. \"Ow.\" A curse, a laugh. \"Again. Better than that.\""
        ],
        soft: [
            "\"Yes.\" A hand touches your cheek before the kiss, as if to make sure you're really there.",
            "\"Yes, I'd like that.\" The kiss tastes of ash and soup. Neither of you complains."
        ]
    },
    kissBad: {
        hard: [
            "\"Back off.\" Two words. You back off.",
            "\"No. What did you think? That I said hello, so you'd won?\""
        ],
        soft: [
            "Two fingers on your lips stop you. \"No. Not that. We were fine, just talking.\"",
            "\"No.\" The voice cracks a little. \"Don't take it badly. But no.\" You stay where you are."
        ]
    },
    jokeGreat: {
        hard: [
            "A bark of laughter, a punch on your shoulder. \"You idiot.\" Clearly a compliment. The shoulder has doubts.",
            "\"Damn, that's a good one. I'm telling it tomorrow, and I'm saying it's mine.\""
        ],
        soft: [
            "The laughter ends in tears. \"Stop, my stomach hurts.\" A wrist wipes them away. \"Thank you. It's been a while.\"",
            "\"Oh, that's mean!\" And the giggles start all over again, a hand on your arm for balance."
        ]
    },
    jokeFlat: {
        hard: [
            "\"I've buried funnier people than you.\"",
            "\"Tell it to the guards. They'll lock you up and we'll get some peace.\""
        ],
        soft: [
            "\"Wait, I'll get it.\" An honest effort, brow furrowed. \"No. But you told it well.\"",
            "A little laugh arrives, too late and a touch too polite. \"It's the thought that counts.\""
        ]
    },
    jokeHurt: {
        hard: [
            "\"Say it again.\" Very calm. \"Go on. Say it again, looking at me.\" You don't.",
            "\"You're lucky I'm in a good mood.\" Nothing on that face looks like a good mood."
        ],
        soft: [
            "\"Oh.\" Eyes down. \"I didn't think you saw me like that.\"",
            "A nod, several of them, too fast. \"No, no, it's funny. It's just me.\" It isn't funny, and the fault is yours."
        ]
    },
    badJokeOffended: {
        hard: [
            "\"Say again?\" The sleeves go up, one after the other. \"I'm hard of hearing on this side.\"",
            "\"One day somebody will make you swallow that tongue. I hope I get a front seat.\""
        ],
        soft: [
            "\"Why do you say things like that?\" It isn't even a reproach. The question is real.",
            "The mouth opens, closes. \"I liked you, you know.\" Past tense."
        ]
    },
    insult: {
        hard: [
            "\"That all you've got? My mother did better over breakfast.\"",
            "A gob of spit lands an inch from your feet. \"And you're the shit the Rondes leave behind.\""
        ],
        soft: [
            "At first, nothing. Then: \"You must be having a rotten day.\" There's no irony in it, which makes it hard to take.",
            "\"All right.\" The hands look for something to tidy and find nothing. \"All right.\""
        ]
    },
    spit: {
        hard: [
            "A thumb wipes off the spit, then the thumb is wiped on your sleeve. \"I'll find you.\"",
            "\"Good.\" A smile that's all teeth. \"Now I know where we stand.\" No backward glance."
        ],
        soft: [
            "The eyes fill before the hand has finished wiping. A quick exit, so you don't get to enjoy it.",
            "\"I never did anything to you.\" A sleeve across the cheek, one step away, then another. \"Not once.\""
        ]
    },
    intimidateSuccess: {
        hard: [
            "\"All right, all right.\" The fists stay closed, but they stay down. \"Talk. Quickly, before I change my mind.\"",
            "A sneer that rings hollow. \"You win. Today. What do you want?\""
        ],
        soft: [
            "\"You don't need to do that.\" The hands are shaking. \"You could have just asked. Tell me what you want.\"",
            "The shoulders fold in, as if under a downpour. \"Yes. All right. Whatever you want. Just don't shout.\""
        ]
    },
    intimidateFailure: {
        hard: [
            "\"Come closer.\" The fingers beckon, politely. \"No? That's what I thought.\"",
            "\"My soup scared me more this morning.\""
        ],
        soft: [
            "\"You're not like that.\" The voice is quite steady. \"And if you are, it's still no.\"",
            "The fear shows. The feet, though, don't move. \"No. I feel sorry for you, but no.\""
        ]
    },
    extortSuccess: {
        hard: [
            "{amount} tokens smack into your palm. \"Spend them soon. You never know what might happen to you.\"",
            "\"{amount} tokens. I'm counting them in front of you, so we agree on what you owe me.\""
        ],
        soft: [
            "{amount} tokens, still warm from being held so long. \"That was for food. But take it.\"",
            "\"{amount} tokens.\" Barely a voice. \"If you really need them, good. If not, I hope you sleep badly.\""
        ]
    },
    extortFailure: {
        hard: [
            "\"Come and get them.\" Arms wide, pockets in plain view. You don't.",
            "\"Wrong door for a shakedown. Around here, that's my line.\""
        ],
        soft: [
            "\"No. There are people counting on these tokens.\" The chin trembles; the answer doesn't.",
            "\"If you're hungry, say so. But like this, you get nothing.\""
        ]
    },
    scamFailure: {
        hard: [
            "\"I sold that same story ten years ago. Mine held together.\"",
            "Three slow claps. \"Now get lost, before I call someone with less of a sense of humour.\""
        ],
        soft: [
            "\"I wanted to believe you.\" The tokens go back in the purse, one by one. \"I really did.\"",
            "\"You're a bad liar.\" It's said almost tenderly. \"That's rather a good sign, you know.\""
        ]
    },
    pickpocketFailure: {
        hard: [
            "Your wrist is twisted before you reach the bottom of the pocket. \"Still want this hand?\"",
            "\"Three years since anyone dared.\" A smile with no warmth. \"I'd almost forgotten how nice it is to squeeze.\""
        ],
        soft: [
            "Your hand is taken out of the pocket, gently, and given back. \"You could have asked. Now you can't.\"",
            "A start, then a look that hurts more than a slap. \"Oh. It was you.\" And that's the end of it."
        ]
    },
    giftExcellent: {
        hard: [
            "\"You trying to make me cry?\" The gift vanishes fast, the face turns away faster. \"Thanks. There. I've said it.\"",
            "\"First one to touch it loses teeth.\" It's probably the finest thank-you you'll get."
        ],
        soft: [
            "\"For me?\" The gift is hugged close with both hands. \"I'm sleeping with it, I warn you.\"",
            "\"You remembered...\" The sentence goes no further. A quick kiss lands on your cheek, and the blush follows."
        ]
    },
    giftGood: {
        hard: [
            "\"What's the catch?\" It's turned over from every side. \"There isn't one? Fine. I'll have it.\"",
            "A grunt. Then, after some thought: \"Thanks.\" The word is out of practice."
        ],
        soft: [
            "\"Oh, you shouldn't have. You have so little yourself.\" But the eyes are shining, and the gift already has a home.",
            "\"I'll share it, if you don't mind?\" The eyes are already looking for someone to share with."
        ]
    },
    giftRejected: {
        hard: [
            "\"I can't be bought. Not with that, anyway.\"",
            "\"Take your thing back before I throw it.\""
        ],
        soft: [
            "\"I can't accept it.\" Your fingers are carefully closed around the gift. \"Keep it. You'll need it before I do.\"",
            "\"No, really. I wouldn't know how to repay you, and it would keep me awake.\""
        ]
    },
    npcGift: {
        hard: [
            "\"Take {gift} before I change my mind. And don't thank me, it gets on my nerves.\"",
            "You get {gift}, shoved into your chest. \"You look like a corpse. It makes me look bad.\""
        ],
        soft: [
            "\"I thought of you.\" You get {gift}, pulled from a pocket where it had been waiting for a while. \"Don't say no.\"",
            "\"I've got all I need.\" It isn't true, and you can hear it. You get {gift} all the same."
        ]
    },
    npcGiftEmpty: {
        hard: [
            "\"I was going to give you something.\" The pockets are empty. A curse. \"Don't look, it's humiliating.\"",
            "\"The one time I feel like being nice, I've got nothing. What a life.\""
        ],
        soft: [
            "\"Wait, I had...\" Every pocket gets searched, twice. \"I think I've already given it away. Silly me. Tomorrow.\"",
            "\"I've nothing today.\" A hand is laid on yours instead. It's warm. \"There. It's all I've got.\""
        ]
    },
    npcRacket: {
        hard: [
            "\"{amount} tokens. I've had a rotten night, so don't argue.\" A shoulder is already in your way.",
            "A finger taps your pocket, right where it jingles. \"{amount} tokens. See, I've an ear for music.\""
        ],
        soft: [
            "\"I need {amount} tokens.\" Eyes avoid yours. \"I'm not asking. I wish I were asking, but I'm not.\"",
            "\"{amount} tokens and I'll leave you be.\" It isn't a voice made for this. \"Don't look at me like that. Please. Hand them over.\""
        ]
    },
    npcRacketPaid: {
        hard: [
            "The {amount} tokens bounce once in the palm, for the weight. \"Sensible. I don't like sensible people, but it suits me.\"",
            "\"{amount}. All there.\" A wink. \"Next time have them ready, it'll save us both some time.\""
        ],
        soft: [
            "The {amount} tokens are taken one by one, as if they burned. \"I'm not asking you to understand.\"",
            "\"Thank you.\" The word slips out, in the middle of a shakedown. The {amount} tokens vanish, and the cheeks are red with shame."
        ]
    },
    npcRacketRefused: {
        hard: [
            "An admiring whistle. \"No, eh?\" A finger counts your teeth from a distance. \"Enjoy them while you've still got the set.\"",
            "\"You've chosen.\" A gob of spit beside your boot. Very close beside it. \"I keep count.\""
        ],
        soft: [
            "\"All right.\" A flash of relief, quickly hidden. \"All right. Forget what I said.\"",
            "The hand drops. \"I don't even know what I'd have done if you'd said yes.\" You keep your tokens."
        ]
    },
    npcScam: {
        hard: [
            "\"Official permit. {amount} tokens.\" A thumb covers the stamp. \"Don't ask questions, you'll hurt my feelings.\"",
            "\"{amount} tokens for the permit. Or go without. The guards love people who go without.\""
        ],
        soft: [
            "\"It's a permit. Well, it helps.\" The word is chosen with care. \"{amount} tokens. For you, that's a special price.\"",
            "\"I'd hate for you to get into trouble.\" A permit appears, held a little too far from your eyes. \"{amount} tokens, and I'll sleep easy.\""
        ]
    },
    npcIntimidation: {
        hard: [
            "\"Know what I like about you?\" A silence. \"Me neither. So watch your step.\"",
            "Your shoulder is dusted off, slowly, like a suit before a funeral. \"You take care of yourself.\""
        ],
        soft: [
            "\"I'm not a bad person.\" The hands tremble a little. \"Don't make me into one.\"",
            "\"I've been patient with everyone for a long time.\" Very softly. \"That's over. I wanted you to hear it from me.\""
        ]
    },
    npcRumor: {
        hard: [
            "\"I've got three versions of your story. In the best one, you rob a corpse.\" The smile widens. \"Which shall we start with?\"",
            "\"One sentence in the ration queue, and tomorrow they'll be spitting in your soup. Just one. I'm still picking the words.\""
        ],
        soft: [
            "\"People have been asking me about you.\" Fingers worry at a hem. \"I haven't answered. So far. I'd like a reason to keep it that way.\"",
            "\"I don't like telling tales.\" A sorry sigh. \"But when I'm hurt, I talk. I can't help it.\""
        ]
    },
    npcCounterSuccess: {
        hard: [
            "Nostrils flare, fists close, then open. \"You and me, we'll meet again when it's dark.\" And a step back.",
            "\"Whoa.\" The hands go up, pretending to be amused. \"It bites.\" But the step back is real enough."
        ],
        soft: [
            "The borrowed courage goes all at once. \"Sorry. Sorry. I don't know what came over me.\"",
            "\"Don't hurt me.\" An arm has come up in front of the face, out of habit. It wasn't you who taught that habit."
        ]
    },
    npcCounterFailure: {
        hard: [
            "\"Do it again, deeper voice.\" A finger corrects your posture. \"And stand up straight when you threaten people.\"",
            "The laugh is hearty, almost warm. \"Oh, I needed that. Come back any time.\""
        ],
        soft: [
            "\"See, you're pretending too.\" The voice is soft, and nothing gives way. \"At least I have a reason.\"",
            "A blink, that's all. \"I've been told worse. At home.\" You can't think of an answer."
        ]
    }
};
