# React Decomposition & Centralized Data Hook Patterns

Reference patterns aligned with `frontend/src/` (React 19, Vite 8, `apiClient.js`, `oxlint`).

## 1. Centralized API Calls with Abortable Custom Hooks

### Forbidden Anti-Pattern (Observed across 18 files in `frontend/src/`)

```jsx
// ANTI-PATTERN: Hardcoded localhost URL, no AbortController, duplicated fetch/error logic
useEffect(() => {
  async function load() {
    const res = await fetch(`http://localhost:5000/api/stocks/${symbol}/quote`);
    const json = await res.json();
    if (json.success) setStockData(json.data);
  }
  load();
}, [symbol]);
```

### Canonical Good Pattern

```js
// frontend/src/services/apiClient.js (extend existing centralized client)
export const stocksApi = {
  getQuote: (symbol, { signal } = {}) =>
    apiRequest(`/stocks/${encodeURIComponent(symbol)}/quote`, { signal }),
  getHistory: (symbol, range = "1y", { signal } = {}) =>
    apiRequest(`/stocks/${encodeURIComponent(symbol)}/history?range=${encodeURIComponent(range)}`, {
      signal,
    }),
};

// frontend/src/hooks/useStockQuote.js
import { useEffect, useState } from "react";
import { stocksApi } from "../services/apiClient";

export function useStockQuote(symbol) {
  const [state, setState] = useState({ data: null, isLoading: true, error: null });

  useEffect(() => {
    if (!symbol) return undefined;
    const controller = new AbortController();

    async function fetchQuote() {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        const res = await stocksApi.getQuote(symbol, { signal: controller.signal });
        setState({ data: res.data, isLoading: false, error: null });
      } catch (err) {
        if (err.name === "AbortError") return;
        setState({ data: null, isLoading: false, error: err.message || "Failed to load quote." });
      }
    }

    fetchQuote();
    return () => controller.abort();
  }, [symbol]);

  return state;
}
```

**Why**: Honors `VITE_API_BASE_URL` in staging/production, prevents race conditions when users switch tickers rapidly (`BBCA -> BBRI`), and keeps components free of low-level HTTP boilerplate.

## 2. Unconditional Hooks & Derived State (Oxlint Compliance)

### Forbidden Anti-Pattern (Previously caused `react/rules-of-hooks` error in `AdminDashboardPage.jsx`)

```jsx
// ANTI-PATTERN: Early return placed BEFORE useMemo/useEffect hooks
export default function AdminDashboardPage({ onBackToDashboard }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated || !isAdmin) {
    return <AdminLoginPage onBackToDashboard={onBackToDashboard} />;
  }
  // Crashes React when login state transitions from false -> true
  const filteredMedia = useMemo(() => filterItems(items, query), [items, query]);
  return <main>{/* ... */}</main>;
}
```

### Canonical Good Pattern

```jsx
// GOOD: All hooks run unconditionally at the top of the component
export default function AdminDashboardPage({ onBackToDashboard }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const filteredMedia = useMemo(() => filterItems(items, query), [items, query]);

  if (!isAuthenticated || !isAdmin) {
    return <AdminLoginPage onBackToDashboard={onBackToDashboard} />;
  }

  return <main>{/* uses filteredMedia */}</main>;
}
```

## 3. Target Extraction Maps for Oversized Frontend Files

Extract incrementally whenever editing one of these files:

| Monolithic File | Safe Extraction Targets |
| :--- | :--- |
| `components/admin/LearningContentStudio.jsx` (2,384 lines) | `utils/lessonHtmlConverter.js` (`blocksToEditableHtml`, `parseEditableHtmlToBlocks`), `components/admin/LessonLibraryTable.jsx`, `components/admin/LessonWysiwygToolbar.jsx`, `components/admin/LessonSettingsDrawer.jsx`, `hooks/useEditorHistory.js` |
| `components/landing/LandingPage.jsx` (1,870 lines) | `components/landing/HeroSection.jsx`, `components/landing/MarketSnapshotGrid.jsx`, `components/landing/CoreModulesSection.jsx`, `components/landing/WorkflowSection.jsx`, `components/landing/LandingFooter.jsx` |
| `components/views/StockTableView.jsx` (1,647 lines) | `hooks/useScreenerData.js`, `components/views/ScreenerFilterBar.jsx`, `components/views/ScreenerDataTable.jsx`, `components/views/ScreenerCompareBar.jsx` |
| `components/admin/AdminQuizManagement.jsx` (1,674 lines) | `components/admin/ModuleQuizGroupCard.jsx`, `components/admin/QuizQuestionFormModal.jsx`, `hooks/useAdminQuizzes.js` |
| `components/learning/UserLearningPage.jsx` (1,384 lines) | `components/learning/CourseSidebar.jsx`, `components/learning/ModuleQuizModal.jsx`, `components/learning/AiTutorDrawer.jsx`, `components/learning/StudyNotesPanel.jsx` |

**Fast Refresh Rule**: Keep pure helper functions and constants in `.js` files (not exported alongside React components in `.jsx` files) to eliminate `react/only-export-components` warnings.
