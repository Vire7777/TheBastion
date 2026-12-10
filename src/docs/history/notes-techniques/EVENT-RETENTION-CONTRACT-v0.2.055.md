# EventLedger short-retention contract — v0.2.055

The canonical retained-record predicate is `setup.EventLedger.canForgetResolvedLife(record, day)`.

1. **First** protect any player-known/diary/task record or any non-allowlisted source.
2. Classify the old record by **actual source and kind**, never by just `source='socialFabric021'`.
3. Apply thresholds only after the event becomes old enough: minor 7, ordinary 18, significant 28 game days (`now - day > ttl`). The clock is measured from the original event but an open case overrides it.
4. Check completion in the owning producer's state, explicit closure tombstone or physical health/rumour state. Missing/unknown closure evidence is NOT permission to erase a story.
5. Check both EventLedger recent ring and archive, and retain the permanent processed ID even after a factual record is erased.

**Known exceptions:** 48-day material-decision timeline; NPC absenteeism may extend a private episode; Burners' removals and major survivor reactions persist permanently. Water/food symptoms must wait for a real repair/withdrawal **and** recovery; a documented biographical sequel must have completed its possible follow-up window. Time needed for these existing story arcs is not shortened merely to meet a small numerical retention target.

**Important remaining limitation:** Events from earlier game versions without identifiable producer status or a terminal marker are deliberately protected instead of guessed resolved. This favors narrative and save integrity over maximal byte savings. Actual story exposure on Android and long sessions requires separate tests.
