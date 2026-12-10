# QA - SOUPIR: The Bastion v0.3.58 CANDIDATE

Base: source ZIP v0.3.57 CANDIDATE (its internal version.json incorrectly displayed 0.3.56).

Only game presentation changed: viaduct-specific original truck offset 27% -> 35% from the bottom. Standard road offset remains 7%; all 13 panoramas, animations, variable road speeds, events, and official campaigns are unchanged.

Checks actually completed:
- Side-by-side source comparison with v0.3.57: only the viaduct CSS positioning rule changed among gameplay/visual files. Other changes are version metadata and tests/release notes.
- node src/tests/verify-convoy-bridge-358.mjs: PASS.
- node src/tests/verify-convoy-vehicle-355.mjs: PASS.
- node src/tests/verify-expedition-landscapes-352.mjs: PASS (13 backgrounds, asset checksums unchanged).
- node src/tests/verify-expedition-world-351.mjs: PASS.
- node src/tests/verify-bestiary-reference-350.mjs: PASS.
- node src/tests/browser-expedition-world-358.mjs: PASS (Chromium, 13 environment screenshots, walking map, convoy departure/delivery/return, no mutation of campaign state).
- Two full Tweego builds produced byte-identical HTML (SHA-256 6861ac9ec708960a7c2136ea560856f6c05b38f039d1956f86b54932256380e2).

Not run: complete 2,921-case Node suite, Android physical test.
