"use strict";
/* v071: localized persistent underworld dilemmas. */
setup.translations = setup.translations || {};
setup.translations.hu = setup.translations.hu || {};
Object.assign(setup.translations.hu, {
  "underworld071.member.mark": "A h\u00e1l\u00f3zat ismert tagja",
  "underworld071.contact.askBar": "K\u00e9rd meg {name} szem\u00e9lyt, hogy mutasson be a f\u0151n\u00f6knek",
  "underworld071.contact.ask": "Bemutatkoz\u00e1st k\u00e9rni a f\u0151n\u00f6kn\u00e9l",
  "underworld071.contact.notHere": "A b\u00e1rban kell besz\u00e9lned egy val\u00f3di h\u00e1l\u00f3zati taggal.",
  "underworld071.contact.refused": "{name} már a kérdés vége előtt félbeszakít. „Te egy nevet kérsz. Nekem holnap is itt kell élnem.” Közelebb húzza a poharát, és a terem felé fordul. Nem kapsz bemutatást.",
  "underworld071.contact.revealed": "{name} egy darabig méreget. „Holnap kérd {boss} nevét.” Kicsit közelebb hajol. „Ha megkérdezik, kitől tudod, mondd, hogy a pultnál hallottad. Van így is elég bajom.”",
  "underworld071.contact.already": "M\u00e1r bemutattak a f\u0151n\u00f6knek.",
  "underworld071.contact.success": "{name} hajland\u00f3 bemutatni {boss} szem\u00e9lynek. Csak holnap.",
  "underworld071.contact.tryAgain": "{name} most nem seg\u00edt. Tal\u00e1n egy m\u00e1sik este.",
  "underworld071.gossip.ask": "Pletyk\u00e1k hallgat\u00e1sa a f\u0151n\u00f6k bizalmasair\u00f3l (30 perc)",
  "underworld071.gossip.found": "Két vendég a keresztapa egyik közeli ismerőséről beszél. „{name}” – suttogja az egyik. „Azt mondják, rá különösen vigyáz.” „Vagy csak azt akarja, hogy ezt higgyük” – feleli a másik. Amint feléjük fordulsz, az italukról kezdenek beszélni. A nevet hallottad; a többi csak pletyka.",
  "underworld071.gossip.missed": "„A keresztapa védence, szerinted ő...” Egy pohár csattan az asztalon. „Mondom, semmi közünk hozzá.” A beszélgetés túl gyorsan és túl hangosan visszatér a kockákhoz. Egyetlen nevet sem tudsz meg.",
  "underworld071.choice.inquire": "R\u00e1besz\u00e9l\u00e9ssel kider\u00edteni, van-e p\u00e9nze",
  "underworld071.choice.gentle": "Er\u0151szak n\u00e9lk\u00fcl k\u00e9rni a p\u00e9nzt",
  "underworld071.choice.goods": "\u00c9lelmet vagy vizet elvenni saj\u00e1t magadnak",
  "underworld071.choice.labor": "Fizetetlen takarítást követelni a bár hátsó helyiségében",
  "underworld071.choice.strike": "\u00dct\u00e9ssel k\u00e9nyszer\u00edteni a fizet\u00e9st",
  "underworld071.inquiry.unclear": "Harmadszor teszed fel a kérdést, más szavakkal. „De mit mondjak még?” — feleli az illető. „Hogy tudok fizetni? Mondtam, hogy nem.” „Azt kérdezem, mindent elmondtál-e.” „Én meg azt, hogy bizonyítsam be?” A visszautasítással és a gyanúddal távozol. Továbbra sem tudod, rejteget-e pénzt.",
  "underworld071.inquiry.hiding": "Az illető túl gyorsan válaszol. – Nem, tényleg nincs semmi. Aztán a padló egyik deszkájára pillant. Ami ott rejtőzik, talán elég volna a tartozásra. Azt nem tudod, mi hiányozna utána a háztartásból.",
  "underworld071.inquiry.canPay": "Az illető végül elismeri, hogy elő tudja teremteni a pénzt. – Igen, össze tudom szedni. De utána mi lesz? A kérdés ott marad köztetek. A hálózatnak fizetni lehet úgy is, hogy másra már nem marad.",
  "underworld071.inquiry.short": "A másik kiüríti a zsebeit, majd kinyit egy üres dobozt. „A gombokat is megszámolod?” – kérdezi. Majdnem megteszed. A maradék mindenestül sem elég a követelt összegre.",
  "underworld071.gentle.refused": "Felemeletlen hangon kéred az összeget. „Köszönöm, hogy nem ordítasz” — mondja az illető. „Ez már valami.” Megvárja, amíg befejezed, aztán megrázza a fejét. „De ettől még ugyanannyit kérsz. Ezt az összeget nem adhatom oda csak úgy.” A nyugodt hang ellenére nem kapsz pénzt.",
  "underworld071.gentle.paid": "{name} {amount} zsetont tesz az asztal szélére. „Mondd meg a főnöködnek, hogy balhé nélkül odaadtam.” „Balhé nélkül, hallod? De ne vedd úgy, hogy visszavárlak.” Erőszak nélkül viszed el a pénzt.",
  "underworld071.goods.empty": "Nincs elvehet\u0151 \u00e9lelem vagy v\u00edz.",
  "underworld071.goods.food": "Leveszel egy élelmiszeradagot a polcról. „Azt félretettem” – mondja az illető, de nem próbálja visszavenni. Magadnak viszed el az ételt. A főnök továbbra is a zsetonokban fizetendő tartozást várja.",
  "underworld071.goods.water": "Kimérsz egy adag vizet a háztartás tartalékából. „Legalább ne öntsd ki” – szól utánad az illető. Olyan hétköznapi kérés, hogy egészen az ajtóig veled marad. A vizet megtartod; a főnök továbbra sem kapta meg a zsetonjait.",
  "underworld071.labor.already": "Az illet\u0151 m\u00e1r tartozik k\u00e9nyszermunk\u00e1val.",
  "underworld071.labor.forced": "Megparancsolod neki, hogy fizetség nélkül takarítsa ki a bár hátsó helyiségét. „És mennyit írunk le az adósságból?” — kérdezi. Elmondod, hogy a teljes összeg megmarad. „Ó. Akkor ez nem törlesztés.” Még tiltakozna, de a kezedre pillant és elhallgat. „Jó. Eljövök.” A kényszermunka most már terheli, a főnök pedig továbbra is várja a zsetonokat.",
  "underworld071.strike.resisted": "Te ütsz először, de az illető kiszabadul és kiabálni kezd. „Hé!” – szól valaki egy spaletta mögül. „Nem volt még elég?” Több ablak is kinyílik. Zsetonok nélkül távozol.",
  "underworld071.strike.other": "Az ütések után az illető {amount} zsetont nyújt feléd. – Nincs több – mondja remegő hangon. Elveszed a pénzt. Senki sem kérdezi, visszajössz-e.",
  "underworld071.strike.beloved": "{name} összeesik az ütéseidtől. Valaki elindul felé, de egy másik visszatartja. „Várj. Tudod, ki fontos a keresztapának.” Sötétedésig eljut hozzá a hír. Kizárnak a hálózatból; az emberei a nyomodba erednek.",
  "underworld071.boss.grateful": "A főnök a hozzá közel álló személy nevénél újra elolvassa a jelentést. „Semmit sem vettél el?” Megerősíted. „És rábeszélni sem próbáltad?” Elmagyarázod, mi történt. Egyszer bólint. „Rendben. Jól tetted. Jobb lett volna, ha ezt a nevet soha nem látom egy beszedési megbízáson.” Becsukja a könyvet, megköszöni, és nem mond többet.",
  "underworld071.bar.banned": "Az ajtónálló már messziről felismer. „Ne is kezdd” – suttogja. „Hallottam, mi történt.” Rád csukja az ajtót; bentről még beszűrődnek a hangok. Sem a bár, sem a hálózat nem fogad vissza.",
  "underworld071.revenge.street": "A f\u0151n\u00f6k emberei v\u00e1rnak: szemben\u00e9zni vel\u00fck",
  "underworld071.revenge.title": "A f\u0151n\u00f6k emberei",
  "underworld071.revenge.intro": "Három férfi vár a falnál. A legfiatalabb rád néz, majd elfordítja a tekintetét. – Tedd, amit mondtak – morogja az idősebb. – Nem akarom ezt elhúzni. Elállják az utad. A keresztapa nem bocsátott meg.",
  "underworld071.revenge.pay": "Fizetni nekik egy kis halad\u00e9k\u00e9rt",
  "underworld071.revenge.flee": "Megpr\u00f3b\u00e1lni elmenek\u00fclni",
  "underworld071.revenge.fight": "Visszaverni \u0151ket",
  "underworld071.revenge.endure": "Elt\u0171rni a b\u00fcntet\u00e9st",
  "underworld071.revenge.paid": "{money} zsetont adsz a keresztapa embereinek. A legfiatalabb megszámolja. „Elég lesz? Mehetünk?” Az idősebb markába fogja a pénzt. „Ma estére.” Továbbengednek, de az üldözés nem ért véget.",
  "underworld071.revenge.maimed": "Amikor elesel, az egyik férfi újra felemeli a karját. „Elég” — mondja a legfiatalabb. „Látod, hogy vége.” „Nem te döntöd el, mikor van vége.” Mégsem jön újabb ütés. Távoznak, és már másról vitatkoznak. Életben maradsz, de a sérülés maradandó következményekkel jár. A büntetés nem oltja ki a keresztapa haragját.",
  "underworld071.revenge.escaped": "Sikerül elmenekülnöd. Mögötted az egyik férfi azt kiáltja, menjenek a másik átjárón. Egy másik azt feleli, elvesztett szem elől. Most egy időre leráztad őket, de a keresztapa nem állította le a hajszát.",
  "underworld071.pardon.ask": "Bocs\u00e1natot k\u00e9rni \u00e9s j\u00f3v\u00e1t\u00e9telt felaj\u00e1nlani",
  "underworld071.pardon.tooSoon": "Hagyja, hogy beszélj, aztán a vállad fölött néz el. „Azért kérsz bocsánatot, mert most rosszak az éjszakáid. Az enyéim már előtte is azok voltak.” Elmegy. Egyelőre hallani sem akar a megbocsátásról.",
  "underworld071.pardon.needMoney": "Nem tudsz {money} zsetont visszaadni neki.",
  "underworld071.pardon.refused": "– Azt akarod, hogy azt mondjam, el van felejtve? – Megrázza a fejét. – Te ki akarsz kerülni ebből. Én még mindig benne élek. Nem hajlandó visszahívni a keresztapa embereit.",
  "underworld071.pardon.accepted": "Egyszer megszámolja a {money} zsetont, majd félreteszi, de nem rakja el. „Visszahívom az embereket” — mondja. Megpróbálod megköszönni. „Ne. Figyelj rám. Nem teszek neked szívességet. Csak azt akarom, hogy ne járjanak hozzám folyton azzal, amit tettél.” Végül elveszi a pénzt. A hajtóvadászat véget ér, de nem bocsátott meg mindent, a bár és a hálózat pedig örökre zárva marad előtted.",
  "underworld071.track.search": "Titokban keresni a f\u0151n\u00f6k nyom\u00e1t",
  "underworld071.track.attack": "Megpr\u00f3b\u00e1lni meg\u00f6lni a f\u0151n\u00f6k\u00f6t",
  "underworld071.track.found": "Megpillantod a keresztapát a játékteremben. Megáll egy asztalnál, meghallgatja egy játékos panaszát, és válaszol valamit, amit nem hallasz. A férfi túl gyorsan nevet, mintha engedélyre várna. Sikerül úgy figyelned a keresztapát, hogy nem vonod magadra a figyelmét. Személyesen van itt, és ma este alkalom nyílik megközelíteni.",
  "underworld071.track.outOfSight": "Idáig követted a nyomot, de a főnök személyesen nincs itt. Onnan, ahol most állsz, sehogy sem érheted el.",
  "underworld071.track.missed": "Láttad a keresztapát a teremben, de valahányszor közelebb mennél, valaki eléd lép, vagy a tömeg eltakarja. Túl gyakran váltasz helyet. Valaki hosszan néz rád; nem tudod, mit vett észre. Ma nem találtál diszkrét utat hozzá.",
  "underworld071.track.failed": "Nem jutsz el a keresztapáig. Egyik embere elállja az utad, egy másik rákiált, hogy húzódjon félre. Súlyosan megsebesülve menekülsz el. Most már tudják, hogy meg akartad ölni, és újra üldözőbe vesznek.",
  "underworld071.track.killed": "A keresztapa nem kel fel többé. Egyik embere körbenéz, hogy ki ad most parancsot; egy ideig senki sem felel. A nevében indított hajtóvadászat véget ér vele. Akik hűségesek voltak hozzá, láttak téged, és nem felejtenek."
});

// v0.2.134: earned Upper District entry during an exile pursuit.
setup.translations.hu["underworld134.gate.action"] = "Megpróbálsz észrevétlenül bejutni a Felső Negyedbe";
setup.translations.hu["underworld134.gate.success"] = "Átjutsz az ellenőrzőponton, de a bejutás csak átmeneti.";
setup.translations.hu["underworld134.gate.failure"] = "Az őrök visszafordítanak. Ma már nem próbálkozhatsz újra.";

Object.assign(setup.translations.hu, {
  "underworld071.track.scheduleRumour": "Két törzsvendég arról beszél, hogy a keresztapa néha este hét és tíz között megfordul a Réz Főkönyvben. Nem jár oda minden este.",
  "underworld071.track.scheduleKnown": "Sikerült kiismerned a látogatásai ritmusát: a következő valószínű alkalom {date}, este 19 és 22 óra között. Ez nem garancia arra, hogy meg is jelenik."
});
