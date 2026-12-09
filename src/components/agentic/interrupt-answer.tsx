"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { AgentMark, HumanMark, buttonClass } from "./marks";

/*
 * Steering an answer while it is still being written: the stream holds, the
 * person's correction sits in the sentence, and the words that no longer stand
 * stay struck. That idea is from pop-agent (MIT):
 * https://github.com/duzhenxun/pop-agent
 * This file is written for agentic-ui. No code is taken from that project.
 */

export type InterruptPhase = "streaming" | "holding" | "continuing" | "done";

export type InterruptSpan = {
  kind: "kept" | "dropped" | "steer" | "next";
  text: string;
};

export type InterruptSuggestion = {
  id: string;
  label: string;
};

export type InterruptAnswerProps = {
  /** Pieces of the answer in reading order. `dropped` is struck. `steer` is the person's chip. `next` is the rewritten ending. */
  spans: InterruptSpan[];
  phase: InterruptPhase;
  /** Correction draft. The field is shown only while streaming. */
  draft: string;
  onDraftChange: (value: string) => void;
  /** Send the draft. The parent holds the stream and rewrites the ending. */
  onSteer: () => void;
  /** Corrections the person can send in one press. */
  suggestions?: InterruptSuggestion[];
  onSuggest?: (id: string) => void;
  /** Move focus to the receipt after a correction is sent. */
  focusReceipt?: boolean;
  className?: string;
};

/**
 * A streaming answer a person can steer before it finishes.
 * The parent owns the stream and passes the spans. Sending holds the writing,
 * leaves the dropped words struck, and lets the rewritten ending arrive.
 * Screen readers hear the standing answer once, when it is done.
 */
export function InterruptAnswer({
  spans,
  phase,
  draft,
  onDraftChange,
  onSteer,
  suggestions,
  onSuggest,
  focusReceipt = false,
  className = "",
}: InterruptAnswerProps) {
  const receipt = useRef<HTMLParagraphElement>(null);
  const steered = spans.some((span) => span.kind === "steer");
  const writing = phase === "streaming" || phase === "continuing" || phase === "holding";

  useLayoutEffect(() => {
    if (!focusReceipt || !steered) return;
    receipt.current?.focus();
  }, [focusReceipt, steered]);

  return (
    <div className={`flex flex-col gap-3 ${className}`} aria-busy={writing} data-phase={phase}>
      <p className="sr-only" aria-live="polite">
        {phase === "done" ? spoken(spans) : ""}
      </p>
      <div className="flex items-center justify-between gap-2">
        <AgentMark />
        <PhaseNote phase={phase} steered={steered} />
      </div>
      <AnswerBody spans={spans} phase={phase} />
      {steered && (
        <p ref={receipt} tabIndex={-1} className="text-xs text-[var(--fg-muted)] outline-none">
          {receiptCopy(spans)}
        </p>
      )}
      {phase === "streaming" && (
        <SteerField
          draft={draft}
          onDraftChange={onDraftChange}
          onSteer={onSteer}
          suggestions={suggestions}
          onSuggest={onSuggest}
        />
      )}
    </div>
  );
}

function PhaseNote({ phase, steered }: { phase: InterruptPhase; steered: boolean }) {
  if (phase === "holding") {
    return <span className="text-xs font-medium text-[var(--human)]">Holding</span>;
  }
  if (phase === "continuing") {
    return <span className="text-xs font-medium text-[var(--agent)]">Rewriting</span>;
  }
  if (phase === "done" && steered) return <HumanMark label="Steered by you" />;
  return null;
}

function AnswerBody({ spans, phase }: { spans: InterruptSpan[]; phase: InterruptPhase }) {
  const nextAt = spans.findIndex((span) => span.kind === "next");
  const lead = nextAt === -1 ? spans : spans.slice(0, nextAt);
  const next = nextAt === -1 ? undefined : spans[nextAt];
  const writing = phase === "streaming" || phase === "continuing";
  const caretOnNext = writing && next !== undefined;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
        {lead.map((span) => {
          if (span.kind === "dropped") return <DroppedWords key={span.kind} text={span.text} />;
          if (span.kind === "steer") return <SteerChip key={span.kind} text={span.text} />;
          return <span key={span.kind}>{span.text}</span>;
        })}
        {writing && !caretOnNext && caret()}
      </p>
      {next && (
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
          {next.text}
          {caretOnNext && caret()}
        </p>
      )}
    </div>
  );
}

function DroppedWords({ text }: { text: string }) {
  return <del className="aui-dropped">{text}</del>;
}

function SteerChip({ text }: { text: string }) {
  return (
    <span className="aui-steer mx-1 inline-flex max-w-full align-middle">
      <span className="sr-only">You steered: </span>
      <HumanMark label={text} />
    </span>
  );
}

function SteerField({
  draft,
  onDraftChange,
  onSteer,
  suggestions,
  onSuggest,
}: {
  draft: string;
  onDraftChange: (value: string) => void;
  onSteer: () => void;
  suggestions?: InterruptSuggestion[];
  onSuggest?: (id: string) => void;
}) {
  const inputId = useId();
  const helpId = useId();
  const suggestId = useId();
  const ready = draft.trim().length > 0;

  return (
    <form
      className="flex flex-col gap-2 border-l-2 border-[var(--human)] pl-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!ready) return;
        onSteer();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.repeat || !draft) return;
        event.preventDefault();
        onDraftChange("");
      }}
    >
      <label htmlFor={inputId} className="text-[12px] font-medium text-[var(--human)]">
        Steer this answer
      </label>
      <p id={helpId} className="sr-only">
        Sends your correction into the answer. The stream holds, and the ending is rewritten.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          id={inputId}
          value={draft}
          aria-describedby={helpId}
          autoComplete="off"
          placeholder="Type a correction"
          onChange={(event) => onDraftChange(event.target.value)}
          className="h-8 min-w-[12rem] flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] px-2.5 text-[14px] outline-none focus:border-[var(--human)]"
        />
        <button type="submit" className={buttonClass.primary} disabled={!ready}>
          Send
        </button>
      </div>
      {suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-labelledby={suggestId}>
          <span id={suggestId} className="text-[11px] text-[var(--fg-muted)]">
            Or send
          </span>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              type="button"
              data-suggestion=""
              onClick={() => onSuggest?.(suggestion.id)}
              className="inline-flex h-7 items-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-2 text-[12px] font-medium text-[var(--fg)] hover:border-[var(--human)] hover:text-[var(--human)]"
            >
              {suggestion.label}
            </button>
          ))}
        </div>
      )}
    </form>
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

function spoken(spans: InterruptSpan[]): string {
  const parts: string[] = [];
  for (const span of spans) {
    const text = span.text.trim();
    if (!text) continue;
    if (span.kind === "steer") parts.push(`You steered: ${text}.`);
    else if (span.kind === "dropped") parts.push(`Dropped: ${text}`);
    else parts.push(text);
  }
  return parts.join(" ");
}

function receiptCopy(spans: InterruptSpan[]): string {
  const dropped = spans.some((span) => span.kind === "dropped" && span.text.trim().length > 0);
  if (dropped) return "Steered by you. The struck words are what this answer dropped.";
  return "Steered by you. The answer continues from your correction.";
}
