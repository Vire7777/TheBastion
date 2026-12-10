# Underworld society and household integration, v0.2.073

## Design invariants

The mafia is a faction of actual bastion residents, never a second scripted city. Mission victims and confidants have persistent NPC identities and kin; even those who seem insignificant may later be witnesses or relatives. Effects use existing economy, social ties, player state and EventLedger; player knowledge requires a displayed account, direct encounter or other real testimony. No unnamed secret is taught by just ticking a world day.

## Nightly attendance

`NPC.updateAllLocations` computes the actual night's contact. The bar renders actual present patrons and may place this person among those shown, but does not alter their location. Injured or absent members are not forced into the venue. A non-smuggler must still discover the contact's profession before asking for illegal work; the v072 multistep initiation remains authoritative.

## Workforce

Recruitment converts a vacant nonessential livelihood within the existing population into adult sex work; the original occupation is retained in a capped transition history. The young, the missing and reserved essential staff are not candidates. Households and prior family ties remain intact. The engine checks fresh and loaded populations, tracks vacancies and fills them after a worker dies. The 3-person minimum is a population invariant under ordinary demographic conditions, not a mechanism to resurrect the dead.

## Rivals and agency

Crew members have independent dispositions and tracked friction. The rival is a real other member, connected to the deputy in the social graph. Members may collect funds, argue, assist households, steal and quietly undermine one another. Promotions require an internal support score. Players receive hints, not omniscient leaderboards; the aftermath persists even if ignored.

## Leadership and politics

The shared cash reserve receives actual mission remittances and income from NPC operations. A player boss can delegate one daily order of each type, choose a new deputy and consult the faction's resources. Real money can fund poor families, recoup debts, or pass to an existing Council official to protect living gang members from future Burner selections. Favoritism cannot automatically save someone already named on a published List. Paying for political protection is a recurrent political vulnerability, not a supernatural ability to defy the Burners.

## Auditing

Use the frozen `SOUPIR_BENCHMARK_STANDARD_V1` without alterations. Regressions should compare the exact same seeds, scenario and observation protocol, accounting for both NPC-authored social events and what the player actually hears. Do not count inaccessible gang actions as stories known to the player.

## Scope left for later refinement

A full multi-faction citywide territory simulation, spontaneous coup of the player's position by autonomous gang members, and variable Council elections are **not** claimed here. Those require distinct state and narrative controls to avoid random loss of a 100-day player's agency. Nor are native browser F5 or Android save behavior established by simulated browser storage.
