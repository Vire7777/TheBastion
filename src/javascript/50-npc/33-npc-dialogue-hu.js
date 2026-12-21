"use strict";

/* Npc Dialogue — HU. */

setup.NPC = setup.NPC || {};
setup.NPC.CONVERSATION_LINES = setup.NPC.CONVERSATION_LINES || {};

setup.NPC.CONVERSATION_LINES.hu = {
    openingRejecting: [
        "\"Mi van?\" És semmi több. Neked kell kitalálnod, hol kezdd.",
        "Rád néz, szándékosan elfordítja a fejét, aztán jobb híján visszanéz. \"Igen?\"",
        "\"Gyorsan.\" Köszönés nem előzi meg.",
        "\"Miről van szó? Hogy tudjam, mikor sóhajtsak.\"",
        "Hátralép egyet, hogy távolságot tartson. \"Mit akarsz tőlem?\"",
        "\"Rosszkor jöttél.\" Szünet. \"Na jó. Mondd.\"",
        "Az állával int, hogy beszélj. Az arca többi része nem igyekszik.",
        "\"Mondd, amit akarsz.\" Karba fonja a kezét.",
        "\"Ha árulsz valamit, nekem már minden megbánásom megvan, ami kell.\"",
        "Már az első mondatod előtt felsóhajt. \"Mondd.\"",
        "\"Nincs nagy kedvem beszélgetni.\" De a lába nem mozdul.",
        "Felemeli az ujját. \"Beszédet ne tarts.\"",
        "\"Ne ilyen közel.\" Hátra kell lépned egyet, mielőtt bármi mást mondana.",
        "\"Ó. Egy beszélgetés. Már csak ez hiányzott.\" Egy türelmetlen kézmozdulattal azért jelzi, hogy kezdheted.",
        "Ráérősen végigmér a bakancsodtól az arcodig. \"Mi az?\"",
        "\"Hallak.\" Az arca nem árul el többet.",
        "\"Egyszerűen. Mit akarsz?\"",
        "\"Most nem alkalmas... Na jó, ha fontos, mondd.\"",
        "Kinyitja a száját, hogy elküldjön, aztán becsukja. \"Jó. Hallgatlak.\"",
        "Elég hosszú csend ahhoz, hogy elbizonytalanodj. \"Mondani akartál valamit?\""
    ],
    openingWary: [
        "\"Kérdezni akartál valamit?\" Mosoly még nincs. Talán később.",
        "Egy bólintás. Rád hagyja az első szavakat.",
        "Előbb mögéd néz, aztán jobbra-balra, csak utána felel. \"Igen?\"",
        "\"Hallgatlak. Azt nem ígérem, hogy egyetértek.\"",
        "\"Igen?\" A hangja magyarázatot vár, nem bocsánatkérést.",
        "Semmivel sem könnyíti meg a dolgod. Csak vár, hogy belekezdj.",
        "\"Mondd. Majd megmondom, tudok-e válaszolni.\"",
        "\"Hozzám beszélsz?\" Nincs benne gúny: úgy látszik, ritkán szólítják meg.",
        "\"A kérdés ingyen van?\" Félmosollyal próbálkozik, aztán visszavonul.",
        "Megáll rajtad a tekintete. \"Mi járatban?\"",
        "\"Nem vagyok bőbeszédű.\" Egy kis szünet. \"Attól még figyelek.\"",
        "\"Szia.\" A mosoly óvatos, de ott van.",
        "\"Ha mondani akarsz valamit, mondd.\"",
        "\"Ne ilyen hangosan.\" Egy lépés feléd, épp annyi, hogy halljon, egy se több.",
        "Az első pillantás átsiklik rajtad. A második megáll. \"Bocsánat. Mit mondtál?\"",
        "\"Remélem, nem a véleményemre vagy kíváncsi, az sosem jó semmire.\" Azért várja a kérdésedet.",
        "Negyedfordulat feléd, nem több. \"Igen?\"",
        "\"Beszélhetünk.\" A hangja nem ígér többet.",
        "\"Várj, máshol járt az eszem. Most már mondhatod.\"",
        "Egy pillantás az arcodra, egy másik a kezedre. Aztán: \"Hallgatlak.\""
    ],
    openingAcceptable: [
        "\"Ó, szia.\" Egy lépés oldalra, hogy helyet csináljon neked.",
        "\"Gyere. Mi újság?\" A mosoly előre ott van, akkor is, ha rossz hírt hozol.",
        "\"Jókor jöttél. Gondolkodtam. Kezdett veszélyessé válni.\"",
        "Apró mosoly, aztán int, hogy kezdheted.",
        "\"Szia. Beszélni akartál velem?\" Félreteszi, ami a kezében volt.",
        "\"Jól vagy?\" Kicsúszott a száján. \"Vagyis bocs, mondjad csak.\"",
        "\"Maradt egy kis jókedvem. Használd ki, a készletet nem garantálom.\"",
        "\"Igen, mondd.\" Egész testével feléd fordul.",
        "Már messziről kiszúr. Egy pillanatig habozik, aztán int, mielőtt egy szót is szólnál.",
        "\"Hallgatlak.\" Nem keres a vállad fölött érdekesebb látnivalót.",
        "\"Jó, hogy idejöttél beszélgetni.\" Mintha kicsit őt is meglepné, hogy kimondta.",
        "\"Kezdésnek valami könnyű kérdést? Jó benyomást szeretnék kelteni.\"",
        "Közelebb lépsz, és valaki feléd emeli a fejét. \"Szia. Mire van szükséged?\" Nem hangzik kötelességnek.",
        "Gyors mosoly, szinte rögtön el is rejti. \"Igen?\"",
        "\"Most van egy percem. Na, mondd.\"",
        "\"Hé!\" Helyet csinál neked, aztán várja, mi járatban vagy.",
        "\"Remélem, nincs nagy baj?\" A mosoly azért megjön, kicsit korábban a kelleténél.",
        "\"Gyere, talán beszélgetve minden gondunkat megoldjuk. Vagy legalább érdekesebbé tesszük.\"",
        "A keze megáll munka közben. \"Igen, igen, itt vagyok.\"",
        "\"Mi az?\" És a kérdés tényleg választ vár."
    ],
    nameFull: [
        "{fullName} vagyok.",
        "{fullName}. Téged hogy szólítsalak?",
        "{fullName}. Ennyi.",
        "{fullName}. Most mondd, mi járatban vagy.",
        "{fullName}. A nevem ingyen van. A többit meglátjuk.",
        "A nevem? {fullName}.",
        "{fullName}. Miért, emlegetett valaki?",
        "{fullName}. Legközelebb ezt már nem kell megkérdezned.",
        "Hívj csak így: {fullName}.",
        "{fullName}. A tiédet is megpróbálom megjegyezni. Nem ígérek semmit.",
        "{fullName}. Nem kell suttogni.",
        "A nevem {fullName}.",
        "{fullName}. Ja, csak ezt akartad tudni?",
        "{fullName}. Mire kell a nevem?",
        "{fullName}. Kezdetnek legyen ennyi.",
        "{fullName}. Látod? Egy egyszerű válasz. Becsüld meg.",
        "Engem úgy hívnak, hogy {fullName}.",
        "{fullName}. A teljes nevemet kérted, hát tessék.",
        "{fullName}. Jobb, mint úgy integetni egymásnak, hogy azt se tudjuk, kinek.",
        "{fullName}. Mára ennyit kapsz."
    ],
    nameFirst: [
        "{firstName}.",
        "{firstName}. Maradjunk ennyiben.",
        "Szólíts így: {firstName}. És téged?",
        "A keresztnevem elég: {firstName}.",
        "{firstName}. A többiből úgysem tudnál meg sokat.",
        "{firstName}. A teljes nevem tényleg kell?",
        "A keresztnevem {firstName}.",
        "Egyelőre hívj így: {firstName}.",
        "{firstName}. Kezdetnek nem rossz, ugye?",
        "{firstName}. A vezetéknevemet megtartom magamnak.",
        "{firstName}. Egyszerre egy adatot. Még megfájdul a fejed.",
        "Csak {firstName}, kérlek.",
        "{firstName}. Ugye nem írod fel sehova?",
        "{firstName} a keresztnevem.",
        "{firstName}. A többi az én dolgom.",
        "{firstName}. Nem kell mindent egyszerre elmondanunk egymásnak.",
        "{firstName}. Ha szólni akarsz, erre is odafordulok.",
        "A keresztnevemet megmondom: {firstName}.",
        "{firstName}. Nem ellened szól. Csak óvatos vagyok.",
        "Jegyezd meg: {firstName}. Ennyi elég."
    ],
    workFull: [
        "Itt {job} vagyok.",
        "{job}. A munka érdekel, vagy csak ismerkedsz?",
        "{job}. Nem sokkal többet tudok mondani róla.",
        "{job}. Ez a rövid változat. A hosszú fárasztóbb.",
        "{job}. Van valami konkrét kérdésed?",
        "{job}. Miért? Mondtak valamit a munkámról?",
        "{job}, ez a foglalkozásom.",
        "{job} vagyok. Ha van kérdésed, csak bátran. Nem ígérem, hogy jól magyarázok, de megpróbálom.",
        "{job}. Azt mondják, a munka jót tesz. Még ellenőrzöm.",
        "{job}. Ha róla beszélek, mintha még mindig dolgoznék.",
        "{job}. És te mit csinálsz itt?",
        "{job}. Ezzel foglalkozom itt.",
        "{job}. Ismered valamennyire ezt a munkát?",
        "{job}. Igen, kimondva már nem hangzik olyan nagy dolognak.",
        "{job}. Igyekszem rendesen csinálni. Aztán hogy ki mit gondol róla...",
        "{job}. Utána beszélhetünk valami másról?",
        "A kérdésedre válaszolva: {job}.",
        "{job}. Nem fogok szónoklatot tartani róla.",
        "{job}. Megmutatni könnyebb, mint elmagyarázni, de megpróbálhatom.",
        "{job}. Ne nézz így. Valakinek ezt is meg kell csinálnia."
    ],
    workVague: [
        "Kiveszem a részem.",
        "A munkát a munkahelyen hagyom.",
        "Nehéz dolgokat viszek egyik helyről, ahol semmire sem jók, a másikra, ahol szintén nem.",
        "Részleteket nem mondok.",
        "Ó, semmi izgalmas, higgy nekem. Inkább mesélj valami másról.",
        "Miért akarod tudni, hol dolgozom?",
        "Amit reggel a kezembe adnak. Változik. A bér nem.",
        "Nem messze innen. Néha nem elég messze.",
        "Tényleg a munkáról beszéljünk? Ennyi erővel az Égetők listájáról is beszélhetnénk.",
        "Egyelőre nem tartozik rád, mivel foglalkozom.",
        "Csak beszélgetsz, vagy oka is van a kérdésnek?",
        "Talán beszélünk róla, ha jobban ismerjük egymást.",
        "Nem szeretném, ha a munkámra szűkítenének le.",
        "Megjavítom, amit mások eltörnek. Mindig van mit csinálni.",
        "Eleget ahhoz, hogy tönkremenjen a hátam. Ahhoz nem, hogy jóllakjak.",
        "Erről ne kérdezz.",
        "Nem szeretem, ha túl könnyű tudni, hol találnak meg.",
        "A harang előtt kelek, és utána érek haza. A többi nem számít.",
        "Beszélgethetünk anélkül is, hogy minden ügyemet elmondanám, nem?",
        "Ha nem bánod, nem megyek bele a részletekbe."
    ],
    wellbeingPositive: [
        "Most egész jól.",
        "Jól. És jólesik, hogy megkérdezed.",
        "Panaszkodhatnék, de egy részét ki kellene találnom.",
        "Jól. Végigaludtam az éjszakát. Ritkán esik meg.",
        "Jól, igen. Ezt valahogy mindig félek hangosan kimondani.",
        "Jól. Most az egyszer kifizettek rendesen.",
        "Most az egyszer kedvem van beszélgetni. Jókor jöttél.",
        "Még az embereket is elviselem. Ez azért mond valamit.",
        "Ma reggel meleget ettem. Az sokat segít.",
        "Nem rosszul. Maradhat ennyi a válasz?",
        "Jól. Remélem, te is.",
        "Jól. Próbálom nem elrontani azzal, hogy azon gondolkodom, mi minden történhet.",
        "Most épp senkit sem harapnék meg. Nálam ez a mérce.",
        "Jól. Amíg tart, kihasználom.",
        "Jól. A hátam egész délelőtt békén hagyott.",
        "Jól érzem magam. Így könnyebb beszélgetni, nem?",
        "Jobban, mint amilyennek az arcom alapján látszik.",
        "Ha azt mondom, jól, megkérdezed, mit titkolok?",
        "Nyugodt vagyok. Ha túl közelről nézem, elszáll.",
        "Őszintén? Jól. Neked is ezt kívánom."
    ],
    wellbeingNeutral: [
        "Megvagyok. Sokkal többet nem tudok mondani.",
        "Közepesen. És te?",
        "Pontozzam? Azt se tudom, hányból.",
        "Megvagyok. Munka, leves, ágy. Semmi új.",
        "Semmi, ami miatt ne tudnék dolgozni. Nekem ez elég.",
        "Azt mondtam volna, jól. Most, hogy kérdezed, elgondolkodtam rajta.",
        "Lehetne rosszabb. Jobb is, gondolom.",
        "Nincs nagy újság. Beszélgetni attól még lehet.",
        "Keresek valami eredeti választ, de nincs: megvagyok.",
        "Rosszul aludtam. Megint a szomszédok. Azon kívül semmi.",
        "Megvagyok. Várom a heti bért, mint mindenki.",
        "Bírom. Ez is valami.",
        "Elég jól ahhoz, hogy a te válaszodat is meghallgassam. És veled mi van?",
        "Egy órát álltam sorban egy szappanért. Tényleg tudni akarod a többit?",
        "Azt mondom, megvagyok. Nem hazugság, csak nem túl pontos.",
        "Nincs nagyon kedvem mérleget vonni.",
        "Elboldogulok.",
        "Most jól. A holnapért nem felelek.",
        "Semmi izgalmas mesélnivalóm nincs. Attól még maradhatsz.",
        "Egyszerűen válaszolok: nem rosszul."
    ],
    wellbeingLow: [
        "Nem túl jól. Nem akarok belemenni.",
        "Nem valami jól. Maradj kicsit, ha van időd.",
        "Ez az a helyzet, amikor jobban örülnék egy másik kérdésnek.",
        "Félek, hogy látszik rajtam. Ezek szerint igen.",
        "Rosszul. Udvariasságból sem fogok mást mondani.",
        "Még állok a lábamon. Vedd ezt válasznak.",
        "Köszönöm, hogy megkérdezed. Nem kellemes a válasz, de köszönöm.",
        "Minden erőfeszítésbe kerül. Még elmondani is.",
        "Jó lenne azt mondani, jól vagyok, anélkül, hogy azon járnék, elhiszed-e.",
        "Tegnap óta nem ettem. Nem azért mondom, hogy segíts. Te kérdezted.",
        "Kell egy kis nyugalom.",
        "Beszélhetnénk másról? Talán az többet segítene.",
        "Ma nincs sok erőm beszélgetni.",
        "Nem kell kitalálnod, mit mondj. Nekem sem sikerül.",
        "Nem jól. Tudom, hogy ez kevés válasz egy nagy kérdésre.",
        "Nem zavar, hogy itt vagy. Csak ne várj most sokat tőlem.",
        "Nem szeretném azt hallani, hogy majd elmúlik. Most nem.",
        "Egyszerre egy dolog. A leves, aztán a nap, aztán majd meglátjuk.",
        "Ne vedd rossz néven, ha hallgatok.",
        "Egy darabig inkább nem beszélnék."
    ],
    wellbeingTense: [
        "Túl sok dolog jár egyszerre a fejemben. Egyik sem várja ki a sorát.",
        "Nehezen kapcsolok ki.",
        "Megígértek nekem egy helyet, és most senki sem beszél róla. Figyelek.",
        "Megismételnéd? Néztelek, de nem figyeltem. Bocsánat.",
        "Dolgozik az agyam. Az eredménnyel nem biztos, hogy egyetértek.",
        "Választ várok a Tanácstól. Három napja. Rosszul alszom.",
        "Olyan, mint a Lista előtt, érted? Csak azt sem tudom, mire várok.",
        "Nem nagyon szeretnék magyarázkodni.",
        "Figyelek, de fogalmazz egyszerűen.",
        "Próbálok odafigyelni. Ha megismételtetem, nem miattad van.",
        "Jobb lenne, ha a gondolataim nem vágnának egymás szavába.",
        "Nem találom a helyem.",
        "Jó lenne azt mondani, csak képzelődöm. Az megnyugtatna.",
        "Rövidre foghatnánk?",
        "Szembenézek a dolgokkal. Nem élvezet.",
        "Van valami témád, ami elterelné a figyelmemet?",
        "Túl sokat figyelek a saját gondolataimra. Csak körbe-körbe járok.",
        "Nem tudom letenni a dolgokat. Maguktól visszajönnek.",
        "Felsorolhatnám, mi foglalkoztat. Van hová leülnöd?",
        "Az okát megtartom magamnak. A hangulatom viszont látszik."
    ],
    wellbeingGuarded: [
        "Jól. Ennyit akarok mondani.",
        "Miért érdekel?",
        "Kedvességből kérdezed, vagy keresel valamit?",
        "Az udvarias válasz az, hogy jól. Maradjunk annál.",
        "Inkább nem válaszolnék.",
        "Nem szeretnék erről beszélgetni.",
        "A gondjaim nem tartoznak rád.",
        "Minél kevesebbet mondok, annál kevésbé kell azon törnöm a fejem, hová jut el.",
        "Hangulatfelmérést végzel? Az enyémhez írd be, hogy nincs mit mondani.",
        "Megvagyok. Keresel valakit?",
        "Vannak dolgok, amiket megtartok magamnak. Ez is ilyen.",
        "Ezt hagyjuk.",
        "Nem szeretem, ha az arcomra van írva, jól vagyok-e vagy sem.",
        "Talán attól függ, meddig tart ez a beszélgetés.",
        "Kérdezd azt, aki küldött. Én megvagyok.",
        "Nem kell mindent tudnod.",
        "Nem kértem, hogy a hangulatommal foglalkozzanak.",
        "Az okaimat megtartom magamnak. Egyszerűbb így.",
        "Elfogadod, ha nem válaszolok? Most ez van kéznél.",
        "Hallottam a kérdést. Ennyiben hagyom."
    ],
    smallTalkWarm: [
        "„Azokat szereted jobban, akik túl sokat beszélnek, vagy akik meg se szólalnak? Vigyázz, mindkettőn megsértődöm.” A mosoly kicsit elrontja a hatást.",
        "Magyarázni kezd, aztán megáll és felnevet. „Nem, elvesztettem a fonalat. Tegyél úgy, mintha nagyon okosat mondtam volna.”",
        "A semmiből indultok, hogyan kell a legjobban kettévágni egy adagot, és nevetséges komolysággal vitatkoztok róla. Senki sem akarja abbahagyni.",
        "„Láttad a kölyköt, aki az adagokat osztja? Az ujjain számol, és mindig a mi javunkra téved. Ne mondd el senkinek.”",
        "„Szeretek haszontalan dolgokról beszélni. Legalább itt senki sem várja, hogy sikerüljön.”",
        "„Képzeld el, hogy mi választhatnánk a menüt. Mit kérnél? És ne mondd, hogy valami finomat. Az már nekem is eszembe jutott.”",
        "Az arcára van írva az ellenvetés, de hagyja, hogy befejezd. „Jó. Most várj, mert ebben nem értek egyet.”",
        "„Túl sokat beszélek?” Nincs időd felelni: „Ez jó jel. Máskor sosem tudom, mit mondjak.”",
        "Mindketten nevettek egy buta apróságon. „Komoly dolgokról kéne beszélnünk.” Egyikőtök sem kezd bele.",
        "„Ebben tévedsz.” Nem bántóan. Jön egy magyarázat, aztán egy csend, ami a válaszodra vár.",
        "„Ma reggel volt egy lyuk az adagsorban. Senki sem mert előrelépni. A végén mind nevettünk, mint a bolondok.”",
        "„Kéne pár előre gyártott válasz. Időt spórolnánk.” Kikiáltói hangon: „Minden rossz, kivéve amikor nem.”",
        "„Emlékszel, mit mondtál legutóbb? Gondolkodtam rajta. Igazad volt, és ez bosszant.”",
        "Barátságosan vitatkoztok, hogy a keddi leves volt-e rosszabb, vagy a csütörtöki. Egyikőtök sem enged.",
        "Bocsánatkérésbe kezd egy ügyetlen megjegyzés miatt, aztán a mosolyodat látva elakad. „Jó. Csak beképzeltem.”",
        "„Folytasd, figyelek.” Ez most nem udvarias módja annak, hogy másra gondoljon.",
        "Egy érv annyira összegabalyodik, hogy végül felemeli a kezét. „Jó, már magamat sem értem. Nyertél, de csak feladással.”",
        "„Meséld el a napodat. Ne az udvarias változatot. Azt, amelyikben a bosszantó emberek vannak.”",
        "„Jobban szeretek így beszélgetni. Nem kell minden szó mögött keresni valamit.”",
        "Egy téma kifullad, jön magától a következő. A Zúgás ott dübörög valahol alattatok; most az egyszer alig hallod."
    ],
    smallTalkReserved: [
        "„Igen. Értem, mire gondolsz.” Többet nem mond, de nem néz el rólad.",
        "Pár mondat a heti adagokról, a hamuról, ami megint hullik. Se kínos, se különösebben bensőséges.",
        "„Ó, a véleményemet kérdezed? Azt hittem, csak mesélsz.” Gondolkodik egy kicsit, és őszintén felel.",
        "„Az időjárásról beszéljünk? Előbb meg kellene egyeznünk, mit nevezünk itt szép időnek.”",
        "„Az őrök műszakot váltottak a kapunál. Csak mondom.” Vállvonás, és ennyi volt a beszélgetés.",
        "„Nincs igazán véleményem erről.” A téma elakad, de nem fordít hátat neked.",
        "„Nem tudom, mit feleljek. De meghallgatlak.” És így is lesz, egyszer sem vág közbe.",
        "Egy ideig a ciszternák melletti szivárgásról beszéltek: ki látta, kinek kéne megjavítania. Senkinek, persze.",
        "„Nem beszélek sokat. Ettől még nem tartom butaságnak, amit mondasz.”",
        "Belekezd egy megjegyzésbe, javítja, aztán elveszíti a fonalat. „Na mindegy. Érted, mire gondolok.”",
        "„Legalább egyelőre egyikőnk sem akar eladni valamit a másiknak.” Egy apró mosoly, nem több.",
        "Biztonságos témáknál maradtok: a leves, a hideg, a sor az adagokért. A többi várhat.",
        "„És te mit gondolsz?” Nincs benne csapda: a kérdés csak választ vár.",
        "„A harmadikon lakó öreg mostanában erősebben köhög. Áthallatszik a falon.” Egy biccentés, aztán semmi.",
        "„Nem ez a kedvenc témám, de mesélj.” A hangja barátságosabb a szavainál.",
        "Csend. „Keresem, mit mondhatnék erre. Nem jut eszembe semmi.” Mindkettőtöket megmosolyogtatja, és a csend már nem olyan nehéz.",
        "„Ez is egy nézőpont. Biztos van más is, de nincs erőm vitatkozni veled.”",
        "Szóba kerül a micéliumkenyér ára, az őrségváltás, a levesosztás ideje. Semmi személyes, és ez mindenkinek megfelel.",
        "„Erre nem gondoltam.” Pár másodpercig látszik, hogy dolgozik benne, aztán témát vált.",
        "„Ezt már kitárgyaltuk, nem?” Nehéz eldönteni, hogy ezzel csak udvariasan elküld-e."
    ],
    smallTalkCold: [
        "„Milyen választ vársz?” A tekintete már máshol jár.",
        "„A leves? A szokásos. Az idő? A szokásos. Még valami?”",
        "„Véleményre van szükséged, vagy közönségre?”",
        "Válasz, az van. Visszakérdezés soha. Mindig neked kell továbbvinni.",
        "„Mire akarsz kilyukadni?” Még az is gyanúsan hangzik a te szádból, ha a hamuról beszélsz.",
        "„Nincs kedvem beszélgetni. Senkivel, ha ez vigasztal.”",
        "„Igen. Nem. Talán.” A szavak változnak, az erőfeszítés nem.",
        "„Vannak témák, amiket nyugodtan elő se kell venni soha.”",
        "A tekintet valakit követ a tér túloldalán, nem téged. „Hm? Igen. Biztosan.”",
        "„Sokat kérdezel, te.” És nem dicséretnek hangzik.",
        "„Ne erőltessük, jó?” A többit neked kell kitalálnod.",
        "Visszakérdezésre vársz. Nem jön.",
        "„Őszinte véleményt akarsz? Válts témát. Vagy embert.”",
        "„Útban vagy.” Nem bántóan. Csak igaz.",
        "„Inkább hallgatok. Úgyis félreértenéd.”",
        "„Hallottad? Nincs mit hozzátennem.”",
        "„Vár rám egy sor. Beállsz helyettem? Nem? Hát akkor.”",
        "„Tartsunk szünetet? Szabad igent mondani.”",
        "Egy apróság, amiben nem értetek egyet, és máris megkeményedik a hangja. Hagyod.",
        "„Jó. Meghallgattalak.” Láthatóan már ez is sok volt."
    ],
    refusalPolite: [
        "Inkább nem válaszolnék.",
        "Köszönöm, hogy megkérdezted. Ezt mégis megtartom magamnak.",
        "Most nem.",
        "Kényelmetlen erről beszélnem. Hagyjuk, jó?",
        "Nem kerülgetem: nem.",
        "Rövid leszek. Nem, de udvariasan.",
        "Legutóbb, amikor beszéltem róla, az egész adagsor megtudta. Szóval nem.",
        "Szívesen beszélgetek veled. Erről nem.",
        "Itt nem. Túl sok a fül.",
        "Ne vedd magadra, jó? Nem, de nem ellened szól.",
        "Ezt megtartom magamnak. Bocsáss meg.",
        "Nincs szép magyarázatom. Csak egy nem, elég jó állapotban.",
        "Hagyjuk ennyiben, kérlek.",
        "Jobb, ha most megmondom: nem fogsz választ kapni.",
        "Nem. Beszélhetünk másról.",
        "Ha belekezdek, túl sokat mondok. Ismerem magam.",
        "Inkább a kenyér áráról kérdezz. Arra tudok válaszolni.",
        "És ne keress mögötte titkos igent. Nincs ott.",
        "Nem kell másképp megfogalmaznod. Erről nem beszélek, ennyi.",
        "Értem, mit kérdezel. Azért inkább hallgatok, ha nem bánod."
    ],
    refusalHarsh: [
        "Nem. Ne erőltesd.",
        "Ez kérdés, vagy azt próbálod, mennyi türelmem maradt?",
        "Tartogasd másnak a kíváncsiságodat.",
        "Ez nem tartozik rád.",
        "Nem adok semmit, amit ellenem fordíthatsz.",
        "Nem kell magyarázat ahhoz, hogy békén hagyj.",
        "Kitűnő kérdés. Tedd fel tőlem jó messze.",
        "Ugyanazt kérdezed, mint az ellenőr a múlt héten. Ő is ugyanezt a választ kapta.",
        "Kérdezd az őröket, imádnak válaszolni.",
        "Nem tartozom neked válasszal.",
        "Nem tudom, kinek mondod tovább a dolgokat. Nekem ez elég ok a hallgatásra.",
        "Kérdezheted más szavakkal. Ugyanazt a nemet kapod.",
        "Én hallgatok. Próbáld ki te is.",
        "Ne nyomulj tovább.",
        "Nem, és a most nem nem azt jelenti, hogy később igen.",
        "Túléled enélkül az adat nélkül. Vállalom a kockázatot.",
        "Nem bízom ebben. Mondhatod igazságtalannak, nem változtat semmin.",
        "Itt megállunk.",
        "A hallgatásomnak elégnek kellene lennie.",
        "Mindenképpen kellemetlenné akarod tenni ezt a beszélgetést?"
    ],
    convinceSuccess: [
        "Egy kis csend, aztán bólintás. „Rendben.”",
        "„Jó. Ennyit legalább elmondhatok.” Halkan beszél tovább.",
        "„Ebben igazad van. Ne szokj hozzá.”",
        "„Ó. Így már jobban értem.” Kicsit leereszti a vállát.",
        "„Meg fogom bánni, érzem.” De azért válaszol.",
        "„Jó. Te vetted a fáradságot a magyarázatra, én is veszem a válaszra.”",
        "Vesz egy nagy levegőt, mint aki hideg vízbe dugja a kezét. Most nem kertel.",
        "„Ebben az egyben. Többen nem.” Feltartja az ujját, hogy egyértelmű legyen.",
        "„Bosszantó, amikor egy érv megáll a lábán.” Egy sóhaj, aztán jön a válasz.",
        "„Ó, ezt nem így fogtam fel. Várj.” Elréved a tekintete, keresi, hogyan mondja el hazugság nélkül.",
        "Egy pillanatra a tekintetedet keresi. „Vigyázol majd arra, amit mondok, ugye?”",
        "„Jó. Inkább elmondom egyenesen, mint hogy félrehalld valahol.”",
        "Még egy pillanatig mérlegel, összeszorított szájjal. Aztán sóhajt: „Jó.”",
        "„Abbahagyhatod a beszédet. Elmondom.”",
        "„Jó, rendben. Szóval.” Ha egyszer belekezdett, a többi szinte magától jön.",
        "„Választ kérsz, nem az egész életemet. Ennyit megtehetek.”",
        "„Ez maradjon köztünk, jó?” Körbenéz, aztán válaszol.",
        "„Ebben most megbízom benned.”",
        "Bólint, mintha leugrana egy nem túl magas falról. Aztán jön a válasz.",
        "„Ha válaszolok, hagyod végigmondani? Jó.”"
    ],
    convinceFailure: [
        "Végighallgat. Aztán lassan megrázza a fejét.",
        "„Értem. Akkor is nem.”",
        "„Láttam, mibe kerül itt a beszéd. Nem.”",
        "„Hosszabb lett, de a kérés ugyanaz.”",
        "„Ha rosszul sül el, nem te fizetsz meg érte.” Ennyi volt a vita.",
        "„Elhiszem, hogy komolyan gondolod. Nem elég.”",
        "Nem jön válasz. Csak egy pillantás, ami arra vár, hogy témát válts.",
        "„Nem. Most te hallgass, a változatosság kedvéért.”",
        "Egy apró kézlegyintés, mintha hamut söpörne le. A téma lezárva.",
        "„Jól beszélsz. Látod, dicsérni tudlak anélkül is, hogy igent mondanék.”",
        "„Talán. Nekem viszont a talán nem elég.”",
        "„Lehetünk más véleményen anélkül, hogy egymásnak esnénk.” Felemeli a kezét, nyitott tenyérrel. Attól még nem.",
        "Az érved lepereg, mint víz a bádogról.",
        "„Ebben nem alkuszom.”",
        "„Végighallgattalak. Ennyit kapsz.”",
        "„Szép próbálkozás. Rossz közönség.”",
        "Minél jobban erősködsz, annál jobban összehúzza a szemét, mintha a szavaid mögé akarna látni.",
        "Hosszan, komolyan gondolkodik, már reménykedni kezdesz. Aztán: „Nem.”",
        "„Te vagy a harmadik ezen a héten, aki ezt kérdezi. Ettől nem leszek beszédesebb.”",
        "„Forgathatod, ahogy akarod. Akkor is te kérsz, én meg nemet mondok.”"
    ],
    ambientLore: [
        "Összedörzsöli az ujjait, mintha hamut akarna leverni róluk, pedig már nincs ott semmi. Aztán meglesz a szó.",
        "A vállad mögé néz, aztán visszatér a beszélgetéshez.",
        "Körbenéz, és halkabbra fogja. Magyarázat nincs.",
        "Egy kis oldallépés, hogy több helyed legyen.",
        "A szeme rajtad marad. Nem a kijáratot keresi.",
        "Átteszi a súlyát a másik lábára, elfintorodik, biztos a térde, aztán folytatja a mondatot.",
        "Egy válasz feljön, aztán megáll a szája szélén. Inkább hallgat még.",
        "Egyik ujja újra meg újra végigjár egy vonalat a másik tenyerén, észre sem veszi.",
        "Egy apró bólintással jelzi, hogy folytasd.",
        "Átfut egy mosoly, gyorsan elnyeli. Kár rákérdezni.",
        "Valahol becsapódik egy ajtó. Mindketten megvárjátok, hogy elhaljon a visszhang, mielőtt folytatjátok.",
        "Egy pillanatra a kezeden időzik a tekintete, aztán visszatér az arcodra.",
        "A következő téma előtt kihúzza a vállát, mintha egy ládát készülne felemelni.",
        "Két mondat között csak a Zúgás hallatszik. A csend kicsit tovább tart a vártnál.",
        "Amikor beszélsz, végig rajtad tartja a szemét, és a szája nem mozdul a válasz előtt.",
        "Egy szó nem jön. Egy kéz felrajzolja a levegőbe, sebaj, és megy tovább a mondat.",
        "A keze néhány másodpercre megáll.",
        "Felszalad egy szemöldök. Te döntöd el, neked szólt-e.",
        "Leengedi a karba tett kezét. A csend már nem olyan kínos.",
        "Halk lélegzetvétel előzi meg a következő mondatot."
    ]
};


/* Consolidated npc interface text (HU). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};
Object.assign(setup.translations.hu, {
    "conversation.category.discussion": "Beszélgetés",
    "conversation.category.common": "Hétköznapi cselekvések",
    "conversation.category.friendly": "Barátságos",
    "conversation.category.romantic": "Romantikus",
    "conversation.category.devious": "Alattomos",
    "conversation.category.hostile": "Ellenséges",
    "conversation.title": "Beszélgetés",
    "conversation.personMissing": "Ez a személy már nincs itt.",
    "conversation.askName": "Megkérdezed a nevét",
    "conversation.askFullName": "Megkérdezed a teljes nevét",
    "conversation.askWork": "Megkérdezed, mivel foglalkozik",
    "conversation.askWorkDetails": "További részleteket kérsz a munkájáról",
    "conversation.askBastion": "A Bástyabeli életről kérdezed",
    "conversation.askWellbeing": "Megkérdezed, hogy van",
    "conversation.smallTalk": "Váltotok néhány szót",
    "conversation.leave": "Elköszönsz",
    "conversation.category.departure": "A beszélgetés vége",
    "conversation.convince.persuasion": "Megnyugtatod [Meggyőzés {value}]",
    "conversation.convince.empathy": "Empátiával közelítesz [Empátia {value}]",
    "conversation.convince.deception": "Hihető indokot találsz ki [Megtévesztés {value}]",
    "conversation.convince.intimidation": "Fenyegetéssel szorítod meg [Megfélemlítés {value}]",
    "conversation.doNotInsist": "Nem erőlteted",
    "conversation.response.notInsist": "Nem erőlteted. Szemben kicsit leereszkednek a vállak, a kérdés pedig válasz nélkül marad.",
    "conversation.response.bastion.guard": "Tanuld meg a szabályokat. A hülyéket is; főleg azokat. Gyorsan feltűnik, ha valaki nem tartja be.",
    "conversation.response.bastion.medic": "Ne várd meg, amíg csak kúszva jutsz a gyengélkedőre. Az „elmúlik” egy mondat, nem kezelés.",
    "conversation.response.bastion.outside": "A falak segítenek. Nem oldanak meg mindent, biztos feltűnt. De odakint... inkább legyen fal, amire panaszkodhatok.",
    "conversation.response.bastion.worker": "Munka, aztán valami ennivaló. A többit próbáljuk mellészorítani. Nem valami nagy terv, tudom.",
    "conversation.response.bastion.generic": "Az emberek megnézik, mit csinálsz. Aztán véleményt alkotnak. Aztán nagyon nehezen változtatnak rajta. Szerencsére ez mindkét irányban működik.",
    "profession.unknown": "Ismeretlen",
    "profession.hunter": "Vadász",
    "profession.rondeRunner": "Ronde-futár",
    "profession.pharmacist": "Gyógyszerész",
    "profession.artist": "Művész",
    "profession.smuggler": "Csempész",
    "profession.fence": "Orgazda",
    "profession.unemployed": "Munkanélküli",
    "profession.apprentice": "Inas",
    "profession.child": "Gyermek",
    "conversation.mentor.category": "Képzés",
    "conversation.mentor.friendlyReveal": "Halkabb lesz a hang. „{skill}: ebből mutathatnék egyet s mást. Nem mindent egyszerre. Kérdezz meg, aztán meglátjuk.”",
    "conversation.mentor.request": "Tudna tanítani?",
    "conversation.mentor.skillPrompt": "„Jó, de mit tanulnál? Mondd el, hol tartasz.”",
    "conversation.mentor.skillChoice": "Képzést kérsz ebből: {skill}",
    "conversation.mentor.pitchPrompt": "„Hallgatlak. Miért szakítsak erre időt?”",
    "conversation.mentor.reason.money": "A pénzért?",
    "conversation.mentor.reason.learn": "Mert tanulni akarok.",
    "conversation.mentor.reason.whyNot": "Miért ne?",
    "conversation.mentor.cancel": "Hagyjuk.",
    "conversation.mentor.offer.money": "„{cost} zseton. Legalább tudjuk, miről beszélünk. Ha megfelel, kezdhetjük.”",
    "conversation.mentor.offer.learn": "„Az akarás kezdetnek jó. Azt is el kell viselned, ha hibázol. {cost} zseton az óra. Megfelel?”",
    "conversation.mentor.offer.whyNot": "„Miért ne... Mert más dolgom is van? Na jó. {cost} zseton, és megmutatom.”",
    "conversation.mentor.offer.free": "„Tartsd meg a zsetonjaidat. De szólj, ha nem érted. Ha úgy teszel, mintha értenéd, mindkettőnk idejét vesztegetjük.”",
    "conversation.mentor.take": "Elfogadod — {cost} zseton — {minutes} perc",
    "conversation.mentor.takeFree": "Elfogadod — ingyen — {minutes} perc",
    "conversation.mentor.notNow": "Most nem.",
    "conversation.mentor.refusal.busy": "„Most nem. Elkapkodnám, aztán mérgelődnék, hogy nem tudsz követni. Rossz óra lenne mindenkinek.”",
    "conversation.mentor.refusal.unwell": "„Ma nem. A saját gondolataimat is nehezen tartom rendben. Nem akarok még rosszul is tanítani.”",
    "conversation.mentor.refusal.dislike": "„Nem. Inkább most mondom meg, mint hogy mindkettőnknek rossz legyen. Kérj meg mást.”",
    "conversation.mentor.refusal.moneyAltruist": "„A zsetonokról beszélsz. Én azt akarom tudni, tanulni szeretnél-e, vagy csak megvenni az időmet. Nem, így nem.”",
    "conversation.mentor.refusal.generic": "„Nem, most nem. Tudom, nem ezt remélted hallani.”",
    "conversation.mentor.cancelled": "„Rendben. Akkor ennyiben maradunk.”",
    "conversation.mentor.declined": "Későbbre halasztod az órát. „Ahogy akarod. Ha mégis kedved támad, tudod, hol találsz.”",
    "profession.guard": "Őr",
    "profession.clerk": "Felvételi írnok",
    "profession.scout": "Felderítő",
    "profession.scavenger": "Guberáló",
    "profession.driver": "Szekérhajtó",
    "profession.medic": "Felcser",
    "profession.orderly": "Betegápoló",
    "profession.patient": "Beteg",
    "profession.vendor": "Árus",
    "profession.courier": "Futár",
    "profession.priest": "Pap",
    "profession.preacher": "Prédikátor",
    "profession.insectKeeper": "Rovartenyésztő",
    "profession.repairer": "Ketrecjavító",
    "profession.myceliumWorker": "Micéliummunkás",
    "profession.rondeCutter": "Ronde-vágó",
    "profession.chemist": "Feldolgozó",
    "profession.porter": "Teherhordó",
    "profession.storekeeper": "Raktáros",
    "profession.blacksmith": "Kovács",
    "profession.mechanic": "Szerelő",
    "profession.cook": "Szakács",
    "profession.server": "Felszolgáló",
    "profession.resident": "Lakos",
    "profession.dealer": "Díler",
    "profession.escort": "Kísérő",
    "profession.escort.male": "Kísérő",
    "profession.adviser": "Tanácsi tanácsadó",
    "profession.secretary": "Titkár",
    "profession.caretaker": "Gondnok",
    "profession.official": "Tisztviselő",
    "profession.servant": "Háztartási szolga",
    "mood.sad": "szomorú",
    "mood.relaxed": "nyugodt",
    "mood.suffering": "fájdalmai vannak",
    "mood.sick": "rosszul van",
    "mood.grieving": "gyászol",
    "mood.distracted": "szórakozott",
    "mood.wary": "óvatos",
    "mood.neutral": "higgadt",
    "mood.watchful": "éber",
    "mood.impatient": "türelmetlen",
    "mood.tired": "fáradt",
    "mood.anxious": "szorongó",
    "mood.busy": "elfoglalt",
    "mood.cheerful": "vidám",
    "mood.irritated": "ingerült",
    "mood.focused": "összpontosít",
    "mood.exhausted": "kimerült",
    "mood.nervous": "ideges",
    "mood.suspicious": "gyanakvó",
    "mood.calm": "szokatlanul nyugodt",
    "mood.proud": "magabiztos",
    "mood.bored": "unatkozik",
    "mood.hurried": "siet",
    "npc.activity.working": "{job}ként dolgozik",
    "npc.activity.guardDuty": "a negyedet őrzi",
    "npc.activity.treatingPatients": "a betegek és kezelőasztalok között jár",
    "npc.activity.waitingTreatment": "vizsgálatra vár",
    "npc.activity.recovering": "orvosi felügyelet alatt pihen",
    "npc.activity.eating": "közös étkezésen eszik",
    "npc.activity.sleeping": "otthon alszik",
    "npc.activity.resting": "az otthona közelében pihen",
    "npc.activity.socialising": "más lakókkal tölti az időt",
    "npc.activity.shopping": "a standokon nézelődik",
    "npc.activity.listeningGossip": "egy bódé mellett időzik és a legfrissebb pletykákat hallgatja",
    "npc.activity.gossiping": "pletykákat cserél más lakókkal",
    "npc.activity.sellingGoods": "árakat kiált és vevőket szolgál ki",
    "npc.activity.preparingDeparture": "ellenőrzi a felszerelését, mielőtt elhagyja a Bástyát",
    "npc.activity.headingOutside": "a külső kapu nyitására vár",
    "npc.activity.outsideBastion": "valahol a falakon túl van",
    "npc.activity.returningFromOutside": "visszatér a falakon túlról",
    "npc.activity.unloadingExpedition": "kirakodja az odakintről visszahozott felszerelést",
    "npc.activity.checkingGate": "a kaput és a járőrök mozgását figyeli",
    "npc.activity.quietMeeting": "halkan beszél valakivel a kapu közelében",
    "npc.activity.visitingPatient": "egy sérült vagy beteg rokona mellett virraszt",
    "npc.activity.accompanyingPatient": "egy fiatal beteg közelében marad",
    "npc.activity.receivingNewArrival": "rendezi a felvételeket és irányítja a várakozó betegeket",
    "npc.activity.praying": "összejövetelen vesz részt",
    "npc.activity.wandering": "látható cél nélkül járkál",
    "npc.activity.apprenticeWork": "felügyelet mellett egyszerű munkában segít",
    "npc.activity.playing": "az otthona közelében játszik",
    "npc.activity.learning": "közösségi oktatáson vesz részt",
    "npc.age.child": "gyermek",
    "npc.age.adolescent": "serdülő",
    "npc.age.youngAdult": "fiatal felnőtt",
    "npc.age.adult": "felnőtt",
    "npc.age.olderAdult": "idősebb felnőtt",
    "npc.sex.man": "férfi",
    "npc.sex.woman": "nő",
    "npc.sex.person": "személy",
    "npc.sex.boy": "fiú",
    "npc.sex.girl": "lány",
    "npc.sex.youngPerson": "fiatal",
    "npc.height.veryShort": "nagyon alacsony",
    "npc.height.short": "alacsony",
    "npc.height.average": "átlagos magasságú",
    "npc.height.tall": "magas",
    "npc.height.veryTall": "nagyon magas",
    "npc.body.underweight": "csontsovány",
    "npc.body.slim": "karcsú",
    "npc.body.average": "átlagos testalkatú",
    "npc.body.plump": "telt",
    "npc.body.heavy": "nehéz testalkatú",
    "npc.hair.black": "fekete",
    "npc.hair.darkBrown": "sötétbarna",
    "npc.hair.brown": "barna",
    "npc.hair.auburn": "gesztenyebarna",
    "npc.hair.red": "vörös",
    "npc.hair.blond": "szőke",
    "npc.hair.grey": "ősz",
    "npc.hair.white": "fehér",
    "npc.hairLength.shaved": "borotvált",
    "npc.hairLength.veryShort": "nagyon rövidre nyírt",
    "npc.hairLength.short": "rövid",
    "npc.hairLength.ears": "fülig érő",
    "npc.hairLength.shoulders": "vállig érő",
    "npc.hairLength.long": "hosszú",
    "npc.feature.none": "nincs azonnal látható megkülönböztető jegye",
    "npc.feature.burnScar": "régi égési heg",
    "npc.feature.missingFinger": "hiányzó ujj",
    "npc.feature.crookedNose": "ferde orr",
    "npc.feature.facialScar": "az arcán áthúzódó heg",
    "npc.feature.limp": "jól látható sántítás",
    "npc.feature.tattoo": "kifakult tetoválás",
    "npc.feature.acidScars": "szabálytalan savmarások",
    "npc.feature.damagedEar": "szakadt fül",
    "npc.feature.birthmark": "nagy anyajegy",
    "npc.description.known": "{age}; {height}, {build}. {hairLength}, {hair} haj. Megkülönböztető jegy: {feature}.",
    "npc.description.unknown": "Egy {height}, {build} {person}, {hairLength}, {hair} hajjal",
    "relation.stranger": "Idegen",
    "relation.wary": "Gyanakvó",
    "relation.disliked": "Ellenszenves",
    "relation.friend": "Barát",
    "relation.closeFriend": "Közeli barát",
    "relation.enemy": "Ellenség",
    "relation.unknown": "Ismeretlen",
    "relation.acquaintance": "Ismerős",
    "relation.neutral": "Semleges",
    "relation.friendly": "Barátságos",
    "relation.hostile": "Ellenséges",
    "people.ageGroup": "Életkor",
    "people.physicalDescription": "Megjelenés",
    "people.populationGenerated": "Ez a személy a Bástyában él. Még összefuthatsz vele.",
    "people.title": "Itt tartózkodók",
    "people.empty": "Jelenleg senki sem látható ezen a területen.",
    "people.profession": "Foglalkozás",
    "people.apparentState": "Látható állapot",
    "people.activity": "Tevékenység",
    "people.relation": "Kapcsolat",
    "people.available": "Elérhető",
    "people.clickToTalk": "Kattints a beszélgetéshez",
    "people.unavailable": "Nem elérhető",
    "people.unavailable.sleeping": "Mélyen alszik.",
    "people.unavailable.treatment": "Éppen kezelést kap.",
    "people.unavailable.medicalEmergency": "Orvosi vészhelyzet köti le.",
    "people.unavailable.urgentTask": "Most nincs ideje megállni.",
    "people.unavailable.working": "Dolgozik, most nem hagyhatja félbe.",
    "people.unavailable.guardDuty": "Nem hagyhatja el az őrhelyét.",
    "people.unavailable.unwell": "Nincs olyan állapotban, hogy beszélgessen.",
    "people.unavailable.unwilling": "Jelenleg nem akar veled beszélni.",
    "people.talkAria": "Beszélgetés vele: {name}",
    "conversation.category.workplace": "Munka",
    "npc.activity.debatingDoctrine": "tanokról vitázik rivális prédikátorokkal",
    "npc.activity.leadingAssembly": "vezeti az esti gyűlést",
    "npc.activity.attendingAssembly": "részt vesz kultusza gyűlésén",
    "npc.activity.secretAssembly": "eltűnt egy titkos éjszakai gyűlésen",
    "npc.activity.listeningPreachers": "versengő prédikátorokat hallgat",
    "npc.activity.preachingSquare": "a központi téren prédikál a járókelőknek",
    "npc.activity.visitingSick": "betegeket látogat és halkan beszél az ágyuk mellett",
    "npc.activity.privateMeeting": "négyszemközti lelkipásztori találkozót tart",
    "npc.activity.councilBusiness": "tanbeli vagy igazgatási ügyben érvel a Tanács előtt",
    "npc.activity.preparingProcession": "egy körmenet zászlóit, szónokait és útvonalát készíti elő",
    "npc.activity.blessingConvoy": "megáld egy konvojt a külső kapu megnyitása előtt",
    "npc.activity.accompanyingConvoy": "elkísér egy konvojt a Bástya falain túlra",
    "npc.activity.returningWithConvoy": "egy konvojjal tér vissza és megrendült túlélőivel foglalkozik",
    "npc.activity.clergyResting": "vallási kötelességei között félrevonulva pihen",
    "marek.train.title": "Az állomás",
    "marek.train.person.unknown": "Az idős ember",
    "marek.train.firstIntro": "Egy idős ember megáll tőled néhány lépésre, félregombolt kabátban. Jobbra néz, aztán balra, majd a járókelőkre. Valaki megkérdezi: „Hogy hívnak?” Habozás nélkül jön a válasz: „Marek.”",
    "marek.train.familiarIntro.0": "Szinte azonnal felismered {name} alakját.",
    "marek.train.familiarIntro.1": "Megint {name} az. Kutatva néz körül, miközben a többiek mennek a dolgukra.",
    "marek.train.familiarIntro.2": "{name} megint itt van, az út közepén, és egyenként fürkészi az embereket.",
    "marek.train.familiarIntro.3": "Megint {name}. Már sejted, mi lesz a kérdés.",
    "marek.train.familiarIntro.4": "Ezt a görnyedt alakot már messziről felismernéd. Hát persze, {name}.",
    "marek.train.familiarIntro.5": "Megpillantod {name} alakját. Úgy tűnik, megint az állomást keresi.",
    "marek.train.familiarIntro.6": "Ezúttal már nem kell megkérdezned a nevét: {name} az.",
    "marek.train.familiarIntro.7": "Újra {name} kerül az utadba. Ugyanaz a makacs tekintet, mintha az állomás egyszer csak előkerülne, ha elég sokáig keresi.",
    "marek.train.scene.1": "{name} megáll a laktanya kapujánál, és megkérdez egy őrt, hogy az állomás a külső kapun túl van-e. Az őr ránéz, majd elfordul. Marek észrevesz téged. „Te tudod, ugye? Hol van az állomás?”",
    "marek.train.scene.2": "{name} az expedícióról visszatérő embereket kérdezgeti. „Melyik konvoj megy az állomásra? Vonat kell, nem teherautó.” Válaszolnak, de közben mennek tovább. Végül Marek hozzád fordul. „Ismered az utat?”",
    "marek.train.scene.3": "{name} a gyengélkedő bejáratánál áll, és egy ápolótól kéri a vonatok menetrendjét. Az ápoló azt feleli, hogy nem járnak vonatok. Marek összevonja a szemöldökét, majd hozzád fordul. „Akkor talán te tudod, hol van az állomás.”",
    "marek.train.scene.4": "{name} pulttól pultig jár, és azt kérdezi, hol árulják a jegyeket. Egy árus elküldi, mert feltartja a sort. Marek inkább hozzád lép. „Az állomás. Melyik utcán van?”",
    "marek.train.scene.5": "{name} munkásokat figyel, akik lárvákkal teli ládákat pakolnak. A gépek fémes csattogása mosolyt csal az arcára. „Egy vonat” — suttogja. Aztán hozzád fordul: „Merre van az állomás bejárata?”",
    "marek.train.scene.6": "{name} megállított két présmunkást, hogy megkérdezze, hol futnak a sínek a micéliumüzemen keresztül. Azok csak nevetnek. Marek rád néz. „Ők már nem emlékeznek. Talán te igen?”",
    "marek.train.scene.7": "{name} egy hordárt kérdez, hogy a raktárak régen poggyászmegőrzők voltak-e. A hordár elhajtja. Marek a negyed belseje felé mutat. „A peronoknak arra kell lenniük. Ugye?”",
    "marek.train.scene.8": "{name} egy kovácstól kérdezi, javítanak-e itt mozdonyokat. A kovács elmosolyodik, de a kérdés szóról szóra megismétlődik. Eltűnik a mosoly az arcáról. Marek észrevesz téged. „Hol javítják most a vonatokat?”",
    "marek.train.scene.9": "{name} sarokba szorított egy felszolgálót, és már harmadszor kérdezi tőle, mikor indul a vonat a vacsora után. „Régen volt menetrend” — bizonygatja. Amikor a felszolgáló végre elszabadul, Marek hozzád fordul. „Te tudod, hol az állomás, ugye?”",
    "marek.train.scene.10": "{name} eltévedt a sikátorok között, és a járókelőket kérdezi, melyik vezet az állomásra. A legtöbben ügyet sem vetnek rá. Elkapja a tekintetedet. „Te itt laksz? Akkor biztos tudod.”",
    "marek.train.scene.11": "{name} egy hivatalnokot próbál meggyőzni arról, hogy a Tanácsház valamelyik irodájában biztosan őrzik a vasúti menetrendeket. A hivatalnok elküldi. Marek hozzád fordul. „Talán rossz irodában kérdeztem. Hol van az állomás?”",
    "marek.train.scene.12": "{name} a Gyűlések Háza közelében vár, és a távozó hívektől kérdezi, hogy az utolsó vonat megvárja-e a prédikáció végét. „Ennek semmi értelme” — morogja valaki. Marek téged kérdez: „Még nem ment el, ugye?”",
    "marek.train.scene.13": "{name} a Felső negyed egyik szolgáját kérdezi, melyik tiszta sugárút vezet az állomásra. A szolga nem válaszol. Marek reménykedve néz rád. „Úgy nézel ki, mint aki ismeri az utat.”",
    "marek.train.choice.lie": "Hazudni, és hamis irányt mutatni neki",
    "marek.train.choice.cruel": "Durván közölni, hogy nincs állomás, és mondani neki, hogy ne zaklassa az embereket",
    "marek.train.choice.leave": "Elmenni, és magára hagyni",
    "marek.train.choice.kind": "Kedvesen elmagyarázni, hogy már nincs állomás",
    "marek.train.result.lie": "Magabiztosan mutatsz egy találomra választott irányba, és még két kanyart is kitalálsz hozzá. Marek komolyan végighallgat, megköszöni, majd elindul arra. Fogalmad sincs, meddig jut ezzel a hamis útbaigazítással.",
    "marek.train.result.cruel": "Félbeszakítod Mareket. „Nincs állomás. Ne zaklasd már ezzel az embereket.” Marek lesüti a szemét. Senki sem szól közbe.",
    "marek.train.result.cruel.defended": "Rászólsz Marekre, hogy ne zaklassa az embereket. {defender} rögtön közétek lép. „Jó, nincs állomás. De nem látod, hogy Marek azt se tudja, merre menjen? Ezért már úgy kell bánni valakivel, mint a szarral?” Néhányan megállnak a közelben. Marek továbbmegy, de az emberek még mindig téged néznek.",
    "marek.train.result.leave": "Válasz nélkül továbbmész. Marek ott marad, egyik arcról a másikra néz, hátha valaki végre szóba áll vele.",
    "marek.train.result.kind": "Szelíden elmagyarázod Mareknek, hogy itt már nincs állomás. Eltűnt azzal a világgal együtt, amelyik megépítette. Marek sokáig néz rád, aztán bólint, és céltalanul továbbindul.",
    "marek.train.result.kind.final": "Ismét szelíden elmondod Mareknek, hogy nincs állomás. Ezúttal Marek nem megy tovább. Megremeg a szája, aztán sírva fakad. „Tudom. Tudom én, hogy nincs.” Mindkét kezével megtörli az arcát. „De azért még nem kell feladni a reményt.” Eleinte akadoznak a szavak, aztán egyre pontosabbak az emlékek: házaknál hosszabb acélgépek, idegenekkel teli vagonok, országokon átgördülő kerekek, messzire hallatszó sípszó. Néhány pillanatig eltűnik a bizonytalanság a hangjából. „Igazad van. Már nincs állomás.” A Bástya kapuja felé néz. „Akkor építeni kell egyet.” Elindul, mielőtt megkérdezhetnéd, hogyan."
});

/* v0.4.0: small talk drawn from what the resident is living through (mourning, injury, debt, sanction, a city crisis, the night)
 * and from what they know of the player (what was done to them, favours owed, the player's work). */
setup.NPC.LIVED_LINES = setup.NPC.LIVED_LINES || {};
setup.NPC.LIVED_LINES.hu = {
    "bereaved": [
        "„Bocs. Csak félig figyelek.” Szünet. „Ezen a héten temettünk valakit. Még nem tudom, hová tegyem ezt.”",
        "„Beszélj bármiről. Csak gondoljak másra, mint az üres helyre az asztalnál.”",
        "A tekintete egy pontra mered a vállad mögött. „Mindenki azt mondja, majd elmúlik. Te nem mondasz semmit. Ez jobb.”"
    ],
    "bereavedClosed": [
        "„Ma nem. Elvesztettünk valakit.” A beszélgetés itt véget ér.",
        "„Rosszkor jössz. Nagyon rosszkor.” Nem magyarázza, de vörös a szeme."
    ],
    "injured": [
        "Elfintorodik, ahogy áthelyezi a súlyát. „Ne törődj vele. Húzódik, ha mozdulok, mióta megsérültem.”",
        "„Tudod, mi a legdrágább itt? Nem a sérülés. A napok, amikor miatta nem dolgozhatsz.”",
        "„Azt mondják, pihenjek. Miből? A pihenésért is fizetni kell.”"
    ],
    "injuredClosed": [
        "„Mindenem fáj, és nincs kedvem beszélgetni.”",
        "Egy kéz rászorít a kötésre. „Majd máskor.”"
    ],
    "indebted": [
        "„Ismersz valakit, aki úgy ad kölcsön, hogy nem kéri vissza a dupláját? Nem? Én sem.”",
        "„Számolok. Folyton. A zsetonokat, a napokat, ami maradt. Még most is, miközben veled beszélek.”",
        "„Ha valaki utánam érdeklődik, nem láttál.” A mosoly nem tart ki. „Csak vicceltem. Félig.”"
    ],
    "indebtedClosed": [
        "„Ha pénzről van szó, nincs. Tartozom vele, az nem ugyanaz.”",
        "„Elég ember keres már. Nem kell még egy.”"
    ],
    "sanctioned": [
        "„Gondolom, hallottad. Mindenki hallotta.” Vállat von. „Legalább te azért szóba állsz velem.”",
        "„A büntetés óta ferde szemmel néznek rám. Te is, vagy még nem?”"
    ],
    "sanctionedClosed": [
        "„Menj, beszélj valakivel, akit jó szemmel néznek. Megspórolsz magadnak pár bajt.”"
    ],
    "night": [
        "„Te sem alszol?” Egy pillantás a tetőkre. „Éjjel a Bástya olyan hangokat ad, amiket nappal nem hallani.”",
        "„Ilyenkor az ember vagy dolgozik, vagy menekül valami elől. Nálad melyik?”",
        "„Halkabban. Vékonyak a falak, és az őrök unatkoznak.”"
    ],
    "nightClosed": [
        "„Késő van. Ami kell, ráér holnap is.”"
    ],
    "crisisClosed": [
        "„Azzal, ami most történik, nincs kedvem fecsegni.”"
    ],
    "crisis_water": [
        "„Láttad a sort a ciszternánál? Két óra egy vödör aljáért. És még azt mondják, ne pazaroljunk.”",
        "„Tiszta vízről álmodtam az éjjel. Kartonszáraz torokkal ébredtem.”"
    ],
    "crisis_fever": [
        "„Te nem köhögsz? Akkor jó. Maradj távol a gyengélkedőtől, nincs elég ágy.”",
        "„A szomszédom három napja lázas. Vizet hagyunk az ajtaja előtt. Senki sem megy be.”"
    ],
    "crisis_cold": [
        "„Napok óta nem láttuk a napot. Elégetünk mindent, ami ég, azt is, amit meg kéne tartani.”",
        "„Érzed még az ujjaidat? Én már nem nagyon.”"
    ],
    "crisis_riot": [
        "„Kint voltál tegnap este? Törtek-zúztak az adagosztásnál. Senki sem tudja, ki kezdte; azt mindenki tudja, ki fogja megfizetni.”",
        "„Figyelj, ki hallgat. Most egy rossz mondat, és máris a rossz oldalon állsz.”"
    ],
    "crisis_ashstorm": [
        "„Megint tele a szám hamuval. Hány napja ilyen szürke az ég?”",
        "„Takard el az arcod, mielőtt kimész. Akiknek nincs maszkjuk, este feketét köhögnek.”"
    ],
    "crisis_ironEater": [
        "„Bezárt a kovácsműhely, tudtad? Azok a dögök megeszik a fémet. Egy szerszám most egy heti bér.”",
        "„Láttam egy Vasfalót egy zsanéron. Mire botot kerestem, már nem volt zsanér.”"
    ],
    "crisis_locusts": [
        "„A sáskák mindent elvittek. Láttad, mennyibe kerülnek most az adagok?”",
        "„Éjjel hallani őket. Mintha mindenhol papírt gyűrnének.”"
    ],
    "crisis_rondes": [
        "„A préseket bezárták a Rondák miatt. Micélium nélkül a gyengélkedőn mindenből hiány lesz.”",
        "„Az unokatestvérem a tárnákban dolgozik. Azt mondja, a Rondák egy éjszaka alatt átrágtak egy egész dúcot.”"
    ],
    "crisis_hornets": [
        "„Ma reggel újabb két csípés a gyengélkedőn. Azt mondják, van egy ház, tele fészkekkel.”",
        "„Ha mély zümmögést hallasz, futsz. Nem vitatkozol, futsz.”"
    ],
    "crisis_vipers": [
        "„A rovarüzem zárva van. A koromviperák a tenyészetet ették. És mi mit eszünk?”",
        "„Nézd, hová lépsz. A koromban nem látni a viperát.”"
    ],
    "crisis_weavers": [
        "„A raktárak zárva, tele szürke hálóval. A Szövők mindent beborítottak.”",
        "„Láttad a hálókat a raktáraknál? Mintha valaki becsomagolta volna a negyedet, hogy kidobja.”"
    ],
    "you_kind": [
        "„Tudod, a minap…” Egy bizonytalan mozdulat. „Még mindig eszembe jut. Itt az emberek nem csinálnak ilyet. Te igen.”",
        "„Megtartottam, amit adtál. Na jó, nem az egészet. A többit megettem.” Egy mosoly. „De közben rád gondoltam.”"
    ],
    "you_affection": [
        "A tekintet a kelleténél kicsit tovább időzik rajtad. „Azon gondolkodtam, erre jársz-e még. Hát tessék. Erre jársz.”",
        "„Mindenféléről beszélünk, de én a múltkorira gondolok. Te is, vagy csak én?”"
    ],
    "you_friend": [
        "„Emlékszel a viccedre a minap? Elmeséltem a munkahelyen. Senki sem nevetett. Biztos rosszul mondtam.”",
        "„Veled legalább bármit mondhatok. Ez pihentető.”"
    ],
    "you_humiliated": [
        "„Van képed csevegni velem azok után, amit mindenki előtt a fejemhez vágtál?” A hang halk marad, és ez még rosszabb.",
        "„Udvariasságból beszélek veled. Nem azért, mert elfelejtettem.”"
    ],
    "you_humiliatedClosed": [
        "„Azok után, amit a minap hozzám vágtál? Viccelsz.”"
    ],
    "you_feared": [
        "Egy lépés hátra, szinte akaratlanul. „Én… igen. Beszélhetünk. Csak maradj ott, ahol vagy.”",
        "A szem a kijáratot keresi, mielőtt visszatér hozzád. „Mit akarsz már megint? Nem csináltam neked semmit.”"
    ],
    "you_fearedClosed": [
        "„Hagyj békén. Kérlek.” Láthatóan nehezére esik kimondani, hogy „kérlek”."
    ],
    "you_cheated": [
        "„Beszélgetni akarsz? Rendben. De a kezemet az erszényemen tartom. Megérted, miért.”",
        "„Azt mondják, rendes ember vagy. Én tudom, mi hiányzott a zsebemből a minap.”"
    ],
    "you_cheatedClosed": [
        "„Nem beszélek azokkal, akik meglopnak. Még köszönni sem.”"
    ],
    "owesYou": [
        "„Nem felejtettem el, hogy tartozom neked. Ha egyszer szükséged lesz valamire, gyere el hozzám.”",
        "„Amíg nem viszonzom, nem nyugszom. Szólj, ha tehetek valamit.”"
    ],
    "youOwe": [
        "„Apropó…” A hangja könnyed marad, a szeme nem. „Emlékszel, hogy tartozol nekem valamivel? Csak mondom.”",
        "„Beszélgetünk, beszélgetünk. De még mindig várom, hogy megadd, amit kölcsönadtam.”"
    ],
    "job_guard": [
        "„Egyenruhában másképp beszélnek veled az emberek. Észrevetted?”",
        "„Mondd csak, a laktanyában tudjátok, ki lopja az adagokat, vagy csak úgy tesztek, mintha nem?”"
    ],
    "job_inspector": [
        "„A Tanács ellenőre cseveg velem. Aggódjak, vagy tényleg csak beszélgetünk?”",
        "„Felírod, amit mondok? Nem? Kár. Most az egyszer lett volna mit mesélnem.”"
    ],
    "job_infirmary": [
        "„A gyengélkedőn dolgozol? Akkor mondd meg őszintén: ez a köhögés komoly vagy sem?”",
        "„A húgom azt mondja, kedvesek voltatok vele a gyengélkedőn. Köszönd meg a nevemben annak, aki ellátta.”"
    ],
    "job_forge": [
        "„Forró fém szaga van rajtad. Hallani is, hangosabban beszélsz, mint a többiek. A kovácsműhely megsüketít.”",
        "„Ha ki kell egyenesíteni egy pengét, átmehetek hozzád? Olcsón, ugye.”"
    ],
    "job_market": [
        "„Te a piacon mindenki előtt tudod, mikor mennek fel az árak. Na, áruld el.”",
        "„Múlt héten eladtál nekem valamit. Kitartott. Meglepett.”"
    ],
    "job_courier": [
        "„Még mindig az egész Bástyát rohanod végig? Biztos sok mindent hallasz a kapuknál.”",
        "„Ha valakinek viszel levelet, akit ismerek, elmondod, mi áll benne? Nem, persze.”"
    ],
    "job_restaurant": [
        "„Te főzöd a levest az étkezdében? Akkor neked kell panaszkodnom.”",
        "„A tegnapi leves jó volt. Nem tudom, te főzted-e, de azért mondom.”"
    ],
    "job_insect": [
        "„Rovarokkal dolgozol? Nem undorodsz tőlük hosszú távon? Én nem bírnám.”",
        "„Hazahozod magadon az üzem szagát. Sebaj. Itt mindenkinek van valami szaga.”"
    ],
    "job_mycelium": [
        "„A préseknél? Vigyázz a kezedre. Ismertem ott valakit. Két ujja hiányzik.”",
        "„Igaz, hogy a micélium a bőröd alá megy? Kicsit olyan színed van.”"
    ],
    "job_warehouse": [
        "„A raktárban tudjátok, mi maradt valójában a készletekben. Kitart a télig?”",
        "„Azt mondják, nálatok eltűnnek ládák. Te persze semmit sem látsz.”"
    ],
    "job_none": [
        "„Még mindig nincs munkád? A helyedben a laktanyában próbálkoznék. Bárkit felvesznek.”",
        "„Még mindig helyet keresel? Majd lesz. Itt felszabadulnak a helyek. Nem mindig jó okból.”"
    ],
    "you_kindClosed": [
        "„A minapiért. Köszönöm.” Nehezen jön ki a szó, és ennyit kapsz."
    ],
    "you_affectionClosed": [
        "„Ne itt. Ne mindenki előtt.”"
    ],
    "you_friendClosed": [
        "„Ma nincs kedvem nevetni. Még veled sem.”"
    ],
    "owesYouClosed": [
        "„Tudom, tartozom neked. Nem kell emlékeztetned.”"
    ],
    "youOweClosed": [
        "„Beszélgetni jöttél? Előbb add meg, amivel tartozol.”"
    ]
};

/* v0.4.0: one follow-up question on what the resident just brought up: [label, answer, answer without a known name]. */
setup.NPC.LIVED_FOLLOWUPS = setup.NPC.LIVED_FOLLOWUPS || {};
setup.NPC.LIVED_FOLLOWUPS.hu = {
    "bereaved": [
        "Megkérdezni, kit vesztett el",
        "„{dead}.” Szünet. „Esténként együtt ettünk. Most állva eszem, hogy ne lássam a széket.”",
        "„Valakit, aki közel állt hozzám. A nevét még nem mondtam ki hangosan. Ma sem fogom.”"
    ],
    "injured": [
        "Megkérdezni, hogyan történt",
        "„Munka közben. Egy pillanatnyi figyelmetlenség, és kész. A legrosszabb, hogy levonták a napot.”"
    ],
    "indebted": [
        "Megkérdezni, kinek tartozik",
        "„{creditor}. {amount} zseton. Így kimondva semmiségnek hangzik. Próbáld meg előteremteni.”",
        "„Kinek? Túl sok embernek. Hagyd.”"
    ],
    "sanctioned": [
        "Megkérdezni, mivel vádolják",
        "„Hivatalosan? Kötelességszegés. Valójában nemet mondtam valakinek, aki megszokta, hogy igent mondanak neki.”"
    ],
    "crisis": [
        "Megkérdezni, mit beszélnek még",
        "„Azt mondják, sokáig tart. Azt mondják, a Tanács tudta. Sok mindent mondanak. Én tartalékolok.”"
    ],
    "night": [
        "Megkérdezni, mi nem hagyja aludni",
        "„A számok. Mindig a számok. Meg egy zaj a falban, amit rajtam kívül senki sem hall.”"
    ],
    "apology": [
        "Bocsánatot kérni",
        "„Bocsánatkérés.” Hosszú pillantás. „Elfogadom. Ettől még nem bocsátok meg. De elfogadom.”"
    ],
    "thanks": [
        "Elmondani, hogy neked is jólesett",
        "„Akkor ketten vagyunk.” Egy mosoly, gyors, de őszinte."
    ],
    "release": [
        "Elmondani, hogy nem tartozik semmivel",
        "„Semmivel?” Meglepett csend. „Itt még senki sem mondott nekem ilyet. Épp ezért nem fogom elfelejteni.”"
    ],
    "promise": [
        "Megígérni, hogy hamarosan megadod",
        "„Hamarosan.” Lassan ismétli a szót. „Megjegyeztem. Én is tudom számolni a napokat.”"
    ]
};
setup.translations.hu["conversation.category.followUp"] = "Visszakérdezni";

/* v0.4.0: verbal habits, see 40b-npc-speech-tics.js. */
setup.NPC.SPEECH_TICS = setup.NPC.SPEECH_TICS || {};
setup.NPC.SPEECH_TICS.hu = {
    "swearer": [
        "A francba. ",
        "Basszus. ",
        "Hamu és rothadás. "
    ],
    "elder": [
        "Figyelj rám. ",
        "Mondok neked valamit. "
    ],
    "child": [
        " Egy láb a port kaparja.",
        " A kezek mélyen a zsebekben maradnak."
    ],
    "cynic": [
        " Bár a temetőben senki sem panaszkodik.",
        " Á. Mind megdöglünk. Csak nem ma.",
        " Na mindegy. Lehetne rosszabb is. Ülhetnénk a Tanácsban."
    ],
    "seeker": [
        " Érted?",
        " Na, érted, mire gondolok."
    ],
    "suspicious": [
        " Miért kérdezed?",
        " Pontosan ki akarja tudni?"
    ],
    "counter": [
        "Az ujjak számolnak valamit a legközelebbi peremen. ",
        "Előbb egy pillantás a noteszbe. "
    ],
    "nervous": [
        " Egy kis ideges nevetés követi.",
        " A tekintet az ajtóra rebben, aztán vissza."
    ],
    "sigher": [
        "Előbb egy sóhaj. ",
        "Hosszú fújtatás az orron át. "
    ]
};
