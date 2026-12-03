"use client";

import { useState, type ReactNode } from "react";
import { AgentDecisionCard, type AgentDecision, type Consequence } from "@/components/agentic";
import { buttonClass } from "@/components/agentic/marks";
import { Segmented } from "@/components/site/segmented";

function Controls({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

const PAY_CHANGES: Consequence[] = [
  { field: "Amount", before: "€12,480.00", after: "€12,518.00" },
  { field: "Date", before: "Not scheduled", after: "14 Nov" },
  { field: "Recipient", before: "No payee", after: "Acme Fasteners" },
  { field: "Delivery", before: "Not on the order", after: "€38.00" },
  { field: "Cost centre", before: "4200 · Assembly", after: "4100 · Production" },
];

const CLOSE_CHANGES: Consequence[] = [
  { field: "Order", before: "Open", after: "Closed" },
  { field: "Further invoices", before: "Can be booked", after: "Blocked" },
  { field: "Reserved budget", before: "Held", after: "Released" },
  { field: "Returns", before: "Still possible", after: "Closed off" },
  { field: "Matching", before: "INV-2041 can be added", after: "No new invoices" },
];

const ASKS: Record<"pay" | "close" | "ask", { askReason: string; askReasonDetails: string | readonly string[] }> = {
  pay: {
    askReason: "Amount is above your 5,000 limit",
    askReasonDetails: "Payments above €5,000 wait for you. Your limit is €5,000, and INV-2041 is €12,518.00.",
  },
  close: {
    askReason: "Irreversible: deletes 12 records",
    askReasonDetails: ["Closing PO-7718 deletes 12 open match rows.", "A closed order cannot be reopened."],
  },
  ask: {
    askReason: "New recipient, never paid before",
    askReasonDetails: "Pell Rivets has no earlier payment on this account. A first payment waits for you.",
  },
};

const DECISIONS: Record<"pay" | "close" | "ask", AgentDecision> = {
  pay: {
    title: "Pay INV-2041 against PO-7718",
    effect: "Schedules €12,518.00 to Acme Fasteners on 14 Nov.",
    confidence: 0.91,
    reasons: ["All three lines match the order on quantity and price", "Goods receipt GR-5530 was posted on 6 Nov", "The €38.00 delivery fee is allowed by the order terms"],
    evidence: [
      { label: "Invoice", value: "€12,518.00" },
      { label: "Order", value: "€12,480.00" },
      { label: "Difference", value: "€38.00 delivery" },
      { label: "Due", value: "14 Nov 2026" },
    ],
    alternatives: [
      { label: "Hold for review", whyNot: "the only difference is covered by the order terms" },
      { label: "Pay now", whyNot: "no early-payment discount on this supplier" },
    ],
    reversible: { ok: true, until: "13 Nov, 18:00" },
  },
  close: {
    title: "Close PO-7718",
    effect: "Marks the order complete and deletes 12 open match rows. No more invoices can be booked against it.",
    confidence: 0.74,
    askBelow: 0.7,
    reasons: ["All ordered lines are received and invoiced", "No open returns for this order"],
    evidence: [
      { label: "Received", value: "3 of 3 lines" },
      { label: "Invoiced", value: "3 of 3 lines" },
    ],
    alternatives: [{ label: "Leave it open", whyNot: "nothing more is expected on it, and an open order keeps budget reserved" }],
    reversible: { ok: false },
  },
  ask: {
    title: "Pay INV-2190 to Pell Rivets",
    effect: "Schedules €860.00 to Pell Rivets on 18 Nov. This account has never paid them.",
    confidence: 0.88,
    reasons: ["The invoice matches PO-7802 on quantity and price", "No earlier payment to this supplier on the account"],
    evidence: [
      { label: "Invoice", value: "€860.00" },
      { label: "Earlier payments", value: "None" },
      { label: "Supplier since", value: "2 Dec 2026" },
    ],
    alternatives: [{ label: "Pay Acme Fasteners instead", whyNot: "the invoice is not from them" }],
    reversible: { ok: true, until: "17 Nov, 18:00" },
  },
};

const CHANGES: Record<"pay" | "close" | "ask", Consequence[] | undefined> = {
  pay: PAY_CHANGES,
  close: CLOSE_CHANGES,
  ask: undefined,
};

export function AgentDecisionCardDemo() {
  const [scenario, setScenario] = useState<"pay" | "close" | "ask">("pay");
  const [status, setStatus] = useState<"proposed" | "approved" | "rejected">("proposed");
  const [reason, setReason] = useState<string | undefined>();
  const planChange = scenario === "close" ? "The agent changed the plan: PO-7718 stays open." : undefined;

  return (
    <div className="flex flex-col gap-5">
      <Controls>
        <Segmented
          label="Scenario"
          value={scenario}
          onChange={(s) => {
            setScenario(s);
            setStatus("proposed");
            setReason(undefined);
          }}
          options={[
            { value: "pay", label: "Over 5,000" },
            { value: "close", label: "Deletes 12" },
            { value: "ask", label: "New recipient" },
          ]}
        />
        {status !== "proposed" && (
          <button
            type="button"
            className={buttonClass.secondary}
            onClick={() => {
              setStatus("proposed");
              setReason(undefined);
            }}
          >
            Reset
          </button>
        )}
      </Controls>
      <AgentDecisionCard
        key={scenario}
        decision={DECISIONS[scenario]}
        askReason={ASKS[scenario].askReason}
        askReasonDetails={ASKS[scenario].askReasonDetails}
        consequences={CHANGES[scenario]}
        status={status}
        reason={reason}
        planChange={planChange}
        onApprove={() => setStatus("approved")}
        onReject={(next) => {
          setReason(next);
          setStatus("rejected");
        }}
      />
    </div>
  );
}
