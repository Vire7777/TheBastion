# SOUPIR: The Bastion — v0.2.131

Base: **v0.2.130**, complete source archive.

## Expedition Yard — repeatable rare-component scavenging

- New **“Fouiller les rebuts des expéditions”** section at the Expedition Yard.
- Rummaging takes **15 in-game minutes per attempt**, for any character, with **no daily or weekly quota**.
- Recoverable components: **mechanical parts** (`mechanicalParts`), **silent radios** (`radioShell`), and **black-glass telephones** (`deadTelephone`).
- Actual inventory objects; no invented customer, free tokens, or alteration of actual expedition shipments and trader stock.
- Discovery is intentionally much rarer than in the other three districts: **12% of the normal scavenging-success chance**, equivalent to approximately **2–11% per attempt** depending on Observation and Artistic Mind. Conditional distribution among successful discoveries: **50% parts**, **33% radios**, **17% telephones**.
- Searches require being at the actual courtyard passage and can be started between **04:30 and 20:45**, finishing by the yard's **21:00** closing time. Inventory space is required.
- New section and descriptive text translated into **French, English, Spanish and Hungarian**.
- Existing art recipes, ordinary scavenging, real markets, expedition arrivals, save structure and old counters are unchanged. Old saves work without a destructive migration.

## Testing

- 10/10 new automated scenarios; 80/80 targeted plus related regression scenarios.
- Tweego 2.1.1 compiled a playable HTML; 561 JS modules and route audit valid.
- Chromium (isolated in-memory page) confirmed the new yard button, 15-minute time cost, retained repeatability and real inventory grant; existing expedition-art Chromium test also passed.
- General 2750-case suite **not completed**; first 129 cases passed (0 failed) before timeout. This is **not** a full certification.
