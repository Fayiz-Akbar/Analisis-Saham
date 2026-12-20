import React, { useState } from "react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ExternalLink, Newspaper, TrendingDown, TrendingUp } from "lucide-react";

const getSafeHref = (raw) => {
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
};

const fmtNum = (val, digits = 2) => {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return "-";
  return Number(val).toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};

const fmtIdr = (val) => {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return "-";
  return `Rp ${Number(val).toLocaleString("id-ID", { maximumFractionDigits: 0 })}`;
};

const fmtPct = (val) => {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return "-";
  const n = Number(val);
  return `${n > 0 ? "+" : ""}${n.toFixed(2).replace(".", ",")}%`;
};

const fmtNewsDate = (raw) => {
  if (!raw) return "";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function SentimentTag({ sentiment }) {
  const s = String(sentiment || "NEUTRAL").toUpperCase();
  if (s === "POSITIVE") {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
        Positif
      </span>
    );
  }
  if (s === "NEGATIVE") {
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
        Negatif
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-white/[0.07] dark:text-zinc-300">
      Netral
    </span>
  );
}

function QuarterlyBarWidget({ widget }) {
  const data = Array.isArray(widget?.data) ? widget.data : [];
  if (data.length === 0) return null;

  const hasRevenue = Boolean(widget.hasRevenue);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#111319] p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <h5 className="text-xs sm:text-[13px] font-semibold text-slate-950 dark:text-white">
            {widget.title}
          </h5>
          {widget.subtitle && (
            <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-zinc-400">
              {widget.subtitle}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {data.map((q) => (
            <div
              key={q.period}
              className="px-2 py-1 rounded-lg bg-white dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.07] text-right"
            >
              <div className="text-[10px] text-slate-500 dark:text-zinc-400 leading-none">
                {q.period}
              </div>
              <div className="text-[11px] font-mono font-semibold tabular-nums text-slate-950 dark:text-white mt-0.5 leading-none">
                {q.netIncomeT !== null ? `${fmtNum(q.netIncomeT)} T` : "-"}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="h-[190px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(148,163,184,0.18)"
            />
            <XAxis
              dataKey="period"
              tick={{ fontSize: 11, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}T`}
            />
            <Tooltip
              cursor={{ fill: "rgba(148,163,184,0.08)" }}
              contentStyle={{
                backgroundColor: "#0f1117",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "10px",
                fontSize: "12px",
                color: "#f4f4f5",
              }}
              formatter={(value, name) => [
                `Rp ${fmtNum(value)} T`,
                name === "revenueT" ? "Pendapatan" : "Laba Bersih",
              ]}
            />
            {hasRevenue && (
              <Bar
                dataKey="revenueT"
                name="revenueT"
                fill="#64748b"
                radius={[6, 6, 0, 0]}
                maxBarSize={28}
              />
            )}
            <Bar
              dataKey="netIncomeT"
              name="netIncomeT"
              fill="#10b981"
              radius={[6, 6, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-zinc-400">
        <span>Satuan dalam Rp Triliun (sumber laporan kuartalan terbaru)</span>
        <span className="font-mono">
          {hasRevenue ? "Abu-abu: Pendapatan / Hijau: Laba Bersih" : "Hijau: Laba Bersih"}
        </span>
      </div>
    </div>
  );
}

function NewsCardItem({ item }) {
  const [imgFailed, setImgFailed] = useState(false);
  const href = getSafeHref(item.url);
  if (!href) return null;

  const dateLabel = fmtNewsDate(item.publishedAt);
  const showThumb = item.imageUrl && !imgFailed;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-black/35 hover:border-slate-300 dark:hover:border-white/20 p-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
    >
      {showThumb ? (
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-16 h-14 sm:w-[72px] sm:h-[58px] rounded-lg object-cover shrink-0 bg-slate-100 dark:bg-white/[0.05]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-zinc-400 flex items-center justify-center shrink-0"
        >
          <Newspaper className="w-4 h-4" />
        </div>
      )}

      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-medium text-slate-900 dark:text-zinc-100 group-hover:text-slate-950 dark:group-hover:text-white leading-snug line-clamp-2">
            {item.title}
          </p>
          <ExternalLink
            className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover:text-slate-700 dark:text-zinc-500 dark:group-hover:text-zinc-200 mt-0.5"
            aria-hidden="true"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500 dark:text-zinc-400">
          <SentimentTag sentiment={item.sentiment} />
          <span className="font-mono font-semibold text-slate-700 dark:text-zinc-300">
            {item.symbol}
          </span>
          <span className="truncate max-w-[140px]">{item.source}</span>
          {dateLabel && <span className="tabular-nums">{dateLabel}</span>}
        </div>
      </div>
    </a>
  );
}

function NewsCardsWidget({ widget }) {
  const items = Array.isArray(widget?.items) ? widget.items : [];
  if (items.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#111319] p-3.5 sm:p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h5 className="text-xs sm:text-[13px] font-semibold text-slate-950 dark:text-white">
          {widget.title}
        </h5>
        {widget.subtitle && (
          <span className="text-[10px] text-slate-500 dark:text-zinc-400">
            {widget.subtitle}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {items.map((item, idx) => (
          <NewsCardItem key={`${item.url}-${idx}`} item={item} />
        ))}
      </div>
    </div>
  );
}

function PriceTrendWidget({ widget }) {
  const series = Array.isArray(widget?.series) ? widget.series : [];
  if (series.length < 2) return null;

  const isPositive = Number(widget.return3mPct ?? widget.dailyChangePercent ?? 0) >= 0;
  const strokeColor = isPositive ? "#10b981" : "#f43f5e";
  const gradientId = `ai-price-grad-${widget.symbol || "idx"}`;

  const stats = [
    { label: "Harga", value: fmtIdr(widget.latestPrice) },
    { label: "1 Bulan", value: fmtPct(widget.return1mPct) },
    { label: "3 Bulan", value: fmtPct(widget.return3mPct) },
    { label: "MA20", value: fmtIdr(widget.ma20) },
    { label: "MA50", value: fmtIdr(widget.ma50) },
    {
      label: "RSI-14",
      value: widget.rsi14 !== null && widget.rsi14 !== undefined ? fmtNum(widget.rsi14, 1) : "-",
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#111319] p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h5 className="text-xs sm:text-[13px] font-semibold text-slate-950 dark:text-white">
            {widget.title}
          </h5>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            {widget.subtitle}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold tabular-nums ${
            Number(widget.dailyChangePercent ?? 0) >= 0
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
          }`}
        >
          {Number(widget.dailyChangePercent ?? 0) >= 0 ? (
            <TrendingUp className="w-3 h-3" aria-hidden="true" />
          ) : (
            <TrendingDown className="w-3 h-3" aria-hidden="true" />
          )}
          {fmtPct(widget.dailyChangePercent)}
        </span>
      </div>

      <div className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={series} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={strokeColor} stopOpacity={0.28} />
                <stop offset="95%" stopColor={strokeColor} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(148,163,184,0.16)"
            />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              domain={["auto", "auto"]}
              tick={{ fontSize: 10, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => Number(v).toLocaleString("id-ID")}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0f1117",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "10px",
                fontSize: "12px",
                color: "#f4f4f5",
              }}
              formatter={(value, name) => [
                fmtIdr(value),
                name === "ma20" ? "MA20" : "Harga Penutupan",
              ]}
            />
            <Area
              type="monotone"
              dataKey="close"
              stroke={strokeColor}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 3.5 }}
            />
            <Line
              type="monotone"
              dataKey="ma20"
              stroke="#94a3b8"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {stats.map((st) => (
          <div
            key={st.label}
            className="rounded-lg bg-white dark:bg-black/35 border border-slate-200/80 dark:border-white/[0.06] px-2 py-1.5"
          >
            <div className="text-[10px] text-slate-500 dark:text-zinc-400">
              {st.label}
            </div>
            <div className="text-[11px] font-mono font-semibold tabular-nums text-slate-950 dark:text-white mt-0.5 truncate">
              {st.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FundamentalMetricsWidget({ widget }) {
  const items = Array.isArray(widget?.items) ? widget.items : [];
  if (items.length === 0) return null;

  if (items.length === 1) {
    const f = items[0];
    const kpis = [
      { label: "Harga", value: fmtIdr(f.price) },
      { label: "PER", value: f.peRatio !== null ? `${fmtNum(f.peRatio)}x` : "-" },
      { label: "PBV", value: f.pbvRatio !== null ? `${fmtNum(f.pbvRatio)}x` : "-" },
      { label: "ROE", value: fmtPct(f.roe) },
      { label: "NPM", value: fmtPct(f.netProfitMargin) },
      { label: "DER", value: f.der !== null ? `${fmtNum(f.der)}x` : "-" },
      { label: "Laba Bersih", value: f.netIncomeT !== null ? `Rp ${fmtNum(f.netIncomeT)} T` : "-" },
      { label: "Div. Yield", value: fmtPct(f.dividendYield) },
    ];
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#111319] p-3.5 sm:p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h5 className="text-xs sm:text-[13px] font-semibold text-slate-950 dark:text-white">
            {widget.title}
          </h5>
          <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400">
            {widget.subtitle}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {kpis.map((k) => (
            <div
              key={k.label}
              className="rounded-xl bg-white dark:bg-black/35 border border-slate-200/80 dark:border-white/[0.06] px-2.5 py-2"
            >
              <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                {k.label}
              </div>
              <div className="text-xs font-mono font-semibold tabular-nums text-slate-950 dark:text-white mt-0.5">
                {k.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-slate-50/70 dark:bg-[#111319] p-3.5 sm:p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h5 className="text-xs sm:text-[13px] font-semibold text-slate-950 dark:text-white">
          {widget.title}
        </h5>
        <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400">
          {widget.subtitle}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-[11px] font-mono tabular-nums">
          <thead>
            <tr className="border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-400">
              <th className="py-1.5 pr-3 font-sans font-medium">Emiten</th>
              <th className="py-1.5 px-2 text-right font-sans font-medium">Harga</th>
              <th className="py-1.5 px-2 text-right font-sans font-medium">PER</th>
              <th className="py-1.5 px-2 text-right font-sans font-medium">PBV</th>
              <th className="py-1.5 px-2 text-right font-sans font-medium">ROE</th>
              <th className="py-1.5 pl-2 text-right font-sans font-medium">DER</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.05]">
            {items.map((f) => (
              <tr key={f.symbol} className="text-slate-900 dark:text-zinc-100">
                <td className="py-1.5 pr-3 font-semibold">{f.symbol}</td>
                <td className="py-1.5 px-2 text-right">{fmtIdr(f.price)}</td>
                <td className="py-1.5 px-2 text-right">
                  {f.peRatio !== null ? `${fmtNum(f.peRatio)}x` : "-"}
                </td>
                <td className="py-1.5 px-2 text-right">
                  {f.pbvRatio !== null ? `${fmtNum(f.pbvRatio)}x` : "-"}
                </td>
                <td className="py-1.5 px-2 text-right">{fmtPct(f.roe)}</td>
                <td className="py-1.5 pl-2 text-right">
                  {f.der !== null ? `${fmtNum(f.der)}x` : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AiMessageWidgets({ widgets = [] }) {
  if (!Array.isArray(widgets) || widgets.length === 0) return null;

  return (
    <div className="space-y-3 pt-1">
      {widgets.map((widget, idx) => {
        const key = widget?.id || `${widget?.type}-${idx}`;
        if (widget?.type === "quarterly_bar") {
          return <QuarterlyBarWidget key={key} widget={widget} />;
        }
        if (widget?.type === "news_cards") {
          return <NewsCardsWidget key={key} widget={widget} />;
        }
        if (widget?.type === "price_trend") {
          return <PriceTrendWidget key={key} widget={widget} />;
        }
        if (widget?.type === "fundamental_metrics") {
          return <FundamentalMetricsWidget key={key} widget={widget} />;
        }
        return null;
      })}
    </div>
  );
}
