# SOUPIR: The Bastion — v0.3.17 OFFICIELLE

Base : sources complètes v0.3.16 candidate, sans suppression des systèmes du jeu.
Promotion officielle le 19 novembre 2026 à partir de la v0.3.17 candidate : aucun changement de mécanique pendant la promotion.
This is a targeted corrective release, not a new balance or story expansion.

## Community interface fixes

- Infirmary: adds a four-language, explicit "leave the infirmary and return to
  the Bastion map" action when the map is already available. Leaving a live
  queue uses the existing `InfirmaryAdmission.leaveQueue()` logic, so its
  consequences are retained. Initial onboarding before the first map remains
  unchanged.
- Modal dialogs: increases the close X target to 44 x 44 CSS pixels and keeps
  the header visible. Even when the CSS layout viewport exceeds the actual
  `visualViewport`, each overlay is pinned to the visible width and follows
  viewport resize/scroll (with listener cleanup on close). The shared
  transition-click guard now distinguishes a
  *fresh close click* from a queued click originally sent to the previous
  panel. Thus an expedition panel reopened immediately after registration can
  be closed with X. A close with no gameplay callback no longer triggers an
  unnecessary full-population save-compression cycle; gameplay actions and
  close callbacks still commit their state.
- Expedition departure-board registration no longer closes and immediately
  recreates its modal redundantly; the board's own refresh handles the panel.

## Audio attribution

The two user-provided, edited Pixabay music files are licensed as
**Pixabay Content License**, *not* CC0:

- `gramophone-new-orleans-nights.ogg`: "New Orleans Nights" by **djovan**, ID
  `497011`, https://pixabay.com/music/traditional-jazz-new-orleans-nights-497011/
- `gramophone-night-jazz.ogg`: "Night Jazz" by **AurecTheme**, ID `604811`,
  https://pixabay.com/music/traditional-jazz-night-jazz-604811/

The complete rights registry and audio attribution files already documented
both items. Two duplicate, obsolete **pending** credit cards in the game UI
were removed; the two correct cards remain, once each. A regression test now
checks the registry, the visible credits and three source-attribution files.
Pixabay licence conditions remain in force; standalone redistribution is not
covered, and the "Night Jazz" track is reported as Content ID registered.

## Historical tests and canon

- Updated historic 66-track assertions to reflect the **68** approved assets.
- Reconciled frozen v044 and v045 literal story snapshots with later approved
  dialogue revisions using explicit source overlays, without reverting the
  story or deleting original snapshots.
- Fixed real language/canon defects: coherent Burners / Quemadores / Égetők
  names, the Ignifère as a small lizard and its cutting bite, Bourdon names in
  relevant community incidents, and several abbreviated Hungarian narratives.
  Spanish serialization passage restored physical details.
- Corrected fixture inaccuracies, not game probabilities, in tests for mafia
  contact task `dateDay`, real past political help (not one listen), declining
  expedition rummaging probability, and art inventory before consignment.
  Historical version, time-hook ordering, narrated number, editorial-punctuation
  and protagonist address tests now check their current contracts.

## QA done

- Original 23-failure diagnostic selection: **26/26 PASS** in the v0.3.17
  combined regression filter.
- Infirmary, expedition, gambling, civic and save-related selection: **29/29**.
- Full suite : **2 883/2 883 PASS**, en **16/16** tranches indépendantes,
  chacune terminée avec code de sortie 0 et aucun échec. Journaux joints au kit de tests.
- Full JS/asset validation: **563 JS modules, 103 assets**.
- Full translation audit: **12,991 keys x 4 languages = 51,964 values**.
- Baseline quick QA gate: **6/6 PASS**.
- Tweego 2.1.1 compilation of current sources: **PASS**, SHA-256 HTML
  `e3f470612eaddbc04359a2e15f0880e5121035e6a88846f6c9d34cb8a2203ea5`.
- Real Chromium smoke: focused `ui317`, `gaming085`, `civic088` **PASS**. The
  UI regression exercises infirmary-map exit, opening/closing the expedition
  board *after joining*, and a close click in the town-centre panel at 390 px.
  Three consecutive Chromium UI317 repeats passed with physical touch events,
  including layouts with a wider CSS viewport than the visible viewport.

Not tested: an exact user-supplied reproduction path (none was provided),
physical Android/WebView and long-term save/load after prolonged play.

Le présent paquet est **la version officielle v0.3.17**, certifiée sur les
contrôles automatisés ci-dessus ; la validation sur téléphones physiques et
avec les sauvegardes des joueurs reste hors du périmètre de certification.

## Promotion officielle

- Suite complète : **2 883/2 883**, 16 tranches, 0 échec.
- Compilation Tweego 2.1.1 en mode `BASTION_COMMERCIAL_RELEASE=1` : **PASS**, deux SHA-256 identiques.
- Audit technique des licences audio en mode commercial : **68/68**, aucun blocage détecté (contrôle automatisé, non substitut à un avis juridique).
- Contrôles Chromium des parcours joueurs : journal indépendant dans le kit QA.
- Statut : **v0.3.17 officielle**, sans changement des règles de jeu depuis la candidate.
- Limites conservées : non-test physique Android/WebView ; pas de sauvegarde communautaire réelle pour reproduire les deux signalements.
