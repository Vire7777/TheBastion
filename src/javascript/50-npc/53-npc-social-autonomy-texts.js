"use strict";

/* Original, language-specific accounts and publicly repeated rumours. */
setup.translations = setup.translations || {};
setup.translations.fr = setup.translations.fr || {};
Object.assign(setup.translations.fr, {
    "npc.autonomy.ask": "Lui demander ce qui s'est pass\u00e9 avec un autre habitant",
    "npc.autonomy.unavailable": "Un haussement d'épaules, et le regard part ailleurs. Soit l'affaire est close pour de bon, soit vous n'en tirerez rien de plus.",
    "npc.autonomy.rumour.loan": "{actor} aurait prêté {amount} jetons à {target}. Prêté, insiste-t-on au comptoir, pas donné.",
    "npc.autonomy.rumour.aid": "Il paraît que {actor} a donné {amount} jetons à {target}. Sans rien demander. C'est ce dernier détail que les gens font répéter.",
    "npc.autonomy.rumour.refusal": "{target} aurait demandé de l'aide à {actor} et n'aurait rien obtenu. Pourquoi ? Chacun a sa théorie, et personne n'était là.",
    "npc.autonomy.rumour.quarrel": "{actor} et {target} auraient eu une dispute. Difficile de savoir sur quoi : les mots se perdent plus vite que l'histoire.",
    "npc.autonomy.rumour.reconcile": "On dit que {actor} et {target} se reparlent. Quant à savoir si c'est pardonné, ceux qui le racontent haussent les épaules.",
    "npc.autonomy.rumour.repayment": "{actor} aurait rendu {amount} jetons à {target}. Voilà au moins une histoire dont le montant semble clair.",
    "npc.autonomy.account.loan.actor": "« J'ai prêté {amount} jetons à {target}. J'aimerais bien être assez riche pour dire que je m'en fiche. Je m'en fiche pas. »",
    "npc.autonomy.account.loan.target": "« J'ai emprunté {amount} jetons à {actor}. Sur le coup, on souffle. Après, on se rappelle qu'emprunter, c'est pas gagner. »",
    "npc.autonomy.account.aid.actor": "« J'ai donné {amount} jetons à {target}. Donné, oui. Tu veux que je te trouve une raison bien compliquée ? »",
    "npc.autonomy.account.aid.target": "« {actor} m'a donné {amount} jetons. Moi, j'attendais la facture, tu vois ? [[actor|Il|Elle]] n'a rien demandé. Rien. Ça me travaille encore. »",
    "npc.autonomy.account.refusal.actor": "« J'ai dit non à {target}. J'avais mes raisons, je peux te les donner. Mais je sais ce que ça fait, un non, quand on vient demander de l'aide. J'en ai reçu. »",
    "npc.autonomy.account.refusal.target": "« J'ai demandé de l'aide à {actor}. Non. C'est vite raconté, hein ? Sur le moment, ça m'a paru plus long. »",
    "npc.autonomy.account.quarrel.actor": "« Avec {target}, ça a monté vite. J'ai fini par répondre au ton plutôt qu'aux mots. Je crois qu'on faisait ça tous les deux. »",
    "npc.autonomy.account.quarrel.target": "« {actor} et moi, ça a chauffé. Je pourrais te raconter une version où je suis parfaitement raisonnable. Elle aurait des trous. »",
    "npc.autonomy.account.reconcile.actor": "« J'ai reparlé à {target}. C'est pas devenu facile d'un coup. On a juste arrêté de faire comme si l'autre n'existait pas. »",
    "npc.autonomy.account.reconcile.target": "« {actor} est [[actor|venu|venue]] parler. J'avais préparé tout un discours dans ma tête. J'en ai dit beaucoup moins. »",
    "npc.autonomy.account.repayment.actor": "« J'ai rendu {amount} jetons à {target}. Ça fait toujours ça de moins à devoir. C'est ce que je me répète quand je regarde ma bourse. »",
    "npc.autonomy.account.repayment.target": "« {actor} m'a rendu {amount} jetons. J'avais dit que j'attendrais. Ça m'a pas empêché de les compter. »"
});
setup.translations.en = setup.translations.en || {};
Object.assign(setup.translations.en, {
    "npc.autonomy.ask": "Ask what happened between them and another resident",
    "npc.autonomy.unavailable": "A shrug, and the eyes drift elsewhere. Either the matter's closed for good, or you won't get anything more out of it.",
    "npc.autonomy.rumour.loan": "{actor} reportedly lent {target} {amount} tokens. Lent, people at the counter insist, not given.",
    "npc.autonomy.rumour.aid": "Apparently {actor} gave {amount} tokens to {target}. Asked for nothing. That last detail is the part people want repeated.",
    "npc.autonomy.rumour.refusal": "{target} reportedly asked {actor} for help and got nothing. Why? Everyone has a theory, and nobody was there.",
    "npc.autonomy.rumour.quarrel": "{actor} and {target} reportedly had a quarrel. Hard to say about what: the words get lost faster than the story.",
    "npc.autonomy.rumour.reconcile": "They say {actor} and {target} are talking again. Whether anything's forgiven, the people telling it just shrug.",
    "npc.autonomy.rumour.repayment": "{actor} reportedly repaid {amount} tokens to {target}. At least the amount seems clear in this story.",
    "npc.autonomy.account.loan.actor": "\"I lent {amount} tokens to {target}. I'd like to be rich enough to say I don't care about them. I do.\"",
    "npc.autonomy.account.loan.target": "\"I borrowed {amount} tokens from {actor}. You breathe easier at first. Then you remember borrowing isn't earning.\"",
    "npc.autonomy.account.aid.actor": "\"I gave {amount} tokens to {target}. Gave, yes. Do you want me to find a very complicated reason?\"",
    "npc.autonomy.account.aid.target": "\"{actor} gave me {amount} tokens. I kept waiting for the bill, you know? Nothing was asked. Nothing. Still gnaws at me.\"",
    "npc.autonomy.account.refusal.actor": "\"I said no to {target}. I had my reasons, I can give you them. But I know what a no feels like when you've come asking for help. I've had a few.\"",
    "npc.autonomy.account.refusal.target": "\"I asked {actor} for help. No. Quick story, isn't it? Felt longer at the time.\"",
    "npc.autonomy.account.quarrel.actor": "\"It got heated fast with {target}. I ended up answering the tone rather than the words. Think we both did.\"",
    "npc.autonomy.account.quarrel.target": "\"{actor} and I had a row. I could tell you a version where I was perfectly reasonable. It would have gaps.\"",
    "npc.autonomy.account.reconcile.actor": "\"I spoke to {target} again. Didn't suddenly become easy. We just stopped pretending the other one didn't exist.\"",
    "npc.autonomy.account.reconcile.target": "\"{actor} came to talk. I'd prepared a whole speech in my head. Said much less of it.\"",
    "npc.autonomy.account.repayment.actor": "\"I paid {target} back {amount} tokens. That's that much less owed. It's what I tell myself when I look in my purse.\"",
    "npc.autonomy.account.repayment.target": "\"{actor} repaid me {amount} tokens. I'd said I'd wait. Didn't stop me counting them.\""
});
setup.translations.es = setup.translations.es || {};
Object.assign(setup.translations.es, {
    "npc.autonomy.ask": "Preguntarle qu\u00e9 ocurri\u00f3 con otro habitante",
    "npc.autonomy.unavailable": "Un encogimiento de hombros, y la mirada se va a otra parte. O el asunto está cerrado, o no vas a sacar nada más.",
    "npc.autonomy.rumour.loan": "Dicen que {actor} le prestó {amount} fichas a {target}. Prestó, insisten en el mostrador, no regaló.",
    "npc.autonomy.rumour.aid": "Por lo visto, {actor} dio {amount} fichas a {target}. Sin pedir nada. Ese último detalle es el que la gente hace repetir.",
    "npc.autonomy.rumour.refusal": "{target} habría pedido ayuda a {actor} sin conseguir nada. ¿Por qué? Cada cual tiene su teoría, y nadie estaba allí.",
    "npc.autonomy.rumour.quarrel": "Al parecer, {actor} y {target} discutieron. Difícil saber por qué: las palabras se pierden antes que la historia.",
    "npc.autonomy.rumour.reconcile": "Dicen que {actor} y {target} vuelven a hablarse. Si hay perdón o no, quienes lo cuentan se encogen de hombros.",
    "npc.autonomy.rumour.repayment": "{actor} habría devuelto {amount} fichas a {target}. Al menos la cantidad parece clara en esta historia.",
    "npc.autonomy.account.loan.actor": "«Le presté {amount} fichas a {target}. Ojalá me sobrara tanto como para decir que me da igual. No me da igual.»",
    "npc.autonomy.account.loan.target": "«Le pedí prestadas {amount} fichas a {actor}. Al principio respiras. Luego te acuerdas de que pedir prestado no es ganar.»",
    "npc.autonomy.account.aid.actor": "«Le di {amount} fichas a {target}. Di, sí. ¿Quieres que busque una razón muy complicada?»",
    "npc.autonomy.account.aid.target": "«{actor} me dio {amount} fichas. Yo esperaba la factura, ¿sabes? No pidió nada. Nada. Todavía le doy vueltas.»",
    "npc.autonomy.account.refusal.actor": "«Le dije que no a {target}. Tenía mis razones, te las puedo dar. Pero sé lo que es un no cuando vienes a pedir ayuda. Me han dado unos cuantos.»",
    "npc.autonomy.account.refusal.target": "«Le pedí ayuda a {actor}. No. Se cuenta rápido, ¿eh? En el momento se me hizo más largo.»",
    "npc.autonomy.account.quarrel.actor": "«Con {target} todo subió de tono enseguida. Acabé respondiendo al tono, no a las palabras. Creo que lo hacíamos los dos.»",
    "npc.autonomy.account.quarrel.target": "«{actor} y yo discutimos. Podría contarte una versión en la que yo fuera perfectamente razonable. Tendría agujeros.»",
    "npc.autonomy.account.reconcile.actor": "«Volví a hablar con {target}. No se hizo fácil de golpe. Solo dejamos de fingir que la otra persona no existía.»",
    "npc.autonomy.account.reconcile.target": "«{actor} vino a hablar. Tenía un discurso entero preparado en la cabeza. Dije mucho menos.»",
    "npc.autonomy.account.repayment.actor": "«Le devolví {amount} fichas a {target}. Eso que ya no debo. Es lo que me repito cuando miro la bolsa.»",
    "npc.autonomy.account.repayment.target": "«{actor} me devolvió {amount} fichas. Había dicho que esperaría. Eso no me impidió contarlas.»"
});
setup.translations.hu = setup.translations.hu || {};
Object.assign(setup.translations.hu, {
    "npc.autonomy.ask": "Megk\u00e9rdezni, mi t\u00f6rt\u00e9nt k\u00f6zte \u00e9s egy m\u00e1sik lak\u00f3 k\u00f6z\u00f6tt",
    "npc.autonomy.unavailable": "Egy vállrándítás, a tekintet máshová fordul. Vagy végleg lezárult az ügy, vagy többet úgysem mondanak róla.",
    "npc.autonomy.rumour.loan": "Állítólag {actor} {amount} zsetont adott kölcsön {target} részére. Kölcsön, hangsúlyozzák a pultnál, nem ajándékba.",
    "npc.autonomy.rumour.aid": "Állítólag {actor} {amount} zsetont adott {target} részére. Nem kért érte semmit. Ezt az utolsó részletet szokták visszakérdezni.",
    "npc.autonomy.rumour.refusal": "Állítólag {target} segítséget kért, de {actor} nem adott semmit. Hogy miért? Mindenkinek van elmélete, csak ott nem volt senki.",
    "npc.autonomy.rumour.quarrel": "A hír szerint {actor} és {target} összevesztek. Hogy min, azt nehéz megmondani: a szavak hamarabb elvesznek, mint a történet.",
    "npc.autonomy.rumour.reconcile": "Azt mondják, {actor} és {target} megint szóba állnak egymással. Hogy megbocsátottak-e, arra a mesélők csak vállat vonnak.",
    "npc.autonomy.rumour.repayment": "Állítólag {actor} visszaadott {amount} zsetont {target} részére. Ebben a történetben legalább az összeg egyértelműnek tűnik.",
    "npc.autonomy.account.loan.actor": "„Adtam {amount} zsetont kölcsön. {target} kapta. Jó lenne olyan gazdagnak lenni, hogy azt mondhassam, nem érdekel. De érdekel.”",
    "npc.autonomy.account.loan.target": "„{actor} adott nekem {amount} zsetont kölcsön. Először fellélegzel. Aztán eszedbe jut, hogy kölcsönt kaptál, nem fizetést.”",
    "npc.autonomy.account.aid.actor": "„{amount} zsetont adtam {target} részére. Adtam, igen. Találjak hozzá valami bonyolult indokot?”",
    "npc.autonomy.account.aid.target": "„{actor} adott nekem {amount} zsetont. Vártam a számlát, érted? Nem kért semmit. Semmit. Azóta is ez jár a fejemben.”",
    "npc.autonomy.account.refusal.actor": "„{target} segítséget kért, én nemet mondtam. Megvoltak az okaim, elmondhatom őket. De tudom, milyen nemet hallani, amikor segítségért mész. Kaptam már párat.”",
    "npc.autonomy.account.refusal.target": "„{actor} segítségét kértem. Nem. Gyorsan el lehet mesélni, ugye? Ott hosszabbnak tűnt.”",
    "npc.autonomy.account.quarrel.actor": "„{target} és én gyorsan belemelegedtünk. A végén már a hangnemre feleltem, nem a szavakra. Szerintem mindketten ezt csináltuk.”",
    "npc.autonomy.account.quarrel.target": "„{actor} és én összevesztünk. Mesélhetnék olyan változatot, amiben én végig józan vagyok. Lenne benne pár lyuk.”",
    "npc.autonomy.account.reconcile.actor": "„{target} és én megint beszéltünk. Nem lett rögtön könnyű. Csak abbahagytuk azt, hogy a másik nem is létezik.”",
    "npc.autonomy.account.reconcile.target": "„{actor} odajött beszélni. A fejemben már egész beszédet készítettem. Sokkal kevesebbet mondtam el belőle.”",
    "npc.autonomy.account.repayment.actor": "„Visszaadtam {amount} zsetont; {target} kapta. Ennyivel kevesebbel tartozom. Ezt mondogatom magamnak, valahányszor belenézek az erszényembe.”",
    "npc.autonomy.account.repayment.target": "„{actor} visszaadott nekem {amount} zsetont. Azt mondtam, várok. Attól még megszámoltam.”"
});

Object.assign(setup.translations.en, {
    "npc.autonomy.rumour.solidarity": "{actor} reportedly backed {target}. Someone mentions an old favour going back to day {reasonDay}. To know for sure, you'd have to ask them.",
    "npc.autonomy.account.solidarity.actor": "\"I backed {target}. On day {reasonDay}, someone did the same for me. Couldn't call it normal when I'm the one getting help and complicated when it's my turn.\"",
    "npc.autonomy.account.solidarity.target": "\"{actor} stood up for me. Thought I knew what I'd say if someone did that. Turned out I had to look for the words.\""
});

Object.assign(setup.translations.fr, {
    "npc.autonomy.rumour.solidarity": "{actor} aurait soutenu {target}. Quelqu'un parle d'un coup de main qui remonterait au jour {reasonDay}. Pour savoir, il faudrait le leur demander.",
    "npc.autonomy.account.solidarity.actor": "« J'ai soutenu {target}. Au jour {reasonDay}, quelqu'un l'avait fait pour moi. J'allais pas trouver ça normal quand c'est moi qui reçois, et compliqué quand c'est mon tour. »",
    "npc.autonomy.account.solidarity.target": "« {actor} a pris ma défense. Je pensais savoir ce que je dirais si quelqu'un faisait ça. En fait, j'ai cherché mes mots. »"
});

Object.assign(setup.translations.es, {
    "npc.autonomy.rumour.solidarity": "Dicen que {actor} apoyó a {target}. Alguien habla de un favor que vendría del día {reasonDay}. Para saberlo, habría que preguntarles.",
    "npc.autonomy.account.solidarity.actor": "«Apoyé a {target}. El día {reasonDay}, alguien lo hizo por mí. No iba a verlo normal cuando me toca recibir y complicado cuando me toca dar.»",
    "npc.autonomy.account.solidarity.target": "«{actor} me defendió. Creía que sabía qué decir si alguien hacía eso. Al final, no encontraba las palabras.»"
});

Object.assign(setup.translations.hu, {
    "npc.autonomy.rumour.solidarity": "Állítólag {actor} kiállt {target} mellett. Valaki egy régi szívességet emleget a {reasonDay}. napról. Biztosat csak tőlük lehetne megtudni.",
    "npc.autonomy.account.solidarity.actor": "„Kiálltam {target} mellett. A {reasonDay}. napon valaki értem is megtette. Nem mondhatom, hogy természetes, amikor én kapok, és bonyolult, amikor rajtam a sor.”",
    "npc.autonomy.account.solidarity.target": "„{actor} megvédett. Azt hittem, tudom, mit mondanék, ha valaki ilyet tenne. Végül csak kerestem a szavakat.”"
});
