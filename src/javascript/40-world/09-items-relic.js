"use strict";

/* v0.3.30: ten functional Old World relics, also recoverable by expeditions. */
setup.Items.registerDefinitions({
    "peddlerPocketTorch": {
        "id": "peddlerPocketTorch",
        "nameKey": "item.peddlerPocketTorch",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 48,
        "resaleValue": 26,
        "giftTags": [
            "old-world",
            "relic",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "portableLight",
            "maxCharges": 12
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "light",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 48,
                "rarity": 5
            }
        }
    },
    "peddlerIrritantSpray": {
        "id": "peddlerIrritantSpray",
        "nameKey": "item.peddlerIrritantSpray",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 72,
        "resaleValue": 38,
        "giftTags": [
            "old-world",
            "relic"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "combatSpray",
            "maxCharges": 3
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "combat",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 72,
                "rarity": 5
            }
        }
    },
    "peddlerStaticOrb": {
        "id": "peddlerStaticOrb",
        "nameKey": "item.peddlerStaticOrb",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 42,
        "resaleValue": 22,
        "giftTags": [
            "old-world",
            "relic",
            "curiosity"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "aweArc",
            "maxCharges": 8
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "electric",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 42,
                "rarity": 5
            }
        }
    },
    "peddlerSurvivalManual": {
        "id": "peddlerSurvivalManual",
        "nameKey": "item.peddlerSurvivalManual",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 90,
        "resaleValue": 48,
        "giftTags": [
            "old-world",
            "relic",
            "book",
            "knowledge"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "book",
            "bookId": "survival5"
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "book",
            "knowledge",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 90,
                "rarity": 5
            }
        }
    },
    "peddlerCompass": {
        "id": "peddlerCompass",
        "nameKey": "item.peddlerCompass",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 58,
        "resaleValue": 31,
        "giftTags": [
            "old-world",
            "relic",
            "tool",
            "outdoors",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "skillBonus",
            "slot": "tool",
            "skillBonuses": {
                "navigation": 2
            }
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "navigation",
            "tool",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 58,
                "rarity": 5
            }
        }
    },
    "peddlerMultitool": {
        "id": "peddlerMultitool",
        "nameKey": "item.peddlerMultitool",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 66,
        "resaleValue": 35,
        "giftTags": [
            "old-world",
            "relic",
            "tool",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "skillBonus",
            "skillBonuses": {
                "crafting": 1,
                "scavenging": 1
            }
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "tool",
            "crafting",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 66,
                "rarity": 5
            }
        }
    },
    "peddlerThermometer": {
        "id": "peddlerThermometer",
        "nameKey": "item.peddlerThermometer",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 54,
        "resaleValue": 29,
        "giftTags": [
            "old-world",
            "relic",
            "medical",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "skillBonus",
            "skillBonuses": {
                "medicine": 1,
                "pharmacology": 1
            }
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "medical",
            "tool",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 54,
                "rarity": 5
            }
        }
    },
    "peddlerStormLighter": {
        "id": "peddlerStormLighter",
        "nameKey": "item.peddlerStormLighter",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 50,
        "resaleValue": 27,
        "giftTags": [
            "old-world",
            "relic",
            "tool",
            "fire",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "skillBonus",
            "skillBonuses": {
                "fireHandling": 1
            }
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "fire",
            "tool",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 50,
                "rarity": 5
            }
        }
    },
    "peddlerThermalBlanket": {
        "id": "peddlerThermalBlanket",
        "nameKey": "item.peddlerThermalBlanket",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 44,
        "resaleValue": 23,
        "giftTags": [
            "old-world",
            "relic",
            "outdoors",
            "medical",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "recoveryWrap",
            "maxCharges": 3
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "outdoors",
            "medical",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 44,
                "rarity": 5
            }
        }
    },
    "peddlerHandCrank": {
        "id": "peddlerHandCrank",
        "nameKey": "item.peddlerHandCrank",
        "category": "relic",
        "encumbrance": 1,
        "baseValue": 78,
        "resaleValue": 42,
        "giftTags": [
            "old-world",
            "relic",
            "tool",
            "electric",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 5,
        "effects": {
            "peddlerRelic": true,
            "utility": "handCrank"
        },
        "tags": [
            "old-world",
            "relic",
            "peddler-relic",
            "electric",
            "tool",
            "useful"
        ],
        "markets": {
            "expeditionRelics": {
                "price": 78,
                "rarity": 5
            }
        }
    }
});
