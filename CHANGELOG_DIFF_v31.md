# PVPT v31 Release — Diff & Verification Report (2026-12-19)

## File-by-File Diff Summary (v30 → v31)
| File | Added Lines | Removed Lines | Summary |
| :--- | :---: | :---: | :--- |
| `demo/index.html` | +50 | -15 | Final demo-text sweep, `#pvpt-v31-design-system` tokens, audit/commitment pill styles |
| `demo/app-engine.js` | +257 | -56 | Removed residual demo strings, added `v31ValidateChainIntegrity`, `computeCommitmentMetrics`, persistent `Audit Log`, reload-safe `Undo`, and `v31RunBatchSimulation` |
| `docs/04_DATA/mvp_master_data_seed.json` | +9 | -0 | Added `ui_v31_production_release` metadata |
| `data/pvpt_master_and_state_db.json` | +10 | -1 | Upgraded `schema_version` to `31.0.0` |
| `tests/e2e/pvpt-cockpit.spec.mjs` | Updated | — | Added `T15` (v31 chain integrity, commitment EVM, batch simulation, audit log & reload-safe Undo) |

## Verification Checklist
- All 16 WBS/Order records carry `key_resource_id`, `vp_domain`, and `commitment_id`.
- CSS brace balance and JS brace balance verified with 0 syntax errors.
- Archive integrity verified with `zipfile.testzip() == None`.
