"use strict";

/* Housing Copy — HU: housing choices — rejecting. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.hu = setup.Housing.copy.hu || {};

setup.Housing.copy.hu.choicePassages = setup.Housing.copy.hu.choicePassages || {};
setup.Housing.copy.hu.choicePassages.rejecting = [
  [
    "A széndarab visszahullik az asztalra.",
    "Azt kérték, hogy ágyat találjak neked, nem azt, hogy üdvözöljelek. Egy újabb száj vagy. Hogy egy újabb pár kéz is, az még kiderül. Keress munkát, de gyorsan. Akkor legalább tudják az emberek, miért etetnek.",
    "A falaink nem nyúlnak meg minden nem kívánt érkező kedvéért. Minden újonnan jöttnek adott ágy olyan ágy, amelyet valaki itt elpazaroltnak tart majd, úgyhogy ne bizonyítsd be, hogy igaza van.",
    "Mivel a Tanács ragaszkodik ahhoz, hogy szállást kapj, két lehetőség van. Az első egy szoba {name} mellett. Nyers és kezdetleges, de a lakója már annyit megjavított, hogy ne omoljon össze azonnal.",
    "{roommateOpinion}",
    "A másik egy saját „lakás” — egy repedt ablak, egy nedves fal és egy ajtó, amely csak megemelve csukódik. Legalább senkit sem terhelnél a társaságoddal, bár minden javítás a tiéd lenne.",
    "Válassz."
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "A múltad valószínűleg ugyanolyan bonyolult, mint mindenki másé, és számomra éppoly haszontalan. Már így is orvosi időt veszítek a papírmunkával; nem fogok többet elvesztegetni az úton előkészített kifogások hallgatására. Munkát kellene keresned — feltéve persze, hogy képes vagy bármire, aminek haszna van, ami első pillantásra egyáltalán nem nyilvánvaló.",
    "Az alsó negyed tele van olyanokkal, akik előtted érkeztek, és nálad jobb okuk volt arra, hogy helyre legyen szükségük. Ennek ellenére köteles vagyok találni neked valamit.",
    "Megoszthatsz egy szobát {name} társaságában. A hely szegényes, de valaki, aki elég hozzáértő ahhoz, hogy ott éljen, már elvégzett néhány javítást.",
    "{roommateOpinion}",
    "Vagy egy saját szoba. Nyirkos, hideg, repedt az ablaka, és az ajtó akkor csukódik, amikor kedve tartja. Legalább senkinek az álmát nem mérgezed meg.",
    "Melyiket?"
  ],
  [
    "Az orvos a válladon át a várakozó sorra néz, és elég sokáig teszi ahhoz, hogy észrevedd.",
    "A Tanács újabb aktát küldött, több üres hellyel, mint válasszal. Nem érdekel, minek nevezed a korábbi életedet. Az érdekel, hogy ez az élet ne váljon mindenki más terhévé. Dolgozz meg a megélhetésedért. Már így is több mint elég menekültünk, csavargónk és kényelmesen rokkant emberünk van ahhoz, hogy még egy állandó terhet hozzátegyünk.",
    "Két hely maradt a nyilvántartásban.",
    "Az egyik {name} mellett. Kicsi, de valaki már vette a fáradságot, hogy lakhatóvá tegye.",
    "{roommateOpinion}",
    "A másik a tiéd lenne. Repedés az üvegen, víz a falban, egy zár, amit felfelé kell erőltetni. Panaszkodhatsz egyenesen a penésznek.",
    "Dönts."
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Megkíméllek a beilleszkedésről szóló szónoklattól. Az itteniek nem akarnak téged. Még nem, talán soha. Legalább légy annyira hasznos, hogy inkább a Kapu innenső oldalán tartsanak.",
    "Szerencséd van, hogy a Tanács még mindig lakhatónak minősít két alsó negyedi szobát. Én óvatosabban használnám ezt a szót.",
    "Az első lehetőségnél {name} mellé kerülnél. A szoba gyatra, de a már ott élő személy részben megjavította.",
    "{roommateOpinion}",
    "Különben egy saját szoba, amely beázik és rosszul zár. Egy ideje senki sem kérte a kulcsát. Gondolom, ez esélyt ad neked.",
    "Melyik terhet választod?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Újabb idegen vagy, aki helyet kér egy településen, ahol egy talpalatnyi sem fölösleges. Az életrajzod nem teszi szélesebbé a falakat, úgyhogy tartsd meg, hacsak nem képes gerendát cipelni. A Bástyának nincs szüksége még egy üres kezű szájra gondosan kidolgozott múlttal. Talán a munka meggyőzi az embereket arról, hogy nem volt hiba beengedni.",
    "A falaink nem nyúlnak meg minden nem kívánt érkező kedvéért. Minden újonnan jöttnek adott ágy olyan ágy, amelyet valaki itt elpazaroltnak tart majd, úgyhogy ne bizonyítsd be, hogy igaza van.",
    "Az elsőn {name} osztozna veled. A mennyezet tart, a kályha működik, és a legsürgősebbet már megjavították.",
    "{roommateOpinion}",
    "A második üres. Repedt ablak, nedves fal, beragadó ajtó. Csak a holmid és a gondjaid lesznek veled.",
    "Válassz."
  ],
  [
    "A széndarab visszahullik az asztalra.",
    "Ágyat kell találnom neked anélkül, hogy tudnám, tudsz-e bármit adni cserébe. Ne téveszd össze az adminisztratív engedelmességet a beléd vetett bizalommal. Munkára lesz szükséged, lehetőleg valami valódi munkára, nem olyan tehetségre, amely csak akkor létezik, amikor beszélsz róla. Itt kevés türelem jut a dísznek való túlélőkre.",
    "Két szállásom maradt.",
    "Megoszthatsz egy szobát {name} társaságában. A hely szegényes, de valaki, aki elég hozzáértő ahhoz, hogy ott éljen, már elvégzett néhány javítást.",
    "{roommateOpinion}",
    "Vagy egy saját szoba, olyan elhanyagolt, hogy még a tolvajok is valószínűleg rossz ajtón próbálkoznak. Nedvesség, törött üveg, szeszélyes zár: minden benne van az árban.",
    "Melyiket?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "Bármi voltál odakint, úgy érkeztél ide, hogy tetőt kérsz olyanoktól, akiknek már így is túl kevés jut. Ez az egyetlen lényeges tény, amíg be nem bizonyítod az ellenkezőjét. Tedd magad hasznossá. Jelenleg mindenki csak egy újabb idegent lát, aki ételt, helyet és adminisztrációs időt fogyaszt.",
    "Alvásra ez van, vagy az utca.",
    "Az egyik ilyen helyet {name} mellett kell megosztanod. A jelenlegi lakó kijavította a legrosszabb részeket, ami több erőfeszítés annál, mint amit a következő lakótól ígérhetek.",
    "{roommateOpinion}",
    "Vagy egy üres szoba. A fal nyirkos, az ablak repedt, és az ajtót meg kell emelni, hogy becsukódjon. Nagyjából ez a Bástya elképzelése a vendégszeretetről.",
    "Dönts."
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "Elég tragikus történetet hallottam ahhoz, hogy tudjam: egyik sem ürít ki egy ágyat, és egyik sem tölti meg az élelmiszerraktárt. Tartsd meg a sajátodat, és mutasd meg, hogy képes vagy valami hasznosra. Szerezz munkát, és bizonyítsd be, hogy meg is tudod tartani. Addig semmi okom feltételezni, hogy különbözöl a függöny mögé küldött többi tehertől.",
    "Szerencséd van, hogy a Tanács még mindig lakhatónak minősít két alsó negyedi szobát. Én óvatosabban használnám ezt a szót.",
    "Az első lehetőségnél {name} mellé kerülnél. A szoba gyatra, de a már ott élő személy részben megjavította.",
    "{roommateOpinion}",
    "A második lehetőség magányt ad egy repedt ablakért, egy nedves falért és egy ajtóért cserébe, amelyhez mindkét kezedre és türelemre lesz szükséged. Senki sem javítja meg helyetted.",
    "Melyik terhet választod?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Az aktád nem kelt bizalmat, bár legalább rövid. Valódi betegségekkel kell foglalkoznom, így az értéked kérdését a munkának kell eldöntenie. Ha be akarsz jutni a közösségi élet szívébe, kezdd azzal, hogy munkával fizetsz ezért a kiváltságért. Érzelgős beszédek nem visznek el egy hordó vizet.",
    "A falaink nem nyúlnak meg minden nem kívánt érkező kedvéért. Minden újonnan jöttnek adott ágy olyan ágy, amelyet valaki itt elpazaroltnak tart majd, úgyhogy ne bizonyítsd be, hogy igaza van.",
    "Mivel a Tanács ragaszkodik ahhoz, hogy szállást kapj, két lehetőség van. Az első egy szoba {name} mellett. Nyers és kezdetleges, de a lakója már annyit megjavított, hogy ne omoljon össze azonnal.",
    "{roommateOpinion}",
    "A másik egy saját „lakás” — egy repedt ablak, egy nedves fal és egy ajtó, amely csak megemelve csukódik. Legalább senkit sem terhelnél a társaságoddal, bár minden javítás a tiéd lenne.",
    "Válassz."
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "A Bástya azért engedett be, mert kellemetlen embereket kint hagyni, nem azért, mert odabent mindenki még egy szájat akart. Ami ezután történik, a te problémád. Keress egy művezetőt, aki hajlandó vállalni a kockázatot, hogy alkalmazzon. Talán a látható hozzáértés kijavítja a rólad kialakult benyomást.",
    "Az alsó negyed tele van olyanokkal, akik előtted érkeztek, és nálad jobb okuk volt arra, hogy helyre legyen szükségük. Ennek ellenére köteles vagyok találni neked valamit.",
    "Megoszthatsz egy szobát {name} társaságában. A hely szegényes, de valaki, aki elég hozzáértő ahhoz, hogy ott éljen, már elvégzett néhány javítást.",
    "{roommateOpinion}",
    "Vagy elfoglalhatsz egy üres szobát egyedül. Nedves, rosszul szigetelt, az ajtaját pedig fel kell emelni, hogy beleilleszkedjen a keretbe. Talán megfelel annak, aki nem szereti, ha figyelik.",
    "Melyiket?"
  ],
  [
    "A széndarab visszahullik az asztalra.",
    "Szinte semmit sem tudok rólad, és őszintén szólva nem is vágyom arra, hogy ezt a hiányosságot pótoljam. Betegeket kell ellátnom, nem kitaszítottakat lajstromoznom. Az dönti el, megérdemled-e az elfoglalt helyet, amit ezután teszel. Dolgozz, ha másért nem, azért, hogy megkímélj minket az eltartásod költségétől. Az elfogadás talán később eljön, de én nem számítanék rá egyhamar.",
    "Szinte egyetlen szoba sem maradt, csak olyan helyek, amelyek még nem omlottak össze elég véglegesen ahhoz, hogy levegyék őket a listáról.",
    "Az egyik ilyen helyet {name} mellett kell megosztanod. A jelenlegi lakó kijavította a legrosszabb részeket, ami több erőfeszítés annál, mint amit a következő lakótól ígérhetek.",
    "{roommateOpinion}",
    "A másik saját és alaposan elhanyagolt: repedt üveg, nedves vakolat és egy ajtó, amely vitatkozik a zsanérjaival. Egyedül maradnál a következményekkel.",
    "Dönts."
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "A múltad valószínűleg ugyanolyan bonyolult, mint mindenki másé, és számomra éppoly haszontalan. Már így is orvosi időt veszítek a papírmunkával; nem fogok többet elvesztegetni az úton előkészített kifogások hallgatására. Ne keverd össze azt, hogy menedéket kapsz, azzal, hogy kívánnak is ide. Egy hasznos foglalkozás az első esélyed arra, hogy szűkítsd ezt a különbséget.",
    "Szerencséd van, hogy a Tanács még mindig lakhatónak minősít két alsó negyedi szobát. Én óvatosabban használnám ezt a szót.",
    "Az első lehetőségnél {name} mellé kerülnél. A szoba gyatra, de a már ott élő személy részben megjavította.",
    "{roommateOpinion}",
    "A második lehetőség magányt ad egy repedt ablakért, egy nedves falért és egy ajtóért cserébe, amelyhez mindkét kezedre és türelemre lesz szükséged. Senki sem javítja meg helyetted.",
    "Melyik terhet választod?"
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "A Tanács újabb aktát küldött, több üres hellyel, mint válasszal. Nem érdekel, minek nevezed a korábbi életedet. Az érdekel, hogy ez az élet ne váljon mindenki más terhévé. Dolgozz meg az ennivalódért. A lakók talán megbocsátják a jelenlétedet, ha végre látnak valamennyi hasznot az elfoglalt helyért cserébe.",
    "A falaink nem nyúlnak meg minden nem kívánt érkező kedvéért. Minden újonnan jöttnek adott ágy olyan ágy, amelyet valaki itt elpazaroltnak tart majd, úgyhogy ne bizonyítsd be, hogy igaza van.",
    "Mivel a Tanács ragaszkodik ahhoz, hogy szállást kapj, két lehetőség van. Az első egy szoba {name} mellett. Nyers és kezdetleges, de a lakója már annyit megjavított, hogy ne omoljon össze azonnal.",
    "{roommateOpinion}",
    "A másik egy saját „lakás” — egy repedt ablak, egy nedves fal és egy ajtó, amely csak megemelve csukódik. Legalább senkit sem terhelnél a társaságoddal, bár minden javítás a tiéd lenne.",
    "Válassz."
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Sem időm, sem türelmem nincs kideríteni, a történeted melyik része szerencsétlen, és melyik kényelmes. Miután kimész innen, bizonyíthatod az értékedet. Keress munkát, mielőtt kifogásokat kezdesz gyártani arra, miért nem teszed. Elég kifogást hallok ebben a szobában ahhoz, hogy már kimondásuk előtt felismerjem őket.",
    "Az alsó negyed tele van olyanokkal, akik előtted érkeztek, és nálad jobb okuk volt arra, hogy helyre legyen szükségük. Ennek ellenére köteles vagyok találni neked valamit.",
    "Megoszthatsz egy szobát {name} társaságában. A hely szegényes, de valaki, aki elég hozzáértő ahhoz, hogy ott éljen, már elvégzett néhány javítást.",
    "{roommateOpinion}",
    "Vagy elfoglalhatsz egy üres szobát egyedül. Nedves, rosszul szigetelt, az ajtaját pedig fel kell emelni, hogy beleilleszkedjen a keretbe. Talán megfelel annak, aki nem szereti, ha figyelik.",
    "Melyiket?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Újabb idegen vagy, aki helyet kér egy településen, ahol egy talpalatnyi sem fölösleges. Az életrajzod nem teszi szélesebbé a falakat, úgyhogy tartsd meg, hacsak nem képes gerendát cipelni. Beengedtek, nem örökbe fogadtak. Keress munkát, és talán idővel nem úgy bánnak majd veled, mint a kapuhoz sodródott szeméttel.",
    "Szinte egyetlen szoba sem maradt, csak olyan helyek, amelyek még nem omlottak össze elég véglegesen ahhoz, hogy levegyék őket a listáról.",
    "Az egyik ilyen helyet {name} mellett kell megosztanod. A jelenlegi lakó kijavította a legrosszabb részeket, ami több erőfeszítés annál, mint amit a következő lakótól ígérhetek.",
    "{roommateOpinion}",
    "A másik saját és alaposan elhanyagolt: repedt üveg, nedves vakolat és egy ajtó, amely vitatkozik a zsanérjaival. Egyedül maradnál a következményekkel.",
    "Dönts."
  ],
  [
    "A széndarab visszahullik az asztalra.",
    "Ágyat kell találnom neked anélkül, hogy tudnám, tudsz-e bármit adni cserébe. Ne téveszd össze az adminisztratív engedelmességet a beléd vetett bizalommal. A közösségnek nincs fölös szeretete valaki számára, aki csak fogyaszt. Termelj valamit, javíts meg valamit vagy cipelj valamit; azután kérheted, hogy közéjük tartozhass.",
    "Szerencséd van, hogy a Tanács még mindig lakhatónak minősít két alsó negyedi szobát. Én óvatosabban használnám ezt a szót.",
    "Az első lehetőségnél {name} mellé kerülnél. A szoba gyatra, de a már ott élő személy részben megjavította.",
    "{roommateOpinion}",
    "A második lehetőség magányt ad egy repedt ablakért, egy nedves falért és egy ajtóért cserébe, amelyhez mindkét kezedre és türelemre lesz szükséged. Senki sem javítja meg helyetted.",
    "Melyik terhet választod?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "Bármi voltál odakint, úgy érkeztél ide, hogy tetőt kérsz olyanoktól, akiknek már így is túl kevés jut. Ez az egyetlen lényeges tény, amíg be nem bizonyítod az ellenkezőjét. Keress olyan feladatot, amely megfelel annak, ami a képességeidből túlélte az utat. Nem szeretném felfedezni, hogy a legfőbb tehetséged a segítség igénylése.",
    "A falaink nem nyúlnak meg minden nem kívánt érkező kedvéért. Minden újonnan jöttnek adott ágy olyan ágy, amelyet valaki itt elpazaroltnak tart majd, úgyhogy ne bizonyítsd be, hogy igaza van.",
    "Mivel a Tanács ragaszkodik ahhoz, hogy szállást kapj, két lehetőség van. Az első egy szoba {name} mellett. Nyers és kezdetleges, de a lakója már annyit megjavított, hogy ne omoljon össze azonnal.",
    "{roommateOpinion}",
    "A másik egy saját „lakás” — egy repedt ablak, egy nedves fal és egy ajtó, amely csak megemelve csukódik. Legalább senkit sem terhelnél a társaságoddal, bár minden javítás a tiéd lenne.",
    "Válassz."
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "Elég tragikus történetet hallottam ahhoz, hogy tudjam: egyik sem ürít ki egy ágyat, és egyik sem tölti meg az élelmiszerraktárt. Tartsd meg a sajátodat, és mutasd meg, hogy képes vagy valami hasznosra. A munka önmagában nem tesz tiszteletre méltóvá, de a hiánya rendkívül hatékonyan igazol majd több rosszindulatú feltételezést.",
    "Az alsó negyed tele van olyanokkal, akik előtted érkeztek, és nálad jobb okuk volt arra, hogy helyre legyen szükségük. Ennek ellenére köteles vagyok találni neked valamit.",
    "Megoszthatsz egy szobát {name} társaságában. A hely szegényes, de valaki, aki elég hozzáértő ahhoz, hogy ott éljen, már elvégzett néhány javítást.",
    "{roommateOpinion}",
    "Vagy elfoglalhatsz egy üres szobát egyedül. Nedves, rosszul szigetelt, az ajtaját pedig fel kell emelni, hogy beleilleszkedjen a keretbe. Talán megfelel annak, aki nem szereti, ha figyelik.",
    "Melyiket?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Az aktád nem kelt bizalmat, bár legalább rövid. Valódi betegségekkel kell foglalkoznom, így az értéked kérdését a munkának kell eldöntenie. Kezdd az udvarokon, a műhelyekben vagy a konyhákban. Ott legalább valóban megítélhetik, mire vagy képes, ahelyett hogy arra hagyatkoznának, amit állítani választasz.",
    "Szinte egyetlen szoba sem maradt, csak olyan helyek, amelyek még nem omlottak össze elég véglegesen ahhoz, hogy levegyék őket a listáról.",
    "Az egyik ilyen helyet {name} mellett kell megosztanod. A jelenlegi lakó kijavította a legrosszabb részeket, ami több erőfeszítés annál, mint amit a következő lakótól ígérhetek.",
    "{roommateOpinion}",
    "A másik saját és alaposan elhanyagolt: repedt üveg, nedves vakolat és egy ajtó, amely vitatkozik a zsanérjaival. Egyedül maradnál a következményekkel.",
    "Dönts."
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "A Bástya azért engedett be, mert kellemetlen embereket kint hagyni, nem azért, mert odabent mindenki még egy szájat akart. Ami ezután történik, a te problémád. Itt a munka az elfogadás első ára. Hogy képes vagy-e megfizetni, még kiderül.",
    "Szerencséd van, hogy a Tanács még mindig lakhatónak minősít két alsó negyedi szobát. Én óvatosabban használnám ezt a szót.",
    "Az első lehetőségnél {name} mellé kerülnél. A szoba gyatra, de a már ott élő személy részben megjavította.",
    "{roommateOpinion}",
    "A második lehetőség magányt ad egy repedt ablakért, egy nedves falért és egy ajtóért cserébe, amelyhez mindkét kezedre és türelemre lesz szükséged. Senki sem javítja meg helyetted.",
    "Melyik terhet választod?"
  ]
];
