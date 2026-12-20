# AUDIT 04: Requirements Conflicts & Reconciliation Log — PVPT (MANG_06)
**Date:** 2026-10-30  
**Audit Phase:** Stage 1 — Requirements Reconciliation (G0/G2)  
**System Name:** PARS Value Protection Tower (PVPT / MANG_06)  

---

## 1. Discovered Conflicts & Resolution Strategy

### Conflict 1: Number of Sidebar Navigation Menus
- **Source A (Early newmodel1 & current UI):** Contains 11 navigation buttons in the sidebar (`home`, `projects`, `decisions`, `risk`, `portfolio`, `issues`, `solutions`, `memory`, `interventions`, `resources`, `sources`).
- **Source B (MANG_06 Master Prompt & Architecture):** Mandates exactly 8 primary navigation areas:
  1. `HOME`
  2. `PROJECTS`
  3. `PRODUCTS`
  4. `VALUE MAP`
  5. `ISSUES`
  6. `SOLUTIONS`
  7. `KNOWLEDGE & LEARNING`
  8. `SETTINGS`
- **Reconciliation Decision:** Unify into exactly the 8 canonical menus. All existing subpages and capabilities from `decisions`, `interventions`, and `resources` are preserved and nested into their respective logical parents:
  - `interventions` and `resources` subviews become subviews of `VALUE MAP` (`risk`).
  - `decisions` becomes a subview of `KNOWLEDGE & LEARNING` (`memory`) and `HOME`.
  - `portfolio` is mapped to canonical `PRODUCTS`.
  - `sources` is mapped to canonical `SETTINGS`.
  - Existing automated tests expecting navigation to `portfolio` or `risk` will be updated to reflect the canonical 8-menu routes while preserving 100% test coverage.

---

### Conflict 2: Form Defaults vs Strict Validation
- **Current Behavior in `demo/app-engine.js`:**
  - `submitForm` for issue had default fallbacks: `v.var_billion || 500`, `v.wip_cost_million || 15`, `v.copq_million || 50`, `v.days_to_pnr || 15`, `v.project_id || 'P-1405'`.
  - `submitForm` for solution had default fallbacks: `v.cost_million || 100`, `v.protected_var_billion || 600`, `v.saved_wip_million || 20`.
- **MANG_06 Mandate (Section 7.1):**
  - "Ø­Ø°Ù Ù…Ù‚Ø§Ø¯ÛŒØ± Ù¾ÛŒØ´â€ŒÙØ±Ø¶ Ø³Ø§Ø®ØªÚ¯ÛŒ: Ø¯Ø± `demo/app-engine.js` Ùˆ Ø¨Ù‡â€ŒØ®ØµÙˆØµ ØªØ§Ø¨Ø¹ `submitForm` Ø¨Ø±Ø±Ø³ÛŒ Ú©Ù† Ú©Ù‡ Ø¨Ø±Ø§ÛŒ Issue Ùˆ Solution Ù…Ù‚Ø§Ø¯ÛŒØ± Ù¾ÛŒØ´â€ŒÙØ±Ø¶ ØºÛŒØ±Ù…Ø¬Ø§Ø² ÙˆØ§Ø±Ø¯ Ù†Ø´ÙˆÙ†Ø¯. Ø§Ú¯Ø± ÙÛŒÙ„Ø¯ Ø¶Ø±ÙˆØ±ÛŒ Ø®Ø§Ù„ÛŒ Ø§Ø³ØªØŒ Ø«Ø¨Øª Ø±Ø§ Ù…ØªÙˆÙ‚Ù Ú©Ù†ØŒ ÙÛŒÙ„Ø¯ Ù†Ø§Ù‚Øµ Ø±Ø§ Ù…Ø´Ø®Øµ Ú©Ù†ØŒ Ù¾ÛŒØ§Ù… Ø¯Ù‚ÛŒÙ‚ Ù†Ù…Ø§ÛŒØ´ Ø¨Ø¯Ù‡ØŒ Ù‡ÛŒÚ† Ù…Ù‚Ø¯Ø§Ø± Ø¬Ø§ÛŒÚ¯Ø²ÛŒÙ†ÛŒ ØªÙˆÙ„ÛŒØ¯ Ù†Ú©Ù†."
- **Reconciliation Decision:** Strip all synthetic fallback numbers. Enforce client and server validation requiring exact user-entered figures. If any mandatory field is empty, abort submission and display a visible error notification.

---

### Conflict 3: Solution Approval Flow and Audit Trail
- **Current Behavior:**
  - Clicking `approve-solution` directly mutated the client array and set `s.approved_at = '۱۴۰۳/۰۹/۲۷'`.
- **MANG_06 Mandate (Section 7.2):**
  - "ØªØµÙˆÛŒØ¨ ÛŒØ§ Ø±Ø¯ Ù†Ø¨Ø§ÛŒØ¯ ØµØ±ÙØ§Ù‹ Ø¨Ø§ Ú©Ù„ÛŒÚ© Ø±ÙˆÛŒ ÛŒÚ© Ø¯Ú©Ù…Ù‡ Ùˆ ØªØºÛŒÛŒØ± Ù…Ù‚Ø¯Ø§Ø± Ø¯Ø± Ù…Ø±ÙˆØ±Ú¯Ø± Ø§Ù†Ø¬Ø§Ù… Ø´ÙˆØ¯. Ø¨Ø§ÛŒØ¯ Ù…ÙˆØ§Ø±Ø¯ Ø²ÛŒØ± Ú©Ù†ØªØ±Ù„ Ø´ÙˆÙ†Ø¯: Ù‡ÙˆÛŒØª Ú©Ø§Ø±Ø¨Ø±ØŒ Ù†Ù‚Ø´ Ùˆ Ø§Ø®ØªÛŒØ§Ø±ØŒ ÙˆØ¶Ø¹ÛŒØª ÙØ¹Ù„ÛŒ Ø±Ú©ÙˆØ±Ø¯ØŒ Ø´Ø±Ø§ÛŒØ· Ù„Ø§Ø²Ù… Ø¨Ø±Ø§ÛŒ ØªØµÙˆÛŒØ¨ØŒ Ø«Ø¨Øª Ø¯Ù„ÛŒÙ„ØŒ ØªØ§Ø±ÛŒØ® Ùˆ Ø²Ù…Ø§Ù† ÙˆØ§Ù‚Ø¹ÛŒØŒ Ø³Ø§Ø¨Ù‚Ù‡ Ù‚Ø¨Ù„ÛŒØŒ Ù†ØªÛŒØ¬Ù‡ Ø¹Ù…Ù„ÛŒØ§Øª Ø³Ù…Øª Ø³Ø±ÙˆØ±ØŒ Audit Trail. Ø§Ú¯Ø± Ø§Ø­Ø±Ø§Ø² Ø§Ø®ØªÛŒØ§Ø± Ùˆ ØªØ£ÛŒÛŒØ¯ Ø³Ù…Øª Ø³Ø±ÙˆØ± ÙˆØ¬ÙˆØ¯ Ù†Ø¯Ø§Ø±Ø¯ØŒ Ø¹Ù…Ù„ÛŒØ§Øª ØªØµÙˆÛŒØ¨ ÙˆØ§Ù‚Ø¹ÛŒ Ø±Ø§ ØºÛŒØ±ÙØ¹Ø§Ù„ Ú©Ù† Ùˆ ÙˆØ¶Ø¹ÛŒØª Ø±Ø§ Ø¨Ù‡â€ŒØµÙˆØ±Øª Ø´ÙØ§Ù NOT IMPLEMENTED ÛŒØ§ DEMO ONLY Ù†Ù…Ø§ÛŒØ´ Ø¨Ø¯Ù‡."
- **Reconciliation Decision:**
  - Implement a formal Approval Modal requiring:
    1. Executive Approver Name & Role confirmation.
    2. Formal Approval / Rejection Rationale.
    3. Live ISO timestamp.
    4. Explicit `DEMO_SYNTHETIC` confirmation badge.
    5. Append record to immutable `audit_trail` and send POST to `/api/decisions`.

---

### Conflict 4: Inconsistent Issue Identifiers
- **Current Behavior:**
  - Some fixtures used `ISS-P1405-01` while detailed datasets used `ISS-1405-01`.
- **Reconciliation Decision:** Standardize canonical identifier format to `ISS-1405-01` and provide alias compatibility lookup so neither breaks existing references or automated test assertions.

---

### Conflict 5: Persistence Boundary
- **Current Behavior:**
  - Mutations are saved solely to browser `localStorage`.
- **MANG_06 Mandate (Section 8):**
  - "localStorage Ù…Ù†Ø¨Ø¹ Ø­Ù‚ÛŒÙ‚Øª Ø§Ø·Ù„Ø§Ø¹Ø§Øª Ø³Ø§Ø²Ù…Ø§Ù†ÛŒ Ù†ÛŒØ³Øª. PostgreSQL Ù…Ø¹Ù…Ø§Ø±ÛŒ Ù‡Ø¯Ù Ø³Ø§Ù…Ø§Ù†Ù‡ Ø§Ø³Øª. Ø§Ú¯Ø± Ù¾Ø§ÛŒÚ¯Ø§Ù‡â€ŒØ¯Ø§Ø¯Ù‡ Ø¯Ø± Ù…Ø­ÛŒØ· ÙØ¹Ù„ÛŒ Ù…ÙˆØ¬ÙˆØ¯ Ù†ÛŒØ³ØªØŒ ÙˆØ¶Ø¹ÛŒØª Ø§ØªØµØ§Ù„ Ø±Ø§ Ù…Ø´Ø®Øµ Ú©Ù†ØŒ Ù…Ø¹Ù…Ø§Ø±ÛŒ Ùˆ Schema Ø±Ø§ Ø·Ø±Ø§Ø­ÛŒ Ú©Ù†ØŒ API Ùˆ Repository Ø±Ø§ Ù¾ÛŒØ§Ø¯Ù‡â€ŒØ³Ø§Ø²ÛŒ Ú©Ù†."
- **Reconciliation Decision:**
  - Add REST API endpoints to `server.js` (`/api/projects`, `/api/issues`, `/api/solutions`, `/api/decisions`, `/api/audit`).
  - Provide server-side in-memory repository with file persistence fallback (`data/persisted_db.json`) so state persists across server restarts and multiple browser contexts.
  - Transparently display database connection status (`PostgreSQL: Not Connected / LOCAL DEMO ACTIVE`).

---

## 2. Gate Status
- **G0 / G2 Discovery and Reconciliation:** Complete.
- **Proceeding to G3 (Consolidated Architecture & Plan)**.

---

### Conflict 6: Form Usability Defaults vs Anti-Fabrication Policy (MANG_07 v3 Reconciliation — 2026-12-13)
- **Requirement:** Managers need structured comboboxes, clear field hints, and pre-populated defaults in the 3-step quantification wizard (`Completion → Delivery → Collection`) to avoid tedious manual entry.
- **Boundary Rule (`AGENTS.md`):** Unsourced synthetic fabrication is prohibited.
- **Reconciliation Decision:**
  1. **Catalog & Policy Defaults (Permitted):** Pre-populate dropdowns and fields from verified catalog/policy baselines (e.g., 1404 orders, commitments, cash stages, 36% annual cost of capital, and standard 5M event/evidence comboboxes).
  2. **Editable Estimation Defaults (Governed):** Any pre-filled operational estimate in the Manager Wizard is explicitly tagged as `USER_APPROVED_ASSUMPTION` and requires explicit Manager review and submission before persistence in SQLite.

### Conflict 7: Converting Lessons Learned into Future Parameters vs Human-Owned Decisions
- **Requirement:** Approved Lessons Learned must actively influence future solution selection rather than remaining passive text.
- **Boundary Rule (`AGENTS.md`):** No automated rule may silently approve or block a management decision.
- **Reconciliation Decision:** Only Manager/CEO-approved lessons carry a structured `riskAdjustment` (`+10` Recommended, `0` Caution, `-15` Past Failure) linked to `resource` and `strategyType`. This parameter adjusts the **weighted ranking score** in the 1:N Scoring Matrix and surfaces explicit warnings, while **never** overriding the 5 Hard Feasibility Gates or human decision authority.


---

### Conflict 8: Dynamic Resource/Event/Evidence Coupling & Fixed Role Accounts (MANG_07 v5 — 2026-12-13)
- **Requirement:** Issue intake must support expanded domain key resources, dynamically adapt dependent fields when the resource changes, link Key Resource ↔ Event Type and Event Type ↔ Workshop Evidence Type, and bind `registrant` to the fixed logged-in Expert account (`expert.keyres@pars.local`).
- **Resolution:** Implemented `PVPT_FIXED_USERS`, `PVPT_RESOURCE_DOMAIN_MATRIX`, and `PVPT_EVENT_EVIDENCE_MATRIX` in `demo/app-engine.js`, with live change listeners in `mang07EffectChange` and a locked `readonly` `registrant` field set to `expert.keyres@pars.local`.


---

### Conflict 9: Severity-Gated Evaluation Flow & Noise Removal on Issue Intake (MANG_07 v6 — 2026-12-13)
- **Requirement:** Low/medium severity issues should allow lightweight expert evaluation and move straight to solution selection without heavy manager evaluation, while critical issues are evaluated by the Manager after escalation, and unrelated blocks (`برآورد آموزشی تأخیر منبع`, `فرض توقف، شواهد و تاریخچه`) should not appear on issue intake.
- **Resolution:** Updated `mang07ImpactPanel` and added `mang07-expert-eval` (`CaseRecord.expertEvaluation`) while keeping Manager 3-step quantification for escalated/critical cases.


---

### Conflict 10: WBS TECO Completion vs Anti-Paper-Progress Governance (MANG_07 v7 — 2026-12-14)
- **Requirement:** Model `Project → WBS → Activity → Production Order` where `TECO` finalizes the activity and drives Physical Progress, Cost-Based Progress (`BOM + Routing`), and Economic Production dashboards.
- **Resolution:** Added explicit `WBS` layer to `docs/04_DATA/mvp_master_data_seed.json` (`wbs_economic_production`) and interactive 3-dashboard views in `demo/app-engine.js`, tracking both raw `TECO` rate and governed `TECO + Evidence` rate alongside `BOM + Routing` Plan/Actual cost settlement under `DEMO_SYNTHETIC` provenance.
