"use strict";

/* Housing Copy — HU: doctor admission scenes. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.hu = setup.Housing.copy.hu || {};

Object.assign(setup.Housing.copy.hu, {
  "doctorOpenings": {
    "acceptable": [
      [
        "A függöny mögött szűkebb tér fogad, mint vártad: egy asztal, két össze nem illő szék, egy fémszekrény, amelynek ajtaja már nem záródik, és több akta egy megfakult műszerekkel teli tál mellett.",
        "Az orvos még egy oldalt lapoz, mielőtt felnéz. Vörös szélű, fáradt szemek, de nincs bennük semmi ellened.",
        "Ülj le. Megpróbálom elintézni ezt anélkül, hogy tovább feltartanálak.",
        "Sebeket, lázat és fertőzéseket kezelek. Elméletben. A Tanács emellett úgy döntött, hogy az újonnan érkezőket is nekem kell nyilvántartásba vennem és tetőt találnom a fejük fölé. Gondolom, így nekik nem kell elhagyniuk a saját irodáikat.",
        "Az orvos felvesz egy darab szenet, és ujjai között forgatja.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny lehull mögötted, és azonnal tompítja a váróterem zaját. A rögtönzött iroda alig több egy sebhelyes asztalnál, két egyenetlen ülőhelynél és egy behorpadt szekrénynél.",
        "Az orvos minden kíváncsiságtól mentes lassúsággal olvassa az aktádat, majd egy ujját a nevedre teszi.",
        "Ülj le. Legalább ezt a részt gyorsan elintézhetjük.",
        "A munkám általában abból áll, hogy életben tartsam az embereket. Mostanában nyilvántartások kitöltéséből és ágyak kiosztásából is. A Tanács ezt hatékony szervezésnek nevezi.",
        "A szén hegye a nyomtatvány fölött marad.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függönyön túl füstölgő lámpa lóg egy zsúfolt íróasztal fölött. Üvegek, szövetcsíkok és űrlapok versengenek a kevés szabad helyért.",
        "Az orvos befejez egy megjegyzést, mielőtt rövid, nehezen értelmezhető pillantást vetne rád.",
        "Ülj le, kérlek. Csak néhány adminisztratív kérdésem van.",
        "A Tanács minden rubrikába választ akar. Én meg leginkább azt, hogy senki ne haljon meg a váróban, amíg a tiédet töltjük ki.",
        "Az orvos egy majdnem teljes oldalnál nyitja ki a nyilvántartást.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Az iroda csupán egy vastag vászonnal leválasztott fülke a gyengélkedő többi részétől. Egy zavaros vízzel teli tál áll a műszerpolc alatt.",
        "Az orvos összeveti az arcodat a borítón lévő névvel, mintha már most hazudhatna valamelyik.",
        "Leülhetsz. A várótermi pad már eléggé próbára tette a türelmedet.",
        "A betegek odakint várnak, amíg a papírjaidat ellenőrzöm. Ez nem a te hibád, de megmagyarázza a lelkesedésem hiányát.",
        "Széntől megfeketedett ujja végigköveti a tartózkodás időtartamának fenntartott sort.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Keskeny helyiségbe lépsz, ahol fertőtlenítőszer keveredik a nyirkos papír szagával. Az asztal sokkal gyakrabban szolgálhat íróasztalként, mint vizsgálófelületként.",
        "Az orvos félretol egy köteg űrlapot, hogy néhány centiméter helyet szabadítson fel, majd kinyitja az aktádat.",
        "Ülj le. Beszéljünk a szállásról, mielőtt jönnek értem a következő sürgős esethez.",
        "Azért kaptam a beléptetést, mert úgyis mindenki átjön itt. Figyelemre méltó logika, feltéve, hogy elfelejtjük: kezelnem is kellene őket.",
        "Az orvos közelebb húzza a nyomtatványt, és újabb jegyzetre készül.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny összezárul mögötted. Magas ablak szürke fényt vet az akták alá temetett íróasztalra és a túl rövid vizsgálóágyra.",
        "Az orvos felnéz az aktádból, egy másodpercig tanulmányoz, majd megjegyzés nélkül visszatér az oldalhoz.",
        "Ülj le. Nyilvántartásba veszlek, aztán megbeszéljük, hol alhatsz.",
        "Ne képzelj semmit: ágyat keresünk neked, ennyi, és abból már most is kevés van a Bástyában.",
        "A szén aprót koccan az asztal szélén.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Az orvos helyét mintha megmentett bútorok köré építették volna: billegő asztal, megrepedt szék és több nyitva hagyott fiókkal álló szekrény.",
        "Az orvos átlapozza az oldalakat, megáll egy sornál, és apró, ingerült csettintést hallat a nyelvével.",
        "Ülj le. Szeretném befejezni, mielőtt újabb beteg jön át a függönyön.",
        "A Tanács láthatóan úgy gondolja, hogy egy nyilvántartás és egy nyílt seb pontosan ugyanazokat a készségeket igényli. Még nem sikerült meggyőznöm őket az ellenkezőjéről.",
        "Az orvos üres mezőt keres a javítások és áthúzott jegyzetek között.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A vászon mögött a köhögés tompábbá válik, de sosem tűnik el. Egy kis lámpa világítja meg a padló felé veszélyesen megdőlő aktaköteget.",
        "Az orvos egyik kezével nyitva tartja az aktádat, miközben a másikkal eltesz egy még nedves műszert.",
        "Ülj le. Semmi kellemes nem vár itt, de semmi bonyolult sem.",
        "Te vagy a következő sor egy űrlapon, amelyet a Tanácsnál senki sem akart kitölteni. Ez nem jelenti azt, hogy én is egy űrlap soraként akarlak kezelni.",
        "A szén hegye kissé szétmorzsolódik ujjai nyomása alatt.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A vizsgálósarok annyira szűk, hogy meg kell kerülnöd a széket, hogy elérd a helyedet. Megkopott műszerek áznak egy padlón álló tálban.",
        "Az orvos az orra alatt olvassa a nevedet, ellenőriz egy megjegyzést, majd végül az üres székre mutat.",
        "Leteheted a holmidat, és leülhetsz.",
        "Valószínűleg már elég kérdésre válaszoltál. Nekem csak azok maradtak, amelyeket a Tanács makacsul nem hajlandó maga feltenni.",
        "Az orvos feléd fordítja a nyilvántartást anélkül, hogy hagyná elolvasni.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny mögötti helyiség kevésbé tűnik irodának, mint a közös kórteremből ellopott darabnak. Az íróasztalt, a gyógyszereket és a nyilvántartásokat minden rend nélkül szorították össze.",
        "Az orvos becsuk egy orvosi nyilvántartást, közelebb húzza az aktádat, és átnézi az első sorokat.",
        "Ülj le. Meglátjuk, mit tud még felajánlani neked a Bástya.",
        "Tele van a kórtermem betegekkel, ennek ellenére az újonnan érkezők adminisztrációja továbbra is az én feladatom. Ezért gyorsak leszünk, de pontosak.",
        "Új vonalat húz a neved alá.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A nedves hamu szaga követ a vászon mögé. Gyógykenőcsökkel és a műszerek meleg fémével keveredik.",
        "Az orvos láthatóan egy bizonyos adatot keres, majd feladja, és nyitva hagyja maga előtt az aktát.",
        "Ülj le. Nem fogom újra elismételtetni veled mindazt, amit már megkérdeztek.",
        "Személy szerint nincs semmi bajom veled. Egyszerűen elegem van abból, hogy adminisztratív döntések hullanak egy már vérrel és orvosi aktákkal borított asztalra.",
        "Az orvos elővesz egy füle mögé tűzött szénceruzát.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny egy túl alacsonyan lógó lámpa alatti szűk íróasztalt tár fel. Több űrlapot egy csorba csésze tart a helyén, hogy ne csússzanak a padlóra.",
        "Az orvos kétszer megkocogtatja a borítót, mielőtt egy behajtott sarkú oldalon kinyitná az aktádat.",
        "Ülj le. Tartsd közel a holmidat; így is kevés itt a hely.",
        "A Tanács szeret mindent továbbadni, amihez a következmények szemébe kell nézni. Ma ezek közé a következmények közé tartozik a szállásod is.",
        "A nyilvántartás megnyikordul, amikor az asztal közepére húzzák.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Régi foltokkal tarkított asztalt, két különböző magasságú széket és egy olyan szekrényt találsz, amelynek zárát drótdarab helyettesíti.",
        "Az orvos félretol egy hideg csészét, az asztal közepére húzza az aktádat, és a széle fölött figyel.",
        "Leülhetsz. Néhány válaszra van szükségem, nem vallomásra.",
        "Még mindig nem értem, miért nem maga a Tanács intézi a beléptetést. Talán attól tartanak, hogy a menekültek ragályosak.",
        "Az orvos fekete port ken a nyomtatvány szélére.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A vászon mögött deszkafal választja el alig az orvost a gyengélkedő többi részétől. A váróterem minden mozdulatára megremegnek az asztalon lévő akták.",
        "Az orvos befejezi saját kezének bekötözését, mielőtt felvenné az aktádat.",
        "Ülj erre a székre. Nyikorog, de még tart.",
        "Szívesebben fogadnálak rendes vizsgálatra. Sajnos előbb hivatalnokot kell játszanom.",
        "A széndarab két akta között gurul, míg egy ujj meg nem állítja.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A rögtönzött iroda annyira zsúfolt, hogy csupán keskeny út marad az asztal és a vizsgálóágy között. Egy kötszeres doboz szolgál papírnehezékként.",
        "Az orvos gyorsan átfutja a rólad feljegyzett néhány tényt, és fáradtan kifújja a levegőt.",
        "Ülj le. Remélem, legalább volt bennük annyi tisztesség, hogy visszaadják a holmidat.",
        "A Bástya hivatalnokai úgy döntöttek, hogy az orvoslás mostantól űrlapokat, szállást és az újonnan érkezők panaszait is magában foglalja. Megoldjuk.",
        "Az orvos egy kis üres üveggel tartja nyitva az oldalt.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függönyön átszűrődő fény piszkossárgára festi a helyiséget. Egy nyitott akta már vár egy kihegyezett szénpálca mellett.",
        "Az orvos végül felemeli kimerült tekintetét, majd éles mozdulattal a székre mutat.",
        "Ülj le. Megtesszük, amit tudunk a megmaradt lehetőségekkel.",
        "Ezt az asztalt betegek vizsgálatára kellene használni, nem annak számlálására, hány szoba maradt lakható. Ha már itt vagy, legalább találjunk tisztességes megoldást.",
        "Bekarikáz egy mezőt, majd azonnal áthúzza.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Belépsz a vászon mögé, és kis híján nekimész egy üvegekkel megrakott sámlinak. Az orvosnak nyilvánvalóan kevesebb helye van, mint felelőssége.",
        "Az orvos lapoz egyet, visszatér az előző oldalra, és máris úgy tűnik, bánja, hogy megkapta az aktádat.",
        "Ülj le. Figyelmeztetlek, előbb vagyok orvos, mint hivatalnok.",
        "Nem te vagy a probléma. A probléma az, hogy a Tanács láthatóan azt hiszi, az időm megsokszorozódik valahányszor bezárja az irodaajtóit.",
        "Az orvos a szén hegyét a neved mellé helyezi.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny száraz surrogással hull le mögötted. Az iroda viszonylagos csendje csak még nyilvánvalóbbá teszi a szomszédból hallatszó tompa nyögéseket.",
        "Az orvos leteszi a szenet, egy rongyba törli az ujjait, és sietség nélkül kinyitja az aktádat.",
        "Elhelyezkedhetsz ott. Megpróbálok nem újabb órát hozzáadni a várakozásodhoz.",
        "Azt kérdezem meg, ami szükséges, semmi többet. A végtelen kihallgatásokat a Tanács megtarthatja magának.",
        "A nyomtatványt az asztal széléhez húzza.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Egy keskeny asztal szinte az egész helyiséget elfoglalja. A maradékot fémszekrény, vizsgálóágy és zsinórral átkötött papírkötegek töltik ki.",
        "Az orvos ellenőrzi a lapodon lévő számot, majd az arcodat, mielőtt folytatná az olvasást.",
        "Ülj az üres székre. Ez nem tarthat sokáig.",
        "A jó hír, hogy az aktád szerint nincs sürgős baj. A rossz hír, hogy ettől azonnal köztisztviselővé változom.",
        "Az orvos addig lapozza az érkezési nyilvántartást, amíg meg nem találja az első szabad sort.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny mögött listák, anatómiai rajzok és adminisztratív jegyzetek borítják a falakat. Középen az orvos íróasztala eltűnik az akták alatt.",
        "Az orvos félretol egy műszertálcát, és az így felszabadult helyen kihajtja az aktádat.",
        "Ülj le. Maradt néhány megoldás, még ha egyik sem kényelmes.",
        "Szívesebben beszélnék az egészségedről. A Tanács azt szeretné, hogy a tartózkodásodról beszéljek. Ezúttal ő győzött.",
        "Az orvos keze mozdulatlanul marad a tartózkodásodra vonatkozó rész fölött.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ]
    ],
    "wary": [
      [
        "A függöny mögött szűkebb tér fogad, mint vártad: egy asztal, két össze nem illő szék, egy fémszekrény, amelynek ajtaja már nem záródik, és több akta egy megfakult műszerekkel teli tál mellett.",
        "Az orvos nem néz fel azonnal. Megfordítja aktád egyik oldalát, aztán még egyet, mielőtt felsóhajtana.",
        "Ülj le. Tartsd a holmidat a szék mellett.",
        "Évek óta itt élő embereket kezelek. A Tanács mégis arra kényszerít, hogy minden kapun átlépő idegent nyilvántartásba vegyek, és olyan helyet találjak neki, amely valójában nincs. Megértheted, miért nem mindig meleg a fogadtatás.",
        "Az orvos felvesz egy darab szenet, és ujjai között forgatja.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny lehull mögötted, és azonnal tompítja a váróterem zaját. A rögtönzött iroda alig több egy sebhelyes asztalnál, két egyenetlen ülőhelynél és egy behorpadt szekrénynél.",
        "Az orvos minden kíváncsiságtól mentes lassúsággal olvassa az aktádat, majd egy ujját a nevedre teszi.",
        "Ülj le. Ne érj semmihez az asztalon.",
        "Az időmet a betegekre kellene fordítanom. Most olyan emberek aktáira megy el, akikről szinte semmit sem tudunk, aztán ágyat kell találnom nekik. A Tanács nyilván kényelmesnek találja ezt.",
        "A szén hegye a nyomtatvány fölött marad.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függönyön túl füstölgő lámpa lóg egy zsúfolt íróasztal fölött. Üvegek, szövetcsíkok és űrlapok versengenek a kevés szabad helyért.",
        "Az orvos befejez egy megjegyzést, mielőtt rövid, nehezen értelmezhető pillantást vetne rád.",
        "Ülj le. Van néhány kérdésem, és világos válaszokat várok.",
        "A Tanács beenged, majd átadja nekem az aktádat, mintha néhány sor garantálná, hogy nem válsz problémává. Legalább a mezőket rendesen kitöltöm.",
        "Az orvos egy majdnem teljes oldalnál nyitja ki a nyilvántartást.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Az iroda csupán egy vastag vászonnal leválasztott fülke a gyengélkedő többi részétől. Egy zavaros vízzel teli tál áll a műszerpolc alatt.",
        "Az orvos összeveti az arcodat a borítón lévő névvel, mintha már most hazudhatna valamelyik.",
        "A szék. Meglátjuk, mennyi ideig tart fel ez a formaság.",
        "Elvárják, hogy kezeljem a lakókat, és közéjük telepítsem az újonnan érkezőket. Két felelősség, amely nem mindig illik olyan szépen egymáshoz, mint a Tanács állítja.",
        "Széntől megfeketedett ujja végigköveti a tartózkodás időtartamának fenntartott sort.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Keskeny helyiségbe lépsz, ahol fertőtlenítőszer keveredik a nyirkos papír szagával. Az asztal sokkal gyakrabban szolgálhat íróasztalként, mint vizsgálófelületként.",
        "Az orvos félretol egy köteg űrlapot, hogy néhány centiméter helyet szabadítson fel, majd kinyitja az aktádat.",
        "Ülj le. Az aktádban már így is elég a tisztázatlan rész.",
        "Odakint betegek várnak, előttem pedig egy idegen ül. A Tanács szerint nekem kell eldöntenem, melyik tény sürgősebb.",
        "Az orvos közelebb húzza a nyomtatványt, és újabb jegyzetre készül.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny összezárul mögötted. Magas ablak szürke fényt vet az akták alá temetett íróasztalra és a túl rövid vizsgálóágyra.",
        "Az orvos felnéz az aktádból, egy másodpercig tanulmányoz, majd megjegyzés nélkül visszatér az oldalhoz.",
        "Ülj le, és tartsd zárva a holmidat.",
        "Úgy kell elszállásolnom, hogy nem tudom, megbízható vagy-e, beteg vagy-e, lopsz-e, vagy csak nem volt szerencséd. Bocsáss meg, ha tartom a távolságot.",
        "A szén aprót koccan az asztal szélén.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Az orvos helyét mintha megmentett bútorok köré építették volna: billegő asztal, megrepedt szék és több nyitva hagyott fiókkal álló szekrény.",
        "Az orvos átlapozza az oldalakat, megáll egy sornál, és apró, ingerült csettintést hallat a nyelvével.",
        "Ülj le. Se időm, se kedvem nincs megismételni a kérdéseimet.",
        "Még nem tudom, mennyit érsz. Sajnos máris nyilvántartásba kell vennem, el kell szállásolnom, és abban bíznom, hogy a döntés nem tér vissza újabb problémaként a gyengélkedőre.",
        "Az orvos üres mezőt keres a javítások és áthúzott jegyzetek között.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A vászon mögött a köhögés tompábbá válik, de sosem tűnik el. Egy kis lámpa világítja meg a padló felé veszélyesen megdőlő aktaköteget.",
        "Az orvos egyik kezével nyitva tartja az aktádat, miközben a másikkal eltesz egy még nedves műszert.",
        "Ülj le. Ha valami nem stimmel a válaszaidban, inkább most lássam.",
        "Az a munkám, hogy helyrehozzam a rossz döntések következményeit. Mostanában néhányat még azelőtt alá is kell írnom, hogy meghoznák őket.",
        "A szén hegye kissé szétmorzsolódik ujjai nyomása alatt.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A vizsgálósarok annyira szűk, hogy meg kell kerülnöd a széket, hogy elérd a helyedet. Megkopott műszerek áznak egy padlón álló tálban.",
        "Egyetlen üdvözlő szó nélkül kinyitja az aktádat.",
        "A szék. A Kapunál átnézték a zsebeidet? Jó. Eggyel kevesebb kérdés.",
        "A Tanács óvatosan nyitja ki a kapukat, aztán azt kéri, hogy ezt az óvatosságot alakítsam űrlappá. Ne várj azonnali bizalmat.",
        "Az orvos feléd fordítja a nyilvántartást anélkül, hogy hagyná elolvasni.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny mögötti helyiség kevésbé tűnik irodának, mint a közös kórteremből ellopott darabnak. Az íróasztalt, a gyógyszereket és a nyilvántartásokat minden rend nélkül szorították össze.",
        "Visszafordul hozzád, ujjbegyével az asztal szélén dobol.",
        "Ülj le. Feljegyzem, amit mondasz; a többit mások ellenőrizhetik.",
        "Semmi riasztót nem találtam az aktádban. Megnyugtatót sem sokat. Ennek ellenére máris tetőt kell találnom neked.",
        "Új vonalat húz a neved alá.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A nedves hamu szaga követ a vászon mögé. Gyógykenőcsökkel és a műszerek meleg fémével keveredik.",
        "Az orvos láthatóan egy bizonyos adatot keres, majd feladja, és nyitva hagyja maga előtt az aktát.",
        "Ülj le. Feltételezem, valaki elmagyarázta, hogy a befogadás nem ugyanaz, mint a bizalom.",
        "Elvárják tőlem, hogy kezeljem az esetleges sebeidet, és kitaláljam, megbánja-e a Bástya, hogy beengedett. Egyik diagnózist sem lehet rendesen felállítani néhány perc alatt.",
        "Az orvos elővesz egy füle mögé tűzött szénceruzát.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny egy túl alacsonyan lógó lámpa alatti szűk íróasztalt tár fel. Több űrlapot egy csorba csésze tart a helyén, hogy ne csússzanak a padlóra.",
        "Az orvos kétszer megkocogtatja a borítót, mielőtt egy behajtott sarkú oldalon kinyitná az aktádat.",
        "Ülj le. És kerüljük az előre betanult válaszokat.",
        "A Tanácsnak sosem látszik szűkösnek a hely, amikor aláír egy befogadást. Később én magyarázom el, hogy a valódi falaknak vannak határai.",
        "A nyilvántartás megnyikordul, amikor az asztal közepére húzzák.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Régi foltokkal tarkított asztalt, két különböző magasságú széket és egy olyan szekrényt találsz, amelynek zárát drótdarab helyettesíti.",
        "Az orvos félretol egy hideg csészét, az asztal közepére húzza az aktádat, és a széle fölött figyel.",
        "Ülj le. A falakon való átjutás egy problémát old meg, nem minden kérdést.",
        "Szívesebben vizsgálnám meg az egészségedet. Ehelyett azt kell felmérnem, mibe kerül majd a jelenléted olyan embereknek, akik már most bizalmatlanok az idegenekkel.",
        "Az orvos fekete port ken a nyomtatvány szélére.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A vászon mögött deszkafal választja el alig az orvost a gyengélkedő többi részétől. A váróterem minden mozdulatára megremegnek az asztalon lévő akták.",
        "Az orvos befejezi saját kezének bekötözését, mielőtt felvenné az aktádat.",
        "Ülj le. Maradjunk a tényeknél.",
        "Minden újonnan érkező azt állítja, szinte semmit sem kér majd. Hetekkel később még mindig űrlapokat töltök ki miattuk. Bocsásd meg, hogy ezt az ígéretet nem kezelem bizonyosságként.",
        "A széndarab két akta között gurul, míg egy ujj meg nem állítja.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A rögtönzött iroda annyira zsúfolt, hogy csupán keskeny út marad az asztal és a vizsgálóágy között. Egy kötszeres doboz szolgál papírnehezékként.",
        "Az orvos gyorsan átfutja a rólad feljegyzett néhány tényt, és fáradtan kifújja a levegőt.",
        "Ülj le. Inkább most szeretném tudni, mire számítsunk.",
        "Lehet, hogy nem leszel probléma. A Tanács mégis azt kéri, hogy adminisztratív lehetőségként kezeljelek, mielőtt bárki megtudná a választ.",
        "Az orvos egy kis üres üveggel tartja nyitva az oldalt.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függönyön átszűrődő fény piszkossárgára festi a helyiséget. Egy nyitott akta már vár egy kihegyezett szénpálca mellett.",
        "Az orvos végül felemeli kimerült tekintetét, majd éles mozdulattal a székre mutat.",
        "Az üres szék. Tedd a holmidat oda, ahol látom.",
        "A Bástyának nincs elég ágya, gyógyszere vagy ideje. A Tanács úgy döntött, mindhármat nekem kell szétosztanom, olyanok között is, akiket először látok.",
        "Bekarikáz egy mezőt, majd azonnal áthúzza.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Belépsz a vászon mögé, és kis híján nekimész egy üvegekkel megrakott sámlinak. Az orvosnak nyilvánvalóan kevesebb helye van, mint felelőssége.",
        "Az orvos lapoz egyet, visszatér az előző oldalra, és máris úgy tűnik, bánja, hogy megkapta az aktádat.",
        "Ülj le. Ne téveszd össze a sietségemet a bizalommal.",
        "Ez az eljárás azért létezik, mert néhány újonnan érkező hazudott, lopott vagy eltűnt, miután szobát kapott. Nem azt mondom, hogy hasonlítasz rájuk; azt mondom, emlékeznem kell rájuk.",
        "Az orvos a szén hegyét a neved mellé helyezi.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny száraz surrogással hull le mögötted. Az iroda viszonylagos csendje csak még nyilvánvalóbbá teszi a szomszédból hallatszó tompa nyögéseket.",
        "Az orvos leteszi a szenet, egy rongyba törli az ujjait, és sietség nélkül kinyitja az aktádat.",
        "Ülj le. Az újonnan érkezők gyakran igen hízelgő változatot adnak elő a saját történetükből.",
        "Nyilvántartásba veszlek, mert ez a szabály. Ez az akta egyelőre semmi okot nem ad arra, hogy a szabály betartásánál többet tegyek.",
        "A nyomtatványt az asztal széléhez húzza.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Egy keskeny asztal szinte az egész helyiséget elfoglalja. A maradékot fémszekrény, vizsgálóágy és zsinórral átkötött papírkötegek töltik ki.",
        "Az orvos ellenőrzi a lapodon lévő számot, majd az arcodat, mielőtt folytatná az olvasást.",
        "Ülj le. Kevés kérdést teszek fel, de azok számítanak.",
        "A függöny túloldalán emberek várnak kezelésre. Te helyet vársz közöttük. A Tanács elvárja, hogy úgy tegyek, mintha ezek az igények nem ugyanazokért az erőforrásokért versengenének.",
        "Az orvos addig lapozza az érkezési nyilvántartást, amíg meg nem találja az első szabad sort.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny mögött listák, anatómiai rajzok és adminisztratív jegyzetek borítják a falakat. Középen az orvos íróasztala eltűnik az akták alatt.",
        "Az orvos félretol egy műszertálcát, és az így felszabadult helyen kihajtja az aktádat.",
        "A szék. Minél egyszerűbbek a válaszaid, annál hamarabb véget ér.",
        "Megtanultam, hogy az újonnan érkező kimerültségét nem szabad ártatlansággal összetéveszteni. Ez nem akadályoz meg abban, hogy elszállásoljunk; csak abban, hogy csukott szemmel tegyem.",
        "Az orvos keze mozdulatlanul marad a tartózkodásodra vonatkozó rész fölött.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ]
    ],
    "rejecting": [
      [
        "A függöny mögött szűkebb tér fogad, mint vártad: egy asztal, két össze nem illő szék, egy fémszekrény, amelynek ajtaja már nem záródik, és több akta egy megfakult műszerekkel teli tál mellett.",
        "Az orvos nem néz fel azonnal. Megfordítja aktád egyik oldalát, aztán még egyet, mielőtt felsóhajtana.",
        "Ülj le. És ne pazarolj többet az időmből.",
        "Sebeket kellene kezelnem, nem a hozzád hasonló szart nyilvántartásba venni, amely úgy érkezik a kapuinkhoz, mintha nem lenne elég saját problémánk. A Tanács kinyitja az ajtót, én pedig kereshetem, hová zsúfoljalak be.",
        "Az orvos felvesz egy darab szenet, és ujjai között forgatja.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny lehull mögötted, és azonnal tompítja a váróterem zaját. A rögtönzött iroda alig több egy sebhelyes asztalnál, két egyenetlen ülőhelynél és egy behorpadt szekrénynél.",
        "Az orvos minden kíváncsiságtól mentes lassúsággal olvassa az aktádat, majd egy ujját a nevedre teszi.",
        "A szék. Tedd a holmidat a földre, és tartsd láthatóan a kezed.",
        "A Tanács beengedett. Remek. Csak azt felejtette el, hogy a szobát is megépítse hozzá.",
        "A szén hegye a nyomtatvány fölött marad.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függönyön túl füstölgő lámpa lóg egy zsúfolt íróasztal fölött. Üvegek, szövetcsíkok és űrlapok versengenek a kevés szabad helyért.",
        "A tekintete megáll az újonnan érkezők karszalagján, és fel sem jut az arcodig.",
        "Ülj le. Gondolom, most már azt is elvárod, hogy az életed hátralévő részét is elrendezzük.",
        "A Tanács összeszedi a kinti világ hulladékát, aztán nekem küldi az űrlapokat, a panaszokat és az ágykeresést. Természetesen megtartja magának a nagylelkűség elégedettségét.",
        "Az orvos egy majdnem teljes oldalnál nyitja ki a nyilvántartást.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Az iroda csupán egy vastag vászonnal leválasztott fülke a gyengélkedő többi részétől. Egy zavaros vízzel teli tál áll a műszerpolc alatt.",
        "Az orvos összeveti az arcodat a borítón lévő névvel, mintha már most hazudhatna valamelyik.",
        "Ülj le, ha már a Tanács úgy döntött, hogy az időm hozzád tartozik.",
        "Az a munkám, hogy a Bástya számára hasznos életeket mentsek meg. Ma azt is el kell döntenem, megengedhetjük-e magunknak egy olyan ember elszállásolását, akinek hasznossága még teljesen elméleti.",
        "Egy rántással maga elé húzza a nyilvántartást.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Keskeny helyiségbe lépsz, ahol fertőtlenítőszer keveredik a nyirkos papír szagával. Az asztal sokkal gyakrabban szolgálhat íróasztalként, mint vizsgálófelületként.",
        "Az orvos félretol egy köteg űrlapot, hogy néhány centiméter helyet szabadítson fel, majd kinyitja az aktádat.",
        "A szék. Ha magánszférát akartál, hoztál volna magaddal egy ajtót.",
        "Valahányszor kinyílnak a kapuk, a Tanács gratulál magának az együttérzéséhez. Aztán rám hagyja az ágyak, adagok és kockázatok megszámolását. Ma te vagy a számítás.",
        "Az orvos közelebb húzza a nyomtatványt, és újabb jegyzetre készül.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny összezárul mögötted. Magas ablak szürke fényt vet az akták alá temetett íróasztalra és a túl rövid vizsgálóágyra.",
        "A szék megbillen, amint leülsz. Az orvos nézi, és nem szól semmit.",
        "A szék. Se az aktákhoz, se a műszerekhez ne nyúlj.",
        "Semmi okom azt hinni, hogy érkezésed bármit javítana itt. Mégis nyilvántartásba kell vennem, és találnom kell valahol helyet neked, mert akik ezt eldöntötték, máshol vannak.",
        "A szén aprót koccan az asztal szélén.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Az orvos helyét mintha megmentett bútorok köré építették volna: billegő asztal, megrepedt szék és több nyitva hagyott fiókkal álló szekrény.",
        "Az orvos átlapozza az oldalakat, megáll egy sornál, és apró, ingerült csettintést hallat a nyelvével.",
        "Ülj le. Szeretném befejezni, mielőtt egy valódi betegnek szüksége lesz rám.",
        "Lakók várnak kezelésre, miközben a te űrlapodat töltöm ki. Emlékezz erre, mielőtt úgy döntenél, hogy a Bástya még tartozik neked valamivel.",
        "Az orvos üres mezőt keres a javítások és áthúzott jegyzetek között.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A vászon mögött a köhögés tompábbá válik, de sosem tűnik el. Egy kis lámpa világítja meg a padló felé veszélyesen megdőlő aktaköteget.",
        "Az orvos egyik kezével nyitva tartja az aktádat, miközben a másikkal eltesz egy még nedves műszert.",
        "Ülj le. Már bejutottál; ne követelj mellé türelmet is.",
        "A Tanács láthatóan meg van győződve arról, hogy a falaink, a készleteink és a türelmem végtelenek. Jelenléted máris bizonyítja, hogy ezek közül legalább az egyik téves feltételezés.",
        "A szén hegye kissé szétmorzsolódik ujjai nyomása alatt.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A vizsgálósarok annyira szűk, hogy meg kell kerülnöd a széket, hogy elérd a helyedet. Megkopott műszerek áznak egy padlón álló tálban.",
        "Az orvos az orra alatt olvassa a nevedet, ellenőriz egy megjegyzést, majd végül az üres székre mutat.",
        "Ott a szék. Próbálj meg nem még koszosabbá tenni semmit.",
        "Azt az ágyat valaki mástól kell elvennem. Úgyhogy legalább azt a szöveget kíméld meg tőlem, milyen rendes szoba járna neked.",
        "Az orvos feléd fordítja a nyilvántartást anélkül, hogy hagyná elolvasni.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny mögötti helyiség kevésbé tűnik irodának, mint a közös kórteremből ellopott darabnak. Az íróasztalt, a gyógyszereket és a nyilvántartásokat minden rend nélkül szorították össze.",
        "Az orvos becsuk egy orvosi nyilvántartást, közelebb húzza az aktádat, és átnézi az első sorokat.",
        "Ülj le. Megállapítjuk, meddig szándékozol terhelni a készleteinket.",
        "A Tanács beengedett, anélkül hogy megkérdezett volna, van-e helyünk, fejadagunk vagy türelmünk. Én csak a hellyel tudok kezdeni valamit.",
        "Új vonalat húz a neved alá.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A nedves hamu szaga követ a vászon mögé. Gyógykenőcsökkel és a műszerek meleg fémével keveredik.",
        "Az orvos láthatóan egy bizonyos adatot keres, majd feladja, és nyitva hagyja maga előtt az aktát.",
        "Ülj le. Az aktád nem lenyűgöző, ezért kímélj meg a nagy történettől.",
        "A kapuk menekülteket, hazugokat, alkalmatlanokat és néha hasznos embereket engednek be. El kell szállásolnom téged, mielőtt tudnám, melyik kategóriába tartozol.",
        "Az orvos elővesz egy füle mögé tűzött szénceruzát.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny egy túl alacsonyan lógó lámpa alatti szűk íróasztalt tár fel. Több űrlapot egy csorba csésze tart a helyén, hogy ne csússzanak a padlóra.",
        "Az orvos kétszer megkocogtatja a borítót, mielőtt egy behajtott sarkú oldalon kinyitná az aktádat.",
        "Ülj le. Nem érdekel, hogy beszélgetéssé változtassuk ezt a formaságot.",
        "Fertőzést kezelhetnék. Ehelyett tetőt keresek valakinek, aki egy újabb aktán kívül semmit sem hozott ide.",
        "A nyilvántartás megnyikordul, amikor az asztal közepére húzzák.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Régi foltokkal tarkított asztalt, két különböző magasságú széket és egy olyan szekrényt találsz, amelynek zárát drótdarab helyettesíti.",
        "Az orvos félretol egy hideg csészét, az asztal közepére húzza az aktádat, és a széle fölött figyel.",
        "A szék. Minél gyorsabban válaszolsz, annál hamarabb visszatérhetek azokhoz, akiknek valóban szükségük van rám.",
        "A Tanács nem látja a sorokat, az üres raktárakat vagy a zsúfolt szobákat. Csak lehetőséget lát arra, hogy emberségesnek tűnjön mások erőforrásaiból.",
        "Az orvos fekete port ken a nyomtatvány szélére.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A vászon mögött deszkafal választja el alig az orvost a gyengélkedő többi részétől. A váróterem minden mozdulatára megremegnek az asztalon lévő akták.",
        "Az orvos befejezi saját kezének bekötözését, mielőtt felvenné az aktádat.",
        "Ülj le. Látom, a Tanács megint azt küldte hozzám, amit maga nem akart kezelni.",
        "A holmiddal és az igényeiddel lépted át a kaput. Nekem kell elmagyaráznom a lakóknak, miért várnak egy kicsit tovább a saját igényeik.",
        "A széndarab két akta között gurul, míg egy ujj meg nem állítja.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A rögtönzött iroda annyira zsúfolt, hogy csupán keskeny út marad az asztal és a vizsgálóágy között. Egy kötszeres doboz szolgál papírnehezékként.",
        "Az orvos gyorsan átfutja a rólad feljegyzett néhány tényt, és fáradtan kifújja a levegőt.",
        "Ülj le. Mindenből hiányunk van, kivéve, úgy látszik, az újonnan érkezőkből.",
        "Nincs végtelen helyünk, végtelen élelmünk, és végképp nincs végtelen bizalmunk. Mégis elvárják, hogy mindhármat átadjam neked, mintha kiérdemelted volna.",
        "Az orvos egy kis üres üveggel tartja nyitva az oldalt.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függönyön átszűrődő fény piszkossárgára festi a helyiséget. Egy nyitott akta már vár egy kihegyezett szénpálca mellett.",
        "Az orvos végül felemeli kimerült tekintetét, majd éles mozdulattal a székre mutat.",
        "Az üres szék. Ne vedd meghívásnak arra, hogy a szoba többi részében is elhelyezkedj.",
        "Sosem kértem, hogy a külvilág roncsainak hivatalnoka legyek. A Tanács mégis hozzám küldi őket, aztán csodálkozik, miért nincs időm a betegekre.",
        "Bekarikáz egy mezőt, majd azonnal áthúzza.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Belépsz a vászon mögé, és kis híján nekimész egy üvegekkel megrakott sámlinak. Az orvosnak nyilvánvalóan kevesebb helye van, mint felelőssége.",
        "Az orvos lapoz egyet, visszatér az előző oldalra, és máris úgy tűnik, bánja, hogy megkapta az aktádat.",
        "Ülj le. Kitöltöm ezt a nyilvántartást, bár kétlem, hogy javítana azon, ami éppen belépett a kapuinkon.",
        "Az aktád ugyanolyan, mint a többi: kevés bizonyíték, sok igény és remény arra, hogy valaki itt megfizeti a különbséget. Általában nekem kell elkezdenem.",
        "Az orvos a szén hegyét a neved mellé helyezi.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny száraz surrogással hull le mögötted. Az iroda viszonylagos csendje csak még nyilvánvalóbbá teszi a szomszédból hallatszó tompa nyögéseket.",
        "Az orvos leteszi a szenet, egy rongyba törli az ujjait, és sietség nélkül kinyitja az aktádat.",
        "Ülj le. Te vagy a következő probléma a listámon, nem az egyetlen.",
        "A Bástya már saját problémái alatt is roskadozik. Attól, hogy hozzáadjuk a tieidet, és vendégszeretetnek nevezzük, nem lesznek könnyebbek.",
        "A nyomtatványt az asztal széléhez húzza.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "Egy keskeny asztal szinte az egész helyiséget elfoglalja. A maradékot fémszekrény, vizsgálóágy és zsinórral átkötött papírkötegek töltik ki.",
        "Az orvos ellenőrzi a lapodon lévő számot, majd az arcodat, mielőtt folytatná az olvasást.",
        "Ülj le. A Tanács átengedett; azt nem magyarázta el, miért.",
        "Ágyat kell találnom neked, miközben az itt születettek már hárman alszanak egy szobában. Ne várd, hogy megtapsoljam a döntést.",
        "Az orvos addig lapozza az érkezési nyilvántartást, amíg meg nem találja az első szabad sort.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ],
      [
        "A függöny mögött listák, anatómiai rajzok és adminisztratív jegyzetek borítják a falakat. Középen az orvos íróasztala eltűnik az akták alatt.",
        "Az orvos félretol egy műszertálcát, és az így felszabadult helyen kihajtja az aktádat.",
        "A szék. Rövid válaszokat akarok, panaszokat nem.",
        "A Tanács úgy engedett be, hogy nem kérdezte meg, van-e helyünk, időnk vagy okunk rá. A következményeket szokás szerint nekem kell kezelnem.",
        "Az orvos keze mozdulatlanul marad a tartózkodásodra vonatkozó rész fölött.",
        "Mennyi ideig szándékozol a Bástyában maradni?"
      ]
    ]
  },
});
