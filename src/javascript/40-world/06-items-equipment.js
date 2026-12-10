"use strict";

/* v0.3.32 — protective clothing and the sole mechanic active tool. */
setup.Items.registerDefinitions({
    "ashFilterMask": {
        "id": "ashFilterMask",
        "nameKey": "item.ashFilterMask",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 10,
        "resaleValue": 4,
        "giftTags": [
            "useful",
            "protection",
            "work"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "face"
        },
        "tags": [
            "equipment",
            "useful",
            "protection",
            "work"
        ],
        "markets": {
            "workshopOrders": {
                "price": 10,
                "duration": 600,
                "itemId": "ashFilterMask"
            }
        }
    },
    "sealedRespirator": {
        "id": "sealedRespirator",
        "nameKey": "item.sealedRespirator",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 26,
        "resaleValue": 9,
        "giftTags": [
            "useful",
            "protection",
            "craft"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "face"
        },
        "tags": [
            "equipment",
            "useful",
            "protection",
            "craft"
        ],
        "markets": {
            "workshopOrders": {
                "price": 26,
                "duration": 960,
                "itemId": "sealedRespirator"
            }
        }
    },
    "patchedCoat": {
        "id": "patchedCoat",
        "nameKey": "item.patchedCoat",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 9,
        "resaleValue": 3,
        "giftTags": [
            "personal",
            "protection",
            "work"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "torso"
        },
        "tags": [
            "equipment",
            "personal",
            "protection",
            "work"
        ],
        "markets": {
            "central": {
                "id": "patchedCoat",
                "nameKey": "item.patchedCoat",
                "type": "item",
                "basePrice": 9,
                "stock": [
                    0,
                    3
                ]
            },
            "warehouseRequisitions": {
                "price": 7,
                "weight": 6
            }
        }
    },
    "reinforcedCoat": {
        "id": "reinforcedCoat",
        "nameKey": "item.reinforcedCoat",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 23,
        "resaleValue": 7,
        "giftTags": [
            "useful",
            "protection",
            "craft"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "torso"
        },
        "tags": [
            "equipment",
            "useful",
            "protection",
            "craft"
        ],
        "markets": {
            "workshopOrders": {
                "price": 23,
                "duration": 960,
                "itemId": "reinforcedCoat"
            }
        }
    },
    "acidSleeves": {
        "id": "acidSleeves",
        "nameKey": "item.acidSleeves",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 12,
        "resaleValue": 4,
        "giftTags": [
            "protection",
            "chemistry",
            "work"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "arms"
        },
        "tags": [
            "equipment",
            "protection",
            "chemistry",
            "work"
        ],
        "markets": {
            "workshopOrders": {
                "price": 12,
                "duration": 720,
                "itemId": "acidSleeves"
            }
        }
    },
    "sealedSleeves": {
        "id": "sealedSleeves",
        "nameKey": "item.sealedSleeves",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 31,
        "resaleValue": 9,
        "giftTags": [
            "useful",
            "protection",
            "craft"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "arms"
        },
        "tags": [
            "equipment",
            "useful",
            "protection",
            "craft"
        ],
        "markets": {
            "workshopOrders": {
                "price": 31,
                "duration": 960,
                "itemId": "sealedSleeves"
            }
        }
    },
    "workGloves": {
        "id": "workGloves",
        "nameKey": "item.workGloves",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 6,
        "resaleValue": 2,
        "giftTags": [
            "tool",
            "craft",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "hands"
        },
        "tags": [
            "equipment",
            "tool",
            "craft",
            "useful",
            "npc-carry"
        ],
        "markets": {
            "central": {
                "id": "workGloves",
                "nameKey": "item.workGloves",
                "type": "item",
                "basePrice": 6,
                "stock": [
                    1,
                    4
                ]
            },
            "warehouseRequisitions": {
                "price": 5,
                "weight": 10
            }
        }
    },
    "protectiveGloves": {
        "id": "protectiveGloves",
        "nameKey": "item.protectiveGloves",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 7,
        "resaleValue": 2,
        "giftTags": [
            "tool",
            "forge",
            "protection"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "hands"
        },
        "tags": [
            "tool",
            "forge",
            "protection",
            "equipment"
        ],
        "markets": {"workshopOrders": {"price": 10, "duration": 540, "itemId": "protectiveGloves"}}
    },
    "utilityBelt": {
        "id": "utilityBelt",
        "nameKey": "item.utilityBelt",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 8,
        "resaleValue": 3,
        "giftTags": [
            "utility",
            "container"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "belt",
            "capacity": 1
        },
        "tags": [
            "equipment",
            "utility",
            "container"
        ],
        "markets": {
            "central": {
                "id": "utilityBelt",
                "nameKey": "item.utilityBelt",
                "type": "item",
                "basePrice": 8,
                "stock": [
                    0,
                    3
                ]
            }
        }
    },
    "reinforcedBelt": {
        "id": "reinforcedBelt",
        "nameKey": "item.reinforcedBelt",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 21,
        "resaleValue": 7,
        "giftTags": [
            "useful",
            "protection",
            "craft"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "belt",
            "capacity": 2
        },
        "tags": [
            "equipment",
            "useful",
            "protection",
            "craft"
        ],
        "markets": {
            "workshopOrders": {
                "price": 21,
                "duration": 960,
                "itemId": "reinforcedBelt"
            }
        }
    },
    "sturdySatchel": {
        "id": "sturdySatchel",
        "nameKey": "item.sturdySatchel",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 10,
        "resaleValue": 4,
        "giftTags": [
            "utility",
            "container"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "back",
            "capacity": 4
        },
        "tags": [
            "utility",
            "container",
            "equipment",
            "npc-carry"
        ],
        "markets": {"central": {"id": "sturdySatchel", "nameKey": "item.sturdySatchel", "type": "item", "basePrice": 10, "stock": [1, 3]}}
    },
    "backpack": {
        "id": "backpack",
        "nameKey": "item.backpack",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 16,
        "resaleValue": 6,
        "giftTags": [
            "utility",
            "container"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "back",
            "capacity": 8
        },
        "tags": [
            "equipment",
            "utility",
            "container"
        ],
        "markets": {
            "central": {
                "id": "backpack",
                "nameKey": "item.backpack",
                "type": "item",
                "basePrice": 16,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "toolRoll": {
        "id": "toolRoll",
        "nameKey": "item.toolRoll",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 14,
        "resaleValue": 5,
        "giftTags": [
            "tool",
            "mechanic",
            "craft"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "mechanics": 1,
                "crafting": 1
            }
        },
        "tags": [
            "tool",
            "mechanic",
            "equipment",
            "craft",
            "npc-carry"
        ],
        "markets": {
            "workshopOrders": {
                "price": 14,
                "duration": 600,
                "itemId": "toolRoll"
            }
        }
    }
});
