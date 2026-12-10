"use strict";

/* v0.3.36 — profession-specific tools and balanced skill coverage.
 * One physical active slot, exactly two temporary skill points per tool. */
setup.Items.registerDefinitions({
    "magnifyingLens": {
        "id": "magnifyingLens",
        "nameKey": "item.magnifyingLens",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 9,
        "resaleValue": 3,
        "giftTags": [
            "tool",
            "work",
            "knowledge",
            "appraisal"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "appraisal": 1,
                "commerce": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "knowledge",
            "appraisal"
        ],
        "markets": {
            "central": {
                "id": "magnifyingLens",
                "nameKey": "item.magnifyingLens",
                "type": "item",
                "basePrice": 9,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "smithingHammer": {
        "id": "smithingHammer",
        "nameKey": "item.smithingHammer",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 12,
        "resaleValue": 4,
        "giftTags": [
            "tool",
            "work",
            "forge"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "metalworking": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "forge"
        ],
        "markets": {
            "workshopOrders": {
                "price": 12,
                "duration": 600,
                "itemId": "smithingHammer"
            }
        }
    },
    "snareKit": {
        "id": "snareKit",
        "nameKey": "item.snareKit",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 6,
        "resaleValue": 2,
        "giftTags": [
            "tool",
            "work",
            "hunting",
            "outdoors",
            "trapping"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "trapping": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "hunting",
            "outdoors",
            "trapping"
        ],
        "markets": {
            "workshopOrders": {
                "price": 5,
                "duration": 600,
                "itemId": "snareKit"
            }
        }
    },
    "patientRootTreatise": {
        "id": "patientRootTreatise",
        "nameKey": "item.patientRootTreatise",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 18,
        "resaleValue": 6,
        "giftTags": [
            "tool",
            "work",
            "book",
            "knowledge",
            "mycelium"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 3,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "mycology": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "book",
            "knowledge",
            "mycelium"
        ],
        "markets": {
            "central": {
                "id": "patientRootTreatise",
                "nameKey": "item.patientRootTreatise",
                "type": "item",
                "basePrice": 18,
                "stock": [
                    0,
                    1
                ]
            }
        }
    },
    "hookedKnife": {
        "id": "hookedKnife",
        "nameKey": "item.hookedKnife",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 9,
        "resaleValue": 3,
        "giftTags": [
            "tool",
            "work",
            "knife",
            "ronde"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "trapping": 1,
                "agility": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "knife",
            "ronde"
        ],
        "markets": {
            "central": {
                "id": "hookedKnife",
                "nameKey": "item.hookedKnife",
                "type": "item",
                "basePrice": 9,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "skinningKnife": {
        "id": "skinningKnife",
        "nameKey": "item.skinningKnife",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 9,
        "resaleValue": 3,
        "giftTags": [
            "tool",
            "work",
            "knife",
            "hunting"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "cooking": 1,
                "preservation": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "knife",
            "hunting"
        ],
        "markets": {
            "workshopOrders": {
                "price": 9,
                "duration": 600,
                "itemId": "skinningKnife"
            }
        }
    },
    "waxedPouch": {
        "id": "waxedPouch",
        "nameKey": "item.waxedPouch",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 4,
        "resaleValue": 1,
        "giftTags": [
            "tool",
            "work",
            "utility",
            "container",
            "mycelium"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "mycelium",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "preservation": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "utility",
            "container",
            "mycelium",
            "npc-carry"
        ],
        "markets": {
            "central": {
                "id": "waxedPouch",
                "nameKey": "item.waxedPouch",
                "type": "item",
                "basePrice": 4,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "ropeCoil": {
        "id": "ropeCoil",
        "nameKey": "item.ropeCoil",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 5,
        "resaleValue": 2,
        "giftTags": [
            "tool",
            "work",
            "utility",
            "outdoors"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "strength": 1,
                "endurance": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "utility",
            "outdoors",
            "npc-carry"
        ],
        "markets": {
            "central": {
                "id": "ropeCoil",
                "nameKey": "item.ropeCoil",
                "type": "item",
                "basePrice": 5,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "carePouch": {
        "id": "carePouch",
        "nameKey": "item.carePouch",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 11,
        "resaleValue": 4,
        "giftTags": [
            "tool",
            "work",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "medicine": 1,
                "empathy": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "useful"
        ],
        "markets": {
            "workshopOrders": {
                "price": 11,
                "duration": 600,
                "itemId": "carePouch"
            }
        }
    },
    "herbalismBook": {
        "id": "herbalismBook",
        "nameKey": "item.herbalismBook",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 16,
        "resaleValue": 5,
        "giftTags": [
            "tool",
            "work",
            "book",
            "knowledge",
            "medicine",
            "plants"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "pharmacology": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "book",
            "knowledge",
            "medicine",
            "plants"
        ],
        "markets": {
            "central": {
                "id": "herbalismBook",
                "nameKey": "item.herbalismBook",
                "type": "item",
                "basePrice": 16,
                "stock": [
                    0,
                    1
                ]
            }
        }
    },
    "shortClub": {
        "id": "shortClub",
        "nameKey": "item.shortClub",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 7,
        "resaleValue": 2,
        "giftTags": [
            "tool",
            "work",
            "weapon",
            "guard",
            "metal"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "combat": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "weapon",
            "guard",
            "metal"
        ],
        "markets": {
            "central": {
                "id": "shortClub",
                "nameKey": "item.shortClub",
                "type": "item",
                "basePrice": 7,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "notebook": {
        "id": "notebook",
        "nameKey": "item.notebook",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 7,
        "resaleValue": 2,
        "giftTags": [
            "tool",
            "work",
            "writing",
            "knowledge"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "observation": 1,
                "reasoning": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "writing",
            "knowledge",
            "npc-carry"
        ],
        "markets": {
            "workshopOrders": {
                "price": 7,
                "duration": 600,
                "itemId": "notebook"
            }
        }
    },
    "sketchbook": {
        "id": "sketchbook",
        "nameKey": "item.sketchbook",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 9,
        "resaleValue": 3,
        "giftTags": [
            "tool",
            "work",
            "art",
            "writing"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "crafting": 1,
                "appraisal": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "art",
            "writing"
        ],
        "markets": {
            "workshopOrders": {
                "price": 9,
                "duration": 600,
                "itemId": "sketchbook"
            }
        }
    },
    "fireStriker": {
        "id": "fireStriker",
        "nameKey": "item.fireStriker",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 6,
        "resaleValue": 2,
        "giftTags": [
            "tool",
            "work",
            "outdoors",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "survival": 1,
                "fireHandling": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "outdoors",
            "useful",
            "npc-carry"
        ],
        "markets": {
            "central": {
                "id": "fireStriker",
                "nameKey": "item.fireStriker",
                "type": "item",
                "basePrice": 6,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "debtLedger": {
        "id": "debtLedger",
        "nameKey": "item.debtLedger",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 14,
        "resaleValue": 4,
        "giftTags": [
            "tool",
            "work",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "streetwise": 1,
                "intimidation": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "useful"
        ],
        "markets": {
            "central": {
                "id": "debtLedger",
                "nameKey": "item.debtLedger",
                "type": "item",
                "basePrice": 14,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "foldingKnife": {
        "id": "foldingKnife",
        "nameKey": "item.foldingKnife",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 7,
        "resaleValue": 2,
        "giftTags": [
            "tool",
            "work",
            "knife",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "combat": 1,
                "survival": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "knife",
            "useful",
            "npc-carry"
        ],
        "markets": {
            "central": {
                "id": "foldingKnife",
                "nameKey": "item.foldingKnife",
                "type": "item",
                "basePrice": 7,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "escortBadge": {
        "id": "escortBadge",
        "nameKey": "item.escortBadge",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 14,
        "resaleValue": 4,
        "giftTags": [
            "tool",
            "work",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "willpower": 1,
                "composure": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "useful"
        ],
        "markets": {
            "central": {
                "id": "escortBadge",
                "nameKey": "item.escortBadge",
                "type": "item",
                "basePrice": 14,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "speechNotes": {
        "id": "speechNotes",
        "nameKey": "item.speechNotes",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 11,
        "resaleValue": 4,
        "giftTags": [
            "tool",
            "work",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "oratory": 1,
                "persuasion": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "useful"
        ],
        "markets": {
            "workshopOrders": {
                "price": 11,
                "duration": 600,
                "itemId": "speechNotes"
            }
        }
    },
    "markedDice": {
        "id": "markedDice",
        "nameKey": "item.markedDice",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 11,
        "resaleValue": 4,
        "giftTags": [
            "tool",
            "work",
            "useful"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "commerce": 1,
                "streetwise": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "useful"
        ],
        "markets": {
            "central": {
                "id": "markedDice",
                "nameKey": "item.markedDice",
                "type": "item",
                "basePrice": 11,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "pryBar": {
        "id": "pryBar",
        "nameKey": "item.pryBar",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 8,
        "resaleValue": 3,
        "giftTags": [
            "tool",
            "work",
            "scavenging"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "stealth": 1,
                "agility": 1
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "scavenging"
        ],
        "markets": {
            "central": {
                "id": "pryBar",
                "nameKey": "item.pryBar",
                "type": "item",
                "basePrice": 8,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "scavengerProbe": {
        "id": "scavengerProbe",
        "nameKey": "item.scavengerProbe",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 9,
        "resaleValue": 3,
        "giftTags": [
            "tool",
            "work",
            "scavenging"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "scavenging": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "scavenging"
        ],
        "markets": {
            "central": {
                "id": "scavengerProbe",
                "nameKey": "item.scavengerProbe",
                "type": "item",
                "basePrice": 9,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "learningSlate": {
        "id": "learningSlate",
        "nameKey": "item.learningSlate",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 8,
        "resaleValue": 3,
        "giftTags": [
            "tool",
            "work",
            "knowledge"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 1,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "learning": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "knowledge"
        ],
        "markets": {
            "central": {
                "id": "learningSlate",
                "nameKey": "item.learningSlate",
                "type": "item",
                "basePrice": 8,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "listeningCone": {
        "id": "listeningCone",
        "nameKey": "item.listeningCone",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 10,
        "resaleValue": 4,
        "giftTags": [
            "tool",
            "work",
            "outdoors"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "instinct": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "outdoors"
        ],
        "markets": {
            "central": {
                "id": "listeningCone",
                "nameKey": "item.listeningCone",
                "type": "item",
                "basePrice": 10,
                "stock": [
                    0,
                    2
                ]
            }
        }
    },
    "forgedPasses": {
        "id": "forgedPasses",
        "nameKey": "item.forgedPasses",
        "category": "equipment",
        "encumbrance": 1,
        "baseValue": 15,
        "resaleValue": 5,
        "giftTags": [
            "tool",
            "work",
            "writing"
        ],
        "giftable": true,
        "consumable": false,
        "equippable": true,
        "origin": "bastion",
        "rarity": 2,
        "effects": {
            "slot": "tool",
            "skillBonuses": {
                "deception": 2
            }
        },
        "tags": [
            "tool",
            "equipment",
            "work",
            "writing"
        ],
        "markets": {
            "central": {
                "id": "forgedPasses",
                "nameKey": "item.forgedPasses",
                "type": "item",
                "basePrice": 15,
                "stock": [
                    0,
                    2
                ]
            }
        }
    }
});
