"use client";

import { useId, useState } from "react";
import { splitConsequenceRows } from "./format";
import { buttonClass } from "./marks";

export type Consequence = {
  /** The field, in words: "Amount", "Date", "Recipient". */
  field: string;
  /** What it is now. */
  before: string;
  /** What it becomes if the person says yes. */
  after: string;
};

export type ConsequencesProps = {
  /** One row per field. None at all, and the piece asks "Do this?" instead. */
  changes?: Consequence[];
  /** The action cannot be undone. The rows use the risk colour. */
  irreversible?: boolean;
  /** Asked when there is nothing to compare. Default "Do this?". */
  fallback?: string;
};

/**
 * What changes if the person says yes. One row per field: the value now, then the value after.
 * Three rows stay up. The rest wait behind one control, so a long change does not push the
 * buttons off the page. This is a list, not a diff of two documents.
 */
export function Consequences({ changes, irreversible = false, fallback = "Do this?" }: ConsequencesProps) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const rows = changes ?? [];

  if (rows.length === 0) {
    return (
      <p className="text-[15px] leading-snug font-medium" style={irreversible ? { color: "var(--risk)" } : undefined}>
        {fallback}
      </p>
    );
  }

  const { shown, rest } = splitConsequenceRows(rows, open);
  const tone = irreversible ? "text-[var(--risk)]" : "";
  const beforeTone = irreversible ? "text-[var(--risk)]" : "text-[var(--fg-muted)]";

  return (
    <div
      className={`flex flex-col gap-2 rounded-[var(--radius-sm)] ${irreversible ? "bg-[var(--risk-soft)] p-2.5" : ""} ${tone}`}
    >
      <ul id={listId} aria-label={irreversible ? "Changes that can't be undone" : "What changes"} className="flex flex-col gap-1.5">
        {shown.map((row, index) => (
          <li key={`${row.field}-${index}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[13px]">
            <span className="min-w-[7.5rem] font-medium">{row.field}</span>
            <span className="min-w-0">
              <span className={`${beforeTone} line-through ${irreversible ? "decoration-[var(--risk)]" : "decoration-[var(--border)]"}`}>
                {row.before}
              </span>
              <span aria-hidden="true" className={`px-1.5 ${beforeTone}`}>
                →
              </span>
              <span className="sr-only"> becomes </span>
              <span className="font-medium tabular-nums">{row.after}</span>
            </span>
          </li>
        ))}
      </ul>
      {rest > 0 && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((value) => !value)}
          className={`self-start rounded-[var(--radius-sm)] text-xs font-medium ${irreversible ? "" : "text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}
        >
          {open ? "Show fewer" : `Show ${rest} more`}
        </button>
      )}
    </div>
  );
}

export type ReasonFieldProps = {
  /** Visible name of the field. Tied to the input. */
  label: string;
  /** The button that sends the reason. */
  submitLabel: string;
  placeholder?: string;
  onSubmit: (reason: string) => void;
  /** Closes the field without sending. The caller moves focus back. */
  onCancel: () => void;
};

/**
 * A free-text reason for saying no. Empty text does not send. Escape cancels.
 */
export function ReasonField({ label, submitLabel, placeholder, onSubmit, onCancel }: ReasonFieldProps) {
  const inputId = useId();
  const [draft, setDraft] = useState("");

  const submit = () => {
    const next = draft.trim();
    if (!next) return;
    onSubmit(next);
  };

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.repeat) {
          event.preventDefault();
          onCancel();
          return;
        }
        if (event.key === "Enter" && !event.repeat && event.target instanceof HTMLInputElement) {
          event.preventDefault();
          submit();
        }
      }}
    >
      <label htmlFor={inputId} className="text-xs font-medium text-[var(--fg-muted)]">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          id={inputId}
          autoFocus
          value={draft}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          className="h-8 min-w-[12rem] flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] px-2.5 text-[14px] outline-none focus:border-[var(--human)]"
        />
        <button type="submit" className={buttonClass.primary} disabled={!draft.trim()}>
          {submitLabel}
        </button>
        <button type="button" className={buttonClass.secondary} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
