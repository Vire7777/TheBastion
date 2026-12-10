"use strict";
/* Four authored voices for known accusations and their fallible aftermath.
 * Alleged abuse of adults only; none of these labels asserts hidden truth. */
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
    "npc.opportunity.title": "An affair among the residents",
    "npc.opportunity.activeCases": "Matters you can still act upon",
    "npc.opportunity.notebookItem": "Day {day} — {target} ({source})",
    "npc.opportunity.status": "Day {day} · What you have: {source}",
    "npc.opportunity.rumour": "A rumour, nothing more",
    "npc.opportunity.testimony": "An involved resident's account",
    "npc.opportunity.verifiedEvidence": "An account checked against tangible traces",
    "npc.opportunity.uncertainEvidence": "An inconclusive search",
    "npc.opportunity.closed": "The matter has moved on. You cannot undo it from this room.",
    "npc.opportunity.noWitness": "You can accuse someone now. But first you might try speaking to the people named.",
    "npc.opportunity.unavailable": "That possibility is no longer available, or you never learned enough.",
    "npc.opportunity.poor": "Your purse cannot bear this. The insects' mash is already getting thinner.",
    "npc.opportunity.action.question": "Ask for their account of what happened",
    "npc.opportunity.action.inspect": "Compare the wage register with the shifts (45 minutes)",
    "npc.opportunity.action.help": "Cover the immediate shortage from your own purse (15 minutes)",
    "npc.opportunity.action.confront": "Confront the superior (30 minutes)",
    "npc.opportunity.action.bargain": "Use the debt for your own gain (30 minutes)",
    "npc.opportunity.action.silence": "Demand tokens to keep quiet about the withheld wages (30 minutes)",
    "npc.opportunity.action.report": "Make a formal accusation (45 minutes)",
    "npc.opportunity.statement.supports": "{name} keeps glancing at the doorway. 'Yes. Something was taken from me. I was there.' The voice shakes. Fear or a lie: from where you stand, there's no telling.",
    "npc.opportunity.statement.denies": "{name} shakes their head. 'You heard wrong. Don't put that on me.' A denial is not proof either.",
    "npc.opportunity.statement.evasive": "{name} stares at the grey paste on the table. 'I have nothing to tell you.' The Hum fills the silence.",
    "npc.opportunity.result.inconclusive": "The figures are smudged and two entries have been overwritten. You cannot say what happened.",
    "npc.opportunity.result.supports": "The recorded shift and the tokens paid do not tally. You now have something more substantial than a voice in a corridor.",
    "npc.opportunity.result.contradicts": "The entries contradict the allegation. Someone may be mistaken, or using the rumour as a weapon.",
    "npc.opportunity.result.help": "You hand over {amount} tokens. The pressure does not vanish, but tonight there may be food.",
    "npc.opportunity.result.silence": "You take {amount} tokens to keep quiet about the wages. The worker is still exposed. The supervisor now knows your price.",
    "npc.opportunity.result.bargain": "You obtain {amount} tokens in exchange for silence. Two residents have watched you choose a side.",
    "npc.opportunity.result.confronted": "For now the pressure lifts. The superior has not forgotten your face.",
    "npc.opportunity.result.threatened": "Your visit does not solve anything. Someone mutters that newcomers should mind their own work.",
    "npc.opportunity.result.upheld": "The complaint is upheld. Whatever can be returned comes out of the superior's purse. Across the room, the superior stares at your face as if learning it by heart.",
    "npc.opportunity.result.wronglyUpheld": "The accusation sticks. Some call it justice; others say an innocent was chosen because the Council needed a culprit.",
    "npc.opportunity.result.dismissed": "They put your complaint aside. The man behind the desk does not even look up.",
    "npc.opportunity.ending.confronted": "They say {actor} has stopped pressing {target}, at least for now.",
    "npc.opportunity.ending.upheld": "The word is that a complaint against {actor} concerning {target} was accepted.",
    "npc.opportunity.ending.wronglyUpheld": "Word is {actor} was sanctioned after a complaint about {target}. Not everyone believes it.",
    "npc.opportunity.ending.dismissed": "They say the Council sent away a complaint involving {actor} and {target}.",
    "npc.opportunity.ending.resistPressure": "They say {target} stood against {actor}'s demands. The shift bell still rang.",
    "npc.opportunity.ending.reportPressure": "Word is that {target} spoke publicly about pressure from {actor}.",
    "npc.opportunity.ending.submitPressure": "It seems {target} yielded to {actor}. Nobody says what it cost."
});
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
    "npc.opportunity.title": "Une affaire entre habitants",
    "npc.opportunity.activeCases": "Affaires sur lesquelles vous pouvez encore agir",
    "npc.opportunity.notebookItem": "Jour {day} — {target} ({source})",
    "npc.opportunity.status": "Jour {day} · Ce que vous savez : {source}",
    "npc.opportunity.rumour": "Une rumeur, rien de plus",
    "npc.opportunity.testimony": "Les paroles d'une personne impliquée",
    "npc.opportunity.verifiedEvidence": "Une version confrontée à des traces matérielles",
    "npc.opportunity.uncertainEvidence": "Des vérifications sans conclusion",
    "npc.opportunity.closed": "L'affaire a suivi son cours. Vous ne pouvez pas la défaire depuis cette pièce.",
    "npc.opportunity.noWitness": "Vous pouvez accuser dès maintenant. Mais vous pourriez d'abord parler aux personnes nommées.",
    "npc.opportunity.unavailable": "C'est trop tard, ou vous n'en savez pas assez.",
    "npc.opportunity.poor": "Votre bourse ne suit pas. Même la pâtée d'insectes se fait rare.",
    "npc.opportunity.action.question": "Demander sa version des faits",
    "npc.opportunity.action.inspect": "Comparer le registre de paie aux horaires (45 minutes)",
    "npc.opportunity.action.help": "Couvrir le manque avec vos propres jetons (15 minutes)",
    "npc.opportunity.action.confront": "Confronter le supérieur (30 minutes)",
    "npc.opportunity.action.bargain": "Tirer profit de la dette (30 minutes)",
    "npc.opportunity.action.silence": "Exiger des jetons pour taire la paie retenue (30 minutes)",
    "npc.opportunity.action.report": "Déposer une accusation officielle (45 minutes)",
    "npc.opportunity.statement.supports": "{name} regarde la porte. « Oui. On m'a pris quelque chose. J'étais là. » La voix tremble. La peur, ou le mensonge : de là où vous êtes, impossible de trancher.",
    "npc.opportunity.statement.denies": "{name} secoue la tête. « Vous avez mal entendu. Ne me mêlez pas à ça. » Un démenti ne prouve rien non plus.",
    "npc.opportunity.statement.evasive": "{name} fixe la pâtée grise. « Je n'ai rien à vous dire. » Le Bourdon remplit le silence.",
    "npc.opportunity.result.inconclusive": "Les chiffres sont tachés ; deux lignes ont été réécrites. Impossible d'établir ce qui s'est passé.",
    "npc.opportunity.result.supports": "Les heures travaillées et les jetons versés ne correspondent pas. Vous tenez mieux qu'une parole glanée dans un couloir.",
    "npc.opportunity.result.contradicts": "Les écritures contredisent l'accusation. Quelqu'un se trompe, ou se sert de la rumeur comme d'une arme.",
    "npc.opportunity.result.help": "Vous donnez {amount} jetons. La pression ne disparaît pas, mais il y aura peut-être à manger ce soir.",
    "npc.opportunity.result.silence": "Vous prenez {amount} jetons pour vous taire sur la paie retenue. L’ouvrier reste à la merci du supérieur, qui connaît désormais votre prix.",
    "npc.opportunity.result.bargain": "Vous obtenez {amount} jetons contre votre silence. Deux habitants ont vu de quel côté vous vous rangiez.",
    "npc.opportunity.result.confronted": "Pour l'instant, la pression cesse. Le supérieur, lui, n'a pas oublié votre visage.",
    "npc.opportunity.result.threatened": "Votre visite ne règle rien. Quelqu'un marmonne que les nouveaux devraient s'occuper de leurs affaires.",
    "npc.opportunity.result.upheld": "La plainte est retenue. Ce qui peut être rendu sort de la bourse du supérieur. En face, le supérieur fixe votre visage comme pour l'apprendre par cœur.",
    "npc.opportunity.result.wronglyUpheld": "L'accusation passe. Certains parlent de justice ; d'autres disent que le Conseil cherchait seulement un coupable.",
    "npc.opportunity.result.dismissed": "On écarte votre plainte. L'homme derrière le bureau ne lève même pas les yeux.",
    "npc.opportunity.ending.confronted": "On raconte que {actor} a cessé de faire pression sur {target}, du moins pour l'instant.",
    "npc.opportunity.ending.upheld": "La rumeur dit qu'une plainte contre {actor}, au sujet de {target}, a été acceptée.",
    "npc.opportunity.ending.wronglyUpheld": "Il paraît que {actor} a écopé d'une sanction après une plainte concernant {target}. Tout le monde n'y croit pas.",
    "npc.opportunity.ending.dismissed": "On dit que le Conseil a renvoyé une plainte impliquant {actor} et {target}.",
    "npc.opportunity.ending.resistPressure": "Il paraît que {target} a résisté aux exigences de {actor}. La cloche des ateliers a tout de même sonné.",
    "npc.opportunity.ending.reportPressure": "On raconte que {target} a dénoncé publiquement les pressions de {actor}.",
    "npc.opportunity.ending.submitPressure": "Il semble que {target} ait cédé à {actor}. Personne ne dit à quel prix."
});
setup.translations.es = setup.translations.es || {};
Object.assign(setup.translations.es, {
    "npc.opportunity.title": "Un asunto entre habitantes",
    "npc.opportunity.activeCases": "Asuntos en los que aún puedes intervenir",
    "npc.opportunity.notebookItem": "Día {day} — {target} ({source})",
    "npc.opportunity.status": "Día {day} · Lo que sabes: {source}",
    "npc.opportunity.rumour": "Un rumor, nada más",
    "npc.opportunity.testimony": "Relato de una persona implicada",
    "npc.opportunity.verifiedEvidence": "Relato contrastado con pruebas materiales",
    "npc.opportunity.uncertainEvidence": "Comprobación sin resultados claros",
    "npc.opportunity.closed": "El asunto ha seguido su curso. Ya no puedes deshacerlo desde aquí.",
    "npc.opportunity.noWitness": "Puedes acusar ya, pero quizá convenga hablar antes con los implicados.",
    "npc.opportunity.unavailable": "Ya es demasiado tarde, o no sabes lo suficiente.",
    "npc.opportunity.poor": "No te quedan fichas para eso. Hasta la papilla de insectos escasea.",
    "npc.opportunity.action.question": "Preguntar por su versión de los hechos",
    "npc.opportunity.action.inspect": "Revisar las nóminas y los turnos (45 minutos)",
    "npc.opportunity.action.help": "Cubrir la falta con tus propias fichas (15 minutos)",
    "npc.opportunity.action.confront": "Enfrentarse al superior (30 minutos)",
    "npc.opportunity.action.bargain": "Sacar provecho de la deuda (30 minutos)",
    "npc.opportunity.action.silence": "Exigir fichas por callar sobre la paga retenida (30 minutos)",
    "npc.opportunity.action.report": "Presentar una acusación formal (45 minutos)",
    "npc.opportunity.statement.supports": "{name} mira hacia la puerta. «Sí. Me quitaron algo. Estuve allí». La voz tiembla. Miedo o mentira: desde donde estás, imposible saberlo.",
    "npc.opportunity.statement.denies": "{name} niega con la cabeza. «Lo has oído mal. No me metas en esto». Una negativa tampoco es una prueba.",
    "npc.opportunity.statement.evasive": "{name} mira la papilla gris. «No tengo nada que contarte». El Zumbido llena el silencio.",
    "npc.opportunity.result.inconclusive": "Las cifras están manchadas y se han reescrito dos líneas. No puedes establecer qué pasó.",
    "npc.opportunity.result.supports": "Las horas anotadas para el turno y las fichas que de verdad se pagaron no coinciden. Ahora tienes algo más sólido que un rumor escuchado en un pasillo.",
    "npc.opportunity.result.contradicts": "Las cuentas contradicen la acusación. Alguien se equivoca o usa el rumor como arma.",
    "npc.opportunity.result.help": "Entregas {amount} fichas. La presión continúa, pero quizá haya comida esta noche.",
    "npc.opportunity.result.silence": "Aceptas {amount} fichas a cambio de callar sobre la paga retenida. El trabajador sigue expuesto y el superior ya conoce tu precio.",
    "npc.opportunity.result.bargain": "Obtienes {amount} fichas a cambio de callar. Dos personas han visto de qué lado estás.",
    "npc.opportunity.result.confronted": "De momento cesa la presión. El superior no ha olvidado tu cara.",
    "npc.opportunity.result.threatened": "Tu visita no arregla nada. Alguien murmura que los recién llegados deberían ocuparse de lo suyo.",
    "npc.opportunity.result.upheld": "La denuncia es aceptada. Lo que se puede devolver sale de la bolsa del superior. Enfrente, el superior te mira la cara como si quisiera aprendérsela de memoria.",
    "npc.opportunity.result.wronglyUpheld": "La acusación prospera. Algunos hablan de justicia; otros creen que el Consejo solo buscaba un culpable.",
    "npc.opportunity.result.dismissed": "Rechazan tu denuncia. El hombre tras la mesa ni siquiera alza la vista.",
    "npc.opportunity.ending.confronted": "Dicen que {actor} dejó de presionar a {target}, al menos por ahora.",
    "npc.opportunity.ending.upheld": "Se comenta que aceptaron una denuncia contra {actor} relacionada con {target}.",
    "npc.opportunity.ending.wronglyUpheld": "Dicen que sancionaron a {actor} tras una denuncia relacionada con {target}. No todos lo creen.",
    "npc.opportunity.ending.dismissed": "Se dice que el Consejo desestimó una denuncia sobre {actor} y {target}.",
    "npc.opportunity.ending.resistPressure": "Cuentan que {target} se resistió a las exigencias de {actor}. La campana volvió a sonar.",
    "npc.opportunity.ending.reportPressure": "Corre la voz de que {target} denunció públicamente las presiones de {actor}.",
    "npc.opportunity.ending.submitPressure": "Parece que {target} cedió ante {actor}. Nadie cuenta a qué precio."
});
setup.translations.hu = setup.translations.hu || {};
Object.assign(setup.translations.hu, {
    "npc.opportunity.title": "Egy ügy a lakók között",
    "npc.opportunity.activeCases": "Ügyek, amelyekben még közbeléphetsz",
    "npc.opportunity.notebookItem": "{day}. nap — {target} ({source})",
    "npc.opportunity.status": "{day}. nap · Amit tudsz: {source}",
    "npc.opportunity.rumour": "Puszta szóbeszéd",
    "npc.opportunity.testimony": "Egy érintett lakó vallomása",
    "npc.opportunity.verifiedEvidence": "Tárgyi nyomokkal összevetett vallomás",
    "npc.opportunity.uncertainEvidence": "Bizonytalan ellenőrzés",
    "npc.opportunity.closed": "Az ügy továbbhaladt. Innen már nem fordíthatod vissza.",
    "npc.opportunity.noWitness": "Már most is vádaskodhatsz, de talán jobb lenne előbb beszélni az érintettekkel.",
    "npc.opportunity.unavailable": "Már késő, vagy nem tudsz eleget róla.",
    "npc.opportunity.poor": "Erre nincs elég zsetonod. Még a rovarpép is fogyóban van.",
    "npc.opportunity.action.question": "Megkérdezni, ő hogyan emlékszik a történtekre",
    "npc.opportunity.action.inspect": "Összevetni a bérjegyzéket a műszakokkal (45 perc)",
    "npc.opportunity.action.help": "Saját zsetonjaiddal pótolni a hiányt (15 perc)",
    "npc.opportunity.action.confront": "Szembesíteni a felettest (30 perc)",
    "npc.opportunity.action.bargain": "Hasznot húzni a tartozásból (30 perc)",
    "npc.opportunity.action.silence": "Zsetonokat követelni a visszatartott bér elhallgatásáért (30 perc)",
    "npc.opportunity.action.report": "Hivatalos feljelentést tenni (45 perc)",
    "npc.opportunity.statement.supports": "{name} az ajtóra pillant. „Igen. Elvettek tőlem valamit. Ott voltam.” A hang remeg. Félelem vagy hazugság: innen nem lehet eldönteni.",
    "npc.opportunity.statement.denies": "{name} megrázza a fejét. „Rosszul hallottad. Ne keverj bele!” A tagadás sem bizonyíték.",
    "npc.opportunity.statement.evasive": "{name} a szürke pépet nézi. „Nincs mit mondanom.” A Mélyzúgás tölti ki a csendet.",
    "npc.opportunity.result.inconclusive": "A számok maszatosak, két sort átírtak. Nem tudod megállapítani, mi történt.",
    "npc.opportunity.result.supports": "A műszakok és a kifizetett zsetonok nem egyeznek. Ez már több, mint egy folyosói pletyka. Végre kézzelfogható nyomot találtál, amely többet jelent a folyosón elejtett szavaknál.",
    "npc.opportunity.result.contradicts": "A feljegyzések ellentmondanak a vádnak. Valaki téved, vagy fegyverként használja a pletykát.",
    "npc.opportunity.result.help": "Átadsz {amount} zsetont. A nyomás nem szűnik meg, de talán lesz mit enni este.",
    "npc.opportunity.result.silence": "Elfogadsz {amount} zsetont, hogy hallgass a visszatartott bérről. A munkás továbbra is kiszolgáltatott; a felettes most már tudja, mennyiért hallgatsz.",
    "npc.opportunity.result.bargain": "{amount} zsetont kapsz a hallgatásodért. Ketten is látták, melyik oldalt választottad.",
    "npc.opportunity.result.confronted": "Egyelőre enyhül a nyomás. A felettes nem felejtette el az arcodat.",
    "npc.opportunity.result.threatened": "A látogatásod nem old meg semmit. Valaki morog, hogy az újak maradjanak a saját dolguknál.",
    "npc.opportunity.result.upheld": "Helyt adnak a panasznak. Ami visszajár, a felettes erszényéből kerül elő. A felettes közben úgy bámulja az arcodat, mintha meg akarná jegyezni.",
    "npc.opportunity.result.wronglyUpheld": "A vádnak helyt adnak. Egyesek igazságról beszélnek; mások szerint a Tanácsnak csak bűnbak kellett.",
    "npc.opportunity.result.dismissed": "Félreteszik a panaszodat. Az asztal mögötti férfi fel sem néz.",
    "npc.opportunity.ending.confronted": "Azt mondják, {actor} egyelőre nem fenyegeti tovább {target} személyt.",
    "npc.opportunity.ending.upheld": "Úgy hírlik, elfogadták a {actor} elleni panaszt {target} ügyében.",
    "npc.opportunity.ending.wronglyUpheld": "A pletyka szerint {actor} büntetést kapott {target} ügyében. Nem mindenki hiszi el.",
    "npc.opportunity.ending.dismissed": "A Tanács állítólag elutasította a {actor} és {target} ügyében tett panaszt.",
    "npc.opportunity.ending.resistPressure": "Azt beszélik, {target} szembeszállt {actor} követeléseivel. A műszakharang azért megszólalt.",
    "npc.opportunity.ending.reportPressure": "Úgy hírlik, {target} nyilvánosan beszélt {actor} fenyegetéseiről.",
    "npc.opportunity.ending.submitPressure": "Állítólag {target} engedett {actor} nyomásának. Az árat senki sem említi."
});

/* v232 — contextual leads, independent answers and old favours. */
Object.assign(setup.translations.en, {
    "npc.opportunity.trace": "People talked about it near {location}. The ones involved may be elsewhere by now.",
    "npc.opportunity.tryAgain": "Someone has refused to talk. You may ask another involved resident, or return another day.",
    "npc.opportunity.action.questionAbout": "Ask about the incident involving {name}",
    "npc.opportunity.action.redeem": "Pay part of their real debt (15 minutes)",
    "npc.opportunity.action.mediate": "Try to reconcile the two residents (30 minutes)",
    "npc.opportunity.action.remember": "Ask about the help you offered earlier",
    "npc.opportunity.result.redeemed": "You pay {amount} tokens towards the debt. The creditor counts the tokens again, crosses out a figure and writes a smaller one. Nobody thanks you.",
    "npc.opportunity.result.mediated": "They speak again, cautiously. The quarrel has not been forgotten, but each is less ready to strike.",
    "npc.opportunity.result.mediationFailed": "They listen just long enough to say no. On the way out, each takes care not to pass near the other.",
    "npc.opportunity.memory.help": "“That day, you left {amount} tokens in my hand. I did not understand why.” A long pause. “I managed another week.”",
    "npc.opportunity.memory.wary": "“That day. {amount} tokens.” The resident remembers the sum exactly. “Are you here to collect something now?”"
});

/* v232 — contextual leads, independent answers and old favours. */
Object.assign(setup.translations.fr, {
    "npc.opportunity.trace": "On en a parlé du côté de {location}. Depuis, les gens concernés ont pu aller ailleurs.",
    "npc.opportunity.tryAgain": "Une personne n’a rien voulu dire. Vous pouvez parler à l’autre, ou revenir un autre jour.",
    "npc.opportunity.action.questionAbout": "L’interroger sur l’affaire concernant {name}",
    "npc.opportunity.action.redeem": "Rembourser une partie de sa véritable dette (15 minutes)",
    "npc.opportunity.action.mediate": "Tenter de réconcilier les deux habitants (30 minutes)",
    "npc.opportunity.action.remember": "Lui reparler de l’aide que vous lui avez apportée",
    "npc.opportunity.result.redeemed": "Vous payez {amount} jetons sur la dette. Le créancier recompte les jetons, raye un chiffre et en écrit un plus petit. Personne ne vous dit merci.",
    "npc.opportunity.result.mediated": "Ils se reparlent, avec prudence. Rien n’est oublié, mais les mains se desserrent un peu.",
    "npc.opportunity.result.mediationFailed": "Ils vous écoutent juste le temps de dire non. En repartant, chacun prend soin de ne pas passer près de l'autre.",
    "npc.opportunity.memory.help": "« Ce jour-là, vous m’avez mis {amount} jetons dans la main. Je ne savais pas pourquoi. » Un silence. « J’ai tenu une semaine de plus. »",
    "npc.opportunity.memory.wary": "« Ce jour-là. {amount} jetons. » La somme est restée gravée. « Vous venez les réclamer, maintenant ? »"
});

/* v232 — contextual leads, independent answers and old favours. */
Object.assign(setup.translations.es, {
    "npc.opportunity.trace": "Se habló de esto cerca de {location}. Los implicados pueden estar ya en otra parte.",
    "npc.opportunity.tryAgain": "Una persona evitó responder. Puedes preguntar a la otra o volver otro día.",
    "npc.opportunity.action.questionAbout": "Preguntarle por el asunto relacionado con {name}",
    "npc.opportunity.action.redeem": "Pagar parte de la deuda real (15 minutos)",
    "npc.opportunity.action.mediate": "Intentar reconciliar a los dos habitantes (30 minutos)",
    "npc.opportunity.action.remember": "Preguntar por la ayuda que le prestaste",
    "npc.opportunity.result.redeemed": "Pagas {amount} fichas de la deuda. El acreedor vuelve a contar las fichas, tacha una cifra y escribe otra más pequeña. Nadie te da las gracias.",
    "npc.opportunity.result.mediated": "Vuelven a hablar, con cautela. No han olvidado la pelea, pero al menos se escuchan.",
    "npc.opportunity.result.mediationFailed": "Te escuchan justo lo necesario para decir que no. Al irse, cada uno se cuida de no pasar cerca del otro.",
    "npc.opportunity.memory.help": "«Aquel día me dejaste {amount} fichas en la mano. No entendí por qué». Calla un momento. «Pude aguantar otra semana».",
    "npc.opportunity.memory.wary": "«Aquel día. {amount} fichas». Recuerda la cantidad exacta. «¿Has venido a cobrártelas?»."
});

/* v232 — contextual leads, independent answers and old favours. */
Object.assign(setup.translations.hu, {
    "npc.opportunity.trace": "{location} közelében beszéltek róla. Az érintettek azóta máshol is lehetnek.",
    "npc.opportunity.tryAgain": "Valaki nem akart válaszolni. Megkérdezheted a másik érintettet, vagy másnap újra próbálkozhatsz.",
    "npc.opportunity.action.questionAbout": "Rákérdezni {name} ügyére",
    "npc.opportunity.action.redeem": "A valódi tartozás egy részének kifizetése (15 perc)",
    "npc.opportunity.action.mediate": "Megpróbálni kibékíteni a két lakót (30 perc)",
    "npc.opportunity.action.remember": "Rákérdezni a korábbi segítségedre",
    "npc.opportunity.result.redeemed": "{amount} zsetont fizetsz a tartozásból. A hitelező újraszámolja a zsetonokat, áthúz egy számot, és kisebbet ír mellé. Senki sem mond köszönetet.",
    "npc.opportunity.result.mediated": "Újra szóba állnak egymással, óvatosan. A veszekedést nem feledték, de valamelyest enyhült a harag.",
    "npc.opportunity.result.mediationFailed": "Épp addig hallgatnak meg, amíg nemet mondanak. Távozáskor mindketten ügyelnek, hogy messze elkerüljék a másikat.",
    "npc.opportunity.memory.help": "„Azon a napon {amount} zsetont adott a kezembe. Nem értettem, miért.” Hallgat egy sort. „Még egy hetet kibírtam.”",
    "npc.opportunity.memory.wary": "„Arra a napra még mindig tisztán emlékszem. {amount} zseton volt.” A lakó egy pillanatig sem bizonytalan az összegben. „Most azért jött, hogy valamit visszaköveteljen?”"
});

Object.assign(setup.translations.en, {
    "npc.opportunity.statement.loan.supports": "{name} counts invisible tokens on the table. “Yes, {other} and I made an agreement. I cannot say what it will cost us.”",
    "npc.opportunity.statement.quarrel.supports": "{name} grips the table. “We shouted at each other, {other} and I. There were witnesses, not judges.”",
    "npc.opportunity.statement.bedThreat.supports": "{name} lowers their voice. “{other} can take back the bunk. I have nowhere agreed to sleep after that.”",
    "npc.opportunity.statement.secretThreat.supports": "{name} watches the door. “{other} knows something about me. And uses it. Don't ask me what.”"
});

Object.assign(setup.translations.fr, {
    "npc.opportunity.statement.loan.supports": "{name} compte des jetons imaginaires sur la table. « Oui, {other} et moi avons conclu un marché. Je ne sais pas ce qu’il va nous coûter. »",
    "npc.opportunity.statement.quarrel.supports": "{name} agrippe la table. « On s’est crié dessus, {other} et moi. Il y avait des témoins, pas des juges. »",
    "npc.opportunity.statement.bedThreat.supports": "{name} baisse la voix. « {other} peut me reprendre la couche. Après, je n’ai nulle part où dormir. »",
    "npc.opportunity.statement.secretThreat.supports": "{name} surveille la porte. « {other} sait quelque chose sur moi. Et s'en sert. Ne me demandez pas quoi. »"
});

Object.assign(setup.translations.es, {
    "npc.opportunity.statement.loan.supports": "{name} cuenta fichas imaginarias sobre la mesa. «Sí, {other} y yo llegamos a un acuerdo. No sé cuánto nos costará».",
    "npc.opportunity.statement.quarrel.supports": "{name} se agarra a la mesa. «Nos gritamos, {other} y yo. Había testigos, pero ningún juez».",
    "npc.opportunity.statement.bedThreat.supports": "{name} baja la voz. «{other} puede quitarme la cama. Después no tengo dónde dormir».",
    "npc.opportunity.statement.secretThreat.supports": "{name} mira hacia la puerta. «{other} sabe algo de mí. Y lo usa. No preguntes qué»."
});

Object.assign(setup.translations.hu, {
    "npc.opportunity.statement.loan.supports": "{name} képzeletbeli zsetonokat számol az asztalon. „Igen, {other} és én megállapodtunk. Még nem tudom, mibe kerül nekünk.”",
    "npc.opportunity.statement.quarrel.supports": "{name} belekapaszkodik az asztalba. „{other} és én ordítottunk egymással. Tanúk voltak, bírók nem.”",
    "npc.opportunity.statement.bedThreat.supports": "{name} lehalkítja a hangját. „{other} visszaveheti az ágyat. Utána nincs hol aludnom.”",
    "npc.opportunity.statement.secretThreat.supports": "{name} az ajtót lesi. „{other} tud rólam valamit. És zsarol vele. Ne kérdezze, hogy mit.”"
});

/* Context-sensitive gratitude and local interpretations. */
Object.assign(setup.translations.en = setup.translations.en || {}, {
  "npc.opportunity.result.debtCleared": "You pay {amount} tokens and clear the entire debt. The creditor has been paid; the hold over the debtor is gone. Whether anyone thanks you is another matter.",
  "npc.opportunity.action.redeem": "Pay as much of the real debt as you can (15 minutes)",
  "npc.lived.redeem.target.turning": "“I thought that debt would keep growing until I had nothing left. You settled it. I can breathe again, and I have not forgotten.”",
  "npc.lived.redeem.target.turning.alt1": "“I remember that day. You cleared what I owed. You cannot imagine what it meant to wake up without that weight.”",
  "npc.lived.redeem.target.turning.alt2": "“That debt was going to crush me. You took it away. I cannot promise to repay you, but I remember.”",
  "npc.lived.redeem.target.material": "“You helped pay my debt. It did not fix everything, but I was able to breathe for a while.”",
  "npc.lived.redeem.target.material.alt1": "“Those {amount} tokens toward my debt mattered. There is still work to do, but thank you.”",
  "npc.lived.help.target.turning": "“I had nothing that night. Those {amount} tokens kept me going. I still think about it.”",
  "npc.lived.help.target.turning.alt1": "“You probably thought it was a small gift. For me it came at the only moment I couldn't get through alone.”",
  "npc.lived.help.target.material": "“When I was short of food, you helped me. I remember.”",
  "npc.lived.help.target.material.alt1": "“Thank you for that money. It arrived at a difficult time.”",
  "npc.lived.gossip.help.friendly": "“I heard you helped {name}. They're close to me. Maybe I was wrong about you.”",
  "npc.lived.gossip.help.friendly.alt1": "“{name} told me what you did. I wasn't there, but I'm glad someone helped.”",
  "npc.lived.gossip.help.hostile": "“Why did you help {name}? You have no idea what that person has done.”",
  "npc.lived.gossip.help.hostile.alt1": "“Someone said you helped {name}. I wouldn't have bothered. That's your business, I suppose.”",
  "npc.lived.gossip.help.reserved": "“I heard you helped {name}. It's the sort of story people repeat. I don't know you well enough to judge.”",
  "npc.lived.gossip.help.reserved.alt1": "“{name} mentioned a favour you did. I only heard their version.”",
  "npc.lived.gossip.redeem.friendly": "“{name} told me you settled their debt. I never expected anyone to do that for them.”",
  "npc.lived.gossip.redeem.friendly.alt1": "“I know {name}. They said you got them out of a bad debt. That changes what they can do next.”",
  "npc.lived.gossip.redeem.hostile": "“They say you paid {name}'s debt. You know exactly who you put back on their feet?”",
  "npc.lived.gossip.redeem.hostile.alt1": "“You rescued {name} from a debt? You'll regret that kindness.”",
  "npc.lived.gossip.redeem.reserved": "“I heard you paid what {name} owed. I wasn't there, so I won't pretend I know the whole story.”",
  "npc.lived.gossip.redeem.reserved.alt1": "“They say {name} no longer owes that money, thanks to you. That's what I heard.”"
});

/* Context-sensitive gratitude and local interpretations. */
Object.assign(setup.translations.fr = setup.translations.fr || {}, {
  "npc.opportunity.result.debtCleared": "Vous payez {amount} jetons et soldez la dette entière. Le créancier est payé : il n'a plus ce moyen de pression. La gratitude, elle, ne se commande pas.",
  "npc.opportunity.action.redeem": "Payer autant que possible sur la véritable dette (15 minutes)",
  "npc.lived.redeem.target.turning": "« Je croyais que cette dette finirait par tout m'enlever. Tu l'as réglée. Je peux enfin respirer. Je ne l'ai pas oublié. »",
  "npc.lived.redeem.target.turning.alt1": "« Je me souviens de ce jour-là. Tu as effacé ce que je devais. Tu n'imagines pas ce que c'était de se réveiller sans ce poids. »",
  "npc.lived.redeem.target.turning.alt2": "« Cette dette allait m'écraser. Tu m'en as libéré. Je ne peux pas te promettre de te rendre la pareille, mais je m'en souviens. »",
  "npc.lived.redeem.target.material": "« Tu m'as aidé à rembourser. Ce n'est pas fini, mais j'ai pu souffler un peu. »",
  "npc.lived.redeem.target.material.alt1": "« Tes {amount} jetons ont vraiment compté. Il reste une dette, mais merci. »",
  "npc.lived.help.target.turning": "« Ce soir-là, je n'avais rien. Ces {amount} jetons m'ont permis de tenir. J'y pense encore. »",
  "npc.lived.help.target.turning.alt1": "« Tu pensais peut-être faire un petit geste. Pour moi, c'est arrivé au seul moment où je ne pouvais plus m'en sortir. »",
  "npc.lived.help.target.material": "« Quand je n'avais presque plus de quoi manger, tu m'as aidé. Je m'en souviens. »",
  "npc.lived.help.target.material.alt1": "« Merci pour cet argent. Il est arrivé à un mauvais moment de ma vie, et ça a compté. »",
  "npc.lived.gossip.help.friendly": "« J'ai entendu dire que tu as aidé {name}. C'est quelqu'un qui compte pour moi. Je m'étais peut-être trompé sur toi. »",
  "npc.lived.gossip.help.friendly.alt1": "« {name} m'a raconté ce que tu as fait. Je n'étais pas là, mais je suis content que quelqu'un ait aidé. »",
  "npc.lived.gossip.help.hostile": "« Pourquoi tu as aidé {name} ? Tu ne sais donc pas ce que cette personne a fait ? »",
  "npc.lived.gossip.help.hostile.alt1": "« On m'a dit que tu as aidé {name}. Moi, je n'aurais pas levé le petit doigt. Enfin, c'est ton affaire. »",
  "npc.lived.gossip.help.reserved": "« Il paraît que tu as aidé {name}. Les gens en parlent. Je ne te connais pas assez pour juger. »",
  "npc.lived.gossip.help.reserved.alt1": "« {name} a parlé d'un service que tu lui as rendu. Je n'ai entendu que sa version. »",
  "npc.lived.gossip.redeem.friendly": "« {name} m'a dit que tu as payé sa dette. Je ne pensais pas qu'on ferait ça pour cette personne. »",
  "npc.lived.gossip.redeem.friendly.alt1": "« Je connais {name}. Il paraît que tu l'as sorti d'une dette écrasante. Cela change bien des choses pour cette personne. »",
  "npc.lived.gossip.redeem.hostile": "« On raconte que tu as payé la dette de {name}. Tu sais au moins qui tu viens de remettre sur pied ? »",
  "npc.lived.gossip.redeem.hostile.alt1": "« Tu as sorti {name} de ses dettes ? Tu regretteras cette générosité. »",
  "npc.lived.gossip.redeem.reserved": "« J'ai entendu que tu as réglé ce que devait {name}. Je n'étais pas là, je ne vais pas faire semblant de tout savoir. »",
  "npc.lived.gossip.redeem.reserved.alt1": "« Il paraît que {name} ne doit plus cet argent grâce à toi. C'est ce qu'on m'a raconté. »"
});

/* Context-sensitive gratitude and local interpretations. */
Object.assign(setup.translations.es = setup.translations.es || {}, {
  "npc.opportunity.result.debtCleared": "Pagas {amount} fichas y saldas toda la deuda. El acreedor cobra y pierde ese medio de presión. Nadie puede exigirte gratitud.",
  "npc.opportunity.action.redeem": "Pagar todo lo que puedas de la deuda real (15 minutos)",
  "npc.lived.redeem.target.turning": "«Creía que esa deuda acabaría por quitarme lo poco que tenía. Tú la saldaste. Puedo respirar de nuevo. No lo he olvidado».",
  "npc.lived.redeem.target.turning.alt1": "«Recuerdo aquel día. Liquidaste lo que debía. No sabes lo que significa despertar sin ese peso».",
  "npc.lived.redeem.target.turning.alt2": "«Esa deuda iba a hundirme. Me libraste de ella. Quizá no pueda devolverte el favor, pero lo recuerdo».",
  "npc.lived.redeem.target.material": "«Me ayudaste a pagar parte de la deuda. No se terminó todo, pero pude respirar».",
  "npc.lived.redeem.target.material.alt1": "«Aquellas {amount} fichas para la deuda importaron mucho. Aún queda algo pendiente. Gracias».",
  "npc.lived.help.target.turning": "«Aquella noche no tenía nada. Esas {amount} fichas me permitieron aguantar. Aún lo recuerdo».",
  "npc.lived.help.target.turning.alt1": "«Tal vez pensaste que solo era un pequeño regalo. Para mí llegó justo en el único momento en que ya no podía salir adelante sin ayuda».",
  "npc.lived.help.target.material": "«Cuando casi no tenía comida me ayudaste. Me acuerdo».",
  "npc.lived.help.target.material.alt1": "«Gracias por aquel dinero. Lo necesitaba de verdad».",
  "npc.lived.gossip.help.friendly": "«Me dijeron que ayudaste a {name}. Es alguien cercano a mí. Quizá te juzgué mal».",
  "npc.lived.gossip.help.friendly.alt1": "«{name} me contó lo que hiciste. Yo no estaba allí, pero me alegra».",
  "npc.lived.gossip.help.hostile": "«¿Por qué ayudaste a {name}? No tienes ni idea de quién es».",
  "npc.lived.gossip.help.hostile.alt1": "«Dicen que ayudaste a {name}. Yo no habría movido un dedo. Tú sabrás».",
  "npc.lived.gossip.help.reserved": "«He oído que ayudaste a {name}. Es una de esas historias que la gente repite, pero yo no te conozco lo suficiente como para juzgar».",
  "npc.lived.gossip.help.reserved.alt1": "«{name} mencionó un favor tuyo. Solo conozco su versión».",
  "npc.lived.gossip.redeem.friendly": "«{name} me contó que pagaste su deuda. Nunca habría esperado algo así».",
  "npc.lived.gossip.redeem.friendly.alt1": "«Conozco bien a {name}. Me contó que le ayudaste a salir de una deuda terrible y que ahora tiene otra oportunidad».",
  "npc.lived.gossip.redeem.hostile": "«¿Pagaste la deuda de {name}? No sabes a quién acabas de ayudar».",
  "npc.lived.gossip.redeem.hostile.alt1": "«¿Salvaste de la deuda a {name}? Ya te arrepentirás».",
  "npc.lived.gossip.redeem.reserved": "«Oí que pagaste lo que debía {name}. No estaba allí, así que no sé todos los detalles».",
  "npc.lived.gossip.redeem.reserved.alt1": "«Dicen que {name} ya no debe ese dinero gracias a ti. Eso es lo que me han contado; yo no estuve allí para verlo»."
});

/* Context-sensitive gratitude and local interpretations. */
Object.assign(setup.translations.hu = setup.translations.hu || {}, {
  "npc.opportunity.result.debtCleared": "{amount} zsetont fizetsz, és kiegyenlíted a teljes tartozást. A hitelező megkapta a pénzét, elvesztette a nyomásgyakorlás eszközét. A hálát nem lehet megkövetelni.",
  "npc.opportunity.action.redeem": "A valódi tartozásból annyit fizetni, amennyit tudsz (15 perc)",
  "npc.lived.redeem.target.turning": "„Azt hittem, ez az adósság mindent elvesz tőlem. Te kifizetted. Végre fellélegezhetek, és ezt nem felejtettem el.”",
  "npc.lived.redeem.target.turning.alt1": "„Emlékszem arra a napra. Kifizetted, amivel tartoztam. El sem tudod képzelni, mit jelentett teher nélkül ébredni.”",
  "npc.lived.redeem.target.turning.alt2": "„Az az adósság tönkretett volna. Te kihúztál belőle. Nem ígérhetem, hogy viszonzom, de emlékszem.”",
  "npc.lived.redeem.target.material": "„Segítettél törleszteni. Nem oldódott meg minden, de kaptam egy kis levegőt.”",
  "npc.lived.redeem.target.material.alt1": "„Az a {amount} zseton valóban sokat segített az adósságomon. Még mindig van mit visszafizetnem, de nagyon köszönöm neked.”",
  "npc.lived.help.target.turning": "„Aznap este semmim sem volt. Az a {amount} zseton segített túlélni. Még ma is gondolok rá.”",
  "npc.lived.help.target.turning.alt1": "„Talán neked apróság volt. Nekem éppen akkor érkezett, amikor már nem bírtam tovább.”",
  "npc.lived.help.target.material": "„Amikor majdnem elfogyott az ételem, segítettél. Emlékszem rá.”",
  "npc.lived.help.target.material.alt1": "„Köszönöm azt a pénzt. Nagyon rosszkor voltam, sokat jelentett.”",
  "npc.lived.gossip.help.friendly": "„Hallottam, hogy segítettél {name} embernek. Közel áll hozzám. Talán rosszul ítéltelek meg.”",
  "npc.lived.gossip.help.friendly.alt1": "„{name} elmesélte, mit tettél. Nem voltam ott, de örülök, hogy segített valaki.”",
  "npc.lived.gossip.help.hostile": "„Miért segítettél {name} embernek? Fogalmad sincs, mit tett korábban.”",
  "npc.lived.gossip.help.hostile.alt1": "„Azt beszélik, hogy segítettél {name} embernek. Én a kisujjamat sem mozdítottam volna. Te tudod.”",
  "npc.lived.gossip.help.reserved": "„Hallottam, hogy segítettél {name} embernek. Beszélnek róla, de én nem voltam ott.”",
  "npc.lived.gossip.help.reserved.alt1": "„{name} említett egy szívességet. Csak az ő változatát hallottam.”",
  "npc.lived.gossip.redeem.friendly": "„{name} mesélte, hogy kifizetted a tartozását. Nem hittem volna, hogy bárki megteszi.”",
  "npc.lived.gossip.redeem.friendly.alt1": "„Ismerem {name} történetét. Azt mondják, segítettél megszabadulni egy súlyos tartozástól. Ez sok mindent megváltoztathat.”",
  "npc.lived.gossip.redeem.hostile": "„Kifizetted {name} tartozását? Tudod egyáltalán, kit segítettél ki?”",
  "npc.lived.gossip.redeem.hostile.alt1": "„Kimentetted {name} személyt az adósságból? Meg fogod bánni.”",
  "npc.lived.gossip.redeem.reserved": "„Azt hallottam, hogy kifizetted {name} tartozását. Nem voltam ott, nem ismerem az egész történetet.”",
  "npc.lived.gossip.redeem.reserved.alt1": "„Azt beszélik, hogy {name} már nem tartozik, neked köszönhetően.”"
});
