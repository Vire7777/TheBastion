# SOUPIR: The Bastion — v0.2.102

## Hotfixes — underworld conversations, recruitment tasks, restaurant clarity

- Fix a runtime `TypeError` in the underworld "what is going on in the network?" conversation: the boss is a legitimate network contact without an ordinary gang-member `resentment` profile. Don't dereference a nonexistent profile or create fake gang membership. Preserve ordinary gang-member responses and 15-minute conversation costs.
- Record a no-deadline open objective as soon as a successful gang introduction grants an audience invitation. Show the genuine route: return to the Lower District bar at/after the invited day, obtain an escort, then visit the boss at home in the Upper District. Reaching the bar alone does not finish the objective; the actual first audience does. Old saves with pending introductions regenerate the missing objective. Obsolete invitations are withdrawn after a boss succession.
- Clarify communal-restaurant meal services (breakfast 06:00–09:00, lunch 11:00–14:00, dinner 17:00–20:00). The existing rules already permitted one meal *per service*, not one per day; no food balance or price adjustments were needed. The Lower District restaurant remains a distinct venue with different rules.
- Add French, English, Spanish and Hungarian UI strings, a focused real-Chromium smoke scenario and 10 regression tests including two actual purchases on the same day.

## Validation scope

See the standalone v0.2.102 QA report for Node/Chromium results, remaining historical test assumptions, simulated browser storage limits, and archive integrity.
