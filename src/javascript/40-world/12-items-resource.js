"use strict";

/* v0.3.30 — functional item definitions. */
setup.Items.registerDefinitions({
    "foodRation": {
        "id": "foodRation",
        "nameKey": "central.item.foodRation",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 2,
        "resaleValue": 1,
        "giftTags": [
            "food",
            "useful"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {},
        "tags": [],
        "markets": {
            "central": {
                "id": "foodRation",
                "nameKey": "central.item.foodRation",
                "type": "resource",
                "resource": "foodRations",
                "amount": 1,
                "basePrice": 2,
                "stock": [
                    8,
                    16
                ]
            }
        }
    },
    "rondePortion": {
        "id": "rondePortion",
        "nameKey": "central.item.rondePortion",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 6,
        "resaleValue": 2,
        "giftTags": [
            "food",
            "useful"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "ronde",
        "rarity": 2,
        "effects": {},
        "tags": [],
        "markets": {
            "central": {
                "id": "rondePortion",
                "nameKey": "central.item.rondePortion",
                "type": "resource",
                "resource": "rondePortions",
                "amount": 1,
                "basePrice": 6,
                "stock": [
                    0,
                    3
                ],
                "rare": true
            }
        }
    },
    "waterFlask": {
        "id": "waterFlask",
        "nameKey": "central.item.waterFlask",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 1,
        "resaleValue": 1,
        "giftTags": [
            "water",
            "useful"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {},
        "tags": [],
        "markets": {
            "central": {
                "id": "waterFlask",
                "nameKey": "central.item.waterFlask",
                "type": "resource",
                "resource": "waterFlasks",
                "amount": 1,
                "basePrice": 1,
                "stock": [
                    8,
                    15
                ]
            }
        }
    },
    "myceliumWaterFlask": {
        "id": "myceliumWaterFlask",
        "nameKey": "item.myceliumWaterFlask",
        "category": "object",
        "encumbrance": 1,
        "baseValue": 8,
        "resaleValue": 3,
        "giftTags": [
            "mycelium",
            "drug",
            "rare"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "mycelium",
        "rarity": 1,
        "effects": {},
        "tags": [],
        "markets": {
            "myceliumContraband": {
                "id": "myceliumWater",
                "type": "item",
                "itemId": "myceliumWaterFlask",
                "basePrice": 8,
                "shipmentMaximum": 10,
                "zeroChance": 24
            }
        }
    },
    "insectBar": {
        "id": "insectBar",
        "nameKey": "item.insectBar",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 3,
        "resaleValue": 1,
        "giftTags": [
            "food",
            "insect",
            "useful"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "provision": {
                "hunger": -22,
                "thirst": 2,
                "foodPoison": 2
            }
        },
        "tags": [
            "food",
            "insect",
            "useful",
            "npc-carry"
        ],
        "markets": {
            "central": {
                "id": "insectBar",
                "nameKey": "item.insectBar",
                "type": "item",
                "basePrice": 3,
                "stock": [
                    1,
                    4
                ]
            }
        }
    },
    "myceliumSkewer": {
        "id": "myceliumSkewer",
        "nameKey": "item.myceliumSkewer",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 5,
        "resaleValue": 1,
        "giftTags": [
            "food",
            "mycelium",
            "cooking"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "mycelium",
        "rarity": 2,
        "effects": {
            "provision": {
                "hunger": -35,
                "thirst": 3,
                "foodPoison": 4
            }
        },
        "tags": [
            "food",
            "mycelium",
            "cooking"
        ],
        "markets": {
            "central": {
                "id": "myceliumSkewer",
                "nameKey": "item.myceliumSkewer",
                "type": "item",
                "basePrice": 5,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "rootFlatbread": {
        "id": "rootFlatbread",
        "nameKey": "item.rootFlatbread",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 3,
        "resaleValue": 1,
        "giftTags": [
            "food",
            "cooking",
            "useful"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "provision": {
                "hunger": -26,
                "thirst": 2,
                "foodPoison": 2
            }
        },
        "tags": [
            "food",
            "cooking",
            "useful",
            "npc-carry"
        ],
        "markets": {
            "central": {
                "id": "rootFlatbread",
                "nameKey": "item.rootFlatbread",
                "type": "item",
                "basePrice": 3,
                "stock": [
                    1,
                    4
                ]
            }
        }
    },
    "mushroomBroth": {
        "id": "mushroomBroth",
        "nameKey": "item.mushroomBroth",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 4,
        "resaleValue": 1,
        "giftTags": [
            "food",
            "cooking",
            "useful"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "provision": {
                "hunger": -27,
                "thirst": -8,
                "foodPoison": 3
            }
        },
        "tags": [
            "food",
            "cooking",
            "useful",
            "npc-carry"
        ],
        "markets": {
            "central": {
                "id": "mushroomBroth",
                "nameKey": "item.mushroomBroth",
                "type": "item",
                "basePrice": 4,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "mushroomBeerFlask": {
        "id": "mushroomBeerFlask",
        "nameKey": "item.mushroomBeerFlask",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 2,
        "resaleValue": 1,
        "giftTags": ["drink", "alcohol", "social"],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": { "provision": { "intoxication": 3, "stress": -1, "thirst": -5 } },
        "tags": ["drink", "alcohol", "social", "npc-carry"],
        "markets": { "central": {
            "id": "mushroomBeerFlask", "nameKey": "item.mushroomBeerFlask",
            "type": "item", "basePrice": 2, "stock": [3, 8]
        } }
    },
    "cutSpiritFlask": {
        "id": "cutSpiritFlask",
        "nameKey": "item.cutSpiritFlask",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 4,
        "resaleValue": 1,
        "giftTags": [
            "drink",
            "alcohol",
            "social"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "provision": {
                "intoxication": 8,
                "stress": -2,
                "thirst": 3
            }
        },
        "tags": [
            "drink",
            "alcohol",
            "social",
            "npc-carry"
        ],
        "markets": {
            "central": {
                "id": "cutSpiritFlask",
                "nameKey": "item.cutSpiritFlask",
                "type": "item",
                "basePrice": 4,
                "stock": [
                    1,
                    4
                ]
            }
        }
    },
    "strongSpiritFlask": {
        "id": "strongSpiritFlask",
        "nameKey": "item.strongSpiritFlask",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 36,
        "resaleValue": 12,
        "giftTags": [
            "drink",
            "alcohol",
            "social"
        ],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "bastion",
        "rarity": 3,
        "effects": {
            "provision": {
                "intoxication": 16,
                "stress": -4,
                "thirst": 5
            }
        },
        "tags": [
            "drink",
            "alcohol",
            "social"
        ],
        "markets": {}
    },
    "whiteDeathRakiaFlask": {
        "id": "whiteDeathRakiaFlask",
        "nameKey": "item.whiteDeathRakiaFlask",
        "category": "resource",
        "encumbrance": 1,
        "baseValue": 63,
        "resaleValue": 21,
        "giftTags": ["drink", "alcohol", "social", "rare"],
        "giftable": true,
        "consumable": true,
        "equippable": false,
        "origin": "bastion",
        "rarity": 4,
        "effects": { "provision": { "intoxication": 27, "stress": -5, "thirst": 8 } },
        "tags": ["drink", "alcohol", "social"],
        "markets": {}
    }
    ,"smokedMushroomRoll": {
        "id": "smokedMushroomRoll", "nameKey": "item.smokedMushroomRoll",
        "category": "resource", "encumbrance": 1, "baseValue": 7, "resaleValue": 2,
        "giftTags": ["drug", "social"], "giftable": true, "consumable": true,
        "equippable": false, "origin": "bastion", "rarity": 3,
        "effects": { "provision": { "stress": -5, "thirst": 2 }, "substance039": "smoke" },
        "tags": ["drug", "social"], "markets": {"central": {
            "id": "smokedMushroomRoll", "nameKey": "item.smokedMushroomRoll",
            "type": "item", "basePrice": 7, "stock": [2, 5]
        }}
    },
    "stimulantPowderSachet": {
        "id": "stimulantPowderSachet", "nameKey": "item.stimulantPowderSachet",
        "category": "resource", "encumbrance": 1, "baseValue": 11, "resaleValue": 3,
        "giftTags": ["drug", "social"], "giftable": true, "consumable": true,
        "equippable": false, "origin": "bastion", "rarity": 4,
        "effects": { "provision": { "fatigue": -11, "stress": 3, "thirst": 6 }, "substance039": "powder" },
        "tags": ["drug", "social"], "markets": {}
    }
});
