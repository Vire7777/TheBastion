"use strict";

/* Localized copy for the multi-event arcs. */
setup.translations = setup.translations || {};
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
  "arc.locker47.title": "LOCKER 47",
  "arc.locker47.lead": "At the Warehouses, {name} is struggling with a lock, using a thin tool. \"Lost my key,\" they tell you before you've asked a question. You look at the number: 47. This isn't their locker.\n\n\"Yours is further along.\"\n\"I know where my locker is.\"\n\nThe tool stays in the lock. You stay where you are too.\n\n\"Someone lent me this one.\"\n\"Without the key?\"\n\"With it. I told you, I lost it.\"\n\nThe tool slips. A finger goes into their mouth, then comes straight out with a grimace.\n\n\"Filthy bloody thing... Well? You could give me a hand instead of watching.\"",
  "arc.locker47.choice.help": "Help force the locker",
  "arc.locker47.choice.cut": "Demand a cut before helping",
  "arc.locker47.choice.question": "Question the story before deciding",
  "arc.locker47.choice.report": "Report the attempted break-in",
  "arc.locker47.choice.silent": "Walk away and keep quiet",
  "arc.locker47.result.title": "LOCKER 47",
  "arc.locker47.result.help_success": "The door flies open. {name} catches it with a knee and reaches towards you.\n\n\"Hold that.\"\n\nYou take the edge of the door while a bag fills with tools, ration tickets and small parts. A handful of washers rolls to the back of the locker. Those go in too.\n\n\"Taking everything?\"\n\"Not so loud.\"\n\nThe bag is closed. None of it comes your way.\n\n\"What about me?\"\n\"What about you? We haven't sold anything. Come on, let go of the door.\"",
  "arc.locker47.result.help_failure": "The metal lets out a long screech. You stop pulling. On the other side, {name} carries on a second too long.\n\n\"Stop!\"\n\"You're the one making the noise!\"\n\nFootsteps approach behind the stacks. The tool is pulled out of the lock; you both move away at once and get in each other's way.\n\n\"Not that way. Go.\"\n\nYou leave in different directions. The locker is still shut.",
  "arc.locker47.result.cut_success": "You ask for your share before touching anything.\n\n\"It's not even open!\" {name} protests.\n\"Exactly.\"\n\nA hand searches one pocket, stops, tries the other. You wait. Eventually, {amount} tokens are counted into your palm.\n\n\"Right. Now help. Don't stand there giving orders.\"\n\nThis time you both get to work. The lock gives; the tools and tickets disappear into a bag. Your advance is already in your pocket. The rest will depend on the sale.",
  "arc.locker47.result.cut_failure": "\"You want me to pay you to open my own locker?\"\n\"The one someone lent you.\"\n\n{name} starts to answer, thinks better of it, and puts the tool away.\n\n\"Forget it. Don't need you.\"\n\nYou stay a little longer. An exaggerated sigh reaches you.\n\n\"What? Want paying to leave as well?\"\n\nYou get nothing. The lock hasn't budged.",
  "arc.locker47.answer.question_success": "You ask who lent them the locker.\n\n\"Someone. What difference does it make?\"\n\"I could go and fetch their key.\"\n\"There isn't another one.\"\n\"Did you ask?\"\n\n{name} looks at the lock, then at the bent end of the tool.\n\n\"Fine. All right. It's not mine.\"\n\nYou step back from the door.\n\n\"Didn't have to make me go through all that, though. You knew from the start.\"\n\nThe tool disappears into a sleeve.\n\n\"So? Going to tell everyone?\"",
  "arc.locker47.answer.question_failure": "\"If someone lent you this one, why not empty your own locker?\"\n\"Because it's full.\"\n\"Of what?\"\n\n{name} finally looks up.\n\n\"My things. Want to go there together? Count them all?\"\n\nYou return to the key, the loan, the number. The explanations get longer without getting clearer.\n\n{name} turns back to the lock.\n\n\"Well? Are you helping, or counting my things?\"",
  "arc.locker47.result.reported": "You call for the guards. {name} pulls the tool out sharply.\n\n\"Wait. Wait, all right, I'll leave it.\"\n\nYou call again. The hand holding the tool is tucked against a thigh.\n\n\"Why are you doing this? It's still shut. Look!\"\n\nYou report the attempt and point out the damaged lock. The explanation about the lost key starts again, louder, and no more convincing.",
  "arc.locker47.result.silent": "You carry on down the aisle. The scraping stops behind you.\n\n\"Hey.\"\n\nYou don't turn round.\n\n\"Nothing. Never mind.\"\n\nAs you reach the corner, you hear the tool working against the lock again.",
  "arc.locker47.market.title": "THE CONTENTS OF LOCKER 47",
  "arc.locker47.market.lead": "At the Market, you recognise a chipped handle on {vendor}'s cloth, then a stamped fitting: the contents of locker 47. You pick up a tool to look underneath.\n\n\"Price is at the front.\"\n\"Not looking for the price.\"\n\nA hand reaches to take the tool back. You put it down yourself, with the mark showing. The hand changes direction and straightens a label.\n\n\"Right. What do you want?\"",
  "arc.locker47.market.choice.share": "Demand your share of the sale",
  "arc.locker47.market.choice.blackmail": "Demand more to keep quiet",
  "arc.locker47.market.choice.denounce": "Denounce the reseller and the stolen goods",
  "arc.locker47.market.choice.ignore": "Pretend you never recognised them",
  "arc.locker47.market.result.title": "THE CONTENTS OF LOCKER 47",
  "arc.locker47.market.result.share_success": "You ask for a share of the sale. {vendor} looks at the tool, then at your empty hands.\n\n\"What sales? It's all still here.\"\n\"Didn't get here by itself.\"\n\"I know. But I'm not paying everyone who reminds me.\"\n\nYou don't move aside. Eventually you're arguing over the amount, then over a token more or less. Finally, {amount} tokens are handed over.\n\n\"Go on. Let me work.\"\n\nYou pocket your share. Behind you, the price labels are put back in place.",
  "arc.locker47.market.result.share_failure": "\"A share of what?\" {vendor} asks.\n\"What it brings in.\"\n\"First it has to bring something in.\"\n\nYou remind them of your part in it. The reply comes with a gesture at the cloth.\n\n\"I've been here for hours. Getting things out, putting them away, listening to people who think everything's too expensive. You turn up and want your share.\"\n\"Without me, you'd have nothing to sell.\"\n\"Maybe. Still not giving you anything.\"\n\nYou keep trying. The tools are moved about one at a time, just to avoid looking at you. You leave without any money.",
  "arc.locker47.market.result.blackmail_success": "You demand more, and begin explaining loudly enough why you recognise these tools.\n\n\"Keep it down,\" says {vendor}.\n\nYou continue. A hand catches your wrist, then lets go at once.\n\n\"I heard you. I heard what you want. Now shut up for two seconds.\"\n\n{amount} tokens are taken out, counted and pushed towards you. You collect them.\n\n\"There. Now you can forget about me.\"\n\nThe hand waits until you're done before removing the tool in front of you.",
  "arc.locker47.market.result.blackmail_failure": "\"Pay me, or I tell people about the locker.\"\n\n{vendor} pulls both hands back as though you've dirtied the stall.\n\n\"Go on. Tell them why you know what was in it, too.\"\n\nYou try lowering your voice. The reply carries as far as the neighbouring stalls.\n\n\"Oh, no. You want money for a theft you helped with, and now I'm supposed to help you keep it quiet?\"\n\nYou get no tokens. Your threat has become an accusation that can be heard well beyond the counter.",
  "arc.locker47.market.result.denounced": "You point out the mark underneath the tool and say publicly where the goods came from.\n\n\"Not here.\"\n\"Where, then? In the empty locker?\"\n\nYou go back to describing the break-in. The hand reaching to cover the mark stops.\n\n\"You really going to tell them how it happened?\"\n\nYou give the details you know. The goods stay on the cloth: exposing the theft hasn't returned them to their owner.",
  "arc.locker47.market.result.ignored": "You put the tool down.\n\n\"Well?\"\n\"No. Nothing.\"\n\nYou pretend to look at something else, then leave. Behind you, someone calls out the price as though it were any other tool.",
  "arc.locker47.owner.title": "WHO OWNED LOCKER 47",
  "arc.locker47.owner.lead": "In the Lower District, {owner} comes up to you.\n\n\"Locker 47. That was mine.\"\n\nYou're trying to find an answer when the next words arrive.\n\n\"Someone told me you were there when it was opened. I want to know where my tools are.\"\n\"What exactly did they tell you?\"\n\"That you were there. Enough to come and ask, isn't it?\"\n\n{owner} rubs their hands, grease still caught around the nails.\n\n\"Took me days to get all that together. It wasn't a pile of old shit I'd left lying about. I used those things.\"\n\nTheir voice drops a little.\n\n\"Bring them back. Or give me six tokens to find replacements. But don't waste any more of my time.\"",
  "arc.locker47.owner.choice.name": "Name {thief} as the person who opened it",
  "arc.locker47.owner.choice.lie": "Lie and deny knowing anything",
  "arc.locker47.owner.choice.pay": "Pay six tokens and end the claim",
  "arc.locker47.owner.choice.threaten": "Threaten them into dropping it",
  "arc.locker47.owner.result.title": "WHO OWNED LOCKER 47",
  "arc.locker47.owner.result.name_success": "You give {thief}'s name. {owner} asks you to repeat it, then to describe the locker being opened.\n\n\"What was in the bag?\"\n\nYou explain what you saw. A question stops you halfway through.\n\n\"The tickets too?\"\n\"Yes.\"\n\"Right.\"\n\nIt takes a while for the conversation to resume.\n\n\"I'll check what you've said. But don't tell it like you were watching from a distance.\"\n\nYou're allowed to pass. You've supplied a lead, not brought the tools back.",
  "arc.locker47.owner.result.name_failure": "\"It was {thief} who opened it.\"\n\"And you?\" asks {owner}.\n\"I just told you who did it.\"\n\"I heard. I'm asking what you were doing.\"\n\nYou start again, dwelling on the tool, then the bag.\n\n\"See? You can tell me all about that. But every time I ask about you, you give me another name.\"\n\nYou can't shift the suspicion away from yourself. The conversation ends without agreement.",
  "arc.locker47.owner.result.lie_success": "You deny knowing anything. {owner} goes back to the place, then to when the locker was forced. Your answer doesn't change.\n\n\"But someone told me...\"\n\nYou wait for the rest. It doesn't come.\n\n\"Fine. I'll ask again.\"\n\nThe way is clear. Before you leave, there's one last request.\n\n\"If you hear anything, come and tell me. I need those tools.\"\n\nYou leave with that request on top of your lie.",
  "arc.locker47.owner.result.lie_failure": "\"I didn't even look in the bag.\"\n\n{owner} stops you at once.\n\n\"What bag?\"\n\nYou try to start the sentence again.\n\n\"I told you about my tools. You're telling me about a bag you didn't look in. So stop it.\"\n\nBelieving you is no longer an option. The discussion ends with the six tokens in compensation. You work out the balance: {paid} token(s) paid, {owed} still owed.\n\n\"And don't go telling people I asked you for a gift.\"",
  "arc.locker47.owner.result.paid": "You agree to pay six tokens in compensation. {owner} lets you work out what you can pay.\n\n\"It's not just to replace the lock, you understand?\"\n\"I understand.\"\n\"Right.\"\n\nA moment passes.\n\n\"Now I'll have to go looking. Find some that hold up reasonably well. Don't even know if...\"\n\nThe sentence trails off. Together you check the balance: {paid} token(s) paid, {owed} still owed out of six. You're allowed to leave; there's no attempt to keep the conversation going.",
  "arc.locker47.owner.result.threaten_success": "You take a step closer.\n\n\"Going to keep this up much longer?\"\n\n{owner} backs away, then looks over their shoulder. You advance again.\n\n\"I'm asking if we're done.\"\n\"Yes.\"\n\nYou stay close enough to make that voice speak again.\n\n\"Yes, we're done. Keep your tokens.\"\n\nYou pass. No more questions follow.",
  "arc.locker47.owner.result.threaten_failure": "You threaten {owner}. The reply comes almost in your face.\n\n\"Aren't you ashamed of yourself?\"\n\nYou repeat the warning.\n\n\"My tools! I'm asking about my tools, and this is what you do?\"\n\nThe voice carries down the passage. You gesture for quiet; that only makes it worse.\n\n\"No. You wanted to scare me, now you can listen.\"\n\nThe complaint continues loudly enough that your threat doesn't stay between the two of you.",
  "arc.smallDebt.title": "FIVE TOKENS UNTIL NEXT WEEK",
  "arc.smallDebt.lead": "{name} catches up with you between two stalls. You've talked before, though not enough for this to be easy. \"Could you spare five tokens? Just till next week.\" A glance at the shoppers, then back at you. \"I'll pay you back, all right? I'm not asking you to give them to me.\"",
  "arc.smallDebt.choice.lend": "Lend five tokens",
  "arc.smallDebt.choice.interest": "Lend five, seven to come back",
  "arc.smallDebt.choice.less": "Offer three tokens instead",
  "arc.smallDebt.choice.service": "Offer no money: ask for a future service",
  "arc.smallDebt.choice.refuse": "Refuse",
  "arc.smallDebt.result.title": "FIVE TOKENS UNTIL NEXT WEEK",
  "arc.smallDebt.result.lent": "You hand over {amount} tokens. {name} closes a fist around them. \"Next week.\" The promise is repeated more quietly, almost to themself.",
  "arc.smallDebt.result.interest_lent": "\"Five now, {owed} next week.\" Having done the sums, {name} holds out a hand. \"All right. Give them here.\" You hand over the tokens; they get counted once more before being put away.",
  "arc.smallDebt.result.interest_refused": "{name} shakes their head as soon as you mention interest. \"No. Forget it.\" No tokens change hands.",
  "arc.smallDebt.result.less": "You offer {amount} tokens. \"Oh.\" After a moment to work out the shortfall, {name} takes them. \"It's a start. I'll pay you back next week.\"",
  "arc.smallDebt.result.service": "You lend nothing. Instead, you ask for a favour when you need one. \"So you're asking me to owe you something?\" You confirm it. After a moment, {name} agrees. \"All right. You'll know where to find me.\"",
  "arc.smallDebt.result.refused": "You refuse. \"Right. I was only asking.\" Without pressing you, {name} heads back between the stalls. You have not finished your explanation.",
  "arc.smallDebt.repay.title": "THE SMALL DEBT COMES BACK",
  "arc.smallDebt.repay.lead": "A week later, {name} finds you by the stalls. One hand goes into a pocket and comes out empty; the other finally puts {offered} tokens in front of you.\n\n'Here. I came back, like I said.'\n\nYou remind them the debt was {owed}.\n\n'I know what I owe. Didn't ask you to count it for me.'\n\n{name} stares at the tokens. Neither of you has picked them up yet.",
  "arc.smallDebt.repay.choice.take": "Take the {offered} token(s)",
  "arc.smallDebt.repay.choice.full": "Demand the full {owed}",
  "arc.smallDebt.repay.choice.favor": "Take what is offered and turn the rest into a favor",
  "arc.smallDebt.repay.choice.forgive": "Take what is offered and forgive the rest",
  "arc.smallDebt.repay.result.title": "THE SMALL DEBT COMES BACK",
  "arc.smallDebt.repay.result.taken_full": "You collect the {offered} tokens. The amount covers the debt.\n\n'See?' says {name}. 'Told you I'd come back.'\n\n'You said it would be easy, too.'\n\n'Yeah. Shouldn't have said that.'\n\n{name} starts to smile, then stops when you keep counting. You put the tokens away; the debt is settled. You walk together for a little way without mentioning it again.",
  "arc.smallDebt.repay.result.taken_partial": "You take the {offered} tokens.\n\n'Let's leave it there. The rest doesn't matter.'\n\n{name} doesn't move.\n\n'Hang on. You mean you're wiping out the rest?'\n\n'I mean you don't owe me anything now.'\n\n'Oh.'\n\n{name} opens their mouth, closes it, then lets out an awkward little laugh.\n\n'I had an excuse ready. It wasn't a very good one. Glad I don't have to use it.'",
  "arc.smallDebt.repay.result.full_success": "You push the tokens back with two fingers.\n\n'I lent you {owed}. That's what I'm asking for.'\n\n'I know, but...'\n\n'No buts.'\n\n{name} searches their pockets, turns a lining out, counts and counts again. The last few tokens come from a little bundle they clearly didn't want to open. In the end, all {owed} are there.\n\n'Right. Happy?'\n\nYou say yes. {name} tucks the lining back in and leaves without wishing you a good day.",
  "arc.smallDebt.repay.result.full_failure": "'You promised me {owed}.'\n\n'And I've brought you {offered}. You think I came here for the pleasure of seeing you?'\n\nYou insist. {name} shoves the tokens towards you hard enough for one to roll to the edge of the table.\n\n'We aren't spending all evening counting the same things again. I've brought what I've brought.'\n\nYou gather the {offered} tokens. {name} waits with a set face until you're done.\n\n'Next time, just say no to me at the start.'\n\nThe debt is over. The ill feeling isn't.",
  "arc.smallDebt.repay.result.favor": "You take the {offered} tokens and tell {name} they owe you a favour.\n\n'What sort of favour?'\n\n'I'll tell you when I need it.'\n\n'Right. So you're keeping that one in the back of your head.'\n\nYou don't deny it. {name} hesitates, scratching at the edge of the table.\n\n'Fine. But when you come asking, talk to me like a person. I've had enough of this token business.'\n\nThe money is settled. The favour is still owed.",
  "arc.smallDebt.repay.result.forgiven": "You take the {offered} tokens and say that anything still missing is forgiven.\n\n'I'll still try to...'\n\n'No. We're done.'\n\n{name} holds a hand out, as though you're about to give them another bill.\n\n'Are you sure?'\n\nYou repeat that it's settled. {name} nods and looks away.\n\n'Thank you. I didn't really know how to come and see you.'\n\nYou part without another promise. There's no debt left this time.",
  "arc.smallDebt.shark.title": "THE GUARANTOR",
  "arc.smallDebt.shark.lead": "In the Lower District, {name} is waiting where the passage narrows. A notebook sticks out of a pocket. It takes two tries to find the right page.\n\n'{borrower}. Eight tokens. And you, guarantor.'\n\n'Guarantor? I never signed anything.'\n\n'Didn't say you signed.'\n\n{name} taps the line with an ink-stained finger.\n\n'Your name's what I was given. Could be a mistake. I'd love it to be a mistake. But I'm eight tokens short, and I haven't got all day to find out who's talking rubbish.'",
  "arc.smallDebt.shark.choice.convince": "Insist you never guaranteed anything",
  "arc.smallDebt.shark.choice.pay": "Pay the eight tokens",
  "arc.smallDebt.shark.choice.fight": "Fight rather than pay",
  "arc.smallDebt.shark.choice.flee": "Run",
  "arc.smallDebt.shark.result.title": "THE GUARANTOR",
  "arc.smallDebt.shark.result.convince_success": "'Show me where I agreed. A signature? A witness?'\n\n{name} runs a finger down the page and back up one line.\n\n'{borrower} gave me your name.'\n\n'That still isn't my agreement.'\n\n'Yes, yes. I heard you.'\n\nThe notebook shuts, but the hand stays on it.\n\n'I'll ask again. If I've come all this way for nothing, they'll hear about it.'\n\nYou're allowed past without paying. The anger has found someone else to visit.",
  "arc.smallDebt.shark.result.convince_failure": "You keep insisting you never gave your word. {name} listens while hunting for a pencil.\n\n'I'm listening. Go on.'\n\nYou explain again. The pencil turns up behind an ear.\n\n'Good. Now the tokens.'\n\n'You haven't listened at all!'\n\n'Oh, I have. I've heard two people telling me the other one ought to pay.'\n\nThey take {paid} token(s); {owed} remain against your name. {name} writes the figure down slowly, avoiding another argument.",
  "arc.smallDebt.shark.result.paid": "You say again that {borrower} is responsible. {name} holds out the open notebook.\n\n'Want me to strike out your name? Give me the tokens.'\n\n'And will you ask what they really owe you?'\n\n'That's my business.'\n\nThe tally is made: {paid} token(s) taken, {owed} still due out of eight. {name} copies the balance to another page without thanking you.\n\n'See? Wasn't that hard.'\n\nFor you, it was.",
  "arc.smallDebt.shark.result.fight_win": "You fight. By the time it ends, {name} is far enough away to stop reaching towards you. The notebook has fallen; it's picked up carefully, as if it mattered more than the fight.\n\n'Wasn't worth eight tokens,' {name} mutters.\n\nYou leave a clear path and walk away. Nobody collects this false guarantee. All you've won is a chance to get out of there.",
  "arc.smallDebt.shark.result.fight_loss": "You try to force your way through. The fight is over for you before you're finished wanting to fight.\n\n{name} straightens a sleeve.\n\n'I asked you nicely. What do we do now?'\n\nYou don't answer. They take {paid} token(s); {owed} remain due.\n\nThe notebook is put away. Nobody wants to hear your side of it.",
  "arc.smallDebt.shark.result.fled": "You run before {name} has finished speaking. The lanes let you lose them, not erase your name. Later they catch up.\n\n'We've gone all round the district for you,' one of the people chasing you says, still out of breath.\n\n{name} opens the notebook.\n\n'Eight, plus four for the running about. Twelve. You can argue, but that won't save anyone the walk.'\n\nThe amount rises to {total} tokens: {paid} taken and {owed} still owed. You almost have something to say about those extra four, but you've done enough running for today.",
  "arc.ignifereFollowup.title": "THERE WAS MORE THAN ONE",
  "arc.ignifereFollowup.lead": "Another worker has been bitten near the Forge machinery. The first bite was no isolated accident. The injured worker insists on finishing the shift, though one arm is clutched tight against the body.\n\n\"You'll finish bleeding on the parts,\" a colleague replies. \"Sit down.\"\n\nThe foreman barely looks at them. He's tracing a line of heat along the wall with one finger.\n\n\"We can argue about who let the filthy things in, or find the entrance. I'd rather do the second.\"\n\nThe colleague stares at him.\n\n\"And I'd rather bandage that arm first. We can do both, can't we?\"",
  "arc.ignifereFollowup.choice.traces": "Trace blood, droppings and movement marks (30 min)",
  "arc.ignifereFollowup.choice.hotspots": "Inspect hot ducts, cracks and machinery gaps (30 min)",
  "arc.ignifereFollowup.choice.workers": "Reconstruct where each attack happened with the workers (30 min)",
  "arc.ignifereFollowup.choice.refuse": "Leave the Forge to solve it without you",
  "arc.ignifereFollowup.opening.title": "THE OPENING",
  "arc.ignifereFollowup.opening.lead": "The tracks lead to the same hot wall. Behind a warped plate, a narrow duct runs into the machinery. Its edges are scratched. One worker mutters that the heat makes the Ignifères react faster. He keeps both hands safely behind his back.\n\n\"Walked past that three times,\" one worker says. \"Three times.\"\n\nSomeone else answers without malice.\n\n\"And you'll walk past a fourth if you put your hand in there.\"\n\nYou lift the plate with a tool. A sharp little noise comes from the duct. Nobody volunteers to look inside.",
  "arc.ignifereFollowup.choice.cool": "Cool the section before going near the opening",
  "arc.ignifereFollowup.choice.traps": "Set traps around the opening",
  "arc.ignifereFollowup.choice.seal": "Seal the opening immediately",
  "arc.ignifereFollowup.choice.smoke": "Use smoke to drive them out",
  "arc.ignifereFollowup.choice.bait": "Bait them out and kill them as they emerge",
  "arc.ignifereFollowup.choice.worker": "Send {worker} forward to flush them out",
  "arc.ignifereFollowup.choice.report": "Mark the opening and leave the decision to the Forge",
  "arc.ignifereFollowup.result.title": "THE IGNIFERE OPENING",
  "arc.ignifereFollowup.result.search_failure": "You compare tracks, cracks and the heat of the machinery. None of your leads holds up.\n\nAt the back of the workshop someone shouts. Workers abandon their stations and rush over. You arrive too late to tell what happened.\n\n\"Well? Find it?\" the foreman asks.\n\nYou shake your head.\n\n\"Right. Neither did I.\"\n\nHe doesn't blame you. That's almost worse: the Forge resumes work with everyone watching the floor.",
  "arc.ignifereFollowup.result.refused": "\"No,\" you say. \"I'm not taking this on.\"\n\nThe foreman nods without asking why.\n\n\"All right. We'll manage with the people we've got.\"\n\nA worker swaps a short pair of tongs for longer ones.\n\n\"Should've done this before the first bite,\" they tell a neighbour.\n\nNobody stops you. The people who keep working here are left with the risk.",
  "arc.ignifereFollowup.result.cool_success": "The machines on this side are shut down. They have to cool, and the workers hate waiting.\n\n\"There goes the morning,\" somebody grumbles.\n\n\"Rather lose your leg?\"\n\nWhen the Ignifères finally come out of the duct, you can track them across the cooling stone. Tongs and traps catch them.\n\n\"That one under the bench!\"\n\nOne last pair of tongs closes. You can reach and seal the opening. The machinery only starts again after the corners have been checked.",
  "arc.ignifereFollowup.result.cool_failure": "You wait for the wall to lose its heat. A worker grows impatient and points out a strip of stone that finally seems cool.\n\n\"You can cross there. I think.\"\n\nThe moment you advance, a shadow darts between your boots. The bite makes you drop the tool.\n\n\"Shit, get back!\"\n\nSomeone pulls you away by the unhurt arm. You're bleeding, and the stone behind you is still hot. Nobody claims it was safe now.",
  "arc.ignifereFollowup.result.traps_success": "You set traps along the one hot strip leading to the duct. A worker approaches with tongs that are far too short.\n\n\"Get the long ones. I'm not picking up your fingers.\"\n\nThey change tools, muttering. One snap, then two more. The Ignifères follow exactly the route you expected. They're removed with the long tongs.\n\n\"See?\" the worker asks.\n\n\"Yes. Especially that you've still got your fingers.\"\n\nThe way is clear; you can deal with the opening.",
  "arc.ignifereFollowup.result.traps_failure": "The first trap snaps shut on empty air. Someone says it needs straightening.\n\n\"Hang on, I'll...\"\n\n\"Behind you!\"\n\nYou turn too late. One creature darts under the workbench, another bites you. Everyone climbs onto something or grabs at tongs.\n\n\"I told you to wait!\" someone yells.\n\nYou retreat gripping the wound. The argument carries on behind you; the passage is still uncontrolled.",
  "arc.ignifereFollowup.result.seal_success": "You set the plate without standing in front of the opening. Two workers hold it steady.\n\n\"Higher. No, not on my side, you'll crush my fingers.\"\n\nYou straighten the sheet metal and close the gaps one by one. The last hammer blow rings inside the duct.\n\nNobody speaks for a moment. Then someone brings a lamp close to the edges.\n\n\"It holds.\"\n\n\"For today,\" the foreman says. \"We'll check again tomorrow.\"\n\nThe opening is sealed, although the Forge hasn't forgotten what was inside.",
  "arc.ignifereFollowup.result.seal_failure": "The plate appears to hold. A worker puts down a hammer and is already talking about the backlog.\n\nScratching cuts the sentence short. On the wrong side of the wall.\n\n\"Wait... was one of them already out?\"\n\nSomething darts past your boot. The bite is quick; your leg gives way.\n\n\"Get back!\"\n\nThe plate is still in place, but it hasn't removed what was already loose in the workshop.",
  "arc.ignifereFollowup.result.smoke_success": "Smoke runs through the duct. The workers wait behind raised tools at the end of the cooled passage.\n\n\"Think they'll come out here?\"\n\n\"Hope so. I'd hate to explain why I filled the Forge with smoke for nothing.\"\n\nThe first creatures rush out. They slow on the cold flags, then try to turn back towards the heat.\n\n\"Now!\"\n\nThe tongs come down at the right moment. One worker keeps coughing after the others have stopped.\n\n\"Next time, let's try it without cooking my lungs.\"\n\nThe Ignifères that came out no longer move.",
  "arc.ignifereFollowup.result.smoke_failure": "You watch the cooled passage. Nothing comes.\n\n\"Is it working?\" somebody asks behind you.\n\nThe first scream answers. The smoke has driven the creatures through another outlet, into the middle of the workstations.\n\nWorkers turn with their tongs. You try to turn one creature away, but the bite reaches you before you can back off.\n\n\"We should've watched the other end too!\" someone shouts.\n\nNobody has an answer that doesn't sting.",
  "arc.ignifereFollowup.result.bait_success": "The bait trembles at the end of its cord.\n\n\"Not yet,\" a worker whispers. \"Wait for it to come closer.\"\n\nThe first Ignifère leaps for it. You pull and the others follow. Spades crash down, then a bar pins the last creature against the stone.\n\n\"That's all of them?\"\n\nNobody answers. You wait before the opening until your legs start to shake from fatigue.\n\nOne worker checks their boots, then a neighbour's despite the protests. No bites this time. You can approach the duct.",
  "arc.ignifereFollowup.result.bait_failure": "The bait moves too soon. The first creature stops, then turns towards the machinery. The others follow.\n\n\"Bring them back!\"\n\n\"How do you expect me to do that?\"\n\nThe spades wait in the wrong place. You drop the cord to retreat, but an Ignifère bites before you find your footing.\n\nSomeone grabs you under the arm while the others try to block the exit. The attempt has failed, and the opening remains uncontrolled.",
  "arc.ignifereFollowup.result.worker_success": "You ask {worker} to go in front of the opening.\n\n\"Why me?\"\n\nYou insist. The answer comes after a glance towards the other workers.\n\n\"All right. But you move if I shout.\"\n\nThe Ignifères emerge and fall into the traps. You stay at the distance you had planned for yourself.\n\nWhen it is over, {worker} returns without looking at you.\n\n\"At least it worked,\" you say.\n\n\"Funny how easy that is to say from over there.\"\n\nThey go back to work without accepting your explanation.",
  "arc.ignifereFollowup.result.worker_failure": "At your command, {worker} advances. Somebody mutters that the traps aren't ready. You silence them with a gesture.\n\nThe Ignifères emerge too early. A scream, a fall; the whole workshop suddenly moves.\n\nYou approach to help. Blood is staining {worker}'s clothes; they grit their teeth getting up.\n\n\"Don't touch me.\"\n\nA colleague steps between you and takes the injured arm. Nobody asks what you think should happen next.",
  "arc.ignifereFollowup.result.reported": "You mark the outline of the hole and fetch the foreman. He crouches to inspect the scratches, then gets up rather too quickly.\n\n\"Good. At least we know where to look.\"\n\n\"And now?\" a worker asks.\n\n\"Now we decide how to seal it. Without your fingers, I hope.\"\n\nTools begin moving away from the wall. You leave the Forge to prepare what happens next. Nothing has been sealed yet."
});

/* Multi-event consequence arcs.  These deliberately begin with a player choice;
 * later scenes exist only because the player took part in the first one. */
setup.StoryArcs = setup.StoryArcs || {};
const SA = setup.StoryArcs;
const ARCSE = setup.StoryEvents;

SA.LOCATIONS = ARCSE.LOCATIONS;
SA.nowDay = () => Math.max(1, Number(setup.WorldState.currentDay()) || 1);
SA.thread = id => setup.ContextEvents.thread(id);
SA.activeThread = id => {
    const thread = SA.thread(id);
    return thread && thread.status === "active" ? thread : null;
};
SA.afterDay = thread => !thread || !Number.isFinite(Number(thread.eligibleDay)) || SA.nowDay() >= Number(thread.eligibleDay);
SA.person = id => ARCSE.person(id);
SA.liveActor = id => {
    const person = SA.person(id);
    return person && person.alive !== false ? person : null;
};
SA.pickPresent = function (locationId, excluded) {
    const blocked = setup.LongStoryArcs.reservedActorIds();
    (excluded || []).filter(Boolean).forEach(id => blocked.add(id));
    const candidates = ARCSE.adults(locationId).filter(person => !blocked.has(person.id)
        && !(setup.NPC.isStoryUnavailable && setup.NPC.isStoryUnavailable(person)));
    return candidates.length ? candidates[setup.RNG.int(0, candidates.length - 1, `arc-cast:${locationId}`)] : null;
};
SA.ensureActor = function (thread, actorId, outcome = "actor_unavailable") {
    if (!thread || !SA.liveActor(actorId)) {
        if (thread) setup.ContextEvents.closeThread(thread.id, outcome);
        return false;
    }
    return true;
};
SA.name = person => ARCSE.name(person);
SA.rel = (person, changes) => ARCSE.rel(person, changes);
SA.finish = (instance, key, outcome, tone, values, details) => ARCSE.finish(instance, key, outcome, tone, values, details);
SA.resolve = (person, action, difficulty, skills, context) => ARCSE.resolve(person, action, difficulty, skills, context);
SA.credit = amount => setup.Economy.credit(Math.max(0, Math.floor(Number(amount) || 0)));

SA.takeCost = function (amount, options) {
    const due = Math.max(0, Math.floor(Number(amount) || 0));
    const paid = Math.min(due, Math.max(0, Number(setup.Economy.tokens()) || 0));
    if (paid > 0) setup.Economy.pay(paid);
    const unpaid = due - paid;
    let debt = null;
    if (unpaid > 0 && setup.EconomicPressure && typeof setup.EconomicPressure.addDebt === "function") {
        const settings = options || {};
        debt = setup.EconomicPressure.addDebt({
            principal: unpaid,
            fee: 0,
            creditorId: settings.creditorId || "story-arc",
            creditorKey: settings.creditorKey || "economy.creditor.unknown",
            creditorPersonId: settings.creditorPersonId || null,
            creditorName: settings.creditorName || null,
            locationId: Number(settings.locationId) || setup.WorldState.locationId(),
            dueMinute: setup.WorldState.absoluteMinute() + (Number(settings.dueMinutes) || 2 * 1440),
            reasonKey: settings.reasonKey || "economy.debt.reason.credit"
        });
    }
    return { due, paid, unpaid, debt };
};

SA.closeWhenLockerDone = function (thread) {
    if (thread && thread.marketDone && thread.ownerDone) setup.ContextEvents.closeThread("locker47", "resolved");
};
SA.lockerOwnerAvailable = function (thread) {
    if (!thread || thread.status !== "active" || thread.ownerDone) return false;
    if (SA.liveActor(thread.ownerId)) return true;
    // Losing the owner does not cancel the already-staged market follow-up.
    thread.ownerDone = true;
    thread.ownerOutcome = "actor_unavailable";
    SA.closeWhenLockerDone(thread);
    return false;
};

SA.startLocker47 = function (thief, sharePromised, ownerId) {
    return setup.ContextEvents.startThread("locker47", {
        stage: 1,
        thiefId: thief ? thief.id : null,
        ownerId: ownerId || null,
        participated: true,
        sharePromised: Boolean(sharePromised),
        marketDone: false,
        ownerDone: false,
        startedDay: SA.nowDay(),
        eligibleDay: SA.nowDay() + 2
    });
};

SA.openLocker47 = function (instance) {
    const thief = SA.person(instance.actorIds && instance.actorIds[0]);
    const name = SA.name(thief);
    setup.ContextEvents.openScene(setup.t("arc.locker47.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("arc.locker47.lead", { name }));
        setup.ContextEvents.answers(content, instance);
        const admitted = (instance.asked || []).some(entry => entry && entry.admitted);
        const actions = ARCSE.actions(content);
        if (!admitted) setup.ContextEvents.addButton(actions, setup.t("arc.locker47.choice.help"), () => {
            const result = SA.resolve(thief, "locker47Force", 8, ["mechanics", "strength", "deception"], "work");
            if (result.success) {
                SA.startLocker47(thief, false, instance.ownerId);
                SA.rel(thief, { familiarity: 4, affinity: 2, trust: 2 });
                return SA.finish(instance, "arc.locker47", "help_success", "neutral", { name });
            }
            SA.rel(thief, { familiarity: 2, respect: -1 });
            return SA.finish(instance, "arc.locker47", "help_failure", "bad", { name });
        });
        if (!admitted) setup.ContextEvents.addButton(actions, setup.t("arc.locker47.choice.cut"), () => {
            const result = SA.resolve(thief, "locker47Cut", 8, ["commerce", "intimidation", "streetwise"]);
            if (result.success) {
                SA.credit(2);
                SA.startLocker47(thief, true, instance.ownerId);
                SA.rel(thief, { familiarity: 4, affinity: 1, respect: 2, trust: 1 });
                return SA.finish(instance, "arc.locker47", "cut_success", "good", { name, amount: 2 });
            }
            SA.rel(thief, { familiarity: 2, affinity: -1, respect: -1 });
            return SA.finish(instance, "arc.locker47", "cut_failure", "neutral", { name });
        });
        if (!setup.ContextEvents.asked(instance, "question")) setup.ContextEvents.addButton(actions, setup.t("arc.locker47.choice.question"), () => {
            const result = SA.resolve(thief, "locker47Question", 7, ["instinct", "reasoning", "observation"]);
            /* v0.4.0: asking keeps the scene open; an admission leaves only report or silence. */
            return setup.ContextEvents.ask(instance, "question", `arc.locker47.answer.question_${result.success ? "success" : "failure"}`,
                setup.ContextEvents.withGenders(instance, { name }), { admitted: result.success });
        }, { className: "is-discussion" });
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.choice.report"), () => {
            SA.rel(thief, { familiarity: 3, affinity: -4, trust: -4, resentment: 4 });
            setup.Reputation.district.change(SA.LOCATIONS.warehouses, 1, "locker47Reported");
            return SA.finish(instance, "arc.locker47", "reported", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.choice.silent"), () => {
            SA.rel(thief, { familiarity: 2, trust: 1 });
            return SA.finish(instance, "arc.locker47", "silent", "neutral", { name });
        });
    }, "arc-locker47-modal");
};

SA.openLocker47Market = function (instance) {
    const thread = SA.activeThread("locker47");
    const thief = thread ? SA.person(thread.thiefId) : null;
    const vendor = SA.person(instance.actorIds && instance.actorIds[0]);
    const vendorName = SA.name(vendor);
    const thiefName = SA.name(thief);
    const done = outcome => {
        if (thread) { thread.marketDone = true; thread.marketOutcome = outcome; SA.closeWhenLockerDone(thread); }
    };
    setup.ContextEvents.openScene(setup.t("arc.locker47.market.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("arc.locker47.market.lead", { vendor: vendorName, thief: thiefName }));
        const actions = ARCSE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.market.choice.share"), () => {
            const result = SA.resolve(vendor, "locker47MarketShare", thread && thread.sharePromised ? 6 : 9, ["commerce", "intimidation", "streetwise"]);
            if (result.success) {
                const amount = thread && thread.sharePromised ? 4 : 3;
                SA.credit(amount);
                SA.rel(vendor, { familiarity: 3, respect: 1, fear: 1 });
                if (thief) SA.rel(thief, { familiarity: 2, trust: thread && thread.sharePromised ? 1 : -1 });
                done("share");
                return SA.finish(instance, "arc.locker47.market", "share_success", "good", { vendor: vendorName, amount });
            }
            SA.rel(vendor, { familiarity: 3, affinity: -2 });
            done("shareFailed");
            return SA.finish(instance, "arc.locker47.market", "share_failure", "neutral", { vendor: vendorName });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.market.choice.blackmail"), () => {
            const result = SA.resolve(vendor, "locker47MarketBlackmail", 10, ["intimidation", "deception", "streetwise"]);
            if (result.success) {
                SA.credit(6);
                SA.rel(vendor, { familiarity: 4, fear: 5, affinity: -3, resentment: 4 });
                if (thief) SA.rel(thief, { familiarity: 3, trust: -3, resentment: 3 });
                done("blackmail");
                return SA.finish(instance, "arc.locker47.market", "blackmail_success", "good", { vendor: vendorName, amount: 6 });
            }
            setup.Reputation.district.change(SA.LOCATIONS.market, -2, "locker47BlackmailFailed");
            done("blackmailFailed");
            return SA.finish(instance, "arc.locker47.market", "blackmail_failure", "bad", { vendor: vendorName });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.market.choice.denounce"), () => {
            setup.Reputation.district.change(SA.LOCATIONS.market, 1, "locker47FenceDenounced");
            if (thief) SA.rel(thief, { familiarity: 4, trust: -5, affinity: -3, resentment: 5 });
            done("denounced");
            return SA.finish(instance, "arc.locker47.market", "denounced", "neutral", { vendor: vendorName, thief: thiefName });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.market.choice.ignore"), () => {
            done("ignored");
            return SA.finish(instance, "arc.locker47.market", "ignored", "neutral", { vendor: vendorName });
        });
    }, "arc-locker47-market-modal");
};

SA.openLocker47Owner = function (instance) {
    const thread = SA.activeThread("locker47");
    const thief = thread ? SA.person(thread.thiefId) : null;
    const owner = SA.lockerOwnerAvailable(thread) ? SA.liveActor(thread.ownerId) : null;
    if (!owner) return false;
    const ownerName = SA.name(owner);
    const thiefName = SA.name(thief);
    const done = outcome => {
        if (thread) { thread.ownerDone = true; thread.ownerOutcome = outcome; SA.closeWhenLockerDone(thread); }
    };
    setup.ContextEvents.openScene(setup.t("arc.locker47.owner.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("arc.locker47.owner.lead", { owner: ownerName }));
        const actions = ARCSE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.owner.choice.name", { thief: thiefName }), () => {
            const result = SA.resolve(owner, "locker47NameThief", 7, ["persuasion", "reasoning", "composure"]);
            if (result.success) {
                SA.rel(owner, { familiarity: 3, trust: 1 });
                if (thief) SA.rel(thief, { familiarity: 4, trust: -5, resentment: 5 });
                done("namedThief");
                return SA.finish(instance, "arc.locker47.owner", "name_success", "good", { owner: ownerName, thief: thiefName });
            }
            done("nameFailed");
            return SA.finish(instance, "arc.locker47.owner", "name_failure", "bad", { owner: ownerName, thief: thiefName });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.owner.choice.lie"), () => {
            const result = SA.resolve(owner, "locker47OwnerLie", 9, ["deception", "composure", "streetwise"]);
            SA.rel(owner, result.success ? { familiarity: 2 } : { familiarity: 3, trust: -3, resentment: 3 });
            if (result.success) {
                done("lied");
                return SA.finish(instance, "arc.locker47.owner", "lie_success", "neutral", { owner: ownerName });
            }
            const cost = SA.takeCost(6, { creditorId: "locker47-owner", creditorPersonId: owner && owner.id, creditorName: ownerName, locationId: SA.LOCATIONS.lower });
            done("lieCaught");
            return SA.finish(instance, "arc.locker47.owner", "lie_failure", "bad", { owner: ownerName, paid: cost.paid, owed: cost.unpaid });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.owner.choice.pay"), () => {
            const cost = SA.takeCost(6, { creditorId: "locker47-owner", creditorPersonId: owner && owner.id, creditorName: ownerName, locationId: SA.LOCATIONS.lower });
            SA.rel(owner, { familiarity: 3, respect: 1 });
            done("paid");
            return SA.finish(instance, "arc.locker47.owner", "paid", "neutral", { owner: ownerName, paid: cost.paid, owed: cost.unpaid });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.owner.choice.threaten"), () => {
            const result = SA.resolve(owner, "locker47OwnerThreat", 10, ["intimidation", "combat", "composure"]);
            SA.rel(owner, result.success ? { familiarity: 3, fear: 5, affinity: -2 } : { familiarity: 4, affinity: -4, resentment: 4 });
            if (result.success) {
                done("threatened");
                return SA.finish(instance, "arc.locker47.owner", "threaten_success", "neutral", { owner: ownerName });
            }
            setup.Reputation.district.change(SA.LOCATIONS.lower, -2, "locker47OwnerThreatFailed");
            done("threatFailed");
            return SA.finish(instance, "arc.locker47.owner", "threaten_failure", "bad", { owner: ownerName });
        });
    }, "arc-locker47-owner-modal");
};

SA.knownMarketPeople = function () {
    return ARCSE.adults(SA.LOCATIONS.market).filter(person => {
        const relation = person && person.playerRelation || {};
        return (Number(relation.familiarity) || 0) >= 8;
    });
};

SA.startSmallDebt = function (borrower, lent, owed) {
    const branch = setup.RNG.chance(55, "small-debt-branch") ? "repay" : "shark";
    return setup.ContextEvents.startThread("smallDebt", {
        stage: 1,
        borrowerId: borrower ? borrower.id : null,
        lent: Math.max(1, Number(lent) || 5),
        owed: Math.max(1, Number(owed) || 5),
        branch,
        resolved: false,
        startedDay: SA.nowDay(),
        eligibleDay: SA.nowDay() + 7
    });
};

SA.openSmallDebt = function (instance) {
    const borrower = SA.person(instance.actorIds && instance.actorIds[0]);
    const name = SA.name(borrower);
    const canPay5 = setup.Economy.tokens() >= 5;
    const canPay3 = setup.Economy.tokens() >= 3;
    setup.ContextEvents.openScene(setup.t("arc.smallDebt.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("arc.smallDebt.lead", { name }));
        const actions = ARCSE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.choice.lend"), () => {
            if (setup.Economy.tokens() < 5) return;
            setup.Economy.pay(5);
            SA.startSmallDebt(borrower, 5, 5);
            SA.rel(borrower, { familiarity: 4, affinity: 3, trust: 2 });
            return SA.finish(instance, "arc.smallDebt", "lent", "good", { name, amount: 5 });
        }, { disabled: !canPay5 });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.choice.interest"), () => {
            if (setup.Economy.tokens() < 5) return;
            const result = SA.resolve(borrower, "smallDebtInterest", 7, ["commerce", "persuasion", "streetwise"]);
            if (!result.success) {
                SA.rel(borrower, { familiarity: 2, affinity: -1 });
                return SA.finish(instance, "arc.smallDebt", "interest_refused", "neutral", { name });
            }
            setup.Economy.pay(5);
            SA.startSmallDebt(borrower, 5, 7);
            SA.rel(borrower, { familiarity: 4, respect: 1, trust: 1 });
            return SA.finish(instance, "arc.smallDebt", "interest_lent", "neutral", { name, amount: 5, owed: 7 });
        }, { disabled: !canPay5 });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.choice.less"), () => {
            if (setup.Economy.tokens() < 3) return;
            setup.Economy.pay(3);
            SA.startSmallDebt(borrower, 3, 3);
            SA.rel(borrower, { familiarity: 3, affinity: 1, trust: 1 });
            return SA.finish(instance, "arc.smallDebt", "less", "neutral", { name, amount: 3 });
        }, { disabled: !canPay3 });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.choice.service"), () => {
            if (setup.NPCMemory && typeof setup.NPCMemory.addFavorFromNpc === "function") setup.NPCMemory.addFavorFromNpc(borrower, 1, "smallDebtServiceInstead");
            SA.rel(borrower, { familiarity: 3, respect: 1 });
            return SA.finish(instance, "arc.smallDebt", "service", "neutral", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.choice.refuse"), () => {
            SA.rel(borrower, { familiarity: 2, affinity: -1 });
            return SA.finish(instance, "arc.smallDebt", "refused", "neutral", { name });
        });
    }, "arc-small-debt-modal");
};

SA.openSmallDebtRepay = function (instance) {
    const thread = SA.activeThread("smallDebt");
    if (!SA.ensureActor(thread, thread && thread.borrowerId)) return false;
    const borrower = SA.liveActor(thread.borrowerId);
    const name = SA.name(borrower);
    const owed = Math.max(1, Number(thread && thread.owed) || 5);
    const offered = Math.max(0, Math.min(owed + 2, Number(instance.offered) || owed));
    const close = outcome => {
        if (thread) { thread.resolved = true; thread.repaymentOutcome = outcome; setup.ContextEvents.closeThread("smallDebt", outcome); }
    };
    setup.ContextEvents.openScene(setup.t("arc.smallDebt.repay.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("arc.smallDebt.repay.lead", { name, offered, owed }));
        const actions = ARCSE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.repay.choice.take", { offered }), () => {
            SA.credit(offered);
            SA.rel(borrower, { familiarity: 3, trust: offered >= owed ? 2 : -1, respect: 1 });
            close("accepted");
            return SA.finish(instance, "arc.smallDebt.repay", offered >= owed ? "taken_full" : "taken_partial", offered >= owed ? "good" : "neutral", { name, offered, owed });
        }, { disabled: offered <= 0 });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.repay.choice.full", { owed }), () => {
            const result = SA.resolve(borrower, "smallDebtDemandFull", 8, ["persuasion", "intimidation", "commerce"]);
            if (result.success) {
                SA.credit(owed);
                SA.rel(borrower, { familiarity: 4, affinity: -2, respect: 1, trust: -1 });
                close("forcedFull");
                return SA.finish(instance, "arc.smallDebt.repay", "full_success", "good", { name, owed });
            }
            if (offered > 0) SA.credit(offered);
            SA.rel(borrower, { familiarity: 4, affinity: -3, trust: -2, resentment: 2 });
            close("demandFailed");
            return SA.finish(instance, "arc.smallDebt.repay", "full_failure", "bad", { name, offered, owed });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.repay.choice.favor"), () => {
            if (offered > 0) SA.credit(offered);
            if (setup.NPCMemory && typeof setup.NPCMemory.addFavorFromNpc === "function") setup.NPCMemory.addFavorFromNpc(borrower, 1, "smallDebtRemainderFavor");
            SA.rel(borrower, { familiarity: 4, affinity: 2, trust: 2 });
            close("favor");
            return SA.finish(instance, "arc.smallDebt.repay", "favor", "good", { name, offered, owed });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.repay.choice.forgive"), () => {
            if (offered > 0) SA.credit(offered);
            SA.rel(borrower, { familiarity: 4, affinity: 4, trust: 3 });
            close("forgiven");
            return SA.finish(instance, "arc.smallDebt.repay", "forgiven", "good", { name, offered, owed });
        });
    }, "arc-small-debt-repay-modal");
};

SA.openSmallDebtShark = function (instance) {
    const thread = SA.activeThread("smallDebt");
    if (!SA.ensureActor(thread, thread && thread.borrowerId)) return false;
    const borrower = SA.liveActor(thread.borrowerId);
    const shark = SA.person(instance.actorIds && instance.actorIds[0]);
    const name = SA.name(shark);
    const borrowerName = SA.name(borrower);
    const close = outcome => {
        if (thread) { thread.resolved = true; thread.sharkOutcome = outcome; setup.ContextEvents.closeThread("smallDebt", outcome); }
    };
    const payOrDebt = amount => SA.takeCost(amount, {
        creditorId: "false-guarantor-shark",
        creditorPersonId: shark && shark.id,
        creditorName: name,
        locationId: SA.LOCATIONS.lower,
        dueMinutes: 2 * 1440
    });
    setup.ContextEvents.openScene(setup.t("arc.smallDebt.shark.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("arc.smallDebt.shark.lead", { name, borrower: borrowerName, amount: 8 }));
        const actions = ARCSE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.shark.choice.convince"), () => {
            const result = SA.resolve(shark, "falseGuarantorRefute", 9, ["persuasion", "reasoning", "streetwise", "composure"]);
            SA.rel(shark, result.success ? { familiarity: 3, respect: 1 } : { familiarity: 3, affinity: -2, resentment: 2 });
            if (result.success) {
                if (borrower) SA.rel(borrower, { familiarity: 4, trust: -4, affinity: -3, resentment: 4 });
                close("refuted");
                return SA.finish(instance, "arc.smallDebt.shark", "convince_success", "good", { name, borrower: borrowerName });
            }
            const cost = payOrDebt(8);
            close("convinceFailed");
            return SA.finish(instance, "arc.smallDebt.shark", "convince_failure", "bad", { name, paid: cost.paid, owed: cost.unpaid });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.shark.choice.pay"), () => {
            const cost = payOrDebt(8);
            if (borrower) SA.rel(borrower, { familiarity: 4, trust: -5, affinity: -4, resentment: 5 });
            close("paid");
            return SA.finish(instance, "arc.smallDebt.shark", "paid", "bad", { name, borrower: borrowerName, paid: cost.paid, owed: cost.unpaid });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.shark.choice.fight"), () => {
            setup.ContextEvents.setResolving(true);
            setup.FightMinigame.start({
                opponents: [shark].filter(Boolean), opponent: shark || null, context: "falseGuarantorShark", stakes: "debt",
                maxExchanges: 7,
                onFinish: result => {
                    setup.ContextEvents.setResolving(false);
                    const won = result && ["win", "mercy", "overkill"].includes(result.outcome);
                    if (won) {
                        SA.rel(shark, { familiarity: 5, fear: 6, affinity: -5, resentment: 5 });
                        close("fightWon");
                        return SA.finish(instance, "arc.smallDebt.shark", "fight_win", "neutral", { name });
                    }
                    const cost = payOrDebt(8);
                    close("fightLost");
                    return SA.finish(instance, "arc.smallDebt.shark", "fight_loss", "bad", { name, paid: cost.paid, owed: cost.unpaid });
                }
            });
        }, { className: "is-danger" });
        setup.ContextEvents.addButton(actions, setup.t("arc.smallDebt.shark.choice.flee"), () => {
            const cost = payOrDebt(12);
            setup.PlayerState.adjustStress(8);
            setup.Reputation.district.change(SA.LOCATIONS.lower, -1, "falseGuarantorFled");
            close("fled");
            return SA.finish(instance, "arc.smallDebt.shark", "fled", "bad", { name, paid: cost.paid, owed: cost.unpaid, total: 12 });
        });
    }, "arc-small-debt-shark-modal");
};

SA.ensureIgnif\u00e8reThread = function (record) {
    if (SA.activeThread("ignifereForgeArc")) return SA.activeThread("ignifereForgeArc");
    return setup.ContextEvents.startThread("ignifereForgeArc", {
        stage: 1,
        firstOutcome: record && record.outcome || "resolved",
        startedDay: SA.nowDay(),
        eligibleDay: SA.nowDay() + 2
    });
};

SA.openIgnif\u00e8reFollowup = function (instance) {
    const thread = SA.activeThread("ignifereForgeArc");
    const worker = SA.person(instance.actorIds && instance.actorIds[0]);
    const workerName = SA.name(worker);
    const failSearch = outcome => {
        setup.Reputation.district.change(SA.LOCATIONS.forge, -1, "ignifereNestUnresolved");
        if (thread) { thread.searchOutcome = outcome; setup.ContextEvents.closeThread("ignifereForgeArc", outcome); }
        return SA.finish(instance, "arc.ignifereFollowup", outcome, "bad", { worker: workerName });
    };
    const resolveNest = method => {
        const configs = {
            cool: { difficulty: 7, skills: ["mechanics", "fireHandling", "reasoning"], successRep: 3, failureInjury: 10 },
            traps: { difficulty: 8, skills: ["trapping", "instinct", "crafting"], successRep: 3, failureInjury: 14 },
            seal: { difficulty: 9, skills: ["mechanics", "crafting", "reasoning"], successRep: 2, failureInjury: 16 },
            smoke: { difficulty: 9, skills: ["fireHandling", "survival", "composure"], successRep: 2, failureInjury: 18 },
            bait: { difficulty: 10, skills: ["trapping", "agility", "instinct"], successRep: 3, failureInjury: 22 },
            worker: { difficulty: 9, skills: ["persuasion", "intimidation", "composure"], successRep: 1, failureInjury: 0 }
        };
        const config = configs[method];
        const result = SA.resolve(worker, `ignifereNest_${method}`, config.difficulty, config.skills, method === "worker" ? "social" : "physical");
        if (result.success) {
            setup.Reputation.district.change(SA.LOCATIONS.forge, config.successRep, `ignifereNest_${method}`);
            if (worker && method === "worker") SA.rel(worker, { familiarity: 4, affinity: -2, respect: -1, resentment: 2 });
            if (thread) { thread.resolution = method; setup.ContextEvents.closeThread("ignifereForgeArc", method); }
            return SA.finish(instance, "arc.ignifereFollowup", `${method}_success`, method === "worker" ? "neutral" : "good", { worker: workerName });
        }
        if (method === "worker") {
            if (worker) SA.rel(worker, { familiarity: 5, affinity: -5, trust: -4, resentment: 6 });
            setup.Reputation.district.change(SA.LOCATIONS.forge, -2, "ignifereWorkerHurt");
        } else {
            setup.Survival.addInjury("laceration", config.failureInjury, { source: "igniferePack" });
        }
        if (thread) { thread.resolution = `${method}Failed`; setup.ContextEvents.closeThread("ignifereForgeArc", `${method}Failed`); }
        return SA.finish(instance, "arc.ignifereFollowup", `${method}_failure`, "bad", { worker: workerName });
    };
    const openNestChoices = () => setup.ContextEvents.openScene(setup.t("arc.ignifereFollowup.opening.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("arc.ignifereFollowup.opening.lead"));
        const actions = ARCSE.actions(content);
        for (const method of ["cool", "traps", "seal", "smoke", "bait", "worker"]) {
            setup.ContextEvents.addButton(actions, setup.t(`arc.ignifereFollowup.choice.${method}`, { worker: workerName }), () => resolveNest(method), method === "bait" ? { className: "is-danger" } : undefined);
        }
        setup.ContextEvents.addButton(actions, setup.t("arc.ignifereFollowup.choice.report"), () => {
            if (thread) { thread.resolution = "reported"; setup.ContextEvents.closeThread("ignifereForgeArc", "reported"); }
            return SA.finish(instance, "arc.ignifereFollowup", "reported", "neutral", { worker: workerName });
        });
    }, "arc-ignifere-opening-modal");
    const investigate = (action, difficulty, skills) => {
        setup.GameTime.advance(30, { source: "smallAction", suppressEvents: true });
        const result = SA.resolve(worker, action, difficulty, skills, "work");
        if (result.success) {
            if (thread) thread.openingFound = true;
            return openNestChoices();
        }
        return failSearch("search_failure");
    };
    setup.ContextEvents.openScene(setup.t("arc.ignifereFollowup.title"), content => {
        setup.ContextEvents.paragraph(content, setup.t("arc.ignifereFollowup.lead", { worker: workerName }));
        const actions = ARCSE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("arc.ignifereFollowup.choice.traces"), () => investigate("ignifereTraceSearch", 8, ["trapping", "observation", "survival"]));
        setup.ContextEvents.addButton(actions, setup.t("arc.ignifereFollowup.choice.hotspots"), () => investigate("ignifereHotspotSearch", 8, ["mechanics", "instinct", "reasoning"]));
        setup.ContextEvents.addButton(actions, setup.t("arc.ignifereFollowup.choice.workers"), () => investigate("ignifereWorkerPattern", 7, ["empathy", "reasoning", "observation"]));
        setup.ContextEvents.addButton(actions, setup.t("arc.ignifereFollowup.choice.refuse"), () => {
            if (thread) setup.ContextEvents.closeThread("ignifereForgeArc", "refused");
            return SA.finish(instance, "arc.ignifereFollowup", "refused", "neutral", { worker: workerName });
        });
    }, "arc-ignifere-followup-modal");
};

if (setup.ContextEvents && typeof setup.ContextEvents.register === "function") {
    const oneShot = definition => setup.ContextEvents.register(Object.assign({
        repeatPolicy: "once",
        difficultyTone: "neutral",
        trigger: { sources: ["travel", "wait", "ambient", "smallAction"] }
    }, definition));

    oneShot({
        id: "arc_locker47", family: "locker47", weight: 13,
        trigger: { locationIds: [SA.LOCATIONS.warehouses], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => !setup.ContextEvents.thread("locker47") && ARCSE.adults(SA.LOCATIONS.warehouses).length >= 1,
        createInstance: () => {
            const thief = SA.pickPresent(SA.LOCATIONS.warehouses);
            const owner = thief && (SA.pickPresent(SA.LOCATIONS.lower, [thief.id]) || setup.LongStoryArcs.pick(SA.LOCATIONS.lower, null, [thief.id]));
            return thief && owner && thief.id !== owner.id ? { actorIds: [thief.id], ownerId: owner.id } : null;
        },
        open: SA.openLocker47
    });
    oneShot({
        id: "arc_locker47_market", family: "locker47", weight: 16,
        trigger: { locationIds: [SA.LOCATIONS.market], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => { const thread = SA.activeThread("locker47"); return Boolean(thread && thread.participated && !thread.marketDone && SA.afterDay(thread) && ARCSE.presentVendor()); },
        createInstance: () => { const vendor = ARCSE.presentVendor(); return vendor ? { actorIds: [vendor.id] } : null; },
        open: SA.openLocker47Market
    });
    oneShot({
        id: "arc_locker47_owner", family: "locker47", weight: 16,
        trigger: { locationIds: [SA.LOCATIONS.lower], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => { const thread = SA.activeThread("locker47"); return Boolean(thread && thread.participated && !thread.ownerDone && SA.afterDay(thread) && SA.lockerOwnerAvailable(thread)); },
        createInstance: () => {
            const thread = SA.activeThread("locker47");
            const owner = thread && SA.liveActor(thread.ownerId);
            return owner ? { actorIds: [owner.id] } : null;
        },
        open: SA.openLocker47Owner
    });
    oneShot({
        id: "arc_small_debt", family: "small_debt", weight: 14,
        trigger: { locationIds: [SA.LOCATIONS.market], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => !setup.ContextEvents.thread("smallDebt") && SA.knownMarketPeople().length >= 1,
        createInstance: () => {
            const reserved = setup.LongStoryArcs.reservedActorIds();
            const pool = SA.knownMarketPeople().filter(person => !reserved.has(person.id));
            const borrower = pool.length ? pool[setup.RNG.int(0, pool.length - 1, "arc-small-debt-cast")] : null;
            return borrower ? { actorIds: [borrower.id] } : null;
        },
        open: SA.openSmallDebt
    });
    oneShot({
        id: "arc_small_debt_repay", family: "small_debt", weight: 18,
        trigger: { locationIds: [SA.LOCATIONS.market, SA.LOCATIONS.lower], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => { const thread = SA.activeThread("smallDebt"); return Boolean(thread && thread.branch === "repay" && !thread.resolved && SA.ensureActor(thread, thread.borrowerId) && SA.afterDay(thread)); },
        createInstance: () => {
            const thread = SA.activeThread("smallDebt");
            if (!thread) return null;
            const owed = Math.max(1, Number(thread.owed) || 5);
            const variants = [Math.max(1, owed - 2), owed, owed + 1];
            return { actorIds: thread.borrowerId ? [thread.borrowerId] : [], offered: variants[setup.RNG.int(0, variants.length - 1, "small-debt-repay-offer")] };
        },
        open: SA.openSmallDebtRepay
    });
    oneShot({
        id: "arc_small_debt_shark", family: "small_debt", weight: 18,
        trigger: { locationIds: [SA.LOCATIONS.lower], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => { const thread = SA.activeThread("smallDebt"); return Boolean(thread && thread.branch === "shark" && !thread.resolved && SA.ensureActor(thread, thread.borrowerId) && SA.afterDay(thread) && ARCSE.adults(SA.LOCATIONS.lower).length >= 1); },
        createInstance: () => { const shark = ARCSE.adults(SA.LOCATIONS.lower)[0]; return shark ? { actorIds: [shark.id] } : null; },
        open: SA.openSmallDebtShark
    });
    oneShot({
        id: "arc_ignifere_forge_followup", family: "forge_bestiary", weight: 18,
        trigger: { locationIds: [SA.LOCATIONS.forge], sources: ["travel", "wait", "ambient", "smallAction"] },
        isEligible: () => { const thread = SA.activeThread("ignifereForgeArc"); return Boolean(thread && SA.afterDay(thread)); },
        createInstance: () => { const worker = ARCSE.adults(SA.LOCATIONS.forge)[0]; return { actorIds: worker ? [worker.id] : [] }; },
        open: SA.openIgnif\u00e8reFollowup
    });

    const firstIgnif\u00e8re = setup.ContextEvents.definition("story_ignifere_forge");
    if (firstIgnif\u00e8re) {
        const previousOnFinish = firstIgnif\u00e8re.onFinish;
        firstIgnif\u00e8re.onFinish = function (instance, record) {
            if (typeof previousOnFinish === "function") previousOnFinish(instance, record);
            SA.ensureIgnif\u00e8reThread(record);
        };
    }
}
