# Project

Docs site for the agentic-ui components. The pages come first. Colour and motion only where they say the same thing the components already say: what the agent did, how sure it is, and where a person steps in.

## Done

- Home: a live card with confidence and an override, in the first screen from phone width up. Below the large breakpoint it stacks under the title and the actions. From the large breakpoint it sits beside the title. The bar settles short of the line where the agent asks you. Light and dark use the same tokens. Motion stays still when the person asked for less of it. (#15)
- The second action on the home hero is "See an agent run". It opens the agent-run example. (#15)
- The line above the home title is the colour legend: `agent` and `you`, the same marks as the components. (#10)
- The header carries the handoff mark: a violet star for the agent and a blue dot for the person. The tab icon follows light and dark. At 16 px it is the star alone. (#6)
- Each component page header shows the MIT license, React as available, and SwiftUI and React Native as soon. The shadcn install command sits in that header.
- The home page installs with `npx shadcn add` and opens on a Start here row: PlanBeforeRun, RunGraph, WaitForPerson, AgentDecisionCard, ThinkingState, ToolCallFeed.
- `/r/registry.json` lists every component from `src/lib/registry.ts`.
- Each component page opens its live preview large, at `/preview/<slug>` or with `?view=full`, for a clean recording. Escape and Close leave it.
- The preview frame can be desktop width or 375px wide, and light or dark, without changing the theme of the rest of the site. The column eases between the two widths. It stays still when the person asked for less motion.
- A decision lists what changes, field by field, before the buttons. Three rows stay visible. Rejecting, or sending a paused run back, asks for a reason. The card keeps what the person said and how the plan changed, and the tool feed shows that turn.
- GenerativeAnswer streams a reply, then a match table or an approval card assembles from grey placeholders and fills in. Approve and Reject sit on the card. The stream is fake. People who asked for less motion see the finished answer. The idea comes from open-intelligent-ui (MIT).
- InterruptAnswer lets a person steer a streaming answer. The stream holds, their correction sits in the sentence as a chip, the words that no longer stand stay struck, and the ending is rewritten. People who asked for less motion get that change at once. The idea comes from pop-agent (MIT). No code is copied.
- AgentDecisionCard says why it needs a person, in one line: a limit, a new recipient, or an action that deletes records. Details opens the rule. The line eases in, and stays still when the person asked for less motion.
- `/examples/react-flow` puts RunNode and ConfidenceBar into React Flow as custom nodes. Two lookups run side by side, the match waits for both, each edge says how many items moved, and the run stops until a person confirms the cost centre. React Flow is a dependency of the docs site only, not of the components.
- PlanBeforeRun shows the plan before the agent starts. A person can reorder a step, drop one, or rewrite the line, then press Run plan. After that the steps light up one by one. The idea comes from Magentic-UI (MIT). No code is copied.

## Next

- SwiftUI, later. The badge says soon. There is no second site.
- React Native, later. Same badge, same constraint.

## Constraints

- One docs site. New platforms land here when they exist. They are not a separate catalog.
- React 19 and Tailwind CSS 4. The components are source you copy, through the shadcn registry, not an npm package.
- Third-party canvases, such as React Flow, appear only in examples. A component never imports them.
- The scenario on every page is fake: an agent matching a supplier invoice to a purchase order. No backend, no model calls.
- Badges stay small and monochrome. A platform that is not ready is muted text, and it is not a link.
