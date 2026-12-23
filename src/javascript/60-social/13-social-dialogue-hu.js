"use strict";

/* Social Dialogue — HU. */

setup.SocialActions = setup.SocialActions || {};
setup.SocialActions.LINES = setup.SocialActions.LINES || {};

setup.SocialActions.LINES.hu = {
    giftToolWelcomed: [
        "„Gondoltál a munkámra.” Egy darabig az eszközt nézi, aztán rád pillant. „Ez többet jelent, mint hinnéd. Köszönöm.”",
        "Megforgatja, mérlegeli a súlyát, az egyensúlyát. „Na, ezzel már tudok mit kezdeni.” Őszintén mosolyog.",
        "„Jobban ismersz, mint néhány munkatársam.” Az eszköz nevetés kíséretében kerül a zsebébe.",
        "„Nekem?” A meglepetés után óvatosan átveszi. „Használni fogom. És nem felejtem el, kitől kaptam.”",
        "Az utolsó karcolást is megnézi. „Nem új, de masszív. Ez számít.” Félénken mosolyog. „Köszönöm.”"
    ],
    giftToolPuzzled: [
        "„Nekem adod ezt: {gift}?” Az eszközről rád néz. „Hát... ez váratlan.” Udvarias zavarral elfogadja.",
        "Megforgatja az eszközt. „Várj csak. Szerinted mivel töltöm a napjaimat?” Végül elmosolyodik, és megtartja az ajándékot.",
        "Hosszú csend. „Nem igazán tudom, mire használjam, de... köszönöm, azt hiszem.” Különösebb lelkesedés nélkül elteszi.",
        "„Hasznos lehet. Főleg valaki másnak.” Egy kis irónia, aztán vállat vonva elfogadja.",
        "Olyan magasra szalad a szemöldöke, hogy majdnem megbánod az ötletet. „Jó. Megpróbálok valami értelmet találni neki.”"
    ],
    giftToolRejected: [
        "„Kinek nézel te engem?” Visszatolja az eszközt. „Tartsd meg.”",
        "Úgy nézi az ajándékot, mintha rossz tréfa volna. „Láttál már engem ilyen munkát végezni? Nem? Akkor ez minek?” Nem veszi át.",
        "„Ezzel mégis mit kezdjek?” Megkeményedik a hangja. „Nem. Nem kell.”",
        "„Köszönöm, de nem. Nem fogom csak a kedvedért cipelni.” Nem fogadja el az ajándékot.",
        "Összeszorítja az állkapcsát. „Ha ez vicc, nekem nem vicces.” Az eszközt nem veszi át."
    ],
    giftExcellent: [
        "\"Várj. Ezt nekem hoztad? Komolyan?\" Egy pillanatig még nem nyúl érte, aztán két kézzel veszi át.",
        "\"Hát... Köszönöm.\" Átveszi az ajándékot, és még sokáig nézegeti, bár több szó nem jut eszébe.",
        "\"Na, most elrontottad a mondókámat arról, hogy itt senki sem ad semmit ingyen.\" Átveszi az ajándékot, és nem is rejti el a mosolyát.",
        "\"Ennél jobbkor nem is hozhattad volna. Tényleg, köszönöm.\" Megszorítja az ajándékot, aztán a szemedbe néz.",
        "\"Biztos?\" Még egyszer megkérdezi, miközben átveszi. \"Jó. Vigyázok rá.\""
    ],
    giftGood: [
        "\"Köszönöm. Ennek hasznát veszem.\" Kérdezősködés nélkül elfogadja.",
        "Átveszi az ajándékot, és aprót bólint. \"Rendes tőled, hogy gondoltál rá.\"",
        "\"Ajándék? Nem kell hozzá nyomtatvány? Haladunk.\" A mosoly mellé őszinte köszönet jár.",
        "\"Ó, köszönöm!\" Átveszi, megnézi, aztán egy pillanatra magához szorítja, és rád mosolyog.",
        "\"Neked nem kell?\" Habozik, aztán elfogadja. \"Köszönöm.\""
    ],
    giftNeutral: [
        "\"Kösz.\" Elteszi az ajándékot. Vársz még valamilyen reakcióra, de nem jön.",
        "Egy rövid biccentés, és elfogadja az ajándékot. Aztán semmi: láthatóan arra vár, hogy másra térj.",
        "\"Jó. Most már ilyenem is van.\" Elteszi a holmijai közé. Többet nem fűz hozzá.",
        "\"Elfogadom. Kösz.\" Elteszi az ajándékot; ezzel le is zárja a dolgot."
    ],
    giftRejected: [
        "\"Nem. Tartsd meg.\" Az ajándék nálad marad.",
        "Felemeli a kezét, mielőtt átadhatnád. \"Inkább ne.\"",
        "\"És utána mivel tartozom? Nem. Tartsd meg.\" Az ajándékot nem veszi át.",
        "\"Nem kell.\" Visszatolja feléd az ajándékot.",
        "Az ajándékról az arcodra néz. \"Nem. Nem tudom, miért csinálod ezt.\" Semmit sem fogad el."
    ],
    complimentGood: [
        "\"Szerinted? Köszönöm.\" Akkor mosolyodik el, amikor már másról kezdenél beszélni.",
        "\"Ó.\" Egy pillanatra félrenéz. \"Köszönöm.\"",
        "\"Hagyd abba, még a végén elviselhetetlen leszek.\" A nevetése inkább azt mondja: csak így tovább.",
        "\"Jólesik hallani.\" Kicsit leereszkedik a válla, mintha egy nehéz zsákot tett volna le.",
        "\"Nem csak azért mondod, hogy jólessen?\" Aztán egy mosoly, amit hiába próbál elrejteni."
    ],
    complimentBad: [
        "\"Aha.\" A bók itt el is akad.",
        "Oldalra pillant. \"Beszélhetnénk másról?\"",
        "\"Ez a bemelegítés. És most mit fogsz kérni?\"",
        "\"Ez hamisan cseng.\" Úgy méreget, mintha a csapdát keresné."
    ],
    friendlyGood: [
        "Viszonozza a köszönésed. \"Szia.\" Most nem érzed úgy, hogy zavarnád.",
        "Egy apró intés vissza, diszkrét, de kétségtelenül neked szól.",
        "\"Nocsak, egy kedves gesztus. Biztos, hogy nekem szólt?\" A mosolya jelzi, hogy ne vedd komolyan a kérdést.",
        "Mosolyogva viszonozza a gesztust. \"Jól esik. Tényleg.\"",
        "Először meglepi a gesztusod. Aztán ellazul a válla, és viszonozza a köszönést."
    ],
    friendlyBad: [
        "Nem viszonozza a gesztusod. Pedig biztosan észrevette.",
        "Egy apró hátralépéssel megállít. \"Most ne.\"",
        "\"Már itt tartunk? Valamiről lemaradtam.\" Nem viszonozza a gesztusod.",
        "\"Ezt ne.\" Rögtön elutasítja a közeledést."
    ],
    hugGood: [
        "Röviden viszonozza az ölelést. Amikor elenged, a keze még egy pillanatig a válladon marad.",
        "Apró bólintással enged közelebb. Sután, de viszonozza az ölelést.",
        "\"Vigyázz, nekem hírnevem van.\" Azért viszonozza az ölelést, és nem is félszívvel.",
        "\"Gyere ide.\" Átölel, és sokáig nem enged el."
    ],
    hugBad: [
        "\"Nem. Ezt ne.\" Megállsz, mielőtt hozzáérnél.",
        "A karja a teste mellett marad. Egy lépés hátra, és ezzel el is van intézve.",
        "\"Hagyjunk egy kis levegőt köztünk, jó?\" És egy fél lépés hátra, hogy biztosan érthető legyen.",
        "Az egész teste megfeszül, hátrál. \"Nem akarom. Kérlek.\" Nem nyúlsz hozzá."
    ],
    flirtGood: [
        "\"Ó, szóval erről van szó?\" Rajtad felejti a tekintetét. A mosolya ezúttal nem sok találgatnivalót hagy.",
        "\"Nem gondoltam, hogy te...\" Mosolyba fullad a mondat, de nem fordítja el a tekintetét.",
        "\"Ez aztán finom célzás volt. Mondd még egyszer.\" A mosolya jelzi, hogy nyugodtan nevethetsz.",
        "\"Te is tetszel nekem.\" Egyszerűen mondja, csak az arca lett egy kicsit pirosabb."
    ],
    flirtBad: [
        "\"Nem. Inkább hagyjuk ennyiben.\" Nem jön a mosoly, amire számítottál.",
        "Elfordítja a tekintetét. \"Értettem. És nem.\"",
        "\"Megpróbáltad. Most beszélhetünk másról.\"",
        "\"Nem érdekel.\" Halkan mondja, de az elutasítás egyértelmű."
    ],
    dateGood: [
        "\"Igen.\" Még be sem fejezted a mondatot. \"Szívesen találkoznék veled újra.\"",
        "\"Csak ketten?\" Egy másodperc szünet. \"Igen. Annak örülnék.\"",
        "\"Végre valaki nem egy feladattal keres meg. Igen.\"",
        "A mosoly megelőzi a szavakat. \"Reméltem, hogy megkérdezed.\""
    ],
    dateBad: [
        "\"Nem, köszönöm.\" Se udvarias kifogás, se 'talán majd máskor'.",
        "\"Inkább ne.\" Halkabbra fogja, de a válaszon nem változtat.",
        "\"Megkíméllek a rossz kifogásoktól: nem.\"",
        "\"Köszönöm, hogy megkérdezted. De nincs kedvem.\" Egy kis szünet, hogy biztosan eljusson hozzád."
    ],
    kissGood: [
        "\"Igen.\" Közelebb lép és megcsókol. Amikor elhúzódik, elmosolyodik.",
        "Szinte suttogva mond igent. Rövid a csók, utána egyikőtök sem tudja, mit mondjon.",
        "\"Meddig kérdezgeted még?\" Ez után a burkolt igen után ő hajol oda, hogy megcsókoljon.",
        "Igen a válasz, a csók pedig ráérős. Utána közel maradtok; egyikőtök sem siet megszólalni."
    ],
    kissBad: [
        "\"Nem.\" Hátralép. Nem lesz csók.",
        "Elfordítja az arcát. \"Nem akarom.\" Megállsz.",
        "\"Ne gyere közelebb.\" Tartod a távolságot.",
        "\"Ne, kérlek.\" Szelíd elutasítás, nem bizonytalan. Nem erőlteted."
    ],
    jokeGreat: [
        "Olyan gyorsan kitör belőle a nevetés, hogy az utolsó mondatod elvész benne. \"Várj, várj...\" Nem bírja befejezni nevetés nélkül.",
        "A szája elé kapja a kezét, de a nevetést már nem rejtheti el. A tekintete azt kéri, ne élj vissza vele.",
        "\"Ez hülyeség.\" A nevetőroham, ami utána jön, nem sokat segít az ügyön. \"Tényleg hülyeség.\"",
        "\"Jaj, ne!\" Nevet, elhallgat, aztán újra kezdi, amikor találkozik a tekintetetek."
    ],
    jokeMild: [
        "Halk nevetés, majd egy bólintás. Ez bejött.",
        "Megrándul a szája sarka. Kell egy másodperc, mire újra rád mer nézni.",
        "\"Jó. Ezt elismerem.\" Egy kis horkantással, ami akár nevetésnek is elmenne.",
        "\"Nem rossz.\" A mosolya még akkor is megmarad, amikor tovább beszéltek."
    ],
    jokeFlat: [
        "Befejezted. Ő még mindig a vicces részre vár.",
        "\"Ó.\" Ennyi. A beszélgetés óvatosan más irányt vesz.",
        "\"Ez volt a vége?\" Őszintének hangzik a kérdés, ami nem segít.",
        "Egy udvarias mosollyal megmenti a helyzetet. Nevetés nincs."
    ],
    jokeHurt: [
        "\"Szerintem ez nem vicces.\" Megváltozott a hangja. A magyarázattól sem fog nevetni.",
        "Eltűnik a mosolya. \"Hagyjuk.\" És máshová néz.",
        "\"És ezen most nevetnem kellene?\" A tekintete nem hagyja, hogy elengedd a kérdést.",
        "Megpróbál mosolyogni, aztán feladja. \"Ne. Kérlek, ezt ne.\""
    ],
    badJokeDismissed: [
        "Hallotta, az biztos: hideg pillantást kapsz. Aztán ott folytatja, ahol abbahagyta, nélküled.",
        "\"Ha ennyi volt...\" Egy negyed fordulat, és már csak a vállát látod.",
        "\"Ezen biztos sokáig gondolkodtál, mi?\" Egyetlen arcizma sem rándul meg.",
        "\"Végeztél?\" A tekintete egyáltalán nem biztat folytatásra."
    ],
    badJokeOffended: [
        "\"Szórakozol velem?\" Már késő azt mondani, hogy csak vicc volt.",
        "Odaát minden megdermed. Aztán nagyon halkan: \"Ez tényleg kellett?\"",
        "\"Ezt meg ne próbáld még egyszer.\" Minden szót külön hangsúlyoz.",
        "\"Neked könnyű nevetni.\" A mondat végén kicsit megremeg a hangja."
    ],
    insult: [
        "Megfeszül az állkapcsa. \"Rendben. Szóval ezt gondolod.\"",
        "Válaszolni kezd, aztán elhallgat. Félrenéz, de a szavak megmaradtak.",
        "\"Mindig így beszélsz, vagy ez külön nekem szól?\" A mosolya nem ér el a szeméig.",
        "\"Menj a francba.\" Még csak nem is keres jobb választ."
    ],
    spit: [
        "Lassan végighúzza a ruhaujját az arcán. Mire felnéz, már nincs mit mondani.",
        "Hátralép, majd a kezével letörli a köpetet. Nem szól hozzád többet.",
        "\"Tűnj el.\" Letörli a köpést, de egy pillanatra sem veszi le rólad a szemét.",
        "Az első mozdulat az arcát védi, de már késő. Aztán egy lépés oldalra, és egy szót sem szól hozzád többé."
    ],
    intimidateSuccess: [
        "\"Jó. Rendben. Mit akarsz?\" A hangjából az erő fogyott el, nem az ellenségesség.",
        "Egy pillanatra lesüti a szemét. \"Értem.\" Várja, mit követelsz.",
        "\"Nem kell folytatnod. Mondd, mit akarsz.\" A hangja még határozott. A keze már kevésbé.",
        "\"Várj. Ne csináld.\" Most gyorsabban beszél. \"Meg tudunk egyezni.\""
    ],
    intimidateFailure: [
        "\"Ettől kellene megijednem?\" Nem hátrál.",
        "Várat a válaszra. \"Nem.\" A nagy beszéd megvolt. Hatása nem volt.",
        "\"Szoktad hallani, amit mondasz?\" A fenyegetésed kezd kínossá válni.",
        "\"Próbáld meg.\" Rezzenéstelenül néz. Nem sikerül meghátrálásra bírnod."
    ],
    extortSuccess: [
        "Átad {amount} zsetont. \"Tessék.\" Rögtön visszahúzza a kezét.",
        "{amount} zseton, egyenként, szótlanul kiszámolva. Az utolsó még megáll két ujj között, mielőtt a többi mellé kerülne a tenyeredbe.",
        "\"Fogd. És hagyj békén.\" {amount} zseton, meg egy pillantás, amit nem felejtesz el egyhamar.",
        "\"Ennyi elég lesz?\" Már nyújtja is a {amount} zsetont, mielőtt felelnél."
    ],
    extortFailure: [
        "\"Nem.\" Hagyja, hogy ott állj egy darabig, hogy világos legyen. \"Továbbra is nem.\"",
        "A kezét távol tartja a zsebeitől. \"Nem kapsz semmit.\"",
        "\"Ez követelés vagy vicc? Mindkét esetben nem.\"",
        "\"Máshol keress zsetont.\" Nem nyitja ki neked a tenyerét."
    ],
    scamSuccess: [
        "\"Jó, hiszek neked.\" A {amount} zseton a kezedbe kerül. Nem hangzik el vád.",
        "Újraszámolja a zsetonjait, és átad belőlük {amount} darabot. \"Ebben egyeztünk meg, ugye?\" A történeted még tartja magát.",
        "\"Rendben. {amount} zseton.\" Kifizet, aztán bólogat, amíg befejezed a magyarázatot. Bevált.",
        "\"Megbízom benned.\" Kétszer is megszámolja a {amount} zsetont, mielőtt a kezedbe adja. Nem elégszer."
    ],
    scamFailure: [
        "\"Várj. Az előbb mást mondtál.\" Nincs épkézláb magyarázatod.",
        "\"Nem. Nem hiszek neked.\" Halkan mondja. A zsetonok maradnak, ahol voltak.",
        "\"Szép történet. Próbáld olyannal, aki nem figyel.\"",
        "\"Minek nézel engem?\" Felemeli a hangját, és a magyarázatod elvész benne."
    ],
    rumorSuccess: [
        "Úgy ejted el a történetet, mintha mellékes volna. Kapsz egy kérdést. Aztán még egyet. Akadt rá hallgatóság.",
        "Nem kell felemelned a hangod. Közelebb hajolnak, hogy hallják. A történeted terjedni kezd.",
        "\"Én csak mondom.\" Azért eleget mondtál. A történet nem vár engedélyre, már terjed is.",
        "Ismétlést kérnek, nem bizonyítékot. Ennyi elég ahhoz, hogy a pletyka elinduljon."
    ],
    rumorFailure: [
        "\"Ezt honnan veszed?\" Kinyitod a szád, de semmi hihető nem jön ki rajta. A történet ott el is hal.",
        "Elfordulnak, mielőtt befejeznéd. A történet nálad marad.",
        "\"Te ezt el is hiszed?\" Senki sem könnyíti meg a folytatást.",
        "Kiemelsz egy részletet, aminek meg kellene győznie őket. Főleg olyan kérdéseket hoz, amikre nem tudsz felelni."
    ],
    pickpocketTokens: [
        "Az ujjaid {amount} zsetonnal térnek vissza. Összezárod a markod, mielőtt összecsörrennének. Úgy tűnik, nem vették észre.",
        "{amount} zseton cserél zsebet, amíg másfelé figyelnek. Az áldozatod folytatja, mintha mi sem történt volna.",
        "Kitapintod a zsetonok peremét, elveszel {amount} darabot, visszahúzod a kezed. Senki sem kiált utánad.",
        "{amount} zseton a zseb alján. Most már a tieid, és a kezed úgy jön ki, mintha mi sem történt volna."
    ],
    pickpocketItem: [
        "Az ujjaid rátalálnak: {item}. Észrevétlenül a zsebedbe csúszik.",
        "Óvatosan átteszed a holmid közé: {item}. Még csak oda sem fordul.",
        "Óvatosan kiemeled: {item}. Senki sem rezzen össze.",
        "Egy pillanatnyi figyelemelterelődés elég, hogy elvedd: {item}. Aztán a kezed újra ártatlan helyet keres."
    ],
    pickpocketEmpty: [
        "Semmi. A kezed ugyanolyan szegényen bújik elő, ahogy bement. Észrevétlenül.",
        "Szövet, varrás, semmi elvihető. Visszahúzod a kezed, mielőtt tovább kísértenéd a szerencsét.",
        "A zsebből semmit sem nyersz. Legalább senki nem reagál.",
        "Túl sokáig keresgélsz ahhoz, hogy üres kézzel maradj. Mégis gond nélkül húzod ki a kezed."
    ],
    pickpocketFailure: [
        "Egy kéz elkapja a csuklódat. \"Mit kerestél?\" A kérdés nem igazán vár választ.",
        "Rossz pillanatban fordul meg. A tekintete a kezedre esik. \"Kifelé.\"",
        "\"Az nem a te zsebed.\" A kezed hirtelen nem tudja, hová legyen. Hátat fordít neked.",
        "\"Vedd el a kezed. Most.\" Ezek után nincs mit mondani."
    ],
    npcGift: [
        "\"Tessék. Neked.\" Megkapod: {gift}. Csak akkor enged el, amikor biztos, hogy jól fogod.",
        "Szinte titokban csúsztatja a kezedbe: {gift}. \"Nem nagy dolog.\" Máshová néz, amíg elfogadod.",
        "\"Ne meséld el mindenkinek, hogy kezdek kedves lenni.\" Megkapod: {gift}, mindenki szeme láttára.",
        "\"Talán jót tesz.\" Átnyújtja: {gift}. Várod, hogy megmondja az árát. Nem mondja."
    ],
    npcGiftEmpty: [
        "\"Szívesen adnék valamit. Most épp nincs mit nélkülöznöm.\" Széttárja az üres kezét, mintegy bocsánatkérésként.",
        "Az egyik zsebében kotorászik, aztán a másikban, majd abbahagyja. \"Most nem megy. Bocs.\"",
        "\"Odaadnám az üres zsebeimet, de még használom őket.\" Ma ennyit kapsz: egy viccet.",
        "\"Szívesen kisegítenélek. Ma nem megy.\" Látszik rajta, hogy nehezére esik kimondani."
    ],
    npcRacket: [
        "\"{amount} zseton. Akkor továbbra is jóban leszünk.\" Mosolyogva várja a válaszod.",
        "Lehalkítja a hangját. \"Adsz nekem {amount} zsetont. Nem kell zajt csapni.\"",
        "\"Hozzájárulásnak hívjuk. {amount} zseton. Szebb szó, nem gondolod?\"",
        "\"{amount} zseton. Most.\" Kinyújtott kéz, tenyérrel felfelé, és esze ágában sincs visszahúzni."
    ],
    npcScam: [
        "\"Ezzel az engedéllyel könnyebb dolgod lenne. {amount} zseton.\" Ujjai között forgatja a pecsétes lapkát.",
        "\"Van ez, ha érdekel.\" A szélénél fogva mutat egy engedélyt. \"{amount} zseton. Nem több.\"",
        "\"{amount} zseton, és békén hagynak. Csodálatos a bürokrácia.\" Az orrod előtt lobogtatja az állítólagos engedélyt.",
        "Bevezetés nélkül mutatja az engedélyt. \"{amount} zseton. Kell vagy nem?\""
    ],
    npcIntimidation: [
        "\"Vigyázz, hogyan beszélsz velem.\" A tanács nagyon is fenyegetésnek hangzik.",
        "Közelebb lép, de nem emeli fel a hangját. \"Te meg én szépen meg fogjuk érteni egymást.\"",
        "\"Szeretem azokat, akiknek mindenre van válaszuk. Gyorsan megtanulnak hallgatni.\" A mosolya nem ér el a szeméig.",
        "\"Ne húzd ki a gyufát.\" Túl közel marad hozzád ahhoz, hogy ez csak egy megjegyzés legyen."
    ],
    npcRumor: [
        "\"Tudod, mit beszélnek rólad?\" Szünet. Láthatóan élvezi, hogy várakoztathat.",
        "\"Járja egy történet. Én is továbbadhatnám.\" Kedvesen mondja, ahogy az időjárásról szokás.",
        "\"Az igazság főleg annak számít, akiről beszélnek. A többiek szeretik a jó történeteket.\"",
        "\"Csúnya hírbe hozhatlak, tudod. És nem sokat fogok gondolkodni rajta.\""
    ],
    npcRacketPaid: [
        "Átadsz {amount} zsetont. A szemed előtt számolja meg, csak aztán teszi el.",
        "Köszönet nélkül elveszi a {amount} zsetont. Aztán végre hátrébb lép, épp annyira, hogy levegőt kapj.",
        "\"Látod, ha akarod, megy.\" A {amount} zseton eltűnik. Megveregeti a válladat, mint egy kutyáét, ami szót fogadott.",
        "\"Jó.\" Zsebre teszi a {amount} zsetont. A követelés megszűnik, a tekintete marad."
    ],
    npcRacketRefused: [
        "Nemet mondasz. Egy hosszú pillantás, aztán leereszti a kezét. Mára.",
        "Az elutasításod egy ideig ott lóg köztetek. Végül leereszti a kezét. \"Erről még beszélünk.\"",
        "\"Ahogy akarod.\" Eltűnt a mosolya. Nem fizettél semmit.",
        "\"Jó.\" Csattan a szó. \"Majd máskor.\" A zsetonjaid nálad maradnak."
    ],
    npcCounterSuccess: [
        "Visszadobod a fenyegetést. Valami megrebben a tekintetében, és hátralép egyet.",
        "A válaszod elvágja a dolgot. Egy oldalpillantás, aztán félrehúzódik, hogy helyet adjon.",
        "\"Csak egy fordulat volt.\" Előbb hátrál, csak aztán magyarázkodik.",
        "\"Hagyjuk.\" De úgy néz rád, mint aki az arcodat jegyzi meg."
    ],
    npcCounterFailure: [
        "Te is fenyegetőzöl. Végighallgat, és minden szóval egyre unottabbnak tűnik.",
        "Hosszasan néz a viszontfenyegetésed után. Egy lépést sem hátrál.",
        "\"Ennyi?\" Most jobb fenyegetésre volna szükséged, és ezt mindketten tudjátok.",
        "\"Halkabban. Kit akarsz így lenyűgözni?\" Egy centit sem enged."
    ],
    npcScamAccepted: [
        "Fizetsz {amount} zsetont, és megkapod a pecsétes lapkát. Közelről látszik: az állítólagos engedély semmit sem ér.",
        "A {amount} zseton elhagyja a kezed. Elég közelről megnézni az engedélyt: értéktelen fémdarab.",
        "{amount} zsetonba kerül megtanulnod, hogy egy pecséttől még nem lesz valami hivatalos. A hamis engedély nálad marad.",
        "A {amount} zsetonod egy szempillantás alatt eltűnik. Csak ekkor nézed meg, mit kaptál: értéktelen érmét, ami semmire sem jogosít."
    ],
    npcScamInspectSuccess: [
        "Rámutatsz, mi hibádzik a pecséten. Mielőtt befejeznéd, elkapja a lapkát.",
        "Végre kiszúrod a hamisítványt. Halkan közlöd. Az ajánlat eltűnik az engedéllyel együtt.",
        "\"Épp szólni akartam.\" A hamis engedély eltűnik egy zsebben. Ezt a mesét is elhiheted, ha akarod.",
        "\"Ez hamis.\" Ennyi elég. Az ajánlat véget ér, fizetés nélkül."
    ],
    npcScamInspectFailure: [
        "Ujjaid között forgatod a lapkát. Semmi alapján nem tudsz dönteni. \"Nos?\" Az ajánlat még áll.",
        "Keresed a hibát, de nem találod. Van valami gyanús ebben az engedélyben, de semmi, amire rámutathatnál.",
        "\"Attól nem lesz szebb, hogy tovább nézed.\" Várja a döntésedet. Semmit sem tudtál bizonyítani.",
        "\"Kell?\" A vizsgálat nem hozott bizonyosságot. Még döntened kell."
    ],
    npcScamRefused: [
        "\"Nem, köszönöm.\" További magyarázat nélkül elteszi az engedélyt.",
        "Visszautasítod. Rázárja a kezét a lapkára, és ezzel vége az ügynek.",
        "\"Nem tudod, miről maradsz le.\" Főleg a fizetés lehetőségéről. A zsetonjaid nálad maradnak.",
        "\"Te bánod.\" Az engedély olyan gyorsan eltűnik, ahogy előkerült."
    ],
    npcIntimidationYield: [
        "Nem vitatod a fenyegetést. Elégedetten bólint, hogy nem kell megismételnie.",
        "Szó nélkül hagyod. A hallgatásodat beleegyezésnek veszi.",
        "\"Látod, megértjük egymást.\" Olyan megállapodást tulajdonít neked, amit nem mondtál ki.",
        "\"Jó.\" Nem erőlteti tovább. Nem vetted fel a kesztyűt."
    ],
    npcIntimidationStandSuccess: [
        "Kitartasz. Olyan hátrálásra vár, ami nem jön, majd elfordítja a szemét.",
        "Hosszú lesz a csend. Nem mozdulsz. Végül ő vet véget a szembenállásnak.",
        "\"Nem állunk itt egész nap.\" Úgy hátrál meg, mintha csak az időbeosztásról lenne szó.",
        "\"Rendben.\" Ellenséges marad a hangja, de a nyomásgyakorlás megszűnik."
    ],
    npcIntimidationStandFailure: [
        "A helyeden maradsz, de elakad a hangod. Meghallja, és nem felejti el egyhamar.",
        "Próbálod állni a tekintetét. Egy pillanattal túl sokáig, és te nézel el előbb.",
        "\"El is kell hinned, amikor ilyen arcot vágsz.\" Észrevette a bizonytalanságodat.",
        "\"Reszketsz.\" Akár kicsit, akár nagyon, a magabiztosságod nem győzi meg."
    ],
    npcRumorIgnored: [
        "Nem felelsz. A történet a te változatod nélkül terjed tovább.",
        "Hallgatsz. Ezzel a beszélgetésnek vége, a pletykának nem. Még aznap este két ember lehalkítja a hangját, amikor elmész mellettük.",
        "\"Nincs válasz?\" Nem adsz. Ettől a pletyka még körbejár.",
        "Nem szállsz be a játékba. A hírneved így is megsínyli."
    ],
    npcRumorPersuadeSuccess: [
        "\"Jó. Nem adom tovább.\" Ezt az egy szájat legalább elhallgattattad.",
        "Hosszú csend, amíg mérlegeli, amit mondtál. \"Rendben.\" A pletykáról többé nincs szó.",
        "\"Szóval lemondok egy jó történetről. Micsoda áldozat.\" Nyikorog, de igen: a történet nem megy tovább.",
        "\"Értem. Itt marad.\" Megállapodást kapsz, bocsánatkérést nem."
    ],
    npcRumorPersuadeFailure: [
        "\"Mondhatsz, amit akarsz.\" A magyarázataid leperegnek. A történet terjedni fog, és ártani fog neked.",
        "Udvariasan végighallgat, és semmi sem változik. Nem a te változatod fog terjedni.",
        "\"Szépen elmagyaráztad. Szinte túl szépen.\" Nem sikerül hatástalanítanod a pletykát.",
        "\"Nem. El fogom mondani.\" Az ügy túljut ezen a beszélgetésen, a hírneved bánja."
    ],
    intimidatePersonalInfo: [
        "\"Rendben. Ezt akartad tudni.\" {information}",
        "Szinte suttogva válaszol. {information}",
        "\"Megvan, amit tudni akartál. Most hagyj békén.\" {information}",
        "\"Válaszolok. Várj.\" Egymásba botlanak a szavai. {information}"
    ],
    intimidatePersonalNone: [
        "\"Nem tudom, mit mondhatnék még.\" A nyomás nem hoz új információt.",
        "Hosszú lesz a csend. Ezúttal nincs több mondanivaló.",
        "\"Már tudod. Nem fogok kitalálni valamit.\" Nem tudsz meg újat.",
        "\"Gondolkodom, gondolkodom...\" A félelem nem teremt információt a semmiből."
    ],
    intimidateOtherInfo: [
        "Körülpillant, aztán válaszol. {information}",
        "\"Ne mondd, hogy tőlem hallottad.\" Nagyon lehalkítja a hangját. {information}",
        "\"Ennyit mondok, nem többet.\" Röviden felel. {information}",
        "\"Utána békén hagysz?\" Nem várja meg az ígéretedet, már beszél is. {information}"
    ],
    intimidateOtherNone: [
        "\"Nincs más.\" Nem jut használható információhoz.",
        "Megrázza a fejét. Félelmet keltettél, nem új nevet szereztél.",
        "\"Nem mondok egy nevet találomra.\" A követelés eredménytelen.",
        "\"Nem tudom. Esküszöm.\" A tiltakozást nem követi új tény."
    ],
    intimidateTokens: [
        "Feléd nyújt {amount} zsetont. \"Vidd.\" Elveszed.",
        "Csendben kiszámol {amount} zsetont, majd a kezedben hagyja.",
        "\"Itt a {amount} zsetonod.\" A szavakat durvábban vágja hozzád, mint a fizetséget.",
        "Az ujjai összeakadnak a számolásban. Végül átad {amount} zsetont."
    ],
    intimidateNoTokens: [
        "\"Nincs.\" A keresgélés nem hoz zsetont.",
        "Megmutatja a zsebeit. Nincs mit adnia, és még mindig hallgat.",
        "\"Üres. Mit csináljak?\" Nem fizet semmit.",
        "\"Odaadnám. Nézd.\" Mindenáron meg akarja mutatni, hogy nincs miből fizetnie."
    ],
    intimidateItem: [
        "\"Tessék.\" Ezt kapod: {item}. Rögtön visszahúzza a kezét.",
        "Habozva válik meg ettől: {item}. Elveszed, de több szót nem kapsz.",
        "\"Akkor vidd ezt.\" {item} kerül a holmijaid közé. A hangjából világos: ez nem ajándék.",
        "\"Ez elég?\" Ezt kapod: {item}. A kérdésre semmi biztosíték nincs."
    ],
    intimidateNoItem: [
        "Nincs olyan holmija, amit átadhatna. A fenyegetés nem hoz tárgyat.",
        "Üres kézzel tér vissza. Csendben várja, mi következik.",
        "\"Nincs mit elvenni.\" A keresés nem ad okot arra, hogy vitatkozz.",
        "\"Nem adhatom oda, amim nincs.\" Semmi nem cserél gazdát."
    ],
    intimidateWalkAway: [
        "Ennyiben hagyod. Megvárja, hogy hátrálj, csak utána ereszti le a vállát.",
        "Nem követelsz többet. A csend végigkíséri a beszélgetés végét.",
        "\"Végeztünk?\" Felhagysz a nyomásgyakorlással. A kérdés nem köszönet volt.",
        "Meggyőződik róla, hogy tényleg nem kérsz többet. Csak akkor lassul le a légzése."
    ],
    intimidateAlreadyStripped: [
        "\"Ezt már eljátszottad velem.\" Egyelőre nem tudsz többet kipréselni belőle.",
        "Felismeri a fenyegetést, és bezárja a száját. Nem ad át többet.",
        "\"Megint? Nem.\" A fenyegetés továbbra is kellemetlen, de második zsákmányt nem hoz.",
        "\"Már megtettem, amit akartál.\" Ismétli magát, de nem ad többet."
    ]
};


/* Consolidated social interface text (HU). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};
Object.assign(setup.translations.hu, {
    "social.action.cooldown": "Nemrég már megpróbáltad ezt ennél a személynél. Adj neki egy kis időt, mielőtt újra megteszed.",
    "social.gift": "Ajándékot adsz",
    "social.gift.prompt": "Válaszd ki, mit szeretnél felajánlani.",
    "social.gift.none": "Jelenleg nincs nálad semmi megfelelő ajándék.",
    "social.gift.cancel": "Nem adsz semmit",
    "social.gift.food": "Egy élelmiszeradag",
    "social.gift.water": "Egy kulacs víz",
    "social.gift.tokens": "Öt fémzseton",
    "social.gift.count": "{name} ×{count}",
    "social.compliment": "Őszinte bókot mondasz",
    "social.friendlyGesture": "Barátságos gesztust teszel",
    "social.hug": "Ölelést ajánlasz",
    "social.flirt": "Enyhén flörtölsz",
    "social.date": "Négyszemközti találkozót javasolsz későbbre",
    "social.kiss": "Csókot kérsz",
    "social.joke": "Elmondasz egy viccet",
    "social.badJoke": "Kegyetlen tréfát űzöl",
    "social.insult": "Megsérted",
    "social.spit": "Arcon köpöd",
    "social.intimidate": "Megpróbálod megfélemlíteni",
    "social.extort": "Zsetonokat követelsz tőle",
    "social.scam": "Megpróbálod átverni",
    "social.rumor": "Pletykát indítasz róla",
    "social.pickpocket": "Megpróbálod kizsebelni",
    "social.npc.racket.pay": "Átadsz {amount} zsetont",
    "social.npc.racket.refuse": "Megtagadod",
    "social.npc.scam.accept": "Elfogadod az ajánlatot {amount} zsetonért",
    "social.npc.scam.inspect": "Megvizsgálod az ajánlatot [Megfigyelés {value}]",
    "social.npc.scam.refuse": "Visszautasítod az ajánlatot",
    "social.npc.intimidation.yield": "Meghátrálsz",
    "social.npc.intimidation.stand": "Kitartasz [Akaraterő {value}]",
    "social.npc.rumor.ignore": "Figyelmen kívül hagyod a fenyegetést",
    "social.npc.rumor.persuade": "Megpróbálod lebeszélni [Meggyőzés {value}]",
    "social.npc.counterIntimidate": "Visszafenyegeted [Megfélemlítés {value}]",
    "social.intimidate.reward.prompt": "Megadta magát. Mit követelsz?",
    "social.intimidate.reward.personal": "Információt követelsz róla",
    "social.intimidate.reward.other": "Információt követelsz valaki másról",
    "social.intimidate.reward.tokens": "A zsetonjait követeled",
    "social.intimidate.reward.item": "Egy tárgyat követelsz",
    "social.intimidate.reward.stop": "Nem követelsz többet"
});

Object.assign(setup.translations.hu, {
    "npc.initiative.aid.title": "Váratlan segítség",
    "npc.initiative.aid.scene@hard": "{name} nem túl kíméletesen megragadja a ruhaujjadat.\n\n– Te. Ott lődörögtél a standok előtt, olyan arccal, mint aki azt számolja, ami nincs neki.\n– És?\n– És fogd ezt.\n\nValamit a kezedbe nyomnak.\n\n– És ne köszönd meg. Utálom. Csak nem akarom többet látni ezt az arcot, elveszi az étvágyamat.",
    "npc.initiative.aid.scene@soft": "{name} kicsit kifulladva a futástól utolér a folyosón, és mielőtt bármit mondana, odanyújt valamit.\n\n– Láttalak a standoknál. Olyan voltál, mint… szóval. Tudom, milyen az.\n\nA kéz kinyújtva marad, kicsit remeg.\n\n– Fogd. Velem is megtette valaki az első héten. Sosem tudtam meg a nevét.",
    "npc.initiative.aid.scene": "{name} utolér a folyosón, valamit szorongat a kezében.\n\n– Várj. Láttam, hogy nézegetted az árusok portékáját.\n– És?\n– Semmi. Csak van valamim, amit nélkülözni tudok.\n\nA járókelők felé pillant.\n\n– Ne híreszteld, hogy az egész negyednek osztogatom a holmimat. Csak arra gondoltam, hogy hasznát vennéd. Ennyi.\n\nA kéz továbbra is nyújtva marad. Nem kértél segítséget.",
    "npc.initiative.aid.accept": "Elfogadom a segítséget",
    "npc.initiative.aid.decline": "Visszautasítom",
    "npc.initiative.aid.resultTitle": "Segítség",
    "npc.initiative.aid.result.accept": "Elfogadod {gift}. {name} alig hagyja, hogy megköszönd.\n\n– Tartogasd a köszönetet arra, amikor valaki tőled kér segítséget.\n\nAztán kissé zavartan elmosolyodik:\n– És nem, később sem fogok fizetséget kérni érte.",
    "npc.initiative.aid.result.decline": "Visszautasítod. {name} a felajánlott dologra néz, majd összezárja a kezét.\n\n– Rendben. Azt hittem, jól jönne.\n\nMagyarázkodni kezdenél, de leint.\n\n– Nem kell megindokolnod. Majd találok neki helyet.\n\nNem ajánlja fel újra.",
    "npc.initiative.favorOffer.title": "Semmi sincs ingyen",
    "npc.initiative.favorOffer.scene@hard": "{name} félreszorít a fő folyosóról, egyik vállával a falnak dőlve.\n\n– Ki tudlak segíteni. Cserébe tartozol egy szívességgel.\n– Milyennel?\n– Amilyenre szükségem lesz. Azon a napon, amikor szükségem lesz rá.\n\nSemmi mosoly.\n\n– Igent mondasz vagy nemet. De ha igent, nem akarok semmilyen „de”-t hallani azon a napon, amikor kopogok.",
    "npc.initiative.favorOffer.scene@soft": "{name} megvárja, hogy félreállj, aztán olyan halkan beszél, hogy közelebb kell hajolnod.\n\n– Tudok segíteni. Tényleg. És ha egyszer nekem kell majd segítség… viszonozhatnád. Csak ha tudod.\n– Milyen segítség?\n– Még nem tudom. Semmi rossz. Megígérem.\n\nZavart mosoly.\n\n– Nyugodtan mondhatsz nemet. Inkább az, mint egy igen, ami nyomaszt.",
    "npc.initiative.favorOffer.scene": "{name} megvárja, míg kikerültök a fő folyosóról.\n\n– Tudok segíteni. Van miből adnom.\n– És mit kérsz cserébe?\n– Egy szívességet. Nem zsetont. Majd akkor, amikor szükségem lesz rá.\n\nMegkérdezed, miféle szívességet. Rövid nevetés a válasz.\n\n– Ha tudnám, megmondanám. Akkor rögtön nemet mondhatnál. Gondold át: inkább egy őszinte igent akarok, mint később sértődött arcot.",
    "npc.initiative.favorOffer.accept": "Elfogadom, és tartozom egy szívességgel",
    "npc.initiative.favorOffer.decline": "Visszautasítom az alkut",
    "npc.initiative.favorOffer.resultTitle": "Egy tartozó szívesség",
    "npc.initiative.favorOffer.result.accept": "Megkapod {gift}. {name} nem kér érte zsetont.\n\n– Tehát megegyeztünk?\n– Egy szívesség.\n– Egy szívesség. Nem felejtem el.\n\nTovábbi feltételek nélkül enged el, ami nem egészen megnyugtató. Még járó szívességek: {favors}.",
    "npc.initiative.favorOffer.result.decline": "Elutasítod az alkut. {name} nyugodtan elteszi, amit felajánlott.\n\n– Jobb, hogy most mondod. Nem akarnék olyan szívességért futni, amit sosem vállaltál szívesen.\n\nKis szünet után hozzáteszi:\n– Ettől még nem kell összevesznünk.",
    "npc.initiative.loanOffer.title": "Magánkölcsön",
    "npc.initiative.loanOffer.scene@hard": "{name} zsetonokat csattogtat a tenyerében, miközben nézi, ahogy közeledsz.\n\n– Azt hallom, szorulsz. Előlegezhetek {amount} zsetont.\n– Kamattal?\n– Persze hogy kamattal. Nem a Gyülekezet vagyok.\n\nElőkerül egy számokkal teleírt lap.\n\n– Minden le van írva. És aki elfelejti, ami le van írva, azt én mindig megtalálom. Mindig.",
    "npc.initiative.loanOffer.scene@soft": "{name} egy sarokban zsetonokat számol, észrevesz, és habozik, mielőtt odajönne.\n\n– Nem akarok beleszólni a dolgodba. De ha ki kell húznod néhány napot, előlegezhetek {amount} zsetont.\n– Kamattal?\n– Egy kicsivel. Nekem is ennem kell. Sajnálom.\n\nA számokkal teli lapot szinte bocsánatkérően nyújtja át.\n\n– Leírjuk, és akkor senkinek sem kell éjjel ezen rágódnia.",
    "npc.initiative.loanOffer.scene": "{name} egy sarokban zsetonokat számol. Amikor meglát, összezárja a kezét.\n\n– Hallottam, hogy valahogy át kell vészelned a következő napokat. Kölcsönadhatok {amount} zsetont.\n– Felárral?\n– Kiszámoljuk, és leírjuk.\n\nMegfordít egy számokkal teleírt kis lapot.\n\n– Tudom, milyen valakit keresni, aki tartozik. Nem szeretném, ha a végén egymást lesnénk a folyosókon.",
    "npc.initiative.loanOffer.accept": "Kölcsönkérek {amount} zsetont",
    "npc.initiative.loanOffer.ask": "Megkérdezni, mennyit kell majd visszaadni",
    "npc.initiative.loanOffer.answer.terms": "– Végül mennyi lesz?\n\n{name} megfordítja a lapot, és az egyik sorra bök.\n\n– Most {amount}. Vissza {owed}, {days} napon belül. Egy zsetonnal se több, egy nappal se később.\n– És ha késem?\n– Akkor majd lessük egymást a folyosókon. Pont ezt szeretném elkerülni.",
    "npc.initiative.loanOffer.decline": "Nem kérek kölcsönt",
    "npc.initiative.loanOffer.resultTitle": "Magántartozás",
    "npc.initiative.loanOffer.result.accept": "{name} megszámol {amount} zsetont egy sima felületen, majd megmutatja a teljes tartozást: {owed}.\n\n– Ellenőrizd. Inkább most vitázzunk egy számról, mint később.\n\nEgyütt újraszámoljátok. Amikor elveszed a pénzt, a gondosan összehajtott papír nála marad.",
    "npc.initiative.loanOffer.result.decline": "Elutasítod a kölcsönt. {name} elteszi a zsetonokat.\n\n– Ajánlat volt, nem parancs.\n\nBecsukja a kis füzetet.\n– És ne hidd, hogy megsértődtem. Én is szeretem a zsebemben tartani a zsetonjaimat.",
    "npc.initiative.callFavor.title": "Behajtott szívesség",
    "npc.initiative.callFavor.scene@hard": "{name} elállja a kijáratot, mielőtt hármat léphetnél.\n\n– A szívesség. Ma esedékes. Ládákat kell hordani, egy óra.\n– Most rögtön?\n– Most rögtön. Azt hitted, elfelejtettem? Én semmit sem felejtek. Ez az egyetlen erényem.\n\nEgy hüvelykujj a ládák felé bök.\n\n– Jössz, vagy elmondjam az egész folyosónak, hogyan fizeted a tartozásaidat?",
    "npc.initiative.callFavor.scene@soft": "{name} zavartan utolér, és a kötényébe törölgeti a kezét.\n\n– Nem szeretek kérni. De emlékszel a szívességre? Ládákat kell hordanom, és a hátam már nem bírja.\n– Ma?\n– Ha tudsz. Egy óra, nem több. Ha nem megy, megértem. Majd találok valakit.\n\nLátszik rajta, hogy nem fog.",
    "npc.initiative.callFavor.scene": "{name} épp indulás előtt talál rád.\n\n– Emlékszel arra a szívességre? Ládákat kell áthordanom. Egy óra, nem az egész nap.\n– Ma?\n– Igen. Tegnap szívesebben kértem volna, de tegnap még nem tudtam, hogy rám hagyják ezt a felfordulást.\n\nA ládákra, majd rád néz.\n\n– Segítséggel el tudom vinni őket. Puszta nézéstől nem tűnnek el. Jössz?",
    "npc.initiative.callFavor.accept": "Rászánok egy órát",
    "npc.initiative.callFavor.refuse": "Nem teszem meg a szívességet",
    "npc.initiative.callFavor.resultTitle": "A szívesség",
    "npc.initiative.callFavor.result.accept": "Egy órán át ládákat hordasz {name} mellett. Az utolsó nehezebb, mint mondták.\n\n– Erről megfeledkeztem.\n– Persze.\n– Nyugodtan szidj le. De előbb tedd le.\n\nRövid köszönetet kapsz. Még járó szívességek: {favors}.",
    "npc.initiative.callFavor.result.refuse": "Nemet mondasz. {name} egy darabig némán áll a ládák előtt.\n\n– Majd találok más megoldást.\n\nA válasz nyugodt. A folytatása kevésbé.\n\n– Ha legközelebb azt mondod, számíthatok rád, tudni fogom, mit ér.\n\nMég járó szívességek: {favors}.",
    "npc.initiative.debtDemand.title": "A tartozásnak arca van",
    "npc.initiative.debtDemand.scene@hard": "{name} a mellkasodhoz nyom egy papírfecnit: {amount} zseton.\n\n– Tudsz olvasni? Akkor olvasd.\n– Kérhetted volna másképp is.\n– Kértem másképp. Kétszer. Fejben még udvariasan is.\n\nA papír ott marad, kicsit túl erősen nyomva.\n\n– Szóval most megmondod, mit tervezel. És gyorsan mondod.",
    "npc.initiative.debtDemand.scene@soft": "{name} egy papírfecnit csavargatva lép oda hozzád, és nem meri rögtön kihajtani. Rajta: {amount} zseton.\n\n– Bocsáss meg. Utálom ezt csinálni.\n– Szólhattál volna korábban.\n– Tudom. Háromszor próbáltam. Egyszer sem tudtam befejezni a mondatot.\n\nA papír kicsit remeg.\n\n– Csak hát… nekem is kell. Gondolod, hogy menni fog?",
    "npc.initiative.debtDemand.scene": "{name} megállít a folyosón, és egy darab papíron felírt számot mutat: {amount} zseton.\n\n– Mond ez neked valamit?\n– Másképp is megkérdezhetted volna.\n– Megtehettem volna. Eleget ismételgettem már magamban ezt az összeget.\n\nÖsszehajtja, majd újra kinyitja a papírt.\n\n– Csak azt akarom tudni, mit tervezel. Nekem is be kell osztanom a napjaimat.",
    "npc.initiative.debtDemand.pay": "Kifizetem, amit tudok ({amount} zseton)",
    "npc.initiative.debtDemand.extend": "Több időt kérek",
    "npc.initiative.debtDemand.refuse": "Megmondom, hogy nem fizetek",
    "npc.initiative.debtDemand.resultTitle": "Magántartozás",
    "npc.initiative.debtDemand.result.gone": "{name} újra átnézi a nyilvántartást, fellapoz két oldalt, majd visszafordul.\n\n– Várj. Nem... ezt már rendeztük.\n\nHagyod egy kicsit nyúlni a csendet.\n\n– Jó. Tévedtem. Nem kell így nézned. Elismerem.\n\nNem maradt tartozás.",
    "npc.initiative.debtDemand.result.partial": "Átadsz {paid} zsetont. {name} sorba rendezi őket, majd összezárja a markát.\n\n– Rendben. Elfogadom, amennyit ma adni tudsz.\n– És a többi?\n– A többi továbbra is megvan. Úgy tegyek, mintha elfelejtettem volna?\n\nMég {remaining} zsetonnal tartozol.",
    "npc.initiative.debtDemand.result.paid": "Átadsz {paid} zsetont {name} kezébe. Lassan kétszer is megszámolja.\n\n– Jó. Ennyi volt.\n\nMég vársz valamire.\n\n– Mi az? Beszédet szeretnél? Kvitek vagyunk.",
    "npc.initiative.debtDemand.result.extended": "Még két napot kérsz. {name} kis ideig nem válaszol, majd előveszi a gyűrött papírt.\n\n– Negyvennyolc óra. És még egy zseton a haladékért.\n– Legalább bízhatnál bennem.\n– Annyira bízom, hogy várok. Arra nem, hogy abbahagyjam a számolást.\n\nAz új tartozás összesen {amount} zseton.",
    "npc.initiative.debtDemand.answer.extensionRefused": "Haladékot kérsz. {name} már a mondat vége előtt megrázza a fejét.\n\n– Nem. Kaptál már időt.\n– Nem azt kérem, hogy engedd el a tartozást.\n– Én sem. Azt kérem, fizesd ki.",
    "npc.initiative.debtDemand.result.refuse": "Kijelented, hogy nem fogsz fizetni. {name} úgy néz rád, mintha a „még” szóra várna.\n\n– Nem kell beszélned velem. Rám sem kell nézned. Attól a zsetonok még nem tűnnek el.\n\nNagyon gondosan összehajtja a papírt.",
    "npc.initiative.grudge.title": "Nem felejtette el",
    "npc.initiative.grudge.scene@hard": "{name} szándékosan nekedmegy, vállal a válladnak.\n\n– Nocsak. Te.\n– Mit akarsz?\n– Semmit. Csak látni akartam, lesütöd-e még a szemed, amikor szembejössz velem.\n\nKinyitod a szád. Közbevágnak.\n\n– Tartsd meg a kifogásaidat. Emlékszem, mit csináltál. És sokáig fogok emlékezni, hidd el. Esténként nincs más dolgom.\n\nOtt marad előtted, és várja, hogy te lépj félre elsőként.",
    "npc.initiative.grudge.scene@soft": "{name} megáll előtted, és látod, hogy vörös a szeme.\n\n– Beszélhetnék veled? Csak egy percre.\n– Mondd.\n– Nem tudok továbblépni. Megpróbáltam. Azt mondom magamnak, biztos megvolt az okod, aztán eszembe jut, mit csináltál, és kezdődik elölről.\n\nEgy kéz gyorsan megtöröl egy szemet.\n\n– Nem akarok kiabálni veled. Csak meg szeretném érteni. Legalább emlékszel rá?",
    "npc.initiative.grudge.scene": "{name} hangemelés nélkül elállja az utadat.\n\n– Kérdezhetek valamit?\n– Tessék.\n– Amikor elmész mellettem, mit gondolsz? Hogy már mindenki elfelejtette?\n\nVálaszolni kezdenél, de leint.\n\n– Nem, várj. Nem kérek szép magyarázatot. Csak tudni akarom, emlékszel-e arra, amit tettél.\n\nVárja a választ. Neki ez a történet nem ért véget azzal, hogy te már nem beszéltél róla.",
    "npc.initiative.grudge.memory": "Ami még mindig nem hagyja nyugodni: {memory}.",
    "npc.initiative.grudge.apologize": "Elismerem, és bocsánatot kérek",
    "npc.initiative.grudge.dismiss": "Azt mondom, lépjen túl rajta",
    "npc.initiative.grudge.resultTitle": "Régi sérelem",
    "npc.initiative.grudge.result.apologize": "Bocsánatot kérsz, anélkül hogy elmagyaráznád, miért kellett volna a másiknak megértenie. {name} végighallgat, majd elnéz melletted.\n\n– Köszönöm, hogy kimondtad.\n\nMegkérdezed, ettől jobb lett-e.\n\n– Ma még nem. De rosszabb volt, amikor úgy tettél, mintha mi sem történt volna.",
    "npc.initiative.grudge.result.dismiss": "Azt mondod {name} felé, hogy ne hozza fel folyton a múltat.\n\n– Értem. Azt is én válasszam meg, mikor szabad emlékeznem rá?\n\nVállat vonsz. Halkabban folytatja:\n\n– Még azt hittem, hajlandó vagy meghallani. Most már tudom.\n\nTovábbi magyarázatot sem kér, elmegy.",
    "npc.initiative.sexualApproach.title": "Egyenes meghívás",
    "npc.initiative.sexualApproach.scene.compulsion": "{name} minden bevezetés nélkül odalép hozzád.\n\n– Tudom, hirtelen jöttem. De állandóan azon gondolkodom, te is úgy nézel-e rám, ahogy én rád.\n\nKicsit túl gyorsan elmosolyodik.\n\n– Ha neked is van kedved, találhatnánk egy félreeső helyet. Most vagy máskor, ahogy szeretnéd.\n\nA választ várja, és nem tesz úgy, mintha más ügyben jött volna.",
    "npc.initiative.sexualApproach.scene.desire": "{name} megáll melletted, megvárja, hogy mások elmenjenek, aztán újra rád néz.\n\n– Valami teljesen hétköznapi dologról akartam beszélni. Elfelejtettem, miről.\n\nMost komolyabban mosolyog.\n\n– Szeretnék egy kicsit kettesben lenni veled. Van kedved keresni egy nyugodtabb helyet?\n\nA meghívás nem követel semmit.",
    "npc.initiative.sexualApproach.acceptNow": "Menj most {name} után",
    "npc.initiative.sexualApproach.acceptLater": "Egyezz bele egy későbbi találkozóba",
    "npc.initiative.sexualApproach.later": "Javasolj másik időpontot",
    "npc.initiative.sexualApproach.decline": "Utasítsd vissza",
    "npc.initiative.sexualApproach.resultTitle": "Egy meghívás",
    "npc.initiative.sexualApproach.result.scheduled": "Megbeszélitek a találkozót. Még egyszer ellenőrzi a helyet és időpontot: {place}, {date}, {time}.\n\n– Rendben. Megpróbálok nem fél órával korábban érkezni.\n\nA randevú bekerül a feladataid közé. A többiről majd együtt döntötök.",
    "npc.initiative.sexualApproach.result.scheduleFailed": "Próbáltok megfelelő időpontot keresni, de mindegyikbe beleszól egy másik kötelesség.\n\n– Mintha a napjaink szándékosan csinálnák – mondja fáradt mosollyal.\n\nNem tudtok randevút kitűzni. Az érdeklődés megvan, de semmi nincs beírva.",
    "npc.initiative.sexualApproach.result.decline": "Elutasítod a meghívást. {name} egy pillanatra lesüti a szemét, majd bólint.\n\n– Rendben. Kérdezni jöttem, nem mindenáron meggyőzni.\n\nFélreáll, hogy elmehess.",
    "npc.initiative.romanticApproach.title": "Megkeresett téged",
    "npc.initiative.romanticApproach.scene@hard": "{name} karba tett kézzel megáll előtted, mintha alkudozni készülne.\n\n– Jó. Nem kerülgetem, utálom az ilyet.\n– Hallgatlak.\n– Tetszel nekem. Szeretnék időt tölteni veled. Kettesben. Nem két munka között.\n\nAz áll felemelkedik, kicsit túl magasra ahhoz, hogy egészen magabiztos legyen.\n\n– Tessék. Kimondtam. Igent vagy nemet mondasz, és lépünk tovább.",
    "npc.initiative.romanticApproach.scene@soft": "{name} már egy ideje a folyosó közelében várhat, abból ítélve, ahogy összerezzen, amikor meglát.\n\n– Ó. Szia. Én… valami jobbat készítettem elő.\n– Hallgatlak.\n– Szeretnék időt tölteni veled. Csak mi ketten. Ha van kedved. Ha nincs, elfelejtjük, ígérem, nem leszek furcsa utána.\n\nIdeges nevetés.\n\n– Jó, egy kicsit furcsa. De nem sokáig.",
    "npc.initiative.romanticApproach.scene": "{name} utolér, de az első mondatot elveszíti, és újrakezdi.\n\n– Kérdezni akartam valamit. Nem, inkább javasolni.\n– Hallgatlak.\n– Szeretnék időt tölteni veled. Csak ketten. Nem öt percet a folyosón két feladat között.\n\nSzünet. Úgy nézi a kezét, mintha oda lennének írva a következő szavak.\n\n– Mondhatsz nemet. Csak tudni szeretném, neked is örömet okozna-e.",
    "npc.initiative.romanticApproach.accept": "Fogadd el",
    "npc.initiative.romanticApproach.decline": "Utasítsd vissza kíméletesen",
    "npc.initiative.romanticApproach.resultTitle": "Személyes meghívás",
    "npc.initiative.romanticApproach.result.scheduled": "Elfogadod. A találkozó helye és ideje: {place}, {date}, {time}.\n\n– Tényleg? Jó. Bocsánat, hallottam elsőre.\n\nA mosoly kissé megkésve érkezik. A randevú bekerül a feladataid közé; nem kell sietnetek.",
    "npc.initiative.romanticApproach.result.scheduleFailed": "Elfogadod az ötletet, majd összevetitek a szabad időpontjaitokat.\n\n– Akkor nem jó. És a következő?\n– Az sem.\n\nCsalódottan felnevet.\n\n– Nem vagyunk valami ügyesek a kezdésben, ugye?\n\nNem sikerül időpontot találni. Konkrét dátum nélkül váltok el.",
    "npc.initiative.romanticApproach.result.decline": "Kedvesen visszautasítod. {name} már a mondat vége előtt bólint.\n\n– Értem. Rendben. Köszönöm, hogy nem hagytál napokig találgatni.\n\nMosolyogni próbál, de csak félig sikerül.\n\n– Egy darabig ostobának érzem majd magam. Elmúlik.",
    "npc.initiative.gift.food": "egy adag ételt",
    "npc.initiative.gift.water": "egy kulacs vizet",
    "npc.initiative.gift.tokens": "{amount} zsetont",
    "npc.memory.romanticApproachDeclined": "az a pillanat, amikor visszautasítottad a személyes meghívását",
    "npc.initiative.coercion.title": "Egy visszautasítás, amely nem elég",
    "npc.initiative.coercion.scene.retaliation": "A nemet már kimondtad. {name} mozdulatlanná dermed.\n\n– Rendben. Legalább tudom, mit gondolsz rólam.\n– Nem ezt mondtam.\n– Nekem ugyanazt jelenti.\n\nKörbenéz, nem hallotta-e valaki.\n\n– Ne csodálkozz, ha emlékezni fogok erre a beszélgetésre.\n\nEz már nem meghívás. Nemet mondtál, most pedig azt szeretné, hogy megbánd.",
    "npc.initiative.coercion.scene.manipulation": "{name} az elutasításod után is a közeledben marad.\n\n– Én ott voltam melletted. Most meg, amikor én kérek valamit...\n– Már válaszoltam.\n– Tudom. Hallottam.\n\nDe halkabban folytatja:\n\n– Legalább megpróbálhatnád megérteni, mit érzek. Csak öt percet kérek.\n\nUgyanazt a követelést hallod más szavakkal. A válaszod nem változott.",
    "npc.initiative.coercion.scene.blackmail": "{name} megvárja, míg a járókelők távolabb érnek.\n\n– Mondhatsz nemet. De tudod, hogyan terjednek itt a történetek. Egy jól elhelyezett mondat, és már mindenki kérdezősködik.\n– Megfenyegetsz?\n– Csak elmondom, mi történhet.\n\nMegpróbál mosolyogni.\n\n– Elkerülhetnénk mindezt.\n\nA nemet most ürügyként használja a fenyegetéshez, nem beszélgetéshez.",
    "npc.initiative.coercion.scene.intimidation": "{name} elállja az utadat, amikor indulnál.\n\n– Várj. Még nem fejeztem be.\n– Én igen.\n\nNem áll félre.\n\n– Legalább nézz rám, ha hozzád beszélek.\n\nMegismétled, hogy elmész. Nem egy érv tart itt, hanem valaki, aki nem hajlandó szabaddá tenni az utat.",
    "npc.initiative.coercion.scene.force": "Hátralépsz, hogy elindulj. {name} elkapja a karodat.\n\n– Engedj el.\n– Két másodperc, csak hallgass meg...\n– Engedj el.\n\nErősebben szorít, amikor szabadulnál. Tovább beszél, de te már arra figyelsz, hogyan szabadítsd ki a karodat.",
    "npc.initiative.coercion.leave": "Utasítsd vissza újra és menj el",
    "npc.initiative.coercion.stand": "Tarts ki [Akaraterő {value}]",
    "npc.initiative.coercion.defuse": "Próbáld csillapítani a nyomást [Meggyőzés {value}]",
    "npc.initiative.coercion.counter": "Fenyegetőzz vissza [Megfélemlítés {value}]",
    "npc.initiative.coercion.resist": "Szabadulj ki [Harc {combat} / Erő {strength}]",
    "npc.initiative.coercion.yield": "Engedj a nyomásnak",
    "npc.initiative.coercion.resultTitle": "Nyomás a visszautasítás után",
    "npc.initiative.coercion.result.leave": "Megismétled a nemet, és megállás nélkül elmész {name} mellett.\n\n– Erről még beszélünk! – szól utánad.\n\nNem válaszolsz. Számodra a beszélgetés véget ért, még ha a másik fél nem is fogadta el a döntésedet. Sikerült elmenned.",
    "npc.initiative.coercion.result.defuseSuccess": "Nem változtatsz a válaszodon, de nem próbálod viszont megbántani {name} személyét.\n\n– Hallottalak. Nem akarom. És nem fogok mást mondani csak azért, hogy ne legyél csalódott.\n\nNagyot fújtat, majd félreáll.\n\n– Rendben. Abbahagyom.\n\nA nyomás megszűnik, de a kezdetét ez nem teszi semmissé.",
    "npc.initiative.coercion.result.defuseFailure": "Próbálod megnyugtatni {name} személyét, de minden mondatodból újabb vitát csinál.\n\n– Akkor legalább mondd el, miért.\n– Már nemet mondtam.\n– Az nem magyarázat.\n\nVéget vetsz a beszélgetésnek, és a szemrehányások ellenére elmész. Nem egyeztél bele.",
    "npc.initiative.coercion.result.counterSuccess": "Fenyegetéssel válaszolsz a fenyegetésre. {name} megtorpan és hátralép.\n\n– Jó. Látom, ma nem fogunk beszélgetni.\n\nNem hosszabbítod meg a konfliktust. Mogorván, de elenged. Az erőviszony megváltozott, a bizalom nem.",
    "npc.initiative.coercion.result.counterFailure": "Visszafenyegetsz. {name} nem hátrál.\n\n– Azt hiszed, ettől megijedek?\n\nEgyre durvább szavak hangzanak el. Egy pillanatig mindketten arra vártok, hogy a másik tegyen egy mozdulatot. Végül megegyezés nélkül, dühösebben váltok el.",
    "npc.initiative.coercion.result.resistSuccess": "Egy hirtelen rántással kiszabadítod a karodat. {name} fél lépést tesz utánad, aztán megáll.\n\n– Még egyszer ne érj hozzám.\n\nNem követ. Hátrálsz, amíg biztonságosan hátat fordíthatsz, majd elmész. A nem kívánt érintés véget ér.",
    "npc.initiative.coercion.result.resistFailure": "Megpróbálsz kiszabadulni, de a szorítás erős, a dulakodásban megsérülsz.\n\n– Elég!\n\nVégül kirántod a karodat, és kikerülsz a közeléből. Nem ered utánad. Még jóval később is megráz az, ami történt.",
    "npc.initiative.coercion.result.standSuccess": "A helyeden maradsz, és érthetően megismétled:\n\n– Nemet mondtam.\n\n{name} újabb választ keres, majd félrenéz.\n\n– Jó. Hallottam.\n\nHátralép. A harag megmarad, de a nyomás megszűnik, és távozhatsz.",
    "npc.initiative.coercion.result.standFailure": "Kitartasz akkor is, ha remeg a hangod.\n\n– Nem. Nem akarom.\n\nÚjabb szemrehányásokat kapsz. Sikerül távoznod, de a szavak még később is visszhangoznak benned. Nem engedtél.",
    "npc.initiative.coercion.result.yield": "Végül beleegyezel, mert félsz, mi történne, ha továbbra is nemet mondanál. Nem ezt akartad.\n\nEgy óra múlva egyedül vagy. Először azt ellenőrzöd, hogy a másik elment-e. Ami történt, nem szabad döntés volt, és a félelem megmaradt.",
    "npc.memory.sexualBoundaryDefied": "hogy a nyomás ellenére is nemet mondtál",
    "npc.memory.playerYieldedToCoercion": "az alkalom, amikor a nyomás miatt engedtél",
    "npc.memory.sexualApproachDeclined": "a meghívás, amelyet megalázás nélkül utasítottál vissza",
    "npc.memory.dateAgreed": "a négyszemközti találkozó, amelybe beleegyeztél",
    "npc.memory.hurt": "valami, amit tettél vele",
    "npc.memory.cruelJoke": "a kegyetlen tréfa, amit a rovására sütöttél el",
    "npc.memory.insult": "a sértés, amit a fejéhez vágtál",
    "npc.memory.spatOn": "az a pillanat, amikor arcon köpted",
    "npc.memory.intimidated": "amikor megpróbáltad megfélemlíteni, hogy engedjen",
    "npc.memory.extorted": "a zsetonok, amelyeket erővel próbáltál elvenni tőle",
    "npc.memory.scammed": "a csalás, amivel megpróbáltad átverni",
    "npc.memory.targetedByRumor": "a pletyka, amit róla terjesztettél",
    "npc.memory.pickpocketed": "az, hogy rajtakapott, amikor a zsebében nyúlkáltál",
    "npc.memory.favorRefused": "a szívesség, amelyet nem voltál hajlandó teljesíteni",
    "npc.memory.debtRefused": "az, hogy nyíltan megtagadtad a tartozás kifizetését",
    "npc.memory.grudgeDismissed": "amikor azt mondtad, hogy lépjen túl rajta",
    "people.materialSigns": "Anyagi jelek",
    "npc.economy.sign.broke.plain": "Folt hátán folt, madzaggal pótolt szíj: valakinek az apró kényszermegoldásai, akinek kezd mindenből kifogyni.",
    "npc.economy.sign.broke.appraisal": "Semmi sem ér sokat abban, amit magánál tart: minden kopott, csak azért maradt meg, mert még használható. Bármit eladni most olyan lenne, mintha a karját vágná le.",
    "npc.economy.sign.broke.streetwise": "Már messziről elolvassa az árakat, mielőtt a standokhoz lépne, és a keze újra meg újra egy szinte üres zsetonos zsebet tapogat.",
    "npc.economy.sign.broke.preservation": "A fejadag csomagolását túl sokszor használták újra, és nincs nyoma tartalék kulacsnak vagy rendesen eltett ételnek.",
    "npc.economy.sign.broke.crafting": "A csizmán, a táskán és a szerszámokon csak vészfoltozások vannak: épp elég jók a további használathoz, de nem valódi javítások.",
    "npc.economy.sign.flush.plain": "A Bástyához képest ez szinte luxus: kevesebb kétségbeesett javítás, tisztább felszerelés, és egyetlen kéz sem szorul görcsösen a saját holmijára.",
    "npc.economy.sign.flush.appraisal": "Több tárgy is szebb nála a kelleténél, és jó pár zsetont érne, ha eladná. Ez valaki, aki nem az utolsó használható holmijából él.",
    "npc.economy.sign.flush.streetwise": "Egyetlen aggódó pillantás sem az árakra a standok előtt, nyoma sincs annak a reflexnek, ami azoké, akik estig minden zsetont megszámolnak.",
    "npc.economy.sign.flush.preservation": "Az ételt és a vizet úgy tartja, mint akinek még van tartaléka, nem csak a következő falatja.",
    "npc.economy.sign.flush.crafting": "A friss javítások rendes kapcsokkal és jó anyaggal készültek, nem azzal, ami a földön hevert. Itt volt miből választani.",
    "npc.initiative.requestHelp.title": "Halk kérés",
    "npc.initiative.requestHelp.scene": "{name} félreeső folyosón ér utol.\n\n– Valami megalázót kell kérnem tőled.\n– Mit?\n– Segítséget. Most nincs elég holmim, hogy kihúzzam a következő napokban.\n\nTúl gyorsan mondja, aztán nyugodtabban újrakezdi:\n\n– Nem azt kérem, hogy oldd meg az egész életemet. Csak egyszer segíts át ezen. Mondhatsz nemet is.",
    "npc.initiative.requestHelp.scene.ordinary": "{name} félreeső folyosón ér utol.\n\n– Valami megalázót kell kérnem tőled.\n– Mit?\n– Segítséget. Most nincs elég holmim, hogy kihúzzam a következő napokban.\n\nTúl gyorsan mondja, aztán nyugodtabban újrakezdi:\n\n– Nem azt kérem, hogy oldd meg az egész életemet. Csak egyszer segíts át ezen. Mondhatsz nemet is.",
    "npc.initiative.requestHelp.scene.sabotage": "{name} félrehív.\n\n– A szabotázs óta folyton azt próbálom pótolni, ami hiányzik. Amint egy dolgot elrendezek, másból fogyok ki.\n\nMegkérdezed, mire lenne szükség.\n\n– Arra, hogy kibírjam a következő napokat. Tudom, ez nem magyarázza meg, hogyan jutottunk idáig.\n\nHátranéz, majd hozzáteszi:\n– Nem akarom mindenkinek újra elmesélni. Tudsz segíteni?",
    "npc.initiative.requestHelp.scene.burnerTribute": "{name} halkan megszólít.\n\n– A Égetőknek fizetett sarc, tudod... Mindenki számolt. Az én számaim már nem jönnek ki.\n\nMegkérdezed, mi hiányzik.\n\n– Amivel átvészelem a következő napokat. És ne mondd, hogy jobban kellett volna terveznem. Már hallottam.\n\nEgy üres csomag körül bontogatja, majd visszaköti a madzagot.\n\n– Ha tudsz segíteni, mondd meg. Ha nem, keresek mást.",
    "npc.initiative.requestHelp.give.tokens": "Adj {amount} zsetont",
    "npc.initiative.requestHelp.give.food": "Adj egy fejadagot",
    "npc.initiative.requestHelp.give.water": "Adj egy kulacs vizet",
    "npc.initiative.requestHelp.refuse": "Visszautasítom",
    "npc.initiative.requestHelp.cannot": "Mondd, hogy nincs mit nélkülöznöd",
    "npc.initiative.requestHelp.resultTitle": "Tartozás könyvelés nélkül",
    "npc.initiative.requestHelp.result.give": "Átadsz {gift} {name} kezébe. Egy pillanatig csak nézi, amit kapott.\n\n– Köszönöm. Szerencsében reménykedtem, nem ilyen gyors válaszban.\n\nÓvatosan elteszi.\n\n– Ha tudok, viszonozni fogom. Ma még nem; ezt jobb tisztán látni.",
    "npc.initiative.requestHelp.result.refuse": "Nemet mondasz. {name} szinte azonnal bólint.\n\n– Igen. Értem.\n\nIndulna, de még hozzáteszi:\n\n– Vagyis nem, inkább más választ szerettem volna. De nem foglak kioktatni.\n\nTovábbi kérlelés nélkül elmegy.",
    "npc.initiative.requestHelp.result.unable": "Átnézed a készletedet. Nincs elég abból, amit kért.\n\n{name} figyel, majd lassan megrázza a fejét.\n\n– Ne borítsd ki az egész táskádat csak azért, hogy bebizonyítsd, nincs semmid.\n\nVisszapakolsz.",
    "npc.initiative.repayHelp.title": "Valami visszatér",
    "npc.initiative.repayHelp.scene": "{name} egy kis csomaggal közeledik, amelyet nyilván többször kibontottak és visszacsomagoltak.\n\n– Emlékszel, amikor kisegítettél?\n– Igen.\n– Azt mondtam, nem felejtem el.\n\nForgatja a csomagot a kezében.\n\n– Tessék. Nem tudom, ezt vártad-e. De szeretnék visszaadni valamit, mielőtt megint bajba kerülök.",
    "npc.initiative.repayHelp.accept": "Fogadd el, amit visszaad",
    "npc.initiative.repayHelp.waive": "Mondd, hogy tartsa meg",
    "npc.initiative.repayHelp.resultTitle": "Viszonzás",
    "npc.initiative.repayHelp.result.accept": "{name} átadja {gift}. Elfogadod.\n\n– Jó – sóhajt fel. – Legalább nem kell minden találkozásunkkor fejben újraszámolnom.\n\nKezet fogtok, aztán röviden felnevet.\n\n– Legközelebb beszélhetnénk valami másról is?",
    "npc.initiative.repayHelp.result.waive": "Azt mondod {name} felé, hogy tartsa meg, amit felajánlott.\n\n– De megígértem, hogy visszaadom...\n– Tudom. Tartsd meg.\n\nSokáig néz rád, aztán elteszi a csomagot.\n\n– Rendben. Megpróbálom nem újabb adósságként kezelni.",
    "npc.initiative.repayHelp.result.delayed": "{name} kibontja a csomagot. Ami benne kellett volna legyen, nincs ott, vagy mégsem adható oda.\n\n– Nem. Várj. Biztos voltam benne, hogy ide tettem.\n\nMegvárod, amíg másodszor is átnéz mindent.\n\n– Sajnálom. Visszajövök, amikor tényleg adhatok valamit.",

});

/* Runtime romance rendezvous. */
Object.assign(setup.translations.hu, {
    "romance.date.task.title": "Randevú {name} társaságában",
    "romance.date.task.description": "{name} és te itt találkoztok: {place}. Időpont: {date}, {time}. Legfeljebb egy órával korábban is érkezhetsz.",
    "romance.date.scheduled": "\"Ne két ajtó között, mint a tolvajok. Rendes randevút.\" {name} láthatóan már végiggondolta: {place}, {date}, {time}. A találkozó bekerült a feladataid közé.",
    "romance.date.immediate": "\"Majd máskor?\" {name} a falat nézi, a plafont, aztán téged. \"Aki itt holnapra halaszt valamit, azt a terveivel együtt temetik el.\"",
    "romance.date.scheduleFailed": "Mindketten szeretnétek újra találkozni, de a következő napokban nem találtok megfelelő időpontot.",
    "romance.date.unavailable": "Ebből a helyzetből nem lehet intim találkozás.",
    "romance.date.meetAction": "Találkozás vele: {name}",
    "romance.intimacy.title": "Intim találkozás — {name}",
    "romance.intimacy.note": "Kölcsönös beleegyezésen alapuló találkozás felnőttek között. Bármikor lassíthatsz, változtathatsz a hangnemen vagy megállhatsz.",
    "romance.intimacy.intro.immediate.1": "{name} nem akar hivatalos randevút szervezni. Amint találtok egy kis magánteret, gyorsan eltűnik köztetek a távolság.",
    "romance.intimacy.intro.immediate.2": "Nincs sok szertartás. Most az számít, mennyire jól olvassátok egymás reakcióit, ahogy a találkozás intenzívebbé válik.",
    "romance.intimacy.intro.planned.1": "A megbeszéltek szerint találkozol vele: {name}. Ezúttal egyikőtöknek sem kell úgy tenni, mintha véletlen lenne.",
    "romance.intimacy.intro.planned.2": "A beszélgetés nem marad sokáig ártatlan. Amikor végre találtok egy kis magánteret, a folytatás azon múlik, hogyan kezeled a pillanatot.",
    "romance.intimacy.stage.opening": "Elég közel vagytok ahhoz, hogy a következő mozdulat meghatározza a találkozás hangulatát.",
    "romance.intimacy.stage.close": "A bizonytalanság halványul. Minden reakció jelzi, hogy vezess, kövess vagy változtass a ritmuson.",
    "romance.intimacy.stage.rhythm": "Kialakult köztetek egy ritmus. A kisebb változtatásoknak most sokkal nagyobb súlya van.",
    "romance.intimacy.stage.intense": "A találkozás keményebbé és intenzívebbé vált. Az élvezet, a kellemetlenség és a bizalom sokkal közelebb került egymáshoz.",
    "romance.intimacy.stage.check": "Eléggé lelassítasz ahhoz, hogy tisztán lásd a másik reakcióit, mielőtt eldöntöd, folytatod-e.",
    "romance.intimacy.feedback.gentle": "A gyengédebb ritmust örömmel fogadja; láthatóan ellazul.",
    "romance.intimacy.feedback.boundary": "Ez túl sok volt. Megfeszül, és a határ teljesen egyértelmű.",
    "romance.intimacy.feedback.intense": "Az erősebb intenzitás azonnali és lelkes választ vált ki.",
    "romance.intimacy.feedback.restless": "A túl sok gyengédség frusztrálja; közvetlenebb folytatást akar.",
    "romance.intimacy.feedback.balanced": "Veled marad, és a reakciói elég világosan mutatják a következő lépést.",
    "romance.intimacy.feedback.listening": "Teret adsz neki, hogy ő diktálja a ritmust. A feszültség csökken, ahogy alkalmazkodsz.",
    "romance.intimacy.feedback.selfish": "Főleg magadra figyelsz. Észreveszi, hogy a saját reakciói másodlagossá váltak.",
    "romance.intimacy.feedback.takeover": "A türelmetlenség kezdeményezéssé válik; átveszi az irányítást és erőteljesebb ritmust szab.",
    "romance.intimacy.prompt": "Hogyan folytatod?",
    "romance.intimacy.action.tender": "Gyengéden és figyelmesen folytatni",
    "romance.intimacy.action.listen": "Hagyni, hogy a másik diktálja a ritmust",
    "romance.intimacy.action.balanced": "Átvenni a kezdeményezést, figyelve a reakcióit",
    "romance.intimacy.action.rough": "Intenzívebbé tenni a találkozást",
    "romance.intimacy.action.selfish": "A saját élvezetedre összpontosítani",
    "romance.intimacy.action.stop": "Megállítani a találkozást",
    "romance.intimacy.meter.tension": "Feszültség",
    "romance.intimacy.meter.partnerPleasure": "Az ő élvezete",
    "romance.intimacy.meter.arousal": "Izgalom",
    "romance.intimacy.meter.pain": "Fájdalom",
    "romance.intimacy.meter.playerPleasure": "A te élvezeted",
    "romance.intimacy.tension.stressed": "Feszült",
    "romance.intimacy.tension.restless": "Türelmetlen",
    "romance.intimacy.tension.calm": "Nyugodt",
    "romance.intimacy.ended": "A találkozás véget ért",
    "romance.intimacy.ending.shared": "Elég jól olvassátok egymást ahhoz, hogy mindketten elégedetten és láthatóan közelebb kerülve fejezzétek be.",
    "romance.intimacy.ending.partner": "Megtalálod, ami neki jó. Mélyen elégedetten fejezi be a találkozást.",
    "romance.intimacy.ending.player": "Te érsz el előbb a csúcsra. A pillanat intim marad, de nem teljesen kiegyensúlyozott.",
    "romance.intimacy.ending.selfish": "Főleg a saját kielégülésedet hajszolod, alig figyelve az övére. Az utána maradó távolság nyilvánvaló.",
    "romance.intimacy.ending.pain": "A találkozás túl messzire megy. A fájdalom minden mást elnyom, és a pillanat hirtelen véget ér.",
    "romance.intimacy.ending.boundary": "A feszültség túl erőssé válik. A másik fél véget vet a találkozásnak.",
    "romance.intimacy.ending.angry": "A frusztráció nyílt haraggá válik, és a találkozás rosszul végződik.",
    "romance.intimacy.ending.stop": "Megálltok, mielőtt bármelyikőtök átlépne egy határt. Nem erőltetitek tovább a pillanatot.",
    "romance.intimacy.close": "Bezárás"
});

/* v0.4.3: the same social reaction from a harsh or a gentle resident, see
 * setup.SocialActions.toneLine. Everyone else keeps the lines above. */
setup.SocialActions.TONE_LINES = setup.SocialActions.TONE_LINES || {};
setup.SocialActions.TONE_LINES.hu = {
    complimentGood: {
        hard: [
            "\"Ja. Tudom.\" Aztán egy féloldalas mosoly, amit nem neked szántak.",
            "\"Ne olyan hangosan, még azt hiszik, kedves vagyok.\" A bókot azért megtartja."
        ],
        soft: [
            "\"Tényleg?\" Egy kéz a karodon, csak egy pillanatra. \"Tudod, ezt régen mondta nekem bárki.\"",
            "\"Köszönöm. És neked mondja néha valaki?\" Komolyan kérdezi. Várja is a választ."
        ]
    },
    complimentBad: {
        hard: [
            "\"Tartsd meg a kenőcsödet. Nem égettem meg magam.\"",
            "\"Aki utoljára így beszélt velem, annak a csizmám kellett. Neked mi kell?\""
        ],
        soft: [
            "\"Kedves tőled. De nem gondolod komolyan, és ez látszik. Nem baj.\"",
            "Zavart mosoly, nem találja a helyét. \"Erre sosem tudom, mit mondjak. Tehetünk úgy, mintha nem mondtad volna?\""
        ]
    },
    friendlyGood: {
        hard: [
            "\"Mi van?\" Aztán halkabban: \"Ja. Szia. Azt hittem, követelni jöttél valamit.\"",
            "Egy biccentés az állával. A Bastion ezen felén ez ölelésnek számít."
        ],
        soft: [
            "\"Ó, szia! Ettél legalább?\" Ez jön minden más előtt.",
            "Két kézzel integet vissza. Az egyikben egy tál volt; a fele megmaradt."
        ]
    },
    friendlyBad: {
        hard: [
            "\"Ismerjük egymást? Nem. Akkor tedd el a kezed.\"",
            "Úgy méregeti a mozdulatodat, mint egy foltot. \"Végeztél?\""
        ],
        soft: [
            "\"Ne haragudj. Ma ne. Nem miattad.\" Talán egy kicsit mégis.",
            "Egy mosoly bocsánatot kér helyetted is, aztán szelíden másfelé fordul."
        ]
    },
    hugGood: {
        hard: [
            "Az ölelés inkább birkózófogás. Két ütés a hátadra, a tüdőd is belerendül. \"Na. Rá ne szokj.\"",
            "\"Ha ezt elmeséled valakinek, azt mondom, sírtál.\" Pedig nem te engeded el később."
        ],
        soft: [
            "Úgy ölel, ahogy egy gyereket takarnak be. \"Jól van. Remegsz. Tudtad, hogy remegsz?\"",
            "Arca a válladon, hosszan kifújja a levegőt. \"Még egy kicsit. Kérlek. Senki sem néz.\""
        ]
    },
    hugBad: {
        hard: [
            "\"Érj hozzám, és eltöröm az ujjad. Válaszd ki, melyiket.\"",
            "Egy nyitott tenyér a mellkasodon tart távol. Ott is marad, amíg meg nem érted."
        ],
        soft: [
            "\"Ne. Bocsánat, nem ellened szól. Nem bírom, ha hozzám érnek.\" Helyette kapsz egy mosolyt.",
            "Félúton megállítja a karodat, nem durván, és visszateszi a helyére. \"Inkább beszélgessünk.\""
        ]
    },
    flirtGood: {
        hard: [
            "\"Tíz perce kerülgeted. Térj a tárgyra, tetszel nekem.\"",
            "\"Van benned mersz. Vagy rossz a szemed.\" Ráérősen végigmér. \"Mindegy is, folytasd.\""
        ],
        soft: [
            "\"Ó. Te... nekem mondod?\" Hátrapillant, a biztonság kedvéért. Nincs ott senki más.",
            "\"Ha most rögtön felelek, butaságot mondok.\" Fülig vörös. \"De igen. Én is.\""
        ]
    },
    flirtBad: {
        hard: [
            "\"Egy heti fejadagért sem.\" Kis szünet. \"Kettőért sem.\"",
            "\"Nem. Ha még egyszer próbálkozol, hangosabban mondom, hadd élvezze mindenki.\""
        ],
        soft: [
            "\"Kedves tőled, tényleg. De hazudnék neked, és te jobbat érdemelsz egy hazugságnál.\"",
            "\"Nem... úgy nem.\" Az ujjai a ruhája ujját csavargatják. \"Ugye nem haragszol?\""
        ]
    },
    dateGood: {
        hard: [
            "\"Jó. De ha késel, elmegyek. És megeszem a te részedet is.\"",
            "\"Egy randevú. Itt. Láttad már ezt a helyet?\" Rövid, rekedt nevetés. \"Igen. Persze hogy igen.\""
        ],
        soft: [
            "\"Igen!\" Túl gyors, túl hangos. A szája elé kapja a kezét. \"Vagyis... igen. Szívesen.\"",
            "\"Kerítenem kell egy inget, ami nem lyukas.\" Elmosolyodik. \"Vagy jó helyen lyukas. Igen, ott leszek.\""
        ]
    },
    dateBad: {
        hard: [
            "\"Te meg én?\" Magától jön a nevetés, és nem kedves. \"Nem. De kösz, ez jólesett.\"",
            "\"Hetente egy szabad estém van. Nem fogom elpazarolni.\""
        ],
        soft: [
            "\"Biztos nehéz volt megkérdezni.\" Csend. \"A válasz nem. Szomorú vagyok, hogy ezt kell mondanom.\"",
            "\"Inkább maradj olyasvalaki, akivel beszélgetek. Nincs belőlük sok.\""
        ]
    },
    kissGood: {
        hard: [
            "\"Hallgass, és gyere ide.\" Megmarkolja a gallérodat, és ezzel el is dőlt.",
            "A csók kicsit fogat koccant. \"Au.\" Káromkodás, nevetés. \"Még egyszer. De jobban.\""
        ],
        soft: [
            "\"Igen.\" A csók előtt az arcodra teszi a kezét, mintha meg akarna győződni róla, hogy tényleg ott vagy.",
            "\"Igen, szeretném.\" A csóknak hamu- és levesíze van. Egyikőtök sem panaszkodik."
        ]
    },
    kissBad: {
        hard: [
            "\"Hátrébb.\" Egyetlen szó. Hátrálsz.",
            "\"Nem. Mit hittél? Hogy köszöntem, és ezzel meg is volt?\""
        ],
        soft: [
            "Két ujjal a szádon állít meg. \"Nem. Ezt ne. Jól megvoltunk így, beszélgetve.\"",
            "\"Nem.\" Kicsit elcsuklik a hangja. \"Ne vedd rossz néven. De nem.\" Ott maradsz, ahol vagy."
        ]
    },
    jokeGreat: {
        hard: [
            "Ugatásszerű nevetés, ököllel a válladba. \"Te hülye.\" Ez nyilván dicséret. A vállad nem biztos benne.",
            "\"A fenébe, ez jó. Holnap elsütöm, és azt mondom, az enyém.\""
        ],
        soft: [
            "Könnyesre neveti magát. \"Hagyd abba, fáj a hasam.\" A csuklójával törli meg a szemét. \"Köszönöm. Rég volt ilyen.\"",
            "\"Jaj, ez gonosz!\" És újra rátör a nevetés, a karodba kapaszkodik, hogy el ne essen."
        ]
    },
    jokeFlat: {
        hard: [
            "\"Temettem már nálad viccesebb embert.\"",
            "\"Meséld el az őröknek. Lecsuknak, és végre nyugtunk lesz.\""
        ],
        soft: [
            "\"Várj, mindjárt értem.\" Őszintén igyekszik, ráncolja a homlokát. \"Nem. De jól mesélted.\"",
            "Megérkezik egy kis nevetés, későn és kissé túl udvariasan. \"A szándék a fontos.\""
        ]
    },
    jokeHurt: {
        hard: [
            "\"Mondd még egyszer.\" Nagyon nyugodt a hangja. \"Gyerünk. Mondd el úgy, hogy rám nézel.\" Nem mondod.",
            "\"Szerencséd, hogy jó kedvem van.\" Azon az arcon semmi sem hasonlít jókedvre."
        ],
        soft: [
            "\"Ó.\" Lesüti a szemét. \"Nem gondoltam, hogy így látsz.\"",
            "Bólogat, többször, túl gyorsan. \"Nem, nem, vicces. Bennem van a hiba.\" Nem vicces, és a hiba benned van."
        ]
    },
    badJokeOffended: {
        hard: [
            "\"Ismételd meg.\" Feltűri az ujját, egyiket a másik után. \"Erre a fülemre rosszul hallok.\"",
            "\"Egyszer valaki lenyeleti veled a nyelvedet. Remélem, az első sorban ülök majd.\""
        ],
        soft: [
            "\"Miért mondasz ilyeneket?\" Nem is szemrehányás. Tényleg tudni szeretné.",
            "Kinyitja a száját, becsukja. \"Tudod, kedveltelek.\" Múlt időben."
        ]
    },
    insult: {
        hard: [
            "\"Ennyi telik tőled? Anyám reggelinél is jobbakat mondott.\"",
            "Egy köpés landol egyujjnyira a lábadtól. \"Te meg az a szar vagy, amit a Rondék maguk után hagynak.\""
        ],
        soft: [
            "Először semmi. Aztán: \"Rossz napod lehet.\" Nincs benne gúny, és ezt nehéz lenyelni.",
            "\"Rendben.\" A keze keres valamit, amit elrakhatna, de nem talál. \"Rendben.\""
        ]
    },
    spit: {
        hard: [
            "Hüvelykujjal törli le a köpést, aztán az ujját a te ruhádba. \"Megtalállak még.\"",
            "\"Jó.\" Csupa fog mosoly. \"Most már tudom, hányadán állunk.\" És hátra sem nézve elmegy."
        ],
        soft: [
            "Könnybe lábad a szeme, mielőtt végigtörölné az arcát. Gyorsan elmegy, hogy ne lehessen örömöd benne.",
            "\"Nem bántottalak.\" Ruhaujj az arcán, egy lépés hátra, aztán még egy. \"Soha nem bántottalak.\""
        ]
    },
    intimidateSuccess: {
        hard: [
            "\"Jól van, jól van.\" Az ökle zárva marad, de lent. \"Beszélj. De gyorsan, mielőtt meggondolom magam.\"",
            "Hamisan csengő vigyorgás. \"Te nyertél. Ma. Mit akarsz?\""
        ],
        soft: [
            "\"Erre semmi szükség.\" Remeg a keze. \"Elég lett volna kérni. Mondd, mit akarsz.\"",
            "Összehúzza a vállát, mint zuhogó esőben. \"Igen. Jó. Amit akarsz. Csak ne kiabálj.\""
        ]
    },
    intimidateFailure: {
        hard: [
            "\"Gyere közelebb.\" Az ujjai udvariasan hívogatnak. \"Nem? Mindjárt gondoltam.\"",
            "\"Ma reggel a levesemtől jobban féltem.\""
        ],
        soft: [
            "\"Te nem ilyen vagy.\" Meg sem remeg a hangja. \"És ha mégis, akkor is nem.\"",
            "Látszik rajta a félelem. A lába viszont nem mozdul. \"Nem. Sajnállak, de nem.\""
        ]
    },
    extortSuccess: {
        hard: [
            "{amount} zseton csattan a tenyeredben. \"Költsd el gyorsan. Sosem tudni, mi történik az emberrel.\"",
            "\"{amount} zseton. Előtted számolom ki, hogy egyetértsünk abban, mennyivel tartozol nekem.\""
        ],
        soft: [
            "{amount} zseton, még meleg a sokáig szorongató kéztől. \"Ennivalóra volt. De vidd.\"",
            "\"{amount} zseton.\" Alig hallani. \"Ha tényleg kell neked, jó. Ha nem, remélem, rosszul alszol majd.\""
        ]
    },
    extortFailure: {
        hard: [
            "\"Gyere, vedd el.\" Széttárja a karját, a zsebei jól látszanak. Nem mész oda.",
            "\"Rossz ajtón kopogtatsz. Itt én szoktam zsarolni.\""
        ],
        soft: [
            "\"Nem. Számítanak rám, ezekre a zsetonokra.\" Remeg az álla; a válasza egyáltalán nem.",
            "\"Ha éhes vagy, mondd meg. De így nem kapsz semmit.\""
        ]
    },
    scamFailure: {
        hard: [
            "\"Tíz éve én is eladtam ugyanezt a mesét. Az enyém megállt a lábán.\"",
            "Három lassú taps. \"Most tűnj el, mielőtt hívok valakit, akinek kevesebb a humora.\""
        ],
        soft: [
            "\"Szerettem volna hinni neked.\" A zsetonok egyenként visszakerülnek az erszénybe. \"Tényleg.\"",
            "\"Rosszul hazudsz.\" Szinte gyengéden mondja. \"Tudod, ez inkább jó jel.\""
        ]
    },
    pickpocketFailure: {
        hard: [
            "Kicsavarja a csuklódat, mielőtt a zseb aljáig érnél. \"Kell még neked ez a kéz?\"",
            "\"Három éve senki sem merte.\" Hideg mosoly. \"Majdnem elfelejtettem, milyen jó érzés szorítani.\""
        ],
        soft: [
            "Szelíden kihúzza a kezedet a zsebéből, és visszaadja. \"Kérhettél volna. Most már nem.\"",
            "Összerezzen, aztán egy pillantás, ami egy pofonnál is jobban fáj. \"Ó. Te voltál az.\" És elmegy."
        ]
    },
    giftExcellent: {
        hard: [
            "\"Azt akarod, hogy sírjak?\" Az ajándék gyorsan eltűnik, az arca még gyorsabban elfordul. \"Kösz. Na. Kimondtam.\"",
            "\"Aki hozzányúl, annak kiverem a fogát.\" Ennél szebb köszönetet aligha kapsz."
        ],
        soft: [
            "\"Nekem?\" Két kézzel a melléhez szorítja az ajándékot. \"Előre szólok, ezzel fogok aludni.\"",
            "\"Emlékeztél...\" A mondat itt elakad. Gyors puszi az arcodra, aztán a pirulás."
        ]
    },
    giftGood: {
        hard: [
            "\"Mi a csapda?\" Minden oldalról megforgatja. \"Nincs? Jó. Elteszem.\"",
            "Mordulás. Aztán némi gondolkodás után: \"Kösz.\" Látszik, hogy ritkán használja ezt a szót."
        ],
        soft: [
            "\"Ó, nem kellett volna. Neked is olyan kevés van.\" De csillog a szeme, és az ajándék már otthonra talált.",
            "\"Megosztom valakivel, nem baj?\" A szeme már keresi is, hogy kivel."
        ]
    },
    giftRejected: {
        hard: [
            "\"Engem nem lehet megvenni. Legalábbis ezzel nem.\"",
            "\"Vidd vissza a vackodat, mielőtt eldobom.\""
        ],
        soft: [
            "\"Nem fogadhatom el.\" Óvatosan rázárja az ujjaidat az ajándékra. \"Tartsd meg. Neked előbb lesz rá szükséged.\"",
            "\"Nem, tényleg. Nem tudnám viszonozni, és nem hagyna aludni.\""
        ]
    },
    npcGift: {
        hard: [
            "\"Vidd: {gift}. Mielőtt meggondolom magam. És ne köszönd meg, attól ideges leszek.\"",
            "Mellbe taszít valamivel: {gift}, a tiéd. \"Úgy nézel ki, mint egy hulla. Rossz fényt vetsz rám.\""
        ],
        soft: [
            "\"Gondoltam rád.\" Amit kapsz: {gift}. Jó ideje várhatott már abban a zsebben. \"Ne mondj nemet.\"",
            "\"Nekem megvan mindenem.\" Nem igaz, és ezt hallani is. Mégis a tiéd: {gift}."
        ]
    },
    npcGiftEmpty: {
        hard: [
            "\"Adni akartam valamit.\" A zsebei üresek. Káromkodik. \"Ne nézz ide, ez megalázó.\"",
            "\"Egyszer akarok kedves lenni, és nincs semmim. Micsoda élet.\""
        ],
        soft: [
            "\"Várj, volt nálam...\" Minden zsebét átnézi, kétszer is. \"Azt hiszem, már odaadtam valakinek. Buta vagyok. Majd holnap.\"",
            "\"Ma nincs semmim.\" Jobb híján a kezedre teszi a kezét. Meleg. \"Tessék. Ennyim van.\""
        ]
    },
    npcRacket: {
        hard: [
            "\"{amount} zseton. Rohadt éjszakám volt, úgyhogy ne vitatkozz.\" Egy váll már el is állja az utadat.",
            "Egy ujj megkopogtatja a zsebedet, ott, ahol csörög. \"{amount} zseton. Látod, jó zenei hallásom van.\""
        ],
        soft: [
            "\"Kell {amount} zseton.\" Kerüli a tekintetedet. \"Ez nem kérés. Bárcsak az lenne, de nem az.\"",
            "\"{amount} zseton, és békén hagylak.\" Nem erre való hang. \"Ne nézz így rám. Kérlek. Add ide.\""
        ]
    },
    npcRacketPaid: {
        hard: [
            "A {amount} zseton egyet ugrik a tenyerében, a súlya kedvéért. \"Józan eszed van. Nem szeretem az ilyet, de most kapóra jön.\"",
            "\"{amount}. Megvan mind.\" Kacsintás. \"Legközelebb készítsd elő, úgy gyorsabb.\""
        ],
        soft: [
            "Egyenként veszi el a {amount} zsetont, mintha égetne. \"Nem kérem, hogy megértsd.\"",
            "\"Köszönöm.\" Kicsúszik a száján, zsarolás közben. A {amount} zseton eltűnik, az arca pedig ég a szégyentől."
        ]
    },
    npcRacketRefused: {
        hard: [
            "Elismerő füttyentés. \"Nem, mi?\" Egy ujj messziről megszámolja a fogaidat. \"Élvezd, amíg mind megvan.\"",
            "\"Te választottál.\" Egy köpés a csizmád mellé. Szorosan mellé. \"Én mindent feljegyzek.\""
        ],
        soft: [
            "\"Jó.\" Egy pillanatnyi megkönnyebbülés, amit gyorsan elrejt. \"Jó. Felejtsd el, amit mondtam.\"",
            "Leereszti a kezét. \"Azt se tudom, mit csináltam volna, ha igent mondasz.\" Megmaradnak a zsetonjaid."
        ]
    },
    npcScam: {
        hard: [
            "\"Hivatalos engedély. {amount} zseton.\" Egy hüvelykujj takarja a pecsétet. \"Ne kérdezz, mert megsértődöm.\"",
            "\"{amount} zseton az engedély. Meg is lehetsz nélküle. Az őrök imádják, aki megvan nélküle.\""
        ],
        soft: [
            "\"Ez egy engedély. Vagyis hát, segít.\" Gondosan válogatja a szót. \"{amount} zseton. Neked olcsóbban adom.\"",
            "\"Nem szeretném, ha bajba kerülnél.\" Előkerül egy engedély, kissé túl messze a szemedtől. \"{amount} zseton, és nyugodtan alszom.\""
        ]
    },
    npcIntimidation: {
        hard: [
            "\"Tudod, mit szeretek benned?\" Csend. \"Én sem. Úgyhogy vigyázz magadra.\"",
            "Lassan leporolja a válladat, ahogy öltönyt készítenek elő temetésre. \"Vigyázz magadra.\""
        ],
        soft: [
            "\"Nem vagyok rossz ember.\" Kicsit remeg a keze. \"Ne tegyél azzá.\"",
            "\"Sokáig türelmes voltam mindenkivel.\" Nagyon halkan. \"Ennek vége. Azt akartam, hogy tőlem tudd meg.\""
        ]
    },
    npcRumor: {
        hard: [
            "\"Három változatom van a történetedre. A legjobbikban kirabolsz egy halottat.\" Szélesedik a mosolya. \"Melyikkel kezdjük?\"",
            "\"Egy mondat a fejadagos sorban, és holnap beleköpnek a levesedbe. Egyetlenegy. Még a szavakat válogatom.\""
        ],
        soft: [
            "\"Kérdezgettek rólad.\" Az ujjai egy szegélyt babrálnak. \"Nem feleltem. Egyelőre. Jó lenne, ha volna okom rá, hogy ez így maradjon.\"",
            "\"Nem szeretek másokról beszélni.\" Bánatos sóhaj. \"De ha bántanak, beszélek. Nem tehetek róla.\""
        ]
    },
    npcCounterSuccess: {
        hard: [
            "Megfeszül az orrcimpája, ökölbe szorul a keze, aztán kinyílik. \"Mi ketten még találkozunk, ha sötét lesz.\" És hátralép.",
            "\"Hohó.\" Feltartja a kezét, játszott derűvel. \"Ez harap.\" De a hátralépés valódi."
        ],
        soft: [
            "A kölcsönvett bátorság egyszerre elszáll. \"Bocsánat. Bocsánat. Nem tudom, mi ütött belém.\"",
            "\"Ne bánts.\" Megszokásból az arca elé kapta a karját. Ezt a szokást nem te tanítottad neki."
        ]
    },
    npcCounterFailure: {
        hard: [
            "\"Még egyszer, mélyebb hangon.\" Egy ujj megigazítja a tartásodat. \"És húzd ki magad, ha fenyegetsz valakit.\"",
            "Őszinte, szinte meleg nevetés. \"Ó, ez jólesett. Gyere máskor is.\""
        ],
        soft: [
            "\"Látod, te is csak játszod.\" Szelíd a hangja, de semmit sem enged. \"Nekem legalább okom van rá.\"",
            "Egy pislogás, ennyi. \"Mondtak már nekem rosszabbat is. Otthon.\" Nem jut eszedbe válasz."
        ]
    }
};
