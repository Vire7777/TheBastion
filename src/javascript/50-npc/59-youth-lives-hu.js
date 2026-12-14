"use strict";

/* Hungarian texts for 59-youth-lives.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

{
    const COPY = {
        hu: {
            ask: "Megkérdezni, hogyan jön ki a többi fiatallal",
            noNews: "„A többiekről? Ma semmi újság. Vagy legalábbis semmi, ami rád tartozna.”",
            "none.0": "„Megcsináljuk a munkát, aztán hazamegyünk. Nincs mit mesélni.”",
            "none.1": "„Van, amikor mindenki magában marad. Ma nekem is jobb így.”",
            "none.2": "„Néha összejövünk, csak mi. Az a miénk.”",
            "account.begin.sharedWork.actor": "„{when} {other} nem látta a végét, úgyhogy átvállaltam a munka felét. Ketten gyorsan ment.”",
            "account.begin.sharedWork.target": "„{when} lemaradtam. {other} kérés nélkül besegített. Ezt nem felejtem el.”",
            "account.begin.welcome.actor": "„{when} helyet csináltam {other} számára, aki épp akkor érkezett. A többiek húzták a szájukat. Hát, ez van.”",
            "account.begin.welcome.target": "„Épp csak megérkeztem, senkit sem ismertem. {when} {other} helyet csinált nekem a padon. Apróság, de számít.”",
            "account.begin.blame.actor": "„{when} elrontottunk egy munkát, és azt mondtam, {other} hibája. Tudom, mit mondtam, nem kell ismételni.”",
            "account.begin.blame.target": "„{when} {other} mindenkinek azt mondta, hogy elrontottam a munkát. Nem igaz. De persze mindig {other} szavára hallgatnak.”",
            "account.begin.exclude.actor": "„{when} nemet mondtam, amikor {other} be akart állni a munkacsoportunkba. Elegen voltunk már. Legalábbis ezt mondtam.”",
            "account.begin.exclude.target": "„Épp csak megérkeztem, {whenLower} volt. {other} értésemre adta, hogy a csoport betelt. Legalábbis nekem.”",
            "account.outcome.returnedHelp.actor": "„Egyszer segítettem {other} munkájában. Azóta kölcsönös: egyszer én, másszor ő.”",
            "account.outcome.returnedHelp.target": "„Az első közös munka óta {other} és én egy csapat vagyunk. Ketten kevesebbet morgunk.”",
            "account.outcome.reconcile.actor": "„{other}? Vele csúnyán bántam. Most már szóba állunk egymással. Nem sokat, de mégis.”",
            "account.outcome.reconcile.target": "„Azok után, amit {other} velem művelt, azt hittem, soha többé nem szólok hozzá. Erre most beszélgetünk. Ki érti ezt.”",
            "account.outcome.resisted.actor": "„{other} kiállt velem szemben. Erre nem számítottam. Még most is emlékszem rá.”",
            "account.outcome.resisted.target": "„Azok után, ami {other} és köztem történt, nem hajtom le többé a fejem. Páran meg is lepődtek.”",
            "account.outcome.worsened.actor": "„{other} és köztem rosszabb a helyzet, mint előtte. Szemmel tartom a holmimat, ha egy helyiségben vagyunk.”",
            "account.outcome.worsened.target": "„Azóta {other} és én még csak nem is köszönünk egymásnak.”",
            "account.taken.actor": "„Az Égetők elvitték a társamat: {other}. Megvolt a magunk története. Más nem igazán ismeri.”",
            "account.taken.target": "„Az Égetők elvitték a társamat: {other}. Én meg újra meg újra lejátszom fejben, mi történt köztünk, mintha még változtathatnék rajta.”",
            "rumour.blame": "Azt beszélik, hogy munka közben {actor} egy baklövést {target} nyakába varrt.",
            "rumour.exclude": "Úgy hírlik, hogy {actor} nem engedte be {target} nevű fiatalt a munkacsoportba.",
            "account.heard": "Fiatal lakó személyes beszámolója",
            "choice.support": "Segítséget felajánlani a következő munkánál",
            "choice.leaveAlone": "Nem avatkozni közbe",
            "decision.support": "„Köszi. Lehet, hogy semmin sem változtat. De legalább valaki időt szánt rá, hogy meghallgasson.”",
            "decision.leaveAlone": "„Majd megoldom.”",
            unavailable: "„Ehhez már túl késő.”"
        }
    };
    for (const [lang, strings] of Object.entries(COPY))
        for (const [key, value] of Object.entries(strings)) setup.translations[lang][`youth209.${key}`] = value;
}

{
    const driftCopy = {
        hu: ["„Egyszer besegítettem {other} munkájába. Utána mindenki ment a maga útján. Semmi komoly.”",
            "„{other} egyszer segítő kezet nyújtott. Aztán egyszerűen nem találkoztunk többet. Veszekedés nélkül, ok nélkül. Így alakult.”"]
    };
    for (const [lang, lines] of Object.entries(driftCopy)) {
        setup.translations[lang]["youth209.account.outcome.drifted.actor"] = lines[0];
        setup.translations[lang]["youth209.account.outcome.drifted.target"] = lines[1];
    }
}

{
    const aftershockCopy = {
        hu: {
            "bond.actor": "„Munkavégzés után még mindig {other} után nézek. Tudom, hogy az Égetők elvitték. A szemem mintha nem akarná elhinni.”",
            "bond.target": "„{other} egyszer besegített nekem. Azóta ha más ajánl segítséget, gyanakszom. Semmi értelme, tudom.”",
            "conflict.actor": "„{other} és én haragban voltunk. Azt hittem, lesz még időnk beszélni. Az Égetők még ezt is elvették.”",
            "conflict.target": "„Haragudtam {other} személyére. Nem tudom, megbocsátottam volna-e. Most már nem is dönthetek erről.”"
        }
    };
    for (const [lang,copy] of Object.entries(aftershockCopy))
        for (const [key,line] of Object.entries(copy))
            setup.translations[lang][`youth209.account.aftershock.${key}`] = line.trim();
}
