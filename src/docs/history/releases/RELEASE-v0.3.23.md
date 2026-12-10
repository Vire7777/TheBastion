# SOUPIR: The Bastion - v0.3.23 candidate

Base: the complete v0.3.22 candidate source, with v0.3.21 display handling
and the older v0.3.20 results-isolation fixes retained.

## Boss residence - navigation and information architecture

* The mansion Politics group now shows real faction tensions, player allegiance
  and eligible once-per-day business/street lieutenant support buttons, reusing
  UnderworldBranches080.choose and the real NPC roles. It no longer contains
  mission instructions or grade requirements.
* The new Business and missions group offers real assignments when eligible,
  or explains that the player has an ongoing assignment.
* The My standing group shows rank and real role appointments; existing senior
  office audience, hearings and succession rules are preserved.
* Report back still handles reporting existing jobs to the organisation.

## Work panel

* The active Underworld career appears in vertically stacked sections for
  current rank, reported jobs, tokens handed in, criminal jobs, requirements for
  the next grade, current task, and established employment benefits.
* Requirements derive from UnderworldCareer069.GRADES: for the 0->1 threshold
  2 jobs/8 tokens, 1->2 5/25/1 crime, 2->3 9/55/3 crimes, and 3->4
  14/100/5 crimes. Higher grades need real appointment and 35 support in the
  network; becoming the leader is a distinct succession outcome.
* 28 new translation keys in FR, EN, ES and HU.

## Validation (scope)

* Tweego 2.1.1 commercial preflight builds reproducibly.
* 563 JavaScript modules, 103 resources, 68 audio licenses, 52,080
  translations checked.
* Chromium scenarios passed: boss323, succession081, lower322, upper320,
  action318, action319 and ui317.
* Targeted Node checks passed: 41/41 (v069/v074), 48/48 (v080/v081),
  plus results and migration regressions. A broad selection ran until
  execution timeout without observed failure. FULL 2,885 Node tests NOT
  certified in this candidate release.
* Physical Android/WebView, real community save migrations and all possible
  career trajectories are NOT individually certified.
