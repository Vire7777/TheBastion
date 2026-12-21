# Documentation — SOUPIR: The Bastion

## Où trouver quoi

| Dossier | Contenu | À lire ? |
|---|---|---|
| `current/` | Règles en vigueur : architecture, canon politique, charte d'écriture, contrats (EventLedger, StateAccess, districts), catalogues d'outils, procédure de release et de QA. | **Oui, avant toute modification.** |
| `design/` | TDD v0.2 et rapport v0.0.53i de **SOUPIR: Beyond Survival** (anciennes copies ; les versions à jour sont dans le projet BeyondSurvival). | Non : ne concerne pas The Bastion. |
| `history/releases/` | `RELEASE-v0.3.x` et `RELEASE_QA_v0.3.x` : notes de version et preuves de QA. | Historique. |
| `history/reprises/` | `REPRISE-*` : notes de reprise entre sessions. | Historique. |
| `history/changelogs/` | Tous les `CHANGELOG-*` (v0.2.x, thématiques). | Historique. |
| `history/qa-audits/` | QA, contre-audits, résultats de tests et de benchmarks, suivis d'audit. | Historique. |
| `history/notes-techniques/` | Notes de conception datées (pègre, casino, sauvegardes, PNJ…). | Historique : peut contredire `current/`. |
| `history/rapports/` | Rapports ponctuels (objets, alcools, cigarettes, benchmark garde J50…) et anciennes versions de tableaux remplacées. | Historique. |

En cas de contradiction, `current/` l'emporte toujours sur `history/` et `design/`.

## Fichiers restés à leur place

Ces fichiers sont lus par les tests ou par le build. Ne pas les déplacer sans mettre à jour leurs chemins :

- `src/ATTRIBUTIONS-AUDIO.md`, `ATTRIBUTIONS-IMAGES.md`, `PROVENANCE-AUDIO.md`, `SOURCES-AUDIO.md`, `ECOUTER-LES-SONS.html`, `LISEZ-MOI-AUDIO.txt` : licences et crédits.
- `src/build/README.md`, `STORY-COVERAGE-v246.*`, `THIRD-PARTY-PAKO-LICENSE.txt`, manifestes JSON et `narratives/`.
- `src/tests/README.md`, `TEST-COVERAGE.md`, `ANDROID-SAUVEGARDES-QA-v207.md` et les dossiers `benchmark-*` (hashes figés).
- `src/reference/editorial/` : corpus et `AVANT_APRES` utilisés par les tests de non-régression éditoriale.

## Autres sources

- `src/reference/books/` : les romans (PDF EN, DOCX FR, `en/editions-docx/` pour les éditions anglaises DOCX).
- `src/reference/prototypes/` : prototypes hors jeu (`economic-lab/` en Python, `godot-simulation/`).

## Pour une nouvelle version

Écrire la note de version directement dans `history/releases/RELEASE-vX.Y.Z.md`. Une fois le projet sous git, le message de commit peut la remplacer.
