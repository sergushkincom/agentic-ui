# Components

Live docs for each: `/components/<slug>` on the docs site.

Figma: each docs page links to the component's frame once it exists. The map is `src/lib/figma-frames.ts`. No component has a frame yet.

- StreamingText — `streaming-text`
- GenerativeAnswer — `generative-answer`
- ThinkingState — `thinking-state`
- ConfidenceBar — `confidence-bar`
- StepInspector — `step-inspector`
- ExpressionField — `expression-field`
- PinnedOutput — `pinned-output`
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
