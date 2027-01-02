# Components

Live docs for each: `/components/<slug>` on the docs site.

Figma: each docs page shows "Open in Figma" once the component has a frame. The map is `src/data/figma-links.json`. No component has a frame yet.

- StreamingText — `streaming-text`
- GenerativeAnswer — `generative-answer`
- ThinkingState — `thinking-state`
- ConfidenceBar — `confidence-bar`
- StepInspector — `step-inspector`
- ExpressionField — `expression-field`
- PinnedOutput — `pinned-output`
- PlanBeforeRun — `plan-before-run`
- InterruptAnswer — `interrupt-answer`
- HumanOverride — `human-override`
- ToolCallFeed — `tool-call-feed`
- RunNode — `run-node`
- RunGraph — `run-graph`
- StepPicker — `step-picker`
- RunLog — `run-log`
- RunHistory — `run-history`
- RunChat — `run-chat`
- AgentHarness — `agent-harness`
- AgentDecisionCard — `agent-decision-card`
- WaitForPerson — `wait-for-person`
- ConnectionPicker — `connection-picker`
- FallbackBoundary — `fallback-boundary`
- StepError — `step-error`

Shared by AgentDecisionCard and WaitForPerson, not its own page: Consequences — `consequences.tsx`.
