import React, { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CALLOUT_VARIANT_OPTIONS,
  PRACTICE_TAB_OPTIONS,
} from "../../utils/adminLessonBlockConverter";

const BLOCK_TYPE_TITLES = {
  callout: "Edit Kotak Catatan / Callout",
  formula: "Edit Formula Finansial",
  quote: "Edit Kutipan Otoritatif",
  steps: "Edit Langkah-Langkah (Steps)",
  accordion: "Edit Accordion / Penjelasan Tambahan",
  myth_vs_fact: "Edit Mitos vs Fakta Pasar Modal",
  interactive_quiz: "Edit Uji Pemahaman Singkat (Interactive Quiz)",
  practice_mission: "Edit Misi Praktik Terpandu",
};

const INPUT_CLASS =
  "w-full h-9 px-3 rounded-lg text-xs sm:text-sm bg-slate-50 dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-500";
const TEXTAREA_CLASS =
  "w-full p-3 rounded-lg text-xs sm:text-sm bg-slate-50 dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-500 leading-relaxed";

function normalizeBlockDraft(raw) {
  if (!raw || typeof raw !== "object") return { type: "callout", title: "", content: "" };
  const cloned = JSON.parse(JSON.stringify(raw));

  if (cloned.type === "formula" && !Array.isArray(cloned.variables)) {
    cloned.variables = [];
  }
  if (cloned.type === "steps" && !Array.isArray(cloned.steps)) {
    cloned.steps = [{ title: "", description: "" }];
  }
  if (cloned.type === "accordion" && !Array.isArray(cloned.items)) {
    cloned.items = [{ id: `acc-${Date.now()}`, title: "", content: "" }];
  }
  if (cloned.type === "myth_vs_fact" && !Array.isArray(cloned.items)) {
    cloned.items = [{ myth: "", fact: "", sourceLabel: "" }];
  }
  if (cloned.type === "practice_mission" && !Array.isArray(cloned.checklist)) {
    cloned.checklist = [""];
  }
  if (cloned.type === "interactive_quiz") {
    const rawOpts = Array.isArray(cloned.options) ? cloned.options : [];
    const normalized = ["A", "B", "C", "D"].map((letter, idx) => {
      const existing = rawOpts[idx];
      if (typeof existing === "string") return { key: letter, text: existing };
      return { key: existing?.key || letter, text: existing?.text || "" };
    });
    cloned.options = normalized;
    cloned.questionType = cloned.questionType || "multiple_choice";
    cloned.correctAnswer = String(cloned.correctAnswer || "A").toUpperCase();
  }
  return cloned;
}

export default function AdminStructuredBlockModal({
  block,
  onSave,
  onClose,
}) {
  const [draft, setDraft] = useState(() => normalizeBlockDraft(block));

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const updateField = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = { ...draft };
    if (cleaned.type === "callout") {
      cleaned.text = cleaned.content || "";
    }
    if (cleaned.type === "quote") {
      cleaned.text = cleaned.content || "";
    }
    if (cleaned.type === "formula") {
      cleaned.variables = (cleaned.variables || []).filter(
        (v) => v.symbol?.trim() || v.meaning?.trim()
      );
    }
    if (cleaned.type === "steps") {
      cleaned.steps = (cleaned.steps || []).filter(
        (s) => s.title?.trim() || s.description?.trim()
      );
    }
    if (cleaned.type === "accordion") {
      cleaned.items = (cleaned.items || []).filter(
        (it) => it.title?.trim() || it.content?.trim()
      );
    }
    if (cleaned.type === "myth_vs_fact") {
      cleaned.items = (cleaned.items || []).filter(
        (it) => it.myth?.trim() || it.fact?.trim()
      );
    }
    if (cleaned.type === "practice_mission") {
      cleaned.checklist = (cleaned.checklist || [])
        .map((c) => String(c || "").trim())
        .filter(Boolean);
    }
    onSave(cleaned);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={BLOCK_TYPE_TITLES[draft.type] || "Edit Blok Materi"}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[90dvh] rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#262626] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#242424] flex items-center justify-between gap-3 shrink-0">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            {BLOCK_TYPE_TITLES[draft.type] || "Edit Blok Terstruktur"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup editor blok"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1e1e1e] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {draft.type === "callout" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Varian Kotak (Sesuai Tampilan Publik)
                  </label>
                  <select
                    value={draft.variant || "info"}
                    onChange={(e) => updateField("variant", e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {CALLOUT_VARIANT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Label Sumber Inline (Opsional)
                  </label>
                  <input
                    type="text"
                    value={draft.sourceLabel || ""}
                    onChange={(e) => updateField("sourceLabel", e.target.value)}
                    placeholder="Contoh: OJK Sikapi Uangmu"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Judul Kotak
                </label>
                <input
                  type="text"
                  required
                  value={draft.title || ""}
                  onChange={(e) => updateField("title", e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Isi Pesan (mendukung **tebal**, *miring*, `kode`)
                </label>
                <textarea
                  rows={4}
                  required
                  value={draft.content || draft.text || ""}
                  onChange={(e) => updateField("content", e.target.value)}
                  className={TEXTAREA_CLASS}
                />
              </div>
            </>
          )}

          {draft.type === "formula" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Judul Formula
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.title || ""}
                    onChange={(e) => updateField("title", e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Sumber Formula / Regulasi
                  </label>
                  <input
                    type="text"
                    value={draft.sourceLabel || ""}
                    onChange={(e) => updateField("sourceLabel", e.target.value)}
                    placeholder="Contoh: Peraturan BEI No. II-A"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Ekspresi Rumus (bisa beberapa baris)
                </label>
                <textarea
                  rows={3}
                  required
                  value={draft.expression || ""}
                  onChange={(e) => updateField("expression", e.target.value)}
                  className={`${TEXTAREA_CLASS} font-mono`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Penjelasan Rumus
                </label>
                <textarea
                  rows={2}
                  value={draft.explanation || ""}
                  onChange={(e) => updateField("explanation", e.target.value)}
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Keterangan Variabel
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("variables", [
                        ...(draft.variables || []),
                        { symbol: "", meaning: "" },
                      ])
                    }
                    className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-[#243247] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Variabel</span>
                  </button>
                </div>
                {(draft.variables || []).map((v, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-[140px_1fr_36px] gap-2">
                    <input
                      type="text"
                      value={v.symbol || ""}
                      onChange={(e) => {
                        const next = [...draft.variables];
                        next[idx] = { ...next[idx], symbol: e.target.value };
                        updateField("variables", next);
                      }}
                      placeholder="Simbol (mis. ROE)"
                      className={`${INPUT_CLASS} font-mono`}
                    />
                    <input
                      type="text"
                      value={v.meaning || ""}
                      onChange={(e) => {
                        const next = [...draft.variables];
                        next[idx] = { ...next[idx], meaning: e.target.value };
                        updateField("variables", next);
                      }}
                      placeholder="Arti variabel"
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          "variables",
                          draft.variables.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label="Hapus variabel"
                      className="h-9 w-9 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {draft.type === "quote" && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Isi Kutipan
                </label>
                <textarea
                  rows={3}
                  required
                  value={draft.content || draft.text || ""}
                  onChange={(e) => updateField("content", e.target.value)}
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Penulis / Tokoh
                  </label>
                  <input
                    type="text"
                    value={draft.author || ""}
                    onChange={(e) => updateField("author", e.target.value)}
                    placeholder="Contoh: Benjamin Graham"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Peran / Sumber Buku (Opsional)
                  </label>
                  <input
                    type="text"
                    value={draft.role || ""}
                    onChange={(e) => updateField("role", e.target.value)}
                    placeholder="Contoh: The Intelligent Investor"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </>
          )}

          {draft.type === "steps" && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Judul Langkah-Langkah
                </label>
                <input
                  type="text"
                  value={draft.title || ""}
                  onChange={(e) => updateField("title", e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Daftar Langkah
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("steps", [
                        ...(draft.steps || []),
                        { title: "", description: "" },
                      ])
                    }
                    className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-[#243247] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Langkah</span>
                  </button>
                </div>
                {(draft.steps || []).map((st, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 dark:border-[#243247] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-slate-500">
                        Langkah #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            "steps",
                            draft.steps.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-xs text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={st.title || ""}
                      onChange={(e) => {
                        const next = [...draft.steps];
                        next[idx] = { ...next[idx], title: e.target.value };
                        updateField("steps", next);
                      }}
                      placeholder="Judul langkah"
                      className={INPUT_CLASS}
                    />
                    <textarea
                      rows={2}
                      value={st.description || ""}
                      onChange={(e) => {
                        const next = [...draft.steps];
                        next[idx] = { ...next[idx], description: e.target.value };
                        updateField("steps", next);
                      }}
                      placeholder="Penjelasan detail langkah"
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {draft.type === "accordion" && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Judul Accordion
                </label>
                <input
                  type="text"
                  value={draft.title || ""}
                  onChange={(e) => updateField("title", e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Item Pertanyaan / Penjelasan
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("items", [
                        ...(draft.items || []),
                        { id: `acc-${Date.now()}`, title: "", content: "" },
                      ])
                    }
                    className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-[#243247] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Item</span>
                  </button>
                </div>
                {(draft.items || []).map((it, idx) => (
                  <div
                    key={it.id || idx}
                    className="p-3 rounded-xl border border-slate-200 dark:border-[#243247] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-slate-500">
                        Item #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            "items",
                            draft.items.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-xs text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={it.title || ""}
                      onChange={(e) => {
                        const next = [...draft.items];
                        next[idx] = { ...next[idx], title: e.target.value };
                        updateField("items", next);
                      }}
                      placeholder="Judul item"
                      className={INPUT_CLASS}
                    />
                    <textarea
                      rows={2}
                      value={it.content || ""}
                      onChange={(e) => {
                        const next = [...draft.items];
                        next[idx] = { ...next[idx], content: e.target.value };
                        updateField("items", next);
                      }}
                      placeholder="Isi jawaban / penjelasan"
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {draft.type === "myth_vs_fact" && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Judul Blok Mitos vs Fakta
                </label>
                <input
                  type="text"
                  value={draft.title || ""}
                  onChange={(e) => updateField("title", e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Pasangan Mitos vs Fakta
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("items", [
                        ...(draft.items || []),
                        { myth: "", fact: "", sourceLabel: "" },
                      ])
                    }
                    className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-[#243247] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Pasangan</span>
                  </button>
                </div>
                {(draft.items || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-[#243247] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-slate-500">
                        Pasangan #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            "items",
                            draft.items.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-xs text-rose-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-rose-700 dark:text-[#f87171] block">
                          Mitos Umum
                        </label>
                        <textarea
                          rows={3}
                          value={item.myth || ""}
                          onChange={(e) => {
                            const next = [...draft.items];
                            next[idx] = { ...next[idx], myth: e.target.value };
                            updateField("items", next);
                          }}
                          className={TEXTAREA_CLASS}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-emerald-700 dark:text-[#34d399] block">
                          Fakta Resmi
                        </label>
                        <textarea
                          rows={3}
                          value={item.fact || ""}
                          onChange={(e) => {
                            const next = [...draft.items];
                            next[idx] = { ...next[idx], fact: e.target.value };
                            updateField("items", next);
                          }}
                          className={TEXTAREA_CLASS}
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      value={item.sourceLabel || ""}
                      onChange={(e) => {
                        const next = [...draft.items];
                        next[idx] = { ...next[idx], sourceLabel: e.target.value };
                        updateField("items", next);
                      }}
                      placeholder="Sumber Fakta (Contoh: SPM BEI & OJK)"
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {draft.type === "interactive_quiz" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Indikator Konsep
                  </label>
                  <input
                    type="text"
                    value={draft.indicatorConcept || ""}
                    onChange={(e) => updateField("indicatorConcept", e.target.value)}
                    placeholder="Contoh: Konsep Dana Dingin"
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Kunci Jawaban Benar
                  </label>
                  <select
                    value={draft.correctAnswer || "A"}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateField("correctAnswer", val);
                      updateField(
                        "correctOptionIndex",
                        ["A", "B", "C", "D"].indexOf(val)
                      );
                    }}
                    className={INPUT_CLASS}
                  >
                    <option value="A">Pilihan A</option>
                    <option value="B">Pilihan B</option>
                    <option value="C">Pilihan C</option>
                    <option value="D">Pilihan D</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Pertanyaan Cek Pemahaman
                </label>
                <textarea
                  rows={2}
                  required
                  value={draft.question || ""}
                  onChange={(e) => updateField("question", e.target.value)}
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Opsi Jawaban (A - D)
                </span>
                {(draft.options || []).map((opt, idx) => (
                  <div key={opt.key} className="flex items-center gap-2">
                    <span className="w-7 h-9 rounded-lg bg-slate-100 dark:bg-[#162033] border border-slate-200 dark:border-[#243247] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {opt.key}
                    </span>
                    <input
                      type="text"
                      required
                      value={opt.text || ""}
                      onChange={(e) => {
                        const next = [...draft.options];
                        next[idx] = { ...next[idx], text: e.target.value };
                        updateField("options", next);
                      }}
                      className={INPUT_CLASS}
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Pembahasan Resmi
                </label>
                <textarea
                  rows={3}
                  value={draft.explanation || ""}
                  onChange={(e) => updateField("explanation", e.target.value)}
                  className={TEXTAREA_CLASS}
                />
              </div>
            </>
          )}

          {draft.type === "practice_mission" && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Judul Misi Praktik
                </label>
                <input
                  type="text"
                  required
                  value={draft.title || ""}
                  onChange={(e) => updateField("title", e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Tujuan Misi
                </label>
                <textarea
                  rows={2}
                  value={draft.objective || ""}
                  onChange={(e) => updateField("objective", e.target.value)}
                  className={TEXTAREA_CLASS}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Fitur Investpedia Tujuan
                  </label>
                  <select
                    value={draft.targetTab || "dashboard"}
                    onChange={(e) => updateField("targetTab", e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {PRACTICE_TAB_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Kode Emiten (Opsional)
                  </label>
                  <input
                    type="text"
                    value={draft.targetSymbol || ""}
                    onChange={(e) =>
                      updateField("targetSymbol", e.target.value.toUpperCase())
                    }
                    placeholder="Mis. BBCA"
                    className={`${INPUT_CLASS} font-mono uppercase`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Label Tombol CTA
                  </label>
                  <input
                    type="text"
                    value={draft.ctaLabel || ""}
                    onChange={(e) => updateField("ctaLabel", e.target.value)}
                    placeholder="Buka Virtual Trading"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Checklist Langkah Praktik
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField("checklist", [...(draft.checklist || []), ""])
                    }
                    className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-[#243247] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Langkah</span>
                  </button>
                </div>
                {(draft.checklist || []).map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-7 h-9 rounded-lg bg-slate-100 dark:bg-[#162033] border border-slate-200 dark:border-[#243247] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={step || ""}
                      onChange={(e) => {
                        const next = [...draft.checklist];
                        next[idx] = e.target.value;
                        updateField("checklist", next);
                      }}
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          "checklist",
                          draft.checklist.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label="Hapus langkah"
                      className="h-9 w-9 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-[#242424] flex items-center justify-end gap-2 shrink-0 bg-slate-50/70 dark:bg-[#141414]">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-9 px-4 text-xs rounded-xl cursor-pointer"
          >
            Batal
          </Button>
          <Button
            type="submit"
            className="h-9 px-5 text-xs font-semibold rounded-xl bg-[#E5242A] hover:bg-[#C91E25] text-white cursor-pointer"
          >
            Terapkan ke Dokumen
          </Button>
        </div>
      </form>
    </div>
  );
}
