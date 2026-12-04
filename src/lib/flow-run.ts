/**
 * Scripted invoice run for /examples/react-flow. The same invoice as the component demos,
 * drawn as a branching graph: two lookups run side by side, a match waits on both,
 * and a person confirms before payment is scheduled.
 */
import type { RunNodeStatus } from "../components/agentic/run-node";
import { AGENT_COST_CENTRE } from "./agent-run";

export type FlowStepId = "read" | "po" | "receipt" | "match" | "confirm" | "pay";

export type FlowStep = {
  id: FlowStepId;
  name: string;
  actor: "agent" | "human";
  /** Grid position on the canvas, in pixels. */
  x: number;
  y: number;
};

export type FlowLink = { from: FlowStepId; to: FlowStepId };

/** One moment of the run: what every step is doing and how many items it has sent on. */
export type FlowFrame = {
  status: Record<FlowStepId, RunNodeStatus>;
  subtitle: Record<FlowStepId, string>;
  items: Record<FlowStepId, number>;
  /** Shown under the match step once it has a number. */
  confidence?: number;
  /** The run stops here until the person answers. */
  waitsForPerson?: boolean;
  /** Read out by the live region when this frame shows. */
  announcement: string;
};

export const FLOW_ASK_BELOW = 0.7;
export const FLOW_CONFIDENCE = 0.62;
export const FLOW_TICK_MS = 1100;

export const FLOW_STEPS: readonly FlowStep[] = [
  { id: "read", name: "Read INV-2041", actor: "agent", x: 0, y: 120 },
  { id: "po", name: "Find PO-7718", actor: "agent", x: 340, y: 0 },
  { id: "receipt", name: "Check goods receipt", actor: "agent", x: 340, y: 240 },
  { id: "match", name: "Match 12 lines", actor: "agent", x: 680, y: 120 },
  { id: "confirm", name: "Confirm cost centre", actor: "human", x: 1020, y: 120 },
  { id: "pay", name: "Schedule payment", actor: "agent", x: 1360, y: 120 },
];

export const FLOW_LINKS: readonly FlowLink[] = [
  { from: "read", to: "po" },
  { from: "read", to: "receipt" },
  { from: "po", to: "match" },
  { from: "receipt", to: "match" },
  { from: "match", to: "confirm" },
  { from: "confirm", to: "pay" },
];

const PENDING: Record<FlowStepId, RunNodeStatus> = {
  read: "pending",
  po: "pending",
  receipt: "pending",
  match: "pending",
  confirm: "pending",
  pay: "pending",
};

const WAITING: Record<FlowStepId, string> = {
  read: "Not started",
  po: "Waits for the invoice",
  receipt: "Waits for the invoice",
  match: "Waits for both lookups",
  confirm: "Waits for the match",
  pay: "Waits for you",
};

const NONE: Record<FlowStepId, number> = { read: 0, po: 0, receipt: 0, match: 0, confirm: 0, pay: 0 };

function frame(
  status: Partial<Record<FlowStepId, RunNodeStatus>>,
  subtitle: Partial<Record<FlowStepId, string>>,
  items: Partial<Record<FlowStepId, number>>,
  rest: Omit<FlowFrame, "status" | "subtitle" | "items">,
): FlowFrame {
  return {
    status: { ...PENDING, ...status },
    subtitle: { ...WAITING, ...subtitle },
    items: { ...NONE, ...items },
    ...rest,
  };
}

const READ_DONE = { read: "ok" } as const;
const READ_SUB = { read: "1 invoice, 12 lines" };
const LOOKUPS_DONE = { ...READ_DONE, po: "ok", receipt: "ok" } as const;
const LOOKUPS_SUB = { ...READ_SUB, po: "Open order, 12 lines", receipt: "12 of 12 lines received" };

/** Frames in order. The run plays to the frame that waits for a person and stops there. */
export const FLOW_FRAMES: readonly FlowFrame[] = [
  frame({}, {}, {}, { announcement: "Ready. Press Run to start." }),
  frame({ read: "running" }, { read: "Reading the PDF" }, {}, { announcement: "Reading invoice INV-2041." }),
  frame(
    { ...READ_DONE, po: "running", receipt: "running" },
    { ...READ_SUB, po: "Searching the ERP", receipt: "Searching the warehouse" },
    { read: 1 },
    { announcement: "Invoice read. Looking up the order and the goods receipt at the same time." },
  ),
  frame(
    { ...READ_DONE, po: "ok", receipt: "running" },
    { ...READ_SUB, po: "Open order, 12 lines", receipt: "Searching the warehouse" },
    { read: 1, po: 1 },
    { announcement: "Order PO-7718 found. The goods receipt is still loading." },
  ),
  frame(
    { ...LOOKUPS_DONE, match: "running" },
    { ...LOOKUPS_SUB, match: "Comparing price and quantity" },
    { read: 1, po: 1, receipt: 12 },
    { announcement: "Both lookups done. Matching 12 lines." },
  ),
  frame(
    { ...LOOKUPS_DONE, match: "ok", confirm: "running" },
    { ...LOOKUPS_SUB, match: "11 of 12 lines match", confirm: `Agent suggests ${AGENT_COST_CENTRE}` },
    { read: 1, po: 1, receipt: 12, match: 12 },
    {
      confidence: FLOW_CONFIDENCE,
      waitsForPerson: true,
      announcement: `Matched with low confidence. The run waits for you to confirm cost centre ${AGENT_COST_CENTRE}.`,
    },
  ),
  frame(
    { ...LOOKUPS_DONE, match: "ok", confirm: "ok", pay: "running" },
    { ...LOOKUPS_SUB, match: "11 of 12 lines match", confirm: `You confirmed ${AGENT_COST_CENTRE}`, pay: "Booking the payment run" },
    { read: 1, po: 1, receipt: 12, match: 12, confirm: 1 },
    { confidence: FLOW_CONFIDENCE, announcement: "Confirmed. Scheduling the payment." },
  ),
  frame(
    { ...LOOKUPS_DONE, match: "ok", confirm: "ok", pay: "ok" },
    {
      ...LOOKUPS_SUB,
      match: "11 of 12 lines match",
      confirm: `You confirmed ${AGENT_COST_CENTRE}`,
      pay: "In Friday's payment run",
    },
    { read: 1, po: 1, receipt: 12, match: 12, confirm: 1, pay: 1 },
    { confidence: FLOW_CONFIDENCE, announcement: "Done. The payment is in Friday's run." },
  ),
];

/** The frame that holds the run for a person. Ticks stop here until they confirm. */
export const FLOW_WAIT_FRAME = FLOW_FRAMES.findIndex((f) => f.waitsForPerson);
