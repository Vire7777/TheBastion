"use strict";

/* Housing Copy — HU: assignment conclusions and district descriptions. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.hu = setup.Housing.copy.hu || {};

Object.assign(setup.Housing.copy.hu, {
  "completion": {
    "shared": [
      "Az orvos vonalat húz a neved mellé, és felír egy címet az alsó negyedben.",
      "Akkor közös szállás. Attól, hogy egy ajtón jártok be, még nem lesztek barátok, ne is számíts rá. De a tető nagyjából tart, és {name} már megjavította a legsürgősebbet.",
      "Az orvos letépi a papírcsíkot, és átadja neked.",
      "Tartsd meg, amíg meg nem találod a helyet. Utána a te gondod."
    ],
    "private": [
      "Az orvos vonalat húz a neved mellé, és felír egy címet az alsó negyedben.",
      "Akkor az üres szoba. Senki sem horkol melletted. A nedvességet meg a tönkrement szerelvényeket majd beszéld meg a falakkal.",
      "Az orvos letépi a papírcsíkot, és átadja neked.",
      "Tartsd meg, amíg meg nem találod a helyet. Utána a te gondod."
    ],
    "none": [
      "Az orvos üresen hagyja a szállás sorát, és csak egy megjegyzést ír a nyilvántartásod mellé.",
      "A te döntésed. Kérdezősködj az alsó negyedben. Van, aki éjszakára, van, aki hétre ad szobát, mások pedig inkább szolgálatot kérnek zseton helyett. Az olcsó szobát ne keverd össze a biztonságossal.",
      "Az orvos összehajtja a nyilvántartási cetlit, és cím nélkül adja át.",
      "Most már benne vagy a nyilvántartásban. Ma estére ennyi. A többit neked kell megtalálnod."
    ]
  },
  "roommateOpinions": {
    "positive": [
      "Ismerem {name} személyét. Többnyire kedves, és türelmesebb, mint amit ez a hely megérdemel. Sokkal rosszabbul is járhatnál.",
      "{name} hol túl sokat beszél, hol túl keveset. De ha cipelni kell valamit vagy állni a szavát, nem kell kétszer kérni.",
      "{name} mindig segítőkésznek bizonyult. Ezért van az a szoba a legtöbbnél jobb állapotban.",
      "{name} jó szívű, és van annyi esze, hogy ne hirdesse. Nem bánnám, ha egy fedél alatt kellene élnem vele."
    ],
    "professional": [
      "{name} főleg a munkából ismerős. Pontos, hatékony, sosem fárad ki. És nem az a fajta, aki kifogásokat keres.",
      "{name} megcsinálja, amit kell, és általában kifizeti, amivel tartozik. Itt ez már önmagában ajánlólevél.",
      "Nem vagyunk közel egymáshoz, de {name} megbízható. A szoba javításait sem csapták össze.",
      "{name} komolyan veszi a felelősséget. A beszélgetésért nem vállalok garanciát, de a szállásnak tartania kellene."
    ],
    "neutral": [
      "{name} nekem szinte idegen. Komoly panasz nem volt, és itt ez többet mond, mint gondolnád.",
      "{name} leginkább a saját dolgával törődik. Kellemes társaságot nem ígérek, csak egy lakott, félig megjavított szobát.",
      "{name} egyszer-kétszer volt nálam kezelésen, ennyi. Amennyit láttam, sosem emelte fel a hangját.",
      "Nincs különösebb véleményem {name} személyéről. Ebben az esetben tekintsd ezt óvatosan kedvező jelnek."
    ],
    "wary": [
      "{name} mindenkivel gyanakvó, és nem sokat magyaráz. Tartsd tiszteletben, amit már elfoglalt, és talán elkerülöd a bajt.",
      "Én vigyáznék vele: {name}. Szerintem nem veszélyes, de lassan bízik meg másokban, és sokáig haragszik.",
      "{name} úgy őrzi a titkokat, mint az élelmiszerkészleteket. Ne kutakodj, hacsak nem szereted a zárt ajtókat és a hosszú hallgatást.",
      "{name} mellett türelemre lesz szükség. Már az első este tisztázzátok a szabályokat, és tartsd rendben a holmidat."
    ],
    "negative": [
      "{name} és én nem jövünk ki egymással. Ettől még nem tolvaj, de én megszámolnám a holmimat lefekvés előtt.",
      "{name} és én elégszer összevesztünk ahhoz, hogy semmit ne ajánljak. De a tető erősebb, mint az üres szobáé.",
      "{name} rossz természetű, túl büszke, és ok nélkül is vág a nyelve. A legsürgősebb javítások viszont megvannak. {name} csinálta meg őket.",
      "{name} nem az a társaság, akit én választanék. De a másik lehetőség egy omladozó fal. Számolj."
    ]
  },

});
