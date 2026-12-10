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
  "arc.locker47.result.question_success": "You ask who lent them the locker.\n\n\"Someone. What difference does it make?\"\n\"I could go and fetch their key.\"\n\"There isn't another one.\"\n\"Did you ask?\"\n\n{name} looks at the lock, then at the bent end of the tool.\n\n\"Fine. All right. It's not mine.\"\n\nYou step back from the door.\n\n\"Didn't have to make me go through all that, though. You knew from the start.\"\n\nThe tool disappears into a sleeve. You haven't taken part in the break-in.",
  "arc.locker47.result.question_failure": "\"If someone lent you this one, why not empty your own locker?\"\n\"Because it's full.\"\n\"Of what?\"\n\n{name} finally looks up.\n\n\"My things. Want to go there together? Count them all?\"\n\nYou return to the key, the loan, the number. The explanations get longer without getting clearer. Then footsteps approach and the tool is put away.\n\n\"We'll talk some other time.\"\n\nYou've got neither an admission nor an explanation you can check.",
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
  "arc.locker47.owner.result.threaten_failure": "You threaten {owner}. The reply comes almost in your face.\n\n\"Aren't you ashamed of yourself?\"\n\nYou repeat the warning.\n\n\"My tools! I'm asking about my tools, and this is what you do?\"\n\nThe voice carries down the passage. You gesture for quiet; that only makes it worse.\n\n\"No. You wanted to scare me, now you can listen.\"\n\nThe complaint continues loudly enough that your threat doesn't stay between the two of you. You've won neither silence nor retreat.",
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
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
  "arc.locker47.title": "LE CASIER 47",
  "arc.locker47.lead": "Aux Entrepôts, {name} s'acharne sur une serrure avec un outil fin. « J'ai perdu ma clé », vous dit-on, avant même que vous ayez posé une question. Vous regardez le numéro : 47. Ce n'est pas son casier.\n\n— Le tien, c'est plus loin.\n— Je sais où est mon casier.\n\nL'outil reste dans la serrure. Vous aussi, vous restez là.\n\n— On m'a prêté celui-là.\n— Sans la clé ?\n— Avec. Puisque je te dis que je l'ai perdue.\n\nL'outil ripe. Un doigt part dans la bouche, aussitôt retiré avec une grimace.\n\n— Putain de saleté... Bon. Tu pourrais au moins me donner un coup de main au lieu de me regarder faire.",
  "arc.locker47.choice.help": "L'aider à forcer le casier",
  "arc.locker47.choice.cut": "Exiger une part avant de l'aider",
  "arc.locker47.choice.question": "Questionner son histoire avant de décider",
  "arc.locker47.choice.report": "Signaler la tentative d'effraction",
  "arc.locker47.choice.silent": "Partir et garder le silence",
  "arc.locker47.result.title": "LE CASIER 47",
  "arc.locker47.result.help_success": "La porte s'ouvre brusquement. {name} la retient contre son genou et vous tend la main.\n\n— Tiens ça.\n\nVous prenez le bord de la porte pendant qu'un sac se remplit : outils, tickets de ration, petites pièces. Une poignée de rondelles roule au fond du casier. Elles sont ramassées aussi.\n\n— Tu prends tout ?\n— Moins fort.\n\nLe sac est refermé. Vous ne recevez rien.\n\n— Et moi ?\n— Quoi, toi ? On n'a rien vendu. Allez, lâche la porte.",
  "arc.locker47.result.help_failure": "Le métal pousse un long grincement. Vous cessez de tirer. De l'autre côté, {name} continue une seconde de trop.\n\n— Arrête !\n— C'est toi qui fais du bruit !\n\nDes pas approchent derrière les piles. L'outil est arraché à la serrure ; vous vous écartez en même temps et vous vous gênez.\n\n— Pas par là. Passe.\n\nVous partez chacun de votre côté. Le casier est resté fermé.",
  "arc.locker47.result.cut_success": "Vous demandez votre part avant de toucher à quoi que ce soit.\n\n— Mais il n'est même pas ouvert ! proteste {name}.\n— Justement.\n\nLa main fouille une poche, s'arrête, passe dans l'autre. Vous attendez. Finalement, {amount} jetons sont comptés dans votre paume.\n\n— Bon. Et tu aides, maintenant. Tu restes pas là à faire le chef.\n\nCette fois, vous vous y mettez à deux. La serrure cède ; les outils et les tickets disparaissent dans un sac. Votre avance est déjà dans votre poche. Le reste dépendra de la vente.",
  "arc.locker47.result.cut_failure": "— Tu veux que je te paie pour ouvrir mon casier ?\n— Celui qu'on t'a prêté.\n\n{name} ouvre la bouche, la referme, puis range l'outil.\n\n— C'est bon. J'ai pas besoin de toi.\n\nVous restez encore un instant. Un soupir exagéré vous parvient.\n\n— Quoi ? Tu veux aussi qu'on te paie pour partir ?\n\nVous n'obtenez rien. La serrure n'a pas bougé.",
  "arc.locker47.result.question_success": "Vous demandez qui a prêté le casier.\n\n— Quelqu'un. Qu'est-ce que ça change ?\n— Je peux aller chercher sa clé.\n— Il y en a pas d'autre.\n— Tu lui as demandé ?\n\n{name} regarde la serrure, puis le bout tordu de l'outil.\n\n— Bon, d'accord. C'est pas à moi.\n\nVous vous écartez de la porte.\n\n— Mais t'étais pas obligé de me faire raconter tout ça. Tu le savais depuis le début.\n\nL'outil disparaît dans une manche. Vous n'avez pas participé à l'effraction.",
  "arc.locker47.result.question_failure": "— Si on te l'a prêté, pourquoi tu vides pas ton casier à toi ?\n— Parce qu'il est plein.\n— De quoi ?\n\n{name} lève enfin les yeux.\n\n— De mes affaires. Tu veux qu'on y aille ensemble ? Tu vas les compter ?\n\nVous revenez à la clé, au prêt, au numéro. Les explications s'allongent sans devenir plus claires. Puis des pas approchent et l'outil est rangé.\n\n— Bon, on en parlera une autre fois.\n\nVous n'avez obtenu ni aveu ni explication que vous puissiez vérifier.",
  "arc.locker47.result.reported": "Vous appelez les gardes. {name} retire vivement l'outil.\n\n— Attends. Attends, c'est bon, je laisse tomber.\n\nVous répétez votre appel. La main qui tenait l'outil vient se cacher contre la cuisse.\n\n— Pourquoi tu fais ça ? Il est encore fermé. Regarde !\n\nVous signalez la tentative et montrez la serrure abîmée. L'explication de la clé perdue recommence, plus fort, sans vous convaincre davantage.",
  "arc.locker47.result.silent": "Vous continuez dans l'allée. Le grattement cesse derrière vous.\n\n— Hé.\n\nVous ne vous retournez pas.\n\n— Rien. Laisse tomber.\n\nAu tournant, vous entendez l'outil reprendre contre la serrure.",
  "arc.locker47.market.title": "LE CONTENU DU CASIER 47",
  "arc.locker47.market.lead": "Au Marché, vous reconnaissez sur le tissu de {vendor} un manche ébréché, puis une pièce marquée : le contenu du casier 47. Vous prenez un outil pour regarder dessous.\n\n— Le prix est devant.\n— C'est pas le prix que je cherche.\n\nUne main se tend pour reprendre l'outil. Vous le reposez vous-même, la marque bien visible. La main change de direction et redresse une étiquette.\n\n— Bon. Qu'est-ce que tu veux ?",
  "arc.locker47.market.choice.share": "Réclamer votre part de la vente",
  "arc.locker47.market.choice.blackmail": "Exiger davantage en échange de votre silence",
  "arc.locker47.market.choice.denounce": "Dénoncer le receleur et les objets volés",
  "arc.locker47.market.choice.ignore": "Faire semblant de ne rien reconnaître",
  "arc.locker47.market.result.title": "LE CONTENU DU CASIER 47",
  "arc.locker47.market.result.share_success": "Vous demandez une part de la vente. {vendor} regarde l'outil, puis vos mains vides.\n\n— Tu les vois, les ventes ? C'est encore là, tout ça.\n— C'est pas arrivé là tout seul.\n— Je sais. Mais je vais pas payer chaque fois que quelqu'un me le rappelle.\n\nVous ne vous écartez pas. La discussion finit par porter sur la somme, puis sur un jeton de plus ou de moins. {amount} jetons vous sont finalement remis.\n\n— Allez. Laisse-moi travailler.\n\nVous rangez votre part. Derrière vous, les prix sont remis en place.",
  "arc.locker47.market.result.share_failure": "— Une part de quoi ? demande {vendor}.\n— De ce que ça rapporte.\n— D'abord, il faut que ça rapporte.\n\nVous rappelez votre participation. La réponse arrive avec un geste vers le tissu.\n\n— Je suis là depuis des heures. Je les sors, je les rentre, j'écoute les gens qui trouvent tout trop cher. Toi, tu arrives et tu veux ta part.\n— Sans moi, t'aurais rien à vendre.\n— Peut-être. Mais je te donne rien.\n\nVous insistez encore. Les outils sont déplacés un à un, juste pour ne plus avoir à vous regarder. Vous repartez sans argent.",
  "arc.locker47.market.result.blackmail_success": "Vous demandez davantage et commencez à expliquer, assez fort, pourquoi vous reconnaissez ces outils.\n\n— Moins fort, fait {vendor}.\n\nVous poursuivez. Une main vous prend le poignet, le lâche aussitôt.\n\n— Je t'ai entendu. J'ai entendu ce que tu demandes. Maintenant, ferme-la deux secondes.\n\n{amount} jetons sont sortis, comptés, poussés vers vous. Vous les ramassez.\n\n— Voilà. Tu vas pouvoir m'oublier.\n\nLa main attend que vous ayez fini pour retirer l'outil qui se trouvait devant vous.",
  "arc.locker47.market.result.blackmail_failure": "— Tu me paies, ou je raconte le casier.\n\n{vendor} recule les mains comme si vous veniez de salir l'étal.\n\n— Vas-y. Raconte aussi pourquoi tu sais ce qu'il y avait dedans.\n\nVous essayez de parler moins fort. La réponse, elle, porte jusqu'aux étals voisins.\n\n— Ah non. Tu viens réclamer de l'argent pour un vol auquel t'as participé, et il faudrait encore t'aider à te faire discret ?\n\nVous n'obtenez aucun jeton. Votre menace est devenue une accusation qu'on peut entendre bien au-delà du comptoir.",
  "arc.locker47.market.result.denounced": "Vous désignez la marque sous l'outil et expliquez publiquement d'où vient le lot.\n\n— Pas ici.\n— Où, alors ? Dans le casier vide ?\n\nVous reprenez le récit de l'effraction. La main qui allait recouvrir la marque s'arrête.\n\n— Tu comptes vraiment raconter comment ça s'est passé ?\n\nVous donnez les détails que vous connaissez. Les objets restent sur le tissu : les dénoncer ne les a pas rendus à leur propriétaire.",
  "arc.locker47.market.result.ignored": "Vous reposez l'outil.\n\n— Alors ?\n— Non. Rien.\n\nVous faites semblant de vous intéresser à autre chose, puis vous partez. Le prix annoncé derrière vous est le même que pour n'importe quel outil.",
  "arc.locker47.owner.title": "À QUI ÉTAIT LE CASIER 47",
  "arc.locker47.owner.lead": "Dans les Bas Quartiers, {owner} vous accoste.\n\n— Le casier 47. C'était le mien.\n\nVous cherchez comment répondre, mais la suite vient déjà.\n\n— On m'a dit que t'étais là quand on l'a ouvert. Je veux savoir où sont mes outils.\n— On t'a dit quoi, exactement ?\n— Que t'étais là. Ça suffit pour venir te demander, non ?\n\n{owner} se frotte les mains, du cambouis encore pris autour des ongles.\n\n— J'ai mis des jours à rassembler tout ça. C'était pas un tas de vieilles merdes que je laissais traîner. Je m'en servais.\n\nLa voix baisse un peu.\n\n— Tu me les ramènes. Ou tu me donnes six jetons pour en retrouver. Mais me fais pas perdre encore du temps.",
  "arc.locker47.owner.choice.name": "Désigner {thief} comme la personne qui l'a ouvert",
  "arc.locker47.owner.choice.lie": "Mentir et nier savoir quoi que ce soit",
  "arc.locker47.owner.choice.pay": "Payer six jetons et en finir",
  "arc.locker47.owner.choice.threaten": "Faire taire ses questions par la menace",
  "arc.locker47.owner.result.title": "À QUI ÉTAIT LE CASIER 47",
  "arc.locker47.owner.result.name_success": "Vous donnez le nom de {thief}. {owner} vous demande de répéter, puis de raconter l'ouverture du casier.\n\n— Il y avait quoi dans le sac ?\n\nVous décrivez ce que vous avez vu. Une question vous arrête au milieu d'une phrase.\n\n— Les tickets aussi ?\n— Oui.\n— Bon.\n\nIl faut un moment avant que la conversation reprenne.\n\n— Je vais vérifier ce que tu dis. Mais quand tu racontes, parle pas comme si t'avais regardé ça de loin.\n\nOn vous laisse passer. Vous avez donné une piste, pas rapporté les outils.",
  "arc.locker47.owner.result.name_failure": "— C'est {thief} qui a ouvert.\n— Et toi ? demande {owner}.\n— Je viens de te dire qui l'a fait.\n— Je t'ai entendu. Je te demande ce que tu faisais.\n\nVous recommencez votre récit, en insistant sur l'outil, puis sur le sac.\n\n— Tu vois ? Ça, tu sais tout me le raconter. Mais dès que je te pose une question sur toi, tu me redonnes un nom.\n\nVous n'arrivez pas à détourner les soupçons. La discussion s'arrête sans accord.",
  "arc.locker47.owner.result.lie_success": "Vous niez savoir quoi que ce soit. {owner} revient sur l'endroit, puis sur le moment où le casier a été forcé. Vous ne changez pas de réponse.\n\n— On m'a pourtant dit...\n\nVous attendez la fin. Elle ne vient pas.\n\n— Bon. Je vais redemander.\n\nLe passage se libère. Avant que vous partiez, une dernière demande :\n\n— Si tu entends quelque chose, viens me le dire. J'en ai besoin, de ces outils.\n\nVous repartez avec cette demande en plus du mensonge.",
  "arc.locker47.owner.result.lie_failure": "— Je n'ai même pas regardé dans ce sac.\n\n{owner} vous arrête aussitôt.\n\n— Quel sac ?\n\nVous essayez de reprendre votre phrase.\n\n— Moi, je t'ai parlé de mes outils. Toi, tu me parles d'un sac que tu n'as pas regardé. Alors arrête.\n\nIl n'est plus question de vous croire. La discussion finit sur les six jetons de dédommagement. Vous faites le compte : {paid} jeton(s) versés, {owed} encore dus.\n\n— Et ne va pas raconter que je t'ai demandé un cadeau.",
  "arc.locker47.owner.result.paid": "Vous acceptez de payer six jetons de dédommagement. {owner} vous laisse faire le compte de ce que vous pouvez verser.\n\n— C'est pas seulement pour remplacer la serrure, tu comprends ?\n— J'ai compris.\n— Bon.\n\nUn moment passe.\n\n— Je vais devoir les chercher, maintenant. En trouver qui tiennent à peu près. Je sais même pas si...\n\nLa phrase s'arrête. Vous vérifiez ensemble le décompte : {paid} jeton(s) versés, {owed} encore dus sur les six. On vous laisse partir, sans chercher à prolonger l'échange.",
  "arc.locker47.owner.result.threaten_success": "Vous avancez d'un pas.\n\n— Tu vas continuer longtemps ?\n\n{owner} recule, puis regarde derrière soi. Vous avancez encore.\n\n— Je te demande si c'est fini.\n— Oui.\n\nVous restez assez près pour obliger cette voix à reprendre.\n\n— Oui, c'est fini. Garde tes jetons.\n\nVous passez. Aucune autre question ne vous suit.",
  "arc.locker47.owner.result.threaten_failure": "Vous menacez {owner}. La réponse vous arrive presque dans la figure.\n\n— Mais t'as pas honte ?\n\nVous répétez votre avertissement.\n\n— Mes outils ! Je te parle de mes outils, et toi tu me fais ça ?\n\nLa voix porte dans le passage. Vous faites signe de baisser le ton ; cela ne fait qu'aggraver les choses.\n\n— Non. T'as voulu me faire peur, maintenant tu vas m'écouter.\n\nLa plainte continue assez fort pour que votre menace ne reste pas une affaire entre vous deux. Vous n'avez obtenu ni silence ni recul.",
  "arc.smallDebt.title": "CINQ JETONS JUSQU'À LA SEMAINE PROCHAINE",
  "arc.smallDebt.lead": "{name} vous rattrape entre deux étals. Vous vous êtes déjà parlé, pas assez pour que ce soit facile. « Tu aurais cinq jetons ? Jusqu'à la semaine prochaine. » Un regard vers les clients, puis vers vous. « Je te les rends, hein. Je te demande pas de me les donner. »",
  "arc.smallDebt.choice.lend": "Prêter cinq jetons",
  "arc.smallDebt.choice.interest": "Prêter cinq, contre sept rendus",
  "arc.smallDebt.choice.less": "Proposer trois jetons à la place",
  "arc.smallDebt.choice.service": "Ne pas prêter d'argent : demander un futur service",
  "arc.smallDebt.choice.refuse": "Refuser",
  "arc.smallDebt.result.title": "CINQ JETONS JUSQU'À LA SEMAINE PROCHAINE",
  "arc.smallDebt.result.lent": "Vous lui remettez {amount} jetons. {name} les enferme dans son poing. « La semaine prochaine. » La promesse est répétée plus bas, comme pour soi.",
  "arc.smallDebt.result.interest_lent": "« Cinq maintenant, {owed} la semaine prochaine. » Le calcul fait, {name} vous tend la main. « D'accord. Donne. » Vous versez les jetons ; il faut encore les recompter avant de les ranger.",
  "arc.smallDebt.result.interest_refused": "{name} secoue la tête dès que vous parlez d'intérêts. « Non. Laisse tomber. » Aucun jeton ne change de main.",
  "arc.smallDebt.result.less": "Vous proposez {amount} jetons. « Ah. » Le temps de refaire son compte, puis {name} les prend. « Ça fera déjà ça. Je te les rends la semaine prochaine. »",
  "arc.smallDebt.result.service": "Vous ne prêtez rien. À la place, vous demandez un service pour le jour où vous en aurez besoin. « Là, tu me demandes de te devoir quelque chose ? » Vous confirmez. Après un moment, {name} accepte : « D'accord. Tu sauras où me trouver. »",
  "arc.smallDebt.result.refused": "Vous refusez. « Oui, bon. Je demandais. » Sans insister, {name} retourne entre les étals. Vous n'avez pas eu le temps de finir votre explication.",
  "arc.smallDebt.repay.title": "LA PETITE DETTE REVIENT",
  "arc.smallDebt.repay.lead": "Une semaine plus tard, {name} vous retrouve près des étals. Une main plonge dans une poche, ressort vide, puis l'autre finit par poser {offered} jetons devant vous.\n\n— Voilà. Je suis venu comme j'avais dit.\n\nVous rappelez que la dette s'élevait à {owed}.\n\n— Je sais combien je te dois. Je t'ai pas demandé de compter à ma place.\n\n{name} regarde les jetons. Personne ne les touche encore.",
  "arc.smallDebt.repay.choice.take": "Prendre les {offered} jeton(s)",
  "arc.smallDebt.repay.choice.full": "Exiger les {owed} au complet",
  "arc.smallDebt.repay.choice.favor": "Prendre ce qui est là et transformer le reste en faveur",
  "arc.smallDebt.repay.choice.forgive": "Prendre ce qui est là et pardonner le reste",
  "arc.smallDebt.repay.result.title": "LA PETITE DETTE REVIENT",
  "arc.smallDebt.repay.result.taken_full": "Vous ramassez les {offered} jetons. La somme couvre votre dette.\n\n— Tu vois ? dit {name}. J'avais dit que je reviendrais.\n\n— Tu m'as aussi dit que ce serait facile.\n\n— Ça, j'aurais pas dû.\n\n{name} se met à sourire, puis s'arrête en vous voyant encore compter. Vous rangez les jetons ; la dette est close. Vous continuez ensemble quelques pas, sans revenir sur le sujet.",
  "arc.smallDebt.repay.result.taken_partial": "Vous prenez les {offered} jetons.\n\n— Pour le reste, on va s'arrêter là.\n\n{name} ne bouge pas.\n\n— Attends. Tu veux dire que tu effaces le reste ?\n\n— Je te dis que tu ne me dois plus rien.\n\n— Ah.\n\n{name} ouvre la bouche, la referme. Puis vient un petit rire embarrassé.\n\n— J'étais venu avec une excuse préparée. Elle était pas terrible. Tant mieux si j'ai pas à la dire.",
  "arc.smallDebt.repay.result.full_success": "Vous lui rendez les jetons du bout des doigts.\n\n— Je t'ai avancé {owed}. C'est cette somme-là que je demande.\n\n— Je sais, mais...\n\n— Pas « mais ».\n\n{name} fouille ses poches, retourne une doublure, compte et recompte. Les derniers jetons viennent d'un petit paquet qu'on aurait préféré ne pas ouvrir. Au bout du compte, les {owed} sont là.\n\n— Voilà. C'est bon ?\n\nVous confirmez. {name} remet la doublure en place et s'en va sans vous souhaiter bonne journée.",
  "arc.smallDebt.repay.result.full_failure": "— Tu m'avais promis {owed}.\n\n— Et je t'en apporte {offered}. Tu crois que je fais ça pour le plaisir de te voir ?\n\nVous insistez. {name} fait glisser les jetons vers vous, assez fort pour en faire tomber un au bord de la table.\n\n— On va pas passer la soirée à me faire recommencer le même compte. J'ai apporté ce que j'ai apporté.\n\nVous récupérez les {offered} jetons. {name} attend que vous ayez terminé, le visage fermé.\n\n— La prochaine fois, je préfère que tu me dises non tout de suite.\n\nLa dette est close, mais pas la mauvaise humeur.",
  "arc.smallDebt.repay.result.favor": "Vous ramassez les {offered} jetons, puis demandez à {name} de vous devoir un service.\n\n— Quel service ?\n\n— Je te le dirai quand j'en aurai besoin.\n\n— Ah. Tu comptes le garder dans un coin de ta tête, alors.\n\nVous ne niez pas. {name} hésite, gratte le bord de la table avec un ongle.\n\n— Bon, d'accord. Mais quand tu viendras me demander, parle-moi normalement. J'ai assez donné avec cette histoire de jetons.\n\nL'argent est réglé. La faveur, elle, reste entre vous.",
  "arc.smallDebt.repay.result.forgiven": "Vous prenez les {offered} jetons et dites que le reste, s'il en manque, ne compte plus.\n\n— Je vais quand même essayer de...\n\n— Non. On arrête.\n\n{name} garde une main ouverte devant vous, comme si vous alliez y déposer une nouvelle facture.\n\n— T'es sûr ?\n\nVous répétez que tout est réglé. {name} acquiesce, puis regarde ailleurs.\n\n— Merci. Je savais pas trop comment venir te voir.\n\nVous vous séparez sans autre promesse. Cette fois, il n'y a plus de dette.",
  "arc.smallDebt.shark.title": "LE GARANT",
  "arc.smallDebt.shark.lead": "Dans les Bas Quartiers, {name} vous attend à l'endroit où le passage se resserre. Un carnet dépasse de sa poche. Il faut deux essais pour retrouver la bonne page.\n\n— {borrower}. Huit jetons. Et toi, garant.\n\n— Garant de quoi ? J'ai rien signé.\n\n— J'ai pas parlé de signature.\n\n{name} tapote la ligne avec un doigt noirci d'encre.\n\n— On m'a donné ton nom. C'est peut-être une erreur. J'aimerais bien que ce soit une erreur. Mais moi, il me manque huit jetons, et j'ai pas toute la journée pour découvrir qui raconte des conneries.",
  "arc.smallDebt.shark.choice.convince": "Soutenir que vous n'avez jamais rien garanti",
  "arc.smallDebt.shark.choice.pay": "Payer les huit jetons",
  "arc.smallDebt.shark.choice.fight": "Se battre plutôt que payer",
  "arc.smallDebt.shark.choice.flee": "Fuir",
  "arc.smallDebt.shark.result.title": "LE GARANT",
  "arc.smallDebt.shark.result.convince_success": "— Montre-moi où j'ai accepté. Une signature ? Un témoin ?\n\n{name} descend son doigt le long de la page, revient à la ligne du dessus.\n\n— C'est {borrower} qui a donné ton nom.\n\n— Ce n'est toujours pas mon accord.\n\n— Oui, oui. J'ai compris.\n\nLe carnet se referme, mais la main reste dessus.\n\n— Je vais lui redemander. S'il m'a fait venir pour rien, il m'entendra.\n\nOn vous laisse passer sans rien prendre. La colère a changé de destinataire.",
  "arc.smallDebt.shark.result.convince_failure": "Vous répétez que vous n'avez jamais donné votre parole. {name} vous laisse parler en cherchant son crayon.\n\n— Je t'écoute. Continue.\n\nVous expliquez encore ; le crayon est retrouvé derrière une oreille.\n\n— Très bien. Alors maintenant, les jetons.\n\n— Tu n'as rien entendu !\n\n— Si. J'ai entendu que vous êtes deux à dire que l'autre doit payer.\n\nOn vous prend {paid} jeton(s) ; {owed} restent inscrits à votre nom. {name} note le chiffre, lentement, pour éviter une nouvelle discussion.",
  "arc.smallDebt.shark.result.paid": "Vous répétez que {borrower} est responsable. {name} vous tend le carnet ouvert.\n\n— Tu veux que je raye la ligne avec ton nom ? Donne-moi les jetons.\n\n— Et tu lui demanderas ce qu'il te doit vraiment ?\n\n— Ça, c'est mon affaire.\n\nVous faites le compte : {paid} jeton(s) prélevés, {owed} encore dus sur les huit. {name} recopie le solde sur une autre page, sans vous remercier.\n\n— Tu vois, c'était pas si compliqué.\n\nPour vous, si.",
  "arc.smallDebt.shark.result.fight_win": "Vous vous battez. Quand cela s'arrête, {name} est assez loin de vous pour ne plus tendre la main. Le carnet est tombé ; on le ramasse avec précaution, comme s'il valait plus que la bagarre.\n\n— Ça valait pas huit jetons, marmonne {name}.\n\nVous lui laissez le passage et partez. Personne ne vous fait payer cette fausse garantie. Vous avez seulement gagné le droit de vous éloigner.",
  "arc.smallDebt.shark.result.fight_loss": "Vous essayez de forcer le passage. La bagarre se termine pour vous avant que l'envie de vous battre soit passée.\n\n{name} rajuste sa manche.\n\n— Je te l'avais demandé normalement. Maintenant, on fait comment ?\n\nVous ne répondez pas. On vous prend {paid} jeton(s) ; {owed} restent dus.\n\nLe carnet est rangé. Personne ne s'intéresse à votre version de l'histoire.",
  "arc.smallDebt.shark.result.fled": "Vous partez en courant avant que {name} ait fini de parler. Les ruelles vous permettent de le semer, pas d'effacer votre nom. Plus tard, on vous rattrape.\n\n— On a fait le tour du quartier pour toi, dit l'un des poursuivants, encore essoufflé.\n\n{name} ouvre son carnet.\n\n— Huit, plus les quatre pour la course. Douze. Tu peux discuter, mais ça ne te fera pas moins de chemin.\n\nLa somme passe à {total} jetons : {paid} prélevés, {owed} encore dus. Vous auriez presque envie de répondre à propos des quatre jetons, mais on vous a déjà assez fait courir.",
  "arc.ignifereFollowup.title": "IL N'Y EN AVAIT PAS QU'UN",
  "arc.ignifereFollowup.lead": "Un autre ouvrier vient d'être mordu près des machines de la Forge. La première morsure n'était donc pas un accident isolé. Le blessé s'obstine à dire qu'il peut finir sa tâche, bien qu'il tienne son bras contre lui.\n\n— Tu vas surtout finir de saigner sur les pièces, réplique une collègue. Assieds-toi.\n\nLe contremaître ne les regarde presque pas. Il suit du doigt une ligne de chaleur sur le mur.\n\n— On peut se disputer sur qui a laissé passer ces saletés, ou trouver l'entrée. Je préfère la deuxième option.\n\nLa collègue le fixe.\n\n— Et moi je préfère qu'on bande d'abord son bras. On peut faire les deux, non ?",
  "arc.ignifereFollowup.choice.traces": "Suivre le sang, les excréments et les traces de passage (30 min)",
  "arc.ignifereFollowup.choice.hotspots": "Inspecter conduites chaudes, fissures et ouvertures des machines (30 min)",
  "arc.ignifereFollowup.choice.workers": "Reconstituer avec les ouvriers l'endroit de chaque attaque (30 min)",
  "arc.ignifereFollowup.choice.refuse": "Laisser la Forge régler le problème sans vous",
  "arc.ignifereFollowup.opening.title": "L'OUVERTURE",
  "arc.ignifereFollowup.opening.lead": "Les traces vous ramènent au même mur brûlant. Derrière une plaque gondolée, un conduit étroit s'enfonce vers les machines. Ses bords sont griffés. Un ouvrier souffle qu’avec cette chaleur, les Ignifères deviennent encore plus rapides. Il garde prudemment ses mains derrière le dos.\n\n— J'ai passé trois fois devant ça, dit un ouvrier. Trois fois.\n\nUne autre personne lui répond sans méchanceté :\n\n— Et tu passeras une quatrième fois si tu mets la main là.\n\nVous reculez la plaque avec un outil. Un petit bruit sec monte du conduit. Personne ne se propose pour regarder à l'intérieur.",
  "arc.ignifereFollowup.choice.cool": "Refroidir la zone avant d'approcher de l'ouverture",
  "arc.ignifereFollowup.choice.traps": "Poser des pièges autour de l'ouverture",
  "arc.ignifereFollowup.choice.seal": "Condamner immédiatement l'ouverture",
  "arc.ignifereFollowup.choice.smoke": "Utiliser de la fumée pour les faire sortir",
  "arc.ignifereFollowup.choice.bait": "Les attirer dehors avec un appât et les tuer à la sortie",
  "arc.ignifereFollowup.choice.worker": "Envoyer {worker} devant pour les faire sortir",
  "arc.ignifereFollowup.choice.report": "Marquer l'ouverture et laisser la Forge décider",
  "arc.ignifereFollowup.result.title": "L'OUVERTURE DES IGNIFÈRES",
  "arc.ignifereFollowup.result.search_failure": "Vous comparez les traces, les fissures et la chaleur des machines. Aucune piste ne tient jusqu'au bout.\n\nAu fond de l'atelier, quelqu'un crie. Plusieurs ouvriers abandonnent leur poste pour aller voir. Vous arrivez trop tard pour comprendre ce qui s'est passé.\n\n— Alors, t'as trouvé ? demande le contremaître.\n\nVous secouez la tête.\n\n— Bon. Moi non plus.\n\nIl ne vous reproche rien. C'est presque pire : la Forge reprend son travail en surveillant le sol.",
  "arc.ignifereFollowup.result.refused": "— Non, vous dites. Je ne vais pas m'en charger.\n\nLe contremaître acquiesce sans vous demander pourquoi.\n\n— D'accord. On fera avec les gens qu'on a.\n\nUn ouvrier échange sa pince contre une plus longue.\n\n— Tu vois, dit-il à son voisin, j'aurais dû faire ça avant la première morsure.\n\nPersonne ne vous retient. Le risque reste à ceux qui continuent ici.",
  "arc.ignifereFollowup.result.cool_success": "Les machines de ce côté s'arrêtent. Il faut attendre qu'elles refroidissent, et les ouvriers n'aiment pas attendre.\n\n— On perd la matinée, râle quelqu'un.\n\n— Tu préfères perdre une jambe ?\n\nQuand les Ignifères quittent enfin le conduit, on distingue leur course sur la pierre refroidie. Des pinces et des pièges les interceptent.\n\n— Celui sous la table !\n\nUne dernière pince se referme. Vous pouvez atteindre l'ouverture et la fermer. On remet les machines en route seulement après avoir vérifié les recoins.",
  "arc.ignifereFollowup.result.cool_failure": "Vous attendez que le mur perde sa chaleur. Un ouvrier s'impatiente et vous montre une bande de pierre qui semble enfin froide.\n\n— Là, tu peux passer. Enfin, je crois.\n\nÀ peine avez-vous avancé qu'une ombre glisse entre vos bottes. La morsure vous fait lâcher l'outil.\n\n— Merde, recule !\n\nQuelqu'un vous tire par le bras indemne. Vous saignez ; la pierre derrière vous est encore brûlante. Personne ne prétend maintenant que la zone était sûre.",
  "arc.ignifereFollowup.result.traps_success": "Vous disposez les pièges sur le seul chemin de pierre chaude qui mène au conduit. Un ouvrier s'approche avec une pince trop courte.\n\n— Reprends la grande. J'ai pas envie de te ramasser les doigts.\n\nIl la change en grommelant. Un premier claquement retentit, puis deux autres. Les Ignifères suivent exactement le passage attendu. On les retire avec les pinces longues.\n\n— Tu vois ? dit l'ouvrier.\n\n— Oui. Surtout que tes doigts sont toujours là.\n\nL'accès est dégagé ; vous pouvez traiter l'ouverture.",
  "arc.ignifereFollowup.result.traps_failure": "Le premier piège claque à vide. Quelqu'un dit qu'il faudrait le remettre droit.\n\n— Attends, je vais...\n\n— Derrière toi !\n\nVous vous retournez trop tard. Une bête file sous l'établi, une autre vous mord. Tout le monde monte sur quelque chose ou cherche une pince.\n\n— Je t'avais dit d'attendre ! crie une voix.\n\nVous vous retirez en serrant la plaie. La dispute continue derrière vous ; personne n'a encore maîtrisé le passage.",
  "arc.ignifereFollowup.result.seal_success": "Vous posez la plaque sans vous mettre devant l'ouverture. Deux ouvriers la maintiennent.\n\n— Plus haut. Non, pas de mon côté, tu m'écrases les doigts.\n\nVous redressez la tôle et bouchez les fentes une à une. Le dernier coup de marteau résonne dans le conduit.\n\nPersonne ne parle pendant un instant. Puis quelqu'un approche une lampe des bords.\n\n— Ça tient.\n\n— Pour aujourd'hui, répond le contremaître. On surveillera demain aussi.\n\nLe passage est fermé, même si la Forge n'a pas oublié ce qui s'y cachait.",
  "arc.ignifereFollowup.result.seal_failure": "La plaque semble tenir. Un ouvrier repose son marteau et commence déjà à parler du travail en retard.\n\nUn grattement le coupe. Du mauvais côté du mur.\n\n— Attends... il y en avait un dehors ?\n\nQuelque chose jaillit près de votre botte. La morsure est rapide ; votre jambe se dérobe.\n\n— Reculez !\n\nLa plaque tient encore, mais elle n'a pas réglé le danger qui était déjà dans l'atelier.",
  "arc.ignifereFollowup.result.smoke_success": "La fumée passe dans le conduit. Les ouvriers se tiennent derrière les outils levés, au bout du passage que vous avez refroidi.\n\n— Tu crois qu'ils vont sortir par ici ?\n\n— Je l'espère. J'ai pas envie d'expliquer pourquoi j'ai enfumé toute la Forge pour rien.\n\nLes premières bêtes jaillissent. Leur course ralentit sur les dalles froides, puis elles cherchent à revenir vers la chaleur.\n\n— Maintenant !\n\nLes pinces tombent au bon moment. Un ouvrier tousse longtemps après les autres.\n\n— La prochaine fois, on essaie sans me cuire les poumons.\n\nLes Ignifères qui sont sortis ne bougent plus.",
  "arc.ignifereFollowup.result.smoke_failure": "Vous surveillez le passage refroidi. Rien ne vient.\n\n— Ça marche ? demande quelqu'un derrière vous.\n\nLe premier cri répond à sa place. La fumée a poussé les bêtes vers une autre sortie, au milieu des postes de travail.\n\nLes ouvriers tournent avec leurs pinces. Vous essayez d'en écarter une du chemin, mais la morsure vous atteint avant que vous puissiez reculer.\n\n— On devait surveiller l'autre bout aussi ! hurle quelqu'un.\n\nPersonne ne trouve de réponse qui ne fasse pas mal.",
  "arc.ignifereFollowup.result.bait_success": "L'appât tremble au bout de son lien.\n\n— Pas encore, souffle un ouvrier. Attends qu'il avance.\n\nLe premier Ignifère se jette dessus. Vous tirez et les autres suivent. Les pelles tombent, puis une barre cloue le dernier contre la pierre.\n\n— C'est tout ?\n\nPersonne ne répond. Vous restez devant l'ouverture jusqu'à ce que vos jambes commencent à trembler de fatigue.\n\nUn ouvrier vérifie ses bottes, puis celles de son voisin malgré ses protestations. Aucune morsure cette fois. Vous pouvez approcher du passage.",
  "arc.ignifereFollowup.result.bait_failure": "L'appât bouge trop tôt. La première bête s'arrête, puis tourne vers les machines. Les autres la suivent.\n\n— Ramène-les !\n\n— Comment tu veux que je les ramène ?\n\nLes pelles attendent au mauvais endroit. Vous lâchez le lien pour reculer, mais un Ignifère vous mord avant que vous trouviez votre appui.\n\nQuelqu'un vous saisit sous le bras pendant que les autres essaient de barrer la sortie. La tentative a échoué, et l'ouverture n'est pas maîtrisée.",
  "arc.ignifereFollowup.result.worker_success": "Vous demandez à {worker} d'avancer devant l'ouverture.\n\n— Pourquoi moi ?\n\nVous insistez. La réponse arrive après un regard vers les autres ouvriers.\n\n— D'accord. Mais vous bougez si je crie.\n\nLes Ignifères sortent et tombent dans les pièges. Vous restez à distance, là où vous aviez prévu de vous tenir.\n\nQuand tout est terminé, {worker} revient sans vous regarder.\n\n— Au moins, ça a marché, vous dites.\n\n— C'est drôle comme c'est facile à dire depuis là-bas.\n\nIl reprend son poste sans accepter vos explications.",
  "arc.ignifereFollowup.result.worker_failure": "À votre demande, {worker} s'avance. Quelqu'un murmure qu'il faudrait attendre que les pièges soient prêts. Vous le faites taire d'un geste.\n\nLes Ignifères sortent trop tôt. Un cri, une chute, puis l'atelier entier bouge d'un seul coup.\n\nVous approchez pour aider. Le vêtement de {worker} est taché de sang ; la personne serre les dents en se relevant.\n\n— Ne me touche pas.\n\nUn collègue passe entre vous et prend le bras blessé. Personne ne demande votre avis sur la suite.",
  "arc.ignifereFollowup.result.reported": "Vous marquez le contour du trou et faites venir le contremaître. Il s'accroupit, regarde les griffures, puis se relève trop vite.\n\n— C'est bien. Au moins, on sait où regarder.\n\n— Et maintenant ? demande un ouvrier.\n\n— Maintenant, on va décider comment le fermer. Pas avec vos doigts, j'espère.\n\nOn commence à déplacer les outils autour du mur. Vous laissez la Forge préparer la suite. Rien n'a encore été bouché."
});
setup.translations.es = setup.translations.es || {};
Object.assign(setup.translations.es, {
  "arc.locker47.title": "LA TAQUILLA 47",
  "arc.locker47.lead": "En los Almacenes, {name} forcejea con una cerradura usando una herramienta fina. «He perdido la llave», te dice sin que hayas preguntado nada. Miras el número: 47. No es su taquilla.\n\n—La tuya está más allá.\n—Sé dónde está mi taquilla.\n\nLa herramienta sigue en la cerradura. Tú tampoco te mueves.\n\n—Me han prestado esta.\n—¿Sin la llave?\n—Con ella. Te estoy diciendo que la he perdido.\n\nLa herramienta resbala. Un dedo acaba en la boca y sale enseguida, entre muecas.\n\n—Puta porquería... Bueno, podrías echarme una mano en vez de quedarte mirando.",
  "arc.locker47.choice.help": "Ayudar a forzar la taquilla",
  "arc.locker47.choice.cut": "Exigir una parte antes de ayudar",
  "arc.locker47.choice.question": "Cuestionar su historia antes de decidir",
  "arc.locker47.choice.report": "Denunciar el intento de robo",
  "arc.locker47.choice.silent": "Marcharte y guardar silencio",
  "arc.locker47.result.title": "LA TAQUILLA 47",
  "arc.locker47.result.help_success": "La puerta se abre de golpe. {name} la sujeta con la rodilla y alarga la mano hacia ti.\n\n—Sujeta esto.\n\nAgarras el borde de la puerta mientras una bolsa se llena de herramientas, vales de ración y piezas pequeñas. Unas arandelas ruedan hasta el fondo de la taquilla. También van a la bolsa.\n\n—¿Te lo llevas todo?\n—No hables tan alto.\n\nLa bolsa se cierra. No recibes nada.\n\n—¿Y yo?\n—¿Tú qué? Aún no hemos vendido nada. Venga, suelta la puerta.",
  "arc.locker47.result.help_failure": "El metal suelta un chirrido largo. Dejas de tirar. Al otro lado, {name} sigue un segundo de más.\n\n—¡Para!\n—¡El ruido lo haces tú!\n\nSe acercan pasos detrás de las pilas. La herramienta sale de la cerradura; os apartáis a la vez y os estorbáis.\n\n—Por ahí no. Pasa.\n\nOs marcháis por lados distintos. La taquilla sigue cerrada.",
  "arc.locker47.result.cut_success": "Pides tu parte antes de tocar nada.\n\n—¡Pero si aún no está abierta! —protesta {name}.\n—Precisamente.\n\nUna mano busca en un bolsillo, se detiene, pasa al otro. Esperas. Al final, te cuenta {amount} fichas en la palma.\n\n—Bueno. Ahora ayudas. No te quedes ahí dando órdenes.\n\nEsta vez os ponéis los dos. La cerradura cede; las herramientas y los vales desaparecen en una bolsa. Tu adelanto ya está en tu bolsillo. El resto dependerá de la venta.",
  "arc.locker47.result.cut_failure": "—¿Quieres que te pague por abrir mi taquilla?\n—La que te han prestado.\n\n{name} abre la boca, vuelve a cerrarla y guarda la herramienta.\n\n—Déjalo. No te necesito.\n\nTe quedas un momento más. Oyes un suspiro exagerado.\n\n—¿Qué? ¿También quieres que te paguen por irte?\n\nNo consigues nada. La cerradura no se ha movido.",
  "arc.locker47.result.question_success": "Preguntas quién le ha prestado la taquilla.\n\n—Alguien. ¿Qué más da?\n—Puedo ir a buscar su llave.\n—No hay otra.\n—¿Se lo has preguntado?\n\n{name} mira la cerradura y después la punta torcida de la herramienta.\n\n—Vale. De acuerdo. No es mía.\n\nTe apartas de la puerta.\n\n—Pero no hacía falta que me hicieras contar todo eso. Lo sabías desde el principio.\n\nLa herramienta desaparece en una manga. No has participado en el robo.",
  "arc.locker47.result.question_failure": "—Si te han prestado esta, ¿por qué no vacías la tuya?\n—Porque está llena.\n—¿De qué?\n\n{name} levanta por fin la vista.\n\n—De mis cosas. ¿Quieres que vayamos a verlas? ¿Las vas a contar?\n\nVuelves a la llave, al préstamo, al número. Las explicaciones se alargan sin aclarar nada. Entonces se acercan pasos y la herramienta queda guardada.\n\n—Bueno, ya hablaremos otro día.\n\nNo has conseguido una confesión ni una explicación que puedas comprobar.",
  "arc.locker47.result.reported": "Llamas a los guardias. {name} retira de golpe la herramienta.\n\n—Espera. Espera, ya está, lo dejo.\n\nVuelves a llamar. La mano que sujeta la herramienta se esconde contra el muslo.\n\n—¿Por qué haces esto? Sigue cerrada. ¡Mira!\n\nDenuncias el intento y señalas la cerradura dañada. La historia de la llave perdida empieza otra vez, más alta, sin resultar más convincente.",
  "arc.locker47.result.silent": "Sigues por el pasillo. El raspado se interrumpe a tu espalda.\n\n—Eh.\n\nNo te vuelves.\n\n—Nada. Déjalo.\n\nAl doblar la esquina, oyes otra vez la herramienta contra la cerradura.",
  "arc.locker47.market.title": "EL CONTENIDO DE LA TAQUILLA 47",
  "arc.locker47.market.lead": "En el Mercado, reconoces sobre el paño de {vendor} un mango astillado, luego una pieza marcada: el contenido de la taquilla 47. Coges una herramienta para mirar debajo.\n\n—El precio está delante.\n—No estoy buscando el precio.\n\nUna mano intenta recuperar la herramienta. La dejas tú, con la marca bien visible. La mano cambia de rumbo y endereza una etiqueta.\n\n—Bueno. ¿Qué quieres?",
  "arc.locker47.market.choice.share": "Reclamar tu parte de la venta",
  "arc.locker47.market.choice.blackmail": "Exigir más a cambio de guardar silencio",
  "arc.locker47.market.choice.denounce": "Denunciar al perista y la mercancía robada",
  "arc.locker47.market.choice.ignore": "Fingir que no has reconocido nada",
  "arc.locker47.market.result.title": "EL CONTENIDO DE LA TAQUILLA 47",
  "arc.locker47.market.result.share_success": "Pides una parte de la venta. {vendor} mira la herramienta y después tus manos vacías.\n\n—¿Tú ves alguna venta? Todo sigue aquí.\n—No ha llegado solo.\n—Ya lo sé. Pero no voy a pagar cada vez que alguien me lo recuerde.\n\nNo te apartas. La discusión acaba centrándose en la cantidad, luego en una ficha más o menos. Por fin recibes {amount} fichas.\n\n—Venga. Déjame trabajar.\n\nGuardas tu parte. A tu espalda, las etiquetas vuelven a su sitio.",
  "arc.locker47.market.result.share_failure": "—¿Una parte de qué? —pregunta {vendor}.\n—De lo que saques.\n—Primero tendré que sacar algo.\n\nRecuerdas tu participación. La respuesta llega con un gesto hacia el paño.\n\n—Llevo aquí horas. Sacando cosas, guardándolas, escuchando a gente a la que todo le parece caro. Tú llegas y quieres tu parte.\n—Sin mí no tendrías nada que vender.\n—Puede ser. Pero no te doy nada.\n\nSigues insistiendo. Las herramientas cambian de sitio una a una, solo por no tener que mirarte. Te marchas sin dinero.",
  "arc.locker47.market.result.blackmail_success": "Exiges más y empiezas a explicar, en voz bastante alta, por qué reconoces esas herramientas.\n\n—Más bajo —dice {vendor}.\n\nContinúas. Una mano te agarra la muñeca y te suelta enseguida.\n\n—Te he oído. He oído lo que pides. Ahora cállate dos segundos.\n\nAparecen {amount} fichas, que se cuentan y se empujan hacia ti. Las recoges.\n\n—Ya está. Ahora puedes olvidarte de mí.\n\nLa mano espera a que acabes para retirar la herramienta que tenías delante.",
  "arc.locker47.market.result.blackmail_failure": "—Me pagas o cuento lo de la taquilla.\n\n{vendor} retira las manos como si acabaras de ensuciar el puesto.\n\n—Adelante. Cuenta también por qué sabes lo que había dentro.\n\nIntentas bajar la voz. La respuesta llega hasta los puestos vecinos.\n\n—Ah, no. Vienes a pedir dinero por un robo en el que participaste, ¿y encima tengo que ayudarte a disimular?\n\nNo consigues ninguna ficha. Tu amenaza se ha convertido en una acusación que se oye mucho más allá del mostrador.",
  "arc.locker47.market.result.denounced": "Señalas la marca bajo la herramienta y explicas en voz alta de dónde procede el lote.\n\n—Aquí no.\n—¿Dónde, entonces? ¿En la taquilla vacía?\n\nRetomas el relato del robo. La mano que iba a tapar la marca se detiene.\n\n—¿De verdad vas a contar cómo ocurrió?\n\nDas los detalles que conoces. Los objetos siguen sobre el paño: denunciarlos no los ha devuelto a su propietario.",
  "arc.locker47.market.result.ignored": "Dejas la herramienta.\n\n—¿Entonces?\n—No. Nada.\n\nFinges interesarte por otra cosa y te marchas. A tu espalda se anuncia el precio como si fuera una herramienta cualquiera.",
  "arc.locker47.owner.title": "A QUIEN PERTENECIA LA TAQUILLA 47",
  "arc.locker47.owner.lead": "En los Barrios Bajos, {owner} se acerca a ti.\n\n—La taquilla 47. Era mía.\n\nBuscas qué responder, pero la siguiente frase ya llega.\n\n—Me han dicho que estabas cuando la abrieron. Quiero saber dónde están mis herramientas.\n—¿Qué te han dicho exactamente?\n—Que estabas. Basta para venir a preguntar, ¿no?\n\n{owner} se frota las manos, con grasa aún pegada alrededor de las uñas.\n\n—Tardé días en reunir todo eso. No era un montón de mierda vieja que había dejado tirada. Lo usaba.\n\nLa voz baja un poco.\n\n—Me lo devuelves. O me das seis fichas para buscar recambios. Pero no me hagas perder más tiempo.",
  "arc.locker47.owner.choice.name": "Señalar a {thief} como quien la abrió",
  "arc.locker47.owner.choice.lie": "Mentir y negar saber nada",
  "arc.locker47.owner.choice.pay": "Pagar seis fichas y terminar el asunto",
  "arc.locker47.owner.choice.threaten": "Acallar sus preguntas con amenazas",
  "arc.locker47.owner.result.title": "A QUIEN PERTENECIA LA TAQUILLA 47",
  "arc.locker47.owner.result.name_success": "Das el nombre de {thief}. {owner} te pide que lo repitas y luego que cuentes cómo se abrió la taquilla.\n\n—¿Qué había en la bolsa?\n\nDescribes lo que viste. Una pregunta te interrumpe a media frase.\n\n—¿Los vales también?\n—Sí.\n—Vale.\n\nPasa un rato antes de que la conversación siga.\n\n—Comprobaré lo que dices. Pero no lo cuentes como si lo hubieras visto de lejos.\n\nTe deja pasar. Has dado una pista, no has devuelto las herramientas.",
  "arc.locker47.owner.result.name_failure": "—Fue {thief} quien la abrió.\n—¿Y tú? —pregunta {owner}.\n—Acabo de decirte quién lo hizo.\n—Te he oído. Te pregunto qué hacías tú.\n\nVuelves a contar la historia, insistiendo en la herramienta y después en la bolsa.\n\n—¿Lo ves? De eso me lo cuentas todo. Pero en cuanto pregunto por ti, vuelves a darme un nombre.\n\nNo consigues apartar las sospechas. La conversación termina sin acuerdo.",
  "arc.locker47.owner.result.lie_success": "Niegas saber nada. {owner} vuelve al lugar y luego al momento en que forzaron la taquilla. No cambias de respuesta.\n\n—Pero me habían dicho...\n\nEsperas el final. No llega.\n\n—Bueno. Volveré a preguntar.\n\nEl paso queda libre. Antes de que te vayas, llega una última petición.\n\n—Si oyes algo, ven a contármelo. Necesito esas herramientas.\n\nTe marchas con esa petición, además de la mentira.",
  "arc.locker47.owner.result.lie_failure": "—Ni siquiera miré dentro de la bolsa.\n\n{owner} te interrumpe al instante.\n\n—¿Qué bolsa?\n\nIntentas empezar de nuevo.\n\n—Yo te he hablado de mis herramientas. Tú me hablas de una bolsa que no has mirado. Así que basta.\n\nYa no hay manera de que te crea. La discusión acaba en las seis fichas de compensación. Hacéis la cuenta: {paid} ficha(s) pagadas, {owed} pendientes.\n\n—Y no vayas diciendo que te he pedido un regalo.",
  "arc.locker47.owner.result.paid": "Aceptas pagar seis fichas de compensación. {owner} te deja calcular cuánto puedes entregar.\n\n—No es solo para cambiar la cerradura, ¿entiendes?\n—Entiendo.\n—Vale.\n\nPasa un momento.\n\n—Ahora tendré que ir a buscarlas. Encontrar algunas que aguanten un poco. Ni siquiera sé si...\n\nLa frase se corta. Revisáis la cuenta: {paid} ficha(s) pagadas, {owed} aún pendientes de las seis. Te deja ir sin intentar alargar la conversación.",
  "arc.locker47.owner.result.threaten_success": "Das un paso hacia delante.\n\n—¿Vas a seguir mucho rato?\n\n{owner} retrocede y mira atrás. Vuelves a avanzar.\n\n—Te pregunto si hemos terminado.\n—Sí.\n\nTe quedas lo bastante cerca para obligar a esa voz a hablar otra vez.\n\n—Sí, hemos terminado. Quédate tus fichas.\n\nPasas. No te sigue ninguna pregunta más.",
  "arc.locker47.owner.result.threaten_failure": "Amenazas a {owner}. La respuesta te llega casi a la cara.\n\n—¿Es que no te da vergüenza?\n\nRepites la advertencia.\n\n—¡Mis herramientas! ¡Te hablo de mis herramientas y tú me haces esto!\n\nLa voz resuena por el pasaje. Haces un gesto para que baje el tono; solo empeora las cosas.\n\n—No. Has querido asustarme. Ahora me escuchas.\n\nLa queja sigue lo bastante alta para que tu amenaza no quede entre vosotros. No has conseguido ni silencio ni que retroceda.",
  "arc.smallDebt.title": "CINCO FICHAS HASTA LA SEMANA QUE VIENE",
  "arc.smallDebt.lead": "{name} te alcanza entre dos puestos. Ya habéis hablado alguna vez, aunque no lo bastante para que esto resulte fácil. «¿Tendrías cinco fichas? Hasta la semana que viene.» Una mirada a la clientela, luego a ti. «Te las devuelvo, ¿eh? No te pido que me las regales.»",
  "arc.smallDebt.choice.lend": "Prestar cinco fichas",
  "arc.smallDebt.choice.interest": "Prestar cinco a cambio de siete",
  "arc.smallDebt.choice.less": "Ofrecer tres fichas en su lugar",
  "arc.smallDebt.choice.service": "No prestar dinero: pedir un favor futuro",
  "arc.smallDebt.choice.refuse": "Negarte",
  "arc.smallDebt.result.title": "CINCO FICHAS HASTA LA SEMANA QUE VIENE",
  "arc.smallDebt.result.lent": "Le entregas {amount} fichas. {name} cierra el puño. «La semana que viene.» Repite la promesa más bajo, casi para sí.",
  "arc.smallDebt.result.interest_lent": "«Cinco ahora, {owed} la semana que viene.» Hecha la cuenta, {name} tiende la mano. «Vale. Dámelas.» Entregas las fichas; las vuelve a contar antes de guardarlas.",
  "arc.smallDebt.result.interest_refused": "{name} niega con la cabeza en cuanto mencionas intereses. «No. Déjalo.» Ninguna ficha cambia de manos.",
  "arc.smallDebt.result.less": "Ofreces {amount} fichas. «Ah.» Tras rehacer sus cuentas, {name} las coge. «Algo es algo. Te las devuelvo la semana que viene.»",
  "arc.smallDebt.result.service": "No prestas nada. En su lugar, pides un favor para cuando lo necesites. «¿Me estás pidiendo que te deba algo?» Lo confirmas. Al cabo de un momento, {name} acepta. «Vale. Sabrás dónde encontrarme.»",
  "arc.smallDebt.result.refused": "Te niegas. «Bueno. Solo preguntaba.» Sin insistir, {name} vuelve entre los puestos. No has tenido tiempo de terminar tu explicación.",
  "arc.smallDebt.repay.title": "LA PEQUEÑA DEUDA REGRESA",
  "arc.smallDebt.repay.lead": "Una semana después, {name} te encuentra cerca de los puestos. Mete una mano en un bolsillo, la saca vacía y, por fin, deja {offered} fichas delante de ti con la otra.\n\n— Aquí tienes. He venido, como te dije.\n\nLe recuerdas que la deuda era de {owed}.\n\n— Ya sé cuánto te debo. No te he pedido que lo cuentes por mí.\n\n{name} mira las fichas. De momento, nadie las toca.",
  "arc.smallDebt.repay.choice.take": "Tomar las {offered} ficha(s)",
  "arc.smallDebt.repay.choice.full": "Exigir las {owed} completas",
  "arc.smallDebt.repay.choice.favor": "Tomar lo ofrecido y convertir el resto en un favor",
  "arc.smallDebt.repay.choice.forgive": "Tomar lo ofrecido y perdonar el resto",
  "arc.smallDebt.repay.result.title": "LA PEQUEÑA DEUDA REGRESA",
  "arc.smallDebt.repay.result.taken_full": "Recoges las {offered} fichas. La cantidad cubre la deuda.\n\n— ¿Ves? —dice {name}—. Te dije que volvería.\n\n— También dijiste que sería fácil.\n\n— Sí. Eso mejor no haberlo dicho.\n\n{name} empieza a sonreír, pero se detiene cuando sigues contando. Guardas las fichas; la deuda está saldada. Camináis juntos un trecho sin volver a hablar del asunto.",
  "arc.smallDebt.repay.result.taken_partial": "Coges las {offered} fichas.\n\n— Lo dejamos aquí. El resto no importa.\n\n{name} se queda inmóvil.\n\n— Espera. ¿Quieres decir que perdonas lo que falta?\n\n— Quiero decir que ya no me debes nada.\n\n— Ah.\n\n{name} abre la boca, la cierra y deja escapar una risita incómoda.\n\n— Traía una excusa preparada. Era bastante mala. Mejor no tener que contarla.",
  "arc.smallDebt.repay.result.full_success": "Le empujas las fichas con dos dedos.\n\n— Te presté {owed}. Eso es lo que te pido.\n\n— Ya, pero...\n\n— Sin peros.\n\n{name} rebusca en sus bolsillos, saca un forro, cuenta y vuelve a contar. Las últimas fichas salen de un paquetito que prefería no abrir. Al final están las {owed}.\n\n— Ya está. ¿Contento?\n\nAsientes. {name} vuelve a colocar el forro y se marcha sin desearte buen día.",
  "arc.smallDebt.repay.result.full_failure": "— Me prometiste {owed}.\n\n— Y te traigo {offered}. ¿Crees que he venido por el gusto de verte?\n\nInsistes. {name} empuja las fichas hacia ti con tanta fuerza que una rueda hasta el borde de la mesa.\n\n— No vamos a pasar la tarde contando otra vez lo mismo. He traído lo que he traído.\n\nRecoges las {offered} fichas. {name} espera, con la cara seria, a que termines.\n\n— La próxima vez prefiero que me digas que no desde el principio.\n\nLa deuda termina. El mal humor, no.",
  "arc.smallDebt.repay.result.favor": "Recoges las {offered} fichas y le dices a {name} que te deberá un favor.\n\n— ¿Qué favor?\n\n— Te lo diré cuando lo necesite.\n\n— Ah. Así que lo vas a guardar ahí, en la cabeza.\n\nNo lo niegas. {name} vacila y araña el borde de la mesa con una uña.\n\n— Bueno, vale. Pero cuando vengas a pedírmelo, háblame como a una persona. Ya tuve bastante con las fichas.\n\nEl dinero queda saldado. El favor sigue pendiente.",
  "arc.smallDebt.repay.result.forgiven": "Aceptas las {offered} fichas y perdonas lo que pudiera faltar.\n\n— Aun así intentaré...\n\n— No. Se acabó.\n\n{name} mantiene una mano abierta frente a ti, como si esperaras otra factura.\n\n— ¿Seguro?\n\nRepites que está todo arreglado. {name} asiente y aparta la mirada.\n\n— Gracias. No sabía muy bien cómo venir a verte.\n\nOs separáis sin otra promesa. Esta vez ya no queda deuda.",
  "arc.smallDebt.shark.title": "EL GARANTE",
  "arc.smallDebt.shark.lead": "En los Barrios Bajos, {name} te espera donde el pasillo se estrecha. Le sobresale una libreta del bolsillo. Necesita dos intentos para encontrar la página.\n\n— {borrower}. Ocho fichas. Y tú, de avalista.\n\n— ¿Avalista? Yo no he firmado nada.\n\n— No he dicho que firmaras.\n\n{name} golpea la línea con un dedo manchado de tinta.\n\n— Me dieron tu nombre. Quizá sea un error. Ojalá lo sea. Pero me faltan ocho fichas y no tengo todo el día para averiguar quién anda diciendo tonterías.",
  "arc.smallDebt.shark.choice.convince": "Sostener que nunca garantizaste nada",
  "arc.smallDebt.shark.choice.pay": "Pagar las ocho fichas",
  "arc.smallDebt.shark.choice.fight": "Pelear en vez de pagar",
  "arc.smallDebt.shark.choice.flee": "Huir",
  "arc.smallDebt.shark.result.title": "EL GARANTE",
  "arc.smallDebt.shark.result.convince_success": "— Enséñame dónde acepté. ¿Una firma? ¿Un testigo?\n\n{name} baja el dedo por la página y vuelve a la línea anterior.\n\n— {borrower} me dio tu nombre.\n\n— Eso sigue sin ser mi consentimiento.\n\n— Sí, sí. Ya te he oído.\n\nLa libreta se cierra, pero la mano permanece encima.\n\n— Volveré a preguntar. Si me han hecho venir para nada, se van a enterar.\n\nTe deja pasar sin cobrarte. Su enfado tiene ahora otro destinatario.",
  "arc.smallDebt.shark.result.convince_failure": "Sigues diciendo que nunca diste tu palabra. {name} te escucha mientras busca un lápiz.\n\n— Te estoy escuchando. Sigue.\n\nVuelves a explicarlo. El lápiz aparece detrás de una oreja.\n\n— Bien. Ahora, las fichas.\n\n— ¡No has escuchado nada!\n\n— Sí que he escuchado. Dos personas diciendo que debe pagar la otra.\n\nTe quitan {paid} ficha(s); {owed} siguen a tu nombre. {name} apunta la cifra despacio para evitar otra discusión.",
  "arc.smallDebt.shark.result.paid": "Insistes en que la culpa es de {borrower}. {name} te tiende la libreta abierta.\n\n— ¿Quieres que tache tu nombre? Dame las fichas.\n\n— ¿Y le preguntarás cuánto te debe de verdad?\n\n— Eso es asunto mío.\n\nHacéis cuentas: {paid} ficha(s) cobradas, {owed} aún pendientes de las ocho. {name} copia el saldo en otra página sin darte las gracias.\n\n— ¿Lo ves? No era tan difícil.\n\nPara ti sí lo ha sido.",
  "arc.smallDebt.shark.result.fight_win": "Os peleáis. Cuando acaba, {name} está lo bastante lejos para dejar de extender la mano. La libreta se ha caído; la recoge con cuidado, como si valiera más que la pelea.\n\n— No merecía la pena por ocho fichas —masculla {name}.\n\nLe dejas paso y te marchas. Nadie te cobra por ese falso aval. Solo has ganado la posibilidad de irte.",
  "arc.smallDebt.shark.result.fight_loss": "Intentas abrirte paso por la fuerza. Para ti, la pelea acaba antes de que se te quiten las ganas de seguir.\n\n{name} se arregla la manga.\n\n— Te lo había pedido por las buenas. ¿Y ahora qué?\n\nNo respondes. Te quitan {paid} ficha(s); {owed} quedan pendientes.\n\nLa libreta vuelve al bolsillo. Nadie quiere escuchar tu versión.",
  "arc.smallDebt.shark.result.fled": "Sales corriendo antes de que {name} termine de hablar. Los callejones te permiten despistarlo, no borrar tu nombre. Más tarde te alcanzan.\n\n— Hemos recorrido medio barrio por tu culpa —protesta uno de los perseguidores, todavía jadeando.\n\n{name} abre su libreta.\n\n— Ocho, más cuatro por la carrera. Doce. Puedes discutir, pero no nos ahorrarás el paseo.\n\nLa suma sube a {total} fichas: {paid} cobradas y {owed} todavía pendientes. Casi te dan ganas de discutir esas cuatro de más, pero hoy ya has corrido bastante.",
  "arc.ignifereFollowup.title": "HABÍA MÁS DE UNO",
  "arc.ignifereFollowup.lead": "Otro obrero ha recibido una mordedura cerca de las máquinas de la Forja. La primera no fue un accidente aislado. El herido insiste en que puede terminar su turno, aunque se sujeta un brazo contra el cuerpo.\n\n— Sobre todo vas a terminar sangrando encima de las piezas —replica una compañera—. Siéntate.\n\nEl capataz apenas los mira. Sigue con el dedo una franja de calor por la pared.\n\n— Podemos discutir quién dejó entrar a esas porquerías o buscar su entrada. Prefiero lo segundo.\n\nLa compañera lo mira fijamente.\n\n— Y yo prefiero vendarle antes el brazo. Podemos hacer las dos cosas, ¿no?",
  "arc.ignifereFollowup.choice.traces": "Seguir sangre, excrementos y marcas de paso (30 min)",
  "arc.ignifereFollowup.choice.hotspots": "Revisar conductos calientes, grietas y huecos de maquinaria (30 min)",
  "arc.ignifereFollowup.choice.workers": "Reconstruir con los trabajadores donde ocurrió cada ataque (30 min)",
  "arc.ignifereFollowup.choice.refuse": "Dejar que la Forja lo resuelva sin ti",
  "arc.ignifereFollowup.opening.title": "LA ABERTURA",
  "arc.ignifereFollowup.opening.lead": "Las huellas te devuelven a la misma pared ardiente. Detrás de una chapa deformada, un conducto estrecho se pierde entre las máquinas. Sus bordes están arañados. Un obrero murmura que con este calor los Igníferos reaccionan aún más rápido. Mantiene ambas manos prudentemente a la espalda.\n\n— He pasado tres veces por aquí —dice un obrero—. Tres.\n\nAlguien responde sin mala intención: \n\n— Y pasarás una cuarta si metes ahí la mano.\n\nLevantas la chapa con una herramienta. Un pequeño ruido seco llega del conducto. Nadie se ofrece a mirar dentro.",
  "arc.ignifereFollowup.choice.cool": "Enfriar la zona antes de acercarse",
  "arc.ignifereFollowup.choice.traps": "Colocar trampas alrededor de la abertura",
  "arc.ignifereFollowup.choice.seal": "Sellar la abertura de inmediato",
  "arc.ignifereFollowup.choice.smoke": "Usar humo para hacerlos salir",
  "arc.ignifereFollowup.choice.bait": "Atraerlos y matarlos cuando salgan",
  "arc.ignifereFollowup.choice.worker": "Mandar a {worker} delante para hacerlos salir",
  "arc.ignifereFollowup.choice.report": "Marcar la abertura y dejar la decisión a la Forja",
  "arc.ignifereFollowup.result.title": "LA ABERTURA DE LOS IGNÍFEROS",
  "arc.ignifereFollowup.result.search_failure": "Comparas huellas, grietas y el calor de las máquinas. Ninguna pista lleva a nada.\n\nAl fondo del taller alguien grita. Varios obreros abandonan sus puestos y acuden. Llegas demasiado tarde para saber qué ha pasado.\n\n— ¿Y bien? ¿Lo encontraste? —pregunta el capataz.\n\nNiegas con la cabeza.\n\n— Ya. Yo tampoco.\n\nNo te culpa. Casi es peor: la Forja vuelve al trabajo con todo el mundo vigilando el suelo.",
  "arc.ignifereFollowup.result.refused": "— No —respondes—. No voy a encargarme.\n\nEl capataz asiente sin preguntar por qué.\n\n— Vale. Nos apañaremos con los que tenemos.\n\nUn obrero cambia unas tenazas cortas por otras más largas.\n\n— Tendría que haber hecho esto antes de la primera mordedura —le dice a su vecino.\n\nNadie te retiene. El riesgo queda en manos de quienes siguen trabajando allí.",
  "arc.ignifereFollowup.result.cool_success": "Se paran las máquinas de este lado. Hay que esperar a que se enfríen y los obreros odian esperar.\n\n— Ya perdimos la mañana —refunfuña alguien.\n\n— ¿Prefieres perder una pierna?\n\nCuando por fin los Igníferos salen del conducto, puedes seguir sus movimientos sobre la piedra enfriada. Las tenazas y las trampas los interceptan.\n\n— ¡El de debajo del banco!\n\nSe cierra una última tenaza. Puedes alcanzar la abertura y cerrarla. No ponen las máquinas en marcha hasta haber revisado los rincones.",
  "arc.ignifereFollowup.result.cool_failure": "Esperas a que la pared pierda calor. Un obrero se impacienta y te señala una franja de piedra que por fin parece fría.\n\n— Por ahí ya puedes pasar. Creo.\n\nEn cuanto avanzas, una sombra se desliza entre tus botas. La mordedura te hace soltar la herramienta.\n\n— ¡Mierda, atrás!\n\nAlguien te arrastra por el brazo sano. Estás sangrando y la piedra sigue ardiendo a tu espalda. Ahora nadie afirma que la zona fuera segura.",
  "arc.ignifereFollowup.result.traps_success": "Colocas las trampas en la única franja de piedra caliente que conduce al conducto. Un obrero se acerca con unas tenazas demasiado cortas.\n\n— Coge las largas. No pienso recogerte los dedos.\n\nLas cambia refunfuñando. Un chasquido, luego otros dos. Los Igníferos siguen justo la ruta prevista. Los retiran con las tenazas largas.\n\n— ¿Ves? —pregunta el obrero.\n\n— Sí. Sobre todo veo que sigues con todos los dedos.\n\nEl paso está despejado; puedes ocuparte de la abertura.",
  "arc.ignifereFollowup.result.traps_failure": "La primera trampa se cierra en vacío. Alguien dice que habrá que enderezarla.\n\n— Espera, voy a...\n\n— ¡Detrás!\n\nTe vuelves demasiado tarde. Un animal se mete bajo el banco, otro te muerde. Todos se suben a lo primero que encuentran o buscan unas tenazas.\n\n— ¡Te dije que esperaras! —grita alguien.\n\nTe retiras apretándote la herida. La discusión sigue a tus espaldas; el paso continúa sin control.",
  "arc.ignifereFollowup.result.seal_success": "Colocas la chapa sin ponerte delante de la abertura. Dos obreros la sujetan.\n\n— Más arriba. No, por mi lado no, que me pillas los dedos.\n\nEnderezas la chapa y tapas las rendijas una por una. El último martillazo retumba en el conducto.\n\nNadie habla durante un instante. Luego alguien acerca una lámpara a los bordes.\n\n— Aguanta.\n\n— Hoy —responde el capataz—. Mañana miraremos otra vez.\n\nEl paso está cerrado, aunque la Forja no ha olvidado lo que escondía.",
  "arc.ignifereFollowup.result.seal_failure": "La chapa parece aguantar. Un obrero deja el martillo y ya está hablando del trabajo atrasado.\n\nUn arañazo interrumpe la frase. Del lado equivocado de la pared.\n\n— Espera... ¿había uno fuera?\n\nAlgo sale disparado junto a tu bota. La mordedura es rápida y la pierna te falla.\n\n— ¡Atrás!\n\nLa chapa sigue en su sitio, pero no ha eliminado el peligro que ya andaba suelto por el taller.",
  "arc.ignifereFollowup.result.smoke_success": "El humo avanza por el conducto. Los obreros esperan con las herramientas alzadas al final del paso enfriado.\n\n— ¿Crees que saldrán por aquí?\n\n— Eso espero. No quiero explicar por qué he llenado la Forja de humo para nada.\n\nAparecen los primeros animales. Frenan sobre las losas frías, luego intentan volver al calor.\n\n— ¡Ahora!\n\nLas tenazas caen en el momento justo. Un obrero sigue tosiendo después de que los demás hayan parado.\n\n— La próxima vez, intentadlo sin cocerme los pulmones.\n\nLos Igníferos que salieron ya no se mueven.",
  "arc.ignifereFollowup.result.smoke_failure": "Vigilas el paso enfriado. No sale nada.\n\n— ¿Funciona? —pregunta alguien detrás.\n\nEl primer grito responde. El humo ha llevado a los animales a otra salida, en medio de los puestos de trabajo.\n\nLos obreros giran con sus tenazas. Intentas apartar a uno de los bichos, pero la mordedura te alcanza antes de que puedas retroceder.\n\n— ¡Teníamos que vigilar el otro extremo también! —grita alguien.\n\nNadie encuentra una respuesta que no duela.",
  "arc.ignifereFollowup.result.bait_success": "El cebo tiembla al final de su cuerda.\n\n— Aún no —susurra un obrero—. Espera a que se acerque.\n\nEl primer Ignífero se lanza sobre él. Tiras y los demás lo siguen. Las palas caen, luego una barra inmoviliza al último contra la piedra.\n\n— ¿Ya está?\n\nNadie contesta. Esperáis ante la abertura hasta que las piernas empiezan a temblarte de cansancio.\n\nUn obrero revisa sus botas y después las de su vecino, pese a las protestas. Ninguna mordedura esta vez. Puedes acercarte al conducto.",
  "arc.ignifereFollowup.result.bait_failure": "El cebo se mueve demasiado pronto. El primer animal se para y gira hacia las máquinas. Los demás lo siguen.\n\n— ¡Haz que vuelvan!\n\n— ¿Cómo quieres que lo haga?\n\nLas palas esperan en el lugar equivocado. Sueltas la cuerda para retroceder, pero un Ignífero te muerde antes de que encuentres apoyo.\n\nAlguien te agarra del brazo mientras los demás intentan cortarles el paso. El intento ha fracasado y la abertura sigue sin control.",
  "arc.ignifereFollowup.result.worker_success": "Pides a {worker} que se acerque primero a la abertura.\n\n— ¿Por qué yo?\n\nInsistes. La respuesta llega después de una mirada a los otros obreros.\n\n— Vale. Pero si grito, os movéis.\n\nLos Igníferos salen y caen en las trampas. Tú te quedas a la distancia que habías elegido.\n\nCuando termina todo, {worker} vuelve sin mirarte.\n\n— Por lo menos funcionó —dices.\n\n— Qué fácil decirlo desde allí.\n\nVuelve al trabajo sin aceptar tus explicaciones.",
  "arc.ignifereFollowup.result.worker_failure": "A tu orden, {worker} avanza. Alguien murmura que las trampas aún no están listas. Lo haces callar con un gesto.\n\nLos Igníferos salen demasiado pronto. Un grito, una caída y todo el taller se pone en movimiento.\n\nTe acercas para ayudar. La ropa de {worker} está manchada de sangre; aprieta los dientes al incorporarse.\n\n— No me toques.\n\nUn compañero se interpone y se hace cargo del brazo herido. Nadie te pide opinión sobre lo que viene ahora.",
  "arc.ignifereFollowup.result.reported": "Marcas el contorno del agujero y haces venir al capataz. Se agacha a mirar las marcas, luego se incorpora demasiado deprisa.\n\n— Bien. Al menos sabemos dónde mirar.\n\n— ¿Y ahora? —pregunta un obrero.\n\n— Ahora decidiremos cómo cerrarlo. Espero que sin meter los dedos.\n\nEmpiezan a apartar herramientas junto a la pared. Dejas que la Forja prepare lo que sigue. Todavía no han tapado nada."
});
setup.translations.hu = setup.translations.hu || {};
Object.assign(setup.translations.hu, {
  "arc.locker47.title": "A 47-ES SZEKRÉNY",
  "arc.locker47.lead": "A Raktárakban {name} egy vékony szerszámmal kínlódik az egyik zárnál. „Elvesztettem a kulcsom” – mondja, pedig még nem is kérdeztél semmit. Megnézed a számot: 47. Ez nem az ő szekrénye.\n\n– A tied arrébb van.\n– Tudom, hol van a szekrényem.\n\nA szerszám a zárban marad. Te is a helyeden maradsz.\n\n– Ezt kölcsönadták.\n– Kulcs nélkül?\n– Kulccsal. Mondom, hogy elvesztettem.\n\nA szerszám megcsúszik. Egy ujj a szájába kerül, de fintorogva rögtön ki is húzza.\n\n– Rohadt kosz... Na? Segíthetnél is, ahelyett, hogy bámulsz.",
  "arc.locker47.choice.help": "Segíteni felfeszíteni a szekrényt",
  "arc.locker47.choice.cut": "Részesedést követelni, mielőtt segítesz",
  "arc.locker47.choice.question": "Kikérdezni a történetet, mielőtt döntesz",
  "arc.locker47.choice.report": "Jelenteni a betörési kísérletet",
  "arc.locker47.choice.silent": "Továbbmenni és hallgatni",
  "arc.locker47.result.title": "A 47-ES SZEKRÉNY",
  "arc.locker47.result.help_success": "Az ajtó hirtelen kivágódik. {name} a térdével fogja meg, aztán feléd nyúl.\n\n– Fogd ezt.\n\nTartod az ajtó szélét, miközben egy zsákba kerülnek a szerszámok, fejadagjegyek és apró alkatrészek. Néhány alátét a szekrény hátuljába gurul. Azok is mennek a zsákba.\n\n– Mindent elviszel?\n– Halkabban.\n\nA zsák bezárul. Neked nem jut semmi.\n\n– És én?\n– Mi van veled? Még semmit se adtunk el. Na, engedd el az ajtót.",
  "arc.locker47.result.help_failure": "A fém hosszan felnyikorog. Abbahagyod a húzást. A túloldalon {name} egy másodperccel tovább erőlteti.\n\n– Hagyd abba!\n– Te csapod a zajt!\n\nLéptek közelednek a rakások mögül. A szerszám kikerül a zárból; egyszerre léptek el, egymás útjába.\n\n– Ne arra. Menj már.\n\nKülön irányba indultok. A szekrény zárva maradt.",
  "arc.locker47.result.cut_success": "Mielőtt bármihez hozzáérnél, kéred a részedet.\n\n– De még nyitva sincs! – tiltakozik {name}.\n– Pontosan.\n\nA keze az egyik zsebében keres, megáll, átmegy a másikba. Vársz. Végül {amount} zsetont számol a tenyeredbe.\n\n– Jó. Most már segíts. Ne csak ott állj és parancsolgass.\n\nEzúttal ketten láttok neki. A zár enged; a szerszámok és a jegyek egy zsákba tűnnek. Az előleg már a zsebedben van. A többi az eladáson múlik.",
  "arc.locker47.result.cut_failure": "– Fizessek, hogy kinyisd a saját szekrényemet?\n– Amit kölcsönadtak.\n\n{name} szóra nyitja a száját, aztán becsukja, és elteszi a szerszámot.\n\n– Hagyjuk. Nincs rád szükségem.\n\nMég maradsz egy kicsit. Feltűnően nagy sóhaj hallatszik.\n\n– Mi van? Azért is fizessenek, hogy elmenj?\n\nNem kapsz semmit. A zár meg sem mozdult.",
  "arc.locker47.result.question_success": "Megkérdezed, ki adta kölcsön a szekrényt.\n\n– Valaki. Nem mindegy?\n– Elhozhatom a kulcsát.\n– Nincs másik.\n– Megkérdezted?\n\n{name} a zárat nézi, aztán a szerszám elgörbült végét.\n\n– Jó, rendben. Nem az enyém.\n\nEllépsz az ajtótól.\n\n– De nem kellett volna ezt mind elmondatnod velem. Az elejétől tudtad.\n\nA szerszám egy ruhaujjba tűnik. Nem vettél részt a feltörésben.",
  "arc.locker47.result.question_failure": "– Ha ezt kölcsönkaptad, miért nem pakolod ki a sajátodat?\n– Mert tele van.\n– Mivel?\n\n{name} végre felnéz.\n\n– A holmimmal. Odamenjünk együtt? Meg is számolod?\n\nVisszatérsz a kulcsra, a kölcsönre, a számra. A magyarázat egyre hosszabb, de semmivel sem világosabb. Aztán léptek közelednek, és a szerszám eltűnik.\n\n– Na, majd máskor megbeszéljük.\n\nNem kaptál sem beismerést, sem ellenőrizhető magyarázatot.",
  "arc.locker47.result.reported": "Az őröket hívod. {name} gyorsan kirántja a szerszámot.\n\n– Várj. Várj, jó, abbahagyom.\n\nÚjra kiáltasz. A szerszámot tartó kéz a combjához simul.\n\n– Miért csinálod ezt? Még zárva van. Nézd meg!\n\nBejelented a kísérletet, és megmutatod a megrongált zárat. Az elveszett kulcs története újra kezdődik, hangosabban, de semmivel sem meggyőzőbben.",
  "arc.locker47.result.silent": "Továbbmész a soron. Mögötted elhallgat a kaparás.\n\n– Hé.\n\nNem fordulsz meg.\n\n– Semmi. Hagyjuk.\n\nAmikor befordulsz a folyosó sarkánál, ismét meghallod magad mögött, ahogy ugyanaz a szerszám végigkapar a szekrény zárján.",
  "arc.locker47.market.title": "A 47-ES SZEKRÉNY TARTALMA",
  "arc.locker47.market.lead": "A Piacon felismered az egyik csorba nyelet {vendor} ponyváján, aztán egy megjelölt alkatrészt: a 47-es szekrény tartalmát. Felveszel egy szerszámot, hogy megnézd az alját.\n\n– Az ára elöl van.\n– Nem az árát keresem.\n\nEgy kéz nyúl a szerszámért. Te magad teszed vissza, jól látható jelzéssel. A kéz irányt vált, megigazít egy árcédulát.\n\n– Jó. Mit akarsz?",
  "arc.locker47.market.choice.share": "Követelni a részedet az eladásból",
  "arc.locker47.market.choice.blackmail": "Többet követelni a hallgatásodért",
  "arc.locker47.market.choice.denounce": "Feljelenteni az orgazdát és a lopott árut",
  "arc.locker47.market.choice.ignore": "Úgy tenni, mintha semmit sem ismertél volna fel",
  "arc.locker47.market.result.title": "A 47-ES SZEKRÉNY TARTALMA",
  "arc.locker47.market.result.share_success": "Részt kérsz az eladásból. {vendor} a szerszámra néz, aztán az üres kezedre.\n\n– Miféle eladásból? Itt van még az egész.\n– Nem magától került ide.\n– Tudom. De nem fogok fizetni mindenkinek, aki erre emlékeztet.\n\nNem állsz félre. Végül már az összegről vitatkoztok, aztán egyetlen zsetonról. {amount} zseton kerül hozzád.\n\n– Na. Hagyj dolgozni.\n\nElteszed a részedet. Mögötted visszakerülnek a helyükre az árcédulák.",
  "arc.locker47.market.result.share_failure": "– Miből kérsz részt? – kérdezi {vendor}.\n– Amit hoz az eladás.\n– Előbb hozzon valamit.\n\nEmlékezteted, hogy te is benne voltál. A válaszhoz a ponyva felé int.\n\n– Órák óta itt ülök. Kipakolok, elpakolok, hallgatom, hogy mindent drágállnak. Te meg idejössz a részedért.\n– Nélkülem nem lenne mit eladnod.\n– Lehet. Akkor se adok semmit.\n\nTovább próbálkozol. Egyenként más helyre kerülnek a szerszámok, csak hogy ne kelljen rád nézni. Pénz nélkül mész el.",
  "arc.locker47.market.result.blackmail_success": "Többet követelsz, és elég hangosan kezded magyarázni, miért ismerősek a szerszámok.\n\n– Halkabban – szól {vendor}.\n\nFolytatod. Egy kéz megfogja a csuklódat, aztán rögtön elengedi.\n\n– Hallottam. Hallottam, mit akarsz. Most maradj csöndben két másodpercre.\n\nElőkerül {amount} zseton. Megszámolja, feléd tolja. Elveszed.\n\n– Tessék. Most már elfelejthetsz.\n\nA kéz megvárja, amíg végzel, csak utána veszi el az előtted fekvő szerszámot.",
  "arc.locker47.market.result.blackmail_failure": "– Fizetsz, vagy elmondom, mi volt a szekrénnyel.\n\n{vendor} elkapja a kezét, mintha összekoszoltad volna a pultot.\n\n– Mondd. Azt is, honnan tudod, mi volt benne.\n\nMegpróbálsz halkabban beszélni. A válasz viszont a szomszéd standokig hallatszik.\n\n– Azt már nem. Pénzt kérsz egy lopásért, amiben benne voltál, és még én segítsek eltitkolni?\n\nEgyetlen zsetont sem kapsz. A fenyegetésedből hangos vád lett, amely messze túlhallatszik a pulton.",
  "arc.locker47.market.result.denounced": "Megmutatod a szerszám alján lévő jelzést, és hangosan elmondod, honnan származik a készlet.\n\n– Ne itt.\n– Akkor hol? Az üres szekrénynél?\n\nFolytatod a feltörés történetét. A jelzés eltakarására nyúló kéz megáll.\n\n– Tényleg el akarod mesélni, hogyan történt?\n\nElmondod a részleteket, amelyeket ismersz. A tárgyak a ponyván maradnak: a bejelentéstől még nem kerültek vissza a tulajdonosukhoz.",
  "arc.locker47.market.result.ignored": "Visszateszed a szerszámot.\n\n– Na?\n– Nem. Semmi.\n\nÚgy teszel, mintha mást nézegetnél, aztán elmész. Mögötted ugyanúgy mondják be az árat, mint bármelyik másik szerszámnál.",
  "arc.locker47.owner.title": "KIÉ VOLT A 47-ES SZEKRÉNY",
  "arc.locker47.owner.lead": "Az Alsó negyedben {owner} odalép hozzád.\n\n– A 47-es szekrény. Az enyém volt.\n\nMég keresed a választ, de már folytatja is.\n\n– Azt mondták, ott voltál, amikor kinyitották. Tudni akarom, hol vannak a szerszámaim.\n– Pontosan mit mondtak?\n– Hogy ott voltál. Ennyi elég, hogy megkérdezzelek, nem?\n\n{owner} összedörzsöli a kezét; a körmei körül még ott a gépzsír.\n\n– Napokig tartott összeszedni mindazt. Nem valami szanaszét hagyott ócska szar volt. Használtam.\n\nKicsit halkabban folytatja.\n\n– Visszahozod. Vagy adsz hat zsetont, hogy keressek helyettük mást. De ne rabold tovább az időmet.",
  "arc.locker47.owner.choice.name": "{thief} nevet megadni mint a szekrény feltörőjét",
  "arc.locker47.owner.choice.lie": "Hazudni és mindent tagadni",
  "arc.locker47.owner.choice.pay": "Hat zsetont fizetni és lezárni az ügyet",
  "arc.locker47.owner.choice.threaten": "Fenyegetéssel elhallgattatni",
  "arc.locker47.owner.result.title": "KIÉ VOLT A 47-ES SZEKRÉNY",
  "arc.locker47.owner.result.name_success": "Megadod {thief} nevét. {owner} megismételteti, aztán kéri, hogy meséld el a szekrény kinyitását.\n\n– Mi volt a zsákban?\n\nElmondod, mit láttál. Egy kérdés félbeszakít.\n\n– A jegyek is?\n– Igen.\n– Jó.\n\nEltelik egy kis idő, mire folytatódik a beszélgetés.\n\n– Utánanézek annak, amit mondasz. De ne úgy meséld, mintha messziről nézted volna.\n\nTovábbenged. Nyomot adtál, nem a szerszámokat hoztad vissza.",
  "arc.locker47.owner.result.name_failure": "– {thief} nyitotta ki.\n– És te? – kérdezi {owner}.\n– Most mondtam, ki csinálta.\n– Hallottam. Azt kérdezem, te mit csináltál.\n\nÚjrakezded a történetet, részletezed a szerszámot, aztán a zsákot.\n\n– Látod? Erről mindent el tudsz mondani. De amint rólad kérdezek, megint egy nevet mondasz.\n\nNem tudod elterelni magadról a gyanút. Megállapodás nélkül szakad félbe a beszélgetés.",
  "arc.locker47.owner.result.lie_success": "Tagadod, hogy bármit tudnál. {owner} visszatér a helyre, aztán arra, mikor törték fel a szekrényt. A válaszod nem változik.\n\n– Pedig azt mondták...\n\nVárod a mondat végét. Nem jön.\n\n– Jó. Megkérdezem még egyszer.\n\nSzabad az út. Indulás előtt még egy kérés ér utol.\n\n– Ha hallasz valamit, mondd el. Kellenek azok a szerszámok.\n\nEzzel a kéréssel és a hazugságoddal mész tovább.",
  "arc.locker47.owner.result.lie_failure": "– Bele se néztem abba a zsákba.\n\n{owner} rögtön leállít.\n\n– Milyen zsákba?\n\nMegpróbálod újrakezdeni a mondatot.\n\n– Én a szerszámaimról beszéltem. Te meg egy zsákról, amibe nem néztél bele. Most már elég.\n\nTöbbé nem hisz neked. A vita a hat zseton kártérítésnél ér véget. Elszámoltok: {paid} zseton kifizetve, {owed} még hátravan.\n\n– És ne terjeszd, hogy ajándékot kértem tőled.",
  "arc.locker47.owner.result.paid": "Beleegyezel, hogy hat zseton kártérítést fizetsz. {owner} megvárja, amíg kiszámolod, mennyit tudsz fizetni.\n\n– Nem csak az új zárra kell, érted?\n– Értem.\n– Jó.\n\nEltelik egy kis idő.\n\n– Most járhatok utánuk. Kereshetek olyat, ami valameddig kibírja. Azt se tudom, hogy...\n\nFélbeszakad a mondat. Együtt ellenőrzitek az összeget: {paid} zseton kifizetve, {owed} még hátravan a hatból. Továbbenged; nem próbálja folytatni a beszélgetést.",
  "arc.locker47.owner.result.threaten_success": "Közelebb lépsz.\n\n– Sokáig akarod még ezt csinálni?\n\n{owner} hátrál, majd a válla mögé néz. Még egyet lépsz.\n\n– Azt kérdezem, befejeztük?\n– Igen.\n\nElég közel maradsz, hogy újra megszólaljon.\n\n– Igen, befejeztük. Tartsd meg a zsetonjaidat.\n\nElmész mellette. Több kérdés nem ér utol.",
  "arc.locker47.owner.result.threaten_failure": "Fenyegető hangon fordulsz {owner} felé. A választ szinte az arcodba kapod.\n\n– Nem szégyelled magad?\n\nMegismétled a figyelmeztetést.\n\n– A szerszámaim! A szerszámaimról beszélek, te meg ezt csinálod?\n\nA hang végigszáll az átjárón. Intesz, hogy halkabban; ettől csak rosszabb lesz.\n\n– Nem. Meg akartál ijeszteni, most végighallgatsz.\n\nA panasz elég hangos ahhoz, hogy a fenyegetésed ne maradjon kettőtök ügye. Nem értél el sem hallgatást, sem hátrálást.",
  "arc.smallDebt.title": "ÖT ZSETON A JÖVŐ HÉTIG",
  "arc.smallDebt.lead": "{name} két stand között ér utol. Beszéltetek már, de nem eleget ahhoz, hogy ez könnyen menjen. „Nincs öt zsetonod? Csak jövő hétig.” Egy pillantás a vásárlókra, aztán megint rád. „Visszaadom, jó? Nem azt kérem, hogy ajándékozd nekem.”",
  "arc.smallDebt.choice.lend": "Öt zsetont kölcsönadni",
  "arc.smallDebt.choice.interest": "Ötöt kölcsönadni, hetet visszakérni",
  "arc.smallDebt.choice.less": "Három zsetont ajánlani helyette",
  "arc.smallDebt.choice.service": "Nem pénzt adni: későbbi szívességet kérni",
  "arc.smallDebt.choice.refuse": "Elutasítani",
  "arc.smallDebt.result.title": "ÖT ZSETON A JÖVŐ HÉTIG",
  "arc.smallDebt.result.lent": "Átadsz {amount} zsetont. {name} ökölbe zárja a kezét. „Jövő héten.” Halkabban is megismétli, mintha magának mondaná.",
  "arc.smallDebt.result.interest_lent": "„Most öt, jövő héten {owed}.” Számol egy kicsit, aztán {name} kinyújtja a kezét. „Rendben. Add ide.” Átadod a zsetonokat; még egyszer megszámolja őket, mielőtt elteszi.",
  "arc.smallDebt.result.interest_refused": "{name} már a kamat említésére megrázza a fejét. „Nem. Hagyjuk.” Egyetlen zseton sem cserél gazdát.",
  "arc.smallDebt.result.less": "Felajánlasz {amount} zsetont. „Ja.” Újraszámol magában, aztán {name} elveszi őket. „Ez is valami. Jövő héten visszaadom.”",
  "arc.smallDebt.result.service": "Nem adsz kölcsön. Helyette egy szívességet kérsz arra az esetre, ha majd szükséged lesz rá. „Szóval azt kéred, hogy tartozzak neked valamivel?” Igent mondasz. Kis idő múlva {name} beleegyezik. „Rendben. Tudni fogod, hol keress.”",
  "arc.smallDebt.result.refused": "Nemet mondasz. „Jó. Csak kérdeztem.” Nem erőlteti; {name} visszamegy a standok közé. A magyarázatodat már be sem tudod fejezni.",
  "arc.smallDebt.repay.title": "VISSZATÉR A KIS ADÓSSÁG",
  "arc.smallDebt.repay.lead": "Egy héttel később {name} a standok mellett talál rád. Egyik kezével a zsebébe nyúl, üresen húzza ki, aztán a másikkal {offered} zsetont tesz eléd.\n\n– Tessék. Visszajöttem, ahogy ígértem.\n\nEmlékezteted, hogy {owed} zsetonnal tartozott.\n\n– Tudom én, mennyivel tartozom. Nem kértelek, hogy számold meg helyettem.\n\n{name} a zsetonokat nézi. Egyikőtök sem nyúl még hozzájuk.",
  "arc.smallDebt.repay.choice.take": "Elvenni a {offered} zsetont",
  "arc.smallDebt.repay.choice.full": "A teljes {owed} zsetont követelni",
  "arc.smallDebt.repay.choice.favor": "Elvenni, amit ad, a maradékot szívességre váltani",
  "arc.smallDebt.repay.choice.forgive": "Elvenni, amit ad, a többit elengedni",
  "arc.smallDebt.repay.result.title": "VISSZATÉR A KIS ADÓSSÁG",
  "arc.smallDebt.repay.result.taken_full": "Felszeded a {offered} zsetont. Az összeg fedezi a tartozást.\n\n– Látod? – mondja {name}. – Megmondtam, hogy visszajövök.\n\n– Azt is mondtad, hogy könnyű lesz.\n\n– Hát, azt kár volt mondanom.\n\n{name} elmosolyodik, de abbahagyja, amikor még mindig számolsz. Elteszed a zsetonokat: a tartozás rendezve. Egy darabig együtt mentek tovább, szó nélkül.",
  "arc.smallDebt.repay.result.taken_partial": "Elveszed a {offered} zsetont.\n\n– Legyen ennyi. A többit hagyjuk.\n\n{name} meg sem mozdul.\n\n– Várj. Azt mondod, a többit elengeded?\n\n– Azt mondom, hogy már nem tartozol.\n\n– Ja.\n\n{name} szólni készül, aztán becsukja a száját, végül zavartan felnevet.\n\n– Készültem egy kifogással. Nem volt valami jó. Örülök, hogy nem kell előadnom.",
  "arc.smallDebt.repay.result.full_success": "Két ujjal visszatolod elé a zsetonokat.\n\n– {owed} zsetont adtam kölcsön. Annyit kérek vissza.\n\n– Tudom, de...\n\n– Nincs de.\n\n{name} átkutatja a zsebeit, kifordítja az egyik bélést, újra és újra számol. Az utolsó zsetonok egy kis csomagból kerülnek elő, amit láthatóan nem akart kibontani. Végül mind a {owed} ott van.\n\n– Tessék. Most jó?\n\nBólintasz. {name} visszagyűri a bélést, és köszönés nélkül távozik.",
  "arc.smallDebt.repay.result.full_failure": "– {owed} zsetont ígértél.\n\n– És most {offered} zsetont hoztam. Azt hiszed, szórakozásból jöttem ide?\n\nNem engedsz. {name} olyan erővel tolja feléd a zsetonokat, hogy az egyik az asztal széléig gurul.\n\n– Nem fogjuk egész este újraszámolni ugyanazt. Ennyit hoztam, és kész.\n\nÖsszeszeded a {offered} zsetont. {name} komor arccal várja, hogy végezz.\n\n– Legközelebb inkább rögtön mondj nemet.\n\nA tartozás lezárul. A harag nem.",
  "arc.smallDebt.repay.result.favor": "Elveszed a {offered} zsetont, és közlöd {name} felé, hogy tartozik neked egy szívességgel.\n\n– Mifélével?\n\n– Majd szólok, ha szükségem lesz rá.\n\n– Értem. Akkor ezt elteszed magadnak.\n\nNem cáfolod. {name} habozik, a körmével az asztal szélét kapargatja.\n\n– Jó. De amikor eljössz érte, beszélj velem rendesen. Elegem volt ebből a zsetonos huzavonából.\n\nA pénz rendezve. A szívesség még hátravan.",
  "arc.smallDebt.repay.result.forgiven": "Elveszed a {offered} zsetont, és elengeded, ami még hiányozna.\n\n– Azért megpróbálok még...\n\n– Nem. Ennyi volt.\n\n{name} nyitott tenyérrel áll előtted, mintha újabb számlát várna.\n\n– Biztos?\n\nMegismétled, hogy minden rendben. {name} bólint, és félrenéz.\n\n– Köszönöm. Nem is tudtam, hogyan jöjjek ide hozzád.\n\nÚjabb ígéret nélkül váltok el. Ezúttal nincs több tartozás.",
  "arc.smallDebt.shark.title": "A KEZES",
  "arc.smallDebt.shark.lead": "Az Alsónegyedben {name} ott vár, ahol a folyosó összeszűkül. Egy füzet lóg ki a zsebéből. Másodszorra találja meg a megfelelő oldalt.\n\n– {borrower}. Nyolc zseton. Te pedig a kezes.\n\n– Miféle kezes? Nem írtam alá semmit.\n\n– Nem is mondtam, hogy aláírtál.\n\n{name} tintafoltos ujjal megkopogtatja a sort.\n\n– A te nevedet adták meg. Lehet, hogy tévedés. Bárcsak az lenne. De nyolc zsetonom hiányzik, és nem érek rá egész nap kideríteni, ki beszél összevissza.",
  "arc.smallDebt.shark.choice.convince": "Kitartani amellett, hogy sosem vállaltál kezességet",
  "arc.smallDebt.shark.choice.pay": "Kifizetni a nyolc zsetont",
  "arc.smallDebt.shark.choice.fight": "Harcolni fizetés helyett",
  "arc.smallDebt.shark.choice.flee": "Elmenekülni",
  "arc.smallDebt.shark.result.title": "A KEZES",
  "arc.smallDebt.shark.result.convince_success": "– Mutasd meg, hol egyeztem bele. Aláírás? Tanú?\n\n{name} végighúzza az ujját az oldalon, aztán visszatér az előző sorhoz.\n\n– {borrower} a te nevedet adta meg.\n\n– Attól még nem vállaltam kezességet.\n\n– Jól van, hallottam.\n\nA füzet becsukódik, de a kéz rajta marad.\n\n– Majd megkérdezem újra. Ha hiába jöttem ide, lesz hozzá pár szavam.\n\nFizetés nélkül továbbengednek. A harag másra vár.",
  "arc.smallDebt.shark.result.convince_failure": "Újra elmondod, hogy soha nem adtad a szavadat. {name} közben ceruzát keres.\n\n– Figyelek. Folytasd.\n\nMég egyszer elmagyarázod. A ceruza végül a füle mögül kerül elő.\n\n– Rendben. Akkor most a zsetonokat.\n\n– Semmit sem hallottál!\n\n– Dehogynem. Két embert hallottam, akik szerint a másiknak kell fizetnie.\n\n{paid} zsetont elvesznek tőled; {owed} még a neved mellett áll. {name} lassan írja fel a számot, hogy ne kezdődjön újabb vita.",
  "arc.smallDebt.shark.result.paid": "Újra mondod, hogy {borrower} tartozik. {name} eléged tolja a nyitott füzetet.\n\n– Azt akarod, hogy áthúzzam a neved? Add ide a zsetonokat.\n\n– És megkérdezed tőle, valójában mivel tartozik?\n\n– Az az én dolgom.\n\nElszámoltok: {paid} zsetont behajtanak, {owed} még hátravan a nyolcból. {name} köszönet nélkül átvezeti az összeget a következő oldalra.\n\n– Látod? Nem is volt nehéz.\n\nNeked igen.",
  "arc.smallDebt.shark.result.fight_win": "Összeverekedtek. Mire vége, {name} már nem nyújtogatja feléd a kezét. A füzet a földre esett; gondosan felemeli, mintha többet érne az egész verekedésnél.\n\n– Nyolc zsetonért nem érte meg – morogja {name}.\n\nSzabad utat hagysz, és elmész. A hamis kezességet nem hajtják be rajtad. Csak azt érted el, hogy elmehess.",
  "arc.smallDebt.shark.result.fight_loss": "Erővel próbálsz utat törni. Számodra hamarabb véget ér a verekedés, mint hogy elmúlna a haragod.\n\n{name} megigazítja a ruhaujját.\n\n– Szépen kértem. Akkor most hogy legyen?\n\nNem felelsz. {paid} zsetont elvesznek, {owed} még hátravan.\n\nA füzet visszakerül a zsebbe. Senki sem kíváncsi a te változatodra.",
  "arc.smallDebt.shark.result.fled": "Mielőtt {name} befejezné a mondatot, futásnak eredsz. A sikátorokban lerázod, a nevedet azonban nem törölheted ki. Később utolérnek.\n\n– A fél negyedet bejártuk miattad – panaszolja az egyik üldöző, még mindig lihegve.\n\n{name} kinyitja a füzetét.\n\n– Nyolc, meg négy a rohangálásért. Tizenkettő. Vitatkozhatsz, attól még nem lesz rövidebb az út.\n\nA követelés {total} zsetonra nő: {paid} már elvett, {owed} még hátravan. Majdnem szóvá teszed a plusz négyet, de mára eleget futottál.",
  "arc.ignifereFollowup.title": "TÖBB IS VOLT",
  "arc.ignifereFollowup.lead": "Újabb munkást harapott meg valami a Kohó gépei mellett. Az első harapás tehát nem elszigetelt baleset volt. A sérült ragaszkodik hozzá, hogy befejezze a műszakját, pedig szorosan a testéhez fogja a karját.\n\n– Legfeljebb összevérzed az alkatrészeket – feleli egy társa. – Ülj le.\n\nA művezető alig néz rájuk. Ujjával a fal egyik forró vonalát követi.\n\n– Vitatkozhatunk, ki engedte be ezeket a dögöket, vagy megkereshetjük, hol jöttek be. Én inkább az utóbbit csinálnám.\n\nA munkatárs rámered.\n\n– Én meg előbb bekötném a karját. Ugye mindkettő belefér?",
  "arc.ignifereFollowup.choice.traces": "Vért, ürüléket és mozgási nyomokat követni (30 perc)",
  "arc.ignifereFollowup.choice.hotspots": "Forró csöveket, repedéseket és gépek réseit átvizsgálni (30 perc)",
  "arc.ignifereFollowup.choice.workers": "A munkásokkal együtt újraépíteni, hol történt minden támadás (30 perc)",
  "arc.ignifereFollowup.choice.refuse": "A kovácsműhelyre hagyni a megoldást",
  "arc.ignifereFollowup.opening.title": "A NYÍLÁS",
  "arc.ignifereFollowup.opening.lead": "A nyomok ugyanahhoz a forró falhoz vezetnek. Egy meghajlott lemez mögött szűk járat fut a gépek felé. A peremén karmolásnyomok vannak. Egy munkás azt mormolja, hogy ebben a melegben az Ignifèrek még gyorsabban reagálnak. A kezét óvatosan a háta mögött tartja.\n\n– Háromszor is elmentem mellette – mondja egy munkás. – Háromszor.\n\nValaki rosszindulat nélkül felel: \n\n– Negyedszer is elmész, ha most belenyúlsz.\n\nEgy szerszámmal megemeled a lemezt. Rövid, száraz nesz jön a járatból. Senki sem jelentkezik, hogy benézzen.",
  "arc.ignifereFollowup.choice.cool": "Lehűteni a szakaszt, mielőtt a nyíláshoz mentek",
  "arc.ignifereFollowup.choice.traps": "Csapdákat tenni a nyílás köré",
  "arc.ignifereFollowup.choice.seal": "Azonnal lezárni a nyílást",
  "arc.ignifereFollowup.choice.smoke": "Füsttel kihajtani őket",
  "arc.ignifereFollowup.choice.bait": "Csalival kicsalogatni és kijövetelkor megölni őket",
  "arc.ignifereFollowup.choice.worker": "{worker} előreküldeni, hogy kihajtsa őket",
  "arc.ignifereFollowup.choice.report": "Megjelolni a nyílást és a kovácsműhelyre hagyni a döntést",
  "arc.ignifereFollowup.result.title": "AZ IGNIFÈRE-NYÍLÁS",
  "arc.ignifereFollowup.result.search_failure": "Összeveted a nyomokat, a repedéseket és a gépek hőjét. Egyik szál sem vezet sehova.\n\nA műhely végéből valaki felkiált. Többen otthagyják a helyüket, és odarohannak. Túl későn érsz oda, hogy megértsd, mi történt.\n\n– Na? Megtaláltad? – kérdi a művezető.\n\nMegrázod a fejed.\n\n– Értem. Én sem.\n\nNem hibáztat. Majdnem rosszabb így: a Kohóban újra dolgozni kezdenek, de mindenki a padlót figyeli.",
  "arc.ignifereFollowup.result.refused": "– Nem – mondod. – Ezt nem vállalom.\n\nA művezető bólint, és nem kérdezi, miért.\n\n– Rendben. Megoldjuk azokkal, akik itt vannak.\n\nEgy munkás a rövid fogóját hosszabbra cseréli.\n\n– Ezt az első harapás előtt meg kellett volna tennem – mondja a szomszédjának.\n\nSenki sem tart vissza. A veszély azokra marad, akik tovább dolgoznak.",
  "arc.ignifereFollowup.result.cool_success": "Ezen az oldalon leállítják a gépeket. Meg kell várni, amíg kihűlnek; a munkások pedig utálnak várni.\n\n– Elment az egész délelőtt – morogja valaki.\n\n– A lábadat szívesebben elveszítenéd?\n\nAmikor az Ignifère-ek végre kijönnek a járatból, a hűlő kövön követni lehet a mozgásukat. Fogók és csapdák kapják el őket.\n\n– Az ott, a pad alatt!\n\nAz utolsó fogó is összezárul. Eléred és lezárod a nyílást. A gépeket csak akkor indítják újra, amikor a sarkokat is átnézték.",
  "arc.ignifereFollowup.result.cool_failure": "Megvárod, amíg a fal veszít a hőjéből. Egy munkás türelmetlenül egy már hidegnek tűnő kőcsíkra mutat.\n\n– Ott már átmehetsz. Azt hiszem.\n\nAlighogy előrelépsz, egy árny suhan a csizmád között. A harapástól elejted a szerszámot.\n\n– A francba, hátra!\n\nValaki az ép karodnál fogva visszaránt. Vérzel, a mögötted lévő kő pedig még mindig forró. Most már senki sem állítja, hogy biztonságos volt.",
  "arc.ignifereFollowup.result.traps_success": "Csapdákat teszel a járathoz vezető egyetlen forró kősávra. Egy munkás túl rövid fogóval közeledik.\n\n– Hozd a hosszút. Nem akarom összeszedegetni az ujjaidat.\n\nMorgolódva szerszámot cserél. Egy csattanás, majd még kettő. Az Ignifère-ek pontosan a várt úton haladnak. A hosszú fogókkal távolítják el őket.\n\n– Látod? – kérdi a munkás.\n\n– Látom. Főleg azt, hogy minden ujjad megvan.\n\nAz út szabaddá válik; foglalkozhatsz a nyílással.",
  "arc.ignifereFollowup.result.traps_failure": "Az első csapda üresen csattan. Valaki szerint ki kell egyenesíteni.\n\n– Várj, majd én...\n\n– Mögötted!\n\nTúl későn fordulsz. Egy lény a munkapad alá suhan, egy másik megharap. Mindenki felmászik valamire vagy fogóért kapkod.\n\n– Mondtam, hogy várj! – kiált valaki.\n\nA sebet szorítva hátrálsz. Mögötted tovább folyik a vita; az átjárót még mindig nem sikerült ellenőrzés alá vonni.",
  "arc.ignifereFollowup.result.seal_success": "Úgy teszed fel a lemezt, hogy nem állsz a nyílás elé. Két munkás tartja.\n\n– Feljebb. Ne, ne az én oldalamon, összenyomod az ujjam!\n\nKiegyenesíted a lemezt, és egyenként tömíted a réseket. Az utolsó kalapácsütés visszhangzik a járatban.\n\nEgy pillanatig senki sem szól. Aztán valaki lámpát emel a szélekhez.\n\n– Tart.\n\n– Ma igen – feleli a művezető. – Holnap is megnézzük.\n\nA járat zárva van, bár a Kohóban senki sem felejtette el, mi rejtőzött mögötte.",
  "arc.ignifereFollowup.result.seal_failure": "A lemez látszólag tart. Egy munkás leteszi a kalapácsot, és már a felhalmozódott munkáról beszél.\n\nKaparásszó vág a szavába. A fal rossz oldaláról.\n\n– Várj... egy már kint volt?\n\nValami a csizmád mellett előugrik. A harapás gyors, a lábad megbicsaklik.\n\n– Hátra!\n\nA lemez még a helyén van, de nem szüntette meg azt a veszélyt, amely már a műhelyben volt.",
  "arc.ignifereFollowup.result.smoke_success": "A füst végigfut a járaton. A munkások felemelt szerszámokkal várnak a lehűtött szakasz végén.\n\n– Szerinted itt jönnek ki?\n\n– Remélem. Nem szeretném megmagyarázni, miért füstöltem tele a Kohót a semmiért.\n\nAz első lények kirohannak. A hideg kövön lelassulnak, aztán visszafordulnának a hő felé.\n\n– Most!\n\nA fogók jókor csapnak le. Az egyik munkás még akkor is köhög, amikor a többiek már abbahagyták.\n\n– Legközelebb próbáljuk meg anélkül, hogy megfőznénk a tüdőmet.\n\nA kijött Ignifère-ek már nem mozognak.",
  "arc.ignifereFollowup.result.smoke_failure": "A lehűtött szakaszt figyeled. Semmi.\n\n– Működik? – kérdi valaki mögötted.\n\nAz első sikoly felel helyette. A füst másik kijárathoz terelte a lényeket, a munkaállomások közé.\n\nA munkások a fogóikkal fordulnak. Megpróbálsz egy lényt eltéríteni, de a harapása előbb ér, mint ahogy hátraléphetnél.\n\n– A másik végét is figyelni kellett volna! – ordítja valaki.\n\nSenki sem tud olyan választ adni, amely ne fájna.",
  "arc.ignifereFollowup.result.bait_success": "A csali megremeg a zsinór végén.\n\n– Még ne – suttogja egy munkás. – Várd meg, amíg közelebb jön.\n\nAz első Ignifère ráveti magát. Húzol, a többiek követik. Lapátok csapódnak le, majd egy rúd a kőhöz szorítja az utolsót.\n\n– Ennyi volt?\n\nSenki sem felel. A nyílás előtt vársz, míg a lábad remegni kezd a fáradtságtól.\n\nAz egyik munkás megvizsgálja a saját csizmáját, aztán a szomszédjáét is, a tiltakozása ellenére. Ezúttal nincs harapás. Közelebb léphetsz a járathoz.",
  "arc.ignifereFollowup.result.bait_failure": "A csali túl korán mozdul meg. Az első lény megtorpan, majd a gépek felé fordul. A többiek követik.\n\n– Hozd őket vissza!\n\n– Szerinted hogyan?\n\nA lapátok rossz helyen várnak. Elengeded a zsinórt, hogy hátrálj, de egy Ignifère megharap, mielőtt megtalálnád a támaszt.\n\nValaki a karod alá nyúl, míg a többiek a kijáratot próbálják elzárni. A kísérlet kudarcot vallott, az átjáró továbbra is veszélyes.",
  "arc.ignifereFollowup.result.worker_success": "Megkéred {worker} nevű munkást, hogy menjen a nyílás elé.\n\n– Miért én?\n\nRagaszkodsz hozzá. A válasz a többi munkás felé vetett pillantás után érkezik.\n\n– Jó. De ha kiáltok, mozduljatok.\n\nAz Ignifère-ek kijönnek, és beleesnek a csapdákba. Te a magadnak választott távolságban maradsz.\n\nAmikor vége, {worker} rád sem nézve tér vissza.\n\n– Legalább sikerült – mondod.\n\n– Onnan könnyű ezt mondani.\n\nVisszamegy dolgozni, és nem fogadja el a magyarázkodásodat.",
  "arc.ignifereFollowup.result.worker_failure": "A kérésedre {worker} előrelép. Valaki azt mormolja, hogy a csapdák még nincsenek készen. Egy mozdulattal elhallgattatod.\n\nAz Ignifère-ek túl korán jönnek elő. Kiáltás, zuhanás; az egész műhely egyszerre mozdul.\n\nOdafordulsz segíteni. {worker} ruhája véres; összeszorított foggal áll fel.\n\n– Ne érj hozzám.\n\nEgy munkatárs közétek lép, és átkarolja a sérültet. Senki sem kérdezi meg, szerinted mi legyen ezután.",
  "arc.ignifereFollowup.result.reported": "Körberajzolod a lyukat, és idehívod a művezetőt. Leguggol a karcolásokhoz, majd túl gyorsan feláll.\n\n– Jó. Legalább tudjuk, hol keressük.\n\n– És most? – kérdi egy munkás.\n\n– Most eldöntjük, hogyan zárjuk le. Remélem, nem az ujjaitokkal.\n\nElkezdik elhúzni a szerszámokat a fal közeléből. A Kohó készül a folytatásra. Egyelőre semmit sem zártak le."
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
        const actions = ARCSE.actions(content);
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.choice.help"), () => {
            const result = SA.resolve(thief, "locker47Force", 8, ["mechanics", "strength", "deception"], "work");
            if (result.success) {
                SA.startLocker47(thief, false, instance.ownerId);
                SA.rel(thief, { familiarity: 4, affinity: 2, trust: 2 });
                return SA.finish(instance, "arc.locker47", "help_success", "neutral", { name });
            }
            SA.rel(thief, { familiarity: 2, respect: -1 });
            return SA.finish(instance, "arc.locker47", "help_failure", "bad", { name });
        });
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.choice.cut"), () => {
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
        setup.ContextEvents.addButton(actions, setup.t("arc.locker47.choice.question"), () => {
            const result = SA.resolve(thief, "locker47Question", 7, ["instinct", "reasoning", "observation"]);
            return SA.finish(instance, "arc.locker47", result.success ? "question_success" : "question_failure", result.success ? "good" : "neutral", { name });
        });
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
