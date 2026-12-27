"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  ChevronRight,
  Search,
  Terminal,
  Globe,
  ExternalLink,
  Brain,
  FileText,
  FileDiff as FileDiffIcon,
  FilePen,
  FilePlus2,
  FolderSearch,
  ListChecks,
  Bot,
  Plug,
  Wrench,
} from "lucide-react";

const TOOL_GROUP_HEADER_HEIGHT = 26;
const TOOL_TREE_ROW_HEIGHT = 32;
const CHIPS_TOP_PAD = 2;
const ACTIVITY_TRUNK_X = 12.5;
const ACTIVITY_BEND_RADIUS = 6;
const ACTIVITY_BRANCH_END_X = 28;
const ACTIVITY_ICON_LEFT = 32;
const ACTIVITY_ICON_SIZE = 16;
const ACTIVITY_GUTTER_WIDTH = 48;
const ACTIVITY_TEXT_GAP = 8;
const OUTPUT_LINE_HEIGHT = 18;
const ROW_STAGGER_MS = 55;
const FIRST_ROW_DELAY_MS = 60;
const SHIMMER_DURATION_MS = 3200;
const FOLD_CLS = "duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)]";

export type TraceNodeType =
  | "reasoning"
  | "step"
  | "search"
  | "tool"
  | "terminal"
  | "diffs"
  | (string & {});

export type DetailLine = {
  text: string;
  tone?: "add" | "del" | "ctx" | "muted" | "error";
};

export type TraceNode = {
  id?: string;
  type: TraceNodeType;
  toolName?: string;
  sentences?: string[];
  durationSeconds?: number;
  primary?: string;
  secondary?: string;
  mono?: boolean;
  status?: "pending" | "running" | "completed" | "failed";
  details?: DetailLine[];
  sources?: { name: string; url?: string }[];
};

function singleLine(text: string): string {
  return String(text || "").split(/\s+/).filter(Boolean).join(" ");
}

function railIcon(toolName?: string, type?: string) {
  const cls = "size-3.5 shrink-0 text-slate-500 dark:text-zinc-400";
  if (type === "reasoning") return <Brain className={cls} aria-hidden="true" />;
  switch (toolName) {
    case "exec":
    case "execute_command":
      return <Terminal className={cls} aria-hidden="true" />;
    case "read":
    case "read_file":
      return <FileText className={cls} aria-hidden="true" />;
    case "patch":
      return <FileDiffIcon className={cls} aria-hidden="true" />;
    case "write":
    case "write_file":
      return <FilePlus2 className={cls} aria-hidden="true" />;
    case "edit":
    case "edit_file":
      return <FilePen className={cls} aria-hidden="true" />;
    case "search":
    case "search_web":
      return <Search className={cls} aria-hidden="true" />;
    case "glob":
      return <FolderSearch className={cls} aria-hidden="true" />;
    case "fetch":
    case "web":
      return <Globe className={cls} aria-hidden="true" />;
    case "todo":
      return <ListChecks className={cls} aria-hidden="true" />;
    case "mcp":
      return <Plug className={cls} aria-hidden="true" />;
    case "agent":
      return <Bot className={cls} aria-hidden="true" />;
    default:
      return <Wrench className={cls} aria-hidden="true" />;
  }
}

function ActivityRail({
  hasPredecessor,
  continues,
  failed,
}: {
  hasPredecessor: boolean;
  continues: boolean;
  failed: boolean;
}) {
  const stroke = failed
    ? "stroke-rose-400 dark:stroke-rose-700"
    : "stroke-slate-300 dark:stroke-zinc-700";
  const branchY = TOOL_TREE_ROW_HEIGHT / 2;
  const bendY = branchY - ACTIVITY_BEND_RADIUS;
  return (
    <svg
      aria-hidden="true"
      width={ACTIVITY_BRANCH_END_X}
      height={TOOL_TREE_ROW_HEIGHT}
      className="pointer-events-none absolute inset-y-0 left-0 h-full flex-none overflow-visible"
    >
      <line
        x1={ACTIVITY_TRUNK_X}
        y1={hasPredecessor ? 0 : -10}
        x2={ACTIVITY_TRUNK_X}
        y2={bendY}
        strokeWidth={1}
        className={stroke}
      />
      <path
        d={`M${ACTIVITY_TRUNK_X} ${bendY} Q${ACTIVITY_TRUNK_X} ${branchY} ${ACTIVITY_TRUNK_X + ACTIVITY_BEND_RADIUS} ${branchY} H${ACTIVITY_BRANCH_END_X}`}
        fill="none"
        strokeWidth={1}
        className={stroke}
      />
      {continues && (
        <line
          x1={ACTIVITY_TRUNK_X}
          y1={bendY}
          x2={ACTIVITY_TRUNK_X}
          y2="100%"
          strokeWidth={1}
          className={stroke}
        />
      )}
    </svg>
  );
}

function renderBoldInline(text: string): React.ReactNode[] {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900 dark:text-zinc-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function ToolChipRow({
  first,
  last,
  failed,
  label,
  labelSuffix,
  icon,
  detail,
  isActive,
  expandable,
  open,
  onToggle,
  body,
  index,
  bodyPadLeft = ACTIVITY_GUTTER_WIDTH + ACTIVITY_TEXT_GAP,
}: {
  first: boolean;
  last: boolean;
  failed: boolean;
  label: string;
  labelSuffix?: React.ReactNode;
  icon: React.ReactNode;
  detail?: string;
  isActive?: boolean;
  expandable?: boolean;
  open?: boolean;
  onToggle?: () => void;
  body?: React.ReactNode;
  index?: number;
  bodyPadLeft?: number;
}) {
  const labelColor = failed
    ? "text-rose-600 dark:text-rose-400"
    : "text-slate-600 dark:text-zinc-400";

  return (
    <div
      className="relative flex w-full flex-col"
      style={{
        animation: "agent-row-in 320ms cubic-bezier(0.16,1,0.3,1) both",
        animationDelay: `${FIRST_ROW_DELAY_MS + (index ?? 0) * ROW_STAGGER_MS}ms`,
      }}
    >
      <ActivityRail hasPredecessor={!first} continues={!last || Boolean(open)} failed={failed} />

      <span
        className="absolute z-[1] flex items-center justify-center"
        style={{
          left: ACTIVITY_ICON_LEFT,
          top: TOOL_TREE_ROW_HEIGHT / 2 - ACTIVITY_ICON_SIZE / 2,
          width: ACTIVITY_ICON_SIZE,
          height: ACTIVITY_ICON_SIZE,
        }}
      >
        {isActive ? (
          <span
            aria-hidden="true"
            className="size-3.5 animate-spin rounded-full border-[1.5px] border-slate-300 border-t-slate-900 dark:border-zinc-600 dark:border-t-white"
          />
        ) : (
          icon
        )}
      </span>

      <div
        className="min-w-0 flex-1 flex flex-col"
        style={{ marginLeft: ACTIVITY_GUTTER_WIDTH + ACTIVITY_TEXT_GAP }}
      >
        <button
          type="button"
          disabled={!expandable && !onToggle}
          aria-expanded={expandable ? open : undefined}
          onClick={onToggle}
          className={cn(
            "group/chip flex w-full items-center gap-2 text-left",
            expandable && "cursor-pointer",
            !expandable && "cursor-default"
          )}
          style={{ height: TOOL_TREE_ROW_HEIGHT }}
        >
          <span
            className={cn(
              "flex h-[18px] shrink-0 items-center text-[12px] font-medium leading-[18px] tracking-tight transition-colors",
              labelColor,
              expandable && !failed && "group-hover/chip:text-slate-950 dark:group-hover/chip:text-white"
            )}
          >
            {label}
            {labelSuffix && <span className="ml-1.5">{labelSuffix}</span>}
          </span>

          {detail && (
            <span className="min-w-0 max-w-[58%] shrink truncate rounded-md bg-slate-100 dark:bg-white/[0.06] px-1.5 py-0.5 font-mono text-[11px] leading-[16px] text-slate-700 dark:text-zinc-300">
              {singleLine(detail)}
            </span>
          )}

          {expandable && (
            <span className="flex size-[18px] shrink-0 items-center justify-center text-slate-400 dark:text-zinc-500 transition-opacity duration-150 group-hover/chip:text-slate-700 dark:group-hover/chip:text-zinc-200">
              {open ? (
                <ChevronDown className="size-3" aria-hidden="true" />
              ) : (
                <ChevronRight className="size-3" aria-hidden="true" />
              )}
            </span>
          )}
        </button>
      </div>

      {expandable && (
        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity]",
            FOLD_CLS,
            open
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0 pointer-events-none"
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div style={{ paddingLeft: bodyPadLeft }}>
              <div className="flex min-w-0 flex-col">{body}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ReasoningNodeRow({
  node,
  isActive,
  first,
  last,
  index,
}: {
  node: TraceNode;
  isActive: boolean;
  first: boolean;
  last: boolean;
  index: number;
}) {
  const [open, setOpen] = React.useState(isActive);
  const sentences = Array.isArray(node.sentences) ? node.sentences : [];

  return (
    <ToolChipRow
      first={first}
      last={last}
      failed={false}
      index={index}
      label="Proses berpikir"
      labelSuffix={
        typeof node.durationSeconds === "number" ? (
          <span className="font-mono text-[11px] tabular-nums text-slate-400 dark:text-zinc-500">
            {node.durationSeconds.toFixed(1)}d
          </span>
        ) : null
      }
      icon={<Brain className="size-3.5 shrink-0 text-slate-500 dark:text-zinc-400" aria-hidden="true" />}
      isActive={isActive}
      expandable={sentences.length > 0}
      open={open}
      onToggle={() => setOpen((v) => !v)}
      bodyPadLeft={ACTIVITY_ICON_LEFT + ACTIVITY_ICON_SIZE + 8}
      body={
        <div className="py-1.5 pl-3 border-l border-slate-200 dark:border-zinc-800 space-y-1">
          {sentences.map((line, i) => (
            <p
              key={i}
              className="m-0 text-[12px] leading-[19px] text-slate-600 dark:text-zinc-400"
            >
              {renderBoldInline(line)}
            </p>
          ))}
        </div>
      }
    />
  );
}

function ToolNodeRow({
  node,
  isActive,
  first,
  last,
  index,
}: {
  node: TraceNode;
  isActive: boolean;
  first: boolean;
  last: boolean;
  index: number;
}) {
  const [open, setOpen] = React.useState(false);
  const failed = node.status === "failed";
  const details = Array.isArray(node.details) ? node.details : [];
  const sources = Array.isArray(node.sources) ? node.sources : [];
  const hasBody = details.length > 0 || sources.length > 0;

  return (
    <ToolChipRow
      first={first}
      last={last}
      failed={failed}
      index={index}
      label={node.primary || node.toolName || "Langkah"}
      detail={node.secondary}
      icon={railIcon(node.toolName, node.type)}
      isActive={isActive}
      expandable={hasBody}
      open={open}
      onToggle={hasBody ? () => setOpen((v) => !v) : undefined}
      body={
        <div className="py-1.5 space-y-1 font-mono text-[11.5px] overflow-x-auto">
          {details.map((line, i) => (
            <div
              key={i}
              className={cn(
                "whitespace-pre-wrap",
                line.tone === "add" && "text-emerald-700 dark:text-emerald-400",
                line.tone === "del" && "text-rose-700 dark:text-rose-400",
                line.tone === "error" && "font-medium text-rose-700 dark:text-rose-400",
                line.tone === "muted" && "text-slate-400 dark:text-zinc-500",
                (!line.tone || line.tone === "ctx") && "text-slate-600 dark:text-zinc-300"
              )}
              style={{ lineHeight: `${OUTPUT_LINE_HEIGHT}px` }}
            >
              {line.text}
            </div>
          ))}
          {sources.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {sources.map((src, i) => (
                <a
                  key={i}
                  href={src.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-0.5 text-[10.5px] text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white"
                >
                  <Globe className="size-2.5 opacity-70" aria-hidden="true" />
                  <span>{src.name}</span>
                  <ExternalLink className="size-2.5 opacity-50" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}
        </div>
      }
    />
  );
}

export interface ThinkingStateProps extends React.HTMLAttributes<HTMLDivElement> {
  nodes?: TraceNode[];
  isWorking?: boolean;
  defaultExpanded?: boolean;
  workingLabel?: string;
}

export const ThinkingState = React.forwardRef<HTMLDivElement, ThinkingStateProps>(
  (
    {
      nodes = [],
      isWorking = false,
      defaultExpanded = false,
      workingLabel,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const [manualExpanded, setManualExpanded] = React.useState<boolean | null>(
      defaultExpanded
    );
    const expanded = manualExpanded !== null ? manualExpanded : isWorking;

    if (!nodes.length) return null;

    const title =
      workingLabel ||
      (isWorking
        ? "Sedang menganalisis..."
        : `Proses analisis (${nodes.length} langkah)`);

    return (
      <div
        ref={ref}
        className={cn(
          "flex w-full flex-col font-sans text-slate-900 dark:text-zinc-100 select-none",
          className
        )}
        style={style}
        {...props}
      >
        <style>{`
          @keyframes agent-row-in { from{opacity:0;transform:translateY(3px)} to{opacity:1;transform:translateY(0)} }
          @keyframes agent-shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
          .agent-shimmer-text { background-image: linear-gradient(100deg, #64748b 38%, #0f172a 50%, #64748b 62%); background-size: 220% 100%; }
          .dark .agent-shimmer-text { background-image: linear-gradient(100deg, #71717a 38%, #f4f4f5 50%, #71717a 62%); background-size: 220% 100%; }
        `}</style>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setManualExpanded((prev) => !(prev !== null ? prev : isWorking))}
          className="group flex w-full cursor-pointer items-center gap-1.5 pr-1 text-left text-[12px] leading-[18px] text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white transition-colors duration-150 rounded-md focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-400"
          style={{ height: TOOL_GROUP_HEADER_HEIGHT }}
        >
          <span className="relative h-[18px] w-[22px] shrink-0">
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "absolute size-3.5 text-slate-500 dark:text-zinc-500 transition-transform ease-out",
                FOLD_CLS
              )}
              style={{
                left: ACTIVITY_TRUNK_X - 7,
                top: 2,
                transform: `rotate(${expanded ? 0 : -90}deg)`,
              }}
            />
          </span>

          <span className="min-w-0 truncate">
            {isWorking ? (
              <span
                className="agent-shimmer-text bg-clip-text font-medium text-transparent motion-reduce:animate-none"
                style={{
                  animation: `agent-shimmer ${SHIMMER_DURATION_MS}ms linear infinite`,
                }}
              >
                {title}
              </span>
            ) : (
              <span className="font-medium">{title}</span>
            )}
          </span>
        </button>

        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] ease-out",
            FOLD_CLS,
            expanded
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0 pointer-events-none"
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="flex flex-col" style={{ paddingTop: CHIPS_TOP_PAD }}>
              {nodes.map((node, idx) => {
                const isNodeActive = isWorking && idx === nodes.length - 1;
                if (node.type === "reasoning") {
                  return (
                    <ReasoningNodeRow
                      key={node.id ?? idx}
                      node={node}
                      isActive={isNodeActive}
                      first={idx === 0}
                      last={idx === nodes.length - 1}
                      index={idx}
                    />
                  );
                }
                return (
                  <ToolNodeRow
                    key={node.id ?? idx}
                    node={node}
                    isActive={isNodeActive}
                    first={idx === 0}
                    last={idx === nodes.length - 1}
                    index={idx}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }
);
ThinkingState.displayName = "ThinkingState";
