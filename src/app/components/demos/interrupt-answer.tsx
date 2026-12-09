"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { InterruptAnswer, type InterruptPhase, type InterruptSpan } from "@/components/agentic";
import { buttonClass } from "@/components/agentic/marks";
import { Segmented } from "@/components/site/segmented";

/*
 * One fake scenario runs through every demo: an agent matching a supplier invoice to a purchase
 * order in an ERP. All names and numbers are made up. The stream is simulated. Nothing calls a model.
 */

const KEPT =
  "INV-2041 from Acme Fasteners matches purchase order PO-7718. The three lines agree on quantity and price. ";
const DROPPED = "I would pay the invoice in full on 14 November, including the delivery fee of €38.00.";
const ORIGINAL = KEPT + DROPPED;

const SUGGESTIONS = [
  { id: "fee", label: "Hold the delivery fee" },
  { id: "date", label: "Pay on 20 November" },
] as const;

const CONTINUATIONS: Record<string, string> = {
  fee: "I'll pay the three matching lines on 14 November and leave the €38.00 delivery fee unpaid.",
  date: "I'll schedule the three matching lines for 20 November instead of the 14th.",
};

type Scene = "streaming" | "steered" | "written";

type Model = {
  phase: InterruptPhase;
  kept: string;
  dropped: string;
  steer: string | null;
  next: string;
  shownNext: number;
};

const EMPTY: Model = { phase: "streaming", kept: "", dropped: "", steer: null, next: "", shownNext: 0 };

function continuationFor(correction: string, id?: string): string {
  if (id && CONTINUATIONS[id]) return CONTINUATIONS[id];
  if (/delivery|fee/i.test(correction)) return CONTINUATIONS.fee;
  if (/\b20\b/.test(correction)) return CONTINUATIONS.date;
  const note = correction.trim().replace(/\.$/, "");
  return `I'll follow that from here: ${note}. The three matching lines stay, and I won't go past it.`;
}

/** Drop an unfinished word, so the strike ends on a space or a period. */
function finishedWords(text: string): string {
  if (!text || /[\s.]$/.test(text)) return text;
  const last = text.lastIndexOf(" ");
  return last === -1 ? "" : text.slice(0, last + 1);
}

function steerFrom(written: string, correction: string, id: string | undefined, reduced: boolean): Model {
  const cut = Math.min(written.length, KEPT.length);
  const dropped = finishedWords(written.slice(cut));
  const next = continuationFor(correction, id);
  return {
    phase: reduced ? "done" : "holding",
    kept: written.slice(0, cut),
    dropped: dropped.trim() ? dropped : "",
    steer: correction,
    next,
    shownNext: reduced ? next.length : 0,
  };
}

function settled(steer: string, id: string): Model {
  const next = continuationFor(steer, id);
  return { phase: "done", kept: KEPT, dropped: DROPPED, steer, next, shownNext: next.length };
}

const WRITTEN: Model = { phase: "done", kept: ORIGINAL, dropped: "", steer: null, next: "", shownNext: 0 };

function toSpans(model: Model): InterruptSpan[] {
  const spans: InterruptSpan[] = [];
  if (model.kept) spans.push({ kind: "kept", text: model.kept });
  if (model.dropped) spans.push({ kind: "dropped", text: model.dropped });
  if (model.steer) spans.push({ kind: "steer", text: model.steer });
  if (model.steer && model.phase !== "holding") spans.push({ kind: "next", text: model.next.slice(0, model.shownNext) });
  return spans;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Controls({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

export function InterruptAnswerDemo() {
  const [scene, setScene] = useState<Scene>("streaming");
  const [run, setRun] = useState(0);
  const [model, setModel] = useState<Model>(EMPTY);
  const [draft, setDraft] = useState("");
  const [focusReceipt, setFocusReceipt] = useState(false);
  const writtenRef = useRef("");
  const steeredRef = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const focusSuggestion = useRef(false);

  useEffect(() => {
    if (scene === "steered") {
      writtenRef.current = ORIGINAL;
      steeredRef.current = true;
      return;
    }
    if (scene === "written") {
      writtenRef.current = ORIGINAL;
      steeredRef.current = false;
      return;
    }

    const reduced = prefersReducedMotion();
    steeredRef.current = false;
    if (reduced) {
      const pausedAt = Math.min(ORIGINAL.length - 1, KEPT.length + 48);
      writtenRef.current = ORIGINAL.slice(0, pausedAt);
      setModel({ phase: "streaming", kept: writtenRef.current, dropped: "", steer: null, next: "", shownNext: 0 });
      return;
    }

    writtenRef.current = "";
    setModel(EMPTY);
    const timer = window.setInterval(() => {
      setModel((current) => {
        if (current.phase !== "streaming" || current.steer || steeredRef.current) return current;
        const nextLen = Math.min(ORIGINAL.length, current.kept.length + 1);
        const text = ORIGINAL.slice(0, nextLen);
        writtenRef.current = text;
        if (nextLen >= ORIGINAL.length) {
          window.clearInterval(timer);
          return { phase: "done", kept: ORIGINAL, dropped: "", steer: null, next: "", shownNext: 0 };
        }
        return { ...current, kept: text };
      });
    }, 32);
    return () => window.clearInterval(timer);
  }, [scene, run]);

  useEffect(() => {
    if (model.phase !== "holding") return;
    const timer = window.setTimeout(() => {
      setModel((current) => (current.phase === "holding" ? { ...current, phase: "continuing" } : current));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [model.phase, run]);

  useEffect(() => {
    if (model.phase !== "continuing") return;
    const timer = window.setInterval(() => {
      setModel((current) => {
        if (current.phase !== "continuing") return current;
        const shown = Math.min(current.next.length, current.shownNext + 1);
        if (shown >= current.next.length) {
          window.clearInterval(timer);
          return { ...current, shownNext: shown, phase: "done" };
        }
        return { ...current, shownNext: shown };
      });
    }, 18);
    return () => window.clearInterval(timer);
  }, [model.phase, run]);

  useEffect(() => {
    if (!focusSuggestion.current || scene !== "streaming" || model.phase !== "streaming") return;
    const button = root.current?.querySelector("[data-suggestion]");
    if (!(button instanceof HTMLButtonElement)) return;
    button.focus();
    focusSuggestion.current = false;
  }, [run, scene, model.phase]);

  const show = (next: Scene) => {
    focusSuggestion.current = false;
    setFocusReceipt(false);
    setDraft("");
    setScene(next);
    setRun((value) => value + 1);
    if (next === "steered") setModel(settled(SUGGESTIONS[0].label, SUGGESTIONS[0].id));
    else if (next === "written") setModel(WRITTEN);
    else setModel(EMPTY);
  };

  const send = (text: string, id?: string) => {
    const clean = text.trim();
    if (!clean || steeredRef.current || model.phase !== "streaming") return;
    steeredRef.current = true;
    setModel(steerFrom(writtenRef.current || model.kept, clean, id, prefersReducedMotion()));
    setDraft("");
    setFocusReceipt(true);
  };

  return (
    <div className="flex flex-col gap-5">
      <Controls>
        <Segmented
          label="Scenario"
          value={scene}
          onChange={show}
          options={[
            { value: "streaming", label: "Streaming" },
            { value: "steered", label: "Steered" },
            { value: "written", label: "As written" },
          ]}
        />
        <button
          type="button"
          className={buttonClass.secondary}
          onClick={() => {
            show("streaming");
            focusSuggestion.current = true;
          }}
        >
          Replay
        </button>
      </Controls>
      <p className="text-[13px] leading-relaxed text-[var(--fg-muted)]">
        Steer it while it writes. The stream holds, your note sits in the sentence, and the words it drops stay struck.
      </p>
      <div ref={root}>
        <InterruptAnswer
          spans={toSpans(model)}
          phase={model.phase}
          draft={draft}
          onDraftChange={setDraft}
          onSteer={() => send(draft)}
          suggestions={[...SUGGESTIONS]}
          onSuggest={(id) => {
            const suggestion = SUGGESTIONS.find((item) => item.id === id);
            if (suggestion) send(suggestion.label, suggestion.id);
          }}
          focusReceipt={focusReceipt}
        />
      </div>
    </div>
  );
}
