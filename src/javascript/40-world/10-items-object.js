"use strict";

/* v0.3.30 — active inventory definitions, consolidated without changing stable item IDs. */
setup.Items.registerDefinitions({
    "salvagedMetal": {
        "id": "salvagedMetal",
        "nameKey": "item.salvagedMetal",
        "category": "object",
        "encumbrance": 1,
        "baseValue": 1,
        "resaleValue": 1,
        "giftTags": [
            "art-scrap"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {},
        "tags": [
            "art-scrap"
        ],
        "markets": {}
    },
    "scrapCloth": {
        "id": "scrapCloth",
        "nameKey": "item.scrapCloth",
        "category": "object",
        "encumbrance": 1,
        "baseValue": 1,
        "resaleValue": 1,
        "giftTags": [
            "art-scrap"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {},
        "tags": [
            "art-scrap"
        ],
        "markets": {}
    },
    "dentedBowl": {
        "id": "dentedBowl",
        "nameKey": "item.dentedBowl",
        "category": "object",
        "encumbrance": 1,
        "baseValue": 3,
        "resaleValue": 1,
        "giftTags": [
            "art-scrap"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {},
        "tags": [
            "art-scrap"
        ],
        "markets": {
            "central": {
                "id": "dentedBowl",
                "nameKey": "item.dentedBowl",
                "type": "item",
                "basePrice": 3,
                "stock": [
                    1,
                    6
                ]
            }
        }
    },
    "mechanicalParts": {
        "id": "mechanicalParts",
        "nameKey": "housing.material.mechanicalParts",
        "category": "object",
        "encumbrance": 1,
        "baseValue": 6,
        "resaleValue": 2,
        "giftTags": [
            "art-scrap"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {},
        "tags": [
            "art-scrap"
        ],
        "markets": {}
    },
    "wire": {
        "id": "wire",
        "nameKey": "housing.material.wire",
        "category": "object",
        "encumbrance": 1,
        "baseValue": 2,
        "resaleValue": 1,
        "giftTags": [
            "art-scrap"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "bastion",
        "rarity": 1,
        "effects": {},
        "tags": [
            "art-scrap"
        ],
        "markets": {}
    },
    "glassMarbles": {
        "id": "glassMarbles",
        "nameKey": "item.glassMarbles",
        "category": "object",
        "encumbrance": 1,
        "baseValue": 22,
        "resaleValue": 8,
        "giftTags": [
            "art-scrap"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 1,
        "effects": {},
        "tags": [
            "art-scrap"
        ],
        "markets": {}
    },
    "radioShell": {
        "id": "radioShell",
        "nameKey": "item.radioShell",
        "category": "object",
        "encumbrance": 1,
        "baseValue": 55,
        "resaleValue": 22,
        "giftTags": [
            "art-scrap"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 3,
        "effects": {},
        "tags": [
            "art-scrap"
        ],
        "markets": {}
    },
    "deadTelephone": {
        "id": "deadTelephone",
        "nameKey": "item.deadTelephone",
        "category": "object",
        "encumbrance": 1,
        "baseValue": 66,
        "resaleValue": 26,
        "giftTags": [
            "art-scrap"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": false,
        "origin": "old-world",
        "rarity": 4,
        "effects": {},
        "tags": [
            "art-scrap"
        ],
        "markets": {}
    }
});
