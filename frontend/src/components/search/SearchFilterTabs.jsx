import React from "react";

/**
 * SearchFilterTabs: Filter sektor saham IDX80 pada Global Search Modal.
 */
export default function SearchFilterTabs({
  activeCategory,
  setActiveCategory,
  darkMode,
}) {
  const categories = [
    { id: "ALL", label: "Semua" },
    { id: "FINANCIALS", label: "Perbankan" },
    { id: "ENERGY", label: "Energi" },
    { id: "CONSUMER", label: "Konsumer" },
    { id: "TECH", label: "Teknologi" },
    { id: "INFRA", label: "Infrastruktur" },
    { id: "BASIC", label: "Bahan Baku" },
  ];

  return (
    <div className="px-3.5 sm:px-5 pt-2.5 pb-2 select-none border-b border-slate-200 dark:border-[#2a2e39]">
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
        {categories.map((cat) => {
          const isSelected = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`min-h-[30px] px-3 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                isSelected
                  ? darkMode
                    ? "bg-white text-slate-950 shadow-xs"
                    : "bg-slate-900 text-white shadow-xs"
                  : darkMode
                    ? "bg-[#2a2e39]/60 hover:bg-[#2a2e39] text-[#d1d4dc]"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
