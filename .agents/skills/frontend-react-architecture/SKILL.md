---
name: frontend-react-architecture
description: >-
  Enforces React/Vite component decomposition, centralized apiClient.js data hooks, duplicate and
  dead-component avoidance, .jsx/.tsx consistency, dense financial chart and table render performance,
  and Investpedia monochrome/financial palette tokens in frontend/src/. Use when creating, editing,
  or refactoring React pages, UI components, custom hooks, charts, or API fetch logic in the
  Investpedia frontend.
---

# Frontend React Architecture Standards (Investpedia)

## 1. Active vs Dead/Duplicate Component Map

Before editing any frontend component, verify active imports from `frontend/src/App.jsx`. The following files in `frontend/src/` are **verified dead duplicates or unused demos** — NEVER edit them, NEVER import from them, and remove them only when explicitly scoped:

| Active Component (Use This) | Dead / Duplicate File (Do Not Touch) |
| :--- | :--- |
| `components/layout/AppHeader.jsx` | `components/AppHeader.jsx` |
| `components/stock-detail/TradingViewChart.jsx` | `components/TradingViewChart.jsx` |
| `components/dashboard/DashboardView.jsx` | `components/views/DashboardView.jsx` |
| `components/stock-detail/StockDetailCard.jsx` | `components/StockDetailCard.jsx` (unused shim) |
| `components/admin/AdminDashboardPage.jsx` + `LearningContentStudio.jsx` | `components/admin/AdminModuleManagement.jsx`, `AdminModuleFormModal.jsx`, `pages/Admin*.jsx` |
| `components/views/StockTableView.jsx` + `UserLearningPage.jsx` | `components/views/ScreenerView.jsx`, `MarketSentimentView.jsx`, `InvestmentHealthView.jsx`, `AiAssistantView.jsx` |
| Production `components/ui/*` primitives | `components/ui/crypto-dashboard.tsx`, `demo.tsx`, `glass-folder-demo.tsx`, `demos/background-plus.tsx` |

## 2. Mandatory `apiClient.js` Usage (Zero Hardcoded Localhost)

- Currently 18 frontend files bypass `frontend/src/services/apiClient.js` with hardcoded `fetch("http://localhost:5000/api/...")` calls (including `App.jsx`, `DashboardView.jsx`, `LandingPage.jsx`, `StockTableView.jsx`, `ComparisonView.jsx`, `WatchlistView.jsx`, `StockDetailCard.jsx`).
- **Rule**: Every new or modified API call MUST go through a typed domain module in `frontend/src/services/apiClient.js` (e.g., `stocksApi`, `newsApi`, `learningApi`, `adminApi`, `aiTutorApi`) using `API_BASE_URL` (`import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api"`).
- Wrap multi-request data fetching in dedicated custom hooks (`frontend/src/hooks/useStockQuote.js`, `useScreenerQuery.js`, etc.) with `AbortController` cleanup and explicit `loading`, `error` (with retry action), and `empty` UI states.

## 3. Decomposition Rules for Monolithic Components

Any component over **250-300 lines** MUST be decomposed incrementally when touched (priority targets: `LearningContentStudio.jsx` 2,384 lines, `LandingPage.jsx` 1,870 lines, `AdminQuizManagement.jsx` 1,674 lines, `StockTableView.jsx` 1,647 lines, `FinancialStatementsTable.jsx` 1,442 lines, `UserLearningPage.jsx` 1,384 lines, `AdminDashboardPage.jsx` 1,183 lines, `ComparisonView.jsx` 1,092 lines):
- **Pure Helpers Outside Components**: Move HTML/block converters (`blocksToEditableHtml`, `parseEditableHtmlToBlocks`), financial formatters (IDR `Rp 8.850`, Indonesian comma decimals `+1,25%`, Lot units), and constants (`LEVEL_META`, `SCREENER_RANGE_FIELDS`) into plain `.js` utility modules so React Fast Refresh (`react/only-export-components`) stays clean.
- **Container vs Presentational Split**: Keep state, side effects, and `apiClient` calls in a thin container/hook; pass plain props to focused presentational sections (header bar, filter bar, table/chart canvas, modal dialog).
- **Strict Rules of Hooks**: Declare all `useState`, `useMemo`, `useCallback`, and `useEffect` hooks unconditionally at the top of components BEFORE any early `return` guard (enforced deterministically by `frontend/.oxlintrc.json`). Avoid synchronous `setState` inside `useEffect` when derived state or event handlers suffice.

## 4. `.jsx` / `.tsx` Consistency Policy

- Core application features (`App.jsx`, `components/admin/`, `components/dashboard/`, `components/learning/`, `components/stock-detail/`, `components/views/`) use **JavaScript (`.jsx`/`.js`)**.
- `components/ui/` contains Radix/shadcn primitives in `.tsx` without a `tsconfig.json`.
- **Rule**: Author new Investpedia feature components and hooks in `.jsx` / `.js` to match the active app codebase. Do not introduce new `.tsx` files or 1-line `.tsx -> .jsx` re-export shims unless the repository adopts an explicit `tsconfig.json` and `tsc --noEmit` build gate.

## 5. Rendering Performance & Investpedia Visual Tokens

- **Dense Tables & Charts**: Memoize heavy derived datasets (`useMemo`) and isolate `lightweight-charts` / `recharts` canvases in dedicated components with `ResizeObserver` cleanup and `chart.remove()` on unmount. Never recreate chart instances on hover or unrelated state changes.
- **Investpedia Color Discipline** (migrated from `design.md`, `index.css`, and Investpedia financial palette rules):
  - Monochrome surfaces: Light `bg-white` / `bg-slate-50` + `border-slate-200`; Dark `bg-[#080808]` / `bg-[#101010]` / `bg-[#12151e]` + hairline `border-[#272727]`.
  - Flat institutional cards: prefer crisp 1px borders over heavy box shadows (`shadow-lg`, `shadow-xl`) on cards and panels.
  - Authentic financial green (positive/gain): pill `bg-[#062c19] border-[#0e4429] text-[#34d399]` (dark) / `bg-emerald-50 border-emerald-200 text-emerald-700` (light); solid tag `bg-[#008a4b] text-white`.
  - Authentic financial red (negative/loss): pill `bg-[#2a0e12] border-[#4c151c] text-[#f87171]` (dark) / `bg-rose-50 border-rose-200 text-rose-700` (light); solid tag `bg-[#c52838] text-white`.
  - Tabular numerals: apply `font-mono tabular-nums` to all prices, percentages, lot counts, and financial ratios.

## 6. Reference Guides

- Decomposition blueprints, `apiClient` custom hook examples, and hook rules: [react-decomposition-patterns.md](./references/react-decomposition-patterns.md)
- Investpedia design tokens, Indonesian financial formatting, and chart/table performance patterns: [ui-consistency-performance.md](./references/ui-consistency-performance.md)
