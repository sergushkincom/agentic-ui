/**
 * Every component's docs page renders from this list: the home grid, the sidebar and the page.
 * Order here is reading order on the site: from the smallest signal to the whole decision.
 */

export type PropRow = { name: string; type: string; note: string };

/** Index groups on /components, in reading order. */
export type MomentId = "while-it-works" | "how-sure" | "where-you-step-in" | "when-it-fails";

export const MOMENTS: { id: MomentId; label: string }[] = [
  { id: "while-it-works", label: "While it works" },
  { id: "how-sure", label: "How sure it is" },
  { id: "where-you-step-in", label: "Where you step in" },
  { id: "when-it-fails", label: "When it fails" },
];

export type ComponentDoc = {
  slug: string;
  name: string;
  /** Which agent moment this component belongs to on /components. */
  moment: MomentId;
  file: string;
  /** One line, what it is. */
  summary: string;
  /** The design question it answers. */
  question: string;
  /** The choices that answer it. */
  decisions: string[];
  usage: string;
  props: PropRow[];
  a11y: string[];
  notBuilt: string[];
};

export const COMPONENTS: ComponentDoc[] = [
  {
    slug: "streaming-text",
    name: "StreamingText",
    moment: "while-it-works",
    file: "streaming-text.tsx",
    summary: "Agent text that arrives token by token, with a way to stop it.",
    question: "How do you show an answer that is still being written, without making people read a moving target?",
    decisions: [
      "The parent owns the stream; the component only shows text and status. It works with any SDK.",
      "A caret marks the writing edge. Text before it is final and safe to read.",
      "Stopping keeps what arrived and says so with a word count. A stop is a choice, not an error.",
    ],
    usage: `<StreamingText
  text={received}
  status={done ? "done" : "streaming"}
  onStop={() => controller.abort()}
/>`,
    props: [
      { name: "text", type: "string", note: "Text received so far." },
      { name: "status", type: '"streaming" | "done" | "stopped"', note: "Drives the caret, Stop button and the stopped note." },
      { name: "onStop", type: "() => void", note: "Optional. Shows Stop while streaming." },
      { name: "className", type: "string", note: "Optional. Extra class names on the root." },
    ],
    a11y: [
      "aria-busy while streaming, so screen readers read the answer once it is complete, not every token.",
      "The caret is decorative (aria-hidden) and stops blinking with reduced motion.",
    ],
    notBuilt: ["Markdown rendering: bring your own and pass the result as children of your own wrapper.", "Token-level animation or fade-in per word."],
  },
  {
    slug: "generative-answer",
    name: "GenerativeAnswer",
    moment: "while-it-works",
    file: "generative-answer.tsx",
    summary: "An agent reply that streams in words, then a table or an approval card assembles from placeholders and fills in.",
    question: "When the answer is a table or a decision, how do you show it arriving as an interface, not only as text?",
    decisions: [
      "The parent owns the stream. The component shows the words so far, and the interface as hidden, a skeleton, or filled in.",
      "The skeleton is the shape of the table or the card, in grey, and it grows before the data replaces it. People see where the answer will sit.",
      "Approve and Reject render only after the card has filled in. A button on a placeholder would ask for a decision that is not on screen yet.",
      "Stopping keeps the words and whatever part of the interface had already assembled, and says how many words arrived.",
    ],
    usage: `<GenerativeAnswer
  lead={lead}
  tail={tail}
  status={status}
  blockState={blockState}
  block={{
    kind: "table",
    caption: "INV-2041 against PO-7718",
    columns: ["Line", "Invoice", "Order"],
    rows: [["Hex bolts M8", "200 · €4.20", "200 · €4.20"]],
  }}
  placeholders={4}
  onStop={() => controller.abort()}
/>`,
    props: [
      { name: "lead", type: "string", note: "Words before the interface. The parent owns the stream." },
      { name: "tail", type: "string", note: "Words after the interface. Empty until they arrive." },
      { name: "status", type: '"streaming" | "done" | "stopped"', note: "Drives the caret, Stop, and the stopped note." },
      { name: "blockState", type: '"hidden" | "skeleton" | "ready"', note: "Hidden, then grey placeholders, then the filled interface." },
      { name: "block", type: "GenerativeBlock", note: "A table (caption, columns, rows) or an approval card (title, detail, facts)." },
      { name: "placeholders", type: "number", note: "How many placeholder rows are drawn while the interface assembles." },
      { name: "decision", type: '"approved" | "rejected"', note: "Optional. Set once the person has used the approval card." },
      { name: "onApprove", type: "() => void", note: "Optional. Approve, once an approval card has filled in." },
      { name: "onReject", type: "() => void", note: "Optional. Reject, once an approval card has filled in." },
      { name: "onStop", type: "() => void", note: "Optional. Shows Stop while streaming." },
      { name: "className", type: "string", note: "Optional. Extra class names on the root." },
    ],
    a11y: [
      "The reply is aria-busy while streaming. A polite live region announces the answer once, when it finishes or when it is stopped, not on every token.",
      "The caret and the placeholder pulse are decorative. Both stay still when reduced motion is requested. The demo then shows the finished answer immediately.",
      "The filled table has a caption and column headers. Approve and Reject are buttons. After a decision, focus moves to the receipt.",
    ],
    notBuilt: [
      "A live model. The parent passes the words and the block state. The demo on this site fakes the stream.",
      "A reason when someone rejects. That belongs on AgentDecisionCard.",
      "Charts, maps, or other generated layouts. This component draws a table or an approval card.",
    ],
  },
  {
    slug: "thinking-state",
    name: "ThinkingState",
    moment: "while-it-works",
    file: "thinking-state.tsx",
    summary: "What the agent is doing while you wait, folded into one line.",
    question: "What does a person need to see to decide whether to keep waiting?",
    decisions: [
      "The summary line names the current step and the elapsed time. \"Thinking…\" alone gives no reason to wait.",
      "The full step list is folded: most people need the line, auditors need the list.",
      "When it finishes, the line becomes a receipt: how long, how many steps.",
      "The spinner draws itself into a check, or into a warning if the work stopped. Reduced motion swaps the icon.",
    ],
    usage: `<ThinkingState
  state="thinking"
  elapsedMs={6200}
  steps={[
    { label: "Read invoice INV-2041", status: "done" },
    { label: "Find the purchase order", status: "active" },
    { label: "Compare line items", status: "pending" },
  ]}
/>`,
    props: [
      { name: "state", type: '"thinking" | "done" | "failed"', note: "Overall state." },
      { name: "steps", type: "ThinkingStep[]", note: "label + status: done, active, pending or failed." },
      { name: "elapsedMs", type: "number", note: "Time since the agent started." },
      { name: "defaultOpen", type: "boolean", note: "Show the steps unfolded. Default false." },
    ],
    a11y: [
      "The toggle is a button with aria-expanded.",
      "Each step's status is spoken, not only shown as an icon.",
      "Completion is announced once through a polite live region.",
      "The status icon is decorative. Reduced motion swaps it instead of morphing.",
    ],
    notBuilt: ["Streaming the model's raw reasoning text. Steps are the agent's plan, written for people."],
  },
  {
    slug: "confidence-bar",
    name: "ConfidenceBar",
    moment: "how-sure",
    file: "confidence-bar.tsx",
    summary: "How sure the agent is, in words first, and where it stops acting alone.",
    question: "What does 72% mean to someone who has to act on it?",
    decisions: [
      "Words lead (Sure, Fairly sure, Not sure), the percentage follows.",
      "A tick marks the threshold below which the agent asks a person. The gap between bar and tick is the message.",
      "A basis line says what the number rests on. Without it, a percentage is just a vibe.",
    ],
    usage: `<ConfidenceBar
  value={0.78}
  askBelow={0.7}
  basis="3 of 4 fields match the purchase order"
/>`,
    props: [
      { name: "value", type: "number", note: "0 to 1." },
      { name: "askBelow", type: "number", note: "Threshold for asking a person. Default 0.7." },
      { name: "basis", type: "string", note: "What the number is based on, in plain words." },
      { name: "compact", type: "boolean", note: "Thinner bar, no footnote. For use inside cards." },
    ],
    a11y: ["role=\"meter\" with aria-valuetext in words: \"Fairly sure, 78%\".", "Colour is never the only signal: the band is always written."],
    notBuilt: ["Calibration. The component shows a number; making the number honest is the model team's job."],
  },
  {
    slug: "plan-before-run",
    name: "PlanBeforeRun",
    moment: "where-you-step-in",
    file: "plan-before-run.tsx",
    summary: "The plan, before the agent starts: reorder a step, drop one, or edit the line, then run it.",
    question: "Before the agent starts, how does a person change the plan and then watch it run?",
    decisions: [
      "The plan is on screen before anything runs. Until Run plan, the agent has not started.",
      "Each step can move up or down, be removed, or be rewritten. A rewritten step says Changed by you.",
      "Run plan is the only start. An empty plan, a step with no title, or an open edit cannot run.",
      "After the run starts the list locks. Steps light up one by one, in the order the person left them.",
    ],
    usage: `<PlanBeforeRun
  task="Match INV-2041 to PO-7718, then stop before anyone is paid."
  steps={steps}
  status={status}
  onReorder={moveStep}
  onRemove={dropStep}
  onEdit={rewriteStep}
  onRun={start}
/>`,
    props: [
      { name: "task", type: "string", note: "What the agent is about to do, in one line." },
      { name: "steps", type: "PlanBeforeRunStep[]", note: "id, title, detail, actor, source, status. One list, in the order they will run." },
      { name: "status", type: '"planning" | "running" | "done"', note: "Planning lets a person change the list. Running and Done lock it." },
      { name: "onReorder", type: "(from: number, to: number) => void", note: "Moves a step from one index to another." },
      { name: "onRemove", type: "(id: string) => void", note: "Drops a step from the plan." },
      { name: "onEdit", type: "(id: string, title: string) => void", note: "The rewritten title of one step." },
      { name: "onRun", type: "() => void", note: "Starts the plan the person left." },
    ],
    a11y: [
      "Move up, Move down, Edit, Remove and Run plan are buttons. Each move and remove names the step.",
      "The edit field has a label. Enter saves a title that is not empty. Escape cancels and returns focus to Edit. Run plan waits until the edit is saved or cancelled.",
      "Running and Done are status. Each running or finished step writes Running or Done beside the mark.",
      "A running step pulses. People who asked for less motion see the mark in place.",
    ],
    notBuilt: [
      "Dragging a step. Reorder is Move up and Move down, so a keyboard can do it.",
      "Adding a new kind of step. That is StepPicker. This list is the plan the agent already wrote.",
      "Pausing mid-run. A stop for a person is WaitForPerson.",
    ],
  },
  {
    slug: "interrupt-answer",
    name: "InterruptAnswer",
    moment: "where-you-step-in",
    file: "interrupt-answer.tsx",
    summary: "A streaming answer a person can steer mid-sentence. The stream holds, their note sits in the text, and the dropped words stay struck.",
    question: "How does a person steer an answer while it is still being written?",
    decisions: [
      "The parent owns the stream. The component shows the spans, the phase, and the field.",
      "A correction is a chip in the sentence, in the person's colour, so authorship stays visible inside the answer.",
      "Words the answer drops stay on screen, struck and faded. A steer removes them from what stands, and does not pretend they were never written.",
      "The field is there only while the answer is still being written. Sending holds the stream, then the rewritten ending arrives.",
      "People who asked for less motion see that change at once. The demo pauses the answer, ready to steer, instead of typing it out.",
    ],
    usage: `<InterruptAnswer
  spans={spans}
  phase={phase}
  draft={draft}
  onDraftChange={setDraft}
  onSteer={send}
  suggestions={[
    { id: "fee", label: "Hold the delivery fee" },
    { id: "date", label: "Pay on 20 November" },
  ]}
  onSuggest={sendSuggestion}
/>`,
    props: [
      { name: "spans", type: "InterruptSpan[]", note: "Pieces in reading order. kept stands, dropped is struck, steer is the chip, next is the rewritten ending." },
      { name: "phase", type: '"streaming" | "holding" | "continuing" | "done"', note: "Writing, holding for a steer, rewriting, or finished." },
      { name: "draft", type: "string", note: "Correction draft. The field is shown only while streaming." },
      { name: "onDraftChange", type: "(value: string) => void", note: "Updates the draft. Escape clears it." },
      { name: "onSteer", type: "() => void", note: "Sends the draft. The parent holds the stream and rewrites the ending." },
      { name: "suggestions", type: "InterruptSuggestion[]", note: "Optional. Corrections the person can send in one press." },
      { name: "onSuggest", type: "(id: string) => void", note: "Optional. Sends the suggestion with that id." },
      { name: "focusReceipt", type: "boolean", note: "Optional. Move focus to the receipt after a correction is sent." },
      { name: "className", type: "string", note: "Optional. Extra class names on the root." },
    ],
    a11y: [
      "aria-busy while the answer is streaming, holding, or rewriting. A polite live region announces the standing answer once, when it finishes, including the correction and any words that were dropped.",
      "The caret, the fade on dropped words, and the chip's entrance are decorative. They stay still when reduced motion is requested. The demo then pauses the answer, ready to steer, and applies a correction at once.",
      "The field has a visible label. Enter sends. Escape clears an unsent correction. After a correction is sent, focus moves to the receipt.",
      "Struck words are a deletion, not only a lighter colour. The chip says the correction came from you.",
    ],
    notBuilt: [
      "A live model. The parent passes the spans. The demo on this site fakes the stream.",
      "Several corrections in one answer. One steer, then the ending is rewritten.",
      "Editing the chip after it is sent. That would be a new steer, and this component takes one.",
    ],
  },
  {
    slug: "human-override",
    name: "HumanOverride",
    moment: "where-you-step-in",
    file: "human-override.tsx",
    summary: "A field the agent filled in, that a person can take over in one step.",
    question: "When a person corrects the agent, how do they know the correction will stick?",
    decisions: [
      "Authorship is always visible: Filled by agent, or Changed by you.",
      "After an override the field keeps the agent's value in view and says the agent won't overwrite yours.",
      "Going back to the agent's value is one click, so overriding never feels risky.",
    ],
    usage: `<HumanOverride
  label="Cost centre"
  agentValue="4100 · Production"
  value={value}
  source={source}
  onChange={(v, s) => { setValue(v); setSource(s) }}
  reason="Same as the last 6 invoices from this supplier"
/>`,
    props: [
      { name: "label", type: "string", note: "Field name." },
      { name: "agentValue", type: "string", note: "What the agent filled in." },
      { name: "value", type: "string", note: "Current value." },
      { name: "source", type: '"agent" | "human"', note: "Whose value is shown." },
      { name: "onChange", type: "(value, source) => void", note: "Typing the agent's value back counts as the agent's." },
      { name: "reason", type: "string", note: "Why the agent chose its value." },
    ],
    a11y: ["Focus returns to Change after saving or cancelling.", "Escape cancels editing.", "Authorship is text, not only colour."],
    notBuilt: ["Telling the agent to learn from the override. That is a product decision, not a field's."],
  },
  {
    slug: "tool-call-feed",
    name: "ToolCallFeed",
    moment: "while-it-works",
    file: "tool-call-feed.tsx",
    summary: "What the agent touched, in order, readable by people and auditable by experts.",
    question: "How do you show what an agent did in other systems without dumping JSON on everyone?",
    decisions: [
      "Each row leads with a human summary. The tool name sits under it in small mono.",
      "Raw input and output are folded per row, for the person who has to audit it.",
      "Failures say what went wrong in plain words, in the row where it happened.",
      "When a person sends an action back, the next row is the revised plan: what they said, and what the agent will do instead.",
      "A running action's spinner draws itself into a check, or into a warning if the call failed.",
    ],
    usage: `<ToolCallFeed calls={[
  { id: "1", tool: "erp.find_purchase_order",
    summary: "Find the purchase order for INV-2041",
    status: "done", durationMs: 420,
    input: { supplier: "Acme Fasteners" },
    output: "PO-7718 · 3 lines · €12,480.00" },
]} />`,
    props: [
      { name: "calls", type: "ToolCall[]", note: "id, tool, summary, status, durationMs, input, output, error, revision." },
      { name: "title", type: "string", note: "Header. Default \"Actions\"." },
    ],
    a11y: [
      "The list is a polite live region: new calls and status changes are announced.",
      "Status icons carry spoken labels. The icon itself is decorative, and reduced motion swaps it instead of morphing.",
      "A revised plan is text in the row, with the person mark: what they said, and what the agent will do instead.",
    ],
    notBuilt: ["Cancelling a single call.", "Virtualisation for very long feeds."],
  },
  {
    slug: "run-node",
    name: "RunNode",
    moment: "while-it-works",
    file: "run-node.tsx",
    summary: "One step in a run: its name, what it is doing now, and how many items left it.",
    question: "What does a person need on a single step to see whether it is waiting, working, finished, or stuck?",
    decisions: [
      "The name is the step. The subtitle says what is happening now, in one line a person can read.",
      "Pending has not moved anything: a dashed port, and no count. A running step's spinner draws itself into a check, or into a warning if the step stops.",
      "The item count sits on the output port, in words: \"1 item\", \"5 items\". It lands there when items leave the step.",
      "A step a person carries wears the human mark. Every other step wears the agent mark.",
    ],
    usage: `<RunNode
  name="Compare the line items"
  subtitle="3 of 3 lines agree with PO-7718"
  status="ok"
  items={1}
/>`,
    props: [
      { name: "name", type: "string", note: "The step, short: \"Read INV-2041\"." },
      { name: "subtitle", type: "string", note: "What is happening now, in one line." },
      { name: "status", type: '"pending" | "running" | "ok" | "error"', note: "Pending, running, done or failed." },
      { name: "items", type: "number", note: "How many items left this step. Shown on the port once any have." },
      { name: "actor", type: '"agent" | "human"', note: "Who carries the step. Default \"agent\"." },
    ],
    a11y: [
      "The status is spoken: Pending, Running, Done or Failed. The icon is decorative, and reduced motion swaps it instead of morphing.",
      "The count on the port is text: \"1 item\" or \"5 items\".",
      "A step a person carries says You. Colour is not the only signal.",
    ],
    notBuilt: ["Opening the items. The count says how many left; reading them is another view.", "Dragging the step. It is a card, not something you place."],
  },
  {
    slug: "run-graph",
    name: "RunGraph",
    moment: "while-it-works",
    file: "run-graph.tsx",
    summary: "A short piece of a run: the steps, how many items moved between them, and whether you can start it.",
    question: "How do you show a few connected steps without pretending to be an editor?",
    decisions: [
      "It is a fragment. A dotted grid says these steps are connected. Nothing here is a canvas you build on.",
      "Each edge says how many items moved, in words: \"1 item\", \"5 items\". An edge with nothing on it stays dashed.",
      "One pill is the run. Execute starts it. Waiting means a person has the next move. Running means a step is in progress.",
      "The next step is added at the end of the chain, one button, not a palette living on the grid.",
    ],
    usage: `<RunGraph
  phase="waiting"
  steps={[
    { id: "read", name: "Read INV-2041", subtitle: "1 invoice",
      status: "ok", items: 1 },
    { id: "match", name: "Match open orders", subtitle: "5 open orders",
      status: "ok", items: 5 },
    { id: "confirm", name: "Confirm cost centre", subtitle: "Waiting for you",
      status: "pending", items: 0, actor: "human" },
  ]}
  onExecute={start}
  onAdd={addStep}
/>`,
    props: [
      { name: "steps", type: "RunGraphStep[]", note: "id, name, subtitle, status, items, actor. One chain, in order." },
      { name: "phase", type: '"execute" | "waiting" | "running"', note: "The pill. Execute can be pressed. Waiting and Running are status." },
      { name: "onExecute", type: "() => void", note: "Starts the run. Execute is disabled without it." },
      { name: "onAdd", type: "() => void", note: "Adds the next step. The add button is disabled without it." },
    ],
    a11y: [
      "The dotted grid is decorative.",
      "Execute and Add the next step are buttons. Waiting and Running are status, so a screen reader hears the run change.",
      "Each edge's label is text. A running edge draws itself; reduced motion shows the line in place and does not send a bead along it.",
    ],
    notBuilt: ["An editor: panning, zooming, wiring by hand, deleting a step.", "Branching. This fragment is one chain."],
  },
  {
    slug: "step-picker",
    name: "StepPicker",
    moment: "while-it-works",
    file: "step-picker.tsx",
    summary: "Search the steps that can come next, with the ones a person has to do kept in their own group.",
    question: "When someone adds a step, how do they find the one a person has to do, not only the ones the agent can run?",
    decisions: [
      "Search matches the name, the one-line detail, and the group. Groups that still have a match stay grouped.",
      "Human in the loop is its own group, in the human colour, with the human mark on each step. It is not buried under the ERP calls.",
      "A search that matches nothing says so. The list does not fill up with disabled rows.",
    ],
    usage: `<StepPicker
  steps={[
    { id: "po", name: "Find the purchase order",
      detail: "Open orders from this supplier",
      group: "Read the books", actor: "agent" },
    { id: "approve", name: "Approve the payment",
      detail: "€12,480.00 to Acme Fasteners",
      group: "Human in the loop", actor: "human" },
  ]}
  query={query}
  onQueryChange={setQuery}
  onSelect={addStep}
/>`,
    props: [
      { name: "steps", type: "StepChoice[]", note: "id, name, detail, group, actor." },
      { name: "query", type: "string", note: "The search text. The parent owns it." },
      { name: "onQueryChange", type: "(query: string) => void", note: "Called as the person types, and when Escape clears the field." },
      { name: "onSelect", type: "(id: string) => void", note: "The step the person chose." },
    ],
    a11y: [
      "The search field is a combobox. Arrows, Home and End move through the matching steps. Enter chooses the highlighted step. Escape clears the search.",
      "Steps a person has to do sit in their own group, and each one says You.",
      "The highlight follows the keyboard and the pointer. It is not colour alone: the row is selected in the listbox.",
    ],
    notBuilt: ["Inventing a new kind of step. You pick from the list the product gives you.", "Dragging a step onto the chain."],
  },
  {
    slug: "run-log",
    name: "RunLog",
    moment: "while-it-works",
    file: "run-log.tsx",
    summary: "A dock under a run: the steps and their durations, and the open step's data as a table or as JSON.",
    question: "How do you inspect one step's data without turning the whole run into a dump?",
    decisions: [
      "The steps sit in a tree, each with how long it took. The open step's data sits beside them.",
      "Input and Output are a switch. Most people want what came out. The input is there when the output looks wrong.",
      "The same payload is a table or JSON. The table is for reading. JSON is the exact value.",
      "A row that failed the check says Wrong. Colour is not the only mark.",
      "Clear forgets the log. An empty log says there is nothing to inspect.",
      "A running step's spinner draws itself into a check, or into a warning if that step failed. Reduced motion swaps the icon.",
    ],
    usage: `<RunLog
  steps={[{
    id: "compare",
    label: "Compare line items",
    status: "error",
    durationMs: 610,
    output: {
      columns: ["Item", "Order", "Invoice"],
      rows: [["Delivery", "—", "€38.00"]],
      marked: [0],
    },
  }]}
  onClear={clearLog}
/>`,
    props: [
      { name: "steps", type: "RunLogStep[]", note: "id, label, status, durationMs, children, input, output. A side has columns, rows, marked and json." },
      { name: "title", type: "string", note: "Dock title. Default \"Log\"." },
      { name: "onClear", type: "() => void", note: "Optional. Clears the log. The parent owns the data." },
    ],
    a11y: [
      "The steps are a tree. Arrows, Home and End move between them. The open step is selected.",
      "Status is written as well as drawn. The icon is decorative, and reduced motion swaps it instead of morphing.",
      "Input, Output, Table and JSON are toggle buttons.",
      "The table has a caption. A row that doesn't match says Wrong, not only by colour.",
    ],
    notBuilt: ["Editing a cell.", "Retrying a step from the dock. That is StepError.", "Virtualisation for very long logs."],
  },
  {
    slug: "run-history",
    name: "RunHistory",
    moment: "while-it-works",
    file: "run-history.tsx",
    summary: "Past runs: which succeeded, which errored, which were canceled, and which one is open.",
    question: "Which past run is this, and did it finish?",
    decisions: [
      "Each run is one row: what it was for, when it started, how it ended, and how long it took.",
      "Success, error and canceled are written. The mark repeats the word, it does not replace it.",
      "The selected run is highlighted. Selection belongs to the parent, so the rest of the screen can show that run.",
    ],
    usage: `<RunHistory
  runs={[
    { id: "r2", status: "error", at: "14 Nov, 11:02",
      durationMs: 610, label: "Match INV-2041" },
  ]}
  selectedId={selectedId}
  onSelect={setSelectedId}
/>`,
    props: [
      { name: "runs", type: "RunHistoryRun[]", note: "id, status (success, error, canceled), at, durationMs, label." },
      { name: "selectedId", type: "string", note: "The run that is highlighted." },
      { name: "onSelect", type: "(id: string) => void", note: "Called when a run is chosen." },
    ],
    a11y: [
      "The list is a listbox. The highlighted run is selected.",
      "Arrows, Home and End move the highlight.",
      "Success, error and canceled are written, not only coloured.",
      "The icon is decorative. Reduced motion swaps it instead of morphing.",
    ],
    notBuilt: ["Deleting a run.", "Comparing two runs side by side."],
  },
  {
    slug: "run-chat",
    name: "RunChat",
    moment: "while-it-works",
    file: "run-chat.tsx",
    summary: "A message starts the run. The thread is on one side, the live steps on the other.",
    question: "How does a person start a run and watch it work, in the same place they asked?",
    decisions: [
      "Sending a message is what starts the run. Until then, the other side says so.",
      "The answer can stream in the thread while the steps advance beside it. Waiting has a reason.",
      "Authorship stays marked: the person asked, the agent answers.",
      "A running step's spinner draws itself into a check, or into a warning if the step failed. Reduced motion swaps the icon.",
    ],
    usage: `<RunChat
  title="Match this invoice"
  messages={messages}
  steps={steps}
  draft={draft}
  onDraftChange={setDraft}
  onSend={startRun}
/>`,
    props: [
      { name: "title", type: "string", note: "Names the thread. The task, not a product name." },
      { name: "messages", type: "RunChatMessage[]", note: "id, role (human or agent), text." },
      { name: "steps", type: "RunChatStep[]", note: "id, label, status (pending, running, done, failed), durationMs." },
      { name: "draft", type: "string", note: "The message being written." },
      { name: "onDraftChange", type: "(draft: string) => void", note: "Keeps the field." },
      { name: "onSend", type: "() => void", note: "Sends the draft and starts the run." },
      { name: "stream", type: "ReactNode", note: "Optional. The answer still being written. The demo passes StreamingText." },
      { name: "plan", type: "ReactNode", note: "Optional. A one-line plan above the steps. The demo passes ThinkingState." },
      { name: "busy", type: "boolean", note: "Optional. While a run is in flight, Send waits." },
      { name: "placeholder", type: "string", note: "Optional field hint. Default \"Message the agent\"." },
    ],
    a11y: [
      "The message field has a label. Enter sends. Send is a button.",
      "Human and agent messages carry a mark with text, not only colour.",
      "Each step's status is written. The icon is decorative, and reduced motion swaps it instead of morphing.",
      "The step list is a polite live region.",
    ],
    notBuilt: ["Several threads.", "Attachments.", "Stopping a single step. Stop on a stream belongs to StreamingText."],
  },
  {
    slug: "agent-harness",
    name: "AgentHarness",
    moment: "while-it-works",
    file: "agent-harness.tsx",
    summary: "An agent step with sockets for a model, memory and tools. A missing required socket is a warning.",
    question: "What does this step need before it can run, and what is still unplugged?",
    decisions: [
      "The step is a harness: one socket for the model, one for memory, and one for each tool. What is plugged in is written in words.",
      "An empty required socket is a warning, and the step says it will not run. An empty optional socket stays quiet.",
      "A connected socket settles on a check. Filling the socket that was blocking the step draws that warning into the check.",
    ],
    usage: `<AgentHarness
  title="Match the invoice"
  task="Match INV-2041 to PO-7718 before anyone is paid."
  sockets={[
    { id: "model", kind: "model", required: true },
    { id: "memory", kind: "memory", value: "Last 6 invoices from Acme Fasteners" },
    { id: "invoice", kind: "tool", value: "Read invoice INV-2041" },
  ]}
/>`,
    props: [
      { name: "title", type: "string", note: "Name of the step." },
      { name: "task", type: "string", note: "What the step is trying to do." },
      { name: "sockets", type: "HarnessSocket[]", note: "id, kind (model, memory or tool), value, required. An empty value means the socket is open." },
    ],
    a11y: [
      "Each socket reads as text: the kind, what is connected or Not connected, and Required or Optional.",
      "The warning is a status, so a change is announced. Colour is not the only signal.",
      "The status icon is decorative. Reduced motion swaps it instead of morphing.",
    ],
    notBuilt: [
      "Picking a model or a tool from a catalogue. The parent passes what is already connected.",
      "Running the step. This is the harness, not the run.",
    ],
  },
  {
    slug: "step-inspector",
    name: "StepInspector",
    moment: "while-it-works",
    file: "step-inspector.tsx",
    summary: "One step, open: what came in, what it is set to, and what came out.",
    question: "When a step in the agent's work is wrong, where do you look?",
    decisions: [
      "Three panes in reading order: input, then parameters, then output. The output is what the next step will see.",
      "Parameters and settings are tabs. Parameters are the work. Settings are how the step behaves.",
      "An empty output says to run the step or pin mock data. It does not pretend there is a result.",
      "Pinned output is marked as yours. Live output is the step's own, from the last run.",
    ],
    usage: `<StepInspector
  title="Compare line items"
  step="erp.compare_lines"
  input={[{ id: "invoice", label: "Read invoice", fields: [{ name: "amount", value: "€12,518.00" }] }]}
  parameters={[{ name: "Tolerance", value: "€38.00 delivery" }]}
  settings={[{ name: "On mismatch", value: "Stop and ask" }]}
  tab="parameters"
  onTab={setTab}
  output={null}
  status="idle"
  onRun={runStep}
/>`,
    props: [
      { name: "title", type: "string", note: "What this step does, for people." },
      { name: "step", type: "string", note: "Machine name, shown small." },
      { name: "input", type: "StepItem[]", note: "Items from earlier steps: id, label, fields." },
      { name: "parameters", type: "StepParameter[]", note: "name, value, optional hint." },
      { name: "settings", type: "StepSetting[]", note: "name, value, optional hint. The Settings tab." },
      { name: "tab", type: '"parameters" | "settings"', note: "Which configuration tab is open." },
      { name: "onTab", type: "(tab) => void", note: "Switch tabs." },
      { name: "output", type: "StepOutput | null", note: "summary and fields. Null when there is nothing to show yet." },
      { name: "status", type: '"idle" | "running" | "done" | "failed"', note: "Drives the mark in the output pane." },
      { name: "source", type: '"pinned" | "live"', note: "Optional. Pinned: a person supplied this. Live: the step produced it." },
      { name: "error", type: "string", note: "Optional. Plain-words reason when status is failed." },
      { name: "onRun", type: "() => void", note: "Optional. Shows Run this step." },
    ],
    a11y: [
      "Parameters and Settings are tabs: arrow keys move between them, Home and End jump to the ends.",
      "The output mark is decorative. Running, done and failed are written, and a pinned output says pinned.",
      "When the step finishes or fails, the outcome is announced through a polite live region.",
    ],
    notBuilt: [
      "Editing the raw payload. The panes are for reading the step, not a JSON editor.",
      "Running the steps around this one. Run here runs this step. The parent decides what that calls.",
    ],
  },
  {
    slug: "expression-field",
    name: "ExpressionField",
    moment: "while-it-works",
    file: "expression-field.tsx",
    summary: "A value that is either typed, or taken from a field on a previous step.",
    question: "How do you point a step at an earlier field without hiding the link in syntax?",
    decisions: [
      "Fixed is a value you type. Expression is a field from a previous step, written as that step's name and the field.",
      "The reference is ordinary type. You can read it out loud. It is not a code token.",
      "It is not an override. Nothing here says the agent was wrong. It says where the value comes from.",
    ],
    usage: `<ExpressionField
  label="Supplier"
  mode="expression"
  fixedValue="Acme Fasteners"
  reference={{ step: "Read invoice", field: "supplier" }}
  fields={[
    { step: "Read invoice", field: "supplier" },
    { step: "Read invoice", field: "amount" },
  ]}
  onMode={setMode}
  onFixedValue={setFixedValue}
  onReference={setReference}
  choosing={choosing}
  onChoosing={setChoosing}
/>`,
    props: [
      { name: "label", type: "string", note: "Field name." },
      { name: "mode", type: '"fixed" | "expression"', note: "Typed value, or a reference to a previous step." },
      { name: "fixedValue", type: "string", note: "What you typed. Used while mode is fixed." },
      { name: "reference", type: "FieldReference | null", note: "step and field. Null until one is chosen." },
      { name: "fields", type: "FieldReference[]", note: "Previous-step fields a person can insert, in list order." },
      { name: "onMode", type: "(mode) => void", note: "Switch Fixed and Expression." },
      { name: "onFixedValue", type: "(value) => void", note: "Edit the typed value." },
      { name: "onReference", type: "(reference) => void", note: "Insert a previous step's field." },
      { name: "choosing", type: "boolean", note: "The list of previous fields is open." },
      { name: "onChoosing", type: "(choosing) => void", note: "Open or close that list." },
    ],
    a11y: [
      "Fixed and Expression are a radio group. Arrow keys move between them.",
      "The field list is a listbox. Arrows move, Home and End jump, Escape closes it and returns focus.",
      "A reference is spoken as the step's name and the field. Colour is not the only signal.",
    ],
    notBuilt: [
      "A code editor for arbitrary expressions. The field inserts one earlier field, which is the case a person can check.",
      "Brace syntax. A reference is the step's name and the field, in ordinary type.",
    ],
  },
  {
    slug: "pinned-output",
    name: "PinnedOutput",
    moment: "while-it-works",
    file: "pinned-output.tsx",
    summary: "Freeze a step's output so later steps can run without running this one again.",
    question: "How do later steps keep moving when you do not want to run this step again?",
    decisions: [
      "Pinned means a person supplied the output. Live means the step produced it. The badge says which.",
      "Later steps read the pinned output as if the step had just run.",
      "Using the live output drops the pin. The mock stays available to supply again.",
    ],
    usage: `<PinnedOutput
  step="Compare line items"
  summary="Amounts differ by the €38.00 delivery."
  source="live"
  onPin={pin}
  onUseLive={useLive}
  onSupplyMock={setMock}
/>`,
    props: [
      { name: "step", type: "string", note: "The step this output belongs to, for people." },
      { name: "summary", type: "string", note: "What later steps will read." },
      { name: "source", type: '"pinned" | "live"', note: "Who the output belongs to." },
      { name: "onPin", type: "() => void", note: "Keep the current summary and stop re-running this step." },
      { name: "onUseLive", type: "() => void", note: "Drop the pin and read the last run again." },
      { name: "onSupplyMock", type: "(summary) => void", note: "Replace the output with mock data, and pin that." },
      { name: "defaultEditing", type: "boolean", note: "Open the mock field on first render. Default false." },
    ],
    a11y: [
      "The badge is the word pinned or live, with the person or agent mark. Colour is not the only signal.",
      "Escape while supplying a mock cancels and returns focus to Supply mock.",
      "Enter in the mock field saves it. A change of source is announced through a polite live region.",
    ],
    notBuilt: [
      "Pinning several items. One step, one output.",
      "Re-running the step. Use live output reads the last run. Running again belongs to the step.",
    ],
  },
  {
    slug: "agent-decision-card",
    name: "AgentDecisionCard",
    moment: "where-you-step-in",
    file: "agent-decision-card.tsx",
    summary: "A decision the agent proposes and a person signs off, with a line for why it is asking.",
    question: "What does a person need to read, in what order, to approve an agent's action responsibly?",
    decisions: [
      "Reading order: what happens, why a person has to nod, can I undo it, how sure is it, why the agent thinks this, then what each field becomes.",
      "The ask line is a rule, so a sure match can still wait. Details opens the rule. The line eases in, and stays still when the person asked for less motion.",
      "\"Can't be undone\" is marked in the risk colour, on the badge and on the field list, because it changes how carefully people read.",
      "Three field rows stay visible. The rest sit behind Show N more. With nothing to compare, the card asks \"Do this?\".",
      "Evidence and the alternatives the agent rejected are there, but folded.",
      "Reject asks why. The card then keeps the reason and how the agent changed the plan.",
    ],
    usage: `<AgentDecisionCard
  decision={{
    title: "Pay INV-2041 against PO-7718",
    effect: "Schedules €12,518.00 to Acme Fasteners on 14 Nov.",
    confidence: 0.91,
    reasons: ["Amounts match to the cent", "Goods receipt posted on 6 Nov"],
    reversible: { ok: true, until: "13 Nov, 18:00" },
  }}
  askReason="Amount is above your 5,000 limit"
  askReasonDetails="Payments above €5,000 wait for you. Your limit is €5,000, and INV-2041 is €12,518.00."
  consequences={[
    { field: "Amount", before: "€12,480.00", after: "€12,518.00" },
    { field: "Date", before: "Not scheduled", after: "14 Nov" },
    { field: "Recipient", before: "No payee", after: "Acme Fasteners" },
  ]}
  status={status}
  reason={reason}
  onApprove={() => setStatus("approved")}
  onReject={(next) => { setReason(next); setStatus("rejected") }}
/>`,
    props: [
      { name: "decision", type: "AgentDecision", note: "title, effect, confidence, reasons, evidence, alternatives, reversible." },
      { name: "askReason", type: "string", note: "Optional. Why a person has to nod, in one short line. decision.reasons is why the agent thinks the action is right." },
      { name: "askReasonDetails", type: "string | readonly string[]", note: "Optional. The rule that triggered the ask. One line, or a short list. Shown behind Details." },
      { name: "status", type: '"proposed" | "approved" | "rejected"', note: "Replaces the buttons with who decided." },
      { name: "onApprove", type: "() => void", note: "Required." },
      { name: "onReject", type: "(reason: string) => void", note: "Called with what the person wrote. Reject opens the reason field first." },
      { name: "decidedBy", type: "string", note: "Name shown after a decision. Default \"You\"." },
      { name: "consequences", type: "Consequence[]", note: "Each field, before and after. None, and the card asks \"Do this?\"." },
      { name: "reason", type: "string", note: "What the person wrote. Shown on the receipt after a rejection." },
      { name: "planChange", type: "string", note: "How the agent changed the plan. Default \"The agent changed the plan.\"" },
    ],
    a11y: [
      "The outcome is announced through a polite live region.",
      "Why I'm asking is a heading, and the reason is text under it. Details is a button with aria-expanded and aria-controls. The rule region is named Rule, or Rules.",
      "Escape while the rule is open closes it and moves focus back to Details. Escape in the rejection field still closes that field.",
      "The ask line eases in. People who asked for less motion see it in place.",
      "The evidence fold and Show N more are buttons with aria-expanded.",
      "The reason field has a visible label. Reject moves focus into it. Escape closes it and returns focus to Reject.",
      "Before and after are text. The risk colour is not the only signal that an action can't be undone.",
    ],
    notBuilt: ["Editing the decision before approving. Combine with HumanOverride for that.", "Sending the reason to a model. The parent decides what the agent does next."],
  },
  {
    slug: "wait-for-person",
    name: "WaitForPerson",
    moment: "where-you-step-in",
    file: "wait-for-person.tsx",
    summary: "A paused run that is waiting for you: the question, then a reply or an approval that lets it continue.",
    question: "When a run stops for a person, what do they need in front of them to let it continue?",
    decisions: [
      "The run is paused, and it says so. The agent is not still working, and this is not a scored proposal.",
      "The question comes first. A reply sends the words back. An approval shows the same field list as a decision, then Approve or Send back.",
      "Send back asks for a reason. After that, the card is a receipt: what the person said, and how the agent changed the plan.",
      "Until you answer, nothing continues.",
    ],
    usage: `<WaitForPerson
  task="The agent stopped while matching this invoice to PO-7718."
  prompt="Which cost centre takes the €38.00 delivery on INV-2041?"
  mode="reply"
  status={status}
  answer={answer}
  onRespond={(next) => { setAnswer(next); setStatus("resumed") }}
/>`,
    props: [
      { name: "task", type: "string", note: "What the run was doing when it stopped." },
      { name: "prompt", type: "string", note: "The question, in one sentence. Labels the reply field." },
      { name: "mode", type: '"reply" | "approval"', note: "A written reply, or Approve and Send back." },
      { name: "status", type: '"waiting" | "resumed"', note: "Waiting holds the run. Resumed shows the receipt." },
      { name: "answer", type: "string", note: "What the person sent. Shown once the run resumes." },
      { name: "onRespond", type: "(answer: string) => void", note: "The reply text, \"Approved\", or the reason they sent it back with." },
      { name: "consequences", type: "Consequence[]", note: "Approval only. Each field, before and after. None, and the list asks \"Do this?\"." },
      { name: "irreversible", type: "boolean", note: "Approval only. The list uses the risk colour. Default false." },
      { name: "planChange", type: "string", note: "After send back, how the agent changed the plan." },
    ],
    a11y: [
      "The question labels the reply field. The send-back reason has its own visible label.",
      "Pause and resume are announced through a polite live region. The receipt is announced too.",
      "Escape clears an unsent reply, or closes an unsent send-back reason and returns focus to Send back. The run stays paused.",
      "Show N more is a button with aria-expanded. Before and after are text.",
      "The waiting mark pulses, and holds still when reduced motion is on. The resume check morphs, or swaps.",
    ],
    notBuilt: [
      "A timer or a reminder. The run waits. It does not nag.",
      "Editing a value the agent already filled in. That is HumanOverride. Signing off a scored action is AgentDecisionCard.",
    ],
  },
  {
    slug: "connection-picker",
    name: "ConnectionPicker",
    moment: "where-you-step-in",
    file: "connection-picker.tsx",
    summary: "Pick a connected account, or sign in, or set one up by hand. A key is never shown.",
    question: "How does a person give the agent an account without the secret ever sitting on screen?",
    decisions: [
      "Existing accounts are a choice of name and who it belongs to. The key is not part of the account.",
      "The other path is written out: Sign in or set up manually. Sign-in never hands this component a token.",
      "A manual key is typed into a concealed field, passed on once, and dropped. Nothing here can reveal it.",
    ],
    usage: `<ConnectionPicker
  purpose="The agent needs the ERP to read INV-2041."
  accounts={accounts}
  selectedId={selectedId}
  mode={mode}
  onSelect={setSelectedId}
  onSignIn={signIn}
  onModeChange={setMode}
  onManual={({ name }) => saveAccount(name)}
/>`,
    props: [
      { name: "purpose", type: "string", note: "Why the agent needs an account." },
      { name: "accounts", type: "ConnectionAccount[]", note: "id, name, holder. Names and holders only. Never a key." },
      { name: "selectedId", type: "string", note: "The account chosen for this step, if one is connected." },
      { name: "onSelect", type: "(id: string) => void", note: "Chooses an existing account." },
      { name: "onSignIn", type: "() => void", note: "Starts sign-in. The component never receives a token." },
      { name: "mode", type: '"pick" | "manual"', note: "The account list, or the manual setup form." },
      { name: "onModeChange", type: "(mode) => void", note: "Switches between the list and manual setup." },
      { name: "onManual", type: "({ name, secret }) => void", note: "The key is passed once, then the field is cleared. Do not render secret." },
    ],
    a11y: [
      "Accounts are a radio group. Arrows move the selection. One account is in the tab order.",
      "The key field is labelled and concealed. Escape closes manual setup, drops the unsent key, and returns focus to Set up manually.",
      "Connected is a word and a check, not only a colour.",
    ],
    notBuilt: [
      "A control that reveals the key.",
      "Remembering the key, or testing that it works. The parent does that where the value is not rendered.",
    ],
  },
  {
    slug: "fallback-boundary",
    name: "FallbackBoundary",
    moment: "when-it-fails",
    file: "fallback-boundary.tsx",
    summary: "What a person sees when the agent is slow or fails: what happened and a way to do it themselves.",
    question: "What happens to the person's task when the agent doesn't come back?",
    decisions: [
      "Every state has an exit. The manual path is a primary button, not a footnote.",
      "Slow is its own state: keep waiting or take over, nothing changes until one of you finishes.",
      "Failure says nothing was changed. That is the first thing people worry about.",
      "It is also a React error boundary: a crash in the agent's output shows the same fallback.",
    ],
    usage: `<FallbackBoundary
  status={status}
  task="match this invoice"
  manual={{ label: "Match it myself", onClick: openManualMatch }}
  onRetry={rerun}
>
  <AgentDecisionCard … />
</FallbackBoundary>`,
    props: [
      { name: "status", type: '"running" | "slow" | "ok" | "failed"', note: "The parent decides when running becomes slow." },
      { name: "children", type: "ReactNode", note: "Agent output, shown when status is \"ok\"." },
      { name: "task", type: "string", note: "What the agent was asked to do, as a verb phrase." },
      { name: "manual", type: "{ label, onClick }", note: "The path without the agent." },
      { name: "onRetry", type: "() => void", note: "Shown on failure." },
      { name: "reason", type: "string", note: "Plain-words reason for a failure." },
    ],
    a11y: ["role=\"alert\" on failure, role=\"status\" while waiting."],
    notBuilt: ["Timers. When \"running\" becomes \"slow\" depends on the task; the parent decides."],
  },
  {
    slug: "step-error",
    name: "StepError",
    moment: "when-it-fails",
    file: "step-error.tsx",
    summary: "One step failed: what broke, which value was wrong, and a retry for that step.",
    question: "When one step fails, what exactly was wrong with the data?",
    decisions: [
      "The step name, a plain-words reason, and the values that were involved are the whole message.",
      "The wrong value is labelled Wrong, and the neighbouring values stay so the mismatch can be read.",
      "Retry runs that step again. It does not offer another way to do the whole task.",
      "Nothing after this step ran. That is said in words.",
    ],
    usage: `<StepError
  step="Compare line items"
  message="The invoice total doesn't match the purchase order."
  facts={[
    { label: "Purchase order PO-7718", value: "€12,480.00" },
    { label: "Invoice INV-2041", value: "€12,518.00", wrong: true },
  ]}
  onRetry={retryStep}
/>`,
    props: [
      { name: "step", type: "string", note: "The step that failed, in words." },
      { name: "message", type: "string", note: "What broke, in plain words." },
      { name: "facts", type: "StepErrorFact[]", note: "label, value, and wrong on the value that failed the check." },
      { name: "onRetry", type: "() => void", note: "Runs this step again." },
    ],
    a11y: [
      "role=\"alert\", so the failure is announced.",
      "The wrong value says Wrong, not only by colour.",
      "Retry this step is a button.",
    ],
    notBuilt: ["A manual path for the whole task. That is FallbackBoundary.", "Editing the bad value in place. That is HumanOverride."],
  },
];

/** Homepage "Start here" row, in that order. */
export const START_HERE = [
  "plan-before-run",
  "run-graph",
  "wait-for-person",
  "agent-decision-card",
  "thinking-state",
  "tool-call-feed",
] as const;

export function getComponent(slug: string) {
  return COMPONENTS.find((c) => c.slug === slug);
}

export function startHere(): ComponentDoc[] {
  return START_HERE.map((slug) => {
    const component = getComponent(slug);
    if (!component) throw new Error(`Start here lists an unknown component: ${slug}`);
    return component;
  });
}

/** Components in one moment, in registry order. That order is the index reading order. */
export function componentsIn(moment: MomentId) {
  return COMPONENTS.filter((c) => c.moment === moment);
}

export const REPO = "https://github.com/sergushkincom/agentic-ui";
