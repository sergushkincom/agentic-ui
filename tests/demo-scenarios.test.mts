import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

describe("demo scenario controls", () => {
  it("streaming text can show streaming, done and stopped without waiting for the timer", () => {
    const source = read("src/app/components/demos/streaming-text.tsx");
    assert.match(source, /<Segmented/);
    for (const status of ["streaming", "done", "stopped"]) {
      assert.match(source, new RegExp(`value: "${status}"`), status);
    }
  });

  it("thinking state reaches the spinner, the check and the warning from the scenario switch", () => {
    const source = read("src/app/components/demos/thinking-state.tsx");
    assert.match(source, /<Segmented/);
    for (const scenario of ["live", "done", "failed"]) {
      assert.match(source, new RegExp(`value: "${scenario}"`), scenario);
    }
    const component = read("src/components/agentic/thinking-state.tsx");
    assert.match(component, /glyph=\{state === "thinking" \? "spinner" : state === "failed" \? "alert" : "check"\}/);
    assert.match(component, /<StatusMorph glyph=\{glyph\}/);
  });

  it("decision card lists field changes, including a risk-coloured close, and asks why on reject", () => {
    const source = read("src/app/components/demos/agent-decision-card.tsx");
    assert.match(source, /value: "pay"/);
    assert.match(source, /value: "close"/);
    assert.match(source, /value: "ask"/);
    assert.match(source, /field: "Amount"/);
    assert.match(source, /field: "Date"/);
    assert.match(source, /field: "Recipient"/);
    const component = read("src/components/agentic/agent-decision-card.tsx");
    assert.match(source, /askReason=/);
    assert.match(source, /Amount is above your 5,000 limit/);
    assert.match(source, /New recipient, never paid before/);
    assert.match(source, /Irreversible: deletes 12 records/);
    assert.match(component, /<Consequences/);
    assert.match(component, /irreversible=\{!d\.reversible\.ok\}/);
    assert.match(component, /<ReasonField/);
    assert.match(component, /Why I'm asking/);
    assert.match(component, /ask-reason-in/);
    assert.match(component, /prefers-reduced-motion/);
    const list = read("src/components/agentic/consequences.tsx");
    assert.match(list, /Show \$\{rest\} more/);
    assert.match(list, /Do this\?/);
    assert.match(list, /var\(--risk/);
  });

  it("wait for person approval reuses the field list, and denial with reason is its own scenario", () => {
    const source = read("src/app/components/demos/wait-for-person.tsx");
    assert.match(source, /value: "approval"/);
    assert.match(source, /value: "denial"/);
    assert.match(source, /Denial with reason/);
    assert.match(source, /field: "Amount"/);
    const component = read("src/components/agentic/wait-for-person.tsx");
    assert.match(component, /<Consequences/);
    assert.match(component, /<ReasonField/);
    assert.match(component, /label="Why send this back\?"/);
  });

  it("tool call feed reaches the spinner, the check and the warning from its scenario switch", () => {
    const source = read("src/app/components/demos/tool-call-feed.tsx");
    assert.match(source, /<Segmented/);
    assert.match(source, /value: "ok"/);
    assert.match(source, /value: "fail"/);
    assert.match(source, /value: "sent-back"/);
    assert.match(source, /revision:/);
    const component = read("src/components/agentic/tool-call-feed.tsx");
    assert.match(component, /status === "running" \? "spinner" : status === "done" \? "check" : status === "failed" \? "alert"/);
    assert.match(component, /<StatusMorph glyph=\{glyph\}/);
  });

  it("interrupt answer can be steered while it streams, and applies the correction at once when motion is reduced", () => {
    const source = read("src/app/components/demos/interrupt-answer.tsx");
    assert.match(source, /<Segmented/);
    for (const scene of ["streaming", "steered", "written"]) {
      assert.match(source, new RegExp(`value: "${scene}"`), scene);
    }
    assert.match(source, /Hold the delivery fee/);
    assert.match(source, /Pay on 20 November/);
    assert.match(source, /prefers-reduced-motion/);
    const component = read("src/components/agentic/interrupt-answer.tsx");
    assert.match(component, /<del className="aui-dropped">/);
    assert.match(component, /Steer this answer/);
    assert.match(component, /You steered:/);
  });

  it("generative answer streams a match table or an approval card, and skips ahead when motion is reduced", () => {
    const source = read("src/app/components/demos/generative-answer.tsx");
    assert.match(source, /<Segmented/);
    assert.match(source, /value: "table"/);
    assert.match(source, /value: "approval"/);
    assert.match(source, /prefers-reduced-motion/);
    assert.match(source, /requestAnimationFrame/);
    assert.match(source, /<GenerativeAnswer/);
    const component = read("src/components/agentic/generative-answer.tsx");
    assert.match(component, /Approve/);
    assert.match(component, /Reject/);
    assert.match(component, /blockState === "skeleton"/);
    assert.match(component, /open-intelligent-ui/);
  });

  it("human override can show both authorships from a scenario switch", () => {
    const source = read("src/app/components/demos/human-override.tsx");
    assert.match(source, /<Segmented/);
    assert.match(source, /value: "agent"/);
    assert.match(source, /value: "human"/);
    assert.match(source, /<HumanOverride/);
  });
});
