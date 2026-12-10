"use strict";

[
  {
    "id": "bottle_ledger",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "dealer",
          "smuggler"
        ]
      },
      "b": {
        "occupations": [
          "orderly",
          "pharmacist"
        ]
      }
    },
    "requires": {
      "minDay": 2
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          10
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "keep",
            "next": "names",
            "minutes": 15,
            "effects": {
              "tags": [
                "loyalty",
                "conceal"
              ],
              "relations": {
                "a": {
                  "trust": 5
                }
              }
            },
            "labelKey": "living.bottle_ledger.opening.keep.label",
            "resultKey": "living.bottle_ledger.opening.keep.result"
          },
          {
            "id": "charge",
            "next": "names",
            "minutes": 15,
            "effects": {
              "tokens": 3,
              "tags": [
                "exploit",
                "conceal"
              ],
              "relations": {
                "a": {
                  "trust": 1,
                  "resentment": 2
                }
              },
              "flags": {
                "paid": true
              },
              "tokenTransfers": [
                {
                  "from": "a",
                  "to": "player",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.bottle_ledger.opening.charge.label",
            "resultKey": "living.bottle_ledger.opening.charge.result"
          },
          {
            "id": "refuse",
            "effects": {
              "relations": {
                "a": {
                  "trust": -1
                }
              }
            },
            "labelKey": "living.bottle_ledger.opening.refuse.label",
            "resultKey": "living.bottle_ledger.opening.refuse.result"
          }
        ],
        "titleKey": "living.bottle_ledger.opening.title",
        "textKey": "living.bottle_ledger.opening.text"
      },
      "names": {
        "id": "names",
        "locations": [
          10
        ],
        "present": [
          "a"
        ],
        "delay": [
          1440,
          2880
        ],
        "choices": [
          {
            "id": "ask",
            "next": "ward",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "trust": 2
                }
              },
              "flags": {
                "permission": true
              }
            },
            "labelKey": "living.bottle_ledger.names.ask.label",
            "resultKey": "living.bottle_ledger.names.ask.result"
          },
          {
            "id": "quiet",
            "ending": "discreet_accomplice",
            "effects": {
              "relations": {
                "a": {
                  "affinity": 5,
                  "trust": 6
                }
              },
              "favors": {
                "a": 1
              },
              "tags": [
                "loyalty"
              ]
            },
            "labelKey": "living.bottle_ledger.names.quiet.label",
            "resultKey": "living.bottle_ledger.names.quiet.result"
          }
        ],
        "titleKey": "living.bottle_ledger.names.title",
        "textKey": "living.bottle_ledger.names.text"
      },
      "ward": {
        "id": "ward",
        "locations": [
          3
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "fund",
            "next": "return",
            "minutes": 15,
            "effects": {
              "tokens": -4,
              "relations": {
                "b": {
                  "affinity": 5,
                  "trust": 4
                }
              },
              "tags": [
                "care"
              ],
              "pressure": {
                "medicine": -1
              },
              "days": 3,
              "flags": {
                "soap": true
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "external:wardSoap",
                  "amount": 4
                }
              ]
            },
            "labelKey": "living.bottle_ledger.ward.fund.label",
            "resultKey": "living.bottle_ledger.ward.fund.result"
          },
          {
            "id": "expose",
            "next": "return",
            "minutes": 30,
            "effects": {
              "relations": {
                "b": {
                  "trust": -4
                }
              },
              "tags": [
                "truth"
              ],
              "pressure": {
                "drugs": 1,
                "medicine": 1
              },
              "days": 4,
              "flags": {
                "exposed": true
              }
            },
            "labelKey": "living.bottle_ledger.ward.expose.label",
            "resultKey": "living.bottle_ledger.ward.expose.result"
          },
          {
            "id": "leave",
            "next": "return",
            "effects": {
              "tags": [
                "conceal"
              ],
              "flags": {
                "left": true
              }
            },
            "labelKey": "living.bottle_ledger.ward.leave.label",
            "resultKey": "living.bottle_ledger.ward.leave.result"
          }
        ],
        "titleKey": "living.bottle_ledger.ward.title",
        "textKey": "living.bottle_ledger.ward.text"
      },
      "return": {
        "id": "return",
        "locations": [
          10
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "stay",
            "minutes": 30,
            "ending": "uneasy_friendship",
            "effects": {
              "relations": {
                "a": {
                  "affinity": 4,
                  "trust": 2
                }
              },
              "tags": [
                "loyalty"
              ]
            },
            "labelKey": "living.bottle_ledger.return.stay.label",
            "resultKey": "living.bottle_ledger.return.stay.result"
          },
          {
            "id": "break",
            "ending": "broken_contact",
            "effects": {
              "relations": {
                "a": {
                  "affinity": -4,
                  "trust": -5
                }
              },
              "stats": {
                "stress": 2
              }
            },
            "labelKey": "living.bottle_ledger.return.break.label",
            "resultKey": "living.bottle_ledger.return.break.result"
          }
        ],
        "titleKey": "living.bottle_ledger.return.title",
        "textKey": "living.bottle_ledger.return.text",
        "variants": [
          {
            "requires": {
              "flag": "exposed"
            },
            "textKey": "living.bottle_ledger.return.variant1"
          }
        ]
      }
    },
    "titleKey": "living.bottle_ledger.title"
  },
  {
    "id": "borrowed_coat",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "porter",
          "server",
          "unemployed"
        ]
      },
      "b": {
        "occupations": [
          "vendor",
          "courier"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          9,
          10,
          4
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "accept",
            "next": "owner",
            "effects": {
              "relations": {
                "a": {
                  "affinity": 4
                }
              },
              "flags": {
                "coat": true
              }
            },
            "labelKey": "living.borrowed_coat.opening.accept.label",
            "resultKey": "living.borrowed_coat.opening.accept.result"
          },
          {
            "id": "refuse",
            "effects": {
              "relations": {
                "a": {
                  "respect": 1
                }
              }
            },
            "labelKey": "living.borrowed_coat.opening.refuse.label",
            "resultKey": "living.borrowed_coat.opening.refuse.result"
          }
        ],
        "titleKey": "living.borrowed_coat.opening.title",
        "textKey": "living.borrowed_coat.opening.text"
      },
      "owner": {
        "id": "owner",
        "locations": [
          4
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "return",
            "ending": "returned_owner",
            "effects": {
              "relations": {
                "b": {
                  "affinity": 5,
                  "trust": 4
                },
                "a": {
                  "trust": -3
                }
              },
              "tags": [
                "truth"
              ],
              "flags": {
                "coat": false
              }
            },
            "labelKey": "living.borrowed_coat.owner.return.label",
            "resultKey": "living.borrowed_coat.owner.return.result"
          },
          {
            "id": "buy",
            "ending": "coat_settled",
            "effects": {
              "tokens": -3,
              "relations": {
                "b": {
                  "respect": 3
                },
                "a": {
                  "affinity": 3
                }
              },
              "flags": {
                "coat": false
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "b",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.borrowed_coat.owner.buy.label",
            "resultKey": "living.borrowed_coat.owner.buy.result"
          },
          {
            "id": "deny",
            "ending": "coat_complicity",
            "effects": {
              "relations": {
                "b": {
                  "affinity": -6,
                  "resentment": 5
                },
                "a": {
                  "trust": 4
                }
              },
              "tags": [
                "conceal",
                "loyalty"
              ],
              "flags": {
                "coat": false
              }
            },
            "labelKey": "living.borrowed_coat.owner.deny.label",
            "resultKey": "living.borrowed_coat.owner.deny.result"
          }
        ],
        "titleKey": "living.borrowed_coat.owner.title",
        "textKey": "living.borrowed_coat.owner.text"
      }
    },
    "titleKey": "living.borrowed_coat.title"
  },
  {
    "id": "second_bowl",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "cook",
          "server"
        ]
      },
      "b": {
        "occupations": [
          "porter",
          "orderly",
          "unemployed"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "carry",
            "next": "thanks",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "trust": 4
                }
              },
              "tags": [
                "care",
                "conceal"
              ],
              "flags": {
                "delivery": true
              }
            },
            "labelKey": "living.second_bowl.opening.carry.label",
            "resultKey": "living.second_bowl.opening.carry.result"
          },
          {
            "id": "share",
            "effects": {
              "relations": {
                "a": {
                  "affinity": -3,
                  "respect": 2
                }
              },
              "tags": [
                "truth",
                "care"
              ],
              "rep": {
                "9": 1
              }
            },
            "labelKey": "living.second_bowl.opening.share.label",
            "resultKey": "living.second_bowl.opening.share.result"
          }
        ],
        "titleKey": "living.second_bowl.opening.title",
        "textKey": "living.second_bowl.opening.text"
      },
      "thanks": {
        "id": "thanks",
        "locations": [
          4,
          9,
          10,
          3
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "protect",
            "ending": "shared_food_secret",
            "effects": {
              "relations": {
                "b": {
                  "trust": 6,
                  "affinity": 4
                }
              },
              "tags": [
                "care",
                "conceal"
              ],
              "favors": {
                "b": 1
              }
            },
            "labelKey": "living.second_bowl.thanks.protect.label",
            "resultKey": "living.second_bowl.thanks.protect.result"
          },
          {
            "id": "tell",
            "ending": "food_truth",
            "effects": {
              "relations": {
                "b": {
                  "trust": -4
                },
                "a": {
                  "trust": 3
                }
              },
              "tags": [
                "truth"
              ]
            },
            "labelKey": "living.second_bowl.thanks.tell.label",
            "resultKey": "living.second_bowl.thanks.tell.result"
          }
        ],
        "titleKey": "living.second_bowl.thanks.title",
        "textKey": "living.second_bowl.thanks.text"
      }
    },
    "titleKey": "living.second_bowl.title"
  },
  {
    "id": "quiet_hours",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "porter",
          "blacksmith",
          "mechanic"
        ]
      },
      "b": {
        "occupations": [
          "server",
          "courier"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          10,
          4
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "schedule",
            "next": "arrangement",
            "minutes": 30,
            "effects": {
              "relations": {
                "a": {
                  "affinity": 4
                }
              },
              "tags": [
                "care"
              ],
              "flags": {
                "hours": true
              }
            },
            "labelKey": "living.quiet_hours.opening.schedule.label",
            "resultKey": "living.quiet_hours.opening.schedule.result"
          },
          {
            "id": "silence",
            "next": "arrangement",
            "effects": {
              "relations": {
                "a": {
                  "respect": 3
                }
              },
              "tags": [
                "coerce"
              ],
              "flags": {
                "threat": true
              }
            },
            "labelKey": "living.quiet_hours.opening.silence.label",
            "resultKey": "living.quiet_hours.opening.silence.result"
          },
          {
            "id": "leave",
            "effects": {},
            "labelKey": "living.quiet_hours.opening.leave.label",
            "resultKey": "living.quiet_hours.opening.leave.result"
          }
        ],
        "titleKey": "living.quiet_hours.opening.title",
        "textKey": "living.quiet_hours.opening.text"
      },
      "arrangement": {
        "id": "arrangement",
        "locations": [
          4,
          9,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "work",
            "minutes": 30,
            "ending": "shared_repair",
            "effects": {
              "stats": {
                "fatigue": 5
              },
              "relations": {
                "a": {
                  "affinity": 2
                },
                "b": {
                  "affinity": 5,
                  "trust": 4
                }
              },
              "tags": [
                "care"
              ],
              "favors": {
                "b": 1
              }
            },
            "labelKey": "living.quiet_hours.arrangement.work.label",
            "resultKey": "living.quiet_hours.arrangement.work.result"
          },
          {
            "id": "enforce",
            "ending": "quiet_leak",
            "effects": {
              "relations": {
                "a": {
                  "affinity": 4
                },
                "b": {
                  "affinity": -6,
                  "resentment": 5
                }
              },
              "tags": [
                "coerce"
              ],
              "rep": {
                "10": -1
              }
            },
            "labelKey": "living.quiet_hours.arrangement.enforce.label",
            "resultKey": "living.quiet_hours.arrangement.enforce.result"
          },
          {
            "id": "withdraw",
            "ending": "withdrawn_promise",
            "effects": {
              "relations": {
                "a": {
                  "trust": -4
                },
                "b": {
                  "respect": 2
                }
              }
            },
            "labelKey": "living.quiet_hours.arrangement.withdraw.label",
            "resultKey": "living.quiet_hours.arrangement.withdraw.result"
          }
        ],
        "titleKey": "living.quiet_hours.arrangement.title",
        "textKey": "living.quiet_hours.arrangement.text"
      }
    },
    "titleKey": "living.quiet_hours.title"
  },
  {
    "id": "unsent_letter",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "porter",
          "insectKeeper",
          "server"
        ]
      },
      "b": {
        "occupations": [
          "courier",
          "vendor"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          5,
          7,
          9,
          10
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "faithful",
            "next": "reply",
            "minutes": 30,
            "effects": {
              "relations": {
                "a": {
                  "trust": 5
                }
              },
              "tags": [
                "loyalty"
              ],
              "flags": {
                "faithful": true
              }
            },
            "labelKey": "living.unsent_letter.opening.faithful.label",
            "resultKey": "living.unsent_letter.opening.faithful.result"
          },
          {
            "id": "truth",
            "next": "reply",
            "minutes": 30,
            "effects": {
              "relations": {
                "a": {
                  "trust": -5
                }
              },
              "tags": [
                "truth"
              ],
              "flags": {
                "revealed": true
              }
            },
            "labelKey": "living.unsent_letter.opening.truth.label",
            "resultKey": "living.unsent_letter.opening.truth.result"
          },
          {
            "id": "decline",
            "effects": {},
            "labelKey": "living.unsent_letter.opening.decline.label",
            "resultKey": "living.unsent_letter.opening.decline.result"
          }
        ],
        "titleKey": "living.unsent_letter.opening.title",
        "textKey": "living.unsent_letter.opening.text"
      },
      "reply": {
        "id": "reply",
        "locations": [
          4
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "respect",
            "ending": "privacy_kept",
            "effects": {
              "relations": {
                "a": {
                  "trust": 4
                },
                "b": {
                  "respect": 2
                }
              },
              "tags": [
                "loyalty"
              ]
            },
            "labelKey": "living.unsent_letter.reply.respect.label",
            "resultKey": "living.unsent_letter.reply.respect.result"
          },
          {
            "id": "send",
            "ending": "help_without_permission",
            "effects": {
              "relations": {
                "a": {
                  "affinity": 2,
                  "resentment": 3
                },
                "b": {
                  "trust": 5
                }
              },
              "tags": [
                "care"
              ]
            },
            "labelKey": "living.unsent_letter.reply.send.label",
            "resultKey": "living.unsent_letter.reply.send.result"
          }
        ],
        "titleKey": "living.unsent_letter.reply.title",
        "textKey": "living.unsent_letter.reply.text"
      }
    },
    "titleKey": "living.unsent_letter.title"
  },
  {
    "id": "borrowed_name",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "courier"
        ]
      },
      "b": {
        "occupations": [
          "clerk"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          4
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "sign",
            "next": "office",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "trust": 5
                }
              },
              "tags": [
                "loyalty",
                "conceal"
              ],
              "flags": {
                "signed": true
              }
            },
            "labelKey": "living.borrowed_name.opening.sign.label",
            "resultKey": "living.borrowed_name.opening.sign.result"
          },
          {
            "id": "sell",
            "next": "office",
            "effects": {
              "tokens": 2,
              "tags": [
                "exploit",
                "conceal"
              ],
              "relations": {
                "a": {
                  "respect": 2
                }
              },
              "flags": {
                "signed": true,
                "fee": true
              },
              "tokenTransfers": [
                {
                  "from": "a",
                  "to": "player",
                  "amount": 2
                }
              ]
            },
            "labelKey": "living.borrowed_name.opening.sell.label",
            "resultKey": "living.borrowed_name.opening.sell.result"
          },
          {
            "id": "refuse",
            "effects": {
              "relations": {
                "a": {
                  "trust": -2
                }
              }
            },
            "labelKey": "living.borrowed_name.opening.refuse.label",
            "resultKey": "living.borrowed_name.opening.refuse.result"
          }
        ],
        "titleKey": "living.borrowed_name.opening.title",
        "textKey": "living.borrowed_name.opening.text"
      },
      "office": {
        "id": "office",
        "locations": [
          1
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "admit",
            "next": "return",
            "minutes": 30,
            "effects": {
              "rep": {
                "1": -2
              },
              "relations": {
                "b": {
                  "respect": 3
                }
              },
              "tags": [
                "truth"
              ],
              "flags": {
                "owned": true
              }
            },
            "labelKey": "living.borrowed_name.office.admit.label",
            "resultKey": "living.borrowed_name.office.admit.result"
          },
          {
            "id": "blame",
            "next": "return",
            "minutes": 15,
            "effects": {
              "relations": {
                "b": {
                  "trust": 2
                },
                "a": {
                  "trust": -7,
                  "resentment": 5
                }
              },
              "tags": [
                "truth"
              ],
              "flags": {
                "named": true
              }
            },
            "labelKey": "living.borrowed_name.office.blame.label",
            "resultKey": "living.borrowed_name.office.blame.result"
          },
          {
            "id": "deny",
            "next": "return",
            "effects": {
              "relations": {
                "b": {
                  "trust": -4
                },
                "a": {
                  "trust": 3
                }
              },
              "tags": [
                "conceal"
              ],
              "flags": {
                "denied": true
              }
            },
            "labelKey": "living.borrowed_name.office.deny.label",
            "resultKey": "living.borrowed_name.office.deny.result"
          }
        ],
        "titleKey": "living.borrowed_name.office.title",
        "textKey": "living.borrowed_name.office.text"
      },
      "return": {
        "id": "return",
        "locations": [
          4
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "continue",
            "ending": "compromised_contact",
            "effects": {
              "relations": {
                "a": {
                  "affinity": 4,
                  "trust": 3
                }
              },
              "tags": [
                "loyalty"
              ]
            },
            "labelKey": "living.borrowed_name.return.continue.label",
            "resultKey": "living.borrowed_name.return.continue.result"
          },
          {
            "id": "cut",
            "ending": "name_reclaimed",
            "effects": {
              "relations": {
                "a": {
                  "affinity": -3,
                  "trust": -4
                }
              }
            },
            "labelKey": "living.borrowed_name.return.cut.label",
            "resultKey": "living.borrowed_name.return.cut.result"
          }
        ],
        "titleKey": "living.borrowed_name.return.title",
        "textKey": "living.borrowed_name.return.text"
      }
    },
    "titleKey": "living.borrowed_name.title"
  },
  {
    "id": "witness_shoes",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "vendor",
          "server"
        ]
      },
      "b": {
        "occupations": [
          "guard"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          4,
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "pay",
            "next": "testimony",
            "effects": {
              "tokens": -4,
              "relations": {
                "a": {
                  "trust": 5
                }
              },
              "tags": [
                "care"
              ],
              "flags": {
                "shoes": true
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "a",
                  "amount": 4
                }
              ]
            },
            "labelKey": "living.witness_shoes.opening.pay.label",
            "resultKey": "living.witness_shoes.opening.pay.result"
          },
          {
            "id": "pressure",
            "next": "testimony",
            "effects": {
              "relations": {
                "a": {
                  "trust": -5,
                  "fear": 3
                }
              },
              "tags": [
                "coerce"
              ],
              "flags": {
                "forced": true
              }
            },
            "labelKey": "living.witness_shoes.opening.pressure.label",
            "resultKey": "living.witness_shoes.opening.pressure.result"
          },
          {
            "id": "drop",
            "effects": {},
            "labelKey": "living.witness_shoes.opening.drop.label",
            "resultKey": "living.witness_shoes.opening.drop.result"
          }
        ],
        "titleKey": "living.witness_shoes.opening.title",
        "textKey": "living.witness_shoes.opening.text"
      },
      "testimony": {
        "id": "testimony",
        "locations": [
          1
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "explain",
            "ending": "witness_support_declared",
            "minutes": 30,
            "effects": {
              "relations": {
                "b": {
                  "respect": 3
                },
                "a": {
                  "trust": 3
                }
              },
              "tags": [
                "truth"
              ],
              "rep": {
                "1": 1
              }
            },
            "labelKey": "living.witness_shoes.testimony.explain.label",
            "resultKey": "living.witness_shoes.testimony.explain.result"
          },
          {
            "id": "withdraw",
            "ending": "witness_abandoned",
            "effects": {
              "relations": {
                "a": {
                  "trust": -8,
                  "resentment": 6
                },
                "b": {
                  "affinity": 2
                }
              },
              "tags": [
                "conceal"
              ]
            },
            "labelKey": "living.witness_shoes.testimony.withdraw.label",
            "resultKey": "living.witness_shoes.testimony.withdraw.result"
          }
        ],
        "titleKey": "living.witness_shoes.testimony.title",
        "textKey": "living.witness_shoes.testimony.text"
      }
    },
    "titleKey": "living.witness_shoes.title"
  },
  {
    "id": "shared_key",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "mechanic",
          "repairer"
        ]
      },
      "b": {
        "occupations": [
          "guard"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          8
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "lock",
            "next": "missing",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "trust": 4
                }
              },
              "flags": {
                "clean": true
              },
              "tags": [
                "loyalty"
              ]
            },
            "labelKey": "living.shared_key.opening.lock.label",
            "resultKey": "living.shared_key.opening.lock.result"
          },
          {
            "id": "skim",
            "next": "missing",
            "minutes": 15,
            "effects": {
              "tokens": 3,
              "tags": [
                "exploit",
                "conceal"
              ],
              "flags": {
                "stole": true
              },
              "witnesses": [],
              "tokenTransfers": [
                {
                  "from": "external:unknownBuyer",
                  "to": "player",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.shared_key.opening.skim.label",
            "resultKey": "living.shared_key.opening.skim.result"
          },
          {
            "id": "decline",
            "effects": {},
            "labelKey": "living.shared_key.opening.decline.label",
            "resultKey": "living.shared_key.opening.decline.result"
          }
        ],
        "titleKey": "living.shared_key.opening.title",
        "textKey": "living.shared_key.opening.text"
      },
      "missing": {
        "id": "missing",
        "locations": [
          8
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "repay",
            "next": "settled",
            "requires": {
              "flag": "stole"
            },
            "hidden": true,
            "effects": {
              "tokens": -3,
              "relations": {
                "a": {
                  "trust": -3,
                  "respect": 3
                }
              },
              "tags": [
                "truth"
              ],
              "flags": {
                "confessed": true
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "external:workshopRestitution",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.shared_key.missing.repay.label",
            "resultKey": "living.shared_key.missing.repay.result"
          },
          {
            "id": "cover",
            "next": "settled",
            "effects": {
              "tokens": -4,
              "relations": {
                "a": {
                  "trust": 4
                }
              },
              "tags": [
                "care",
                "conceal"
              ],
              "flags": {
                "covered": true
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "external:workshopReplacement",
                  "amount": 4
                }
              ]
            },
            "labelKey": "living.shared_key.missing.cover.label",
            "resultKey": "living.shared_key.missing.cover.result"
          },
          {
            "id": "report",
            "next": "guard",
            "effects": {
              "relations": {
                "a": {
                  "trust": -4
                }
              },
              "tags": [
                "truth"
              ],
              "flags": {
                "reported": true
              }
            },
            "labelKey": "living.shared_key.missing.report.label",
            "resultKey": "living.shared_key.missing.report.result"
          },
          {
            "id": "deny",
            "next": "settled",
            "effects": {
              "relations": {
                "a": {
                  "trust": -2
                }
              },
              "flags": {
                "denied": true
              },
              "tags": [
                "conceal"
              ]
            },
            "labelKey": "living.shared_key.missing.deny.label",
            "resultKey": "living.shared_key.missing.deny.result"
          }
        ],
        "titleKey": "living.shared_key.missing.title",
        "textKey": "living.shared_key.missing.text"
      },
      "guard": {
        "id": "guard",
        "locations": [
          1
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "limit",
            "ending": "limited_search",
            "minutes": 30,
            "effects": {
              "relations": {
                "b": {
                  "affinity": -2
                },
                "a": {
                  "respect": 3
                }
              },
              "tags": [
                "defy",
                "truth"
              ]
            },
            "labelKey": "living.shared_key.guard.limit.label",
            "resultKey": "living.shared_key.guard.limit.result"
          },
          {
            "id": "cooperate",
            "ending": "search_collaborator",
            "effects": {
              "relations": {
                "b": {
                  "trust": 5
                },
                "a": {
                  "trust": -5
                }
              },
              "tags": [
                "coerce"
              ],
              "rep": {
                "1": 1
              }
            },
            "labelKey": "living.shared_key.guard.cooperate.label",
            "resultKey": "living.shared_key.guard.cooperate.result"
          }
        ],
        "titleKey": "living.shared_key.guard.title",
        "textKey": "living.shared_key.guard.text"
      },
      "settled": {
        "id": "settled",
        "locations": [
          8
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "repair",
            "ending": "careful_trust",
            "minutes": 30,
            "effects": {
              "relations": {
                "a": {
                  "trust": 4,
                  "affinity": 3
                }
              },
              "stats": {
                "fatigue": 3
              },
              "tags": [
                "loyalty"
              ]
            },
            "labelKey": "living.shared_key.settled.repair.label",
            "resultKey": "living.shared_key.settled.repair.result"
          },
          {
            "id": "walk",
            "ending": "key_distance",
            "effects": {},
            "labelKey": "living.shared_key.settled.walk.label",
            "resultKey": "living.shared_key.settled.walk.result"
          }
        ],
        "titleKey": "living.shared_key.settled.title",
        "textKey": "living.shared_key.settled.text"
      }
    },
    "titleKey": "living.shared_key.title"
  },
  {
    "id": "last_joke",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "blacksmith",
          "porter",
          "insectKeeper"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          5,
          7,
          8,
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "redirect",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "affinity": 4
                }
              },
              "stats": {
                "stress": -2
              },
              "tags": [
                "care"
              ]
            },
            "labelKey": "living.last_joke.opening.redirect.label",
            "resultKey": "living.last_joke.opening.redirect.result"
          },
          {
            "id": "mock",
            "effects": {
              "tags": [
                "exploit",
                "coerce"
              ],
              "relations": {
                "a": {
                  "resentment": 3
                }
              }
            },
            "labelKey": "living.last_joke.opening.mock.label",
            "resultKey": "living.last_joke.opening.mock.result"
          },
          {
            "id": "quiet",
            "effects": {},
            "labelKey": "living.last_joke.opening.quiet.label",
            "resultKey": "living.last_joke.opening.quiet.result"
          }
        ],
        "titleKey": "living.last_joke.opening.title",
        "textKey": "living.last_joke.opening.text"
      }
    },
    "titleKey": "living.last_joke.title"
  },
  {
    "id": "friend_uniform",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "guard"
        ]
      },
      "b": {
        "occupations": [
          "porter",
          "courier"
        ]
      }
    },
    "requires": {
      "minDay": 5
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "accept",
            "next": "favor",
            "minutes": 15,
            "effects": {
              "stats": {
                "stress": -3
              },
              "relations": {
                "a": {
                  "affinity": 5,
                  "trust": 2
                }
              },
              "tags": [
                "loyalty"
              ]
            },
            "labelKey": "living.friend_uniform.opening.accept.label",
            "resultKey": "living.friend_uniform.opening.accept.result"
          },
          {
            "id": "wait",
            "effects": {
              "relations": {
                "a": {
                  "respect": 1
                }
              }
            },
            "labelKey": "living.friend_uniform.opening.wait.label",
            "resultKey": "living.friend_uniform.opening.wait.result"
          }
        ],
        "titleKey": "living.friend_uniform.opening.title",
        "textKey": "living.friend_uniform.opening.text"
      },
      "favor": {
        "id": "favor",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "hear",
            "next": "injured",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "trust": 1
                }
              },
              "flags": {
                "hear": true
              }
            },
            "labelKey": "living.friend_uniform.favor.hear.label",
            "resultKey": "living.friend_uniform.favor.hear.result"
          },
          {
            "id": "pressure",
            "next": "injured",
            "effects": {
              "relations": {
                "a": {
                  "trust": 4
                }
              },
              "tags": [
                "loyalty",
                "coerce"
              ],
              "flags": {
                "promised": true
              }
            },
            "labelKey": "living.friend_uniform.favor.pressure.label",
            "resultKey": "living.friend_uniform.favor.pressure.result"
          },
          {
            "id": "refuse",
            "ending": "refused_guard_favor",
            "effects": {
              "relations": {
                "a": {
                  "affinity": -4,
                  "trust": -3
                }
              },
              "tags": [
                "defy"
              ]
            },
            "labelKey": "living.friend_uniform.favor.refuse.label",
            "resultKey": "living.friend_uniform.favor.refuse.result"
          }
        ],
        "titleKey": "living.friend_uniform.favor.title",
        "textKey": "living.friend_uniform.favor.text"
      },
      "injured": {
        "id": "injured",
        "locations": [
          4,
          7,
          9,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "fund",
            "next": "return",
            "effects": {
              "tokens": -4,
              "relations": {
                "b": {
                  "affinity": 5,
                  "trust": 3
                }
              },
              "tags": [
                "care"
              ],
              "flags": {
                "repaid": true
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "b",
                  "amount": 4
                }
              ]
            },
            "labelKey": "living.friend_uniform.injured.fund.label",
            "resultKey": "living.friend_uniform.injured.fund.result"
          },
          {
            "id": "support",
            "next": "return",
            "minutes": 30,
            "effects": {
              "relations": {
                "b": {
                  "trust": 6
                }
              },
              "tags": [
                "truth",
                "care"
              ],
              "flags": {
                "supported": true
              }
            },
            "labelKey": "living.friend_uniform.injured.support.label",
            "resultKey": "living.friend_uniform.injured.support.result"
          },
          {
            "id": "scare",
            "next": "return",
            "effects": {
              "relations": {
                "b": {
                  "affinity": -8,
                  "fear": 5,
                  "resentment": 7
                }
              },
              "tags": [
                "coerce",
                "exploit"
              ],
              "flags": {
                "silenced": true
              }
            },
            "labelKey": "living.friend_uniform.injured.scare.label",
            "resultKey": "living.friend_uniform.injured.scare.result"
          }
        ],
        "titleKey": "living.friend_uniform.injured.title",
        "textKey": "living.friend_uniform.injured.text"
      },
      "return": {
        "id": "return",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "remain",
            "ending": "guard_compromise",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "affinity": 4,
                  "trust": 3
                }
              },
              "tags": [
                "loyalty"
              ]
            },
            "labelKey": "living.friend_uniform.return.remain.label",
            "resultKey": "living.friend_uniform.return.remain.result"
          },
          {
            "id": "leave",
            "ending": "guard_distance",
            "effects": {
              "relations": {
                "a": {
                  "trust": -4
                }
              },
              "tags": [
                "defy"
              ]
            },
            "labelKey": "living.friend_uniform.return.leave.label",
            "resultKey": "living.friend_uniform.return.leave.result"
          }
        ],
        "titleKey": "living.friend_uniform.return.title",
        "textKey": "living.friend_uniform.return.text",
        "variants": [
          {
            "requires": {
              "flag": "silenced"
            },
            "textKey": "living.friend_uniform.return.variant1"
          }
        ]
      }
    },
    "titleKey": "living.friend_uniform.title"
  },
  {
    "id": "bedside_turn",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "orderly"
        ]
      },
      "b": {
        "occupations": [
          "porter",
          "courier",
          "blacksmith",
          "insectKeeper"
        ],
        "at": 3
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          3
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "stay",
            "next": "after",
            "minutes": 30,
            "effects": {
              "stats": {
                "fatigue": 3
              },
              "relations": {
                "a": {
                  "affinity": 5,
                  "trust": 4
                }
              },
              "tags": [
                "care"
              ],
              "flags": {
                "sat": true
              }
            },
            "labelKey": "living.bedside_turn.opening.stay.label",
            "resultKey": "living.bedside_turn.opening.stay.result"
          },
          {
            "id": "paid",
            "next": "after",
            "minutes": 30,
            "effects": {
              "tokens": 2,
              "stats": {
                "fatigue": 3
              },
              "relations": {
                "a": {
                  "trust": 1,
                  "resentment": 2
                }
              },
              "tags": [
                "exploit"
              ],
              "flags": {
                "charged": true
              },
              "tokenTransfers": [
                {
                  "from": "a",
                  "to": "player",
                  "amount": 2
                }
              ]
            },
            "labelKey": "living.bedside_turn.opening.paid.label",
            "resultKey": "living.bedside_turn.opening.paid.result"
          },
          {
            "id": "no",
            "effects": {},
            "labelKey": "living.bedside_turn.opening.no.label",
            "resultKey": "living.bedside_turn.opening.no.result"
          }
        ],
        "titleKey": "living.bedside_turn.opening.title",
        "textKey": "living.bedside_turn.opening.text"
      },
      "after": {
        "id": "after",
        "locations": [
          3
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "return",
            "ending": "bedside_bond",
            "minutes": 30,
            "effects": {
              "relations": {
                "a": {
                  "trust": 5
                },
                "b": {
                  "affinity": 5,
                  "trust": 3
                }
              },
              "stats": {
                "fatigue": 3
              },
              "tags": [
                "care"
              ],
              "favors": {
                "a": 1
              }
            },
            "labelKey": "living.bedside_turn.after.return.label",
            "resultKey": "living.bedside_turn.after.return.result"
          },
          {
            "id": "boundary",
            "ending": "bedside_boundary",
            "effects": {
              "relations": {
                "a": {
                  "respect": 3
                }
              },
              "stats": {
                "stress": 1
              }
            },
            "labelKey": "living.bedside_turn.after.boundary.label",
            "resultKey": "living.bedside_turn.after.boundary.result"
          }
        ],
        "titleKey": "living.bedside_turn.after.title",
        "textKey": "living.bedside_turn.after.text"
      }
    },
    "titleKey": "living.bedside_turn.title"
  },
  {
    "id": "little_stove",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "unemployed",
          "server",
          "porter"
        ]
      },
      "b": {
        "occupations": [
          "mechanic",
          "repairer"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          10,
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "warm",
            "next": "smoke",
            "minutes": 15,
            "effects": {
              "stats": {
                "stress": -3
              },
              "relations": {
                "a": {
                  "affinity": 4
                }
              },
              "tags": [
                "conceal"
              ],
              "flags": {
                "shared": true
              }
            },
            "labelKey": "living.little_stove.opening.warm.label",
            "resultKey": "living.little_stove.opening.warm.result"
          },
          {
            "id": "ask",
            "next": "smoke",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "trust": -1
                }
              },
              "flags": {
                "questioned": true
              }
            },
            "labelKey": "living.little_stove.opening.ask.label",
            "resultKey": "living.little_stove.opening.ask.result"
          },
          {
            "id": "go",
            "effects": {},
            "labelKey": "living.little_stove.opening.go.label",
            "resultKey": "living.little_stove.opening.go.result"
          }
        ],
        "titleKey": "living.little_stove.opening.title",
        "textKey": "living.little_stove.opening.text"
      },
      "smoke": {
        "id": "smoke",
        "locations": [
          8
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "replace",
            "next": "home",
            "minutes": 30,
            "effects": {
              "tokens": -3,
              "relations": {
                "b": {
                  "trust": 3
                }
              },
              "tags": [
                "care"
              ],
              "flags": {
                "replacement": true
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "external:stoveRepair",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.little_stove.smoke.replace.label",
            "resultKey": "living.little_stove.smoke.replace.result"
          },
          {
            "id": "name",
            "next": "home",
            "effects": {
              "relations": {
                "b": {
                  "trust": 4
                },
                "a": {
                  "trust": -6
                }
              },
              "tags": [
                "truth"
              ],
              "flags": {
                "named": true
              }
            },
            "labelKey": "living.little_stove.smoke.name.label",
            "resultKey": "living.little_stove.smoke.name.result"
          },
          {
            "id": "quiet",
            "next": "home",
            "effects": {
              "tags": [
                "conceal"
              ],
              "pressure": {
                "tools": 1
              },
              "days": 3,
              "flags": {
                "quiet": true
              }
            },
            "labelKey": "living.little_stove.smoke.quiet.label",
            "resultKey": "living.little_stove.smoke.quiet.result"
          }
        ],
        "titleKey": "living.little_stove.smoke.title",
        "textKey": "living.little_stove.smoke.text"
      },
      "home": {
        "id": "home",
        "locations": [
          10,
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "explain",
            "ending": "stove_honesty",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "respect": 4,
                  "affinity": 2
                }
              },
              "tags": [
                "truth"
              ]
            },
            "labelKey": "living.little_stove.home.explain.label",
            "resultKey": "living.little_stove.home.explain.result"
          },
          {
            "id": "distance",
            "ending": "stove_distance",
            "effects": {
              "relations": {
                "a": {
                  "affinity": -2
                }
              }
            },
            "labelKey": "living.little_stove.home.distance.label",
            "resultKey": "living.little_stove.home.distance.result"
          }
        ],
        "titleKey": "living.little_stove.home.title",
        "textKey": "living.little_stove.home.text"
      }
    },
    "titleKey": "living.little_stove.title"
  },
  {
    "id": "honest_thief",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "porter",
          "server",
          "myceliumWorker"
        ]
      },
      "b": {
        "occupations": [
          "vendor"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          4,
          7,
          9,
          10
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "listen",
            "next": "claim",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "affinity": 4
                }
              },
              "tags": [
                "care"
              ],
              "flags": {
                "heard": true
              }
            },
            "labelKey": "living.honest_thief.opening.listen.label",
            "resultKey": "living.honest_thief.opening.listen.result"
          },
          {
            "id": "take",
            "next": "claim",
            "effects": {
              "tokens": 2,
              "tags": [
                "exploit",
                "conceal"
              ],
              "relations": {
                "a": {
                  "trust": 2,
                  "resentment": 3
                }
              },
              "flags": {
                "cut": true
              },
              "tokenTransfers": [
                {
                  "from": "a",
                  "to": "player",
                  "amount": 2
                }
              ]
            },
            "labelKey": "living.honest_thief.opening.take.label",
            "resultKey": "living.honest_thief.opening.take.result"
          },
          {
            "id": "leave",
            "effects": {},
            "labelKey": "living.honest_thief.opening.leave.label",
            "resultKey": "living.honest_thief.opening.leave.result"
          }
        ],
        "titleKey": "living.honest_thief.opening.title",
        "textKey": "living.honest_thief.opening.text"
      },
      "claim": {
        "id": "claim",
        "locations": [
          4
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "compensate",
            "ending": "theft_compensated",
            "effects": {
              "tokens": -4,
              "relations": {
                "b": {
                  "trust": 5
                },
                "a": {
                  "affinity": 3
                }
              },
              "tags": [
                "care"
              ],
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "b",
                  "amount": 4
                }
              ]
            },
            "labelKey": "living.honest_thief.claim.compensate.label",
            "resultKey": "living.honest_thief.claim.compensate.result"
          },
          {
            "id": "name",
            "ending": "thief_named",
            "effects": {
              "relations": {
                "b": {
                  "trust": 4
                },
                "a": {
                  "trust": -7,
                  "resentment": 4
                }
              },
              "tags": [
                "truth"
              ]
            },
            "labelKey": "living.honest_thief.claim.name.label",
            "resultKey": "living.honest_thief.claim.name.result"
          },
          {
            "id": "silent",
            "ending": "thief_loyalty",
            "effects": {
              "relations": {
                "a": {
                  "trust": 4
                }
              },
              "tags": [
                "conceal",
                "loyalty"
              ]
            },
            "labelKey": "living.honest_thief.claim.silent.label",
            "resultKey": "living.honest_thief.claim.silent.result"
          }
        ],
        "titleKey": "living.honest_thief.claim.title",
        "textKey": "living.honest_thief.claim.text"
      }
    },
    "titleKey": "living.honest_thief.title"
  },
  {
    "id": "portrait",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "artist"
        ]
      },
      "b": {
        "occupations": [
          "vendor",
          "porter",
          "server"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          4
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "honest",
            "next": "gift",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "respect": 3
                }
              },
              "tags": [
                "truth"
              ],
              "flags": {
                "honest": true
              }
            },
            "labelKey": "living.portrait.opening.honest.label",
            "resultKey": "living.portrait.opening.honest.result"
          },
          {
            "id": "flatter",
            "next": "gift",
            "effects": {
              "relations": {
                "a": {
                  "affinity": 2
                }
              },
              "flags": {
                "flattered": true
              }
            },
            "labelKey": "living.portrait.opening.flatter.label",
            "resultKey": "living.portrait.opening.flatter.result"
          }
        ],
        "titleKey": "living.portrait.opening.title",
        "textKey": "living.portrait.opening.text"
      },
      "gift": {
        "id": "gift",
        "locations": [
          4,
          7,
          9,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "talk",
            "ending": "portrait_conversation",
            "minutes": 15,
            "effects": {
              "relations": {
                "b": {
                  "affinity": 5,
                  "trust": 3
                }
              },
              "stats": {
                "stress": -2
              },
              "tags": [
                "care"
              ]
            },
            "labelKey": "living.portrait.gift.talk.label",
            "resultKey": "living.portrait.gift.talk.result"
          },
          {
            "id": "mock",
            "ending": "portrait_mockery",
            "effects": {
              "relations": {
                "b": {
                  "affinity": -5,
                  "resentment": 4
                }
              },
              "tags": [
                "coerce"
              ]
            },
            "labelKey": "living.portrait.gift.mock.label",
            "resultKey": "living.portrait.gift.mock.result"
          }
        ],
        "titleKey": "living.portrait.gift.title",
        "textKey": "living.portrait.gift.text"
      }
    },
    "titleKey": "living.portrait.title"
  },
  {
    "id": "old_tune",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "cook",
          "server",
          "caretaker"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          9,
          12
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "invent",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "affinity": 5
                }
              },
              "stats": {
                "stress": -4
              },
              "tags": [
                "care"
              ]
            },
            "labelKey": "living.old_tune.opening.invent.label",
            "resultKey": "living.old_tune.opening.invent.result"
          },
          {
            "id": "listen",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "affinity": 2
                }
              },
              "stats": {
                "stress": -2
              }
            },
            "labelKey": "living.old_tune.opening.listen.label",
            "resultKey": "living.old_tune.opening.listen.result"
          }
        ],
        "titleKey": "living.old_tune.opening.title",
        "textKey": "living.old_tune.opening.text"
      }
    },
    "titleKey": "living.old_tune.title"
  },
  {
    "id": "washed_shirt",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "escort"
        ]
      },
      "b": {
        "occupations": [
          "server",
          "vendor"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          10
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "wash",
            "next": "neighbor",
            "minutes": 30,
            "effects": {
              "relations": {
                "a": {
                  "affinity": 5,
                  "trust": 4
                }
              },
              "tags": [
                "care"
              ],
              "flags": {
                "washed": true
              }
            },
            "labelKey": "living.washed_shirt.opening.wash.label",
            "resultKey": "living.washed_shirt.opening.wash.result"
          },
          {
            "id": "private",
            "next": "neighbor",
            "effects": {
              "relations": {
                "a": {
                  "respect": -2
                }
              },
              "flags": {
                "private": true
              }
            },
            "labelKey": "living.washed_shirt.opening.private.label",
            "resultKey": "living.washed_shirt.opening.private.result"
          },
          {
            "id": "pass",
            "effects": {},
            "labelKey": "living.washed_shirt.opening.pass.label",
            "resultKey": "living.washed_shirt.opening.pass.result"
          }
        ],
        "titleKey": "living.washed_shirt.opening.title",
        "textKey": "living.washed_shirt.opening.text"
      },
      "neighbor": {
        "id": "neighbor",
        "locations": [
          4,
          9,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "rules",
            "ending": "shared_line_rules",
            "minutes": 30,
            "effects": {
              "relations": {
                "a": {
                  "trust": 4
                },
                "b": {
                  "respect": 2
                }
              },
              "tags": [
                "truth",
                "care"
              ]
            },
            "labelKey": "living.washed_shirt.neighbor.rules.label",
            "resultKey": "living.washed_shirt.neighbor.rules.result"
          },
          {
            "id": "side",
            "ending": "line_exclusion",
            "effects": {
              "relations": {
                "b": {
                  "affinity": 4
                },
                "a": {
                  "trust": -7,
                  "resentment": 5
                }
              },
              "tags": [
                "coerce"
              ]
            },
            "labelKey": "living.washed_shirt.neighbor.side.label",
            "resultKey": "living.washed_shirt.neighbor.side.result"
          },
          {
            "id": "refuse",
            "ending": "line_boundary",
            "effects": {
              "relations": {
                "b": {
                  "affinity": -2
                }
              },
              "tags": [
                "defy"
              ]
            },
            "labelKey": "living.washed_shirt.neighbor.refuse.label",
            "resultKey": "living.washed_shirt.neighbor.refuse.result"
          }
        ],
        "titleKey": "living.washed_shirt.neighbor.title",
        "textKey": "living.washed_shirt.neighbor.text"
      }
    },
    "titleKey": "living.washed_shirt.title"
  },
  {
    "id": "name_for_grave",
    "family": "relations",
    "cast": {
      "a": {
        "occupations": [
          "caretaker"
        ]
      },
      "b": {
        "occupations": [
          "clerk",
          "secretary"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          12
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "search",
            "next": "registry",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "respect": 3
                }
              },
              "tags": [
                "care"
              ]
            },
            "labelKey": "living.name_for_grave.opening.search.label",
            "resultKey": "living.name_for_grave.opening.search.result"
          },
          {
            "id": "mark",
            "ending": "anonymous_memory",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "affinity": 3
                }
              },
              "tags": [
                "care"
              ]
            },
            "labelKey": "living.name_for_grave.opening.mark.label",
            "resultKey": "living.name_for_grave.opening.mark.result"
          }
        ],
        "titleKey": "living.name_for_grave.opening.title",
        "textKey": "living.name_for_grave.opening.text"
      },
      "registry": {
        "id": "registry",
        "locations": [
          1,
          11
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "uncertain",
            "ending": "uncertainty_preserved",
            "minutes": 15,
            "effects": {
              "relations": {
                "b": {
                  "respect": 2
                },
                "a": {
                  "trust": 3
                }
              },
              "tags": [
                "truth"
              ]
            },
            "labelKey": "living.name_for_grave.registry.uncertain.label",
            "resultKey": "living.name_for_grave.registry.uncertain.result"
          },
          {
            "id": "choose",
            "ending": "borrowed_memorial",
            "effects": {
              "relations": {
                "b": {
                  "affinity": 3
                },
                "a": {
                  "affinity": 2
                }
              },
              "tags": [
                "conceal"
              ]
            },
            "labelKey": "living.name_for_grave.registry.choose.label",
            "resultKey": "living.name_for_grave.registry.choose.result"
          }
        ],
        "titleKey": "living.name_for_grave.registry.title",
        "textKey": "living.name_for_grave.registry.text"
      }
    },
    "titleKey": "living.name_for_grave.title"
  },
  {
    "id": "empty_chair",
    "family": "power",
    "requires": {
      "guardGrade": 2,
      "minDay": 12
    },
    "cast": {
      "a": {
        "occupations": [
          "guard"
        ],
        "minAge": 28
      },
      "b": {
        "occupations": [
          "porter",
          "unemployed",
          "courier"
        ]
      },
      "c": {
        "occupations": [
          "clerk",
          "secretary"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "requires": {
          "guardGrade": 2
        },
        "choices": [
          {
            "id": "target",
            "next": "complaint",
            "effects": {
              "flags": {
                "targeted": true
              },
              "tags": [
                "exploit",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.empty_chair.opening.target.label",
            "resultKey": "living.empty_chair.opening.target.result"
          },
          {
            "id": "rotate",
            "next": "complaint",
            "minutes": 30,
            "effects": {
              "flags": {
                "rotation": true
              },
              "tags": [
                "truth",
                "defy"
              ],
              "relations": {
                "a": {
                  "resentment": 2
                }
              }
            },
            "labelKey": "living.empty_chair.opening.rotate.label",
            "resultKey": "living.empty_chair.opening.rotate.result"
          },
          {
            "id": "refuse",
            "effects": {
              "tags": [
                "defy"
              ],
              "relations": {
                "a": {
                  "trust": -3
                }
              },
              "stats": {
                "stress": 2
              }
            },
            "ending": "declined_authority",
            "labelKey": "living.empty_chair.opening.refuse.label",
            "resultKey": "living.empty_chair.opening.refuse.result"
          }
        ],
        "titleKey": "living.empty_chair.opening.title",
        "textKey": "living.empty_chair.opening.text"
      },
      "complaint": {
        "id": "complaint",
        "locations": [
          10,
          4,
          7
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "record",
            "next": "record",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth"
              ],
              "flags": {
                "complaint": true
              },
              "relations": {
                "b": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.empty_chair.complaint.record.label",
            "resultKey": "living.empty_chair.complaint.record.result"
          },
          {
            "id": "buy",
            "next": "cover",
            "effects": {
              "tokens": -4,
              "flags": {
                "paid_silence": true
              },
              "tags": [
                "conceal"
              ],
              "relations": {
                "b": {
                  "affinity": 1,
                  "trust": -2
                }
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "b",
                  "amount": 4
                }
              ]
            },
            "labelKey": "living.empty_chair.complaint.buy.label",
            "resultKey": "living.empty_chair.complaint.buy.result"
          },
          {
            "id": "dismiss",
            "next": "cover",
            "effects": {
              "flags": {
                "dismissed": true
              },
              "tags": [
                "coerce"
              ],
              "relations": {
                "b": {
                  "trust": -5,
                  "resentment": 5
                }
              }
            },
            "labelKey": "living.empty_chair.complaint.dismiss.label",
            "resultKey": "living.empty_chair.complaint.dismiss.result"
          }
        ],
        "titleKey": "living.empty_chair.complaint.title",
        "textKey": "living.empty_chair.complaint.text",
        "variants": [
          {
            "requires": {
              "flag": "rotation"
            },
            "textKey": "living.empty_chair.complaint.variant1"
          }
        ]
      },
      "record": {
        "id": "record",
        "locations": [
          1,
          11
        ],
        "present": [
          "c"
        ],
        "choices": [
          {
            "id": "sign",
            "next": "reckoning",
            "effects": {
              "flags": {
                "signed": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "c": {
                  "trust": 3
                }
              },
              "rep": {
                "1": -1
              },
              "stats": {
                "stress": 2
              }
            },
            "labelKey": "living.empty_chair.record.sign.label",
            "resultKey": "living.empty_chair.record.sign.result"
          },
          {
            "id": "remove",
            "next": "cover",
            "effects": {
              "flags": {
                "withdrawn": true
              },
              "tags": [
                "conceal"
              ],
              "relations": {
                "c": {
                  "trust": -2
                }
              }
            },
            "labelKey": "living.empty_chair.record.remove.label",
            "resultKey": "living.empty_chair.record.remove.result"
          }
        ],
        "titleKey": "living.empty_chair.record.title",
        "textKey": "living.empty_chair.record.text"
      },
      "cover": {
        "id": "cover",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "take",
            "next": "reckoning",
            "effects": {
              "tokens": 3,
              "flags": {
                "accepted": true
              },
              "tags": [
                "exploit",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 5,
                  "trust": 4
                }
              },
              "tokenTransfers": [
                {
                  "from": "a",
                  "to": "player",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.empty_chair.cover.take.label",
            "resultKey": "living.empty_chair.cover.take.result"
          },
          {
            "id": "stop",
            "next": "reckoning",
            "effects": {
              "flags": {
                "stopped": true
              },
              "tags": [
                "defy"
              ],
              "relations": {
                "a": {
                  "trust": -3
                }
              }
            },
            "labelKey": "living.empty_chair.cover.stop.label",
            "resultKey": "living.empty_chair.cover.stop.result"
          }
        ],
        "titleKey": "living.empty_chair.cover.title",
        "textKey": "living.empty_chair.cover.text"
      },
      "reckoning": {
        "id": "reckoning",
        "locations": [
          4,
          7,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "listen",
            "minutes": 15,
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "b": {
                  "trust": 2,
                  "resentment": -1
                }
              }
            },
            "ending": "rank_and_accountability",
            "labelKey": "living.empty_chair.reckoning.listen.label",
            "resultKey": "living.empty_chair.reckoning.listen.result"
          },
          {
            "id": "walk",
            "effects": {
              "relations": {
                "b": {
                  "trust": -2
                }
              },
              "stats": {
                "stress": 1
              }
            },
            "ending": "other_side_of_desk",
            "labelKey": "living.empty_chair.reckoning.walk.label",
            "resultKey": "living.empty_chair.reckoning.walk.result"
          }
        ],
        "titleKey": "living.empty_chair.reckoning.title",
        "textKey": "living.empty_chair.reckoning.text",
        "variants": [
          {
            "requires": {
              "flag": "signed"
            },
            "textKey": "living.empty_chair.reckoning.variant1"
          }
        ]
      }
    },
    "titleKey": "living.empty_chair.title"
  },
  {
    "id": "weighted_scale",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "vendor"
        ]
      },
      "b": {
        "occupations": [
          "porter",
          "server"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          4
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "share",
            "next": "customer",
            "effects": {
              "tokens": 2,
              "flags": {
                "cut": true
              },
              "tags": [
                "exploit",
                "conceal"
              ],
              "relations": {
                "a": {
                  "trust": 2,
                  "affinity": 2
                }
              },
              "tokenTransfers": [
                {
                  "from": "a",
                  "to": "player",
                  "amount": 2
                }
              ]
            },
            "labelKey": "living.weighted_scale.opening.share.label",
            "resultKey": "living.weighted_scale.opening.share.result"
          },
          {
            "id": "cut",
            "next": "customer",
            "effects": {
              "flags": {
                "cut_thread": true
              },
              "tags": [
                "truth",
                "defy"
              ],
              "relations": {
                "a": {
                  "resentment": 3
                }
              },
              "rep": {
                "4": 1
              }
            },
            "labelKey": "living.weighted_scale.opening.cut.label",
            "resultKey": "living.weighted_scale.opening.cut.result"
          },
          {
            "id": "leave",
            "ending": "unweighed",
            "labelKey": "living.weighted_scale.opening.leave.label",
            "resultKey": "living.weighted_scale.opening.leave.result"
          }
        ],
        "titleKey": "living.weighted_scale.opening.title",
        "textKey": "living.weighted_scale.opening.text"
      },
      "customer": {
        "id": "customer",
        "locations": [
          4,
          7,
          9
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "explain",
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "b": {
                  "trust": 2
                }
              },
              "flags": {
                "told": true
              }
            },
            "ending": "a_measure_known",
            "labelKey": "living.weighted_scale.customer.explain.label",
            "resultKey": "living.weighted_scale.customer.explain.result"
          },
          {
            "id": "pay",
            "effects": {
              "tokens": -3,
              "tags": [
                "care"
              ],
              "relations": {
                "b": {
                  "affinity": 3
                }
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "b",
                  "amount": 3
                }
              ]
            },
            "ending": "extra_portion",
            "labelKey": "living.weighted_scale.customer.pay.label",
            "resultKey": "living.weighted_scale.customer.pay.result"
          },
          {
            "id": "silent",
            "ending": "string_holds",
            "labelKey": "living.weighted_scale.customer.silent.label",
            "resultKey": "living.weighted_scale.customer.silent.result"
          }
        ],
        "titleKey": "living.weighted_scale.customer.title",
        "textKey": "living.weighted_scale.customer.text"
      }
    },
    "titleKey": "living.weighted_scale.title"
  },
  {
    "id": "sealed_list",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "storekeeper",
          "clerk"
        ]
      },
      "b": {
        "occupations": [
          "porter",
          "courier"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          7,
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "buy",
            "next": "delivery",
            "effects": {
              "tokens": -3,
              "flags": {
                "exempt": true
              },
              "tags": [
                "conceal"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                }
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "a",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.sealed_list.opening.buy.label",
            "resultKey": "living.sealed_list.opening.buy.result"
          },
          {
            "id": "copy",
            "next": "delivery",
            "minutes": 15,
            "effects": {
              "flags": {
                "warned": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "trust": -3
                }
              }
            },
            "labelKey": "living.sealed_list.opening.copy.label",
            "resultKey": "living.sealed_list.opening.copy.result"
          },
          {
            "id": "leave",
            "ending": "list_untouched",
            "labelKey": "living.sealed_list.opening.leave.label",
            "resultKey": "living.sealed_list.opening.leave.result"
          }
        ],
        "titleKey": "living.sealed_list.opening.title",
        "textKey": "living.sealed_list.opening.text"
      },
      "delivery": {
        "id": "delivery",
        "locations": [
          4,
          7,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "inspect",
            "minutes": 30,
            "effects": {
              "tags": [
                "care",
                "truth"
              ],
              "pressure": {
                "medicine": 1
              },
              "days": 2,
              "relations": {
                "b": {
                  "trust": 1
                }
              }
            },
            "ending": "half_batch",
            "labelKey": "living.sealed_list.delivery.inspect.label",
            "resultKey": "living.sealed_list.delivery.inspect.result"
          },
          {
            "id": "accept",
            "effects": {
              "tags": [
                "loyalty"
              ],
              "relations": {
                "b": {
                  "affinity": 2
                }
              },
              "pressure": {
                "medicine": -1
              },
              "days": 2
            },
            "ending": "uncertain_supply",
            "labelKey": "living.sealed_list.delivery.accept.label",
            "resultKey": "living.sealed_list.delivery.accept.result"
          }
        ],
        "titleKey": "living.sealed_list.delivery.title",
        "textKey": "living.sealed_list.delivery.text"
      }
    },
    "titleKey": "living.sealed_list.title"
  },
  {
    "id": "burner_receipt",
    "family": "power",
    "requires": {
      "minDay": 6
    },
    "cast": {
      "a": {
        "occupations": [
          "clerk",
          "official"
        ]
      },
      "b": {
        "occupations": [
          "vendor",
          "storekeeper"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          1,
          11
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "copy",
            "next": "trader",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth"
              ],
              "flags": {
                "copies": true
              }
            },
            "labelKey": "living.burner_receipt.opening.copy.label",
            "resultKey": "living.burner_receipt.opening.copy.result"
          },
          {
            "id": "broker",
            "next": "trader",
            "effects": {
              "flags": {
                "broker": true
              },
              "tags": [
                "exploit"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.burner_receipt.opening.broker.label",
            "resultKey": "living.burner_receipt.opening.broker.result"
          },
          {
            "id": "leave",
            "ending": "two_stamps",
            "labelKey": "living.burner_receipt.opening.leave.label",
            "resultKey": "living.burner_receipt.opening.leave.result"
          }
        ],
        "titleKey": "living.burner_receipt.opening.title",
        "textKey": "living.burner_receipt.opening.text"
      },
      "trader": {
        "id": "trader",
        "locations": [
          4,
          7
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "publish",
            "next": "after",
            "effects": {
              "flags": {
                "public": true
              },
              "tags": [
                "truth",
                "defy"
              ],
              "rep": {
                "1": -1,
                "4": 2
              },
              "pressure": {
                "food": 1
              },
              "days": 3
            },
            "labelKey": "living.burner_receipt.trader.publish.label",
            "resultKey": "living.burner_receipt.trader.publish.result"
          },
          {
            "id": "cut",
            "next": "after",
            "requires": {
              "flag": "broker"
            },
            "hidden": true,
            "effects": {
              "tokens": 3,
              "flags": {
                "profit": true
              },
              "tags": [
                "exploit",
                "conceal"
              ],
              "relations": {
                "b": {
                  "affinity": 2
                }
              },
              "tokenTransfers": [
                {
                  "from": "b",
                  "to": "player",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.burner_receipt.trader.cut.label",
            "resultKey": "living.burner_receipt.trader.cut.result"
          },
          {
            "id": "fold",
            "next": "after",
            "effects": {
              "flags": {
                "quiet": true
              },
              "tags": [
                "conceal"
              ]
            },
            "labelKey": "living.burner_receipt.trader.fold.label",
            "resultKey": "living.burner_receipt.trader.fold.result"
          }
        ],
        "titleKey": "living.burner_receipt.trader.title",
        "textKey": "living.burner_receipt.trader.text"
      },
      "after": {
        "id": "after",
        "locations": [
          4,
          7
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "account",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "b": {
                  "trust": 2
                }
              }
            },
            "ending": "numbers_kept",
            "labelKey": "living.burner_receipt.after.account.label",
            "resultKey": "living.burner_receipt.after.account.result"
          },
          {
            "id": "pass",
            "ending": "collection_continues",
            "labelKey": "living.burner_receipt.after.pass.label",
            "resultKey": "living.burner_receipt.after.pass.result"
          }
        ],
        "titleKey": "living.burner_receipt.after.title",
        "textKey": "living.burner_receipt.after.text",
        "variants": [
          {
            "requires": {
              "flag": "public"
            },
            "textKey": "living.burner_receipt.after.variant1"
          }
        ]
      }
    },
    "titleKey": "living.burner_receipt.title"
  },
  {
    "id": "safe_machine",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "blacksmith",
          "mechanic"
        ]
      },
      "b": {
        "occupations": [
          "repairer",
          "mechanic"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          8
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "stop",
            "next": "repair",
            "effects": {
              "flags": {
                "stopped": true
              },
              "tags": [
                "care",
                "defy"
              ],
              "pressure": {
                "tools": 1
              },
              "days": 3,
              "relations": {
                "a": {
                  "resentment": 2
                }
              }
            },
            "labelKey": "living.safe_machine.opening.stop.label",
            "resultKey": "living.safe_machine.opening.stop.result"
          },
          {
            "id": "observe",
            "next": "repair",
            "minutes": 30,
            "effects": {
              "flags": {
                "watched": true
              },
              "tags": [
                "care"
              ],
              "stats": {
                "fatigue": 2
              }
            },
            "labelKey": "living.safe_machine.opening.observe.label",
            "resultKey": "living.safe_machine.opening.observe.result"
          },
          {
            "id": "leave",
            "ending": "running_unwatched",
            "labelKey": "living.safe_machine.opening.leave.label",
            "resultKey": "living.safe_machine.opening.leave.result"
          }
        ],
        "titleKey": "living.safe_machine.opening.title",
        "textKey": "living.safe_machine.opening.text"
      },
      "repair": {
        "id": "repair",
        "locations": [
          8
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "pump",
            "next": "return",
            "effects": {
              "flags": {
                "pump_kept": true
              },
              "tags": [
                "care"
              ],
              "pressure": {
                "tools": 1,
                "water": -1
              },
              "days": 4,
              "relations": {
                "b": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.safe_machine.repair.pump.label",
            "resultKey": "living.safe_machine.repair.pump.result"
          },
          {
            "id": "forge",
            "next": "return",
            "effects": {
              "flags": {
                "forge_first": true
              },
              "tags": [
                "loyalty"
              ],
              "pressure": {
                "tools": -1,
                "water": 1
              },
              "days": 4,
              "relations": {
                "b": {
                  "respect": 1
                }
              }
            },
            "labelKey": "living.safe_machine.repair.forge.label",
            "resultKey": "living.safe_machine.repair.forge.result"
          },
          {
            "id": "inspect",
            "next": "return",
            "minutes": 45,
            "requires": {
              "skill": "mechanics",
              "skillValue": 4
            },
            "effects": {
              "flags": {
                "repaired": true
              },
              "tags": [
                "care"
              ],
              "stats": {
                "fatigue": 5
              },
              "pressure": {
                "tools": -1
              },
              "days": 3,
              "relations": {
                "b": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.safe_machine.repair.inspect.label",
            "resultKey": "living.safe_machine.repair.inspect.result"
          }
        ],
        "titleKey": "living.safe_machine.repair.title",
        "textKey": "living.safe_machine.repair.text"
      },
      "return": {
        "id": "return",
        "locations": [
          8
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "listen",
            "minutes": 15,
            "effects": {
              "relations": {
                "a": {
                  "trust": 2
                }
              },
              "tags": [
                "care"
              ]
            },
            "ending": "costs_heard",
            "labelKey": "living.safe_machine.return.listen.label",
            "resultKey": "living.safe_machine.return.listen.result"
          },
          {
            "id": "justify",
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "resentment": 1
                }
              }
            },
            "ending": "principle_kept",
            "labelKey": "living.safe_machine.return.justify.label",
            "resultKey": "living.safe_machine.return.justify.result"
          }
        ],
        "titleKey": "living.safe_machine.return.title",
        "textKey": "living.safe_machine.return.text"
      }
    },
    "titleKey": "living.safe_machine.title"
  },
  {
    "id": "quarantine_mark",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "orderly",
          "medic"
        ]
      },
      "b": {
        "occupations": [
          "courier",
          "porter",
          "unemployed"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          3
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "correct",
            "next": "street",
            "minutes": 15,
            "effects": {
              "flags": {
                "uncertain": true
              },
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.quarantine_mark.opening.correct.label",
            "resultKey": "living.quarantine_mark.opening.correct.result"
          },
          {
            "id": "seal",
            "next": "street",
            "effects": {
              "flags": {
                "sealed": true
              },
              "tags": [
                "coerce"
              ],
              "relations": {
                "a": {
                  "respect": 1
                }
              },
              "rep": {
                "10": -1
              }
            },
            "labelKey": "living.quarantine_mark.opening.seal.label",
            "resultKey": "living.quarantine_mark.opening.seal.result"
          },
          {
            "id": "leave",
            "ending": "chalk_unread",
            "labelKey": "living.quarantine_mark.opening.leave.label",
            "resultKey": "living.quarantine_mark.opening.leave.result"
          }
        ],
        "titleKey": "living.quarantine_mark.opening.title",
        "textKey": "living.quarantine_mark.opening.text"
      },
      "street": {
        "id": "street",
        "locations": [
          10,
          4,
          7
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "accompany",
            "minutes": 30,
            "effects": {
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "b": {
                  "trust": 4
                }
              },
              "rep": {
                "10": 1
              }
            },
            "ending": "correction_carried",
            "labelKey": "living.quarantine_mark.street.accompany.label",
            "resultKey": "living.quarantine_mark.street.accompany.result"
          },
          {
            "id": "distance",
            "effects": {
              "relations": {
                "b": {
                  "trust": -3
                }
              }
            },
            "ending": "chalk_remains",
            "labelKey": "living.quarantine_mark.street.distance.label",
            "resultKey": "living.quarantine_mark.street.distance.result"
          }
        ],
        "titleKey": "living.quarantine_mark.street.title",
        "textKey": "living.quarantine_mark.street.text"
      }
    },
    "titleKey": "living.quarantine_mark.title"
  },
  {
    "id": "election_table",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "secretary",
          "official",
          "adviser"
        ]
      },
      "b": {
        "occupations": [
          "caretaker",
          "preacher"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          11
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "donate",
            "next": "beds",
            "effects": {
              "tokens": -3,
              "flags": {
                "named": true
              },
              "tags": [
                "care",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 3
                }
              },
              "rep": {
                "11": 1
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "external:bedDonation",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.election_table.opening.donate.label",
            "resultKey": "living.election_table.opening.donate.result"
          },
          {
            "id": "direct",
            "next": "beds",
            "effects": {
              "flags": {
                "direct": true
              },
              "tags": [
                "defy"
              ],
              "relations": {
                "a": {
                  "resentment": 2
                }
              }
            },
            "labelKey": "living.election_table.opening.direct.label",
            "resultKey": "living.election_table.opening.direct.result"
          },
          {
            "id": "refuse",
            "ending": "no_list",
            "labelKey": "living.election_table.opening.refuse.label",
            "resultKey": "living.election_table.opening.refuse.result"
          }
        ],
        "titleKey": "living.election_table.opening.title",
        "textKey": "living.election_table.opening.text"
      },
      "beds": {
        "id": "beds",
        "locations": [
          12
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "work",
            "minutes": 30,
            "effects": {
              "stats": {
                "fatigue": 3
              },
              "tags": [
                "care"
              ],
              "relations": {
                "b": {
                  "affinity": 3
                }
              },
              "hope": 1
            },
            "ending": "beds_stand",
            "labelKey": "living.election_table.beds.work.label",
            "resultKey": "living.election_table.beds.work.result"
          },
          {
            "id": "leave",
            "ending": "blankets_without_you",
            "labelKey": "living.election_table.beds.leave.label",
            "resultKey": "living.election_table.beds.leave.result"
          }
        ],
        "titleKey": "living.election_table.beds.title",
        "textKey": "living.election_table.beds.text"
      }
    },
    "titleKey": "living.election_table.title"
  },
  {
    "id": "borrowed_stamp",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "clerk",
          "secretary"
        ]
      },
      "b": {
        "occupations": [
          "server",
          "unemployed",
          "porter"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          1,
          11
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "stamp",
            "next": "audit",
            "effects": {
              "flags": {
                "stamped": true
              },
              "tags": [
                "conceal",
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.borrowed_stamp.opening.stamp.label",
            "resultKey": "living.borrowed_stamp.opening.stamp.result"
          },
          {
            "id": "ask",
            "next": "audit",
            "effects": {
              "flags": {
                "open_request": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "respect": 1
                }
              }
            },
            "labelKey": "living.borrowed_stamp.opening.ask.label",
            "resultKey": "living.borrowed_stamp.opening.ask.result"
          },
          {
            "id": "untouched",
            "ending": "desk_guarded",
            "labelKey": "living.borrowed_stamp.opening.untouched.label",
            "resultKey": "living.borrowed_stamp.opening.untouched.result"
          }
        ],
        "titleKey": "living.borrowed_stamp.opening.title",
        "textKey": "living.borrowed_stamp.opening.text"
      },
      "audit": {
        "id": "audit",
        "locations": [
          1,
          11
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "own",
            "next": "recipient",
            "requires": {
              "flag": "stamped"
            },
            "hidden": true,
            "effects": {
              "flags": {
                "admitted": true
              },
              "tags": [
                "truth",
                "loyalty"
              ],
              "rep": {
                "11": -2
              },
              "relations": {
                "a": {
                  "trust": 4
                }
              }
            },
            "labelKey": "living.borrowed_stamp.audit.own.label",
            "resultKey": "living.borrowed_stamp.audit.own.result"
          },
          {
            "id": "press",
            "next": "recipient",
            "requires": {
              "flag": "open_request"
            },
            "hidden": true,
            "minutes": 30,
            "effects": {
              "flags": {
                "pressed": true
              },
              "tags": [
                "defy",
                "truth"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.borrowed_stamp.audit.press.label",
            "resultKey": "living.borrowed_stamp.audit.press.result"
          },
          {
            "id": "back",
            "next": "recipient",
            "effects": {
              "flags": {
                "withdrew": true
              },
              "tags": [
                "conceal"
              ],
              "relations": {
                "a": {
                  "trust": -4
                }
              }
            },
            "labelKey": "living.borrowed_stamp.audit.back.label",
            "resultKey": "living.borrowed_stamp.audit.back.result"
          }
        ],
        "titleKey": "living.borrowed_stamp.audit.title",
        "textKey": "living.borrowed_stamp.audit.text",
        "variants": [
          {
            "requires": {
              "flag": "open_request"
            },
            "textKey": "living.borrowed_stamp.audit.variant1"
          }
        ]
      },
      "recipient": {
        "id": "recipient",
        "locations": [
          4,
          7,
          9,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "explain",
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "b": {
                  "trust": 3
                }
              }
            },
            "ending": "shared_paper_trail",
            "labelKey": "living.borrowed_stamp.recipient.explain.label",
            "resultKey": "living.borrowed_stamp.recipient.explain.result"
          },
          {
            "id": "claim",
            "effects": {
              "tags": [
                "exploit"
              ],
              "relations": {
                "b": {
                  "resentment": 2
                }
              },
              "favors": {
                "b": 1
              }
            },
            "ending": "favour_in_ink",
            "labelKey": "living.borrowed_stamp.recipient.claim.label",
            "resultKey": "living.borrowed_stamp.recipient.claim.result"
          }
        ],
        "titleKey": "living.borrowed_stamp.recipient.title",
        "textKey": "living.borrowed_stamp.recipient.text"
      }
    },
    "titleKey": "living.borrowed_stamp.title"
  },
  {
    "id": "confession_copy",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "secretary",
          "clerk"
        ]
      },
      "b": {
        "occupations": [
          "porter",
          "courier",
          "insectKeeper"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          1,
          11
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "restore",
            "next": "witness",
            "minutes": 15,
            "effects": {
              "flags": {
                "restored": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "resentment": 1
                }
              }
            },
            "labelKey": "living.confession_copy.opening.restore.label",
            "resultKey": "living.confession_copy.opening.restore.result"
          },
          {
            "id": "short",
            "next": "witness",
            "effects": {
              "flags": {
                "shortened": true
              },
              "tags": [
                "conceal",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                }
              }
            },
            "labelKey": "living.confession_copy.opening.short.label",
            "resultKey": "living.confession_copy.opening.short.result"
          },
          {
            "id": "leave",
            "ending": "unread_copy",
            "labelKey": "living.confession_copy.opening.leave.label",
            "resultKey": "living.confession_copy.opening.leave.result"
          }
        ],
        "titleKey": "living.confession_copy.opening.title",
        "textKey": "living.confession_copy.opening.text"
      },
      "witness": {
        "id": "witness",
        "locations": [
          4,
          5,
          7,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "own",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "b": {
                  "trust": 3
                }
              },
              "rep": {
                "11": -1
              }
            },
            "ending": "testimony_limited",
            "labelKey": "living.confession_copy.witness.own.label",
            "resultKey": "living.confession_copy.witness.own.result"
          },
          {
            "id": "silence",
            "effects": {
              "relations": {
                "b": {
                  "trust": -3
                }
              }
            },
            "ending": "words_withheld",
            "labelKey": "living.confession_copy.witness.silence.label",
            "resultKey": "living.confession_copy.witness.silence.result"
          }
        ],
        "titleKey": "living.confession_copy.witness.title",
        "textKey": "living.confession_copy.witness.text"
      }
    },
    "titleKey": "living.confession_copy.title"
  },
  {
    "id": "priority_bed",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "medic",
          "orderly"
        ]
      },
      "b": {
        "occupations": [
          "adviser",
          "official"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          3
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "return",
            "next": "promise",
            "effects": {
              "flags": {
                "blanket_back": true
              },
              "tags": [
                "care",
                "defy"
              ],
              "relations": {
                "a": {
                  "respect": 1
                }
              }
            },
            "labelKey": "living.priority_bed.opening.return.label",
            "resultKey": "living.priority_bed.opening.return.result"
          },
          {
            "id": "prepare",
            "next": "promise",
            "minutes": 15,
            "effects": {
              "flags": {
                "prepared": true
              },
              "tags": [
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                }
              }
            },
            "labelKey": "living.priority_bed.opening.prepare.label",
            "resultKey": "living.priority_bed.opening.prepare.result"
          },
          {
            "id": "leave",
            "ending": "bed_reserved",
            "labelKey": "living.priority_bed.opening.leave.label",
            "resultKey": "living.priority_bed.opening.leave.result"
          }
        ],
        "titleKey": "living.priority_bed.opening.title",
        "textKey": "living.priority_bed.opening.text"
      },
      "promise": {
        "id": "promise",
        "locations": [
          11
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "endorse",
            "next": "linen",
            "effects": {
              "flags": {
                "endorsed": true
              },
              "tags": [
                "conceal",
                "loyalty"
              ],
              "relations": {
                "b": {
                  "affinity": 4
                }
              },
              "pressure": {
                "medicine": -1
              },
              "days": 4
            },
            "labelKey": "living.priority_bed.promise.endorse.label",
            "resultKey": "living.priority_bed.promise.endorse.result"
          },
          {
            "id": "facts",
            "next": "linen",
            "effects": {
              "flags": {
                "facts": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "b": {
                  "resentment": 2
                }
              },
              "pressure": {
                "medicine": 1
              },
              "days": 2
            },
            "labelKey": "living.priority_bed.promise.facts.label",
            "resultKey": "living.priority_bed.promise.facts.result"
          }
        ],
        "titleKey": "living.priority_bed.promise.title",
        "textKey": "living.priority_bed.promise.text"
      },
      "linen": {
        "id": "linen",
        "locations": [
          3
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "help",
            "minutes": 30,
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 3
                }
              },
              "stats": {
                "fatigue": 2
              }
            },
            "ending": "hands_not_speech",
            "labelKey": "living.priority_bed.linen.help.label",
            "resultKey": "living.priority_bed.linen.help.result"
          },
          {
            "id": "leave",
            "ending": "politics_at_bedside",
            "labelKey": "living.priority_bed.linen.leave.label",
            "resultKey": "living.priority_bed.linen.leave.result"
          }
        ],
        "titleKey": "living.priority_bed.linen.title",
        "textKey": "living.priority_bed.linen.text"
      }
    },
    "titleKey": "living.priority_bed.title"
  },
  {
    "id": "invisible_overtime",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "storekeeper"
        ]
      },
      "b": {
        "occupations": [
          "porter"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          7
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "count",
            "next": "colleague",
            "minutes": 30,
            "effects": {
              "flags": {
                "counted": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "resentment": 2
                }
              },
              "rep": {
                "7": 1
              }
            },
            "labelKey": "living.invisible_overtime.opening.count.label",
            "resultKey": "living.invisible_overtime.opening.count.result"
          },
          {
            "id": "favour",
            "next": "colleague",
            "effects": {
              "tokens": 2,
              "flags": {
                "favoured": true
              },
              "tags": [
                "exploit",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 3
                }
              },
              "tokenTransfers": [
                {
                  "from": "a",
                  "to": "player",
                  "amount": 2
                }
              ]
            },
            "labelKey": "living.invisible_overtime.opening.favour.label",
            "resultKey": "living.invisible_overtime.opening.favour.result"
          },
          {
            "id": "leave",
            "ending": "hours_unadded",
            "labelKey": "living.invisible_overtime.opening.leave.label",
            "resultKey": "living.invisible_overtime.opening.leave.result"
          }
        ],
        "titleKey": "living.invisible_overtime.opening.title",
        "textKey": "living.invisible_overtime.opening.text"
      },
      "colleague": {
        "id": "colleague",
        "locations": [
          7
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "copy",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "b": {
                  "trust": 3
                }
              }
            },
            "ending": "worker_copy",
            "labelKey": "living.invisible_overtime.colleague.copy.label",
            "resultKey": "living.invisible_overtime.colleague.copy.result"
          },
          {
            "id": "shrug",
            "effects": {
              "relations": {
                "b": {
                  "resentment": 2
                }
              }
            },
            "ending": "hours_left_inside",
            "labelKey": "living.invisible_overtime.colleague.shrug.label",
            "resultKey": "living.invisible_overtime.colleague.shrug.result"
          }
        ],
        "titleKey": "living.invisible_overtime.colleague.title",
        "textKey": "living.invisible_overtime.colleague.text"
      }
    },
    "titleKey": "living.invisible_overtime.title"
  },
  {
    "id": "council_stool",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "servant"
        ]
      },
      "b": {
        "occupations": [
          "adviser",
          "official"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          13
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "remember",
            "next": "petition",
            "minutes": 15,
            "effects": {
              "flags": {
                "heard": true
              },
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.council_stool.opening.remember.label",
            "resultKey": "living.council_stool.opening.remember.result"
          },
          {
            "id": "tip",
            "effects": {
              "tokens": 1,
              "relations": {
                "a": {
                  "affinity": 1
                }
              },
              "tokenTransfers": [
                {
                  "from": "external:councilWork",
                  "to": "player",
                  "amount": 2
                },
                {
                  "from": "player",
                  "to": "a",
                  "amount": 1
                }
              ]
            },
            "ending": "chair_only",
            "labelKey": "living.council_stool.opening.tip.label",
            "resultKey": "living.council_stool.opening.tip.result"
          }
        ],
        "titleKey": "living.council_stool.opening.title",
        "textKey": "living.council_stool.opening.text"
      },
      "petition": {
        "id": "petition",
        "locations": [
          11
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "survey",
            "minutes": 30,
            "effects": {
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "b": {
                  "respect": 2
                }
              },
              "rep": {
                "10": 1
              }
            },
            "ending": "needs_on_map",
            "labelKey": "living.council_stool.petition.survey.label",
            "resultKey": "living.council_stool.petition.survey.result"
          },
          {
            "id": "displace",
            "effects": {
              "tags": [
                "exploit",
                "loyalty"
              ],
              "rep": {
                "10": 1,
                "13": -1
              },
              "relations": {
                "b": {
                  "affinity": 2
                }
              }
            },
            "ending": "priority_swapped",
            "labelKey": "living.council_stool.petition.displace.label",
            "resultKey": "living.council_stool.petition.displace.result"
          },
          {
            "id": "withdraw",
            "ending": "map_unchanged",
            "labelKey": "living.council_stool.petition.withdraw.label",
            "resultKey": "living.council_stool.petition.withdraw.result"
          }
        ],
        "titleKey": "living.council_stool.petition.title",
        "textKey": "living.council_stool.petition.text"
      }
    },
    "titleKey": "living.council_stool.title"
  },
  {
    "id": "grain_of_proof",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "guard"
        ]
      },
      "b": {
        "occupations": [
          "scavenger",
          "courier",
          "porter"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "question",
            "next": "witness",
            "effects": {
              "flags": {
                "doubted": true
              },
              "tags": [
                "truth",
                "defy"
              ],
              "relations": {
                "a": {
                  "resentment": 2
                }
              }
            },
            "labelKey": "living.grain_of_proof.opening.question.label",
            "resultKey": "living.grain_of_proof.opening.question.result"
          },
          {
            "id": "endorse",
            "next": "witness",
            "effects": {
              "flags": {
                "endorsed": true
              },
              "tags": [
                "loyalty",
                "coerce"
              ],
              "relations": {
                "a": {
                  "trust": 3
                }
              },
              "rep": {
                "1": 1
              }
            },
            "labelKey": "living.grain_of_proof.opening.endorse.label",
            "resultKey": "living.grain_of_proof.opening.endorse.result"
          },
          {
            "id": "leave",
            "ending": "ash_on_desk",
            "labelKey": "living.grain_of_proof.opening.leave.label",
            "resultKey": "living.grain_of_proof.opening.leave.result"
          }
        ],
        "titleKey": "living.grain_of_proof.opening.title",
        "textKey": "living.grain_of_proof.opening.text"
      },
      "witness": {
        "id": "witness",
        "locations": [
          2,
          4,
          7,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "distinguish",
            "next": "report",
            "effects": {
              "flags": {
                "accurate": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "b": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.grain_of_proof.witness.distinguish.label",
            "resultKey": "living.grain_of_proof.witness.distinguish.result"
          },
          {
            "id": "erase",
            "next": "report",
            "effects": {
              "flags": {
                "false_alibi": true
              },
              "tags": [
                "conceal",
                "loyalty"
              ],
              "relations": {
                "b": {
                  "affinity": 2
                }
              }
            },
            "labelKey": "living.grain_of_proof.witness.erase.label",
            "resultKey": "living.grain_of_proof.witness.erase.result"
          },
          {
            "id": "back",
            "ending": "coat_only",
            "labelKey": "living.grain_of_proof.witness.back.label",
            "resultKey": "living.grain_of_proof.witness.back.result"
          }
        ],
        "titleKey": "living.grain_of_proof.witness.title",
        "textKey": "living.grain_of_proof.witness.text"
      },
      "report": {
        "id": "report",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "joint",
            "effects": {
              "tags": [
                "loyalty"
              ],
              "relations": {
                "a": {
                  "trust": 1
                }
              },
              "rep": {
                "1": 1
              }
            },
            "ending": "quiet_correction",
            "labelKey": "living.grain_of_proof.report.joint.label",
            "resultKey": "living.grain_of_proof.report.joint.result"
          },
          {
            "id": "public",
            "effects": {
              "tags": [
                "defy",
                "truth"
              ],
              "relations": {
                "a": {
                  "resentment": 4
                }
              },
              "rep": {
                "1": -1,
                "10": 1
              }
            },
            "ending": "contested_record",
            "labelKey": "living.grain_of_proof.report.public.label",
            "resultKey": "living.grain_of_proof.report.public.result"
          }
        ],
        "titleKey": "living.grain_of_proof.report.title",
        "textKey": "living.grain_of_proof.report.text"
      }
    },
    "titleKey": "living.grain_of_proof.title"
  },
  {
    "id": "polite_search",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "guard"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "comply",
            "minutes": 15,
            "effects": {
              "stats": {
                "stress": 1
              },
              "tags": [
                "loyalty"
              ],
              "relations": {
                "a": {
                  "trust": 1
                }
              }
            },
            "ending": "nothing_found",
            "labelKey": "living.polite_search.opening.comply.label",
            "resultKey": "living.polite_search.opening.comply.result"
          },
          {
            "id": "reason",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth",
                "defy"
              ],
              "relations": {
                "a": {
                  "respect": 1,
                  "resentment": 1
                }
              }
            },
            "ending": "reason_requested",
            "labelKey": "living.polite_search.opening.reason.label",
            "resultKey": "living.polite_search.opening.reason.result"
          },
          {
            "id": "flatter",
            "effects": {
              "tags": [
                "conceal",
                "exploit"
              ],
              "relations": {
                "a": {
                  "affinity": 1
                }
              }
            },
            "ending": "politeness_returned",
            "labelKey": "living.polite_search.opening.flatter.label",
            "resultKey": "living.polite_search.opening.flatter.result"
          }
        ],
        "titleKey": "living.polite_search.opening.title",
        "textKey": "living.polite_search.opening.text"
      }
    },
    "titleKey": "living.polite_search.title"
  },
  {
    "id": "price_of_silence",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "preacher",
          "priest"
        ]
      },
      "b": {
        "occupations": [
          "caretaker",
          "server",
          "servant"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          12
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "hear",
            "next": "complaint",
            "effects": {
              "flags": {
                "listen_first": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "respect": 1
                }
              }
            },
            "labelKey": "living.price_of_silence.opening.hear.label",
            "resultKey": "living.price_of_silence.opening.hear.result"
          },
          {
            "id": "promise",
            "next": "complaint",
            "effects": {
              "flags": {
                "silence_promised": true
              },
              "tags": [
                "loyalty",
                "conceal"
              ],
              "relations": {
                "a": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.price_of_silence.opening.promise.label",
            "resultKey": "living.price_of_silence.opening.promise.result"
          },
          {
            "id": "refuse",
            "ending": "not_a_messenger",
            "labelKey": "living.price_of_silence.opening.refuse.label",
            "resultKey": "living.price_of_silence.opening.refuse.result"
          }
        ],
        "titleKey": "living.price_of_silence.opening.title",
        "textKey": "living.price_of_silence.opening.text"
      },
      "complaint": {
        "id": "complaint",
        "locations": [
          9,
          12,
          13
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "support",
            "minutes": 30,
            "effects": {
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "b": {
                  "trust": 4
                },
                "a": {
                  "trust": -2
                }
              },
              "rep": {
                "12": 1
              }
            },
            "ending": "claim_heard",
            "labelKey": "living.price_of_silence.complaint.support.label",
            "resultKey": "living.price_of_silence.complaint.support.result"
          },
          {
            "id": "buy",
            "effects": {
              "tokens": -6,
              "tags": [
                "care",
                "conceal"
              ],
              "relations": {
                "b": {
                  "affinity": 3,
                  "trust": -1
                },
                "a": {
                  "affinity": 3
                }
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "b",
                  "amount": 6
                }
              ]
            },
            "ending": "private_compensation",
            "labelKey": "living.price_of_silence.complaint.buy.label",
            "resultKey": "living.price_of_silence.complaint.buy.result"
          },
          {
            "id": "pressure",
            "effects": {
              "tags": [
                "coerce",
                "loyalty"
              ],
              "relations": {
                "b": {
                  "fear": 3,
                  "resentment": 4
                },
                "a": {
                  "affinity": 3
                }
              }
            },
            "ending": "warm_room_cold_debt",
            "labelKey": "living.price_of_silence.complaint.pressure.label",
            "resultKey": "living.price_of_silence.complaint.pressure.result"
          }
        ],
        "titleKey": "living.price_of_silence.complaint.title",
        "textKey": "living.price_of_silence.complaint.text"
      }
    },
    "titleKey": "living.price_of_silence.title"
  },
  {
    "id": "clean_apron",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "cook"
        ]
      },
      "b": {
        "occupations": [
          "insectKeeper"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "inspect",
            "next": "breeder",
            "minutes": 15,
            "effects": {
              "flags": {
                "checked": true
              },
              "tags": [
                "truth"
              ],
              "pressure": {
                "food": 1
              },
              "days": 2
            },
            "labelKey": "living.clean_apron.opening.inspect.label",
            "resultKey": "living.clean_apron.opening.inspect.result"
          },
          {
            "id": "blame",
            "next": "breeder",
            "effects": {
              "flags": {
                "blamed": true
              },
              "tags": [
                "loyalty",
                "conceal"
              ],
              "relations": {
                "a": {
                  "trust": 3
                }
              },
              "pressure": {
                "food": 1
              },
              "days": 2
            },
            "labelKey": "living.clean_apron.opening.blame.label",
            "resultKey": "living.clean_apron.opening.blame.result"
          },
          {
            "id": "leave",
            "ending": "kitchen_handles_loss",
            "labelKey": "living.clean_apron.opening.leave.label",
            "resultKey": "living.clean_apron.opening.leave.result"
          }
        ],
        "titleKey": "living.clean_apron.opening.title",
        "textKey": "living.clean_apron.opening.text"
      },
      "breeder": {
        "id": "breeder",
        "locations": [
          5
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "shared",
            "next": "settle",
            "effects": {
              "flags": {
                "shared": true
              },
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "b": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.clean_apron.breeder.shared.label",
            "resultKey": "living.clean_apron.breeder.shared.result"
          },
          {
            "id": "pressure",
            "next": "settle",
            "effects": {
              "flags": {
                "supplier_pays": true
              },
              "tags": [
                "coerce"
              ],
              "relations": {
                "b": {
                  "resentment": 4,
                  "fear": 2
                }
              }
            },
            "labelKey": "living.clean_apron.breeder.pressure.label",
            "resultKey": "living.clean_apron.breeder.pressure.result"
          },
          {
            "id": "leave",
            "ending": "dispute_unsettled",
            "labelKey": "living.clean_apron.breeder.leave.label",
            "resultKey": "living.clean_apron.breeder.leave.result"
          }
        ],
        "titleKey": "living.clean_apron.breeder.title",
        "textKey": "living.clean_apron.breeder.text"
      },
      "settle": {
        "id": "settle",
        "locations": [
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "smaller",
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "respect": 1
                }
              },
              "pressure": {
                "food": 1
              },
              "days": 2
            },
            "ending": "thin_equal_portions",
            "labelKey": "living.clean_apron.settle.smaller.label",
            "resultKey": "living.clean_apron.settle.smaller.result"
          },
          {
            "id": "early",
            "effects": {
              "tags": [
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                }
              },
              "pressure": {
                "food": 1
              },
              "days": 2
            },
            "ending": "last_arrivals_lose",
            "labelKey": "living.clean_apron.settle.early.label",
            "resultKey": "living.clean_apron.settle.early.result"
          }
        ],
        "titleKey": "living.clean_apron.settle.title",
        "textKey": "living.clean_apron.settle.text"
      }
    },
    "titleKey": "living.clean_apron.title"
  },
  {
    "id": "mercy_tax",
    "family": "power",
    "cast": {
      "a": {
        "occupations": [
          "guard"
        ]
      },
      "b": {
        "occupations": [
          "courier"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "pay",
            "effects": {
              "tokens": -3,
              "tags": [
                "care",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                },
                "b": {
                  "trust": 3
                }
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "a",
                  "amount": 3
                }
              ]
            },
            "ending": "paid_exception",
            "labelKey": "living.mercy_tax.opening.pay.label",
            "resultKey": "living.mercy_tax.opening.pay.result"
          },
          {
            "id": "object",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth",
                "defy"
              ],
              "relations": {
                "a": {
                  "resentment": 2,
                  "respect": 1
                },
                "b": {
                  "affinity": 1
                }
              }
            },
            "ending": "recorded_refusal",
            "labelKey": "living.mercy_tax.opening.object.label",
            "resultKey": "living.mercy_tax.opening.object.result"
          },
          {
            "id": "pass",
            "ending": "no_exception",
            "labelKey": "living.mercy_tax.opening.pass.label",
            "resultKey": "living.mercy_tax.opening.pass.result"
          }
        ],
        "titleKey": "living.mercy_tax.opening.title",
        "textKey": "living.mercy_tax.opening.text"
      }
    },
    "titleKey": "living.mercy_tax.title"
  },
  {
    "id": "cistern_queue",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "vendor",
          "courier"
        ]
      },
      "b": {
        "occupations": [
          "repairer",
          "mechanic"
        ]
      },
      "c": {
        "occupations": [
          "server",
          "porter"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          4
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "buckets",
            "next": "repair",
            "minutes": 15,
            "effects": {
              "flags": {
                "buckets": true
              },
              "tags": [
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 3
                }
              },
              "pressure": {
                "water": 1
              },
              "days": 2
            },
            "labelKey": "living.cistern_queue.opening.buckets.label",
            "resultKey": "living.cistern_queue.opening.buckets.result"
          },
          {
            "id": "people",
            "next": "repair",
            "minutes": 15,
            "effects": {
              "flags": {
                "people": true
              },
              "tags": [
                "care",
                "defy"
              ],
              "relations": {
                "a": {
                  "resentment": 2
                }
              },
              "rep": {
                "4": 1
              },
              "pressure": {
                "water": 1
              },
              "days": 2
            },
            "labelKey": "living.cistern_queue.opening.people.label",
            "resultKey": "living.cistern_queue.opening.people.result"
          },
          {
            "id": "leave",
            "ending": "queue_without_you",
            "labelKey": "living.cistern_queue.opening.leave.label",
            "resultKey": "living.cistern_queue.opening.leave.result"
          }
        ],
        "titleKey": "living.cistern_queue.opening.title",
        "textKey": "living.cistern_queue.opening.text"
      },
      "repair": {
        "id": "repair",
        "locations": [
          8
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "proper",
            "next": "allocation",
            "effects": {
              "flags": {
                "closed_water": true
              },
              "tags": [
                "care"
              ],
              "pressure": {
                "water": 2
              },
              "days": 2,
              "relations": {
                "b": {
                  "respect": 2
                }
              }
            },
            "labelKey": "living.cistern_queue.repair.proper.label",
            "resultKey": "living.cistern_queue.repair.proper.result"
          },
          {
            "id": "quick",
            "next": "allocation",
            "effects": {
              "flags": {
                "patched_water": true
              },
              "tags": [
                "loyalty"
              ],
              "pressure": {
                "water": -1
              },
              "days": 2,
              "relations": {
                "b": {
                  "trust": -1
                }
              }
            },
            "labelKey": "living.cistern_queue.repair.quick.label",
            "resultKey": "living.cistern_queue.repair.quick.result"
          }
        ],
        "titleKey": "living.cistern_queue.repair.title",
        "textKey": "living.cistern_queue.repair.text"
      },
      "allocation": {
        "id": "allocation",
        "locations": [
          7,
          9,
          10
        ],
        "present": [
          "c"
        ],
        "choices": [
          {
            "id": "carry",
            "next": "after",
            "minutes": 30,
            "effects": {
              "flags": {
                "carried": true
              },
              "stats": {
                "fatigue": 4
              },
              "tags": [
                "care"
              ],
              "relations": {
                "c": {
                  "trust": 3
                }
              },
              "favors": {
                "c": 1
              }
            },
            "labelKey": "living.cistern_queue.allocation.carry.label",
            "resultKey": "living.cistern_queue.allocation.carry.result"
          },
          {
            "id": "pay",
            "next": "after",
            "effects": {
              "tokens": -4,
              "flags": {
                "paid_delivery": true
              },
              "tags": [
                "care"
              ],
              "relations": {
                "c": {
                  "affinity": 2
                }
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "external:waterPortage",
                  "amount": 4
                }
              ]
            },
            "labelKey": "living.cistern_queue.allocation.pay.label",
            "resultKey": "living.cistern_queue.allocation.pay.result"
          },
          {
            "id": "refuse",
            "next": "after",
            "effects": {
              "flags": {
                "no_carry": true
              },
              "relations": {
                "c": {
                  "trust": -2
                }
              }
            },
            "labelKey": "living.cistern_queue.allocation.refuse.label",
            "resultKey": "living.cistern_queue.allocation.refuse.result"
          }
        ],
        "titleKey": "living.cistern_queue.allocation.title",
        "textKey": "living.cistern_queue.allocation.text"
      },
      "after": {
        "id": "after",
        "locations": [
          4
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "accept",
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              },
              "hope": 1
            },
            "ending": "imperfect_queue",
            "labelKey": "living.cistern_queue.after.accept.label",
            "resultKey": "living.cistern_queue.after.accept.result"
          },
          {
            "id": "demand",
            "effects": {
              "tags": [
                "exploit"
              ],
              "relations": {
                "a": {
                  "resentment": 3
                }
              },
              "stats": {
                "thirst": -4
              }
            },
            "ending": "organiser_first",
            "labelKey": "living.cistern_queue.after.demand.label",
            "resultKey": "living.cistern_queue.after.demand.result"
          }
        ],
        "titleKey": "living.cistern_queue.after.title",
        "textKey": "living.cistern_queue.after.text"
      }
    },
    "titleKey": "living.cistern_queue.title"
  },
  {
    "id": "common_rope",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "porter",
          "storekeeper"
        ]
      },
      "b": {
        "occupations": [
          "caretaker"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          7
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "go",
            "next": "vigil",
            "effects": {
              "tags": [
                "loyalty"
              ]
            },
            "labelKey": "living.common_rope.opening.go.label",
            "resultKey": "living.common_rope.opening.go.result"
          },
          {
            "id": "leave",
            "ending": "rope_elsewhere",
            "labelKey": "living.common_rope.opening.leave.label",
            "resultKey": "living.common_rope.opening.leave.result"
          }
        ],
        "titleKey": "living.common_rope.opening.title",
        "textKey": "living.common_rope.opening.text"
      },
      "vigil": {
        "id": "vigil",
        "locations": [
          12
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "help",
            "minutes": 45,
            "effects": {
              "stats": {
                "fatigue": 4
              },
              "tags": [
                "care"
              ],
              "relations": {
                "b": {
                  "trust": 3
                },
                "a": {
                  "trust": 2
                }
              },
              "hope": 1
            },
            "ending": "rope_returned_late",
            "labelKey": "living.common_rope.vigil.help.label",
            "resultKey": "living.common_rope.vigil.help.result"
          },
          {
            "id": "take",
            "effects": {
              "tags": [
                "coerce",
                "loyalty"
              ],
              "relations": {
                "b": {
                  "resentment": 3
                },
                "a": {
                  "affinity": 3
                }
              }
            },
            "ending": "work_before_vigil",
            "labelKey": "living.common_rope.vigil.take.label",
            "resultKey": "living.common_rope.vigil.take.result"
          },
          {
            "id": "wait",
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "b": {
                  "affinity": 2
                },
                "a": {
                  "trust": -1
                }
              }
            },
            "ending": "vigil_before_work",
            "labelKey": "living.common_rope.vigil.wait.label",
            "resultKey": "living.common_rope.vigil.wait.result"
          }
        ],
        "titleKey": "living.common_rope.vigil.title",
        "textKey": "living.common_rope.vigil.text"
      }
    },
    "titleKey": "living.common_rope.title"
  },
  {
    "id": "patched_window",
    "family": "community",
    "requires": {
      "weather": [
        "rain",
        "wind",
        "ash"
      ]
    },
    "cast": {
      "a": {
        "occupations": [
          "caretaker",
          "preacher"
        ]
      },
      "b": {
        "occupations": [
          "repairer",
          "mechanic"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          12
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "share",
            "next": "repair",
            "minutes": 15,
            "effects": {
              "flags": {
                "rotated": true
              },
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "respect": 2
                }
              },
              "hope": 1
            },
            "labelKey": "living.patched_window.opening.share.label",
            "resultKey": "living.patched_window.opening.share.result"
          },
          {
            "id": "earned",
            "next": "repair",
            "effects": {
              "flags": {
                "reserved": true
              },
              "tags": [
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                }
              }
            },
            "labelKey": "living.patched_window.opening.earned.label",
            "resultKey": "living.patched_window.opening.earned.result"
          },
          {
            "id": "leave",
            "ending": "window_waits",
            "labelKey": "living.patched_window.opening.leave.label",
            "resultKey": "living.patched_window.opening.leave.result"
          }
        ],
        "titleKey": "living.patched_window.opening.title",
        "textKey": "living.patched_window.opening.text"
      },
      "repair": {
        "id": "repair",
        "locations": [
          8
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "pay",
            "next": "room",
            "effects": {
              "tokens": -6,
              "flags": {
                "hinge": true
              },
              "tags": [
                "care"
              ],
              "relations": {
                "b": {
                  "trust": 2
                }
              },
              "hope": 1,
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "b",
                  "amount": 6
                }
              ]
            },
            "labelKey": "living.patched_window.repair.pay.label",
            "resultKey": "living.patched_window.repair.pay.result"
          },
          {
            "id": "plate",
            "next": "room",
            "effects": {
              "flags": {
                "sealed": true
              },
              "tags": [
                "care"
              ],
              "relations": {
                "b": {
                  "respect": 1
                }
              }
            },
            "labelKey": "living.patched_window.repair.plate.label",
            "resultKey": "living.patched_window.repair.plate.result"
          },
          {
            "id": "craft",
            "next": "room",
            "requires": {
              "skill": "crafting",
              "skillValue": 4
            },
            "minutes": 45,
            "effects": {
              "flags": {
                "hinge": true
              },
              "stats": {
                "fatigue": 4
              },
              "tags": [
                "care"
              ],
              "relations": {
                "b": {
                  "affinity": 3
                }
              }
            },
            "labelKey": "living.patched_window.repair.craft.label",
            "resultKey": "living.patched_window.repair.craft.result"
          }
        ],
        "titleKey": "living.patched_window.repair.title",
        "textKey": "living.patched_window.repair.text"
      },
      "room": {
        "id": "room",
        "locations": [
          12
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "laugh",
            "effects": {
              "stats": {
                "stress": -3
              },
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "affinity": 3
                }
              }
            },
            "ending": "better_problem",
            "labelKey": "living.patched_window.room.laugh.label",
            "resultKey": "living.patched_window.room.laugh.result"
          },
          {
            "id": "claim",
            "effects": {
              "tags": [
                "exploit"
              ],
              "relations": {
                "a": {
                  "resentment": 2
                }
              }
            },
            "ending": "benefactor_claim",
            "labelKey": "living.patched_window.room.claim.label",
            "resultKey": "living.patched_window.room.claim.result"
          }
        ],
        "titleKey": "living.patched_window.room.title",
        "textKey": "living.patched_window.room.text"
      }
    },
    "titleKey": "living.patched_window.title"
  },
  {
    "id": "mycelium_offcuts",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "myceliumWorker",
          "rondeCutter"
        ]
      },
      "b": {
        "occupations": [
          "porter",
          "server",
          "unemployed"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          6
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "permit",
            "next": "door",
            "minutes": 30,
            "effects": {
              "flags": {
                "recorded": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "respect": 1
                }
              }
            },
            "labelKey": "living.mycelium_offcuts.opening.permit.label",
            "resultKey": "living.mycelium_offcuts.opening.permit.result"
          },
          {
            "id": "smuggle",
            "next": "door",
            "effects": {
              "flags": {
                "quiet": true
              },
              "tags": [
                "conceal",
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.mycelium_offcuts.opening.smuggle.label",
            "resultKey": "living.mycelium_offcuts.opening.smuggle.result"
          },
          {
            "id": "sell",
            "next": "door",
            "effects": {
              "tokens": 3,
              "flags": {
                "sold": true
              },
              "tags": [
                "exploit",
                "conceal"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                }
              },
              "tokenTransfers": [
                {
                  "from": "a",
                  "to": "player",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.mycelium_offcuts.opening.sell.label",
            "resultKey": "living.mycelium_offcuts.opening.sell.result"
          },
          {
            "id": "leave",
            "ending": "offcuts_stay",
            "labelKey": "living.mycelium_offcuts.opening.leave.label",
            "resultKey": "living.mycelium_offcuts.opening.leave.result"
          }
        ],
        "titleKey": "living.mycelium_offcuts.opening.title",
        "textKey": "living.mycelium_offcuts.opening.text"
      },
      "door": {
        "id": "door",
        "locations": [
          10,
          7,
          9
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "repair",
            "next": "stock",
            "minutes": 30,
            "effects": {
              "flags": {
                "helped_door": true
              },
              "tags": [
                "care"
              ],
              "stats": {
                "fatigue": 2
              },
              "relations": {
                "b": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.mycelium_offcuts.door.repair.label",
            "resultKey": "living.mycelium_offcuts.door.repair.result"
          },
          {
            "id": "explain",
            "next": "stock",
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "b": {
                  "trust": 1
                }
              }
            },
            "labelKey": "living.mycelium_offcuts.door.explain.label",
            "resultKey": "living.mycelium_offcuts.door.explain.result"
          },
          {
            "id": "dismiss",
            "next": "stock",
            "effects": {
              "tags": [
                "exploit"
              ],
              "relations": {
                "b": {
                  "resentment": 3
                }
              }
            },
            "labelKey": "living.mycelium_offcuts.door.dismiss.label",
            "resultKey": "living.mycelium_offcuts.door.dismiss.result"
          }
        ],
        "titleKey": "living.mycelium_offcuts.door.title",
        "textKey": "living.mycelium_offcuts.door.text"
      },
      "stock": {
        "id": "stock",
        "locations": [
          6
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "queue",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "a": {
                  "respect": 2
                }
              },
              "hope": 1
            },
            "ending": "offcuts_queue",
            "labelKey": "living.mycelium_offcuts.stock.queue.label",
            "resultKey": "living.mycelium_offcuts.stock.queue.result"
          },
          {
            "id": "circle",
            "effects": {
              "tags": [
                "loyalty",
                "exploit"
              ],
              "relations": {
                "a": {
                  "affinity": 3
                }
              }
            },
            "ending": "friends_first",
            "labelKey": "living.mycelium_offcuts.stock.circle.label",
            "resultKey": "living.mycelium_offcuts.stock.circle.result"
          }
        ],
        "titleKey": "living.mycelium_offcuts.stock.title",
        "textKey": "living.mycelium_offcuts.stock.text"
      }
    },
    "titleKey": "living.mycelium_offcuts.title"
  },
  {
    "id": "escaped_insects",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "insectKeeper"
        ]
      },
      "b": {
        "occupations": [
          "dealer",
          "vendor",
          "smuggler"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          5
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "help",
            "next": "breeding",
            "minutes": 30,
            "effects": {
              "flags": {
                "helped": true
              },
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 3
                }
              },
              "stats": {
                "fatigue": 2
              }
            },
            "labelKey": "living.escaped_insects.opening.help.label",
            "resultKey": "living.escaped_insects.opening.help.result"
          },
          {
            "id": "pocket",
            "next": "buyer",
            "effects": {
              "flags": {
                "taken": true
              },
              "tags": [
                "exploit",
                "conceal"
              ],
              "pressure": {
                "food": 1
              },
              "days": 3,
              "witnesses": []
            },
            "labelKey": "living.escaped_insects.opening.pocket.label",
            "resultKey": "living.escaped_insects.opening.pocket.result"
          },
          {
            "id": "door",
            "minutes": 15,
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "affinity": 1
                }
              }
            },
            "ending": "door_held",
            "labelKey": "living.escaped_insects.opening.door.label",
            "resultKey": "living.escaped_insects.opening.door.result"
          }
        ],
        "titleKey": "living.escaped_insects.opening.title",
        "textKey": "living.escaped_insects.opening.text"
      },
      "breeding": {
        "id": "breeding",
        "locations": [
          5
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "stay",
            "minutes": 15,
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "affinity": 3
                }
              },
              "stats": {
                "stress": -2
              },
              "pressure": {
                "food": -1
              },
              "days": 2
            },
            "ending": "stock_survives",
            "labelKey": "living.escaped_insects.breeding.stay.label",
            "resultKey": "living.escaped_insects.breeding.stay.result"
          },
          {
            "id": "claim",
            "effects": {
              "tags": [
                "exploit"
              ],
              "favors": {
                "a": 1
              },
              "relations": {
                "a": {
                  "resentment": 1
                }
              }
            },
            "ending": "rescue_accounted",
            "labelKey": "living.escaped_insects.breeding.claim.label",
            "resultKey": "living.escaped_insects.breeding.claim.result"
          }
        ],
        "titleKey": "living.escaped_insects.breeding.title",
        "textKey": "living.escaped_insects.breeding.text"
      },
      "buyer": {
        "id": "buyer",
        "locations": [
          4,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "sell",
            "effects": {
              "tokens": 4,
              "tags": [
                "exploit",
                "conceal"
              ],
              "relations": {
                "b": {
                  "affinity": 4,
                  "trust": 2
                }
              },
              "tokenTransfers": [
                {
                  "from": "b",
                  "to": "player",
                  "amount": 4
                }
              ]
            },
            "ending": "quiet_customer",
            "labelKey": "living.escaped_insects.buyer.sell.label",
            "resultKey": "living.escaped_insects.buyer.sell.result"
          },
          {
            "id": "return",
            "minutes": 30,
            "effects": {
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "a": {
                  "trust": -2,
                  "resentment": 1
                },
                "b": {
                  "trust": -1
                }
              }
            },
            "ending": "late_return",
            "labelKey": "living.escaped_insects.buyer.return.label",
            "resultKey": "living.escaped_insects.buyer.return.result"
          }
        ],
        "titleKey": "living.escaped_insects.buyer.title",
        "textKey": "living.escaped_insects.buyer.text"
      }
    },
    "titleKey": "living.escaped_insects.title"
  },
  {
    "id": "feast_salt",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "cook",
          "server"
        ]
      },
      "b": {
        "occupations": [
          "vendor"
        ]
      },
      "c": {
        "occupations": [
          "caretaker",
          "preacher"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "market",
            "next": "spice",
            "effects": {
              "tags": [
                "care"
              ]
            },
            "labelKey": "living.feast_salt.opening.market.label",
            "resultKey": "living.feast_salt.opening.market.result"
          },
          {
            "id": "songs",
            "next": "evening",
            "minutes": 30,
            "effects": {
              "flags": {
                "plain": true
              },
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                }
              },
              "stats": {
                "stress": -1
              }
            },
            "labelKey": "living.feast_salt.opening.songs.label",
            "resultKey": "living.feast_salt.opening.songs.result"
          },
          {
            "id": "decline",
            "ending": "meal_without_you",
            "labelKey": "living.feast_salt.opening.decline.label",
            "resultKey": "living.feast_salt.opening.decline.result"
          }
        ],
        "titleKey": "living.feast_salt.opening.title",
        "textKey": "living.feast_salt.opening.text"
      },
      "spice": {
        "id": "spice",
        "locations": [
          4
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "buy",
            "next": "evening",
            "effects": {
              "tokens": -7,
              "flags": {
                "spice": true
              },
              "tags": [
                "care"
              ],
              "relations": {
                "b": {
                  "affinity": 1
                }
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "b",
                  "amount": 7
                }
              ]
            },
            "labelKey": "living.feast_salt.spice.buy.label",
            "resultKey": "living.feast_salt.spice.buy.result"
          },
          {
            "id": "sponsor",
            "next": "advert",
            "effects": {
              "flags": {
                "sponsor": true,
                "spice": true
              },
              "tags": [
                "loyalty"
              ],
              "relations": {
                "b": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.feast_salt.spice.sponsor.label",
            "resultKey": "living.feast_salt.spice.sponsor.result"
          },
          {
            "id": "plain",
            "next": "evening",
            "effects": {
              "flags": {
                "plain": true
              }
            },
            "labelKey": "living.feast_salt.spice.plain.label",
            "resultKey": "living.feast_salt.spice.plain.result"
          }
        ],
        "titleKey": "living.feast_salt.spice.title",
        "textKey": "living.feast_salt.spice.text"
      },
      "advert": {
        "id": "advert",
        "locations": [
          12
        ],
        "present": [
          "c"
        ],
        "choices": [
          {
            "id": "small",
            "next": "evening",
            "minutes": 15,
            "effects": {
              "flags": {
                "notice_small": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "c": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.feast_salt.advert.small.label",
            "resultKey": "living.feast_salt.advert.small.result"
          },
          {
            "id": "break",
            "next": "evening",
            "effects": {
              "flags": {
                "promise_broken": true
              },
              "tags": [
                "conceal"
              ],
              "relations": {
                "c": {
                  "affinity": 2
                },
                "b": {
                  "trust": -4
                }
              }
            },
            "labelKey": "living.feast_salt.advert.break.label",
            "resultKey": "living.feast_salt.advert.break.result"
          }
        ],
        "titleKey": "living.feast_salt.advert.title",
        "textKey": "living.feast_salt.advert.text"
      },
      "evening": {
        "id": "evening",
        "locations": [
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "stay",
            "minutes": 30,
            "effects": {
              "stats": {
                "stress": -6,
                "hunger": -8
              },
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "affinity": 4
                }
              },
              "hope": 2
            },
            "ending": "ordinary_feast",
            "labelKey": "living.feast_salt.evening.stay.label",
            "resultKey": "living.feast_salt.evening.stay.result"
          },
          {
            "id": "brief",
            "minutes": 15,
            "effects": {
              "stats": {
                "stress": -2
              },
              "relations": {
                "a": {
                  "affinity": 1
                }
              }
            },
            "ending": "a_short_visit",
            "labelKey": "living.feast_salt.evening.brief.label",
            "resultKey": "living.feast_salt.evening.brief.result"
          }
        ],
        "titleKey": "living.feast_salt.evening.title",
        "textKey": "living.feast_salt.evening.text",
        "variants": [
          {
            "requires": {
              "flag": "spice"
            },
            "textKey": "living.feast_salt.evening.variant1"
          }
        ]
      }
    },
    "titleKey": "living.feast_salt.title"
  },
  {
    "id": "missing_bell",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "guard"
        ]
      },
      "b": {
        "occupations": [
          "blacksmith",
          "repairer"
        ]
      },
      "c": {
        "occupations": [
          "caretaker",
          "preacher"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "repair",
            "next": "metal",
            "effects": {
              "tags": [
                "care"
              ]
            },
            "labelKey": "living.missing_bell.opening.repair.label",
            "resultKey": "living.missing_bell.opening.repair.result"
          },
          {
            "id": "blame",
            "next": "keeper",
            "effects": {
              "flags": {
                "blame_first": true
              },
              "tags": [
                "coerce"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.missing_bell.opening.blame.label",
            "resultKey": "living.missing_bell.opening.blame.result"
          },
          {
            "id": "leave",
            "ending": "voices_relay",
            "labelKey": "living.missing_bell.opening.leave.label",
            "resultKey": "living.missing_bell.opening.leave.result"
          }
        ],
        "titleKey": "living.missing_bell.opening.title",
        "textKey": "living.missing_bell.opening.text"
      },
      "keeper": {
        "id": "keeper",
        "locations": [
          12
        ],
        "present": [
          "c"
        ],
        "choices": [
          {
            "id": "take",
            "next": "metal",
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "c": {
                  "trust": 2
                }
              }
            },
            "labelKey": "living.missing_bell.keeper.take.label",
            "resultKey": "living.missing_bell.keeper.take.result"
          },
          {
            "id": "scapegoat",
            "effects": {
              "tags": [
                "coerce",
                "conceal"
              ],
              "relations": {
                "c": {
                  "resentment": 5
                },
                "a": {
                  "affinity": 2
                }
              },
              "hope": -1
            },
            "ending": "name_before_repair",
            "labelKey": "living.missing_bell.keeper.scapegoat.label",
            "resultKey": "living.missing_bell.keeper.scapegoat.result"
          }
        ],
        "titleKey": "living.missing_bell.keeper.title",
        "textKey": "living.missing_bell.keeper.text"
      },
      "metal": {
        "id": "metal",
        "locations": [
          8
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "bell",
            "next": "test",
            "effects": {
              "flags": {
                "repaired": true
              },
              "tags": [
                "care"
              ],
              "pressure": {
                "tools": 1
              },
              "days": 4,
              "relations": {
                "b": {
                  "respect": 2
                }
              }
            },
            "labelKey": "living.missing_bell.metal.bell.label",
            "resultKey": "living.missing_bell.metal.bell.result"
          },
          {
            "id": "relay",
            "next": "test",
            "effects": {
              "flags": {
                "relay": true
              },
              "tags": [
                "loyalty"
              ],
              "relations": {
                "b": {
                  "affinity": 1
                }
              }
            },
            "labelKey": "living.missing_bell.metal.relay.label",
            "resultKey": "living.missing_bell.metal.relay.result"
          }
        ],
        "titleKey": "living.missing_bell.metal.title",
        "textKey": "living.missing_bell.metal.text"
      },
      "test": {
        "id": "test",
        "locations": [
          1
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "record",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              },
              "hope": 1
            },
            "ending": "test_recorded",
            "labelKey": "living.missing_bell.test.record.label",
            "resultKey": "living.missing_bell.test.record.result"
          },
          {
            "id": "leave",
            "ending": "test_finished",
            "labelKey": "living.missing_bell.test.leave.label",
            "resultKey": "living.missing_bell.test.leave.result"
          }
        ],
        "titleKey": "living.missing_bell.test.title",
        "textKey": "living.missing_bell.test.text",
        "variants": [
          {
            "requires": {
              "flag": "repaired"
            },
            "textKey": "living.missing_bell.test.variant1"
          }
        ]
      }
    },
    "titleKey": "living.missing_bell.title"
  },
  {
    "id": "soup_turn",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "server",
          "cook"
        ]
      },
      "b": {
        "occupations": [
          "server",
          "cook"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          9
        ],
        "present": [
          "a",
          "b"
        ],
        "choices": [
          {
            "id": "cleaners",
            "effects": {
              "tags": [
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 3
                },
                "b": {
                  "resentment": 1
                }
              }
            },
            "ending": "workers_share",
            "labelKey": "living.soup_turn.opening.cleaners.label",
            "resultKey": "living.soup_turn.opening.cleaners.result"
          },
          {
            "id": "promise",
            "effects": {
              "tags": [
                "care",
                "loyalty"
              ],
              "relations": {
                "b": {
                  "affinity": 3
                },
                "a": {
                  "resentment": 1
                }
              }
            },
            "ending": "promise_served",
            "labelKey": "living.soup_turn.opening.promise.label",
            "resultKey": "living.soup_turn.opening.promise.result"
          },
          {
            "id": "divide",
            "minutes": 15,
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "respect": 1
                },
                "b": {
                  "respect": 1
                }
              },
              "stats": {
                "fatigue": 1
              }
            },
            "ending": "small_shares",
            "labelKey": "living.soup_turn.opening.divide.label",
            "resultKey": "living.soup_turn.opening.divide.result"
          }
        ],
        "titleKey": "living.soup_turn.opening.title",
        "textKey": "living.soup_turn.opening.text"
      }
    },
    "titleKey": "living.soup_turn.title"
  },
  {
    "id": "night_watch",
    "family": "community",
    "requires": {
      "minDay": 3
    },
    "cast": {
      "a": {
        "occupations": [
          "unemployed",
          "dealer",
          "smuggler"
        ]
      },
      "b": {
        "occupations": [
          "porter",
          "courier"
        ]
      },
      "c": {
        "occupations": [
          "guard"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          10
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "join",
            "next": "caught",
            "minutes": 30,
            "effects": {
              "flags": {
                "joined": true
              },
              "stats": {
                "fatigue": 3
              },
              "tags": [
                "care",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.night_watch.opening.join.label",
            "resultKey": "living.night_watch.opening.join.result"
          },
          {
            "id": "pay",
            "next": "caught",
            "effects": {
              "tokens": -3,
              "flags": {
                "paid_watch": true
              },
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                }
              },
              "tokenTransfers": [
                {
                  "from": "player",
                  "to": "external:nightRelief",
                  "amount": 3
                }
              ]
            },
            "labelKey": "living.night_watch.opening.pay.label",
            "resultKey": "living.night_watch.opening.pay.result"
          },
          {
            "id": "decline",
            "ending": "door_without_watch",
            "labelKey": "living.night_watch.opening.decline.label",
            "resultKey": "living.night_watch.opening.decline.result"
          }
        ],
        "titleKey": "living.night_watch.opening.title",
        "textKey": "living.night_watch.opening.text"
      },
      "caught": {
        "id": "caught",
        "locations": [
          10
        ],
        "present": [
          "a",
          "b"
        ],
        "choices": [
          {
            "id": "question",
            "next": "explanation",
            "minutes": 15,
            "effects": {
              "flags": {
                "heard": true
              },
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "b": {
                  "trust": 2
                },
                "a": {
                  "respect": 1
                }
              }
            },
            "labelKey": "living.night_watch.caught.question.label",
            "resultKey": "living.night_watch.caught.question.result"
          },
          {
            "id": "take",
            "effects": {
              "tokens": 2,
              "tags": [
                "coerce",
                "exploit",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 4,
                  "trust": 3
                },
                "b": {
                  "fear": 4,
                  "resentment": 5
                }
              },
              "hope": -1,
              "tokenTransfers": [
                {
                  "from": "b",
                  "to": "player",
                  "amount": 2
                }
              ]
            },
            "ending": "neighbours_enforcers",
            "labelKey": "living.night_watch.caught.take.label",
            "resultKey": "living.night_watch.caught.take.result"
          },
          {
            "id": "guard",
            "next": "official",
            "effects": {
              "flags": {
                "called_guard": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "trust": -2
                },
                "b": {
                  "fear": 1
                }
              }
            },
            "labelKey": "living.night_watch.caught.guard.label",
            "resultKey": "living.night_watch.caught.guard.result"
          }
        ],
        "titleKey": "living.night_watch.caught.title",
        "textKey": "living.night_watch.caught.text"
      },
      "explanation": {
        "id": "explanation",
        "locations": [
          4,
          7,
          10
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "settle",
            "minutes": 30,
            "effects": {
              "tags": [
                "care",
                "truth"
              ],
              "relations": {
                "b": {
                  "trust": 3
                },
                "a": {
                  "respect": 1
                }
              }
            },
            "ending": "restitution_not_absolution",
            "labelKey": "living.night_watch.explanation.settle.label",
            "resultKey": "living.night_watch.explanation.settle.result"
          },
          {
            "id": "leverage",
            "effects": {
              "tags": [
                "exploit",
                "conceal"
              ],
              "relations": {
                "b": {
                  "fear": 2,
                  "resentment": 2
                }
              },
              "favors": {
                "b": 1
              }
            },
            "ending": "carrier_owes",
            "labelKey": "living.night_watch.explanation.leverage.label",
            "resultKey": "living.night_watch.explanation.leverage.result"
          }
        ],
        "titleKey": "living.night_watch.explanation.title",
        "textKey": "living.night_watch.explanation.text"
      },
      "official": {
        "id": "official",
        "locations": [
          1
        ],
        "present": [
          "c"
        ],
        "choices": [
          {
            "id": "both",
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "c": {
                  "trust": 3
                },
                "a": {
                  "resentment": 3
                }
              },
              "rep": {
                "1": 1
              }
            },
            "ending": "two_complaints",
            "labelKey": "living.night_watch.official.both.label",
            "resultKey": "living.night_watch.official.both.result"
          },
          {
            "id": "withdraw",
            "effects": {
              "tags": [
                "loyalty",
                "conceal"
              ],
              "relations": {
                "c": {
                  "trust": -2
                }
              }
            },
            "ending": "landing_keeps_its_secrets",
            "labelKey": "living.night_watch.official.withdraw.label",
            "resultKey": "living.night_watch.official.withdraw.result"
          }
        ],
        "titleKey": "living.night_watch.official.title",
        "textKey": "living.night_watch.official.text"
      }
    },
    "titleKey": "living.night_watch.title"
  },
  {
    "id": "ronde_manifest",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "scout",
          "rondeRunner",
          "hunter"
        ]
      },
      "b": {
        "occupations": [
          "clerk",
          "storekeeper"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          2
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "record",
            "next": "ledger",
            "minutes": 15,
            "effects": {
              "flags": {
                "account": true
              },
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 3
                }
              }
            },
            "labelKey": "living.ronde_manifest.opening.record.label",
            "resultKey": "living.ronde_manifest.opening.record.result"
          },
          {
            "id": "cover",
            "next": "ledger",
            "effects": {
              "flags": {
                "desertion": true
              },
              "tags": [
                "conceal",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                }
              }
            },
            "labelKey": "living.ronde_manifest.opening.cover.label",
            "resultKey": "living.ronde_manifest.opening.cover.result"
          },
          {
            "id": "listen",
            "minutes": 15,
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "affinity": 1
                }
              }
            },
            "ending": "account_unfiled",
            "labelKey": "living.ronde_manifest.opening.listen.label",
            "resultKey": "living.ronde_manifest.opening.listen.result"
          }
        ],
        "titleKey": "living.ronde_manifest.opening.title",
        "textKey": "living.ronde_manifest.opening.text"
      },
      "ledger": {
        "id": "ledger",
        "locations": [
          1,
          7
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "accident",
            "next": "return",
            "effects": {
              "flags": {
                "accident": true
              },
              "tags": [
                "truth",
                "care"
              ],
              "relations": {
                "b": {
                  "respect": 2
                }
              },
              "rep": {
                "2": -1
              }
            },
            "labelKey": "living.ronde_manifest.ledger.accident.label",
            "resultKey": "living.ronde_manifest.ledger.accident.result"
          },
          {
            "id": "unchanged",
            "next": "return",
            "effects": {
              "flags": {
                "protected_crew": true
              },
              "tags": [
                "conceal",
                "loyalty"
              ],
              "relations": {
                "b": {
                  "trust": 1
                }
              }
            },
            "labelKey": "living.ronde_manifest.ledger.unchanged.label",
            "resultKey": "living.ronde_manifest.ledger.unchanged.result"
          }
        ],
        "titleKey": "living.ronde_manifest.ledger.title",
        "textKey": "living.ronde_manifest.ledger.text"
      },
      "return": {
        "id": "return",
        "locations": [
          2
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "stay",
            "minutes": 15,
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "affinity": 2,
                  "trust": 1
                }
              }
            },
            "ending": "story_not_absolved",
            "labelKey": "living.ronde_manifest.return.stay.label",
            "resultKey": "living.ronde_manifest.return.stay.result"
          },
          {
            "id": "work",
            "ending": "rope_for_next_crew",
            "labelKey": "living.ronde_manifest.return.work.label",
            "resultKey": "living.ronde_manifest.return.work.result"
          }
        ],
        "titleKey": "living.ronde_manifest.return.title",
        "textKey": "living.ronde_manifest.return.text"
      }
    },
    "titleKey": "living.ronde_manifest.title"
  },
  {
    "id": "verrier_story",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "scout",
          "scavenger",
          "hunter"
        ]
      },
      "b": {
        "occupations": [
          "medic",
          "pharmacist"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          2
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "limits",
            "next": "infirmary",
            "minutes": 15,
            "effects": {
              "flags": {
                "precise": true
              },
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "respect": 2
                }
              }
            },
            "labelKey": "living.verrier_story.opening.limits.label",
            "resultKey": "living.verrier_story.opening.limits.result"
          },
          {
            "id": "embellish",
            "next": "infirmary",
            "effects": {
              "flags": {
                "inflated": true
              },
              "tags": [
                "conceal",
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 3
                }
              }
            },
            "labelKey": "living.verrier_story.opening.embellish.label",
            "resultKey": "living.verrier_story.opening.embellish.result"
          },
          {
            "id": "listen",
            "minutes": 15,
            "effects": {
              "stats": {
                "stress": -1
              }
            },
            "ending": "heard_not_filed",
            "labelKey": "living.verrier_story.opening.listen.label",
            "resultKey": "living.verrier_story.opening.listen.result"
          }
        ],
        "titleKey": "living.verrier_story.opening.title",
        "textKey": "living.verrier_story.opening.text"
      },
      "infirmary": {
        "id": "infirmary",
        "locations": [
          3
        ],
        "present": [
          "b"
        ],
        "choices": [
          {
            "id": "qualify",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "b": {
                  "trust": 3
                }
              }
            },
            "ending": "uncertainty_preserved",
            "labelKey": "living.verrier_story.infirmary.qualify.label",
            "resultKey": "living.verrier_story.infirmary.qualify.result"
          },
          {
            "id": "insist",
            "effects": {
              "tags": [
                "conceal"
              ],
              "relations": {
                "b": {
                  "trust": -3
                }
              }
            },
            "ending": "report_rejected",
            "labelKey": "living.verrier_story.infirmary.insist.label",
            "resultKey": "living.verrier_story.infirmary.insist.result"
          }
        ],
        "titleKey": "living.verrier_story.infirmary.title",
        "textKey": "living.verrier_story.infirmary.text"
      }
    },
    "titleKey": "living.verrier_story.title"
  },
  {
    "id": "ignifere_box",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "scavenger",
          "hunter",
          "scout"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          2
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "correct",
            "minutes": 15,
            "effects": {
              "tags": [
                "truth"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              }
            },
            "ending": "lizard_not_fungus",
            "labelKey": "living.ignifere_box.opening.correct.label",
            "resultKey": "living.ignifere_box.opening.correct.result"
          },
          {
            "id": "joke",
            "effects": {
              "tags": [
                "loyalty"
              ],
              "stats": {
                "stress": -2
              },
              "relations": {
                "a": {
                  "affinity": 2
                }
              }
            },
            "ending": "box_story",
            "labelKey": "living.ignifere_box.opening.joke.label",
            "resultKey": "living.ignifere_box.opening.joke.result"
          }
        ],
        "titleKey": "living.ignifere_box.opening.title",
        "textKey": "living.ignifere_box.opening.text"
      }
    },
    "titleKey": "living.ignifere_box.title"
  },
  {
    "id": "sweet_panic",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "vendor"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          4
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "space",
            "minutes": 15,
            "effects": {
              "tags": [
                "care",
                "truth"
              ],
              "relations": {
                "a": {
                  "trust": 2
                }
              },
              "rep": {
                "4": 1
              }
            },
            "ending": "smell_not_proof",
            "labelKey": "living.sweet_panic.opening.space.label",
            "resultKey": "living.sweet_panic.opening.space.result"
          },
          {
            "id": "seize",
            "effects": {
              "tags": [
                "coerce"
              ],
              "relations": {
                "a": {
                  "resentment": 4
                }
              },
              "rep": {
                "4": -1
              }
            },
            "ending": "panic_confiscation",
            "labelKey": "living.sweet_panic.opening.seize.label",
            "resultKey": "living.sweet_panic.opening.seize.result"
          },
          {
            "id": "away",
            "ending": "smell_left_behind",
            "labelKey": "living.sweet_panic.opening.away.label",
            "resultKey": "living.sweet_panic.opening.away.result"
          }
        ],
        "titleKey": "living.sweet_panic.opening.title",
        "textKey": "living.sweet_panic.opening.text"
      }
    },
    "titleKey": "living.sweet_panic.title"
  },
  {
    "id": "dry_corner",
    "family": "community",
    "requires": {
      "weather": [
        "rain",
        "ash"
      ]
    },
    "cast": {
      "a": {
        "occupations": [
          "vendor",
          "courier",
          "porter"
        ]
      },
      "b": {
        "occupations": [
          "server",
          "unemployed",
          "courier"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          4,
          10
        ],
        "present": [
          "a",
          "b"
        ],
        "choices": [
          {
            "id": "parcel",
            "minutes": 15,
            "effects": {
              "tags": [
                "loyalty"
              ],
              "relations": {
                "a": {
                  "affinity": 2
                },
                "b": {
                  "resentment": 1
                }
              }
            },
            "ending": "cargo_dry",
            "labelKey": "living.dry_corner.opening.parcel.label",
            "resultKey": "living.dry_corner.opening.parcel.result"
          },
          {
            "id": "person",
            "minutes": 15,
            "effects": {
              "tags": [
                "care",
                "defy"
              ],
              "relations": {
                "b": {
                  "affinity": 2
                },
                "a": {
                  "resentment": 1
                }
              }
            },
            "ending": "shoulder_dry",
            "labelKey": "living.dry_corner.opening.person.label",
            "resultKey": "living.dry_corner.opening.person.result"
          },
          {
            "id": "hold",
            "minutes": 15,
            "effects": {
              "stats": {
                "fatigue": 2
              },
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "trust": 1
                },
                "b": {
                  "trust": 1
                }
              }
            },
            "ending": "shared_weight",
            "labelKey": "living.dry_corner.opening.hold.label",
            "resultKey": "living.dry_corner.opening.hold.result"
          }
        ],
        "titleKey": "living.dry_corner.opening.title",
        "textKey": "living.dry_corner.opening.text"
      }
    },
    "titleKey": "living.dry_corner.title"
  },
  {
    "id": "lost_spoon",
    "family": "community",
    "cast": {
      "a": {
        "occupations": [
          "cook",
          "server"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          9
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "return",
            "effects": {
              "tags": [
                "care",
                "truth"
              ],
              "relations": {
                "a": {
                  "affinity": 3
                }
              },
              "stats": {
                "stress": -1
              }
            },
            "ending": "spoon_home",
            "labelKey": "living.lost_spoon.opening.return.label",
            "resultKey": "living.lost_spoon.opening.return.result"
          },
          {
            "id": "ransom",
            "effects": {
              "tokens": 1,
              "tags": [
                "exploit"
              ],
              "relations": {
                "a": {
                  "resentment": 3
                }
              },
              "tokenTransfers": [
                {
                  "from": "a",
                  "to": "player",
                  "amount": 1
                }
              ]
            },
            "ending": "small_ransom",
            "labelKey": "living.lost_spoon.opening.ransom.label",
            "resultKey": "living.lost_spoon.opening.ransom.result"
          },
          {
            "id": "quiet",
            "effects": {
              "tags": [
                "care"
              ],
              "stats": {
                "stress": -1
              },
              "witnesses": []
            },
            "ending": "unseen_return",
            "labelKey": "living.lost_spoon.opening.quiet.label",
            "resultKey": "living.lost_spoon.opening.quiet.result"
          }
        ],
        "titleKey": "living.lost_spoon.opening.title",
        "textKey": "living.lost_spoon.opening.text"
      }
    },
    "titleKey": "living.lost_spoon.title"
  },
  {
    "id": "rain_names",
    "family": "community",
    "requires": {
      "weather": [
        "rain"
      ]
    },
    "cast": {
      "a": {
        "occupations": [
          "caretaker",
          "preacher"
        ]
      }
    },
    "stages": {
      "opening": {
        "id": "opening",
        "locations": [
          12
        ],
        "present": [
          "a"
        ],
        "choices": [
          {
            "id": "help",
            "minutes": 30,
            "effects": {
              "tags": [
                "care",
                "truth"
              ],
              "relations": {
                "a": {
                  "trust": 2,
                  "affinity": 2
                }
              },
              "hope": 1,
              "stats": {
                "stress": -2
              }
            },
            "ending": "letters_saved",
            "labelKey": "living.rain_names.opening.help.label",
            "resultKey": "living.rain_names.opening.help.result"
          },
          {
            "id": "dry",
            "minutes": 15,
            "effects": {
              "tags": [
                "care"
              ],
              "relations": {
                "a": {
                  "affinity": 1
                }
              }
            },
            "ending": "board_sheltered",
            "labelKey": "living.rain_names.opening.dry.label",
            "resultKey": "living.rain_names.opening.dry.result"
          }
        ],
        "titleKey": "living.rain_names.opening.title",
        "textKey": "living.rain_names.opening.text"
      }
    },
    "titleKey": "living.rain_names.title"
  }
].forEach(setup.LivingStories.register);
