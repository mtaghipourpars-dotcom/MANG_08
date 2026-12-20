# ARCHITECTURE_FINAL: Unified Enterprise Value Protection & Decision Management System
**System:** PARS Value Protection Tower (PVPT / MANG_06)  
**Date:** 2026-10-30  
**Status:** Approved Target Architecture Specification  

---

## 1. Operating Chain & Information Architecture

The unified system implements a single, unbroken enterprise operating chain:

```
PRODUCT PORTFOLIO (6 Canonical Families)
  └── PRODUCT (Catalogued Model / Variant)
        └── PROJECT (Commitment-Bearing Execution Instance)
              └── PROJECT STATUS & MILESTONES (Plan vs Forecast vs Actual)
                    └── RISK / DEVIATION (5M Floor Bottlenecks)
                          └── ISSUE INTAKE & QUALIFICATION (Ready / Info Needed / Duplicate / Out of Scope)
                                └── IMPACTED COMMITMENTS (Delivery & Milestone Cash Inflows)
                                      └── VALUE AT RISK (VaR + WIP Cost @ 36% + COPQ + Treasury Lag)
                                            └── SOLUTION CANDIDATES (Multi-Constraint Alternatives)
                                                  └── FEASIBILITY SEQUENCE (Hard Gates: Dependency → Material → Machine → Labor → Method → Cash → Shared Conflicts)
                                                        └── DECISION PRIORITY (Human Management Authority)
                                                              └── HUMAN DECISION RECORD (Immutable Snapshot & Audit Trail)
                                                                    └── EXECUTION ACTION (Assigned Owner & Due Date)
                                                                          └── PROGRESS EVIDENCE (Tripartite Floor Evidence: Warehouse + Power Log + Crane Telemetry)
                                                                                └── VERIFIED OUTCOME (Observed Variance Review)
                                                                                      └── PROTECTED VALUE (Evidenced Realization)
                                                                                            └── ORGANIZATIONAL LEARNING (Reviewed & Human-Approved Lessons)
```

---

## 2. Primary Navigation Architecture (Exactly 8 Areas)

### Area 1: HOME (ØµÙØ­Ù‡ Ø§ØµÙ„ÛŒ)
- **Scope:** Executive decision cockpit for CEO.
- **Components:**
  - Macro Executive Indicators (Delivery, Margin, Key Capacity, Liquidity).
  - 5 Top Executive KPI Cards (VaR, Customer Commitments, Cash Delay, Decisions Required, Urgent Windows).
  - Project Value & Risk Map (Interactive Scatter Quadrants).
  - Product Portfolio Summary (6 Canonical Families with Active Risk Badges).
  - Urgent Intervention Windows (< 5 days to Point of No Return).
  - Critical Decision Briefs (P-1405 Part Shortage, P-1398 Test Station Capacity Conflict).
  - Projects Requiring Attention Table.
  - Latest Material Developments Timeline.
  - Active Critical Issues Panel & Approved Solutions Summary Panel.

### Area 2: PROJECTS (پروژه‌ها)
- **Scope:** Discrete manufacturing commitments and shop-floor execution tracking.
- **Subviews:**
  - `projects`: Project roster with progress, status, VaR, and PNR countdown.
  - `commitments`: Customer contractual delivery commitments and milestone dates.
  - `milestones`: Baseline Plan vs Current Forecast vs Actuals (Primavera P6 truth boundary).
  - `chain`: End-to-end visual traceability chain from project to cell to operation.
  - `bom`: Bill of Materials components (Cells).
  - `routing`: Work centers, operations sequence, and standard hours.
  - `orders`: Production orders and execution confirmations (PCNF/CNF/TECO).

### Area 3: PRODUCTS (سبد محصولات)
- **Scope:** Official product catalog baseline and project allocations.
- **Subviews:**
  - `families`: Exactly six canonical families:
    1. `THERMAL_GENERATORS` (ژنراتورهای حرارتی)
    2. `HYDRO_GENERATORS` (ژنراتورهای برق‌آبی)
    3. `WIND_TURBINES` (توربین‌های بادی)
    4. `INDUSTRIAL_GENERATORS` (ژنراتورهای صنعتی)
    5. `MOTORS` (موتورها)
    6. `BUSDuct` (باس‌داکت)
  - `catalog`: Sourced product models, active/apparent power specifications, and official source links.
  - `assignments`: Governed Project-Product Assignment records with source owner provenance.

### Area 4: VALUE MAP (نقشه ریسک و ارزش)
- **Scope:** Impact propagation, constrained key resources, intervention opportunities, and simulation.
- **Subviews:**
  - `map`: Detailed value & risk scatter matrix with filterable quadrants.
  - `impact`: Impact propagation chain from root causes to commitments and cash.
  - `resources`: Key resource allocations across 5M (Material, Machine, Manpower, Method, Money).
  - `capacity`: Time-phased capacity vs demand loading and deficit detection.
  - `conflicts`: Shared resource conflicts between competing projects.
  - `windows`: Last Responsible Moment (LRM) intervention countdowns.
  - `compare`: Option comparison engine evaluating hard feasibility gates.
  - `simulate`: Interactive parameter simulation testing lead times, budgets, and extra capacity.

### Area 5: ISSUES (مدیریت چالش‌ها)
- **Scope:** Governed Issue lifecycle from intake to impact assessment.
- **Subviews:**
  - `intake`: Issue submission with qualification gate (`READY`, `INFORMATION NEEDED`, `DUPLICATE`, `OUT OF SCOPE`, `NOT SURE / OTHER`).
  - `register`: Formal qualified issues register with linked projects and commitments.
  - `bottlenecks`: 5M classification, WIP holding cost (36% annual cost of capital), COPQ, and Treasury lag.
  - `evidence`: Tripartite shop-floor evidence records (Warehouse receipt, machine power log, crane telemetry).

### Area 6: SOLUTIONS (راهکارها و مصوبات)
- **Scope:** Solution candidates, constraint evaluation, cannibalization guardrails, and CEO approval.
- **Subviews:**
  - `candidates`: Case-specific solution proposals addressing qualified issues.
  - `pipeline`: CEO Solution Approval Pipeline with formal justification, role verification, and audit logging.
  - `approved`: Active approved solutions under execution with assigned owners and deadlines.
  - `guardrails`: Guardrail Cannibalization rules (100% metallurgy match verification and donor LRM safety margin).
  - `impact`: Financial ROI ratio (Protected VaR vs implementation cost).

### Area 7: KNOWLEDGE & LEARNING (دانش و تجربه)
- **Scope:** Organizational memory, outcome verification, and lessons learned.
- **Subviews:**
  - `decisions`: Executive decision memory and Council history with immutable snapshots.
  - `outcomes`: Observed outcome observations vs baseline expectations.
  - `lessons`: Human-reviewed lessons learned preventing future recurrence.
  - `trends`: Historical Value at Risk trends and management indicators.

### Area 8: SETTINGS (تنظیمات و منشأ داده)
- **Scope:** Data governance, truth boundaries, roles, theme, and language.
- **Subviews:**
  - `readiness`: Source system connection status (SAP ERP, Primavera P6, MES, PLM).
  - `provenance`: Five canonical truth labels (`PUBLIC_VERIFIED`, `INTERNAL_VERIFIED`, `USER_APPROVED_ASSUMPTION`, `DEMO_SYNTHETIC`, `UNKNOWN`).
  - `access`: Role-Based Access Control matrix (Submitter, Manager, CEO).
  - `theme`: 3-Theme Switcher (Light Executive, Dark Night Mode, High-Contrast Factory Amber).
  - `language`: Dual-Language Switcher (Persian RTL / English LTR).

---

## 3. Server-Side Persistence & API Contract

Express backend (`server.js`) exposes RESTful endpoints:
- `GET /api/health`: Health status and connection readiness.
- `GET /api/projects`: Returns active projects and commitments.
- `GET /api/issues`: Returns qualified issues list.
- `POST /api/issues`: Registers new qualified issue (with server-side validation).
- `GET /api/solutions`: Returns solution candidates and approved solutions.
- `POST /api/solutions`: Submits new solution proposal.
- `POST /api/solutions/:id/approve`: CEO decision approval endpoint recording timestamp, reviewer role, and audit trail.
- `GET /api/decisions`: Returns decision history and audit trail.
- `POST /api/outcomes`: Records observed actual outcomes.

All authoritative mutations are persisted server-side in `data/persisted_db.json` when PostgreSQL is not attached, ensuring persistence survives browser context restarts.

---

## 4. Three-Cartable Operational Layer & Dual Entry Paths (MANG_07 v3 Update — 2026-12-13)

To align the 8-Area functional architecture with real executive and operational workflows without breaking the CEO Main Page contract, PVPT implements a **3-Cartable Role Layer** over the shared unified case repository (`mang07Cases` in SQLite):

| Cartable | Primary Responsibility | Strict Boundary | Default Entry |
|---|---|---|---|
| **1. Expert Cartable (کارشناس مسئول منبع کلیدی)** | Register Issues on Key Resources (5M), initial severity/escalation tagging, propose unit-level Solutions, execute approved Solutions, log mid-execution progress (`executionLogs`), record outcomes, draft Lessons Learned. | Cannot approve final solutions, cannot override hard gates, cannot approve Lessons Learned. Escalates to Manager **only** when outside unit authority or critical. | `issues/register` |
| **2. Manager Cartable (مدیران)** | Review escalated Issues, execute **3-Step Sequential Quantification Wizard (Completion → Delivery → Revenue Collection)**, quantify & score 1:N Solution Candidates, select/route solutions within authority or escalate to CEO/Committee, review effectiveness (`effectivenessReview`), approve Lessons Learned and assign future scoring parameters (`riskAdjustment`). | **Cannot register new Issues** (strict separation from shop-floor intake). | `risk/impact` |
| **3. CEO / Steering Committee Cartable (مدیرعامل / کمیته راهبری)** | Monitor enterprise Commitment Risks (Top-down entry into Unified Case), review 1:N Challenge–Solution Scoring Matrix, approve final Solution or record formal **No-Selection Disposition** (`CONSTRAINT_CHANGE` or `ACCEPT_RISK`), monitor macro execution & outcomes. | Does not perform granular shop-floor issue intake. | `home` |

### Dual Entry Convergence (Unified Case)
- **Bottom-Up Path:** `Expert Issue (Key Resource) → Manager 3-Step Quantification (Completion → Delivery → Collection) → 1:N Solution Matrix & Hard Gates → Decision (Select / No-Selection) → Execution & Monitoring → Effectiveness Review → Approved Lesson → Future Scoring Parameter`.
- **Top-Down Path:** `CEO Commitment Risk → Open or Create Unified Case (TOP_DOWN) → Shared Workflow & Audit Trail`.


---

## 5. Dynamic Key-Resource Event Matrix, Evidence Linkage & Fixed Role Accounts (MANG_07 v5 — 2026-12-13)

- **Expanded Key Resource Catalog (8 Domain Resources across 5M):** `MACH-TEST-01`, `MACH-ASSY-01`, `MACH-WIND-01`, `MAT-STATOR-C117`, `MAT-NACELLE-1412`, `MAN-QC-FAT`, `METH-ENG-BOM`, and `FIN-TREASURY-POOL` (merged dynamically with any additional `machine_resource_id` entries from `catalog.operations`).
- **Dynamic Issue Intake Form Reactivity:** Changing the selected Key Resource dynamically updates the allowed `eventType` options, pre-selects the primary matching 5M event, sets the default downtime hours and linked production order from the domain matrix, and updates the resource context banner.
- **Event-to-Evidence Relational Matrix:** Changing `eventType` (`MACHINE_BREAKDOWN`, `SUPPLIER_DELAY`, `CAPACITY_CONFLICT`, `SKILL_SHORTAGE`, `DESIGN_CHANGE`, `QUALITY_NCR`, `TREASURY_LAG`) dynamically switches the `evidenceType` combobox to the matching shop-floor proof options (`MACHINE_POWER_LOG`, `WAREHOUSE_DOC`, `CRANE_TELEMETRY`, `SHOPFLOOR_REPORT`, `SUPPLIER_NOTICE`).
- **Fixed Role Identities:**
  - Expert Cartable: `expert.keyres@pars.local`
  - Manager Cartable: `manager.ops@pars.local`
  - CEO / Steering Committee Cartable: `ceo.committee@pars.local`
  - In issue registration, `registrant` is locked to `expert.keyres@pars.local`.


---

## 6. 3D Resource × Event × Title Matrix, "OTHER" Combobox Fallback & Severity-Gated Evaluation (MANG_07 v6 — 2026-12-13)

- **Bold Form Labels & 3D Coupling:** Every form label (`label.app-field > span`) is styled bold to separate labels from user inputs. `resource`, `eventType`, and `titleCombo` form a 3D matrix (`PVPT_ISSUE_TITLE_MATRIX`) where changing `resource` updates `eventType`, `titleCombo`, `evidenceType`, `downtime`, and `orders`, and changing `eventType` updates `titleCombo` and `evidenceType`.
- **"OTHER" Option in Comboboxes:** Every issue-intake combobox (`resource`, `eventType`, `titleCombo`, `evidenceType`) includes an `OTHER` (`سایر`) option, supported by `customTitle` for custom issue titles.
- **Severity-Gated Evaluation & Clean Issue View:** Unrelated reference blocks (`برآورد آموزشی تأخیر منبع` and `فرض توقف، شواهد و تاریخچه`) are removed from the issue panel. When `initialSeverity` is `LOW_EXPERT` or `MEDIUM_MANAGER`, the Expert performs a lightweight unit-level evaluation (`mang07-expert-eval`) and proceeds directly to Solutions; when `initialSeverity` is `CRITICAL_ESCALATE`, evaluation is reserved for the Manager after escalation.


---

## 7. WBS Execution Chain & Three Simultaneous Product/Project Dashboards (MANG_07 v7 — 2026-12-14)

- **Dual Longitudinal & Execution Hierarchy:**
  - Commitment Chain: `ProductFamily (6 Canonical) → Product → Project → Commitment`
  - WBS & Shop-Floor Chain: `Project → WBS (Weighted) → Activity (Assembly/Component) → Production Order (TECO + Evidence)`
- **Three Simultaneous Dashboards (`projects/wbs_economics` & `portfolio/wbs_economics`):**
  1. **Physical Progress Dashboard (`Plan / Actual %`):** Weighted sum of WBS activities, distinguishing raw `TECO` completion from governed `TECO + Workshop Evidence` completion (`SPI`).
  2. **Cost-Based Progress Dashboard (`Plan / Actual %`):** Planned cost derived from `BOM + Routing` (`bom_plan_cost_m + routing_plan_cost_m`) compared against `Actual Cost` and post-`TECO` settlement (`CV`, `CPI`).
  3. **Economic Production Dashboard:** Combines governed physical completion, contract value, actual cost, working-capital carrying cost (`36%` annual rate on delayed cash stages), and protected value into `Realized Economic Value` and `Net Economic Position`.


---

## 8. 16-Component WBS, BOM/Routing & Economic Production Repository (MANG_07 v8 — 2026-12-14)

Expanded `wbs_economic_production` to **16 granular components** across all **6 canonical product families** and **7 projects** (`P-1405` with 5 components, `P-1398` with 3 components, `P-1412` with 3 components, `P-1395` with 2 components, `P-1401`, `PRJ-MOTOR-01`, `PRJ-BUSD-01`), each carrying `bom_qty`, `routing_std_hours`, `routing_actual_hours`, `bom_plan_cost_m`, `routing_plan_cost_m`, `actual_cost_m`, `contract_value_share_m`, `cash_milestone_m`, and `delay_days` for component-level and project-level rollups across the three simultaneous dashboards.


---

## 9. Multi-Agent End-to-End Verification & Cost Progress Rate Display (MANG_07 v9 — 2026-12-14)

Verified all 16 WBS components across 7 projects and 6 canonical families under baseline, `TECO` + evidence state transitions, and missing/invalid weight edge cases; added explicit Plan vs Actual cost progress rate (`costPlanPct` / `costActualPct`) in the project summary view.


---

## 10. Full Database Persistence for Master Data + Runtime Changes, Order Lifecycle & Trend Snapshots (MANG_07 v10 — 2026-12-14)

- **Unified Master + State Persistence:** `emptyLegacy` and `hydrateLegacy` now include `wbsRecords` and `wbsTrendSnapshots` inside the persisted `legacy` workspace section (`PUT /api/workspace/legacy`), preserving WBS order changes, evidence approvals, and trend history across reloads.
- **Controlled Order Lifecycle (`CREATED → REL → PCNF → CNF → TECO`):** Enforces predecessor order completion (`predecessor_order_id`) before `CNF` or `TECO`, blocks backward regressions, and records each transition as a trend snapshot.


---

## 11. Dynamic RACI Matrix Across 16 Features & 3 Cartables with Semantic Guardrails (MANG_07 v11 — 2026-12-17)

- Added `PVPT_DEFAULT_RACI_FEATURES` (16 features `F01`–`F16`) with initial RACI assignments across `ceo`, `manager`, and `expert` cartables.
- Added semantic validation (`validateRaciAssignment`) and runtime override persistence inside `preferences.raciOverrides` with reset support in the Settings (`sources`) view.


---

## 13. Isolated "صفحه طراحی" (Design Studio) & Rollback of v12 Subpage Strip (MANG_07 v13 — 2026-12-17)

- Rolled back the v12 `frame()` action-strip injection so all existing pages remain clean and untouched.
- Added an isolated **«صفحه طراحی» (`design_studio`)** page in the sidebar (available across all 3 cartables) containing all 16 standalone minimal-executive feature UI modules (`F01`–`F16`) with live RACI tags, cartable R/A filters, and persistent per-feature approval (`preferences.approvedDesignFeatures`) prior to final cartable deployment.
