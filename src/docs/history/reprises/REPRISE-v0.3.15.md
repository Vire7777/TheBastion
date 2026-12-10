# SOUPIR: The Bastion — v0.3.15 candidate

Base: v0.3.14, no mechanics or balancing altered.

## Infirmary and recovery clarity

- Existing `injury.treated` was already persisted but invisible; a remaining injury now displays the type of care (`bandage`, `soin profond`, or generic old-save care) in the survival sidebar and infirmary.
- `treatInjuries(amount, kind)` records an optional care kind only for the wounds that were effectively treated; no healing numbers or probabilities were changed.
- Each active injury is followed by an estimated **range of days** under two rest/nutrition scenarios, calculated by running the **real daily recovery formula** on a local copy, including slow-recovery traits. The estimate is explicitly uncertain if recovery cannot be projected, and will not promise a guaranteed cure.
- This status is available from the infirmerie's main screen and treatment modal, and from the sidebar tooltip. Permanent injuries/traits are distinguished from healing wounds.
- Old saves without `careKind` remain compatible; treated injuries simply show a generic care status.

## Bar clarity

- Each of the three drinks now displays its actual, unchanged effects before purchase: intoxication, stress, thirst, 15-minute consumption.
- Warning about blackouts when the resulting intoxication reaches 70 points.
- No new alcohol skill penalty or new economic mechanics.

## Tests

- New `injury-care-visibility-315.test.mjs` regression suite covers drink data, bandaging, deep treatment, remaining active wounds, prognosis, old-save behavior, four languages, and the actual infirmary payment path.
- Full general suite remains a separate certification gate.
