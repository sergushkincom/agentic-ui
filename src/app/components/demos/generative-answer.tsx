"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { GenerativeAnswer, type GenerativeBlock, type GenerativeBlockState, type GenerativeStatus } from "@/components/agentic";
import { buttonClass } from "@/components/agentic/marks";
import { Segmented } from "@/components/site/segmented";

/*
 * One fake scenario runs through every demo: an agent matching a supplier invoice to a purchase
 * order in an ERP. All names and numbers are made up. The stream is simulated. Nothing calls a model.
 */

const TABLE: GenerativeBlock = {
  kind: "table",
  caption: "INV-2041 against PO-7718",
  columns: ["Line", "Invoice", "Order", "Check"],
  rows: [
    ["Hex bolts M8", "200 · €4.20", "200 · €4.20", "Match"],
    ["Washers", "200 · €0.40", "200 · €0.40", "Match"],
    ["Delivery", "€38.00", "Allowed", "Match"],
  ],
};

const APPROVAL: GenerativeBlock = {
  kind: "approval",
  title: "Pay INV-2041 against PO-7718",
  detail: "€12,518.00 to Acme Fasteners on 14 November. Undo until 13 November, 18:00.",
  facts: [
    { label: "Amount", value: "€12,518.00" },
    { label: "Order", value: "PO-7718" },
    { label: "Due", value: "14 Nov" },
  ],
};

const TABLE_LEAD = "INV-2041 from Acme Fasteners matches PO-7718. The lines compare like this.";
const TABLE_TAIL = "All three lines agree. The delivery fee of €38.00 is allowed, so I would pay this on 14 November.";
const APPROVAL_LEAD = "The lines on INV-2041 match PO-7718. Confirm the payment and I will schedule it.";
const APPROVAL_TAIL = "Approve to schedule it, or reject and I will hold the invoice.";

type SceneId = "table" | "approval";

type Script = {
  lead: string;
  tail: string;
  block: GenerativeBlock;
  /** Placeholder steps before the block fills in. */
  steps: number;
};

const SCENES: Record<SceneId, Script> = {
  table: { lead: TABLE_LEAD, tail: TABLE_TAIL, block: TABLE, steps: 4 },
  approval: { lead: APPROVAL_LEAD, tail: APPROVAL_TAIL, block: APPROVAL, steps: 4 },
};

const TICK_MS = 36;
const CHARS_PER_TICK = 2;
const ROW_MS = 180;
const HOLD_MS = 420;

type Frame = {
  lead: string;
  tail: string;
  status: GenerativeStatus;
  blockState: GenerativeBlockState;
  placeholders: number;
};

function charsAt(text: string, elapsed: number): number {
  return Math.min(text.length, Math.floor(elapsed / TICK_MS) * CHARS_PER_TICK);
}

function frameAt(script: Script, elapsed: number): Frame {
  const leadMs = Math.ceil(script.lead.length / CHARS_PER_TICK) * TICK_MS;
  if (elapsed < leadMs) {
    return {
      lead: script.lead.slice(0, charsAt(script.lead, elapsed)),
      tail: "",
      status: "streaming",
      blockState: "hidden",
      placeholders: 0,
    };
  }
  const intoSkeleton = elapsed - leadMs;
  const skeletonMs = script.steps * ROW_MS;
  if (intoSkeleton < skeletonMs) {
    return {
      lead: script.lead,
      tail: "",
      status: "streaming",
      blockState: "skeleton",
      placeholders: Math.min(script.steps, Math.floor(intoSkeleton / ROW_MS) + 1),
    };
  }
  const intoHold = intoSkeleton - skeletonMs;
  if (intoHold < HOLD_MS) {
    return {
      lead: script.lead,
      tail: "",
      status: "streaming",
      blockState: "ready",
      placeholders: script.steps,
    };
  }
  const count = charsAt(script.tail, intoHold - HOLD_MS);
  return {
    lead: script.lead,
    tail: script.tail.slice(0, count),
    status: count >= script.tail.length ? "done" : "streaming",
    blockState: "ready",
    placeholders: script.steps,
  };
}

function finished(script: Script): Frame {
  return {
    lead: script.lead,
    tail: script.tail,
    status: "done",
    blockState: "ready",
    placeholders: script.steps,
  };
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Controls({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

const EMPTY: Frame = { lead: "", tail: "", status: "streaming", blockState: "hidden", placeholders: 0 };

export function GenerativeAnswerDemo() {
  const [scene, setScene] = useState<SceneId>("table");
  const [run, setRun] = useState(0);
  const [frame, setFrame] = useState<Frame>(EMPTY);
  const [decision, setDecision] = useState<"approved" | "rejected" | undefined>();
  const root = useRef<HTMLDivElement>(null);
  const stopped = useRef(false);
  const focusStop = useRef(false);

  useLayoutEffect(() => {
    const script = SCENES[scene];
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    stopped.current = false;
    if (media.matches) {
      setFrame(finished(script));
      return;
    }
    setFrame(frameAt(script, 0));
    let raf = 0;
    const started = performance.now();
    const tick = (now: number) => {
      if (stopped.current) return;
      if (media.matches) {
        setFrame(finished(script));
        return;
      }
      const next = frameAt(script, now - started);
      if (stopped.current) return;
      setFrame(next);
      if (next.status !== "done") raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scene, run]);

  useEffect(() => {
    if (!focusStop.current) return;
    if (prefersReducedMotion()) {
      focusStop.current = false;
      return;
    }
    if (frame.status !== "streaming") return;
    const stop = root.current?.querySelector("button");
    if (!(stop instanceof HTMLButtonElement)) return;
    stop.focus();
    focusStop.current = false;
  }, [run, frame.status]);

  const script = SCENES[scene];

  return (
    <div className="flex flex-col gap-5">
      <Controls>
        <Segmented
          label="Scenario"
          value={scene}
          onChange={(next) => {
            setDecision(undefined);
            setFrame(EMPTY);
            setScene(next);
          }}
          options={[
            { value: "table", label: "Match table" },
            { value: "approval", label: "Approval" },
          ]}
        />
        <button
          type="button"
          className={buttonClass.secondary}
          onClick={() => {
            focusStop.current = true;
            setDecision(undefined);
            setFrame(EMPTY);
            setRun((value) => value + 1);
          }}
        >
          Replay
        </button>
      </Controls>
      <div ref={root}>
        <GenerativeAnswer
          lead={frame.lead}
          tail={frame.tail}
          status={frame.status}
          blockState={frame.blockState}
          block={script.block}
          placeholders={frame.placeholders}
          decision={scene === "approval" ? decision : undefined}
          onApprove={() => setDecision("approved")}
          onReject={() => setDecision("rejected")}
          onStop={() => {
            stopped.current = true;
            setFrame((current) => ({ ...current, status: "stopped" }));
          }}
        />
      </div>
    </div>
  );
}
