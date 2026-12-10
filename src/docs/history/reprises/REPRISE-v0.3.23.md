# v0.3.23 candidate - continuation guide

Base: `SOUPIR_The_Bastion_src_v0.3.23_CANDIDAT.zip`. Never resume from an
older branch when continuing this project. To rebuild, unpack sources next
to `kit_v0323` and run its `rebuild-and-test.sh` script.

Main code edits:
- `src/javascript/82-upper-district/55-underworld-venues-074.js`:
  boss political group, assignments/standing groups and four-language strings.
- `src/javascript/81-lower-district/41-underworld-career-069.js`:
  vertically grouped Underworld Work details and actual promotion requirements.
- `src/javascript/40-world/25-careers-registry.js`:
  show career provider details before common benefit text.
- `src/styles/45-central-square/00-central-square.css`:
  vertical layout for Work and underworld task sections.
- `src/tests/browser-smoke-isolated.mjs`: `--focus boss323` focused real
  interactive UI and succession/rank checks.
- `src/version.json`: now 0.3.23.

Outstanding: run all 16 Node test shards and validate physical devices.
