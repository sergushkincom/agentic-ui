/**
 * Key → action rows for every component docs page.
 * A key is listed only when that press does this in the live demo.
 * "None" means the component is not a control.
 */

export type KeyboardRow = {
  key: string;
  action: string;
};

export const KEYBOARD: Record<string, KeyboardRow[]> = {
  "streaming-text": [
    { key: "Enter", action: "While Stop is focused, stops the answer and keeps what arrived." },
    { key: "Space", action: "While Stop is focused, stops the answer and keeps what arrived." },
    { key: "Escape", action: "While Stop is focused, stops the answer and keeps what arrived." },
  ],
  "generative-answer": [
    { key: "Enter", action: "Activates Stop while the reply is streaming, or Approve or Reject once the card has filled in." },
    { key: "Space", action: "Activates Stop while the reply is streaming, or Approve or Reject once the card has filled in." },
    { key: "Escape", action: "While focus is inside a reply that is still streaming, stops it and keeps what arrived." },
  ],
  "agent-harness": [
    { key: "None", action: "No keys. The harness is a status, not a control, so it is not in the tab order." },
  ],
  "thinking-state": [
    { key: "Enter", action: "Expands or collapses the steps when the summary line is focused." },
    { key: "Space", action: "Expands or collapses the steps when the summary line is focused." },
  ],
  "run-log": [
    { key: "Enter", action: "Selects the focused step, or activates Clear, Input, Output, Table or JSON." },
    { key: "Space", action: "Selects the focused step, or activates Clear, Input, Output, Table or JSON." },
    { key: "Arrow Down", action: "Moves focus to the next step and opens it. From the last, moves to the first." },
    { key: "Arrow Up", action: "Moves focus to the previous step and opens it. From the first, moves to the last." },
    { key: "Home", action: "Moves focus to the first step and opens it." },
    { key: "End", action: "Moves focus to the last step and opens it." },
    { key: "Tab", action: "Moves into the tree onto the open step, then on to Clear and the switches." },
    { key: "Shift + Tab", action: "Moves back to the open step, then out of the log." },
  ],
  "run-history": [
    { key: "Enter", action: "Highlights the focused run." },
    { key: "Space", action: "Highlights the focused run." },
    { key: "Arrow Down", action: "Moves to the next run and highlights it. From the last, moves to the first." },
    { key: "Arrow Up", action: "Moves to the previous run and highlights it. From the first, moves to the last." },
    { key: "Home", action: "Moves to the first run and highlights it." },
    { key: "End", action: "Moves to the last run and highlights it." },
    { key: "Tab", action: "Moves into the list onto the highlighted run, then onward." },
    { key: "Shift + Tab", action: "Moves back to the highlighted run, then out of the list." },
  ],
  "run-chat": [
    { key: "Enter", action: "Sends the draft and starts the run, when the field or Send is focused and the field is not empty." },
    { key: "Space", action: "Activates Send when it is focused. In the field, types a space." },
  ],
  "confidence-bar": [
    { key: "None", action: "No keys. The bar is a meter, not a control, so it is not in the tab order." },
  ],
  "step-inspector": [
    { key: "Enter", action: "Activates the focused control: Run this step, Parameters, or Settings." },
    { key: "Space", action: "Activates the focused control: Run this step, Parameters, or Settings." },
    { key: "Arrow Down", action: "Moves from Parameters to Settings. From Settings, moves to Parameters." },
    { key: "Arrow Up", action: "Moves from Settings to Parameters. From Parameters, moves to Settings." },
    { key: "Home", action: "Moves to Parameters." },
    { key: "End", action: "Moves to Settings." },
  ],
  "expression-field": [
    { key: "Enter", action: "Activates the focused control: Fixed, Expression, Change, or a field in the list." },
    { key: "Space", action: "Activates the focused control. In the fixed value, types a space." },
    { key: "Escape", action: "While the field list is open, closes it and moves focus back to the value." },
    { key: "Arrow Down", action: "Moves from Fixed to Expression. In the field list, moves to the next field." },
    { key: "Arrow Up", action: "Moves from Expression to Fixed. In the field list, moves to the previous field." },
    { key: "Home", action: "Moves to Fixed. In the field list, moves to the first field." },
    { key: "End", action: "Moves to Expression. In the field list, moves to the last field." },
  ],
  "pinned-output": [
    { key: "Enter", action: "Activates the focused button. In the mock field, saves the mock and moves focus back to Supply mock." },
    { key: "Space", action: "Activates the focused button. In the mock field, types a space." },
    { key: "Escape", action: "While supplying a mock, cancels and moves focus back to Supply mock." },
  ],
  "interrupt-answer": [
    { key: "Enter", action: "Sends the correction when the field is not empty. Activates Send, or a suggestion, when that control is focused." },
    { key: "Space", action: "Activates Send or a suggestion when it is focused. In the field, types a space." },
    { key: "Escape", action: "Clears an unsent correction. The answer keeps writing." },
  ],
  "human-override": [
    { key: "Enter", action: "Activates the focused button. In the field, saves the edit and moves focus back to Change." },
    { key: "Space", action: "Activates the focused button. In the field, types a space." },
    { key: "Escape", action: "While editing, cancels and moves focus back to Change." },
  ],
  "tool-call-feed": [
    { key: "Enter", action: "Expands or collapses the focused action." },
    { key: "Space", action: "Expands or collapses the focused action." },
    { key: "Arrow Down", action: "Moves focus to the next action. From the last, moves to the first." },
    { key: "Arrow Up", action: "Moves focus to the previous action. From the first, moves to the last." },
    { key: "Home", action: "Moves focus to the first action." },
    { key: "End", action: "Moves focus to the last action." },
    { key: "Tab", action: "Moves into the feed onto the current action, then onward. It does not stop on every action." },
    { key: "Shift + Tab", action: "Moves back to the current action, then out of the feed." },
  ],
  "run-node": [
    { key: "None", action: "No keys. The step is a card, not a control, so it is not in the tab order." },
  ],
  "run-graph": [
    { key: "Enter", action: "Activates the focused control: Execute, when the run has not started, or Add the next step." },
    { key: "Space", action: "Activates the focused control: Execute, when the run has not started, or Add the next step." },
  ],
  "step-picker": [
    { key: "Arrow Down", action: "Moves to the next matching step. From the last, moves to the first." },
    { key: "Arrow Up", action: "Moves to the previous matching step. From the first, moves to the last." },
    { key: "Home", action: "Moves to the first matching step." },
    { key: "End", action: "Moves to the last matching step." },
    { key: "Enter", action: "Chooses the highlighted step." },
    { key: "Escape", action: "Clears the search and shows every step again." },
  ],
  "agent-decision-card": [
    { key: "Enter", action: "Activates the focused control: Approve, Reject, Details, the evidence disclosure, or Show N more. In the reason field, sends the reason." },
    { key: "Space", action: "Activates the focused control: Approve, Reject, Details, the evidence disclosure, or Show N more. In the reason field, types a space." },
    { key: "Escape", action: "While the rule is open, closes it and moves focus back to Details. While a rejection reason is unsent, closes the field and moves focus back to Reject. The proposal stays open." },
  ],
  "plan-before-run": [
    { key: "Enter", action: "Activates the focused control: Move up, Move down, Edit, Remove, Save, Cancel, or Run plan. In the edit field, saves a title that is not empty." },
    { key: "Space", action: "Activates the focused button. In the edit field, types a space." },
    { key: "Escape", action: "While a step is being edited, cancels the change and moves focus back to Edit. The plan stays as it was." },
  ],
  "wait-for-person": [
    { key: "Enter", action: "Sends a reply that is not empty. Activates Approve, Send back, or Show N more when that control is focused. In the send-back field, sends the reason." },
    { key: "Space", action: "Activates the focused button. In the reply or reason field, types a space." },
    { key: "Escape", action: "Clears an unsent reply, or closes an unsent send-back reason and moves focus back to Send back. The run stays paused." },
  ],
  "connection-picker": [
    { key: "Enter", action: "Selects the focused account. Activates Sign in, Set up manually, Save, or Cancel. In a manual field, saves the setup." },
    { key: "Space", action: "Selects the focused account, or activates the focused button. In a manual field, types a space." },
    { key: "Escape", action: "Closes manual setup, drops the unsent key, and moves focus back to Set up manually." },
    { key: "Arrow Down", action: "Moves to the next account and selects it. From the last, moves to the first." },
    { key: "Arrow Up", action: "Moves to the previous account and selects it. From the first, moves to the last." },
    { key: "Home", action: "Moves to the first account and selects it." },
    { key: "End", action: "Moves to the last account and selects it." },
    { key: "Tab", action: "Moves into the accounts onto the current one, then on to Sign in. It does not stop on every account." },
    { key: "Shift + Tab", action: "Moves back to the current account, then out of the list." },
  ],
  "fallback-boundary": [
    { key: "Enter", action: "Activates the focused action: the manual path when the agent is slow or has failed, and Try again after a failure." },
    { key: "Space", action: "Activates the focused action: the manual path when the agent is slow or has failed, and Try again after a failure." },
  ],
  "step-error": [
    { key: "Enter", action: "Activates Retry this step when that button is focused." },
    { key: "Space", action: "Activates Retry this step when that button is focused." },
  ],
};

export function keyboardFor(slug: string): KeyboardRow[] {
  const rows = KEYBOARD[slug];
  if (!rows?.length) throw new Error(`No keyboard interactions for ${slug}`);
  return rows;
}
