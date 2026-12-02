# UI Consistency & Financial Render Performance (Investpedia)

## 1. Investpedia Palette & Surface Discipline

Extracted from `design.md`, `frontend/src/index.css`, and repo-specific financial palette rules:

| Element | Light Mode | Dark Mode (Default) |
| :--- | :--- | :--- |
| App Canvas | `bg-white` / `bg-slate-50` | `bg-[#080808]` |
| Primary Card Surface | `bg-white border border-slate-200` | `bg-[#101010] border border-[#272727]` |
| Elevated Control / Input | `bg-slate-100 border border-slate-200` | `bg-[#12151e] border border-slate-800/90` |
| Positive / Bullish Pill | `bg-emerald-50 border-emerald-200 text-emerald-700` | `bg-[#062c19] border-[#0e4429] text-[#34d399]` |
| Positive Solid Tag | `bg-[#008a4b] text-white font-bold` | `bg-[#008a4b] text-white font-bold` |
| Negative / Bearish Pill | `bg-rose-50 border-rose-200 text-rose-700` | `bg-[#2a0e12] border-[#4c151c] text-[#f87171]` |
| Negative Solid Tag | `bg-[#c52838] text-white font-bold` | `bg-[#c52838] text-white font-bold` |
| Neutral Badge | `bg-slate-100 border-slate-200 text-slate-600` | `bg-[#1a1f2c] border-slate-700 text-slate-300` |

- **No Neon / Heavy Shadows**: Avoid glowing neon greens/cyans and floating `shadow-lg`/`shadow-xl` boxes on standard cards; rely on crisp 1px borders and clean typographic hierarchy.
- **Indonesian Financial Formatting**:
  - Currency: `Rp 8.850` (dot thousands separator, `toLocaleString("id-ID")`).
  - Percentages: `+1,25%` / `-0,56%` (2 decimals, comma decimal separator for localized views).
  - Lot notation: always integer lots (`1 lot = 100 lembar`).
  - Numeric alignment: always use `font-mono tabular-nums` so table columns align vertically.

## 2. Chart & Dense Table Performance Patterns

### Forbidden Anti-Pattern (Unstable Chart Lifecycle & Inline Unmemoized Sorting)

```jsx
// ANTI-PATTERN: Recreates Lightweight Charts instance on every parent render
// and re-sorts 80+ stocks inside JSX on every keystroke/hover.
export function StockChartAndTable({ candles, stocks, search }) {
  useEffect(() => {
    const chart = createChart(containerRef.current, { width: 800, height: 400 });
    chart.addCandlestickSeries().setData(candles);
    // Missing chart.remove() and ResizeObserver disconnect -> memory leak!
  });

  return (
    <table>
      {stocks
        .filter((s) => s.symbol.includes(search))
        .sort((a, b) => b.marketCap - a.marketCap)
        .map((row) => <tr key={row.symbol}>{/* ... */}</tr>)}
    </table>
  );
}
```

### Canonical Good Pattern

```jsx
// GOOD: Single chart instance with proper disposal, ResizeObserver, and memoized table rows
useEffect(() => {
  const el = containerRef.current;
  if (!el) return undefined;

  const chart = createChart(el, { width: el.clientWidth, height: 420 });
  const series = chart.addSeries(CandlestickSeries);
  chartRef.current = chart;
  seriesRef.current = series;

  const ro = new ResizeObserver(() => {
    chart.applyOptions({ width: el.clientWidth });
  });
  ro.observe(el);

  return () => {
    ro.disconnect();
    chart.remove();
    chartRef.current = null;
    seriesRef.current = null;
  };
}, []);

useEffect(() => {
  if (seriesRef.current && Array.isArray(candles)) {
    seriesRef.current.setData(candles);
  }
}, [candles]);

const visibleRows = useMemo(() => {
  const q = deferredSearch.trim().toLowerCase();
  const filtered = q
    ? stocks.filter((s) => s.symbol.toLowerCase().includes(q) || s.companyName.toLowerCase().includes(q))
    : stocks;
  return [...filtered].sort((a, b) => (b.marketCap ?? 0) - (a.marketCap ?? 0));
}, [stocks, deferredSearch]);
```

**Why**: Prevents canvas leaks on tab switches (`StockDetailCard` / `ComparisonView`), keeps 80-row screener/financial tables smooth during typing via `useDeferredValue` + `useMemo`, and avoids dark/light mode flash by updating chart options without tearing down the DOM container.
