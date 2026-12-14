"use strict";

/* Hungarian texts for 63-art-copy.js (loaded with the hu language pack). */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};

(() => {
    const messages = {
      hu: {
        "missing":"eltűnt műtárgy", "quality.1":"durva", "quality.2":"törékeny", "quality.3":"gondosan készült", "quality.4":"különleges", "quality.5":"figyelemre méltó",
        "recipe.hangingIron":"Vas- és drótmobil", "recipe.patchworkMemory":"Textil- és üvegmozaik", "recipe.gearBird":"Fogaskerékmadár", "recipe.tinGarden":"Bádogkert", "recipe.deadRadio":"Néma hullámok szobra", "recipe.forgottenVoice":"Egy halott telefon hangja",
        "status.home":"a készletedben", "status.reserve":"a közös készletben", "status.stall":"a saját standon", "status.reseller":"a viszonteladónál", "status.sold":"eladva",
        "overview":"Művészi hírnév: {reputation} · Eladott művek: {sales} · Megmaradt alkotások: {works} · Zsetonok: {tokens}",
        "workshop.publicBench":"Miut\u00e1n megtal\u00e1ltad, a k\u00f6z\u00f6s m\u0171hely \u00e9jjel-nappal nyitva \u00e1ll, lak\u00e1s n\u00e9lk\u00fcl is. A saj\u00e1t anyagaidat \u00e9s szersz\u00e1maidat hozd; az otthon t\u00e1rolt t\u00e1rgyakat itt nem haszn\u00e1lhatod.", "workshop.title":"Újrahasznosító műhely", "workshop.intro":"Az asztalon a hulladékból több lehet puszta hulladéknál. Idő és olyan alkatrészek kellenek hozzá, amelyek javításra is alkalmasak lennének.",
        "workshop.open":"Alkotások készítése", "workshop.sharedCount":"{count} darab a közös készletben", "workshop.stockLegend":"Közös anyagok: fehér = 0 · piros = 1–2 · sárga = 3–4 · zöld = legalább 5.", "workshop.toolsText":"Nincsenek megfelelő szerszámaid és rögzítőanyagaid. Egy kis készlet 6 zseton.",
        "workshop.buyTools":"Műhely előkészítése — 6 zseton", "workshop.recipes":"Lehetséges alkotások", "workshop.recipeDetails":"Anyagok: {parts} · Rögzítés: {fee} zseton · Munka: kb. {hours} óra",
        "workshop.make":"Alkotás összeállítása", "workshop.holdings":"Alkotásaim", "workshop.empty":"Még nincs mit bemutatnod.",
        "workshop.workStatus":"{status} · Becsült érték: {price} zseton",
        "junk.title":"Turkálás a hulladékban", "junk.description":"A lomkamrában néha hasznosítható darabok maradnak. Minden keresés időbe telik, és nincs garantált találat.",
        "junk.search":"Használható darabok keresése (15 perc)",
        "junk.found":"A hulladék alatt ezt találod: {item}.", "junk.nothing":"Csak por és szilánkok. Most nincs mit elvinned.",
        "junk.continue":"Vissza a raktárba", "yard.title":"Expedíciós maradékok", "yard.intro":"Az expedíciók eladnak néhány munkára alkalmatlan darabot. Neked még hasznos lehet. A készlet hetente változik.",
        "yard.offer":"{price} zseton · {remaining} elérhető", "yard.buy":"Darab megvétele", "yard.soldOut":"Erre a hétre elfogytak a darabok.",
        "yard.open":"Expedíciós maradékok átnézése", "dealer.title":"Különös tárgyak kereskedője",
        "dealer.absent":"A pult üres, az árura egy rongyot dobtak. A kereskedő később visszajön.",
        "dealer.intro":"{person} a hátsó, zsúfolt pultnál áll, és ráérősen forgatja az ujjai között az alkotásaidat. „Most rögtön megvehetem őket, kevésért. Vagy itt tartom, amíg valaki meg nem áll előttük. Az eltarthat egy ideig.”",
        "dealer.waiting":"{count} alkotás vár vevőre. Később újra érdeklődhetsz.",
        "dealer.check":"Megkérdezni, elkelt-e egy alkotás", "dealer.noWorks":"Nincs kész alkotásod, amelyet itt hagyhatnál.",
        "dealer.prices":"Azonnali vétel: {buyout} zseton · Lehetséges eladási ár: {possible} zseton",
        "dealer.sellFixed":"Eladás rögzített áron", "dealer.consign":"Bizományba adás, fizetés csak eladás után",
        "dealer.report.buyout":"„Ennyit tudok adni ezért: {item}. Nem sok, tudom. De ha senkinek sem kell, nekem marad a nyakamon.”",
        "dealer.report.consigned":"„Kiteszem ezt: {item}. Jöjj vissza néhány nap múlva. Ha elkel, levonom a jutalékomat.”",
        "dealer.report.wait":"„Még nem. Az emberek már lelassítanak előtte, az is valami. Adj nekik időt.”",
        "dealer.report.sold":"„Elkelt ez: {item}. Sokáig habozott a vevő, mielőtt fizetett.”",
        "dealer.report.unsold":"„Nem kellett senkinek ez: {item}. Megnézték, aztán továbbmentek. A bizományos darabot visszaveheted.”",
        "dealer.open":"Beszélgetés a viszonteladóval", "market.title":"Művek és vevők",
        "market.description":"Eleinte olcsón veszi át a darabokat a kereskedő. Később bizományba adhatod, vagy a saját standodon árulhatod őket.",
        "market.stock":"Standra helyezés: {item}", "voice.ask":"Megkérdezni a véleményét a munkáimról",
        "voice.soldDealer":"„Elkelt a darabod: {item}. Valaki háromszor is visszajött megnézni, mielőtt hazavitte.”",
        "voice.soldBuyer":"„Te készítetted ezt: {item}? Valamire emlékeztetett, amit elvesztettem. Nem hagyhattam ott.”",
        "voice.unsold":"„Ez a darab, {item}, napokig itt állt. Megnézik, aztán továbbmennek. Próbálj valami mást, de ne túl távol ettől.”",
        "voice.none":"„Majd kiderül, mit mondanak az emberek, ha látták a munkáidat.”"
      }
    };
    // v0.3.93 ash statuettes.
    setup.translations.hu = setup.translations.hu || {};
    for (const [key, value] of Object.entries({"ash.title":"Hamuszobrocskák","ash.details":"Vízzel kötött tűzhelyhamu, kézzel formázva. Nem kell hozzá szerszám vagy alapanyag, darabja két óra. Nálad: {carried}/{limit}. Az újraeladó darabonként nagyjából {price} zsetont ad.","ash.make":"Hamuszobrocska formázása (2 óra)","ash.full":"Több szobrocskát nem tudsz vinni, vagy nincs hol dolgoznod.","ash.dealer":"Szobrocskák a zsákodban: {carried}. Darabja {price} zseton; az újraeladó ma még {left} darabot vesz át.","ash.sell":"A hamuszobrocskák eladása","ash.dealerNo":"Az újraeladó ma már nem vesz többet, vagy nincs nála elég pénz.","ash.sold":"Az újraeladó a fény felé fordít egy szobrocskát, vállat von és fizet. {count} darab {amount} zsetonért kelt el."})) setup.translations.hu["art393." + key] = value;
    for (const [key, value] of Object.entries({"craft.exceptional":"Minden a helyére kerül. {work} jobb lett, mint remélted.","craft.success":"Elkészül {work}, ahogy elképzelted.","craft.partial":"Épphogy megáll. {work} elmarad attól, amit szerettél volna.","craft.failure":"Cserben hagy a kezed. {work} elrontott darab, keveset ér majd.","craft.disaster":"{recipe} szétesik a kezed között. Az alkatrészek és a díj elvesztek.","flawed":"elrontott"})) setup.translations.hu["art393." + key] = value;
    for (const [lang, lines] of Object.entries(messages)) {
        setup.translations[lang] = setup.translations[lang] || {};
        for (const [key, value] of Object.entries(lines)) setup.translations[lang][`art107.${key}`] = value;
    }
})();
