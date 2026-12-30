/**
 * Lossless Converter: Structured Lesson Blocks <-> Continuous WYSIWYG Document HTML
 *
 * Prinsip Desain:
 * - Teks mengalir (heading, paragraph, list, table, image, divider, code) tetap
 *   dapat diedit langsung secara inline di permukaan contentEditable.
 * - Blok EdTech terstruktur (callout dengan varian/sumber, formula dengan variabel,
 *   quote dengan penulis/peran, steps, accordion, interactive_quiz, myth_vs_fact,
 *   practice_mission) dirender dengan visual 1:1 menyerupai halaman publik serta
 *   menyimpan payload JSON utuh di atribut data-block-payload agar round-trip
 *   edit -> simpan -> muat ulang 100% lossless tanpa menghilangkan field apa pun.
 */

export const CALLOUT_VARIANT_OPTIONS = [
  { value: "info", label: "Informasi Penting / Pemantik" },
  { value: "concept", label: "Konsep Penting" },
  { value: "tip", label: "Tips Praktis" },
  { value: "warning", label: "Peringatan Risiko" },
  { value: "note", label: "Catatan Tambahan" },
  { value: "summary", label: "Intisari / Kesimpulan Materi" },
];

export const AUTHORITY_TIER_OPTIONS = [
  { value: "TIER_1_REGULATOR", label: "Tier 1 - Regulator & Otoritas RI" },
  { value: "TIER_2_ACADEMIC", label: "Tier 2 - Literatur Akademik & Profesi" },
  { value: "TIER_3_PRIMARY_DATA", label: "Tier 3 - Data Primer Emiten" },
];

export const BLOOM_LEVEL_OPTIONS = [
  { value: "C1", label: "Bloom C1 (Mengingat)" },
  { value: "C1-C2", label: "Bloom C1-C2 (Mengingat & Memahami)" },
  { value: "C2", label: "Bloom C2 (Memahami)" },
  { value: "C2-C3", label: "Bloom C2-C3 (Memahami & Menerapkan)" },
  { value: "C3", label: "Bloom C3 (Menerapkan)" },
  { value: "C3-C4", label: "Bloom C3-C4 (Menerapkan & Menganalisis)" },
  { value: "C4", label: "Bloom C4 (Menganalisis)" },
];

export const PRACTICE_TAB_OPTIONS = [
  { value: "dashboard", label: "Dashboard IDX80" },
  { value: "market", label: "Market Sentiment" },
  { value: "screener", label: "Stock Screener" },
  { value: "komparasi", label: "Stock Comparison" },
  { value: "stock-detail", label: "Detail Emiten (Stock Detail)" },
  { value: "watchlist", label: "Watchlist" },
  { value: "simulasi", label: "Virtual Trading Simulator" },
  { value: "portofolio", label: "Portofolio Virtual" },
  { value: "portfolio-health", label: "Portfolio Health Score (PHS)" },
  { value: "simulasi-dca", label: "DCA Simulator (Mode Lot Realistis)" },
  { value: "simulasi-historis", label: "Simulasi Historis (Lump Sum)" },
  { value: "ai", label: "AI Financial Assistant" },
];

const CALLOUT_VISUAL_CLASSES = {
  info: {
    box: "bg-slate-50 dark:bg-[#121318] border-slate-200 dark:border-[#262936] border-l-slate-700 dark:border-l-slate-300",
    title: "text-slate-900 dark:text-slate-100",
    badge: "INFORMASI",
  },
  note: {
    box: "bg-slate-50 dark:bg-[#0f172a] border-slate-200 dark:border-[#243247] border-l-slate-500",
    title: "text-slate-900 dark:text-slate-100",
    badge: "CATATAN",
  },
  tip: {
    box: "bg-emerald-50/60 dark:bg-[#071f14]/60 border-emerald-200 dark:border-[#123d28] border-l-emerald-600 dark:border-l-[#34d399]",
    title: "text-emerald-900 dark:text-[#34d399]",
    badge: "TIPS PRAKTIS",
  },
  warning: {
    box: "bg-rose-50/60 dark:bg-[#220c10]/70 border-rose-200 dark:border-[#49171e] border-l-[#e3252f]",
    title: "text-rose-900 dark:text-[#f87171]",
    badge: "PERINGATAN RISIKO",
  },
  concept: {
    box: "bg-slate-50 dark:bg-[#141113] border-slate-200 dark:border-[#2e2225] border-l-[#e3252f]",
    title: "text-slate-900 dark:text-white",
    badge: "KONSEP KUNCI",
  },
  summary: {
    box: "bg-slate-100/80 dark:bg-[#0f172a] border-slate-300 dark:border-[#243247] border-l-slate-900 dark:border-l-white",
    title: "text-slate-900 dark:text-white",
    badge: "INTISARI MATERI",
  },
};

export function escapeHtml(raw = "") {
  return String(raw || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatInlineMarkdownToHtml(raw = "") {
  let html = escapeHtml(raw);
  html = html.replace(/&lt;u&gt;([\s\S]*?)&lt;\/u&gt;/gi, "<u>$1</u>");
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-[#E5242A] underline font-medium">$1</a>'
  );
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  html = html.replace(
    /`([^`]+)`/g,
    '<code class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[0.9em]">$1</code>'
  );
  html = html.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  return html;
}

export function encodeBlockPayload(block) {
  try {
    return encodeURIComponent(JSON.stringify(block));
  } catch {
    return "";
  }
}

export function decodeBlockPayload(encoded) {
  if (!encoded) return null;
  try {
    return JSON.parse(decodeURIComponent(encoded));
  } catch {
    return null;
  }
}

export function createDefaultBlock(type) {
  const id = `block-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case "callout":
      return {
        id,
        type: "callout",
        variant: "info",
        title: "Informasi Penting",
        content: "Tuliskan catatan, pertanyaan pemantik, atau intisari materi di sini.",
        sourceLabel: "",
      };
    case "formula":
      return {
        id,
        type: "formula",
        title: "Formula Finansial",
        expression: "ROE = (Laba Bersih / Total Ekuitas) x 100%",
        explanation: "Jelaskan arti hasil rumus dan konteks penggunaannya.",
        sourceLabel: "CFA Institute",
        variables: [
          { symbol: "Laba Bersih", meaning: "Net Income tahunan atau TTM" },
          { symbol: "Total Ekuitas", meaning: "Total Equity pemilik entitas induk" },
        ],
      };
    case "quote":
      return {
        id,
        type: "quote",
        content: "Tuliskan kutipan prinsip investasi atau definisi otoritatif di sini.",
        author: "Benjamin Graham",
        role: "The Intelligent Investor",
      };
    case "steps":
      return {
        id,
        type: "steps",
        title: "Langkah-Langkah Praktis",
        steps: [
          { title: "Langkah 1", description: "Jelaskan tindakan pertama yang perlu dilakukan investor." },
          { title: "Langkah 2", description: "Jelaskan tindakan kedua secara runtut." },
        ],
      };
    case "accordion":
      return {
        id,
        type: "accordion",
        title: "Pertanyaan & Penjelasan Tambahan",
        items: [
          {
            id: `${id}-acc-1`,
            title: "Kapan aturan ini memiliki pengecualian?",
            content: "Jelaskan kondisi pengecualian (misalnya perbedaan sektor perbankan vs manufaktur).",
          },
        ],
      };
    case "myth_vs_fact":
      return {
        id,
        type: "myth_vs_fact",
        title: "Mitos vs Fakta Pasar Modal",
        items: [
          {
            myth: "Tuliskan kesalahpahaman umum yang sering dipercaya pemula.",
            fact: "Tuliskan fakta resmi yang meluruskan mitos tersebut secara akurat.",
            sourceLabel: "OJK / BEI",
          },
        ],
      };
    case "interactive_quiz":
      return {
        id,
        type: "interactive_quiz",
        questionType: "multiple_choice",
        indicatorConcept: "Evaluasi Konsep Materi",
        question: "Tuliskan pertanyaan cek pemahaman singkat untuk menguji materi di atas.",
        options: [
          { key: "A", text: "Pilihan jawaban A" },
          { key: "B", text: "Pilihan jawaban B" },
          { key: "C", text: "Pilihan jawaban C" },
          { key: "D", text: "Pilihan jawaban D" },
        ],
        correctAnswer: "A",
        explanation: "Jelaskan mengapa pilihan tersebut benar beserta dasar aturan/rumusnya.",
      };
    case "practice_mission":
      return {
        id,
        type: "practice_mission",
        title: "Misi Praktik Investpedia",
        objective: "Arahkan pengguna langsung mempraktikkan teori materi ini pada fitur nyata Investpedia.",
        checklist: [
          "Buka fitur Investpedia yang dituju melalui tombol di bawah.",
          "Amati indikator utama yang dibahas pada materi ini.",
          "Catat temuan Anda di Catatan Belajar.",
        ],
        targetTab: "dashboard",
        targetSymbol: "",
        ctaLabel: "Mulai Praktik di Investpedia",
      };
    default:
      return {
        id,
        type: "paragraph",
        content: "",
      };
  }
}

function buildWidgetActionToolbarHtml(labelText) {
  return `<div class="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-200/80 dark:border-[#243247] bg-slate-100/80 dark:bg-[#131d31] text-[11px] select-none">
    <span class="font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">${escapeHtml(labelText)}</span>
    <span class="inline-flex items-center gap-1.5">
      <button type="button" data-widget-action="edit" class="px-2.5 py-1 rounded-md bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-[#334155] hover:border-slate-500 text-slate-800 dark:text-slate-100 font-semibold cursor-pointer">Edit Blok</button>
      <button type="button" data-widget-action="delete" class="px-2 py-1 rounded-md bg-white dark:bg-[#0f172a] border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold cursor-pointer">Hapus</button>
    </span>
  </div>`;
}

/**
 * Merender 1 blok terstruktur sebagai kartu widget WYSIWYG 1:1 menyerupai tampilan publik
 * lengkap dengan payload JSON utuh untuk round-trip lossless.
 */
export function renderStructuredBlockWidgetHtml(block) {
  if (!block || typeof block !== "object") return "";
  const payload = encodeBlockPayload(block);
  const blockType = escapeHtml(block.type || "callout");
  const blockId = escapeHtml(block.id || "");
  const wrapperStart = `<div data-structured-block="true" data-block-type="${blockType}" data-block-id="${blockId}" data-block-payload="${payload}" contenteditable="false" class="my-5 rounded-xl border border-slate-200 dark:border-[#243247] overflow-hidden shadow-2xs not-prose">`;
  const wrapperEnd = `</div>`;

  switch (block.type) {
    case "callout": {
      const variant = CALLOUT_VISUAL_CLASSES[block.variant]
        ? block.variant
        : "info";
      const style = CALLOUT_VISUAL_CLASSES[variant];
      const textBody = block.content || block.text || "";
      return `${wrapperStart}${buildWidgetActionToolbarHtml(
        `Kotak ${style.badge}`
      )}<div class="p-4 border-l-4 ${style.box} space-y-1.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-semibold uppercase tracking-wider ${style.title}">${escapeHtml(
            block.title || style.badge
          )}</div>
          ${
            block.sourceLabel
              ? `<span class="text-[10px] font-mono text-slate-500 dark:text-slate-400">Sumber: ${escapeHtml(
                  block.sourceLabel
                )}</span>`
              : ""
          }
        </div>
        <div class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">${formatInlineMarkdownToHtml(
          textBody
        )}</div>
      </div>${wrapperEnd}`;
    }

    case "formula": {
      const varsHtml =
        Array.isArray(block.variables) && block.variables.length > 0
          ? `<div class="pt-2.5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">${block.variables
              .map(
                (v) =>
                  `<div><code class="font-mono font-bold text-[#E5242A] dark:text-[#f87171]">${escapeHtml(
                    v.symbol || ""
                  )}</code> <span class="text-slate-600 dark:text-slate-400">: ${escapeHtml(
                    v.meaning || ""
                  )}</span></div>`
              )
              .join("")}</div>`
          : "";
      return `${wrapperStart}${buildWidgetActionToolbarHtml(
        "Formula Finansial"
      )}<div class="p-4 bg-slate-50 dark:bg-[#0b111b] space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">${escapeHtml(
            block.title || "Rumus Perhitungan"
          )}</span>
          ${
            block.sourceLabel
              ? `<span class="text-[10px] font-mono px-2 py-0.5 rounded bg-white dark:bg-[#141720] border border-slate-200 dark:border-[#243247] text-slate-500">${escapeHtml(
                  block.sourceLabel
                )}</span>`
              : ""
          }
        </div>
        <div class="p-3.5 rounded-lg bg-white dark:bg-[#141720] border border-slate-200 dark:border-[#262b38] font-mono font-semibold text-xs sm:text-sm text-center text-slate-900 dark:text-white whitespace-pre-wrap">${escapeHtml(
          block.expression || block.content || ""
        )}</div>
        ${
          block.explanation
            ? `<p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed m-0">${formatInlineMarkdownToHtml(
                block.explanation
              )}</p>`
            : ""
        }
        ${varsHtml}
      </div>${wrapperEnd}`;
    }

    case "quote": {
      const textBody = block.content || block.text || "";
      return `${wrapperStart}${buildWidgetActionToolbarHtml(
        "Kutipan Otoritatif"
      )}<div class="p-4 bg-white dark:bg-[#0b111b]">
        <div class="pl-4 py-1 border-l-2 border-slate-900 dark:border-slate-200 italic text-sm text-slate-800 dark:text-slate-200 space-y-1">
          <p class="m-0">&ldquo;${formatInlineMarkdownToHtml(textBody)}&rdquo;</p>
          ${
            block.author
              ? `<div class="text-xs not-italic font-medium text-slate-500 dark:text-slate-400">- ${escapeHtml(
                  block.author
                )}${block.role ? `, ${escapeHtml(block.role)}` : ""}</div>`
              : ""
          }
        </div>
      </div>${wrapperEnd}`;
    }

    case "steps": {
      const stepsHtml = (block.steps || [])
        .map(
          (st, idx) => `<div class="flex items-start gap-3">
            <span class="w-6 h-6 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">${
              idx + 1
            }</span>
            <div class="min-w-0 flex-1 space-y-0.5">
              <div class="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">${escapeHtml(
                st.title || ""
              )}</div>
              <div class="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">${formatInlineMarkdownToHtml(
                st.description || ""
              )}</div>
            </div>
          </div>`
        )
        .join("");
      return `${wrapperStart}${buildWidgetActionToolbarHtml(
        "Langkah-Langkah (Steps)"
      )}<div class="p-4 bg-slate-50/70 dark:bg-[#0f172a] space-y-3">
        ${
          block.title
            ? `<div class="text-sm font-semibold text-slate-900 dark:text-white">${escapeHtml(
                block.title
              )}</div>`
            : ""
        }
        <div class="space-y-2.5">${stepsHtml}</div>
      </div>${wrapperEnd}`;
    }

    case "accordion": {
      const itemsHtml = (block.items || [])
        .map(
          (it) => `<div class="p-3 bg-white dark:bg-[#0b111b] space-y-1">
            <div class="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">${escapeHtml(
              it.title || ""
            )}</div>
            <div class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">${formatInlineMarkdownToHtml(
              it.content || ""
            )}</div>
          </div>`
        )
        .join("");
      return `${wrapperStart}${buildWidgetActionToolbarHtml(
        "Accordion / Penjelasan Tambahan"
      )}<div class="divide-y divide-slate-200 dark:divide-[#243247]">
        ${
          block.title
            ? `<div class="px-4 py-2 bg-slate-50 dark:bg-[#0f172a] text-xs font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(
                block.title
              )}</div>`
            : ""
        }
        ${itemsHtml}
      </div>${wrapperEnd}`;
    }

    case "myth_vs_fact": {
      const rowsHtml = (block.items || [])
        .map(
          (item) => `<div class="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-[#243247]">
            <div class="p-3.5 bg-rose-50/40 dark:bg-[#220c10]/35 space-y-1">
              <div class="text-[11px] font-semibold uppercase tracking-wider text-rose-700 dark:text-[#f87171]">Mitos Umum</div>
              <div class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">${formatInlineMarkdownToHtml(
                item.myth || ""
              )}</div>
            </div>
            <div class="p-3.5 bg-emerald-50/40 dark:bg-[#062c19]/35 space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-1">
                <span class="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-[#34d399]">Fakta Resmi</span>
                ${
                  item.sourceLabel
                    ? `<span class="text-[10px] font-mono text-slate-500 dark:text-slate-400">${escapeHtml(
                        item.sourceLabel
                      )}</span>`
                    : ""
                }
              </div>
              <div class="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">${formatInlineMarkdownToHtml(
                item.fact || ""
              )}</div>
            </div>
          </div>`
        )
        .join("");
      return `${wrapperStart}${buildWidgetActionToolbarHtml(
        block.title || "Mitos vs Fakta Pasar Modal"
      )}<div class="divide-y divide-slate-200 dark:divide-[#243247]">${rowsHtml}</div>${wrapperEnd}`;
    }

    case "interactive_quiz": {
      const opts = Array.isArray(block.options) ? block.options : [];
      const correctKey = String(block.correctAnswer || "A").toUpperCase();
      const optsHtml = opts
        .map((opt, idx) => {
          const key = typeof opt === "string" ? ["A", "B", "C", "D"][idx] || String(idx + 1) : opt.key || ["A", "B", "C", "D"][idx];
          const text = typeof opt === "string" ? opt : opt.text || "";
          const isRight = String(key).toUpperCase() === correctKey;
          return `<div class="px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 ${
            isRight
              ? "bg-emerald-50 dark:bg-[#062c19]/60 border-emerald-300 dark:border-[#0e4429] text-emerald-900 dark:text-[#34d399] font-semibold"
              : "bg-white dark:bg-[#0b111b] border-slate-200 dark:border-[#243247] text-slate-700 dark:text-slate-300"
          }">
            <span><strong class="font-mono mr-1.5">${escapeHtml(key)}.</strong>${escapeHtml(text)}</span>
            ${isRight ? `<span class="text-[10px] font-mono uppercase">Kunci</span>` : ""}
          </div>`;
        })
        .join("");

      return `${wrapperStart}${buildWidgetActionToolbarHtml(
        `Uji Pemahaman Singkat${block.indicatorConcept ? ` • ${block.indicatorConcept}` : ""}`
      )}<div class="p-4 bg-slate-50 dark:bg-[#0f172a] space-y-3">
        <div class="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">${formatInlineMarkdownToHtml(
          block.question || ""
        )}</div>
        <div class="space-y-1.5">${optsHtml}</div>
        ${
          block.explanation
            ? `<div class="p-3 rounded-lg bg-white dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] text-xs text-slate-600 dark:text-slate-300"><strong>Pembahasan:</strong> ${formatInlineMarkdownToHtml(
                block.explanation
              )}</div>`
            : ""
        }
      </div>${wrapperEnd}`;
    }

    case "practice_mission": {
      const tabLabel =
        PRACTICE_TAB_OPTIONS.find((t) => t.value === block.targetTab)?.label ||
        block.targetTab ||
        "Dashboard";
      const checklistHtml = (block.checklist || [])
        .map(
          (step, idx) => `<li class="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            <span class="w-5 h-5 rounded bg-white dark:bg-[#162033] border border-slate-200 dark:border-[#243247] text-[11px] font-mono font-bold flex items-center justify-center shrink-0">${
              idx + 1
            }</span>
            <span>${formatInlineMarkdownToHtml(step)}</span>
          </li>`
        )
        .join("");

      return `${wrapperStart}${buildWidgetActionToolbarHtml(
        `Misi Praktik Terpandu -> ${tabLabel}${block.targetSymbol ? ` (${block.targetSymbol})` : ""}`
      )}<div class="p-4 bg-slate-50 dark:bg-[#0d1526] space-y-3">
        <div class="text-sm font-bold text-slate-900 dark:text-white">${escapeHtml(
          block.title || "Misi Praktik Investpedia"
        )}</div>
        ${
          block.objective
            ? `<div class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${formatInlineMarkdownToHtml(
                block.objective
              )}</div>`
            : ""
        }
        ${checklistHtml ? `<ol class="space-y-1.5 list-none p-0 m-0">${checklistHtml}</ol>` : ""}
        <div class="pt-1">
          <span class="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold">${escapeHtml(
            block.ctaLabel || "Mulai Praktik di Investpedia"
          )}</span>
        </div>
      </div>${wrapperEnd}`;
    }

    default:
      return `${wrapperStart}${buildWidgetActionToolbarHtml(blockType)}<div class="p-3 text-xs text-slate-600 dark:text-slate-300">${escapeHtml(
        block.title || block.content || blockType
      )}</div>${wrapperEnd}`;
  }
}

const STRUCTURED_WIDGET_TYPES = new Set([
  "callout",
  "formula",
  "quote",
  "steps",
  "accordion",
  "myth_vs_fact",
  "interactive_quiz",
  "practice_mission",
]);

export function blocksToEditableHtml(contentBlocksInput) {
  const blocks = Array.isArray(contentBlocksInput?.blocks)
    ? contentBlocksInput.blocks
    : Array.isArray(contentBlocksInput)
      ? contentBlocksInput
      : [];

  if (blocks.length === 0) {
    return "<p>Mulai tulis isi materi pembelajaran di sini...</p>";
  }

  const htmlParts = [];

  for (const block of blocks) {
    if (!block || typeof block !== "object") continue;

    if (STRUCTURED_WIDGET_TYPES.has(block.type)) {
      htmlParts.push(renderStructuredBlockWidgetHtml(block));
      continue;
    }

    const textVal = block.content ?? block.text ?? "";

    switch (block.type) {
      case "heading": {
        const level = [1, 2, 3].includes(Number(block.level))
          ? Number(block.level)
          : 2;
        const tag = level === 1 ? "h1" : level === 3 ? "h3" : "h2";
        htmlParts.push(
          `<${tag} data-block-id="${escapeHtml(block.id || "")}">${formatInlineMarkdownToHtml(
            textVal
          )}</${tag}>`
        );
        break;
      }

      case "paragraph": {
        htmlParts.push(`<p>${formatInlineMarkdownToHtml(textVal)}</p>`);
        break;
      }

      case "list": {
        const isOrdered = Boolean(block.ordered || block.style === "ordered");
        const tag = isOrdered ? "ol" : "ul";
        const itemsHtml = (block.items || [])
          .map((it) => `<li>${formatInlineMarkdownToHtml(String(it || ""))}</li>`)
          .join("");
        htmlParts.push(`<${tag}>${itemsHtml || "<li>Poin pembahasan</li>"}</${tag}>`);
        break;
      }

      case "code": {
        htmlParts.push(
          `<pre data-block-type="code" data-language="${escapeHtml(
            block.language || "financial"
          )}" data-caption="${escapeHtml(block.caption || "")}">${escapeHtml(
            block.code || textVal
          )}</pre>`
        );
        break;
      }

      case "table": {
        const headers = Array.isArray(block.headers) ? block.headers : [];
        const rows = Array.isArray(block.rows) ? block.rows : [];
        const thead =
          headers.length > 0
            ? `<thead><tr>${headers
                .map((h) => `<th>${formatInlineMarkdownToHtml(String(h ?? ""))}</th>`)
                .join("")}</tr></thead>`
            : "";
        const tbody = `<tbody>${rows
          .map(
            (row) =>
              `<tr>${(Array.isArray(row) ? row : [])
                .map((cell) => `<td>${formatInlineMarkdownToHtml(String(cell ?? ""))}</td>`)
                .join("")}</tr>`
          )
          .join("")}</tbody>`;
        htmlParts.push(
          `<table data-caption="${escapeHtml(block.caption || "")}" data-source-label="${escapeHtml(
            block.sourceLabel || ""
          )}">${thead}${tbody}</table>`
        );
        break;
      }

      case "image": {
        if (block.url) {
          htmlParts.push(
            `<figure data-block-type="image"><img src="${escapeHtml(
              block.url
            )}" alt="${escapeHtml(block.alt || block.caption || "Ilustrasi")}" />${
              block.caption
                ? `<figcaption>${escapeHtml(block.caption)}</figcaption>`
                : ""
            }</figure>`
          );
        }
        break;
      }

      case "divider": {
        htmlParts.push("<hr />");
        break;
      }

      case "video":
      case "attachment":
      case "related": {
        htmlParts.push(renderStructuredBlockWidgetHtml(block));
        break;
      }

      default: {
        if (textVal) {
          htmlParts.push(`<p>${formatInlineMarkdownToHtml(textVal)}</p>`);
        }
        break;
      }
    }
  }

  return htmlParts.join("\n");
}

function serializeInlineNodeToMarkdown(node) {
  if (!node) return "";
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent || "";
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return "";

  const tag = node.tagName.toLowerCase();
  const inner = Array.from(node.childNodes)
    .map(serializeInlineNodeToMarkdown)
    .join("");

  if (tag === "strong" || tag === "b") {
    return inner.trim() ? `**${inner.trim()}**` : "";
  }
  if (tag === "em" || tag === "i") {
    return inner.trim() ? `*${inner.trim()}*` : "";
  }
  if (tag === "u") {
    return inner.trim() ? `<u>${inner.trim()}</u>` : "";
  }
  if (tag === "del" || tag === "s" || tag === "strike") {
    return inner.trim() ? `~~${inner.trim()}~~` : "";
  }
  if (tag === "code") {
    return inner.trim() ? `\`${inner.trim()}\`` : "";
  }
  if (tag === "a") {
    const href = node.getAttribute("href") || "https://www.idx.co.id";
    return `[${inner.trim() || href}](${href})`;
  }
  if (tag === "br") {
    return "\n";
  }
  return inner;
}

export function parseEditableHtmlToBlocks(htmlString = "") {
  if (typeof DOMParser === "undefined") {
    return [];
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${htmlString}</div>`, "text/html");
  const root = doc.body.firstChild;
  if (!root) return [];

  const blocks = [];
  let counter = 1;
  const nextId = () => `block-${String(counter++).padStart(3, "0")}`;

  const processElement = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent || "").trim();
      if (txt) {
        blocks.push({
          id: nextId(),
          type: "paragraph",
          content: txt,
          text: txt,
          alignment: "left",
        });
      }
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;

    // 1. Lossless deserialization untuk seluruh kartu blok EdTech terstruktur
    if (node.getAttribute("data-structured-block") === "true") {
      const decoded = decodeBlockPayload(node.getAttribute("data-block-payload"));
      if (decoded && typeof decoded === "object" && decoded.type) {
        blocks.push({
          ...decoded,
          id: decoded.id || nextId(),
        });
      }
      return;
    }

    const tag = node.tagName.toLowerCase();

    if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
      const level = tag === "h1" ? 1 : tag === "h3" || tag === "h4" ? 3 : 2;
      const text = serializeInlineNodeToMarkdown(node).trim();
      if (text) {
        blocks.push({
          id: node.getAttribute("data-block-id") || nextId(),
          type: "heading",
          level,
          content: text,
          text,
          alignment: "left",
        });
      }
      return;
    }

    if (tag === "ul" || tag === "ol") {
      const items = Array.from(node.querySelectorAll(":scope > li"))
        .map((li) => serializeInlineNodeToMarkdown(li).trim())
        .filter(Boolean);
      if (items.length > 0) {
        blocks.push({
          id: nextId(),
          type: "list",
          ordered: tag === "ol",
          style: tag === "ol" ? "ordered" : "unordered",
          items,
        });
      }
      return;
    }

    if (tag === "blockquote") {
      const rawText = serializeInlineNodeToMarkdown(node).trim();
      if (!rawText) return;
      const bType = node.getAttribute("data-block-type");
      const colonMatch = rawText.match(/^\*\*([^*]+)\*\*:\s*([\s\S]+)$/);
      if (bType === "callout" || colonMatch) {
        const title =
          node.getAttribute("data-title") ||
          (colonMatch ? colonMatch[1].replace(/:$/, "").trim() : "Catatan Penting");
        const content = colonMatch
          ? colonMatch[2].trim()
          : rawText.replace(new RegExp(`^\\*\\*${title}:?\\*\\*\\s*`, "i"), "").trim();
        blocks.push({
          id: nextId(),
          type: "callout",
          variant: node.getAttribute("data-variant") || "concept",
          title,
          content: content || rawText,
          text: content || rawText,
        });
      } else {
        blocks.push({
          id: nextId(),
          type: "quote",
          content: rawText,
          text: rawText,
          author: "",
        });
      }
      return;
    }

    if (tag === "pre") {
      const rawCode = (node.textContent || "").trim();
      if (!rawCode) return;
      const bType = node.getAttribute("data-block-type");
      if (bType === "code") {
        blocks.push({
          id: nextId(),
          type: "code",
          language: node.getAttribute("data-language") || "financial",
          code: rawCode,
          caption: node.getAttribute("data-caption") || "",
        });
      } else {
        const lines = rawCode
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        blocks.push({
          id: nextId(),
          type: "formula",
          title: node.getAttribute("data-title") || "Formula Finansial",
          expression: lines[0] || rawCode,
          explanation: lines.slice(1).join(" • ") || "",
        });
      }
      return;
    }

    if (tag === "table") {
      const headerCells = Array.from(node.querySelectorAll("thead th, thead td"));
      const bodyRows = Array.from(node.querySelectorAll("tbody tr"));
      let headers = headerCells.map((c) => serializeInlineNodeToMarkdown(c).trim());
      let rows = bodyRows.map((tr) =>
        Array.from(tr.querySelectorAll("td, th")).map((c) =>
          serializeInlineNodeToMarkdown(c).trim()
        )
      );
      if (headers.length === 0 && rows.length > 0) {
        headers = rows[0];
        rows = rows.slice(1);
      }
      const sourceLabel = node.getAttribute("data-source-label") || "";
      blocks.push({
        id: nextId(),
        type: "table",
        hasHeader: true,
        caption: node.getAttribute("data-caption") || "",
        ...(sourceLabel ? { sourceLabel } : {}),
        headers: headers.length > 0 ? headers : ["Kolom 1", "Kolom 2"],
        rows,
      });
      return;
    }

    if (tag === "figure" || tag === "img") {
      const imgEl = tag === "img" ? node : node.querySelector("img");
      const capEl = tag === "figure" ? node.querySelector("figcaption") : null;
      if (imgEl && imgEl.getAttribute("src")) {
        const caption = capEl ? (capEl.textContent || "").trim() : "";
        blocks.push({
          id: nextId(),
          type: "image",
          url: imgEl.getAttribute("src"),
          alt: imgEl.getAttribute("alt") || caption || "Ilustrasi materi",
          caption,
          size: "lg",
          alignment: "center",
        });
      }
      return;
    }

    if (tag === "hr") {
      blocks.push({
        id: nextId(),
        type: "divider",
        style: "line",
      });
      return;
    }

    const nestedImg = node.querySelector && node.querySelector("img");
    if (nestedImg && nestedImg.getAttribute("src")) {
      blocks.push({
        id: nextId(),
        type: "image",
        url: nestedImg.getAttribute("src"),
        alt: nestedImg.getAttribute("alt") || "Ilustrasi materi",
        caption: "",
        size: "lg",
        alignment: "center",
      });
    }

    if (tag === "div" && node.children.length > 0) {
      const hasBlockChildren = Array.from(node.children).some(
        (ch) =>
          ch.getAttribute("data-structured-block") === "true" ||
          ["p", "h1", "h2", "h3", "ul", "ol", "table", "blockquote", "pre", "figure", "hr"].includes(
            ch.tagName.toLowerCase()
          )
      );
      if (hasBlockChildren) {
        Array.from(node.childNodes).forEach(processElement);
        return;
      }
    }

    const paraText = serializeInlineNodeToMarkdown(node).trim();
    if (paraText) {
      blocks.push({
        id: nextId(),
        type: "paragraph",
        content: paraText,
        text: paraText,
        alignment: "left",
      });
    }
  };

  Array.from(root.childNodes).forEach(processElement);

  if (blocks.length === 0) {
    blocks.push({
      id: "block-001",
      type: "paragraph",
      content: "",
      text: "",
      alignment: "left",
    });
  }

  return blocks;
}
