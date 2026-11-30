"use client";

import { useId, useRef, useState } from "react";
import { Consequences, ReasonField, type Consequence } from "./consequences";
import { denialReceipt } from "./format";
import { HumanMark, buttonClass } from "./marks";
import { StatusMorph } from "./status-morph";

export type WaitMode = "reply" | "approval";

export type WaitForPersonProps = {
  /** What the run was doing when it stopped. */
  task: string;
  /** The question, in one sentence. */
  prompt: string;
  mode: WaitMode;
  status: "waiting" | "resumed";
  /** What the person sent. Shown once the run resumes. */
  answer?: string;
  onRespond: (answer: string) => void;
  /** Approval only. Each field, before and after. None, and the list asks "Do this?". */
  consequences?: Consequence[];
  /** Approval only. The list uses the risk colour when the action cannot be undone. */
  irreversible?: boolean;
  /** After send back, how the agent changed the plan. */
  planChange?: string;
};

/**
 * A run that has stopped until a person answers. The question is the whole point: a reply, or
 * an approval. Approval shows what each field becomes, the same list as a decision. Send back
 * asks for a reason. Nothing continues until they answer. Then the card is a receipt.
 */
export function WaitForPerson({
  task,
  prompt,
  mode,
  status,
  answer,
  onRespond,
  consequences,
  irreversible = false,
  planChange,
}: WaitForPersonProps) {
  const [draft, setDraft] = useState("");
  const [sendingBack, setSendingBack] = useState(false);
  const [seen, setSeen] = useState(status);
  const inputId = useId();
  const sendBackButton = useRef<HTMLButtonElement>(null);
  const waiting = status === "waiting";
  const sentBack = mode === "approval" && Boolean(answer) && answer !== "Approved";

  if (seen !== status) {
    setSeen(status);
    setSendingBack(false);
    if (status === "waiting") setDraft("");
  }

  const cancelSendBack = () => {
    setSendingBack(false);
    requestAnimationFrame(() => sendBackButton.current?.focus());
  };

  const showChanges = mode === "approval" && (waiting || Boolean(consequences?.length));

  return (
    <article
      className="flex flex-col gap-3 rounded-[var(--radius-lg)] border bg-[var(--surface)] p-3"
      style={{ borderColor: waiting ? "var(--human)" : "var(--ok)" }}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <HumanMark label={waiting ? "Waiting for you" : "You answered"} />
        {waiting ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--human)]">
            <PauseMark />
            <span aria-live="polite">Run paused</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ok)]">
            <StatusMorph glyph="check" />
            <span aria-live="polite">Resumed</span>
          </span>
        )}
      </header>

      <div className="flex flex-col gap-1">
        {waiting && mode === "reply" && !sendingBack ? (
          <label htmlFor={inputId} className="text-[15px] leading-snug font-medium">
            {prompt}
          </label>
        ) : (
          <p className="text-[15px] leading-snug font-medium">{prompt}</p>
        )}
        <p className="text-[13px] text-[var(--fg-muted)]">{task}</p>
      </div>

      {showChanges && <Consequences changes={consequences} irreversible={irreversible} />}

      {waiting ? (
        mode === "reply" ? (
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const next = draft.trim();
              if (!next) return;
              onRespond(next);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || event.repeat) return;
              event.preventDefault();
              setDraft("");
            }}
          >
            <input
              id={inputId}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Your reply"
              className="h-8 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] px-2.5 text-[14px] outline-none focus:border-[var(--human)]"
            />
            <button type="submit" className={buttonClass.primary}>
              Reply
            </button>
          </form>
        ) : sendingBack ? (
          <ReasonField
            label="Why send this back?"
            submitLabel="Send back"
            placeholder="Say what should change"
            onSubmit={onRespond}
            onCancel={cancelSendBack}
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onRespond("Approved")} className={buttonClass.primary}>
              Approve
            </button>
            <button type="button" ref={sendBackButton} onClick={() => setSendingBack(true)} className={buttonClass.secondary}>
              Send back
            </button>
          </div>
        )
      ) : (
        <p className="text-[13px] leading-relaxed" aria-live="polite">
          {sentBack ? (
            denialReceipt(answer, planChange)
          ) : (
            <>
              {answer && <span className="font-medium">{answer}. </span>}
              <span className="text-[var(--fg-muted)]">The run continues from here.</span>
            </>
          )}
        </p>
      )}

      {waiting && <p className="text-xs text-[var(--fg-muted)]">The run stays paused until you answer.</p>}
    </article>
  );
}

/** Two bars, not a spinner: the agent is not working, the run is held. The pulse is the hold. */
function PauseMark() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="aui-pulse size-3.5 shrink-0" fill="currentColor">
      <rect x="3.25" y="2.5" width="3" height="11" rx="1" />
      <rect x="9.75" y="2.5" width="3" height="11" rx="1" />
    </svg>
  );
}
