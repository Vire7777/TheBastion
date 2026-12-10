# Career benefits and audit valuation

This document is the audit contract for benefits that do not appear directly in a career's token wage. A career comparison must not rank jobs from pay alone: food, water, discounts, training, restricted learning material and access privileges can materially change a Newcomer's survival and long-term progression.

## Universal career benefits

All stable careers use the shared `setup.Careers` benefit layer unless their own career code explicitly overrides the reward package.

- **Work rewards in kind:** rations and water issued by a shift are recorded separately from cash wages. When an audit needs a token-equivalent, value only units actually received/used at their contemporaneous replacement price; never pretend an unused ration is cash in hand.
- **District employee discount:** after 3 completed shifts in the active career's district, buying discounts are grade 0–4 = **3%, 5%, 7%, 9%, 10%**. Selling bonuses use the same local rate capped at **8%**. Audits should report the active rate and, when transaction detail is available, the **realized** saving/bonus rather than a hypothetical maximum.
- **Career progression:** work XP, promotion access and the ability to develop skills on the job are progression benefits and should be reported alongside money rather than converted to arbitrary tokens.

## Career-specific privileges

The table below mirrors `setup.Careers.LEARNING_PROFILES`. Grade numbers are the internal grades used by the career system (0 is the entry grade).

| Career | Grades | Privilege | Audit interpretation |
| --- | --- | --- | --- |
| Market | 1–4 | Market ledger | Restricted learning/information access; record availability and actual use, no invented cash value. |
| Courier | 1–2 | Route maps | Information/navigation access; record unlock/use separately. |
| Forge | 0–4 | Forge water | Hydration benefit during forge work; record separately from wage. |
| Forge | 1–4 | Workshop manuals | Restricted learning access; record books actually used. |
| Repair | 0–4 | Workshop manuals | Restricted learning access from entry grade; record books actually used. |
| Insect Works | 1–3 | Insect manuals | Restricted learning access; record actual use. |
| Mycelium Press | 1–4 | Mycelium notes | Restricted learning access; record actual use. |
| Mycelium Press | 2–4 | Press notes | Additional specialist learning access. |
| Ronde Cutter | 1–4 | Mycelium notes | Restricted learning access; record actual use. |
| Communal Kitchen | 1–4 | Kitchen texts | Restricted learning access; record actual use. |
| Restaurant Stores | 0–4 | Stores texts | Restricted learning access from entry grade; record actual use. |
| Warehouse Handling | 1–4 | Warehouse salvage material | Restricted learning/information access. |
| Warehouse Records | 1–4 | Warehouse records | Restricted learning/information access. |
| Infirmary Care | 1–4 | Medical texts | Restricted learning access. |
| Infirmary Pharmacy | 0–4 | Medical texts | Restricted learning access from entry grade. |
| Guard | 0–3 | Training-room access | Physical/combat training access. |
| Guard | 0–3 | **Free training** | Each training session actually taken saves the normal **4-token** fee; it still consumes the real 90 minutes and survival costs. |
| Guard | 2–3 | Route maps | Information/navigation access; record unlock/use separately. |

## Infirmary staff privileges (v0.3.88)

- Care wages are 8/11/14/17/22 tokens as of v0.3.89. No guaranteed free ration or ordinary water flask per shift. The shared wage-substitution mechanism can still replace a paid token with a provision; report that as substitution, not a bonus.
- Both active infirmary careers receive the existing dressing tariff (normally 1 token), half of the previous staff deep-care tariff (normally 3 tokens, rounded after existing price modifiers), a 1-token recovery bed, and 30% off a new rescue invoice (rounded to the nearest token). Eligibility and world-day tariff are captured at collapse, not at discharge. Existing invoices, deadlines, treatment limits and rescue limits are unchanged.
- Care only: a normal flask of mycelium water for each new grade after recruitment, up to four gifts. A full bag uses the existing infirmary reward queue. A grade already rewarded is not rewarded again after resignation or reload. No retroactive gifts or rewards for skill-level gains; no extra pharmacy promotion gift.
- Record flasks received and queued separately from cash wages, actual treatment costs and rescue invoice savings. Do not equate mycelium water with ordinary drinking water. Pharmacy wages and ration entitlement are unchanged.

## Council investigator privileges

Council investigation is not a normal daily-shift career, so its privileges are tracked separately from `LEARNING_PROFILES`.

| Display grade | Privilege |
| --- | --- |
| Assistant investigator (G1) | One free Council-library loan every 14 days. |
| District investigator (G2) | No new non-cash privilege; advanced cases pay a closure bonus. |
| Inspector (G3) | Archive clearance level 2. |
| Senior inspector (G4) | Archive clearance level 3 and permanent Upper District access. |

Advanced-case closure bonuses are cash compensation, not fringe benefits: **18 / 28 / 42 tokens for grades 2 / 3 / 4** in v0.1.148+.

## Required fields for career balance audits

A comparative audit should report, where the career supports them:

1. survival, collapses, injuries and expulsions;
2. cash wage/closure income and final tokens;
3. work time and cash income per hour;
4. rations/water received in kind;
5. grade, standing and promotions;
6. active local discount at snapshots and realized discount savings when transaction detail is available;
7. active career-specific privileges;
8. training sessions, including **free-training sessions and the exact 4-token fee avoided per session**;
9. books/learning sessions, including sessions using career-restricted books;
10. categorical access perks (route maps, archive clearance, permanent district access) without inventing a token value.

The goal is to avoid both errors: treating a Guard's free training as worthless, or assigning a fictional token price to institutional access that was never actually used.

## Routine investigation cash payment

Grade-1 desk cases pay no tokens for investigative attempts. Closing a case pays 20 tokens, doubled to 40 when its conclusion is correct. The existing apple dispute remains a moral choice: both conclusions are accepted, and the merchant's separate 4-token payment remains. Previously earned tokens are not reclaimed. Advanced investigation payments are unchanged.

## Underworld pit supervisor (v0.2.079)

This is an optional criminal-network assignment, not a conventional daily-shift job. A mafia member at an intermediate rank (grades 2–3) can persuade the subordinate operator of the existing clandestine insect pit to appoint them as working supervisor. The network deputy continues to run the upper-district gaming club.

- **Non-cash privileges:** authorize pit operations, select a discretion/balanced/spectacle policy, recruit existing adult caretakers and guards, improve real cage/bench/curtain/care equipment, negotiate existing suppliers and receive delivery from another real network member.
- **Resources and liabilities:** each construction uses real materials and a debit from the existing underworld treasury. Wages, betting proceeds, bribes, raids and damaged property must be counted as transactions, not salary or invented funds.
- **Risk:** visibility to the guard, staff disloyalty, incidents, injured customers and temporary closure. Bonuses to traffic and loss prevention come with real upkeep or heat.
- **Audit instruction:** report gross stakes, payout, net treasury delta, payments to real NPCs, heat and days closed separately. Do not monetize reputation or assume the pit supervisor has access to the elite gaming-club management panel.
