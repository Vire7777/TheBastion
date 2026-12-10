"use strict";

/*
 * SOUPIR: The Bastion
 * Optional gameplay roll console.
 *
 * The option is global and stored by SugarCube Settings. The console history
 * is deliberately volatile: it is kept only for the current browser session,
 * is never written into campaign saves and never consumes a random number.
 */
setup.Debug = setup.Debug || {};

setup.Debug.DEFAULT = false;
setup.Debug._history = [];
setup.Debug._actionLabel = "";
setup.Debug._actionId = 0;
setup.Debug._rawSuppression = 0;
setup.Debug._serial = 0;

setup.Debug.COPY = Object.freeze({
    en: Object.freeze({
        settingLabel: "Debug mode",
        settingDescription: "Adds a DEBUG button with testing tools and the gameplay roll console.",
        menuButton: "DEBUG",
        menuTitle: "Debug tools",
        menuIntro: "Testing shortcuts. These tools are available only while Debug mode is active.",
        consoleButton: "CONSOLE",
        testFightButton: "TEST COMBAT",
        testBurnerFallButton: "TEST BURNER ENDING",
        testSexButton: "TEST SEX",
        sexTestTitle: "Intimate encounter — DEBUG test",
        sexTestNote: "DEBUG prototype with two fictional adults. It changes no relationship, stat, save or campaign state.",
        sexTestPartner: "Lysa, 26",
        sexTestTrust: "Trust",
        sexTestAttraction: "Attraction",
        sexTestPleasure: "Pleasure",
        sexTestPain: "Pain",
        sexTestIntro1: "The room is almost dark. A weak lamp throws only two blurred shadows against the damp wall.",
        sexTestIntro2: "On the bed, nothing is really visible except a pair of feet at the edge of the sheets. The rest is left to the imagination.",
        sexTestPrompt: "How do you guide the moment?",
        sexTestChoiceTender: "Kiss gently and take your time.",
        sexTestChoiceFollow: "Let Lysa guide the rhythm.",
        sexTestChoiceLead: "Take the lead with confidence.",
        sexTestChoiceIntense: "Increase the pressure and intensity.",
        sexTestChoiceSlow: "Slow down and make sure she is all right.",
        sexTestDelta: "Changes",
        sexTestPleasureClimax: "Pleasure reaches its maximum. You climax, and the prototype scene ends here.",
        sexTestPainCollapse: "The pain becomes too strong. Your vision narrows, then everything goes black. You lose consciousness.",
        sexTestContinue: "The encounter continues. The shadows shift on the wall while you decide what to do next.",
        sexTestStages: Object.freeze({
            opening: "Lysa stays close, waiting to see whether you move first or let her decide the distance between you.",
            close: "The distance between you has almost disappeared. The room feels smaller with every breath.",
            follow: "Lysa takes more of the initiative, testing whether you will follow her pace or interrupt it.",
            lead: "You are guiding the encounter now. Her reactions become more important than the shadows on the wall.",
            rhythm: "A rhythm settles between you. It can be maintained, changed, softened or pushed further.",
            rising: "Breathing quickens and the tension rises. Small changes now have a much stronger effect.",
            intense: "The encounter becomes rougher and more demanding. Pleasure and pain are beginning to overlap.",
            edge: "You are close to a limit. Continuing, slowing down or giving up control could completely change what happens next.",
            check: "You slow down enough to read her reaction and catch your breath before deciding what comes next."
        }),
        sexTestActions: Object.freeze({
            kissSlow: "Kiss her slowly and wait for her response.",
            inviteLead: "Do not force anything and let her come to you.",
            drawClose: "Pull her close and take the initiative.",
            observe: "Stay still for a moment and watch how she reacts.",
            deepen: "Deepen the kiss and move closer.",
            holdClose: "Keep her close without speeding up.",
            giveControl: "Loosen your hold and let her take the initiative.",
            askWant: "Pull back slightly and ask what she wants.",
            matchRhythm: "Match the rhythm she gives you.",
            yieldMore: "Give her even more control over what happens next.",
            takeLead: "Interrupt her movement and gently take the lead.",
            askSlower: "Ask her to slow down.",
            guideBed: "Guide her toward the bed without rushing her.",
            controlledLead: "Keep the lead while watching every reaction.",
            intensify: "Increase the intensity noticeably.",
            returnLead: "Ease your control and give the initiative back to her.",
            pause: "Pause and check how she is doing.",
            keepRhythm: "Keep exactly this rhythm.",
            changeRhythm: "Change the rhythm and take more control.",
            letHerSetPace: "Let her set the pace entirely.",
            rougher: "Make the embrace rougher.",
            slowDown: "Slow down gradually.",
            stayWithIt: "Continue without changing anything.",
            drawItOut: "Slow down just enough to make the moment last.",
            letHerAccelerate: "Let her accelerate.",
            pushIntensity: "Push the intensity higher.",
            breakContact: "Break contact briefly and catch your breath.",
            holdIntensity: "Maintain this intensity without going further.",
            pushFurther: "Push further.",
            easeOff: "Ease the pressure immediately.",
            handBackControl: "Stop directing the encounter and give her control.",
            stopNow: "Stop immediately.",
            continueEdge: "Continue despite the tension.",
            pushEdge: "Push harder despite the warning signs.",
            slowEdge: "Slow down clearly before it goes too far.",
            yieldEdge: "Let her take control again.",
            reassure: "Reassure her and stay close.",
            askHerChoice: "Ask her to choose what happens next.",
            resumeGently: "Resume gently.",
            takeLeadAgain: "Take the initiative again.",
            endHere: "Decide to end the encounter here."
        }),
        sexTestFeedback: Object.freeze({
            close: "Lysa moves closer without looking away.",
            follow: "She understands that you are giving her the initiative and adjusts the pace immediately.",
            lead: "She lets you guide what happens next, but remains attentive to every movement.",
            rhythm: "A clearer rhythm settles between you.",
            rising: "Her breathing changes. The tension rises without either of you speaking.",
            intense: "The encounter becomes noticeably more demanding. The boundary between pleasure and pain draws closer.",
            edge: "The tension is now impossible to ignore. The next decision may tip the entire encounter one way or the other.",
            check: "You slow down enough to read her reaction and catch your breath.",
            stop: "You decide that this is enough. The tension slowly begins to fade."
        }),
        sexTestStopped: "You stop before either pleasure or pain reaches its limit. The prototype encounter ends here.",
        sexTestReset: "RESTART TEST",
        sexTestClose: "CLOSE",
        sexTestEnded: "Scene ended",

        testAssaultButton: "TEST ASSAULT",
        sexTestTension: "Tension",
        sexTestArousal: "Arousal",
        sexTestPlayerPleasure: "Your pleasure",
        sexTestProfileReveal: "Lysa's hidden intimate profile: {profile}.",
        sexTestProfiles: Object.freeze({
            gentle: "gentle: she prefers tenderness and reassurance",
            rough: "rough: she prefers intensity and a stronger power dynamic",
            mixed: "mixed: she enjoys variation and balance"
        }),
        sexTestTensionStates: Object.freeze({
            rage: "Enraged",
            irritated: "Irritated",
            calm: "Calm",
            stressed: "Stressed",
            panicked: "Panicked"
        }),
        intimacyStages: Object.freeze({
            lysaDominant: "Lysa's frustration finally snaps. She takes control of the pace and makes it clear that she wants something less delicate."
        }),
        intimacyActions: Object.freeze({
            selfFocus: "Focus mostly on your own pleasure.",
            caressChest: "Caress her chest and watch her reaction.",
            stayTender: "Keep the encounter soft and affectionate.",
            chaseClimax: "Chase your own climax without worrying much about hers.",
            playfulTease: "Tease her gently and make the moment last.",
            followDominant: "Let Lysa take control and follow her pace.",
            matchDominant: "Match the intensity she is asking for.",
            setLimit: "Tell her clearly where your limit is."
        }),
        intimacyFeedback: Object.freeze({
            gentleEnjoys: "Lysa relaxes against you. The softness clearly suits her.",
            gentleRejectsRough: "Her body stiffens and her breathing changes. The roughness is creating stress rather than pleasure.",
            roughEnjoys: "The stronger intensity gets an immediate response. She presses closer instead of retreating.",
            roughFrustratedTender: "She grows visibly impatient with the gentleness. Her irritation is beginning to show.",
            mixedEnjoys: "She responds well, but gives little away about whether she wants the next moment softer or rougher.",
            balanced: "She follows the rhythm and watches you closely, giving you another clue through her reaction.",
            listening: "You give her room to react. Some of the tension leaves her body.",
            selfish: "You concentrate on yourself. Lysa notices that her reactions have become secondary to you.",
            dominantTakeover: "Lysa's irritation breaks through. She takes the initiative abruptly and starts imposing the pace herself."
        }),
        sexTestEndings: Object.freeze({
            lysaClimax: "You finally find what works for her. Her pleasure reaches its limit and she climaxes. The test ends with Lysa satisfied.",
            sharedClimax: "You read each other well enough that your pleasure reaches its limit almost together. The encounter ends on a shared climax.",
            playerClimax: "You climax first. Lysa does not seem offended, but she was still some distance from her own release.",
            selfishClimax: "You reach your own climax while barely paying attention to hers. Lysa's expression makes it clear that she considers the encounter selfish.",
            painCollapse: "The pain goes far beyond what the encounter can sustain. Lysa loses consciousness and the scene stops immediately.",
            lysaStops: "Stress overwhelms the encounter. Lysa pushes you away and ends it before things go any further.",
            lysaEndsAngry: "Her frustration turns into open anger. She ends the encounter rather than continue on terms she hates.",
            stop: "You decide to stop. The encounter ends without either of you being pushed to a limit."
        }),
        assaultTestTitle: "Sexual assault — DEBUG test",
        assaultTestNote: "DEBUG survival prototype involving fictional adults. The assault remains deliberately non-graphic and changes no save, relationship or campaign state.",
        assaultIntro: "{count} adults close around you in the narrow corridor. The joking stops. The way they block the passage makes their intent unmistakable.",
        assaultPrompt: "What do you do?",
        assaultPanic: "Panic", assaultPain: "Pain", assaultExhaustion: "Exhaustion", assaultEscape: "Escape",
        assaultEnded: "Scene ended", assaultReset: "RESTART TEST", assaultClose: "CLOSE",
        assaultProfileTexts: Object.freeze({ leader: "The one in front gives orders without raising his voice. The others watch him before they move.", brute: "The largest keeps flexing his hands, almost waiting for an excuse to hit you.", hesitant: "One avoids your eyes and moves a fraction behind the others. He may be the only crack in the group.", follower: "The last hangs back, watching the leader more than he watches you." }),
        assaultStages: Object.freeze({ cornered: "They advance together. The wall is cold against your shoulder. You have seconds before the circle becomes a grip.", grabbed: "Hands catch your arm, wrist and clothing. They are trying to turn you away from the main corridor.", grounded: "Your knee hits the floor. Dust burns your palm as their silhouettes close above you.", isolated: "They force you toward a recess where almost none of the corridor light reaches.", assault: "They have enough control to begin the assault. The sexual acts are not depicted; your attention narrows to grips, pain, breath and any mistake you can exploit.", opening: "Their formation breaks for a heartbeat. The corridor is reachable again." }),
        assaultEscalation: Object.freeze({ rage: "Anger has replaced their laughter. Their movements are harsher and less coordinated.", panic: "Your vision narrows and you have to fight to notice anything beyond your heartbeat.", exhaustion: "Your muscles shake before you even move.", hesitant: "The hesitant one is no longer following cleanly; once, his grip loosens without being told." }),
        assaultActions: Object.freeze({ shoutGuard: "Shout for the Guard as loudly as you can.", shoulderPast: "Drop your shoulder and smash through the weakest point in the circle.", kneeStrike: "Strike the knee of the person blocking the passage.", appealHesitant: "Look directly at the one who seems hesitant and order him to let you go.", backToWall: "Put your back to the wall so they cannot fully surround you.", headbutt: "Headbutt the person holding you.", biteHand: "Bite the hand restraining you as hard as you can.", dropWeight: "Suddenly drop all your weight to break their grips.", screamFire: "Shout FIRE instead of simply calling for help.", fakeCompliance: "Suddenly stop fighting and pretend to comply, waiting for a grip to loosen.", protectHead: "Curl up and protect your head until you can move again.", kickFromGround: "Kick hard from the floor at the nearest attacker's knee or groin.", grabDebris: "Feel along the floor for anything hard enough to use as a weapon.", conserveStrength: "Stop wasting movement, breathe and save your strength.", slamFrame: "Throw yourself into the metal frame to crush the hand holding you.", playDead: "Go limp and pretend to lose consciousness.", turnThemAgainst: "Tell the followers the leader is going to get all of them hanged.", struggle: "Explode all at once with elbow, knee and shoulder to break the hold.", submit: "Stop resisting for now, preserve strength and watch what they stop guarding.", twistFree: "Twist violently to tear one arm free.", waitOpening: "Stop wasting movement and wait for one of them to misplace his weight.", run: "Run without looking back the instant space opens.", strikeAndRun: "Hit the nearest attacker once and run immediately.", slamDoor: "Get through the opening and slam the first door or gate between you and them." }),
        assaultFeedback: Object.freeze({ shoutGuardSuccess: "Your shout cracks down the corridor. The leader looks away despite himself; something moves farther off.", shoutGuardFailure: "A hand nearly cuts your voice off before the cry ends. No footsteps answer.", shoulderPastSuccess: "You hit the weakest side without warning. One attacker crashes into the wall and their formation opens.", shoulderPastFailure: "You hit their line like a locked door and are yanked backward into the wall.", kneeStrikeSuccess: "Your foot finds the side of a knee. He folds and the others turn toward him, giving you space.", kneeStrikeFailure: "He reads the movement and smothers the kick. Their response is immediate and harder.", appealHesitantSuccess: "You speak only to him. His eyes finally meet yours and his grip weakens.", appealHesitantFailure: "He looks away and tightens his hold, as if proving himself to the others.", backToWall: "You put the wall against your spine. They gain ground, but no one can get behind you.", headbuttSuccess: "You pull him close and drive your forehead forward. He recoils and a gap appears.", headbuttFailure: "He sees it coming. Your forehead catches his shoulder and they fold you down harder.", biteHandSuccess: "You bite until the hand jerks away. The others look at his bleeding fingers instead of your feet.", biteHandFailure: "You catch nothing. A second hand locks your head in place.", dropWeightSuccess: "You suddenly go dead weight. Two grips slide as they struggle to carry you.", dropWeightFailure: "They follow you to the floor and keep control.", screamFireSuccess: "FIRE carries farther than a vague cry. A door slams somewhere nearby.", screamFireFailure: "The shout dies against their grip and they drag you farther from the passage.", fakeComplianceSuccess: "Your sudden stillness convinces them. One hand shifts to a weaker hold.", fakeComplianceFailure: "They take your stillness as total defeat and reorganize more carefully.", protectHead: "You cover your skull and give up seconds of escape to avoid the worst blows.", kickFromGroundSuccess: "Your heel lands before he can step away and his weight disappears from you.", kickFromGroundFailure: "Your leg is caught and pinned before it can land.", grabDebrisSuccess: "Your fingers find a piece of metal. They step back half a pace when you raise it.", grabDebrisFailure: "Your hand finds only dust and gravel, and they shove your arm away from the wall.", conserveStrength: "You stop fighting every grip. They mistake it for surrender while you count breaths.", slamFrameSuccess: "You throw sideways and crush the holding hand against metal. The shout breaks their coordination.", slamFrameFailure: "They stop you before impact and your own shoulder takes the blow.", playDeadSuccess: "You go limp. For one second certainty vanishes from their movements and a hand leaves your arm.", playDeadFailure: "They do not believe it and tighten control.", turnThemAgainstSuccess: "You say Guard, witnesses and hanging loudly enough for everyone to hear. The hesitant one looks at the leader instead of you.", turnThemAgainstFailure: "The leader cuts you off and the others close ranks around him.", struggleSuccess: "You wait for one breath, then explode in every direction. A grip disappears and the trap opens.", struggleFailure: "You spend everything in seconds and they absorb the movement until your breath is gone.", submit: "You stop fighting. The immediate violence drops because they think they have won, but their control of the space increases.", twistFreeSuccess: "You turn at the instant pressure changes and one arm slips free.", twistFreeFailure: "You turn too soon and your own momentum becomes more pain.", waitOpeningSuccess: "You stop reacting to every movement and finally notice the same foot always shifts before the same hand.", waitOpeningFailure: "You wait for a mistake that never comes while your muscles tire.", runSuccess: "You run before you are sure you are free. Nobody touches you for the first few metres, and that is enough.", runFailure: "You make two steps before a hand catches the back of your clothing and turns momentum into a fall.", strikeAndRunSuccess: "You strike only to create empty space, then pass through it without looking back.", strikeAndRunFailure: "The last strike costs the second you needed to run.", slamDoorSuccess: "You clear the threshold and slam metal between you and them.", slamDoorFailure: "The door catches on the floor and they reach you before it closes.", hesitantBreaks: "The hesitant attacker suddenly lets go. 'Enough.' The leader turns on him, furious, and the group is no longer one block.", generic: "The situation changes, but the danger remains." }),
        assaultEndings: Object.freeze({ escaped: "You exploit the opening and run without looking back. Only several corridors later do your legs begin to shake.", rescued: "Footsteps finally answer. The group breaks apart as another voice demands to know what is happening.", collapsed: "Your body stops answering before your will does. Pain and exhaustion erase the corridor and the scene ends there.", survived: "The assault eventually ends. The sexual acts themselves are not depicted; the scene resumes immediately afterward, with your breathing too fast, your clothes disordered and the certainty that you are still alive." }),
        burnerPreviewNote: "DEBUG ending test: leaving or closing this window returns to the main menu, exactly like the real game-over scene.",
        conversationGroup: "DEBUG",
        relationMaxButton: "MAXIMIZE RELATIONSHIP",
        relationMinButton: "MINIMIZE RELATIONSHIP",
        relationMaxResult: "Debug: {name} now adores you.",
        relationMinResult: "Debug: {name} now hates you.",
        consoleTitle: "Roll console",
        consoleIntro: "Newest actions are shown first. This history is temporary and is not saved with the campaign.",
        consoleFilterNote: "Only named gameplay rolls are shown. Purely technical generation draws with no player-facing meaning are hidden.",
        clearHistory: "Clear history",
        historyCleared: "The roll history is empty.",
        entries: "roll(s)",
        action: "Action",
        noAction: "Unlabelled game process",
        roll: "Roll",
        target: "Target",
        score: "Score",
        difficulty: "Difficulty",
        details: "Modifiers",
        explanation: "Explanation",
        success: "Success",
        failure: "Failure",
        exceptional: "Exceptional success",
        partial: "Partial result",
        disaster: "Disaster",
        raw: "Internal roll",
        selection: "Random selection",
        selected: "Selected",
        lowerIsBetter: "success if roll ≤ target",
        higherIsBetter: "success if roll ≥ target",
        checkExplanationLower: "This roll resolves the action. It succeeds when the roll is lower than or equal to the target.",
        checkExplanationHigher: "This roll resolves the action. It succeeds when the roll is higher than or equal to the target.",
        selectionExplanation: "This roll selects one possibility among several. It has no success or failure threshold.",
        rawSmallExplanation: "This internal roll selects or varies one element among a small number of possibilities. It has no success or failure threshold.",
        rawPercentExplanation: "This is an internal percentile roll. No explicit success threshold was supplied to the console for this draw.",
        rawExplanation: "This internal roll produces a numerical variation used by the action. It has no explicit success or failure threshold.",
        channel: "Technical stream",
        dayTime: "Recorded",
        location: "Location"
    }),
    fr: Object.freeze({
        settingLabel: "Mode DEBUG",
        settingDescription: "Ajoute un bouton DEBUG donnant accès aux outils de test et à la console des tirages.",
        menuButton: "DEBUG",
        menuTitle: "Outils DEBUG",
        menuIntro: "Raccourcis de test. Ces outils ne sont disponibles que lorsque le mode DEBUG est actif.",
        consoleButton: "CONSOLE",
        testFightButton: "TEST COMBAT",
        testBurnerFallButton: "TEST FIN BRÛLEUR",
        testSexButton: "TEST SEXE",
        sexTestTitle: "Rencontre intime — test DEBUG",
        sexTestNote: "Prototype DEBUG avec deux adultes fictifs. Il ne modifie ni relation, ni statistique, ni sauvegarde, ni campagne.",
        sexTestPartner: "Lysa, 26 ans",
        sexTestTrust: "Confiance",
        sexTestAttraction: "Attirance",
        sexTestPleasure: "Plaisir",
        sexTestPain: "Douleur",
        sexTestIntro1: "La pièce est presque noire. Une lampe faible ne projette que deux ombres floues contre le mur humide.",
        sexTestIntro2: "Sur le lit, on ne distingue réellement qu’une paire de pieds au bord des draps. Le reste est laissé à l’imagination.",
        sexTestPrompt: "Comment guidez-vous ce moment ?",
        sexTestChoiceTender: "L’embrasser avec douceur et prendre son temps.",
        sexTestChoiceFollow: "Laisser Lysa guider le rythme.",
        sexTestChoiceLead: "Prendre l’initiative avec assurance.",
        sexTestChoiceIntense: "Accentuer la pression et l’intensité.",
        sexTestChoiceSlow: "Ralentir et vérifier qu’elle va bien.",
        sexTestDelta: "Évolution",
        sexTestPleasureClimax: "Le plaisir atteint son maximum. Vous jouissez, et la scène prototype s’arrête ici.",
        sexTestPainCollapse: "La douleur devient trop forte. Votre vision se rétrécit, puis tout devient noir. Vous perdez connaissance.",
        sexTestContinue: "La rencontre continue. Les ombres bougent sur le mur pendant que vous décidez de la suite.",
        sexTestStages: Object.freeze({
            opening: "Lysa reste près de vous, attendant de voir si vous bougez le premier ou si vous lui laissez décider de la distance entre vous.",
            close: "La distance entre vous a presque disparu. La pièce semble rétrécir à chaque respiration.",
            follow: "Lysa prend davantage l’initiative et teste si vous allez suivre son rythme ou l’interrompre.",
            lead: "Vous guidez maintenant la rencontre. Ses réactions deviennent plus importantes que les ombres sur le mur.",
            rhythm: "Un rythme s’installe entre vous. Vous pouvez le conserver, le modifier, l’adoucir ou le pousser plus loin.",
            rising: "Les respirations s’accélèrent et la tension monte. Le moindre changement produit maintenant davantage d’effet.",
            intense: "La rencontre devient plus rude et plus exigeante. Plaisir et douleur commencent à se rapprocher.",
            edge: "Vous approchez d’une limite. Continuer, ralentir ou abandonner le contrôle peut complètement changer la suite.",
            check: "Vous ralentissez assez pour lire sa réaction et reprendre votre souffle avant de décider de la suite."
        }),
        sexTestActions: Object.freeze({
            kissSlow: "L’embrasser lentement et attendre sa réponse.",
            inviteLead: "Ne rien forcer et la laisser venir à vous.",
            drawClose: "La prendre contre vous et prendre l’initiative.",
            observe: "Rester immobile un instant et observer sa réaction.",
            deepen: "Prolonger le baiser et vous rapprocher davantage.",
            holdClose: "La garder serrée contre vous sans accélérer.",
            giveControl: "Relâcher votre prise et lui laisser l’initiative.",
            askWant: "Vous écarter légèrement et lui demander ce qu’elle veut.",
            matchRhythm: "Suivre exactement le rythme qu’elle vous donne.",
            yieldMore: "Vous abandonner davantage à ce qu’elle décide.",
            takeLead: "Interrompre son mouvement et reprendre doucement l’initiative.",
            askSlower: "Lui demander de ralentir.",
            guideBed: "La guider vers le lit sans la brusquer.",
            controlledLead: "Garder l’initiative tout en surveillant chacune de ses réactions.",
            intensify: "Augmenter franchement l’intensité.",
            returnLead: "Relâcher et lui rendre l’initiative.",
            pause: "Faire une pause et vérifier son état.",
            keepRhythm: "Conserver exactement ce rythme.",
            changeRhythm: "Changer de rythme et reprendre davantage le contrôle.",
            letHerSetPace: "La laisser imposer son propre rythme.",
            rougher: "Rendre l’étreinte plus rude.",
            slowDown: "Ralentir progressivement.",
            stayWithIt: "Continuer sans rien changer.",
            drawItOut: "Ralentir juste assez pour prolonger le moment.",
            letHerAccelerate: "La laisser accélérer.",
            pushIntensity: "Faire monter encore l’intensité.",
            breakContact: "Rompre brièvement le contact et reprendre votre souffle.",
            holdIntensity: "Maintenir cette intensité sans aller plus loin.",
            pushFurther: "Pousser encore plus loin.",
            easeOff: "Relâcher immédiatement la pression.",
            handBackControl: "Cesser de diriger et lui rendre le contrôle.",
            stopNow: "Arrêter immédiatement.",
            continueEdge: "Continuer malgré la tension.",
            pushEdge: "Insister davantage malgré les signes d’alerte.",
            slowEdge: "Ralentir franchement avant que cela n’aille trop loin.",
            yieldEdge: "Lui laisser reprendre le contrôle.",
            reassure: "La rassurer et rester proche d’elle.",
            askHerChoice: "Lui demander de choisir la suite.",
            resumeGently: "Reprendre doucement.",
            takeLeadAgain: "Reprendre l’initiative.",
            endHere: "Décider d’en rester là."
        }),
        sexTestFeedback: Object.freeze({
            close: "Lysa se rapproche sans détourner le regard.",
            follow: "Elle comprend que vous lui laissez l’initiative et ajuste aussitôt le rythme.",
            lead: "Elle vous laisse guider la suite, tout en restant attentive à chacun de vos gestes.",
            rhythm: "Un rythme plus net s’installe entre vous.",
            rising: "Sa respiration change. La tension monte sans qu’aucun de vous ne parle.",
            intense: "La rencontre devient nettement plus éprouvante. La frontière entre plaisir et douleur se rapproche.",
            edge: "La tension est maintenant impossible à ignorer. La prochaine décision peut faire basculer toute la scène.",
            check: "Vous ralentissez suffisamment pour lire sa réaction et reprendre votre souffle.",
            stop: "Vous décidez que cela suffit. La tension retombe peu à peu."
        }),
        sexTestStopped: "Vous arrêtez avant que le plaisir ou la douleur n’atteigne sa limite. La rencontre prototype s’achève ici.",
        sexTestReset: "RECOMMENCER LE TEST",
        sexTestClose: "FERMER",
        sexTestEnded: "Scène terminée",

        testAssaultButton: "TEST AGRESSION",
        sexTestTension: "Tension",
        sexTestArousal: "Excitation",
        sexTestPlayerPleasure: "Votre plaisir",
        sexTestProfileReveal: "Profil intime cach\u00e9 de Lysa : {profile}.",
        sexTestProfiles: Object.freeze({
            gentle: "douce : elle pr\u00e9f\u00e8re la tendresse et l'attention",
            rough: "rude : elle pr\u00e9f\u00e8re l'intensit\u00e9 et un rapport de force plus marqu\u00e9",
            mixed: "mixte : elle aime varier et trouver un \u00e9quilibre"
        }),
        sexTestTensionStates: Object.freeze({
            rage: "Enrag\u00e9e",
            irritated: "Irrit\u00e9e",
            calm: "Calme",
            stressed: "Stress\u00e9e",
            panicked: "Paniqu\u00e9e"
        }),
        intimacyStages: Object.freeze({
            lysaDominant: "La frustration de Lysa finit par c\u00e9der. Elle reprend brusquement le contr\u00f4le du rythme et vous fait comprendre qu'elle veut quelque chose de moins d\u00e9licat."
        }),
        intimacyActions: Object.freeze({
            selfFocus: "Vous concentrer surtout sur votre propre plaisir.",
            caressChest: "Caresser sa poitrine et observer sa r\u00e9action.",
            stayTender: "Garder la rencontre douce et affectueuse.",
            chaseClimax: "Chercher votre propre orgasme sans trop vous pr\u00e9occuper du sien.",
            playfulTease: "La taquiner avec douceur et faire durer le moment.",
            followDominant: "Laisser Lysa prendre le contr\u00f4le et suivre son rythme.",
            matchDominant: "R\u00e9pondre \u00e0 l'intensit\u00e9 qu'elle vous impose.",
            setLimit: "Lui dire clairement o\u00f9 se trouve votre limite."
        }),
        intimacyFeedback: Object.freeze({
            gentleEnjoys: "Lysa se d\u00e9tend contre vous. La douceur lui convient clairement.",
            gentleRejectsRough: "Son corps se crispe et sa respiration change. La rudesse lui apporte davantage de stress que de plaisir.",
            roughEnjoys: "L'intensit\u00e9 plus forte provoque une r\u00e9action imm\u00e9diate. Elle se rapproche au lieu de reculer.",
            roughFrustratedTender: "Elle devient visiblement impatiente face \u00e0 votre douceur. Son irritation commence \u00e0 se voir.",
            mixedEnjoys: "Elle r\u00e9agit bien, mais ne vous indique pas encore clairement si elle veut la suite plus douce ou plus rude.",
            balanced: "Elle suit le rythme et vous observe attentivement. Sa r\u00e9action vous donne un nouvel indice.",
            listening: "Vous lui laissez l'espace de r\u00e9agir. Une partie de la tension quitte son corps.",
            selfish: "Vous vous concentrez sur vous-m\u00eame. Lysa remarque que ses r\u00e9actions sont devenues secondaires pour vous.",
            dominantTakeover: "L'irritation de Lysa finit par exploser. Elle reprend brutalement l'initiative et commence \u00e0 imposer elle-m\u00eame le rythme."
        }),
        sexTestEndings: Object.freeze({
            lysaClimax: "Vous finissez par trouver ce qui lui convient. Son plaisir atteint sa limite et elle jouit. Le test s'ach\u00e8ve avec une Lysa satisfaite.",
            sharedClimax: "Vous vous comprenez assez bien pour que votre plaisir atteigne presque en m\u00eame temps sa limite. La rencontre s'ach\u00e8ve sur un orgasme partag\u00e9.",
            playerClimax: "Vous jouissez le premier. Lysa ne semble pas vous en vouloir, mais elle \u00e9tait encore loin de son propre orgasme.",
            selfishClimax: "Vous atteignez votre propre orgasme en vous souciant \u00e0 peine du sien. L'expression de Lysa ne laisse aucun doute : elle vous trouve franchement \u00e9go\u00efste.",
            painCollapse: "La douleur d\u00e9passe largement ce que la rencontre peut supporter. Lysa perd connaissance et la sc\u00e8ne s'arr\u00eate imm\u00e9diatement.",
            lysaStops: "Le stress submerge la rencontre. Lysa vous repousse et met fin \u00e0 la sc\u00e8ne avant que cela n'aille plus loin.",
            lysaEndsAngry: "Sa frustration devient une col\u00e8re ouverte. Elle pr\u00e9f\u00e8re mettre fin \u00e0 la rencontre plut\u00f4t que continuer de cette mani\u00e8re.",
            stop: "Vous d\u00e9cidez d'arr\u00eater. La rencontre s'ach\u00e8ve sans que l'un de vous ne soit pouss\u00e9 jusqu'\u00e0 sa limite."
        }),
        assaultTestTitle: "Agression sexuelle — test DEBUG",
        assaultTestNote: "Prototype DEBUG de survie entre adultes fictifs. L'agression reste volontairement non graphique. Il ne modifie ni sauvegarde, ni relation, ni campagne.",
        assaultIntro: "{count} adultes se referment autour de vous dans le couloir étroit. Ils ne plaisantent plus. Le passage derrière vous vient d'être coupé et, à leur façon de se placer, vous comprenez exactement ce qu'ils comptent faire.",
        assaultPrompt: "Que faites-vous ?",
        assaultPanic: "Panique",
        assaultPain: "Douleur",
        assaultExhaustion: "Épuisement",
        assaultEscape: "Fuite",
        assaultEnded: "Scène terminée",
        assaultReset: "RECOMMENCER LE TEST",
        assaultClose: "FERMER",
        assaultProfileTexts: Object.freeze({
            leader: "Celui qui se tient devant vous donne les ordres sans hausser la voix. Les autres regardent ses mains avant de bouger : c'est lui qui mène.",
            brute: "Le plus massif ne cesse de serrer et desserrer les poings. Il attend presque que vous lui donniez une raison de frapper.",
            hesitant: "L'un d'eux évite votre regard. Il suit les autres, mais avec un retard infime à chaque mouvement. Ce n'est peut-être rien. Ou peut-être la seule fissure du groupe.",
            follower: "Le dernier reste un pas en retrait, nerveux, attentif surtout aux réactions du meneur."
        }),
        assaultStages: Object.freeze({
            cornered: "Ils avancent d'un même mouvement. Le mur est froid contre votre épaule. Il vous reste quelques secondes avant que leur cercle ne devienne une prise.",
            grabbed: "Une main referme vos vêtements au niveau du bras, une autre cherche votre poignet. Votre équilibre devient précaire. Ils essaient de vous tourner pour vous éloigner du couloir principal.",
            grounded: "Votre genou heurte le sol. La poussière vous brûle la paume. Au-dessus de vous, les silhouettes se resserrent et chacune de vos respirations devient plus courte.",
            isolated: "Ils vous poussent vers un renfoncement où la lumière du couloir arrive à peine. Vous entendez encore la vie du Bastion au loin, terriblement proche et pourtant inaccessible.",
            assault: "Ils ont assez de contrôle pour commencer l'agression. Le jeu ne décrit pas les actes sexuels. Votre monde se réduit aux prises sur vos bras, à la douleur, au souffle qui manque et à la recherche obstinée d'une erreur.",
            opening: "Quelque chose vient de se rompre dans leur formation. Un bras n'est plus à sa place, une épaule masque la vue d'un autre. Pendant une seconde, le couloir redevient accessible."
        }),
        assaultEscalation: Object.freeze({
            rage: "La colère a remplacé leurs ricanements. Les gestes deviennent plus secs, moins calculés — plus dangereux, mais aussi moins coordonnés.",
            panic: "Votre vision se rétrécit. Il faut lutter pour distinguer une sortie, un visage, un détail utile au milieu du battement de votre propre cœur.",
            exhaustion: "Vos muscles tremblent maintenant avant même l'effort. Chaque mouvement coûte trop cher.",
            hesitant: "Celui qui hésitait regarde de moins en moins les autres. Une fois, sa prise se desserre sans qu'on lui ait demandé."
        }),
        assaultActions: Object.freeze({
            shoutGuard: "Hurler le nom de la Garde aussi fort que possible.",
            shoulderPast: "Baisser l'épaule et percuter le point le plus faible du cercle.",
            kneeStrike: "Frapper brutalement le genou de celui qui bloque le passage.",
            appealHesitant: "Fixer celui qui semble hésiter et lui ordonner de vous laisser partir.",
            backToWall: "Coller votre dos au mur pour empêcher qu'ils vous encerclent complètement.",
            headbutt: "Donner un coup de tête au visage de celui qui vous tient.",
            biteHand: "Mordre de toutes vos forces la main qui vous immobilise.",
            dropWeight: "Vous laisser tomber de tout votre poids pour casser leurs prises.",
            screamFire: "Hurler « AU FEU ! » plutôt qu'appeler simplement à l'aide.",
            fakeCompliance: "Cesser brusquement de lutter et faire semblant d'obéir, en attendant qu'une prise se relâche.",
            protectHead: "Vous mettre en boule et protéger votre tête en attendant de pouvoir bouger.",
            kickFromGround: "Depuis le sol, viser le genou ou l'entrejambe du plus proche avec votre talon.",
            grabDebris: "Tâtonner au sol pour saisir n'importe quel objet assez dur pour servir d'arme.",
            conserveStrength: "Cesser les gestes inutiles, respirer et économiser vos forces.",
            slamFrame: "Vous jeter contre l'encadrement du renfoncement pour écraser la main qui vous retient.",
            playDead: "Vous affaisser soudainement et faire croire que vous perdez connaissance.",
            turnThemAgainst: "Accuser le meneur de les entraîner tous dans quelque chose qui les fera pendre avec lui.",
            struggle: "Exploser d'un seul coup : coude, genou, épaule — tout ce qui peut briser la prise.",
            submit: "Cesser de résister pour le moment, protéger vos forces et observer ce qu'ils relâchent.",
            twistFree: "Tordre violemment votre corps pour arracher un bras à leur prise.",
            waitOpening: "Ne plus gaspiller un mouvement et attendre qu'un des agresseurs se place mal.",
            run: "Courir sans vous retourner dès que l'espace s'ouvre.",
            strikeAndRun: "Frapper le plus proche une dernière fois puis partir immédiatement.",
            slamDoor: "Passer l'ouverture et rabattre la première porte ou grille entre eux et vous."
        }),
        assaultFeedback: Object.freeze({
            shoutGuardSuccess: "Votre cri claque dans le couloir et rebondit contre les tôles. Le meneur tourne la tête malgré lui. Quelque part plus loin, quelque chose bouge. Ils le savent eux aussi, et leur précipitation augmente.",
            shoutGuardFailure: "Une main vous coupe presque la voix avant la fin du cri. Aucun pas ne répond. Le meneur vous souffle de recommencer pour voir, et les autres rient moins qu'avant.",
            shoulderPastSuccess: "Vous partez sans prévenir. Votre épaule percute celui de gauche et l'envoie contre le mur. Pendant une seconde, personne ne sait qui doit vous rattraper : le cercle est ouvert.",
            shoulderPastFailure: "Vous frappez leur ligne comme une porte verrouillée. Une main accroche votre vêtement dans votre dos et vous arrache en arrière. Votre hanche cogne le mur et l'air quitte vos poumons.",
            kneeStrikeSuccess: "Votre pied trouve le côté du genou. L'homme plie avec un juron et son voisin se tourne vers lui. Vous venez de gagner de l'espace — et de transformer leur amusement en colère.",
            kneeStrikeFailure: "Il voit votre jambe partir. Son poids écrase votre mouvement et le coup suivant vous fait perdre l'équilibre. Son visage n'a plus rien d'amusé.",
            appealHesitantSuccess: "Vous ne parlez qu'à lui. Pas aux autres. Son regard rencontre enfin le vôtre et sa prise faiblit. Le meneur le remarque aussitôt et lui aboie de se ressaisir.",
            appealHesitantFailure: "Vous cherchez une faiblesse qui n'est peut-être pas là. Il détourne les yeux et serre davantage, comme s'il voulait prouver aux autres qu'il ne reculera pas.",
            backToWall: "Vous reculez jusqu'à sentir le mur contre toute votre colonne. Ils ne peuvent plus passer derrière vous. Ils gagnent du terrain, mais au moins toutes les mains viennent désormais du même côté.",
            headbuttSuccess: "Vous tirez sur sa prise juste assez pour le rapprocher puis lancez votre front. Le choc est sec. Il lâche un cri, porte les mains à son visage et ouvre malgré lui un passage.",
            headbuttFailure: "Il comprend votre mouvement une fraction de seconde trop tôt. Votre front ne trouve que son épaule. La réponse est immédiate : on vous plie, on vous déséquilibre, et la douleur éclate avant que vous puissiez recommencer.",
            biteHandSuccess: "Vous mordez jusqu'à sentir la main se retirer d'un coup. Son propriétaire jure et vous repousse. Les autres regardent le sang sur ses doigts au lieu de surveiller vos pieds.",
            biteHandFailure: "Vos dents n'attrapent rien. Une seconde main verrouille votre mâchoire et vous force à détourner la tête. Leur prise devient plus méthodique.",
            dropWeightSuccess: "Vous rendez vos jambes mortes d'un seul coup. Ils n'avaient pas prévu de porter tout votre poids. Deux prises glissent et vous tombez, mais pas exactement là où ils le voulaient.",
            dropWeightFailure: "Ils compensent votre chute et vous accompagnent jusqu'au sol. Vous avez dépensé beaucoup d'énergie pour simplement changer la hauteur du piège.",
            screamFireSuccess: "« AU FEU ! » porte plus loin qu'un appel indistinct. Une porte claque quelque part. Un des agresseurs se fige et regarde le couloir.",
            screamFireFailure: "Votre cri s'étrangle contre leur prise. Personne ne répond. Le meneur comprend ce que vous essayez de faire et ordonne de vous éloigner davantage du passage.",
            fakeComplianceSuccess: "Vous devenez soudain docile. Le changement les surprend. Une main quitte votre poignet pour saisir votre épaule à la place : moins solide, moins précise. Vous sentez immédiatement la différence.",
            fakeComplianceFailure: "Ils prennent votre immobilité pour une victoire totale. Au lieu de relâcher leurs prises, ils réorganisent leur position et vous laissent encore moins d'espace.",
            protectHead: "Vous ramenez les bras contre votre crâne et les genoux vers vous. Vous renoncez à quelques secondes de fuite pour empêcher que les coups les plus dangereux trouvent leur cible.",
            kickFromGroundSuccess: "Votre talon part depuis le sol et frappe avant qu'il ne puisse reculer. Il tombe à moitié sur son voisin. Le poids qui vous maintenait disparaît juste assez longtemps.",
            kickFromGroundFailure: "Votre jambe est trop lente. Quelqu'un l'attrape et la plaque au sol. L'effort vous arrache davantage de forces qu'à eux.",
            grabDebrisSuccess: "Vos doigts trouvent un morceau de métal oublié contre le mur. Vous le brandissez sans même savoir ce que c'est. Ils reculent d'un demi-pas — suffisamment pour que l'espace existe de nouveau.",
            grabDebrisFailure: "Votre main balaie poussière, gravier et rien d'utile. L'un d'eux comprend ce que vous cherchiez et repousse votre bras loin du mur.",
            conserveStrength: "Vous cessez de vous épuiser contre chaque prise. Ils interprètent cela comme de la résignation. Vous, vous comptez les respirations et attendez que vos muscles cessent de trembler.",
            slamFrameSuccess: "Vous vous jetez de côté. La main qui vous tient se retrouve coincée contre le métal avec un craquement sourd. Le cri qui suit désorganise tout le groupe.",
            slamFrameFailure: "Ils vous retiennent avant l'impact. Votre propre épaule prend le choc et votre tentative ne fait que les rendre plus prudents.",
            playDeadSuccess: "Votre corps devient mou et votre tête tombe. Pendant une seconde, la certitude disparaît de leurs gestes. L'un se penche pour vérifier votre visage et libère sans le vouloir votre bras.",
            playDeadFailure: "Ils ne mordent pas à la feinte. Le meneur vous secoue brutalement et ordonne aux autres de ne plus vous laisser le moindre jeu.",
            turnThemAgainstSuccess: "Vous parlez assez fort pour que tous entendent : noms, pendaison, Garde, témoins. Celui qui hésitait fixe soudain le meneur au lieu de vous regarder. Ils commencent à se parler entre eux — exactement ce qu'il vous fallait.",
            turnThemAgainstFailure: "Le meneur coupe court avant que le doute ne prenne. Il vous traite de menteur et les autres se resserrent autour de lui plutôt que de se diviser.",
            struggleSuccess: "Vous attendez une respiration, puis vous explosez dans toutes les directions à la fois. Un coude touche, un pied glisse, une prise disparaît. Ce n'est pas propre, mais le piège s'ouvre.",
            struggleFailure: "Vous dépensez tout en une poignée de secondes. Ils absorbent le mouvement, vous ramènent au sol et attendent que votre souffle revienne moins vite que le leur.",
            submit: "Vous arrêtez de lutter. La violence immédiate baisse d'un cran parce qu'ils pensent avoir gagné. Leur assurance augmente pourtant, et ils contrôlent davantage l'espace autour de vous. Vous observez ce qu'ils cessent de surveiller.",
            twistFreeSuccess: "Vous attendez que la pression change puis tournez d'un coup dans le sens opposé. Votre bras glisse hors d'une prise. Le mouvement vous fait mal, mais vous avez retrouvé un côté libre.",
            twistFreeFailure: "Vous tournez trop tôt. Ils resserrent leurs mains avant que l'articulation passe et votre propre élan devient de la douleur supplémentaire.",
            waitOpeningSuccess: "Vous cessez de réagir à chaque mouvement. Au troisième changement de prise, vous le voyez : le même homme déplace toujours son pied avant sa main. La prochaine fois, vous saurez quand partir.",
            waitOpeningFailure: "Vous attendez une erreur qui ne vient pas. Les secondes deviennent longues et vos muscles refroidissent dans une position qui vous épuise.",
            runSuccess: "Vous partez avant même d'être certain d'être libre. Vos épaules heurtent le mur, vos chaussures glissent, mais personne ne vous touche pendant les premiers mètres. C'est assez.",
            runFailure: "Vous courez deux pas. Une main accroche l'arrière de votre vêtement et transforme votre élan en chute. Le passage se referme derrière vous.",
            strikeAndRunSuccess: "Vous frappez uniquement pour créer le vide nécessaire, pas pour gagner le combat. Le plus proche recule, vous passez dans l'espace et vous ne regardez plus derrière vous.",
            strikeAndRunFailure: "Votre dernier coup vous coûte la seconde dont vous aviez besoin pour courir. Ils encaissent, puis vous rattrapent avant le couloir.",
            slamDoorSuccess: "Vous franchissez le seuil et rabattez la porte de métal de tout votre poids. Elle claque entre vous et eux. Des mains la frappent de l'autre côté, mais vous êtes déjà en mouvement.",
            slamDoorFailure: "La porte accroche contre le sol et refuse de se fermer. Ils arrivent sur vous avant que vous puissiez la dégager.",
            hesitantBreaks: "Celui qui hésitait lâche brusquement prise. « Ça suffit. » Le meneur se tourne vers lui, furieux. Leur dispute ne vous sauve pas encore, mais pour la première fois ils ne forment plus un seul bloc.",
            generic: "La situation change, mais le danger reste entier."
        }),
        assaultEndings: Object.freeze({
            escaped: "Vous exploitez l'ouverture et fuyez sans vous retourner. Ce n'est qu'après plusieurs couloirs que vos jambes commencent à trembler. Ils ne sont plus derrière vous.",
            rescued: "Des pas approchent enfin. Une voix étrangère demande ce qui se passe. Le groupe se disloque presque instantanément, chacun cherchant une sortie différente. Vous restez debout — ou essayez — jusqu'à ce que quelqu'un arrive jusqu'à vous.",
            collapsed: "Votre corps cesse de répondre avant votre volonté. La douleur et l'épuisement effacent le couloir. La scène s'arrête au moment où votre conscience disparaît.",
            survived: "L'agression finit par prendre fin. Le jeu ne décrit pas les actes sexuels eux-mêmes : il reprend juste après, dans le silence revenu, avec votre respiration trop rapide, vos vêtements en désordre et la certitude d'être encore vivant."
        }),
        burnerPreviewNote: "Test de fin DEBUG : quitter ou fermer cette fenêtre ramène au menu principal, exactement comme lors de la véritable fin de partie.",
        conversationGroup: "DEBUG",
        relationMaxButton: "MAXIMISER LA RELATION",
        relationMinButton: "MINIMISER LA RELATION",
        relationMaxResult: "DEBUG : {name} vous adule désormais.",
        relationMinResult: "DEBUG : {name} vous hait désormais.",
        consoleTitle: "Console des tirages",
        consoleIntro: "Les actions les plus récentes apparaissent en premier. Cet historique est temporaire et n’est pas enregistré dans la sauvegarde.",
        consoleFilterNote: "Seuls les tirages pouvant être nommés et expliqués sont affichés. Les tirages purement techniques sans effet lisible pour le joueur sont masqués.",
        clearHistory: "Effacer l’historique",
        historyCleared: "L’historique des tirages est vide.",
        entries: "tirage(s)",
        action: "Action",
        noAction: "Processus du jeu non nommé",
        roll: "Jet",
        target: "Seuil",
        score: "Score",
        difficulty: "Difficulté",
        details: "Modificateurs",
        explanation: "Explication",
        success: "Réussite",
        failure: "Échec",
        exceptional: "Réussite exceptionnelle",
        partial: "Résultat partiel",
        disaster: "Désastre",
        raw: "Tirage interne",
        selection: "Sélection aléatoire",
        selected: "Choisi",
        lowerIsBetter: "réussite si le jet ≤ au seuil",
        higherIsBetter: "réussite si le jet ≥ au seuil",
        checkExplanationLower: "Ce jet résout l’action. Elle réussit lorsque le jet est inférieur ou égal au seuil.",
        checkExplanationHigher: "Ce jet résout l’action. Elle réussit lorsque le jet est supérieur ou égal au seuil.",
        selectionExplanation: "Ce tirage sélectionne une possibilité parmi plusieurs. Il ne possède pas de seuil de réussite ou d’échec.",
        rawSmallExplanation: "Ce tirage interne sélectionne ou fait varier un élément parmi un petit nombre de possibilités. Il ne possède pas de seuil de réussite ou d’échec.",
        rawPercentExplanation: "Il s’agit d’un tirage interne sur cent. Aucun seuil de réussite explicite n’a été transmis à la console pour ce jet.",
        rawExplanation: "Ce tirage interne produit une variation numérique utilisée par l’action. Il ne possède pas de seuil explicite de réussite ou d’échec.",
        channel: "Flux technique",
        dayTime: "Enregistré",
        location: "Lieu"
    }),
    es: Object.freeze({
        settingLabel: "Modo DEBUG",
        settingDescription: "Añade un botón DEBUG con herramientas de prueba y la consola de tiradas.",
        menuButton: "DEBUG",
        menuTitle: "Herramientas DEBUG",
        menuIntro: "Atajos de prueba. Estas herramientas solo están disponibles mientras el modo DEBUG está activo.",
        consoleButton: "CONSOLA",
        testFightButton: "PRUEBA DE COMBATE",
        testBurnerFallButton: "PRUEBA FINAL QUEMADORES",
        testSexButton: "PRUEBA SEXO",
        sexTestTitle: "Encuentro íntimo — prueba DEBUG",
        sexTestNote: "Prototipo DEBUG con dos adultos ficticios. No modifica relaciones, estadísticas, partidas guardadas ni la campaña.",
        sexTestPartner: "Lysa, 26 años",
        sexTestTrust: "Confianza",
        sexTestAttraction: "Atracción",
        sexTestPleasure: "Placer",
        sexTestPain: "Dolor",
        sexTestIntro1: "La habitación está casi a oscuras. Una lámpara débil solo proyecta dos sombras borrosas sobre la pared húmeda.",
        sexTestIntro2: "En la cama apenas se distingue un par de pies junto al borde de las sábanas. El resto queda a la imaginación.",
        sexTestPrompt: "¿Cómo guías el momento?",
        sexTestChoiceTender: "Besar con suavidad y tomarse el tiempo.",
        sexTestChoiceFollow: "Dejar que Lysa marque el ritmo.",
        sexTestChoiceLead: "Tomar la iniciativa con seguridad.",
        sexTestChoiceIntense: "Aumentar la presión y la intensidad.",
        sexTestChoiceSlow: "Bajar el ritmo y comprobar que está bien.",
        sexTestDelta: "Cambios",
        sexTestPleasureClimax: "El placer alcanza su máximo. Llegas al clímax y la escena prototipo termina aquí.",
        sexTestPainCollapse: "El dolor se vuelve demasiado fuerte. La visión se estrecha y después todo se vuelve negro. Pierdes el conocimiento.",
        sexTestContinue: "El encuentro continúa. Las sombras se mueven sobre la pared mientras decides qué hacer después.",
        sexTestStages: Object.freeze({
            opening: "Lysa permanece cerca, esperando ver si das el primer paso o si le dejas decidir la distancia entre los dos.",
            close: "La distancia entre vosotros casi ha desaparecido. La habitación parece encogerse con cada respiración.",
            follow: "Lysa toma más iniciativa y prueba si seguirás su ritmo o lo interrumpirás.",
            lead: "Ahora eres tú quien guía el encuentro. Sus reacciones importan más que las sombras de la pared.",
            rhythm: "Se instala un ritmo entre vosotros. Puedes mantenerlo, cambiarlo, suavizarlo o llevarlo más lejos.",
            rising: "La respiración se acelera y la tensión aumenta. Los pequeños cambios tienen ahora mucho más efecto.",
            intense: "El encuentro se vuelve más duro y exigente. El placer y el dolor empiezan a acercarse.",
            edge: "Estáis cerca de un límite. Continuar, frenar o ceder el control puede cambiar por completo lo que ocurra después.",
            check: "Reduces el ritmo lo suficiente para leer su reacción y recuperar el aliento antes de decidir qué hacer."
        }),
        sexTestActions: Object.freeze({
            kissSlow: "Besarla despacio y esperar su respuesta.",
            inviteLead: "No forzar nada y dejar que ella se acerque.",
            drawClose: "Atraerla hacia ti y tomar la iniciativa.",
            observe: "Quedarte quieto un instante y observar su reacción.",
            deepen: "Prolongar el beso y acercarte más.",
            holdClose: "Mantenerla cerca sin acelerar.",
            giveControl: "Aflojar el abrazo y dejarle la iniciativa.",
            askWant: "Separarte un poco y preguntarle qué quiere.",
            matchRhythm: "Seguir exactamente el ritmo que ella marca.",
            yieldMore: "Cederle aún más el control de lo que ocurre.",
            takeLead: "Interrumpir su movimiento y retomar suavemente la iniciativa.",
            askSlower: "Pedirle que vaya más despacio.",
            guideBed: "Guiarla hacia la cama sin apresurarla.",
            controlledLead: "Mantener la iniciativa observando cada reacción.",
            intensify: "Aumentar claramente la intensidad.",
            returnLead: "Aflojar el control y devolverle la iniciativa.",
            pause: "Hacer una pausa y comprobar cómo está.",
            keepRhythm: "Mantener exactamente este ritmo.",
            changeRhythm: "Cambiar el ritmo y tomar más control.",
            letHerSetPace: "Dejar que ella marque completamente el ritmo.",
            rougher: "Hacer el abrazo más brusco.",
            slowDown: "Reducir el ritmo poco a poco.",
            stayWithIt: "Continuar sin cambiar nada.",
            drawItOut: "Frenar lo justo para alargar el momento.",
            letHerAccelerate: "Dejar que ella acelere.",
            pushIntensity: "Aumentar todavía más la intensidad.",
            breakContact: "Separarte brevemente y recuperar el aliento.",
            holdIntensity: "Mantener esta intensidad sin ir más lejos.",
            pushFurther: "Ir todavía más lejos.",
            easeOff: "Reducir la presión inmediatamente.",
            handBackControl: "Dejar de dirigir y devolverle el control.",
            stopNow: "Parar inmediatamente.",
            continueEdge: "Continuar a pesar de la tensión.",
            pushEdge: "Insistir más pese a las señales de alerta.",
            slowEdge: "Frenar claramente antes de ir demasiado lejos.",
            yieldEdge: "Dejar que ella recupere el control.",
            reassure: "Tranquilizarla y permanecer cerca.",
            askHerChoice: "Pedirle que elija lo que ocurre después.",
            resumeGently: "Continuar con suavidad.",
            takeLeadAgain: "Retomar la iniciativa.",
            endHere: "Decidir terminar el encuentro aquí."
        }),
        sexTestFeedback: Object.freeze({
            close: "Lysa se acerca sin apartar la mirada.",
            follow: "Entiende que le cedes la iniciativa y ajusta enseguida el ritmo.",
            lead: "Te deja guiar lo que ocurre después, pero sigue atenta a cada movimiento.",
            rhythm: "Se instala un ritmo más claro entre vosotros.",
            rising: "Su respiración cambia. La tensión sube sin que ninguno diga nada.",
            intense: "El encuentro se vuelve mucho más exigente. La frontera entre placer y dolor se acerca.",
            edge: "La tensión ya es imposible de ignorar. La próxima decisión puede cambiar por completo la escena.",
            check: "Frenas lo suficiente para leer su reacción y recuperar el aliento.",
            stop: "Decides que es suficiente. La tensión empieza a bajar poco a poco."
        }),
        sexTestStopped: "Paras antes de que el placer o el dolor alcance su límite. El encuentro de prueba termina aquí.",
        sexTestReset: "REINICIAR PRUEBA",
        sexTestClose: "CERRAR",
        sexTestEnded: "Escena terminada",

        testAssaultButton: "PRUEBA AGRESION",
        sexTestTension: "Tension",
        sexTestArousal: "Excitacion",
        sexTestPlayerPleasure: "Tu placer",
        sexTestProfileReveal: "Perfil intimo oculto de Lysa: {profile}.",
        sexTestProfiles: Object.freeze({ gentle: "suave", rough: "intenso", mixed: "mixto" }),
        sexTestTensionStates: Object.freeze({ rage: "Furiosa", irritated: "Irritada", calm: "Calmada", stressed: "Estresada", panicked: "Aterrada" }),
        intimacyStages: Object.freeze({ lysaDominant: "La frustracion de Lysa estalla. Toma el control del ritmo y deja claro que quiere algo menos delicado." }),
        intimacyActions: Object.freeze({
            selfFocus: "Concentrarte sobre todo en tu propio placer.",
            caressChest: "Acariciar su pecho y observar su reaccion.",
            stayTender: "Mantener el encuentro suave y afectuoso.",
            chaseClimax: "Buscar tu propio climax sin preocuparte demasiado por el suyo.",
            playfulTease: "Provocarla con suavidad y alargar el momento.",
            followDominant: "Dejar que Lysa tome el control y seguir su ritmo.",
            matchDominant: "Responder a la intensidad que ella pide.",
            setLimit: "Decirle claramente donde esta tu limite."
        }),
        intimacyFeedback: Object.freeze({
            gentleEnjoys: "Lysa se relaja contra ti. La suavidad le sienta claramente bien.",
            gentleRejectsRough: "Su cuerpo se tensa. La brusquedad le provoca mas estres que placer.",
            roughEnjoys: "La mayor intensidad obtiene una respuesta inmediata. Se acerca en lugar de apartarse.",
            roughFrustratedTender: "Se impacienta visiblemente con tanta suavidad. Su irritacion empieza a notarse.",
            mixedEnjoys: "Responde bien, pero aun no revela si quiere lo siguiente mas suave o mas intenso.",
            balanced: "Sigue el ritmo y te observa con atencion. Su reaccion te da otra pista.",
            listening: "Le das espacio para reaccionar y parte de la tension desaparece.",
            selfish: "Te concentras en ti mismo. Lysa nota que sus reacciones han pasado a un segundo plano.",
            dominantTakeover: "La irritacion de Lysa estalla. Toma la iniciativa bruscamente e impone ella misma el ritmo."
        }),
        sexTestEndings: Object.freeze({
            lysaClimax: "Encuentras lo que le gusta. Su placer llega al limite y alcanza el climax.",
            sharedClimax: "Os entendeis lo bastante bien para alcanzar el climax casi al mismo tiempo.",
            playerClimax: "Llegas primero. Lysa no parece enfadada, pero aun estaba lejos de su propio climax.",
            selfishClimax: "Llegas a tu propio climax prestando muy poca atencion al suyo. Lysa considera el encuentro egoista.",
            painCollapse: "El dolor supera cualquier limite razonable. Lysa pierde el conocimiento y la escena se detiene.",
            lysaStops: "El estres domina el encuentro. Lysa te aparta y lo termina.",
            lysaEndsAngry: "Su frustracion se convierte en ira abierta y decide terminar.",
            stop: "Decides detenerte antes de llevar a nadie a un limite."
        }),
        assaultTestTitle: "Agresion sexual - prueba DEBUG",
        assaultTestNote: "Prototipo DEBUG de supervivencia entre adultos ficticios. La agresion permanece no grafica y no modifica la partida.",
        assaultIntro: "{count} adultos cierran el pasillo a tu alrededor. Sus intenciones quedan claras cuando bloquean todas las salidas.",
        assaultPrompt: "Que haces?", assaultPanic: "Panico", assaultPain: "Dolor", assaultExhaustion: "Agotamiento", assaultEscape: "Huida", assaultEnded: "Escena terminada", assaultReset: "REINICIAR PRUEBA", assaultClose: "CERRAR",
        assaultProfileTexts: Object.freeze({ leader: "El de delante da las ordenes y los otros esperan sus movimientos.", brute: "El mas grande aprieta los punos, esperando una excusa para golpear.", hesitant: "Uno evita tu mirada y reacciona un instante mas tarde que los demas.", follower: "El ultimo se mantiene atras y mira al lider antes de actuar." }),
        assaultStages: Object.freeze({ cornered: "Avanzan juntos. La pared esta contra tu hombro y quedan segundos antes de que te agarren.", grabbed: "Manos atrapan tu brazo, muneca y ropa mientras intentan sacarte del pasillo principal.", grounded: "Tu rodilla golpea el suelo y las siluetas se cierran sobre ti.", isolated: "Te empujan hacia un rincon donde casi no llega la luz.", assault: "Ya tienen suficiente control para iniciar la agresion. Los actos sexuales no se muestran; solo importan las presas, el dolor, la respiracion y cualquier error que puedas aprovechar.", opening: "Su formacion se rompe por un instante. El pasillo vuelve a estar al alcance." }),
        assaultEscalation: Object.freeze({ rage: "La rabia reemplaza sus risas y sus movimientos se vuelven mas duros y menos coordinados.", panic: "Tu vision se estrecha y cuesta pensar mas alla de los latidos.", exhaustion: "Tus musculos tiemblan antes de moverte.", hesitant: "El que dudaba ya no sigue bien a los otros y su agarre se afloja." }),
        assaultActions: Object.freeze({ shoutGuard: "Gritar llamando a la Guardia.", shoulderPast: "Embestir el punto mas debil del circulo.", kneeStrike: "Golpear la rodilla de quien bloquea el paso.", appealHesitant: "Mirar al que duda y ordenarle que te deje ir.", backToWall: "Pegar la espalda a la pared para que no puedan rodearte.", headbutt: "Dar un cabezazo al que te sujeta.", biteHand: "Morder con fuerza la mano que te inmoviliza.", dropWeight: "Dejar caer todo tu peso de repente.", screamFire: "Gritar FUEGO en vez de pedir ayuda.", fakeCompliance: "Dejar de luchar y fingir obediencia hasta que aflojen una presa.", protectHead: "Encogerte y proteger la cabeza.", kickFromGround: "Patear desde el suelo la rodilla o entrepierna del mas cercano.", grabDebris: "Buscar en el suelo algo duro que pueda servir de arma.", conserveStrength: "Dejar de gastar fuerzas y esperar.", slamFrame: "Lanzarte contra el marco para aplastar la mano que te sujeta.", playDead: "Quedarte flacido y fingir que pierdes el conocimiento.", turnThemAgainst: "Decir a los otros que el lider los llevara a todos a la horca.", struggle: "Estallar de golpe con codo, rodilla y hombro.", submit: "Dejar de resistir por ahora y observar que dejan de vigilar.", twistFree: "Girar violentamente para liberar un brazo.", waitOpening: "Esperar en silencio un error de posicion.", run: "Correr sin mirar atras en cuanto se abra espacio.", strikeAndRun: "Golpear una vez al mas cercano y correr.", slamDoor: "Cruzar la abertura y cerrar una puerta o reja entre ellos y tu." }),
        assaultFeedback: Object.freeze({ shoutGuardSuccess: "Tu grito recorre el pasillo y alguien parece moverse a lo lejos.", shoutGuardFailure: "Te cortan el grito y no responde ningun paso.", shoulderPastSuccess: "Golpeas el lado debil y uno choca contra la pared. El circulo se abre.", shoulderPastFailure: "Te agarran por detras y te estampan contra la pared.", kneeStrikeSuccess: "El golpe dobla una rodilla y los otros miran hacia el herido.", kneeStrikeFailure: "Ve venir el golpe y su respuesta es inmediata.", appealHesitantSuccess: "Su mirada encuentra la tuya y su presa se debilita.", appealHesitantFailure: "Aparta la mirada y aprieta mas.", backToWall: "La pared impide que alguien quede a tu espalda.", headbuttSuccess: "El cabezazo lo obliga a retroceder y aparece un hueco.", headbuttFailure: "Lo anticipa y te dobla con mas fuerza.", biteHandSuccess: "La mano se retira de golpe y los otros miran los dedos heridos.", biteHandFailure: "No alcanzas y una segunda mano inmoviliza tu cabeza.", dropWeightSuccess: "Tu peso muerto hace resbalar varias presas.", dropWeightFailure: "Te acompanian hasta el suelo sin perder control.", screamFireSuccess: "El grito de FUEGO llega mas lejos y una puerta golpea en algun lugar.", screamFireFailure: "El grito muere y te alejan mas del paso.", fakeComplianceSuccess: "Tu calma repentina los convence y una presa cambia a una posicion mas debil.", fakeComplianceFailure: "Interpretan tu quietud como derrota y se organizan mejor.", protectHead: "Proteges el craneo y sacrificas segundos de huida.", kickFromGroundSuccess: "Tu talon golpea y parte del peso desaparece de encima.", kickFromGroundFailure: "Atrapan tu pierna antes del golpe.", grabDebrisSuccess: "Encuentras un pedazo de metal y retroceden medio paso.", grabDebrisFailure: "Solo encuentras polvo y apartan tu brazo.", conserveStrength: "Dejas de luchar contra cada presa y cuentas respiraciones.", slamFrameSuccess: "La mano queda atrapada contra el metal y el grito rompe su coordinacion.", slamFrameFailure: "Te frenan y tu hombro recibe el golpe.", playDeadSuccess: "Te quedas flacido y una mano se aparta para comprobar tu estado.", playDeadFailure: "No creen la farsa y refuerzan las presas.", turnThemAgainstSuccess: "Hablas de Guardia, testigos y horca. El que dudaba mira al lider.", turnThemAgainstFailure: "El lider te corta y los otros cierran filas.", struggleSuccess: "Estallas en todas direcciones y una presa desaparece.", struggleFailure: "Gastas el aire y ellos absorben el movimiento.", submit: "Dejas de luchar; baja la violencia inmediata, pero aumenta su control.", twistFreeSuccess: "Giras en el momento justo y liberas un brazo.", twistFreeFailure: "Giras demasiado pronto y el movimiento se convierte en dolor.", waitOpeningSuccess: "Detectas el mismo error de posicion repetirse.", waitOpeningFailure: "Esperas un error que no llega.", runSuccess: "Corres antes de estar seguro de estar libre y nadie te toca durante los primeros metros.", runFailure: "Das dos pasos antes de que te atrapen por la ropa.", strikeAndRunSuccess: "Golpeas solo para crear espacio y pasas por el hueco.", strikeAndRunFailure: "El golpe te cuesta el segundo necesario para correr.", slamDoorSuccess: "Cierras metal entre ellos y tu.", slamDoorFailure: "La puerta se atasca y te alcanzan.", hesitantBreaks: "El que dudaba suelta de repente. 'Basta.' El grupo deja de actuar como uno solo.", generic: "La situacion cambia, pero el peligro sigue." }),
        assaultEndings: Object.freeze({ escaped: "Aprovechas el hueco y huyes sin mirar atras.", rescued: "Por fin responden pasos y voces; el grupo se dispersa.", collapsed: "Tu cuerpo deja de responder y el dolor y agotamiento borran el pasillo.", survived: "La agresion termina. Los actos sexuales no se muestran; la escena salta al momento posterior, contigo vivo, herido y conmocionado." }),
        burnerPreviewNote: "Prueba de final DEBUG: salir o cerrar esta ventana te devuelve al menú principal, exactamente como en el final real de la partida.",
        conversationGroup: "DEBUG",
        relationMaxButton: "MAXIMIZAR RELACIÓN",
        relationMinButton: "MINIMIZAR RELACIÓN",
        relationMaxResult: "DEBUG: ahora {name} te adora.",
        relationMinResult: "DEBUG: ahora {name} te odia.",
        consoleTitle: "Consola de tiradas",
        consoleIntro: "Las acciones más recientes aparecen primero. Este historial es temporal y no se guarda con la partida.",
        consoleFilterNote: "Solo se muestran las tiradas que pueden nombrarse y explicarse. Se ocultan las generaciones puramente técnicas sin significado visible para el jugador.",
        clearHistory: "Borrar historial",
        historyCleared: "El historial de tiradas está vacío.",
        entries: "tirada(s)",
        action: "Acción",
        noAction: "Proceso del juego sin nombre",
        roll: "Tirada",
        target: "Umbral",
        score: "Puntuación",
        difficulty: "Dificultad",
        details: "Modificadores",
        explanation: "Explicación",
        success: "Éxito",
        failure: "Fracaso",
        exceptional: "Éxito excepcional",
        partial: "Resultado parcial",
        disaster: "Desastre",
        raw: "Tirada interna",
        selection: "Selección aleatoria",
        selected: "Elegido",
        lowerIsBetter: "éxito si la tirada ≤ al umbral",
        higherIsBetter: "éxito si la tirada ≥ al umbral",
        checkExplanationLower: "Esta tirada resuelve la acción. Tiene éxito cuando la tirada es menor o igual que el umbral.",
        checkExplanationHigher: "Esta tirada resuelve la acción. Tiene éxito cuando la tirada es mayor o igual que el umbral.",
        selectionExplanation: "Esta tirada elige una posibilidad entre varias. No tiene umbral de éxito o fracaso.",
        rawSmallExplanation: "Esta tirada interna selecciona o modifica un elemento entre pocas posibilidades. No tiene umbral de éxito o fracaso.",
        rawPercentExplanation: "Es una tirada porcentual interna. No se proporcionó a la consola un umbral de éxito explícito.",
        rawExplanation: "Esta tirada interna produce una variación numérica utilizada por la acción. No tiene un umbral explícito de éxito o fracaso.",
        channel: "Flujo técnico",
        dayTime: "Registrado",
        location: "Lugar"
    }),
    hu: Object.freeze({
        settingLabel: "DEBUG mód",
        settingDescription: "Egy DEBUG gombot ad teszteszközökkel és a dobáskonzollal.",
        menuButton: "DEBUG",
        menuTitle: "DEBUG eszközök",
        menuIntro: "Tesztparancsok. Ezek az eszközök csak aktív DEBUG módban érhetők el.",
        consoleButton: "KONZOL",
        testFightButton: "HARC TESZT",
        testBurnerFallButton: "ÉGETŐK VÉGE TESZT",
        testSexButton: "SZEX TESZT",
        sexTestTitle: "Intim találkozás — DEBUG teszt",
        sexTestNote: "DEBUG prototípus két fiktív felnőttel. Nem módosít kapcsolatot, statisztikát, mentést vagy kampányállapotot.",
        sexTestPartner: "Lysa, 26 éves",
        sexTestTrust: "Bizalom",
        sexTestAttraction: "Vonzalom",
        sexTestPleasure: "Élvezet",
        sexTestPain: "Fájdalom",
        sexTestIntro1: "A szoba szinte teljesen sötét. Egy gyenge lámpa csak két elmosódott árnyékot vet a nyirkos falra.",
        sexTestIntro2: "Az ágyon alig látszik más, csak egy pár láb a lepedő szélén. A többit a képzeletre bízza a jelenet.",
        sexTestPrompt: "Hogyan vezeted tovább a pillanatot?",
        sexTestChoiceTender: "Gyengéden megcsókolni és időt hagyni.",
        sexTestChoiceFollow: "Hagyni, hogy Lysa vezesse a ritmust.",
        sexTestChoiceLead: "Magabiztosan átvenni a kezdeményezést.",
        sexTestChoiceIntense: "Növelni a nyomást és az intenzitást.",
        sexTestChoiceSlow: "Lassítani és meggyőződni róla, hogy minden rendben.",
        sexTestDelta: "Változás",
        sexTestPleasureClimax: "Az élvezet eléri a maximumot. Eljutsz a csúcsra, és a prototípus-jelenet itt véget ér.",
        sexTestPainCollapse: "A fájdalom túl erőssé válik. Beszűkül a látásod, majd minden elsötétül. Elveszted az eszméleted.",
        sexTestContinue: "A találkozás folytatódik. Az árnyékok elmozdulnak a falon, miközben eldöntöd a következő lépést.",
        sexTestStages: Object.freeze({
            opening: "Lysa közel marad, és arra vár, hogy te mozdulsz-e először, vagy rá bízod a köztetek lévő távolságot.",
            close: "A köztetek lévő távolság szinte eltűnt. A szoba minden lélegzettel kisebbnek tűnik.",
            follow: "Lysa egyre inkább átveszi a kezdeményezést, és figyeli, követed-e a ritmusát vagy megszakítod.",
            lead: "Most te irányítod a találkozást. A reakciói fontosabbá válnak, mint a falon mozgó árnyékok.",
            rhythm: "Kialakul köztetek egy ritmus. Megtarthatod, megváltoztathatod, lágyíthatod vagy tovább fokozhatod.",
            rising: "A légzés felgyorsul, a feszültség nő. A kisebb változtatásoknak is egyre nagyobb hatása van.",
            intense: "A találkozás keményebbé és megterhelőbbé válik. Az élvezet és a fájdalom kezd közelebb kerülni egymáshoz.",
            edge: "Egy határ közelében jártok. A folytatás, a lassítás vagy az irányítás átadása teljesen megváltoztathatja a következő pillanatot.",
            check: "Eléggé lelassítasz ahhoz, hogy lásd a reakcióját és kifújd magad, mielőtt döntesz a folytatásról."
        }),
        sexTestActions: Object.freeze({
            kissSlow: "Lassan megcsókolni, majd várni a válaszára.",
            inviteLead: "Nem erőltetni semmit, és hagyni, hogy ő közeledjen.",
            drawClose: "Magadhoz húzni és átvenni a kezdeményezést.",
            observe: "Egy pillanatig mozdulatlanul maradni és figyelni a reakcióját.",
            deepen: "Elmélyíteni a csókot és még közelebb húzódni.",
            holdClose: "Szorosan tartani anélkül, hogy gyorsítanál.",
            giveControl: "Lazítani a tartáson és átadni neki a kezdeményezést.",
            askWant: "Kicsit hátrébb húzódni és megkérdezni, mit szeretne.",
            matchRhythm: "Pontosan követni az általa diktált ritmust.",
            yieldMore: "Még több irányítást átadni neki.",
            takeLead: "Megszakítani a mozdulatát és finoman visszavenni a kezdeményezést.",
            askSlower: "Megkérni, hogy lassítson.",
            guideBed: "A fekhely felé vezetni anélkül, hogy siettetnéd.",
            controlledLead: "Megtartani az irányítást, közben minden reakcióját figyelni.",
            intensify: "Érezhetően fokozni az intenzitást.",
            returnLead: "Lazítani az irányításon és visszaadni neki a kezdeményezést.",
            pause: "Megállni egy pillanatra és ellenőrizni, hogy jól van-e.",
            keepRhythm: "Pontosan megtartani ezt a ritmust.",
            changeRhythm: "Ritmust váltani és több irányítást átvenni.",
            letHerSetPace: "Teljesen rá bízni a tempót.",
            rougher: "Durvábbá tenni az ölelést.",
            slowDown: "Fokozatosan lassítani.",
            stayWithIt: "Folytatni változtatás nélkül.",
            drawItOut: "Éppen annyira lassítani, hogy tovább tartson a pillanat.",
            letHerAccelerate: "Hagyni, hogy felgyorsítson.",
            pushIntensity: "Még tovább fokozni az intenzitást.",
            breakContact: "Röviden megszakítani a közelséget és kifújni magad.",
            holdIntensity: "Megtartani ezt az intenzitást anélkül, hogy tovább mennél.",
            pushFurther: "Még tovább menni.",
            easeOff: "Azonnal csökkenteni a nyomást.",
            handBackControl: "Abbahagyni az irányítást és átadni neki a kontrollt.",
            stopNow: "Azonnal megállni.",
            continueEdge: "A feszültség ellenére folytatni.",
            pushEdge: "A figyelmeztető jelek ellenére tovább erőltetni.",
            slowEdge: "Határozottan lassítani, mielőtt túl messzire menne.",
            yieldEdge: "Hagyni, hogy újra ő vegye át az irányítást.",
            reassure: "Megnyugtatni és közel maradni hozzá.",
            askHerChoice: "Megkérni, hogy ő válassza ki a folytatást.",
            resumeGently: "Finoman folytatni.",
            takeLeadAgain: "Újra átvenni a kezdeményezést.",
            endHere: "Úgy dönteni, hogy itt befejezitek."
        }),
        sexTestFeedback: Object.freeze({
            close: "Lysa közelebb húzódik anélkül, hogy félrenézne.",
            follow: "Megérti, hogy átadod neki a kezdeményezést, és azonnal változtat a ritmuson.",
            lead: "Hagyja, hogy te vezesd a folytatást, de minden mozdulatodra figyel.",
            rhythm: "Egy tisztább ritmus alakul ki köztetek.",
            rising: "Megváltozik a légzése. A feszültség szó nélkül is egyre nő.",
            intense: "A találkozás sokkal megterhelőbbé válik. Az élvezet és a fájdalom közötti határ közeledik.",
            edge: "A feszültséget már nem lehet figyelmen kívül hagyni. A következő döntés az egész jelenetet más irányba viheti.",
            check: "Eléggé lelassítasz ahhoz, hogy lásd a reakcióját és kifújd magad.",
            stop: "Úgy döntesz, ennyi elég. A feszültség lassan csökkenni kezd."
        }),
        sexTestStopped: "Megállsz, mielőtt az élvezet vagy a fájdalom elérné a határát. A tesztjelenet itt véget ér.",
        sexTestReset: "TESZT ÚJRAINDÍTÁSA",
        sexTestClose: "BEZÁRÁS",
        sexTestEnded: "Jelenet vége",

        testAssaultButton: "TÁMADÁS TESZT",
        sexTestTension: "Feszültség",
        sexTestArousal: "Izgalom",
        sexTestPlayerPleasure: "A te élvezeted",
        sexTestProfileReveal: "Lysa rejtett intim profilja: {profile}.",
        sexTestProfiles: Object.freeze({ gentle: "gyengéd", rough: "intenzív", mixed: "vegyes" }),
        sexTestTensionStates: Object.freeze({ rage: "Dühös", irritated: "Ingerült", calm: "Nyugodt", stressed: "Feszült", panicked: "Pánikban" }),
        intimacyStages: Object.freeze({ lysaDominant: "Lysa frusztrációja átfordul kezdeményezésbe. Átveszi az irányítást, és egyértelműen erősebb ritmust akar." }),
        intimacyActions: Object.freeze({ selfFocus: "Főleg a saját élvezetedre figyelni.", caressChest: "Megsimogatni a mellkasát, és figyelni a reakcióját.", stayTender: "Gyengéd és szeretetteljes maradni.", chaseClimax: "A saját csúcspontodat hajszolni, kevésbé figyelve az ő élvezetére.", playfulTease: "Gyengéden húzni az időt.", followDominant: "Hagyni, hogy Lysa irányítson, és követni a ritmusát.", matchDominant: "Felvenni az általa kért intenzitást.", setLimit: "Világosan kimondani a saját határodat." }),
        intimacyFeedback: Object.freeze({ gentleEnjoys: "Lysa ellazul melletted; a gyengédség láthatóan jó neki.", gentleRejectsRough: "Megfeszül. Az erősebb közeledés inkább stresszt okoz neki, mint élvezetet.", roughEnjoys: "Az erősebb intenzitás azonnali választ vált ki belőle.", roughFrustratedTender: "A túl sok gyengédségtől egyre ingerültebb lesz.", mixedEnjoys: "Jól reagál, de még nem derül ki, hogy gyengédebb vagy erősebb folytatást szeretne.", balanced: "Követi a ritmust, és a reakciója újabb nyomot ad.", listening: "Teret adsz neki, hogy jelezzen; a feszültség csökken.", selfish: "Főleg magadra figyelsz. Lysa észreveszi, hogy az ő reakciói másodlagossá váltak.", dominantTakeover: "Lysa ingerültsége kitör. Hirtelen átveszi a kezdeményezést, és ő szabja meg a ritmust." }),
        sexTestEndings: Object.freeze({ lysaClimax: "Végül megtalálod, ami neki jó. Az élvezete eléri a csúcspontot.", sharedClimax: "Elég jól olvastok egymásból ahhoz, hogy szinte egyszerre érjétek el a csúcspontot.", playerClimax: "Te érsz előbb a csúcsra. Lysa nem tűnik mérgesnek, de még messze volt a sajátjától.", selfishClimax: "A saját csúcspontodra érsz úgy, hogy alig figyelsz az övére. Lysa egyértelműen önzőnek éli meg a találkozást.", painCollapse: "A fájdalom túl nagyra nő. Lysa elveszti az eszméletét, a jelenet azonnal megáll.", lysaStops: "A stressz eluralkodik rajta. Lysa ellök, és véget vet a jelenetnek.", lysaEndsAngry: "A frusztráció nyílt dühhé válik, és befejezi a találkozást.", stop: "Úgy döntesz, hogy megállsz, mielőtt bárki elérné a határát." }),
        assaultTestTitle: "Szexuális támadás – DEBUG teszt",
        assaultTestNote: "Fiktív felnőttek közötti DEBUG túlélési prototípus. A támadás nem grafikus, és nem módosítja a mentést.",
        assaultIntro: "{count} felnőtt zár körbe a szűk folyosón. A kijáratokat elállják, a szándékuk egyértelmű.",
        assaultPrompt: "Mit teszel?", assaultPanic: "Pánik", assaultPain: "Fájdalom", assaultExhaustion: "Kimerültség", assaultEscape: "Menekülés", assaultEnded: "Jelenet vége", assaultReset: "TESZT ÚJRA", assaultClose: "BEZÁRÁS",
        assaultProfileTexts: Object.freeze({ leader: "Az elöl álló csendben parancsol, a többiek őt figyelik.", brute: "A legnagyobb folyamatosan ököllel feszít, mintha okot várna az ütésre.", hesitant: "Az egyik kerüli a tekinteted, és mindig egy pillanattal később mozdul.", follower: "Az utolsó hátrébb marad, és a vezető reakcióit lesi." }),
        assaultStages: Object.freeze({ cornered: "Együtt lépnek közelebb. A fal a válladhoz ér, másodperceid maradtak.", grabbed: "Kezek fogják a karod, csuklód és ruhád, és elhúznak a fő folyosótól.", grounded: "A térded a földnek csapódik, az alakok föléd hajolnak.", isolated: "Egy sötétebb bemélyedés felé kényszerítenek.", assault: "Elég kontrolljuk van a támadás megkezdéséhez. A szexuális cselekmények nincsenek ábrázolva; csak a fogások, a fájdalom, a levegő és a hibák számítanak.", opening: "Egy pillanatra szétesik az alakzatuk. A folyosót újra elérheted." }),
        assaultEscalation: Object.freeze({ rage: "A nevetést düh váltja fel; durvábban és rendezetlenebbül mozognak.", panic: "Beszűkül a látásod, nehéz a szívdobogásodon túl gondolkodni.", exhaustion: "Az izmaid már mozgás előtt remegnek.", hesitant: "A bizonytalan már nem követi pontosan a többieket, és egyszer meglazul a fogása." }),
        assaultActions: Object.freeze({ shoutGuard: "Teljes erőből a Gárdát hívni.", shoulderPast: "Vállal nekirontani a kör leggyengébb pontjának.", kneeStrike: "Térdre rúgni azt, aki elállja az utat.", appealHesitant: "A bizonytalannak parancsolni, hogy engedjen el.", backToWall: "A falnak vetni a hátad, hogy ne kerüljenek mögéd.", headbutt: "Fejjel megütni azt, aki fog.", biteHand: "Teljes erőből megharapni a lefogó kezet.", dropWeight: "Hirtelen teljes testsúllyal lezuhanni.", screamFire: "Segítség helyett TŰZ-et kiáltani.", fakeCompliance: "Hirtelen abbahagyni a küzdelmet, és engedelmességet színlelni.", protectHead: "Összegömbölyödni, és védeni a fejed.", kickFromGround: "A földről a legközelebbi térdet vagy ágyékot rúgni.", grabDebris: "A földön valami kemény tárgyat keresni fegyvernek.", conserveStrength: "Nem pazarolni az erőt, és várni.", slamFrame: "A fémkerethez vágódni, hogy odaszorítsd a fogó kezet.", playDead: "Elernyedni, és ájulást színlelni.", turnThemAgainst: "A követőknek mondani, hogy a vezető mindannyiukat akasztófára juttatja.", struggle: "Egyetlen robbanással, könyökkel, térddel és vállal kitörni.", submit: "Egyelőre nem ellenkezni, erőt tartalékolni és figyelni.", twistFree: "Hirtelen csavarással kiszabadítani egy kart.", waitOpening: "Mozdulatlanul várni egy rossz súlyáthelyezésre.", run: "Az első résnél visszanézés nélkül futni.", strikeAndRun: "Egyszer megütni a legközelebbit, és futni.", slamDoor: "Átjutni, és az első ajtót vagy rácsot becsapni köztetek." }),
        assaultFeedback: Object.freeze({ shoutGuardSuccess: "A kiáltás végigcsap a folyosón; távolabb valami megmozdul.", shoutGuardFailure: "Elfojtják a hangod, és senki nem válaszol.", shoulderPastSuccess: "A gyengébb oldalt eltalálod, és az alakzat szétnyílik.", shoulderPastFailure: "Hátulról visszarántanak a falnak.", kneeStrikeSuccess: "A rúgás betalál, és a többiek a sérült felé fordulnak.", kneeStrikeFailure: "Látja a mozdulatot, és azonnal visszavág.", appealHesitantSuccess: "Végre rád néz, és meglazul a fogása.", appealHesitantFailure: "Elfordítja a tekintetét, és erősebben fog.", backToWall: "A fal miatt senki nem kerülhet mögéd.", headbuttSuccess: "A fejelés hátralöki, és rés nyílik.", headbuttFailure: "Előre látja, és erősebben leszorítanak.", biteHandSuccess: "A kéz elrántódik, a többiek a sérült ujjakra néznek.", biteHandFailure: "Nem éred el, és egy másik kéz rögzíti a fejed.", dropWeightSuccess: "A hirtelen testsúly miatt két fogás megcsúszik.", dropWeightFailure: "A földig kísérnek, a kontrollt nem vesztve.", screamFireSuccess: "A TŰZ kiáltás messzebbre hallatszik, valahol ajtó csapódik.", screamFireFailure: "A kiáltás elhal, és távolabb húznak.", fakeComplianceSuccess: "A hirtelen nyugalom megtéveszti őket, egy fogás gyengébb lesz.", fakeComplianceFailure: "Teljes megadásnak veszik, és jobban rendeződnek.", protectHead: "Véded a koponyád, néhány másodpercnyi menekülési lehetőséget feladva.", kickFromGroundSuccess: "A sarkad betalál, és csökken a rajtad lévő súly.", kickFromGroundFailure: "Elkapják a lábad a rúgás előtt.", grabDebrisSuccess: "Fémdarabot találsz, és fél lépést hátrálnak.", grabDebrisFailure: "Csak port találsz, és ellökik a karod.", conserveStrength: "Nem küzdesz minden fogással, hanem levegőt és erőt gyűjtesz.", slamFrameSuccess: "A kéz a fémhez szorul, a kiáltás szétszedi a ritmusukat.", slamFrameFailure: "Megállítanak, és a saját vállad kapja az ütést.", playDeadSuccess: "Elernyedsz, és egy kéz elenged, hogy ellenőrizzen.", playDeadFailure: "Nem hiszik el, és erősebben fognak.", turnThemAgainstSuccess: "Gárdát, tanúkat és akasztást említesz; a bizonytalan a vezetőre néz.", turnThemAgainstFailure: "A vezető elhallgattat, a többiek összezárnak.", struggleSuccess: "Minden irányba egyszerre robbansz ki, és egy fogás eltűnik.", struggleFailure: "Elfogy a levegőd, ők pedig elnyelik a mozdulatot.", submit: "Nem küzdesz; az azonnali erőszak csökken, de a kontrolljuk nő.", twistFreeSuccess: "Jó pillanatban csavarodsz, és egy kar kiszabadul.", twistFreeFailure: "Túl korán mozdulsz, és a saját lendületed fájdalommá válik.", waitOpeningSuccess: "Újra észreveszed ugyanazt a helyezkedési hibát.", waitOpeningFailure: "Olyan hibára vársz, ami nem jön.", runSuccess: "Futsz, mielőtt biztos lennél a szabadságban; az első métereken nem érnek el.", runFailure: "Két lépés után a ruhádnál fogva visszarántanak.", strikeAndRunSuccess: "Csak helyet teremtesz az ütéssel, majd átfutsz a résen.", strikeAndRunFailure: "Az ütés elveszi a futáshoz szükséges másodpercet.", slamDoorSuccess: "Fémajtó csapódik köztetek.", slamDoorFailure: "Az ajtó elakad, és elérnek.", hesitantBreaks: "A bizonytalan hirtelen elenged. „Elég.” A csoport már nem egyetlen tömb.", generic: "A helyzet változik, de a veszély megmarad." }),
        assaultEndings: Object.freeze({ escaped: "Kihasználod a rést, és visszanézés nélkül elfutsz.", rescued: "Végre lépések és hangok válaszolnak, a csoport szétszóródik.", collapsed: "A tested feladja, a fájdalom és a kimerültség eltörli a folyosót.", survived: "A támadás végül véget ér. A szexuális cselekmények nincsenek ábrázolva; a jelenet közvetlenül utána folytatódik: élve, sérülten és megrendülve." }),
        burnerPreviewNote: "DEBUG befejezés-teszt: az ablak bezárása vagy elhagyása visszavisz a főmenübe, pontosan úgy, mint a valódi játék vége.",
        conversationGroup: "DEBUG",
        relationMaxButton: "KAPCSOLAT MAXIMALIZÁLÁSA",
        relationMinButton: "KAPCSOLAT MINIMALIZÁLÁSA",
        relationMaxResult: "DEBUG: {name} most imád téged.",
        relationMinResult: "DEBUG: {name} most gyűlöl téged.",
        consoleTitle: "Dobáskonzol",
        consoleIntro: "A legutóbbi műveletek jelennek meg elöl. Ez az előzmény ideiglenes, és nem kerül a mentésbe.",
        consoleFilterNote: "Csak a megnevezhető és megmagyarázható játékdobások jelennek meg. A játékos számára nem értelmezhető technikai generálások rejtve maradnak.",
        clearHistory: "Előzmények törlése",
        historyCleared: "A dobáselőzmény üres.",
        entries: "dobás",
        action: "Művelet",
        noAction: "Névtelen játékfolyamat",
        roll: "Dobás",
        target: "Küszöb",
        score: "Pontszám",
        difficulty: "Nehézség",
        details: "Módosítók",
        explanation: "Magyarázat",
        success: "Siker",
        failure: "Kudarc",
        exceptional: "Kiemelkedő siker",
        partial: "Részleges eredmény",
        disaster: "Katasztrófa",
        raw: "Belső dobás",
        selection: "Véletlen kiválasztás",
        selected: "Kiválasztva",
        lowerIsBetter: "siker, ha a dobás ≤ a küszöbnél",
        higherIsBetter: "siker, ha a dobás ≥ a küszöbnél",
        checkExplanationLower: "Ez a dobás dönti el a műveletet. Akkor sikeres, ha a dobás kisebb vagy egyenlő a küszöbnél.",
        checkExplanationHigher: "Ez a dobás dönti el a műveletet. Akkor sikeres, ha a dobás nagyobb vagy egyenlő a küszöbnél.",
        selectionExplanation: "Ez a dobás több lehetőség közül választ. Nincs siker- vagy kudarcküszöbe.",
        rawSmallExplanation: "Ez a belső dobás kevés lehetőség közül választ vagy egy értéket módosít. Nincs siker- vagy kudarcküszöbe.",
        rawPercentExplanation: "Ez egy belső százalékos dobás. A konzol nem kapott hozzá kifejezett sikerküszöböt.",
        rawExplanation: "Ez a belső dobás a művelet által használt számszerű eltérést állít elő. Nincs kifejezett siker- vagy kudarcküszöbe.",
        channel: "Technikai folyam",
        dayTime: "Rögzítve",
        location: "Hely"
    })
});

setup.Debug.CHANNEL_LABELS = Object.freeze({
    "context-event-trigger": Object.freeze({
        en: "Contextual event trigger", fr: "Déclenchement d’un événement contextuel",
        es: "Activación de un evento contextual", hu: "Környezeti esemény indítása"
    }),
    "infirmary-observation": Object.freeze({
        en: "Infirmary observation", fr: "Observation à l’infirmerie",
        es: "Observación en la enfermería", hu: "Gyengélkedő megfigyelése"
    }),
    "interaction-roll": Object.freeze({
        en: "Interaction resolution", fr: "Résolution de l’interaction",
        es: "Resolución de la interacción", hu: "Interakció eldöntése"
    }),
    "interaction-variation": Object.freeze({
        en: "Interaction score variation", fr: "Variation du score d’interaction",
        es: "Variación de la interacción", hu: "Interakciós pontszám eltérése"
    }),
    "lower-money-amount": Object.freeze({
        en: "Amount of money found", fr: "Montant d’argent trouvé",
        es: "Cantidad de dinero encontrada", hu: "Talált pénz mennyisége"
    }),
    "lower-money-witness": Object.freeze({
        en: "Presence of a witness", fr: "Présence d’un témoin",
        es: "Presencia de un testigo", hu: "Tanú jelenléte"
    }),
    "lower-child-parent-reaction": Object.freeze({
        en: "Parent’s later reaction", fr: "Réaction ultérieure du parent",
        es: "Reacción posterior del progenitor", hu: "A szülő későbbi reakciója"
    }),
    "lower-cat-reward": Object.freeze({
        en: "Reward offered for the cat", fr: "Récompense offerte pour le chat",
        es: "Recompensa por el gato", hu: "A macskáért adott jutalom"
    }),
    "workshops-job-discovery": Object.freeze({
        en: "Spotting temporary work in the workshops", fr: "Repérage d’un petit travail aux ateliers",
        es: "Detección de un trabajo temporal en los talleres", hu: "Alkalmi műhelymunka észlelése"
    }),
    "workshops-job-discovery-selection": Object.freeze({
        en: "Temporary workshop job revealed", fr: "Petit travail des ateliers révélé",
        es: "Trabajo temporal de los talleres revelado", hu: "Felfedett alkalmi műhelymunka"
    }),
    "barracks-recruitment-screening": Object.freeze({
        en: "Sergeant's initial screening", fr: "Premier examen du sergent",
        es: "Primer examen del sargento", hu: "Az őrmester első felmérése"
    })
});

setup.Debug.CHANNEL_EXPLANATIONS = Object.freeze({
    "context-event-trigger": Object.freeze({
        en: "This percentile roll determines whether a contextual event occurs after time advances.",
        fr: "Ce tirage sur cent détermine si un événement contextuel se déclenche après l’écoulement du temps.",
        es: "Esta tirada porcentual determina si ocurre un evento contextual después de que avance el tiempo.",
        hu: "Ez a százalékos dobás dönti el, hogy az idő múlása után elindul-e egy környezeti esemény."
    }),
    "infirmary-observation": Object.freeze({
        en: "This roll determines whether observing the infirmary reveals a patient or a new scene.",
        fr: "Ce tirage détermine si l’observation de l’infirmerie révèle un patient ou une nouvelle scène.",
        es: "Esta tirada determina si observar la enfermería revela a un paciente o una escena nueva.",
        hu: "Ez a dobás dönti el, hogy a gyengélkedő megfigyelése felfed-e egy beteget vagy új jelenetet."
    }),
    "interaction-roll": Object.freeze({
        en: "This is the main roll used to resolve the social interaction against its calculated target.",
        fr: "Il s’agit du jet principal qui résout l’interaction sociale face au seuil calculé.",
        es: "Es la tirada principal que resuelve la interacción social frente al umbral calculado.",
        hu: "Ez a fő dobás, amely a kiszámított küszöb alapján eldönti a társas interakciót."
    }),
    "interaction-variation": Object.freeze({
        en: "This small variation prevents two otherwise identical social evaluations from always having exactly the same score.",
        fr: "Cette petite variation évite que deux évaluations sociales identiques possèdent toujours exactement le même score.",
        es: "Esta pequeña variación evita que dos evaluaciones sociales idénticas tengan siempre exactamente la misma puntuación.",
        hu: "Ez a kis eltérés megakadályozza, hogy két azonos társas értékelés mindig pontosan ugyanazt a pontszámot kapja."
    }),
    "lower-money-amount": Object.freeze({
        en: "This roll determines how many tokens were found.",
        fr: "Ce tirage détermine le nombre de jetons trouvés.",
        es: "Esta tirada determina cuántas fichas se encontraron.",
        hu: "Ez a dobás határozza meg a talált zsetonok számát."
    }),
    "lower-money-witness": Object.freeze({
        en: "This roll determines whether someone witnesses the player taking the found money.",
        fr: "Ce tirage détermine si quelqu’un voit le joueur prendre l’argent trouvé.",
        es: "Esta tirada determina si alguien ve al jugador tomar el dinero encontrado.",
        hu: "Ez a dobás dönti el, hogy valaki látja-e, amint a játékos elveszi a talált pénzt."
    }),
    "lower-child-parent-reaction": Object.freeze({
        en: "This roll determines whether the parent later reacts with gratitude or hostility.",
        fr: "Ce tirage détermine si le parent réagit plus tard avec reconnaissance ou hostilité.",
        es: "Esta tirada determina si el progenitor reacciona más tarde con gratitud u hostilidad.",
        hu: "Ez a dobás dönti el, hogy a szülő később hálával vagy ellenségesen reagál-e."
    }),
    "lower-cat-reward": Object.freeze({
        en: "This roll determines which kind of reward the old woman offers for helping the cat.",
        fr: "Ce tirage détermine le type de récompense offert par la vieille femme pour avoir aidé le chat.",
        es: "Esta tirada determina qué recompensa ofrece la anciana por ayudar al gato.",
        hu: "Ez a dobás határozza meg, milyen jutalmat ad az idős asszony a macska megsegítéséért."
    }),
    "workshops-job-discovery": Object.freeze({
        en: "This percentile roll determines whether the observation reveals one of today’s temporary workshop jobs.",
        fr: "Ce tirage sur cent détermine si l’observation révèle l’un des petits travaux disponibles aujourd’hui aux ateliers.",
        es: "Esta tirada porcentual determina si la observación revela uno de los trabajos temporales de hoy en los talleres.",
        hu: "Ez a százalékos dobás dönti el, hogy a megfigyelés felfedi-e a mai alkalmi műhelymunkák egyikét."
    }),
    "workshops-job-discovery-selection": Object.freeze({
        en: "This roll selects which still-undiscovered temporary workshop job is revealed.",
        fr: "Ce tirage sélectionne lequel des petits travaux des ateliers encore inconnus est découvert.",
        es: "Esta tirada elige cuál de los trabajos temporales aún desconocidos de los talleres se descubre.",
        hu: "Ez a dobás választja ki, melyik eddig ismeretlen alkalmi műhelymunka tárul fel."
    }),
    "barracks-recruitment-screening": Object.freeze({
        en: "This check determines whether the sergeant rejects the candidate immediately or agrees to test their judgement.",
        fr: "Ce test détermine si le sergent refuse immédiatement le candidat ou accepte d’éprouver son jugement.",
        es: "Esta prueba determina si el sargento rechaza al candidato de inmediato o acepta poner a prueba su juicio.",
        hu: "Ez a próba dönti el, hogy az őrmester azonnal elutasítja-e a jelentkezőt, vagy hajlandó próbára tenni az ítélőképességét."
    })
});

setup.Debug.channelExplanation = function (channel) {
    const id = String(channel || "");
    const localized = setup.Debug.CHANNEL_EXPLANATIONS[id];
    if (!localized) return "";
    return localized[setup.Debug.language()] || localized.en || "";
};

setup.Debug.language = function () {
    return typeof setup.getLanguage === "function" ? setup.getLanguage() : "en";
};

setup.Debug.copy = function () {
    return setup.Debug.COPY[setup.Debug.language()] || setup.Debug.COPY.en;
};

setup.Debug.enabled = function () {
    return setup.DEVELOPER_TOOLS === true
        && typeof settings !== "undefined" && settings && settings.soupirDebug === true;
};

setup.Debug.currentDifficultyLabel = function () {
    if (!setup.Difficulty || typeof setup.Difficulty.currentId !== "function") return "";
    const id = setup.Difficulty.currentId();
    const copy = typeof setup.Difficulty.copy === "function" ? setup.Difficulty.copy() : {};
    return copy[id] || id;
};

setup.Debug.cleanLabel = function (value) {
    return String(value || "").replace(/\s+/g, " ").trim().slice(0, 180);
};

setup.Debug.captureContext = function () {
    const context = { day: null, hour: null, minute: null, location: "" };
    try {
        if (setup.WorldState) {
            if (typeof setup.WorldState.currentDay === "function") context.day = Number(setup.WorldState.currentDay()) || null;
            if (typeof setup.WorldState.currentHour === "function") context.hour = Number(setup.WorldState.currentHour());
            if (typeof setup.WorldState.currentMinute === "function") context.minute = Number(setup.WorldState.currentMinute());
            if (typeof setup.WorldState.locationId === "function" && setup.World && typeof setup.World.locationName === "function") {
                context.location = setup.Debug.cleanLabel(setup.World.locationName(setup.WorldState.locationId()));
            }
        }
    } catch (error) {
        /* Debug output must never break gameplay. */
    }
    return context;
};

setup.Debug.beginAction = function (label) {
    if (!setup.Debug.enabled()) return;
    setup.Debug._actionLabel = setup.Debug.cleanLabel(label) || setup.Debug.copy().noAction;
    setup.Debug._actionId += 1;
};

setup.Debug.withRawSuppressed = function (callback) {
    setup.Debug._rawSuppression += 1;
    try {
        return typeof callback === "function" ? callback() : undefined;
    } finally {
        setup.Debug._rawSuppression = Math.max(0, setup.Debug._rawSuppression - 1);
    }
};

setup.Debug.normalizeNumber = function (value) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return null;
    return Math.round(numeric * 10) / 10;
};

setup.Debug.channelLabel = function (channel) {
    const id = String(channel || "");
    const localized = setup.Debug.CHANNEL_LABELS[id];
    if (localized) return localized[setup.Debug.language()] || localized.en || id;
    if (!id || id === "utils-random-int" || id === "gameplay") return setup.Debug.copy().raw;
    return setup.Debug.cleanLabel(id.replace(/[-_]+/g, " ").replace(/^./, character => character.toUpperCase()));
};

setup.Debug.record = function (entry) {
    if (!setup.Debug.enabled() || !entry || typeof entry !== "object") return null;
    const normalized = Object.assign({}, setup.Debug.captureContext(), entry, {
        id: ++setup.Debug._serial,
        actionId: setup.Debug._actionId,
        action: setup.Debug._actionLabel || setup.Debug.copy().noAction,
        difficulty: entry.difficulty || setup.Debug.currentDifficultyLabel()
    });
    setup.Debug._history.push(normalized);
    return normalized;
};

setup.Debug.recordCheck = function (entry) {
    const data = entry && typeof entry === "object" ? entry : {};
    return setup.Debug.record({
        type: "check",
        label: setup.Debug.cleanLabel(data.label || data.action || data.context || "Check"),
        roll: setup.Debug.normalizeNumber(data.roll),
        target: setup.Debug.normalizeNumber(data.target ?? data.chance),
        score: setup.Debug.normalizeNumber(data.score),
        comparison: data.comparison === "gte" ? "gte" : "lte",
        success: Boolean(data.success),
        outcome: String(data.outcome || (data.success ? "success" : "failure")),
        components: data.components && typeof data.components === "object" ? Object.assign({}, data.components) : null,
        difficulty: data.difficulty,
        channel: String(data.channel || "")
    });
};

setup.Debug.ignoreChannel = function (channel) {
    const value = String(channel || "").toLowerCase();
    return !value
        || value === "gameplay"
        || value === "utils-random-int"
        || value === "identifiers"
        || value.includes("character-randomizer")
        || value.includes("bastion-name")
        || value.includes("npc-name")
        || value.includes("schedule")
        || value.includes("cosmetic")
        || value.includes("description");
};

setup.Debug.recordRawRoll = function (entry) {
    if (!setup.Debug.enabled() || setup.Debug._rawSuppression > 0 || !setup.Debug._actionLabel) return null;
    const data = entry && typeof entry === "object" ? entry : {};
    if (setup.Debug.ignoreChannel(data.channel)) return null;
    return setup.Debug.record({
        type: "raw",
        label: setup.Debug.cleanLabel(data.label || setup.Debug.channelLabel(data.channel)),
        roll: setup.Debug.normalizeNumber(data.value),
        minimum: setup.Debug.normalizeNumber(data.minimum),
        maximum: setup.Debug.normalizeNumber(data.maximum),
        channel: String(data.channel || "")
    });
};

setup.Debug.recordChance = function (entry) {
    if (!setup.Debug.enabled() || setup.Debug._rawSuppression > 0 || !setup.Debug._actionLabel) return null;
    const data = entry && typeof entry === "object" ? entry : {};
    if (setup.Debug.ignoreChannel(data.channel)) return null;
    return setup.Debug.recordCheck({
        label: data.label || setup.Debug.channelLabel(data.channel),
        roll: data.roll,
        target: data.chance,
        comparison: "lte",
        success: data.success,
        outcome: data.success ? "success" : "failure",
        channel: String(data.channel || "")
    });
};

setup.Debug.recordSelection = function (entry) {
    const data = entry && typeof entry === "object" ? entry : {};
    return setup.Debug.record({
        type: "selection",
        label: setup.Debug.cleanLabel(data.label || setup.Debug.copy().selection),
        selected: setup.Debug.cleanLabel(data.selected || ""),
        candidates: Array.isArray(data.candidates) ? data.candidates.map(candidate => String(candidate)) : []
    });
};

setup.Debug.outcomeLabel = function (entry) {
    const copy = setup.Debug.copy();
    const outcome = String(entry && entry.outcome || "");
    if (outcome === "exceptional") return copy.exceptional;
    if (outcome === "partial") return copy.partial;
    if (outcome === "disaster") return copy.disaster;
    if (outcome === "failure") return copy.failure;
    if (outcome === "success") return copy.success;
    return entry && entry.success ? copy.success : copy.failure;
};

setup.Debug.outcomeSucceeded = function (entry) {
    return ["exceptional", "success"].includes(String(entry && entry.outcome || ""));
};

setup.Debug.formatComponentName = function (name) {
    return String(name || "")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/^./, character => character.toUpperCase());
};

setup.Debug.explanationFor = function (entry) {
    const copy = setup.Debug.copy();
    const specific = setup.Debug.channelExplanation(entry && entry.channel);
    if (specific) return specific;
    if (entry.type === "check") {
        return entry.comparison === "gte" ? copy.checkExplanationHigher : copy.checkExplanationLower;
    }
    if (entry.type === "selection") return copy.selectionExplanation;
    const minimum = Number(entry.minimum);
    const maximum = Number(entry.maximum);
    if (Number.isFinite(minimum) && Number.isFinite(maximum)) {
        if (minimum === 1 && maximum === 100) return copy.rawPercentExplanation;
        if ((maximum - minimum) <= 12) return copy.rawSmallExplanation;
    }
    return copy.rawExplanation;
};

setup.Debug.clearHistory = function () {
    setup.Debug._history = [];
};

setup.Debug.clearActionLabel = function () {
    setup.Debug._actionLabel = "";
};
