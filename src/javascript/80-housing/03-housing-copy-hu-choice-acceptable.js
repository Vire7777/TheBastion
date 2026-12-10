"use strict";

/* Housing Copy — HU: housing choices — acceptable. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.hu = setup.Housing.copy.hu || {};

setup.Housing.copy.hu.choicePassages = setup.Housing.copy.hu.choicePassages || {};
setup.Housing.copy.hu.choicePassages.acceptable = [
  [
    "A széndarab visszahullik az asztalra.",
    "Nagyon keveset tudok rólad, és egyelőre ennyi elég is. Betegeket kell ellátnom, nem egy múltat rekonstruálnom. Itt az számít majd, mit teszel mostantól. Gyorsan munkát kellene keresned. Azoknak szorítanak helyet, akik kiveszik a részüket, és a saját megélhetésed biztosítása az első becsületes lépés afelé, hogy befogadjanak a Bástya életébe.",
    "A falaink nem tágulnak ki valahányszor valakinek menedékre van szüksége. Maradt néhány hely az alsó negyedben, de egyiket sem lehet kényelmesnek nevezni.",
    "Két lehetőséget kínálhatok. Az első egy szoba, amelyben már {name} lakik. Továbbra is egyszerű, de a lakója elvégzett néhány javítást, és lakhatóbbá tette, mint a legtöbb üres szállást.",
    "{roommateOpinion}",
    "Vagy kaphatsz egy saját szobát. Repedt ablak, salétrom a falon, és egy ajtó, amit meg kell emelni, mielőtt elfordul a zár. Senki sem fogja megjavítani helyetted.",
    "Melyiket választod?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "Feltehetnék még húsz kérdést. Nem változtatna semmin. Holnap reggel is te leszel az új arc, és az emberek továbbra is úgy néznek majd rád, mintha lopni készülnél valamit. A munka segít. Nem azonnal, de segít.",
    "A legtöbb érkező ideiglenes vendégnek mondja magát, amíg rá nem jön, milyen kevés helyre lehet még továbbmenni. A Bástya nem tud minden ilyen alkalommal új szobát teremteni.",
    "Az egyik {name} mellett van. Szűkös, de a szobát már rendbe foltozták, és amikor a Zúgás átmegy a falak alatt, ketten halljátok majd.",
    "{roommateOpinion}",
    "A második címen egyedül maradnál. Van hozzá egy repedt ablaktábla, egy nedves fal és egy ajtó, amelyet fel kell emelni, hogy a retesz a helyére akadjon. A magánélet az egyetlen már elvégzett javítás.",
    "Melyiket kéred?"
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "Egy dolog: keress munkát, mielőtt elolvadnak a zsetonjaid. Itt, aki besegít, néha keresztnevet kap „az új” helyett. Időbe telik. Néha sokba.",
    "Szállásból nem maradt semmi rendes. Csak amit senki sem akart.",
    "Az első lehetőséged, hogy megosztasz egy szobát {name} társaságában. A helyet már lakták, és annyira kijavították, hogy használható legyen.",
    "{roommateOpinion}",
    "Vagy vehetsz egy saját szobát. Több szabadság, persze. Több huzat is: repedt ablak, nedves fal, és egy zár, ami beragad, amint megdagad a fa.",
    "Hogyan döntesz?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Ami mögötted van, egyelőre ott is maradhat. Engem az érdekel, tudsz-e úgy élni ezek között az emberek között, hogy ne válj újabb teherré a vállukon. Keress munkát, mielőtt elfogynak a készleteid. Az, hogy eltartod magad, praktikus; az, hogy bizonyítod, lehet rád számítani, kedvező emléket hagy majd bennük.",
    "Az alsó negyed még be tud fogadni egy lakót, de csak olyan helyek felhasználásával, amelyeket egykor lakhatatlannak minősítettek volna.",
    "Van egy megosztott szobám {name} lakóval. Elég gyatra, de a jelenlegi lakó végzett néhány javítást, és megóvta a teljes lepusztulástól.",
    "{roommateOpinion}",
    "Saját szoba: több levegő és több javítanivaló. Nedves vakolat, repedt üveg, ferde ajtó. Mindez a te gondod, amint a kezedbe adom a kulcsot.",
    "Valakivel, vagy egyedül?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Nincs szükségem az egész történetedre. Azt kell tudnom, hogy miután szállást kapsz, részt akarsz-e venni ennek a helynek az életben tartásában. Munkára lesz szükséged. Nemcsak a zsetonok miatt, hanem mert a közös munka az a nyelv, amelyben itt a legtöbben még mindig bíznak.",
    "A falaink nem tágulnak ki valahányszor valakinek menedékre van szüksége. Maradt néhány hely az alsó negyedben, de egyiket sem lehet kényelmesnek nevezni.",
    "Az első {name} szobája. Nedves ruha- és levesszaga van, de tartja a meleget, és a legnagyobb bajokat már megjavították.",
    "{roommateOpinion}",
    "A másik lehetőség egy saját „lakás” — nagyvonalú szó egyetlen szobára, amelynek repedt az ablaka, nedves a hátsó fala, és csak akkor csukódik az ajtaja, ha kissé megemeled. Egyedül lennél, de minden javítás a te felelősséged lenne.",
    "Melyiket választod?"
  ],
  [
    "A széndarab visszahullik az asztalra.",
    "Vannak hézagok az aktádban, de sürgősebb hézagokat kell bezárnom emberek húsában. A helyedet itt az dönti el, hogyan élsz vele. Próbálkozz a műhelyekben, az udvarokon vagy a közösségi szolgálatoknál. Ha látják, hogy valami hasznosat végzel, talán többnek kezdenek tekinteni egy újabb éhes szájnál a falakon belül.",
    "A legtöbb érkező ideiglenes vendégnek mondja magát, amíg rá nem jön, milyen kevés helyre lehet még továbbmenni. A Bástya nem tud minden ilyen alkalommal új szobát teremteni.",
    "Két címet tudok kijelölni. Az egyiket {name} társaságában kell megosztanod. A szoba szerény, de az ott lakó már elintézte a legrosszabb beázásokat és törött szerelvényeket.",
    "{roommateOpinion}",
    "A második címen egyedül maradnál. Van hozzá egy repedt ablaktábla, egy nedves fal és egy ajtó, amelyet fel kell emelni, hogy a retesz a helyére akadjon. A magánélet az egyetlen már elvégzett javítás.",
    "Melyiket kéred?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "Egy órán át kérdezhetném, ki voltál, és még mindig kevesebbet tudnék meg, mint abból, amit holnap teszel. A munka lesz a legegyszerűbb bemutatkozásod. Dolgozz meg az ennivalódért, tartsd a szavad, és a Bástya talán idővel úgy dönt, hogy ide tartozol.",
    "Az alsó negyedben még van némi hely. A némi a fontos szó: menedék, nem kényelem.",
    "Van egy szoba {name} mellett. Szegényes, de lakott: a legrosszabb beázásokat betömték, van hová leülni, és a fal már nem pereg az ágyra.",
    "{roommateOpinion}",
    "Vagy egy szoba csak neked. Pontosan azt találod benne, amit senki sem javított meg: repedt ablakot, nedvességet és egy ajtót, amit meg kell emelni, hogy becsukódjon.",
    "Hogyan döntesz?"
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "Vissza kell mennem dolgozni. Neked is, hamarosan. Ez a legjobb módja, hogy ne te maradj örökre az, akire az állukkal böknek, ha valami eltűnik.",
    "Az alsó negyed még be tud fogadni egy lakót, de csak olyan helyek felhasználásával, amelyeket egykor lakhatatlannak minősítettek volna.",
    "Van egy megosztott szobám {name} lakóval. Elég gyatra, de a jelenlegi lakó végzett néhány javítást, és megóvta a teljes lepusztulástól.",
    "{roommateOpinion}",
    "A második csak a tiéd lenne. Az ablak repedt, a hátsó fal nedves. A zár működik, ha rájössz a trükkjére. És nem tartozol semmivel egy lakótársnak.",
    "Melyik elrendezést választod?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Nem fogok úgy tenni, mintha néhány sorból ismernélek. A lakók abból alkotnak majd véleményt, hogyan viselkedsz, miután kilépsz ebből a helyiségből. Keress olyan helyet, ahol a kezednek vagy a tudásodnak hasznát veszik. Itt nem osztogatják ingyen a bizalmat, de észreveszik, ki segít életben tartani a települést.",
    "A falaink nem tágulnak ki valahányszor valakinek menedékre van szüksége. Maradt néhány hely az alsó negyedben, de egyiket sem lehet kényelmesnek nevezni.",
    "Két lehetőséget kínálhatok. Az első egy szoba, amelyben már {name} lakik. Továbbra is egyszerű, de a lakója elvégzett néhány javítást, és lakhatóbbá tette, mint a legtöbb üres szállást.",
    "{roommateOpinion}",
    "A másik lehetőség egy saját „lakás” — nagyvonalú szó egyetlen szobára, amelynek repedt az ablaka, nedves a hátsó fala, és csak akkor csukódik az ajtaja, ha kissé megemeled. Egyedül lennél, de minden javítás a te felelősséged lenne.",
    "Melyiket választod?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Egy névvel és egy maréknyi holmival érkeztél. Egyelőre ennyi az, amiben bárki biztos lehet veled kapcsolatban. A többit ki kell érdemelned. Miután megtaláltad a szobádat, a munka legyen az első. A rendszeres hozzájárulás messzebbre visz a közösségi életben, mint bármilyen gondosan megfogalmazott beszéd.",
    "A legtöbb érkező ideiglenes vendégnek mondja magát, amíg rá nem jön, milyen kevés helyre lehet még továbbmenni. A Bástya nem tud minden ilyen alkalommal új szobát teremteni.",
    "Két címet tudok kijelölni. Az egyiket {name} társaságában kell megosztanod. A szoba szerény, de az ott lakó már elintézte a legrosszabb beázásokat és törött szerelvényeket.",
    "{roommateOpinion}",
    "A második címen egyedül maradnál. Van hozzá egy repedt ablaktábla, egy nedves fal és egy ajtó, amelyet fel kell emelni, hogy a retesz a helyére akadjon. A magánélet az egyetlen már elvégzett javítás.",
    "Melyiket kéred?"
  ],
  [
    "A széndarab visszahullik az asztalra.",
    "Nagyon keveset tudok rólad, és egyelőre ennyi elég is. Betegeket kell ellátnom, nem egy múltat rekonstruálnom. Itt az számít majd, mit teszel mostantól. Ne várd meg, míg valaki érted jön. Kérdezd meg, hol kell munkaerő, végezd el rendesen a feladatot, és az emberek lassan nem csupán az újonnan érkezőt fogják látni benned.",
    "Az alsó negyedben még van némi hely. A némi a fontos szó: menedék, nem kényelem.",
    "Az első lehetőséged, hogy megosztasz egy szobát {name} társaságában. A helyet már lakták, és annyira kijavították, hogy használható legyen.",
    "{roommateOpinion}",
    "A második lehetőséged egy saját, üres szoba. Az ablak repedt, a fal nedves, az ajtóval pedig minden becsukáskor meg kell küzdened. Ami javul rajta, az rajtad múlik.",
    "Hogyan döntesz?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "Az aktád szinte semmit sem mond, de nem foglak még egy kihallgatásnak alávetni. Tele van a váró betegekkel, és a jövőd itt inkább a tetteiden, mint a történeteden múlik. Nincs olyan hivatalos üdvözlés, amely többet számítana egy hasznosan ledolgozott napnál. Kezdd ezzel, és idővel talán a helyed is kialakul közöttünk.",
    "Az alsó negyed még be tud fogadni egy lakót, de csak olyan helyek felhasználásával, amelyeket egykor lakhatatlannak minősítettek volna.",
    "Van egy megosztott szobám {name} lakóval. Elég gyatra, de a jelenlegi lakó végzett néhány javítást, és megóvta a teljes lepusztulástól.",
    "{roommateOpinion}",
    "Vagy adhatok egy szobát, ahol egyedül leszel. Lakásnak nevezni jóindulat: egy sérült ablak, egy nedves fal és egy ajtó, amelynek külön technikája van. Magánéletet kapsz, és vele együtt minden munkát is.",
    "Melyik elrendezést választod?"
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "Sem időm, sem kedvem nincs kibogozni mindazt, ami azelőtt történt, hogy elérted ezeket a kapukat. A Bástya azt fogja megítélni, mit teszel ezután, nem azt, minek mondod magad korábbról. Tedd magad hasznossá. Ez talán nem melegség, de a Bástyában a hasznosságból gyakran tisztelet lesz, a tiszteletből pedig néha ragaszkodás.",
    "A falaink nem tágulnak ki valahányszor valakinek menedékre van szüksége. Maradt néhány hely az alsó negyedben, de egyiket sem lehet kényelmesnek nevezni.",
    "Két lehetőséget kínálhatok. Az első egy szoba, amelyben már {name} lakik. Továbbra is egyszerű, de a lakója elvégzett néhány javítást, és lakhatóbbá tette, mint a legtöbb üres szállást.",
    "{roommateOpinion}",
    "A másik lehetőség egy saját „lakás” — nagyvonalú szó egyetlen szobára, amelynek repedt az ablaka, nedves a hátsó fala, és csak akkor csukódik az ajtaja, ha kissé megemeled. Egyedül lennél, de minden javítás a te felelősséged lenne.",
    "Melyiket választod?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Ami mögötted van, egyelőre ott is maradhat. Engem az érdekel, tudsz-e úgy élni ezek között az emberek között, hogy ne válj újabb teherré a vállukon. Szerezz munkát, mielőtt túlságosan elkényelmesedsz. Ha megfizeted a részed, életben maradsz; ha osztozol a Bástya terhein, másoknak is számítani kezd majd, hogy maradsz-e.",
    "A legtöbb érkező ideiglenes vendégnek mondja magát, amíg rá nem jön, milyen kevés helyre lehet még továbbmenni. A Bástya nem tud minden ilyen alkalommal új szobát teremteni.",
    "Két címet tudok kijelölni. Az egyiket {name} társaságában kell megosztanod. A szoba szerény, de az ott lakó már elintézte a legrosszabb beázásokat és törött szerelvényeket.",
    "{roommateOpinion}",
    "A második címen egyedül maradnál. Van hozzá egy repedt ablaktábla, egy nedves fal és egy ajtó, amelyet fel kell emelni, hogy a retesz a helyére akadjon. A magánélet az egyetlen már elvégzett javítás.",
    "Melyiket kéred?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Nincs szükségem az egész történetedre. Azt kell tudnom, hogy miután szállást kapsz, részt akarsz-e venni ennek a helynek az életben tartásában. Egy mesterség, egy műszak, akár ideiglenes munka is megfelel — vállald azt, amit becsületesen el tudsz végezni. Könnyebben fogadnak maguk közé valakit, akinek már látták az erőfeszítését.",
    "Az alsó negyedben még van némi hely. A némi a fontos szó: menedék, nem kényelem.",
    "Az első lehetőséged, hogy megosztasz egy szobát {name} társaságában. A helyet már lakták, és annyira kijavították, hogy használható legyen.",
    "{roommateOpinion}",
    "A második lehetőséged egy saját, üres szoba. Az ablak repedt, a fal nedves, az ajtóval pedig minden becsukáskor meg kell küzdened. Ami javul rajta, az rajtad múlik.",
    "Hogyan döntesz?"
  ],
  [
    "A széndarab visszahullik az asztalra.",
    "Vannak hézagok az aktádban, de sürgősebb hézagokat kell bezárnom emberek húsában. A helyedet itt az dönti el, hogyan élsz vele. Keress munkát, és tartsd is meg. A településnek kevés türelme van az ígéretekhez, de megbecsüli azt, aki megjelenik, amikor el kell végezni valamit.",
    "Az alsó negyed még be tud fogadni egy lakót, de csak olyan helyek felhasználásával, amelyeket egykor lakhatatlannak minősítettek volna.",
    "Van egy megosztott szobám {name} lakóval. Elég gyatra, de a jelenlegi lakó végzett néhány javítást, és megóvta a teljes lepusztulástól.",
    "{roommateOpinion}",
    "Vagy adhatok egy szobát, ahol egyedül leszel. Lakásnak nevezni jóindulat: egy sérült ablak, egy nedves fal és egy ajtó, amelynek külön technikája van. Magánéletet kapsz, és vele együtt minden munkát is.",
    "Melyik elrendezést választod?"
  ],
  [
    "Az orvos hagyja, hogy a széndarab két iratkupac között guruljon.",
    "Egy órán át kérdezhetném, ki voltál, és még mindig kevesebbet tudnék meg, mint abból, amit holnap teszel. Kezdd azzal, hogy megdolgozol a saját ennivalódért. Ezután talán feladatokat bíznak rád, később beszélgetést, végül pedig helyet is maguk között.",
    "A falaink nem tágulnak ki valahányszor valakinek menedékre van szüksége. Maradt néhány hely az alsó negyedben, de egyiket sem lehet kényelmesnek nevezni.",
    "Két lehetőséget kínálhatok. Az első egy szoba, amelyben már {name} lakik. Továbbra is egyszerű, de a lakója elvégzett néhány javítást, és lakhatóbbá tette, mint a legtöbb üres szállást.",
    "{roommateOpinion}",
    "A másik lehetőség egy saját „lakás” — nagyvonalú szó egyetlen szobára, amelynek repedt az ablaka, nedves a hátsó fala, és csak akkor csukódik az ajtaja, ha kissé megemeled. Egyedül lennél, de minden javítás a te felelősséged lenne.",
    "Melyiket választod?"
  ],
  [
    "A szén száraz koppanással ér az asztallaphoz.",
    "A múltad nem az én területem, és ma még az orvoslás is alig az. Engem az érdekel, milyen gyorsan tudsz felelősséget vállalni önmagadért. Bármit tettél korábban, itt az számít, mit teszel ezután. A munka mutatja meg a legvilágosabban, hogy ezekkel az emberekkel akarsz élni, nem csupán közöttük.",
    "A legtöbb érkező ideiglenes vendégnek mondja magát, amíg rá nem jön, milyen kevés helyre lehet még továbbmenni. A Bástya nem tud minden ilyen alkalommal új szobát teremteni.",
    "Két címet tudok kijelölni. Az egyiket {name} társaságában kell megosztanod. A szoba szerény, de az ott lakó már elintézte a legrosszabb beázásokat és törött szerelvényeket.",
    "{roommateOpinion}",
    "A második címen egyedül maradnál. Van hozzá egy repedt ablaktábla, egy nedves fal és egy ajtó, amelyet fel kell emelni, hogy a retesz a helyére akadjon. A magánélet az egyetlen már elvégzett javítás.",
    "Melyiket kéred?"
  ],
  [
    "Az orvos egy pillanatig a függönyön túli zsúfolt várótermet figyeli.",
    "Nem fogok úgy tenni, mintha néhány sorból ismernélek. A lakók abból alkotnak majd véleményt, hogyan viselkedsz, miután kilépsz ebből a helyiségből. Én a munkahirdető tábláknál és a művezetőknél kezdeném. A rendszeres hozzájárulás áll a legközelebb ahhoz, amit a Bástya meghívásnak nevez.",
    "Az alsó negyedben még van némi hely. A némi a fontos szó: menedék, nem kényelem.",
    "Az első lehetőséged, hogy megosztasz egy szobát {name} társaságában. A helyet már lakták, és annyira kijavították, hogy használható legyen.",
    "{roommateOpinion}",
    "A második lehetőséged egy saját, üres szoba. Az ablak repedt, a fal nedves, az ajtóval pedig minden becsukáskor meg kell küzdened. Ami javul rajta, az rajtad múlik.",
    "Hogyan döntesz?"
  ],
  [
    "Az orvos rövid vonalat húz az űrlapra, majd ismét rád néz.",
    "Egy névvel és egy maréknyi holmival érkeztél. Egyelőre ennyi az, amiben bárki biztos lehet veled kapcsolatban. A többit ki kell érdemelned. Keress munkát, ne válj teherré, és adj időt az embereknek. Itt általában így lesz az idegenből szomszéd.",
    "Az alsó negyed még be tud fogadni egy lakót, de csak olyan helyek felhasználásával, amelyeket egykor lakhatatlannak minősítettek volna.",
    "Van egy megosztott szobám {name} lakóval. Elég gyatra, de a jelenlegi lakó végzett néhány javítást, és megóvta a teljes lepusztulástól.",
    "{roommateOpinion}",
    "Vagy adhatok egy szobát, ahol egyedül leszel. Lakásnak nevezni jóindulat: egy sérült ablak, egy nedves fal és egy ajtó, amelynek külön technikája van. Magánéletet kapsz, és vele együtt minden munkát is.",
    "Melyik elrendezést választod?"
  ]
];
