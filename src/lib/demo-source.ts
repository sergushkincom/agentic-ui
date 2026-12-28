import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The file that implements each live demo. The docs page reads these bytes at
 * build time, so the Code tab is the module the Preview tab actually runs.
 * Tests check this map against the files and against the demo registry.
 */
export const DEMO_SOURCE_FILES: Record<string, { file: string; exportName: string }> = {
  "streaming-text": { file: "src/app/components/demos/streaming-text.tsx", exportName: "StreamingTextStoppable" },
  "generative-answer": { file: "src/app/components/demos/generative-answer.tsx", exportName: "GenerativeAnswerDemo" },
  "agent-harness": { file: "src/app/components/demos/agent-harness.tsx", exportName: "AgentHarnessDemo" },
  "thinking-state": { file: "src/app/components/demos/thinking-state.tsx", exportName: "ThinkingStateDemo" },
  "run-log": { file: "src/app/components/demos/run-log.tsx", exportName: "RunLogDemo" },
  "run-history": { file: "src/app/components/demos/run-history.tsx", exportName: "RunHistoryDemo" },
  "run-chat": { file: "src/app/components/demos/run-chat.tsx", exportName: "RunChatDemo" },
  "confidence-bar": { file: "src/app/components/demos/confidence-bar.tsx", exportName: "ConfidenceBarDemo" },
  "step-inspector": { file: "src/app/components/demos/step-inspector.tsx", exportName: "StepInspectorDemo" },
  "expression-field": { file: "src/app/components/demos/expression-field.tsx", exportName: "ExpressionFieldDemo" },
  "pinned-output": { file: "src/app/components/demos/pinned-output.tsx", exportName: "PinnedOutputDemo" },
  "interrupt-answer": { file: "src/app/components/demos/interrupt-answer.tsx", exportName: "InterruptAnswerDemo" },
  "human-override": { file: "src/app/components/demos/human-override.tsx", exportName: "HumanOverrideDemo" },
  "tool-call-feed": { file: "src/app/components/demos/tool-call-feed.tsx", exportName: "ToolCallFeedDemo" },
  "run-node": { file: "src/app/components/demos/run-node.tsx", exportName: "RunNodeDemo" },
  "run-graph": { file: "src/app/components/demos/run-graph.tsx", exportName: "RunGraphDemo" },
  "step-picker": { file: "src/app/components/demos/step-picker.tsx", exportName: "StepPickerDemo" },
  "agent-decision-card": { file: "src/app/components/demos/agent-decision-card.tsx", exportName: "AgentDecisionCardDemo" },
  "plan-before-run": { file: "src/app/components/demos/plan-before-run.tsx", exportName: "PlanBeforeRunDemo" },
  "wait-for-person": { file: "src/app/components/demos/wait-for-person.tsx", exportName: "WaitForPersonDemo" },
  "connection-picker": { file: "src/app/components/demos/connection-picker.tsx", exportName: "ConnectionPickerDemo" },
  "fallback-boundary": { file: "src/app/components/demos/fallback-boundary.tsx", exportName: "FallbackBoundaryDemo" },
  "step-error": { file: "src/app/components/demos/step-error.tsx", exportName: "StepErrorDemo" },
};

/** File name shown above the code, relative to `src/app/components`. */
export function demoFilename(file: string): string {
  const prefix = "src/app/components/";
  return file.startsWith(prefix) ? file.slice(prefix.length) : file.slice(file.lastIndexOf("/") + 1);
}

export function demoSource(slug: string): { filename: string; code: string } {
  const entry = DEMO_SOURCE_FILES[slug];
  if (!entry) throw new Error(`No demo source for ${slug}`);
  return {
    filename: demoFilename(entry.file),
    code: readFileSync(join(/* turbopackIgnore: true */ process.cwd(), entry.file), "utf8"),
  };
}
