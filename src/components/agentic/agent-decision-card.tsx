"use client";

import { useId, useRef, useState, type RefObject } from "react";
import { ConfidenceBar } from "./confidence-bar";
import { Consequences, ReasonField, type Consequence } from "./consequences";
import { denialReceipt } from "./format";
import { AgentMark, Chevron, HumanMark, buttonClass } from "./marks";

export type AgentDecision = {
  /** The action in one line, as a verb: "Pay INV-2041 against PO-7718". */
  title: string;
  /** What changes in the world if this goes ahead. */
  effect: string;
  confidence: number;
  askBelow?: number;
  /** Why the agent thinks this, most important first. Three at most reads well. */
  reasons: string[];
  /** Facts the reasons rest on, so a person can check them without opening another system. */
  evidence?: { label: string; value: string }[];
  /** What else it considered and why not. Shows the agent did not just take the first option. */
  alternatives?: { label: string; whyNot: string }[];
  /** Whether the action can be undone, and until when. Changes how carefully people read. */
  reversible: { ok: true; until: string } | { ok: false };
};

export type AgentDecisionCardProps = {
  decision: AgentDecision;
  /**
   * Why a person has to nod before this goes ahead. One short line.
   * `decision.reasons` is why the agent thinks the action is right.
   */
  askReason?: string;
  /** The rule that triggered the ask. One line, or a short list, behind Details. */
  askReasonDetails?: string | readonly string[];
  status: "proposed" | "approved" | "rejected";
  onApprove: () => void;
  /** Called with what the person wrote. Reject opens the reason field first. */
  onReject: (reason: string) => void;
  /** Who acted, shown after the decision is made. */
  decidedBy?: string;
  /** Each field, before and after. None, and the card asks "Do this?". */
  consequences?: Consequence[];
  /** What the person wrote. Shown on the receipt after a rejection. */
  reason?: string;
  /** How the agent changed the plan. Default "The agent changed the plan." */
  planChange?: string;
};

/**
 * A few pixels, then still. The ease is the one already used for `.preview-in`.
 * People who asked for less motion see the line in place.
 */
const ASK_REASON_CSS = `
@keyframes ask-reason-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.ask-reason-in {
  animation: ask-reason-in 280ms cubic-bezier(0.16, 1, 0.3, 1) both;
}
@media (prefers-reduced-motion: reduce) {
  .ask-reason-in {
    animation: none;
  }
}
`;

function rulesFrom(details: string | readonly string[] | undefined): string[] {
  if (!details) return [];
  const list = typeof details === "string" ? [details] : details;
  return list.map((rule) => rule.trim()).filter((rule) => rule.length > 0);
}

/**
 * Why the agent needs a person before it acts. One line, then the rule behind Details.
 */
function AskReason({
  askReason,
  askReasonDetails,
  open,
  onOpenChange,
  buttonRef,
}: {
  askReason: string;
  askReasonDetails?: string | readonly string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
}) {
  const panelId = useId();
  const rules = rulesFrom(askReasonDetails);
  const ruleLabel = rules.length === 1 ? "Rule" : "Rules";

  return (
    <section
      key={askReason}
      className="ask-reason-in flex flex-col gap-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--warn-soft)] px-2.5 py-2"
      style={{ borderLeft: "3px solid var(--warn)" }}
    >
      <style href="agentic-ask-reason" precedence="default">
        {ASK_REASON_CSS}
      </style>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3">
        <div className="min-w-0">
          <h4 className="text-[11px] font-medium text-[var(--fg-muted)]">{"Why I'm asking"}</h4>
          <p className="text-[13px] leading-snug font-medium">{askReason}</p>
        </div>
        {rules.length > 0 && (
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => onOpenChange(!open)}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[var(--radius-sm)] px-1 text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]"
          >
            <Chevron open={open} />
            Details
          </button>
        )}
      </div>
      {rules.length > 0 && (
        <div id={panelId} hidden={!open} role="region" aria-label={ruleLabel}>
          {open && (
            <div className="ask-reason-in border-t border-[var(--border)] pt-1.5">
              <p className="mb-1 text-[11px] font-medium text-[var(--fg-muted)]">{ruleLabel}</p>
              {rules.length === 1 ? (
                <p className="text-[13px] leading-snug">{rules[0]}</p>
              ) : (
                <ul className="flex flex-col gap-1 text-[13px] leading-snug">
                  {rules.map((rule) => (
                    <li key={rule} className="flex gap-2">
                      <span aria-hidden="true" className="mt-[7px] size-1 shrink-0 rounded-[var(--radius-sm)] bg-[var(--warn)]" />
                      {rule}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * A decision the agent proposes and a person signs off. Order of reading: what happens, why a
 * person has to nod, can I undo it, how sure is it, why the agent thinks this, then what each
 * field becomes. The rule that triggered the ask sits behind Details. Evidence and alternatives
 * are folded. Reject asks for a reason. The card then keeps that reason and the change of plan.
 */
export function AgentDecisionCard({
  decision,
  askReason,
  askReasonDetails,
  status,
  onApprove,
  onReject,
  decidedBy = "You",
  consequences,
  reason,
  planChange,
}: AgentDecisionCardProps) {
  const [showMore, setShowMore] = useState(false);
  const [asking, setAsking] = useState(false);
  const [said, setSaid] = useState<string | undefined>();
  const [seen, setSeen] = useState(status);
  const [ruleOpen, setRuleOpen] = useState(false);
  const askLine = askReason?.trim() ?? "";
  const [seenAsk, setSeenAsk] = useState(askLine);
  const rejectButton = useRef<HTMLButtonElement>(null);
  const detailsButton = useRef<HTMLButtonElement>(null);
  const d = decision;
  const final = status !== "proposed";

  if (seenAsk !== askLine) {
    setSeenAsk(askLine);
    setRuleOpen(false);
  }

  if (seen !== status) {
    setSeen(status);
    setAsking(false);
    if (status === "proposed") setSaid(undefined);
  }

  const cancelReject = () => {
    setAsking(false);
    requestAnimationFrame(() => rejectButton.current?.focus());
  };

  const sendReject = (next: string) => {
    setSaid(next);
    setAsking(false);
    onReject(next);
  };

  const showChanges = status === "proposed" || Boolean(consequences?.length);

  return (
    <article
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.repeat) return;
        const inRejectField = event.target instanceof HTMLElement && Boolean(event.target.closest("form"));
        if (inRejectField) {
          event.stopPropagation();
          event.nativeEvent.stopImmediatePropagation();
          return;
        }
        if (!ruleOpen) return;
        event.preventDefault();
        event.stopPropagation();
        event.nativeEvent.stopImmediatePropagation();
        setRuleOpen(false);
        requestAnimationFrame(() => detailsButton.current?.focus());
      }}
      className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4"
    >
      <header className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <AgentMark label="Agent proposes" />
          <span
            className="rounded-[var(--radius-sm)] px-1.5 py-px text-[11px] font-medium"
            style={
              d.reversible.ok
                ? { background: "var(--surface-2)", color: "var(--fg-muted)" }
                : { background: "var(--risk-soft)", color: "var(--risk)" }
            }
          >
            {d.reversible.ok ? `Undo until ${d.reversible.until}` : "Can't be undone"}
          </span>
        </div>
        <h3 className="text-[17px] leading-snug font-semibold">{d.title}</h3>
        <p className="text-[13px] text-[var(--fg-muted)]">{d.effect}</p>
      </header>

      {askLine ? (
        <AskReason
          askReason={askLine}
          askReasonDetails={askReasonDetails}
          open={ruleOpen}
          onOpenChange={setRuleOpen}
          buttonRef={detailsButton}
        />
      ) : null}

      <ConfidenceBar value={d.confidence} askBelow={d.askBelow} compact />

      <section>
        <h4 className="mb-1.5 text-xs font-medium text-[var(--fg-muted)]">Why</h4>
        <ul className="flex flex-col gap-1 text-[13px]">
          {d.reasons.map((r) => (
            <li key={r} className="flex gap-2">
              <span aria-hidden="true" className="mt-[7px] size-1 shrink-0 rounded-[var(--radius-sm)] bg-[var(--agent)]" />
              {r}
            </li>
          ))}
        </ul>
      </section>

      {(d.evidence?.length || d.alternatives?.length) && (
        <div>
          <button
            type="button"
            aria-expanded={showMore}
            onClick={() => setShowMore((s) => !s)}
            className="flex items-center gap-1 rounded-[var(--radius-sm)] text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)]"
          >
            <Chevron open={showMore} />
            Evidence and what else it considered
          </button>
          {showMore && (
            <div className="mt-2 flex flex-col gap-3">
              {d.evidence && (
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-[var(--radius-sm)] bg-[var(--surface-2)] p-2.5 text-[13px]">
                  {d.evidence.map((e) => (
                    <div key={e.label} className="contents">
                      <dt className="text-[var(--fg-muted)]">{e.label}</dt>
                      <dd className="tabular-nums">{e.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {d.alternatives && (
                <ul className="flex flex-col gap-1.5 text-[13px]">
                  {d.alternatives.map((a) => (
                    <li key={a.label}>
                      <span className="font-medium">{a.label}</span>
                      <span className="text-[var(--fg-muted)]">: {a.whyNot}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {showChanges && <Consequences changes={consequences} irreversible={!d.reversible.ok} />}

      <footer className="flex flex-col gap-3 border-t border-[var(--border)] pt-3">
        {final ? (
          <p className="flex items-start gap-2 text-[13px] leading-relaxed" aria-live="polite">
            <HumanMark label={decidedBy} />
            <span>
              {status === "approved" ? "Approved. The agent goes ahead." : denialReceipt(reason ?? said, planChange)}
            </span>
          </p>
        ) : asking ? (
          <ReasonField
            label="Why reject this?"
            submitLabel="Reject"
            placeholder="Say what should change"
            onSubmit={sendReject}
            onCancel={cancelReject}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={onApprove} className={buttonClass.primary}>
              Approve
            </button>
            <button type="button" ref={rejectButton} onClick={() => setAsking(true)} className={buttonClass.secondary}>
              Reject
            </button>
          </div>
        )}
      </footer>
    </article>
  );
}
