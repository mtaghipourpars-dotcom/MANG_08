# PVPT UI/UX Redesign Specification (v14)

## 1. Design Philosophy
- **Deep Midnight Obsidian Dark Theme (Default):** High-contrast layered dark navy surfaces (`#070B14`, `#0D1424`, `#131D33`) instead of flat grey, preserving readability during long executive and operational sessions.
- **3 Live Themes via Design Tokens:** `Dark` (default), `Light`, and `High-Contrast` persisted in `localStorage`.
- **Three-Level Information Hierarchy:**
  - **Level 1 (Primary):** Above-the-fold KPIs (VaR, PNR, Net Economic Production, TECO Count), 3-pillar summary (Physical, Cost, Economic), and top 2 urgent decisions.
  - **Level 2 (Secondary):** Full-width filterable 16-component WBS & Production Order table.
  - **Level 3 (Tertiary):** Focused (`max-width: 820px`) single-order inspection, predecessor check, and live TECO + evidence action that recalculates Level 1 metrics immediately.
