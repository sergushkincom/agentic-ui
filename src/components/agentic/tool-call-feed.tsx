"use client";

import { useState } from "react";
import { denialReceipt, formatDuration } from "./format";
import { nextEnabledIndex } from "./keyboard";
import { Chevron, HumanMark } from "./marks";
import { StatusMorph } from "./status-morph";

export type ToolCall = {
  id: string;
  /** Machine name, shown small: `erp.find_purchase_order`. */
  tool: string;
  /** What the call does, for people: "Find the purchase order for INV-2041". */
  summary: string;
  status: "queued" | "running" | "done" | "failed";
  durationMs?: number;
  input?: Record<string, string | number | boolean>;
  output?: string;
  /** For failed calls: what went wrong, in plain words. */
  error?: string;
  /**
   * Set when this row is the agent changing the plan after a person said no.
   * The feed shows the turn. It does not stop on the refusal.
   */
  revision?: { said: string; plan: string };
};

export type ToolCallFeedProps = { calls: ToolCall[]; title?: string };

/**
 * What the agent touched, in order. The human summary leads; the tool name and raw input/output
 * are folded underneath for the people who need to audit it.
 */
export function ToolCallFeed({ calls, title = "Actions" }: ToolCallFeedProps) {
  const done = calls.filter((c) => c.status === "done").length;
  const [active, setActive] = useState(0);
  // One tab stop for the feed. Arrows move between actions; Enter and Space still toggle.
  const activeIndex = hasDetail(calls[active]) ? active : calls.findIndex(hasDetail);

  return (
    <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]">
      <header className="flex items-center justify-between border-b border-[var(--border)] px-3 py-2 text-xs text-[var(--fg-muted)]">
        <h3 className="font-medium text-[var(--fg)]">{title}</h3>
        <span className="tabular-nums">
          {done} of {calls.length} done
        </span>
      </header>
      <ol
        aria-live="polite"
        className="divide-y divide-[var(--border)]"
        onKeyDown={(event) => {
          const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>(":scope > li > button")];
          const current = buttons.findIndex((button) => button === event.target || button.contains(event.target as Node));
          if (current < 0) return;
          const next = nextEnabledIndex(current, buttons.length, event.key, (index) => buttons[index]?.disabled ?? true);
          if (next === null) return;
          event.preventDefault();
          buttons[next]?.focus();
        }}
      >
        {calls.map((call, index) => (
          <Row
            key={call.id}
            call={call}
            tabIndex={hasDetail(call) ? (index === activeIndex ? 0 : -1) : undefined}
            onFocus={() => setActive(index)}
          />
        ))}
      </ol>
    </section>
  );
}

function hasDetail(call: ToolCall | undefined) {
  return Boolean(call && (call.input || call.output || call.error));
}

function Row({ call, tabIndex, onFocus }: { call: ToolCall; tabIndex?: number; onFocus: () => void }) {
  const [open, setOpen] = useState(false);
  const canOpen = Boolean(call.input || call.output || call.error);
  const rowClass = "flex w-full items-start gap-2.5 px-3 py-2.5 text-left";
  const body = (
    <>
      <StatusIcon status={call.status} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`text-[13px] ${call.status === "queued" ? "text-[var(--fg-muted)]" : ""}`}>{call.summary}</span>
        <span className="truncate font-[family-name:var(--mono)] text-[11px] text-[var(--fg-muted)]">{call.tool}</span>
        {call.status === "failed" && call.error && <span className="text-xs text-[var(--risk)]">{call.error}</span>}
      </span>
      <span className="shrink-0 pt-px text-xs tabular-nums text-[var(--fg-muted)]">
        {call.status === "done" || call.status === "failed"
          ? call.durationMs !== undefined && formatDuration(call.durationMs)
          : call.status === "running"
            ? "running"
            : "queued"}
      </span>
      {canOpen && (
        <span className="pt-0.5 text-[var(--fg-muted)]">
          <Chevron open={open} />
        </span>
      )}
    </>
  );
  return (
    <li>
      {canOpen ? (
        <button
          type="button"
          tabIndex={tabIndex}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          onFocus={onFocus}
          className={rowClass}
        >
          {body}
        </button>
      ) : (
        <div className={rowClass}>{body}</div>
      )}
      {call.revision && (
        <p className="flex flex-wrap items-start gap-2 px-3 pb-3 text-[13px] leading-relaxed">
          <HumanMark label="You" />
          <span>{denialReceipt(call.revision.said, call.revision.plan)}</span>
        </p>
      )}
      {open && canOpen && (
        <div className="mx-3 mb-3 flex flex-col gap-2 rounded-[var(--radius-sm)] bg-[var(--surface-2)] p-2.5 font-[family-name:var(--mono)] text-[11px] leading-relaxed">
          {call.input && (
            <div>
              <div className="mb-0.5 font-sans text-[10px] tracking-wide text-[var(--fg-muted)] uppercase">Input</div>
              <pre className="whitespace-pre-wrap">{JSON.stringify(call.input, null, 2)}</pre>
            </div>
          )}
          {call.output && (
            <div>
              <div className="mb-0.5 font-sans text-[10px] tracking-wide text-[var(--fg-muted)] uppercase">Output</div>
              <pre className="whitespace-pre-wrap">{call.output}</pre>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function StatusIcon({ status }: { status: ToolCall["status"] }) {
  const label = { queued: "Queued", running: "Running", done: "Done", failed: "Failed" }[status];
  const glyph = status === "running" ? "spinner" : status === "done" ? "check" : status === "failed" ? "alert" : null;
  return (
    <span className="flex size-4 shrink-0 items-center justify-center pt-0.5">
      <span className="sr-only">{label}: </span>
      {glyph ? (
        <StatusMorph glyph={glyph} />
      ) : (
        <span aria-hidden="true" className="size-3 rounded-[var(--radius-sm)] border border-dashed border-[var(--fg-muted)]" />
      )}
    </span>
  );
}
