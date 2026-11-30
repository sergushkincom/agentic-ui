"use client";

import { useState, type ReactNode } from "react";
import { WaitForPerson, type Consequence, type WaitMode } from "@/components/agentic";
import { buttonClass } from "@/components/agentic/marks";
import { Segmented } from "@/components/site/segmented";

function Controls({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

type Scenario = "reply" | "approval" | "denial";

const PAY_CHANGES: Consequence[] = [
  { field: "Amount", before: "€12,480.00", after: "€12,518.00" },
  { field: "Date", before: "Not scheduled", after: "14 Nov" },
  { field: "Recipient", before: "No payee", after: "Acme Fasteners" },
  { field: "Delivery", before: "Not on the order", after: "€38.00" },
  { field: "Cost centre", before: "4200 · Assembly", after: "4100 · Production" },
];

const ASKS: Record<Scenario, { mode: WaitMode; prompt: string; task: string; consequences?: Consequence[]; planChange?: string }> = {
  reply: {
    mode: "reply",
    prompt: "Which cost centre takes the €38.00 delivery on INV-2041?",
    task: "The agent stopped while matching this invoice to PO-7718.",
  },
  approval: {
    mode: "approval",
    prompt: "Schedule €12,518.00 to Acme Fasteners on 14 Nov?",
    task: "The agent matched INV-2041 to PO-7718 and will not pay until you approve.",
    consequences: PAY_CHANGES,
    planChange: "The agent changed the plan.",
  },
  denial: {
    mode: "approval",
    prompt: "Schedule €12,518.00 to Acme Fasteners on 14 Nov?",
    task: "The agent matched INV-2041 to PO-7718. Send it back if the €38 delivery should not be paid yet.",
    consequences: PAY_CHANGES,
    planChange: "The agent changed the plan.",
  },
};

export function WaitForPersonDemo() {
  const [scenario, setScenario] = useState<Scenario>("reply");
  const [status, setStatus] = useState<"waiting" | "resumed">("waiting");
  const [answer, setAnswer] = useState<string | undefined>();
  const ask = ASKS[scenario];

  return (
    <div className="flex flex-col gap-5">
      <Controls>
        <Segmented
          label="Scenario"
          value={scenario}
          onChange={(next) => {
            setScenario(next);
            setStatus("waiting");
            setAnswer(undefined);
          }}
          options={[
            { value: "reply", label: "Reply" },
            { value: "approval", label: "Approval" },
            { value: "denial", label: "Denial with reason" },
          ]}
        />
        {status === "resumed" && (
          <button
            type="button"
            className={buttonClass.secondary}
            onClick={() => {
              setStatus("waiting");
              setAnswer(undefined);
            }}
          >
            Reset
          </button>
        )}
      </Controls>
      <WaitForPerson
        key={scenario}
        task={ask.task}
        prompt={ask.prompt}
        mode={ask.mode}
        status={status}
        answer={answer}
        consequences={ask.consequences}
        planChange={ask.planChange}
        onRespond={(next) => {
          setAnswer(next);
          setStatus("resumed");
        }}
      />
    </div>
  );
}
