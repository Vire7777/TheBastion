"use strict";

/* Hungarian texts for 57-narrative-opportunities-texts.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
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

Object.assign(setup.translations.hu, {
    "npc.opportunity.statement.loan.supports": "{name} képzeletbeli zsetonokat számol az asztalon. „Igen, {other} és én megállapodtunk. Még nem tudom, mibe kerül nekünk.”",
    "npc.opportunity.statement.quarrel.supports": "{name} belekapaszkodik az asztalba. „{other} és én ordítottunk egymással. Tanúk voltak, bírók nem.”",
    "npc.opportunity.statement.bedThreat.supports": "{name} lehalkítja a hangját. „{other} visszaveheti az ágyat. Utána nincs hol aludnom.”",
    "npc.opportunity.statement.secretThreat.supports": "{name} az ajtót lesi. „{other} tud rólam valamit. És zsarol vele. Ne kérdezze, hogy mit.”"
});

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
