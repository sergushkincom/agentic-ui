"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PlanBeforeRun, type PlanBeforeRunStatus, type PlanBeforeRunStep } from "@/components/agentic";
import { buttonClass } from "@/components/agentic/marks";
import { Segmented } from "@/components/site/segmented";

function Controls({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

const TASK = "Match INV-2041 to PO-7718, then stop before anyone is paid.";

const INITIAL: PlanBeforeRunStep[] = [
  { id: "read", title: "Read invoice INV-2041", detail: "Acme Fasteners · €12,518.00", actor: "agent", source: "agent" },
  { id: "find", title: "Find purchase order PO-7718", detail: "Open orders from this supplier", actor: "agent", source: "agent" },
  { id: "compare", title: "Compare the line items", detail: "Three lines, including the €38.00 delivery", actor: "agent", source: "agent" },
  { id: "confirm", title: "Confirm the cost centre", detail: "4100 · Production", actor: "human", source: "agent" },
  { id: "draft", title: "Draft the payment", detail: "€12,518.00 to Acme Fasteners", actor: "agent", source: "agent" },
];

type Scene = "planning" | "running" | "done";

function withStatus(steps: PlanBeforeRunStep[], scene: Scene, active: number): PlanBeforeRunStep[] {
  return steps.map((step, index) => {
    if (scene === "planning") return { ...step, status: "pending" };
    if (scene === "done") return { ...step, status: "done" };
    if (index < active) return { ...step, status: "done" };
    if (index === active) return { ...step, status: "running" };
    return { ...step, status: "pending" };
  });
}

export function PlanBeforeRunDemo() {
  const [scene, setScene] = useState<Scene>("planning");
  const [steps, setSteps] = useState<PlanBeforeRunStep[]>(INITIAL);
  const [active, setActive] = useState(0);
  const [edited, setEdited] = useState(false);

  const startRun = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setActive(0);
    setScene(reduced ? "done" : "running");
  };

  useEffect(() => {
    if (scene !== "running") return;
    const id = window.setInterval(() => {
      setActive((current) => {
        if (current + 1 >= steps.length) {
          window.clearInterval(id);
          setScene("done");
          return current;
        }
        return current + 1;
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [scene, steps.length]);

  const reset = () => {
    setSteps(INITIAL);
    setActive(0);
    setScene("planning");
    setEdited(false);
  };

  const status: PlanBeforeRunStatus = scene;
  const shown = withStatus(steps, scene, active);

  return (
    <div className="flex flex-col gap-5">
      <Controls>
        <Segmented
          label="Scenario"
          value={scene}
          onChange={(next) => {
            if (next === "running") {
              startRun();
              return;
            }
            setScene(next);
            setActive(0);
            if (next === "planning") setSteps((current) => current.map((step) => ({ ...step, status: "pending" })));
          }}
          options={[
            { value: "planning", label: "Planning" },
            { value: "running", label: "Running" },
            { value: "done", label: "Done" },
          ]}
        />
        {(scene !== "planning" || edited) && (
          <button type="button" className={buttonClass.secondary} onClick={reset}>
            Reset
          </button>
        )}
      </Controls>
      <p className="text-xs text-[var(--fg-muted)]">
        The agent wrote the plan. Reorder a step, drop one, or edit the line, then press Run plan. After that the steps light up one by one.
      </p>
      <PlanBeforeRun
        task={TASK}
        steps={shown}
        status={status}
        onReorder={(from, to) => {
          setEdited(true);
          setSteps((current) => {
            const next = [...current];
            const [moved] = next.splice(from, 1);
            next.splice(to, 0, moved);
            return next;
          });
        }}
        onRemove={(id) => {
          setEdited(true);
          setSteps((current) => current.filter((step) => step.id !== id));
        }}
        onEdit={(id, title) => {
          setEdited(true);
          setSteps((current) => current.map((step) => (step.id === id ? { ...step, title, source: "human" } : step)));
        }}
        onRun={startRun}
      />
    </div>
  );
}
