import React from "react";

const formatRp = (val) => `Rp ${Math.round(Number(val || 0)).toLocaleString("id-ID")}`;

/**
 * Tabel breakdown eksekusi DCA bulanan: menampilkan pergeseran hari libur,
 * lot terbeli, belanja riil, dan sisa kas rollover ke bulan berikutnya.
 */
export default function DcaMonthlyBreakdownTable({ breakdown = [] }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] overflow-hidden min-w-0">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
          Rincian Eksekusi Bulanan (Realistic Lot Mode)
        </h3>
        <span className="text-xs font-mono text-slate-500 dark:text-[#8E8E93]">
          {breakdown.length} Periode
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.02] text-slate-500 dark:text-[#8E8E93]">
              <th className="py-2.5 px-3 font-medium">Bln</th>
              <th className="py-2.5 px-3 font-medium">Tgl Eksekusi</th>
              <th className="py-2.5 px-3 font-medium text-right">Harga/Lbr</th>
              <th className="py-2.5 px-3 font-medium text-right">Dana Tersedia</th>
              <th className="py-2.5 px-3 font-medium text-right">Lot Beli</th>
              <th className="py-2.5 px-3 font-medium text-right">Terpakai</th>
              <th className="py-2.5 px-3 font-medium text-right">Kas Rollover</th>
              <th className="py-2.5 px-3 font-medium text-right">Nilai Portofolio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {breakdown.map((row) => (
              <tr
                key={row.monthIndex}
                className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors"
              >
                <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500 dark:text-[#8E8E93]">
                  #{row.monthIndex}
                </td>
                <td className="py-2.5 px-3 font-mono tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                  <span>{row.executionDate}</span>
                  {row.wasHolidayShifted && (
                    <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px]">
                      geser
                    </span>
                  )}
                </td>
                <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-700 dark:text-[#D4D4D8] whitespace-nowrap">
                  {formatRp(row.pricePerShare)}
                </td>
                <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-700 dark:text-[#D4D4D8] whitespace-nowrap">
                  {formatRp(row.availableCash)}
                </td>
                <td className="py-2.5 px-3 font-mono tabular-nums text-right font-semibold whitespace-nowrap">
                  <span
                    className={
                      row.lotsPurchased > 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-400 dark:text-[#636366]"
                    }
                  >
                    {row.lotsPurchased} lot
                  </span>
                </td>
                <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-700 dark:text-[#D4D4D8] whitespace-nowrap">
                  {formatRp(row.spentAmount)}
                </td>
                <td className="py-2.5 px-3 font-mono tabular-nums text-right text-blue-600 dark:text-blue-400 whitespace-nowrap">
                  {formatRp(row.rolloverCash)}
                </td>
                <td className="py-2.5 px-3 font-mono tabular-nums text-right font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                  {formatRp(row.portfolioValue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
