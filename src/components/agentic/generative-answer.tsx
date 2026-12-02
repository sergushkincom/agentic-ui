"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import { countWords } from "./format";
import { AgentMark, HumanMark, buttonClass } from "./marks";

/*
 * A reply that is an interface, not only words: text streams, then a block
 * assembles from grey placeholders and fills in. That idea is from
 * open-intelligent-ui (MIT): https://github.com/thesysdev/open-intelligent-ui
 * This file is written for agentic-ui. No code is taken from that project.
 */

export type GenerativeStatus = "streaming" | "done" | "stopped";

export type GenerativeBlockState = "hidden" | "skeleton" | "ready";

export type GenerativeDecision = "approved" | "rejected";

export type GenerativeTable = {
  kind: "table";
  caption: string;
  columns: string[];
  rows: string[][];
};

export type GenerativeApproval = {
  kind: "approval";
  title: string;
  detail: string;
  facts: { label: string; value: string }[];
};

export type GenerativeBlock = GenerativeTable | GenerativeApproval;

export type GenerativeAnswerProps = {
  /** Words before the interface. The parent owns the stream. */
  lead: string;
  /** Words after the interface. Empty until they arrive. */
  tail: string;
  status: GenerativeStatus;
  /** Hidden, then grey placeholders, then the filled interface. */
  blockState: GenerativeBlockState;
  block: GenerativeBlock;
  /** How many placeholder rows are drawn while the interface assembles. */
  placeholders: number;
  /** Set once the person has used the approval card. */
  decision?: GenerativeDecision;
  onApprove?: () => void;
  onReject?: () => void;
  /** Shows Stop while streaming. */
  onStop?: () => void;
  className?: string;
};

const bar = "aui-pulse bg-[var(--surface-2)]";
const shell = "rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-3";

/**
 * An agent reply with an interface inside it.
 * The parent passes the words so far and whether the block is still a skeleton.
 * Approve and Reject appear only once an approval card has filled in.
 * Screen readers hear the answer once, when streaming finishes or is stopped.
 */
export function GenerativeAnswer({
  lead,
  tail,
  status,
  blockState,
  block,
  placeholders,
  decision,
  onApprove,
  onReject,
  onStop,
  className = "",
}: GenerativeAnswerProps) {
  const streaming = status === "streaming";
  const receipt = useRef<HTMLParagraphElement>(null);
  const announcement =
    status === "streaming" ? "" : `${status === "stopped" ? "Stopped. " : ""}${spokenAnswer(lead, tail, block, blockState)}`;

  useLayoutEffect(() => {
    if (!decision) return;
    receipt.current?.focus();
  }, [decision]);

  return (
    <div
      className={`flex flex-col gap-3 ${className}`}
      aria-busy={streaming}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.repeat || !streaming || !onStop) return;
        event.preventDefault();
        onStop();
      }}
    >
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <div className="flex items-center justify-between gap-2">
        <AgentMark />
        {streaming && onStop && (
          <button type="button" onClick={onStop} className={buttonClass.ghost}>
            <svg viewBox="0 0 12 12" aria-hidden="true" className="size-2.5" fill="currentColor">
              <rect x="1" y="1" width="10" height="10" rx="2" />
            </svg>
            Stop
          </button>
        )}
      </div>
      <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
        {lead}
        {streaming && blockState === "hidden" && caret()}
      </p>
      {blockState !== "hidden" && (
        <AnswerBlock
          block={block}
          blockState={blockState}
          placeholders={placeholders}
          decision={decision}
          onApprove={onApprove}
          onReject={onReject}
          receiptRef={receipt}
        />
      )}
      {(tail.length > 0 || (streaming && blockState === "ready")) && (
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
          {tail}
          {streaming && blockState === "ready" && caret()}
        </p>
      )}
      {status === "stopped" && (
        <p className="text-xs text-[var(--fg-muted)]">
          Stopped by you after {countWords(`${lead} ${tail}`)} words. What arrived is kept.
        </p>
      )}
    </div>
  );
}

function caret() {
  return (
    <span
      aria-hidden="true"
      className="aui-caret ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] bg-[var(--agent)]"
    />
  );
}

function spokenAnswer(lead: string, tail: string, block: GenerativeBlock, blockState: GenerativeBlockState): string {
  const words = [lead.trim()];
  if (blockState === "ready" && block.kind === "table") {
    words.push(block.caption);
    for (const row of block.rows) words.push(row.join(", "));
  }
  if (blockState === "ready" && block.kind === "approval") {
    words.push(block.title);
    words.push(block.detail);
  }
  if (tail.trim()) words.push(tail.trim());
  return words.filter(Boolean).join(" ");
}

function AnswerBlock({
  block,
  blockState,
  placeholders,
  decision,
  onApprove,
  onReject,
  receiptRef,
}: {
  block: GenerativeBlock;
  blockState: GenerativeBlockState;
  placeholders: number;
  decision?: GenerativeDecision;
  onApprove?: () => void;
  onReject?: () => void;
  receiptRef: RefObject<HTMLParagraphElement | null>;
}) {
  if (blockState === "skeleton") {
    return (
      <div data-block-state={blockState} className={shell}>
        <Skeleton block={block} placeholders={placeholders} />
      </div>
    );
  }
  return (
    <div data-block-state={blockState} className={shell}>
      {block.kind === "table" ? (
        <MatchTable block={block} />
      ) : (
        <ApprovalCard block={block} decision={decision} onApprove={onApprove} onReject={onReject} receiptRef={receiptRef} />
      )}
    </div>
  );
}

function Skeleton({ block, placeholders }: { block: GenerativeBlock; placeholders: number }) {
  const shown = Math.max(1, placeholders);
  if (block.kind === "approval") {
    return (
      <div aria-hidden="true" className="flex flex-col gap-2.5">
        <div className={`${bar} h-4 w-4/5 rounded-[var(--radius-sm)]`} />
        {shown >= 2 && <div className={`${bar} h-3 w-full rounded-[var(--radius-sm)]`} />}
        {shown >= 3 && <div className={`${bar} h-3 w-2/3 rounded-[var(--radius-sm)]`} />}
        {shown >= 4 && (
          <div className="flex gap-2 pt-1">
            <div className={`${bar} h-8 w-24 rounded-[var(--radius-md)]`} />
            <div className={`${bar} h-8 w-24 rounded-[var(--radius-md)]`} />
          </div>
        )}
      </div>
    );
  }
  const dataRows = Math.max(0, shown - 1);
  return (
    <div aria-hidden="true" className="flex flex-col gap-2.5">
      <div className={`${bar} h-3 w-2/5 rounded-[var(--radius-sm)]`} />
      <div className="flex gap-3">
        <div className={`${bar} h-3 w-24 rounded-[var(--radius-sm)]`} />
        <div className={`${bar} h-3 w-16 rounded-[var(--radius-sm)]`} />
        <div className={`${bar} h-3 w-16 rounded-[var(--radius-sm)]`} />
        <div className={`${bar} h-3 w-14 rounded-[var(--radius-sm)]`} />
      </div>
      {Array.from({ length: dataRows }, (_, index) => (
        <div key={index} className="flex gap-3">
          <div className={`${bar} h-3 flex-1 rounded-[var(--radius-sm)]`} />
          <div className={`${bar} h-3 w-16 rounded-[var(--radius-sm)]`} />
          <div className={`${bar} h-3 w-16 rounded-[var(--radius-sm)]`} />
          <div className={`${bar} h-3 w-14 rounded-[var(--radius-sm)]`} />
        </div>
      ))}
    </div>
  );
}

function MatchTable({ block }: { block: GenerativeTable }) {
  return (
    <table className="w-full border-collapse text-left text-[13px]">
      <caption className="mb-2 text-left text-[12px] font-medium text-[var(--fg-muted)]">{block.caption}</caption>
      <thead>
        <tr>
          {block.columns.map((column) => (
            <th key={column} scope="col" className="border-b border-[var(--border)] px-2 py-1.5 text-[12px] font-medium text-[var(--fg-muted)]">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {block.rows.map((row, index) => (
          <tr key={`${index}-${row[0] ?? index}`}>
            {row.map((cell, cellIndex) => (
              <td key={`${block.columns[cellIndex] ?? cellIndex}-${index}`} className="border-b border-[var(--border)] px-2 py-1.5 align-top tabular-nums">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ApprovalCard({
  block,
  decision,
  onApprove,
  onReject,
  receiptRef,
}: {
  block: GenerativeApproval;
  decision?: GenerativeDecision;
  onApprove?: () => void;
  onReject?: () => void;
  receiptRef: RefObject<HTMLParagraphElement | null>;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="text-[15px] leading-snug font-semibold">{block.title}</p>
        <p className="text-[13px] leading-relaxed text-[var(--fg-muted)]">{block.detail}</p>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px]">
        {block.facts.map((fact) => (
          <div key={fact.label} className="contents">
            <dt className="text-[var(--fg-muted)]">{fact.label}</dt>
            <dd className="tabular-nums">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {decision ? (
        <p ref={receiptRef} tabIndex={-1} className="flex items-start gap-2 text-[13px] leading-relaxed">
          <HumanMark label="You" />
          <span>{decision === "approved" ? "Approved. The agent goes ahead." : "Rejected. The agent will not do this."}</span>
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onApprove} className={buttonClass.primary}>
            Approve
          </button>
          <button type="button" onClick={onReject} className={buttonClass.secondary}>
            Reject
          </button>
        </div>
      )}
    </div>
  );
}
