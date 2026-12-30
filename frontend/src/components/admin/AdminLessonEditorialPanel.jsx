import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  AUTHORITY_TIER_OPTIONS,
  BLOOM_LEVEL_OPTIONS,
} from "../../utils/adminLessonBlockConverter";
import { getSafeExternalUrl } from "../../utils/safeUrl";

const TIER_PILL_STYLES = {
  TIER_1_REGULATOR: {
    label: "Regulator & Otoritas RI",
    className:
      "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]",
  },
  TIER_2_ACADEMIC: {
    label: "Literatur Akademik & Profesi",
    className:
      "bg-slate-100 border-slate-200 text-slate-700 dark:bg-[#162033] dark:border-[#243247] dark:text-slate-300",
  },
  TIER_3_PRIMARY_DATA: {
    label: "Data Primer Emiten",
    className:
      "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-300",
  },
};

const INPUT_SM =
  "w-full h-9 px-3 rounded-lg text-xs bg-white dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-500";

function formatShortDate(raw) {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return String(raw).slice(0, 10);
  }
}

/**
 * Strip Metadata Kredibilitas + Editor Tujuan Pembelajaran
 * Ditempatkan persis di bawah Judul & Ringkasan (1:1 posisi halaman publik).
 */
export function AdminEditorialHeaderMeta({
  editorialMeta,
  onChangeEditorialMeta,
  version = 1,
  submoduleTitle,
  onChangeSubmoduleTitle,
  learningObjectives = [],
  onChangeLearningObjectives,
}) {
  const [metaExpanded, setMetaExpanded] = useState(false);

  const verifiedLabel = formatShortDate(editorialMeta?.verifiedAt);

  return (
    <div className="space-y-4">
      {/* Live Editorial Trust Strip (1:1 Publik) + Tombol Expand Edit */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-200 dark:border-[#0e4429] bg-emerald-50 dark:bg-[#062c19] text-emerald-800 dark:text-[#34d399] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {verifiedLabel ? `Diverifikasi ${verifiedLabel}` : "Belum diverifikasi"}
              </span>
            </span>

            {editorialMeta?.regulatoryBasis && (
              <span className="inline-flex items-center px-2 py-0.5 rounded border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 font-medium">
                Basis: {editorialMeta.regulatoryBasis}
              </span>
            )}

            {editorialMeta?.bloomLevel && (
              <span className="inline-flex items-center px-2 py-0.5 rounded border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#0f172a] text-slate-600 dark:text-slate-400 font-mono">
                Bloom {editorialMeta.bloomLevel}
              </span>
            )}

            <span className="inline-flex items-center px-2 py-0.5 rounded border border-slate-200 dark:border-[#243247] bg-white dark:bg-[#0b111b] text-slate-500 font-mono">
              v{version}
            </span>

            <span className="inline-flex items-center px-2 py-0.5 rounded border border-slate-200 dark:border-[#243247] bg-white dark:bg-[#0b111b] text-slate-500">
              Edukasi Non-Rekomendasi
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMetaExpanded((prev) => !prev)}
            className="h-7 px-2.5 rounded-lg border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#141414] hover:border-slate-400 text-[11px] font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Edit Metadata Trust</span>
            {metaExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {metaExpanded && (
          <div className="p-4 rounded-xl border border-slate-200 dark:border-[#243247] bg-slate-50/80 dark:bg-[#0f172a] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                Tanggal Verifikasi
              </label>
              <input
                type="date"
                value={(editorialMeta?.verifiedAt || "").slice(0, 10)}
                onChange={(e) =>
                  onChangeEditorialMeta({
                    ...editorialMeta,
                    verifiedAt: e.target.value,
                  })
                }
                className={INPUT_SM}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                Basis Regulasi / Literatur
              </label>
              <input
                type="text"
                value={editorialMeta?.regulatoryBasis || ""}
                onChange={(e) =>
                  onChangeEditorialMeta({
                    ...editorialMeta,
                    regulatoryBasis: e.target.value,
                  })
                }
                placeholder="Mis. UU Pasar Modal • SPM BEI"
                className={INPUT_SM}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                Tingkat Kognitif Bloom
              </label>
              <select
                value={editorialMeta?.bloomLevel || "C1-C2"}
                onChange={(e) =>
                  onChangeEditorialMeta({
                    ...editorialMeta,
                    bloomLevel: e.target.value,
                  })
                }
                className={INPUT_SM}
              >
                {BLOOM_LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                Kurator / Peninjau Materi
              </label>
              <input
                type="text"
                value={editorialMeta?.reviewedBy || ""}
                onChange={(e) =>
                  onChangeEditorialMeta({
                    ...editorialMeta,
                    reviewedBy: e.target.value,
                  })
                }
                placeholder="Tim Kurikulum Pasar Modal Investpedia"
                className={INPUT_SM}
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                Label Sub-Topik / Sub-Modul
              </label>
              <input
                type="text"
                value={submoduleTitle || ""}
                onChange={(e) => onChangeSubmoduleTitle(e.target.value)}
                placeholder="Konsep Dasar Saham"
                className={INPUT_SM}
              />
            </div>
          </div>
        )}
      </div>

      {/* Inline Editor Tujuan Pembelajaran (1:1 Posisi Publik) */}
      <div className="border-l-2 border-slate-300 dark:border-[#334155] pl-4 py-1 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Tujuan Pembelajaran
          </span>
          <button
            type="button"
            onClick={() =>
              onChangeLearningObjectives([...(learningObjectives || []), ""])
            }
            className="h-7 px-2 rounded-md border border-slate-200 dark:border-[#243247] bg-white dark:bg-[#141414] hover:border-slate-400 text-[11px] font-semibold text-slate-700 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Tambah Tujuan</span>
          </button>
        </div>

        <div className="space-y-1.5">
          {(learningObjectives || []).map((obj, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
              <input
                type="text"
                value={obj}
                onChange={(e) => {
                  const next = [...learningObjectives];
                  next[idx] = e.target.value;
                  onChangeLearningObjectives(next);
                }}
                placeholder="Contoh: Memahami definisi saham sebagai bukti kepemilikan bisnis..."
                className="flex-1 h-8 px-2.5 rounded-lg text-xs sm:text-sm bg-slate-50/80 dark:bg-[#141414] border border-transparent hover:border-slate-200 dark:hover:border-[#2a2a2a] focus:border-slate-400 focus:bg-white dark:focus:bg-[#0b111b] text-slate-700 dark:text-slate-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={() =>
                  onChangeLearningObjectives(
                    learningObjectives.filter((_, i) => i !== idx)
                  )
                }
                aria-label="Hapus tujuan pembelajaran"
                className="w-7 h-7 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Editor Referensi & Sumber Otoritatif Terstruktur (Tier 1 - Tier 3)
 * Ditempatkan persis di bawah permukaan dokumen (1:1 posisi halaman publik).
 */
export function AdminReferencesSection({
  references = [],
  onChangeReferences,
  reviewedBy = "",
}) {
  const [editingIdx, setEditingIdx] = useState(null);

  const handleAddReference = () => {
    const newRef = {
      id: `ref-${Date.now().toString(36)}`,
      title: "",
      source: "",
      authorityTier: "TIER_1_REGULATOR",
      documentCode: "",
      publishedYear: new Date().getFullYear(),
      url: "https://",
      verifiedAt: new Date().toISOString().slice(0, 10),
      scopeNote: "",
    };
    const next = [...references, newRef];
    onChangeReferences(next);
    setEditingIdx(next.length - 1);
  };

  const updateRefField = (idx, key, value) => {
    const next = [...references];
    next[idx] = { ...next[idx], [key]: value };
    onChangeReferences(next);
  };

  return (
    <section
      aria-label="Kelola referensi dan sumber otoritatif"
      className="pt-6 border-t border-slate-200 dark:border-[#243247] space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0"
            aria-hidden="true"
          />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Referensi & Sumber Otoritatif ({references.length})
          </h3>
          {reviewedBy && (
            <span className="hidden sm:inline text-xs text-slate-500">
              • Kurator: {reviewedBy}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddReference}
          className="h-8 px-3 rounded-lg border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#141414] hover:border-slate-400 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#E5242A]" />
          <span>Tambah Referensi</span>
        </button>
      </div>

      {references.length === 0 ? (
        <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-[#243247] text-xs text-slate-500 text-center">
          Belum ada referensi resmi. Tambahkan minimal 1 sumber Tier 1 (OJK/BEI/KSEI/PSAK) atau Tier 2 (CFA/Graham/Damodaran).
        </div>
      ) : (
        <div className="space-y-2.5">
          {references.map((ref, idx) => {
            const isEditing = editingIdx === idx;
            const tierStyle = TIER_PILL_STYLES[ref?.authorityTier] || null;
            const safeUrl = getSafeExternalUrl(ref?.url);

            return (
              <div
                key={ref?.id || idx}
                className="p-4 rounded-xl border border-slate-200 dark:border-[#243247] bg-slate-50/70 dark:bg-[#0f172a] space-y-2.5"
              >
                {!isEditing ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {tierStyle && (
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-semibold ${tierStyle.className}`}
                          >
                            {tierStyle.label}
                          </span>
                        )}
                        {ref?.documentCode && (
                          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                            {ref.documentCode}
                            {ref.publishedYear ? ` (${ref.publishedYear})` : ""}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingIdx(idx)}
                          className="h-7 px-2.5 rounded-md border border-slate-200 dark:border-[#334155] bg-white dark:bg-[#141414] text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onChangeReferences(
                              references.filter((_, i) => i !== idx)
                            );
                            if (editingIdx === idx) setEditingIdx(null);
                          }}
                          className="h-7 px-2 rounded-md border border-rose-200 dark:border-rose-900/60 text-rose-600 text-[11px] font-semibold cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm">
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-slate-100 underline underline-offset-4"
                        >
                          <span>{ref?.title || safeUrl}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {ref?.title || "(Referensi tanpa judul)"}
                        </span>
                      )}
                      {ref?.source && (
                        <span className="ml-1.5 text-xs text-slate-500">
                          ({ref.source})
                        </span>
                      )}
                    </div>

                    {ref?.scopeNote && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {ref.scopeNote}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                          Judul Dokumen / Buku *
                        </label>
                        <input
                          type="text"
                          value={ref?.title || ""}
                          onChange={(e) =>
                            updateRefField(idx, "title", e.target.value)
                          }
                          placeholder="Contoh: Peraturan BEI No. II-A"
                          className={INPUT_SM}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                          Penerbit / Lembaga *
                        </label>
                        <input
                          type="text"
                          value={ref?.source || ""}
                          onChange={(e) =>
                            updateRefField(idx, "source", e.target.value)
                          }
                          placeholder="Contoh: PT Bursa Efek Indonesia (BEI)"
                          className={INPUT_SM}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                          Tier Otoritas
                        </label>
                        <select
                          value={ref?.authorityTier || "TIER_1_REGULATOR"}
                          onChange={(e) =>
                            updateRefField(idx, "authorityTier", e.target.value)
                          }
                          className={INPUT_SM}
                        >
                          {AUTHORITY_TIER_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                          Kode Regulasi / Edisi
                        </label>
                        <input
                          type="text"
                          value={ref?.documentCode || ""}
                          onChange={(e) =>
                            updateRefField(idx, "documentCode", e.target.value)
                          }
                          placeholder="Mis. UU No. 8/1995"
                          className={INPUT_SM}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                          Tahun & Tgl Cek
                        </label>
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="number"
                            min={1950}
                            max={2100}
                            value={ref?.publishedYear || ""}
                            onChange={(e) =>
                              updateRefField(
                                idx,
                                "publishedYear",
                                e.target.value ? Number(e.target.value) : ""
                              )
                            }
                            placeholder="2024"
                            className={`${INPUT_SM} font-mono`}
                          />
                          <input
                            type="date"
                            value={(ref?.verifiedAt || "").slice(0, 10)}
                            onChange={(e) =>
                              updateRefField(idx, "verifiedAt", e.target.value)
                            }
                            className={INPUT_SM}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                        URL Resmi (HTTPS)
                      </label>
                      <input
                        type="url"
                        value={ref?.url || ""}
                        onChange={(e) =>
                          updateRefField(idx, "url", e.target.value)
                        }
                        placeholder="https://www.idx.co.id/..."
                        className={`${INPUT_SM} font-mono`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block">
                        Catatan Cakupan Rujukan
                      </label>
                      <textarea
                        rows={2}
                        value={ref?.scopeNote || ""}
                        onChange={(e) =>
                          updateRefField(idx, "scopeNote", e.target.value)
                        }
                        placeholder="Bagian atau konsep apa yang dirujuk dari sumber ini..."
                        className="w-full p-2.5 rounded-lg text-xs bg-white dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] text-slate-900 dark:text-slate-100 focus:outline-none focus:border-slate-500"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingIdx(null)}
                        className="h-8 px-3.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                      >
                        Selesai Edit Referensi
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
