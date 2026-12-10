"use strict";

/* Housing Copy — HU: housing choices — wary. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.hu = setup.Housing.copy.hu || {};

setup.Housing.copy.hu.choicePassages = setup.Housing.copy.hu.choicePassages || {};
setup.Housing.copy.hu.choicePassages.wary = [
  [
    "A széndarab visszahullik az asztalra.",
    "Szinte semmit sem tudok rólad, és nem vesztegetem el a délutánt arra, hogy eldöntsem, ennek meg kellene-e nyugtatnia. Betegek várnak rám. Most az számít, hasznossá válsz-e, vagy csupán újabb bizonytalanság maradsz a falakon belül. Gyorsan munkát kellene keresned. Az ismeretlen arcot könnyebben eltűrik, ha megdolgozik az ennivalójáért, te pedig jelenleg nagyon is ismeretlen arc vagy.",
    "A falaink nem tágulnak ki valahányszor egy újabb idegen menedéket kér. Kapsz helyet, de ezt ne téveszd össze a bizalommal.",
    "Két lehetőség van. Az első egy szoba, amelyben már {name} lakik. Egyszerű, de a lakója annyit megjavított rajta, hogy használható legyen.",
    "{roommateOpinion}",
    "Vagy egy saját szoba, amire senki sem tartott igényt: repedt ablak, nedves fal, ferde ajtó. Ha valami eltörik, neked kell kitalálnod, hogyan hozod helyre.",
    "Melyiket választod?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "Az aktád vékony, a szándékaid homályosak, a váró pedig tele van. Nincs időm kivizsgálni, ki voltál állítólag. Az alapján ítéllek meg, amit itt teszel. Keress munkát, mielőtt valakinek emlékeztetnie kell rá. A Bástya már így is elég olyan embert cipel, akinek a hasznossága csak elméletben létezik.",
    "Az alsó negyedben maradt néhány hely, főként azért, mert akinek volt választása, nem kérte őket. Ez áll rendelkezésre.",
    "Az egyik címet {name} társaságában kell megosztanod. Az ott lakó kijavította a legrosszabb hibákat, így kevésbé nyomorúságos egy üres szobánál.",
    "{roommateOpinion}",
    "A másik cím csak a tiéd lenne, a repedt ablaktáblával, nedves fallal és rosszul illeszkedő ajtóval együtt. A magánélet talán ellensúlyoz valamennyit; a javításoknak kell ellensúlyozniuk a többit.",
    "Melyiket veszed ki?"
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "Túl sok az üres hely ebben az aktában, és túl sok ember vár a függönyön túl ahhoz, hogy én töltsem ki őket. Mostantól a viselkedésednek kell felelnie helyetted. Bizonyítanod kell, hogy hozzá tudsz járulni a közöshöz. A fizetés fontos, de még fontosabb meggyőzni az embereket arról, hogy nem leszel újabb állandó teher.",
    "Kevés a menedék, és minden új kiutalást észrevesznek azok, akik nálad régebb óta várnak. Tartsd ezt észben.",
    "Elhelyezhetlek {name} mellé. A szoba szűk, de részben ki van javítva, és legalább valaki már tudja, mely részei készülnek összeomlani.",
    "{roommateOpinion}",
    "Vagy egy saját szoba, hidegebb és nyirkosabb. A zár beragad, az ablak repedt. Lesz magánszférád, és senki, akit hibáztathatnál, ha kicsordul a vödör a beázás alatt.",
    "Mi a döntésed?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Hallottam már meggyőző történeteket olyanoktól, akik egy héten belül problémává váltak. Egyelőre kímélj meg a tiédtől, és mutasd meg a Bástyának, mire vagy képes. Keress munkát. Itt még senki sem tudja, mit gondoljon rólad, a tétlenség pedig a lehető legkedvezőtlenebb választ adná erre a kérdésre.",
    "A legtöbb újonnan érkező több választási lehetőségre számít, mint amennyit az alsó negyed kínálni tud. Neked kettő jut, ami már több annál, amit néhányan kapnak.",
    "A megosztott lehetőségnél {name} lenne a lakótársad. A hely továbbra is gyatra, de a jelenlegi lakó több alapvető dolgot megjavított.",
    "{roommateOpinion}",
    "Különben egy szoba, amit azért hívnak egyszemélyesnek, mert senki más nem kéri. Repedt ablak, nedves fal, ajtó, amit megemelve lehet becsukni.",
    "Melyik lehetőséget akarod?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Nem ismerlek, tehát nincs különösebb okom megbízni benned. Ez megváltozhat, de nem az ebből a székből előadott magyarázatoktól. A gyanakvás csökkentésének leggyorsabb módja, ha hasznossá teszed magad. Nem fognak azonnal megbízni benned, de talán nem számítanak majd rögtön a legrosszabbra.",
    "A falaink nem tágulnak ki valahányszor egy újabb idegen menedéket kér. Kapsz helyet, de ezt ne téveszd össze a bizalommal.",
    "Egy hely {name} mellett. A szoba szegényes, de rendben tartják. Osztozni kell a levegőn, a zajon, és valószínűleg néhány szokáson is, amiről senki sem szólt előre.",
    "{roommateOpinion}",
    "Különben egy saját szoba. Az ajtó fája megdagadt, az ablak az egyik sarkán törött, a hátsó fal pedig sosem szárad ki egészen.",
    "Melyiket választod?"
  ],
  [
    "A széndarab visszahullik az asztalra.",
    "A múltad lehet ártatlan, bonyolult vagy gondosan megszerkesztett. Nincs időm eldönteni, melyik. Azt könnyebb lesz ellenőrizni, mit teszel hozzá ehhez a helyhez. Keress műszakot, műhelyt vagy valakit, aki hajlandó próbára tenni az állítólagos képességeidet. Addig a legtöbb lakó csupán egy újabb helyet foglaló menekültet lát majd benned.",
    "Az alsó negyedben maradt néhány hely, főként azért, mert akinek volt választása, nem kérte őket. Ez áll rendelkezésre.",
    "Az egyik címet {name} társaságában kell megosztanod. Az ott lakó kijavította a legrosszabb hibákat, így kevésbé nyomorúságos egy üres szobánál.",
    "{roommateOpinion}",
    "A másik cím csak a tiéd lenne, a repedt ablaktáblával, nedves fallal és rosszul illeszkedő ajtóval együtt. A magánélet talán ellensúlyoz valamennyit; a javításoknak kell ellensúlyozniuk a többit.",
    "Melyiket veszed ki?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "A Tanács befogadott; ez nem ugyanaz, mint hogy bárki tudná, mit kezdjen veled. A következő tetteid döntik el, eloszlik-e a gyanakvás, vagy megkeményedik. Dolgozz meg a megélhetésedért. Az itteniek nem annyira jótékonyak, hogy csodáljanak egy idegent, aki többet fogyaszt, mint amennyit hozzátesz.",
    "Kevés a menedék, és minden új kiutalást észrevesznek azok, akik nálad régebb óta várnak. Tartsd ezt észben.",
    "Elhelyezhetlek {name} mellé. A szoba szűk, de részben ki van javítva, és legalább valaki már tudja, mely részei készülnek összeomlani.",
    "{roommateOpinion}",
    "Vagy van egy üres szoba repedt ablakkal, makacs nedvességgel és egy ajtóval, amely ellenáll a becsukásnak. Nem lenne lakótársad, és senkit sem okolhatnál az állapotáért.",
    "Mi a döntésed?"
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "Ez az irat nevet ad, nem okot arra, hogy számítsak rád. Betegeket kell látnom, ezért ezt az okot máshol kell megadnod. A munka az első lehetőséged arra, hogy javíts a rólad kialakuló benyomáson. Élj vele, mielőtt ez a benyomás végleg rögzül.",
    "Két hely maradt, ahol aludhatsz.",
    "{name} mellett lesz társaságod, és néhány javítás már megvan. Kényelmes nem, de látszik rajta, hogy laknak benne.",
    "{roommateOpinion}",
    "A másik szoba a tiéd lenne: csendesebb, rosszabb állapotban. Nedvesség, repedt ablak, makacs zár. Addig a tiéd, amíg meg tudod tartani.",
    "Melyik lehetőséget akarod?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Még egy órán át kérdezgethetnélek, és akkor is idegen maradnál. Egyszerűbb lesz megnézni, dolgozol-e, tartod-e a szavad, és kerülöd-e a bajt. Szerezz munkát. A Bástya idővel talán elfogad, de erre pusztán azért nincs oka, mert fáradtan érkeztél és ágyra volt szükséged.",
    "A falaink nem tágulnak ki valahányszor egy újabb idegen menedéket kér. Kapsz helyet, de ezt ne téveszd össze a bizalommal.",
    "Két lehetőség van. Az első egy szoba, amelyben már {name} lakik. Egyszerű, de a lakója annyit megjavított rajta, hogy használható legyen.",
    "{roommateOpinion}",
    "A másik egy saját „lakás”: repedt ablak, nedvesség a hátsó falban és egy ajtó, amely csak akkor csukódik, ha megemeled. Egyedül lennél, és senki más nem felelne a javításáért.",
    "Melyiket választod?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Nem érdekel, mennyire csiszolod fényesre a múltadról szóló beszámolót. Az embereket az érdekli majd, hogy a jelenléted többe kerül-e, mint amennyit visszaad. Be kell bizonyítanod, hogy megérdemled a neked kijelölt szobát. A rendszeres munka ésszerű kezdet lenne.",
    "Az alsó negyedben maradt néhány hely, főként azért, mert akinek volt választása, nem kérte őket. Ez áll rendelkezésre.",
    "Az egyik címet {name} társaságában kell megosztanod. Az ott lakó kijavította a legrosszabb hibákat, így kevésbé nyomorúságos egy üres szobánál.",
    "{roommateOpinion}",
    "A másik cím csak a tiéd lenne, a repedt ablaktáblával, nedves fallal és rosszul illeszkedő ajtóval együtt. A magánélet talán ellensúlyoz valamennyit; a javításoknak kell ellensúlyozniuk a többit.",
    "Melyiket veszed ki?"
  ],
  [
    "A széndarab visszahullik az asztalra.",
    "Szinte semmit sem tudok rólad, és nem vesztegetem el a délutánt arra, hogy eldöntsem, ennek meg kellene-e nyugtatnia. Betegek várnak rám. Most az számít, hasznossá válsz-e, vagy csupán újabb bizonytalanság maradsz a falakon belül. Kérdezd meg, hol kell munkaerő, és ne túlozd el, mire vagy képes. A tapasztalatlanságot könnyebben megbocsátják, mint az elvesztegetett időt.",
    "Kevés a menedék, és minden új kiutalást észrevesznek azok, akik nálad régebb óta várnak. Tartsd ezt észben.",
    "Elhelyezhetlek {name} mellé. A szoba szűk, de részben ki van javítva, és legalább valaki már tudja, mely részei készülnek összeomlani.",
    "{roommateOpinion}",
    "Vagy van egy üres szoba repedt ablakkal, makacs nedvességgel és egy ajtóval, amely ellenáll a becsukásnak. Nem lenne lakótársad, és senkit sem okolhatnál az állapotáért.",
    "Mi a döntésed?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "Az aktád vékony, a szándékaid homályosak, a váró pedig tele van. Nincs időm kivizsgálni, ki voltál állítólag. Az alapján ítéllek meg, amit itt teszel. Keress hamar munkát. Aki hozzájárul a közöshöz, a település részévé válhat; aki csak vár, névvel ellátott problémává lesz.",
    "A legtöbb újonnan érkező több választási lehetőségre számít, mint amennyit az alsó negyed kínálni tud. Neked kettő jut, ami már több annál, amit néhányan kapnak.",
    "A megosztott lehetőségnél {name} lenne a lakótársad. A hely továbbra is gyatra, de a jelenlegi lakó több alapvető dolgot megjavított.",
    "{roommateOpinion}",
    "A saját lehetőség egyetlen elhanyagolt szoba. Az üveg repedt, a nedvesség elérte a falat, az ajtót pedig fel kell emelni a helyére. A magány az egyetlen megbízható tulajdonsága.",
    "Melyik lehetőséget akarod?"
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "Túl sok az üres hely ebben az aktában, és túl sok ember vár a függönyön túl ahhoz, hogy én töltsem ki őket. Mostantól a viselkedésednek kell felelnie helyetted. Tégy valami hasznosat, mielőtt melegséget vagy bizalmat kérsz bárkitől. Errefelé a valahová tartozást rendszerint jóval azelőtt fizetik meg erőfeszítéssel, hogy szavakban felajánlanák.",
    "A falaink nem tágulnak ki valahányszor egy újabb idegen menedéket kér. Kapsz helyet, de ezt ne téveszd össze a bizalommal.",
    "Két lehetőség van. Az első egy szoba, amelyben már {name} lakik. Egyszerű, de a lakója annyit megjavított rajta, hogy használható legyen.",
    "{roommateOpinion}",
    "A másik egy saját „lakás”: repedt ablak, nedvesség a hátsó falban és egy ajtó, amely csak akkor csukódik, ha megemeled. Egyedül lennél, és senki más nem felelne a javításáért.",
    "Melyiket választod?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Hallottam már meggyőző történeteket olyanoktól, akik egy héten belül problémává váltak. Egyelőre kímélj meg a tiédtől, és mutasd meg a Bástyának, mire vagy képes. A helyed itt több értelemben is ideiglenes. A munkavállalás legalább azt mutatná, hogy érted, mibe kerül a közösségi élet.",
    "Az alsó negyedben maradt néhány hely, főként azért, mert akinek volt választása, nem kérte őket. Ez áll rendelkezésre.",
    "Az egyik címet {name} társaságában kell megosztanod. Az ott lakó kijavította a legrosszabb hibákat, így kevésbé nyomorúságos egy üres szobánál.",
    "{roommateOpinion}",
    "A másik cím csak a tiéd lenne, a repedt ablaktáblával, nedves fallal és rosszul illeszkedő ajtóval együtt. A magánélet talán ellensúlyoz valamennyit; a javításoknak kell ellensúlyozniuk a többit.",
    "Melyiket veszed ki?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Nem ismerlek, tehát nincs különösebb okom megbízni benned. Ez megváltozhat, de nem az ebből a székből előadott magyarázatoktól. Keress tisztességes munkát — feltéve, hogy ez a jelző illik arra, amit tenni készülsz. Továbbra is ez a legbiztosabb út ahhoz, hogy eltűrjenek.",
    "Kevés a menedék, és minden új kiutalást észrevesznek azok, akik nálad régebb óta várnak. Tartsd ezt észben.",
    "Elhelyezhetlek {name} mellé. A szoba szűk, de részben ki van javítva, és legalább valaki már tudja, mely részei készülnek összeomlani.",
    "{roommateOpinion}",
    "Vagy van egy üres szoba repedt ablakkal, makacs nedvességgel és egy ajtóval, amely ellenáll a becsukásnak. Nem lenne lakótársad, és senkit sem okolhatnál az állapotáért.",
    "Mi a döntésed?"
  ],
  [
    "A széndarab visszahullik az asztalra.",
    "A múltad lehet ártatlan, bonyolult vagy gondosan megszerkesztett. Nincs időm eldönteni, melyik. Azt könnyebb lesz ellenőrizni, mit teszel hozzá ehhez a helyhez. A műhelyekben és a szolgálatoknál mindig kevés a kéz, bár nem feltétlenül kevés az olyan ember, aki hozzáértést állít magáról. Megmutathatod, melyik csoportba tartozol.",
    "A legtöbb újonnan érkező több választási lehetőségre számít, mint amennyit az alsó negyed kínálni tud. Neked kettő jut, ami már több annál, amit néhányan kapnak.",
    "A megosztott lehetőségnél {name} lenne a lakótársad. A hely továbbra is gyatra, de a jelenlegi lakó több alapvető dolgot megjavított.",
    "{roommateOpinion}",
    "A saját lehetőség egyetlen elhanyagolt szoba. Az üveg repedt, a nedvesség elérte a falat, az ajtót pedig fel kell emelni a helyére. A magány az egyetlen megbízható tulajdonsága.",
    "Melyik lehetőséget akarod?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "A Tanács befogadott; ez nem ugyanaz, mint hogy bárki tudná, mit kezdjen veled. A következő tetteid döntik el, eloszlik-e a gyanakvás, vagy megkeményedik. Dolgozz meg az ennivalódért, és teljesítsd a kötelezettségeidet. Ha ezt következetesen teszed, néhányan talán úgy döntenek, hogy az első gyanújuk túlzó volt.",
    "A falaink nem tágulnak ki valahányszor egy újabb idegen menedéket kér. Kapsz helyet, de ezt ne téveszd össze a bizalommal.",
    "Két lehetőség van. Az első egy szoba, amelyben már {name} lakik. Egyszerű, de a lakója annyit megjavított rajta, hogy használható legyen.",
    "{roommateOpinion}",
    "A másik egy saját „lakás”: repedt ablak, nedvesség a hátsó falban és egy ajtó, amely csak akkor csukódik, ha megemeled. Egyedül lennél, és senki más nem felelne a javításáért.",
    "Melyiket választod?"
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "Ez az irat nevet ad, nem okot arra, hogy számítsak rád. Betegeket kell látnom, ezért ezt az okot máshol kell megadnod. Senki sem tartozik neked bizalommal. A munka, a megbízhatóság és az idő talán kiérdemelheti; a tétlen álldogálás biztosan nem.",
    "Az alsó negyedben maradt néhány hely, főként azért, mert akinek volt választása, nem kérte őket. Ez áll rendelkezésre.",
    "Az egyik címet {name} társaságában kell megosztanod. Az ott lakó kijavította a legrosszabb hibákat, így kevésbé nyomorúságos egy üres szobánál.",
    "{roommateOpinion}",
    "A másik cím csak a tiéd lenne, a repedt ablaktáblával, nedves fallal és rosszul illeszkedő ajtóval együtt. A magánélet talán ellensúlyoz valamennyit; a javításoknak kell ellensúlyozniuk a többit.",
    "Melyiket veszed ki?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Még egy órán át kérdezgethetnélek, és akkor is idegen maradnál. Egyszerűbb lesz megnézni, dolgozol-e, tartod-e a szavad, és kerülöd-e a bajt. Tedd magad hasznossá, mielőtt az érkezésed újdonsága nehezteléssé változik. A zsúfolt települések minden tétlen szájat megjegyeznek.",
    "Kevés a menedék, és minden új kiutalást észrevesznek azok, akik nálad régebb óta várnak. Tartsd ezt észben.",
    "Elhelyezhetlek {name} mellé. A szoba szűk, de részben ki van javítva, és legalább valaki már tudja, mely részei készülnek összeomlani.",
    "{roommateOpinion}",
    "Vagy van egy üres szoba repedt ablakkal, makacs nedvességgel és egy ajtóval, amely ellenáll a becsukásnak. Nem lenne lakótársad, és senkit sem okolhatnál az állapotáért.",
    "Mi a döntésed?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Nem érdekel, mennyire csiszolod fényesre a múltadról szóló beszámolót. Az embereket az érdekli majd, hogy a jelenléted többe kerül-e, mint amennyit visszaad. Keress munkát. Nehéz bizalmatlannak maradni valakivel szemben, ha függsz a munkájától, bár csodát azért nem várnék.",
    "A legtöbb újonnan érkező több választási lehetőségre számít, mint amennyit az alsó negyed kínálni tud. Neked kettő jut, ami már több annál, amit néhányan kapnak.",
    "A megosztott lehetőségnél {name} lenne a lakótársad. A hely továbbra is gyatra, de a jelenlegi lakó több alapvető dolgot megjavított.",
    "{roommateOpinion}",
    "A saját lehetőség egyetlen elhanyagolt szoba. Az üveg repedt, a nedvesség elérte a falat, az ajtót pedig fel kell emelni a helyére. A magány az egyetlen megbízható tulajdonsága.",
    "Melyik lehetőséget akarod?"
  ]
];
