"use client";

import * as React from "react";
import { gsap } from "gsap";

export type ComposerIcon =
  | "spark"
  | "eye"
  | "code"
  | "chat"
  | "phone"
  | "rocket"
  | "window"
  | "bars"
  | "game"
  | "bolt";
export type ComposerAccent = "ice" | "ember" | "lime";

export type ComposerPlatform = {
  label: string;
  icon: ComposerIcon;
};

export type ComposerStockOption = {
  symbol: string;
  companyName?: string;
  sector?: string;
  logoUrl?: string | null;
  price?: number | null;
};

export type ComposerSubmit = {
  prompt: string;
  platform: string;
  model: string;
  symbols: string[];
};

export interface PromptComposerProps {
  /** Example prompts the placeholder types out, one after another. */
  prompts?: string[];
  /** Shown instead of the typing examples while the field has focus. */
  placeholder?: string;
  platforms?: ComposerPlatform[];
  models?: string[];
  /** One line under each model in the menu. */
  modelNotes?: string[];
  /** Play the build log and preview after sending. Off: hands over to onSubmit. */
  simulate?: boolean;
  /** The keyboard hint under the box. */
  hint?: boolean;
  hintText?: React.ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
  accent?: ComposerAccent;
  /** Emiten IDX yang tersedia untuk pencarian langsung di dalam chat bar */
  stocks?: ComposerStockOption[];
  selectedSymbols?: string[];
  maxSymbols?: number;
  onAddSymbol?: (symbol: string) => void;
  onRemoveSymbol?: (symbol: string) => void;
  onSearchStocks?: (query: string) => Promise<ComposerStockOption[]>;
  onSubmit?: (submission: ComposerSubmit) => void;
  className?: string;
}

const DEFAULT_PROMPTS = [
  "Bedah fundamental BMRI (Bank Mandiri) dari valuasi, profitabilitas, dan utang...",
  "Bagaimana kondisi IHSG dan sentimen berita pasar hari ini?",
  "Bandingkan kinerja fundamental BBCA dan BMRI secara objektif...",
  "Jelaskan dinamika harga dan volatilitas TLKM dalam 3 bulan terakhir...",
];

const DEFAULT_PLATFORMS: ComposerPlatform[] = [
  { label: "Analisis Lengkap", icon: "spark" },
  { label: "Fundamental", icon: "bars" },
  { label: "Dinamika Harga", icon: "rocket" },
  { label: "Sentimen & Pasar", icon: "eye" },
];

const ACCENTS = {
  ice: {
    a1: "#e8f6ff",
    a2: "#a9dcff",
    a3: "#5fb2f2",
    glow: "rgba(95,178,242,.38)",
    ink: "#06233a",
  },
  ember: {
    a1: "#fcc8a6",
    a2: "#f49d70",
    a3: "#e07a45",
    glow: "rgba(224,122,69,.38)",
    ink: "#3a1606",
  },
  lime: {
    a1: "#efffc4",
    a2: "#c4f26a",
    a3: "#8fcf2e",
    glow: "rgba(143,207,46,.34)",
    ink: "#1c2a05",
  },
};

const ICONS: { [k: string]: string } = {
  spark: "...#.../...#.../..###../#######/..###../...#.../...#...",
  eye: "......./..###../.#...#./#..#..#/.#...#./..###../.......",
  code: ".##.##./.#...#./#.....#/#.....#/#.....#/.#...#./.##.##.",
  chat: "#######/#.....#/#.#.#.#/#.....#/#######/.##..../.#.....",
  phone: ".#####./.#...#./.#...#./.#...#./.#####./.##.##./.#####.",
  rocket: "...#.../..###../..#.#../..###../.#####./#.###.#/..#.#..",
  window: "#######/#.#.#.#/#######/#.....#/#.....#/#.....#/#######",
  bars: "......#/....#.#/....#.#/..#.#.#/..#.#.#/#.#.#.#/#######",
  game: "...#.../...#.../..###../.#####./#######/#.#.#.#/#######",
  bolt: "....##./...##../..##.../.######/...##../..##.../.##....",
  check: "......./......#/.....#./#...#../.#.#.../..#..../.......",
  arrow: "...#.../..###../.#.#.#./#..#..#/...#.../...#.../...#...",
  plus: "...#.../...#.../...#.../#######/...#.../...#.../...#...",
};

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  useIsoLayoutEffect(() => {
    if (typeof matchMedia !== "function") return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

function PixelIcon({ name }: { name: string }) {
  const rows = (ICONS[name] || ICONS.spark).split("/");
  const cells: number[][] = [];
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) if (r[x] === "#") cells.push([x, y]);
  });
  return (
    <svg
      className="ppc-icon"
      viewBox="0 0 7 7"
      aria-hidden="true"
      focusable="false"
    >
      {cells.map(([x, y], i) => (
        <rect
          key={i}
          x={x + 0.08}
          y={y + 0.08}
          width={0.84}
          height={0.84}
          rx={0.12}
        />
      ))}
    </svg>
  );
}

function ComposerStockLogo({
  symbol,
  logoUrl,
  size = 20,
}: {
  symbol: string;
  logoUrl?: string | null;
  size?: number;
}) {
  const [failed, setFailed] = React.useState(false);
  const src =
    logoUrl || `https://assets.stockbit.com/logos/companies/${symbol}.png`;

  return (
    <span
      className="ppc-stock-logo"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {!failed ? (
        <img
          src={src}
          alt=""
          onError={() => setFailed(true)}
          loading="lazy"
        />
      ) : (
        <span>{symbol.slice(0, 2)}</span>
      )}
    </span>
  );
}

export default function PromptComposer({
  prompts = DEFAULT_PROMPTS,
  placeholder = "Tanyakan analisis saham IDX, fundamental, atau kondisi pasar...",
  platforms = DEFAULT_PLATFORMS,
  models = ["Ringkas", "Mendalam"],
  modelNotes,
  hint = true,
  hintText,
  disabled = false,
  ariaLabel = "Kirim pertanyaan ke AI Financial Assistant",
  accent = "ice",
  stocks = [],
  selectedSymbols = [],
  maxSymbols = 4,
  onAddSymbol,
  onRemoveSymbol,
  onSearchStocks,
  onSubmit,
  className,
}: PromptComposerProps) {
  const reduced = useReducedMotion();
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const tone = ACCENTS[accent] || ACCENTS.ice;

  const cardRef = React.useRef(null as HTMLFormElement | null);
  const inputRef = React.useRef(null as HTMLTextAreaElement | null);
  const modelBtnRef = React.useRef(null as HTMLButtonElement | null);
  const menuRef = React.useRef(null as HTMLDivElement | null);
  const stockBtnRef = React.useRef(null as HTMLButtonElement | null);
  const stockMenuRef = React.useRef(null as HTMLDivElement | null);
  const stockSearchRef = React.useRef(null as HTMLInputElement | null);

  const [prompt, setPrompt] = React.useState("");
  const [platform, setPlatform] = React.useState(0);
  const [model, setModel] = React.useState(0);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [stockPickerOpen, setStockPickerOpen] = React.useState(false);
  const [stockQuery, setStockQuery] = React.useState("");
  const [remoteStocks, setRemoteStocks] = React.useState(
    null as ComposerStockOption[] | null
  );
  const [typed, setTyped] = React.useState("");
  const [focused, setFocused] = React.useState(false);
  const [nudge, setNudge] = React.useState(false);

  const note = (i: number) =>
    (modelNotes && modelNotes[i]) ||
    (i === 0 ? "Padat & cepat" : i === models.length - 1 ? "Analisis rinci" : "Standar edukasi");

  const stockBySymbol = React.useMemo(() => {
    const map = new Map<string, ComposerStockOption>();
    for (const s of stocks) {
      if (s?.symbol) map.set(s.symbol.toUpperCase(), s);
    }
    if (Array.isArray(remoteStocks)) {
      for (const s of remoteStocks) {
        if (s?.symbol && !map.has(s.symbol.toUpperCase())) {
          map.set(s.symbol.toUpperCase(), s);
        }
      }
    }
    return map;
  }, [stocks, remoteStocks]);

  // Remote search saat mengetik di popover + Emiten
  const cleanStockQuery = stockQuery.trim().toLowerCase();
  React.useEffect(() => {
    if (!stockPickerOpen || !cleanStockQuery || !onSearchStocks) return undefined;
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const res = await onSearchStocks(stockQuery.trim());
        if (active && Array.isArray(res)) setRemoteStocks(res);
      } catch {
        // Fallback ke katalog lokal
      }
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [cleanStockQuery, onSearchStocks, stockPickerOpen, stockQuery]);

  const filteredStocks = React.useMemo(() => {
    if (!cleanStockQuery) return stocks.slice(0, 8);
    const merged = new Map<string, ComposerStockOption>();
    for (const s of stocks) {
      const sym = String(s.symbol || "").toLowerCase();
      const name = String(s.companyName || "").toLowerCase();
      if (sym.includes(cleanStockQuery) || name.includes(cleanStockQuery)) {
        merged.set(s.symbol, s);
      }
    }
    if (Array.isArray(remoteStocks)) {
      for (const s of remoteStocks) {
        if (!merged.has(s.symbol)) merged.set(s.symbol, s);
      }
    }
    return Array.from(merged.values())
      .sort((a, b) => {
        const ae = a.symbol.toLowerCase() === cleanStockQuery ? 0 : 1;
        const be = b.symbol.toLowerCase() === cleanStockQuery ? 0 : 1;
        if (ae !== be) return ae - be;
        const as = a.symbol.toLowerCase().startsWith(cleanStockQuery) ? 0 : 1;
        const bs = b.symbol.toLowerCase().startsWith(cleanStockQuery) ? 0 : 1;
        if (as !== bs) return as - bs;
        return a.symbol.localeCompare(b.symbol);
      })
      .slice(0, 8);
  }, [cleanStockQuery, remoteStocks, stocks]);

  // Animasi masuk kartu halus saat mount (GSAP)
  useIsoLayoutEffect(() => {
    const card = cardRef.current;
    if (!card || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        card,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.42, ease: "power3.out", clearProps: "transform" }
      );
    }, card);
    return () => ctx.revert();
  }, [reduced]);

  const submit = (e?: { preventDefault: () => void }) => {
    if (e) e.preventDefault();
    if (disabled) return;
    const text = prompt.trim();
    if (!text) {
      setNudge(true);
      window.setTimeout(() => setNudge(false), 500);
      inputRef.current?.focus();
      return;
    }
    onSubmit?.({
      prompt: text,
      platform: platforms[platform]?.label || "",
      model: models[model] || "",
      symbols: selectedSymbols,
    });
    setPrompt("");
  };

  // Placeholder mengetik contoh pertanyaan
  const promptKey = prompts.join("|");
  React.useEffect(() => {
    if (!prompts.length || reduced) return undefined;
    let i = 0;
    let n = 0;
    let back = false;
    let id = 0;
    const tick = () => {
      const full = prompts[i % prompts.length];
      if (!back) {
        n++;
        setTyped(full.slice(0, n));
        if (n >= full.length) {
          back = true;
          id = window.setTimeout(tick, 2200);
          return;
        }
        id = window.setTimeout(tick, 26 + Math.random() * 38);
      } else {
        n = Math.max(0, n - 3);
        setTyped(full.slice(0, n));
        if (n === 0) {
          back = false;
          i++;
          id = window.setTimeout(tick, 380);
          return;
        }
        id = window.setTimeout(tick, 14);
      }
    };
    id = window.setTimeout(tick, 900);
    return () => window.clearTimeout(id);
  }, [promptKey, reduced, prompts]);

  const displayedExample = reduced ? prompts[0] || "" : typed;

  // Tutup menu model saat klik di luar atau Escape
  React.useEffect(() => {
    if (!menuOpen) return;
    const first = menuRef.current?.querySelector(
      "[role=menuitemradio]"
    ) as HTMLElement | null;
    first?.focus();
    const down = (e: PointerEvent) => {
      if (
        menuRef.current?.contains(e.target as Node) ||
        modelBtnRef.current?.contains(e.target as Node)
      )
        return;
      setMenuOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        modelBtnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [menuOpen]);

  // Tutup popover + Emiten saat klik di luar atau Escape
  React.useEffect(() => {
    if (!stockPickerOpen) return;
    window.setTimeout(() => stockSearchRef.current?.focus(), 20);
    const down = (e: PointerEvent) => {
      if (
        stockMenuRef.current?.contains(e.target as Node) ||
        stockBtnRef.current?.contains(e.target as Node)
      )
        return;
      setStockPickerOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setStockPickerOpen(false);
        stockBtnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [stockPickerOpen]);

  const menuKeys = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(
      menuRef.current?.querySelectorAll("[role=menuitemradio]") || []
    ) as HTMLElement[];
    const at = items.indexOf(document.activeElement as HTMLElement);
    items[
      (at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length
    ]?.focus();
  };

  const sheen = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
  };

  const empty = !prompt.trim();
  const ids = {
    input: uid + "-input",
    menu: uid + "-menu",
    stockMenu: uid + "-stocks",
  };
  const style = {
    "--ppc-a1": tone.a1,
    "--ppc-a2": tone.a2,
    "--ppc-a3": tone.a3,
    "--ppc-glow": tone.glow,
    "--ppc-ink": tone.ink,
  } as React.CSSProperties;

  const limitReached = selectedSymbols.length >= maxSymbols;

  return (
    <div
      className={"ppc-root" + (className ? " " + className : "")}
      style={style}
    >
      <style>{PPC_CSS}</style>
      <form
        ref={cardRef}
        className="ppc-card"
        data-nudge={nudge ? "true" : "false"}
        onSubmit={submit}
        onPointerMove={sheen}
        aria-label={ariaLabel}
      >
        <span className="ppc-sheen" aria-hidden="true" />

        {/* Chip emiten terpilih lengkap dengan logo perusahaan */}
        {selectedSymbols.length > 0 && (
          <ul className="ppc-stocks-bar" aria-label="Emiten yang dibahas">
            {selectedSymbols.map((sym) => {
              const info = stockBySymbol.get(sym);
              return (
                <li key={sym} className="ppc-stock-pill">
                  <ComposerStockLogo
                    symbol={sym}
                    logoUrl={info?.logoUrl}
                    size={18}
                  />
                  <span className="ppc-stock-pill-sym">{sym}</span>
                  {info?.companyName && (
                    <span className="ppc-stock-pill-name">
                      {info.companyName}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={"Hapus " + sym}
                    onClick={() => onRemoveSymbol?.(sym)}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="ppc-field">
          <label htmlFor={ids.input} className="ppc-sr">
            {ariaLabel}
          </label>
          <textarea
            ref={inputRef}
            id={ids.input}
            className="ppc-input"
            rows={1}
            value={prompt}
            disabled={disabled}
            onChange={(e) => setPrompt(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              )
                submit(e);
            }}
          />
          {!prompt && (
            <span className="ppc-ph" aria-hidden="true">
              {focused ? placeholder : displayedExample}
              {!focused && <i className="ppc-caret" />}
            </span>
          )}
        </div>

        <div className="ppc-tools">
          <div className="ppc-chips-wrap">
            {/* Tombol + Emiten dengan popover pencarian berlogo perusahaan */}
            {onAddSymbol && (
              <div className="ppc-stock-wrap">
                <button
                  ref={stockBtnRef}
                  type="button"
                  className="ppc-add-stock-btn"
                  aria-haspopup="dialog"
                  aria-expanded={stockPickerOpen}
                  aria-controls={ids.stockMenu}
                  onClick={() => {
                    setStockPickerOpen((o) => !o);
                    setMenuOpen(false);
                  }}
                >
                  <PixelIcon name="plus" />
                  <span>Emiten</span>
                  {selectedSymbols.length > 0 && (
                    <small>{selectedSymbols.length}/{maxSymbols}</small>
                  )}
                </button>

                {stockPickerOpen && (
                  <div
                    ref={stockMenuRef}
                    id={ids.stockMenu}
                    className="ppc-stock-popover"
                    role="dialog"
                    aria-label="Pilih emiten IDX"
                  >
                    <div className="ppc-stock-search-row">
                      <input
                        ref={stockSearchRef}
                        type="text"
                        value={stockQuery}
                        onChange={(e) => {
                          setStockQuery(e.target.value);
                          if (!e.target.value.trim()) setRemoteStocks(null);
                        }}
                        placeholder="Cari emiten (mis. Mandiri, BBCA)..."
                        className="ppc-stock-search-input"
                      />
                    </div>

                    <div className="ppc-stock-list">
                      {filteredStocks.length === 0 ? (
                        <div className="ppc-stock-empty">
                          Emiten tidak ditemukan.
                        </div>
                      ) : (
                        filteredStocks.map((item) => {
                          const sym = item.symbol.toUpperCase();
                          const isAdded = selectedSymbols.includes(sym);
                          const blockAdd = !isAdded && limitReached;
                          return (
                            <button
                              key={sym}
                              type="button"
                              disabled={blockAdd}
                              className="ppc-stock-option"
                              data-selected={isAdded ? "true" : "false"}
                              onClick={() => {
                                if (isAdded) {
                                  onRemoveSymbol?.(sym);
                                } else if (!limitReached) {
                                  onAddSymbol?.(sym);
                                }
                                setStockQuery("");
                                setRemoteStocks(null);
                                setStockPickerOpen(false);
                                inputRef.current?.focus();
                              }}
                            >
                              <ComposerStockLogo
                                symbol={sym}
                                logoUrl={item.logoUrl}
                                size={26}
                              />
                              <span className="ppc-stock-opt-meta">
                                <strong>{sym}</strong>
                                <small>{item.companyName || item.sector || "IDX"}</small>
                              </span>
                              <span className="ppc-stock-opt-tag">
                                {isAdded ? "Aktif" : "+ Pilih"}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {platforms.length > 0 && (
              <div
                className="ppc-chips"
                role="radiogroup"
                aria-label="Fokus analisis"
              >
                {platforms.map((p, i) => (
                  <button
                    key={p.label}
                    type="button"
                    role="radio"
                    aria-checked={platform === i}
                    className="ppc-chip"
                    onClick={() => setPlatform(i)}
                  >
                    <PixelIcon name={p.icon} />
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ppc-right">
            <div className="ppc-model-wrap">
              <button
                ref={modelBtnRef}
                type="button"
                className="ppc-model"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-controls={ids.menu}
                onClick={() => {
                  setMenuOpen((o) => !o);
                  setStockPickerOpen(false);
                }}
              >
                <PixelIcon name="bolt" />
                <span>{models[model]}</span>
                <svg className="ppc-chev" viewBox="0 0 10 6" aria-hidden="true">
                  <path
                    d="M1 1l4 4 4-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              {menuOpen && (
                <div
                  ref={menuRef}
                  id={ids.menu}
                  className="ppc-menu"
                  role="menu"
                  aria-label="Gaya jawaban"
                  onKeyDown={menuKeys}
                >
                  {models.map((m, i) => (
                    <button
                      key={m}
                      type="button"
                      role="menuitemradio"
                      aria-checked={model === i}
                      className="ppc-menu-item"
                      onClick={() => {
                        setModel(i);
                        setMenuOpen(false);
                        modelBtnRef.current?.focus();
                      }}
                    >
                      <span>{m}</span>
                      <small>{note(i)}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={disabled}
              className="ppc-send"
              aria-label="Kirim pertanyaan"
              data-ready={!empty && !disabled ? "true" : "false"}
            >
              <PixelIcon name="arrow" />
            </button>
          </div>
        </div>
      </form>
      {hint && (
        <p className="ppc-hint">
          {hintText ?? (
            <>
              <kbd>Enter</kbd> kirim <span aria-hidden="true">/</span>{" "}
              <kbd>Shift</kbd> + <kbd>Enter</kbd> baris baru
            </>
          )}
        </p>
      )}
    </div>
  );
}

const PPC_CSS = `
.ppc-root{--ppc-fg:#0f172a;--ppc-mute:#64748b;--ppc-line:rgba(15,23,42,.15);--ppc-glass:rgba(255,255,255,.96);--ppc-ph:#64748b;--ppc-chip-bg:linear-gradient(180deg,rgba(15,23,42,.05),rgba(15,23,42,.025));--ppc-chip-hover:linear-gradient(180deg,rgba(15,23,42,.09),rgba(15,23,42,.045));--ppc-chip-active-bg:linear-gradient(180deg,rgba(15,23,42,.12),rgba(15,23,42,.06));--ppc-chip-fg:#475569;--ppc-chip-active-fg:#0f172a;--ppc-menu-bg:rgba(255,255,255,.98);--ppc-kbd-bg:rgba(15,23,42,.06);--ppc-kbd-fg:#1e293b;--ppc-shadow:0 16px 44px rgba(15,23,42,.18),0 4px 14px rgba(15,23,42,.10);--ppc-focus-line:rgba(15,23,42,.42);--ppc-focus-ring:rgba(15,23,42,.10);--ppc-sheen-color:rgba(15,23,42,.035);--ppc-caret:#0f172a;width:min(840px,100%);margin:0 auto;display:flex;flex-direction:column;align-items:center;gap:10px;color:var(--ppc-fg);font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;text-align:left;line-height:1.5}
.dark .ppc-root{--ppc-fg:#f5f5f6;--ppc-mute:#a3a3ab;--ppc-line:rgba(255,255,255,.16);--ppc-glass:rgba(20,21,26,.90);--ppc-ph:#85868b;--ppc-chip-bg:linear-gradient(180deg,rgba(255,255,255,.085),rgba(255,255,255,.04));--ppc-chip-hover:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.07));--ppc-chip-active-bg:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.09));--ppc-chip-fg:#a1a1aa;--ppc-chip-active-fg:#ffffff;--ppc-menu-bg:rgba(20,21,26,.98);--ppc-kbd-bg:rgba(20,20,24,.75);--ppc-kbd-fg:#e2e2e7;--ppc-shadow:0 14px 42px rgba(255,255,255,.11),0 0 24px rgba(255,255,255,.07);--ppc-focus-line:rgba(255,255,255,.42);--ppc-focus-ring:rgba(255,255,255,.10);--ppc-sheen-color:rgba(255,255,255,.07);--ppc-caret:#ffffff}
.ppc-root :where(svg){display:block;max-width:none}
.ppc-root :where(button){font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ppc-root :where(p,ul,ol,li){margin:0;padding:0}
.ppc-root :where(ul,ol){list-style:none}
.ppc-root :where(button,textarea,input):focus-visible{outline:2px solid var(--ppc-a3);outline-offset:2px;border-radius:8px}
.ppc-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.ppc-icon{fill:currentColor}

.ppc-card{--mx:50%;--my:0%;position:relative;width:100%;border-radius:24px;padding:18px 16px 14px 20px;background:var(--ppc-glass);backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);box-shadow:inset 0 0 0 1px var(--ppc-line),var(--ppc-shadow);transition:box-shadow .3s ease}
.ppc-card:focus-within{box-shadow:inset 0 0 0 1px var(--ppc-focus-line),0 0 0 4px var(--ppc-focus-ring),var(--ppc-shadow)}
.ppc-card[data-nudge="true"]{animation:ppc-nudge .45s cubic-bezier(.36,.07,.19,.97)}
@keyframes ppc-nudge{20%{transform:translateX(-7px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(2px)}}
.ppc-sheen{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;pointer-events:none;background:radial-gradient(420px circle at var(--mx) var(--my),var(--ppc-sheen-color),transparent 55%);opacity:.9}

.ppc-stocks-bar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.ppc-stock-pill{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 6px 0 6px;border-radius:10px;background:var(--ppc-chip-bg);box-shadow:inset 0 0 0 1px var(--ppc-line);max-width:240px}
.ppc-stock-pill-sym{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;font-weight:700;color:var(--ppc-fg)}
.ppc-stock-pill-name{font-size:11px;color:var(--ppc-mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:110px}
.ppc-stock-pill button{width:18px;height:18px;border-radius:6px;font-size:13px;line-height:1;color:var(--ppc-mute);display:grid;place-items:center}
.ppc-stock-pill button:hover{background:rgba(148,163,184,.22);color:var(--ppc-fg)}

.ppc-stock-logo{border-radius:6px;background:#ffffff;border:1px solid rgba(15,23,42,.1);display:inline-flex;align-items:center;justify-content:center;overflow:hidden;flex:none;padding:1.5px}
.ppc-stock-logo img{width:100%;height:100%;object-fit:contain;display:block}
.ppc-stock-logo span{font-family:ui-monospace,monospace;font-size:9px;font-weight:700;color:#0f172a}

.ppc-field{position:relative}
.ppc-input{display:block;width:100%;min-height:48px;max-height:168px;resize:none;border:0;outline:0;background:transparent;color:var(--ppc-fg);font:inherit;font-size:15px;line-height:1.55;letter-spacing:.005em;padding:0;field-sizing:content}
.ppc-root .ppc-input:focus-visible{outline:none}
.ppc-ph{position:absolute;left:0;top:0;right:0;font-size:15px;line-height:1.55;color:var(--ppc-ph);pointer-events:none;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.ppc-caret{display:inline-block;width:2px;height:1.05em;margin-left:2px;vertical-align:-2px;background:var(--ppc-caret);animation:ppc-blink 1s steps(1) infinite}
@keyframes ppc-blink{50%{opacity:0}}

.ppc-tools{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:14px}
.ppc-chips-wrap{display:flex;flex-wrap:nowrap;align-items:center;gap:5px;min-width:0}
.ppc-chips{display:flex;flex-wrap:nowrap;align-items:center;gap:5px}

.ppc-stock-wrap{position:relative;flex:none}
.ppc-add-stock-btn{display:inline-flex;align-items:center;gap:6px;height:31px;padding:0 10px 0 9px;border-radius:10px;font-size:12px;font-weight:600;white-space:nowrap;color:var(--ppc-fg);background:var(--ppc-chip-active-bg);box-shadow:inset 0 0 0 1px var(--ppc-line);transition:background .2s,box-shadow .2s}
.ppc-add-stock-btn:hover,.ppc-add-stock-btn[aria-expanded="true"]{background:var(--ppc-chip-hover);box-shadow:inset 0 0 0 1px var(--ppc-a3)}
.ppc-add-stock-btn .ppc-icon{width:10px;height:10px;fill:var(--ppc-a3)}
.ppc-add-stock-btn small{font-family:ui-monospace,monospace;font-size:10.5px;color:var(--ppc-mute)}

.ppc-stock-popover{position:absolute;left:0;bottom:calc(100% + 10px);z-index:30;width:min(320px,calc(100vw - 40px));border-radius:16px;background:var(--ppc-menu-bg);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:inset 0 0 0 1px var(--ppc-line),0 20px 52px rgba(0,0,0,.42);overflow:hidden;transform-origin:10% 100%;animation:ppc-pop .24s cubic-bezier(.16,1,.3,1)}
.ppc-stock-search-row{padding:8px;border-bottom:1px solid var(--ppc-line)}
.ppc-stock-search-input{width:100%;height:34px;padding:0 10px;border-radius:9px;border:1px solid var(--ppc-line);background:transparent;color:var(--ppc-fg);font-size:12.5px;outline:none}
.ppc-stock-search-input::placeholder{color:var(--ppc-ph)}
.ppc-stock-list{max-height:248px;overflow-y:auto;padding:5px;display:flex;flex-direction:column;gap:2px}
.ppc-stock-empty{padding:18px 12px;text-align:center;font-size:12px;color:var(--ppc-mute)}
.ppc-stock-option{display:flex;align-items:center;gap:10px;width:100%;padding:7px 8px;border-radius:10px;text-align:left;transition:background .15s}
.ppc-stock-option:hover:not(:disabled){background:var(--ppc-chip-hover)}
.ppc-stock-option:disabled{opacity:.45;cursor:not-allowed}
.ppc-stock-opt-meta{flex:1;min-width:0;display:flex;flex-direction:column}
.ppc-stock-opt-meta strong{font-family:ui-monospace,monospace;font-size:12px;font-weight:700;color:var(--ppc-fg);line-height:1.2}
.ppc-stock-opt-meta small{font-size:11px;color:var(--ppc-mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ppc-stock-opt-tag{font-size:11px;font-weight:600;padding:3px 8px;border-radius:7px;background:var(--ppc-chip-bg);box-shadow:inset 0 0 0 1px var(--ppc-line);color:var(--ppc-fg);flex:none}
.ppc-stock-option[data-selected="true"] .ppc-stock-opt-tag{background:var(--ppc-a2);color:var(--ppc-ink);box-shadow:none}

.ppc-chip{display:inline-flex;align-items:center;gap:6px;height:31px;padding:0 9px 0 8px;border-radius:10px;font-size:12px;font-weight:550;white-space:nowrap;color:var(--ppc-chip-fg);background:var(--ppc-chip-bg);box-shadow:inset 0 0 0 1px var(--ppc-line);transition:color .2s,background .2s,box-shadow .2s,transform .2s}
.ppc-chip .ppc-icon{width:11px;height:11px}
.ppc-chip:hover{color:var(--ppc-chip-active-fg);background:var(--ppc-chip-hover)}
.ppc-chip[aria-checked="true"]{color:var(--ppc-chip-active-fg);background:var(--ppc-chip-active-bg);box-shadow:inset 0 0 0 1px var(--ppc-a3)}
.ppc-chip[aria-checked="true"] .ppc-icon{fill:var(--ppc-a3)}
.ppc-chip:active{transform:scale(.96)}

.ppc-right{display:flex;align-items:center;gap:6px;flex:none}
.ppc-model-wrap{position:relative}
.ppc-model{display:inline-flex;align-items:center;gap:6px;height:31px;padding:0 9px;border-radius:10px;font-size:12px;white-space:nowrap;color:var(--ppc-mute);transition:background .2s,color .2s}
.ppc-model:hover,.ppc-model[aria-expanded="true"]{background:var(--ppc-chip-hover);color:var(--ppc-fg)}
.ppc-model .ppc-icon{width:11px;height:11px;fill:var(--ppc-a3)}
.ppc-chev{width:9px;height:6px;transition:transform .25s}
.ppc-model[aria-expanded="true"] .ppc-chev{transform:rotate(180deg)}
.ppc-menu{position:absolute;right:0;bottom:calc(100% + 10px);z-index:25;min-width:210px;padding:6px;border-radius:14px;background:var(--ppc-menu-bg);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:inset 0 0 0 1px var(--ppc-line),0 18px 50px rgba(0,0,0,.35);transform-origin:90% 100%;animation:ppc-pop .24s cubic-bezier(.16,1,.3,1)}
@keyframes ppc-pop{from{opacity:0;transform:translateY(6px) scale(.96)}}
.ppc-menu-item{display:flex;width:100%;align-items:baseline;justify-content:space-between;gap:14px;padding:8px 10px;border-radius:9px;font-size:12.5px;font-weight:500;text-align:left;color:var(--ppc-fg)}
.ppc-menu-item small{font-size:11px;color:var(--ppc-mute)}
.ppc-menu-item:hover,.ppc-menu-item:focus-visible{background:var(--ppc-chip-hover)}
.ppc-menu-item[aria-checked="true"] span{color:var(--ppc-a3);font-weight:650}

.ppc-send{position:relative;width:36px;height:36px;margin-left:2px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(160deg,var(--ppc-a1),var(--ppc-a2) 48%,var(--ppc-a3));box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 14px var(--ppc-glow);transition:transform .3s cubic-bezier(.16,1,.3,1),filter .2s}
.ppc-send .ppc-icon{width:13px;height:13px;fill:var(--ppc-ink)}
.ppc-send[data-ready="false"]{filter:saturate(.35) brightness(.85)}
.ppc-send[data-ready="true"]{animation:ppc-ready 2.4s ease-in-out infinite}
@keyframes ppc-ready{50%{box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 4px 24px var(--ppc-glow),0 0 0 5px rgba(95,178,242,.12)}}
.ppc-send:hover:not(:disabled){transform:scale(1.07)}
.ppc-send:active:not(:disabled){transform:scale(.94)}
.ppc-send:disabled{opacity:.5;cursor:not-allowed}
.ppc-hint{font-size:11.5px;color:var(--ppc-mute);letter-spacing:.01em;text-align:center}
.ppc-hint kbd{font:inherit;font-size:10.5px;padding:1px 6px;border-radius:5px;background:var(--ppc-kbd-bg);box-shadow:inset 0 0 0 1px var(--ppc-line);color:var(--ppc-kbd-fg)}

@media (max-width:860px){
.ppc-chips-wrap,.ppc-chips{flex-wrap:wrap}
}
@media (max-width:760px){
.ppc-root{gap:6px}
.ppc-card{padding:10px 11px 9px 13px;border-radius:18px}
.ppc-stocks-bar{margin-bottom:6px;gap:5px}
.ppc-stock-pill{height:26px;padding:0 5px;border-radius:8px}
.ppc-input{min-height:28px;max-height:108px;font-size:14px;line-height:1.42}
.ppc-ph{font-size:14px;line-height:1.42;-webkit-line-clamp:1}
.ppc-tools{flex-direction:row;align-items:center;justify-content:flex-start;gap:6px;margin-top:8px}
.ppc-chips-wrap{flex:none}
.ppc-right{flex:1;min-width:0;justify-content:space-between;gap:6px}
.ppc-model-wrap{margin-right:auto}
.ppc-add-stock-btn,.ppc-model{height:29px;padding:0 8px;font-size:11.5px;border-radius:9px}
.ppc-send{width:32px;height:32px}
.ppc-menu{left:0;right:auto;transform-origin:10% 100%}
.ppc-hint{font-size:10.5px;line-height:1.25}
}
@media (max-width:420px){
.ppc-chip,.ppc-add-stock-btn,.ppc-model{height:28px;padding:0 8px;font-size:11.5px}
.ppc-stock-pill-name{max-width:86px}
}
@media (prefers-reduced-motion:reduce){
.ppc-root *{animation:none;transition-duration:.01ms}
}
`;
