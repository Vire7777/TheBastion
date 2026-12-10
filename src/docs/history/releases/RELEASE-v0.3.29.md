# SOUPIR: The Bastion — v0.3.29

Source: official v0.3.28. UI-only fix to inventory item hint clipping.

- Item descriptions on hover or keyboard focus now appear in a body-level floating tooltip, outside the inventory scroll container.
- Placement is clamped to the visible viewport, flips above the anchor when needed, and responds to scrolling and resizing.
- The separate ⓘ information button retains its inline, accessible disclosure on touch screens.
- Non-inventory skill tooltips are unchanged.
- No item, translation, recipe, skill, save schema, or gameplay state changes.
