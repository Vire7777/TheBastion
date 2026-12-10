"use strict";

/* Housing Copy — HU: home and ambient text. */

setup.Housing = setup.Housing || {};
setup.Housing.copy = setup.Housing.copy || {};
setup.Housing.copy.hu = setup.Housing.copy.hu || {};

Object.assign(setup.Housing.copy.hu, {
  "home": {
    "shared": [
      "A cím egy keskeny szobához vezet, háromféle fából javított lépcsőn. Valaki betömte a legrosszabb réseket, egymásra tett fémlemezekkel erősítette meg a tetőt, és szénnel megjelölt egy nedves illesztést, ahol minden reggel ellenőrizni kell a Fehér Halált.",
      "A tér szűk, de már lakják: két fekhely, régi ládákból készült polcok és egy kályha, amelynek kéménye a fal foltozott részén tűnik el. A szoba egyik fele egyértelműen {name} területe; a másikat neked ürítették ki."
    ],
    "private": [
      "A cím egy nyirkos folyosó végén álló egyszobás helyiséghez vezet. Az ajtót fel kell emelni, mielőtt a retesz hajlandó bezáródni, pontosan úgy, ahogy az orvos figyelmeztetett.",
      "Egy repedt ablakon hamus levegő áramlik be. A hátsó fal fekete a nedvességtől, több padlódeszka meghajlik alattad, a Zúgás pedig szabálytalan rándulásokban ér el idáig. Bútor csak egy keskeny ágy és egy felfordított láda. De rajtad kívül senkinek sincs kulcsa."
    ]
  },
        ambientOpenings: [
            "A függöny mögött valaki felsikolt, amikor savmarásról tépnek le egy kötést. Az orvos megvárja, míg elhallgat.",
            "A Zúgás mély remegéssel fut át az asztal lábain. A széndarab ujjnyit gurul, majd megáll.",
            "Egy segéd halad el egy tállal, amelyben levágott vörös, sárga és fekete rost rángatózik.",
            "Odakint hordárok kiáltanak utat, miközben nedves micéliumlapokkal rakott kocsit húznak a présekhez.",
            "Az orvos megáll, amikor egyszer megszólal a keleti fal harangja. Második jel nem jön.",
            "Édeskés gyógyszerszag szivárog egy lezárt üvegből, és vérrel, nedves vászonnal, főtt rovarral keveredik.",
            "A következő függöny mögött valaki azt állítja, a Crocheuse-ök messzebbre követték őket, mint lehetséges volna.",
            "Egy érintetlen tál rovarpép hűl az iratok mellett. A tetején már bőr képződött."
        ],
        ambientChoices: [
            "Az orvos emlékeztet: az alsó negyed kap utoljára vizet, és először hibáztatják.",
            "Bármelyik szobát választod, alvás előtt kapard le a fehér növedéket. Ha meleg, hívd a tisztítókat.",
            "A Zúgás rosszul terjed az alsó falakban. Ha hangot vált, kövesd a leggyorsabban mozgó szomszédot.",
            "Ne hagyj fedetlen ételt. A rovaroknak a ketrecben kellene maradniuk, de a ketrecek nem mindig értenek egyet.",
            "A közös tető tanút jelent. A saját szoba viszont olyan ajtót is, amelyen bárki bejuthat úgy, hogy senki sem látja.",
            "A zár megakadályozza, hogy egy becsületes szomszéd meggondolja magát. Egy éhes ember ellen nem sokat ér.",
            "Ha valaki üdvözlésként micéliumvizet kínál, kérdezd meg, ő miért nem issza meg.",
            "Az alsó negyedben senki sem felejt el adósságot. Néhányan csak tovább várnak a behajtással."
        ]
});
