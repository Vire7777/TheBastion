"use strict";

/* Hungarian texts for 44-underworld-copy.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};
Object.assign(setup.translations.hu,{
  "underworld.mission.levy": "Pénzt kizsarolni egy lakostól",
  "underworld.mission.protection": "„Védelmi pénzt” behajtani egy kereskedőtől",
  "underworld.mission.escortLevy": "A hálózat részét beszedni egy felnőtt szexmunkástól",
  "underworld.mission.hit": "Megbízást vállalni egy kijelölt felnőtt ellen",
  "underworld070.meeting.more": "A hálózat újabb ügyeket kínál. A célpont és az összeg a vállaláskor rögzül. El is utasíthatod.",
  "underworld070.mission.details": "A főnök {amount} zsetont akar {name} személytől. – Azt mondták, van miből fizetniük. – Ki mondta? – kérdezi valaki az ajtónál. A főnök becsukja a füzetet. Nem tudod, valójában mi maradt annak a háztartásnak. Még visszautasíthatod.",
  "underworld070.mission.hitDetails": "A főnök felírja {name} nevét egy lapra. „Ő az.” Az ajtó mellett valaki megkérdezi, miért. „Tudod, mibe kerül itt a kérdezősködés?” – feleli a főnök, de előtted hagyja a papírt. Még visszautasíthatod a megbízást, vagy megkímélheted a célpontot.",
  "underworld070.choice.cover": "Saját pénzből kifizetni helyette",
  "underworld070.choice.press": "Megfenyegetni és elvenni a pénzét",
  "underworld070.choice.postpone": "Haladékot adni a főnök értesítése nélkül",
  "underworld070.choice.report": "Jelenteni, hogy nem tud fizetni",
  "underworld070.choice.kill": "Végrehajtani a megbízást a célpont ellen",
  "underworld070.choice.spare": "Megkímélni és figyelmeztetni a célpontot",
  "underworld070.unavailable": "Ez az ügy már nem aktív, vagy nem ez a célpont.",
  "underworld070.cannotCover": "Nincs meg a {amount} zsetonod, hogy helyette fizess.",
  "underworld070.postponed": "{name} úgy néz rád, mintha csapdát állítanál. – Mennyi időt? Nem tudsz dátumot mondani. Haladékot adsz a főnök tudta nélkül; a tartozás továbbra is fennáll.",
  "underworld070.coveredPromise": "Azt mondod {name} számára, hogy saját pénzből kifizeted a {amount} zsetont. „Én ezt nem kértem” — feleli. „Ha megteszed, mit fognak rólam gondolni?” Elmagyarázod, hogy csak helyette fizetsz. „Ma ezt mondod.” Nem köszöni meg. Még nem adtál át pénzt: a főnöknél tett jelentéskor a saját készletedből vonják le.",
  "underworld070.reported": "Elmondod {name} számára, hogy jelenteni fogod: nem tud fizetni. „És azt is elmondod neki, hogy ajtót nyitottam neked?” Nem ígérsz többet a jelentésnél. „Másvalakit küld majd, igaz?” — kérdezi. Nem tudod. Pénz nélkül távozol; a főnök megtudja, hogy az összeg nem érkezett meg.",
  "underworld070.resisted": "{name} nem hátrál. „Visszajöhetsz a barátaiddal. Akkor sem lesz több zseton.” Egy szomszéd az ajtóból kiált: „Az utca végéig hallatszotok!” Újabb spaletták nyílnak ki. A hálózat ma nem hajt be semmit.",
  "underworld070.pressed": "{name} egy dobozból elővesz {amount} zsetont a követelt {demand} helyett. A szomszéd szobából megszólal valaki: – Azokat ne. A doboz becsukódik. Elviszed a pénzt; a főnök várja a részét.",
  "underworld070.empty": "{name} kiborít egy dobozt az asztalra. Két gomb, egy darab madzag, egyetlen zseton sem. – Az ágy alá is benézel? Pénz nélkül távozol. Mögötted egy ideig nyitva marad az ajtó.",
  "underworld070.spared": "Figyelmezteted {name} személyt a megbízásra, és nem hajtod végre. „Mit ártottam én neked?” – kérdezi. Nincs olyan válaszod, amely elfogadhatóvá tenné a parancsot. Életben marad, a főnök pedig magyarázatot vár majd.",
  "underworld070.hitFailed": "{name} az utolsó pillanatban elmenekül. „Láttalak!” – kiáltja egy távolodó hang. A megbízás teljesítetlen marad, az arcodat pedig most már a támadás hírével együtt emlegethetik.",
  "underworld070.hitDone": "{name} a földön fekszik. Vársz még egy lélegzetre, egy mozdulatra, bármire. Semmi. Nem messze becsapódik egy ajtó; valaki úgy folytatja a napját, hogy nem tudja, mi történt itt. A megbízást teljesítetted.",
  "underworld070.reportNoPay": "Jelented a főnöknek, hogy nem volt fizetés. „Mit mondott az illető?” Visszamondod a szavait. „Nem azt kérdezem, udvarias volt-e. Azt kérdezem, mit hoztál.” „Semmit.” Beír egy nullát, aztán leteszi a tollat. „Most nekem kell megmagyaráznom ezt a nullát.” Szerinte nem végezted el a munkát; csökken a bizalma.",
  "underworld070.hitPaid": "A főnök {reward} zsetont rak sorba eléd. Számolni kezded, nem állít meg. „Ennyiben egyeztünk meg.” Becsukja a könyvet a megbízás oldalánál. Vársz még egy kérdést, talán magyarázatot. „Mehetsz” — mondja. Elteszed a pénzt. A megbízásért fizettek, a beszélgetés itt véget ér."
});

Object.assign(setup.translations.hu,{"underworld070.meeting.report": "Jelenteni a főnöknek", "underworld070.meeting.reportReady": "Az ügy lezárult: {mission}. Már csak el kell mondanod a főnöknek. Az ő válasza attól függ, mit tettél, nem attól, mit mondasz."});

Object.assign(setup.translations.hu,{"underworld070.choice.family": "Beszélni a háztartás gondjairól", "underworld070.family.household.0": "„Már az étkezéseket számoljuk. Nem tartozik senkire, de nem tudom, hogyan érünk a hét végére.”", "underworld070.family.household.1": "„Hogy mi történt, nem kérdeztem. Csak azt látom, hogy ürül a polc.”", "underworld070.family.victim.0": "„Hiányzik a pénz. Nem akarok mindenki előtt beszélni róla.”", "underworld070.family.victim.1": "„Eltűntek a zsetonok. Éjjel háromszor ellenőriztem az ajtót.”", "underworld070.family.missing.0": "„Valaki nem tért haza. Senki sem mondja meg, miért. A tűznél még őrzöm a helyét.”", "underworld070.family.missing.1": "„Amióta hiányzik valaki, minden félresiklik. Hogy mi történt, azt inkább el sem képzelem.”"});
