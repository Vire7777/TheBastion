"use strict";
/* v0.2.076 — club improvements and procurement / hu. */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};
Object.assign(setup.translations.hu, {
    "underworld076.projectsTitle": "Építési tervek",
    "underworld076.suppliesTitle": "Beszerzés a hálózattal",
    "underworld076.title": "A játékklub fejlesztései — anyagok és építkezés",
    "underworld076.metrics": "Presztízs {prestige}/20 · csalás elleni védelem {fraud} · hátsó szobák {backroom}/2 · őrségi figyelem {heat}/100 · vendégek {visits} · fenntartás {upkeep} · közös kassza {cash} zseton.",
    "underworld076.logistics": "A klub raktára: {stock}. Nálad lévő anyagok: {carried}/8. Függő szállítások: {pending}.",
    "underworld076.empty": "üres",
    "underworld076.deliver": "A hozott anyagok leadása a klub raktárába",
    "underworld076.level": "({level}/{max}. szint)",
    "underworld076.effect.finish": "Kifinomultabb játékasztalok: több gazdag vendéget vonzanak és magasabb téteket tesznek lehetővé, de az ilyen fényűzés a kíváncsi tekinteteket is idecsalogatja.",
    "underworld076.effect.lighting": "Meleg fények és bontásból megmentett tükrök: további vendégeket csalogatnak a terembe, viszont a nagyobb tömeg miatt az őrök is alaposabban figyelik a helyet.",
    "underworld076.effect.backroom": "Elkülönített hátsó szobák: a hétköznapi őrségi ellenőrzések ritkábbak lehetnek, de egy rejtekhely felfedezése súlyos és nyilvános botrányt okozhat.",
    "underworld076.effect.service": "Jobb kiszolgálás: visszatérő vendégek és több fogadás, magasabb fenntartás.",
    "underworld076.effect.audit": "Képzett pénztárosok és ellenőrzött számviteli könyvek: ritkább csalások és sikkasztások, cserébe folyamatos működési és személyzeti költségekkel.",
    "underworld076.upgrade.finish": "Asztalok felújítása ({price} zseton; {materials})",
    "underworld076.upgrade.lighting": "Világítás fejlesztése ({price} zseton; {materials})",
    "underworld076.upgrade.backroom": "Hátsó szoba kialakítása ({price} zseton; {materials})",
    "underworld076.upgrade.service": "Kiszolgálás javítása ({price} zseton; {materials})",
    "underworld076.upgrade.audit": "Elszámolás fejlesztése ({price} zseton; {materials})",
    "underworld076.supplyLead": "Küldj ki egy hálózati futárt, hogy valódi üzletben vásároljon egyetlen egységnyi alapanyagot. Ez drágább lesz, két napot kell várni rá, és a szállítmányt útközben el is foghatják:",
    "underworld076.delegate": "{material} megrendelése a hálózaton keresztül ({price} zseton a futár díjával együtt; kiszállítás {days} nap múlva)",
    "underworld076.shopHint": "Ha kevesebbet akarsz fizetni, menj el a Központi piacra (deszka, szövet) vagy a Műhelyekbe (fém, drót). Ott vedd meg a klub kellékeit, aztán hozd vissza ide, és rakd ki őket.",
    "underworld076.shopTitle": "Anyagok vásárlása a klubnak",
    "underworld076.shopLead": "Ez a vásárlás a klubé, nem az otthonodé. Teher: {carry}/{max}; az anyagokat vissza kell hoznod.",
    "underworld076.buy": "{material} szállítása a klubba ({price} zseton)",
    "underworld076.event.Purchased": "Vettél egy anyagot a kereskedőtől. A rakományodban marad, amíg vissza nem érsz a klubba.",
    "underworld076.event.Ordered": "A futár megkapta a pénzét, és leadta a rendelést egy kereskedőnél.",
    "underworld076.event.Delivered": "Az anyag megérkezett a klub raktárába.",
    "underworld076.event.Construction": "Az építés elkészült; az anyagok elfogytak.",
    "underworld076.event.Improvement": "A fejlesztés elkészült, az anyagokat felhasználták.",
    "underworld076.event.ShipmentLost": "A szállítmány nem érkezik meg. A klubban valaki állítja, hogy kifizették a futárt; más esküszik, hogy látta elindulni. – És ettől nekünk jobb? – kérdezi a raktáros. A hálózat elvesztette a pénzt és az anyagot.",
    "underworld076.event.BackroomExposed": "Az őrök megtalálták a rejtett szobát. Egy dolgozó elmondja, hogy zsetonokat vittek el. „És a könyvek?” – kérdezi a könyvelő. „Azokat is nézték. Jó sokáig.” A kasszából pénz hiányzik, és a Tanács ezután jobban figyel a klubra."
});
