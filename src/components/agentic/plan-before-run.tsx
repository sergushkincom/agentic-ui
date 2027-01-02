"use client";

import { useId, useRef, useState, type RefObject } from "react";
import { AgentMark, HumanMark, buttonClass } from "./marks";
import { StatusMorph, type StatusGlyph } from "./status-morph";

export type PlanBeforeRunStatus = "planning" | "running" | "done";

export type PlanBeforeRunStepStatus = "pending" | "running" | "done";

export type PlanBeforeRunStep = {
  id: string;
  title: string;
  detail: string;
  actor?: "agent" | "human";
  /** Who last wrote the title. A person who edited the step is marked You. */
  source?: "agent" | "human";
  status?: PlanBeforeRunStepStatus;
};

export type PlanBeforeRunProps = {
  /** What the agent is about to do, in one line. */
  task: string;
  steps: PlanBeforeRunStep[];
  /** Planning lets a person change the list. Running and Done lock it and light the steps. */
  status: PlanBeforeRunStatus;
  onReorder: (from: number, to: number) => void;
  onRemove: (id: string) => void;
  onEdit: (id: string, title: string) => void;
  onRun: () => void;
};

/**
 * The plan, before the agent starts. A person can reorder a step, drop one, or rewrite
 * the line, then press Run plan. After that the list locks and each step lights up as it runs.
 */
export function PlanBeforeRun({ task, steps, status, onReorder, onRemove, onEdit, onRun }: PlanBeforeRunProps) {
  const planning = status === "planning";
  const [editingId, setEditingId] = useState<string | null>(null);
  if (!planning && editingId !== null) setEditingId(null);
  const canRun = planning && editingId === null && steps.length > 0 && steps.every((step) => step.title.trim().length > 0);
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-[var(--radius-lg)] border bg-[var(--surface)] p-3"
      style={{ borderColor: planning ? "var(--human)" : "var(--border)" }}
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            {planning ? <HumanMark label="Your turn" size="md" /> : <AgentMark label="Agent" size="md" />}
            <h2 id={headingId} className="text-[15px] leading-snug font-medium">
              {planning ? "Plan before run" : status === "running" ? "Running the plan" : "Plan finished"}
            </h2>
          </div>
          <p className="text-[13px] text-[var(--fg-muted)]">{task}</p>
        </div>
        <PlanStatus status={status} />
      </header>

      {steps.length === 0 ? (
        <p role="status" className="px-1 py-3 text-[13px] text-[var(--fg-muted)]">
          The plan is empty. Put a step back before you run it.
        </p>
      ) : (
        <ol className="flex flex-col gap-1.5">
          {steps.map((step, index) => (
            <PlanStep
              key={step.id}
              step={step}
              index={index}
              last={index === steps.length - 1}
              planning={planning}
              editing={editingId === step.id}
              onEditing={(open) => setEditingId(open ? step.id : null)}
              onMoveUp={index > 0 ? () => onReorder(index, index - 1) : undefined}
              onMoveDown={index < steps.length - 1 ? () => onReorder(index, index + 1) : undefined}
              onRemove={() => onRemove(step.id)}
              onEdit={(title) => onEdit(step.id, title)}
            />
          ))}
        </ol>
      )}

      {planning ? (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={onRun} disabled={!canRun} className={buttonClass.primary}>
            Run plan
          </button>
          <p className="text-xs text-[var(--fg-muted)]">
            {editingId ? "Save or cancel the edit before you run the plan." : "Nothing runs until you press this."}
          </p>
        </div>
      ) : (
        <p className="text-xs text-[var(--fg-muted)]" aria-live="polite">
          {status === "running" ? "The steps light up in the order you left them." : "Every step in the plan has run."}
        </p>
      )}
    </section>
  );
}

function PlanStatus({ status }: { status: PlanBeforeRunStatus }) {
  if (status === "running") {
    return (
      <span
        role="status"
        className="inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--agent-soft)] pr-2.5 pl-1.5 text-[13px] font-medium text-[var(--agent)]"
      >
        <StatusMorph glyph="spinner" className="size-3.5" />
        Running
      </span>
    );
  }
  if (status === "done") {
    return (
      <span role="status" className="inline-flex h-7 items-center gap-1.5 text-[13px] font-medium text-[var(--ok)]">
        <StatusMorph glyph="check" className="size-3.5" />
        Done
      </span>
    );
  }
  return (
    <span role="status" className="text-[13px] font-medium text-[var(--human)]">
      Edit the plan
    </span>
  );
}

function PlanStep({
  step,
  index,
  last,
  planning,
  editing,
  onEditing,
  onMoveUp,
  onMoveDown,
  onRemove,
  onEdit,
}: {
  step: PlanBeforeRunStep;
  index: number;
  last: boolean;
  planning: boolean;
  editing: boolean;
  onEditing: (open: boolean) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemove: () => void;
  onEdit: (title: string) => void;
}) {
  const [draft, setDraft] = useState(step.title);
  const inputId = useId();
  const editButton = useRef<HTMLButtonElement>(null);
  const human = step.actor === "human";
  const changed = step.source === "human";
  const stepStatus = step.status ?? "pending";

  const start = () => {
    setDraft(step.title);
    onEditing(true);
  };
  const cancel = () => {
    onEditing(false);
    requestAnimationFrame(() => editButton.current?.focus());
  };
  const save = () => {
    const next = draft.trim();
    if (!next) return;
    onEditing(false);
    if (next !== step.title) onEdit(next);
    requestAnimationFrame(() => editButton.current?.focus());
  };

  return (
    <li
      className="relative flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2"
    >
      <span
        aria-hidden="true"
        className={`absolute top-2 bottom-2 left-0 w-[3px] rounded-[var(--radius-sm)] ${
          human || changed ? "bg-[var(--human)]" : "bg-[var(--agent)]"
        } ${!planning && stepStatus === "pending" ? "opacity-35" : ""} ${stepStatus === "running" ? "aui-pulse" : ""}`}
      />
      <div className="flex items-start gap-2 pl-1.5">
        <span className="mt-0.5 w-4 shrink-0 text-center text-[12px] tabular-nums text-[var(--fg-muted)]">{index + 1}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {human ? <HumanMark label="You" /> : <AgentMark label="Agent" />}
            {changed && <HumanMark label="Changed by you" />}
            {!planning && <StepGlyph status={stepStatus} />}
          </div>
          {editing ? (
            <form
              className="mt-1.5 flex flex-wrap items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                save();
              }}
              onKeyDown={(event) => {
                if (event.key !== "Escape" || event.repeat) return;
                event.preventDefault();
                cancel();
              }}
            >
              <label htmlFor={inputId} className="sr-only">
                Step {index + 1}
              </label>
              <input
                id={inputId}
                autoFocus
                onFocus={(event) => event.currentTarget.select()}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="h-8 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] px-2.5 text-[14px] outline-none focus:border-[var(--human)]"
              />
              <button type="submit" disabled={!draft.trim()} className={buttonClass.primary}>
                Save
              </button>
              <button type="button" onClick={cancel} className={buttonClass.ghost}>
                Cancel
              </button>
            </form>
          ) : (
            <>
              <p
                className={`mt-1 text-[14px] leading-5 font-medium ${
                  !planning && stepStatus === "pending" ? "text-[var(--fg-muted)]" : ""
                }`}
              >
                {step.title}
              </p>
              <p className="text-[12px] leading-4 text-[var(--fg-muted)]">{step.detail}</p>
            </>
          )}
        </div>
      </div>
      {planning && !editing && (
        <StepActions
          title={step.title}
          last={last}
          onMoveUp={onMoveUp}
          onMoveDown={onMoveDown}
          onEdit={start}
          onRemove={onRemove}
          editButton={editButton}
        />
      )}
    </li>
  );
}

function StepGlyph({ status }: { status: PlanBeforeRunStepStatus }) {
  const glyph: StatusGlyph | null = status === "running" ? "spinner" : status === "done" ? "check" : null;
  const label = status === "running" ? "Running" : status === "done" ? "Done" : "Pending";
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--fg-muted)]">
      {glyph ? <StatusMorph glyph={glyph} className="size-3.5" /> : null}
      {label}
    </span>
  );
}

function StepActions({
  title,
  last,
  onMoveUp,
  onMoveDown,
  onEdit,
  onRemove,
  editButton,
}: {
  title: string;
  last: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onEdit: () => void;
  onRemove: () => void;
  editButton: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 pl-7">
      <button
        type="button"
        onClick={onMoveUp}
        disabled={!onMoveUp}
        aria-label={`Move up ${title}`}
        className={buttonClass.ghost}
      >
        Move up
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        disabled={!onMoveDown || last}
        aria-label={`Move down ${title}`}
        className={buttonClass.ghost}
      >
        Move down
      </button>
      <button ref={editButton} type="button" onClick={onEdit} aria-label={`Edit ${title}`} className={buttonClass.secondary}>
        Edit
      </button>
      <button type="button" onClick={onRemove} aria-label={`Remove ${title}`} className={buttonClass.ghost}>
        Remove
      </button>
    </div>
  );
}
