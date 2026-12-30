import React, { Suspense, lazy, useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  formatChatTime,
  parseInlineTokens,
  parseMarkdownBlocks,
} from "../../utils/aiChatHelpers";
import { ThinkingState } from "@/components/ui/ai-agent-response";

const AiMessageWidgets = lazy(
  () => import("@/components/ai-assistant/AiMessageWidgets")
);

function InlineMarkdownText({ text }) {
  const tokens = parseInlineTokens(text);
  return (
    <>
      {tokens.map((tok, idx) => {
        if (tok.type === "bold") {
          return (
            <strong key={idx} className="font-semibold text-slate-950 dark:text-white">
              {tok.value}
            </strong>
          );
        }
        if (tok.type === "code") {
          return (
            <code
              key={idx}
              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1b1e28] font-mono text-sm text-slate-900 dark:text-slate-100"
            >
              {tok.value}
            </code>
          );
        }
        if (tok.type === "italic") {
          return <em key={idx}>{tok.value}</em>;
        }
        return <React.Fragment key={idx}>{tok.value}</React.Fragment>;
      })}
    </>
  );
}

export default function AiChatMessageItem({
  message,
  onSelectStock = null,
  assistantName = "Investpedia Tutor",
  showContextPills = true,
  compactHeader = false,
}) {
  const [copied, setCopied] = useState(false);

  if (!message) return null;

  const isUser = message.role === "user";
  const timeLabel = formatChatTime(message.createdAt);
  const attachments = Array.isArray(message.attachments) ? message.attachments : [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan bila izin clipboard ditolak browser
    }
  };

  if (isUser) {
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="max-w-[85%] sm:max-w-[74%] rounded-2xl rounded-br-sm bg-slate-950 text-white dark:bg-white dark:text-slate-950 px-4 py-2.5 text-[15px] sm:text-base leading-relaxed whitespace-pre-line space-y-1.5">
          <div>{message.text}</div>
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1 border-t border-white/15 dark:border-black/15">
              {attachments.map((file, i) => (
                <span
                  key={`${file}-${i}`}
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/15 dark:bg-black/10"
                >
                  {file}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 px-1">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[24px] px-1.5 rounded-md text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] inline-flex items-center gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" aria-hidden="true" />
                <span>Salin</span>
              </>
            )}
          </button>
          {timeLabel && (
            <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
              {timeLabel}
            </span>
          )}
        </div>
      </div>
    );
  }

  const blocks = parseMarkdownBlocks(message.text);
  const sources = Array.isArray(message.sources) ? message.sources : [];
  const stocksAnalyzed = Array.isArray(message.stocksAnalyzed) ? message.stocksAnalyzed : [];
  const sourceBadge =
    message.source === "GEMINI_LLM"
      ? {
          label: "Gemini AI",
          className:
            "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white",
        }
      : message.source === "GUARDRAIL_REFUSAL"
        ? {
            label: "Batasan Edukasi",
            className:
              "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
          }
        : message.source === "CURRICULUM_FALLBACK"
          ? {
              label: "Kurikulum Terverifikasi",
              className:
                "bg-slate-100 text-slate-700 border-slate-200 dark:bg-[#171922] dark:text-slate-300 dark:border-[#262b38]",
            }
          : null;

  return (
    <div className="flex items-start gap-3">
      {!compactHeader && (
        <div
          aria-hidden="true"
          className="w-7 h-7 rounded-lg bg-[#e3252f] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
        >
          IP
        </div>
      )}

      <div className="flex-1 min-w-0 space-y-2.5">
        {!compactHeader && (
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-slate-950 dark:text-white">
                {assistantName}
              </span>
              {sourceBadge && (
                <span
                  className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-semibold ${sourceBadge.className}`}
                >
                  {sourceBadge.label}
                </span>
              )}
              {timeLabel && (
                <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-slate-500">
                  {timeLabel}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[28px] px-2 rounded text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1a1d24] inline-flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600 dark:text-[#34d399]" aria-hidden="true" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>
        )}

        {Array.isArray(message.trace) && message.trace.length > 0 && (
          <div className="pt-0.5 pb-1">
            <ThinkingState
              nodes={message.trace}
              isWorking={false}
              defaultExpanded={false}
            />
          </div>
        )}

        <div className="space-y-3 text-base sm:text-[17px] text-slate-800 dark:text-slate-200 leading-[1.72]">
          {blocks.map((block, idx) => {
            if (block.type === "heading") {
              return (
                <h4
                  key={idx}
                  className="text-[17px] sm:text-lg font-bold text-slate-950 dark:text-white pt-2"
                >
                  <InlineMarkdownText text={block.text} />
                </h4>
              );
            }
            if (block.type === "code") {
              return (
                <pre
                  key={idx}
                  className="rounded-xl bg-slate-50 dark:bg-[#12151e] border border-slate-200 dark:border-[#262b38] px-3.5 py-2.5 font-mono text-sm text-slate-950 dark:text-white overflow-x-auto whitespace-pre-wrap"
                >
                  <code>{block.text}</code>
                </pre>
              );
            }
            if (block.type === "quote") {
              return (
                <blockquote
                  key={idx}
                  className="border-l-2 border-[#e3252f] pl-3 py-0.5 text-xs text-slate-600 dark:text-slate-300"
                >
                  <InlineMarkdownText text={block.text} />
                </blockquote>
              );
            }
            if (block.type === "ul") {
              return (
                <ul
                  key={idx}
                  className={`list-disc space-y-1 ${block.nested ? "pl-9" : "pl-5"}`}
                >
                  {block.items.map((item, i) => (
                    <li key={i}>
                      <InlineMarkdownText text={item} />
                    </li>
                  ))}
                </ul>
              );
            }
            if (block.type === "ol") {
              return (
                <ol
                  key={idx}
                  start={block.start || 1}
                  className="list-decimal pl-5 space-y-1"
                >
                  {block.items.map((item, i) => (
                    <li key={i}>
                      <InlineMarkdownText text={item} />
                    </li>
                  ))}
                </ol>
              );
            }
            return (
              <p key={idx}>
                <InlineMarkdownText text={block.text} />
              </p>
            );
          })}
        </div>

        {Array.isArray(message.widgets) && message.widgets.length > 0 && (
          <Suspense fallback={null}>
            <AiMessageWidgets widgets={message.widgets} />
          </Suspense>
        )}

        {showContextPills && (stocksAnalyzed.length > 0 || sources.length > 0) && (
          <div className="pt-1 flex flex-wrap items-center gap-1.5">
            {stocksAnalyzed.map((st) => (
              <button
                key={st.symbol}
                type="button"
                onClick={() => onSelectStock?.(st.symbol)}
                disabled={!onSelectStock}
                className="px-2 py-0.5 rounded bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-[11px] font-mono font-semibold cursor-pointer disabled:cursor-default"
              >
                Data Aktual: {st.symbol}
              </button>
            ))}
            {sources.map((src, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#171922] border border-slate-200/80 dark:border-[#252936] text-[11px] text-slate-600 dark:text-slate-300"
              >
                {src.heading}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[28px] px-2.5 -ml-2 rounded-lg text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Teks tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salin teks</span>
              </>
            )}
          </button>

          {compactHeader && timeLabel && (
            <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-zinc-500">
              {timeLabel}
            </span>
          )}
        </div>

        {message.disclaimer && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {message.disclaimer}
          </p>
        )}
      </div>
    </div>
  );
}
