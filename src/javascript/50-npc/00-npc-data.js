"use strict";

/*
 * SOUPIR: The Bastion
 * Persistent bastion population and social simulation.
 *
 * The population is generated once per game when the bastion map is opened.
 * Every person stored here is persistent: the PEOPLE panel never invents
 * decorative strangers when it is opened.
 */
setup.NPC = setup.NPC || {};

/* 150 first names: 75 commonly feminine and 75 commonly masculine. */
setup.NPC.FIRST_NAMES = {
    female: [
        "Ada", "Adela", "Alena", "Alina", "Amara", "Aneta", "Anika", "Anja", "Arina", "Bela",
        "Branka", "Cara", "Celina", "Daria", "Dora", "Elena", "Eliska", "Emira", "Eva", "Fara",
        "Freya", "Galia", "Hana", "Ilda", "Ilona", "Ines", "Irena", "Irina", "Jana", "Jasna",
        "Kaja", "Kara", "Katja", "Kira", "Lada", "Lara", "Lena", "Lidia", "Lina", "Livia",
        "Mara", "Mila", "Mira", "Nadia", "Nela", "Nika", "Nina", "Oana", "Olena", "Petra",
        "Rada", "Raisa", "Renata", "Rina", "Rosa", "Sabina", "Sanja", "Sara", "Silva", "Sofia",
        "Sonja", "Stela", "Talia", "Tanja", "Tessa", "Una", "Vala", "Vera", "Vesna", "Yana",
        "Zara", "Zdena", "Zora", "Zoya", "Marta"
    ],
    male: [
        "Aleks", "Andrej", "Anton", "Aron", "Barek", "Boris", "Bran", "Davor", "Denis", "Drago",
        "Emil", "Erik", "Filip", "Goran", "Ilan", "Ilija", "Ivan", "Jarek", "Jaro", "Jovan",
        "Karel", "Kaspar", "Kiril", "Leon", "Luka", "Marek", "Marin", "Marko", "Milan", "Miro",
        "Niko", "Olek", "Pavel", "Petar", "Radek", "Rado", "Rikard", "Roman", "Sava", "Sergej",
        "Stefan", "Tibor", "Tomas", "Valen", "Viktor", "Vlado", "Yarik", "Zoran", "Adrian", "Bastian",
        "Corin", "Damir", "Elias", "Gregor", "Havel", "Ivo", "Jakob", "Kosta", "Levan", "Matej",
        "Narek", "Oskar", "Rolan", "Silas", "Teodor", "Urban", "Vasil", "Yuri", "Zarek", "Aldo",
        "Branko", "Dimitri", "Franz", "Henrik", "Maks"
    ]
};

/* 150 surnames. Families deliberately reuse a surname. */
setup.NPC.LAST_NAMES = [
    "Alek", "Ansel", "Arden", "Barek", "Belov", "Benda", "Beran", "Borin", "Branic", "Brask",
    "Breznik", "Cernik", "Corda", "Dalen", "Darek", "Dorin", "Dravic", "Dren", "Dvorak", "Eren",
    "Farkas", "Fedor", "Gajic", "Goran", "Granic", "Havel", "Horak", "Ilic", "Iskra", "Jarek",
    "Jovan", "Kadar", "Kalin", "Kamen", "Karst", "Kovac", "Kres", "Kril", "Lazar", "Lenek",
    "Lukic", "Marek", "Maric", "Miran", "Mraz", "Narek", "Novak", "Orel", "Orlov", "Pavik",
    "Petrov", "Radan", "Radek", "Ravic", "Rosen", "Sarek", "Savic", "Sever", "Siran", "Starek",
    "Taran", "Tasic", "Terek", "Urban", "Valek", "Varga", "Vasic", "Vesk", "Vidan", "Volar",
    "Zarek", "Zoric", "Abram", "Aster", "Balen", "Baran", "Boric", "Celik", "Dasic", "Demer",
    "Dolen", "Drask", "Eldan", "Feric", "Galen", "Gavric", "Horan", "Ivek", "Jaksic", "Kasic",
    "Kolar", "Koren", "Lasic", "Lukan", "Malek", "Matic", "Noric", "Palen", "Ristic", "Rudan",
    "Salen", "Simek", "Sovic", "Tadic", "Tolan", "Urek", "Varek", "Viden", "Zelen", "Zivan",
    "Aven", "Blazic", "Corvek", "Drazic", "Esen", "Falk", "Gres", "Hadic", "Jelen", "Kerin",
    "Loric", "Mesar", "Nedan", "Ostic", "Parek", "Rovan", "Soric", "Toman", "Velic", "Zoricek",
    "Arvek", "Borek", "Cres", "Dunek", "Evar", "Feren", "Goric", "Hrad", "Ivar", "Joric",
    "Kesten", "Loricek", "Meren", "Nesk", "Ovan", "Pravic", "Roven", "Seden", "Trask", "Zoricen"
];

setup.NPC.TRAITS = [
    "hardworking", "loyal", "generous", "protective", "sociable", "quiet", "cautious", "ambitious",
    "suspicious", "hotTempered", "jealous", "manipulative", "cowardly", "brave", "empathetic", "superstitious",
    "patient", "cruel", "honest", "secretive", "cheerful", "anxious", "stubborn", "opportunistic",
    "romantic", "resentful", "disciplined", "reckless", "pragmatic", "curious",
    "naive", "kind", "greedy", "selfish", "xenophobic", "racist", "abusive", "domineering", "sadistic"
];

setup.NPC.RARE_DARK_TRAITS = ["xenophobic", "racist", "abusive", "domineering", "sadistic"];

setup.NPC.OCCUPATIONS = {
    guard: { key: "profession.guard", work: 1, tier: 2, risk: 0.0005, shifts: [[360, 840], [840, 1320], [1320, 360]] },
    clerk: { key: "profession.clerk", work: 1, tier: 2, risk: 0.0001, shifts: [[420, 900]] },
    scout: { key: "profession.scout", work: 2, tier: 2, risk: 0.0012, shifts: [[390, 930]] },
    scavenger: { key: "profession.scavenger", work: 2, tier: 1, risk: 0.0013, shifts: [[390, 930]] },
    hunter: { key: "profession.hunter", work: 2, tier: 2, risk: 0.0014, shifts: [[330, 870]] },
    rondeRunner: { key: "profession.rondeRunner", work: 2, tier: 2, risk: 0.0018, minAge: 18, maxAge: 24, shifts: [[330, 810]] },
    driver: { key: "profession.driver", work: 2, tier: 2, risk: 0.0007, shifts: [[420, 960]] },
    medic: { key: "profession.medic", work: 3, tier: 3, risk: 0.0002, shifts: [[360, 840], [840, 1320], [1320, 360]] },
    pharmacist: { key: "profession.pharmacist", work: 3, tier: 3, risk: 0.0002, shifts: [[420, 960]] },
    orderly: { key: "profession.orderly", work: 3, tier: 2, risk: 0.0003, shifts: [[360, 840], [840, 1320], [1320, 360]] },
    vendor: { key: "profession.vendor", work: 4, tier: 2, risk: 0.0001, shifts: [[420, 1080]] },
    courier: { key: "profession.courier", work: 4, tier: 2, risk: 0.0004, shifts: [[420, 960]] },
    artist: { key: "profession.artist", work: 4, tier: 2, risk: 0.0001, shifts: [[540, 1020]] },
    insectKeeper: { key: "profession.insectKeeper", work: 5, tier: 2, risk: 0.0008, shifts: [[390, 930], [870, 1290]] },
    repairer: { key: "profession.repairer", work: 8, tier: 2, risk: 0.0007, shifts: [[420, 960]] },
    myceliumWorker: { key: "profession.myceliumWorker", work: 6, tier: 2, risk: 0.0009, shifts: [[390, 930], [870, 1290]] },
    rondeCutter: { key: "profession.rondeCutter", work: 6, tier: 2, risk: 0.0011, shifts: [[390, 930], [810, 1230]] },
    chemist: { key: "profession.chemist", work: 6, tier: 3, risk: 0.0005, shifts: [[420, 960], [840, 1260]] },
    porter: { key: "profession.porter", work: 7, tier: 1, risk: 0.0008, shifts: [[390, 930], [810, 1290]] },
    storekeeper: { key: "profession.storekeeper", work: 7, tier: 3, risk: 0.0002, shifts: [[420, 960]] },
    blacksmith: { key: "profession.blacksmith", work: 8, tier: 2, risk: 0.0010, shifts: [[390, 930], [810, 1290]] },
    mechanic: { key: "profession.mechanic", work: 8, tier: 2, risk: 0.0009, shifts: [[420, 960]] },
    cook: { key: "profession.cook", work: 9, tier: 2, risk: 0.0006, shifts: [[300, 780], [660, 1140]] },
    server: { key: "profession.server", work: 9, tier: 1, risk: 0.0003, shifts: [[330, 810], [690, 1170]] },
    dealer: { key: "profession.dealer", work: 10, tier: 1, risk: 0.0003, shifts: [[660, 1260]] },
    escort: { key: "profession.escort", work: 10, tier: 1, risk: 0.0002, minAge: 18, shifts: [[900, 180], [1080, 300]] },
    smuggler: { key: "profession.smuggler", work: 10, tier: 1, risk: 0.0010, shifts: [[840, 180]] },
    fence: { key: "profession.fence", work: 10, tier: 2, risk: 0.0002, shifts: [[720, 1200]] },
    adviser: { key: "profession.adviser", work: 11, tier: 4, risk: 0.0001, minAge: 30, shifts: [[480, 960]] },
    secretary: { key: "profession.secretary", work: 11, tier: 3, risk: 0.0001, shifts: [[450, 990]] },
    official: { key: "profession.official", work: 11, tier: 4, risk: 0.0001, minAge: 28, shifts: [[480, 960]] },
    priest: { key: "profession.priest", work: 12, tier: 3, risk: 0.0001, shifts: [[420, 900], [1020, 1260]] },
    preacher: { key: "profession.preacher", work: 12, tier: 2, risk: 0.0001, shifts: [[480, 840], [1020, 1260]] },
    caretaker: { key: "profession.caretaker", work: 12, tier: 2, risk: 0.0003, shifts: [[360, 900]] },
    servant: { key: "profession.servant", work: 13, tier: 2, risk: 0.0003, shifts: [[360, 960]] },
    unemployed: { key: "profession.unemployed", work: null, tier: 1, risk: 0.0001, shifts: [] },
    apprentice: { key: "profession.apprentice", work: null, tier: 1, risk: 0.0004, minAge: 13, maxAge: 17, shifts: [[450, 870]] },
    child: { key: "profession.child", work: null, tier: 1, risk: 0, minAge: 6, maxAge: 12, shifts: [] }
};

setup.NPC.MINIMUM_OCCUPATIONS = {
    guard: 7,
    clerk: 1,
    scout: 3,
    scavenger: 3,
    hunter: 3,
    rondeRunner: 3,
    driver: 2,
    medic: 3,
    pharmacist: 2,
    orderly: 3,
    vendor: 4,
    courier: 2,
    artist: 1, // retain the historical hundred-resident generation stream
    dealer: 1,
    smuggler: 1,
    escort: 1,
    insectKeeper: 6,
    repairer: 2,
    myceliumWorker: 7,
    rondeCutter: 2,
    chemist: 2,
    porter: 4,
    storekeeper: 2,
    blacksmith: 3,
    mechanic: 3,
    cook: 3,
    server: 2,
    priest: 1,
    preacher: 2,
    adviser: 2,
    secretary: 2,
    caretaker: 1,
    official: 1,
    servant: 2
};

setup.NPC.FILL_OCCUPATIONS = [
    "guard", "scout", "scavenger", "hunter", "driver", "medic", "orderly", "vendor", "courier",
    "artist", "insectKeeper", "repairer", "myceliumWorker", "rondeCutter", "chemist", "porter",
    "storekeeper", "blacksmith", "mechanic", "cook", "server", "dealer", "escort", "smuggler",
    "fence", "priest", "preacher", "secretary", "servant", "unemployed"
];

setup.NPC.VERSION = 11;
setup.NPC.LEGACY_130_VERSION = 10;
setup.NPC.INITIAL_AGE_COUNTS = Object.freeze({ children: 30, adolescents: 20, adults: 130 });
setup.NPC.POPULATION_SIZE = 180;
setup.NPC.LEGACY_130_SIZE = 130;
setup.NPC.PREVIOUS_POPULATION_SIZE = 100;
setup.NPC.PREVIOUS_POPULATION_VERSION = 9;
setup.NPC.MIN_MINOR_COUNT = 18;
setup.NPC.MAX_MINOR_COUNT = 20;

/* Occupations whose normal workday continues beyond the bastion walls. */
setup.NPC.EXTERNAL_OCCUPATIONS = ["scout", "scavenger", "hunter", "rondeRunner", "driver"];

setup.NPC.OBSERVATION_PROFILES = {
    0: { occupations: ["hunter", "rondeRunner", "scout"], minAge: 18, condition: "acidBurn", kind: "injury" },
    1: { maxAge: 17, condition: "acidBurn", kind: "injury" },
    2: { occupations: ["hunter", "rondeRunner", "scout", "scavenger"], minAge: 18, condition: "shrapnel", kind: "injury" },
    3: { occupations: ["blacksmith"], minAge: 18, condition: "crush", kind: "injury" },
    4: { occupations: ["mechanic"], minAge: 18, condition: "laceration", kind: "injury" },
    5: { occupations: ["porter"], minAge: 18, condition: "crush", kind: "injury" },
    6: { occupations: ["myceliumWorker", "rondeCutter", "chemist"], minAge: 18, condition: "steamBurn", kind: "injury" },
    7: { occupations: ["insectKeeper", "repairer"], minAge: 18, condition: "stings", kind: "illness" },
    8: { minAge: 18, condition: "earParasite", kind: "injury" },
    9: { occupations: ["cook", "server"], minAge: 18, condition: "scald", kind: "injury" },
    10: { minAge: 18, condition: "respiratory", kind: "illness" },
    11: { occupations: ["scavenger", "scout", "hunter"], minAge: 18, condition: "fever", kind: "illness" },
    12: { minAge: 18, condition: "stomach", kind: "illness", count: 4 },
    13: { occupations: ["guard", "scout", "porter"], minAge: 18, condition: "ashLung", kind: "illness" },
    14: { occupations: ["guard"], minAge: 18, condition: "oldWound", kind: "injury" },
    15: { minAge: 18, condition: "toothInfection", kind: "illness" },
    16: { occupations: ["guard"], minAge: 18, condition: "brokenNose", kind: "injury" },
    17: { minAge: 18, condition: "exhaustion", kind: "illness" },
    18: { occupations: ["hunter", "scout", "rondeRunner"], minAge: 18, condition: "trauma", kind: "illness" },
    19: { specialRole: "lostMarek", condition: "confusion", kind: "illness" },
    20: { occupations: ["rondeRunner"], minAge: 18, maxAge: 24, condition: "crocheuseTrauma", kind: "illness" },
    21: { occupations: ["driver", "scavenger", "scout", "hunter"], minAge: 18, sex: "female", condition: "crocheuseImpalement", kind: "injury" },
    22: { occupations: ["scout", "hunter", "scavenger", "guard"], minAge: 18, condition: "ignifereWound", kind: "injury" },
    23: { minAge: 18, sex: "female", condition: "mangeDouce", kind: "illness" },
    24: { occupations: ["scout", "scavenger", "hunter", "rondeRunner", "driver"], minAge: 18, condition: "cendrierBites", kind: "injury", count: 5 }
};
