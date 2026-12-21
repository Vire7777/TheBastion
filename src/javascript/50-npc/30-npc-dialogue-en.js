"use strict";

/* Npc Dialogue — EN. */

setup.NPC = setup.NPC || {};
setup.NPC.CONVERSATION_LINES = setup.NPC.CONVERSATION_LINES || {};

setup.NPC.CONVERSATION_LINES.en = {
    openingRejecting: [
        "\"What?\" And nothing else. Up to you to find a way in.",
        "Their eyes land on you, look away on purpose, then come back for want of anything better. \"Yes?\"",
        "\"Make it quick.\" No hello first.",
        "\"What's this about? So I know when to sigh.\"",
        "A step back, to keep some distance. \"What do you want with me?\"",
        "\"Bad timing.\" A pause. \"Go on, then.\"",
        "A movement of the chin invites you to speak. The rest of the face makes no effort.",
        "\"Say what you've got to say.\" Arms fold.",
        "\"If you're selling something, I've already got all the regrets I need.\"",
        "The sigh comes before your first sentence. \"Go on.\"",
        "\"Don't really feel like talking.\" But their feet don't move.",
        "A finger rises. \"No speeches.\"",
        "\"Not so close.\" You have to step back before you get any more.",
        "\"Oh. A conversation. Just what I needed.\" A curt wave of the hand tells you to go ahead anyway.",
        "A look takes you in from boots to face, unhurried. \"What is it?\"",
        "\"I can hear you.\" Their face offers nothing else.",
        "\"Let's keep this simple. What do you want?\"",
        "\"Not a good moment... Well, if it's important, say it.\"",
        "Their mouth opens to send you away, then closes. \"All right. I'm listening.\"",
        "A silence long enough to make you hesitate. \"Were you going to say something?\""
    ],
    openingWary: [
        "\"You wanted to ask me something?\" No smile yet. Maybe later.",
        "A nod. The first words are left to you.",
        "A glance behind you, then to either side, before answering. \"Yes?\"",
        "\"I'm listening. Not promising to agree.\"",
        "\"Yes?\" The voice waits for an explanation, not an apology.",
        "Nothing is said to help you along. They just wait for you to start.",
        "\"Go ahead. I'll tell you if I can answer.\"",
        "\"You're talking to me?\" No irony in it: not many people must come to talk to them.",
        "\"Is the question free?\" Half a smile tries out the joke, then retreats.",
        "Their eyes settle on you. \"What brings you here?\"",
        "\"I'm not much of a talker.\" A small pause. \"Doesn't mean I'm not listening.\"",
        "\"Hello.\" The smile stays careful, but it's there.",
        "\"If you've something to say, say it.\"",
        "\"Not so loud.\" A step towards you, just enough to hear, not one more.",
        "The first glance goes straight through you. The second one stops. \"Sorry. You were saying?\"",
        "\"Hope you're not after my opinion, it's never any use.\" Which doesn't stop them waiting for your question.",
        "A quarter-turn towards you, no more. \"Yes?\"",
        "\"We can talk.\" The voice promises nothing more.",
        "\"Wait, I was thinking about something else. Go on now.\"",
        "One look at your face, another at your hands. Then: \"I'm listening.\""
    ],
    openingAcceptable: [
        "\"Oh, hello.\" A step aside, to make room for you.",
        "\"Come here. What's new with you?\" The smile is there in advance, even if the news is bad.",
        "\"Good timing. I was thinking. It was getting dangerous.\"",
        "A small smile, then a nod for you to begin.",
        "\"Hi. You wanted to talk to me?\" Whatever was in their hands gets set aside.",
        "\"You all right?\" It just slipped out. \"Sorry, I mean, go ahead.\"",
        "\"I've got a little good humour left. Make the most of it. Supplies aren't guaranteed.\"",
        "\"Yes, go on.\" Their whole body turns towards you.",
        "You're spotted from a distance. A moment's hesitation, then a wave, before you've said a word.",
        "\"I'm listening.\" No glancing over your shoulder for something better.",
        "\"It's good that you came to talk.\" Saying it seems to surprise them a little.",
        "\"An easy question to start with? I'd like to make a good impression.\"",
        "As you come closer, a face lifts towards you. \"Hello. What do you need?\" It doesn't sound like a chore.",
        "A quick smile, hidden almost at once. \"Yes?\"",
        "\"I've got a minute. Go on, talk.\"",
        "\"Hey!\" Room is made for you, then a wait to hear what brings you over.",
        "\"Nothing serious, I hope?\" The smile arrives anyway, a little early.",
        "\"Come on, perhaps talking will solve all our problems. Or at least make them more interesting.\"",
        "Hands stop in the middle of what they were doing. \"Yes, yes, I'm here.\"",
        "\"What is it?\" And the question genuinely wants an answer."
    ],
    nameFull: [
        "My name's {fullName}.",
        "{fullName}. What should I call you?",
        "{fullName}. That's it.",
        "{fullName}. Now, what brings you here?",
        "{fullName}. The name's free. We'll see about the rest.",
        "My name? {fullName}.",
        "{fullName}. Why, has someone mentioned me?",
        "{fullName}. One less thing to ask next time.",
        "You can call me {fullName}.",
        "{fullName}. I'll try to remember yours too. No promises.",
        "{fullName}. You don't need to whisper it.",
        "It's {fullName}.",
        "{fullName}. Oh, was that all you wanted to know?",
        "{fullName}. What are you going to do with my name?",
        "{fullName}. Let's start with that.",
        "{fullName}. See? An easy answer. Enjoy it.",
        "I'm {fullName}.",
        "{fullName}. You wanted the full name; there it is.",
        "{fullName}. Better than waving without knowing who we're waving at.",
        "{fullName}. That's all you're getting today."
    ],
    nameFirst: [
        "{firstName}.",
        "{firstName}. I'd rather leave it there.",
        "Call me {firstName}. And you?",
        "First name will do: {firstName}.",
        "{firstName}. The rest wouldn't tell you much.",
        "{firstName}. Do you really need the whole name?",
        "My first name's {firstName}.",
        "For now, you can call me {firstName}.",
        "{firstName}. It's a start, isn't it?",
        "{firstName}. The surname I'm keeping.",
        "{firstName}. One fact at a time. You'll hurt your head.",
        "Just {firstName}, please.",
        "{firstName}. You're not writing it down anywhere, are you?",
        "It's {firstName}, my first name.",
        "{firstName}. The rest is my business.",
        "{firstName}. We don't have to tell each other everything at once.",
        "{firstName}. It'll do for getting my attention.",
        "My first name, fine: {firstName}.",
        "{firstName}. It's not you. I'm just careful.",
        "Remember {firstName}. That'll do."
    ],
    workFull: [
        "{job}, round here.",
        "{job}. Are you interested in the work, or just getting to know me?",
        "{job}. I haven't much more to say about it.",
        "{job}. That's the short version. The long one's more tiring.",
        "{job}. Have you got a specific question?",
        "{job}. Why? Has someone said something about my work?",
        "I work as a {job}.",
        "{job}. Ask away if you've got questions. Can't promise I'll explain it well, but I'll try.",
        "{job}. Work's supposed to be good for you. Still checking that.",
        "{job}. Talking about it feels like still being at work.",
        "{job}. What about you? What do you do here?",
        "{job}. That's what I do here.",
        "{job}. Do you know anything about the trade?",
        "{job}. Yes, it sounds less impressive out loud.",
        "{job}. I try to do it right. What people think of it, though...",
        "The work of a {job}. Can we talk about something else after this?",
        "{job}, to answer your question.",
        "{job}. I'm not going to make a speech about it.",
        "{job}. Easier to show than explain, but I can try.",
        "{job}. Don't give me that look. Someone has to do it."
    ],
    workVague: [
        "I do my share.",
        "I leave work at work.",
        "I move heavy things from a place where they're useless to another where they're also useless.",
        "I'm not giving you the details.",
        "Oh, nothing exciting, believe me. Tell me about something else.",
        "Why do you want to know where I work?",
        "Whatever they hand me in the morning. It changes. The pay doesn't.",
        "Not far from here. Not far enough, some days.",
        "You really want to talk work? While we're at it, why not the List?",
        "What I do isn't your business right now.",
        "Is that just conversation, or is there a reason?",
        "Maybe we'll talk about it when we know each other better.",
        "I'd rather not be summed up by my job.",
        "I fix what other people break. There's always plenty.",
        "Enough to break my back. Not enough to feed me.",
        "No questions about that.",
        "I don't like people knowing too easily where to find me.",
        "I'm up before the bell and back after it. The rest doesn't matter.",
        "We can talk without me telling you all my business, can't we?",
        "I'll keep it vague, if you don't mind."
    ],
    wellbeingPositive: [
        "Pretty good, right now.",
        "I'm all right. And I'm glad you asked.",
        "I could complain, but I'd have to make some of it up.",
        "Good. I slept right through. Doesn't happen often.",
        "Good, yes. I always hesitate to say that too loudly.",
        "Fine. They paid me in full, for once.",
        "I feel like talking, for once. Good timing.",
        "I even find people bearable. That tells you something.",
        "I had something hot this morning. It helps.",
        "Not bad. Can we leave the answer at that?",
        "Good. You too, I hope?",
        "I'm okay. Trying not to spoil it by thinking of everything that could happen.",
        "I don't feel like biting anyone right now. That's my measure.",
        "Good. I'll enjoy it while it lasts.",
        "Fine. My back's left me alone all morning.",
        "I feel good. Makes talking easier, doesn't it?",
        "Better than my face makes it look.",
        "If I say 'good', will you ask what I'm hiding?",
        "Calm. If I look at it too closely, it'll fly off.",
        "Honestly? Good. Hope it's the same for you."
    ],
    wellbeingNeutral: [
        "I'm okay. Not much more to say.",
        "So-so. You?",
        "Want a score? I don't even know what it's out of.",
        "Fine. Work, soup, bed. Nothing new.",
        "Nothing that stops me working. That's enough for me.",
        "I was going to say 'fine'. Now you've asked, I'm thinking about it.",
        "Could be worse. Could be better too, I suppose.",
        "No big news. Doesn't mean we can't chat.",
        "Trying to find an original answer, but no: I'm fine.",
        "Slept badly. The neighbours, again. Apart from that, nothing.",
        "Fine. Waiting for the week's pay, like everyone.",
        "Holding up. That's something.",
        "Well enough to listen to your answer. How about you?",
        "I queued an hour for a bar of soap. Do you really want to know the rest?",
        "I'll say I'm all right. Not a lie, just not very precise.",
        "I don't much feel like taking stock.",
        "I'm getting by.",
        "Fine for now. I won't answer for tomorrow.",
        "Nothing terribly exciting to tell you. You can stay anyway.",
        "I'll keep it simple: not bad."
    ],
    wellbeingLow: [
        "Not very well. I don't want to go into it.",
        "Not great. Stay a little, if you've got time.",
        "One of those times I wish people would ask a different question.",
        "I'm afraid it shows. Apparently it does.",
        "Bad. I'm not going to say otherwise out of politeness.",
        "I'm still on my feet. Take that as an answer.",
        "Thanks for asking. Not a very pleasant answer, but thank you.",
        "Everything takes effort. Even explaining it.",
        "I'd like to say 'fine' without wondering whether you believe me.",
        "Haven't eaten since yesterday. I'm not saying it so you'll help. You asked.",
        "I need some breathing room.",
        "Could we talk about something else? That might help more.",
        "Haven't got much strength for talking today.",
        "You don't have to find something to say. I can't either.",
        "Not well. I know that's a small answer to a big question.",
        "I don't mind you being here. Just don't expect too much from me.",
        "I'd rather not be told it'll pass. Not right now.",
        "One thing at a time. The soup, then the day, then we'll see.",
        "Don't take my silence for unwillingness.",
        "I'd rather not talk for a while."
    ],
    wellbeingTense: [
        "Thinking about too many things at once. None will wait its turn.",
        "I'm having trouble switching off.",
        "They promised me a place, and now nobody mentions it. I'm keeping an eye out.",
        "Could you say that again? I was looking at you without listening. Sorry.",
        "My head's working. Not sure I approve of the results.",
        "I'm waiting for an answer from the Council. Three days now. I'm sleeping badly.",
        "It's like before the List, you know? Except I don't even know what I'm waiting for.",
        "I don't much want to be asked to explain myself.",
        "I'm listening, but keep it simple.",
        "I'm trying to listen. If I make you repeat yourself, it's not you.",
        "Better if my thoughts would stop interrupting each other.",
        "Can't quite settle.",
        "I'd like to say I'm imagining things. That would be reassuring.",
        "Could we keep this short?",
        "I'm facing things head-on. It's no pleasure.",
        "Got something that might take my mind off things?",
        "Listening to my own thoughts too much. Going in circles.",
        "I can't put things down. They keep coming back on their own.",
        "I could list my concerns. Got somewhere to sit?",
        "Keeping my reasons to myself. The mood shows, though."
    ],
    wellbeingGuarded: [
        "I'm fine. That's all I want to say.",
        "Why do you want to know?",
        "Are you being kind, or looking for something?",
        "The polite answer's 'fine'. Keep that one.",
        "I'd rather not answer.",
        "That's not a conversation I want to have.",
        "My troubles are none of your business.",
        "The less I say, the less I have to wonder where it'll end up.",
        "Doing a mood survey? Put mine down as 'nothing to say'.",
        "Fine. Looking for someone in particular?",
        "There are things I keep to myself. This is one of them.",
        "We're leaving that alone.",
        "I don't like it showing on my face, whether I'm all right or not.",
        "Might depend on how long this conversation lasts.",
        "Ask whoever sent you. I'm fine.",
        "You don't have to know everything.",
        "I didn't ask anyone to take care of my mood.",
        "I'll keep my reasons. Easier that way.",
        "Would you accept no answer? It's the one I have handy.",
        "I heard the question. I'm leaving it there."
    ],
    smallTalkWarm: [
        "\"Do you prefer people who talk too much or people who say nothing? Careful, I'll be offended either way.\" The smile rather spoils the effect.",
        "They begin explaining something, stop, and laugh. \"No, I've lost the thread. Pretend it was very clever.\"",
        "You start from nothing, the best way to split a ration in two, and end up debating it with ridiculous seriousness. Nobody wants to stop.",
        "\"Seen the kid handing out rations? Counts on his fingers and always gets it wrong in our favour. Don't tell anyone.\"",
        "\"I like talking about useless things. At least nobody's asking me to get it right.\"",
        "\"Imagine we could choose the menu. What would you ask for? And don't say 'something good'. I've thought of that.\"",
        "An objection is written all over their face, but you're allowed to finish. \"Right. Now hang on, because there I don't agree.\"",
        "\"Am I talking too much?\" No time to answer: \"Good sign, that. Usually I never know what to say.\"",
        "You both laugh at some silly detail. \"We ought to talk about serious things.\" Nobody gets round to it.",
        "\"That's where you're wrong.\" No malice in it. An explanation follows, then a silence waiting for your reply.",
        "\"This morning there was a gap in the ration queue. Nobody dared step forward. We ended up laughing, all of us, like idiots.\"",
        "\"We should have ready-made answers. It'd save time.\" A town-crier voice: \"Everything's bad, except when it isn't.\"",
        "\"Remember what you told me last time? I thought about it. You were right, and it annoys me.\"",
        "You argue amiably about whether Tuesday's soup was worse than Thursday's. Neither of you gives in.",
        "An apology starts, for a clumsy remark, and stops dead at your smile. \"Right. I was imagining things.\"",
        "\"Go on, I'm listening.\" This time it isn't a polite way of thinking about something else.",
        "An argument gets so tangled that the hands finally go up. \"All right, I don't even understand myself any more. You win, but by forfeit.\"",
        "\"Tell me about your day. Not the polite version. The one with the annoying people.\"",
        "\"I prefer talking like this. Without looking for something behind every word.\"",
        "One subject runs out, another turns up by itself. The Hum still rumbles somewhere below; for once, you can barely hear it."
    ],
    smallTalkReserved: [
        "\"Yes. I see what you mean.\" Nothing more, but their eyes stay on you.",
        "A few words about this week's rations, the ash coming down again. No awkwardness, no great warmth either.",
        "\"Oh, you're asking my opinion? I thought you were just telling me.\" A moment's thought, and the answer is honest.",
        "\"Talking about the weather? We'd have to agree on what counts as good weather here first.\"",
        "\"The guards have changed shifts at the gate. Just saying.\" A shrug, and that's the end of it.",
        "\"Haven't really got an opinion on that.\" The subject runs dry, but nobody turns their back on you.",
        "\"I don't know what to say to that. But I can listen.\" And that's what happens, without a single interruption.",
        "You talk for a while about the leak by the cisterns: who saw it, who ought to fix it. Nobody, obviously.",
        "\"I don't talk much. Doesn't mean I think what you're saying is stupid.\"",
        "A remark starts, corrects itself, gets lost on the way. \"Well. You know what I mean.\"",
        "\"At least neither of us is trying to sell the other anything. Yet.\" A small smile, no more.",
        "You stick to safe subjects: the soup, the cold, the ration queue. The rest can wait.",
        "\"And you, what do you think?\" No trap: the question just wants an answer.",
        "\"The old man on the third floor's coughing harder these days. You can hear him through the wall.\" A nod, and then nothing more.",
        "\"Not a subject I'm wild about, but go on.\" The voice is more welcoming than the words.",
        "A silence. \"I'm trying to think what comes next. Nothing.\" It makes you both smile, and the silence weighs less.",
        "\"That's one way of seeing it. There are probably others, but I haven't got the energy to argue.\"",
        "You trade the price of mycelium bread, the guard rotas, soup time. Nothing personal, and that suits everyone.",
        "\"Hadn't thought of that.\" Something works away behind their eyes for a few seconds, then the subject changes.",
        "\"We've covered it, haven't we?\" Hard to tell whether that's a way of sending you off."
    ],
    smallTalkCold: [
        "\"What sort of answer are you expecting?\" Their eyes are already elsewhere.",
        "\"The soup? Same as usual. The weather? Same as usual. Anything else?\"",
        "\"Do you need an opinion, or an audience?\"",
        "Answers, yes. Questions back, never. It's always up to you to keep it going.",
        "\"Where are you going with this?\" Even talking about the ash sounds suspicious coming from you.",
        "\"I don't feel like talking. To anyone, if that's any comfort.\"",
        "\"Yes. No. Maybe.\" The words change; the effort doesn't.",
        "\"Some subjects can stay on the shelf for good.\"",
        "Their eyes follow someone across the square, not you. \"Hm? Yes. Probably.\"",
        "\"You ask a lot of questions, you do.\" And it doesn't sound like a compliment.",
        "\"Let's not force it, all right?\" The rest is yours to work out.",
        "You wait for a question in return. None comes.",
        "\"Want my honest opinion? Change the subject. Or the person.\"",
        "\"You're blocking the way.\" Not unkind. Just true.",
        "\"I'd rather keep quiet. You'd only get it wrong.\"",
        "\"You heard me? I've got nothing to add.\"",
        "\"There's a queue waiting for me. Want to stand in it for me? No? Well then.\"",
        "\"Shall we take a break? You're allowed to say yes.\"",
        "A disagreement over nothing at all, and the tone hardens. You let it go.",
        "\"Right. I listened.\" Clearly that was already asking a lot."
    ],
    refusalPolite: [
        "I'd rather not answer.",
        "Thanks for asking. I'm still going to keep that to myself.",
        "Not this time.",
        "Talking about it makes me uncomfortable. Can you leave it?",
        "I'll say no without dancing around it.",
        "I'll keep it short. No, but politely.",
        "Last time I talked about it, it went all round the ration queue. So no.",
        "I'm happy to talk to you. Not about that.",
        "Not here. Too many ears.",
        "Don't take it badly, eh. It's a no, but it's not against you.",
        "That one I'm keeping. Sorry.",
        "I haven't a lovely explanation. Just a no, in fairly good condition.",
        "Let's leave it there, please.",
        "Might as well tell you now: you won't get an answer.",
        "No. We can talk about something else.",
        "If I start, I'll say too much. I know myself.",
        "Ask me the price of bread instead. That I can answer.",
        "And don't go looking for a yes hidden underneath. There isn't one.",
        "No need to rephrase it. I don't talk about it, that's all.",
        "I can see what you're asking. I'll still keep quiet, if you don't mind."
    ],
    refusalHarsh: [
        "No. Don't push it.",
        "Is that a question, or are you testing how much patience I have left?",
        "Save your curiosity for someone else.",
        "That's not your business.",
        "I'm giving you nothing you can turn against me.",
        "You don't need an explanation to leave me alone.",
        "Excellent question. Ask it far away from me.",
        "You're asking the same question the inspector did last week. He got the same answer.",
        "Go and ask the guards, they love answering questions.",
        "I don't owe you an answer.",
        "I don't know who you repeat things to. Reason enough to keep quiet.",
        "You can ask in different words. You'll get the same no.",
        "I'm keeping quiet. You should try it.",
        "Stop pushing.",
        "No, and not now doesn't mean later.",
        "You'll survive without that information. I'll risk it.",
        "I don't trust this. You can call it unfair. Changes nothing.",
        "We stop here.",
        "My silence should be enough for you.",
        "Are you determined to make this conversation unpleasant?"
    ],
    convinceSuccess: [
        "A pause, then a nod. \"All right.\"",
        "\"Fine. I can at least tell you that.\" Their voice stays low.",
        "\"You've got a point. Don't make a habit of it.\"",
        "\"Oh. Put like that, I see it better.\" The shoulders ease a little.",
        "\"I'm going to regret this, I can feel it.\" But the answer comes anyway.",
        "\"Fine. You made the effort to explain, I'll make the effort to answer.\"",
        "A breath, like before plunging your hands into cold water. This time, no dodging.",
        "\"On that point. Not one more.\" A raised finger, to make it quite clear.",
        "\"Annoying, an argument that holds up.\" A sigh, and the answer follows.",
        "\"Oh, I didn't take it that way. Hang on.\" Eyes drift off while they work out how to say it without lying.",
        "Their eyes briefly seek yours. \"You'll be careful with what I say, won't you?\"",
        "\"Fine. Better I tell you straight than you hear it wrong somewhere else.\"",
        "A moment more weighing it up, lips pressed tight. Then a sigh: \"Fine.\"",
        "\"You can stop the speech. I'll tell you.\"",
        "\"Fine. All right. Here it is.\" Once it's started, the rest comes out almost by itself.",
        "\"You're asking for an answer, not my whole life. I can do that.\"",
        "\"This stays between us, all right?\" A glance around, and the answer comes.",
        "\"On this one, I'll trust you.\"",
        "A nod, like jumping off a not-very-high wall. And the answer comes.",
        "\"If I answer, will you let me finish the sentence? Good.\""
    ],
    convinceFailure: [
        "You get heard out to the end. Then the head shakes, slowly.",
        "\"I get it. Still no.\"",
        "\"I've seen what talking costs round here. No.\"",
        "\"It's longer, but it's the same request.\"",
        "\"If it goes wrong, you're not the one who pays.\" End of discussion.",
        "\"You mean it, I'll give you that. It's not enough.\"",
        "No answer. Just a look waiting for you to move on.",
        "\"No. Your turn to listen, for a change.\"",
        "A little flick of the hand, like brushing away ash. Subject closed.",
        "\"You speak well. See, I can compliment you without saying yes.\"",
        "\"Maybe. But maybe isn't enough for me.\"",
        "\"We can disagree without coming to blows.\" A hand comes up, palm open. Still a no.",
        "Your argument slides off without catching, like water off sheet metal.",
        "\"I'm not negotiating this.\"",
        "\"I heard you out. That's all you're getting.\"",
        "\"Nice try. Wrong audience.\"",
        "The more you push, the more their eyes narrow, as if reading what's under your words.",
        "A long, serious pause for thought that gets your hopes up. Then: \"No.\"",
        "\"You're the third person this week to ask me that. Doesn't make me any chattier.\"",
        "\"Turn it whichever way you like. It's still you asking and me saying no.\""
    ],
    ambientLore: [
        "Their fingers rub together, as if shaking off ash that isn't there any more. The word comes eventually.",
        "Their gaze passes over your shoulder, then returns to the conversation.",
        "A glance around, and the voice drops a notch. No explanation.",
        "A small step aside gives you a little more room.",
        "Their eyes stay on you. They aren't looking for the way out.",
        "A shift of weight, a wince, the knees probably, and the sentence picks up again.",
        "An answer rises, stops at the lips. Better to keep listening.",
        "A finger traces a line across the other palm, over and over, without thinking.",
        "A small nod invites you to continue.",
        "A smile flickers and is quickly swallowed. No point asking.",
        "Somewhere a door slams. You both wait for the echo to die before going on.",
        "Their eyes linger on your hands before returning to your face.",
        "Their shoulders square up before the next subject, the way you would before lifting a crate.",
        "Between two sentences there's nothing left but the Hum. The silence lasts a little longer than expected.",
        "When you speak, their eyes stay on you, and their lips don't start moving ahead of the answer.",
        "A word won't come. A hand sketches it in the air, never mind, and the sentence carries on.",
        "Their hands stop moving for a few seconds.",
        "An eyebrow goes up. Up to you whether it was meant for you.",
        "Arms uncross and drop. The silence isn't so awkward any more.",
        "A quiet breath comes before the next sentence."
    ]
};

/* Shared indexes keep the same voice in every language. Selection changes expression, not facts. */
setup.NPC.DIALOGUE_VOICE_TAGS = Object.freeze({
    openingRejecting: ["plain", "reserved", "direct", "dry", "anxious", "plain", "reserved", "direct", "dry", "plain", "reserved", "direct", "anxious", "dry", "plain", "reserved", "direct", "warm", "plain", "reserved"],
    openingWary: ["plain", "reserved", "anxious", "dry", "plain", "reserved", "direct", "anxious", "dry", "plain", "reserved", "warm", "direct", "anxious", "plain", "dry", "reserved", "plain", "warm", "reserved"],
    openingAcceptable: ["plain", "warm", "dry", "reserved", "plain", "warm", "dry", "direct", "reserved", "plain", "warm", "dry", "plain", "reserved", "direct", "warm", "anxious", "dry", "plain", "warm"],
    nameFull: ["plain", "warm", "reserved", "direct", "dry", "plain", "anxious", "warm", "reserved", "dry", "direct", "plain", "warm", "anxious", "reserved", "dry", "plain", "direct", "warm", "reserved"],
    nameFirst: ["plain", "reserved", "warm", "direct", "dry", "anxious", "plain", "reserved", "warm", "direct", "dry", "reserved", "anxious", "plain", "direct", "warm", "dry", "reserved", "anxious", "plain"],
    workFull: ["plain", "warm", "reserved", "dry", "direct", "anxious", "plain", "warm", "dry", "reserved", "direct", "plain", "warm", "dry", "anxious", "reserved", "plain", "direct", "warm", "dry"],
    workVague: ["plain", "reserved", "dry", "direct", "warm", "anxious", "plain", "reserved", "dry", "direct", "anxious", "warm", "reserved", "plain", "dry", "direct", "anxious", "reserved", "warm", "plain"],
    wellbeingPositive: ["plain", "warm", "dry", "reserved", "anxious", "direct", "warm", "dry", "plain", "reserved", "warm", "anxious", "dry", "direct", "plain", "warm", "reserved", "dry", "plain", "warm"],
    wellbeingNeutral: ["plain", "warm", "dry", "reserved", "direct", "anxious", "plain", "warm", "dry", "reserved", "plain", "direct", "warm", "dry", "anxious", "reserved", "plain", "direct", "warm", "reserved"],
    wellbeingLow: ["reserved", "warm", "plain", "anxious", "direct", "reserved", "warm", "plain", "anxious", "reserved", "direct", "warm", "plain", "anxious", "reserved", "warm", "direct", "plain", "anxious", "reserved"],
    wellbeingTense: ["anxious", "reserved", "direct", "warm", "dry", "plain", "anxious", "reserved", "direct", "warm", "dry", "plain", "anxious", "reserved", "direct", "warm", "anxious", "plain", "dry", "reserved"],
    wellbeingGuarded: ["reserved", "direct", "anxious", "dry", "plain", "reserved", "direct", "anxious", "dry", "plain", "reserved", "direct", "anxious", "dry", "plain", "reserved", "direct", "anxious", "dry", "reserved"],
    smallTalkWarm: ["warm", "dry", "plain", "reserved", "warm", "dry", "plain", "anxious", "warm", "direct", "reserved", "dry", "warm", "plain", "anxious", "warm", "dry", "reserved", "direct", "plain"],
    smallTalkReserved: ["reserved", "plain", "anxious", "dry", "reserved", "direct", "warm", "plain", "reserved", "anxious", "dry", "plain", "direct", "reserved", "warm", "anxious", "dry", "plain", "reserved", "direct"],
    smallTalkCold: ["direct", "reserved", "dry", "plain", "anxious", "direct", "reserved", "dry", "plain", "anxious", "direct", "reserved", "dry", "plain", "anxious", "direct", "reserved", "dry", "plain", "reserved"],
    refusalPolite: ["reserved", "warm", "plain", "anxious", "direct", "dry", "reserved", "warm", "plain", "anxious", "direct", "dry", "reserved", "warm", "plain", "anxious", "reserved", "direct", "warm", "plain"],
    refusalHarsh: ["direct", "dry", "reserved", "plain", "anxious", "direct", "dry", "reserved", "plain", "direct", "anxious", "dry", "reserved", "direct", "plain", "dry", "anxious", "direct", "reserved", "dry"],
    convinceSuccess: ["plain", "reserved", "dry", "warm", "anxious", "direct", "plain", "reserved", "dry", "warm", "anxious", "direct", "reserved", "dry", "plain", "warm", "anxious", "direct", "reserved", "dry"],
    convinceFailure: ["plain", "direct", "reserved", "dry", "anxious", "warm", "plain", "direct", "reserved", "dry", "anxious", "warm", "plain", "direct", "reserved", "dry", "anxious", "plain", "reserved", "direct"],
    ambientLore: ["plain", "reserved", "anxious", "warm", "direct", "plain", "reserved", "anxious", "warm", "dry", "plain", "reserved", "direct", "anxious", "warm", "plain", "reserved", "dry", "plain", "reserved"]
});


/* Consolidated npc interface text (EN). */
setup.translations = setup.translations || {};
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
    "profession.unknown": "Unknown",
    "profession.hunter": "Hunter",
    "profession.rondeRunner": "Ronde runner",
    "profession.pharmacist": "Pharmacist",
    "profession.artist": "Artist",
    "profession.smuggler": "Smuggler",
    "profession.fence": "Fence",
    "profession.unemployed": "Unemployed",
    "profession.apprentice": "Apprentice",
    "profession.child": "Child",
    "mood.sad": "sad",
    "mood.relaxed": "relaxed",
    "mood.suffering": "in pain",
    "mood.sick": "unwell",
    "mood.grieving": "grieving",
    "mood.distracted": "distracted",
    "mood.wary": "wary",
    "mood.neutral": "calm",
    "npc.activity.working": "works as {job}",
    "npc.activity.guardDuty": "keeps watch over the district",
    "npc.activity.treatingPatients": "moves between patients and treatment tables",
    "npc.activity.waitingTreatment": "waits to be examined",
    "npc.activity.recovering": "rests under medical supervision",
    "npc.activity.eating": "eats a communal meal",
    "npc.activity.sleeping": "sleeps at home",
    "npc.activity.resting": "rests near home",
    "npc.activity.socialising": "spends time with other residents",
    "npc.activity.shopping": "browses the stalls",
    "npc.activity.listeningGossip": "lingers near a stall and listens to the latest gossip",
    "npc.activity.gossiping": "trades rumours with other residents",
    "npc.activity.sellingGoods": "calls out prices and serves customers",
    "npc.activity.preparingDeparture": "checks equipment before leaving the Bastion",
    "npc.activity.headingOutside": "waits for the outer gate to open",
    "npc.activity.outsideBastion": "is somewhere beyond the walls",
    "npc.activity.returningFromOutside": "returns from beyond the walls",
    "npc.activity.unloadingExpedition": "unloads equipment brought back from outside",
    "npc.activity.checkingGate": "watches the gate and the movement of patrols",
    "npc.activity.quietMeeting": "speaks quietly with someone near the gate",
    "npc.activity.visitingPatient": "keeps watch beside an injured or sick relative",
    "npc.activity.accompanyingPatient": "stays close to a young patient",
    "npc.activity.receivingNewArrival": "sorts admissions and directs waiting patients",
    "npc.activity.praying": "attends a gathering",
    "npc.activity.wandering": "walks without an obvious destination",
    "npc.activity.apprenticeWork": "helps with simple work under supervision",
    "npc.activity.playing": "plays close to home",
    "npc.activity.learning": "takes part in a communal lesson",
    "npc.age.child": "child",
    "npc.age.adolescent": "adolescent",
    "npc.age.youngAdult": "young adult",
    "npc.age.adult": "adult",
    "npc.age.olderAdult": "older adult",
    "npc.sex.man": "man",
    "npc.sex.woman": "woman",
    "npc.sex.person": "person",
    "npc.sex.boy": "boy",
    "npc.sex.girl": "girl",
    "npc.sex.youngPerson": "young person",
    "npc.height.veryShort": "very short",
    "npc.height.short": "short",
    "npc.height.average": "of average height",
    "npc.height.tall": "tall",
    "npc.height.veryTall": "very tall",
    "npc.body.underweight": "gaunt",
    "npc.body.slim": "slim",
    "npc.body.average": "of average build",
    "npc.body.plump": "plump",
    "npc.body.heavy": "heavy-set",
    "npc.hair.black": "black",
    "npc.hair.darkBrown": "dark brown",
    "npc.hair.brown": "brown",
    "npc.hair.auburn": "auburn",
    "npc.hair.red": "red",
    "npc.hair.blond": "blond",
    "npc.hair.grey": "grey",
    "npc.hair.white": "white",
    "npc.hairLength.shaved": "shaved",
    "npc.hairLength.veryShort": "cropped very short",
    "npc.hairLength.short": "short",
    "npc.hairLength.ears": "to the ears",
    "npc.hairLength.shoulders": "to the shoulders",
    "npc.hairLength.long": "long",
    "npc.feature.none": "no immediately visible distinguishing feature",
    "npc.feature.burnScar": "an old burn scar",
    "npc.feature.missingFinger": "a missing finger",
    "npc.feature.crookedNose": "a crooked nose",
    "npc.feature.facialScar": "a scar across the face",
    "npc.feature.limp": "a noticeable limp",
    "npc.feature.tattoo": "a faded tattoo",
    "npc.feature.acidScars": "irregular acid scars",
    "npc.feature.damagedEar": "a torn ear",
    "npc.feature.birthmark": "a large birthmark",
    "npc.description.known": "{age}; {height}, {build}. {hairLength} {hair} hair. Distinguishing feature: {feature}.",
    "npc.description.unknown": "A {person}, {height}, {build}, with {hairLength} {hair} hair",
    "relation.stranger": "Stranger",
    "relation.wary": "Wary",
    "relation.disliked": "Disliked",
    "relation.friend": "Friend",
    "relation.closeFriend": "Close friend",
    "relation.enemy": "Enemy",
    "people.ageGroup": "Age",
    "people.physicalDescription": "Appearance",
    "people.populationGenerated": "This person lives in the Bastion. You'll likely run into them again.",
    "conversation.category.discussion": "Discussion",
    "conversation.category.common": "Everyday actions",
    "conversation.category.friendly": "Friendly",
    "conversation.category.romantic": "Romantic",
    "conversation.category.devious": "Underhanded",
    "conversation.category.hostile": "Hostile",
    "people.title": "People here",
    "people.empty": "No one is currently visible in this area.",
    "people.profession": "Profession",
    "people.apparentState": "Apparent state",
    "people.activity": "Activity",
    "people.relation": "Relation",
    "relation.unknown": "Unknown",
    "relation.acquaintance": "Acquaintance",
    "relation.neutral": "Neutral",
    "relation.friendly": "Friendly",
    "relation.hostile": "Hostile",
    "people.available": "Available",
    "people.clickToTalk": "Click to speak",
    "people.unavailable": "Unavailable",
    "people.unavailable.sleeping": "Fast asleep.",
    "people.unavailable.treatment": "Currently receiving treatment.",
    "people.unavailable.medicalEmergency": "Caught up in a medical emergency.",
    "people.unavailable.urgentTask": "No time to stop right now.",
    "people.unavailable.working": "Working and can't stop.",
    "people.unavailable.guardDuty": "Cannot abandon the current watch.",
    "people.unavailable.unwell": "Not well enough to hold a conversation.",
    "people.unavailable.unwilling": "Does not wish to speak with you right now.",
    "people.talkAria": "Speak with {name}",
    "conversation.title": "Conversation",
    "conversation.personMissing": "This person is no longer here.",
    "conversation.askName": "Ask their name",
    "conversation.askFullName": "Ask for their full name",
    "conversation.askWork": "Ask what they do",
    "conversation.askWorkDetails": "Ask for more detail about their work",
    "conversation.askBastion": "Ask about life in the Bastion",
    "conversation.askWellbeing": "Ask how they are",
    "conversation.smallTalk": "Exchange a few words",
    "conversation.leave": "Take your leave",
    "conversation.category.departure": "End of conversation",
    "conversation.convince.persuasion": "Reassure them [Persuasion {value}]",
    "conversation.convince.empathy": "Show empathy [Empathy {value}]",
    "conversation.convince.deception": "Invent a convincing reason [Deception {value}]",
    "conversation.convince.intimidation": "Press them with a threat [Intimidation {value}]",
    "conversation.doNotInsist": "Do not insist",
    "conversation.response.notInsist": "You don't press. Across from you, shoulders loosen a little, and the question stays unanswered.",
    "conversation.response.bastion.guard": "Learn the rules. Even the stupid ones. Especially those: people are quick to notice when someone ignores them.",
    "conversation.response.bastion.medic": "Don't wait until you have to crawl to the infirmary. \"It'll pass\" is a sentence, not treatment.",
    "conversation.response.bastion.outside": "Walls help. They don't fix everything, you've probably noticed. But outside... I'd rather still have walls to complain about.",
    "conversation.response.bastion.worker": "Work, then something to eat. We try to fit the rest around that. Not much of a grand plan, I know.",
    "conversation.response.bastion.generic": "People watch what you do. Then make up their minds. Then take forever to change them. Fortunately, that works both ways.",
    "conversation.mentor.category": "Training",
    "conversation.mentor.friendlyReveal": "The voice drops a little. \"I could show you a thing or two about {skill}. Not all at once. Ask me, and we'll see.\"",
    "conversation.mentor.request": "Could you train me?",
    "conversation.mentor.skillPrompt": "\"Yes, but learn what? Tell me where you're starting from.\"",
    "conversation.mentor.skillChoice": "Ask for training in {skill}",
    "conversation.mentor.pitchPrompt": "\"I'm listening. Why should I set time aside for this?\"",
    "conversation.mentor.reason.money": "For the money?",
    "conversation.mentor.reason.learn": "Because I want to learn.",
    "conversation.mentor.reason.whyNot": "Why not?",
    "conversation.mentor.cancel": "Forget it.",
    "conversation.mentor.offer.money": "\"{cost} tokens. There, at least we know what we're talking about. We can start if that suits you.\"",
    "conversation.mentor.offer.learn": "\"Wanting to learn is a start. You'll have to put up with getting things wrong too. {cost} tokens for the lesson; all right?\"",
    "conversation.mentor.offer.whyNot": "\"Why not... Because I've other things to do? Anyway. {cost} tokens, and I'll show you.\"",
    "conversation.mentor.offer.free": "\"Keep your tokens. But say so if you don't understand. Pretending wastes both our time.\"",
    "conversation.mentor.take": "Accept — {cost} tokens — {minutes} min",
    "conversation.mentor.takeFree": "Accept — free — {minutes} min",
    "conversation.mentor.notNow": "Not now.",
    "conversation.mentor.refusal.busy": "\"Not now. I'd rush through it and get cross because you couldn't keep up. Bad lesson for everyone.\"",
    "conversation.mentor.refusal.unwell": "\"Not today. It's taking enough effort to keep my own thoughts straight. I won't give you the wrong ones as well.\"",
    "conversation.mentor.refusal.dislike": "\"No. Better to say it now than put us both through a miserable lesson. Ask someone else.\"",
    "conversation.mentor.refusal.moneyAltruist": "\"You talk about tokens. I want to know whether you want to learn, not just buy my time. No, not like this.\"",
    "conversation.mentor.refusal.generic": "\"No, not this time. I know that's not what you hoped to hear.\"",
    "conversation.mentor.cancelled": "\"All right. We'll leave it there.\"",
    "conversation.mentor.declined": "You put the lesson off. \"Suit yourself. If you change your mind, you know where to find me.\"",
    "profession.guard": "Guard",
    "profession.clerk": "Intake clerk",
    "profession.scout": "Scout",
    "profession.scavenger": "Scavenger",
    "profession.driver": "Cart driver",
    "profession.medic": "Medic",
    "profession.orderly": "Orderly",
    "profession.patient": "Patient",
    "profession.vendor": "Vendor",
    "profession.courier": "Courier",
    "profession.priest": "Priest",
    "profession.preacher": "Preacher",
    "profession.insectKeeper": "Insect keeper",
    "profession.repairer": "Cage repairer",
    "profession.myceliumWorker": "Mycelium worker",
    "profession.rondeCutter": "Ronde cutter",
    "profession.chemist": "Processor",
    "profession.porter": "Porter",
    "profession.storekeeper": "Storekeeper",
    "profession.blacksmith": "Blacksmith",
    "profession.mechanic": "Mechanic",
    "profession.cook": "Cook",
    "profession.server": "Server",
    "profession.resident": "Resident",
    "profession.dealer": "Dealer",
    "profession.escort": "Escort",
    "profession.escort.male": "Escort",
    "profession.adviser": "Council adviser",
    "profession.secretary": "Secretary",
    "profession.caretaker": "Caretaker",
    "profession.official": "Official",
    "profession.servant": "Household servant",
    "mood.watchful": "watchful",
    "mood.impatient": "impatient",
    "mood.tired": "tired",
    "mood.anxious": "anxious",
    "mood.busy": "busy",
    "mood.cheerful": "cheerful",
    "mood.irritated": "irritated",
    "mood.focused": "focused",
    "mood.exhausted": "exhausted",
    "mood.nervous": "nervous",
    "mood.suspicious": "suspicious",
    "mood.calm": "strangely calm",
    "mood.proud": "self-assured",
    "mood.bored": "bored",
    "mood.hurried": "in a hurry",
    "conversation.category.workplace": "Work",
    "npc.activity.debatingDoctrine": "argues doctrine with rival preachers",
    "npc.activity.leadingAssembly": "leads the evening assembly",
    "npc.activity.attendingAssembly": "attends a gathering of their cult",
    "npc.activity.secretAssembly": "has disappeared into a secret nocturnal gathering",
    "npc.activity.listeningPreachers": "listens to competing preachers",
    "npc.activity.preachingSquare": "preaches to passers-by on the central square",
    "npc.activity.visitingSick": "visits patients and speaks quietly beside their beds",
    "npc.activity.privateMeeting": "holds a private pastoral appointment",
    "npc.activity.councilBusiness": "argues a doctrinal or administrative matter before the Council",
    "npc.activity.preparingProcession": "organises banners, speakers and the route of a procession",
    "npc.activity.blessingConvoy": "blesses a convoy before the outer gate opens",
    "npc.activity.accompanyingConvoy": "accompanies a convoy beyond the Bastion walls",
    "npc.activity.returningWithConvoy": "returns with a convoy and attends to its shaken survivors",
    "npc.activity.clergyResting": "rests privately between religious duties",
    "marek.train.title": "The station",
    "marek.train.person.unknown": "The older person",
    "marek.train.firstIntro": "An older person stops a few paces from you, their coat buttoned crooked. They look right, then left, then at the people passing. Someone asks, “What’s your name?” The answer comes without hesitation: “Marek.”",
    "marek.train.familiarIntro.0": "You recognize {name} almost immediately.",
    "marek.train.familiarIntro.1": "There's {name} again, looking around while everyone else gets on with their day.",
    "marek.train.familiarIntro.2": "{name} is here again, in the middle of the street, studying people's faces one by one.",
    "marek.train.familiarIntro.3": "{name}, again. You already know what question is likely to follow.",
    "marek.train.familiarIntro.4": "You'd recognize that stooped figure from a distance by now. {name}, of course.",
    "marek.train.familiarIntro.5": "You spot {name}, still looking for the station.",
    "marek.train.familiarIntro.6": "No need for introductions this time. It's {name}.",
    "marek.train.familiarIntro.7": "You run into {name} again. Still that same stubborn look, as if searching long enough could make the station appear.",
    "marek.train.scene.1": "{name} stops beside the barracks gate and asks a guard whether the station lies beyond the outer door. The guard stares at them, then looks away. Marek notices you. “You know, don’t you? Where is the station?”",
    "marek.train.scene.2": "{name} is questioning people returning from an expedition. “Which convoy goes to the station? I need the train, not a truck.” People answer without stopping. Eventually, Marek turns to you. “Do you know the way?”",
    "marek.train.scene.3": "{name} stands near the infirmary entrance asking an orderly for the train times. The orderly says there are none. Marek frowns and turns to you. “Then perhaps you know where the station is.”",
    "marek.train.scene.4": "{name} moves from stall to stall asking where tickets are sold. A vendor tells them to stop blocking the counter. Marek comes to you instead. “The station. Which street?”",
    "marek.train.scene.5": "{name} watches workers shifting crates of larvae. The metallic clatter of the machines draws a smile. “A train,” Marek whispers. Then, to you: “Which way’s the station entrance?”",
    "marek.train.scene.6": "{name} has stopped two press workers to ask where the rails pass through the mycelium works. They laugh without answering. Marek looks to you. “They don’t remember. You do, perhaps?”",
    "marek.train.scene.7": "{name} is asking a porter whether the warehouses are the old luggage depot. The porter waves them away. Marek points deeper into the district. “The platforms must be somewhere back there. Is that right?”",
    "marek.train.scene.8": "{name} asks a smith whether locomotives are repaired here. The smith smiles, but the question comes again, word for word. The smile fades. Marek notices you. “Where do they repair the trains now?”",
    "marek.train.scene.9": "{name} has cornered a server and is asking, for the third time, when the train leaves after the evening meal. “There used to be a timetable,” Marek insists. When the server finally escapes, Marek turns to you. “You know where the station is, don’t you?”",
    "marek.train.scene.10": "{name} is lost in the alleys, asking passers-by for the way to the station. Most ignore them. Marek catches your eye. “You live around here? Then you must know.”",
    "marek.train.scene.11": "{name} is trying to convince a clerk that some office in the Council House must keep the railway timetables. The clerk sends them away. Marek turns to you. “Perhaps I asked the wrong office. Where is the station?”",
    "marek.train.scene.12": "{name} waits near the Assembly House and asks people leaving whether the last train waits until after the sermon. “That makes no sense,” someone mutters. Marek asks you instead. “It hasn’t left yet, has it?”",
    "marek.train.scene.13": "{name} is questioning a servant in the Upper District about which clean avenue leads to the station. The servant refuses to answer. Marek gives you a hopeful look. “You look as though you know the way.”",
    "marek.train.choice.lie": "Lie and give him a false direction",
    "marek.train.choice.cruel": "Answer harshly that there is no station and tell him to stop bothering people",
    "marek.train.choice.leave": "Walk away and leave him there",
    "marek.train.choice.kind": "Gently explain that there is no station any more",
    "marek.train.result.lie": "You point confidently in a direction you chose at random and invent two turns for good measure. Marek listens carefully, thanks you and sets off that way. You have no idea how far those directions will take Marek.",
    "marek.train.result.cruel": "You cut Marek off. “There is no station. Stop bothering everyone about it.” Marek looks down. Nobody says a word.",
    "marek.train.result.cruel.defended": "You tell Marek to stop bothering people. {defender} steps between you. “There's no station, fine. Can't you see Marek's lost? Is that a reason to treat someone like shit?” A few people have stopped to listen. Marek walks away, but they're still looking at you.",
    "marek.train.result.leave": "You walk on without answering. Marek stays behind, looking from face to face for someone willing to answer.",
    "marek.train.result.kind": "You gently explain to Marek that there's no station here anymore. It vanished with the old world. Marek studies your face for a while, nods, then wanders off again.",
    "marek.train.result.kind.final": "Once more, you gently tell Marek there is no station. This time Marek stays. Their lips tremble, then they start to cry. “I know. I know there isn't one.” They wipe their face with both hands. “But that's no reason to give up hope.” The words come haltingly at first, then the memories grow clearer: steel machines longer than houses, carriages full of strangers, wheels crossing whole countries, whistles heard from far away. For a few moments, there's no hesitation. “You're right. There isn't one anymore.” Marek looks towards the Bastion gate. “Then we'll have to build one.” They leave before you can ask how."
});

/* v0.4.0: small talk drawn from what the resident is living through (mourning, injury, debt, sanction, a city crisis, the night)
 * and from what they know of the player (what was done to them, favours owed, the player's work). */
setup.NPC.LIVED_LINES = setup.NPC.LIVED_LINES || {};
setup.NPC.LIVED_LINES.en = {
    "bereaved": [
        "\"Sorry. I'm only half listening.\" A pause. \"We buried someone this week. I don't know where to put it yet.\"",
        "\"Talk to me about anything. As long as it makes me think of something other than the empty place at the table.\"",
        "Their eyes stay on a point behind your shoulder. \"Everyone tells me it passes. You don't say anything. That's better.\""
    ],
    "bereavedClosed": [
        "\"Not today. We lost someone.\" The conversation stops there.",
        "\"Bad timing. Really bad.\" No explanation, but their eyes are red."
    ],
    "injured": [
        "A wince as they shift their weight. \"Don't mind me. It pulls when I move, since the other day.\"",
        "\"Know what costs the most round here? Not the injury. The days you can't work because of it.\"",
        "\"They tell me to rest. With what? Rest costs money too.\""
    ],
    "injuredClosed": [
        "\"Everything hurts and I don't feel like talking.\"",
        "A hand presses the bandage. \"Another time.\""
    ],
    "indebted": [
        "\"Know anyone who lends without asking for double back? No? Me neither.\"",
        "\"I count. All the time. Tokens, days, what's left. Even talking to you, I'm counting.\"",
        "\"If anyone comes asking after me, you haven't seen me.\" A smile that doesn't hold. \"Joking. Half joking.\""
    ],
    "indebtedClosed": [
        "\"If it's about money, I haven't got any. I owe it. That's different.\"",
        "\"Plenty of people are already looking for me. I don't need one more.\""
    ],
    "sanctioned": [
        "\"You heard, I suppose. Everyone heard.\" A shrug. \"At least you still come and talk to me.\"",
        "\"People look at me sideways since the sanction. You too, or not yet?\""
    ],
    "sanctionedClosed": [
        "\"Go and talk to someone in good standing. It'll save you trouble.\""
    ],
    "night": [
        "\"Can't sleep either?\" A glance at the roofs. \"At night the Bastion makes noises you don't hear by day.\"",
        "\"At this hour, you're either working or running from something. Which is it?\"",
        "\"Keep your voice down. The walls are thin and the guards are bored.\""
    ],
    "nightClosed": [
        "\"It's late. Whatever you want can wait till tomorrow.\""
    ],
    "crisisClosed": [
        "\"With everything going on right now, I'm in no mood to chat.\""
    ],
    "crisis_water": [
        "\"Seen the queue at the cistern? Two hours for the bottom of a bucket. And they tell us not to waste it.\"",
        "\"I dreamed of clear water last night. Woke up with a throat like cardboard.\""
    ],
    "crisis_fever": [
        "\"You're not coughing? Good. Stay away from the infirmary, they're short of beds.\"",
        "\"My neighbour's had a fever for three days. We leave water outside the door. Nobody goes in.\""
    ],
    "crisis_cold": [
        "\"The sun hasn't shown itself for days. We're burning whatever burns, even what we ought to keep.\"",
        "\"Can you still feel your fingers? I can't, not really.\""
    ],
    "crisis_riot": [
        "\"Were you out last night? Things were getting smashed near the rations. Nobody knows who started it; everyone knows who'll pay.\"",
        "\"Watch who's listening. Right now, one wrong sentence and you're on the wrong side.\""
    ],
    "crisis_ashstorm": [
        "\"Another mouthful of ash. How many days has the sky been grey like this?\"",
        "\"Put something over your face before you go out. The ones without masks cough black in the evenings.\""
    ],
    "crisis_ironEater": [
        "\"The forge is shut, did you know? Those creatures eat metal. A tool costs a week's pay now.\"",
        "\"I saw an Iron-Eater on a hinge. By the time I'd found a stick, there was no hinge left.\""
    ],
    "crisis_locusts": [
        "\"The locusts took everything. Seen the price of rations?\"",
        "\"You can hear them at night, those locusts. Like paper being crumpled, everywhere.\""
    ],
    "crisis_rondes": [
        "\"The presses are shut because of the Rondes. Without mycelium the infirmary will run out of everything.\"",
        "\"My cousin works in the galleries. He says the Rondes gnawed through a whole prop in one night.\""
    ],
    "crisis_hornets": [
        "\"Two more stings at the infirmary this morning. They say there's a house full of nests.\"",
        "\"If you hear a low buzzing, you run. You don't argue, you run.\""
    ],
    "crisis_vipers": [
        "\"The insect works are shut. The soot vipers were eating the stock. And what do we eat?\"",
        "\"Watch where you step. You can't see a viper in the soot.\""
    ],
    "crisis_weavers": [
        "\"The warehouses are shut, full of grey webs. The Weavers have covered everything.\"",
        "\"Seen the webs at the warehouses? Looks like someone wrapped the district up to throw it away.\""
    ],
    "you_kind": [
        "\"You know, the other day…\" A vague gesture. \"I still think about it. People don't do that here. You did.\"",
        "\"I kept what you gave me. Well, not all of it. I ate the rest.\" A smile. \"But I thought of you while I ate.\""
    ],
    "you_affection": [
        "Their gaze lingers a little longer than it needs to. \"I was wondering if you'd come by again. Well. Here you are.\"",
        "\"We're talking about nothing much, but I keep thinking about the other time. You too, or is it just me?\""
    ],
    "you_friend": [
        "\"Remember your joke the other day? I told it at work. Nobody laughed. I must tell it badly.\"",
        "\"With you, at least, I can say any old thing. It's restful.\""
    ],
    "you_humiliated": [
        "\"You've got the nerve to make small talk after what you said to me in front of everyone?\" The voice stays low, which is worse.",
        "\"I'm talking to you because I'm polite. Not because I've forgotten.\""
    ],
    "you_humiliatedClosed": [
        "\"After what you threw at me the other day? You're joking.\""
    ],
    "you_feared": [
        "A step back, almost despite themselves. \"I… yes. We can talk. As long as you stay where you are.\"",
        "Their eyes look for the way out before coming back to you. \"What do you want now? I haven't done anything to you.\""
    ],
    "you_fearedClosed": [
        "\"Leave me alone. Please.\" The \"please\" visibly costs something."
    ],
    "you_cheated": [
        "\"You want to chat? Fine. But I'm keeping a hand on my purse. You'll understand why.\"",
        "\"People say you're a decent sort. I know what was missing from my pockets the other day.\""
    ],
    "you_cheatedClosed": [
        "\"I don't talk to people who've robbed me. Not even to say hello.\""
    ],
    "owesYou": [
        "\"I haven't forgotten I owe you one. The day you need something, you come and find me.\"",
        "\"Until I've returned the favour, I won't feel easy. Tell me if there's anything I can do.\""
    ],
    "youOwe": [
        "\"By the way…\" The tone stays light; the eyes don't. \"You remember you owe me something? Just saying.\"",
        "\"We chat and we chat. But I'm still waiting for you to pay back what I lent you.\""
    ],
    "job_guard": [
        "\"With the uniform on, people talk to you differently. Had you noticed?\"",
        "\"Tell me, at the barracks, do you lot know who's stealing the rations, or do you just pretend not to?\""
    ],
    "job_inspector": [
        "\"A Council inspector making small talk. Should I be worried, or is it really just talk?\"",
        "\"Are you writing down everything I say? No? Shame. For once I had things to tell.\""
    ],
    "job_infirmary": [
        "\"You work at the infirmary? Then tell me honestly: this cough, is it bad or not?\"",
        "\"My sister says you were kind to her at the infirmary. Thank whoever looked after her for me.\""
    ],
    "job_forge": [
        "\"You smell of hot metal. You can hear it too, you talk louder than everyone else. The forge makes you deaf.\"",
        "\"If I've got a blade to straighten, can I come and see you? Cheap, mind.\""
    ],
    "job_market": [
        "\"At the market you know when prices are going up before everyone else. Go on, tell me.\"",
        "\"You sold me something last week. It held up. That surprised me.\""
    ],
    "job_courier": [
        "\"Still running all over the Bastion? You must hear a thing or two at the gates.\"",
        "\"If you've a letter for someone I know, will you tell me what's in it? No, of course not.\""
    ],
    "job_restaurant": [
        "\"Are you the one making the soup at the canteen? Then you're the one I should complain to.\"",
        "\"Yesterday's soup was good. I don't know if it was you, but I'm telling you anyway.\""
    ],
    "job_insect": [
        "\"You work with the insects? Doesn't it turn your stomach in the end? I couldn't.\"",
        "\"You bring the smell of the works home on you. Never mind. Round here everyone smells of something.\""
    ],
    "job_mycelium": [
        "\"At the presses? Watch your hands. I knew someone there. He's missing two fingers.\"",
        "\"Is it true the mycelium gets under your skin? You've got the colour a bit.\""
    ],
    "job_warehouse": [
        "\"At the warehouses you know what's really left in the stores. Will it last the winter?\"",
        "\"They say crates go missing where you work. You don't see a thing, I suppose.\""
    ],
    "job_none": [
        "\"Still no work? If I were you I'd try the barracks. They take anyone.\"",
        "\"Still looking for a place? It'll come. Places free up round here. Not always for good reasons.\""
    ],
    "you_kindClosed": [
        "\"About the other day. Thanks.\" The word comes out with difficulty, and it's all you'll get."
    ],
    "you_affectionClosed": [
        "\"Not here. Not in front of everyone.\""
    ],
    "you_friendClosed": [
        "\"Not in the mood for laughing today. Not even with you.\""
    ],
    "owesYouClosed": [
        "\"I owe you one, I know. No need to remind me.\""
    ],
    "youOweClosed": [
        "\"Come to chat? Pay me back what you owe first.\""
    ]
};

/* v0.4.0: one follow-up question on what the resident just brought up: [label, answer, answer without a known name]. */
setup.NPC.LIVED_FOLLOWUPS = setup.NPC.LIVED_FOLLOWUPS || {};
setup.NPC.LIVED_FOLLOWUPS.en = {
    "bereaved": [
        "Ask who they lost",
        "\"{dead}.\" A pause. \"We ate together in the evenings. Now I eat standing up, so I don't see the chair.\"",
        "\"Someone close. I haven't said the name out loud yet. Not today.\""
    ],
    "injured": [
        "Ask how it happened",
        "\"At work. One second not paying attention, and there you go. Worst of it is they docked me the day.\""
    ],
    "indebted": [
        "Ask who they owe money to",
        "\"{creditor}. {amount} tokens. Said like that it sounds like nothing. You try finding them.\"",
        "\"Who? Too many people. Forget it.\""
    ],
    "sanctioned": [
        "Ask what they're accused of",
        "\"Officially? A breach. Really, I said no to someone who was used to hearing yes.\""
    ],
    "crisis": [
        "Ask what else people are saying",
        "\"They say it'll last. They say the Council knew. They say a lot of things. Me, I'm stocking up.\""
    ],
    "night": [
        "Ask what keeps them awake",
        "\"Sums. Always sums. And a noise in the wall nobody else hears.\""
    ],
    "apology": [
        "Apologise",
        "\"An apology.\" A long look. \"I'll take it. Doesn't mean I forgive you. But I'll take it.\""
    ],
    "thanks": [
        "Say it made you glad too",
        "\"Then that makes two of us.\" A smile, quick but real."
    ],
    "release": [
        "Say they owe you nothing",
        "\"Nothing?\" A surprised silence. \"Nobody's ever said that to me here. Which is exactly why I won't forget it.\""
    ],
    "promise": [
        "Promise to pay them back soon",
        "\"Soon.\" They repeat the word slowly. \"Noted. I can count days too.\""
    ]
};
setup.translations.en["conversation.category.followUp"] = "Follow up";

/* v0.4.0: verbal habits, see 40b-npc-speech-tics.js. */
setup.NPC.SPEECH_TICS = setup.NPC.SPEECH_TICS || {};
setup.NPC.SPEECH_TICS.en = {
    "swearer": [
        "Bloody hell. ",
        "Shit. ",
        "Ash and rot. "
    ],
    "elder": [
        "Listen to me. ",
        "I'll tell you something. "
    ],
    "child": [
        " A foot scuffs the dust.",
        " Hands stay jammed deep in pockets."
    ],
    "cynic": [
        " Mind you, nobody complains in the graveyard.",
        " Eh. We'll all die. Just not today.",
        " Still. Could be worse. Could be on the Council."
    ],
    "seeker": [
        " You see?",
        " Anyway. You follow me."
    ],
    "suspicious": [
        " Why d'you ask?",
        " Who wants to know, exactly?"
    ],
    "counter": [
        "Fingers tap out a count on the nearest edge. ",
        "A glance at a notebook first. "
    ],
    "nervous": [
        " A small nervous laugh follows.",
        " Their eyes dart to the door, then back."
    ],
    "sigher": [
        "A sigh first. ",
        "A long breath out through the nose. "
    ]
};
